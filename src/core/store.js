// Progress disimpan dalam browser (localStorage). Key kekal 'perangkap.v1' supaya progress lama tak hilang.
import { LESSONS, ENDGAMES, TARGET, byId, isRep } from './data.js';
const FIRST = (LESSONS.find(isRep) || LESSONS[0]).id;

// ───────── Profil ─────────
// Satu device boleh ada beberapa profil (contoh: ayah dan anak-anak). Setiap profil simpan progress dalam key sendiri.
// Profil pertama guna key lama 'perangkap.v1'.
const PKEY = 'masta.profiles';
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const COLORS = ['#F3A6C8', '#9BD3B5', '#F5C45E', '#9DB7F5', '#F0957A', '#C6A7F5', '#7FD6E0'];
export const PROF = (() => {
  const p = readJSON(PKEY);
  if (p && Array.isArray(p.list) && p.list.length) { if (!p.list.find((x) => x.id === p.active)) p.active = p.list[0].id; return p; }
  return { active: 'p1', list: [{ id: 'p1', key: 'perangkap.v1', color: COLORS[3] }] };
})();
const saveProf = () => { try { localStorage.setItem(PKEY, JSON.stringify(PROF)); } catch (e) { /* tak apa */ } };
export const KEY = PROF.list.find((x) => x.id === PROF.active).key;
// Senarai profil dengan nama dan rating puzzle (dibaca terus dari simpanan setiap profil).
export function localTraining(owner, kid) {
  const p=PROF.list.find(x=>x.owner===owner && x.kid===kid);
  if(!owner||!kid||!p)return null;
  const s=p.id===PROF.active ? store : readJSON(p.key);
  return s?.focusTraining?.days || null;
}
export function profiles() {
  return PROF.list.map((x) => {
    const s = x.id === PROF.active ? store : readJSON(x.key) || {};
    return { id: x.id, color: x.color || COLORS[0], name: (s.name || '').trim(), rating: s.pz && s.pz.n ? s.pz.r : null, active: x.id === PROF.active, user: x.user || '' };
  });
}
const reload = () => { location.hash = '#utama'; location.reload(); };
export function switchProfile(id) {
  if (!PROF.list.find((x) => x.id === id) || id === PROF.active) return;
  PROF.active = id; saveProf(); reload();
}
export function addProfile() {
  if (PROF.list.length >= 8) return false;
  const id = 'p' + Date.now().toString(36);
  PROF.list.push({ id, key: 'masta.' + id, color: COLORS[PROF.list.length % COLORS.length] });
  PROF.active = id; saveProf(); reload();
  return true;
}
export function removeProfile(id) {
  const i = PROF.list.findIndex((x) => x.id === id);
  if (i < 0 || id === PROF.active) return;
  try { localStorage.removeItem(PROF.list[i].key); } catch (e) { /* tak apa */ }
  PROF.list.splice(i, 1); saveProf();
}
export const profColor = () => (PROF.list.find((x) => x.id === PROF.active) || {}).color || COLORS[3];

// ───────── Pautan profil dengan akaun cloud (lihat core/cloud.js) ─────────
// Profil yang dipautkan ada { kid, user, owner }: id anak dalam Supabase, username, dan id akaun parent.
export const activeProf = () => PROF.list.find((x) => x.id === PROF.active);
export const profileForKid = (kid) => PROF.list.find((x) => x.kid === kid);
export function linkProfile(id, link) {
  const p = PROF.list.find((x) => x.id === id);
  if (!p) return;
  delete p.kid; delete p.user; delete p.owner;
  if (link) Object.assign(p, { kid: link.kid, user: link.user, owner: link.owner });
  saveProf();
}
// Profil baru untuk anak dari cloud. data = progress dari cloud (atau null untuk mula baru). Terus aktif.
export function addKidProfile(link, data) {
  if (PROF.list.length >= 14) return false;
  const id = 'k' + Date.now().toString(36);
  const key = 'masta.' + id;
  try { localStorage.setItem(key, JSON.stringify(data || { name: link.name || link.user })); } catch (e) { return false; }
  PROF.list.push({ id, key, color: COLORS[PROF.list.length % COLORS.length], kid: link.kid, user: link.user, owner: link.owner });
  PROF.active = id; saveProf(); reload();
  return true;
}
// Buang profil (dan progress dalam device) lepas log keluar. Progress dah selamat dalam cloud.
// Kalau semua profil dibuang, buat satu profil kosong supaya app tetap boleh guna.
export function dropProfiles(ids, to) {
  for (const id of ids) {
    const p = PROF.list.find((x) => x.id === id);
    if (p) { try { localStorage.removeItem(p.key); } catch (e) { /* tak apa */ } }
  }
  PROF.list = PROF.list.filter((x) => !ids.includes(x.id));
  if (!PROF.list.length) { const id = 'p' + Date.now().toString(36); PROF.list.push({ id, key: 'masta.' + id, color: COLORS[3] }); }
  if (!PROF.list.some((x) => x.id === PROF.active)) PROF.active = PROF.list[0].id;
  saveProf();
  location.hash = to || '#utama'; location.reload();
}
export const ownedProfiles = (owner) => PROF.list.filter((x) => x.owner === owner);
// Ganti progress profil aktif dengan data dari cloud, lepas tu muat semula page.
export function replaceActive(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { return false; }
  location.reload();
  return true;
}

