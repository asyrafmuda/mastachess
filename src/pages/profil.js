// Page Profil (#profil): tukar profil (setiap ahli keluarga ada progress sendiri), nama, Elo, bunyi, backup.
import { esc } from '../core/util.js';
import { store, save, backupFile, restoreFrom, profiles, switchProfile, addProfile, removeProfile } from '../core/store.js';
import { render } from '../core/app.js';
import { icon } from '../core/ui.js';
import { eloLog, addElo, playerName } from '../core/profile.js';
import { sfx } from '../core/sfx.js';
import { session, showPhone } from '../core/cloud.js';

const changed = () => window.dispatchEvent(new Event('masta:profile'));
let eloMsg = '', bkMsg = '', askDel = '';

function profList() {
  const ps = profiles();
  return `<div class="prof-list">${ps.map((p) => `<div class="prof ${p.active ? 'on' : ''}">
      <span class="avatar" style="background:${esc(p.color)}">${esc((p.name[0] || '?').toUpperCase())}</span>
      <span class="prof-txt"><b>${p.name ? esc(p.name) : 'Belum ada nama'}</b><small>${p.user ? `@${esc(p.user)} · ` : ''}${p.active ? 'Tengah guna' : p.rating ? `Rating puzzle ${p.rating}` : 'Belum main puzzle'}</small></span>
      ${p.active ? `<span class="tag on">${icon('tick')}Aktif</span>` : askDel === p.id
        ? `<span class="row"><button class="btn small danger" data-act="pdelok" data-id="${p.id}">Padam terus</button><button class="btn small" data-act="pdelno">Batal</button></span>`
        : `<span class="row"><button class="btn small primary" data-act="pswitch" data-id="${p.id}">Guna</button><button class="btn small ghost" data-act="pdel" data-id="${p.id}" aria-label="Padam profil ${esc(p.name)}">${icon('cross')}</button></span>`}
    </div>`).join('')}</div>
    ${askDel ? '<p class="pf-msg">Padam profil buang semua progress dia dalam device ni. Tak boleh undo, kecuali ada backup.</p>' : ''}
    <div class="prof-add"><button class="btn" data-act="padd" ${ps.length >= 8 ? 'disabled' : ''}>${icon('plus')}Tambah profil</button>
    <small class="hint">Contoh: satu profil untuk kau, satu untuk setiap anak. Progress, rating dan game masing-masing berasingan.</small></div>`;
}

export default {
  id: 'profil', tab: 'panduan', board: false,
  match: (h) => (h === 'profil' ? '' : null),
  render() {
    return `<section class="page guide">
      <header class="page-head"><h1>Profil</h1><p>Siapa yang main dalam device ni, dan tetapan untuk profil yang aktif.</p></header>
      <a class="guide-link profil-ak" href="#akaun">${icon('f-family')}<span><b>Akaun</b><small>${session() ? `Log masuk: ${esc(showPhone(session().phone))}. Tengok progress setiap pemain dan simpan dalam cloud.` : 'Daftar guna no phone, untuk diri sendiri atau anak. Progress disimpan dalam cloud, boleh sambung kat device lain.'}</small></span>${icon('next')}</a>
      <h2 class="sec">Siapa main?</h2>
      ${profList()}
      <h2 class="sec">Profil aktif</h2>
      <div class="profile">
        <label class="field"><span>Nama</span><input id="pf-name" type="text" maxlength="20" autocomplete="nickname" value="${esc(playerName())}" placeholder="Nama kau"></label>
        <div class="field"><span>Elo kau sekarang, contoh rating rapid chess.com</span><div class="row"><input id="pf-elo" type="number" inputmode="numeric" min="100" max="3500" placeholder="1055"><button class="btn primary" data-act="elosave">Simpan Elo</button></div>
          ${eloMsg ? `<small class="pf-msg">${esc(eloMsg)}</small>` : ''}</div>
        ${eloLog().length ? `<ul class="elo-log">${eloLog().slice(-8).reverse().map((e) => `<li><span>${esc(e.d)}</span><b>${e.v}</b></li>`).join('')}</ul>` : '<p class="muted pf-note">Catat Elo kau seminggu sekali. Sidebar akan tunjuk naik atau turun.</p>'}
        <div class="field"><span>Tema</span><div class="seg">${[['dark', 'Malam'], ['light', 'Siang']].map(([k, n]) => `<button data-act="theme" data-v="${k}" aria-pressed="${(document.documentElement.dataset.theme || 'dark') === k}">${n}</button>`).join('')}</div><small class="hint">Untuk device ni. Siang lebih terang untuk main waktu siang atau untuk budak.</small></div>
        <label class="check"><input type="checkbox" id="pf-sound" ${store.sound !== false ? 'checked' : ''}><span>Bunyi: gerak piece, makan, check, betul dan salah</span></label>
        <div class="field"><span>Backup progress</span><div class="row"><button class="btn" data-act="backup">${icon('download')}Simpan backup</button><label class="btn file-btn">${icon('redo')}Pulihkan backup<input type="file" id="pf-restore" accept="application/json,.json"></label></div>
          <small class="pf-note">Progress disimpan dalam browser ni je. Simpan backup selalu, terutama sebelum tukar phone atau clear data browser. Backup dan pulih untuk profil yang aktif.${bkMsg ? ` <b>${esc(bkMsg)}</b>` : ''}</small></div>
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
    if (t.id === 'pf-sound') { store.sound = t.checked; save(); if (t.checked) sfx('ok'); return; }
    if (t.id === 'pf-name') { store.name = t.value.trim().slice(0, 20); save(); changed(); }
  },
};
