"""Palms (2026-12-02; 2026-12-06): 2 coconuts and 1 more after an hour, and it lives on. Three fronds, cut with the machete, one a day back; the last frond kills it."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/palm/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): return True
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
settle(); pg.wait_for_timeout(2600)
palm = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy, t = G.islandGround(x, y); if ((t === 'P' || t === 'Pg') && [[0,1],[-1,1],[1,1],[-1,0],[1,0],[0,2]].every(d => 'sgp'.includes(G.islandGround(x + d[0], y + d[1])))) return [x, y, t]; } return null; }")
print("   palm:", palm)
def at_palm(): ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; }", palm); pg.wait_for_timeout(700)
at_palm()
tile = lambda: ev("() => G.map.t[G.player.ty - 1][G.player.tx]")
nuts = lambda: ev("() => G.survivorGround().filter(g => g.item === 'coconut').length")
def shake():
    for k in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(750)
    pg.wait_for_timeout(1000); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
    for k in range(3):
        if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
    return said
L.shot(o + "1_alive.png")
shake(); check("one coconut falls (a palm holds one: 2026-12-08)", nuts() == 1, nuts())
s = shake(); check("then none: one is growing", nuts() == 1 and "growing" in s and tile() in ("P", "Pg"), [s, tile()])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][1] -= 456 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
s = shake(); check("nineteen days on, still none", nuts() == 1 and "growing" in s, [nuts(), s])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][1] -= 25 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
s = shake(); check("past twenty days it has grown back, and falls (coconuts come back: Tom, 2026-12-08)", nuts() == 2 and tile() in ("P", "Pg"), [nuts(), tile(), s])
s = shake(); check("then it has none again, for now", nuts() == 2 and "growing" in s, s)
P = lambda: ev("([x, y]) => G.survivorPalm(x, y)", palm)
fr = lambda: ev("() => G.survivorGround().filter(g => g.item === 'frond').length")
check("it still has its three fronds", P()["fronds"] == 3 and not P()["dead"], P())
def clear():
    for k in range(4):
        if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
def pick(word):
    it = ev("() => G.listUI ? G.listUI.items.map(i => i.label || i) : null")
    if not it: return False
    i = next((n for n, t in enumerate(it) if str(t).startswith(word)), -1)
    if i < 0: return False
    for k in range(i): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
    pg.keyboard.press("z"); pg.wait_for_timeout(500); return True
# without a blade there is nothing to choose: A shakes
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("no blade: no choice is offered", not ev("() => !!G.listUI"), ev("() => G.listUI ? G.listUI.items : null"))
for k in range(4): pg.keyboard.press("z"); pg.wait_for_timeout(700)
clear()
# pick the coconuts up so fronds have room to fall, then take the machete in hand
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground = (c.ground || []).filter(g => g.item !== 'coconut'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(500)
ev("() => { G.S.flags.hand = 'machete'; }"); ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y: y + 1 }, 'TEST'); }", palm); pg.wait_for_timeout(500); at_palm()
def cutone(last=False):
    pg.keyboard.press("z"); pg.wait_for_timeout(700)
    if ev("() => !!G.listUI") and not pick("CUT A FROND"): pick("CUT IT")
    if last and ev("() => !!G.listUI"): pick("CUT IT")
    for k in range(3):
        if ev("() => !!G.listUI"): break
        pg.keyboard.press("z"); pg.wait_for_timeout(600)
    pg.wait_for_timeout(1500); clear()
pg.keyboard.press("z"); pg.wait_for_timeout(700); it = ev("() => G.listUI ? G.listUI.items.map(i => i.label || i) : null"); check("with the machete: SHAKE IT or CUT A FROND (%s)" % it, it is not None and it[:2] == ["SHAKE IT", "CUT A FROND"]); pick("CUT A FROND")
pg.wait_for_timeout(1800); clear()
check("a frond falls, two are left", fr() == 1 and P()["fronds"] == 2, [fr(), P()]); pg.wait_for_timeout(600); L.shot(o + "3_two_fronds.png")
pg.keyboard.press("z"); pg.wait_for_timeout(1800); clear()
check("again, without being asked twice: one is left, and the palm lives", fr() == 2 and P()["fronds"] == 1 and not P()["dead"] and tile() in ("P", "Pg"), [fr(), P(), tile()]); pg.wait_for_timeout(600); L.shot(o + "4_one_frond.png")
# the fronds come back, slowest from bare: with one left, the next takes four days; the last takes two
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][3] -= 25 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
check("a day later nothing has grown back yet", P()["fronds"] == 1, P())
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][3] -= 72 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
check("four days after the cut, one frond has grown back", P()["fronds"] == 2, P())
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][3] -= 49 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
check("two days more and it is whole; never more than three", P()["fronds"] == 3, P())
# strip it: the last frond asks first, then the palm is bare (it rests; it used to die)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground = (c.ground || []).filter(g => g.item !== 'frond'); Object.keys(c.palms).forEach(k => { c.palms[k][2] = 2; c.palms[k][3] = Date.now(); }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
pg.keyboard.press("z"); pg.wait_for_timeout(700); it = ev("() => G.listUI ? G.listUI.items.map(i => i.label || i) : null")
check("the last frond asks first (%s)" % it, it is not None and it[0].startswith("CUT IT") and it[1] == "LEAVE IT")
pick("LEAVE IT"); pg.wait_for_timeout(400); check("LEAVE IT: nothing is cut", P()["fronds"] == 1 and fr() == 0, [P(), fr()])
pg.keyboard.press("z"); pg.wait_for_timeout(700); pick("CUT IT"); pg.wait_for_timeout(2200); clear()
check("CUT IT: the palm is bare, not dead", not P()["dead"] and P()["fronds"] == 0 and tile() in ("Px", "Pgx") and fr() == 1, [P(), tile(), fr()]); pg.wait_for_timeout(2300); L.shot(o + "2_dead.png")
clear(); ev("() => { G.S.flags.hand = null; }"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(1300); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); check("a bare palm says so and gives nothing", "bare palm" in s and fr() == 1, [s, fr(), ev("() => [G.S.flags.hand, !!G.busy, G.map.t[G.player.ty - 1][G.player.tx], G.player.dir]")]); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("it still blocks the way", ev("() => G.SOLID.has(G.map.t[G.player.ty - 1][G.player.tx])"))
pg.reload(); pg.wait_for_timeout(2500); settle(); pg.wait_for_timeout(800); at_palm(); check("after coming back to the game it is still bare", tile() in ("Px", "Pgx"), tile())
far = ev("([x, y]) => { G.ISLAND.go({ x: x + 300, y }, 'AWAY'); return 1; }", palm); pg.wait_for_timeout(900); at_palm(); check("and after walking far away and back", tile() in ("Px", "Pgx"), tile())
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); Object.keys(c.palms).forEach(k => { c.palms[k][3] -= 145 * 3600000; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)
at_palm(); pg.wait_for_timeout(400); pg.keyboard.press("z"); pg.wait_for_timeout(900); clear(); pg.wait_for_timeout(400)
check("six days on a frond is back: it is a palm again (Tom, 2026-12-08: the palm rests)", P()["fronds"] == 1 and tile() in ("P", "Pg"), [P(), tile()])
check("no page errors", not errs, errs); print("FAILS:", fails)
