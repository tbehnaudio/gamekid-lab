"""The build of 2026-12-13, 07:27, on the host's page (the island's server): Zorro's sword breaks one thing as Break does, and knocks a
person a square back (the backpack decides if water may take them); the Merge event's Their things moves what the old camps carried."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/call0727/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(350))
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
    tool("gear"); click("#demo"); pg.wait_for_timeout(2500)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { c.dials = Object.assign({}, c.dials, { build: 0 }); }); window.__ch = new BroadcastChannel('survivor-island'); }")
    send = lambda m: (ev("(m) => window.__ch.postMessage(m)", m), pg.wait_for_timeout(400))
    # break: a chair, one swing
    ev("() => { const c = CREWVIEW.crew, P = CREWVIEW.people.find(q => q.cast); c.things.push({ id: 'zch', map: 'world', x: P.x + 3, y: P.y + 3, kind: 'chair', holds: null, found: null }, { id: 'zch2', map: 'world', x: P.x + 4, y: P.y + 3, kind: 'chair', holds: null, found: null }); }")
    send({"t": "zorro", "act": "break", "id": "zch"})
    T = ev("() => ['zch', 'zch2'].map(i => { const c = CREWVIEW.crew.things.find(q => q.id === i); return [c.kind, !!c.heap, c.makes || null]; })")
    ok("Zorro's swing at a chair: that chair is a heap to mend, as after Break; the one beside it stands (%s)" % T, T == [["site", True, "chair"], ["chair", False, None]], T)
    # knock on land
    G = "document.querySelector('#game').contentWindow.G"
    spot = ev("""() => { const G = %s, P = CREWVIEW.people.find(q => q.cast && !q.real), wk = (x, y) => 'sg'.includes(String(G.islandGround(x, y))) && !CREWVIEW.people.some(q => q.x === x && q.y === y);
      for (let r = 0; r < 40; r++) for (let dx = -r; dx <= r; dx++) { const x = P.x + dx, y = P.y + r; if (wk(x, y) && wk(x + 1, y) && !CREWVIEW.crew.things.some(c => (c.x === x || c.x === x + 1) && c.y === y)) return [x, y, P.who]; } return null; }""" % G)
    ev("(s) => { const P = CREWVIEW.people.find(q => q.who === s[2]); P.x = s[0]; P.y = s[1]; P.seen = true; P.away = false; }", spot)
    ev("(m) => window.__ch.postMessage(m)", {"t": "zorro", "act": "knock", "x": spot[0], "y": spot[1], "dx": 1, "dy": 0}); pg.wait_for_timeout(30)
    at = ev("(s) => { const P = CREWVIEW.people.find(q => q.who === s[2]); return [P.x, P.y]; }", spot)
    ok("knocked a square straight back on land (%s to %s)" % (spot[:2], at), at == [spot[0] + 1, spot[1]], [spot, at])
    # into the water: the backpack decides
    w = ev("""() => { const G = %s, SW = G.survivorSwim, wade = t => /^(w|v|vs|vw|ve)$/.test(t), P = CREWVIEW.people.find(q => q.cast && !q.real);
      for (let r = 1; r < 120; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = P.x + dx, y = P.y + dy, t = G.islandGround(x, y);
        const inS = (x, y) => (G.ISLAND_SET.bounds || []).filter(b => b.kind === 'camp').some(b => { const R = SW.regionOf(b.name); return R && R.area.has(x + y * 65536); }); if (!wade(t) || !inS(x, y) || G.islandPierOf(x, y) != null) continue;
        for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (/^(W|L|K)$/.test(G.islandGround(x + ex, y + ey)) && inS(x + ex, y + ey)) return [x, y, ex, ey, P.who]; } return null; }""" % G)
    if w:
        put = "(s) => { const P = CREWVIEW.people.find(q => q.who === s[4]); P.x = s[0]; P.y = s[1]; P.seen = true; P.away = false; P.pack = s[5]; P.packAt = s[5] ? null : { map: 'world', x: 1, y: 1 }; }"
        where = "(s) => { const P = CREWVIEW.people.find(q => q.who === s[4]); return [P.x, P.y]; }"
        ev(put, w + [True]); ev("(m) => window.__ch.postMessage(m)", {"t": "zorro", "act": "knock", "x": w[0], "y": w[1], "dx": w[2], "dy": w[3]}); pg.wait_for_timeout(30)
        a1 = ev(where, w)
        ev(put, w + [False]); ev("(m) => window.__ch.postMessage(m)", {"t": "zorro", "act": "knock", "x": w[0], "y": w[1], "dx": w[2], "dy": w[3]}); pg.wait_for_timeout(30)
        a2 = ev(where, w)
        ok("in the shallows by the blue: backpack on, they stay put; no backpack, into the blue (%s, %s)" % (a1, a2), a1 == w[:2] and a2 == [w[0] + w[2], w[1] + w[3]], [w, a1, a2])
    else:
        ok("found shallows beside the blue", False)
    ok("no page errors", not errs, errs)
    b.close()
print("\ncall 07:27 host: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
print("FAILS:", fails)
