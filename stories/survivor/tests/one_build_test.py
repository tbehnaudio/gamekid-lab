"""One way of building (Tom, 2026-12-11: "Yes, I want one build, one way of building"). The mat, the baskets, the pole and the net were made
at once from the backpack, which holds ten things at most (nine slots and the hands): so a player could never make the net (30 twine)
or the big basket (12 leaves). Now each is set down with the marker and filled a load at a time, like a chair; a mat, a pole or a net
then lies there to be picked up, and a basket stands there. Mending a worn pole is the same way. No doer points for these, as before."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/onebuild/"; os.makedirs(o, exist_ok=True); fails = []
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
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
def close(key="x"):
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press(key); pg.wait_for_timeout(300)
C = ev("() => ({ crafts: G.SURVIVOR_CRAFTS, builds: Object.keys(G.SURVIVOR_BUILDS), order: Object.keys(G.SURVIVOR_CRAFTS), slots: window.SURVIVOR_CATALOG.TUNE.pack.slots, pole: window.SURVIVOR_CATALOG.TUNE.pole })")
check("the catalogue: a mat, a pole and a net lie where they are made; a basket stands there", all(C["crafts"][k].get("lays") == k for k in ["mat", "pole", "net"]) and all(C["crafts"][k].get("becomes") == k for k in ["basket_s", "basket_l"]), C["crafts"])
check("the fault this mends: a net is 30 twine and a big basket 12 leaves, and a player holds %d" % (C["slots"] + 1), C["crafts"]["net"]["needs"]["twine"] > C["slots"] + 1 and C["crafts"]["basket_l"]["needs"]["leaf"] > C["slots"] + 1)
# open ground to build on: the hero stands with clear ground ahead
def spot():
    ev("""() => { const r = G.map.world, P = G.player, ok = (x, y) => { const t = G.islandGround(x, y); return t === 's' || t === 'g'; }; const x0 = r.x0 + P.tx, y0 = r.y0 + P.ty;
      for (let d = 0; d < 30; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const x = x0 + dx, y = y0 + dy; let free = true; for (let j = -2; j <= 2 && free; j++) for (let i = -2; i <= 2 && free; i++) if (!ok(x + i, y + j) || G.survivorGround().some(g => g.x === x + i && g.y === y + j) || G.survivorCrew().things.some(c => c.x === x + i && c.y === y + j)) free = false; if (free) { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'down'; return; } } }""")
    pg.wait_for_timeout(900)
spot()
ahead = lambda: ev("() => { const r = G.map.world, P = G.player, x = r.x0 + P.tx, y = r.y0 + P.ty + 1; return { thing: (G.survivorCrew().things.find(c => c.x === x && c.y === y) || null), ground: (G.survivorGround().find(g => g.x === x && g.y === y) || null) }; }")
def names():
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    n = ev("() => G.listUI ? G.listUI.items.map(s => String(s).trim()) : null"); return n
def pick(word):
    n = names(); i = [k for k, s in enumerate(n) if s.startswith(word)][0]
    for k in range(i): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(110)
    pg.keyboard.press("z"); pg.wait_for_timeout(600)
    return n
def place(word):
    n = pick(word); p = ev("() => G.survivorPlacing()")
    pg.keyboard.press("z"); pg.wait_for_timeout(600); close("x"); return n, p
A = lambda: (pg.keyboard.press("z"), pg.wait_for_timeout(700), close("x"))
ev("() => { const f = G.S.flags; f.hand = null; ['twine', 'leaf', 'bamboo', 'net', 'pole', 'mat', 'fish', 'coconut'].forEach(k => { f[k] = 0; }); f.doer = {}; }")
# ---- THE NET: three loads of ten
n, p = place("TWINE NET")
check("the list: everything that is made is on BUILD, the mat too (%d lines)" % len(n), all(any(s.startswith(w) for s in n) for w in ["SLEEPING MAT", "SMALL BASKET", "BIG BASKET", "BAMBOO POLE", "TWINE NET", "CHAIR"]), n)
st = ahead()["thing"]
check("TWINE NET: the marker is set down, like a chair's: it wants 30 twine and nothing is spent yet", p and p["ok"] and st and st["kind"] == "site" and st["makes"] == "net" and st["need"] == {"twine": 30} and F("net") == 0, st)
pg.screenshot(path=o + "1_net_marker.png")
loads = []
for k in range(3):
    ev("() => { const f = G.S.flags; f.twine = 9; f.hand = 'twine'; }"); A()
    t = ahead(); loads.append([F("twine"), ev("() => G.S.flags.hand"), (t["thing"] or {}).get("got"), (t["ground"] or {}).get("item")])
check("a load is what a player can carry, ten: three loads fill it (%s)" % loads, loads[0][:3] == [0, None, {"twine": 10}] and loads[1][2] == {"twine": 20} and loads[2][3] == "net", loads)
check("filled, the net lies there; the marker is gone", ahead()["thing"] is None and (ahead()["ground"] or {}).get("item") == "net")
pg.screenshot(path=o + "2_net_lies.png")
A(); has = ev("() => (G.S.flags.net || 0) + (G.S.flags.hand === 'net' ? 1 : 0)")
check("A picks it up: the net is yours to carry", has == 1 and ahead()["ground"] is None, [has, ahead()])
check("no doer points for a net, as when it was made at once", not ev("() => (G.S.flags.doer || {}).build"), ev("() => G.S.flags.doer"))
# ---- THE MAT: any time, even with one
ev("() => { const f = G.S.flags; f.net = 0; if (f.hand === 'net') f.hand = null; f.leaf = 3; f.mat = 0; f.matAt = null; }"); spot()
place("SLEEPING MAT"); A()
check("SLEEPING MAT: three leaves into the marker, and a mat lies there", F("leaf") == 0 and (ahead()["ground"] or {}).get("item") == "mat" and F("mat") == 0, ahead())
A(); check("A picks it up: it is your mat", F("mat") == 1 and ahead()["ground"] is None)
ev("() => { G.S.flags.leaf = 3; }"); n2 = names(); close("x")
check("with a mat, SLEEPING MAT is still on the list (Tom: \"it's fine if you build a mat while you have one\")", any(s.startswith("SLEEPING MAT") for s in n2), n2)
place("SLEEPING MAT"); A()
check("a second one is woven the same way", (ahead()["ground"] or {}).get("item") == "mat")
pg.keyboard.press("z"); pg.wait_for_timeout(700); close("x")
check("you carry one mat and a backpack has one place for a mat, so the second is in your hands (2026-12-11)", F("mat") == 1 and not ev("() => G.S.flags.mat2") and ev("() => G.S.flags.hand") == "mat" and not ahead()["ground"], [ev("() => G.S.flags.hand"), ahead()])
ev("() => { G.S.flags.hand = null; }")
spot()
# ---- THE BIG BASKET: two loads
ev("() => { const f = G.S.flags; f.leaf = 9; f.hand = null; }")
place("BIG BASKET"); A(); t = ahead()["thing"]
check("BIG BASKET: nine leaves in, the marker waits for three more", t and t["kind"] == "site" and t["got"] == {"leaf": 9} and F("leaf") == 0, t)
ev("() => { G.S.flags.leaf = 3; }"); A(); t = ahead()["thing"]
check("three more: a big basket stands there, an empty container", t and t["kind"] == "basket_l" and t.get("slots") == [] and t.get("cap") and "makes" not in t, t)
pg.screenshot(path=o + "3_basket.png")
spot()
# ---- MENDING A WORN POLE
ev("(n) => { const f = G.S.flags; f.pole = 1; f.poleWear = n; f.bamboo = 0; f.twine = 0; f.hand = null; }", C["pole"]["lasts"])
n3 = names(); close("x")
check("a worn pole: its line on BUILD is MEND POLE", any(s.startswith("MEND POLE") for s in n3) and not any(s.startswith("BAMBOO POLE") for s in n3), n3)
place("MEND POLE"); t = ahead()["thing"]
half = {k: -(-v * C["pole"]["mend"] // 1) for k, v in C["crafts"]["pole"]["needs"].items()}
check("the worn pole goes into the marker, which wants the mending's share (%s)" % t["need"], F("pole") == 0 and t["makes"] == "pole" and t.get("mend") and t["need"] == {k: int(v) for k, v in half.items()}, [t, half])
ev("(need) => { const f = G.S.flags; Object.keys(need).forEach(k => { f[k] = need[k]; }); }", t["need"]); A()
check("filled: a sound pole lies there", (ahead()["ground"] or {}).get("item") == "pole")
A(); hasp = ev("() => (G.S.flags.pole || 0) + (G.S.flags.hand === 'pole' ? 1 : 0)")
check("picked up, it fishes again: no wear on it", hasp == 1 and F("poleWear") == 0, [hasp, F("poleWear")])
check("no page errors", not errs, errs[:3])
L.close() if hasattr(L, "close") else None
print("\none way of building: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
