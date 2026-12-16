// Akaun cloud (Supabase): parent masuk guna no phone, setiap anak ada username unik,
// dan progress anak disimpan dalam cloud supaya boleh sambung kat phone atau laptop lain.
//
// Cara simpan:
// - Progress tetap disimpan dalam browser macam biasa (store.js). Profil yang dipautkan dengan anak
//   dalam cloud ada { kid, user, owner }.
// - Setiap kali progress berubah (save), kita hantar ke cloud lepas beberapa saat (debounce),
//   dan terus bila app ditutup atau disorok.
// - Bila app dibuka, kita semak cloud. Kalau device lain dah hantar progress lebih baru, kita ambil
//   dan muat semula. Kalau dua-dua device ada perubahan, kita ambil yang lebih banyak latihan.
//
// Keselamatan: publishable key selamat untuk browser. Data dilindungi Row Level Security dalam
// Supabase (lihat supabase/schema.sql): parent cuma boleh baca dan ubah anak sendiri.
// Login guna no phone je (tanpa PIN atau SMS): password dijana dari no phone.
import { store, save, onSave, activeProf, linkProfile, profileForKid, addKidProfile, replaceActive, switchProfile, dropProfiles, ownedProfiles } from './store.js';
import { sk } from './reward.js';
import { cloudSummary } from './streak.js';

export const SB_URL = 'https://tvetmynaferllevyicvv.supabase.co';
export const SB_KEY = 'sb_publishable_OaNjzF8tGKGixaMClcQ3Dw_K81uOcda';
const MAIL = '@masta-chess.pages.dev';
const SKEY = 'masta.cloud';
const MKEY = 'masta.sync';

const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const writeJSON = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* tak apa */ } };

// ───────── No phone ─────────
// Terima 012-345 6789, +6012 345 6789, 6012..., 12345678 9. Simpan sebagai digit dengan kod negara (60...).
export function normPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '6' + d;
  else if (/^1\d{8,9}$/.test(d)) d = '60' + d;
  return /^\d{10,15}$/.test(d) ? d : '';
}
// 60123456789 → 012-345 6789
export function showPhone(p) {
  if (!p) return '';
  if (p.startsWith('60')) { const l = '0' + p.slice(2); return `${l.slice(0, 3)}-${l.slice(3, l.length - 4)} ${l.slice(-4)}`; }
  return '+' + p;
}
const creds = (phone) => ({ email: phone + MAIL, password: 'masta-chess:' + phone });

// ───────── Ralat ─────────
const MSG = {
  net: 'Tak dapat sambung ke internet. Cuba lagi bila ada line.',
  taken: 'Username ni dah diambil. Cuba yang lain.',
  format: 'Username 3 hingga 20 aksara: huruf kecil, nombor atau _.',
  limit: 'Satu akaun boleh ada 10 pemain je.',
  auth: 'Sesi tamat. Log masuk semula.',
  busy: 'Terlalu banyak cubaan. Tunggu sekejap, lepas tu cuba lagi.',
  gone: 'Anak ni dah tak ada dalam akaun ni.',
  unsynced: 'Ada progress yang belum disimpan ke cloud sebab takde internet. Kalau log keluar sekarang, progress tu hilang dari device ni.',
};
class CloudError extends Error { constructor(code, msg) { super(msg || MSG[code] || 'Ada masalah dengan cloud. Cuba lagi.'); this.code = code; } }
const errOf = (status, j) => {
  // Auth (GoTrue) bagi error_code; database (PostgREST) bagi code macam '23505'.
  const c = (j && (j.error_code || (typeof j.code === 'string' ? j.code : ''))) || '';
  if (c === '23505') return new CloudError('taken');
  if (c === '23514') return new CloudError('format');
  if (c === 'P0001') return new CloudError('limit', j && j.message && !/^Had 10 anak/.test(j.message) ? j.message : undefined);
  if ((c === 'P0002' || c === '22023' || c === '42501') && j && j.message) return new CloudError(c, j.message);
  if (status === 429 || c === 'over_request_rate_limit' || c === 'over_email_send_rate_limit') return new CloudError('busy');
  if (status === 401 || status === 403) return new CloudError('auth');
  return new CloudError(c || 'err');
};

