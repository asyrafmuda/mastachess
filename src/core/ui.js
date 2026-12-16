// Komponen HTML kecil yang dikongsi: icon, senarai move, papan mini, bar progress.
import logoKnight from '../assets/logo-knight.png';
import { esc } from './util.js';
import { STATUS_NAME } from './store.js';

const ICONS = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7V20.5h-5.5v-6h-6v6H3.5z"/>',
  book: '<path d="M3.5 5A1.5 1.5 0 0 1 5 3.5h6v17H5A1.5 1.5 0 0 1 3.5 19zM20.5 5A1.5 1.5 0 0 0 19 3.5h-6v17h6a1.5 1.5 0 0 0 1.5-1.5z"/>',
  bolt: '<path d="M13 2.5 4.5 14H11l-1 7.5L19.5 10H13z"/>',
  pawn: '<circle cx="12" cy="6.5" r="3"/><path d="M9.5 11.5h5M10.3 11.5 8.8 18h6.4l-1.5-6.5M6.5 21h11"/>',
  flag: '<path d="M5.5 21V3.5M5.5 4h12l-2.5 4.25L17.5 12.5h-12"/>',
  list: '<rect x="5" y="3.5" width="14" height="17.5" rx="2"/><path d="M9 3.5V2.5h6v1M8.5 9.5h7M8.5 13.5h7M8.5 17.5h4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  first: '<path d="M7 5v14M18 5l-7 7 7 7"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  last: '<path d="M17 5v14M6 5l7 7-7 7"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  flip: '<path d="M7 20V4M3.5 7.5 7 4l3.5 3.5M17 4v16M13.5 16.5 17 20l3.5-3.5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  skip: '<path d="M5 5l9 7-9 7zM18 5v14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18h7.3a3.3 3.3 0 0 0 0-6.6h-7a3.3 3.3 0 0 1 0-6.6h7.3"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.4 4.3 1.1 6.1L12 17.1 6.5 20l1.1-6.1-4.4-4.3 6.1-.8z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  down: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
  up: '<path d="M6.5 14.5 12 9l5.5 5.5"/>',
  arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  download: '<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>',
  logout: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.2 4.7 4.7 0 0 0 7 18.5z"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};
