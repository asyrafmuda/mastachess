// Scandinavian Defense (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-scan', name: 'Repertoire: Scandinavian (Hitam)', short: 'Scandinavian', hero: 'b', show: 2,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["scan-kenal"], ["scan-pin1", "scan-nf3"], ["scan-pin2", "scan-bc4", "scan-nc3", "scan-adv"]],
    plan: ["Setup kukuh: ...c6, ...e6, ...Nbd7, castle. Takde kelemahan dalam struktur kau.", "Lawan ada dua bishop. Kunci posisi dan jangan buka tengah tanpa sebab.", "Plan aktif: ...Qa5 atau ...Qc7, castle queenside, lepas tu serang dengan pawn kingside."],
    info: {
      moves: "1.e4 d5",
      vs: "1.e4",
      style: "Terus",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Pukul e4 di move pertama. Lepas ...Qxd5 dan Nc3, queen undur ke d8 dan Hitam main setup macam Caro-Kann.",
      pros: ["Hitam yang tentukan jalan game dari move 1", "Sikit je nak hafal, plan sama hampir setiap game", "Struktur solid macam Caro-Kann"],
      cons: ["Queen keluar lepas tu undur, jadi Putih develop lebih cepat", "Putih dapat ruang, dan dalam sesetengah line dapat dua bishop"],
      fit: "Pemain baru yang nak jawapan lawan 1.e4 dengan cepat.",
    },
  },
  lessons: [
  {
    id: 'scan-kenal', cat: 'rep-scan', hero: 'b', name: "Kenal Scandinavian: cabar e4 terus", opening: "Scandinavian, Asas", win: 'setup',
    idea: "Scandinavian cabar e4 pada move pertama. Queen balik ke d8 dengan selamat, lepas tu setup kukuh macam Caro-Kann.",
    pgn: `1. e4 d5 {Scandinavian: cabar e4 terus pada move pertama.} 2. exd5 Qxd5 {Makan balik dengan queen.} 3. Nc3 {Lawan serang queen dengan tempo.} Qd8 {Queen balik rumah. Takde lagi sasaran untuk lawan kejar.} 4. d4 Nf6 5. Nf3 Bg4 {Pin knight f3. Bishop keluar sebelum ...e6.} 6. h3 Bxf3 {Tukar. Tak payah buang masa undur.} 7. Qxf3 c6 {Setup kukuh: ...c6, ...e6, ...Nbd7. Struktur macam Caro-Kann.}`,
    note: "Lepas ...c6: ...e6, ...Nbd7, ...Be7 atau ...Bd6, dan castle. Lawan ada dua bishop, tapi struktur kau tiada kelemahan.",
  },
  {
    id: 'scan-pin1', cat: 'rep-scan', hero: 'b', name: 'Qd8: pin #1', opening: 'Scandinavian, Qd8', win: 'setup',
    idea: 'Lepas ...Qxd5 dan Nc3, undur ke d8. Develop ...Nf6, ...Bg4, ...e6, ...c6 macam Caro-Kann.',
    pgn: `1. e4 d5 {Scandinavian. Pukul e4 terus.} 2. exd5 Qxd5 {Ambil balik dengan queen.} 3. Nc3 {Kejar queen.} Qd8 {Undur ke rumah. Selamat, takde lagi tempo kena kejar.} 4. d4 Nf6 5. Nf3 Bg4 {Pin knight f3.} 6. Be2 e6 7. h3 Bxf3 {Tukar, jangan buang tempo.} 8. Bxf3 c6 {Struktur macam Caro-Kann. Solid.}`,
    note: 'Plan: ...Nbd7, ...Bd6 atau ...Be7, castle. Dia ada dua bishop, kau ada struktur kukuh.',
  },
  {
    id: 'scan-pin2', cat: 'rep-scan', hero: 'b', name: 'Qd8: pin #2', opening: 'Scandinavian, Qd8', win: 'setup',
    idea: 'Kalau dia tanya bishop dengan h3, tukar terus. ...c6 jaga b7.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd8 4. d4 Nf6 5. Nf3 Bg4 6. h3 Bxf3 7. Qxf3 c6 {Kukuhkan, dan tutup diagonal queen f3 ke b7.} 8. Be3 e6 {Struktur kukuh. Lepas ni ...Nbd7, ...Bd6 atau ...Be7.}`,
    note: 'Engine bagi Putih sedikit kelebihan (dua bishop), tapi posisi kau takde kelemahan.',
  },
  {
    id: 'scan-bc4', cat: 'rep-scan', hero: 'b', name: 'Qd8: dia main Bc4', opening: 'Scandinavian, Qd8', win: 'setup',
    idea: 'Lawan Bc4, tutup dengan ...e6, lepas tu ...a6 dan ...b5 halau bishop. Fianchetto bishop c8.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd8 4. Bc4 {Bishop aim f7.} Nf6 5. Nf3 e6 {Tutup diagonal ke f7.} 6. O-O a6 {Sedia ...b5 halau bishop.} 7. d4 b5 8. Bd3 Bb7 {Bishop atas diagonal panjang. Plan: ...Nbd7, ...c5.}`,
    note: 'Plan: ...Be7, castle, ...c5 untuk pukul d4.',
  },
  {
    id: 'scan-nf3', cat: 'rep-scan', hero: 'b', name: 'Dia main Nf3 dulu', opening: 'Scandinavian', win: 'setup',
    idea: 'Kalau dia tak kejar queen terus, pin knight dengan ...Bg4, ...Nc6 dan castle queenside.',
    pgn: `1. e4 d5 2. exd5 Qxd5 3. Nf3 {Tak kejar queen dengan Nc3 dulu.} Bg4 {Pin knight.} 4. Be2 Nc6 5. O-O O-O-O {Castle queenside! Rook terus atas d-file.} 6. Nc3 Qd7 {Undur. Queen dan rook sama-sama atas d-file.} 7. h3 Bxf3 8. Bxf3 e5 {Centre kau kuat. Engine kata seimbang, tapi posisi tajam.}`,
    note: 'Plan: ...f5 atau ...h5 untuk serang kingside dia. Castle bertentangan = game tajam, siapa laju dia menang.',
  },
  {
    id: 'scan-nc3', cat: 'rep-scan', hero: 'b', name: 'Dia elak dengan 2.Nc3', opening: 'Scandinavian', win: 'setup',
    idea: 'Kalau dia elak tukar dengan 2.Nc3, ...dxe4 dan ...Bf5. Ini sama macam Caro-Kann Classical.',
    pgn: `1. e4 d5 2. Nc3 {Dia tak tukar.} dxe4 {Engine lebih suka 2...d4, tapi ...dxe4 bawa kau ke posisi Caro-Kann yang kau dah biasa.} 3. Nxe4 Bf5 4. Ng3 Bg6 5. h4 h6 {Bagi petak h7 untuk bishop.} 6. h5 Bh7 7. d4 Nf6 8. Nf3 e6 {Setup Caro-Kann yang kau dah tahu.}`,
    note: 'Bezanya, pawn c kau masih kat c7, jadi ...c5 dalam satu move pun boleh nanti.',
  },
  {
    id: 'scan-adv', cat: 'rep-scan', hero: 'b', name: 'Dia tolak 2.e5', opening: 'Scandinavian', win: 'setup',
    idea: 'Kalau dia tolak e5, bishop ke f5 dulu, lepas tu ...e6 dan ...c5 macam Caro-Kann Advance.',
    pgn: `1. e4 d5 2. e5 {Dia tolak, tak tukar.} Bf5 {Bishop keluar dulu, macam Caro-Kann Advance.} 3. d4 e6 4. Nf3 c5 {Pukul d4 dalam satu move. Pawn c7 terus ke c5.} 5. c3 Nd7 6. Bd3 Bxd3 7. Qxd3 Ne7 8. O-O Nc6 {Tekan d4 dengan knight, pawn c5 dan nanti ...Qb6.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Plan: ...Qb6, ...cxd4, ...Be7 dan castle.',
  },
  ],
};
