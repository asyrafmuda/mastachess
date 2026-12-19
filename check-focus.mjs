import assert from 'node:assert/strict';
import {Chess} from 'chess.js';
import {summary,positions,deck,record} from './src/core/focus.js';
const g={src:'chesscom',user:'b',result:'1-0',how:'checkmate',moves:'e4 e5 Bc4 Bc5 Qf3 f6 c3 Nc6 b4 Nh6 h3 a6 bxc5 d6'};
const q=positions(g).find(x=>x.move.san==='b4');
assert.deepEqual(q.targets,['c5']);
assert.equal(q.played,'Nh6');
const h={...g,moves:'b3 e5 Bb2 Nc6 e3 d6 Bb5 Nf6 Nc3 Bd7 Nge2 a6 Bxc6 Bxc6 O-O Be7 Ng3 O-O d4 h6 d5 Nxd5 Nxd5 Bxd5 Qxd5 Bh4 Qxb7 Qg5 Qxc7 f5 Qxd6 f4 Qd5+ Kh8 Ne4 f3 Nxg5'};
const queen=positions(h).find(x=>x.move.san==='Ne4');
assert.deepEqual(queen.targets,['g5']);
assert.equal(queen.reply,'Nxg5');
assert.equal(deck([h],{})[0].id,queen.id);
assert.equal(summary([g]).focus,'Jaga raja');
const stats=summary([g,{...g,src:'bot'},{...g,user:'w'},{...g,how:'masa habis'}]);
assert.equal(stats.time,1);assert.equal(stats.losses.length,2);assert.equal(stats.recent.length,3);
assert.equal(stats.focus,'Urus masa');
assert.equal(summary(Array(22).fill(g)).recent.length,20);
const log={cards:{},days:{}};
record(log,q.id,false,5,'2026-12-01');
assert.equal(deck([g,h],log.cards)[0].id,q.id);
record(log,q.id,true,8,'2026-12-01');
assert.deepEqual(log.days['2026-12-01'],{count:2,correct:1,seconds:13});
for(const games of [[],[g,h],[{...g,moves:'bad'}]]){
  const set=deck(games,{});
  assert.equal(new Set(set.map(x=>x.id)).size,5);
  for(const card of set){
    const c=new Chess();
    card.prefix.forEach(san=>c.move(san));
    assert.equal(c.fen(),card.fen);
    for(const t of card.targets)assert(c.attackers(t,card.move.color).includes(card.move.to));
  }
}
console.log('Coach checks passed');
