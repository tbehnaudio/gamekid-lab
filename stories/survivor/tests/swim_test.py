"""Swimming on top (Tom, 2026-12-12): your own camp's swim area out to the buoys, wade in the palest water with the backpack on, the blue only
with it off, half walking speed, a glide, the current takes you straight in, carry don't use, what you let go sinks, a storm closes the sea."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/swim/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
pos = lambda: ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; }")
gr = lambda: ev("() => { const w = G.map.world, P = G.player; return G.islandGround(w.x0 + P.tx, w.y0 + P.ty); }")
def hold(k, ms):
    pg.keyboard.down(k); pg.wait_for_timeout(ms); pg.keyboard.up(k); pg.wait_for_timeout(700)
R = ev("() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()); return R ? [R.camp, R.area.size, R.edge.size, R.stakes.length] : null; }")
check("the camp has its swim area, a rope round it and stakes on the sand at its ends", R and R[1] > 1000 and R[2] > 50 and R[3] >= 2, R)
d = ev("() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()); let m = 0; R.area.forEach(v => { m = Math.max(m, v); }); return m; }")
out = ev("() => window.SURVIVOR_CATALOG.TUNE.swim.out")
check("it runs out about two screens from the beach (%s tiles)" % d, d == out, [d, out])
# the start beach: straight up from (4492, 2554) is wet sand, shallows, lagoon, breakers, deep
ev("() => { G.S.flags.packAt = null; G.S.flags.hand = null; G.ISLAND.go({ x: 4492, y: 2552 }, false); G.player.dir = 'up'; }"); pg.wait_for_timeout(800)
hold("ArrowUp", 1500)
p1 = pos(); t1 = gr()
check("with the backpack on you wade into the palest water and stop where the blue starts", t1 in ("w", "v", "vs", "vw", "ve") and p1[1] == 2550, [p1, t1])
check("the backpack button gives a little shake", (ev("() => Date.now() - (G.survivorPackShake || 0)") or 99999) < 5000)
ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; G.S.flags.hand = 'ttorch_l'; G.S.flags.handLit = Date.now(); }")
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(1200); sp = ev("() => G.player.speed"); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(900)
p2 = pos()
check("with it off you swim on into the blue, at half walking speed (pace %s)" % sp, p2[1] < 2548 and ev("() => G.survivorSwim.swimming()") and sp == 1, [p2, sp])
L.shot(o + "1_swimming.png")
check("a lit torch goes out in the sea; you swim on carrying it", ev("() => G.S.flags.hand") == "ttorch", ev("() => G.S.flags.hand"))
ev("() => { G.S.flags.hand = null; }")
# a tap glides on a little, then stops (Tom, 2026-12-12, 18:37: a tap "just keeps going. It's not a glide")
g0 = pos(); pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(120); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(2500); g1 = pos()
gl = ev("() => window.SURVIVOR_CATALOG.TUNE.swim.glide")
check("a tap: a step and a short glide, then you stop (%s tiles)" % abs(g1[1] - g0[1]), 1 <= abs(g1[1] - g0[1]) <= 1 + gl + 1, [g0, g1, gl])
hold("ArrowUp", 9000)
p3 = pos(); edge = ev("() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()), w = G.map.world, P = G.player; return R.edge.has(w.x0 + P.tx + (w.y0 + P.ty - 1) * 65536); }")
check("the buoys stop you: the rope is just ahead", edge, [p3, edge])
L.shot(o + "2_buoys.png")
pg.wait_for_timeout(8500)
p4 = pos()
check("float still and the current takes you straight in (%s to %s)" % (p3, p4), p4[1] > p3[1] and p4[0] == p3[0], [p3, p4])
# carry, don't use: A2 lets it go and it sinks
ev("() => { G.S.flags.hand = 'bamboo'; }"); pg.keyboard.press("q"); pg.wait_for_timeout(500)
sb = ev("() => ((G.survivorCrew().seabed) || []).map(q => q.item)")
check("A2 while swimming: what you hold sinks where you are", ev("() => G.S.flags.hand") is None and "bamboo" in sb, sb)
# a storm closes the sea
ev("() => { const c = G.survivorCrew(); c.weather = { rain: [], storm: [[Date.now() - 1000]] }; }")
st = ev("() => G.survivorRain ? G.survivorRain() : null")
pg.wait_for_timeout(1500)
check("a storm: you wash up on the nearest beach (storm level %s)" % st, st == 2 and not ev("() => G.survivorSwim.inWater()"), [st, pos(), gr()])
# out of the water on the beach only, never up a pier ("Place to jump from", 2026-12-12 18:33)
pr = ev("""() => { const S = G.survivorSwim; for (const c of G.ISLAND_SET.bounds.filter(q => q.kind === 'camp')) { const R = S.regionOf(c.name); if (!R) continue; for (const [k] of R.area) { const x = k % 65536, y = Math.floor(k / 65536);
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (G.islandGround(x + dx, y + dy) === 'p') return [x, y, x + dx, y + dy]; } } return null; }""")
if pr:
    ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; }")
    ev("(p) => { G.ISLAND.go({ x: p[2], y: p[3] }, false); }", pr); pg.wait_for_timeout(1500)
    bl = ev("(p) => { const w = G.map.world, P = G.player; P.tx = p[0] - w.x0; P.ty = p[1] - w.y0; P.mx = P.my = 0; return [G.things.blocked(G.mapId, p[2] - w.x0, p[3] - w.y0), G.islandGround(p[0], p[1])]; }", pr)
check("in the water beside a pier, the pier is shut to you (%s)" % (pr,), pr is not None and bl[0], [pr, bl])
check("no page errors", not errs, errs)
print("\nswimming: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
