"""The build of 2026-12-13, 14:02 (batch 1). Tap A uses or adds the one piece in the hand, hold A dumps all that applies (and A still acts
on the press everywhere else); the shelter plans: one a tribe, the spot agreed by every real tribemate, ticks over their heads, A2 picks
it back up; a container opens as squares with pictures, not a list of words."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/batch1/"; os.makedirs(o, exist_ok=True); fails = []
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
tap = lambda: mk.tap_a(pg, ev)
hold = lambda: mk.hold_a(pg, ev)
prompt = lambda: ev("() => { const e = document.querySelector('.sv-prompt'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")
clear = "() => { const f = G.S.flags; f.hand = null; ['bamboo', 'frond', 'twine', 'leaf', 'stone', 'plans', 'machete', 'coconut'].forEach(k => { f[k] = 0; }); }"

# ---------- 1. tap and hold at a plain site (a chair: bamboo)
ev(clear); ev("() => { G.S.flags.bamboo = 0; }")
mk.make(pg, ev, "CHAIR", give=False)
st = mk.ahead(ev)["thing"]; need = (st or {}).get("need", {}).get("bamboo", 0)
check("a chair's marker is set down (%s bamboo)" % need, st and st["kind"] == "site" and need > 2, st)
ev("() => { const f = G.S.flags; f.bamboo = 3; f.hand = 'bamboo'; }"); pg.wait_for_timeout(400)
check("the line: A adds the piece in the hand, HOLD A all of it (%s)" % prompt(), "Add" in prompt() and "Hold" in prompt(), prompt())
L.shot(o + "1_site_prompt.png")
tap(); g = (mk.ahead(ev)["thing"] or {}).get("got")
check("TAP A: the one piece in the hand goes in, the backpack is not touched (%s, pack %s)" % (g, F("bamboo")), g == {"bamboo": 1} and F("bamboo") == 3 and hand() is None, [g, F("bamboo"), hand()])
tap(); g2 = (mk.ahead(ev)["thing"] or {}).get("got")
check("TAP A with empty hands: nothing goes in from the backpack", g2 == {"bamboo": 1} and F("bamboo") == 3, [g2, F("bamboo")])
check("the line now: HOLD A ADD (%s)" % prompt(), prompt().startswith("Hold") and "add" in prompt(), prompt())
hold(); g3 = (mk.ahead(ev)["thing"] or {}).get("got")
check("HOLD A: everything that applies goes in from the backpack (%s)" % g3, g3 == {"bamboo": 4} and F("bamboo") == 0, [g3, F("bamboo")])
ev("(n) => { G.S.flags.bamboo = n; }", need); hold()
check("HOLD A with the rest: the chair is built", (mk.ahead(ev)["thing"] or {}).get("kind") == "chair", mk.ahead(ev))

# ---------- 2. A still acts on the press everywhere else
mk.spot(pg, ev); ev("() => { G.S.flags.hand = 'machete'; }"); pg.wait_for_timeout(300)
check("away from anything that takes materials, A does not wait", ev("() => !G.survivorAddAt()") is True)
pg.keyboard.down("z"); pg.wait_for_timeout(90); sw = ev("() => (G.survivorPose() || {}).swing"); pg.keyboard.up("z"); pg.wait_for_timeout(500); mk.close(pg, ev)
check("a machete swings while A is still down (%s)" % sw, bool(sw) and ev("(t) => Date.now() - t < 2500", sw), sw)
ev(clear)

# ---------- 3. a platform with walls going up: used as ever on a tap, filled on a hold
at = mk.spot(pg, ev)
ev("""(p) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), id = 'pf1'; c.things = (c.things || []).filter(t => t.id !== id && t.of !== id);
  c.things.push({ id, map: 'world', x: p[0], y: p[1] + 1, kind: 'platform', holds: null, found: null, up: { makes: 'walls', need: { frond: 20 }, got: {}, by: 'YOU' } });
  for (let i = 1; i < 3; i++) c.things.push({ id: id + 'r' + i, map: 'world', x: p[0] + i, y: p[1] + 1, kind: 'platform', of: id, n: i, holds: null, found: null });
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.player.dir = 'down'; }""", at)
pg.wait_for_timeout(900)
up = lambda: ev("() => { const c = (JSON.parse(localStorage.getItem('survivor-crew-v1')).things || []).find(t => t.id === 'pf1'); return c ? [c.kind, c.walls || false, c.up ? c.up.got : null] : null; }")
ev("() => { const f = G.S.flags; f.frond = 8; f.hand = null; }"); pg.wait_for_timeout(300)
L.shot(o + "2_platform_clean.png")
tap(); u1 = up()
check("TAP A at a platform with walls going up, fronds in the backpack: none are spent (%s)" % u1, u1 and u1[2] == {} and F("frond") == 8, [u1, F("frond")])
pg.keyboard.down("z"); pg.wait_for_timeout(450); L.shot(o + "3_platform_hold_bars.png"); pg.keyboard.up("z"); pg.wait_for_timeout(500); mk.close(pg, ev); u2 = up()
check("HOLD A: the fronds go in (%s)" % u2, u2 and u2[2] == {"frond": 8} and F("frond") == 0, [u2, F("frond")])
ev("() => { G.S.flags.frond = 12; }"); hold(); u3 = up()
check("the rest, held in: the platform is walled", u3 and u3[1] is True and u3[2] is None, u3)
ev(clear)

# ---------- 4. the shelter plans
names = mk.make(pg, ev, "NOTHING SO NAMED", give=False, move=False)
check("SHELTER PLATFORM is not on a player's BUILD list any more (%d lines)" % len(names), len(names) > 5 and not any(s.startswith("SHELTER PLATFORM") for s in names), names)
check("the plans are a thing in the catalogue, a tribe tool, and in a new season's starting gear", ev("() => { const C = G.SURVIVOR_CATALOG; return !!C.THINGS.plans.tribeTool && C.TUNE.start.items.includes('plans') && !!C.BUILDS.platform.plans; }") is True)
mk.spot(pg, ev); ev("() => { G.S.flags.hand = 'plans'; }"); pg.wait_for_timeout(300)
pg.keyboard.press("z"); pg.wait_for_timeout(700); pl = ev("() => G.survivorPlacing()")
check("the plans in the hands, A: the shelter's outline to place (%s)" % pl, pl and pl["id"] == "platform" and pl["ok"], pl)
L.shot(o + "4_plans_placing.png")
pg.keyboard.press("z"); pg.wait_for_timeout(700); mk.close(pg, ev)
ag = ev("() => G.survivorAgree()")
check("set down: a spot waiting to be agreed, the plans out of the hands (%s)" % ag, len(ag) == 1 and ag[0]["agreed"] == [] and hand() is None, [ag, hand()])
check("the first to walk up reads: PRESS A TO AGREE ON LOCATION (%s)" % prompt(), "to agree on location" in prompt(), prompt())
L.shot(o + "5_spot_prompt.png")
check("a spot that is not agreed yet takes no materials: HOLD A has no job there", ev("() => { G.S.flags.bamboo = 5; const r = G.survivorAddAt(); G.S.flags.bamboo = 0; return r; }") is False)
# two real tribemates: me and Ana
ev("""() => { const c = G.survivorCrew(); c.season = { begun: true, tribes: [{ name: 'Mana', camp: 'Mana' }], cast: [{ id: 'p1', name: 'TOM', tribe: 0, cpu: false }, { id: 'p2', name: 'ANA', tribe: 0, cpu: false }, { id: 'p3', name: 'BOT', tribe: 0, cpu: true }], rules: {} };
  G.S.flags.me = { id: 'p1', name: 'TOM', tribe: 'Mana' }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); }""")
tap(); ag = ev("() => G.survivorAgree()")
check("I press A: I have agreed, Ana has not, the computer player does not count (%s)" % ag, len(ag) == 1 and ag[0]["agreed"] == ["TOM"] and ag[0]["left"] == ["ANA"], ag)
pg.wait_for_timeout(300)
check("and I read: WAITING ON TRIBEMATES (%s)" % prompt(), "Waiting on tribemates" in prompt(), prompt())
pg.wait_for_timeout(2600); L.shot(o + "6_agreed_tick.png")
# A2 picks it back up: every agreement gone
pg.keyboard.press("q"); pg.wait_for_timeout(700)
a2ok = hand() == "plans"
if not a2ok: ev("() => { G.survivorPlansLift(); }"); pg.wait_for_timeout(300)
check("A2 with empty hands picks the spot back up: the plans in my hands, no spot, no agreements", hand() == "plans" and ev("() => G.survivorAgree().length") == 0, [a2ok, hand(), ev("() => G.survivorAgree()")])
check("(the A2 key did it)", a2ok)
# set down again; Ana agrees first (her game), then I do: settled
pg.keyboard.press("z"); pg.wait_for_timeout(700); pg.keyboard.press("z"); pg.wait_for_timeout(700); mk.close(pg, ev)
ev("() => { const c = G.survivorCrew().things.find(t => t.agree); c.agree.ANA = true; }"); pg.wait_for_timeout(300)
check("someone has agreed already: PRESS A TO AGREE (%s)" % prompt(), prompt().strip().endswith("to agree"), prompt())
tap(); st = mk.ahead(ev)["thing"]
check("the last one agrees: a site like any other, the plans used up", st and st["kind"] == "site" and st["makes"] == "platform" and "agree" not in st and hand() is None and F("plans") == 0, st)
L.shot(o + "7_site_agreed.png")
ev("() => { const f = G.S.flags; f.bamboo = 20; f.frond = 30; }"); hold()
tiles = ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1')).things || []).filter(t => t.kind === 'platform' && t.id !== 'pf1' && t.of !== 'pf1').length")
check("HOLD A with 20 bamboo and 30 fronds: the platform is built, three tiles (%s)" % tiles, tiles == 3, tiles)
ev("() => { delete G.S.flags.me; const c = G.survivorCrew(); delete c.season; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); }"); ev(clear)

# ---------- 5. a crate opens as squares
at = mk.spot(pg, ev)
ev("""(p) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.things = c.things.filter(t => t.id !== 'cr1'); c.things.push({ id: 'cr1', map: 'world', x: p[0], y: p[1] + 1, kind: 'crate', holds: null, need: 1, found: null, slots: [['machete', 1], ['pot', 1], ['flint', 1], ['plans', 1]] });
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.player.dir = 'down'; }""", at)
pg.wait_for_timeout(900)
pg.keyboard.press("z"); pg.wait_for_timeout(700)
v = ev("() => G.survivorBoxView()")
check("A at a crate: its own view, four squares, no list of words (%s)" % v, v and v["kind"] == "crate" and len(v["slots"]) == 4 and not ev("() => !!G.listUI"), v)
L.shot(o + "8_crate_view.png")
pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(150)
check("the mark moves square to square (now on the fourth)", ev("() => G.survivorBoxView().k") == 3, ev("() => G.survivorBoxView()"))
pg.keyboard.press("z"); pg.wait_for_timeout(500); v = ev("() => G.survivorBoxView()")
check("A on a square: the thing comes into the hands (the plans)", hand() == "plans" and v and len(v["slots"]) == 3, [hand(), v])
pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(150)
check("right of the squares: the hands", ev("() => G.survivorBoxView().at") == "hand")
L.shot(o + "9_crate_hand.png")
pg.keyboard.press("z"); pg.wait_for_timeout(500); v = ev("() => G.survivorBoxView()")
check("A on the hands: it goes back in", hand() is None and v and len(v["slots"]) == 4, [hand(), v])
pg.keyboard.down("q"); pg.wait_for_timeout(120); pg.keyboard.up("q"); pg.wait_for_timeout(500)
check("A2 in the crate's view does not lift it (Tom, 15:29: that is done standing next to it)", hand() is None and ev("() => G.survivorBoxView()") is not None, [hand(), ev("() => G.survivorBoxView()")])
pg.keyboard.press("x"); pg.wait_for_timeout(500); mk.close(pg, ev)
check("standing at it, empty-handed, the line says: A open, A2 grab (%s)" % prompt(), "open" in prompt().lower() and "grab" in prompt().lower(), prompt())
pg.keyboard.down("q"); pg.wait_for_timeout(120); pg.keyboard.up("q"); pg.wait_for_timeout(700)   # a real thumb: down, then up a moment later
check("A2 standing at it takes hold of the crate; it takes two to lift (2026-12-14), what is in it untouched", hand() is None and (ev("() => G.survivorCrew().things.find(t => t.id === 'cr1').grip") or {}).get("lead") == "YOU" and ev("() => G.survivorCrew().things.find(t => t.id === 'cr1').slots.length") == 4, [hand(), ev("() => G.survivorCrew().things.find(t => t.id === 'cr1')")])

# touch, as in the backpack (Tom, 15:20)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const t = c.things.find(t => t.id === 'cr1'); delete t.grip; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(700)   # let go, open it
def touch(gx, gy):
    b = ev("() => { const r = G.cv.getBoundingClientRect(); return [r.left, r.top, r.width / G.W, r.height / G.H]; }"); pg.touchscreen.tap(b[0] + gx * b[2], b[1] + gy * b[3]); pg.wait_for_timeout(350)
v = ev("() => G.survivorBoxView()"); check("set down and opened again", v and len(v["slots"]) == 4, v)
touch(80, 75); check("a touch on the fourth square picks it", ev("() => G.survivorBoxView().k") == 3 and hand() is None, ev("() => G.survivorBoxView()"))
touch(80, 75); check("a second touch on it takes it out: the plans in my hands", hand() == "plans" and len(ev("() => G.survivorBoxView().slots")) == 3, hand())
touch(141, 30); touch(141, 30); check("a touch on the hands, and another: back in", hand() is None and len(ev("() => G.survivorBoxView().slots")) == 4, hand())
touch(80, 125); check("a touch on the lines at the foot shuts it", ev("() => G.survivorBoxView()") is None)
check("no page errors", not errs, errs)
print("FAILS:", fails); L.close()
