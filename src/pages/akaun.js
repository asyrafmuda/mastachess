// Page Akaun (#akaun): masuk guna no phone, buat username untuk setiap pemain (diri sendiri atau anak),
// tengok progress setiap pemain, dan pilih siapa main dalam device ni. Progress disimpan dalam cloud (core/cloud.js).
import { esc } from '../core/util.js';
import { store, activeProf } from '../core/store.js';
import { render } from '../core/app.js';
import { icon, communityCard } from '../core/ui.js';
import {
  session, listKids, kidsCache, userFree, addKid, deleteKid, playAs, flush, deleteAccount, logout,
  syncState, showPhone, normUser, okUser, summary, communityLink, setBoard, setVs,
} from '../core/cloud.js';
import { isPro, proState, priceHtml } from '../core/pro.js';
import { BADGES } from '../core/badges.js';

const A = { busy: '', msg: '', err: '', uname: '', kname: '', self: null, useHere: null, ucheck: '', askDel: '', loadErr: '', askGone: false, askOut: false };
// Mesej sekali selepas daftar (dari page Daftar).
export const setAkaunNote = (m, self) => { A.msg = m; if (self !== undefined) A.self = self; };
let loading = false;

const dayKey = (d) => d.toLocaleDateString('sv');
function agoDay(k) {
  if (!k) return 'belum main';
  const t = new Date(); const y = new Date(); y.setDate(y.getDate() - 1);
  if (k === dayKey(t)) return 'main hari ni';
  if (k === dayKey(y)) return 'main semalam';
  const n = Math.round((Date.parse(dayKey(t)) - Date.parse(k)) / 86400000);
  return `main ${n} hari lepas`;
}
function agoMs(ms) {
  const s = (Date.now() - ms) / 1000;
  if (s < 60) return 'baru tadi';
  if (s < 3600) return `${Math.floor(s / 60)} minit lepas`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lepas`;
  return `${Math.floor(s / 86400)} hari lepas`;
}
// Streak dan XP dari summary (src/core/streak.js cloudSummary). Streak mati kalau 'until' dah lepas.
const myToday = () => new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const kidStreak = (s) => (s.sk && s.sk.until && s.sk.until >= myToday() ? s.sk.cur || 0 : 0);
const weekXp = (s) => {
  if (!s.sk) return 0;
  const d = new Date(Date.now() + 8 * 3600000); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const w = d.toISOString().slice(0, 10);
  return s.sk.w === w ? s.sk.xp || 0 : s.sk.pw === w ? s.sk.pxp || 0 : 0;
};
const work = (s) => ((s.pz && s.pz.n) || 0) + Object.keys(s.prog || {}).length + (s.games || []).length;

async function load() {
  if (loading || !session()) return;
  loading = true; A.loadErr = '';
  try { await listKids(); } catch (e) { A.loadErr = e.message; }
  loading = false;
  render();
}

// ───────── Dah masuk ─────────
function kidCard(k, here) {
  const s = k.summary || {};
  const z = s.pz || {};
  const nm = s.name || k.username;
  const stats = [
    [z.r || '–', 'Rating puzzle'],
    [z.n ? `${z.ok || 0}` : '0', 'Puzzle betul'],
    [s.lines || 0, 'Line hafal'],
    [s.eg || 0, 'Endgame lulus'],
  ];
  const del = A.askDel === k.id
    ? `<div class="ak-del"><span>Buang @${esc(k.username)} dan semua progress dia dalam cloud? Tak boleh undo.</span><button class="btn small danger" data-act="akdelok" data-id="${k.id}">Buang terus</button><button class="btn small" data-act="akdelno">Batal</button></div>`
    : '';
  return `<article class="ak-kid ${here ? 'on' : ''}">
    <div class="ak-kid-top">
      <span class="avatar">${esc((nm[0] || '?').toUpperCase())}</span>
      <span class="ak-kid-n"><b>${esc(nm)}${k.is_self ? ' <span class="tag self">Kau</span>' : ''}</b><small>@${esc(k.username)} · ${esc(agoDay(s.last))}${s.week ? `, ${s.week} hari minggu ni` : ''}</small></span>
      ${here ? `<span class="tag on">${icon('tick')}Main dalam device ni</span>` : `<button class="btn small primary" data-act="akplay" data-id="${k.id}" ${A.busy ? 'disabled' : ''}>${icon('f-play')}Main sebagai ${esc(nm)}</button>`}
    </div>
    <div class="ak-stats">${stats.map(([v, l]) => `<span><b>${esc(String(v))}</b><small>${l}</small></span>`).join('')}</div>
    <p class="ak-sk">${icon('f-fire')}<span>Streak <b>${kidStreak(s)}</b> hari${s.sk && s.sk.best ? ` (terbaik ${s.sk.best})` : ''} · ${s.badges || 0}/${BADGES.length} lencana · ${weekXp(s)} XP minggu ni</span>
      ${k.board_on === undefined ? '' : `<span class="ak-rk">Ranking kawan: <b>${k.board_on === false ? 'disorok' : 'ditunjuk'}</b>
        <button class="btn small outline" data-act="akboard" data-id="${k.id}" data-on="${k.board_on === false ? '1' : '0'}" ${A.busy ? 'disabled' : ''} title="Kawan nampak username, XP minggu ni dan streak je">${k.board_on === false ? 'Tunjuk' : 'Sorok'}</button></span>`}
      ${k.vs_on === undefined ? '' : `<span class="ak-rk">VS kawan: <b>${k.vs_on === false ? 'ditutup' : 'dibuka'}</b>
        <button class="btn small outline" data-act="akvs" data-id="${k.id}" data-on="${k.vs_on === false ? '1' : '0'}" ${A.busy ? 'disabled' : ''} title="Main live dengan kawan sahaja. Tiada chat, emoji je.">${k.vs_on === false ? 'Buka' : 'Tutup'}</button></span>`}</p>
    <p class="ak-more">${s.juara ? `${s.juara} game juara · ` : ''}${s.games ? `${s.games} game direkod · ` : ''}${z.n ? `${Math.round(((z.ok || 0) / z.n) * 100)}% puzzle bersih` : 'Belum main puzzle'}${here ? '' : ` · <button class="linkish" data-act="akdel" data-id="${k.id}">Buang</button>`}</p>
    ${del}
  </article>`;
}

function addForm(kids) {
  const p = activeProf();
  const linked = p && p.kid;
  const canUse = !linked && work(store) > 0;
  if (A.useHere === null) A.useHere = canUse && !kids.length;
  const nm = store.name || 'tanpa nama';
  const hasSelf = kids.some((k) => k.is_self);
  if (A.self === null || (hasSelf && A.self)) A.self = !hasSelf && !kids.length;
  const self = !hasSelf && A.self;
  return `<div class="ak-card ak-add">
    <h2>${icon('plus')}Tambah pemain</h2>
    ${hasSelf ? '' : `<div class="seg ak-who" role="radiogroup" aria-label="Pemain ni untuk siapa"><button role="radio" aria-checked="${self}" class="${self ? 'on' : ''}" data-act="akwho" data-v="1">Saya sendiri</button><button role="radio" aria-checked="${!self}" class="${self ? '' : 'on'}" data-act="akwho" data-v="0">Anak</button></div>`}
    <div class="ak-form">
      <label class="field"><span>${self ? 'Nama kau' : 'Nama anak'} (boleh nama samaran)</span><input id="ak-kname" type="text" maxlength="20" autocomplete="off" placeholder="Aiman" value="${esc(A.kname)}"></label>
      <label class="field"><span>Username (unik)</span><input id="ak-uname" type="text" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="aiman_08" value="${esc(A.uname)}"><small class="hint" id="ak-ucheck">${A.ucheck || '3 hingga 20 aksara: huruf kecil, nombor atau _.'}</small></label>
    </div>
    ${canUse ? `<label class="check"><input type="checkbox" id="ak-use" ${A.useHere ? 'checked' : ''}><span>Guna progress dalam device ni untuk ${self ? 'aku' : 'anak ni'} (<b>${esc(nm)}</b>, rating puzzle ${store.pz.r})</span></label>` : ''}
    <button class="btn primary" data-act="akadd" ${A.busy ? 'disabled' : ''}>${A.busy === 'add' ? 'Tengah tambah…' : self ? 'Tambah diri aku' : 'Tambah anak'}</button>
    ${A.err ? `<p class="ak-err">${esc(A.err)}</p>` : ''}
  </div>`;
}

function syncBar() {
  const st = syncState();
  const p = activeProf();
  if (!st.linked) {
    return p && p.kid
      ? '<div class="ak-sync warn">Pemain dalam device ni milik akaun lain. Pilih pemain di bawah untuk main.</div>'
      : work(store) > 0
        ? `<div class="ak-sync warn">${icon('cloud')}<span>Ada progress dalam browser ni${store.name ? ` (<b>${esc(store.name)}</b>)` : ''} yang belum masuk akaun. Tambah sebagai pemain baru di bawah (tanda "Guna progress dalam device ni"), atau pilih pemain yang dah ada.</span></div>`
        : `<div class="ak-sync">${icon('f-play')}<span>Pilih siapa yang main dalam device ni: tekan <b>Main sebagai</b> pada pemain di bawah.</span></div>`;
  }
  const txt = st.state === 'sending' ? 'Tengah simpan ke cloud…'
    : st.state === 'offline' ? 'Takde internet. Progress disimpan dalam device dulu, dihantar bila ada line.'
      : st.state === 'err' ? `Tak dapat simpan: ${st.msg}`
        : st.dirty ? 'Ada progress baru, akan disimpan sekejap lagi.'
          : st.at ? `Progress disimpan ke cloud ${agoMs(st.at)}.` : 'Progress disimpan dalam cloud.';
  return `<div class="ak-sync ${st.state === 'err' || st.state === 'offline' ? 'warn' : 'ok'}">${icon('cloud')}<span>Main sebagai <b>@${esc(st.user)}</b>. ${esc(txt)}</span>
    <button class="btn small" data-act="aksync" ${st.state === 'sending' ? 'disabled' : ''}>Simpan sekarang</button></div>`;
}

// Status Masta Pro akaun ni.
function proRow() {
  const st = proState(), req = st && st.request;
  if (isPro()) return `<a class="ak-pro on" href="#pro">${icon('f-crown')}<span><b>Masta Pro</b><small>Semua pemain dalam akaun ni dapat Pro${st.since ? `, sejak ${new Date(st.since).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}.</small></span>${icon('tick')}</a>`;
  const pend = req && req.status === 'pending';
  return `<a class="ak-pro" href="#pro">${icon('f-crown')}<span><b>${pend ? 'Resit Pro tengah disemak' : `Akaun percuma. Dapatkan Pro, ${priceHtml()} sekali bayar`}</b><small>${pend ? 'Pro terbuka sendiri bila diluluskan, biasanya dalam 24 jam.' : 'Semua opening, bot, endgame dan review game, untuk semua pemain dalam akaun ni.'}</small></span>${icon('next')}</a>`;
}

function accountView() {
  const ses = session();
  const kids = kidsCache();
  if (!kids && !loading && !A.loadErr) setTimeout(load, 0);
  const here = activeProf();
  const list = kids == null
    ? (A.loadErr ? `<p class="ak-err">${esc(A.loadErr)} <button class="btn small" data-act="akreload">Cuba lagi</button></p>` : '<p class="muted">Tengah ambil senarai pemain…</p>')
    : kids.length
      ? `<div class="ak-kids">${kids.map((k) => kidCard(k, here && here.kid === k.id)).join('')}</div>`
      : '<p class="muted ak-empty">Belum ada pemain. Tambah diri kau atau anak di bawah.</p>';
  return `${syncBar()}
    ${proRow()}
    ${A.msg ? `<p class="ak-ok">${esc(A.msg)}</p>` : ''}
    ${communityCard(communityLink())}
    <h2 class="sec">Pemain</h2>
    ${list}
    ${kids ? addForm(kids) : ''}
    <div class="ak-danger">
      <div><b>Padam akaun</b><small>Padam akaun dan semua progress pemain dalam cloud. Progress dalam device ni kekal.</small></div>
      ${A.askGone
        ? `<div class="row"><button class="btn small danger" data-act="akgoneok" ${A.busy ? 'disabled' : ''}>${A.busy === 'gone' ? 'Tengah padam…' : 'Ya, padam terus'}</button><button class="btn small" data-act="akgoneno">Batal</button></div>`
        : '<button class="btn small outline danger-o" data-act="akgone">Padam akaun</button>'}
    </div>`;
}

export default {
  id: 'akaun', tab: 'akaun', board: false,
  match: (h) => (h === 'akaun' ? '' : null),
  render() {
    const ses = session();
    if (!ses) {
      return `<section class="page akaun">
        <header class="page-head"><h1>Akaun</h1><p>Simpan progress dalam cloud. Tukar phone atau guna laptop, progress tetap ada.</p></header>
        <div class="ak-card ak-out">
          <p>Log masuk atau daftar akaun dulu. Percuma, guna no phone je. Untuk diri sendiri, untuk anak, atau dua-dua.</p>
          <div class="row"><a class="btn primary" href="#daftar">Daftar percuma</a><a class="btn" href="#masuk">Log masuk</a></div>
        </div>
        <ol class="ak-how">
          <li><b>Daftar guna no phone</b><span>Untuk diri sendiri, atau satu akaun untuk satu keluarga.</span></li>
          <li><b>Setiap pemain ada username sendiri</b><span>Contoh: aiman_08. Kau dan anak ada progress masing-masing.</span></li>
          <li><b>Progress disimpan sendiri</b><span>Buka kat phone, tablet atau laptop lain, sambung dari tempat yang sama.</span></li>
        </ol>
      </section>`;
    }
    return `<section class="page akaun">
      <header class="page-head ak-head"><div><h1>Akaun</h1><p>${esc(ses.name ? `${ses.name} · ` : '')}${esc(showPhone(ses.phone))}</p></div>
        <button class="btn small outline" data-act="akout">${icon('logout')}Log keluar</button></header>
      ${A.askOut ? `<div class="ak-sync warn">${icon('cloud')}<span>Ada progress belum disimpan ke cloud (takde internet). Log keluar sekarang, progress tu hilang dari device ni.</span><button class="btn small danger" data-act="akoutforce">Log keluar juga</button><button class="btn small" data-act="akoutno">Batal</button></div>` : ''}
      ${accountView()}
    </section>`;
  },
  onInput(el) {
    if (el.id === 'ak-kname') A.kname = el.value;
    if (el.id === 'ak-use') A.useHere = el.checked;
    if (el.id === 'ak-uname') {
      A.uname = el.value;
      const u = normUser(el.value);
      const out = document.getElementById('ak-ucheck');
      clearTimeout(this.ut);
      if (!u) { A.ucheck = ''; if (out) out.textContent = '3 hingga 20 aksara: huruf kecil, nombor atau _.'; return; }
      if (!okUser(u)) { A.ucheck = 'Guna huruf kecil, nombor atau _ je, 3 hingga 20 aksara.'; if (out) out.textContent = A.ucheck; return; }
      this.ut = setTimeout(async () => {
        let ok = null;
        try { ok = await userFree(u); } catch (e) { /* senyap */ }
        if (normUser(A.uname) !== u) return;
        A.ucheck = ok == null ? '' : ok ? `@${u} boleh guna.` : `@${u} dah diambil. Cuba yang lain.`;
        const o = document.getElementById('ak-ucheck');
        if (o) { o.textContent = A.ucheck; o.className = 'hint ' + (ok ? 'ok' : ok === false ? 'bad' : ''); }
      }, 400);
    }
  },
  actions: {
    akout: async () => {
      try { await logout(false); } catch (e) { if (e.code === 'unsynced') A.askOut = true; else A.err = e.message; render(); }
    },
    akoutforce: () => logout(true),
    akoutno: () => { A.askOut = false; render(); },
    akgone: () => { A.askGone = true; render(); },
    akgoneno: () => { A.askGone = false; render(); },
    akgoneok: async () => {
      A.busy = 'gone'; A.err = ''; render();
      try { await deleteAccount(); } catch (e) { A.err = e.message; A.busy = ''; A.askGone = false; render(); }
    },
    akreload: () => { A.loadErr = ''; load(); },
    akadd: async () => {
      const u = normUser(A.uname);
      if (!okUser(u)) { A.err = 'Username 3 hingga 20 aksara: huruf kecil, nombor atau _.'; render(); return; }
      A.busy = 'add'; A.err = ''; render();
      try {
        const name = A.kname.trim().slice(0, 20);
        const p = activeProf();
        const useHere = !!A.useHere && !(p && p.kid);
        const self = !!A.self && !(kidsCache() || []).some((k) => k.is_self);
        const r = await addKid(u, name, useHere, self);
        Object.assign(A, { uname: '', kname: '', ucheck: '', useHere: false, self: false });
        await listKids().catch(() => {});
        A.busy = '';
        A.msg = useHere ? `@${r.kid.username} ditambah. Progress dalam device ni sekarang disimpan untuk dia.` : `@${r.kid.username} ditambah. Tekan "Main sebagai" untuk mula main dalam device ni.`;
      } catch (e) { A.err = e.message; }
      A.busy = ''; render();
      window.dispatchEvent(new Event('masta:cloud'));
    },
    akwho: (t) => { A.self = t.dataset.v === '1'; A.err = ''; render(); },
    akplay: async (t) => {
      const k = (kidsCache() || []).find((x) => x.id === t.dataset.id);
      if (!k) return;
      A.busy = 'play'; A.err = ''; A.msg = ''; render();
      try { await playAs(k); } catch (e) { A.err = e.message; A.busy = ''; render(); }
    },
    aksync: async () => { try { await flush(true); } catch (e) { /* status dalam syncBar */ } await listKids().catch(() => {}); render(); },
    akdel: (t) => { A.askDel = t.dataset.id; render(); },
    akboard: async (t) => {
      A.busy = 'board'; A.err = ''; render();
      try { await setBoard(t.dataset.id, t.dataset.on === '1'); A.msg = t.dataset.on === '1' ? 'Pemain ni muncul semula dalam ranking kawan.' : 'Pemain ni disorok dari ranking kawan.'; }
      catch (e) { A.err = e.message; }
      A.busy = ''; render();
    },
    akvs: async (t) => {
      A.busy = 'vs'; A.err = ''; render();
      try { await setVs(t.dataset.id, t.dataset.on === '1'); A.msg = t.dataset.on === '1' ? 'VS dibuka. Kawan boleh cabar pemain ni.' : 'VS ditutup. Cabaran dan game yang belum habis dibatalkan.'; }
      catch (e) { A.err = e.message; }
      A.busy = ''; render();
    },
    akdelno: () => { A.askDel = ''; render(); },
    akdelok: async (t) => {
      A.busy = 'del'; render();
      try { await deleteKid(t.dataset.id); await listKids(); } catch (e) { A.err = e.message; }
      A.askDel = ''; A.busy = ''; render();
    },
  },
};

// Untuk ujian.
export const _akaun = { A, summary };
