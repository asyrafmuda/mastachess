// Two Knights, 4.Ng5 dan Fried Liver (Putih). Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-2kn', name: 'Repertoire: Fried Liver dan Two Knights 4.Ng5 (Putih)', short: 'Fried Liver Attack', hero: 'w', show: 7,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["tk-kenal"], ["tk-fried", "tk-bd7"], ["tk-traxler", "tk-b5", "tk-nd4"]],
    plan: ["Lawan 3...Nf6, 4.Ng5 serang f7 dengan knight dan bishop.", "Lepas 4...d5 5.exd5, kau pawn lebih. Jaga pawn tu dan develop dengan selamat.", "Kalau dia ambil 5...Nxd5, sacrifice Nxf7 dan kejar king dia dengan Qf3+ dan Nc3."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5",
      style: "Agresif",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Lawan Two Knights (3...Nf6), main 4.Ng5 serang f7 terus. Hitam kena bagi pawn atau masuk Fried Liver yang bahaya untuk dia.",
      pros: ["Serang dari langkah keempat", "Hitam bawah 1200 selalu silap dan kena Fried Liver", "Kau dapat pawn lebih dalam line utama"],
      cons: ["Knight dan bishop gerak dua kali. Kalau Hitam tahu teori (5...Na5), dia dapat aktiviti untuk pawn", "Hanya jadi kalau Hitam main 3...Nf6. Lawan 3...Bc5, main Italian biasa"],
      fit: "Pemain Italian yang nak serang. Pasangan baik untuk course Italian Game.",
    },
  },
  lessons: [
  {
    id: 'tk-kenal', cat: 'rep-2kn', hero: 'w', name: 'Kenal 4.Ng5: line utama 5...Na5', opening: 'Two Knights, Knight Attack', win: 'setup',
    idea: 'Main 4.Ng5 serang f7. Lepas 4...d5 5.exd5 Na5, check dengan Bb5+, makan pawn c6, undur Be2 dan bawa knight ke h3.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 {Two Knights: serang e4, bukan ...Bc5.} 4. Ng5 {Knight dan bishop sama-sama serang f7. Hanya king yang jaga.} d5 {Satu-satunya jawapan yang baik: tutup bishop c4.} 5. exd5 Na5 {Line utama: serang bishop c4.} 6. Bb5+ {Check, simpan bishop.} c6 7. dxc6 bxc6 8. Be2 {Undur. Kau pawn lebih.} h6 {Halau knight.} 9. Nh3 {Knight ke h3, lepas tu f4 atau Ng1-f3.} Bd6 10. d3 O-O 11. Nc3 {Develop dan castle seterusnya.}`,
    note: 'Engine kata seimbang: Hitam dapat aktiviti untuk pawn. Plan: castle, Ng1-f3 atau f4, dan jaga pawn lebih kau.',
  },
  {
    id: 'tk-fried', cat: 'rep-2kn', hero: 'w', name: 'Fried Liver: 5...Nxd5 6.Nxf7', opening: 'Two Knights, Fried Liver', win: 'setup',
    idea: 'Kalau dia ambil 5...Nxd5, sacrifice knight di f7. Qf3+ paksa king ke e6, Nc3 tambah tekanan pada knight d5, lepas tu castle dan d4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 {Silap. Knight d5 jadi sasaran.} 6. Nxf7 {Fried Liver: sacrifice knight, tarik king keluar.} Kxf7 7. Qf3+ {Check, serang knight d5.} Ke6 {King kena jaga knight d5.} 8. Nc3 {Tekan knight d5 lagi. Knight tu pinned ke king.} Ncb4 {Jaga d5 sekali lagi.} 9. O-O {Castle dulu. Rook masuk ke file e nanti.} c6 10. d4 {Buka file e. King dia di tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan walaupun kau kurang knight: king dia terdedah. Plan: Re1, dxe5 dan Bg5. Ada juga trap pendek dalam bahagian Trap.',
  },
  {
    id: 'tk-bd7', cat: 'rep-2kn', hero: 'w', name: 'Dia block dengan 6...Bd7', opening: 'Two Knights, Knight Attack', win: 'setup',
    idea: 'Lepas 5...Na5 6.Bb5+, kalau dia block dengan ...Bd7, main Qe2 dan develop. Kau kekal pawn lebih.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ Bd7 {Block dengan bishop.} 7. Qe2 {Queen tekan pawn e5 dan sedia Bxd7+.} Be7 8. Nc3 O-O 9. O-O {King selamat. Kau pawn lebih.}`,
    note: 'Engine kata seimbang. Plan: Bxd7, d3 dan Nge4. Jaga pawn d5.',
  },
  {
    id: 'tk-traxler', cat: 'rep-2kn', hero: 'w', name: 'Dia lawan dengan 4...Bc5: Traxler', opening: 'Two Knights, Traxler', win: 'setup',
    idea: 'Lawan 4...Bc5, jangan ambil f7 dengan knight. Bxf7+ dulu, lepas tu Bd5, c3 dan castle. Kau pawn lebih dan king dia dah tak boleh castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 Bc5 {Traxler: dia abaikan f7 dan tuju f2.} 5. Bxf7+ {Ambil dengan bishop. Lebih selamat dari Nxf7.} Ke7 6. Bd5 {Bishop ke tengah, tekan knight c6.} d6 7. c3 {Kawal d4 dan sedia d4.} Rf8 8. O-O {King selamat. Kau pawn lebih, king dia tak boleh castle.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: d4 atau d3, lepas tu Nf3 bila knight g5 diserang. Jangan biar dia buka file f.',
  },
  {
    id: 'tk-b5', cat: 'rep-2kn', hero: 'w', name: 'Dia main 5...b5: Ulvestad', opening: 'Two Knights, Ulvestad', win: 'setup',
    idea: 'Lawan 5...b5, undur Bf1. Lepas ...Nd4 dan c3, dia sacrifice. Ambil bishop b5 dengan check dan castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 b5 {Ulvestad: sacrifice pawn untuk halau bishop.} 6. Bf1 {Undur. Bishop di f1 masih kawal b5.} Nd4 7. c3 {Halau knight.} Nxd5 8. cxd4 Qxg5 9. Bxb5+ {Check, ambil pawn b5.} Kd8 10. O-O {Castle. King dia di tengah, king kau selamat.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Qf3, Nc3 dan dxe5. King Hitam terdedah di d8.',
  },
  {
    id: 'tk-nd4', cat: 'rep-2kn', hero: 'w', name: 'Dia main 5...Nd4: Fritz', opening: 'Two Knights, Fritz', win: 'setup',
    idea: 'Lawan 5...Nd4, halau dengan c3. Bila ...b5, undur Bf1. Lepas sacrifice dia, Bxb5+ dan castle.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nd4 {Fritz: knight lompat ke d4.} 6. c3 {Halau knight.} b5 7. Bf1 {Undur. Bishop di f1 masih kawal b5.} Nxd5 8. cxd4 Qxg5 9. Bxb5+ {Check, ambil pawn b5.} Kd8 10. O-O {Castle. King dia di tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Qf3, Nc3 dan d3. King Hitam terdedah.',
  },
  ],
};
