// Lawan Caro-Kann (Putih): Advance Variation, setup Short. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xcaro', name: 'Repertoire: Lawan Caro-Kann, Advance (Putih)', short: 'Lawan Caro-Kann', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xc-kenal"], ["xc-c5", "xc-c5b"], ["xc-3c5"]],
    plan: ["Pegang pawn e5. Pawn tu bagi kau ruang dan halau knight g8 dari f6.", "Lawan ...c5, develop dulu: Be3 dan castle. Tak perlu takut pawn d4 ditukar.", "Ambil ruang lagi bila sesuai: c4 di queenside, atau a4-a5."],
    info: {
      moves: "1.e4 c6 2.d4 d5 3.e5",
      vs: "1...c6",
      style: "Ruang",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan Caro-Kann, main Advance: tolak e5 dan ambil ruang. Plan sama setiap game: Nf3, Be2, castle, lepas tu c4 atau Be3.",
      pros: ["Plan senang diingat: ruang dan develop", "Idea sama lawan French Advance, jadi satu setup untuk dua opening", "Hitam yang tak biasa selalu kesempitan"],
      cons: ["Pawn d4 dan e5 jadi sasaran ...c5, ...Nc6 dan ...Qb6", "Kalau main perlahan sangat, Hitam dapat posisi solid"],
      fit: "Pemain 1.e4 yang suka ruang dan tak nak hafal banyak.",
    },
  },
  lessons: [
  {
    id: 'xc-kenal', cat: 'rep-xcaro', hero: 'w', name: 'Kenal Advance: setup Short', opening: 'Caro-Kann, Advance', win: 'setup',
    idea: 'Tolak e5. Lepas ...Bf5 dan ...e6, main Nf3, Be2, castle, Nbd2-b3 dan Bd2.',
    pgn: `1. e4 c6 {Caro-Kann: sedia ...d5 dengan sokongan pawn c.} 2. d4 d5 3. e5 {Advance: tolak dan ambil ruang. Knight g8 dia tak boleh ke f6.} Bf5 {Bishop keluar sebelum ...e6 tutup jalan dia.} 4. Nf3 e6 5. Be2 {Setup Short: develop senyap dan castle cepat.} Nd7 6. O-O Ne7 7. Nbd2 {Knight ke b3 nanti, kawal c5 dan d4.} Bg6 8. Nb3 Nf5 9. Bd2 {Develop dan sambung rook.} Be7 10. a4 {Ambil ruang di queenside. Pawn a sedia ke a5.}`,
    note: 'Engine kata seimbang. Plan: a5, Re1 dan c3. Pawn e5 kekal kuat selagi pawn d4 dijaga.',
  },
  {
    id: 'xc-c5', cat: 'rep-xcaro', hero: 'w', name: 'Dia pukul dengan 5...c5', opening: 'Caro-Kann, Advance', win: 'setup',
    idea: 'Lawan ...c5, main Be3. Lepas ...cxd4 Nxd4, knight serang bishop f5. Pin knight c6 dengan Bb5 dan tukar.',
    pgn: `1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Be2 c5 {Pukul tengah dengan pawn c.} 6. Be3 {Jaga d4 sambil develop.} cxd4 7. Nxd4 {Knight kuat di d4 dan serang bishop f5.} Ne7 8. O-O Nbc6 9. Bb5 {Pin knight c6.} a6 10. Bxc6+ bxc6 11. c4 {Pukul d5. Pawn a6 dan c6 dia lemah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nc3, Qa4 dan rook ke c1, tekan pawn c6 dan d5.',
  },
  {
    id: 'xc-c5b', cat: 'rep-xcaro', hero: 'w', name: 'Dia main 5...c5 dan ...Nd7', opening: 'Caro-Kann, Advance', win: 'setup',
    idea: 'Lawan ...c5 dan ...Nd7, develop dan castle, lepas tu c4 pukul pawn d5.',
    pgn: `1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Be2 c5 6. Be3 Nd7 {Sokong c5 dan tekan e5.} 7. O-O Ne7 8. c4 {Pukul d5. Kalau dia makan, tengah terbuka dan piece kau lebih aktif.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nc3 atau Na3, dan dxc5 bila sesuai. Sasaran: pawn d5.',
  },
  {
    id: 'xc-3c5', cat: 'rep-xcaro', hero: 'w', name: 'Dia main 3...c5 terus', opening: 'Caro-Kann, Advance', win: 'setup',
    idea: 'Lawan 3...c5, makan dxc5. Pin knight c6 dengan Bb5, jaga pawn c5 dengan Be3 dan e5 dengan f4.',
    pgn: `1. e4 c6 2. d4 d5 3. e5 c5 {Pukul d4 terus, macam French.} 4. dxc5 {Makan. Pawn d5 dia dah tak ada sokongan pawn c.} Nc6 5. Bb5 {Pin knight. Knight c6 tak boleh ambil e5.} e6 6. Be3 {Jaga pawn c5.} Nge7 7. c3 Bd7 8. Bxc6 Nxc6 9. f4 {Pegang e5. Kau pawn lebih.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nf3, Nbd2 dan castle. Jaga pawn e5 dan c5 dari ...Qc7 dan ...Qa5.',
  },
  ],
};
