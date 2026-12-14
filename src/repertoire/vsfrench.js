// Lawan French (Putih): Advance Variation. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xfr', name: 'Repertoire: Lawan French, Advance (Putih)', short: 'Lawan French', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xf-kenal"], ["xf-bd7", "xf-nh6"], ["xf-bd7b", "xf-qb6", "xf-ne7"]],
    plan: ["Jaga d4. Itu kepala pawn chain kau: c3, Nf3, dan kadang Na3-c2.", "Lawan ...Qb6, main a3 dan b4 untuk ruang di queenside.", "Lawan ...Nf5, tukar dengan Bd3 atau halau dengan g4."],
    info: {
      moves: "1.e4 e6 2.d4 d5 3.e5",
      vs: "1...e6",
      style: "Ruang",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan French, main Advance: tolak e5. Pegang pawn chain c3-d4-e5 dan ambil ruang di kingside.",
      pros: ["Bishop c8 Hitam terkurung di belakang pawn e6", "Plan jelas: pegang d4, ruang di kingside", "Setup sama dengan Advance lawan Caro-Kann"],
      cons: ["Hitam serang d4 dengan ...c5, ...Nc6, ...Qb6 dan ...Nf5", "Kena tahu bila main a3 dan b4"],
      fit: "Pemain 1.e4 yang suka ruang dan plan yang jelas.",
    },
  },
  lessons: [
  {
    id: 'xf-kenal', cat: 'rep-xfr', hero: 'w', name: 'Kenal Advance: lawan ...Qb6 dan ...c4', opening: 'French, Advance', win: 'setup',
    idea: 'Tolak e5, sokong d4 dengan c3 dan Nf3. Lawan ...Qb6, main a3. Kalau dia tutup dengan ...c4, develop dan castle.',
    pgn: `1. e4 e6 {French.} 2. d4 d5 3. e5 {Advance: ruang, dan bishop c8 dia tersekat.} c5 {Hitam pukul kepala pawn chain, d4.} 4. c3 {Sokong d4 dengan pawn.} Nc6 5. Nf3 Qb6 {Pawn c5, knight c6 dan queen b6 semua tekan d4.} 6. a3 {Sedia b4 untuk ruang di queenside.} c4 {Tutup queenside. Pawn c dia dah tak serang d4.} 7. Nbd2 {Knight kawal b3 dan pukul c4.} Na5 {Knight pun nak ke b3.} 8. Be2 Bd7 9. O-O {Castle. King selamat, plan seterusnya di kingside.}`,
    note: 'Engine kata seimbang. Plan: Rb1 dan b4 untuk ruang, atau Re1 dan Nf1 bawa knight ke kingside.',
  },
  {
    id: 'xf-bd7', cat: 'rep-xfr', hero: 'w', name: 'Dia main 5...Bd7 dan ...Nge7', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan ...Bd7 dan ...Nge7, main Be2 dan Na3. Lepas tukar pawn c, knight ke c2 untuk jaga d4.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Bd7 {Sedia ...Qb6 atau ...cxd4.} 6. Be2 Nge7 {Knight nak ke f5 untuk tekan d4.} 7. Na3 {Knight ke c2 untuk jaga d4.} cxd4 8. cxd4 Nf5 9. Nc2 {Pawn d4 dijaga cukup.}`,
    note: 'Engine kata seimbang. Plan: castle, lepas tu Bd3 untuk tukar knight f5 atau g4 untuk halau dia.',
  },
  {
    id: 'xf-nh6', cat: 'rep-xfr', hero: 'w', name: 'Dia main ...Qb6 dan ...Nh6', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan ...Nh6 (knight nak ke f5), ambil ruang dengan b4. Lepas tukar pawn c, Bb2 jaga d4.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 6. a3 Nh6 {Knight ke f5 melalui h6.} 7. b4 {Ruang di queenside.} cxd4 8. cxd4 Nf5 9. Bb2 {Bishop jaga d4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Ada juga 8.Bxh6 gxh6 9.cxd4, rosakkan pawn kingside dia. Plan: Bd3 untuk tukar knight f5, lepas tu castle.',
  },
  {
    id: 'xf-bd7b', cat: 'rep-xfr', hero: 'w', name: 'Dia main ...Qb6 dan ...Bd7', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan ...Qb6 dan ...Bd7, main a3 dan b4. Bila rook dia ke c8, Bb2 jaga d4.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 6. a3 Bd7 7. b4 {Ruang di queenside, dan pawn c dia kena tukar.} cxd4 8. cxd4 Rc8 {Rook tekan file c.} 9. Bb2 {Jaga d4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bd3, castle dan Nbd2. Kalau dia ...Na5, knight d2 kawal c4 dan b3.',
  },
  {
    id: 'xf-qb6', cat: 'rep-xfr', hero: 'w', name: 'Dia tukar bishop dengan ...Bb5', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan ...Qb6 dan ...Bd7-b5, biar dia tukar bishop. Kau castle dan queen ambil balik di e2.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Qb6 {Queen keluar dulu.} 5. Nf3 Bd7 6. Be2 Bb5 {Dia nak tukar bishop c8 yang tersekat.} 7. O-O {Castle dulu, biar dia tukar.} Bxe2 8. Qxe2 {Queen ambil balik. Kau dah castle dan semua sedia untuk Nbd2 atau dxc5.}`,
    note: 'Engine kata seimbang. Plan: Nbd2, lepas tu dxc5 dan b4 untuk ruang. Bishop c8 yang tersekat dah dia tukar, jadi posisi dia lebih selesa. Kau tetap ada ruang lebih.',
  },
  {
    id: 'xf-ne7', cat: 'rep-xfr', hero: 'w', name: 'Dia main 5...Nge7', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan ...Nge7 terus, main Na3. Lepas tukar pawn c dan ...Nf5, Nc2 jaga d4.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Nge7 {Knight ke f5 untuk tekan d4.} 6. Na3 {Knight ke c2 untuk jaga d4.} cxd4 7. cxd4 Nf5 8. Nc2 {Pawn d4 dijaga cukup.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bd3 untuk tukar knight f5, castle, lepas tu Bd2 dan rook ke c1.',
  },
  ],
};