async function req(path, { method = 'GET', body, token, prefer, keepalive } = {}) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const tm = ctl ? setTimeout(() => ctl.abort(), 15000) : 0;
  const headers = { apikey: SB_KEY, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (prefer) headers.Prefer = prefer;
  let r;
  try {
    r = await fetch(SB_URL + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: ctl ? ctl.signal : undefined, keepalive: !!keepalive });
  } catch (e) { throw new CloudError('net'); } finally { clearTimeout(tm); }
  if (r.status === 204) return null;
  const j = await r.json().catch(() => null);
  if (!r.ok) throw errOf(r.status, j);
  return j;
}

// ───────── Sesi parent ─────────
let SES = readJSON(SKEY);
const setSession = (j, phone) => {
  const md = (j.user && j.user.user_metadata) || {};
  SES = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user.id, phone, name: md.name || (SES && SES.name) || '' };
  writeJSON(SKEY, SES);
};
export const session = () => (SES && SES.uid ? { uid: SES.uid, phone: SES.phone, name: SES.name || '' } : null);

async function login(phone) {
  const j = await req('/auth/v1/token?grant_type=password', { method: 'POST', body: creds(phone) });
  setSession(j, phone);
}
let tokP = null;
async function token() {
  if (!SES) throw new CloudError('auth');
  if (Date.now() < SES.exp - 60000) return SES.at;
  if (!tokP) {
    tokP = (async () => {
      try { setSession(await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: SES.rt } }), SES.phone); }
      catch (e) { if (e.code === 'net') throw e; await login(SES.phone); }
      return SES.at;
    })().finally(() => { tokP = null; });
  }
  return tokP;
}
async function api(path, opt = {}) {
  try { return await req(path, { ...opt, token: await token() }); }
  catch (e) {
    if (e.code !== 'auth' || !SES) throw e;
    SES.exp = 0; // token rosak: dapatkan baru sekali, lepas tu cuba lagi
    return req(path, { ...opt, token: await token() });
  }
}

// Panggil fungsi Supabase (RPC) sebagai akaun yang tengah login.
export const rpc = (fn, body) => api('/rest/v1/rpc/' + fn, { method: 'POST', body: body || {} });
// Upload fail ke Supabase Storage sebagai akaun yang tengah login. Pulang path fail dalam bucket.
export async function uploadFile(bucket, path, file) {
  const send = async () => {
    let r;
    try {
      r = await fetch(`${SB_URL}/storage/v1/object/${bucket}/${path}`, {
        method: 'POST', body: file,
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + (await token()), 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' },
      });
    } catch (e) { throw new CloudError('net'); }
    const j = await r.json().catch(() => null);
    if (r.status === 413 || (j && /size/i.test(j.message || ''))) throw new CloudError('big', 'Fail terlalu besar. Hantar gambar bawah 6 MB.');
    if (r.status === 415 || (j && /mime/i.test(j.message || ''))) throw new CloudError('type', 'Jenis fail tak boleh. Hantar gambar (JPG atau PNG) atau PDF.');
    if (!r.ok) throw errOf(r.status, j && j.statusCode ? { code: String(j.statusCode) } : j);
    return path;
  };
  try { return await send(); } catch (e) { if (e.code !== 'auth' || !SES) throw e; SES.exp = 0; return send(); }
}
// URL awam untuk fail dalam bucket awam (contoh QR bayaran).
export const publicUrl = (bucket, path) => (path ? `${SB_URL}/storage/v1/object/public/${bucket}/${path}` : '');

