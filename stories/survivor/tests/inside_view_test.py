"""The shelter's inside view (Tom, 2026-12-10, 01:06 to 01:10): {A} at the roofed shelter, empty-handed, looks inside under the roof: its beds,
whose mat lies on each; {B} comes back out. You never leave your spot on the map."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
o = "/home/claude/shots/inside/"; os.makedirs(o, exist_ok=True)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => { const ch = G.map.t[y - r.y0] && G.map.t[y - r.y0][x - r.x0]; return ch === 's' || ch === 'g'; }; for (let q = 0; q < 40; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2, 3].every(i => ok(x + i, y) && ok(x + i, y + 1) && ok(x + i, y - 1))) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; G.S.flags.matAt = { map: 'world', x: x + 1, y }; }", spot); pg.wait_for_timeout(800)
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), now = Date.now();
  c.things.push({ id: 'gr0', kind: 'shelter', map: 'world', x: x + 1, y, holds: null, found: null, wear: { v: 0, t: now } }); [1, 2].forEach(i => c.things.push({ id: 'gr' + i, kind: 'shelter', of: 'gr0', n: i, map: 'world', x: x + 1 + i, y, holds: null, found: null }));
  c.mats = { BEN: { map: 'world', x: x + 2, y } };
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
w0 = ev("() => [G.player.tx, G.player.ty, G.mapId]")
pg.keyboard.press("z"); pg.wait_for_timeout(700)
I = ev("() => G.survivorInsideNow && JSON.parse(JSON.stringify(G.survivorInsideNow))")
me = ev("() => G.S.flags.name || (G.survivorMe && G.survivorMe()) || null")
check("{A} at the roofed shelter looks inside: three beds, my mat, BEN's, one free (%s)" % I, I and [b["who"] is not None for b in I["beds"]] == [True, True, False] and I["beds"][1]["who"] == "BEN", I)
L.shot(o + "1_inside.png")
check("I have not moved on the map", ev("() => [G.player.tx, G.player.ty, G.mapId]") == w0)
pg.keyboard.press("x"); pg.wait_for_timeout(500)
check("{B} comes back out", ev("() => !G.survivorInsideNow && !G.busy"))
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
