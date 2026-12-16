// Game VS dengan kawan (#vs-<id>). Server (supabase/vs.sql) yang kawal giliran, move sah dan jam: page ni cuma tunjuk
// keadaan dari server dan hantar move. Realtime (src/core/live.js) bagi tahu bila lawan jalan; page ni juga tanya server
// setiap 10 saat (ping: "aku tengah buka game ni"), atau setiap 3 saat bila Realtime tak bersambung.
// Habis: game disimpan dalam Game aku, dan boleh dianalisis dengan Stockfish.
import { Chess } from 'chess.js';
import { esc, sideName } from '../core/util.js';
import { profColor } from '../core/store.js';
import { B, showBoard, promoFor, shake } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, render, navigate } from '../core/app.js';
import { icon, movesGrid, say } from '../core/ui.js';
import { initial } from '../core/profile.js';
import { isPro } from '../core/pro.js';
import { vsGet, vsMove, vsResign, vsDraw, vsEmoji, vsCancel, activeLink } from '../core/cloud.js';
import { liveOn, liveOk } from '../core/live.js';
import { EMO, REASON, turnOf, outcome, saveFinished, refreshVs } from '../core/vs.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const G = { id: '', s: null, game: new Chess(), hist: [], err: '', busy: '', sending: false, off: 0, ask: '', bubble: {}, emoSeen: null, saved: '', lastPoll: 0, gone: false };
let tick = 0, poll = 0, unsub = null, fetching = null;
const here = () => S.page && S.page.id === 'vsg';

// ───────── keadaan dari server ─────────
function replay(moves) {
  const c = new Chess(), hv = [];
  for (const u of (moves || '').split(' ').filter(Boolean)) {
    try { hv.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })); } catch (e) { break; }
  }
  return { c, hv };
}
function apply(s) {
  if (!s || s.id !== G.id) return;
  const old = G.s;
  // Jawapan lama yang sampai lambat (ply lebih kecil): abai.
  if (old && s.ply < old.ply && s.status === old.status) return;
  G.s = s;
  G.off = Date.parse(s.now) - Date.now();
  const r = replay(s.moves);
  G.game = r.c; G.hist = r.hv;
  // Emoji baru dari lawan (atau dari device lain aku): tunjuk dalam belon 4 saat.
  const emo = s.emo || {};
  if (!G.emoSeen) G.emoSeen = { w: (emo.w && emo.w.n) || 0, b: (emo.b && emo.b.n) || 0 };
  for (const c of ['w', 'b']) {
    const e = emo[c];
    if (e && e.n > G.emoSeen[c]) {
      G.emoSeen[c] = e.n;
      G.bubble[c] = { e: e.e, until: Date.now() + 4000 };
      if (c !== s.me) sfx('move');
      setTimeout(() => { if (here()) render(); }, 4100);
    }
  }
  if (old && old.status !== 'over' && s.status === 'over') {
    const o = outcome(s);
    sfx(o === 'win' ? 'win' : o === 'loss' ? 'lose' : 'draw');
    refreshVs(true).catch(() => {});
  }
  if (s.status === 'over') G.saved = saveFinished(s) || '';
  if (old && old.offer !== s.offer && s.offer && s.offer !== s.me) sfx('check');
  G.ask = s.status === 'active' ? G.ask : '';
}
async function fetchState(force) {
  if (!G.id || !activeLink()) return;
  if (fetching) return fetching;
  if (!force && Date.now() - G.lastPoll < 1000) return;
  G.lastPoll = Date.now();
  const id = G.id;
  fetching = (async () => {
    try {
      const s = await vsGet(id, document.visibilityState === 'visible');
      if (id !== G.id) return;
      if (G.sending && G.s && s.ply <= G.s.ply) return; // move aku tengah dihantar: tunggu jawapan move
      G.err = ''; G.gone = false;
      apply(s);
    } catch (e) {
      if (id !== G.id) return;
      if (e.code === 'P0002') G.gone = true;
      G.err = e.message;
    } finally { fetching = null; }
    if (here()) render();
  })();
  return fetching;
}
function schedule() {
  clearTimeout(poll);
  if (!here()) return;
  const active = G.s && G.s.status !== 'over';
  if (G.s && !active) return; // game habis: tak perlu tanya lagi
  poll = setTimeout(async () => { await fetchState(true); schedule(); }, !G.s ? 3000 : liveOk() ? 10000 : 3000);
}

