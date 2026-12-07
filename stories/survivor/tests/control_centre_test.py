from playwright.sync_api import sync_playwright
import sys
out="/home/claude/shots/cc_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(4000)
    ok = lambda name, v: print(("PASS " if v else "FAIL ") + name)
    vis = lambda sel: pg.evaluate("(s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return !e.hidden && r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0; }", sel)
    pg.wait_for_timeout(1200)
    ok("phone opens on the host side", pg.evaluate("() => document.querySelector('main').getAttribute('data-show') === 'crew'"))
    ok("first open, no season: the map, menu closed", not pg.evaluate("() => document.body.classList.contains('menu')") and vis('#map'))
    tabs = lambda: pg.evaluate("() => [...document.querySelectorAll('#tabs button')].filter(b => !b.hidden).map(b => b.textContent.trim())")
    print("   dock tabs:", tabs()); pg.screenshot(path=out+"1_menu.png")
    pg.evaluate("() => { if (document.body.classList.contains('shut')) document.querySelector('#tools [data-tool=run]').click(); }"); pg.wait_for_timeout(500)
    ok("Live, before a season: a big way to BEGIN", "BEGIN" in pg.inner_text("#tab-live")); pg.screenshot(path=out+"2_dock_nostart.png")
    pg.click("#tab-live button"); pg.wait_for_timeout(600); ok("that button opens the menu on Season", pg.evaluate("() => document.body.classList.contains('menu') && !!document.querySelector('#begin')"))
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.evaluate("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); }"); pg.wait_for_timeout(300); pg.evaluate("() => document.querySelector('#begin').scrollIntoView()"); pg.click("#begin"); pg.wait_for_timeout(4500)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ok("after BEGIN: the map, menu closed", not pg.evaluate("() => document.body.classList.contains('menu')")); print("   dock tabs:", tabs())
    pg.screenshot(path=out+"3_live.png")
    # items
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(700); pg.screenshot(path=out+"4_items.png")
    n = pg.evaluate("() => document.querySelectorAll('#tab-place .items3 [data-item]').length"); ok("catalogue has pictures (%d)" % n, n >= 7)
    heads = pg.evaluate("() => [...document.querySelectorAll('#tab-place [data-icat]')].map(h => h.getAttribute('data-icat'))"); ok("categories: Food ... Hiding places, Camp", 'Food' in heads and 'Gear' in heads and 'Advantages' in heads and 'Hiding places' in heads)
    pg.evaluate("() => document.querySelector('#tab-place').scrollTo(0, 0)"); pg.evaluate("() => { document.body.dataset.h = document.querySelector('#panel').style.height; }")
    before = pg.evaluate("() => CREWVIEW.crew.things.length")
    pg.evaluate("() => document.querySelector('#tab-place [data-item=chicken]').click()"); pg.wait_for_timeout(400); pg.evaluate("() => document.querySelector('#itemgo').click()"); pg.wait_for_timeout(700)
    ok("tap a picture: armed", vis("#armed")); h = pg.evaluate("() => document.querySelector('#panel').offsetHeight"); ok("the sheet got out of the way (%d px)" % h, h < 140)
    pg.screenshot(path=out+"5_armed.png")
    # find a clear spot: zoom to a person, tap near
    spot = pg.evaluate("() => { const v = CREWVIEW; return v.clearSpot ? v.clearSpot() : null; }")
    box = pg.evaluate("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    placed = False
    for dx, dy in [(0.5,0.4),(0.5,0.4),(0.4,0.35),(0.6,0.35),(0.3,0.45),(0.7,0.45),(0.5,0.25),(0.45,0.5)]:
        pg.touchscreen.tap(box[0]+box[2]*dx, box[1]+box[3]*dy); pg.wait_for_timeout(1300)
        if pg.evaluate("() => CREWVIEW.crew.things.length") > before: placed = True; break
    ok("tap the map: the idol is placed", placed); print("   toast:", pg.inner_text("#toast")[:90]); pg.screenshot(path=out+"6_placed.png"); ok("placing disarms", not vis("#armed"))
    # players
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700); pg.screenshot(path=out+"7_players.png")
    rows = pg.evaluate("() => document.querySelectorAll('#tab-cast .item').length"); ok("player list (%d rows)" % rows, rows >= 18)
    name = pg.evaluate("() => { const r = document.querySelectorAll('#tab-cast .item')[4]; r.click(); return r.querySelector('.t').textContent; }"); pg.wait_for_timeout(2500)
    f = pg.evaluate("() => CREWVIEW.follow ? CREWVIEW.follow() : 'n/a'"); print("   tapped:", name, "| following:", f)
    chip = pg.evaluate("() => [...document.querySelectorAll('#following')].map(b => b.textContent)"); ok("a Following chip is on the map", len(chip) == 1); print("   ", chip)
    pg.screenshot(path=out+"8_following.png")
    pg.touchscreen.tap(box[0]+box[2]*0.5, box[1]+box[3]*0.3); pg.wait_for_timeout(600)
    chip = pg.evaluate("() => [...document.querySelectorAll('#following')].map(b => b.textContent)"); ok("tapping the map lets go", len(chip) == 0)
    # areas toggle, menu after begun
    pg.click("#bounds"); pg.wait_for_timeout(500); ok("Bounds switch is on", pg.evaluate("() => document.querySelector('#bounds').classList.contains('on')"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600); ok("Menu opens during a season", pg.evaluate("() => document.body.classList.contains('menu')")); print("   menu tabs:", tabs()); pg.screenshot(path=out+"9_menu_live.png")
    pg.click("#gear"); pg.wait_for_timeout(500)
    print("errors:", errs); b.close()
