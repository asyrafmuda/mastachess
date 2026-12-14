// Admin panel (#admin): statistik keseluruhan untuk pemilik Masta Chess.
// Tak ada dalam menu. Admin log masuk dengan emel dan password sendiri, berasingan dari akaun pengguna
// (sesi disimpan dalam 'masta.admin', tak kacau sesi akaun atau sync progress).
// Server yang semak siapa admin (supabase/admin.sql dan admin-users.sql). Tiada cara jadi admin
// dari app: admin ditambah dari Supabase SQL Editor sahaja.
import { esc } from '../core/util.js';
import { render } from '../core/app.js';
import { icon, communityCard } from '../core/ui.js';
import { SB_URL, SB_KEY, refreshCommunity, showPhone } from '../core/cloud.js';

const AKEY = 'masta.admin';
const CF_WA = 'https://dash.cloudflare.com/57edb650002bd5a49d67d5d9e5980d70/web-analytics';
const read = () => { try { return JSON.parse(localStorage.getItem(AKEY)); } catch (e) { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(AKEY, JSON.stringify(v)); else localStorage.removeItem(AKEY); } catch (e) { /* tak apa */ } };

const A = { tab: 'sum', email: '', busy: false, err: '', data: null, users: null, q: '', at: 0, link: null, linkMsg: '', linkErr: '' };
let SES = read();

