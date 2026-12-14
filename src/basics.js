// Pelajaran asas untuk orang yang belum reti main: kenal papan, cara piece jalan, dan peraturan.
// Nak tambah pelajaran: tambah satu objek dalam BASICS, lepas tu masukkan id dia dalam laluan (src/path.js).
//
// Jenis peringkat (stage):
//   tap   : tekan satu petak.                      { kind: 'tap', sq: 'e4', text }
//   stars : kumpul bintang dengan satu piece.      { kind: 'stars', piece: 'R', at: 'a1', stars: ['a5'], foes: { d5: 'p' }, walls: { f2: 'P' }, text }
//           foes = piece lawan yang kena makan (tak bergerak). walls = piece yang menghalang dan tak boleh dimakan
//           (huruf besar = piece kau, huruf kecil = piece lawan).
//   goal  : posisi sebenar, buat satu move ikut matlamat.  { kind: 'goal', fen, goal, text }
//           goal: check, mate, escape-move, escape-block, escape-capture, castle, promote, enpassant, best

import { Chess } from 'chess.js';

export const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };

export const BASICS = [
  {
    id: 'papan', name: 'Papan chess', sub: 'Nama petak', piece: 'pawn',
    intro: ['Papan chess ada 64 petak. Setiap petak ada nama.', 'Huruf a sampai h dari kiri ke kanan. Nombor 1 sampai 8 dari bawah ke atas. Petak e4 = file e (lajur e), rank 4 (baris 4).'],
    stages: [
      { kind: 'tap', sq: 'e4', text: 'Tekan petak e4.' },
      { kind: 'tap', sq: 'a1', text: 'Tekan petak a1. Ni petak bucu kiri bawah.' },
      { kind: 'tap', sq: 'h8', text: 'Tekan petak h8.' },
      { kind: 'tap', sq: 'd5', text: 'Tekan petak d5.' },
      { kind: 'tap', sq: 'g2', text: 'Tekan petak g2.' },
    ],
  },
  {
    id: 'rook', name: 'Rook', sub: 'Tir', piece: 'rook',
    intro: ['Rook jalan lurus: depan, belakang, kiri, kanan.', 'Boleh jalan jauh, asalkan takde piece menghalang.'],
    stages: [
      { kind: 'stars', piece: 'R', at: 'a1', stars: ['a5'], text: 'Bawa rook ke bintang.' },
      { kind: 'stars', piece: 'R', at: 'a1', stars: ['a6', 'e6'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'R', at: 'd4', stars: ['d8', 'h8', 'h1'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'R', at: 'b2', stars: ['b7', 'f7', 'f3', 'c3'], walls: { d7: 'P' }, text: 'Pawn kau sendiri menghalang. Cari jalan lain.' },
    ],
  },
  {
    id: 'bishop', name: 'Bishop', sub: 'Gajah', piece: 'bishop',
    intro: ['Bishop jalan serong (diagonal), berapa jauh pun.', 'Bishop atas petak cerah kekal atas petak cerah sampai habis game.'],
    stages: [
      { kind: 'stars', piece: 'B', at: 'c1', stars: ['f4'], text: 'Bawa bishop ke bintang.' },
      { kind: 'stars', piece: 'B', at: 'c1', stars: ['e3', 'b6'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'B', at: 'f1', stars: ['b5', 'e8', 'h5'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'B', at: 'd4', stars: ['a7', 'b8', 'g3', 'h2'], text: 'Kumpul semua bintang.' },
    ],
  },
  {
    id: 'queen', name: 'Queen', sub: 'Menteri', piece: 'queen',
    intro: ['Queen piece paling kuat.', 'Dia boleh jalan macam rook (lurus) dan macam bishop (serong).'],
    stages: [
      { kind: 'stars', piece: 'Q', at: 'd1', stars: ['d6'], text: 'Bawa queen ke bintang.' },
      { kind: 'stars', piece: 'Q', at: 'd1', stars: ['h5', 'h8'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'Q', at: 'a1', stars: ['a8', 'h8', 'h1', 'd4'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'Q', at: 'e4', stars: ['b7', 'g6', 'c2', 'h4', 'e8'], text: 'Kumpul semua bintang. Cuba guna move paling sikit.' },
    ],
  },
  {
    id: 'king', name: 'King', sub: 'Raja', piece: 'king',
    intro: ['King jalan satu petak je, ke mana-mana arah.', 'King paling penting. Kalau king kena checkmate, kau kalah.'],
    stages: [
      { kind: 'stars', piece: 'K', at: 'e1', stars: ['e2'], text: 'Bawa king ke bintang.' },
      { kind: 'stars', piece: 'K', at: 'e1', stars: ['f2', 'g3', 'g4'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'K', at: 'd4', stars: ['c5', 'e5', 'e3', 'c3'], text: 'Kumpul semua bintang.' },
    ],
  },
  {
    id: 'knight', name: 'Knight', sub: 'Kuda', piece: 'knight',
    intro: ['Knight jalan bentuk huruf L: dua petak lurus, lepas tu satu petak ke tepi.', 'Knight je yang boleh lompat atas piece lain.'],
    stages: [
      { kind: 'stars', piece: 'N', at: 'b1', stars: ['c3'], text: 'Bawa knight ke bintang.' },
      { kind: 'stars', piece: 'N', at: 'g1', stars: ['f3', 'e5'], walls: { f2: 'P', g2: 'P', h2: 'P' }, text: 'Knight boleh lompat atas pawn. Kumpul bintang.' },
      { kind: 'stars', piece: 'N', at: 'b1', stars: ['d2', 'f3', 'g5'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'N', at: 'a1', stars: ['b3', 'c5', 'd7', 'f8'], text: 'Kumpul semua bintang.' },
    ],
  },
  {
    id: 'pawn', name: 'Pawn', sub: 'Bidak', piece: 'pawn',
    intro: ['Pawn jalan ke depan satu petak. Move pertama dia boleh jalan dua petak.', 'Pawn tak boleh undur. Pawn makan serong ke depan, bukan lurus.'],
    stages: [
      { kind: 'stars', piece: 'P', at: 'e2', stars: ['e4'], text: 'Move pertama pawn boleh dua petak. Bawa ke bintang dalam satu move.' },
      { kind: 'stars', piece: 'P', at: 'd2', stars: ['d3', 'd5'], text: 'Kumpul semua bintang.' },
      { kind: 'stars', piece: 'P', at: 'e4', foes: { d5: 'p' }, walls: { e5: 'p' }, text: 'Pawn hitam halang depan pawn kau. Pawn makan serong: makan pawn d5.' },
      { kind: 'stars', piece: 'P', at: 'b2', stars: ['c5'], foes: { c3: 'n' }, text: 'Makan knight dulu, lepas tu jalan ke bintang.' },
    ],
  },
  {
    id: 'makan', name: 'Makan piece', sub: 'Tangkap lawan', piece: 'rook',
    intro: ['Kalau piece lawan ada kat jalan piece kau, kau boleh makan dia. Piece kau ambil tempat dia.', 'Dalam pelajaran ni, piece lawan tak bergerak.'],
    stages: [
      { kind: 'stars', piece: 'R', at: 'a1', foes: { a6: 'n' }, text: 'Makan knight hitam.' },
      { kind: 'stars', piece: 'B', at: 'c1', foes: { g5: 'p', d8: 'r' }, text: 'Makan semua piece hitam.' },
      { kind: 'stars', piece: 'Q', at: 'd1', foes: { a4: 'b', a8: 'r', h8: 'n' }, text: 'Makan semua piece hitam.' },
      { kind: 'stars', piece: 'N', at: 'b1', foes: { c3: 'p', e4: 'p', f6: 'b' }, text: 'Makan semua piece hitam.' },
    ],
  },
  {
    id: 'nilai', name: 'Nilai piece', sub: 'Mana lagi mahal', piece: 'queen', values: true,
    intro: ['Setiap piece ada nilai. Pawn 1, knight 3, bishop 3, rook 5, queen 9.', 'Bila boleh makan dua piece, pilih yang paling mahal.'],
    stages: [
      { kind: 'goal', goal: 'best', fen: '6k1/3p1r2/8/4N3/8/8/8/6K1 w - - 0 1', text: 'Knight kau boleh makan dua piece. Makan yang paling mahal.' },
      { kind: 'goal', goal: 'best', fen: '6k1/8/3n4/8/q7/8/8/3QK3 w - - 0 1', text: 'Queen kau boleh makan knight atau queen. Pilih betul-betul.' },
      { kind: 'goal', goal: 'best', fen: '6k1/8/8/3r1n2/4P3/8/8/6K1 w - - 0 1', text: 'Pawn kau boleh makan rook atau knight.' },
      { kind: 'goal', goal: 'best', fen: '6k1/7p/n7/8/8/3B4/8/6K1 w - - 0 1', text: 'Bishop kau boleh makan pawn atau knight.' },
    ],
  },
  {
    id: 'check', name: 'Check', sub: 'Serang king', piece: 'king',
    intro: ['Check: piece kau serang king lawan.', 'Lawan wajib selamatkan king dia dulu sebelum buat benda lain.'],
    stages: [
      { kind: 'goal', goal: 'check', fen: '4k3/8/8/8/8/8/8/R5K1 w - - 0 1', text: 'Check king hitam dengan rook.' },
      { kind: 'goal', goal: 'check', fen: '4k3/8/8/8/8/8/8/5BK1 w - - 0 1', text: 'Check king hitam dengan bishop.' },
      { kind: 'goal', goal: 'check', fen: '4k3/8/8/8/4N3/8/8/6K1 w - - 0 1', text: 'Check king hitam dengan knight.' },
      { kind: 'goal', goal: 'check', fen: '7k/8/8/8/8/8/8/3QK3 w - - 0 1', text: 'Check king hitam dengan queen.' },
    ],
  },
  {
    id: 'lari', name: 'Selamatkan king', sub: 'Lari dari check', piece: 'king',
    intro: ['Bila king kau kena check, ada tiga cara nak selamat:', '1. Lari: king pindah ke petak selamat. 2. Halang: letak piece di tengah. 3. Makan piece yang check.'],
    stages: [
      { kind: 'goal', goal: 'escape-move', fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', text: 'Rook hitam check king kau. Lari ke petak selamat.' },
      { kind: 'goal', goal: 'escape-block', fen: '6k1/8/8/8/8/8/2R5/r5K1 w - - 0 1', text: 'Rook hitam check king kau. Halang dengan rook kau.' },
      { kind: 'goal', goal: 'escape-capture', fen: '6k1/8/8/8/8/7q/8/5B1K w - - 0 1', text: 'Queen hitam check king kau. Makan queen tu!' },
      { kind: 'goal', goal: 'escape-capture', fen: '6k1/8/8/8/8/3n4/8/3QK3 w - - 0 1', text: 'Check dari knight tak boleh dihalang. Makan knight tu.' },
    ],
  },
  {
    id: 'mate', name: 'Checkmate', sub: 'Cara menang', piece: 'king',
    intro: ['Checkmate: king lawan kena check, dan dia takde cara nak selamat.', 'Siapa buat checkmate, dia menang.'],
    stages: [
      { kind: 'goal', goal: 'mate', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', text: 'Pawn hitam kurung king dia sendiri. Checkmate dalam satu move.' },
      { kind: 'goal', goal: 'mate', fen: '7k/Q7/6K1/8/8/8/8/8 w - - 0 1', text: 'Queen dan king kerja sama. Checkmate dalam satu move.' },
      { kind: 'goal', goal: 'mate', fen: '7k/R7/8/8/8/8/8/1R4K1 w - - 0 1', text: 'Dua rook macam tangga. Checkmate dalam satu move.' },
      { kind: 'goal', goal: 'mate', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', text: 'Petak f7 lemah sebab king je yang jaga. Checkmate dalam satu move.' },
    ],
  },
  {
    id: 'seri', name: 'Stalemate', sub: 'Jangan bagi seri', piece: 'king',
    intro: ['Stalemate: king lawan TAK kena check, tapi dia takde langsung move yang sah. Game jadi seri.', 'Bila kau tengah menang, hati-hati. Pastikan lawan masih ada move, atau terus checkmate.'],
    stages: [
      { kind: 'goal', goal: 'mate', fen: 'k7/8/1K6/8/8/8/8/2Q5 w - - 0 1', text: 'Checkmate dalam satu move. Hati-hati, ada move yang buat stalemate.' },
      { kind: 'goal', goal: 'mate', fen: '7k/5K2/8/8/4Q3/8/8/8 w - - 0 1', text: 'Checkmate dalam satu move. Jangan kurung king dia tanpa check.' },
    ],
  },
  {
    id: 'castling', name: 'Castling', sub: 'Selamatkan king awal', piece: 'rook',
    intro: ['Castling: king jalan dua petak ke arah rook, dan rook lompat ke sebelah king. Satu move je.', 'Boleh buat kalau king dan rook belum pernah bergerak, takde piece di antara, dan king tak lalu petak yang diserang.'],
    stages: [
      { kind: 'goal', goal: 'castle', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', text: 'Castle ke kanan: seret king dua petak ke g1.' },
      { kind: 'goal', goal: 'castle', fen: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', text: 'Castle ke kiri: seret king dua petak ke c1.' },
      { kind: 'goal', goal: 'castle', fen: '4k3/8/8/8/2b5/8/PPP2PPP/R3K2R w KQ - 0 1', text: 'Bishop hitam jaga petak f1, jadi tak boleh castle ke kanan. Castle ke kiri.' },
    ],
  },
  {
    id: 'istimewa', name: 'Pawn istimewa', sub: 'Promote dan en passant', piece: 'pawn',
    intro: ['Pawn yang sampai hujung papan boleh bertukar jadi queen, rook, bishop atau knight. Biasanya pilih queen.', 'En passant: kalau pawn lawan jalan dua petak dan berhenti sebelah pawn kau, pawn kau boleh makan dia macam dia jalan satu petak je. Cuma boleh buat terus pada move tu.'],
    stages: [
      { kind: 'goal', goal: 'promote', fen: '6k1/1P6/8/8/8/8/8/6K1 w - - 0 1', text: 'Jalan pawn ke hujung dan pilih queen.' },
      { kind: 'goal', goal: 'promote', need: 'capture', fen: 'r5k1/1P6/8/8/8/8/8/6K1 w - - 0 1', text: 'Kalau pawn jalan ke b8, rook hitam makan dia. Promote sambil makan rook.' },
      { kind: 'goal', goal: 'enpassant', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', text: 'Pawn hitam baru jalan d7 ke d5. Makan dia secara en passant: pawn kau ke d6.' },
    ],
  },
];

// Pelajaran middlegame dan strategi guna format yang sama.
import { STRATEGY } from './strategy.js';
BASICS.push(...STRATEGY);
export const basicById = Object.fromEntries(BASICS.map((b) => [b.id, b]));

// Semak move untuk peringkat 'goal'. Pulangkan '' kalau betul, atau sebab kenapa belum betul.
// g = posisi lepas move (chess.js), m = move verbose, fen = posisi sebelum move.
export function goalWhy(stage, fen, g, m) {
  const goal = stage.goal;
  if (goal === 'move') {
    const strip = (x) => x.replace(/[+#]/g, '');
    return stage.ok.some((x) => strip(x) === strip(m.san)) ? '' : `${m.san} bukan idea pelajaran ni. ${stage.hint || 'Cuba lagi.'}`;
  }
  if (goal === 'check') return g.inCheck() ? '' : 'Itu bukan check. King hitam tak kena serang.';
  if (goal === 'mate') {
    if (g.isCheckmate()) return '';
    if (g.isStalemate()) return 'Stalemate! King hitam tak kena check tapi takde move. Game seri. Cuba lagi.';
    return g.inCheck() ? 'Check, tapi king hitam masih boleh lari. Cari checkmate.' : 'Itu bukan checkmate.';
  }
  if (goal === 'escape-move') return m.piece === 'k' ? '' : 'King selamat, tapi kali ni cuba lari dengan king.';
  if (goal === 'escape-block') return m.piece !== 'k' && !m.captured ? '' : m.piece === 'k' ? 'Itu lari. Kali ni halang dengan rook.' : 'Itu makan. Kali ni halang.';
  if (goal === 'escape-capture') return m.captured ? '' : 'King selamat, tapi ada cara lebih baik: makan piece yang check.';
  if (goal === 'castle') return /[kq]/.test(m.flags) ? '' : 'Itu bukan castling. Seret king dua petak ke tepi.';
  if (goal === 'promote') return !m.promotion ? 'Bawa pawn ke baris hujung.' : stage.need === 'capture' && !m.captured ? 'Rook hitam boleh makan queen baru kau. Promote sambil makan rook.' : '';
  if (goal === 'enpassant') return m.flags.includes('e') ? '' : 'Cuba makan pawn d5 dengan pawn kau: jalan ke d6.';
  if (goal === 'best') {
    if (!m.captured) return 'Kau tak makan apa-apa. Cari piece lawan untuk dimakan.';
    const best = Math.max(...new Chess(fen).moves({ verbose: true }).filter((x) => x.captured).map((x) => VALUE[x.captured] || 0));
    return VALUE[m.captured] >= best ? '' : `Itu ${NAME[m.captured]} (nilai ${VALUE[m.captured]}). Ada piece yang lebih mahal.`;
  }
  return '';
}
