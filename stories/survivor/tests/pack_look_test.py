"""A backpack is look only (Tom, 2026-12-04): anyone can look in one set down, nobody but its owner takes from it or moves it."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/"; fails = []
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
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
def crew(js): ev("(js) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); (new Function('c', 'spot', js))(c, " + str(spot) + "); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); const b = new BroadcastChannel('survivor-island'); b.postMessage({ t: 'crew', crew: c }); }", js); pg.wait_for_timeout(600)
stored = lambda: ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
tile = lambda dy: ev("(dy) => { const P = G.player; return String(G.map.t[P.ty + dy][P.tx]); }", dy)
# SAM's backpack, set down on the tile above, with an idol in it
crew("c.packs = { SAM: { map: 'world', x: spot[0], y: spot[1] - 1, inside: 'A hidden immunity idol\\nCoconuts: 2\\nPillow: 1' } };")
check("another player's backpack lies there in my game", tile(-1).endswith("+pack"), tile(-1))
ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(300); L.shot(o + "packlook_1_there.png")
HAVE = "() => { const f = G.S.flags; return JSON.stringify([f.idol, f.moreIdols || 0, f.advantage || 0, f.coconut || 0, f.pillow || 0, f.hand || null, f.packAt || null]); }"
before = ev(HAVE)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
ui = ev("() => G.panelUI ? { title: G.panelUI.title, lines: G.panelUI.lines } : null")
check("A opens it: SAM'S BACKPACK", bool(ui) and ui["title"] == "SAM'S BACKPACK", ui)
check("everything in it shows, the idol too", bool(ui) and any("idol" in l for l in ui["lines"]) and any("Coconuts: 2" in l for l in ui["lines"]) and any("Pillow" in l for l in ui["lines"]), ui)
check("no menu: nothing to pick, nothing to take", not ev("() => !!G.listUI")); L.shot(o + "packlook_2_inside.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500)
if ev("() => !!G.panelUI"): pg.keyboard.press("x"); pg.wait_for_timeout(400)
check("it closes; I took nothing (idol, coconuts, pillow, hands all as before)", not ev("() => !!G.panelUI") and ev(HAVE) == before, [ev("() => !!G.panelUI"), before, ev(HAVE)])
check("it has not moved and is still SAM's", tile(-1).endswith("+pack") and stored()["packs"]["SAM"]["y"] == spot[1] - 1)
pg.keyboard.press("q"); pg.wait_for_timeout(600)   # A2: the magnet does not lift a backpack
check("A2 does not take it", tile(-1).endswith("+pack") and not ev("() => G.S.flags.hand") and "SAM" in stored()["packs"], [tile(-1), ev("() => G.S.flags.hand")])
for k in range(3):
    if ev("() => !!G.panelUI || !!G.dlg || !!G.listUI"): pg.keyboard.press("x"); pg.wait_for_timeout(350)
# my own: set down below me, what is in it is told to everyone, and it is still mine to pick up
ev("() => { const f = G.S.flags; f.coconut = 3; f.packAt = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty + 1); G.syncIsland(); G.player.dir = 'down'; }"); pg.wait_for_timeout(1500)
mine = (stored().get("packs") or {}); me = [k for k in mine if k != "SAM"]
check("mine set down: the crew is told where and what is in it", len(me) == 1 and "Coconuts: 3" in (mine[me[0]].get("inside") or ""), mine)
pg.keyboard.press("z"); pg.wait_for_timeout(600)
it = ev("() => G.listUI ? (G.listUI.items || G.listUI.list || []).map(t => String(t.label || t)) : null")
check("my own still offers PICK IT UP", bool(it) and it[0] == "PICK IT UP", it)
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("and it goes back on", not ev("() => G.S.flags.packAt"))
pg.wait_for_timeout(1200); check("then the crew no longer lists mine; SAM's stays", list((stored().get("packs") or {}).keys()) == ["SAM"], stored().get("packs"))
# SAM picks theirs up: it goes from my game
crew("c.packs = {};"); check("SAM picks it up: gone from my game", not tile(-1).endswith("+pack"), tile(-1))
check("no page errors", not errs, errs)
print("FAILS:", fails)
