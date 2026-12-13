// Page Akaun (#akaun): parent masuk guna no phone, buat username untuk setiap anak,
// tengok progress anak, dan pilih siapa main dalam device ni. Progress disimpan dalam cloud (core/cloud.js).
import { esc } from '../core/util.js';
import { store, activeProf } from '../core/store.js';
import { render } from '../core/app.js';
import { icon } from '../core/ui.js';
import {
  session, enter, logout, listKids, kidsCache, userFree, addKid, deleteKid, playAs, flush,
  syncState, showPhone, normUser, okUser, summary,
} from '../core/cloud.js';

const A = { phone: '', step: 'phone', busy: '', msg: '', err: '', uname: '', kname: '', useHere: null, ucheck: '', askDel: '', loadErr: '' };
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
const work = (s) => ((s.pz && s.pz.n) || 0) + Object.keys(s.prog || {}).length + (s.games || []).length;

async function load() {
  if (loading || !session()) return;
  loading = true; A.loadErr = '';
  try { await listKids(); } catch (e) { A.loadErr = e.message; }
  loading = false;
  render();
}

// ───────── Belum masuk ─────────
function loginView() {
  const form = A.step === 'confirm'
    ? `<p class="ak-q">No <b>${esc(showPhone(A.phone))}</b> belum daftar lagi. Daftar akaun baru dengan no ni?</p>
       <div class="row"><button class="btn primary" data-act="aksignup" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Tengah daftar…' : 'Daftar'}</button><button class="btn" data-act="akback">Tukar no</button></div>`
    : `<label class="field"><span>No phone parent</span><input id="ak-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="012-345 6789" value="${esc(A.phone)}"></label>
       <button class="btn primary" data-act="akenter" ${A.busy ? 'disabled' : ''}>${A.busy ? 'Tengah semak…' : 'Teruskan'}</button>`;
  return `<div class="ak-grid">
    <div class="ak-card ak-login">
      <h2>${icon('phone')}Masuk guna no phone</h2>
      <p class="muted">Dah daftar, terus masuk. Belum daftar, kami tanya dulu sebelum buat akaun.</p>
      ${form}
      ${A.err ? `<p class="ak-err">${esc(A.err)}</p>` : ''}
    </div>
    <ol class="ak-how">
      <li><b>Parent masuk guna no phone</b><span>Satu akaun untuk satu keluarga.</span></li>
      <li><b>Buat username untuk setiap anak</b><span>Contoh: aiman_08. Setiap anak ada progress sendiri.</span></li>
      <li><b>Progress disimpan sendiri</b><span>Buka kat phone, tablet atau laptop lain, sambung dari tempat yang sama.</span></li>
    </ol>
  </div>
  <p class="ak-note">Kami simpan no phone dan progress catur je. Untuk anak, guna nama samaran pun boleh.</p>`;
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
      <span class="ak-kid-n"><b>${esc(nm)}</b><small>@${esc(k.username)} · ${esc(agoDay(s.last))}${s.week ? `, ${s.week} hari minggu ni` : ''}</small></span>
      ${here ? `<span class="tag on">${icon('tick')}Main dalam device ni</span>` : `<button class="btn small primary" data-act="akplay" data-id="${k.id}" ${A.busy ? 'disabled' : ''}>${icon('f-play')}Main sebagai ${esc(nm)}</button>`}
    </div>
    <div class="ak-stats">${stats.map(([v, l]) => `<span><b>${esc(String(v))}</b><small>${l}</small></span>`).join('')}</div>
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
  return `<div class="ak-card ak-add">
    <h2>${icon('plus')}Tambah anak</h2>
    <div class="ak-form">
      <label class="field"><span>Nama anak (boleh nama samaran)</span><input id="ak-kname" type="text" maxlength="20" autocomplete="off" placeholder="Aiman" value="${esc(A.kname)}"></label>
      <label class="field"><span>Username (unik, untuk login anak nanti)</span><input id="ak-uname" type="text" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="aiman_08" value="${esc(A.uname)}"><small class="hint" id="ak-ucheck">${A.ucheck || '3 hingga 20 aksara: huruf kecil, nombor atau _.'}</small></label>
    </div>
    ${canUse ? `<label class="check"><input type="checkbox" id="ak-use" ${A.useHere ? 'checked' : ''}><span>Guna progress dalam device ni untuk anak ni (profil <b>${esc(nm)}</b>, rating puzzle ${store.pz.r})</span></label>` : ''}
    <button class="btn primary" data-act="akadd" ${A.busy ? 'disabled' : ''}>${A.busy === 'add' ? 'Tengah tambah…' : 'Tambah anak'}</button>
    ${A.err ? `<p class="ak-err">${esc(A.err)}</p>` : ''}
  </div>`;
}

