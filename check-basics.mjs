// Semak pelajaran asas: setiap bintang boleh dicapai, setiap posisi sah dan ada jawapan.
//   node check-basics.mjs
import { Chess } from 'chess.js';
import { BASICS, goalWhy } from './src/basics.js';

const F = 'abcdefgh';
const xy = (q) => [F.indexOf(q[0]), +q[1] - 1];
const sq = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? F[x] + (y + 1) : null);
const R = [[1, 0], [-1, 0], [0, 1], [0, -1]], Bi = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const RAYS = { R, B: Bi, Q: [...R, ...Bi] }, JUMPS = { N: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], K: [...R, ...Bi] };
function dests(piece, at, foes, walls) {
  const [x, y] = xy(at), out = [];
  if (RAYS[piece]) for (const [dx, dy] of RAYS[piece]) for (let k = 1; ; k++) { const q = sq(x + dx * k, y + dy * k); if (!q || walls[q]) break; out.push(q); if (foes[q]) break; }
  else if (JUMPS[piece]) for (const [dx, dy] of JUMPS[piece]) { const q = sq(x + dx, y + dy); if (q && !walls[q]) out.push(q); }
  else { const one = sq(x, y + 1); if (one && !walls[one] && !foes[one]) { out.push(one); const two = sq(x, y + 2); if (y === 1 && two && !walls[two] && !foes[two]) out.push(two); } for (const dx of [-1, 1]) { const q = sq(x + dx, y + 1); if (q && foes[q]) out.push(q); } }
  return out;
}
let bad = 0;
const fail = (L, i, msg) => { bad++; console.log(`SALAH ${L.id} #${i + 1}: ${msg}`); };
for (const L of BASICS) {
  L.stages.forEach((s, i) => {
    if (s.kind === 'tap') { if (!/^[a-h][1-8]$/.test(s.sq)) fail(L, i, 'petak tak sah'); return; }
    if (s.kind === 'stars') {
      // Cari semua susunan kutip (BFS atas keadaan: petak + sasaran tinggal).
      const targets = [...(s.stars || []), ...Object.keys(s.foes || {})];
      const start = { at: s.at, left: targets.slice().sort().join(',') };
      const seen = new Set([start.at + '|' + start.left]);
      let q = [start], ok = false, best = 0;
      for (let d = 0; q.length && !ok && d < 30; d++) {
        const nq = [];
        for (const st of q) {
          const left = st.left ? st.left.split(',') : [];
          const foes = Object.fromEntries(Object.entries(s.foes || {}).filter(([k]) => left.includes(k)));
          for (const to of dests(s.piece, st.at, foes, s.walls || {})) {
            const nl = left.filter((t) => t !== to).join(',');
            if (!nl) { ok = true; best = d + 1; break; }
            const key = to + '|' + nl;
            if (!seen.has(key)) { seen.add(key); nq.push({ at: to, left: nl }); }
          }
          if (ok) break;
        }
        q = nq;
      }
      if (!ok) fail(L, i, 'bintang tak boleh dikutip semua');
      else console.log(`ok ${L.id} #${i + 1}: paling sikit ${best} move`);
      return;
    }
    let g;
    try { g = new Chess(s.fen); } catch (e) { fail(L, i, 'FEN tak sah: ' + e.message); return; }
    const good = [], badm = [];
    for (const m of g.moves({ verbose: true })) {
      const h = new Chess(s.fen);
      const mm = h.move({ from: m.from, to: m.to, promotion: m.promotion });
      (goalWhy(s, s.fen, h, mm) ? badm : good).push(mm.san);
    }
    if (!good.length) fail(L, i, 'takde move yang betul');
    else console.log(`ok ${L.id} #${i + 1} (${s.goal}): betul ${[...new Set(good)].join(' ')}${s.goal === 'mate' || s.goal === 'best' ? '' : ''}`);
  });
}
console.log(bad ? `${bad} masalah` : 'SEMUA OK');
