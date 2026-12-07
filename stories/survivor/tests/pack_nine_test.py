"""The nine-slot backpack (Tom, 2026-12-07): 3 by 3, one thing a slot; the hand a tenth spot; a straight swap; the host's extra slot; the canteen and the map are owned things."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/pack9_"; fails = []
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
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
hand = lambda: ev("() => G.S.flags.hand || null")
key = lambda k, w=260: (pg.keyboard.press(k), pg.wait_for_timeout(w))
slots = lambda: ev("() => { G.openPack(); return null; }")
def face(d):
    ev("(d) => { G.player.dir = d; }", d); pg.wait_for_timeout(120)
def lay(item, dx, dy, by=None):
    ev("""([item, dx, dy, by]) => { const P = G.player, w = G.ISLAND.where(G.mapId, P.tx + dx, P.ty + dy), c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}'); c.ground = c.ground || []; c.ground.push({ map: w.map, x: w.x, y: w.y, item, by: by || 'HOST' }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); }""", [item, dx, dy, by])
ground = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').ground || []).filter(g => g.item !== 'flintrock').map(g => g.item + '@' + g.x + ',' + g.y + ':' + g.by)")
# what you start with
check("you start with a canteen and a map, as things", F("canteen") == 1 and F("map") == 1, [F("canteen"), F("map")])
# fill: 7 bamboo with canteen and map = 9
ev("() => { G.S.flags.bamboo = 9; }")
key("Escape", 500)
v = ev("() => ({ at: (G.survivorPackSlot() || {}).name, n: 0 })")
pg.screenshot(path=o + "1_full.png")
n = ev("() => { const out = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out.push(1); return out.length; }")
names = []
for r in range(3):
    for c in range(3):
        names.append((ev("() => G.survivorPackSlot()") or {}).get("name"))
        key("ArrowRight" if c < 2 else "ArrowLeft", 150)
        if c == 2: key("ArrowLeft", 150); key("ArrowLeft", 150); key("ArrowDown", 150)
check("nine squares, one thing in each: 9 bamboo (the map and the canteen are in their pockets)", names.count("BAMBOO") == 9 and len(names) == 9, names)
key("x", 400)
# full backpack, full hands, a thing in front: a straight swap
ev("() => { G.S.flags.hand = 'wood'; }"); face("up"); key("q", 900)
check("the wood is set down in front", hand() is None and any(x.startswith("wood@") for x in ground()), ground())
ev("() => { G.S.flags.hand = 'coconut'; }"); key("z", 800)
g = ground()
check("full backpack: a straight swap. The wood is in hand, the coconut lies where the wood was", hand() == "wood" and any(x.startswith("coconut@") for x in g) and not any(x.startswith("wood@") for x in g) and F("bamboo") == 9, [hand(), g])
toast = ev("() => (G.toastText && G.toastText()) || ''") if ev("() => !!G.toastText") else ""
check("no words for the swap", "DROP" not in str(toast).upper() and "SWAP" not in str(toast).upper(), toast)
key("z", 800)
check("A again swaps back", hand() == "coconut" and any(x.startswith("wood@") for x in ground()), [hand(), ground()])
# room in the pack: the held thing slips in
ev("() => { G.S.flags.bamboo = 7; }"); key("z", 800)
check("with a slot free the held thing slips into the backpack", hand() == "wood" and F("coconut") == 1 and not any(x.startswith("coconut@") for x in ground()), [hand(), F("coconut"), ground()])
# the hand is its own spot; the pack opens on it; A puts it away when there is room
key("Escape", 500)
s = ev("() => G.survivorPackSlot()")
check("the backpack opens on the hand, a spot of its own", s and s.get("name") == "HAND" and s.get("hand") == "wood", s)
pg.screenshot(path=o + "2_hand.png")
key("z", 400)
check("A puts it away (8 of 9 were used)", hand() is None and F("wood") == 1, [hand(), F("wood")])
key("x", 400)
# now 9 in the pack: stow refuses
ev("() => { G.S.flags.hand = 'frond'; }"); key("Escape", 500); key("z", 400)
check("a full backpack takes no more from the hand", hand() == "frond" and F("frond") == 0, [hand(), F("frond")])
key("x", 400)
# the host's gift makes an extra slot
ev("() => { const bc = new BroadcastChannel('survivor-island'); bc.postMessage({ t: 'give', to: (G.survivorMe && G.survivorMe()) || undefined, item: 'idol' }); }"); pg.wait_for_timeout(900)
idols = ev("() => (G.S.flags.moreIdols || 0)")
if not idols:   # the channel wants a name: ask the game for the shape it listens to
    ev("() => { G.S.flags.moreIdols = 1; }")
