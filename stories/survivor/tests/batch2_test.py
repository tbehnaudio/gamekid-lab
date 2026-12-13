"""The build of 2026-12-13, 17:17 (batch 2): events always close. A player on a journey is where they are ("On a journey"): a challenge's
bring-in leaves them behind and lists why; the host may tap them in; when the challenge sends everyone home, they go back to the sandbank,
the rest to camp. Exile's and the Journey's stages leave no tick standing while someone is away."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(3000)
    ev("() => { CREWVIEW.crew.season.botsMode = 'off'; }")
    E = "CREWVIEW.events2"
    st = ev("() => { const E = window.SURVIVOR_EVENTS; return { stand: E.STANDINGS.journey, ch: E.EVENTS.find(e => e.id === 'challenge').leaves, ex: E.EVENTS.find(e => e.id === 'exile').stages.map(s => s.doneWhen || null), jo: E.EVENTS.find(e => e.id === 'journey').stages.map(s => s.doneWhen || null) }; }")
    ok("a new standing, On a journey; a challenge, Tribal, a swap and the merge leave it behind (%s)" % st, st["stand"] == "On a journey" and "journey" in st["ch"], st)
    ok("Exile and the Journey: no stage stays ticked while someone is away (%s)" % st, all(x in (None, "never") for x in st["ex"] + st["jo"]), st)
    who = ev("() => { const ps = CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0); return [ps[0].who, ps[1].who]; }")
    ev("(w) => CREWVIEW.events2.jourSend([w[0]], 'dig')", who); pg.wait_for_timeout(500)
    s = ev("(w) => CREWVIEW.standOf(w[0])", who)
    ok("sent on a journey: their standing is On a journey (%s)" % s, s == "journey", s)
    call = ev("(w) => { const c = CREWVIEW.events2.evCall('challenge', 'all'); return { left: c.left.map(o => [o.p.who, o.why]), inWho: c.who.some(p => p.who === w[0]) }; }", who)
    ok("a challenge's bring-in leaves them behind, and says why (%s)" % call["left"], [who[0], "On a journey"] in call["left"] and not call["inWho"], call)
    ev("(w) => { CREWVIEW.events2.evAdd.add(w[0]); }", who)
    call = ev("(w) => { const c = CREWVIEW.events2.evCall('challenge', 'all'); return c.who.some(p => p.who === w[0]); }", who)
    ok("the host taps them in: they come", call is True, call)
    for i in range(60):   # the boat to the sandbank lands first (a group still travelling is not sent anywhere)
        if ev("() => CREWVIEW.events2.trips().every(g => g.phase === 'there' || g.phase === 'roam')"): break
        pg.wait_for_timeout(1000)
    # home or back: the journeyer back to the sandbank, the other to camp
    r = ev("""(w) => { const ps = [CREWVIEW.person(w[0]), CREWVIEW.person(w[1])], E = CREWVIEW.events2, before = E.trips().length; E.homeOrBack(ps, true, 'test');
      const t = E.trips().slice(before).map(g => [g.name, g.list.map(o => o.p.who)]); return { t, away: E.awayDest(ps[0]) && E.awayDest(ps[0]).name, home: E.awayDest(ps[1]) }; }""", who)
    ok("sent home after the challenge: the journeyer goes back to the sandbank, the other to camp (%s)" % r["t"], r["away"] == "The sandbank" and r["home"] is None and any(n == "The sandbank" and who[0] in l for n, l in r["t"]) and not any(who[1] in l and n == "The sandbank" for n, l in r["t"]), r)   # (the other is already at camp: no boat needed)
    ok("their journey waited: still on it", ev("(w) => CREWVIEW.standOf(w[0])", who) == "journey")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
