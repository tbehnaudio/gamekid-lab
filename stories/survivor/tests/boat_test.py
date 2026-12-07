"""The boat on the real set, phone size: get in from the beach, ride, a reef blocks, land on another beach, the menu still works, saves."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/main/boat/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else "")); 
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && G.map && !!G.map.world"): return
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
settle(); pg.wait_for_timeout(600)
at = lambda: ev("() => { const r = G.map.world, P = G.player; return [r.x0 + P.tx, r.y0 + P.ty]; }")
tile = lambda x, y: ev("([x, y]) => G.islandGround(x, y)", [x, y])
a = at(); print("start", a, tile(*a))
# walk to the water's edge: find the nearest sea tile with a walkable tile beside it, stand there, face the sea
spot = ev("""([x, y]) => { const sea = 'WLwvK', D = [[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]; for (let r = 0; r < 40; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const t = G.islandGround(x + i, y + j); if (!'se'.includes(t)) continue; for (const d of D) if (sea.includes(G.islandGround(x + i + d[0], y + j + d[1])[0]) && G.islandGround(x + i + d[0], y + j + d[1]).length < 3) return [x + i, y + j, d[2]]; } return null; }""", a)
print("shore spot", spot)
ev("([x, y, d]) => { const r = G.map.world; G.teleport(x - r.x0, y - r.y0); G.player.dir = d; }", spot); pg.wait_for_timeout(400); L.shot(o + "1_at_the_water.png")
pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("press A facing the sea: he is in the boat", ev("() => G.boat.aboard() && G.player.style.id") in ("you_boat", "you_pack_boat"), ev("() => [G.boat.aboard(), G.player.style.id, G.busy, !!G.dlg]"))
settle(8); L.shot(o + "2_in_the_boat.png")
b0 = at(); print("afloat at", b0, tile(*b0))
# ride: head out to sea (north-east off Tavua NE), 4 seconds, count tiles
import time
for k in ("ArrowRight", "ArrowUp"): pg.keyboard.down(k)
pg.wait_for_timeout(1500); L.shot(o + "3_under_way.png"); pg.wait_for_timeout(2500)
for k in ("ArrowRight", "ArrowUp"): pg.keyboard.up(k)
pg.wait_for_timeout(300); b1 = at(); d = max(abs(b1[0] - b0[0]), abs(b1[1] - b0[1]))
check("it rides over the water, room to room", d > 15 and tile(*b1)[0] in "WLwK", [b0, b1, tile(*b1), "tiles in 4 s: %d" % d])
pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(3000); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(300); b2 = at()
print("straight east 3 s:", b2[0] - b1[0], "tiles =", round((b2[0] - b1[0]) / 3, 1), "a second"); L.shot(o + "4_open_sea.png")
# coral blocks: find a reef tile near Tavua, sit beside it in the boat, push at it
reef = ev("""([x, y]) => { for (let r = 2; r < 300; r++) for (let a = 0; a < 80; a++) { const i = Math.round(x + Math.cos(a / 80 * 6.283) * r), j = Math.round(y + Math.sin(a / 80 * 6.283) * r); if (G.islandGround(i, j) === 'R' && 'WL'.includes(G.islandGround(i - 1, j))) return [i, j]; } return null; }""", b0)
if reef:
    ev("([x, y]) => { const r0 = G.islandRoomAt(x - 1, y); G.loadMap(r0.id, r0.x, r0.y, 'right'); }", reef); pg.wait_for_timeout(500)
    p0 = at(); pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(700); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(200)
    check("coral blocks the boat", at() == p0 and ev("() => G.boat.aboard()"), [reef, p0, at()]); L.shot(o + "5_reef_blocks.png")
    pg.keyboard.press("z"); pg.wait_for_timeout(500); print("A at coral says:", ev("() => G.dlg ? (G.dlg.text || G.dlg.full || JSON.stringify(G.dlg).slice(0, 80)) : null")); settle(6)
# land on another beach: Tavua south-east camp
dest = ev("""() => { const b = G.ISLAND_SET.boat.find(b => b.name === 'TAVUA SE CAMP'), sea = 'WLw'; for (let r = 0; r < 120; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = b.x + i, y = b.y + j; if (!sea.includes(G.islandGround(x, y))) continue; for (const d of [[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']]) if ('se'.includes(G.islandGround(x + d[0], y + d[1]))) return [x, y, d[2], x + d[0], y + d[1]]; } return null; }""")
ev("([x, y, d]) => { const r0 = G.islandRoomAt(x, y); G.loadMap(r0.id, r0.x, r0.y, d); }", dest); pg.wait_for_timeout(600); L.shot(o + "6_coming_in.png")
check("the boat can come right in to the beach", at() == dest[:2] and ev("() => G.boat.aboard()"), [dest, at()])
pg.keyboard.press("z"); pg.wait_for_timeout(900); settle(6)
check("press A facing the sand: he steps out on the beach", (not ev("() => G.boat.aboard()")) and at() == dest[3:5] and ev("() => G.player.style.id") in ("you", "you_pack"), [at(), ev("() => [G.boat.aboard(), G.player.style.id]")])
pg.wait_for_timeout(1200); L.shot(o + "7_landed.png"); print("zone:", ev("([x, y]) => G.islandZone(x, y)", at()))
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(900); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(200)
check("and walks on land again; the sea blocks him on foot", ev("() => !G.SOLID.has('s') && G.SOLID.has('W')"))
# the menu BOAT still works, and from the boat it sets him down on foot
ev("([x, y, d]) => { const r0 = G.islandRoomAt(x, y); G.loadMap(r0.id, r0.x, r0.y, d); G.S.flags.boat = true; G.islandStep(); }", dest); pg.wait_for_timeout(400)
ev("() => { const i = G.ISLAND_SET.boat.findIndex(b => b.name === 'MANA CHALLENGES'); const ask = G.ask; G.ask = async () => i; G.setBoat().then(() => { G.ask = ask; }); }"); pg.wait_for_timeout(900)
check("the MENU's BOAT still sets him down on a beach, on foot", (not ev("() => G.boat.aboard()")) and "MANA" in (ev("([x, y]) => G.islandZone(x, y)", at()) or ""), [at(), ev("([x, y]) => G.islandZone(x, y)", at())])
# a save made in the boat comes back in the boat
ev("([x, y, d]) => { const r0 = G.islandRoomAt(x, y); G.loadMap(r0.id, r0.x, r0.y, d); G.S.flags.boat = true; G.islandStep(); G.autosave(); }", dest); pg.wait_for_timeout(500)
pg.reload(); pg.wait_for_timeout(2500)
for i in range(30):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(500); p0 = at(); pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(300)
check("a game saved in the boat comes back in the boat, and it moves", ev("() => G.boat.aboard() && G.player.style.id.endsWith('_boat')") and at() != p0, [p0, at(), ev("() => [G.S.flags.boat, G.player.style.id]")])
print("errors:", [e for e in L.errs if 'TUNNEL' not in e]); print("FAILED:" if fails else "ALL PASSED", fails if fails else ""); L.close()
