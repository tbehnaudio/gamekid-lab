"""The tile hunt on the player's own screen (Tom, 2026-12-11): a blank tile in the tribe's colour is picked up with A; at the board it
goes in an empty slot; the board stays locked until all ten are in, then a tile swaps with the one in your hands or lifts out; ten in
order tells the host. The caller sees the perch view: the area from above, his tribe's tiles with their numbers, the board below."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
o = "/home/claude/shots/tiles/"; os.makedirs(o, exist_ok=True)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(600)
X, Y = 5480, 5840
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; G.S.flags.hand = null; }", [X, Y]); pg.wait_for_timeout(800)
ev("() => { window.__said = []; const ch = new BroadcastChannel('survivor-island'); ch.onmessage = e => { if (e.data && e.data.t === 'play') window.__said.push(e.data); }; }")
def put_crew(js):
    ev("""([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); """ + js + """
      localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", [X, Y]); pg.wait_for_timeout(800); ev("() => G.syncIsland && G.syncIsland()"); pg.wait_for_timeout(300)
# a season of one tribe with me in it; the board (10 slots) a row below; tiles 1..10: 3 to my right, the rest already on the board but one
put_crew("""c.season = { tribes: [{ name: 'TRIBE 1', color: 9, camp: 'TAVUA NE CAMP' }], cast: [{ name: 'YOU', tribe: 0 }] };
  c.play = { game: 'tiles', phase: 'on', rope: [x - 10, y - 6, 30, 14], callers: {}, done: [], tribes: ['TRIBE 1'] };
  c.ground = (c.ground || []).concat([{ map: 'world', x: x + 1, y, item: 'ctile_9', ctile: 3, tribe: 'TRIBE 1', play: true }, { map: 'world', x: x + 3, y: y - 3, item: 'ctile_9', ctile: 7, tribe: 'TRIBE 1', play: true }]);
  for (let i = 0; i < 10; i++) c.things.push({ id: 'ts' + i, kind: 'tslot', map: 'world', x: x - 2 + i, y: y + 2, i, tribe: 'TRIBE 1', tile: i === 2 ? null : i === 6 ? null : (i === 3 ? 5 : i === 4 ? 4 : i + 1), play: true });""")
L.shot(o + "4_field.png")
pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("A at a blank tile picks it up: a tile in the hands", ev("() => G.S.flags.hand") == "ctile" and ev("() => G.S.flags.ctile.n") == 3, ev("() => [G.S.flags.hand, G.S.flags.ctile]"))
check("and it is gone from the ground", not ev("() => G.survivorCrew().ground.some(g => g.ctile === 3)"))
# to the board: stand above slot 0 (x - 2, y + 1) facing down... put it in slot 2 (empty)
ev("([x, y]) => { G.ISLAND.go({ x: x, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
sl = lambda: ev("() => G.survivorCrew().things.filter(t => t.kind === 'tslot').sort((a, b) => a.i - b.i).map(t => t.tile)")
check("at an empty slot it goes in (%s)" % sl(), sl()[2] == 3 and ev("() => G.S.flags.hand") is None, sl())
# the board is not full: a full slot cannot be lifted yet
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("before all ten are in, a tile on the board cannot be lifted (Tom: \"only start solving once they had all of them\")", sl()[3] == 5 and ev("() => G.S.flags.hand") is None, sl())
# the last tile
ev("([x, y]) => { G.ISLAND.go({ x: x + 2, y: y - 3 }, 'TEST'); G.player.dir = 'right'; }", [X, Y]); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700)
ev("([x, y]) => { G.ISLAND.go({ x: x + 4, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("all ten in: 1 2 3 5 4 6 7 8 9 10 (%s)" % sl(), sl() == [1, 2, 3, 5, 4, 6, 7, 8, 9, 10], sl())
# solve: lift 5 from slot 3, swap it into slot 4 (takes 4 back), put 4 in slot 3
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("now a tile lifts out", ev("() => G.S.flags.hand") == "ctile" and sl()[3] is None, [ev("() => G.S.flags.ctile"), sl()])
ev("([x, y]) => { G.ISLAND.go({ x: x + 2, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700)
check("and one in the hands swaps with the one in the slot", sl()[4] == 5 and ev("() => G.S.flags.ctile.n") == 4, [ev("() => G.S.flags.ctile"), sl()])
ev("([x, y]) => { G.ISLAND.go({ x: x + 1, y: y + 1 }, 'TEST'); G.player.dir = 'down'; }", [X, Y]); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(1200)
check("1 to 10 in order: the board is done and the host is told (%s)" % ev("() => window.__said"), sl() == list(range(1, 11)) and any(m.get("what") == "done" and m.get("tribe") == "TRIBE 1" for m in ev("() => window.__said")), [sl(), ev("() => window.__said")])
L.shot(o + "5_board_done.png")
# the caller's perch
put_crew("""c.play.callers = { 'TRIBE 1': 'YOU' }; c.things.filter(t => t.kind === 'tslot').forEach(t => { if (t.i > 4) t.tile = null; });
  c.ground = c.ground.concat([[x - 6, y - 4, 6], [x + 5, y - 2, 7], [x + 12, y - 5, 8], [x - 8, y + 3, 9], [x + 15, y + 1, 10]].map(([a, b, n]) => ({ map: 'world', x: a, y: b, item: 'ctile_9', ctile: n, tribe: 'TRIBE 1', play: true })));""")
check("the caller: the perch view is on", ev("() => G.survivorCaller()"))
L.shot(o + "6_perch.png")
check("no page errors", not errs, errs)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
