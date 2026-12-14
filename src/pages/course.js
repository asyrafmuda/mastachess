// Course satu opening (#op-<cat>): 5 level dari Kenal sampai Ujian, dengan bintang dan kunci.
// Data level dalam setiap fail src/repertoire/*.js (cat.levels dan cat.plan). Logik bintang dalam src/core/course.js.
import { esc, sideName } from '../core/util.js';
import { catById, lessonsIn, catFen, groupOf } from '../core/data.js';
import { store } from '../core/store.js';
import { render, navigate } from '../core/app.js';
import { icon, mini, meter, starRow } from '../core/ui.js';
import { LV, lvLines, lvStars, lvOpen, courseStars, courseLevel, lineStar, opzList, examIds } from '../core/course.js';
import { row, infoBlock, firstMove } from './openings.js';
import { openLesson, practiceCat, startSession, phaseFor } from './lesson.js';

let cat = '';
const shown = new Set();

// Langkah seterusnya dalam level n: line pertama yang belum 3 bintang, dalam fasa yang sesuai.
function lvGo(n) {
  if (n === 4) return navigate('opz-' + cat);
  if (n === 5) return startSession('exam', cat, examIds(cat), 5);
  const ls = lvLines(cat, n);
  // Line pertama yang belum habis Belajar atau Cuba dulu, kalau semua dah, line pertama yang belum 3 bintang.
  const L = ls.find((x) => phaseFor(x) !== 'drill') || ls.find((x) => lineStar(x) < 3) || ls[0];
  openLesson(L.id, phaseFor(L));
}

function lvBody(n) {
  if (n <= 3) {
    const ls = lvLines(cat, n), learned = ls.every((L) => phaseFor(L) === 'drill');
    return `<ul class="lines">${ls.map(row).join('')}</ul>
      <div class="lv-act"><button class="btn primary" data-act="lvgo" data-n="${n}">${icon('f-play')}${ls.every((L) => lineStar(L) >= 3) ? 'Ulang' : 'Teruskan'}</button>
      ${learned && ls.length > 1 ? `<button class="btn" data-act="lvprac" data-n="${n}">${icon('bolt')}Practice semua ${ls.length} line</button>` : ''}</div>
      <small class="hint">Setiap line ikut turutan: Belajar, lepas tu Cuba, baru Practice. 1 bintang bila semua line dah dibelajar, 2 bila semua bersih sekali, 3 bila semua dah hafal.</small>`;
  }
  if (n === 4) {
    const c = catById[cat];
    return `<ul class="plan">${(c.plan || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="lv-act"><button class="btn primary" data-act="lvgo" data-n="4">${icon('f-puzzle')}Mula ${opzList(cat).length} puzzle</button></div>
      <small class="hint">Puzzle dari game sebenar yang mula dengan opening ni (Lichess). 0 salah 3 bintang, 1 hingga 2 salah 2 bintang, 3 hingga 4 salah 1 bintang.</small>`;
  }
  const L1 = lvLines(cat, 1)[0];
  return `<p class="lv-p">Masta pilih 5 line rawak. Main dari ingatan, tanpa anak panah. Jumlah silap dan hint menentukan bintang.</p>
    <div class="lv-act"><button class="btn primary" data-act="lvgo" data-n="5">${icon('f-trophy')}Mula ujian</button>
    ${L1 ? `<button class="btn" data-act="playbot">${icon('f-play')}Main lawan bot dari opening ni</button>` : ''}</div>`;
}

export default {
  id: 'course', tab: 'opening', board: false,
  match: (h) => (h.startsWith('op-') && catById[h.slice(3)] && catById[h.slice(3)].levels ? h.slice(3) : null),
  enter(param) { if (param !== cat) { cat = param; shown.clear(); } },
  render() {
    const c = catById[cat], ls = lessonsIn(cat), hero = c.hero || ls[0].hero, now = courseLevel(cat), st = courseStars(cat);
    const g = groupOf(cat);
    const levels = LV.map((l) => {
      const open = lvOpen(cat, l.n), s = lvStars(cat, l.n), cur = l.n === now;
      const state = !open ? 'locked' : s >= 3 ? 'done' : cur ? 'now' : s ? 'half' : '';
      const body = open ? lvBody(l.n) : `<p class="lv-lock">${icon('lock')}Dapat sekurang-kurangnya 1 bintang di level ${l.n - 1} untuk buka.</p>`;
      const sub = l.n <= 3 ? `${lvLines(cat, l.n).length} line` : l.n === 4 ? `${opzList(cat).length} puzzle` : '5 line';
      return `<li><details class="lv ${state}" data-n="${l.n}" ${cur || shown.has(l.n) ? 'open' : ''}>
        <summary><span class="lv-n">${s >= 3 ? icon('tick') : !open ? icon('lock') : l.n}</span>
          <span class="lv-t"><b>${l.name}</b><small>${esc(l.desc)} <i>${sub}</i></small></span><span class="lv-st" data-once="lvst:${cat}:${l.n}:${s}">${starRow(s)}</span></summary>
        <div class="lv-body">${body}</div></details></li>`;
    }).join('');
    const wide = window.innerWidth >= 1180;
    return `<section class="page course ${c.info ? 'has-about' : ''}">
      <a class="back" href="#${g.hash}">${icon('back')}<span>Opening ${esc(g.name)}</span></a>
      <header class="course-head">${mini(catFen(cat), hero, 'big')}
        <div><h1>${esc(c.short || c.name)}</h1><p class="meta"><span class="tag side-${hero}">Kau ${sideName(hero)}</span><span>${c.info ? esc(firstMove(c.info)) : ''}</span><span>${ls.length} line</span></p>
        <div class="course-prog">${meter(st, 15)}<span>${icon('f-star')}<b>${st}</b>/15 bintang</span></div></div></header>
      <div class="row course-cta"><button class="btn cta" data-act="lvgo" data-n="${now}">${icon('f-play')}Teruskan: Level ${now}, ${LV[now - 1].name}</button><button class="btn" data-act="practice" data-cat="${cat}">${icon('bolt')}Practice campur</button></div>
      <ol class="levels">${levels}</ol>
      ${c.info ? `<details class="about" ${wide ? 'open' : ''}><summary>${icon('f-info')}Tentang ${esc(c.short || c.name)}</summary>${infoBlock(c)}</details>` : ''}
    </section>`;
  },
  actions: {
    lvgo: (t) => lvGo(+t.dataset.n),
    lvprac: (t) => { const n = +t.dataset.n; startSession('level', cat, lvLines(cat, n).map((L) => L.id), n); },
    playbot: () => { const L1 = lvLines(cat, 1)[0]; navigate('main', { prefix: L1.sans.slice(0, Math.min(L1.sans.length, 8)), user: L1.hero }); },
  },
};
// Ingat level mana yang dibuka (lipat/buka) dalam sesi ni.
document.addEventListener('toggle', (e) => { const d = e.target; if (d.matches && d.matches('details.lv')) { const n = +d.dataset.n; if (d.open) shown.add(n); else shown.delete(n); } }, true);
