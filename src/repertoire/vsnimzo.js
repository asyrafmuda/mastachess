// Lawan Nimzo-Indian (Putih): 4.Qc2 Classical. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xnimzo', name: 'Repertoire: Lawan Nimzo-Indian, 4.Qc2 (Putih)', short: 'Lawan Nimzo-Indian', hero: 'w', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xn-kenal"], ["xn-d5", "xn-c5"], ["xn-nc6", "xn-d5b"]],
    plan: ["4.Qc2 jaga knight c3, jadi pawn kau tak jadi berganda.", "Main a3 untuk tanya bishop b4. Lepas tukar, kau dapat pasangan bishop.", "Pin knight f6 dengan Bg5, dan sedia e4 dengan f3 dan e3."],
    info: {
      moves: "1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2",
      vs: "1...Nf6 dan 3...Bb4",
      style: "Positional",
      level: 3,
      theory: 2,
      pick: false,
      idea: "Lawan Nimzo-Indian, main 4.Qc2. Queen jaga c3 supaya pawn tak berganda. Lepas a3 dan tukar, kau dapat pasangan bishop.",
      pros: ["Pawn struktur kekal sihat", "Pasangan bishop untuk jangka panjang", "Line yang dimain juara dunia"],
      cons: ["Queen keluar awal, develop sikit lambat", "Hitam boleh pukul dengan ...c5 atau ...d5 dengan cepat"],
      fit: "Pemain 1.d4 dan Queen's Gambit yang sanggup belajar plan.",
    },
  },
  lessons: [
  {
    id: 'xn-kenal', cat: 'rep-xnimzo', hero: 'w', name: 'Kenal 4.Qc2: lawan ...b6', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Main 4.Qc2 dan a3. Lepas tukar, Qxc3, Bg5, e3 dan f3. Lepas tu Bd3.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 {Nimzo-Indian: pin knight c3.} 4. Qc2 {Classical: queen jaga c3.} O-O 5. a3 {Tanya bishop.} Bxc3+ 6. Qxc3 {Pasangan bishop milik kau.} b6 7. Bg5 {Pin knight f6.} Bb7 8. e3 d6 9. f3 {Halang ...Ne4 dan sedia e4.} Nbd7 10. Bd3 {Semua piece keluar.}`,
    note: 'Engine kata seimbang. Plan: Ne2, castle, lepas tu e4.',
  },
  {
    id: 'xn-d5', cat: 'rep-xnimzo', hero: 'w', name: 'Dia main ...d5 dan ...dxc4', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Lawan ...d5, Nf3. Kalau ...dxc4, Qxc4. Lawan ...Ba6, queen ke a4.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 O-O 5. a3 Bxc3+ 6. Qxc3 d5 7. Nf3 dxc4 8. Qxc4 b6 9. Bg5 Ba6 {Kejar queen.} 10. Qa4 {Queen lari ke a4 dan tekan bishop a6.}`,
    note: 'Engine kata seimbang. Plan: e3, Be2 dan castle. Jaga bishop pair kau.',
  },
  {
    id: 'xn-c5', cat: 'rep-xnimzo', hero: 'w', name: 'Dia pukul dengan 4...c5', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Lawan 4...c5, makan dxc5. Lepas castle, a3 halau bishop, Nf3 dan Bf4.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 c5 {Pukul d4.} 5. dxc5 {Makan.} O-O 6. a3 Bxc5 {Dia ambil balik.} 7. Nf3 b6 8. Bf4 {Bishop aktif di f4, tembak diagonal ke b8.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: e3, Be2 atau Rd1, dan castle.',
  },
  {
    id: 'xn-nc6', cat: 'rep-xnimzo', hero: 'w', name: 'Dia main 4...Nc6', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Lawan 4...Nc6, Nf3 dan a3. Lepas tukar, b3 dan Bb2.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 Nc6 {Sedia ...d6 dan ...e5.} 5. Nf3 d6 6. a3 Bxc3+ 7. Qxc3 a5 {Halang b4.} 8. b3 {Bishop ke b2 tembak diagonal panjang.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bb2, e3, Be2 dan castle.',
  },
  {
    id: 'xn-d5b', cat: 'rep-xnimzo', hero: 'w', name: 'Dia main 4...d5 terus', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Lawan 4...d5, tukar cxd5 dan pin dengan Bg5. Lawan ...c5, makan dxc5 dan e3.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 d5 5. cxd5 exd5 6. Bg5 {Pin knight f6.} h6 7. Bh4 c5 8. dxc5 Nc6 9. e3 {Pawn d5 dia terpencil. Itu sasaran kau.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nf3, Be2, castle, dan tekan pawn d5.',
  },
  ],
};
