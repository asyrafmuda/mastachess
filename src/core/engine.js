// Stockfish 19 lite (WASM) dalam Web Worker, plus analisis untuk Masta dan review.
import { Chess } from 'chess.js';
import { $, uciMove } from './util.js';

export const LEVELS = [null, [0, 1, 80], [2, 2, 120], [5, 4, 200], [8, 6, 300], [11, 8, 450], [14, 10, 650], [17, 13, 900], [20, 18, 1400]];
const E = { w: null, cur: null, chain: Promise.resolve() };

function engineStart() {
  if (E.w) return;
  // Stockfish 19 lite (WASM). Versi web: fail sendiri (meta masta-sf), loader ambil .wasm sebelah dia.
  // Versi satu fail: loader dan .wasm dibenam sebagai base64. Page tanpa origin (file://, iframe sandbox) tak boleh fetch
  // blob URL dari dalam worker, jadi .wasm dibawa masuk dalam skrip worker sendiri dan fetch() untuk fail tu dijawab terus.
  const src = $('#sf-src');
  if (src) {
    const bin = atob(src.textContent.trim());
    const loader = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) loader[i] = bin.charCodeAt(i);
    const pre = `const __B=${JSON.stringify($('#sf-wasm').textContent.trim())};const __f=self.fetch.bind(self);`
      + `self.fetch=(u,o)=>String(u).endsWith('masta-sf.wasm')?Promise.resolve(new Response(Uint8Array.from(atob(__B),(c)=>c.charCodeAt(0)),{headers:{'Content-Type':'application/wasm'}})):__f(u,o);\n`;
    E.w = new Worker(URL.createObjectURL(new Blob([pre, loader], { type: 'application/javascript' })) + '#masta-sf.wasm');
  } else E.w = new Worker(document.querySelector('meta[name="masta-sf"]').content);
  E.w.onmessage = (e) => {
    const s = String(e.data);
    const c = E.cur;
    if (!c) return;
    const m = s.match(/score (cp|mate) (-?\d+)/);
    const k = s.match(/ multipv (\d+)/);
    const pv = s.match(/ pv (.+)$/);
    if (m) {
      const n = +m[2], sc = m[1] === 'mate' ? (n > 0 ? 10000 - n : -10000 - n) : n;
      // MultiPV: simpan setiap line ikut nombor dia. Line 1 = move terbaik.
      if (k && pv) { const line = pv[1].trim().split(' '); c.multi[+k[1] - 1] = { uci: line[0], score: sc, pv: line }; }
      if (!k || k[1] === '1') { c.score = sc; if (pv) c.pv = pv[1].trim().split(' '); }
    }
    if (s.startsWith('bestmove')) { E.cur = null; c.res({ best: s.split(' ')[1], score: c.score, pv: c.pv || [], multi: c.multi.filter(Boolean) }); }
  };
  E.w.onerror = () => { const c = E.cur; if (c) { E.cur = null; c.res(null); } };
  E.w.postMessage('uci');
}

// score: centipawn dari sudut pihak yang jalan. Mate = ±(10000 - n).
// multipv > 1: hasil ada senarai `multi` [{ uci, score }] untuk beberapa move terbaik.
export function engineSearch(fen, { skill = 20, depth = 12, ms = 0, queue = false, multipv = 1 } = {}) {
  const run = () => new Promise((res) => {
    try {
      engineStart();
      const c = { res, score: null, multi: [] };
      E.cur = c;
      E.w.postMessage('setoption name Skill Level value ' + skill);
      E.w.postMessage('setoption name MultiPV value ' + multipv);
      E.w.postMessage('position fen ' + fen);
      E.w.postMessage(`go depth ${depth}${ms ? ' movetime ' + ms : ''}`);
      setTimeout(() => { if (E.cur === c) { E.cur = null; res(null); } }, (ms || 6000) + 9000);
    } catch (err) { res(null); }
  });
  if (!queue && E.w && E.cur) E.w.postMessage('stop');
  E.chain = E.chain.then(run, run);
  return E.chain;
}
export const engineMove = (fen, level) => { const [skill, depth, ms] = LEVELS[level]; return engineSearch(fen, { skill, depth, ms }).then((r) => (r ? r.best : null)); };

