"""Knowledge locks on hiding places (Tom, 2026-12-11): what the host hides gives itself up only when the clue's condition is met (at night,
with a certain thing in your hands, facing a certain way); missed, the search is the same as an empty one."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => { const ch = G.map.t[y - r.y0] && G.map.t[y - r.y0][x - r.x0]; return ch === 's' || ch === 'g'; }; for (let q = 0; q < 40; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2].every(i => ok(x + i, y) && ok(x + i, y + 1) && ok(x + i, y - 1))) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; }", spot); pg.wait_for_timeout(800)
def crew(night):
    ev("""([x, y, night]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), h = night ? 9 : 3;
      c.season = { begun: true, begunAt: Date.now() - h * 3600000, cast: [], tribes: [], rules: {}, clock: { day: 7, night: 5, start: Date.now() - h * 3600000 } };
      if (!c.things.some(t => t.id === 'lockbush')) c.things.push({ id: 'lockbush', map: 'world', x: x + 1, y, kind: 'bush', holds: { type: 'note', text: 'YOU FOUND IT' }, need: 2, found: null, lock: { when: 'night', hand: 'machete' } });
      localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", [spot[0], spot[1], night]); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
found = lambda: ev("() => (G.survivorCrew().things.find(t => t.id === 'lockbush') || {}).found || null")
def shake(n):
    seen = []
    for k in range(n):
        pg.keyboard.press("z"); pg.wait_for_timeout(500)
        if ev("() => !!G.dlg"): seen.append(ev("() => JSON.stringify(G.dlg.lines || G.dlg).slice(0, 60)")); pg.keyboard.press("z"); pg.wait_for_timeout(400)
    return seen
crew(False)
s1 = shake(4)
check("by day, empty-handed: shaken, it finds nothing, as an empty bush does (%s)" % s1, found() is None and any("Nothing" in q for q in s1), [found(), s1])
crew(True); s2 = shake(4)
check("at night but without the machete: still nothing", found() is None, [found(), s2])
ev("() => { G.S.flags.hand = 'machete'; }"); crew(True); s3 = shake(4)
check("at night with the machete in hand: it gives up the note (%s)" % s3, found() is not None, [found(), s3])
# LANDMARKS (2026-12-11): placed by the host, never spawned; each can hide something
F = ev("() => { const F = window.SURVIVOR_CATALOG.FIXTURES; return ['ruin', 'canoe', 'tiki', 'wreck'].map(k => [k, F[k] && F[k].host, F[k] && F[k].hides]); }")
check("four landmarks the host can place, each a hiding place too (%s)" % F, all(q[1] and q[2] for q in F), F)
check("none on the map by themselves", not ev("() => G.survivorCrew().things.some(t => ['ruin', 'canoe', 'tiki', 'wreck'].includes(t.kind))"))
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(t => t.id !== 'lockbush'); c.things.push({ id: 'wreck1', map: 'world', x: x + 1, y, kind: 'wreck', holds: { type: 'note', text: 'EAST' }, need: 1, found: null }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", spot); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
lab = ev("() => { const P = G.player; return G.map.t[P.ty][P.tx + 1]; }")
os.makedirs("/home/claude/shots/landmarks", exist_ok=True); L.shot("/home/claude/shots/landmarks/wreck_night.png")
# all four by day, for the report
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')), h = 3; c.season.begunAt = c.season.clock.start = Date.now() - h * 3600000;
  [['ruin', -3, -2], ['canoe', 2, -2], ['tiki', -3, 2], ['wreck', 2, 2]].forEach(([k, dx, dy]) => c.things.push({ id: 'show_' + k, map: 'world', x: x + dx, y: y + dy, kind: k, holds: null, need: 1, found: null }));
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); ev("() => G.SURVIVOR_SCHEDULE && G.SURVIVOR_SCHEDULE.islandTurn && 0"); pg.wait_for_timeout(1500)
L.shot("/home/claude/shots/landmarks/all_day.png")
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(t => !String(t.id).startsWith('show_')); c.season.begunAt = c.season.clock.start = Date.now() - 9 * 3600000; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", spot); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
shake(3)
check("the host's shipwreck stands there (%s), and searching it finds the clue he hid" % lab, "wreck" in str(lab) and ev("() => (G.survivorCrew().things.find(t => t.id === 'wreck1') || {}).found") is not None, lab)
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
