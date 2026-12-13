"""The shelter, in two tiers (Tom, 2026-12-10: "let's start with the two-tier system"; the platform "made of bamboo and fronds", "a platform
that only fits what it shows", "first come, first serve"; the roof goes up on it and it keeps working meanwhile: "I want one consistent
rule"; the sleep ladder "sounds correct": mat 0.25, platform 0.35, roof 0.5 (C); in rain only the roof keeps you earning)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/shelter/"; os.makedirs(o, exist_ok=True); fails = []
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
BL = ev("() => G.SURVIVOR_BUILDS"); ids = list(BL.keys()); P_, R_ = BL["platform"], BL["shelter"]
check("SHELTER PLATFORM is on the BUILD list: bamboo and fronds, no twine, three tiles", P_["needs"] == {"bamboo": 20, "frond": 30} and P_["wide"] == 3, P_)
check("SHELTER ROOF is on it too: it adds twine, and goes up on a platform", "twine" in R_["needs"] and R_["on"] == "platform", R_)
def hold():   # HOLD A (2026-12-13): all that applies goes in
    pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z")
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(300)
things = lambda: ev("() => G.survivorCrew().things.filter(c => /site|platform|shelter/.test(c.kind)).sort((a, b) => a.x - b.x).map(c => ({ kind: c.kind, x: c.x, y: c.y, of: c.of || null, got: c.got || null, up: c.up || null }))")
tiles = lambda: ev("() => { const r = G.map.world; return G.survivorCrew().things.filter(c => /platform|shelter/.test(c.kind)).sort((a, b) => a.x - b.x).map(c => { const t = G.map.t[c.y - r.y0][c.x - r.x0]; return t.slice(t.indexOf('+') + 1); }); }")
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
# a clear place: sand with four clear tiles to his right
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => 'sg'.includes(G.islandGround(x, y)); for (let q = 0; q < 30; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2, 3, 4].every(i => ok(x + i, y)) && [0, 1, 2, 3, 4].every(i => ok(x + i, y + 1))) return [x, y]; } return null; }""")
def build(name, give):
    ev("([x, y, g]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; Object.assign(f, g); }", [spot[0], spot[1], give]); pg.wait_for_timeout(900)
    if name == "platform": ev("() => { G.S.flags.hand = 'plans'; }"); pg.wait_for_timeout(200); pg.keyboard.press("z"); pg.wait_for_timeout(600); return True   # (2026-12-13: the platform is set down with the tribe's plans, not from the list)
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    items = ev("() => G.listUI ? G.listUI.items.map(s => String(s).trim()) : []"); word = BL[name]["name"]   # (by its name: the list shows only the hut's next step, 2026-12-11)
    if not any(q.startswith(word) for q in items): return False
    for k in range([i for i, q in enumerate(items) if q.startswith(word)][0]): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
    pg.keyboard.press("z"); pg.wait_for_timeout(600); return True
