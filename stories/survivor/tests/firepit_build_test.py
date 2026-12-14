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
# the stone patches: on the beach (they come back) and inland (there once), never under the grub rocks
SP = ev("() => { const R = window.SURVIVOR_CATALOG.RESOURCES; return { shore: R.shore.camp.n, scree: R.scree.camp.n, gaps: R.shore.gives.stone.gaps, rock: Object.keys(R.rock.gives) }; }")
cnt = ev("() => { const o = {}; G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const n = G.islandCount(q.name); o[q.name] = [n.shore, n.scree]; }); return o; }")
check("every camp has the catalogue's stone patches: 8 on the beach, 16 inland", len(cnt) >= 5 and all(v == [SP["shore"], SP["scree"]] for v in cnt.values()) and [SP["shore"], SP["scree"]] == [8, 16], cnt)
check("a grub rock gives grubs and nothing else (Tom: the fire pit stones must not come from under the grub rocks)", SP["rock"] == ["grub"], SP["rock"])
def patch(kind):
    return ev("""(kind) => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 75; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy;
      if (G.islandGround(x, y) === kind && 'sgp'.includes(G.islandGround(x, y + 1))) return [x, y]; } return null; }""", kind)
said = lambda: ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
def take(at):
    ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; const f = G.S.flags; f.hand = null; f.stone = 0; }", at); pg.wait_for_timeout(900)
    pg.keyboard.press("z"); pg.wait_for_timeout(700); s = said(); close(); return s
have = lambda: F("stone") + (1 if ev("() => G.S.flags.hand === 'stone'") else 0)
left = lambda at: ev("([x, y]) => G.survivorStone(x, y)", at)
bz = patch("z"); check("a beach patch near the landing has a stone", bz is not None and left(bz) == 1, bz)
take(bz); L.shot(o + "pit_1_stone.png"); check("A picks it up: one press, the stone is mine, the patch has none", have() == 1 and left(bz) == 0, [have(), left(bz)])
check("the patch does not block the way (Tom, 2026-12-11, 06:47: something was still blocking his path)", not ev("() => G.SOLID.has('z') || G.SOLID.has('zg')"))
s = take(bz); check("again: nothing, and it says the tide will bring another", have() == 0 and "tide" in s, s)
age = lambda h: (ev("(h) => { const v = G.survivorCrew().stones || {}; Object.keys(v).forEach(k => { v[k][1] -= h * 3600000; }); }", h), pg.wait_for_timeout(300))
age(SP["gaps"][0] * 24 - 2); check("just short of six days: still none", left(bz) == 0, left(bz))
age(3); check("past six days the beach has another", left(bz) == 1, left(bz))
iz = patch("zg"); check("an inland patch has a stone", iz is not None and left(iz) == 1, iz)
take(iz); check("A picks it up", have() == 1 and left(iz) == 0, [have(), left(iz)])
age(400); s = take(iz); check("an inland stone never comes back, and it says they are gone", left(iz) == 0 and have() == 0 and "gone" in s, [left(iz), s])
# ring the pit
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 2; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1) && ok(x - 1, y) && ok(x + 1, y)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'up'; const f = G.S.flags; f.hand = null; f.stone = 0; }", spot); pg.wait_for_timeout(800)
pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
for k in range(8):
    if ev("() => { const v = G.survivorPackAt(); return v && v.at === 'side' && v.side === 'build'; }"): break
    pg.keyboard.press("ArrowRight" if not ev("() => G.survivorPackAt().at === 'side'") else ("ArrowDown" if ev("() => ['sched', 'journal'].includes(G.survivorPackAt().side)") else "ArrowUp")); pg.wait_for_timeout(150)
pg.keyboard.press("z"); pg.wait_for_timeout(600); it = items()
check("BACKPACK, BUILD lists FIRE PIT; its price (8 stones) is shown in pictures beside it, not in words", any(t.strip() == "FIRE PIT" for t in (it or [])) and ev("() => G.SURVIVOR_BUILDS.pit.needs.stone") == 8, it)
pick("FIRE PIT"); pg.keyboard.press("z"); pg.wait_for_timeout(600)
t = [c for c in things() if c.get("makes") == "pit"]; check("its marker goes down: a site that needs 8 stones", len(t) == 1 and t[0]["kind"] == "site" and t[0]["need"] == {"stone": 8}, t)
ev("() => { const f = G.S.flags; f.stone = 5; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(700)
t = [c for c in things() if c.get("makes") == "pit"]; check("five stones go in: not a fire pit yet", len(t) == 1 and t[0]["got"] == {"stone": 5} and F("stone") == 0, t)
pg.keyboard.press("z"); pg.wait_for_timeout(700); it = items(); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
check("stones never come out: it cannot be taken down now, it only says what it needs", it is None and "5 of 8" in s, [it, s]); close()
ev("() => { const f = G.S.flags; f.stone = 3; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(800)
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
    st = ev("() => Object.values(CREWVIEW.crew.stones || {}).reduce((a, q) => a + q[0], 0)")
    check("they carry the stones and it becomes a fire pit (after %s s); 8 of the camp's stones are gone" % done, done is not None and st == 8, [done, st, ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'site').map(c => [c.makes, c.got])")])
    sc = ev("(n) => CREWVIEW.botScores(n).map(q => q.kind)", A); check("with a pit standing, nobody rings another", "ring" not in sc, sc)
    ev("(n) => { const h = CREWVIEW.whereIs(n).home; CREWVIEW.showTile(h.x, h.y, 2.2); }", A); pg.wait_for_timeout(900); pg.screenshot(path=o + "pit_3_bots.png")
    check("no page errors (the host page)", not e2, e2)
    b.close()
print("FAILS:", fails)
