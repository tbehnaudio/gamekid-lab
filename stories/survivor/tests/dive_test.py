"""The dive (Tom, 2026-12-11 and 12): B2 over the deep water takes you into the side view; breath by the belly; the spear jabs a fish (one
that sees you from the front darts out of reach); the school is the shoal's other window; coming up where you swam to, as far out as you
went down; what is let go lies on the floor and is picked up again."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/dive/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
pos = lambda: ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; }")
D = lambda: ev("() => { const S = G.survivorDive.now(); return S ? { x: S.x, y: S.y, breath: S.breath, full: S.full, dir: S.dir } : null; }")
pool = ev("() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()), p = G.survivorDive.poolOf(R.camp); return { L: p.L, deepest: p.deepest, lo: Math.min(...p.fy) / 16, hi: Math.max(...p.fy) / 16, pockets: p.pockets, wrecks: p.wrecks }; }")
check("the camp's pool runs the length of its coast (%d tiles), floor mostly within an empty belly's reach, two deep pockets (%s)" % (pool["L"], pool["pockets"]), pool["L"] > 200 and pool["lo"] >= 5 and len(pool["pockets"]) == 2 and abs(pool["hi"] - pool["deepest"]) < 1, pool)
fy = ev("() => { const S = G.survivorSwim, p = G.survivorDive.poolOf(S.regionOf(S.myCamp()).camp); let m = 0; for (let i = 1; i < p.fy.length; i++) m = Math.max(m, Math.abs(p.fy[i] - p.fy[i - 1])); return m; }")
check("no slope steeper than 45 degrees: never more than a dot a dot", fy <= 1, fy)
check("the wreck from set_dive.js lies in it", len(pool["wrecks"]) == 1 and pool["wrecks"][0]["id"] == "w_tne", pool["wrecks"])
ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; G.S.flags.hand = 'fishgear'; G.ISLAND.go({ x: 4492, y: 2552 }, false); G.player.dir = 'up'; }"); pg.wait_for_timeout(800)
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(2600); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(900)
p0 = pos(); d0 = ev("([x, y]) => { const S = G.survivorSwim; return S.regionOf(S.myCamp()).area.get(x + y * 65536); }", p0)
check("over the deep water B2 dives", ev("() => G.survivorDive.canDive()"))
pg.keyboard.press("e"); pg.wait_for_timeout(1300)
s = D()
full = ev("() => G.survivorDive.full()")
check("down: the side view, and breath by the belly (%.0f s now)" % full, s is not None and abs(s["full"] - full) < 0.5 and 14 <= full <= 46, s)
L.shot(o + "1_down.png")
check("the others see bubbles: the pose says diving", ev("() => G.survivorPose().dive") is True)
# the fish: put one right in front of him, facing away (from behind), and jab
ev("() => { const S = G.survivorDive.now(); S.dir = 1; S.y = 4; S.x = 60; }")
f = ev("() => { const S = G.survivorDive.now(); return G.survivorDive.fishOf(S.pool, G.survivorDive.clock()).map(q => [q.x, q.y, q.dir]); }")
check("schools swim below (the camp's shoals: %d fish)" % len(f), len(f) > 0, f[:3])
# a fish from behind: move to just behind the nearest fish facing the same way, then A
got0 = ev("() => G.S.flags.spearFish || 0")
for tries in range(30):
    r = ev("""() => { const S = G.survivorDive.now(), F = G.survivorDive.fishOf(S.pool, G.survivorDive.clock()); if (!F.length) return 'none';
      const q = F[0]; S.dir = q.dir; S.x = q.x - q.dir * 0.8; S.y = q.y; S.vx = S.vy = 0; return [q.x, q.dir]; }""")
    pg.keyboard.press("z"); pg.wait_for_timeout(250)
    if (ev("() => G.S.flags.spearFish || 0")) > got0: break
check("come at a fish from behind and the spear takes it", (ev("() => G.S.flags.spearFish || 0")) > got0, ev("() => G.S.flags.spearFish"))
L.shot(o + "2_fish.png")
# THE FULL SPEAR, SHOWN NOT SAID (2026-12-13, 07:00): at a fish with the spear full, no words; that fish darts off, the spear's fish wiggle
ev("() => { G.S.flags.spearFish = window.SURVIVOR_CATALOG.TUNE.dive.spear; }")
r = ev("""() => { const S = G.survivorDive.now(), F = G.survivorDive.fishOf(S.pool, G.survivorDive.clock()), q = F[0]; S.dir = q.dir; S.x = q.x - q.dir * 0.8; S.y = q.y; S.vx = S.vy = 0; window.__k = q.k; return q.k; }""")
pg.keyboard.press("z"); pg.wait_for_timeout(120)
w = ev("() => [G.survivorDive.now().wiggle != null, G.survivorDive.now().say, G.S.flags.spearFish]")
L.shot(o + "2b_spear_full.png"); pg.wait_for_timeout(300)
dx = ev("() => { const S = G.survivorDive.now(), q = G.survivorDive.fishOf(S.pool, G.survivorDive.clock()).find(f => f.k === window.__k); return q ? Math.abs(q.x - S.x) : null; }")
check("spear full: no words, the spear's fish wiggle, and the fish darts off out of reach (%s, %s)" % (w, dx), w[0] and w[1] in (None, 'A FISH!') and w[2] == ev("() => window.SURVIVOR_CATALOG.TUNE.dive.spear") and dx is not None and dx > ev("() => window.SURVIVOR_CATALOG.TUNE.dive.jab"), [w, dx])
ev("() => { G.S.flags.spearFish = 1; G.survivorDive.now().say = null; }")
# from the front: it darts
ev("""() => { const S = G.survivorDive.now(), F = G.survivorDive.fishOf(S.pool, G.survivorDive.clock()), q = F[0]; S.x = q.x + q.dir * 2; S.y = q.y; S.dir = -q.dir; S.vx = S.vy = 0; window.__k = q.k; }""")
pg.wait_for_timeout(300)
dx = ev("() => { const S = G.survivorDive.now(), q = G.survivorDive.fishOf(S.pool, G.survivorDive.clock()).find(f => f.k === window.__k); return q ? Math.abs(q.x - S.x) : null; }")
check("come at it from the front and it darts out of reach (%s tiles off)" % dx, dx is not None and dx > ev("() => window.SURVIVOR_CATALOG.TUNE.dive.jab"), dx)
# let go of the spear: it lies on the floor; pick it up again
ev("() => { const S = G.survivorDive.now(); S.x = 30; S.y = G.survivorDive.floorAt(S.pool, 30) - 1; }")
pg.keyboard.press("q"); pg.wait_for_timeout(400)
lyin = ev("() => (G.survivorCrew().seabed || []).map(q => q.item)")
check("A2 lets it go: it lies on the floor", "fishgear" in lyin and ev("() => G.S.flags.hand") is None, lyin)
pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("A picks it up again", ev("() => G.S.flags.hand") == "fishgear", ev("() => G.S.flags.hand"))
# up: along the coast where you swam to, as far out as you dived
ev("() => { const S = G.survivorDive.now(); S.x = S.x + 0; S.y = 0.3; }")
xs = ev("() => G.survivorDive.now().x")
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(150); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(600)
up = pos(); dd = ev("([x, y]) => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()); return [R.area.get(x + y * 65536), R.S.get(x + y * 65536)]; }", up)
check("up: where you swam to along the coast, as far out as you dived (d %s then %s; along %s then %s)" % (d0, dd[0], round(xs), dd[1]), not ev("() => !!G.survivorDive.now()") and dd[0] is not None and abs(dd[0] - d0) <= 2 and abs(dd[1] - xs) <= 8, [up, dd])   # (in a bay the water that far out belongs to shore a few tiles either side)
br = ev("() => G.survivorDive.breathNow()")
pg.wait_for_timeout(3200)
br2 = ev("() => G.survivorDive.breathNow()")
check("back on top the breath comes back in about three seconds (%.1f then %.1f)" % (br, br2), br2 >= br and abs(br2 - ev("() => G.survivorDive.full()")) < 0.6, [br, br2])
# THE SNORKEL, WORN (2026-12-12, 18:49): on your face; A over the deep looks under (look only, no breath used); A again looks up; B2 dives
for i in range(30):
    if not ev("() => !!G.survivorDive.now() || !!G.busy"): break
    pg.wait_for_timeout(300)
ev("() => { G.S.flags.snorkel = 1; G.S.flags.hand = null; G.ISLAND.go({ x: 4492, y: 2552 }, false); G.player.dir = 'up'; }"); pg.wait_for_timeout(800)
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(2600); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(900)
mk = ev("() => G.player.style.addons.map(a => Array.isArray(a) ? a[0] : a).includes('mask')")
check("the snorkel is worn: you can see it on you", mk)
pg.keyboard.press("z"); pg.wait_for_timeout(900)
s1 = ev("() => { const S = G.survivorDive.now(); return S ? [S.snorkel, S.y, S.breath] : null; }")
pg.keyboard.down("ArrowDown"); pg.wait_for_timeout(800); pg.keyboard.up("ArrowDown"); pg.wait_for_timeout(300)
s2 = ev("() => { const S = G.survivorDive.now(); return S ? [S.snorkel, S.y, S.breath] : null; }")
check("A over the deep: face in, the side view at the surface; you float there, no breath used (%s, %s)" % (s1, s2), s1 and s1[0] and s2 and abs(s2[1] - s1[1]) < 0.01 and abs(s2[2] - s1[2]) < 0.01, [s1, s2])
pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("A again: you look up", not ev("() => !!G.survivorDive.now()"))
pg.keyboard.press("z"); pg.wait_for_timeout(900); pg.keyboard.press("e"); pg.wait_for_timeout(1500)
s3 = ev("() => { const S = G.survivorDive.now(); return S ? [S.snorkel, S.y] : null; }")
check("B2 from the snorkel view dives down (%s)" % (s3,), s3 and not s3[0] and s3[1] > 0.25, s3)
# a thing the host hid in the sand: A on it finds it, as at a wreck (2026-12-12)
ev("() => { const S = G.survivorDive.now(), c = G.survivorCrew(); G.S.flags.hand = null; S.y = G.survivorDive.floorAt(S.pool, S.x) - 0.8; c.things.push({ id: 'tsand', map: 'dive', x: 0, y: 0, pool: S.pool.camp, px: S.x, kind: 'bush', holds: { type: 'idol' }, need: 2, found: null }); }")
for i in range(3):
    pg.keyboard.press("z"); pg.wait_for_timeout(300)
fd = ev("() => (G.survivorCrew().things.find(t => t.id === 'tsand') || {}).found")
check("a thing hidden in the sand: A, A, and it is found (%s)" % fd, fd is not None, fd)
# THE STICK ON THE DIAGONAL, UNDER THE WATER (2026-12-13: "I think the diagonal swimming wasn't working"): a dive is a busy moment, where
# the stick used to drop the second half of a slant; now it swims the slant
if ev("() => !!G.survivorDive.now()"):
    r = ev("() => { const r = document.querySelector('#gk-pad [data-k=dpad]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; }")
    ev("() => { const S = G.survivorDive.now(); S.y = Math.max(1.5, S.y - 2); S.x = Math.min(S.x, S.pool.L - 10); }")
    pg.mouse.move(r[0], r[1]); pg.mouse.down()
    for k in range(1, 8):
        pg.mouse.move(r[0] + k * r[2] * 0.05, r[1] + k * r[2] * 0.05); pg.wait_for_timeout(30)
    pg.wait_for_timeout(500); held = ev("() => G.input.heldDirs()"); pg.mouse.up(); pg.wait_for_timeout(200)
    check("under the water the stick at 45 degrees holds both ways (%s)" % held, sorted(held) == ["down", "right"], held)
check("no page errors", not errs, errs)
print("\nthe dive: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
