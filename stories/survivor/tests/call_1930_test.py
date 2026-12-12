"""The 19:29 call (Tom, 2026-12-07): the flint rock within 50 tiles; Clear board is one button and OK; the map's chips row holds Roam,
Reframe and Out in plain words; a shorter search bar; the tribe's head is a colour stripe and one row whose name always fits; release
is in Events (Send home on the opening and the challenge too, and Send them home later); Efficiency, three levels."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/call_1930_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; G = "document.querySelector('#game').contentWindow.G"
    # THE FLINT ROCK: within 50 tiles of the camp's beach, inside its bounds, and some past the old 36
    d = ev("""() => { const G = %s, out = []; G.ISLAND_SET.bounds.filter(b => b.kind === 'camp').forEach(b => { const land = G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach(q.name)).find(p => p && G.survivorCampOf(p.x, p.y) === b.name); if (!land) return;
      for (let n = 0; n < 40; n++) { const at = G.survivorFlintSpot(b.name, n); if (at) out.push([Math.max(Math.abs(at.x - land.x), Math.abs(at.y - land.y)), G.survivorCampOf(at.x, at.y) === b.name]); } }); return out; }""" % G)
    ok("the flint rock lies 90 to 110 tiles from its camp's beach, in its camp (2026-12-10 band; it was 50 to 60) (%d spots tried)" % len(d), d and all(90 <= q[0] <= 110 and q[1] for q in d), d[:6])
    ok("and it can lie past the old 36 (farthest %d)" % max(q[0] for q in d), max(q[0] for q in d) > 36)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    # CLEAR BOARD: halves, no password
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => CREWVIEW.crew.things.push({ id: 'tx', map: 'world', x: 1, y: 1, kind: 'bush', holds: null })"); ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(400)
    k = ev("() => [...document.querySelector('.setfoot .pwrow').children].map(c => [c.id, Math.round(c.getBoundingClientRect().width)])")
    ok("the bottom row: End the season and Clear board, in halves, no password box", [q[0] for q in k] == ["endseason", "demo", "resetall"] and abs(k[0][1] - k[2][1]) <= 1 and not ev("() => !!document.querySelector('#hostpw')"), k)
    ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(300); pg.screenshot(path=SH + "1_ok.png")
    ok("one tap: the button turns to OK? and nothing is cleared yet", ev("() => document.querySelector('#resetall').textContent") == "OK?" and ev("() => CREWVIEW.crew.things.some(c => c.id === 'tx')"))
    ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(500)
    ok("OK clears it", not ev("() => CREWVIEW.crew.things.some(c => c.id === 'tx')"))
    # THE MAP'S TOP: Roam on the chips' row, words, chip size; a shorter search bar
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if not ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('#roam').click()"); pg.wait_for_timeout(500); pg.mouse.click(195, 420); pg.wait_for_timeout(1500)
    row = ev("() => [...document.querySelectorAll('#rooms button')].map(b => [b.id, b.textContent.trim(), Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().top)])")
    ok("All, Bounds, Labels, (Swim, 2026-12-12), then Roam, Reframe, Out on one row (%s)" % [q[1] for q in row], [q[0] for q in row if q[0] != "swimgo"][:4] == ["fitall", "bounds", "labels", "roam"] and len(set(q[3] for q in row)) == 1, row)
    ok("in plain words, no pictures, the same height as the chips", all(q[1] in ("All", "Bounds", "Labels", "Swim", "Roam", "Reframe", "Out") for q in row) and len(set(q[2] for q in row)) == 1, row)
    ok("the old column of buttons on the right is empty", ev("() => document.querySelector('#roambox').children.length") == 0)
    sw = ev("() => Math.round(document.querySelector('#search').getBoundingClientRect().width)")
    ok("the search bar is shorter (%d of 390), and keeps its glass" % sw, sw <= 250 and "\U0001F50D" in ev("() => document.querySelector('#search').textContent"))
    pg.screenshot(path=SH + "2_map_top.png")
    ev("() => { const b = document.querySelector('#roam'); if (b && b.classList.contains('on')) b.click(); }")
    # THE TRIBE'S HEAD
    ev("() => { CREWVIEW.crew.season.tribes[2].name = 'THE MIGHTY BLUE LAGOON WARRIORS'; }")
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(1000)
    h = ev("""() => [...document.querySelectorAll('#tab-cast .tcol')].map(c => { const n = c.querySelector('.tnm'), h2 = c.querySelector('h2'), r = h2.getBoundingClientRect(); return { stripe: getComputedStyle(c).borderTopWidth, dot: !!h2.querySelector('.dot, .tdot'), fits: n.scrollWidth <= n.clientWidth + 1, one: n.getBoundingClientRect().height < 26, rowH: Math.round(r.height), font: getComputedStyle(n).fontSize, strip: !!c.querySelector('.tstrip') }; })""")
    ok("each column wears a stripe of its tribe's colour on top, and the dot is gone", all(q["stripe"] == "4px" and not q["dot"] for q in h), h)
    ok("the name is on one line and always fits, a long one in smaller letters (%s)" % [q["font"] for q in h], all(q["fits"] and q["one"] for q in h) and float(h[2]["font"][:-2]) < float(h[0]["font"][:-2]), h)
    ok("no place row under the head", not any(q["strip"] for q in h))
    pg.screenshot(path=SH + "3_tribes_head.png")
    # EVENTS: the opening and the challenge have Send home; Let them roam, then Send them home later
    stages = ev("() => { const out = {}; ['opening', 'challenge', 'tribal'].forEach(k => { out[k] = null; }); return out; }")
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(600)
    for kind in ["opening", "challenge"]:
        ev("(k) => { const b = [...document.querySelectorAll('.evb')].find(x => x.textContent.toLowerCase().includes(k === 'opening' ? 'opening' : 'challenge')); if (b) b.click(); }", kind); pg.wait_for_timeout(400)
        st = ev("() => [...document.querySelectorAll('[data-stage]')].map(b => b.getAttribute('data-stage'))")
        ok("%s: Send home is its last stage (%s)" % (kind, st), st and st[-1] == "home", st)
    ev("() => { const b = [...document.querySelectorAll('.evb')].find(x => x.textContent.toLowerCase().includes('opening')); b.click(); }"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('#evopening').click()"); pg.wait_for_timeout(500)
    for i in range(120):
        if ev("() => CREWVIEW.trips().some(t => t.phase === 'there')"): break
        pg.wait_for_timeout(500)
    ev("() => { const b = document.querySelector('[data-stage=home]'); if (b && !b.disabled) b.click(); }"); pg.wait_for_timeout(500)
    ok("the boats in: the opening's Send home offers Let them roam and Send them home", ev("() => !!document.querySelector('#evroam') && !!document.querySelector('#release')"))
    pg.screenshot(path=SH + "4_send_home.png")
    ev("() => document.querySelector('#evroam').click()"); pg.wait_for_timeout(800)
    ok("let roam: nobody is held, and Send them home is still there for later", not ev("() => CREWVIEW.trips().some(t => t.opening)") and ev("() => !!document.querySelector('#evback')"))
    ev("() => document.querySelector('#evback').click()"); pg.wait_for_timeout(800)
    ok("Send them home: they set off for camp", ev("() => CREWVIEW.trips().some(t => t.home)"), ev("() => CREWVIEW.trips()"))
    # EFFICIENCY: three levels on the card, no 0
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Players' && b.offsetWidth).click()"); pg.wait_for_timeout(500)
    n = ev("() => CREWVIEW.crew.season.cast[0].name"); ev("(n) => document.querySelector('.prow[data-player=\"' + n + '\"] .ptop').click()", n); pg.wait_for_timeout(500)
    e = ev("() => { const r = document.querySelector('[data-dial=efficient]'); return r ? [r.textContent.trim(), r.querySelectorAll('button').length, r.querySelectorAll('button.on').length] : null; }")
    ok("the card has Efficiency, three pips and no 0 (%s)" % e, e and e[0].startswith("Efficiency") and e[1] == 3, e)
    ev("() => { const r = document.querySelector('[data-dial=efficient]'); r.querySelectorAll('button')[0].click(); }"); pg.wait_for_timeout(300)
    ok("a pip sets it", ev("(n) => CREWVIEW.crew.season.cast.find(c => c.name === n).dials.efficient", n) == 1)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
