// Dua pemain dalam satu phone atau tablet (gilir-gilir). Takde engine masa main, supaya adil.
// Papan boleh pusing ikut giliran (sesuai bila duduk berhadapan). Game yang habis disimpan dalam Game aku,
// dan boleh di-review macam game lawan bot. `user` dalam game tu ialah warna pemilik profil.
import { Chess } from 'chess.js';
import { esc, sideName } from '../core/util.js';
import { store, save, profColor } from '../core/store.js';
import { B, showBoard, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, newTick, render, navigate } from '../core/app.js';
import { icon, movesGrid, say, gtabs } from '../core/ui.js';
import { addGame } from '../core/games.js';
import { playerName, initial } from '../core/profile.js';
import { TC } from './play.js';

const D = { game: new Chess(), over: '', how: '', result: '', saved: null, clock: null, draw: null };
let tick = null;
const cfg = () => store.duo || (store.duo = { me: 'w', opp: 'Kawan', flip: true, tc: 'none' });
const me = () => cfg().me;
const meName = () => playerName() || 'Kau';
const oppName = () => (cfg().opp || '').trim() || 'Kawan';
const nameOf = (c) => (c === me() ? meName() : oppName());
const here = () => S.page && S.page.id === 'duo';

// ───────── jam ─────────
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function clockNew() {
  clearInterval(tick); tick = null;
  const tc = TC.find((x) => x[0] === cfg().tc);
  D.clock = tc && tc[2] ? { w: tc[2] * 1000, b: tc[2] * 1000, inc: tc[3] * 1000, t0: null, on: false } : null;
}
const clockLeft = (c) => { const C = D.clock; if (!C) return null; const run = C.on && C.t0 && D.game.turn() === c && !D.over; return C[c] - (run ? Date.now() - C.t0 : 0); };
function clockMoved(color) {
  const C = D.clock;
  if (!C || D.over) return;
  const now = Date.now();
  if (C.on && C.t0) C[color] -= now - C.t0;
  if (C.on) C[color] += C.inc;
  C.on = true; C.t0 = now;
  if (!tick) tick = setInterval(clockTick, 250);
}
function clockTick() {
  const C = D.clock;
  if (!C || D.over) { clearInterval(tick); tick = null; return; }
  for (const c of ['w', 'b']) { const el = document.getElementById('dclk-' + c); if (el) { const v = clockLeft(c); el.textContent = fmt(v); el.classList.toggle('low', v < 20000); } }
  const side = D.game.turn();
  if (clockLeft(side) <= 0) { C[side] = 0; finish(side === 'w' ? '0-1' : '1-0', 'masa habis', `Masa ${nameOf(side)} habis. ${nameOf(side === 'w' ? 'b' : 'w')} menang!`); }
}
function clockPause() { const C = D.clock; if (C && C.on && C.t0) { C[D.game.turn()] -= Date.now() - C.t0; C.t0 = null; } }
function clockResume() { const C = D.clock; if (C && C.on && !C.t0 && !D.over) { C.t0 = Date.now(); if (!tick) tick = setInterval(clockTick, 250); } }

// ───────── game ─────────
function newGame() {
  newTick();
  D.game = new Chess(); D.over = ''; D.how = ''; D.result = ''; D.saved = null; D.draw = null;
  B.flip = false;
  clockNew();
  render();
}
function finish(result, how, text) {
  if (D.over) return;
  D.result = result; D.how = how; D.over = text; D.draw = null;
  clearInterval(tick); tick = null;
  sfx(result === '1/2-1/2' ? 'draw' : 'win');
  if (D.game.history().length >= 2) {
    const tc = TC.find((x) => x[0] === cfg().tc) || TC[0];
    const g = { id: 'd' + Date.now().toString(36), src: 'duo', date: Date.now(), white: nameOf('w'), black: nameOf('b'), wr: null, br: null, user: me(), result, how, tc: tc[2] ? tc[1] : '', moves: D.game.history().join(' ') };
    addGame(g);
    D.saved = g.id;
  }
  render();
}
function checkEnd() {
  const g = D.game;
  if (g.isCheckmate()) { const w = g.turn() === 'w' ? 'b' : 'w'; finish(w === 'w' ? '1-0' : '0-1', 'checkmate', `Checkmate! ${nameOf(w)} menang.`); }
  else if (g.isStalemate()) finish('1/2-1/2', 'stalemate', 'Stalemate. Seri: pihak yang jalan takde move sah, tapi king dia tak kena check.');
  else if (g.isInsufficientMaterial()) finish('1/2-1/2', 'piece tak cukup', 'Seri. Piece yang tinggal tak cukup untuk checkmate.');
  else if (g.isThreefoldRepetition()) finish('1/2-1/2', 'ulang 3 kali', 'Seri. Posisi sama berulang 3 kali.');
  else if (g.isDraw()) finish('1/2-1/2', '50 move', 'Seri. 50 move tanpa makan atau gerak pawn.');
}
async function onMove(orig, dest) {
  if (D.over) { render(); return; }
  const promo = await promoFor(D.game.fen(), orig, dest);
  let mv;
  try { mv = D.game.move({ from: orig, to: dest, promotion: promo }); } catch (e) { render(); return; }
  newTick();
  D.draw = null;
  clockMoved(mv.color);
  checkEnd();
  if (!D.over) render();
}
function undo() {
  if (D.over || D.clock || !D.game.history().length) return;
  newTick();
  D.game.undo(); D.draw = null;
  render();
}

