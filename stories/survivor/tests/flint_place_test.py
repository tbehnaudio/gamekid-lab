"""The flint rock lies in a new place each time the rocks are laid (Tom, 2026-12-09: "the flint rock is not spawning in a random place").
It was worked out from the camp's name alone, so every season's first rock lay on the same tile."""
import sys; sys.path.insert(0, "/home/claude/tools")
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
pg.wait_for_timeout(2600)
R = ev("""() => { const camps = G.ISLAND_SET.bounds.filter(q => q.kind === 'camp').map(q => q.name), T = G.SURVIVOR_TABLES().FLINT, out = {};
  camps.forEach(c => { const b = G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach(q.name)).find(p => p && G.survivorCampOf(p.x, p.y) === c); if (!b) return;
    const spots = []; for (let s = 1; s <= 12; s++) { const at = G.survivorFlintSpot(c, 0, 1700000000000 + s * 7919000); spots.push(at ? [at.x, at.y, Math.max(Math.abs(at.x - b.x), Math.abs(at.y - b.y))] : null); }
    const again = G.survivorFlintSpot(c, 0, 1700000000000 + 7919000); out[c] = { spots, again: again && [again.x, again.y], band: T }; }); return out; }""")
check("camps were looked at", len(R) >= 3, list(R.keys()))
for c, q in R.items():
    sp = [s for s in q["spots"] if s]; distinct = len(set((s[0], s[1]) for s in sp))
    check(c + ": laid 12 times, the first rock lies in at least 10 different places", len(sp) == 12 and distinct >= 10, distinct)
    check(c + ": always in the band from the beach (%s)" % q["band"], all(q["band"][0] <= s[2] <= q["band"][1] for s in sp), [s[2] for s in sp])
    check(c + ": the same laying gives the same place on every device", q["again"] == sp[0][:2], [q["again"], sp[0]])
check("no page errors", not errs, errs); print("FAILS:", fails)
