// Main lawan bot yang main macam manusia (src/core/bots.js), dengan jam dan Masta yang tegur silap.
// Game yang habis disimpan dalam Game aku; Review buka analisis penuh (src/pages/analysis.js).
import {loose} from '../core/safety.js';
import { Chess } from 'chess.js';
import { esc, pick, sideName, uciMove, sleep } from '../core/util.js';
import { LESSONS } from '../core/data.js';
import { store, save, bump, profColor } from '../core/store.js';
import { act } from '../core/reward.js';
import { B, showBoard, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, T, newTick, render, navigate } from '../core/app.js';
import { BOTS, botByLv, botMove, thinkMs, initials } from '../core/bots.js';
import { botLocked, lockTag, PRICE, markFunnel } from '../core/pro.js';
import { engineSearch, analyze, moveLoss, flagMove, pvSan, lineText, threatOf, AN, THREATS, PIECE } from '../core/engine.js';
import { V, speak, pickVoice, sanSpeak } from '../core/voice.js';
import { icon, glyphHtml, movesGrid, say, gtabs } from '../core/ui.js';
import { explainMove, explainHtml, explainShapes, readMove, readHtml } from '../core/explain.js';
import { addGame } from '../core/games.js';
import { playerName, initial } from '../core/profile.js';
import {whiteScore, positionBar, openingGuide} from '../core/position.js';
import { gradeHtml } from '../core/coach.js';

const P = { eval: null, game: new Chess(), user: 'w', busy: false, over: '', shapes: [], engineErr: false, counted: false, verdict: null, pending: false, guide: null, chat: '', clock: null, saved: null };
const bot = () => botByLv(store.level || 3);

// ───────── jam ─────────
export const TC = [['none', 'Tanpa jam', 0, 0], ['15+10','15+10',900,10], ['10', '10 min', 600, 0], ['5', '5 min', 300, 0], ['3+2', '3+2', 180, 2]];
let tick = null;
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function clockNew() {
  clearInterval(tick); tick = null;
  const tc = TC.find((x) => x[0] === store.tc);
  P.clock = tc && tc[2] ? { w: tc[2] * 1000, b: tc[2] * 1000, inc: tc[3] * 1000, t0: null, on: false } : null;
}
const clockLeft = (c) => { const C = P.clock; if (!C) return null; const run = C.on && C.t0 && P.game.turn() === c && !P.over; return C[c] - (run ? Date.now() - C.t0 : 0); };
// Dipanggil lepas setiap move: tolak masa pihak yang baru jalan, tambah increment, mula jam lawan.
function clockMoved(color) {
  const C = P.clock;
  if (!C || P.over) return;
  const now = Date.now();
  if (C.on && C.t0) C[color] -= now - C.t0;
  if (C.on) C[color] += C.inc;
  C.on = true; C.t0 = now;
  if (!tick) tick = setInterval(clockTick, 250);
}
function clockTick() {
  const C = P.clock;
  if (!C || P.over) { clearInterval(tick); tick = null; return; }
  for (const c of ['w', 'b']) { const el = document.getElementById('clk-' + c); if (el) { const v = clockLeft(c); el.textContent = fmt(v); el.classList.toggle('low', v < 20000); el.classList.toggle('run', P.game.turn() === c); } }
  const side = P.game.turn(), left = clockLeft(side);
  if (left <= 0) {
    C[side] = 0; newTick();
    P.over = side === P.user ? 'Masa kau habis. Kau kalah.' : 'Masa lawan habis. Kau menang!';
    P.busy = false; P.pending = false;
    endChat(side !== P.user);
    clearInterval(tick); tick = null;
    render();
  }
}
function clockPause() { const C = P.clock; if (C && C.on && C.t0) { C[P.game.turn()] -= Date.now() - C.t0; C.t0 = null; } }
function clockResume() { const C = P.clock; if (C && C.on && !C.t0 && !P.over) { C.t0 = Date.now(); if (!tick) tick = setInterval(clockTick, 250); } }
const timed = () => !!P.clock;
function endChat(userWon) {
  sfx(userWon === true ? 'win' : userWon === false ? 'lose' : 'draw');
  const b = bot();
  P.chat = userWon ? b.say.lose : b.say.win;
  const st = store.botStats || (store.botStats = {});
  const r = st[b.id] || (st[b.id] = { w: 0, l: 0, d: 0 });
  if (userWon === true) r.w++; else if (userWon === false) r.l++; else r.d++;
  if (userWon) store.wins[b.lv] = (store.wins[b.lv] || 0) + 1;
  save();
  saveGame(userWon);
}
// Simpan game dalam Game aku (kalau sekurang-kurangnya satu move setiap pihak).
function saveGame(userWon) {
  const h = P.game.history();
  if (h.length < 2) return;
  const b = bot(), me = playerName() || 'Kau';
  const res = userWon === null ? '1/2-1/2' : (userWon === true) === (P.user === 'w') ? '1-0' : '0-1';
  const how = P.game.isCheckmate() ? 'checkmate' : P.over.includes('Masa') ? 'masa habis' : P.over.includes('menyerah') ? 'menyerah' : userWon === null ? 'seri' : '';
  const tc = (TC.find((x) => x[0] === (store.tc || 'none')) || TC[0]);
  const g = { id: 'b' + Date.now().toString(36), src: 'bot', date: Date.now(), white: P.user === 'w' ? me : b.name, black: P.user === 'b' ? me : b.name, wr: P.user === 'w' ? null : b.rating, br: P.user === 'b' ? null : b.rating, user: P.user, result: res, how, rescues:P.savedCount||0, tc: P.practice?'Latihan opening':P.replayClock ? 'Baki asal' : tc[2] ? tc[1] : '', moves: h.join(' ') };
  addGame(g);
  P.saved = g.id;
}
const coachOn = () => store.coach.tone !== 'off';
const bookFor = (h, hero) => LESSONS.filter((L) => L.hero === hero && L.sans.length > h.length && h.every((s, i) => L.sans[i] === s));
const here = () => S.page && S.page.id === 'play';
let setOpen = null; // ingat tetapan terbuka atau tutup antara render
document.addEventListener('click', (e) => { const sm = e.target.closest && e.target.closest('.settings > summary'); if (sm) setOpen = !sm.parentElement.open; }, true);

