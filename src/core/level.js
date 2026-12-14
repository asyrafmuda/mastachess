// Mod opening ikut tahap pemain. Bawah 1200, kebanyakan game kalah sebab tersalah taktik, bukan sebab opening.
// Jadi pemain tahap tu nampak opening yang disyorkan dulu (mod fokus), dan semua opening lain masih ada bila dibuka.
// store.oplv: 'focus' atau 'all' kalau pemain pilih sendiri; kosong = auto ikut rating puzzle.
import { store, statusOf } from './store.js';
import { lessonsIn } from './data.js';
import { isCourse, courseStars } from './course.js';

export const FOCUS_AT = 1200;
// Opening yang disyorkan untuk mod fokus: senang, kurang hafal, ajar asas yang betul.
export const FOCUS_PICK = { putih: ['rep-italian', 'rep-london'], hitam: ['rep-caro', 'rep-qgd'] };
const MIN_PUZ = 15; // berapa puzzle sebelum rating dikira cukup tepat

export function opMode() {
  if (store.oplv === 'focus' || store.oplv === 'all') return store.oplv;
  const z = store.pz;
  if (z.n >= MIN_PUZ) return z.r >= FOCUS_AT ? 'all' : 'focus';
  return store.start === 'play' ? 'all' : 'focus';
}
// Kenapa mod ni dipilih, untuk ayat dalam page.
export function opWhy() {
  if (store.oplv) return 'Kau pilih mod ni sendiri.';
  const z = store.pz;
  if (z.n >= MIN_PUZ) return `Rating puzzle kau ${z.r}.`;
  return 'Ikut jawapan kau masa mula. Lepas 15 puzzle, Masta guna rating puzzle kau.';
}
// Opening yang pemain dah mula (ada line dah dicuba atau bintang course).
export const started = (cat) => (isCourse(cat) ? courseStars(cat) > 0 : lessonsIn(cat).some((L) => statusOf(L) !== 'new'));
