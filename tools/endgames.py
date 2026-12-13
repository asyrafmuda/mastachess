# Semak posisi endgame dan jana line contoh (demo) dengan Stockfish penuh.
#   python3 tools/endgames.py check   → eval setiap posisi, dan berapa move kau yang kekal menang/seri
#   python3 tools/endgames.py demo    → line contoh dan par untuk setiap posisi (tulis tools/endgames-demo.json)
# Senarai posisi dalam tools/endgames.json. Lepas jana, salin demo dan par ke ENDGAMES dalam src/lessons.js.
import chess, chess.engine, json, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, 'endgames.json')))
SF = os.environ.get('STOCKFISH', '/usr/games/stockfish')
eng = chess.engine.SimpleEngine.popen_uci(SF); eng.configure({'Threads': 2, 'Hash': 256})
mode = sys.argv[1] if len(sys.argv) > 1 else 'check'
lone = lambda b, hero: not any(p.color != hero and p.piece_type != chess.KING for p in b.piece_map().values())
out = {}
for c in C:
    b = chess.Board(c['fen']); hero = chess.WHITE if c['hero'] == 'w' else chess.BLACK
    if mode == 'check':
        sc = eng.analyse(b, chess.engine.Limit(time=4))['score'].pov(hero)
        keep = []
        if b.turn == hero:
            for m in b.legal_moves:
                b.push(m); s = eng.analyse(b, chess.engine.Limit(time=0.4))['score'].pov(hero); b.pop()
                if (s.is_mate() and s.mate() > 0) or (not s.is_mate() and s.score() > (300 if c['goal'] == 'win' else -80)): keep.append(b.san(m))
        print(f"{c['id']:14} {c['goal']:4} eval={sc} kekal={len(keep)}: {' '.join(keep[:8])}", flush=True)
        continue
    line, hm, startLone = [], 0, lone(b, hero)
    for ply in range(200):
        if b.is_game_over(): break
        if c['goal'] == 'draw' and hm >= c['hold']: break
        if c['goal'] == 'win' and c.get('promote') and any(p.piece_type == chess.QUEEN and p.color == hero for p in b.piece_map().values()): break
        if c['goal'] == 'win' and ply > 0 and lone(b, hero) and not startLone: break
        r = eng.play(b, chess.engine.Limit(time=1.2 if c['id'] in ('kbnk', 'kbbk') else 0.8))
        if b.turn == hero: hm += 1
        line.append(r.move.uci()); b.push(r.move)
    out[c['id']] = {'demo': ' '.join(line), 'par': hm}
    print(c['id'], 'par', hm, flush=True)
if mode == 'demo': json.dump(out, open(os.path.join(HERE, 'endgames-demo.json'), 'w'), indent=1)
eng.quit()
