"""One fire pays a tribe (Tom, 2026-12-08, by voice: "it doesn't matter how many fires you put down, you only get points for one"; paying every
lit fire "is a way of farming"). Of a tribe's lit fires the one at the highest level pays, moment by moment; the others pay nothing."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    H = 3600000
    # the camp's own fire, and a second one beside it; both burning high for a long time, both as they were two hours ago
    info = ev("""() => { const C = CREWVIEW.crew, now = Date.now(), H = 3600000, at = CREWVIEW.whereIs(C.season.cast[0].name);
      C.things = C.things.filter(c => c.kind !== 'firepit'); const f = { id: 'first' + now, kind: 'firepit', map: 'world', x: at.x + 1, y: at.y + 1, wood: 0 }; C.things.push(f);
      f.until = now + 30 * H; f.until0 = f.until; f.since = now - 5 * H; f.scored = now; f.score = 0;
      const g = Object.assign({}, f, { id: 'second' + now, x: f.x + 2 }); C.things.push(g);
      const s = CREWVIEW.scoreSources().filter(q => q.cat === 'fire'), mine = s.find(q => q.fires === 2); return { n: C.things.filter(c => c.kind === 'firepit').length, mine }; }""")
    ok("a camp with two lit fires is one line in the score, not two", info and info["mine"] and info["mine"]["fires"] == 2, info)
    ok("it earns 3 an hour (the top level), not 6", info["mine"]["rate"] == 3, info["mine"])
    tribe = info["mine"]["key"][len("fire:"):]   # (2026-12-12: a tribe is its colour, "c"+colour, in the score)
    v = ev("""(n) => { const C = CREWVIEW.crew, L = C.season.firePaid[n], v0 = L.v; L.t -= 2 * 3600000; const v1 = CREWVIEW.scoreSources().find(q => q.key === 'fire:' + n).v; return [v0, v1]; }""", tribe)
    ok("two hours with both fires high pay 6 points, the one fire's worth", abs((v[1] - v[0]) - 6) < 0.01, v)
    # the big one burns low while the little one is high: the higher level pays
    v = ev("""(n) => { const C = CREWVIEW.crew, now = Date.now(), H = 3600000, fs = C.things.filter(c => c.kind === 'firepit' && c.map === 'world'), mine = fs.filter(c => String(c.id).indexOf('second') === 0 || fs.some(q => String(q.id).indexOf('second') === 0 && Math.abs(q.x - c.x) === 2 && q.y === c.y));
      mine[0].until = now + 1 * H; mine[0].until0 = mine[0].until; mine[0].since = now - 5 * H;
      const L = C.season.firePaid[n], v0 = L.v; L.t = now - 0.5 * H; const s = CREWVIEW.scoreSources().find(q => q.key === 'fire:' + n); return [v0, s.v, s.rate, s.lvl]; }""", tribe)
    ok("one fire low, the other high: the high one pays (3 an hour, 1.5 for the half hour)", v[2] == 3 and abs((v[1] - v[0]) - 1.5) < 0.01, v)
    # both out: nothing
    v = ev("""(n) => { const C = CREWVIEW.crew, now = Date.now(), H = 3600000; C.things.forEach(c => { if (c.kind === 'firepit') { c.until = now - 9 * H; c.until0 = c.until; c.since = now - 10 * H; } });
      const L = C.season.firePaid[n], v0 = L.v; L.t = now - 2 * H; const s = CREWVIEW.scoreSources().find(q => q.key === 'fire:' + n); return [v0, s.v, s.rate]; }""", tribe)
    ok("every fire out: nothing is earned", v[2] == 0 and abs(v[1] - v[0]) < 0.001, v)
    # a fire that was high and has since been let go out part way through the stretch is paid only for the time it burned
    v = ev("""(n) => { const C = CREWVIEW.crew, now = Date.now(), H = 3600000, f = C.things.find(c => c.kind === 'firepit' && c.map === 'world' && String(c.id).indexOf('second') === 0);
      f.until = now - 1 * H; f.until0 = f.until; f.since = now - 10 * H;                 // it went out an hour ago; the two hours before that it stood at low (under a third left)
      const L = C.season.firePaid[n], v0 = L.v; L.t = now - 3 * H; const s = CREWVIEW.scoreSources().find(q => q.key === 'fire:' + n); return [v0, s.v]; }""", tribe)
    ok("a fire that went out an hour ago: paid for the two hours it still burned, at low (2 points)", abs((v[1] - v[0]) - 2) < 0.01, v)
    ok("no page errors", not errs, errs[:2]); b.close()
print("\n%d FAILED: %s" % (len(fails), fails) if fails else "\nALL PASS")