// ───────── analisis ─────────
export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const PIECE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export const AN = new Map();
export const THREATS = new Map();
export const clampEv = (v) => Math.max(-1000, Math.min(1000, v));
export const analyze = (fen) => { if (!AN.has(fen)) AN.set(fen, engineSearch(fen, { depth: 14, ms: 900, queue: true }).then((r) => (r && r.best && r.best.length >= 4 ? r : { best: null, score: r && r.score != null ? r.score : 0, pv: [] }))); return AN.get(fen); };

export function pvSan(fen, pv, n) {
  const g = new Chess(fen); const out = [];
  for (const u of pv.slice(0, n)) { try { const num = g.moveNumber(); const m = uciMove(g, u); out.push({ san: m.san, color: m.color, num, m }); } catch (e) { break; } }
  return out;
}
export const lineText = (items) => items.map((x, i) => (x.color === 'w' ? `${x.num}. ` : i === 0 ? `${x.num}... ` : '') + x.san).join(' ');

// Rugi satu move = nilai lepas move terbaik − nilai lepas move kau, dua-dua dinilai cara sama.
export async function moveLoss(fenBefore, uci, fenAfter, flagAt = 150) {
  const a0 = await analyze(fenBefore);
  const a1 = await analyze(fenAfter);
  const val = (r) => clampEv(r && r.score != null ? -r.score : 0);
  let userVal = val(a1);
  if (!a0.best) return null;
  if (uci === a0.best) return { loss: 0, a0, a1, bestVal: userVal, userVal };
  const g = new Chess(fenBefore);
  try { uciMove(g, a0.best); } catch (e) { return null; }
  const fixed = g.isCheckmate() ? 1000 : g.isDraw() || g.isStalemate() ? 0 : null;
  let bestVal = fixed != null ? fixed : val(await analyze(g.fen()));
  let loss = bestVal - userVal;
  if (loss >= flagAt) {
    // Sebelum tuduh, semak sekali lagi dengan search lebih dalam. Silap sebenar kekal, noise hilang.
    const deep = { depth: 14, ms: 2000, queue: true };
    const u2 = val(await engineSearch(fenAfter, deep));
    const b2 = fixed != null ? fixed : val(await engineSearch(g.fen(), deep));
    if (b2 - u2 < loss) { loss = b2 - u2; bestVal = b2; userVal = u2; }
  }
  return { loss, a0, a1, bestVal, userVal };
}
export function matSwing(fen, pv, me) {
  let net = 0, lost = null, won = null;
  for (const { m } of pvSan(fen, pv, 6)) {
    if (m.captured) { const v = VAL[m.captured]; if (m.color === me) { net += v; if (!won || v > VAL[won]) won = m.captured; } else { net -= v; if (!lost || v > VAL[lost]) lost = m.captured; } }
    if (m.promotion) net += (m.color === me ? 1 : -1) * (VAL[m.promotion] - 1);
  }
  return { net, lost, won };
}
// Tanda silap cuma bila ada bukti: rugi besar, atau rugi sederhana yang line engine tunjuk hilang material / kena mate.
export function flagMove(ml, color, fenBefore, fenAfter) {
  const sw1 = matSwing(fenAfter, ml.a1.pv, color), sw0 = matSwing(fenBefore, ml.a0.pv, color);
  const mate = ml.a1.score >= 9000;
  const decided = ml.bestVal <= -700 || (ml.bestVal >= 800 && ml.userVal >= 500);
  const flagged = !decided && (ml.loss >= 250 || (ml.loss >= 150 && (mate || sw1.net <= -2 || sw0.net >= 2)));
  return { flagged, sw1, sw0, mate };
}
export async function threatOf(fen) {
  if (THREATS.has(fen)) return THREATS.get(fen);
  let out = null;
  try {
    const g = new Chess(fen);
    if (!g.inCheck()) {
      const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
      const f2 = f.join(' ');
      new Chess(f2);
      const r = await engineSearch(f2, { depth: 10, ms: 400, queue: true });
      if (r && r.best && r.best.length >= 4 && r.score != null) {
        const m = uciMove(new Chess(f2), r.best);
        const sw = matSwing(f2, r.pv.length ? r.pv : [r.best], f[1]);
        if (r.score >= 9000 || m.san.includes('#') || (m.captured && sw.net >= 2)) out = { uci: r.best, san: m.san };
      }
    }
  } catch (e) { out = null; }
  THREATS.set(fen, out);
  return out;
}
