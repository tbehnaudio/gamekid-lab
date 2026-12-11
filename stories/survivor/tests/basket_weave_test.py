"""Woven baskets (Tom, 2026-12-10: "making baskets is something that I've wanted from the beginning"; from pine leaves; "6 pine leaves for
small and 12 for the big is good"). On BUILD, woven from pine leaves, the basket is set down in front of you, empty; with no room there,
nothing is used."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/basket/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
C = ev("() => ({ s: G.SURVIVOR_CRAFTS.basket_s, l: G.SURVIVOR_CRAFTS.basket_l, builds: Object.keys(G.SURVIVOR_BUILDS).length, crafts: Object.keys(G.SURVIVOR_CRAFTS), cap: [G.SURVIVOR_BOXES.basket_s.cap, G.SURVIVOR_BOXES.basket_l.cap] })")
check("the catalogue: a small basket is 6 pine leaves, a big one 12", C["s"]["needs"] == {"leaf": 6} and C["l"]["needs"] == {"leaf": 12}, [C["s"], C["l"]])
def weave(k):
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    idx = C["builds"] + [c for c in C["crafts"] if not (c == "mat" and ev("() => G.survivorHasMat()"))].index(k)
    for i in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(110)
    pg.keyboard.press("z"); pg.wait_for_timeout(800)
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(250)
import mk   # (one way of building, 2026-12-11: a basket is set down with the marker and filled; two loads for the big one: one_build_test.py)
things = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}).things || []")
n0 = len([t for t in things() if t["kind"] == "basket_s"])
ev("() => { const f = G.S.flags; f.hand = null; f.leaf = 6; }"); mk.make(pg, ev, "SMALL BASKET")
b = [t for t in things() if t["kind"] == "basket_s"]
check("6 leaves: a small basket stands in front of you, empty, and the leaves are used", len(b) == n0 + 1 and F("leaf") == 0 and b[-1].get("slots") == [] and b[-1]["cap"] == C["cap"][0], [b[-1:] , F("leaf")])
L.shot(o + "1_small.png")
ev("() => { const f = G.S.flags; f.leaf = 11; }"); mk.make(pg, ev, "BIG BASKET"); st = mk.ahead(ev)["thing"]
check("11 leaves are not enough for a big one: its marker holds them and waits", F("leaf") == 0 and st and st["makes"] == "basket_l" and st["got"] == {"leaf": 11} and not [t for t in things() if t["kind"] == "basket_l"], st)
ev("() => { G.S.flags.leaf = 1; }"); mk.press_a(pg, ev)
bl = [t for t in things() if t["kind"] == "basket_l"]
check("the 12th: a big basket", len(bl) == 1 and F("leaf") == 0 and bl[0]["cap"] == C["cap"][1] and bl[0].get("slots") == [], [bl, F("leaf")])
ev("() => { G.S.flags.leaf = 6; }"); n1 = len(things()); mk.make(pg, ev, "SMALL BASKET", give=False, move=False)
check("no room ahead (a basket stands there): no marker goes down and nothing is used", F("leaf") == 6 and len(things()) == n1, [F("leaf"), len(things()), n1])
L.shot(o + "2_both.png")
check("no page errors", not errs, errs); print("FAILS:", fails)
