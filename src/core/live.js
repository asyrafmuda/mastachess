// Supabase Realtime (WebSocket, protokol Phoenix) untuk VS: bila game atau cabaran berubah di server, app terus tahu.
// Satu sambungan sahaja, dibuka masa page VS terbuka. Server hantar perubahan jadual vs_games yang parent ni boleh baca
// (game anak sendiri, ikut RLS dalam supabase/vs.sql).
// Realtime cuma mempercepat: page VS tetap tanya server sendiri (lebih kerap bila Realtime tak bersambung), jadi game
// tetap jalan walaupun WebSocket disekat atau terputus.
import { SB_URL, SB_KEY, accessToken, session } from './cloud.js';

const TOPIC = 'realtime:masta-vs';
const L = { ws: null, state: 'off', ref: 0, joinRef: '', hb: 0, tok: 0, retry: 0, timer: 0, subs: new Set() };

export const liveOk = () => L.state === 'joined';
const tell = (ev) => { for (const fn of [...L.subs]) { try { fn(ev); } catch (e) { /* page lain */ } } };
const setState = (s) => { if (L.state !== s) { L.state = s; tell({ type: 'state', ok: s === 'joined' }); } };
const send = (topic, event, payload) => {
  if (!L.ws || L.ws.readyState !== 1) return '';
  const ref = String(++L.ref);
  L.ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: topic === TOPIC ? L.joinRef : undefined }));
  return ref;
};

function stop() {
  clearInterval(L.hb); clearInterval(L.tok); clearTimeout(L.timer);
  L.hb = 0; L.tok = 0; L.timer = 0;
  const ws = L.ws;
  L.ws = null;
  if (ws) { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; try { ws.close(); } catch (e) { /* tak apa */ } }
  setState('off');
}
function later() {
  stop();
  if (!L.subs.size) return;
  // Cuba sambung semula: 2, 4, 8 ... paling lama 30 saat.
  const wait = Math.min(30000, 2000 * 2 ** Math.min(L.retry++, 4));
  L.timer = setTimeout(connect, wait);
}

async function join() {
  let t;
  try { t = await accessToken(); } catch (e) { later(); return; }
  if (!L.ws || L.ws.readyState !== 1) return;
  L.joinRef = String(++L.ref);
  L.ws.send(JSON.stringify({
    topic: TOPIC, event: 'phx_join', ref: L.joinRef, join_ref: L.joinRef,
    payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '', enabled: false }, postgres_changes: [{ event: '*', schema: 'public', table: 'vs_games' }], private: false }, access_token: t },
  }));
}

function connect() {
  if (L.ws || !L.subs.size || !session() || typeof WebSocket !== 'function') return;
  setState('connecting');
  let ws;
  try { ws = new WebSocket(`${SB_URL.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(SB_KEY)}&vsn=1.0.0`); }
  catch (e) { later(); return; }
  L.ws = ws;
  ws.onopen = () => {
    join();
    L.hb = setInterval(() => send('phoenix', 'heartbeat', {}), 25000);
    // Token tamat setiap sejam: hantar token baru setiap 10 minit (cloud.js perbaharui bila perlu).
    L.tok = setInterval(async () => { try { const t = await accessToken(); send(TOPIC, 'access_token', { access_token: t }); } catch (e) { /* cuba lagi nanti */ } }, 600000);
  };
  ws.onmessage = (m) => {
    let j;
    try { j = JSON.parse(m.data); } catch (e) { return; }
    if (j.topic !== TOPIC) return;
    if (j.event === 'phx_reply' && j.ref === L.joinRef) {
      if (j.payload && j.payload.status === 'ok') { L.retry = 0; setState('joined'); } else later();
    } else if (j.event === 'postgres_changes') {
      const rec = j.payload && j.payload.data && (j.payload.data.record || j.payload.data.old_record);
      if (rec && rec.id) tell({ type: 'change', rec });
    } else if (j.event === 'system' && j.payload && j.payload.status === 'error') {
      later();
    } else if (j.event === 'phx_error' || j.event === 'phx_close') {
      later();
    }
  };
  ws.onclose = () => later();
  ws.onerror = () => later();
}

// Dengar perubahan VS. fn({ type: 'change', rec }) atau fn({ type: 'state', ok }). Pulang fungsi untuk berhenti dengar.
export function liveOn(fn) {
  L.subs.add(fn);
  connect();
  return () => {
    L.subs.delete(fn);
    if (!L.subs.size) { stop(); L.retry = 0; }
  };
}
// Phone tidur atau internet putus: sambung semula bila kembali.
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { if (L.subs.size && !L.ws) { L.retry = 0; connect(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && L.subs.size && (!L.ws || L.ws.readyState > 1)) { stop(); L.retry = 0; connect(); }
  });
}
