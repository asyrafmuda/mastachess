// Pelajaran middlegame dan strategi. Setiap posisi disemak dengan Stockfish (kedalaman 20):
// move tema dalam `ok` ialah move terbaik atau beza kurang 0.35 pawn dari yang terbaik.
// Format sama dengan src/basics.js. Jenis tambahan:
//   goal 'move' : buat salah satu move dalam `ok`. `why` ditunjuk lepas betul.
//   tap + fen   : tekan petak atas posisi sebenar (contoh: bishop mana yang baik).
export const STRATEGY = [
  {
    id: 'tengah', name: 'Kawal tengah', sub: 'Pawn di tengah', piece: 'pawn',
    intro: ['Petak tengah (d4, e4, d5, e5) paling penting. Piece di tengah kawal lebih banyak petak.', 'Bila piece dah keluar, tolak pawn tengah untuk buka game dan dapat ruang.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['d4'], fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5',
        text: 'Putih jalan. c3 dah sedia. Bina pusat yang kuat dengan pawn.', hint: 'Pawn mana yang boleh sertai e4 di tengah, dengan sokongan c3?',
        why: 'd4 serang e5 dan buka jalan bishop c1. Putih dapat dua pawn di tengah.' },
      { kind: 'goal', goal: 'move', ok: ['e5'], fen: 'r1b2rk1/pp1nqppp/2p1p3/8/2BP4/2R1PN2/PP3PPP/3Q1RK1 b - - 0 12',
        text: 'Hitam jalan. Posisi Hitam sempit dan bishop c8 terkurung. Bebaskan dengan pawn tengah.', hint: 'Pawn e6 tu menghalang bishop c8. Tolak dia dua petak.',
        why: '...e5 pukul pusat Putih dan buka diagonal bishop c8. Ni cara klasik bebaskan posisi Queen\'s Gambit Declined.' },
    ],
  },
  {
    id: 'castleplan', name: 'King selamat dulu', sub: 'Castle bila piece dah keluar', piece: 'king',
    intro: ['King di tengah senang kena serang bila game terbuka.', 'Bila knight dan bishop dah keluar, castle. King selamat di tepi dan rook masuk ke tengah.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['O-O'], fen: 'r1bqk2r/ppp1bppp/2np1n2/4p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6',
        text: 'Putih jalan. Knight dan bishop kingside dah keluar. Langkah seterusnya?', hint: 'King masih di e1. Laluan ke g1 dah kosong.',
        why: 'Castle: king selamat di g1 dan rook h1 terus masuk main.' },
      { kind: 'goal', goal: 'move', ok: ['O-O'], fen: 'r2qk2r/pp1nbppp/2p1pn2/8/3P1B2/3Q1NN1/PPP2PPP/R3R1K1 b kq - 5 11',
        text: 'Hitam jalan. Rook Putih dah di e1, fail e mungkin terbuka. Selamatkan king.', hint: 'King hitam masih di e8, betul-betul atas fail e.',
        why: 'Castle sebelum fail e terbuka. King selamat dan rook f8 boleh ke d8 atau e8.' },
    ],
  },
  {
    id: 'outpost', name: 'Outpost', sub: 'Rumah kuat untuk knight', piece: 'knight',
    intro: ['Outpost: petak yang pawn lawan dah tak boleh serang. Knight kat situ susah dihalau.', 'Cari petak macam ni di depan pawn lawan, kat tengah papan, dan disokong pawn kau sendiri.'],
    stages: [
      { kind: 'tap', sq: 'd5', fen: 'r2q1rk1/1p1nbppp/p2p4/4p3/4P3/2N1B3/PPP2PPP/R2Q1RK1 w - - 0 14',
        text: 'Pawn c dan e Hitam dah tak boleh jaga satu petak penting di tengah. Tekan petak tu.', why: 'd5! Pawn hitam di d6 dan e5 tak boleh serang d5, dan pawn e4 Putih sokong dia.' },
      { kind: 'goal', goal: 'move', ok: ['Nd5'], fen: 'r2q1rk1/1p1nbppp/p2p4/4p3/4P3/2N1B3/PPP2PPP/R2Q1RK1 w - - 0 14',
        text: 'Sekarang letak knight kat outpost tu.', hint: 'Knight c3 boleh terus lompat ke petak tu.',
        why: 'Knight d5 kawal c7, e7, f6 dan b6. Hitam takde pawn untuk halau dia.' },
    ],
  },
  {
    id: 'failterbuka', name: 'Fail terbuka', sub: 'Rook di jalan kosong', piece: 'rook',
    intro: ['Rook kuat bila takde pawn di depan dia. Fail yang takde pawn langsung dipanggil fail terbuka.', 'Siapa letak rook di fail terbuka dulu, dia yang kawal. Lepas tu rook boleh masuk ke baris ke-7 lawan.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Rad1', 'Rfd1'], fen: 'r4rk1/ppq2ppp/2p1b3/4p3/4P3/4B3/PPP1QPPP/R4RK1 w - - 0 16',
        text: 'Putih jalan. Satu fail dah terbuka sepenuhnya. Letak rook kat situ.', hint: 'Fail mana yang takde pawn langsung?',
        why: 'Fail d terbuka. Rook d1 kawal fail tu dan cuba masuk ke d7.' },
      { kind: 'goal', goal: 'move', ok: ['Rd7'], fen: '2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 25',
        text: 'Rook kau dah kawal fail d. King kau ada lubang di h2, jadi selamat. Masuk ke baris ke-7.', hint: 'Baris ke-7 Hitam penuh dengan pawn yang belum gerak.',
        why: 'Rook di baris ke-7 serang pawn b7 dan f7, dan kurung king hitam di baris belakang.' },
    ],
  },
  {
    id: 'bishop', name: 'Bishop baik dan jahat', sub: 'Tengok warna pawn', piece: 'bishop',
    intro: ['Bishop jahat: pawn sendiri berdiri atas petak warna sama dengan bishop, jadi bishop terhalang.', 'Bishop baik: pawn sendiri atas warna lain, jadi jalan bishop terbuka. Bila boleh, tukar bishop jahat kau.'],
    stages: [
      { kind: 'tap', sq: 'e3', fen: 'r1bq1rk1/pp2npbp/3p2p1/2pPp3/2P1P3/2N1B3/PP2BPPP/R2Q1RK1 w - - 0 10',
        text: 'Pawn Putih di c4, d5 dan e4 semua atas petak cerah. Tekan bishop Putih yang BAIK.', why: 'Bishop e3 atas petak gelap, jadi pawn cerah tak halang dia. Bishop e2 pula terhalang oleh pawn sendiri.' },
      { kind: 'tap', sq: 'g7', fen: 'r1bq1rk1/pp2npbp/3p2p1/2pPp3/2P1P3/2N1B3/PP2BPPP/R2Q1RK1 w - - 0 10',
        text: 'Pawn Hitam di c5, d6 dan e5 semua atas petak gelap. Tekan bishop Hitam yang JAHAT.', why: 'Bishop g7 atas petak gelap, sama warna dengan pawn d6 dan e5. Jalan dia tersekat.' },
    ],
  },
  {
    id: 'terpencil', name: 'Pawn terpencil', sub: 'Sekat dan serang', piece: 'pawn',
    intro: ['Pawn terpencil: takde pawn kawan di fail sebelah, jadi takde pawn boleh jaga dia.', 'Cara lawan: letak knight betul-betul depan pawn tu. Pawn tak boleh jalan, dan takde pawn boleh halau knight.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Nd4'], fen: 'r2q1rk1/pp2bppp/2n2n2/3p4/8/2N1PN2/PP2BPPP/R2Q1RK1 w - - 0 11',
        text: 'Pawn d5 Hitam terpencil. Sekat dia dengan knight.', hint: 'Petak tepat depan pawn d5 ialah d4.',
        why: 'Knight d4 sekat pawn d5. Tiada pawn hitam boleh halau knight ni, dan dari sini dia tekan c6 dan e6.' },
    ],
  },
  {
    id: 'passed', name: 'Passed pawn', sub: 'Mesti ditolak', piece: 'pawn',
    intro: ['Passed pawn: takde pawn lawan boleh halang atau makan dia dalam perjalanan ke queen.', 'Passed pawn mesti ditolak. Lawan terpaksa guna piece untuk halang, dan piece tu jadi pasif.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['d7'], fen: '2r3k1/5ppp/3P4/8/8/8/5PPP/3R2K1 w - - 0 30',
        text: 'Pawn d6 dah lepas. Langkah seterusnya?', hint: 'Satu petak lagi sebelum baris ke-8.',
        why: 'd7 ancam d8=Q. Rook hitam terpaksa duduk di baris 8 untuk jaga, dan king dia jauh.' },
    ],
  },
  {
    id: 'planlondon', name: 'Plan London', sub: 'Knight ke e5', piece: 'knight',
    intro: ['Lepas setup London siap (d4, Bf4, e3, Nf3, Bd3, c3, Nbd2), plan utama ialah knight ke e5.', 'Knight e5 kawal tengah. Lepas tu f4 sokong dia, dan queen atau rook boleh ikut serang kingside.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Ne5'], fen: 'r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 0 9',
        text: 'Putih jalan. Setup London dah siap. Jalankan plan utama.', hint: 'Knight f3 ada satu petak hebat di tengah.',
        why: 'Ne5: knight kat tengah, disokong pawn d4. Plan seterusnya f4 dan castle, lepas tu serang kingside.' },
    ],
  },
  {
    id: 'plancaro', name: 'Plan Caro-Kann Advance', sub: 'Pukul rantai dengan ...c5', piece: 'pawn',
    intro: ['Dalam Caro-Kann Advance, Putih ada rantai pawn d4 dan e5.', 'Plan Hitam: pukul pangkal rantai (d4) dengan ...c5. Kalau pangkal jatuh, rantai tu lemah.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['c5'], fen: 'rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5',
        text: 'Hitam jalan. Pawn d4 dan e5 Putih ialah rantai. Pukul pangkal dia.', hint: 'Pangkal rantai ialah d4. Pawn c6 boleh serang dia.',
        why: '...c5 serang d4, pangkal rantai pawn Putih. Ni idea utama Hitam lawan Advance.' },
    ],
  },
  {
    id: 'ugutan', name: 'Tanya: apa lawan nak buat?', sub: 'Semak ugutan dulu', piece: 'queen',
    intro: ['Sebelum setiap move, tanya satu soalan: kalau lawan dapat jalan sekali lagi, apa dia akan buat?', 'Kalau dia ada ugutan (makan piece, mate, fork), urus ugutan tu dulu. Baru buat plan kau.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['O-O'], fen: 'r1b1k2r/pppp1ppp/2n5/2b1p3/2B1P1q1/2NP1N2/PPP2PPP/R2QK2R w KQkq - 0 7',
        text: 'Putih jalan. Queen Hitam di g4 ugut makan pawn g2, lepas tu rook h1. Urus ugutan tu dengan move yang juga bagus untuk kau.', hint: 'Kalau king kau ada di g1, siapa yang jaga g2?',
        why: 'Castle: king selamat dan sekarang jaga g2. Rook h1 pun dah tak boleh dimakan.' },
      { kind: 'goal', goal: 'move', ok: ['Be2', 'Bd3', 'Bb3', 'Bb5'], fen: 'r1bq1rk1/ppp2ppp/3p1n2/4n3/2B1P3/2N5/PPP2PPP/R1BQ1RK1 w - - 0 8',
        text: 'Putih jalan. Hitam baru main ...Ne5. Apa yang knight tu serang?', hint: 'Tengok petak yang knight e5 boleh lompat. Ada bishop kau di situ.',
        why: 'Knight e5 serang bishop c4. Undurkan bishop ke petak selamat dulu, baru teruskan plan.' },
    ],
  },
  {
    id: 'backrank', name: 'Awas back rank', sub: 'Buka lubang untuk king', piece: 'king',
    intro: ['King yang castle di belakang tiga pawn tak boleh lari. Satu rook atau queen di rank 1 terus mate.', 'Sebelum serang, buka satu lubang untuk king (h3, g3 atau h4). Pemain kuat buat ni bila ada masa senang.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['g3', 'g4', 'h3', 'h4', 'Kf1'], fen: '2r3k1/5ppp/p3p3/1p6/8/1P2P3/P4PPP/3R2K1 w - - 0 1',
        text: 'Putih jalan. Rook d7 nampak hebat, tapi tunggu: apa jadi pada king kau kalau rook kau tinggalkan rank 1?', hint: 'Kalau Rd7, Hitam main ...Rc1+ dan king kau takde petak. Beri king kau satu petak dulu.',
        why: 'Sekarang king ada petak lari. Kalau terus Rd7?, ...Rc1+ Rd1 Rxd1# ialah mate back rank.' },
    ],
  },
  {
    id: 'rank7', name: 'Rook di rank 7', sub: 'Serang pawn dari tepi', piece: 'rook',
    intro: ['Rank 7 (rank 2 untuk Hitam) penuh dengan pawn lawan yang belum jalan. Rook di sana serang semuanya dari tepi.', 'Rook di rank 7 juga kurung king lawan di rank 8.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Rd7'], fen: 'r5k1/1p3ppp/p7/8/8/1P6/P4PPP/3R2K1 w - - 0 1',
        text: 'Putih jalan. Fail d terbuka. Bawa rook ke tempat paling aktif.', hint: 'Fail d kosong sampai ke rank 7 Hitam.',
        why: 'Rd7 serang b7 dan f7 sekali gus, dan kurung king Hitam. Rook Hitam di a8 terhalang pawn a6, jadi dia tak boleh terus check di rank 1.' },
    ],
  },
  {
    id: 'teruk', name: 'Baiki piece paling teruk', sub: 'Knight di tepi, bawa ke tengah', piece: 'knight',
    intro: ['Bila tak tahu nak buat apa, cari piece kau yang paling tak berguna, dan bawa dia ke petak yang lebih baik.', 'Knight di tepi papan kawal sikit petak. "Knight di tepi, susah hati."'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Nc2', 'Nb1'], fen: 'r2q1rk1/pp2bppp/2n1pn2/3p4/3P4/N1P1PN2/PP3PPP/R2QKB1R w KQ - 0 9',
        text: 'Putih jalan. Mana piece Putih yang paling teruk? Mula baiki dia.', hint: 'Knight a3 di tepi dan tak buat apa-apa. Dari mana dia boleh ke tengah?',
        why: 'Knight a3 kena balik ke tengah: Nc2 lepas tu ke e3 atau b4, kawal petak penting. Setiap piece kena ada kerja.' },
    ],
  },
  {
    id: 'tukar', name: 'Menang material? Tukar piece', sub: 'Kurangkan piece, senang menang', piece: 'rook',
    intro: ['Bila kau lebih piece, setiap tukar buat kelebihan kau lebih besar. Satu knight lebih dalam endgame mudah menang.', 'Piece lawan yang tinggal ialah peluang dia untuk serang balik. Tukar piece dia, bukan pawn.'],
    stages: [
      { kind: 'goal', goal: 'move', ok: ['Rxc8+'], fen: '2r3k1/5ppp/p3b3/1p6/8/1P2B1N1/P4PPP/2R3K1 w - - 0 1',
        text: 'Putih jalan. Putih lebih satu knight. Rook dua-dua berdepan di fail c. Apa yang paling mudah?', hint: 'Tukar rook. Hitam terpaksa balas makan.',
        why: 'Rxc8+ Bxc8: rook hilang, Putih masih lebih knight dan Hitam dah takde rook untuk ganggu. Lepas ni bawa king ke tengah dan menang.' },
    ],
  },
];
