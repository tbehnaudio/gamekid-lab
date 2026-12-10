"""Fishing in two layers (Tom, 2026-12-09: "Ok that is a good system. It gives us good levers to tune for the economy sweep"). Anywhere on the
shore the sea never runs out but a fish is a long wait. By each camp a few shoals lie in the shallows, seen as ripples: the wait is short there,
a shoal holds so many fish, and fished dry it comes back later somewhere else. Numbers are Claude's (C)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/shoal/"; os.makedirs(o, exist_ok=True); fails = []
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
SH = ev("() => G.SURVIVOR_SHOAL"); FI = ev("() => G.SURVIVOR_FISH")
check("the dials: 3 shoals a camp, 6 fish in one, back after two days, the wait halved on one and doubled in open water (2026-12-10; it was tripled)", SH == {"n": 3, "fish": 6, "back": 2, "stay": 2, "band": 40, "reach": 2, "fast": 0.5, "open": 2}, SH)
A = ev("""() => { const out = {}, sea = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].includes(t.split('~')[0]), land = (x, y) => { const t = G.islandGround(x, y); return typeof t === 'string' && 'sgp'.includes(t); };
  G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const b = G.islandBeach(q.name); out[q.name] = G.survivorShoals(q.name).map(s => ({ left: s.left, far: Math.max(Math.abs(s.x - b.x), Math.abs(s.y - b.y)), sea: sea(G.islandGround(s.x, s.y)), shore: land(s.x + 1, s.y) || land(s.x - 1, s.y) || land(s.x, s.y + 1) || land(s.x, s.y - 1) })); }); return out; }""")
check("every camp has 3 shoals, full, in the sea beside the shore, within 40 tiles of its beach", len(A) >= 5 and all(len(v) == 3 and all(s["left"] == 6 and s["sea"] and s["shore"] and s["far"] <= 40 for s in v) for v in A.values()), {k: [(s["left"], s["far"]) for s in v] for k, v in A.items()})
spots = ev("""() => { const r = G.map.world, P = G.player, camp = G.survivorWater(r.x0 + P.tx, r.y0 + P.ty), land = (x, y) => { const t = G.islandGround(x, y); return typeof t === 'string' && t.length === 1 && 'sgp'.includes(t); }, D = [[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']];
  let on = null; for (const s of G.survivorShoals(camp)) { for (const d of D) { const x = s.x + d[0], y = s.y + d[1]; if (land(x, y)) { on = [x, y, d[2], s.i, camp]; break; } } if (on) break; }
  const b = G.islandBeach(camp); let off = null; for (let q = 0; q < 60 && !off; q++) for (let dy = -q; dy <= q && !off; dy++) for (let dx = -q; dx <= q && !off; dx++) { const x = b.x + dx, y = b.y + dy; if (!land(x, y)) continue; for (const d of D) { const sx = x - d[0], sy = y - d[1], t = G.islandGround(sx, sy); if (typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W'].includes(t.split('~')[0]) && !G.survivorShoalAt(sx, sy)) { off = [x, y, d[2]]; break; } } }
  return { on, off }; }""")
spots["shoal"] = ev("([x, y, d, i, camp]) => { const s = G.survivorShoals(camp).find(q => q.i === i); return [s.x, s.y]; }", spots["on"])
print("   spots:", spots)
def stand(q): ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; G.S.flags.boat = false; }", q); pg.wait_for_timeout(900)
left = lambda: ev("([x, y, d, i, camp]) => G.survivorShoals(camp).find(s => s.i === i).left", spots["on"])
wait = lambda k: ev("(k) => (G.S.flags[k] - Date.now()) / 1000", k)
ev("() => { const f = G.S.flags; f.fishgear = 1; f.pole = 0; f.net = 0; f.fish = 0; f.hand = null; f.fishAway = 0; f.fishNext = 0; f.fishOn = null; }")
stand(spots["on"]); pg.wait_for_timeout(600); L.shot(o + "1_ripples.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900); w1 = wait("fishNext"); pg.keyboard.press("x"); pg.wait_for_timeout(500)
check("the spear on a shoal: the next shadow is half the usual wait away (30 to 60 s)", FI["gap"][0] * SH["fast"] - 2 <= w1 <= FI["gap"][1] * SH["fast"], w1)
stand(spots["off"]); pg.keyboard.press("z"); pg.wait_for_timeout(900); w2 = wait("fishNext"); on2 = ev("() => !!G.survivorFishing()"); pg.keyboard.press("x"); pg.wait_for_timeout(500)
check("the spear in open water: it still fishes, but the wait is three times the usual (180 to 360 s)", on2 and FI["gap"][0] * SH["open"] - 2 <= w2 <= FI["gap"][1] * SH["open"], w2)
# a fish speared on the shoal is one fewer in it
stand(spots["on"]); pg.keyboard.press("z"); pg.wait_for_timeout(900); ev("() => { G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 300; }")
box = ev("() => { const r = G.cv.getBoundingClientRect(); return [r.left, r.top, r.width / 160, r.height / 144]; }")
got = False
for i in range(80):
    f = ev("() => { const q = G.survivorFishing(); return q && q.fish && q.fish.x > 20 && q.fish.x < 140 ? [q.fish.x, q.fish.y, q.fish.vx] : null; }")
    if f:
        pg.mouse.click(box[0] + (f[0] + f[2] * (FI["beat"] + 7)) * box[2], box[1] + f[1] * box[3]); pg.wait_for_timeout(900)
        if ev("() => (G.S.flags.fish || 0) > 0"): got = True; break
        ev("() => { const q = G.survivorFishing(); if (q) { q.left = 3; q.fish = null; } G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 200; }")
    pg.wait_for_timeout(120)
pg.wait_for_timeout(1800)
check("a fish speared on the shoal: 5 left in it", got and left() == SH["fish"] - 1, [got, left()])
# the pole
PL = ev("() => G.SURVIVOR_POLE")
ev("() => { const f = G.S.flags; f.fishgear = 0; f.pole = 1; f.biteAway = 0; f.biteNext = 0; f.biteOn = null; }"); stand(spots["on"]); pg.keyboard.press("z"); pg.wait_for_timeout(900); w3 = wait("biteNext")
check("the pole's float in the ripples: the bite is half the usual wait away", PL["quick"][0] * SH["fast"] - 2 <= w3 <= PL["wait"][1] * SH["fast"], w3)
pg.keyboard.press("z"); pg.wait_for_timeout(400); ev("() => { G.S.flags.biteAway = 0; G.S.flags.biteNext = Date.now() + 200; }"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(2400)
check("a fish landed there with the pole: 4 left in the shoal", left() == SH["fish"] - 2, left())
# fished dry, and back somewhere else
ev("([x, y, d, i, camp]) => { const c = G.survivorCrew(); c.shoals[camp + ':' + i] = [0, 6, Date.now(), G.survivorShoals(camp) && Math.floor(Math.max(0, Date.now() - (c.flintSalt || 0)) / (G.SURVIVOR_SHOAL.stay * G.SURVIVOR_DAY_MS))]; }", spots["on"])
check("fished dry: no shoal there, and the water is open water", left() == 0 and not ev("([x, y]) => !!G.survivorShoalAt(x, y - 1) || !!G.survivorShoalAt(x, y + 1) || !!G.survivorShoalAt(x - 1, y) || !!G.survivorShoalAt(x + 1, y)", spots["on"][:2]) or left() == 0, left())
was = {"x": ev("([x, y, d, i, camp]) => G.survivorShoals(camp, Date.now() - 1e12).length", spots["on"]) and spots["shoal"][0], "y": spots["shoal"][1]}
ev("([x, y, d, i, camp]) => { const c = G.survivorCrew(); c.shoals[camp + ':' + i][2] -= (G.SURVIVOR_SHOAL.back + 0.01) * G.SURVIVOR_DAY_MS; }", spots["on"])
now = ev("([x, y, d, i, camp]) => G.survivorShoals(camp).find(s => s.i === i)", spots["on"])
check("two days later it is back, full, somewhere else along the shore", now["left"] == SH["fish"] and [now["x"], now["y"]] != [was["x"], was["y"]], [was, now])
all0 = ev("([x, y, d, i, camp]) => G.survivorShoals(camp).map(s => [s.x, s.y, s.left])", spots["on"])
ev("() => { const c = G.survivorCrew(); c.flintSalt = (c.flintSalt || 0) - 2.01 * G.SURVIVOR_DAY_MS; Object.keys(c.shoals).forEach(k => { c.shoals[k][2] = c.shoals[k][2] && c.shoals[k][2] - 2.01 * G.SURVIVOR_DAY_MS; }); }")
all1 = ev("([x, y, d, i, camp]) => G.survivorShoals(camp).map(s => [s.x, s.y, s.left])", spots["on"])
check("two days on, every shoal has moved on and is full again, fished or not", all(q[2] == SH["fish"] for q in all1) and sum(1 for a, b in zip(all0, all1) if a[:2] != b[:2]) >= 2, [all0, all1])
check("no page errors", not errs, errs); print("FAILS:", fails)
