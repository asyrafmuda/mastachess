// Admin panel (#admin): statistik keseluruhan untuk pemilik Masta Chess.
// Tak ada dalam menu. Admin log masuk dengan emel dan password sendiri, berasingan dari akaun pengguna
// (sesi disimpan dalam 'masta.admin', tak kacau sesi akaun atau sync progress).
// Server yang semak siapa admin (supabase/admin.sql dan admin-users.sql). Tiada cara jadi admin
// dari app: admin ditambah dari Supabase SQL Editor sahaja.
import { esc } from '../core/util.js';
import { render } from '../core/app.js';
import { icon, communityCard } from '../core/ui.js';
import { SB_URL, SB_KEY, refreshCommunity, showPhone, normPhone, publicUrl } from '../core/cloud.js';

const AKEY = 'masta.admin';
const CF_WA = 'https://dash.cloudflare.com/57edb650002bd5a49d67d5d9e5980d70/web-analytics';
const read = () => { try { return JSON.parse(localStorage.getItem(AKEY)); } catch (e) { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(AKEY, JSON.stringify(v)); else localStorage.removeItem(AKEY); } catch (e) { /* tak apa */ } };

const A = { tab: 'sum', email: '', busy: false, err: '', data: null, users: null, q: '', at: 0, link: null, linkMsg: '', linkErr: '' };
// Tab Pro: senarai resit dan akaun Pro (admin_pro_list), URL resit (signed, 1 jam), borang QR dan bagi Pro.
// Corong ke Pro (admin_funnel, supabase/funnel.sql).
const F = { days: 30, data: null, err: '', busy: false };
const R = { list: null, err: '', msg: '', busy: '', rc: {}, why: {}, ask: '', qr: '', note: null, qrFile: null, qrPrev: '', phone: '', showOld: false };
let SES = read();

