import assert from 'node:assert/strict';
import {Chess} from 'chess.js';
import {whiteScore,positionBar,openingGuide,starts} from './src/core/position.js';
assert.equal(whiteScore('b',120),-120);
assert.equal(whiteScore('w',120),120);
assert.equal(whiteScore('b',null),null);
assert.match(positionBar(-120),/Hitam lebih baik -1.2/);
assert.match(positionBar(0),/50%/);
assert.match(positionBar(-9999),/Hitam ada mate/);
assert.match(positionBar(null,true),/menilai/);
for(const [cat,lines] of Object.entries(starts)){
 for(const line of lines){
 const g=new Chess();line.split(' ').forEach(x=>g.move(x));
 assert.equal(g.turn(),cat==='rep-italian'?'w':'b');
 console.log(cat,openingGuide(g,g.history(),g.turn()).title);
 }
}
const g=new Chess();
g.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 Bb4+ 5. c3 Bd6 6. O-O Nb8 7. h3 Nc6 8. Bg5 Be7 9. Nbd2 h6 10. Bxf6 Bxf6 11. Re1 Qe7 12. Bb3 d6 13. d4 O-O 14. d5 Nd8 15. c4 Kh8 16. a3 h5 17. Nf1 a6 18. Ng3 g6 19. Nd2 a5 20. Qe2 a4 21. Bd1 Bd7');
console.log(g.fen());
assert.match(openingGuide(g,g.history(),'w').text,/f3/);
g.move('Nf3');
assert(g.attackers('e5','w').includes('f3')&&g.attackers('d4','w').includes('f3'));
