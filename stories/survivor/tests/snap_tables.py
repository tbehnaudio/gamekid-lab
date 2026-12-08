import sys, json; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
out = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"]); cx = b.new_context(viewport={"width": 390, "height": 844})
    pg = cx.new_page(); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(3500)
    game = pg.evaluate("() => JSON.parse(JSON.stringify(G.SURVIVOR_TABLES()))")
    names = pg.evaluate("() => { const o = {}; Object.keys(G.SURVIVOR_TABLES().WORD).concat(G.SURVIVOR_TABLES().PILE.map(q => q[0])).forEach(id => { const it = G.items && G.items[id]; o[id] = it ? it.name : null; }); return o; }")
    hp = cx.new_page(); hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(3500)
    host = hp.evaluate("() => JSON.parse(JSON.stringify(CREWVIEW.tables()))")
    json.dump({"game": game, "art_names": names, "host": host}, open(out, "w"), indent=1, sort_keys=False)
    b.close()
print("wrote", out)
