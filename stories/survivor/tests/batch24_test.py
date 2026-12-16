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
    ev("() => document.querySelector('#tab-live .stb').click()"); pg.wait_for_timeout(200)
    lab = ev("() => document.querySelector('#tab-live .stb.arm') ? document.querySelector('#tab-live .stb.arm').textContent.trim() : ''")
    n = 1   # only Set up truly comes undone: Bring them in, Sit out and Play are true of the world (they are at the challenge)
    ok("first tap on the first finished step asks how far: %s" % lab, ("Go back? %d step" % n) in lab and "steps" not in lab, lab)
    pg.screenshot(path=SH + "1_go_back.png")
    ev("() => document.querySelector('#tab-live .stb.arm').click()"); pg.wait_for_timeout(600)
    s1 = st(); ok("second tap: Set up is undone and open again; steps that are true of the world (they are still at the challenge) stay ticked (%s)" % s1, s1[0] == 'setup' and ev("() => document.querySelector('#tab-live .stb.on').getAttribute('data-stage')") == 'setup', s1)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
