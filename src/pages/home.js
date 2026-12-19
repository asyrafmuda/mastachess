import {currentPlan,planCard} from './rapid.js';
import { focusCard } from './focus.js';
// Page Utama. Kali pertama: tanya dah reti main ke belum. Lepas tu: sambutan + target hari ni, langkah seterusnya
// dalam laluan, line terakhir, dan repertoire. Pemain yang masih belajar asas dapat skrin ringkas (kidHome).
import { esc, sideName } from '../core/util.js';
import { LESSONS, ENDGAMES, TARGET, TNAME, GROUPS, byId, catById, lessonsIn, catFen } from '../core/data.js';
import { store, today, nextTask, doneIn, statusOf, STATUS_NAME, dueLines, duePuzzles, dueMine, profColor } from '../core/store.js';
import { icon, mini, meter, pieceIc, ring, communityCard } from '../core/ui.js';
import { TAHAP, START, nextStep, tahapDone } from '../path.js';
import { stepRow, nextCard } from './path.js';
import { installCard } from '../core/pwa.js';
import { isCourse, courseLevel, courseStars } from '../core/course.js';
import { playerName, initial } from '../core/profile.js';
import logoKnight from '../assets/logo-knight.png';
import { acctSlot } from '../core/acct.js';
import { session, communityLink, activeLink, listKids, kidsCache, playAs, showPhone } from '../core/cloud.js';
import { phaseFor } from './lesson.js';
import { opMode, started, FOCUS_PICK, FOCUS_AT } from '../core/level.js';
import { isPro, PRICE, PERKS, puzLeft, FREE, catLocked, lockTag, promo, priceHtml, countdown } from '../core/pro.js';
import { render, flashMsg } from '../core/app.js';
import { save } from '../core/store.js';
import { streakCard } from './lencana.js';
import { streakView } from '../core/reward.js';

const TASK = {
  puz: { ic: 'f-puzzle', c: 'c-mint', hint: 'Latih mata nampak tactic.' },
  drill: { ic: 'f-chart', c: 'c-mint', hint: 'Ulang line sampai hafal.' },
  game: { ic: 'f-game', c: '', hint: 'Main satu game 16 move ke atas.' },
  end: { ic: 'f-trophy', c: 'c-kaya', hint: 'Satu endgame lawan engine.' },
};

// Bar atas: logo (phone sahaja), dan akaun: Log masuk / Daftar, atau menu akaun.
// Belum log masuk: pemain dalam device ni (avatar, ke Tetapan), sebelah butang Log masuk.
function topbar() {
  const nm = playerName();
  const me = session() ? '' : `<a class="me" href="#profil" title="Pemain dan tetapan">${`<span class="avatar" style="background:${profColor()}">${esc(initial())}</span>`}<span>${nm ? esc(nm) : 'Tetapan'}</span></a>`;
  return `<div class="topbar"><a class="top-logo" href="#utama" aria-label="Masta Chess"><img src="${logoKnight}" alt=""><span class="tw"><b>Masta</b><b>Chess</b></span></a>
    <div class="top-right">${isPro() ? `<a class="top-pro on" href="#pro" title="Masta Pro">${icon('f-crown')}<span>PRO</span></a>` : `<a class="top-pro" href="#pro">${icon('f-crown')}<span>Pro<i class="tp-price"> RM${PRICE()}</i></span></a>`}${me}${acctSlot('top')}</div></div>`;
}

