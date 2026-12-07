"""The map in the backpack (Tom, 2026-12-07): a fixed view, half size, lit only by fire; a steady red dot; a white border. The mini map is off."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/map/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
px = lambda x, y: ev("([x, y]) => { const d = G.ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }", [x, y])
check("the mini map is off (kept in the code, not drawn)", ev("() => G.overlays.some(f => f.name === 'drawMini')") and not (px(2, 108) == px(2, 130) and px(2, 108)[0] < 60 and px(20, 141) == px(2, 108)), [px(2, 108), px(2, 130)])
W = ev("() => G.survivorMap.win"); T = W["t"]; cols, rows = W["w"] // T, W["h"] // T
tile = lambda c, r: (W["x"] + c * T + 4, W["y"] + r * T + 4)
PAPER = ev("() => { const h = G.PAL[G.C.LV]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }")
def openmap():
    pg.evaluate("() => { G.runScript(G.survivorMap.open); }"); pg.wait_for_timeout(600)
def paper(c, r): 
    a = px(*tile(c, r)); return a == PAPER and a == px(tile(c, r)[0] - 3, tile(c, r)[1] - 3)
# no fire anywhere: the sheet is blank but for him
pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
for k in range(3): pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)   # across the grid to the hand
pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(150)                             # the map's pocket, under the hand (2026-12-07)
found = ev("() => (G.survivorPackSlot() || {}).name") == "MAP"
check("MAP has its own pocket in the backpack, under the hand", found)
pg.keyboard.press("z"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(700); L.shot(o + "1_dark.png")   # A, then OPEN
check("A opens the map", ev("() => !!G.survivorMap.view()"))
mid = (W["x"] + (cols // 2) * T + 3, W["y"] + (rows // 2) * T + 3); red = px(*mid)
check("he is a red dot in the middle (%s)" % red, red[0] > 180 and red[1] < 100)
pg.wait_for_timeout(500); check("and it does not blink", px(*mid) == red)
check("with no fire burning the sheet is blank paper", all(paper(c, r) for c, r in [(1, 1), (cols - 2, 1), (1, rows - 2), (cols - 2, rows - 2), (cols // 2 + 3, rows // 2)]))
b = px(2, 70); check("a white border round it (%s)" % b, b[0] > 245 and b[1] > 235)
pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(250); check("the D-pad does not slide it: the dot stays in the middle", px(*mid) == red and ev("() => !!G.survivorMap.view()"))
pg.keyboard.press("x"); pg.wait_for_timeout(500); check("B puts it away", not ev("() => !!G.survivorMap.view()") and not ev("() => !!G.busy"))
# a camp fire burning three tiles east of him: the ground a screen wide round it shows
at = ev("() => G.survivorMap.at()")
def fire(dx, dy, hours):
    ev("([x, y, h]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.things = (c.things || []).filter(t => t.kind !== 'firepit'); c.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', holds: null, need: 1, found: null, wood: 3, until: Date.now() + h * 3600000 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [at[0] + dx, at[1] + dy, hours]); pg.wait_for_timeout(600)
fire(3, 0, 2)
check("the game counts one fire lighting the map", ev("() => G.survivorMap.lights().length") == 1, ev("() => G.survivorMap.lights()"))
openmap(); L.shot(o + "2_fire.png")
R = ev("() => G.survivorMap.light.r"); cx, cy = cols // 2, rows // 2
check("the ground round the fire is drawn (not paper)", not paper(cx + 3 + 2, cy + 2) and not paper(cx + 3 - 4, cy) and not paper(cx + 3, cy - R))
check("%d tiles each way, and no further (the sheet is %d by %d, so only the west edge of the light is on it)" % (R, cols, rows), R == 8 and paper(cx + 3 - R - 1, cy) and not paper(cx + 3 - R, cy) and ev("([x, y, r]) => G.survivorMap.lit(x + r, y) && !G.survivorMap.lit(x + r + 1, y) && !G.survivorMap.lit(x + r, y + r)", [ev("() => G.survivorMap.lights()[0][0]"), ev("() => G.survivorMap.lights()[0][1]"), R]))
f = px(tile(cx + 3, cy)[0] - 1, tile(cx + 3, cy)[1]); check("the fire itself is marked (%s)" % f, f[0] > 200 and f[1] > 120 and f[2] < 120)
pg.keyboard.press("z"); pg.wait_for_timeout(500); check("A puts it away too", not ev("() => !!G.survivorMap.view()"))
# the fire goes cold: dark again
fire(3, 0, -1)
check("a cold fire lights nothing", ev("() => G.survivorMap.lights().length") == 0)
openmap(); check("and the sheet is blank again", paper(cx + 3 + 2, cy + 2) and paper(cx + 3 - 4, cy)); L.shot(o + "3_cold.png"); pg.keyboard.press("x"); pg.wait_for_timeout(400)
check("no page errors", not errs, errs)
print("FAILS:", fails)
