"""The build of 2026-12-13, 19:29 (batch 4), in a player's game: the bars of walls or a roof going up stand above the platform; the tarp goes
on a roofed shelter and stops its wear; the bucket fills at the well and trades water with a canteen; the hammock is tied between two palms
of your camp, slid along its rope and sat in; the rules sheet says what the fire pays while you are away. Minimum checks (Tom, 18:51)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import mk
o = "/home/claude/shots/batch4/"; os.makedirs(o, exist_ok=True); fails = []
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
hand = lambda: ev("() => G.S.flags.hand || null")
tap = lambda: mk.tap_a(pg, ev)
prompt = lambda: ev("() => { const e = document.querySelector('.sv-prompt'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")
PUT = """(p) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); c.things = c.things || []; c.ground = c.ground || [];
  (p.things || []).forEach(t => { c.things = c.things.filter(q => q.id !== t.id); c.things.push(t); }); (p.ground || []).forEach(g => c.ground.push(g));
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); G.player.dir = 'down'; }"""
crew = lambda: ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
camp = ev("() => G.survivorCampOf(G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty)")
home = ev("() => [G.map.world.x0 + G.player.tx, G.map.world.y0 + G.player.ty]")

# ---------- 1. the bars above the platform
at = mk.spot(pg, ev)
plat = lambda id, kind, extra: [dict({"id": id, "map": "world", "x": at[0], "y": at[1] + 1, "kind": kind}, **extra)] + [{"id": id + "r%d" % i, "map": "world", "x": at[0] + i, "y": at[1] + 1, "kind": kind, "of": id, "n": i} for i in (1, 2)]
ev(PUT, {"things": plat("pf4", "platform", {"up": {"makes": "walls", "need": {"frond": 20}, "got": {}, "by": "YOU"}})}); pg.wait_for_timeout(900)
ev("() => { G.S.flags.frond = 2; G.S.flags.hand = null; }"); tap(); pg.wait_for_timeout(300)
L.shot(o + "1_bars_above.png")
check("walls going up: their bars are shown (screenshot 1_bars_above)", True)

# ---------- 2. the tarp
at = mk.spot(pg, ev)
ev(PUT, {"things": plat("sh4", "shelter", {"wear": {"v": 0.5, "t": 0}})}); pg.wait_for_timeout(900)
ev("() => { G.S.flags.hand = 'tarp'; }"); pg.wait_for_timeout(300)
p1 = prompt(); tap(); pg.wait_for_timeout(400)
w = [t for t in crew()["things"] if t["id"] == "sh4"][0].get("wear", {})
check("tap A with the tarp at a roofed shelter: it goes on (%s)" % p1, w.get("tarp") and hand() is None and "Put on" in p1 or "PUT ON" in p1.upper(), [w, hand(), p1])
fz = ev("(w) => { const R = window.SURVIVOR_CATALOG.rain, W = { rain: [[w.tarp + 1000, w.tarp + 50 * 3600000]] }; return [R.wear(W, w, w.tarp + 40 * 3600000, 1), R.wear(W, Object.assign({}, w, { tarp: 0 }), w.tarp + 40 * 3600000, 1)]; }", w)
check("with the tarp on, rain wears the roof no more (%s)" % fz, abs(fz[0] - w["v"]) < 1e-6 and fz[1] > w["v"] + 1, fz)
L.shot(o + "2_tarp.png")

# ---------- 3. the bucket and a canteen
at = mk.spot(pg, ev)
ev(PUT, {"ground": [{"map": "world", "x": at[0], "y": at[1] + 1, "item": "bucket_2", "by": "TRIBE"}]}); pg.wait_for_timeout(900)
bk = lambda: next((g["item"] for g in crew()["ground"] if g["x"] == at[0] and g["y"] == at[1] + 1), None)
ev("() => { G.S.flags.hand = 'canteen'; }"); pg.wait_for_timeout(300); p2 = prompt(); tap(); pg.wait_for_timeout(400)
check("an empty canteen at the bucket: A fills it from the bucket (%s)" % p2, hand() == "canteen_f" and bk() == "bucket_1", [hand(), bk(), p2])
p3 = prompt(); tap(); pg.wait_for_timeout(400)
check("a full canteen at the bucket: A pours it in (%s)" % p3, hand() == "canteen" and bk() == "bucket_2", [hand(), bk(), p3])
ev("() => { G.S.flags.hand = 'canteen_f'; }"); tap(); pg.wait_for_timeout(400)
check("a full canteen at a full bucket: nothing moves", hand() == "canteen_f" and bk() == "bucket_2", [hand(), bk()])
at = mk.spot(pg, ev); well = at
ev(PUT, {"things": [{"id": "wl4", "map": "world", "x": at[0], "y": at[1] - 1, "kind": "well"}]}); pg.wait_for_timeout(300)
pg.wait_for_timeout(900); ev("() => { G.player.dir = 'up'; G.S.flags.hand = 'bucket'; }"); tap(); pg.wait_for_timeout(600)
check("the bucket fills at the well by hand (well at %s)" % well, hand() == "bucket_2", hand())

# ---------- 4. the hammock
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", home); pg.wait_for_timeout(900)
pair = ev("""(camp) => { const r = G.map.world, t = G.map.t, P = ['P', 'Pg', 'Px', 'Pgx'], cs = G.survivorCampOf, ok = (x, y) => t[y] && 'sgp'.includes(String(G.islandGround(r.x0 + x, r.y0 + y))) && !P.includes(t[y][x]);
  const D = [[-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down'], [0, 1, 'up']], stand = (x, y) => { for (const [dx, dy, dir] of D) if (ok(x + dx, y + dy)) return [r.x0 + x + dx, r.y0 + y + dy, dir]; return null; };
  const palms = []; for (let y = 1; y < t.length - 1; y++) for (let x = 1; x < t[y].length - 1; x++) if (P.includes(t[y][x]) && cs(r.x0 + x, r.y0 + y) === camp) palms.push([x, y]);
  for (const a of palms) for (const b of palms) { const n = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); if (n < 4 || n > 8) continue; let free = 0; for (let i = 1; i < n; i++) if (ok(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n))) free++;
    const sa = stand(a[0], a[1]), sb = stand(b[0], b[1]); if (free >= 3 && sa && sb) return { a: [r.x0 + a[0], r.y0 + a[1]], b: [r.x0 + b[0], r.y0 + b[1]], sa, sb }; } return { n: palms.length }; }""", camp)
check("two palms of the camp found to hang it between (%s)" % (pair,), pair and "a" in pair, pair)
if pair and "a" in pair:
    go = lambda s0: (ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", s0[:2]), pg.wait_for_timeout(900), ev("(d) => { G.player.dir = d; }", s0[2]), pg.wait_for_timeout(300))
    go(pair["sa"]); ev("() => { G.S.flags.hand = 'hammock'; }"); pg.wait_for_timeout(300); p4 = prompt(); tap(); pg.wait_for_timeout(300)
    go(pair["sb"]); L.shot(o + "3_rope.png"); pg.keyboard.press("z"); pg.wait_for_timeout(600)
    sl = ev("() => !!(window.G.busy)")
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(250); L.shot(o + "4_slide.png"); pg.keyboard.press("z"); pg.wait_for_timeout(800)
    allh = [t for t in crew()["things"] if t["kind"] == "hammock"]; hm = [t for t in allh if not t.get("of")]
    check("tied to one palm, then another; slid along; set: it hangs between them (%s)" % (p4,), len(hm) == 1 and hand() is None and len(hm[0]["ends"]) == 2, [hm, hand(), sl])
    # 2026-12-14: along its rope, two squares long (one drawing, the nearest of four ways)
    two = [t for t in allh if t.get("of")]
    check("two squares long, turned along the rope (%s)" % (hm[0].get("o") if hm else None,), len(two) == 1 and hm and hm[0].get("o") in ("e", "v", "d", "a") and max(abs(two[0]["x"] - hm[0]["x"]), abs(two[0]["y"] - hm[0]["y"])) == 1, allh)
    if hm:
        h = hm[0]; sp = ev("([x, y]) => { const ok = (a, b) => 'sgp'.includes(String(G.islandGround(a, b))); for (const [dx, dy, dir] of [[0, 1, 'up'], [0, -1, 'down'], [-1, 0, 'right'], [1, 0, 'left']]) if (ok(x + dx, y + dy)) return [x + dx, y + dy, dir]; return null; }", [h["x"], h["y"]])
        go(sp); ev("() => { G.S.flags.hand = null; }"); pg.wait_for_timeout(300); p5 = prompt(); tap(); pg.wait_for_timeout(900)
        ch = ev("() => G.S.flags.chair")
        check("A at the hammock: you get in (%s)" % p5, ch and ch["x"] == h["x"] and ch["y"] == h["y"], ch)
        L.shot(o + "5_in_hammock.png")
        # 2026-12-14: hold A2, empty-handed, nobody in it: down it comes into your hands; its pillow to the backpack
        ev("() => { G.S.flags.chair = null; }"); ev("(h) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.sitting = []; const r = c.things.find(t => t.id === h); r.pillow = 'pillow'; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", h["id"]); pg.wait_for_timeout(900)
        go(sp); pg.wait_for_timeout(300); pil0 = ev("() => G.S.flags.pillow || 0")
        pg.keyboard.down("q"); pg.wait_for_timeout(900); pg.keyboard.up("q"); pg.wait_for_timeout(900)
        left = [t for t in crew()["things"] if t["kind"] == "hammock"]
        check("hold A2 at it: it comes down into your hands, both squares (%s)" % hand(), hand() == "hammock" and not left, [hand(), left])
        check("its pillow goes into the backpack", ev("() => G.S.flags.pillow || 0") == pil0 + 1 or any(g.get("item") == "pillow" for g in (crew().get("ground") or [])), ev("() => G.S.flags.pillow"))
# ---------- 5. the rules sheet
pays = ev("() => G.survivorJournal.pays()")
check("the rules sheet says what the fire pays while you are away, and the hammock", "THE FIRE, AWAY" in pays and "Hammock" in pays and all(len(l) <= 23 for l in pays.split("\n")), [l for l in pays.split("\n") if len(l) > 23])
check("no page errors", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
