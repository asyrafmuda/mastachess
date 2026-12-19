// Game aku (#game): semua game yang disimpan (lawan bot, chess.com, Lichess), dan import game terbaru.
// Tekan satu game untuk buka analisis penuh (#g-<id>).
import { esc } from '../core/util.js';
import { store, save } from '../core/store.js';
import { render } from '../core/app.js';
import { icon, gtabs } from '../core/ui.js';
import { importChessCom, importLichess, resultFor, RESULT, oppName, oppRating, countGr } from '../core/games.js';

const F = { src: '', msg: '', busy: '' };
const SRC = { bot: 'Lawan bot', duo: '2 pemain', chesscom: 'chess.com', lichess: 'Lichess' };
const dateText = (ms) => (ms ? new Date(ms).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' }) : '');

function row(g) {
  const r = resultFor(g), n = countGr(g, g.user);
  const an = g.an ? `<span class="g-acc"><b>${g.an.acc[g.user]}%</b><small>ketepatan</small></span>` : '<span class="g-acc none"><small>Belum dianalisis</small></span>';
  const bad = g.an && (n.X || n.M) ? `<small class="g-bad">${n.X ? `${n.X} blunder` : ''}${n.X && n.M ? ', ' : ''}${n.M ? `${n.M} silap` : ''}</small>` : '';
  return `<a class="g-row" href="#g-${esc(g.id)}"><span class="res res-${r}">${RESULT[r]}</span>
    <span class="g-main"><b>vs ${esc(oppName(g))}${oppRating(g) ? ` <small>(${oppRating(g)})</small>` : ''}</b>
    <small>${[SRC[g.src], g.tc, dateText(g.date), g.opening].filter(Boolean).map(esc).join(', ')}</small>${bad}</span>${an}</a>`;
}

import {analyzeGame,pauseAnalysis,resultFor as outcome} from '../core/games.js';
import {ratedRapid} from '../core/review.js';
import {S} from '../core/app.js';
let batch=0;
// Every loss, plus every rated Rapid game whatever the result, so the weekly blunder rate is not built from losses only.
async function gradeImported(src,user){
 const token=++batch;
 const queue=store.games.filter(g=>g.src===src&&!g.an&&(outcome(g)==='loss'||ratedRapid(g))&&
   (g.user==='w'?g.white:g.black)?.toLowerCase()===user.toLowerCase()).sort((a,b)=>Number(ratedRapid(b))-Number(ratedRapid(a)));
 const active=()=>token===batch&&S.page?.id==='games';
 const message=t=>{const el=document.getElementById('batch-status');if(el)el.textContent=t;};
 for(const [i,g] of queue.entries()){
  if(!active()||!store.games.includes(g))return;
  const ok=await analyzeGame(g,(k,n)=>message('Stockfish · game '+(i+1)+'/'+queue.length+' · '+k+'/'+n+' posisi'));
  if(!active())return;
  if(!ok){message('Analisis terhenti. Import semula untuk sambung.');return;}
  render();
 }
 if(active()&&queue.length)message('Stockfish selesai · '+queue.length+' game');
}
async function doImport(kind) {
  if(F.busy)return;
  if(store.games.length>100&&!confirm("Import sehingga 100 game. Hanya 200 game terkini disimpan. Game lama mungkin terkeluar. Teruskan?"))return;
  const inp = document.getElementById(kind === 'cc' ? 'u-cc' : 'u-li');
  const u = (inp && inp.value || '').trim();
  if (!u) { F.msg = 'Masukkan username dulu.'; render(); return; }
  store.acc[kind === 'cc' ? 'chesscom' : 'lichess'] = u; save();
  batch++;pauseAnalysis();F.busy = kind; F.msg = ''; render();
  try {
    const r = kind === 'cc' ? await importChessCom(u) : await importLichess(u);
    F.msg = r.found ? `Jumpa ${r.found} game terbaru, ${r.added} baru. Kekal di sini: Stockfish analisis semua kekalahan dan semua Rapid rated. Import semula untuk sambung.` : 'Takde game standard yang baru dijumpai.';
    F.src = kind === 'cc' ? 'chesscom' : 'lichess';
  } catch (e) {
    F.msg = e && e.message && !/fetch|network|Load failed/i.test(e.message) ? e.message : 'Tak dapat sambung. Import perlukan internet. Kalau kau buka dari link Claude, cuba buka masta-chess.pages.dev.';
  }
  F.busy = ''; render();if(F.msg.startsWith('Jumpa'))gradeImported(F.src,u);
}

export default {
  id: 'games', leave(){batch++;pauseAnalysis();}, tab: 'play', board: false,
  match: (h) => (h === 'game' ? '' : null),
  render() {
    const all = store.games;
    const list = F.src ? all.filter((g) => g.src === F.src) : all;
    const mine = Object.values(store.mypz).filter((v) => !v.done).length;
    const cnt = (s) => all.filter((g) => g.src === s).length;
    return `<section class="page games">
      ${gtabs('games')}
      <header class="page-head"><h1>Game aku</h1><p>Game lawan bot dan 2 pemain disimpan sendiri bila habis. Import game chess.com atau Lichess kau untuk Masta analisis.</p></header>
      <a class="btn" href="#fokus">Coach hari ini →</a><p id="batch-status"></p><div class="import-card">
        <label class="field"><span>Username chess.com</span><div class="row"><input id="u-cc" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(store.acc.chesscom || '')}" placeholder="username"><button class="btn" data-act="imp" data-k="cc" ${F.busy ? 'disabled' : ''}>${F.busy === 'cc' ? 'Tengah ambil…' : `${icon('download')}Ambil game`}</button></div></label>
        <label class="field"><span>Username Lichess</span><div class="row"><input id="u-li" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(store.acc.lichess || '')}" placeholder="username"><button class="btn" data-act="imp" data-k="li" ${F.busy ? 'disabled' : ''}>${F.busy === 'li' ? 'Tengah ambil…' : `${icon('download')}Ambil game`}</button></div></label>
        ${F.msg ? `<p class="pf-msg">${esc(F.msg)}</p>` : '<small class="hint">Ambil sehingga 100 game terbaru. Sejarah menyimpan 200 game terkini. Masta cari blunder kau dan jadikan puzzle untuk diulang.</small>'}
      </div>
      ${mine ? `<a class="guide-link" href="#puzzle-silap">${icon('f-puzzle')}<span><b>Silap aku: ${mine} posisi</b><small>Posisi dari game kau di mana kau buat silap. Ulang sampai betul.</small></span>${icon('next')}</a>` : ''}
      <div class="seg seg4 g-filter">${[['', 'Semua', all.length], ['bot', 'Bot', cnt('bot')], ...(cnt('duo') ? [['duo', '2P', cnt('duo')]] : []), ['chesscom', 'chess.com', cnt('chesscom')], ['lichess', 'Lichess', cnt('lichess')]].map(([k, n, c]) => `<button data-act="gsrc" data-v="${k}" aria-pressed="${F.src === k}">${n}${c ? ` <small>${c}</small>` : ''}</button>`).join('')}</div>
      ${list.length ? `<div class="g-list">${list.map(row).join('')}</div>` : `<p class="empty">${all.length ? 'Takde game dari sumber ni.' : 'Belum ada game. Main lawan bot, atau ambil game chess.com dan Lichess kau kat atas.'}</p>`}
      <a class="guide-link" href="#analisis">${icon('search')}<span><b>Papan analisis</b><small>Susun posisi sendiri atau tampal PGN, engine tunjuk move terbaik dan kenapa.</small></span>${icon('next')}</a>
    </section>`;
  },
  actions: {
    imp: (t) => doImport(t.dataset.k),
    gsrc: (t) => { F.src = t.dataset.v; render(); },
  },
};
