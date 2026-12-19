import { Chess } from 'chess.js';
import { dateKey } from './focus.js';

// Ignore incomplete clocks instead of assigning a time to the wrong move.
export function clocks(pgn, tc, length) {
  const parts=/^(\d+)(?:\+(\d+))?$/.exec(tc);
  if(!parts)return;
  const left=[...pgn.matchAll(/\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g)]
    .map(m=>3600*Number(m[1])+60*Number(m[2])+Number(m[3]));
  if(!length||left.length!==length||/[()]/.test(pgn.replace(/^\[.*$/gm,'')))return;
  return {left,base:Number(parts[1]),inc:Number(parts[2]||0)};
}
export function remaining(g,i){
  const c=g.clocks;
  if(!c||!Number.isInteger(i)||i<0||i>c.left.length)return;
  const w=i<1?c.base:c.left[i-2+i%2], b=i<2?c.base:c.left[i-1-i%2];
  if(!(w>0&&b>0))return;
  return {w:w*1000,b:b*1000,inc:c.inc*1000};
}
export function diagnose(g){
  const moves=g.moves.split(' ').filter(Boolean), c=new Chess(), points=[];
  const start=g.user==='w'?0:1;
  for(let i=0;i<moves.length;i++){
    let m;
    try{m=c.move(moves[i]);}catch{return [];}
    if(i%2!==start)continue;
    const before=remaining(g,i), seconds=before?Math.max(0,before[g.user]/1000+g.clocks.inc-g.clocks.left[i]):0;
    const bad=g.an?.gr?.[i], next=moves[i+1]||'';
    let issue='';
    if(next.endsWith('#')) issue='Mate satu langkah';
    else if(next.includes('x')){
      const target=next.match(/x([a-h][1-8])/i)?.[1], victim=target&&c.get(target);
      if(victim&&'qrbn'.includes(victim.type)){
        const board=new Chess(c.fen());
        try{
          const taken=board.move(next);
          const price={p:1,n:3,b:3,r:5,q:9,k:0};
          const reply=board.moves({verbose:true}).some(x=>x.to===target && x.captured);
          const cost=price[victim.type]-(price[m.captured]||0)-(reply?price[taken.promotion||taken.piece]:0);
          if(cost>0)issue=reply?'Pertukaran kurang nilai':'Buah dimakan tanpa balasan terus';
        }catch{return [];}
      }
    }
    if(!issue&&bad==='X')issue='Blunder';
    if(!issue&&bad==='M')issue='Kesilapan';
    if(!issue&&before&&seconds>=Math.max(10,g.clocks.base*.08))issue='Masa panjang';
    if(issue)points.push({i,issue,seconds,move:m.san,reply:next,grade:bad});
  }
  return points;
}
export function weekly(days,offset=0){
  const r={count:0,correct:0,seconds:0,active:0};
  for(let i=offset;i<offset+7;i++){
    const d=new Date();d.setDate(d.getDate()-i);
    const s=days?.[dateKey(d)];
    if(s?.count){r.active++;r.count+=s.count;r.correct+=s.correct;r.seconds+=s.seconds;}
  }
  return r;
}
