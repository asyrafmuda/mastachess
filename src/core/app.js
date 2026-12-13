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

export const S = { page: null, param: '', opts: null };
export const T = { n: 0 }; // tick: batalkan timeout / engine lama bila navigate
export const newTick = () => ++T.n;

const order = [];
export function register(...pages) { order.push(...pages); }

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
  const { page, param } = parse(location.hash);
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

let shell = null;
export function render(rebuild) {
  const p = S.page;
  if (!p) return;
  const view = $('#view');
  document.body.classList.toggle('train', !!p.board);
  for (const a of document.querySelectorAll('[data-tab]')) a.setAttribute('aria-current', a.dataset.tab === p.tab ? 'page' : 'false');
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
    // Tajuk atas papan boleh tukar tinggi (phone), jadi papan beralih. Kira semula kedudukan papan untuk klik.
    if (B.cg) B.cg.state.dom.bounds.clear();
  } else {
    shell = null;
    if (B.cg) { B.cg.setAutoShapes([]); B.cg.setShapes([]); }
    view.innerHTML = p.render();
  }
}
