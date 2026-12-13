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
 # Kumpulan 1 dari senarai course chess.com. Lichess panggil Petrov "Russian Game".
 'rep-osic': ['Sicilian_Defense_Najdorf_Variation', 'Sicilian_Defense_Dragon_Variation', 'Sicilian_Defense_Classical_Variation',
              'Sicilian_Defense_Richter-Rauzer_Variation', 'Sicilian_Defense_Lasker-Pelikan_Variation', 'Sicilian_Defense_Taimanov_Variation',
              'Sicilian_Defense_Kan_Variation', 'Sicilian_Defense_Accelerated_Dragon', 'Sicilian_Defense_Scheveningen_Variation',
              'Sicilian_Defense_Open', 'Sicilian_Defense_Four_Knights_Variation', 'Sicilian_Defense_Paulsen_Variation', 'Sicilian_Defense_Kalashnikov_Variation'],
 'rep-xcaro': ['Caro-Kann_Defense_Advance_Variation'], 'rep-xfr': ['French_Defense_Advance_Variation'], 'rep-xscan': ['Scandinavian_Defense'],
 'rep-4kn': ['Four_Knights_Game', 'Three_Knights_Opening'], 'rep-pet': ['Russian_Game', 'Petrovs_Defense'],
 'rep-qga': ['Queens_Gambit_Accepted'], 'rep-nimzo': ['Nimzo-Indian_Defense'],
 # Kumpulan 2. Tag Lichess cuma ada nama opening dan variasi, jadi Two Knights ambil semua game Two Knights.
 'rep-2kn': ['Italian_Game_Two_Knights_Defense'], 'rep-bish': ['Bishops_Opening'], 'rep-reti': ['Reti_Opening'],
 'rep-xpet': ['Russian_Game', 'Petrovs_Defense'], 'rep-xale': ['Alekhine_Defense'], 'rep-xphil': ['Philidor_Defense'],
 'rep-xpirc': ['Pirc_Defense', 'Modern_Defense'], 'rep-ale': ['Alekhine_Defense'],
 # Kumpulan 3.
 'rep-xengl': ['Englund_Gambit'], 'rep-xnimzo': ['Nimzo-Indian_Defense'], 'rep-xkid': ['Kings_Indian_Defense', 'Grunfeld_Defense'],
 'rep-phil': ['Philidor_Defense'], 'rep-stein': ['Ruy_Lopez_Steinitz_Defense'],
 'rep-anti': ['Bogo-Indian_Defense', 'Catalan_Opening', 'Queens_Indian_Defense'],
 'rep-xre': ['English_Opening_Kings_English_Variation', 'English_Opening_Four_Knights_System', 'Reti_Opening'],
 'rep-kps': ['Kings_Pawn_Game_Wayward_Queen_Attack', 'Center_Game', 'Danish_Gambit', 'Ponziani_Opening', 'Bishops_Opening'],
 'rep-qps': ['Queens_Pawn_Game_Accelerated_London_System', 'Queens_Pawn_Game_London_System', 'London_System', 'Queens_Pawn_Game_Colle_System',
             'Rapport-Jobava_System', 'Blackmar-Diemer_Gambit', 'Richter-Veresov_Attack', 'Queens_Pawn_Game_Veresov_Attack', 'Queens_Pawn_Game_Levitsky_Attack'],
}
EXACT = {'rep-eng', 'rep-kg', 'rep-alapin', 'rep-kia', 'rep-slav', 'rep-pirc', 'rep-dutch', 'rep-e5',
         'rep-osic', 'rep-xcaro', 'rep-xfr', 'rep-xscan', 'rep-4kn', 'rep-pet', 'rep-qga', 'rep-nimzo',
         'rep-2kn', 'rep-bish', 'rep-reti', 'rep-xpet', 'rep-xale', 'rep-xphil', 'rep-xpirc', 'rep-ale',
         'rep-xengl', 'rep-xnimzo', 'rep-xkid', 'rep-phil', 'rep-stein', 'rep-anti', 'rep-xre', 'rep-kps', 'rep-qps'}
def has(cat, ops, tags):
    if cat not in EXACT: return any(t in ops for t in tags)
    toks = ops.split()
    return any(k == t or k.startswith(t + '_') for k in toks for t in tags)
HERO = {'rep-london':'w','rep-italian':'w','rep-ruy':'w','rep-qg':'w','rep-scotch':'w','rep-vienna':'w','rep-caro':'b','rep-qgd':'b','rep-sic':'b','rep-fr':'b','rep-kid':'b','rep-scan':'b',
        'rep-eng':'w','rep-kg':'w','rep-alapin':'w','rep-kia':'w','rep-slav':'b','rep-pirc':'b','rep-dutch':'b','rep-e5':'b',
        'rep-osic':'w','rep-xcaro':'w','rep-xfr':'w','rep-xscan':'w','rep-4kn':'w','rep-pet':'b','rep-qga':'b','rep-nimzo':'b',
        'rep-2kn':'w','rep-bish':'w','rep-reti':'w','rep-xpet':'w','rep-xale':'w','rep-xphil':'w','rep-xpirc':'w','rep-ale':'b',
        'rep-xengl':'w','rep-xnimzo':'w','rep-xkid':'w','rep-phil':'b','rep-stein':'b','rep-anti':'b','rep-xre':'b','rep-kps':'b','rep-qps':'b'}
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
