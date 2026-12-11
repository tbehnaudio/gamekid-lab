"""THE CATALOGUE (Tom, 2026-12-08: one framework, not one-offs per item; and a balance page). catalog.js is the one place every
thing and every number of the economy is defined. This holds that the game and the host's page use exactly what it says, that
every thing has its picture and its name agrees with it, and that the balance page shows it all, sorted and filtered."""
import subprocess, os
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/catalog/"; os.makedirs(SH, exist_ok=True)
r = subprocess.run(["node", "tools/check_survivor_catalog.js"], cwd="/home/claude/gamekid-lab", capture_output=True, text=True)
ok("the node check passes (%s)" % r.stdout.strip().splitlines()[-1], r.returncode == 0, r.stdout[-400:])
SAME = """(a, b) => { const n = (v, k) => Array.isArray(v) ? (k === 'NOT_HELD' ? v.slice().sort() : v.map(x => n(x))) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, q) => (o[q] = n(v[q], q), o), {}) : v; return JSON.stringify(n(a)) === JSON.stringify(n(b)); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"]); cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append("game: " + str(e)[:200]))
    pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(3500)
    diff = pg.evaluate("""() => { const same = %s; const C = window.SURVIVOR_CATALOG, V = C.VIEWS, T = G.SURVIVOR_TABLES();
        const want = { WORD: V.WORD(), PILE: V.PILE(), SMART_WORD: V.SMART_WORD(), BLADE: V.BLADE(), BOXES: C.BOXES, NEEDS_BOX: V.NEEDS_BOX(), FOUND: V.FOUND(), BUILDS: C.BUILDS, CRAFTS: C.CRAFTS, FOOD: V.FOOD(), BELLY: C.TUNE.belly, THIRST: C.TUNE.thirst, FIRE: V.FIRE(), NIGHT: C.TUNE.night, FISH: C.TUNE.fishing, REACH: C.TUNE.reach.place, MAGNET: C.TUNE.reach.magnet, FLINT: C.TUNE.reach.flint, KIND: V.KIND(), WORLD: Object.assign(V.WORLD(), { well: C.TUNE.well }), RIDE: C.TUNE.boats.ride, PALM: V.PALM(), BAMBOO: V.BAMBOO(), FROND: V.FROND(), LEAF: V.LEAF(), GRUB: V.GRUB(), NOT_HELD: V.NOT_HELD(), TRAIL: V.TRAIL(), HANDS_ONLY: V.HANDS_ONLY(), OWNED: V.OWNED(), PACK: C.TUNE.pack, SPAWN: V.SPAWN() };
        return [Object.keys(T).length, Object.keys(T).filter(k => !(k in want) || !same(T[k], want[k]))]; }""" % SAME)
    ok("the game's %d tables are the catalogue's, value for value" % diff[0], diff[0] >= 24 and not diff[1], diff[1])
    ok("the game has the same catalogue the page loaded (one copy)", pg.evaluate("() => G.SURVIVOR_CATALOG === window.SURVIVOR_CATALOG"))
    art = pg.evaluate("() => { const T = SURVIVOR_CATALOG.THINGS; return Object.keys(T).map(id => [id, !!G.items[id], G.items[id] ? G.items[id].name : null, T[id].artName || T[id].word]); }")
    ok("every thing in the catalogue has a picture", all(q[1] for q in art), [q[0] for q in art if not q[1]])
    ok("and the picture's name is the catalogue's word (or its artName)", all(q[2] == q[3] for q in art if q[1]), [q for q in art if q[1] and q[2] != q[3]])
    hp = cx.new_page(); hp.on("pageerror", lambda e: errs.append("host: " + str(e)[:200])); hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(3500)
    ok("the host's item list is the catalogue's, category by category", hp.evaluate("() => JSON.stringify(CREWVIEW.tables().CATS) === JSON.stringify(SURVIVOR_CATALOG.VIEWS.CATS()) && CREWVIEW.tables().SLEEP === SURVIVOR_CATALOG.TUNE.sleep"))
    # ---- the balance page
    bp = cx.new_page(); bp.on("pageerror", lambda e: errs.append("balance: " + str(e)[:200])); bp.goto("http://localhost:8811/survivor_balance.html"); bp.wait_for_timeout(1200)
    n = bp.evaluate("() => [BALANCE.rows().length, Object.keys(SURVIVOR_CATALOG.THINGS).length]")
    ok("Things: one row a thing (%s)" % n, n[0] == n[1] and n[0] >= 40)
    views = bp.evaluate("() => [...document.querySelectorAll('#views button')].map(b => b.textContent)")
    ok("seven views: Things, Builds, The island, Dials, Computer players, Play styles, Events", views == ["Things", "Builds", "The island", "Dials", "Computer players", "Play styles", "Events"], views)
    bp.click("#cats [data-cat='Food']"); bp.wait_for_timeout(200)
    ok("a filter: Food shows only food", bp.evaluate("() => BALANCE.rows().every(id => SURVIVOR_CATALOG.THINGS[id].cat === 'Food') && BALANCE.rows().length === 10"), bp.evaluate("() => BALANCE.rows()"))
    bp.click("#tbl th[data-col=cooked]"); bp.wait_for_timeout(200); top = bp.evaluate("() => BALANCE.rows()[0]")
    ok("sorted by what it is worth cooked: chicken first (highest first)", top == "chicken", top)
    bp.click("#tbl th[data-col=cooked]"); bp.wait_for_timeout(200); ok("tap again: the other way", bp.evaluate("() => BALANCE.rows()[0]") != "chicken")
    bp.click("#views [data-view=builds]"); bp.wait_for_timeout(200)
    rows = bp.evaluate("() => [...document.querySelectorAll('#tbl tr[data-id]')].map(r => [...r.children].map(c => c.textContent))")
    ok("Builds: every build and craft, with cost, points and days (%d rows)" % len(rows), len(rows) == bp.evaluate("() => Object.keys(SURVIVOR_CATALOG.BUILDS).length + Object.keys(SURVIVOR_CATALOG.CRAFTS).length") and any("40 bamboo" in r[2] for r in rows), rows[:2])
    bp.click("#views [data-view=island]"); bp.wait_for_timeout(200)
    isl = bp.evaluate("() => [...document.querySelectorAll('#tbl tr[data-id]')].map(r => [...r.children].map(c => c.textContent))")
    ok("The island: palms give 48 coconuts on day one, bamboo 60 canes and 20 a day (the numbers of 2026-12-08)", any(r[1] == "Coconut" and r[7].strip().endswith("48") for r in isl) and any(r[1] == "Bamboo" and r[7].strip().endswith("60") and r[8].strip().endswith("20") for r in isl), isl)
    ok("six charts", bp.evaluate("() => document.querySelectorAll('#charts .chart svg').length") == 6)
    bp.click("#views [data-view=things]"); bp.wait_for_timeout(6000)
    pics = bp.evaluate("() => document.querySelectorAll('#tbl img.ic').length")
    ok("the things have their pictures, from the game itself (%d)" % pics, pics >= 38)
    bp.screenshot(path=SH + "1_things.png", full_page=True)
    bp.click("#views [data-view=builds]"); bp.wait_for_timeout(300); bp.screenshot(path=SH + "2_builds.png")
    # the rest of the framework (2026-12-08): every dial is in the catalogue with a line of plain words, and the page shows them all
    bp.click("#views [data-view=dials]"); bp.wait_for_timeout(200)
    nd = bp.evaluate("() => [BALANCE.rows().length, Object.keys(SURVIVOR_CATALOG.LABELS).filter(q => !/^bots\\./.test(q)).length, Object.keys(SURVIVOR_CATALOG.BOXES).length]")
    ok("Dials: one row for every dial of TUNE, the containers, and the island's two", nd[0] == nd[1] + nd[2] + 2, nd)
    bp.click("#views [data-view=bots]"); bp.wait_for_timeout(200); ok("Computer players: their body, brain and hours", "Chance a throw catches a fish" in bp.inner_text("#tbl") and "Grinder" in bp.inner_text("#tbl"))
    bp.click("#views [data-view=styles]"); bp.wait_for_timeout(200); ok("Play styles: the six, a column a dial", bp.evaluate("() => BALANCE.rows().length") == 6 and "Tribe-minded" in bp.inner_text("#tbl"))
    bp.click("#views [data-view=events]"); bp.wait_for_timeout(200); ok("Events: the eight (the Journey, 2026-12-11), with their stages", bp.evaluate("() => BALANCE.rows().length") == 8 and "Send to Exile" in bp.inner_text("#tbl"))
    bp.click("#views [data-view=island]"); bp.wait_for_timeout(200); ok("The island: the firewood tree is there, with what it gives", "Firewood tree" in bp.inner_text("#tbl") and "Waits from bare: 4, 2 days" in bp.inner_text("#tbl"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
