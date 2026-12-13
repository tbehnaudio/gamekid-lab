"""Break (Tom, 2026-12-10, 06:53: "the break button breaks everything ... roof included, at the host whim"; before that it was the storm's
own doing: "the storm takes the roof and leaves the platform"; "one rule for everything a storm breaks": a heap where it
stood, repaired for half its price to start; a stone fire pit does not break "though its fire goes out"). The host fires it."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/storm/"; os.makedirs(o, exist_ok=True); fails = []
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
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    h = hev("() => CREWVIEW.bots().find(q => q.tribe === 0).home")
    hev("""(h) => { const C = CREWVIEW.crew, now = Date.now(), T = (id, kind, dx, dy, more) => C.things.push(Object.assign({ id, kind, map: 'world', x: h.x + dx, y: h.y + dy, holds: null, found: null }, more || {}));
      T('tc', 'chair', 2, 2); T('tb', 'bench', 2, 3); T('tbr', 'bench', 3, 3, { of: 'tb' });
      T('ts', 'shelter', 2, 4); T('tsr', 'shelter', 3, 4, { of: 'ts', n: 1 }); T('tsr2', 'shelter', 4, 4, { of: 'ts', n: 2 });
      T('tf', 'firepit', 2, 5, { until: now + 6 * 3600000, scored: now, score: 0, wood: 0, food: [] }); T('tt', 'table', 5, 5, { spots: [] }); T('tp', 'trap', 7, 7, { t: now, wear: 0 }); T('tr', 'raft', 8, 7);
      C.ground = (C.ground || []).concat([{ map: 'world', x: h.x + 6, y: h.y + 2, item: 'ttorch_l', by: 'T' }]); }""", h)
    camp = lambda: sorted(q["key"].split(":")[-1] for q in hev("() => CREWVIEW.scoreSources()") if q["cat"] == "camp" and q["tribe"] == hev("() => CREWVIEW.crew.season.tribes[0].name"))
    before = camp()
    check("before: the chair, the bench, the shelter and the table all count at camp", all(k in before for k in ["chair", "bench", "shelter", "table"]), before)
    hp.click("#tools [data-tool=run]"); hp.wait_for_timeout(800)
    t0 = hp.inner_text("#breakbtn"); hp.click("#breakbtn"); hp.wait_for_timeout(400); t1 = hp.inner_text("#breakbtn"); n0 = hev("() => ((CREWVIEW.crew.weather || {}).breaks || []).length")
    check("Events, Weather has a Break button; one tap only asks OK?", "Break" in t0 and "OK?" in t1 and n0 == 0, [t0, t1, n0]); hp.screenshot(path=o + "1_host_ok.png")
    hp.click("#breakbtn"); hp.wait_for_timeout(600)
    T = {q["id"]: q for q in hev("() => CREWVIEW.crew.things.filter(c => /^t[a-z0-9]+$/.test(c.id)).map(c => ({ id: c.id, kind: c.kind, makes: c.makes || null, heap: !!c.heap, need: c.need || null, up: c.up || null, until: c.until || 0 }))")}
    check("the second tap breaks: it is on the crew's record", hev("() => CREWVIEW.crew.weather.breaks.length") == 1)
    check("the chair is a heap, repaired for half its price: 4 bamboo", T["tc"]["kind"] == "site" and T["tc"]["makes"] == "chair" and T["tc"]["heap"] and T["tc"]["need"] == {"bamboo": 4}, T["tc"])
    check("the bench is a heap across both its tiles: 10 bamboo and 2 twine (half of 20 and 4)", T["tb"]["kind"] == "site" and T["tb"]["makes"] == "bench" and T["tb"]["need"] == {"bamboo": 10, "twine": 2} and T["tbr"]["kind"] == "siteend" and T["tbr"]["heap"], [T["tb"], T["tbr"]])
    check("the roof is off and the platform stays, all three tiles", [T[k]["kind"] for k in ["ts", "tsr", "tsr2"]] == ["platform"] * 3, T["ts"])
    check("the roof goes back for half its price: 10 bamboo, 30 fronds, 15 twine", T["ts"]["up"] and T["ts"]["up"]["makes"] == "shelter" and T["ts"]["up"]["need"] == {"bamboo": 10, "frond": 30, "twine": 15}, T["ts"]["up"])
    check("the stone fire pit stands, and its fire is out", T["tf"]["kind"] == "firepit" and T["tf"]["until"] <= hev("() => Date.now()"), T["tf"])
    check("the table is not a thing a storm breaks", T["tt"]["kind"] == "table", T["tt"])
    check("the fish trap and the raft are heaps too (Tom, 2026-12-12: \"the trap will break and the raft will break too\"): half their price", T["tp"]["kind"] == "site" and T["tp"]["makes"] == "trap" and T["tp"]["heap"] and T["tp"]["need"] == {"bamboo": 2, "twine": 4} and T["tr"]["kind"] == "site" and T["tr"]["makes"] == "raft" and T["tr"]["need"] == {"bamboo": 30, "twine": 10}, [T["tp"], T["tr"]])
    check("a lit trail torch is out", hev("() => CREWVIEW.crew.ground.filter(g => /^ttorch/.test(g.item)).map(g => g.item)") == ["ttorch"])
    after = camp()
    check("no points while broken: the chair, the bench and the roof are off the camp's score; the platform is on it", "chair" not in after and "bench" not in after and "shelter" not in after and "platform" in after and "table" in after, after)
    check("no page errors on the host's page", not herr, herr)
    b.close()

# IN THE GAME: the heap, and the repair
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
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; G.S.flags.bamboo = 0; }", spot); pg.wait_for_timeout(900)
# the crew as the host sends it after a storm: a chair's heap in front of him, a bench's heap below
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), T = (id, dx, dy, more) => c.things.push(Object.assign({ id, map: 'world', x: x + dx, y: y + dy, holds: null, found: null }, more));
  T('hc', 1, 0, { kind: 'site', makes: 'chair', heap: true, need: { bamboo: 4 }, got: {}, by: 'STORM' });
  T('hb', 1, 1, { kind: 'site', makes: 'bench', heap: true, need: { bamboo: 9, twine: 2 }, got: {}, by: 'STORM' }); T('hbr', 2, 1, { kind: 'siteend', of: 'hb', heap: true });
  c.weather = { rain: [], breaks: [Date.now()] }; new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900)
toast = ev("() => (G.toastText || (G.toasts && G.toasts.map(t => t.text || t).join(' ')) || '')"); L.shot(o + "2_heaps.png")
tile = lambda dx, dy: ev("([x, y]) => { const r = G.map.world, t = G.map.t[y - r.y0][x - r.x0]; return t.slice(t.indexOf('+') + 1); }", [spot[0] + dx, spot[1] + dy])
check("the broken chair lies as a small heap; the bench as a large one over its two tiles", [tile(1, 0), tile(1, 1), tile(2, 1)] == ["heap", "heap_l", "heap_r"], [tile(1, 0), tile(1, 1), tile(2, 1)])
check("the game has noted the break", ev("() => G.S.flags.breakSeen > 0"), toast)
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); opts = ev("() => G.listUI ? G.listUI.items.map(String) : []"); close()
check("A with nothing to give: it says it is a broken chair and what it wants; it cannot be taken down", "broken chair" in said.lower() and "TAKE IT DOWN" not in opts, [said, opts])
ev("() => { G.S.flags.bamboo = 3; G.player.dir = 'right'; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close()
check("3 bamboo in: still a heap", tile(1, 0) == "heap" and ev("() => G.S.flags.bamboo") == 0, tile(1, 0))
ev("() => { G.S.flags.bamboo = 5; G.player.dir = 'right'; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(1200); close(); L.shot(o + "3_repaired.png")
c = ev("() => { const q = G.survivorCrew().things.find(k => k.id === 'hc'); return { kind: q.kind, heap: !!q.heap, makes: q.makes || null }; }")
check("the fourth goes in and it is a chair again; he keeps the other 4", c == {"kind": "chair", "heap": False, "makes": None} and tile(1, 0) == "chair" and ev("() => G.S.flags.bamboo") == 4, [c, tile(1, 0), ev("() => G.S.flags.bamboo")])
check("no page errors in the game", not errs, errs)
L.close()
print("FAILS:", fails)
