// Queen's Gambit Declined (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-qgd', name: "Repertoire: Queen's Gambit Declined (Hitam)", short: "Queen's Gambit Declined", hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["qgd-kenal"], ["qgd-retreat", "qgd-harrwitz", "qgd-delayed"], ["qgd-bxf6", "qgd-harrwitz-exch", "qgd-blocked", "qgd-elephant", "qgd-elephant-no"]],
    plan: ["Masalah utama: bishop c8. Main ...b6 dan ...Bb7, atau ...dxc4 dan ...e5 untuk bebaskan dia.", "Main ...c5 untuk pukul tengah lawan bila semua piece dah keluar.", "Dalam struktur Carlsbad, lawan serang queenside dengan b4 dan b5. Kau serang kingside dengan ...Ne4, ...f5 atau ...Bd6."],
    info: {
      nick: "QGD",
      moves: "1.d4 d5 2.c4 e6",
      vs: "1.d4",
      style: "Solid",
      level: 2,
      theory: 2,
      pick: true,
      idea: "Jangan makan c4. Kukuhkan d5 dengan ...e6, develop ...Nf6, ...Be7, castle, lepas tu bebaskan posisi dengan ...c5 atau ...e5.",
      pros: ["Antara pertahanan paling kukuh dalam sejarah chess", "Plan sama hampir setiap game", "Setup yang sama boleh guna lawan London (Bf4)"],
      cons: ["Bishop c8 terkurung belakang pawn e6", "Jarang dapat serangan awal, kena sabar"],
      fit: "Pasangan bagus untuk Caro-Kann atau French bila lawan main 1.d4.",
    },
  },
  lessons: [
  {
    id: 'qgd-kenal', cat: 'rep-qgd', hero: 'b', name: "Kenal QGD: kukuh dulu", opening: "Queen's Gambit Declined, Asas", win: 'setup',
    idea: "QGD tolak tawaran pawn dan bina tengah yang kukuh dengan ...e6. Develop, castle, lepas tu baru lawan balik.",
    pgn: `1. d4 d5 2. c4 {Lawan tawar pawn.} e6 {Tolak. Sokong d5 dengan pawn e6. Struktur kukuh.} 3. Nc3 {Lawan tekan d5.} Nf6 {Jaga d5 sambil develop.} 4. Nf3 Be7 {Bishop ke e7: senyap tapi selamat. Sedia castle.} 5. Bg5 {Lawan pin knight f6.} Nbd7 {Knight d7 sokong f6 dan sedia ...c5 atau ...c6.} 6. e3 O-O {Castle. King selamat.} 7. Bd3 {Lawan tuju h7.} h6 {Tanya bishop g5. Lepas ni ...b6 dan ...Bb7, atau ...c5.}`,
    note: "Masalah QGD: bishop c8 susah keluar. Jalan keluar: ...b6 dan ...Bb7, atau ...dxc4 dan ...e5. Belajar salah satu.",
  },
  {
    id: 'qgd-retreat', cat: 'rep-qgd', hero: 'b', name: 'Orthodox: dia undur Bh4', opening: "QGD, Orthodox", win: 'setup',
    idea: 'Pegang d5, develop ...Be7, ...Nbd7, castle. Bishop c8 keluar ikut b7.',
    pgn: `1. d4 d5 2. c4 e6 {Queen's Gambit Declined. Pegang d5 dengan pawn e.} 3. Nc3 Nf6 4. Nf3 Be7 {Develop, dan sedia buang pin nanti.} 5. Bg5 Nbd7 {Knight sokong f6 dan sedia ...c5 atau ...e5.} 6. e3 O-O 7. Bd3 h6 {Tanya bishop.} 8. Bh4 b6 {Sedia ...Bb7. Bishop c8 dapat diagonal panjang.} 9. O-O Bb7 {Semua piece keluar. Plan: ...c5 untuk pukul centre.}`,
    note: 'Bishop c8 ialah masalah utama QGD. Fianchetto dengan ...b6 dan ...Bb7 selesaikan masalah tu. Lepas tu ...c5, atau ...dxc4 dan ...c5.',
  },
  {
    id: 'qgd-bxf6', cat: 'rep-qgd', hero: 'b', name: 'Orthodox: dia tukar Bxf6', opening: "QGD, Orthodox", win: 'setup',
    idea: 'Kalau dia tukar Bxf6, makan dengan knight dan teruskan plan ...b6, ...Bb7, ...c5.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. Bg5 Nbd7 6. e3 O-O 7. Bd3 h6 8. Bxf6 {Dia tukar.} Nxf6 {Makan dengan knight. Struktur kekal kukuh.} 9. O-O b6 {Sedia ...Bb7 dan ...c5.}`,
    note: 'Kau dapat pasangan bishop. Kalau dia tolak Ne5 dan f4, pukul centre dia dengan ...c5.',
  },
  {
    id: 'qgd-delayed', cat: 'rep-qgd', hero: 'b', name: 'Orthodox: dia tukar cxd5', opening: "QGD, Orthodox", win: 'setup',
    idea: 'Bila dia tukar cxd5, makan dengan knight dan tukar piece. Bishop c8 kau terus dapat jalan.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. Bg5 Nbd7 6. e3 O-O 7. cxd5 {Exchange.} Nxd5 {Makan dengan knight untuk tukar piece.} 8. Bxe7 Qxe7 9. Nxd5 exd5 {Pawn d5 kukuh. Bishop c8 sekarang dapat jalan ke f5 atau g4.}`,
    note: 'Posisi seimbang. Plan: ...Rd8 atau ...Re8, ...c6, dan bishop ke f5 atau g4.',
  },
  {
    id: 'qgd-harrwitz', cat: 'rep-qgd', hero: 'b', name: 'Harrwitz: dia main Bf4', opening: "QGD, Harrwitz Attack", win: 'setup',
    idea: 'Lawan Bf4, castle dan pukul centre dengan ...c5. Bishop c8 keluar ikut b7.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. Bf4 {Harrwitz Attack. Bishop ke f4 macam London.} O-O 6. e3 Nbd7 7. Bd3 c5 {Pukul centre bila bishop dia dah keluar.} 8. O-O b6 {Sedia ...Bb7. Pawn c5 dan d5 kau kawal tengah.}`,
    note: 'Kalau dia tukar cxd5, makan dengan knight (...Nxd5) dan tukar piece macam line Harrwitz tukar.',
  },
  {
    id: 'qgd-harrwitz-exch', cat: 'rep-qgd', hero: 'b', name: 'Harrwitz: dia tukar cxd5', opening: "QGD, Harrwitz Attack", win: 'setup',
    idea: 'Lawan Bf4 dan cxd5: makan dengan knight, tukar, pawn d5 kau kukuh.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. Bf4 O-O 6. e3 Nbd7 7. Bd3 c5 8. cxd5 Nxd5 {Makan dengan knight.} 9. Nxd5 exd5 {Pawn d5 dijaga, bishop c8 dapat jalan.}`,
    note: 'Kalau dia makan dxc5, ...Qa5+ dapat balik pawn (lepas tukar queen, ...Nxc5).',
  },
  {
    id: 'qgd-blocked', cat: 'rep-qgd', hero: 'b', name: 'Dia kurung bishop (e3)', opening: "QGD", win: 'setup',
    idea: 'Kalau dia kurung bishop c1 sendiri dengan e3, terus fianchetto bishop c8.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 Be7 5. e3 {Bishop c1 dia terkurung dalam rantai pawn.} O-O 6. Bd3 b6 {Bishop c8 kau keluar ikut b7.} 7. O-O Bb7 {Bishop kau lebih aktif dari bishop c1 dia.}`,
    note: 'Plan: ...c5, atau ...dxc4 lepas tu ...c5. Posisi selesa untuk Hitam.',
  },
  {
    id: 'qgd-elephant', cat: 'rep-qgd', hero: 'b', name: 'Trap: Elephant', opening: "QGD", win: 'piece',
    idea: 'Pin kat f6 palsu. Kalau dia makan d5, ...Nxd5! dan ...Bb4+ dapat balik queen dengan untung.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 {Umpan. Nampak macam knight f6 kena pin ke queen.} 5. cxd5 exd5 6. Nxd5?? {Dia ingat d5 free.} Nxd5! {Pin tu palsu.} 7. Bxd8 Bb4+ {Satu-satunya block ialah queen.} 8. Qd2 Bxd2+ 9. Kxd2 Kxd8 {Kau lebih satu piece.}`,
    note: 'Setup ni memang main line QGD, jadi kau tak korbankan apa-apa untuk pasang trap.',
  },
  {
    id: 'qgd-elephant-no', cat: 'rep-qgd', hero: 'b', name: 'Trap tak jadi: Carlsbad', opening: "QGD, Exchange", win: 'setup',
    idea: 'Kalau dia tak makan d5, main solid: ...Be7, castle, ...c6, ...Re8.',
    pgn: `1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. cxd5 exd5 6. e3 {Dia tak termakan umpan.} Be7 7. Bd3 O-O 8. Nf3 c6 {Kukuhkan d5.} 9. O-O Re8 {Rook ke e-file. Plan: ...Nf8, lepas tu ...Ne6 atau ...Ng6, dan bishop c8 ke g4 atau e6.}`,
    note: 'Ini struktur Carlsbad. Dia selalunya main b4–b5 (minority attack). Kau main untuk kingside.',
  },
  ],
};
