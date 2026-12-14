// Admin panel (#admin): statistik keseluruhan untuk pemilik Masta Chess.
// Tak ada dalam menu. Admin log masuk dengan emel dan password sendiri, berasingan dari akaun parent
// (sesi disimpan dalam 'masta.admin', tak kacau sesi parent atau sync progress).
// Server yang semak siapa admin (supabase/admin.sql). Panel ni cuma tunjuk jumlah keseluruhan:
// tiada no phone, nama atau username, ikut page Privasi.
import { esc } from '../core/util.js';
import { render } from '../core/app.js';
import { icon, communityCard } from '../core/ui.js';
import { SB_URL, SB_KEY, refreshCommunity } from '../core/cloud.js';

const AKEY = 'masta.admin';
const ADMIN_MAIL = 'sistemidaman@gmail.com';
const CF_WA = 'https://dash.cloudflare.com/57edb650002bd5a49d67d5d9e5980d70/web-analytics';
const read = () => { try { return JSON.parse(localStorage.getItem(AKEY)); } catch (e) { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(AKEY, JSON.stringify(v)); else localStorage.removeItem(AKEY); } catch (e) { /* tak apa */ } };

const A = { mode: 'login', email: '', busy: false, err: '', data: null, at: 0, link: null, linkMsg: '', linkErr: '' };
let SES = read();

const MSG = {
  invalid_credentials: 'Emel atau password salah.',
  user_already_exists: 'Emel ni dah ada akaun. Log masuk je.',
  weak_password: 'Password terlalu lemah. Guna sekurang-kurangnya 10 aksara.',
  over_request_rate_limit: 'Terlalu banyak cubaan. Tunggu sekejap.',
  '42501': 'Akaun ni bukan admin.',
  '22023': 'Link mesti mula dengan https:// dan tiada ruang.',
};
async function call(path, body, token) {
  const headers = { apikey: SB_KEY, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  let r;
  try { r = await fetch(SB_URL + path, { method: 'POST', headers, body: JSON.stringify(body || {}) }); } catch (e) { throw new Error('Tak dapat sambung ke internet.'); }
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    const c = (j && (j.error_code || j.code)) || '';
    const e = new Error(MSG[c] || (j && (j.msg || j.message)) || 'Ada masalah. Cuba lagi.');
    e.code = c; e.status = r.status;
    throw e;
  }
  return j;
}
const keep = (j) => { SES = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: j.user && j.user.email }; write(SES); };
async function token() {
  if (!SES) throw Object.assign(new Error('Log masuk dulu.'), { code: 'auth' });
  if (Date.now() < SES.exp - 60000) return SES.at;
  try { keep(await call('/auth/v1/token?grant_type=refresh_token', { refresh_token: SES.rt })); } catch (e) { logout(); throw Object.assign(new Error('Sesi admin tamat. Log masuk semula.'), { code: 'auth' }); }
  return SES.at;
}
const rpc = async (fn, body) => call('/rest/v1/rpc/' + fn, body, await token());
function logout() { SES = null; write(null); A.data = null; A.link = null; }

async function load() {
  A.busy = true; A.err = ''; render();
  try {
    A.data = await rpc('admin_overview');
    A.at = Date.now();
    if (A.link === null) A.link = A.data.link || '';
  } catch (e) {
    if (e.code === '42501' || e.code === 'auth') logout();
    A.err = e.message;
  }
  A.busy = false; render();
}

