// Lawan Scandinavian (Putih): 2.exd5 dan 3.Nc3. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xscan', name: 'Repertoire: Lawan Scandinavian (Putih)', short: 'Lawan Scandinavian', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xs-kenal"], ["xs-bg4", "xs-qd6"], ["xs-qd8", "xs-nf6", "xs-bg4b"]],
    plan: ["Kejar queen dengan tempo: Nc3, lepas tu Bd2 dengan ancaman Nd5.", "Ambil tengah dengan d4, dan c4 lawan 2...Nf6.", "Castle, lepas tu guna ruang lebih: Ne5, Qe2, dan kejar bishop f5 atau g4 dengan h3 dan g4."],
    info: {
      moves: "1.e4 d5 2.exd5",
      vs: "1...d5",
      style: "Develop laju",
      level: 1,
      theory: 2,
      pick: false,
      idea: "Lawan Scandinavian, makan d5 dan kejar queen dia dengan Nc3. Develop laju, pawn d4 di tengah, dan kau untung tempo.",
      pros: ["Queen dia keluar awal, jadi kau develop sambil kejar", "Plan senang: Nc3, d4, Nf3, Bc4 atau Bd3, castle", "Hitam yang leka selalu kena trap"],
      cons: ["Struktur Hitam (...c6 dan ...e6) solid, susah nak pecah", "Lawan 2...Nf6, line lain sikit"],
      fit: "Semua pemain 1.e4. Senang belajar.",
    },
  },
  lessons: [
  {
    id: 'xs-kenal', cat: 'rep-xscan', hero: 'w', name: 'Kenal: lawan 3...Qa5', opening: 'Scandinavian, Qa5', win: 'setup',
    idea: 'Kejar queen dengan Nc3. Lepas ...Qa5, main d4, Nf3, Bc4 dan Bd2 (ancam Nd5), Qe2 dan castle queenside.',
    pgn: `1. e4 d5 {Scandinavian.} 2. exd5 Qxd5 3. Nc3 {Kejar queen dengan tempo.} Qa5 {Tempat paling biasa: queen jauh dari tengah.} 4. d4 Nf6 5. Nf3 c6 {Bagi queen jalan undur ke c7 atau d8.} 6. Bc4 Bf5 7. Bd2 {Sedia Nd5: bila knight bergerak, bishop d2 serang queen a5.} e6 8. Qe2 {Sedia castle queenside dan d5.} Bb4 9. O-O-O {Raja selamat. Rook terus di fail d.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: a3 halau bishop b4, Ne5, dan g4 kejar bishop f5.',
  },
  {
    id: 'xs-bg4', cat: 'rep-xscan', hero: 'w', name: 'Dia pin dengan 5...Bg4', opening: 'Scandinavian, Qa5', win: 'setup',
    idea: 'Lawan ...Bg4, kejar bishop dengan h3 dan g4. Lepas tu Ne5 dan h4 ancam perangkap bishop.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 Bg4 {Pin knight f3.} 6. h3 {Tanya bishop.} Bh5 7. g4 {Kejar lagi.} Bg6 8. Ne5 {Knight lompat, serang bishop g6 dan tekan f7.} e6 9. h4 {Ancam h5 untuk halau bishop lagi.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bd2 dan Nc4 kejar queen a5, lepas tu h5 halau bishop. Pawn kingside kau ambil ruang besar.',
  },
  {
    id: 'xs-qd6', cat: 'rep-xscan', hero: 'w', name: 'Dia main 3...Qd6', opening: 'Scandinavian, Qd6', win: 'setup',
    idea: 'Lawan ...Qd6, main d4, Nf3, g3 dan Bg2. Bishop g2 tekan diagonal panjang ke b7.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd6 {Queen ke d6: popular sekarang.} 4. d4 Nf6 5. Nf3 a6 {Halang Nb5 dan Bb5.} 6. g3 {Bishop ke g2 tekan diagonal panjang.} Bg4 7. Bg2 Nc6 8. O-O O-O-O {Dia castle queenside.} 9. Be3 {Develop. Raja dia di queenside jadi sasaran nanti.}`,
    note: 'Engine kata seimbang. Plan: Qd2 atau Qe2, Rad1, lepas tu tolak pawn b ke b4-b5 untuk serang raja c8.',
  },
  {
    id: 'xs-qd8', cat: 'rep-xscan', hero: 'w', name: 'Dia undur 3...Qd8', opening: 'Scandinavian, Qd8', win: 'setup',
    idea: 'Lawan ...Qd8, ambil tengah dengan d4 dan Nf3. Lawan ...Bg4, main h3 dan ambil pasangan bishop.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd8 {Undur penuh. Selamat tapi lambat.} 4. d4 Nf6 5. Nf3 Bg4 6. h3 Bxf3 7. Qxf3 {Kau dapat pasangan bishop.} c6 8. Be3 e6 9. Bd3 {Semua piece keluar. Castle seterusnya.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle queenside, lepas tu g4-g5 serang kingside.',
  },
  {
    id: 'xs-nf6', cat: 'rep-xscan', hero: 'w', name: 'Dia main 2...Nf6 dan ...g6', opening: 'Scandinavian, Modern', win: 'setup',
    idea: 'Lawan 2...Nf6, main d4 dan Nf3. Bila knight ambil d5, halau dia dengan c4 dan bina tengah besar.',
    pgn: `1. e4 d5 2. exd5 Nf6 {Dia tak ambil dengan queen dulu.} 3. d4 {Ambil tengah. Pawn d5 dia boleh ambil balik nanti.} Nxd5 4. Nf3 g6 5. c4 {Halau knight dari tengah.} Nb6 6. Nc3 Bg7 7. h3 {Halang ...Bg4.} O-O 8. Be3 {Tengah besar: pawn c4 dan d4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Qd2, Be2 dan castle. Jaga pawn d4 dari ...Nc6 dan bishop g7.',
  },
  {
    id: 'xs-bg4b', cat: 'rep-xscan', hero: 'w', name: 'Dia main 2...Nf6 dan ...Bg4', opening: 'Scandinavian, Modern', win: 'setup',
    idea: 'Lawan ...Bg4, develop Be2 dan castle. Lepas tu c4 halau knight d5 dan Nc3.',
    pgn: `1. e4 d5 2. exd5 Nf6 3. d4 Nxd5 4. Nf3 Bg4 5. Be2 e6 6. O-O Nc6 7. c4 {Halau knight d5.} Nb6 8. Nc3 {Develop. Pawn d4 dijaga oleh queen dan knight f3.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Be3 atau d5, dan b3 untuk jaga c4.',
  },
  ],
};