const MSG = {
  invalid_credentials: 'Emel atau password salah.',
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
function logout() { SES = null; write(null); A.data = null; A.users = null; A.link = null; }

async function load() {
  A.busy = true; A.err = ''; render();
  try {
    const [d, u] = await Promise.all([rpc('admin_overview'), rpc('admin_users')]);
    A.data = d; A.users = u || [];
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
  return `<section class="page auth"><div class="auth-card">
    <h1>Admin</h1>
    <p class="auth-sub">Log masuk dengan emel dan password admin.</p>
    <label class="field"><span>Emel</span><input id="ad-email" type="email" autocomplete="username" value="${esc(A.email)}" data-enter="adlogin"></label>
    <label class="field"><span>Password</span><input id="ad-pass" type="password" autocomplete="current-password" data-enter="adlogin"></label>
    ${A.err ? `<p class="auth-alert bad" role="alert">${esc(A.err)}</p>` : ''}
    <button class="btn primary block" data-act="adlogin" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Sekejap…' : 'Log masuk'}</button>
  </div></section>`;
}

const when = (t) => (t ? new Date(t).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
const lastDay = (k) => (k ? day(k) : 'belum');
function match(p, q) {
  if (!q) return true;
  const hay = [p.phone, showPhone(p.phone), p.name || '', ...p.kids.flatMap((k) => [k.user, k.name])].join(' ').toLowerCase().replace(/[\s-]/g, '');
  return hay.includes(q.toLowerCase().replace(/[\s-]/g, ''));
}
function usersView() {
  const all = A.users || [], list = all.filter((p) => match(p, A.q.trim()));
  const kids = all.reduce((a, p) => a + p.kids.length, 0);
  const selfN = all.filter((p) => p.kids.some((k) => k.self)).length;
  const rows = list.map((p) => {
    const kl = p.kids.length ? p.kids.map((k) => `<li><b>${esc(k.name || k.user)}</b>${k.name && k.name !== k.user ? ` <small>@${esc(k.user)}</small>` : ''} <em class="ad-who">${k.self ? 'Sendiri' : 'Anak'}</em>
        <span>Rating ${n(k.rating)} · ${n(k.solved)} puzzle · ${n(k.lines)} line · aktif ${esc(lastDay(k.last))}</span></li>`).join('') : '<li class="muted">Belum ada pemain</li>';
    return `<article class="ad-user">
      <div class="ad-u-top"><div><b class="ad-phone">${esc(showPhone(p.phone))}</b>${p.name ? `<small class="ad-pname">${esc(p.name)}</small>` : ''}<small>Daftar ${esc(when(p.created))} · log masuk ${esc(when(p.seen))}</small></div>
        <a class="btn small" href="https://wa.me/${esc(p.phone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
      <ul class="ad-kids">${kl}</ul></article>`;
  }).join('');
  return `<div class="ad-tools"><label class="field"><span>Cari no phone, nama atau username</span><input id="ad-q" type="search" value="${esc(A.q)}" autocomplete="off"></label>
      <button class="btn" data-act="adcsv" ${all.length ? '' : 'disabled'}>Muat turun CSV</button></div>
    <p class="ad-note">${n(all.length)} akaun, ${n(kids)} pemain. ${n(selfN)} akaun main sendiri${A.q ? `. ${n(list.length)} padan carian.` : '.'}</p>
    <div class="ad-users">${rows || '<p class="muted">Tiada yang padan.</p>'}</div>`;
}
function csv() {
  const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const out = [['No phone', 'Nama akaun', 'Daftar', 'Log masuk terakhir', 'Username pemain', 'Nama pemain', 'Jenis', 'Rating', 'Puzzle selesai', 'Line hafal', 'Aktif terakhir'].map(q).join(',')];
  for (const p of A.users || []) {
    const base = [showPhone(p.phone), p.name || '', when(p.created), when(p.seen)];
    if (!p.kids.length) out.push([...base, '', '', '', '', '', '', ''].map(q).join(','));
    for (const k of p.kids) out.push([...base, k.user, k.name, k.self ? 'Sendiri' : 'Anak', k.rating, k.solved, k.lines, k.last || ''].map(q).join(','));
  }
  const url = URL.createObjectURL(new Blob(['\ufeff' + out.join('\n')], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = `masta-chess-pengguna-${(A.data && A.data.today) || 'data'}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function dashView() {
  const d = A.data;
  if (!d) return `<section class="page admin"><header class="page-head"><h1>Admin</h1></header>${A.err ? `<p class="auth-alert bad">${esc(A.err)}</p>` : '<p class="muted">Tengah ambil data…</p>'}</section>`;
  const rows = d.by_day || [];
  const u = d.use7 || {}, w = d.work7 || {}, sm = d.sum || {}, ac = d.active || {};
  const time = new Date(A.at).toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  return `<section class="page admin">
    <header class="ad-head"><div><h1>Admin Masta Chess</h1><p>Data sehingga ${esc(time)}, ${esc(day(d.today))}.</p></div>
      <div class="row"><button class="btn small" data-act="adload" ${A.busy ? 'disabled' : ''}>${icon('redo')}Muat semula</button><button class="btn small" data-act="adout">Log keluar admin</button></div></header>
    ${A.err ? `<p class="auth-alert bad" role="alert">${esc(A.err)}</p>` : ''}
    <div class="ad-tabs" role="tablist"><button role="tab" aria-selected="${A.tab === 'sum'}" class="${A.tab === 'sum' ? 'on' : ''}" data-act="adtab" data-t="sum">Ringkasan</button><button role="tab" aria-selected="${A.tab === 'users'}" class="${A.tab === 'users' ? 'on' : ''}" data-act="adtab" data-t="users">Pengguna (${n(d.parents)})</button></div>
    ${A.tab === 'users' ? usersView() : `<div class="ad-tiles">
      ${tile('Akaun berdaftar', d.parents, `+${n(d.parents_7d)} dalam 7 hari`)}
      ${tile('Pemain', d.kids, `+${n(d.kids_7d)} dalam 7 hari`)}
      ${tile('Aktif hari ni', ac.d1, 'pemain yang berlatih')}
      ${tile('Aktif 7 hari', ac.d7, 'pemain yang berlatih')}
      ${tile('Aktif 30 hari', ac.d30, 'pemain yang berlatih')}
      ${tile('Belum ada pemain', d.parents_nokid, 'akaun daftar, tiada pemain')}
    </div>
    <div class="ad-grid">
      <section class="panel"><div class="panel-h"><h2>Pemain aktif setiap hari</h2><small>30 hari</small></div>${bars(rows, 'a', 'pemain aktif')}</section>
      <section class="panel"><div class="panel-h"><h2>Akaun baru</h2><small>30 hari</small></div>${bars(rows, 'p', 'akaun baru')}</section>
      <section class="panel"><div class="panel-h"><h2>Apa yang pemain buat</h2><small>7 hari</small></div>
        ${hbars([
          { k: 'Puzzle', v: u.puz, sub: `${n(w.puz)} puzzle` },
          { k: 'Drill opening', v: u.drill, sub: `${n(w.drill)} drill` },
          { k: 'Game lawan bot', v: u.game, sub: `${n(w.game)} game` },
          { k: 'Endgame', v: u.end, sub: `${n(w.end)} latihan` },
        ])}<p class="ad-note">Bar: berapa pemain guna. Nombor kecil: jumlah latihan.</p></section>
      <section class="panel"><div class="panel-h"><h2>Rating puzzle pemain</h2><small>yang dah cuba puzzle</small></div>
        ${hbars((d.rating || []).map((x) => ({ k: x.b, v: x.n })))}</section>
      <section class="panel"><div class="panel-h"><h2>Jumlah keseluruhan</h2></div>
        <div class="ad-tiles small">${tile('Puzzle selesai', sm.solved)}${tile('Line hafal', sm.lines)}${tile('Game lawan bot', sm.games)}${tile('Endgame lulus', sm.eg)}</div>
        ${hbars((d.kids_per_parent || []).map((x) => ({ k: String(x.n).replace('anak', 'pemain'), v: x.c })))}<p class="ad-note">Berapa pemain setiap akaun.</p></section>
      <section class="panel"><div class="panel-h"><h2>Link group komuniti</h2></div>
        <p class="ad-note">Letak link group WhatsApp atau Telegram. Kad <b>Sertai komuniti</b> keluar kat Utama dan Akaun untuk semua pemain. Kosongkan untuk sorok.</p>
        <label class="field"><span>Link (mula dengan https://)</span><input id="ad-link" type="text" inputmode="url" value="${esc(A.link || '')}" placeholder="https://chat.whatsapp.com/…" data-enter="adlink"></label>
        ${A.linkErr ? `<p class="auth-alert bad" role="alert">${esc(A.linkErr)}</p>` : ''}${A.linkMsg ? `<p class="ak-ok">${esc(A.linkMsg)}</p>` : ''}
        <div class="row"><button class="btn primary" data-act="adlink" ${A.busy ? 'disabled' : ''}>Simpan link</button></div>
        ${d.link ? `<p class="ad-note">Rupa kad sekarang:</p>${communityCard(d.link)}` : ''}</section>
      <section class="panel"><div class="panel-h"><h2>Pelawat tanpa akaun</h2></div>
        <p class="ad-note">Ramai main tanpa daftar. Bilangan pelawat (tanpa cookie) ada dalam Cloudflare Web Analytics untuk masta-chess.pages.dev.</p>
        <div class="row"><a class="btn" href="${CF_WA}" target="_blank" rel="noopener noreferrer">${icon('next')}Buka Cloudflare Web Analytics</a></div></section>
    </div>`}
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
    if (el.id === 'ad-q') { A.q = el.value; const pos = el.selectionStart; render(); const i = document.getElementById('ad-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* tak apa */ } } }
  },
  actions: {
    adtab: (el) => { A.tab = el.dataset.t; render(); },
    adcsv: () => csv(),
    adlogin: async () => {
      const em = (document.getElementById('ad-email') || {}).value || '', pw = (document.getElementById('ad-pass') || {}).value || '';
      A.email = em.trim();
      if (!A.email || !pw) { A.err = 'Isi emel dan password.'; render(); return; }
      A.busy = true; A.err = ''; render();
      try { keep(await call('/auth/v1/token?grant_type=password', { email: A.email, password: pw })); A.busy = false; await load(); } catch (e) { A.err = e.message; A.busy = false; render(); }
    },
    adload: () => load(),
    adout: () => { logout(); A.tab = 'sum'; A.err = ''; render(); },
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
