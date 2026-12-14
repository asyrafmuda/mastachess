// King's Indian Defense (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-kid', name: "Repertoire: King's Indian Defense (Hitam)", short: "King's Indian Defense", hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["kid-kenal"], ["kid-gligoric", "kid-exchange", "kid-london"], ["kid-petrosian", "kid-seirawan", "kid-e5"]],
    plan: ["Bila lawan tutup tengah dengan d5, serang kingside: ...Ne8, ...f5, ...f4 dan ...g5.", "Lawan serang queenside dengan c5. Siapa yang sampai dulu, dia menang. Jangan buang masa.", "Kalau tengah terbuka (dxe5), main ...Nc6 atau ...Nbd7, dan guna petak d4 untuk knight."],
    info: {
      nick: "King's Indian",
      moves: "1.d4 Nf6 2.c4 g6",
      vs: "1.d4",
      style: "Agresif",
      level: 3,
      theory: 3,
      pick: false,
      idea: "Bagi Putih ambil centre dulu. Lepas castle, pukul centre dengan ...e5 atau ...c5, dan serang kingside dengan ...f5.",
      pros: ["Hitam dapat serangan kingside yang kuat", "Setup sama lawan banyak sistem Putih, termasuk London", "Fischer dan Kasparov guna opening ni"],
      cons: ["Kalau lambat, Putih serang queenside dulu", "Kena faham plan, bukan hafal move je", "Putih yang tahu teori dapat ruang besar"],
      fit: "Pemain agresif yang suka posisi tajam.",
    },
  },
  lessons: [
  {
    id: 'kid-kenal', cat: 'rep-kid', hero: 'b', name: "Kenal King's Indian: biar dia ambil tengah", opening: "King's Indian, Asas", win: 'setup',
    idea: "KID biar lawan ambil tengah dulu, lepas tu pukul dengan ...e5. Bishop g7 dan serangan kingside ialah senjata kau.",
    pgn: `1. d4 Nf6 2. c4 g6 {King's Indian: biar lawan ambil tengah dulu, lepas tu pukul.} 3. Nc3 Bg7 {Bishop g7 tuju tengah.} 4. e4 d6 {Kawal e5.} 5. Nf3 O-O {Castle awal. King selamat sebelum perang di tengah.} 6. Be2 e5 {Pukul tengah! Ini idea utama KID.} 7. O-O Nc6 {Tekan d4. Kalau lawan tolak d5, knight ke e7 dan kau serang kingside dengan ...f5.}`,
    note: "Bila tengah tertutup, kau serang kingside (...f5, ...f4, ...g5), lawan serang queenside. Siapa laju dia menang.",
  },
  {
    id: 'kid-petrosian', cat: 'rep-kid', hero: 'b', name: 'Petrosian: dia tutup d5', opening: "King's Indian, Petrosian", win: 'setup',
    idea: 'Biar dia bina centre, lepas tu pukul dengan ...e5. Bila dia tutup dengan d5, knight ke c5 dan ...a5.',
    pgn: `1. d4 Nf6 2. c4 g6 {King's Indian. Bishop ke g7, biar dia ambil centre dulu.} 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 Nbd7 7. O-O e5 {Pukul centre.} 8. d5 {Dia tutup centre.} Nc5 {Knight aktif, serang e4.} 9. Qc2 a5 {Kukuhkan knight c5. Dia tak boleh halau dengan b4.}`,
    note: 'Plan kau: ...Nh5 atau ...Ne8, lepas tu ...f5 untuk serang kingside. Dia main queenside.',
  },
  {
    id: 'kid-exchange', cat: 'rep-kid', hero: 'b', name: 'Exchange: dia tukar dxe5', opening: "King's Indian, Exchange", win: 'setup',
    idea: 'Kalau dia tukar dxe5, makan balik dan main ...c6. Endgame ni seimbang.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 Nbd7 7. O-O e5 8. dxe5 {Exchange. Dia buka d-file.} dxe5 9. Bg5 {Pin knight f6.} c6 {Bagi queen petak c7 dan tutup d-file.}`,
    note: 'Plan: ...Qe7 atau ...Qc7, ...Re8, ...Nc5. Petak d4 nanti jadi rumah knight kau.',
  },
  {
    id: 'kid-gligoric', cat: 'rep-kid', hero: 'b', name: 'Gligoric: dia main Be3', opening: "King's Indian, Gligoric", win: 'setup',
    idea: 'Lawan Be3, tukar ...exd4, knight ke c5 serang e4. Fianchetto bishop c8 juga.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 Nbd7 7. O-O e5 8. Be3 {Gligoric. Sokong d4.} exd4 {Tukar dulu.} 9. Nxd4 Nc5 {Serang e4.} 10. f3 {Jaga e4.} b6 {Sedia ...Bb7, tekan diagonal panjang.}`,
    note: 'Plan: ...Bb7, ...Re8, ...a5. Engine bagi Putih sedikit ruang, tapi piece kau aktif.',
  },
  {
    id: 'kid-seirawan', cat: 'rep-kid', hero: 'b', name: 'Dia main Bd3', opening: "King's Indian", win: 'setup',
    idea: 'Sama macam Petrosian, tapi knight c5 serang bishop d3 dengan tempo.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Bd3 {Bishop ke d3.} Nbd7 7. O-O e5 8. d5 Nc5 {Serang bishop d3.} 9. Bc2 a5 {Kukuhkan knight c5.}`,
    note: 'Plan: ...Nh5 dan ...f5. Kingside ialah tempat kau main.',
  },
  {
    id: 'kid-e5', cat: 'rep-kid', hero: 'b', name: 'Dia tolak e5 terlalu awal', opening: "King's Indian", win: 'setup',
    idea: 'Bila dia tolak e5 terlalu awal, tukar dan tukar queen. Pawn e5 jadi lemah dan kau menang pawn tu.',
    pgn: `1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. e5?! {Terlalu awal.} dxe5 7. dxe5 Qxd1+ {Tukar queen.} 8. Nxd1 Ng4 {Serang pawn e5.} 9. Bf4 Nc6 {Pawn e5 dia jatuh. Engine bagi Hitam kelebihan.}`,
    note: 'Lepas ...Nc6, ...Ngxe5 menang pawn. Engine bagi kau sekitar -1.4.',
  },
  {
    id: 'kid-london', cat: 'rep-kid', hero: 'b', name: 'Lawan London: trap ...e4', opening: "King's Indian lawan London", win: 'piece',
    idea: 'Lawan London, rook ke e8 dan sedia ...e5. Bila ...e5 dan ...e4 fork bishop d3 dan knight f3, kau menang piece.',
    pgn: `1. d4 Nf6 2. Bf4 g6 {Kau main setup KID lawan London.} 3. e3 Bg7 4. Nf3 O-O 5. Bd3 d6 6. O-O Nbd7 7. Nbd2 Re8 {Sedia ...e5.} 8. c3 h6 {Bagi petak h7 dan halang Bg5 atau Ng5.} 9. h3? {Dia tunggu, tapi lupa trap ...e5 dan ...e4. Betul: 9.Bg3 atau 9.e4.} e5 10. dxe5 dxe5 11. Bh2 e4 {Fork bishop d3 dan knight f3. Kau menang piece.}`,
    note: 'Ramai player London main Bd3 dan Nf3 sekali. Kau pun main London, jadi awas trap ni kat papan kau sendiri!',
  },
  ],
};
