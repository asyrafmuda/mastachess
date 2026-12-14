// Four Knights, Spanish (Putih): 1.e4 e5 2.Nf3 Nc6 3.Nc3. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-4kn', name: 'Repertoire: Four Knights Game (Putih)', short: 'Four Knights Game', hero: 'w', show: 7,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["4k-kenal"], ["4k-nd4", "4k-bc5"], ["4k-d6", "4k-a6", "4k-3bc5", "4k-3bb4"]],
    plan: ["Develop dua knight dulu, lepas tu Bb5 dan castle.", "Bila Hitam tiru move kau, pecah simetri dengan Bg5 atau d4.", "Ingat fork trick: Nxe5, dan kalau ...Nxe5, pawn d4 garpu dua piece."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5",
      style: "Solid",
      level: 1,
      theory: 1,
      pick: false,
      idea: "Develop dua knight dulu, lepas tu Bb5 macam Ruy Lopez. Selamat, senang, dan semua piece keluar ke petak terbaik.",
      pros: ["Sangat senang: develop, castle, d3 atau d4", "Kurang trap untuk kau", "Ajar prinsip opening yang betul"],
      cons: ["Hitam boleh tiru semua move dan dapat posisi sama rata", "Lawan 4...Nd4 (Rubinstein), kena tahu sikit teori"],
      fit: "Pemain baru 1.e4 yang nak opening selamat dan senang.",
    },
  },
  lessons: [
  {
    id: '4k-kenal', cat: 'rep-4kn', hero: 'w', name: 'Kenal Four Knights: Spanish', opening: 'Four Knights, Spanish', win: 'setup',
    idea: 'Develop dua knight, lepas tu Bb5, castle dan d3. Bila dia tiru, pecah simetri dengan Bg5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 {Knight kedua keluar.} Nf6 {Empat knight dah keluar.} 4. Bb5 {Spanish: tekan knight c6 yang jaga e5.} Bb4 {Dia tiru.} 5. O-O O-O 6. d3 d6 7. Bg5 {Pin knight f6. Kau yang mula pecah simetri.} Bxc3 8. bxc3 Qe7 {Queen keluar, sedia ...Nd8 dan ...Ne6 halau bishop g5.} 9. Re1 {Sedia d4 buka tengah. Pasangan bishop milik kau.}`,
    note: 'Engine kata seimbang. Plan: d4 buka tengah. Pasangan bishop kau lebih kuat bila posisi terbuka.',
  },
  {
    id: '4k-nd4', cat: 'rep-4kn', hero: 'w', name: 'Lawan Rubinstein: 4...Nd4', opening: 'Four Knights, Rubinstein', win: 'setup',
    idea: 'Lawan ...Nd4, simpan bishop di a4. Makan e5, lepas tu Nd3, e5 dan knight ke d5 dan e3.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Nd4 {Rubinstein: knight lompat ke tengah, ancam ...Nxb5.} 5. Ba4 {Simpan bishop.} Bc5 6. Nxe5 {Makan pawn.} O-O {Dia bagi pawn untuk develop laju.} 7. Nd3 Bb6 8. e5 {Halau knight f6.} Ne8 9. Nd5 {Knight ke tengah.} d6 10. Ne3 {Knight balik jaga kingside. Kau masih pawn lebih.}`,
    note: 'Engine kata seimbang: Hitam dapat aktiviti untuk pawn. Plan: c3 halau knight d4, lepas tu castle.',
  },
  {
    id: '4k-bc5', cat: 'rep-4kn', hero: 'w', name: 'Lawan 4...Bc5: fork trick', opening: 'Four Knights, Spanish', win: 'setup',
    idea: 'Lawan ...Bc5, castle dulu, lepas tu Nxe5. Kalau ...Nxe5, d4 garpu bishop dan knight. Kejar dengan f4, e5 dan d5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Bc5 5. O-O O-O 6. Nxe5 {Fork trick: makan pawn.} Nxe5 7. d4 {Garpu: pawn serang bishop c5 dan knight e5.} Bd6 8. f4 {Kejar knight.} Nc6 9. e5 {Pawn serang bishop d6 dan knight f6 serentak.} Be7 10. d5 {Kejar knight c6. Dua knight dia kena serang.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Lawan terbaik Hitam: 10...Bc5+ 11.Kh1 Nxd5 12.Nxd5 d6. Kalau 10...Nb4 11.exf6 Bxf6, material sama tapi kau dapat ruang.',
  },
  {
    id: '4k-d6', cat: 'rep-4kn', hero: 'w', name: 'Dia main 4...d6', opening: 'Four Knights, Spanish', win: 'setup',
    idea: 'Lawan ...d6, tekan e5 dengan d4. Tukar knight c6, Qd3, lepas tu b3 dan Bb2.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 d6 {Solid: jaga e5 dengan pawn.} 5. d4 {Tekan e5.} Bd7 6. Bxc6 {Tukar knight yang jaga e5.} Bxc6 7. Qd3 {Jaga e4 dan sedia ambil balik di d4.} exd4 8. Nxd4 Be7 9. b3 {Bishop ke b2 tembak diagonal panjang.} O-O 10. Bb2 {Semua piece dah keluar. Tengah milik kau.}`,
    note: 'Engine bagi Putih kelebihan. Plan: castle, rook ke d1, dan tekan pawn d6.',
  },
  {
    id: '4k-a6', cat: 'rep-4kn', hero: 'w', name: 'Dia tanya bishop: 4...a6', opening: 'Four Knights, Spanish', win: 'setup',
    idea: 'Lawan ...a6, tukar Bxc6 dan makan e5. Lepas garpu ...Qd4, castle. Rook ke e1 pin queen ke raja bila knight e4 lompat.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 a6 {Tanya bishop.} 5. Bxc6 dxc6 6. Nxe5 {Makan pawn e5.} Nxe4 {Dia ambil balik pawn.} 7. Nxe4 Qd4 {Garpu: serang knight e5 dan e4.} 8. O-O {Biar dia ambil.} Qxe5 9. Re1 {Rook jaga knight e4. Bila knight lompat, rook serang queen dan raja di fail e.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Hitam paling baik main 9...Be6. Lepas d4, queen dia kena lari dan kau develop dengan tempo.',
  },
  {
    id: '4k-3bc5', cat: 'rep-4kn', hero: 'w', name: 'Dia main 3...Bc5', opening: 'Three Knights', win: 'setup',
    idea: 'Lawan 3...Bc5, fork trick terus: Nxe5, dan kalau ...Nxe5, d4 garpu. Kau dapat pasangan bishop dan tengah.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Bc5 {Bishop keluar sebelum knight f6.} 4. Nxe5 {Fork trick awal.} Nxe5 5. d4 {Garpu bishop c5 dan knight e5.} Bd6 6. dxe5 Bxe5 7. Bd3 {Kau dapat pasangan bishop dan tengah.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: castle, lepas tu f4 halau bishop e5.',
  },
  {
    id: '4k-3bb4', cat: 'rep-4kn', hero: 'w', name: 'Dia pin dengan 3...Bb4', opening: 'Three Knights', win: 'setup',
    idea: 'Lawan 3...Bb4, lompat Nd5 serang bishop. Ambil pasangan bishop, lepas tu d4 dan e5 halau knight.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Nc3 Bb4 {Pin knight c3.} 4. Nd5 {Lompat ke tengah, serang bishop b4.} Nf6 5. Nxb4 {Ambil bishop. Pasangan bishop milik kau.} Nxb4 6. d4 exd4 7. e5 {Halau knight f6.} Ne4 8. c3 {Serang knight b4 dan pawn d4.} Nc6 9. Nxd4 {Pawn balik. Kau ada ruang dan dua bishop.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: Bd3 atau Qd3 kejar knight e4, lepas tu castle.',
  },
  ],
};