on0 = build("shelter", {}); L.shot(o + "0_roof_no_platform.png")
check("with no platform SHELTER ROOF is not on the list at all (2026-12-11: only the next step shows; it was a red marker)", on0 is False, on0)
close()
build("platform", {"bamboo": 20, "frond": 30}); pg.keyboard.press("z"); pg.wait_for_timeout(900); close(); t = things(); L.shot(o + "1_site.png")
check("placed: the site takes three tiles in a row", [q["kind"] for q in t] == ["site", "siteend", "siteend"] and t[1]["x"] == t[0]["x"] + 1 and t[2]["x"] == t[0]["x"] + 2, t)
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700); close()   # alone in the tribe: my A agrees the spot
ev("() => { G.player.dir = 'right'; }"); hold(); pg.wait_for_timeout(1200); close(); t = things(); L.shot(o + "2_platform.png")
check("20 bamboo and 30 fronds in: BUILT, all three tiles are the platform", [q["kind"] for q in t] == ["platform"] * 3 and F("bamboo") == 0 and F("frond") == 0, t)
check("its left, middle and right pictures", tiles() == ["platform", "platform_m", "platform_r"], tiles())
ev("() => { G.S.flags.mat = 1; G.S.flags.matAt = null; G.player.dir = 'right'; G.runScript(G.matMenu); }"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
m = ev("() => G.S.flags.matAt"); L.shot(o + "3_mat_on.png")
check("the mat is laid on the platform's near tile, and shows there", m and m["x"] == t[0]["x"] and tiles()[0] == "platform_mat", [m, tiles()])
check("the crew is told where the mat is (the host pays sleep by it)", ev("() => Object.values(G.survivorCrew().mats || {}).length") == 1)
ev("() => { const c = G.survivorCrew(), r = c.things.find(q => q.kind === 'platform' && !q.of); c.mats.OTHER = { map: 'world', x: r.x + 1, y: r.y }; G.syncIsland(); }"); pg.wait_for_timeout(400)
check("another player's mat on the middle tile shows too", tiles() == ["platform_mat", "platform_m_mat", "platform_r"], tiles())
# first come, first served: step onto the near tile, face the middle one, try to lay there
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y }, 'TEST'); G.player.dir = 'right'; }", spot); pg.wait_for_timeout(700)
check("he can stand on the platform", ev("() => G.map.world.x0 + G.player.tx") == t[0]["x"], [ev("() => G.map.world.x0 + G.player.tx"), t[0]["x"]])
ev("() => { G.runScript(G.matMenu); }"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close()
check("first come, first served: a tile with a mat on it takes no other", "already" in said and ev("() => G.S.flags.matAt.x") == t[0]["x"], said)
# the roof goes up on the platform, which keeps working meanwhile
need = R_["needs"]; part = {k: (v // 2) for k, v in need.items()}
on1 = build("shelter", {}); close()
check("a bare platform: ROOF is still not on the list, the walls come first (hut_test.py)", on1 is False, on1)
ev("() => { const c = G.survivorCrew(), r = c.things.find(q => q.kind === 'platform' && !q.of); r.walls = true; G.survivorCrewSave ? G.survivorCrewSave() : localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }"); pg.wait_for_timeout(500)
build("shelter", part); ok1 = ev("() => G.survivorPlacing()")
check("on the platform the roof's marker is green", ok1 and ok1["ok"] is True, ok1)
pg.keyboard.press("z"); pg.wait_for_timeout(900); close(); t = things()
check("placed: the platform is still a platform, with the roof's needs on it", [q["kind"] for q in t] == ["platform"] * 3 and t[0]["up"] and t[0]["up"]["need"] == need, t)
ev("() => { G.player.dir = 'right'; }"); hold(); pg.wait_for_timeout(1000); close(); t = things(); L.shot(o + "4_roof_going_up.png")
check("half of it in: still a platform, the mat still on it (the one upgrade rule)", [q["kind"] for q in t] == ["platform"] * 3 and t[0]["up"]["got"] == part and tiles()[0] == "platformw_mat", [t[0], tiles()])
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : G.listUI ? G.listUI.items.join(' ') : ''"); close()
check("with nothing to give, A uses the platform as ever: my mat on it, to pick up (2026-12-13: a thing being upgraded keeps working)", "PICK IT UP" in said or "wants a roof" in said, said)
ev("(g) => { Object.assign(G.S.flags, g); G.player.dir = 'right'; }", {k: need[k] - part[k] for k in need}); hold(); pg.wait_for_timeout(1200); close(); t = things(); L.shot(o + "5_shelter.png")
check("the rest in: SHELTER ROOF BUILT, all three tiles roofed, nothing left over", [q["kind"] for q in t] == ["shelter"] * 3 and not t[0]["up"] and all(F(k) == 0 for k in need), t)
check("under the roof the mats are out of sight: a walled, roofed hut", tiles() == ["shelterw", "shelterw_m", "shelterw_r"], tiles())
check("the mat is where it was", ev("() => G.S.flags.matAt.x") == t[0]["x"])
check("no page errors in the game", not errs, errs)
L.close()

# THE SLEEP LADDER, ON THE HOST'S PAGE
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
    q0 = hev("() => CREWVIEW.bots()")[0]; A, home = q0["who"], q0["home"]
    hev("(n) => CREWVIEW.sleeper(n)", A)
    def night2(rain):   # two hours of night just gone; rain: all through, or none
        hev("(r) => { const S = CREWVIEW.crew.season, now = Date.now(); S.clock = { day: 7, night: 5, start: now - 10 * 3600000 }; CREWVIEW.crew.weather = { rain: r ? [[now - 3 * 3600000, 0]] : [] }; }", rain)
        hev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - 2 * 3600000 }; }", A)
        hev("() => CREWVIEW.sleepTick()"); return hev("(n) => CREWVIEW.sleepOf(n)", A)["v"]
    def under(kind):    # what stands under the sleeper's mat
        hev("([h, k]) => { const C = CREWVIEW.crew; C.things = C.things.filter(c => c.id !== 'tbed'); if (k) C.things.push({ id: 'tbed', kind: k, map: 'world', x: h.x, y: h.y, holds: null, found: null }); }", [home, kind])
    S = hev("() => window.SURVIVOR_CATALOG.TUNE.sleep")
    check("the ladder's numbers: mat 0.25, platform 0.35, roof 0.5", [S["mat"], S["platform"], S["roof"]] == [0.25, 0.35, 0.5], S)
    under(None); v = night2(False); check("a mat on the ground, two dry hours of night: 0.5", abs(v - 0.5) < 0.01, v)
    under("platform"); v = night2(False); check("on the platform: 0.7", abs(v - 0.7) < 0.01, v)
    under("shelter"); v = night2(False); check("under the roof: 1", abs(v - 1.0) < 0.01, v)
    under("platform"); v = night2(True); check("on the platform in rain: 0", v == 0, v)
    under("shelter"); v = night2(True); check("under the roof in rain: still 1", abs(v - 1.0) < 0.01, v)
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
