"""The chair (Tom, 2026-12-03: "Bamboo chairs", "one full load for one person"; "Log off on your mat at night, in a chair by day";
"a chair should equal what a base mat does", rain or shine; it "pays on its own, not out of sleep's"). 6 bamboo, 1 point.
{A} facing a chair: you step onto it and sit. A step off and you are up. Out of the game in it by day: 0.25 an hour."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/chair/"; os.makedirs(o, exist_ok=True); fails = []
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
B = ev("() => G.SURVIVOR_BUILDS.chair")
check("CHAIR is on the BUILD list: 8 bamboo, 1 point", B and B["needs"] == {"bamboo": 8} and B["pts"] == 1, B)
at = ev("() => G.survivorMap.at()")
# a chair, built, one step to his right; he faces it
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.things = (c.things || []).filter(t => t.kind !== 'chair'); c.things.push({ id: 'tchair', map: 'world', x, y, kind: 'chair', holds: null, found: null }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [at[0] + 1, at[1]]); pg.wait_for_timeout(1200)
for i in range(40):
    if ev("() => !!G.player && G.state.scene === 'world' && !G.busy"): break
    pg.wait_for_timeout(250)
print("player", ev("() => [!!G.player, G.state.scene, !!G.busy]"))
ev("() => { G.player.dir = 'right'; }"); pg.wait_for_timeout(200); L.shot(o + "1_chair.png")
pg.keyboard.press("z"); pg.wait_for_timeout(1200)
now = ev("() => G.survivorMap.at()"); ch = ev("() => G.S.flags.chair")
check("A facing the chair: he steps onto it and sits", now == [at[0] + 1, at[1]] and ch and ch["x"] == at[0] + 1, [now, ch]); L.shot(o + "2_sitting.png")
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(450); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(700)
check("a step off and he is up", not ev("() => G.S.flags.chair"), ev("() => G.S.flags.chair"))
check("no page errors in the game", not errs)
L.close()

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    A = hev("() => CREWVIEW.bots()[0].who")
    clock = lambda h: hev("(h) => { CREWVIEW.crew.season.clock = { day: 7, night: 5, start: Date.now() - h * 3600000 }; }", h)
    since = lambda n, h: hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = { v: 0, t: Date.now() - h * 3600000 }; c.sleep = { v: 0, t: Date.now() - h * 3600000 }; }", [n, h])
    check("this device's player, out of the game, in a chair at camp", hev("(n) => CREWVIEW.sitter(n)", A))
    clock(4); since(A, 2); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("two hours of day in the chair: 0.5 (0.25 an hour)", s and abs(s["v"] - 0.5) < 0.01 and s["sitting"], s)
    clock(10); since(A, 2); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A); z = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("two hours of night in the chair: nothing (a chair is for the day; sleep is on a mat)", s and s["v"] == 0 and z and z["v"] == 0, [s, z])
    clock(8); since(A, 3); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("from two hours before dusk into the night: only the two day hours pay, 0.5", s and abs(s["v"] - 0.5) < 0.01, s)
    clock(5); since(A, 4); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("four hours of day in the chair: capped at 2 hours a day, 0.5 (Tom, 2026-12-10, 08:44)", s and abs(s["v"] - 0.5) < 0.01, s)
    hev("() => CREWVIEW.sleepTick()"); s2 = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("and no more that day", s2 and abs(s2["v"] - 0.5) < 0.01, s2)
    check("the host's page says who is in which chair, so the game keeps it to one", hev("() => (CREWVIEW.crew.sitting || []).length") == 1)
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
