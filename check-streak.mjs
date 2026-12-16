// Ujian streak, freeze, pemulihan, XP dan lencana (kes ujian wajib dalam spec).
//   node check-streak.mjs
import { fresh, record, view, settle, mytDate, weekStart, addDays, migrate, cloudSummary, CONFIG } from './src/core/streak.js';
import { BADGES, award } from './src/core/badges.js';

let bad = 0, n = 0;
const eq = (name, got, want) => {
  n++;
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { bad++; console.log(`GAGAL ${name}\n  dapat ${g}\n  patut ${w}`); }
};
// Masa waktu Malaysia → ms
const at = (d, hm = '12:00', s = '00') => Date.parse(`${d}T${hm}:${s}+08:00`);
const MON = '2026-12-14', TUE = '2026-12-15', WED = '2026-12-16', THU = '2026-12-17', SUN = '2026-12-20';
const drill = (sk, d, hm, first = true) => record(sk, { kind: 'drill', first }, at(d, hm));
// Bina streak n hari berturut yang habis pada hari `end` (semua dengan 1 drill sehari).
function chain(n, end, frz) {
  const sk = fresh();
  for (let i = n - 1; i >= 0; i--) drill(sk, addDays(end, -i), '10:00', false);
  if (frz !== undefined) sk.frz = frz;
  return sk;
}

// ── Tarikh dan zon masa ──
eq('mytDate 23:59 Isnin', mytDate(at(MON, '23:59', '59')), MON);
eq('mytDate 00:00 Selasa', mytDate(at(TUE, '00:00')), TUE);
eq('mytDate dari UTC 16:00 = 00:00 MYT esok', mytDate(Date.parse('2026-12-14T16:00:00Z')), TUE);
eq('weekStart Ahad', weekStart(SUN), MON);
eq('weekStart Isnin', weekStart(MON), MON);
eq('addDays lintas bulan', addDays('2026-12-31', 1), '2027-01-01');
eq('addDays tahun lompat', addDays('2028-02-28', 1), '2028-02-29');

// Kes 1: aktiviti mula 23:59 Isnin, siap 00:01 Selasa → Selasa (masa siap yang dikira)
{ const sk = chain(4, '2026-12-13', 0); const r = record(sk, { kind: 'drill', first: false }, at(TUE, '00:01'));
  eq('kes1 tarikh', r.date, TUE); eq('kes1 Isnin tak aktif', sk.days[MON], undefined); eq('kes1 putus Isnin', sk.broken, MON); eq('kes1 streak', sk.cur, 1); }
// Kes 1b: sama, tapi ada freeze → Isnin frozen, streak 5
{ const sk = chain(4, '2026-12-13', 1); record(sk, { kind: 'drill' }, at(TUE, '00:01'));
  eq('kes1b Isnin frozen', sk.days[MON], 'f'); eq('kes1b streak', sk.cur, 5); eq('kes1b freeze', sk.frz, 0); }

// Kes 2: streak 6, freeze 0, aktif semalam → 7, freeze 1, lencana STREAK_7
{ const sk = chain(6, MON, 0); const got = {}; award(got, ctx(sk), MON);
  const r = drill(sk, TUE); const nw = award(got, ctx(sk), TUE);
  eq('kes2 streak', sk.cur, 7); eq('kes2 freeze', sk.frz, 1); eq('kes2 freeze baru', r.freeze, 1); eq('kes2 lencana', nw.includes('STREAK_7'), true); eq('kes2 STREAK_3 tak berulang', nw.includes('STREAK_3'), false); }

// Kes 3: streak 7, freeze 1, Isnin tak main, main Selasa → Isnin frozen, freeze 0, streak 8
{ const sk = chain(7, '2026-12-13', 1); drill(sk, TUE);
  eq('kes3 Isnin', sk.days[MON], 'f'); eq('kes3 freeze', sk.frz, 0); eq('kes3 streak', sk.cur, 8); }

// Kes 4 dan 5: streak 10, freeze 1, Isnin dan Selasa tak main, main Rabu → Isnin frozen, Selasa putus, streak 1,
// tawaran pemulihan. Unit kedua Rabu → Selasa repaired, streak 11, freeze 0.
{ const sk = chain(10, '2026-12-13', 1);
  const v0 = view(sk, at(WED, '08:00'));
  eq('kes4 sebelum main: streak 0', v0.cur, 0); eq('kes4 tawaran', v0.repair && v0.repair.before, 10);
  drill(sk, WED, '09:00');
  eq('kes4 Isnin', sk.days[MON], 'f'); eq('kes4 putus', sk.broken, TUE); eq('kes4 streak', sk.cur, 1);
  const r = drill(sk, WED, '10:00');
  eq('kes5 pulih', r.repaired, true); eq('kes5 Selasa', sk.days[TUE], 'r'); eq('kes5 streak', sk.cur, 11); eq('kes5 freeze', sk.frz, 0); eq('kes5 rep', sk.rep, WED);
  eq('kes5 best', sk.best, 11); }