// ───────── paparan ─────────
const orient = () => (cfg().flip && !D.over ? D.game.turn() : me());
function strip(c) {
  const clk = D.clock ? `<span class="clock ${D.game.turn() === c && D.clock.on && !D.over ? 'run' : ''}" id="dclk-${c}">${fmt(clockLeft(c))}</span>` : '';
  const turn = !D.over && D.game.turn() === c ? 'turn' : '';
  const av = c === me() ? `<span class="avatar" style="background:${profColor()}">${esc(initial())}</span>` : `<span class="avatar duo-av">${esc(oppName().slice(0, 1).toUpperCase())}</span>`;
  return `<div class="player ${turn}" data-c="${c}">${av}<span class="pl-txt"><b>${esc(nameOf(c))}</b><small>${sideName(c)}${turn ? ', giliran dia' : ''}</small></span>${clk}</div>`;
}
function setup() {
  const c = cfg();
  return `<details class="settings" ${D.game.history().length ? '' : 'open'}><summary>${icon('gear')}Tetapan 2 pemain<span>${esc(meName())} ${sideName(me())}, ${esc(oppName())} ${sideName(me() === 'w' ? 'b' : 'w')}</span></summary>
    <div class="field"><span>${esc(meName())} main</span><div class="seg"><button data-act="dme" data-c="w" aria-pressed="${me() === 'w'}">Putih</button><button data-act="dme" data-c="b" aria-pressed="${me() === 'b'}">Hitam</button></div></div>
    <label class="field"><span>Nama lawan</span><input id="duo-opp" type="text" maxlength="20" autocomplete="off" data-act="dopp" value="${esc(c.opp || '')}" placeholder="Kawan"></label>
    <div class="field"><span>Jam</span><div class="seg seg4">${TC.map(([k, n]) => `<button data-act="dtc" data-v="${k}" aria-pressed="${(c.tc || 'none') === k}">${n}</button>`).join('')}</div>
      <small class="hint">Dengan jam: takde undo. Masa habis, kalah.</small></div>
    <label class="check"><input type="checkbox" data-act="dflip" ${c.flip ? 'checked' : ''}><span>Pusing papan ikut giliran (sesuai bila duduk berhadapan).</span></label>
  </details>`;
}
function side() {
  const h = D.game.history();
  let out = '';
  if (D.over) {
    out += say(D.result === '1/2-1/2' ? '' : 'ok', esc(D.over), [D.saved ? 'Game ni dah disimpan dalam Game aku. Tekan Review: Masta analisis setiap move dan tunjuk silap dua-dua pihak.' : 'Game terlalu pendek, tak disimpan.']);
    out += `<div class="row">${D.saved ? `<button class="btn cta" data-act="dreview">${icon('eye')}Review game ni</button>` : ''}<button class="btn" data-act="dagain">${icon('redo')}Main lagi, tukar warna</button></div>`;
  } else if (D.draw) {
    const other = D.draw === 'w' ? 'b' : 'w';
    out += say('', `${esc(nameOf(D.draw))} ajak seri`, [`${esc(nameOf(other))}, setuju?`]);
    out += `<div class="row"><button class="btn primary" data-act="dyes">Setuju, seri</button><button class="btn" data-act="dno">Tak, teruskan</button></div>`;
  } else {
    const t = D.game.turn();
    out += say('', `Giliran ${esc(nameOf(t))}`, [`${sideName(t)} jalan.${D.game.inCheck() ? ' King kena check!' : ''}${!h.length ? ' Jam mula lepas move pertama.' : ''}`]);
  }
  out += movesGrid(D.game.history({ verbose: true }).map((m, i) => ({ san: m.san, color: m.color, num: Math.floor(i / 2) + 1 })), 0, false);
  if (!D.over) out += setup();
  return out;
}

