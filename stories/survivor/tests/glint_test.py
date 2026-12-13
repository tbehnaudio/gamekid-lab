"""The moonlit glint (Tom, 2026-12-13, 07:14): a thing the host hid under the water is not seen by day; at night it glints, unless he said no."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/call0727/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ev("() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; G.ISLAND.go({ x: 4492, y: 2552 }, false); G.player.dir = 'up'; }"); pg.wait_for_timeout(800)
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(2600); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(900)
pg.keyboard.press("e"); pg.wait_for_timeout(1300)
ev("""() => { const S = G.survivorDive.now(); S.breath = S.full; S.x = 60; S.y = G.survivorDive.floorAt(S.pool, 60) - 2.5; const c = G.survivorCrew(); c.things = c.things || [];
  c.things.push({ id: 'gl1', map: 'dive', pool: S.pool.camp, px: 62, x: 0, y: 0, kind: 'spot', holds: { type: 'idol' }, need: 2, found: null, glint: true }, { id: 'gl2', map: 'dive', pool: S.pool.camp, px: 57.5, x: 0, y: 0, kind: 'spot', holds: { type: 'note' }, need: 2, found: null, glint: false }); }""")
seen = lambda: ev("() => { const v = G.SURVIVOR_VIEW.dive, keep = v; let got = null; G.SURVIVOR_VIEW.dive = S => { got = (S.glints || []).map(g => g.k); return keep(S); }; return new Promise(r => setTimeout(() => { G.SURVIVOR_VIEW.dive = keep; r(got); }, 200)); }")
day = seen()
check("by day: nothing glints, nothing shows (%s)" % day, day == [], day)
ev("() => { window.__night = G.survivorNight; G.survivorNight = () => ({ dark: 1 }); }")
nt = seen(); pg.wait_for_timeout(100); L.shot(o + "3_moonlit_glint.png")
check("at night: the one he left to glint glints; the one he said no to does not (%s)" % nt, nt == ['gl1'], nt)
check("no page errors", not errs, errs)
L.close()
print("\nglint: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
print("FAILS:", fails)
