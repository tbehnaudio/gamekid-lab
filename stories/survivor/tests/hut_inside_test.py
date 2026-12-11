"""Inside the hut, and mats that change hands (Tom, 2026-12-11, 08:39 to 09:06). A finished hut (walled and roofed) holds 13 mats inside,
several to a tile; whoever is on its tiles is out of sight. A platform still holds the one mat a tile it shows. A at any laid mat picks
it up: a stolen mat is the thief's. A backpack has one place for a mat. Whoever's mat was taken finds it gone."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/hut/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
BEDS = ev("() => window.SURVIVOR_CATALOG.TUNE.hut.beds")
check("the dial: a hut holds 13 inside", BEDS == 13, BEDS)
at = mk.spot(pg, ev)   # clear ground; the hero faces down
# a finished hut two tiles below him (three tiles, the middle one straight ahead after one step), and a walled platform beside it
ev("""([x, y]) => { const c = G.survivorCrew(), mkT = (id, dx, dy, kind, more) => Object.assign({ id, map: 'world', x: x + dx, y: y + dy, kind, holds: null, found: null, by: 'TEST' }, more || {});
  c.things.push(mkT('hut1', -1, 1, 'shelter', { walls: true, wear: { v: 0, t: Date.now() } }), mkT('hut1r', 0, 1, 'shelter', { of: 'hut1', n: 1 }), mkT('hut1r2', 1, 1, 'shelter', { of: 'hut1', n: 2 }));
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }""", at); pg.wait_for_timeout(500)
crew = lambda: ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
def others(n, tiles):   # n other players' mats, spread over the hut's tiles
    ev("""([n, T]) => { const c = G.survivorCrew(); c.mats = {}; for (let i = 0; i < n; i++) c.mats['P' + (i + 1)] = { map: 'world', x: T[i % T.length][0], y: T[i % T.length][1] }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }""", [n, tiles]); pg.wait_for_timeout(400)
HT = [[at[0] - 1, at[1] + 1], [at[0], at[1] + 1], [at[0] + 1, at[1] + 1]]
check("its tiles are inside: whoever stands on one is out of sight; open ground is not", ev("(T) => T.every(q => G.survivorInHut(q[0], q[1]))", HT) and not ev("(a) => G.survivorInHut(a[0], a[1])", at))
def lay():
    ev("() => { G.player.dir = 'down'; G.runScript(G.matMenu); }"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(900)
    said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); mk.close(pg, ev); return said
others(12, HT); ev("() => { const f = G.S.flags; f.mat = 1; f.matAt = null; f.mat2 = 0; f.hand = null; }")
said = lay(); n = ev("() => G.survivorHutMats('hut1').length")
check("with 12 mats in it already, mine goes in: 13, several to a tile", n == 13 and ev("() => !!G.S.flags.matAt") and "full" not in said, [n, said])
others(13, HT); ev("() => { const f = G.S.flags; f.mat = 1; f.matAt = null; G.syncIsland(); }")
said = lay()
check("with 13 in it the hut is full (%s)" % said, "full" in said and not ev("() => !!G.S.flags.matAt"), said)
# ---- the inside view is the hut's room now (2026-12-11): hut_room_test.py has the walking, the pillow on a mat and a mat picked up in it
others(5, HT); ev("() => { const f = G.S.flags; f.mat = 0; f.matAt = null; f.mat2 = 0; f.hand = null; G.player.dir = 'down'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("A at the hut takes you into its room: no list of beds any more", ev("() => !!G.survivorHut.now() && !G.survivorInsideNow"))
pg.screenshot(path=o + "4_inside.png")
ev("() => { const h = G.survivorHut.now(); h.S.x = G.survivorHut.room.door().x; h.S.y = G.survivorHut.room.H() - 1; }"); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(900)
check("and the doorway takes you out", not ev("() => !!G.survivorHut.now()"))
# ---- on open ground: another player's laid mat, a second mat while mine is laid, and my own mat taken
g = mk.spot(pg, ev)
ev("([x, y]) => { const c = G.survivorCrew(); c.mats.OTHER = { map: 'world', x, y: y + 1 }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); const f = G.S.flags; f.mat = 1; f.matAt = { map: 'world', x: x + 5, y }; f.mat2 = 0; }", g); pg.wait_for_timeout(500)
mk.press_a(pg, ev); c = crew()
check("my own mat laid elsewhere, A at another's mat on the ground: one press and I carry it besides (\"a mat on the ground, and ... one in their backpack\")", F("mat2") == 1 and "OTHER" not in c["mats"] and "OTHER" in c["matGone"], [F("mat"), F("mat2"), list(c["mats"])])
said = lay(); c = crew(); gl = ev("([x, y]) => G.survivorGround().filter(q => q.item === 'mat').map(q => [q.x - x, q.y - y])", g)
check("laying the one I carry: it is where I sleep now, and the one I had laid stays lying there, anyone's", F("mat2") == 0 and ev("([x, y]) => G.S.flags.matAt.x === x && G.S.flags.matAt.y === y + 1", g) and gl == [[5, 0]], [ev("() => G.S.flags.matAt"), gl])
ev("() => { const c = G.survivorCrew(); c.matGone = c.matGone || {}; c.matGone[G.survivorMe ? G.survivorMe() : 'YOU'] = Date.now(); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(1200)
check("someone takes my laid mat: I find it gone, and I have no mat", not ev("() => !!G.S.flags.matAt") and F("mat") == 0 and not ev("() => G.survivorHasMat()"), [ev("() => G.S.flags.matAt"), F("mat")])
check("no page errors", not errs, errs[:3])
print("\ninside the hut, and mats that change hands: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
