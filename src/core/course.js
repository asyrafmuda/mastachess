// Course opening: setiap opening repertoire ada 5 level.
//   1 Kenal, 2 Line utama, 3 Lawan buat lain (line dari cat.levels), 4 Lepas opening (cat.plan + 10 puzzle), 5 Ujian.
// Bintang setiap level 0 hingga 3. Level seterusnya terbuka bila level sebelum dapat sekurang-kurangnya 1 bintang.
import { catById, byId } from './data.js';
import { store, statusOf } from './store.js';
import { OPZ } from '../opening-puzzles.js';
import { pick } from './util.js';

export const LV = [
  { n: 1, name: 'Kenal', desc: 'Idea opening dan rumah setiap piece. Pendek dan senang.' },
  { n: 2, name: 'Line utama', desc: 'Jawapan kau untuk move lawan yang paling biasa.' },
  { n: 3, name: 'Lawan buat lain', desc: 'Variasi tepi, trap untuk pasang, dan trap untuk elak.' },
  { n: 4, name: 'Lepas opening', desc: 'Plan middlegame, dan 10 puzzle dari game sebenar dengan opening ni.' },
  { n: 5, name: 'Ujian', desc: '5 line rawak dari ingatan. Silap dan hint dikira.' },
];
export const isCourse = (cat) => !!(catById[cat] && catById[cat].levels);
export const lvLines = (cat, n) => ((catById[cat].levels || [])[n - 1] || []).map((id) => byId[id]).filter(Boolean);

// Bintang satu line: 1 dah belajar, 2 practice bersih sekali, 3 dah hafal.
export function lineStar(L) {
  const p = store.prog[L.id];
  if (!p) return 0;
  if (statusOf(L) === 'full') return 3;
  if (p.perfect >= 1) return 2;
  return p.learned || p.tried || p.runs ? 1 : 0;
}
export function lvStars(cat, n) {
  if (n <= 3) { const ls = lvLines(cat, n); return ls.length ? Math.min(...ls.map(lineStar)) : 0; }
  if (n === 4) return (store.opz || {})[cat] || 0;
  return (store.exam || {})[cat] || 0;
}
export const lvOpen = (cat, n) => n === 1 || lvStars(cat, n - 1) >= 1;
export const courseStars = (cat) => LV.reduce((a, l) => a + lvStars(cat, l.n), 0);
// Level sekarang: level terbuka pertama yang belum dapat bintang. Kalau semua ada bintang, level paling rendah bintang.
export function courseLevel(cat) {
  for (const l of LV) if (lvOpen(cat, l.n) && lvStars(cat, l.n) === 0) return l.n;
  return LV.reduce((b, l) => (lvStars(cat, l.n) < lvStars(cat, b) ? l.n : b), 5);
}

// 10 puzzle opening (bentuk sama macam puzzle biasa).
const PCACHE = {};
export function opzList(cat) {
  if (!PCACHE[cat]) PCACHE[cat] = (OPZ[cat] || '').split('\n').filter(Boolean).map((l) => { const [id, fen, moves, rating, th] = l.split('|'); return { id, fen, moves: moves.split(' '), rating: +rating, themes: th ? th.split('.') : [] }; });
  return PCACHE[cat];
}

// Ujian: 5 line rawak dari level 1 hingga 3, kebanyakan dari level 2 dan 3.
export function examIds(cat) {
  const a = [...lvLines(cat, 2), ...lvLines(cat, 3)].map((L) => L.id);
  const out = [];
  while (out.length < 4 && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
  const k = lvLines(cat, 1)[0];
  if (k) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, k.id);
  return out.length ? out : [pick(lvLines(cat, 1)).id];
}
