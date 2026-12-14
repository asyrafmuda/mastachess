// Game juara dunia (#juara senarai, #juara-<id> papan). Dua cara:
//   Tengok: gerak move demi move. Move penting ada nota dalam BM (src/champions.js); move lain diterangkan Masta (engine).
//   Teka move: kau main sebagai juara. Teka setiap move dia, dapat markah. Cara lama pemain kuat belajar dari game master.
import { Chess } from 'chess.js';
import { esc, sideName, sleep } from '../core/util.js';
import { CHAMPS, champById } from '../champions.js';
import { store, save } from '../core/store.js';
import { B, showBoard, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, T, newTick, render, navigate } from '../core/app.js';
import { icon, say, movesGrid, starRow } from '../core/ui.js';
import { explainMove } from '../core/explain.js';
import { juaraLocked, lockTag } from '../core/pro.js';

const V = { c: null, sans: [], fens: [], ucis: [], k: 0, mode: 'lihat', score: 0, total: 0, wrong: null, done: null, auto: null, why: new Map() };
const jr = () => store.juara || (store.juara = {});
const noteKey = (k) => `${Math.ceil(k / 2)}${k % 2 ? 'w' : 'b'}`; // k = bilangan ply yang dah dimain
const champMove = (k) => (V.c.side === 'w' ? k % 2 === 0 : k % 2 === 1); // move ke-(k+1) dimain oleh juara?

function load(id, mode) {
  newTick(); stopAuto();
  const c = champById[id] || CHAMPS[0];
  const g = new Chess();
  V.c = c; V.sans = c.moves.split(' '); V.fens = [g.fen()]; V.ucis = [];
  for (const s of V.sans) { const m = g.move(s); V.fens.push(g.fen()); V.ucis.push(m.from + m.to + (m.promotion || '')); }
  V.k = 0; V.mode = mode || 'lihat'; V.score = 0; V.total = 0; V.wrong = null; V.done = null;
  if (V.mode === 'teka') skipToChamp();
}
// Dalam mod teka, move lawan dimain sendiri sampai giliran juara.
function skipToChamp() { while (V.k < V.sans.length && !champMove(V.k)) V.k++; if (V.k >= V.sans.length) finishTeka(); }
function finishTeka() {
  if (V.done) return;
  V.done = { score: V.score, total: V.total };
  const r = jr(); const pct = V.total ? Math.round((V.score / V.total) * 100) : 0;
  r[V.c.id] = Math.max(r[V.c.id] || 0, pct); save();
  sfx(pct >= 50 ? 'win' : 'draw');
}
function stopAuto() { clearInterval(V.auto); V.auto = null; }
function go(k) { stopAuto(); V.k = Math.max(0, Math.min(V.sans.length, k)); render(); }

async function onMove(orig, dest) {
  if (V.mode !== 'teka' || V.done || V.wrong || V.k >= V.sans.length) { render(); return; }
  const promo = await promoFor(V.fens[V.k], orig, dest);
  const uci = orig + dest + (promo || '');
  const want = V.ucis[V.k];
  V.total++;
  if (uci === want || (orig + dest === want.slice(0, 4) && !promo)) {
    V.score++; sfx('ok'); V.k++;
    newTick(); const t = T.n;
    render();
    await sleep(650);
    if (t !== T.n) return;
    if (V.k < V.sans.length) { V.k++; sfx('opp'); }
    if (V.k >= V.sans.length) finishTeka();
    render();
  } else {
    // Salah: tunjuk move juara dengan anak panah, kau tekan Teruskan.
    const g = new Chess(V.fens[V.k]);
    let san = uci;
    try { san = g.move({ from: orig, to: dest, promotion: promo }).san; } catch (e) { /* tak sah */ }
    V.wrong = { mine: san };
    sfx('no'); render();
  }
}
function tekaNext() {
  if (!V.wrong) return;
  V.wrong = null; V.k++;
  if (V.k < V.sans.length) V.k++;
  if (V.k >= V.sans.length) finishTeka();
  render();
}

function whyFor(k) {
  // Terangan Masta untuk move ke-k (1-based ply), bila takde nota.
  if (V.why.has(V.c.id + k)) return V.why.get(V.c.id + k);
  V.why.set(V.c.id + k, null);
  const id = V.c.id;
  explainMove(V.fens[k - 1], V.ucis[k - 1]).then((x) => { V.why.set(id + k, x || { why: [] }); if (S.page && S.page.id === 'champ' && V.c.id === id && V.k === k) render(); }).catch(() => V.why.set(id + k, { why: [] }));
  return null;
}

