"""A demo season comes alive (Tom, 2026-12-11, 16:08, in a demo: "the players seem to just kind of all be staying in the same clusters ... Nobody
has any wood in their bags. Like nobody's got anything"). The island runs by the clock, not by the drawn frame, and a demo's computer
players set about their day within 20 seconds: inside a minute most have had a job, and something is being built."""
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
    ok("a new season: 26 days, and tribes start with a pot, a machete, a flint and (2026-12-13) the shelter plans", ev("() => CREWVIEW.crew.schedule.days.length") == 26 and sorted(ev("() => CREWVIEW.crew.season.rules.startItems")) == ["flint", "machete", "plans", "pot"])
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(3000)
    cr = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'crate').map(c => (c.slots || []).map(q => q[0]).sort().join(','))")
    ok("every tribe's crate holds them", len(cr) == 3 and all(c == "flint,machete,plans,pot" for c in cr), cr)
    N = ev("() => CREWVIEW.bots().length"); had = set(); t0 = ev("() => performance.now()")
    for i in range(12):
        pg.wait_for_timeout(5000)
        for w in ev("() => CREWVIEW.bots().filter(q => CREWVIEW.botJob(q.who)).map(q => q.who)"): had.add(w)
    secs = (ev("() => performance.now()") - t0) / 1000
    ok("inside a minute most of the %d computer players have set about something (%d have)" % (N, len(had)), len(had) >= N * 0.6, len(had))
    th = ev("() => CREWVIEW.crew.things.filter(c => !c.fixed && c.kind !== 'crate').map(c => c.kind)")
    ok("and something is going up at camp (%s)" % th[:6], len(th) >= 1, th)
    pk = ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.bot && Object.values(p.cast.bot.pack || {}).some(v => v > 0)).length")
    ok("some of them are carrying things (%d)" % pk, pk >= 1, pk)
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe demo comes alive: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
