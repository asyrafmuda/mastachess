// Page Log masuk (#masuk), Daftar (#daftar) dan Privasi dan terma (#privasi).
// Masuk guna no phone je (lihat core/cloud.js). Sesiapa boleh daftar: main sendiri, untuk anak, atau dua-dua.
// Lepas masuk atau daftar, terus ke #akaun.
import { esc } from '../core/util.js';
import { render, navigate, setFlash } from '../core/app.js';
import { icon } from '../core/ui.js';
import { session, signIn, signUp, showPhone, normPhone, addKid, playAs, listKids, userFree, normUser, okUser } from '../core/cloud.js';
import { activeProf, store, save } from '../core/store.js';
import { setAkaunNote } from './akaun.js';
import { PRICE } from '../core/pro.js';
import logoKnight from '../assets/logo-knight.png';

export const CONTACT = 'sistemidaman@gmail.com';
const F = { phone: '', name: '', who: 'me', uname: '', ucheck: '', agree: false, busy: false, err: '', fresh: '', exists: '' };
const reset = () => Object.assign(F, { busy: false, err: '', fresh: '', exists: '' });

const brand = `<a class="auth-brand" href="#utama" aria-label="Masta Chess, ke Utama"><img src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></a>`;
const phoneField = (act) => `<label class="field"><span>No phone</span>
  <input id="au-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="012-345 6789" value="${esc(F.phone)}" data-enter="${act}"></label>`;
const UHINT = '3 hingga 20 aksara: huruf kecil, nombor atau _. Untuk log masuk kat device lain.';
const err = () => (F.err ? `<p class="auth-alert bad" role="alert">${esc(F.err)}</p>` : '');
function already(ses) {
  return `<div class="auth-done"><p>Kau dah log masuk sebagai <b>${esc(ses.name || showPhone(ses.phone))}</b>.</p><a class="btn primary block" href="#akaun">Pergi ke Akaun</a></div>`;
}
const page = (inner) => `<section class="page auth"><div class="auth-card">${brand}${inner}</div>
  <p class="auth-legal"><a href="#privasi">Privasi dan terma</a><span>Ada masalah? <a href="mailto:${CONTACT}">${CONTACT}</a></span></p></section>`;

const onInput = (el) => {
  if (el.id === 'au-phone') { F.phone = el.value; F.err = ''; }
  if (el.id === 'au-name') { F.name = el.value; F.touched = true; }
  if (el.name === 'au-who' && el.checked) { F.who = el.value; F.err = ''; render(); }
  if (el.id === 'au-uname') {
    F.uname = el.value;
    const u = normUser(el.value);
    const out = document.getElementById('au-ucheck');
    const say = (t, c) => { F.ucheck = t; if (out) { out.textContent = t || UHINT; out.className = 'hint ' + (c || ''); } };
    clearTimeout(onInput.t);
    if (!u) { say(''); return; }
    if (!okUser(u)) { say('Guna huruf kecil, nombor atau _ je, 3 hingga 20 aksara.', 'bad'); return; }
    onInput.t = setTimeout(async () => {
      let ok = null;
      try { ok = await userFree(u); } catch (e) { /* senyap */ }
      if (normUser(F.uname) !== u) return;
      if (ok == null) say(''); else say(ok ? `@${u} boleh guna.` : `@${u} dah diambil. Cuba yang lain.`, ok ? 'ok' : 'bad');
    }, 400);
  }
  if (el.id === 'au-agree') { F.agree = el.checked; if (F.agree && F.err) { F.err = ''; render(); } }
};

