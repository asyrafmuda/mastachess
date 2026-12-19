// Game yang disimpan: lawan bot dan 2 pemain (auto bila game habis), dan import dari chess.com / Lichess.
// Game 2 pemain: `user` ialah warna pemilik profil, jadi gred dan 'Silap aku' ikut dia.
// Analisis penuh satu game (eval setiap posisi, gred setiap move, ketepatan), dan puzzle dari silap sendiri.
//
// Satu game: { id, src: 'bot' | 'duo' | 'chesscom' | 'lichess', date (ms), white, black, wr, br (rating), user: 'w' | 'b',
//   result: '1-0' | '0-1' | '1/2-1/2', how, tc, moves: 'e4 e5 Nf3 ...' (SAN), url, opening,
//   an: { ev: [eval setiap posisi, sudut Putih], best: [move terbaik setiap posisi, UCI], gr: 'BGIMX...', acc: { w, b } } }
import { Chess } from 'chess.js';
import { store, save } from './store.js';
import { engineSearch } from './engine.js';

export const MAX_GAMES = 200;
export const gameById = (id) => store.games.find((g) => g.id === id) || null;

export function addGame(g, batch=false) {
  const i = store.games.findIndex((x) => x.id === g.id);
  if (i >= 0) store.games[i] = { ...g, an: store.games[i].an || g.an };
  else store.games.push(g);
  store.games.sort((a, b) => b.date - a.date);
  if (store.games.length > MAX_GAMES) store.games.length = MAX_GAMES;
  if(!batch)save();
  return g;
}

// Main semula game: senarai posisi (FEN) dan move penuh.
export function replay(g) {
  const c = new Chess();
  const fens = [c.fen()], hv = [];
  for (const san of (g.moves || '').split(' ').filter(Boolean)) {
    let m = null;
    try { m = c.move(san); } catch (e) { break; }
    hv.push(m); fens.push(c.fen());
  }
  return { fens, hv };
}

// PGN untuk satu game (boleh dibuka kat chess.com, Lichess atau mana-mana app chess).
export function gamePgn(g) {
  const c = new Chess();
  for (const san of (g.moves || '').split(' ').filter(Boolean)) { try { c.move(san); } catch (e) { break; } }
  const d = new Date(g.date || Date.now());
  const ev = { bot: 'Masta Chess, lawan bot', duo: 'Masta Chess, 2 pemain', chesscom: 'chess.com', lichess: 'Lichess' }[g.src] || 'Masta Chess';
  c.setHeader('Event', ev);
  c.setHeader('Site', g.url || 'masta-chess.pages.dev');
  c.setHeader('Date', `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`);
  c.setHeader('White', g.white || '?');
  c.setHeader('Black', g.black || '?');
  c.setHeader('Result', g.result || '*');
  if (g.wr) c.setHeader('WhiteElo', String(g.wr));
  if (g.br) c.setHeader('BlackElo', String(g.br));
  if (g.how) c.setHeader('Termination', g.how);
  return c.pgn();
}
export const pgnName = (g) => `masta-${(g.white || 'putih')}-vs-${(g.black || 'hitam')}-${new Date(g.date || Date.now()).toISOString().slice(0, 10)}.pgn`.replace(/[^\w.-]+/g, '-');

export const resultFor = (g) => (g.result === '1/2-1/2' ? 'draw' : (g.result === '1-0') === (g.user === 'w') ? 'win' : 'loss');
export const RESULT = { win: 'Menang', loss: 'Kalah', draw: 'Seri' };
export const oppName = (g) => (g.user === 'w' ? g.black : g.white);
export const oppRating = (g) => (g.user === 'w' ? g.br : g.wr);

// ───────── Gred dan ketepatan ─────────
// Peluang menang (0-100) dari eval centipawn, formula sama macam Lichess.
const clampCp = (cp) => Math.max(-1000, Math.min(1000, cp));
export const winPct = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clampCp(cp))) - 1);
// Gred: B terbaik, G bagus, I kurang tepat, M silap, X blunder.
export const GR = { B: 'best', G: 'good', I: 'inacc', M: 'mistake', X: 'blunder' };
export const GLYPH = { I: '?!', M: '?', X: '??' };
export function gradeMove(evBefore, evAfter, color, uci, best) {
  const s = color === 'w' ? 1 : -1;
  const b = evBefore * s, a = evAfter * s;
  const drop = Math.max(0, winPct(b) - winPct(a));
  // Ambang lebih longgar sikit dari Lichess (5/10/15): untuk budak, move yang hampir sama bagus tak patut dikira silap.
  let gr = uci === best || drop < 1.5 ? 'B' : drop < 6 ? 'G' : drop < 12 ? 'I' : drop < 20 ? 'M' : 'X';
  if (b > -9000 && a <= -9000 && uci !== best) gr = 'X'; // bagi lawan mate
  else if (b >= 9000 && a < 9000 && (gr === 'B' || gr === 'G' || gr === 'I')) gr = a >= 500 ? 'I' : 'M'; // terlepas mate
  const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
  return { gr, drop, acc };
}

