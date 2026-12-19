// Satu papan chessground dikongsi semua page. Page cuma panggil showBoard() dan set B.mover.
import { Chessground } from 'chessground';
import { Chess } from 'chess.js';
import { cgColor } from './util.js';
import { sfx } from './sfx.js';

export const B = { cg: null, frame: null, mover: null, onSelect: null, flip: false };

function dests(g) {
  const d = new Map();
  for (const m of g.moves({ verbose: true })) { if (!d.has(m.from)) d.set(m.from, []); d.get(m.from).push(m.to); }
  return d;
}

// Letak papan dalam slot page. Papan yang sama dipindah, jadi takde flicker dan state kekal.
export function mountBoard(slot) {
  if (!B.frame) {
    B.frame = document.createElement('div');
    B.frame.className = 'board-frame';
    B.frame.id = 'frame';
    const el = document.createElement('div');
    el.id = 'board';
    B.frame.appendChild(el);
    slot.appendChild(B.frame);
    B.cg = Chessground(el, {
      coordinates: true, animation: { enabled: true, duration: 220 },
      highlight: { lastMove: true, check: true },
      movable: { free: false, showDests: true, events: { after: (o, d) => B.mover && B.mover(o, d) } },
      premovable: { enabled: false }, draggable: { showGhost: true },
      drawable: { enabled: true, visible: true },
      // Klik petak (untuk latihan yang tekan piece, bukan gerak piece). Page set B.onSelect sendiri.
      events: { select: (k) => B.onSelect && B.onSelect(k) },
    });
    window.addEventListener('resize', () => redraw(true));
    // Susunan page boleh beralih lepas papan dilukis (font siap dimuat, tajuk bertukar tinggi).
    // Kira semula kedudukan papan setiap kali disentuh, sebelum chessground tentukan petak mana yang ditekan.
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) B.frame.addEventListener(ev, () => B.cg && B.cg.state.dom.bounds.clear(), { capture: true, passive: true });
    return;
  }
  slot.appendChild(B.frame);
  redraw();
}
// Lukis semula papan (pindah page atau saiz skrin berubah). Anak panah dilukis selepas papan ada saiz,
// supaya chessground tak kira koordinat dari saiz 0 (NaN).
// keep: saiz skrin berubah, jadi anak panah page yang sama dilukis balik. Bila pindah page, anak panah lama
// dibuang; page baru lukis anak panah sendiri dalam showBoard(). Kalau tak, anak panah page lama muncul
// atas papan page baru yang takde anak panah.
function redraw(keep) {
  const sh = keep ? B.cg.state.drawable.autoShapes : [];
  B.cg.state.drawable.autoShapes = [];
  B.cg.redrawAll();
  if (sh.length) requestAnimationFrame(() => { B.cg.state.dom.bounds.clear(); if (B.cg.state.dom.bounds().width && !B.cg.state.drawable.autoShapes.length) B.cg.setAutoShapes(sh); });
}

// Bunyi move: cuma bila posisi baru memang datang dari posisi sebelum ni dengan move `last`
// (bukan bila tukar page atau lompat jauh dalam senarai move).
function moveSound(prev, fen, last, orient) {
  let m = null;
  try { m = new Chess(prev).moves({ verbose: true }).find((x) => x.from === last[0] && x.to === last[1] && x.after.split(' ')[0] === fen.split(' ')[0]); } catch (e) { m = null; }
  if (!m) return;
  sfx(m.captured ? 'capture' : /[kq]/.test(m.flags) ? 'castle' : m.color === orient ? 'move' : 'opp');
  if (m.promotion) sfx('promote');
  else if (/[+#]/.test(m.san)) sfx('check');
}

export function showBoard(fen, { last, orient = 'w', movable = false, shapes, custom } = {}) {
  if (!B.cg) return;
  const key = fen + (last ? last.join('') : '');
  if (key !== B.key) { if (last && B.fen) moveSound(B.fen, fen, last, orient); B.key = key; B.fen = fen; }
  const g = new Chess(fen);
  B.cg.set({
    fen, orientation: cgColor(B.flip ? (orient === 'w' ? 'b' : 'w') : orient),
    turnColor: cgColor(g.turn()), check: g.inCheck(), lastMove: last || undefined,
    movable: { free: false, color: movable ? cgColor(g.turn()) : undefined, dests: movable ? dests(g) : new Map() },
    highlight: { lastMove: true, check: true, custom: custom || new Map() },
  });
  // Papan yang dah dicabut dari page (page tanpa papan) takde saiz: jangan lukis anak panah, nanti koordinat NaN.
  const sh = B.frame && B.frame.isConnected ? shapes || [] : [];
  // Saiz papan disimpan oleh chessground. Kalau tersimpan masa papan belum ada saiz (0), kira semula;
  // kalau masih 0 (page belum siap susun), lukis anak panah pada frame seterusnya.
  if (sh.length && !B.cg.state.dom.bounds().width) {
    B.cg.state.dom.bounds.clear();
    if (!B.cg.state.dom.bounds().width) {
      B.cg.setAutoShapes([]);
      requestAnimationFrame(() => { if (B.key !== key) return; B.cg.state.dom.bounds.clear(); if (B.cg.state.dom.bounds().width) B.cg.setAutoShapes(sh); });
      return;
    }
  }
  B.cg.setAutoShapes(sh);
}

export function shake() {
  sfx('no');
  const f = B.frame;
  if (!f) return;
  f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
}

function askPromotion() {
  return new Promise((res) => {
    const o = document.createElement('div');
    o.className = 'promo';
    o.innerHTML = `<div><p>Promote jadi apa?</p>${[['q', 'Queen'], ['n', 'Knight'], ['r', 'Rook'], ['b', 'Bishop']].map(([k, n]) => `<button class="btn" data-p="${k}">${n}</button>`).join('')}</div>`;
    o.addEventListener('click', (e) => { const p = e.target.dataset.p; if (p) { e.stopPropagation(); o.remove(); res(p); } });
    B.frame.appendChild(o);
    o.querySelector('button').focus();
  });
}
// Kalau move tu pawn sampai rank hujung, tanya nak promote jadi apa.
export async function promoFor(fen, orig, dest) {
  const pc = new Chess(fen).get(orig);
  if (pc && pc.type === 'p' && (dest[1] === '8' || dest[1] === '1')) return askPromotion();
  return undefined;
}