// Kes 6: pemulihan 10 hari lepas, putus semalam → tiada pemulihan
{ const sk = chain(5, '2026-12-13', 0); sk.rep = addDays(TUE, -10);
  drill(sk, TUE, '09:00'); drill(sk, TUE, '10:00');
  eq('kes6 streak', sk.cur, 1); eq('kes6 Isnin', sk.days[MON], undefined); }
// Kes 6b: tepat 30 hari → boleh
{ const sk = chain(5, '2026-12-13', 0); sk.rep = addDays(TUE, -30);
  drill(sk, TUE, '09:00'); drill(sk, TUE, '10:00'); eq('kes6b 30 hari boleh', sk.cur, 6); }
// Kes 6c: 29 hari → tak boleh
{ const sk = chain(5, '2026-12-13', 0); sk.rep = addDays(TUE, -29);
  drill(sk, TUE, '09:00'); drill(sk, TUE, '10:00'); eq('kes6c 29 hari tak boleh', sk.cur, 1); }
// Kes 6d: putus 2 hari berturut tanpa freeze → tiada pemulihan
{ const sk = chain(5, '2026-12-13', 0); drill(sk, WED, '09:00'); drill(sk, WED, '10:00');
  eq('kes6d streak', sk.cur, 1); eq('kes6d putus Isnin', sk.broken, MON); }
// Kes 6e: pemulihan cuma pada M + 1. Main Khamis selepas putus Selasa → tiada
{ const sk = chain(5, MON, 0); drill(sk, THU, '09:00'); drill(sk, THU, '10:00'); eq('kes6e', sk.cur, 1); }

// Kes 7: streak 20, freeze 0, putus Isnin, 2 unit Selasa → 21, freeze naik 1
{ const sk = chain(20, '2026-12-13', 0); drill(sk, TUE, '09:00'); const r = drill(sk, TUE, '10:00');
  eq('kes7 streak', sk.cur, 21); eq('kes7 freeze', sk.frz, 1); eq('kes7 freeze baru', r.freeze, 1); }
// Kes 7b: pemulihan lompat ke 21 → lencana STREAK_7 dan STREAK_14 tetap diberi
{ const sk = chain(20, '2026-12-13', 0); const got = {};
  drill(sk, TUE, '09:00'); award(got, ctx(sk), TUE); drill(sk, TUE, '10:00');
  const nw = award(got, ctx(sk), TUE); eq('kes7b', ['STREAK_7', 'STREAK_14'].every((x) => nw.includes(x)), true); }

// Kes 8: streak 13, freeze 2 → 14, freeze kekal 2
{ const sk = chain(13, MON, 2); const r = drill(sk, TUE); eq('kes8 streak', sk.cur, 14); eq('kes8 freeze', sk.frz, 2); eq('kes8 baru', r.freeze, 0); }

// Kes 10: dua aktiviti hari sama → streak naik sekali je, bonus misi sekali je
{ const sk = chain(5, MON); const a = drill(sk, TUE, '09:00'), b = drill(sk, TUE, '09:00');
  eq('kes10 streak', sk.cur, 6); eq('kes10 xp pertama (20 + bonus misi 10)', a.xp, 30); eq('kes10 xp kedua', b.xp, 20); }

// Kes 11: cuti Isnin hingga Rabu, freeze 1, main Khamis → 3 hari paused, freeze kekal, streak 9
{ const sk = chain(8, '2026-12-13', 1); sk.pause.push([MON, WED]); drill(sk, THU);
  eq('kes11', [sk.days[MON], sk.days[TUE], sk.days[WED], sk.frz, sk.cur], ['p', 'p', 'p', 1, 9]); }
// Kes 12: main pada hari cuti → aktif, streak naik
{ const sk = chain(8, '2026-12-13'); sk.pause.push([MON, MON]); drill(sk, MON); eq('kes12', [sk.days[MON], sk.cur], ['a', 9]); }

