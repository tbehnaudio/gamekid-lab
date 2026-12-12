"""A page loaded again does not put the computer players' long wait back (Tom's demo, 2026-12-11: "They're all still at zero";
"I don't think they had anything in their backpack"). The page loads itself again when a new build is out, and each load made every computer
player wait three to six minutes afresh. The wait counts from when the season began; a load in a season under way, and a demo: seconds."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(8000)
    N = ev("() => CREWVIEW.bots().length")
    pg.reload(); pg.wait_for_timeout(4000)
    ok("a demo is still a demo after the page loads again", ev("() => CREWVIEW.crew.season.demo === true && CREWVIEW.crew.season.begun"))
    had = set()
    for i in range(6):
        pg.wait_for_timeout(5000)
        for w in ev("() => CREWVIEW.bots().filter(q => CREWVIEW.botJob(q.who)).map(q => q.who)"): had.add(w)
    ok("30 seconds after the load most of the %d computer players have set about something (%d have)" % (N, len(had)), len(had) >= N * 0.6, len(had))
    # a real season, long under way: the same
    ev("() => { const S = CREWVIEW.crew.season; delete S.demo; S.begunAt = Date.now() - 3600000; localStorage.setItem('survivor-crew-v1', JSON.stringify(CREWVIEW.crew)); }")
    pg.reload(); pg.wait_for_timeout(4000); had = set()
    ok("(set up: a season an hour old, not a demo)", ev("() => !CREWVIEW.crew.season.demo && Date.now() - CREWVIEW.crew.season.begunAt > 3000000"))
    for i in range(6):
        pg.wait_for_timeout(5000)
        for w in ev("() => CREWVIEW.bots().filter(q => CREWVIEW.botJob(q.who)).map(q => q.who)"): had.add(w)
    ok("a season an hour old: they carry on inside 30 seconds of a load (%d have)" % len(had), len(had) >= N * 0.6, len(had))
    # a season just begun: the host still has the island to himself
    ev("() => { const S = CREWVIEW.crew.season; delete S.demo; S.begunAt = Date.now(); localStorage.setItem('survivor-crew-v1', JSON.stringify(CREWVIEW.crew)); }")
    pg.reload(); pg.wait_for_timeout(4000); had = set()
    for i in range(5):
        pg.wait_for_timeout(5000)
        for w in ev("() => CREWVIEW.bots().filter(q => CREWVIEW.botJob(q.who)).map(q => q.who)"): had.add(w)
    ok("a season just begun: nobody has started yet, the host has the island first (%d have)" % len(had), len(had) == 0, len(had))
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe wait after a load: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
