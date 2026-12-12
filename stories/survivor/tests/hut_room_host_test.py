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

# ---- the host places a whole hut from Items (Tom, 2026-12-11, 19:03: "how come I can't place a hut from items?")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(400)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('#tab-place [data-icat=\"Camp\"]').click()"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#tab-place [data-item=\"shelter\"]').click()"); pg.wait_for_timeout(400)
    pg.click("#itemgo"); pg.wait_for_timeout(700)
    ev("() => { const p = CREWVIEW.people.find(q => q.cast), v = CREWVIEW.view, r = document.querySelector('#map').getBoundingClientRect(), q = CREWVIEW.wpx('world', p.x, p.y); v.s = 3; v.x = r.width / 2 - (q[0] + 8) * 3; v.y = r.height * 0.4 - (q[1] + 8) * 3; }"); pg.wait_for_timeout(400)
    box = ev("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")

    for k in range(48):
        dx, dy = 0.12 + (k % 8) * 0.1, 0.32 + (k // 8) * 0.07
        pg.touchscreen.tap(box[0] + box[2] * dx, box[1] + box[3] * dy); pg.wait_for_timeout(350)
        if ev("() => CREWVIEW.crew.things.some(c => c.kind === 'shelter')"): break
    T = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'shelter').map(c => ({ x: c.x, y: c.y, of: c.of || null, walls: !!c.walls, id: c.id }))")
    root = [t for t in T if not t["of"]]
    ok("Items, Roofed shelter, a tap: a whole hut, three squares in a row, walled and roofed", len(T) == 3 and len(root) == 1 and root[0]["walls"] and sorted(t["x"] - root[0]["x"] for t in T) == [0, 1, 2] and all(t["y"] == root[0]["y"] for t in T), T)
    if root:
        ev("(id) => CREWVIEW.pickThing(id)", root[0]["id"]); pg.wait_for_timeout(700)
        ok("and it has its room: the host's card shows the floor", ev("() => !!document.querySelector('#hutroom')")); pg.screenshot(path="/home/claude/shots/hutroom/9_host_placed.png")
        pg.click("#builtremove"); pg.wait_for_timeout(500)
        ok("Remove takes all three squares", not ev("() => CREWVIEW.crew.things.some(c => c.kind === 'shelter')"))
    ok("no page errors (placing)", not errs, errs[:3])
    b.close()
print("\nthe host places a hut: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
