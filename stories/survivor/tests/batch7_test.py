"""Batch 7 (2026-12-14, built 04:19): the edge of your area (host side: the area sent, the computer players held), Place / Hide / Disguise
on the host's item card (a bush that grows there takes a hidden thing; a disguise lies there in another look), juror mode, carried by two.
Minimum checks (Tom: "just the bare minimum testing")."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
from lab import Lab
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); ev = pg.evaluate
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(4000)
    # THE EDGE: everyone's area is their camp until the host puts them somewhere (the player's own game hears it in the 'cast' message)
    me = ev("() => CREWVIEW.people.find(q => q.cast && q.home).who")
    area = ev("(w) => CREWVIEW.areaOf(w)", me)
    camp = ev("(w) => { const p = CREWVIEW.person(w); return CREWVIEW.G().survivorCampOf(p.home.x, p.home.y); }", me)
    ok("someone's area is their camp (%s)" % area, area and area == camp, [area, camp])
    t0 = ev("() => CREWVIEW.people.filter(p => p.cast && !p.real && p.map === 'world').map(p => { const a = CREWVIEW.areaOf(p.who); return [p.who, a, !!(a && CREWVIEW.G().survivorInArea(a, p.x, p.y))]; })")
    pg.wait_for_timeout(9000)
    t1 = ev("(l) => l.map(([w, a, inn]) => { const p = CREWVIEW.person(w); return !inn || !!CREWVIEW.G().survivorInArea(a, p.x, p.y); })", t0)
    ok("the computer players inside their camp stay inside it (%d of %d)" % (sum(t1), len(t1)), all(t1), t1)
    # PLACE, HIDE, DISGUISE
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    if not ev("() => !!document.querySelector('#tab-place .items3')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    pg.click("#tab-place [data-item=coconut]"); pg.wait_for_timeout(400)
    seg = ev("() => [...document.querySelectorAll('#hidemode button')].map(b => b.textContent)")
    ok("the item card: Place, Hide, Disguise (%s)" % seg, seg == ['Place', 'Hide', 'Disguise'], seg)
    pg.screenshot(path="/home/claude/shots/b7_hide.png")
    ev("() => [...document.querySelectorAll('#hidemode button')].find(b => b.textContent === 'Disguise').click()"); pg.wait_for_timeout(300)
    ok("Disguise: pick a look", ev("() => !!document.querySelector('#veilas') && document.querySelector('#veilas').value === 'cover'"))
    pg.screenshot(path="/home/claude/shots/b7_disguise.png")
    def tap_tile(x, y):
        ev("""([x, y]) => { const v = CREWVIEW.view, r = document.querySelector('#map').getBoundingClientRect(), q = CREWVIEW.wpx('world', x, y); v.s = 3; v.x = r.width / 2 - (q[0] + 8) * 3; v.y = r.height * 0.4 - (q[1] + 8) * 3; }""", [x, y]); pg.wait_for_timeout(300)
        sp = ev("([x, y]) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', x, y); return [v.x + (q[0] + 8) * v.s, v.y + (q[1] + 8) * v.s]; }", [x, y])
        ev("(q) => CREWVIEW.tap(q[0], q[1])", sp); pg.wait_for_timeout(500)
    spot = ev("""(w) => { const p = CREWVIEW.person(w), G = CREWVIEW.G(); for (let r = 2; r < 40; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = p.x + i, y = p.y + j;
        if (G.islandGround(x, y) === 'g' && !CREWVIEW.crew.things.some(c => c.x === x && c.y === y) && !(CREWVIEW.crew.ground || []).some(c => c.x === x && c.y === y)) return [x, y]; } return null; }""", me)
    pg.click("#itemgo"); pg.wait_for_timeout(300); tap_tile(*spot)
    rec = ev("([x, y]) => (CREWVIEW.crew.ground || []).find(g => g.x === x && g.y === y)", spot)
    ok("Disguise puts it on the ground wearing the cover (%s)" % (rec and [rec.get('item'), rec.get('veil')]), rec and rec.get('item') == 'coconut' and rec.get('veil') == 'cover', rec)
    bush = ev("""(w) => { const p = CREWVIEW.person(w), G = CREWVIEW.G(); for (let r = 1; r < 80; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = p.x + i, y = p.y + j;
        if (G.islandGround(x, y) === 'b' && !CREWVIEW.crew.things.some(c => c.x === x && c.y === y)) return [x, y]; } return null; }""", me)
    ev("() => { const b = document.querySelector('#armed button'); if (b && !document.querySelector('#armed').hidden) b.click(); }"); pg.wait_for_timeout(300)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(600)
    if not ev("() => !!document.querySelector('#hidemode')"): ev("() => document.querySelector('#tab-place [data-item=coconut]').click()"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#hidemode button')].find(b => b.textContent === 'Hide').click()"); pg.wait_for_timeout(300)
    ev("() => { const s = document.querySelector('#hidein'); s.value = 'bush'; s.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(200)
    pg.click("#itemgo"); pg.wait_for_timeout(300); tap_tile(*bush)
    c = ev("([x, y]) => CREWVIEW.crew.things.find(c => c.x === x && c.y === y)", bush)
    ok("Hide on a bush that grows there: it goes in that bush (%s)" % (c and [c.get('kind'), c.get('natural'), c.get('holds', {}).get('type')]), c and c.get('natural') and c.get('kind') == 'bush' and c['holds']['type'] == 'coconut', c)
    ok("no page errors (host)", not errs, errs); b.close()
# a player's game: the disguise and the bush, juror mode, carried by two
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
def crew(js):   # change the shared list as another screen would, and tell this game
    ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); (" + js + ")(c); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }")
    pg.wait_for_timeout(700)
P = ev("() => { const w = G.map.world, P = G.player; for (let r = 1; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = w.x0 + P.tx + i, y = w.y0 + P.ty + j; if ([[0,0],[1,0],[2,0],[3,0]].every(([a, b]) => G.islandGround(x + a, y + b) === 's' || G.islandGround(x + a, y + b) === 'g')) return [x, y]; } return null; }")
ev("([x, y]) => { G.ISLAND.go({ x, y }, false); G.player.dir = 'right'; }", P); pg.wait_for_timeout(900)
x, y = P
crew("c => { c.ground = (c.ground || []).concat([{ map: 'world', x: %d, y: %d, item: 'coconut', by: 'HOST', crew: true, veil: 'bush', id: 'vb' }]); }" % (x + 1, y))
L.shot("/home/claude/shots/b7_veil_bush.png")
pg.keyboard.press("z"); pg.wait_for_timeout(1400)
for i in range(4):
    if not ev("() => !!G.dlg"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(400)
got = ev("() => [G.S.flags.hand, G.S.flags.coconut || 0, JSON.parse(localStorage.getItem('survivor-crew-v1')).ground.some(g => g.id === 'vb')]")
ok("a disguise: A at it, the look is gone and the thing is yours (%s)" % got, (got[0] == 'coconut' or got[1] > 0) and not got[2], got)
# the edge, from inside: held in your area, you stop at its line
E = ev("""() => { const B = G.ISLAND_SET.bounds, c = B.find(q => q.kind === 'camp' && G.survivorInArea(q.name, G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty)); if (!c) return null;
  const r = G.map.world, x0 = r.x0 + G.player.tx, y0 = r.y0 + G.player.ty, ok = (X, Y) => !G.SOLID.has(String(G.islandGround(X, Y))) && !/^[WKLRwv]/.test(String(G.islandGround(X, Y)));
  for (let yy = y0 - 200; yy < y0 + 200; yy += 2) for (let xx = x0 - 200; xx < x0 + 200; xx += 2) { if (!G.survivorInArea(c.name, xx, yy)) continue;
    for (const [dx, dy, k] of [[1,0,'ArrowRight'],[-1,0,'ArrowLeft'],[0,1,'ArrowDown'],[0,-1,'ArrowUp']]) if (!G.survivorInArea(c.name, xx + dx * 3, yy + dy * 3) && [0,1,2,3,4].every(n => ok(xx + dx * n, yy + dy * n))) return { name: c.name, at: [xx, yy], key: k }; }
  return null; }""")
if E:
    ev("([x, y]) => G.ISLAND.go({ x, y }, false)", E["at"]); pg.wait_for_timeout(900); ev("(a) => { G.survivorArea = a; }", E["name"])
    pg.keyboard.down(E["key"]); pg.wait_for_timeout(1500); pg.keyboard.up(E["key"]); pg.wait_for_timeout(400)
    now = ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]")
    ok("held in your camp, you stop at its line (%s)" % now, ev("([a, x, y]) => G.survivorInArea(a, x, y)", [E["name"]] + now) and now != E["at"], [E, now])
    ev("() => { G.survivorArea = null; }")
else: ok("found a camp edge to walk at", False)
# juror mode
b0 = ev("() => { G.survivorBelly().v = 1; G.survivorJuror = true; G.survivorBelly(Date.now() + 3 * 3600000); return G.survivorBelly(Date.now() + 3 * 3600000).v; }")
L.shot("/home/claude/shots/b7_juror.png")
ok("juror mode: the belly does not drain (%s)" % b0, b0 == 1, b0)
ev("() => { G.survivorJuror = false; }")
# carried by two: a bench in front; A2 holds one end, stuck; another lifts it; I steer; I set it down
ev("([x, y]) => { G.ISLAND.go({ x, y }, false); G.player.dir = 'right'; }", P); pg.wait_for_timeout(700)
crew("c => { c.things = c.things.filter(t => !(t.x >= %d && t.x <= %d && t.y === %d)); c.things.push({ id: 'bn', map: 'world', x: %d, y: %d, kind: 'bench' }, { id: 'bnr', map: 'world', x: %d, y: %d, kind: 'bench', of: 'bn', n: 1 }); }" % (x + 1, x + 3, y, x + 1, y, x + 2, y))
ev("() => G.syncIsland()"); pg.wait_for_timeout(300)
pg.keyboard.press("q"); pg.wait_for_timeout(500)   # A2 (tap)
st = ev("() => G.survivorPairState()")
ok("A2 at a bench: you hold one end (%s)" % st, st['grip'] == 'bn' and not st['hand'], st)
at0 = ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]")
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(600); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(300)
ok("holding one end alone, you stay put", ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]") == at0)
me = ev("() => G.S.flags.me ? G.S.flags.me.name : 'YOU'")
crew("c => { const b = c.things.find(t => t.id === 'bn'); [b, c.things.find(t => t.id === 'bnr')].forEach(q => { q.was = { map: q.map, x: q.x, y: q.y }; q.map = 'held'; }); b.held = '%s'; b.mate = 'ZED'; delete b.grip; }" % me)
pg.wait_for_timeout(500)
st = ev("() => G.survivorPairState()")
ok("a second one lifts: it is in my hands, I steer (%s)" % st, st['hand'] == 'bench' and not st['grip'], st)
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(300)
moved = ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]")
ok("carrying it, I walk (%s to %s)" % (at0, moved), moved != at0)
L.shot("/home/claude/shots/b7_carry.png")
ev("() => { G.player.dir = 'up'; }"); pg.keyboard.press("q"); pg.wait_for_timeout(600)
down = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')), b = c.things.find(t => t.id === 'bn'), r = c.things.find(t => t.id === 'bnr'); return [b.map, !!b.mate, r.map, r.x - b.x, r.y - b.y, G.S.flags.hand || null]; }")
ok("A2 sets it down, both squares, the second let go (%s)" % down, down[0] == 'world' and not down[1] and down[2] == 'world' and down[3] == 1 and down[4] == 0 and not down[5], down)
# the second one: following, with no control; letting go sets it down
crew("c => { const b = c.things.find(t => t.id === 'bn'); [b, c.things.find(t => t.id === 'bnr')].forEach(q => { q.was = { map: q.map, x: q.x, y: q.y }; q.map = 'held'; }); b.held = 'ZED'; b.mate = '%s'; }" % me)
ev("() => { G.S.flags.carryWith = 'bn'; }"); pg.wait_for_timeout(300)
at1 = ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]")
pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(600); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(300)
ok("following: no control of your own", ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]") == at1)
pg.keyboard.press("q"); pg.wait_for_timeout(600)
lg = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')), b = c.things.find(t => t.id === 'bn'); return [b.map, b.held || null, b.mate || null, G.S.flags.carryWith || null]; }")
ok("the second lets go: it comes down where it is (%s)" % lg, lg[0] == 'world' and not lg[1] and not lg[2] and not lg[3], lg)
ok("no page errors (player)", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