// ───────── Onboarding (kali pertama buka) ─────────
// Ikut cara platform biasa: 1) skrin mula, 2) nama dan tahap, 3) simpan progress dalam akaun (boleh langkau).
// Langkah 1 dan 2 dalam ONB (tak disimpan); langkah 3 bila store.onb === 'save' dan belum log masuk.
let ONB = 0;
function welcome() {
  // Dah log masuk (contoh terus Daftar tanpa onboarding): langkau skrin mula, tanya tahap je.
  const ses = session();
  if (ONB === 0 && !ses) {
    return `<section class="page home welcome onb">
      <div class="wl-brand"><img src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></div>
      <h1>Belajar chess dari kosong sampai rating 1500.</h1>
      <p class="wl-sub">Pelajaran pendek, puzzle dari game sebenar, dan bot yang main macam manusia. Masta tunjuk silap kau dan sebab dia.</p>
      <ul class="onb-why">
        <li>${icon('f-stairs')}<span>Laluan langkah demi langkah, sesuai untuk budak dan dewasa</span></li>
        <li>${icon('f-puzzle')}<span>Puzzle, opening, endgame dan lawan bot dalam satu app</span></li>
        <li>${icon('phone')}<span>Jalan dalam phone, tanpa internet pun boleh</span></li>
      </ul>
      <div class="onb-act">
        <button class="btn cta block" data-act="onbgo">Mula belajar, percuma${icon('next')}</button>
        <a class="btn outline block" href="#masuk">Dah ada akaun? Log masuk</a>
      </div>
    </section>`;
  }
  return `<section class="page home welcome onb">
    ${ses ? '' : `<div class="wl-top"><button class="linkbtn" data-act="onbback">${icon('back')}Balik</button><span class="onb-step">Langkah 1 dari 2</span></div>`}
    ${ses ? flash() : ''}
    <h1>${ses ? 'Satu soalan lagi.' : 'Kenalkan diri kau.'}</h1>
    <p class="wl-sub">Masta pilih tempat mula yang sesuai dengan kau.</p>
    <label class="name-field"><span>Nama kau</span><input id="nm" type="text" maxlength="20" autocomplete="nickname" placeholder="Contoh: Aysar" value="${esc(store.name || '')}"><small class="hint">Nama samaran pun boleh.</small></label>
    <p class="q">Kau dah reti main chess?</p>
    <div class="start-opts">${START.map((o) => `<button class="start-opt" data-act="start" data-v="${o.v}"><b>${esc(o.name)}</b><small>${esc(o.desc)}</small>${icon('next')}</button>`).join('')}</div>
  </section>`;
}
// Langkah terakhir onboarding: simpan progress dalam akaun. Boleh langkau.
function saveScreen() {
  const nm = playerName();
  return `<section class="page home welcome onb">
    <div class="wl-top"><span class="onb-step">Langkah 2 dari 2</span></div>
    <h1>Simpan progress kau${nm ? `, ${esc(nm)}` : ''}.</h1>
    <p class="wl-sub">Buat akaun percuma guna no phone. Satu minit je, takde SMS.</p>
      <ul class="onb-why">
      <li>${icon('cloud')}<span>Progress selamat walaupun tukar phone atau clear browser</span></li>
      <li>${icon('f-family')}<span>Satu akaun untuk satu keluarga, sampai 10 pemain</span></li>
      <li>${icon('f-crown')}<span>Boleh naik ke Masta Pro bila-bila masa</span></li>
    </ul>
    <div class="onb-act">
      <a class="btn cta block" href="#daftar">Daftar percuma${icon('next')}</a>
      <button class="btn outline block" data-act="onbskip">Nanti dulu, terus belajar</button>
    </div>
    <p class="onb-alt">Dah ada akaun? <a href="#masuk">Log masuk</a></p>
  </section>`;
}
// ───────── Siapa main? ─────────
// Dah log masuk tapi browser ni belum tahu pemain mana (contoh lepas log masuk, akaun ada ramai pemain).
// Macam Netflix: pilih pemain dulu, baru masuk Utama. Progress pemain diambil dari cloud.
const WHO = { loading: false, err: '', busy: '' };
function whoScreen() {
  const ses = session(), kids = kidsCache();
  if (kids == null && !WHO.loading && !WHO.err) {
    WHO.loading = true;
    listKids().catch((e) => { WHO.err = e.message; }).finally(() => { WHO.loading = false; render(); });
  }
  const local = (store.pz && store.pz.n) || Object.keys(store.prog || {}).length || (store.games || []).length;
  const list = WHO.err
    ? `<p class="auth-alert bad">${esc(WHO.err)} <button class="btn small" data-act="whoretry">Cuba lagi</button></p>`
    : kids == null ? '<p class="muted">Tengah ambil senarai pemain…</p>'
      : `<div class="who-grid">${kids.map((k) => {
        const s = k.summary || {}, nm = s.name || k.username, z = s.pz || {};
        return `<button class="who-card" data-act="whopick" data-id="${k.id}" ${WHO.busy ? 'disabled' : ''}>
          <span class="avatar">${esc((nm[0] || '?').toUpperCase())}</span><b>${esc(nm)}</b><small>@${esc(k.username)}${z.r ? ` · rating ${z.r}` : ''}</small>
          ${WHO.busy === k.id ? '<em>Tengah buka…</em>' : ''}</button>`;
      }).join('')}
        <a class="who-card add" href="#akaun"><span class="avatar">${icon('plus')}</span><b>Tambah pemain</b><small>Kau sendiri atau anak</small></a></div>`;
  return `<section class="page home who-page">
    <div class="wl-brand"><img src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></div>
    <h1>Siapa main?</h1>
    <p class="wl-sub">Akaun ${esc(ses.name || showPhone(ses.phone))}. Pilih pemain, progress dia diambil dari cloud.</p>
    ${list}
    ${local && kids && kids.length ? `<p class="hint who-local">Ada progress dalam browser ni yang belum masuk akaun. Nak simpan? <a href="#akaun">Tambah dia sebagai pemain dalam Akaun</a>.</p>` : ''}
  </section>`;
}

