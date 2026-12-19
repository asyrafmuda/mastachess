import {TARGET,TNAME} from '../core/data.js';
import { store, save, dueLines, localTraining } from '../core/store.js';
import { session, kidsCache } from '../core/cloud.js';
import { navigate, render } from '../core/app.js';
import { esc } from '../core/util.js';
import { catById } from '../core/data.js';
import { lvLines, lineStar, courseStars, courseLevel, LV, lvStars } from '../core/course.js';
import { openLesson, phaseFor } from './lesson.js';
import { isPro, catLocked, lockTag } from '../core/pro.js';
import { summary,dateKey } from '../core/focus.js';
import { weekly, diagnose, remaining } from '../core/training.js';

const cats=['rep-italian','rep-caro','rep-qgd','rep-alapin','rep-sic'].filter(id=>catById[id]?.levels);
import {currentPlan} from './rapid.js';
const selected=()=>{
  const p=currentPlan();
  if(p)return p.cat;
  return cats.includes(store.focusOpening)?store.focusOpening:cats[0];
};
function mastery(){
  const cat=selected(), lines=[1,2,3].flatMap(n=>lvLines(cat,n));
  const due=dueLines(lines).sort((a,b)=>store.prog[a.id].due.localeCompare(store.prog[b.id].due));
  const level=courseLevel(cat);
  const next=due[0] || (level<=3 && lvLines(cat,level).sort((a,b)=>lineStar(a)-lineStar(b))[0]);
  return {cat,lines,due,level,next};
}
export function repertoire(){
  const {cat,lines,due,level,next}=mastery();
  return `<section class="mc-panel"><small>OPENING MASTERY</small><h2>${esc(catById[cat].short)} · ${courseStars(cat)}/15 ★</h2>
  <div class="mc-links">${(currentPlan()?[]:cats).map(id=>`<button class="btn" data-act="mcPick" data-id="${id}" aria-pressed="${cat===id}">${esc(catById[id].short)}${lockTag(catLocked(id))}</button>`).join('')}</div>
  <p>${lines.filter(l=>lineStar(l)===3).length}/${lines.length} variasi hafal · ${due.length} perlu ulang</p>
  ${LV.map(l=>`<div class="mc-line"><span>${l.name}</span><progress max="3" value="${lvStars(cat,l.n)}"></progress><b>${lvStars(cat,l.n)}/3</b></div>`).join('')}
  <p>${due.length?'Ulang hari ini':'Seterusnya'} · ${esc(next?next.name:LV[level-1].name)}</p>
  <div class="mc-links"><button class="btn primary" data-act="mcLearn">Sambung latihan →</button><a href="#op-${cat}" class="btn">Semua tahap</a></div>
  <details><summary>Lihat setiap variasi</summary>${lines.map(l=>`<p><a href="#l-${esc(l.id)}">${esc(l.name)}</a> · ${lineStar(l)}/3 ★ ${store.prog[l.id]?.due?' · '+esc(store.prog[l.id].due):''}</p>`).join('')}</details></section>`;
}
const report=r=>r.count?`${r.active}/7 hari · ${r.correct}/${r.count} tepat (${Math.round(100*r.correct/r.count)}%) · ${(r.seconds/r.count).toFixed(1)}s purata`:'Belum ada latihan';
export function progress(){
  const days=store.focusTraining?.days, uid=session()?.uid;
  const family=uid?(kidsCache()||[]).map(k=>{
    const d=localTraining(uid,k.id);
    return `<p><b>${esc(k.summary?.name||k.username)}</b><br>${d?report(weekly(d)):'Tiada rekod Coach pada peranti ini'}</p>`;
  }).join(''):'';
  return `<section class="mc-panel"><h2>Laporan latihan ancaman</h2><p>7 hari terkini<br><b>${report(weekly(days))}</b></p><p>7 hari sebelumnya<br>${report(weekly(days,7))}</p><small>Termasuk ulangan dan latihan tanpa jam.</small>
  ${family?`<h2>Pemain keluarga</h2>${family}<small>7 hari terkini daripada profil akaun ini yang disimpan pada peranti ini.</small>`:''}</section>`;
}
import {findings,review} from '../core/review.js';
function games(){
 const rapid=currentPlan()&&review(store.games).losses;
 return rapid?.length?rapid:summary(store.games).losses;
}
function selectedGame(){
  const all=games();
  return all.find(g=>g.id===store.focusLoss)||all[0];
}
const opp=g=>esc(g.user==='w'?g.black:g.white);
const num=(i)=>Math.floor(i/2)+1+(i%2?'...':'.');
const replayButton=(g,i,title)=>`<button class="btn" data-act="mcPosition" data-id="${i}">${title}${remaining(g,i)?' · jam asal':''}</button>`;
export function replayPanel(){
  const g=selectedGame();
  if(!g)return '';
  const all=games(),counts=new Map();
  for(const x of all)for(const p of findings(x))counts.set(p.issue,(counts.get(p.issue)||0)+1);
  const rows=findings(g),moves=g.moves.split(' '),first=g.user==='w'?0:1;
  const i=rows.find(p=>p.grade==="X"||p.issue.startsWith("Buah"))?.i??Math.min(28+first,moves.length-1-((moves.length-1-first)%2));
  return `<section class="mc-panel"><small>BEDAH ${all.length} KEKALAHAN · ${currentPlan()&&review(store.games).losses.length?"RAPID RATED":"SEMUA KAWALAN MASA"}</small><h2>Main semula</h2>
    ${[...counts].sort((a,b)=>b[1]-a[1]).map(([label,n])=>`<p>${label} · <b>${n} kali</b></p>`).join('')}
    <small>Petunjuk untuk semakan. Pengorbanan terancang juga boleh muncul. Masa panjang bermaksud sekurang-kurangnya 10 saat dan 8% masa mula.</small>
    <div class="mc-links">${all.map((x,j)=>`<button class="btn" data-act="mcLoss" data-id="${j}" aria-pressed="${x===g}">${j+1} · ${opp(x)}</button>`).join('')}</div>
    <h2>vs ${opp(g)} · ${esc(g.tc||'')}</h2>
    <p>${g.clocks?'Bot ikut baki masa kedua-dua pemain. Jam bermula terus.':'Tiada jam asal. Bot guna tetapan biasa. Import semula game Chess.com untuk cuba ambil rekod jam.'}</p>
    <div class="mc-links">${i>=first?replayButton(g,i,'Dari '+num(i)):''}<a class="btn" href="#g-${esc(g.id)}">Analisis penuh${lockTag(!isPro())}</a></div>
    <details><summary>Pilih langkah lain</summary><div class="mc-links">${moves.map((san,j)=>j%2===first?replayButton(g,j,num(j)+' '+esc(san)):'').join('')}</div></details>
    ${rows.map(p=>`<div class="mc-event"><b>${p.issue}</b><p>${num(p.i)} ${esc(p.move)} ${esc(p.reply)} ${p.seconds?' · '+p.seconds.toFixed(1)+'s':''}</p>${replayButton(g,p.i,'Cuba langkah lain')}</div>`).join('')||'<p>Tiada corak jelas. Buka analisis penuh untuk semak dengan enjin.</p>'}
  </section>`;
}
export function missions(){
 const d=store.days[dateKey()]||{};
 const keys=Object.keys(TARGET);
 const done=keys.filter(k=>d[k]>=TARGET[k]).length;
 return `<section class="mc-panel"><h2>Target hari ni · ${done}/${keys.length} siap</h2>
 ${keys.map(k=>`<button class="mc-task daily-btn" data-act="go" data-k="${k}"><span>${TNAME[k]}</span><b>${d[k]||0}/${TARGET[k]} →</b></button>`).join('')}</section>`;
}
export const trainingActions={
  mcPick(t){if(!currentPlan()&&cats.includes(t.dataset.id)){store.focusOpening=t.dataset.id;save();render();}},
  mcLearn(){const {next,cat}=mastery();if(!next||catLocked(cat))navigate('op-'+cat);else openLesson(next.id,phaseFor(next));},
  mcLoss(t){const g=games()[+t.dataset.id];if(g){store.focusLoss=g.id;save();render();}},
  mcPosition(t){
    const g=selectedGame(),i=+t.dataset.id;
    if(!g||!Number.isInteger(i)||i<0||i%2!==(g.user==='w'?0:1))return;
    const moves=g.moves.split(' ');
    if(i<moves.length)navigate('main',{prefix:moves.slice(0,i),user:g.user,fromLoss:true,replayClock:remaining(g,i)});
  }
};
