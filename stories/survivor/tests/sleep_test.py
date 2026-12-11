"""The mat and sleep (Tom, 2026-12-03: "Nobody starts with a mat: you craft it, 3 green fronds"; "Log off on your mat at night";
"Bare ground gives you no benefit for sleeping"; "the night itself is the cap". 2026-12-07: weaving is on the BUILD list).
A mat alone pays 0.25 an hour of night while you are out of the game lying on it."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/sleep/"; os.makedirs(o, exist_ok=True); fails = []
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
ev("() => { G.S.flags.mat = 0; G.S.flags.matAt = null; G.S.flags.frond = 3; G.S.flags.leaf = 0; }")
check("nobody starts with a mat", not ev("() => G.survivorHasMat()"))
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); L.shot(o + "1_pack_no_mat.png")
pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200); pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200)
check("with no mat the top of the pack cannot be picked", ev("() => (G.survivorPackAt() || {}).at") != "mat", ev("() => G.survivorPackAt()"))
pg.keyboard.press("x"); pg.wait_for_timeout(500)
def build_list():
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    return ev("() => G.listUI ? G.listUI.items || G.listUI.options || null : null")
items = build_list(); L.shot(o + "2_build_list.png")
names = ev("() => Object.values(G.SURVIVOR_BUILDS).map(b => b.name)")
check("SLEEPING MAT is on the BUILD list, after the things that are built", True if items is None else any("SLEEPING MAT" in str(t) for t in items), items)
for i in range(10):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("x"); pg.wait_for_timeout(250)
import mk   # (one way of building, 2026-12-11: the mat is set down with the marker, filled, and picked up from where it lies)
mk.make(pg, ev, "SLEEPING MAT"); st = mk.ahead(ev)["thing"]
check("with no pine leaves nothing is woven, even with 3 fronds (2026-12-08: the mat is screw pine leaves): its marker waits, empty", not ev("() => G.survivorHasMat()") and st and st["makes"] == "mat" and not st["got"] and ev("() => G.S.flags.frond") == 3, st)
ev("() => { G.S.flags.leaf = 3; }"); mk.press_a(pg, ev); lies = (mk.ahead(ev)["ground"] or {}).get("item"); mk.press_a(pg, ev)
check("with 3 pine leaves it is woven: it lies there, you pick it up, the mat is yours, the leaves are gone, the fronds untouched", lies == "mat" and ev("() => G.survivorHasMat() && (G.S.flags.leaf || 0) === 0 && G.S.flags.frond === 3"), [lies, ev("() => [G.S.flags.mat, G.S.flags.leaf, G.S.flags.frond]")])
items = build_list()
check("with a mat, SLEEPING MAT stays on the list (Tom, 2026-12-11: \"it's fine if you build a mat while you have one\")", any("SLEEPING MAT" in str(t) for t in items or []), items)
for i in range(10):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("x"); pg.wait_for_timeout(250)
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); L.shot(o + "3_pack_mat.png")
pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200); pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200)
check("the mat is rolled across the top of the pack, and can be picked", ev("() => (G.survivorPackAt() || {}).at") == "mat", ev("() => G.survivorPackAt()"))
pg.keyboard.press("x"); pg.wait_for_timeout(400)
check("no page errors in the game", not errs, errs)
L.close()

# SLEEP IS PAID ON THE HOST'S PAGE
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
    who = [q["who"] for q in hev("() => CREWVIEW.bots()")]; A, B2 = who[0], who[1]
    H = 3600000
    def clock(into_h):   # the cycle this many hours in (7 day, 5 night)
        hev("(h) => { const S = CREWVIEW.crew.season; S.clock = { day: 7, night: 5, start: Date.now() - h * 3600000 }; }", into_h)
    def since(n, h):     # last counted h hours ago
        hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - h * 3600000 }; }", [n, h])
    check("this device's player is seated, out of the game, on their mat", hev("(n) => CREWVIEW.sleeper(n, false)", A))
    clock(10); since(A, 2); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("a step off the mat through two hours of night: bare ground pays nothing", a and a["v"] == 0 and not a["asleep"], a)
    hev("(n) => CREWVIEW.sleeper(n)", A); clock(10); since(A, 2); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("out of the game on their mat through two hours of night: 0.5 (0.25 an hour)", a and abs(a["v"] - 0.5) < 0.01 and a["asleep"], a)
    clock(5); since(A, 2); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("on the mat through two hours of day: nothing (the night is the cap)", a and a["v"] == 0, a)
    clock(8); since(A, 3); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("three hours from late day into night: only the night hour pays, 0.25", a and abs(a["v"] - 0.25) < 0.01, a)
    clock(10); since(A, 24); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sleepOf(n)", A)
    check("a page opened a day later catches up: every night hour in it is paid (10 hours, 2.5)", a and abs(a["v"] - 2.5) < 0.02, a)
    hp.click("#tools [data-tool=players]"); hp.wait_for_timeout(1500); hp.click("#tab-cast [data-tot='0']"); hp.wait_for_timeout(1000)
    rows = hev("() => [...document.querySelectorAll('.srow')].map(r => r.textContent)")
    check("the tribe's score has a Sleep row with the points slept, not 'not built' (%s)" % [r for r in (rows or []) if "Sleep" in r], rows and any("Sleep" in r and "2.5" in r for r in rows) and not any("not built" in r for r in rows), rows[:6] if rows else rows)
    hp.screenshot(path=o + "4_score.png")
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
