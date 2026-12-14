"""Fire-making (built 2026-12-13, batch 6): the phone game (strokes catch the tinder, shavings at the right pace climb the flame, the flag at the
rope), practice at the fire kit, a race opened by the host's GO with the rival's flame shown; the host's page takes the flames in and names the
winner, and runs a computer player's fire by itself. Minimum checks (Tom, 22:05)."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
PUT = """(p) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); Object.assign(c, p); if (p.ground) c.ground = (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').ground || []).concat(p.ground);
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.player.dir = 'down'; }"""
at = mk.spot(pg, ev)
ev(PUT, {"ground": [{"map": "world", "x": at[0], "y": at[1] + 1, "item": "firekit", "by": "HOST"}]}); pg.wait_for_timeout(900)
pg.keyboard.press("z"); pg.wait_for_timeout(600)
v = ev("() => { const v = G.survivorFireMake(); return v && { phase: v.phase, practice: v.practice }; }")
check("A at the fire kit opens practice, alone", v and v["phase"] == "spark" and v["practice"], v)
check("the kit is a place, never picked up", ev("() => G.S.flags.hand") is None)
for i in range(7): pg.keyboard.press("z"); pg.wait_for_timeout(330)
v = ev("() => { const v = G.survivorFireMake(); return v && [v.phase, v.tinder, v.sparks.length]; }")
check("good strokes throw sparks and catch the tinder: on to feeding (%s)" % v, v and v[0] == "feed", v)
L.shot("/home/claude/shots/firemake_spark.png")
f0 = ev("() => G.survivorFireMake().flame")
ev("() => G.survivorFireFeed()"); pg.wait_for_timeout(1900); ev("() => G.survivorFireFeed()"); f1 = ev("() => G.survivorFireMake().flame")
ev("() => G.survivorFireFeed()"); pg.wait_for_timeout(150); ev("() => G.survivorFireFeed()"); f2 = ev("() => G.survivorFireMake().flame")
check("a shaving at the right pace climbs; one too soon adds nothing (spamming smothers, 2026-12-14), and nothing puts it out (%s %s %s)" % (f0, f1, f2), f1 > f0 and f2 == f1, [f0, f1, f2])
ev("() => { const v = G.survivorFireMake(); v.flame = 0.999; v.lastFeed = performance.now() / 1000 - 3.4; }"); ev("() => G.survivorFireFeed()"); pg.wait_for_timeout(300)
check("the flame reaches the rope: the flag is up", ev("() => G.survivorFireMake().phase") == "done")
L.shot("/home/claude/shots/firemake_done.png")
pg.wait_for_timeout(3200)
check("practice closes and tells the time", ev("() => !G.survivorFireMake()"))
# a race: opened by the host's GO
ev("""() => { window.__fire = []; const bc = new BroadcastChannel('survivor-island'); bc.onmessage = e => { if (e.data && e.data.t === 'fire') window.__fire.push(e.data); }; }""")
me = ev("() => G.S.flags.me ? G.S.flags.me.name : 'YOU'")
ev(PUT, {"fireRace": {"who": [me, "ZED"], "flames": {"ZED": 0.4}, "t0": 0, "on": True, "won": None, "dur": {}}}); pg.wait_for_timeout(1500)
v = ev("() => { const v = G.survivorFireMake(); return v && [v.practice, v.rival]; }")
check("GO: the race opens by itself, the rival's flame at the top (%s)" % (v,), v and not v[0] and v[1]["name"] == "ZED" and abs(v[1]["flame"] - 0.4) < 1e-6, v)
L.shot("/home/claude/shots/firemake_race.png")
check("your flame goes to the host's page as it climbs", ev("() => window.__fire.length") > 0)
ev(PUT, {"fireRace": {"who": [me, "ZED"], "flames": {"ZED": 1}, "t0": 0, "on": False, "won": "ZED", "dur": {}}}); pg.wait_for_timeout(1200)
check("the rival wins: the screen closes", ev("() => !G.survivorFireMake()"))
check("no page errors (player)", not errs, errs)
# the host's page
if True:
    b = pg.context.browser
    pg2 = b.new_context(viewport={"width": 390, "height": 844}).new_page(); e2 = []; pg2.on("pageerror", lambda e: e2.append(str(e)[:200])); ev2 = pg2.evaluate
    pg2.goto("http://localhost:8811/survivor_crew.html"); pg2.wait_for_timeout(2200); ev2("() => localStorage.clear()"); pg2.reload(); pg2.wait_for_timeout(2800)
    pg2.click("#tools [data-tool=gear]"); pg2.wait_for_timeout(500)
    if ev2("() => document.body.classList.contains('shut')"): pg2.click("#tools [data-tool=gear]"); pg2.wait_for_timeout(500)
    ev2("() => document.querySelector('#demo').click()"); pg2.wait_for_timeout(2500)
    w = ev2("() => CREWVIEW.people.filter(p => p.cast).slice(0, 2).map(p => p.who)")
    ev2("(w) => { CREWVIEW.crew.fireRace = { who: w, flames: {}, t0: Date.now(), on: true, won: null, dur: {} }; CREWVIEW.fireIn(w[0], 0.5, false); CREWVIEW.fireIn(w[1], 1, true); }", w)
    R = ev2("() => CREWVIEW.fireRace()")
    check("the host's page takes the flames in; the first rope through wins (%s)" % R.get("won"), R["flames"][w[0]] == 0.5 and R["won"] == w[1] and not R["on"], R)
    check("the call box is on the host's page, the floor muted", ev2("() => !!document.querySelector('#callbtn') && !document.querySelector('#callbtn').classList.contains('live')"))
    pg2.click("#callbtn"); pg2.wait_for_timeout(200); pg2.click("#callfloor"); pg2.wait_for_timeout(200)
    check("Open the floor: everyone may talk", ev2("() => CREWVIEW.crew.call && CREWVIEW.crew.call.floor === true"))
    pg2.click("#callmute"); pg2.wait_for_timeout(200)
    n = w[0]; pg2.click("[data-call='%s']" % n); pg2.wait_for_timeout(200)
    check("Mute all, then the mic to one player", ev2("(n) => CREWVIEW.crew.call.floor === false && CREWVIEW.crew.call.open[n] === true && Object.keys(CREWVIEW.crew.call.open).length === 1", n))
    pg2.screenshot(path="/home/claude/shots/callbox.png")
    check("no page errors (host)", not e2, e2)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
