"""Settings, cut and dry (Tom, 2026-12-04; Rules became Shot in the Dark, 2026-12-15): four boxes, no games list, no Print button, a basic schedule that lays itself out,
and Begin held at the bottom."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/settings_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(700)
    heads = ev("() => [...document.querySelectorAll('#tab-cast h2')].map(h => h.textContent)")
    ok("four boxes, each one thing", heads == ["1. Shot in the Dark", "2. Schedule", "3. Camps", "4. The opening"], heads)
    txt = pg.inner_text("#tab-cast")
    ok("the games list is out of Settings", "Games" not in txt and "Idea, not built" not in txt and not ev("() => !!document.querySelector('#tab-cast .game, #tab-cast [data-game]')"))
    ok("Print is gone, and so is Challenges in a round", not ev("() => !!document.querySelector('#print')") and "Print" not in txt and "Challenges in a round" not in txt and "Reward + immunity" not in txt)
    h = ev("() => { const e = document.querySelector('#tab-cast'); return [e.scrollHeight, e.clientHeight]; }"); ok("the whole page is under two screens long (it was nearly five)", h[0] < h[1] * 2, h)
    words = len(txt.split()); ok("few words: %d on the whole page" % words, words < 90, words)
    # Begin stays put
    r0 = ev("() => { const b = document.querySelector('#begin').getBoundingClientRect(), t = document.querySelector('#tab-cast').getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), Math.round(t.bottom)]; }")
    ev("() => { document.querySelector('#tab-cast').scrollTop = 400; }"); pg.wait_for_timeout(250)
    r1 = ev("() => { const b = document.querySelector('#begin').getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; }")
    ok("Begin is in view at the top of the page and does not move when it scrolls", r0[1] <= r0[2] + 1 and abs(r0[0] - r1[0]) <= 1, [r0, r1]); ev("() => { document.querySelector('#tab-cast').scrollTop = 0; }")
    # the schedule is its days and nothing else (Tom, 2026-12-05)
    s0 = ev("() => CREWVIEW.crew.schedule && { days: CREWVIEW.crew.schedule.days.length, events: CREWVIEW.crew.schedule.days.reduce((n, d) => n + d.events.length, 0) }")
    ok("a season is laid out as days only: no challenge or Tribal on a timetable", s0 and s0["days"] == 26 and s0["events"] == 0, s0)
    box = pg.inner_text("#set-sched")
    ok("the Schedule box is Days and a number, and the builder's button (2026-12-15)", not ev("() => !!document.querySelector('#schedfrom, #schedto, #schedsum, #schedshow, #schedlist, #set-sched .seg')") and box.replace("\n", " ").split()[0] == "Days" and len(box.replace("📅 Build the schedule", "").strip()) < 16 and ev("() => !!document.querySelector('#schedbuild')"), box)
    ev("() => { const b = [...document.querySelectorAll('#set-sched .step button')]; b[b.length - 1].click(); }"); pg.wait_for_timeout(300)
    ok("the stepper changes the days", ev("() => CREWVIEW.crew.schedule.days.length") == 27)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(true); }"); pg.wait_for_timeout(300)   # a season starts empty now (2026-12-07): eighteen players, as it used to
    ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(400); ev("() => { const m = [...document.querySelectorAll('#tab-roster .step button')][0]; m.click(); }"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(400); n = ev("() => [CREWVIEW.crew.season.cast.length, CREWVIEW.crew.schedule.set.players]")
    ok("one tribe fewer: two tribes of six, and the season follows (12 players)", n[0] == n[1] == 12, n)
    # Begin, then the same page mid-season
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); }"); pg.wait_for_timeout(300); ev("() => document.querySelector('#begin').click()"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    heads = ev("() => [...document.querySelectorAll('#tab-cast h2')].map(h => h.textContent)"); ok("a season running: the same four boxes", heads == ["Shot in the Dark", "Schedule", "Camps", "The opening"], heads)
    ok("the days are fixed while it runs, shown as a number; End the season is there, and the pinned row is Clear board's (2026-12-07)", not ev("() => !!document.querySelector('#set-sched .step')") and ev("() => document.querySelector('#scheddays').textContent") == "27" and ev("() => !!document.querySelector('#endseason') && !!document.querySelector('.setfoot #resetall')")); pg.screenshot(path=SH+"2_running.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
