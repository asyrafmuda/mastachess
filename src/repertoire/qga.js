// Queen's Gambit Accepted (Hitam): 1.d4 d5 2.c4 dxc4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-qga', name: "Repertoire: Queen's Gambit Accepted (Hitam)", short: "Queen's Gambit Accepted", hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["qa-kenal"], ["qa-dxc5", "qa-e4"], ["qa-e3", "qa-nc3", "qa-qa4", "qa-nc3b"]],
    plan: ["Biasanya Putih ambil balik pawn c4. Jangan buang masa nak simpan dia: develop dan pukul tengah.", "Pukul pawn d4 dengan ...c5 atau ...e5.", "Bila pawn d4 dia jadi terpencil, kawal petak d5 dan tukar piece."],
    info: {
      moves: "1.d4 d5 2.c4 dxc4",
      vs: "1.d4",
      style: "Klasik",
      level: 2,
      theory: 2,
      pick: false,
      nick: "QGA",
      idea: "Ambil pawn c4, tapi jangan cuba simpan dia. Guna masa Putih ambil balik pawn untuk develop dan pukul tengah dengan ...c5 atau ...e5.",
      pros: ["Posisi terbuka, piece Hitam bebas", "Plan senang: ...Nf6, ...e6, ...c5", "Elak struktur tertutup QGD"],
      cons: ["Putih dapat tengah dan develop laju", "Silap besar kalau cuba pegang pawn dengan ...b5 terlalu awal"],
      fit: "Pemain yang suka posisi terbuka lawan 1.d4.",
    },
  },
  lessons: [
  {
    id: 'qa-kenal', cat: 'rep-qga', hero: 'b', name: 'Kenal QGA: line klasik', opening: "QGA, Classical", win: 'setup',
    idea: 'Ambil c4, biar dia ambil balik. Main ...Nf6, ...e6, ...c5 dan ...a6. Bila pawn d4 dia terpencil, castle dan kawal d5.',
    pgn: `1. d4 d5 2. c4 {Queen's Gambit.} dxc4 {Ambil pawn.} 3. Nf3 Nf6 4. e3 {Sedia ambil balik dengan bishop.} e6 5. Bxc4 c5 {Pukul d4 terus.} 6. O-O a6 {Sedia ...b5 dengan tempo pada bishop.} 7. a4 {Halang ...b5.} Nc6 8. Qe2 cxd4 9. Rd1 {Rook ke file d, sedia ambil balik d4.} Be7 10. exd4 O-O {Pawn d4 dia terpencil. Kawal petak d5 dan tukar piece.}`,
    note: 'Engine kata seimbang. Plan: bawa knight ke d5 (depan pawn d4), lepas tu ...b6 dan ...Bb7.',
  },
  {
    id: 'qa-dxc5', cat: 'rep-qga', hero: 'b', name: 'Dia tukar queen: 7.dxc5', opening: "QGA, Classical", win: 'setup',
    idea: 'Lawan 7.dxc5, tukar queen dan ambil balik dengan bishop. Tanpa queen, king di e7 selamat.',
    pgn: `1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. e3 e6 5. Bxc4 c5 6. O-O a6 7. dxc5 {Tukar pawn dan tawar tukar queen.} Qxd1 8. Rxd1 Bxc5 {Tanpa queen. King kau boleh duduk di e7.}`,
    note: 'Engine bagi Putih sedikit kelebihan sebab develop lebih laju. Plan: ...Ke7, ...b5, ...Bb7 dan ...Nbd7.',
  },
  {
    id: 'qa-e4', cat: 'rep-qga', hero: 'b', name: 'Dia ambil tengah: 3.e4', opening: "QGA, Central", win: 'setup',
    idea: 'Lawan 3.e4, pukul balik dengan ...e5. Lepas ...exd4, tawar tukar bishop dengan ...Be6. Jaga b7 dan e6 dengan ...Qd7.',
    pgn: `1. d4 d5 2. c4 dxc4 3. e4 {Ambil tengah terus.} e5 {Pukul balik d4.} 4. Nf3 exd4 5. Bxc4 Nc6 6. O-O Be6 {Tawar tukar bishop.} 7. Bxe6 fxe6 8. Qb3 {Serang b7 dan e6.} Qd7 {Jaga dua-dua.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Kalau dia makan 9.Qxb7 Rb8 10.Qa6, rook kau aktif di file b dan pawn d4 masih milik kau.',
  },
  {
    id: 'qa-e3', cat: 'rep-qga', hero: 'b', name: 'Dia main 3.e3', opening: "QGA, Old Variation", win: 'setup',
    idea: 'Lawan 3.e3, pukul tengah dengan ...e5. Lepas tukar pawn, pawn d4 dia terpencil. Develop dan castle.',
    pgn: `1. d4 d5 2. c4 dxc4 3. e3 {Sedia Bxc4.} e5 {Pukul d4 sekarang.} 4. Bxc4 exd4 5. exd4 {Pawn d4 dia terpencil.} Nf6 6. Nf3 Be7 7. O-O O-O {Develop dan castle. Sasaran: pawn d4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nbd7-b6 atau ...c6, kawal petak d5.',
  },
  {
    id: 'qa-nc3', cat: 'rep-qga', hero: 'b', name: 'Dia main 3.Nc3 dan 4.e4', opening: "QGA", win: 'setup',
    idea: 'Lawan 3.Nc3 Nf6 4.e4, pukul dengan ...e5. Tukar queen, lepas tu ...Bc5 serang knight d4. Pawn c4 masih milik kau.',
    pgn: `1. d4 d5 2. c4 dxc4 3. Nc3 Nf6 4. e4 {Ambil tengah.} e5 {Pukul balik d4.} 5. Nf3 exd4 6. Qxd4 Qxd4 7. Nxd4 Bc5 {Serang knight d4. Pawn c4 masih milik kau.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: ...Nc6 dan castle, jaga pawn c4 dengan ...Be6 kalau perlu.',
  },
  {
    id: 'qa-qa4', cat: 'rep-qga', hero: 'b', name: 'Dia check: 4.Qa4+', opening: "QGA", win: 'setup',
    idea: 'Lawan 4.Qa4+, block dengan ...c6. Bila queen ambil c4, keluarkan bishop ke f5 dulu, lepas tu ...e6 dan ...Nbd7.',
    pgn: `1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. Qa4+ {Check dan ambil balik pawn.} c6 5. Qxc4 Bf5 {Bishop keluar sebelum ...e6.} 6. Nc3 e6 7. g3 Nbd7 {Setup solid macam Slav.}`,
    note: 'Engine kata seimbang. Plan: ...Be7, castle, dan ...Nb6 atau ...Be4 bila sesuai.',
  },
  {
    id: 'qa-nc3b', cat: 'rep-qga', hero: 'b', name: 'Dia main 3.Nf3 dan 4.Nc3', opening: "QGA", win: 'setup',
    idea: 'Lawan 4.Nc3, main ...a6 supaya dia buang tempo dengan a4. Lepas tu ...Nc6, ...Bg4 dan ...Bb4 tekan tengah.',
    pgn: `1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. Nc3 a6 {Sedia ...b5. Putih kena buang tempo dengan a4.} 5. a4 {Halang ...b5.} Nc6 6. e4 Bg4 {Pin knight f3, tekan d4.} 7. Be3 e6 8. Bxc4 Bb4 {Pin knight c3, tekan e4.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: ...Bxc3 dan ...Nxe4 bila pawn e4 kurang dijaga, atau castle dulu.',
  },
  ],
};
