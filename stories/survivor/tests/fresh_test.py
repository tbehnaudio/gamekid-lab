"""Always the newest, all of one build, and the address never changes (2026-12-02)."""
import os, time
from playwright.sync_api import sync_playwright
R = "/home/claude/gamekid-lab/"; fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not good: fails.append(name)
def touch(f): t = time.time(); os.utime(R + f, (t, t))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    navs = []; pg.on("framenavigated", lambda f: navs.append(f.url) if f == pg.main_frame else None)
    ev = pg.evaluate; bld = lambda: ev("() => window.GK_BUILD || null"); U = "http://localhost:8811/survivor.html"; H = "http://localhost:8811/survivor_crew.html"
    pg.goto(U); pg.wait_for_timeout(3500)
    b1 = bld(); ok("the plain link loads the game, in one go, and the address stays as it is", bool(b1) and ev("() => !!(window.G && G.state)") and navs == [U] and pg.url == U, navs)
    srcs = ev("() => [...document.scripts].filter(s => s.src && s.type !== 'gk/src').map(s => s.src.split('/').pop())"); ok("every script carries the page's one build", len(srcs) > 30 and all(s.endswith("?b=" + b1) for s in srcs), [len(srcs), [s for s in srcs if not s.endswith('?b=' + b1)][:3]])
    time.sleep(1.6); touch("survivor.html"); ev("() => GK_CHECK(false)"); pg.wait_for_timeout(900)
    ok("an update while the page is in view: a small bar offers it", ev("() => !!document.getElementById('gk-new')") and bld() == b1); pg.screenshot(path="/home/claude/shots/fresh_bar.png")
    pg.tap("#gk-new"); pg.wait_for_timeout(3500); b2 = bld(); ok("tapping the bar loads the update, same address", b2 and b2 != b1 and ev("() => !!(window.G && G.state)") and pg.url == U, [b1, b2, pg.url])
    time.sleep(1.6); touch("survivor.html"); ev("() => document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(3500); b3 = bld()
    ok("coming back to the tab after an update loads it by itself, same address", b3 and b3 != b2 and ev("() => !!(window.G && G.state)") and pg.url == U, [b2, b3])
    n = len(navs); ev("() => document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(1500); ok("no update: nothing reloads", bld() == b3 and len(navs) == n)
    ok("the address was never anything but the plain link", set(navs) == {U}, set(navs))
    pg.goto(U + "?b=123"); pg.wait_for_timeout(3000); ok("an old link with a mark on it still just loads", ev("() => !!(window.G && G.state)") and bld() == b3)
    # the host page
    navs.clear(); pg.goto(H); pg.wait_for_timeout(4500); h1 = bld()
    ok("the host page loads in one go and its address stays plain", bool(h1) and ev("() => !!window.CREWVIEW") and navs == [H] and pg.url == H, navs)
    ok("its web-app manifest is Survivor's own, opening this same page (2026-12-04, for the home screen and no internet)", ev("() => document.querySelector('link[rel=manifest]').getAttribute('href') === 'survivor.webmanifest'"))
    ok("the game inside it is asked for by the host page's build", ev("() => document.getElementById('game').src").endswith("survivor.html?b=" + h1))
    fr = [f for f in pg.frames if 'survivor.html' in f.url][0]
    fs = fr.evaluate("() => [...document.scripts].filter(s => s.src && s.type !== 'gk/src').map(s => s.src.split('?')[1])"); ok("and every script in that game carries it", len(fs) > 30 and all(s == "b=" + h1 for s in fs), fs[:2])
    time.sleep(1.6); touch("survivor_crew.html"); ev("() => document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(5000); h2 = bld()
    ok("host page: coming back after an update loads it, game and all, same address", h2 != h1 and ev("() => document.getElementById('game').src").endswith("?b=" + h2) and pg.url == H and ev("() => !!window.CREWVIEW"), [h1, h2, pg.url])
    pg.goto("about:blank"); pg.route("**/*now=*", lambda r: r.abort()); pg.goto(U); pg.wait_for_timeout(3500)
    ok("when the site cannot be asked, the game still loads", ev("() => !!(window.G && G.state)"), pg.url)
    ok("no page errors", not errs, errs); print("FAILS:", fails); b.close()
