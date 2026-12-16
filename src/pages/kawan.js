// Page Ranking kawan (#kawan): ranking XP minggu ni untuk pemain dan kawan dia sahaja, kod kawan, jemputan.
// Keselamatan: tiada carian nama, tiada chat. Jadi kawan perlu kod (dikongsi di luar app) dan dua-dua pihak setuju.
// Server: supabase/streak.sql. Pemain mesti log masuk dan disimpan ke cloud (Akaun).
import { esc } from '../core/util.js';
import { render } from '../core/app.js';
import { icon } from '../core/ui.js';
import { session, activeLink, friendCode, friendList, friendAdd, friendRespond, friendRemove, friendBoard } from '../core/cloud.js';
import { checkBadges, streakView } from '../core/reward.js';
import { addDays } from '../core/streak.js';
import { MINS } from '../core/vs.js';
import { challengeFromFriends } from './vs.js';

const K = { board: null, list: null, code: '', err: '', msg: '', busy: '', input: '', askRm: '', loading: false, copied: false, pick: '' };
const fmt = (d) => { const [, m, dd] = d.split('-').map(Number); return `${dd} ${['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][m - 1]}`; };

async function load() {
  if (K.loading || !activeLink()) return;
  K.loading = true; K.err = '';
  try {
    const [b, l, c] = await Promise.all([friendBoard(), friendList(), friendCode()]);
    K.board = b; K.list = l; K.code = c;
    if (b && !b.off) checkBadges({ friends: b.friends || 0, weekRank: (b.prev && b.prev.rank) || 0, weekPlayers: (b.prev && b.prev.players) || 0 });
  } catch (e) { K.err = e.message; }
  K.loading = false;
  render();
}
async function run(kind, fn, ok) {
  if (K.busy) return;
  K.busy = kind; K.err = ''; K.msg = ''; render();
  let done = false;
  try { const r = await fn(); K.msg = ok ? ok(r) : ''; done = true; }
  catch (e) { K.err = e.message; }
  K.busy = ''; K.askRm = '';
  // Berjaya: ambil semula ranking dan senarai. Gagal: kekalkan paparan dan tunjuk ralat.
  if (done) load(); else render();
}

function boardHtml() {
  const b = K.board;
  if (b.off) return '<p class="kw-off">Ranking kawan ditutup untuk pemain ni. Parent boleh buka semula dalam page Akaun.</p>';
  const end = addDays(b.week, 6);
  const rows = b.rows.map((r) => `<li class="kw-row ${r.me ? 'me' : ''} ${r.rank ? '' : 'zero'}">
      <span class="kw-rank">${r.rank || '–'}</span>
      <span class="kw-user"><b>@${esc(r.user)}${r.me ? ' <span class="tag">Kau</span>' : ''}</b>${r.streak ? `<small>${icon('f-fire')}${r.streak} hari</small>` : ''}</span>
      <span class="kw-xp">${r.rank ? `<b>${r.xp}</b> XP` : '<small>Belum main minggu ni</small>'}</span></li>`).join('');
  const lone = b.rows.length <= 1 ? '<p class="muted kw-lone">Belum ada kawan dalam ranking. Kongsi kod kau dengan kawan sekolah atau sepupu, atau masukkan kod dia di bawah.</p>' : '';
  return `<p class="kw-week">Minggu ${fmt(b.week)} hingga ${fmt(end)}. Ranking kosong semula setiap Isnin pukul 12 tengah malam.</p><ol class="kw-list">${rows}</ol>${lone}`;
}

function friendsHtml() {
  const l = K.list;
  if (!l) return '';
  const inc = l.friends.filter((f) => f.status === 'in');
  const out = l.friends.filter((f) => f.status === 'out');
  const acc = l.friends.filter((f) => f.status === 'accepted');
  const one = (f, acts) => `<li><span>@${esc(f.user)}</span><span class="kw-acts">${acts}</span></li>`;
  const rm = (f, label) => K.askRm === f.id
    ? `<button class="btn small danger" data-act="kwrmok" data-id="${f.id}">Ya, ${label.toLowerCase()}</button><button class="btn small" data-act="kwrmno">Batal</button>`
    : `<button class="btn small outline" data-act="kwrm" data-id="${f.id}">${label}</button>`;
  return `${inc.length ? `<h2 class="sec">Jemputan untuk kau</h2><ul class="kw-fr">${inc.map((f) => one(f, `<button class="btn small primary" data-act="kwyes" data-id="${f.id}">Terima</button><button class="btn small" data-act="kwno" data-id="${f.id}">Tolak</button>`)).join('')}</ul>` : ''}
    ${out.length ? `<h2 class="sec">Tunggu dia terima</h2><ul class="kw-fr">${out.map((f) => one(f, rm(f, 'Batal jemputan'))).join('')}</ul>` : ''}
    ${acc.length ? `<h2 class="sec">Kawan (${acc.length})</h2><p class="muted kw-tip">Tekan username kawan untuk cabar dia main live.</p><ul class="kw-fr">${acc.map((f) => (K.pick === f.id
    ? `<li class="kw-pick"><button class="kw-name" data-act="kwpick" data-id="${f.id}" aria-expanded="true">@${esc(f.user)}</button><span class="kw-acts">${rm(f, 'Buang')}</span>
        <span class="kw-vs">${MINS.map((m) => `<button class="btn small primary" data-act="kwvs" data-id="${f.id}" data-m="${m}" ${K.busy ? 'disabled' : ''}>Cabar ${m} minit</button>`).join('')}</span></li>`
    : `<li><button class="kw-name" data-act="kwpick" data-id="${f.id}" aria-expanded="false">@${esc(f.user)}</button><span class="kw-acts">${rm(f, 'Buang')}</span></li>`)).join('')}</ul>` : ''}`;
}

