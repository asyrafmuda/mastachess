// Latihan "Semak bahaya" (#semak): tekan piece yang dalam bahaya atau boleh dimakan untung.
// Bawah 1500, kebanyakan game kalah sebab piece tergantung. Latihan ni bina tabiat semak papan sebelum jalan.
// Satu pusingan = 10 posisi dari game sebenar (puzzle Lichess). Data dan jawapan: src/scan.js (tools/scan.py).
import { Chess } from 'chess.js';
import { esc, sideName } from '../core/util.js';
import { store, save } from '../core/store.js';
import { B, showBoard } from '../core/board.js';
import { sfx } from '../core/sfx.js';
import { render } from '../core/app.js';
import { icon, say, starRow } from '../core/ui.js';
import { SCAN } from '../scan.js';
import { ptabs } from './puzzle.js';

const ALL = SCAN.trim().split('\n').map((l) => {
  const [mode, fen, ans, id] = l.split('|');
  return { mode, fen: fen + ' 0 1', id, ans: (ans || '').split(' ').filter(Boolean).map((x) => ({ sq: x.slice(0, 2), by: x.slice(2, 4) })) };
});
const N = 10;
const NAMA = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const R = { list: [], k: 0, picks: new Set(), checked: false, ok: [], t0: 0, done: null };
const st = () => store.scan || (store.scan = { best: 0, rounds: 0, good: 0, seen: 0 });

function newRound() {
  const s = st();
  // Ambil posisi ikut giliran supaya tak ulang yang sama: mula dari tempat terakhir dalam senarai.
  R.list = Array.from({ length: N }, (_, i) => ALL[(s.seen + i) % ALL.length]);
  s.seen = (s.seen + N) % ALL.length; save();
  R.k = 0; R.picks = new Set(); R.checked = false; R.ok = []; R.t0 = Date.now(); R.done = null;
}
const cur = () => R.list[R.k];
const game = () => new Chess(cur().fen);

function onSelect(sq) {
  if (B.cg) B.cg.selectSquare(null);
  if (R.checked || R.done) return;
  const q = cur(), g = game(), p = g.get(sq);
  const mine = g.turn();
  if (!p || p.type === 'k' || (q.mode === 'd' ? p.color !== mine : p.color === mine)) { sfx('no'); return; }
  if (R.picks.has(sq)) R.picks.delete(sq); else R.picks.add(sq);
  sfx('move');
  render();
}
function check() {
  if (R.checked) return;
  const want = new Set(cur().ans.map((a) => a.sq));
  const ok = want.size === R.picks.size && [...want].every((s) => R.picks.has(s));
  R.checked = true; R.ok.push(ok);
  sfx(ok ? 'ok' : 'no');
  render();
}
function next() {
  if (R.k + 1 >= R.list.length) {
    const n = R.ok.filter(Boolean).length, secs = Math.round((Date.now() - R.t0) / 1000);
    const s = st(); s.rounds++; if (n >= 8) s.good++; const best = n > s.best; s.best = Math.max(s.best, n); save();
    R.done = { n, secs, stars: n >= 10 ? 3 : n >= 8 ? 2 : n >= 6 ? 1 : 0, best };
    sfx(n >= 8 ? 'win' : 'draw');
    render(); return;
  }
  R.k++; R.picks = new Set(); R.checked = false;
  render();
}

function explain(q, g) {
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  return q.ans.map((a) => {
    const t = g.get(a.sq), by = g.get(a.by);
    const cheap = by && t && ({ p: 1, n: 3, b: 3, r: 5, q: 9 }[by.type] < { p: 1, n: 3, b: 3, r: 5, q: 9 }[t.type]);
    return q.mode === 'd'
      ? `${cap(NAMA[t.type])} ${a.sq} boleh dimakan oleh ${NAMA[by.type]} ${a.by}${cheap ? ' (lebih murah)' : ', dan takde yang jaga'}.`
      : `Kau boleh makan ${NAMA[t.type]} ${a.sq} dengan ${NAMA[by.type]} ${a.by}${cheap ? ' (untung walau dia balas)' : ', dia takde yang jaga'}.`;
  });
}

