# Jana posisi untuk latihan "Semak bahaya" (src/scan.js) dari puzzle Lichess dalam src/puzzles.js.
#   d = bahaya: piece kau (pihak yang jalan) yang lawan boleh makan dan kau rugi
#   c = peluang: piece lawan yang kau boleh makan dan untung
# Rugi/untung dikira satu langkah: makan, lepas tu boleh balas makan atau tak (move sah sahaja, jadi pin dikira).
#   python3 tools/scan.py   →   tulis src/scan.js
import re, random, chess, os
HERE = os.path.dirname(os.path.abspath(__file__))
random.seed(42)
V = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9}

def wins(b, sq):
    """Senarai serangan yang menang material ke atas piece di sq, oleh pihak yang jalan dalam b. [(dari, ke)]"""
    tgt = b.piece_at(sq)
    out = []
    for m in b.legal_moves:
        if m.to_square != sq or m.promotion: continue
        att = b.piece_at(m.from_square)
        b.push(m)
        back = any(r.to_square == sq for r in b.legal_moves)
        mate = b.is_checkmate()
        b.pop()
        if mate: continue
        if not back or V[att.piece_type] < V[tgt.piece_type]: out.append((chess.square_name(m.from_square), chess.square_name(sq)))
    return out

def danger(b):
    if b.is_check(): return None
    f = b.copy(stack=False); f.turn = not b.turn; f.ep_square = None
    if f.is_check(): return None
    res = {}
    for sq, p in b.piece_map().items():
        if p.color != b.turn or p.piece_type == chess.KING: continue
        w = wins(f, sq)
        if w: res[chess.square_name(sq)] = w[0][0]
    return res

def chance(b):
    if b.is_check(): return None
    res = {}
    for sq, p in b.piece_map().items():
        if p.color == b.turn or p.piece_type == chess.KING: continue
        w = wins(b, sq)
        if w: res[chess.square_name(sq)] = w[0][0]
    return res

src = open(os.path.join(HERE, '..', 'src', 'puzzles.js')).read()
rows = re.findall(r'^([A-Za-z0-9]{5})\|([^|]+)\|([^|]+)\|(\d+)', src, re.M)
random.shuffle(rows)
pick = {'d': [], 'c': [], 'z': []}
for pid, fen, moves, rt in rows:
    if not 700 <= int(rt) <= 1900: continue
    b = chess.Board(fen)
    b.push(chess.Move.from_uci(moves.split()[0]))
    if len(b.piece_map()) < 12: continue
    mode = random.choice('dc')
    ans = danger(b) if mode == 'd' else chance(b)
    if ans is None: continue
    n = len(ans)
    key = 'z' if n == 0 else mode if n <= 3 else None
    if not key: continue
    if len(pick[key]) >= {'d': 180, 'c': 180, 'z': 40}[key]: continue
    pick[key].append(f"{mode}|{b.fen().rsplit(' ', 2)[0]}|{' '.join(k + v for k, v in sorted(ans.items()))}|{pid}")
    if all(len(pick[k]) >= {'d': 180, 'c': 180, 'z': 40}[k] for k in pick): break
allp = pick['d'] + pick['c'] + pick['z']
random.shuffle(allp)
with open(os.path.join(HERE, '..', 'src', 'scan.js'), 'w') as f:
    f.write('// Latihan Semak bahaya: posisi dari puzzle Lichess (CC0), dijana oleh tools/scan.py. Jangan edit tangan.\n')
    f.write('// Format: mod|FEN|jawapan (petak sasaran + petak penyerang, contoh "e5f3")|id puzzle Lichess\n')
    f.write('//   mod d = piece kau yang dalam bahaya, mod c = piece lawan yang kau boleh makan untung.\n')
    f.write('export const SCAN = `' + '\n'.join(allp) + '`;\n')
print({k: len(v) for k, v in pick.items()}, 'total', len(allp))