// ───────── jam ─────────
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const running = (c) => { const s = G.s; return s && s.status === 'active' && s.mode === 'live' && turnOf(s) === c && !G.sending; };
function left(c) {
  const s = G.s;
  if (!s) return 0;
  const base = s[c + '_ms'];
  return running(c) ? base - (Date.now() + G.off - Date.parse(s.turn_at)) : base;
}
function clockTick() {
  const s = G.s;
  if (!s || !here()) return;
  for (const c of ['w', 'b']) {
    const el = document.getElementById('vclk-' + c);
    if (!el) continue;
    const v = left(c);
    el.textContent = fmt(v);
    el.classList.toggle('low', v < 20000 && s.status === 'active');
    el.classList.toggle('run', running(c));
  }
  // Jam habis kat skrin: tanya server (server yang putuskan).
  const t = turnOf(s);
  if (running(t) && left(t) <= 0) fetchState();
}

// ───────── move ─────────
async function onMove(orig, dest) {
  const s = G.s;
  if (!s || s.status !== 'active' || turnOf(s) !== s.me || G.sending) { render(); return; }
  const promo = await promoFor(G.game.fen(), orig, dest);
  let m;
  try { m = G.game.move({ from: orig, to: dest, promotion: promo }); } catch (e) { shake(); render(); return; }
  const uci = m.from + m.to + (m.promotion || '');
  G.hist.push(m);
  G.sending = true; G.err = '';
  render();
  try {
    const r = await vsMove(s.id, uci, s.ply);
    G.sending = false;
    apply(r);
  } catch (e) {
    G.sending = false;
    G.err = e.message;
    const r = replay(G.s.moves); G.game = r.c; G.hist = r.hv; // pulangkan papan ikut server
    fetchState(true);
  }
  render();
}
async function act(kind, fn) {
  if (G.busy) return;
  G.busy = kind; G.err = ''; render();
  try { apply(await fn()); } catch (e) { G.err = e.message; fetchState(true); }
  G.busy = ''; G.ask = '';
  render();
}

