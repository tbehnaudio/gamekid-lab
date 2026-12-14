"""The journey dig on the player's own screen (Tom, 2026-12-11): on the sandbank the offer comes, risk your vote or keep it; risked, the
clock runs (top right); A at a pile digs it flat; the pile with the advantage gives the host's note; when the clock runs out with
nothing found, a LOST VOTE goes in the pack, one that cannot be put down or given away."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
o = "/home/claude/shots/journey/"; os.makedirs(o, exist_ok=True)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(600)
I = ev("() => window.SURVIVOR_PLAYS.ISLETS.sandbank"); X, Y = I["x"], I["y"]
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; }", [X, Y]); pg.wait_for_timeout(900)
ev("() => { window.__said = []; const ch = new BroadcastChannel('survivor-island'); ch.onmessage = e => { if (e.data && e.data.t === 'play') window.__said.push(e.data); }; }")
def put_crew(js):
    ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); """ + js + """
      localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", [X, Y]); pg.wait_for_timeout(800); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
check("the sandbank is sand to walk on", ev("([x, y]) => G.islandGround(x, y)", [X, Y]) == "s")
put_crew("""c.season = { tribes: [{ name: 'TRIBE 1', color: 9 }], cast: [{ name: 'YOU', tribe: 0 }] };
  c.jour = { id: 'j1', who: ['YOU'], game: 'dig', phase: 'offer', answers: {}, result: {}, t0: null, rope: [x - 20, y - 20, 40, 40] };
  [[1, 0, null], [5, 0, null], [1, 3, { type: 'advantage', name: 'ADVANTAGE', text: 'EXTRA VOTE' }], [-3, -2, null], [4, 4, null]].forEach(([dx, dy, h], k) => c.things.push({ id: 'jd' + k, kind: 'mound', map: 'world', x: x + dx, y: y + dy, need: 1, dig: true, jour: true, found: null, holds: h }));""")
pg.wait_for_timeout(1500)
check("the offer comes: risk your vote?", "Risk your vote" in str(ev("() => G.dlg && G.dlg.lines")) or ev("() => !!G.listUI"), ev("() => G.dlg && G.dlg.lines"))
for k in range(3):
    if ev("() => !!G.listUI"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(500)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("RISK MY VOTE: the answer goes to the host", any(m.get("what") == "answer" and m.get("answer") == "risk" for m in ev("() => window.__said")), ev("() => window.__said"))
put_crew("c.jour.answers = { YOU: 'risk' }; c.jour.phase = 'dig'; c.jour.t0 = Date.now();")
L.shot(o + "3_dig.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("A at a pile digs it flat (nothing in it)", ev("([x, y]) => (G.survivorCrew().things.find(t => t.x === x + 1 && t.y === y) || {}).dug", [X, Y]) == True)
L.shot(o + "4_dug.png")
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y: y + 2 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700)
pg.keyboard.press("z"); pg.wait_for_timeout(1200)
for k in range(3):
    if not ev("() => !!G.dlg"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("the pile with the advantage gives the host's note, and the host is told", any(f.get("name") == "ADVANTAGE" and "EXTRA VOTE" in f.get("text", "") for f in ev("() => G.S.flags.finds || []")) and any(m.get("result") == "won" for m in ev("() => window.__said")), [ev("() => G.S.flags.finds"), ev("() => window.__said")])
# a second journey: nothing found when the clock runs out
put_crew("c.jour = { id: 'j2', who: ['YOU'], game: 'dig', phase: 'dig', answers: { YOU: 'risk' }, result: {}, t0: Date.now() - 119000, rope: [x - 20, y - 20, 40, 40] };")
pg.wait_for_timeout(2500)
for i in range(10):
    if any(q.get("name") == "LOST VOTE" for q in ev("() => G.S.flags.finds || []")): break
    pg.wait_for_timeout(1000)
f = ev("() => G.S.flags.finds || []")
check("the clock runs out with nothing found: a LOST VOTE in the pack (%s)" % [q.get("name") for q in f], any(q.get("name") == "LOST VOTE" for q in f) and any(m.get("result") == "lost" for m in ev("() => window.__said")), f)
check("it cannot be put down: it is one of the finds, read only", all("take" not in q for q in f))
ev("([x, y]) => { G.ISLAND.go({ x: x - 17, y: y - 15 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(900); L.shot(o + "5_rope.png")
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
