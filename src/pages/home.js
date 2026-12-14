// Page Utama. Kali pertama: tanya dah reti main ke belum. Lepas tu: sambutan + target hari ni, langkah seterusnya
// dalam laluan, line terakhir, dan repertoire. Pemain yang masih belajar asas dapat skrin ringkas (kidHome).
import { esc, sideName } from '../core/util.js';
import { LESSONS, ENDGAMES, TARGET, TNAME, GROUPS, byId, catById, lessonsIn, catFen } from '../core/data.js';
import { store, today, streak, nextTask, doneIn, statusOf, STATUS_NAME, dueLines, duePuzzles, dueMine, profColor } from '../core/store.js';
import { icon, mini, meter, pieceIc, ring, communityCard } from '../core/ui.js';
import { TAHAP, START, nextStep, tahapDone } from '../path.js';
import { stepRow, nextCard } from './path.js';
import { installCard } from '../core/pwa.js';
import { isCourse, courseLevel, courseStars } from '../core/course.js';
import { playerName, initial } from '../core/profile.js';
import logoKnight from '../assets/logo-knight.png';
import { acctSlot } from '../core/acct.js';
import { session, communityLink } from '../core/cloud.js';
import { phaseFor } from './lesson.js';
import { opMode, started, FOCUS_PICK, FOCUS_AT } from '../core/level.js';
import { isPro, PRICE, PERKS, puzLeft, FREE, catLocked, lockTag } from '../core/pro.js';

const TASK = {
  puz: { ic: 'f-puzzle', c: 'c-mint', hint: 'Latih mata nampak tactic.' },
  drill: { ic: 'f-chart', c: 'c-mint', hint: 'Ulang line sampai hafal.' },
  game: { ic: 'f-game', c: '', hint: 'Main satu game 16 move ke atas.' },
  end: { ic: 'f-trophy', c: 'c-kaya', hint: 'Satu endgame lawan engine.' },
};

// Bar atas: logo (phone sahaja), dan akaun: Log masuk / Daftar, atau menu akaun.
// Belum log masuk: profil dalam device ni masih ada (avatar je), sebelah butang Log masuk.
function topbar() {
  const nm = playerName();
  const me = session() ? '' : `<a class="me" href="#profil" title="Profil">${`<span class="avatar" style="background:${profColor()}">${esc(initial())}</span>`}<span>${nm ? esc(nm) : 'Profil'}</span></a>`;
  return `<div class="topbar"><a class="top-logo" href="#utama" aria-label="Masta Chess"><img src="${logoKnight}" alt=""><span class="tw"><b>Masta</b><b>Chess</b></span></a>
    <div class="top-right">${isPro() ? `<a class="top-pro on" href="#pro" title="Masta Pro">${icon('f-crown')}<span>PRO</span></a>` : `<a class="top-pro" href="#pro">${icon('f-crown')}<span>Pro RM${PRICE()}</span></a>`}${me}${acctSlot('top')}</div></div>`;
}

// Kali pertama buka: tanya dah reti main ke belum, supaya laluan mula dari tempat yang betul.
function welcome() {
  return `<section class="page home welcome">
    <div class="wl-top">${session() ? '' : '<span>Dah ada akaun?</span><a class="btn small outline" href="#masuk">Log masuk</a>'}</div>
    <div class="wl-brand"><img src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></div>
    <h1>Belajar chess dari kosong sampai rating 1500.</h1>
    <p class="wl-sub">Pelajaran pendek, puzzle dari game sebenar, dan bot yang main macam manusia. Masta tunjuk silap kau dan sebab dia.</p>
    <label class="name-field"><span>Nama kau</span><input id="nm" type="text" maxlength="20" autocomplete="nickname" placeholder="Contoh: Aysar" value="${esc(store.name || '')}"></label>
    <p class="q">Kau dah reti main chess?</p>
    <div class="start-opts">${START.map((o) => `<button class="start-opt" data-act="start" data-v="${o.v}"><b>${esc(o.name)}</b><small>${esc(o.desc)}</small>${icon('next')}</button>`).join('')}</div>
  </section>`;
}

// Kad Masta Pro untuk yang belum Pro: harga, 4 kelebihan, satu butang.
function proCard(kid) {
  if (isPro()) return '';
  const left = puzLeft();
  return `<section class="pro-card ${kid ? 'kid' : ''}">
    <div class="pc-top"><span class="pro-badge">${icon('f-crown')}Masta Pro</span><span class="pc-price"><b>RM${PRICE()}</b><small>sekali bayar, seumur hidup</small></span></div>
    <h2>${kid ? 'Bila dah sedia, buka semua Masta Chess.' : 'Naik rating lebih laju dengan semua latihan terbuka.'}</h2>
    <ul>${PERKS.slice(0, 4).map(([ic, t]) => `<li>${icon(ic)}${t}</li>`).join('')}</ul>
    <div class="pc-act"><a class="btn cta" href="#pro">${icon('f-crown')}Dapatkan Pro</a><small>${left < FREE.puz ? `${left} puzzle percuma lagi hari ni. ` : ''}Untuk semua pemain dalam akaun.</small></div>
  </section>`;
}

