"""Containers (Tom, 2026-12-04): sack, crate, two baskets; rice needs one; starting gear comes in crates."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
# ---------- the player's side ----------
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
def things(js): ev("(js) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); (new Function('c', 'spot', js))(c, " + str(spot) + "); localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); const b = new BroadcastChannel('survivor-island'); b.postMessage({ t: 'crew', crew: c }); }", js); pg.wait_for_timeout(500)
box = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')).things || [])[0]")
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
def items(): return ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
def pick(label):
    it = items() or []
    idx = next((i for i, t in enumerate(it) if t.startswith(label)), None)
    if idx is None: return False
    for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(600); return True
def close():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
def face(): ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(300)
def put(kind, slots="[]"): things("c.things = [{ id: 'b1', map: 'world', x: spot[0], y: spot[1] - 1, kind: '%s', holds: null, need: 1, found: null, slots: %s }];" % (kind, slots)); face()

caps = ev("() => Object.fromEntries(Object.entries(G.SURVIVOR_BOXES).map(([k, v]) => [k, v.cap.join('x') + (v.one ? ' one' : '')]))")
check("the four containers and what they hold", caps == {"sack": "1x18 one", "crate": "4x1", "basket_s": "3x2", "basket_l": "3x3"}, caps)
# a full sack of rice
put("sack", "[['rice', 18]]"); pg.wait_for_timeout(300); L.shot(o + "box_1_sack.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("a sack of rice: TAKE RICE X18", items() and items()[0] == "TAKE RICE X18", items())
pick("TAKE RICE"); it = items(); check("more than one: take 1 or take all", it and it[0] == "TAKE 1" and it[1].startswith("TAKE ALL"), it); L.shot(o + "box_2_take.png")
pick("TAKE 1"); check("one rice in the pack, 17 in the sack", F("rice") == 1 and box()["slots"] == [["rice", 17]], [F("rice"), box()["slots"]]); close()
# a sack holds one kind
ev("() => { G.S.flags.coconut = 3; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600); pick("PUT IN"); it = items()
check("a sack with rice in it takes only rice", it is not None and all(t.startswith("RICE") for t in it), it); pick("RICE"); close()
check("the rice went back: 18", box()["slots"] == [["rice", 18]] and F("rice") == 0, box()["slots"])
ev("() => { G.S.flags.rice = 5; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600); check("a full sack: nothing to put in", "PUT IN" not in (items() or []), items()); close()
# food only (Tom, 2026-12-06: "I want sacks to be food only")
put("sack"); ev("() => { const f = G.S.flags; f.rice = 0; f.coconut = 2; f.bamboo = 3; f.wood = 2; f.fishgear = 1; f.fish_c = 1; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600); pick("PUT IN"); it = items()
check("an empty sack offers food only: no bamboo, firewood or spear", it is not None and any(t.startswith("COCONUT") for t in it) and any("FISH" in t for t in it) and not any(t.startswith(("BAMBOO", "FIREWOOD", "FISHING")) for t in it), it); pick("COCONUT"); close()
check("the coconuts went in", box()["slots"] == [["coconut", 2]], box()["slots"])
r = ev("() => { const B = G.survivorBox, e = k => ({ kind: k, slots: [] }); return { sackBamboo: B.room(e('sack'), 'bamboo'), sackWood: B.room(e('sack'), 'wood'), sackCoco: B.room(e('sack'), 'coconut'), sackCooked: B.room(e('sack'), 'fish_c'), basketPot: B.room(e('basket_l'), 'pot'), basketGrub: B.room(e('basket_l'), 'grub'), crateBamboo: B.room(e('crate'), 'bamboo') }; }")
check("by the rule: sack and basket take food and nothing else; a crate takes anything (%s)" % r, r == {"sackBamboo": 0, "sackWood": 0, "sackCoco": 18, "sackCooked": 18, "basketPot": 0, "basketGrub": 9, "crateBamboo": 4}, r)
ev("() => { const f = G.S.flags; f.coconut = 0; f.bamboo = 0; f.wood = 0; f.fishgear = 0; f.fish_c = 0; }")
# loose rice is lost
ev("() => { G.S.flags.rice = 0; G.S.flags.coconut = 0; }")
# a crate: four slots, one thing in each (Tom, 2026-12-06)
put("crate"); ev("() => { const f = G.S.flags; f.coconut = 3; f.wood = 1; f.bamboo = 1; f.grub = 1; f.clam = 1; }")
for id in ["COCONUT", "FIREWOOD", "BAMBOO", "GRUB"]:
    pg.keyboard.press("z"); pg.wait_for_timeout(600)
    if not pick("PUT IN"): break
    if not pick(id): pick(ev("() => G.listUI.items[0].label || G.listUI.items[0]")[:4])
    close()
b = box(); check("a crate slot holds one thing: 3 coconuts take three slots, one each", b["slots"][:3] == [["coconut", 1], ["coconut", 1], ["coconut", 1]] and F("coconut") == 0, [b["slots"], F("coconut")])
check("four slots, then it is full: the firewood went in, the bamboo and the grub stayed in the pack", len(b["slots"]) == 4 and b["slots"][3] == ["wood", 1] and F("bamboo") == 1 and F("grub") == 1, [b["slots"], F("bamboo"), F("grub")])
pg.keyboard.press("z"); pg.wait_for_timeout(600); pick("PUT IN"); it = items(); check("with four kinds in, only those kinds can go in", it is None or not any(t.startswith("CLAM") for t in it), it); close()
pg.wait_for_timeout(300); L.shot(o + "box_3_crate.png")
check("a crate with things in it and an empty one look different", ev("() => !!G.ISLAND_ART.crate_e && String(G.ISLAND_ART.crate_e) !== String(G.ISLAND_ART.crate)"))
# baskets
put("basket_s"); ev("() => { G.S.flags.coconut = 5; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600); pick("PUT IN"); pick("COCONUT"); close()
check("small basket: three slots of two (5 coconuts in)", box()["slots"] == [["coconut", 2], ["coconut", 2], ["coconut", 1]], box()["slots"])
put("basket_l"); ev("() => { G.S.flags.coconut = 12; }"); pg.keyboard.press("z"); pg.wait_for_timeout(600); pick("PUT IN"); pick("COCONUT"); close()
check("big basket: three slots of three, nine at most (12 offered)", box()["slots"] == [["coconut", 3]] * 3 and F("coconut") == 3, box()["slots"])
put("basket_s"); pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("an empty one with nothing to give says so", ev("() => !!G.dlg || !!G.listUI")); close()
# carrying one (Tom, 2026-12-04: the contents stay inside)
put("crate", "[['coconut', 4], ['fish', 1]]"); ev("() => { const f = G.S.flags; f.coconut = 0; f.hand = null; }")
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("the menu offers CARRY IT", "CARRY IT" in (items() or []), items()); pick("CARRY IT"); pg.wait_for_timeout(500)
check("it is in my hands", ev("() => G.S.flags.hand") == "crate")
check("it has left the ground", not ev("() => { const P = G.player; return String(G.map.t[P.ty - 1][P.tx]); }").endswith("crate"))
b0 = box(); check("the crew knows who carries it, and what is in it has not changed", b0.get("held") == "YOU" and b0["slots"] == [["coconut", 4], ["fish", 1]], b0)
pg.wait_for_timeout(400); L.shot(o + "box_7_carry.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500); close()
pg.keyboard.press("Escape"); pg.wait_for_timeout(600); pg.keyboard.press("x"); pg.wait_for_timeout(400)   # the backpack button: a container stays in the hands
check("it does not go in the backpack", ev("() => G.S.flags.hand") == "crate" and not ev("() => G.S.flags.crate"))
ev("() => { G.player.dir = 'down'; }"); pg.wait_for_timeout(300); pg.keyboard.press("q"); pg.wait_for_timeout(700)
b1 = box(); check("A2 sets it down in front: one tile below me now", not ev("() => G.S.flags.hand") and "held" not in b1 and b1["y"] == spot[1] + 1 and b1["x"] == spot[0], [b1, spot])
check("still full", b1["slots"] == [["coconut", 4], ["fish", 1]] and ev("() => { const P = G.player; return String(G.map.t[P.ty + 1][P.tx]); }").endswith("+crate"))
pg.keyboard.press("z"); pg.wait_for_timeout(600); check("and it opens as before", (items() or [""])[0] == "TAKE COCONUT X4", items()); close()
# one lost in the hands of someone who reset: back where it was lifted
things("c.things[0].held = 'YOU'; c.things[0].was = { map: 'world', x: spot[0], y: spot[1] - 1 }; c.things[0].map = 'held';"); pg.wait_for_timeout(400)
b2 = box(); check("marked carried by me but not in my hands: it goes back where it was lifted", "held" not in b2 and b2["map"] == "world" and b2["y"] == spot[1] - 1, b2)
check("no page errors (player)", not errs, errs)
L.close() if hasattr(L, "close") else None

# ---------- the host's side ----------
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { const b = document.querySelector('#startpick'); b.scrollIntoView({ block: 'center' }); b.click(); }"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#startcats button')].find(b => b.textContent === 'All').click()"); pg.wait_for_timeout(250)
    check("rice is in the catalogue", ev("() => !!document.querySelector('[data-start=rice]')"))
    for it in ["tarp", "rice"]:   # (a pot, a machete and a flint are on the list already: 2026-12-11)
        ev("(it) => { const i = document.querySelector('[data-start=' + it + ']'); if (i) { i.scrollIntoView({ block: 'center' }); i.click(); } }", it); pg.wait_for_timeout(200)
    have = ev("() => [...document.querySelectorAll('#startsum [data-have]')].map(b => b.getAttribute('data-have'))")
    ev("() => document.querySelector('#startpick').click()"); pg.wait_for_timeout(200)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    T = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'crate' || c.kind === 'sack')"); tribes = ev("() => CREWVIEW.crew.season.tribes.filter((t, i) => CREWVIEW.crew.season.cast.some(c => c.tribe === i)).length")
    gear = [h for h in have if h != "rice"]; ncr = -(-len(gear) // 4)
    crates = [c for c in T if c["kind"] == "crate"]; sacks = [c for c in T if c["kind"] == "sack"]
    check("Begin: the gear is in crates at every camp (%d picked, %d crate each)" % (len(gear), ncr), len(crates) == ncr * tribes and sorted(q[0] for c in crates if c["start"] == crates[0]["start"] for q in c["slots"]) == sorted(gear), [len(crates), tribes, have])
    check("no crate holds more than four things", all(len(c["slots"]) <= 4 for c in crates))
    check("rice is a full sack of 18 beside them", len(sacks) == tribes and all(c["slots"] == [["rice", 18]] for c in sacks), sacks[:1])
    check("nothing lies loose", len(ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock')")) == 0)
    near = [(a["id"], c["id"]) for a in T for c in T if a["id"] < c["id"] and abs(a["x"] - c["x"]) <= 1 and abs(a["y"] - c["y"]) <= 1]
    check("no two touch: a block between any two", not near, near)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("(q) => { const v = CREWVIEW.view, w = CREWVIEW.wpx('world', q.x, q.y), r = document.querySelector('#map').getBoundingClientRect(); v.s = 2.2; v.x = r.width / 2 - w[0] * 2.2; v.y = r.height * 0.4 - w[1] * 2.2; }", crates[0]); pg.wait_for_timeout(700); pg.screenshot(path=o + "box_4_camp.png")
    # the host's card of a crate: what is in it, + and -, Put in
    r = ev("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    pg.touchscreen.tap(r[0] + r[2] / 2 + 17, r[1] + r[3] * 0.4 + 17); pg.wait_for_timeout(700)
    check("tap a crate: its card lists what is in it", ev("() => document.querySelectorAll('#boxlist .row').length") == len(crates[0]["slots"]), pg.inner_text("#card")[:200] if ev("() => !document.querySelector('#card').hidden") else "no card")
    pg.screenshot(path=o + "box_5_card.png")
    check("+ is on for the host: one more goes in as a spot of its own, even past full (2026-12-07)", not ev("() => document.querySelector('[data-boxmore=machete]').disabled"))
    ev("() => document.querySelector('[data-boxless=machete]').click()"); pg.wait_for_timeout(400)
    check("- takes one; at none the row goes", ev("(id) => !CREWVIEW.crew.things.find(c => c.id === id).slots.some(q => q[0] === 'machete')", crates[0]["id"]))
    ev("() => { const s = document.querySelector('#boxadd'); s.value = 'coconut'; s.dispatchEvent(new Event('change')); }"); pg.wait_for_timeout(400)
    check("Put in: a coconut", ev("(id) => CREWVIEW.crew.things.find(c => c.id === id).slots.some(q => q[0] === 'coconut' && q[1] === 1)", crates[0]["id"]))
    check("it is in the Items card's third column, not a card of its own (Tom, 2026-12-09: one card, three columns)", ev("() => document.querySelector('#card').hidden && !!document.querySelector('#tab-place .c3det .cardin #boxlist')"))
    # Items has a Containers kind
    if not ev("() => { const q = document.querySelector('#tab-place .items3'); return !!q && q.offsetParent !== null; }"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)   # (Items is already open: the crate was shown in it)
    pg.click("#tab-place [data-icat=Containers]"); pg.wait_for_timeout(400)
    got = ev("() => [...document.querySelectorAll('#tab-place [data-item]')].map(b => b.getAttribute('data-item'))"); check("Items: Containers lists the four", got == ["sack", "crate", "basket_s", "basket_l"], got)
    pg.click("#tab-place [data-item=basket_l]"); pg.wait_for_timeout(300); check("details: 3 slots of 3", "3 slots of 3" in pg.inner_text("#tab-place .c3det"), pg.inner_text("#tab-place .c3det"))
    pg.screenshot(path=o + "box_6_items.png")
    w = ev("() => document.documentElement.scrollWidth"); check("fits the phone (%d)" % w, w <= 390)
    check("no page errors (host)", not errs, errs)
print("FAILS:", fails)
