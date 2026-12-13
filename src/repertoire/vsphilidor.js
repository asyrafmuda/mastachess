// Lawan Philidor (Putih): 3.d4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xphil', name: 'Repertoire: Lawan Philidor (Putih)', short: 'Lawan Philidor', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xph-kenal"], ["xph-lion", "xph-nf6"], ["xph-bg4", "xph-hanham"]],
    plan: ["Lawan 2...d6, tolak 3.d4 terus. Tengah milik kau.", "Bila dia ambil exd4, ambil balik dengan knight dan develop: Nc3, Be2 atau Bc4, castle.", "Tengok f7: bishop c4 dan knight g5 selalu ada trik di situ."],
    info: {
      moves: "1.e4 e5 2.Nf3 d6 3.d4",
      vs: "1...e5 2...d6",
      style: "Develop laju",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Lawan Philidor, ambil tengah dengan 3.d4. Hitam pasif, jadi kau develop laju dan cari trik di f7.",
      pros: ["Engine bagi Putih kelebihan dalam semua line", "Banyak trap untuk Hitam: ...Bg4 dan ...Nf6 boleh rugi pawn", "Plan senang: develop dan castle"],
      cons: ["Setup Lion (...Nf6, ...Nbd7, ...Be7, ...c6) solid kalau Hitam tahu"],
      fit: "Semua pemain 1.e4 dan 2.Nf3.",
    },
  },
  lessons: [
  {
    id: 'xph-kenal', cat: 'rep-xphil', hero: 'w', name: 'Kenal: 3...exd4', opening: 'Philidor, Exchange', win: 'setup',
    idea: 'Main 3.d4. Lepas ...exd4, Nxd4, Nc3, Be2, castle dan Bf4.',
    pgn: `1. e4 e5 2. Nf3 d6 {Philidor: jaga e5 dengan pawn.} 3. d4 {Ambil tengah terus.} exd4 {Dia lepaskan tengah.} 4. Nxd4 Nf6 5. Nc3 Be7 6. Be2 O-O 7. O-O Re8 8. Bf4 {Develop dan tekan pawn d6.}`,
    note: 'Engine kata seimbang, tapi kau ada lebih ruang. Plan: Qd2, Rad1 dan f3.',
  },
  {
    id: 'xph-lion', cat: 'rep-xphil', hero: 'w', name: 'Dia main setup Lion', opening: 'Philidor, Lion', win: 'setup',
    idea: 'Lawan ...Nf6, ...Nbd7, ...Be7 dan ...c6, main Nc3, Bc4, castle, a4 dan Re1.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Nf6 4. Nc3 Nbd7 {Lion: pegang e5 dengan piece.} 5. Bc4 {Tekan f7.} Be7 6. O-O O-O 7. a4 {Halang ...b5 kejar bishop.} c6 8. Re1 {Sokong e4. Setup siap.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Ba2, h3 dan Be3. Kau ada lebih ruang.',
  },
  {
    id: 'xph-nf6', cat: 'rep-xphil', hero: 'w', name: 'Dia main 3...Nf6: Qd5', opening: 'Philidor', win: 'setup',
    idea: 'Lawan 3...Nf6, ambil dxe5. Kalau ...Nxe4, Qd5 serang f7 dan knight e4. Lepas tu Bg5 dan exd6.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Nf6 4. dxe5 {Makan.} Nxe4 {Dia ambil e4.} 5. Qd5 {Serang knight e4 dan pawn f7 serentak.} Nc5 6. Bg5 {Serang queen d8.} Be7 7. exd6 Qxd6 8. Nc3 {Develop. Kau lebih laju.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: O-O-O, Bxe7 dan Qd4 atau Qxd6.',
  },
  {
    id: 'xph-bg4', cat: 'rep-xphil', hero: 'w', name: 'Dia main 3...Bg4?', opening: 'Philidor', win: 'setup',
    idea: 'Lawan 3...Bg4, ambil dxe5. Lepas ...Bxf3 Qxf3 dxe5, Bc4 dan Qb3 serang f7 dan b7 serentak.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Bg4? {Silap: pin ni tak tahan.} 4. dxe5 Bxf3 {Kalau ...dxe5, Qxd8+ dan kau menang pawn.} 5. Qxf3 dxe5 6. Bc4 {Ancam Qxf7#.} Nf6 7. Qb3 {Serang f7 dan b7 serentak. Kau menang pawn.}`,
    note: 'Engine bagi Putih kelebihan: kau menang pawn. Plan: Qxb7, lepas tu develop dan castle.',
  },
  {
    id: 'xph-hanham', cat: 'rep-xphil', hero: 'w', name: 'Dia main 3...Nd7: Hanham', opening: 'Philidor, Hanham', win: 'setup',
    idea: 'Lawan 3...Nd7, Bc4 dan castle. Lepas tukar pawn, Ng5 serang f7. Kau dapat pasangan bishop.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Nd7 {Hanham: jaga e5 dengan knight.} 4. Bc4 c6 5. O-O Be7 6. dxe5 dxe5 7. Ng5 {Bishop dan knight serang f7.} Bxg5 8. Qh5 {Serang f7 dan bishop g5.} Qe7 9. Qxg5 {Kau dapat pasangan bishop.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Nc3, Be3 dan Rad1. Pasangan bishop kuat bila posisi terbuka.',
  },
  ],
};