// Kes 13: settle semasa bacaan sama dengan settle semasa main
{ const a = chain(5, '2026-12-12', 1), b = chain(5, '2026-12-12', 1);
  view(a, at(TUE, '08:00')); drill(a, TUE); drill(b, TUE);
  eq('kes13', JSON.stringify([a.cur, a.frz, a.days, a.broken]), JSON.stringify([b.cur, b.frz, b.days, b.broken])); }
// view dipanggil banyak kali tak ubah apa-apa lagi
{ const sk = chain(5, '2026-12-12', 2); view(sk, at(TUE)); const s1 = JSON.stringify(sk); view(sk, at(TUE, '13:00')); view(sk, at(TUE, '20:00'));
  eq('view idempotent', JSON.stringify(sk), s1); }

// Kes 14: akaun baru → streak 0, freeze 1
{ const sk = fresh(); const v = view(sk, at(TUE)); eq('kes14', [v.cur, v.frz, v.done], [0, 1, false]); }

// Kes 15: 2 puzzle Isnin + 1 puzzle Selasa → tiada unit
{ const sk = fresh(); const pz = (d) => record(sk, { kind: 'puz', fresh: true, clean: true }, at(d));
  pz(MON); pz(MON); pz(TUE); eq('kes15', [sk.d[MON].u, sk.d[TUE].u, sk.cur], [0, 0, 0]);
  pz(TUE); const r = pz(TUE); eq('kes15 3 puzzle = 1 unit', [r.units, sk.cur], [1, 1]); }

// Kes 16: puzzle pernah betul → 0 XP, 0 unit; puzzle baru tapi silap → 2 XP, 0 unit
{ const sk = fresh(); const r = record(sk, { kind: 'puz', fresh: false, clean: true }, at(MON));
  eq('kes16 ulang', [r.xp, r.units], [0, 0]);
  const r2 = record(sk, { kind: 'puz', fresh: true, clean: false }, at(MON)); eq('kes16 silap', [r2.xp, r2.units], [2, 0]);
  const r3 = record(sk, { kind: 'puz', fresh: true, clean: false, seen: true }, at(MON)); eq('kes16 silap lagi puzzle sama', r3.xp, 0); }

// Kes 18: had XP harian 300
{ const sk = fresh(); for (let i = 0; i < 15; i++) drill(sk, MON, '10:00', true);
  eq('kes18 had', sk.d[MON].xp, 300); const r = drill(sk, MON, '11:00', true); eq('kes18 lebih', r.xp, 0); eq('kes18 minggu', sk.wk.xp, 300); }

// Kes 20: XP Ahad 23:59:58 dan Isnin 00:00:02 masuk minggu berbeza
{ const sk = fresh(); record(sk, { kind: 'game', win: true }, at(SUN, '23:59', '58'));
  eq('kes20 Ahad', [sk.wk.w, sk.wk.xp], [MON, 25]);
  record(sk, { kind: 'puz', fresh: true, clean: true }, at('2026-12-21', '00:00', '02'));
  eq('kes20 Isnin baru', [sk.wk.w, sk.wk.xp, sk.pw.w, sk.pw.xp], ['2026-12-21', 6, MON, 25]); }
// Minggu lepas tak main langsung → pw = 0 untuk minggu sebelum
{ const sk = fresh(); drill(sk, MON); drill(sk, '2026-12-30');
  eq('minggu langkau', [sk.pw.w, sk.pw.xp], ['2026-12-21', 0]); }

// Kes 24: masa phone tak guna; masa ms diterjemah ke Malaysia. 01:00 MYT = 17:00 UTC hari sebelum.
{ const sk = fresh(); const r = record(sk, { kind: 'drill' }, Date.parse('2026-12-14T17:00:00Z')); eq('kes24', r.date, TUE); }

// Kes 25: lencana tak diberi semula selepas streak putus dan naik semula
{ const sk = chain(3, MON); const got = {}; award(got, ctx(sk), MON);
  const sk2 = chain(3, '2026-12-20'); const nw = award(got, ctx(sk2), '2026-12-20'); eq('kes25', nw.includes('STREAK_3'), false); }

// Kes 26: tempat 1 tapi cuma 2 orang ber-XP → tiada lencana ranking
{ const got = {}; const nw = award(got, { ...ctx(fresh()), weekRank: 1, weekPlayers: 2 }, MON); eq('kes26', nw.filter((x) => x.startsWith('WEEK')), []);
  const nw2 = award(got, { ...ctx(fresh()), weekRank: 1, weekPlayers: 3 }, MON); eq('kes26b', nw2.sort(), ['WEEK_TOP1', 'WEEK_TOP3']); }

// Jam diundur: hari sebelum hari terakhir → streak tak berubah
{ const sk = chain(5, WED); drill(sk, MON); eq('jam undur', sk.cur, 5); }

