// Repertoire: satu fail satu opening. Nak tambah opening baru:
//   1. Buat fail baru dalam folder ni (salin bentuk mana-mana fail yang ada).
//   2. Import kat bawah dan masukkan dalam WHITE atau BLACK.
// Kumpulan Putih/Hitam dalam page Opening dibina terus dari senarai ni.
import london from './london.js';
import italian from './italian.js';
import ruy from './ruy.js';
import qg from './qg.js';
import scotch from './scotch.js';
import vienna from './vienna.js';
import caro from './caro.js';
import qgd from './qgd.js';
import sicilian from './sicilian.js';
import french from './french.js';
import kid from './kid.js';
import scandinavian from './scandinavian.js';
// Ditambah Dis 2026 ikut senarai opening popular chess.com.
import english from './english.js';
import kingsgambit from './kingsgambit.js';
import alapin from './alapin.js';
import kia from './kia.js';
import slav from './slav.js';
import pirc from './pirc.js';
import dutch from './dutch.js';
import e5 from './e5.js';
// Kumpulan 1 dari senarai course chess.com (Dis 2026).
import fourknights from './fourknights.js';
import opensicilian from './opensicilian.js';
import vscaro from './vscaro.js';
import vsfrench from './vsfrench.js';
import vsscandi from './vsscandi.js';
import petrov from './petrov.js';
import qga from './qga.js';
import nimzo from './nimzo.js';
// Kumpulan 2.
import twoknights from './twoknights.js';
import bishops from './bishops.js';
import reti from './reti.js';
import vspetrov from './vspetrov.js';
import vsalekhine from './vsalekhine.js';
import vsphilidor from './vsphilidor.js';
import vspirc from './vspirc.js';
import alekhine from './alekhine.js';
// Kumpulan 3.
import vsenglund from './vsenglund.js';
import vsnimzo from './vsnimzo.js';
import vskid from './vskid.js';
import philidor from './philidor.js';
import steinitz from './steinitz.js';
import antinimzo from './antinimzo.js';
import vsenglish from './vsenglish.js';
import e4sidelines from './e4sidelines.js';
import d4sidelines from './d4sidelines.js';

export const WHITE = [london, italian, ruy, qg, scotch, vienna, english, kingsgambit, kia, fourknights, twoknights, bishops, reti,
  alapin, opensicilian, vscaro, vsfrench, vsscandi, vspetrov, vsphilidor, vsalekhine, vspirc, vsenglund, vsnimzo, vskid];
export const BLACK = [caro, qgd, sicilian, french, kid, scandinavian, e5, slav, pirc, dutch, petrov, alekhine, philidor, qga, nimzo,
  vsenglish, steinitz, e4sidelines, antinimzo, d4sidelines];
// Bahagian dalam page Opening. Opening masuk bahagian pertama yang padan dengan info dia.
export const SECTIONS = {
  putih: [
    { h: 'Opening kau', sub: 'Langkah pertama kau sebagai Putih. Pilih satu dan main banyak game dengan dia.', has: (i) => !i.vs },
    { h: 'Jawapan lawan pertahanan Hitam', sub: 'Kau dah buka, dan Hitam pilih pertahanan tertentu. Ni cara kau jawab setiap satu.', has: (i) => !!i.vs },
  ],
  hitam: [
    { h: 'Lawan 1.e4', sub: 'Pilih satu.', has: (i) => i.vs === '1.e4' && !i.extra },
    { h: 'Lawan 1.d4', sub: 'Pilih satu.', has: (i) => i.vs === '1.d4' && !i.extra },
    { h: 'Lawan 1.c4 dan 1.Nf3', sub: 'Bila Putih tak buka dengan pawn e atau d.', has: (i) => !i.extra },
    { h: 'Tambahan untuk repertoire kau', sub: 'Bila Putih elak line utama kau. Contoh: Steinitz untuk pemain 1...e5 lawan Ruy Lopez, Anti-Nimzo untuk pemain Nimzo-Indian.', has: (i) => !!i.extra },
  ],
};
export const REP_CATS = [...WHITE, ...BLACK].map((o) => o.cat);
export const REP_LESSONS = [...WHITE, ...BLACK].flatMap((o) => o.lessons);

