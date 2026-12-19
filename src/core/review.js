import {dateKey,summary} from './focus.js';
import {diagnose} from './training.js';
const cache=new WeakMap();
export function findings(g){
 const last=cache.get(g);
 if(last&&last.an===g.an)return last.rows;
 const rows=diagnose(g);
 cache.set(g,{an:g.an,rows});return rows;
}
export const imported=g=>['chesscom','lichess'].includes(g.src)&&!g.example;
export const ratedRapid=g=>imported(g)&&g.rated===true&&g.speed==='rapid';
const hanging=p=>p.issue.startsWith('Buah dimakan');
// The commonest finding in the losses, so the headline matches the replay panel.
function withTop(stats){
 const counts=new Map();
 for(const g of stats.losses)for(const p of findings(g))counts.set(p.issue,(counts.get(p.issue)||0)+1);
 const top=[...counts].sort((a,b)=>b[1]-a[1])[0];
 return {...stats,top};
}
export const review=games=>withTop(summary(games.filter(ratedRapid)));
export const overview=games=>withTop(summary(games));
export function rules(games,now=new Date()){
 const day=dateKey(now),rows=games.filter(g=>imported(g)&&dateKey(new Date(g.date))===day).sort((a,b)=>a.date-b.date);
 let streak=0,again=0;
 for(const g of rows){
  if(streak>=2)again++;
  streak=g.result===(g.user==='w'?'0-1':'1-0')?streak+1:0;
 }
 return [rows.length,rows.filter(g=>new Date(g.date).getHours()<6).length,again,rows.filter(g=>['bullet','ultraBullet'].includes(g.speed)||['3 min','3+0'].includes(g.tc)).length];
}
export function week(games,offset=0,now=new Date()){
 const end=new Date(now);end.setHours(0,0,0,0);end.setDate(end.getDate()+1-offset*7);
 const start=new Date(end);start.setDate(start.getDate()-7);
 const rows=games.filter(g=>ratedRapid(g)&&g.date>=start&&g.date<end),graded=rows.filter(g=>g.an?.gr);
 const blunders=graded.reduce((n,g)=>n+[...g.an.gr].filter((x,i)=>x==='X'&&i%2===(g.user==='w'?0:1)).length,0);
 const clocks=[10,20,30].map(n=>{
  const pairs=rows.filter(g=>g.clocks?.left.length>=2*n).map(g=>{
   const pair=g.clocks.left.slice(n*2-2,n*2);
   return g.user==='w'?pair:pair.reverse();
  });
  return {n,count:pairs.length,avg:[0,1].map(i=>pairs.length?Math.round(pairs.reduce((s,p)=>s+p[i],0)/pairs.length):null)};
 });
 return {count:rows.length,graded:graded.length,rate:graded.length?(blunders/graded.length).toFixed(2):'—',hung:rows.reduce((s,g)=>s+findings(g).filter(hanging).length,0),clocks};
}
