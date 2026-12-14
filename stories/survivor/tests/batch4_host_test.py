"""The build of 2026-12-13, 19:29 (batch 4), on the host's page: rest mode (away, the fire pays by where you rest, by the island clock);
the hammock pays at any hour; Break brings a hammock down and drops a roof's tarp beside its shelter. Minimum checks (Tom, 18:51)."""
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
    # rest mode on a stand-in real player
    r = ev("""() => { const SC = window.SURVIVOR_SCORE, H = window.SURVIVOR_HOST, C = CREWVIEW.crew, bot = CREWVIEW.people.find(q => q.cast && H.isBot(q));
      const p = { who: 'RZ', gameName: 'RZ', real: true, cast: {}, map: 'world', x: 4000, y: 2000, tribe: bot.tribe };
      const out = {}; out.bot = SC.restShare(bot, true);
      H.lastAlive.RZ = Date.now(); H.lastAct.RZ = Date.now(); out.on = SC.restShare(p, true);
      H.lastAct.RZ = Date.now() - 11 * 60000; out.idleNowhere = SC.restShare(p, true);
      H.lastAlive.RZ = 0; out.awayNowhere = [SC.restShare(p, true), SC.restShare(p, false)];
      (C.ground = C.ground || []).push({ map: 'world', x: 4000, y: 2000, item: 'mat', by: 'RZ' }); out.mat = [SC.restShare(p, true), SC.restShare(p, false)]; C.ground.pop();
      C.things.push({ id: 'chz', kind: 'chair', map: 'world', x: 4000, y: 2000 }); p.chair = { map: 'world', x: 4000, y: 2000 }; out.chair = [SC.restShare(p, true), SC.restShare(p, false)];
      C.things.find(q => q.id === 'chz').kind = 'hammock'; out.hammock = [SC.restShare(p, true), SC.restShare(p, false)]; out.inHammock = SC.inHammock(p);
      C.things = C.things.filter(q => q.id !== 'chz'); return out; }""")
    ok("a computer player counts as on: all (%s)" % r["bot"], r["bot"] == 1)
    ok("in the game: all; ten minutes with no button and nowhere to rest: nothing (%s, %s)" % (r["on"], r["idleNowhere"]), r["on"] == 1 and r["idleNowhere"] == 0)
    ok("away and nowhere to rest: nothing, night or day (%s)" % r["awayNowhere"], r["awayNowhere"] == [0, 0])
    ok("away on a mat: all at night, half by day (%s)" % r["mat"], r["mat"] == [1, 0.5])
    ok("away in a chair: half at night, all by day (%s)" % r["chair"], r["chair"] == [0.5, 1])
    ok("away in a hammock: all, night and day (%s)" % r["hammock"], r["hammock"] == [1, 1] and r["inHammock"])
    # Break: the hammock comes down, a tarp drops beside its shelter
    k = ev("""() => { const C = CREWVIEW.crew, h = CREWVIEW.people.find(q => q.cast && q.home).home, x = h.x + 3, y = h.y + 3;
      C.things.push({ id: 'hmz', kind: 'hammock', map: 'world', x, y, ends: [{ x: x - 2, y }, { x: x + 2, y }], gift: true });
      C.things.push({ id: 'shz', kind: 'shelter', map: 'world', x, y: y + 3, wear: { v: 0, t: Date.now(), tarp: Date.now() } });
      const g0 = (C.ground || []).length, bc = new BroadcastChannel('survivor-island'); bc.postMessage({ t: 'zorro', act: 'break', id: 'hmz' }); bc.postMessage({ t: 'zorro', act: 'break', id: 'shz' });
      return [x, y, g0]; }""")
    pg.wait_for_timeout(800)
    g = ev("""(k) => { const C = CREWVIEW.crew; return { hm: C.things.some(q => q.id === 'hmz'), sh: (C.things.find(q => q.id === 'shz') || {}).kind, items: (C.ground || []).slice(k[2]).map(q => [q.item, Math.max(Math.abs(q.x - k[0]), Math.abs(q.y - k[1]))]) }; }""", k)
    ok("Break brings the hammock down: rolled up on the ground where it hung (%s)" % g, not g["hm"] and any(i[0] == "hammock" and i[1] <= 1 for i in g["items"]), g)
    ok("Break takes the roof; its tarp lands beside the shelter", g["sh"] == "platform" and any(i[0] == "tarp" for i in g["items"]), g)
    ok("no page errors", not errs, errs)
    b.close()
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
