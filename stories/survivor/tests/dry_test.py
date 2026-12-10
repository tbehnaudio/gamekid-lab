"""The drying rack (Tom, 2026-12-10, 01:56): raw fish hung on it dry by themselves in about a game day; a dried fish is worth three quarters
of a cooked one (raw 1, dried 1.5, cooked 2) and is eaten anywhere. Fish only; it holds 4."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/dry/"; os.makedirs(o, exist_ok=True); fails = []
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
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(300)
B = ev("() => G.SURVIVOR_BUILDS.dryrack"); FD = ev("() => window.SURVIVOR_CATALOG.THINGS.fish.food")
check("DRYING RACK is on the BUILD list (6 bamboo, 2 twine, holds 4: C)", B and B["needs"] == {"bamboo": 6, "twine": 2} and B["holds"] == 4, B)
check("a fish: raw 1, dried 1.5, cooked 2", FD["raw"] == 1 and FD["dried"] == 1.5 and FD["cooked"] == 2, FD)
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, plain = (x, y) => { const row = G.map.t[y - r.y0], t = row && row[x - r.x0]; return typeof t === 'string' && 'sg'.includes(t); };
  for (let q = 0; q < 30; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (plain(x, y) && plain(x + 1, y)) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.fish = 5; f.fish_d = 0; }", spot); pg.wait_for_timeout(900)
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); c.things.push({ id: 'dr', kind: 'dryrack', map: 'world', x: x + 1, y, holds: null, found: null, fish: [] }); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900)
rack = lambda: ev("() => (G.survivorCrew().things.find(q => q.id === 'dr').fish || []).length")
tile = lambda: ev("([x, y]) => { const r = G.map.world, t = G.map.t[y - r.y0][x + 1 - r.x0]; return t.slice(t.indexOf('+') + 1); }", spot)
pg.keyboard.press("z"); pg.wait_for_timeout(900); close(); L.shot(o + "1_hung.png")
check("A with 5 raw fish: 4 hang (it holds 4), one kept", rack() == 4 and ev("() => G.S.flags.fish") == 1 and tile() == "dryrack_4", [rack(), ev("() => G.S.flags.fish"), tile()])
pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close()
check("nothing dry yet: it says how long", "Fish drying: 4 of 4" in said and "hour" in said, said)
ev("() => { const c = G.survivorCrew().things.find(q => q.id === 'dr'); c.fish[0] -= 1.01 * G.SURVIVOR_DAY_MS; c.fish[1] -= 1.01 * G.SURVIVOR_DAY_MS; }")
pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
check("a day on: the two that have dried come down, two still hang", ev("() => G.S.flags.fish_d") == 2 and rack() == 2, [ev("() => G.S.flags.fish_d"), rack()])
ev("() => { G.S.flags.belly = { v: 0, t: Date.now(), fed: 0 }; G.runScript(() => G.survivorEat('fish_d')); }"); pg.wait_for_timeout(900); close()
check("a dried fish eaten on an empty belly fills it to 1.5 (three quarters of a cooked one)", ev("() => G.survivorStep()") == 1.5 and ev("() => G.S.flags.fish_d") == 1, [ev("() => G.survivorStep()"), ev("() => G.S.flags.fish_d")])
check("no page errors in the game", not errs, errs)
L.close()
print("FAILS:", fails)
