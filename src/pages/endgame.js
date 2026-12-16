// Endgame: course 5 level (#endgame) dan skrin satu posisi (#e-<id>).
// Setiap posisi: tengok contoh dulu (line Stockfish penuh), lepas tu lawan engine. Bintang ikut berapa move
// kau guna berbanding contoh (`par`), tolak satu bintang untuk setiap Hint atau Undo.
// Data dalam src/lessons.js (ENDGAMES, EG_LEVELS), dijana dan disemak oleh tools/endgames.py.
import { Chess } from 'chess.js';
import { esc, sideName, uciMove } from '../core/util.js';
import { ENDGAMES, EG, EG_LEVELS } from '../core/data.js';
import { store, save, bump } from '../core/store.js';
import { act } from '../core/reward.js';
import { B, showBoard, promoFor } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { T, newTick, render, navigate } from '../core/app.js';
import { engineSearch } from '../core/engine.js';
import { FREE, isPro, lockTag } from '../core/pro.js';
import { icon, mini, say, movesGrid, starRow, meter } from '../core/ui.js';

let G = null;
const goalText = (eg) => (eg.goal === 'win' ? 'Menang sebagai ' : 'Tahan seri sebagai ') + sideName(eg.hero);
const inLv = (n) => ENDGAMES.filter((e) => e.lv === n);
const passed = (e) => !!store.eg[e.id];
const starsOf = (e) => (store.egs && store.egs[e.id]) || (passed(e) ? 1 : 0);
// Level terbuka bila separuh posisi level sebelum dah lulus.
export const egOpen = (n) => n === 1 || (egOpen(n - 1) && inLv(n - 1).filter(passed).length >= Math.ceil(inLv(n - 1).length / 2));
export const nextEndgame = () => (ENDGAMES.find((e) => egOpen(e.lv) && !passed(e)) || EG[store.lastEg] || ENDGAMES[0]).id;
const lone = (game, color) => !game.board().some((row) => row.some((sq) => sq && sq.color === color && sq.type !== 'k'));
const opp = (c) => (c === 'w' ? 'b' : 'w');

// ───────── contoh (demo) ─────────
function demoGame(k) {
  const g = new Chess(G.eg.fen);
  for (const u of G.demo.slice(0, k)) { try { uciMove(g, u); } catch (e) { break; } }
  return g;
}
let demoTimer = null;
function demoStop() { clearInterval(demoTimer); demoTimer = null; }
function demoPlay() {
  demoStop();
  if (G.k >= G.demo.length) G.k = 0;
  demoTimer = setInterval(() => {
    if (!G || G.mode !== 'demo' || G.k >= G.demo.length) { demoStop(); if (G) render(); return; }
    G.k++; render();
  }, 1100);
  render();
}

