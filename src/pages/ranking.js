// Ranking puzzle (#ranking): top pemain ikut rating puzzle, dan yang naik paling banyak minggu ni.
// Data dari Supabase (supabase/ranking.sql, fungsi leaderboard). Tunjuk username je, bukan nama atau no phone.
// Masuk ranking: log masuk, main sebagai pemain dalam akaun, dan sekurang-kurangnya MIN puzzle Rating.
import { esc } from '../core/util.js';
import { store, save, weekKey } from '../core/store.js';
import { render } from '../core/app.js';
import { icon } from '../core/ui.js';
import { session, activeLink, leaderboard, rankCache, flush } from '../core/cloud.js';

const MIN = 20; // sama dengan supabase/ranking.sql
const R = { tab: 'top', busy: false, err: '', data: rankCache() };

async function load(force) {
  if (R.busy) return;
  if (!force && R.data && Date.now() - (R.data.at || 0) < 60000) return;
  R.busy = true; R.err = ''; render();
  try { R.data = await leaderboard(); }
  catch (e) { R.err = e.code === 'net' ? 'Takde internet. Ini senarai terakhir yang disimpan.' : 'Ranking tak dapat dibuka sekarang. Cuba lagi kejap lagi.'; }
  R.busy = false; render();
}

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'baru tadi' : m < 60 ? `${m} minit lepas` : m < 1440 ? `${Math.round(m / 60)} jam lepas` : `${Math.round(m / 1440)} hari lepas`;
};

// Rating naik minggu ni untuk pemain dalam device ni (sama kiraan dengan summary dalam cloud.js).
const myUp = () => { const z = store.pz || {}; return z.wk && z.wk.k === weekKey() ? z.r - z.wk.r0 : 0; };

function meCard() {
  const z = store.pz || { r: 1000, n: 0 };
  const up = myUp();
  const rate = `<div class="rk-me-r"><b>${z.r}</b><span>rating puzzle kau</span>${up ? `<em class="${up > 0 ? 'up' : 'down'}">${up > 0 ? '+' : ''}${up} minggu ni</em>` : ''}</div>`;
  if (!session()) {
    return `<div class="rk-me">${rate}<p>Ranking untuk pemain yang ada akaun. Daftar percuma guna no phone, progress kau dibawa sekali.</p>
      <div class="row"><a class="btn primary" href="#daftar">Daftar dan masuk ranking</a><a class="btn" href="#masuk">Log masuk</a></div></div>`;
  }
  const link = activeLink();
  if (!link) {
    return `<div class="rk-me">${rate}<p>Pilih pemain dalam akaun kau dulu. Ranking ikut pemain, bukan device.</p><div class="row"><a class="btn primary" href="#akaun">Pilih pemain</a></div></div>`;
  }
  if (store.hideRank) {
    return `<div class="rk-me">${rate}<p>@${esc(link.user)} disorok dari ranking. Orang lain tak nampak kau dalam senarai.</p><div class="row"><button class="btn primary" data-act="rkshow">Tunjuk aku dalam ranking</button></div></div>`;
  }
  if ((z.n || 0) < MIN) {
    const left = MIN - (z.n || 0);
    return `<div class="rk-me">${rate}<p>Lagi <b>${left} puzzle Rating</b> untuk masuk ranking. Rating perlu beberapa puzzle dulu baru tepat.</p>
      <div class="meter"><i style="width:${Math.round(((z.n || 0) / MIN) * 100)}%"></i></div><div class="row"><a class="btn primary" href="#puzzle">${icon('f-puzzle')}Main puzzle</a></div></div>`;
  }
  const me = R.data && R.data.kid === link.kid ? R.data.me : null;
  const rank = me && me.rank;
  return `<div class="rk-me">${rate}<p>${rank ? `@${esc(link.user)} nombor <b>${rank}</b> dari ${R.data.players} pemain.` : `@${esc(link.user)} dalam ranking. Tekan Muat semula untuk tengok kedudukan.`} ${rank > 1 ? 'Selesaikan puzzle Rating untuk naik.' : rank === 1 ? 'Kau nombor satu. Pertahankan!' : ''}</p>
    <div class="row"><a class="btn primary" href="#puzzle">${icon('f-puzzle')}Main puzzle</a></div></div>`;
}

function list() {
  const d = R.data;
  if (!d) return R.busy ? '<p class="hint">Tengah buka ranking...</p>' : '';
  const link = activeLink();
  const mine = link && !store.hideRank ? link.user : '';
  const rows = (R.tab === 'week' ? d.week : d.top) || [];
  if (!rows.length) {
    return `<p class="rk-empty">${R.tab === 'week' ? 'Belum ada yang naik minggu ni. Main puzzle Rating dan jadi yang pertama!' : 'Belum ada pemain dalam ranking. Jadi yang pertama!'}</p>`;
  }
  return `<ol class="rk-list">${rows.map((x, i) => `<li class="${x.u === mine ? 'me' : ''} ${i < 3 ? 'p' + (i + 1) : ''}">
    <span class="rk-no">${i + 1}</span>
    <span class="rk-u"><b>@${esc(x.u)}${x.pro ? `<i class="rk-pro" title="Masta Pro">${icon('f-crown')}</i>` : ''}</b><small>${x.n} puzzle${x.up > 0 && R.tab !== 'week' ? ` · +${x.up} minggu ni` : ''}</small></span>
    <span class="rk-r">${R.tab === 'week' ? `<b class="up">+${x.up}</b><small>${x.r}</small>` : `<b>${x.r}</b>${x.up > 0 ? `<small class="up">+${x.up}</small>` : ''}`}</span>
  </li>`).join('')}</ol>`;
}

export default {
  id: 'ranking', tab: 'ranking', board: false,
  match: (h) => (h === 'ranking' ? '' : null),
  enter() { R.data = R.data || rankCache(); load(); },
  render() {
    const d = R.data;
    const link = activeLink();
    return `<section class="page ranking">
      <header class="page-head"><h1>Ranking puzzle</h1>
        <p>Semua pemain mula dengan rating 1000. Selesaikan puzzle Rating untuk naik, salah sikit turun. Masuk ranking lepas ${MIN} puzzle.</p></header>
      ${meCard()}
      <div class="seg rk-tabs">${[['top', 'Tertinggi'], ['week', 'Naik minggu ni']].map(([k, n]) => `<button data-act="rktab" data-v="${k}" aria-pressed="${R.tab === k}">${n}</button>`).join('')}</div>
      ${R.err ? `<p class="rk-err">${esc(R.err)}</p>` : ''}
      ${list()}
      <p class="hint rk-foot">${R.tab === 'week' ? 'Minggu baru mula setiap Isnin. ' : ''}${d && d.at ? `Dikemas kini ${ago(d.at)}. ` : ''}<button class="link" data-act="rkload" ${R.busy ? 'disabled' : ''}>${R.busy ? 'Tengah muat...' : 'Muat semula'}</button></p>
      <p class="hint">Ranking tunjuk username je, bukan nama atau no phone.${link && !store.hideRank ? ' <button class="link" data-act="rkhide">Sorok aku dari ranking</button>' : ''}</p>
    </section>`;
  },
  actions: {
    rktab(el) { R.tab = el.dataset.v === 'week' ? 'week' : 'top'; render(); },
    rkload() { load(true); },
    rkhide() { store.hideRank = true; save(); flush(true).catch(() => {}).finally(() => load(true)); render(); },
    rkshow() { store.hideRank = false; save(); flush(true).catch(() => {}).finally(() => load(true)); render(); },
  },
};
