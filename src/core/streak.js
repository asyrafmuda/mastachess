// Streak harian, freeze, pemulihan dan XP mingguan. Modul tulen: tiada DOM, tiada localStorage,
// supaya boleh diuji terus dengan Node (node check-streak.mjs). reward.js sambungkan modul ni dengan app.
//
// Peraturan penuh dalam spec "Spec streak dan ganjaran Masta Chess". Ringkasan:
// - Satu hari = tarikh kalendar waktu Malaysia (UTC+8, tiada daylight saving), walaupun phone diset ke zon lain.
// - Misi harian = 1 unit dalam hari tu. Unit: 1 line drill, 1 pelajaran asas, 1 endgame lulus, 1 game lawan bot
//   (16 ply ke atas), atau setiap 3 puzzle baru yang betul tanpa silap.
// - Streak naik 1 untuk setiap hari misi siap. Hari yang diselamatkan freeze, cuti atau pemulihan sambung rantai
//   tapi tak tambah nombor.
// - Freeze: pegang maksimum 2, akaun baru dapat 1, dapat 1 setiap kali streak melepasi gandaan 7.
//   Dipakai automatik, satu freeze satu hari.
// - Pemulihan: rantai putus sebab tepat satu hari (M), hari ni M + 1, budak siap 2 unit hari ni, dan pemulihan
//   terakhir 30 hari atau lebih dulu. Streak jadi streak sebelum putus + 1.
// - XP minggu (Isnin hingga Ahad waktu Malaysia) untuk ranking kawan, had 300 XP sehari.

// Semua angka yang mungkin nak ditukar ada kat sini.
export const CONFIG = {
  tzOffsetMin: 8 * 60,     // Asia/Kuala_Lumpur
  freezeMax: 2,
  freezeStart: 1,
  freezeEvery: 7,
  repairUnits: 2,
  repairGapDays: 30,
  puzzlesPerUnit: 3,
  dailyXpCap: 300,
  keepDays: 14,            // berapa hari kiraan harian (unit, puzzle, XP) disimpan
  xp: { first: 20, again: 5, game: 10, win: 5, pzNew: 6, pzNewFail: 2, pzMine: 2, mission: 10 },
};

const DAY = 86400000;
// 'YYYY-MM-DD' waktu Malaysia untuk masa ms (UTC). Offset tetap, jadi tak perlu Intl.
export const mytDate = (ms) => new Date(ms + CONFIG.tzOffsetMin * 60000).toISOString().slice(0, 10);
const toMs = (d) => Date.parse(d + 'T00:00:00Z');
export const addDays = (d, n) => new Date(toMs(d) + n * DAY).toISOString().slice(0, 10);
export const diffDays = (a, b) => Math.round((toMs(a) - toMs(b)) / DAY); // a - b
// Isnin minggu tu (YYYY-MM-DD).
export const weekStart = (d) => { const wd = new Date(toMs(d)).getUTCDay(); return addDays(d, -((wd + 6) % 7)); };

export function fresh() {
  return {
    v: 1, cur: 0, best: 0, last: null, frz: CONFIG.freezeStart, broken: null, before: 0, rep: null,
    days: {}, d: {}, wk: null, pw: null, pause: [], run: null, g: 0, news: [],
  };
}
const ensure = (sk) => {
  const f = fresh();
  for (const k of Object.keys(f)) if (sk[k] === undefined) sk[k] = f[k];
  return sk;
};

const paused = (sk, d) => sk.pause.some(([a, b]) => d >= a && d <= b);
function giveFreeze(sk, from, to) {
  const add = Math.floor(to / CONFIG.freezeEvery) - Math.floor(from / CONFIG.freezeEvery);
  if (add <= 0) return 0;
  const was = sk.frz;
  sk.frz = Math.min(CONFIG.freezeMax, sk.frz + add);
  return sk.frz - was;
}