// ───────── lawan engine ─────────
function startEnd(id, mode) {
  newTick(); demoStop();
  const eg = EG[id] || ENDGAMES[0];
  store.lastEg = eg.id; save();
  G = { eg, mode: mode || (passed(eg) ? 'play' : 'demo'), demo: (eg.demo || '').split(' ').filter(Boolean), k: 0,
    game: new Chess(eg.fen), busy: false, status: '', kind: '', head: '', text: '', shapes: [], moves: 0, counted: false,
    hints: 0, undos: 0, stars: 0, startLone: lone(new Chess(eg.fen), opp(eg.hero)) };
  endSay();
  if (G.mode === 'play' && G.game.turn() !== eg.hero) endOpp(false);
}
function endSay() {
  const eg = G.eg;
  G.kind = ''; G.status = '';
  G.head = eg.goal === 'win' ? `Menangkan posisi ni sebagai ${sideName(eg.hero)}` : `Tahan seri sebagai ${sideName(eg.hero)}`;
  G.text = eg.goal === 'win'
    ? (eg.promote ? 'Bawa pawn sampai promote dengan selamat.' : !G.startLone ? 'Menang material sampai king dia tinggal seorang, atau terus mate.' : 'Mate king dia. Awas stalemate.')
    : `Bertahan ${eg.hold} move tanpa kalah.`;
}
function starsNow() {
  const eg = G.eg, par = eg.par || 0;
  let s = 3;
  if (eg.goal === 'win' && par) s = G.moves <= par + Math.max(2, Math.ceil(par * 0.25)) ? 3 : G.moves <= par * 2 + 3 ? 2 : 1;
  return Math.max(1, s - G.hints - G.undos);
}
function endWin(text) {
  G.status = 'win'; G.kind = 'ok'; G.head = 'Lulus'; G.text = text; G.busy = false; sfx('win');
  if (!G.counted) {
    G.counted = true; G.stars = starsNow();
    store.eg[G.eg.id] = (store.eg[G.eg.id] || 0) + 1;
    store.egs = store.egs || {};
    store.egs[G.eg.id] = Math.max(store.egs[G.eg.id] || 0, G.stars);
    bump('end');
    act({ kind: 'end', first: store.eg[G.eg.id] === 1 });
  }
  render();
}
function endFail(head, text) { sfx('lose'); G.status = 'fail'; G.kind = 'no'; G.head = head; G.text = text; G.busy = false; render(); }
function endTerminal() {
  const g = G.game, eg = G.eg;
  if (g.isCheckmate()) {
    if (g.turn() !== eg.hero) endWin(`Mate dalam ${G.moves} move.`); else endFail('Kau kena mate', 'Tekan Undo atau Mula semula.');
    return true;
  }
  if (g.isStalemate() || g.isDraw()) {
    if (eg.goal === 'draw') endWin('Seri. Itu yang kau nak.');
    else endFail(g.isStalemate() ? 'Stalemate' : 'Seri', 'King dia takde move tapi bukan check, atau material dah tak cukup. Undo dan cuba lain.');
    return true;
  }
  return false;
}
async function endOpp(judge) {
  const t = T.n;
  const eg = G.eg;
  G.busy = true; render();
  const r = await engineSearch(G.game.fen(), { depth: 14, ms: 500 });
  if (t !== T.n) return;
  if (!r || !r.best || r.best.length < 4) { G.busy = false; render(); return; }
  if (judge && r.score != null) {
    if (eg.goal === 'win') {
      const mine = -r.score;
      const hasQ = G.game.board().some((row) => row.some((sq) => sq && sq.type === 'q' && sq.color === eg.hero));
      if (eg.promote && hasQ && mine >= 600) return endWin('Pawn dah promote dengan selamat. Selebihnya sama macam queen lawan king.');
      if (!G.startLone && lone(G.game, opp(eg.hero)) && mine >= 600) return endWin('King dia dah tinggal seorang. Selebihnya checkmate biasa.');
      if (mine < (eg.minEval || 300)) { G.status = 'slip'; G.kind = 'no'; G.head = 'Kemenangan terlepas'; G.text = 'Move tadi bagi dia jalan untuk seri. Undo dan cuba lain.'; }
      else if (G.status === 'slip') endSay();
    } else {
      if (r.score > (eg.loseEval || 350)) { G.status = 'slip'; G.kind = 'no'; G.head = 'Posisi dah kalah'; G.text = 'Move tadi lepaskan seri. Undo dan cuba lain.'; }
      else if (G.moves >= eg.hold) return endWin(`Kau tahan ${G.moves} move dan posisi masih seri.`);
    }
  }
  try { uciMove(G.game, r.best); } catch (e) { G.busy = false; render(); return; }
  G.busy = false;
  if (!endTerminal()) render();
}
async function onMove(orig, dest) {
  if (G.mode !== 'play') { render(); return; }
  const promo = await promoFor(G.game.fen(), orig, dest);
  endUser(orig, dest, promo);
}
function endUser(orig, dest, promo) {
  if (G.busy || G.status === 'win' || G.status === 'fail') { render(); return; }
  try { G.game.move({ from: orig, to: dest, promotion: promo }); } catch (e) { render(); return; }
  newTick();
  G.moves++; G.shapes = [];
  if (!endTerminal()) endOpp(true);
}
function endUndo() {
  if (!G.game.history().length || G.status === 'win') return;
  newTick();
  G.game.undo();
  if (G.game.turn() !== G.eg.hero && G.game.history().length) G.game.undo();
  G.moves = Math.max(0, G.moves - 1); G.busy = false; G.shapes = []; G.undos++;
  endSay();
  if (G.game.turn() !== G.eg.hero) endOpp(false); else render();
}
async function endHint() {
  if (G.busy || G.status === 'win' || G.status === 'fail') return;
  const t = T.n;
  const r = await engineSearch(G.game.fen(), { depth: 18, ms: 900 });
  if (t !== T.n || !r || !r.best) return;
  G.hints++;
  G.shapes = [{ orig: r.best.slice(0, 2), dest: r.best.slice(2, 4), brush: 'blue' }];
  render();
}

