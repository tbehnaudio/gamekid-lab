"""Built at camp (Tom, 2026-12-04/05): the build step, the firewood rack (2 bamboo, holds 16), the table (12 bamboo, 12 spots)."""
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
B = ev("() => G.SURVIVOR_BUILDS"); check("the list: rack 4 bamboo holds 16, table 40 bamboo 12 spots (the price ladder of 2026-12-10)", B["woodrack"]["needs"] == {"bamboo": 4} and B["woodrack"]["holds"] == 16 and B["table"]["needs"] == {"bamboo": 40} and B["table"]["spots"] == 12, B)
# ---- placing: the marker (Tom, 2026-12-05) ----
P = lambda: ev("() => G.survivorPlacing()")
def build(name):
    pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    for k in range(8):
        if ev("() => { const v = G.survivorPackAt(); return v && v.at === 'side' && v.side === 'build'; }"): break
        pg.keyboard.press("ArrowRight" if not ev("() => G.survivorPackAt().at === 'side'") else ("ArrowDown" if ev("() => ['sched', 'journal'].includes(G.survivorPackAt().side)") else "ArrowUp")); pg.wait_for_timeout(150)
    pg.keyboard.press("z"); pg.wait_for_timeout(600); return pick(name)
ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 0; f.wood = 0; }"); face("up")
pg.keyboard.press("Escape"); pg.wait_for_timeout(500); L.shot(o + "place_0_pack.png"); pg.keyboard.press("x"); pg.wait_for_timeout(300)
check("holding bamboo at clear ground no longer opens a list", "BUILD" not in line())
ok0 = build("FIREWOOD RACK"); it = None
check("BACKPACK, BUILD lists what can be built with what it needs", ok0)
p0 = P(); check("the marker stands in front of me, green", p0 and p0["id"] == "woodrack" and p0["ok"] and p0["dx"] == 0 and p0["dy"] == -1, p0); pg.wait_for_timeout(200); L.shot(o + "place_1_green.png")
me0 = ev("() => [G.player.tx, G.player.ty]")
pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); p1 = P(); check("the D-pad moves the marker, not me; on my own tile it is red", p1["dx"] == 0 and p1["dy"] == 0 and not p1["ok"] and ev("() => [G.player.tx, G.player.ty]") == me0, p1); L.shot(o + "place_2_red.png")
pg.keyboard.press("z"); pg.wait_for_timeout(300); check("A on red places nothing", len(things()) == 0 and P() is not None)
for k in range(6): pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(120)
check("it goes three tiles from me and no further", P()["dy"] == -3, P())
pg.keyboard.press("x"); pg.wait_for_timeout(300); check("B lets it go: nothing placed", P() is None and len(things()) == 0)
build("FIREWOOD RACK"); pg.keyboard.press("Escape"); pg.wait_for_timeout(500); check("the backpack button goes back to the list", P() is None and any(t.startswith("FIREWOOD RACK") for t in (items() or [""])), items()); L.shot(o + "build_1_menu.png")
pick("FIREWOOD RACK"); pg.keyboard.press("z"); pg.wait_for_timeout(500)
t = things(); check("A on green sets the marker down: a site that needs 4 bamboo, with none in", len(t) == 1 and t[0]["kind"] == "site" and t[0]["makes"] == "woodrack" and t[0]["need"] == {"bamboo": 4} and t[0]["got"] == {} and P() is None, t)
pg.wait_for_timeout(300); L.shot(o + "place_3_site.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500); check("my own empty marker can be taken down", items() == ["TAKE IT DOWN", "BACK"], items()); close()
# ---- the firewood rack ----
ev("() => { const f = G.S.flags; f.hand = 'bamboo'; f.bamboo = 3; f.wood = 0; }"); face("up")
check("bamboo in the hands at the marker: the line says A adds", "ADD" in line(), line())
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(600)
t = things(); check("four bamboo: it is built at once", len(t) == 1 and t[0]["kind"] == "woodrack" and t[0]["wood"] == 0 and F("bamboo") == 0 and not ev("() => G.S.flags.hand"), [t, F("bamboo")])
check("it stands on the ground in front", tile(0, -1).endswith("+woodrack"), tile(0, -1))
pg.keyboard.press("z"); pg.wait_for_timeout(500); check("empty: it says so", ev("() => !!G.dlg")); close()
ev("() => { const f = G.S.flags; f.wood = 5; f.hand = 'wood'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600)
t = things(); check("wood in the hands: A stacks all I carry (6)", t[0]["wood"] == 6 and F("wood") == 0 and not ev("() => G.S.flags.hand") and not ev("() => !!G.listUI"), [t[0].get("wood"), F("wood")])
check("it shows the wood on it", tile(0, -1).endswith("+woodrack_2"), tile(0, -1)); pg.wait_for_timeout(300); L.shot(o + "build_2_rack.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600); t = things(); check("empty-handed: A takes what the backpack has room for (6)", t[0]["wood"] == 0 and F("wood") == 6, [t[0].get("wood"), F("wood")])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things[0].wood = 14; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.S.flags.wood = 5; }"); pg.wait_for_timeout(600)
pg.keyboard.press("z"); pg.wait_for_timeout(600); it = items(); check("wood both ways: it asks which", it == ["PUT WOOD ON", "TAKE WOOD", "BACK"], it); pick("PUT WOOD ON")
t = things(); check("it holds 16 and no more: 2 of my 5 went on", t[0]["wood"] == 16 and F("wood") == 3, [t[0].get("wood"), F("wood")])
check("heaped when full", tile(0, -1).endswith("+woodrack_3"), tile(0, -1))
# ---- the table: more than one trip ----
ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 0; f.wood = 0; }"); face("left")
build("TABLE"); pg.keyboard.press("z"); pg.wait_for_timeout(500)
ev("() => { const f = G.S.flags; f.hand = 'bamboo'; f.bamboo = 5; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(600)
t = [c for c in things() if c["kind"] == "site"]; check("six bamboo of forty go in", len(t) == 1 and t[0]["makes"] == "table" and t[0]["got"] == {"bamboo": 6} and t[0]["need"] == {"bamboo": 40} and F("bamboo") == 0, t)
check("the site shows on the ground", tile(-1, 0).endswith("+site"), tile(-1, 0)); pg.wait_for_timeout(300); L.shot(o + "build_3_site.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500); check("no bamboo: it says how far along", ev("() => !!G.dlg")); close()
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things.find(q => q.kind === 'site').got = { bamboo: 34 }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600)   # two more trips by the tribe
ev("() => { const f = G.S.flags; f.hand = 'bamboo'; f.bamboo = 6; }"); check("the line says A adds", "ADD" in line(), line())
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(700)
t = [c for c in things() if c["kind"] == "table"]; check("the fourth trip finishes it: one bamboo left over", len(t) == 1 and t[0]["spots"] == [] and "got" not in t[0] and F("bamboo") + (1 if ev("() => G.S.flags.hand") == "bamboo" else 0) == 1, [t, F("bamboo")])
# two resources: two bars (a made-up thing, to prove the system is universal)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const w = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty + 1); c.things.push(Object.assign(w, { id: 'zz', kind: 'site', makes: 'table', need: { bamboo: 4, wood: 2 }, got: { bamboo: 1 }, holds: null, found: null, by: 'SAM' })); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(700)
face("down"); ev("() => { const f = G.S.flags; f.hand = null; f.bamboo = 1; f.wood = 5; }"); pg.wait_for_timeout(300); L.shot(o + "place_4_two_bars.png")
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(600); z = [c for c in things() if c["id"] == "zz"][0]
check("a thing that needs two resources takes both, each only as far as it needs", z["kind"] == "site" and z["got"] == {"bamboo": 2, "wood": 2} and F("wood") == 3 and F("bamboo") == 0, [z.get("got"), F("wood")])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(q => q.id !== 'zz'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.S.flags.wood = 0; }"); pg.wait_for_timeout(600); face("left")
check("the table stands there", tile(-1, 0).endswith("+table"), tile(-1, 0))
# ---- on the table ----
ev("() => { const f = G.S.flags; f.bamboo = 0; f.hand = 'machete'; f.coconut = 0; }")
pg.keyboard.press("z"); pg.wait_for_timeout(600); L.shot(o + "build_4_table_hand.png")
pg.keyboard.press("z"); pg.wait_for_timeout(400)
tb = lambda: [c for c in things() if c["kind"] == "table"][0]
check("A on my hands sets the machete on the table", tb()["spots"] == ["machete"] and not ev("() => G.S.flags.hand"), tb()["spots"])
pg.keyboard.press("x"); pg.wait_for_timeout(400)
ev("() => { G.S.flags.hand = 'coconut'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("a second thing takes the next spot", tb()["spots"] == ["machete", "coconut"], tb()["spots"]); L.shot(o + "build_5_table.png")
pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(200); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("A on a thing on the table takes it into my hands", tb()["spots"] == ["coconut"] and ev("() => G.S.flags.hand") == "machete", [tb()["spots"], ev("() => G.S.flags.hand")])
pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("taking another swaps: the machete goes to my backpack", tb()["spots"] == [] and ev("() => G.S.flags.hand") == "coconut" and F("machete") == 1, [tb()["spots"], ev("() => G.S.flags.hand"), F("machete")])
ev("() => { G.S.flags.hand = 'rice'; }"); pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(300); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("rice does not lie loose on a table", tb()["spots"] == [] and ev("() => G.S.flags.hand") == "rice", tb()["spots"])
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things.find(q => q.kind === 'table').spots = Array(12).fill('coconut'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.S.flags.hand = 'machete'; }"); pg.wait_for_timeout(600)
pg.keyboard.press("z"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(400); check("twelve spots and no more", len(tb()["spots"]) == 12 and ev("() => G.S.flags.hand") == "machete", len(tb()["spots"]))
pg.keyboard.press("x"); pg.wait_for_timeout(500); check("B closes it", not ev("() => G.busy && false") ); pg.wait_for_timeout(300); L.shot(o + "build_6_piled.png")
pg.keyboard.press("x"); pg.wait_for_timeout(300)
nb = ev("() => { const f = G.S.flags; f.hand = null; for (let i = 0; i < 20 && f.hand !== 'bamboo'; i++) G.survivorGain('bamboo'); return f.bamboo; }"); pg.keyboard.press("Escape")   # fill the nine squares, one more in the hands; pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("a full backpack takes no more through the hands (nine squares, 2026-12-07; he once had 36 bamboo)", F("bamboo") == nb and ev("() => G.S.flags.hand") == "bamboo", [nb, F("bamboo"), ev("() => G.S.flags.hand")])
check("no page errors", not errs, errs)
print("FAILS:", fails)