export const masuk = {
  id: 'masuk', tab: 'akaun', board: false,
  match: (h) => (h === 'masuk' ? '' : null),
  render() {
    const ses = session();
    if (ses) return page(`<h1>Log masuk</h1>${already(ses)}`);
    const fresh = F.fresh
      ? `<div class="auth-alert" role="status"><p>No <b>${esc(showPhone(F.fresh))}</b> belum daftar lagi.</p><button class="btn small primary" data-act="augodaftar">Daftar dengan no ni</button></div>`
      : '';
    return page(`<h1>Log masuk</h1>
      <p class="auth-sub">Masuk guna no phone yang kau daftar. Progress diambil dari cloud, sambung dari tempat yang sama.</p>
      ${phoneField('aulogin')}
      ${err()}${fresh}
      <button class="btn primary block" data-act="aulogin" ${F.busy ? 'disabled' : ''}>${F.busy ? 'Tengah masuk…' : 'Log masuk'}</button>
      <p class="auth-alt">Belum ada akaun? <a href="#daftar">Daftar percuma</a></p>`);
  },
  onInput,
  actions: {
    aulogin: async () => {
      const el = document.getElementById('au-phone');
      if (el) F.phone = el.value;
      if (!normPhone(F.phone)) { F.err = 'No phone tak betul. Contoh: 012-345 6789.'; render(); return; }
      F.busy = true; F.err = ''; F.fresh = ''; render();
      try {
        const r = await signIn(F.phone);
        if (r.fresh) { F.fresh = r.phone; F.busy = false; render(); return; }
        reset(); F.phone = '';
        store.onb = 'done'; save();
        // Satu pemain je: terus main sebagai dia. Ramai: pilih dalam Akaun. Takde lagi: tambah dalam Akaun.
        let kids = [];
        try { kids = await listKids(); } catch (e) { /* takde internet: pilih dalam Akaun nanti */ }
        if (kids.length === 1) {
          const k = kids[0], nm = (k.summary && k.summary.name) || k.username;
          setFlash(`Selamat kembali, ${nm}. Progress kau diambil dari cloud.`);
          const here = activeProf();
          if (here && here.kid === k.id) { navigate('utama'); return; }
          try { await playAs(k); return; } catch (e) { /* jatuh ke Akaun */ }
        }
        if (kids.length > 1) setAkaunNote('Pilih siapa yang main dalam device ni.');
        navigate('akaun');
      } catch (e) { F.err = e.message; F.busy = false; render(); }
    },
    augodaftar: () => { F.phone = showPhone(F.fresh) || F.phone; reset(); navigate('daftar'); },
  },
};

