import assert from 'node:assert/strict';
import {Chess} from 'chess.js';
import {review,overview,rules,week} from './src/core/review.js';
import {loose,cards} from './src/core/safety.js';
const now=new Date(2026,11,19,1);
const g={date:+now,src:'chesscom',user:'w',speed:'rapid',rated:true,result:'0-1',how:'masa habis',moves:'e4 e5 Qh5 Nc6 Qg5 Qxg5',an:{gr:'BBBBXB'}};
const all=[g,{...g,rated:false},{...g,speed:'blitz',tc:'3 min'},{...g,rated:undefined}];
assert.deepEqual(rules(all,now),[4,4,2,1]);
assert.equal(review(all).recent.length,1);
assert.equal(review(all).top[0],'Buah dimakan tanpa balasan terus');
assert.equal(week(all,0,now).rate,'1.00');
assert.equal(week(all,1,now).count,0);
assert.equal(week(all,0,now).hung,1);
assert.equal(week(all,0,now).clocks[0].count,0);
const left=Array.from({length:20},(_,i)=>100-i);
assert.deepEqual(week([{...g,user:'b',clocks:{left}}],0,now).clocks[0].avg,[81,82]);
assert(cards([g]).some(q=>q.hits.has('g5')));
const c=new Chess();for(const m of ['e4','e5','Nf3','Nc6'])c.move(m);
const mv=c.move('Bb5');assert.equal(loose(c,mv).size,0);
// Without a plan the headline uses every imported game, not only rated Rapid.
assert.equal(overview(all).recent.length,4);
assert.equal(overview(all).top[0],'Buah dimakan tanpa balasan terus');
assert.equal(overview([]).top,undefined);
const after=line=>{const b=new Chess();let m;for(const san of line.split(' '))m=b.move(san);return loose(b,m);};
// A defended queen attacked by a bishop still loses material.
assert.equal(after('d4 d5 Bf4 e6 e3 Nf6 Nf3 Qd6').get('d6'),'Bxd6');
// A defended rook attacked by a bishop loses the exchange.
assert(after('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 Re1 O-O d3 d6 Re3').has('e3'));
// A knight that takes a defended pawn is lost for one pawn.
assert(after('e4 e5 Nf3 d6 Nxe5').has('e5'));
// An even trade is not a warning.
assert.equal(after('e4 e5 Nf3 Nc6 Nc3 Nf6 Nd5').size,0);
// Attacked twice and defended once.
assert(after('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d3 Be7 Ne4 O-O Bg5').has('g5'));
// Sampling must not reorder the list it is given.
const many=Array.from({length:12},(_,k)=>({...g,id:'g'+k}));
const order=many.map(x=>x.id).join();
assert(cards(many).every(q=>q.m.color==='w'));
assert.equal(many.map(x=>x.id).join(),order);
console.log('Coach checks passed')