function moveCard() {
  const c = V.c, k = V.k;
  if (!k) return say('', c.title, [`${esc(c.white)} lawan ${esc(c.black)}, ${esc(c.event)}.`, `Pengajaran: ${esc(c.lesson)}`, V.mode === 'teka' ? `Kau main sebagai ${esc(c.who)} (${sideName(c.side)}). Teka setiap move dia.` : 'Tekan anak panah ke kanan untuk mula.']);
  const num = Math.ceil(k / 2), w = k % 2 === 1;
  const label = `${num}${w ? '.' : '...'} ${V.sans[k - 1]}`;
  const note = c.notes[noteKey(k)];
  const who = w ? c.white : c.black;
  let body;
  if (note) body = `<p>${esc(note)}</p>`;
  else {
    const x = whyFor(k);
    body = !x ? '<p class="muted">Masta tengah tengok move ni…</p>' : x.why && x.why.length ? `<ul>${x.why.slice(0, 3).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="muted">Move biasa: kukuhkan posisi.</p>';
  }
  return `<div class="jr-move ${note ? 'has-note' : ''}"><b>${esc(label)}</b><small>${esc(who)}${note ? ', nota' : ', terangan Masta'}</small>${body}</div>`;
}

export const champList = {
  id: 'champs', tab: 'juara', board: false,
  match: (h) => (h === 'juara' ? '' : null),
  render() {
    const r = jr();
    const cards = CHAMPS.map((c) => `<article class="jr-card">
      <div class="jr-top"><span class="jr-crown">${icon('f-crown')}</span><div><h2>${esc(c.who)}${lockTag(juaraLocked(c.id))}</h2><p>${esc(c.years)}. ${esc(c.country)}.</p></div></div>
      <p class="jr-game"><b>${esc(c.title)}</b><span>${esc(c.white)} lawan ${esc(c.black)}, ${esc(c.event)}, ${c.result}</span></p>
      <p class="jr-lesson">${esc(c.lesson)}</p>
      <div class="row"><a class="btn primary" href="#juara-${c.id}">${icon('eye')}Tengok game</a><a class="btn" href="#juara-${c.id}-teka">${icon('f-play')}Teka move</a>${r[c.id] != null ? `<span class="jr-best">Teka terbaik ${r[c.id]}%</span>` : ''}</div>
    </article>`).join('');
    return `<section class="page champs">
      <header class="page-head"><h1>Belajar dari juara</h1><p>Game paling terkenal dari juara dunia, move demi move dalam Bahasa Melayu. Tengok dulu, lepas tu cuba teka setiap move juara. Itu cara lama pemain kuat belajar.</p></header>
      <div class="jr-list">${cards}</div>
      <p class="hint">Kisah semua juara dunia ada dalam buku <a href="#buku">Jom Main Catur!</a></p>
    </section>`;
  },
};

export default {
  id: 'champ', tab: 'juara', board: true,
  match: (h) => { const m = /^juara-([a-z]+)(-teka)?$/.exec(h); return m && champById[m[1]] ? h.slice(6) : null; },
  enter(p) {
    B.mover = onMove;
    const teka = p.endsWith('-teka'), id = teka ? p.slice(0, -5) : p;
    if (!V.c || V.c.id !== id || (V.mode === 'teka') !== teka) load(id, teka ? 'teka' : 'lihat');
  },
  leave() { stopAuto(); },
  render() {
    const c = V.c, k = V.k;
    const last = k ? [V.ucis[k - 1].slice(0, 2), V.ucis[k - 1].slice(2, 4)] : null;
    const myTurn = V.mode === 'teka' && !V.done && !V.wrong && k < V.sans.length && champMove(k);
    const shapes = V.wrong ? [{ orig: V.ucis[k].slice(0, 2), dest: V.ucis[k].slice(2, 4), brush: 'green' }] : [];
    showBoard(V.fens[k], { orient: c.side, last, movable: myTurn, shapes });
    const head = `<a class="back" href="#juara">${icon('back')}<span>Belajar dari juara</span></a>
      <div class="t-title"><h1>${esc(c.title)}</h1><p class="meta"><span>${esc(c.white)} lawan ${esc(c.black)}</span><span>${esc(c.event)}</span><span>${c.result}</span></p></div>
      <div class="seg jr-mode"><a href="#juara-${c.id}" aria-pressed="${V.mode === 'lihat'}">${icon('eye')}Tengok</a><a href="#juara-${c.id}-teka" aria-pressed="${V.mode === 'teka'}">${icon('f-play')}Teka move</a></div>`;
    let side = '';
    if (V.mode === 'teka') {
      side += `<p class="jr-score">${icon('f-star')}<b>${V.score}</b> betul dari ${V.total}</p>`;
      if (V.done) {
        const pct = V.done.total ? Math.round((V.done.score / V.done.total) * 100) : 0;
        side += say(pct >= 50 ? 'ok' : '', `Kau teka ${pct}% move ${esc(c.who)}`, [pct >= 60 ? 'Hebat, kau berfikir macam juara!' : pct >= 30 ? 'Bagus. Ulang game ni lepas tengok nota, mesti naik.' : 'Move juara memang susah diteka. Tengok game dengan nota dulu, lepas tu cuba lagi.']);
        side += `<div class="eg-done">${starRow(pct >= 70 ? 3 : pct >= 50 ? 2 : pct >= 30 ? 1 : 0, true)}<div class="row"><button class="btn cta" data-act="jagain">${icon('redo')}Teka lagi</button><a class="btn" href="#juara-${c.id}">Tengok dengan nota</a></div></div>`;
      } else if (V.wrong) {
        side += say('no', `${esc(c.who)} main ${esc(V.sans[k])}`, [`Kau teka ${esc(V.wrong.mine)}. Anak panah hijau tunjuk move juara.`, c.notes[noteKey(k + 1)] ? esc(c.notes[noteKey(k + 1)]) : '']);
        side += `<div class="row"><button class="btn cta" data-act="jnext">Teruskan${icon('next')}</button></div>`;
      } else {
        side += moveCard();
        if (myTurn) side += `<p class="hint">Giliran ${esc(c.who)}. Apa yang dia main? Gerak piece di papan.</p>`;
      }
    } else side += moveCard();
    const items = V.sans.map((san, i) => ({ san, color: i % 2 ? 'b' : 'w', num: Math.floor(i / 2) + 1 }));
    side += movesGrid(items, k, V.mode === 'lihat');
    const n = V.sans.length;
    const bar = V.mode === 'teka'
      ? `<button class="btn" data-act="jagain">${icon('redo')}Mula semula</button>${V.wrong ? `<button class="btn grow primary" data-act="jnext">Teruskan${icon('next')}</button>` : ''}<button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`
      : `<div class="steps">
          <button class="btn icon" data-act="jk" data-n="0" aria-label="Mula" ${k ? '' : 'disabled'}>${icon('first')}</button>
          <button class="btn icon" data-act="jk" data-n="${k - 1}" aria-label="Undur" ${k ? '' : 'disabled'}>${icon('prev')}</button>
          <span class="count">${k}/${n}</span>
          <button class="btn icon primary" data-act="jk" data-n="${k + 1}" aria-label="Depan" ${k < n ? '' : 'disabled'}>${icon('next')}</button>
          <button class="btn icon" data-act="jk" data-n="${n}" aria-label="Akhir" ${k < n ? '' : 'disabled'}>${icon('last')}</button></div>
        <button class="btn" data-act="jauto">${V.auto ? icon('pause') + 'Henti' : icon('play') + 'Main'}</button>
        <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head, side, bar, title: c.who, back: '#juara' };
  },
  actions: {
    jk: (t) => go(+t.dataset.n),
    ply: (t) => { if (V.mode === 'lihat') go(+t.dataset.n); },
    jauto: () => {
      if (V.auto) { stopAuto(); render(); return; }
      if (V.k >= V.sans.length) V.k = 0;
      V.auto = setInterval(() => { if (!V.c || V.k >= V.sans.length || !(S.page && S.page.id === 'champ')) { stopAuto(); render(); return; } V.k++; sfx('move'); render(); }, 2200);
      render();
    },
    jnext: () => tekaNext(),
    jagain: () => { load(V.c.id, V.mode); render(); },
  },
  onKey(e) {
    if (V.mode !== 'lihat') return;
    if (e.key === 'ArrowRight') { go(V.k + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(V.k - 1); e.preventDefault(); }
  },
  get debug() { return { V, onMove, tekaNext, load, go }; },
};
