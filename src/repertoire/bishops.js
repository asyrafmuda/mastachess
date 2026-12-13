// Bishop's Opening (Putih): 1.e4 e5 2.Bc4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-bish', name: "Repertoire: Bishop's Opening (Putih)", short: "Bishop's Opening", hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["bo-kenal"], ["bo-bc5", "bo-d5"], ["bo-2bc5", "bo-c6"]],
    plan: ["Bishop ke c4 dulu, knight g1 kemudian. Banyak line masuk Italian.", "Pawn d3 jaga e4. Tengah kecil tapi kukuh, lepas tu c3 dan d4 bila sedia.", "Bishop c4 undur ke b3 bila diserang ...d5 atau ...b5. Dia terus tekan f7."],
    info: {
      moves: "1.e4 e5 2.Bc4",
      style: "Fleksibel",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Bishop terus ke c4 tuju f7 sebelum knight keluar. Lawan Petrov tak jadi, dan kau boleh masuk Italian atau Vienna ikut suka.",
      pros: ["Elak Petrov (2.Nf3 Nf6)", "Teori sikit, plan sama macam Italian", "Bishop tekan f7 dari awal"],
      cons: ["Kurang tekanan pada e5 sebab knight belum keluar", "Hitam dapat main ...d5 senang"],
      fit: "Pemain Italian yang tak suka lawan Petrov.",
    },
  },
  lessons: [
  {
    id: 'bo-kenal', cat: 'rep-bish', hero: 'w', name: "Kenal Bishop's Opening: lawan ...c6 dan ...d5", opening: "Bishop's Opening", win: 'setup',
    idea: 'Bishop ke c4, d3 jaga e4, lepas tu Nf3. Lawan ...c6 dan ...d5, undur bishop ke b3. Bila dia ...dxe4, knight lompat ke g5 dan e4.',
    pgn: `1. e4 e5 2. Bc4 {Bishop terus ke c4, tuju f7.} Nf6 3. d3 {Jaga e4 dengan pawn.} c6 {Sedia ...d5.} 4. Nf3 d5 5. Bb3 {Undur. Bishop tetap tengok f7.} Bd6 6. Nc3 dxe4 7. Ng5 {Knight serang f7 dan sedia ambil e4.} O-O 8. Ngxe4 Nxe4 9. Nxe4 {Knight kuat di e4 dan serang bishop d6.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Be3, Qh5 atau Qf3, lepas tu castle. Bishop b3 kekal tekan f7.',
  },
  {
    id: 'bo-bc5', cat: 'rep-bish', hero: 'w', name: 'Dia main 3...Bc5', opening: "Bishop's Opening", win: 'setup',
    idea: 'Lawan ...Bc5, main Nf3, c3, castle dan Bb3. Sama macam Italian perlahan.',
    pgn: `1. e4 e5 2. Bc4 Nf6 3. d3 Bc5 4. Nf3 d6 5. c3 {Sedia d4 dan petak undur c2 untuk bishop.} O-O 6. O-O a6 7. Bb3 {Undur awal, elak ...b5 dengan tempo.} Ba7 8. Nbd2 {Knight ke f1 dan g3 nanti.}`,
    note: 'Engine kata seimbang. Plan: Re1, Nf1 dan Ng3, lepas tu d4. Sama macam Italian perlahan.',
  },
  {
    id: 'bo-d5', cat: 'rep-bish', hero: 'w', name: 'Dia main 3...d5', opening: "Bishop's Opening", win: 'setup',
    idea: 'Lawan 3...d5, ambil exd5. Develop Nf3, castle dan Re1 tekan pawn e5.',
    pgn: `1. e4 e5 2. Bc4 Nf6 3. d3 d5 {Dia buka tengah.} 4. exd5 Nxd5 5. Nf3 {Serang pawn e5.} Nc6 6. O-O Be7 7. Re1 {Tekan e5 lagi. Pawn tu sasaran.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nbd2 dan Ne4, atau c3 dan d4.',
  },
  {
    id: 'bo-2bc5', cat: 'rep-bish', hero: 'w', name: 'Dia main 2...Bc5', opening: "Bishop's Opening", win: 'setup',
    idea: 'Lawan 2...Bc5, Nf3 dan c3 sedia d4. Lepas tukar, check ...Bb4+ dijawab dengan Bd2 dan tukar.',
    pgn: `1. e4 e5 2. Bc4 Bc5 {Dia tiru.} 3. Nf3 d6 4. c3 {Sedia d4.} Nf6 5. d4 {Ambil tengah.} exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 {Dua pawn di tengah.}`,
    note: 'Engine kata seimbang. Plan: castle, Qb3 tekan b7 dan f7, lepas tu e5 atau d5.',
  },
  {
    id: 'bo-c6', cat: 'rep-bish', hero: 'w', name: 'Dia main 2...c6', opening: "Bishop's Opening", win: 'setup',
    idea: 'Lawan 2...c6 (sedia ...d5), main Nf3 dan undur Bb3 bila ...d5. Lepas tu Nc3 dan d3.',
    pgn: `1. e4 e5 2. Bc4 c6 {Sedia ...d5.} 3. Nf3 d5 4. Bb3 {Undur. Kalau ...dxe4, Nxe5 dan bishop tekan f7.} a5 5. a4 {Halang ...a4 kejar bishop.} Nf6 6. Nc3 Bd6 7. d3 {Jaga e4. Semua piece sedia untuk castle.}`,
    note: 'Engine kata seimbang. Plan: castle, Bg5 pin knight f6, dan Re1.',
  },
  ],
};
