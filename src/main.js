// Titik mula app. Daftar page, sambung event, mula router.
// Nak tambah page baru: buat fail dalam src/pages/, import kat sini, masukkan dalam register(),
// dan tambah link dalam NAV kalau nak ia muncul dalam menu.
import { Chess } from 'chess.js';
import { $, esc } from './core/util.js';
import { store, nextTask } from './core/store.js';
import { B } from './core/board.js';
import { S, register, route, render, navigate, setGate } from './core/app.js';
import { loadVoices } from './core/voice.js';
import { icon } from './core/ui.js';
import { eloNow, playerName } from './core/profile.js';
import logoKnight from './assets/logo-knight.png';
import home from './pages/home.js';
import openings, { openCat } from './pages/openings.js';
import lesson, { openLesson, practiceCat, nextDrill, reviewNext } from './pages/lesson.js';
import puzzle from './pages/puzzle.js';
import pstages from './pages/pstages.js';
import play from './pages/play.js';
import endgame, { endgameList, nextEndgame } from './pages/endgame.js';
import guide from './pages/guide.js';
import profil from './pages/profil.js';
import akaun from './pages/akaun.js';
import { masuk, daftar, privasi } from './pages/auth.js';
import admin from './pages/admin.js';
import pro, { lockPage } from './pages/pro.js';
import lagi from './pages/lagi.js';
import ranking from './pages/ranking.js';
import { lockFor, proStart, isPro } from './core/pro.js';
import { cloudStart, syncState, flush, checkRemote, session, activeLink } from './core/cloud.js';
import { acctSlot, refreshSlots, ACCT_ACTIONS } from './core/acct.js';
import analysis from './pages/analysis.js';
import games from './pages/games.js';
import course from './pages/course.js';
import duo from './pages/duo.js';
import scan from './pages/scan.js';
// Buku ditutup buat masa ni. Nak buka semula: import books dari './pages/books.js', masukkan dalam register()
// dan NAV, dan pulangkan link #buku dalam home.js, lagi.js dan champs.js.
import calc from './pages/calc.js';
import champ, { champList } from './pages/champs.js';
import basics from './pages/basics.js';
import lencana from './pages/lencana.js';
import kawan from './pages/kawan.js';
import vs from './pages/vs.js';
import vsgame from './pages/vsgame.js';
import { vsStart, vsBadge } from './core/vs.js';
import path from './pages/path.js';
import { goStep, nextStep } from './path.js';
import { initPwa, install, hideInstall } from './core/pwa.js';
import { save } from './core/store.js';
import { act, streakView, sk } from './core/reward.js';
import { LESSONS, ENDGAMES } from './core/data.js';
import { PZD, loadPZ } from './core/pz.js';
import { BOTS, botMove } from './core/bots.js';
import { engineSearch } from './core/engine.js';

// Urutan penting: page pertama ialah default bila hash tak dikenali.
register(home, lencana, kawan, vs, vsgame, path, basics, openings, course, lesson, puzzle, pstages, scan, calc, play, duo, analysis, games, endgameList, endgame, champList, champ, akaun, masuk, daftar, privasi, guide, profil, admin, pro, lockPage, lagi, ranking);
// Benda Pro yang dibuka tanpa Pro: router tunjuk page kunci (src/pages/pro.js).
setGate(lockFor, lockPage);

