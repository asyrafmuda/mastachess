import {italianCard} from "./italian.js";
import {currentPlan,planCard,planPromo,rapidActions} from './rapid.js';
import { store, save, dueMine } from '../core/store.js';
import { B, showBoard } from '../core/board.js';
import { navigate, render } from '../core/app.js';
import { sideName, esc } from '../core/util.js';
import { say } from '../core/ui.js';
import { deck, record } from '../core/focus.js';
import { trainingActions, missions, progress, repertoire, replayPanel } from './training.js';
import { isPro, lockTag } from '../core/pro.js';

const log = () => store.focusTraining ||= {days:{},cards:{}};
import {review as report,overview,rules,week} from '../core/review.js';
const stats=()=> (currentPlan()?report:overview)(store.games);
function discipline(){
 const values=rules(store.games);
 return '<details class="mc-panel"><summary>Peraturan · hari ini</summary><p>Semua import mengikut waktu tamat tempatan. Sasaran latihan.</p>'+['Game (maksimum 2)','Tamat 00:00–05:59','Sambung selepas 2 kalah berturut','3+0 atau bullet'].map((label,i)=>'<p '+(values[i]>(i?0:2)?'style="color:#c03434;font-weight:bold"':'')+'>'+label+' · '+values[i]+'</p>').join('')+'</details>';
}
function resultsWeek(offset){
 const w=week(store.games,offset);
 return '<h3>'+(offset?'7 hari sebelumnya':'7 hari terkini')+' · Rapid rated ('+w.count+')</h3>'+
 (w.count?'<p>Blunder/game · '+w.rate+' ('+w.graded+'/'+w.count+' dianalisis) · Buah dimakan tanpa balasan terus · '+w.hung+'</p><p>Purata baki saat, kau / lawan · semua Rapid</p>'+w.clocks.map(x=>'<p>Langkah '+x.n+' · '+(x.count?x.avg.join(' / ')+' ('+x.count+' game)':'tiada jam')+'</p>').join(''):'<p>Tiada game dalam import.</p>');
}
const tips={
 'Buah dimakan tanpa balasan terus':'Sebelum gerak, cuba balasan lawan yang makan queen, rook, bishop atau kuda. Boleh ambil balik?',
 'Pertukaran kurang nilai':'Kira nilai semua buah yang bertukar sebelum makan.',
 'Mate satu langkah':'Cari semua check lawan dan petak lari raja.',
 'Masa panjang':'Semak jam pada langkah 10, 20 dan 30.',
 'Blunder':'Ulang posisi sebelum blunder dalam Silap aku.',
 'Kesilapan':'Main semula langkah yang hilang kelebihan.'
};
const advice = {
  'Urus masa':'Cuba Rapid 15+10. Semak jam selepas langkah 10, 20 dan 30. Simpan masa untuk posisi yang rumit.',
  'Jaga raja':'Sebelum menyerang, cari semua check lawan dan petak lari raja kau.',
  'Baca ancaman':'Lepas lawan bergerak, ikut laluan buah itu. Apa yang dia serang sekarang?'
};
export function focusCard(){
  return '<a class="daily-link" href="#fokus"><b>Coach · Semak prestasi →</b><small>Analisis game dan latihan tambahan</small></a>';
}
export const coachPage={
  id:'fokus',tab:'utama',board:false,match:h=>h==='fokus'?'':h==='fokus-ulang'?'ulang':h==='fokus-catatan'?'note':null,
  enter(param){if(param==='ulang')requestAnimationFrame(()=>document.querySelector('#ulang')?.scrollIntoView());if(param==='note')requestAnimationFrame(()=>document.getElementById('rapid-note')?.focus());},
  actions:{...trainingActions,...rapidActions},
  render(){
    const {recent,losses,mate,time,focus,top}=stats(), due=dueMine().length;
    const personal=currentPlan();
    const review=losses.find(g=>!g.an)||losses[0];
    return `<section class="page mc-plan"><a href="#utama">← Utama</a>${planCard()}${planPromo()}${italianCard()}
      ${currentPlan()?'':missions()}
      <section class="mc-panel"><small>ANALISIS GAME</small><h2>${top?top[0]+' · '+top[1]+' kali':personal?'Semak ancaman':recent.length?focus:'Kenali corak permainan'}</h2>
      <p>${personal?'Rapid rated · ':''}${recent.length?`${recent.length} game terkini · ${losses.length} kalah · ${time} habis masa · ${mate} kena mate`:'Import semula untuk dapatkan status rated dan jenis masa.'}</p>
      ${recent.length?`<p>${top?tips[top[0]]:advice[personal?'Baca ancaman':focus]}</p>`:''}
      ${personal?'<p>Corak dalam kekalahan · '+losses.filter(g=>g.an).length+'/'+losses.length+' dianalisis Stockfish. Kiraan tangkapan tidak menilai pampasan jangka panjang.</p>':''}
      <div class="mc-links"><a class="btn" href="#semak">Semak bahaya</a><a class="btn" href="#puzzle-silap">Silap aku${lockTag(!isPro())}</a><a class="btn" href="#selamat">Selamat ke tak?</a><a class="btn" href="#game">Game aku</a>${review?`<a class="btn" href="#g-${esc(review.id)}">Review kekalahan${lockTag(!isPro())}</a>`:''}</div></section>
      <details class="mc-panel"><summary>Latihan tambahan</summary><div class="mc-links"><a class="btn" href="#ancaman">Cari sasaran</a><a class="btn" href="#ancaman-masa">Cabar masa · 15s</a><a class="btn" href="#semak">Semak bahaya</a><a class="btn" href="#puzzle-silap">Silap aku ${due || ''}${lockTag(!isPro())}</a></div></details>
      <details id="ulang" class="mc-panel" ${location.hash==="#fokus-ulang"?"open":""}><summary>Main semula kekalahan</summary>${replayPanel()||'<a class="btn" href="#game">Import game</a>'}</details>
      <details class="mc-panel"><summary>Kemajuan opening</summary>${repertoire()}</details>
      ${personal?discipline():""}<details class="mc-panel"><summary>Laporan mingguan</summary>${personal?resultsWeek(0)+resultsWeek(1)+'<small>Blunder ikut gred Masta: langkah yang jatuhkan peluang menang 20% atau lebih. Kiraan termasuk game menang dan seri yang sudah dianalisis.</small>':""}${progress()}</details></section>`;
  }
};