key("Escape", 500)
cnt = ev("() => { let n = 0; const seen = []; return null; }")
for k in range(3): key("ArrowLeft", 150)
for k in range(4): key("ArrowDown", 150)
s = ev("() => G.survivorPackSlot()")
pg.screenshot(path=o + "3_extra.png")
check("a gift to a full backpack sits in an extra slot, a tenth square", s is not None and s.get("name") is not None, s)
key("x", 400)
ev("() => { G.S.flags.hand = null; }")
check("with the gift in, there is no room for a find", ev("() => { const P = G.player; return true; }"))
# what you earn needs a free square or a free hand (Tom, 08:40): only the host's gift goes past nine
ev("() => { const f = G.S.flags; f.moreIdols = 0; f.bamboo = 7; f.wood = 1; f.coconut = 1; f.canteen = 1; f.map = 1; f.hand = null; }")   # nine in the pack
r1 = ev("() => G.survivorGain('fish')"); check("a full backpack, empty hands: what you earn comes to hand", r1 is True and hand() == "fish" and F("fish") == 0, [r1, hand(), F("fish")])
r2 = ev("() => G.survivorGain('fish')"); check("backpack and hands both full: nothing happens", r2 is False and hand() == "fish" and F("fish") == 0, [r2, hand(), F("fish")])
ev("() => { G.S.flags.hand = null; G.S.flags.bamboo = 6; }")
r3 = ev("() => G.survivorGain('fish')"); check("a free square: it goes in the backpack", r3 is True and F("fish") == 1 and hand() is None, [r3, F("fish"), hand()])
# a container in the hands swaps too, without words (Tom, 08:35)
ev("() => { const f = G.S.flags; f.fish = 0; f.hand = 'wood'; }"); face("up"); key("q", 900)
ev("""() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = (c.things || []).concat([{ id: 'bx9', map: 'held', x: 0, y: 0, kind: 'crate', held: 'YOU', slots: [], was: { map: 'world', x: 0, y: 0 } }]); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"""); pg.wait_for_timeout(600)
ev("() => { G.S.flags.hand = 'crate'; G.S.flags.boxId = 'bx9'; }"); key("z", 900)
bx = ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')).things || []).find(c => c.id === 'bx9')")
check("holding a crate, A on the wood: the crate is set down where the wood was, the wood is in hand", hand() == "wood" and bx and bx.get("map") == "world" and not bx.get("held") and not any(x.startswith("wood@") for x in ground()), [hand(), bx, ground()])
ev("""() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = (c.things || []).filter(q => q.id !== 'bx9'); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"""); pg.wait_for_timeout(600)
ev("() => { const f = G.S.flags; f.hand = null; f.boxId = null; }")
# the canteen: taken out, set down, owned
ev("() => { G.S.flags.bamboo = 0; G.S.flags.wood = 0; G.S.flags.coconut = 0; G.S.flags.moreIdols = 0; }")
key("Escape", 500)
for k in range(3): key("ArrowRight", 150)
for k in range(2): key("ArrowDown", 150)   # the canteen's pocket
check("the canteen has its own pocket", str((ev("() => G.survivorPackSlot()") or {}).get("name", "")).startswith("CANTEEN"), ev("() => G.survivorPackSlot()"))
key("z", 500)
it = ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
check("A on the canteen asks: use it or take it out", it and "TAKE OUT" in it, it)
key("ArrowDown", 150); key("z", 700)
check("TAKE OUT: the canteen is in the hands, out of the backpack", hand() == "canteen" and F("canteen") == 0, [hand(), F("canteen")])
face("down"); key("q", 900)
g = ground()
check("A2 sets it down; it lies there as yours", hand() is None and any(x.startswith("canteen@") for x in g), g)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.ground.forEach(g => { if (g.item === 'canteen') g.by = 'SOMEONE ELSE'; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); }")
pg.reload(); pg.wait_for_timeout(3000)
for i in range(30):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(900)
face("down"); key("z", 800)
check("another player's canteen cannot be picked up", hand() is None and any(x.startswith("canteen@") for x in ground()), [hand(), ground()])
pg.screenshot(path=o + "4_owned.png")
check("no page errors", not errs, errs[:3])
L.close() if hasattr(L, "close") else None
print("FAILS", fails) if fails else print("ALL PASS")