// Ulangan berjadual: line dan puzzle yang dah sampai masa ulang hari ni.
function reviewCard() {
  const nl = dueLines(LESSONS).length, np = duePuzzles().length, nm = dueMine().length;
  if (!nl && !np && !nm) return '';
  const parts = [nl && `${nl} line`, np && `${np} puzzle`, nm && `${nm} posisi silap kau`].filter(Boolean).join(', ');
  return `<div class="review-card">${icon('redo')}<span><b>Ulang hari ni</b><small>${parts} dah sampai masa ulang. Ulang sekarang supaya tak lupa.</small></span>
    <span class="rv-act">${nl ? `<button class="btn cta small" data-act="revlines">Ulang line</button>` : ''}${np ? `<button class="btn outline small" data-act="revpuz">Ulang puzzle</button>` : ''}${nm ? `<button class="btn outline small" data-act="revmine">Silap aku</button>` : ''}</span></div>`;
}

// Mod belajar asas: skrin ringkas untuk budak, satu butang besar dan senarai langkah tahap sekarang.
function kidHome(nx) {
  const t = TAHAP[nx.tahap];
  const nm = playerName();
  return `<section class="page home kid">
    ${topbar()}
    <header class="hello-row"><div><p class="hello-sub">${greet()}${nm ? `, ${esc(nm)}` : ''}</p><h1>Jom sambung belajar!</h1></div></header>
    ${nextCard(nx, true)}
    ${reviewCard()}
    ${installCard()}
    <h2 class="sec">Tahap ${nx.tahap + 1}: ${esc(t.name)}</h2>
    <ol class="steplist">${t.steps.map((x) => stepRow(x, nx, false)).join('')}</ol>
    <a class="guide-link" href="#laluan">${icon('f-stairs')}<span><b>Tengok laluan penuh</b><small>${TAHAP.length} tahap, dari kenal piece sampai rating 1500.</small></span>${icon('next')}</a>
    ${proCard(true)}
  </section>`;
}
// Butang line terakhir ikut fasa: Belajar dulu, lepas tu Cuba, baru Practice.
const PH = { learn: ['eye', 'Belajar'], try: ['f-play', 'Cuba'], drill: ['f-bolt', 'Practice'] };
function llAct(L) {
  const ph = phaseFor(L), [ic, nm] = PH[ph];
  return `${ph !== 'learn' ? `<a class="btn" href="#l-${L.id}">${icon('eye')}Belajar</a>` : ''}<button class="btn primary" data-act="open" data-id="${L.id}" data-m="${ph}">${icon(ic)}${nm}</button>`;
}
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 14 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; };

// Satu baris opening dalam senarai repertoire.
function repRow(cat) {
  const c = catById[cat], ls = lessonsIn(cat), done = doneIn(ls), hero = c.hero || ls[0].hero, nm = esc(c.short || c.name);
  const lv = isCourse(cat) ? `Level ${courseLevel(cat)} dari 5, ${courseStars(cat)}/15 bintang` : `${done}/${ls.length} line hafal`;
  const bar = isCourse(cat) ? meter(courseStars(cat), 15) : meter(done, ls.length);
  return `<li><button class="rep-go" data-act="opencat" data-cat="${cat}">${mini(catFen(cat), hero)}<span><b>${nm}${lockTag(catLocked(cat))}</b><small>${lv}</small>${bar}</span></button>
    <button class="btn small" data-act="practice" data-cat="${cat}" aria-label="Practice ${nm}">${icon('bolt')}Practice</button></li>`;
}
// Tiga opening teratas: yang paling banyak progress dulu, kalau sama ikut susunan asal.
const topN = (cats, k) => cats.map((c, i) => ({ c, i, n: lessonsIn(c).filter((L) => statusOf(L) !== 'new').length })).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, k).map((x) => x.c);
// Mod fokus: opening yang dah dimula, kalau takde, yang disyorkan. Putih satu, Hitam dua (lawan 1.e4 dan 1.d4).
function focusCats(g) {
  const pick = (cats, rec) => topN(cats.filter(started), 1)[0] || rec;
  if (g.id === 'putih') return [pick(g.cats, FOCUS_PICK.putih[0])];
  const vs = (v) => g.cats.filter((c) => { const i = catById[c].info || {}; return i.vs === v && !i.extra; });
  return [pick(vs('1.e4'), FOCUS_PICK.hitam[0]), pick(vs('1.d4'), FOCUS_PICK.hitam[1])];
}
const top3 = (cats) => cats.map((c, i) => ({ c, i, n: lessonsIn(c).filter((L) => statusOf(L) !== 'new').length })).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, 3).map((x) => x.c);

