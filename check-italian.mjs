import assert from 'node:assert/strict';
import {lessons,position,personal} from './src/core/italian.js';
for(const x of lessons){
 const g=position(x.prefix);
 assert.equal(g.turn(),'w');assert.equal(g.move(x.example).san,x.example);
 assert.equal(g.isCheckmate(),x.example.endsWith('#'));
}
const game={user:'w',moves:'e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6',an:{gr:'BBBBBBXB'}};
assert.equal(personal([game,{...game,user:'b'}])[0].played,'d3');
console.log('Italian positions passed')
