"""The 05:41 call (Tom, 2026-12-08, by voice). An event carries its own usual moves, each with How (Cinematic by default, or Snap);
where a player stands (on leave, on Exile, sitting out) decides who "bring them in" takes, and the host sees who was left and why
and can add them by hand; Exile is an event (send, rejoin); the event's buttons stay while any of its group is still there."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/call_0541/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    def events():
        pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    names = ev("() => CREWVIEW.crew.season.cast.map(c => [c.name, c.tribe])"); A, B, C = names[0][0], names[1][0], names[7][0]
    # ---- the list, and Exile in it
    events(); lst = ev("() => [...document.querySelectorAll('#tab-live [data-ev]')].map(b => b.getAttribute('data-ev'))")
    ok("Events has Exile, after Tribal Council", lst[:3] == ["opening", "challenge", "tribal"] and lst.index("exile") > 2, lst)
    # ---- Exile: send
    click("#tab-live [data-ev=exile]"); st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.textContent.replace(/^[0-9\\u2713]/, ''), b.disabled])")
    ok("Exile's stages: Send to Exile, and Rejoin, each its own loop, both open (2026-12-13: events always close; Rejoin says when nobody is there)", st == [["Send to Exile", False], ["Can't decide", False], ["Rejoin", False]], st)   # (Can't decide: 2026-12-15)
    ok("How is Cinematic to start with", ev("() => document.querySelector('#evhow .on').textContent") == "Cinematic")
    ok("nobody picked: Send is off", ev("() => document.querySelector('#exsend').disabled"))
    click("#exwho [data-exile='%s']" % A); ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "1_exile_send.png")
    pg.fill("#exclue", "A clue."); click("#exsend"); pg.wait_for_timeout(2500)
    w = ev("(n) => { const G = document.querySelector('#game').contentWindow.G, p = CREWVIEW.whereIs(n); return [G.survivorCampOf ? 1 : 0, (G.ISLAND_SET.bounds.find(b => /EXILE/.test(b.name)) || {}).name, p.x, p.y]; }", A)
    at = ev("(n) => { const G = document.querySelector('#game').contentWindow.G, p = CREWVIEW.whereIs(n), b = G.ISLAND_SET.bounds.find(q => /EXILE/.test(q.name)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; b.line.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); return p.x >= x0 - 30 && p.x <= x1 + 30 && p.y >= y0 - 30 && p.y <= y1 + 30; }", A)
    ok("sent with Snap: %s is at Exile Beach, and stands On Exile" % A, at and ev("(n) => CREWVIEW.standOf(n)", A) == "exile", w)
    ok("they are free there, not held in a group", not ev("() => CREWVIEW.thereAny()"))
    ok("How goes back to Cinematic after a move", ev("() => document.querySelector('#evhow .on').textContent") == "Cinematic")
    ok("they can't be sent again; the line says who is on Exile", not ev("(n) => !!document.querySelector(`#exwho [data-exile='${n}']`)", A) and A in pg.inner_text("#exstat"))
    # ---- a challenge: bring them in skips whoever is ruled out, and says why
    ev("(n) => CREWVIEW.setLeaveOf(n, true)", B); ev("(n) => CREWVIEW.setStandOf(n, 'sit')", C)
    click("#tab-live [data-ev=challenge]"); click("#evready"); pg.wait_for_timeout(300)
    left = ev("() => [...document.querySelectorAll('#evleft [data-left]')].map(b => [b.getAttribute('data-left'), b.getAttribute('data-why')])")
    ok("Bring them in: left behind are the one on Exile and the one on leave, each with why", sorted(left) == sorted([[A, "exile"], [B, "leave"]]), left)
    ok("the one sitting out comes along, and it says so", C in pg.inner_text("#tab-live") and "Sitting out" in pg.inner_text("#tab-live"))
    ok("How is Cinematic by default here too; Where is the usual challenge area", ev("() => document.querySelector('#evhow .on').textContent") == "Cinematic" and ev("() => !!document.querySelector('#evarea')"))
    pg.screenshot(path=SH + "2_bring_in.png")
    # add the exiled one by hand: Bring back from Exile
    click("#evleft [data-left='%s']" % A)
    ok("tap one left behind: added by hand (tap again takes them off)", ev("(n) => !!document.querySelector(`#evleft [data-added='${n}']`)", A))
    ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(2600)
    trip = ev("() => CREWVIEW.trips().map(g => [g.name, g.phase, g.n, g.event])")
    total = ev("() => CREWVIEW.crew.season.cast.length")
    ok("everyone but the one on leave is at the challenge, the one from Exile too, back in the game", len(trip) == 1 and trip[0][1] == "there" and trip[0][2] == total - 1 and trip[0][3] == "challenge" and ev("(n) => CREWVIEW.standOf(n)", A) == "in", [trip, total])
    events(); st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.getAttribute('data-stage'), b.classList.contains('done'), b.disabled])")
    ok("Bring them in is ticked; Who won is open", st[1] == ["in", True, False] and st[2][0] == "sit" and st[3][0] == "play" and st[4][0] == "result" and not st[4][2], st)   # (Play, ticked by itself for a game played on the call: 2026-12-11)
    click("#tab-live [data-stage=result]"); click("#evwon [data-won='0']"); click("#evgive"); pg.wait_for_timeout(500)
    # ---- Send home: How; the buttons stay while any of the group is there
    ok("Send home: How (Cinematic), Send them home, Let them roam", ev("() => document.querySelector('#evhow .on').textContent") == "Cinematic" and ev("() => !!document.querySelector('#release') && !!document.querySelector('#evroam')"))
    pg.screenshot(path=SH + "3_send_home.png")
    # Move takes one tribe home by hand; the rest are still the event's
    ev("() => { CREWVIEW.openMove(); }"); pg.wait_for_timeout(400)
    ev("() => { [...document.querySelectorAll('#tab-cast [data-untick]')].forEach(b => { const p = CREWVIEW.crew.season.cast.find(c => c.name === b.getAttribute('data-untick')); if (p && p.tribe !== 0) b.click(); }); }"); pg.wait_for_timeout(300)
    left0 = ev("() => document.querySelectorAll('#tab-cast [data-untick]').length")
    pg.click("#tab-cast [data-quick='camp']"); pg.wait_for_timeout(200); ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(2500)
    ev("() => { if (document.querySelector('#moveback')) document.querySelector('#moveback').click(); }"); events()
    trip = ev("() => CREWVIEW.trips().filter(g => g.phase === 'there').map(g => [g.name, g.n])")
    ok("one tribe moved home by hand with Move (%s ticked): the rest are still at the challenge, and the event's buttons are still there" % left0, len(trip) == 1 and 0 < trip[0][1] < total - 1 and ev("() => !!document.querySelector('#release') && !!document.querySelector('#evroam')"), trip)
    ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200); click("#release"); pg.wait_for_timeout(2600)
    ok("Send them home (Snap): nobody is left there, and the buttons are gone", not ev("() => CREWVIEW.thereAny()") and not ev("() => !!document.querySelector('#release')"))
    ok("sitting out was for one challenge: it is over", ev("(n) => CREWVIEW.standOf(n)", C) in ("in", "sit"))
    # ---- Exile: rejoin into another tribe
    click("#tab-live [data-ev=exile]"); click("#exwho [data-exile='%s']" % A); ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.fill("#exclue", "A clue."); click("#exsend"); pg.wait_for_timeout(2500)
    click("#tab-live [data-stage=back]"); opts = ev("() => [...document.querySelectorAll('#exto button')].map(b => b.textContent)")
    ok("Rejoin: their camp, the challenge, or join another tribe (%s)" % opts, opts[:2] == ["Their camp", "The challenge"] and len(opts) == 2 + ev("() => CREWVIEW.crew.season.tribes.length") - 1)
    pg.screenshot(path=SH + "4_rejoin.png")
    t0 = ev("(n) => CREWVIEW.crew.season.cast.find(c => c.name === n).tribe", A)
    ev("() => document.querySelectorAll('#exto button')[2].click()"); pg.wait_for_timeout(200); ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); click("#exback"); pg.wait_for_timeout(2600)
    t1 = ev("(n) => CREWVIEW.crew.season.cast.find(c => c.name === n).tribe", A)
    home = ev("(n) => { const p = CREWVIEW.whereIs(n); return Math.max(Math.abs(p.x - p.home.x), Math.abs(p.y - p.home.y)); }", A)
    ok("joined another tribe: its buff, at its camp, back in the game; Exile is over", t1 != t0 and home <= 6 and ev("(n) => CREWVIEW.standOf(n)", A) == "in", [t0, t1, home])   # (Exile is over: their standing is in; the Rejoin stage stays open and says nobody is there, 2026-12-13)
    # ---- Move by hand off Exile also ends it
    click("#tab-live [data-stage=send]"); click("#exwho [data-exile='%s']" % names[2][0]); ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.fill("#exclue", "A clue."); click("#exsend"); pg.wait_for_timeout(2500)
    ev("(n) => CREWVIEW.movePlayerHome(n)", names[2][0]); pg.wait_for_timeout(2500)
    ok("moved off Exile by hand with Move: back in the game too", ev("(n) => CREWVIEW.standOf(n)", names[2][0]) == "in")
    # ---- Tribal has Bring them in
    events(); click("#tab-live [data-ev=tribal]"); st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.getAttribute('data-stage'))")
    ok("Tribal Council: Bring them in, Light the torches, Talk, Fire-making, Vote, Read the votes, Send home", st == ["in", "light", "talk", "fire", "vote", "read", "home"], st)
    ok("its Bring them in has Who, Where, How and the button", ev("() => !!document.querySelector('#evhow') && !!document.querySelector('#evbring')") and "Tribal Council" in pg.inner_text("#tab-live"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
