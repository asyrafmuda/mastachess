// Page Masta Pro (#pro): kelebihan Pro, banding Percuma dan Pro, cara bayar (scan QR, upload resit), dan status.
// Page kunci (lockPage): keluar bila pemain buka benda Pro tanpa Pro. Router yang pilih (setGate dalam main.js).
import { esc } from '../core/util.js';
import { store, save } from '../core/store.js';
import { render, navigate } from '../core/app.js';
import { icon } from '../core/ui.js';
import { session, publicSettings, refreshCommunity } from '../core/cloud.js';
import { isPro, proState, refreshPro, sendReceipt, qrUrl, PRICE, PERKS, FREE, proTag, markFunnel, promo, promoDate, priceHtml, promoBar } from '../core/pro.js';
import { botByLv } from '../core/bots.js';
import { CHAMPS } from '../champions.js';
import { CONTACT } from './auth.js';

const P = { file: null, preview: '', fname: '', note: '', busy: '', err: '', msg: '', again: false, checking: false };
const when = (t) => (t ? new Date(t).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
function ago(t) {
  const s = (Date.now() - Date.parse(t)) / 1000;
  if (!(s >= 0)) return '';
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))} minit lepas`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lepas`;
  return `${Math.floor(s / 86400)} hari lepas`;
}

// Gambar resit dikecilkan (JPEG, sisi paling panjang 1600px) supaya laju upload dengan line perlahan.
// Kalau browser tak dapat baca gambar (contoh HEIC dalam Chrome) atau PDF, hantar file asal.
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) return file;
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
    return blob && blob.size < file.size ? new File([blob], 'resit.jpg', { type: 'image/jpeg' }) : file;
  } catch (e) { return file; }
}

// Jadual banding Percuma dan Pro.
const ROWS = [
  ['Pelajaran asas untuk budak', 'Semua', 'Semua'],
  ['Opening', `${FREE.cats.filter((c) => c.startsWith('rep-')).length} disyorkan, asas dan trap`, 'Semua 45, dengan game GM'],
  ['Puzzle', `${FREE.puz} sehari`, 'Tanpa had, Rush, Silap aku'],
  ['Stage puzzle', `Level 1 hingga ${FREE.stage}`, 'Level 1 hingga 10'],
  ['Lawan bot', `${FREE.bot} bot (sampai ${botByLv(FREE.bot).rating})`, 'Semua 8 bot (sampai 2400)'],
  ['Review game oleh Masta', '–', 'Setiap game'],
  ['Pelan Rapid 1200', '–', 'Tugas harian dan laporan mingguan'],
  ['Endgame', 'Level 1 (Mate asas)', 'Semua 28 posisi, 5 level'],
  ['Strategi middlegame', `${FREE.strategy} pelajaran`, 'Semua 14'],
  ['Game juara dunia', '1 game', `Semua ${CHAMPS.length}`],
  ['Kira dalam kepala', 'Level 1', 'Semua 4 level'],
  ['Simpan progress dalam cloud', 'Ya', 'Ya'],
  ['Main tanpa internet', 'Ya', 'Ya'],
];

function compare() {
  return `<section class="panel pro-cmp"><div class="panel-h"><h2>Percuma lawan Pro</h2></div>
    <div class="pro-table" role="table" aria-label="Banding Percuma dan Pro">
      <div class="pro-tr pro-th" role="row"><span role="columnheader"></span><span role="columnheader">Percuma</span><span role="columnheader">${proTag()}</span></div>
      ${ROWS.map(([k, f, p]) => `<div class="pro-tr" role="row"><span role="rowheader">${esc(k)}</span><span role="cell">${esc(f)}</span><span role="cell"><b>${esc(p)}</b></span></div>`).join('')}
    </div></section>`;
}

function perks(n) {
  return `<ul class="pro-perks">${PERKS.slice(0, n || PERKS.length).map(([ic, t, d]) => `<li>${icon(ic)}<span><b>${esc(t)}</b><small>${esc(d)}</small></span></li>`).join('')}</ul>`;
}

