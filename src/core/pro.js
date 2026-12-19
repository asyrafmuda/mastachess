// Masta Pro: RM19 sekali bayar (harga dari public_settings), seumur hidup, untuk satu akaun (semua pemain dalam akaun tu).
// Cara bayar: scan QR, bayar, upload resit dalam #pro. Admin approve dalam #admin (supabase/pro.sql).
//
// Status Pro disimpan dalam browser (masta.pro) supaya Pro jalan tanpa internet. Bila ada internet,
// app semak semula dengan Supabase (my_pro): Pro yang ditarik balik hilang, Pro baru muncul.
//
// Apa yang percuma dan apa yang Pro: semua dalam FREE dan lockFor() di bawah. Tukar kat sini je.
import { store, today, save } from './store.js';
import { esc } from './util.js';
import { icon } from './ui.js';
import { byId, catById, EG } from './data.js';
import { FOCUS_PICK } from './level.js';
import { botByLv } from './bots.js';
import { CHAMPS } from '../champions.js';
import { TAHAP } from '../path.js';
import { session, rpc, uploadFile, publicSettings, publicUrl, refreshCommunity } from './cloud.js';

// ───────── Apa yang percuma ─────────
export const FREE = {
  puz: 20, // puzzle sehari (semua mod dikira)
  cats: [...FOCUS_PICK.putih, ...FOCUS_PICK.hitam, 'base', 'white', 'black', 'safe'], // 4 opening disyorkan, asas, trap, elak trap
  bot: 4, // bot level 1 hingga 4 (sampai 1100)
  eg: 1, // endgame level 1 (Mate asas)
  stage: 3, // stage puzzle level 1 hingga 3 setiap tema
  kira: 1, // Kira dalam kepala level 1
  juara: CHAMPS[0].id, // satu game juara dunia
  strategy: 2, // dua pelajaran strategi pertama
};
const STRATEGY = (TAHAP.find((t) => t.id === 'strategi') || { steps: [] }).steps.map((s) => s.id.replace(/^b-/, ''));

// ───────── Status ─────────
const KEY = 'masta.pro';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { /* tak apa */ } };
const tell = () => window.dispatchEvent(new Event('masta:pro'));

// Status akaun yang tengah login (dari cache). null kalau belum login atau belum pernah semak.
export function proState() {
  const s = session(), c = read();
  return s && c && c.uid === s.uid ? c : null;
}
// Versi debug (dist/debug.html) je: window.__proTest = true/false untuk test rupa Pro tanpa akaun. Dibuang dalam build biasa.
export const isPro = () => (__DEBUG__ && window.__proTest != null ? !!window.__proTest : !!(proState() || {}).pro);
// Harga semasa. Lepas harga launch tamat, guna harga biasa terus (walaupun setting dalam cache belum dikemas kini).
const endAt = () => { const t = Date.parse(publicSettings().end || ''); return Number.isFinite(t) ? t : 0; };
export const PRICE = () => {
  const ps = publicSettings(), e = endAt();
  return e && Date.now() >= e && ps.full ? ps.full : ps.price || '19';
};
// Harga launch yang masih jalan: { price, full, end }. null bila takde promo atau dah tamat.
export function promo() {
  const ps = publicSettings(), e = endAt();
  return e && Date.now() < e && +ps.full > +ps.price ? { price: ps.price, full: ps.full, end: e } : null;
}
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
export const promoDate = (t) => { const d = new Date(t); return `${d.getDate()} ${BULAN[d.getMonth()]}`; };
const two = (n) => String(n).padStart(2, '0');
export function leftText(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return `${d ? `${d} hari ` : ''}${two(h)}:${two(m)}:${two(s % 60)}`;
}
// Harga dengan harga biasa dicoret masa launch: "<s>RM39</s> RM19".
export const priceHtml = () => { const p = promo(); return p ? `<s class="was">RM${esc(p.full)}</s> RM${esc(p.price)}` : `RM${esc(PRICE())}`; };
// Countdown yang dikemas kini setiap saat oleh proStart() (tak perlu render semula).
export const countdown = () => { const p = promo(); return p ? `<span class="cd" data-cd="${p.end}">${leftText(p.end - Date.now())}</span>` : ''; };
// Jalur harga launch: page Pro, page kunci, page Lagi.
export function promoBar(cls = '') {
  const p = promo();
  if (!p) return '';
  return `<div class="promo-bar ${cls}">${icon('bolt')}<span><b>Harga launch: <s>RM${esc(p.full)}</s> RM${esc(p.price)}</b><small>Untuk pengguna awal. Naik ke RM${esc(p.full)} lepas ${promoDate(p.end)}. Tamat dalam ${countdown()}</small></span></div>`;
}

