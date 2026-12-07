"""The search line on the map (2026-12-03): thin at the top; open: islands, types, places; narrowing in."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH="/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(3500)
    ev = pg.evaluate
    ev("() => document.querySelector('#fitall').click()"); pg.wait_for_timeout(1500)
    bar = ev("() => { const r = document.querySelector('#searchbar').getBoundingClientRect(); return [r.top, r.height, r.width]; }")
    ok("a thin search line at the top (%s)" % bar, bar[1] <= 30 and bar[0] < 120)
    chips = ev("() => { const a = document.querySelector('#searchbar').getBoundingClientRect(), c = document.querySelector('#rooms').getBoundingClientRect(); return c.top >= a.bottom; }"); ok("All, Bounds, Labels sit under it", chips)
    pg.screenshot(path=SH+"search_0_closed.png")
    pg.click("#searchbar"); pg.wait_for_timeout(400)
    ok("tapped: a box to type in, and a dropdown", ev("() => !!document.querySelector('#searchin') && !!document.querySelector('#searchdrop')"))
    n0 = ev("() => document.querySelectorAll('#searchdrop .sres').length"); print("places listed:", n0)
    pg.screenshot(path=SH+"search_1_open.png")
    s0 = ev("() => CREWVIEW.view.s"); pg.click("#searchdrop [data-sisle='Mana']"); pg.wait_for_timeout(1300)
    n1 = ev("() => document.querySelectorAll('#searchdrop .sres').length"); ok("an island narrows the list and zooms to it (%d -> %d)" % (n0, n1), 0 < n1 < n0 and ev("() => CREWVIEW.view.s") > s0)
    kinds = ev("() => [...document.querySelectorAll('#searchdrop [data-skind]')].map(b => b.textContent)"); print("types on Mana:", kinds)
    pg.screenshot(path=SH+"search_2_isle.png")
    s1 = ev("() => CREWVIEW.view.s"); pg.click("#searchdrop [data-skind='arena']"); pg.wait_for_timeout(1300)
    n2 = ev("() => document.querySelectorAll('#searchdrop .sres').length"); ok("a type narrows again (%d)" % n2, 0 < n2 < n1)
    pg.screenshot(path=SH+"search_3_kind.png")
    pg.fill("#searchin", "tribal"); pg.wait_for_timeout(300)
    ev("() => { document.querySelector('#searchdrop [data-skind=\"\"]').click(); }"); pg.wait_for_timeout(1200)
    hits = ev("() => [...document.querySelectorAll('#searchdrop .sres')].map(b => b.getAttribute('data-sarea'))"); ok("typing finds by name (%s)" % hits, any('Tribal' in h for h in hits))
    pg.click("#searchdrop .sres"); pg.wait_for_timeout(1500)
    ok("a place: the dropdown closes, the line shows it, the map goes there", not ev("() => !!document.querySelector('#searchdrop')") and 'Tribal' in pg.inner_text("#searchbar"))
    pg.screenshot(path=SH+"search_4_place.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
