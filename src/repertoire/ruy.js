// Ruy Lopez: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-ruy', name: 'Repertoire: Ruy Lopez (Putih)', short: 'Ruy Lopez', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["rl-kenal"], ["rl-exch", "rl-berlin"], ["rl-defend", "rl-trap", "rl-bxc6", "rl-steinitz", "rl-classical"]],
    plan: ["Lepas Bxc6, pawn kingside kau 4 lawan 3. Dalam endgame, pawn tambahan tu jadi passed pawn.", "Tukar queen dan piece. Makin sikit piece, makin kuat kelebihan struktur kau.", "Jaga dua bishop lawan. Jangan buka posisi bila bishop dia aktif. Main Nf3, Nbd2, Nc4 dan Re1."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.Bb5",
      style: "Strategik",
      level: 3,
      theory: 2,
      pick: false,
      idea: "Bishop b5 tekan knight c6 yang jaga e5. App ni guna Exchange Variation: Bxc6 terus, rosakkan pawn Hitam, lepas tu main untuk endgame dengan majoriti pawn kingside.",
      pros: ["Antara opening paling kuat untuk Putih, juara dunia pun main", "Exchange Variation kurang teori dan plan dia jelas", "Struktur pawn Putih lebih baik untuk endgame"],
      cons: ["Main line penuh (tanpa Bxc6) antara paling banyak teori dalam chess", "Hitam dapat dua bishop, kau kena pandai main posisi perlahan", "Hanya jadi kalau Hitam balas 1...e5"],
      fit: "Pemain 1400 ke atas yang suka game strategik dan endgame.",
    },
  },
  lessons: [
  {
    id: 'rl-kenal', cat: 'rep-ruy', hero: 'w', name: "Kenal Ruy Lopez: tukar penjaga", opening: "Ruy Lopez, Asas", win: 'setup',
    idea: "Ruy Lopez serang knight c6, penjaga pawn e5. Dalam Exchange Variation kau tukar terus dan main untuk endgame yang lebih baik.",
    pgn: `1. e4 e5 2. Nf3 {Serang e5.} Nc6 {Lawan jaga e5 dengan knight.} 3. Bb5 {Ruy Lopez: serang knight c6, penjaga pawn e5.} a6 {Lawan tanya bishop.} 4. Bxc6 {Exchange Variation: tukar terus. Struktur pawn lawan rosak.} dxc6 {Lawan makan ke arah tengah supaya bishop c8 dan queen dia terbuka.} 5. O-O {Castle dulu. Jangan makan e5 sekarang: lepas ...Qd4 lawan dapat pawn tu balik.} f6 {Lawan jaga e5 dengan pawn.} 6. d4 {Buka tengah. Plan kau: tukar pawn dan piece, masuk endgame di mana pawn kingside kau 4 lawan 3.}`,
    note: "Lawan ada dua bishop, kau ada struktur pawn yang lebih baik. Tukar piece, terutama queen, dan endgame jadi milik kau.",
  },
  {
    id: 'rl-exch', cat: 'rep-ruy', hero: 'w', name: 'Exchange Variation', opening: 'Ruy Lopez, Exchange', win: 'setup',
    idea: 'Tukar bishop dengan knight c6 untuk rosakkan pawn dia. Endgame biasanya sedap untuk kau.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 {Serang knight yang jaga e5.} a6 4. Bxc6 {Exchange Variation: tukar terus.} dxc6 {Pawn c dia berganda.} 5. O-O {Kenapa tak Nxe5 terus? Sebab ...Qd4 atau ...Qe7 dapat balik pawn. Castle dulu.} Bg4 {Pin knight f3 ke queen.} 6. h3 Bxf3 7. Qxf3 Nf6 8. d3 {Jaga e4. Lepas ni Nd2 ke c4, dan Be3.}`,
    note: 'Bila tukar queen, majoriti pawn kingside kau (4 lawan 3) boleh buat passed pawn. Pawn berganda dia susah nak buat benda yang sama.',
  },
  {
    id: 'rl-defend', cat: 'rep-ruy', hero: 'w', name: 'Dia jaga e5 dengan ...Bd6', opening: 'Ruy Lopez, Exchange', win: 'setup',
    idea: 'Kalau dia jaga e5 dengan ...Bd6, pecahkan centre dengan d4. Queen masuk tengah dengan ancaman Qxg7.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. O-O Bd6 {Jaga e5 dengan bishop.} 6. d4 {Buka centre terus.} exd4 7. Qxd4 {Queen makan balik di tengah. Threat: Qxg7, sebab bishop f8 dah keluar.}`,
    note: 'Dia mesti jaga g7, biasanya dengan ...f6. Kalau dia lupa, Qxg7 dan rook h8 pun tergantung. Lepas tu develop: Nc3, Be3, Rd1.',
  },
  {
    id: 'rl-trap', cat: 'rep-ruy', hero: 'w', name: 'Trap: Re1 dan Nxc6+', opening: 'Ruy Lopez, Exchange', win: 'queen',
    idea: 'Lepas Bxc6 dxc6, pawn e5 dia takde penjaga. Kalau dia tiru dengan ...Nxe4, Re1 dan discovered check atas e-file menang queen.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. O-O Nf6? {Serang e4, tapi lupa e5 dah takde penjaga.} 6. Nxe5 {Makan pawn free.} Nxe4? {Tiru, makan e4 balik.} 7. Re1 {Serang knight e4 atas e-file. Kau dah jauh depan.} Nf6?? {Knight undur, dan e-file kosong dari rook kau sampai king dia.} 8. Nxc6+ {Discovered check dari rook e1, dan knight serang queen d8. Apa pun dia block, queen dia jatuh.}`,
    note: 'Kalau dia main move lain lepas 7.Re1 (contoh ...Bf5 atau ...Qd4), kau tetap jauh depan. Pengajaran: lepas Bxc6 dxc6, setiap kali e5 takde penjaga, tanya: Nxe5 boleh tak?',
  },
  {
    id: 'rl-bxc6', cat: 'rep-ruy', hero: 'w', name: 'Dia makan ke tengah (...bxc6)', opening: 'Ruy Lopez, Exchange', win: 'setup',
    idea: 'Kalau dia makan ...bxc6, buka centre dengan d4. Elak tukar queen; pawn dia yang lemah jadi sasaran.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 bxc6 {Makan ke arah tengah.} 5. d4 {Buka centre. Pawn e5 dia takde penjaga.} exd4 6. Qxd4 {Queen di tengah.} Qf6 {Dia offer tukar queen.} 7. Qd3 {Elak tukar. Kau lebih development dan pawn dia lemah.}`,
    note: 'Pawn a6 dia terpencil dan pawn c berganda. Plan: castle, Nc3, Be3. Sasarkan pawn lemah tu dalam endgame.',
  },
  {
    id: 'rl-berlin', cat: 'rep-ruy', hero: 'w', name: 'Lawan Berlin (...Nf6)', opening: 'Ruy Lopez, Berlin', win: 'setup',
    idea: 'Lawan Berlin, main d3 dan tukar Bxc6. Castle dulu sebelum fikir makan e5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 {Berlin Defense. Serang e4.} 4. d3 {Cara paling simple: jaga e4 dan elak teori Berlin yang berat.} Bc5 {Bishop aktif.} 5. Bxc6 dxc6 {Pawn c dia berganda, tapi bishop c8 dia dapat jalan.} 6. O-O {Castle. Jangan Nxe5: ...Qd4 serang knight dan f2 sekali, dan kau rugi piece.} Qe7 {Jaga e5.} 7. Nbd2 {Knight ke c4 nanti, tekan e5.}`,
    note: 'Plan: Nc4, c3, h3, Re1. Struktur pawn kau lebih baik untuk endgame.',
  },
  {
    id: 'rl-steinitz', cat: 'rep-ruy', hero: 'w', name: 'Lawan Steinitz (...d6)', opening: 'Ruy Lopez, Steinitz', win: 'setup',
    idea: 'Lawan ...d6 awal, pecahkan centre dengan d4. Kau dapat ruang lebih.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 d6 {Steinitz. Jaga e5 dengan pawn. Solid tapi pasif.} 4. d4 {Terus pukul centre.} exd4 5. Nxd4 Bd7 {Buang pin dari knight c6.} 6. Nc3 Nf6 7. O-O {Semua piece aktif, kau ada lebih ruang.}`,
    note: 'Lepas castle: Re1, lepas tu Bf1 atau tukar Nxc6. Posisi dia sempit, jangan bagi dia ruang.',
  },
  {
    id: 'rl-classical', cat: 'rep-ruy', hero: 'w', name: 'Lawan Classical (...Bc5)', opening: 'Ruy Lopez, Classical', win: 'piece',
    idea: 'Lawan ...Bc5: castle, c3 dan d4 dengan tempo. Bila dia main ...d6, knight c6 kena pin. Tolak d5.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bb5 Bc5 {Classical. Bishop aktif ke c5.} 4. O-O d6 {Pawn d7 dah gerak, jadi knight c6 sekarang kena pin ke king.} 5. c3 {Sedia d4.} Nf6 6. d4 {Serang e5 dan halau bishop.} Bb6 7. d5 {Pawn serang knight c6 yang kena pin. Knight tak boleh lari.}`,
    note: 'Kalau dia main ...a6, undur Ba4. Pin kekal dan knight c6 tetap jatuh. Kalau ...Bd7, terus dxc6. Kau menang piece untuk satu pawn.',
  },
  ],
};
