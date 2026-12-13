// Suara cikgu (English) guna speechSynthesis browser. Kalau takde suara, cikgu guna teks je.
import { store } from './store.js';

export const V = { list: [] };
export function loadVoices() { try { V.list = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)); } catch (e) { V.list = []; } }
export const pickVoice = () => V.list.find((v) => v.name === store.coach.vname) || V.list.find((v) => /Microsoft/i.test(v.name) && /Natural|Online/i.test(v.name)) || V.list.find((v) => /Microsoft/i.test(v.name)) || V.list.find((v) => /Samantha|Daniel|Google US English/i.test(v.name)) || V.list[0] || null;

export function speak(text) {
  if (!store.coach.voice || !('speechSynthesis' in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  } catch (e) { /* takde suara, teks je */ }
}
export function stopSpeaking() { try { window.speechSynthesis.cancel(); } catch (e) { /* tak apa */ } }

export function sanSpeak(san) {
  const tail = san.includes('#') ? ', checkmate' : san.includes('+') ? ', check' : '';
  if (/^O-O-O/.test(san)) return 'castles queenside' + tail;
  if (/^O-O/.test(san)) return 'castles kingside' + tail;
  const N = { N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  let s = san.replace(/[+#]/g, ''), promo = '';
  const pm = s.match(/=([NBRQ])/);
  if (pm) { promo = ', promoting to a ' + N[pm[1]]; s = s.replace(/=[NBRQ]/, ''); }
  const m = s.match(/^([NBRQK])?([a-h]?[1-8]?)(x)?([a-h])([1-8])$/);
  if (!m) return san;
  const sq = `${m[4].toUpperCase()} ${m[5]}`;
  const who = m[1] ? N[m[1]] : 'pawn';
  return `${who}${m[3] ? ' takes ' : ' to '}${sq}${promo}${tail}`;
}
