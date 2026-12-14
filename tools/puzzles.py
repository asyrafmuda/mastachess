# Langkah 2 (lepas tools/puzzles-scan.py): python3 tools/puzzles.py
# Pilih set akhir: puzzle ikut rating (untuk mod rating) + stage ikut tema (10 level x 10 puzzle).
import json, random, re, sys
random.seed(11)
D = json.load(open('data/pools.json'))
old = open('src/puzzles.js').read()
old_lines = [l for l in re.search(r'`([^`]*)`', old, re.S).group(1).strip().split('\n') if l.count('|') >= 4]
# Fail lama mungkin dah guna kod tema: tukar balik jadi nama.
m = re.search(r'PUZZLE_THEMES = (\[[^\]]*\])', old)
if m:
    T0 = json.loads(m.group(1))
    def dec(l):
        a = l.split('|'); a[4] = ' '.join(T0[int(x, 36)] for x in a[4].split('.') if x); return '|'.join(a)
    old_lines = [dec(l) for l in old_lines]
STAGES = [
  ('Checkmate', [('mateIn1', 'Mate dalam 1'), ('mateIn2', 'Mate dalam 2'), ('mateIn3', 'Mate dalam 3'), ('backRankMate', 'Back rank mate'), ('smotheredMate', 'Smothered mate'), ('doubleCheck', 'Double check')]),
  ('Taktik asas', [('hangingPiece', 'Hanging piece'), ('fork', 'Fork'), ('pin', 'Pin'), ('skewer', 'Skewer'), ('discoveredAttack', 'Discovered attack'), ('trappedPiece', 'Trapped piece')]),
  ('Taktik lanjut', [('sacrifice', 'Sacrifice'), ('deflection', 'Deflection'), ('attraction', 'Attraction'), ('capturingDefender', 'Capture the defender'), ('intermezzo', 'Intermezzo'), ('xRayAttack', 'X-ray'), ('quietMove', 'Quiet move')]),
  ('Endgame dan bertahan', [('promotion', 'Promote'), ('pawnEndgame', 'Pawn endgame'), ('rookEndgame', 'Rook endgame'), ('endgame', 'Endgame'), ('defensiveMove', 'Defensive move')]),
]
chosen = {}
def add(rec): chosen[rec[0]] = rec
# 1. Ikut rating
for band, L in D['band'].items():
    b = int(band)
    k = len(L) if b <= 6 else 500 if b == 26 else 200 if b == 27 else 800
    for rec in random.sample(L, min(k, len(L))): add(rec)
# 2. Stage: setiap tema 10 level, level 1 paling senang. Sasaran rating naik dari ~600 ke ~2200.
stages = []
for sec, items in STAGES:
    sec_out = []
    for th, name in items:
        P = sorted(D['theme'][th], key=lambda r: r[3])
        lo = max(P[0][3], 500); hi = min(P[-1][3], 2300)
        levels = []
        used = set()
        for lv in range(10):
            a = lo + (hi - lo) * lv / 10; b = lo + (hi - lo) * (lv + 1) / 10
            cand = [r for r in P if a <= r[3] < b and r[0] not in used]
            if len(cand) < 10: cand = sorted([r for r in P if r[0] not in used], key=lambda r: abs(r[3] - (a + b) / 2))[:30]
            pick = sorted(random.sample(cand, min(10, len(cand))), key=lambda r: r[3])
            for r in pick: used.add(r[0]); add(r)
            levels.append([r[0] for r in pick])
        sec_out.append({'theme': th, 'name': name, 'levels': levels})
    stages.append({'name': sec, 'stages': sec_out})
# 3. Puzzle lama kekal (progress tak hilang)
for l in old_lines:
    pid, fen, mv, rating, th = l.split('|')
    if pid not in chosen: chosen[pid] = (pid, fen, mv, int(rating), th)
print('jumlah puzzle', len(chosen))
# Kod tema jadi nombor supaya fail kecil
THEMES = sorted({t for r in chosen.values() for t in r[4].split()})
ix = {t: i for i, t in enumerate(THEMES)}
b36 = lambda n: '0123456789abcdefghijklmnopqrstuvwxyz'[n] if n < 36 else '0123456789abcdefghijklmnopqrstuvwxyz'[n // 36] + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36]
lines = []
for r in sorted(chosen.values(), key=lambda r: r[3]):
    lines.append(f"{r[0]}|{r[1]}|{r[2]}|{r[3]}|{'.'.join(b36(ix[t]) for t in r[4].split())}")
body = '\n'.join(lines)
out = ("// Puzzle dari Lichess puzzle database (CC0, database.lichess.org). Semua dari game sebenar, rating dan tema dari Lichess.\n"
       "// Dipilih yang popular, dah dimainkan 800 kali ke atas dan rating stabil. Dijana oleh tools/puzzles.py, jangan edit tangan.\n"
       "// Format satu baris: id|FEN|move UCI|rating|tema (nombor base36 dalam PUZZLE_THEMES, dipisah titik)\n"
       f"export const PUZZLE_THEMES = {json.dumps(THEMES)};\n"
       f"export const PUZZLES = `{body}`;\n")
open('src/puzzles.js', 'w').write(out)
# Senarai stage (kecil) dalam fail berasingan: page Stage boleh dibuka tanpa tunggu data puzzle penuh dimuat.
open('src/puzzle-stages.js', 'w').write(
    "// Stage puzzle: tema, level dan id puzzle dalam setiap level. Dijana oleh tools/puzzles.py, jangan edit tangan.\n"
    f"export const STAGES = {json.dumps(stages, ensure_ascii=False)};\n")
print('saiz', round(len(out) / 1e6, 2), 'MB', 'tema', len(THEMES))
print('stage', sum(len(s['stages']) for s in stages), 'tema stage,', sum(len(l) for s in stages for st in s['stages'] for l in st['levels']), 'puzzle stage')