const MSG = {
  invalid_credentials: 'Emel atau password salah.',
  over_request_rate_limit: 'Terlalu banyak cubaan. Tunggu sekejap.',
  '42501': 'Akaun ni bukan admin.',
  '22023': 'Link mesti mula dengan https:// dan tiada ruang.',
  PGRST202: 'Fungsi Pro belum ada. Run supabase/pro.sql dalam Supabase SQL Editor dulu.',
  P0004: 'Tiada akaun dengan no ni.',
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
function logout() { SES = null; write(null); A.data = null; A.users = null; A.link = null; R.list = null; R.rc = {}; }

async function load() {
  A.busy = true; A.err = ''; render();
  try {
    const [d, u] = await Promise.all([rpc('admin_overview'), rpc('admin_users')]);
    A.data = d; A.users = u || [];
    A.at = Date.now();
    if (A.link === null) A.link = A.data.link || '';
    loadPro();
    loadFunnel();
  } catch (e) {
    if (e.code === '42501' || e.code === 'auth') logout();
    A.err = e.message;
  }
  A.busy = false; render();
}

// ───────── Corong ─────────
async function loadFunnel() {
  F.busy = true; F.err = ''; render();
  try { F.data = await rpc('admin_funnel', { days: F.days }); } catch (e) { F.err = e.code === 'PGRST202' ? 'Fungsi corong belum ada. Run supabase/funnel.sql dalam Supabase SQL Editor dulu.' : e.message; }
  F.busy = false; render();
}
const STEP = {
  signup: ['Daftar akaun', 'Akaun baru'],
  player: ['Ada pemain', 'Tambah diri sendiri atau anak'],
  practice: ['Berlatih', 'Puzzle, drill, game atau endgame sekurang-kurangnya sehari'],
  return: ['Datang balik', 'Berlatih 2 hari berbeza atau lebih'],
  lock: ['Jumpa ciri Pro', 'Buka benda yang dikunci, atau habis 20 puzzle sehari'],
  pro_page: ['Buka page Pro', 'Tengok harga dan QR'],
  receipt: ['Hantar resit', 'Dah bayar dan upload resit'],
  paid: ['Jadi Pro', 'Resit diluluskan atau Pro manual'],
};
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
function funnelView() {
  const seg = `<div class="seg ad-fseg">${[[30, '30 hari'], [7, '7 hari'], [0, 'Semua']].map(([d, l]) => `<button data-act="adfdays" data-d="${d}" aria-pressed="${F.days === d}">${l}</button>`).join('')}</div>`;
  if (F.err) return `<section class="panel ad-wide"><div class="panel-h"><h2>Corong ke Pro</h2></div><p class="auth-alert bad">${esc(F.err)}</p></section>`;
  const st = (F.data && F.data.steps) || [];
  if (!st.length) return `<section class="panel ad-wide"><div class="panel-h"><h2>Corong ke Pro</h2></div><p class="muted">${F.busy ? 'Tengah kira…' : 'Takde data.'}</p></section>`;
  const top = st[0].n || 0;
  // Langkah dengan peratus tercicir paling besar (dari langkah sebelum), untuk ditanda.
  let worst = -1, wv = -1;
  st.forEach((x, i) => { if (i && st[i - 1].n) { const drop = 100 - pctOf(x.n, st[i - 1].n); if (drop > wv) { wv = drop; worst = i; } } });
  const rows = st.map((x, i) => {
    const [name, sub] = STEP[x.k] || [x.k, ''];
    const prev = i ? st[i - 1].n : 0, w = top ? Math.max(x.n ? 2 : 0, (x.n / top) * 100) : 0;
    const conv = i ? (prev ? `${pctOf(x.n, prev)}% dari langkah sebelum` : '–') : 'Mula';
    return `<li class="${i === worst && wv > 0 ? 'worst' : ''}"><span class="af-n">${i + 1}</span>
      <span class="af-t"><b>${name}</b><small>${sub}</small></span>
      <div class="af-bar"><i style="width:${w}%"></i></div>
      <span class="af-v"><b>${n(x.n)}</b><small>${i ? `${pctOf(x.n, top)}% semua` : ''}</small></span>
      <span class="af-c">${conv}${i === worst && wv > 0 ? ' · <em>paling ramai tercicir</em>' : ''}</span></li>`;
  }).join('');
  return `<section class="panel ad-wide ad-funnel"><div class="panel-h"><h2>Corong ke Pro</h2>${seg}</div>
    <ol class="af">${rows}</ol>
    <p class="ad-note">Dikira ikut akaun ${F.days ? `yang daftar dalam ${F.days} hari lepas` : 'sejak mula'}. Pelawat tanpa akaun tak masuk (tengok Cloudflare Web Analytics). "Jumpa ciri Pro" dan "Buka page Pro" direkod sejak Dis 2026, jadi akaun lama mungkin kurang dikira.</p></section>`;
}

// ───────── Pro ─────────
async function loadPro() {
  R.err = '';
  try {
    const [l, ps] = await Promise.all([rpc('admin_pro_list'), call('/rest/v1/rpc/public_settings', {})]);
    R.list = l; R.qr = (ps && ps.pro_qr) || '';
    if (R.note === null) R.note = (ps && ps.pro_note) || '';
    signAll();
  } catch (e) { R.err = e.message; }
  render();
}
// URL resit (bucket private): signed URL 1 jam, dibuat sekali untuk setiap resit.
async function signAll() {
  const todo = ((R.list && R.list.requests) || []).filter((r) => r.receipt && !R.rc[r.receipt] && (r.status === 'pending' || R.showOld));
  await Promise.all(todo.map(async (r) => {
    try {
      const j = await call('/storage/v1/object/sign/receipts/' + r.receipt.split('/').map(encodeURIComponent).join('/'), { expiresIn: 3600 }, await token());
      const u = j && (j.signedURL || j.signedUrl);
      if (u) R.rc[r.receipt] = SB_URL + '/storage/v1' + (u.startsWith('/') ? u : '/' + u);
    } catch (e) { R.rc[r.receipt] = 'x'; }
  }));
  if (todo.length) render();
}
async function proDo(fn, body, msg) {
  R.busy = fn; R.err = ''; R.msg = ''; render();
  try { R.list = await rpc(fn, body); R.msg = msg; signAll(); } catch (e) { R.err = e.message; }
  R.busy = ''; render();
}
async function saveQr() {
  R.busy = 'qr'; R.err = ''; R.msg = ''; render();
  try {
    let path = R.qr;
    if (R.qrFile) {
      const f = R.qrFile, ext = f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg';
      path = `qr-${Date.now().toString(36)}.${ext}`;
      let r;
      try { r = await fetch(`${SB_URL}/storage/v1/object/masta-public/${path}`, { method: 'POST', body: f, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + (await token()), 'Content-Type': f.type || 'image/jpeg' } }); } catch (e) { throw new Error('Tak dapat sambung ke internet.'); }
      if (!r.ok) { const j = await r.json().catch(() => null); throw new Error((j && j.message) || 'QR tak dapat diupload.'); }
    }
    const ps = await rpc('admin_set_pro', { qr: path, note: R.note || '' });
    R.qr = (ps && ps.pro_qr) || ''; R.note = (ps && ps.pro_note) || '';
    if (R.qrPrev) URL.revokeObjectURL(R.qrPrev);
    R.qrFile = null; R.qrPrev = '';
    R.msg = 'QR dan nota bayaran disimpan. Pengguna nampak dalam page Pro.';
    refreshCommunity(true).catch(() => {});
  } catch (e) { R.err = e.message; }
  R.busy = ''; render();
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
const proPhones = () => new Set(((R.list && R.list.pro) || []).map((u) => u.phone));
function usersView() {
  const all = A.users || [], list = all.filter((p) => match(p, A.q.trim()));
  const kids = all.reduce((a, p) => a + p.kids.length, 0);
  const selfN = all.filter((p) => p.kids.some((k) => k.self)).length;
  const rows = list.map((p) => {
    const kl = p.kids.length ? p.kids.map((k) => `<li><b>${esc(k.name || k.user)}</b>${k.name && k.name !== k.user ? ` <small>@${esc(k.user)}</small>` : ''} <em class="ad-who">${k.self ? 'Sendiri' : 'Anak'}</em>
        <span>Rating ${n(k.rating)} · ${n(k.solved)} puzzle · ${n(k.lines)} line · aktif ${esc(lastDay(k.last))}</span></li>`).join('') : '<li class="muted">Belum ada pemain</li>';
    return `<article class="ad-user">
      <div class="ad-u-top"><div><b class="ad-phone">${esc(showPhone(p.phone))}${proPhones().has(p.phone) ? ' <span class="tag pro">PRO</span>' : ''}</b>${p.name ? `<small class="ad-pname">${esc(p.name)}</small>` : ''}<small>Daftar ${esc(when(p.created))} · log masuk ${esc(when(p.seen))}</small></div>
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
  const pp = proPhones();
  const out = [['No phone', 'Nama akaun', 'Pro', 'Daftar', 'Log masuk terakhir', 'Username pemain', 'Nama pemain', 'Jenis', 'Rating', 'Puzzle selesai', 'Line hafal', 'Aktif terakhir'].map(q).join(',')];
  for (const p of A.users || []) {
    const base = [showPhone(p.phone), p.name || '', pp.has(p.phone) ? 'Pro' : '', when(p.created), when(p.seen)];
    if (!p.kids.length) out.push([...base, '', '', '', '', '', '', ''].map(q).join(','));
    for (const k of p.kids) out.push([...base, k.user, k.name, k.self ? 'Sendiri' : 'Anak', k.rating, k.solved, k.lines, k.last || ''].map(q).join(','));
  }
  const url = URL.createObjectURL(new Blob(['\ufeff' + out.join('\n')], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = `masta-chess-pengguna-${(A.data && A.data.today) || 'data'}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Tab Pro: resit menunggu, QR bayaran, bagi Pro terus, senarai akaun Pro.
const rm = (v) => `RM${Number(v || 0).toLocaleString('ms-MY', { maximumFractionDigits: 2 })}`;
const ago = (t) => { const m = (Date.now() - Date.parse(t)) / 60000; return m < 60 ? `${Math.max(1, Math.round(m))} minit lepas` : m < 1440 ? `${Math.round(m / 60)} jam lepas` : when(t); };
function receipt(r) {
  const u = R.rc[r.receipt];
  if (!u) return '<span class="ad-rc wait">Tengah ambil resit…</span>';
  if (u === 'x') return '<span class="ad-rc wait">Resit tak dapat dibuka</span>';
  return /\.pdf$/i.test(r.receipt) ? `<a class="btn small" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${icon('eye')}Buka resit (PDF)</a>`
    : `<a class="ad-rc" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="Buka saiz penuh"><img src="${esc(u)}" alt="Resit dari ${esc(showPhone(r.phone))}" loading="lazy"></a>`;
}
function reqCard(r) {
  const pend = r.status === 'pending';
  const who = (r.players || []).filter(Boolean);
  return `<article class="ad-req ${r.status}">
    ${receipt(r)}
    <div class="ad-req-b">
      <div class="ad-u-top"><div><b class="ad-phone">${esc(showPhone(r.phone))}</b>${r.name ? `<small class="ad-pname">${esc(r.name)}</small>` : ''}<small>${esc(ago(r.at))} · ${rm(r.amount)}${who.length ? ` · pemain: ${esc(who.join(', '))}` : ''}</small></div>
        <a class="btn small" href="https://wa.me/${esc(r.phone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
      ${r.note ? `<p class="ad-req-note">Nota: ${esc(r.note)}</p>` : ''}
      ${pend ? (R.ask === r.id
        ? `<div class="ad-rej"><label class="field"><span>Sebab tolak (pengguna nampak)</span><input id="ad-why" type="text" maxlength="200" value="${esc(R.why[r.id] || '')}" placeholder="Contoh: bayaran RM10 tak jumpa dalam akaun bank"></label>
            <div class="row"><button class="btn small danger" data-act="adrejok" data-id="${r.id}" ${R.busy ? 'disabled' : ''}>Tolak resit</button><button class="btn small" data-act="adrejno">Batal</button></div></div>`
        : `<div class="row"><button class="btn primary" data-act="adok" data-id="${r.id}" ${R.busy ? 'disabled' : ''}>${icon('tick')}${R.busy === 'admin_pro_decide' ? 'Sekejap…' : 'Approve, bagi Pro'}</button><button class="btn outline" data-act="adrej" data-id="${r.id}">Tolak</button></div>`)
        : `<p class="ad-req-st">${r.status === 'approved' ? `${icon('tick')}Diluluskan` : `${icon('cross')}Ditolak${r.reason ? `: ${esc(r.reason)}` : ''}`}${r.decided ? `, ${esc(when(r.decided))}` : ''}</p>`}
    </div></article>`;
}
function proView() {
  if (!R.list) return R.err ? `<p class="auth-alert bad" role="alert">${esc(R.err)}</p><div class="row"><button class="btn" data-act="adproload">Cuba lagi</button></div>` : '<p class="muted">Tengah ambil data Pro…</p>';
  const L = R.list, reqs = L.requests || [], pend = reqs.filter((r) => r.status === 'pending'), old = reqs.filter((r) => r.status !== 'pending');
  const qr = R.qrPrev || publicUrl('masta-public', R.qr);
  return `${R.err ? `<p class="auth-alert bad" role="alert">${esc(R.err)}</p>` : ''}${R.msg ? `<p class="ak-ok">${esc(R.msg)}</p>` : ''}
    <div class="ad-tiles">
      ${tile('Akaun Pro', L.pro_count, `+${n(L.pro_7d)} dalam 7 hari`)}
      ${tile('Resit menunggu', L.pending, L.pending ? 'semak di bawah' : 'semua dah disemak')}
      <div class="ad-tile"><span>Kutipan (resit diluluskan)</span><b>${rm(L.revenue)}</b><small>tak termasuk Pro manual</small></div>
    </div>
    <div class="ad-grid ad-pro">
      <section class="panel ad-wide"><div class="panel-h"><h2>Resit menunggu</h2><small>${n(pend.length)}</small></div>
        ${pend.length ? `<div class="ad-reqs">${pend.map(reqCard).join('')}</div>` : '<p class="muted">Takde resit baru. Bila pengguna hantar resit, ia keluar kat sini.</p>'}
        <p class="ad-note">Semak dalam akaun bank: jumlah dan masa padan dengan resit. Approve terus buka Pro untuk semua pemain dalam akaun tu.</p></section>
      <section class="panel"><div class="panel-h"><h2>QR bayaran</h2></div>
        <div class="ad-qr">${qr ? `<img src="${esc(qr)}" alt="QR bayaran sekarang">` : `<span class="muted">${icon('lock')}Belum ada QR</span>`}</div>
        <label class="btn small ad-file">${icon('download')}${R.qrFile ? 'Tukar gambar' : qr ? 'Upload QR baru' : 'Upload gambar QR'}<input type="file" id="ad-qrfile" accept="image/png,image/jpeg,image/webp" hidden></label>
        <label class="field"><span>Nota bayaran (pengguna nampak bawah QR)</span><input id="ad-qrnote" type="text" maxlength="300" value="${esc(R.note || '')}" placeholder="Contoh: DuitNow QR, nama penerima Asyraf bin ..."></label>
        <div class="row"><button class="btn primary" data-act="adqr" ${R.busy ? 'disabled' : ''}>${R.busy === 'qr' ? 'Tengah simpan…' : 'Simpan QR dan nota'}</button></div></section>
      <section class="panel"><div class="panel-h"><h2>Bagi Pro terus</h2></div>
        <p class="ad-note">Untuk yang bayar cara lain, hadiah, atau tukar no phone. Guna no phone akaun dia.</p>
        <label class="field"><span>No phone akaun</span><input id="ad-prophone" type="tel" inputmode="tel" value="${esc(R.phone)}" placeholder="012-345 6789"></label>
        <div class="row"><button class="btn primary" data-act="adgrant" ${R.busy ? 'disabled' : ''}>Bagi Pro</button><button class="btn outline" data-act="adrevoke" ${R.busy ? 'disabled' : ''}>Tarik balik Pro</button></div></section>
      <section class="panel ad-wide"><div class="panel-h"><h2>Akaun Pro</h2><small>${n((L.pro || []).length)}</small></div>
        ${(L.pro || []).length ? `<ul class="ad-prolist">${L.pro.map((u) => `<li><span><b>${esc(showPhone(u.phone))}</b>${u.name ? ` <small>${esc(u.name)}</small>` : ''}</span><small>Pro sejak ${esc(when(u.since))}${u.manual ? ' · manual' : ''}</small><a class="btn small" href="https://wa.me/${esc(u.phone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>`).join('')}</ul>` : '<p class="muted">Belum ada akaun Pro.</p>'}</section>
      <section class="panel ad-wide"><details class="ad-old" ${R.showOld ? 'open' : ''}><summary data-act="adold">Resit yang dah disemak (${n(old.length)})</summary>
        ${R.showOld ? `<div class="ad-reqs">${old.map(reqCard).join('') || '<p class="muted">Takde lagi.</p>'}</div>` : ''}</details></section>
    </div>`;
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
    <div class="ad-tabs" role="tablist"><button role="tab" aria-selected="${A.tab === 'sum'}" class="${A.tab === 'sum' ? 'on' : ''}" data-act="adtab" data-t="sum">Ringkasan</button><button role="tab" aria-selected="${A.tab === 'users'}" class="${A.tab === 'users' ? 'on' : ''}" data-act="adtab" data-t="users">Pengguna (${n(d.parents)})</button><button role="tab" aria-selected="${A.tab === 'pro'}" class="${A.tab === 'pro' ? 'on' : ''}" data-act="adtab" data-t="pro">Pro${R.list && R.list.pending ? ` <em class="ad-badge">${n(R.list.pending)}</em>` : ''}</button></div>
    ${A.tab === 'pro' ? proView() : A.tab === 'users' ? usersView() : `<div class="ad-tiles">
      ${tile('Akaun berdaftar', d.parents, `+${n(d.parents_7d)} dalam 7 hari`)}
      ${tile('Pemain', d.kids, `+${n(d.kids_7d)} dalam 7 hari`)}
      ${tile('Aktif hari ni', ac.d1, 'pemain yang berlatih')}
      ${tile('Aktif 7 hari', ac.d7, 'pemain yang berlatih')}
      ${tile('Aktif 30 hari', ac.d30, 'pemain yang berlatih')}
      ${tile('Belum ada pemain', d.parents_nokid, 'akaun daftar, tiada pemain')}
      ${R.list ? tile('Akaun Pro', R.list.pro_count, R.list.pending ? `${n(R.list.pending)} resit menunggu` : `kutipan ${rm(R.list.revenue)}`) : ''}
    </div>
    <div class="ad-grid">
      ${funnelView()}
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
    if (el.id === 'ad-why') R.why[R.ask] = el.value;
    if (el.id === 'ad-qrnote') R.note = el.value;
    if (el.id === 'ad-prophone') R.phone = el.value;
    if (el.id === 'ad-qrfile' && el.files && el.files[0]) { if (R.qrPrev) URL.revokeObjectURL(R.qrPrev); R.qrFile = el.files[0]; R.qrPrev = URL.createObjectURL(R.qrFile); R.msg = 'QR baru dipilih. Tekan Simpan.'; render(); }
    if (el.id === 'ad-q') { A.q = el.value; const pos = el.selectionStart; render(); const i = document.getElementById('ad-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* tak apa */ } } }
  },
  actions: {
    adtab: (el) => { A.tab = el.dataset.t; if (A.tab === 'pro' && !R.list) loadPro(); render(); },
    adproload: () => loadPro(),
    adfdays: (el) => { F.days = +el.dataset.d; loadFunnel(); },
    adok: (el) => proDo('admin_pro_decide', { req: el.dataset.id, ok: true, why: '' }, 'Diluluskan. Akaun tu dah Pro.'),
    adrej: (el) => { R.ask = el.dataset.id; render(); },
    adrejno: () => { R.ask = ''; render(); },
    adrejok: (el) => { const why = (R.why[el.dataset.id] || '').trim(); R.ask = ''; proDo('admin_pro_decide', { req: el.dataset.id, ok: false, why }, 'Resit ditolak. Pengguna nampak sebab dia.'); },
    adqr: () => saveQr(),
    adgrant: () => { const ph = normPhone(R.phone); if (!ph) { R.err = 'No phone tak betul.'; render(); return; } proDo('admin_pro_set', { phone: ph, on_: true }, `Pro dibagi kepada ${showPhone(ph)}.`); },
    adrevoke: () => { const ph = normPhone(R.phone); if (!ph) { R.err = 'No phone tak betul.'; render(); return; } proDo('admin_pro_set', { phone: ph, on_: false }, `Pro ditarik balik dari ${showPhone(ph)}.`); },
    adold: () => { R.showOld = !R.showOld; if (R.showOld) signAll(); render(); },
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
