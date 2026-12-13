"""Items tribes start with: one setting in Rules (Tom, 2026-12-04)."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    d0 = ev("() => [...document.querySelectorAll('#startsum [data-have]')].map(b => b.getAttribute('data-have'))")
    ok("Rules has one line: Tribes start with, and a new season has a pot, a machete, a flint and (2026-12-13) the shelter plans on it (Tom, 2026-12-11)", d0 == ["pot", "machete", "flint", "plans"], d0)
    ev("() => { const b = document.querySelector('#startpick'); b.scrollIntoView({ block: 'center' }); b.click(); }"); pg.wait_for_timeout(300)
    u = ev("() => [...document.querySelectorAll('[data-start]')].map(b => b.getAttribute('data-start')).join()"); ok("Add opens on the short Usual list (Tom, 2026-12-06)", u == "machete,pot,flint,rice", u)
    tabs = ev("() => [...document.querySelectorAll('#startcats button')].map(b => b.textContent)"); ok("the order: Usual, Gear, Comfort ... food, materials and buildable things last, then All (%s)" % tabs, tabs[:3] == ['Usual', 'Gear', 'Comfort'] and tabs[-4:] == ['Food', 'Materials', 'Buildable', 'All'])
    ev("() => [...document.querySelectorAll('#startcats button')].find(b => b.textContent === 'All').click()"); pg.wait_for_timeout(250)
    n = ev("() => document.querySelectorAll('[data-start]').length"); ids = ev("() => [...document.querySelectorAll('[data-start]')].map(b => b.getAttribute('data-start'))"); ok("All is the whole catalogue as tiles to tap, each thing once", n >= 25 and len(set(ids)) == n, n)
    ev("() => [...document.querySelectorAll('#startcats button')].find(b => b.textContent === 'Gear').click()"); pg.wait_for_timeout(250); g = ev("() => [...document.querySelectorAll('[data-start]')].map(b => b.textContent)")
    ok("the filter: Gear shows only gear (%d)" % len(g), 3 <= len(g) < n and "Machete" in g and not any(x in g for x in ["Tarp", "Coconut"]), g)
    ev("() => [...document.querySelectorAll('#startcats button')].find(b => b.textContent === 'All').click()"); pg.wait_for_timeout(250)
    ok("kinds and things look different: the kinds are tabs, and each kind's things sit under its own heading", ev("() => document.querySelectorAll('#startbox .kindtabs button').length") >= 4 and ev("() => document.querySelectorAll('#startgrid .kindhead').length") == ev("() => document.querySelectorAll('#startbox .kindtabs button').length") - 2)
    for it in ["tarp"]:
        ev("(it) => { const i = document.querySelector('[data-start=' + it + ']'); i.scrollIntoView({ block: 'center' }); i.click(); }", it); pg.wait_for_timeout(200)
    ev("() => document.querySelector('#startsum').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "start_1_pick.png")
    have = ev("() => [...document.querySelectorAll('#startsum [data-have]')].map(b => b.getAttribute('data-have'))"); ok("what was picked shows as chips", have == ["pot", "machete", "flint", "plans", "tarp"], have)
    ok("in the catalogue the picked ones are lit", ev("() => [...document.querySelectorAll('[data-start].on')].map(b => b.getAttribute('data-start')).sort().join()") == "flint,machete,plans,pot,tarp")
    ev("() => document.querySelector('#startsum [data-have=flint]').click()"); pg.wait_for_timeout(250); ok("tap a picked chip to take it off", ev("() => [...document.querySelectorAll('#startsum [data-have]')].map(b => b.getAttribute('data-have')).join()") == "pot,machete,plans,tarp")
    ev("() => document.querySelector('#startpick').click()"); pg.wait_for_timeout(200)
    ok("Done folds the list away", ev("() => document.querySelectorAll('[data-start]').length") == 0)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    g = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'crate')"); tribes = ev("() => CREWVIEW.crew.season.tribes.filter((t, i) => CREWVIEW.crew.season.cast.some(c => c.tribe === i)).length")
    ok("Begin: one crate at every camp, one of each inside (Tom, 2026-12-04: the gear comes in a crate)", len(g) == tribes and all(sorted(q[0] for q in c["slots"]) == ["machete", "plans", "pot", "tarp"] and all(q[1] == 1 for q in c["slots"]) for c in g), [len(g), tribes])
    ok("nothing lies loose but each camp's flint rock", not ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock').length"))
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("(q) => { const v = CREWVIEW.view, w = CREWVIEW.wpx('world', q.x, q.y), r = document.querySelector('#map').getBoundingClientRect(); v.s = 2.2; v.x = r.width / 2 - w[0] * 2.2; v.y = r.height * 0.4 - w[1] * 2.2; }", g[0]); pg.wait_for_timeout(700); pg.screenshot(path=SH + "start_2_camp.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
