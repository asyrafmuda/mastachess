// Lawan Pirc dan Modern (Putih): 150 Attack. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xpirc', name: 'Repertoire: Lawan Pirc dan Modern (Putih)', short: 'Lawan Pirc', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xpi-kenal"], ["xpi-oo", "xpi-e5"], ["xpi-ng4", "xpi-c6", "xpi-modern"]],
    plan: ["150 Attack: Be3, Qd2, lepas tu Bh6 untuk tukar bishop g7 yang jaga king dia.", "Castle queenside dan tolak pawn h dan g ke depan.", "Pawn f3 jaga e4 dan halang ...Ng4 kacau bishop e3."],
    info: {
      moves: "1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3",
      vs: "1...d6 atau 1...g6",
      style: "Agresif",
      level: 2,
      theory: 1,
      pick: false,
      idea: "Lawan Pirc dan Modern, main setup 150 Attack: Be3, Qd2, f3 dan Bh6. Tukar bishop g7 dia, lepas tu serang king.",
      pros: ["Setup sama lawan hampir semua move Hitam", "Plan serang yang jelas", "Hafal sikit"],
      cons: ["Hitam boleh serang balik di queenside dengan ...b5", "Kalau tergesa, tengah kau jadi sasaran ...c5 atau ...e5"],
      fit: "Pemain 1.e4 yang suka serang.",
    },
  },
  lessons: [
  {
    id: 'xpi-kenal', cat: 'rep-xpirc', hero: 'w', name: 'Kenal 150 Attack: lawan ...c6 dan ...b5', opening: 'Pirc, 150 Attack', win: 'setup',
    idea: 'Be3, Qd2 dan f3. Lawan ...c6 dan ...b5, Nge2 lepas tu Bh6 tukar bishop g7.',
    pgn: `1. e4 d6 {Pirc.} 2. d4 Nf6 3. Nc3 g6 4. Be3 {150 Attack: bishop sedia ke h6.} Bg7 5. Qd2 c6 6. f3 {Jaga e4 dan halang ...Ng4.} b5 7. Nge2 Nbd7 8. Bh6 {Tukar bishop g7, pelindung king dia.} Bxh6 9. Qxh6 Bb7 10. a3 {Halang ...b4 halau knight c3.}`,
    note: 'Engine kata seimbang. Plan: Ng3, h4-h5 dan castle queenside atau Be2. Serang king kalau dia castle kingside.',
  },
  {
    id: 'xpi-oo', cat: 'rep-xpirc', hero: 'w', name: 'Dia castle awal', opening: 'Pirc, 150 Attack', win: 'setup',
    idea: 'Kalau dia castle kingside, castle queenside dan Bh6. Lepas tu h4-h5 buka file h.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 O-O {King dah di kingside.} 6. O-O-O {Castle berlawanan.} c6 7. f3 b5 8. Bh6 {Tukar bishop g7. Lepas ni h4-h5.}`,
    note: 'Engine bagi Putih kelebihan. Plan: h4, h5 dan g4. Buka file h ke king dia.',
  },
  {
    id: 'xpi-e5', cat: 'rep-xpirc', hero: 'w', name: 'Dia pukul dengan 5...e5', opening: 'Pirc, 150 Attack', win: 'setup',
    idea: 'Lawan ...e5, tukar pawn dan queen. Castle queenside dengan check. King dia tak boleh castle.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 e5 {Pukul tengah.} 6. dxe5 dxe5 7. Qxd8+ {Tukar queen.} Kxd8 8. O-O-O+ {Castle dengan check. King dia di tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: f3, Bc4 dan Nge2. Tekan f7 dan buka file d.',
  },
  {
    id: 'xpi-ng4', cat: 'rep-xpirc', hero: 'w', name: 'Dia kejar bishop: 4...Ng4', opening: 'Pirc, 150 Attack', win: 'setup',
    idea: 'Lawan ...Ng4, bishop ke g5. Lepas ...h6 dan ...g5, undur Bg3, lepas tu h3 dan e5 kejar knight.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Ng4 {Kejar bishop.} 5. Bg5 {Bishop lari ke g5.} h6 6. Bh4 g5 7. Bg3 Bg7 8. h3 {Halau knight.} Nf6 9. e5 {Kejar knight lagi. Pawn kingside dia dah lemah.}`,
    note: 'Engine bagi Putih kelebihan. Plan: Bd3, Nf3 dan Qe2. Pawn g5 dan h6 dia lemah.',
  },
  {
    id: 'xpi-c6', cat: 'rep-xpirc', hero: 'w', name: 'Dia main 3...c6', opening: 'Pirc, Czech', win: 'setup',
    idea: 'Lawan 3...c6 (tanpa ...g6), main f4 ambil ruang. Lawan ...Qa5, Bd3 jaga e4. Lepas tu Nf3.',
    pgn: `1. e4 d6 2. d4 Nf6 3. Nc3 c6 {Czech Pirc: sedia ...Qa5 dan ...e5.} 4. f4 {Ambil ruang.} Qa5 {Pin knight c3, tekan e4.} 5. Bd3 {Jaga e4.} e5 6. Nf3 {Develop. Sedia castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, Kh1 dan fxe5 bila sesuai.',
  },
  {
    id: 'xpi-modern', cat: 'rep-xpirc', hero: 'w', name: 'Lawan Modern: 1...g6', opening: 'Modern Defense', win: 'setup',
    idea: 'Lawan 1...g6, setup sama: d4, Nc3, Be3, Qd2 dan f3. Lawan ...b5, h4 serang kingside.',
    pgn: `1. e4 g6 {Modern: bishop ke g7 dulu.} 2. d4 Bg7 3. Nc3 d6 4. Be3 a6 5. Qd2 Nd7 6. f3 b5 7. h4 {Serang di kingside.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: h5, O-O-O dan Bh6.',
  },
  ],
};
