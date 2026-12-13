// Lawan King's Indian (Putih): Classical, 5.Nf3 dan 6.Be2. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xkid', name: "Repertoire: Lawan King's Indian, Classical (Putih)", short: "Lawan King's Indian", hero: 'w', show: 7,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xk-kenal"], ["xk-exd4", "xk-na6"], ["xk-c5", "xk-nbd7", "xk-grun"]],
    plan: ["Ambil tengah besar: c4, d4, e4, Nc3, Nf3, Be2 dan castle.", "Bila tengah tertutup lepas d5, serang di queenside: b4, c5 dan Nd2-c4.", "Kalau dia buka tengah dengan ...exd4, jaga e4 dengan f3 dan guna ruang lebih."],
    info: {
      moves: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2",
      vs: "1...Nf6 dan ...g6",
      style: "Klasik",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan King's Indian, bina tengah besar dan develop klasik. Bila Hitam tutup tengah, kau serang di queenside sebelum dia serang raja kau.",
      pros: ["Develop semula jadi, mudah faham", "Ruang besar di tengah", "Engine bagi Putih sedikit kelebihan dalam semua line"],
      cons: ["Hitam serang raja kau dengan ...f5, ...f4 dan ...g5. Kena laju di queenside", "Ada juga Grünfeld (3...d5) yang lain sikit"],
      fit: "Pemain Queen's Gambit atau 1.d4 yang suka tengah besar.",
    },
  },
  lessons: [
  {
    id: 'xk-kenal', cat: 'rep-xkid', hero: 'w', name: 'Kenal: Classical dan Bayonet 9.b4', opening: "King's Indian, Classical", win: 'setup',
    idea: 'Bina tengah, Nf3, Be2, castle. Lepas ...e5 dan ...Nc6, tutup dengan d5. Lepas tu b4 serang queenside.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 {Tengah besar.} d6 5. Nf3 O-O 6. Be2 {Classical: develop senyap.} e5 {Pukul d4.} 7. O-O Nc6 8. d5 {Tutup tengah, halau knight.} Ne7 9. b4 {Bayonet: serang di queenside dulu.} Nh5 {Sedia ...f5.} 10. Re1 {Jaga e4 dan sedia Bf1.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: c5, Nd2-c4 dan Bf1. Dia akan serang kingside dengan ...f5: kau kena laju.',
  },
  {
    id: 'xk-exd4', cat: 'rep-xkid', hero: 'w', name: 'Dia buka tengah: 7...exd4', opening: "King's Indian, Classical", win: 'setup',
    idea: 'Lawan ...exd4, ambil dengan knight. Jaga e4 dengan f3 dan undur raja ke h1.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O exd4 {Buka tengah.} 8. Nxd4 Re8 {Tekan e4.} 9. f3 {Jaga e4 dengan pawn.} c6 10. Kh1 {Raja keluar dari diagonal g1-a7.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Be3, Qd2 dan Rad1. Pawn d6 dia lemah.',
  },
  {
    id: 'xk-na6', cat: 'rep-xkid', hero: 'w', name: 'Dia main 7...Na6', opening: "King's Indian, Classical", win: 'setup',
    idea: 'Lawan ...Na6, Be3. Lawan ...Ng4, Bg5. Lepas tukar pawn, h3 halau knight.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O Na6 {Knight ke c5 nanti.} 8. Be3 Ng4 {Kejar bishop.} 9. Bg5 {Bishop lari dengan tempo pada queen.} Qe8 10. dxe5 dxe5 11. h3 {Halau knight g4.} h6 12. Bd2 {Bishop undur. Knight g4 kena lari juga.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: c5 dan Qb3, guna petak d5.',
  },
  {
    id: 'xk-c5', cat: 'rep-xkid', hero: 'w', name: 'Dia main 6...c5', opening: "King's Indian, Classical", win: 'setup',
    idea: 'Lawan 6...c5, castle. Lepas ...cxd4, Nxd4 dan setup Maroczy dengan Be3.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 c5 7. O-O cxd4 8. Nxd4 Nc6 9. Be3 {Maroczy: pawn c4 dan e4 kunci d5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Qd2, f3 dan Rac1. Hitam kurang ruang.',
  },
  {
    id: 'xk-nbd7', cat: 'rep-xkid', hero: 'w', name: 'Dia main ...Nbd7', opening: "King's Indian, Classical", win: 'setup',
    idea: 'Lawan ...Nbd7 dan ...e5, Re1 jaga e4 dan Bf1. Biar dia buat keputusan di tengah.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 Nbd7 7. O-O e5 8. Re1 {Jaga e4.} c6 9. Bf1 {Bishop jaga g2, rook di e1 tekan e-file.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Rb1 dan b4, atau d5 bila sesuai.',
  },
  {
    id: 'xk-grun', cat: 'rep-xkid', hero: 'w', name: 'Dia main Grünfeld: 3...d5', opening: 'Grünfeld, Exchange', win: 'setup',
    idea: 'Lawan 3...d5, tukar cxd5 dan e4 kejar knight. Lepas ...Nxc3 bxc3, Nf3, Rb1 dan Be2.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 d5 {Grünfeld: pukul tengah terus.} 4. cxd5 Nxd5 5. e4 {Kejar knight.} Nxc3 6. bxc3 Bg7 7. Nf3 {Tengah besar: c3, d4, e4.} c5 8. Rb1 {Rook ke fail b, tekan b7.} O-O 9. Be2 {Sedia castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, Be3 dan d5. Jaga pawn d4 yang Hitam serang.',
  },
  ],
};
