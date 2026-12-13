// Skrin satu line, tiga fasa:
//   1. Belajar (learn): anak panah tunjuk move kau, kau gerak sendiri, lawan jalan auto, penerangan setiap move.
//   2. Cuba (try): takde anak panah. Salah boleh cuba lagi, ada Hint. Tak dikira.
//   3. Practice (drill): dari ingatan, dikira. Bersih = line naik jadual ulangan (1, 3, 7, 14, 30, 60 hari).
import { Chess } from 'chess.js';
import { START, esc, pick, sideName } from '../core/util.js';
import { LESSONS, WIN, byId, isRep, catShort, groupOf, lessonsIn, catById } from '../core/data.js';
import { store, save, statusOf, bump, doneIn, scheduleLine, dueLines } from '../core/store.js';
import { B, showBoard, shake, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, T, newTick, render, navigate } from '../core/app.js';
import { icon, label, movesGrid, meter, say, starRow } from '../core/ui.js';
import { judgeMove, judged, gradeHtml, whyText, evalText, engineOn } from '../core/coach.js';
import { readMove } from '../core/explain.js';

let L = null, mode = 'learn', ply = 0, auto = null, D = null;

// ───────── navigasi antara line ─────────
export const openLesson = (id, m, sess) => navigate('l-' + id, { mode: m || 'learn', sess });

// ───────── sesi: practice satu level, atau ujian opening ─────────
// SESS = { kind: 'level' | 'exam', cat, n, ids, k, res: [{ id, mistakes, hints }] }
let SESS = null;
export function startSession(kind, cat, ids, n) {
  if (!ids.length) return;
  SESS = { kind, cat, n, ids, k: 0, res: [] };
  openLesson(ids[0], 'drill', true);
}
// Bintang ujian: jumlah silap + hint dalam semua line.
export const examStars = (e) => (e === 0 ? 3 : e <= 2 ? 2 : e <= 4 ? 1 : 0);
function sessNext() {
  SESS.k++;
  if (SESS.k < SESS.ids.length) { openLesson(SESS.ids[SESS.k], 'drill', true); return true; }
  return false;
}
export function practiceCat(cat) {
  const ls = lessonsIn(cat);
  const curId = S.page && S.page.id === 'lesson' && L ? L.id : null;
  const due = dueLines(ls).filter((x) => x.id !== curId);
  if (due.length) return openLesson(due[0].id, 'drill');
  let pool = ls.filter((x) => statusOf(x) !== 'full' && x.id !== curId);
  if (!pool.length) pool = ls.filter((x) => x.id !== curId);
  if (!pool.length) pool = ls;
  const started = pool.filter((x) => statusOf(x) === 'half');
  openLesson(pick(started.length ? started : pool).id, 'drill');
}
export function nextDrill() {
  if (SESS && S.page && S.page.id === 'lesson' && L && SESS.ids[SESS.k] === L.id) {
    if (sessNext()) return;
    const cat = SESS.cat; SESS = null; navigate('op-' + cat); return;
  }
  const curId = S.page && S.page.id === 'lesson' && L ? L.id : null;
  // Ulangan berjadual dulu: line yang dah sampai masa ulang.
  const due = dueLines(LESSONS).filter((x) => x.id !== curId);
  if (due.length) return openLesson(due[0].id, 'drill');
  if (S.page && S.page.id === 'lesson' && isRep(L)) return practiceCat(L.cat);
  let pool = LESSONS.filter((x) => x.id !== curId && statusOf(x) !== 'full');
  if (!pool.length) pool = LESSONS.filter((x) => x.id !== curId);
  const started = pool.filter((x) => statusOf(x) === 'half');
  openLesson(pick(started.length ? started : pool).id, 'drill');
}

