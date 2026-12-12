"""The host takes a tribe's flint (Tom, 2026-12-12: "it's only the host's responsibility to take the flint from the tribes ... when the host
takes it, it doesn't snap back to them"). Taken with Items, In play, Take, it stays in the host's backpack: nobody fetches it, the tools
going home do not touch it, and the wild flint rock still lies for the tribe. tags: items"""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(800)
    ev("() => CREWVIEW.skipOpening(true)"); pg.wait_for_timeout(1500)
    before = ev("() => CREWVIEW.inPlayOf('flint')")
    ok("every tribe starts with its flint in play (%s)" % before, len(before) >= 3, before)
    ok("the host takes one", ev("() => CREWVIEW.hostTake('flint')"))
    ok("it is with the host", ev("() => (CREWVIEW.crew.hostPack || []).some(h => h.k === 'flint' && h.n >= 1)"))
    ev("() => { CREWVIEW.botHurry(2); }"); pg.wait_for_timeout(25000)
    after = ev("() => CREWVIEW.inPlayOf('flint')")
    ok("25 seconds of computer players later it is still with the host, and no flint came back to make up for it (%s)" % after, after.count('host') == 1 and len(after) == len(before), after)
    ev("() => CREWVIEW.gone('HOST')"); pg.wait_for_timeout(1500)
    ok("the tools going home leave the host's own pack alone", ev("() => (CREWVIEW.crew.hostPack || []).some(h => h.k === 'flint' && h.n >= 1)"))
    ok("the wild flint rocks still lie for the tribes", ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item === 'flintrock').length") >= 1)
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nflint with the host: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
