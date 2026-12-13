"""The build of 2026-12-13, 14:02 (batch 1), on the host's page: a new season's crates hold the shelter plans; plans a player logged off
with go back into the tribe's crate; day one's tree mail tells of them; computer players leave the shelter's platform to a tribe's real
players, and start their own only in a tribe of computer players."""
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
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    ev("() => { CREWVIEW.crew.season.botsMode = 'off'; }")
    S = ev("() => { const S = CREWVIEW.crew.season; return { start: S.rules.startItems, tribes: S.tribes.map(t => t.name), n: S.cast.length }; }")
    ok("a new season's tribes start with the shelter plans (%s)" % S["start"], "plans" in S["start"], S)
    cr = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'crate' && c.start != null).map(c => [c.start, c.slots.map(q => q[0])])")
    per = {}
    for t, sl in cr: per.setdefault(t, []).extend(sl)
    ok("at Begin every tribe's crate holds its plans, one set a tribe (%s)" % per, len(per) == len(S["tribes"]) and all(v.count("plans") == 1 for v in per.values()), per)
    ok("the machete, pot, flint and plans fill one crate of four", all(len(sl) == 4 for t, sl in cr), cr)
    mail = ev("() => (CREWVIEW.crew.season.talk || []).filter(q => q.kind === 'mail').map(q => [q.to, q.text])")
    ok("day one's tree mail is written for every tribe: the plans are in the crate, decide together (%s)" % (mail[:1],), len(mail) == len(S["tribes"]) and all("plans" in m[1] and "crate" in m[1] for m in mail), mail)
    # plans taken out and the holder gone: back into the crate
    r = ev("""() => { const H = window.SURVIVOR_HOST, S = CREWVIEW.crew.season, tr = S.tribes[0], c = CREWVIEW.crew.things.find(q => q.kind === 'crate' && q.start === 0);
      c.slots = c.slots.filter(q => q[0] !== 'plans'); const before = c.slots.length, g0 = (CREWVIEW.crew.ground || []).length; const went = H.layHome(tr, 'plans');
      return [before, went, c.slots.map(q => q[0]), (CREWVIEW.crew.ground || []).length - g0]; }""")
    ok("plans sent home go back into the tribe's crate, not onto the sand (%s)" % r, r[0] == 3 and r[1] is True and r[2].count("plans") == 1 and r[3] == 0, r)
    r2 = ev("""() => { const H = window.SURVIVOR_HOST, S = CREWVIEW.crew.season, tr = S.tribes[0], g0 = (CREWVIEW.crew.ground || []).length; const went = H.layHome(tr, 'machete'); return [went, (CREWVIEW.crew.ground || []).length - g0]; }""")
    ok("a machete sent home still lies at the landing, as before (%s)" % r2, r2 == [True, 1], r2)
    # the computer players and the platform
    b0 = ev("""() => { const B = window.SURVIVOR_BOTS, S = CREWVIEW.crew.season, p = CREWVIEW.people.find(q => q.cast && q.cast.tribe === 0 && B.isBot(q));
      const real = S.cast.filter(c => c.tribe === 0 && c.cpu === false).length, want = window.SURVIVOR_CATALOG.BOTS.brain.want;
      const only = id => id === 'platform', allBots = B.botNext(p, only);
      const c = S.cast.find(q => q.tribe === 0 && q !== p.cast); const was = c.cpu; c.cpu = false; const mixed = B.botNext(p, only); c.cpu = was;
      return { real, wants: want.includes('platform'), allBots, mixed }; }""")
    ok("a tribe of computer players only: one of them starts the shelter's platform, as before (%s)" % b0, b0["wants"] and (b0["real"] > 0 or b0["allBots"] == "platform"), b0)
    ok("a tribe with a real player: the computer players never start it", b0["mixed"] is None, b0)
    b1 = ev("""() => { const B = window.SURVIVOR_BOTS, p = CREWVIEW.people.find(q => q.cast && q.cast.tribe === 0 && B.isBot(q)), h = p.home || p;
      const c = { id: 'ag1', map: 'world', x: h.x + 1, y: h.y, kind: 'site', makes: 'platform', need: { bamboo: 20, frond: 30 }, got: {}, holds: null, found: null, by: 'TOM', agree: { TOM: true } };
      CREWVIEW.crew.things.push(c); const waiting = B.botProject(p); delete c.agree; const agreed = B.botProject(p); return [waiting ? waiting.id : null, agreed ? agreed.id : null]; }""")
    ok("a spot still being agreed is left alone; once agreed they help fill it (%s)" % b1, b1[0] != "ag1" and b1[1] == "ag1", b1)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
