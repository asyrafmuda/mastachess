// Lawan English dan Réti (Hitam): 1.c4 e5 dan 1.Nf3 d5. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xre', name: 'Repertoire: Lawan English dan Réti (Hitam)', short: 'Lawan English dan Réti', hero: 'b', show: 2,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xr-kenal"], ["xr-g3", "xr-nf3"], ["xr-e3", "xr-d4", "xr-kia"]],
    plan: ["Lawan 1.c4, main 1...e5: macam Sicilian terbalik.", "Ambil tengah dengan ...d5 bila boleh, lepas tu knight undur ke b6.", "Lawan 1.Nf3, main ...d5, ...Nf6, ...e6 atau ...c6: setup QGD yang kau dah kenal."],
    info: {
      moves: "1.c4 e5 / 1.Nf3 d5",
      vs: "1.c4 atau 1.Nf3",
      style: "Klasik",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan 1.c4, main 1...e5 dan ambil tengah dengan ...d5 bila boleh. Lawan 1.Nf3, main ...d5 dan setup solid macam QGD.",
      pros: ["Ambil tengah dari awal", "Setup senang diingat", "Posisi aktif untuk Hitam"],
      cons: ["Lawan English, Putih ada tempo lebih dalam Sicilian terbalik", "Banyak susunan move berbeza"],
      fit: "Pemain Hitam yang selalu jumpa 1.c4 atau 1.Nf3.",
    },
  },
  lessons: [
  {
    id: 'xr-kenal', cat: 'rep-xre', hero: 'b', name: 'Kenal: 1.c4 e5, Four Knights English', opening: 'English, Four Knights', win: 'setup',
    idea: 'Lawan 1.c4, main ...e5, ...Nf6 dan ...Nc6. Lawan g3, pukul dengan ...d5, undur ...Nb6, lepas tu ...Be7 dan castle.',
    pgn: `1. c4 e5 {Sicilian terbalik.} 2. Nc3 Nf6 3. Nf3 Nc6 4. g3 d5 {Ambil tengah.} 5. cxd5 Nxd5 6. Bg2 Nb6 {Undur ke b6, elak tukar dengan Nxd5.} 7. O-O Be7 8. d3 O-O {Setup macam Dragon terbalik. Tengah kau kukuh.}`,
    note: 'Engine kata seimbang. Plan: ...Be6, ...f6 atau ...Re8, jaga pawn e5.',
  },
  {
    id: 'xr-g3', cat: 'rep-xre', hero: 'b', name: 'Dia main 2.g3', opening: 'English', win: 'setup',
    idea: 'Lawan 2.g3, sama: ...Nf6 dan ...d5. Undur ...Nb6, ...Nc6, ...Be7 dan castle.',
    pgn: `1. c4 e5 2. g3 Nf6 3. Bg2 d5 {Ambil tengah.} 4. cxd5 Nxd5 5. Nc3 Nb6 6. Nf3 Nc6 7. O-O Be7 8. d3 O-O`,
    note: 'Engine kata seimbang. Plan: ...Be6, ...f6 dan ...Qd7.',
  },
  {
    id: 'xr-nf3', cat: 'rep-xre', hero: 'b', name: 'Lawan Réti: 1.Nf3 d5 2.c4', opening: 'Réti Opening', win: 'setup',
    idea: 'Lawan 1.Nf3 dan c4, main ...e6, ...Nf6, ...Be7, castle dan ...c5.',
    pgn: `1. Nf3 d5 2. c4 e6 {Jaga d5 dengan pawn e.} 3. g3 Nf6 4. Bg2 Be7 5. O-O O-O 6. b3 c5 {Ambil ruang.} 7. Bb2 Nc6 {Setup siap.}`,
    note: 'Engine kata seimbang. Plan: ...d4 ambil ruang, atau ...b6 dan ...Bb7.',
  },
  {
    id: 'xr-e3', cat: 'rep-xre', hero: 'b', name: 'Dia main 4.e3', opening: 'English, Four Knights', win: 'setup',
    idea: 'Lawan 4.e3, pin ...Bb4. Lawan Qc2, tukar dan ...Qe7. Lepas a3, ...a5.',
    pgn: `1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. e3 Bb4 {Pin knight c3.} 5. Qc2 Bxc3 6. Qxc3 Qe7 {Jaga e5 dan sedia ...d5.} 7. a3 a5 {Halang b4.}`,
    note: 'Engine kata seimbang. Plan: ...d5 atau ...d6, castle.',
  },
  {
    id: 'xr-d4', cat: 'rep-xre', hero: 'b', name: 'Dia buka dengan 4.d4', opening: 'English, Four Knights', win: 'setup',
    idea: 'Lawan 4.d4, ambil exd4 dan pin ...Bb4. Lawan Bg5, tanya ...h6, tukar di c3 dan knight ke e5.',
    pgn: `1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. d4 exd4 5. Nxd4 Bb4 {Pin knight c3.} 6. Bg5 h6 7. Bh4 Bxc3+ 8. bxc3 Ne5 {Knight ke tengah. Pawn c dia berganda.}`,
    note: 'Engine kata seimbang. Plan: ...d6, ...Ng6 dan castle.',
  },
  {
    id: 'xr-kia', cat: 'rep-xre', hero: 'b', name: 'Dia main 1.Nf3 dan 2.g3', opening: "King's Indian Attack", win: 'setup',
    idea: 'Lawan 2.g3 tanpa c4, main ...Nf6, ...c6 dan ...Bg4. Lepas tu ...Nbd7 dan ...e5.',
    pgn: `1. Nf3 d5 2. g3 Nf6 3. Bg2 c6 4. O-O Bg4 {Pin knight f3.} 5. d3 Nbd7 6. Nbd2 e5 {Ambil tengah.} 7. e4 dxe4 8. dxe4 Be7 {Develop dan castle seterusnya.}`,
    note: 'Engine kata seimbang. Plan: castle, ...Qc7 dan ...Rd8.',
  },
  ],
};
