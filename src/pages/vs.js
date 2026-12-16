// Page VS kawan (#vs): cabar kawan, jawab cabaran, game yang tengah berjalan dan game lepas.
// Keselamatan: cuma kawan (dua-dua setuju guna kod dalam Ranking kawan) boleh dicabar. Tiada carian nama, tiada chat.
// Parent boleh tutup VS untuk pemain dalam page Akaun. Server: supabase/vs.sql. Game: src/pages/vsgame.js.
import { esc, sideName } from '../core/util.js';
import { S, render, navigate } from '../core/app.js';
import { icon, gtabs } from '../core/ui.js';
import { session, activeLink, vsChallenge, vsRespond, vsCancel, vsGet } from '../core/cloud.js';
import { liveOn, liveOk } from '../core/live.js';
import { V, MINS, REASON, myTurn, oppUser, outcome, refreshVs } from '../core/vs.js';

const P = { err: '', msg: '', busy: '', mins: 10, pick: '', loading: false, watch: new Set() };
let unsub = null, poll = 0;
const here = () => S.page && S.page.id === 'vs';

async function load() {
  if (P.loading || !activeLink()) return;
  P.loading = true;
  try {
    const before = V.list;
    const l = await refreshVs(true);
    // Cabaran aku yang baru diterima masa aku tengah tunggu kat page ni: terus masuk game.
    if (here() && l) {
      const go = l.games.find((g) => g.mine && g.status === 'active' && P.watch.has(g.id));
      if (go) { P.watch.clear(); P.loading = false; navigate('vs-' + go.id); return; }
      for (const g of l.games) if (g.mine && g.status === 'pending') P.watch.add(g.id);
      // Tunggu kat page ni: kira aku ada (supaya game terus live bila dia terima).
      for (const g of l.games) if (g.mine && g.status === 'pending' && document.visibilityState === 'visible') vsGet(g.id, true).catch(() => {});
    }
    if (before !== V.list) P.err = '';
  } catch (e) { P.err = e.code === 'PGRST202' ? 'VS belum dibuka di server. Cuba lagi nanti.' : e.message; }
  P.loading = false;
  if (here()) render();
}
function schedule() {
  clearTimeout(poll);
  if (!here()) return;
  poll = setTimeout(async () => { if (document.visibilityState === 'visible') await load(); schedule(); }, liveOk() ? 30000 : 10000);
}
async function run(kind, fn, ok) {
  if (P.busy) return;
  P.busy = kind; P.err = ''; P.msg = ''; render();
  try { const r = await fn(); P.msg = ok ? ok(r) || '' : ''; } catch (e) { P.err = e.message; }
  P.busy = '';
  await load();
}

