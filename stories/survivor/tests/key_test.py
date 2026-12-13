"""Keys (Tom, 2026-12-12): "a little lock and key game where you find the key and then now you have the key and you're the only one who can go
down there"; a locked place gives up nothing without its own key, so pressing over and over does nothing; with it, one press. (From hide_lock_test.)
Knowledge locks on hiding places (Tom, 2026-12-11): what the host hides gives itself up only when the clue's condition is met (at night,
with a certain thing in your hands, facing a certain way); missed, the search is the same as an empty one."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
sys.path.insert(0, "/home/claude/gamekid-lab/stories/survivor/tests")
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
import mk
spot = mk.spot(pg, ev); ev("() => { G.player.dir = 'right'; G.S.flags.hand = null; }")
def put(things):
    ev("""(T) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); c.things = (c.things || []).filter(t => !/^k_/.test(t.id)).concat(T); c.ground = (c.ground || []).filter(g => !/^k_/.test(g.crew || ''));
      localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", things); pg.wait_for_timeout(900); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
found = lambda i: ev("(i) => (G.survivorCrew().things.find(t => t.id === i) || {}).found || null", i)
def shake(n):
    seen = []
    for k in range(n):
        pg.keyboard.press("z"); pg.wait_for_timeout(500)
        for j in range(4):
            if ev("() => !!G.dlg"): seen.append(ev("() => JSON.stringify(G.dlg.lines || G.dlg).slice(0, 60)")); pg.keyboard.press("z"); pg.wait_for_timeout(400)
    return seen
x, y = spot
# the locked bush ahead (east); the bush with its key behind (west)
put([{ "id": "k_lock", "map": "world", "x": x + 1, "y": y, "kind": "bush", "holds": { "type": "note", "text": "THE PRIZE" }, "need": 3, "found": None, "lock": { "key": "1" } },
     { "id": "k_keyb", "map": "world", "x": x - 1, "y": y, "kind": "bush", "holds": { "type": "key", "text": "It opens a bush to the east.", "key": "k_lock" }, "need": 2, "found": None }])
ev("() => { G.player.dir = 'right'; }"); s1 = shake(6)
check("a locked bush, no key: pressed again and again, it gives up nothing (button mashing does nothing)", found("k_lock") is None, s1)
ev("() => { G.player.dir = 'left'; }"); s2 = shake(4)
check("the key's bush gives up the key", found("k_keyb") is not None, s2)
# walk over to pick up what dropped: it lands on clear ground nearby; take it straight from the ground list
k = ev("() => { const g = G.survivorCrew().ground.find(q => q.item === 'key'); return g ? [g.x, g.y, g.key] : null; }")
check("the key lies on the ground and knows its hiding place", k and k[2] == "k_lock", k)
if k:
    for dx, dy, d in [(-1, 0, "right"), (1, 0, "left"), (0, -1, "down"), (0, 1, "up")]:
        ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; }", [k[0] + dx, k[1] + dy, d]); pg.wait_for_timeout(700)
        at = ev("() => { const w = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty); return [w.x, w.y]; }")
        if at == [k[0] + dx, k[1] + dy]: break
    shake(1)
kk = ev("() => (G.S.flags.finds || []).filter(n => n.item === 'key').map(n => n.key)")
if not kk:   # a key picked up by walking onto it
    kk = ev("() => (G.S.flags.finds || []).filter(n => n.item === 'key').map(n => n.key)")
check("picked up, the key is in the special space of the backpack", kk == ["k_lock"], [kk, ev("() => G.survivorPackSlots().filter(q => q.spec).map(q => q.icon)")])
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; }", spot); pg.wait_for_timeout(900)
s3 = shake(1); pg.wait_for_timeout(1500)
for j in range(4):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("with its key, one press opens the locked bush, and the key is used up", found("k_lock") is not None and not ev("() => (G.S.flags.finds || []).some(n => n.item === 'key')"), [found("k_lock"), s3, ev("() => { const P = G.player, r = G.map.world; return [r.x0 + P.tx, r.y0 + P.ty, P.dir]; }"), spot])
# the host hands a key straight into a backpack, and it knows which hiding place it opens (2026-12-12, 18:28)
ev("() => new BroadcastChannel('survivor-island').postMessage({ t: 'give', item: 'key', name: 'Key', find: { name: 'KEY', text: '', item: 'key', key: 'k_other' } })"); pg.wait_for_timeout(900)
for i in range(4):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(300)
gk = ev("() => (G.S.flags.finds || []).filter(n => n.item === 'key').map(n => n.key)")
check("a key the host gives lands in the backpack and opens its own place", gk == ["k_other"], gk)
check("no page errors", not errs, errs)
print("\nkeys: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
