// Papan analisis.
//   #analisis      papan bebas: gerak piece kedua-dua pihak, tampal FEN atau PGN, engine tunjuk 3 move terbaik.
//   #g-<id>        satu game yang disimpan (lawan bot atau import): Masta analisis semua move, gred setiap move,
//                  ketepatan, momen penting, dan "Kenapa?" untuk setiap cadangan.
// Gerak piece sendiri dalam game = cuba line lain. Tekan "Balik ke game" untuk sambung.
import { Chess } from 'chess.js';
import { esc, sideName, START } from '../core/util.js';
import { B, showBoard, promoFor } from '../core/board.js';
import { S, render, navigate } from '../core/app.js';
import { engineSearch, pvSan, lineText, PIECE } from '../core/engine.js';
import { evalText, GRADES, gradeHtml } from '../core/coach.js';
import { icon, movesGrid, say, gtabs, meter } from '../core/ui.js';
import { explainMove, explainHtml, explainShapes } from '../core/explain.js';
import { gameById, replay, analyzeGame, pauseAnalysis, job, GR, GLYPH, winPct, resultFor, RESULT, oppName, oppRating, countGr, gamePgn, pgnName } from '../core/games.js';

const A = { g: null, fens: [START], hv: [], base: null, i: 0, orient: 'w', ex: null, msg: '', inputMsg: '' };
const LIVE = new Map();
let livePending = '';

