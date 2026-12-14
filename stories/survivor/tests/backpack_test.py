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
    ok("a player's card has Backpack, not Item: nothing jumps to the Items tab's give state any more (2026-12-11)", ev("() => !!document.querySelector('#pback') && !document.querySelector('#pitem')"))
    bag = lambda w: ev("(w) => { const p = CREWVIEW.person(w); return (CREWVIEW.crew.season.packs || {})[p.cast.id] || {}; }", w)
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(300)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(300)
    ok("no give banner in Items", not ev("() => !!document.querySelector('.givebar, #givecancel')"))
    # from the item: Into a backpack, then the player (the one road for giving)
    for cat, item in [("Hiding places", "fern"), ("Camp", "firepit")]:
        ev("(c) => document.querySelector('#tab-place [data-icat=\"' + c + '\"]').click()", cat); pg.wait_for_timeout(300)
        ev("(i) => document.querySelector('#tab-place [data-item=\"' + i + '\"]').click()", item); pg.wait_for_timeout(400)
        pg.click("#intopack"); pg.wait_for_timeout(300)
        if item == "fern": pg.screenshot(path="/home/claude/shots/pack_2_whose.png")
        ev("(o) => document.querySelector('[data-giveto=\"' + o + '\"]').click()", me); pg.wait_for_timeout(500)
        ok("%s: Into a backpack, pick the player: %s goes in whole" % (cat, item), bag(me).get(item, 0) == 1, bag(me))
    pg.wait_for_timeout(500); inside = frame().evaluate("() => G.packInside()")
    ok("the player's own backpack carries the fire pit and the fern, whole (%s)" % inside.replace("\n", " | "), "Fire pit: 1" in inside and "Fern: 1" in inside)
    # the host sees what they truly hold: Backpack, on their card in Tribes
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    if not ev("() => !!document.querySelector('#pback')"): ev("(w) => [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w).click()", me); pg.wait_for_timeout(800)
    frame().evaluate("() => { G.survivorJournal.add({ text: 'Vote Lee tonight.' }); G.survivorWire && (G.survivorWire.lastSent = ''); }"); pg.wait_for_timeout(1500)
    pg.click("#pback"); pg.wait_for_timeout(500)
    jp = ev("() => [...document.querySelectorAll('#packview [data-jpage]')].map(r => r.textContent)")
    ok("Backpack, in the card: the host and crew read their journal (Tom, 2026-12-11)", len(jp) == 1 and "Vote Lee tonight." in jp[0] and "page 1" in jp[0], jp)
    pv = ev("() => [...document.querySelectorAll('#packview [data-hold]')].map(r => r.textContent)")
    ok("Backpack, in the card: the fire pit and the fern are listed (%s)" % pv, any("ire pit" in q for q in pv) and any("ern" in q for q in pv) and ev("() => !document.querySelector('#tab-cast').hidden"), pv)
    pg.screenshot(path="/home/claude/shots/pack_1_view.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
