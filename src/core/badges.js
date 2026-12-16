// Senarai lencana dan syarat. Modul tulen (tiada DOM) supaya boleh diuji dengan Node.
// Setiap lencana diberi sekali je seumur profil dan tak pernah ditarik balik.
// Syarat guna ">=" (bukan "=="): pemulihan streak boleh lompat dari 1 ke 21, dan lencana 7 dan 14 masih mesti diberi.
//
// c = konteks yang reward.js bina dari progress:
//   { sk, lines, linesDone, basicsDone, basicsTotal, pzSolved, endDone, games, botsWon, botLevels, knightMate,
//     friends, weekRank, weekPlayers }
import { activeDays } from './streak.js';

export const CATS = ['Streak', 'Line', 'Puzzle', 'Game', 'Endgame', 'Kawan'];

export const BADGES = [
  { id: 'STREAK_3', cat: 'Streak', name: 'Mula Panas', desc: 'Streak 3 hari', test: (c) => c.sk.cur >= 3 },
  { id: 'STREAK_7', cat: 'Streak', name: 'Seminggu Kuat', desc: 'Streak 7 hari', test: (c) => c.sk.cur >= 7 },
  { id: 'STREAK_14', cat: 'Streak', name: 'Dua Minggu', desc: 'Streak 14 hari', test: (c) => c.sk.cur >= 14 },
  { id: 'STREAK_30', cat: 'Streak', name: 'Sebulan Tak Miss', desc: 'Streak 30 hari', test: (c) => c.sk.cur >= 30 },
  { id: 'STREAK_60', cat: 'Streak', name: 'Pejuang 60', desc: 'Streak 60 hari', test: (c) => c.sk.cur >= 60 },
  { id: 'STREAK_100', cat: 'Streak', name: 'Seratus Hari', desc: 'Streak 100 hari', test: (c) => c.sk.cur >= 100 },
  { id: 'STREAK_365', cat: 'Streak', name: 'Setahun Catur', desc: 'Streak 365 hari', test: (c) => c.sk.cur >= 365 },
  { id: 'ACTIVE_30', cat: 'Streak', name: 'Konsisten', desc: '30 hari aktif (tak perlu berturut)', test: (c) => activeDays(c.sk) >= 30 },

  { id: 'LINE_1', cat: 'Line', name: 'Langkah Pertama', desc: 'Habiskan 1 line opening', test: (c) => c.lines >= 1 },
  { id: 'LINE_10', cat: 'Line', name: 'Rajin Hafal', desc: '10 line opening dah hafal', test: (c) => c.linesDone >= 10 },
  { id: 'LINE_50', cat: 'Line', name: 'Ulat Opening', desc: '50 line opening dah hafal', test: (c) => c.linesDone >= 50 },
  { id: 'BASICS_ALL', cat: 'Line', name: 'Tamat Asas', desc: 'Semua pelajaran asas siap', test: (c) => c.basicsTotal > 0 && c.basicsDone >= c.basicsTotal },

  { id: 'PUZZLE_10', cat: 'Puzzle', name: 'Pemecah Teka-teki', desc: '10 puzzle berbeza betul', test: (c) => c.pzSolved >= 10 },
  { id: 'PUZZLE_100', cat: 'Puzzle', name: 'Mata Helang', desc: '100 puzzle berbeza betul', test: (c) => c.pzSolved >= 100 },
  { id: 'PUZZLE_500', cat: 'Puzzle', name: 'Otak Taktik', desc: '500 puzzle berbeza betul', test: (c) => c.pzSolved >= 500 },
  { id: 'PUZZLE_RUN_10', cat: 'Puzzle', name: 'Tak Silap Langsung', desc: '10 puzzle berturut betul tanpa silap, hari yang sama', test: (c) => !!c.sk.run && c.sk.run.n >= 10 },

  { id: 'GAME_FIRST', cat: 'Game', name: 'Game Pertama', desc: 'Habiskan 1 game lawan bot (16 ply ke atas)', test: (c) => c.games >= 1 },
  { id: 'BOT_WIN_1', cat: 'Game', name: 'Kalahkan Bot', desc: 'Menang 1 game lawan bot', test: (c) => c.botsWon.length >= 1 },
  { id: 'BOT_WIN_ALL', cat: 'Game', name: 'Tumbang Semua', desc: 'Menang lawan setiap bot', test: (c) => c.botLevels.length > 0 && c.botLevels.every((lv) => c.botsWon.includes(lv)) },
  { id: 'MATE_KNIGHT', cat: 'Game', name: 'Kuda Pembunuh', desc: 'Mate bot dengan langkah kuda', test: (c) => !!c.knightMate },

  { id: 'END_1', cat: 'Endgame', name: 'Tamatkan Game', desc: 'Lulus 1 endgame lawan engine', test: (c) => c.endDone >= 1 },
  { id: 'END_10', cat: 'Endgame', name: 'Raja Endgame', desc: 'Lulus 10 endgame berbeza', test: (c) => c.endDone >= 10 },

  { id: 'FRIEND_1', cat: 'Kawan', name: 'Ada Geng', desc: 'Ada 1 kawan dalam ranking', test: (c) => c.friends >= 1 },
  { id: 'WEEK_TOP3', cat: 'Kawan', name: 'Tiga Teratas', desc: 'Habis minggu di tempat 1 hingga 3 dalam geng (3 orang ke atas ada XP)', test: (c) => c.weekPlayers >= 3 && c.weekRank >= 1 && c.weekRank <= 3 },
  { id: 'WEEK_TOP1', cat: 'Kawan', name: 'Juara Geng', desc: 'Habis minggu di tempat 1 dalam geng (3 orang ke atas ada XP)', test: (c) => c.weekPlayers >= 3 && c.weekRank === 1 },
];
export const badgeById = Object.fromEntries(BADGES.map((b) => [b.id, b]));

// Semak semua lencana. got = { id: 'YYYY-MM-DD' } (yang dah dapat). Pulang senarai id baru, dan tanda dalam got.
export function award(got, c, date) {
  const fresh = [];
  for (const b of BADGES) {
    if (got[b.id]) continue;
    let ok = false;
    try { ok = !!b.test(c); } catch (e) { ok = false; }
    if (ok) { got[b.id] = date; fresh.push(b.id); }
  }
  return fresh;
}
