// Bunyi app, dijana terus dengan Web Audio (takde fail audio, jalan offline).
// sfx('move' | 'opp' | 'capture' | 'castle' | 'check' | 'promote' | 'ok' | 'no' | 'win' | 'lose' | 'draw' | 'start')
// Boleh tutup dalam Tetapan (store.sound = false).
import { store } from './store.js';

let ctx = null, out = null, noise = null;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); } catch (e) { return null; }
    out = ctx.createGain(); out.gain.value = 0.6; out.connect(ctx.destination);
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.3), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// Browser cuma benarkan bunyi lepas pengguna sentuh skrin. Sediakan audio pada sentuhan pertama.
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => { if (store.sound !== false) ac(); }, { capture: true, passive: true });

// Ketukan kayu: hingar pendek melalui penapis + dentum rendah.
function knock(t, { f = 1400, q = 1.2, g = 0.9, dur = 0.07, thump = 160 } = {}) {
  const src = ctx.createBufferSource(); src.buffer = noise;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
  const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(g, t + 0.003); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(env).connect(out); src.start(t); src.stop(t + dur + 0.02);
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(thump, t); o.frequency.exponentialRampToValueAtTime(thump * 0.55, t + 0.08);
  const e2 = ctx.createGain(); e2.gain.setValueAtTime(0.0001, t); e2.gain.exponentialRampToValueAtTime(g * 0.7, t + 0.004); e2.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(e2).connect(out); o.start(t); o.stop(t + 0.1);
}
function tone(t, f, dur, { type = 'sine', g = 0.22, lp = 0 } = {}) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
  const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(g, t + 0.01); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o.connect(env);
  if (lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp; node = node.connect(f2); }
  node.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
const notes = (t, fs, gap, dur, opt) => fs.forEach((f, i) => tone(t + i * gap, f, dur, opt));

const SOUNDS = {
  move: (t) => knock(t),
  opp: (t) => knock(t, { f: 1050, thump: 125, g: 0.8 }),
  capture: (t) => { knock(t, { f: 2300, q: 0.8, g: 1.1, dur: 0.1, thump: 105 }); knock(t + 0.035, { f: 1600, g: 0.55, dur: 0.06, thump: 90 }); },
  castle: (t) => { knock(t); knock(t + 0.11, { f: 1200, thump: 140 }); },
  check: (t) => notes(t + 0.04, [784, 1047], 0.09, 0.16, { g: 0.2 }),
  promote: (t) => notes(t + 0.05, [523, 659, 784, 1047], 0.06, 0.14, { type: 'triangle', g: 0.2 }),
  star: (t) => notes(t, [1319, 1760], 0.06, 0.16, { g: 0.16 }),
  ok: (t) => notes(t, [880, 1319], 0.08, 0.22, { g: 0.2 }),
  no: (t) => tone(t, 140, 0.18, { type: 'square', g: 0.12, lp: 700 }),
  win: (t) => notes(t, [523, 659, 784, 1047], 0.12, 0.3, { type: 'triangle', g: 0.22 }),
  lose: (t) => notes(t, [440, 370, 294], 0.18, 0.34, { type: 'triangle', g: 0.2 }),
  draw: (t) => notes(t, [523, 523], 0.16, 0.22, { type: 'triangle', g: 0.18 }),
  start: (t) => notes(t, [523, 784], 0.1, 0.2, { g: 0.16 }),
};
export function sfx(name) {
  if (store.sound === false || !SOUNDS[name]) return;
  const c = ac();
  if (!c || c.state !== 'running') return;
  try { SOUNDS[name](c.currentTime + 0.01); } catch (e) { /* tak apa */ }
}
