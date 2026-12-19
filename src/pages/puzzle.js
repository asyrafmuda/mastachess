// Puzzle dari game sebenar (Lichess, CC0). Tiga mod:
//   Rating (#puzzle): susah senang ikut rating puzzle kau, rating naik turun.
//   Stage (#pz-<tema>-<level>): 10 puzzle satu level, dapat bintang, buka level seterusnya.
//   Rush (#rush): 3 minit, makin lama makin susah, 3 salah habis.
//   Silap aku (#puzzle-silap): posisi dari game kau sendiri, di mana kau buat blunder. Ulang ikut jadual.
// Data puzzle dimuat bila page ni dibuka kali pertama (src/core/pz.js).
import { Chess } from 'chess.js';
import { esc, pick, sideName, uciMove, sleep } from '../core/util.js';
import { THEME, FILTERS } from '../core/data.js';
import { PZD, loadPZ, stageByTheme, goalOf, countWins } from '../core/pz.js';
import { store, save, bump, weekKey, schedulePuzzle, duePuzzles, scheduleMine, dueMine } from '../core/store.js';
import { act } from '../core/reward.js';
import { minePuzzle } from '../core/games.js';
import { opzList } from '../core/course.js';
import { catShort } from '../core/data.js';
import { B, showBoard, shake, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, T, newTick, render, navigate } from '../core/app.js';
import { icon, movesGrid, say, starRow } from '../core/ui.js';
import { judgeMove, gradeHtml, whyText, engineOn } from '../core/coach.js';
import { isPro, puzLeft, FREE, lockTag, PRICE, markFunnel } from '../core/pro.js';

let Z = null;
let theme = '';
// Mod: rating | stage | rush | mine | open (10 puzzle dari satu opening, #opz-<cat>)
const M = { mode: 'rating', theme: '', lv: 0, list: [], k: 0, fails: 0, rush: null };
export const STARS = (fails) => (fails === 0 ? 3 : fails <= 2 ? 2 : fails <= 4 ? 1 : 0);
export const psGet = (th) => (store.ps && store.ps[th]) || {};
export const psUnlocked = (th, lv) => lv === 1 || (psGet(th)[lv - 1] || 0) >= 1;