// Tutup hari-hari lepas sehingga T (termasuk) yang belum dilindungi: cuti dulu, lepas tu freeze, kalau tak, putus.
export function settle(sk, T) {
  ensure(sk);
  if (!sk.last || sk.cur <= 0) return;
  let x = addDays(sk.last, 1);
  while (sk.cur > 0 && x <= T) {
    if (paused(sk, x)) sk.days[x] = 'p';
    else if (sk.frz > 0) { sk.days[x] = 'f'; sk.frz--; sk.news.push({ t: 'freeze', d: x }); }
    else {
      sk.before = sk.cur; sk.broken = x; sk.cur = 0;
      sk.news.push({ t: 'broken', d: x, n: sk.before });
      break;
    }
    sk.last = x;
    x = addDays(x, 1);
  }
}

const day = (sk, d) => sk.d[d] || (sk.d[d] = { u: 0, p: 0, xp: 0 });
const canRepairOn = (sk, d) => sk.broken === addDays(d, -1) && sk.before > 0 && (!sk.rep || diffDays(d, sk.rep) >= CONFIG.repairGapDays);

// Rekod satu aktiviti yang dah siap. ev:
//   { kind: 'drill' | 'basic' | 'end', first }   line drill / pelajaran asas / endgame lulus (first = kali pertama)
//   { kind: 'game', win }                          game lawan bot, 16 ply ke atas
//   { kind: 'puz', fresh, clean, seen }            puzzle selesai; fresh = belum pernah betul, seen = pernah dilihat
//   { kind: 'mine', clean }                        puzzle Silap aku
// Pulang apa yang berubah, untuk paparan.
export function record(sk, ev, now) {
  ensure(sk);
  const d = mytDate(now);
  settle(sk, addDays(d, -1));
  const t = day(sk, d), X = CONFIG.xp;
  const u0 = t.u;
  let xp = 0;
  if (ev.kind === 'drill' || ev.kind === 'basic' || ev.kind === 'end') { t.u++; xp = ev.first ? X.first : X.again; }
  else if (ev.kind === 'game') { t.u++; sk.g++; xp = X.game + (ev.win ? X.win : 0); }
  else if (ev.kind === 'puz') {
    if (ev.fresh && ev.clean) { t.p++; xp = X.pzNew; if (t.p % CONFIG.puzzlesPerUnit === 0) t.u++; }
    else if (ev.fresh && !ev.seen) xp = X.pzNewFail; // puzzle pertama kali dilihat, tapi silap
  } else if (ev.kind === 'mine') { if (ev.clean) xp = X.pzMine; }
  // Puzzle berturut betul tanpa silap dalam hari yang sama (untuk lencana).
  if (ev.kind === 'puz' || ev.kind === 'mine') {
    if (ev.clean) sk.run = { d, n: sk.run && sk.run.d === d ? sk.run.n + 1 : 1 };
    else sk.run = { d, n: 0 };
  }
  if (u0 === 0 && t.u >= 1) xp += X.mission;
  const gained = Math.max(0, Math.min(xp, CONFIG.dailyXpCap - t.xp));
  t.xp += gained;
  const ws = weekStart(d);
  rollWeek(sk, ws);
  if (gained > 0) { sk.wk.xp += gained; sk.wk.at = now; }

  const out = { date: d, xp: gained, units: t.u, up: false, repaired: false, freeze: 0 };
  // Jam phone diundur ke belakang hari terakhir yang dilindungi: jangan sentuh streak (elak reset tak sengaja).
  const back = !!sk.last && d < sk.last;
  if (!back && t.u >= 1 && sk.days[d] !== 'a') {
    sk.days[d] = 'a';
    const old = sk.cur;
    sk.cur = sk.last === addDays(d, -1) ? sk.cur + 1 : 1;
    sk.last = d;
    out.up = true;
    out.freeze += giveFreeze(sk, old, sk.cur);
  }
  if (!back && t.u >= CONFIG.repairUnits && canRepairOn(sk, d)) {
    sk.days[sk.broken] = 'r';
    const old = sk.before;
    sk.cur = sk.before + 1;
    sk.broken = null; sk.before = 0; sk.rep = d;
    out.repaired = true;
    out.freeze += giveFreeze(sk, old, sk.cur);
  }
  sk.best = Math.max(sk.best, sk.cur);
  prune(sk, d);
  return out;
}

