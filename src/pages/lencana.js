// Page Streak dan lencana (#lencana), dan kad streak untuk Utama.
import { esc } from '../core/util.js';
import { store } from '../core/store.js';
import { icon } from '../core/ui.js';
import { streakView, takeNews, sk } from '../core/reward.js';
import { addDays, weekStart, CONFIG } from '../core/streak.js';
import { BADGES, CATS } from '../core/badges.js';

const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][m - 1]} ${y}`; };
const frzIcons = (n) => Array.from({ length: CONFIG.freezeMax }, (_, i) => `<span class="frz ${i < n ? 'on' : ''}" title="Freeze">${icon('f-ice')}</span>`).join('');

// Berita yang belum ditunjuk (freeze dipakai, streak putus). Ditunjuk sekali je dalam kad Utama.
let NEWS = null;
function newsLine(v) {
  if (NEWS === null) NEWS = takeNews();
  const f = NEWS.filter((x) => x.t === 'freeze').length;
  const b = NEWS.find((x) => x.t === 'broken');
  // Boleh dipulihkan hari ni: kotak pemulihan dah cukup, tak perlu berita putus.
  if (b && !(v && v.repair)) return `<p class="sk-news">Streak ${b.n} hari terputus sebab ${fmt(b.d)} takde latihan.</p>`;
  if (f) return `<p class="sk-news">${icon('f-ice')}<span>${f === 1 ? 'Freeze selamatkan streak kau semalam.' : `${f} freeze selamatkan streak kau.`}</span></p>`;
  return '';
}

// Kad streak untuk Utama. Misi harian, freeze, tawaran pemulihan dan XP minggu.
export function streakCard() {
  const v = streakView();
  const got = Object.keys(store.badges || {}).length;
  const need = v.done ? '' : v.repair ? '' : v.cur ? 'Siapkan 1 aktiviti hari ni untuk sambung streak.' : 'Siapkan 1 aktiviti untuk mula streak.';
  const repair = v.repair ? `<div class="sk-repair">${icon('f-fire')}<span><b>Pulihkan streak ${v.repair.before} hari</b><small>Semalam terlepas. Siapkan ${v.repair.need} aktiviti hari ni (${Math.min(v.repair.have, v.repair.need)}/${v.repair.need}) dan streak kau sambung balik.</small></span></div>` : '';
  const pzLeft = CONFIG.puzzlesPerUnit - (v.puzzles % CONFIG.puzzlesPerUnit);
  return `<section class="panel sk-card ${v.done ? 'done' : ''}">
    <div class="sk-top">
      <span class="sk-flame ${v.cur ? 'on' : ''}">${icon('f-fire')}<b>${v.cur}</b></span>
      <span class="sk-t"><b>${v.cur ? `Streak ${v.cur} hari` : 'Belum ada streak'}</b><small>${v.done ? 'Streak hari ini dijaga.' : esc(need)}</small></span>
      <span class="sk-frz" aria-label="${v.frz} freeze">${frzIcons(v.frz)}</span>
    </div>
    ${newsLine(v)}
    ${repair}
    ${v.done ? '' : `<p class="sk-how">Aktiviti streak = 1 line drill, 1 pelajaran asas, 1 endgame, 1 game lawan bot, atau ${CONFIG.puzzlesPerUnit} puzzle baru betul${v.puzzles % CONFIG.puzzlesPerUnit ? ` (tinggal ${pzLeft} lagi)` : ''}.</p>`}
    <div class="sk-foot"><a href="#lencana">${icon('f-medal')}<span>${got}/${BADGES.length} lencana</span></a><a href="#kawan">${icon('f-chart')}<span>${v.week} XP minggu ni</span></a></div>
  </section>`;
}

// Kalendar 5 minggu (Isnin hingga Ahad), hari ni di minggu bawah.
function calendar(v) {
  const s = sk();
  const start = addDays(weekStart(v.date), -28);
  const NM = { a: 'Aktif', f: 'Freeze', p: 'Cuti', r: 'Dipulihkan' };
  let cells = '';
  for (let i = 0; i < 35; i++) {
    const d = addDays(start, i), st = s.days[d] || '', fut = d > v.date;
    cells += `<span class="cal-d ${st ? 'st-' + st : ''} ${d === v.date ? 'today' : ''} ${fut ? 'fut' : ''}" title="${fmt(d)}${st ? ': ' + NM[st] : ''}">${+d.slice(8)}</span>`;
  }
  return `<div class="cal"><div class="cal-h">${['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">${cells}</div>
    <p class="cal-k"><span class="cal-d st-a"></span>Aktif <span class="cal-d st-f"></span>Freeze <span class="cal-d st-r"></span>Dipulihkan <span class="cal-d st-p"></span>Cuti</p></div>`;
}

export default {
  id: 'lencana', tab: 'utama', board: false,
  match: (h) => (h === 'lencana' ? '' : null),
  render() {
    const v = streakView();
    const got = store.badges || {};
    const groups = CATS.map((c) => {
      const list = BADGES.filter((b) => b.cat === c).map((b) => {
        const d = got[b.id];
        return `<li class="bdg ${d ? 'got' : ''}"><span class="bdg-ic">${icon(d ? 'f-medal' : 'lock')}</span><span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${d ? `<em>${fmt(d)}</em>` : ''}</span></li>`;
      }).join('');
      return `<h2 class="sec">${esc(c)}</h2><ul class="bdg-list">${list}</ul>`;
    }).join('');
    return `<section class="page lencana">
      <header class="page-head"><h1>Streak dan lencana</h1><p>Main sikit setiap hari. Streak naik, lencana bertambah.</p></header>
      <div class="sk-grid">
        <section class="panel sk-stats">
          <div><b>${v.cur}</b><span>Streak sekarang</span></div>
          <div><b>${v.best}</b><span>Streak terbaik</span></div>
          <div><b>${v.frz}<i>/${CONFIG.freezeMax}</i></b><span>Freeze</span></div>
          <div><b>${Object.keys(got).length}<i>/${BADGES.length}</i></b><span>Lencana</span></div>
        </section>
        <section class="panel">${calendar(v)}</section>
      </div>
      <details class="panel sk-rules"><summary>Cara streak berfungsi</summary>
        <ul>
          <li>Siapkan 1 aktiviti sehari: 1 line drill, 1 pelajaran asas, 1 endgame lulus, 1 game lawan bot (16 ply ke atas), atau ${CONFIG.puzzlesPerUnit} puzzle baru yang betul tanpa silap.</li>
          <li>Hari ikut waktu Malaysia, bertukar pukul 12 tengah malam.</li>
          <li>Freeze selamatkan streak kalau kau terlepas sehari, dipakai sendiri. Simpan paling banyak ${CONFIG.freezeMax}. Dapat 1 setiap kali streak sampai ${CONFIG.freezeEvery}, ${CONFIG.freezeEvery * 2}, ${CONFIG.freezeEvery * 3} hari dan seterusnya.</li>
          <li>Terlepas sehari tanpa freeze? Esoknya siapkan ${CONFIG.repairUnits} aktiviti dan streak sambung balik. Boleh sekali dalam ${CONFIG.repairGapDays} hari.</li>
        </ul></details>
      ${groups}
    </section>`;
  },
};
