"""The build of 2026-12-13, 07:27 (the call of 06:56 to 07:26), in the player's game:
hold A2 puts the hand thing in the backpack (a spear's fish first); the backpack going on takes fish before the spear; set down in the
shallows it lies there, over the blue it sinks; the raft's big fish only over the dark deep; the full spear shown, not said; one school
by the wall clock; and Zorro's sword: a player can't pick it up; his swing tells the host's page to break or knock."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/call0727/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
def boot(url):
    L = Lab(url, phone=True); pg = L.pg; ev = L.ev
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
    for i in range(60):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
    pg.wait_for_timeout(1200)
    return L, pg, ev, errs
def hold_q(pg, ms=450):
    pg.keyboard.down("q"); pg.wait_for_timeout(ms); pg.keyboard.up("q"); pg.wait_for_timeout(350)

L, pg, ev, errs = boot("survivor.html")
pos = lambda: ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; }")
ev("() => { G.ISLAND.go({ x: 4480, y: 2560 }, false); }"); pg.wait_for_timeout(800)
# 1. hold A2: into the backpack
ev("() => { const f = G.S.flags; f.packAt = null; f.coconut = 0; f.hand = 'coconut'; G.player.dir = 'down'; }"); pg.wait_for_timeout(200)
hold_q(pg)
st = ev("() => [G.S.flags.hand, G.S.flags.coconut, (G.survivorCrew().ground || []).filter(g => g.item === 'coconut').length]")
check("hold A2 with a coconut: into the backpack, not set down (%s)" % st, st == [None, 1, 0], st)
ev("() => { G.S.flags.hand = 'coconut'; G.S.flags.packAt = { map: 'world', x: 4470, y: 2562 }; G.survivorPackShake = 0; }")
hold_q(pg)
st = ev("() => [G.S.flags.hand, G.S.flags.coconut, G.survivorPackShake > 0]")
check("no backpack on: it stays in your hand and the backpack button shakes (%s)" % st, st == ['coconut', 1, True], st)
ev("() => { G.S.flags.packAt = null; G.S.flags.hand = 'coconut'; }")
pg.keyboard.press("q"); pg.wait_for_timeout(600)
st = ev("() => [G.S.flags.hand, (G.survivorCrew().ground || []).filter(g => g.item === 'coconut').length]")
check("a tap of A2 still sets it down (%s)" % st, st == [None, 1], st)
# 2. a spear with fish: fish first, then the spear
room = ev("() => G.survivorPackRoom()")
ev("(r) => { const f = G.S.flags; f.hand = 'fishgear'; f.fishgear = 0; f.spearFish = 2; f.fish = 0; }", room)
fill = ev("() => { const f = G.S.flags, r = G.survivorPackRoom(); f.coconut = (f.coconut || 0) + Math.max(0, r - 1); return G.survivorPackRoom(); }")
hold_q(pg)
st = ev("() => [G.S.flags.hand, G.S.flags.spearFish, G.S.flags.fish, G.S.flags.fishgear || 0]")
check("room for one: the first hold moves one fish, the spear and its other fish stay in your hand (%s)" % st, fill == 1 and st == ['fishgear', 1, 1, 0], [fill, st])
ev("() => { G.S.flags.coconut = 0; }")
hold_q(pg); st1 = ev("() => [G.S.flags.hand, G.S.flags.spearFish, G.S.flags.fish]")
hold_q(pg); st2 = ev("() => [G.S.flags.hand, G.S.flags.spearFish, G.S.flags.fishgear]")
check("next hold: the last fish; then the bare spear goes in (%s, %s)" % (st1, st2), st1 == ['fishgear', 0, 2] and st2 == [None, 0, 1], [st1, st2])
# 3. the backpack going back on: fish first, spear stays while fish are left
ev("() => { const f = G.S.flags; f.fishgear = 0; f.fish = 0; f.hand = 'fishgear'; f.spearFish = 2; f.coconut = 0; const r = G.survivorPackRoom(); f.coconut = Math.max(0, r - 1); f.packAt = { map: 'world', x: 4470, y: 2562 }; }")
ev("() => G.survivorPackOn()")
st = ev("() => [G.S.flags.hand, G.S.flags.spearFish, G.S.flags.fish, G.S.flags.fishgear || 0]")
check("backpack on with room for one: a fish goes in, the spear stays in your hand with the other (%s)" % st, st == ['fishgear', 1, 1, 0], st)
ev("() => { G.S.flags.coconut = 0; G.S.flags.spearFish = 0; G.S.flags.hand = null; const c = G.survivorCrew(); c.ground = (c.ground || []).filter(g => g.item !== 'coconut'); G.survivorCrewSave(); G.syncIsland(); }")
# 4. set down in the water
FIND = """(want) => { const SW = G.survivorSwim, wade = t => /^(w|v|vs|vw|ve)$/.test(t); for (let r = 1; r < 90; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
  const x = 4480 + dx, y = 2560 + dy, t = G.islandGround(x, y), u = G.islandGround(x, y + 1); if (!wade(t) || !SW.areaFor(x, y)) continue;
  if (want === 'pale' && wade(u) && SW.areaFor(x, y + 1)) return [x, y]; if (want === 'blue') for (const [d, ex, ey] of [['down', 0, 1], ['up', 0, -1], ['left', -1, 0], ['right', 1, 0]]) if (/^(W|L|K)$/.test(G.islandGround(x + ex, y + ey)) && SW.areaFor(x + ex, y + ey)) return [x, y, d, x + ex, y + ey]; } return null; }"""
STAND = """(p) => { const w0 = G.map.world; let w = w0; if (!(p[0] - w.x0 >= 0 && p[1] - w.y0 >= 0 && p[0] - w.x0 < G.map.w && p[1] - w.y0 < G.map.h)) { G.ISLAND.go({ x: p[0], y: p[1] - 3 }, false); }
  w = G.map.world; const P = G.player; P.tx = p[0] - w.x0; P.ty = p[1] - w.y0; P.mx = P.my = 0; P.moving = false; P.dir = p[2] || 'down'; G.syncIsland && G.syncIsland(); return [w.x0 + P.tx, w.y0 + P.ty]; }"""
pale = ev(FIND, 'pale'); blue = ev(FIND, 'blue')
if pale:
    ev("() => { G.S.flags.packAt = null; G.S.flags.hand = 'coconut'; }"); ev(STAND, pale); pg.wait_for_timeout(600); ev(STAND, pale); pg.wait_for_timeout(300)
    pg.keyboard.press("q"); pg.wait_for_timeout(800)
    st = ev("(p) => { const g = (G.survivorCrew().ground || []).find(g => g.item === 'coconut' && g.x === p[0] && g.y === p[1] + 1); const t = G.map.t[G.player.ty + 1][G.player.tx]; return [G.S.flags.hand, !!g, t]; }", pale)
    check("in the pale shallows, A2 lays it on the bottom in front (%s)" % st, st[0] is None and st[1] and '+coconut' in str(st[2]), st)
    L.shot(o + "1_in_the_shallows.png")
    pg.keyboard.press("q"); pg.wait_for_timeout(900)
    check("and it is picked up again standing there", ev("() => G.S.flags.hand") == 'coconut', ev("() => G.S.flags.hand"))
else:
    check("found pale water to stand in", False)
if blue:
    ev("() => { G.S.flags.packAt = null; G.S.flags.hand = 'coconut'; }"); ev(STAND, blue); pg.wait_for_timeout(600); ev(STAND, blue); pg.wait_for_timeout(300)
    pg.keyboard.press("q"); pg.wait_for_timeout(800)
    st = ev("(p) => [G.S.flags.hand, (G.survivorCrew().seabed || []).some(q => q.item === 'coconut' && q.x === p[3] && q.y === p[4])]", blue)
    check("over the blue, it sinks to the sea floor (%s)" % st, st == [None, True], st)
    # 5. the raft: big fish only over the deep
    ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2562 }; G.S.flags.raft = 'raft9'; const c = G.survivorCrew(); c.things = (c.things || []).filter(t => t.kind !== 'raft'); c.things.push({ id: 'raft9', kind: 'raft', map: 'world', x: 0, y: 0, rider: null, holds: null, found: null }); }")
    deepAt = ev("""() => { const SW = G.survivorSwim, w = G.map.world; for (let y = w.y0; y < w.y0 + G.map.h; y++) for (let x = w.x0; x < w.x0 + G.map.w; x++) if (G.islandGround(x, y) === 'W' && SW.areaFor(x, y)) return [x, y]; return null; }""")
    W = ev("(p) => { const w = G.map.world, P = G.player; P.tx = p[0] - w.x0; P.ty = p[1] - w.y0; return [G.survivorFishWait(), G.islandGround(p[0], p[1])]; }", deepAt)
    S = ev("(p) => { const w = G.map.world, P = G.player; P.tx = p[0] - w.x0; P.ty = p[1] - w.y0; return [G.survivorFishWait(), G.islandGround(p[0], p[1])]; }", blue)
    T = ev("() => { const T = window.SURVIVOR_CATALOG.TUNE; return [T.raft.wait]; }")
    check("on the raft over the dark deep: the quicker bites (%s); over the shallows: as the beach (%s)" % (W, S), W[1] == 'W' and S[1] != 'W' and W[0] < S[0], [W, S, T])
    ev("() => { G.S.flags.raft = null; const c = G.survivorCrew(); c.things = c.things.filter(t => t.id !== 'raft9'); }")
else:
    check("found blue water in a swim area", False)
# 6. the full spear: no words; the fish darts, the spear's fish wiggle (a picture of it)
dv = ev("() => window.SURVIVOR_CATALOG.TUNE.dive.spear")
check("the spear's words are gone from the game", "THE SPEAR IS FULL" not in ev("() => document.documentElement.outerHTML + [...document.scripts].map(s => s.src).join()") and dv >= 2, dv)
# 7. Zorro's sword is his alone: a player can't take it up
ev("(p) => { G.ISLAND.go({ x: 4486, y: 2566 }, false); }"); pg.wait_for_timeout(700)
ev("""() => { const P = G.player, w = G.map.world; const c = G.survivorCrew(); c.ground = c.ground.filter(g => g.item !== 'sword'); c.ground.push({ map: 'world', x: w.x0 + P.tx, y: w.y0 + P.ty + 1, item: 'sword', by: 'HOST' }); G.survivorCrewSave(); G.syncIsland(); P.dir = 'down'; G.S.flags.hand = null; }""")
pg.wait_for_timeout(500)
pg.keyboard.press("q"); pg.wait_for_timeout(800)
st = ev("() => [G.S.flags.hand, (G.survivorCrew().ground || []).filter(g => g.item === 'sword').length]")
check("a player can't pick up the sword lying in front (%s)" % st, st == [None, 1], st)
check("no page errors (player)", not errs, errs)
L.close()

# Zorro's own game: what his swing tells the host's page
L, pg, ev, errs = boot("survivor.html?host=1")
ev("() => { G.ISLAND.go({ x: 4480, y: 2560 }, false); }"); pg.wait_for_timeout(800)
ev("() => { window.__heard = []; const ch = new BroadcastChannel('survivor-island'); ch.onmessage = e => { if (e.data && e.data.t === 'zorro') window.__heard.push(e.data); }; }")
ev("""() => { const P = G.player, w = G.map.world, c = G.survivorCrew(); c.things = c.things || []; c.things.push({ id: 'ch9', kind: 'chair', map: 'world', x: w.x0 + P.tx, y: w.y0 + P.ty + 1, holds: null, found: null }); G.survivorCrewSave(); G.syncIsland();
  G.S.flags.swordHip = false; G.S.flags.hand = 'sword'; P.dir = 'down'; }""")
pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(700)
h = ev("() => window.__heard")
check("his swing at a chair tells the host's page to break it (%s)" % h, any(m.get('act') == 'break' and m.get('id') == 'ch9' for m in h), h)
ev("""() => { const c = G.survivorCrew(); c.things = c.things.filter(t => t.id !== 'ch9'); G.survivorCrewSave(); G.syncIsland(); const P = G.player; P.dir = 'right'; window.__heard = [];
  const n = Object.assign({}, G.npcs[0] || {}, { id: 'zz', map: G.mapId, tx: P.tx + 1, ty: P.ty, cast: { id: 'zz' }, style: G.STYLES.you }); window.__fake = n; G.npcs.push(n); }""")
pg.wait_for_timeout(300); ev("() => { window.__fake.map = G.mapId; const sc = G.survivorHands.doIt(); if (sc) G.runScript(sc); }"); pg.wait_for_timeout(700)
h = ev("() => { G.npcs.splice(G.npcs.indexOf(window.__fake), 1); return window.__heard; }")
check("his swing at someone tells the host's page to knock them back, away from him (%s)" % h, any(m.get('act') == 'knock' and m.get('dx') == 1 and m.get('dy') == 0 for m in h), h)
check("no page errors (host)", not errs, errs)
L.close()
print("\ncall 07:27: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
print("FAILS:", fails)
