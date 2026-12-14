import { Chess } from 'chess.js';
import { LESSONS, CATS } from './src/lessons.js';
import { parseLine } from './src/pgn.js';

let bad = 0;
const ids = new Set();
for (const L of LESSONS) {
  if (ids.has(L.id)) { console.log('DUP id', L.id); bad++; }
  ids.add(L.id);
  let line;
  try { line = parseLine(L.pgn); } catch (e) { console.log('ILLEGAL', L.id, e.message); bad++; continue; }
  const last = line[line.length - 1];
  const g = new Chess(last.fenAfter);
  const mate = g.isCheckmate();
  const lastIsHero = last.color === L.hero;
  if (!CATS.some((c) => c.id === L.cat)) { console.log('bad cat', L.id); bad++; }
  if (L.win === 'mate' && !mate) { console.log('NOT MATE', L.id, last.san); bad++; }
  if (L.win !== 'mate' && mate) { console.log('unexpected mate', L.id); bad++; }
  if (!lastIsHero) { console.log('last move not hero', L.id); bad++; }
  if (L.pgn.replace(/\{[^}]*\}/g, '').includes('#') !== mate) { console.log('# mismatch', L.id); bad++; }
  // san in source must match canonical san (check/mate marks)
  console.log(`${mate ? 'MATE ' : '     '} ${L.id.padEnd(14)} ${line.length} plies  last=${last.san}`);
}

// Sublines disebut dalam komen
function play(moves) { const g = new Chess(); for (const m of moves.split(/\s+/)) g.move(m); return g; }
const subs = [
  ['legal dxe5 Qxg4', 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 dxe5 Qxg4', null],
  ['petrov Qe7', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Qe7 Qxe4 d6 d4', null],
  ['morra dxe5', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 Nf6 e5 dxe5 Qxd8+ Nxd8 Nb5', null],
  ['qga Nc6', 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3 Nc6 Qxc6+', null],
  ['halosar Qxb5', 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Qxf3 Qxd4 Be3 Qb4 O-O-O Bg4 Nb5 Qxb5 Bxb5+', null],
  ['halosar Na6', 'd4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Qxf3 Qxd4 Be3 Qb4 O-O-O Bg4 Nb5 Na6 Qxb7', null],
  ['modern Kf6 Qf3#', 'e4 g6 d4 Bg7 Nf3 d6 Bc4 Nd7 Bxf7+ Kxf7 Ng5+ Kf6 Qf3#', 'mate'],
  ['modern Kf8 Ne6+', 'e4 g6 d4 Bg7 Nf3 d6 Bc4 Nd7 Bxf7+ Kxf7 Ng5+ Kf8 Ne6+', null],
  ['lasker Kxf2 Qxd1', 'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Kxf2 Qxd1', null],
  ['lasker =Q', 'd4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=Q Qxd8+ Kxd8 Rxg1', null],
  ['stafford dxe4', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 dxe4 Bxf2+ Ke2 Bg4+', null],
  ['siberian hxg4', 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4 hxg4 Nxe2+', null],
  ['from Qh4 line', 'f4 e5 fxe5 d6 exd6 Bxd6 Nc3 Qh4+ g3 Qxg3+ hxg3 Bxg3#', 'mate'],
  ['kgd Ke2 Qxe4#', 'e4 e5 f4 Bc5 fxe5 Qh4+ Ke2 Qxe4#', 'mate'],
  ['mortimer Nc4 d6', 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Ne7 Nxe5 c6 Nc4 d6 Ba4 b5', null],
  ['reti Ke8 Rd8#', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Ke8 Rd8#', 'mate'],
  ['andreikin 8...Nxd4', 'c4 e5 Nc3 Nc6 Nf3 g6 d4 exd4 Nd5 Bg7 Bg5 Nge7 Nxd4 Bxd4 Qxd4 Nxd4 Nf6+ Kf8 Bh6#', 'mate'],
  ['zapata Qe7 Nd5', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Bf5 Qe2 Qe7 Nd5', null],
  ['zapata d5 d3', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Bf5 Qe2 d5 d3', null],
  ['fishing Qh1#', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f3 g3 d4 Qh1#', 'mate'],
  ['budapest ne3 queen trapped', 'd4 Nf6 Nd2 e5 dxe5 Ng4 h3 Ne3', null],
];
for (const [name, mv, want] of subs) {
  try {
    const g = play(mv);
    if (want === 'mate' && !g.isCheckmate()) { console.log('SUB NOT MATE', name); bad++; }
    else console.log('sub ok', name);
  } catch (e) { console.log('SUB ILLEGAL', name, e.message); bad++; }
}
// Modern: queen d8 betul-betul takde petak selepas 7.Ne6
{
  const g = play('e4 g6 d4 Bg7 Nf3 d6 Bc4 Nd7 Bxf7+ Kxf7 Ng5+ Ke8 Ne6');
  const qm = g.moves({ verbose: true }).filter(m => m.piece === 'q');
  console.log('modern: queen moves after Ne6 =', qm.map(m => m.san).join(',') || 'none');
}
{
  const g = play('d4 Nf6 Nd2 e5 dxe5 Ng4 h3 Ne3');
  const qm = g.moves({ verbose: true }).filter(m => m.piece === 'q');
  console.log('budapest-ne3: white queen moves =', qm.map(m => m.san).join(',') || 'none');
}
console.log(bad ? `\n${bad} PROBLEM(S)` : '\nALL OK', LESSONS.length, 'lessons');
