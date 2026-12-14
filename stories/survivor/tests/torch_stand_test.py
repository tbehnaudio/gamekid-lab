"""The tribal torch and the torch stand (Tom, 2026-12-07): hands only, no going out in the backpack, never lit at camp; lit, it stays lit away from the Tribal set (2026-12-14: lit until snuffed); a stand of 12 bamboo that holds 6."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/stand_"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1) && ok(x - 1, y)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
things = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').things || [])")
tile = lambda dx, dy: ev("([dx, dy]) => { const P = G.player; return String(G.map.t[P.ty + dy][P.tx + dx]); }", [dx, dy])
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
items = lambda: ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
line = lambda: ev("() => G.sanitize(G.survivorHands.line())")
def pick(label):
    it = items() or []; idx = next((i for i, t in enumerate(it) if t.startswith(label)), None)
    if idx is None: return False
    for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); return True
def close():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
face = lambda d: (ev("(d) => { G.player.dir = d; }", d), pg.wait_for_timeout(250))
P = lambda: ev("() => G.survivorPlacing()")
def build(name):
    pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    for k in range(8):
        if ev("() => { const v = G.survivorPackAt(); return v && v.at === 'side' && v.side === 'build'; }"): break
        pg.keyboard.press("ArrowRight" if not ev("() => G.survivorPackAt().at === 'side'") else ("ArrowDown" if ev("() => ['sched', 'journal'].includes(G.survivorPackAt().side)") else "ArrowUp")); pg.wait_for_timeout(150)
    pg.keyboard.press("z"); pg.wait_for_timeout(600); return pick(name)

hand = lambda: ev("() => G.S.flags.hand")
B = ev("() => G.SURVIVOR_BUILDS"); check("the Build list has the torch stand: 20 bamboo, holds 6", B.get("torchstand", {}).get("needs") == {"bamboo": 20} and B["torchstand"]["holds"] == 6, B.get("torchstand"))
# hands only
ev("() => { const f = G.S.flags; f.hand = 'torch'; f.torch = 0; }")
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(700); pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
if ev("() => !!G.survivorPackAt()"): pg.keyboard.press("x"); pg.wait_for_timeout(400)
check("the tribal torch will not go in the backpack", hand() == "torch" and F("torch") == 0, [hand(), F("torch")])
ev("() => { G.S.flags.hand = 'torch_l'; }"); pg.wait_for_timeout(900)
check("lit, away from the Tribal set, it stays lit in his hands (2026-12-14: lit until snuffed)", hand() == "torch_l" and F("torch") == 0, [hand(), F("torch")])
ev("() => { G.S.flags.hand = 'torch'; }")
# the host gives one while his hands are full: it comes to hand when they are free
ev("() => { const f = G.S.flags; f.hand = 'coconut'; f.torch = 1; }"); pg.wait_for_timeout(700); check("a torch given while his hands are full waits", hand() == "coconut" and F("torch") == 1)
ev("() => { G.S.flags.hand = null; }"); pg.wait_for_timeout(900); check("and comes to hand the moment they are free", hand() == "torch" and F("torch") == 0, [hand(), F("torch")])
# the camp fire will not light it
at = ev("() => G.islandPlace()")
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.things = (c.things || []).filter(t => t.kind !== 'firepit'); c.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', holds: null, need: 1, found: null, wood: 3, until: Date.now() + 3 * 3600000 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [at["x"], at["y"] - 1]); pg.wait_for_timeout(900)
face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(800); close(); check("a burning camp fire does not light it", hand() == "torch", hand())
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(t => t.kind !== 'firepit'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(900)
# build a stand
ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 0; }"); face("up")
check("TORCH STAND is in the list", build("TORCH STAND")); pg.keyboard.press("z"); pg.wait_for_timeout(600)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const s = c.things.find(t => t.kind === 'site'); s.got = { bamboo: 19 }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(900)
ev("() => { const f = G.S.flags; f.bamboo = 1; }"); face("up"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(800)
if items(): pick("GIVE") or pick("ADD") or pg.keyboard.press("z"); pg.wait_for_timeout(600)
close()
t = things(); check("with its 20 bamboo it is built: an empty torch stand", len(t) == 1 and t[0]["kind"] == "torchstand" and t[0].get("torches") == [], t); pg.wait_for_timeout(300); L.shot(o + "1_empty.png")
check("it is drawn", tile(0, -1).endswith("+torchstand"), tile(0, -1))
pg.keyboard.press("z"); pg.wait_for_timeout(800); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close(); check("empty-handed at an empty stand: it says what it is (%s)" % s, "0 of 6" in s)
ev("() => { G.S.flags.hand = 'torch'; }"); face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
t = things(); check("A with his torch in his hands: it goes in the stand", hand() is None and t[0]["torches"] == ["YOU"] and tile(0, -1).endswith("+torchstand_1"), [hand(), t[0].get("torches"), tile(0, -1)]); pg.wait_for_timeout(300); L.shot(o + "2_one.png")
ev("() => { G.S.flags.hand = 'ttorch'; }"); face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(900); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close()
check("a trail torch does not go in: tribal torches only (%s)" % s, hand() == "ttorch" and things()[0]["torches"] == ["YOU"] and "tribal" in s)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things[0].torches = ['SOMEONE ELSE']; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.S.flags.hand = null; }"); pg.wait_for_timeout(900)
face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(800); close(); check("another player's torch is not his to take out", hand() is None and things()[0]["torches"] == ["SOMEONE ELSE"], [hand(), things()[0]["torches"]])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things[0].torches = ['SOMEONE ELSE', 'YOU']; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(900)
face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(900); close(); check("empty-handed, A takes his own back out", hand() == "torch" and things()[0]["torches"] == ["SOMEONE ELSE"], [hand(), things()[0]["torches"]])
ev("() => { G.S.flags.hand = 'torch_l'; }"); face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
face("up"); pg.keyboard.press("z"); pg.wait_for_timeout(900); close(); check("a lit torch put in the stand comes back out lit (2026-12-14: lit until snuffed)", hand() == "torch_l", hand())
check("no page errors", not errs, errs); print("FAILS:", fails)