// Cadangan "Mana satu nak pilih?" di atas page Opening Putih dan Hitam.
// Info setiap opening (gaya, susah, hafal, kelebihan, kelemahan) ada dalam `cat.info` fail masing-masing.
export const PICKS = {
  putih: {
    lead: 'Kau cuma perlu satu opening Putih. Pilih satu, main banyak game dengan dia, baru tukar kalau perlu.',
    rows: [
      { when: 'Baru mula, tak suka hafal', cats: ['rep-london', 'rep-kia'], best: true },
      { when: 'Nak belajar asas chess yang betul', cats: ['rep-italian', 'rep-4kn'], best: true },
      { when: 'Suka serang dari awal', cats: ['rep-vienna', 'rep-scotch', 'rep-kg', 'rep-2kn'] },
      { when: 'Main 1.e4 dan lawan selalu main Sicilian', cats: ['rep-alapin', 'rep-osic'] },
      { when: 'Suka main posisi, plan jangka panjang', cats: ['rep-eng', 'rep-reti', 'rep-qg'] },
      { when: 'Dah 1400 ke atas, nak opening jangka panjang', cats: ['rep-ruy', 'rep-qg'] },
    ],
    note: "London dan Queen's Gambit mula dengan 1.d4. English mula dengan 1.c4, King's Indian Attack dengan 1.Nf3. Italian, Ruy Lopez, Scotch, Vienna, Four Knights dan King's Gambit mula dengan 1.e4, dan hanya jadi kalau Hitam balas 1...e5. Kalau Hitam balas cara lain, tengok bahagian 'Jawapan lawan pertahanan Hitam': Alapin atau Open Sicilian lawan 1...c5, Advance lawan Caro-Kann dan French, 3.Nc3 lawan Scandinavian, 150 Attack lawan Pirc, dan lain-lain.",
  },
  hitam: {
    lead: 'Kau perlu dua opening Hitam: satu lawan 1.e4, satu lawan 1.d4. Ni pasangan yang sesuai:',
    pair: true,
    rows: [
      { when: 'Solid, kurang risiko', cats: ['rep-caro', 'rep-qgd'], best: true },
      { when: 'Satu idea untuk dua-dua: ...c6 dan ...d5', cats: ['rep-caro', 'rep-slav'] },
      { when: 'Klasik, belajar chess yang betul', cats: ['rep-e5', 'rep-qgd'] },
      { when: 'Paling senang nak mula', cats: ['rep-scan', 'rep-qgd'] },
      { when: 'Bertahan dulu, serang balik', cats: ['rep-fr', 'rep-qgd'] },
      { when: 'Setup sama lawan semua: ...g6 dan ...Bg7', cats: ['rep-pirc', 'rep-kid'] },
      { when: 'Agresif, main untuk menang', cats: ['rep-sic', 'rep-kid'] },
      { when: 'Struktur ...e6 dan ...d5, serang kingside', cats: ['rep-fr', 'rep-dutch'] },
      { when: 'Paling solid, simetri', cats: ['rep-pet', 'rep-qgd'] },
      { when: 'Suka posisi terbuka', cats: ['rep-e5', 'rep-qga'] },
      { when: 'Kejutan, lawan tak biasa', cats: ['rep-ale', 'rep-dutch'] },
      { when: 'Setup ringkas, kurang hafal', cats: ['rep-phil', 'rep-qgd'] },
    ],
    note: 'Nimzo-Indian hanya jadi kalau Putih main 3.Nc3. Kalau dia main 3.Nf3 atau 3.g3, guna Anti-Nimzo. Lawan 1.c4 atau 1.Nf3, tengok course Lawan English dan Réti.',
  },
};
