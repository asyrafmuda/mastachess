// Réti Opening (Putih): 1.Nf3 dan 2.c4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-reti', name: 'Repertoire: Réti Opening (Putih)', short: 'Réti Opening', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["re-kenal"], ["re-c6", "re-d4"], ["re-dxc4", "re-nf6", "re-bg4"]],
    plan: ["Tekan tengah dari tepi: c4, g3, Bg2, dan kadang b3 dan Bb2.", "Biarkan Hitam ambil tengah dengan pawn, lepas tu pukul dengan c4, e3 atau d4.", "Bishop g2 dan b2 tembak diagonal panjang ke raja dan tengah Hitam."],
    info: {
      moves: "1.Nf3 d5 2.c4",
      style: "Positional",
      level: 2,
      theory: 1,
      pick: false,
      idea: "Mula dengan knight, lepas tu pukul pawn d5 dengan c4. Bishop ke g2 dan b2 tekan tengah dari jauh.",
      pros: ["Fleksibel, Hitam susah sedia teori", "Setup sama lawan hampir semua jawapan", "Kurang trap untuk kau"],
      cons: ["Hitam dapat tengah besar kalau kau terlalu pasif", "Kena faham plan, bukan hafal"],
      fit: "Pemain yang suka posisi perlahan dan plan panjang. Pasangan baik untuk English Opening.",
    },
  },
  lessons: [
  {
    id: 're-kenal', cat: 'rep-reti', hero: 'w', name: 'Kenal Réti: lawan ...e6', opening: 'Réti Opening', win: 'setup',
    idea: 'Nf3, c4, g3, Bg2, castle, b3 dan Bb2. Dua bishop tembak diagonal panjang.',
    pgn: `1. Nf3 {Réti: knight dulu, tunggu Hitam pilih setup.} d5 2. c4 {Pukul d5 dari tepi.} e6 3. g3 Nf6 4. Bg2 {Bishop tembak diagonal panjang ke d5 dan b7.} Be7 5. O-O O-O 6. b3 {Sedia Bb2.} c5 7. Bb2 Nc6 8. e3 {Kawal d4. Dua bishop sedia.}`,
    note: 'Engine kata seimbang. Plan: Nc3, d3 atau d4, dan Qe2. Tekan tengah dari tepi.',
  },
  {
    id: 're-c6', cat: 'rep-reti', hero: 'w', name: 'Dia jaga dengan 2...c6', opening: 'Réti Opening', win: 'setup',
    idea: 'Lawan ...c6 (setup Slav), main b3, g3, Bg2, castle, Bb2 dan d3.',
    pgn: `1. Nf3 d5 2. c4 c6 {Jaga d5 dengan pawn.} 3. b3 Nf6 4. g3 Bf5 {Bishop keluar sebelum ...e6.} 5. Bg2 e6 6. O-O Nbd7 7. Bb2 Be7 8. d3 {Setup siap. Sedia Nbd2 dan Qc2.}`,
    note: 'Engine kata seimbang. Plan: Nbd2, Qc2 dan e4 untuk pukul tengah.',
  },
  {
    id: 're-d4', cat: 'rep-reti', hero: 'w', name: 'Dia tolak 2...d4', opening: 'Réti Opening', win: 'setup',
    idea: 'Lawan ...d4, pukul pawn dengan e3. Tukar pawn, tukar knight, lepas tu Nc3 kejar queen.',
    pgn: `1. Nf3 d5 2. c4 d4 {Ambil ruang.} 3. e3 {Pukul pawn d4.} Nc6 4. exd4 Nxd4 5. Nxd4 Qxd4 6. Nc3 {Develop. Queen dia di tengah jadi sasaran.} Nf6 7. d3 {Bishop c1 sedia keluar dengan tempo.}`,
    note: 'Engine kata seimbang. Plan: Be3 kejar queen, Be2 dan castle.',
  },
  {
    id: 're-dxc4', cat: 'rep-reti', hero: 'w', name: 'Dia ambil 2...dxc4', opening: 'Réti Opening', win: 'setup',
    idea: 'Lawan ...dxc4, ambil balik dengan e3 dan Bxc4. Castle dan b3 untuk Bb2.',
    pgn: `1. Nf3 d5 2. c4 dxc4 {Ambil pawn.} 3. e3 {Sedia Bxc4.} Nf6 4. Bxc4 e6 5. O-O c5 6. b3 {Bishop ke b2 tembak diagonal panjang.}`,
    note: 'Engine kata seimbang. Plan: Bb2, Qe2 dan d4 bila sedia.',
  },
  {
    id: 're-nf6', cat: 'rep-reti', hero: 'w', name: 'Dia main 1...Nf6 dan ...g6', opening: 'Réti, King\'s Indian', win: 'setup',
    idea: 'Lawan 1...Nf6 dan ...g6, main c4, g3, Bg2, castle dan Nc3. Lawan ...e5, d3 jaga e4.',
    pgn: `1. Nf3 Nf6 2. c4 g6 3. g3 Bg7 4. Bg2 O-O 5. O-O d6 6. Nc3 e5 {Dia ambil tengah.} 7. d3 {Kawal e4. Setup English, sedia Rb1 dan b4.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Rb1, b4 dan b5. Serang di queenside.',
  },
  {
    id: 're-bg4', cat: 'rep-reti', hero: 'w', name: 'Dia main ...c6 dan ...Bg4', opening: 'Réti Opening', win: 'setup',
    idea: 'Lawan ...Bg4, teruskan setup: Bb2, g3, Bg2 dan castle.',
    pgn: `1. Nf3 d5 2. c4 c6 3. b3 Bg4 {Pin knight f3.} 4. Bb2 Nd7 5. g3 Ngf6 6. Bg2 e6 7. O-O {Setup siap.}`,
    note: 'Engine kata seimbang. Plan: d3, Nbd2 dan h3 tanya bishop.',
  },
  ],
};
