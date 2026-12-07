"""The map frames the whole journey when groups travel (Tom's Tribal run, bug 14, 2026-12-04):
every moving piece and where it is going, in the part of the map the panel leaves, clear of the search bar and the panel's edge."""
from playwright.sync_api import sync_playwright
out="/home/claude/shots/tripframe_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    ev("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(800)
    def send(dest, how, who=None):
        ev("(w) => CREWVIEW.openMove(w || undefined)", who); pg.wait_for_timeout(500)
        m = {"own camp":"camp","challenge":"0","tribal council":"1"}[dest]
        ev("(m) => document.querySelector('#tab-cast [data-quick=\"' + m + '\"]').click()", m); pg.wait_for_timeout(300)
        ev("(h) => [...document.querySelectorAll('#tab-cast .seg button')].find(b => b.textContent.includes(h)).click()", how); pg.wait_for_timeout(250)
        pg.click("#gather")
    def inside(j, tol=6):
        s, R = j["scr"], j["room"]
        return s[0] >= R["side"] - tol and s[2] <= j["W"] - R["side"] + tol and s[1] >= R["top"] - tol and s[3] <= j["seen"] - R["bottom"] + tol
    def watch(tag, secs=45):
        bad = []; n = 0; shot = 0; phases = set()
        for k in range(secs * 2):
            pg.wait_for_timeout(500); j = ev("() => CREWVIEW.journey()"); tr = [g["phase"] for g in ev("() => CREWVIEW.boats().trips")]
            if not tr or all(t == 'there' for t in tr): break
            phases.update(tr)
            if j["box"] and not j["flying"]:
                n += 1
                if not inside(j): bad.append([k, tr, [round(v) for v in j["scr"]], j["seen"]])
                if shot < 4 and k % 6 == 2: pg.screenshot(path=out+"%s_%d.png" % (tag, shot)); shot += 1
        return bad, n, phases
    # 1. everyone to Tribal Council, by boat
    send("tribal council", "Cinematic"); bad, n, ph = watch("tribal")
    ok("to Tribal: the whole journey sits in the open part of the map at every stage (%d looks, stages %s)" % (n, sorted(ph)), n >= 6 and not bad, bad[:3])
    ok("to Tribal: it went through the boat ride", "boat" in ph, sorted(ph))
    pg.wait_for_timeout(2500)
    # 2. tribes leaving different islands at once: one tribe waits at the Challenge on Mana, the others are sent home to Tavua, then all are called to Tribal
    for k in range(4):
        if not ev("() => { const b = document.querySelector('[data-roam]'); if (b) b.click(); return !!b; }"): break
        pg.wait_for_timeout(400)
    send("own camp", "Snap", [1, 2]); pg.wait_for_timeout(1800); send("challenge", "Snap", [0]); pg.wait_for_timeout(1800)
    for k in range(4):
        if not ev("() => { const b = document.querySelector('[data-roam]'); if (b) b.click(); return !!b; }"): break
        pg.wait_for_timeout(400)
    isles = ev("() => { const ps = CREWVIEW.people.filter(p => p.cast); const ys = ps.map(p => p.y); return Math.max(...ys) - Math.min(...ys); }")
    ok("set up: the tribes stand far apart (%d tiles)" % isles, isles > 300, isles)
    send("tribal council", "Cinematic"); bad, n, ph = watch("apart")
    ok("leaving different islands at once: every group and where it is going stays in view (%d looks)" % n, n >= 6 and not bad, bad[:3])
    pg.wait_for_timeout(2500)
    # 3. home to each camp: at the end every tribe is in view, not only the first
    for k in range(4):
        if not ev("() => { const b = document.querySelector('[data-roam]'); if (b) b.click(); return !!b; }"): break
        pg.wait_for_timeout(400)
    send("own camp", "Cinematic"); bad, n, ph = watch("home")
    ok("home: the whole journey in view at every stage (%d looks)" % n, n >= 6 and not bad, bad[:3])
    pg.wait_for_timeout(3000); j = ev("() => CREWVIEW.journey()"); on = [c for c in j["cast"] if 0 <= c[0] <= j["W"] and 60 <= c[1] <= j["seen"]]
    ok("home: once they land, every tribe's camp is on the map (%d of %d players in view)" % (len(on), len(j["cast"])), len(j["cast"]) >= 17 and len(on) == len(j["cast"]), [len(on), len(j["cast"])]); pg.screenshot(path=out+"home_end.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
