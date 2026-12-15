// Laluan belajar: dari tak reti main sampai 1500, ikut tahap.
// Nak tambah langkah: tambah dalam TAHAP. Setiap langkah ada:
//   id, name, desc, total, count() = berapa dah siap, go() = buka latihan dia.
// Pembantu kat bawah (lesson, pz, lines, ...) buat langkah biasa dengan satu baris.
import { store, save, statusOf, doneIn } from './core/store.js';
import { byId, lessonsIn, EG } from './core/data.js';
import { solvedCount } from './core/pz.js';
import { navigate } from './core/app.js';
import { basicById } from './basics.js';
import { WHITE, BLACK } from './repertoire/index.js';
import { botByLv } from './core/bots.js';

const lesson = (id) => {
  const b = basicById[id];
  return { id: 'b-' + id, name: b.name, desc: b.sub, piece: b.piece, total: 1, count: () => (store.basics[id] ? 1 : 0), go: () => navigate('b-' + id) };
};
const pz = (theme, total, name, desc) => ({ id: 'pz-' + (theme || 'all'), name, desc, total, count: () => solvedCount(theme), go: () => navigate('puzzle', { theme, fresh: true }) });
const ids = (id, list, total, name, desc, hash) => ({ id, name, desc, total, count: () => list.filter((x) => byId[x] && statusOf(byId[x]) === 'full').length, go: () => navigate(hash) });
const cats = (id, list, total, name, desc, hash) => ({ id, name, desc, total, count: () => doneIn(list.flatMap(lessonsIn)), go: () => navigate(hash) });
// Paling banyak line hafal dalam SATU opening dari senarai.
const rep = (id, list, total, name, desc, hash) => ({ id, name, desc, total, count: () => Math.max(0, ...list.map((o) => doneIn(lessonsIn(o.cat.id)))), go: () => navigate(hash) });
const bot = (level, desc) => ({
  id: 'bot-' + level, name: `Menang lawan ${botByLv(level).name} (${botByLv(level).rating})`, desc, total: 1,
  count: () => (Object.entries(store.wins).some(([k, v]) => +k >= level && v) ? 1 : 0),
  go: () => { store.level = level; save(); navigate('main', { fresh: true }); },
});
const eg = (id, desc) => ({ id: 'eg-' + id, name: EG[id].name, desc, total: 1, count: () => (store.eg[id] ? 1 : 0), go: () => navigate('e-' + id) });
const rating = (target) => ({ id: 'rating-' + target, name: `Rating puzzle ${target}`, desc: 'Buat puzzle setiap hari. Rating naik bila kau selesai tanpa silap.', total: 1, count: () => (store.pz.r >= target ? 1 : 0), go: () => navigate('puzzle', { theme: '', fresh: true }), now: () => `Sekarang ${store.pz.r}` });

const vs = (v) => BLACK.filter((o) => o.cat.info && o.cat.info.vs === v);

