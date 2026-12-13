// Vienna Game: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-vienna', name: 'Repertoire: Vienna Game (Putih)', short: 'Vienna Game', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["vi-kenal"], ["vi-gambit", "vi-symm"], ["vi-gambit-pin", "vi-gambit-center", "vi-declined", "vi-central", "vi-fork"]],
    plan: ["Dalam gambit, ambil balik pawn f4 dengan Bxf4 dan guna f-file untuk serangan.", "Pawn e5 kau tekan lawan. Sokong dengan d4 dan Nf3.", "Castle queenside kadang-kadang bagus bila tengah tertutup, lepas tu serang kingside dengan g4 dan h4."],
    info: {
      moves: "1.e4 e5 2.Nc3",
      style: "Agresif",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Knight ke c3 dulu, lepas tu f4 (Vienna Gambit) untuk buka f-file dan serang kingside.",
      pros: ["Ramai lawan level club tak biasa dengan Vienna", "Serangan cepat kat kingside bila f-file terbuka", "Fleksibel: boleh main gambit f4 atau setup tenang"],
      cons: ["f4 lemahkan king kau sendiri", "Kalau Hitam tahu balas ...d5, posisi jadi sama rata", "Hanya jadi kalau Hitam balas 1...e5"],
      fit: "Pemain agresif yang suka serang, terutama dalam blitz.",
    },
  },
  lessons: [
  {
    id: 'vi-kenal', cat: 'rep-vienna', hero: 'w', name: "Kenal Vienna: knight dulu, f4 kemudian", opening: "Vienna Game, Asas", win: 'setup',
    idea: "Vienna main Nc3 dulu supaya pawn f masih bebas. Lepas tu f4 serang e5 dan buka f-file untuk serangan.",
    pgn: `1. e4 e5 2. Nc3 {Vienna: knight dulu, bukan Nf3. Pawn f masih bebas untuk f4.} Nf6 {Lawan serang e4.} 3. f4 {Vienna Gambit: serang e5. Buka f-file untuk serangan.} exf4 {Lawan makan.} 4. e5 {Halau knight f6.} Ng8 {Knight balik rumah. Kau dapat ruang dan lebih develop.} 5. Nf3 {Develop dan halang ...Qh4+. Lepas ni d4 dan ambil balik pawn f4.}`,
    note: "Plan: d4, Bxf4 dan castle. Lawan dah buang masa dengan knight, jadi kau lebih develop.",
  },
  {
    id: 'vi-gambit', cat: 'rep-vienna', hero: 'w', name: 'Gambit: line biasa', opening: 'Vienna Gambit', win: 'setup',
    idea: 'Lepas f4 dan e5, knight f6 dia kena balik ke g8. Ambil centre dengan d4, guna e-file, ambil balik pawn f4 nanti.',
    pgn: `1. e4 e5 2. Nc3 {Vienna Game. Sokong e4, sedia f4.} Nf6 3. f4 {Vienna Gambit. Serang e5.} exf4?! {Makan, tapi Hitam lebih baik main 3...d5.} 4. e5 {Halau knight f6.} Ng8 {Balik rumah.} 5. Nf3 d6 6. d4 {Centre besar dan development laju.} dxe5 7. Qe2 {Queen ke e-file. King dia masih kat e8.} Be7 8. Qxe5 {Ambil balik pawn, queen aktif.} Nc6 9. Bb5 {Pin knight c6. Lepas ni Bxf4 ambil balik pawn kedua dan castle queenside.}`,
    note: 'Kalau dia main tepat (3...d5), tengok line Gambit Declined. Dalam line ni engine bagi kau kelebihan kecil dan development lebih laju.',
  },
  {
    id: 'vi-gambit-pin', cat: 'rep-vienna', hero: 'w', name: 'Gambit: ...Nc6 dan ...Bd6', opening: 'Vienna Gambit', win: 'setup',
    idea: 'Ambil balik pawn f4 dengan bishop, castle queenside, dan semua piece kau aim ke tengah.',
    pgn: `1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Ng8 5. Nf3 d6 6. d4 dxe5 7. Qe2 Nc6 {Develop, tapi king masih atas e-file.} 8. Bxf4 {Ambil balik pawn f4.} Bd6? {Jaga e5, tapi line d dan e jadi bahaya untuk dia. Lebih baik 8...Bb4.} 9. O-O-O {Rook terus ke d-file. Engine bagi kau sekitar +2.}`,
    note: 'Lepas O-O-O, cari dxe5 atau Nxe5: banyak piece dia berdiri atas d-file dan e-file.',
  },
  {
    id: 'vi-gambit-center', cat: 'rep-vienna', hero: 'w', name: 'Gambit: ...Bb4 pin', opening: 'Vienna Gambit', win: 'setup',
    idea: 'Bila dia pin dengan ...Bb4, tolak d5 dan Qd4. Centre besar kau tolak piece dia ke belakang.',
    pgn: `1. e4 e5 2. Nc3 Nf6 3. f4 exf4 4. e5 Ng8 5. Nf3 Nc6 6. d4 Bb4 {Pin knight c3.} 7. d5 {Tolak, halau knight c6.} Nce7 8. Qd4 {Serang bishop b4 dan pawn f4, sambil jaga e5.} Bxc3+ 9. bxc3 {Pawn rosak sikit, tapi centre besar dan dua bishop. Engine bagi kau kelebihan.}`,
    note: 'Lepas ni ambil balik pawn f4 dengan Qxf4 atau Bxf4, dan tolak d6 bila sesuai.',
  },
  {
    id: 'vi-declined', cat: 'rep-vienna', hero: 'w', name: 'Gambit: dia balas ...d5', opening: 'Vienna Gambit Declined', win: 'setup',
    idea: 'Lawan main tepat dengan ...d5. Tukar, ambil centre dengan d4, rook ke b-file.',
    pgn: `1. e4 e5 2. Nc3 Nf6 3. f4 d5 {Cara terbaik untuk Hitam: buka centre.} 4. fxe5 Nxe4 5. Nf3 {Develop dan jaga e5.} Nxc3 6. bxc3 Bg4 {Pin knight f3.} 7. d4 {Centre kukuh.} c5 8. Rb1 {Rook ke b-file yang terbuka, serang b7.} b6? {Jaga b7, tapi diagonal a4–e8 terbuka. Lebih baik 8...Qd7.} 9. Bb5+ {Check. Dia susah nak block dengan selesa.}`,
    note: 'Lepas 9...Bd7, tolak e6! Pawn ni buka line ke king dia. Engine bagi kau sekitar +1.5.',
  },
  {
    id: 'vi-symm', cat: 'rep-vienna', hero: 'w', name: 'Simetri (...Nc6, ...Bc5)', opening: 'Vienna Game', win: 'setup',
    idea: 'Lawan tiru setup kau. Develop Bc4 dan d3, lepas tu f4 untuk buka f-file.',
    pgn: `1. e4 e5 2. Nc3 Nc6 3. Bc4 {Bishop aim f7.} Bc5 4. d3 {Jaga e4.} Nf6 5. f4 {Pukul e5. Macam King's Gambit, tapi lebih selamat sebab piece dah keluar.}`,
    note: 'Lepas ...exf4, ambil balik dengan Bxf4 dan castle. f-file terbuka jadi laluan rook kau ke f7.',
  },
  {
    id: 'vi-central', cat: 'rep-vienna', hero: 'w', name: 'Dia main ...d6', opening: 'Vienna Game', win: 'setup',
    idea: 'Bila dia main pasif dengan ...d6, buka centre dengan d4. Queen ke e3, castle queenside, lepas tu serang kingside.',
    pgn: `1. e4 e5 2. Nc3 d6 {Pasif.} 3. d4 {Buka centre terus.} exd4 4. Qxd4 {Queen di tengah.} Nc6 {Kejar queen.} 5. Qe3 {Undur ke e3. Queen masih aktif atas e-file.} Nf6 6. Bd2 Be7 7. O-O-O {Castle queenside. Plan: f4 dan serang kingside dengan pawn.}`,
    note: 'Engine bagi kau kelebihan kecil. Plan selepas O-O-O: f4, Nf3, kadang g4 untuk serangan pawn.',
  },
  {
    id: 'vi-fork', cat: 'rep-vienna', hero: 'w', name: 'Fork trick (...Bc5)', opening: 'Vienna Game', win: 'setup',
    idea: 'Bila dia main ...Bc5, Nxe5! dan d4 fork. Kau dapat balik piece dengan centre yang kuat.',
    pgn: `1. e4 e5 2. Nc3 Bc5 3. Nf3 Nc6 4. Nxe5! {Fork trick. Sac knight sekejap.} Nxe5 5. d4 {Fork bishop c5 dan knight e5. Kau dapat balik piece.} Bxd4? {Lebih baik 5...Bd6.} 6. Qxd4 {Queen ambil balik, dan sekarang serang knight e5 dan pawn g7 sekali gus. Engine bagi kau hampir +2.}`,
    note: 'Kalau dia main 5...Bd6 (terbaik), main dxe5 Bxe5, lepas tu Bd3 atau Qd3 dan castle. Kau tetap selesa.',
  },
  ],
};
