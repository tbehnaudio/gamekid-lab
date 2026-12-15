"""Batch 19 (Tom, 2026-12-15, 07:25 to 07:41), minimum checks: a split posted becomes a ranked page with totals; clams are in the catalogue."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1000)
    pg.click("#tools [data-tool=score]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=score]"); pg.wait_for_timeout(500)
    pg.click("#scsplit"); pg.wait_for_timeout(300); pg.click("#scprev"); pg.wait_for_timeout(300)
    ok("a kept split has Post", ev("() => !!document.querySelector('#scpost')"))
    pg.click("#scpost"); pg.wait_for_timeout(300)
    posts = ev("() => CREWVIEW.crew.posts || []")
    ok("posted: one page, the tribes ranked with totals, nothing else", len(posts) == 1 and len(posts[0]["ranks"]) >= 2 and set(posts[0]["ranks"][0].keys()) == {"name", "total"}, posts)
    ok("Post is spent once posted", ev("() => document.querySelector('#scpost').disabled"))
    ok("a posted split can be taken back: the cross", ev("() => !!document.querySelector('#scunpost')"))
    pg.click("#scunpost"); pg.wait_for_timeout(200); pg.click("#scunpost"); pg.wait_for_timeout(300)
    ok("taken back: gone from every journal, Post again", len(ev("() => CREWVIEW.crew.posts || []")) == 0 and not ev("() => document.querySelector('#scpost').disabled"))
    ok("clams in the catalogue, raw and cooked", ev("() => !!SURVIVOR_CATALOG.THINGS.clam && !!SURVIVOR_CATALOG.THINGS.clam_c"))
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