export default {
  id: 'utama', tab: 'utama', board: false,
  match: (h) => (h === 'utama' || h === '' ? '' : null),
  render() {
    if (!store.start) return welcome();
    const nx = nextStep();
    if (nx && nx.tahap < 2) return kidHome(nx);
    const d = today(), st = streak(), nt = nextTask();
    const L = byId[store.last] || LESSONS[0];
    const nm = playerName();
    const tasks = Object.keys(TARGET).map((k) => {
      const ok = d[k] >= TARGET[k], T = TASK[k];
      return `<li><button class="tk ${ok ? 'ok' : ''}" data-act="go" data-k="${k}"><span class="tk-ic">${icon(ok ? 'tick' : T.ic)}</span>
        <span class="tk-txt"><b>${TNAME[k]}</b><small>${T.hint}</small></span><span class="tk-n">${d[k]}<i>/${TARGET[k]}</i></span>${meter(d[k], TARGET[k])}</button></li>`;
    }).join('');
    const left = Object.keys(TARGET).filter((k) => d[k] < TARGET[k]).length;
    const lst = statusOf(L);
    const passed = ENDGAMES.filter((e) => store.eg[e.id]).length;
    const z = store.pz;
    const focus = opMode() === 'focus';
    const repList = (g, color) => `<div class="rep-col"><h3>${pieceIc('king', color === 'w' ? 'white' : 'black')}<span>${color === 'w' ? 'Putih' : 'Hitam'}</span></h3><ul class="replist">${(focus ? focusCats(g) : top3(g.cats)).map(repRow).join('')}</ul></div>`;
    return `<section class="page home">
      ${topbar()}
      <header class="hello-row"><div><p class="hello-sub">${greet()}${nm ? `, ${esc(nm)}` : ''}</p><h1>${left ? 'Jom sambung latihan.' : 'Target hari ni siap. Hebat!'}</h1></div>
        <span class="streak ${st ? 'on' : ''}">${icon('f-bolt')}<b>${st}</b><small>hari<br>streak</small></span></header>
      ${installCard()}
      <div class="home-grid">
        <div class="home-main">
          ${nextCard(nx, false)}
          ${proCard(false)}
          ${reviewCard()}
          <section class="panel"><div class="panel-h"><h2>Target hari ni</h2><small>${Object.keys(TARGET).length - left}/${Object.keys(TARGET).length} siap</small></div><ul class="tasks">${tasks}</ul></section>
          <section class="panel"><div class="panel-h"><h2>Line terakhir</h2><a href="#opening">Semua opening</a></div>
            <div class="last-line"><a class="ll-go" href="#l-${L.id}">${mini(L.endFen, L.hero, 'big')}<span><b>${esc(L.name)}</b><small>${esc(L.opening)}, kau ${sideName(L.hero)}</small><span class="pill-st st-${lst}"><i></i>${STATUS_NAME[lst]}</span></span></a>
            <span class="ll-act">${llAct(L)}</span></div></section>
        </div>
        <div class="home-side">
          <section class="panel"><div class="panel-h"><h2>Progress</h2></div>
            <div class="stats">
              <a href="#puzzle"><b>${z.r}</b><span>Rating puzzle</span><small>${z.n ? `${Math.round((z.ok / z.n) * 100)}% bersih` : 'Belum cuba'}</small></a>
              <a href="#opening"><b>${doneIn(LESSONS)}<i>/${LESSONS.length}</i></b><span>Line hafal</span><small>Drill bersih 2 kali</small></a>
              <a href="#endgame"><b>${passed}<i>/${ENDGAMES.length}</i></b><span>Endgame</span><small>Lulus lawan engine</small></a>
            </div></section>
          ${communityCard(communityLink())}
          <section class="panel"><div class="panel-h"><h2>Repertoire kau</h2><a href="#opening">Ubah</a></div>${focus ? `<p class="rep-focus">${icon('f-puzzle')}<span>Mod fokus: bawah ${FOCUS_AT}, puzzle lagi penting dari opening. Cukup satu opening setiap warna.</span></p>` : ''}<div class="rep2">${repList(GROUPS[0], 'w')}${repList(GROUPS[1], 'b')}</div></section>
          <nav class="quick">
            <a href="#duo">${icon('pawn')}<span><b>2 pemain</b><small>Lawan kawan dalam satu phone</small></span></a>
            <a href="#game">${icon('list')}<span><b>Game aku</b><small>Review dan import game</small></span></a>
            <a href="#analisis">${icon('search')}<span><b>Analisis</b><small>Move terbaik dan kenapa</small></span></a>
            <a href="#juara">${icon('f-crown')}<span><b>Belajar dari juara</b><small>Game juara dunia, move demi move</small></span></a>
            <a href="#buku">${icon('f-library')}<span><b>Buku Masta Chess</b><small>5 e-book catur dalam Bahasa Melayu</small></span></a>
            <a href="#akaun">${icon('f-family')}<span><b>Akaun</b><small>Simpan progress dalam cloud</small></span></a>
            <a href="#panduan">${icon('f-info')}<span><b>Panduan</b><small>Plan latihan ke 1500</small></span></a>
          </nav>
        </div>
      </div>
    </section>`;
  },
};
