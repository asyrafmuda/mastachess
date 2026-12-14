// Semua data app di satu tempat: line, puzzle, endgame, kumpulan untuk page Opening.
// Nak tambah line: edit src/lessons.js atau src/repertoire.js. Nak tambah kumpulan: tambah dalam GROUPS.
import { LESSONS, CATS, CHEATS, ENDGAMES, EG_LEVELS } from '../lessons.js';
import { parseLine } from '../pgn.js';
import { WHITE, BLACK } from '../repertoire/index.js';

export { LESSONS, CATS, CHEATS, ENDGAMES, EG_LEVELS };

export const WIN = { mate: 'Mate', queen: 'Menang queen', piece: 'Menang material', attack: 'Attack menang', safe: 'Posisi selamat', setup: 'Setup opening' };
export const TARGET = { puz: 15, drill: 2, game: 1, end: 1 };
export const TNAME = { puz: 'Puzzle', drill: 'Drill line', game: 'Game', end: 'Endgame' };
export const THEME = {
  mateIn1: 'Mate dalam 1', mateIn2: 'Mate dalam 2', mateIn3: 'Mate dalam 3', mateIn4: 'Mate dalam 4', backRankMate: 'Back rank mate',
  smotheredMate: 'Smothered mate', fork: 'Fork', pin: 'Pin', skewer: 'Skewer', discoveredAttack: 'Discovered attack', doubleCheck: 'Double check',
  hangingPiece: 'Hanging piece', trappedPiece: 'Trapped piece', deflection: 'Deflection', attraction: 'Attraction', sacrifice: 'Sacrifice',
  capturingDefender: 'Capture the defender', intermezzo: 'Intermezzo', quietMove: 'Quiet move', xRayAttack: 'X-ray', promotion: 'Promotion',
  advancedPawn: 'Advanced pawn', exposedKing: 'Exposed king', kingsideAttack: 'Attack kingside', queensideAttack: 'Attack queenside',
  endgame: 'Endgame', rookEndgame: 'Rook endgame', pawnEndgame: 'Pawn endgame', bishopEndgame: 'Bishop endgame', knightEndgame: 'Knight endgame',
  queenEndgame: 'Queen endgame', zugzwang: 'Zugzwang', defensiveMove: 'Defensive move', clearance: 'Clearance', interference: 'Interference', attackingF2F7: 'Serang f2/f7',
};
export const FILTERS = ['', 'mateIn1', 'mateIn2', 'fork', 'pin', 'discoveredAttack', 'skewer', 'hangingPiece', 'sacrifice', 'endgame'];

for (const L of LESSONS) {
  L.line = parseLine(L.pgn);
  L.sans = L.line.map((m) => m.san);
  L.nMoves = Math.ceil(L.line.length / 2);
  L.startPly = L.line.findIndex((m) => m.color === L.hero && m.num >= (L.drillFrom || 1));
  L.endFen = L.line[L.line.length - 1].fenAfter;
}
export const byId = Object.fromEntries(LESSONS.map((L) => [L.id, L]));
export const EG = Object.fromEntries(ENDGAMES.map((e) => [e.id, e]));

// Page Opening dibahagi ikut kumpulan. Setiap kumpulan ada hash sendiri: #opening, #opening-trap, ...
export const GROUPS = [
  { id: 'putih', hash: 'opening', name: 'Putih', cats: WHITE.map((o) => o.cat.id), blurb: 'Opening bila kau main Putih. Atas: langkah pertama kau. Bawah: jawapan bila Hitam balas dengan pertahanan lain. Buka satu untuk tengok idea dan line, lepas tu practice sampai hafal.' },
  { id: 'hitam', hash: 'opening-hitam', name: 'Hitam', cats: BLACK.map((o) => o.cat.id), blurb: 'Jawapan kau bila main Hitam. Lawan 1.e4: Caro-Kann, Sicilian, French, Scandinavian, 1...e5, Pirc, Petrov, Alekhine, Philidor. Lawan 1.d4: QGD, King\'s Indian, Slav, Dutch, QGA, Nimzo-Indian. Ada juga jawapan lawan 1.c4 dan 1.Nf3, dan tambahan untuk sideline.' },
  { id: 'trap', hash: 'opening-trap', name: 'Trap', cats: ['white', 'black'], blurb: 'Trap yang habiskan game cepat. Kenal corak dia, pasang bila lawan bagi peluang.' },
  { id: 'elak', hash: 'opening-elak', name: 'Elak trap', cats: ['safe'], blurb: 'Cara jawab bila lawan cuba trap yang sama pada kau.' },
  { id: 'asas', hash: 'opening-asas', name: 'Asas', cats: ['base'], blurb: 'Setup opening ringkas yang selamat untuk mula.' },
  { id: 'gm', hash: 'opening-gm', name: 'Game GM', cats: ['gm'], blurb: 'Game legend dan GM yang habis dengan combo cantik.' },
];
export const catById = Object.fromEntries(CATS.map((c) => [c.id, c]));
export const groupOf = (cat) => GROUPS.find((g) => g.cats.includes(cat)) || GROUPS[0];
export const isRep = (L) => !!L && L.cat.startsWith('rep-');
export const catShort = (id) => { const c = catById[id]; return c ? (c.short || c.name) : ''; };
export const lessonsIn = (cat) => LESSONS.filter((L) => L.cat === cat);
// Posisi wakil untuk thumbnail kumpulan: line pertama, selepas `show` ply.
export function catFen(cat) {
  const c = catById[cat], ls = lessonsIn(cat);
  if (!ls.length) return null;
  const n = c && c.show ? c.show : Math.min(4, ls[0].line.length);
  return ls[0].line[n - 1].fenAfter;
}
