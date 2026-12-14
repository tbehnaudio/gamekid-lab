"""The spear game (2026-12-02)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/fish/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k); on = lambda: ev("() => !!G.survivorFishing()")
shore = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, sea = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W'].includes(t.split('~')[0]); for (let q = 1; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (!'sgp'.includes(G.islandGround(x, y))) continue; for (const d of [[0, -1, 'up'], [1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down']]) if (sea(G.islandGround(x + d[0], y + d[1]))) return [x, y, d[2]]; } return null; }")
print("   shore:", shore)
def stand(): ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; }", shore); pg.wait_for_timeout(900)
stand(); pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("without the spear, the sea is not a fishing spot", not on(), ev("() => [G.busy, !!G.dlg, G.S.flags.boat]"))
for k in range(4):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
if ev("() => !!G.S.flags.boat"): print("   (he got into the boat: putting him back)"); ev("() => { G.S.flags.boat = false; }")
pg.reload(); pg.wait_for_timeout(2500)
for i in range(40):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
ev("() => { G.S.flags.boat = false; G.S.flags.fishgear = 1; G.S.flags.fish = 0; G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 600000; }"); stand()
pg.keyboard.press("z"); pg.wait_for_timeout(900); check("with the spear, facing the sea opens the water view", on()); pg.wait_for_timeout(1700); L.shot(o + "1_empty.png")
check("no fish yet: the water is empty", ev("() => !G.survivorFishing().fish"))
pg.keyboard.press("x"); pg.wait_for_timeout(500); check("B goes back to the beach", not on() and ev("() => G.state.scene === 'world' && !G.busy"))
box = ev("() => { const r = G.cv.getBoundingClientRect(); return [r.left, r.top, r.width / 160, r.height / 144]; }")
def tap(x, y): pg.mouse.click(box[0] + x * box[2], box[1] + y * box[3])
def wait_fish():
    for i in range(60):
        f = ev("() => { const q = G.survivorFishing(); return q && q.fish && q.fish.x > 30 && q.fish.x < 130 ? [q.fish.x, q.fish.y, q.fish.vx] : null; }")
        if f: return f
        pg.wait_for_timeout(120)
# three misses
ev("() => { G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 700; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
f = wait_fish(); L.shot(o + "2_fish.png"); check("a fish comes by as a shadow", bool(f), f)
tap(20, 40); pg.wait_for_timeout(700); q = ev("() => { const q = G.survivorFishing(); return [q.left, q.fish && q.fish.fled]; }"); check("a miss costs a throw and scares the fish off", q == [2, True], q)
tap(140, 110); pg.wait_for_timeout(600); tap(80, 60); pg.wait_for_timeout(600); L.shot(o + "3_no_throws.png"); pg.wait_for_timeout(1800)
check("three misses: back on the beach with nothing", not on() and F("fish") == 0, [on(), F("fish")])
# a hit, by tapping where the fish will be
ev("() => { G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 700; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
f = wait_fish(); beat = ev("() => G.SURVIVOR_FISH.beat"); f = ev("() => { const q = G.survivorFishing(); return [q.fish.x, q.fish.y, q.fish.vx]; }"); tap(f[0] + f[2] * (beat + 1), f[1]); pg.wait_for_timeout(450); L.shot(o + "4_hit.png")
pg.wait_for_timeout(1900); check("thrown ahead of the fish: a hit, one fish, and the trip is over", not on() and F("fish") == 1, [on(), F("fish")])
sh = ev("() => G.S.flags.fishOn") == 1; lo, hi = (25, 61) if sh else (115, 241)   # on a shoal the wait is half (SHOAL.fast)
check("the next fish is a wait away (open water: twice 60 to 120 seconds, 2026-12-10; a shoal half that: %s)" % sh, lo < ev("() => (G.S.flags.fishNext - Date.now()) / 1000") <= hi, ev("() => (G.S.flags.fishNext - Date.now()) / 1000"))
# a hit with the pad and A
ev("() => { G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 700; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
f = wait_fish(); ev("([b]) => { const q = G.survivorFishing(); q.mx = q.fish.x + q.fish.vx * (b + 1); q.my = q.fish.y; }", [beat]); pg.keyboard.press("z"); pg.wait_for_timeout(2400)
check("the pad and A work the same", not on() and F("fish") == 2, [on(), F("fish")])
stand()
ev("() => { G.S.flags.fishAway = 0; G.S.flags.fishNext = Date.now() + 600000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700); m0 = ev("() => G.survivorFishing().mx"); pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowRight"); m1 = ev("() => G.survivorFishing().mx"); check("the pad moves the mark", m1 > m0 + 10, [m0, m1]); pg.keyboard.press("x"); pg.wait_for_timeout(500)
stand(); ev("() => { G.S.flags.packAt = { map: 'world', x: 1, y: 1 }; }"); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); check("no backpack: no fishing", "backpack" in s and not on(), s)
check("no page errors", not errs, errs); print("FAILS:", fails)
