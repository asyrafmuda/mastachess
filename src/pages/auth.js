// Page Log masuk (#masuk), Daftar (#daftar) dan Privasi dan terma (#privasi).
// Parent masuk guna no phone je (lihat core/cloud.js). Lepas masuk atau daftar, terus ke #akaun.
import { esc } from '../core/util.js';
import { render, navigate } from '../core/app.js';
import { icon } from '../core/ui.js';
import { session, signIn, signUp, showPhone, normPhone } from '../core/cloud.js';
import { setAkaunNote } from './akaun.js';
import logoKnight from '../assets/logo-knight.png';

export const CONTACT = 'sistemidaman@gmail.com';
const F = { phone: '', name: '', agree: false, busy: false, err: '', fresh: '', exists: '' };
const reset = () => Object.assign(F, { busy: false, err: '', fresh: '', exists: '' });

const brand = `<a class="auth-brand" href="#utama" aria-label="Masta Chess, ke Utama"><img src="${logoKnight}" alt=""><span class="brand-word"><b>Masta</b><b>Chess</b></span></a>`;
const phoneField = (act) => `<label class="field"><span>No phone parent</span>
  <input id="au-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="012-345 6789" value="${esc(F.phone)}" data-enter="${act}"></label>`;
const err = () => (F.err ? `<p class="auth-alert bad" role="alert">${esc(F.err)}</p>` : '');
function already(ses) {
  return `<div class="auth-done"><p>Kau dah log masuk sebagai <b>${esc(ses.name || showPhone(ses.phone))}</b>.</p><a class="btn primary block" href="#akaun">Pergi ke Akaun</a></div>`;
}
const page = (inner) => `<section class="page auth"><div class="auth-card">${brand}${inner}</div>
  <p class="auth-legal"><a href="#privasi">Privasi dan terma</a><span>Ada masalah? <a href="mailto:${CONTACT}">${CONTACT}</a></span></p></section>`;

const onInput = (el) => {
  if (el.id === 'au-phone') { F.phone = el.value; F.err = ''; }
  if (el.id === 'au-name') F.name = el.value;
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
      <p class="auth-sub">Masuk guna no phone parent. Progress anak diambil dari cloud, sambung dari tempat yang sama.</p>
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
    return page(`<h1>Daftar akaun parent</h1>
      <p class="auth-sub">Percuma. Satu akaun untuk satu keluarga, boleh tambah sampai 10 anak. Progress setiap anak disimpan dalam cloud.</p>
      ${phoneField('audaftar')}
      <label class="field"><span>Nama parent <em>(pilihan)</em></span><input id="au-name" type="text" maxlength="40" autocomplete="name" placeholder="Contoh: Ibu Aiman" value="${esc(F.name)}" data-enter="audaftar"></label>
      <label class="check auth-agree"><input type="checkbox" id="au-agree" ${F.agree ? 'checked' : ''}><span>Saya parent atau penjaga, dan setuju dengan <a href="#privasi">Privasi dan terma</a> Masta Chess.</span></label>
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
      if (!normPhone(F.phone)) { F.err = 'No phone tak betul. Contoh: 012-345 6789.'; render(); return; }
      if (!F.agree) { F.err = 'Tandakan kotak setuju dulu.'; render(); return; }
      F.busy = true; F.err = ''; F.exists = ''; render();
      try {
        const r = await signUp(F.phone, F.name);
        if (r.exists) { F.exists = r.phone; F.busy = false; render(); return; }
        reset(); Object.assign(F, { phone: '', name: '', agree: false });
        setAkaunNote('Akaun siap. Tambah anak pertama di bawah.');
        navigate('akaun');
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
      <header class="page-head"><h1>Privasi dan terma</h1><p>Kemas kini terakhir: 14 Disember 2026</p></header>
      <div class="doc-body">
        <h2>Ringkasnya</h2>
        <p>Masta Chess boleh guna tanpa akaun. Tanpa akaun, semua progress disimpan dalam browser kau je dan tak dihantar ke mana-mana. Kalau parent daftar akaun, progress anak juga disimpan dalam cloud supaya boleh sambung kat device lain dan parent boleh tengok progress setiap anak.</p>

        <h2>Apa yang kami simpan</h2>
        <ul>
          <li>No phone parent, untuk log masuk.</li>
          <li>Nama parent, kalau diisi.</li>
          <li>Nama dan username setiap anak. Nama samaran pun boleh.</li>
          <li>Progress latihan: rating dan rekod puzzle, line opening, endgame, game lawan bot, dan hari aktif.</li>
        </ul>
        <p>Kami tak simpan lokasi, gambar, kenalan atau maklumat bayaran. Kami tak hantar SMS dan tak call.</p>

        <h2>Untuk apa</h2>
        <p>Untuk simpan dan pulihkan progress, dan tunjuk progress anak kepada parent. Kami tak jual atau kongsi data dengan pihak lain, dan tak guna untuk iklan. Pemilik Masta Chess boleh tengok no phone akaun parent, username dan nama anak, bila daftar, dan progress latihan (contoh rating puzzle dan bila last aktif). Kami guna maklumat ni untuk urus akaun, baiki Masta Chess, dan hubungi parent melalui WhatsApp tentang Masta Chess. Kalau tak nak dihubungi, balas mesej kami atau emel ${CONTACT}.</p>

        <h2>Kiraan pelawat</h2>
        <p>Kami guna Cloudflare Web Analytics untuk kira berapa orang buka Masta Chess, termasuk yang tak daftar. Ia tak guna cookie dan tak simpan maklumat peribadi seperti nama atau no phone.</p>

        <h2>Group komuniti</h2>
        <p>Kalau ada butang <b>Sertai komuniti</b>, ia bawa kau ke group luar (contoh WhatsApp atau Telegram). Masuk group tu pilihan sendiri, dan apa yang dikongsi dalam group ikut terma aplikasi tu. Kami tak masukkan sesiapa ke dalam group guna no phone akaun.</p>

        <h2>Di mana disimpan</h2>
        <p>Dalam pangkalan data Supabase (server di Mumbai, India). Setiap akaun cuma boleh baca dan ubah anak sendiri.</p>

        <h2>Keselamatan log masuk</h2>
        <p>Log masuk guna no phone je, tanpa kata laluan atau SMS, supaya senang untuk keluarga. Maksudnya, sesiapa yang tahu no phone kau boleh buka akaun ni. Jadi guna nama samaran untuk anak, dan jangan simpan maklumat peribadi lain dalam nama.</p>

        <h2>Anak-anak</h2>
        <p>Akaun dibuat dan diurus oleh parent atau penjaga. Anak bawah 18 tahun guna Masta Chess di bawah akaun parent.</p>

        <h2>Padam data</h2>
        <p>Parent boleh padam akaun dan semua progress anak dalam cloud bila-bila masa: <a href="#akaun">Akaun</a>, bahagian bawah, <b>Padam akaun</b>. Boleh juga email kami di <a href="mailto:${CONTACT}">${CONTACT}</a>. Progress dalam browser boleh dibuang dalam <a href="#profil">Profil</a>.</p>

        <h2>Terma guna</h2>
        <ul>
          <li>Masta Chess percuma untuk belajar catur.</li>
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
