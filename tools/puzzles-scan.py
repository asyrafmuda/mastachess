# Langkah 1: download data/lichess_db_puzzle.csv.zst (database.lichess.org), pip install zstandard, lepas tu
#   python3 tools/puzzles-scan.py
# Baca database puzzle Lichess (zst) dan pilih puzzle berkualiti: popular, banyak kali dimainkan, rating stabil.
import zstandard, io, csv, json, random, collections, sys
random.seed(7)
SRC = 'data/lichess_db_puzzle.csv.zst'
STAGE = ['mateIn1','mateIn2','mateIn3','backRankMate','smotheredMate','fork','pin','skewer','discoveredAttack','doubleCheck','hangingPiece','trappedPiece','sacrifice','deflection','attraction','capturingDefender','intermezzo','promotion','defensiveMove','endgame','rookEndgame','pawnEndgame','quietMove','xRayAttack']
pool_band = collections.defaultdict(list)   # rating band -> puzzles
pool_theme = collections.defaultdict(list)  # theme -> puzzles
n = 0; kept = 0
with open(SRC, 'rb') as f:
    r = zstandard.ZstdDecompressor().stream_reader(f)
    t = io.TextIOWrapper(r, encoding='utf-8')
    rd = csv.reader(t)
    head = next(rd)
    for row in rd:
        n += 1
        pid, fen, moves, rating, rd_, pop, plays, themes = row[0], row[1], row[2], int(row[3]), int(row[4]), int(row[5]), int(row[6]), row[7]
        if pop < 88 or plays < 800 or rd_ > 85: continue
        kept += 1
        ths = themes.split()
        rec = (pid, fen, moves, rating, themes)
        band = min(max(rating // 100, 4), 27)
        L = pool_band[band]
        if len(L) < 6000: L.append(rec)
        elif random.random() < 0.2: L[random.randrange(len(L))] = rec
        for th in ths:
            if th in STAGE:
                P = pool_theme[th]
                if len(P) < 4000: P.append(rec)
                elif random.random() < 0.1: P[random.randrange(len(P))] = rec
print('rows', n, 'kept', kept)
print('bands', {k: len(v) for k, v in sorted(pool_band.items())})
print('themes', {k: len(pool_theme[k]) for k in STAGE})
json.dump({'band': {str(k): v for k, v in pool_band.items()}, 'theme': pool_theme}, open('data/pools.json', 'w'))
