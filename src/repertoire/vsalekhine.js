// Lawan Alekhine (Putih): Modern, 4.Nf3. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xale', name: "Repertoire: Lawan Alekhine's Defense (Putih)", short: 'Lawan Alekhine', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xa-kenal"], ["xa-g6", "xa-dxe5"], ["xa-nc6", "xa-c6", "xa-ne4"]],
    plan: ["Tolak e5 dan d4. Knight dia akan kena kejar.", "Develop tenang: Nf3, Be2, castle, lepas tu c4 halau knight d5.", "Jangan tergesa tolak semua pawn. Pawn yang terlalu jauh jadi sasaran."],
    info: {
      moves: "1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3",
      vs: "1...Nf6",
      style: "Ruang",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan Alekhine, kejar knight dengan e5, ambil tengah dengan d4, lepas tu develop tenang dengan Nf3. Kau dapat ruang besar.",
      pros: ["Ruang besar di tengah", "Plan senang: develop dan c4", "Engine bagi Putih kelebihan dalam kebanyakan line"],
      cons: ["Hitam tunggu pawn kau terlalu jauh, lepas tu serang dengan ...d6 dan ...c5", "Setup Hitam banyak (...Bg4, ...g6, ...dxe5)"],
      fit: "Semua pemain 1.e4.",
    },
  },
  lessons: [
  {
    id: 'xa-kenal', cat: 'rep-xale', hero: 'w', name: 'Kenal: Modern 4.Nf3, lawan ...Bg4', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Kejar knight dengan e5, d4, Nf3. Lawan ...Bg4, Be2, castle, h3, c4 dan Nc3.',
    pgn: `1. e4 Nf6 {Alekhine: jemput pawn kau ke depan.} 2. e5 {Kejar knight.} Nd5 3. d4 {Ambil tengah.} d6 {Pukul pawn e5.} 4. Nf3 {Modern: develop tenang dan jaga e5.} Bg4 {Pin knight f3.} 5. Be2 e6 6. O-O Be7 7. h3 Bh5 8. c4 {Kejar knight d5.} Nb6 9. Nc3 O-O 10. Be3 {Tengah besar dan semua piece keluar.}`,
    note: 'Engine bagi Putih kelebihan. Plan: exd6, b3 atau Qb3, dan d5 bila sesuai.',
  },
  {
    id: 'xa-g6', cat: 'rep-xale', hero: 'w', name: 'Dia main 4...g6', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Lawan ...g6, Bc4 kejar knight, Bb3, Qe2, castle dan h3.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 g6 {Bishop ke g7.} 5. Bc4 {Kejar knight d5.} Nb6 6. Bb3 Bg7 7. Qe2 {Queen jaga e5 dan sedia castle.} Nc6 8. O-O O-O 9. h3 {Halang ...Bg4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Re1, c3 dan Nbd2. Pegang pawn e5.',
  },
  {
    id: 'xa-dxe5', cat: 'rep-xale', hero: 'w', name: 'Dia ambil 4...dxe5', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Lawan ...dxe5, ambil balik dengan knight. Bc4 tekan f7, castle dan Re1.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 dxe5 5. Nxe5 {Knight kuat di tengah.} g6 6. Bc4 {Tekan knight d5 dan f7.} c6 7. O-O Bg7 8. Re1 {Rook sokong knight e5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bb3, Nd2-f3, dan c4 bila sedia.',
  },
  {
    id: 'xa-nc6', cat: 'rep-xale', hero: 'w', name: 'Dia main 4...Nc6', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Lawan ...Nc6, kejar dengan c4. Lepas ...Nb6, sacrifice pawn e6 untuk rosakkan pawn dia, lepas tu h4.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 Nc6 5. c4 {Kejar knight.} Nb6 6. e6 {Sacrifice pawn: pawn e dia rosak dan bishop c8 tersekat.} fxe6 7. Nc3 g6 8. h4 {Serang kingside.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: h5, Be3 dan Bd3. Pawn e6 dia lemah.',
  },
  {
    id: 'xa-c6', cat: 'rep-xale', hero: 'w', name: 'Dia main 4...c6', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Lawan ...c6, Be2 dan castle. Kalau dia ...dxe5, knight ambil balik dan undur ke f3.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 c6 5. Be2 dxe5 6. Nxe5 Nd7 {Cabar knight e5.} 7. Nf3 g6 8. O-O {Setup siap. Kau ada lebih ruang.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: c4, Nc3 dan Re1.',
  },
  {
    id: 'xa-ne4', cat: 'rep-xale', hero: 'w', name: 'Dia main 2...Ne4', opening: 'Alekhine, Mokele Mbembe', win: 'setup',
    idea: 'Lawan 2...Ne4, kejar dengan d3 dan d4. Knight dia buang masa, kau ambil tengah.',
    pgn: `1. e4 Nf6 2. e5 Ne4 {Knight ke tengah, tapi tak selamat.} 3. d3 {Kejar knight.} Nc5 4. d4 {Kejar lagi.} Ne6 5. Nf3 d5 6. c4 {Pukul tengah. Knight dia dah gerak empat kali.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Nc3, cxd5 dan Bd3. Develop laju.',
  },
  ],
};
