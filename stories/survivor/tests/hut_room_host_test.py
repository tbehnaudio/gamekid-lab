"""The hut's room, on the host's page (Tom, 2026-12-11): a computer player's mat in a hut gets a spot on the room's floor ("computer players
do everything a real player does"), and the host sees inside: the floor, each mat, who is in there."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(3000)
    # a finished hut by the first tribe's home, and three of its computer players' mats in it
    got = ev("""() => { const C = CREWVIEW.crew, B = CREWVIEW.people.filter(p => p.cast && p.cast.bot && p.tribe).slice(0, 3), h = B[0].home || { x: B[0].x, y: B[0].y }, x = h.x + 3, y = h.y + 3;
      const mk = (id, dx, more) => Object.assign({ id, map: 'world', x: x + dx, y, kind: 'shelter', holds: null, found: null, by: 'TEST' }, more || {});
      C.things.push(mk('hutT', 0, { walls: true, wear: { v: 0, t: Date.now() } }), mk('hutTa', 1, { of: 'hutT', n: 1 }), mk('hutTb', 2, { of: 'hutT', n: 2 }));
      B.forEach((p, i) => { const bot = p.cast.bot = p.cast.bot || {}; bot.matAt = { map: 'world', x: x + i, y }; p.matAt = bot.matAt; });
      CREWVIEW.sleepTick(); return { names: B.map(p => p.who), hutIn: C.hutIn }; }""")
    spots = [got["hutIn"].get(w) for w in got["names"]]
    ok("each computer player's mat in the hut has a spot on the room's floor, along the back wall", all(spots) and [(s["x"], s["y"], s["hut"]) for s in spots] == [(0, 0, "hutT"), (1, 0, "hutT"), (2, 0, "hutT")], spots)
    ev("() => { const p = CREWVIEW.people.filter(p => p.cast && p.cast.bot && p.tribe)[0]; p.cast.bot.matAt = { map: 'world', x: p.home.x, y: p.home.y }; p.matAt = p.cast.bot.matAt; CREWVIEW.sleepTick(); }")
    ok("a mat that leaves the hut leaves the room", got["names"][0] not in ev("() => CREWVIEW.crew.hutIn") and got["names"][1] in ev("() => CREWVIEW.crew.hutIn"))
    ev("() => CREWVIEW.pickThing('hutT')"); pg.wait_for_timeout(700)
    seen = ev("() => { const c = document.querySelector('#hutroom'), l = document.querySelector('#hutline'); return { pic: !!c && c.width > 100, line: l ? l.textContent : null }; }")
    ok("the host taps the hut: its floor, and how many mats (%s)" % seen["line"], seen["pic"] and (seen["line"] or "").startswith("2 of 13 mats"), seen); pg.screenshot(path="/home/claude/shots/hutroom/8_host.png")
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe hut's room, the host's side: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
