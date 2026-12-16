// Router dan render. Setiap page ialah satu modul dalam src/pages/ dengan bentuk:
//   { id, tab, board, match(hash) → param|null, enter(param, opts), leave(), render(), actions, onKey(e) }
// board: true → page guna papan; render() pulangkan { head, side, bar, top?, foot?, title?, sub?, back? }.
//   top/foot: atas dan bawah papan (jalur pemain lawan dan kau). title/sub/back: bar atas kat phone (back = hash page induk).
// board: false → render() pulangkan HTML penuh.
import { $ } from './util.js';
import { mountBoard, B } from './board.js';
import { icon } from './ui.js';

const TAB_NAME = { utama: 'Utama', laluan: 'Laluan', opening: 'Opening', puzzle: 'Puzzle', play: 'Main', end: 'Endgame', panduan: 'Panduan' };
// Bar atas skrin papan (phone): balik ke page induk, tajuk, dan butang Utama.
function appbar(p, v) {
  const m = /<a class="back" href="([^"]+)"[^>]*>[\s\S]*?<span>([\s\S]*?)<\/span><\/a>/.exec(v.head || '');
  const back = v.back || (m && m[1]) || '#utama';
  const title = v.title || TAB_NAME[p.tab] || 'Masta Chess';
  let sub = v.sub || (m && !v.back ? m[2] : '');
  if (sub === title) sub = '';
  return `<a class="ab-btn" href="${back}" aria-label="Balik">${icon('back')}</a><span class="ab-t"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><a class="ab-btn" href="#utama" aria-label="Utama">${icon('home')}</a>`;
}

// flash: mesej pendek untuk page seterusnya (contoh 'Akaun siap' lepas daftar), dipapar oleh page Utama selama 12 saat.
// Disimpan dalam sessionStorage dengan masa, sebab log masuk kadang-kadang muat semula page.
const FLASH_MS = 12000;
const readFlash = () => { try { const f = JSON.parse(sessionStorage.getItem('masta.flash')); return f && Date.now() - f.t < FLASH_MS ? f : null; } catch (e) { return null; } };
export const S = { page: null, param: '', opts: null, flash: readFlash() };
export function setFlash(m) { S.flash = { m, t: Date.now() }; try { sessionStorage.setItem('masta.flash', JSON.stringify(S.flash)); } catch (e) { /* tak apa */ } }
export const flashMsg = () => (S.flash && Date.now() - S.flash.t < FLASH_MS ? S.flash.m : '');
export const T = { n: 0 }; // tick: batalkan timeout / engine lama bila navigate
export const newTick = () => ++T.n;

const order = [];
export function register(...pages) { order.push(...pages); }
// Kunci Pro: gate(hash) pulang maklumat kunci atau null. Kalau dikunci, page lockPage dibuka (param = { hash, ...kunci }).
let gate = null, lockPage = null;
export function setGate(fn, page) { gate = fn; lockPage = page; }

