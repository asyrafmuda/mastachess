// PWA: service worker (jalan offline) dan butang install ke phone.
// Cuma aktif bila app dibuka dari laman web yang ada manifest (build dist/web), bukan fail HTML tunggal.
import { store, save } from './store.js';
import { icon } from './ui.js';

export const pwa = { prompt: null, rerender: null };
const hasManifest = () => !!document.querySelector('link[rel="manifest"]');
export const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const canInstall = () => hasManifest() && !standalone() && (!!pwa.prompt || isIOS());

export async function install() {
  if (!pwa.prompt) return;
  pwa.prompt.prompt();
  try { await pwa.prompt.userChoice; } catch (e) { /* tak apa */ }
  pwa.prompt = null;
  if (pwa.rerender) pwa.rerender();
}

// Kad kecil di Utama. Android/desktop: butang Install. iPhone: cara tambah ke Home Screen.
export function installCard(force) {
  if (!canInstall() || (store.noInstall && !force)) return '';
  const body = pwa.prompt
    ? `<button class="btn primary" data-act="install">${icon('download')}Install</button>`
    : '<small>Kat iPhone: buka dalam Safari, tekan butang Share, lepas tu pilih "Add to Home Screen".</small>';
  return `<div class="install-card">${icon('download')}<span><b>Install Masta Chess kat phone</b><small>Buka terus dari home screen, jalan tanpa internet.</small></span>${body}${force ? '' : '<button class="btn small ghost" data-act="noinstall">Tutup</button>'}</div>`;
}
export const hideInstall = () => { store.noInstall = true; save(); };

export function initPwa(rerender) {
  pwa.rerender = rerender;
  if (!hasManifest()) return;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pwa.prompt = e; rerender(); });
  addEventListener('appinstalled', () => { pwa.prompt = null; rerender(); });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}