// ───────── belajar ─────────
let learnTimer = null;
function judgeLater(m) {
  clearTimeout(learnTimer);
  const L0 = L, p0 = ply;
  learnTimer = setTimeout(() => {
    judgeMove(m.fenBefore, m.from, m.to, m.promotion).then(() => { if (L === L0 && ply === p0 && mode === 'learn' && S.page && S.page.id === 'lesson') render(); });
  }, 350);
}
function engineLine(m) {
  if (!m || !engineOn()) return '';
  const r = judged(m.fenBefore, m.from, m.to, m.promotion);
  if (!r) { judgeLater(m); return '<span class="eng wait">Masta tengah nilai move ni…</span>'; }
  return `<span class="eng">${gradeHtml(r.key)} ${esc(whyText(r, m.color === L.hero))} <em>Eval ${evalText(r.evalWhite)}</em></span>`;
}
function setPly(n) { ply = Math.max(0, Math.min(L.line.length, n)); render(); }
// Belajar: kalau move seterusnya milik lawan, lawan jalan sendiri lepas sekejap.
const oppNext = () => ply < L.line.length && L.line[ply].color !== L.hero;
function oppAuto(delay = 750) {
  const t = T.n;
  setTimeout(() => { if (t !== T.n || mode !== 'learn' || !oppNext()) return; setPly(ply + 1); maybeDone(); }, delay);
}
function maybeDone() {
  if (ply < L.line.length) return;
  const p = store.prog[L.id] || (store.prog[L.id] = { runs: 0, perfect: 0 });
  if (!p.learned) { p.learned = 1; save(); render(); }
}
async function learnMove(orig, dest) {
  const exp = L.line[ply];
  if (!exp || exp.color !== L.hero) return;
  const fen0 = ply ? L.line[ply - 1].fenAfter : START;
  const promo = await promoFor(fen0, orig, dest);
  const g = new Chess(fen0);
  let mv = null;
  try { mv = g.move({ from: orig, to: dest, promotion: promo }); } catch (e) { mv = null; }
  if (mv && mv.san === exp.san) { newTick(); setPly(ply + 1); maybeDone(); if (oppNext()) oppAuto(); return; }
  learnWrong = mv ? mv.san : 'x';
  render(); shake();
}
let learnWrong = '';
function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }
function toggleAuto() {
  if (auto) { stopAuto(); render(); return; }
  if (ply >= L.line.length) ply = 0;
  auto = setInterval(() => { if (ply >= L.line.length) { stopAuto(); render(); } else setPly(ply + 1); }, 1200);
  render();
}

