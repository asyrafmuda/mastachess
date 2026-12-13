// Page Laluan (#laluan): semua tahap dari tak reti main sampai 1500, dengan satu langkah seterusnya yang jelas.
// Isi laluan ada dalam src/path.js.
import { esc } from '../core/util.js';
import { store } from '../core/store.js';
import { icon, meter, pieceIc, ring } from '../core/ui.js';
import { TAHAP, START, startAt, isDone, nextStep, tahapDone } from '../path.js';

export function stepRow(s, nx, skipped) {
  const done = isDone(s), now = nx && nx.id === s.id;
  const n = Math.min(s.count(), s.total);
  const st = done ? 'done' : now ? 'now' : skipped ? 'skip' : '';
  const mark = done ? icon('tick') : s.piece ? pieceIc(s.piece) : icon(now ? 'play' : 'next');
  const prog = done ? 'Siap' : s.now ? esc(s.now()) : s.total > 1 ? `${n}/${s.total}` : skipped ? 'Boleh langkau' : '';
  return `<li><button class="step ${st}" data-act="step" data-id="${s.id}">
    <span class="step-mk">${mark}</span>
    <span class="step-txt"><b>${esc(s.name)}</b><small>${esc(s.desc)}</small>${s.total > 1 && !done ? meter(n, s.total) : ''}</span>
    <span class="step-end">${now ? `<span class="btn cta small">Mula</span>` : `<span class="step-prog">${prog}</span>`}</span></button></li>`;
}

// Kad langkah seterusnya dari laluan belajar: cincin progress tahap, nama langkah, satu butang Mula.
export function nextCard(nx, big) {
  if (!nx) return '';
  const t = TAHAP[nx.tahap], d = tahapDone(t);
  return `<button class="next-card ${big ? 'big' : ''}" data-act="pathnext">
    <span class="nc-ring">${ring(d, t.steps.length)}<b>${nx.tahap + 1}</b></span>
    <span class="nc-txt"><small>Tahap ${nx.tahap + 1}: ${esc(t.name)}, ${d}/${t.steps.length} siap</small><b>${esc(nx.name)}</b><span>${esc(nx.desc)}</span></span>
    <span class="btn cta">${icon('f-play')}Mula</span></button>`;
}

export default {
  id: 'laluan', tab: 'laluan', board: false,
  match: (h) => (h === 'laluan' ? '' : null),
  render() {
    const nx = nextStep(), from = startAt();
    const all = TAHAP.reduce((a, t) => a + t.steps.length, 0), done = TAHAP.reduce((a, t) => a + tahapDone(t), 0);
    const tahap = TAHAP.map((t, i) => {
      const d = tahapDone(t), open = nx ? nx.tahap === i : false;
      return `<section class="tahap ${open ? 'open' : ''} ${d === t.steps.length ? 'full' : ''}">
        <header><span class="tahap-n">${i + 1}</span><div><h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p></div><span class="tahap-c">${d}/${t.steps.length}</span></header>
        <ol class="steplist">${t.steps.map((s) => stepRow(s, nx, i < from)).join('')}</ol></section>`;
    }).join('');
    return `<section class="page path">
      <header class="page-head"><h1>Laluan belajar</h1><p class="kpi"><b>${done}</b><span>dari ${all} langkah siap</span></p>
        <p>Ikut dari atas ke bawah. Langkah yang ada butang <b>Mula</b> ialah langkah kau sekarang.</p></header>
      ${nx ? nextCard(nx, false) : '<div class="next-card done"><span class="nc-txt"><b>Semua langkah siap.</b><span>Teruskan puzzle dan main game setiap hari.</span></span></div>'}
      <div class="start-pick"><span>Mula dari:</span><div class="seg">${START.map((s) => `<button data-act="start" data-v="${s.v}" aria-pressed="${(store.start || 'zero') === s.v}">${esc(s.name)}</button>`).join('')}</div></div>
      ${tahap}
    </section>`;
  },
};
