// Butang akaun yang nampak kat setiap tempat: Log masuk / Daftar bila belum masuk,
// atau butang akaun dengan menu (siapa main, Akaun, Profil, Privasi, Log keluar) bila dah masuk.
// Dipakai kat sidebar (desktop) dan bar atas page Utama (phone dan desktop).
import { esc } from './util.js';
import { icon } from './ui.js';
import { profColor, activeProf } from './store.js';
import { initial } from './profile.js';
import { session, showPhone, syncState, kidsCache, listKids, playAs, logout } from './cloud.js';

export const menuOpen = () => !!OPEN;
// Bekas untuk butang akaun: main.js kemas kini isi dia bila status akaun atau cloud berubah.
export const acctSlot = (where) => `<div class="acct-slot" data-where="${where}">${acctButtons(where)}</div>`;
export function refreshSlots() {
  if (OPEN) return;
  document.querySelectorAll('.acct-slot').forEach((el) => { el.innerHTML = acctButtons(el.dataset.where); });
}
export function acctButtons(where) {
  const ses = session();
  if (!ses) {
    return `<div class="acct-auth ${where}"><a class="btn small ghost" href="#masuk">Log masuk</a><a class="btn small primary" href="#daftar">Daftar</a></div>`;
  }
  const st = syncState();
  const who = st.linked ? '@' + st.user : ses.name || showPhone(ses.phone);
  const sub = !st.linked ? 'Pilih pemain'
    : st.state === 'offline' || st.state === 'err' ? 'Belum disimpan'
      : st.state === 'sending' || st.dirty ? 'Menyimpan…' : 'Disimpan';
  const warn = st.linked && (st.state === 'offline' || st.state === 'err');
  return `<button class="acct-btn ${where} ${warn ? 'warn' : ''}" data-act="acctmenu" aria-haspopup="menu" aria-expanded="false" title="Akaun">
    <span class="avatar" style="background:${profColor()}">${esc(initial())}</span>
    <span class="acct-txt"><b>${esc(who)}</b><small>${st.linked ? icon('cloud') : ''}${sub}</small></span>${icon('down')}</button>`;
}

// ───────── Menu ─────────
let OPEN = null;
let askOut = false;
function menuHtml() {
  const ses = session();
  if (!ses) return '';
  const kids = kidsCache();
  const here = activeProf();
  const list = kids == null ? '<p class="ap-note">Tengah ambil senarai pemain…</p>'
    : !kids.length ? '<a class="ap-item" href="#akaun" role="menuitem">' + icon('plus') + '<span>Tambah pemain pertama</span></a>'
      : kids.map((k) => {
        const nm = (k.summary && k.summary.name) || k.username;
        const on = here && here.kid === k.id;
        return `<button class="ap-item kid ${on ? 'on' : ''}" role="menuitemradio" aria-checked="${on}" data-act="acctkid" data-id="${k.id}">
          <span class="avatar sm">${esc((nm[0] || '?').toUpperCase())}</span><span class="ap-kid"><b>${esc(nm)}</b><small>@${esc(k.username)}</small></span>${on ? icon('tick') : ''}</button>`;
      }).join('');
  const out = askOut
    ? `<div class="ap-warn"><p>Ada progress belum disimpan ke cloud (takde internet). Log keluar sekarang, progress tu hilang dari device ni.</p>
        <div class="row"><button class="btn small danger" data-act="acctoutforce">Log keluar juga</button><button class="btn small" data-act="acctoutno">Batal</button></div></div>`
    : `<button class="ap-item danger" role="menuitem" data-act="acctout">${icon('logout')}<span>Log keluar</span></button>`;
  return `<div class="ap-head"><span class="avatar">${icon('f-family')}</span><span><b>${esc(ses.name || 'Akaun')}</b><small>${esc(showPhone(ses.phone))}</small></span></div>
    <p class="ap-sec">Siapa main dalam device ni</p>
    <div class="ap-kids">${list}</div>
    <div class="ap-sep"></div>
    <a class="ap-item" role="menuitem" href="#akaun">${icon('f-family')}<span>Akaun dan progress pemain</span></a>
    <a class="ap-item" role="menuitem" href="#profil">${icon('gear')}<span>Profil dan tetapan</span></a>
    <a class="ap-item" role="menuitem" href="#privasi">${icon('f-info')}<span>Privasi dan terma</span></a>
    <div class="ap-sep"></div>
    ${out}`;
}
function place() {
  if (!OPEN) return;
  const { pop, btn } = OPEN;
  if (!document.body.contains(btn)) { closeMenu(); return; }
  const r = btn.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  const side = btn.classList.contains('side');
  let left = side ? r.left : r.right - w;
  left = Math.min(Math.max(8, left), window.innerWidth - w - 8);
  const up = side || r.top > window.innerHeight / 2;
  const top = up ? Math.max(8, r.top - h - 8) : Math.min(r.bottom + 8, window.innerHeight - h - 8);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
}
function refresh() {
  if (!OPEN) return;
  const had = OPEN.pop.contains(document.activeElement);
  OPEN.pop.innerHTML = menuHtml(); place();
  const first = had && OPEN.pop.querySelector('button, a');
  if (first) first.focus({ preventScroll: true });
}
const outside = (e) => { if (OPEN && !OPEN.pop.contains(e.target) && !OPEN.btn.contains(e.target)) closeMenu(); };
const onKey = (e) => { if (e.key === 'Escape') { const b = OPEN && OPEN.btn; closeMenu(); if (b) b.focus(); } };
export function closeMenu() {
  if (!OPEN) return;
  OPEN.pop.remove();
  OPEN.btn.setAttribute('aria-expanded', 'false');
  OPEN = null; askOut = false;
  document.removeEventListener('pointerdown', outside, true);
  document.removeEventListener('keydown', onKey);
  window.removeEventListener('resize', place);
}
export function toggleMenu(btn) {
  if (OPEN) { const same = OPEN.btn === btn; closeMenu(); if (same) return; }
  if (!session()) return;
  const pop = document.createElement('div');
  pop.className = 'acct-pop';
  pop.setAttribute('role', 'menu');
  pop.innerHTML = menuHtml();
  document.body.appendChild(pop);
  OPEN = { pop, btn };
  btn.setAttribute('aria-expanded', 'true');
  place();
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', place);
  const first = pop.querySelector('button, a');
  if (first) first.focus({ preventScroll: true });
  listKids().then(refresh).catch(() => { if (kidsCache() == null) refresh(); });
}
window.addEventListener('hashchange', closeMenu);

export const ACCT_ACTIONS = {
  acctmenu: (t) => toggleMenu(t),
  acctkid: async (t) => {
    const k = (kidsCache() || []).find((x) => x.id === t.dataset.id);
    const here = activeProf();
    if (!k || (here && here.kid === k.id)) { closeMenu(); return; }
    t.disabled = true;
    try { await playAs(k); } catch (e) { t.disabled = false; }
  },
  acctout: async () => {
    try { await logout(false); } catch (e) { if (e.code === 'unsynced') { askOut = true; refresh(); } }
  },
  acctoutforce: () => logout(true),
  acctoutno: () => { askOut = false; refresh(); },
};