// ───────── Analisis penuh ─────────
// Satu kerja analisis pada satu masa. Berhenti sementara bila page analisis ditutup, sambung bila dibuka semula.
const JOB = { gid: null, k: 0, n: 0, ev: [], best: [], running: false, want: false };
export const job = JOB;

export function analyzeGame(g, onStep) {
  if (g.an) return Promise.resolve(g.an);
  if(JOB.running && JOB.gid!==g.id){
    JOB.want=false;
    return JOB.promise.then(()=>gameById(g.id)===g?analyzeGame(g,onStep):null);
  }
  if (JOB.gid !== g.id) Object.assign(JOB, { gid: g.id, k: 0, ev: [], best: [] });
  JOB.want = true;
  JOB.onStep = onStep;
  if (JOB.running) return JOB.promise;
  JOB.running = true;
  JOB.promise = (async () => {
    const { fens, hv } = replay(g);
    JOB.n = fens.length;
    while (JOB.k < fens.length) {
      if (!JOB.want || JOB.gid !== g.id || gameById(g.id)!==g) { JOB.running = false; return null; }
      const i = JOB.k, c = new Chess(fens[i]);
      if (c.isCheckmate()) { JOB.ev[i] = c.turn() === 'w' ? -10000 : 10000; JOB.best[i] = ''; }
      else if (c.isGameOver()) { JOB.ev[i] = 0; JOB.best[i] = ''; }
      else {
        const r = await engineSearch(fens[i], { depth: 14, ms: 700, queue: true });
        if(!JOB.want||!Number.isFinite(r?.score)||gameById(g.id)!==g){JOB.running=false;return null;}
        const sc = r.score;
        JOB.ev[i] = c.turn() === 'w' ? sc : -sc;
        JOB.best[i] = r && r.best && r.best.length >= 4 ? r.best : '';
      }
      JOB.k++;
      if (JOB.onStep) JOB.onStep(JOB.k, JOB.n);
    }
    let gr = '';
    const accs = { w: [], b: [] };
    hv.forEach((m, i) => {
      const x = gradeMove(JOB.ev[i], JOB.ev[i + 1], m.color, m.from + m.to + (m.promotion || ''), JOB.best[i]);
      gr += x.gr; accs[m.color].push(x.acc);
    });
    const mean = (a) => (a.length ? Math.round(a.reduce((p, q) => p + q, 0) / a.length) : null);
    const an = { ev: JOB.ev.slice(0, fens.length), best: JOB.best.slice(0, fens.length), gr, acc: { w: mean(accs.w), b: mean(accs.b) } };
    const live = gameById(g.id);
    if (live) { live.an = an; addMine(live, fens, hv); save(); }
    g.an = an;
    JOB.running = false; JOB.gid = null;
    return an;
  })().catch(()=>{JOB.running=false;JOB.gid=null;return null;});
  return JOB.promise;
}
export const pauseAnalysis = () => { JOB.want = false; };
export const countGr = (g, color) => {
  const c = { I: 0, M: 0, X: 0 };
  if (!g.an) return c;
  [...g.an.gr].forEach((x, i) => { if ((i % 2 === 0 ? 'w' : 'b') === color && c[x] !== undefined) c[x]++; });
  return c;
};

// ───────── Puzzle dari silap sendiri ─────────
// Setiap blunder dan silap kau (paling teruk dulu, sampai 5 satu game) jadi puzzle:
// posisi sebelum move lawan yang terakhir, lawan jalan, lepas tu kau cari move terbaik.
function addMine(g, fens, hv) {
  if (!g.user || !g.an) return;
  const dayKey = new Date().toLocaleDateString('sv');
  const cand = [];
  hv.forEach((m, i) => {
    const gr = g.an.gr[i];
    if (m.color !== g.user || i < 1 || !(gr === 'X' || gr === 'M') || !g.an.best[i]) return;
    const x = gradeMove(g.an.ev[i], g.an.ev[i + 1], m.color, '', g.an.best[i]);
    cand.push({ i, drop: x.drop });
  });
  cand.sort((a, b) => b.drop - a.drop);
  for (const { i, drop } of cand.slice(0, 5)) {
    const id = `${g.id}:${i}`;
    if (store.mypz[id]) continue;
    const pm = hv[i - 1];
    store.mypz[id] = { gid: g.id, ply: i, fen: fens[i - 1], moves: [pm.from + pm.to + (pm.promotion || ''), g.an.best[i]], played: hv[i].san, opp: oppName(g), drop: Math.round(drop), added: dayKey, due: dayKey, box: 0 };
  }
}
// Objek puzzle (bentuk sama macam puzzle Lichess) untuk page Puzzle.
export function minePuzzle(id) {
  const q = store.mypz[id];
  if (!q) return null;
  return { id, fen: q.fen, moves: q.moves, rating: 0, themes: [], my: true, played: q.played, gid: q.gid, goal: `Dari game kau lawan ${q.opp}. Kau main ${q.played} di sini dan rugi. Cari move yang lebih baik.` };
}