// ───────── Paparan ─────────
const n = (x) => Number(x || 0).toLocaleString('ms-MY');
const day = (d) => { const t = new Date(d + 'T00:00:00'); return t.toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }); };
const tile = (label, v, sub) => `<div class="ad-tile"><span>${label}</span><b>${n(v)}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;

// Carta bar satu siri: setiap bar ada tooltip bila hover atau fokus, nilai tertinggi dilabel.
function bars(rows, key, label) {
  const max = Math.max(1, ...rows.map((r) => r[key]));
  const peak = rows.reduce((b, r, i) => (r[key] > rows[b][key] ? i : b), 0);
  const cols = rows.map((r, i) => {
    const v = r[key], h = v ? Math.max(4, Math.round((v / max) * 100)) : 0;
    return `<div class="ad-col" tabindex="0" data-tip="${esc(day(r.d))}: ${n(v)} ${esc(label)}" aria-label="${esc(day(r.d))}, ${n(v)} ${esc(label)}">
      ${i === peak && v ? `<em>${n(v)}</em>` : ''}<i style="height:${h}%"></i></div>`;
  }).join('');
  const tbl = rows.map((r) => `<tr><td>${esc(day(r.d))}</td><td>${n(r[key])}</td></tr>`).join('');
  return `<div class="ad-chart"><div class="ad-y"><span>${n(max)}</span><span>0</span></div><div class="ad-bars">${cols}</div></div>
    <div class="ad-x"><span>${esc(day(rows[0].d))}</span><span>${esc(day(rows[rows.length - 1].d))}</span></div>
    <details class="ad-tbl"><summary>Tengok jadual</summary><table><thead><tr><th>Hari</th><th>${esc(label)}</th></tr></thead><tbody>${tbl}</tbody></table></details>`;
}
// Bar melintang untuk kategori (contoh rating, ciri yang diguna).
function hbars(items) {
  const max = Math.max(1, ...items.map((x) => x.v));
  return `<ul class="ad-h">${items.map((x) => `<li><span>${esc(x.k)}</span><div class="ad-track"><i style="width:${x.v ? Math.max(2, (x.v / max) * 100) : 0}%"></i></div><b>${n(x.v)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</li>`).join('')}</ul>`;
}

function loginView() {
  const setup = A.mode === 'setup';
  return `<section class="page auth"><div class="auth-card">
    <h1>${setup ? 'Cipta akaun admin' : 'Admin Masta Chess'}</h1>
    <p class="auth-sub">${setup ? `Sekali je. Guna emel ${ADMIN_MAIL} dan password yang kuat (sekurang-kurangnya 10 aksara). Lepas akaun pertama dicipta, tiada akaun lain boleh jadi admin.` : 'Untuk pemilik Masta Chess sahaja. Log masuk dengan emel dan password admin.'}</p>
    <label class="field"><span>Emel</span><input id="ad-email" type="email" autocomplete="username" value="${esc(A.email)}" placeholder="${ADMIN_MAIL}" data-enter="${setup ? 'adsetup' : 'adlogin'}"></label>
    <label class="field"><span>Password</span><input id="ad-pass" type="password" autocomplete="${setup ? 'new-password' : 'current-password'}" data-enter="${setup ? 'adsetup' : 'adlogin'}"></label>
    ${setup ? '<label class="field"><span>Taip semula password</span><input id="ad-pass2" type="password" autocomplete="new-password" data-enter="adsetup"></label>' : ''}
    ${A.err ? `<p class="auth-alert bad" role="alert">${esc(A.err)}</p>` : ''}
    <button class="btn primary block" data-act="${setup ? 'adsetup' : 'adlogin'}" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Sekejap…' : setup ? 'Cipta dan masuk' : 'Log masuk'}</button>
    <p class="auth-alt">${setup ? '<button class="linkbtn" data-act="admode" data-m="login">Dah ada akaun admin? Log masuk</button>' : '<button class="linkbtn" data-act="admode" data-m="setup">Kali pertama? Cipta akaun admin</button>'}</p>
  </div></section>`;
}

function dashView() {
  const d = A.data;
  if (!d) return `<section class="page admin"><header class="page-head"><h1>Admin</h1></header>${A.err ? `<p class="auth-alert bad">${esc(A.err)}</p>` : '<p class="muted">Tengah ambil data…</p>'}</section>`;
  const rows = d.by_day || [];
  const u = d.use7 || {}, w = d.work7 || {}, sm = d.sum || {}, ac = d.active || {};
  const time = new Date(A.at).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  return `<section class="page admin">
    <header class="ad-head"><div><h1>Admin Masta Chess</h1><p>Data sehingga ${esc(time)}, ${esc(day(d.today))}. Semua nombor ialah jumlah keseluruhan.</p></div>
      <div class="row"><button class="btn small" data-act="adload" ${A.busy ? 'disabled' : ''}>${icon('redo')}Muat semula</button><button class="btn small" data-act="adout">Log keluar admin</button></div></header>
    ${A.err ? `<p class="auth-alert bad" role="alert">${esc(A.err)}</p>` : ''}
    <div class="ad-tiles">
      ${tile('Parent berdaftar', d.parents, `+${n(d.parents_7d)} dalam 7 hari`)}
      ${tile('Anak (profil)', d.kids, `+${n(d.kids_7d)} dalam 7 hari`)}
      ${tile('Aktif hari ni', ac.d1, 'anak yang berlatih')}
      ${tile('Aktif 7 hari', ac.d7, 'anak yang berlatih')}
      ${tile('Aktif 30 hari', ac.d30, 'anak yang berlatih')}
      ${tile('Belum tambah anak', d.parents_nokid, 'parent daftar, tiada anak')}
    </div>
    <div class="ad-grid">
      <section class="panel"><div class="panel-h"><h2>Anak aktif setiap hari</h2><small>30 hari</small></div>${bars(rows, 'a', 'anak aktif')}</section>
      <section class="panel"><div class="panel-h"><h2>Parent daftar baru</h2><small>30 hari</small></div>${bars(rows, 'p', 'parent baru')}</section>
      <section class="panel"><div class="panel-h"><h2>Apa yang anak buat</h2><small>7 hari</small></div>
        ${hbars([
          { k: 'Puzzle', v: u.puz, sub: `${n(w.puz)} puzzle` },
          { k: 'Drill opening', v: u.drill, sub: `${n(w.drill)} drill` },
          { k: 'Game lawan bot', v: u.game, sub: `${n(w.game)} game` },
          { k: 'Endgame', v: u.end, sub: `${n(w.end)} latihan` },
        ])}<p class="ad-note">Bar: berapa anak guna. Nombor kecil: jumlah latihan.</p></section>
      <section class="panel"><div class="panel-h"><h2>Rating puzzle anak</h2><small>yang dah cuba puzzle</small></div>
        ${hbars((d.rating || []).map((x) => ({ k: x.b, v: x.n })))}</section>
      <section class="panel"><div class="panel-h"><h2>Jumlah keseluruhan</h2></div>
        <div class="ad-tiles small">${tile('Puzzle selesai', sm.solved)}${tile('Line hafal', sm.lines)}${tile('Game lawan bot', sm.games)}${tile('Endgame lulus', sm.eg)}</div>
        ${hbars((d.kids_per_parent || []).map((x) => ({ k: x.n, v: x.c })))}<p class="ad-note">Berapa anak setiap parent.</p></section>
      <section class="panel"><div class="panel-h"><h2>Link group komuniti</h2></div>
        <p class="ad-note">Letak link group WhatsApp atau Telegram. Kad <b>Sertai komuniti</b> keluar kat Utama dan Akaun untuk semua pemain. Kosongkan untuk sorok.</p>
        <label class="field"><span>Link (mula dengan https://)</span><input id="ad-link" type="text" inputmode="url" value="${esc(A.link || '')}" placeholder="https://chat.whatsapp.com/…" data-enter="adlink"></label>
        ${A.linkErr ? `<p class="auth-alert bad" role="alert">${esc(A.linkErr)}</p>` : ''}${A.linkMsg ? `<p class="ak-ok">${esc(A.linkMsg)}</p>` : ''}
        <div class="row"><button class="btn primary" data-act="adlink" ${A.busy ? 'disabled' : ''}>Simpan link</button></div>
        ${d.link ? `<p class="ad-note">Rupa kad sekarang:</p>${communityCard(d.link)}` : ''}</section>
      <section class="panel"><div class="panel-h"><h2>Pelawat tanpa akaun</h2></div>
        <p class="ad-note">Ramai main tanpa daftar. Bilangan pelawat (tanpa cookie) ada dalam Cloudflare Web Analytics untuk masta-chess.pages.dev.</p>
        <div class="row"><a class="btn" href="${CF_WA}" target="_blank" rel="noopener noreferrer">${icon('next')}Buka Cloudflare Web Analytics</a></div></section>
    </div>
  </section>`;
}

export default {
  id: 'admin', tab: 'akaun', board: false,
  match: (h) => (h === 'admin' ? '' : null),
  enter() { if (SES && !A.data && !A.busy) setTimeout(load, 0); },
  render() { return SES ? dashView() : loginView(); },
  onInput(el) {
    if (el.id === 'ad-email') A.email = el.value;
    if (el.id === 'ad-link') { A.link = el.value; A.linkMsg = ''; A.linkErr = ''; }
  },
  actions: {
    admode: (el) => { A.mode = el.dataset.m; A.err = ''; render(); },
    adlogin: async () => {
      const em = (document.getElementById('ad-email') || {}).value || '', pw = (document.getElementById('ad-pass') || {}).value || '';
      A.email = em.trim();
      if (!A.email || !pw) { A.err = 'Isi emel dan password.'; render(); return; }
      A.busy = true; A.err = ''; render();
      try { keep(await call('/auth/v1/token?grant_type=password', { email: A.email, password: pw })); A.busy = false; await load(); } catch (e) { A.err = e.message; A.busy = false; render(); }
    },
    adsetup: async () => {
      const em = ((document.getElementById('ad-email') || {}).value || '').trim().toLowerCase();
      const pw = (document.getElementById('ad-pass') || {}).value || '', pw2 = (document.getElementById('ad-pass2') || {}).value || '';
      A.email = em;
      if (em !== ADMIN_MAIL) { A.err = `Akaun admin mesti guna ${ADMIN_MAIL}.`; render(); return; }
      if (pw.length < 10) { A.err = 'Password sekurang-kurangnya 10 aksara.'; render(); return; }
      if (pw !== pw2) { A.err = 'Password tak sama. Taip semula.'; render(); return; }
      A.busy = true; A.err = ''; render();
      try {
        keep(await call('/auth/v1/signup', { email: em, password: pw }));
        const ok = await rpc('claim_admin');
        if (!ok) throw Object.assign(new Error('Admin dah ada. Log masuk dengan akaun admin.'), { code: '42501' });
        A.busy = false; await load();
      } catch (e) { if (e.code === '42501') logout(); A.err = e.message; A.busy = false; render(); }
    },
    adload: () => load(),
    adout: () => { logout(); A.mode = 'login'; A.err = ''; render(); },
    adlink: async () => {
      const v = ((document.getElementById('ad-link') || {}).value || '').trim();
      A.busy = true; A.linkErr = ''; A.linkMsg = ''; render();
      try {
        await rpc('admin_set_link', { u: v });
        A.link = v; if (A.data) A.data.link = v;
        A.linkMsg = v ? 'Link disimpan. Kad Sertai komuniti akan keluar untuk pemain.' : 'Link dibuang. Kad komuniti disorok.';
        refreshCommunity(true).catch(() => {});
      } catch (e) { A.linkErr = e.message; }
      A.busy = false; render();
    },
  },
};
