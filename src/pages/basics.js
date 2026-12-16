// Page pelajaran asas (#b-<id>): kenal papan, kumpul bintang dengan setiap piece, dan peraturan.
// Data pelajaran ada dalam src/basics.js. Page ni cuma main peringkat ikut jenis: tap, stars, goal.
import { Chess } from 'chess.js';
import { esc } from '../core/util.js';
import { store, save } from '../core/store.js';
import { act } from '../core/reward.js';
import { sfx } from '../core/sfx.js';
import { B, showBoard, shake, promoFor } from '../core/board.js';
import { T, newTick, render } from '../core/app.js';
import { icon, say, pieceIc } from '../core/ui.js';
import { BASICS, basicById, VALUE, goalWhy } from '../basics.js';
import { nextStep } from '../path.js';

const ROLE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const FILES = 'abcdefgh';
const xy = (sq) => [FILES.indexOf(sq[0]), +sq[1] - 1];
const sqOf = (x, y) => (x >= 0 && x < 8 && y >= 0 && y < 8 ? FILES[x] + (y + 1) : null);

let X = null;

// ── Kumpul bintang: gerak satu piece atas papan kosong ──
const RAYS = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
RAYS.Q = [...RAYS.R, ...RAYS.B];
const JUMPS = { N: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], K: [...RAYS.Q] };

function destsFor() {
  const { at, piece, foes, walls } = X.st;
  const [x, y] = xy(at);
  const out = [];
  const free = (sq) => !walls[sq] && !foes[sq];
  if (RAYS[piece]) {
    for (const [dx, dy] of RAYS[piece]) {
      for (let k = 1; ; k++) {
        const sq = sqOf(x + dx * k, y + dy * k);
        if (!sq || walls[sq]) break;
        out.push(sq);
        if (foes[sq]) break;
      }
    }
  } else if (JUMPS[piece]) {
    for (const [dx, dy] of JUMPS[piece]) { const sq = sqOf(x + dx, y + dy); if (sq && !walls[sq]) out.push(sq); }
  } else if (piece === 'P') {
    const one = sqOf(x, y + 1);
    if (one && free(one)) {
      out.push(one);
      const two = sqOf(x, y + 2);
      if (y === 1 && two && free(two)) out.push(two);
    }
    for (const dx of [-1, 1]) { const sq = sqOf(x + dx, y + 1); if (sq && foes[sq]) out.push(sq); }
  }
  return new Map([[at, out]]);
}
function piecesMap() {
  const { at, piece, stars, foes, walls } = X.st;
  const m = new Map();
  for (const s of stars) m.set(s, { role: 'star', color: 'black' });
  for (const [s, p] of Object.entries(foes)) m.set(s, { role: ROLE[p], color: 'black' });
  for (const [s, p] of Object.entries(walls)) m.set(s, { role: ROLE[p.toLowerCase()], color: p === p.toUpperCase() ? 'white' : 'black' });
  m.set(at, { role: ROLE[piece.toLowerCase()], color: 'white' });
  return m;
}
const left = () => X.st.stars.size + Object.keys(X.st.foes).length;

function starMove(orig, dest) {
  const st = X.st;
  st.at = dest; st.n++; X.last = [orig, dest]; X.shapes = [];
  const got = st.stars.has(dest) || !!st.foes[dest];
  sfx(st.foes[dest] ? 'capture' : 'move'); if (got) sfx('star');
  st.stars.delete(dest);
  delete st.foes[dest];
  if (!left()) return stageDone();
  X.msg = { kind: '', head: X.stage.text, text: `Tinggal ${left()} lagi.` };
  render();
}

// ── Tekan petak ──
function onSelect(key) {
  if (!X || X.stage.kind !== 'tap' || X.done) return;
  if (key === X.stage.sq) { X.last = [key]; stageDone(); return; }
  X.msg = X.stage.fen ? { kind: 'no', head: 'Belum betul', text: X.stage.text } : { kind: 'no', head: `Itu petak ${key}.`, text: `Cari ${X.stage.sq}: lajur ${X.stage.sq[0]}, baris ${X.stage.sq[1]}.` };
  X.shapes = [];
  shake(); render();
}