// ───────── Import ─────────
const tcText = (tc) => { if (!tc || tc === '-') return ''; const [b, i] = String(tc).split('+'); const m = Math.round(+b / 60); return i && +i ? `${m}+${i}` : `${m} min`; };
import { clocks } from './training.js';
function pgnMoves(pgn) {
  const c = new Chess();
  c.loadPgn(pgn);
  return c.history().join(' ');
}
const CC_HOW = { checkmated: 'checkmate', resigned: 'menyerah', timeout: 'masa habis', abandoned: 'tinggal game', agreed: 'setuju seri', repetition: 'ulang posisi', stalemate: 'stalemate', insufficient: 'material tak cukup', '50move': 'peraturan 50 move', timevsinsufficient: 'masa habis, material tak cukup' };

export async function importChessCom(user) {
  const u = user.trim().toLowerCase();
  const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(u)}/games/archives`);
  if (res.status === 404) throw new Error('Username chess.com tu tak jumpa.');
  if (!res.ok) throw new Error('chess.com tak jawab. Cuba lagi sekejap.');
  const months = ((await res.json()).archives || []).slice(-2).reverse();
  let games = [];
  for (const url of months) {
    const r = await fetch(url);
    if (!r.ok) continue;
    games = games.concat((await r.json()).games || []);
    if (games.length >= 100) break;
  }
  const std = (x) => x.rules === 'chess' && x.pgn && (!x.initial_setup || x.initial_setup.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'));
  games = games.filter(std).sort((a, b) => b.end_time - a.end_time).slice(0, 100);
  let n = 0;
  for (const x of games) {
    let moves = '';
    try { moves = pgnMoves(x.pgn); } catch (e) { continue; }
    if (!moves) continue;
    const w = x.white || {}, b = x.black || {};
    const user = w.username && w.username.toLowerCase() === u ? 'w' : 'b';
    const res2 = w.result === 'win' ? '1-0' : b.result === 'win' ? '0-1' : '1/2-1/2';
    const loser = w.result === 'win' ? b.result : w.result;
    const op = x.eco ? decodeURIComponent(x.eco.split('/').pop() || '').replace(/-/g, ' ').replace(/\s\d+\..*$/, '') : '';
    const id = 'cc' + ((x.url || '').split('/').pop() || x.uuid || x.end_time);
    const had = gameById(id);
    addGame({ id, src: 'chesscom', rated:x.rated, speed:x.time_class, date: (x.end_time || 0) * 1000, white: w.username, black: b.username, wr: w.rating, br: b.rating, user, result: res2, how: CC_HOW[loser] || '', tc: tcText(x.time_control), clocks: clocks(x.pgn,x.time_control,moves.split(' ').length), moves, url: x.url || '', opening: op, an: had ? had.an : undefined },true);
    if (!had) n++;
  }
  save();return { found: games.length, added: n };
}

const LI_HOW = { mate: 'checkmate', resign: 'menyerah', outoftime: 'masa habis', timeout: 'tinggal game', draw: 'seri', stalemate: 'stalemate', noStart: 'tak mula' };
export async function importLichess(user) {
  const u = user.trim();
  const res = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?max=100&opening=true&moves=true&clocks=false&evals=false`, { headers: { Accept: 'application/x-ndjson' } });
  if (res.status === 404) throw new Error('Username Lichess tu tak jumpa.');
  if (!res.ok) throw new Error('Lichess tak jawab. Cuba lagi sekejap.');
  const rows = (await res.text()).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  let n = 0, found = 0;
  for (const x of rows) {
    if (x.variant !== 'standard' || !x.moves) continue;
    found++;
    const w = x.players.white || {}, b = x.players.black || {};
    const wn = (w.user && w.user.name) || (w.aiLevel ? `Stockfish level ${w.aiLevel}` : 'Anon'), bn = (b.user && b.user.name) || (b.aiLevel ? `Stockfish level ${b.aiLevel}` : 'Anon');
    const user = wn.toLowerCase() === u.toLowerCase() ? 'w' : 'b';
    const id = 'li' + x.id;
    const had = gameById(id);
    const cl = x.clock ? tcText(`${x.clock.initial}+${x.clock.increment}`) : '';
    addGame({ id, src: 'lichess', rated:x.rated, speed:x.speed, date: x.lastMoveAt || x.createdAt, white: wn, black: bn, wr: w.rating, br: b.rating, user, result: x.winner === 'white' ? '1-0' : x.winner === 'black' ? '0-1' : '1/2-1/2', how: LI_HOW[x.status] || '', tc: cl, moves: x.moves, url: 'https://lichess.org/' + x.id, opening: x.opening ? x.opening.name : '', an: had ? had.an : undefined },true);
    if (!had) n++;
  }
  save();return { found, added: n };
}