// {best} = move lebih baik, {why} = apa jadi lepas move kau
const LINES = {
  gentle: {
    good: ['Good move. {best} was slightly better.', 'Fine move. {best} was a touch stronger.'],
    inacc: ['Not bad, but {best} was a little stronger.', 'A small slip. {best} was more accurate.'],
    mistake: ['That is a mistake. {why} {best} was better.', 'Careful. {why} {best} was the move here.'],
    blunder: ['That is a blunder. {why} Take it back and look for {best}.', 'Hold on. {why} {best} was much better.'],
    mated: ['That is checkmate. Review the game and find where it turned.'],
    won: ['Checkmate. Well played.'],
  },
  strict: {
    good: ['Acceptable. {best} was better.', 'Okay. {best} was more precise.'],
    inacc: ['Sloppy. {best} was better.', 'Not precise. You should play {best}.'],
    mistake: ['No. That is a mistake. {why} You should play {best}.', 'Wrong. Think before you move. {why} {best} was the move.'],
    blunder: ['Stop. That is a blunder. {why} You should have played {best}.', 'What are you doing? {why} {best} was right there.'],
    mated: ['Checkmate. You earned that one. Review it.'],
    won: ['Checkmate. Good. Do it again.'],
  },
  savage: {
    good: ['Fine. But {best} was better.', 'Not terrible. {best} was stronger.'],
    inacc: ['Lazy move. {best} was better, and you know it.', 'Half asleep? {best} was the move.'],
    mistake: ['What the hell was that? {why} You should play {best}.', 'Did you even look at the board? {why} Play {best}.'],
    blunder: ['What the fuck are you doing? {why} You should play {best}.', 'Are you kidding me? {why} {best} was right there. Take it back.'],
    mated: ['Checkmate. Embarrassing. Go review that mess.'],
    won: ['Checkmate. About time.'],
  },
};
const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (_, k) => v[k] || '').replace(/\s+/g, ' ').trim();