// Ikon penuh (diisi warna), gaya menu dan kad Utama. Nama bermula 'f-'.
const FILLED = {
  'f-home': '<path d="M12 2.8 2.3 11h2.9v9.7h5.4v-6.2h2.8v6.2h5.4V11h2.9z"/>',
  'f-crown': '<path d="M2.5 7.5l5 4.2L12 4l4.5 7.7 5-4.2-2 11.5h-15zM4.8 20.3h14.4v1.4H4.8z"/>',
  'f-library': '<path d="M3 4h4.2v16H3zM8.6 4h4.2v16H8.6zM14.3 5.2l4-1.1 4 15.4-4 1.1z"/>',
  'f-book': '<path d="M2.8 4.9c3.2-1 6.4-.6 8.5 1.1v13.6c-2.2-1.6-5.3-1.9-8.5-1zM21.2 4.9c-3.2-1-6.4-.6-8.5 1.1v13.6c2.2-1.6 5.3-1.9 8.5-1z"/>',
  'f-puzzle': '<path d="M9.6 3.2a2.4 2.4 0 0 1 4.8 0v1.3h4.1c.6 0 1 .4 1 1v4.1h-1.3a2.4 2.4 0 0 0 0 4.8h1.3v4.1c0 .6-.4 1-1 1h-4.1v-1.3a2.4 2.4 0 0 0-4.8 0v1.3H5.5c-.6 0-1-.4-1-1v-4.1h1.3a2.4 2.4 0 0 0 0-4.8H4.5V5.5c0-.6.4-1 1-1h4.1z"/>',
  'f-play': '<path d="M6.5 3.8c0-.8.9-1.3 1.6-.9l12.3 8.2c.6.4.6 1.4 0 1.8L8.1 21.1c-.7.4-1.6-.1-1.6-.9z"/>',
  'f-trophy': '<path d="M6.6 3h10.8v1.9h3.6v2.6a4.6 4.6 0 0 1-4.3 4.6 5.4 5.4 0 0 1-3.4 3.2V17h3.2v3.6H7.5V17h3.2v-1.7a5.4 5.4 0 0 1-3.4-3.2A4.6 4.6 0 0 1 3 7.5V4.9h3.6zm-1.7 3.7v.8c0 1.2.8 2.3 1.9 2.6a9 9 0 0 1-.2-2V6.7zm14.2 0h-1.7v1.4a9 9 0 0 1-.2 2c1.1-.3 1.9-1.4 1.9-2.6z"/>',
  'f-info': '<path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm-1.25 8v7h2.5v-7zM12 6.2a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9z"/>',
  'f-stairs': '<path d="M3 20.8v-4.6h4.4v-4.4h4.4V7.4h4.4V3h4.8v17.8z"/>',
  'f-chart': '<path d="M3.8 13.6h4v7.2h-4zM10 8.8h4v12h-4zM16.2 3.6h4v17.2h-4z"/>',
  'f-game': '<path d="M7.6 6.5h8.8a5.2 5.2 0 0 1 5.1 4.3l.8 4.6a2.8 2.8 0 0 1-4.9 2.3l-1.9-2.2H8.5l-1.9 2.2a2.8 2.8 0 0 1-4.9-2.3l.8-4.6a5.2 5.2 0 0 1 5.1-4.3zm-.3 2.6v1.7H5.6v1.8h1.7v1.7h1.8v-1.7h1.7v-1.8H9.1V9.1zm9 .3a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm-2 2.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z"/>',
  'f-star': '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z"/>',
  'f-family': '<circle cx="8.5" cy="6.5" r="3.2"/><path d="M2.5 20.5c0-3.9 2.7-6.6 6-6.6s6 2.7 6 6.6z"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.4 20.5c.1-2-.4-3.8-1.6-5.2a4.4 4.4 0 0 1 7.7 2.9v2.3z"/>',
  'f-bolt': '<path d="M13.4 2.2 4.6 13.6h6.3l-1.3 8.2 9.8-12.1h-6.5z"/>',
  'f-fire': '<path d="M12.6 2.2c.4 3.1-1.3 4.7-3 6.5C7.9 10.5 6 12.5 6 15.6 6 19 8.7 21.8 12 21.8s6-2.7 6-6.1c0-2.4-1-4.3-2.3-5.8-.2 1.5-.9 2.7-2.1 3.3.6-3.9-.1-7.6-1-11zM12 20.2c-1.7 0-3-1.3-3-3 0-1.8 1.4-2.9 2.6-4.1.2 1.3.9 2.2 1.9 2.7.3-.7.4-1.4.4-2.1 1 .9 1.1 2 1.1 3.5 0 1.7-1.3 3-3 3z"/>',
  'f-ice': '<path d="M11 2h2v4.1l2.3-1.6 1.1 1.6L13 8.5v2.3l2-1.2 1.1-4 1.9.5-.7 2.5 3.6-2.1 1 1.7-3.6 2.1 2.5.7-.5 1.9-4-1.1-2 1.2 2 1.2 4-1.1.5 1.9-2.5.7 3.6 2.1-1 1.7-3.6-2.1.7 2.5-1.9.5-1.1-4-2-1.2v2.3l3.4 2.4-1.1 1.6-2.3-1.6V22h-2v-4.1l-2.3 1.6-1.1-1.6 3.4-2.4v-2.3l-2 1.2-1.1 4-1.9-.5.7-2.5-3.6 2.1-1-1.7 3.6-2.1-2.5-.7.5-1.9 4 1.1 2-1.2-2-1.2-4 1.1-.5-1.9 2.5-.7-3.6-2.1 1-1.7 3.6 2.1-.7-2.5 1.9-.5 1.1 4 2 1.2V8.5L7.6 6.1l1.1-1.6L11 6.1z"/>',
  'f-medal': '<path d="M7 2h4l1.6 4.2L14.2 2h4l-3 7a6.5 6.5 0 1 1-6.4 0zm5 9.3a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 1.5 1.3 2.6 2.8.4-2 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2-2 2.8-.4z"/>',
};
export const icon = (n, cls = '') => (FILLED[n]
  ? `<svg class="ic fill ${cls}" viewBox="0 0 24 24" aria-hidden="true">${FILLED[n]}</svg>`
  : `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`);
// Ikon piece (guna gambar piece yang sama dengan papan).
export const pieceIc = (role, color = 'white') => `<span class="pc cg-wrap" aria-hidden="true"><piece class="${role} ${color}"></piece></span>`;

export const glyphHtml = (g) => (!g ? '' : `<span class="${g === '!?' || g === '?!' ? 'g-odd' : g.includes('?') ? 'g-bad' : 'g-good'}">${g}</span>`);
export const label = (m) => `${m.num}${m.color === 'w' ? '.' : '...'} ${esc(m.san)}${glyphHtml(m.glyph)}`;