let list,index,answer,start,timed,results,finished,ticker;
function tick(){
  const node=document.getElementById('mc-clock');
  if(node)node.textContent=Math.max(0,15-Math.floor((performance.now()-start)/1000))+'s';
}
function begin(){
  clearInterval(ticker);
  start=performance.now();answer=null;
  if(timed)ticker=setInterval(tick,250);
}
function reset(cards){
  list=cards;index=0;results=[];finished=false;begin();
}
function pick(sq){
  B.cg?.selectSquare(null);
  if(answer||finished||!sq)return;
  clearInterval(ticker);
  const q=list[index], seconds=(performance.now()-start)/1000;
  answer={sq,ok:q.targets.includes(sq),seconds};
  results.push(answer);
  record(log(),q.id,answer.ok,seconds);save();render();
}
export const threatPage={
  id:'ancaman',tab:'puzzle',board:true,
  match:h=>h==='ancaman'||h==='ancaman-masa'?h:null,
  enter(h){timed=h==='ancaman-masa'; B.mover=null;B.onSelect=pick;reset(deck(stats().recent,log().cards));},
  leave(){clearInterval(ticker);B.onSelect=null;},
  actions:{
    focusNext(){if(!answer||finished)return;if(index+1===list.length)finished=true;else{index++;begin();}render();},
    focusAgain(){reset(deck(stats().recent,log().cards));render();},
    focusRetry(){const missed=list.filter((q,i)=>!results[i].ok);if(missed.length){reset(missed);render();}},
    focusBot(){const q=list[index];navigate('main',{prefix:q.prefix,user:q.fen.split(' ')[1]});}
  },
  render(){
    const q=list[index], me=q.fen.split(' ')[1], m=q.move, n=results.filter(x=>x.ok).length;
    const custom=new Map(), shapes=[];
    if(answer){
      if(!answer.ok)custom.set(answer.sq,'scan-bad');
      for(const dest of q.targets){custom.set(dest,'scan-ok');shapes.push({orig:m.to,dest,brush:'red'});}
    }
    showBoard(q.fen,{orient:me,last:[m.from,m.to],movable:false,custom,shapes});
    const head=`<div class="t-title"><h1>${finished?'Hasil latihan':'Cari sasaran'}</h1><p class="meta"><span>${index+1}/${list.length}</span><span>${q.personal?'Game kau':'Contoh'}</span><span>Lawan · ${esc(m.san)}</span>${timed&&!answer?'<span id="mc-clock">15s</span>':''}</p></div>`;
    let side,bar;
    if(finished){
      side=say('ok',n+' daripada '+list.length+' tepat',[
        'Purata '+(results.reduce((a,r)=>a+r.seconds,0)/list.length).toFixed(1)+'s setiap posisi.',
        timed?results.filter(r=>r.ok&&r.seconds<=15).length+' tepat dalam 15 saat.':'Dalam game nanti, semak sasaran lawan sebelum gerak.'
      ])+'<a class="btn" href="#fokus">Lihat kemajuan</a>';
      bar=(n<list.length?'<button class="btn primary grow" data-act="focusRetry">Ulang yang salah</button>':'')+'<button class="btn grow" data-act="focusAgain">Set baru</button>';
    }else if(answer){
      side=say(answer.ok?'ok':'no',answer.ok?'Tepat!':'Semak anak panah',[
        'Buah di '+m.to+' menyerang '+q.targets.join(' dan ')+'. Serangan ini mungkin masih boleh ditangkis.',
        ...(q.personal ? ['Dalam game kau main '+esc(q.played)+(q.reply?', lawan balas '+esc(q.reply):'')+'. Cuba pilihan lain dengan bot.'] : []),
        answer.seconds.toFixed(1)+'s'+(timed&&answer.seconds>15?' · Melebihi sasaran 15s':'')
      ]);
      bar=`<button class="btn" data-act="focusBot">Lawan bot</button><button class="btn primary grow" data-act="focusNext">${index+1===list.length?'Lihat hasil':'Seterusnya'} →</button>`;
    }else{
      side=say('', 'Kau '+sideName(me)+'. Buah di '+m.to+' serang apa?',[
        'Tekan buah kau yang paling bernilai dalam serangan itu, walaupun dilindungi. Kalau sama nilai, pilih satu.',
        'Queen 9 · rook 5 · bishop dan knight 3'+(timed?' · Cuba dalam 15s. Teruskan walaupun terlambat.':'')
      ]);
      bar=`<b>Tekan sasaran buah di ${m.to}</b>`;
    }
    return {head,side,bar,title:'Baca ancaman',back:'#fokus'};
  }
};
