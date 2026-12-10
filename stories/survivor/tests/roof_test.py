"""The frond roof wears (Tom, 2026-12-10, 06:54 to 07:09): a step every 6 game hours of rain, every 3 of storm; three looks (full, a little
sparse, totally sparse) paying 0.5, 0.45, 0.4 an hour of night, rain or storm alike; 6 fronds mend a step; worn right through it falls, and
goes back for half its price, as after Break. Computer players take a free tile on the platform at night (07:11)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/roof/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
H = 3600000
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    q0 = hev("() => CREWVIEW.bots()[0]"); A, home = q0["who"], q0["home"]
    R = hev("() => window.SURVIVOR_CATALOG.TUNE.roof"); SL = hev("() => window.SURVIVOR_CATALOG.TUNE.sleep"); GK = hev("() => SURVIVOR_HOST.GK()")
    check("the dials: a step every 6 hours of rain, 3 of storm; falls after 3; 6 fronds a step; sparse pays 0.45 and 0.4", R == {"rain": 6, "storm": 3, "steps": 3, "mend": 6} and SL["worn"] == [0.45, 0.4], [R, SL["worn"]])
    hev("(n) => CREWVIEW.sleeper(n)", A)
    def roof(v, spans, kind="shelter"):   # the sleeper's tile is the roof's first; wear v, settled now; weather spans hours ago (from, to, 'storm')
        hev("""([h, v, r, k]) => { const C = CREWVIEW.crew, now = Date.now(); C.things = C.things.filter(c => !/^tr/.test(c.id));
          C.things.push({ id: 'tr0', kind: k, map: 'world', x: h.x, y: h.y, holds: null, found: null, wear: { v, t: now - 4 * 3600000 } });
          [1, 2].forEach(i => C.things.push({ id: 'tr' + i, kind: k, of: 'tr0', n: i, map: 'world', x: h.x + i, y: h.y, holds: null, found: null }));
          C.weather = { rain: r.filter(q => !q[2]).map(q => [now - q[0] * 3600000, q[1] ? now - q[1] * 3600000 : 0]), storm: r.filter(q => q[2]).map(q => [now - q[0] * 3600000, q[1] ? now - q[1] * 3600000 : 0]) }; }""", [home, v, spans, kind])
    def night2():
        hev("() => { const S = CREWVIEW.crew.season, now = Date.now(); S.clock = { day: 7, night: 5, start: now - 10 * 3600000 }; }")
        hev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - 2 * 3600000 }; }", A)
        hev("() => CREWVIEW.sleepTick()"); return hev("(n) => CREWVIEW.sleepOf(n)", A)["v"]
    w = lambda: hev("() => { const c = CREWVIEW.crew.things.find(q => q.id === 'tr0'); return c && c.wear ? window.SURVIVOR_CATALOG.rain.wear(CREWVIEW.crew.weather, c.wear, Date.now(), SURVIVOR_HOST.GK()) : null; }")
    roof(0, []); check("no weather, no wear", abs(w()) < 0.001, w())
    roof(0, [[4, 0]]); check("four hours of rain wear it two thirds of a step", abs(w() - 4 / (6 * GK)) < 0.01, w())
    roof(0, [[4, 0, "storm"]]); check("four hours of storm wear it twice as far", abs(w() - 4 / (3 * GK)) < 0.01, w())
    roof(0, []); v = night2(); check("full, two hours of night: 1.0", abs(v - 2 * SL["roof"] / GK) < 0.01, v)
    roof(1.5, []); v = night2(); check("a little sparse: 0.9", abs(v - 2 * SL["worn"][0] / GK) < 0.01, v)
    roof(2.5, []); v = night2(); check("totally sparse: 0.8", abs(v - 2 * SL["worn"][1] / GK) < 0.01, v)
    roof(1.0, [[3, 0, "storm"]]); v = night2(); check("a little sparse in a storm still pays (a standing roof pays rain or storm)", v > 0.5 / GK, v)
    roof(2.9, [[1, 0, "storm"]]); hev("() => CREWVIEW.sleepTick()"); T = hev("() => CREWVIEW.crew.things.filter(c => /^tr/.test(c.id)).map(c => ({ kind: c.kind, up: c.up || null }))")
    check("worn right through, it falls: the platform again, the roof to put back for half its price", [t["kind"] for t in T] == ["platform"] * 3 and T[0]["up"] and T[0]["up"]["need"] == {"bamboo": 10, "frond": 30, "twine": 15} and T[0]["up"]["by"] == "WEAR", T)
    v = night2(); check("then the sleeper is on the bare platform: the dry hour pays 0.35, the stormy one nothing", abs(v - SL["platform"] / GK) < 0.01, v)
    # computer players take a free platform tile at night (07:11)
    roof(0, [], "platform"); bots = hev("() => CREWVIEW.bots().filter(q => q.tribe === 0).map(q => q.who)"); B = bots[1]
    got = hev("([n, h]) => CREWVIEW.botBedOf(n, h)", [B, home])
    check("a computer player going to bed takes a free tile of the tribe's platform", got and got[2] == "mat" and got[1] == home["y"] and got[0] in (home["x"] + 1, home["x"] + 2), got)
    check("no page errors on the host's page", not herr, herr)
    b.close()

# IN THE GAME: the roof's looks, and mending it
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
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; G.S.flags.frond = 0; }", spot); pg.wait_for_timeout(900)
def send(v):
    ev("""([x, y, v]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), now = Date.now(); c.things = c.things.filter(q => !/^gr/.test(q.id));
      c.things.push({ id: 'gr0', kind: 'shelter', map: 'world', x: x + 1, y, holds: null, found: null, wear: { v, t: now } }); [1, 2].forEach(i => c.things.push({ id: 'gr' + i, kind: 'shelter', of: 'gr0', n: i, map: 'world', x: x + 1 + i, y, holds: null, found: null }));
      c.weather = { rain: [], storm: [] }; new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", [spot[0], spot[1], v]); pg.wait_for_timeout(900)
