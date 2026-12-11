"""The belly in half steps, raw and cooked food, opening a coconut (2026-12-02)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/belly/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): return True
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
settle(); pg.wait_for_timeout(400)
step = lambda: ev("() => G.survivorStep()"); F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
check("a new player starts empty", step() == 0)
def eat(label):
    ev("() => { G.busy = true; G.packMenu().finally(() => { G.busy = false; }); }"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(600)
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400); return None
    items = ev("() => (G.listUI && (G.listUI.items || G.listUI.list)) || null")
    idx = ev("(l) => { const u = G.listUI || G.askUI || {}; const it = u.items || u.list || u.options || []; return it.findIndex(t => String(t.label || t).indexOf(l) === 0); }", label)
    for k in range(max(0, idx)): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(140)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
    for k in range(4):
        if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
    return said if idx >= 0 else "NOT LISTED"
print("   menu probe:", ev("() => { G.S.flags.fish = 1; return 1; }"))
ev("() => { const f = G.S.flags; f.coconut = 1; f.fish = 1; f.cassava = 1; f.cassava_c = 1; f.fish_c = 1; f.egg_c = 1; f.chicken_c = 1; }")
r = eat("CASSAVA, RAW"); check("raw cassava cannot be eaten", "cooked first" in (r or "") and F("cassava") == 1 and step() == 0, r)
r = eat("COCONUT, WHOLE"); check("a whole coconut has to be opened", "shut tight" in (r or "") and F("coconut") == 1, r)
r = eat("FISH, RAW"); check("raw fish fills to LOW (1 an hour)", step() == 1 and F("fish") == 0, [r, step()]); pg.wait_for_timeout(2400); L.shot(o + "s1_low.png")
r = eat("CASSAVA, COOKED"); check("cooked cassava fills to HALF HIGH (1.5)", step() == 1.5 and F("cassava_c") == 0, [r, step()]); pg.wait_for_timeout(2400); L.shot(o + "s2_halfhigh.png")
r = eat("FISH, COOKED"); check("cooked fish fills to FULL (2)", step() == 2 and F("fish_c") == 0, [r, step()]); pg.wait_for_timeout(2400); L.shot(o + "s3_full.png")
r = eat("EGG, COOKED"); check("a cooked egg goes half into the green (2.5)", step() == 2.5, [r, step()]); pg.wait_for_timeout(2400); L.shot(o + "s4_halfgreen.png")
r = eat("CHICKEN, COOKED"); check("cooked chicken fills all the green (3)", step() == 3, [r, step()]); pg.wait_for_timeout(2400); L.shot(o + "s5_green.png")
# the clock
def after(hours, start):
    return ev("([h, v]) => { const f = G.S.flags, t0 = Date.now(); f.belly = { v, t: t0, fed: 0 }; const b = G.survivorBelly(t0 + h * 3600000); const out = [Math.ceil(b.v * 4 - 1e-9) / 2, Math.round(b.fed * 100) / 100]; f.belly = { v, t: Date.now(), fed: 0 }; return out; }", [hours, start])
BH = ev("() => window.SURVIVOR_CATALOG.TUNE.belly.hours")
tl = [after(h, 1) for h in (1, BH / 4, BH / 2, BH * 3 / 4, BH, BH + 1)]; print("   from full, after 1, a quarter, a half, three quarters, all of %s h, and one more (step, score):" % BH, tl)
check("full to empty takes %s hours (8 since 2026-12-10)" % BH, tl[4][0] == 0 and tl[3][0] > 0 and tl[5][1] == tl[4][1], tl)
check("the score is points an hour for the step he is on", abs(after(0.5, 1)[1] - 1.0) < 0.02, after(0.5, 1))
day = ev("() => { const f = G.S.flags, t0 = Date.now(); f.belly = { v: 0, t: t0, fed: 0 }; const run = meals => { f.belly = { v: 0, t: t0, fed: 0 }; let t = t0; const at = meals.map(h => t0 + h * 3600000); for (const a of at) { G.survivorBelly(a); f.belly.v = 1; } G.survivorBelly(t0 + 24 * 3600000); return Math.round(f.belly.fed * 10) / 10; }; const r = [run([8, 22 - 8 + 8 - 0].slice(0, 1).concat([20])), run([8, 11.5, 15, 18.5, 22])]; f.belly = { v: 0, t: Date.now(), fed: 0 }; return r; }")
print("   points in a day: 2 cooked-fish meals", day[0], " 5 meals", day[1]); check("two meals a day earns fairly (less since the 8-hour belly of 2026-12-10); five earns more, not wildly more", 12 < day[0] < 30 and day[0] < day[1] < day[0] * 2, day)
# bashing a coconut open on a rock: six bashes
rk = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 300; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx += (Math.abs(dy) === q ? 1 : 2 * q)) { const x = x0 + dx, y = y0 + dy, t = G.islandGround(x, y); if ((t === 'r' || t === 'rk') && 'sgp'.includes(G.islandGround(x, y + 1))) return [x, y + 1]; } return null; }")
if rk:
    ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'up'; }", rk); pg.wait_for_timeout(600)
    pg.keyboard.press("z"); pg.wait_for_timeout(800)
    if ev("() => !!G.listUI"): pg.keyboard.press("z"); pg.wait_for_timeout(800)      # a live rock asks first: bash, or turn it over. Bash is the first choice and is the first bash
    for k in range(4): pg.keyboard.press("z"); pg.wait_for_timeout(800)
    n5 = F("coconut_o"); pg.keyboard.press("z"); pg.wait_for_timeout(1200); check("a coconut opens on a rock on the sixth bash", n5 == 0 and F("coconut_o") == 1 and F("coconut") == 0, [n5, F("coconut_o"), F("coconut")])
    check("opening it gives a husk (2026-12-10: for the trail torches)", F("husk") == 1, F("husk"))
    # HUSKING, A STEP OF ITS OWN (2026-12-11): a coconut in the hand is husked on the rock (the husk to the pack), then cracked
    def six(want):
        for k in range(8):
            if ev("() => G.S.flags.hand") == want: return k
            pg.keyboard.press("z"); pg.wait_for_timeout(700)
            if ev("() => !!G.listUI"): pg.keyboard.press("z"); pg.wait_for_timeout(700)
        return None
    ev("() => { const f = G.S.flags; f.hand = 'coconut'; }"); pg.wait_for_timeout(300)
    lab = ev("() => G.survivorHandLine ? G.survivorHandLine() : ''")
    k1 = six("coconut_h")
    check("a coconut in the hand, at a rock: husked (the husk to the pack), and still shut", k1 is not None and ev("() => G.S.flags.hand") == "coconut_h" and F("husk") == 2, [k1, ev("() => G.S.flags.hand"), F("husk")])
    k2 = six("coconut_o")
    check("the husked one cracked on the rock: open, no second husk", k2 is not None and F("husk") == 2, [k2, ev("() => G.S.flags.hand"), F("husk")])
    check("a husked coconut is food, and goes in a basket like one", ev("() => !!window.SURVIVOR_CATALOG.THINGS.coconut_h.food"))
else: print("   no rock found near: bashing not checked")
check("no page errors", not errs, errs); print("FAILS:", fails)
