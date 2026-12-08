"""Send a boat: there and back, snap and cinematic, free at the far end (2026-12-02)."""
from playwright.sync_api import sync_playwright
out="/home/claude/shots/trip_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(600)
    txt = pg.inner_text("#tab-cast").lower(); ok("Move: who, to where, go: how and the button", all(w.lower() in txt for w in ["Who","To where","Cinematic","Snap","Send"]), txt[:300])
    ok("Move: three frames, quick places first", ev("() => document.querySelectorAll('#tab-cast .frame').length === 3 && document.querySelectorAll('#tab-cast [data-quick]').length === 3"))
    chips = ev("() => [...document.querySelectorAll('#tab-cast [data-isle]')].map(b => b.textContent)"); ok("the islands are coloured buttons (%d)" % len(chips), len(chips) == 8 and "Malolo 3" in chips, chips); pg.screenshot(path=out+"0_picker.png")
    ev("() => { const b = document.querySelector('#tab-cast [data-isle=Mana]'); if (!b.classList.contains('open')) b.click(); }"); pg.wait_for_timeout(1600); m = ev("() => document.querySelectorAll('#tab-cast [data-area]').length"); ok("an island lists its places (%d)" % m, 0 < m < 44)
    s0 = ev("() => CREWVIEW.view.s"); ev("() => document.querySelector('#tab-cast [data-kind=arena]').click()"); pg.wait_for_timeout(1400); ok("a type's name zooms to all of that type", ev("() => CREWVIEW.view.s") > s0)
    v0 = ev("() => [CREWVIEW.view.x, CREWVIEW.view.y, CREWVIEW.view.s]")
    ev("() => [...document.querySelectorAll('#tab-cast [data-area]')].find(r => /Challenge Beach/.test(r.textContent)).click()"); pg.wait_for_timeout(1600)
    v1 = ev("() => [CREWVIEW.view.x, CREWVIEW.view.y, CREWVIEW.view.s]"); ok("one tap on a place: the map goes there and it is where the boat goes", v0 != v1 and "Challenge Beach" in ev("() => document.querySelector('#tripto').textContent")); pg.screenshot(path=out+"0_lit.png")
    pg.screenshot(path=out+"1_card.png")
    seg = lambda w: (ev("(w) => [...document.querySelectorAll('#tab-cast .seg button')].find(b => b.textContent.includes(w)).click()", w), pg.wait_for_timeout(250))
    AREAS = None
    def pick(w):
        if not ev("() => !!document.querySelector('#gather')"): ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(300)
        q = ev("(w) => { const m = { 'own camp': 'camp', 'challenge': '0', 'tribal council': '1' }[w.toLowerCase()]; const r = m != null && document.querySelector('#tab-cast [data-quick=\"' + m + '\"]'); if (r) r.click(); return !!r; }", w); pg.wait_for_timeout(400)
        if q: return
        choose(w)
    def choose(w):                                  # an area by name, through Move: its island, then the place
        isle = ev("(w) => { const a = CREWVIEW.areas().find(a => a.name.toLowerCase() === w.toLowerCase()) || CREWVIEW.areas().find(a => a.name.toLowerCase().includes(w.toLowerCase())); return a ? a.isle : null; }", w)
        ev("(i) => { const b = document.querySelector('#tab-cast [data-isle=\"' + i + '\"]'); if (!b.classList.contains('open')) b.click(); }", isle); pg.wait_for_timeout(250)
        ev("(w) => [...document.querySelectorAll('#tab-cast [data-area]')].find(r => r.textContent.toLowerCase().includes(w.toLowerCase())).click()", w); pg.wait_for_timeout(300)
    spots = lambda: ev("() => CREWVIEW.people.filter(p => p.cast).map(p => [p.who, p.x, p.y, !!p.hold, !!p.away])")
    homes = lambda: ev("() => CREWVIEW.people.filter(p => p.cast).map(p => [p.who, p.home ? p.home.x : p.x, p.home ? p.home.y : p.y])")
    home = spots(); you0 = frame().evaluate("() => G.islandPlace()")
    # snap everyone to an area: they stand at the shore, then the host decides
    pick("Challenge Beach"); seg("Snap"); pg.screenshot(path=out+"2_ready.png"); pg.click("#gather"); pg.wait_for_timeout(1800)
    there = spots(); you1 = frame().evaluate("() => G.islandPlace()")
    moved = sum(1 for a, c in zip(home, there) if (a[1], a[2]) != (c[1], c[2]) or a[0] == 'YOU')
    ok("snap: everyone is there in a moment, standing (held)", moved == len(home) and all(c[3] and not c[4] for c in there), [moved, len(home)])
    ok("they are there; no roam or home button on the tribe's head (Tom, 2026-12-08: Events only)", ev("() => CREWVIEW.thereAny() && !document.querySelector('[data-roam]') && !document.querySelector('[data-home]')"), pg.inner_text("#tab-cast")[:160]); pg.screenshot(path=out+"3_there.png")
    ok("the real player was set down there and is held", (you0["x"], you0["y"]) != (you1["x"], you1["y"]) and frame().evaluate("() => G.busy"), [you0, you1])
    pts = [(c[1], c[2]) for c in there if c[0] != 'YOU']; ok("no two land on one tile", len(set(pts)) == len(pts))
    for k in range(4):   # one tribe's Roam frees one tribe (Tom, 2026-12-04): press each
        if not ev("() => CREWVIEW.tripGo('', 'roam')"): break
        pg.wait_for_timeout(500)
    ok("Let them roam: free, and the card is ready for the next boat", ev("() => CREWVIEW.trips().length === 0") and frame().evaluate("() => !G.busy") and not any(c[3] for c in spots()))
    pg.wait_for_timeout(5000); later = spots(); far = max(max(abs(a[1]-c[1]), abs(a[2]-c[2])) for a, c in zip(there, later) if a[0] != 'YOU')
    ok("they stay round where they were sent (moved at most %d)" % far, far <= 10)
    # snap home
    pick("own camp"); pg.click("#gather"); pg.wait_for_timeout(1800); back = spots(); you2 = frame().evaluate("() => G.islandPlace()")
    near = all(max(abs(a[1]-c[1]), abs(a[2]-c[2])) <= 9 for a, c in zip(homes(), back) if a[0] != 'YOU')
    ok("snap home: each back at their own camp, free", near and not any(c[3] for c in back), [x for x in zip(home, back)][:2]); ok("the real player is home too", abs(you2["x"]-you0["x"]) + abs(you2["y"]-you0["y"]) <= 2, [you0, you2]); pg.screenshot(path=out+"4_home.png")
    # cinematic, one tribe, to Tribal Council; then Send them home from the At card
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(250); seg("Cinematic"); pick("Tribal Council"); pg.click("#gather"); pg.wait_for_timeout(250)
    ok("cinematic: called to the boat", ev("() => CREWVIEW.trips().some(g => g.phase === 'called')"), ev("() => CREWVIEW.trips()")); pg.screenshot(path=out+"5_called.png")
    for i in range(40):
        if ev("() => CREWVIEW.trips().some(g => g.phase === 'boat')"): break
        pg.wait_for_timeout(300)
    ok("cinematic: on the boat", ev("() => CREWVIEW.trips().some(g => g.phase === 'boat')")); pg.wait_for_timeout(1500); pg.screenshot(path=out+"6_boat.png")
    for i in range(80):
        if ev("() => CREWVIEW.trips().some(g => g.phase === 'there')"): break
        pg.wait_for_timeout(300)
    t2 = spots(); ok("cinematic: landed, standing", ev("() => CREWVIEW.trips().some(g => g.phase === 'there')"));   # (Tribal is an event: its release is in Events, 2026-12-07) pg.wait_for_timeout(1200); pg.screenshot(path=out+"7_landed.png")
    stay = sum(1 for a, c in zip(back, t2) if max(abs(a[1]-c[1]), abs(a[2]-c[2])) <= 10); ok("only that tribe went (%d stayed of %d)" % (stay, len(t2)), 0 < stay < len(t2))
    ev("() => CREWVIEW.tripGo('Tribal', 'home')"); pg.wait_for_timeout(300)   # as Events' Send home does
    for i in range(80):
        if ev("() => CREWVIEW.trips().length === 0"): break
        pg.wait_for_timeout(300)
    pg.wait_for_timeout(2500)   # the player's own ride ends a moment after the host's map
    t3 = spots(); ok("Send them home: back at camp", all(max(abs(a[1]-c[1]), abs(a[2]-c[2])) <= 9 for a, c in zip(homes(), t3) if a[0] != 'YOU'), [x for x in zip(homes(), t3) if max(abs(x[0][1]-x[1][1]), abs(x[0][2]-x[1][2])) > 9][:3])
    # every area: snap everyone there; never "no clear ground"
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(200); seg("Snap"); bad = []
    allA = ev("() => CREWVIEW.areas().map(a => [a.name, a.isle, a.idx])"); n = len(allA)
    for nm, isle, ix in allA:
        ev("() => CREWVIEW.openMove()"); ev("(i) => { const b = document.querySelector('#tab-cast [data-isle=\"' + i + '\"]'); if (!b.classList.contains('open')) b.click(); }", isle); pg.wait_for_timeout(120)
        ev("(ix) => document.querySelector('#tab-cast [data-area=\"' + ix + '\"]').click()", ix); pg.wait_for_timeout(150)
        pg.click("#gather"); pg.wait_for_timeout(500)
        t = ev("() => document.querySelector('#toast').textContent")
        if not ev("() => CREWVIEW.trips().some(g => g.phase === 'there')"): bad.append([nm, t]); continue
        ev("() => { const b = document.querySelector('[data-roam]'); if (b) b.click(); else { const g = CREWVIEW.trips().find(g => g.phase === 'there'); CREWVIEW.tripGo(g.name, 'roam'); } }"); pg.wait_for_timeout(150)   # (Tribal's group is let go in Events, 2026-12-07)
    ok("every one of the %d areas can be reached by everyone at once" % n, not bad, bad)
    # settings: the gear stays Settings and lights; the map is the corner button only
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(400)
    ok("in Settings the bottom tool still reads Settings, lit", ev("() => { const g = document.querySelector('#tools [data-tool=gear]'); return /Settings/.test(g.textContent) && g.classList.contains('on'); }"))
    ok("the map button is small, alone in the corner, clear of Season and Players", ev("() => { const g = document.querySelector('#gear').getBoundingClientRect(), s = document.querySelector('#tabs [data-tab=cast]').getBoundingClientRect(); return g.width <= 48 && s.left - g.right >= 10; }"))
    pg.click("#gear"); pg.wait_for_timeout(400); ok("it goes back to the map", not ev("() => document.body.classList.contains('menu')"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
