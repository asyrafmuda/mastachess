// Nimzo-Indian Defense (Hitam): 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4. Repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-nimzo', name: 'Repertoire: Nimzo-Indian Defense (Hitam)', short: 'Nimzo-Indian', hero: 'b', show: 6,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["ni-kenal"], ["ni-qc2", "ni-a3"], ["ni-f3", "ni-bg5", "ni-nf3"]],
    plan: ["Pin knight c3. Kalau dia main a3, tukar ...Bxc3+ dan pawn dia jadi berganda.", "Kawal petak e4 dengan knight f6, ...d5, atau ...b6 dan ...Bb7.", "Lawan pawn c berganda, tutup posisi dan tekan pawn c4."],
    info: {
      moves: "1.d4 Nf6 2.c4 e6 3.Nc3 Bb4",
      vs: "1.d4",
      style: "Fleksibel",
      level: 3,
      theory: 3,
      pick: false,
      nick: "Nimzo",
      idea: "Pin knight c3 dengan ...Bb4 supaya Putih susah tolak e4. Hitam sedia tukar bishop dengan knight untuk rosakkan pawn Putih.",
      pros: ["Antara pertahanan terbaik lawan 1.d4, dimain juara dunia", "Banyak cara main: ...d5, ...c5 atau ...b6", "Pawn Putih selalu jadi berganda"],
      cons: ["Hanya jadi kalau Putih main 3.Nc3. Lawan 3.Nf3 atau 3.g3, kau perlu setup lain", "Banyak teori, setiap move ke-4 Putih ada plan sendiri"],
      fit: "Pemain yang dah selesa dengan prinsip dan nak opening kuat jangka panjang lawan 1.d4.",
    },
  },
  lessons: [
  {
    id: 'ni-kenal', cat: 'rep-nimzo', hero: 'b', name: 'Kenal Nimzo: lawan 4.e3', opening: 'Nimzo-Indian, Rubinstein', win: 'setup',
    idea: 'Pin knight c3 dengan ...Bb4. Lawan 4.e3, castle, ...d5 dan ...c5. Lepas tukar pawn, ...b6 dan ...Bb7 tekan d5.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 {Nimzo-Indian: pin knight yang kawal e4.} 4. e3 {Rubinstein: tenang dan solid.} O-O 5. Bd3 d5 {Ambil bahagian tengah.} 6. Nf3 c5 {Pukul d4.} 7. O-O dxc4 8. Bxc4 cxd4 9. exd4 b6 {Bishop ke b7 tekan d5. Pawn d4 dia terpencil.}`,
    note: 'Engine kata seimbang. Plan: ...Bb7, ...Nbd7 dan ...Rc8. Kawal petak d5.',
  },
  {
    id: 'ni-qc2', cat: 'rep-nimzo', hero: 'b', name: 'Dia main 4.Qc2', opening: 'Nimzo-Indian, Classical', win: 'setup',
    idea: 'Lawan 4.Qc2 (elak pawn berganda), castle, tukar bila dia main a3, lepas tu ...b6, ...Bb7 dan ...d6.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 {Classical: queen jaga c3 supaya pawn tak berganda.} O-O 5. a3 Bxc3+ 6. Qxc3 {Dia dapat pasangan bishop.} b6 {Bishop ke b7 kawal e4.} 7. Bg5 Bb7 8. e3 d6 9. f3 Nbd7 {Setup siap. Piece kau sedia untuk ...c5 atau ...e5.}`,
    note: 'Engine kata seimbang. Plan: ...h6 tanya bishop, lepas tu ...c5 atau ...e5 untuk buka posisi untuk knight kau.',
  },
  {
    id: 'ni-a3', cat: 'rep-nimzo', hero: 'b', name: 'Dia main 4.a3: Sämisch', opening: 'Nimzo-Indian, Sämisch', win: 'setup',
    idea: 'Lawan 4.a3, tukar terus. Lawan f3, halang e4 dengan ...d5, lepas tu ...Bf5 dan ...Nbd7.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. a3 {Sämisch: paksa tukar terus.} Bxc3+ 5. bxc3 {Pawn c dia berganda.} O-O 6. f3 {Sedia e4.} d5 {Halang e4.} 7. cxd5 exd5 8. e3 Bf5 {Bishop keluar ke diagonal yang baik.} 9. Ne2 Nbd7`,
    note: 'Engine kata seimbang. Plan: ...c5 dan ...Re8, tekan pawn c3.',
  },
  {
    id: 'ni-f3', cat: 'rep-nimzo', hero: 'b', name: 'Dia main 4.f3', opening: 'Nimzo-Indian, Kmoch', win: 'setup',
    idea: 'Lawan 4.f3 (nak e4), halang dengan ...d5. Lepas a3, tukar dan pukul dengan ...c5. Bishop c8 ke a6 untuk tukar bishop d3.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. f3 {Nak tolak e4.} d5 {Halang e4.} 5. a3 Bxc3+ 6. bxc3 c5 {Pukul d4.} 7. cxd5 exd5 8. e3 O-O 9. Bd3 b6 {Bishop ke a6 untuk tukar bishop d3.}`,
    note: 'Engine kata seimbang. Plan: ...Ba6, ...Nc6 dan ...Re8.',
  },
  {
    id: 'ni-bg5', cat: 'rep-nimzo', hero: 'b', name: 'Dia main 4.Bg5', opening: 'Nimzo-Indian, Leningrad', win: 'setup',
    idea: 'Lawan 4.Bg5, tanya dengan ...h6, pukul dengan ...c5. Kalau dia tolak d5, tukar pawn e dan bawa knight ke e5.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Bg5 {Leningrad: pin knight f6.} h6 5. Bh4 c5 6. d5 d6 7. e3 exd5 8. cxd5 Nbd7 {Knight ke e5. Struktur macam Benoni.}`,
    note: 'Engine bagi Putih sedikit kelebihan. Plan: ...Qa5 pin knight c3, ...Ne5 dan castle.',
  },
  {
    id: 'ni-nf3', cat: 'rep-nimzo', hero: 'b', name: 'Dia main 4.Nf3', opening: 'Nimzo-Indian, Three Knights', win: 'setup',
    idea: 'Lawan 4.Nf3, castle dulu. Kalau dia Bg5, pukul dengan ...c5, tukar pawn, ...h6 dan ...d5.',
    pgn: `1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Nf3 O-O 5. Bg5 c5 6. e3 cxd4 7. exd4 h6 8. Bh4 d5 {Pukul c4. Kalau dia ambil cxd5, pawn d4 jadi terpencil.}`,
    note: 'Engine kata seimbang. Plan: ...Nc6, ...Be7 atau ...dxc4, tekan pawn d4.',
  },
  ],
};
