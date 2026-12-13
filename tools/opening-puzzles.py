# Puzzle ikut opening repertoire: tapis database puzzle Lichess ikut OpeningTags.
# Jalan dari folder projek: python3 tools/opening-puzzles.py (perlu data/lichess_db_puzzle.csv.zst dan pip install zstandard).
import csv, io, json, zstandard, sys
TAGS = {
 'rep-london': ['London_System'], 'rep-italian': ['Italian_Game'], 'rep-ruy': ['Ruy_Lopez'],
 'rep-qg': ['Queens_Gambit', 'Slav_Defense'], 'rep-scotch': ['Scotch_Game'], 'rep-vienna': ['Vienna_Game'],
 'rep-caro': ['Caro-Kann_Defense'], 'rep-qgd': ['Queens_Gambit_Declined'], 'rep-sic': ['Sicilian_Defense'],
 'rep-fr': ['French_Defense'], 'rep-kid': ['Kings_Indian_Defense'], 'rep-scan': ['Scandinavian_Defense'],
 # Ditambah Dis 2026. Untuk opening ni, tag kena sama dengan nama keluarga opening (bukan sebahagian nama),
 # supaya 'Slav_Defense' tak ambil 'Semi-Slav_Defense'.
 'rep-eng': ['English_Opening'], 'rep-kg': ['Kings_Gambit'], 'rep-alapin': ['Sicilian_Defense_Alapin_Variation'],
 'rep-kia': ['Kings_Indian_Attack'], 'rep-slav': ['Slav_Defense'], 'rep-pirc': ['Pirc_Defense'], 'rep-dutch': ['Dutch_Defense'],
 'rep-e5': ['Italian_Game', 'Ruy_Lopez', 'Scotch_Game', 'Four_Knights_Game', 'Vienna_Game', 'Kings_Gambit_Accepted'],
}
EXACT = {'rep-eng', 'rep-kg', 'rep-alapin', 'rep-kia', 'rep-slav', 'rep-pirc', 'rep-dutch', 'rep-e5'}
def has(cat, ops, tags):
    if cat not in EXACT: return any(t in ops for t in tags)
    toks = ops.split()
    return any(k == t or k.startswith(t + '_') for k in toks for t in tags)
HERO = {'rep-london':'w','rep-italian':'w','rep-ruy':'w','rep-qg':'w','rep-scotch':'w','rep-vienna':'w','rep-caro':'b','rep-qgd':'b','rep-sic':'b','rep-fr':'b','rep-kid':'b','rep-scan':'b',
        'rep-eng':'w','rep-kg':'w','rep-alapin':'w','rep-kia':'w','rep-slav':'b','rep-pirc':'b','rep-dutch':'b','rep-e5':'b'}
cand = {k: [] for k in TAGS}
f = open('data/lichess_db_puzzle.csv.zst', 'rb')
r = csv.reader(io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(f), encoding='utf-8'))
head = next(r)
n = 0
for row in r:
    n += 1
    pid, fen, moves, rating, rd, pop, plays, themes, url, ops = row[:10]
    if not ops: continue
    rating, rd, pop, plays = int(rating), int(rd), int(pop), int(plays)
    if pop < 85 or plays < 500 or rd > 90 or rating < 600 or rating > 1900: continue
    parts = fen.split(' ')
    solver = 'b' if parts[1] == 'w' else 'w'
    full = int(parts[5])
    if full > 28: continue
    for cat, tags in TAGS.items():
        if solver != HERO[cat]: continue
        if has(cat, ops, tags):
            if cat == 'rep-qg' and 'Queens_Gambit_Declined' not in ops and 'Queens_Gambit_Accepted' not in ops and 'Slav_Defense' not in ops and 'Queens_Gambit' not in ops: continue
            cand[cat].append((rating, pid, fen, moves, themes, ops, pop, plays))
print('rows', n, {k: len(v) for k, v in cand.items()})

# Pilih 10 satu opening: 3 senang, 4 sederhana, 3 susah. Paling popular dan paling banyak dimain dulu.
out = {}
for cat, L in cand.items():
    L.sort(key=lambda x: -(x[6] * min(x[7], 20000)))
    sel, seen = [], set()
    for lo, hi, k in [(650, 1100, 3), (1100, 1450, 4), (1450, 1850, 3)]:
        got = 0
        for r in L:
            if not (lo <= r[0] < hi) or r[1] in seen or len(r[3].split()) > 8: continue
            sel.append(r); seen.add(r[1]); got += 1
            if got == k: break
    out[cat] = sorted(sel, key=lambda x: x[0])
lines = ["// Puzzle dari game sebenar yang mula dengan setiap opening repertoire (Lichess, CC0, ikut OpeningTags).",
         "// Dijana oleh tools/opening-puzzles.py. Format sama macam puzzles.js: id|fen|moves|rating|tema (dipisah titik).",
         "export const OPZ = {"]
for cat, sel in out.items():
    rows = "\\n".join(f"{p[1]}|{p[2]}|{p[3]}|{p[0]}|{'.'.join(p[4].split())}" for p in sel)
    lines.append(f"  '{cat}': `{rows}`,")
lines.append("};")
open('src/opening-puzzles.js', 'w').write("\n".join(lines) + "\n")
print('ditulis src/opening-puzzles.js')
