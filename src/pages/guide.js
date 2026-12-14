// Page Panduan: plan latihan, corak, checklist, kredit.
import { esc } from '../core/util.js';
import { CHEATS } from '../core/data.js';
import { installCard } from '../core/pwa.js';
import { icon } from '../core/ui.js';

export default {
  id: 'panduan', tab: 'panduan', board: false,
  match: (h) => (h === 'panduan' ? '' : null),
  render() {
    return `<section class="page guide">
      <header class="page-head"><h1>Panduan</h1><p>Plan latihan, corak yang buat game habis cepat, dan checklist sebelum setiap move.</p></header>
      ${installCard(true)}
      <a class="guide-link" href="#profil">${icon('f-star')}<span><b>Tetapan, bunyi dan backup</b><small>Tukar pemain, catat Elo, simpan atau pulihkan progress.</small></span>${icon('next')}</a>
      <a class="guide-link" href="#laluan">${icon('route')}<span><b>Laluan belajar</b><small>Langkah demi langkah dari kenal piece sampai rating 1500. Sesuai untuk budak yang baru mula.</small></span>${icon('next')}</a>
      <h2 class="sec">Jalan ke 1500</h2>
      <div class="why">${CHEATS.plan.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
      <h2 class="sec">Checklist sebelum setiap move</h2>
      <ol class="check-list">${CHEATS.check.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
      <h2 class="sec">Kenapa game habis cepat</h2>
      <div class="why">${CHEATS.why.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
      <h2 class="sec">Lepas 1500, untuk ke 1800</h2>
      <ul class="plain">${CHEATS.later.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <h2 class="sec">Kredit dan lesen</h2>
      <p class="legal">Masta Chess © 2026. Perisian bebas di bawah GNU General Public License versi 3: kau boleh guna, ubah dan kongsi semula ikut syarat lesen tu. Tanpa sebarang jaminan. <a href="source.zip">Source code</a> dan <a href="LICENSE.txt">teks lesen penuh</a> disertakan bersama app ni.</p>
      <ul class="legal"><li>Papan: chessground oleh lichess.org, GPL-3.0</li><li>Rules: chess.js oleh Jeff Hlywa, BSD-2-Clause</li><li>Engine: Stockfish 19 (Stockfish.js oleh Nathan Rugg dan Chess.com), GPL-3.0</li><li>Piece: set cburnett oleh Colin M.L. Burnett, GPL-2.0 atau lebih baru (king dan bishop diubah suai)</li><li>Font: Poppins oleh Indian Type Foundry, SIL Open Font License 1.1</li><li>Puzzle: Lichess puzzle database, CC0</li></ul>
    </section>`;
  },
};
