"""Batch 14 (2026-12-14, 12:18 to 12:27, "Build"): fire-making with no trail and no shake (a flame burst, a white ring on perfect); the stroke
graded on three parts (speed, the line, follow-through); the mic as a seventh button on the bottom bar (red dot live, gray not) with a skinny
card from the upper right that stays open while the tabs change."""
from playwright.sync_api import sync_playwright
import os, sys
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
os.makedirs("/home/claude/shots", exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    # ---- the grade, from the rules ----
    pl = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); e1 = []
    pl.on("pageerror", lambda e: e1.append(str(e)[:200]))
    pl.goto("http://localhost:8811/survivor_firelab.html"); pl.wait_for_timeout(1000)
    g = pl.evaluate("""() => { const RU = window.SURVIVOR_FIRE_RULES, B = RU.ROD.B, U = RU.U, N = RU.N, L = RU.RL;
      const st = (wob, turn) => { const pts = [], sp = []; for (let i = 0; i <= 20; i++) { const s = 0.05 + i * 0.06, a = turn * Math.max(0, s - 0.5);
          const x = B.x + U.x * L * s + N.x * (wob * Math.sin(i * 1.3) + a * L), y = B.y + U.y * L * s + N.y * (wob * Math.sin(i * 1.3) + a * L); pts.push({ x, y }); if (s > 0.25 && s < 0.8) sp.push({ s, v: 60 }); }
        return { s0: 0.05, t0: 0, tTip: 0.5 * 0.95, sMax: 1 + 9 / L, sp, pts }; };
      const r = {}; [['straight', 0, 0], ['wavy', 5, 0], ['offaim', 0, 1.4]].forEach(([k, w, t]) => { const s = st(w, t); r[k] = RU.grade(s); r[k + 'Parts'] = s.parts; r[k + 'Aim'] = Math.round(s.aim); r[k + 'Wander'] = Math.round(s.straight * 10) / 10; }); return r; }""")
    ok("a straight stroke aimed at the tinder is perfect (%s)" % g, g["straight"] == "perfect" and len(g["straightParts"]) == 3, g)
    ok("a wavy line is not perfect: THE LINE grades it (%s)" % g["wavyParts"], g["wavy"] != "perfect" and g["wavyParts"][1] < 2, g)
    ok("a stroke aimed away from the tinder is not perfect (%s, %s deg)" % (g["offaimParts"], g["offaimAim"]), g["offaim"] != "perfect" and g["offaimParts"][1] < 2, g)
    ok("the lab shows the three parts", pl.evaluate("() => /Speed/.test(document.querySelector('thead').textContent) && /Line/.test(document.querySelector('thead').textContent)"))
    ok("no page errors (lab)", not e1, e1)
    # ---- the host page: the fire screen and the mic ----
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    ok("seven buttons on the bottom bar, the mic last", ev("() => document.querySelectorAll('#tools button').length === 7 && document.querySelector('#tools button:last-child').id === 'callbtn'"))
    ok("no mic beside the search bar", ev("() => !document.querySelector('#callpill') || getComputedStyle(document.querySelector('#callpill')).display === 'none'"))
    ok("muted: a gray dot", ev("() => !document.querySelector('#callbtn').classList.contains('live') && getComputedStyle(document.querySelector('#callbtn .mdot')).backgroundColor === 'rgb(142, 142, 147)'"))
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#callbtn"); pg.wait_for_timeout(400)
    r = ev("() => { const c = document.querySelector('#callbox').getBoundingClientRect(); return { vis: getComputedStyle(document.querySelector('#callbox')).visibility, right: Math.round(innerWidth - c.right), top: Math.round(c.top), w: Math.round(c.width), ev: !document.body.classList.contains('shut') }; }")
    ok("the card slides in at the upper right, skinny, with Events still open (%s)" % r, r["vis"] == "visible" and r["right"] <= 12 and r["top"] < 140 and r["w"] <= 60 and r["ev"], r)
    gap = ev("() => { const c = document.querySelector('#callbox').getBoundingClientRect(), p = document.querySelector('#panel').getBoundingClientRect(); return Math.round(p.top - c.bottom); }")
    ok("it stops just above the open card (%s px)" % gap, 0 <= gap <= 20, gap)
    pg.screenshot(path="/home/claude/shots/b14_mic.png")
    pg.click("#callfloor"); pg.wait_for_timeout(300)
    ok("live: a red dot", ev("() => document.querySelector('#callbtn').classList.contains('live') && getComputedStyle(document.querySelector('#callbtn .mdot')).backgroundColor === 'rgb(255, 59, 48)'"))
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(500)
    ok("another tab opens; the mic card stays", ev("() => getComputedStyle(document.querySelector('#callbox')).visibility === 'visible' && !!document.querySelector('#tools [data-tool=items].on')"))
    pg.click("#callmute"); pg.wait_for_timeout(200); pg.click("#callshut"); pg.wait_for_timeout(400)
    ok("the X shuts it", ev("() => getComputedStyle(document.querySelector('#callbox')).visibility === 'hidden'"))
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
