// Open Sicilian (Putih): 1.e4 c5 2.Nf3 dan 3.d4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-osic', name: 'Repertoire: Open Sicilian (Putih)', short: 'Open Sicilian', hero: 'w', show: 7,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["os-kenal"], ["os-dragon", "os-classical"], ["os-svesh", "os-e6", "os-kan", "os-accel"]],
    plan: ["Lepas 3.d4 dan Nxd4, develop semua piece cepat: Nc3, Be2 atau Be3, lepas tu castle.", "Lawan setup ...g6 (Dragon), castle queenside, tolak h4-h5 dan tukar bishop g7 dengan Bh6.", "Kawal petak d5. Knight kau yang duduk di d5 selalu buat Hitam susah."],
    info: {
      moves: "1.e4 c5 2.Nf3 dan 3.d4",
      vs: "1...c5",
      style: "Agresif",
      level: 3,
      theory: 3,
      pick: false,
      idea: "Lawan Sicilian, main 2.Nf3 dan 3.d4 untuk buka tengah. Piece kau keluar laju dan dapat ruang. Hitam pula dapat fail c separuh terbuka.",
      pros: ["Cara paling popular lawan Sicilian, dari kelab sampai juara dunia", "Piece kau aktif dan banyak peluang serang", "Ajar kau main posisi tajam: castle berlawanan dan pawn storm"],
      cons: ["Teori paling banyak dalam chess. Setiap setup Hitam (Najdorf, Dragon, Sveshnikov) ada plan sendiri", "Silap sikit, Hitam serang balik di fail c"],
      fit: "Pemain 1.e4 yang suka posisi tajam dan sanggup hafal. Kalau nak senang, guna Alapin.",
    },
  },
  lessons: [
  {
    id: 'os-kenal', cat: 'rep-osic', hero: 'w', name: 'Kenal Open Sicilian: lawan Najdorf', opening: 'Sicilian, Najdorf', win: 'setup',
    idea: 'Buka tengah dengan 3.d4. Lawan Najdorf (...a6), main tenang: Be2, castle, Be3, Qd2 dan a4.',
    pgn: `1. e4 c5 {Sicilian.} 2. Nf3 d6 3. d4 {Buka tengah. Itu maksud "Open" Sicilian.} cxd4 4. Nxd4 {Knight ambil balik di tengah.} Nf6 {Serang e4.} 5. Nc3 {Jaga e4 sambil develop.} a6 {Najdorf: kawal b5 dan sedia ...e5 atau ...b5.} 6. Be2 {Setup tenang. Develop dan castle cepat.} e5 {Halau knight d4.} 7. Nb3 Be7 8. O-O O-O 9. Be3 Be6 10. Qd2 Nbd7 11. a4 {Halang ...b5. Hitam tak dapat ruang di queenside.}`,
    note: 'Engine kata seimbang. Plan: a5, Rfd1 dan bawa knight ke d5. Petak d5 ialah sasaran utama dalam line ni.',
  },
  {
    id: 'os-dragon', cat: 'rep-osic', hero: 'w', name: 'Lawan Dragon: Yugoslav Attack', opening: 'Sicilian, Dragon', win: 'setup',
    idea: 'Lawan ...g6, main Be3, f3, Qd2, Bc4 dan castle queenside. Lepas tu h4-h5 untuk buka fail h.',
    pgn: `1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 {Dragon: bishop ke g7 tembak diagonal panjang.} 6. Be3 Bg7 7. f3 {Yugoslav Attack. Pawn f3 jaga e4 dan halang ...Ng4 kacau bishop e3.} O-O 8. Qd2 {Sedia Bh6 untuk tukar bishop g7.} Nc6 9. Bc4 {Bishop tekan f7 dan kawal d5.} Bd7 10. O-O-O {Castle berlawanan: siapa serang dulu, dia selalu menang.} Rc8 11. Bb3 {Undur awal supaya ...Ne5 tak dapat tempo pada bishop.} Ne5 12. h4 {Mula pawn storm. h5 lepas ni buka fail h.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: h5, Bh6 dan rook ke fail h. Hati-hati: Hitam pun serang dengan ...Rxc3 dan ...b5.',
  },
  {
    id: 'os-classical', cat: 'rep-osic', hero: 'w', name: 'Lawan Classical: Richter-Rauzer', opening: 'Sicilian, Richter-Rauzer', win: 'setup',
    idea: 'Lawan ...Nc6 dan ...d6, pin knight f6 dengan Bg5, lepas tu Qd2 dan castle queenside.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 d6 {Classical: ...Nc6 dan ...d6.} 6. Bg5 {Richter-Rauzer: pin knight f6, sedia Qd2 dan castle queenside.} e6 7. Qd2 a6 8. O-O-O {Raja ke queenside. Rook terus tekan pawn d6.} Bd7 9. f4 {Pawn f ke depan, sedia e5 atau f5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nf3 atau Kb1, lepas tu e5 untuk pecah tengah.',
  },
  {
    id: 'os-svesh', cat: 'rep-osic', hero: 'w', name: 'Lawan Sveshnikov: knight ke d5', opening: 'Sicilian, Sveshnikov', win: 'setup',
    idea: 'Lawan ...e5, knight ke b5, pin dengan Bg5, lepas tu knight duduk di d5 dan tukar knight f6.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 e5 {Sveshnikov: halau knight dan ambil tengah.} 6. Ndb5 {Knight ke b5 tekan d6.} d6 7. Bg5 {Pin knight f6 yang kawal d5.} a6 8. Na3 {Undur. Knight ni balik ke c2 nanti.} b5 9. Nd5 {Knight duduk di d5.} Be7 10. Bxf6 {Tukar knight yang jaga d5.} Bxf6 11. c3 {Sedia Nc2 dan Nce3: knight kedua pun tuju d5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nc2, Nce3 atau a4 untuk pecah pawn b5. Petak d5 milik kau selagi dia tak dapat main ...f5.',
  },
  {
    id: 'os-e6', cat: 'rep-osic', hero: 'w', name: 'Lawan Taimanov: English Attack', opening: 'Sicilian, Taimanov', win: 'setup',
    idea: 'Lawan ...e6 dan ...Nc6, main Be3, Qd2, castle queenside dan f3. Lepas tu g4 serang kingside.',
    pgn: `1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 Nc6 {Taimanov.} 5. Nc3 Qc7 {Queen ke c7 tengok e5 dan h2.} 6. Be3 a6 7. Qd2 {English Attack: Qd2, castle queenside, f3 dan g4.} Nf6 8. O-O-O Bb4 {Pin knight c3 dan tekan e4.} 9. f3 {Jaga e4. Pawn tengah kau kukuh.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: a3 untuk tanya bishop b4 yang pin knight c3 ke queen d2, lepas tu g4 dan h4.',
  },
  {
    id: 'os-kan', cat: 'rep-osic', hero: 'w', name: 'Lawan Kan: pawn c4', opening: 'Sicilian, Kan', win: 'setup',
    idea: 'Lawan ...e6 dan ...a6, main Bd3, castle, Qe2 dan c4. Pawn c4 dan e4 kunci petak d5.',
    pgn: `1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 a6 {Kan: kawal b5, sedia ...Qc7 dan ...b5.} 5. Bd3 {Bishop jaga e4 dan sedia castle.} Nf6 6. O-O Qc7 7. Qe2 {Queen jaga e4 sekali lagi.} d6 8. c4 {Maroczy: pawn c4 dan e4 kawal d5. Hitam susah nak buka tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nc3, Kh1 dan f4, atau b3 dan Bb2. Hitam kurang ruang.',
  },
  {
    id: 'os-accel', cat: 'rep-osic', hero: 'w', name: 'Lawan Accelerated Dragon: Maroczy Bind', opening: 'Sicilian, Accelerated Dragon', win: 'setup',
    idea: 'Lawan ...g6 sebelum ...d6, main c4 terus. Pawn c4 dan e4 kunci d5 dan Hitam kurang ruang.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 g6 {Accelerated Dragon: ...g6 sebelum ...d6, sedia ...d5 dalam satu langkah.} 5. c4 {Maroczy Bind: pawn c4 dan e4 kunci petak d5.} Bg7 6. Be3 Nf6 7. Nc3 O-O 8. Be2 d6 9. O-O Bd7 10. Qd2 {Setup siap. Hitam kurang ruang.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Tak payah tergesa serang. Plan: f3, Rac1 dan b3 untuk jaga c4. Hitam yang kena cari ruang.',
  },
  ],
};