// Cara bayar: QR dan nota bayaran dari admin.
function payBlock() {
  const ps = publicSettings(), qr = qrUrl();
  return `<div class="pro-pay">
    <p class="pro-step"><b>1</b><span>Scan QR ni dengan app bank atau e-wallet, bayar <b>RM${esc(PRICE())}</b>.</span></p>
    ${qr ? `<a class="pro-qr" href="${esc(qr)}" target="_blank" rel="noopener"><img src="${esc(qr)}" alt="QR untuk bayar Masta Pro RM${esc(PRICE())}"></a>
      <p class="hint pro-qr-hint">Guna phone ni? Tekan lama pada QR untuk simpan gambar, lepas tu buka dalam app bank dan pilih gambar tu.</p>`
      : `<p class="auth-alert">QR bayaran belum disediakan. Emel kami di <a href="mailto:${CONTACT}">${CONTACT}</a> untuk cara bayar.</p>`}
    ${ps.note ? `<p class="pro-note">${esc(ps.note)}</p>` : ''}
    <p class="pro-step"><b>2</b><span>Upload resit atau screenshot bayaran kat bawah.</span></p>
    ${uploadBlock()}
    <p class="pro-step"><b>3</b><span>Kami semak dan aktifkan Pro, biasanya dalam 24 jam. Pro terbuka sendiri dalam app.</span></p>
  </div>`;
}

function uploadBlock() {
  return `<label class="pro-file ${P.file ? 'has' : ''}">
      <input type="file" id="pro-file" accept="image/*,application/pdf">
      ${P.preview ? `<img src="${P.preview}" alt="Resit yang dipilih">` : icon('download')}
      <span><b>${P.file ? esc(P.fname) : 'Pilih gambar resit'}</b><small>${P.file ? 'Tekan untuk tukar' : 'Gambar (JPG, PNG) atau PDF, bawah 6 MB'}</small></span>
    </label>
    <label class="field"><span>Nama pembayar atau no rujukan <em>(pilihan)</em></span><input id="pro-note" type="text" maxlength="120" autocomplete="off" value="${esc(P.note)}" placeholder="Contoh: Ahmad bin Ali"></label>
    ${P.err ? `<p class="auth-alert bad" role="alert">${esc(P.err)}</p>` : ''}
    <button class="btn primary block" data-act="prosend" ${P.busy || !P.file ? 'disabled' : ''}>${P.busy === 'send' ? 'Tengah hantar…' : 'Hantar resit'}</button>`;
}

