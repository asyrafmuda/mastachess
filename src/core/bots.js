// Bot lawan yang main macam manusia. Setiap bot ada rating, gaya, opening kegemaran dan ayat sendiri.
// Cara dia pilih move:
//   1. Opening: ikut plan bot (contoh London, Caro-Kann, gambit) selagi move tu sah.
//   2. Lepas tu: Stockfish cari beberapa move terbaik (MultiPV) pada kedalaman ikut rating.
//      Kekuatan bot ditala dengan Stockfish 19 lite: purata rugi peluang menang setiap move kira-kira
//      22% (400), 17% (700), 12% (900), 7% (1100), 4% (1300), 2% (1500), 1% (1800), dinilai dengan Stockfish penuh.
//      Bot pilih secara rawak berwajaran: move bagus lebih kerap, tapi rating rendah selalu pilih move lemah.
//   3. Gaya: bot suka makan, suka check, atau suka main senyap diberi lebih peluang.
//   4. Kadang-kadang (rating rendah) bot buat silap besar macam manusia: pilih move menarik tanpa kira.
// Nak tambah bot: tambah satu objek dalam BOTS. `lv` dipakai oleh laluan belajar (menang lawan level N).
import { Chess } from 'chess.js';
import { engineSearch } from './engine.js';
import { pick } from './util.js';

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const BOTS = [
  { id: 'danish', lv: 1, name: 'Adik Danish', rating: 400, style: 'Baru belajar', color: '#7FD1F7',
    blurb: 'Baru kenal piece. Suka makan apa saja yang nampak dan selalu lupa jaga piece sendiri.',
    depth: 1, multipv: 8, temp: 260, blunder: 0.2, likes: { capture: 1.8, check: 1.4, queenEarly: 1.6 }, safe: false,
    plan: { w: ['e4', 'Qh5', 'Bc4', 'Qxf7'], b: { '*': ['e5', 'Qh4', 'Bc5', 'Qxf2'] } },
    say: { hello: 'Hai! Aku baru belajar. Jangan garang sangat tau.', capture: 'Yeay, dapat makan!', check: 'Check! Betul ke ni?', win: 'Hehe, aku menang!', lose: 'Alamak, kalah lagi. Jom main lagi!' } },
  { id: 'mira', lv: 2, name: 'Kak Mira', rating: 700, style: 'Laju, cuba trap', color: '#F79AC0',
    blurb: 'Main laju. Suka cuba Scholar mate dan trap awal. Kalau trap tak jadi, dia mula gelabah.',
    depth: 2, multipv: 6, temp: 170, blunder: 0.11, likes: { capture: 1.4, check: 1.6, queenEarly: 1.4 }, safe: false,
    plan: { w: ['e4', 'Bc4', 'Qf3', 'Qxf7#'], b: { '*': ['e5', 'Bc5', 'Qf6', 'Qxf2#'] } },
    say: { hello: 'Jom main laju-laju!', capture: 'Terima kasih atas hadiah tu.', check: 'Check! Takut tak?', win: 'Laju kan aku? GG!', lose: 'Ish, tak sangka. GG.' } },
  { id: 'pakmat', lv: 3, name: 'Pak Mat', rating: 900, style: 'Santai, suka tukar', color: '#E9B46A',
    blurb: 'Main kat kedai kopi sejak muda. Santai, suka tukar piece, tapi kadang-kadang terlepas taktik.',
    depth: 3, multipv: 5, temp: 160, blunder: 0.08, likes: { capture: 1.5, trade: 1.6 }, safe: true,
    plan: { w: ['e4', 'Nf3', 'Bc4', 'O-O', 'd3', 'Nc3'], b: { '*': ['e5', 'Nc6', 'Nf6', 'Bc5', 'O-O', 'd6'] } },
    say: { hello: 'Duduk dulu, order teh tarik. Jom main.', capture: 'Haa, tukar je lah.', check: 'Check, dik.', win: 'Pak Mat main lama dah ni, dik.', lose: 'Pandai budak ni. Pak Mat belanja kopi.' } },
  { id: 'lim', lv: 4, name: 'Cikgu Lim', rating: 1100, style: 'Solid, ikut prinsip', color: '#9FD8A8',
    blurb: 'Cikgu kelab catur sekolah. Main London dan Caro-Kann, ikut prinsip opening, jarang blunder besar.',
    depth: 4, multipv: 4, temp: 105, blunder: 0.04, likes: { quiet: 1.2 }, safe: true,
    plan: { w: ['d4', 'Bf4', 'e3', 'Nf3', 'Bd3', 'c3', 'Nbd2', 'O-O'],
      b: { e4: ['c6', 'd5', 'Bf5', 'e6', 'Nd7', 'Ngf6'], d4: ['d5', 'Nf6', 'e6', 'Be7', 'O-O', 'c5'], '*': ['Nf6', 'd5', 'e6', 'Be7', 'O-O'] } },
    say: { hello: 'Main betul-betul. Ikut prinsip opening.', capture: 'Material penting.', check: 'Check. Jaga king kamu.', win: 'Semak semula game ni. Cari silap kamu.', lose: 'Bagus. Kamu dah faham.' } },
  { id: 'rizal', lv: 5, name: 'Abang Rizal', rating: 1300, style: 'Agresif, gambit', color: '#FF8E6E',
    blurb: 'Tak main defend. Suka gambit, korban pawn, dan terus serang king kau.',
    depth: 5, multipv: 4, temp: 75, blunder: 0.02, likes: { check: 1.5, capture: 1.2 }, safe: true,
    plan: { w: ['e4', 'f4', 'Nf3', 'Bc4', 'O-O', 'd3'],
      b: { e4: ['c5', 'Nc6', 'g6', 'Bg7', 'd6'], d4: ['Nf6', 'g6', 'Bg7', 'd6', 'O-O', 'e5'], '*': ['Nf6', 'g6', 'Bg7', 'O-O'] } },
    say: { hello: 'Aku tak main defend. Hati-hati king kau.', capture: 'Sacrifice? Tak, ni percuma.', check: 'Check! Serangan baru mula.', win: 'Serang, serang, menang!', lose: 'Serangan aku tak jadi. GG bro.' } },
  { id: 'siti', lv: 6, name: 'Puan Siti', rating: 1500, style: 'Sabar, positional', color: '#C6A8FF',
    blurb: 'Main perlahan dan sabar. Tak kejar trap, tunggu kau buat silap, lepas tu menang dalam endgame.',
    depth: 7, multipv: 3, temp: 45, blunder: 0.01, likes: { quiet: 1.3 }, safe: true,
    plan: { w: ['d4', 'c4', 'Nc3', 'Bg5', 'e3', 'Nf3'],
      b: { e4: ['e6', 'd5', 'Nf6', 'Be7', 'O-O'], d4: ['d5', 'e6', 'Nf6', 'Be7', 'O-O'], '*': ['d5', 'Nf6', 'e6'] } },
    say: { hello: 'Kita main perlahan-lahan ya.', capture: 'Terima kasih.', check: 'Check.', win: 'Sabar itu kunci.', lose: 'Tahniah, kamu main dengan sabar.' } },
  { id: 'arif', lv: 7, name: 'Coach Arif', rating: 1800, style: 'Pemain kelab, tajam', color: '#6FE3C1',
    blurb: 'Pemain kelab yang aktif dalam tournament. Taktik tajam dan susah nak tipu.',
    depth: 11, multipv: 3, temp: 22, blunder: 0, likes: {}, safe: true,
    plan: { w: ['e4', 'Nf3', 'Bb5', 'O-O'],
      b: { e4: ['c5', 'd6', 'Nf6', 'a6'], d4: ['Nf6', 'e6', 'd5', 'Be7'], '*': ['Nf6', 'd5'] } },
    say: { hello: 'Okay, tunjuk apa yang kau dah belajar.', capture: 'Taktik kecil, kesan besar.', check: 'Check. Kira dulu sebelum jalan.', win: 'Review game ni, banyak boleh belajar.', lose: 'Respect. Game yang bagus.' } },
  { id: 'masta', lv: 8, name: 'Masta Bot', rating: 2400, style: 'Engine penuh', color: '#FBC531',
    blurb: 'Stockfish dengan kekuatan penuh. Untuk cabaran, bukan untuk latihan biasa.',
    depth: 16, multipv: 1, temp: 0, blunder: 0, likes: {}, safe: true, plan: null,
    say: { hello: 'Aku Stockfish penuh. Semoga berjaya.', capture: '', check: '', win: 'Engine tak kenal kasihan.', lose: 'Mustahil... tapi tahniah!' } },
];
export const botByLv = (lv) => BOTS.find((b) => b.lv === lv) || BOTS[2];
export const botById = (id) => BOTS.find((b) => b.id === id);
export const initials = (name) => name.split(' ').map((w) => w[0]).slice(-2).join('');

