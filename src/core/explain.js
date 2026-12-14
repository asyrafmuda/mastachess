// Terangkan satu move dalam BM: tujuan dia, apa lawan dijangka balas, line engine, dan threat lawan sekarang.
// Dipakai dalam Hint masa main lawan bot dan dalam papan analisis.
// Tujuan diteka dari corak (makan, fork, check, ugut, selamatkan piece, develop, castle, kawal tengah, ...)
// dan disahkan dengan Stockfish (line terbaik lepas move tu, dan threat kedua-dua pihak).
import { Chess } from 'chess.js';
import { analyze, threatOf, pvSan, lineText, matSwing, VAL } from './engine.js';
import { evalText } from './coach.js';
import { esc, uciMove } from './util.js';

const NAMA = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const other = (c) => (c === 'w' ? 'b' : 'w');
const flipTurn = (fen) => { const f = fen.split(' '); f[1] = other(f[1]); f[3] = '-'; return f.join(' '); };
const mateIn = (s) => 10000 - Math.abs(s);

// Piece lawan yang diserang oleh piece di `sq` (kalau giliran pemilik dia lagi).
function targetsFrom(fen, sq) {
  try { return new Chess(flipTurn(fen)).moves({ square: sq, verbose: true }).filter((m) => m.captured); } catch (e) { return []; }
}
const passed = (g, sq, color) => {
  const f = sq.charCodeAt(0), r = +sq[1], dir = color === 'w' ? 1 : -1;
  for (let rr = r + dir; rr >= 1 && rr <= 8; rr += dir) {
    for (let ff = f - 1; ff <= f + 1; ff++) {
      if (ff < 97 || ff > 104) continue;
      const p = g.get(String.fromCharCode(ff) + rr);
      if (p && p.type === 'p' && p.color !== color) return false;
    }
  }
  return true;
};
const openFile = (g, file) => { for (let r = 1; r <= 8; r++) { const p = g.get(file + r); if (p && p.type === 'p') return false; } return true; };
const pieceCount = (g) => g.board().flat().filter((x) => x && x.type !== 'p' && x.type !== 'k').length;

// Ayat untuk threat: apa yang pihak tu nak buat kalau dapat jalan sekali lagi.
export function threatText(fen, th, whose = 'Lawan') {
  if (!th) return '';
  let m = null;
  try { m = uciMove(new Chess(flipTurn(fen)), th.uci); } catch (e) { m = null; }
  if (!m) return `${whose} ugut ${th.san}.`;
  if (m.san.includes('#')) return `${whose} ugut mate dengan ${m.san}.`;
  if (m.captured) return `${whose} ugut makan ${NAMA[m.captured]} di ${m.to} dengan ${m.san}.`;
  return `${whose} ugut ${m.san}.`;
}

const CACHE = new Map();
// fen = posisi sebelum move, uci = move yang nak diterangkan (biasanya move terbaik engine).
export function explainMove(fen, uci) {
  const key = fen + '|' + uci;
  if (!CACHE.has(key)) CACHE.set(key, build(fen, uci).catch(() => null));
  return CACHE.get(key);
}

