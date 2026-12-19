// Alekhine's Defense (Hitam): 1.e4 Nf6. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-ale', name: "Repertoire: Alekhine's Defense (Hitam)", short: "Alekhine's Defense", hero: 'b', show: 2,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["ak-kenal"], ["ak-exch", "ak-4p"], ["ak-g6", "ak-nc3", "ak-c4", "ak-bc4"]],
    plan: ["Jemput pawn Putih ke depan dengan ...Nf6, lepas tu pukul dengan ...d6 dan ...c5.", "Knight boleh undur ke b6. Dari situ dia tekan c4 dan d5.", "Pawn Putih yang terlalu jauh jadi sasaran. Develop dan serang dia."],
    info: {
      moves: "1.e4 Nf6",
      vs: "1.e4",
      style: "Provokatif",
      level: 3,
      theory: 2,
      pick: false,
      nick: "Alekhine",
      idea: "Serang pawn e4 dengan knight terus. Bila Putih kejar knight dengan pawn, pawn dia jadi terlalu jauh dan kau serang dari tepi.",
      pros: ["Kejutan: ramai pemain 1.e4 tak biasa", "Elak teori 1...e5 dan Sicilian", "Posisi tak seimbang, ada peluang menang"],
      cons: ["Engine bagi Putih kelebihan dalam banyak line", "Kalau Putih main tenang (4.Nf3), Hitam kurang ruang"],
      fit: "Pemain yang suka posisi pelik dan main dengan idea, bukan hafal.",
    },
  },
  lessons: [
  {
    id: 'ak-kenal', cat: 'rep-ale', hero: 'b', name: 'Kenal Alekhine: lawan Modern 4.Nf3', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Knight ke d5, ...d6 pukul e5. Lawan 4.Nf3, pin dengan ...Bg4, lepas tu ...e6, ...Be7, castle dan ...d5.',
    pgn: `1. e4 Nf6 {Alekhine: serang e4 dengan knight.} 2. e5 Nd5 {Knight ke tengah.} 3. d4 d6 {Pukul pawn e5.} 4. Nf3 Bg4 {Pin knight yang jaga e5.} 5. Be2 e6 6. O-O Be7 7. h3 Bh5 8. c4 Nb6 {Undur ke b6. Knight tekan c4.} 9. Nc3 O-O 10. Be3 d5 {Pukul pawn c4. Struktur macam French, tapi bishop kau di luar.}`,
    note: 'Engine bagi Putih kelebihan (sekitar +1). Plan: ...dxc4 atau ...Nc6, lepas tu ...Bxf3 dan tekan d4.',
  },
  {
    id: 'ak-exch', cat: 'rep-ale', hero: 'b', name: 'Dia tukar: Exchange 5.exd6', opening: 'Alekhine, Exchange', win: 'setup',
    idea: 'Lawan 4.c4 Nb6 5.exd6, ambil dengan pawn c. Bishop ke g7, castle.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. exd6 {Exchange.} cxd6 {Ambil dengan pawn c: struktur kukuh.} 6. Nc3 g6 7. Be3 Bg7 8. Rc1 O-O {King selamat. Bishop g7 tekan d4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Nc6, ...e5 atau ...Bf5, tekan d4.',
  },
  {
    id: 'ak-4p', cat: 'rep-ale', hero: 'b', name: 'Dia main empat pawn: 5.f4', opening: 'Alekhine, Four Pawns', win: 'setup',
    idea: 'Lawan Four Pawns, ambil ...dxe5, ...Nc6 dan ...Bf5. Lepas tu ...e6 dan ...Be7. Serang pawn d4.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. f4 {Four Pawns: empat pawn di tengah.} dxe5 6. fxe5 Nc6 {Tekan d4 dan e5.} 7. Be3 Bf5 8. Nc3 e6 9. Nf3 Be7 {Sedia castle dan ...f6 pecah tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, lepas tu ...f6 atau ...Bg4 tekan d4.',
  },
  {
    id: 'ak-g6', cat: 'rep-ale', hero: 'b', name: 'Dia main 4.Nf3: setup ...g6', opening: 'Alekhine, Modern', win: 'setup',
    idea: 'Lawan 4.Nf3, ada juga ...g6. Bila Bc4 kejar knight, undur Nb6. Lawan Ng5, block dengan ...d5.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 g6 5. Bc4 Nb6 6. Bb3 Bg7 7. Ng5 {Serang f7 dengan knight dan bishop.} d5 {Tutup jalan bishop b3 ke f7.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...O-O, ...c5 dan ...Nc6 tekan d4.',
  },
  {
    id: 'ak-nc3', cat: 'rep-ale', hero: 'b', name: 'Dia main 2.Nc3', opening: 'Alekhine, Scandinavian', win: 'setup',
    idea: 'Lawan 2.Nc3, main ...d5. Kalau e5, knight undur ke d7. Struktur macam French: ...e6 dan ...c5.',
    pgn: `1. e4 Nf6 2. Nc3 {Jaga e4.} d5 {Ambil tengah.} 3. e5 Nfd7 4. d4 e6 5. f4 c5 {Pukul d4, macam French.} 6. Nf3 Nc6 {Tekan d4 lagi.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...cxd4, ...Be7 dan ...Qb6.',
  },
  {
    id: 'ak-c4', cat: 'rep-ale', hero: 'b', name: 'Dia kejar: 3.c4 dan 4.c5', opening: 'Alekhine, Chase', win: 'setup',
    idea: 'Lawan 3.c4 dan 4.c5, knight balik ke d5. Tukar knight, lepas tu ...d6 pukul tengah.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. c4 Nb6 4. c5 {Kejar lagi.} Nd5 5. Nc3 Nxc3 6. dxc3 d6 {Pukul pawn e5 dan c5.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...dxe5 atau ...Nc6, lepas tu ...e6 dan ...Bxc5.',
  },
  {
    id: 'ak-bc4', cat: 'rep-ale', hero: 'b', name: 'Dia main 3.Bc4', opening: 'Alekhine', win: 'setup',
    idea: 'Lawan 3.Bc4, undur Nb6. Lawan Bb3, pukul dengan ...c5 dan ...Nc6.',
    pgn: `1. e4 Nf6 2. e5 Nd5 3. Bc4 Nb6 4. Bb3 c5 {Ambil ruang, sedia ...c4 kejar bishop.} 5. d3 Nc6 {Tekan pawn e5.}`,
    note: 'Engine kata seimbang. Plan: ...d5, ...e6 dan ...Be7.',
  },
  ],
};
