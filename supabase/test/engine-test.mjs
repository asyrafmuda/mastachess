// Banding peraturan chess dalam database (supabase/chess-engine.sql) dengan chess.js, guna game rawak.
//   PGHOST=/tmp/pgt PGPORT=5499 PGUSER=postgres node supabase/test/engine-test.mjs [bilangan game]
// Setiap posisi: senarai move sah mesti sama, FEN lepas move mesti sama, dan sebab game habis mesti sama.
import { Chess } from 'chess.js';
import { execFileSync } from 'child_process';
import { writeFileSync } from 'fs';

const N = Number(process.argv[2] || 400);
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const why = (c) => (c.isCheckmate() ? 'mat' : c.isStalemate() ? 'stalemate' : c.isInsufficientMaterial() ? 'bahan' : c.isThreefoldRepetition() ? 'ulang' : c.isDrawByFiftyMoves() ? '50' : '');

// Posisi mula tambahan supaya kes jarang (castling, en passant, promote, piece tak cukup) banyak diuji.
const STARTS = [
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', // kiwipete
  '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
  'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
  'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
  '8/8/8/8/k2Pp2Q/8/8/3K4 b - d3 0 1', // en passant yang buka check
  '8/8/3k4/8/2b5/8/8/1B2K3 w - - 0 1',
  '4k3/8/8/8/8/8/8/4K2R w K - 98 80',
  '8/P7/8/8/8/8/7p/K6k w - - 0 1',
];

const rows = [], games = [];
for (let g = 0; g < N; g++) {
  const c = new Chess(STARTS[g % STARTS.length]);
  const keys = [];
  const key = () => c.fen({ forceEnpassantSquare: true }).split(' ').slice(0, 4).join(' ');
  keys.push(key());
  for (let ply = 0; ply < 300 && !c.isGameOver(); ply++) {
    const fen = c.fen({ forceEnpassantSquare: true });
    const ms = c.moves({ verbose: true });
    const legal = ms.map((m) => m.from + m.to + (m.promotion || '')).sort();
    // Lebih suka makan dan promote supaya game sampai endgame.
    const cap = ms.filter((m) => m.captured || m.promotion);
    const m = cap.length && rnd() < 0.4 ? pick(cap) : pick(ms);
    c.move(m);
    keys.push(key());
    rows.push([rows.length, fen, legal.join(' '), m.from + m.to + (m.promotion || ''), c.fen({ forceEnpassantSquare: true })]);
  }
  games.push([g, c.fen({ forceEnpassantSquare: true }), '{' + keys.map((k) => '"' + k + '"').join(',') + '}', why(c)]);
}
const tsv = (a) => a.map((r) => r.join('\t')).join('\n') + '\n';
writeFileSync('/tmp/cx-pos.tsv', tsv(rows));
writeFileSync('/tmp/cx-games.tsv', tsv(games));
const sql = `
create temp table p (id int, fen text, legal text, uci text, after text);
create temp table g (id int, fen text, keys text[], why text);
\\copy p from '/tmp/cx-pos.tsv'
\\copy g from '/tmp/cx-games.tsv'
select 'MOVES', id, fen, legal, (select string_agg(x, ' ' order by x) from unnest(public._cx_moves(fen)) x) from p
  where legal is distinct from (select string_agg(x, ' ' order by x) from unnest(public._cx_moves(fen)) x) limit 5;
select 'PLAY', id, fen, uci, after, public._cx_play(fen, uci) from p where public._cx_play(fen, uci) <> after limit 5;
select 'END', id, fen, why, coalesce(public._cx_end(fen, keys), '') from g where coalesce(public._cx_end(fen, keys), '') <> why limit 5;
select 'TOTAL', (select count(*) from p), (select count(*) from g), (select string_agg(why || ':' || n, ' ') from (select why, count(*) n from g group by why) x);
`;
const out = execFileSync('psql', ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', process.env.PGDATABASE || 'masta_test', '-c', 'select 1'], { encoding: 'utf8' }) && execFileSync('psql', ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', process.env.PGDATABASE || 'masta_test'], { input: sql, encoding: 'utf8' });
const lines = out.trim().split('\n').filter(Boolean);
const bad = lines.filter((l) => !l.startsWith('TOTAL'));
console.log(lines.find((l) => l.startsWith('TOTAL')));
if (bad.length) { console.log('GAGAL\n' + bad.join('\n')); process.exit(1); }
console.log('Peraturan chess dalam database sama dengan chess.js');
