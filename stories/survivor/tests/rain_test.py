"""Rain (Tom, 2026-12-09: "the host should be in full control of the weather, including the rain"; 2026-12-10: "the rain should make
sleeping, if you're in the rain, 0 points"; rain "knocks [the fire] down, so it can't get to full power", "I think steady sounds right").
The host turns rain on and off. While it falls a fire is no higher than steady (level 2) and a sleeper on a mat earns nothing.
A chair in the rain stops paying too (Tom, 2026-12-10)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/rain/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
# the crew as the host would send it: a full fire scored two hours ago, and when it rained (hours ago: from, to; to 0 = still falling)
SET = """([spot, rain]) => { const now = Date.now(), H = 3600000, F = G.SURVIVOR_FIRE; const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}');
  c.things = [{ id: 'f1', map: 'world', x: spot[0], y: spot[1] - 1, kind: 'firepit', holds: null, need: 3, found: null, wood: 0, until: now + F.hours * H, scored: now - 2 * H, score: 0, food: [] }];
  c.weather = { rain: rain.filter(q => !q[2]).map(q => [now - q[0] * H, q[1] ? now - q[1] * H : 0]), storm: rain.filter(q => q[2]).map(q => [now - q[0] * H, q[1] ? now - q[1] * H : 0]) };
  new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"""
GET = "() => { const c = G.survivorCrew().things.find(q => q.id === 'f1'), F = G.SURVIVOR_FIRE; return { lvl: G.survivorFire.level(c, Date.now()), v: G.survivorFire.score(c, Date.now()), pts: F.pts, top: F.rain, rain: G.survivorRain() }; }"
def at(rain): ev(SET, [spot, rain]); pg.wait_for_timeout(700); return ev(GET)
ev("() => { G.player.dir = 'up'; }")
a = at([]); P = a["pts"]
check("dry: a full fire roars (level 3) and two hours paid 3 an hour", a["lvl"] == 3 and not a["rain"] and abs(a["v"] - 2 * P[3]) < 0.02, a); L.shot(o + "1_dry.png")
a = at([[1, 0]]); pg.wait_for_timeout(300); L.shot(o + "2_rain.png")
check("the dial: in rain a fire tops out at steady (2)", a["top"] == 2, a)
check("rain for the last hour: the fire is held to steady now", a["lvl"] == 2 and a["rain"], a)
check("and it paid 3 for the dry hour, 2 for the wet one", abs(a["v"] - (P[3] + P[2])) < 0.02, a)
pg.keyboard.press("z"); pg.wait_for_timeout(600); items = ev("() => G.listUI ? G.listUI.items.map(String) : []")
for k in range(items.index("LOOK") if "LOOK" in items else 0): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
pg.keyboard.press("z"); pg.wait_for_timeout(600); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); L.shot(o + "3_look.png")
check("LOOK says the rain holds it down", "rain" in said.lower(), said)
for k in range(6):
    if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
a = at([[1, 0.5]])
check("the rain stopped half an hour ago: it roars again, and only the wet half hour paid less", a["lvl"] == 3 and not a["rain"] and abs(a["v"] - (1.5 * P[3] + 0.5 * P[2])) < 0.02, a)
a = at([[9, 5]])
check("rain that ended before the count began changes nothing", abs(a["v"] - 2 * P[3]) < 0.02, a)
# the ladder (Tom, 2026-12-10, 06:49): a storm holds the fire to low (1)
a = at([[1, 0, "storm"]])
check("a storm for the last hour: the fire is held to low (1)", a["lvl"] == 1 and a["rain"] == 2, a)
check("and it paid 3 for the dry hour, 1 for the stormy one", abs(a["v"] - (P[3] + P[1])) < 0.02, a); L.shot(o + "5_storm.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600); items = ev("() => G.listUI ? G.listUI.items.map(String) : []")
for k in range(items.index("LOOK") if "LOOK" in items else 0): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
pg.keyboard.press("z"); pg.wait_for_timeout(600); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
for k in range(6):
    if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
check("LOOK says the storm holds it down", "storm" in said.lower(), said)
a = at([[2, 1], [1, 0, "storm"]])
check("an hour of rain then an hour of storm: 2 then 1", abs(a["v"] - (P[2] + P[1])) < 0.02 and a["lvl"] == 1, a)
check("no page errors in the game", not errs, errs)
L.close()

# THE HOST'S BUTTON, AND SLEEP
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
    A = [q["who"] for q in hev("() => CREWVIEW.bots()")][0]
    check("a new season starts dry", hev("() => CREWVIEW.rain()") is False)
    hp.click("#tools [data-tool=run]"); hp.wait_for_timeout(800)
    t0 = hp.inner_text("#rainbtn"); hp.click("#rainbtn"); hp.wait_for_timeout(500); t1 = hp.inner_text("#rainbtn"); hp.screenshot(path=o + "4_host.png")
    check("Events has the weather: one button turns the rain on", "off" in t0.lower() and "on" in t1.lower() and hev("() => CREWVIEW.rain()") is True, [t0, t1])
    check("the crew carries when it fell, for the players' games", hev("() => { const r = CREWVIEW.crew.weather.rain; return r.length === 1 && r[0][0] > 0 && r[0][1] === 0; }"), hev("() => CREWVIEW.crew.weather"))
    hp.click("#rainbtn"); hp.wait_for_timeout(500)
    check("and off again: the spell is closed", hev("() => CREWVIEW.rain()") is False and hev("() => CREWVIEW.crew.weather.rain[0][1] > 0"), hev("() => CREWVIEW.crew.weather"))
    s0 = hp.inner_text("#stormbtn"); hp.click("#stormbtn"); hp.wait_for_timeout(500); s1 = hp.inner_text("#stormbtn"); hp.screenshot(path=o + "6_host_storm.png")
    check("Storm is its own button, on until turned off, and breaks nothing (Tom, 06:53)", "off" in s0.lower() and "on" in s1.lower() and hev("() => CREWVIEW.storm()") is True and hev("() => CREWVIEW.rain()") is False and not hev("() => (CREWVIEW.crew.weather.breaks || []).length"), [s0, s1, hev("() => CREWVIEW.crew.weather")])
    hp.click("#stormbtn"); hp.wait_for_timeout(500)
    check("and off again", hev("() => CREWVIEW.storm()") is False)
    def clock(h): hev("(h) => { const S = CREWVIEW.crew.season; S.clock = { day: 7, night: 5, start: Date.now() - h * 3600000 }; }", h)
    def since(n, h): hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - h * 3600000 }; }", [n, h])
    def rain(spans): hev("(r) => { const now = Date.now(); CREWVIEW.crew.weather = { rain: r.map(q => [now - q[0] * 3600000, q[1] ? now - q[1] * 3600000 : 0]) }; }", spans)
    def slept(): hev("() => CREWVIEW.sleepTick()"); return hev("(n) => CREWVIEW.sleepOf(n)", A)
    hev("(n) => CREWVIEW.sleeper(n)", A)
    rain([]); clock(10); since(A, 2); a = slept()
    check("dry: two hours of night on the mat pay 0.5", a and abs(a["v"] - 0.5) < 0.01, a)
    rain([[3, 0]]); clock(10); since(A, 2); a = slept()
    check("raining all through: two hours of night on the mat pay 0", a and a["v"] == 0, a)
    rain([[1, 0]]); clock(10); since(A, 2); a = slept()
    check("rain for the second hour only: the dry hour pays, 0.25", a and abs(a["v"] - 0.25) < 0.01, a)
    rain([[2, 1.5]]); clock(10); since(A, 2); a = slept()
    check("half an hour of rain in two hours of night: 0.375", a and abs(a["v"] - 0.375) < 0.01, a)
    # a chair in the rain stops paying (Tom, 2026-12-10, 05:47: "It's the cleaner option")
    hev("(n) => CREWVIEW.sitter(n)", A)
    def sat(spans, into=4, hours=2):
        rain(spans); clock(into); hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = Object.assign(c.sit || {}, { v: 0, t: Date.now() - h * 3600000 }); }", [A, hours])
        hev("() => CREWVIEW.sleepTick()"); return hev("(n) => CREWVIEW.sitOf(n)", A)
    a = sat([]); check("dry: two hours of day in a chair pay 0.5", a and abs(a["v"] - 0.5) < 0.01, a)
    a = sat([[3, 0]]); check("raining all through: the chair pays 0", a and a["v"] == 0, a)
    a = sat([[1, 0]]); check("rain for the second hour only: the dry hour pays, 0.25", a and abs(a["v"] - 0.25) < 0.01, a)
    def stormy(spans): hev("(r) => { const now = Date.now(); CREWVIEW.crew.weather = { rain: [], storm: r.map(q => [now - q[0] * 3600000, q[1] ? now - q[1] * 3600000 : 0]) }; }", spans)
    stormy([[3, 0]]); clock(4); hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = Object.assign(c.sit || {}, { v: 0, t: Date.now() - h * 3600000 }); }", [A, 2]); hev("() => CREWVIEW.sleepTick()"); a = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("a storm is rain and more: the chair pays 0 in it", a and a["v"] == 0, a)
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
