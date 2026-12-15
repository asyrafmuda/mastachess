// Page Tetapan (#profil, #tetapan): siapa main dalam device ni, nama, Elo, tema, bunyi, backup.
// Dalam app, 'profil' (simpanan progress dalam browser) dipanggil 'pemain'. Dah log masuk: pemain diurus dalam Akaun.
import { esc } from '../core/util.js';
import { store, save, backupFile, restoreFrom, profiles, switchProfile, addProfile, removeProfile } from '../core/store.js';
import { render } from '../core/app.js';
import { icon } from '../core/ui.js';
import { eloLog, addElo, playerName } from '../core/profile.js';
import { sfx } from '../core/sfx.js';
import { session, showPhone, syncState } from '../core/cloud.js';

const changed = () => window.dispatchEvent(new Event('masta:profile'));
let eloMsg = '', bkMsg = '', askDel = '';

function profList(only) {
  const ps = only ? profiles().filter(only) : profiles();
  return `<div class="prof-list">${ps.map((p) => `<div class="prof ${p.active ? 'on' : ''}">
      <span class="avatar" style="background:${esc(p.color)}">${esc((p.name[0] || '?').toUpperCase())}</span>
      <span class="prof-txt"><b>${p.name ? esc(p.name) : 'Belum ada nama'}</b><small>${p.user ? `@${esc(p.user)} · ` : ''}${p.active ? 'Tengah guna' : p.rating ? `Rating puzzle ${p.rating}` : 'Belum main puzzle'}</small></span>
      ${p.active ? `<span class="tag on">${icon('tick')}Aktif</span>` : askDel === p.id
        ? `<span class="row"><button class="btn small danger" data-act="pdelok" data-id="${p.id}">Padam terus</button><button class="btn small" data-act="pdelno">Batal</button></span>`
        : `<span class="row"><button class="btn small primary" data-act="pswitch" data-id="${p.id}">Guna</button><button class="btn small ghost" data-act="pdel" data-id="${p.id}" aria-label="Padam pemain ${esc(p.name)}">${icon('cross')}</button></span>`}
    </div>`).join('')}</div>
    ${askDel ? '<p class="pf-msg">Padam pemain ni buang semua progress dia dalam device ni. Tak boleh undo, kecuali ada backup.</p>' : ''}
    ${only ? '' : `<div class="prof-add"><button class="btn" data-act="padd" ${ps.length >= 8 ? 'disabled' : ''}>${icon('plus')}Tambah pemain</button>
    <small class="hint">Contoh: satu untuk kau, satu untuk setiap anak. Progress, rating dan game masing-masing berasingan.</small></div>`}`;
}

// Siapa main. Dah log masuk: akaun dan pemain dalam cloud (urus dalam Akaun); pemain lama dalam device ni
// yang belum masuk akaun disorok dalam butiran. Belum log masuk: senarai pemain dalam device ni dan ajakan daftar.
function whoBlock() {
  const ses = session();
  if (ses) {
    const st = syncState(), loc = profiles().filter((p) => !p.user && !p.active);
    return `<a class="guide-link profil-ak" href="#akaun">${icon('f-family')}<span><b>${st.linked ? `Main sebagai @${esc(st.user)}` : 'Pilih siapa main'}</b><small>Akaun ${esc(showPhone(ses.phone))}. Tukar pemain, tambah anak dan tengok progress dalam Akaun.</small></span>${icon('next')}</a>
      ${loc.length ? `<details class="pf-local"><summary>Pemain lain dalam device ni, belum masuk akaun (${loc.length})</summary>${profList((p) => !p.user && !p.active)}<p class="hint">Nak simpan progress dia dalam cloud? Tekan Guna, lepas tu tambah dia dalam Akaun.</p></details>` : ''}`;
  }
  return `<h2 class="sec">Pemain dalam device ni</h2>
    ${profList()}
    <a class="guide-link profil-ak" href="#daftar">${icon('cloud')}<span><b>Simpan progress dalam akaun</b><small>Tanpa akaun, progress cuma ada dalam browser ni. Daftar percuma guna no phone, untuk kau atau satu keluarga.</small></span>${icon('next')}</a>`;
}