// Semak status Pro dengan Supabase. Akaun belum Pro: setiap kali app dibuka; dah Pro: sekali sehari.
let busy = null;
export async function refreshPro(force) {
  const s = session();
  if (!s) return null;
  const c = proState();
  if (!force && c && c.pro && Date.now() - (c.at || 0) < 24 * 3600 * 1000) return c;
  if (busy) return busy;
  busy = (async () => {
    try {
      const j = await rpc('my_pro');
      const was = isPro();
      const next = { uid: s.uid, pro: !!j.pro, since: j.since || null, request: j.request || null, at: Date.now() };
      write(next);
      if (was !== next.pro || JSON.stringify((c || {}).request || null) !== JSON.stringify(next.request)) tell();
      return next;
    } finally { busy = null; }
  })();
  return busy;
}

// Hantar resit: upload file ke receipts/<uid>/, lepas tu daftar permintaan.
export async function sendReceipt(file, note) {
  const s = session();
  if (!s) throw new Error('Log masuk dulu.');
  const ext = (/\.(jpe?g|png|webp|heic|heif|pdf)$/i.exec(file.name || '') || [, ''])[1].toLowerCase() || (file.type === 'application/pdf' ? 'pdf' : 'jpg');
  const path = `${s.uid}/${Date.now().toString(36)}.${ext}`;
  await uploadFile('receipts', path, file);
  const j = await rpc('pro_request', { receipt: path, note: String(note || '').slice(0, 200) });
  write({ uid: s.uid, pro: !!j.pro, since: j.since || null, request: j.request || null, at: Date.now() });
  tell();
  return j;
}
export const qrUrl = () => publicUrl('masta-public', publicSettings().qr);

// Mula: semak status bila app dibuka dan bila kembali ke app.
let cdTimer = 0;
function tickCountdown() {
  const els = document.querySelectorAll('[data-cd]');
  if (!els.length) return;
  let over = false;
  for (const el of els) { const ms = +el.dataset.cd - Date.now(); if (ms <= 0) over = true; el.textContent = leftText(ms); }
  // Harga launch baru tamat: ambil harga baru dan lukis semula.
  if (over) refreshCommunity(true).catch(() => {}).finally(tell);
}
export function proStart() {
  if (!cdTimer) cdTimer = setInterval(tickCountdown, 1000);
  refreshPro().catch(() => {});
  refreshCommunity().catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshPro().catch(() => {}); });
  window.addEventListener('masta:cloud', () => { const c = read(), s = session(); if (s && (!c || c.uid !== s.uid)) refreshPro().catch(() => {}); });
}

// ───────── Corong (untuk admin) ─────────
// Tarikh pertama pemain ni jumpa kunci Pro ('lock') dan buka page Pro ('pro'). Disimpan dalam progress,
// jadi pemain yang log masuk ikut sync ke Supabase dan dikira dalam admin_funnel() (supabase/funnel.sql).
export function markFunnel(k) {
  if (isPro()) return;
  const f = store.funnel || (store.funnel = {});
  if (f[k]) return;
  f[k] = new Date().toLocaleDateString('sv');
  save();
}

// ───────── Kunci ─────────
export const freeCat = (cat) => FREE.cats.includes(cat);
export const botLocked = (lv) => !isPro() && lv > FREE.bot;
export const egLocked = (e) => !isPro() && e && e.lv > FREE.eg;
export const stageLocked = (lv) => !isPro() && lv > FREE.stage;
export const kiraLocked = (n) => !isPro() && n > FREE.kira;
export const catLocked = (cat) => !isPro() && !freeCat(cat);
export const juaraLocked = (id) => !isPro() && id !== FREE.juara;
export const basicLocked = (id) => !isPro() && STRATEGY.indexOf(id) >= FREE.strategy;
export const puzLeft = () => (isPro() ? Infinity : Math.max(0, FREE.puz - today().puz));

