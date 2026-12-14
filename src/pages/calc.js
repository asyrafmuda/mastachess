// Latihan "Kira dalam kepala" (#kira): selesaikan puzzle tanpa papan bergerak.
// Papan kekal pada posisi awal. Kau tekan petak asal, lepas tu petak tuju, untuk setiap move. Move lawan ditulis,
// tak dimainkan, jadi kau kena bayangkan posisi baru dalam kepala. Ini latihan kira (calculation) dan bayang (visualisation).
// 4 level, 10 puzzle satu pusingan. Data: puzzle Lichess dalam src/puzzles.js (dimuat bila perlu).
import { Chess } from 'chess.js';
import { esc, pick, sideName, uciMove, sleep } from '../core/util.js';
import { PZD, loadPZ } from '../core/pz.js';
import { store, save } from '../core/store.js';
import { B, showBoard } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { S, T, newTick, render } from '../core/app.js';
import { icon, say, starRow } from '../core/ui.js';
import { ptabs } from './puzzle.js';
import { kiraLocked, lockTag } from '../core/pro.js';

// hide: move lawan yang pertama tak ditunjuk di papan. plies: panjang line puzzle (move lawan + move kau + ...).
export const KLV = [
  { n: 1, name: 'Bayang 1 move', desc: 'Lawan dah jalan, tapi papan belum tunjuk. Bayangkan, lepas tu cari move terbaik.', hide: true, plies: 2, r: [600, 1300] },
  { n: 2, name: 'Kira 2 move', desc: 'Cari dua move kau. Papan tak bergerak lepas move pertama.', hide: false, plies: 4, r: [700, 1300] },
  { n: 3, name: 'Bayang + kira 2', desc: 'Move lawan tak ditunjuk, dan papan tak bergerak. Dua move kau.', hide: true, plies: 4, r: [800, 1400] },
  { n: 4, name: 'Kira 3 move', desc: 'Tiga move kau dalam kepala. Untuk yang dah biasa.', hide: false, plies: 6, r: [900, 1600] },
];
const N = 10;
const NAMA = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const C = { lv: 1, list: [], k: 0, ok: [], p: null, g: null, i: 0, sel: null, said: [], peeks: 0, wrong: false, done: false, show: null, end: null, msg: '' };
const st = () => store.calc || (store.calc = { best: {}, rounds: 0 });
export const calcOpen = (n) => n === 1 || (st().best[n - 1] || 0) >= 6;

function newRound(lv) {
  const L = KLV[lv - 1];
  C.lv = lv;
  const pool = PZD.list.filter((p) => p.moves.length === L.plies && p.rating >= L.r[0] && p.rating <= L.r[1]);
  const seen = new Set();
  C.list = [];
  while (C.list.length < N && seen.size < pool.length) { const p = pick(pool); if (!seen.has(p.id)) { seen.add(p.id); C.list.push(p); } }
  C.k = 0; C.ok = []; C.end = null;
  startOne();
}
function startOne() {
  newTick();
  const L = KLV[C.lv - 1], p = C.list[C.k];
  C.p = p; C.g = new Chess(p.fen); C.i = 0; C.sel = null; C.said = []; C.peeks = 0; C.wrong = false; C.done = false; C.show = null; C.msg = '';
  // Move pertama dalam data puzzle ialah move lawan.
  const m = uciMove(C.g, p.moves[0]); C.i = 1;
  C.board = L.hide ? p.fen : C.g.fen();
  C.lastShown = L.hide ? null : [m.from, m.to];
  if (L.hide) C.said.push({ who: 'lawan', san: m.san });
  render();
}
const hero = () => (C.p ? new Chess(C.p.fen).turn() === 'w' ? 'b' : 'w' : 'w');