function pickPuzzle() {
  const match = (p) => !theme || p.themes.includes(theme);
  let pool = PZD.list.filter((p) => match(p) && !store.pz.seen[p.id]);
  if (!pool.length) { for (const p of PZD.list) if (match(p)) delete store.pz.seen[p.id]; pool = PZD.list.filter(match); }
  let w = 90, c = [];
  while (!(c = pool.filter((p) => Math.abs(p.rating - store.pz.r) <= w)).length) w *= 2;
  return pick(c);
}
// Mod Rating: puzzle seterusnya, kecuali had puzzle percuma hari ni dah habis (Pro takde had).
function nextRating() {
  if (puzLeft() <= 0) { Z = null; M.limit = true; markFunnel('lock'); return; }
  M.limit = false;
  startPuzzle(pickPuzzle());
}
function startPuzzle(p, retry) {
  const t = newTick();
  const g0 = new Chess(p.fen);
  Z = { p, i: 0, fen: p.fen, last: null, hero: g0.turn() === 'w' ? 'b' : 'w', failed: false, done: false, wait: true, shapes: [], retry: !!retry, kind: '', head: 'Lawan baru jalan', text: '', delta: null, hist: [] };
  render();
  setTimeout(() => { if (t !== T.n) return; zApply(p.moves[0]); Z.wait = false; Z.head = `${sideName(Z.hero)} jalan`; Z.text = goalOf(p); render(); }, 650);
}
function zApply(uci) {
  const g = new Chess(Z.fen);
  const num = g.moveNumber();
  const m = uciMove(g, uci);
  Z.hist.push({ san: m.san, color: m.color, num });
  Z.fen = g.fen(); Z.last = [m.from, m.to]; Z.i++;
  return g;
}
function zRate(win) {
  if (M.mode !== 'rating') return;
  const z = store.pz;
  // Rating awal minggu: untuk 'Naik minggu ni' dalam #ranking.
  const wk = weekKey();
  if (!z.wk || z.wk.k !== wk) z.wk = { k: wk, r0: z.r };
  const e = 1 / (1 + 10 ** ((Z.p.rating - z.r) / 400));
  const d = Math.round((z.n < 15 ? 48 : 24) * ((win ? 1 : 0) - e));
  z.r = Math.max(400, z.r + d); z.n++; if (win) z.ok++;
  Z.delta = d;
  save();
}
function zFail() {
  if (Z.failed) return;
  Z.failed = true;
  if (Z.p.my) { scheduleMine(Z.p.id, false); return; }
  if (M.mode !== 'rush') schedulePuzzle(Z.p.id, false);
  if (M.mode === 'stage' || M.mode === 'open') M.fails++;
  if (M.mode === 'rush') { rushStrike(); return; }
  const f = store.pz.fail;
  if (Z.retry) { const k = f.indexOf(Z.p.id); if (k >= 0) { f.splice(k, 1); f.push(Z.p.id); } save(); } else { zRate(false); if (!f.includes(Z.p.id)) f.push(Z.p.id); save(); }
}
function zDone() {
  if (Z.pend) { Z.pend = false; zFail(); }
  Z.done = true; Z.wait = false; Z.shapes = [];
  if (Z.p.my) {
    if (!Z.failed) { if(store.rapidPlan)store.rapidPlan.mineDay=new Date().toLocaleDateString('sv'); scheduleMine(Z.p.id, true); sfx('ok'); }
    bump('puz');
    act({ kind: 'mine', clean: !Z.failed });
    Z.kind = Z.failed ? '' : 'ok'; Z.head = Z.failed ? 'Selesai' : 'Betul'; Z.text = Z.failed ? '' : 'Kali ni kau jumpa move yang betul.';
    render(); return;
  }
  const pzFresh = !store.pz.win[Z.p.id], pzSeen = !!store.pz.seen[Z.p.id];
  store.pz.seen[Z.p.id] = 1;
  if (!Z.failed) { store.pz.win[Z.p.id] = 1; schedulePuzzle(Z.p.id, true); countWins(); sfx('ok'); }
  if (!Z.failed) { if (Z.retry) { const k = store.pz.fail.indexOf(Z.p.id); if (k >= 0) store.pz.fail.splice(k, 1); } else zRate(true); }
  bump('puz');
  act({ kind: 'puz', fresh: pzFresh, clean: !Z.failed, seen: pzSeen });
  Z.kind = Z.failed ? '' : 'ok';
  Z.head = Z.failed ? 'Selesai' : 'Betul';
  Z.text = '';
  if (M.mode === 'rush') { if (!Z.failed) rushSolved(); return; }
  if ((M.mode === 'stage' || M.mode === 'open') && M.k >= M.list.length - 1) stageEnd();
  render();
}

// ───────── Stage ─────────
function startStage(th, lv) {
  const st = stageByTheme[th];
  if (!st) return navigate('puzzle-stage');
  M.mode = 'stage'; M.theme = th; M.lv = lv; M.k = 0; M.fails = 0; M.end = null;
  M.list = st.levels[lv - 1].filter((id) => PZD.byId[id]);
  startPuzzle(PZD.byId[M.list[0]]);
}
function stageNext() {
  if (M.k < M.list.length - 1) { M.k++; startPuzzle(M.mode === 'open' ? M.plist[M.k] : PZD.byId[M.list[M.k]]); }
}
// Puzzle dari satu opening (level 4 course). Data kecil, tak perlu tunggu data puzzle penuh.
function startOpen(cat) {
  M.mode = 'open'; M.cat = cat; M.k = 0; M.fails = 0; M.end = null;
  M.plist = opzList(cat); M.list = M.plist.map((p) => p.id);
  if (!M.plist.length) return navigate('op-' + cat);
  startPuzzle(M.plist[0]);
}
function stageEnd() {
  const stars = STARS(M.fails);
  if (M.mode === 'open') {
    const o = store.opz || (store.opz = {});
    o[M.cat] = Math.max(o[M.cat] || 0, stars); save();
    M.end = { stars, pass: stars >= 1 };
    return;
  }
  const ps = store.ps || (store.ps = {});
  const cur = ps[M.theme] || (ps[M.theme] = {});
  cur[M.lv] = Math.max(cur[M.lv] || 0, stars);
  save();
  M.end = { stars, pass: stars >= 1 };
}

