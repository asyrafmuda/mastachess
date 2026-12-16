// VS (game live dengan kawan): benda yang dikongsi page VS, page game VS, Utama dan menu.
// - Senarai game dan cabaran (vs_list), disemak setiap minit masa app dibuka, supaya cabaran baru dan "giliran kau"
//   keluar sebagai notis kecil dan nombor kat menu.
// - Simpan game yang habis dalam Game aku (untuk analisis Stockfish) dan kira untuk streak.
import { Chess } from 'chess.js';
import { vsList, activeLink, session } from './cloud.js';
import { addGame, gameById } from './games.js';
import { act, toast } from './reward.js';

export const MINS = [5, 10, 15];
export const EMO = { up: '👍', wow: '😮', gg: 'GG' };
// Sebab game habis, untuk paparan.
export const REASON = {
  mat: 'Checkmate', masa: 'Masa habis', 'masa-seri': 'Masa habis, tapi lawan tinggal king je', serah: 'Menyerah',
  setuju: 'Setuju seri', stalemate: 'Stalemate', bahan: 'Piece tak cukup untuk mate', ulang: 'Posisi sama 3 kali', 50: '50 move tanpa makan atau gerak pawn',
  lambat: 'Tak jalan 7 hari', batal: 'Dibatalkan', tolak: 'Cabaran ditolak', luput: 'Cabaran luput', tutup: 'VS ditutup parent', 'bukan-kawan': 'Bukan kawan lagi',
};
export const turnOf = (g) => (g.fen || '').split(' ')[1] || 'w';
export const myTurn = (g) => g.status === 'active' && turnOf(g) === g.me;
export const oppUser = (g) => (g.me === 'w' ? g.black : g.white);
export const outcome = (g) => (!g.result ? '' : g.result === '1/2-1/2' ? 'draw' : (g.result === '1-0') === (g.me === 'w') ? 'win' : 'loss');

// Senarai VS terakhir untuk pemain aktif.
export const V = { list: null, kid: '', at: 0, busy: null, err: '' };
const seen = new Set(); // cabaran dan giliran yang dah diberitahu (sekali je setiap sesi)

export const vsBadge = () => {
  const l = V.list;
  if (!l || !l.games || V.kid !== (activeLink() || {}).kid) return 0;
  return l.games.filter((g) => (g.status === 'pending' && !g.mine) || myTurn(g)).length;
};

// Ambil senarai dari server. quiet: jangan tunjuk notis (contoh dari page VS sendiri).
export async function refreshVs(quiet) {
  const p = activeLink();
  if (!p) { V.list = null; V.kid = ''; return null; }
  if (V.busy) return V.busy;
  V.busy = (async () => {
    try {
      const l = await vsList();
      const before = vsBadge();
      V.list = l; V.kid = p.kid; V.at = Date.now(); V.err = '';
      notify(l, quiet);
      for (const g of l.games || []) if (g.status === 'over') saveFinished(g);
      if (before !== vsBadge()) window.dispatchEvent(new Event('masta:vs'));
      return l;
    } catch (e) { V.err = e.message; throw e; } finally { V.busy = null; }
  })();
  return V.busy;
}
function notify(l, quiet) {
  for (const g of l.games || []) {
    const k = g.status === 'pending' && !g.mine ? 'c' + g.id : myTurn(g) ? `t${g.id}.${g.ply}` : '';
    if (!k || seen.has(k)) continue;
    seen.add(k);
    if (quiet) continue;
    if (location.hash === '#vs' || location.hash === '#vs-' + g.id) continue;
    if (k[0] === 'c') toast(`@${oppUser(g)} cabar kau`, `Game ${g.mins} minit. Buka VS untuk terima.`, 'ok');
    else toast(`Giliran kau lawan @${oppUser(g)}`, 'Buka VS untuk sambung game.', 'ok');
  }
}

// Semak senarai setiap minit masa app dibuka (pemain dah log masuk), dan terus bila app dibuka semula.
let timer = 0;
export function vsStart() {
  const run = () => { if (document.visibilityState === 'visible' && navigator.onLine !== false && session() && activeLink()) refreshVs().catch(() => {}); };
  clearInterval(timer);
  timer = setInterval(run, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') run(); });
  setTimeout(run, 3000);
}

// Move UCI ke senarai SAN (untuk Game aku dan senarai move).
export function sansOf(moves) {
  const c = new Chess(), out = [];
  for (const u of (moves || '').split(' ').filter(Boolean)) {
    let m = null;
    try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch (e) { break; }
    out.push(m.san);
  }
  return out;
}

// Game yang habis (dengan keputusan): simpan dalam Game aku sekali je, dan kira untuk streak macam game lawan bot.
export function saveFinished(g) {
  if (!g || g.status !== 'over' || !g.result || g.ply < 2) return null;
  const id = 'vs-' + g.id;
  if (gameById(id)) return id;
  const sans = sansOf(g.moves);
  addGame({
    id, src: 'vs', date: Date.parse(g.ended_at) || Date.now(), white: '@' + g.white, black: '@' + g.black, wr: null, br: null,
    user: g.me, result: g.result, how: (REASON[g.reason] || g.reason || '').toLowerCase(), tc: `${g.mins} minit`, moves: sans.join(' '),
  });
  if (sans.length >= 16) act({ kind: 'game', win: outcome(g) === 'win' });
  return id;
}

// Profil bertukar: senarai lama bukan untuk pemain ni.
if (typeof window !== 'undefined') window.addEventListener('masta:profile', () => { V.list = null; V.kid = ''; });
