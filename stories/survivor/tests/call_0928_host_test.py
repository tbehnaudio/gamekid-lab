"""The build of 2026-12-13, 09:29, on the host's page: a raft broken under a computer player sets it on the sand (they never swim), and
the heap washes in to the shallows by the shore, where it stops."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    ev("() => { CREWVIEW.botsCfg && (CREWVIEW.crew.season.botsMode = 'off'); window.__ch = new BroadcastChannel('survivor-island'); window.SURVIVOR_CATALOG.TUNE.raft.drift = 0.2; }")
    G = "document.querySelector('#game').contentWindow.G"
    sp = ev("""() => { const G = %s, SW = G.survivorSwim, P = CREWVIEW.people.find(q => q.cast && !q.real), b = (G.ISLAND_SET.bounds || []).filter(q => q.kind === 'camp'); let best = null;
      for (const c of b) { const R = SW.regionOf(c.name); if (!R) continue; R.area.forEach((d, k) => { const x = k %% 65536, y = Math.floor(k / 65536); if (G.islandGround(x, y) === 'W' && d >= 6 && (!best || Math.abs(x - P.x) + Math.abs(y - P.y) < best[3])) best = [x, y, d, Math.abs(x - P.x) + Math.abs(y - P.y), P.who]; }); } return best; }""" % G)
    ok("found deep water in a swim area (%s)" % sp, sp is not None, sp)
    ev("(s) => { const P = CREWVIEW.people.find(q => q.who === s[4]); P.x = s[0]; P.y = s[1]; P.seen = true; P.away = false; P.job = null; CREWVIEW.crew.things.push({ id: 'zr', kind: 'raft', map: 'world', x: s[0], y: s[1], rider: s[4], holds: null, found: null }); }", sp)
    ev("(m) => window.__ch.postMessage(m)", {"t": "zorro", "act": "break", "id": "zr"}); pg.wait_for_timeout(150)
    st = ev("(s) => { const G = %s, c = CREWVIEW.crew.things.find(q => q.id === 'zr'), P = CREWVIEW.people.find(q => q.who === s[4]); return [c.kind, !!c.heap, c.makes, c.rider || null, String(G.islandGround(P.x, P.y))]; }" % G, sp)
    ok("the raft broken under a computer player: a heap, nobody on it, and they are set on the sand (%s)" % st, st[:4] == ["site", True, "raft", None] and st[4] in ("s", "e"), st)
    pg.wait_for_timeout(12000)
    a = ev("(s) => { const G = %s, c = CREWVIEW.crew.things.find(q => q.id === 'zr'), R = G.survivorSwim.areaFor(c.x, c.y); return [c.x, c.y, String(G.islandGround(c.x, c.y)), c.kind]; }" % G, sp)
    pg.wait_for_timeout(2500)
    a2 = ev("(s) => { const c = CREWVIEW.crew.things.find(q => q.id === 'zr'); return [c.x, c.y]; }", sp)
    ok("the heap washes in: from the deep %s to the shallows by the shore %s, and stops there" % (sp[:2], a), a[:2] != sp[:2] and a[2] != 'W' and a[3] == 'site' and a2 == a[:2], [sp, a, a2])
    ok("no page errors", not errs, errs)
    b.close()
print("\ncall 09:28 host: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
print("FAILS:", fails)
