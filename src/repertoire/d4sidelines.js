// Queen's Pawn Sidelines (Hitam): jawapan 1...d5 bila Putih tak main 2.c4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-qps', name: 'Repertoire: Sideline 1.d4 d5 (Hitam)', short: 'Sideline 1.d4 d5', hero: 'b', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["qps-london"], ["qps-colle", "qps-jobava"], ["qps-bdg", "qps-veresov", "qps-bg5"]],
    plan: ["Lawan London dan Colle, pukul dengan ...c5 dan keluarkan bishop c8 sebelum ...e6.", "Lawan Jobava (Nc3 dan Bf4), jaga petak c7 dari Nb5.", "Lawan Blackmar-Diemer, ambil pawn yang dia bagi dan develop."],
    info: {
      moves: "1.d4 d5 dan move kedua lain",
      vs: "1.d4",
      extra: true,
      style: "Solid",
      level: 1,
      theory: 1,
      pick: false,
      nick: "Sideline 1...d5",
      idea: "Untuk pemain 1...d5: jawapan bila Putih tak main 2.c4. London, Colle, Jobava, Blackmar-Diemer, Veresov dan 2.Bg5.",
      pros: ["Setup senang dan solid", "Line pendek", "Elak trap system Putih"],
      cons: ["Kena kenal beberapa system Putih yang berbeza"],
      fit: "Pemain QGD, Slav atau QGA yang selalu jumpa London atau system lain.",
    },
  },
  lessons: [
  {
    id: 'qps-london', cat: 'rep-qps', hero: 'b', name: 'Lawan London: ...c5 dan ...Qb6', opening: 'London System', win: 'setup',
    idea: 'Lawan London, pukul dengan ...c5, ...Nc6 dan ...Qb6 tekan b2. Lepas ...c4, ...g6, ...Bg7 dan castle.',
    pgn: `1. d4 d5 2. Bf4 {London System.} Nf6 3. e3 c5 {Pukul d4.} 4. c3 Nc6 5. Nd2 Qb6 {Tekan b2: bishop f4 dah tinggalkan dia.} 6. Qb3 c4 {Kejar queen.} 7. Qc2 g6 {Jangan ...Bf5? sebab queen c2 makan. Bishop ke g7.} 8. h3 Bg7 9. Ngf3 O-O {Raja selamat. Ruang di queenside milik kau.}`,
    note: 'Engine kata seimbang. Plan: ...Bf5 bila boleh tukar bishop, ...b5 dan ...b4.',
  },
  {
    id: 'qps-colle', cat: 'rep-qps', hero: 'b', name: 'Lawan Colle: ...Bf5 dulu', opening: 'Colle System', win: 'setup',
    idea: 'Lawan Colle (e3 dan Bd3), keluarkan bishop ke f5 sebelum ...e6. Lepas tukar, ...Qc8 jaga pawn.',
    pgn: `1. d4 d5 2. Nf3 Nf6 3. e3 {Colle: tenang.} Bf5 {Keluarkan bishop sebelum ...e6.} 4. Bd3 e6 5. Bxf5 exf5 {Pawn f5 kawal e4.} 6. Qd3 Qc8 {Jaga pawn f5 dan b7.}`,
    note: 'Engine kata seimbang. Plan: ...Bd6, castle, ...c5 dan ...Nc6.',
  },
  {
    id: 'qps-jobava', cat: 'rep-qps', hero: 'b', name: 'Lawan Jobava: 2.Nc3 dan 3.Bf4', opening: 'Jobava London', win: 'setup',
    idea: 'Lawan Jobava, ...c5 dan tukar ...cxd4 terus supaya Nb5 tak bahaya. ...a6, ...Nc6 dan ...Bg4.',
    pgn: `1. d4 d5 2. Nc3 Nf6 3. Bf4 {Jobava London: Nb5 boleh serang c7.} c5 4. e3 cxd4 {Tukar terus. Jangan ...Nc6? 5.Nb5.} 5. exd4 a6 {Halang Nb5.} 6. Nf3 Nc6 7. Be2 Bg4 {Semua piece aktif.}`,
    note: 'Engine kata seimbang. Plan: ...e6, ...Bd6 dan castle.',
  },
  {
    id: 'qps-bdg', cat: 'rep-qps', hero: 'b', name: 'Lawan Blackmar-Diemer: ambil pawn', opening: 'Blackmar-Diemer Gambit', win: 'setup',
    idea: 'Lawan 2.e4, ambil dxe4. Lepas f3, ambil exf3 juga. Lepas tu ...Bf5 tukar bishop, ...c6, ...g6 dan ...Bg7.',
    pgn: `1. d4 d5 2. e4 {Blackmar-Diemer: dia bagi pawn.} dxe4 3. Nc3 Nf6 4. f3 exf3 {Ambil. Kau pawn lebih.} 5. Nxf3 Bf5 {Bishop aktif, sedia tukar bishop d3.} 6. Bd3 Bxd3 7. Qxd3 c6 8. Bd2 g6 9. O-O-O Bg7 {Raja kau akan castle kingside. Kau pawn lebih.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: castle, ...Nbd7 dan ...e6. Jaga raja dulu, pawn lebih akan menang nanti. Tengok juga Halosar Trap dalam bahagian Trap.',
  },
  {
    id: 'qps-veresov', cat: 'rep-qps', hero: 'b', name: 'Lawan Veresov: 3.Bg5', opening: 'Richter-Veresov Attack', win: 'setup',
    idea: 'Lawan 2.Nc3 Nf6 3.Bg5, ...Nbd7. Lepas Nf3, ...h6, ...e6 dan ...c5.',
    pgn: `1. d4 d5 2. Nc3 Nf6 3. Bg5 {Veresov: pin knight f6.} Nbd7 {Sokong knight f6.} 4. Nf3 h6 5. Bh4 e6 6. e3 c5 {Pukul d4.}`,
    note: 'Engine kata seimbang. Plan: ...Be7, castle dan ...a6.',
  },
  {
    id: 'qps-bg5', cat: 'rep-qps', hero: 'b', name: 'Lawan 2.Bg5', opening: "Queen's Pawn, Levitsky", win: 'setup',
    idea: 'Lawan 2.Bg5, tanya dengan ...h6. Lepas Bh4, ...c6 dan ...Qb6 tekan b2. Lepas b3, ...Bf5.',
    pgn: `1. d4 d5 2. Bg5 {Bishop keluar awal.} h6 3. Bh4 c6 4. Nf3 Qb6 {Tekan b2: bishop dah tinggalkan dia.} 5. b3 Bf5 {Bishop aktif.}`,
    note: 'Engine kata seimbang. Plan: ...Nd7, ...e6 dan ...Ngf6.',
  },
  ],
};