// Menu: rail kiri (desktop) dan tab bawah (phone). `mobile: false` = tak masuk tab bawah.
const NAV = [
  { tab: 'utama', href: 'utama', ic: 'f-home', name: 'Utama' },
  { tab: 'laluan', href: 'laluan', ic: 'f-stairs', name: 'Laluan' },
  { tab: 'opening', href: 'opening', ic: 'f-book', name: 'Opening' },
  { tab: 'puzzle', href: 'puzzle', ic: 'f-puzzle', name: 'Puzzle' },
  { tab: 'play', href: 'main', ic: 'f-play', name: 'Main' },
  { tab: 'vs', href: 'vs', ic: 'f-play', name: 'VS kawan', mobile: false, badge: true },
  { tab: 'end', href: 'endgame', ic: 'f-trophy', name: 'Endgame', mobile: false },
  { tab: 'juara', href: 'juara', ic: 'f-star', name: 'Juara', mobile: false },
  { tab: 'ranking', href: 'ranking', ic: 'f-chart', name: 'Ranking', mobile: false },
  { tab: 'pro', href: 'pro', ic: 'f-crown', name: 'Pro', mobile: false, pro: true },
  { tab: 'akaun', href: 'akaun', ic: 'f-family', name: 'Akaun', mobile: false },
  { tab: 'panduan', href: 'panduan', ic: 'f-info', name: 'Panduan', mobile: false },
  // Phone sahaja: tab terakhir untuk akaun, Pro dan semua page lain (src/pages/lagi.js).
  { tab: 'lagi', href: 'lagi', ic: 'menu', name: 'Lagi', desktop: false },
];
// Tema (Malam atau Siang) untuk device ni, bukan setiap profil.
try { const th = localStorage.getItem('masta.theme'); if (th === 'light') document.documentElement.dataset.theme = 'light'; } catch (e) { /* tak apa */ }
$('#nav').innerHTML = `<a class="brand" href="#utama" aria-label="Masta Chess, ke Utama"><img class="brand-knight" src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></a>
  <div class="nav-links">${NAV.map((n) => `<a href="#${n.href}" data-tab="${n.tab}" class="${n.mobile === false ? 'desk-only' : ''}${n.desktop === false ? 'mob-only' : ''}${n.pro ? ' nav-pro' : ''}">${icon(n.ic)}<span>${n.name}</span>${n.badge || n.tab === 'lagi' ? '<i class="nav-badge" hidden></i>' : ''}</a>`).join('')}</div>
  <div class="nav-foot" id="nav-foot"></div>`;
