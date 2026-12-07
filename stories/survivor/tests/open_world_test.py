"""Open world only (2026-12-02): no hand-drawn rooms, the mat lies on the set, you wake on it, old saves land on the beach."""
import sys, os, json; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/open/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && G.map && !!G.map.world"): return True
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
    return False
check("a new game starts out on the set", settle()); pg.wait_for_timeout(500)
at = lambda: ev("() => { const r = G.map.world, P = G.player; return [r.x0 + P.tx, r.y0 + P.ty]; }")
check("only open-world rooms exist", ev("() => Object.keys(G.maps).every(k => /^w-?\\d+_-?\\d+$/.test(k))"), ev("() => Object.keys(G.maps)"))
check("no scripted people", ev("() => G.NPC_DEFS.length") == 0)
check("no sign and no door at the start", ev("() => { const g = ((e => ({ x: e.at.x + 1, y: e.at.y }))(G.islandEntry())); for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if (G.islandGround(g.x + i, g.y + j) === 'S') return false; return Object.keys(G.WARPS).every(k => !G.WARPS[k].length); }"))
check("goal asks for the mat", "mat" in ev("() => G.goalText(G.S.flags)"), ev("() => G.goalText(G.S.flags)"))
L.shot(o + "1_start.png")
# lay the mat: face a clear tile, open the mat menu through the game's own function
face = ev("""() => { const P = G.player, D = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] }; for (const d in D) { const t = G.map.t[P.ty + D[d][1]][P.tx + D[d][0]]; if (typeof t === 'string' && 'sgpeqyG'.includes(t)) { P.dir = d; return d; } } return null; }""")
print("facing", face, at())
ev("() => { G.busy = true; G.matMenu().finally(() => { G.busy = false; }); }"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(900)
mat = ev("() => G.S.flags.matAt"); check("the mat is laid on the set", bool(mat) and mat.get("map") == "world", mat)
settle(6); L.shot(o + "2_mat.png")
check("goal moves on", "Explore" in ev("() => G.goalText(G.S.flags)"))
# walk away (teleport far), save, reload: wake on the mat
ev("() => { const b = G.islandBeach('MONURIKI CAMP'); G.ISLAND.go(b); }"); pg.wait_for_timeout(800)
far = at(); ev("() => G.autosave()"); pg.wait_for_timeout(300)
pg.reload(); pg.wait_for_timeout(2500); settle(); pg.wait_for_timeout(600)
a = at(); check("after a reload you wake on your mat", mat and a == [mat["x"], mat["y"]], [a, mat, far]); L.shot(o + "3_woke.png")
check("the mat is drawn there", ev("() => { const P = G.player; return String(G.map.t[P.ty][P.tx]); }").endswith("+mat"), ev("() => { const P = G.player; return String(G.map.t[P.ty][P.tx]); }"))
# an old save from the hand-drawn camp
raw = ev("() => { const k = G.story.saveKey; return [k, Object.keys(localStorage)]; }"); print(raw)
ev("""() => { const keys = Object.keys(localStorage).filter(k => k.indexOf('survivor-set-save') === 0); keys.forEach(k => { try { const s = JSON.parse(localStorage.getItem(k)); const t = s.save || s; if (t && t.flags) { t.map = 'camp'; t.x = 10; t.y = 10; t.flags.matAt = { x: 5, y: 9 }; t.flags.worldAt = null; t.flags.ground = [{ map: 'clearing', x: 3, y: 3, item: 'idol' }]; t.flags.packAt = { map: 'jungle', x: 4, y: 4 }; localStorage.setItem(k, JSON.stringify(s)); } } catch (e) {} }); }""")
pg.reload(); pg.wait_for_timeout(2500); ok = settle(); pg.wait_for_timeout(500)
g = ev("() => { const e = G.islandEntry(); return e.at; }"); a = at() if ok else None
check("a save from the old camp opens on the beach", ok and a == [g["x"], g["y"]], [a, g, ev("() => [G.S.flags.matAt, G.S.flags.packAt, G.S.flags.ground]")])
L.shot(o + "4_old_save.png")
# the host can still move the player, and the menu has no camp
ev("() => G.ISLAND.go('camp')"); pg.wait_for_timeout(600); check("an old 'to camp' order just sets him on the beach", ev("() => !!G.map.world"))
check("no page errors", not errs, errs)
print("FAILS:", fails); L.close() if hasattr(L, "close") else None
