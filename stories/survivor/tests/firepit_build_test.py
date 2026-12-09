"""The fire pit players build (2026-12-09, step 5). A loose stone lies beside each of the camp's live rocks, once. Eight ring a fire pit:
the same fire pit the host can place. A tribe of computer players with no pit rings its own."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/"; fails = []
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
things = lambda: ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').things || [])")
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
items = lambda: ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }")
def pick(label):
    it = items() or []; idx = next((i for i, t in enumerate(it) if t.startswith(label)), None)
    if idx is None: return False
    for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); return True
def close():
    for k in range(6):
        if not ev("() => !!G.dlg || !!G.listUI"): break
        pg.keyboard.press("x" if ev("() => !!G.listUI") else "z"); pg.wait_for_timeout(350)
B = ev("() => G.SURVIVOR_BUILDS"); check("FIRE PIT is on the BUILD list: 8 stones, and it becomes the fire pit", B.get("pit", {}).get("needs") == {"stone": 8} and B["pit"]["becomes"] == "firepit", B.get("pit"))
# a live rock with sand below it
rk = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, camp = G.survivorCampOf(x0, y0), live = G.survivorLiveRocks(camp).map(q => q.split(',').map(Number));
  const q = live.find(q => 'sgp'.includes(G.islandGround(q[0], q[1] + 1))); return q ? { n: live.length, at: q, camp } : { n: live.length }; }""")
check("the camp's live rocks: 24, each with a loose stone", rk.get("n") == 24 and rk.get("at") and ev("([x, y]) => G.survivorStoneAt(x, y)", rk["at"]), rk)
ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; const f = G.S.flags; f.hand = null; f.coconut = 0; f.stone = 0; }", rk["at"]); pg.wait_for_timeout(900)
for k in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(750)
pg.wait_for_timeout(1300); s0 = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); close()
for k in range(4):
    if not ev("() => !!G.dlg || !!G.listUI || !!G.busy"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(500)
check("turning the rock over is one press with no list, as before; it shows the stone under it", "turn it over" in s0.lower() and (ev("([x, y]) => G.survivorStoneAt(x, y)", rk["at"])), s0); L.shot(o + "pit_1_rock.png")
ev("() => { const f = G.S.flags; f.grub = 0; if (f.hand === 'grub') f.hand = null; }")
for k in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(750)
pg.wait_for_timeout(900); close()
check("A again, three heaves: the stone is mine; the rock has none now", F("stone") + (1 if ev("() => G.S.flags.hand === 'stone'") else 0) == 1 and not ev("([x, y]) => G.survivorStoneAt(x, y)", rk["at"]), [F("stone"), ev("() => G.S.flags.hand")])
pg.keyboard.press("z"); pg.wait_for_timeout(700); s1 = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); check("no second stone there", "turned over today" in s1, s1); close()
# ring the pit
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 2; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1) && ok(x - 1, y) && ok(x + 1, y)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'up'; const f = G.S.flags; f.hand = null; f.stone = 0; }", spot); pg.wait_for_timeout(800)
pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
for k in range(8):
    if ev("() => { const v = G.survivorPackAt(); return v && v.at === 'side' && v.side === 'build'; }"): break
    pg.keyboard.press("ArrowRight" if not ev("() => G.survivorPackAt().at === 'side'") else ("ArrowDown" if ev("() => ['sched'].includes(G.survivorPackAt().side)") else "ArrowUp")); pg.wait_for_timeout(150)
pg.keyboard.press("z"); pg.wait_for_timeout(600); it = items()
check("BACKPACK, BUILD lists FIRE PIT 8 STONE", any(t.startswith("FIRE PIT 8 STONE") for t in (it or [])), it)
pick("FIRE PIT"); pg.keyboard.press("z"); pg.wait_for_timeout(600)
t = [c for c in things() if c.get("makes") == "pit"]; check("its marker goes down: a site that needs 8 stones", len(t) == 1 and t[0]["kind"] == "site" and t[0]["need"] == {"stone": 8}, t)
ev("() => { const f = G.S.flags; f.stone = 5; }"); pg.keyboard.press("z"); pg.wait_for_timeout(700)
t = [c for c in things() if c.get("makes") == "pit"]; check("five stones go in: not a fire pit yet", len(t) == 1 and t[0]["got"] == {"stone": 5} and F("stone") == 0, t)
pg.keyboard.press("z"); pg.wait_for_timeout(700); it = items(); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
check("stones never come out: it cannot be taken down now, it only says what it needs", it is None and "5 of 8" in s, [it, s]); close()
ev("() => { const f = G.S.flags; f.stone = 3; }"); pg.keyboard.press("z"); pg.wait_for_timeout(800)
pits = [c for c in things() if c["kind"] == "firepit"]; check("the eighth stone: a fire pit, cold, no wood", len(pits) == 1 and not pits[0].get("until") and not pits[0].get("wood") and not any(c.get("makes") == "pit" for c in things()), pits)
tl = ev("() => { const P = G.player; return String(G.map.t[P.ty - 1][P.tx]); }"); check("it stands there as the fire pit does", tl.endswith("+firepit"), tl); pg.wait_for_timeout(300); L.shot(o + "pit_2_built.png")
check("no page errors (the game)", not errs, errs)
L.close() if hasattr(L, "close") else None
# ---- a tribe of computer players rings its own ----
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); e2 = []
    pg.on("pageerror", lambda e: e2.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800); ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    A = ev("() => CREWVIEW.bots().find(q => q.tribe === 0).who")
    ev("""(n) => { CREWVIEW.crew.season.cast.forEach(c => { Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); c.dials.lazy = 0; c.dials.tribe = 1; if (c.name === n) c.dials.build = 3; }); }""", A)
    sc = ev("(n) => CREWVIEW.botScores(n).map(q => q.kind)", A); check("a builder in a tribe with no fire pit means to ring one", "ring" in sc, sc)
    done = None
    for k in range(220):
        if not ev("(n) => CREWVIEW.botJob(n)", A): ev("(n) => CREWVIEW.botThink(n)", A)
        pg.wait_for_timeout(1000)
        if ev("(n) => { const h = CREWVIEW.whereIs(n).home; return CREWVIEW.crew.things.some(c => c.kind === 'firepit' && Math.abs(c.x - h.x) + Math.abs(c.y - h.y) < 30); }", A): done = k + 1; break
    st = ev("() => Object.keys(CREWVIEW.crew.stones || {}).length")
    check("they carry the stones and it becomes a fire pit (after %s s); 8 of the camp's stones are gone" % done, done is not None and st == 8, [done, st, ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'site').map(c => [c.makes, c.got])")])
    sc = ev("(n) => CREWVIEW.botScores(n).map(q => q.kind)", A); check("with a pit standing, nobody rings another", "ring" not in sc, sc)
    ev("(n) => { const h = CREWVIEW.whereIs(n).home; CREWVIEW.showTile(h.x, h.y, 2.2); }", A); pg.wait_for_timeout(900); pg.screenshot(path=o + "pit_3_bots.png")
    check("no page errors (the host page)", not e2, e2)
    b.close()
print("FAILS:", fails)
