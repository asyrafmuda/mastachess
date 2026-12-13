// English Opening (Putih): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-eng', name: 'Repertoire: English Opening (Putih)', short: 'English Opening', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["eng-kenal"], ["eng-bb4", "eng-closed"], ["eng-sym", "eng-kid", "eng-d5"]],
    plan: ["Bishop g2 tekan diagonal panjang ke d5 dan b7. Jangan tukar dia dengan mudah.", "Serang queenside: Rb1, a3, b4 dan b5. Pawn b halau knight c6 dan buka fail b untuk rook.", "Kalau Hitam ambil ruang dengan ...e5 dan ...f5, kawal petak d5 dulu. Jangan buka tengah terlalu awal."],
    info: {
      moves: "1.c4",
      style: "Positional",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Tolak pawn c dulu. Bishop ke g2, knight ke c3 dan f3, castle, lepas tu serang queenside dengan b4 dan b5.",
      pros: ["Setup sama lawan hampir semua jawapan Hitam", "Kurang trap dan teori tajam berbanding 1.e4", "Selalunya jadi Sicilian terbalik, dengan satu move lebih untuk kau"],
      cons: ["Perlahan: kena sabar dan faham plan", "Hitam boleh ambil ruang tengah dengan ...e5 dan ...d5"],
      fit: "Pemain yang suka main posisi dan plan jangka panjang.",
    },
  },
  lessons: [
  {
    id: 'eng-kenal', cat: 'rep-eng', hero: 'w', name: 'Kenal English: setup g3 dan Bg2', opening: 'English Opening, Asas', win: 'setup',
    idea: 'Pawn c4 dan knight c3 kawal d5. Bishop ke g2, castle, lepas tu a3 dan b4 untuk serang queenside.',
    pgn: `1. c4 {English Opening: pawn c tekan petak d5 dari tepi.} e5 2. Nc3 {Knight kawal d5 lagi.} Nf6 3. g3 {Sedia bishop ke g2.} d5 4. cxd5 Nxd5 5. Bg2 {Bishop atas diagonal panjang, terus tekan knight d5.} Nb6 {Knight undur supaya tak ditukar.} 6. Nf3 {Serang pawn e5.} Nc6 7. O-O Be7 8. d3 O-O 9. a3 {Sedia b4.} Be6 10. b4 {Serang queenside. Lepas ni b5 halau knight c6, dan pawn e5 tinggal sorang.}`,
    note: 'Struktur ni macam Sicilian Dragon terbalik, dan kau ada satu move lebih. Engine bagi Putih sedikit kelebihan. Plan: Rb1, b5, Qc2 atau Bb2.',
  },
  {
    id: 'eng-bb4', cat: 'rep-eng', hero: 'w', name: 'Four Knights: dia main ...Bb4', opening: 'English, Four Knights', win: 'setup',
    idea: 'Bila dia pin knight c3 dan tolak ...e4, undur knight f3 ke e1, lepas tu ke c2 dan e3.',
    pgn: `1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 {Four Knights English.} 4. g3 Bb4 {Pin knight c3, sedia tukar.} 5. Bg2 O-O 6. O-O e4 {Dia halau knight f3.} 7. Ne1 {Undur. Nanti knight ke c2 lepas tu ke e3.} Bxc3 8. dxc3 {Makan dengan pawn d supaya bishop c1 terus boleh keluar.} h6 9. Nc2 Re8 10. Ne3 {Knight di e3 kawal d5 dan f5. Kau ada dua bishop.}`,
    note: 'Engine kata seimbang. Kau ada dua bishop, dia ada ruang dengan pawn e4. Plan: Nd5 atau f3 untuk pecahkan pawn e4.',
  },
  {
    id: 'eng-closed', cat: 'rep-eng', hero: 'w', name: 'Closed English: Rb1 dan b4', opening: 'English, Closed', win: 'setup',
    idea: 'Bila dia tiru dengan ...g6 dan ...Bg7, serang queenside: Rb1, a3, b4 dan b5.',
    pgn: `1. c4 e5 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 {Dia tiru setup kau.} 5. d3 d6 6. Rb1 {Sedia b4. Rook sokong pawn b dari belakang.} a5 {Cuba lambatkan b4.} 7. a3 f5 8. b4 {Tetap tolak.} axb4 9. axb4 Nf6 10. b5 {Halau knight c6. Queenside kau dah bergerak.}`,
    note: 'Siapa laju, dia menang: kau di queenside, dia di kingside dengan ...f4. Engine kata seimbang. Plan: Nf3, castle, lepas tu c5.',
  },
  {
    id: 'eng-sym', cat: 'rep-eng', hero: 'w', name: 'Lawan 1...c5: Symmetrical', opening: 'English, Symmetrical', win: 'setup',
    idea: 'Kalau dia tiru dengan 1...c5, main setup sama: g3, Bg2, Nf3, castle, lepas tu a3, Rb1 dan b4.',
    pgn: `1. c4 c5 {Symmetrical English. Dia tiru kau.} 2. Nc3 Nc6 3. g3 g6 4. Bg2 Bg7 5. Nf3 e6 {Sedia ...Nge7 dan ...d5.} 6. O-O Nge7 7. d3 O-O 8. a3 {Sedia b4 untuk buka queenside.} d5 9. Bd2 {Sambung rook dulu.} b6 10. Rb1 {Lepas ni b4.}`,
    note: 'Engine kata seimbang. Dalam posisi simetri, plan yang laju menang. Plan kau: b4, dan tukar di d5 kalau dia tak jaga.',
  },
  {
    id: 'eng-kid', cat: 'rep-eng', hero: 'w', name: 'Lawan ...g6: setup Botvinnik', opening: 'English, Botvinnik', win: 'setup',
    idea: 'Lawan setup King\'s Indian, letak pawn di c4 dan e4 untuk kunci d5. Knight g1 ke e2 supaya pawn f bebas.',
    pgn: `1. c4 Nf6 2. Nc3 g6 {Setup King's Indian.} 3. g3 Bg7 4. Bg2 O-O 5. e4 {Setup Botvinnik: pawn c4 dan e4 kunci petak d5.} d6 6. Nge2 {Knight ke e2, biar pawn f bebas untuk f4 nanti.} e5 7. O-O c6 8. d3 a6 9. h3 {Halang ...Bg4 dan ...Ng4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Be3, Qd2, lepas tu f4 untuk serang kingside.',
  },
  {
    id: 'eng-d5', cat: 'rep-eng', hero: 'w', name: 'Lawan ...e6 dan ...d5: setup Réti', opening: 'English, Réti', win: 'setup',
    idea: 'Kalau dia main ...e6 dan ...d5, guna Nf3, g3, Bg2 dan b3. Dua bishop tekan diagonal panjang.',
    pgn: `1. c4 e6 2. Nf3 d5 3. g3 Nf6 4. Bg2 Be7 5. O-O O-O 6. b3 {Bishop c1 akan ke b2. Dua bishop atas dua diagonal panjang.} c5 7. Bb2 Nc6 8. cxd5 {Tukar di tengah.} Nxd5 9. Nc3 {Cabar knight d5. Bishop g2 dan b2 sama-sama tekan diagonal panjang.}`,
    note: 'Engine kata seimbang. Plan: Rc1, d4 atau d3, dan guna c-file yang separuh terbuka.',
  },
  ],
};