// ───────── drill ─────────
const drillFen = () => (D.i ? L.line[D.i - 1].fenAfter : START);
function startDrill() {
  newTick();
  const prev = L.startPly > 0 ? L.line[L.startPly - 1] : null;
  D = { i: L.startPly, wrong: 0, mistakes: 0, hints: 0, done: false, wait: false, shapes: [], hintShapes: [], jid: 0, alt: null, eng: null, kind: '', head: 'Giliran kau',
    text: L.startPly > 1 ? `Posisi lepas ${prev.num}${prev.color === 'w' ? '.' : '...'} ${prev.san}. Cari move seterusnya.` : `Kau main ${sideName(L.hero)}. Mainkan line ni dari ingatan.` };
}
function setMode(m) {
  newTick(); stopAuto(); mode = m; learnWrong = '';
  if (m === 'drill' || m === 'try') startDrill(); else { D = null; ply = 0; }
  render();
  if (m === 'learn' && oppNext()) oppAuto(1000);
}
function drillHint() {
  if (!D || D.done || D.wait) return;
  const exp = L.line[D.i];
  D.hints++;
  const arrow = D.shapes.length && !D.shapes[0].dest;
  D.shapes = arrow ? [{ orig: exp.from, dest: exp.to, brush: 'yellow' }] : [{ orig: exp.from, brush: 'yellow' }];
  D.kind = ''; D.head = 'Hint'; D.text = arrow ? 'Ikut anak panah.' : 'Piece yang ni kena gerak. Tekan Hint sekali lagi untuk tengok ke mana.';
  render();
}
async function onMove(orig, dest) {
  if (mode === 'learn') return learnMove(orig, dest);
  if (!D) return;
  const promo = await promoFor(drillFen(), orig, dest);
  drillUser(orig, dest, promo);
}
function drillUser(orig, dest, promo) {
  const exp = L.line[D.i];
  const fen0 = drillFen();
  const g = new Chess(fen0);
  let mv = null;
  try { mv = g.move({ from: orig, to: dest, promotion: promo }); } catch (e) { mv = null; }
  const mateNow = mv && g.isCheckmate();
  if (mv && (mv.san === exp.san || mateNow)) {
    const t = newTick();
    D.wrong = 0; D.shapes = [];
    if (mv.san !== exp.san) {
      D.altFen = g.fen(); D.altLast = [mv.from, mv.to];
      D.kind = 'ok'; D.head = `${mv.san} pun mate`; D.text = `Line buku: ${exp.san}.`;
      return finishDrill();
    }
    D.i++;
    D.kind = 'ok'; D.head = `Betul: ${exp.san}${exp.glyph}`; D.text = exp.comment; D.alt = null; D.eng = null;
    if (engineOn()) {
      const jid = ++D.jid, L0 = L;
      judgeMove(fen0, mv.from, mv.to, mv.promotion).then((r) => { if (D && D.jid === jid && L === L0 && r) { D.eng = r; render(); } });
    }
    if (D.i >= L.line.length) return finishDrill();
    D.wait = true; render();
    setTimeout(() => {
      if (t !== T.n) return;
      const opp = L.line[D.i];
      D.i++; D.wait = false;
      D.text2 = `Lawan jawab ${opp.san}${opp.glyph}. ${opp.comment}`;
      render();
      D.text2 = '';
    }, 650);
    return;
  }
  if (mode === 'drill') D.mistakes++;
  D.wrong++;
  D.kind = 'no'; D.head = mv ? `Bukan ${mv.san}` : 'Move tak sah';
  D.text = D.wrong >= 3 ? 'Ikut anak panah kuning untuk move dalam line.' : D.wrong === 2 ? 'Piece yang bertanda kuning tu yang kena gerak.' : 'Cuba lagi. Fikir: apa yang lawan baru tinggalkan?';
  D.eng = null;
  D.hintShapes = D.wrong >= 3 ? [{ orig: exp.from, dest: exp.to, brush: 'yellow' }] : D.wrong === 2 ? [{ orig: exp.from, brush: 'yellow' }] : [];
  D.shapes = [...D.hintShapes];
  D.alt = mv && engineOn() ? { san: mv.san, r: null } : null;
  render(); shake();
  if (D.alt) {
    // Cikgu engine: move ni sebenarnya bagus, kurang tepat, atau silap? Dan kenapa?
    const jid = ++D.jid, L0 = L, alt = D.alt;
    judgeMove(fen0, mv.from, mv.to, mv.promotion).then((r) => {
      if (!D || D.jid !== jid || L !== L0 || D.done || D.alt !== alt) return;
      if (!r) { D.alt = null; render(); return; }
      alt.r = r;
      D.head = `${mv.san}: ${r.name}`;
      if (r.key === 'best' || r.key === 'good') { D.kind = ''; if (mode === 'drill') D.mistakes = Math.max(0, D.mistakes - 1); }
      D.shapes = [...D.hintShapes, { orig: mv.from, dest: mv.to, brush: r.brush }];
      render();
    });
  }
}
function finishDrill() {
  D.done = true; D.wait = false;
  const p = store.prog[L.id] || (store.prog[L.id] = { runs: 0, perfect: 0 });
  if (mode === 'try') {
    p.tried = 1; save(); sfx('ok');
    D.end = D.wrong || D.hints ? 'Siap dengan bantuan. Cuba sekali lagi, atau terus ke Practice.' : 'Kau ingat semua move. Sekarang buat Practice: kali ni dikira.';
    render();
    return;
  }
  p.runs++;
  const clean = !D.mistakes && !D.hints;
  if (SESS && SESS.ids[SESS.k] === L.id && !SESS.res[SESS.k]) {
    SESS.res[SESS.k] = { id: L.id, mistakes: D.mistakes, hints: D.hints };
    if (SESS.kind === 'exam' && SESS.k === SESS.ids.length - 1) {
      const e = SESS.res.reduce((a, r) => a + r.mistakes + r.hints, 0), st = examStars(e);
      const ex = store.exam || (store.exam = {});
      ex[SESS.cat] = Math.max(ex[SESS.cat] || 0, st);
      SESS.done = { e, st };
    }
  }
  sfx(clean ? 'win' : 'ok');
  if (clean) p.perfect++;
  bump('drill');
  const nextDue = scheduleLine(L.id, clean);
  D.due = clean ? `Ulang lagi ${nextDue}.` : 'Line ni akan keluar balik esok untuk ulang.';
  D.end = clean
    ? (p.perfect >= 2 ? 'Bersih, dua kali. Line ni dah masuk kepala.' : 'Bersih. Buat sekali lagi tanpa silap untuk tanda hafal.')
    : `Habis dengan ${D.mistakes} silap dan ${D.hints} hint. Ulang sampai bersih.`;
  render();
}

