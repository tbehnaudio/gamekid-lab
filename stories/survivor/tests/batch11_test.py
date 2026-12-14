"""Batch 11 (2026-12-14, the call of 08:56 to 09:50, "Build now", minimal testing): fire-making's graded stroke (start, time across, evenness,
follow-through), the spark meter and the streak, A on the phone doing nothing; the practice zone roped off; a thing hidden in a rock of the
island's own; the swipe lab page. (The hammock's two squares and its take-down: batch4_test.)"""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
from lab import Lab
import mk
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
# the grade, straight from the rules (no hand needed)
g = ev("""() => { const RU = window.SURVIVOR_FIRE_RULES, st = (s0, T, over, even) => { const sp = []; for (let i = 0; i < 8; i++) sp.push({ s: 0.25 + i * 0.07, v: 60 * (even ? 1 : (i % 2 ? 0.2 : 1.8)) }); return { s0, t0: 0, tTip: T * (1 - s0), sMax: 1 + over / RU.RL, sp }; };
  return { perfect: RU.grade(st(0.05, 0.5, 9, true)), flick: RU.grade(st(0.05, 0.12, 9, true)), slow: RU.grade(st(0.05, 1.6, 9, true)), late: RU.grade(st(0.7, 0.5, 9, true)),
    short: RU.grade(st(0.05, 0.5, 0, true)), allway: RU.grade(st(0.05, 0.5, 40, true)), jerky: RU.grade(st(0.05, 0.5, 9, false)), good: RU.grade(st(0.05, 0.8, 9, true)) }; }""")
ok("the grade: a calm stroke from the back end with a medium follow-through is perfect; a flick, too slow, a late start, cut short, all the way or jerky is poor (%s)" % g,
   g["perfect"] == "perfect" and g["good"] == "good" and all(g[k] == "poor" for k in ("flick", "slow", "late", "short", "allway", "jerky")), g)
PUT = """(p) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); Object.assign(c, p); if (p.ground) c.ground = (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').ground || []).concat(p.ground);
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.player.dir = 'down'; }"""
at = mk.spot(pg, ev)
ev(PUT, {"ground": [{"map": "world", "x": at[0], "y": at[1] + 1, "item": "firekit", "by": "HOST"}]}); pg.wait_for_timeout(900)
z = ev("() => G.survivorFireZones()")
ok("the practice zone stands where it was set down, roped off (%s)" % z, len(z) == 1)
L.shot("/home/claude/shots/b11_zone.png")
pg.keyboard.press("z"); pg.wait_for_timeout(700)
L.shot("/home/claude/shots/b11_zone_open.png")
ok("A at it opens practice", ev("() => { const v = G.survivorFireMake(); return !!v && v.practice && v.phase === 'spark'; }"))
# A from the phone's console does nothing; a keyboard's A still strokes (a computer, the tests)
ev("() => { G.input.press('t:a', 'a'); G.input.release('t:a'); }"); pg.wait_for_timeout(400)
ok("A on the phone does nothing here", ev("() => G.survivorFireMake().strokes") == 0, ev("() => G.survivorFireMake().strokes"))
# the meter and the streak: three perfect strokes in a row catch it; three good ones do not
ev("() => { G.survivorFireStrike('good'); G.survivorFireStrike('good'); G.survivorFireStrike('good'); }")
t3 = ev("() => G.survivorFireMake().tinder")
ok("three good strokes: the tinder glows but has not caught (%s)" % t3, ev("() => G.survivorFireMake().phase") == "spark" and 0.4 < t3 < 1, t3)
ev("() => { G.survivorFireMake().tinder = 0; G.survivorFireMake().streak = 0; G.survivorFireStrike('perfect'); }"); one = ev("() => G.survivorFireMake().tinder")
ev("() => { G.survivorFireStrike('perfect'); }"); two = ev("() => G.survivorFireMake().tinder")
ok("no single stroke catches it; a second perfect in a row adds more than the first (%s, %s)" % (one, two), one < 1 and (two - one) > one, [one, two])
ev("() => { G.survivorFireStrike('perfect'); }")
ok("three perfect strokes in a row: it catches, on to feeding", ev("() => G.survivorFireMake().phase") == "feed")
ev("() => { const v = G.survivorFireMake(); for (let i = 0; i < 20; i++) { v.lastFeed = performance.now() / 1000 - 1.6; G.survivorFireFeed(); } }"); pg.wait_for_timeout(300)
v = ev("() => { const v = G.survivorFireMake(); return [v.fed, Math.round(v.flame * 100) / 100]; }")
ok("shavings on the pulse climb the flame and pile up (%s)" % v, v[0] == 20 and v[1] > 0.3, v)
L.shot("/home/claude/shots/b11_flame.png")
for i in range(8):
    pg.keyboard.press("x"); pg.wait_for_timeout(250)