// Log masuk guna no phone. Belum daftar: pulang { fresh: true }.
export async function signIn(raw) {
  const phone = normPhone(raw);
  if (!phone) throw new CloudError('phone', 'No phone tak betul. Contoh: 012-345 6789.');
  try { await login(phone); return { phone }; }
  catch (e) { if (e.code === 'invalid_credentials') return { phone, fresh: true }; throw e; }
}
// Daftar akaun parent. Dah daftar: pulang { exists: true } (tak log masuk terus, supaya parent tahu).
export async function signUp(raw, name) {
  const phone = normPhone(raw);
  if (!phone) throw new CloudError('phone', 'No phone tak betul. Contoh: 012-345 6789.');
  const nm = String(name || '').trim().slice(0, 40);
  try {
    const j = await req('/auth/v1/signup', { method: 'POST', body: { ...creds(phone), data: { phone, name: nm } } });
    if (j && j.access_token) { setSession(j, phone); return { phone }; }
    if (j && j.id) return { phone, exists: true }; // Supabase sorok akaun yang dah wujud dalam sesetengah setting
  } catch (e) { if (e.code === 'user_already_exists') return { phone, exists: true }; throw e; }
  return { phone, exists: true };
}
// Log keluar: simpan progress dulu, lepas tu buang profil anak akaun ni dari device ni (progress selamat dalam cloud).
// Kalau progress tak dapat disimpan (takde internet), throw 'unsynced' kecuali force.
export async function logout(force) {
  if (!SES) return;
  const p = activeLink();
  try { await flush(); } catch (e) { if (!force && p && meta(p.kid).dirty) throw new CloudError('unsynced'); }
  const t = SES.at, uid = SES.uid;
  SES = null; writeJSON(SKEY, null); KIDS = null;
  if (t) req('/auth/v1/logout', { method: 'POST', token: t }).catch(() => {});
  const mine = ownedProfiles(uid).map((x) => x.id);
  if (mine.length) dropProfiles(mine, '#utama');
  else { location.hash = '#utama'; location.reload(); }
}
// Padam akaun parent dan semua anak dalam cloud. Progress dalam device ni kekal sebagai profil biasa.
export async function deleteAccount() {
  await api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} });
  const uid = SES.uid;
  for (const x of ownedProfiles(uid)) linkProfile(x.id, null);
  SES = null; writeJSON(SKEY, null); KIDS = null;
  location.hash = '#utama'; location.reload();
}

// ───────── Anak ─────────
let KIDS = null; // cache senarai anak untuk page Akaun
export const kidsCache = () => KIDS;
export const normUser = (u) => String(u || '').trim().toLowerCase();
export const okUser = (u) => /^[a-z0-9_]{3,20}$/.test(u);
export async function listKids() {
  const q = (extra) => api(`/rest/v1/kids?select=id,username,summary,data_at,created_at,is_self${extra}&order=is_self.desc,created_at`);
  // board_on datang dari supabase/streak.sql. Belum run fail tu: senarai tetap keluar, tanpa butang ranking.
  // vs_on datang dari supabase/vs.sql: sama, belum run: tanpa butang VS.
  try { KIDS = await q(',board_on,vs_on'); } catch (e) {
    if (e.code !== '42703') throw e;
    try { KIDS = await q(',board_on'); } catch (e2) { if (e2.code !== '42703') throw e2; KIDS = await q(''); }
  }
  return KIDS;
}
export async function userFree(u) {
  return req('/rest/v1/rpc/username_free', { method: 'POST', body: { u: normUser(u) } });
}
// Tambah pemain (anak, atau pemilik akaun sendiri bila self). useHere = guna progress profil aktif dalam device ni.
export async function addKid(username, name, useHere, self) {
  const u = normUser(username);
  if (!okUser(u)) throw new CloudError('format');
  const data = useHere ? { ...store, name: name || store.name || u } : null;
  const rows = await api('/rest/v1/kids?select=id,username,data_at', {
    method: 'POST', prefer: 'return=representation',
    body: { username: u, summary: summary(data || { name: name || u }), data, ...(self ? { is_self: true } : {}) },
  });
  const k = rows[0];
  const link = { kid: k.id, user: k.username, owner: SES.uid, name: name || u };
  if (useHere) {
    linkProfile(activeProf().id, link);
    if (name && !store.name) { store.name = name; }
    setMeta(k.id, { at: k.data_at, dirty: false });
    save();
  }
  KIDS = null;
  return { kid: k, link };
}
export async function deleteKid(id) {
  await api(`/rest/v1/kids?id=eq.${id}`, { method: 'DELETE' });
  const p = profileForKid(id);
  if (p) linkProfile(p.id, null);
  KIDS = null;
}
async function pull(id) {
  const rows = await api(`/rest/v1/kids?id=eq.${id}&select=data,data_at`);
  if (!rows || !rows.length) throw new CloudError('gone');
  return rows[0];
}