// ───────── paparan ─────────
function head() {
  const g = groupOf(L.cat);
  const tag = L.win === 'safe' || L.win === 'setup' ? `${WIN[L.win]}, ${L.nMoves} move` : `${WIN[L.win]} dalam ${L.nMoves} move`;
  const back = isRep(L) ? catShort(L.cat) : g.name;
  return `<a class="back" href="#${isRep(L) && catById[L.cat] && catById[L.cat].levels ? 'op-' + L.cat : g.hash}">${icon('back')}<span>${esc(back)}</span></a>
    <div class="t-title"><h1>${esc(L.name)}</h1>
    <p class="meta"><span>${esc(L.opening)}</span><span class="tag ${L.win === 'mate' ? 'hot' : ''}">${tag}</span><span class="tag side-${L.hero}">Kau ${sideName(L.hero)}</span></p></div>
    <div class="seg phases" role="tablist">${PHASES.map(([m, n], i) => `<button role="tab" data-act="mode" data-m="${m}" aria-pressed="${mode === m}"><i>${phaseDone(m) ? icon('tick') : i + 1}</i>${n}</button>`).join('')}</div>`;
}

const PHASES = [['learn', 'Belajar'], ['try', 'Cuba'], ['drill', 'Practice']];
function phaseDone(m) {
  const p = store.prog[L.id];
  if (!p) return false;
  return m === 'learn' ? !!p.learned : m === 'try' ? !!p.tried : p.perfect >= 2;
}

function practiceBox() {
  if (!isRep(L)) return '';
  const ls = lessonsIn(L.cat), done = doneIn(ls);
  return `<div class="practice"><div><b>Practice semua line ${esc(catShort(L.cat))}</b><span>${done} dari ${ls.length} line dah hafal</span>${meter(done, ls.length)}</div>
    <button class="btn" data-act="practice" data-cat="${L.cat}">Practice</button></div>`;
}

const dueText = (d) => { const t = new Date().toLocaleDateString('sv'); return d <= t ? 'hari ni' : d; };
const engineToggle = () => `<label class="check eng-toggle"><input type="checkbox" data-act="engine" ${engineOn() ? 'checked' : ''}><span>Masta: nilai setiap move dan beritahu kalau ada yang lebih baik</span></label>`;

