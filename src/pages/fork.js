import {Chess} from 'chess.js';
import {cards} from '../core/forkset.js';
import {B,showBoard} from '../core/board.js';
import {render} from '../core/app.js';
import {store,save,bump} from '../core/store.js';
import {say} from '../core/ui.js';
import {sideName} from '../core/util.js';
import {dateKey} from '../core/focus.js';
import {puzLeft} from '../core/pro.js';

const log=()=>store.knightPractice ||= {seen:{},days:{}};
const day=()=>log().days[dateKey()]||{n:0,ok:0};
export function forkCard(){
 const t=day();
 return `<a class="mc-focus" href="#fork-harian"><span><small>LATIHAN HARIAN · ${t.ok}/${t.n} BERSIH</small><strong>Fork kuda</strong>Check raja, kemudian ambil queen atau rook.</span><span class="btn primary">Latih 5 posisi →</span></a>`;
}
let list,k,g,first,last,msg,help,step,miss,wrong,correct,over,wait;
const card=()=>list[k];
const arr=x=>[x.slice(0,2),x.slice(2,4)];
const arrow=(orig,dest,brush='green')=>({orig,dest,brush});
const expected=()=>step===0?card().b:card().d;
function start(){
 const p=card();
 g=new Chess(p.fen);g.move(p.a);last=arr(p.a);first=g.turn();
 step=0;msg='';miss=false;help=[];wait=false;
}
function round(retry){
 const h=log().seen,t=dateKey();
 const due=cards.filter(p=>h[p.id]?.due<=t).sort((a,b)=>h[a.id].due.localeCompare(h[b.id].due));
 const fresh=cards.filter(p=>!h[p.id]);
 const later=cards.filter(p=>h[p.id]?.due>t).sort((a,b)=>h[a.id].due.localeCompare(h[b.id].due));
 list=(retry?wrong:[...due,...fresh,...later]).slice(0,Math.min(5,puzLeft()));
 k=correct=0;over=!list.length;wrong=[];if(!over)start();
}
function mark(){
 miss=true;
 const h=log().seen;
 h[card().id]={due:dateKey(),box:0};save();
}
function finish(){
 step=2;
 const h=log(),id=card().id,t=dateKey(),d=h.days[t] ||= {n:0,ok:0};
 d.n++;if(!miss){d.ok++;correct++;}else wrong.push(card());
 const box=miss?0:Math.min(4,(h.seen[id]?.box||0)+1);
 const next=new Date();next.setDate(next.getDate()+[0,1,3,7,14][box]);
 h.seen[id]={box,due:dateKey(next)};
 for(const x of Object.keys(h.days).sort().slice(0,-30))delete h.days[x];
 bump('puz');
}
function move(from,to){
 if(over||wait||step===2)return;
 help=[];
 if(from+to!==expected()){
  mark();
  const trial=new Chess(g.fen());
  let x;try{x=trial.move({from,to,promotion:'q'});}catch{}
  const takes=x&&trial.moves({verbose:true}).find(m=>m.to===to&&m.captured);
  msg=takes?'Lawan boleh balas '+takes.san+'. Cuba lagi.':step?'Raja dah lari. Cari sasaran kedua kuda tadi.':x?.piece!=='n'?'Untuk latihan ini, gerakkan kuda.':!trial.inCheck()?'Kuda itu belum beri check. Cari petak lain.':'Cari check kuda yang turut menyerang queen atau rook dan selamat diambil.';
  render();return;
 }
 msg='';last=[from,to];g.move(from+to);
 if(step===1){finish();render();return;}
 wait=true;
 const king=arr(card().c)[0],target=arr(card().d)[1];
 help=[arrow(to,king,'red'),arrow(to,target)];
 render();
 const ref=g;
 setTimeout(()=>{
  if(g!==ref)return;
  g.move(card().c);last=arr(card().c);step=1;wait=false;help=[];render();
 },1100);
}
export default {
 id:'forkDaily',tab:'puzzle',board:true,match:h=>h==='fork-harian'?'':null,
 enter(){B.mover=move;round(false);},
 leave(){g=null;B.mover=null;},
 actions:{
  forkHint(){if(wait||step===2||over)return;mark();help=[arrow(...arr(expected()))];msg='Ikut anak panah. Posisi ini akan diulang.';render();},
  forkNext(){if(step!==2||over)return;if(++k>=list.length)over=true;else start();render();},
  forkRetry(){if(wrong.length){round(true);render();}},
  forkNew(){round(false);render();}
 },
 render(){
  const base={title:'Fork kuda',back:'#fokus'};
  if(over){
   const room=puzLeft()>0,t=day();
   showBoard(g?.fen()||cards[0].fen,{movable:false,orient:first||'w',shapes:[]});
   return {...base,head:'<h1>Fork kuda</h1>',side:say('',list.length?correct+' / '+list.length+' tanpa bantuan':'Had puzzle hari ini dah cukup',[
    'Hari ini '+t.ok+' daripada '+t.n+' cubaan bersih.',
    room?'Dalam game, periksa juga fork kuda pihak lawan sebelum kau gerak.':'Sambung esok atau cuba Semak bahaya.'
   ])+'<a href="#fokus" class="btn">Coach hari ini</a>',
   bar:(room&&wrong.length?'<button class="btn primary" data-act="forkRetry">Ulang yang salah</button>':'')+(room?'<button class="btn" data-act="forkNew">Set baru</button>':'<a class="btn" href="#semak">Semak bahaya</a>')};
  }
  const p=card(),target=arr(p.d)[1],sq=arr(p.b)[1],king=arr(p.c)[0];
  showBoard(g.fen(),{orient:first,last,movable:step<2&&!wait,shapes:help});
  const head=`<div class="t-title"><h1>Fork kuda · ${k+1}/${list.length}</h1><p class="meta">Kau ${sideName(first)} · ${correct} bersih</p></div>`;
  const title=step===2?'Berjaya ambil buah':wait?'Dua sasaran!':step?'Sekarang ambil buah':'Cari check dengan kuda';
  const tip=step===2?`Kuda di ${sq} serang raja di ${king} dan buah di ${target}. Raja terpaksa lari. ${miss?'Ulang tanpa bantuan nanti.':'Bersih!' }`:wait?'Tengok dua arah serangan.':step?'Gerakkan kuda yang sama. Mana sasaran kedua?':'Semak ancaman lawan. Bayangkan kuda kau di petak yang menyerang raja dan queen atau rook. Boleh lawan makan kuda itu?';
  const side=say(step===2?'ok':'',title,[msg,tip].filter(Boolean))+'<p class="hint">Puzzle Lichess · CC0 · '+p.id+' · Setiap posisi siap dikira dalam had puzzle harian.</p>';
  const bar=step===2?`<button class="btn primary grow" data-act="forkNext">${k===list.length-1?'Lihat hasil':'Seterusnya'} →</button>`:wait?'Raja bergerak…':'<button class="btn" data-act="forkHint">Tunjuk langkah</button><a class="btn" href="#fokus">Coach</a>';
  return {...base,head,side,bar};
 }
};
