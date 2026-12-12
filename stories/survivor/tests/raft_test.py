"""The raft, ridden (Tom, 2026-12-12): backpack off, A facing it to get on; it goes where you go over your swim area's water, slowly, the
paddles working by themselves; a pole fishes from it; no net; A at the sand steps off; left empty it drifts straight in (the host's page)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/raft/"; os.makedirs(o, exist_ok=True); fails = []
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
# a raft in the shallows by the start beach, just off the wet sand
ev("""() => { const c = G.survivorCrew(); c.things = (c.things || []).filter(t => t.kind !== 'raft'); c.things.push({ id: 'raft1', kind: 'raft', map: 'world', x: 4492, y: 2550, holds: null, found: null }); G.survivorCrewSave(); G.syncIsland(); }""")
ev("() => { G.S.flags.packAt = null; G.S.flags.hand = null; G.ISLAND.go({ x: 4492, y: 2551 }, false); G.player.dir = 'up'; }"); pg.wait_for_timeout(900)
pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("backpack on: A at it does not put you on", not ev("() => G.S.flags.raft"))
ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; }")
pg.keyboard.press("z"); pg.wait_for_timeout(600)
check("backpack off: A facing it, and you are on it", ev("() => G.S.flags.raft") == "raft1" and pos() == [4492, 2550], [ev("() => G.S.flags.raft"), pos()])
check("the others are told (pose raft), and it is drawn round you", ev("() => G.survivorPose().raft") is True and "raft" in ev("() => G.player.style.addons.map(a => Array.isArray(a) ? a[0] : a)"))
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(1600); sp = ev("() => G.player.speed"); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(900)
p1 = pos(); r1 = ev("() => { const c = G.survivorCrew().things.find(t => t.id === 'raft1'); return [c.x, c.y, c.rider]; }")
check("it goes where you go, out over the water, slowly (pace %s)" % sp, p1[1] < 2548 and sp == 1 and r1[:2] == p1 and r1[2], [p1, r1])
L.shot(o + "1_on_the_raft.png")
# no net from it
ev("() => { G.S.flags.hand = 'net'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
said = ev("() => G.dlg ? JSON.stringify(G.dlg.lines || G.dlg) : ''")
for k in range(3):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(300)
check("no net from the raft: it holds one, and a net takes two", "raft" in said.lower() or "two" in said.lower(), said)
ev("() => { G.S.flags.hand = null; }")
# back to the sand and off
ev("() => { G.player.dir = 'down'; }")
pg.keyboard.down("ArrowDown"); pg.wait_for_timeout(2400); pg.keyboard.up("ArrowDown"); pg.wait_for_timeout(700)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
p2 = pos(); r2 = ev("() => { const c = G.survivorCrew().things.find(t => t.id === 'raft1'); return [c.x, c.y, c.rider || null]; }")
check("A facing the sand: off you step, and it stays on the water, free", not ev("() => G.S.flags.raft") and r2[2] is None and ev("([x, y]) => G.survivorSwim.WET(G.islandGround(x, y))", r2[:2]), [p2, r2])
check("no page errors", not errs, errs)
print("\nthe raft: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
