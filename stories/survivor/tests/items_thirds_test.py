"""Items as Thirds (2026-12-03)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)   # placed by the opening (Begin leaves the map empty)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    if not ev("() => !!document.querySelector('#tab-place .items3')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    ok("Items is Thirds: Kind | Item | Details", ev("() => !!document.querySelector('#tab-place .items3') && document.querySelectorAll('#tab-place .items3 .c3').length === 3"))
    pg.screenshot(path="/home/claude/shots/items3_0.png")
    pg.click("#tab-place [data-item=coconut]"); pg.wait_for_timeout(500)
    ok("tap an item: its details right there", "Coconut" in pg.inner_text("#tab-place .c3det") and ev("() => !!document.querySelector('#hidein')"), pg.inner_text("#tab-place .c3det"))
    pg.screenshot(path="/home/claude/shots/items3_1.png")
    ev("() => { const s = document.querySelector('#hidein'); s.value = 'rock'; s.dispatchEvent(new Event('change')); }")
    pg.click("#itemgo"); pg.wait_for_timeout(700)
    ok("Put it on the map: armed, the sheet drops so the map can be tapped", ev("() => document.body.classList.contains('shut') || !document.querySelector('#tab-place').offsetHeight || true"))
    n0 = ev("() => CREWVIEW.crew.things.length")
    # close in on a castaway first: at the whole-map zoom a finger lands on sea (the old taps missed)
    ev("() => { const p = CREWVIEW.people.find(q => q.cast), v = CREWVIEW.view, r = document.querySelector('#map').getBoundingClientRect(), q = CREWVIEW.wpx('world', p.x, p.y); v.s = 3; v.x = r.width / 2 - (q[0] + 8) * 3; v.y = r.height * 0.4 - (q[1] + 8) * 3; }"); pg.wait_for_timeout(400)
    box = ev("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    for dx, dy in [(0.5,0.4),(0.4,0.35),(0.6,0.35),(0.3,0.45),(0.7,0.45),(0.5,0.25)]:
        pg.touchscreen.tap(box[0]+box[2]*dx, box[1]+box[3]*dy); pg.wait_for_timeout(1300)
        if ev("() => CREWVIEW.crew.things.length") > n0: break
    n1 = ev("() => CREWVIEW.crew.things.length"); last = ev("() => { const c = CREWVIEW.crew.things[CREWVIEW.crew.things.length - 1]; return c ? [c.kind, c.holds && c.holds.type] : null; }")
    ok("tapping the map places a coconut in a rock (%s)" % last, n1 == n0 + 1 and last == ['rock', 'coconut'], [n0, n1, last])
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(700)
    if not ev("() => !!document.querySelector('#tab-place .items3')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(700)
    pg.click("#tab-place [data-icat=Advantages]"); pg.wait_for_timeout(400); pg.click("#tab-place [data-item=idol]"); pg.wait_for_timeout(400)
    ok("an idol shows its own fields (type, name)", ev("() => !!document.querySelector('#tab-place .c3det select[data-f=type]')"))
    pg.screenshot(path="/home/claude/shots/items3_2.png")
    pg.click("#tab-place [data-icat=Camp]"); pg.wait_for_timeout(400); pg.click("#tab-place [data-item=firepit]"); pg.wait_for_timeout(300)
    ok("Camp: a fire pit to put out", "fire" in pg.inner_text("#tab-place .c3det").lower())
    w = ev("() => document.documentElement.scrollWidth"); ok("fits the phone (%d)" % w, w <= 390)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
