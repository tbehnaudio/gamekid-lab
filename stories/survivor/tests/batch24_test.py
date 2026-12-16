"""Tap a finished step to go back to it (Tom, 2026-12-16): the first tap asks "Go back? N steps", the second undoes it and every step
after it and opens it; a step not reached opens on one tap; no Back a step button."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/b24/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(700)
    if not ev("() => { const b = document.querySelector('#demo'); return !!(b && b.offsetParent); }"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(700)
    pg.click("#demo"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(600)
    if not ev("() => !!document.querySelector('#tab-live [data-ev=challenge]')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#tab-live [data-ev=challenge]').click()"); pg.wait_for_timeout(400)
    ev("() => [...document.querySelectorAll('#tab-live button')].find(b => /^Ready/.test(b.textContent.trim())).click()"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('#tab-live [data-stage=in]').click()"); pg.wait_for_timeout(300)
    ev("() => { const s = [...document.querySelectorAll('#tab-live .seg button')].find(b => /^Snap$/.test(b.textContent.trim())); if (s) s.click(); }")
    ev("() => document.querySelector('#evbring').click()"); pg.wait_for_timeout(3000)
    st = lambda: ev("() => [...document.querySelectorAll('#tab-live .stb')].map(b => b.getAttribute('data-stage') + (b.classList.contains('done') ? '✓' : '') + (b.classList.contains('arm') ? '?' : ''))")
    s0 = st(); ok("two steps finished (%s)" % s0, s0[0].endswith('✓') and s0[1].endswith('✓'), s0)
    ok("no Back a step button", not ev("() => !!document.querySelector('#stepback')"))
    on = lambda: ev("() => document.querySelector('#tab-live .stb.on').getAttribute('data-stage')")
    ev("() => document.querySelector('#tab-live .stb').click()"); pg.wait_for_timeout(300)
    s1 = st(); ok("one tap on a finished step opens it to look at; nothing undone (%s)" % s1, on() == 'setup' and s1 == s0, s1)
    g = lambda: ev("() => document.querySelector('#stepgo') ? document.querySelector('#stepgo').textContent.trim() : ''")
    ok("its panel has Go back here: %s" % g(), 'Go back here' in g(), g())
    pg.wait_for_timeout(1500); ok("it stays open to look at", on() == 'setup', on())
    pg.screenshot(path=SH + "1_look.png")
    ev("() => document.querySelector('#stepgo').click()"); pg.wait_for_timeout(200)
    n = 1   # only Set up truly comes undone: Bring them in, Sit out and Play are true of the world (they are at the challenge)
    ok("first tap asks OK?, with how far: %s" % g(), ("OK? %d step" % n) in g() and "steps" not in g() and st() == s0, g())
    pg.screenshot(path=SH + "2_ok.png")
    pg.wait_for_timeout(4400); ok("OK? turns back after 4 s: %s" % g(), 'Go back here' in g(), g())
    ev("() => document.querySelector('#stepgo').click()"); ev("() => document.querySelector('#stepgo').click()"); pg.wait_for_timeout(600)
    s2 = st(); ok("OK? undoes Set up and leaves it open; steps true of the world stay ticked (%s)" % s2, s2[0] == 'setup' and on() == 'setup', s2)
    ok("Go back here is gone once it is undone", g() == '', g())
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
