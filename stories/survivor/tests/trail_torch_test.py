"""The trail torch (Tom, 2026-12-06/07; 2026-12-10: one bamboo, and each lighting burns a coconut husk): built from 1 bamboo; unlit; lit at a burning fire or from a lit torch; held, planted, picked up; hands only; lights the map."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/ttorch_"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1) && ok(x - 1, y)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
things = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').things || [])")
tile = lambda dx, dy: ev("([dx, dy]) => { const P = G.player; return String(G.map.t[P.ty + dy][P.tx + dx]); }", [dx, dy])
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
items = lambda: ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
line = lambda: ev("() => G.sanitize(G.survivorHands.line())")
def pick(label):
    it = items() or []; idx = next((i for i, t in enumerate(it) if t.startswith(label)), None)
    if idx is None: return False
    for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); return True
def close():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
face = lambda d: (ev("(d) => { G.player.dir = d; }", d), pg.wait_for_timeout(250))
P = lambda: ev("() => G.survivorPlacing()")
def build(name):
    pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    for k in range(8):
        if ev("() => { const v = G.survivorPackAt(); return v && v.at === 'side' && v.side === 'build'; }"): break
        pg.keyboard.press("ArrowRight" if not ev("() => G.survivorPackAt().at === 'side'") else ("ArrowDown" if ev("() => ['sched', 'journal'].includes(G.survivorPackAt().side)") else "ArrowUp")); pg.wait_for_timeout(150)
    pg.keyboard.press("z"); pg.wait_for_timeout(600); return pick(name)

ground = lambda: ev("() => G.survivorGround().filter(g => /^ttorch/.test(g.item)).map(g => [g.item, g.x, g.y])")
hand = lambda: ev("() => G.S.flags.hand")
B = ev("() => G.SURVIVOR_BUILDS"); check("the Build list has the trail torch: 1 bamboo", B.get("ttorch", {}).get("needs") == {"bamboo": 1}, B.get("ttorch"))
ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 2; f.frond = 2; f.wood = 0; }"); face("up")
check("it is in the list", build("TRAIL TORCH")); pg.keyboard.press("z"); pg.wait_for_timeout(600)
t = things(); check("A sets its marker down", len(t) == 1 and t[0]["kind"] == "site" and t[0]["makes"] == "ttorch", t); pg.wait_for_timeout(300); L.shot(o + "1_site.png")
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(700)
if items(): pick("GIVE") or pick("ADD") or pg.keyboard.press("z"); pg.wait_for_timeout(600)
close()
g = ground(); check("giving it its bamboo builds it: an unlit trail torch stands there, and the fronds are left alone", len(g) == 1 and g[0][0] == "ttorch" and len(things()) == 0 and F("bamboo") == 1 and F("frond") == 2, [g, things(), F("bamboo"), F("frond")]); pg.wait_for_timeout(300); L.shot(o + "2_built.png")
check("on the ground it is drawn planted", tile(0, -1).endswith("+ttorch"), tile(0, -1))
pg.keyboard.press("z"); pg.wait_for_timeout(800); check("A picks it up", hand() == "ttorch" and len(ground()) == 0, [hand(), ground()])
# hands only
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(600); pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
if ev("() => !!G.survivorPackAt()"): pg.keyboard.press("x"); pg.wait_for_timeout(400)
check("it will not go in the backpack: hands only", hand() == "ttorch" and F("ttorch") == 0, [hand(), F("ttorch")])
# a cold fire does not light it; a burning one does
at = ev("() => G.islandPlace()")
def fire(hours):
    ev("([x, y, h]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.things = (c.things || []).filter(t => t.kind !== 'firepit'); c.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', holds: null, need: 1, found: null, wood: 3, until: Date.now() + h * 3600000 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [at["x"], at["y"] - 1, hours]); pg.wait_for_timeout(900)
fire(-1); face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(800); close(); check("a cold fire does not light it", hand() == "ttorch", hand())
ev("() => { G.S.flags.flint = 1; }"); check("a flint in the pack does not light it either (nothing offers to)", hand() == "ttorch")
fire(3); face("up"); ev("() => { G.S.flags.husk = 0; }"); pg.keyboard.press("z"); pg.wait_for_timeout(800); close(); check("a burning fire does not light it without a husk", hand() == "ttorch", hand())
ev("() => { G.S.flags.husk = 3; }"); pg.keyboard.press("z"); pg.wait_for_timeout(800); close(); check("with a husk a burning fire lights it, and the husk is burnt", hand() == "ttorch_l" and F("husk") == 2, [hand(), F("husk")])
check("lighting it is a doer job: 0.31 a lighting (a quarter point, then a quarter more: 2026-12-11)", ev("() => (G.S.flags.doer || {}).torch") == 1 and ev("() => window.SURVIVOR_CATALOG.TUNE.doer.torch") == 0.31, ev("() => G.S.flags.doer")); pg.wait_for_timeout(300); L.shot(o + "3_lit_in_hand.png")
# lit in the hand it lights the map round him
check("lit in his hand, it lights the map where he stands", ev("() => G.survivorMap.lights().some(q => q[2] === 'hand')") and ev("() => { const a = G.islandPlace(); return G.survivorMap.lit(a.x - 4, a.y + 2); }"))
# plant it; it stays lit; it lights the map; the fire can go cold
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(t => t.kind !== 'firepit'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(800)
face("left"); pg.keyboard.press("q"); pg.wait_for_timeout(1200)
g = ground(); check("A2 plants it in front of him, still burning", hand() is None and len(g) == 1 and g[0][0] == "ttorch_l" and g[0][1] == at["x"] - 1, [hand(), g]); pg.wait_for_timeout(300); L.shot(o + "4_planted.png")
check("planted and lit, it lights the map 8 tiles each way", ev("() => G.survivorMap.lights().some(q => q[2] === 'torch')") and ev("([x, y]) => G.survivorMap.lit(x - 8, y) && !G.survivorMap.lit(x - 10, y)", [g[0][1], g[0][2]]))
pg.evaluate("() => { G.runScript(G.survivorMap.open); }"); pg.wait_for_timeout(600); L.shot(o + "5_map.png"); pg.keyboard.press("x"); pg.wait_for_timeout(400)
# a second torch, unlit, takes its flame from the planted one
ev("() => { const f = G.S.flags; f.hand = 'ttorch'; }"); face("left"); pg.keyboard.press("z"); pg.wait_for_timeout(800)
check("an unlit torch in the hand takes flame from the planted one, for a husk", hand() == "ttorch_l" and ground()[0][0] == "ttorch_l" and F("husk") == 1, [hand(), ground(), F("husk")])
# and the other way: put the planted one out by hand (test only), light it from the hand
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground.forEach(g => { if (g.item === 'ttorch_l') g.item = 'ttorch'; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(900)
check("(test) the planted one is out, and off the map", ground()[0][0] == "ttorch" and not ev("() => G.survivorMap.lights().some(q => q[2] === 'torch')"), ground())
face("left"); pg.keyboard.press("z"); pg.wait_for_timeout(800)
check("a lit torch in the hand relights it, for a husk", ground()[0][0] == "ttorch_l" and hand() == "ttorch_l" and F("husk") == 0, [ground(), hand(), F("husk")])
check("no page errors", not errs, errs); print("FAILS:", fails)
