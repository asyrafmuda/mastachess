// King's Gambit (Putih): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-kg', name: "Repertoire: King's Gambit (Putih)", short: "King's Gambit", hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["kg-kenal"], ["kg-g5", "kg-nf6"], ["kg-bc5", "kg-falk", "kg-be7"]],
    plan: ["Ambil balik pawn f4 bila sempat: dengan d4 dan Bxf4, atau tekan dia dengan rook f1.", "Castle cepat. Rook f1 dan bishop c4 sama-sama tekan f7.", "Kalau Hitam tolak gambit, main c3 dan d4 untuk bina centre besar."],
    info: {
      moves: "1.e4 e5 2.f4",
      style: "Agresif",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Bagi pawn f untuk buka tengah dan fail f. Kalau Hitam ambil, kau dapat centre dan develop dengan laju.",
      pros: ["Game tajam dari move kedua, banyak peluang taktik", "Ramai pemain Hitam tak biasa menghadapinya", "Fail f terbuka untuk rook bila kau castle"],
      cons: ["Engine kata 2.f4 bagi Hitam sedikit kelebihan", "King kau lebih terdedah", "Hitam yang tahu teori boleh pulangkan pawn dan sama rata"],
      fit: "Pemain 1.e4 yang suka serang dan sanggup ambil risiko.",
    },
  },
  lessons: [
  {
    id: 'kg-kenal', cat: 'rep-kg', hero: 'w', name: "Kenal King's Gambit: bagi pawn f", opening: "King's Gambit, Asas", win: 'setup',
    idea: 'Bagi pawn f4. Lepas ...exf4, main Nf3 dulu untuk halang ...Qh4+, lepas tu develop laju dan castle.',
    pgn: `1. e4 e5 2. f4 {King's Gambit: bagi pawn f untuk buka tengah dan fail f.} exf4 {Dia ambil.} 3. Nf3 {Halang ...Qh4+ dan sedia d4.} d5 {Jawapan moden: pulangkan pawn untuk develop.} 4. exd5 Nf6 5. Bb5+ {Check dulu sebelum dia sempat ...Nxd5.} c6 6. dxc6 bxc6 7. Bc4 {Bishop tuju f7.} Nd5 8. O-O {Castle. Fail f dah separuh terbuka untuk rook.} Bd6 9. Nc3 {Cabar knight d5 yang kuat.}`,
    note: 'Engine bagi Putih sedikit kelebihan dalam line ni. Plan: Nxd5 atau d4, lepas tu rook f1 tekan pawn f4.',
  },
  {
    id: 'kg-g5', cat: 'rep-kg', hero: 'w', name: 'Dia pegang pawn dengan ...g5', opening: "King's Gambit, Kieseritzky", win: 'setup',
    idea: 'Lawan ...g5, pukul terus dengan h4. Lepas ...g4, knight lompat ke e5.',
    pgn: `1. e4 e5 2. f4 exf4 3. Nf3 g5 {Pegang pawn f4.} 4. h4 {Pukul pawn g5 terus.} g4 5. Ne5 {Kieseritzky: knight lompat ke tengah.} d6 {Halau knight.} 6. Nxg4 {Makan balik satu pawn.} Nf6 7. Nxf6+ Qxf6 8. Nc3 {Develop. Pawn f4 dia lemah.}`,
    note: 'Engine kata seimbang. Plan: d4 dan ambil balik pawn f4. Kalau dia main 5...Nf6 (bukan ...d6): 6.d4 d6 7.Nd3 Nxe4 8.Bxf4. Line tu engine bagi Hitam sedikit kelebihan.',
  },
  {
    id: 'kg-nf6', cat: 'rep-kg', hero: 'w', name: 'Dia serang e4 dengan 3...Nf6', opening: "King's Gambit, Schallopp", win: 'setup',
    idea: 'Lawan 3...Nf6, tolak e5 untuk halau knight ke h5, lepas tu d4, Be2 dan castle.',
    pgn: `1. e4 e5 2. f4 exf4 3. Nf3 Nf6 {Serang e4.} 4. e5 {Tolak, halau knight.} Nh5 {Knight ke tepi untuk jaga pawn f4.} 5. d4 d5 6. Be2 {Sedia castle.} Be7 7. O-O {Castle. Lepas ni Ne1 atau Nc3, dan ambil balik pawn f4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Trap: kalau dia main 5...d6 6.Qe2 Be7?, 7.exd6 Qxd6 8.Qb5+! check dan serang knight h5 sekali. Kau menang knight.',
  },
  {
    id: 'kg-bc5', cat: 'rep-kg', hero: 'w', name: 'Dia tolak gambit: 2...Bc5', opening: "King's Gambit Declined", win: 'setup',
    idea: 'Bila dia tak ambil dan main ...Bc5, main Nf3, c3 dan d4 untuk halau bishop dan bina centre.',
    pgn: `1. e4 e5 2. f4 Bc5 {Tolak gambit. Bishop halang kau castle.} 3. Nf3 d6 4. c3 {Sedia d4 untuk halau bishop.} Nf6 5. fxe5 {Sekarang baru tukar.} dxe5 6. d4 exd4 7. cxd4 Bb4+ 8. Bd2 Bxd2+ 9. Nbxd2 {Pawn d4 dan e4 kau kuat di tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bd3, castle, lepas tu e5 atau d5 untuk tolak dia ke belakang.',
  },
  {
    id: 'kg-falk', cat: 'rep-kg', hero: 'w', name: 'Falkbeer: dia balas 2...d5', opening: "King's Gambit, Falkbeer", win: 'setup',
    idea: 'Lawan 2...d5, makan exd5. Kalau dia tolak ...e4, pukul dengan d3 dan pin knight e4 dengan Qe2.',
    pgn: `1. e4 e5 2. f4 d5 {Falkbeer Countergambit: dia balas dengan gambit juga.} 3. exd5 e4 {Pawn e4 sempitkan kau.} 4. d3 {Pukul pawn e4 terus.} Nf6 5. dxe4 Nxe4 6. Nf3 Bc5 7. Qe2 {Pin knight e4 dengan king dia.} Bf5 8. Nc3 {Serang knight e4 lagi.}`,
    note: 'Engine bagi Putih kelebihan, sebab kau lebih satu pawn (d5). Plan: Be3 untuk tukar bishop c5, dan jaga pawn d5.',
  },
  {
    id: 'kg-be7', cat: 'rep-kg', hero: 'w', name: 'Dia main 3...Be7 dan ...Bh4+', opening: "King's Gambit, Cunningham", win: 'setup',
    idea: 'Lawan ...Bh4+, main Kf1. Jangan g3: lepas ...fxg3, line ke king kau terbuka.',
    pgn: `1. e4 e5 2. f4 exf4 3. Nf3 Be7 {Cunningham. Sedia ...Bh4+.} 4. Bc4 {Bishop tuju f7.} Bh4+ {Check.} 5. Kf1 {King ke f1. Jangan 5.g3?, sebab ...fxg3 buka line ke king kau.} d6 6. d4 Bg5 {Bishop undur supaya knight f3 tak makan dia.} 7. h4 {Halau bishop g5 dari pawn f4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. King di f1 nampak pelik, tapi selamat. Plan: Nc3, lepas tu ambil balik pawn f4 dengan Bxf4.',
  },
  ],
};