// Main sebagai anak ni dalam device ni. Profil yang dah dipautkan: tukar je (progress baru diambil masa buka).
// Belum ada: ambil progress dari cloud dan buat profil baru.
export async function playAs(kid) {
  await flush().catch(() => {});
  const p = profileForKid(kid.id);
  if (p) { switchProfile(p.id); return; }
  const r = await pull(kid.id);
  setMeta(kid.id, { at: r.data_at, dirty: false });
  const nm = (kid.summary && kid.summary.name) || kid.username;
  const link = { kid: kid.id, user: kid.username, owner: SES.uid, name: nm };
  const data = r.data || { name: nm };
  // Profil aktif kosong (device baru): guna profil tu terus, tak perlu buat profil baru.
  const cur = activeProf();
  if (cur && !cur.kid && work(store) <= 0 && !store.start) {
    linkProfile(cur.id, link);
    applying = true;
    location.hash = '#utama';
    replaceActive(data);
    return;
  }
  addKidProfile(link, data);
}

// ───────── Ringkasan progress (untuk parent) ─────────
const dayKey = (d) => d.toLocaleDateString('sv');
export function summary(s) {
  const z = s.pz || {};
  const days = s.days || {};
  const act = Object.keys(days).filter((k) => { const x = days[k]; return x && (x.puz || x.drill || x.game || x.end); }).sort();
  const wk = new Date(); wk.setDate(wk.getDate() - 6);
  return {
    name: String(s.name || '').slice(0, 20),
    pz: { r: z.r || 0, n: z.n || 0, ok: z.ok || 0 },
    lines: Object.values(s.prog || {}).filter((p) => p && p.runs && p.perfect >= 2).length,
    eg: Object.keys(s.eg || {}).length,
    juara: Object.keys(s.juara || {}).length,
    games: (s.games || []).length,
    last: act[act.length - 1] || null,
    week: act.filter((k) => k >= dayKey(wk)).length,
    // Untuk ranking (supabase/ranking.sql): minggu, rating naik minggu tu, dan sorok dari ranking.
    wk: z.wk ? z.wk.k : null,
    up: z.wk && z.r ? z.r - z.wk.r0 : 0,
    hide: !!s.hideRank,
    // Streak dan XP minggu (src/core/streak.js) untuk ranking kawan dan page Akaun parent.
    ...skSummary(s),
  };
}
function skSummary(s) {
  const k = s === store ? sk() : s.sk && s.sk.v === 1 ? JSON.parse(JSON.stringify(s.sk)) : null;
  if (!k) return {};
  const b = Object.entries(s.badges || {}).sort((x, y) => (x[1] < y[1] ? 1 : x[1] > y[1] ? -1 : 0));
  return { streak: k.cur, sk: cloudSummary(k, Date.now()), badges: b.length };
}
// Berapa banyak latihan dalam satu simpanan: guna masa pilih bila dua device ada perubahan.
const work = (s) => {
  if (!s) return -1;
  const z = s.pz || {};
  return (z.n || 0) + Object.values(s.prog || {}).reduce((a, p) => a + ((p && p.runs) || 0), 0) + (s.games || []).length * 3 + Object.keys(s.eg || {}).length * 2;
};

// ───────── Sync ─────────
const META = readJSON(MKEY) || {};
const meta = (id) => META[id] || {};
const setMeta = (id, v) => { META[id] = { ...meta(id), ...v }; writeJSON(MKEY, META); };
// Profil aktif yang dipautkan dengan anak dalam akaun yang tengah login.
export function activeLink() {
  const p = activeProf();
  if (!p || !p.kid || !SES || p.owner !== SES.uid) return null;
  return p;
}
const ST = { state: 'idle', at: 0, msg: '' };
export const syncState = () => {
  const p = activeLink();
  return { ...ST, linked: !!p, user: p ? p.user : '', dirty: p ? !!meta(p.kid).dirty : false };
};
const tellUi = () => window.dispatchEvent(new Event('masta:cloud'));

