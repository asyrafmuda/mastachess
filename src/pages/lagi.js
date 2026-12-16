// Page Lagi (#lagi): tab terakhir dalam tab bar bawah kat phone. Akaun, Masta Pro, dan semua page yang tak muat
// dalam tab bar (Ranking, Endgame, Juara, 2 pemain, Game aku, Analisis, Tetapan, Panduan). Kat laptop semua ada dalam sidebar.
import { esc } from '../core/util.js';
import { icon } from '../core/ui.js';
import { profColor } from '../core/store.js';
import { initial, playerName } from '../core/profile.js';
import { session, showPhone, syncState } from '../core/cloud.js';
import { isPro, PRICE, promo, countdown } from '../core/pro.js';
import { installCard } from '../core/pwa.js';

const row = (href, ic, name, sub) => `<a class="lg-row" href="#${href}">${icon(ic)}<span><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span>${icon('next')}</a>`;

function acctCard() {
  const ses = session();
  if (!ses) {
    return `<div class="lg-acct guest"><div class="lg-acct-t">${icon('cloud')}<span><b>Simpan progress dalam akaun</b><small>Daftar percuma guna no phone. Sambung kat device lain, satu akaun untuk satu keluarga.</small></span></div>
      <div class="row"><a class="btn primary" href="#daftar">Daftar percuma</a><a class="btn" href="#masuk">Log masuk</a></div></div>`;
  }
  const st = syncState(), nm = playerName();
  return `<a class="lg-acct" href="#akaun"><span class="avatar" style="background:${profColor()}">${esc(initial())}</span>
    <span><b>${st.linked ? esc(nm || '@' + st.user) : 'Belum pilih pemain'}</b><small>${st.linked ? `@${esc(st.user)} · ` : ''}Akaun ${esc(showPhone(ses.phone))}${isPro() ? ' · PRO' : ''}</small></span>${icon('next')}</a>`;
}

export default {
  id: 'lagi', tab: 'lagi', board: false,
  match: (h) => (h === 'lagi' ? '' : null),
  render() {
    const pro = isPro();
    return `<section class="page lagi">
      <header class="page-head"><h1>Lagi</h1></header>
      ${acctCard()}
      <a class="lg-pro ${pro ? 'on' : ''}" href="#pro">${icon('f-crown')}<span><b>${pro ? 'Masta Pro aktif' : 'Masta Pro'}</b><small>${pro ? 'Semua latihan terbuka untuk semua pemain dalam akaun.' : promo() ? `Harga launch RM${esc(promo().price)} (biasa RM${esc(promo().full)}). Tamat dalam ${countdown()}` : `Buka semua latihan. RM${esc(PRICE())} sekali bayar, seumur hidup.`}</small></span>${icon('next')}</a>
      <h2 class="sec">Latihan</h2>
      <nav class="lg-list">
        ${row('ranking', 'f-chart', 'Ranking puzzle', 'Top pemain dan siapa naik minggu ni')}
        ${row('endgame', 'f-trophy', 'Endgame', 'Course 28 posisi dalam 5 level')}
        ${row('juara', 'f-star', 'Belajar dari juara', 'Game juara dunia, move demi move')}
        ${row('vs', 'f-play', 'VS kawan', 'Main live dengan kawan, guna jam')}
        ${row('duo', 'pawn', '2 pemain', 'Lawan kawan dalam satu phone')}
        ${row('game', 'list', 'Game aku', 'Review dan import game')}
        ${row('analisis', 'search', 'Analisis', 'Move terbaik dan kenapa')}
      </nav>
      <h2 class="sec">Lain-lain</h2>
      <nav class="lg-list">
        ${session() ? row('akaun', 'f-family', 'Akaun', 'Pemain, progress dan log keluar') : ''}
        ${row('profil', 'gear', 'Tetapan', 'Nama, Elo, tema, bunyi, backup')}
        ${row('panduan', 'f-info', 'Panduan', 'Plan latihan ke 1500, install app')}
        ${row('privasi', 'lock', 'Privasi dan terma', '')}
      </nav>
      ${installCard()}
    </section>`;
  },
};
