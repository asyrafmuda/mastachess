// Italian Game: repertoire Masta Chess. Semua komen ditulis sendiri dan disemak dengan Stockfish.
export default {
  cat: { id: 'rep-italian', name: 'Repertoire: Italian (Putih)', short: 'Italian Game', hero: 'w', show: 5,
    // Level 1 Kenal, 2 Line utama, 3 Lawan buat lain. Level 4 (plan + puzzle) dan 5 (ujian) dibina dari data ni.
    levels: [["it-kenal"], ["it-canal", "it-friedliver", "it-retreat"], ["it-early-castle", "it-copycat", "it-sac", "it-h6"]],
    plan: ["Knight ke d5 dan bishop ke g5 untuk tekan f6. Kalau lawan rosak struktur kingside dia, serang king dia.", "Plan perlahan: c3, Nbd2, Nf1, Ng3 dan serang kingside dengan Nf5 atau h3 dan g4.", "Jaga petak f2. Bishop c5 lawan tuju ke situ. Jangan bagi dia Ng4 dan Bxf2 percuma."],
    info: {
      moves: "1.e4 e5 2.Nf3 Nc6 3.Bc4",
      style: "Klasik",
      level: 1,
      theory: 2,
      pick: true,
      idea: "Bishop ke c4 aim f7, titik paling lemah Hitam. Plan biasa: c3, d3, castle, lepas tu d4 atau serangan perlahan kat kingside.",
      pros: ["Ajar prinsip opening yang betul: kawal centre, develop, castle", "Ada peluang serang f7 awal, contoh Ng5 bila Hitam main ...Nf6", "GM pun main, jadi boleh guna sampai rating tinggi"],
      cons: ["Hanya jadi kalau Hitam balas 1...e5. Lawan Sicilian, French atau Caro-Kann kena persediaan lain", "Line perlahan dengan d3 boleh jadi game manuver yang panjang"],
      fit: "Pemain yang nak bina asas kukuh dan suka game terbuka.",
    },
  },
  lessons: [
  {
    id: 'it-kenal', cat: 'rep-italian', hero: 'w', name: "Kenal Italian: tuju f7", opening: "Italian Game, Asas", win: 'setup',
    idea: "Italian ialah opening paling klasik: pawn tengah, knight serang e5, bishop tuju f7, castle. Asas yang betul untuk semua game.",
    pgn: `1. e4 {Ambil tengah, buka jalan untuk bishop dan queen.} e5 {Lawan buat benda sama.} 2. Nf3 {Develop sambil serang pawn e5.} Nc6 {Lawan jaga e5 dan develop.} 3. Bc4 {Bishop ke c4, tuju petak f7. Petak f7 cuma dijaga king.} Bc5 {Lawan buat benda sama: bishop tuju f2.} 4. d3 {Jaga e4. Main kukuh, tak tergesa-gesa.} Nf6 {Lawan serang e4.} 5. Nc3 {Develop dan jaga e4 lagi. Knight ni boleh lompat ke d5 nanti.} d6 {Lawan buka jalan untuk bishop c8.} 6. Bg5 {Pin knight f6 ke queen. Lepas ni Nd5 tambah tekanan pada f6.}`,
    note: "Lepas Bg5, plan dalam level seterusnya: Nd5, kadang-kadang Bxf6 untuk rosakkan pawn lawan, dan castle.",
  },
  {
    id: 'it-canal', cat: 'rep-italian', hero: 'w', name: 'Canal: Bg5 dan Nd5', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Pin knight f6 dengan Bg5. Kalau ...h6, tukar dan lompat Nd5 serang queen dan c7.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 {Giuoco Pianissimo. Tenang, jaga e4.} Nf6 5. Nc3 d6 6. Bg5 {Canal Variation. Pin knight f6 ke queen.} h6 {Tanya bishop.} 7. Bxf6 {Tukar. Queen dia terpaksa makan.} Qxf6 8. Nd5 {Serang queen f6, dan ancam Nxc7+ fork king dan rook.} Qd8 {Queen balik jaga c7.} 9. c3 {Tutup petak d4 dan b4. Lepas ni b4 halau bishop c5, atau d4.}`,
    note: 'Posisi seimbang. Knight d5 kau kuat dan susah dihalau. Plan: b4 kejar bishop c5, atau castle dan d4.',
  },
  {
    id: 'it-early-castle', cat: 'rep-italian', hero: 'w', name: 'Dia castle awal: Nxf6+', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Kalau dia castle sebelum buang pin, Nd5 dan Nxf6+ pecahkan pawn king dia. Lepas tu attack.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Nc3 d6 6. Bg5 O-O? {Castle awal. Pin kat f6 sekarang lagi bahaya.} 7. Nd5 {Tambah tekanan pada f6.} Be6 8. Nxf6+ {Makan dengan check.} gxf6 {Terpaksa. Kalau ...Qxf6, Bxf6 makan queen.} 9. Bh6 {Serang rook f8. Bishop duduk depan king dia.} Re8 10. Nh4 {Knight ke f5 nanti, queen ke h5. King dia takde pawn pelindung.}`,
    note: 'Engine bagi kau kelebihan jelas. Bawa queen dan knight ke kingside (Qh5, Nf5). King kau lebih selamat kat queenside (O-O-O) sebab kau nak attack sebelah sana.',
  },
  {
    id: 'it-copycat', cat: 'rep-italian', hero: 'w', name: 'Dia tiru pin (...Bg4)', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Bila dia tiru pin kau dengan ...Bg4, lompat Nd5 dulu. Kalau dia lompat ...Nd4, c3 halau, dan gxf3 serang bishop dia.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Nc3 d6 6. Bg5 Bg4 {Dia tiru: pin knight kau juga.} 7. Nd5 {Tambah tekanan pada f6.} Nd4 {Dia pun lompat, tekan f3.} 8. c3 {Halau knight d4.} Nxf3+ 9. gxf3 {Paksa: queen tak boleh makan sebab bishop g4. Tapi sekarang pawn f3 serang bishop g4, dan f6 masih kena pin.}`,
    note: 'Bishop g4 dia kena lari, dan kau ada tekanan kuat pada f6. G-file separuh terbuka untuk rook kau. Engine bagi kau kelebihan.',
  },
  {
    id: 'it-sac', cat: 'rep-italian', hero: 'w', name: 'Sac knight kat g5', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Kalau dia castle awal dan halau bishop dengan ...h6 dan ...g5, sac knight kat g5. Kingside dia terbuka.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Nc3 O-O {Castle awal.} 6. Bg5 h6 7. Bh4 {Kekalkan pin.} g5 {Halau bishop dengan pawn, tapi king dia jadi terdedah.} 8. Nxg5 {Sac knight. Dapat dua pawn dan buka king dia.} hxg5 9. Bxg5 {Pin knight f6 lagi.} Be7 {Buang pin.} 10. Bh6 {Serang rook f8. Kalau rook tak lari, Bxf8.}`,
    note: 'Engine kata sac ni seimbang, bukan menang terus. Jadi attack mesti laju: Nd5, Qd2 atau Qf3, dan jangan bagi dia masa tutup king.',
  },
  {
    id: 'it-retreat', cat: 'rep-italian', hero: 'w', name: 'Dia undur bishop (...Be7)', opening: 'Italian, Giuoco Pianissimo', win: 'setup',
    idea: 'Bila dia undur bishop untuk buang pin, castle dan main a4 supaya ...b5 tak boleh kacau bishop c4.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 Nf6 5. Nc3 O-O 6. Bg5 Be7 {Undur untuk buang pin. Dia rugi satu tempo.} 7. O-O d6 8. a4 {Halang ...b5 kacau bishop c4, dan ambil ruang queenside.} Bg4 {Pin knight f3.} 9. h3 {Tanya bishop: tukar atau undur.}`,
    note: 'Kalau ...Bxf3, makan balik dengan queen. Dua bishop kau aktif dan posisi selesa.',
  },
  {
    id: 'it-h6', cat: 'rep-italian', hero: 'w', name: 'Lawan ...h6 (move pasif)', opening: 'Italian Game', win: 'setup',
    idea: 'Lawan move pasif macam ...h6, buka centre dengan d4. Development kau jauh ke depan.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 h6 {Move pasif. Dia takut Ng5.} 4. d4 {Hukum dengan buka centre terus.} exd4 5. Nxd4 Nxd4 6. Qxd4 {Queen di tengah dan kuat.} d6 7. Nc3 Nf6 8. Bf4 {Semua piece keluar. Dia baru develop satu piece.}`,
    note: 'Engine bagi kau kelebihan jelas. Plan: O-O-O dan e5 untuk buka line ke king dia.',
  },
  {
    id: 'it-friedliver', cat: 'rep-italian', hero: 'w', name: 'Dia main ...Nf6: Ng5', opening: 'Italian, Two Knights', win: 'setup',
    idea: 'Lawan main ...Nf6 dan bukan ...Bc5. Ng5 terus serang f7 dengan dua piece.',
    pgn: `1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 {Two Knights Defense. Dia serang e4 dan bukan main ...Bc5.} 4. Ng5 {Knight dan bishop sama-sama serang f7. Hanya king yang jaga petak tu.}`,
    note: 'Jawapan terbaik dia 4...d5 (ada juga 4...Bc5, Traxler). Lepas 5.exd5, main line ialah 5...Na5. Kalau dia main 5...Nxd5?, masuk Fried Liver. Semua line ni ada dalam course Fried Liver Attack.',
  },
  ],
};