// Senarai move padat: setiap pasang move (1. d4 d5) satu kotak kecil, beberapa pasang satu baris.
// clickable = boleh tekan untuk lompat ke move tu (mod Belajar).
export function movesGrid(items, current, clickable) {
  if (!items.length) return '';
  let html = '<div class="moves">', open = false;
  const one = (m, i) => {
    const inner = `${esc(m.san)}${glyphHtml(m.glyph || '')}`;
    return clickable
      ? `<button data-act="ply" data-n="${i + 1}" ${current === i + 1 ? 'aria-current="true"' : ''}>${inner}</button>`
      : `<span class="mv">${inner}</span>`;
  };
  for (let i = 0; i < items.length; i++) {
    const m = items[i];
    if (m.color === 'w' || i === 0) {
      if (open) html += '</span>';
      html += `<span class="mp"><span class="n">${m.num}.</span>`;
      if (m.color === 'b') html += '<span class="mv dim">…</span>';
      open = true;
    }
    html += one(m, i);
  }
  return html + (open ? '</span>' : '') + '</div>';
}

// Papan mini (thumbnail) dari FEN. Guna piece yang sama dengan papan besar.
const PN = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
export function mini(fen, orient = 'w', cls = '') {
  let html = '';
  fen.split(' ')[0].split('/').forEach((row, r) => {
    let c = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') { c += +ch; continue; }
      const x = orient === 'w' ? c : 7 - c, y = orient === 'w' ? r : 7 - r;
      html += `<piece class="${PN[ch.toLowerCase()]} ${ch === ch.toLowerCase() ? 'black' : 'white'}" style="left:${x * 12.5}%;top:${y * 12.5}%"></piece>`;
      c++;
    }
  });
  return `<span class="mini cg-wrap ${cls}" aria-hidden="true">${html}</span>`;
}

export const meter = (done, total, cls = '') => `<span class="meter ${cls}" role="img" aria-label="${done} dari ${total}"><i style="width:${total ? Math.min(100, (done / total) * 100) : 0}%"></i></span>`;
// Cincin progress (SVG). Isi tengah diletak oleh pemanggil.
export const ring = (done, total) => { const r = 26, c = 2 * Math.PI * r, p = total ? Math.min(1, done / total) : 0; return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="ring-bg"/>${p ? `<circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}"/>` : ''}</svg>`; };
export const dot = (st) => `<span class="dot ${st}" title="${STATUS_NAME[st]}"></span>`;

// Kad cikgu: mesej utama setiap skrin latihan. kind: '' | 'ok' | 'no'
// Masta bercakap: avatar kuda bermahkota + belon. kind: '' | 'ok' | 'no'.
// o.fx: kunci animasi (default dari jenis + tajuk, jadi belon beranimasi bila mesej berubah, bukan setiap render).
// o.burst: percikan kecil sekeliling avatar untuk momen siap.
export function say(kind, head, lines = [], o = {}) {
  const ic = kind === 'ok' ? icon('tick') : kind === 'no' ? icon('cross') : kind === 'lock' ? icon('lock') : '';
  const key = String(o.fx || `say|${kind}|${head}`).replace(/<[^>]*>/g, '').replace(/["&]/g, '').slice(0, 90);
  const burst = o.burst ? `<span class="burst">${'<i></i>'.repeat(10)}</span>` : '';
  return `<div class="say ${kind}" role="status" data-fx="${key}"><span class="say-av" aria-hidden="true"><img src="${logoKnight}" alt="">${burst}</span><div class="say-b"><h3>${ic}<span>${head}</span></h3>${lines.filter(Boolean).map((l) => `<p>${l}</p>`).join('')}</div></div>`;
}

// Tab di atas page Main: lawan bot, sejarah game, papan analisis.
export const gtabs = (cur) => `<nav class="ptabs" aria-label="Main">${[['main', 'play', 'Lawan bot'], ['vs', 'vs', 'VS'], ['duo', 'duo', '2 pemain'], ['game', 'games', 'Game aku'], ['analisis', 'analysis', 'Analisis']].map(([h, k, n]) => `<a href="#${h}" aria-current="${cur === k ? 'page' : 'false'}">${n}</a>`).join('')}</nav>`;

// Tiga bintang (0 hingga 3 menyala).
export const starRow = (n, big) => `<span class="stars3 ${big ? '' : 'sm'}" aria-label="${n} bintang dari 3">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">${icon('f-star')}</span>`).join('')}</span>`;

// Kad Sertai komuniti: keluar bila admin dah letak link group dalam #admin.
export function communityCard(link) {
  if (!link) return '';
  const wa = /whatsapp|wa\.me/i.test(link), tg = /t\.me|telegram/i.test(link);
  const where = wa ? 'group WhatsApp' : tg ? 'group Telegram' : 'group komuniti';
  return `<section class="panel comm-card"><div class="comm-ic" aria-hidden="true">${icon('f-family')}</div>
    <div class="comm-t"><b>Komuniti Masta Chess</b><small>Sertai ${where} untuk tips, cabaran mingguan dan kenal pemain lain.</small></div>
    <a class="btn primary" href="${link.replace(/"/g, '%22')}" target="_blank" rel="noopener noreferrer">Sertai</a></section>`;
}