// Page yang dikunci untuk hash ni: { what, why } atau null. Dipanggil oleh router sebelum page dibuka.
export function lockFor(h) {
  if (isPro()) return null;
  let m;
  if ((m = /^l-(.+)$/.exec(h)) && byId[m[1]] && !freeCat(byId[m[1]].cat)) {
    const L = byId[m[1]], c = catById[L.cat];
    return { what: L.cat === 'gm' ? 'Game GM' : `Opening ${(c && (c.short || c.name)) || L.opening}`, why: 'Semua 45 opening dengan course 5 level, trap dan game GM.' };
  }
  if ((m = /^(?:op|opz)-(.+)$/.exec(h)) && catById[m[1]] && !freeCat(m[1])) {
    const c = catById[m[1]];
    return { what: `Opening ${c.short || c.name}`, why: 'Semua 45 opening dengan course 5 level dan puzzle dari game sebenar.' };
  }
  if ((m = /^e-(.+)$/.exec(h)) && egLocked(EG[m[1]])) return { what: `Endgame: ${EG[m[1]].name}`, why: 'Semua 28 endgame dalam 5 level, dari pawn sampai Lucena dan Philidor.' };
  if ((m = /^juara-([a-z]+)/.exec(h)) && juaraLocked(m[1])) {
    const c = CHAMPS.find((x) => x.id === m[1]);
    return { what: `Game juara: ${c ? c.who : 'juara dunia'}`, why: `Semua ${CHAMPS.length} game juara dunia, dari Morphy sampai Gukesh, dengan mod Teka move.` };
  }
  if (h === 'rush') return { what: 'Puzzle Rush', why: '3 minit, makin lama makin susah. Latihan laju untuk naik rating.' };
  if (h === 'pelan-rapid') return { what: 'Pelan Rapid 1200', why: 'Lima tugas harian ikut silap kau sendiri, peraturan harian dan laporan mingguan Rapid rated.' };
  if (h === 'puzzle-silap') return { what: 'Silap aku', why: 'Setiap blunder dalam game kau jadi puzzle, ulang sampai tak silap lagi.' };
  if ((m = /^pz-.+-(\d+)$/.exec(h)) && stageLocked(+m[1])) return { what: `Stage puzzle level ${m[1]}`, why: `Level ${FREE.stage + 1} hingga 10 untuk setiap tema puzzle.` };
  if ((m = /^kira-(\d+)$/.exec(h)) && kiraLocked(+m[1])) return { what: `Kira dalam kepala level ${m[1]}`, why: 'Semua 4 level latihan kira dan bayang tanpa papan bergerak.' };
  if (/^g-/.test(h)) return { what: 'Review game penuh', why: 'Masta analisis setiap move kau, ketepatan, silap besar dan kenapa.' };
  if ((m = /^b-(.+)$/.exec(h)) && basicLocked(m[1])) return { what: 'Pelajaran middlegame dan strategi', why: 'Semua 14 pelajaran strategi: outpost, open file, passed pawn, plan London dan Caro-Kann.' };
  if (h === 'main' && botLocked(store.level)) { const b = botByLv(store.level); return { what: `Bot ${b.name} (${b.rating})`, why: 'Lawan semua 8 bot sampai Masta Bot 2400.', bot: true }; }
  return null;
}

// ───────── UI kecil ─────────
export const proTag = (cls = '') => `<span class="tag pro ${cls}" title="Masta Pro">PRO</span>`;
export const lockTag = (locked) => (locked ? proTag() : '');
// Senarai kelebihan Pro (page Pro, kad Utama, page kunci).
export const PERKS = [
  ['f-book', 'Semua 45 opening', 'Course 5 level, 297 line, trap dan game GM.'],
  ['f-play', 'Semua 8 bot', 'Dari 1300 sampai Masta Bot 2400, dengan Hint dan sebab.'],
  ['f-puzzle', 'Puzzle tanpa had', 'Rush, semua 10 level Stage, dan Silap aku dari game kau.'],
  ['f-chart', 'Review game penuh', 'Masta gred setiap move dan terangkan kenapa.'],
  ['f-trophy', 'Semua 28 endgame', 'Pawn, rook, piece kecil dan teknik lanjut.'],
  ['f-crown', 'Strategi dan juara dunia', `14 pelajaran middlegame dan ${CHAMPS.length} game juara dunia.`],
  ['f-family', 'Satu bayaran, satu keluarga', 'Semua pemain dalam akaun dapat Pro (sampai 10).'],
];