// ───────── Rush ─────────
let rushTick = null;
function startRush() {
  clearInterval(rushTick);
  M.mode = 'rush'; M.rush = { r: Math.max(600, Math.min(store.pz.r - 300, 900)), score: 0, strikes: 0, end: Date.now() + 180000, over: false, seen: new Set() };
  rushNext();
  rushTick = setInterval(() => {
    const el = document.getElementById('rush-t');
    const left = M.rush.end - Date.now();
    if (el) el.textContent = fmtT(left);
    if (left <= 0) rushOver();
  }, 250);
}
const fmtT = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function rushNext() {
  const R = M.rush;
  let w = 60, c = [];
  while (!(c = PZD.list.filter((p) => !R.seen.has(p.id) && Math.abs(p.rating - R.r) <= w)).length && w < 2000) w *= 2;
  const p = pick(c);
  R.seen.add(p.id);
  startPuzzle(p);
}
function rushSolved() { const R = M.rush; R.score++; R.r += 45; render(); setTimeout(() => { if (M.mode === 'rush' && !R.over) rushNext(); }, 400); }
function rushStrike() {
  const R = M.rush; R.strikes++;
  Z.done = true; Z.kind = 'no'; Z.head = `Salah. ${3 - R.strikes} nyawa lagi.`;
  if (R.strikes >= 3) return rushOver();
  render();
  setTimeout(() => { if (M.mode === 'rush' && !R.over) rushNext(); }, 700);
}
function rushOver() {
  const R = M.rush;
  if (!R || R.over) return;
  R.over = true; clearInterval(rushTick); rushTick = null;
  newTick();
  const best = store.rushBest || 0;
  R.best = R.score > best;
  if (R.best) { store.rushBest = R.score; save(); }
  Z.done = true; Z.wait = false;
  render();
}
async function onMove(orig, dest) {
  if (!Z) return;
  const promo = await promoFor(Z.fen, orig, dest);
  zUser(orig, dest, promo);
}
function zUser(orig, dest, promo) {
  if (Z.done || Z.wait || (M.rush && M.mode === 'rush' && M.rush.over)) { render(); return; }
  const exp = Z.p.moves[Z.i];
  const g = new Chess(Z.fen);
  let mv = null;
  try { mv = g.move({ from: orig, to: dest, promotion: promo }); } catch (e) { render(); return; }
  const uci = mv.from + mv.to + (mv.promotion || '');
  if (uci === exp || g.isCheckmate()) {
    const t = newTick();
    Z.hist.push({ san: mv.san, color: mv.color, num: new Chess(Z.fen).moveNumber() });
    Z.fen = g.fen(); Z.last = [mv.from, mv.to]; Z.i++; Z.shapes = []; Z.alt = null;
    if (Z.i >= Z.p.moves.length || g.isCheckmate()) return zDone();
    Z.wait = true; Z.kind = 'ok'; Z.head = `Betul: ${mv.san}`; Z.text = 'Belum habis. Teruskan.';
    render();
    setTimeout(() => { if (t !== T.n) return; zApply(Z.p.moves[Z.i]); Z.wait = false; render(); }, 600);
    return;
  }
  Z.kind = 'no'; Z.head = `Bukan ${mv.san}`; Z.text = 'Cuba lagi, atau tekan Jawapan.'; Z.alt = null;
  if (M.mode === 'rush') { shake(); zFail(); return; }
  if (!engineOn()) { zFail(); render(); shake(); return; }
  // Cikgu engine: mungkin move ni pun bagus. Kalau ya, tak dikira salah.
  Z.pend = true; Z.alt = { san: mv.san, r: null };
  render(); shake();
  const p = Z.p, alt = Z.alt, fen0 = new Chess(Z.fen).fen();
  judgeMove(fen0, orig, dest, promo).then((r) => {
    if (!Z || Z.p !== p || Z.alt !== alt) return;
    alt.r = r;
    const ok = r && (r.key === 'best' || r.key === 'good');
    // Puzzle dari game sendiri: mana-mana move yang engine kata bagus dikira betul.
    if (ok && p.my && Z.pend && !Z.done) {
      Z.pend = false;
      const g2 = new Chess(fen0); const m2 = g2.move({ from: orig, to: dest, promotion: promo });
      Z.hist.push({ san: m2.san, color: m2.color, num: new Chess(fen0).moveNumber() });
      Z.fen = g2.fen(); Z.last = [orig, dest]; Z.shapes = []; Z.alt = null;
      zDone(); return;
    }
    if (Z.pend) { Z.pend = false; if (!ok) zFail(); }
    if (r) {
      Z.head = `${mv.san}: ${r.name}`;
      Z.kind = ok ? '' : 'no';
      Z.text = ok ? 'Move ni pun bagus dan tak dikira salah. Tapi puzzle ni ada satu move yang lebih tajam. Cari dia.' : 'Cuba lagi, atau tekan Jawapan.';
      if (!Z.done && !Z.wait) Z.shapes = [{ orig, dest, brush: r.brush }];
    }
    render();
  });
}
function zHint() {
  if (!Z || Z.done || Z.wait) return;
  zFail(); Z.alt = null; Z.pend = false;
  const u = Z.p.moves[Z.i];
  const arrow = Z.shapes.length && !Z.shapes[0].dest;
  Z.shapes = arrow ? [{ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'yellow' }] : [{ orig: u.slice(0, 2), brush: 'yellow' }];
  Z.kind = ''; Z.head = 'Hint'; Z.text = arrow ? 'Ikut anak panah.' : 'Piece yang ni kena gerak.';
  render();
}
async function zSolve() {
  if (!Z || Z.done || Z.wait) return;
  const t = newTick();
  zFail(); Z.alt = null; Z.pend = false;
  Z.wait = true; Z.shapes = []; Z.kind = ''; Z.head = 'Jawapan'; Z.text = 'Tengok betul-betul kenapa ia jalan.';
  while (Z.i < Z.p.moves.length) { zApply(Z.p.moves[Z.i]); render(); await sleep(850); if (t !== T.n) return; }
  zDone();
}
// ───────── Silap aku ─────────
// Yang sampai masa ulang dulu, lepas tu yang belum lulus, ikut tarikh.
function mineList() {
  const due = new Set(dueMine());
  const all = Object.entries(store.mypz).filter(([, v]) => !v.done).sort((a, b) => (due.has(b[0]) - due.has(a[0])) || (a[1].due < b[1].due ? -1 : 1));
  return all.map(([k]) => k);
}
function startMine() {
  M.mode = 'mine'; M.list = mineList(); M.k = 0;
  if (!M.list.length) { Z = null; render(); return; }
  startPuzzle(minePuzzle(M.list[0]));
}
function mineNext() {
  M.list = mineList();
  const cur = Z && Z.p.id;
  const i = M.list.indexOf(cur);
  const nx = M.list.find((id, k) => id !== cur && (i < 0 || k > i)) || M.list.find((id) => id !== cur);
  if (!nx) { Z = null; render(); return; }
  startPuzzle(minePuzzle(nx));
}