// Tetamu (belum log masuk) yang dah ada progress: ajak simpan dalam akaun. Boleh sorok 7 hari.
function saveCard() {
  if (session()) return '';
  const z = store.pz || {}, lines = Object.values(store.prog || {}).filter((p) => p && p.runs).length, games = (store.games || []).length;
  const work = (z.n || 0) + lines * 2 + games * 3 + Object.keys(store.basics || {}).length;
  if (work < 3 || (store.saveHide && store.saveHide > new Date().toLocaleDateString('sv'))) return '';
  const bits = [z.n && `${z.n} puzzle`, lines && `${lines} line`, games && `${games} game`].filter(Boolean).join(', ');
  return `<section class="save-card">${icon('cloud')}<div><b>Progress kau belum disimpan dalam akaun</b>
      <small>${bits ? `${bits} kau` : 'Progress kau'} cuma ada dalam browser ni. Daftar percuma supaya tak hilang, dan boleh sambung kat device lain.</small></div>
    <div class="save-act"><a class="btn small primary" href="#daftar">Daftar percuma</a><button class="btn small outline" data-act="savehide">Nanti</button></div></section>`;
}
// Mesej pendek lepas daftar atau log masuk (setFlash dalam page auth).
function flash() {
  const m = flashMsg();
  return m ? `<p class="flash" role="status" data-once="flash:${esc(m)}">${icon('tick')}${esc(m)}</p>` : '';
}

