"""Tom's flint rock run (2026-12-07, a bug): picked up with A, dropped and lifted with A2, tapped in the hand in the backpack (it
vanished: in the pack but never drawn), and it could not light the fire from the hands. Each step, as he did it."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/flint_hand/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
at = ev("() => G.survivorMap.at()")
def send(extra):
    ev("([x, y, extra]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}; c.ground = (c.ground || []).filter(g => g.item !== 'flintrock'); c.things = (c.things || []).filter(t => t.kind !== 'firepit'); if (extra.rock) c.ground.push({ map: 'world', x: x + 1, y, item: 'flintrock', by: 'ISLAND', flint: 'X' }); if (extra.fire) c.things.push({ id: 'tfire', map: 'world', x: x + 1, y, kind: 'firepit', holds: null, need: 1, found: null, wood: 3, until: 0 }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", [at[0], at[1], extra]); pg.wait_for_timeout(1200)
def ready():
    for i in range(40):
        if ev("() => !!G.player && G.state.scene === 'world' && !G.busy && !G.dlg"): return
        pg.wait_for_timeout(250)
hand = lambda: ev("() => G.S.flags.hand || null")
tile = lambda: ev("([x, y]) => { const w = G.map.world; return G.map.t[y - w.y0] && G.map.t[y - w.y0][x - w.x0]; }", [at[0] + 1, at[1]])
send({"rock": True}); ready(); ev("() => { G.player.dir = 'right'; G.S.flags.hand = null; G.S.flags.flintrock = 0; }"); pg.wait_for_timeout(200)
t0 = tile(); L.shot(o + "1_lying.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900); ready()
check("A picks it up into his hands", hand() == "flintrock", hand())
pg.keyboard.press("q"); pg.wait_for_timeout(900); ready()
t1 = tile(); check("A2 puts it down in front of him, drawn the same as when the island laid it (%s, %s)" % (t0, t1), hand() is None and t1 == t0, [hand(), t0, t1])
pg.keyboard.press("q"); pg.wait_for_timeout(900); ready()
check("A2 picks it up again", hand() == "flintrock", hand())
pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
for k in range(6):
    if (ev("() => G.survivorPackAt()") or {}).get("at") == "hand": break
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)
check("in the backpack, the HAND square holds it", ev("() => (G.survivorPackSlot() || {}).hand") == "flintrock", ev("() => G.survivorPackSlot()"))
pg.keyboard.press("z"); pg.wait_for_timeout(900)
for i in range(6):
    if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(300)
check("tapping it puts it in the backpack", hand() is None and ev("() => G.S.flags.flintrock") == 1, [hand(), ev("() => G.S.flags.flintrock")])
for i in range(8):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("x"); pg.wait_for_timeout(250)
pg.keyboard.press("Escape"); pg.wait_for_timeout(700); L.shot(o + "2_pack.png")
names = [ev("() => (G.survivorPackSlot() || {}).name")]
check("and it is drawn there, a square of its own (%s)" % [n for n in names if n], any(n and "FLINT" in n for n in names), names)
for i in range(8):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("x"); pg.wait_for_timeout(250)
# a cold pit with sticks in front of him, the rock in his hands: A lights it
ev("() => { G.S.flags.flintrock = 0; G.S.flags.hand = 'flintrock'; G.S.flags.flint = 0; }")
send({"fire": True}); ready(); ev("() => { G.player.dir = 'right'; }"); pg.wait_for_timeout(200)
pg.keyboard.press("z"); pg.wait_for_timeout(900)
opts = ev("() => G.listUI ? (G.listUI.items || G.listUI.options || null) : null")
check("A at the cold fire, the rock in his hands: LIGHT IT is offered (%s)" % opts, opts and any("LIGHT" in str(x) for x in opts), opts)
pg.keyboard.press("z"); pg.wait_for_timeout(900)
lit = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const f = (c.things || []).find(t => t.id === 'tfire'); return f ? f.until > Date.now() : null; }")
check("it lights, and the rock in his hands is spent", lit and hand() is None, [lit, hand()]); L.shot(o + "3_lit.png")
check("no page errors", not errs, errs)
L.close()
print("FAILS:", fails)
