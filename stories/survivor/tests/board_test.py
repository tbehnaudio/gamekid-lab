"""The host plays the board (2026-12-03): ticks in Tribes, several trips at once, one big group, Events on trips, card in column, Talk feed."""
from playwright.sync_api import sync_playwright
import sys
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH="/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.evaluate("() => { CREWVIEW.crew.tripView = 'board'; }")  # this test is about the board view (Settings: Trips on your map)
    ok("no Move button on the bottom row", not ev("() => !!document.querySelector('#tools [data-tool=areas]')"))
    tools = ev("() => [...document.querySelectorAll('#tools button')].map(b => b.textContent.trim())"); print("tools:", tools)
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if not ev("() => document.querySelector('#tools [data-tool=players]').classList.contains('on')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    tribes = ev("() => CREWVIEW.crew.season.tribes.map(t => t.name)")
    ok("a tick on each tribe head", ev("() => document.querySelectorAll('#tab-cast [data-tt]').length") == len(tribes))
    ok("a tick on each player", ev("() => document.querySelectorAll('#tab-cast [data-tp]').length") >= 10)
    ok("nothing ticked: no move bar", not ev("() => !!document.querySelector('#movego')"))
    pg.screenshot(path=SH+"board_0_tribes.png")
    # tick tribe 0 and one player of tribe 2
    p2 = ev("() => document.querySelectorAll('.tcol')[2].querySelector('[data-tp]').getAttribute('data-tp')")
    pg.click("#tab-cast [data-tt='0']"); pg.wait_for_timeout(200); pg.click("#tab-cast [data-tp='%s']" % p2); pg.wait_for_timeout(300)
    bar = pg.inner_text("#tab-cast .movebar"); ok("move bar names the tribe and the player (%s)" % bar.replace("\n"," "), tribes[0] in bar and p2 in bar)
    pg.screenshot(path=SH+"board_1_ticked.png")
    pg.click("#movego"); pg.wait_for_timeout(400)
    heads = ev("() => [...document.querySelectorAll('#tab-cast .chead')].map(h => h.textContent.trim())"); ok("the move panel: Who | To where | Go (%s)" % heads, heads[0].endswith('Who') and heads[1].startswith('To where') and heads[2].startswith('Go'))
    pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(300)
    t = pg.inner_text("#tripto"); ok("Go: who and Tribal Council (%s)" % t.replace("\n"," "), tribes[0] in t and p2 in t and "Tribal" in t)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Cinematic/.test(b.textContent)).click()")
    pg.screenshot(path=SH+"board_2_movepanel.png")
    ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(600)
    ok("sent: back to Tribes, ticks cleared", ev("() => !document.querySelector('#movego') && document.querySelectorAll('#tab-cast [data-tt]').length") == len(tribes))
    tr = ev("() => CREWVIEW.trips()"); ok("one trip, two groups (%s)" % tr, len(tr) == 1 and tr[0]['groups'] == 2)
    ok("the tribe's head has no place row for an event's group (Tom, 2026-12-07: no pin, no place name; release is in Events)", not ev("() => !!document.querySelectorAll('.tcol')[0].querySelector('.tstrip')"))
    # a second trip at once: tribe 1 to the challenge
    pg.click("#tab-cast [data-tt='1']"); pg.wait_for_timeout(200); pg.click("#movego"); pg.wait_for_timeout(300); pg.click("#tab-cast [data-quick='0']"); pg.wait_for_timeout(200); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(600)
    tr = ev("() => CREWVIEW.trips()"); ok("two trips at once, no release first (%d)" % len(tr), len(tr) == 2)
    fi = ev("() => CREWVIEW.followInfo()"); ok("the board view is on", fi and fi['risk'], fi)
    pg.wait_for_timeout(5000); pg.screenshot(path=SH+"board_3_twotrips.png")
    for i in range(120):
        tr = ev("() => CREWVIEW.trips()")
        if all(g['phase'] == 'there' for g in tr): break
        pg.wait_for_timeout(250)
    ok("both arrived (%s)" % [(g['name'], g['phase']) for g in tr], all(g['phase'] == 'there' for g in tr))
    pg.wait_for_timeout(800); pg.screenshot(path=SH+"board_4_there.png")
    # third: tribe 2 (the rest) to Tribal Council: joins the group there
    pg.click("#tab-cast [data-tt='2']"); pg.wait_for_timeout(200); pg.click("#movego"); pg.wait_for_timeout(300); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(1500)
    tr = ev("() => CREWVIEW.trips()"); tc = [g for g in tr if 'Tribal' in g['name']]
    ok("the rest of that tribe joined the group at Tribal: one big group (%s)" % tr, len(tc) == 1 and tc[0]['groups'] == 2 and tc[0]['n'] == 12, tr)
    # home: each strip has roam and home
    ok("there: no tribe has roam or home on its head, an event's group or a plain Move's (Tom, 2026-12-08: those live in Events only)", not ev("() => !!document.querySelector('#tab-cast [data-roam], #tab-cast [data-home]')") and ev("() => CREWVIEW.thereAny()"))
    ok("the challenge group is sent home (as Events' Send home does)", ev("() => CREWVIEW.tripGo('hallenge', 'home') || CREWVIEW.tripGo('rena', 'home') || CREWVIEW.tripGo(CREWVIEW.trips().find(t => !/Tribal/.test(t.name)).name, 'home')")); pg.wait_for_timeout(1500)
    for i in range(40):
        tr = ev("() => CREWVIEW.trips()")
        if len(tr) == 1: break
        pg.wait_for_timeout(250)
    ok("the challenge group went home; the Tribal group still there (%s)" % tr, len(tr) == 1 and 'Tribal' in tr[0]['name'])
    ev("() => CREWVIEW.tripGo('Tribal', 'roam')"); pg.wait_for_timeout(400)   # as Events' Let them roam does
    ok("roam: nobody held", ev("() => CREWVIEW.trips().length") == 0)
    # player card in column
    who = ev("() => [...document.querySelectorAll('.tcol [data-who]')].map(b => b.getAttribute('data-who')).find(w => !CREWVIEW.person(w).real)")
    ev("() => { CREWVIEW.view.s = 0.01; }"); pg.wait_for_timeout(300); s0 = ev("() => CREWVIEW.view.s")
    pg.click(".tcol [data-who='%s']" % who); pg.wait_for_timeout(900)
    ok("the column became their card", ev("() => !!document.querySelector('.tcol .pcard')") and who in pg.inner_text(".tcol .pcard"))
    ok("the floating card stays shut", ev("() => document.querySelector('#card').hidden"))
    ok("the map flew to them", ev("() => CREWVIEW.view.s") > s0 * 1.5, (s0, ev("() => CREWVIEW.view.s")))
    pg.click("#pmsg"); pg.wait_for_timeout(300); pg.fill("#dm0", "Meet me at the well"); pg.click("#dm0go"); pg.wait_for_timeout(300)
    pg.screenshot(path=SH+"board_5_card.png")
    ok("message kept on the card", "Meet me at the well" in pg.inner_text(".tcol .pcard"))
    acts = ev("() => [...document.querySelectorAll('.tcol .pcard .acts button')].map(b => b.textContent.trim())"); ok("lean card: body, name, X, four buttons (%s)" % acts, len(acts) == 4 and ev("() => !!document.querySelector('#cardx0') && !!document.querySelector('.tcol .pcard .pbody')") and "Holds" not in pg.inner_text(".tcol .pcard"))
    # a player tapped on the map: the same card, in their column
    pg.click("#cardx0"); pg.wait_for_timeout(300)
    sp = ev("(w) => { const p = CREWVIEW.person(w), v = CREWVIEW.view; return [v.x + (p.px + 8) * v.s, v.y + (p.py + 8) * v.s]; }", who)
    ev("(q) => CREWVIEW.tap(q[0], q[1])", sp); pg.wait_for_timeout(600)
    ok("tapping a player on the map opens the one card, in their column", ev("() => document.querySelector('#card').hidden") and who in pg.inner_text(".tcol .pcard"))
    pg.click("#cardx0"); pg.wait_for_timeout(300); ok("back: the players", not ev("() => !!document.querySelector('.tcol .pcard')"))
    pg.click("#mailbtn1"); pg.wait_for_timeout(300); pg.fill("#mail1", "Your next challenge is about balance."); pg.click("#mail1go"); pg.wait_for_timeout(300)
    pg.click("#tools [data-tool=talk]"); pg.wait_for_timeout(500)
    ok("Talk: a column a tribe, tree mail by day", ev("() => document.querySelectorAll('#tab-talk .talkcols .chead').length") == len(tribes) and ev("() => !!document.querySelector('#tab-talk [data-day^=\"1:\"]')"))
    ev("() => document.querySelector('#tab-talk [data-day^=\"1:\"]').click()"); pg.wait_for_timeout(300)
    ok("tap a day: the letter opens wide to read", "balance" in pg.inner_text("#tab-talk .mailread"))
    pg.screenshot(path=SH+"board_6b_letter.png"); ev("() => document.querySelector('#mailx').click()"); pg.wait_for_timeout(300)
    pg.screenshot(path=SH+"board_6_talk.png")
    # Events
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    evs = ev("() => [...document.querySelectorAll('#tab-live [data-ev]')].map(b => b.textContent.trim())"); ok("Events: a plain list, no times, The opening first (%s)" % evs, len(evs) == 11 and any(e.startswith("Journey") for e in evs) and evs[0].startswith("The opening") and not any(':' in e for e in evs))
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300)
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.getAttribute('data-stage'))"); ok("Tribal: Bring them in is back, first (Tom, 2026-12-08: an event carries its own moves) (%s)" % st, st[:3] == ['in', 'light', 'talk'])   # (the fire-lighting ceremony, 2026-12-14)
    pg.screenshot(path=SH+"board_7_events.png")
    # moving is Move: send everyone to Tribal Council from Tribes; there they line up on their marks
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    for i in range(len(tribes)): pg.click("#tab-cast [data-tt='%d']" % i); pg.wait_for_timeout(150)
    pg.click("#movego"); pg.wait_for_timeout(300); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(800)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300)
    for i in range(160):
        g = ev("() => CREWVIEW.gath()")
        if g and g['phase'] == 'locked': break
        pg.wait_for_timeout(250)
    ok("sent to Tribal with Move, they stand on their marks (%s)" % (g and g['phase']), g and g['phase'] == 'locked' and g['tribes'] >= 2, g)
    real = ev("() => CREWVIEW.people.filter(p => p.real).map(p => p.who)"); off = [m for m in (g['marks'] if g else []) if (m[1], m[2]) != (m[3], m[4]) and m[0] not in real]; ok("everyone is on their mark (%d off)" % len(off), not off, off[:4])
    pg.wait_for_timeout(600); pg.screenshot(path=SH+"board_9_marks.png")
    dots = ev("() => [...document.querySelectorAll('#tab-live .stb')].map(b => [b.getAttribute('data-stage'), b.disabled, b.classList.contains('done')])")
    ok("the step trail: Bring them in ticked (they are there), Talk open, the rest locked (%s)" % dots, dots[0][2] and [d[0] for d in dots].index('talk') == 2 and dots[2][1] is False and all(d[1] for d in dots[3:]) and not any(d[2] for d in dots[2:]))   # (Light the torches between: 2026-12-14)
    pg.click("#evtalkdone"); pg.wait_for_timeout(300)
    dots = ev("() => [...document.querySelectorAll('#tab-live .stb')].map(b => [b.getAttribute('data-stage'), b.disabled, b.classList.contains('done')])")
    ok("Done talking: Talk's dot is green and Vote opens, and is picked (%s)" % dots, dots[0][2] and not dots[1][1] and ev("() => document.querySelector('#tab-live .stb.on').getAttribute('data-stage')") == 'vote')
    pg.screenshot(path=SH+"board_9b_trail.png")
    for i in range(3):   # (Fire-making sits between Talk and Vote now: back a step until Talk is open again)
        ev("() => { if (!document.querySelector('#stepgo')) [...document.querySelectorAll('#tab-live .stb.done')].pop().click(); const g = document.querySelector('#stepgo'); g.click(); document.querySelector('#stepgo').click(); }"); pg.wait_for_timeout(300)
        if not ev("() => document.querySelector('#tab-live [data-stage=talk]').classList.contains('done')"): break
    ok("Back a step: Talk is not done again, Vote locks", ev("() => !document.querySelector('#tab-live [data-stage=talk]').classList.contains('done') && document.querySelector('#tab-live [data-stage=vote]').disabled"))
    pg.click("#evtalkdone"); pg.wait_for_timeout(300)
    ok("Done talking opens the vote: no Open-the-vote screen in between", ev("() => !document.querySelector('#evvote')"))
    ok("the vote opens with everyone", ev("() => document.querySelectorAll('#tab-live .send').length") >= 10)
    ok("Send home stays locked until the votes are read", ev("() => document.querySelector('#tab-live [data-stage=home]').disabled"))
    pg.screenshot(path=SH+"board_10_vote.png")
    w = ev("() => document.documentElement.scrollWidth"); ok("fits the phone (%d)" % w, w <= 390)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