// ───────── #endgame: course ─────────
export const endgameList = {
  id: 'endgames', tab: 'end', board: false,
  match: (h) => (h === 'endgame' ? '' : null),
  render() {
    const total = ENDGAMES.length, done = ENDGAMES.filter(passed).length;
    const stars = ENDGAMES.reduce((a, e) => a + starsOf(e), 0);
    const nx = EG[nextEndgame()];
    const levels = EG_LEVELS.map((l) => {
      const list = inLv(l.n), open = egOpen(l.n), p = list.filter(passed).length;
      const cur = open && nx && nx.lv === l.n;
      const state = !open ? 'locked' : p === list.length ? 'done' : cur ? 'now' : p ? 'half' : '';
      const rows = list.map((e) => `<a class="eg-row" href="#e-${e.id}">${mini(e.fen, e.hero)}<span class="eg-txt"><b>${esc(e.name)}</b><small>${goalText(e)}</small></span>${starRow(starsOf(e))}</a>`).join('');
      return `<li><details class="lv ${state}" ${cur ? 'open' : ''}>
        <summary><span class="lv-n">${p === list.length ? icon('tick') : !open ? icon('lock') : l.n}</span>
          <span class="lv-t"><b>${l.name}${lockTag(l.n > FREE.eg && !isPro())}</b><small>${esc(l.desc)} <i>${p}/${list.length} lulus</i></small></span></summary>
        <div class="lv-body">${open ? `<div class="eg-list">${rows}</div>` : `<p class="lv-lock">${icon('lock')}Lulus separuh dari level ${l.n - 1} untuk buka.</p>`}</div></details></li>`;
    }).join('');
    return `<section class="page course egc">
      <header class="page-head"><h1>Endgame</h1><p>Bila dah menang material, kau kena tahu cara habiskan. Setiap posisi ada contoh dulu, lepas tu lawan engine paling kuat.</p></header>
      <div class="course-prog eg-prog">${meter(done, total)}<span>${icon('f-star')}<b>${stars}</b>/${total * 3} bintang, ${done}/${total} lulus</span></div>
      ${nx ? `<div class="row course-cta"><a class="btn cta" href="#e-${nx.id}">${icon('f-play')}Teruskan: ${esc(nx.name)}</a></div>` : ''}
      <ol class="levels">${levels}</ol>
    </section>`;
  },
};