function parse(hash) {
  const h = (hash || '').replace(/^#/, '');
  for (const p of order) {
    const m = p.match(h);
    if (m !== null && m !== undefined) return { page: p, param: m };
  }
  return { page: order[0], param: '' };
}

// Pergi ke page lain. opts dihantar ke enter() page tu.
export function navigate(hash, opts) {
  S.opts = opts || null;
  if (location.hash === '#' + hash) route(true);
  else location.hash = hash;
}

export function route(force) {
  let { page, param } = parse(location.hash);
  const h = location.hash.replace(/^#/, '');
  const lk = gate && lockPage && page !== lockPage ? gate(h) : null;
  if (lk) { page = lockPage; param = h; lockPage.lock = { hash: h, ...lk }; }
  if (force || page !== S.page || param !== S.param) {
    newTick();
    if (S.page && S.page.leave) S.page.leave();
    const fresh = page !== S.page;
    S.page = page; S.param = param;
    if (page.enter) page.enter(param, S.opts || {});
    S.opts = null;
    render(fresh);
    if (fresh) window.scrollTo(0, 0);
    return;
  }
  render();
}

// Animasi masuk: elemen dengan data-fx beranimasi sekali bila kunci dia muncul kali pertama,
// bukan setiap kali page render semula (contoh: bila engine siap nilai move).
// data-once: animasi sekali sahaja dalam sesi (contoh: bintang baru dapat).
// Page selalu render semula (contoh: engine siap nilai move). Supaya animasi tak terpotong atau mula semula,
// elemen yang masih dalam tempoh animasi dapat class fx semula dengan --fxd negatif: animasi sambung dari tempat tadi.
const FX_MS = 6000;
let FX = new Map();
const ONCE = new Map();
function mark(el, start, t) {
  const age = t - start;
  if (age > FX_MS) return;
  el.classList.add('fx');
  el.style.setProperty('--fxd', `${-Math.round(age)}ms`);
}
function fx(roots, fresh) {
  const t = performance.now(), now = new Map();
  for (const r of roots) {
    if (!r) continue;
    for (const el of r.querySelectorAll('[data-fx]')) {
      const k = el.dataset.fx, st = FX.has(k) ? FX.get(k) : t;
      now.set(k, st);
      mark(el, st, t);
    }
    for (const el of r.querySelectorAll('[data-once]')) {
      const k = el.dataset.once;
      if (!ONCE.has(k)) ONCE.set(k, t);
      mark(el, ONCE.get(k), t);
    }
  }
  FX = now;
  if (fresh) for (const r of roots) if (r && r.firstElementChild && !r.closest('.train-page')) r.firstElementChild.classList.add('fx-page');
}

let shell = null;
export function render(rebuild) {
  const p = S.page;
  if (!p) return;
  const view = $('#view');
  document.body.classList.toggle('train', !!p.board);
  // Tab Lagi (phone) menyala untuk page yang takde tab sendiri dalam tab bar bawah.
  // VS kawan ada dalam menu laptop sahaja; kat phone, page VS menyalakan tab Main (VS ada dalam tab atas page Main).
  const tab = p.tab === 'vs' && window.matchMedia('(max-width: 899.98px)').matches ? 'play' : p.tab;
  const inBar = ['utama', 'laluan', 'opening', 'puzzle', 'play'].includes(tab);
  for (const a of document.querySelectorAll('[data-tab]')) a.setAttribute('aria-current', a.dataset.tab === tab || (a.dataset.tab === 'lagi' && !inBar) ? 'page' : 'false');
  if (p.board) {
    if (rebuild || shell !== p || !$('#slot')) {
      view.innerHTML = `<section class="train-page">
        <nav class="appbar" id="appbar" aria-label="Navigasi"></nav>
        <header class="t-head" id="t-head"></header>
        <div class="t-board"><div class="t-top" id="t-top"></div><div class="slot" id="slot"></div><div class="t-foot" id="t-foot"></div><div class="t-bar" id="t-bar"></div></div>
        <div class="t-side" id="t-side"></div></section>`;
      mountBoard($('#slot'));
      shell = p;
    }
    const v = p.render();
    $('#appbar').innerHTML = appbar(p, v);
    $('#t-head').innerHTML = v.head || '';
    $('#t-top').innerHTML = v.top || '';
    $('#t-foot').innerHTML = v.foot || '';
    $('.train-page').classList.toggle('strips', !!(v.top || v.foot));
    $('#t-side').innerHTML = v.side || '';
    $('#t-bar').innerHTML = v.bar || '';
    if (rebuild) $('.train-page').classList.add('fx-page');
    fx([$('#t-head'), $('#t-side'), $('#t-bar')]);
    // Tajuk atas papan boleh tukar tinggi (phone), jadi papan beralih. Kira semula kedudukan papan untuk klik.
    if (B.cg) B.cg.state.dom.bounds.clear();
  } else {
    shell = null;
    if (B.cg) { B.cg.setAutoShapes([]); B.cg.setShapes([]); }
    view.innerHTML = p.render();
    fx([view], rebuild);
  }
}