// Kad kanan: ikut status akaun.
function buyCard() {
  const ses = session(), st = proState(), req = st && st.request;
  if (isPro()) {
    return `<div class="ak-card pro-buy pro-done">
      <h2>${icon('tick')}Akaun kau dah Pro</h2>
      <p class="muted">${st.since ? `Sejak ${esc(when(st.since))}. ` : ''}Semua pemain dalam akaun ni dapat Pro, dalam setiap device yang log masuk. Terima kasih sokong Masta Chess!</p>
      ${P.msg ? `<p class="ak-ok">${esc(P.msg)}</p>` : ''}
      <div class="row"><a class="btn primary" href="#opening">${icon('f-book')}Semua opening</a><a class="btn" href="#main">${icon('f-play')}Lawan bot</a></div>
    </div>`;
  }
  if (!ses) {
    return `<div class="ak-card pro-buy">
      <h2>${icon('f-crown')}Dapatkan Pro</h2>
      <p class="muted">Pro disimpan dalam akaun, jadi tak hilang bila tukar phone. Daftar percuma guna no phone dulu (satu minit), lepas tu bayar.</p>
      <div class="row"><a class="btn primary" href="#daftar">Daftar percuma</a><a class="btn" href="#masuk">Log masuk</a></div>
      <p class="hint">Progress dalam device ni boleh dibawa masuk ke akaun masa daftar.</p>
    </div>`;
  }
  let status = '';
  if (req && req.status === 'pending') {
    status = `<div class="pro-status wait">${icon('redo')}<span><b>Resit dah dihantar${req.at && ago(req.at) ? `, ${esc(ago(req.at))}` : ''}</b><small>Kami tengah semak. Biasanya dalam 24 jam. Bila diluluskan, Pro terbuka sendiri bila kau buka app.</small></span></div>
      <div class="row"><button class="btn" data-act="procheck" ${P.checking ? 'disabled' : ''}>${icon('redo')}${P.checking ? 'Tengah semak…' : 'Semak status'}</button>${P.again ? '' : '<button class="btn outline" data-act="proagain">Tersalah resit? Hantar semula</button>'}</div>`;
  } else if (req && req.status === 'rejected') {
    status = `<div class="pro-status bad">${icon('cross')}<span><b>Resit tak dapat diluluskan</b><small>${esc(req.reason || 'Bayaran tak jumpa.')} Hantar resit yang betul, atau emel ${CONTACT}.</small></span></div>`;
  }
  const showPay = !(req && req.status === 'pending') || P.again;
  return `<div class="ak-card pro-buy">
    <h2>${icon('f-crown')}Dapatkan Pro, ${priceHtml()} sekali bayar</h2>
    ${P.msg ? `<p class="ak-ok">${esc(P.msg)}</p>` : ''}
    ${status}
    ${showPay ? payBlock() : ''}
  </div>`;
}

const FAQ = () => [
  ...(promo() ? [['Kenapa RM' + promo().price + ' je?', `Harga launch untuk pengguna awal, sampai ${promoDate(promo().end)}. Lepas tu harga Pro RM${promo().full}. Yang bayar harga launch kekal Pro seumur hidup, tak perlu bayar beza.`]] : []),
  ['Betul ke sekali bayar je?', `Ya. RM${PRICE()} sekali, takde langganan bulanan dan takde caj tersembunyi. Pro kekal dalam akaun kau.`],
  ['Untuk berapa orang?', 'Semua pemain dalam satu akaun, sampai 10 orang. Contoh kau dan semua anak. Setiap pemain ada progress sendiri.'],
  ['Boleh guna tanpa internet?', 'Boleh. Lepas Pro aktif, buka app sekali dengan internet. Lepas tu semua jalan tanpa internet.'],
  ['Tukar phone atau guna laptop?', 'Log masuk dengan no phone yang sama. Pro dan progress ikut akaun.'],
  ['Berapa lama nak aktif?', 'Kami semak resit secara manual, biasanya dalam 24 jam. Kalau lebih lama, emel kami.'],
  ['Kalau ada masalah atau nak refund?', `Emel ${CONTACT} dengan no phone akaun kau. Kami bantu.`],
];

