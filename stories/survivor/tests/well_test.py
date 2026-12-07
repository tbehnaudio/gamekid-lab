"""The wells (Tom, 2026-12-07): at the end of a curved trail, 40 metres back from the camp in a straight line (in proportion to the island), inside the camp."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/well/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
# the host begins a season: a rock at each tribe's camp
H = Lab("survivor_crew.html", phone=True); hp = H.pg; hev = H.ev
hev("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(3500)
hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
hev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView({ block: 'center' }); b.click(); }"); hp.wait_for_timeout(1200)
for k in range(2):
    hev("() => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /^(Begin|Yes|OK)/i.test(x.textContent.trim()) && x.id !== 'begin'); if (b && !JSON.parse(localStorage.getItem('survivor-crew-v1')).season.begun) b.click(); }"); hp.wait_for_timeout(900)
c = hev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
wells = [t for t in (c.get("things") or []) if t["kind"] == "well"]
tribes = [t for i, t in enumerate(c["season"]["tribes"]) if any(p.get("tribe") == i for p in c["season"]["cast"])]
check("the season began", c["season"].get("begun") is True)
check("one well for each tribe's camp, part of the set", len(wells) == len(tribes) and all(w.get("fixed") for w in wells), [len(wells), len(tribes)])
L = H; pg = hp; ev = hev; pg.goto("http://lab.test/survivor.html"); pg.wait_for_timeout(3000)
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1000)
WANT = {"TAVUA": 20, "MONURIKI": 26, "MONU": 24}
for tr in tribes:
    n = tr["camp"]; r = ev("""(n) => { const b = G.islandBeach(n), w = G.islandWell(n); if (!w) return null; const camp = G.survivorCampOf(b.x, b.y);
      const seen = new Set([b.x + ',' + b.y]), q = [[b.x, b.y, 0]]; let walk = null;                       // can he walk from the beach to a tile beside the well?
      while (q.length) { const [x, y, d] = q.shift(); if (Math.abs(x - w.x) + Math.abs(y - w.y) === 1) { walk = d; break; } if (d > 400) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, k = X + ',' + Y; if (seen.has(k) || !'sgp'.includes(G.islandGround(X, Y)) || (X === w.x && Y === w.y)) continue; seen.add(k); q.push([X, Y, d + 1]); } }
      let path = 0, beside = 0; for (let dy = -30; dy <= 30; dy++) for (let dx = -30; dx <= 30; dx++) if (G.islandGround(w.x + dx, w.y + dy) === 'p') { path++; if (Math.max(Math.abs(dx), Math.abs(dy)) === 1) beside++; }
      const D = Math.hypot(w.x - b.x, w.y - b.y), bx = Math.round(w.x + (w.x - b.x) / D * 5), by = Math.round(w.y + (w.y - b.y) / D * 5);
      return { back: G.survivorCampOf(bx, by) !== camp || !'sgpt'.includes(String(G.islandGround(bx, by))[0]), beach: [b.x, b.y], well: [w.x, w.y], far: Math.round(Math.hypot(w.x - b.x, w.y - b.y)), inCamp: G.survivorCampOf(w.x, w.y) === camp, on: G.islandGround(w.x, w.y), walk, beside, path }; }""", n)
    print("  ", n, r)
    want = next(v for k, v in WANT.items() if n.startswith(k + " "))
    check("%s: the well is at the back of the camp: %s tiles from the beach, and 5 tiles further on is outside it" % (n, r and r["far"]), r and r["far"] >= 40 and r["back"], r)
    check("%s: inside its own camp, on clear ground" % n, r and r["inCamp"] and r["on"] in ("s", "g"))
    check("%s: a footpath leads up to it, and he can walk there from the beach (%s steps: longer than the straight line)" % (n, r and r["walk"]), r and r["beside"] >= 3 and r["walk"] is not None and r["walk"] > r["far"])
    mine = next((w for w in wells if abs(w["x"] - r["well"][0]) + abs(w["y"] - r["well"][1]) == 0), None)
    check("%s: Begin put the tribe's well exactly there" % n, mine is not None, [[w["x"], w["y"]] for w in wells])
w0 = ev("(n) => G.islandWell(n)", tribes[0]["camp"])
ev("([x, y]) => { for (const d of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if ('sgp'.includes(G.islandGround(x + d[0], y + d[1]))) { G.ISLAND.go({ x: x + d[0], y: y + d[1] }, 'TEST'); G.player.dir = { '0,1': 'up', '1,0': 'left', '-1,0': 'right', '0,-1': 'down' }[d + '']; return; } }", [w0["x"], w0["y"]]); pg.wait_for_timeout(1500); L.shot(o + "1_well.png")
ev("() => { G.S.flags.canteen = 1; G.S.flags.canteen_f = 0; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1200)
for k in range(3):
    if ev("() => !!G.dlg || !!G.listUI"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
check("A at the well fills the canteen", ev("() => G.S.flags.canteen_f") == 1, ev("() => [G.S.flags.canteen, G.S.flags.canteen_f]"))
check("no page errors", not errs, errs); print("FAILS:", fails)
