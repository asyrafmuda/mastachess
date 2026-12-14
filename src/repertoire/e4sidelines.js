// King's Pawn Sidelines (Hitam): jawapan 1...e5 bila Putih main pelik. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-kps', name: 'Repertoire: Sideline 1.e4 e5 (Hitam)', short: 'Sideline 1.e4 e5', hero: 'b', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["kps-qh5"], ["kps-center", "kps-danish"], ["kps-ponz", "kps-bc4"]],
    plan: ["Bila queen Putih keluar awal, develop dengan tempo dan kejar dia.", "Lawan gambit, ambil pawn yang selamat, lepas tu ...d5 untuk bebas.", "Jaga f7. Banyak line pelik tuju petak tu."],
    info: {
      moves: "1.e4 e5 dan move kedua pelik",
      vs: "1.e4",
      extra: true,
      style: "Develop laju",
      level: 1,
      theory: 1,
      pick: false,
      nick: "Sideline 1...e5",
      idea: "Untuk pemain 1...e5: jawapan bila Putih main Wayward Queen (2.Qh5), Center Game, Danish Gambit, Ponziani atau Bishop's Opening.",
      pros: ["Elak trap yang laju", "Kau dapat develop dengan tempo", "Line pendek"],
      cons: ["Kena kenal banyak line kecil"],
      fit: "Pemain 1...e5 yang selalu jumpa lawan dengan opening pelik.",
    },
  },
  lessons: [
  {
    id: 'kps-qh5', cat: 'rep-kps', hero: 'b', name: 'Lawan 2.Qh5: Wayward Queen', opening: 'Wayward Queen Attack', win: 'setup',
    idea: 'Lawan 2.Qh5, jaga e5 dengan ...Nc6. Lawan Bc4, ...g6. Lawan Qf3, ...Nf6. Lepas tu ...Bg7, ...d6 dan ...Bg4 kejar queen.',
    pgn: `1. e4 e5 2. Qh5 {Queen keluar awal, serang e5 dan f7.} Nc6 {Jaga e5.} 3. Bc4 {Ancam Qxf7#.} g6 {Halau queen dan tutup jalan ke f7.} 4. Qf3 {Ancam Qxf7# lagi.} Nf6 {Block. Knight develop dengan tempo.} 5. Ne2 Bg7 6. Nbc3 d6 7. d3 Bg4 {Kejar queen lagi.}`,
    note: 'Engine kata seimbang. Plan: castle, ...Na5 tukar bishop c4, atau ...Nd4.',
  },
  {
    id: 'kps-center', cat: 'rep-kps', hero: 'b', name: 'Lawan Center Game: 2.d4 exd4 3.Qxd4', opening: 'Center Game', win: 'setup',
    idea: 'Lawan Center Game, ...Nc6 kejar queen. Lepas Qe3, ...Nf6, ...Bb4, castle dan ...Re8 tekan e4.',
    pgn: `1. e4 e5 2. d4 exd4 3. Qxd4 {Queen ke tengah awal.} Nc6 {Kejar queen dengan tempo.} 4. Qe3 Nf6 5. Nc3 Bb4 {Pin knight c3, tekan e4.} 6. Bd2 O-O 7. O-O-O Re8 {Rook tekan pawn e4.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: ...d6 dan ...Bd7, terus tekan pawn e4.',
  },
  {
    id: 'kps-danish', cat: 'rep-kps', hero: 'b', name: 'Lawan Danish Gambit: 3.c3', opening: 'Danish Gambit', win: 'setup',
    idea: 'Lawan Danish Gambit, jangan tamak. Main ...d5 bagi balik pawn dan develop. Tukar bishop di f3, lepas tu ...Qc4 halang castle.',
    pgn: `1. e4 e5 2. d4 exd4 3. c3 {Danish Gambit: dia bagi pawn.} d5 {Jawapan paling selamat: pukul tengah.} 4. exd5 Qxd5 5. cxd4 Nc6 {Serang d4.} 6. Nf3 Bg4 {Pin, tekan d4 lagi.} 7. Be2 Bxf3 8. Bxf3 Qc4 {Queen halang king dia castle.}`,
    note: 'Engine kata seimbang. Plan: ...O-O-O dan tekan pawn d4.',
  },
  {
    id: 'kps-ponz', cat: 'rep-kps', hero: 'b', name: 'Lawan Ponziani: 3.c3', opening: 'Ponziani Opening', win: 'setup',
    idea: 'Lawan Ponziani, serang e4 dengan ...Nf6. Lepas d4 Nxe4 d5, main ...Bc5! Lepas dxc6, ...Bxf2+ dan ...Bb6.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. c3 {Ponziani: sedia d4.} Nf6 {Serang e4.} 4. d4 Nxe4 {Ambil e4.} 5. d5 {Kejar knight c6.} Bc5 {Abaikan. Tuju f2.} 6. dxc6 Bxf2+ 7. Ke2 Bb6 {King dia di tengah, dan pawn c6 dia boleh ambil nanti.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: ...dxc6 atau ...bxc6, castle, dan serang king e2.',
  },
  {
    id: 'kps-bc4', cat: 'rep-kps', hero: 'b', name: "Lawan Bishop's Opening: 2.Bc4", opening: "Bishop's Opening", win: 'setup',
    idea: "Lawan 2.Bc4, ...Nf6 serang e4. Lepas d3, ...c6 dan ...d5. Lepas tu ...Bd6 dan castle.",
    pgn: `1. e4 e5 2. Bc4 Nf6 {Serang e4.} 3. d3 c6 {Sedia ...d5.} 4. Nf3 d5 {Ambil tengah, kejar bishop.} 5. Bb3 Bd6 6. Nc3 O-O {King selamat. Tengah kau kukuh.}`,
    note: 'Engine kata seimbang. Plan: ...Nbd7, ...Re8 dan ...h6.',
  },
  ],
};
