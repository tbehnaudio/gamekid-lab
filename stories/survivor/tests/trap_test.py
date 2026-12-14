"""The fish trap (Tom, 2026-12-10, 01:25 to 01:37): set on the shore beside the water; catches with nobody there; holds 2; the first fish
after a third of a game day, the second two thirds after that; worn out after 8 fish it is a heap to put right for half its price; its fish
pay whoever empties it as doer points."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/trap/"; os.makedirs(o, exist_ok=True); fails = []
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
B = ev("() => G.SURVIVOR_BUILDS.trap"); T = ev("() => window.SURVIVOR_CATALOG.TUNE.trap"); ids = ev("() => Object.keys(G.SURVIVOR_BUILDS).filter(k => G.survivorStepOpen(k) && !G.SURVIVOR_BUILDS[k].plans)")
check("FISH TRAP is on the BUILD list from the start: 4 bamboo, 8 twine (C)", B and B["needs"] == {"bamboo": 4, "twine": 8} and B["shore"], B)
check("its dials: first fish after a third of a day, the second two thirds after; 8 fish before it wears out; mended for half", T == {"gaps": [0.33, 0.67], "lasts": 8, "mend": 0.5}, T)
# a shallows tile close to shore, with plain sand to its left to stand on (Tom, 11:11: the trap goes "in the water. Close to shore. Not on the beach")
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, at = (x, y) => { const row = G.map.t[y - r.y0]; return row && row[x - r.x0]; }, plain = (x, y) => { const t = at(x, y); return typeof t === 'string' && 'sg'.includes(t); };
  for (let q = 0; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (['w', 'v', 'vs', 'vw', 've'].includes(at(x, y)) && plain(x - 1, y) && plain(x - 2, y) && plain(x - 3, y) && plain(x - 4, y)) return [x, y]; } return null; }""")
check("found a beach to test on", spot is not None, spot)
ev("([x, y]) => { G.ISLAND.go({ x: x - 1, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.bamboo = 4; f.twine = 8; f.fish = 0; f.doer = null; }", spot); pg.wait_for_timeout(900)
ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
for k in range(ids.index("trap")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
pg.keyboard.press("z"); pg.wait_for_timeout(600); ok1 = ev("() => G.survivorPlacing()")
check("in the shallows close to shore the marker is green", ok1 and ok1["ok"] is True, ok1)
pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(1200); close()
c = ev("([x, y]) => { const c = G.survivorCrew().things.find(q => q.x === x && q.y === y); return c ? { kind: c.kind, t: c.t, wear: c.wear } : null; }", spot)
check("4 bamboo and 8 twine in: the trap is set, its clock started", c and c["kind"] == "trap" and c["t"] > 0 and c["wear"] == 0, c)
tile = lambda: ev("([x, y]) => { const r = G.map.world, t = G.map.t[y - r.y0][x - r.x0]; return t.slice(t.indexOf('+') + 1); }", spot)
ago = lambda days: ev("([x, y, d]) => { const c = G.survivorCrew().things.find(q => q.x === x && q.y === y); c.t = Date.now() - d * G.SURVIVOR_DAY_MS; return G.survivorTrapFish(c); }", [spot[0], spot[1], days])
m = 0.5 if ev("([x, y]) => !!G.survivorShoalAt(x, y)", spot) else 1   # a trap on a shoal fills twice as fast (SHOAL.fast): the test beach may have one
check("a quarter of a day: nothing yet (%s)" % m, ago(0.25 * m) == 0)
check("half a day: one fish", ago(0.5 * m) == 1)
check("a whole day: two, and no more however long it waits", ago(1.01 * m) == 2 and ago(5) == 2)
ago(0.5 * m); pg.wait_for_timeout(3500); t1 = tile(); L.shot(o + "1_one_fish.png")
check("the picture shows the fish in it", t1 == "trap_1", t1)
ago(1.1); ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1000); close()
check("A: both fish into the backpack, the trap empty and its clock started again", ev("() => G.S.flags.fish") == 2 and ago(0) == 0, ev("() => G.S.flags.fish"))
check("they pay the one who emptied it: two fish of doer points", (ev("() => G.S.flags.doer") or {}).get("fish") == 2, ev("() => G.S.flags.doer"))
ev("([x, y]) => { G.survivorCrew().things.find(q => q.x === x && q.y === y).wear = 7; }", spot); ago(1.1); ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1200); close()
c = ev("([x, y]) => { const c = G.survivorCrew().things.find(q => q.x === x && q.y === y); return { kind: c.kind, makes: c.makes || null, heap: !!c.heap, need: c.need || null }; }", spot); L.shot(o + "2_worn.png")
check("the eighth fish wears it out: a heap, put right for half its price (2 bamboo, 4 twine)", c == {"kind": "site", "makes": "trap", "heap": True, "need": {"bamboo": 2, "twine": 4}}, c)
ev("() => { const f = G.S.flags; f.bamboo = 2; f.twine = 4; G.player.dir = 'right'; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(1200); close()
c = ev("([x, y]) => { const c = G.survivorCrew().things.find(q => q.x === x && q.y === y); return { kind: c.kind, wear: c.wear, fish: G.survivorTrapFish(c) }; }", spot)
check("mended: a trap again, as good as new", c == {"kind": "trap", "wear": 0, "fish": 0}, c)
# on the beach it cannot be set
inl = ev("""([x0, y0]) => { const r = G.map.world, sea = t => 'WKLRwe'.includes(t), plain = (x, y) => { const row = G.map.t[y - r.y0], t = row && row[x - r.x0]; return typeof t === 'string' && 'sg'.includes(t); }, dry = (x, y) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (sea(G.islandGround(x + dx, y + dy))) return false; return true; };
  for (let q = 0; q < 40; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (plain(x, y) && plain(x + 1, y) && dry(x, y)) return [x, y]; } return null; }""", spot)
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y }, 'TEST'); G.player.dir = 'left'; const f = G.S.flags; f.bamboo = 4; f.twine = 8; }", inl); pg.wait_for_timeout(800)
ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
for k in range(ids.index("trap")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
pg.keyboard.press("z"); pg.wait_for_timeout(600); ok2 = ev("() => G.survivorPlacing()"); L.shot(o + "3_inland.png")
check("on dry land the marker is red (not on the beach)", ok2 and ok2["ok"] is False, ok2)
pg.keyboard.press("x"); pg.wait_for_timeout(500); close()
check("no page errors in the game", not errs, errs)
L.close()
print("FAILS:", fails)