# a thing hidden in a rock of the island's own: A at the rock finds it first
rk = ev("""() => { const r = G.map.world, P = G.player; for (let d = 1; d < 40; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const x = r.x0 + P.tx + dx, y = r.y0 + P.ty + dy, t = G.islandGround(x, y);
  if ((t === 'r' || t === 'rk') && G.islandGround(x, y + 1) && 'sg'.includes(G.islandGround(x, y + 1))) return [x, y]; } return null; }""")
ok("a rock of the island's own nearby (%s)" % rk, rk is not None)
if rk:
    ev(PUT, {"things": (ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1')).things") or []) + [{"id": "trk", "map": "world", "x": rk[0], "y": rk[1], "kind": "rock", "natural": True, "holds": {"type": "coconut"}, "need": 1, "found": None, "gift": True}]}); pg.wait_for_timeout(800)
    ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, false); G.player.dir = 'up'; }", rk); pg.wait_for_timeout(900)
    for k in range(6):
        pg.keyboard.press("z"); pg.wait_for_timeout(700)
        if ev("() => G.dlg") or ev("() => G.listUI"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
    f = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')).things.find(t => t.id === 'trk'); return c && c.found; }")
    ok("hidden in the island's own rock: found by heaving it (%s)" % f, bool(f), f)
ok("no page errors (game)", not errs, errs)
# the swipe lab: the same rod and grade; a stroke is measured and kept
b = pg.context.browser
p2 = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); e2 = []; p2.on("pageerror", lambda e: e2.append(str(e)[:200]))
p2.goto("http://localhost:8811/survivor_firelab.html"); p2.wait_for_timeout(1200); p2.evaluate("() => localStorage.removeItem('survivor-firelab')"); p2.reload(); p2.wait_for_timeout(1200)
R = p2.evaluate("() => { const RU = window.SURVIVOR_FIRE_RULES, r = document.querySelector('#cv').getBoundingClientRect(), sc = (x, y) => [r.left + x * r.width / 160, r.top + y * r.height / 144]; return { B: RU.ROD.B, U: RU.U, N: RU.KD, len: RU.RL, k: sc(86, 130), sx: r.width / 160, l: r.left, t: r.top }; }")
sc = lambda x, y: [R["l"] + x * R["sx"], R["t"] + y * R["sx"]]
p2.mouse.move(*R["k"]); p2.mouse.down()
def hand(s):
    ex, ey = R["B"]["x"] + R["U"]["x"] * R["len"] * s, R["B"]["y"] + R["U"]["y"] * R["len"] * s; return sc(ex - R["N"]["x"] * 13, ey - R["N"]["y"] * 13)
p2.mouse.move(*hand(-0.2), steps=4); p2.wait_for_timeout(60)
for i in range(21):
    p2.mouse.move(*hand(0.03 + (1.2 - 0.03) * i / 20)); p2.wait_for_timeout(22)
p2.wait_for_timeout(250); p2.mouse.up(); p2.wait_for_timeout(300)
s = p2.evaluate("() => FIRELAB.strokes()")
ok("the swipe lab measures a stroke and keeps it (%s)" % (s[-1] if s else None), len(s) == 1 and s[0]["across"] is not None and s[0]["g"] in ("perfect", "good", "poor"), s)
p2.screenshot(path="/home/claude/shots/b11_lab.png")
ok("no page errors (lab)", not e2, e2)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
