import {Chess} from 'chess.js';
const value={p:1,n:3,b:3,r:5,q:9,k:0};
// Material the side to move wins by capturing on one square, after every legal recapture there.
// Either side may stop capturing, so the result is never negative.
function exchange(board,square){
 let cost=0,san='';
 for(const from of board.attackers(square,board.turn())){
  for(const take of board.moves({square:from,verbose:true})){
   if(take.to!==square||!take.captured||take.flags.includes('e'))continue;
   const net=value[take.captured]-exchange(new Chess(take.after),square).cost;
   if(net>cost){cost=net;san=take.san;}
  }
 }
 return {cost,san};
}
// Pieces worth 3 or more that the opponent can win at least 2 points on, after the full
// exchange on that square. Material just won by the move is discounted first.
export function loose(board,move){
 const hits=new Map();
 if(board.isGameOver())return hits;
 const won=value[move.captured]||0;
 for(const piece of board.board().flat()){
  if(!piece||piece.color!==move.color||!(value[piece.type]>=3))continue;
  const {cost,san}=exchange(board,piece.square);
  if(cost-won>=2)hits.set(piece.square,san);
 }
 return hits;
}
function shuffle(list,rand){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[list[j],list[i]]=[list[i],list[j]];
 }
 return list;
}
// Ten random games from the newest forty, so every session differs.
// Safe cards come from after the opening when there are enough of them.
export function cards(games,rand=Math.random){
 const no=[],yes=[],early=[];
 for(const g of shuffle(games.slice(0,40),rand).slice(0,10)){
  const c=new Chess();
  for(const [i,san] of g.moves.split(' ').slice(0,80).entries()){
   let m;try{m=c.move(san);}catch{break;}
   if(m.color!==g.user||c.isGameOver())continue;
   const hits=loose(c,m);
   (hits.size?no:i>=16?yes:early).push({m,hits});
  }
 }
 const safe=shuffle(yes,rand).concat(shuffle(early,rand));
 return shuffle(shuffle(no,rand).slice(0,5).concat(safe.slice(0,5)),rand);
}
