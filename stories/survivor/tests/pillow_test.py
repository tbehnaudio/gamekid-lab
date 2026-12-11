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
check("the catalogue: WOVEN PILLOW, 2 pine leaves, lies where it is woven; a little more sleep for the woven one, more for the real one (%s, %s)" % (C["sl"]["pillowWoven"], C["sl"]["pillowReal"]),
      C["craft"]["needs"] == {"leaf": 2} and C["craft"]["lays"] == "wpillow" and C["thing"]["word"] == "WOVEN PILLOW" and C["sl"]["pillowWoven"] == 0.05 and C["sl"]["pillowReal"] == 0.25, C)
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
# ---- a pillow works only laid on a mat (2026-12-11, 15:53): set down on a laid mat it lies on it; A takes the pillow first, then the mat
at = mk.spot(pg, ev)
ev("([x, y]) => { const c = G.survivorCrew(); c.ground = (c.ground || []).filter(g => !(g.x === x && g.y === y + 1)); c.mats = Object.assign(c.mats || {}, { P9: { map: 'world', x, y: y + 1 } }); c.pillowOn = {}; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); const f = G.S.flags; f.mat = 0; f.matAt = null; f.mat2 = 0; f.wpillow = 0; f.hand = 'wpillow'; G.player.dir = 'down'; }", at); pg.wait_for_timeout(500)
ev("() => { G.input.press('t:a2', 'a2'); setTimeout(() => G.input.release('t:a2'), 90); }"); pg.wait_for_timeout(900); mk.close(pg, ev)
PO = ev("() => G.survivorPillows()"); c = ev("() => G.survivorCrew()")
check("A2 with a pillow, facing another player's laid mat: the pillow lies on that mat, and both are still there (%s)" % PO, PO.get("P9", {}).get("item") == "wpillow" and ev("() => !G.S.flags.hand") and "P9" in c["mats"] and not any(g["item"] == "wpillow" for g in c["ground"]), PO)
pg.wait_for_timeout(300); pg.screenshot(path=o + "3_pillow_on_mat.png")
mk.press_a(pg, ev); f = ev("() => [G.S.flags.hand, G.S.flags.mat || 0]"); c = ev("() => G.survivorCrew()")
check("A at that mat: the pillow, into my hands; the mat stays where it is (%s)" % f, f == ["wpillow", 0] and "P9" in c["mats"] and "P9" not in ev("() => G.survivorPillows()"), [f, list(c["mats"])])
ev("() => { G.S.flags.hand = null; G.S.flags.wpillow = 1; }"); mk.press_a(pg, ev); f = ev("() => [G.S.flags.hand, G.S.flags.mat || 0]"); c = ev("() => G.survivorCrew()")
check("A again: now the mat (a stolen mat is the thief's)", f[1] == 1 and "P9" not in c["mats"], [f, list(c["mats"])])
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
    R = hp.evaluate("""() => { const SC = window.SURVIVOR_SCORE, C = CREWVIEW.crew, P = CREWVIEW.people.find(q => q.cast), B = P.cast.bot = P.cast.bot || {}; B.pack = {}; B.matAt = { map: 'world', x: P.x, y: P.y }; P.matAt = B.matAt;
      const on = it => { C.pillowOn = it ? { [P.who]: { item: it, map: 'world', x: P.x, y: P.y } } : {}; return [SC.pillowOf(P), SC.sleepRate(P)]; };
      const none = on(null); B.pack = { wpillow: 1 }; C.pillowOn = {}; const packed = [SC.pillowOf(P), SC.sleepRate(P)]; B.pack = {};
      const woven = on('wpillow'), real = on('pillow');
      B.pack = { wpillow: 1 }; C.pillowOn = {}; CREWVIEW.sleepTick(); const laid = JSON.parse(JSON.stringify(C.pillowOn[P.who] || null)), left = B.pack.wpillow;
      B.matAt = { map: 'world', x: P.x + 3, y: P.y }; P.matAt = B.matAt; CREWVIEW.sleepTick(); const moved = { on: !!C.pillowOn[P.who], ground: C.ground.filter(g => g.item === 'wpillow').map(g => [g.x - P.x, g.y - P.y]) };
      return { none, packed, woven, real, laid, left, moved, sl: window.SURVIVOR_CATALOG.TUNE.sleep }; }""")
    sl = R["sl"]; base = R["none"][1]
    check("on a mat with no pillow: the mat's rate (%s)" % base, R["none"][0] == 0 and base > 0, R["none"])
    check("a pillow in the backpack does nothing", R["packed"] == R["none"], R["packed"])
    check("a woven pillow lying on the mat: %s more an hour" % sl["pillowWoven"], R["woven"][0] == sl["pillowWoven"] and abs(R["woven"][1] / base - (sl["mat"] + sl["pillowWoven"]) / sl["mat"]) < 0.001, R["woven"])
    check("a real one: %s more" % sl["pillowReal"], R["real"][0] == sl["pillowReal"] and R["real"][1] > R["woven"][1], R["real"])
    check("a computer player with a pillow lays it on its own laid mat", R["laid"] and R["laid"]["item"] == "wpillow" and R["left"] == 0, [R["laid"], R["left"]])
    check("a mat moved from under its pillow: the pillow is a loose thing where the mat was", not R["moved"]["on"] and R["moved"]["ground"] == [[0, 0]], R["moved"])
    check("no page errors on the host's page", not herr, herr[:3])
    b.close()
print("\nthe pillow and the second mat: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
