// Queen's Gambit: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-qg', name: "Repertoire: Queen's Gambit (Putih)", short: "Queen's Gambit", hero: 'w', show: 3,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["qg-kenal"], ["qg-qgd", "qg-qga-common", "qg-slav"], ["qg-qga-trap", "qg-qga-best", "qg-marshall"]],
    plan: ["Dalam struktur Carlsbad (lepas cxd5 exd5), serang queenside dengan b4, b5 dan tukar di c6 (minority attack).", "Rook ke c-file. Tekan pawn c6 atau c7 lawan.", "Kalau lawan ambil pawn c4 (QGA), ambil balik dengan e3 dan Bxc4, lepas tu main e4 untuk tengah yang besar."],
    info: {
      moves: "1.d4 d5 2.c4",
      style: "Positional",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Offer pawn c4 untuk tarik pawn d5 keluar dari centre. Bukan gambit betul: kalau Hitam makan, Putih selalunya dapat balik pawn tu dengan mudah.",
      pros: ["Kawal centre dan dapat ruang lebih", "Tekanan lama, Hitam susah nak bebaskan posisi", "App ni ada trap lawan QGA, Slav dan Marshall"],
      cons: ["Hitam ada banyak jawapan (QGD, Slav, QGA), kena tahu plan setiap satu", "Game perlahan, menang selalunya ikut strategi, bukan trap cepat"],
      fit: "Langkah seterusnya lepas London, untuk pemain yang suka main positional.",
    },
  },
  lessons: [
  {
    id: 'qg-kenal', cat: 'rep-qg', hero: 'w', name: "Kenal Queen's Gambit: tarik pawn d5", opening: "Queen's Gambit, Asas", win: 'setup',
    idea: "Pawn c4 tawar diri untuk tarik pawn d5 lawan keluar dari tengah. Kalau lawan tolak, kau tekan d5 dengan semua piece.",
    pgn: `1. d4 d5 2. c4 {Queen's Gambit: tawar pawn c4 untuk tarik pawn d5 lawan keluar dari tengah.} e6 {Lawan tolak tawaran dan sokong d5 (Queen's Gambit Declined).} 3. Nc3 {Tambah tekanan pada d5.} Nf6 {Lawan jaga d5.} 4. Nf3 Be7 5. Bg5 {Pin knight f6. Penjaga d5 jadi lemah.} O-O {Lawan castle.} 6. e3 {Buka jalan untuk bishop f1. Lepas ni Bd3 atau Rc1, dan castle.} h6 {Lawan tanya bishop.} 7. Bh4 {Kekalkan pin.}`,
    note: "Plan biasa: Rc1, Bd3, castle, dan kadang-kadang cxd5 untuk dapat struktur Carlsbad, di mana kau serang queenside dengan b4 dan b5.",
  },
  {
    id: 'qg-qga-trap', cat: 'rep-qg', hero: 'w', name: 'QGA: trap Qf3', opening: "Queen's Gambit Accepted", win: 'piece',
    idea: 'Lawan pegang pawn c4 dengan ...b5. Pecahkan dengan a4, lepas tu Qf3 serang rook a8.',
    pgn: `1. d4 d5 2. c4 {Queen's Gambit. Tawar pawn c4 untuk tarik pawn d5 dia dari tengah.} dxc4 {Queen's Gambit Accepted.} 3. e3 {Buka diagonal bishop f1 untuk ambil balik c4.} b5? {Nak pegang pawn lebih. Betul: pulangkan je, main 3...Nf6 atau 3...e5.} 4. a4 {Pukul sokongan pawn c4.} c6 5. axb5 cxb5?? {Diagonal a8–h1 sekarang terbuka.} 6. Qf3 {Serang rook a8. Knight b8 dan bishop c8 tak boleh tolong dengan selamat.} Nc6 7. Qxc6+ {Makan knight dengan check. Kau lebih satu piece.}`,
    note: 'Lepas 6.Qf3, apa pun dia buat, kau menang sekurang-kurangnya satu piece. Pengajaran untuk lawan: jangan tamak pegang pawn c4.',
  },
  {
    id: 'qg-qga-common', cat: 'rep-qg', hero: 'w', name: 'QGA: line biasa', opening: "Queen's Gambit Accepted", win: 'setup',
    idea: 'Lawan makan c4 dan develop biasa. Ambil balik pawn dengan Bxc4, develop, castle. Centre kau lebih kuat.',
    pgn: `1. d4 d5 2. c4 dxc4 3. e3 {Sedia Bxc4. Pawn tu memang kau dapat balik.} Nf6 4. Bxc4 {Pawn balik. Bishop aktif, aim f7.} e6 5. Nf3 Bb4+ {Check untuk tukar bishop.} 6. Bd2 {Block dan tawar tukar.} Bxd2+ 7. Nbxd2 {Makan dengan knight supaya ia sokong e4 nanti.} O-O 8. O-O {Plan: Rc1, Qe2, lepas tu tolak e4 untuk centre penuh.}`,
    note: 'Engine bagi kau sedikit kelebihan. Pawn d4 dan e4 nanti kawal tengah, dan dia susah nak develop bishop c8.',
  },
  {
    id: 'qg-qga-best', cat: 'rep-qg', hero: 'w', name: 'QGA: dia balas ...e5', opening: "Queen's Gambit Accepted", win: 'setup',
    idea: 'Lawan terus pukul centre dengan ...e5. Tukar pawn, kau dapat pawn d4 terpencil tapi piece sangat aktif.',
    pgn: `1. d4 d5 2. c4 dxc4 3. e3 e5 {Balas terus kat tengah. Antara cara terbaik untuk Hitam.} 4. Bxc4 {Ambil balik pawn dulu.} exd4 5. exd4 {Pawn d4 terpencil (takde pawn c atau e kat sebelah), tapi line untuk piece kau terbuka.} Bd6 6. Nf3 Nf6 7. O-O O-O 8. Nc3 {Semua piece keluar. Plan: Bg5, Re1 dan guna e-file.}`,
    note: 'Pawn d4 terpencil ni pedang dua mata: dalam middlegame ia kawal e5 dan c5, dalam endgame ia lemah. Jadi main aktif, jangan tukar piece banyak sangat.',
  },
  {
    id: 'qg-qgd', cat: 'rep-qg', hero: 'w', name: 'Lawan QGD (...e6)', opening: "Queen's Gambit Declined", win: 'setup',
    idea: 'Lawan pegang d5 dengan ...e6. Pin knight f6 dengan Bg5, tukar, lepas tu rook ke c-file.',
    pgn: `1. d4 d5 2. c4 e6 {Queen's Gambit Declined. Dia tak makan.} 3. Nc3 Nf6 4. Nf3 Be7 5. Bg5 {Pin knight f6 yang jaga d5.} h6 6. Bxf6 {Tukar. Penjaga d5 berkurang.} Bxf6 7. e3 O-O 8. Rc1 {Rook ke c-file. Bila pawn c tukar nanti, c-file jadi laluan rook kau.}`,
    note: 'Posisi seimbang dan tenang. Plan: Bd3 atau Be2, castle, kadang cxd5 untuk buka c-file.',
  },
  {
    id: 'qg-slav', cat: 'rep-qg', hero: 'w', name: 'Lawan Slav: trap Bb5', opening: 'Slav Defense, Exchange', win: 'queen',
    idea: 'Lawan Slav, tukar cxd5 dan main simple. Kalau dia tamak dengan ...Nxe5 dan ...Ne4, Bb5 pin queen dia.',
    pgn: `1. d4 d5 2. c4 c6 {Slav Defense. Jaga d5 dengan pawn c.} 3. cxd5 {Exchange Slav: struktur simetri, kurang teori.} cxd5 4. Bf4 {Bishop keluar macam London.} Nc6 5. e3 Nf6 6. Nc3 Bf5 7. Qb3 {Serang b7 dan d5.} Qd7 8. Nf3 e6 9. Ne5 {Serang queen d7.} Nxe5? {Betul: 9...Qc8.} 10. dxe5 Ne4? {Betul: 10...a6 dulu.} 11. Bb5 {Pin queen d7 ke king. Kalau ...Qxb5, Nxb5. Queen dia jatuh untuk bishop.}`,
    note: 'Kalau dia main 9...Qc8, engine masih bagi kau kelebihan. Teruskan dengan Bb5 atau Be2, castle, dan tekan c-file.',
  },
  {
    id: 'qg-marshall', cat: 'rep-qg', hero: 'w', name: 'Lawan Marshall (2...Nf6)', opening: 'Marshall Defense', win: 'piece',
    idea: 'Lawan main 2...Nf6 terus. Tukar d5, ambil centre dengan e4. Kalau dia makan queen kau, Bb5+ dan dxc6 menang balik dengan untung.',
    pgn: `1. d4 d5 2. c4 Nf6 {Marshall Defense. Move kurang bagus untuk Hitam.} 3. cxd5 Nxd5 4. Nf3 Nc6 5. e4 {Halau knight, ambil centre penuh.} Nf6 6. Nc3 Bg4 7. d5 {Serang knight c6.} Ne5? {Nampak macam serang balik. Betul: 7...Bxf3.} 8. Nxe5! {Sac queen.} Bxd1 9. Bb5+ {Check. Dia mesti block.} c6 10. dxc6 {Threat: cxb7 atau c7 dengan discovered check dari bishop b5.} bxc6? 11. Bxc6+ {Check lagi. Lepas Bxd7+ dan Nxd7, kau dapat balik queen dan lebih satu piece.}`,
    note: 'Engine bagi kau hampir +6 di hujung line. Kalau dia main 7...Bxf3, makan balik dengan gxf3 atau Qxf3 dan kau masih lebih baik dengan centre besar.',
  },
  ],
};