// ───────── #e-<id>: contoh dan latihan ─────────
export default {
  id: 'endgame', tab: 'end', board: true,
  match: (h) => (h.startsWith('e-') && EG[h.slice(2)] ? h.slice(2) : null),
  enter(id) { B.mover = onMove; startEnd(id); },
  leave() { demoStop(); },
  render() {
    const eg = G.eg;
    const st = starsOf(eg);
    const head = `<a class="back" href="#endgame">${icon('back')}<span>Endgame, level ${eg.lv}</span></a>
      <div class="t-title"><h1>${esc(eg.name)}</h1><p class="meta"><span class="tag side-${eg.hero}">Kau ${sideName(eg.hero)}</span><span>${goalText(eg)}</span>${st ? starRow(st) : '<span>Belum lulus</span>'}</p></div>
      <div class="seg eg-mode"><button data-act="emode" data-m="demo" aria-pressed="${G.mode === 'demo'}">${icon('eye')}Tengok contoh</button><button data-act="emode" data-m="play" aria-pressed="${G.mode === 'play'}">${icon('f-play')}Cuba sendiri</button></div>`;
    const tips = `<h3 class="sub">Cara dia</h3><ul class="tips">${eg.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    const i = ENDGAMES.indexOf(eg), nx = ENDGAMES[(i + 1) % ENDGAMES.length];
    const next = `<p class="out"><a href="#e-${nx.id}">Seterusnya: ${esc(nx.name)}</a></p>`;

    if (G.mode === 'demo') {
      const g = demoGame(G.k), hv = g.history({ verbose: true }), last = hv[hv.length - 1];
      showBoard(g.fen(), { orient: eg.hero, last: last ? [last.from, last.to] : null, movable: false });
      const n = G.demo.length;
      const items = (() => { const c = new Chess(eg.fen); return G.demo.map((u) => { const num = c.moveNumber(); const m = uciMove(c, u); return { san: m.san, color: m.color, num }; }); })();
      let side = say('', G.k >= n ? 'Contoh habis' : 'Tengok contoh dulu', [G.k >= n ? `Itu cara terbaik: ${eg.par} move ${eg.goal === 'win' ? 'untuk menang' : 'bertahan'}. Sekarang giliran kau.` : 'Tekan Main untuk tengok semua move, atau gerak satu-satu. Perhatikan cara king dan piece kerja sama.']);
      side += `<div class="row"><button class="btn cta" data-act="emode" data-m="play">${icon('f-play')}Cuba sendiri</button></div>`;
      side += tips + movesGrid(items, G.k, true) + next;
      const bar = `<div class="steps">
        <button class="btn icon" data-act="ek" data-n="0" aria-label="Mula" ${G.k ? '' : 'disabled'}>${icon('first')}</button>
        <button class="btn icon" data-act="ek" data-n="${G.k - 1}" aria-label="Undur" ${G.k ? '' : 'disabled'}>${icon('prev')}</button>
        <span class="count">${G.k}/${n}</span>
        <button class="btn icon primary" data-act="ek" data-n="${G.k + 1}" aria-label="Depan" ${G.k < n ? '' : 'disabled'}>${icon('next')}</button></div>
        <button class="btn" data-act="eauto">${demoTimer ? icon('pause') + 'Henti' : icon('play') + 'Main'}</button>
        <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
      return { head, side, bar, title: eg.name, back: '#endgame' };
    }

    const g = G.game;
    const hv = g.history({ verbose: true });
    const last = hv.length ? hv[hv.length - 1] : null;
    const open = !G.busy && G.status !== 'win' && G.status !== 'fail' && g.turn() === eg.hero;
    showBoard(g.fen(), { orient: eg.hero, last: last ? [last.from, last.to] : null, movable: open, shapes: G.shapes });
    let side = say(G.kind, esc(G.head), [esc(G.text) + (G.busy ? ' Engine tengah fikir.' : '')]);
    if (G.status === 'win') {
      side += `<div class="eg-done">${starRow(G.stars, true)}<p>${G.moves} move${eg.goal === 'win' ? `, contoh guna ${eg.par}` : ''}.${G.hints + G.undos ? ` Hint dan Undo: ${G.hints + G.undos} (tolak bintang).` : ''}</p>
        <div class="row"><a class="btn cta" href="#e-${nx.id}">Seterusnya: ${esc(nx.name)}${icon('next')}</a><button class="btn" data-act="erestart">${icon('redo')}Ulang</button></div></div>`;
    } else {
      side += `<p class="hint">${eg.goal === 'win' ? `3 bintang: menang dalam ${eg.par + Math.max(2, Math.ceil(eg.par * 0.25))} move atau kurang` : '3 bintang: tahan seri'}, tanpa Hint atau Undo.${G.moves ? ` Sekarang: ${G.moves} move.` : ''}</p>`;
    }
    side += tips + (G.status === 'win' ? '' : next);
    const done = G.status === 'win' || G.status === 'fail';
    const bar = `<button class="btn ${done ? 'primary' : ''}" data-act="erestart">${icon('redo')}Mula semula</button>
      <button class="btn" data-act="eundo" ${hv.length && !G.busy && G.status !== 'win' ? '' : 'disabled'}>${icon('undo')}Undo</button>
      <button class="btn grow" data-act="ehint" ${open ? '' : 'disabled'}>${icon('bulb')}Hint</button>
      <button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head, side, bar, title: eg.name, back: '#endgame' };
  },
  actions: {
    erestart: () => { startEnd(G.eg.id, 'play'); render(); },
    eundo: () => endUndo(),
    ehint: () => endHint(),
    emode: (t) => { const m = t.dataset.m; if (m === G.mode) return; startEnd(G.eg.id, m); render(); },
    ek: (t) => { demoStop(); G.k = Math.max(0, Math.min(G.demo.length, +t.dataset.n)); render(); },
    ply: (t) => { if (G.mode !== 'demo') return; demoStop(); G.k = Math.max(0, Math.min(G.demo.length, +t.dataset.n)); render(); },
    eauto: () => { if (demoTimer) { demoStop(); render(); } else demoPlay(); },
  },
  onKey(e) {
    if (G.mode !== 'demo') return;
    if (e.key === 'ArrowRight') { demoStop(); G.k = Math.min(G.demo.length, G.k + 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { demoStop(); G.k = Math.max(0, G.k - 1); render(); e.preventDefault(); }
  },
  get debug() { return { G, endUser }; },
};
export const openEndgame = (id) => navigate('e-' + id);
