// Anti-Nimzo (Hitam): bila Putih elak 3.Nc3. Bogo-Indian, Catalan dan Queen's Indian. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-anti', name: 'Repertoire: Anti-Nimzo, Bogo-Indian dan Catalan (Hitam)', short: 'Anti-Nimzo', hero: 'b', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["anti-kenal"], ["anti-nbd2", "anti-bxd2"], ["anti-g3", "anti-qid"]],
    plan: ["Lawan 3.Nf3, check dengan ...Bb4+ macam Nimzo (Bogo-Indian).", "Lepas tukar bishop, ...d6 dan ...e5 untuk ambil bahagian tengah.", "Lawan 3.g3 (Catalan), main ...d5, ...Be7, castle dan ambil pawn c4 bila sesuai."],
    info: {
      moves: "1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+",
      vs: "1.d4",
      extra: true,
      style: "Fleksibel",
      level: 2,
      theory: 2,
      pick: false,
      nick: "Anti-Nimzo",
      idea: "Untuk pemain Nimzo-Indian: bila Putih elak 3.Nc3 dengan 3.Nf3 atau 3.g3. Check dengan ...Bb4+ (Bogo-Indian), atau main ...d5 lawan Catalan.",
      pros: ["Idea sama dengan Nimzo: bishop ke b4", "Lengkapkan repertoire lawan 1.d4", "Solid"],
      cons: ["Engine bagi Putih sedikit kelebihan", "Lawan Catalan, kena tahu bila ambil dan jaga pawn c4"],
      fit: "Pemain Nimzo-Indian.",
    },
  },
  lessons: [
  {
    id: 'anti-kenal', cat: 'rep-anti', hero: 'b', name: 'Kenal Bogo-Indian: 4.Bd2 Qe7', opening: 'Bogo-Indian', win: 'setup',
    idea: 'Lawan 3.Nf3, check ...Bb4+. Lawan Bd2, ...Qe7 dan ...Nc6. Tukar bishop, lepas tu ...d6 dan ...e5.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nf3 {Elak Nimzo.} Bb4+ {Bogo-Indian: check juga.} 4. Bd2 Qe7 {Jaga bishop b4.} 5. g3 Nc6 6. Bg2 Bxd2+ 7. Nbxd2 d6 8. O-O O-O 9. e4 e5 {Lawan untuk tengah.} 10. d5 Nb8 {Undur. Knight ke d7 dan c5 nanti.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...a5, ...Na6 atau ...Nbd7, lepas tu ...Nc5.',
  },
  {
    id: 'anti-nbd2', cat: 'rep-anti', hero: 'b', name: 'Dia block dengan 4.Nbd2', opening: 'Bogo-Indian', win: 'setup',
    idea: 'Lawan 4.Nbd2, castle. Lawan a3, undur Be7. Lepas e4, ...d5, dan lawan e5, ...Nfd7 dan ...c5.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nf3 Bb4+ 4. Nbd2 O-O 5. a3 Be7 {Undur.} 6. e4 d5 {Pukul tengah.} 7. e5 Nfd7 8. Bd3 c5 {Pukul d4, macam French.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nc6, ...cxd4 dan ...Qb6.',
  },
  {
    id: 'anti-bxd2', cat: 'rep-anti', hero: 'b', name: 'Dia main 4.Bd2: tukar terus', opening: 'Bogo-Indian', win: 'setup',
    idea: 'Lawan 4.Bd2, boleh juga tukar terus. Castle, ...d5 dan ...Nbd7.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nf3 Bb4+ 4. Bd2 Bxd2+ 5. Qxd2 O-O 6. Nc3 d5 7. e3 Nbd7 {Setup QGD, solid.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...c6, ...b6 dan ...Bb7.',
  },
  {
    id: 'anti-g3', cat: 'rep-anti', hero: 'b', name: 'Dia main Catalan: 3.g3', opening: 'Catalan, Open', win: 'setup',
    idea: 'Lawan 3.g3, main ...d5, ...Be7 dan castle. Ambil ...dxc4. Lawan Qc2, ...a6 dan ...b5, lepas tu ...Bb7.',
    pgn: `1. d4 Nf6 2. c4 e6 3. g3 {Catalan: bishop ke g2.} d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4 {Ambil pawn.} 7. Qc2 a6 {Sedia ...b5.} 8. Qxc4 b5 {Kejar queen dengan tempo.} 9. Qc2 Bb7 {Bishop lawan bishop g2 di diagonal panjang.}`,
    note: 'Engine kata seimbang. Plan: ...Nbd7, ...c5 dan ...Rc8.',
  },
  {
    id: 'anti-qid', cat: 'rep-anti', hero: 'b', name: 'Pilihan lain: Queen\'s Indian', opening: "Queen's Indian", win: 'setup',
    idea: 'Lawan 3.Nf3, ada juga ...b6. Lawan g3, ...Ba6 tekan c4. Lepas b3, check ...Bb4+ dan undur ...Be7.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nf3 b6 {Queen's Indian: bishop ke b7 atau a6.} 4. g3 Ba6 {Tekan pawn c4.} 5. b3 Bb4+ {Check untuk ganggu.} 6. Bd2 Be7 {Undur. Bishop d2 Putih sekarang kurang aktif.} 7. Bg2 c6 {Sedia ...d5.}`,
    note: 'Engine kata seimbang. Plan: ...d5, ...Nbd7 dan castle.',
  },
  ],
};