// ── Matlamat dengan posisi sebenar (semakan dalam src/basics.js) ──
const goalCheck = (g, m) => goalWhy(X.stage, X.fen, g, m);
function goodMove() {
  const g0 = new Chess(X.fen);
  for (const m of g0.moves({ verbose: true })) {
    const g = new Chess(X.fen);
    const mm = g.move({ from: m.from, to: m.to, promotion: m.promotion ? 'q' : undefined });
    if (!goalCheck(g, mm)) return mm;
  }
  return null;
}
async function goalMove(orig, dest) {
  const t = T.n;
  const promotion = await promoFor(X.fen, orig, dest);
  if (t !== T.n) return;
  const g = new Chess(X.fen);
  let m;
  try { m = g.move({ from: orig, to: dest, promotion }); } catch (e) { render(); return; }
  const why = goalCheck(g, m);
  if (!why) { X.fen = g.fen(); X.last = [m.from, m.to]; stageDone(); return; }
  X.msg = { kind: 'no', head: 'Belum betul', text: why };
  X.wrongFen = g.fen(); X.last = [m.from, m.to];
  shake(); render();
  setTimeout(() => { if (t !== T.n || !X.wrongFen) return; X.wrongFen = null; X.last = null; render(); }, 1300);
}

// ── Aliran peringkat ──
function startStage(i) {
  newTick();
  const s = X.L.stages[i];
  X.si = i; X.stage = s; X.done = false; X.last = null; X.shapes = []; X.wrongFen = null; X.init = false;
  X.msg = { kind: '', head: s.text, text: '' };
  if (s.kind === 'stars') {
    X.st = { at: s.at, piece: s.piece, stars: new Set(s.stars || []), foes: { ...(s.foes || {}) }, walls: { ...(s.walls || {}) }, n: 0 };
    X.msg.text = `Tinggal ${left()} lagi.`;
  }
  if (s.kind === 'goal') X.fen = s.fen;
  render();
}
function stageDone() {
  X.done = true; X.shapes = [];
  sfx('ok');
  const last = X.si === X.L.stages.length - 1;
  const praise = ['Bagus!', 'Hebat!', 'Pandai!', 'Betul!'][X.si % 4];
  if (last) {
    X.finished = true;
    store.basics[X.L.id] = (store.basics[X.L.id] || 0) + 1; save();
    act({ kind: 'basic', first: store.basics[X.L.id] === 1 });
    X.msg = { kind: 'ok', head: `${praise} Kau dah lulus ${X.L.name}.`, text: X.stage.why || '' };
  } else {
    X.msg = { kind: 'ok', head: praise, text: X.stage.why || (X.st && X.stage.kind === 'stars' ? `Siap dalam ${X.st.n} move.` : '') };
    const t = T.n;
    // Ada penerangan: bagi masa baca, tekan Seterusnya. Takde: terus ke peringkat seterusnya.
    if (!X.stage.why) setTimeout(() => { if (t === T.n && X && !X.finished && X.done) startStage(X.si + 1); }, 1100);
  }
  render();
}
function hint() {
  const s = X.stage;
  if (X.done) return;
  if (s.kind === 'tap') X.shapes = [{ orig: s.sq, brush: 'yellow' }];
  else if (s.kind === 'stars') {
    const reach = destsFor().get(X.st.at);
    const goal = [...X.st.stars, ...Object.keys(X.st.foes)];
    const hit = reach.find((q) => goal.includes(q));
    X.shapes = hit ? [{ orig: X.st.at, dest: hit, brush: 'yellow' }] : goal.map((q) => ({ orig: q, brush: 'yellow' }));
    if (!hit) X.msg = { kind: '', head: s.text, text: 'Takde bintang yang boleh dicapai dalam satu move. Jalan dulu ke petak yang dekat dengan bintang.' };
  } else {
    const m = goodMove();
    if (m) X.shapes = [{ orig: m.from, brush: 'yellow' }];
    X.msg = { kind: '', head: s.text, text: m ? `Cuba guna piece kat ${m.from}.` : '' };
  }
  render();
}