// Ulang: puzzle yang dah sampai masa ulang dulu, kalau takde ambil dari senarai salah.
function zRetry() { const id = duePuzzles().find((x) => PZD.byId[x]) || store.pz.fail.find((x) => PZD.byId[x]); if (id) startPuzzle(PZD.byId[id], true); }

// Belum ada puzzle untuk ditunjuk: data tengah dimuat, atau senarai Silap aku kosong.
function emptyView() {
  showBoard('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { movable: false });
  if (M.mode === 'mine') {
    const any = Object.keys(store.mypz).length;
    return { head: headFor(), side: say(any ? 'ok' : '', any ? 'Semua dah lulus' : 'Belum ada posisi', [any ? 'Kau dah selesaikan semua posisi dari silap kau. Posisi baru masuk bila Masta analisis game kau yang seterusnya.' : 'Bila Masta analisis game kau (lawan bot atau import dari chess.com dan Lichess), setiap blunder kau jadi puzzle kat sini. Kau ulang sampai tak silap lagi.'])
      + `<div class="row"><a class="btn primary" href="#game">${icon('list')}Game aku</a><a class="btn" href="#main">${icon('f-play')}Main lawan bot</a></div>`, bar: '' };
  }
  const head = M.mode === 'rush' ? ptabs('rush') : ptabs(M.mode === 'stage' ? 'stage' : 'rating');
  if (M.limit && M.mode === 'rating') {
    return { head, side: say('ok', `${FREE.puz} puzzle hari ni siap!`, ['Itu had puzzle percuma untuk hari ni. Esok dapat lagi.', `Nak teruskan sekarang? Masta Pro: puzzle tanpa had, Rush dan Silap aku. RM${esc(PRICE())} sekali bayar.`])
      + `<div class="row"><a class="btn cta" href="#pro">${icon('f-crown')}Dapatkan Pro</a><a class="btn" href="#semak">Latihan Semak bahaya</a></div>`, bar: '' };
  }
  return { head, side: say('', M.loadErr ? 'Puzzle tak dapat dimuat' : 'Tengah muat puzzle…', [M.loadErr ? 'Semak internet, lepas tu buka page ni semula. Lepas sekali dimuat, puzzle jalan tanpa internet.' : 'Sekejap je. Lepas ni puzzle jalan tanpa internet.']), bar: '' };
}

// Tab mod di atas page puzzle.
export const ptabs = (cur) => `<nav class="ptabs" aria-label="Mod puzzle">${[['puzzle', 'rating', 'Rating'], ['puzzle-stage', 'stage', 'Stage'], ['rush', 'rush', 'Rush', 1], ['semak', 'scan', 'Semak'], ['kira', 'calc', 'Kira'], ['puzzle-silap', 'mine', 'Silap aku', 1]].map(([h, m, n, p]) => `<a href="#${h}" aria-current="${cur === m ? 'page' : 'false'}">${n}${lockTag(p && !isPro())}</a>`).join('')}</nav>`;

function headFor() {
  const z = store.pz;
  if (M.mode === 'mine') {
    const n = Object.values(store.mypz).filter((v) => !v.done).length, d = dueMine().length;
    return `${ptabs('mine')}<div class="t-title"><h1>Silap aku</h1><p class="meta"><span>${n} posisi dari game kau</span>${d ? `<span>${d} sampai masa ulang</span>` : ''}</p></div>`;
  }
  if (M.mode === 'stage') {
    const st = stageByTheme[M.theme];
    const dots = M.list.map((_, i) => `<i class="${i < M.k || (i === M.k && Z.done) ? (Z.done && i === M.k && Z.failed ? 'bad' : 'ok') : i === M.k ? 'now' : ''}"></i>`).join('');
    return `<a class="back" href="#ps-${M.theme}">${icon('back')}<span>${esc(st.name)}</span></a>
      <div class="t-title"><h1>${esc(st.name)}, level ${M.lv}</h1><p class="meta"><span>Puzzle ${M.k + 1} dari ${M.list.length}</span><span class="stage-dots">${dots}</span><span>${M.fails} salah</span></p></div>`;
  }
  if (M.mode === 'open') {
    const dots = M.list.map((_, i) => `<i class="${i < M.k || (i === M.k && Z.done) ? (Z.done && i === M.k && Z.failed ? 'bad' : 'ok') : i === M.k ? 'now' : ''}"></i>`).join('');
    return `<a class="back" href="#op-${M.cat}">${icon('back')}<span>${esc(catShort(M.cat))}</span></a>
      <div class="t-title"><h1>Puzzle ${esc(catShort(M.cat))}</h1><p class="meta"><span>Puzzle ${M.k + 1} dari ${M.list.length}</span><span class="stage-dots">${dots}</span><span>${M.fails} salah</span></p></div>`;
  }
  if (M.mode === 'rush') {
    const R = M.rush;
    return `${ptabs('rush')}<div class="rush-head"><span class="clock run" id="rush-t">${fmtT(R.end - Date.now())}</span><span class="rush-score"><b>${R.score}</b>betul</span><span class="lives">${[0, 1, 2].map((i) => `<i class="${i < R.strikes ? 'lost' : ''}"></i>`).join('')}</span></div>`;
  }
  const dl = Z.delta == null ? '' : `<em class="${Z.delta >= 0 ? 'up' : 'down'}">${Z.delta >= 0 ? '+' : ''}${Z.delta}</em>`;
  return `${ptabs('rating')}<div class="rating"><b>${z.r}</b>${dl}<span>rating puzzle${z.n ? `, ${Math.round((z.ok / z.n) * 100)}% bersih dari ${z.n}` : ''}</span><a class="rk-link" href="#ranking">${icon('f-chart')}Ranking</a></div>`;
}

export default {
  id: 'puzzle', tab: 'puzzle', board: true,
  match: (h) => (h === 'puzzle' ? '' : h === 'rush' ? 'rush' : h === 'puzzle-silap' ? 'mine' : h.startsWith('opz-') ? 'op:' + h.slice(4) : h.startsWith('pz-') && h.lastIndexOf('-') > 3 ? h.slice(3) : null),
  enter(param, opts) {
    B.mover = onMove;
    clearInterval(rushTick); rushTick = null;
    if (param === 'mine') { startMine(); return; }
    if (param.startsWith('op:')) { startOpen(param.slice(3)); return; }
    // Data puzzle belum ada: muat dulu, lepas tu masuk semula.
    if (!PZD.ready) {
      Z = null; M.mode = param === 'rush' ? 'rush' : param ? 'stage' : 'rating';
      const h = location.hash;
      loadPZ().then(() => { if (S.page && S.page.id === 'puzzle' && location.hash === h) { this.enter(param, opts); render(); } }).catch(() => { M.loadErr = true; render(); });
      return;
    }
    if (param === 'rush') { startRush(); return; }
    if (param) { const i = param.lastIndexOf('-'); startStage(param.slice(0, i), +param.slice(i + 1)); return; }
    const was = M.mode; M.mode = 'rating';
    if (opts.retry) { zRetry(); return; }
    if (opts.theme !== undefined) { theme = opts.theme; nextRating(); return; }
    if (!Z || Z.done || Z.wait || opts.fresh || was !== 'rating') nextRating();
  },
  leave() { clearInterval(rushTick); rushTick = null; },
  render() {
    const z = store.pz;
    if (!Z) return emptyView();
    const rushOverNow = M.mode === 'rush' && M.rush.over;
    showBoard(Z.fen, { orient: Z.hero, last: Z.last, movable: !Z.done && !Z.wait && !rushOverNow, shapes: Z.shapes });
    const head = headFor();
    const ar = Z.alt && !Z.done ? Z.alt.r : null;
    let lines = [Z.alt && !Z.done ? (ar ? `<span class="eng">${gradeHtml(ar.key)} ${esc(whyText(ar, true))}</span>` : '<span class="eng wait">Masta tengah nilai move kau…</span>') : '', Z.text && esc(Z.text)];
    if (Z.done && Z.p.my) lines.push(`Dalam game asal kau main <b>${esc(Z.p.played)}</b>. ${Z.p.gid ? `<a href="#g-${esc(Z.p.gid)}">Buka game tu</a>.` : ''}`);
    else if (Z.done && M.mode !== 'rush') {
      const th = Z.p.themes.filter((t) => THEME[t]).map((t) => `<span class="tag">${THEME[t]}</span>`).join(' ');
      lines.push(`Puzzle ni rating ${Z.p.rating}.${Z.retry ? ' Ulangan, rating kau tak berubah.' : ''}`);
      if (th) lines.push(`<span class="tags">${th}</span>`);
    }
    let side = '';
    if (rushOverNow) {
      const R = M.rush;
      side += say('ok', `Rush habis: ${R.score} betul`, [R.best ? 'Rekod baru kau!' : `Rekod kau: ${store.rushBest || 0}.`, 'Puzzle makin susah setiap kali betul. Main lagi untuk pecahkan rekod.']);
      side += `<div class="row"><button class="btn cta" data-act="rushagain">${icon('f-play')}Main lagi</button></div>`;
    } else if (M.mode === 'open' && M.end && Z.done) {
      const E = M.end;
      side += say(E.pass ? 'ok' : 'no', E.pass ? 'Level 4 lulus!' : 'Belum lulus', [`${M.list.length - M.fails} dari ${M.list.length} betul tanpa silap.`, E.pass ? 'Level Ujian dah terbuka.' : 'Perlu sekurang-kurangnya 6 betul. Cuba lagi.']);
      side += `<div class="done-card">${starRow(E.stars, true)}
        <a class="btn cta cta-big" href="#op-${M.cat}">Balik ke course${icon('next')}</a>
        <button class="btn" data-act="opredo">${icon('redo')}Ulang 10 puzzle</button></div>`;
      side += say(Z.kind, esc(Z.head), lines);
    } else if (M.mode === 'stage' && M.end && Z.done) {
      const E = M.end, last = M.lv >= 10;
      side += say(E.pass ? 'ok' : 'no', E.pass ? `Level ${M.lv} lulus!` : `Level ${M.lv} belum lulus`, [`${M.list.length - M.fails} dari ${M.list.length} betul tanpa silap.`, E.pass ? '' : 'Perlu sekurang-kurangnya 6 betul untuk lulus. Cuba lagi.']);
      side += `<div class="done-card"><p class="stars3">${[1, 2, 3].map((i) => `<span class="${i <= E.stars ? 'on' : ''}">${icon('f-star')}</span>`).join('')}</p>
        ${E.pass && !last ? `<button class="btn cta cta-big" data-act="psnext">Level ${M.lv + 1}${icon('next')}</button>` : ''}
        <button class="btn" data-act="psredo">${icon('redo')}Ulang level ni</button><a class="btn" href="#ps-${M.theme}">Semua level</a></div>`;
      side += say(Z.kind, esc(Z.head), lines);
    } else side += say(Z.kind, esc(Z.head), lines);
    side += movesGrid(Z.hist, 0, false);
    if (M.mode === 'rating') {
      side += `<label class="field"><span>Tema</span><select data-act="ztheme">${FILTERS.map((f) => `<option value="${f}" ${theme === f ? 'selected' : ''}>${f ? THEME[f] : 'Semua tema'}</option>`).join('')}</select></label>`;
      const nf = z.fail.filter((x) => PZD.byId[x]).length;
      if (nf) side += `<div class="row"><button class="btn" data-act="zretry">${icon('redo')}Ulang yang salah (${nf})</button></div>`;
    }
    if (Z.done && M.mode !== 'rush' && !Z.p.my) side += `<p class="out"><a target="_blank" rel="noopener" href="https://lichess.org/training/${esc(Z.p.id)}">Tengok puzzle ni dan game asal kat Lichess</a></p>`;
    if (M.mode !== 'rush') side += `<label class="check eng-toggle"><input type="checkbox" data-act="engine" ${engineOn() ? 'checked' : ''}><span>Masta: kalau move kau bukan jawapan, beritahu sama ada ia bagus atau silap</span></label>`;
    if (M.mode === 'rating' && !isPro()) side += `<p class="pro-left">${icon('f-puzzle')}<span>${puzLeft()} puzzle percuma lagi hari ni. <a href="#pro">Pro: tanpa had</a></span></p>`;
    if (M.mode === 'rating') side += `<p class="note">Semua puzzle dari game sebenar (Lichess). Rating puzzle biasanya lebih tinggi dari rating game: guna untuk tengok trend kau naik.</p>`;
    if (M.mode === 'rush') side += `<p class="note">3 minit. Setiap betul, puzzle seterusnya lebih susah. 3 salah, habis. Takde hint.</p>`;
    let bar;
    if (M.mode === 'rush') bar = `<button class="btn grow" data-act="rushstop" ${rushOverNow ? 'disabled' : ''}>Berhenti</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    else {
      const nextLbl = M.mode === 'stage' || M.mode === 'open' ? (Z.done ? (M.k < M.list.length - 1 ? 'Puzzle seterusnya' : 'Habis') : 'Langkau') : Z.done ? 'Puzzle seterusnya' : 'Langkau';
      bar = `<button class="btn" data-act="zhint" ${Z.done || Z.wait ? 'disabled' : ''}>${icon('bulb')}Hint</button>
      <button class="btn" data-act="zsolve" ${Z.done || Z.wait ? 'disabled' : ''}>${icon('eye')}Jawapan</button>
      <button class="btn grow ${Z.done ? 'primary' : ''}" data-act="znext" ${(M.mode === 'stage' || M.mode === 'open') && M.end && Z.done ? 'disabled' : ''}>${nextLbl}${icon('next')}</button>
      <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    }
    return { head, side, bar };
  },
  actions: {
    zhint: () => zHint(),
    zsolve: () => zSolve(),
    znext: () => {
      if (M.mode === 'mine') { if (!Z.done) zFail(); mineNext(); return; }
      if (M.mode === 'stage' || M.mode === 'open') {
        if (!Z.done) { zFail(); Z.done = true; if (M.k >= M.list.length - 1) { stageEnd(); render(); return; } }
        stageNext(); return;
      }
      nextRating();
    },
    zretry: () => zRetry(),
    psnext: () => navigate(`pz-${M.theme}-${M.lv + 1}`),
    psredo: () => startStage(M.theme, M.lv),
    opredo: () => startOpen(M.cat),
    rushagain: () => startRush(),
    rushstop: () => rushOver(),
  },
  onInput(t) {
    if (t.dataset.act === 'ztheme') { theme = t.value; nextRating(); render(); }
    else if (t.dataset.act === 'engine') { store.engine = t.checked; save(); render(); }
  },
  get debug() { return { Z, M, zUser, startPuzzle, rushOver }; },
};
