"""The host sees everything (Tom, 2026-12-10, 11:31: "The host map basically just sees the entire map as it is, and the player map is the
one that has the restricted view"). On the host's map: each shoal by a camp, a ring with the fish left in it; each fish trap, the fish
waiting in it. The flint rock was there already."""
import os
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/host_sees/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1500)
    G = "(document.querySelector('#game') || {}).contentWindow ? document.querySelector('#game').contentWindow.G : window.G"
    sh = hev("() => { const G = " + G + "; const w = G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach(q.name)).filter(Boolean).map(b => G.survivorWater(b.x, b.y)); const s = G.survivorShoals(w[0]); return s.map(q => [q.x, q.y, q.left]); }")
    check("the shoals by a camp are known to the host's page", len(sh) >= 1, sh)
    x, y = sh[0][0], sh[0][1]
    # a trap in the water near that shoal, set a day ago: two fish waiting
    hev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'ttrap', map: 'world', x, y, kind: 'trap', t: Date.now() - 2 * 86400000, wear: 0 }); }", [x, y + 2])
    # count what the map writes: a number for each shoal, one for the trap
    hev("""() => { const c = document.querySelector('canvas'), x = c.getContext('2d'), f = x.fillText.bind(x); window.__said = []; x.fillText = (t, a, b2, m) => { window.__said.push(String(t)); return f(t, a, b2, m); }; }""")
    hev("([x, y]) => CREWVIEW.showTile(x, y, 4)", [x, y]); hp.wait_for_timeout(1500)
    said = hev("() => window.__said.slice(-400)")
    n = hev("() => { const G = " + G + "; return G.survivorTrapFish(CREWVIEW.crew.things.find(c => c.id === 'ttrap')); }")
    check("the trap holds 2 fish after a day or more", n == 2, n)
    check("a shoal is three waves, with no number written on it (2026-12-11: what is left is on its card)", sh[0][2] == 2 or str(sh[0][2]) not in said, said[-30:])
    check("and the trap's fish waiting", "2" in said, said[-30:])
    hp.screenshot(path=o + "1_host_map.png")
    check("no page errors", not herr, herr); b.close()
print("FAILS:", fails)