export const daftar = {
  id: 'daftar', tab: 'akaun', board: false,
  match: (h) => (h === 'daftar' ? '' : null),
  render() {
    const ses = session();
    if (ses) return page(`<h1>Daftar akaun</h1>${already(ses)}`);
    const exists = F.exists
      ? `<div class="auth-alert" role="status"><p>No <b>${esc(showPhone(F.exists))}</b> dah daftar.</p><button class="btn small primary" data-act="augomasuk">Log masuk dengan no ni</button></div>`
      : '';
    const me = F.who !== 'kid';
    if (!F.name && store.name && !F.touched) F.name = store.name;
    const opt = (v, t, d) => `<label class="who-opt ${F.who === v ? 'on' : ''}"><input type="radio" name="au-who" value="${v}" ${F.who === v ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`;
    return page(`<h1>Daftar akaun</h1>
      <p class="auth-sub">Daftar percuma. Untuk sesiapa yang nak belajar catur: budak sekolah, remaja, dewasa atau parent. Progress disimpan dalam cloud, dan akaun boleh naik ke <a href="#pro">Masta Pro</a> bila-bila masa.</p>
      <fieldset class="who"><legend>Siapa yang akan main?</legend>
        ${opt('me', 'Saya sendiri', 'Saya nak berlatih')}
        ${opt('kid', 'Anak saya', 'Saya parent atau penjaga')}
        ${opt('both', 'Saya dan anak', 'Satu akaun, progress berasingan')}
      </fieldset>
      ${phoneField('audaftar')}
      <label class="field"><span>${me ? 'Nama kau' : 'Nama parent <em>(pilihan)</em>'}</span><input id="au-name" type="text" maxlength="${me ? 20 : 40}" autocomplete="${me ? 'nickname' : 'name'}" placeholder="${me ? 'Contoh: Aiman' : 'Contoh: Ibu Aiman'}" value="${esc(F.name)}" data-enter="audaftar">${me ? '<small class="hint">Nama ni keluar dalam app. Nama samaran pun boleh.</small>' : ''}</label>
      ${me ? `<label class="field"><span>Username kau</span><input id="au-uname" type="text" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="aiman_08" value="${esc(F.uname)}" data-enter="audaftar"><small class="hint ${/boleh guna/.test(F.ucheck) ? 'ok' : F.ucheck ? 'bad' : ''}" id="au-ucheck">${esc(F.ucheck || UHINT)}</small></label>` : ''}
      <label class="check auth-agree"><input type="checkbox" id="au-agree" ${F.agree ? 'checked' : ''}><span>${F.who === 'me' ? 'Saya berumur 18 tahun ke atas, atau parent atau penjaga saya tahu dan setuju.' : 'Saya parent atau penjaga kepada anak yang akan main.'} Saya setuju dengan <a href="#privasi">Privasi dan terma</a> Masta Chess.</span></label>
      ${err()}${exists}
      <button class="btn primary block" data-act="audaftar" ${F.busy ? 'disabled' : ''}>${F.busy ? 'Tengah daftar…' : 'Daftar'}</button>
      <p class="auth-alt">Dah ada akaun? <a href="#masuk">Log masuk</a></p>`);
  },
  onInput,
  actions: {
    audaftar: async () => {
      const el = document.getElementById('au-phone');
      if (el) F.phone = el.value;
      const nm = document.getElementById('au-name');
      if (nm) F.name = nm.value;
      const un = document.getElementById('au-uname');
      if (un) F.uname = un.value;
      const me = F.who !== 'kid';
      const u = normUser(F.uname), name = F.name.trim();
      if (!normPhone(F.phone)) { F.err = 'No phone tak betul. Contoh: 012-345 6789.'; render(); return; }
      if (me && !name) { F.err = 'Isi nama kau dulu. Nama samaran pun boleh.'; render(); return; }
      if (me && !okUser(u)) { F.err = 'Username 3 hingga 20 aksara: huruf kecil, nombor atau _.'; render(); return; }
      if (!F.agree) { F.err = 'Tandakan kotak setuju dulu.'; render(); return; }
      F.busy = true; F.err = ''; F.exists = ''; render();
      try {
        if (me && (await userFree(u).catch(() => true)) === false) { F.err = `Username @${u} dah diambil. Cuba yang lain.`; F.busy = false; render(); return; }
        const r = await signUp(F.phone, name);
        if (r.exists) { F.exists = r.phone; F.busy = false; render(); return; }
        let note = 'Akaun siap. Tambah anak pertama di bawah.';
        if (me) {
          const p = activeProf();
          const useHere = !(p && p.kid);
          try {
            const k = await addKid(u, name.slice(0, 20), useHere, true);
            if (!useHere) { await listKids().catch(() => {}); await playAs({ ...k.kid, summary: { name: name.slice(0, 20) } }).catch(() => {}); }
            note = F.who === 'both' ? `Akaun siap. Kau main sebagai @${u}. Tambah anak di bawah.` : `Akaun siap. Kau main sebagai @${u}, progress disimpan dalam cloud.`;
          } catch (e) {
            note = `Akaun siap, tapi pemain @${u} tak dapat dibuat (${e.message}). Tambah diri kau di bawah.`;
          }
        }
        const who = F.who;
        reset(); Object.assign(F, { phone: '', name: '', uname: '', ucheck: '', who: 'me', agree: false, touched: false });
        store.onb = 'done'; save();
        // Main sendiri: terus ke Utama. Ada anak: ke Akaun untuk tambah anak.
        if (who === 'me' && /main sebagai/.test(note)) { setFlash(note); navigate('utama'); }
        else { setAkaunNote(note, me ? undefined : false); navigate('akaun'); }
        window.dispatchEvent(new Event('masta:cloud'));
      } catch (e) { F.err = e.message; F.busy = false; render(); }
    },
    augomasuk: () => { F.phone = showPhone(F.exists) || F.phone; reset(); navigate('masuk'); },
  },
};

