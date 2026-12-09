"""Water and thirst (Tom, 2026-12-04; built 2026-12-05): the well, the canteen, the thirst bar, rice needs water."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
def things(js): ev("(js) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); (new Function('c', 'spot', js))(c, " + str(spot) + "); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); const b = new BroadcastChannel('survivor-island'); b.postMessage({ t: 'crew', crew: c }); }", js); pg.wait_for_timeout(600)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
tile = lambda: ev("() => { const P = G.player; return String(G.map.t[P.ty - 1][P.tx]); }")
def close():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
T = ev("() => G.SURVIVOR_THIRST"); check("the numbers: a full thirst lasts 6 hours and pays 0.1, 0.2, 0.3 an hour", T["hours"] == 6 and T["pts"] == [0, 0.1, 0.2, 0.3], T)
pg.wait_for_timeout(400)
check("everyone starts with a canteen, and it is empty", F("canteen") == 1 and F("canteen_f") == 0)
check("thirst starts empty and earns nothing", ev("() => G.survivorThirstLvl()") == 0 and ev("() => G.survivorThirst().fed") == 0)
check("no drink from an empty canteen", ev("() => G.survivorDrink()") is False)
# the well
things("c.things = [{ id: 'w1', map: 'world', x: spot[0], y: spot[1] - 1, kind: 'well', holds: null, need: 1, found: null }];"); ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(300)
check("a well stands there", tile().endswith("+well"), tile()); L.shot(o + "water_1_well.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("A at the well fills the canteen", F("canteen") == 0 and F("canteen_f") == 1, [F("canteen"), F("canteen_f")])
pg.keyboard.press("z"); pg.wait_for_timeout(500); check("a full canteen stays full", F("canteen_f") == 1 and not ev("() => !!G.dlg"))
# the backpack: the canteen is a square of its own; A drinks
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); L.shot(o + "water_2_pack.png")
for k in range(3): pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)
for k in range(2): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(150)   # the canteen's pocket, under the map's (2026-12-07)
pg.keyboard.press("z"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(500)   # A, then DRINK (2026-12-07: the canteen can also be taken out)
check("the backpack, the canteen, A: a drink. Thirst is high and the canteen is empty again", ev("() => G.survivorThirstLvl()") == 3 and F("canteen") == 1 and F("canteen_f") == 0, [ev("() => G.survivorThirstLvl()"), F("canteen"), F("canteen_f")])
check("drinking leaves it in the backpack", not ev("() => G.S.flags.hand"))
pg.keyboard.press("z"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(500); check("empty: it says so", ev("() => !!G.dlg")); close(); pg.keyboard.press("x"); pg.wait_for_timeout(400)
pg.wait_for_timeout(300); L.shot(o + "water_3_bar.png")
# it drains, and pays by its level
def ago(h): ev("(h) => { const T = G.S.flags.thirst; T.v = 1; T.fed = 0; T.t = Date.now() - h * 3600000; }", h); return ev("() => { const T = G.survivorThirst(); return [G.survivorThirstLvl(), Math.round(T.fed * 100) / 100]; }")
check("an hour on: still high, 0.3 earned", ago(1) == [3, 0.3], ago(1))
check("three hours on: medium, 0.6 + 0.2 = 0.8", ago(3) == [2, 0.8], ago(3))
check("five hours on: low, 0.6 + 0.4 + 0.1 = 1.1", ago(5) == [1, 1.1], ago(5))
check("six hours on: empty, 1.2 in all, and it stops there", ago(6) == [0, 1.2] and ago(30) == [0, 1.2], [ago(6), ago(30)])
# rice needs a canteen of water in the pot
things("c.things = [{ id: 'f1', map: 'world', x: spot[0], y: spot[1] - 1, kind: 'firepit', holds: null, need: 3, found: null, wood: 4, until: Date.now() + 3 * 3600000, pot: { loose: true }, food: [] }];")
ev("() => { const f = G.S.flags; f.rice = 2; f.canteen = 1; f.canteen_f = 0; G.player.dir = 'up'; }"); pg.wait_for_timeout(300)
def pick(label):
    it = ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }") or []
    idx = next((i for i, t in enumerate(it) if t.startswith(label)), None)
    if idx is None: return False
    for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); return True
pg.keyboard.press("z"); pg.wait_for_timeout(700); a = pick("PUT FOOD IN"); b = pick("RICE"); pg.wait_for_timeout(300)
check("rice with an empty canteen does not go in the pot", a and b and F("rice") == 2 and ev("() => !!G.dlg"), [a, b, F("rice")]); close()
ev("() => { const f = G.S.flags; f.canteen = 0; f.canteen_f = 1; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700); pick("PUT FOOD IN"); pick("RICE"); pg.wait_for_timeout(300)
check("with a full canteen it goes in, and the water is used", F("rice") == 1 and F("canteen_f") == 0 and F("canteen") == 1, [F("rice"), F("canteen_f"), F("canteen")]); close()
check("no page errors (player)", not errs, errs)
L.close() if hasattr(L, 'close') else None
# ---------- the host ----------
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    W = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'well')"); tribes = ev("() => CREWVIEW.crew.season.tribes.filter((t, i) => CREWVIEW.crew.season.cast.some(c => c.tribe === i)).length")
    check("Begin: one well at every camp", len(W) == tribes and tribes >= 2, [len(W), tribes])
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("(q) => { const v = CREWVIEW.view, w = CREWVIEW.wpx('world', q.x, q.y), r = document.querySelector('#map').getBoundingClientRect(); v.s = 2.2; v.x = r.width / 2 - w[0] * 2.2; v.y = r.height * 0.4 - w[1] * 2.2; }", W[0]); pg.wait_for_timeout(700); pg.screenshot(path=o + "water_4_camp.png")
    r = ev("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    pg.touchscreen.tap(r[0] + r[2] / 2 + 17, r[1] + r[3] * 0.4 + 17); pg.wait_for_timeout(700)
    check("the host can tap it: Move and Remove, in the Items card's third column", ev("() => document.querySelector('#card').hidden && /Well/.test(document.querySelector('#tab-place .cardin h3').textContent) && !!document.querySelector('#tab-place .cardin #builtremove')"))
    check("no page errors (host)", not errs, errs)
print("FAILS:", fails)