export default {
  id: 'pro', tab: 'pro', board: false,
  match: (h) => (h === 'pro' ? '' : null),
  enter() {
    P.err = ''; P.msg = '';
    markFunnel('pro');
    // QR dan nota bayaran terbaru setiap kali page ni dibuka (cache biasa 6 jam terlalu lama untuk page bayar).
    refreshCommunity(true).then(() => render()).catch(() => {});
    if (session()) refreshPro(true).then(() => render()).catch(() => {});
  },
  render() {
    const pro = isPro();
    return `<section class="page pro">
      <header class="pro-hero">
        <span class="pro-badge">${icon('f-crown')}Masta Pro</span>
        <h1>${pro ? 'Semua Masta Chess dah terbuka untuk kau.' : `Buka semua Masta Chess. ${priceHtml()} je, sekali bayar.`}</h1>
        <p>Seumur hidup. Untuk semua pemain dalam akaun kau. Jalan tanpa internet.</p>
        ${pro ? '' : promoBar()}
      </header>
      <div class="pro-grid">
        <section class="pro-side"><h2 class="sec">Apa kau dapat</h2>${perks()}</section>
        ${buyCard()}
      </div>
      ${compare()}
      <section class="pro-faq"><h2 class="sec">Soalan</h2>${FAQ().map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
    </section>`;
  },
  async onInput(el) {
    if (el.id === 'pro-note') { P.note = el.value; return; }
    if (el.id !== 'pro-file') return;
    const f = el.files && el.files[0];
    if (!f) return;
    if (f.size > 15 * 1024 * 1024) { P.err = 'File terlalu besar. Pilih gambar lain.'; render(); return; }
    P.err = ''; P.busy = 'prep'; render();
    const out = await shrink(f);
    if (P.preview) URL.revokeObjectURL(P.preview);
    P.file = out; P.fname = f.name || 'resit';
    P.preview = /^image\/(jpeg|png|webp|gif)$/.test(out.type) ? URL.createObjectURL(out) : '';
    if (out.size > 6 * 1024 * 1024) { P.err = 'File terlalu besar. Hantar gambar bawah 6 MB.'; P.file = null; }
    P.busy = ''; render();
  },
  actions: {
    prosend: async () => {
      if (!P.file) return;
      P.busy = 'send'; P.err = ''; P.msg = ''; render();
      try {
        await sendReceipt(P.file, P.note);
        if (P.preview) URL.revokeObjectURL(P.preview);
        Object.assign(P, { file: null, preview: '', fname: '', note: '', again: false, msg: 'Resit dihantar. Kami akan semak secepat mungkin.' });
      } catch (e) {
        P.err = e.code === 'P0002' ? 'Akaun ni dah Pro.' : e.code === 'P0003' ? 'Terlalu banyak cubaan hari ni. Cuba esok, atau emel kami.' : e.message;
        if (e.code === 'P0002') refreshPro(true).catch(() => {});
      }
      P.busy = ''; render();
    },
    procheck: async () => {
      P.checking = true; render();
      try { await refreshPro(true); P.msg = isPro() ? 'Pro dah aktif. Selamat berlatih!' : ''; } catch (e) { P.err = e.message; }
      P.checking = false; render();
    },
    proagain: () => { P.again = true; render(); },
  },
};

// ───────── Page kunci ─────────
// Tab menu ikut jenis benda yang dikunci.
const TAB = [[/^(l|op|opz)-/, 'opening'], [/^e-/, 'end'], [/^juara/, 'juara'], [/^(rush|pz-|kira|puzzle-silap)/, 'puzzle'], [/^(g-|main)/, 'play'], [/^b-/, 'laluan']];
export const lockPage = {
  id: 'prolock', tab: 'pro', board: false, lock: null,
  match: () => null,
  enter() { const h = (this.lock && this.lock.hash) || ''; this.tab = (TAB.find(([re]) => re.test(h)) || [, 'pro'])[1]; markFunnel('lock'); },
  render() {
    const L = this.lock || { what: 'Ciri ni', why: '' };
    const fb = botByLv(FREE.bot);
    return `<section class="page prolock"><div class="lock-card">
      <span class="lock-ic">${icon('lock')}</span>
      ${proTag()}
      <h1>${esc(L.what)} untuk Masta Pro</h1>
      ${L.why ? `<p class="lock-why">${esc(L.why)}</p>` : ''}
      <p class="lock-price"><b>${priceHtml()}</b> sekali bayar, seumur hidup, untuk semua pemain dalam akaun kau.</p>
      ${promoBar('small')}
      ${perks(4)}
      <div class="lock-act">
        <a class="btn cta" href="#pro">${icon('f-crown')}Dapatkan Pro</a>
        ${L.bot ? `<button class="btn" data-act="lockbot">Main lawan ${esc(fb.name)} (${fb.rating}), percuma</button>` : ''}
        <button class="btn outline" data-act="lockback">${icon('back')}Balik</button>
      </div>
    </div></section>`;
  },
  actions: {
    lockback: () => { if (history.length > 1) history.back(); else navigate('utama'); },
    lockbot: () => { store.level = FREE.bot; save(); navigate('main', { fresh: true }); },
  },
};
