// Lawan Petrov (Putih): 3.Nxe5 dan 5.Nc3. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-xpet', name: 'Repertoire: Lawan Petrov (Putih)', short: 'Lawan Petrov', hero: 'w', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["xp-kenal"], ["xp-bg4", "xp-trap"], ["xp-staff", "xp-qe7"]],
    plan: ["Lepas 3.Nxe5 d6 4.Nf3 Nxe4, main 5.Nc3 untuk paksa tukar knight.", "Castle queenside: Be3, Qd2 dan O-O-O. Lepas tu serang kingside.", "Kalau Hitam tiru dengan 3...Nxe4, 4.Qe2 menang pawn."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nf6 3.Nxe5",
      vs: "1...e5 2...Nf6",
      style: "Agresif",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan Petrov, ambil e5 dulu. Lepas tu 5.Nc3 tukar knight, dan castle queenside untuk serang. Posisi jadi tak simetri.",
      pros: ["Pecah simetri, ada peluang menang", "Plan jelas: castle queenside, serang kingside", "Hitam yang tiru move kena trap 4.Qe2"],
      cons: ["Pawn c berganda lepas dxc3", "Hitam yang tahu teori tetap solid"],
      fit: "Pemain 1.e4 dan 2.Nf3 yang selalu jumpa Petrov.",
    },
  },
  lessons: [
  {
    id: 'xp-kenal', cat: 'rep-xpet', hero: 'w', name: 'Kenal: 5.Nc3 dan castle queenside', opening: 'Petrov, Nimzowitsch Attack', win: 'setup',
    idea: 'Ambil e5, undur Nf3 bila ...d6. Lepas ...Nxe4, Nc3 paksa tukar. Be3, Qd2, O-O-O dan Kb1.',
    pgn: `1. e4 e5 2. Nf3 Nf6 {Petrov.} 3. Nxe5 {Ambil pawn dulu.} d6 {Halau knight.} 4. Nf3 Nxe4 5. Nc3 {Paksa tukar knight.} Nxc3 6. dxc3 {Pawn berganda, tapi bishop c1 dan queen terbuka.} Be7 7. Be3 Nc6 8. Qd2 Be6 9. O-O-O {Raja ke queenside. Rook terus di fail d.} Qd7 10. Kb1 {Raja lebih selamat di b1.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: h4, Ng5 atau g4-g5 kalau dia castle kingside.',
  },
  {
    id: 'xp-bg4', cat: 'rep-xpet', hero: 'w', name: 'Dia pin dengan ...Bg4', opening: 'Petrov, Nimzowitsch Attack', win: 'setup',
    idea: 'Sama setup: Be3, Qd2 dan castle queenside. Lawan ...Bg4, castle terus.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. Nc3 Nxc3 6. dxc3 Nc6 7. Be3 Be7 8. Qd2 Bg4 {Pin knight f3.} 9. O-O-O {Castle. Rook d1 tekan pawn d6.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Be2, h3 tanya bishop, lepas tu serang kingside.',
  },
  {
    id: 'xp-trap', cat: 'rep-xpet', hero: 'w', name: 'Dia tiru: 3...Nxe4?', opening: 'Petrov, trap', win: 'setup',
    idea: 'Kalau dia tiru dengan 3...Nxe4, 4.Qe2 pin knight. Selepas ...Qe7 Qxe4 d6 d4, kau pawn lebih.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nxe4? {Silap: dia tiru.} 4. Qe2 {Pin knight e4 ke raja.} Qe7 5. Qxe4 {Ambil knight. Knight e5 kau dijaga queen.} d6 6. d4 {Jaga knight e5.} dxe5 7. dxe5 {Kau pawn lebih.}`,
    note: 'Engine bagi Putih sedikit kelebihan: pawn lebih. Plan: Nc3, Bf4 dan castle queenside. Pawn lebih kau di e5.',
  },
  {
    id: 'xp-staff', cat: 'rep-xpet', hero: 'w', name: 'Dia main Stafford: 3...Nc6', opening: 'Petrov, Stafford Gambit', win: 'setup',
    idea: 'Lawan Stafford Gambit, ambil knight c6, d3 jaga e4, Be2 dan castle. Jangan main Bg5: ...Nxe4 ialah trap dia.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 Nc6 {Stafford Gambit: dia bagi pawn.} 4. Nxc6 dxc6 5. d3 {Jaga e4. Tenang.} Bc5 6. Be2 {Kawal petak g4 supaya ...Ng4 susah, dan sedia castle.} h5 7. c3 {Sedia d4 untuk halau bishop c5.}`,
    note: 'Engine bagi Putih kelebihan: pawn lebih dan posisi selamat. Plan: d4, Nd2 dan castle. Tengok juga line elak Stafford dalam bahagian Elak trap.',
  },
  {
    id: 'xp-qe7', cat: 'rep-xpet', hero: 'w', name: 'Dia main 3...Qe7', opening: 'Petrov', win: 'setup',
    idea: 'Lawan ...Qe7, undur Nf3. Lepas ...Qxe4+, block dengan Be2 dan castle. Develop laju.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 Qe7 {Serang knight dan pawn e4.} 4. Nf3 Qxe4+ 5. Be2 {Block check.} d5 6. O-O {Castle. Lepas ni Re1 kejar queen.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Re1, Bb5+ atau d3 untuk tempo pada queen.',
  },
  ],
};
