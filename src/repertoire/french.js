// French Defense (Hitam): repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-fr', name: 'Repertoire: French Defense (Hitam)', short: 'French Defense', hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["fr-kenal"], ["fr-exch1", "fr-adv-chain", "fr-fortknox"], ["fr-exch2", "fr-adv-grab", "fr-adv-delayed", "fr-adv-mb"]],
    plan: ["Sasaran kau: pawn d4 lawan, pangkal rantai pawn. Tekan dengan ...c5, ...Nc6, ...Qb6 dan ...Nf5.", "Bila pawn d4 jatuh, pawn e5 lawan pun lemah. Lepas tu main ...f6 untuk pukul e5.", "Bishop c8 lemah. Tukar dia dengan ...Bd7 dan ...Bb5, atau guna dia untuk jaga king."],
    info: {
      nick: "French",
      moves: "1.e4 e6 2.d4 d5",
      vs: "1.e4",
      style: "Serang balik",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Bina dinding dengan ...e6 dan ...d5. Bila Putih tolak e5, pukul rantai pawn dia dengan ...c5 dan ...f6.",
      pros: ["Plan jelas: serang rantai pawn Putih", "Struktur kukuh, susah kena trap awal", "Ramai lawan level club main Advance tanpa plan"],
      cons: ["Bishop c8 terkurung belakang pawn e6", "Ruang sempit, boleh kena serang kingside kalau lambat"],
      fit: "Pemain yang suka bertahan dulu, lepas tu serang balik.",
    },
  },
  lessons: [
  {
    id: 'fr-kenal', cat: 'rep-fr', hero: 'b', name: "Kenal French: pukul rantai pawn", opening: "French Defense, Asas", win: 'setup',
    idea: "Dalam French, lawan selalu tolak e5 dan buat rantai pawn. Kau pukul rantai tu dari pangkal dengan ...c5.",
    pgn: `1. e4 e6 {French: sedia ...d5 dengan sokongan e6.} 2. d4 d5 {Cabar e4.} 3. e5 {Advance: lawan tolak dan tutup tengah.} c5 {Serang rantai pawn lawan dari pangkal, d4. Plan utama French.} 4. c3 {Lawan sokong d4.} Nc6 {Tambah tekanan pada d4.} 5. Nf3 Qb6 {Queen tekan d4 dan b2 sekali gus.} 6. Be2 cxd4 7. cxd4 Nge7 {Knight ke f5 lepas ni, tekan d4 lagi.}`,
    note: "Sasaran kau: pawn d4. Knight f5, knight c6, queen b6 semua tekan dia. Bishop c8 lemah dalam French, jadi tukar dia bila boleh.",
  },
  {
    id: 'fr-exch1', cat: 'rep-fr', hero: 'b', name: 'Exchange #1: Nc3', opening: 'French, Exchange', win: 'setup',
    idea: 'Lawan exchange, struktur simetri. Pin dengan ...Bb4, castle, dan bishop c8 bebas.',
    pgn: `1. e4 e6 {French Defense. Sedia ...d5.} 2. d4 d5 3. exd5 {Exchange. Struktur simetri.} exd5 {Bishop c8 kau sekarang ada jalan. Masalah biasa French dah hilang.} 4. Nc3 Nf6 5. Nf3 Bb4 {Pin knight c3.} 6. Bd2 O-O {Castle. Posisi seimbang dan senang dimain.}`,
    note: 'Plan: ...Re8, ...Nc6 dan ...Bg4. Kalau dia castle kingside, ...Bg4 pin knight f3.',
  },
  {
    id: 'fr-exch2', cat: 'rep-fr', hero: 'b', name: 'Exchange #2: Bd3', opening: 'French, Exchange', win: 'setup',
    idea: 'Develop ...Nf6, ...Be7, lepas tu ...Bg4 pin knight.',
    pgn: `1. e4 e6 2. d4 d5 3. exd5 exd5 4. Nf3 Nf6 5. Bd3 Be7 6. O-O Bg4 {Pin knight f3. Bishop c8 kau aktif.}`,
    note: 'Plan: castle, ...c6 dan ...Nbd7. Kadang ...Bxf3 untuk rosakkan struktur dia.',
  },
  {
    id: 'fr-adv-chain', cat: 'rep-fr', hero: 'b', name: 'Advance: pukul rantai, Bb5', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan Advance, pukul pangkal rantai pawn (d4) terus dengan ...c5.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 {Advance. Dia ambil ruang.} c5 {Pukul pangkal rantai pawn dia (d4) terus.} 4. Nf3 cxd4 5. Nxd4 Nc6 6. Bb5 {Pin knight c6.} Bd7 7. Bxc6 bxc6 8. O-O c5 {Halau knight dari d4.} 9. Nf3 Ne7 {Knight ke f5 atau c6. Struktur kukuh dan dua bishop.}`,
    note: 'Engine bagi Hitam sedikit kelebihan. Pawn e5 dia jadi sasaran: ...Ng6 atau ...Nc6, ...Qc7.',
  },
  {
    id: 'fr-adv-grab', cat: 'rep-fr', hero: 'b', name: 'Advance: makan b2', opening: 'French, Advance', win: 'setup',
    idea: 'Advance French: ...c5 dan ...Qb6 tekan d4 dan b2. Kalau b2 tak berjaga, makan.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 {Sokong d4.} Qb6 {Tekan d4 dan b2.} 5. Nf3 Nc6 6. Be3? {Jaga d4, tapi b2 jadi tak berjaga. Betul: 6.a3 atau 6.Be2.} Qxb2 {Makan pawn b2. Queen serang rook a1. Engine bagi Hitam kelebihan.}`,
    note: 'Kalau dia main 7.Qb3, kau boleh tukar queen dengan ...Qxb3 dan kau tetap lebih satu pawn. Jangan biar queen kau terperangkap kat a1.',
  },
  {
    id: 'fr-adv-delayed', cat: 'rep-fr', hero: 'b', name: 'Advance: makan b2 lambat', opening: 'French, Advance', win: 'setup',
    idea: 'Tukar cxd4, knight ke f5 dan tekan d4. Bila d4 dijaga dengan bishop, makan b2.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Qb6 5. Nf3 Nc6 6. Be2 cxd4 7. cxd4 Nge7 {Knight ke f5, tekan d4.} 8. O-O?! {Lebih baik 8.Na3.} Nf5 {Tekan d4 tiga kali.} 9. Be3 Qxb2 {Makan b2. Engine bagi Hitam kelebihan.}`,
    note: 'Awas Nbd2 dan Qc1 kejar queen. Tukar queen kalau boleh, dan kau lebih pawn.',
  },
  {
    id: 'fr-adv-mb', cat: 'rep-fr', hero: 'b', name: 'Advance: Milner-Barry', opening: 'French, Advance', win: 'setup',
    idea: 'Lawan Bd3, tukar cxd4, main ...Bd7 dulu, lepas tu ...Nb4 kacau bishop.',
    pgn: `1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Qb6 5. Nf3 Nc6 6. Bd3 {Setup Milner-Barry. Dia sedia gambit pawn d4.} cxd4 7. cxd4 Bd7 {Jangan makan d4 lagi. Sedia ...Nb4 untuk tukar bishop dia.} 8. Bc2 {Elak tukar.} Nb4 {Serang bishop c2. Plan: ...Nxc2 dapat pasangan bishop, atau ...Bb5.}`,
    note: 'Jangan sesekali 7...Nxd4?? 8.Nxd4 Qxd4 9.Bb5+, queen kau hilang (discovered attack dari queen d1). Main ...Bd7 dulu.',
  },
  {
    id: 'fr-fortknox', cat: 'rep-fr', hero: 'b', name: 'Fort Knox (...Bd7, ...Bc6)', opening: 'French, Rubinstein', win: 'setup',
    idea: 'Masalah utama French ialah bishop c8. Fort Knox selesaikan dengan ...Bd7 dan ...Bc6.',
    pgn: `1. e4 e6 2. d4 d5 3. Nc3 dxe4 {Tukar di tengah.} 4. Nxe4 Bd7 {Fort Knox. Bishop c8 keluar ikut d7 ke c6.} 5. Nf3 Bc6 {Bishop aktif atas diagonal panjang, serang knight e4.} 6. Bd3 Nd7 7. O-O Ngf6 {Cabar knight e4.} 8. Bg5 Be7 {Buang pin. Posisi sangat solid.}`,
    note: 'Kalau dia tukar knight, makan balik dengan knight dan main ...Bxe4 bila perlu. Sesuai untuk player yang suka posisi solid.',
  },
  ],
};
