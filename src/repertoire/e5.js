// 1...e5 (Hitam): jawapan klasik lawan 1.e4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-e5', name: 'Repertoire: 1...e5 Open Game (Hitam)', short: '1...e5 Open Game', hero: 'b', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["e5-kenal"], ["e5-pian", "e5-ruy"], ["e5-ruyex", "e5-scotch", "e5-vienna", "e5-kg", "e5-4n"]],
    plan: ["Lawan Italian dan Ruy Lopez: jaga e5, castle, lepas tu ...d5 bila sedia.", "Jangan biar bishop c4 serang f7 percuma. Main ...Nf6, ...d6 dan castle cepat.", "Bila tengah terbuka, guna piece aktif: rook ke e8 tekan file e."],
    info: {
      moves: "1.e4 e5",
      vs: "1.e4",
      style: "Klasik",
      level: 1,
      theory: 3,
      pick: false,
      idea: "Pawn e lawan pawn e. Develop knight dan bishop, castle, lepas tu lawan untuk tengah dengan ...d5 atau ...d6.",
      pros: ["Jawapan paling popular lawan 1.e4", "Ajar prinsip opening yang betul: tengah, develop, castle", "Posisi terbuka, banyak taktik untuk latih mata"],
      cons: ["Kena tahu jawapan lawan banyak opening Putih: Italian, Ruy Lopez, Scotch, Vienna, King's Gambit", "Kena kenal trap biasa macam Scholar's Mate dan Fried Liver"],
      fit: "Pemain yang nak belajar chess klasik dan suka posisi terbuka.",
    },
  },
  lessons: [
  {
    id: 'e5-kenal', cat: 'rep-e5', hero: 'b', name: 'Kenal 1...e5: lawan Italian', opening: 'Italian, Giuoco Piano', win: 'setup',
    idea: 'Lawan Italian, main ...Bc5 dan ...Nf6. Bila dia tolak d4, tukar, check dengan ...Bb4+, lepas tu ...d5.',
    pgn: `1. e4 e5 {Jawapan klasik: pawn e lawan pawn e.} 2. Nf3 Nc6 {Jaga e5.} 3. Bc4 Bc5 {Giuoco Piano: bishop tuju f2.} 4. c3 Nf6 {Serang e4 sebelum dia sempat d4.} 5. d4 exd4 6. cxd4 Bb4+ {Check dulu, jangan undur ke b6.} 7. Bd2 Bxd2+ 8. Nbxd2 d5 {Move kunci: centre dia pecah.} 9. exd5 Nxd5 10. Qb3 Nce7 {Jaga knight d5 dua kali.} 11. O-O O-O 12. Rfe1 c6 {Knight d5 kukuh. Pawn d4 dia terpencil.}`,
    note: 'Engine kata seimbang. Plan: ...Nf5 atau ...Bf5, dan tekan pawn d4.',
  },
  {
    id: 'e5-pian', cat: 'rep-e5', hero: 'b', name: 'Italian perlahan: 4.d3', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Lawan Italian perlahan (d3), tiru setup: ...Nf6, ...d6, ...a6, ...Ba7, castle dan ...h6.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 {Versi perlahan.} Nf6 5. c3 d6 6. O-O a6 {Sedia petak undur untuk bishop di a7.} 7. a4 Ba7 8. Re1 O-O 9. h3 h6 {Halang Bg5 dan Ng5.} 10. Nbd2 Re8 {Setup sama macam dia.}`,
    note: 'Engine kata seimbang. Plan: ...Be6 untuk tukar bishop c4, lepas tu ...d5.',
  },
  {
    id: 'e5-ruy', cat: 'rep-e5', hero: 'b', name: 'Lawan Ruy Lopez: line tertutup', opening: 'Ruy Lopez, Chigorin', win: 'setup',
    idea: 'Lawan Bb5, tanya bishop dengan ...a6, lepas tu ...Nf6, ...Be7, ...b5, ...d6, castle, ...Na5 dan ...c5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 {Ruy Lopez.} a6 {Tanya bishop terus.} 4. Ba4 Nf6 5. O-O Be7 {Tenang. Jangan risau pawn e4 buat masa ni.} 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Na5 {Halau bishop b3.} 10. Bc2 c5 11. d4 Qc7 {Chigorin: sokong e5, dan ruang di queenside.}`,
    note: 'Engine bagi Putih sedikit kelebihan, biasa dalam Ruy Lopez. Plan: ...Nc6 tekan d4, atau ...cxd4 buka file c.',
  },
  {
    id: 'e5-ruyex', cat: 'rep-e5', hero: 'b', name: 'Ruy Lopez Exchange: 4.Bxc6', opening: 'Ruy Lopez, Exchange', win: 'setup',
    idea: 'Lawan Bxc6, makan dengan ...dxc6. Jaga e5 dengan ...f6, lepas tu tukar queen dan guna dua bishop.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 {Exchange: dia tukar.} dxc6 {Makan dengan pawn d, buka jalan untuk bishop c8 dan queen.} 5. O-O f6 {Jaga e5 dengan pawn.} 6. d4 exd4 7. Nxd4 c5 {Halau knight.} 8. Nb3 Qxd1 9. Rxd1 Bg4 {Develop dengan tempo, serang rook d1.} 10. f3 Be6 {Kau ada dua bishop.}`,
    note: 'Engine kata seimbang. Kalau dia makan 5.Nxe5 (bukan castle), jawab ...Qd4! dan ambil balik pawn.',
  },
  {
    id: 'e5-scotch', cat: 'rep-e5', hero: 'b', name: 'Lawan Scotch: 3.d4', opening: 'Scotch Game', win: 'setup',
    idea: 'Lawan Scotch, tukar di d4, lepas tu ...Bc5 dan ...Qf6 tekan knight d4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 {Scotch.} exd4 4. Nxd4 Bc5 {Serang knight d4.} 5. Be3 Qf6 {Tekan knight d4 lagi.} 6. c3 Nge7 {Knight ke e7 supaya tak halang queen f6.} 7. Bc4 O-O 8. O-O Bb6 {Bishop undur sebelum dia buat Nxc6 dan Bxc5.}`,
    note: 'Engine kata seimbang. Plan: ...d6, ...Ne5 atau ...Ng6.',
  },
  {
    id: 'e5-vienna', cat: 'rep-e5', hero: 'b', name: 'Lawan Vienna Gambit: 3.f4', opening: 'Vienna Game', win: 'setup',
    idea: 'Lawan 2.Nc3 dan 3.f4, balas di tengah dengan ...d5. Knight ke e4, lepas tu ...Be7, castle dan ...f5.',
    pgn: `1. e4 e5 2. Nc3 {Vienna.} Nf6 3. f4 {Vienna Gambit.} d5 {Balas di tengah: jawapan terbaik.} 4. fxe5 Nxe4 5. Nf3 Be7 6. d4 O-O 7. Bd3 f5 {Sokong knight e4.}`,
    note: 'Engine kata seimbang. Kalau dia makan exf6 (en passant), ambil balik dengan bishop: ...Bxf6.',
  },
  {
    id: 'e5-kg', cat: 'rep-e5', hero: 'b', name: "Lawan King's Gambit: 2.f4", opening: "King's Gambit Accepted", win: 'setup',
    idea: 'Ambil pawn f4, lepas tu pulangkan dengan ...d5 untuk develop cepat. Jaga knight d5 dengan ...Be6.',
    pgn: `1. e4 e5 2. f4 exf4 {Ambil gambit.} 3. Nf3 d5 {Pulangkan pawn untuk develop cepat.} 4. exd5 Nf6 5. Bc4 Nxd5 6. O-O Be6 {Jaga knight d5.} 7. Qe2 Nc6 8. d4 Bb4 {Semua piece keluar.}`,
    note: 'Engine kata seimbang. Material sama, dan pawn f4 masih tekan kingside dia. Plan: castle, lepas tu ...Qd7 atau ...Re8.',
  },
  {
    id: 'e5-4n', cat: 'rep-e5', hero: 'b', name: 'Lawan Four Knights: 3.Nc3', opening: 'Four Knights', win: 'setup',
    idea: 'Lawan Four Knights dengan Bb5, tiru dia: ...Bb4, castle, ...d6. Bila dia pin dengan Bg5, tukar di c3 dan ...Qe7.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 {Four Knights.} 4. Bb5 Bb4 {Tiru dia.} 5. O-O O-O 6. d3 d6 7. Bg5 Bxc3 {Tukar sebelum dia main Nd5.} 8. bxc3 Qe7 {Bebaskan knight f6 dari pin.}`,
    note: 'Engine kata seimbang. Plan: ...Nd8, lepas tu ...Ne6 kejar bishop g5.',
  },
  ],
};
