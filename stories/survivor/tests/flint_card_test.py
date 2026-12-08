"""The host's card for the camp's flint rock (Tom, 2026-12-07, a bug: "Nothing on the ground", "ISLAND left it here")."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    pg.evaluate("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(800)
    g = pg.evaluate("() => (CREWVIEW.crew.ground || []).find(q => q.item === 'flintrock')")
    ok("Begin lays the camp's flint rock", bool(g), g)
    t = pg.evaluate("(g) => CREWVIEW.openGround(g)", g) or ""
    ok("its card is named for it: Flint rock on the ground (%s)" % t[:80], "Flint rock on the ground" in t and "Nothing" not in t, t)
    ok("and says the island laid it", "Laid by the island" in t and "ISLAND left" not in t, t)
    t2 = pg.evaluate("() => CREWVIEW.openGround({ x: 1, y: 1, item: 'coconut', by: 'PLAYER 1' })") or ""
    ok("a thing a player left still says who left it", "Coconut on the ground" in t2 and "PLAYER 1 left it here" in t2, t2)
    pg.screenshot(path="/home/claude/shots/flint_card.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
