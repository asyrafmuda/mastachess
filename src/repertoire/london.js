// London System: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-london', name: 'Repertoire: London (Putih)', short: 'London System', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["lo-kenal"], ["lo-main", "lo-center"], ["lo-qb6", "lo-symm", "lo-nc6", "lo-kid", "lo-poison", "lo-dutch", "lo-qid"]],
    plan: ["Knight lompat ke e5, disokong pawn d4 dan f4 nanti. Dari e5 dia tekan f7 dan c6.", "Kalau lawan castle kingside, serang dengan h4 dan h5, terutama bila h-file terbuka lepas Bxg3 hxg3.", "Kalau lawan main ...c5 dan tukar cxd4, makan dengan exd4. Petak e5 kekal milik kau."],
    info: {
      moves: "1.d4 d5 2.Bf4",
      style: "Solid",
      level: 1,
      theory: 1,
      pick: true,
      idea: "Satu setup untuk hampir semua jawapan Hitam: d4, Bf4, e3, Nf3, Bd3, c3, Nbd2. Lepas tu serang dengan Ne5 dan f4, atau buka centre dengan e4.",
      pros: ["Setup sama hampir setiap game, jadi sikit je nak hafal", "Jarang kena trap awal, struktur pawn kukuh", "Jimat masa kat jam, sesuai untuk rapid dan blitz"],
      cons: ["Kalau main pasif, Hitam senang dapat posisi sama rata", "Kurang latihan game terbuka dan taktik awal", "Kena tahu jawab ...Qb6 yang serang b2"],
      fit: "Pemain baru, dan sesiapa yang tak suka hafal teori.",
    },
  },
  lessons: [
  {
    id: 'lo-kenal', cat: 'rep-london', hero: 'w', name: "Kenal London: rumah setiap piece", opening: "London System, Asas", win: 'setup',
    idea: "London ialah setup: piece kau pergi ke petak yang sama hampir setiap game. Hafal rumah dia, bukan line panjang.",
    pgn: `1. d4 {Pawn tengah dulu. Pawn d4 kawal e5 dan c5.} d5 {Lawan pun ambil tengah.} 2. Bf4 {Ciri utama London: bishop keluar SEBELUM e3. Kalau e3 dulu, bishop ni terkurung.} Nf6 {Lawan develop knight dan kawal e4.} 3. e3 {Sokong d4 dan buka jalan untuk bishop f1.} e6 {Lawan buka jalan untuk bishop f8.} 4. Nf3 {Knight ke petak terbaik dia. Kawal e5.} c5 {Lawan serang d4 dari tepi. Ini plan biasa Hitam lawan London.} 5. c3 {Jawapan standard: sokong d4 dengan pawn. Segitiga pawn c3, d4, e3 susah dipecahkan.} Nc6 {Lawan tambah tekanan pada d4.} 6. Nbd2 {Knight ke d2, bukan c3, sebab petak c3 dah ada pawn. Dari d2 dia boleh ke e5 atau f3.} Bd6 {Lawan nak tukar bishop dia dengan bishop f4 kau.} 7. Bg3 {Undur ke g3. Kalau dia tukar ...Bxg3, kau makan dengan hxg3 dan h-file terbuka untuk rook kau.} O-O {Lawan castle.} 8. Bd3 {Setup siap: d4, Bf4/g3, e3, Nf3, c3, Nbd2, Bd3. Lepas ni castle.}`,
    note: "Rumah piece London: pawn d4, e3, c3. Bishop f4 dan d3. Knight f3 dan d2. Lepas tu castle. Ulang setup ni sampai jadi automatik.",
  },
  {
    id: 'lo-main', cat: 'rep-london', hero: 'w', name: 'Main line', opening: 'London System', win: 'setup',
    idea: 'Setup sama setiap game: d4, Bf4, e3, Nf3, Bd3, c3, Nbd2. Kalau dia offer tukar bishop dengan ...Bd6, undur ke g3.',
    pgn: `1. d4 d5 2. Bf4 {Bishop keluar sebelum e3 kurung dia. Ciri utama London.} Nf6 3. e3 {Kukuhkan d4, buka jalan bishop f1.} e6 4. Nf3 Bd6 {Dia offer tukar bishop gelap.} 5. Bg3 {Jangan tukar. Biar dia yang makan: kalau ...Bxg3, hxg3 buka h-file untuk rook kau.} O-O 6. Bd3 {Bishop aim h7.} c5 7. c3 {Segi tiga pawn c3, d4, e3. Kukuh.} Nc6 8. Nbd2 {Setup siap. Knight d2 sokong e4.}`,
    note: 'Lepas ni castle, lepas tu Ne5 dan f4 untuk serang kingside, atau e4 untuk buka centre.',
  },
  {
    id: 'lo-center', cat: 'rep-london', hero: 'w', name: 'Dia serang centre (...c5, ...Bf5)', opening: 'London System', win: 'setup',
    idea: 'Bila dia main ...c5 dan keluarkan bishop c8, terus Qb3 serang pawn b7 yang takde penjaga.',
    pgn: `1. d4 d5 2. Bf4 c5 {Dia serang d4 terus.} 3. e3 Nc6 4. c3 {Kukuhkan d4.} Nf6 5. Nd2 {Knight b1 ke d2 dulu. Sokong e4 dan tak halang pawn c3.} Bf5 {Bishop dia keluar.} 6. Ngf3 e6 7. Qb3 {Serang b7. Bishop c8 dah keluar, jadi b7 takde penjaga.}`,
    note: 'Kalau dia jaga b7 dengan ...Qb6, kau boleh tukar queen. Kalau ...Qc8, queen dia jadi pasif. Lepas tu sambung develop: Be2 atau Bb5, castle.',
  },
  {
    id: 'lo-qb6', cat: 'rep-london', hero: 'w', name: 'Queen lawan queen (...Qb6)', opening: 'London System', win: 'setup',
    idea: 'Bila ...Qb6 serang b2, jawab Qb3. Kalau dia tolak ...c4, undur ke c2.',
    pgn: `1. d4 d5 2. Bf4 c5 3. e3 Nc6 4. c3 Nf6 5. Nd2 Qb6 {Serang b2. Trick biasa kat level 1200.} 6. Qb3 {Queen lawan queen. b2 dijaga.} c4 {Halau queen kau.} 7. Qc2 {Undur ke c2. Queen sokong e4 nanti.} Bg4 8. Ngf3 {Develop. Lepas ni Be2 dan castle.}`,
    note: 'Pawn c4 dia kunci queenside. Lepas Be2 dan castle, cari e4 atau b3 untuk pecahkan rantai pawn dia.',
  },
  {
    id: 'lo-symm', cat: 'rep-london', hero: 'w', name: 'Dia tiru (...Bf5)', opening: 'London System', win: 'setup',
    idea: 'Kalau dia pun keluarkan bishop ke f5, offer tukar dengan Bd3. Bishop dia yang aktif tu hilang.',
    pgn: `1. d4 d5 2. Bf4 Bf5 {Dia tiru setup kau.} 3. e3 e6 4. Nf3 Nf6 5. Bd3 {Offer tukar bishop.} Bxd3 6. Qxd3 {Queen d3 kawal e4 dan aim h7.} c6 7. Nbd2 {Sedia e4.} Bd6 {Dia offer tukar bishop gelap.} 8. Bg3 {Undur, jangan tukar. Kalau ...Bxg3, hxg3 buka h-file.}`,
    note: 'Plan lepas Bg3: castle, lepas tu e4 atau c4 untuk dapat ruang di tengah.',
  },
  {
    id: 'lo-nc6', cat: 'rep-london', hero: 'w', name: 'Dia main ...Nc6 dan ...Bg4', opening: 'London System', win: 'setup',
    idea: 'Bila knight dia ke c6, setup kau sama. Kalau ...Bg4, Nbd2 supaya kau boleh makan balik dengan knight.',
    pgn: `1. d4 d5 2. Bf4 Nc6 {Knight depan pawn c. Dia nak ...e5 nanti.} 3. e3 Nf6 4. Nf3 Bg4 {Pin knight f3 ke queen.} 5. Nbd2 {Kalau ...Bxf3, makan balik dengan knight. Struktur pawn kau kekal elok.} e6 6. c3 {Segi tiga pawn siap. c3 juga tutup petak b4 dan d4 dari knight dia.}`,
    note: 'Bishop g4 dah tinggalkan c8, jadi b7 lemah. Qb3 serang b7 selalunya bagus kat sini. Lepas tu Be2 atau Bd3, h3 dan castle.',
  },
  {
    id: 'lo-kid', cat: 'rep-london', hero: 'w', name: "Dia main King's Indian (...g6)", opening: 'London System', win: 'setup',
    idea: 'Lawan ...g6 dan ...Bg7: bishop ke e2 dan main h3. Bishop f4 dapat petak h2 untuk undur.',
    pgn: `1. d4 Nf6 2. Bf4 g6 {King's Indian setup. Bishop dia ke g7.} 3. e3 Bg7 4. Nf3 O-O 5. Be2 {Lawan ...g6, diagonal ke h7 takde sasaran. Bishop e2 lebih fleksibel.} d6 6. h3 {Bagi petak h2 untuk bishop f4, dan halang ...Ng4 atau ...Bg4.} Nbd7 7. O-O {Setup siap.}`,
    note: 'Move biasa dia lepas ni: ...e5. Undur Bh2 dan biar dia yang tukar pawn. Petak h2 dah sedia sebab h3.',
  },
  {
    id: 'lo-poison', cat: 'rep-london', hero: 'w', name: 'Pawn b2 beracun', opening: 'London System', win: 'setup',
    idea: 'Bila dia makan b2, develop dengan tempo: Nbd2 jaga a1, lepas tu Rb1 dan Bd3 kejar queen.',
    pgn: `1. d4 Nf6 2. Bf4 c5 3. e3 Qb6 {Serang b2 terus.} 4. Nf3 {Biar. Development lagi penting.} Qxb2 {Dia makan. Sekarang queen dia serang rook a1.} 5. Nbd2 {Knight keluar dari b1, jadi queen d1 jaga rook a1. Lepas ni Rb1 serang queen dengan tempo.}`,
    note: 'Biasanya dia undur ...Qc3. Jawab Rb1 atau Bd3, lepas tu castle. Engine kata seimbang, tapi lawan yang tak biasa senang buat silap dengan queen jauh dari rumah.',
  },
  {
    id: 'lo-dutch', cat: 'rep-london', hero: 'w', name: "Lawan Dutch (1...f5)", opening: "London System, lawan Dutch", win: 'setup',
    idea: "Lawan main 1...f5 untuk kawal e4. Setup London tetap jalan. Bishop d3 tuju f5, dan h3 bagi bishop f4 tempat lari.",
    pgn: `1. d4 f5 {Dutch: lawan kawal petak e4 dengan pawn f. King dia sedikit terdedah.} 2. Bf4 {Setup biasa. Bishop keluar dulu.} Nf6 3. e3 e6 {Lawan buka jalan untuk bishop f8.} 4. Nf3 Be7 5. Bd3 {Bishop d3 tekan pawn f5. Kalau pawn f5 hilang, diagonal ke h7 terbuka.} O-O {Lawan castle.} 6. Nbd2 {Knight d2 sedia untuk e4 nanti, pukul pawn f5.} d6 {Lawan sedia ...Qe8 atau ...Nh5 untuk kejar bishop f4.} 7. h3 {Bagi bishop f4 petak h2. Kalau ...Nh5, Bh2 dan bishop selamat.}`,
    note: "Plan: c3, Qe2 dan castle. Lepas tu sedia e4 untuk buka tengah. Pawn f5 lawan buat petak e5 lemah, jadi Ne5 selalu bagus.",
  },
  {
    id: 'lo-qid', cat: 'rep-london', hero: 'w', name: "Lawan ...b6 (setup Queen's Indian)", opening: "London System, lawan ...b6", win: 'setup',
    idea: "Lawan letak bishop di b7 untuk kawal e4. Kau lawan dia dengan Bd3, c3 dan h3, lepas tu sedia e4.",
    pgn: `1. d4 Nf6 2. Bf4 e6 3. e3 b6 {Lawan nak bishop di b7, tuju ke e4 dan g2.} 4. Nf3 Bb7 5. Bd3 {Bishop d3 lawan bishop b7 untuk petak e4.} c5 {Lawan serang d4 macam biasa.} 6. c3 {Sokong d4. Segitiga pawn London.} Be7 7. Nbd2 {Knight d2 pun kawal e4.} O-O 8. h3 {Petak h2 untuk bishop, dan halang ...Nh5 atau ...Bg4. Lepas ni Qe2, castle dan e4.}`,
    note: "Kalau kau dapat main e4 tanpa hilang pawn, bishop b7 lawan jadi tumpul. Itu tujuan utama setup ni.",
  },
  ],
};