async function build(fen, uci) {
  const g = new Chess(fen);
  const mv = uciMove(g, uci);
  const me = mv.color, opp = other(me);
  const fenAfter = g.fen();
  const why = [];
  const isCheck = /[+#]/.test(mv.san);
  const th0 = await threatOf(fen);
  // Line engine lepas move ni (dari sudut lawan, sebab giliran dia).
  const a1 = g.isGameOver() ? { best: null, score: g.isCheckmate() ? -10000 : 0, pv: [] } : await analyze(fenAfter);
  const myScore = a1 && a1.score != null ? -a1.score : 0;
  const pv = (a1 && a1.pv && a1.pv.length ? a1.pv : a1 && a1.best ? [a1.best] : []).slice(0, 6);
  const mine = g.isGameOver() ? null : await threatOf(fenAfter);

  // 1. Mate
  if (g.isCheckmate()) why.push('Checkmate! Game habis.');
  else if (myScore >= 9000) why.push(`Mula serangan mate dalam ${mateIn(myScore)}.`);

  // 2. Material: makan, tukar atau korban (ikut line engine beberapa move ke depan)
  const sw = matSwing(fenAfter, pv, me);
  const got = mv.captured ? VAL[mv.captured] : 0;
  const net = got + sw.net + (mv.promotion ? VAL[mv.promotion] - 1 : 0);
  if (mv.promotion) why.push(`Promote jadi ${NAMA[mv.promotion]}.`);
  if (mv.captured && !g.isCheckmate()) {
    if (net >= 2) why.push(`Makan ${NAMA[mv.captured]} dan menang material.`);
    else if (net >= 1) why.push(mv.captured === 'p' ? 'Makan pawn percuma.' : `Makan ${NAMA[mv.captured]}, menang sikit material.`);
    else if (net > -1) why.push(`Tukar ${NAMA[mv.captured]}: material kekal sama.`);
    else if (myScore > -100) why.push('Korban material untuk serangan atau posisi lebih baik.');
  } else if (!mv.captured && net <= -2 && myScore > -100 && myScore < 9000) why.push('Korban: bagi material, tapi dapat serangan atau posisi lebih baik.');
  else if (!mv.captured && net >= 2 && myScore < 9000) why.push('Lepas line ni kau menang material.');

  // 3. Fork atau serang dua sasaran
  const tg = targetsFrom(fenAfter, mv.to).filter((m) => m.captured === 'k' || VAL[m.captured] > VAL[mv.piece] || (VAL[m.captured] >= 3 && !g.isAttacked(m.to, opp)));
  const names = [...new Set(tg.map((m) => (m.captured === 'k' ? 'king' : NAMA[m.captured])))];
  if (!g.isCheckmate() && (tg.length >= 2 || (isCheck && tg.some((m) => m.captured !== 'k')))) {
    why.push(`Serang ${names.join(' dan ')} sekali gus (fork). Lawan cuma boleh selamatkan satu.`);
  } else if (isCheck && !g.isCheckmate() && myScore < 9000) why.push('Check: lawan terpaksa jaga king dulu.');

  // 4. Selamatkan piece atau tutup ancaman lawan
  // Cuma tuntut "tutup ancaman" bila memang boleh dibuktikan: move ancaman dah tak sah, atau piece tu sekarang dijaga.
  if (th0 && !g.isCheckmate()) {
    const target = th0.uci.slice(2, 4);
    let still = false;
    try { still = new Chess(fenAfter).moves({ verbose: true }).some((m) => m.from + m.to === th0.uci.slice(0, 4)); } catch (e) { still = false; }
    const before = new Chess(fen);
    if (mv.from === target) why.push(`Lari ${NAMA[mv.piece]} yang kena serang (${th0.san}).`);
    else if (!still && !isCheck) why.push(mv.to === th0.uci.slice(0, 2) ? `Makan piece yang tengah ugut kau (${th0.san}).` : `Tutup ancaman lawan (${th0.san}).`);
    else if (!isCheck && g.isAttacked(target, me) && !before.isAttacked(target, me)) why.push(`Jaga ${NAMA[(before.get(target) || {}).type] || 'piece'} di ${target} yang lawan ugut (${th0.san}).`);
  }

  // 5. Ugut sesuatu lepas ni
  if (mine && !g.isCheckmate() && !why.some((w) => w.includes('fork'))) why.push(threatText(fenAfter, mine, 'Kau').replace('Kau ugut', 'Lepas ni kau ugut'));

  // 6. Corak posisi
  const moveNo = new Chess(fen).moveNumber();
  if (/[kq]/.test(mv.flags)) why.push('Castle: king masuk tempat selamat, rook keluar main.');
  if ((mv.piece === 'n' || mv.piece === 'b') && moveNo <= 15 && mv.from[1] === (me === 'w' ? '1' : '8')) why.push(`Keluarkan ${NAMA[mv.piece]} (develop). Makin banyak piece aktif, makin kuat.`);
  if (mv.piece === 'p' && moveNo <= 12 && ['d4', 'e4', 'd5', 'e5', 'c4', 'c5'].includes(mv.to)) why.push('Kawal tengah papan.');
  if (mv.piece === 'p' && !mv.promotion && passed(g, mv.to, me) && moveNo > 10) why.push('Tolak passed pawn: tiada pawn lawan boleh halang, makin dekat jadi queen.');
  if (mv.piece === 'r' && mv.from[0] !== mv.to[0] && openFile(g, mv.to[0])) why.push('Rook ke file terbuka, boleh serang sampai ke belakang lawan.');
  if (mv.piece === 'k' && !/[kq]/.test(mv.flags) && pieceCount(g) <= 4) why.push('Aktifkan king. Dalam endgame, king jadi piece yang kuat.');
  if (!why.length) why.push('Baiki kedudukan piece dan sediakan plan seterusnya.');

  // Jawapan lawan yang dijangka
  let reply = null;
  if (a1 && a1.best && !g.isGameOver()) {
    const r = pvSan(fenAfter, [a1.best], 1)[0];
    if (r) {
      const m = r.m;
      let t = '';
      if (m.san.includes('#')) t = 'checkmate';
      else if (m.captured) t = `makan ${NAMA[m.captured]} kau`;
      else if (m.san.includes('+')) t = 'check';
      else if (mine && mine.uci && m.from === mine.uci.slice(2, 4)) t = 'lari dari ancaman kau';
      else if (mine) t = 'halang ancaman kau';
      reply = { san: r.san, uci: a1.best, text: t };
    }
  }
  const items = pvSan(fen, [uci, ...pv], 7);
  const evalWhite = me === 'w' ? myScore : -myScore;
  return { san: mv.san, uci, why, reply, line: lineText(items), evalWhite, threat: th0 ? { ...th0, text: threatText(fen, th0) } : null, mine };
}

// Kad HTML untuk penerangan. who: 'kau' bila move tu untuk pemain, atau nama pihak.
export function explainHtml(x, { title } = {}) {
  if (!x) return '';
  return `<div class="explain">
    <b class="ex-h">${esc(title || `Kenapa ${x.san}?`)}</b>
    <ul class="ex-why">${x.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    ${x.reply ? `<p><span class="ex-l">Lawan dijangka balas</span> <b>${esc(x.reply.san)}</b>${x.reply.text ? `, ${esc(x.reply.text)}` : ''}.</p>` : ''}
    ${x.line ? `<p class="pv">Kalau ikut: ${esc(x.line)} <span class="tag">Eval ${esc(evalText(x.evalWhite))}</span></p>` : ''}
    ${x.threat ? `<p class="ex-th">${esc(x.threat.text)}</p>` : ''}
  </div>`;
}
// Anak panah: hijau move ni, biru jawapan lawan, merah threat lawan sekarang.
export function explainShapes(x) {
  if (!x) return [];
  const s = [{ orig: x.uci.slice(0, 2), dest: x.uci.slice(2, 4), brush: 'green' }];
  if (x.reply && x.reply.uci) s.push({ orig: x.reply.uci.slice(0, 2), dest: x.reply.uci.slice(2, 4), brush: 'paleBlue' });
  if (x.threat) s.push({ orig: x.threat.uci.slice(0, 2), dest: x.threat.uci.slice(2, 4), brush: 'red' });
  return s;
}

// ───────── Baca lawan ─────────
// Terangkan move LAWAN dari sudut kau: apa tujuan dia dan apa yang dia ugut sekarang.
// Tak dedah move terbaik kau (itu kerja Hint).
const swapPov = (t) => t.replace(/\b(lawan|Lawan|kau|Kau)\b/g, (m) => ({ lawan: 'kau', Lawan: 'Kau', kau: 'dia', Kau: 'Dia' })[m]);
const RCACHE = new Map();
export function readMove(fen, uci) {
  const key = fen + '|' + uci;
  if (!RCACHE.has(key)) {
    RCACHE.set(key, explainMove(fen, uci).then((x) => {
      if (!x) return null;
      const g = new Chess(fen); uciMove(g, uci);
      const after = g.fen();
      const why = x.why.filter((w) => !/^Lepas ni (kau|dia) ugut/.test(w) && !/^Baiki kedudukan/.test(w)).map(swapPov).slice(0, 3);
      let threat = g.isGameOver() ? '' : x.mine ? threatText(after, x.mine, 'Dia') : '';
      // Ancaman kecil yang engine tak kira (contoh serang pawn yang tak dijaga): tetap beritahu, ini yang budak selalu terlepas.
      if (!threat && !g.isGameOver()) {
        const me = g.turn(), mv = g.history({ verbose: true }).pop();
        const hit = targetsFrom(after, mv.to).filter((m) => m.captured !== 'k' && (!g.isAttacked(m.to, me) || VAL[m.captured] > VAL[mv.piece]));
        if (hit.length) {
          const m = hit.sort((p, q) => VAL[q.captured] - VAL[p.captured])[0];
          threat = !g.isAttacked(m.to, me) ? `Dia serang ${NAMA[m.captured]} kau di ${m.to}, dan ${NAMA[m.captured]} tu belum dijaga.` : `Dia serang ${NAMA[m.captured]} kau di ${m.to} dengan ${NAMA[mv.piece]} yang lebih murah.`;
        }
      }
      return { san: x.san, why, threat };
    }).catch(() => null));
  }
  return RCACHE.get(key);
}
export function readHtml(r, who = 'Lawan') {
  if (!r) return '';
  return `<div class="read"><b class="read-h">${esc(who)} main ${esc(r.san)}</b>
    ${r.why.length ? `<ul>${r.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
    <p class="${r.threat ? 'read-th' : 'read-ok'}">${r.threat ? esc(r.threat) : 'Takde ancaman terus. Kau bebas ikut plan kau.'}</p></div>`;
}
