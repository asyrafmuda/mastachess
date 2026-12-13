// Helper kecil yang dipakai semua page.
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const $ = (s, root = document) => root.querySelector(s);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const cgColor = (c) => (c === 'w' ? 'white' : 'black');
export const sideName = (c) => (c === 'w' ? 'Putih' : 'Hitam');
export const uciMove = (g, u) => g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
export const pct = (a, b) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
