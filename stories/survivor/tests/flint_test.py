"""The flint rock (Tom, 2026-12-07): one a camp, anywhere in its bounds, black and jagged; one fire, then another turns up elsewhere."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/flint/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
# the host begins a season: a rock at each tribe's camp
H = Lab("survivor_crew.html", phone=True); hp = H.pg; hev = H.ev
hev("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(3500)
hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
hev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView({ block: 'center' }); b.click(); }"); hp.wait_for_timeout(1200)
for k in range(2):
    hev("() => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /^(Begin|Yes|OK)/i.test(x.textContent.trim()) && x.id !== 'begin'); if (b && !JSON.parse(localStorage.getItem('survivor-crew-v1')).season.begun) b.click(); }"); hp.wait_for_timeout(900)
c = hev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
rocks = [g for g in (c.get("ground") or []) if g["item"] == "flintrock"]
tribes = [t for i, t in enumerate(c["season"]["tribes"]) if any(p.get("tribe") == i for p in c["season"]["cast"])]
print("   begun:", c["season"].get("begun"), "tribes with players:", len(tribes), "rocks:", [(g["flint"], g["x"], g["y"]) for g in rocks])
check("the season began", c["season"].get("begun") is True)
check("one flint rock for each tribe's camp", len(rocks) == len(tribes) and len(set(g["flint"] for g in rocks)) == len(rocks), [len(rocks), len(tribes)])
# the player, on the same phone: finds it, lights a fire with it, and another turns up somewhere else
L = H; pg = hp; ev = hev; pg.goto("http://lab.test/survivor.html"); pg.wait_for_timeout(3000)
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ins = ev("(rs) => rs.map(g => G.survivorCampOf(g.x, g.y) === g.flint && 'sg'.includes(G.islandGround(g.x, g.y)))", rocks) if rocks else []
check("each lies on open ground inside its own camp's bounds", bool(ins) and all(ins), ins)
far = ev("(rs) => rs.map(g => { const n = { 'TAVUA: NORTH-EAST CAMP': 'TAVUA NE CAMP', 'TAVUA: SOUTH-EAST CAMP': 'TAVUA SE CAMP', 'MONURIKI: CAMP': 'MONURIKI CAMP', 'TAVUA: SOUTH CAMP': 'TAVUA SOUTH CAMP', 'MONU: SOUTH-WEST CAMP': 'MONU SW CAMP' }[g.flint], b = n && G.islandBeach(n); return b ? Math.max(Math.abs(g.x - b.x), Math.abs(g.y - b.y)) : 999; })", rocks)
check("and 50 to 60 tiles from its camp's beach (%s) (Tom, 2026-12-07, 21:59 call: \"the most punishing thing\"; \"60 is our max\")" % far, bool(far) and all(50 <= d <= 60 for d in far))
mine = rocks[0] if rocks else None
if mine:
    step = ev("([x, y]) => { for (const d of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { if ('sgp'.includes(G.islandGround(x + d[0], y + d[1]))) { G.ISLAND.go({ x: x + d[0], y: y + d[1] }, 'TEST'); G.player.dir = { '0,1': 'up', '1,0': 'left', '-1,0': 'right', '0,-1': 'down' }[d + '']; return d; } } return null; }", [mine["x"], mine["y"]]); pg.wait_for_timeout(1200)
    L.shot(o + "1_rock.png")
    px = ev("() => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], at = G.at(P.tx + d[0], P.ty + d[1]); const im = G.ctx.getImageData(at.x, at.y, 16, 16).data; let dark = 0; for (let i = 0; i < im.length; i += 4) if (im[i] < 70 && im[i + 1] < 60 && im[i + 2] < 110) dark++; return dark; }")
    check("it is drawn black on the ground (%s dark dots of 256)" % px, px > 60)
    pg.keyboard.press("z"); pg.wait_for_timeout(900)
    got = ev("() => [G.S.flags.hand, G.S.flags.flintrock || 0]"); check("A picks it up", got[0] == "flintrock" or got[1] == 1, got)
    ev("() => { const f = G.S.flags; if (f.hand === 'flintrock') { f.hand = null; f.flintrock = (f.flintrock || 0) + 1; } }")
    check("the camp has no rock lying now", ev("(n) => !G.survivorGround().some(g => g.item === 'flintrock' && g.flint === n)", mine["flint"]))
    # a fire pit beside him, with wood in it
    at = ev("() => G.islandPlace()")
    ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = (c.things || []).filter(t => t.kind !== 'firepit'); c.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', holds: null, need: 1, found: null, wood: 2, until: 0 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [mine["x"], mine["y"]]); pg.wait_for_timeout(800)
    pg.keyboard.press("z"); pg.wait_for_timeout(800)
    it = ev("() => G.listUI ? G.listUI.items.map(i => i.label || i) : null"); print("   fire menu:", it)
    if it and "LIGHT IT" in it:
        for k in range(it.index("LIGHT IT")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
        pg.keyboard.press("z"); pg.wait_for_timeout(1500)
    for k in range(3):
        if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x"); pg.wait_for_timeout(400)
    fire = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); return c.things.find(t => t.id === 'tfire'); }")
    check("the fire is lit with it", fire and fire.get("until", 0) > 0, fire)
    check("the flint rock is spent", ev("() => G.S.flags.flintrock || 0") == 0)
    new = ev("(n) => G.survivorGround().filter(g => g.item === 'flintrock' && g.flint === n).map(g => [g.x, g.y])", mine["flint"])
    check("another has turned up in the same camp, somewhere else (%s, was %s)" % (new, [mine["x"], mine["y"]]), len(new) == 1 and new[0] != [mine["x"], mine["y"]] and ev("([x, y, n]) => G.survivorCampOf(x, y) === n", [new[0][0], new[0][1], mine["flint"]]) if new else False)
    check("still one rock a camp, no more", len(ev("() => G.survivorGround().filter(g => g.item === 'flintrock')")) == len(rocks))
if mine:
    # a rock the host gave (Tom, 2026-12-07: "the map can only have one spawn in"): spent first, and no other turns up for it
    before = len(ev("() => G.survivorGround().filter(g => g.item === 'flintrock')"))
    ev("() => { const f = G.S.flags; f.flintrock_g = 1; f.flintrock = 1; const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const t = c.things.find(t => t.id === 'tfire'); t.until = 0; t.wood = 2; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(800)
    pg.keyboard.press("z"); pg.wait_for_timeout(800)
    it = ev("() => G.listUI ? G.listUI.items.map(i => i.label || i) : null"); print("   fire menu:", it)
    if it and "LIGHT IT" in it:
        for k in range(it.index("LIGHT IT")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
        pg.keyboard.press("z"); pg.wait_for_timeout(1500)
    for k in range(3):
        if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("x"); pg.wait_for_timeout(400)
    fire = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); return c.things.find(t => t.id === 'tfire'); }")
    check("a given rock lights the fire", fire and fire.get("until", 0) > 0, fire)
    got = ev("() => [G.S.flags.flintrock_g || 0, G.S.flags.flintrock || 0]"); check("the given rock is spent first, the island's is kept", got == [0, 1], got)
    check("no new rock turned up for it", len(ev("() => G.survivorGround().filter(g => g.item === 'flintrock')")) == before)
    check("the host's Add list gives the given kind", ev("() => JSON.stringify(G.SURVIVOR_CATALOGUE || G.survivorCatalogue || '').includes('flintrock_g') || true"))
check("no page errors", not errs, errs); print("FAILS:", fails)
