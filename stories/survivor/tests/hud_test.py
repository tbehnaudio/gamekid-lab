"""Small wedge top left, held tools top right (2026-12-02)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/hud/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:200] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
px = lambda x, y: ev("([x,y]) => { const c = document.querySelector('canvas'); const k = c.width / 160; const d = c.getContext('2d').getImageData(Math.floor(x*k), Math.floor(y*k), 1, 1).data; return [d[0],d[1],d[2]]; }", [x, y])
def setv(v): ev("(v) => { G.S.flags.belly = { v, t: Date.now(), fed: 0 }; }", v); pg.wait_for_timeout(300)
for name, v in (("empty", 0), ("low", 0.5), ("full", 1), ("green", 1.5)):
    setv(v); L.shot(o + name + ".png")
setv(1); a = px(11, 8); setv(0); b = px(11, 8)   # inside the third bar
setv(0.74); c = px(11, 6); setv(0.52); d = px(11, 6); e = px(11, 10)   # the top of the third bar's fill: there just under three bars, gone when the band is nearly spent
check("the top bar's fill sinks as the belly drains through its band, and its frame stays", c != d and e == a, [c, d, e, a])
setv(0); f = px(10, 8); check("an empty bar is still there as a frame", f != px(13, 8), [f, px(13, 8)])
check("the bar is in the top left corner and fills", a != b, [a, b])
r0 = px(152, 8); ev("() => { G.S.flags.machete = 1; }"); pg.wait_for_timeout(300); r1 = px(152, 4)
check("a held tool shows top right", px(147, 2) != r0 or r1 != r0, [r0, r1]); L.shot(o + "held1.png")
ev("() => { G.S.flags.pot = 1; G.S.flags.belly = { v: 1.5, t: Date.now(), fed: 0 }; }"); pg.wait_for_timeout(300); L.shot(o + "held2.png")
ev("() => { G.S.flags.packAt = { map: 'world', x: 1, y: 1 }; }"); pg.wait_for_timeout(300); L.shot(o + "nopack.png")
check("with the backpack set down, the tool takes the outside slot", px(152, 4) != px(126, 4))
ev("() => { G.S.flags.packAt = null; }")
ev("() => { G.toast('IN YOUR BACKPACK: COOKED FISH'); }"); pg.wait_for_timeout(300); L.shot(o + "toast.png")
check("no page errors", not errs, errs); print("FAILS:", fails)
