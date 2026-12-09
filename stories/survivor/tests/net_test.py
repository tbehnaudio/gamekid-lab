"""The twine net a player makes (Tom, 2026-12-09): "I'm fine with a net you build too"; made gear about half as good as won; "the price alone
will be fine"; the catch is "not locked to a person". 30 twine; worked by two; 2 to 4 fish a cast; two casts a day in a camp's water (C)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/net/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
def close(key="x"):
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press(key); pg.wait_for_timeout(300)
said = lambda: ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
C = ev("() => ({ craft: G.SURVIVOR_CRAFTS.net, tune: G.SURVIVOR_NET, builds: Object.keys(G.SURVIVOR_BUILDS).length, crafts: Object.keys(G.SURVIVOR_CRAFTS), vau: window.SURVIVOR_CATALOG.RESOURCES.vau })")
T = C["tune"]; start = C["vau"]["camp"]["n"] * C["vau"]["gives"]["twine"]["each"]
check("the catalogue: a twine net is made of 30 twine", C["craft"]["needs"] == {"twine": 30}, C["craft"])
check("the price is the brake: it is more twine than a camp's trees hold at the start (%d)" % start, C["craft"]["needs"]["twine"] > start, start)
check("2 to 4 fish a cast, two casts a day in one camp's water, the second person within 2 tiles", T["fish"] == [2, 4] and T["casts"] == 2 and T["near"] == 2, T)
def make():
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    for k in range(C["builds"] + C["crafts"].index("net")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
    pg.keyboard.press("z"); pg.wait_for_timeout(700)
ev("() => { const f = G.S.flags; f.hand = null; f.twine = 29; f.net = 0; f.pole = 0; f.fishgear = 0; f.fish = 0; }"); make(); close()
check("with 29 twine nothing is made", F("net") == 0 and F("twine") == 29, [F("net"), F("twine")])
ev("() => { G.S.flags.twine = 30; }"); make(); close()
check("with 30 it is made, and the twine is spent", F("net") == 1 and F("twine") == 0, [F("net"), F("twine")])
shore = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, sea = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W'].includes(t.split('~')[0]); for (let q = 1; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if (!'sgp'.includes(G.islandGround(x, y))) continue; for (const d of [[0, -1, 'up'], [1, 0, 'right'], [-1, 0, 'left'], [0, 1, 'down']]) if (sea(G.islandGround(x + d[0], y + d[1]))) return [x, y, d[2]]; } return null; }")
def stand(): ev("([x, y, d]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = d; G.S.flags.boat = false; }", shore); pg.wait_for_timeout(900)
lying = lambda: ev("() => G.survivorGround().filter(q => q.item === 'fish').length")
left = lambda: ev("([x, y]) => G.survivorNet(x, y).left", shore[:2])
stand(); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = said(); close("z")
check("alone, the net is not cast: it takes two", "takes two" in s and lying() == 0 and left() == 2, [s, lying(), left()])
ev("""() => { const P = G.player, t = G.map.t, PL = 'sgp'; let at = null; [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2]].some(([i, j]) => { const c = t[P.ty + j] && t[P.ty + j][P.tx + i]; if (typeof c === 'string' && PL.includes(c[0])) { at = [P.tx + i, P.ty + j]; return true; } });
  const w = G.ISLAND.where(G.mapId, at[0], at[1]); window.__ch = new BroadcastChannel('survivor-island'); window.__ch.postMessage({ t: 'cast', list: [{ id: 'm1', name: 'MATE', tribe: 0, look: { hair: 15, hairStyle: 0, skin: 8, cloth: 'tribe' }, buff: 9, x: w.x, y: w.y, dir: 'down' }] }); }""")
pg.wait_for_timeout(900)
print("   mate:", ev("() => G.npcs.filter(n => n.cast && n.map === G.mapId).map(n => [n.tx, n.ty])"), ev("() => [G.player.tx, G.player.ty]"))
def cast():
    n0 = lying()
    for k in range(T["work"] + 2):
        pg.keyboard.press("z"); pg.wait_for_timeout(450)
        if ev("() => !!G.dlg"): break
    pg.wait_for_timeout(2600); return lying() - n0
n1 = cast(); L.shot(o + "1_cast.png")
check("with someone standing by, the cast brings 2 to 4 fish onto the sand", 2 <= n1 <= 4 and left() == 1, [n1, left()])
check("the fish are not in his pack: they lie there for whoever picks them up", F("fish") == 0, F("fish"))
close("z"); n2 = cast()
check("a second cast the same day: 2 to 4 more, and the water is spent", 2 <= n2 <= 4 and left() == 0, [n2, left()])
close("z"); pg.keyboard.press("z"); pg.wait_for_timeout(800); s = said(); close("z"); n3 = lying()
check("a third gives nothing and says so", "enough" in s and n3 == n1 + n2, [s, n3])
ev("() => { const n = G.survivorCrew().nets; Object.keys(n).forEach(k => { n[k][0] = 'yesterday'; }); }")
check("the next day the water gives two casts again", left() == 2, left())
ev("() => { G.S.flags.fishgear = 1; G.S.flags.net = 1; G.S.flags.hand = null; G.S.flags.fishNext = Date.now() + 600000; }"); pg.keyboard.press("z"); pg.wait_for_timeout(900)
check("with the spear in the pack too, the spear is what he fishes with unless the net is in his hands", ev("() => !!G.survivorFishing()")); pg.keyboard.press("x"); pg.wait_for_timeout(500)
check("no page errors", not errs, errs); print("FAILS:", fails)
