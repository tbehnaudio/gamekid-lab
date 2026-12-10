"""Twine from the beach hibiscus (vau), 2026-12-09, step 5. Every camp has 12 within 60 tiles of its beach. With a blade a strip of bark is
cut and twisted: two a tree, and they grow back, slowest from bare (4 days, then 2)."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
T = ev("() => { const R = window.SURVIVOR_CATALOG.RESOURCES.vau; return { n: R.camp.n, band: R.camp.band, each: R.gives.twine.each, gaps: R.gives.twine.gaps }; }")
cnt = ev("() => { const o = {}; G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { o[q.name] = G.islandCount(q.name).vau; }); return o; }")
check("every camp has the catalogue's beach hibiscus within 60 tiles of its beach (12)", len(cnt) >= 5 and all(v == T["n"] for v in cnt.values()) and T["n"] == 12, cnt)
vau = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 70; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy, t = G.islandGround(x, y);
  if ((t === 'Y' || t === 'Yg') && 'sgp'.includes(G.islandGround(x, y + 1))) return [x, y]; } return null; }""")
check("one stands near the landing, with ground below it", vau is not None, vau)
ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; const f = G.S.flags; f.hand = null; f.twine = 0; f.machete = 0; }", vau); pg.wait_for_timeout(1000); L.shot(o + "twine_1_tree.png")
said = lambda: ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
def clear():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("z"); pg.wait_for_timeout(350)
left = lambda: ev("([x, y]) => G.survivorVau(x, y).left", vau)
lying = lambda: ev("() => G.survivorGround().filter(q => q.item === 'twine').length")
pg.keyboard.press("z"); pg.wait_for_timeout(700); s = said(); clear()
check("without a blade it only says what it is", "vau" in s and left() == T["each"], s)
ev("() => { G.S.flags.hand = 'machete'; }")
def strip(want):
    for k in range(6):
        if left() == want: break
        pg.keyboard.press("z"); pg.wait_for_timeout(800)
    pg.wait_for_timeout(900); clear()
strip(1)
check("with a machete a length is stripped: twine falls beside the tree, one strip left", lying() == 1 and left() == 1, [lying(), left()]); L.shot(o + "twine_2_cut.png")
ev("() => { const P = G.player; G.survivorGround().filter(q => q.item === 'twine').forEach(q => {}); }")
strip(0); n2 = lying()
check("the second strip: the tree is bare (two a tree)", left() == 0 and n2 >= 1, [left(), n2])
pg.keyboard.press("z"); pg.wait_for_timeout(700); s = said(); clear(); check("a third gives nothing, and says it grows back", "grows back" in s and left() == 0, s)
age = lambda h: (ev("(h) => { const v = G.survivorCrew().vau || {}; Object.keys(v).forEach(k => { v[k][1] -= h * 3600000; }); }", h), pg.wait_for_timeout(300))
age(T["gaps"][0] * 24 - 2); check("just short of the first wait: still bare", left() == 0, left())
age(3); check("past four days from bare: one strip is back", left() == 1, left())
age(T["gaps"][1] * 24); check("the second wait more: both; never more than two", left() == 2, left())
check("no page errors", not errs, errs); print("FAILS:", fails)
