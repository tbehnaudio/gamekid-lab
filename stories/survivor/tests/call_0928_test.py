"""The build of 2026-12-13, 09:29: A at a pier's edge jumps you in (never with the backpack on; the boat first); a raft broken under you
leaves you swimming with what you hold."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/call0928/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ev("() => { G.ISLAND.go({ x: 4480, y: 2560 }, false); }"); pg.wait_for_timeout(800)
spot = ev("""() => { const SW = G.survivorSwim; for (let r = 1; r < 140; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
  const x = 4480 + dx, y = 2560 + dy; if (G.islandPierOf(x, y) == null || G.islandGround(x, y) !== 'p') continue;
  for (const [d, ex, ey] of [['down', 0, 1], ['up', 0, -1], ['left', -1, 0], ['right', 1, 0]]) if (SW.WET(G.islandGround(x + ex, y + ey)) && SW.areaFor(x + ex, y + ey) && G.islandPierOf(x + ex, y + ey) == null) return [x, y, d, x + ex, y + ey]; } return null; }""")
check("found a pier square beside water inside the buoy rope (%s)" % spot, spot is not None, spot)
if spot:
    STAND = """(p) => { G.ISLAND.go({ x: p[0], y: p[1] }, false); return 1; }"""
    ev(STAND, spot); pg.wait_for_timeout(800)
    here = lambda: ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; }")
    ev("(p) => { const P = G.player; P.dir = p[2]; G.S.flags.hand = null; G.S.flags.packAt = null; G.survivorPackShake = 0; }", spot)
    obj = ev("(p) => { const w = G.map.world; return !!G.OBJECTS[G.mapId + ':' + (p[3] - w.x0) + ',' + (p[4] - w.y0)]; }", spot)
    pg.keyboard.press("z"); pg.wait_for_timeout(700)
    st = [here(), ev("() => G.survivorPackShake > 0")]
    check("backpack on, A at the pier's edge: not into the water; the backpack button shakes (%s)" % st, obj or (st[0] == spot[:2] and st[1]), [st, obj])
    ev("(p) => { G.S.flags.packAt = { map: 'world', x: p[0], y: p[1] }; G.player.dir = p[2]; }", spot)
    L.shot(o + "1_pier_edge.png")
    pg.keyboard.press("z"); pg.wait_for_timeout(900)
    at = here()
    check("backpack off, A at the pier's edge: into the water (%s)" % at, obj or at == spot[3:], [at, spot, obj])
    L.shot(o + "2_jumped_in.png")
# a raft broken under you
w = ev("""() => { const SW = G.survivorSwim, m = G.map.world; for (let y = m.y0; y < m.y0 + G.map.h; y++) for (let x = m.x0; x < m.x0 + G.map.w; x++) if (/^(W|L|K)$/.test(G.islandGround(x, y)) && SW.areaFor(x, y)) return [x, y]; return null; }""")
if w:
    ev("""(p) => { const c = G.survivorCrew(), m = G.map.world, P = G.player, f = G.S.flags; c.things = (c.things || []).filter(t => t.id !== 'rf1'); c.things.push({ id: 'rf1', kind: 'raft', map: 'world', x: p[0], y: p[1], rider: f.me ? f.me.name : 'YOU', holds: null, found: null });
      f.packAt = { map: 'world', x: 4470, y: 2562 }; f.raft = 'rf1'; f.hand = 'coconut'; P.tx = p[0] - m.x0; P.ty = p[1] - m.y0; P.mx = P.my = 0; P.moving = false; }""", w)
    pg.wait_for_timeout(400)
    on = ev("() => G.S.flags.raft")
    ev("() => { const c = G.survivorCrew().things.find(t => t.id === 'rf1'); Object.assign(c, { makes: 'raft', kind: 'site', heap: true, need: { bamboo: 30 }, got: {}, by: 'BREAK', rider: null }); }")
    pg.wait_for_timeout(500)
    st = ev("() => { const w = G.map.world, P = G.player; return [G.S.flags.raft, G.S.flags.hand, G.survivorSwim.swimming(), w.x0 + P.tx, w.y0 + P.ty]; }")
    check("the raft broken under you: you are in the water there, swimming, still holding the coconut (%s)" % st, on == 'rf1' and st == [None, 'coconut', True, w[0], w[1]], [on, st])
    L.shot(o + "3_raft_broke.png")
else:
    check("found blue water", False)
check("no page errors", not errs, errs)
L.close()
print("\ncall 09:28: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
print("FAILS:", fails)
