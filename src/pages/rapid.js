import {starts} from '../core/position.js';
import {activeLink} from '../core/cloud.js';
import {isPro,lockTag} from '../core/pro.js';
import {store,save} from '../core/store.js';
import {dateKey} from '../core/focus.js';
import {planFor} from '../core/rapid.js';
import {esc} from '../core/util.js';
import {render,navigate} from '../core/app.js';
import {catById} from '../core/data.js';
// Pelan Rapid ialah ciri Pro (kunci dalam core/pro.js). Tanpa Pro, pelan yang tersimpan tak aktif tapi tak dipadam.
export const currentPlan=()=>isPro()?planFor(store,activeLink()):null;
// Kad di Coach untuk yang belum ada pelan aktif: bawa ke page aktifkan (atau page kunci kalau bukan Pro).
export function planPromo(){
 if(currentPlan())return '';
 return `<a class="daily-link" href="#pelan-rapid"><b>Pelan Rapid 1200 →${lockTag(!isPro())}</b><small>Lima tugas harian, peraturan harian dan laporan mingguan</small></a>`;
}
export function planCard(home=false){
 const p=currentPlan();
 if(!p)return '';
 const next=p.tasks.findIndex(([, ,x,n])=>x<n);
 const names=['Baca ancaman','Silap aku','Main semula kekalahan','Rapid 15+10','Catatan game'];
 const hints=['Cari 5 sasaran dengan betul. Ambil masa untuk semak balasan lawan.','Selesaikan satu posisi sendiri tanpa silap. Jika kosong, import game dan tunggu Stockfish.','Pilih posisi sebelum silap dan main satu langkah sendiri. Semak ancaman, kemudian cari buah paling pasif.','Pilih 15+10 dalam tetapan bot atau import game Chess.com 15+10 yang dah tamat.','Catat satu kesilapan dan langkah yang kau akan cuba lain kali.'];
 const action=(i,body,cls)=>i===4&&!home?`<button class="${cls}" data-act="rapidWrite">${body}</button>`:`<a class="${cls}" href="#${i===4?'fokus-catatan':p.tasks[i][0]}">${body}</a>`;
 const note=store.rapidPlan.noteDay===p.day;
 return `<section class="mc-panel daily"><div class="daily-meta"><span>RAPID 1200 · HARI ${p.index}</span><strong>${p.done}/5 selesai</strong></div>
 <div class="daily-track" aria-hidden="true">${p.tasks.map(([, ,x,n],i)=>`<i class="${x>=n?'ok':i===next?'now':''}"></i>`).join('')}</div>
 <h2>${next<0?'Latihan hari ini selesai':esc(names[next])}</h2>
 <p>${next<0?'Semak semula game kau atau sambung esok.':hints[next]}</p>
 ${next<0?'<a class="btn" href="#game">Semak game</a>':action(next,['Cari sasaran','Buka Silap aku','Pilih kekalahan','Buka papan','Tulis catatan'][next]+' →','btn primary')}
 ${home?'<a class="daily-more" href="#fokus">Pelan penuh & laporan →</a>':''}
 <div class="daily-list">${p.tasks.map(([, ,x,n],i)=>action(i,`<span>${x>=n?'✓':i+1}</span><b>${esc(names[i])}</b><small>${Math.min(x,n)}/${n}</small>`,'daily-row '+(x>=n?'ok':i===next?'now':''))).join('')}</div>
 ${home?'':`<details id="daily-note" ${next===4||location.hash==='#fokus-catatan'?'open':''}><summary>Catatan hari ini ${note?'· Disimpan':''}</summary>
 <label class="field">Apa yang kau terlepas? Apa langkah gantinya?<input id="rapid-note" maxlength="180" value="${esc(note?store.rapidPlan.note:'')}" placeholder="Contoh: Semak queen sebelum tolak pawn"></label>
 <button class="btn" data-act="rapidNote">Simpan catatan</button></details>
 <details><summary>Latih selepas opening · ${esc(catById[p.cat].short)}</summary>
 <p><b>Selepas opening</b> · Apa ancaman lawan? Buah mana paling pasif? Pilih dua langkah dan bayangkan balasan terkuat untuk setiap satu.</p>
 <p>${p.cat==='rep-italian'?'Italian · Jika d4 selamat, cabar pusat. Bila pusat tertutup, cari petak aktif untuk kuda dan semak serangan di sayap.':p.cat==='rep-caro'?'Caro-Kann · Tekan pusat putih dengan …c5 jika selamat. Aktifkan bishop dan lindungi raja.':'QGD · Lengkapkan perkembangan, castle dan sediakan …c5 untuk mencabar d4.'}</p>
 <p>Latihan tambahan tanpa jam. Pilih posisi, semak ancaman lawan dan cuba tiga langkah tanpa Hint. Ini akan mula game bot baru menggantikan game bot semasa.</p>
 <div class="mc-links">${starts[p.cat].map((line,i)=>`<button class="btn" data-act="rpStart" data-i="${i}">${i+1} · ${['Asas','Variasi','Cabaran'][i]} · ${line.split(' ').at(-1)} →</button>`).join('')}</div></details>
 <details><summary>Jadual & tetapan · @${esc(activeLink().user)}</summary><p>Italian, Caro-Kann, Italian, QGD, Caro-Kann, Italian, Caro-Kann. Kitaran berulang setiap tujuh hari.</p>
 <button class="btn" data-act="rapidStop">Kembali ke misi biasa</button></details>`}
 </section>`;
}
export const rapidActions={
 rpStart(t){const p=currentPlan(),line=starts[p?.cat]?.[+t.dataset.i];if(line)navigate('main',{prefix:line.split(' '),user:catById[p.cat].hero,practice:true});},
 rapidWrite(){const d=document.querySelector('#daily-note');if(d){d.open=true;d.querySelector('input').focus();}},
 rapidStart(){const p=activeLink();if(!p)return;store.rapidPlan={kid:p.kid,owner:p.owner,start:dateKey()};save();navigate('fokus');},
 rapidStop(){if(currentPlan()){delete store.rapidPlan;save();render();}},
 rapidNote(){const p=currentPlan(),v=document.querySelector('#rapid-note')?.value.trim();if(p&&v){store.rapidPlan.note=v.slice(0,180);store.rapidPlan.noteDay=p.day;save();render();}}
};
export const setup={id:'rapidplan',tab:'utama',board:false,match:h=>h==='pelan-rapid'?'':null,actions:rapidActions,
 render(){const p=activeLink();return `<section class="page mc-plan"><div class="mc-panel"><h1>Pelan Rapid 1200</h1>
 <p>Baca ancaman, baiki silap sendiri dan main semula kekalahan. Hanya profil yang dipilih akan berubah.</p>
 ${!p?'<a class="btn" href="#akaun">Log masuk dan pilih profil dahulu</a>':currentPlan()?'<a class="btn" href="#fokus">Buka pelan aktif</a>':`<button class="btn primary" data-act="rapidStart">Aktifkan untuk @${esc(p.user)}</button>`}
 <a class="btn" href="#fokus">Kembali</a></div></section>`;}};