function boardFor() {
  const s = X.stage;
  if (s.kind === 'goal') {
    showBoard(X.wrongFen || X.fen, { orient: new Chess(X.fen).turn(), last: X.last, movable: !X.done && !X.wrongFen, shapes: X.shapes });
    return;
  }
  const cg = B.cg;
  if (!cg) return;
  if (!X.init) {
    cg.set({ fen: s.fen ? s.fen.split(' ')[0] : '8/8/8/8/8/8/8/8', orientation: 'white', check: false, lastMove: undefined });
    if (s.kind === 'stars') cg.setPieces(piecesMap());
    X.init = true;
  }
  const can = s.kind === 'stars' && !X.done;
  cg.set({ turnColor: 'white', lastMove: X.last || undefined, movable: { free: false, color: can ? 'white' : undefined, dests: can ? destsFor() : new Map() } });
  cg.setAutoShapes(X.shapes);
}

function valueTable() {
  return `<ul class="values">${['p', 'n', 'b', 'r', 'q'].map((p) => `<li>${pieceIc(ROLE[p])}<b>${VALUE[p]}</b></li>`).join('')}</ul>`;
}

export default {
  id: 'basics', tab: 'laluan', board: true,
  match: (h) => (h.startsWith('b-') && basicById[h.slice(2)] ? h.slice(2) : null),
  enter(id) {
    B.flip = false;
    X = { L: basicById[id], si: 0, finished: false };
    B.mover = (o, d) => (X.stage.kind === 'stars' ? starMove(o, d) : goalMove(o, d));
    if (B.cg) B.cg.set({ events: { select: onSelect } });
    startStage(0);
  },
  leave() {
    newTick();
    if (B.cg) { B.cg.set({ events: { select: undefined } }); B.cg.setAutoShapes([]); }
  },
  render() {
    if (B.cg && !B.cg.state.events.select) B.cg.set({ events: { select: onSelect } });
    boardFor();
    const L = X.L, n = L.stages.length;
    const dots = L.stages.map((_, i) => `<i class="${i < X.si || (i === X.si && X.done) ? 'ok' : i === X.si ? 'now' : ''}"></i>`).join('');
    const head = `<a class="back" href="#laluan">${icon('back')}<span>Laluan</span></a>
      <div class="t-title b-title">${pieceIc(L.piece)}<div><h1>${esc(L.name)}</h1><p class="meta"><span>${esc(L.sub)}</span><span class="stage-dots" aria-label="Peringkat ${X.si + 1} dari ${n}">${dots}</span><span>Peringkat ${X.si + 1} dari ${n}</span></p></div></div>`;
    let side = say(X.msg.kind, esc(X.msg.head), [X.msg.text && esc(X.msg.text)]);
    if (X.finished) {
      const nx = nextStep();
      side += `<div class="done-card"><p>${icon('star')}${icon('star')}${icon('star')}</p>${nx ? `<button class="btn cta cta-big" data-act="pathnext">Seterusnya: ${esc(nx.name)}${icon('next')}</button>` : ''}<a class="btn" href="#laluan">Tengok laluan</a></div>`;
    }
    side += `<div class="rule"><h3>Cara dia</h3>${L.intro.map((t) => `<p>${esc(t)}</p>`).join('')}${L.values ? valueTable() : ''}</div>`;
    const bar = `<button class="btn" data-act="bhint" ${X.done ? 'disabled' : ''}>${icon('bulb')}Hint</button>
      <button class="btn" data-act="bredo">${icon('redo')}Ulang</button>
      <button class="btn grow ${X.done && !X.finished ? 'primary' : ''}" data-act="bnext" ${X.finished ? 'disabled' : ''}>${X.done ? 'Seterusnya' : 'Langkau'}${icon('next')}</button>`;
    return { head, side, bar };
  },
  actions: {
    bhint: () => hint(),
    bredo: () => { const again = X.finished; X.finished = false; startStage(again ? 0 : X.si); },
    bnext: () => { if (X.si < X.L.stages.length - 1) startStage(X.si + 1); },
  },
  get debug() { return { X, starMove, goalMove, onSelect }; },
};
export { BASICS };