function syncBar() {
  const st = syncState();
  const p = activeProf();
  if (!st.linked) {
    return p && p.kid
      ? '<div class="ak-sync warn">Profil dalam device ni milik akaun lain. Pilih anak di bawah untuk main.</div>'
      : `<div class="ak-sync warn">${icon('cloud')}<span>Profil yang tengah main dalam device ni (<b>${esc(store.name || 'tanpa nama')}</b>) belum disimpan ke cloud. Tambah dia sebagai anak di bawah, atau pilih anak yang dah ada.</span></div>`;
  }
  const txt = st.state === 'sending' ? 'Tengah simpan ke cloud…'
    : st.state === 'offline' ? 'Takde internet. Progress disimpan dalam device dulu, dihantar bila ada line.'
      : st.state === 'err' ? `Tak dapat simpan: ${st.msg}`
        : st.dirty ? 'Ada progress baru, akan disimpan sekejap lagi.'
          : st.at ? `Progress disimpan ke cloud ${agoMs(st.at)}.` : 'Progress disimpan dalam cloud.';
  return `<div class="ak-sync ${st.state === 'err' || st.state === 'offline' ? 'warn' : 'ok'}">${icon('cloud')}<span>Main sebagai <b>@${esc(st.user)}</b>. ${esc(txt)}</span>
    <button class="btn small" data-act="aksync" ${st.state === 'sending' ? 'disabled' : ''}>Simpan sekarang</button></div>`;
}

function accountView() {
  const ses = session();
  const kids = kidsCache();
  if (!kids && !loading && !A.loadErr) setTimeout(load, 0);
  const here = activeProf();
  const list = kids == null
    ? (A.loadErr ? `<p class="ak-err">${esc(A.loadErr)} <button class="btn small" data-act="akreload">Cuba lagi</button></p>` : '<p class="muted">Tengah ambil senarai anak…</p>')
    : kids.length
      ? `<div class="ak-kids">${kids.map((k) => kidCard(k, here && here.kid === k.id)).join('')}</div>`
      : '<p class="muted ak-empty">Belum ada anak. Tambah anak pertama di bawah.</p>';
  return `${syncBar()}
    ${A.msg ? `<p class="ak-ok">${esc(A.msg)}</p>` : ''}
    <h2 class="sec">Anak</h2>
    ${list}
    ${kids ? addForm(kids) : ''}
    <div class="ak-foot"><span>${icon('phone')}Akaun: <b>${esc(showPhone(ses.phone))}</b></span><button class="btn small ghost" data-act="aklogout">Log keluar</button></div>`;
}

export default {
  id: 'akaun', tab: 'akaun', board: false,
  match: (h) => (h === 'akaun' ? '' : null),
  render() {
    const ses = session();
    return `<section class="page akaun">
      <header class="page-head"><h1>Akaun parent</h1><p>${ses ? 'Tengok progress setiap anak, dan pilih siapa main dalam device ni.' : 'Simpan progress anak dalam cloud. Tukar phone atau guna laptop, progress tetap ada.'}</p></header>
      ${ses ? accountView() : loginView()}
    </section>`;
  },
  onInput(el) {
    if (el.id === 'ak-phone') { A.phone = el.value; A.err = ''; }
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
    akenter: async () => {
      const el = document.getElementById('ak-phone');
      if (el) A.phone = el.value;
      A.busy = 'enter'; A.err = ''; render();
      try {
        const r = await enter(A.phone, false);
        A.phone = r.phone;
        if (r.fresh) A.step = 'confirm';
        else { A.step = 'phone'; load(); }
      } catch (e) { A.err = e.message; }
      A.busy = ''; render();
    },
    aksignup: async () => {
      A.busy = 'signup'; A.err = ''; render();
      try { await enter(A.phone, true); A.step = 'phone'; load(); } catch (e) { A.err = e.message; }
      A.busy = ''; render();
    },
    akback: () => { A.step = 'phone'; A.err = ''; render(); },
    aklogout: async () => { await logout(); Object.assign(A, { phone: '', step: 'phone', err: '', uname: '', kname: '', useHere: null, ucheck: '' }); render(); window.dispatchEvent(new Event('masta:cloud')); },
    akreload: () => { A.loadErr = ''; load(); },
    akadd: async () => {
      const u = normUser(A.uname);
      if (!okUser(u)) { A.err = 'Username 3 hingga 20 aksara: huruf kecil, nombor atau _.'; render(); return; }
      A.busy = 'add'; A.err = ''; render();
      try {
        const name = A.kname.trim().slice(0, 20);
        const p = activeProf();
        const useHere = !!A.useHere && !(p && p.kid);
        const r = await addKid(u, name, useHere);
        Object.assign(A, { uname: '', kname: '', ucheck: '', useHere: false });
        await listKids().catch(() => {});
        A.busy = '';
        if (!useHere) A.msg = `@${r.kid.username} ditambah. Tekan "Main sebagai" untuk mula main dalam device ni.`;
      } catch (e) { A.err = e.message; }
      A.busy = ''; render();
      window.dispatchEvent(new Event('masta:cloud'));
    },
    akplay: async (t) => {
      const k = (kidsCache() || []).find((x) => x.id === t.dataset.id);
      if (!k) return;
      A.busy = 'play'; A.err = ''; A.msg = ''; render();
      try { await playAs(k); } catch (e) { A.err = e.message; A.busy = ''; render(); }
    },
    aksync: async () => { try { await flush(true); } catch (e) { /* status dalam syncBar */ } await listKids().catch(() => {}); render(); },
    akdel: (t) => { A.askDel = t.dataset.id; render(); },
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