// Daya tarikan move untuk manusia ikut gaya bot.
function appeal(bot, g, m, ply) {
  const L = bot.likes || {};
  let w = 1;
  if (m.captured) w *= L.capture || 1;
  if (m.captured && VAL[m.captured] === VAL[m.piece]) w *= L.trade || 1;
  if (!m.captured && !m.san.includes('+')) w *= L.quiet || 1;
  if (m.san.includes('+')) w *= L.check || 1;
  if (m.piece === 'q' && ply < 12) w *= L.queenEarly || 1;
  return w;
}

// Opening ikut plan bot: move ke-k dalam plan, kalau sah dan semua move bot sebelum ni ikut plan.
const clean = (s) => s.replace(/[+#]/g, '');
function planMove(bot, game) {
  if (!bot.plan) return null;
  const h = game.history();
  const color = game.turn();
  const mine = h.filter((_, i) => (i % 2 === 0) === (color === 'w'));
  const k = mine.length;
  const list = color === 'w' ? bot.plan.w : bot.plan.b[h[0]] || bot.plan.b['*'];
  if (!list || k >= list.length) return null;
  if (mine.some((san, i) => clean(san) !== clean(list[i]))) return null;
  const g = game;
  const want = list[k];
  const needMate = want.endsWith('#');
  try {
    const t = new Chess(g.fen());
    const m = t.move(want.replace('#', ''));
    if (needMate && !t.isCheckmate()) return null;
    return m;
  } catch (e) { return null; }
}

// Pilih move bot untuk game (chess.js dengan sejarah move). Pulangkan { from, to, promotion, san, how }.
export async function botMove(bot, game) {
  const fen = game.fen();
  const g = new Chess(fen);
  const ply = (g.moveNumber() - 1) * 2 + (g.turn() === 'b' ? 1 : 0);
  const legal = g.moves({ verbose: true });
  if (!legal.length) return null;

  // 1. Plan opening
  const pm = planMove(bot, game);
  if (pm) {
    if (!bot.safe) return { ...pm, how: 'plan' };
    // Bot yang lebih kuat semak dulu: jangan ikut plan kalau move tu rugi banyak.
    const d = Math.min(8, bot.depth + 2);
    const r0 = await engineSearch(fen, { depth: d, ms: 400 });
    const t = new Chess(fen); t.move({ from: pm.from, to: pm.to, promotion: pm.promotion });
    const r1 = await engineSearch(t.fen(), { depth: d - 1, ms: 400 });
    if (!r0 || !r1 || r0.score == null || r1.score == null || r0.score - (-r1.score) < 90) return { ...pm, how: 'plan' };
  }

  // 2. Silap besar macam manusia (rating rendah): pilih move yang nampak menarik tanpa kira.
  if (bot.blunder && Math.random() < bot.blunder) {
    const ws = legal.map((m) => appeal(bot, g, m, ply) * (m.captured ? 1.5 : 1));
    return { ...weighted(legal, ws), how: 'impulse' };
  }

  // 3. Stockfish MultiPV + pilihan berwajaran
  const r = await engineSearch(fen, { depth: bot.depth, ms: 300 + bot.depth * 120, multipv: Math.min(bot.multipv, legal.length) });
  if (!r || !r.best) return { ...pick(legal), how: 'random' };
  const cand = (r.multi && r.multi.length ? r.multi : [{ uci: r.best, score: r.score || 0 }])
    .map((x) => ({ ...x, m: legal.find((m) => m.from + m.to + (m.promotion || '') === x.uci) }))
    .filter((x) => x.m);
  if (!cand.length || !bot.temp) return { ...(cand[0] ? cand[0].m : pick(legal)), how: 'best' };
  const top = cand[0].score;
  const ws = cand.map((x) => {
    const gap = Math.min(top - x.score, 2000);
    // Mate yang terlepas atau kena mate: manusia pun nampak, jadi beri berat kecil sekali.
    return Math.exp(-gap / bot.temp) * appeal(bot, g, x.m, ply);
  });
  const ch = weighted(cand, ws);
  return { ...ch.m, how: ch === cand[0] ? 'best' : 'human' };
}

function weighted(arr, ws) {
  const sum = ws.reduce((a, b) => a + b, 0);
  let x = Math.random() * sum;
  for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; }
  return arr[arr.length - 1];
}

// Masa "berfikir" bot supaya rasa macam manusia: rating tinggi fikir lebih lama, posisi senang jalan cepat.
export function thinkMs(bot, legalCount, clockLeft) {
  const base = 500 + bot.rating * 0.6 + Math.random() * (400 + bot.rating * 0.5);
  const ms = legalCount <= 2 ? 350 : base;
  return clockLeft != null ? Math.min(ms, Math.max(150, clockLeft / 40)) : ms;
}