// Kad Masta Pro untuk yang belum Pro: harga, 4 kelebihan, satu butang.
function proCard(kid) {
  if (isPro() || !session()) return '';
  const left = puzLeft();
  return `<section class="pro-card ${kid ? 'kid' : ''}">
    <div class="pc-top"><span class="pro-badge">${icon('f-crown')}Masta Pro</span><span class="pc-price"><b>${priceHtml()}</b><small>${promo() ? `harga launch, tamat dalam ${countdown()}` : 'sekali bayar, seumur hidup'}</small></span></div>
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
    ${flash()}
    ${nextCard(nx, true)}
    ${saveCard()}
    ${streakCard()}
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
  actions: {
    onbgo: () => { ONB = 1; render(); window.scrollTo(0, 0); setTimeout(() => { const i = document.getElementById('nm'); if (i && !i.value) i.focus(); }, 50); },
    onbback: () => { ONB = 0; render(); },
    onbskip: () => { store.onb = 'done'; save(); render(); window.scrollTo(0, 0); },
    whoretry: () => { WHO.err = ''; render(); },
    whopick: async (t) => {
      const k = (kidsCache() || []).find((x) => x.id === t.dataset.id);
      if (!k || WHO.busy) return;
      WHO.busy = k.id; render();
      try { await playAs(k); } catch (e) { WHO.err = e.message; WHO.busy = ''; render(); }
    },
    savehide: () => { const d = new Date(); d.setDate(d.getDate() + 7); store.saveHide = d.toLocaleDateString('sv'); save(); render(); },
  },
  render() {
    if (session() && !activeLink()) return whoScreen();
    if (currentPlan()){
      const nm=playerName(), sv=streakView();
      return `<section class="page home clean-home">${topbar()}
      <header class="hello-row"><div><p class="hello-sub">${greet()}${nm?', '+esc(nm):''}</p><h1>Latihan hari ini</h1></div>
      <a href="#lencana" class="streak on">${icon('f-fire')} ${sv.cur} hari</a></header>
      ${flash()}
      <div class="daily-grid"><div>${planCard(true)}</div><aside>
      <section class="mc-panel"><h2>Ruang latihan</h2>${[['game','Game aku','Import dan ulang posisi'],['opening','Koleksi opening','Semua variasi'],['analisis','Papan analisis','Cuba langkah lain'],['laluan','Laluan belajar','Pelajaran ikut tahap']].map(([h,t,d])=>`<a class="daily-link" href="#${h}"><b>${t} →</b><small>${d}</small></a>`).join('')}</section>
      <a href="#lencana" class="daily-link"><b>${sv.done?'Streak hari ini dijaga':'Rekod streak'} →</b><small>Lihat konsistensi, XP dan lencana</small></a>${installCard()}</aside></div></section>`;
    }
    if (!store.start) return welcome();
    if (store.onb === 'save' && !session()) return saveScreen();
    const nx = nextStep();
    if (nx && nx.tahap < 2) return kidHome(nx);
    const d = today(), sv = streakView(), st = sv.cur, nt = nextTask();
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
        <a class="streak ${st ? 'on' : ''} ${sv.done ? 'done' : ''}" href="#lencana" title="Streak dan lencana">${icon('f-fire')}<b>${st}</b><small>hari<br>streak</small></a></header>
      ${installCard()}
      <div class="home-grid">
        <div class="home-main">
          ${flash()}
          ${nextCard(nx, false)}
          ${saveCard()}
          ${streakCard()}
          ${proCard(false)}
          ${reviewCard()}
          <section class="panel"><div class="panel-h"><h2>Target hari ni</h2><small>${Object.keys(TARGET).length - left}/${Object.keys(TARGET).length} siap</small></div><ul class="tasks">${tasks}</ul></section>
          <section class="panel"><div class="panel-h"><h2>Line terakhir</h2><a href="#opening">Semua opening</a></div>
            <div class="last-line"><a class="ll-go" href="#l-${L.id}">${mini(L.endFen, L.hero, 'big')}<span><b>${esc(L.name)}</b><small>${esc(L.opening)}, kau ${sideName(L.hero)}</small><span class="pill-st st-${lst}"><i></i>${STATUS_NAME[lst]}</span></span></a>
            <span class="ll-act">${llAct(L)}</span></div></section>
        </div>
        <div class="home-side">
          <section class="panel"><div class="panel-h"><h2>Progress</h2><a href="#ranking">Ranking</a></div>
            <div class="stats">
              <a href="#puzzle"><b>${z.r}</b><span>Rating puzzle</span><small>${z.n ? `${Math.round((z.ok / z.n) * 100)}% bersih` : 'Belum cuba'}</small></a>
              <a href="#opening"><b>${doneIn(LESSONS)}<i>/${LESSONS.length}</i></b><span>Line hafal</span><small>Drill bersih 2 kali</small></a>
              <a href="#endgame"><b>${passed}<i>/${ENDGAMES.length}</i></b><span>Endgame</span><small>Lulus lawan engine</small></a>
            </div></section>
          ${communityCard(communityLink())}
          <section class="panel"><div class="panel-h"><h2>Repertoire kau</h2><a href="#opening">Ubah</a></div>${focus ? `<p class="rep-focus">${icon('f-puzzle')}<span>Pilihan ringkas untuk rujukan. Latihan harian ada di atas.</span></p>` : ''}<div class="rep2">${repList(GROUPS[0], 'w')}${repList(GROUPS[1], 'b')}</div></section>
          <nav class="quick">
            <a href="#duo">${icon('pawn')}<span><b>2 pemain</b><small>Lawan kawan dalam satu phone</small></span></a>
            <a href="#game">${icon('list')}<span><b>Game aku</b><small>Review dan import game</small></span></a>
            <a href="#fokus">${icon('bulb')}<span><b>Coach</b><small>Corak silap dari game kau dan latihan untuknya</small></span></a>
            <a href="#analisis">${icon('search')}<span><b>Analisis</b><small>Move terbaik dan kenapa</small></span></a>
            <a href="#juara">${icon('f-crown')}<span><b>Belajar dari juara</b><small>Game juara dunia, move demi move</small></span></a>
            <a href="#akaun">${icon('f-family')}<span><b>Akaun</b><small>Simpan progress dalam cloud</small></span></a>
            <a href="#panduan">${icon('f-info')}<span><b>Panduan</b><small>Plan latihan ke 1500</small></span></a>
          </nav>
        </div>
      </div>
    </section>`;
  },
};