// ───────── paparan ─────────
const name = (c) => (G.s ? '@' + (c === 'w' ? G.s.white : G.s.black) : '');
function strip(c) {
  const s = G.s, mine = c === s.me;
  const turn = s.status === 'active' && turnOf(s) === c;
  const b = G.bubble[c] && G.bubble[c].until > Date.now() ? `<span class="vs-emo" aria-live="polite">${EMO[G.bubble[c].e] || ''}</span>` : '';
  const av = mine ? `<span class="avatar" style="background:${profColor()}">${esc(initial())}</span>` : `<span class="avatar duo-av">${esc((name(c)[1] || '?').toUpperCase())}</span>`;
  const st = mine ? 'Kau' : s.status === 'active' ? (s.opp_here ? '<i class="vs-on"></i>Ada dalam game' : '<i class="vs-off"></i>Tak buka game') : '';
  return `<div class="player ${turn ? 'turn' : ''}" data-c="${c}">${av}<span class="pl-txt"><b>${esc(name(c))}</b><small>${sideName(c)}${st ? ` · ${st}` : ''}</small></span>${b}<span class="clock" id="vclk-${c}">${fmt(left(c))}</span></div>`;
}
function status() {
  const s = G.s, opp = name(s.me === 'w' ? 'b' : 'w');
  if (s.status === 'pending') {
    return s.mine ? say('', `Tunggu ${esc(opp)} terima cabaran`, [`Game ${s.mins} minit. Kau main ${sideName(s.me)}.`])
      : say('', `${esc(opp)} cabar kau`, [`Game ${s.mins} minit. Kau main ${sideName(s.me)}. Terima dalam page VS.`]);
  }
  if (s.status === 'over') {
    const o = outcome(s), why = REASON[s.reason] || '';
    const head = !s.result ? (s.reason === 'batal' ? 'Game dibatalkan' : why) : o === 'win' ? 'Kau menang!' : o === 'loss' ? `${esc(opp)} menang` : 'Seri';
    const lines = [s.result ? `${why}.` : s.reason === 'batal' ? 'Tiada menang kalah.' : '',
      G.saved ? 'Game ni dah disimpan dalam Game aku. Tekan Analisis untuk tengok move terbaik dan silap dua-dua pihak.' : s.result ? 'Game terlalu pendek, tak disimpan.' : ''];
    return say(o === 'win' ? 'ok' : '', head, lines, { burst: o === 'win' });
  }
  const mine = turnOf(s) === s.me;
  const check = G.game.inCheck() ? ' King kena check!' : '';
  if (s.mode === 'santai') {
    return say('', mine ? 'Giliran kau (santai)' : `Giliran ${esc(opp)} (santai)`, [
      mine ? `${esc(opp)} tak buka game. Jam berhenti: jalan bila-bila, dia sambung bila buka app.${check}` : `${esc(opp)} tak buka game. Jam berhenti sampai dia kembali. Kau boleh tutup app, game tak hilang.`,
    ]);
  }
  return say('', mine ? 'Giliran kau' : `Giliran ${esc(opp)}`, [mine ? `Jam kau berjalan.${check}` : `Jam ${esc(opp)} berjalan.`]);
}
function side() {
  const s = G.s;
  let out = status();
  if (G.err) out += `<p class="ak-err">${esc(G.err)}</p>`;
  if (s.status === 'active' && s.offer && s.offer !== s.me) {
    out += `<div class="vs-offer"><b>${esc(name(s.offer))} ajak seri</b><div class="row"><button class="btn primary" data-act="vdyes" ${G.busy ? 'disabled' : ''}>Setuju, seri</button><button class="btn" data-act="vdno" ${G.busy ? 'disabled' : ''}>Tak, teruskan</button></div></div>`;
  } else if (s.status === 'active' && s.offer === s.me) {
    out += '<p class="muted vs-wait">Kau ajak seri. Tunggu jawapan dia.</p>';
  }
  if (G.ask === 'resign') {
    out += `<div class="vs-offer"><b>Menyerah? Lawan menang game ni.</b><div class="row"><button class="btn danger" data-act="vresok">Ya, menyerah</button><button class="btn" data-act="vno">Batal</button></div></div>`;
  }
  if (s.status !== 'pending') {
    const late = s.status === 'over' && Date.now() + G.off - Date.parse(s.ended_at) > 9 * 60000;
    if (!late) out += `<div class="vs-emos" role="group" aria-label="Emoji">${Object.entries(EMO).map(([k, e]) => `<button class="btn small" data-act="vemo" data-e="${k}" aria-label="Hantar ${k === 'gg' ? 'GG' : e}">${e}</button>`).join('')}<small>Tiada chat. Emoji je.</small></div>`;
  }
  out += movesGrid(G.hist.map((m, i) => ({ san: m.san, color: m.color, num: Math.floor(i / 2) + 1 })), 0, false);
  if (s.status === 'active') out += `<p class="muted vs-note">Jam ${s.mins} minit seorang. Kalau satu pihak tutup app, game jadi santai: jam berhenti dan sambung bila dua-dua buka game. Tak jalan 7 hari, kalah.</p>`;
  return out;
}

const need = (t) => `<section class="page vs"><header class="page-head"><h1>VS kawan</h1></header><p class="ak-err">${esc(t)}</p><p><a class="btn" href="#vs">Balik ke VS</a></p></section>`;

