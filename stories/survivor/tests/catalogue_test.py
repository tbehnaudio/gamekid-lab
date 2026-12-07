"""New catalogue items in the game: one lies on the ground, you face it, pick it up, the backpack counts it."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
ids = ['fish','snail','cassava','chicken','egg','blanket','pillow','tarp','machete','pot','flint','fishgear']
for k, id in enumerate(ids):
    ok = ev("""(id) => { const P = G.player, r = G.map.world, D = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] }; for (const d in D) { const x = P.tx + D[d][0], y = P.ty + D[d][1], t = G.map.t[y][x]; if (typeof t === 'string' && 'sgpeqyG'.includes(t)) { P.dir = d; G.S.flags.ground.push({ map: 'world', x: r.x0 + x, y: r.y0 + y, item: id }); G.syncIsland(); return String(G.map.t[y][x]); } } return null; }""", id)
    pg.wait_for_timeout(250)
    if k == 3: L.shot("/home/claude/shots/open/chicken_on_sand.png")
    pg.keyboard.press("z"); pg.wait_for_timeout(700)
    check(id + ": lies there, A picks it up into the hands (Zelda way, 2026-12-05); the one before went into the backpack", bool(ok) and ok.endswith('+' + id) and ev("() => G.S.flags.hand") == id and (k == 0 or ev("(id) => G.S.flags[id]", ids[k - 1]) == 1), [ok, ev("() => G.S.flags.hand")])
    if k == 6: ev("(ids) => { ids.forEach(id => { G.S.flags[id] = 0; }); }", ids[:6])   # nine slots (2026-12-07): make room for the rest
pg.keyboard.press("Escape"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(400); pg.keyboard.press("x"); pg.wait_for_timeout(400)   # the backpack: A on the hands square puts the last one away
print(ev("() => G.packInside()"))
check("the backpack lists them", all(w in ev("() => G.packInside()") for w in ["Tarps: 1", "Machete: 1", "Pot: 1", "Fishing spear: 1"]))
check("no page errors", not errs, errs); print("FAILS:", fails)
