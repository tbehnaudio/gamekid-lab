"""The bamboo pole a player makes (Tom, 2026-12-09): "gear built from resources should be noticeably worse"; "the pole should be sometimes
slower with the chance of being faster"; "a built pole would be the slowest of them all". 2 bamboo and 3 twine (C)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/pole/"; os.makedirs(o, exist_ok=True); fails = []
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
F = lambda k: ev("(k) => G.S.flags[k] || 0", k); on = lambda: ev("() => !!G.survivorFishing()")
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(250)
C = ev("() => ({ craft: G.SURVIVOR_CRAFTS.pole, tune: G.SURVIVOR_POLE, spear: G.SURVIVOR_FISH, builds: Object.keys(G.SURVIVOR_BUILDS).length, crafts: Object.keys(G.SURVIVOR_CRAFTS) })")
check("the catalogue: a bamboo pole is made of 2 bamboo and 3 twine", C["craft"]["needs"] == {"bamboo": 2, "twine": 3}, C["craft"])
T = C["tune"]; mean = (1 - T["luck"]) * sum(T["wait"]) / 2 + T["luck"] * sum(T["quick"]) / 2; sp = sum(C["spear"]["gap"]) / 2
check("the made pole is the slowest: its wait for a bite is on average more than three times the spear's wait for a shadow", mean > 3 * sp, [round(mean), sp])
check("it swings: a lucky bite comes sooner than any spear shadow can, an unlucky one far later", T["quick"][0] < C["spear"]["gap"][0] and T["wait"][1] > 3 * C["spear"]["gap"][1], T)
import mk   # (one way of building, 2026-12-11: the pole is set down with the marker and filled)
ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 2; f.twine = 2; f.pole = 0; }")
items = mk.make(pg, ev, "BAMBOO POLE"); L.shot(o + "1_list.png"); st = mk.ahead(ev)["thing"]
check("BAMBOO POLE is on the BUILD list with what it takes", any("BAMBOO POLE" in str(t) for t in items), items)
check("short of twine there is no pole yet: the marker holds what went in", F("pole") == 0 and st and st["makes"] == "pole" and st["got"] == {"bamboo": 2, "twine": 2}, [F("pole"), st])
ev("() => { G.S.flags.twine = 1; }"); mk.press_a(pg, ev); lies = (mk.ahead(ev)["ground"] or {}).get("item"); mk.press_a(pg, ev); mk.pack_it(ev, "pole")
check("with 2 bamboo and 3 twine it is made: it lies there, is picked up, and they are spent", lies == "pole" and F("pole") == 1 and F("bamboo") == 0 and F("twine") == 0, [lies, F("pole"), F("bamboo"), F("twine")])
shore = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, sea = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W'].includes(t.split('~')[0]); for (let q = 1; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (!'sgp'.includes(G.islandGround(x, y))) continue; for (const d of [[0, -1, 'up'], [1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down']]) if (sea(G.islandGround(x + d[0], y + d[1]))) return [x, y, d[2]]; } return null; }")
def stand(): ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; G.S.flags.boat = false; }", shore); pg.wait_for_timeout(900)
Q = lambda: ev("() => { const q = G.survivorFishing(); return q ? { pole: !!q.pole, float: q.float, bite: q.bite, got: q.got } : null; }")
ev("() => { const f = G.S.flags; f.fish = 0; f.fishgear = 0; f.biteAway = 0; f.biteNext = Date.now() + 600000; }"); stand()
pg.keyboard.press("z"); pg.wait_for_timeout(900); q = Q()
check("with the pole, facing the sea opens the water, and it is the pole's game", bool(q) and q["pole"] and not q["float"], q)
pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(300); pg.keyboard.press("z"); pg.wait_for_timeout(600); q = Q(); L.shot(o + "2_float.png")
check("A drops the float where the mark is", bool(q and q["float"]), q)
pg.wait_for_timeout(1500); check("no bite yet: the float sits there", Q()["bite"] == 0 and F("fish") == 0, Q())
ev("() => { G.S.flags.biteAway = 0; G.S.flags.biteNext = Date.now() + 300; }"); pg.wait_for_timeout(700); q = Q(); L.shot(o + "3_bite.png")
check("when its time comes the float goes under", q["bite"] > 0, q)
pg.wait_for_timeout(int(T["bite"] / 60 * 1000) + 600); q = Q()
check("too slow: it gets away, nothing caught, and a new wait begins", bool(q) and q["bite"] == 0 and F("fish") == 0 and ev("() => G.S.flags.biteNext > Date.now() + 20000"), [q, F("fish")])
ev("() => { G.S.flags.biteAway = 0; G.S.flags.biteNext = Date.now() + 300; }"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(500); L.shot(o + "4_fish.png")
check("A at once when it bites: a fish", F("fish") == 1, F("fish")); pg.wait_for_timeout(1800)
check("one fish a trip: back on the beach", not on() and ev("() => G.state.scene === 'world' && !G.busy"))
ev("() => { G.S.flags.biteAway = 0; G.S.flags.biteNext = Date.now() - 60000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(300)
ok = False
for i in range(70):
    if Q() and Q()["bite"] > 0: ok = True; break
    pg.wait_for_timeout(100)
check("the clock ran while he was away: one bites within a few seconds of the float going in", ok); pg.keyboard.press("x"); pg.wait_for_timeout(500)
box = ev("() => { const r = G.cv.getBoundingClientRect(); return [r.left, r.top, r.width / 160, r.height / 144]; }")
def tap(x, y): pg.mouse.click(box[0] + x * box[2], box[1] + y * box[3])
ev("() => { G.S.flags.fish = 0; G.S.flags.biteAway = 0; G.S.flags.biteNext = Date.now() + 2500; }"); pg.keyboard.press("z"); pg.wait_for_timeout(800); tap(40, 60); pg.wait_for_timeout(500); q = Q()
check("on a phone a tap on the water drops the float there", bool(q and q["float"]) and abs(q["float"]["x"] - 40) < 6 and abs(q["float"]["y"] - 60) < 6, q)
for i in range(60):
    if Q()["bite"] > 0: break
    pg.wait_for_timeout(80)
tap(80, 80); pg.wait_for_timeout(500); check("and a tap when it bites lands the fish", F("fish") == 1, F("fish")); pg.wait_for_timeout(1800)
ev("() => { G.S.flags.fishgear = 1; G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 600000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); q = Q()
check("with the tribe's spear in the pack as well, the spear is what he fishes with", bool(q) and not q["pole"], q); pg.keyboard.press("x"); pg.wait_for_timeout(500)
ev("() => { G.S.flags.pole = 0; G.S.flags.hand = 'pole'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900); q = Q()
check("unless the pole is the one in his hands", bool(q) and q["pole"], q); pg.keyboard.press("x"); pg.wait_for_timeout(500)
# the wait counts only at the water (Tom, 2026-12-09, night)
ev("() => { const f = G.S.flags; f.biteAway = 0; f.biteNext = Date.now() + 600000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
d0 = ev("() => G.S.flags.biteNext"); pg.keyboard.press("x"); pg.wait_for_timeout(2500); pg.keyboard.press("z"); pg.wait_for_timeout(700); d1 = ev("() => G.S.flags.biteNext")
check("away from the water the wait stands still: back after 2.5 seconds, the bite is that much later", 2000 <= d1 - d0 <= 4500, d1 - d0)
pg.wait_for_timeout(1500); check("and at the water it runs: the time it is due does not move", ev("() => G.S.flags.biteNext") == d1, [d1, ev("() => G.S.flags.biteNext")]); pg.keyboard.press("x"); pg.wait_for_timeout(500)
# made gear wears out and is mended
ev("() => { const f = G.S.flags; f.poleWear = %d; }" % T["lasts"]); pg.keyboard.press("z"); pg.wait_for_timeout(800)
s = ev("() => (G.dlg && (G.dlg.text || G.dlg.t || '')) || (G.toastUI && G.toastUI.text) || ''"); 
check("after 30 fish the pole is worn out: it will not fish, and says to mend it", not on() and T["lasts"] == 30 and T["mend"] == 0.3, [on(), s]); close()
ev("() => { const f = G.S.flags; f.hand = null; f.pole = 1; f.bamboo = 1; f.twine = 1; }"); mk.make(pg, ev, "MEND POLE", pick="pole")   # the worn pole into the marker, the mending's share in, the sound pole picked up
check("mended on BUILD for 1 bamboo and 1 twine (2026-12-10; it was half its price, 1 and 2): it fishes again", F("poleWear") == 0 and F("pole") == 1 and F("bamboo") == 0 and F("twine") == 0, [F("poleWear"), F("pole"), F("bamboo"), F("twine")])
check("no page errors", not errs, errs); print("FAILS:", fails)
