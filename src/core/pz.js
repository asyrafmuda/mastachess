// Data puzzle (lebih 2 MB) dimuat bila perlu, supaya app buka laju kat phone.
// Versi web: fail berasingan, disimpan oleh service worker untuk offline. Versi satu fail: dah ada dalam fail yang sama.
// Senarai stage (kecil) sentiasa ada.
import { STAGES } from '../puzzle-stages.js';
import { store, save } from './store.js';

export { STAGES };
export const stageByTheme = Object.fromEntries(STAGES.flatMap((s) => s.stages).map((st) => [st.theme, st]));
export const PZD = { ready: false, list: [], byId: {} };

let loading = null;
export function loadPZ() {
  if (!loading) {
    loading = import('../puzzles.js').then(({ PUZZLES, PUZZLE_THEMES }) => {
      PZD.list = PUZZLES.split('\n').map((l) => { const [id, fen, moves, rating, th] = l.split('|'); return { id, fen, moves: moves.split(' '), rating: +rating, themes: th ? th.split('.').map((x) => PUZZLE_THEMES[parseInt(x, 36)]) : [] }; });
      PZD.byId = Object.fromEntries(PZD.list.map((p) => [p.id, p]));
      PZD.ready = true;
      countWins();
      window.dispatchEvent(new Event('masta:pz'));
      return PZD;
    }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}

// Berapa puzzle dah selesai, ikut tema. Disimpan supaya Laluan boleh tunjuk progress sebelum data puzzle dimuat.
export function countWins() {
  if (!PZD.ready) return;
  const wt = { all: 0 };
  for (const id of Object.keys(store.pz.win || {})) {
    const p = PZD.byId[id];
    if (!p) continue;
    wt.all++;
    for (const t of p.themes) wt[t] = (wt[t] || 0) + 1;
  }
  store.pz.wt = wt; save();
}
export const solvedCount = (theme) => ((store.pz.wt || {})[theme || 'all'] || 0);

// Matlamat puzzle yang ditunjuk dari awal, supaya pemain tahu apa nak cari.
export function goalOf(p) {
  if (p.goal) return p.goal;
  const m = p.themes.find((t) => /^mateIn\d$/.test(t));
  if (m) return `Cari mate dalam ${m.slice(-1)}.`;
  if (p.themes.includes('mate')) return 'Cari checkmate.';
  if (p.themes.includes('equality')) return 'Kau dalam bahaya. Cari move yang selamatkan posisi.';
  if (p.themes.includes('crushing')) return 'Ada move yang menang besar. Cari dia.';
  if (p.themes.includes('advantage')) return 'Cari move yang bagi kau kelebihan.';
  return 'Cari move terbaik.';
}
