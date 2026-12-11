"""The pillow, and a second mat in the hands (Tom, 2026-12-11). A WOVEN PILLOW is on BUILD for 2 pine leaves; with a pillow on you, an hour
asleep on a mat pays a little more (the woven one less than the real one). With the mat's place taken, a mat picked up is carried by
hand; A2 puts it down loose; there is never a second mat in the backpack."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/pillow/"; os.makedirs(o, exist_ok=True); fails = []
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
C = ev("() => { const C = window.SURVIVOR_CATALOG; return { craft: C.CRAFTS.wpillow, thing: C.THINGS.wpillow, sl: C.TUNE.sleep }; }")
check("the catalogue: WOVEN PILLOW, 2 pine leaves, lies where it is woven; a little more sleep, the woven one half the real one's (%s, %s)" % (C["sl"]["pillowWoven"], C["sl"]["pillowReal"]),
      C["craft"]["needs"] == {"leaf": 2} and C["craft"]["lays"] == "wpillow" and C["thing"]["word"] == "WOVEN PILLOW" and 0 < C["sl"]["pillowWoven"] < C["sl"]["pillowReal"] <= 0.15, C)
# weave one: the marker, two leaves in, and it lies there to pick up
ev("() => { const f = G.S.flags; f.hand = null; f.leaf = 2; f.mat = 0; f.matAt = null; f.mat2 = 0; }")
items = mk.make(pg, ev, "WOVEN PILLOW", give=True, pick=None)
check("WOVEN PILLOW is on the BUILD list", any(s.startswith("WOVEN PILLOW") for s in items), items)
a = mk.ahead(ev); check("two leaves in: a woven pillow lies there, the leaves spent", a["ground"] and a["ground"]["item"] == "wpillow" and ev("() => G.S.flags.leaf || 0") == 0, a)
L.shot(o + "1_woven.png") if hasattr(L, "shot") else pg.screenshot(path=o + "1_woven.png")
mk.press_a(pg, ev); held = ev("() => G.S.flags.hand"); check("A picks it up like anything lying there (%s)" % held, held == "wpillow" and not mk.ahead(ev)["ground"], held)
ev("() => { const f = G.S.flags; f.hand = null; f.wpillow = 1; }")
# a second mat goes in the hands
at = mk.spot(pg, ev)
def loose(dx=0, dy=1):
    ev("([x, y]) => { const c = G.survivorCrew(); c.ground = (c.ground || []).filter(g => !(g.x === x && g.y === y)); c.ground.push({ map: 'world', x, y, item: 'mat' }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }", [at[0] + dx, at[1] + dy]); pg.wait_for_timeout(500)
ev("() => { const f = G.S.flags; f.mat = 1; f.matAt = null; f.mat2 = 0; f.hand = null; G.player.dir = 'down'; }"); loose()
mk.press_a(pg, ev); f = ev("() => { const f = G.S.flags; return [f.mat, f.mat2 || 0, f.hand]; }")
check("carrying my mat, A at a loose mat: it is in my hands, and still one in the backpack (%s)" % f, f == [1, 0, "mat"] and not mk.ahead(ev)["ground"], f)
pg.screenshot(path=o + "2_mat_in_hands.png")
loose(); mk.press_a(pg, ev); f = ev("() => { const f = G.S.flags; return [f.mat, f.hand]; }")
check("a third, with the hands full: it stays where it lies", f == [1, "mat"] and mk.ahead(ev)["ground"] and mk.ahead(ev)["ground"]["item"] == "mat", [f, mk.ahead(ev)])
ev("([x, y]) => { const c = G.survivorCrew(); c.ground = (c.ground || []).filter(g => !(g.x === x && g.y === y)); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }", [at[0], at[1] + 1]); pg.wait_for_timeout(400)
ok = ev("() => G.survivorHands.stow ? G.survivorHands.stow(true) : null")
check("it cannot go in the backpack: one mat there already", ev("() => { const f = G.S.flags; return f.mat === 1 && !(f.mat2 > 0) && f.hand === 'mat'; }"), ok)
ev("() => { G.input.press('t:a2', 'a2'); setTimeout(() => G.input.release('t:a2'), 90); }"); pg.wait_for_timeout(900); mk.close(pg, ev)
a = mk.ahead(ev); check("A2 puts it down: a loose mat on the ground, anyone's", ev("() => !G.S.flags.hand") and a["ground"] and a["ground"]["item"] == "mat", [ev("() => G.S.flags.hand"), a])
ev("() => { const f = G.S.flags; f.mat = 0; f.matAt = null; f.mat2 = 0; f.hand = null; }"); mk.press_a(pg, ev); f = ev("() => { const f = G.S.flags; return [f.mat, f.hand]; }")
check("with no mat on me, a mat picked up goes to the mat's place as before", f == [1, None], f)
check("no page errors", not errs, errs[:3])
if hasattr(L, "close"): L.close()
# the host's page: what a pillow adds to an hour asleep
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    hp = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    if hp.evaluate("() => document.body.classList.contains('shut')"): hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hp.evaluate("() => document.querySelector('#demo').click()"); hp.wait_for_timeout(2500)
    R = hp.evaluate("""() => { const SC = window.SURVIVOR_SCORE, P = CREWVIEW.people.find(q => q.cast), B = P.cast.bot = P.cast.bot || {}, K = 1; B.pack = B.pack || {}; B.matAt = { map: 'world', x: P.x, y: P.y }; P.matAt = B.matAt;
      const at = (w, r) => { B.pack.wpillow = w; B.pack.pillow = r; return [SC.pillowOf(P), SC.sleepRate(P)]; }; return { none: at(0, 0), woven: at(1, 0), real: at(0, 1), both: at(1, 1), sl: window.SURVIVOR_CATALOG.TUNE.sleep }; }""")
    sl = R["sl"]; base = R["none"][1]
    check("on a mat with no pillow: the mat's rate (%s)" % base, R["none"][0] == 0 and base > 0, R["none"])
    check("with a woven pillow in the backpack: %s more an hour" % sl["pillowWoven"], R["woven"][0] == sl["pillowWoven"] and abs(R["woven"][1] / base - (sl["mat"] + sl["pillowWoven"]) / sl["mat"]) < 0.001, R["woven"])
    check("with a real one: %s more; with both, the better one only" % sl["pillowReal"], R["real"][0] == sl["pillowReal"] and R["both"][0] == sl["pillowReal"] and R["real"][1] > R["woven"][1], [R["real"], R["both"]])
    check("no page errors on the host's page", not herr, herr[:3])
    b.close()
print("\nthe pillow and the second mat: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
