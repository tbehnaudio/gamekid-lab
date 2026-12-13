"""(2026-12-12: the clear spot is all one ground, so no slanted edge of sand and grass sits under the build.)
One way of building, for the tests (2026-12-11): a thing on BUILD is set down with the marker, filled, and (a mat, a pole, a net) picked
up from where it lies. Each step is one press of A, as a player does it."""
SPOT = """() => { const r = G.map.world, P = G.player, ok = (x, y) => { const t = G.islandGround(x, y); return t === 's' || t === 'g'; }, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, crew = (JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}).things || [];
  for (let d = 0; d < 60; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const x = x0 + dx, y = y0 + dy; let free = true; const k0 = G.islandGround(x, y); for (let j = -2; j <= 2 && free; j++) for (let i = -2; i <= 2 && free; i++) if (!ok(x + i, y + j) || G.islandGround(x + i, y + j) !== k0 || G.survivorGround().some(g => g.x === x + i && g.y === y + j) || crew.some(c => c.x === x + i && c.y === y + j)) free = false; if (free) { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'down'; return [x, y]; } } return null; }"""
AHEAD = """() => { const r = G.map.world, P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = r.x0 + P.tx + d[0], y = r.y0 + P.ty + d[1], crew = (JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}).things || [];
  return { thing: crew.find(c => c.x === x && c.y === y) || null, ground: G.survivorGround().find(g => g.x === x && g.y === y) || null }; }"""
def close(pg, ev, key="x"):
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press(key); pg.wait_for_timeout(280)
def tap_a(pg, ev):
    """a true tap of A: at a thing being built, only the one piece in the hands goes in (2026-12-13)"""
    pg.keyboard.press("z"); pg.wait_for_timeout(700); close(pg, ev)
def press_a(pg, ev):
    """A, held a moment (2026-12-13): at a thing being built everything carried that it wants goes in, as one press of A did before; anywhere
    else A acts the moment it goes down, so this is a plain press"""
    pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(500); close(pg, ev)
def hold_a(pg, ev, ms=420):
    """HOLD A (2026-12-13): at a thing that takes materials, everything that applies goes in from the hands and the backpack"""
    pg.keyboard.down("z"); pg.wait_for_timeout(ms); pg.keyboard.up("z"); pg.wait_for_timeout(600); close(pg, ev)
def spot(pg, ev):
    at = ev(SPOT); pg.wait_for_timeout(900); return at
def ahead(ev): return ev(AHEAD)
def pack_it(ev, k):
    """what was picked up into the hands goes in the backpack, as the tests of the thing itself expect"""
    ev("(k) => { const f = G.S.flags; if (f.hand === k) { f.hand = null; f[k] = (f[k] || 0) + 1; } }", k)
def make(pg, ev, word, give=True, pick=None, move=True):
    """BUILD, the line that starts with `word`, the marker set down ahead; give: A puts in what is carried; pick: A picks up what lies there
    (a key of G.S.flags, e.g. 'net'). Returns the list's lines."""
    if move: spot(pg, ev)
    if word.startswith("SHELTER PLATFORM"):   # (2026-12-13) not on the list: the tribe's plans in the hands, A marks the spot, A again sets it, and (alone in the tribe) A agrees it
        ev("() => { G.S.flags.hand = 'plans'; }"); pg.wait_for_timeout(200)
        pg.keyboard.press("z"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(600); close(pg, ev); press_a(pg, ev)
        if give: hold_a(pg, ev)
        return ["SHELTER PLATFORM"]
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    items = ev("() => G.listUI ? G.listUI.items.map(s => String(s).trim()) : null") or []
    i = [k for k, s in enumerate(items) if s.startswith(word)]
    if not i: close(pg, ev); return items
    for k in range(i[0]): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(110)
    pg.keyboard.press("z"); pg.wait_for_timeout(600)          # the line: the marker shows
    pg.keyboard.press("z"); pg.wait_for_timeout(600); close(pg, ev)   # A sets it down
    if give: hold_a(pg, ev)
    if pick: press_a(pg, ev); pack_it(ev, pick)
    return items
