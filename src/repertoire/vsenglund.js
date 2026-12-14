// Lawan Englund Gambit (Putih): 1.d4 e5 2.dxe5. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xengl', name: 'Repertoire: Lawan Englund Gambit (Putih)', short: 'Lawan Englund Gambit', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xen-kenal"], ["xen-qd5", "xen-nge7"], ["xen-d6", "xen-f6", "xen-d5"]],
    plan: ["Ambil pawn e5 dan jaga dia kalau senang. Kalau tak, develop dulu.", "Hati-hati dengan trap ...Qb4+ dan ...Qxb2. Jawab dengan Nc3, bukan Bc3.", "Develop laju: Nf3, Nc3, Bf4 atau Bg5. Pawn lebih kau cukup untuk menang."],
    info: {
      moves: "1.d4 e5 2.dxe5",
      vs: "1...e5",
      style: "Selamat",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Lawan Englund Gambit, makan pawn e5. Hitam cuba trap kau, jadi develop dengan selamat dan kenal trap utama dia.",
      pros: ["Kau pawn lebih dari awal", "Engine bagi Putih kelebihan dalam semua line", "Line pendek, senang hafal"],
      cons: ["Ada trap yang laju (6.Bc3?? ...Bb4)", "Kena sabar: jangan tamak ambil lebih banyak"],
      fit: "Semua pemain 1.d4.",
    },
  },
  lessons: [
  {
    id: 'xen-kenal', cat: 'rep-xengl', hero: 'w', name: 'Kenal: lawan 3...Qe7 dan ...Qxb2', opening: 'Englund Gambit', win: 'setup',
    idea: 'Makan e5, Nf3 jaga, Bf4 jaga lagi. Lepas ...Qb4+ Bd2 Qxb2, main Nc3 (bukan Bc3), Rb1 dan Nd5.',
    pgn: `1. d4 e5 {Englund Gambit: dia bagi pawn.} 2. dxe5 Nc6 3. Nf3 {Jaga pawn e5.} Qe7 {Serang e5 sekali lagi.} 4. Bf4 {Jaga e5 lagi.} Qb4+ {Check dan serang b2.} 5. Bd2 Qxb2 6. Nc3 {Jaga rook a1. Jangan 6.Bc3?? sebab ...Bb4 pin bishop.} Bb4 7. Rb1 Qa3 8. Nd5 {Serang bishop b4 dan pawn c7. Queen dia hampir terperangkap.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Nxb4 atau Nxc7+, lepas tu e3 dan Bd3. Line ni juga ada dalam bahagian Elak trap.',
  },
  {
    id: 'xen-qd5', cat: 'rep-xengl', hero: 'w', name: 'Dia main 4...d6', opening: 'Englund Gambit', win: 'setup',
    idea: 'Lawan 4...d6, makan exd6. Lepas ...Qf6, Qc1 jaga b2 dan bishop f4.',
    pgn: `1. d4 e5 2. dxe5 Nc6 3. Nf3 Qe7 4. Bf4 d6 {Dia bagi pawn kedua.} 5. exd6 Qf6 {Serang bishop f4 dan pawn b2.} 6. Qc1 {Jaga dua-dua. Buat masa ni kau dua pawn lebih.}`,
    note: 'Engine bagi Putih kelebihan. Plan: e3, Bd3 atau Nc3, dan castle.',
  },
  {
    id: 'xen-nge7', cat: 'rep-xengl', hero: 'w', name: 'Dia main 3...Nge7', opening: 'Englund Gambit', win: 'setup',
    idea: 'Lawan ...Nge7 dan ...Ng6, Nc3 dan Bg5 tukar bishop. Lepas tu knight lompat ke d5.',
    pgn: `1. d4 e5 2. dxe5 Nc6 3. Nf3 Nge7 {Knight nak ke g6 serang e5.} 4. Nc3 Ng6 5. Bg5 {Serang queen d8.} Be7 6. Bxe7 Qxe7 7. Nd5 {Serang queen dan c7.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Qd2, Qg5 dan tukar queen. Pawn lebih kau kekal.',
  },
  {
    id: 'xen-d6', cat: 'rep-xengl', hero: 'w', name: 'Dia main 2...d6', opening: 'Englund, Hartlaub-Charlick', win: 'setup',
    idea: 'Lawan 2...d6, makan exd6. Lepas ...Bxd6, develop Nf3 dan Nc3.',
    pgn: `1. d4 e5 2. dxe5 d6 {Bagi pawn untuk develop.} 3. exd6 Bxd6 4. Nf3 Nf6 5. Nc3 {Develop. Kau pawn lebih.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bg5, e3 atau g3, dan castle.',
  },
  {
    id: 'xen-f6', cat: 'rep-xengl', hero: 'w', name: 'Dia main 2...f6', opening: 'Englund, Soller', win: 'setup',
    idea: 'Lawan 2...f6, jangan makan. Main e4 ambil tengah, lepas tu Nf3 dan Bc4 tuju king dia.',
    pgn: `1. d4 e5 2. dxe5 f6 {Dia nak buka file f.} 3. e4 {Jangan makan. Ambil tengah.} Nc6 4. Nf3 fxe5 5. Bc4 {Bishop tuju king dia. Diagonal a2-g8 dah terbuka.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Ng5, castle dan Nc3. King dia lemah.',
  },
  {
    id: 'xen-d5', cat: 'rep-xengl', hero: 'w', name: 'Dia main 2...d5', opening: 'Englund Gambit', win: 'setup',
    idea: 'Lawan 2...d5, main e4. Lepas ...dxe4, tukar queen dengan check. King dia tak boleh castle.',
    pgn: `1. d4 e5 2. dxe5 d5 3. e4 {Pukul d5.} dxe4 4. Qxd8+ {Tukar queen.} Kxd8 5. Nc3 {Kejar pawn e4. King dia di tengah.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Bg5+, castle queenside dan Nxe4.',
  },
  ],
};
