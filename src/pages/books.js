// Buku Masta Chess (#buku): 5 e-book catur dalam Bahasa Melayu. Beli dan baca di laman buku (SITE).
// Kemas kini senarai ni bila ada buku baru atau harga berubah. Cover dilukis dengan CSS supaya jalan offline.
import { esc } from '../core/util.js';
import { icon, pieceIc } from '../core/ui.js';
import logoKnight from '../assets/logo-knight.png';

const SITE = 'https://bukucatur.asyrafdev.workers.dev';
const PRICE = 'RM4.99';
// Ikut tahap, dari budak sampai lanjutan.
const BOOKS = [
  { slug: 'jom-main-catur', title: 'Jom Main Catur!', sub: 'Untuk budak 7 hingga 12 tahun', level: 'Budak', pages: 117, piece: 'pawn', tone: 'orange',
    blurb: 'Ayat mudah dan banyak gambar. Cara setiap piece jalan, kenapa setiap move dibuat, cara berfikir, dan kisah semua juara dunia.',
    app: [['laluan', 'Laluan: Kenal papan dan piece'], ['juara', 'Game juara dunia']] },
  { slug: 'catur-dari-kosong', title: 'Catur: Dari Kosong ke 1200', sub: 'Panduan lengkap pemula', level: 'Pemula', pages: 221, piece: 'knight', tone: 'gold', tag: 'Paling laris',
    blurb: 'Panduan lengkap untuk yang baru mula: 17 bab, lebih 180 rajah berwarna, dan silibus mengajar 12 sesi.',
    app: [['puzzle', 'Puzzle ikut tema'], ['endgame', 'Endgame level 1 dan 2']] },
  { slug: 'juara-catur-di-sekolah', title: 'Juara Catur di Sekolah', sub: 'Untuk pelajar sekolah rendah dan menengah', level: 'Pelajar sekolah', pages: 191, piece: 'rook', tone: 'green', tag: 'Baru',
    blurb: 'Untuk menang pertandingan sekolah: cara kira dan buat plan, repertoire opening dengan jawapan untuk setiap balasan lawan, middlegame dan endgame. Tip paling penting: jangan blunder.',
    app: [['opening', 'Course opening 5 level'], ['semak', 'Semak bahaya']] },
  { slug: 'sistem-3x3-catur', title: 'Sistem 3×3 Catur', sub: '9 prinsip untuk menang dari opening sampai endgame', level: 'Pertengahan', pages: 277, piece: 'bishop', tone: 'sky', tag: 'Baru',
    blurb: 'Tiga prinsip untuk setiap fasa. Opening: kawal tengah, keluarkan piece, castle. Middlegame: serang kelemahan, aktifkan piece, halang plan lawan. Endgame: serang pawn, aktifkan king, passed pawn.',
    app: [['laluan', 'Laluan: Middlegame dan strategi'], ['endgame', 'Course endgame']] },
  { slug: 'think-like-a-grandmaster', title: 'Think Like a Grandmaster', sub: 'Catur lanjutan, 1200 ke 2000', level: 'Lanjutan', pages: 179, piece: 'king', tone: 'violet',
    blurb: 'Catur lanjutan untuk pemain sekitar 1200 yang nak naik ke 2000. Belajar cara pemain kuat berfikir.',
    app: [['analisis', 'Papan analisis'], ['endgame', 'Endgame level 3 hingga 5']] },
];

const cover = (b) => `<span class="bk-cover bk-${b.tone}" aria-hidden="true">
    <span class="bk-top"><img src="${logoKnight}" alt=""><i>Masta Chess</i></span>
    <b>${esc(b.title)}</b>
    <span class="bk-piece">${pieceIc(b.piece, 'white')}</span>
    <small>${esc(b.level)}</small></span>`;
const ext = (path, label, cls = 'btn') => `<a class="${cls}" href="${SITE}${path}" target="_blank" rel="noopener">${label}</a>`;

export default {
  id: 'books', tab: 'buku', board: false,
  match: (h) => (h === 'buku' ? '' : null),
  render() {
    const cards = BOOKS.map((b, i) => `<article class="bk-card">
      ${cover(b)}
      <div class="bk-body">
        <p class="bk-step">Tahap ${i + 1}: ${esc(b.level)}${b.tag ? ` <span class="tag ${b.tag === 'Baru' ? 'soft' : 'pick-tag'}">${esc(b.tag)}</span>` : ''}</p>
        <h2>${esc(b.title)}</h2>
        <p class="bk-sub">${esc(b.sub)}</p>
        <p class="bk-blurb">${esc(b.blurb)}</p>
        <p class="bk-meta"><span>${b.pages} muka surat</span><span>PDF dan EPUB</span><span>${PRICE}</span></p>
        <p class="bk-app">${icon('f-play')}<span>Latih dalam app: ${b.app.map(([h, n]) => `<a href="#${h}">${esc(n)}</a>`).join(', ')}</span></p>
        <div class="row">${ext(`/e/${b.slug}`, `Tengok buku${icon('next')}`, 'btn primary')}</div>
      </div></article>`).join('');
    return `<section class="page books">
      <header class="page-head"><h1>Buku Masta Chess</h1>
        <p>Lima e-book catur dalam Bahasa Melayu, dari budak 7 tahun sampai rating 2000. Baca dalam phone, atau muat turun PDF dan EPUB. Satu akaun untuk semua buku.</p></header>
      <div class="bk-bundle">
        <div><b>Pakej 3 e-book: dari kosong sampai 2000</b><span>RM10, harga asal RM14.97. Jimat RM4.97.</span></div>
        ${ext('/e/pakej-3-catur', `Tengok pakej${icon('next')}`, 'btn cta')}
      </div>
      <div class="bk-list">${cards}</div>
      <div class="bk-owned">
        <div><b>Dah beli?</b><span>Log masuk dengan email yang kau guna masa beli. Buku yang kau beli ada dalam Buku saya.</span></div>
        <div class="row">${ext('/masuk', 'Log masuk', 'btn primary')}${ext('/buku', 'Buku saya')}</div>
      </div>
      <p class="hint">Butang buku buka laman ${esc(SITE.replace('https://', ''))} dalam browser. Beli di Shopee? ${ext('/#soalan', 'Tengok Soalan lazim', 'link')} untuk cara baca.</p>
    </section>`;
  },
};
