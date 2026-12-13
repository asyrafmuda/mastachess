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

export const WHITE = [london, italian, ruy, qg, scotch, vienna, english, kingsgambit, alapin, kia];
export const BLACK = [caro, qgd, sicilian, french, kid, scandinavian, e5, slav, pirc, dutch];
export const REP_CATS = [...WHITE, ...BLACK].map((o) => o.cat);
export const REP_LESSONS = [...WHITE, ...BLACK].flatMap((o) => o.lessons);

// Cadangan "Mana satu nak pilih?" di atas page Opening Putih dan Hitam.
// Info setiap opening (gaya, susah, hafal, kelebihan, kelemahan) ada dalam `cat.info` fail masing-masing.
export const PICKS = {
  putih: {
    lead: 'Kau cuma perlu satu opening Putih. Pilih satu, main banyak game dengan dia, baru tukar kalau perlu.',
    rows: [
      { when: 'Baru mula, tak suka hafal', cats: ['rep-london', 'rep-kia'], best: true },
      { when: 'Nak belajar asas chess yang betul', cats: ['rep-italian'], best: true },
      { when: 'Suka serang dari awal', cats: ['rep-vienna', 'rep-scotch', 'rep-kg'] },
      { when: 'Main 1.e4 dan lawan selalu main Sicilian', cats: ['rep-alapin'] },
      { when: 'Suka main posisi, plan jangka panjang', cats: ['rep-eng', 'rep-qg'] },
      { when: 'Dah 1400 ke atas, nak opening jangka panjang', cats: ['rep-ruy', 'rep-qg'] },
    ],
    note: "London dan Queen's Gambit mula dengan 1.d4. English mula dengan 1.c4, King's Indian Attack dengan 1.Nf3. Italian, Ruy Lopez, Scotch, Vienna dan King's Gambit mula dengan 1.e4, dan hanya jadi kalau Hitam balas 1...e5. Kalau Hitam balas 1...c5, guna Alapin.",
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
    ],
    note: 'Kalau Putih main lain (1.c4 atau 1.Nf3), guna setup QGD: ...e6, ...d5, ...Nf6.',
  },
};