function tap(sq) {
  if (B.cg) B.cg.selectSquare(null);
  if (C.done || C.end || C.show) return;
  if (!C.sel) {
    const pc = C.g.get(sq);
    // Petak asal boleh kosong di papan (piece dah bergerak dalam kepala), tapi dalam posisi sebenar mesti ada piece kau.
    if (!pc || pc.color !== C.g.turn()) { C.msg = 'Dalam posisi yang kau bayangkan, takde piece kau di ' + sq + '.'; sfx('no'); render(); return; }
    C.sel = sq; C.msg = ''; sfx('move'); render(); return;
  }
  if (sq === C.sel) { C.sel = null; render(); return; }
  const from = C.sel; C.sel = null;
  const want = C.p.moves[C.i];
  let mv = null;
  const legal = C.g.moves({ verbose: true }).filter((m) => m.from === from && m.to === sq);
  if (!legal.length) {
    // Tukar pilihan kalau petak kedua pun piece sendiri.
    const pc = C.g.get(sq);
    if (pc && pc.color === C.g.turn()) { C.sel = sq; render(); return; }
    C.msg = 'Move tu tak sah dalam posisi yang kau bayangkan.'; sfx('no'); render(); return;
  }
  const promo = want && want.slice(0, 4) === from + sq ? want[4] : 'q';
  mv = C.g.move({ from, to: sq, promotion: legal[0].promotion ? promo || 'q' : undefined });
  const right = mv.from + mv.to + (mv.promotion || '') === want || C.g.isCheckmate();
  if (!right) {
    C.g.undo();
    C.wrong = true; sfx('no');
    C.msg = `${mv.san} bukan jawapan. Cuba lagi, atau tekan Tengok jawapan.`;
    render(); return;
  }
  sfx('ok');
  C.said.push({ who: 'kau', san: mv.san });
  C.i++;
  if (C.i >= C.p.moves.length || C.g.isCheckmate()) return finishOne(true);
  const r = uciMove(C.g, C.p.moves[C.i]); C.i++;
  C.said.push({ who: 'lawan', san: r.san });
  render();
}
function finishOne(ok) {
  C.done = true;
  C.ok.push(ok && !C.wrong && C.peeks === 0);
  replay();
}
// Lepas habis, main semula seluruh line di papan supaya kau nampak betul ke tak apa yang kau bayangkan.
async function replay() {
  const t = T.n;
  const g = new Chess(C.p.fen);
  const L = KLV[C.lv - 1];
  C.show = { fen: g.fen(), last: null };
  render();
  for (let i = 0; i < C.p.moves.length; i++) {
    await sleep(i === 0 && !L.hide ? 200 : 650);
    if (t !== T.n) return;
    let m;
    try { m = uciMove(g, C.p.moves[i]); } catch (e) { break; }
    C.show = { fen: g.fen(), last: [m.from, m.to] };
    sfx(m.captured ? 'capture' : 'move');
    render();
  }
}
function next() {
  if (C.k + 1 >= C.list.length) {
    const n = C.ok.filter(Boolean).length;
    const s = st(); s.rounds++; const best = n > (s.best[C.lv] || 0); s.best[C.lv] = Math.max(s.best[C.lv] || 0, n); save();
    C.end = { n, stars: n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0, best };
    sfx(n >= 7 ? 'win' : 'draw'); render(); return;
  }
  C.k++; startOne();
}
function giveUp() {
  if (C.done) return;
  // Tunjuk jawapan: isi semua move yang tinggal.
  while (C.i < C.p.moves.length) { const m = uciMove(C.g, C.p.moves[C.i]); C.said.push({ who: C.i % 2 ? 'kau' : 'lawan', san: m.san, ans: C.i % 2 === 1 }); C.i++; }
  C.wrong = true;
  finishOne(false);
}

function lineText() {
  if (!C.said.length) return '';
  const g = new Chess(C.p.fen);
  let num = g.moveNumber(), turn = g.turn(), out = '';
  for (const s of C.said) {
    out += `${turn === 'w' ? `<b>${num}.</b>` : out ? '' : `<b>${num}...</b>`} <span class="${s.who === 'kau' ? (s.ans ? 'calc-ans' : 'calc-me') : 'calc-opp'}">${esc(s.san)}</span> `;
    if (turn === 'b') num++;
    turn = turn === 'w' ? 'b' : 'w';
  }
  return `<p class="calc-line">${out}</p>`;
}