export const store = {
  prog: {}, last: FIRST, level: 3, script: true, days: {},
  pz: { r: 1000, n: 0, ok: 0, seen: {}, fail: [] }, eg: {}, lastEg: ENDGAMES[0].id,
  coach: { tone: 'gentle', voice: true, vname: '', guide: false },
  basics: {}, wins: {}, sound: true, games: [], acc: {}, mypz: {},
};
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* tak apa */ }
if (!store.coach || typeof store.coach !== 'object') store.coach = { tone: 'gentle', voice: true, vname: '', guide: false };
if (!byId[store.last]) store.last = FIRST;
// Data yang ditambah kemudian: pastikan wujud untuk progress lama.
if (!store.pz.win) store.pz.win = {};
if (!store.basics) store.basics = {};
// Dulu pelajaran strategi Good bishop dan bad bishop guna id 'bishop', sama dengan pelajaran asas Bishop (Gajah),
// jadi pelajaran asas tu tak pernah boleh dibuka. Progress lama bawah 'bishop' milik pelajaran strategi: pindah ke 'goodbishop'.
if (!store.migGB) {
  if (store.basics.bishop) { store.basics.goodbishop = Math.max(store.basics.goodbishop || 0, store.basics.bishop); delete store.basics.bishop; }
  store.migGB = 1;
}
if (!store.wins) store.wins = {};
if (!Array.isArray(store.games)) store.games = [];
if (!store.acc) store.acc = {};
if (!store.mypz) store.mypz = {};

// onSave: cloud.js daftar fungsi untuk hantar progress ke cloud bila ada perubahan.
let saveHook = null;
export const onSave = (fn) => { saveHook = fn; };
export const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* tak apa */ }
  if (saveHook) saveHook();
};
export const statusOf = (L) => { const p = store.prog[L.id]; return !p || !p.runs ? 'new' : p.perfect >= 2 ? 'full' : 'half'; };
export const STATUS_NAME = { new: 'Belum cuba', half: 'Tengah belajar', full: 'Dah hafal' };
export const doneIn = (ls) => ls.filter((L) => statusOf(L) === 'full').length;

const dayKey = (d) => (d || new Date()).toLocaleDateString('sv');
// Minggu semasa: tarikh hari Isnin (sama macam ranking dalam Supabase).
export const weekKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); };
export const today = () => store.days[dayKey()] || (store.days[dayKey()] = { puz: 0, drill: 0, game: 0, end: 0 });
export const bump = (k) => { today()[k]++; save(); };
// Streak: lihat src/core/streak.js dan reward.js (store.sk).
export const nextTask = () => Object.keys(TARGET).find((k) => today()[k] < TARGET[k]);

// ───────── Ulangan berjadual (spaced repetition) ─────────
// Practice bersih: line naik satu kotak, ulang lepas 1, 3, 7, 14, 30, 60 hari. Silap: balik ke kotak 0, ulang esok.
export const GAPS = [1, 3, 7, 14, 30, 60];
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
export function scheduleLine(id, clean) {
  const p = store.prog[id] || (store.prog[id] = { runs: 0, perfect: 0 });
  p.box = clean ? Math.min((p.box || 0) + 1, GAPS.length) : 0;
  p.due = addDays(clean ? GAPS[p.box - 1] : 1);
  save();
  return clean ? (GAPS[p.box - 1] === 1 ? 'esok' : `${GAPS[p.box - 1]} hari lagi`) : 'esok';
}
export const dueLines = (list) => list.filter((L) => { const p = store.prog[L.id]; return p && p.due && p.due <= dayKey(); });

// Puzzle yang salah: keluar balik ikut jadual yang sama. Lepas tiga kali bersih, keluar dari senarai ulang.
export function schedulePuzzle(id, clean) {
  const q = store.pz.rev || (store.pz.rev = {});
  if (!clean) { q[id] = { box: 0, due: addDays(1) }; save(); return; }
  if (!q[id]) return;
  q[id].box++;
  if (q[id].box >= 3) delete q[id]; else q[id].due = addDays(GAPS[q[id].box]);
  save();
}
// Puzzle dari silap kau sendiri (game lawan bot atau import): jadual sama. Lepas 4 kali bersih, dianggap dah faham.
export function scheduleMine(id, clean) {
  const q = store.mypz[id];
  if (!q) return;
  q.box = clean ? (q.box || 0) + 1 : 0;
  q.due = addDays(clean ? GAPS[Math.min(q.box, GAPS.length) - 1] : 1);
  if (clean && q.box >= 4) q.done = 1; else delete q.done;
  save();
}
export const dueMine = () => Object.entries(store.mypz).filter(([, v]) => !v.done && v.due <= dayKey()).map(([k]) => k);
export const duePuzzles = () => Object.entries(store.pz.rev || {}).filter(([, v]) => v.due <= dayKey()).map(([k]) => k);

// ───────── Backup dan restore ─────────
// Progress cuma dalam browser. Backup = fail JSON yang boleh dipulihkan dalam browser atau phone lain.
export function backupFile() {
  const data = { app: 'masta-chess', v: 1, saved: new Date().toISOString(), store };
  return new Blob([JSON.stringify(data)], { type: 'application/json' });
}
export function restoreFrom(text) {
  let d;
  try { d = JSON.parse(text); } catch (e) { return 'Fail ni bukan backup Masta Chess.'; }
  const s = d && d.app === 'masta-chess' ? d.store : null;
  if (!s || typeof s !== 'object' || !s.pz || !s.prog) return 'Fail ni bukan backup Masta Chess.';
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { return 'Browser tak benarkan simpan. Cuba lagi.'; }
  return '';
}