export default {
  id: 'vsg', tab: 'vs', board: true,
  match: (h) => (h.startsWith('vs-') && UUID.test(h.slice(3)) ? h.slice(3) : null),
  enter(param) {
    if (G.id !== param) { G.s = null; G.game = new Chess(); G.hist = []; G.emoSeen = null; G.bubble = {}; G.saved = ''; }
    G.id = param; G.err = ''; G.ask = ''; G.busy = ''; G.sending = false; G.gone = false;
    B.mover = onMove; B.flip = false;
    clearInterval(tick); tick = setInterval(clockTick, 250);
    if (unsub) unsub();
    unsub = liveOn((ev) => {
      if (ev.type === 'change' && ev.rec.id === G.id) fetchState(true);
      else if (ev.type === 'state') { if (ev.ok) fetchState(true); schedule(); }
    });
    fetchState(true).then(schedule);
  },
  leave() {
    clearInterval(tick); clearTimeout(poll); tick = 0; poll = 0;
    if (unsub) { unsub(); unsub = null; }
    B.flip = false;
  },
  render() {
    const s = G.s;
    if (!activeLink()) return { head: '', side: need('Log masuk dan pilih pemain dulu.'), bar: '', title: 'VS kawan', back: '#vs' };
    if (!s) {
      showBoard(G.game.fen(), { orient: 'w' });
      return { head: '', side: G.err ? `<p class="ak-err">${esc(G.err)}</p><div class="row"><button class="btn" data-act="vretry">Cuba lagi</button><a class="btn" href="#vs">Balik ke VS</a></div>` : '<p class="muted">Tengah buka game…</p>', bar: '', title: 'VS kawan', back: '#vs' };
    }
    const last = G.hist[G.hist.length - 1];
    const canMove = s.status === 'active' && turnOf(s) === s.me && !G.sending && !(s.offer && s.offer !== s.me);
    showBoard(G.game.fen(), { orient: s.me, last: last ? [last.from, last.to] : null, movable: canMove });
    const shown = B.flip ? (s.me === 'w' ? 'b' : 'w') : s.me;
    const top = strip(shown === 'w' ? 'b' : 'w'), foot = strip(shown);
    let bar;
    if (s.status === 'over') {
      bar = `<a class="btn" href="#vs">${icon('back')}VS</a><button class="btn grow primary" data-act="vreview" ${G.saved ? '' : 'disabled'}>${icon('eye')}Analisis</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    } else if (s.status === 'pending') {
      bar = `<a class="btn grow" href="#vs">${icon('back')}Balik ke VS</a>`;
    } else {
      const early = s.ply < 2;
      bar = `${early ? `<button class="btn" data-act="vcancel" ${G.busy ? 'disabled' : ''}>${icon('cross')}Batal</button>` : ''}
        <button class="btn" data-act="vdraw" ${s.can_offer && !G.busy ? '' : 'disabled'}><span class="half-ic" aria-hidden="true">½</span>Seri?</button>
        <button class="btn grow" data-act="vresign" ${G.busy ? 'disabled' : ''}>${icon('flag')}Menyerah</button>
        <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    }
    return { head: '', top, foot, side: side(), bar, title: 'VS kawan', sub: `${name('w')} vs ${name('b')}`, back: '#vs' };
  },
  actions: {
    vretry: () => { G.err = ''; fetchState(true).then(schedule); render(); },
    vcancel: () => act('cancel', () => vsCancel(G.id)),
    vdraw: () => act('draw', () => vsDraw(G.id, 'offer')),
    vdyes: () => act('draw', () => vsDraw(G.id, 'accept')),
    vdno: () => act('draw', () => vsDraw(G.id, 'decline')),
    vresign: () => { G.ask = 'resign'; render(); },
    vno: () => { G.ask = ''; render(); },
    vresok: () => act('resign', () => vsResign(G.id)),
    vemo: (t) => act('emo', () => vsEmoji(G.id, t.dataset.e)),
    vreview: () => {
      if (!G.saved) return;
      // Pro: review penuh (gred setiap move). Percuma: papan analisis Stockfish dengan move game ni.
      if (isPro()) navigate('g-' + G.saved);
      else navigate('analisis', { sans: G.hist.map((m) => m.san), orient: G.s.me });
    },
  },
  get debug() { return { G, onMove, fetchState, apply }; },
};
