"""The light you carry glides with you (Tom, 2026-12-12: "it's very jumpy because it jumps from square to square it needs to be smooth").
At night, walking, the dim circle round you (and a torch in your hand, by the same sum) moves a few dots a frame, not a whole square at once."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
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
crew = ev("""() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}, h = 9; c.season = { begun: true, begunAt: Date.now() - h * 3600000, cast: [], tribes: [], rules: {}, clock: { day: 7, night: 5, start: Date.now() - h * 3600000 } }; c.things = c.things || []; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.S.flags.hand = 'torch_l'; return c; }""")
p2 = L.cx.new_page(); p2.goto("http://lab.test/survivor.html"); p2.wait_for_timeout(1500)   # (the crew comes in over the channel, as from the host's page)
p2.evaluate("(c) => new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c })", crew)
pg.wait_for_timeout(800)
ev("""() => { window.__glow = []; const V = G.SURVIVOR_VIEW, n0 = V.night; V.night = function (m) { const me = m.lights.filter(l => l[4]).map(l => { const a = G.at(l[0], l[1]); return [a.x + G.cam.x, a.y + G.cam.y]; }); window.__glow.push(me); return n0.call(this, m); }; }""")
# find a direction he can walk
for k in ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"]:
    at0 = ev("() => [G.player.tx, G.player.ty, G.mapId]")
    ev("() => { window.__glow = []; }")
    pg.keyboard.down(k); pg.wait_for_timeout(1500); pg.keyboard.up(k); pg.wait_for_timeout(400)
    if ev("() => [G.player.tx, G.player.ty, G.mapId]") != at0: break
N = ev("() => G.survivorNight()")
check("it is night", N and N["dark"] > 0.5, N)
g = ev("() => window.__glow")
xs = [f[0] for f in g if f]
steps = [max(abs(b[0] - a[0]), abs(b[1] - a[1])) for a, b in zip(xs, xs[1:]) if a != b]
check("he walked and the glow moved", len(steps) >= 4, steps[:20])
check("it glides: no frame moves it a whole square (16 dots); most steps are small", steps and max(steps) < 16 and sorted(steps)[len(steps) // 2] <= 8, steps[:30])
check("no page errors", not errs, errs)
print("\nthe light glides: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
