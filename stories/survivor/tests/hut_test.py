"""The hut goes up in three steps, and the BUILD list shows only the next one (Tom, 2026-12-11, 08:43 to 08:50): the platform, then walls
of fronds, then the roof. No roof without walls. After the host's Break the walls go back first, then the roof, each for half."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/hut/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
B = ev("() => window.SURVIVOR_CATALOG.BUILDS"); K = ev("() => window.SURVIVOR_CATALOG.TUNE.storm.repair")
check("the catalogue: walls are fronds, go on a platform, and the roof comes after them", set(B["walls"]["needs"]) == {"frond"} and B["walls"]["on"] == "platform" and B["walls"]["sets"] == "walls" and B["shelter"]["after"] == "walls" and B["walls"]["storm"], B["walls"])
def lines():
    ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
    n = ev("() => G.listUI ? G.listUI.items.map(s => String(s).trim()) : []"); mk.close(pg, ev); return n
has = lambda n, w: any(s.startswith(w) for s in n)
give = lambda needs: ev("(n) => { const f = G.S.flags; f.hand = null; ['bamboo', 'frond', 'twine'].forEach(k => { f[k] = n[k] || 0; }); }", needs)
root = lambda: ev("() => ((JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}).things || []).find(c => (c.kind === 'platform' || c.kind === 'shelter') && !c.of) || null")
tile = lambda: ev("() => { const r = G.map.world, P = G.player; const l = G.maps[G.mapId].t[P.ty + 1][P.tx]; return typeof l === 'string' ? l : (l && l.id) || String(l); }")
n = lines()
check("to begin with the list has neither walls nor roof, and (2026-12-13) no platform: that comes with the tribe's plans", not has(n, "SHELTER PLATFORM") and not has(n, "SHELTER WALLS") and not has(n, "SHELTER ROOF"), n)
give(B["platform"]["needs"]); mk.make(pg, ev, "SHELTER PLATFORM"); r = root()
check("the platform is built", r and r["kind"] == "platform" and not r.get("walls"), r)
n = lines()
check("now WALLS is on the list, and still no ROOF: one step at a time", has(n, "SHELTER WALLS") and not has(n, "SHELTER ROOF"), n)
pg.screenshot(path=o + "1_platform.png")
give(B["walls"]["needs"]); mk.make(pg, ev, "SHELTER WALLS", move=False); r = root()
check("WALLS go on the platform: %s, and it is walled" % B["walls"]["needs"], r and r["kind"] == "platform" and r.get("walls") is True and not r.get("up") and ev("() => (G.S.flags.frond || 0)") == 0, r)
pg.screenshot(path=o + "2_walled.png")
n = lines()
check("now ROOF is on the list, and WALLS is gone from it", has(n, "SHELTER ROOF") and not has(n, "SHELTER WALLS"), n)
give(B["shelter"]["needs"]); mk.make(pg, ev, "SHELTER ROOF", move=False); r = root()
check("the roof goes on the walled platform: a hut", r and r["kind"] == "shelter" and r.get("walls") is True, r)
pg.screenshot(path=o + "3_hut.png")
n = lines()
check("with the hut done, neither step is on the list", not has(n, "SHELTER WALLS") and not has(n, "SHELTER ROOF"), n)
# ---- after the host's Break (as crew.js leaves it: hut_break_test.py checks that it does): walls first, then the roof, each for half
half = lambda needs: {k: -(-v * K // 1) for k, v in needs.items()}
ev("""(h) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things.forEach(q => { if (q.kind === 'shelter') q.kind = 'platform'; }); const r = c.things.find(q => q.kind === 'platform' && !q.of); delete r.wear; r.walls = false;
  r.up = { makes: 'walls', need: h.w, got: {}, by: 'BREAK', fix: true }; r.owes = [{ makes: 'shelter', need: h.r, got: {}, by: 'BREAK', fix: true }]; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", {"w": half(B["walls"]["needs"]), "r": half(B["shelter"]["needs"])})
pg.wait_for_timeout(1200); r = root()
check("after a Break: a bare platform, its walls going back", r and r["kind"] == "platform" and not r.get("walls") and r["up"]["makes"] == "walls", r)
give(half(B["walls"]["needs"])); mk.hold_a(pg, ev); r = root()
check("the walls go back for half (%s), and then the roof is what is going up" % half(B["walls"]["needs"]), r and r.get("walls") is True and r.get("up") and r["up"]["makes"] == "shelter" and not r.get("owes"), r)
give(half(B["shelter"]["needs"])); mk.hold_a(pg, ev); r = root()
check("the roof goes back for half: the hut stands again", r and r["kind"] == "shelter" and r.get("walls") is True and not r.get("up"), r)
check("no page errors", not errs, errs[:3])
print("\nthe hut, its steps: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
