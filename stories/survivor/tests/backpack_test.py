"""Backpacks (2026-12-03): every item goes in whole; from a player or from an item."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url and 'host=1' not in f.url][0]
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)   # placed by the opening (Begin leaves the map empty)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    me = ev("() => CREWVIEW.people.find(p => p.real).who")
    ev("(w) => CREWVIEW.tap(-9999, -9999)", me)
    ev("(w) => { CREWVIEW.openMove([]); }", me); ev("() => document.querySelector('#moveback') && document.querySelector('#moveback').click()")
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    ev("(w) => [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w).click()", me); pg.wait_for_timeout(800)
    pg.click("#pitem"); pg.wait_for_timeout(600)
    bag = lambda: ev("(w) => { const p = CREWVIEW.person(w); return (CREWVIEW.crew.season.packs || {})[p.cast.id] || {}; }", me)
    for cat, item in [("Materials", None), ("Gear", None), ("Hiding places", "fern"), ("Camp", "firepit")]:
        ev("(c) => document.querySelector('#tab-place [data-icat=\"' + c + '\"]').click()", cat); pg.wait_for_timeout(300)
        it = item or ev("() => document.querySelector('#tab-place [data-item]').getAttribute('data-item')")
        n0 = bag().get(it, 0); ev("(i) => document.querySelector('#tab-place [data-item=\"' + i + '\"]').click()", it); pg.wait_for_timeout(500)
        ok("%s: one tap puts %s in the backpack" % (cat, it), bag().get(it, 0) == n0 + 1, bag())
    ok("the banner shows what is in it now", "Fire pit" in pg.inner_text("#packnow"), pg.inner_text("#packnow"))
    pg.screenshot(path="/home/claude/shots/pack_1_give.png")
    pg.wait_for_timeout(500); inside = frame().evaluate("() => G.packInside()")
    ok("the player's own backpack carries the fire pit and the fern, whole (%s)" % inside.replace("\n", " | "), "Fire pit: 1" in inside and "Fern: 1" in inside)
    pg.click("#givecancel"); pg.wait_for_timeout(300)
    # from the item: Into a backpack, then the player
    ev("() => document.querySelector('#tab-place [data-icat=\"Camp\"]').click()"); pg.wait_for_timeout(200); ev("() => document.querySelector('#tab-place [data-item=firepit]').click()"); pg.wait_for_timeout(300)
    pg.click("#intopack"); pg.wait_for_timeout(300)
    other = ev("(w) => [...document.querySelectorAll('[data-giveto]')].map(b => b.getAttribute('data-giveto')).find(n => n !== w)", me)
    pg.screenshot(path="/home/claude/shots/pack_2_whose.png")
    ev("(o) => document.querySelector('[data-giveto=\"' + o + '\"]').click()", other); pg.wait_for_timeout(400)
    ok("from the item: Into a backpack, pick the player (%s)" % other, ev("(o) => { const p = CREWVIEW.person(o); return ((CREWVIEW.crew.season.packs || {})[p.cast.id] || {}).firepit; }", other) == 1)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