const curFen = () => A.fens[A.i];
const onBase = () => !A.base;
const SRC = { bot: 'Lawan bot', duo: '2 pemain', chesscom: 'chess.com', lichess: 'Lichess' };
const dateText = (ms) => (ms ? new Date(ms).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

function load(fens, hv, { g = null, orient = 'w', i = 0 } = {}) {
  A.g = g; A.fens = fens; A.hv = hv; A.base = null; A.i = Math.max(0, Math.min(i, fens.length - 1)); A.orient = orient; A.ex = null; A.msg = '';
}
function setI(i) { A.i = Math.max(0, Math.min(i, A.fens.length - 1)); A.ex = null; render(); }

// Engine: 3 move terbaik untuk posisi sekarang.
function live() {
  const fen = curFen();
  if (LIVE.has(fen) || livePending === fen) return;
  const c = new Chess(fen);
  if (c.isGameOver()) return;
  livePending = fen;
  engineSearch(fen, { depth: 13, ms: 1500, multipv: 3, queue: true }).then((r) => {
    if (livePending === fen) livePending = '';
    if (r) LIVE.set(fen, r);
    if (S.page && S.page.id === 'analysis' && curFen() === fen) render();
  });
}
// Eval posisi sekarang dari sudut Putih: engine live dulu, kalau takde guna hasil analisis game.
function evalNow() {
  const fen = curFen(), r = LIVE.get(fen), c = new Chess(fen);
  if (c.isCheckmate()) return c.turn() === 'w' ? -10000 : 10000;
  if (c.isGameOver()) return 0;
  if (r && r.score != null) return c.turn() === 'w' ? r.score : -r.score;
  if (A.g && A.g.an && onBase() && A.g.an.ev[A.i] != null) return A.g.an.ev[A.i];
  return null;
}

async function explain(fen, uci) {
  A.ex = { fen, uci, x: null };
  render();
  const x = await explainMove(fen, uci);
  if (A.ex && A.ex.fen === fen && A.ex.uci === uci) { A.ex.x = x; if (S.page && S.page.id === 'analysis') render(); }
}

// Gerak piece atas papan: ikut game kalau sama, kalau lain mula line sendiri.
async function onMove(orig, dest) {
  const fen = curFen();
  const promo = await promoFor(fen, orig, dest);
  const c = new Chess(fen);
  let m;
  try { m = c.move({ from: orig, to: dest, promotion: promo }); } catch (e) { render(); return; }
  const nx = A.hv[A.i];
  if (nx && nx.from === m.from && nx.to === m.to && (nx.promotion || '') === (m.promotion || '')) { setI(A.i + 1); return; }
  if (A.g && !A.base) A.base = { fens: A.fens, hv: A.hv, i: A.i };
  A.fens = [...A.fens.slice(0, A.i + 1), c.fen()];
  A.hv = [...A.hv.slice(0, A.i), m];
  setI(A.i + 1);
}

function startAnalysis() {
  const g = A.g;
  if (!g || g.an) return;
  analyzeGame(g, (k, n) => {
    const el = document.getElementById('an-prog');
    if (el) { el.textContent = `${k} dari ${n} posisi`; const bar = el.parentElement.querySelector('.meter i'); if (bar) bar.style.width = `${(k / n) * 100}%`; }
  }).then((an) => { if (an && S.page && S.page.id === 'analysis' && A.g && A.g.id === g.id) { A.g = gameById(g.id) || g; render(); } });
}

// ───────── paparan ─────────
function headHtml() {
  const g = A.g;
  const ev = evalNow();
  const wp = ev == null ? 50 : winPct(ev);
  const bar = `<div class="evalbar" title="Nilai posisi dari sudut Putih"><i style="width:${wp}%"></i><span>${ev == null ? '…' : esc(evalText(ev))}</span></div>`;
  if (!g) return `${gtabs('analysis')}<div class="t-title"><h1>Papan analisis</h1><p class="meta"><span>${sideName(new Chess(curFen()).turn())} jalan</span></p></div>${bar}`;
  const r = resultFor(g);
  const acc = g.an ? `<span class="tag">Ketepatan kau ${g.an.acc[g.user]}%</span>` : '';
  return `<a class="back" href="#game">${icon('back')}<span>Game aku</span></a>
    <div class="t-title"><h1>${g.src === 'duo' ? `${esc(g.white)} vs ${esc(g.black)}` : `Kau vs ${esc(oppName(g))}`}${oppRating(g) ? ` <small>(${oppRating(g)})</small>` : ''}</h1>
    <p class="meta"><span class="res res-${r}">${RESULT[r]}</span>${g.how ? `<span>${esc(g.how)}</span>` : ''}<span>${SRC[g.src] || ''}</span>${g.tc ? `<span>${esc(g.tc)}</span>` : ''}<span>${dateText(g.date)}</span>${acc}</p></div>${bar}`;
}

function moveCard() {
  const g = A.g;
  if (!g || !g.an || !onBase() || A.i === 0) return '';
  const k = A.i - 1, m = A.hv[k], gr = g.an.gr[k];
  if (!m || !gr) return '';
  const best = g.an.best[k];
  const bestSan = best ? (pvSan(A.fens[k], [best], 1)[0] || {}).san : '';
  // Apa jadi lepas move ni: jawapan terbaik pihak lawan (dari analisis posisi seterusnya).
  const rep = g.an.best[k + 1] ? pvSan(A.fens[k + 1], [g.an.best[k + 1]], 1)[0] : null;
  const evA = g.an.ev[k + 1] * (m.color === 'w' ? 1 : -1);
  const head = `${Math.floor(k / 2) + 1}${m.color === 'w' ? '.' : '...'} ${esc(m.san)}${GLYPH[gr] ? `<span class="${gr === 'I' ? 'g-odd' : 'g-bad'}">${GLYPH[gr]}</span>` : ''} ${gradeHtml(GR[gr])}`;
  const lines = [];
  if (rep && (gr === 'I' || gr === 'M' || gr === 'X')) {
    const t = rep.m.san.includes('#') ? 'terus checkmate' : evA <= -9000 ? `dan dapat mate dalam ${10000 + evA}` : rep.m.captured ? `dan makan ${PIECE[rep.m.captured]}` : '';
    lines.push(`Lepas ${esc(m.san)}, pihak lawan boleh main <b>${esc(rep.san)}</b>${t ? ` ${t}` : ''}.`);
  } else if (gr === 'B') lines.push(m.color === g.user ? 'Move terbaik. Sama dengan pilihan engine.' : 'Move terbaik ikut engine.');
  else if (gr === 'G') lines.push('Move yang bagus.');
  let btn = '';
  if ((gr === 'I' || gr === 'M' || gr === 'X') && bestSan) {
    lines.push(`Lebih baik: <b>${esc(bestSan)}</b> (anak panah hijau).`);
    btn = `<button class="btn small primary" data-act="exbest">${icon('bulb')}Kenapa ${esc(bestSan)} lebih baik?</button>`;
  }
  return say(gr === 'X' || gr === 'M' ? 'no' : gr === 'B' || gr === 'G' ? 'ok' : '', head, lines) + (btn ? `<div class="row">${btn}</div>` : '');
}

function engineCard() {
  const fen = curFen(), c = new Chess(fen);
  if (c.isGameOver()) return say('', c.isCheckmate() ? 'Checkmate' : 'Seri', ['Game habis di posisi ni.']);
  const r = LIVE.get(fen);
  if (!r) return `<div class="engine-card"><b>Engine</b><p class="muted">Masta tengah kira move terbaik…</p></div>`;
  const turn = c.turn();
  const rows = (r.multi && r.multi.length ? r.multi : [{ uci: r.best, score: r.score }]).slice(0, 3).map((x, k) => {
    const pv = x.pv && x.pv.length ? x.pv : k === 0 && r.pv && r.pv[0] === x.uci ? r.pv : [x.uci];
    const items = pvSan(fen, pv, 6);
    if (!items.length) return '';
    const evW = turn === 'w' ? x.score : -x.score;
    return `<li><span class="tag ev">${esc(evalText(evW))}</span><button class="ln" data-act="playline" data-uci="${x.uci}" title="Main move ni">${esc(lineText(items))}</button><button class="btn small" data-act="ex" data-uci="${x.uci}">Kenapa?</button></li>`;
  }).join('');
  return `<div class="engine-card"><b>Move terbaik untuk ${sideName(turn)}</b><ol class="lines">${rows}</ol><small class="hint">Tekan line untuk main move tu. Tekan Kenapa? untuk tujuan dia, jawapan lawan dan threat.</small></div>`;
}

function summaryCard() {
  const g = A.g;
  if (!g) return '';
  if (!g.an) {
    const k = job.gid === g.id ? job.k : 0, n = job.gid === g.id && job.n ? job.n : A.fens.length;
    return `<div class="an-prog"><b>Masta tengah analisis game ni</b>${meter(k, n)}<small id="an-prog">${k} dari ${n} posisi</small><small class="hint">Kau boleh tengok move dulu. Gred setiap move keluar bila siap.</small></div>`;
  }
  const who = (c) => (g.src === 'duo' ? esc(c === 'w' ? g.white : g.black) : c === g.user ? 'Kau' : esc(oppName(g)));
  const row = (c) => { const n = countGr(g, c); return `<tr><th>${who(c)} (${sideName(c)})</th><td><b>${g.an.acc[c]}%</b></td><td>${n.I}</td><td>${n.M}</td><td class="bad">${n.X}</td></tr>`; };
  const key = [...g.an.gr].map((x, i) => ({ x, i })).filter(({ x, i }) => (x === 'X' || x === 'M') && A.hv[i] && A.hv[i].color === g.user);
  return `<div class="an-sum"><table><thead><tr><th></th><th>Ketepatan</th><th>?!</th><th>?</th><th>??</th></tr></thead><tbody>${row(g.user)}${row(g.user === 'w' ? 'b' : 'w')}</tbody></table>
    ${key.length ? `<b class="sub">Silap kau dalam game ni</b><div class="revlist">${key.map(({ x, i }) => `<button data-act="jump" data-i="${i + 1}" ${onBase() && A.i === i + 1 ? 'aria-current="true"' : ''}><span>${Math.floor(i / 2) + 1}${A.hv[i].color === 'w' ? '.' : '...'} ${esc(A.hv[i].san)}<span class="g-bad">${GLYPH[x]}</span></span><small>${GRADES[GR[x]].name}</small></button>`).join('')}</div>
    <p class="hint">Posisi ni dah masuk <a href="#puzzle-silap">Puzzle, Silap aku</a>. Ulang sampai kau tak silap lagi.</p>` : '<p class="hint">Takde silap besar dari kau dalam game ni. Bagus!</p>'}</div>`;
}

function shapes() {
  const fen = curFen();
  if (A.ex && A.ex.fen === fen && A.ex.x) return explainShapes(A.ex.x);
  const g = A.g;
  // Move yang kurang tepat atau silap: anak panah hijau = move yang lebih baik (dari posisi sebelum move tu).
  if (g && g.an && onBase() && A.i > 0) {
    const k = A.i - 1, gr = g.an.gr[k], best = g.an.best[k];
    if ((gr === 'I' || gr === 'M' || gr === 'X') && best) return [{ orig: best.slice(0, 2), dest: best.slice(2, 4), brush: 'green' }];
  }
  const r = LIVE.get(fen);
  return r && r.best && r.best.length >= 4 ? [{ orig: r.best.slice(0, 2), dest: r.best.slice(2, 4), brush: 'paleGreen' }] : [];
}

export default {
  id: 'analysis', tab: 'play', board: true,
  match: (h) => (h === 'analisis' ? 'free' : h.startsWith('g-') ? h.slice(2) : null),
  enter(param, opts) {
    B.mover = onMove;
    if (param === 'free') {
      if (opts.sans) {
        const c = new Chess(); const fens = [c.fen()], hv = [];
        for (const s of opts.sans) { try { hv.push(c.move(s)); fens.push(c.fen()); } catch (e) { break; } }
        load(fens, hv, { orient: opts.orient || 'w', i: fens.length - 1 });
      } else if (A.g) load([START], []);
      return;
    }
    const g = gameById(param);
    if (!g) { load([START], []); A.msg = 'Game ni dah takde dalam simpanan.'; return; }
    if (!A.g || A.g.id !== g.id) {
      const { fens, hv } = replay(g);
      load(fens, hv, { g, orient: g.user || 'w', i: opts.ply != null ? opts.ply : 0 });
    } else A.g = g;
    startAnalysis();
  },
  leave() { pauseAnalysis(); },
  render() {
    const fen = curFen();
    const g = A.g;
    // "Kenapa X lebih baik?": tunjuk posisi SEBELUM move yang silap, dengan anak panah penerangan.
    let showFen = fen, last = A.i > 0 ? [A.hv[A.i - 1].from, A.hv[A.i - 1].to] : null, sh = shapes();
    const before = A.i > 0 && A.ex && A.ex.fen === A.fens[A.i - 1];
    if (before) {
      showFen = A.fens[A.i - 1]; last = A.i > 1 ? [A.hv[A.i - 2].from, A.hv[A.i - 2].to] : null;
      sh = A.ex.x ? explainShapes(A.ex.x) : [{ orig: A.ex.uci.slice(0, 2), dest: A.ex.uci.slice(2, 4), brush: 'green' }];
    }
    showBoard(showFen, { orient: A.orient, last, movable: showFen === fen, shapes: sh });
    live();
    let side = '';
    if (A.msg) side += say('no', esc(A.msg), []);
    if (A.base) side += `<div class="radar"><b>Kau tengah cuba line sendiri</b>Game asal tak berubah.<div class="row"><button class="btn small primary" data-act="backgame">${icon('undo')}Balik ke game</button></div></div>`;
    side += moveCard();
    if (A.ex && (A.ex.fen === fen || before)) {
      side += A.ex.x ? explainHtml(A.ex.x, { title: before ? `Kenapa ${A.ex.x.san} lebih baik?` : '' }) : say('', 'Masta tengah fikir…', ['Kira tujuan move, jawapan lawan dan threat.']);
      if (before) side += `<p class="hint">Papan tunjuk posisi sebelum ${esc(A.hv[A.i - 1].san)}. <button class="link" data-act="exclose">Tutup penerangan</button></p>`;
    }
    if (showFen === fen) side += engineCard();
    side += summaryCard();
    const grs = g && g.an && onBase() ? g.an.gr : '';
    side += movesGrid(A.hv.map((m, k) => ({ san: m.san, color: m.color, num: Math.floor(k / 2) + 1, glyph: GLYPH[grs[k]] || '' })), A.i, true);
    if (!g) {
      side += `<div class="field"><span>Tampal FEN atau PGN</span><textarea id="an-input" rows="3" placeholder="Contoh: 1. e4 c6 2. d4 d5 atau FEN"></textarea>
        <div class="row"><button class="btn primary" data-act="loadtxt">Muat</button><button class="btn" data-act="reset">${icon('redo')}Mula semula</button></div>${A.inputMsg ? `<small class="hint">${esc(A.inputMsg)}</small>` : ''}</div>`;
    }
    if (g) side += `<details class="pgn-box"><summary>${icon('download')}PGN game ni</summary><textarea readonly rows="5" id="pgn-txt">${esc(gamePgn(g))}</textarea>
      <div class="row"><button class="btn small" data-act="pgncopy">Salin PGN</button><button class="btn small" data-act="pgnsave">${icon('download')}Muat turun .pgn</button></div>
      <small class="hint" id="pgn-msg">Buka kat chess.com atau Lichess: Analysis, tampal PGN.</small></details>`;
    if (A.fens[0] === START && A.i > 0) side += `<div class="row"><button class="btn" data-act="playfrom">${icon('f-play')}Main dari sini lawan bot</button></div>`;
    side += `<p class="out"><a target="_blank" rel="noopener" href="https://lichess.org/analysis/standard/${encodeURI(fen.replace(/ /g, '_'))}">Buka posisi ni kat Lichess analysis</a>${g && g.url ? ` · <a target="_blank" rel="noopener" href="${esc(g.url)}">Game asal</a>` : ''}</p>`;
    const n = A.fens.length - 1, i = A.i;
    const bar = `<div class="steps">
      <button class="btn icon" data-act="jump" data-i="0" aria-label="Mula" ${i ? '' : 'disabled'}>${icon('first')}</button>
      <button class="btn icon" data-act="jump" data-i="${i - 1}" aria-label="Undur" ${i ? '' : 'disabled'}>${icon('prev')}</button>
      <span class="count">${i}/${n}</span>
      <button class="btn icon primary" data-act="jump" data-i="${i + 1}" aria-label="Depan" ${i < n ? '' : 'disabled'}>${icon('next')}</button>
      <button class="btn icon" data-act="jump" data-i="${n}" aria-label="Habis" ${i < n ? '' : 'disabled'}>${icon('last')}</button></div>
      <button class="btn icon" data-act="flipan" aria-label="Pusing papan">${icon('flip')}</button>`;
    return { head: headHtml(), side, bar, title: g ? 'Review game' : 'Analisis', back: g ? '#game' : '#main' };
  },
  actions: {
    jump: (t) => setI(+t.dataset.i),
    exclose: () => { A.ex = null; render(); },
    ply: (t) => setI(+t.dataset.n),
    flipan: () => { A.orient = A.orient === 'w' ? 'b' : 'w'; render(); },
    ex: (t) => explain(curFen(), t.dataset.uci),
    exbest: () => { const k = A.i - 1; if (A.g && A.g.an && A.g.an.best[k]) explain(A.fens[k], A.g.an.best[k]); },
    playline: (t) => { const u = t.dataset.uci; const c = new Chess(curFen()); try { const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); onMove(m.from, m.to); } catch (e) { /* tak apa */ } },
    backgame: () => { if (!A.base) return; const b = A.base; A.fens = b.fens; A.hv = b.hv; A.base = null; setI(Math.min(b.i, A.fens.length - 1)); },
    reset: () => { load([START], []); A.inputMsg = ''; render(); },
    loadtxt: () => {
      const t = (document.getElementById('an-input') || {}).value || '';
      const txt = t.trim();
      if (!txt) return;
      try {
        if (/^[rnbqkpRNBQKP1-8]+(\/[rnbqkpRNBQKP1-8]+){7}\s+[wb]/.test(txt)) { const c = new Chess(txt); load([c.fen()], [], { orient: c.turn() }); }
        else {
          const c = new Chess(); c.loadPgn(txt);
          const hv = c.history({ verbose: true });
          load([hv.length ? hv[0].before : c.fen(), ...hv.map((m) => m.after)], hv, { i: hv.length });
        }
        A.inputMsg = '';
      } catch (e) { A.inputMsg = 'Tak dapat baca. Pastikan FEN atau PGN tu betul.'; }
      render();
    },
    pgncopy: async () => {
      const el = document.getElementById('pgn-txt'), msg = document.getElementById('pgn-msg');
      if (!el) return;
      try { await navigator.clipboard.writeText(el.value); if (msg) msg.textContent = 'PGN dah disalin.'; }
      catch (e) { el.focus(); el.select(); if (msg) msg.textContent = 'Tak dapat salin terus. Teks dah dipilih, tekan Salin (Copy).'; }
    },
    pgnsave: () => {
      if (!A.g) return;
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([gamePgn(A.g)], { type: 'application/x-chess-pgn' }));
        a.download = pgnName(A.g); document.body.appendChild(a); a.click(); a.remove();
      } catch (e) { const msg = document.getElementById('pgn-msg'); if (msg) msg.textContent = 'Muat turun tak jalan di sini. Guna Salin PGN.'; }
    },
    playfrom: () => navigate('main', { prefix: A.hv.slice(0, A.i).map((m) => m.san), user: new Chess(curFen()).turn() }),
  },
  onKey(e) {
    if (e.key === 'ArrowRight') { setI(A.i + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { setI(A.i - 1); e.preventDefault(); }
    else if (e.key === 'Home') setI(0);
    else if (e.key === 'End') setI(A.fens.length - 1);
  },
  get debug() { return { A, LIVE }; },
};
