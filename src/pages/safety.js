import {cards} from '../core/safety.js';
import {ratedRapid,imported} from '../core/review.js';
import {store,save} from '../core/store.js';
import {dateKey} from '../core/focus.js';
import {showBoard,B} from '../core/board.js';
import {render} from '../core/app.js';
import {esc,START} from '../core/util.js';
let deck,i,picking,answer,score;
function finish(square){
 if(answer||!deck[i])return;
 const {hits}=deck[i];
 const ok=square?hits.has(square):!hits.size;
 if(ok)score++;
 const day=(store.safetyPractice||={days:{}}).days[dateKey()]||={seen:0,ok:0};
 day.seen++;if(ok)day.ok++;save();
 answer=(ok?'Betul. ':'Cuba semak lagi. ')+(hits.size?[...hits].map(([s,m])=>s+' boleh dimakan dengan '+m).join(' · '):'Tiada buah besar yang rugi ikut semakan ini.');
 render();
}
export const safety={
 id:'selamat',tab:'puzzle',board:true,match:h=>h==='selamat'?'':null,
 enter(){
  const rapid=store.games.filter(ratedRapid);
  deck=cards(rapid.length?rapid:store.games.filter(imported));
  i=score=0;picking=false;answer=null;B.mover=null;B.onSelect=s=>{B.cg?.selectSquare(null);if(s&&picking)finish(s);};
 },
 leave(){B.onSelect=null;},
 actions:{
  safeYes(){finish(null);},
  safeNo(){picking=true;render();},
  safeNext(){if(answer){i++;answer=null;picking=false;render();}}
 },
 render(){
  const q=deck[i],m=q?.m,today=store.safetyPractice?.days?.[dateKey()]||{seen:0,ok:0};
  showBoard(m?.after||START,{orient:m?.color||'w',movable:false,last:m?[m.from,m.to]:undefined,custom:new Map(answer?[...q.hits.keys()].map(s=>[s,'scan-bad']):[])});
  const head='<div class="t-title"><h1>Selamat ke tak?</h1></div>';
  const side=q?'<section class="mc-panel"><b>'+ (i+1)+' / '+deck.length+' · Kau baru main '+esc(m.san)+'</b><p>Boleh lawan makan buah bernilai 3 ke atas dan untung sekurang-kurangnya 2 mata selepas semua tukar di petak itu? Tolak nilai buah yang baru kau makan. Buah yang dijaga pun boleh rugi jika penyerangnya lebih murah.</p><strong>'+esc(answer||(picking?'Tekan buah kau yang boleh hilang.':'Selamat daripada risiko ini?'))+'</strong></section>':'<p>'+(deck.length?score+' / '+deck.length+' tepat. Hari ini '+today.ok+' / '+today.seen+' tepat.':'Import game dahulu.')+'</p>';
  const bar=!q?'<a class="btn" href="#fokus">Coach</a>':answer?'<button class="btn primary grow" data-act="safeNext">Seterusnya →</button>':'<button class="btn grow" data-act="safeYes">Selamat</button><button class="btn grow" data-act="safeNo">Tak selamat</button>';
  return {head,side,bar,title:'Selamat ke tak?',back:'#fokus'};
 }
};
