// Sambung streak.js dan badges.js dengan app: rekod aktiviti, beri lencana, tunjuk notis kecil (toast).
// Page panggil act(...) bila satu aktiviti siap. Semua disimpan dalam store.sk (streak) dan store.badges (lencana),
// jadi ikut sync cloud yang sedia ada.
import { store, save } from './store.js';
import { BASICS } from '../basics.js';
import { BOTS } from './bots.js';
import { record, view, migrate, mytDate } from './streak.js';
import { award, badgeById } from './badges.js';
import { esc } from './util.js';

// Keadaan streak profil aktif. Kali pertama: sambung streak lama (store.days) dan beri lencana lama secara senyap.
export function sk() {
  if (!store.sk || typeof store.sk !== 'object' || store.sk.v !== 1) {
    store.sk = migrate(store.days, Date.now());
    store.badges = store.badges && typeof store.badges === 'object' ? store.badges : {};
    award(store.badges, ctx(), mytDate(Date.now()));
    save();
  }
  return store.sk;
}
export const streakView = () => view(sk(), Date.now());

// Konteks untuk syarat lencana, dari progress profil.
export function ctx(extra) {
  const prog = Object.values(store.prog || {});
  const days = Object.values(store.days || {});
  return {
    sk: store.sk,
    lines: prog.filter((p) => p && p.runs).length,
    linesDone: prog.filter((p) => p && p.runs && p.perfect >= 2).length,
    basicsDone: BASICS.filter((b) => store.basics && store.basics[b.id]).length,
    basicsTotal: BASICS.length,
    pzSolved: Object.keys((store.pz && store.pz.win) || {}).length,
    endDone: Object.keys(store.eg || {}).filter((k) => store.eg[k]).length,
    games: days.reduce((a, x) => a + ((x && x.game) || 0), 0),
    botsWon: Object.keys(store.wins || {}).filter((k) => store.wins[k] > 0).map(Number),
    botLevels: BOTS.map((b) => b.lv),
    knightMate: false, friends: 0, weekRank: 0, weekPlayers: 0,
    ...(extra || {}),
  };
}
// Semak lencana baru. extra: maklumat dari luar progress (ranking kawan, mate dengan kuda).
export function checkBadges(extra, quiet) {
  sk();
  const got = store.badges || (store.badges = {});
  const fresh = award(got, ctx(extra), mytDate(Date.now()));
  if (fresh.length) { save(); if (!quiet) fresh.forEach((id, i) => setTimeout(() => toast('Lencana baru', badgeById[id].name, 'badge'), 400 + i * 1600)); }
  return fresh;
}

// Rekod satu aktiviti siap. Lihat record() dalam streak.js untuk bentuk ev.
export function act(ev, extra) {
  const s = sk();
  const was = s.cur;
  const r = record(s, ev, Date.now());
  save();
  if (r.repaired) toast('Streak dipulihkan', `${s.cur} hari. Hebat, kau tak putus asa!`, 'fire');
  else if (r.up) toast(s.cur === 1 && was === 0 ? 'Streak bermula' : 'Streak hari ini dijaga', `Streak ${s.cur} hari`, 'fire');
  if (r.freeze) setTimeout(() => toast('Dapat freeze', 'Freeze selamatkan streak kau kalau terlepas sehari.', 'ice'), 1200);
  checkBadges(extra);
  return r;
}

// Berita streak (freeze dipakai, streak putus) yang belum ditunjuk. Dibaca sekali je.
export function takeNews() {
  const s = sk();
  const n = s.news.splice(0);
  if (n.length) save();
  return n;
}

// ───────── Toast ─────────
let box = null;
export function toast(head, text, kind) {
  if (typeof document === 'undefined') return;
  if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = 'toast t-' + (kind || 'ok');
  el.innerHTML = `<b>${esc(head)}</b>${text ? `<span>${esc(text)}</span>` : ''}`;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 3600);
}
