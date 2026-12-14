// Sicilian Defense (Accelerated Dragon, Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-sic', name: 'Repertoire: Sicilian Defense (Hitam)', short: 'Sicilian Defense', hero: 'b', show: 2,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["sic-kenal"], ["sic-ad-d5", "sic-ital", "sic-alapin"], ["sic-ital-ng5", "sic-rossolimo", "sic-ad-swap", "sic-ad-qd4", "sic-ad-fork", "sic-qxd4"]],
    plan: ["Bishop g7 ialah piece paling kuat. Jangan tukar dia dengan mudah.", "Cari peluang ...d5 untuk buka tengah. Itu move pembebasan dalam Accelerated Dragon.", "Rook ke c-file. Tekan pawn c2 dan c3, dan kadang-kadang korban kualiti di c3."],
    info: {
      nick: "Sicilian",
      moves: "1.e4 c5",
      vs: "1.e4",
      style: "Tajam",
      level: 3,
      theory: 3,
      pick: false,
      idea: "Pukul d4 dari tepi dengan ...c5. Posisi tak simetri, jadi Hitam main untuk menang, bukan sekadar sama rata. App ni guna Accelerated Dragon (...g6 awal).",
      pros: ["Jawapan paling popular lawan 1.e4 kat level tinggi", "Hitam dapat banyak peluang untuk menang", "Accelerated Dragon elak Yugoslav Attack yang bahaya dalam Dragon biasa"],
      cons: ["Teori paling banyak antara semua opening", "Putih ada banyak sistem lain (Alapin, Rossolimo, Bc4), kena tahu semua", "Silap sikit boleh kalah cepat"],
      fit: "Pemain 1400 ke atas yang suka taktik dan sanggup hafal.",
    },
  },
  lessons: [
  {
    id: 'sic-kenal', cat: 'rep-sic', hero: 'b', name: "Kenal Sicilian: Accelerated Dragon", opening: "Sicilian, Asas", win: 'setup',
    idea: "Sicilian lawan tengah dari tepi. Dalam Accelerated Dragon, bishop f8 duduk di g7 dan tuju seluruh papan.",
    pgn: `1. e4 c5 {Sicilian: lawan tengah dari tepi. Pawn c5 kawal d4.} 2. Nf3 Nc6 {Kawal d4 dan e5.} 3. d4 {Lawan buka tengah.} cxd4 {Tukar pawn tepi dengan pawn tengah. Kau ada lebih pawn tengah.} 4. Nxd4 g6 {Accelerated Dragon: bishop f8 akan duduk di g7.} 5. Nc3 {Lawan develop.} Bg7 {Bishop g7 tekan d4 dan b2.} 6. Be3 Nf6 7. Bc4 {Lawan tuju f7.} O-O {Castle. Lepas ni ...d6, dan kadang-kadang ...Na5 untuk tukar bishop c4.}`,
    note: "Bishop g7 ialah piece terbaik kau. Jangan tukar dia dengan mudah, dan cari peluang ...d5 untuk buka tengah.",
  },
  {
    id: 'sic-ital-ng5', cat: 'rep-sic', hero: 'b', name: 'Italian: Ng5 terlalu awal', opening: 'Sicilian, Bc4', win: 'setup',
    idea: 'Lawan serang f7 awal. Tutup dengan ...e6 dan ...Nf6, castle. Piece dia nanti terpaksa undur.',
    pgn: `1. e4 c5 {Sicilian Defense. Lawan e4 dari tepi.} 2. Nf3 Nc6 3. Bc4 {Setup Italian lawan Sicilian.} g6 {Bishop kau ke g7.} 4. Ng5?! {Serang f7 terlalu awal.} e6 {Tutup diagonal bishop c4. f7 selamat.} 5. d3 Bg7 6. Qf3 {Tekan f7 lagi.} Nf6 {Knight f6 tutup laluan queen ke f7.} 7. Nc3 O-O {King selamat. Knight g5 dan queen f3 dia sekarang takde kerja.}`,
    note: 'Engine bagi Hitam kelebihan (sekitar -1.8). Plan: ...d5 pukul centre, ...h6 halau knight g5.',
  },
  {
    id: 'sic-ital', cat: 'rep-sic', hero: 'b', name: 'Italian: setup tenang', opening: 'Sicilian, Bc4', win: 'setup',
    idea: 'Lawan setup Italian: ...g6, ...Bg7, ...Nf6, castle dan ...d6. Bishop g7 jadi senjata.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. Bc4 g6 4. Nc3 Bg7 5. O-O Nf6 6. d3 O-O 7. Be3 d6 {Setup Dragon penuh. Bishop g7 tekan diagonal panjang.}`,
    note: 'Plan: ...b6 dan ...Bb7, atau ...a6 dan ...b5 untuk main kat queenside. ...Ng4 boleh tukar bishop e3 kalau sesuai.',
  },
  {
    id: 'sic-rossolimo', cat: 'rep-sic', hero: 'b', name: 'Rossolimo: Bb5', opening: 'Sicilian, Rossolimo', win: 'setup',
    idea: 'Kalau dia tukar Bxc6, makan dengan pawn d. Kau dapat dua bishop dan line terbuka.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. Bb5 {Rossolimo. Dia nak tukar knight c6.} g6 4. Bxc6 dxc6 {Makan ke arah luar: d-file terbuka untuk queen dan rook, bishop c8 dapat jalan.} 5. O-O Bg7 6. d3 Nf6 7. Bg5 O-O {Castle. Kau ada pasangan bishop.}`,
    note: 'Plan: ...Qc7 atau ...Ne8 ke d6, ...e5, dan bishop c8 ke e6 atau g4.',
  },
  {
    id: 'sic-ad-swap', cat: 'rep-sic', hero: 'b', name: 'Acc. Dragon: dia tukar Nxc6', opening: 'Sicilian, Accelerated Dragon', win: 'setup',
    idea: 'Kalau dia tukar Nxc6, makan dengan pawn b. Develop ...Bg7, ...Qc7, ...Nf6.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 {Open Sicilian.} g6 {Accelerated Dragon. Fianchetto sebelum ...d6.} 5. Nxc6 bxc6 {Makan ke arah tengah. b-file terbuka untuk rook kau.} 6. Nc3 Bg7 7. Bc4 Qc7 {Queen kawal e5 dan sedia ...Nf6.} 8. O-O Nf6 9. Re1 d6 {Struktur kukuh. Plan: castle, ...Rb8 tekan b-file.}`,
    note: 'Posisi seimbang. Bishop g7 dan b-file yang terbuka ialah senjata kau.',
  },
  {
    id: 'sic-ad-qd4', cat: 'rep-sic', hero: 'b', name: 'Acc. Dragon: queen serang h8', opening: 'Sicilian, Accelerated Dragon', win: 'setup',
    idea: 'Kalau queen dia serang h8, tutup dengan ...Nf6. Bila dia tolak e5 dan e6, jawab ...f6 dan ambil balik dengan bishop.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 g6 5. Nxc6 bxc6 6. Qd4 {Serang rook h8 ikut diagonal, sebab bishop belum ke g7.} Nf6 {Tutup diagonal ke h8.} 7. e5 {Halau knight.} Nd5 8. e6 {Sac pawn untuk rosakkan struktur kau.} f6 {Tutup. Jangan buka line ke king.} 9. exd7+ Bxd7 {Kau develop dengan tempo. Posisi seimbang.}`,
    note: 'Plan: ...e5 untuk kawal tengah, develop bishop f8, castle.',
  },
  {
    id: 'sic-ad-fork', cat: 'rep-sic', hero: 'b', name: 'Acc. Dragon: center fork trick', opening: 'Sicilian, Accelerated Dragon', win: 'setup',
    idea: 'Bila bishop dia kat c4 dan knight kat c3, ...Nxe4! dan ...d5 fork dapat balik piece dan pecahkan centre dia.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 g6 5. Nc3 Bg7 6. Be3 Nf6 7. Bc4 O-O 8. O-O {Natural, tapi bagi peluang. Lebih tepat 8.Bb3.} Nxe4! {Center fork trick. Makan pawn e4.} 9. Nxe4 d5 {Fork bishop c4 dan knight e4. Kau dapat balik piece.} 10. Bxd5?! Qxd5 {Queen kau aktif, dan centre dia dah hilang.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Hafal corak ni: knight c3 + bishop c4 + pawn e4 yang tak cukup dijaga = ...Nxe4 dan ...d5.',
  },
  {
    id: 'sic-ad-d5', cat: 'rep-sic', hero: 'b', name: 'Acc. Dragon: ...d5 terus', opening: 'Sicilian, Accelerated Dragon', win: 'setup',
    idea: 'Lawan setup f3 + Qd2, terus ...d5 dalam satu move. Itu kelebihan Accelerated Dragon.',
    pgn: `1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 g6 5. Nc3 Bg7 6. Be3 Nf6 7. f3 {Setup Yugoslav: f3, Qd2, O-O-O.} O-O 8. Qd2 d5! {Pukul centre terus. Sebab kau belum main ...d6, ...d5 sekali jalan je.} 9. exd5 Nxd5 {Knight kau kat tengah. Engine bagi Hitam sedikit kelebihan.}`,
    note: 'Lepas ...Nxd5, kalau dia tukar Nxc6 bxc6 dan Nxd5 cxd5, kau ada pawn centre yang kuat dan b-file terbuka.',
  },
  {
    id: 'sic-qxd4', cat: 'rep-sic', hero: 'b', name: 'Dia makan Qxd4 awal', opening: 'Sicilian', win: 'setup',
    idea: 'Bila queen dia keluar awal, kejar dengan ...Nc6. Kalau dia tolak e5 terlalu awal, ...Ng4 dan makan pawn tu.',
    pgn: `1. e4 c5 2. d4 cxd4 3. Qxd4 {Queen keluar awal.} Nc6 {Kejar queen dengan tempo.} 4. Qd1 g6 5. Nc3 Bg7 6. Nf3 Nf6 7. e5?! {Tolak terlalu awal.} Ng4 {Serang pawn e5.} 8. Bf4 Ngxe5 {Makan pawn e5. Kau lebih satu pawn.}`,
    note: 'Lepas ...Ngxe5, kalau Nxe5 Nxe5, kau masih lebih pawn dan bishop g7 kuat.',
  },
  {
    id: 'sic-alapin', cat: 'rep-sic', hero: 'b', name: 'Alapin (2.c3)', opening: 'Sicilian, Alapin', win: 'setup',
    idea: 'Lawan 2.c3, terus ...d5. Queen boleh keluar awal sebab c3 halang Nc3 kejar queen. Tekan pawn d4.',
    pgn: `1. e4 c5 2. c3 {Alapin. Dia nak bina centre dengan d4.} d5 {Pukul e4 terus.} 3. exd5 Qxd5 {Queen kat tengah. Pawn c3 halang Nc3.} 4. d4 Nf6 5. Nf3 Nc6 6. Be3 cxd4 7. cxd4 Bg4 {Tekan pawn d4.} 8. Nc3 Qa5 {Undur ke a5, masih aktif dan pin knight c3.}`,
    note: 'Pawn d4 dia terpencil, jadi sasaran kau. Awas Qb3 serang b7. Plan: ...e6, ...Be7 atau ...Bb4, castle.',
  },
  ],
};
