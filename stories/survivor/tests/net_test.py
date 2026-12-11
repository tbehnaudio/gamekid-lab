"""The twine net a player makes (Tom, 2026-12-09): "I'm fine with a net you build too"; made gear about half as good as won; "the price alone
will be fine"; the catch is "not locked to a person". 30 twine; worked by two; 2 to 4 fish a cast; two casts a day in a camp's water (C)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/net/"; os.makedirs(o, exist_ok=True); fails = []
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
def close(key="x"):
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press(key); pg.wait_for_timeout(300)
said = lambda: ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
C = ev("() => ({ craft: G.SURVIVOR_CRAFTS.net, tune: G.SURVIVOR_NET, builds: Object.keys(G.SURVIVOR_BUILDS).length, crafts: Object.keys(G.SURVIVOR_CRAFTS), vau: window.SURVIVOR_CATALOG.RESOURCES.vau })")
T = C["tune"]; start = C["vau"]["camp"]["n"] * C["vau"]["gives"]["twine"]["each"]
check("the catalogue: a twine net is made of 30 twine", C["craft"]["needs"] == {"twine": 30}, C["craft"])
check("the price is the brake: it is more twine than a camp's trees hold at the start (%d)" % start, C["craft"]["needs"]["twine"] > start, start)
check("3 fish a cast on a shoal, 1 in open water with a rest between; the second person within 2 tiles; no count of casts", T["fish"] == [3, 3] and T["open"] == 1 and T["rest"] == 270 and T["empty"] == 0.5 and T["lasts"] == 20 and "casts" not in T and T["near"] == 2, T)
import mk   # (one way of building, 2026-12-11: the net is set down with the marker and filled; how a load of ten goes in: one_build_test.py)
ev("() => { const f = G.S.flags; f.hand = null; f.twine = 29; f.net = 0; f.pole = 0; f.fishgear = 0; f.fish = 0; }"); mk.make(pg, ev, "TWINE NET")
st = mk.ahead(ev)["thing"]
check("with 29 twine no net yet: the marker holds them and waits for one more", F("net") == 0 and F("twine") == 0 and st and st["makes"] == "net" and st["got"] == {"twine": 29}, [F("net"), F("twine"), st])
ev("() => { G.S.flags.twine = 1; }"); mk.press_a(pg, ev); lies = (mk.ahead(ev)["ground"] or {}).get("item"); mk.press_a(pg, ev); mk.pack_it(ev, "net")
check("with the 30th it is made: it lies there, is picked up, and the twine is spent", lies == "net" and F("net") == 1 and F("twine") == 0, [lies, F("net"), F("twine")])
SH = ev("() => G.SURVIVOR_SHOAL")
shore = ev("""() => { const r = G.map.world, P = G.player, camp = G.survivorWater(r.x0 + P.tx, r.y0 + P.ty), land = (x, y) => { const t = G.islandGround(x, y); return typeof t === 'string' && 'sgp'.includes(t[0]) && t.length === 1; };
  for (const s of G.survivorShoals(camp)) for (const d of [[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']]) { const x = s.x + d[0], y = s.y + d[1]; if (land(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => land(x + i, y + j))) return [x, y, d[2], s.i, camp]; } return null; }""")
print("   shore beside a shoal:", shore)
def stand(): ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; G.S.flags.boat = false; }", shore); pg.wait_for_timeout(900)
lying = lambda: ev("() => G.survivorGround().filter(q => q.item === 'fish').length")
left = lambda: ev("([x, y, d, i, camp]) => G.survivorShoals(camp).find(s => s.i === i).left", shore)
stand(); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = said(); close("z")
check("alone, the net is not cast: it takes two", "takes two" in s and lying() == 0 and left() == SH["fish"], [s, lying(), left()])
ev("""() => { const P = G.player, t = G.map.t, PL = 'sgp'; let at = null; [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2]].some(([i, j]) => { const c = t[P.ty + j] && t[P.ty + j][P.tx + i]; if (typeof c === 'string' && PL.includes(c[0])) { at = [P.tx + i, P.ty + j]; return true; } });
  const w = G.ISLAND.where(G.mapId, at[0], at[1]); window.__ch = new BroadcastChannel('survivor-island'); window.__ch.postMessage({ t: 'cast', list: [{ id: 'm1', name: 'MATE', tribe: 0, look: { hair: 15, hairStyle: 0, skin: 8, cloth: 'tribe' }, buff: 9, x: w.x, y: w.y, dir: 'down' }] }); }""")
pg.wait_for_timeout(900)
print("   mate:", ev("() => G.npcs.filter(n => n.cast && n.map === G.mapId).map(n => [n.tx, n.ty])"), ev("() => [G.player.tx, G.player.ty]"))
def cast():
    n0 = lying()
    for k in range(T["work"] + 2):
        pg.keyboard.press("z"); pg.wait_for_timeout(450)
        if ev("() => !!G.dlg"): break
    pg.wait_for_timeout(2600); return lying() - n0
n1 = cast(); L.shot(o + "1_cast.png")
check("with someone standing by, on a shoal: the cast brings 3 fish onto the sand, and they are gone from the shoal", n1 == 3 and left() == SH["fish"] - n1, [n1, left()])
check("the fish are not in his pack: they lie there for whoever picks them up", F("fish") == 0, F("fish"))
tot = n1
for k in range(4):
    if left() == 0: break
    close("z"); tot += cast()
check("cast after cast, no count kept, until the shoal is fished dry: %d fish in all" % SH["fish"], tot == SH["fish"] and left() == 0, [tot, left()])
ev("() => { window.__rnd = Math.random; Math.random = () => 0.9; }"); close("z"); n2 = cast()
check("fished dry it is open water: a cast brings one fish (when it is not an empty one)", n2 == T["open"] and lying() == tot + 1, [n2, lying()])
close("z"); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = said(); close("z")
check("and the next cast there has to wait: nothing, and it says so", "Give the water time" in s and lying() == tot + 1, [s, lying()])
w0 = F("netWait"); pg.wait_for_timeout(1500); w1 = F("netWait")
check("the wait runs down while he stands at the water with the net", 0 < w1 < w0 <= T["rest"] * 1000, [w0, w1])
ev("() => { G.S.flags.netWait = 0; Math.random = () => 0.1; }"); n3 = cast(); close("z")
check("half the time an open-water cast is empty: nothing on the sand, and the wait begins again", n3 == 0 and lying() == tot + 1 and F("netWait") > 0, [n3, lying(), F("netWait")])
ev("() => { Math.random = window.__rnd; G.S.flags.netWait = 0; G.S.flags.netWear = %d; }" % T["lasts"]); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = said(); close("z")
check("after 20 casts the net is worn out, and says to mend it", "worn out" in s, s)
ev("() => { G.S.flags.fishgear = 1; G.S.flags.net = 1; G.S.flags.hand = null; G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 600000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("with the spear in the pack too, the spear is what he fishes with unless the net is in his hands", ev("() => !!G.survivorFishing()")); pg.keyboard.press("x"); pg.wait_for_timeout(500)
check("no page errors", not errs, errs); print("FAILS:", fails)
