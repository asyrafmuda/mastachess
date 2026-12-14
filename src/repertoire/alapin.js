// Alapin Sicilian (Putih): jawapan 1.e4 c5 2.c3. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-alapin', name: 'Repertoire: Alapin, lawan Sicilian (Putih)', short: 'Alapin Sicilian', hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["al-kenal"], ["al-nf6", "al-e6"], ["al-nc6", "al-d6", "al-g6", "al-e5"]],
    plan: ["Tolak d4 secepat mungkin. Dua pawn di tengah ialah tujuan 2.c3.", "Kalau pawn d4 kau terpencil, guna aktiviti: Bd3, Qe2, Ne5 dan rook ke d1 atau e1.", "Kalau pawn d5 dia yang terpencil, tukar piece dan tekan pawn tu."],
    info: {
      moves: "1.e4 c5 2.c3",
      vs: "1...c5",
      style: "Solid",
      level: 1,
      theory: 2,
      pick: false,
      idea: "Lawan Sicilian, main 2.c3 untuk sedia d4. Kau dapat dua pawn di tengah, atau posisi dengan pawn terpencil yang senang difahami.",
      pros: ["Elak teori Open Sicilian yang sangat panjang", "Plan jelas: d4 dan centre besar", "Pasangan baik untuk Italian, Ruy Lopez, Scotch atau Vienna"],
      cons: ["Hitam yang biasa dengan 2...d5 atau 2...Nf6 boleh sama rata", "Knight b1 tak boleh ke c3 awal"],
      fit: "Pemain 1.e4 yang perlukan jawapan senang lawan Sicilian.",
    },
  },
  lessons: [
  {
    id: 'al-kenal', cat: 'rep-alapin', hero: 'w', name: 'Kenal Alapin: 2.c3 lawan 2...d5', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Main 2.c3 untuk sedia d4. Lawan 2...d5, makan, lepas tu d4, Nf3, Be2 dan castle.',
    pgn: `1. e4 c5 2. c3 {Alapin: sedia d4 supaya kau ada dua pawn di tengah.} d5 {Jawapan paling biasa: pukul e4 terus.} 3. exd5 Qxd5 4. d4 {Pawn c3 halang Nc3, jadi queen dia selamat di d5 buat masa ni.} Nf6 5. Nf3 Bg4 6. Be2 e6 7. O-O Nc6 8. Be3 cxd4 9. cxd4 {Pawn d4 terpencil. Ganjarannya, piece kau dapat ruang dan aktiviti.} Be7 10. Nc3 {Kejar queen dengan tempo.} Qd6 11. h3 {Tanya bishop g4.}`,
    note: 'Engine kata seimbang. Plan: a3, Qb3 atau Ne5, dan rook ke d1. Jangan biar dia blokade pawn d4 dengan knight d5 tanpa lawan.',
  },
  {
    id: 'al-nf6', cat: 'rep-alapin', hero: 'w', name: 'Dia serang e4 dengan 2...Nf6', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...Nf6, tolak e5 halau knight ke d5. Develop Nf3 dulu sebelum ambil balik d4.',
    pgn: `1. e4 c5 2. c3 Nf6 {Serang e4.} 3. e5 {Tolak, halau knight.} Nd5 4. d4 cxd4 5. Nf3 {Develop dulu. Pawn d4 boleh tunggu.} Nc6 6. cxd4 d6 7. Bc4 {Serang knight d5.} Nb6 8. Bb5 {Bishop pin knight c6.} dxe5 9. Nxe5 Bd7 10. Bxc6 Bxc6 11. Nxc6 bxc6 12. O-O {Pawn a dan c dia terpencil.}`,
    note: 'Engine kata seimbang. Plan: Nc3, Qf3 atau Qe2, dan tekan pawn c6. Pawn d4 kau pula terpencil, jadi jaga dia.',
  },
  {
    id: 'al-e6', cat: 'rep-alapin', hero: 'w', name: 'Dia main 2...e6', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...e6, tolak d4. Lepas tukar pawn d, pin knight c6 dan makan c5 supaya pawn d5 dia terpencil.',
    pgn: `1. e4 c5 2. c3 e6 3. d4 d5 {Struktur macam French.} 4. exd5 exd5 5. Nf3 Nc6 6. Bb5 {Pin knight c6.} Bd6 7. dxc5 {Makan. Pawn d5 dia akan terpencil.} Bxc5 8. O-O Nge7 9. Nbd2 O-O 10. Nb3 {Halau bishop dan kawal petak d4.} Bb6 11. Re1 {Pawn d5 dia terpencil, dan petak d4 milik kau.}`,
    note: 'Engine kata seimbang. Plan: Nbd4, Be3 dan tekan pawn d5.',
  },
  {
    id: 'al-nc6', cat: 'rep-alapin', hero: 'w', name: 'Dia main 2...Nc6', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...Nc6, tetap tolak d4. Kalau dia ...d5 dan ...Qxd5, plan sama macam 2...d5.',
    pgn: `1. e4 c5 2. c3 Nc6 3. d4 d5 4. exd5 Qxd5 5. Nf3 Bg4 6. Be2 cxd4 7. cxd4 e6 8. Nc3 {Kejar queen.} Qa5 9. O-O Nf6 10. h3 Bh5 11. Be3 {Semua piece dah keluar. Pawn d4 sokong Ne5 nanti.}`,
    note: 'Engine kata seimbang. Plan: Ne5 untuk tukar knight c6, atau Qb3 tekan b7.',
  },
  {
    id: 'al-d6', cat: 'rep-alapin', hero: 'w', name: 'Dia main 2...d6', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...d6, terus d4. Lepas cxd4 cxd4, kau dapat dua pawn di tengah. Itu tujuan Alapin.',
    pgn: `1. e4 c5 2. c3 d6 3. d4 cxd4 4. cxd4 {Dua pawn di tengah: tu tujuan Alapin.} Nf6 5. Nc3 g6 6. Nf3 Bg7 7. Be2 O-O 8. O-O {Centre besar, semua piece dah keluar.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: h3, Be3 dan Qd2, lepas tu tolak d5 atau e5 bila sesuai.',
  },
  {
    id: 'al-g6', cat: 'rep-alapin', hero: 'w', name: 'Dia main 2...g6', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...g6, ambil tengah dengan d4. Kalau dia ...d5, tolak e5 dan ambil ruang.',
    pgn: `1. e4 c5 2. c3 g6 3. d4 cxd4 4. cxd4 d5 5. e5 {Tolak, ambil ruang. Bishop g7 dia kena tutup dengan pawn e5.} Nc6 6. Nc3 Bg7 7. Bb5 {Pin knight c6.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Nf3, castle, dan pegang pawn e5 dengan f4 kalau perlu.',
  },
  {
    id: 'al-e5', cat: 'rep-alapin', hero: 'w', name: 'Dia main 2...e5', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2...e5, main macam Italian: Nf3, Bc4, d3 dan castle. Petak d5 lemah untuk dia.',
    pgn: `1. e4 c5 2. c3 e5 {Dia tutup jalan pawn d4.} 3. Nf3 Nc6 4. Bc4 {Main macam Italian. Pawn c3 dah sedia ada.} Be7 5. d3 Nf6 6. O-O d6 7. Re1 {Bishop c4 kawal petak d5 yang lemah.}`,
    note: 'Engine kata seimbang. Plan: Nbd2, Nf1 dan Ng3, lepas tu d4 bila sedia.',
  },
  ],
};
