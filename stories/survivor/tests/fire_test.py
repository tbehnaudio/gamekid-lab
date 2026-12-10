"""Fire and cooking (2026-12-02): firewood, the pit, lighting, the pot, cooking in real minutes."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/fire/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): return True
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
settle(); pg.wait_for_timeout(2600)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
# a fire pit on the clear tile above the hero (find a spot where that is so)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
def things(js): ev("(js) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); (new Function('c', 'spot', js))(c, " + str(spot) + "); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); const b = new BroadcastChannel('survivor-island'); b.postMessage({ t: 'crew', crew: c }); }", js); pg.wait_for_timeout(500)
fire = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')).things || []).find(c => c.kind === 'firepit')")
things("c.things = [{ id: 'f1', map: 'world', x: spot[0], y: spot[1] - 1, kind: 'firepit', holds: null, need: 3, found: null }];")
ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(400); L.shot(o + "1_cold.png")
def menu():
    pg.keyboard.press("z"); pg.wait_for_timeout(600)
    return ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
def choose(label, sub=None):
    items = menu()
    if not items or label not in items:
        said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
        for k in range(3):
            if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
        return "NO " + label + " IN " + str(items) + " " + said
    for k in range(items.index(label)): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(600)
    if sub:
        it2 = ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : []; }"); idx = next((i for i, t in enumerate(it2) if t.startswith(sub)), 0)
        for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
        pg.keyboard.press("z"); pg.wait_for_timeout(600)
    said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : (G.panelUI ? 'PANEL ' + (G.panelUI.lines || []).join(' / ') : (G.toastUI ? 'TOAST ' + G.toastUI.text : ''))")
    for k in range(4):
        if ev("() => !!G.dlg || !!G.panelUI"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
    return said
m = menu(); check("a cold empty pit offers only LOOK and BACK", m == ["LOOK", "BACK"], m); pg.keyboard.press("x"); pg.wait_for_timeout(400)
tile = lambda: ev("() => G.map.t[G.player.ty - 1][G.player.tx]")
hrs = lambda: ev("(u) => (u - Date.now()) / 3600000", fire().get("until", 0))
ev("() => { G.S.flags.wood = 6; }")
r = choose("ADD FIREWOOD"); r = choose("ADD FIREWOOD"); check("sticks go into the pit", fire().get("wood") == 2 and F("wood") == 4, [r, fire()]); L.shot(o + "2_sticks.png")
r = choose("LIGHT IT"); check("no flint: no fire, and no rubbing sticks (Tom, 2026-12-07)", "No flint" in r and "Rub" not in r and not (fire().get("until", 0) > 0), [r, fire()])
for k in range(6): pg.keyboard.press("z"); pg.wait_for_timeout(300)
if ev("() => !!G.dlg || !!G.listUI"):
    for k in range(4): pg.keyboard.press("x"); pg.wait_for_timeout(300)
check("pressing on at it lights nothing", not (fire().get("until", 0) > 0), fire())
ev("() => { G.S.flags.flintrock = 1; }")
r = choose("LIGHT IT"); check("the flint rock lights it: 2 sticks, 2 hours, a LOW fire", 1.9 < hrs() <= 2.0 and "_lit1" in tile(), [r, hrs(), tile()]); pg.wait_for_timeout(2300); L.shot(o + "3_low.png")
check("and the flint rock is spent", F("flintrock") == 0, F("flintrock"))
r = choose("ADD FIREWOOD"); pg.wait_for_timeout(700); check("a third stick: 3 hours, a MEDIUM fire", 2.9 < hrs() <= 3.0 and "_lit2" in tile(), [hrs(), tile()])
# the pot: alone, one thing at a time
ev("() => { const f = G.S.flags; f.pot = 1; f.fish = 3; f.cassava = 1; f.egg = 1; }")
r = choose("PUT THE POT ON"); check("the pot goes on the fire and out of his hands", fire().get("pot") and F("pot") == 0 and not ev("() => G.survivorHas('pot')"), r)
r = choose("PUT FOOD IN", "FISH"); check("alone: one fish goes in", [q["id"] for q in fire()["food"]] == ["fish"] and F("fish") == 2, [r, fire().get("food")])
r = choose("PUT FOOD IN"); check("alone: the pot takes one thing at a time", "one thing at a time" in r and len(fire()["food"]) == 1, r)
r = choose("START COOKING"); bt = fire().get("batch"); check("start: one clock, 3 minutes of cooking for a fish", bt and round(bt["need"] / 60000) == 3, [r, bt])
check("on a medium fire that is about 2 minutes", "2 MIN" in r, r)
m = menu(); check("while it cooks nothing can be added", m == ["ADD FIREWOOD", "STOP COOKING", "LOOK", "BACK"], m); pg.keyboard.press("x"); pg.wait_for_timeout(400)
pg.wait_for_timeout(2300); L.shot(o + "4_cooking.png")
r = choose("STOP COOKING"); f = fire(); check("stopping takes it off the flame: the clock is gone, the fish is still in", not f.get("batch") and len(f["food"]) == 1, [r, f])
for k in range(3):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
r = choose("START COOKING")
things("const f = c.things.find(q => q.kind === 'firepit'); f.batch.last -= 2.2 * 60000; f.scored -= 2.2 * 60000;")     # 2.2 minutes go by on a medium fire: 3.3 minutes of cooking
r = choose("TAKE FOOD OUT"); f = fire(); check("done after 2.2 minutes on medium: cooked fish in the backpack, the pot empty", (F("fish_c") == 1 or ev("() => G.S.flags.hand") == "fish_c") and not f["food"] and not f.get("batch"), [r, f])
# three at the fire: three places, one clock set by the slowest
ev("() => { const P = G.player, r = G.map.world, look = { hair: 'IN', hairStyle: 'short', skin: 'PE', cloth: 'SK' }; new BroadcastChannel('survivor-island').postMessage({ t: 'cast', list: [[-1, 0], [1, 0]].map((d, i) => ({ id: 'tt' + i, name: 'T' + i, tribe: 'X', look, buff: 'RB', x: r.x0 + P.tx + d[0], y: r.y0 + P.ty + d[1], dir: 'up' })) }); }"); pg.wait_for_timeout(900)
print("   people near:", ev("() => G.npcs.filter(n => n.cast && n.map === G.mapId).map(n => [n.id, n.tx - G.player.tx, n.ty - G.player.ty])"))
r1 = choose("PUT FOOD IN", "FISH"); r2 = choose("PUT FOOD IN", "CASSAVA"); r3 = choose("PUT FOOD IN", "EGG"); f = fire()
check("three at the fire: three things go in", [q["id"] for q in f["food"]] == ["fish", "cassava", "egg"], [r1, r2, r3, f.get("food")])
m = menu(); check("a full pot offers no more room", "PUT FOOD IN" not in m and "START COOKING" in m, m); pg.keyboard.press("x"); pg.wait_for_timeout(400)
r = choose("START COOKING"); check("cassava is boiled: no water in the pot, no start", fire()["batch"] is None, fire()["batch"])
for k in range(4):
    if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
ev("() => { G.survivorCrew().things.find(q => q.id === 'f1').water = 2; }")
r = choose("START COOKING"); bt = fire()["batch"]; check("the clock is the slowest thing: cassava, 6 minutes", round(bt["need"] / 60000) == 6, bt)
ev("() => new BroadcastChannel('survivor-island').postMessage({ t: 'cast', list: [] })"); pg.wait_for_timeout(500)
things("const f = c.things.find(q => q.kind === 'firepit'); const now = Date.now(); f.until = now - 60000; f.batch.last = now - 2 * 60000; f.scored = now;")     # it burned one more minute (low), then died a minute ago
pg.wait_for_timeout(900); menu(); idx = ev("() => (G.listUI.items || G.listUI.list).map(t => String(t.label || t)).indexOf('LOOK')")
for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
pg.keyboard.press("z"); pg.wait_for_timeout(600)
for k in range(6):
    if ev("() => !!G.panelUI"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(450)
r = ev("() => G.panelUI ? (G.panelUI.lines || []).join(' / ') : ''"); L.shot(o + "5_pot_panel.png")
for k in range(4):
    if ev("() => !!G.panelUI || !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("a dead fire: the batch waits", "WAITING" in r, r)
m = menu(); check("a dead fire with no sticks cannot be lit", "LIGHT IT" not in m, m); pg.keyboard.press("x"); pg.wait_for_timeout(400)
ev("() => { G.S.flags.wood = 2; G.S.flags.flint = 1; }"); choose("ADD FIREWOOD"); r = choose("LIGHT IT")
check("the flint lights it at once and is kept (2026-12-07: only the flint rock is spent)", F("flint") == 1 and hrs() > 0.9, [r, F("flint")])
bt = fire()["batch"]; check("the batch kept what it had: about a minute done of six", 0.8 < bt["done"] / 60000 < 1.3, bt)
things("const f = c.things.find(q => q.kind === 'firepit'); f.until += 2 * 3600000; f.batch.last -= 6 * 60000; f.scored -= 6 * 60000; f.until -= 0;")
r = choose("TAKE FOOD OUT"); check("it finishes once the fire is relit: three cooked things", F("fish_c") == 2 and F("cassava_c") == 1 and F("egg_c") == 1 and not fire()["food"], [r, fire().get("food")])
r = choose("TAKE THE POT"); check("the empty pot comes off", F("pot") == 1 and not fire().get("pot"), r)
# the fire keeps score: 3 an hour on high, 2 on medium, 1 on low
sc = ev("() => { const now = Date.now(), H = 3600000, c = { until: now + 5 * H, scored: now - 3 * H, score: 0 }; return [G.survivorFire.score(c, now), G.survivorFire.level(c, now), G.survivorFire.level({ until: now + 7 * H }, now), G.survivorFire.level({ until: now + 1 * H }, now), G.survivorFire.score({ until: now, scored: now - 8 * H, score: 0 }, now)]; }")
check("score: lit full 3 hours ago is 2.67 h high + 0.33 h medium = 8.67", abs(sc[0] - 8.667) < 0.02 and sc[1:4] == [2, 3, 1], sc)
check("a full fire left to burn out earns 8 + 5.33 + 2.67 = 16", abs(sc[4] - 16) < 0.02, sc[4])
things("const f = c.things.find(q => q.kind === 'firepit'); f.until = Date.now() + 7.5 * 3600000;"); pg.wait_for_timeout(900); check("a HIGH fire shows its tall flame", "_lit3" in tile(), tile()); pg.wait_for_timeout(1500); L.shot(o + "6_high.png")
# the tool rack is gone (Tom, 2026-12-07): the flint and the pot are things like any other, and an old season's racks are taken away
things("const f = c.things.find(q => q.kind === 'firepit'); f.until = 0; f.wood = 1; c.things.push({ id: 'r1', kind: 'rack', map: 'world', x: spot[0] + 30, y: spot[1], holds: { type: 'machete' }, held: null, smart: true });")
pg.wait_for_timeout(600)
st = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); return [c.things.some(q => q.kind === 'rack'), (c.ground || []).filter(g => g.item === 'machete').length]; }")
check("an old rack is taken away, and its tool lies on the ground where it stood", st == [False, 1], st)
ev("() => { const f = G.S.flags; ['wood', 'bamboo', 'coconut', 'coconut_o', 'fish', 'fish_c', 'rice', 'rice_c', 'grub', 'frond'].forEach(k => { f[k] = 0; }); f.hand = null; f.pot = 1; f.flint = 1; }")
r = choose("LIGHT IT"); check("the flint lights it and is kept", "LIT" in r and ev("() => G.survivorHas('flint')") and F("flint") == 1, r)
r = choose("PUT THE POT ON"); check("the pot goes on the fire, out of the backpack", F("pot") == 0 and bool(fire().get("pot")), [F("pot"), fire().get("pot")])
r = choose("TAKE THE POT"); check("and comes back", F("pot") == 1 and not fire().get("pot"), [F("pot"), fire().get("pot")])
tl = ev("() => { const m = JSON.parse(JSON.stringify(G.survivorTools ? G.survivorTools() : null)); return m; }")
check("the game tells the host what tools it carries", tl == {"pot": 1, "flint": 1}, tl)
# firewood from a tree
tr = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 400; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx += (Math.abs(dy) === q ? 1 : 2 * q)) { const x = x0 + dx, y = y0 + dy, t = G.islandGround(x, y); if (['t', 'D'].includes(t) && G.islandWood(x, y) && 'sgp'.includes(G.islandGround(x, y + 1))) return [x, y + 1, t];   /* one of the camp's firewood trees (2026-12-08) */ } return null; }")
print("   a tree:", tr)
if tr:
    ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'up'; G.S.flags.wood = 0; }", tr); pg.wait_for_timeout(700)
    def gather():
        for k in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(700)
        pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
        if said: pg.keyboard.press("z"); pg.wait_for_timeout(400)
        return said
    gather(); g1 = ev("() => G.survivorGround().filter(g => g.item === 'wood').length"); L.shot(o + "7_sticks_fall.png")
    gather(); g2 = ev("() => G.survivorGround().filter(g => g.item === 'wood').length"); s3 = gather()
    check("a tree gives two sticks, then no more for now", g1 == 1 and g2 == 2 and "No more" in s3, [g1, g2, s3])
else: print("   no tree found: gathering not checked")
check("no page errors", not errs, errs); print("FAILS:", fails)