export const TAHAP = [
  { id: 'kenal', name: 'Kenal papan dan piece', desc: 'Nama petak dan cara setiap piece jalan. Main kumpul bintang.',
    steps: ['papan', 'rook', 'bishop', 'queen', 'king', 'knight', 'pawn'].map(lesson) },
  { id: 'peraturan', name: 'Peraturan main', desc: 'Makan, check, checkmate dan move istimewa.',
    steps: ['makan', 'nilai', 'check', 'lari', 'mate', 'seri', 'castling', 'istimewa'].map(lesson) },
  { id: 'taktik', name: 'Mata taktik', desc: 'Puzzle pendek dari game sebenar. Latih mata nampak peluang.',
    steps: [
      pz('mateIn1', 10, 'Mate dalam 1', 'Cari checkmate terus.'),
      pz('hangingPiece', 5, 'Hanging piece', 'Makan piece lawan yang takde penjaga.'),
      pz('fork', 10, 'Fork', 'Satu piece serang dua sasaran sekali gus.'),
      pz('mateIn2', 10, 'Mate dalam 2', 'Dua move ke checkmate.'),
      { id: 'scan', name: 'Semak bahaya', desc: 'Cari piece yang tergantung sebelum jalan. Dapat 8 dari 10, tiga kali.', total: 3, count: () => Math.min(3, (store.scan && store.scan.good) || 0), go: () => navigate('semak') },
    ] },
  { id: 'opening', name: 'Buka game dengan betul', desc: 'Kawal tengah, keluarkan piece, castle. Kenal trap yang selalu jadi.',
    steps: [
      ids('asas-putih', ['base-italian', 'base-london'], 1, 'Opening asas Putih', 'Hafal satu line asas bila kau main Putih.', 'opening-asas'),
      ids('asas-hitam', ['base-caro', 'base-e5', 'base-qgd'], 1, 'Opening asas Hitam', 'Hafal satu line asas bila kau main Hitam.', 'opening-asas'),
      cats('trap', ['white', 'black'], 3, 'Kenal 3 trap', 'Trap yang habiskan game cepat.', 'opening-trap'),
      cats('elak', ['safe'], 2, 'Elak 2 trap', 'Cara jawab bila lawan cuba trap kau.', 'opening-elak'),
    ] },
  { id: 'main', name: 'Main lawan bot', desc: 'Guna semua yang kau belajar dalam game penuh.',
    steps: [bot(1, 'Bot paling lembut. Fokus: jangan bagi piece free.'), bot(2, 'Cari checkmate bila ada peluang.'), bot(3, 'Main sampai habis, tukar piece bila dah menang material.')] },
  { id: 'strategi', name: 'Middlegame dan strategi', desc: 'Lepas opening: kawal tengah, letak piece kat petak terbaik, buat plan.',
    steps: ['ugutan', 'tengah', 'castleplan', 'teruk', 'outpost', 'failterbuka', 'rank7', 'backrank', 'goodbishop', 'terpencil', 'passed', 'tukar', 'planlondon', 'plancaro'].map(lesson) },
  { id: 'endgame', name: 'Endgame wajib', desc: 'Bila dah menang material, kena tahu cara checkmate dan menang dengan pawn.',
    steps: [eg('krrk', 'Checkmate dengan dua rook.'), eg('kqk', 'Checkmate dengan queen.'), eg('stalemate-q', 'Menang, bukan stalemate.'), eg('krk', 'Checkmate dengan satu rook.'), eg('square', 'Kira petak: sempat tangkap pawn ke tak.'), eg('keysq', 'King di key square, pawn jadi queen.'), eg('breakthrough', 'Sacrifice pawn untuk dapat queen.')] },
  { id: 'repertoire', name: 'Repertoire sendiri', desc: 'Pilih opening kau dan hafal line dia.',
    steps: [
      rep('rep-putih', WHITE, 4, 'Satu opening Putih', 'Hafal 4 line dari satu opening Putih.', 'opening'),
      rep('rep-e4', vs('1.e4'), 4, 'Hitam lawan 1.e4', 'Hafal 4 line dari satu opening Hitam lawan 1.e4.', 'opening-hitam'),
      rep('rep-d4', vs('1.d4'), 4, 'Hitam lawan 1.d4', 'Hafal 4 line dari satu opening Hitam lawan 1.d4.', 'opening-hitam'),
    ] },
  { id: 'ke1500', name: 'Ke 1500', desc: 'Latihan untuk naik dari 1200 ke 1500.',
    steps: [
      rating(1300),
      pz('pin', 10, 'Pin', 'Kunci piece lawan supaya dia tak boleh bergerak.'),
      bot(5, 'Bot yang dah tak bagi piece free. Kena menang dengan plan.'),
      eg('kpk-win', 'Bawa pawn sampai jadi queen.'),
      eg('kpk-draw', 'Tahan seri bila kurang satu pawn.'),
      { id: 'juara', name: 'Belajar dari juara', desc: 'Tengok dan teka move dalam 3 game juara dunia.', total: 3, count: () => Math.min(3, Object.keys(store.juara || {}).length), go: () => navigate('juara') },
      { id: 'kira', name: 'Kira dalam kepala', desc: 'Dapat 6 dari 10 di Level 2: kira 2 move tanpa papan bergerak.', total: 1, count: () => (((store.calc && store.calc.best[2]) || 0) >= 6 ? 1 : 0), go: () => navigate('kira') },
      eg('outside', 'Guna outside passed pawn sebagai umpan.'),
      eg('rookpawn', 'Rook pawn: lari ke bucu, seri.'),
      eg('lucena', 'Rook endgame paling penting: bina bridge.'),
      eg('philidor', 'Tahan seri bila kurang satu pawn dalam rook endgame.'),
    ] },
];

// Tempat mula ikut jawapan "Kau dah reti main?" (indeks dalam TAHAP).
export const START = [
  { v: 'zero', name: 'Belum reti', desc: 'Ajar dari kosong. Sesuai untuk budak.', at: 0 },
  { v: 'some', name: 'Reti sikit', desc: 'Dah tahu cara piece jalan.', at: 2 },
  { v: 'play', name: 'Dah selalu main', desc: 'Nak naik rating.', at: 3 },
];
export const startAt = () => (START.find((s) => s.v === store.start) || START[0]).at;

export const isDone = (s) => s.count() >= s.total;
export const STEPS = TAHAP.flatMap((t, ti) => t.steps.map((s) => Object.assign(s, { tahap: ti })));
export const stepById = Object.fromEntries(STEPS.map((s) => [s.id, s]));
export const tahapDone = (t) => t.steps.filter(isDone).length;

// Langkah seterusnya: yang pertama belum siap, bermula dari tahap mula. Kalau semua siap, null.
export function nextStep() {
  const from = startAt();
  return STEPS.find((s) => s.tahap >= from && !isDone(s)) || STEPS.find((s) => !isDone(s)) || null;
}
export function goStep(id) {
  const s = stepById[id] || nextStep();
  if (s) s.go(); else navigate('laluan');
}
export const tahapName = (i) => `Tahap ${i + 1}: ${TAHAP[i].name}`;
