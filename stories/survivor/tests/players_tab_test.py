"""The Players tab (Tom, 2026-12-07): starts empty; a plus adds a player line; a button tops a tribe up to six with computer players; each opens to its dials; removed the same way."""
import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get("LAB_BASE", "http://localhost:8811")
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(BASE + "/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; cast = lambda: ev("() => CREWVIEW.crew.season.cast.map(c => [c.name, c.tribe, !!c.cpu, c.style || null])")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    ok("a new season has nobody in it", cast() == [], cast())
    ok("Begin is grey with nobody in the cast", ev("() => document.querySelector('#begin').disabled"))
    ok("the computer players are not on the Season page any more", ev("() => !document.querySelector('#botsmode')"))
    ev("() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Players' && b.offsetWidth).click()"); pg.wait_for_timeout(600)
    ok("the Players page: each tribe and its beach, nobody listed", ev("() => document.querySelectorAll('.tribebox').length === 3 && document.querySelectorAll('.tribebox select.camp').length === 3 && !document.querySelector('.prow')"))
    ok("the computer players' switch is here", ev("() => !!document.querySelector('#tab-roster #botsmode')"))
    pg.click("[data-addplayer='0']"); pg.wait_for_timeout(400)
    ok("plus: one player line, PLAYER 1, open to be edited, not a computer player", cast() == [["PLAYER 1", 0, False, None]] and ev("() => !!document.querySelector('.prow.open input.pname')"), cast())
    ok("its line has real name and Discord", ev("() => [...document.querySelectorAll('.prow.open input')].map(i => i.placeholder)") == ["Player name", "Real name", "Discord"], ev("() => [...document.querySelectorAll('.prow.open input')].map(i => i.placeholder)"))
    pg.click("[data-addplayer='0']"); pg.wait_for_timeout(300); pg.click("[data-addplayer='0']"); pg.wait_for_timeout(300)
    ok("plus, plus: PLAYER 2, PLAYER 3", [c[0] for c in cast()] == ["PLAYER 1", "PLAYER 2", "PLAYER 3"], cast())
    pg.click("[data-fill='0']"); pg.wait_for_timeout(500)
    c = cast(); t0 = [x for x in c if x[1] == 0]
    ok("fill tops the tribe up to six: three computer players join the three real ones", len(t0) == 6 and [x[2] for x in t0] == [False, False, False, True, True, True], t0)
    ok("each has a style of its own", len(set(x[3] for x in t0 if x[2])) == 3, t0)
    ok("a full tribe has no plus and no fill", ev("() => !document.querySelector('[data-addplayer=\"0\"]') && !document.querySelector('[data-fill=\"0\"]')"))
    pg.click("[data-fill='1']"); pg.wait_for_timeout(500)
    t1 = [x for x in cast() if x[1] == 1]
    ok("an empty tribe filled: six computer players, six different styles", len(t1) == 6 and all(x[2] for x in t1) and len(set(x[3] for x in t1)) == 6, t1)
    ok("the style shows as a word on the line", ev("() => document.querySelectorAll('.prow .tag.cpu').length") == 9)
    # open one: its dials
    name = t1[0][0]
    ev("(n) => document.querySelector('.prow[data-player=\"' + n + '\"] .ptop').click()", name); pg.wait_for_timeout(500)
    d = ev("() => [...document.querySelectorAll('.prow.open .dial[data-dial]')].map(r => r.getAttribute('data-dial'))")
    ok("open a computer player: eight dials and four numbers (Efficiency, 2026-12-07)", d == ["food", "water", "fire", "build", "explore", "company", "rest", "tribe", "lazy", "fickle", "stubborn", "efficient"], d)
    ev("() => document.querySelector('.prow.open .dial[data-dial=build] .pip:nth-of-type(4)').click()"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('.prow.open .dial[data-dial=food] .pip.zero').click()"); pg.wait_for_timeout(300)
    dv = ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); return [c.dials.build, c.dials.food]; }", name)
    ok("a dial is turned by tapping it: building to 3, food to 0", dv == [3, 0], dv)
    ok("a computer player's line has no real name or Discord", ev("() => [...document.querySelectorAll('.prow.open input')].map(i => i.placeholder)") == ["Player name"])
    pg.screenshot(path="/home/claude/shots/players_tab_dials.png")
    ev("() => document.querySelector('.prow.open [data-drop]').click()"); pg.wait_for_timeout(400)
    ok("a computer player is removed the same way", len([x for x in cast() if x[1] == 1]) == 5)
    pg.click("[data-fill='1']"); pg.wait_for_timeout(400); ok("and fill tops it up again", len([x for x in cast() if x[1] == 1]) == 6)
    # begin: the computer plays the computer players only
    ev("() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Season' && b.offsetWidth).click()"); pg.wait_for_timeout(500)
    ok("Begin lights up once somebody is in the cast", ev("() => !document.querySelector('#begin').disabled"))
    ev("() => { const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening && CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(2500)
    bots = ev("() => CREWVIEW.bots().map(q => q.who).sort()")
    ok("only the nine computer players are played by the computer", len(bots) == 9 and not any(n in bots for n in ["PLAYER 2", "PLAYER 3"]), bots)
    w = ev("() => document.documentElement.scrollWidth"); ok("nothing wider than the phone (%d)" % w, w <= 390)
    ok("no page errors", not errs, errs[:3]); b.close()
print("FAILS", fails) if fails else print("ALL PASS")
