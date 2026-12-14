// Scotch Game: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-scotch', name: 'Repertoire: Scotch Game (Putih)', short: 'Scotch Game', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["sc-kenal"], ["sc-classical", "sc-schmidt"], ["sc-classical-trap", "sc-exchange", "sc-queen-chase", "sc-schmidt-nopin", "sc-closed", "sc-counter"]],
    plan: ["Knight d4 kuat. Jaga dia dengan c3, Be3 atau Nb3 bila perlu.", "Kalau lawan dapat struktur pawn rosak (...bxc6), tekan pawn c6 dan c7 dengan Qa4 atau Ba3.", "Dalam Schmidt, pawn e5 kau kuat. Main c4 untuk halau knight d5 dan dapat ruang."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.d4",
      style: "Terbuka",
      level: 2,
      theory: 2,
      pick: false,
      idea: "Pukul centre terus dengan d4 di move 3. Pawn bertukar, centre terbuka, dan piece Putih cepat aktif.",
      pros: ["Plan jelas dari awal, tak payah tunggu", "Elak teori panjang Italian dan Ruy Lopez", "Kasparov hidupkan semula opening ni kat level juara dunia"],
      cons: ["Piece selalu bertukar awal, posisi boleh jadi sama rata cepat", "Kena tahu jawapan untuk ...Bc5 dan ...Nf6", "Hanya jadi kalau Hitam balas 1...e5"],
      fit: "Pemain yang suka game terbuka dan main aktif.",
    },
  },
  lessons: [
  {
    id: 'sc-kenal', cat: 'rep-scotch', hero: 'w', name: "Kenal Scotch: buka tengah terus", opening: "Scotch Game, Asas", win: 'setup',
    idea: "Scotch tak tunggu lama: 3.d4 buka tengah. Knight d4 jadi piece paling kuat, dan kau kena jaga dia dengan betul.",
    pgn: `1. e4 e5 2. Nf3 Nc6 {Lawan jaga e5.} 3. d4 {Scotch: buka tengah terus, tak tunggu.} exd4 {Lawan makan.} 4. Nxd4 {Makan balik dengan knight. Knight d4 kuat di tengah.} Bc5 {Lawan serang knight d4.} 5. Be3 {Jaga knight dengan bishop.} Qf6 {Lawan tambah serangan pada d4. Dua piece serang, dua piece jaga.} 6. c3 {Sokong knight dengan pawn. Sekarang d4 dijaga tiga kali.}`,
    note: "Lepas c3, plan: Bc4, castle dan Nd2. Jangan biar knight d4 hilang penjaga.",
  },
  {
    id: 'sc-classical', cat: 'rep-scotch', hero: 'w', name: 'Classical (...Bc5)', opening: 'Scotch Game, Classical', win: 'setup',
    idea: 'Lawan serang knight d4 dengan ...Bc5 dan ...Qf6. Jaga dengan Be3 dan c3, lepas tu develop Bc4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 {Scotch. Buka centre terus.} exd4 4. Nxd4 {Knight kat tengah.} Bc5 {Classical. Serang knight d4.} 5. Be3 {Jaga knight dan cabar bishop.} Qf6 {Tambah attacker pada d4 dan aim f2.} 6. c3 {Kukuhkan knight d4.} Nge7 7. Bc4 {Develop dan aim f7. Lepas ni castle.}`,
    note: 'Posisi seimbang. Plan: O-O, Nd2, kadang f4. Awas ...Ne5 serang bishop c4: undur ke e2 atau b3.',
  },
  {
    id: 'sc-classical-trap', cat: 'rep-scotch', hero: 'w', name: 'Classical: trap ...Nf6??', opening: 'Scotch Game, Classical', win: 'piece',
    idea: 'Kalau lawan lupa bishop c5 takde penjaga dan main ...Nf6, tukar knight c6 dulu, lepas tu Bxc5 makan bishop free.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. Be3 Nf6?? {Develop, tapi lupa satu benda: bishop c5 takde penjaga.} 6. Nxc6 {Tukar dulu supaya takde ...Nxd4 bila kau makan bishop. Knight ni pun serang queen d8, jadi dia mesti makan balik. Kalau 6...Bxe3, 7.Nxd8 makan queen.} bxc6 7. Bxc5 {Bishop free. Kau lebih satu piece.}`,
    note: 'Corak ni berlaku bila bishop lawan takde penjaga dan knight kau kena tukar dulu untuk buang jawapan dia. Cari benda macam ni setiap kali ada piece berdepan.',
  },
  {
    id: 'sc-exchange', cat: 'rep-scotch', hero: 'w', name: 'Dia tukar knight (...Nxd4)', opening: 'Scotch Game', win: 'setup',
    idea: 'Lawan tukar knight dengan ...Nxd4. Queen kau kat tengah. Kalau ...Nf6, tolak e5 halau knight.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nxd4 {Tukar knight.} 5. Qxd4 {Queen di tengah dan kuat.} Nf6?! {Natural, tapi knight ni akan kena halau. Lebih baik 5...Qf6.} 6. e5 {Halau knight. Dia takde petak yang bagus.}`,
    note: 'Knight dia kena undur dan kau jauh depan development. Plan: Nc3, Bf4 atau Be3, O-O-O. Engine bagi kau sekitar +1.5.',
  },
  {
    id: 'sc-queen-chase', cat: 'rep-scotch', hero: 'w', name: 'Dia kejar queen (...c5)', opening: 'Scotch Game', win: 'setup',
    idea: 'Lawan kejar queen dengan ...c5. Undur ke e3 dan develop Nc3. Petak d5 jadi lubang untuk knight kau.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nxd4 5. Qxd4 c5?! {Kejar queen, tapi petak d5 dan pawn d6 nanti jadi lemah.} 6. Qe3 {Undur ke e3. Queen masih aktif.} d6 7. Nc3 {Knight sedia ke d5. Plan: Be2 atau Bc4, castle, Nd5.}`,
    note: 'Pawn d6 dia lemah dan petak d5 milik knight kau. Engine bagi kau kelebihan jelas.',
  },
  {
    id: 'sc-schmidt', cat: 'rep-scotch', hero: 'w', name: 'Schmidt: ...Nf6 dan ...Qe7', opening: 'Scotch Game, Schmidt', win: 'setup',
    idea: 'Lawan serang e4 dengan ...Nf6. Tukar Nxc6, tolak e5. Kalau ...Qe7, jawab Qe2 dan c4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 {Serang e4.} 5. Nxc6 {Tukar dulu. Pawn dia jadi berselerak.} bxc6 6. e5 {Halau knight.} Qe7 {Pin pawn e5 ke king.} 7. Qe2 {Buang pin.} Nd5 8. c4 {Halau knight sekali lagi. Ini main line Scotch.}`,
    note: 'Posisi seimbang tapi tajam. Plan: Nd2 atau Nc3, b3, Bb2, lepas tu castle. Pawn e5 kau sempitkan dia.',
  },
  {
    id: 'sc-schmidt-nopin', cat: 'rep-scotch', hero: 'w', name: 'Schmidt: ...Nd5 terus', opening: 'Scotch Game, Schmidt', win: 'setup',
    idea: 'Kalau dia undur knight tanpa ...Qe7, takde pin. Develop Bd3 dan castle cepat.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 Nd5 {Knight lompat ke d5 tanpa pin dulu.} 7. c4 {Halau.} Nb6 8. Bd3 {Takde pin, jadi bishop terus keluar aktif. Lepas ni castle.}`,
    note: 'Kau lebih ruang. Plan: O-O, Qc2 atau Qe2, f4 untuk sokong e5.',
  },
  {
    id: 'sc-closed', cat: 'rep-scotch', hero: 'w', name: 'Dia main ...d6 (tutup)', opening: 'Scotch Game', win: 'setup',
    idea: 'Kalau lawan main ...d6 dan tak tukar, tolak d5 dan ambil ruang dengan c4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 d6?! {Pasif. Dia tak nak tukar di tengah.} 4. d5 {Tolak, halau knight.} Nce7 5. c4 {Ambil ruang di queenside.} Nf6 6. Nc3 {Kau ada ruang lebih. Plan: Be2, O-O, c5 nanti.}`,
    note: 'Macam struktur King\'s Indian. Kau main queenside (c5), dia main kingside (...f5). Engine bagi kau kelebihan kecil.',
  },
  {
    id: 'sc-counter', cat: 'rep-scotch', hero: 'w', name: 'Dia serang balik (...Nf6)', opening: 'Scotch Game', win: 'setup',
    idea: 'Bila dia serang e4 tanpa tukar, d5 halau knight, lepas tu makan e5. Kau lebih pawn.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. d4 Nf6?! {Serang e4 tanpa tukar.} 4. d5 {Halau knight c6.} Nb8 5. Nxe5 {Makan pawn e5.} Nxe4 6. Qe2 {Serang knight e4 atas e-file.} Qe7 7. Qxe4 {Makan knight.} d6 {Serang knight e5. Knight tu kena pin: kalau ia lari, queen dia makan queen kau.} 8. f4 {Jaga knight. Kalau ...dxe5 fxe5, kau tetap lebih satu pawn.}`,
    note: 'Lepas f4, kau lebih satu pawn dengan posisi sihat. Develop Bb5+ atau Nc3 dan castle.',
  },
  ],
};
