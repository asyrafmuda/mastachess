// Ruy Lopez, Steinitz Defense (Hitam): 3...d6. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-stein', name: 'Repertoire: Ruy Lopez, Steinitz Defense (Hitam)', short: 'Ruy Lopez: Steinitz', hero: 'b', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["st-kenal"], ["st-c3", "st-oo"], ["st-bxc6", "st-dxe5"]],
    plan: ["Lawan Bb5, jaga e5 dengan ...d6 dan unpin dengan ...Bd7.", "Bila Putih tekan e5 dengan d4 dan Re1, tukar ...exd4 dulu, baru castle. Castle terlalu awal kena trap Tarrasch.", "Setup: ...Nf6, ...Be7, castle, ...Re8 dan ...Bf8."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.Bb5 d6",
      vs: "1.e4",
      extra: true,
      style: "Solid",
      level: 2,
      theory: 1,
      pick: false,
      nick: "Steinitz",
      idea: "Untuk pemain 1...e5: lawan Ruy Lopez, jaga e5 dengan ...d6. Kurang teori dari line ...a6, tapi pasif.",
      pros: ["Kurang teori dari Ruy Lopez biasa", "Pawn e5 dijaga kukuh", "Setup sama dalam hampir semua line"],
      cons: ["Pasif: engine bagi Putih sedikit kelebihan", "Ada trap Tarrasch kalau castle terlalu awal"],
      fit: "Pemain 1...e5 yang nak jawapan senang lawan Ruy Lopez.",
    },
  },
  lessons: [
  {
    id: 'st-kenal', cat: 'rep-stein', hero: 'b', name: 'Kenal Steinitz: tukar dulu, castle kemudian', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Jaga e5 dengan ...d6, ...Bd7 unpin. Lepas Re1, tukar ...exd4 dulu, baru castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 {Ruy Lopez.} d6 {Steinitz: jaga e5 dengan pawn.} 4. d4 Bd7 {Unpin knight c6.} 5. Nc3 Nf6 6. O-O Be7 7. Re1 exd4 {Tukar dulu. Kalau 7...O-O?, ada 8.Bxc6 Bxc6 9.dxe5 dxe5 10.Qxd8 dan Hitam rugi pawn e5, atau lebih teruk kalau dia tamak ambil e4. Ni trap Tarrasch.} 8. Nxd4 O-O {Sekarang baru castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Re8, ...Bf8 dan ...Nxd4 bila sesuai.',
  },
  {
    id: 'st-c3', cat: 'rep-stein', hero: 'b', name: 'Dia main 4.c3', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Lawan 4.c3, ...Bd7, ...Nf6, ...Be7 dan castle. Pegang e5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. c3 {Sedia d4.} Bd7 5. d4 Nf6 6. O-O Be7 7. Nbd2 O-O {Castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Re8 dan ...Bf8, atau tukar ...exd4 bila dia tekan e5.',
  },
  {
    id: 'st-oo', cat: 'rep-stein', hero: 'b', name: 'Dia castle dulu: 4.O-O', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Lawan 4.O-O, sama: ...Bd7, ...Nf6, ...Be7. Lepas Re1, tukar ...exd4 dulu baru castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. O-O Bd7 5. d4 Nf6 6. Nc3 Be7 7. Re1 exd4 {Tukar dulu, elak trap Tarrasch.} 8. Nxd4 O-O`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Re8, ...Bf8 dan ...Nxd4.',
  },
  {
    id: 'st-bxc6', cat: 'rep-stein', hero: 'b', name: 'Dia tukar: 5.Bxc6', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Lawan 5.Bxc6, ambil dengan bishop. Lepas tukar pawn di d4, ...Nf6 serang e4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. d4 Bd7 5. Bxc6 Bxc6 {Bishop c6 tekan e4.} 6. Nc3 exd4 7. Nxd4 Nf6 {Serang e4 lagi.}`,
    note: 'Engine bagi Putih kelebihan: line ni pasif untuk Hitam. Plan: ...Be7, castle dan ...Bd7 atau ...Re8.',
  },
  {
    id: 'st-dxe5', cat: 'rep-stein', hero: 'b', name: 'Dia ambil 5.dxe5', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Lawan 5.dxe5, ambil balik dengan pawn. Bishop ke d6, knight ke e7 dan castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 4. d4 Bd7 5. dxe5 dxe5 {Struktur simetri.} 6. O-O Bd6 {Jaga e5.} 7. Nc3 Nge7 {Sedia castle.}`,
    note: 'Engine kata seimbang. Plan: castle, ...Ng6 dan ...a6.',
  },
  ],
};