let timer = 0, firstDirty = 0, busy = null, applying = false;
function changed() {
  if (applying) return;
  const p = activeLink();
  if (!p) return;
  if (!meta(p.kid).dirty) setMeta(p.kid, { dirty: true });
  if (!firstDirty) firstDirty = Date.now();
  clearTimeout(timer);
  // Hantar 5 saat lepas perubahan terakhir, tapi paling lambat 30 saat.
  timer = setTimeout(() => flush().catch(() => {}), Date.now() - firstDirty > 25000 ? 0 : 5000);
}
// Hantar progress profil aktif ke cloud sekarang (kalau ada perubahan).
export async function flush(force, keepalive) {
  const p = activeLink();
  if (!p) return false;
  if (!force && !meta(p.kid).dirty) return true;
  if (busy) return busy;
  clearTimeout(timer); firstDirty = 0;
  const id = p.kid;
  const body = { data: store, summary: summary(store) };
  busy = (async () => {
    try {
      ST.state = 'sending'; tellUi();
      const small = keepalive && JSON.stringify(body).length < 60000;
      const rows = await api(`/rest/v1/kids?id=eq.${id}&select=data_at`, { method: 'PATCH', prefer: 'return=representation', body, keepalive: small });
      if (!rows || !rows.length) throw new CloudError('gone');
      setMeta(id, { at: rows[0].data_at, dirty: false });
      Object.assign(ST, { state: 'ok', at: Date.now(), msg: '' });
      return true;
    } catch (e) {
      if (e.code === 'gone') { const q = profileForKid(id); if (q) linkProfile(q.id, null); }
      Object.assign(ST, { state: e.code === 'net' ? 'offline' : 'err', msg: e.message });
      throw e;
    } finally { busy = null; tellUi(); }
  })();
  return busy;
}

// Semak cloud untuk profil aktif. Kalau ada progress lebih baru dari device lain, ambil dan muat semula.
let lastCheck = 0;
export async function checkRemote(force) {
  const p = activeLink();
  if (!p || (!force && Date.now() - lastCheck < 60000)) return;
  lastCheck = Date.now();
  const id = p.kid;
  let rows;
  try { rows = await api(`/rest/v1/kids?id=eq.${id}&select=data_at`); }
  catch (e) { Object.assign(ST, { state: e.code === 'net' ? 'offline' : 'err', msg: e.message }); tellUi(); return; }
  if (!rows.length) { linkProfile(p.id, null); ST.state = 'idle'; tellUi(); return; }
  const srv = rows[0].data_at, m = meta(id);
  const newer = srv && (!m.at || Date.parse(srv) > Date.parse(m.at));
  if (newer) {
    let r;
    try { r = await pull(id); } catch (e) { return; }
    if (!m.dirty || work(r.data) > work(store)) {
      if (!r.data) { setMeta(id, { at: r.data_at }); return; }
      // Elak muat semula berulang kali kalau ada masalah.
      const k = 'masta.pulled.' + id + '.' + r.data_at;
      try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { /* tak apa */ }
      applying = true;
      setMeta(id, { at: r.data_at, dirty: false });
      replaceActive(r.data);
      return;
    }
  }
  if (m.dirty || !srv) flush(true).catch(() => {});
  else { Object.assign(ST, { state: 'ok', at: ST.at || Date.parse(srv) }); tellUi(); }
}

// ───────── Ranking puzzle (#ranking, supabase/ranking.sql) ─────────
// Sesiapa pun boleh tengok, tak perlu log masuk. Hantar progress dulu supaya kedudukan sendiri terkini.
// Disimpan dalam browser supaya senarai terakhir masih keluar bila takde internet.
const RKEY = 'masta.rank';
export const rankCache = () => readJSON(RKEY);
export async function leaderboard() {
  const p = activeLink();
  if (p) await flush().catch(() => {});
  const j = await req('/rest/v1/rpc/leaderboard', { method: 'POST', body: { me: p ? p.kid : null } });
  const out = { ...(j || {}), kid: p ? p.kid : null, at: Date.now() };
  writeJSON(RKEY, out);
  return out;
}

// ───────── Kawan dan ranking mingguan (supabase/streak.sql) ─────────
// Semua untuk pemain yang tengah main dalam device ni (activeLink). Tak log masuk: throw 'auth'.
const kidNow = () => { const p = activeLink(); if (!p) throw new CloudError('nokid', 'Log masuk dan simpan pemain ni ke cloud dulu.'); return p.kid; };
export const friendCode = () => rpc('friend_code', { kid: kidNow() });
export const friendList = () => rpc('friend_list', { kid: kidNow() });
export const friendAdd = (code) => rpc('friend_add', { kid: kidNow(), code: String(code || '').replace(/[^a-z0-9]/gi, '').toUpperCase() });
export const friendRespond = (other, ok) => rpc('friend_respond', { kid: kidNow(), other, ok: !!ok });
export const friendRemove = (other) => rpc('friend_remove', { kid: kidNow(), other });
// Ranking: hantar progress terbaru dulu supaya XP sendiri tepat.
export async function friendBoard() { const k = kidNow(); await flush().catch(() => {}); return rpc('friend_board', { kid: k }); }
// Parent: tunjuk atau sorok pemain dari ranking kawan.
export async function setBoard(kid, on) {
  await api(`/rest/v1/kids?id=eq.${kid}`, { method: 'PATCH', body: { board_on: !!on } });
  if (KIDS) { const k = KIDS.find((x) => x.id === kid); if (k) k.board_on = !!on; }
}

