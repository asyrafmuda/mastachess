// Stage puzzle (#puzzle-stage): tema ikut kumpulan. Satu tema (#ps-<tema>): 10 level, setiap satu 10 puzzle.
// Level dibuka satu-satu: lulus level sebelum (sekurang-kurangnya 1 bintang) untuk buka yang seterusnya.
import { esc } from '../core/util.js';
import { STAGES, stageByTheme, PZD, loadPZ } from '../core/pz.js';
import { S, render } from '../core/app.js';
import { store } from '../core/store.js';
import { icon, meter } from '../core/ui.js';
import { ptabs, psGet, psUnlocked } from './puzzle.js';
import { stageLocked, lockTag } from '../core/pro.js';

const starsOf = (th) => Object.values(psGet(th)).reduce((a, b) => a + b, 0);
const passedOf = (th) => Object.values(psGet(th)).filter((x) => x >= 1).length;
const starRow = (n) => `<span class="stars3 sm">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">${icon('f-star')}</span>`).join('')}</span>`;

function list() {
  const all = STAGES.flatMap((s) => s.stages);
  const total = all.length * 30, got = all.reduce((a, st) => a + starsOf(st.theme), 0);
  return `<section class="page">
    <header class="page-head"><h1>Puzzle</h1><p class="kpi"><b>${got}</b><span>dari ${total} bintang</span></p></header>
    ${ptabs('stage')}
    <p class="blurb">Setiap tema ada 10 level, dari senang ke susah. Satu level ada 10 puzzle dari game sebenar. Lulus satu level untuk buka level seterusnya.</p>
    ${STAGES.map((sec) => `<h2 class="sec">${esc(sec.name)}</h2><div class="stage-grid">${sec.stages.map((st) => {
      const pass = passedOf(st.theme), lv = Math.min(10, pass + 1);
      const p0 = PZD.byId[st.levels[0][0]];
      return `<a class="stage-card" href="#ps-${st.theme}"><b>${esc(st.name)}</b><span class="sc-sub">Level ${pass >= 10 ? 10 : lv} dari 10</span>${meter(pass, 10)}<span class="sc-foot">${icon('f-star')}${starsOf(st.theme)}/30${p0 ? `<small>rating ${p0.rating}+</small>` : ''}</span></a>`;
    }).join('')}</div>`).join('')}
  </section>`;
}

function levels(th) {
  const st = stageByTheme[th];
  if (!st) return list();
  const ps = psGet(th);
  return `<section class="page">
    <a class="back" href="#puzzle-stage">${icon('back')}<span>Semua stage</span></a>
    <header class="page-head"><h1>${esc(st.name)}</h1><p class="kpi"><b>${starsOf(th)}</b><span>dari 30 bintang</span></p></header>
    <div class="level-grid">${st.levels.map((ids, i) => {
      const lv = i + 1, open = psUnlocked(th, lv), s = ps[lv] || 0;
      const r = ids.map((id) => PZD.byId[id]).filter(Boolean).map((p) => p.rating);
      const range = r.length ? `Rating ${Math.min(...r)} hingga ${Math.max(...r)}` : '10 puzzle';
      return open
        ? `<a class="level ${s ? 'done' : ''}" href="#pz-${th}-${lv}"><b>Level ${lv}${lockTag(stageLocked(lv))}</b>${starRow(s)}<small>${range}</small></a>`
        : `<span class="level locked" aria-disabled="true"><b>Level ${lv}</b>${icon('lock')}<small>Lulus level ${lv - 1} dulu</small></span>`;
    }).join('')}</div>
  </section>`;
}

let cur = '';
export default {
  id: 'pstages', tab: 'puzzle', board: false,
  match: (h) => (h === 'puzzle-stage' ? '' : h.startsWith('ps-') && stageByTheme[h.slice(3)] ? h.slice(3) : null),
  // Rating puzzle cuma untuk label: tunjuk page dulu, isi rating bila data puzzle siap dimuat.
  enter(param) { cur = param || ''; if (!PZD.ready) loadPZ().then(() => { if (S.page && S.page.id === 'pstages') render(); }).catch(() => {}); },
  render() { return cur ? levels(cur) : list(); },
};
