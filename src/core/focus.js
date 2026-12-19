import { Chess } from 'chess.js';

export const dateKey = (d = new Date()) => d.toLocaleDateString('sv');
export function summary(games) {
  const recent = games.filter(g => ['chesscom','lichess'].includes(g.src) &&
    ['1-0','0-1','1/2-1/2'].includes(g.result) && ['w','b'].includes(g.user)).slice(0,20);
  const losses = recent.filter(g => g.result === (g.user === 'w' ? '0-1' : '1-0'));
  const time = losses.filter(g => g.how === 'masa habis').length;
  const mate = losses.filter(g => g.how === 'checkmate').length;
  const focus = time && time >= mate ? 'Urus masa' : mate ? 'Jaga raja' : 'Baca ancaman';
  return {recent, losses, time, mate, focus};
}

// Ask about direct attacks only. A protected piece can still be attacked.
const value = {p:1,n:3,b:3,r:5,q:9};
export function positions(g) {
  if (!g.moves || typeof g.moves !== 'string') return [];
  const c = new Chess(), out = [], sans = g.moves.split(/\s+/).filter(Boolean);
  for (const [i,san] of sans.entries()) {
    let move;
    try { move = c.move(san); } catch { return []; }
    if (c.turn() !== g.user || c.inCheck() || i+1 >= sans.length) continue;
    const hits = c.board().flat().filter(p => p && p.color === g.user && p.type !== 'k' &&
      c.attackers(p.square, move.color).includes(move.to));
    const top = Math.max(...hits.map(p=>value[p.type]));
    if (!(top >= 3)) continue;
    const targets = hits.filter(p=>value[p.type] === top).map(p=>p.square);
    const fen = c.fen(), prefix = sans.slice(0,i+1);
    out.push({fen, prefix, move, targets, id:fen.split(' ').slice(0,2).join(' ')+move.to,
      personal:!!g.src, played:sans[i+1], reply:sans[i+2], priority: g.an?.gr?.[i+1] === 'X' ? 3 : g.an?.gr?.[i+1] === 'M' ? 2 : 1});
  }
  for (const q of out) {
    if(q.reply && q.targets.some(t=>q.reply.includes('x'+t))) q.priority += 5;
  }
  return out;
}
const samples = [
  ['b','e4 e5 Bc4 Bc5 Qf3 f6 c3 Nc6 b4 Nh6'],
  ['w','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3'],
  ['b','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2'],
  ['w','e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bg4 Be2'],
  ['b','e4 d5 exd5 Qxd5 Nc3 Qa5'],
  ['w','d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 a3 Bxc3+'],
  ['b','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4'],
  ['w','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 h6 Bh4']
];
export function deck(recent, history) {
  const pool = new Map();
  const add = q => { if (!pool.has(q.id) || (q.personal && q.priority > pool.get(q.id).priority)) pool.set(q.id,q); };
  for (const g of recent.slice(0,6)) positions(g).forEach(add);
  for (const [user,moves] of samples) positions({user,moves}).forEach(add);
  const rank = q => {
    const r = history[q.id];
    return (r?.miss ? 100 : r ? -40 : 0) + (q.personal ? 12 : 0) + q.priority + Math.random();
  };
  return [...pool.values()]
    .map(q=>({q,n:rank(q)})).sort((a,b)=>b.n-a.n).slice(0,5).map(x=>x.q);
}
export function record(log,id,ok,seconds,day=dateKey()) {
  log.cards[id]={miss:!ok,day};
  const row=log.days[day] ||= {count:0,correct:0,seconds:0};
  row.count++; row.correct+=Number(ok); row.seconds+=seconds;
  for(const [obj,max] of [[log.days,30],[log.cards,120]]) {
    const keys=Object.keys(obj);
    for(const k of keys.slice(0,Math.max(0,keys.length-max))) delete obj[k];
  }
}
