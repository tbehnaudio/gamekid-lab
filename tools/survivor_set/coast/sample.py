import json, sys
from playwright.sync_api import sync_playwright
g = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_game.json'))
STEP = 3
MARG = {'mana': 700, 'tavua': 450, 'monuriki': 450, 'monu': 400, 'yanuya': 350, 'yadua': 450, 'malolo': 500}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_page(); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(4000)
    print(pg.evaluate("() => [typeof G, !!(window.G && G.ISLAND_SET), typeof (window.G && G.islandGround)]"), flush=True)
    for k, isl in g['islands'].items():
        x0, y0, x1, y1 = isl['box']; m = MARG[k]; x0 -= m; y0 -= m; x1 += m; y1 += m
        rows = pg.evaluate("""([x0,y0,x1,y1,s]) => { const out = []; for (let y = y0; y < y1; y += s) { let r = ''; for (let x = x0; x < x1; x += s) { const t = G.islandGround(x, y); r += t === 'W' ? 'W' : t === 'K' ? 'K' : t === 'L' ? 'L' : t === 'R' ? 'R' : (t === 'w' || t[0] === 'v') ? 'w' : '#'; } out.push(r); } return out; }""", [x0, y0, x1, y1, STEP])
        json.dump({'box': [x0, y0, x1, y1], 'step': STEP, 'rows': rows}, open('/home/claude/coast/out/now_%s.json' % k, 'w'))
        from collections import Counter
        print(k, len(rows), len(rows[0]), Counter(''.join(rows)).most_common(), flush=True)
    b.close()