// ───────── VS, game live dengan kawan (supabase/vs.sql) ─────────
// Server kawal giliran, move sah dan jam. Semua untuk pemain yang tengah main dalam device ni.
export const vsList = () => rpc('vs_list', { kid: kidNow() });
export const vsChallenge = (other, mins) => rpc('vs_challenge', { kid: kidNow(), other, mins: Number(mins) });
export const vsRespond = (game, ok) => rpc('vs_respond', { kid: kidNow(), game, ok: !!ok });
export const vsCancel = (game) => rpc('vs_cancel', { kid: kidNow(), game });
export const vsGet = (game, here) => rpc('vs_get', { kid: kidNow(), game, here: !!here });
export const vsMove = (game, uci, ply) => rpc('vs_move', { kid: kidNow(), game, uci, ply });
export const vsResign = (game) => rpc('vs_resign', { kid: kidNow(), game });
export const vsDraw = (game, what) => rpc('vs_draw', { kid: kidNow(), game, what });
export const vsEmoji = (game, e) => rpc('vs_emoji', { kid: kidNow(), game, e });
// Token sesi untuk Realtime (src/core/live.js). Diperbaharui bila hampir tamat.
export const accessToken = () => token();
// Parent: buka atau tutup VS untuk pemain. Tutup: server batalkan cabaran dan game yang belum habis.
export async function setVs(kid, on) {
  await api(`/rest/v1/kids?id=eq.${kid}`, { method: 'PATCH', body: { vs_on: !!on } });
  if (KIDS) { const k = KIDS.find((x) => x.id === kid); if (k) k.vs_on = !!on; }
}

// Mula: dipanggil sekali dari main.js.
// ───────── Setting awam (admin set dalam #admin) ─────────
// Link group komuniti, QR bayaran Pro, nota bayaran, harga semasa, harga biasa dan bila harga launch tamat. Disimpan dalam browser supaya keluar terus,
// dan disemak semula setiap 6 jam (setiap kali app dibuka lepas tu: satu panggilan kecil ke Supabase).
const CKEY = 'masta.community';
export const communityLink = () => { const c = readJSON(CKEY); return c && typeof c.link === 'string' && /^https:\/\//.test(c.link) ? c.link : ''; };
export const publicSettings = () => { const c = readJSON(CKEY) || {}; return { qr: c.qr || '', note: c.note || '', price: c.price || '19', full: c.full || '', end: c.end || '' }; };
export async function refreshCommunity(force) {
  const c = readJSON(CKEY);
  if (!force && c && 'qr' in c && Date.now() - (c.at || 0) < 6 * 3600 * 1000) return;
  try {
    const j = (await req('/rest/v1/rpc/public_settings', { method: 'POST', body: {} })) || {};
    const next = { link: j.community_link || '', qr: j.pro_qr || '', note: j.pro_note || '', price: j.pro_price || '19', full: j.pro_full || '', end: j.pro_end || '', at: Date.now() };
    const was = readJSON(CKEY) || {};
    writeJSON(CKEY, next);
    if (next.link !== was.link || next.qr !== was.qr || next.note !== was.note || next.price !== was.price || next.end !== was.end || next.full !== was.full) tellUi();
  } catch (e) { /* takde internet: guna yang lama */ }
}

export function cloudStart() {
  onSave(changed);
  refreshCommunity().catch(() => {});
  window.addEventListener('online', () => { const p = activeLink(); if (p && meta(p.kid).dirty) flush().catch(() => {}); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(false, true).catch(() => {});
    else checkRemote().catch(() => {});
  });
  window.addEventListener('pagehide', () => { flush(false, true).catch(() => {}); });
  checkRemote(true).catch(() => {});
}
