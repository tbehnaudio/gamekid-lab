"""Out of the game (Tom, 2026-12-15, 16:34 to 16:52): the host page clears the camp side the moment they are out; the player's own game
looks it up (outCheck): off the island everything goes; to the jury they keep their pack, tools go, idols and advantages EXPIRED, and
nothing can be given. Torches of anyone at Tribal come to the set by themselves, from a torch stand too."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    gf = lambda: [f for f in pg.frames if f.url.split('?')[0].endswith('/survivor.html') and 'host=1' not in f.url][0]
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    cid = ev("() => CREWVIEW.crew.season.cast[0].id")
    ev("(id) => { const m = document.querySelector('#me'); m.value = id; m.dispatchEvent(new Event('change')); }", cid); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    for i in range(60):
        if gf().evaluate("() => !!G.S && !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world && !G.inQueue()"): break
        gf().evaluate("() => { G.input.press('t:a', 'a'); setTimeout(() => G.input.release('t:a'), 90); }"); pg.wait_for_timeout(280)
    pg.wait_for_timeout(1200)
    me = gf().evaluate("() => G.S.flags.me ? G.S.flags.me.name : 'YOU'")
    G = lambda js, a=None: gf().evaluate(js, a)
    fill = "() => { const f = G.S.flags; f.fish = 2; f.coconut = 3; f.machete = 1; f.idol = 2; f.advantage = 1; f.outDone = null; f.hand = null; }"
    # ---- the host side: camp cleared the moment they are out
    ev("(n) => { const c = CREWVIEW.crew; c.mats = Object.assign(c.mats || {}, { [n]: { map: 'world', x: 10, y: 10 } }); c.packs = Object.assign(c.packs || {}, { [n]: { map: 'world', x: 11, y: 10 } }); c.ground = (c.ground || []).concat([{ map: 'world', x: 12, y: 10, item: 'idol', by: n }, { map: 'world', x: 13, y: 10, item: 'frond', by: n }]); c.things.push({ id: 'tstand', map: 'world', x: 14, y: 10, kind: 'torchstand', torches: [n, 'SOMEONE'], holds: null, found: null }); }", me)
    G(fill)
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.out = true; CREWVIEW.strip(n); }", me); pg.wait_for_timeout(1500)
    hs = ev("(n) => { const c = CREWVIEW.crew; return { mat: !!(c.mats || {})[n], pack: !!(c.packs || {})[n], idol: c.ground.some(g => g.by === n && g.item === 'idol'), frond: c.ground.some(g => g.by === n && g.item === 'frond'), stand: c.things.find(t => t.id === 'tstand').torches }; }", me)
    ok("out: their mat, set-down backpack and hidden idol are gone; a frond stays; their place in the stand is free (%s)" % hs, not hs["mat"] and not hs["pack"] and not hs["idol"] and hs["frond"] and hs["stand"] == ["SOMEONE"], hs)
    # ---- the player's game: off the island, everything goes
    gs = G("() => { G.survivorOut.outCheck(); const f = G.S.flags; return { mode: f.outDone, fish: f.fish, idol: f.idol, adv: f.advantage, machete: f.machete }; }")
    ok("off the island (out before the merge): the pack is burned, idol too (%s)" % gs, str(gs["mode"]).startswith("home|") and gs["fish"] == 0 and gs["idol"] == 0 and gs["adv"] == 0, gs)
    # ---- to the jury: keep the pack, tools go, powers EXPIRED, no giving
    G(fill)
    ev("(n) => { const S = CREWVIEW.crew.season, c = S.cast.find(q => q.name === n); S.merged = { at: Date.now(), from: [] }; c.jury = true; CREWVIEW.strip(n); }", me); pg.wait_for_timeout(1500)
    js = G("() => { G.survivorOut.outCheck(); const f = G.S.flags, sl = G.survivorPackSlots(), idol = sl.find(q => q.name === 'HIDDEN IDOL'); return { mode: f.outDone, fish: f.fish, coconut: f.coconut, idol: f.idol, machete: f.machete, says: idol ? idol.says : null }; }")
    ok("to the jury: they keep the fish, coconuts and idol; the machete (the tribe's) goes (%s)" % js, str(js["mode"]).startswith("jury|") and js["fish"] == 2 and js["coconut"] == 3 and js["idol"] == 2 and js["machete"] == 0, js)
    ok("the idol reads EXPIRED", js["says"] == "EXPIRED.", js["says"])
    gv = G("async () => { const g = G.survivorGive, sl = G.survivorPackSlots().find(q => q.give === 'idol'); let t = ''; const o = G.toast; G.toast = m => { t = m; }; const r = await g.giveFlow(g.giftOf(sl), false); G.toast = o; return [r, t]; }")
    ok("a juror cannot give anything back into the game (%s)" % gv, gv[0] is False and "JURY" in gv[1], gv)
    # ---- torches come to Tribal by themselves (the stand)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
