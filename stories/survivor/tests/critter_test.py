"""Lizards and snakes (Tom, 2026-12-11): life on the island by day, each player's own. A lizard scurries up to the spot in front of you and
waits; press {A} at it and it darts away; it can never be caught. A snake slides across your path and away."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
o = "/home/claude/shots/critters/"; os.makedirs(o, exist_ok=True)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => { const ch = G.islandGround(x, y); return typeof ch === 'string' && ch.length === 1 && 'sgpG'.includes(ch) && !G.survivorGround().some(g => g.x === x && g.y === y); }; /* (2026-12-12: the whole island, not just the room on screen; the woods left no open 5 by 5 in the first room) */ for (let q = 0; q < 90; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; let all = true; for (let j = -2; j <= 2 && all; j++) for (let i = -2; i <= 2; i++) if (!ok(x + i, y + j)) { all = false; break; } if (all) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; }", spot); pg.wait_for_timeout(800)
check("a quiet stretch of open ground", spot is not None, spot)
ev("() => G.survivorCritterSpawn('lizard')"); c0 = ev("() => Object.assign({}, G.survivorCritter())")
for k in range(40):
    pg.wait_for_timeout(250)
    c = ev("() => G.survivorCritter() && Object.assign({}, G.survivorCritter())")
    if c and c.get("key"): break
P = ev("() => [G.player.tx, G.player.ty]")
check("a lizard appears a few tiles off and comes to the spot in front of you (%s to %s)" % ([round(c0['x']), round(c0['y'])], [c and c['x'], c and c['y']]), c and c["x"] == P[0] + 1 and c["y"] == P[1] and c.get("key"), [c0, c, P])
L.shot(o + "1_lizard.png")
pg.keyboard.press("z"); pg.wait_for_timeout(300); c2 = ev("() => G.survivorCritter() && Object.assign({}, G.survivorCritter())")
check("press {A} at it and it darts away, not caught", c2 and c2.get("flee") and not c2.get("key") and not ev("() => G.S.flags.lizard"), c2)
pg.wait_for_timeout(1500)
check("and it is gone", ev("() => G.survivorCritter()") is None)
ev("() => G.survivorCritterSpawn('snake')"); pg.wait_for_timeout(600); L.shot(o + "2_snake.png"); s0 = ev("() => Object.assign({}, G.survivorCritter())")
pg.wait_for_timeout(5000)
check("a snake slides across and away (%s)" % s0.get("kind"), s0.get("kind") == "snake" and ev("() => G.survivorCritter()") is None, s0)
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