// Freeze dipakai dua hari berturut bila ada 2
{ const sk = chain(14, '2026-12-12', 2); drill(sk, TUE); eq('2 freeze', [sk.days['2026-12-13'], sk.days[MON], sk.frz, sk.cur], ['f', 'f', 0, 15]); }
// Tiga hari terlepas dengan 2 freeze → putus hari ketiga, pemulihan esoknya mungkin
{ const sk = chain(14, '2026-12-12', 2); drill(sk, WED, '09:00'); eq('3 hari', [sk.broken, sk.cur, sk.before], [TUE, 1, 14]);
  drill(sk, WED, '10:00'); eq('3 hari pulih', sk.cur, 15); }

// Game: 10 XP + 5 menang + misi 10
{ const sk = fresh(); const r = record(sk, { kind: 'game', win: true }, at(MON)); eq('game xp', [r.xp, sk.g, sk.cur], [25, 1, 1]); }
// Puzzle berturut: silap reset; hari baru reset
{ const sk = fresh(); for (let i = 0; i < 9; i++) record(sk, { kind: 'puz', fresh: true, clean: true }, at(MON));
  record(sk, { kind: 'puz', fresh: true, clean: false }, at(MON)); eq('run reset', sk.run.n, 0);
  for (let i = 0; i < 5; i++) record(sk, { kind: 'puz', fresh: false, clean: true }, at(MON)); eq('run', sk.run.n, 5);
  record(sk, { kind: 'puz', fresh: false, clean: true }, at(TUE)); eq('run hari baru', sk.run.n, 1); }

// Kiraan harian dipangkas selepas 14 hari
{ const sk = fresh(); drill(sk, '2026-11-01'); drill(sk, MON); eq('pangkas', Object.keys(sk.d), [MON]); eq('days kekal', sk.days['2026-11-01'], 'a'); }

// Migrasi: streak lama disambung
{ const old = { '2026-12-12': { puz: 1 }, '2026-12-13': { drill: 1 }, [MON]: { game: 1 }, '2026-12-01': { end: 1 }, '2026-12-05': { puz: 0, drill: 0, game: 0, end: 0 } };
  const sk = migrate(old, at(TUE));
  eq('migrasi', [sk.cur, sk.best, sk.last, sk.frz, sk.days['2026-12-01'], sk.days['2026-12-05']], [3, 3, MON, 1, 'a', undefined]);
  drill(sk, TUE); eq('migrasi sambung', sk.cur, 4);
  const sk2 = migrate(old, at(MON)); eq('migrasi hari ni', [sk2.cur, sk2.d[MON].u], [3, 1]);
  const r = drill(sk2, MON); eq('migrasi hari ni tiada bonus berganda', [r.xp, sk2.cur], [20, 3]);
  const sk3 = migrate(old, at(THU)); view(sk3, at(THU)); eq('migrasi lama (dah mati sebelum sistem ni)', [sk3.cur, sk3.broken], [0, null]);
  const sk4 = migrate({ '2026-12-01': { puz: 2 } }, at(THU)); eq('migrasi putus lama', [sk4.cur, sk4.broken], [0, null]);
  const sk5 = migrate(Object.fromEntries(Array.from({ length: 15 }, (_, i) => [addDays(MON, -i), { puz: 1 }])), at(MON)); eq('migrasi freeze', [sk5.cur, sk5.frz], [15, 2]); }

// Ringkasan cloud: until
{ const sk = chain(5, MON, 1); eq('cloud until', cloudSummary(sk, at(MON)).until, WED);
  const s0 = chain(5, MON, 0); eq('cloud until 0', cloudSummary(s0, at(MON)).until, TUE); }

// Lencana: id unik, setiap satu ada nama dan syarat
eq('lencana unik', new Set(BADGES.map((b) => b.id)).size, BADGES.length);
eq('lencana lengkap', BADGES.every((b) => b.name && b.desc && typeof b.test === 'function'), true);
eq('config had', [CONFIG.freezeMax, CONFIG.dailyXpCap], [2, 300]);

function ctx(sk) {
  return { sk, lines: 0, linesDone: 0, basicsDone: 0, basicsTotal: 10, pzSolved: 0, endDone: 0, games: 0, botsWon: [], botLevels: [1, 2], knightMate: false, friends: 0, weekRank: 0, weekPlayers: 0 };
}
console.log(bad ? `${bad} dari ${n} ujian GAGAL` : `Semua ${n} ujian lulus`);
process.exit(bad ? 1 : 0);
