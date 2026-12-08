"""Bamboo stands (Tom, 2026-12-07): five near each camp, six canes each, one back every 2 hours. And six of a food in a backpack."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/bamboo/"; os.makedirs(o, exist_ok=True); fails = []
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
n = ev("""() => { const out = {}; ['TAVUA NE CAMP', 'TAVUA SE CAMP', 'MONURIKI CAMP', 'TAVUA SOUTH CAMP', 'MONU SW CAMP'].forEach(c => { const b = G.islandBeach(c), camp = G.survivorCampOf(b.x, b.y); const st = G.islandStands(camp).map(q => Math.max(Math.abs(q[0] - b.x), Math.abs(q[1] - b.y))); let k = 0; for (let y = b.y - 400; y <= b.y + 400; y++) for (let x = b.x - 400; x <= b.x + 400; x++) if (G.islandGround(x, y) === 'm' && G.survivorCampOf(x, y) === camp) k++; out[c] = [k, Math.min(...st), Math.max(...st)]; }); return out; }""")
check("every camp has exactly five stands on its ground, all 20 to 50 from its beach (21:59 call) (%s)" % n, all(v[0] == 5 and v[1] >= 20 and v[2] <= 50 for v in n.values()))
b = ev("() => { const a = G.islandPlace(); for (let q = 1; q < 80; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = a.x + dx, y = a.y + dy; if (G.islandGround(x, y) === 'm' && 'sgp'.includes(G.islandGround(x, y + 1))) return [x, y]; } return null; }")
ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; G.S.flags.hand = 'machete'; }", b); pg.wait_for_timeout(800)
left = lambda: ev("([x, y]) => G.survivorStand(x, y)", b)
canes = lambda: ev("() => G.survivorGround().filter(g => g.item === 'bamboo').length")
clear = lambda: ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground = (c.ground || []).filter(g => g.item !== 'bamboo'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }")
check("a whole stand has six canes", left() == 6, left()); L.shot(o + "1_whole.png")
for i in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(1700)
check("three chops: three canes down, three left", canes() == 3 and left() == 3, [canes(), left()]); pg.wait_for_timeout(300); L.shot(o + "2_half.png")
clear(); pg.wait_for_timeout(500)
for i in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(1700)
check("six in all, and the stand is cut down", canes() == 3 and left() == 0, [canes(), left()]); pg.wait_for_timeout(300); L.shot(o + "3_stumps.png")
clear(); pg.wait_for_timeout(500)
pg.keyboard.press("z"); pg.wait_for_timeout(1300); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
check("a seventh gives nothing, and says so (%s)" % s, canes() == 0 and "grows back" in s)
for k in range(3):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
age = lambda h: (ev("(h) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.bamboo).forEach(k => { c.bamboo[k][1] -= h * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", h), pg.wait_for_timeout(600))
age(1); check("an hour later, still nothing", left() == 0, left())
age(1.1); check("two hours: one cane is back", left() == 1, left())
age(4); check("six hours: three", left() == 3, left())
age(40); check("and never more than six", left() == 6, left())
# six of a food in the backpack
ev("() => { const f = G.S.flags; f.hand = null; f.coconut = 5; }")
c0 = ev("() => { const a = G.islandPlace(); const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground = (c.ground || []).filter(g => g.item !== 'coconut'); for (const d of [[1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0]]) { if (['s', 'g', 'p', 'y', 'G'].includes(G.islandGround(a.x + d[0], a.y + d[1])) && c.ground.filter(g => g.item === 'coconut').length < 2) c.ground.push({ id: 'g' + Math.random(), map: 'world', x: a.x + d[0], y: a.y + d[1], item: 'coconut' }); } localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); return c.ground.filter(g => g.item === 'coconut').map(g => [g.x - a.x, g.y - a.y]); }")
pg.wait_for_timeout(600)
r = ev("() => { const B = G.survivorBox; return null; }")
def grab(d):
    key = {(1, 0): "ArrowRight", (-1, 0): "ArrowLeft", (0, 1): "ArrowDown", (0, -1): "ArrowUp"}[tuple(d)]
    ev("(k) => { G.player.dir = { ArrowRight: 'right', ArrowLeft: 'left', ArrowDown: 'down', ArrowUp: 'up' }[k]; }", key); pg.wait_for_timeout(200)
    pg.keyboard.press("z"); pg.wait_for_timeout(700)      # into the hands
    pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(600)   # backpack: HANDS is the first square, A stows
    said = ev("() => (G.toastText && G.toastText()) || ''"); pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    return said
near = [d for d in c0 if abs(d[0]) + abs(d[1]) == 1]
print("   coconuts at", c0)
if len(near) >= 2:
    ev("() => { const f = G.S.flags; f.bamboo = 0; f.wood = 3; f.frond = 0; f.coconut = 5; f.canteen = 1; f.canteen_f = 0; f.map = 1; }")   # 8 of the 9 squares used (the map and the canteen are in their pockets)
    grab(near[0]); check("the ninth slot takes a coconut", ev("() => G.S.flags.coconut") == 6 and not ev("() => G.S.flags.hand"), ev("() => [G.S.flags.coconut, G.S.flags.hand]"))
    grab(near[1]); check("a full backpack takes no more: it stays in the hands", ev("() => G.S.flags.coconut") == 6 and ev("() => G.S.flags.hand") == "coconut", ev("() => [G.S.flags.coconut, G.S.flags.hand]"))
else:
    check("two coconuts could be laid beside him for the test", False, c0)
check("no page errors", not errs, errs); print("FAILS:", fails)
