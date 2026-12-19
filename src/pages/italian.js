import {Chess} from 'chess.js';
import {lessons,personal,position} from '../core/italian.js';
import {B,showBoard,promoFor} from '../core/board.js';
import {render} from '../core/app.js';
import {store,save} from '../core/store.js';
import {analyze} from '../core/engine.js';
import {gradeMove} from '../core/games.js';
import {esc,uciMove} from '../core/util.js';
import {dateKey} from '../core/focus.js';

const titles=[...lessons.map(x=>x.title),'Ujian tanpa bantuan','Silap Italian aku'];
const log=()=>store.italianPractice||{};
const due=()=>titles.slice(0,8).findIndex((_,i)=>!log()[i]?.clean||log()[i].next<=dateKey());
const count=()=>titles.slice(0,8).filter((_,i)=>log()[i]?.clean).length;
export function italianCard(){
 const n=due();
 return `<a class="daily-link" href="#italian-plan"><b>Italian · Rancang middlegame →</b><small>${count()}/8 bersih · ${n<0?'Ulang posisi sendiri':titles[n]}</small></a>`;
}
const button=(a,label,n='',primary=false)=>`<button class="btn ${primary?'primary':''}" data-act="${a}" data-i="${n}">${label}</button>`;
let s;
function begin(i,repeat=false){
 const own=personal(store.games);
 const turn=log()[i]?.runs||0;
 const card=repeat?s.card:i===8?own[turn%own.length]:i===7?lessons[[2,3,5,6][turn%4]]:lessons[i];
 if(!card)return;
 const g=position(card.prefix);
 const choices=card.options?.slice()||[];
 for(let j=choices.length-1;j>0;j--){
  const k=Math.floor(Math.random()*(j+1));[choices[k],choices[j]]=[choices[j],choices[k]];
 }
 s={i,g,card,choices,phase:i<7?'ask':'play',steps:[],msg:'',last:g.history({verbose:true}).at(-1),miss:false};
}
function mark(){
 const book=store.italianPractice||={};
 const old=book[s.i]||{};
 const next=new Date();next.setDate(next.getDate()+(s.miss?0:old.clean?7:1));
 book[s.i]={runs:(old.runs||0)+1,clean:!s.miss,next:dateKey(next)};
 save();s.phase='done';
}
async function move(from,to){
 const t=s;
 if(t.phase!=='play'||t.busy)return;
 const fen=t.g.fen();t.busy=true;
 try{
  const promotion=await promoFor(fen,from,to);
  if(t!==s)return;
  const g=new Chess(fen),m=g.move({from,to,promotion});
  t.msg='Stockfish sedang menyemak…';render();
  const before=await analyze(fen);
  if(t!==s)return;
  const after=g.isGameOver()?null:await analyze(g.fen());
  if(t!==s)return;
  if(!before.best||(!g.isGameOver()&&!after?.best))throw Error();
  const best=uciMove(new Chess(fen),before.best);
  const score=after?-after.score:g.isCheckmate()?10000:0;
  const {gr}=gradeMove(before.score,score,'w',m.lan,before.best);
  const reply=after?uciMove(g,after.best):null;
  const label={B:'Kuat',G:'Baik',I:'Kurang tepat',M:'Silap',X:'Blunder'}[gr];
  if(!['B','G'].includes(gr))t.miss=true;
  const line=m.san+(reply?' → '+reply.san:'')+' · '+label+(m.san!==best.san?' · Pilihan enjin '+best.san:'');
  t.steps.push(line);
  t.g.move(m.san);if(reply)t.g.move(reply.san);
  t.last=reply||m;t.hint=null;t.msg='';
  if(t.steps.length===3||t.g.isGameOver()){
   if(t.g.isCheckmate()&&t.g.turn()==='w')t.miss=true;
   mark();
  }
 }catch{t.msg='Semakan gagal. Cuba semula atau muat semula halaman.';}
 finally{if(s===t){t.busy=false;render();}}
}
export const italian={
 id:'italianPlan',tab:'opening',board:true,match:h=>h==='italian-plan'?'':null,
 enter(){B.mover=move;B.onSelect=null;begin(due()<0?7:due());},
 leave(){s=null;B.mover=null;},
 actions:{
  itStart(t){begin(+t.dataset.i);render();},
  itRepeat(){begin(s.i,true);render();},
  itPick(t){
   if(s.phase!=='ask')return;
   const picked=s.choices[+t.dataset.i];
   if(picked!==s.card.good){s.miss=true;s.msg=s.card.retry;s.bad=picked;}
   else{s.msg='';s.phase='play';}
   render();
  },
  itHint(){
   if(s.i>=7||s.steps.length||s.busy)return;
   s.miss=true;s.hint=new Chess(s.g.fen()).move(s.card.example);render();
  }
 },
 render(){
  const {g,card,i,phase,steps,last,msg,hint,busy}=s;
  const done=phase==='done',ask=phase==='ask';
  const own=personal(store.games);
  showBoard(g.fen(),{orient:'w',movable:phase==='play'&&!busy,last:[last.from,last.to],shapes:hint?[{orig:hint.from,dest:hint.to,brush:'green'}]:[]});
  const head=`<div class="t-title"><h1>Italian · ${i+1}/9</h1><p class="meta">${ask?'Pilih rancangan':titles[i]} · ${count()}/8 bersih</p></div>`;
  let body=ask?`<h2>${card.question}</h2>${s.choices.map((x,k)=>button('itPick',(s.bad===x?'Cuba lagi · ':'')+x,k)).join('')}`:
   `<h2>${done?(s.miss?'Ulang untuk kukuhkan':'Sesi bersih'):busy?'Menyemak langkah':'Putih · Langkah '+(steps.length+1)+'/3'}</h2>`;
  if(!ask&&!steps.length&&!busy)body+='<p>'+(i<7?card.why:'Semak ancaman. Pilih dua calon dan kira balasan terkuat. Gerakkan buah putih.')+'</p>';
  if(hint)body+='<p>Contoh rancangan · '+hint.san+'</p>';
  if(msg)body+='<p role="status">'+esc(msg)+'</p>';
  if(steps.length)body+=steps.map(x=>'<p>'+esc(x)+'</p>').join('');
  if(i===8&&steps.length)body+='<p>Dalam game asal · '+esc(card.played+' '+(card.reply||''))+'</p>';
  if(steps.length&&!done)body+='<p>Apa yang berubah selepas balasan Hitam? Periksa check dan tangkapan sebelum gerak.</p>';
  if(done)body+='<p>'+(g.isCheckmate()?(g.turn()==='b'?'Checkmate untuk Putih.':'Hitam memberi mate.'):g.isDraw()?'Seri.':s.miss?'Cuba semula tanpa petunjuk.':'Ulang pada hari lain untuk uji ingatan.')+'</p>';
  const menu=titles.map((title,k)=>k===8&&!own.length?'<p>9 · Belum ada silap Italian sebagai Putih yang digred. <a href="#game">Import atau review game</a></p>':
   `<button class="daily-row ${k===i?'now':log()[k]?.clean?'ok':''}" data-act="itStart" data-i="${k}"><span>${log()[k]?.clean?'✓':k+1}</span><b>${title}</b><small>${k===8?own.length+' game':(log()[k]?.runs||0)+' sesi'}</small></button>`).join('');
  const side=`<section class="mc-plan it-course"><div class="mc-panel">${body}<small>Penilaian Stockfish ringkas. Bersih jika pilihan pertama betul, tanpa petunjuk dan semua langkah kuat atau baik.</small></div><details class="mc-panel" ${done?'open':''}><summary>Pilih latihan · 9 tahap</summary>${menu}</details><a href="#fokus">← Mod Fokus</a></section>`;
  const bar=done?button('itRepeat','Ulang')+button('itStart',i===8?'Posisi seterusnya':'Seterusnya',i===8?8:i===7&&!own.length?0:i+1,true):!ask&&i<7&&!steps.length&&!busy?button('itHint','Tunjuk contoh'):'<b>'+(ask?'Pilih jawapan dahulu':busy?'Tunggu balasan':'Giliran Putih')+'</b>';
  return {head,bar,side,title:'Italian Middlegame',back:'#fokus'};
 }
};
