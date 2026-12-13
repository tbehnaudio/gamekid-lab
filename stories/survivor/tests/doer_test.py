"""Doer points (Tom, 2026-12-10, 08:47: "if they catch the fish and they build something ... they did the work, but the tribe gets the points.
So actually, a doer bonus may be the way"; low to start). A fish caught, a stick put on the fire, a piece put into a build: each pays its doer."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/doer/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(300)
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => 'sg'.includes(G.islandGround(x, y)); for (let q = 0; q < 30; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2, 3].every(i => ok(x + i, y)) && [0, 1, 2, 3].every(i => ok(x + i, y + 1))) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.wood = 2; f.bamboo = 3; f.doer = null; }", spot); pg.wait_for_timeout(900)
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), now = Date.now();
  c.things.push({ id: 'df', kind: 'firepit', map: 'world', x: x + 1, y, holds: null, found: null, until: now + 3600000, wood: 0, food: [], scored: now, score: 0 });
  c.things.push({ id: 'ds', kind: 'site', makes: 'chair', map: 'world', x: x + 3, y, holds: null, found: null, need: { bamboo: 8 }, got: {}, by: 'X' });
  new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900)
pg.keyboard.press("z"); pg.wait_for_timeout(600); items = ev("() => G.listUI ? G.listUI.items.map(String) : []")
for k in range(items.index("ADD FIREWOOD") if "ADD FIREWOOD" in items else 0): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
pg.keyboard.press("z"); pg.wait_for_timeout(700); close()
check("a stick on the fire: one for its doer", (ev("() => G.S.flags.doer") or {}).get("wood") == 1, ev("() => G.S.flags.doer"))
ev("([x, y]) => { G.ISLAND.go({ x: x + 2, y }, 'TEST'); G.player.dir = 'right'; }", spot); pg.wait_for_timeout(800); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close()
check("3 bamboo into a chair being built: three for its doer", (ev("() => G.S.flags.doer") or {}).get("build") == 3, ev("() => G.S.flags.doer"))
check("no page errors in the game", not errs, errs)
L.close()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    DO = hev("() => window.SURVIVOR_CATALOG.TUNE.doer")
    check("the dials: 1 a fish (halved, 2026-12-11, 13:35), 0.19 a stick or a piece, 0.31 a torch lit, 1.25 a snail or crab", DO == {"fish": 1, "wood": 0.19, "build": 0.19, "torch": 0.31, "snail": 1.25, "crab": 1.25}, DO)
    A = hev("() => CREWVIEW.bots()[0].who")
    hev("(n) => { CREWVIEW.crew.season.cast.find(q => q.name === n).doer = { fish: 2, wood: 10, build: 4 }; }", A)
    q = [s for s in hev("() => CREWVIEW.scoreSources()") if s["key"] == "doer:" + A]
    check("the host pays them: 2 fish, 10 sticks, 4 pieces is 4.66", q and abs(q[0]["v"] - 4.66) < 0.001 and q[0]["cat"] == "doer", q)
    hp.click("#tools [data-tool=players]"); hp.wait_for_timeout(1500); hp.click("#tab-cast [data-tot='0']"); hp.wait_for_timeout(1000)
    rows = hev("() => [...document.querySelectorAll('.srow')].map(r => r.textContent)"); hp.screenshot(path=o + "1_score.png")
    check("the tribe's score has a Doer row", rows and any("Doer" in r for r in rows), rows[:8] if rows else rows)
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