// Bahagian bawah sidebar: Elo (atau rating puzzle) dan kata semangat.
// Kad kecil kat sidebar: pemain yang tengah main dan rating dia. Dah log masuk tapi belum pilih pemain: "Siapa main?".
// Rating puzzle = rating dari puzzle dalam Masta (mula 1000), bukan Elo chess.com. Kalau pemain catat Elo sendiri, Elo yang keluar.
function navFoot() {
  const deco = '<span class="nav-deco cg-wrap" aria-hidden="true"><piece class="king white"></piece><piece class="pawn white"></piece></span>';
  if (session() && !activeLink()) {
    $('#nav-foot').innerHTML = `${deco}<a class="elo-card who" href="#utama"><span>${icon('f-family')}Belum pilih pemain</span><b>Siapa main?</b></a>${acctSlot('side')}`;
    return;
  }
  const e = eloNow(), nm = playerName();
  const tr = e.trend > 0 ? icon('up', 'up') : e.trend < 0 ? icon('down', 'down') : '';
  const tip = e.label === 'Elo kau' ? 'Elo yang kau catat dalam Tetapan' : 'Rating dari puzzle dalam Masta Chess (mula 1000), bukan Elo chess.com. Catat Elo sebenar kau dalam Tetapan.';
  $('#nav-foot').innerHTML = `${deco}
    <a class="elo-card" href="#profil" title="${tip}"><span>${icon('f-chart')}${nm ? `${esc(nm)} · ${e.label.toLowerCase()}` : e.label}</span><b>${e.v}${tr}</b></a>
    ${acctSlot('side')}`;
}
window.addEventListener('masta:profile', navFoot);
// Status Pro berubah (approve, tarik balik, log masuk akaun Pro): semak kunci semula untuk page sekarang.
window.addEventListener('masta:pro', () => {
  document.body.classList.toggle('is-pro', isPro());
  navFoot();
  // Route semula hanya bila kunci berubah untuk page ni (baru dapat Pro, atau Pro ditarik balik). Kalau tak, render je,
  // supaya game atau puzzle yang tengah jalan tak dimulakan semula.
  const h = location.hash.replace(/^#/, '');
  if (S.page === lockPage ? !lockFor(h) : !!lockFor(h)) route(true); else render();
});
// Status akaun atau cloud berubah: kemas kini butang akaun, dan page Akaun kalau tengah buka.
window.addEventListener('masta:cloud', () => { refreshSlots(); navFoot(); if (S.page && (S.page.id === 'akaun' || S.page.id === 'utama')) render(); });

// VS: nombor cabaran baru dan game giliran kau, kat menu (VS kawan kat laptop, Lagi kat phone). Utama tunjuk kad.
window.addEventListener('masta:vs', () => {
  const n = vsBadge();
  for (const el of document.querySelectorAll('.nav-badge')) { el.hidden = !n; el.textContent = n > 9 ? '9+' : String(n || ''); }
  if (S.page && (S.page.id === 'utama' || S.page.id === 'lagi')) render();
});

// Butang harian: Utama → latihan yang sesuai.
function go(k) {
  if (k === 'puz') navigate('puzzle');
  else if (k === 'drill') nextDrill();
  else if (k === 'game') navigate('main', { fresh: true });
  else if (k === 'end') navigate('e-' + nextEndgame());
}

// Action yang boleh dipanggil dari mana-mana page.
const GLOBAL = {
  open: (t) => openLesson(t.dataset.id, t.dataset.m),
  practice: (t) => practiceCat(t.dataset.cat),
  opencat: (t) => openCat(t.dataset.cat),
  go: (t) => go(t.dataset.k),
  resume: () => go(nextTask() || 'puz'),
  flip: () => { B.flip = !B.flip; render(); },
  // Laluan belajar
  start: (t) => {
    const nm = document.getElementById('nm');
    if (nm && nm.value.trim()) store.name = nm.value.trim().slice(0, 20);
    store.start = t.dataset.v;
    if (t.dataset.v === 'zero' && !store.pz.n) store.pz.r = 700;
    // Onboarding langkah terakhir: ajak simpan progress dalam akaun (home.js saveScreen). Dah log masuk: terus mula.
    store.onb = session() ? 'done' : 'save';
    save(); render(); window.scrollTo(0, 0);
  },
  step: (t) => goStep(t.dataset.id),
  pathnext: () => { const s = nextStep(); goStep(s && s.id); },
  // Ulangan berjadual
  revlines: () => reviewNext(),
  revpuz: () => navigate('puzzle', { retry: true }),
  revmine: () => navigate('puzzle-silap'),
  // Akaun (menu akaun, tukar anak, log keluar)
  ...ACCT_ACTIONS,
  // PWA
  install: () => install(),
  noinstall: () => { hideInstall(); render(); },
};

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  if (!t || t.tagName === 'INPUT' || t.tagName === 'SELECT') return;
  const a = t.dataset.act;
  const fn = (S.page && S.page.actions && S.page.actions[a]) || GLOBAL[a];
  if (fn) { e.preventDefault(); fn(t); }
});
const onInput = (e) => { if (S.page && S.page.onInput && e.target.matches('input, select')) S.page.onInput(e.target); };
document.addEventListener('input', (e) => { if (e.target.type !== 'checkbox' && e.target.type !== 'file' && e.target.tagName !== 'SELECT') onInput(e); });
document.addEventListener('change', (e) => { if (e.target.type === 'checkbox' || e.target.type === 'file' || e.target.tagName === 'SELECT') onInput(e); });
document.addEventListener('keydown', (e) => {
  // Enter dalam kotak isi borang: tekan butang yang ditanda dengan data-enter.
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) {
    const b = document.querySelector(`[data-act="${e.target.dataset.enter}"]`);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
    return;
  }
  if (e.target.matches && e.target.matches('input, select, textarea')) return;
  if (S.page && S.page.onKey) S.page.onKey(e);
});
window.addEventListener('hashchange', () => { route(); navFoot(); });

if ('speechSynthesis' in window) { loadVoices(); window.speechSynthesis.onvoiceschanged = () => { loadVoices(); if (S.page && S.page.id === 'play') render(); }; }

if (__DEBUG__) {
  window.__chess = { Chess };
  window.__app = { S, store, LESSONS, ENDGAMES, PZD, loadPZ, navigate, pages: { lesson, puzzle, play, duo, scan, calc, champ, endgame, basics, analysis, akaun, vs, vsgame }, cloud: { flush, checkRemote, syncState, session, save }, reward: { act, streakView, sk }, auth: { masuk, daftar }, bots: { BOTS, botMove }, engine: { engineSearch }, B };
}
initPwa(() => render());
document.body.classList.toggle('is-pro', isPro());
route();
navFoot();
cloudStart();
proStart();
vsStart();
