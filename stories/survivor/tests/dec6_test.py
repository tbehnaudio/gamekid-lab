"""6 December fixes: a tool comes out of the backpack, the mini map, a turned rock looks turned."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html?host=1", phone=True); pg = L.pg; ev = L.ev; errs = []
pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => !!(window.G && G.S && G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI)"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2500)
px = lambda x, y: ev("([x, y]) => { const d = G.ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }", [x, y])
check("the mini map is switched off for now (Tom, 2026-12-06, later: the backpack map is tried in its place)", ev("() => G.overlays.some(f => f.name === 'drawMini')") and not (px(2, 108) == px(2, 130) and px(2, 108)[0] < 60 and px(20, 141) == px(2, 108)), [px(2, 108), px(2, 130)])
# the belly: separate bars like a phone's signal (Tom, 2026-12-06)
ev("() => { const b = G.S.flags.belly; b.v = 0.5; b.t = Date.now(); }"); pg.wait_for_timeout(300)
dark = px(2, 11); check("half a belly: two bars are filled, with a gap between them, and the third stands as an empty frame", px(2, 9) == dark and px(5, 9) != dark and px(3, 9) != dark and px(7, 8) == px(3, 9) and px(10, 8) == dark and px(11, 8) != px(7, 8), [px(2, 9), px(5, 9), px(3, 9), px(7, 8), px(10, 8), px(11, 8)])
# Zorro and the machete (Tom, 2026-12-06: "The host character, Zorro, cannot hold the machete")
ev("() => { const f = G.S.flags; f.sword = 0; f.hand = null; f.machete = 1; f.coconut = 0; }"); pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("the host takes a machete out of the backpack into his hands", ev("() => G.S.flags.hand") == "machete" and ev("() => G.S.flags.machete") == 0 and not ev("() => !!G.dlg"), ev("() => JSON.stringify([G.S.flags.hand, G.S.flags.machete])"))
for k in range(3):
    if ev("() => !!G.dlg || !!G.survivorPackAt()"): pg.keyboard.press("x"); pg.wait_for_timeout(300)
ev("() => { const f = G.S.flags; f.hand = null; f.pot = 1; f.machete = 0; }"); pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("and a pot, the same", ev("() => G.S.flags.hand") == "pot")
for k in range(3):
    if ev("() => !!G.dlg || !!G.survivorPackAt()"): pg.keyboard.press("x"); pg.wait_for_timeout(300)
check("no page errors", not errs, errs)
print("FAILS:", fails)
