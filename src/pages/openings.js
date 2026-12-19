import {currentPlan} from './rapid.js';
// Page Opening: semua line ikut kumpulan (Repertoire, Trap, Elak trap, Asas, Game GM) dengan carian.
import { esc, sideName } from '../core/util.js';
import { catLocked, lockTag } from '../core/pro.js';
import { LESSONS, GROUPS, WIN, catById, lessonsIn, catFen, isRep } from '../core/data.js';
import { statusOf, doneIn, STATUS_NAME, store, save } from '../core/store.js';
import { PICKS, SECTIONS } from '../repertoire/index.js';
import { icon, mini, meter, dot } from '../core/ui.js';
import { navigate, render } from '../core/app.js';
import { LV, isCourse, lvStars, courseLevel, courseStars } from '../core/course.js';
import { opMode, started, FOCUS_PICK } from '../core/level.js';

let group = GROUPS[0];
let q = '';
// Opening mana yang tengah terbuka (boleh lipat). Ingat dalam sesi ni je.
const openSet = new Set();
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d.matches) return;
  if (d.matches('details[data-cat]')) { if (d.open) openSet.add(d.dataset.cat); else openSet.delete(d.dataset.cat); }
  if (d.matches('details.pick') && !!store.pickShut === d.open) { store.pickShut = !d.open; save(); }
}, true);
// Dari page lain: buka page Opening terus ke satu opening.
export function openCat(cat) {
  if (isCourse(cat)) { navigate('op-' + cat); return; }
  openSet.add(cat);
  const g = GROUPS.find((x) => x.cats.includes(cat)) || GROUPS[0];
  navigate(g.hash);
  setTimeout(() => { const el = document.querySelector(`details[data-cat="${cat}"]`); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
}

export function row(L) {
  const st = statusOf(L);
  const tag = L.win === 'safe' || L.win === 'setup' ? `${L.nMoves} move` : `${WIN[L.win]}, ${L.nMoves} move`;
  return `<li><a class="line ${st}" href="#l-${L.id}">${mini(L.endFen, L.hero)}
    <span class="line-txt"><b>${esc(L.name)}</b><small>${esc(isRep(L) ? L.opening.replace(/^[^,]+,\s*/, '') : L.opening)}, ${tag}</small></span>
    <span class="st st-${st}">${dot(st)}<span>${STATUS_NAME[st]}</span></span></a></li>`;
}

export const LEVEL = ['', 'Senang', 'Sederhana', 'Susah'];
export const THEORY = ['', 'Sikit', 'Sederhana', 'Banyak'];
export const dots = (n, names) => `<span class="dots" data-n="${n}" aria-hidden="true"><i></i><i></i><i></i></span><span>${names[n]}</span>`;
export const firstMove = (i) => (i.vs ? `lawan ${i.vs}` : `mula ${i.moves.split(' ')[0]}`);
const opName = (cat) => esc(catById[cat].short || catById[cat].name);

// Kad "Mana satu nak pilih?": cadangan ikut gaya pemain, dan jadual banding cepat.
function pickCard() {
  if(currentPlan())return '';
  const P = PICKS[group.id];
  if (!P) return '';
  const chip = (cat) => { const i = catById[cat].info || {}; return `<button class="op-chip" data-act="opencat" data-cat="${cat}">${i.nick ? esc(i.nick) : opName(cat)}</button>`; };
  const rows = P.rows.map((r) => `<li${r.best ? ' class="best"' : ''}><span class="pick-when">${esc(r.when)}${r.best ? ' <span class="tag pick-tag">Disyorkan</span>' : ''}</span>
    <span class="pick-ops">${r.cats.map(chip).join(P.pair ? '<span class="plus">+</span>' : '<span class="or">atau</span>')}</span></li>`).join('');
  const cmp = group.cats.map((cat) => {
    const i = catById[cat].info;
    if (!i) return '';
    return `<button class="cmp-row" data-act="opencat" data-cat="${cat}"><span class="cmp-name"><b>${opName(cat)}</b><small>${esc(firstMove(i))}</small></span>
      <span class="cmp-style">${esc(i.style)}</span><span class="cmp-lv">${dots(i.level, LEVEL)}</span><span class="cmp-lv">${dots(i.theory, THEORY)}</span></button>`;
  }).join('');
  return `<details class="pick" ${store.pickShut ? '' : 'open'}>
    <summary><span class="pick-h">Mana satu nak pilih?</span><span class="chev">${icon('next')}<span class="lbl-open">Buka</span><span class="lbl-close">Tutup</span></span></summary>
    <div class="pick-body"><p class="pick-lead">${esc(P.lead)}</p><ul class="pick-list">${rows}</ul>
    <details class="cmp-box"><summary>${icon('next')}Banding cepat: ${group.cats.filter((c) => catById[c].info).length} opening</summary>
    <div class="cmp"><div class="cmp-row cmp-head" aria-hidden="true"><span>Opening</span><span>Gaya</span><span>Susah</span><span>Hafal</span></div>${cmp}</div></details>
    <p class="pick-note">${esc(P.note)}</p></div></details>`;
}

// Info penuh satu opening: idea, gaya, kelebihan, kelemahan, sesuai untuk siapa.
export function infoBlock(c) {
  const i = c.info;
  if (!i) return '';
  const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
  return `<div class="op-info">
    <p class="op-moves">${esc(i.moves)}</p>
    <p class="op-idea">${esc(i.idea)}</p>
    <dl class="op-stats"><div><dt>Gaya</dt><dd>${esc(i.style)}</dd></div><div><dt>Susah</dt><dd>${dots(i.level, LEVEL)}</dd></div><div><dt>Hafal</dt><dd>${dots(i.theory, THEORY)}</dd></div>${i.vs ? `<div><dt>Lawan</dt><dd>${esc(i.vs)}</dd></div>` : ''}</dl>
    <div class="op-pc"><div class="op-pro"><h4>${icon('tick')}Kelebihan</h4><ul>${li(i.pros)}</ul></div><div class="op-con"><h4>${icon('cross')}Kelemahan</h4><ul>${li(i.cons)}</ul></div></div>
    <p class="op-fit"><b>Sesuai untuk:</b> ${esc(i.fit)}</p>
  </div>`;
}

function catBlock(cat) {
  const c = catById[cat], ls = lessonsIn(cat);
  const plan=currentPlan();
  const badge=plan ? (plan.cat===cat?'Hari ini':'') : c.info?.pick?'Disyorkan':'';
  if (!ls.length) return '';
  const done = doneIn(ls);
  const hero = c.hero || ls[0].hero;
  const fen = catFen(cat);
  if (isCourse(cat)) {
    const now = courseLevel(cat), st = courseStars(cat);
    const pips = LV.map((l) => `<i class="${lvStars(cat, l.n) >= 3 ? 'full' : lvStars(cat, l.n) ? 'half' : ''} ${l.n === now ? 'now' : ''}"></i>`).join('');
    return `<a class="course-row" href="#op-${cat}">${mini(fen, hero, 'big')}
      <span class="cr-txt"><b>${esc(c.short || c.name)}${badge ? ` <span class="tag pick-tag">${badge}</span>` : ''}${lockTag(catLocked(cat))}</b>
        <small>Kau ${sideName(hero)}${c.info ? `, ${esc(firstMove(c.info))}` : ''}, ${ls.length} line</small>
        <span class="lv-pips" aria-label="Level ${now} dari 5">${pips}</span><small class="cr-lv">Level ${now}: ${LV[now - 1].name}</small></span>
      <span class="cr-st">${icon('f-star')}<b>${st}</b><small>/15</small></span>${icon('next')}</a>`;
  }
  if (isRep(ls[0])) {
    return `<details class="grp rep" data-cat="${cat}" ${openSet.has(cat) ? 'open' : ''}>
      <summary class="grp-head">${mini(fen, hero, 'big')}
        <span class="grp-txt"><span class="grp-name">${esc(c.short || c.name)}${badge ? ` <span class="tag pick-tag">${badge}</span>` : ''}${lockTag(catLocked(cat))}</span><span class="grp-sub"><span class="tag side-${hero}">Kau ${sideName(hero)}</span> ${c.info ? esc(firstMove(c.info)) + ', ' : ''}${ls.length} line</span>
        <span class="grp-prog">${meter(done, ls.length)}<span>${done}/${ls.length} hafal</span></span></span>
        <span class="grp-act"><button class="btn primary" data-act="practice" data-cat="${cat}">${icon('bolt')}Practice</button><span class="chev">${icon('next')}<span class="lbl-open">Tengok line</span><span class="lbl-close">Tutup</span></span></span></summary>
      ${infoBlock(c)}<h3 class="op-lines-h">${ls.length} line untuk dihafal</h3><ul class="lines">${ls.map(row).join('')}</ul></details>`;
  }
  return `<section class="grp plain"><div class="grp-title"><h2>${esc(c.name)}${lockTag(catLocked(cat))}</h2><span>${done}/${ls.length} hafal</span></div><ul class="lines">${ls.map(row).join('')}</ul></section>`;
}

// Senarai opening, dipecah ikut bahagian (SECTIONS) kalau kumpulan ni ada bahagian.
function sectioned() {
  const S = SECTIONS[group.id];
  if (!S) return group.cats.map(catBlock).join('');
  const left = [...group.cats];
  return S.map((sec) => {
    const mine = left.filter((cat) => sec.has((catById[cat] && catById[cat].info) || {}));
    for (const c of mine) left.splice(left.indexOf(c), 1);
    if (!mine.length) return '';
    return `<section class="op-sec"><div class="op-sec-h"><h2>${esc(sec.h)}</h2>${sec.sub ? `<p>${esc(sec.sub)}</p>` : ''}<span>${mine.length} opening</span></div>${mine.map(catBlock).join('')}</section>`;
  }).join('');
}

// Mod fokus (bawah 1200): opening disyorkan dan yang dah dimula dulu, semua yang lain dalam satu bahagian yang boleh dibuka.
function focusView() {
  const rec = currentPlan() ? (group.id==='putih'?['rep-italian']:['rep-caro','rep-qgd']) : FOCUS_PICK[group.id] || [];
  const mine = group.cats.filter((c) => started(c) && !rec.includes(c));
  const show = [...rec, ...mine];
  const white = group.id === 'putih';
  const n = group.cats.length;
  return `<div class="focus-card">
      <div class="fc-txt"><h2>Senarai ringkas</h2><p>Opening pilihan dan yang pernah kau cuba. Menukar paparan tak mengubah pelan kau.</p></div>
      <button class="linkbtn fc-switch" data-act="opmode" data-v="all">Tunjuk semua opening</button>
    </div>
    <section class="op-sec"><div class="op-sec-h"><h2>${white?'Putih':'Hitam'} · Koleksi ringkas</h2><span>${show.length} opening</span></div>${show.map(catBlock).join('')}</section>
    <details class="op-all"><summary>${icon('next')}<span><b>Semua opening ${white ? 'Putih' : 'Hitam'}</b><small>${n} opening, untuk bila kau dah sedia</small></span></summary>
      <div class="op-all-body">${pickCard()}${sectioned()}</div></details>`;
}
const allBar = () => `<p class="mode-bar">Semua opening ditunjuk. <button class="linkbtn" data-act="opmode" data-v="focus">Senarai ringkas</button>${store.oplv ? ' <button class="linkbtn" data-act="opmode" data-v="">Paparan automatik</button>' : ''}</p>`;

export default {
  id: 'openings', tab: 'opening', board: false,
  match: (h) => { const g = GROUPS.find((x) => x.hash === h); if (g) { group = g; return h; } return null; },
  render() {
    const done = doneIn(LESSONS);
    let body = '';
    const term = q.trim().toLowerCase();
    if (term) {
      const hits = LESSONS.filter((L) => (L.name + ' ' + L.opening + ' ' + WIN[L.win] + ' ' + (catById[L.cat] || {}).name).toLowerCase().includes(term));
      body = hits.length ? `<p class="found">${hits.length} line padan dengan "${esc(q)}"</p><ul class="lines">${hits.map(row).join('')}</ul>`
        : `<div class="empty"><b>Takde line padan dengan "${esc(q)}".</b><span>Cuba nama opening (caro, london, sicilian) atau jenis menang (mate, queen).</span></div>`;
    } else {
      const rep = !!FOCUS_PICK[group.id];
      body = !rep ? `<p class="blurb">${esc(group.blurb)}</p>` + pickCard() + sectioned()
        : opMode() === 'focus' ? focusView()
          : allBar() + `<p class="blurb">${esc(group.blurb)}</p>` + pickCard() + sectioned();
    }
    return `<section class="page">
      <header class="page-head"><h1>Opening</h1><p class="kpi"><b>${done}</b><span>dari ${LESSONS.length} line dah hafal</span></p></header>
      <div class="search">${icon('search')}<input id="q" type="search" placeholder="Cari line: caro, london, mate…" value="${esc(q)}" aria-label="Cari line"></div>
      <nav class="chips" aria-label="Kumpulan line">${GROUPS.map((g) => `<a href="#${g.hash}" aria-current="${!term && g === group ? 'page' : 'false'}">${g.name}<span>${doneIn(g.cats.flatMap(lessonsIn))}/${g.cats.flatMap(lessonsIn).length}</span></a>`).join('')}</nav>
       ${currentPlan()?`<a class="mc-focus" href="#op-${currentPlan().cat}"><span><small>RAPID 1200 · OPENING HARI INI</small><strong>${opName(currentPlan().cat)}</strong></span><span class="btn primary">Buka →</span></a><a href="#fokus">← Kembali ke pelan</a>`:''}
      <div id="op-body">${body}</div>
    </section>`;
  },
  actions: {
    opmode: (t) => { store.oplv = t.dataset.v || ''; save(); render(); },
  },
  onInput(t) {
    if (t.id !== 'q') return;
    q = t.value;
    // render semula bahagian senarai je supaya input tak hilang fokus
    const tmp = document.createElement('div');
    tmp.innerHTML = this.render();
    document.getElementById('op-body').innerHTML = tmp.querySelector('#op-body').innerHTML;
    for (const a of document.querySelectorAll('.chips a')) a.setAttribute('aria-current', !q.trim() && a.getAttribute('href') === '#' + group.hash ? 'page' : 'false');
  },
};
