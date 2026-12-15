"""The tools go home (Tom, 2026-12-07): no tool rack; a shared tool never leaves with a player; the host can go one past full in a crate."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frames = lambda: [f for f in pg.frames if 'survivor.html' in f.url]
    frame = lambda: [f for f in frames() if 'host=1' not in f.url][0]
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening && CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(600)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(500)
    # he carries the tribe's machete in his backpack and the pot in his hands, and a coconut
    frame().evaluate("() => { const f = G.S.flags; f.machete = 1; f.hand = 'pot'; f.coconut = 2; G.player.tx += 0; }"); pg.wait_for_timeout(600)
    frame().evaluate("() => { G.player.dir = G.player.dir === 'up' ? 'down' : 'up'; }"); pg.wait_for_timeout(2500)
    t = ev("() => CREWVIEW.toolsOf()"); ok("the host knows what tools ride with him", t and t["tools"] == {"machete": 1, "pot": 1}, t)
    tr = ev("() => { const t = CREWVIEW.toolsOf(); const g = window.G || document.querySelector('#game').contentWindow.G; const tribe = CREWVIEW.crew.season.tribes.find(q => q.name === t.tribe) || CREWVIEW.crew.season.tribes[0]; return g.islandBeach(tribe.camp); }")
    # he leaves the game for more than 30 seconds
    ev("() => CREWVIEW.gone()"); pg.wait_for_timeout(1500)
    g = ev("() => (CREWVIEW.crew.ground || []).filter(q => q.by === 'TRIBE').map(q => [q.item, q.x, q.y])")
    ok("gone 30 seconds: both tools lie at the tribe's landing, a step or two from it", sorted(x[0] for x in g) == ["machete", "pot"] and all(max(abs(x[1] - tr["x"]), abs(x[2] - tr["y"])) <= 4 for x in g), [g, tr])
    ok("on separate tiles", len(set((x[1], x[2]) for x in g)) == 2, g)
    f = frame().evaluate("() => { const f = G.S.flags; return [f.machete || 0, f.hand || null, f.coconut || 0]; }")
    ok("and they are out of his backpack and hands; the coconuts are not touched", f == [0, None, 2], f)
    ok("the note for his game is used up", ev("() => Object.keys(CREWVIEW.crew.homed || {}).length") == 0, ev("() => JSON.stringify(CREWVIEW.crew.homed)"))
    # out of the game: everything he holds leaves with him; the tribe's tool goes home
    frame().evaluate("() => { const f = G.S.flags; f.flint = 1; f.coconut = 3; f.bamboo = 2; f.moreIdols = 1; f.notes = ['x']; f.hand = 'wood'; }"); pg.wait_for_timeout(400)
    frame().evaluate("() => { G.player.dir = G.player.dir === 'up' ? 'down' : 'up'; }"); pg.wait_for_timeout(2500)
    who = ev("() => CREWVIEW.toolsOf().who"); ev("(w) => { const S = CREWVIEW.crew.season, p = CREWVIEW.people.find(q => q.who === w), c = p && p.cast; if (c) c.out = true; if (S) delete S.merged; CREWVIEW.strip(w); }", who); pg.wait_for_timeout(1500)   # out, as the read marks them (2026-12-15: being out is looked up)
    f = frame().evaluate("() => { const f = G.S.flags; return [f.flint || 0, f.coconut || 0, f.bamboo || 0, f.moreIdols || 0, (f.notes || []).length, f.hand || null, f.map || 0, (f.canteen || 0) + (f.canteen_f || 0)]; }")
    ok("out of the game: nothing is left on him (food, bamboo, idol, note, what was in his hands, map, canteen)", f == [0, 0, 0, 0, 0, None, 0, 0], f)
    g2 = ev("() => (CREWVIEW.crew.ground || []).filter(q => q.by === 'TRIBE').map(q => q.item).sort()")
    ok("and the tribe's flint went home to the landing with the others", g2 == ["flint", "machete", "pot"], g2)
    ok("nothing of his was scattered on the ground", ev("() => (CREWVIEW.crew.ground || []).filter(q => q.by !== 'TRIBE' && q.item !== 'flintrock').length") == 0, ev("() => JSON.stringify((CREWVIEW.crew.ground || []).filter(q => q.by !== 'TRIBE' && q.item !== 'flintrock'))"))
    # the host can go one past full in a crate; a player cannot
    r = ev("""() => { const g = window.G || document.querySelector('#game').contentWindow.G, B = g.survivorBox, c = { kind: 'crate', slots: [] }; ['coconut', 'coconut', 'bamboo', 'wood'].forEach(id => B.put(c, id, 1));
      const full = [B.room(c, 'fish'), B.hostRoom(c, 'machete')]; const went = B.hostPut(c, 'machete', 1), five = B.slots(c).length, again = B.put(c, 'fish', 1);
      B.take(c, 'coconut', 1); const four = B.slots(c).length, roomNow = B.room(c, 'fish'), s = { kind: 'sack', slots: [] }; return { full, went, five, again, four, roomNow, sackTool: B.hostRoom(s, 'machete'), sackFood: B.hostRoom(s, 'coconut') > 0 }; }""")
    ok("a full crate: no room for a player, one more for the host; it shows five; a player still cannot add", r["full"] == [0, 1] and r["went"] == 1 and r["five"] == 5 and r["again"] == 0, r)
    ok("one thing taken out: four again, and the extra spot does not come back", r["four"] == 4 and r["roomNow"] == 0, r)
    ok("a sack stays food only, for the host too", r["sackTool"] == 0 and r["sackFood"] is True, r)
    ok("no page errors", not errs, errs[:3])
    b.close()
print("FAILS", fails) if fails else print("ALL PASS")