async function coachJudge(fenBefore, mv, wasBook) {
  const t = T.n;
  const tone = store.coach.tone;
  P.busy = true; P.verdict = null; render();
  const fenAfter = P.game.fen();
  if (P.game.isCheckmate()) { const l = pick(LINES[tone].won); P.verdict = { kind: 'ok', head: 'Checkmate', text: l }; speak(l); return afterMove(); }
  if (wasBook || P.game.isDraw() || P.game.isStalemate()) { if (wasBook) P.verdict = { kind: 'ok', head: `${mv.san} is a book move`, text: '' }; return afterMove(); }
  const uci = mv.from + mv.to + (mv.promotion || '');
  const ml = await moveLoss(fenBefore, uci, fenAfter);
  if (t !== T.n) return;
  const fl = ml ? flagMove(ml, mv.color, fenBefore, fenAfter) : null;

  if (!fl || !fl.flagged) {
    if (ml && uci === ml.a0.best) P.verdict = { kind: 'ok', head: `${mv.san} is the best move`, grade: 'best', text: '' };
    else if (ml && ml.a0.best) {
      // Bukan silap besar, tapi ada move lebih baik: cikgu tetap beritahu.
      const b = pvSan(fenBefore, [ml.a0.best], 1)[0];
      const bestSan = b ? b.san : '';
      const loss = Math.max(0, ml.loss);
      if (bestSan && loss >= 60) P.verdict = { kind: '', head: mv.san, glyph: '?!', label: 'Inaccuracy', grade: 'inacc', text: fill(pick(LINES[tone].inacc), { best: bestSan }) };
      else if (bestSan && loss >= 15) P.verdict = { kind: 'ok', head: `${mv.san} is a good move`, grade: 'good', text: fill(pick(LINES[tone].good), { best: bestSan }) };
    }
    return afterMove();
  }
  const { loss, a0, a1 } = ml;
  const { sw1, sw0 } = fl;
  const sev = loss >= 350 || fl.mate ? 'blunder' : 'mistake';
  const pause = !timed() && (tone !== 'gentle' || loss >= 300 || fl.mate);
  const best = pvSan(fenBefore, a0.pv.length ? a0.pv : [a0.best], 5);
  const reply = pvSan(fenAfter, a1.pv.length ? a1.pv : (a1.best ? [a1.best] : []), 5);
  const bestSan = best.length ? best[0].san : '';
  const replySan = reply.length ? reply[0].san : '';
  const why = (sayIt) => {
    const R = sayIt ? sanSpeak(replySan) : replySan, Bm = sayIt ? sanSpeak(bestSan) : bestSan;
    if (a1.score >= 9000) return `That allows checkmate in ${10000 - a1.score}.`;
    if (a0.score >= 9000) return `You missed checkmate in ${10000 - a0.score}.`;
    if (sw1.net <= -2 && sw1.lost && replySan) return `Your opponent plays ${R} and you lose your ${PIECE[sw1.lost]}.`;
    if (sw0.net >= 2 && sw0.won) return `You missed ${Bm}, which wins a ${PIECE[sw0.won]}.`;
    if (sw1.net <= -1 && replySan) return `Your opponent plays ${R} and wins a pawn.`;
    return replySan ? `Your opponent plays ${R} and your position gets worse.` : '';
  };
  const tpl = pick(LINES[tone][sev]);
  const text = fill(tpl, { best: bestSan, why: why(false) });
  speak(fill(tpl, { best: sanSpeak(bestSan), why: why(true) }));
  const num = Math.ceil(P.game.history().length / 2);
  P.verdict = {
    kind: 'no', grade: sev, head: `${num}${mv.color === 'w' ? '.' : '...'} ${mv.san}`, glyph: sev === 'blunder' ? '??' : '?',
    label: sev === 'blunder' ? 'Blunder' : 'Mistake', text,
    better: best.length ? `Better: ${lineText(best)}` : '', happens: reply.length ? `What happens now: ${lineText(reply)}` : '',
  };
  if (!pause) return afterMove();
  P.pending = true; P.busy = false;
  P.shapes = [];
  if (a0.best) P.shapes.push({ orig: a0.best.slice(0, 2), dest: a0.best.slice(2, 4), brush: 'green' });
  if (a1.best && a1.best.length >= 4) P.shapes.push({ orig: a1.best.slice(0, 2), dest: a1.best.slice(2, 4), brush: 'red' });
  render();
}
// Hint: move terbaik, kenapa (tujuan dia), apa lawan dijangka balas, dan threat lawan sekarang.
async function showGuide() {
  const fen = P.game.fen();
  const stale = () => P.game.fen() !== fen || !here() || P.pending;
  P.guide = { fen, ex: null }; render();
  const a = await analyze(fen);
  if(stale())return;
  if(!a.best){P.guide=null;P.engineErr=true;render();return;}
  P.shapes = [{ orig: a.best.slice(0, 2), dest: a.best.slice(2, 4), brush: 'green' }];
  render();
  const ex = await explainMove(fen, a.best);
  if (stale() || !P.guide || P.guide.fen !== fen) return;
  if(ex)P.guide.ex=ex;else P.guide=null;
  if (ex) P.shapes = explainShapes(ex);
  render();
}