tiles = lambda: [ev("([x, y]) => { const r = G.map.world, t = G.map.t[y - r.y0][x - r.x0]; return t.slice(t.indexOf('+') + 1); }", [spot[0] + 1 + i, spot[1]]) for i in range(3)]
send(0); t0 = tiles(); L.shot(o + "1_full.png")
send(1.3); t1 = tiles(); L.shot(o + "2_little_sparse.png")
send(2.3); t2 = tiles(); L.shot(o + "3_totally_sparse.png")
check("three looks: full, a little sparse, totally sparse", t0 == ["shelter", "shelter_m", "shelter_r"] and t1 == ["shelter_s1", "shelter_s1_m", "shelter_s1_r"] and t2 == ["shelter_s2", "shelter_s2_m", "shelter_s2_r"], [t0, t1, t2])
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close()
check("with no fronds: it says the roof is wearing thin, and what mends it", "wearing thin" in said and "6 fronds" in said, said)
ev("() => { G.S.flags.frond = 7; G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1000); close()
wv = ev("() => G.survivorCrew().things.find(q => q.id === 'gr0').wear.v")
check("6 fronds in: a step mended (2.3 to 1.3), a little sparse again; one frond kept", abs(wv - 1.3) < 0.02 and ev("() => G.S.flags.frond") == 1 and tiles()[0] == "shelter_s1", [wv, ev("() => G.S.flags.frond"), tiles()]); L.shot(o + "4_mended.png")
ev("() => { G.S.flags.frond = 6; G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1000); close()
check("6 more: full again", tiles()[0] == "shelter", tiles())
ev("() => { G.S.flags.frond = 6; G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
check("a full roof takes no fronds", ev("() => G.S.flags.frond") == 6)
check("no page errors in the game", not errs, errs)
L.close()
print("FAILS:", fails)
