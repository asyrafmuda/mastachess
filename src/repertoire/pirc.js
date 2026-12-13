// Pirc Defense (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-pirc', name: 'Repertoire: Pirc Defense (Hitam)', short: 'Pirc Defense', hero: 'b', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["pirc-kenal"], ["pirc-150", "pirc-aus"], ["pirc-bg5", "pirc-g3", "pirc-bd3"]],
    plan: ["Biar dia bina tengah dulu, lepas tu pukul dengan ...e5 atau ...c5.", "Bishop g7 tekan diagonal panjang. Jangan bagi dia tukar dengan Bh6 tanpa bayaran.", "Kalau dia castle queenside dan serang kingside, serang balik di queenside dengan ...b5 dan ...a5."],
    info: {
      moves: "1.e4 d6",
      vs: "1.e4",
      style: "Fleksibel",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Main ...d6, ...Nf6, ...g6 dan ...Bg7, castle, lepas tu pukul tengah Putih dengan ...e5 atau ...c5.",
      pros: ["Setup sama hampir setiap game", "Setup sama macam King's Indian lawan 1.d4", "Putih yang terlalu agresif boleh terlebih panjang"],
      cons: ["Putih dapat ruang besar di tengah", "Engine bagi Putih sedikit kelebihan dalam kebanyakan line", "Line agresif (150 Attack, Austrian) kena faham betul-betul"],
      fit: "Pemain King's Indian yang nak setup sama lawan 1.e4.",
    },
  },
  lessons: [
  {
    id: 'pirc-kenal', cat: 'rep-pirc', hero: 'b', name: 'Kenal Pirc: biar dia ambil tengah', opening: 'Pirc Defense, Asas', win: 'setup',
    idea: 'Main ...d6, ...Nf6, ...g6, ...Bg7 dan castle. Lepas tu tekan d4 dengan ...Bg4 dan ...Nc6, dan pukul dengan ...e5.',
    pgn: `1. e4 d6 {Pirc Defense: biar Putih ambil tengah dulu, lepas tu pukul dia.} 2. d4 Nf6 {Serang e4.} 3. Nc3 g6 4. Nf3 Bg7 {Bishop atas diagonal panjang.} 5. Be2 O-O 6. O-O Bg4 {Tekan knight f3 yang jaga d4.} 7. Be3 Nc6 {Tekan d4 lagi.} 8. Qd2 e5 {Pukul tengah.} 9. d5 Ne7 10. Rad1 Bd7 {Bishop undur. Sedia ...Ne8 dan ...f5.}`,
    note: 'Engine bagi Putih sedikit kelebihan, biasa dalam Pirc. Plan: ...Ne8, ...f5, macam King\'s Indian.',
  },
  {
    id: 'pirc-150', cat: 'rep-pirc', hero: 'b', name: 'Dia main 150 Attack: Be3 dan Qd2', opening: 'Pirc, 150 Attack', win: 'setup',
    idea: 'Lawan Be3 dan Qd2 (dia nak Bh6), serang queenside dulu dengan ...c6 dan ...b5.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 {150 Attack: Be3, Qd2, lepas tu Bh6 tukar bishop g7.} c6 {Sedia ...b5. Serang queenside dulu.} 5. Qd2 b5 6. f3 Nbd7 7. Nge2 Nb6 {Knight ke b6, sedia ...Nc4 atau ...b4.} 8. Ng3 Bg7 {Bishop keluar.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nc4 untuk tukar bishop e3, atau ...b4 halau knight c3. Kalau dia Bh6, tukar dan teruskan serangan queenside.',
  },
  {
    id: 'pirc-aus', cat: 'rep-pirc', hero: 'b', name: 'Dia main Austrian: 4.f4', opening: 'Pirc, Austrian Attack', win: 'setup',
    idea: 'Lawan f4, pukul tengah dengan ...c5. Lepas dxc5, ...Qa5 pin knight c3 dan ambil balik pawn.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. f4 {Austrian Attack: tiga pawn di tengah, sedia e5.} Bg7 5. Nf3 c5 {Pukul d4 terus.} 6. dxc5 Qa5 {Pin knight c3. Pawn e4 hilang pelindung, dan kau ambil balik c5.} 7. Bd3 Qxc5 8. Qe2 O-O 9. Be3 Qa5 10. O-O Bg4 {Semua piece keluar.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nc6 dan ...Nd7, tekan petak d4 dan e5.',
  },
  {
    id: 'pirc-bg5', cat: 'rep-pirc', hero: 'b', name: 'Dia main 4.Bg5', opening: 'Pirc Defense', win: 'setup',
    idea: 'Lawan Bg5 dan Qd2, halau bishop dengan ...h6 dan ...g5, lepas tu ...Nh5 kejar dia.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Bg5 Bg7 5. Qd2 {Sedia Bh6 untuk tukar bishop kau.} h6 6. Bh4 g5 7. Bg3 Nh5 {Kejar bishop g3. Sedia ...Nxg3 untuk dapat dua bishop.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Lepas ...Nxg3, kau ada dua bishop. Jangan castle kingside terlalu awal sebab pawn g dan h dah maju.',
  },
  {
    id: 'pirc-g3', cat: 'rep-pirc', hero: 'b', name: 'Dia main setup g3', opening: 'Pirc Defense', win: 'setup',
    idea: 'Lawan setup tenang dengan g3 dan Bg2, pukul tengah dengan ...e5, lepas tu ...c6 dan ...a5.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. g3 Bg7 5. Bg2 O-O 6. Nge2 e5 {Pukul tengah.} 7. h3 c6 8. a4 a5 {Hentikan pawn a dia.} 9. O-O Na6 {Knight ke a6, nanti ke b4 yang dijaga pawn a5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nb4, ...Re8 dan ...exd4 bila sesuai.',
  },
  {
    id: 'pirc-bd3', cat: 'rep-pirc', hero: 'b', name: 'Dia jaga e4 dengan 3.Bd3', opening: 'Pirc Defense', win: 'setup',
    idea: 'Lawan Bd3, tetap setup ...g6 dan ...Bg7. Lepas castle, ...Nc6 dan ...e5.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Bd3 {Dia jaga e4 dengan bishop.} g6 4. Nf3 Bg7 5. O-O O-O 6. c3 Nc6 {Tekan d4.} 7. Re1 e5 {Pukul tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nh5 dan ...f5, atau ...exd4 dan tekan fail e.',
  },
  ],
};