export function newGame(prefix, user, replayClock, practice=false,fromLoss=false) {
  newTick();
  P.game = new Chess();
  for (const s of prefix || []) P.game.move(s);
  P.user = user || P.user; P.eval = null; P.busy = false; P.over = ''; P.shapes = []; P.counted = false; P.won = false; P.verdict = null; P.pending = false; P.guide = null; P.saved = null; P.read = null;
  P.chat = bot().say.hello;
  P.fromLoss=fromLoss;P.savedCount=0;P.practice=practice;P.practiceStart=P.game.history().length;
  clockNew();
  if(practice) P.clock=null;
  P.replayClock = !!replayClock;
  if (replayClock) {
    P.clock = {...replayClock, on:true, t0:null};
    clockResume();
  }
  sfx('start');
  AN.clear(); THREATS.clear();
  afterMove();
}
function checkOver() {
  const g = P.game;
  if (g.isCheckmate()) {
    const n = Math.ceil(g.history().length / 2);
    P.over = g.turn() !== P.user ? `Checkmate. Kau menang dalam ${n} move.` : `Kau kena mate dalam ${n} move.`;
  } else if (g.isStalemate()) P.over = 'Stalemate. Seri.';
  else if (g.isDraw()) P.over = 'Seri.';
  else P.over = '';
  // Rekod keputusan lawan bot (untuk laluan belajar dan statistik), sekali je setiap game.
  if (P.over && !P.won) { P.won = true; endChat(g.isCheckmate() ? g.turn() !== P.user : null); clearInterval(tick); tick = null; }
  if (P.over && !P.counted && g.history().length >= 16) {
    P.counted = true; bump('game');
    // Streak dan lencana: menang = mate lawan bot. Kuda Pembunuh = move terakhir (mate) oleh kuda kau.
    const win = g.isCheckmate() && g.turn() !== P.user;
    const lastMv = g.history({ verbose: true }).slice(-1)[0];
    act({ kind: 'game', win }, { knightMate: win && !!lastMv && lastMv.piece === 'n' && lastMv.color === P.user });
  }
  return !!P.over;
}
function afterMove() {
  P.shapes = []; P.pending = false; P.guide = null;
  if (checkOver()) {
    P.busy = false;
    if (coachOn() && P.game.isCheckmate() && P.game.turn() === P.user) { const l = pick(LINES[store.coach.tone].mated); P.verdict = { kind: 'no', head: 'Checkmate', text: l }; speak(l); }
    render(); return;
  }
  if (P.game.turn() !== P.user) { oppTurn(); return; }
  P.busy = false;
  render();
  if (store.coach.guide && !P.practice) playHint();
  else if (coachOn()) analyze(P.game.fen());
}
// Baca lawan: lepas bot jalan, Masta terangkan tujuan move dia dan ancaman dia (bukan dalam game berjam).
const readOn = () => store.coach.read !== false && !timed();
function readOpp(fenB, mv) {
  if (!readOn() || !mv) { P.read = null; return; }
  const fenA = P.game.fen();
  P.read = { fen: fenA, x: null };
  readMove(fenB, mv.from + mv.to + (mv.promotion || '')).then((x) => { if (P.read && P.read.fen === fenA) { P.read.x = x; if (here()) render(); } });
}
async function oppTurn() {
  const t = T.n;
  P.busy = true; render();
  const h = P.game.history();
  const fenB = P.game.fen();
  let done = false;
  if (store.script && !P.practice) {
    const c = bookFor(h, P.user);
    if (c.length && !P.practice) { await sleep(550); if (t !== T.n) return; P.game.move(pick(c).sans[h.length]); done = true; }
  }
  if (!done) {
    const b = bot();
    const t0 = Date.now();
    const bm = await botMove(b, P.game);
    if (t !== T.n) return;
    // Masa berfikir macam manusia (tolak masa enjin yang dah guna).
    const wait = thinkMs(b, P.game.moves().length, clockLeft(P.game.turn())) - (Date.now() - t0);
    if (wait > 0) { await sleep(wait); if (t !== T.n) return; }
    let mv = null;
    if (bm) { try { mv = P.game.move({ from: bm.from, to: bm.to, promotion: bm.promotion }); } catch (e) { mv = null; } }
    if (!mv) { P.engineErr = true; mv = P.game.move(pick(P.game.moves())); }
    if (mv.captured && 'nbrq'.includes(mv.captured) && b.say.capture) P.chat = b.say.capture;
    else if (mv.san.includes('+') && b.say.check && Math.random() < 0.5) P.chat = b.say.check;
  } else await sleep(0);
  const hv = P.game.history({ verbose: true });
  readOpp(fenB, hv[hv.length - 1]);
  clockMoved(P.game.turn() === 'w' ? 'b' : 'w');
  afterMove();
}
async function onMove(orig, dest) {
  const promo = await promoFor(P.game.fen(), orig, dest);
  playUser(orig, dest, promo);
}
function playUser(orig, dest, promo) {
  if (P.busy || P.over || P.pending) { render(); return; }
  const fenBefore = P.game.fen();
  const h = P.game.history();
  let mv;
  try { mv = P.game.move({ from: orig, to: dest, promotion: promo }); } catch (e) { render(); return; }
  if(!timed()&&store.checkFirst){
    const hits=loose(P.game,mv);
    if(hits.size&&!confirm('Pasti? Lawan boleh makan di '+[...hits.keys()].join(', ')+' dan kau rugi material. Batal untuk pilih semula.')){
      P.game.undo();P.savedCount=(P.savedCount||0)+1;render();return;
    }
  }
  newTick();
  if(P.fromLoss&&store.rapidPlan){store.rapidPlan.replayDay=new Date().toLocaleDateString('sv');save();P.fromLoss=false;}
  clockMoved(mv.color);
  P.shapes = []; P.guide = null; P.verdict = null;
  if (!coachOn()) return afterMove();
  const wasBook = bookFor(h, P.user).some((L) => L.sans[h.length] === mv.san);
  coachJudge(fenBefore, mv, wasBook);
}
function playUndo() {
  if (!P.game.history().length || timed() || (P.practice && P.game.history().length<=P.practiceStart)) return;
  newTick();
  P.game.undo();
  if (P.game.turn() !== P.user && P.game.history().length) P.game.undo();
  P.busy = false; P.over = ''; P.shapes = []; P.pending = false; P.guide = null;
  P.verdict=null;P.read=null;
  if (P.game.turn() !== P.user) oppTurn(); else render();
}
function playHint() {
  if (P.busy || P.over || P.pending || P.game.turn() !== P.user || timed()) return;
  const h = P.game.history();
  const c = bookFor(h, P.user);
  if (c.length && !P.practice) {
    const seen = new Set();
    P.shapes = [];
    for (const L of c) { const m = L.line[h.length]; if (!seen.has(m.san)) { seen.add(m.san); P.shapes.push({ orig: m.from, dest: m.to, brush: 'yellow' }); } }
    render(); return;
  }
  showGuide();
}

