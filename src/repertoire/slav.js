// Slav Defense (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-slav', name: 'Repertoire: Slav Defense (Hitam)', short: 'Slav Defense', hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["slav-kenal"], ["slav-main", "slav-exch"], ["slav-qb3", "slav-bc8", "slav-london"]],
    plan: ["Bishop c8 keluar ke f5 atau g4 sebelum ...e6. Itu kunci Slav.", "Lepas setup siap, buka tengah dengan ...e5 atau ...c5.", "Kalau dia serang b7 dengan Qb3, tawar tukar dengan ...Qb6, atau undur bishop ke c8 untuk jaga b7."],
    info: {
      moves: "1.d4 d5 2.c4 c6",
      vs: "1.d4",
      style: "Solid",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Jaga d5 dengan pawn c, bukan pawn e. Bishop c8 boleh keluar ke f5 dulu, lepas tu baru ...e6.",
      pros: ["Bishop c8 tak terkurung macam dalam QGD", "Struktur sama macam Caro-Kann, jadi senang kalau kau main Caro-Kann", "Solid, kurang trap"],
      cons: ["Line 4.Nc3 dxc4 ada sedikit teori", "Kalau lawan main tenang, susah nak menang cepat"],
      fit: "Pemain Caro-Kann yang nak idea sama lawan 1.d4.",
    },
  },
  lessons: [
  {
    id: 'slav-kenal', cat: 'rep-slav', hero: 'b', name: 'Kenal Slav: bishop keluar dulu', opening: 'Slav Defense, Asas', win: 'setup',
    idea: 'Jaga d5 dengan ...c6. Keluarkan bishop ke f5 sebelum ...e6. Kalau dia kejar bishop dengan Nh4, undur ke g6.',
    pgn: `1. d4 d5 2. c4 c6 {Slav Defense: sokong d5 dengan pawn c. Bishop c8 masih bebas.} 3. Nf3 Nf6 4. e3 Bf5 {Bishop keluar sebelum ...e6. Itu kelebihan Slav berbanding QGD.} 5. Nc3 e6 6. Nh4 {Dia kejar bishop.} Bg6 7. Nxg6 hxg6 {File h terbuka untuk rook h8 kau.} 8. Bd3 Nbd7 9. O-O Bd6 {Struktur kukuh. Semua piece kau ada tempat.}`,
    note: 'Engine kata seimbang. Plan: ...Qe7 atau ...Qc7, lepas tu ...dxc4 dan ...e5 untuk buka tengah.',
  },
  {
    id: 'slav-main', cat: 'rep-slav', hero: 'b', name: 'Line utama: 4.Nc3 dxc4', opening: 'Slav, Line utama', win: 'setup',
    idea: 'Lawan 4.Nc3, makan c4. Bila dia main a4, bishop ke f5, ...e6, ...Bb4 dan castle.',
    pgn: `1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 dxc4 {Makan c4.} 5. a4 {Halang ...b5 yang jaga pawn c4.} Bf5 6. e3 e6 7. Bxc4 {Dia ambil balik pawn.} Bb4 {Pin knight c3.} 8. O-O O-O 9. Qe2 Nbd7 10. e4 Bg6 {Bishop undur dengan selamat.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Bh5 untuk pin knight f3, lepas tu ...e5.',
  },
  {
    id: 'slav-exch', cat: 'rep-slav', hero: 'b', name: 'Exchange Slav: 3.cxd5', opening: 'Slav, Exchange', win: 'setup',
    idea: 'Lawan 3.cxd5, makan balik dengan pawn c. Tiru setup dia: ...Nc6, ...Bf5, ...e6, lepas tu castle.',
    pgn: `1. d4 d5 2. c4 c6 3. cxd5 {Exchange Slav. Struktur simetri.} cxd5 4. Nc3 Nf6 5. Bf4 Nc6 6. e3 Bf5 {Tiru setup dia.} 7. Nf3 e6 8. Bb5 Nd7 {Tutup pin ke king dengan knight d7.} 9. O-O Be7 10. Rc1 O-O {Castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Rc8 dan ...Nb6 atau ...a6. File c milik siapa yang sampai dulu.',
  },
  {
    id: 'slav-qb3', cat: 'rep-slav', hero: 'b', name: 'Dia serang b7: 5.Qb3', opening: 'Slav Defense', win: 'setup',
    idea: 'Bila bishop c8 dah keluar, b7 jadi lemah. Lawan Qb3, tawar tukar queen dengan ...Qb6.',
    pgn: `1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. e3 Bf5 5. Qb3 {Serang b7, sebab bishop c8 dah keluar.} Qb6 {Tawar tukar queen. Jaga b7.} 6. Nc3 e6 7. Bd2 Nbd7 8. Be2 Be7 9. O-O O-O {Semua piece dah keluar.}`,
    note: 'Engine kata seimbang. Kalau dia tukar Qxb6, makan dengan ...axb6: file a terbuka untuk rook a8.',
  },
  {
    id: 'slav-bc8', cat: 'rep-slav', hero: 'b', name: 'Trick: bishop balik ke c8', opening: 'Slav Defense', win: 'setup',
    idea: 'Lepas cxd5 cxd5 dan Qb3, undur bishop ke c8 untuk jaga b7. Jangan ...Qb6, sebab Nxd5 menang pawn.',
    pgn: `1. d4 d5 2. c4 c6 3. Nc3 Nf6 4. e3 Bf5 5. cxd5 cxd5 6. Qb3 {Serang b7.} Bc8 {Undur ke c8 untuk jaga b7. Jangan 6...Qb6?, sebab 7.Nxd5! makan pawn.} 7. Nf3 Nc6 8. Ne5 e6 9. Bb5 Bd7 {Jaga knight c6.}`,
    note: 'Engine kata seimbang. Nampak macam rugi masa, tapi queen b3 dia pun tak buat apa-apa. Plan: ...Bd6, castle, ...Rc8.',
  },
  {
    id: 'slav-london', cat: 'rep-slav', hero: 'b', name: 'Lawan London: setup Slav juga', opening: 'Slav lawan London', win: 'setup',
    idea: 'Kalau dia tak main c4 (contoh London), main ...c6 dan ...Bf5 juga. Tukar bishop putih dia.',
    pgn: `1. d4 d5 2. Nf3 Nf6 3. Bf4 c6 {Setup Slav juga lawan London.} 4. e3 Bf5 {Bishop keluar dulu, macam dia.} 5. Bd3 Bxd3 6. Qxd3 e6 7. O-O Nbd7 8. Nbd2 Be7 9. c4 O-O {Castle.}`,
    note: 'Engine kata seimbang. Plan: ...Nh5 untuk tukar bishop f4 dia, atau ...c5.',
  },
  ],
};
