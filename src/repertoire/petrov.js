// Petrov Defense (Hitam): 1.e4 e5 2.Nf3 Nf6. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-pet', name: 'Repertoire: Petrov Defense (Hitam)', short: 'Petrov Defense', hero: 'b', show: 4,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["pet-kenal"], ["pet-nc3", "pet-d4"], ["pet-qe2", "pet-nc3b", "pet-bc4"]],
    plan: ["Lepas 3.Nxe5, main ...d6 dulu untuk halau knight. Baru ambil balik e4.", "Develop: ...Be7 atau ...Bd6, ...Nc6, dan castle.", "Knight di e4 kuat. Jaga dia dengan ...d5 dan ...Bf5."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nf6",
      vs: "1.e4",
      style: "Solid",
      level: 2,
      theory: 2,
      pick: false,
      nick: "Petrov",
      idea: "Lawan 2.Nf3, serang balik e4 dengan ...Nf6 dan bukan jaga e5. Posisi simetri yang sangat solid.",
      pros: ["Antara pertahanan paling solid lawan 1.e4, dimain juara dunia", "Elak Italian, Ruy Lopez dan Scotch", "Struktur simetri, kurang kejutan"],
      cons: ["Susah nak menang lawan pemain yang main tenang", "Ada trap kalau tiru terlalu awal: 3.Nxe5 Nxe4? 4.Qe2"],
      fit: "Pemain yang nak pertahanan solid lawan 1.e4 dan suka posisi tenang.",
    },
  },
  lessons: [
  {
    id: 'pet-kenal', cat: 'rep-pet', hero: 'b', name: 'Kenal Petrov: line klasik', opening: 'Petrov, Classical', win: 'setup',
    idea: 'Lepas 3.Nxe5, halau knight dengan ...d6 dulu, baru ambil e4. Sokong knight e4 dengan ...d5, lepas tu ...Nc6, ...Be7 dan castle.',
    pgn: `1. e4 e5 2. Nf3 Nf6 {Petrov: serang e4 balik.} 3. Nxe5 d6 {Halau knight dulu. Jangan terus ...Nxe4.} 4. Nf3 Nxe4 {Sekarang baru ambil balik pawn.} 5. d4 d5 {Sokong knight e4.} 6. Bd3 Nc6 7. O-O Be7 8. c4 {Pukul pawn d5 yang jaga knight e4.} Nb4 {Serang bishop d3 sebelum dia ambil d5.} 9. Be2 O-O 10. Nc3 Bf5 {Bishop jaga knight e4. Semua piece Hitam aktif.}`,
    note: 'Engine bagi Putih sedikit kelebihan, biasa untuk Hitam. Plan: ...c6 kukuhkan d5, atau tukar ...Nxc3 dan ...dxc4 bila sesuai.',
  },
  {
    id: 'pet-nc3', cat: 'rep-pet', hero: 'b', name: 'Dia main 5.Nc3', opening: 'Petrov, Nimzowitsch', win: 'setup',
    idea: 'Lawan 5.Nc3, tukar knight. Putih selalu castle queenside, jadi develop cepat: ...Be7, ...Nc6, ...Be6 dan ...Qd7.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. Nc3 {Paksa tukar knight.} Nxc3 6. dxc3 {Pawn berganda, tapi bishop c1 dan queen dia terbuka.} Be7 7. Be3 Nc6 8. Qd2 Be6 9. O-O-O Qd7 {Develop semua. Castle ke sisi yang selamat lepas ni.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, biasanya queenside juga. Jaga f7 dan h7 dari Ng5.',
  },
  {
    id: 'pet-d4', cat: 'rep-pet', hero: 'b', name: 'Dia main 3.d4', opening: 'Petrov, Steinitz', win: 'setup',
    idea: 'Lawan 3.d4, ambil e4 terus. Sokong knight dengan ...d5, cabar knight e5 dengan ...Nd7, lepas tu ...Bd6 dan ...c6.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. d4 {Steinitz: buka tengah.} Nxe4 {Ambil e4 terus.} 4. Bd3 d5 {Sokong knight.} 5. Nxe5 Nd7 {Cabar knight e5.} 6. Nxd7 Bxd7 7. O-O Bd6 8. c4 c6 {Pegang d5 dengan pawn.} 9. cxd5 cxd5 {Struktur simetri. Knight e4 kuat di tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle dan rook ke e8. Pastikan knight e4 sentiasa dijaga.',
  },
  {
    id: 'pet-qe2', cat: 'rep-pet', hero: 'b', name: 'Dia main 5.Qe2', opening: 'Petrov, Classical', win: 'setup',
    idea: 'Lawan 5.Qe2 (pin knight e4), block dengan ...Qe7. Lepas ...Nf6, tukar queen. Posisi tanpa queen selamat untuk kau.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. Qe2 {Pin knight e4 ke raja.} Qe7 {Block fail e dengan queen.} 6. d3 Nf6 7. Bg5 Qxe2+ {Tukar queen.} 8. Bxe2 Be7 {Tanpa queen, posisi kau selamat.}`,
    note: 'Engine kata seimbang. Plan: ...Nbd7 atau ...c6, castle, dan ...h6 tanya bishop g5.',
  },
  {
    id: 'pet-nc3b', cat: 'rep-pet', hero: 'b', name: 'Dia main 3.Nc3', opening: 'Petrov, Three Knights', win: 'setup',
    idea: 'Lawan 3.Nc3, pin dengan ...Bb4. Kalau dia makan e5, castle dan ...Re8, lepas tu tukar bishop dan ambil e4.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Nc3 {Jemput Four Knights.} Bb4 {Serang knight c3 yang jaga e4. Tak peduli pawn e5.} 4. Nxe5 O-O 5. Be2 Re8 {Tekan fail e.} 6. Nd3 Bxc3 7. dxc3 Nxe4 {Pawn balik.}`,
    note: 'Engine bagi Putih sedikit kelebihan sebab pasangan bishop. Plan: ...d5 dan ...Nc6, jaga knight e4.',
  },
  {
    id: 'pet-bc4', cat: 'rep-pet', hero: 'b', name: 'Dia main 3.Bc4', opening: 'Petrov, Italian', win: 'setup',
    idea: 'Lawan 3.Bc4, ambil e4 terus. Lepas tukar knight, ...f6 jaga e5 dan ...Qe7 untuk develop.',
    pgn: `1. e4 e5 2. Nf3 Nf6 3. Bc4 {Tak tekan e5, tuju f7.} Nxe4 {Ambil e4 terus.} 4. Nc3 Nxc3 5. dxc3 f6 {Jaga e5 dan tutup petak g5 dari knight.} 6. O-O Qe7 {Queen keluar: jaga e5 dan sedia ...d6 dan ...Be6.}`,
    note: 'Engine bagi Hitam sedikit kelebihan: kau pawn lebih. Plan: ...d6, ...Be6 tukar bishop c4, lepas tu ...Nc6 dan castle. Jaga raja dulu sebelum fikir menang.',
  },
  ],
};