export const privasi = {
  id: 'privasi', tab: 'panduan', board: false,
  match: (h) => (h === 'privasi' ? '' : null),
  render() {
    return `<section class="page doc">
      <header class="page-head"><h1>Privasi dan terma</h1><p>Kemas kini terakhir: 16 Disember 2026</p></header>
      <div class="doc-body">
        <h2>Ringkasnya</h2>
        <p>Masta Chess boleh guna tanpa akaun. Tanpa akaun, semua progress disimpan dalam browser kau je dan tak dihantar ke mana-mana. Kalau kau daftar akaun, progress disimpan dalam cloud supaya boleh sambung kat device lain. Satu akaun boleh ada beberapa pemain: diri sendiri, anak, atau dua-dua. Asas Masta Chess percuma. Masta Pro buka semua latihan dengan bayaran sekali.</p>

        <h2>Apa yang kami simpan</h2>
        <ul>
          <li>No phone pemilik akaun, untuk log masuk.</li>
          <li>Nama pemilik akaun, kalau diisi.</li>
          <li>Nama dan username setiap pemain. Nama samaran pun boleh.</li>
          <li>Progress latihan: rating dan rekod puzzle, line opening, endgame, game lawan bot, hari aktif, streak, XP mingguan dan lencana. Juga tarikh pertama kali kau jumpa ciri Pro atau buka page Pro, supaya kami tahu bahagian mana yang perlu dibaiki.</li>
          <li>Kalau kau beli Masta Pro: gambar resit atau screenshot bayaran yang kau upload, nota yang kau tulis (contoh nama pembayar), dan status Pro akaun.</li>
          <li>Senarai kawan dalam ranking kawan, dan kod kawan setiap pemain.</li>
          <li>Game VS dengan kawan: move, jam, keputusan, emoji yang dihantar, dan bila pemain terakhir buka game tu.</li>
        </ul>
        <p>Kami tak simpan lokasi, kenalan, no kad atau maklumat log masuk bank. Resit cuma dilihat oleh pemilik Masta Chess untuk sahkan bayaran. Kami tak hantar SMS dan tak call.</p>

        <h2>Untuk apa</h2>
        <p>Untuk simpan dan pulihkan progress, dan tunjuk progress setiap pemain kepada pemilik akaun. Kami tak jual atau kongsi data dengan pihak lain, dan tak guna untuk iklan. Pemilik Masta Chess boleh tengok no phone dan nama pemilik akaun, username dan nama setiap pemain, bila daftar, dan progress latihan (contoh rating puzzle dan bila last aktif). Kami guna maklumat ni untuk urus akaun, baiki Masta Chess, dan hubungi pemilik akaun melalui WhatsApp tentang Masta Chess. Kalau tak nak dihubungi, balas mesej kami atau emel ${CONTACT}.</p>

        <h2>Masta Pro</h2>
        <p>Masta Pro ialah bayaran sekali (sekarang RM${esc(PRICE())}) untuk satu akaun. Semua pemain dalam akaun tu dapat semua ciri Pro, seumur hidup Masta Chess. Bayar dengan scan QR dalam page <a href="#pro">Pro</a>, lepas tu upload resit. Kami semak resit secara manual dan aktifkan Pro, biasanya dalam 24 jam. Kalau resit tak dapat disahkan, kami tolak dan tunjuk sebab dalam page Pro.</p>
        <p>Ada masalah dengan bayaran, atau nak refund? Emel <a href="mailto:${CONTACT}">${CONTACT}</a> dengan no phone akaun kau. Pro yang dibuat dengan resit palsu atau bayaran yang ditarik balik boleh dibatalkan.</p>

        <h2>Ranking puzzle</h2>
        <p>Pemain dalam akaun yang dah buat sekurang-kurangnya 20 puzzle Rating masuk <a href="#ranking">ranking</a>. Sesiapa yang buka page Ranking nampak username, rating puzzle, berapa puzzle dibuat, rating naik minggu tu, dan tanda Pro. Nama, no phone dan progress lain tak ditunjuk. Nak keluar dari ranking, buka Tetapan dan buang tanda pada Tunjuk dalam ranking puzzle.</p>

        <h2>Ranking kawan</h2>
        <p>Pemain boleh jadi kawan dengan pemain lain guna kod kawan, dan dua-dua pihak mesti setuju. Kawan cuma nampak username, XP minggu ni dan streak, bukan nama, no phone atau progress lain. Tiada chat dan tiada carian nama. Pemilik akaun boleh sorok pemain dari ranking dalam <a href="#akaun">Akaun</a>, dan pemain boleh buang kawan bila-bila masa.</p>

        <h2>VS kawan</h2>
        <p>Pemain boleh cabar kawan (cuma yang dah jadi kawan guna kod) main chess live dengan jam. Lawan nampak username, move, jam dan sama ada kau tengah buka game tu. Tiada chat: cuma emoji siap ada (👍 😮 GG). Pemilik akaun boleh tutup VS untuk pemain dalam <a href="#akaun">Akaun</a>, dan cabaran serta game yang belum habis terus dibatalkan. Buang kawan pun batalkan game dengan dia.</p>

        <h2>Kiraan pelawat</h2>
        <p>Kami guna Cloudflare Web Analytics untuk kira berapa orang buka Masta Chess, termasuk yang tak daftar. Ia tak guna cookie dan tak simpan maklumat peribadi seperti nama atau no phone.</p>

        <h2>Group komuniti</h2>
        <p>Kalau ada butang <b>Sertai komuniti</b>, ia bawa kau ke group luar (contoh WhatsApp atau Telegram). Masuk group tu pilihan sendiri, dan apa yang dikongsi dalam group ikut terma aplikasi tu. Kami tak masukkan sesiapa ke dalam group guna no phone akaun.</p>

        <h2>Di mana disimpan</h2>
        <p>Dalam pangkalan data Supabase (server di Mumbai, India). Setiap akaun cuma boleh baca dan ubah pemain sendiri. Kawan dalam ranking cuma nampak username, XP minggu ni dan streak.</p>

        <h2>Keselamatan log masuk</h2>
        <p>Log masuk guna no phone je, tanpa kata laluan atau SMS, supaya senang untuk keluarga. Maksudnya, sesiapa yang tahu no phone kau boleh buka akaun ni. Jadi guna nama samaran, dan jangan simpan maklumat peribadi lain dalam nama.</p>

        <h2>Umur</h2>
        <p>Sesiapa 18 tahun ke atas boleh daftar untuk diri sendiri atau untuk anak. Bawah 18 tahun boleh daftar sendiri kalau parent atau penjaga tahu dan setuju, atau main di bawah akaun parent.</p>

        <h2>Padam data</h2>
        <p>Pemilik akaun boleh padam akaun dan semua progress dalam cloud bila-bila masa: <a href="#akaun">Akaun</a>, bahagian bawah, <b>Padam akaun</b>. Boleh juga email kami di <a href="mailto:${CONTACT}">${CONTACT}</a>. Progress dalam browser boleh dibuang dalam <a href="#profil">Tetapan</a>.</p>

        <h2>Terma guna</h2>
        <ul>
          <li>Asas Masta Chess percuma untuk belajar catur. Ciri Pro perlukan Masta Pro (bayaran sekali untuk satu akaun).</li>
          <li>Jangan kongsi akaun dengan orang luar keluarga kau. Satu akaun untuk satu keluarga, sampai 10 pemain.</li>
          <li>Guna dengan cara yang baik. Jangan cuba ganggu sistem atau akaun orang lain.</li>
          <li>Kami cuba pastikan cloud sentiasa jalan, tapi kadang-kadang ada penyelenggaraan. Latihan dalam app tetap boleh jalan tanpa internet.</li>
          <li>Kami boleh ubah privasi dan terma ni. Tarikh kemas kini ada kat atas.</li>
        </ul>

        <h2>Hubungi</h2>
        <p>Soalan, lupa no yang didaftar, atau nak padam data: <a href="mailto:${CONTACT}">${CONTACT}</a></p>
      </div>
    </section>`;
  },
};

// Untuk ujian.
export const _auth = { F };
