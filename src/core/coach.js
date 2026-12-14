// Cikgu engine: nilai satu move guna Stockfish dan terangkan dalam BM.
// Dipakai dalam Belajar, Drill dan Puzzle. Main lawan engine ada cikgu sendiri (English) dalam pages/play.js.
import { Chess } from 'chess.js';
import { moveLoss, matSwing, pvSan, analyze, clampEv } from './engine.js';
import { store } from './store.js';

// Gred ikut berapa banyak move tu rugi berbanding move terbaik engine (dalam centipawn).
export const GRADES = {
  best: { name: 'Terbaik', kind: 'ok', brush: 'green' },
  good: { name: 'Bagus', kind: 'ok', brush: 'paleGreen' },
  inacc: { name: 'Kurang tepat', kind: '', brush: 'paleBlue' },
  mistake: { name: 'Silap', kind: 'no', brush: 'red' },
  blunder: { name: 'Blunder', kind: 'no', brush: 'red' },
};
const PC = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

export const engineOn = () => store.engine !== false;
export const gradeHtml = (key) => `<span class="grade gr-${key}">${GRADES[key].name}</span>`;
// Nilai posisi dari sudut Putih: +0.5 = Putih lebih baik.
export function evalText(cp) {
  if (cp == null) return '';
  if (cp >= 9000) return 'Putih ada mate';
  if (cp <= -9000) return 'Hitam ada mate';
  const v = (cp / 100).toFixed(1);
  return (cp > 0 ? '+' : '') + (v === '-0.0' ? '0.0' : v);
}

const CACHE = new Map();
export const judged = (fen, from, to, promo) => CACHE.get(fen + from + to + (promo || '')) || null;

// Nilai move (from → to) dari posisi fen. Pulangkan null kalau engine tak dapat jawab.
export function judgeMove(fen, from, to, promo) {
  const key = fen + from + to + (promo || '');
  if (CACHE.has(key)) return Promise.resolve(CACHE.get(key));
  return (async () => {
    const g = new Chess(fen);
    let mv;
    try { mv = g.move({ from, to, promotion: promo }); } catch (e) { return null; }
    const me = mv.color;
    const uci = from + to + (mv.promotion || '');
    const fenAfter = g.fen();
    let ml = null;
    if (g.isCheckmate()) ml = { loss: 0, a0: { best: uci, score: 9999, pv: [uci] }, a1: { best: null, score: -9999, pv: [] }, bestVal: 1000, userVal: 1000 };
    else ml = await moveLoss(fen, uci, fenAfter);
    if (!ml || !ml.a0 || !ml.a0.best) return null;
    const { a0, a1 } = ml;
    let loss = Math.max(0, ml.loss);
    const best = pvSan(fen, a0.pv.length ? a0.pv : [a0.best], 1)[0];
    const reply = a1.best ? pvSan(fenAfter, a1.pv.length ? a1.pv : [a1.best], 1)[0] : null;
    const bestSan = best ? best.san : '', replySan = reply ? reply.san : '';
    const allowsMate = a1.score != null && a1.score >= 9000;
    const missedMate = a0.score != null && a0.score >= 9000 && uci !== a0.best && !g.isCheckmate();
    let k = uci === a0.best || loss <= 10 ? 'best' : loss < 40 ? 'good' : loss < 100 ? 'inacc' : loss < 250 ? 'mistake' : 'blunder';
    // Posisi dah menang besar dan masih menang besar: jangan tuduh silap.
    if (!allowsMate && ml.bestVal >= 800 && ml.userVal >= 500 && (k === 'mistake' || k === 'blunder' || k === 'inacc')) k = 'good';
    // Posisi dah kalah teruk: jangan tambah garam.
    if (!allowsMate && ml.bestVal <= -700 && (k === 'mistake' || k === 'blunder')) k = 'inacc';
    if (allowsMate) k = 'blunder';
    const sw1 = matSwing(fenAfter, a1.pv || [], me), sw0 = matSwing(fen, a0.pv || [], me);
    // Sebab disimpan sebagai data; ayat dibina oleh whyText() ikut siapa yang jalan.
    let why;
    if (allowsMate) why = { t: 'mate-against', n: 10000 - a1.score };
    else if (missedMate && ml.userVal < 900) why = { t: 'missed-mate', n: 10000 - a0.score };
    else if (k === 'best') why = { t: 'best' };
    else if (sw1.net <= -2 && sw1.lost && replySan) why = { t: 'lose-piece', p: PC[sw1.lost] };
    else if (sw0.net >= 2 && sw0.won && bestSan) why = { t: 'missed-win', p: PC[sw0.won] };
    else if (sw1.net <= -1 && replySan) why = { t: 'lose-pawn' };
    else if (k === 'good') why = { t: 'good' };
    else why = { t: 'better' };
    const userVal = g.isCheckmate() ? 10000 : allowsMate ? -10000 : clampEv(ml.userVal);
    const res = {
      key: k, ...GRADES[k], san: mv.san, uci, loss, why,
      bestSan, bestUci: a0.best, replySan, replyUci: a1.best || null,
      evalWhite: me === 'w' ? userVal : -userVal,
    };
    CACHE.set(key, res);
    return res;
  })();
}

// Ayat penerangan. mine = true kalau move tu move kau (Drill, Puzzle), false kalau move lawan (Belajar).
export function whyText(r, mine = true) {
  const w = r.why, B = r.bestSan, R = r.replySan;
  const diff = r.loss >= 40 && r.loss < 2000 ? ` (beza ${(r.loss / 100).toFixed(1)} pawn)` : '';
  switch (w.t) {
    case 'mate-against': return mine ? `Lepas ni lawan ada mate dalam ${w.n}${R ? `, mula dengan ${R}` : ''}.` : `Lepas ni kau ada mate dalam ${w.n}${R ? `, mula dengan ${R}` : ''}.`;
    case 'missed-mate': return mine ? `Kau terlepas mate dalam ${w.n}: ${B}.` : `Dia terlepas mate dalam ${w.n} (${B}).`;
    case 'best': return 'Ini move pilihan engine.';
    case 'lose-piece': return mine ? `Lawan boleh jawab ${R} dan kau hilang ${w.p}.` : `Kau boleh jawab ${R} dan menang ${w.p}.`;
    case 'missed-win': return mine ? `${B} menang ${w.p}.` : `Dia terlepas ${B} yang menang ${w.p}.`;
    case 'lose-pawn': return mine ? `Lawan boleh jawab ${R} dan menang satu pawn.` : `Kau boleh jawab ${R} dan menang satu pawn.`;
    case 'good': return `Bagus, tapi ${B} sedikit lebih kuat.`;
    default: return `${B} lebih kuat${diff}.`;
  }
}

// Nilai posisi (dari sudut Putih) dan move terbaik.
export async function evalPos(fen) {
  const a = await analyze(fen);
  if (!a) return null;
  const turn = fen.split(' ')[1];
  const s = a.score == null ? 0 : a.score;
  const best = a.best ? pvSan(fen, [a.best], 1)[0] : null;
  return { evalWhite: turn === 'w' ? s : -s, bestSan: best ? best.san : '', bestUci: a.best };
}