export default {
  id: 'kawan', tab: 'utama', board: false,
  match: (h) => (h === 'kawan' ? '' : null),
  enter() { K.board = null; K.list = null; K.err = ''; K.msg = ''; K.askRm = ''; K.pick = ''; },
  render() {
    const head = '<header class="page-head"><h1>Ranking kawan</h1><p>Kumpul XP setiap kali latihan. Siapa paling rajin minggu ni?</p></header>';
    if (!session() || !activeLink()) {
      return `<section class="page kawan">${head}
        <div class="panel kw-need">${icon('f-family')}<div><b>Simpan pemain ni ke cloud dulu</b><p>Ranking kawan perlukan akaun supaya kawan boleh nampak XP kau. Parent log masuk guna no phone, lepas tu tambah pemain dalam page Akaun.</p>
        <div class="row">${session() ? '' : '<a class="btn primary" href="#masuk">Log masuk</a>'}<a class="btn" href="#akaun">Akaun</a></div></div></div>
        <p class="muted">XP kau minggu ni: <b>${streakView().week}</b>. XP tetap dikumpul walaupun belum log masuk.</p></section>`;
    }
    if (!K.board && !K.err) setTimeout(load, 0);
    const code = K.code ? `<div class="kw-code"><span>Kod kawan kau</span><b>${esc(K.code)}</b><button class="btn small" data-act="kwcopy">${K.copied ? 'Dah salin' : 'Salin'}</button></div>` : '';
    return `<section class="page kawan">${head}
      ${K.err ? `<p class="ak-err">${esc(K.err)} <button class="btn small" data-act="kwreload">Cuba lagi</button></p>` : ''}
      ${K.msg ? `<p class="ak-ok">${esc(K.msg)}</p>` : ''}
      <section class="panel">${K.board ? boardHtml() : '<p class="muted">Tengah ambil ranking…</p>'}</section>
      <section class="panel kw-add">
        <h2>Tambah kawan</h2>
        <p class="muted">Bagi kod kau kepada kawan yang kau kenal, atau masukkan kod dia. Kau orang jadi kawan bila dua-dua pihak setuju.</p>
        ${code}
        <div class="kw-form"><input id="kw-code" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Kod kawan, contoh K7P2M9XQ" value="${esc(K.input)}" data-enter="kwadd">
        <button class="btn primary" data-act="kwadd" ${K.busy ? 'disabled' : ''}>${K.busy === 'add' ? 'Tengah hantar…' : 'Hantar jemputan'}</button></div>
      </section>
      ${friendsHtml()}
      <p class="muted kw-note">Ranking tunjuk username, XP minggu ni dan streak je. Tiada chat. Cuma kawan boleh cabar kau main VS. Parent boleh sorok pemain dari ranking atau tutup VS dalam page Akaun.</p>
    </section>`;
  },
  onInput(el) { if (el.id === 'kw-code') K.input = el.value; },
  actions: {
    kwreload: () => { K.err = ''; render(); },
    kwadd: () => {
      const c = K.input.trim();
      if (!c) { K.err = 'Masukkan kod kawan dulu.'; render(); return; }
      run('add', () => friendAdd(c), (r) => { K.input = ''; return r === 'accepted' ? 'Dah jadi kawan!' : r === 'already' ? 'Dah pun kawan.' : 'Jemputan dihantar. Tunggu dia terima.'; });
    },
    kwyes: (t) => run('yes', () => friendRespond(t.dataset.id, true), () => 'Dah jadi kawan!'),
    kwno: (t) => run('no', () => friendRespond(t.dataset.id, false), () => 'Jemputan ditolak.'),
    kwpick: (t) => { K.pick = K.pick === t.dataset.id ? '' : t.dataset.id; render(); },
    kwvs: async (t) => {
      if (K.busy) return;
      K.busy = 'vs'; K.err = ''; K.msg = ''; render();
      try { await challengeFromFriends(t.dataset.id, Number(t.dataset.m)); K.pick = ''; } catch (e) { K.err = e.message; }
      K.busy = ''; render();
    },
    kwrm: (t) => { K.askRm = t.dataset.id; render(); },
    kwrmno: () => { K.askRm = ''; render(); },
    kwrmok: (t) => run('rm', () => friendRemove(t.dataset.id), () => 'Dah dibuang.'),
    kwcopy: () => {
      const done = () => { K.copied = true; render(); setTimeout(() => { K.copied = false; render(); }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(K.code).then(done, () => {}); else done();
    },
  },
};
