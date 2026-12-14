// Philidor Defense (Hitam): 1.e4 e5 2.Nf3 d6. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-phil', name: 'Repertoire: Philidor Defense (Hitam)', short: 'Philidor Defense', hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["ph-kenal"], ["ph-lion", "ph-dxe5"], ["ph-bc4", "ph-nc3"]],
    plan: ["Jaga e5 dengan pawn d6. Setup ringkas: ...Nf6, ...Be7, castle, ...Re8 dan ...Bf8.", "Dalam setup Lion, ...c6 dan ...b6 bagi ruang. Tunggu, lepas tu ...exd4 atau ...b5.", "Jaga f7. Banyak trap Putih guna Bc4 dan Ng5."],
    info: {
      moves: "1.e4 e5 2.Nf3 d6",
      vs: "1.e4",
      style: "Solid",
      level: 1,
      theory: 1,
      pick: false,
      nick: "Philidor",
      idea: "Jaga e5 dengan pawn d6, bukan knight. Setup senang dan solid, kurang teori dari 2...Nc6.",
      pros: ["Setup ringkas, sama lawan hampir semua move", "Elak Italian, Ruy Lopez dan Scotch", "Kurang hafal"],
      cons: ["Pasif: engine bagi Putih sedikit kelebihan", "Bishop f8 sempit di e7", "Ada trap kalau main susunan yang salah"],
      fit: "Pemain baru yang nak setup senang lawan 1.e4 tanpa banyak teori.",
    },
  },
  lessons: [
  {
    id: 'ph-kenal', cat: 'rep-phil', hero: 'b', name: 'Kenal Philidor: 3...exd4', opening: 'Philidor, Exchange', win: 'setup',
    idea: 'Jaga e5 dengan ...d6. Lawan 3.d4, ambil exd4. Lepas tu ...Nf6, ...Be7, castle, ...Re8 dan ...Bf8.',
    pgn: `1. e4 e5 2. Nf3 d6 {Philidor: jaga e5 dengan pawn.} 3. d4 exd4 {Tukar. Line paling senang.} 4. Nxd4 Nf6 {Serang e4.} 5. Nc3 Be7 6. Be2 O-O 7. O-O Re8 {Tekan e4.} 8. f4 Bf8 {Bishop jaga raja dan sokong rook e8.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...c6, ...Nbd7 dan ...Qb6 atau ...d5.',
  },
  {
    id: 'ph-lion', cat: 'rep-phil', hero: 'b', name: 'Setup Lion: ...Nbd7 dan ...c6', opening: 'Philidor, Lion', win: 'setup',
    idea: 'Lawan 3.d4, pegang e5 dengan ...Nf6 dan ...Nbd7. Lepas tu ...Be7, castle, ...c6 dan ...b6.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Nf6 {Pegang e5, serang e4.} 4. Nc3 Nbd7 {Lion: knight sokong e5.} 5. Bc4 Be7 6. O-O O-O {Castle dulu sebelum fikir lain.} 7. Re1 c6 8. a4 b6 {Ruang untuk bishop c8 ke b7 atau a6.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Bb7 atau ...a6, lepas tu ...b5 atau ...exd4.',
  },
  {
    id: 'ph-dxe5', cat: 'rep-phil', hero: 'b', name: 'Dia ambil 4.dxe5', opening: 'Philidor', win: 'setup',
    idea: 'Lawan 4.dxe5 Nxe4 5.Qd5, undur ...Nc5. Lawan Bg5, main ...Qd7, lepas tu ambil balik pawn d6 dengan bishop.',
    pgn: `1. e4 e5 2. Nf3 d6 3. d4 Nf6 4. dxe5 Nxe4 5. Qd5 {Serang knight e4.} Nc5 {Knight lari ke c5.} 6. Bg5 {Serang queen d8.} Qd7 {Queen lari.} 7. exd6 Bxd6 {Ambil balik pawn. Piece kau aktif.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, ...Nc6 dan ...Ne6 halau bishop g5.',
  },
  {
    id: 'ph-bc4', cat: 'rep-phil', hero: 'b', name: 'Dia main 3.Bc4', opening: 'Philidor', win: 'setup',
    idea: 'Lawan 3.Bc4, main ...Be7 dulu supaya Ng5 tak bahaya. Lepas d4, tukar exd4, ...Nf6, castle dan ...Re8.',
    pgn: `1. e4 e5 2. Nf3 d6 3. Bc4 Be7 {Bishop keluar dulu. Ng5 sekarang tak serang apa-apa.} 4. d4 exd4 5. Nxd4 Nf6 6. Nc3 O-O 7. O-O Re8 {Tekan e4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Bf8, ...c6 dan ...d5.',
  },
  {
    id: 'ph-nc3', cat: 'rep-phil', hero: 'b', name: 'Dia main 3.Nc3', opening: 'Philidor, Lion', win: 'setup',
    idea: 'Lawan 3.Nc3, main ...Nf6. Lepas d4, ...Nbd7 dan setup Lion.',
    pgn: `1. e4 e5 2. Nf3 d6 3. Nc3 Nf6 4. d4 Nbd7 {Masuk setup Lion.} 5. Bc4 Be7 6. O-O O-O {Castle dulu.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...c6, ...b6 atau ...h6, sama macam setup Lion.',
  },
  ],
};
