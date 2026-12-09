"""THE TEST SEASON (Tom, 2026-12-08). Computer players only, 26 game days, on a clock of its own. Writes out/data.json after every game day
and a picture of the first camp. Use: python3 run.py [days]"""
import time, json, sys, os
from playwright.sync_api import sync_playwright
DAYS = int(sys.argv[1]) if len(sys.argv) > 1 else 26
OUT = "/home/claude/season_run/out/"; H = 3600000
CLOCK = """(() => { const RD = Date; if (window === window.top) window.__vt = RD.now();
  function VD(...a) { if (!new.target) return new RD(window.top.__vt).toString(); return a.length ? new RD(...a) : new RD(window.top.__vt); }
  VD.now = () => window.top.__vt; VD.UTC = RD.UTC; VD.parse = RD.parse; VD.prototype = RD.prototype; window.Date = VD; })();"""
HOUR = """() => { const C = CREWVIEW.crew, S = C.season, now = Date.now(), SF = document.querySelector('#game').contentWindow.G.survivorFire, bots = CREWVIEW.bots();
  return S.tribes.map((t, i) => { const mine = bots.filter(q => q.tribe === i), jobs = {}; mine.forEach(q => { const k = q.job ? q.job.split(' ')[0] : (q.off ? 'off' : 'idle'); jobs[k] = (jobs[k] || 0) + 1; });
    const fires = C.things.filter(c => c.kind === 'firepit' && mine.some(q => Math.abs(q.home.x - c.x) + Math.abs(q.home.y - c.y) < 30));
    return { jobs, lit: fires.some(f => f.until > now) ? 1 : 0, lvl: Math.max(0, ...fires.map(f => SF ? SF.level(f, now) : 0)), empty: mine.filter(q => q.belly === 0).length }; }); }"""
DAY = """() => { const C = CREWVIEW.crew, S = C.season, now = Date.now(), bots = CREWVIEW.bots(), src = CREWVIEW.scoreSources(), G = document.querySelector('#game').contentWindow.G;
  return S.tribes.map((t, i) => { const mine = bots.filter(q => q.tribe === i), names = mine.map(q => q.who), cast = S.cast.filter(c => names.includes(c.name)), h = mine[0].home, near = o => o.map === 'world' && Math.abs(o.x - h.x) < 70 && Math.abs(o.y - h.y) < 70;
    const pts = {}; src.forEach(q => { const who = q.key.split(':')[1]; if (q.tribe === t.name || names.includes(who)) pts[q.cat] = (pts[q.cat] || 0) + q.v; });
    const deeds = {}; cast.forEach(c => Object.keys(c.deeds || {}).forEach(k => { deeds[k] = (deeds[k] || 0) + c.deeds[k]; }));
    const built = {}, sites = []; C.things.forEach(c => { if (!near(c)) return; if (c.kind === 'site') sites.push([c.makes, c.got || {}, c.need]); else built[c.kind] = (built[c.kind] || 0) + 1; });
    const lying = {}; (C.ground || []).forEach(g => { if (near(g)) lying[g.item] = (lying[g.item] || 0) + 1; });
    const packs = {}; cast.forEach(c => Object.keys((c.bot && c.bot.pack) || {}).forEach(k => { if (c.bot.pack[k] > 0) packs[k] = (packs[k] || 0) + c.bot.pack[k]; }));
    const wood = C.things.filter(c => near(c) && (c.kind === 'woodrack' || c.kind === 'firepit')).reduce((a, c) => a + (c.wood || 0), 0);
    const camp = G.survivorWater ? G.survivorWater(h.x, h.y) : ''; let shoalFish = 0; Object.keys(C.shoals || {}).forEach(k => { if (k.indexOf(camp + ':') === 0) shoalFish += C.shoals[k][0] * 6 + C.shoals[k][1]; });
    return { name: t.name, shoalFish, stock: CREWVIEW.simStock(i), belly: mine.map(q => q.belly), thirst: mine.map(q => q.thirst == null ? null : q.thirst), pts, deeds, built, sites, lying, packs, wood, mats: cast.filter(c => c.bot && c.bot.matAt).length }; }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); cx.add_init_script(CLOCK); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    # as a host would set it up: a machete and a pot a tribe (the show's standing kit)
    ev("() => { CREWVIEW.fillAll(); CREWVIEW.crew.season.rules.startItems = ['machete', 'pot']; const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    setup = ev("""() => { const C = CREWVIEW.crew, S = C.season, bots = CREWVIEW.bots(); /* (no fire pit is given since 2026-12-09: a tribe rings its own) */
      return { tribes: S.tribes.map(t => t.name), cast: S.cast.map(c => ({ name: c.name, tribe: c.tribe, style: c.style || null, dials: c.dials })), ground: (C.ground || []).map(g => g.item), cat: (() => { const R = window.SURVIVOR_CATALOG.RESOURCES, o = {}; Object.keys(R).forEach(k => { o[k] = { n: R[k].camp.n, gives: R[k].gives }; }); return o; })(), builds: window.SURVIVOR_CATALOG.BUILDS, home: bots[0].home }; }""")
    data = {"setup": setup, "days": [], "hours": [], "started": time.strftime("%H:%M"), "of": DAYS, "state": "running", "errs": []}
    def save(): json.dump(data, open(OUT + "data.tmp", "w")); os.replace(OUT + "data.tmp", OUT + "data.json")
    data["days"].append({"day": 0, "tribes": ev(DAY), "took": 0}); save()
    for d in range(1, DAYS + 1):
        t0 = time.time(); hrs = []
        for h in range(24):
            ev("(ms) => CREWVIEW.simRun(ms)", H); hrs.append(ev(HOUR))
        data["hours"].append(hrs)
        day = {"day": d, "tribes": ev(DAY), "took": round(time.time() - t0)}
        try:
            ev("([x, y]) => CREWVIEW.showTile(x, y, 2.2)", [setup["home"]["x"], setup["home"]["y"]]); pg.wait_for_timeout(900); pg.locator("#map").screenshot(path=OUT + "day_%02d.png" % d); day["shot"] = True
        except Exception as e: day["shot"] = False; data["errs"].append(str(e)[:200])
        data["days"].append(day); data["errs"] = (data["errs"] + errs)[-10:]; save(); print("day", d, day["took"], "s", flush=True)
    data["state"] = "done"; data["ended"] = time.strftime("%H:%M"); save()
    json.dump(ev("() => ({ crew: CREWVIEW.crew, bots: CREWVIEW.bots() })"), open(OUT + "crew_end.json", "w"))   # the whole crew list as it ended, to look into anything odd
