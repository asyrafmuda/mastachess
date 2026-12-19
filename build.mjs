// Build Masta Chess. Semua JS, CSS, font, piece dan Stockfish dalam satu fail HTML yang jalan offline.
//   node build.mjs   →   dist/masta-chess.html  satu fail, untuk dikongsi atau buka terus
//                        dist/debug.html        sama, tapi ada window.__app untuk test
//                        dist/web/              versi laman web + PWA (boleh install kat phone). Upload folder ni ke hosting.
//                                               Versi web dipecah: index.html + app-*.js kecil dulu; data puzzle (c-*.js) dan
//                                               Stockfish (stockfish-*.js) dimuat bila perlu, dan disimpan service worker untuk offline.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync } from 'fs';
import { createHash } from 'crypto';
import { execSync } from 'child_process';

// Gambar (logo, hero) dibenam sebagai data URL supaya satu fail cukup.
const bundle = async (debug) => (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', loader: { '.png': 'dataurl', '.webp': 'dataurl' }, define: { __DEBUG__: String(debug) } })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

// Piece cburnett, tapi king tanpa salib dan bishop tanpa tanda tambah (sesuai untuk audience Malaysia).
function pieceCss() {
  const src = readFileSync('node_modules/chessground/assets/chessground.cburnett.css', 'utf8');
  const out = [];
  for (const [sel, fix] of [
    ['king.white', (s) => s.replace('<path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/>', '<path d="M22.5 11.63V9.6"/><circle cx="22.5" cy="7.6" r="2" fill="#fff"/>')],
    ['king.black', (s) => s.replace('<path d="M22.5 11.63V6" stroke-linejoin="miter"/>', '<path d="M22.5 11.63V9.6"/><circle cx="22.5" cy="7.6" r="2" fill="#000"/>').replace('<path d="M20 8h5" stroke-linejoin="miter"/>', '')],
    ['bishop.white', (s) => s.replace('M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5', 'M17.5 26h10M15 30h15M24.3 15.7l-3.6 4.6')],
    ['bishop.black', (s) => s.replace('M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5', 'M17.5 26h10M15 30h15M24.3 15.7l-3.6 4.6')],
  ]) {
    const re = new RegExp(`\\.cg-wrap piece\\.${sel.replace('.', '\\.')}\\s*\\{\\s*background-image:\\s*url\\(['"]?data:image/svg\\+xml;base64,([A-Za-z0-9+/=]+)`);
    const m = src.match(re);
    if (!m) throw new Error('piece tak jumpa: ' + sel);
    const svg = Buffer.from(m[1], 'base64').toString('utf8');
    const fixed = fix(svg);
    if (fixed === svg) throw new Error('piece tak berubah: ' + sel);
    out.push(`.cg-wrap piece.${sel} { background-image: url('data:image/svg+xml;base64,${Buffer.from(fixed).toString('base64')}'); }`);
  }
  return out.join('\n');
}

// Font Poppins standard (latin: 400 biasa, 500 medium, 600 semibold, 700 bold), dibenam supaya jalan offline.
function fontCss() {
  return [400, 500, 600, 700].map((w) => {
    const woff = readFileSync(`node_modules/@fontsource/poppins/files/poppins-latin-${w}-normal.woff2`).toString('base64');
    return `@font-face { font-family: 'Poppins'; font-style: normal; font-display: swap; font-weight: ${w}; src: url(data:font/woff2;base64,${woff}) format('woff2'); }`;
  }).join('\n');
}

const css = [
  readFileSync('node_modules/chessground/assets/chessground.base.css', 'utf8'),
  readFileSync('node_modules/chessground/assets/chessground.cburnett.css', 'utf8'),
  pieceCss(), fontCss(), readFileSync('src/app.css', 'utf8'),
].join('\n');
// Stockfish 19 lite (WASM, satu thread, NNUE kecil): loader JS + fail .wasm. Tak perlu header khas di server.
const SF_JS = 'node_modules/stockfish/bin/stockfish-19-lite-single.js';
const SF_WASM = 'node_modules/stockfish/bin/stockfish-19-lite-single.wasm';
const sf = readFileSync(SF_JS).toString('base64');
const sfWasm = readFileSync(SF_WASM).toString('base64');
const tpl = readFileSync('src/index.tpl.html', 'utf8');
const icon = 'data:image/png;base64,' + readFileSync('src/pwa/icon-192.png').toString('base64');
// Tag tambahan untuk versi web: manifest dan ikon. Bila manifest ada, app daftar service worker dan tunjuk butang Install.
const PWA_HEAD = `<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Masta Chess">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`;
const page = (js, head) => tpl.replace('__ICON__', icon).replace('<!--__HEAD__-->', () => head).replace('/*__CSS__*/', () => css).replace('__SF__', () => sf).replace('__SFW__', () => sfWasm).replace('/*__JS__*/', () => js);

mkdirSync('dist', { recursive: true });
const js = await bundle(false);
for (const [file, html] of [['masta-chess.html', page(js, '')], ['debug.html', page(await bundle(true), '')]]) {
  writeFileSync('dist/' + file, html);
  console.log('built', file, (html.length / 1e6).toFixed(2), 'MB');
}

// Versi web + PWA
const W = 'dist/web/';
rmSync(W, { recursive: true, force: true });
mkdirSync(W, { recursive: true });
const hash = (b) => createHash('sha1').update(b).digest('hex').slice(0, 10);
// JS dipecah (ESM + code splitting): puzzles.js jadi chunk sendiri sebab ia dimuat dengan import().
const wb = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', splitting: true, outdir: W, entryNames: 'app-[hash]', chunkNames: 'c-[hash]', write: false, target: 'es2020', loader: { '.png': 'dataurl', '.webp': 'dataurl' }, define: { __DEBUG__: 'false' }, metafile: true });
const files = [];
let entry = '';
for (const o of wb.outputFiles) {
  const name = o.path.split('/').pop();
  writeFileSync(W + name, o.contents);
  files.push(name);
  if (name.startsWith('app-')) entry = name;
}
// Stockfish: fail sendiri, Worker dimuat terus dari URL (bukan base64 dalam HTML).
// Loader cari .wasm dengan nama sama sebelah dia, jadi dua-dua guna hash yang sama.
const sfBase = `stockfish-${hash(Buffer.concat([readFileSync(SF_JS), readFileSync(SF_WASM)]))}`;
const sfName = sfBase + '.js';
copyFileSync(SF_JS, W + sfName);
copyFileSync(SF_WASM, W + sfBase + '.wasm');
files.push(sfName, sfBase + '.wasm');
const webHead = `${PWA_HEAD}\n<meta name="masta-sf" content="${sfName}">\n<link rel="modulepreload" href="${entry}">`;
const html = tpl.replace('__ICON__', icon).replace('<!--__HEAD__-->', () => webHead).replace('/*__CSS__*/', () => css)
  .replace(/<script type="application\/octet-stream" id="sf-src">__SF__<\/script>\n?/, '')
  .replace(/<script type="application\/octet-stream" id="sf-wasm">__SFW__<\/script>\n?/, '')
  .replace('<script>/*__JS__*/</script>', `<script type="module" src="${entry}"></script>`);
writeFileSync(W + 'index.html', html);
const version = hash(html + files.join());
writeFileSync(W + 'sw.js', readFileSync('src/pwa/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files.map((f) => './' + f))));
writeFileSync(W + 'manifest.webmanifest', JSON.stringify({
  name: 'Masta Chess', short_name: 'Masta Chess', lang: 'ms',
  description: 'Belajar chess dari kosong sampai 1500: pelajaran asas, opening, puzzle, endgame dan main lawan bot. Jalan tanpa internet.',
  start_url: './#utama', scope: './', display: 'standalone', background_color: '#08142B', theme_color: '#08142B',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2));
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'LICENSE.txt']) copyFileSync('src/pwa/' + f, W + f);
// Cloudflare Pages: service worker dan manifest jangan di-cache lama, supaya update sampai cepat.
writeFileSync(W + '_headers', '/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n');
// Source code (syarat lesen GPL): link "Source code" dalam Panduan.
const SRC = ['src', 'tools', 'supabase', 'build.mjs', 'package.json', 'README.md', 'validate.mjs', 'check-basics.mjs'].filter(existsSync);
// logo-full.png dan logo-word.png tak dipakai dalam app, jadi tak masuk zip (jimat ~1 MB).
// src/puzzles.js ialah data (puzzle Lichess, CC0), bukan kod. Data yang sama dihantar dalam chunk c-*.js di site ni,
// dan boleh dijana semula dengan tools/puzzles.py dari database puzzle Lichess. Jadi tak masuk zip (jimat ~0.9 MB).
// tools/buku-*, tools/semak-* dan tools/cari-kritikal.mjs ialah penjana dan isi buku berbayar, bukan kod app. Jangan masuk zip awam.
const SKIP = ['src/assets/logo-full.png', 'src/assets/logo-word.png', 'src/puzzles.js', 'tools/buku-*', 'tools/semak-*', 'tools/cari-kritikal.mjs'].map((f) => `'${f}'`).join(' ');
try { if (existsSync(W + 'source.zip')) rmSync(W + 'source.zip'); execSync(`zip -9 -qr ${W}source.zip ${SRC.join(' ')} -x ${SKIP}`); } catch (e) { console.log('zip takde, source.zip tak dibuat'); }
console.log('built dist/web (PWA), versi', version, '| index.html', (html.length / 1e6).toFixed(2), 'MB,', files.join(', '));
