"""The build of 2026-12-13, 16:38 (the controls). No button words on the game picture: they are on the console line, which sits under the
screen just above the backpack; a tap of A with something in your hand puts it into a crate and opens it; A2 picks up a chair; giving from
the hand: a tap of A on a player holds it out, a tap of A on the giver takes it, walking away ends it, a computer player takes it at once."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/controls/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
hand = lambda: ev("() => G.S.flags.hand || null")
prompt = lambda: ev("() => { const e = document.querySelector('.sv-prompt'); return e && !e.hidden ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")
crew = lambda js: ev("(js) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); c.things = c.things || []; (new Function('c', 'P', js))(c, [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", js)
thing = lambda i: ev("(i) => { const c = G.survivorCrew().things.find(t => t.id === i); return c ? JSON.parse(JSON.stringify(c)) : null; }", i)

# ---- 1. the console line: under the screen, above the backpack; the views' button words are on it
at = mk.spot(pg, ev); ev("() => { const f = G.S.flags; f.hand = 'coconut'; G.player.dir = 'down'; }"); pg.wait_for_timeout(500)
pos = ev("() => { const e = document.querySelector('.sv-prompt'), c = G.cv.getBoundingClientRect(), b = document.querySelector('.sv-pack').getBoundingClientRect(), r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, cv: c.bottom, pack: b.top, mid: (r.left + r.right) / 2, packMid: (b.left + b.right) / 2 }; }")
check("the console line sits under the screen and above the backpack button (%s)" % pos, pos["top"] > pos["cv"] and pos["bottom"] <= pos["pack"] + 1 and abs(pos["mid"] - pos["packMid"]) < 3, pos)
L.shot(o + "1_line_above_pack.png")
pg.keyboard.press("Escape"); pg.wait_for_timeout(700)
check("the backpack open: the line says what A and B do (%s)" % prompt(), ev("() => !!G.survivorPackAt()") and "close" in prompt().lower(), prompt())
L.shot(o + "2_pack_line.png")
pg.keyboard.press("x"); pg.wait_for_timeout(500); mk.close(pg, ev)
art = open("/home/claude/gamekid-lab/stories/survivor/story_art.js").read()
check("no button words are drawn on the picture any more (B CLOSE, A SET)", "'B CLOSE'" not in art and "'A SET'" not in art)

# ---- 2. a tap of A at a crate with something in the hand: in, then open
crew("c.things = c.things.filter(t => t.id !== 'cr1'); c.things.push({ id: 'cr1', map: 'world', x: P[0], y: P[1] + 1, kind: 'crate', holds: null, need: 1, found: null, slots: [['pot', 1]] });")
pg.wait_for_timeout(900); ev("() => { G.S.flags.hand = 'coconut'; G.player.dir = 'down'; }"); pg.wait_for_timeout(200)
mk.tap_a(pg, ev) if False else (pg.keyboard.press("z"), pg.wait_for_timeout(700))
v = ev("() => G.survivorBoxView()")
check("tap A with a coconut at a crate with room: it goes in and the crate opens on it (%s)" % v, v and v["slots"] == [["pot", 1], ["coconut", 1]] and v["k"] == 1 and hand() is None, [v, hand()])
L.shot(o + "3_crate_put_in.png")
pg.keyboard.press("x"); pg.wait_for_timeout(500); mk.close(pg, ev)
crew("c.things.find(t => t.id === 'cr1').slots = [['pot', 1], ['flint', 1], ['machete', 1], ['plans', 1]];"); pg.wait_for_timeout(700)
ev("() => { G.S.flags.hand = 'coconut'; G.player.dir = 'down'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
v = ev("() => G.survivorBoxView()")
check("full: it only opens, the coconut stays in my hand", v and len(v["slots"]) == 4 and hand() == "coconut", [v, hand()])
pg.keyboard.press("x"); pg.wait_for_timeout(500); mk.close(pg, ev)
crew("c.things = c.things.filter(t => t.id !== 'cr1');"); pg.wait_for_timeout(500)

# ---- 3. A2 picks up a chair
ev("() => { G.S.flags.hand = null; G.S.flags.coconut = 0; }")
crew("c.things = c.things.filter(t => t.id !== 'ch1'); c.things.push({ id: 'ch1', map: 'world', x: P[0], y: P[1] + 1, kind: 'chair', holds: null, found: null });")
pg.wait_for_timeout(900); ev("() => { G.player.dir = 'down'; }"); pg.wait_for_timeout(300)
check("facing a chair, empty-handed: the line says A sit, A2 grab (%s)" % prompt(), "sit" in prompt().lower() and "grab" in prompt().lower(), prompt())
pg.keyboard.down("q"); pg.wait_for_timeout(120); pg.keyboard.up("q"); pg.wait_for_timeout(700)
c = thing("ch1")
check("A2: the chair is in my hands and off the ground", hand() == "chair" and c and c.get("held") and c["map"] == "held", [hand(), c])
L.shot(o + "4_chair_carried.png")
pg.keyboard.down("q"); pg.wait_for_timeout(400); pg.keyboard.up("q"); pg.wait_for_timeout(600)
check("hold A2 does not put a chair in the backpack: still in my hands", hand() == "chair" and not F("chair"), [hand(), thing("ch1")])
if hand() == "chair":
    ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("q"); pg.wait_for_timeout(700)
c = thing("ch1")
check("A2 again sets it down, whole, in front", hand() is None and c and c["map"] == "world" and not c.get("held"), [hand(), c])
crew("c.things = c.things.filter(t => t.id !== 'ch1');"); pg.wait_for_timeout(500)

# ---- 4. giving from the hand
mk.spot(pg, ev)
def zed(cpu=False):
    ev("(cpu) => { const P = G.player, r = G.map.world, look = { hair: 'IN', hairStyle: 'short', skin: 'PE', cloth: 'SK' }; new BroadcastChannel('survivor-island').postMessage({ t: 'cast', list: [{ id: 'zz', name: 'ZED', tribe: 'X', look, buff: 'RB', x: r.x0 + P.tx + 1, y: r.y0 + P.ty, dir: 'left', cpu: cpu || undefined }] }); }", cpu)
    pg.wait_for_timeout(900); ev("() => { G.player.dir = 'right'; }"); pg.wait_for_timeout(300)
zed()
ev("() => { const f = G.S.flags; f.hand = 'coconut'; f.coconut = 0; }"); pg.wait_for_timeout(300)
check("facing ZED with a coconut: the line says A give (%s)" % prompt(), "give" in prompt().lower(), prompt())
pg.keyboard.press("z"); pg.wait_for_timeout(500)
offs = ev("() => G.survivorOffers()")
check("tap A: the coconut is held out to ZED and stays in my hand", len(offs) == 1 and offs[0]["to"] == "ZED" and offs[0]["item"] == "coconut" and hand() == "coconut", [offs, hand()])
check("the line says it is held out (%s)" % prompt(), "held out" in prompt().lower(), prompt())
ev("() => { G.survivorCrew().offers[0].taken = Date.now(); }"); pg.wait_for_timeout(700)
check("ZED takes it: it leaves my hand, the offer is done", hand() is None and ev("() => G.survivorOffers().length") == 0, [hand(), ev("() => G.survivorOffers()")])
ev("() => { G.S.flags.hand = 'coconut'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("held out again", ev("() => G.survivorOffers().length") == 1)
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(700); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(900)
check("I walk away: the offer is gone, the coconut still mine", ev("() => G.survivorOffers().length") == 0 and hand() == "coconut", [ev("() => G.survivorOffers()"), hand()])
# taking: ZED holds a fish out to me; my hand has a coconut and the backpack has room
mk.spot(pg, ev); zed(); ev("() => { const f = G.S.flags; f.hand = 'coconut'; f.coconut = 0; G.survivorCrew().offers = [{ id: 'oz', from: 'ZED', to: G.S.flags.me ? G.S.flags.me.name : 'YOU', item: 'fish', at: { map: G.mapId, x: 0, y: 0 }, t: Date.now() }]; }"); pg.wait_for_timeout(500)
check("ZED holds a fish out to me: the line says A take (%s)" % prompt(), "take" in prompt().lower(), prompt())
L.shot(o + "5_held_out_to_me.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500)
tk = ev("() => (G.survivorCrew().offers || []).find(o => o.id === 'oz')")
check("tap A: the fish is in my hand, my coconut went into the backpack, and ZED's game is told it was taken", hand() == "fish" and F("coconut") == 1 and tk and tk.get("taken"), [hand(), F("coconut"), tk])
# a computer player takes it at once
mk.spot(pg, ev); zed(True); ev("() => { const f = G.S.flags; f.hand = 'coconut'; G.survivorCrew().offers = []; G.survivorCrew().gifts = []; }"); pg.wait_for_timeout(300)
pg.keyboard.press("z"); pg.wait_for_timeout(500)
g = ev("() => G.survivorCrew().gifts || []")
check("a computer player takes it at once (a gift, as before)", hand() is None and len(g) == 1 and g[0]["to"] == "ZED" and g[0]["item"] == "coconut", [hand(), g])

check("no page errors", not errs, errs)
print("FAILS:", fails); L.close()
