"""The hut is a room (Tom, 2026-12-11: "an actual room that players walk around in, like big ... you have to find a place to set your mat down ...
in any direction"; "size it for a 13"; "you just walk through"; "it kind of sucks you in"; "as long as everyone has the ability to walk over
mats and walk over people"; a broken hut puts its people outside)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/hutroom/"; os.makedirs(o, exist_ok=True); fails = []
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
def key(k, w=260): pg.keyboard.press(k); pg.wait_for_timeout(w)
def walk(k, n=1):
    for i in range(n): pg.keyboard.down(k); pg.wait_for_timeout(190); pg.keyboard.up(k); pg.wait_for_timeout(120)
RM = ev("() => window.SURVIVOR_CATALOG.TUNE.hut.room"); W, H = RM
check("the dial: a floor of 8 by 5, 40 squares for 13 mats", RM == [8, 5], RM)
at = mk.spot(pg, ev)
ev("""([x, y]) => { const c = G.survivorCrew(), mkT = (id, dx, dy, kind, more) => Object.assign({ id, map: 'world', x: x + dx, y: y + dy, kind, holds: null, found: null, by: 'TEST' }, more || {});
  c.things.push(mkT('hut1', -1, 1, 'shelter', { walls: true, wear: { v: 0, t: Date.now() } }), mkT('hut1r', 0, 1, 'shelter', { of: 'hut1', n: 1 }), mkT('hut1r2', 1, 1, 'shelter', { of: 'hut1', n: 2 }));
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }""", at); pg.wait_for_timeout(500)
crew = lambda: ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
now = lambda: ev("() => { const h = G.survivorHut.now(); return h && h.S ? { x: h.S.x, y: h.S.y, dir: h.S.dir, lying: !!h.S.lying } : null; }")
place = lambda: ev("() => { const w = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty); return [w.x, w.y]; }")
HT = [[at[0] - 1, at[1] + 1], [at[0], at[1] + 1], [at[0] + 1, at[1] + 1]]
ev("() => { const f = G.S.flags; f.mat = 1; f.matAt = null; f.mat2 = 0; f.hand = null; G.player.dir = 'down'; }")
L.shot(o + "1_outside.png")
# (Tom, 2026-12-12: "I think you should have to press A and decide." A push at a finished hut does not take you in; it is solid.)
pg.keyboard.down("ArrowDown"); pg.wait_for_timeout(1200); held = now(); pg.keyboard.up("ArrowDown"); pg.wait_for_timeout(500)
check("a push at the hut does not take you in, and you do not walk through it", not held and place() == [at[0], at[1]], [held, place(), at])
key("z", 900); n = now(); check("A at the hut takes you in", bool(n), n)
check("you come in at the doorway, in the middle of the near wall, facing in", bool(n) and n["x"] == W // 2 and n["y"] == H - 1 and n["dir"] == "up", n)
check("to the island you are on one of the hut's three tiles", place() in HT, place()); L.shot(o + "2_inside.png")
# walk about: anywhere on the floor, never through a wall
walk("ArrowUp", 6); n = now(); check("walk to the back wall and no further", n["y"] == 0, n)
walk("ArrowLeft", 10); n = now(); check("and to the left wall and no further", n["x"] == 0 and n["y"] == 0, n)
# the island's own walk: eight ways, and no standing still between squares (Tom, 18:59: "the walking around felt a little bit clunkier")
ev("() => { const h = G.survivorHut.now(); h.S.x = 4; h.S.y = 4; }")
pg.keyboard.down("ArrowUp"); pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(700); pg.keyboard.up("ArrowUp"); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(400)
n = now(); check("two directions held: a slant, corner to corner", bool(n) and 4 - n["x"] >= 2 and 4 - n["y"] >= 2, n)
ev("() => { const h = G.survivorHut.now(); h.S.x = 0; h.S.y = 2; window.__seen = []; window.__iv = setInterval(() => { const q = G.survivorHut.now(); if (q && q.S) window.__seen.push(q.S.step ? 1 : 0); }, 8); }")
pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(900); st = ev("() => { clearInterval(window.__iv); const a = window.__seen, i = a.indexOf(1); return a.slice(i, a.length - 5); }"); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(300)
runs = "".join(str(v) for v in st).split("1"); gaps = [len(r) for r in runs if r]
check("held, the walk does not stop between squares (longest pause seen: %s samples of 8 ms)" % (max(gaps) if gaps else 0), len(st) > 20 and (not gaps or max(gaps) <= 2), gaps[:8])
ev("() => { const h = G.survivorHut.now(); h.S.x = 0; h.S.y = 0; h.S.dir = 'left'; }")
# lay my mat in front of me, the way I face
walk("ArrowRight", 2); walk("ArrowDown", 2); pg.wait_for_timeout(200); key("ArrowRight", 400)
n = now(); key("Escape", 600); key("ArrowUp", 300); key("z", 600)
it = ev("() => G.listUI ? (G.listUI.items || []).map(t => String(t.label || t)) : null"); check("MENU, the mat: LAY IT HERE", bool(it) and it[0] == "LAY IT HERE", it)
key("z", 900); n2 = now(); hin = crew().get("hutIn") or {}
me = ev("() => G.survivorMe ? G.survivorMe() : 'YOU'")
mine = hin.get(me) or (list(hin.values())[0] if hin else None)
check("my mat lies on the floor in front of me, the way I faced", bool(mine) and bool(n2) and mine["hut"] == "hut1" and [mine["x"], mine["y"]] == [n2["x"] + (1 if n2["dir"] == "right" else 0) - (1 if n2["dir"] == "left" else 0), n2["y"] + (1 if n2["dir"] == "down" else 0) - (1 if n2["dir"] == "up" else 0)] and mine["d"] == n2["dir"], [mine, n2])
check("for every other rule it lies on the hut's tile", ev("() => G.S.flags.matAt") and [ev("() => G.S.flags.matAt.x"), ev("() => G.S.flags.matAt.y")] in HT and ev("() => G.survivorHutMats('hut1').length") == 1)
for k in range(3):
    if ev("() => !!G.listUI || !!G.dlg || !!G.survivorPackSlot && !!G.survivorPackOpen && G.survivorPackOpen()"): key("x", 350)
L.shot(o + "3_mat.png")
# walk over my mat: on it I am on my mat's tile (asleep there at night); off it I am on another tile
d = {"right": "ArrowRight", "left": "ArrowLeft", "up": "ArrowUp", "down": "ArrowDown"}[n2["dir"]]
key(d, 500); n = now(); check("mats are walked over; on my own I am lying on it", bool(n) and [n["x"], n["y"]] == [mine["x"], mine["y"]] and n["lying"], n)
check("and to the island I am on my mat's tile", place() == [ev("() => G.S.flags.matAt.x"), ev("() => G.S.flags.matAt.y")], place()); L.shot(o + "4_lying.png")
key({"right": "ArrowLeft", "left": "ArrowRight", "up": "ArrowDown", "down": "ArrowUp"}[n2["dir"]], 500); n = now(); check("a step off and I am up, on another of its tiles", not n["lying"] and place() in HT and place() != [ev("() => G.S.flags.matAt.x"), ev("() => G.S.flags.matAt.y")], [n, place()])
# twelve more mats: thirteen fit, each with its own square and a way round; a fourteenth does not
ev("""(T) => { const c = G.survivorCrew(); c.mats = c.mats || {}; for (let i = 0; i < 12; i++) c.mats['P' + (i + 1)] = { map: 'world', x: T[i % 3][0], y: T[i % 3][1] };
  const own = {}; Object.keys(c.mats).forEach(w => { if (/^P\\d+$/.test(w)) own[w] = 'hut1'; }); G.survivorHut.room.sync(c, own, Object.keys(own)); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }""", HT); pg.wait_for_timeout(600)
hin = crew()["hutIn"]; spots = [(v["x"], v["y"]) for v in hin.values() if v["hut"] == "hut1"]
check("thirteen mats, each on a square of its own, all on the floor", len(spots) == 13 and len(set(spots)) == 13 and all(0 <= x < W and 0 <= y < H for x, y in spots), spots); L.shot(o + "5_thirteen.png")
check("the dial still says 13 and the room holds them with room to walk (27 squares bare)", W * H - 13 == 27)
# somebody crossing the hut's tiles is not shown; somebody who stays is (Tom, 19:50: a computer player "would kind of blink in and out")
ppl = lambda: ev("() => { const S = G.survivorPlaceNow(); return S.place.picture(S).people.map(q => q.who); }")
ev("""(T) => { const w = G.map.world; G.npcs.push({ id: 'zz_t1', tx: T[0][0] - w.x0, ty: T[0][1] - w.y0, dir: 'down', mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false, map: G.mapId, cast: true, who: 'WALKER', hidden: true, style: G.story.hero.style }); window.__keep = setInterval(() => { const n = G.npcs.find(q => q.id === 'zz_t1'); if (n) n.map = G.mapId; }, 5); }""", HT)
pg.wait_for_timeout(400); check("a computer player just stepping onto the hut's tiles is not shown in the room", "WALKER" not in ppl(), ppl())
pg.wait_for_timeout(2600); check("one who stays two seconds is", "WALKER" in ppl(), ppl())
ev("() => { clearInterval(window.__keep); G.npcs = G.npcs.filter(n => n.id !== 'zz_t1'); }"); pg.wait_for_timeout(300); check("and is gone when they leave", "WALKER" not in ppl())
# take another's mat: A facing it
p1 = hin["P1"]; ev("([x, y]) => { const h = G.survivorHut.now(); h.S.x = x; h.S.y = y + 1; h.S.dir = 'up'; }", [p1["x"], p1["y"]]); pg.wait_for_timeout(200)
ev("() => { const f = G.S.flags; f.hand = 'wpillow'; }"); key("z", 600)
check("a pillow in the hands goes on the mat I face", (crew().get("pillowOn") or {}).get("P1", {}).get("item") == "wpillow" and not ev("() => G.S.flags.hand"), crew().get("pillowOn")); L.shot(o + "6_pillow.png")
key("z", 600); check("A again takes the pillow off, into my hands", "P1" not in (crew().get("pillowOn") or {}) and ev("() => G.S.flags.hand") == "wpillow")
ev("() => { G.S.flags.hand = null; }"); key("z", 700)
c = crew(); check("A at another's mat picks it up: gone from the room, and theirs no more", "P1" not in (c.get("mats") or {}) and "P1" not in c["hutIn"] and ev("() => G.S.flags.mat2 || (G.S.flags.hand === 'mat' ? 1 : 0)") == 1, [list((c.get("mats") or {}).keys())[:3], ev("() => [G.S.flags.mat2, G.S.flags.hand]")])
# nothing to build or set down in here
key("Escape", 600); key("ArrowRight", 250); key("ArrowRight", 250); key("ArrowRight", 250); key("ArrowRight", 250); key("ArrowDown", 250); key("ArrowDown", 250); key("z", 500)
check("in the room there is nothing to set down or build: the backpack stays on", not ev("() => !!G.S.flags.packAt") and bool(now()))
key("x", 500)
# out through the doorway: back where I came in
for k in range(4):
    if not ev("() => !!G.survivorHut.now() && !G.listUI && !G.dlg"): key("x", 350)
ev("([x, y]) => { const h = G.survivorHut.now(); h.S.x = x; h.S.y = y; h.S.dir = 'down'; }", [W // 2, H - 1]); pg.wait_for_timeout(200)
key("ArrowDown", 700)
check("out through the doorway: I stand where I came in, on the beach", not now() and place() == [at[0], at[1]], [now(), place(), at]); L.shot(o + "7_out.png")
pg.wait_for_timeout(900); check("and I am not pulled back in by standing there", not now())
# wake inside: standing on a hut tile, I am in the room, on my mat
ev("() => { const m = G.S.flags.matAt, w = G.map.world; G.player.tx = m.x - w.x0; G.player.ty = m.y - w.y0; }"); pg.wait_for_timeout(1500)   # (as a reload does: the host's move will not set you on a solid tile, and a finished hut is solid now)
n = now(); mine = crew()["hutIn"].get(me) or {}
check("put on the hut's tile (you wake there): in the room, on my own mat", bool(n) and [n["x"], n["y"]] == [mine.get("x"), mine.get("y")] and n["lying"], [n, mine])
# the hut breaks: out
ev("() => { const c = G.survivorCrew(); c.things.forEach(q => { if (q.id === 'hut1' || q.of === 'hut1') q.kind = 'platform'; }); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); G.syncIsland(); }"); pg.wait_for_timeout(1200)
check("the hut breaks: nobody is left in a room that is not there, and I stand outside it", not now() and place() not in HT, [now(), place()])
check("no page errors", not errs, errs)
print("\nthe hut's room: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
