// Profil pemain dalam browser: nama, dan Elo sebenar (contoh dari chess.com) yang dia catat dari masa ke masa.
import { store, save } from './store.js';

export const playerName = () => (store.name || '').trim();
export const initial = () => (playerName()[0] || 'M').toUpperCase();
// Elo: senarai { d: 'YYYY-MM-DD', v: 1055 }. Satu catatan sehari; catatan baru hari sama ganti yang lama.
export function eloLog() { return Array.isArray(store.elo) ? store.elo : []; }
export function addElo(v) {
  const n = Math.round(+v);
  if (!(n >= 100 && n <= 3500)) return false;
  const d = new Date().toLocaleDateString('sv');
  const log = eloLog().filter((e) => e.d !== d);
  log.push({ d, v: n });
  store.elo = log.slice(-60);
  save();
  return true;
}
// Untuk kad di sidebar: Elo terkini dan arah (naik/turun) berbanding catatan sebelum.
export function eloNow() {
  const log = eloLog();
  if (!log.length) return { label: 'Rating puzzle', v: store.pz.r, trend: 0 };
  const a = log[log.length - 1].v, b = log.length > 1 ? log[log.length - 2].v : a;
  return { label: 'Elo kau', v: a, trend: Math.sign(a - b) };
}