export default {
  id: 'calc', tab: 'puzzle', board: true,
  match: (h) => (h === 'kira' ? '' : h.startsWith('kira-') && KLV[+h.slice(5) - 1] ? +h.slice(5) : null),
  async enter(lv) {
    B.mover = null; B.onSelect = tap;
    if (!PZD.ready) { C.loading = true; render(); await loadPZ(); C.loading = false; }
    if (lv) { if (calcOpen(lv)) newRound(lv); else newRound(1); }
    else if (!C.list.length || C.end) newRound(KLV.slice().reverse().find((l) => calcOpen(l.n)).n);
    else render();
  },
  leave() { B.onSelect = null; },
  render() {
    const L = KLV[C.lv - 1];
    const lvSeg = `<div class="seg seg4 calc-lv" aria-label="Level">${KLV.map((l) => (calcOpen(l.n) ? `<a href="#kira-${l.n}" aria-pressed="${l.n === C.lv}">Level ${l.n}${lockTag(kiraLocked(l.n))}</a>` : `<span class="locked" title="Dapat 6 dari 10 di level ${l.n - 1} untuk buka">${icon('lock')}${l.n}</span>`)).join('')}</div>`;
    const head = `${ptabs('calc')}<div class="t-title"><h1>Kira dalam kepala</h1><p class="meta"><span>Level ${C.lv}: ${L.name}</span><span>Soalan ${Math.min(C.k + 1, N)} dari ${N}</span><span>${C.ok.filter(Boolean).length} betul</span></p></div>${lvSeg}
      <span class="stage-dots">${C.list.map((_, i) => `<i class="${i < C.ok.length ? (C.ok[i] ? 'ok' : 'bad') : i === C.k ? 'now' : ''}"></i>`).join('')}</span>`;
    if (C.loading || !C.p) { showBoard(new Chess().fen(), {}); return { head, side: say('', 'Sekejap', ['Masta tengah ambil puzzle.']), bar: '' }; }
    const me = hero();
    const custom = new Map();
    if (C.sel) custom.set(C.sel, 'scan-pick');
    if (C.show) showBoard(C.show.fen, { orient: me, last: C.show.last, movable: false });
    else if (C.peek) showBoard(C.g.fen(), { orient: me, movable: false, custom });
    else showBoard(C.board, { orient: me, last: C.lastShown, movable: false, custom });

    let side = '';
    if (C.end) {
      const e = C.end;
      side += say(e.n >= 7 ? 'ok' : '', `${e.n} dari ${N} betul`, [e.best ? 'Rekod baru untuk level ni!' : '', e.n >= 6 && C.lv < 4 ? `Level ${C.lv + 1} dah terbuka.` : e.n < 6 ? 'Dapat 6 atau lebih untuk buka level seterusnya.' : 'Kau dah boleh kira 3 move dalam kepala. Itu tahap pemain kelab.'].filter(Boolean));
      side += `<div class="eg-done">${starRow(e.stars, true)}<div class="row"><button class="btn cta" data-act="cnew">${icon('redo')}Pusingan baru</button>${C.lv < 4 && calcOpen(C.lv + 1) ? `<a class="btn" href="#kira-${C.lv + 1}">Level ${C.lv + 1}${icon('next')}</a>` : ''}</div></div>`;
    } else if (C.done) {
      const ok = C.ok[C.ok.length - 1];
      const gave = C.said.some((s) => s.ans);
      side += say(ok ? 'ok' : 'no', ok ? 'Betul, semua dalam kepala!' : gave ? 'Ini jawapannya' : 'Selesai, tapi tak dikira', [ok ? 'Papan sekarang main semula line tu. Sama tak dengan yang kau bayangkan?' : gave ? 'Papan main semula seluruh line. Ikut setiap move dan bandingkan dengan apa yang kau bayangkan.' : 'Kau sampai ke jawapan, tapi ada silap atau intip. Soalan ni tak dikira betul.']);
      side += lineText();
    } else {
      const myTurn = C.g.turn() === me;
      const lines = [];
      if (C.i === 1 && L.hide) lines.push(`Papan tunjuk posisi sebelum lawan jalan. Lawan baru main <b>${esc(C.said[0].san)}</b>. Bayangkan piece tu dah bergerak.`);
      else if (C.i === 1) lines.push(`Lawan baru main. Kau ${sideName(me)}: cari move terbaik.`);
      else lines.push('Papan tak bergerak. Teruskan dari posisi dalam kepala kau.');
      lines.push('Tekan petak piece kau, lepas tu petak tuju.');
      side += say('', myTurn ? `Giliran kau (${sideName(me)})` : '', lines);
      side += lineText();
      if (C.msg) side += `<p class="calc-msg">${esc(C.msg)}</p>`;
      if (C.sel) side += `<p class="hint">Dipilih: ${NAMA[C.g.get(C.sel).type]} ${C.sel}. Tekan petak tuju.</p>`;
    }
    side += `<details class="about"><summary>${icon('f-info')}Kenapa latihan ni penting</summary><div class="op-info"><p>Dalam game sebenar, kau tak boleh gerak piece untuk cuba dulu. Pemain kuat nampak 2 atau 3 move ke depan dalam kepala: apa aku main, apa dia balas, lepas tu apa.</p><p>Mula perlahan. Sebut setiap move dalam hati, dan bayangkan di mana setiap piece berdiri sekarang.</p></div></details>`;
    let bar;
    if (C.end) bar = `<button class="btn grow primary" data-act="cnew">${icon('redo')}Pusingan baru</button>`;
    else if (C.done) bar = `<button class="btn grow primary" data-act="cnext">${C.k + 1 >= N ? 'Tengok keputusan' : 'Seterusnya'}${icon('next')}</button><button class="btn" data-act="creplay">${icon('play')}Main semula</button>`;
    else bar = `<button class="btn" data-act="cpeek" ${C.i > 1 || L.hide ? '' : 'disabled'}>${icon('eye')}Intip</button><button class="btn" data-act="cgive">Tengok jawapan</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head, side, bar, title: 'Kira dalam kepala', back: '#puzzle' };
  },
  actions: {
    cnew: () => newRound(C.lv),
    cnext: () => next(),
    cgive: () => giveUp(),
    creplay: () => replay(),
    // Intip: tunjuk posisi sebenar sekejap. Soalan ni tak dikira betul lagi.
    cpeek: async () => { if (C.done) return; C.peeks++; C.peek = true; render(); const t = T.n; await sleep(1800); if (t === T.n && S.page && S.page.id === 'calc') { C.peek = false; render(); } else C.peek = false; },
  },
  get debug() { return { C, tap, giveUp, next }; },
};
