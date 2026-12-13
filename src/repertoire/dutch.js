// Dutch Defense, Stonewall (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-dutch', name: 'Repertoire: Dutch Stonewall (Hitam)', short: 'Dutch Defense', hero: 'b', show: 2,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["du-kenal"], ["du-c4", "du-staunton"], ["du-london", "du-nc3"]],
    plan: ["Knight ke e4, disokong pawn f5 dan d5. Dari e4 dia kuat sangat.", "Serang kingside: ...Qe8 lepas tu ...Qh5, dan kadang-kadang ...g5.", "Bishop c8 paling susah keluar. Bawa ke h5 melalui d7 dan e8, atau ke b7 lepas ...b6."],
    info: {
      moves: "1.d4 f5",
      vs: "1.d4",
      style: "Agresif",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Pawn f5 kawal e4. Dalam Stonewall, pawn c6, d5, e6 dan f5 jadi tembok, dan knight duduk di e4.",
      pros: ["Kawal petak e4 dan main untuk menang", "Stonewall ada setup sama hampir setiap game", "Serangan kingside yang jelas"],
      cons: ["Petak e5 lemah dalam Stonewall", "Bishop c8 susah nak keluar", "Kena tahu cara lawan gambit Staunton (2.e4)"],
      fit: "Pemain yang suka serang dan tak kisah posisi tak simetri.",
    },
  },
  lessons: [
  {
    id: 'du-kenal', cat: 'rep-dutch', hero: 'b', name: 'Kenal Dutch: tembok Stonewall', opening: 'Dutch, Stonewall', win: 'setup',
    idea: 'Main ...f5, ...Nf6, ...e6, ...d5, ...Bd6 dan ...c6. Tembok pawn kawal e4. Main ...Qe7 untuk halang Ba3.',
    pgn: `1. d4 f5 {Dutch Defense: pawn f kawal petak e4.} 2. g3 Nf6 3. Bg2 e6 4. Nf3 d5 {Stonewall: pawn d5, e6 dan f5.} 5. O-O Bd6 {Bishop tuju kingside dia.} 6. c4 c6 {Tembok siap: c6, d5, e6, f5.} 7. b3 Qe7 {Halang Ba3 tukar bishop d6 kau.} 8. Ne5 O-O 9. Bb2 b6 10. Nd2 Bb7 {Bishop c8 keluar ke b7.}`,
    note: 'Engine kata seimbang. Plan: ...Nbd7, ...c5 atau ...Ne4. Petak e5 lemah untuk kau, jadi tukar knight e5 dia bila boleh.',
  },
  {
    id: 'du-c4', cat: 'rep-dutch', hero: 'b', name: 'Dia main c4 dan Nc3', opening: 'Dutch Defense', win: 'setup',
    idea: 'Kalau dia main c4 dan Nc3 (knight kawal e4), pin knight dengan ...Bb4 dan pukul d4 dengan ...c5.',
    pgn: `1. d4 f5 2. c4 Nf6 3. Nc3 e6 4. Nf3 Bb4 {Pin knight c3. Knight tu kawal e4.} 5. Qb3 c5 {Pukul d4.} 6. a3 Bxc3+ {Tukar. Knight c3 dia dah tiada, jadi petak e4 lebih senang untuk kau.}`,
    note: 'Engine bagi Putih sedikit kelebihan, sebab dia ada dua bishop. Plan: ...Ne4, ...O-O dan ...b6.',
  },
  {
    id: 'du-staunton', cat: 'rep-dutch', hero: 'b', name: 'Gambit Staunton: 2.e4', opening: 'Dutch, Staunton Gambit', win: 'setup',
    idea: 'Lawan 2.e4, ambil pawn. Tekan d4 dengan ...Nc6, kejar bishop dengan ...Nf7, lepas tu ...f5 dan ...c5.',
    pgn: `1. d4 f5 2. e4 {Staunton Gambit: dia bagi pawn untuk serang.} fxe4 {Ambil.} 3. Nc3 Nf6 4. Bg5 Nc6 {Tekan d4.} 5. d5 Ne5 6. Qd4 Nf7 {Serang bishop g5.} 7. Bxf6 exf6 8. Nxe4 {Dia ambil balik pawn.} f5 {Halau knight.} 9. Nc3 c5 {Serang queen d4.}`,
    note: 'Engine kata seimbang. Kau ada dua bishop. Plan: ...Bd6, castle, dan ...Re8.',
  },
  {
    id: 'du-london', cat: 'rep-dutch', hero: 'b', name: 'Lawan London: setup klasik', opening: 'Dutch lawan London', win: 'setup',
    idea: 'Lawan Bf4, main setup Dutch klasik: ...e6, ...Be7, castle, ...b6 dan ...Bb7.',
    pgn: `1. d4 f5 2. Bf4 Nf6 3. e3 e6 4. Nf3 Be7 {Lawan London, setup klasik lebih selesa dari Stonewall.} 5. Bd3 O-O 6. O-O b6 7. c4 Bb7 {Bishop b7 kawal e4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Ne4, ...d6 dan ...Nd7. Jaga petak e6 yang lemah.',
  },
  {
    id: 'du-nc3', cat: 'rep-dutch', hero: 'b', name: 'Dia main 2.Nc3', opening: 'Dutch Defense', win: 'setup',
    idea: 'Lawan 2.Nc3 (dia nak tolak e4), main ...d5 untuk tutup tengah. Lepas tu ...Nf6, ...e6 dan ...Bd6.',
    pgn: `1. d4 f5 2. Nc3 d5 {Tutup tengah. Dia dah tak boleh tolak e4 dengan mudah.} 3. Bf4 Nf6 4. e3 e6 5. Nf3 Bd6 {Tawar tukar bishop.} 6. Ne5 O-O {Castle.}`,
    note: 'Engine kata seimbang. Plan: ...c5 atau ...Nbd7 untuk cabar knight e5.',
  },
  ],
};
