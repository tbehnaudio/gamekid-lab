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
# open ground ahead
spot = ev("() => { const P = G.player; for (let r = 3; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; const ok = q => { const ch = G.map.t[q[1]] && G.map.t[q[1]][q[0]]; return ch === 's' || ch === 'g'; }; if (ok([x, y]) && ok([x + 1, y]) && ok([x - 1, y]) && ok([x - 2, y]) && ok([x - 3, y])) return [x, y]; } return null; }")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.leaf = 6; }", spot); pg.wait_for_timeout(900)
things = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}).things || []")
n0 = len([t for t in things() if t["kind"] == "basket_s"])
weave("basket_s"); close()
b = [t for t in things() if t["kind"] == "basket_s"]
check("6 leaves: a small basket stands in front of you, empty, and the leaves are used", len(b) == n0 + 1 and F("leaf") == 0 and b[-1].get("slots") == [] and b[-1]["cap"] == C["cap"][0], [b[-1:] , F("leaf")])
L.shot(o + "1_small.png")
ev("() => { const f = G.S.flags; f.leaf = 11; }"); weave("basket_l"); close()
check("11 leaves are not enough for a big one: nothing is used", F("leaf") == 11 and not [t for t in things() if t["kind"] == "basket_l"])
for d in ["up", "down", "left"]:
    ev("(d) => { G.player.dir = d; G.S.flags.leaf = 12; }", d); weave("basket_l"); close()
    if [t for t in things() if t["kind"] == "basket_l"]: break
bl = [t for t in things() if t["kind"] == "basket_l"]
check("12 leaves: a big basket", len(bl) == 1 and F("leaf") == 0 and bl[0]["cap"] == C["cap"][1], [bl, F("leaf")])
ev("() => { G.player.dir = 'right'; G.S.flags.leaf = 6; }"); weave("basket_s"); close()
check("no room ahead (a basket stands there): nothing is used", F("leaf") == 6 and len([t for t in things() if t["kind"] == "basket_s"]) == n0 + 1, F("leaf"))
L.shot(o + "2_both.png")
check("no page errors", not errs, errs); print("FAILS:", fails)
