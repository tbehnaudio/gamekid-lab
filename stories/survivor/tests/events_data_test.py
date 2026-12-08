"""Events are data (Tom, 2026-12-08: "the structure of the game is coded with data"). The host's Events tab is drawn from
events.js: the list, each event's stages, each stage's standard controls. Every name the data uses is a function on the page."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    ok("every name events.js uses exists on the page", ev("() => CREWVIEW.eventsMissing()") == [], ev("() => CREWVIEW.eventsMissing()"))
    data = ev("() => SURVIVOR_EVENTS.EVENTS.map(e => ({ id: e.id, name: e.name, icon: e.icon, stages: e.stages.map(s => [s.id, s.name]) }))")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    lst = ev("() => [...document.querySelectorAll('#tab-live [data-ev]')].map(b => [b.getAttribute('data-ev'), b.querySelector('.evn').textContent, b.querySelector('.evi').textContent])")
    ok("the list is the data's: ids, names and icons, in order", lst == [[e["id"], e["name"], e["icon"]] for e in data], lst)
    for e in data:
        click("#tab-live [data-ev=%s]" % e["id"])
        st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.getAttribute('data-stage'), b.textContent.replace(/^[0-9\\u2713]+/, '')])")
        ok("%s: its stages are the data's" % e["name"], st == e["stages"], st)
    # a stage drawn from standard controls only: the order on the page is the order in the data
    click("#tab-live [data-ev=exile]")
    order = ev("() => { const c = document.querySelectorAll('#tab-live .evcols > .c3')[2]; return [...c.querySelectorAll('.field > span:first-child')].map(s => s.textContent); }")
    ok("Exile, Send: Who, Where, How, top to bottom as written", order == ["Who", "Where", "How"], order)
    ok("its button is off until someone is picked (needs)", ev("() => document.querySelector('#exsend').disabled"))
    # the data can be changed and the page follows: a made-up stage with one line and one button
    ev("""() => { const e = SURVIVOR_EVENTS.EVENTS.find(q => q.id === 'merge'); e.stages[0].controls = [{ c: 'line', text: 'Made up for the test.', hint: true }, { c: 'how' }, { c: 'button', label: 'Made up', id: 'madeup', do: 'mergeCut' }]; }""")
    click("#tab-live [data-ev=swap]"); click("#tab-live [data-ev=merge]")
    ok("change the data, the stage follows: a line, How and a button", "Made up for the test." in pg.inner_text("#tab-live") and ev("() => !!document.querySelector('#evhow') && document.querySelector('#madeup').textContent") == "Made up")
    ev("() => { SURVIVOR_EVENTS.EVENTS.find(q => q.id === 'merge').stages[0].controls.push({ c: 'button', label: 'x', id: 'x', do: 'noSuchAction' }); }")
    ok("a name that does not exist is caught", ev("() => CREWVIEW.eventsMissing()") == ["merge.do noSuchAction"], ev("() => CREWVIEW.eventsMissing()"))
    ok("no page errors", not errs, errs[:2]); b.close()
print("\n%d FAILED: %s" % (len(fails), fails) if fails else "\nALL PASS")
