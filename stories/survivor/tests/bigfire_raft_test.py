"""The big fire and the raft (Tom, 2026-12-08 and 2026-12-10). The big fire goes up on the fire pit: stones go in while the small fire keeps
burning; done, it cooks twice as fast and pays no more points. The raft is set in the shallows beside land: built, it can be stepped onto,
and fishing from it reaches the deep water (fish come twice as often, each a big one of 2)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/bigfire/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(250)
B = ev("() => Object.keys(G.SURVIVOR_BUILDS).filter(k => G.survivorStepOpen(k) && !G.SURVIVOR_BUILDS[k].plans)")   # the list shows a step only when it is next (2026-12-11)
def build(k):
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    for i in range(B.index(k)): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(110)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700)   # pick it, then place it in front
thing = lambda i: ev("(i) => { const c = G.survivorCrew().things.find(q => q.id === i); return c ? JSON.parse(JSON.stringify(c)) : null; }", i)
# THE BIG FIRE
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => { const ch = G.map.t[y - r.y0] && G.map.t[y - r.y0][x - r.x0]; return ch === 's' || ch === 'g'; }; for (let q = 0; q < 40; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2].every(i => ok(x + i, y) && ok(x + i, y + 1) && ok(x + i, y - 1))) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.stone = 0; }", spot); pg.wait_for_timeout(900)
ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), now = Date.now();
  c.things.push({ id: 'bf', kind: 'firepit', map: 'world', x: x + 1, y, holds: null, found: null, until: now + 7 * 3600000, wood: 0, food: [], scored: now, score: 0 });
  new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", spot); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(500)
check("the catalogue: the big fire is 30 stones, on the fire pit, no points", ev("() => G.SURVIVOR_BUILDS.bigfire") == {"name": "BIG FIRE", "needs": {"stone": 30}, "pts": 0, "on": "firepit", "sets": "big"})
build("bigfire"); close(); c = thing("bf")
print("   in front:", ev("() => { const P = G.player; return G.map.t[P.ty][P.tx + 1]; }"))
check("BIG FIRE placed on the fire pit: it starts going up, and the fire is still a fire pit", c and c["kind"] == "firepit" and c.get("up", {}).get("makes") == "bigfire" and not c.get("big"), c)
ev("() => { G.S.flags.stone = 10; }"); pg.wait_for_timeout(300)
hl = ev("() => G.SURVIVOR_VIEW && G.survivorHandLine ? G.survivorHandLine() : null")
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(800); close(); c = thing("bf")
lvl = ev("() => { const c = G.survivorCrew().things.find(q => q.id === 'bf'); return G.survivorFire.level(c, Date.now()); }")
check("10 stones in: 10 of 30, and the small fire still burns (level %s)" % lvl, c["up"]["got"].get("stone") == 10 and ev("() => G.S.flags.stone || 0") == 0 and lvl > 0, c["up"])
L.shot(o + "1_going_up.png")
ev("() => { G.S.flags.stone = 25; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close(); c = thing("bf")
check("the last 20: the big fire is built (it takes only what it needs)", c.get("big") is True and "up" not in c and c["kind"] == "firepit" and ev("() => G.S.flags.stone") == 5, [c.get("big"), ev("() => G.S.flags.stone")])
cook = ev("""() => { const c = G.survivorCrew().things.find(q => q.id === 'bf'), now = Date.now(), b = { need: 3600000, done: 0, last: now }; c.batch = b; const big = G.survivorFire.left(c, now); c.big = false; const small = G.survivorFire.left(c, now); c.big = true; delete c.batch; return [big, small]; }""")
check("it cooks twice as fast as the small fire (%s)" % cook, abs(cook[0] * 2 - cook[1]) < 1000, cook)
L.shot(o + "2_big.png")
# THE RAFT
sh = ev("""() => { const r = G.map.world, P = G.player, SH = ['w', 'v', 'vs', 'vw', 've']; for (let q = 1; q < 120; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = P.tx + dx, y = P.ty + dy, ch = G.map.t[y] && G.map.t[y][x]; if (!SH.includes(ch)) continue; for (const [ax, ay, d] of [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']]) { const lx = x + ax, ly = y + ay, lc = G.map.t[ly] && G.map.t[ly][lx]; if (lc === 's' || lc === 'g') { const w = G.ISLAND.where(G.mapId, lx, ly); return { land: [w.x, w.y], d, raft: [x, y] }; } } } return null; }""")
check("a shallow beside the sand", sh is not None, sh)
ev("(q) => { G.ISLAND.go({ x: q.land[0], y: q.land[1] }, 'TEST'); G.player.dir = q.d; const f = G.S.flags; const R = G.SURVIVOR_BUILDS.raft.needs; f.bamboo = R.bamboo; f.twine = R.twine; f.hand = null; }", sh); pg.wait_for_timeout(900)
build("raft"); close()
site = ev("() => { const t = G.survivorCrew().things.filter(c => c.kind === 'site' && c.makes === 'raft'); return t.length ? t[0].id : null; }")
check("the raft is marked out in the shallows", site is not None, site)
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close(); r = thing(site)
check("60 bamboo and 20 twine: the raft is built (3 camp points)", r and r["kind"] == "raft" and ev("() => (G.S.flags.bamboo || 0) + (G.S.flags.twine || 0)") == 0 and ev("() => G.SURVIVOR_BUILDS.raft.pts") == 3 and ev("() => G.SURVIVOR_BUILDS.raft.needs") == {"bamboo": 60, "twine": 20}, r)
w0 = ev("() => G.survivorFishWait()")
key = {"up": "ArrowUp", "down": "ArrowDown", "left": "ArrowLeft", "right": "ArrowRight"}[sh["d"]]
ev("(d) => { const P = G.player, w = G.map.world; G.S.flags.packAt = { map: 'world', x: w.x0 + P.tx, y: w.y0 + P.ty - 1 }; P.dir = d; }", sh["d"])   # (since 2026-12-12 the raft is ridden: backpack off, A facing it)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
on = ev("() => { const P = G.player, c = G.survivorCrew().things.find(q => q.kind === 'raft'); const w = G.ISLAND.where(G.mapId, P.tx, P.ty); return [w.x, w.y, c.x, c.y]; }")
check("backpack off, A facing it: onto the raft (%s)" % on, on[:2] == on[2:], on)
w1 = ev("() => G.survivorFishWait()")
check("in the shallows the raft fishes as the shore does (2026-12-13, 07:09: big fish only over the deep) (wait %s against %s)" % (w1, w0), abs(w1 - w0) < 1e-6, [w0, w1])
w2 = ev("""() => { const w = G.map.world, P = G.player; for (let y = 0; y < G.map.h; y++) for (let x = 0; x < G.map.w; x++) if (G.islandGround(w.x0 + x, w.y0 + y) === 'W' && G.survivorSwim.areaFor(w.x0 + x, w.y0 + y)) { const was = [P.tx, P.ty]; P.tx = x; P.ty = y; const v = G.survivorFishWait(); P.tx = was[0]; P.ty = was[1]; return v; } return null; }""")
check("paddled out over the dark deep: a fish twice as often (wait %s against %s)" % (w2, w0), w2 is not None and abs(w2 * 2 - w0) < 1e-6, [w0, w2])
L.shot(o + "3_raft.png")
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
