// King's Indian Attack (Putih): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-kia', name: "Repertoire: King's Indian Attack (Putih)", short: "King's Indian Attack", hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["kia-kenal"], ["kia-bf5", "kia-g6"], ["kia-bg4", "kia-c5"]],
    plan: ["Lepas e4, tolak e5 untuk halau knight f6 dari kingside dia.", "Serang kingside: h4, Nf1, lepas tu knight ke h2 dan g4, atau Bf4 dan h5.", "Kalau Hitam serang queenside dengan ...b5 dan ...a5, jangan panik. Serangan kau dekat king, dia jauh."],
    info: {
      moves: "1.Nf3",
      style: "Sistem",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Setup sama setiap game: Nf3, g3, Bg2, castle, d3, Nbd2 dan e4. Lepas tu tolak e5 dan serang kingside.",
      pros: ["Setup sama lawan hampir semua jawapan Hitam", "Sikit je nak hafal", "Plan serangan kingside yang jelas"],
      cons: ["Hitam dapat ruang tengah dengan mudah", "Kalau tak faham plan, posisi jadi pasif"],
      fit: "Pemain yang tak suka hafal, macam London tapi dengan setup kingside.",
    },
  },
  lessons: [
  {
    id: 'kia-kenal', cat: 'rep-kia', hero: 'w', name: 'Kenal KIA: setup dan e5', opening: "King's Indian Attack, Asas", win: 'setup',
    idea: 'Nf3, g3, Bg2, castle, d3, Nbd2, lepas tu e4. Bila dia main ...c5 dan ...b5, tolak e5 dan serang kingside.',
    pgn: `1. Nf3 d5 2. g3 {King's Indian Attack: setup sama tak kira apa Hitam main.} Nf6 3. Bg2 e6 4. O-O Be7 5. d3 O-O 6. Nbd2 c5 7. e4 {Sekarang baru tolak e4.} Nc6 8. Re1 {Sokong e4 dan sedia e5.} b5 {Dia serang queenside.} 9. e5 {Halau knight f6 dari kingside dia.} Nd7 10. Nf1 {Knight pusing ke kingside.} a5 11. h4 {Serang kingside: h5, knight ke h2 dan g4.}`,
    note: 'Engine kata seimbang. Siapa laju dia menang. Serangan kau dekat king dia, jadi lebih bahaya.',
  },
  {
    id: 'kia-bf5', cat: 'rep-kia', hero: 'w', name: 'Dia keluarkan bishop ke f5', opening: "King's Indian Attack", win: 'setup',
    idea: 'Lawan ...Bf5, sedia e4 dengan Nbd2 dan Qe1. Lepas e4, knight lompat ke e5.',
    pgn: `1. Nf3 d5 2. g3 Nf6 3. Bg2 Bf5 {Bishop keluar dulu.} 4. O-O e6 5. d3 h6 {Simpan petak h7 untuk bishop.} 6. Nbd2 Be7 7. Qe1 {Queen sokong e4 dari e1.} O-O 8. e4 Bh7 9. Qe2 c5 10. Ne5 {Knight kuat di e5. Bishop g2 tekan tengah.}`,
    note: 'Engine kata seimbang. Plan: f4 untuk sokong knight e5, atau exd5 dan buka fail e.',
  },
  {
    id: 'kia-g6', cat: 'rep-kia', hero: 'w', name: 'Dia tiru dengan ...g6', opening: "King's Indian Attack", win: 'setup',
    idea: 'Kalau dia tiru setup kau dengan ...g6, main d3, e4, Nbd2 dan c3. Struktur sama, kau satu move lebih.',
    pgn: `1. Nf3 Nf6 2. g3 g6 {Dia tiru setup kau.} 3. Bg2 Bg7 4. O-O O-O 5. d3 d6 6. e4 e5 7. Nbd2 Nc6 8. c3 {Sedia d4 atau b4 nanti.} a5 9. a4 {Hentikan pawn a dia.} h6 10. Re1 {Struktur macam King's Indian, tapi kau satu move lebih.}`,
    note: 'Engine kata seimbang. Plan: Nf1, lepas tu d4, atau serang kingside dengan Nh4 dan f4.',
  },
  {
    id: 'kia-bg4', cat: 'rep-kia', hero: 'w', name: 'Dia main 2...Bg4', opening: "King's Indian Attack", win: 'setup',
    idea: 'Lawan ...Bg4, tetap ikut setup. Tanya bishop dengan h3, lepas tu e4.',
    pgn: `1. Nf3 d5 2. g3 Bg4 {Bishop keluar dulu, ganggu knight f3.} 3. Bg2 Nd7 4. O-O Ngf6 5. d3 e6 6. Nbd2 Bc5 7. h3 {Tanya bishop.} Bh5 8. e4 {Plan sama: e4, Re1 dan e5.}`,
    note: 'Engine kata seimbang. Kalau bishop dia di h5 ganggu, main g4 dan Nh4 untuk tukar dia.',
  },
  {
    id: 'kia-c5', cat: 'rep-kia', hero: 'w', name: 'Dia main 1...c5', opening: "King's Indian Attack", win: 'setup',
    idea: 'Lawan setup Sicilian, main setup KIA penuh: g3, Bg2, castle, d3, e4, Nbd2, c3 dan Re1.',
    pgn: `1. Nf3 c5 2. g3 Nc6 3. Bg2 g6 4. O-O Bg7 5. d3 e6 6. e4 Nge7 7. Nbd2 d6 8. c3 O-O 9. Re1 {Setup KIA penuh. Lepas ni d4 atau a3 dan b4.}`,
    note: 'Engine kata seimbang. Pawn c3 sedia d4 untuk cabar pawn c5 dia.',
  },
  ],
};
