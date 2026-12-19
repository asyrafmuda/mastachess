import assert from 'node:assert/strict';
import {cards} from './src/core/forkset.js';
import {Chess} from 'chess.js';
for(const p of cards){
 const g=new Chess(p.fen);g.move(p.a);
 assert.equal(g.move(p.b).piece,'n');
 assert(g.inCheck());
 assert(g.attackers(p.d.slice(2),g.turn()==='w'?'b':'w').includes(p.b.slice(2)));
 const replies=g.moves({verbose:true});assert(replies.some(x=>x.from+x.to===p.c));
 for(const x of replies){
  assert.equal(x.piece,'k');assert(!x.captured);
  const test=new Chess(g.fen());test.move(x.san);
  assert(['q','r'].includes(test.move(p.d).captured));
  assert(!test.moves({verbose:true}).some(y=>y.to===p.d.slice(2)&&y.captured));
 }
}
assert.equal(new Set(cards.map(x=>x.id)).size,cards.length);
console.log(cards.length+' puzzles checked')
