import { Chess } from 'chess.js';

// Parse PGN ringkas -> [{san, glyph, comment, color, num, fenBefore, fenAfter, from, to, promotion}]
export function parseLine(pgn) {
  const tokens = [];
  const re = /\{([^}]*)\}|(\d+\.(?:\.\.)?)|([^\s{}]+)/g;
  let m;
  while ((m = re.exec(pgn))) {
    if (m[1] !== undefined) tokens.push({ c: m[1].trim() });
    else if (m[3] !== undefined) tokens.push({ m: m[3] });
  }
  const game = new Chess();
  const out = [];
  for (const t of tokens) {
    if (t.c !== undefined) {
      if (out.length) out[out.length - 1].comment = t.c;
      continue;
    }
    const g = t.m.match(/^(.*?)([!?]{1,2})?$/);
    const san = g[1];
    const fenBefore = game.fen();
    const color = game.turn();
    const num = game.moveNumber();
    const mv = game.move(san); // throws kalau illegal
    out.push({
      san: mv.san, glyph: g[2] || '', comment: '', color, num,
      fenBefore, fenAfter: game.fen(), from: mv.from, to: mv.to, promotion: mv.promotion || null,
    });
  }
  return out;
}