export default {
  id: 'profil', tab: 'panduan', board: false,
  match: (h) => (h === 'profil' || h === 'tetapan' ? '' : null),
  render() {
    return `<section class="page guide">
      <header class="page-head"><h1>Tetapan</h1><p>${session() ? 'Nama, Elo, tema, bunyi dan backup untuk pemain yang tengah main.' : 'Siapa main dalam device ni, dan tetapan untuk pemain tu.'}</p></header>
      ${whoBlock()}
      <h2 class="sec">${esc(playerName() || 'Pemain ni')}</h2>
      <div class="profile">
        <label class="field"><span>Nama</span><input id="pf-name" type="text" maxlength="20" autocomplete="nickname" value="${esc(playerName())}" placeholder="Nama kau"></label>
        <div class="field"><span>Elo kau sekarang, contoh rating rapid chess.com</span><div class="row"><input id="pf-elo" type="number" inputmode="numeric" min="100" max="3500" placeholder="1055"><button class="btn primary" data-act="elosave">Simpan Elo</button></div>
          ${eloMsg ? `<small class="pf-msg">${esc(eloMsg)}</small>` : ''}</div>
        ${eloLog().length ? `<ul class="elo-log">${eloLog().slice(-8).reverse().map((e) => `<li><span>${esc(e.d)}</span><b>${e.v}</b></li>`).join('')}</ul>` : '<p class="muted pf-note">Catat Elo kau seminggu sekali. Sidebar akan tunjuk naik atau turun.</p>'}
        <div class="field"><span>Tema</span><div class="seg">${[['dark', 'Malam'], ['light', 'Siang']].map(([k, n]) => `<button data-act="theme" data-v="${k}" aria-pressed="${(document.documentElement.dataset.theme || 'dark') === k}">${n}</button>`).join('')}</div><small class="hint">Untuk device ni. Siang lebih terang untuk main waktu siang atau untuk budak.</small></div>
        ${syncState().linked ? `<label class="check"><input type="checkbox" id="pf-rank" ${store.hideRank ? '' : 'checked'}><span>Tunjuk @${esc(syncState().user)} dalam <a href="#ranking">ranking puzzle</a> (username dan rating je)</span></label>` : ''}
        <label class="check"><input type="checkbox" id="pf-sound" ${store.sound !== false ? 'checked' : ''}><span>Bunyi: gerak piece, makan, check, betul dan salah</span></label>
        <div class="field"><span>Backup progress</span><div class="row"><button class="btn" data-act="backup">${icon('download')}Simpan backup</button><label class="btn file-btn">${icon('redo')}Pulihkan backup<input type="file" id="pf-restore" accept="application/json,.json"></label></div>
          <small class="pf-note">${syncState().linked ? 'Progress pemain ni dah disimpan dalam cloud. Backup cuma untuk simpanan tambahan.' : 'Progress disimpan dalam browser ni je. Simpan backup selalu, atau daftar akaun supaya disimpan dalam cloud.'} Backup dan pulih untuk pemain yang tengah main.${bkMsg ? ` <b>${esc(bkMsg)}</b>` : ''}</small></div>
      </div>
      <a class="guide-link" href="#panduan">${icon('f-info')}<span><b>Panduan</b><small>Plan latihan, checklist sebelum setiap move, install app, kredit.</small></span>${icon('next')}</a>
    </section>`;
  },
  actions: {
    theme: (t) => {
      const v = t.dataset.v;
      if (v === 'light') document.documentElement.dataset.theme = 'light'; else delete document.documentElement.dataset.theme;
      try { localStorage.setItem('masta.theme', v); } catch (e) { /* tak apa */ }
      const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = v === 'light' ? '#F3F5F9' : '#08142B';
      render();
    },
    pswitch: (t) => switchProfile(t.dataset.id),
    padd: () => addProfile(),
    pdel: (t) => { askDel = t.dataset.id; render(); },
    pdelno: () => { askDel = ''; render(); },
    pdelok: (t) => { removeProfile(t.dataset.id); askDel = ''; render(); },
    backup: async () => {
      const nm = playerName().replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase();
      const filename = `masta-chess-backup-${nm ? nm + '-' : ''}${new Date().toLocaleDateString('sv')}.json`;
      // Dalam viewer Claude: guna capability downloads. Dalam browser atau PWA: link download biasa.
      const cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
      const dl = cl ? await cl.use('downloads').catch(() => null) : null;
      if (dl) {
        try { await dl.save({ filename, data: backupFile() }); bkMsg = 'Backup disimpan.'; }
        catch (e) { bkMsg = e && e.code === 'declined' ? 'Backup dibatalkan.' : 'Tak dapat simpan backup di sini. Buka Masta Chess dalam browser untuk simpan backup.'; }
        render(); return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(backupFile());
      a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      bkMsg = 'Backup disimpan dalam folder Downloads.'; render();
    },
    elosave: () => {
      const v = document.getElementById('pf-elo').value;
      eloMsg = addElo(v) ? 'Elo disimpan.' : 'Masukkan nombor antara 100 dan 3500.';
      render(); changed();
    },
  },
  onInput(t) {
    if (t.id === 'pf-restore' && t.files && t.files[0]) {
      t.files[0].text().then((txt) => {
        const err = restoreFrom(txt);
        if (err) { bkMsg = err; render(); return; }
        location.reload();
      });
      return;
    }
    if (t.id === 'pf-rank') { store.hideRank = !t.checked; save(); return; }
    if (t.id === 'pf-sound') { store.sound = t.checked; save(); if (t.checked) sfx('ok'); return; }
    if (t.id === 'pf-name') { store.name = t.value.trim().slice(0, 20); save(); changed(); }
  },
};