const ago = (t) => {
  const m = Math.round((Date.now() + ((V.list && V.list.now ? Date.parse(V.list.now) - V.at : 0)) - Date.parse(t)) / 60000);
  return m < 1 ? 'baru tadi' : m < 60 ? `${m} minit lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
};
const RES = { win: 'Menang', loss: 'Kalah', draw: 'Seri' };

function gameRow(g) {
  const opp = `@${esc(oppUser(g))}`;
  if (g.status === 'pending' && !g.mine) {
    return `<li class="vs-row in"><span class="vs-who"><b>${opp}</b><small>Cabar kau · ${g.mins} minit · kau ${sideName(g.me)} · ${ago(g.created_at)}</small></span>
      <span class="kw-acts"><button class="btn small primary" data-act="vsyes" data-id="${g.id}" ${P.busy ? 'disabled' : ''}>Terima</button><button class="btn small" data-act="vsno" data-id="${g.id}" ${P.busy ? 'disabled' : ''}>Tolak</button></span></li>`;
  }
  if (g.status === 'pending') {
    return `<li class="vs-row"><span class="vs-who"><b>${opp}</b><small>Tunggu dia terima · ${g.mins} minit · ${ago(g.created_at)}</small></span>
      <span class="kw-acts"><button class="btn small outline" data-act="vscancel" data-id="${g.id}" ${P.busy ? 'disabled' : ''}>Batal</button></span></li>`;
  }
  if (g.status === 'active') {
    const t = myTurn(g);
    return `<li class="vs-row ${t ? 'turn' : ''}"><a href="#vs-${g.id}"><span class="vs-who"><b>${opp}</b><small>${t ? '<i class="vs-on"></i>Giliran kau' : 'Giliran dia'} · ${g.mode === 'live' ? 'Live' : 'Santai'} · ${g.mins} minit · ${Math.ceil(g.ply / 2)} move</small></span><span class="btn small ${t ? 'primary' : ''}">${t ? 'Main' : 'Tengok'}</span></a></li>`;
  }
  const o = outcome(g);
  return `<li class="vs-row over"><a href="#vs-${g.id}"><span class="vs-res ${o}">${RES[o] || ''}</span><span class="vs-who"><b>${opp}</b><small>${esc(REASON[g.reason] || '')} · ${g.mins} minit · ${ago(g.ended_at)}</small></span>${icon('next')}</a></li>`;
}

function friendsHtml(l) {
  if (!l.friends.length) {
    return `<p class="muted">Belum ada kawan. Tambah kawan guna kod dalam <a href="#kawan">Ranking kawan</a> (dua-dua kena setuju). Lepas tu cabar dia kat sini.</p>`;
  }
  const busyWith = new Set(l.games.filter((g) => g.status !== 'over').map((g) => g.opp));
  return `<div class="field vs-mins"><span>Jam setiap pemain</span><div class="seg">${MINS.map((m) => `<button data-act="vsmins" data-v="${m}" aria-pressed="${P.mins === m}">${m} minit</button>`).join('')}</div></div>
    <ul class="kw-fr">${l.friends.map((f) => `<li><span>@${esc(f.user)}</span><span class="kw-acts">${
      !f.on ? '<small class="muted">VS ditutup</small>'
        : busyWith.has(f.id) ? '<small class="muted">Dah ada game</small>'
          : `<button class="btn small primary" data-act="vsgo" data-id="${f.id}" ${P.busy ? 'disabled' : ''}>${P.busy === 'go' + f.id ? 'Tengah hantar…' : 'Cabar'}</button>`}</span></li>`).join('')}</ul>`;
}

export default {
  id: 'vs', tab: 'vs', board: false,
  match: (h) => (h === 'vs' ? '' : null),
  enter(param, opts) {
    P.err = ''; P.msg = ''; P.busy = '';
    if (opts && opts.msg) P.msg = opts.msg;
    if (opts && opts.watch) P.watch.add(opts.watch);
    if (unsub) unsub();
    unsub = liveOn((ev) => { if (ev.type === 'change' || (ev.type === 'state' && ev.ok)) load(); if (ev.type === 'state') schedule(); });
    load().then(schedule);
  },
  leave() { clearTimeout(poll); poll = 0; if (unsub) { unsub(); unsub = null; } },
  render() {
    const head = `<header class="page-head"><h1>VS kawan</h1><p>Cabar kawan main live dengan jam. Kalau dia tak buka app, game jadi santai dan sambung bila dia kembali.</p></header>`;
    if (!session() || !activeLink()) {
      return `<section class="page vs">${gtabs('vs')}${head}
        <div class="panel kw-need">${icon('f-family')}<div><b>Simpan pemain ni ke cloud dulu</b><p>VS perlukan akaun supaya kawan boleh cabar kau. Parent log masuk guna no phone, lepas tu tambah pemain dalam page Akaun.</p>
        <div class="row">${session() ? '' : '<a class="btn primary" href="#masuk">Log masuk</a>'}<a class="btn" href="#akaun">Akaun</a></div></div></div></section>`;
    }
    const l = V.list && V.kid === activeLink().kid ? V.list : null;
    const msgs = `${P.err ? `<p class="ak-err">${esc(P.err)} <button class="btn small" data-act="vsreload">Cuba lagi</button></p>` : ''}${P.msg ? `<p class="ak-ok">${esc(P.msg)}</p>` : ''}`;
    if (!l) return `<section class="page vs">${gtabs('vs')}${head}${msgs}${P.err ? '' : '<p class="muted">Tengah ambil game…</p>'}</section>`;
    if (!l.on) {
      return `<section class="page vs">${gtabs('vs')}${head}${msgs}<p class="kw-off panel">VS ditutup untuk pemain ni. Parent boleh buka semula dalam page <a href="#akaun">Akaun</a>.</p></section>`;
    }
    const inc = l.games.filter((g) => g.status === 'pending' && !g.mine);
    const act = l.games.filter((g) => g.status === 'active').sort((a, b) => myTurn(b) - myTurn(a));
    const out = l.games.filter((g) => g.status === 'pending' && g.mine);
    const done = l.games.filter((g) => g.status === 'over');
    const list = (h, gs) => (gs.length ? `<h2 class="sec">${h}</h2><ul class="vs-list">${gs.map(gameRow).join('')}</ul>` : '');
    return `<section class="page vs">${gtabs('vs')}${head}${msgs}
      ${list('Cabaran untuk kau', inc)}
      ${list('Game berjalan', act)}
      ${list('Tunggu dia terima', out)}
      <section class="panel vs-friends"><h2>Cabar kawan</h2>${friendsHtml(l)}</section>
      ${list('Game lepas', done)}
      <p class="muted kw-note">Cuma kawan boleh cabar kau. Tiada chat, emoji je (👍 😮 GG). Parent boleh tutup VS dalam page Akaun. Game yang habis disimpan dalam Game aku untuk dianalisis.</p>
    </section>`;
  },
  actions: {
    vsreload: () => { P.err = ''; render(); load(); },
    vsmins: (t) => { P.mins = Number(t.dataset.v); render(); },
    vsgo: (t) => run('go' + t.dataset.id, () => vsChallenge(t.dataset.id, P.mins), (g) => { P.watch.add(g.id); return `Cabaran dihantar kepada @${oppUser(g)}. Tunggu dia terima: game terus buka bila dia terima.`; }),
    vsyes: (t) => run('yes', async () => { const g = await vsRespond(t.dataset.id, true); navigate('vs-' + g.id); }),
    vsno: (t) => run('no', () => vsRespond(t.dataset.id, false), () => 'Cabaran ditolak.'),
    vscancel: (t) => run('cancel', () => vsCancel(t.dataset.id), () => 'Cabaran dibatalkan.'),
  },
};
// Dari page lain (Ranking kawan): cabar terus, lepas tu buka page VS.
export async function challengeFromFriends(id, mins) {
  const g = await vsChallenge(id, mins);
  navigate('vs', { watch: g.id, msg: `Cabaran dihantar kepada @${oppUser(g)}. Tunggu dia terima: game terus buka bila dia terima.` });
  return g;
}