function renderLearn() {
  const m = ply ? L.line[ply - 1] : null;
  const fen = m ? m.fenAfter : START;
  const nx = L.line[ply];
  const mine = nx && nx.color === L.hero;
  showBoard(fen, { orient: L.hero, last: m ? [m.from, m.to] : null, movable: !!mine && !auto, shapes: mine ? [{ orig: nx.from, dest: nx.to, brush: 'green' }] : [] });
  const noteHead = L.cat === 'safe' || L.cat === 'base' || isRep(L) ? 'Ingat' : 'Kalau lawan tak kena';
  const task = mine ? `<b class="your-move">Giliran kau: ikut anak panah hijau, ${esc(nx.san)}.</b>` : nx ? '<small>Lawan tengah jalan…</small>' : '';
  let side;
  if (learnWrong && mine) side = say('no', learnWrong === 'x' ? 'Move tak sah' : `Bukan ${esc(learnWrong)}`, [`Dalam fasa Belajar, ikut anak panah hijau: ${esc(nx.san)}.`]);
  else if (ply >= L.line.length) side = say('ok', 'Line habis. Bagus!', [m && esc(m.comment), engineLine(m), 'Seterusnya: <b>Cuba</b>. Kau main sendiri tanpa anak panah, ada Hint kalau lupa.']);
  else side = m
    ? say('', label(m), [esc(m.comment) || (m.color === L.hero ? 'Move kau.' : 'Move lawan.'), engineLine(m), task])
    : say('', 'Idea line ni', [esc(L.idea), task || '<small>Lawan jalan dulu…</small>']);
  learnWrong = '';
  side += readCard(m);
  side += movesGrid(L.line, ply, true);
  side += `<div class="row">${ply >= L.line.length ? `<button class="btn cta" data-act="mode" data-m="try">${icon('f-play')}Cuba sendiri</button>` : `<button class="btn primary" data-act="mode" data-m="drill">${icon('bolt')}Terus Practice</button>`}<button class="btn" data-act="playhere">${icon('pawn')}Main dari posisi ni</button></div>`;
  side += practiceBox();
  side += `<p class="note"><b>${noteHead}:</b> ${esc(L.note)}</p>`;
  side += engineToggle();
  side += `<p class="out"><a target="_blank" rel="noopener" href="https://lichess.org/analysis/standard/${encodeURI(fen.replace(/ /g, '_'))}">Buka posisi ni kat Lichess analysis</a></p>`;
  const n = L.line.length;
  const bar = `<div class="steps">
      <button class="btn icon" data-act="ply" data-n="0" aria-label="Mula" ${ply ? '' : 'disabled'}>${icon('first')}</button>
      <button class="btn icon" data-act="ply" data-n="${ply - 1}" aria-label="Undur" ${ply ? '' : 'disabled'}>${icon('prev')}</button>
      <span class="count">${ply}/${n}</span>
      <button class="btn icon primary" data-act="ply" data-n="${ply + 1}" aria-label="Depan" ${ply < n ? '' : 'disabled'}>${icon('next')}</button>
      <button class="btn icon" data-act="ply" data-n="${n}" aria-label="Habis" ${ply < n ? '' : 'disabled'}>${icon('last')}</button></div>
    <button class="btn" data-act="auto">${auto ? icon('pause') + 'Henti' : icon('play') + 'Main semua'}</button>
    <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
  return { side, bar };
}

// Baca lawan (fasa Belajar): lepas lawan jalan, apa yang dia ugut sekarang. Komen line dah terangkan tujuan dia.
const READ = new Map();
function readCard(m) {
  if (!m || m.color === L.hero || !engineOn()) return '';
  const fenB = ply > 1 ? L.line[ply - 2].fenAfter : START, uci = m.from + m.to + (m.promotion || ''), k = fenB + uci;
  if (!READ.has(k)) {
    READ.set(k, null);
    const at = L.id + ':' + ply;
    readMove(fenB, uci).then((r) => { READ.set(k, r); if (S.page && S.page.id === 'lesson' && mode === 'learn' && L.id + ':' + ply === at) render(); });
  }
  const r = READ.get(k);
  if (!r) return '<div class="read"><b class="read-h">Baca lawan</b><p class="muted">Masta tengah tengok apa lawan ugut…</p></div>';
  const why = !m.comment && r.why.length ? `<ul>${r.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '';
  return `<div class="read"><b class="read-h">Baca lawan: ${esc(r.san)}</b>${why}<p class="${r.threat ? 'read-th' : 'read-ok'}">${r.threat ? esc(r.threat) : 'Takde ancaman terus. Teruskan plan kau.'}</p></div>`;
}

// Kad kemajuan sesi (practice level atau ujian).
function sessCard() {
  const t = SESS.kind === 'exam' ? `Ujian ${esc(catShort(SESS.cat))}` : `Level ${SESS.n}: practice semua line`;
  const dots = SESS.ids.map((id, i) => { const r = SESS.res[i]; return `<i class="${r ? (r.mistakes + r.hints ? 'bad' : 'ok') : i === SESS.k ? 'now' : ''}"></i>`; }).join('');
  let end = '';
  if (SESS.done) end = `<p class="sess-end">${starRow(SESS.done.st, true)}<span>${SESS.done.e ? `${SESS.done.e} silap atau hint.` : 'Tiada silap. Sempurna!'} ${SESS.done.st ? 'Lulus.' : 'Belum lulus. Cuba lagi.'}</span></p>`;
  return `<div class="sess"><b>${t}</b><span class="stage-dots">${dots}</span><small>Line ${SESS.k + 1} dari ${SESS.ids.length}.${SESS.kind === 'exam' ? ' Silap dan hint dikira.' : ''}</small>${end}</div>`;
}

function renderDrill() {
  const fen = D.altFen || drillFen();
  const lastM = D.i ? L.line[D.i - 1] : null;
  showBoard(fen, { orient: L.hero, last: D.altLast || (lastM ? [lastM.from, lastM.to] : null), movable: !D.done && !D.wait, shapes: D.shapes });
  const p = store.prog[L.id];
  const noteHead = L.cat === 'safe' || L.cat === 'base' || isRep(L) ? 'Ingat' : 'Kalau lawan tak kena';
  let altLine = '';
  if (D.alt) {
    const r = D.alt.r;
    altLine = !r ? '<span class="eng wait">Masta tengah nilai move kau…</span>'
      : `<span class="eng">${gradeHtml(r.key)} ${esc(whyText(r, true))}${r.key === 'best' || r.key === 'good' ? ' Move ni boleh main, tapi line buku guna move lain. Cuba ingat move dalam line.' : ''}</span>`;
  }
  const engLine = D.eng ? `<span class="eng">Move kau tadi: ${gradeHtml(D.eng.key)} ${esc(D.eng.key === 'best' ? 'Move pilihan engine.' : whyText(D.eng, true))}</span>` : '';
  let side = say(D.kind, esc(D.head), [altLine, D.text && esc(D.text), engLine, D.text2 && esc(D.text2), D.done && `<b>${esc(D.end)}</b>`, D.done && mode === 'drill' && D.due && `<small>${esc(D.due)}</small>`]);
  if (mode === 'try') side += '<p class="stars">Fasa Cuba: salah tak dikira. Tekan Hint kalau lupa.</p>';
  else side += `<p class="stars">${p && p.runs ? `Dah practice ${p.runs} kali, ${p.perfect} kali bersih.` : 'Belum pernah practice line ni.'} Dua kali bersih = hafal.${p && p.due ? ` Ulang seterusnya: ${dueText(p.due)}.` : ''}</p>`;
  if (D.done && mode === 'try') side += `<div class="row"><button class="btn cta" data-act="mode" data-m="drill">${icon('f-play')}Practice sekarang</button></div>`;
  side += movesGrid(L.line.slice(0, D.i), 0, false);
  side += practiceBox();
  if (D.done) side += `<p class="note"><b>${noteHead}:</b> ${esc(L.note)}</p>`;
  side += engineToggle();
  let nextLabel = isRep(L) ? `Line ${esc(catShort(L.cat))} lain` : 'Line lain';
  if (SESS && SESS.ids[SESS.k] === L.id) {
    const last = SESS.k === SESS.ids.length - 1;
    nextLabel = last ? 'Habis, balik ke course' : `Line seterusnya (${SESS.k + 2}/${SESS.ids.length})`;
    side = sessCard() + side;
  }
  const bar = `<button class="btn" data-act="hint" ${D.done || D.wait ? 'disabled' : ''}>${icon('bulb')}Hint</button>
    <button class="btn" data-act="redo">${icon('redo')}Ulang</button>
    <button class="btn ${D.done ? 'primary' : ''} grow" data-act="next">${nextLabel}${icon('next')}</button>
    <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
  return { side, bar };
}

export default {
  id: 'lesson', tab: 'opening', board: true,
  match: (h) => (h.startsWith('l-') && byId[h.slice(2)] ? h.slice(2) : null),
  enter(id, opts) {
    stopAuto();
    L = byId[id]; mode = opts.mode || 'learn'; ply = 0; D = null; learnWrong = '';
    if (!opts.sess && !(SESS && SESS.ids[SESS.k] === id)) SESS = null;
    store.last = id; save();
    if (mode === 'drill' || mode === 'try') startDrill();
    B.mover = onMove;
    if (mode === 'learn' && oppNext()) oppAuto(1000);
  },
  leave() { stopAuto(); },
  render() {
    const v = mode === 'learn' ? renderLearn() : renderDrill();
    return { head: head(), ...v };
  },
  actions: {
    mode: (t) => setMode(t.dataset.m),
    ply: (t) => { newTick(); stopAuto(); setPly(+t.dataset.n); maybeDone(); },
    auto: () => toggleAuto(),
    hint: () => drillHint(),
    redo: () => { startDrill(); render(); },
    // dari Utama: mula ulangan berjadual
    review: () => nextDrill(),
    next: () => nextDrill(),
    playhere: () => navigate('main', { prefix: L.sans.slice(0, ply), user: L.hero }),
  },
  onInput(t) { if (t.dataset.act === 'engine') { store.engine = t.checked; save(); render(); } },
  onKey(e) {
    if (mode !== 'learn') return;
    if (e.key === 'ArrowRight') { stopAuto(); setPly(ply + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { stopAuto(); setPly(ply - 1); e.preventDefault(); }
    else if (e.key === 'Home') { stopAuto(); setPly(0); }
    else if (e.key === 'End') { stopAuto(); setPly(L.line.length); }
  },
  // untuk test
  get debug() { return { L, mode, ply, D, drillUser, learnMove, SESS }; },
};
