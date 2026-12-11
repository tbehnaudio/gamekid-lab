"""Columns that scroll on their own (2026-12-03)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SCROLLS = """(sel) => [...document.querySelectorAll(sel)].map(c => [c.scrollHeight > c.clientHeight + 2, c.clientHeight])"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    def tool(t, sel):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(900)
        if not ev("(s) => !!document.querySelector(s) && document.querySelector(s).offsetHeight > 0", sel): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(900)
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(900)
    ev("() => { const b = document.querySelector('#tab-cast [data-isle=Mana]'); if (!b.classList.contains('open')) b.click(); }"); pg.wait_for_timeout(1200)
    ok("Move: the tab itself does not scroll", ev("() => { const t = document.querySelector('#tab-cast'); return t.scrollHeight <= t.clientHeight + 1; }"))
    sc = ev(SCROLLS, "#tab-cast .c3 > .cbody"); ok("Move: the long To where column scrolls by itself", sc[1][0], sc)
    ev("() => { document.querySelectorAll('#tab-cast .c3 > .cbody')[1].scrollTop = 200; }"); pg.wait_for_timeout(200)
    t = ev("() => [...document.querySelectorAll('#tab-cast .c3 > .cbody')].map(c => c.scrollTop)")
    ok("Move: scrolling To where leaves Who where it is (%s)" % t, t[1] > 0 and t[0] == 0)
    ok("Move: the column head is outside what scrolls", ev("() => { const c = document.querySelectorAll('#tab-cast .c3')[1], h = c.querySelector('.chead'), b = c.querySelector('.cbody'); return !b.contains(h) && Math.abs(h.getBoundingClientRect().top - c.getBoundingClientRect().top) < 3; }"))
    ev("() => { const r = [...document.querySelectorAll('#tab-cast .placeb')].find(e => e.getBoundingClientRect().top > 500); if (r) r.click(); }"); pg.wait_for_timeout(900)
    ok("Move: tapping a place keeps the column where it was", ev("() => document.querySelectorAll('#tab-cast .c3 > .cbody')[1].scrollTop") > 100)
    ok("Move: the Send bar sits at the foot", ev("() => { const g = document.querySelector('#tab-cast .cfoot'), t = document.querySelector('#tab-cast'); return !!g && Math.abs(g.getBoundingClientRect().bottom - t.getBoundingClientRect().bottom) < 10; }"))
    pg.screenshot(path="/home/claude/shots/col_areas.png")
    tool("items", "#tab-place .items3")
    ok("Items: the tab itself does not scroll", ev("() => { const t = document.querySelector('#tab-place'); return t.scrollHeight <= t.clientHeight + 1; }"))
    ok("Items: In play is a kind (was Placed: 2026-12-11)", ev("() => !!document.querySelector('#tab-place [data-icat=\"In play\"]')"))
    pg.click("#tab-place [data-item=coconut]"); pg.wait_for_timeout(400)
    ev("() => { document.querySelectorAll('#tab-place .c3 > .cbody')[0].scrollTop = 60; }"); pg.wait_for_timeout(200)
    pg.click("#tab-place [data-icat=Advantages]"); pg.wait_for_timeout(500); pg.click("#tab-place [data-item=idol]"); pg.wait_for_timeout(500)
    kb = ev("() => { const b = document.querySelectorAll('#tab-place .c3 > .cbody')[0]; return [b.scrollHeight - b.clientHeight, b.scrollTop]; }")
    ok("Items: redrawn, the Kind column stays where it was scrolled %s" % kb, kb[0] < 20 or kb[1] > 20)
    ok("Items: the idol's own options fill the Details column", ev("() => !!document.querySelector('#tab-place .c3det .cbody select[data-f=type]')"))
    pg.screenshot(path="/home/claude/shots/col_items.png")
    tool("players", "#tab-cast .tribes3")
    ok("Players: the tab itself does not scroll", ev("() => { const t = document.querySelector('#tab-cast'); return t.scrollHeight <= t.clientHeight + 1; }"))
    ok("Players: each tribe is a frame: the name stays, the list scrolls", ev("() => [...document.querySelectorAll('#tab-cast .tcol')].every(c => c.querySelector(':scope > .chead') && /auto/.test(getComputedStyle(c.querySelector(':scope > .cbody')).overflowY) && getComputedStyle(c).overflowY === 'hidden')"))
    pg.screenshot(path="/home/claude/shots/col_players.png")
    tool("run", "#tab-live")
    ok("Run is frames too", ev("() => document.querySelector('#tab-live').classList.contains('colmode')"))
    w = ev("() => document.documentElement.scrollWidth"); ok("fits the phone (%d)" % w, w <= 390)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