export default {
  id: 'duo', tab: 'play', board: true,
  match: (h) => (h === 'duo' ? '' : null),
  enter() {
    B.mover = onMove;
    if (D.over || !D.game.history().length) { if (!D.game.history().length) clockNew(); }
    clockResume();
  },
  leave() { clockPause(); B.flip = false; },
  render() {
    const g = D.game, hv = g.history({ verbose: true }), last = hv[hv.length - 1];
    const o = orient();
    showBoard(g.fen(), { orient: o, last: last ? [last.from, last.to] : null, movable: !D.over && !D.draw });
    const shown = B.flip ? (o === 'w' ? 'b' : 'w') : o;
    const top = strip(shown === 'w' ? 'b' : 'w'), foot = strip(shown);
    const mid = hv.length && !D.over;
    const n = hv.length;
    const bar = D.over
      ? `<button class="btn" data-act="dagain">${icon('redo')}Lagi</button><button class="btn grow primary" data-act="dreview" ${D.saved ? '' : 'disabled'}>${icon('eye')}Review</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`
      : `<button class="btn" data-act="dnew">${icon('plus')}Baru</button>
        ${D.clock ? '' : `<button class="btn" data-act="dundo" ${n ? '' : 'disabled'}>${icon('undo')}Undo</button>`}
        <button class="btn" data-act="ddraw" ${n >= 2 && !D.draw ? '' : 'disabled'}><span class="half-ic" aria-hidden="true">½</span>Seri?</button>
        <button class="btn grow" data-act="dresign" ${n ? '' : 'disabled'}>${icon('flag')}Menyerah</button>
        <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head: mid ? '' : gtabs('duo'), top, foot, side: side(), bar, title: '2 pemain', sub: `${nameOf('w')} vs ${nameOf('b')}`, back: '#main' };
  },
  actions: {
    dnew: () => newGame(),
    dagain: () => { cfg().me = me() === 'w' ? 'b' : 'w'; save(); newGame(); },
    dundo: () => undo(),
    dme: (t) => { cfg().me = t.dataset.c; save(); if (!D.game.history().length) newGame(); else render(); },
    dtc: (t) => { cfg().tc = t.dataset.v; save(); newGame(); },
    ddraw: () => { if (D.over) return; D.draw = D.game.turn(); render(); },
    dyes: () => finish('1/2-1/2', 'setuju seri', 'Seri. Dua-dua setuju.'),
    dno: () => { D.draw = null; render(); },
    dresign: () => { if (D.over) return; const c = D.game.turn(); finish(c === 'w' ? '0-1' : '1-0', 'menyerah', `${nameOf(c)} menyerah. ${nameOf(c === 'w' ? 'b' : 'w')} menang.`); },
    dreview: () => { if (D.saved) navigate('g-' + D.saved); },
  },
  onInput(t) {
    const a = t.dataset.act;
    if (a === 'dflip') { cfg().flip = t.checked; save(); B.flip = false; render(); }
    else if (a === 'dopp') {
      // Kemas kini nama terus tanpa render semula (render akan buang fokus dari kotak nama).
      cfg().opp = t.value.slice(0, 20); save();
      const sm = document.querySelector('.settings > summary > span');
      if (sm) sm.textContent = `${meName()} ${sideName(me())}, ${oppName()} ${sideName(me() === 'w' ? 'b' : 'w')}`;
      const opp = me() === 'w' ? 'b' : 'w';
      for (const el of document.querySelectorAll(`.player[data-c="${opp}"] .pl-txt b`)) el.textContent = oppName();
    }
  },
  get debug() { return { D, onMove, newGame, finish }; },
};