// Pindah XP minggu: wk = minggu ni, pw = minggu lepas (0 kalau tak main minggu lepas).
function rollWeek(sk, ws) {
  if (sk.wk && sk.wk.w === ws) return;
  const prev = addDays(ws, -7);
  sk.pw = sk.wk && sk.wk.w === prev ? sk.wk : { w: prev, xp: 0, at: 0 };
  sk.wk = { w: ws, xp: 0, at: 0 };
}
function prune(sk, d) {
  const cut = addDays(d, -CONFIG.keepDays);
  for (const k of Object.keys(sk.d)) if (k < cut) delete sk.d[k];
  if (sk.news.length > 20) sk.news.splice(0, sk.news.length - 20);
  sk.pause = sk.pause.filter(([, b]) => b >= addDays(d, -60));
}

// Keadaan untuk paparan hari ni (settle sampai semalam dulu, jadi nombor sentiasa sama dengan peraturan).
export function view(sk, now) {
  ensure(sk);
  const d = mytDate(now);
  settle(sk, addDays(d, -1));
  rollWeek(sk, weekStart(d));
  const t = sk.d[d] || { u: 0, p: 0, xp: 0 };
  return {
    date: d, cur: sk.cur, best: sk.best, frz: sk.frz, units: t.u, puzzles: t.p, xpToday: t.xp,
    done: sk.days[d] === 'a',
    repair: canRepairOn(sk, d) ? { before: sk.before, need: CONFIG.repairUnits, have: t.u } : null,
    week: sk.wk.xp, weekAt: sk.wk.at, week0: sk.wk.w,
  };
}
// Hari aktif keseluruhan (tak perlu berturut).
export const activeDays = (sk) => Object.values(sk.days || {}).filter((x) => x === 'a').length;

// Mula guna sistem ni pada progress lama: streak lama (store.days) disambung, bukan mula dari 0.
// oldDays = { 'YYYY-MM-DD': { puz, drill, game, end } } (tarikh phone). Semua hari aktif ditanda 'a'.
export function migrate(oldDays, now) {
  const sk = fresh();
  const act = Object.keys(oldDays || {}).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && (() => { const x = oldDays[k]; return x && (x.puz || x.drill || x.game || x.end); })()).sort();
  for (const k of act) sk.days[k] = 'a';
  const d = mytDate(now);
  const lastAct = act.filter((k) => k <= d).pop();
  if (lastAct && diffDays(d, lastAct) <= 1) {
    let n = 1, x = lastAct;
    while (sk.days[addDays(x, -1)] === 'a') { n++; x = addDays(x, -1); }
    sk.cur = n; sk.best = n; sk.last = lastAct;
    if (lastAct === d) sk.d[d] = { u: 1, p: 0, xp: 0 };
    sk.frz = Math.min(CONFIG.freezeMax, CONFIG.freezeStart + Math.floor(n / CONFIG.freezeEvery));
  } else if (lastAct) {
    sk.last = lastAct;
  }
  return sk;
}

// Ringkasan kecil untuk cloud (ranking kawan). until = hari terakhir streak masih hidup kalau tak main lagi
// (freeze dikira, cuti tidak), supaya server boleh tunjuk 0 bila streak dah mati tanpa tunggu sync.
export function cloudSummary(sk, now) {
  const v = view(sk, now);
  const until = sk.cur > 0 && sk.last ? addDays(sk.last, 1 + sk.frz) : null;
  return { cur: sk.cur, until, best: sk.best, w: sk.wk.w, xp: sk.wk.xp, at: sk.wk.at, pw: sk.pw ? sk.pw.w : null, pxp: sk.pw ? sk.pw.xp : 0, pat: sk.pw ? sk.pw.at : 0, today: v.date };
}
