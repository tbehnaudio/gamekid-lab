"""The island clock and night (Tom, 2026-12-03: "let's go seven and five", the host can change it, by hand or by the clock; 2026-12-07:
night on the screen is the industry standard: a warm dusk, a deep blue night, a glow round fires and lit torches, a smooth fade)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/night/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
H = 3600000
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
at = ev("() => G.survivorMap.at()")
def crew(into_h, fire=False):   # a season begun, its clock this many hours into the cycle (7 day, 5 night)
    ev("([h, at, fire]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.season = { begun: true, begunAt: Date.now() - h * 3600000, cast: [], tribes: [], rules: {}, clock: { day: 7, night: 5, start: Date.now() - h * 3600000 } }; c.things = (c.things || []).filter(t => t.kind !== 'firepit'); if (fire) c.things.push({ id: 'tfire', map: 'world', x: at[0] + 3, y: at[1], kind: 'firepit', holds: null, need: 1, found: null, wood: 3, until: Date.now() + 5 * 3600000 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [into_h, at, fire]); pg.wait_for_timeout(900)
px = lambda x, y: ev("([x, y]) => { const d = G.ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }", [x, y])
lum = lambda p: sum(p) / 3
SPOT = (20, 30)   # a bit of ground away from him and from the fire
crew(3); day = px(*SPOT); N = ev("() => G.survivorNight()")
check("three hours into the cycle it is day, and nothing is tinted", N and not N["night"] and N["dark"] == 0, N); L.shot(o + "1_day.png")
crew(7 - 0.4); dusk = px(*SPOT); N = ev("() => G.survivorNight()")
check("in the last minutes of the day the fade has begun, and it is warm (%s to %s)" % (day, dusk), N and not N["night"] and 0 < N["dark"] < 1 and lum(dusk) < lum(day) and dusk[0] / max(1, dusk[2]) > day[0] / max(1, day[2]), N); L.shot(o + "2_dusk.png")
crew(9); night = px(*SPOT); N = ev("() => G.survivorNight()")
check("two hours into the night it is fully dark and blue, but the ground still shows (%s)" % night, N and N["night"] and N["dark"] == 1 and lum(night) < lum(day) * 0.6 and night[2] >= night[0] and lum(night) > 8, N); L.shot(o + "3_night.png")
crew(9, fire=True); pg.wait_for_timeout(400)
fx = ev("([x, y]) => { const w = G.map.world, a = G.at(x - w.x0, y - w.y0); return [a.x + 8, a.y + 8]; }", [at[0] + 3, at[1]])
near = px(fx[0] + 10, fx[1] + 12); far = px(*SPOT)
check("a burning fire glows: the ground beside it is lit (%s against %s)" % (near, far), lum(near) > lum(far) * 1.5, [near, far]); L.shot(o + "4_fire.png")
at = ev("""() => { const r = G.map.world, P = G.player, ok = (x, y) => { const t = G.islandGround(x, y); return t === 's' || t === 'g'; }, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty;   // (open ground six to the left: the start's palms moved, 2026-12-14)
  for (let d = 0; d < 40; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const x = x0 + dx, y = y0 + dy; let good = true; for (let i = -6; i <= 1 && good; i++) for (let j = -1; j <= 1 && good; j++) if (!ok(x + i, y + j) || G.islandGround(x + i, y + j) !== G.islandGround(x, y)) good = false;
    if (good) { G.ISLAND.go({ x, y }, false); return [x, y]; } } return [x0, y0]; }"""); pg.wait_for_timeout(900)
# SMALL THINGS IN THE DARK (2026-12-11): outside the light, a faint dark shape within 4 tiles of you; further off, nothing; in light, as they are
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground = (c.ground || []).concat([{ map: 'world', x: x - 2, y: y, item: 'stone', by: 'T' }, { map: 'world', x: x - 5, y: y, item: 'stone', by: 'T' }]); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", at)
crew(9); ev("() => { G.S.flags.hand = null; }"); pg.wait_for_timeout(600)   # (a torch stays lit until snuffed now, 2026-12-14: put it down to see the dark)
cv = ev("() => (G.survivorCovers || []).map(q => [q[0] + G.map.world.x0 - G.survivorMap.at()[0], q[3]])")
check("in the dark a stone 2 tiles off shows as a faint shape, one 5 off not at all (%s)" % cv, [-2, "stone"] in cv and [-5, None] in cv, cv); L.shot(o + "6_shapes.png")
crew(12 - 0.1); N = ev("() => G.survivorNight()")
check("dawn: in the last minutes of the night it lightens", N and N["night"] and 0 < N["dark"] < 1, N)
crew(12.02); N = ev("() => G.survivorNight()")
check("a new day begins in full light", N and not N["night"] and N["dark"] == 0, N)
check("the belly and thirst are drawn over the night, not under it", ev("() => { const i = G.overlays.findIndex(f => f.name === 'drawNight'), j = G.overlays.findIndex(f => f.name === 'drawThirst'); return i >= 0 && i < j; }"))
check("no page errors", not errs, errs)
L.close() if hasattr(L, "close") else None

# THE HOST'S CONTROLS: Settings, Schedule: Day hours, Night hours, and which it is now
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    check("before Begin: Day hours 7 and Night hours 5", hp.evaluate("() => [document.querySelector('#clockday').textContent, document.querySelector('#clocknight').textContent]") and "7" in hp.evaluate("() => document.querySelector('#clockday').textContent") and "5" in hp.evaluate("() => document.querySelector('#clocknight').textContent"))
    hp.evaluate("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(800); hp.evaluate("() => CREWVIEW.skipOpening(true)"); hp.wait_for_timeout(500); hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(600)
    isnight = lambda: hp.evaluate("() => SURVIVOR_SCHEDULE.island(CREWVIEW.crew.season, Date.now()).night")
    check("a season begins in the day", not isnight())
    hp.click("#tools [data-tool=run]"); hp.wait_for_timeout(500); hp.evaluate("() => document.querySelector('#evnight').click()"); hp.wait_for_timeout(500)   # (Day and Night are on Events now: 2026-12-11)
    check("Night turns it to night now", isnight() and "on" in hp.evaluate("() => document.querySelector('#evnight').className") and not hp.evaluate("() => !!document.querySelector('#clocknow')"))
    hp.screenshot(path=o + "5_host_settings.png")
    hp.evaluate("() => document.querySelector('#evday').click()"); hp.wait_for_timeout(500)
    check("Day turns it back", not isnight())
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