// ───────── paparan ─────────
function settings() {
  const tn = store.coach.tone;
  const vsel = pickVoice();
  const b = bot(), st = (store.botStats || {})[b.id];
  const tcName = P.practice ? 'Latihan tanpa jam' : P.replayClock ? 'Baki asal' : (TC.find((x) => x[0] === (store.tc || 'none')) || TC[0])[1];
  return `<details class="settings" ${(setOpen ?? !P.game.history().length) ? 'open' : ''}><summary>${icon('gear')}Tetapan game<span>${sideName(P.user)}, lawan ${esc(b.name)}, ${tcName}</span></summary>
    <div class="field"><span>Pilih lawan</span><div class="bots">${BOTS.map((x) => `<button class="bot-pick" data-act="pickbot" data-lv="${x.lv}" aria-pressed="${x.lv === b.lv}"><span class="bot-av" style="--c:${x.color}">${initials(x.name)}</span><span><b>${esc(x.name)}${lockTag(botLocked(x.lv))}</b><small>${x.rating}, ${esc(x.style)}</small></span></button>`).join('')}</div>
      <small class="hint">${esc(b.blurb)}${st ? ` Rekod kau: menang ${st.w}, kalah ${st.l}, seri ${st.d}.` : ''}</small>
      ${P.proBot && botLocked(P.proBot) ? `<div class="pro-inline">${icon('lock')}<span><b>${esc(botByLv(P.proBot).name)} (${botByLv(P.proBot).rating}) untuk Masta Pro</b><small>Lawan semua 8 bot sampai Masta Bot 2400. RM${esc(PRICE())} sekali bayar.</small></span><a class="btn small primary" href="#pro">Dapatkan Pro</a></div>` : ''}</div>
    <div class="field"><span>Kau main</span><div class="seg"><button data-act="color" data-c="w" aria-pressed="${P.user === 'w'}">Putih</button><button data-act="color" data-c="b" aria-pressed="${P.user === 'b'}">Hitam</button></div></div>
    <div class="field"><span>Jam</span><div class="seg mc-times">${TC.map(([k, n]) => `<button data-act="tc" data-v="${k}" aria-pressed="${(store.tc || 'none') === k}">${n}</button>`).join('')}</div>
      <small class="hint">Dengan jam: macam game sebenar. Takde undo, takde hint, Masta cuma komen.</small></div>
    <div class="field"><span>Masta (komen masa main)</span><div class="seg seg4">${[['off', 'Off'], ['gentle', 'Lembut'], ['strict', 'Strict'], ['savage', 'Savage']].map(([k, n]) => `<button data-act="tone" data-t="${k}" aria-pressed="${tn === k}">${n}</button>`).join('')}</div>
    ${tn === 'savage' ? '<small class="hint">Savage guna bahasa kasar dalam English, termasuk suara.</small>' : ''}</div>
    <label class="check"><input type="checkbox" data-act="meter" ${store.coach.meter!==false?'checked':''}><span>Bar posisi tanpa jam · + Putih, − Hitam. Anggaran enjin, bukan peratus menang.</span></label>
    <label class="check"><input type="checkbox" data-act="read" ${store.coach.read !== false ? 'checked' : ''}><span>Baca lawan: terangkan setiap move lawan dan apa yang dia ugut.</span></label>
    <label class="check"><input type="checkbox" data-act="guide" ${store.coach.guide ? 'checked' : ''}><span>Tunjuk move terbaik dan threat lawan sebelum aku jalan.</span></label>
    <label class="check"><input type="checkbox" data-act="script" ${store.script ? 'checked' : ''}><span>Lawan ikut skrip line buku selagi move aku padan.</span></label>
    <label class="check"><input type="checkbox" data-act="voice" ${store.coach.voice ? 'checked' : ''}><span>Suara Masta (English)</span></label>
    ${V.list.length ? `<div class="row"><select data-act="vname" aria-label="Suara">${V.list.map((v) => `<option value="${esc(v.name)}" ${vsel && vsel.name === v.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select><button class="btn small" data-act="vtest">Test</button></div>` : '<small class="hint">Browser ni takde suara English. Masta guna teks je.</small>'}
  </details>`;
}

// Discard stale engine replies after undo, navigation or a new game.
function meter(){
 if(timed()||store.coach.meter===false||P.over)return '';
 const g=P.game,fen=g.fen(),turn=g.turn();
 if(P.busy && !P.pending)return positionBar(null,true);
 if(P.eval?.fen!==fen){
   const entry=P.eval={fen,cp:null,waiting:true};
   analyze(fen).then(a=>a?.best?whiteScore(turn,a.score):null).catch(()=>null).then(cp=>{
     if(P.eval!==entry)return;
     entry.cp=cp;entry.waiting=false;
     if(here()&&P.game===g&&g.fen()===fen&&!P.over&&!timed()&&store.coach.meter!==false){
       const el=document.getElementById('bot-meter');
       if(el)el.innerHTML=positionBar(cp);
     }
   });
 }
 return `<div id="bot-meter">${positionBar(P.eval.cp,P.eval.waiting)}</div>`;
}
function renderGame(h, myTurn) {
  const g = P.game;
  const vd = P.verdict;
  let side = '';
  if (P.over) {
    side += say(P.over.includes('menang') ? 'ok' : vd && vd.kind === 'no' ? 'no' : '', esc(P.over), [vd && vd.text && esc(vd.text), P.saved ? 'Game ni dah disimpan dalam Game aku. Tekan Review: Masta analisis setiap move, tunjuk silap kau dan move yang lebih baik.' : '']);
    if (P.saved) side += `<div class="row"><button class="btn cta" data-act="review">${icon('eye')}Review game ni</button><button class="btn" data-act="new">${icon('plus')}Main lagi</button></div>`;
  }
  else if (vd && (P.pending || vd.kind === 'no' || !P.busy)) {
    side += say(vd.kind, `${esc(vd.head)}${glyphHtml(vd.glyph || '')}${vd.grade ? ` ${gradeHtml(vd.grade)}` : vd.label ? ` <small class="sev">${vd.label}</small>` : ''}`,
      [vd.text && esc(vd.text), vd.better && `<span class="pv">${esc(vd.better)}</span>`, vd.happens && `<span class="pv">${esc(vd.happens)}</span>`,
        P.pending && '<span class="pv">Hijau ialah move yang lebih baik. Merah ialah jawapan lawan.</span>']);
    if (P.pending) side += `<div class="row"><button class="btn primary" data-act="undo">${icon('undo')}Take back</button><button class="btn" data-act="goon">Teruskan juga</button></div>`;
  } else if (P.busy) side += say('', 'Lawan tengah fikir', ['&nbsp;']);
  else side += say('', 'Giliran kau', [`Kau main ${sideName(P.user)}.${P.engineErr ? ' Engine tak dapat start, lawan main move rawak.' : ''}`]);
  const rd = P.read && P.read.fen === g.fen() && !P.over ? P.read : null;
  if (rd) side += rd.x ? readHtml(rd.x, bot().name) : '<div class="read"><b class="read-h">Masta tengah baca move lawan…</b></div>';
  const gd = P.guide && P.guide.fen === g.fen() ? P.guide : null;
  if(myTurn&&!timed()&&(P.practice||coachOn())&&h.length&&(P.practice||!bookFor(h,P.user).length)){
    const cue=openingGuide(g,h,P.user);
    if(cue)side=`<div class="radar"><b>${esc(cue.title)} · Apa rancangan kau?</b>${esc(cue.text)}</div>`+side;
  }
  if (gd) side += gd.ex ? explainHtml(gd.ex, { title: `Move terbaik: ${gd.ex.san}` }) + '<p class="hint">Hijau ialah move terbaik, biru jawapan lawan yang dijangka, merah threat lawan sekarang.</p>' : say('', 'Masta tengah fikir…', ['Cari move terbaik, kenapa, dan threat lawan.']);
  else if (!P.over && !P.pending && g.turn() === P.user) {
    const c = bookFor(h, P.user);
    if (c.length && h.length && !timed() && !P.practice) {
      const names = c.slice(0, 4).map((L) => `<a href="#l-${L.id}">${esc(L.name)}</a>`).join(', ');
      side += `<div class="radar"><b>Kau masih dalam line buku</b>${names}${c.length > 4 ? ` dan ${c.length - 4} lagi` : ''}. Tekan Hint kalau lupa move seterusnya.</div>`;
    } else if (!h.length) {
      side += `<div class="radar"><b>Semua line masih terbuka</b>Mula dengan opening yang kau dah drill. Kalau move kau padan dengan mana-mana line, lawan akan ikut skrip.</div>`;
    }
  }
  side += movesGrid(g.history({ verbose: true }).map((m, i) => ({ san: m.san, color: m.color, num: Math.floor(i / 2) + 1 })), 0, false);
  if(!timed())side+='<button class="btn" data-act="checkFirst" aria-pressed="'+!!store.checkFirst+'">Semak dulu: '+(store.checkFirst?'On':'Off')+'</button><p class="hint">'+(store.checkFirst||P.savedCount?'Diselamatkan '+(P.savedCount||0)+' kali. Sasaran 0. Cuba Off selepas satu game bersih.':'Bila On, Masta tanya "Pasti?" sebelum move yang bagi lawan makan buah kau.')+'</p>';
  side += settings();
  const bar = P.over
    ? `<button class="btn" data-act="new">${icon('plus')}Baru</button>
    <button class="btn grow primary" data-act="review" ${P.saved ? '' : 'disabled'}>${icon('eye')}Review</button>
    <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`
    : `<button class="btn" data-act="new">${icon('plus')}Baru</button>
    ${timed() ? `<button class="btn grow" data-act="resign" ${!h.length ? 'disabled' : ''}>${icon('flag')}Menyerah</button>` : `<button class="btn" data-act="undo" ${h.length && (!P.practice||h.length>P.practiceStart) ? '' : 'disabled'}>${icon('undo')}Undo</button>
    <button class="btn grow primary" data-act="phint" ${myTurn ? '' : 'disabled'}>${icon('bulb')}Hint</button>`}
    <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
  return { side, bar };
}

export default {
  id: 'play', tab: 'play', board: true,
  match: (h) => (h === 'main' ? '' : null),
  leave() { clockPause(); },
  enter(param, opts) {
    B.mover = onMove;
    if (opts.prefix) return newGame(opts.prefix, opts.user, opts.replayClock, opts.practice,opts.fromLoss);
    clockResume();
    if (opts.fresh || !P.game.history().length || P.over) return newGame([], P.user);
    if (P.game.turn() !== P.user && !P.pending && !P.over) oppTurn();
  },
  render() {
    const g = P.game;
    const hv = g.history({ verbose: true });
    const h = hv.map((m) => m.san);
    const myTurn = g.turn() === P.user && !P.over && !P.busy && !P.pending;
    const last = hv.length ? hv[hv.length - 1] : null;
    showBoard(g.fen(), { orient: P.user, last: last ? [last.from, last.to] : null, movable: myTurn, shapes: P.shapes });
    const b = bot(), opp = P.user === 'w' ? 'b' : 'w';
    const clk = (c) => (P.clock ? `<span class="clock ${P.game.turn() === c && P.clock.on && !P.over ? 'run' : ''}" id="clk-${c}">${fmt(clockLeft(c))}</span>` : '');
    const turn = (c) => (!P.over && P.game.turn() === c ? 'turn' : '');
    const mid = h.length && !P.over;
    const head = mid ? '' : gtabs('play');
    const top = `<div class="player ${turn(opp)}"><span class="bot-av" style="--c:${b.color}">${initials(b.name)}</span><span class="pl-txt"><b>${esc(b.name)}</b><small>${b.rating}, ${esc(b.style)}</small></span>${clk(opp)}</div>
      ${P.chat ? `<p class="chat">${esc(P.chat)}</p>` : ''}`;
    const nm = playerName() || 'Kau';
    const foot = `<div class="player ${turn(P.user)}"><span class="avatar" style="background:${profColor()}">${esc(initial())}</span><span class="pl-txt"><b>${esc(nm)}</b><small>Kau main ${sideName(P.user)}${h.length ? `, ${Math.ceil(h.length / 2)} move` : ''}</small></span>${clk(P.user)}</div>`;
    // Phone: papan penuh skrin, jadi ancaman lawan ditunjuk terus bawah papan (kad penuh ada dalam panel bawah).
    const rd = P.read && P.read.x && P.read.fen === P.game.fen() && !P.over ? P.read.x : null;
    const foot2 = rd && rd.threat ? `<p class="read-mini">${icon('eye')}<span><b>${esc(rd.san)}:</b> ${esc(rd.threat)}</span></p>` : '';
    const v = renderGame(h, myTurn);
    if(P.practice){
      const played=Math.ceil((h.length-P.practiceStart)/2);
      v.side=`<div class="row"><a class="btn" href="#fokus">← Coach</a><b>${played>=3?'3 langkah selesai · teruskan jika mahu':played+'/3 langkah selepas opening'}</b></div>`+v.side;
    }
    const tc = (TC.find((x) => x[0] === (store.tc || 'none')) || TC[0]);
    return { head, top, foot: meter() + foot + foot2, title: `Lawan ${b.name}`, sub: `Rating ${b.rating}${P.practice ? ', Latihan tanpa jam' : P.replayClock ? ', Baki asal' : tc[2] ? `, ${tc[1]}` : ''}`, back: '#utama', ...v };
  },
  actions: {
    checkFirst(){store.checkFirst=!store.checkFirst;save();render();},
    new: () => newGame([], P.user),
    undo: () => playUndo(),
    phint: () => playHint(),
    color: (t) => newGame([], t.dataset.c),
    pickbot: (t) => {
      const lv = +t.dataset.lv;
      // Bot Pro tanpa Pro: tunjuk kad Pro bawah senarai bot, level tak bertukar.
      if (botLocked(lv)) { P.proBot = lv; markFunnel('lock'); render(); return; }
      P.proBot = 0; store.level = lv; save(); newGame([], P.user);
    },
    tc: (t) => { store.tc = t.dataset.v; save(); newGame([], P.user); },
    goon: () => { if (P.pending) { newTick(); afterMove(); } },
    tone: (t) => { store.coach.tone = t.dataset.t; save(); render(); if (coachOn()) speak({ gentle: 'Okay. I will go easy on you.', strict: 'Strict mode. Think before you move.', savage: 'Savage mode. Do not waste my time.' }[store.coach.tone]); },
    vtest: () => speak('Knight to F 3. That is the best move.'),
    review: () => { if (P.saved) navigate('g-' + P.saved); },
    resign: () => { if (P.over) return; newTick(); P.over = 'Kau menyerah.'; P.busy = false; P.pending = false; if (!P.won) { P.won = true; endChat(false); } clearInterval(tick); tick = null; render(); },
  },
  onInput(t) {
    const a = t.dataset.act;
    if (a === 'meter') {store.coach.meter=t.checked;save();render();}
    else if (a === 'script') { store.script = t.checked; save(); }
    else if (a === 'read') { store.coach.read = t.checked; save(); if (!t.checked) P.read = null; render(); }
    else if (a === 'guide') { store.coach.guide = t.checked; save(); if (store.coach.guide) playHint(); else { P.shapes = []; P.guide = null; render(); } }
    else if (a === 'voice') { store.coach.voice = t.checked; save(); if (!store.coach.voice && 'speechSynthesis' in window) window.speechSynthesis.cancel(); }
    else if (a === 'vname') { store.coach.vname = t.value; save(); speak('This is Masta, your coach.'); }
  },
  get debug() { return { P, playUser, newGame, clockLeft }; },
};
