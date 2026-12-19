import {Chess} from 'chess.js';
import {cards} from '../core/safety.js';
import {ratedRapid,imported} from '../core/review.js';
import {store,save} from '../core/store.js';
import {dateKey} from '../core/focus.js';
import {showBoard,B} from '../core/board.js';
import {render} from '../core/app.js';
import {icon,say} from '../core/ui.js';
import {esc,START,sideName} from '../core/util.js';
let deck,i,picking,answer,score;
function start(){
 const rapid=store.games.filter(ratedRapid);
 deck=cards(rapid.length?rapid:store.games.filter(imported));
 i=score=0;picking=false;answer=null;
}
function finish(square){
 if(answer||!deck[i])return;
 const {hits}=deck[i];
 const ok=square?hits.has(square):!hits.size;
 if(ok)score++;
 const day=(store.safetyPractice||={days:{}}).days[dateKey()]||={seen:0,ok:0};
 day.seen++;if(ok)day.ok++;save();
 answer={ok,text:hits.size?[...hits].map(([s,m])=>'Buah di '+s+' boleh dimakan dengan '+m+'.').join(' '):'Tiada buah kau yang rugi 2 mata atau lebih di sini.'};
 render();
}
export const safety={
 id:'selamat',tab:'puzzle',board:true,match:h=>h==='selamat'?'':null,
 enter(){
  start();
  B.mover=null;B.onSelect=s=>{B.cg?.selectSquare(null);if(s&&picking)finish(s);};
 },
 leave(){B.onSelect=null;},
 actions:{
  safeYes(){finish(null);},
  safeNo(){if(!answer&&deck[i]){picking=true;render();}},
  safeNext(){if(answer){i++;answer=null;picking=false;render();}},
  safeAgain(){start();render();}
 },
 render(){
  const q=deck[i],m=q?.m,today=store.safetyPractice?.days?.[dateKey()]||{seen:0,ok:0};
  // Lepas jawab: petak buah yang rugi jadi merah, dengan anak panah dari buah lawan yang makan.
  const shapes=[];
  if(answer&&q){
   const replies=new Chess(m.after).moves({verbose:true});
   for(const [square,san] of q.hits){
    const take=replies.find(x=>x.to===square&&x.san===san);
    if(take)shapes.push({orig:take.from,dest:square,brush:'red'});
   }
  }
  showBoard(m?.after||START,{orient:m?.color||'w',movable:false,last:m?[m.from,m.to]:undefined,custom:new Map(answer&&q?[...q.hits.keys()].map(s=>[s,'scan-miss']):[]),shapes});
  const head='<div class="t-title"><h1>Selamat ke tak?'+(q?' · '+(i+1)+'/'+deck.length:'')+'</h1>'+(q?'<p class="meta"><span>Kau '+sideName(m.color)+'</span><span>'+score+' tepat</span></p>':'')+'</div>';
  let side,bar;
  if(!deck.length){
   side=say('','Belum ada game',['Latihan ni guna posisi dari game kau sendiri. Import game chess.com atau Lichess dahulu.']);
   bar='<a class="btn primary grow" href="#game">Import game</a>';
  }else if(!q){
   side=say('ok',score+' daripada '+deck.length+' tepat',['Hari ini '+today.ok+' daripada '+today.seen+' tepat.','Dalam game nanti, tanya soalan yang sama sebelum lepaskan buah.']);
   bar='<a class="btn grow" href="#fokus">Coach</a><button class="btn primary grow" data-act="safeAgain">Set baru'+icon('next')+'</button>';
  }else if(answer){
   side=say(answer.ok?'ok':'no',answer.ok?'Betul':'Belum tepat',[esc(answer.text)]);
   bar='<button class="btn primary grow" data-act="safeNext">'+(i===deck.length-1?'Lihat hasil':'Seterusnya')+icon('next')+'</button>';
  }else{
   side=say('','Kau baru main '+esc(m.san),['Lepas langkah ni, boleh lawan makan buah kau dan untung 2 mata atau lebih?',
    picking?'<b class="your-move">Tekan buah kau yang boleh hilang.</b>':'Buah yang dijaga pun boleh rugi kalau penyerangnya lebih murah.','<small>Queen 9 · rook 5 · bishop dan knight 3 · pawn 1</small>']);
   bar='<button class="btn grow" data-act="safeYes">'+icon('tick')+'Selamat</button><button class="btn grow" data-act="safeNo" aria-pressed="'+picking+'">'+icon('cross')+'Tak selamat</button>';
  }
  return {head,side,bar,title:'Selamat ke tak?',back:'#fokus'};
 }
};
