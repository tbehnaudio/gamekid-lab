"""Brush (Tom, 2026-12-12: "a little barrier, but you can chop them and get to the places you need to go a little quicker"; "they wouldn't
give any resources ... they would grow back"). One swing of a blade clears a tile of brush; it gives nothing; it grows back after
TUNE.brush.back game days; without a blade it stays. tags: world"""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/brush/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
b = ev("""() => { const a = G.islandPlace(); for (let q = 1; q < 90; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = a.x + dx, y = a.y + dy;
  if ((G.islandGround(x, y) === 'Tl' || G.islandGround(x, y) === 'Tv') && 'sgpG'.includes(G.islandGround(x, y + 1)) && G.islandGround(x, y + 1).length === 1) return [x, y]; } return null; }""")
check("there is brush near the camp", b is not None, b)
BACK = ev("() => window.SURVIVOR_CATALOG.TUNE.brush.back")
tile = lambda: ev("([x, y]) => { const r = G.ISLAND.where('world', x, y); const at = G.ISLAND.where ? null : null; const P = G.player; return G.map.t[P.ty - 1][P.tx]; }", b)
ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; G.S.flags.hand = null; }", b); pg.wait_for_timeout(800)
pg.keyboard.press("z"); pg.wait_for_timeout(1500)
check("without a blade the brush stays", tile() in ('Tl', 'Tv') and not ev("([x, y]) => G.survivorBrushCut(x, y)", b), tile())
for i in range(3):
    if not ev("() => !!G.dlg"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(400)
ev("() => { G.S.flags.hand = 'machete'; }"); pg.wait_for_timeout(200)
n0 = ev("() => G.survivorGround().length")
pg.keyboard.press("z"); pg.wait_for_timeout(1700); L.shot(o + "1_cleared.png")
check("one swing of the machete clears it", tile() == 'g' and ev("([x, y]) => G.survivorBrushCut(x, y)", b), tile())
check("it gives nothing", ev("() => G.survivorGround().length") == n0)
before = ev("() => { const P = G.player; return P.ty; }")
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(500)
check("you can walk through where it was", ev("() => G.player.ty") < before, [before, ev("() => G.player.ty")])
ev("([b, days]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const k = b[0] + ',' + b[1]; c.brush[k] -= (days + 0.01) * G.SURVIVOR_DAY_MS; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); }", [b, BACK])
pg.reload(); pg.wait_for_timeout(3000)
check("after %s game days it has grown back" % BACK, not ev("([x, y]) => G.survivorBrushCut(x, y)", b))
check("no page errors", not errs, errs[:3])
L.close()
print("\nbrush: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