export default {
  id: 'scan', tab: 'puzzle', board: true,
  match: (h) => (h === 'semak' ? '' : null),
  enter() { B.mover = null; B.onSelect = onSelect; if (!R.list.length || R.done) newRound(); },
  leave() { B.onSelect = null; },
  render() {
    const s = st();
    const head = `${ptabs('scan')}<div class="t-title"><h1>Semak bahaya</h1><p class="meta"><span>Soalan ${Math.min(R.k + 1, N)} dari ${N}</span><span>${R.ok.filter(Boolean).length} betul</span>${s.best ? `<span>Terbaik ${s.best}/${N}</span>` : ''}</p></div>
      <span class="stage-dots">${R.list.map((_, i) => `<i class="${i < R.ok.length ? (R.ok[i] ? 'ok' : 'bad') : i === R.k ? 'now' : ''}"></i>`).join('')}</span>`;
    const q = cur(), g = game(), me = g.turn();
    const custom = new Map();
    let shapes = [];
    if (R.checked || R.done) {
      const want = new Set(q.ans.map((a) => a.sq));
      for (const a of q.ans) custom.set(a.sq, R.picks.has(a.sq) ? 'scan-ok' : 'scan-miss');
      for (const p of R.picks) if (!want.has(p)) custom.set(p, 'scan-bad');
      shapes = q.ans.map((a) => ({ orig: a.by, dest: a.sq, brush: q.mode === 'd' ? 'red' : 'green' }));
    } else for (const p of R.picks) custom.set(p, 'scan-pick');
    showBoard(g.fen(), { orient: me, movable: false, custom, shapes });

    let side = '';
    if (R.done) {
      const d = R.done;
      side += say(d.n >= 8 ? 'ok' : '', `${d.n} dari ${N} betul`, [`Masa ${Math.floor(d.secs / 60)}:${String(d.secs % 60).padStart(2, '0')}.${d.best ? ' Rekod baru!' : ''}`, d.n >= 8 ? 'Mata kau dah tajam. Bawa tabiat ni masuk game: sebelum jalan, semak piece kau dan piece lawan.' : 'Cuba lagi. Lama-lama mata kau nampak sendiri tanpa kira.']);
      side += `<div class="eg-done">${starRow(d.stars, true)}<div class="row"><button class="btn cta" data-act="snew">${icon('redo')}Pusingan baru</button><a class="btn" href="#puzzle">Puzzle biasa</a></div></div>`;
    } else if (R.checked) {
      const ok = R.ok[R.ok.length - 1];
      const lines = q.ans.length ? explain(q, g) : [q.mode === 'd' ? 'Takde piece kau yang tergantung di sini. Semua selamat.' : 'Takde piece lawan yang boleh dimakan untung di sini.'];
      side += say(ok ? 'ok' : 'no', ok ? 'Betul!' : 'Belum tepat', lines.map(esc).concat(ok ? [] : ['Hijau: kau jumpa. Merah: terlepas. Kelabu: bukan jawapan.']));
    } else {
      side += say('', q.mode === 'd' ? `Kau ${sideName(me)}. Piece kau mana yang dalam bahaya?` : `Kau ${sideName(me)}. Piece lawan mana yang kau boleh makan untung?`,
        [q.mode === 'd' ? 'Tekan setiap piece kau yang lawan boleh makan percuma, atau dimakan oleh piece yang lebih murah. Lepas tu tekan Semak.' : 'Tekan setiap piece lawan yang kau boleh makan percuma, atau makan dengan piece yang lebih murah. Lepas tu tekan Semak.',
          'Kalau takde, tekan Takde.']);
    }
    side += `<details class="about"><summary>${icon('f-info')}Kenapa latihan ni penting</summary><div class="op-info"><p>Bawah rating 1500, kebanyakan game kalah sebab piece tergantung: piece yang boleh dimakan percuma. Pemain kuat semak setiap kali sebelum jalan: apa yang lawan ugut, dan apa yang aku boleh makan.</p><p>Rugi dikira satu langkah: dia makan, kau balas makan kalau boleh. Pin dikira, sebab cuma move yang sah.</p></div></details>`;
    const bar = R.done
      ? `<button class="btn grow primary" data-act="snew">${icon('redo')}Pusingan baru</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`
      : R.checked
        ? `<button class="btn grow primary" data-act="snext">${R.k + 1 >= N ? 'Tengok keputusan' : 'Seterusnya'}${icon('next')}</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`
        : `<button class="btn" data-act="snone" ${R.picks.size ? 'disabled' : ''}>Takde</button><button class="btn grow primary" data-act="scheck" ${R.picks.size ? '' : 'disabled'}>${icon('tick')}Semak</button><button class="btn icon" data-act="flip" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head, side, bar, title: 'Semak bahaya', back: '#puzzle' };
  },
  actions: {
    scheck: () => check(),
    snone: () => { R.picks = new Set(); check(); },
    snext: () => next(),
    snew: () => { newRound(); render(); },
  },
  get debug() { return { R, onSelect, check, next, ALL }; },
};
