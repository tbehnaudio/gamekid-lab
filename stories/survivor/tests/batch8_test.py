"""Batch 8 (2026-12-14, Tom: "Build" at 06:59): THE BOUNDS CHECK, run with every build, and the rest of the batch.
- On the water the rope is the edge: every tile of a camp's swim area is the camp's ground.
- A pier's landing covers the whole pier: every pier tile is in some area.
- Every boat stop lies inside an area; every rope stake (where the rope comes ashore) is inside its camp.
- Pockets cut off by an outline (open ground inside, reachable only from outside) stay under 1% of each area.
- Zorro is held: his own game has an area once he is in, and the edge is solid to him.
- Events: no Floor row; a Games category with fire-making for any two; the call box sits beside a half-width search bar."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); ev = pg.evaluate
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(5000)
    # ---- THE BOUNDS CHECK ----
    r = ev("""() => { const G = CREWVIEW.G(), S = G.ISLAND_SET, B = S.bounds, K = (x, y) => x + y * 65536;
      const camps = B.filter(b => b.kind === 'camp').map(b => { const R = G.survivorSwim.regionOf(b.name); let out = 0, st = 0;
        R.area.forEach((d, k) => { if (!G.survivorInArea(b.name, k % 65536, Math.floor(k / 65536))) out++; });
        R.stakes.forEach(s => { let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (G.survivorInArea(b.name, s[0] + dx, s[1] + dy)) near = true; if (!near) st++; });   // a stake stands just past the rope's end, so within a tile of the camp
        return [b.name, R.area.size, out, R.stakes.length, st]; });
      const piers = S.piers.map((pr, i) => { const xs = pr.map(q => q[0]), ys = pr.map(q => q[1]); let n = 0, none = 0;
        for (let y = Math.min(...ys) - 6; y <= Math.max(...ys) + 6; y++) for (let x = Math.min(...xs) - 6; x <= Math.max(...xs) + 6; x++) { if (G.islandPierOf(x, y) !== i) continue; n++; if (!G.survivorAreaAt(x, y)) none++; }
        return [i, n, none]; });
      const stops = (S.boat || []).map(s => { const pt = G.islandBeach(s.name); return [s.name, pt ? G.survivorAreaAt(pt.x, pt.y) : null]; });
      return { camps, piers, stops }; }""")
    for c in r["camps"]:
        ok("%s: the whole swim area is camp ground (%d tiles, %d outside)" % (c[0], c[1], c[2]), c[1] > 0 and c[2] == 0, c)
        ok("%s: the rope comes ashore at the camp's edge (%d stakes, %d more than a tile off)" % (c[0], c[3], c[4]), c[4] == 0, c)
    for q in r["piers"]:
        ok("pier %d: every tile is in an area (%d tiles, %d in none)" % (q[0], q[1], q[2]), q[1] > 0 and q[2] == 0, q)
    for s in r["stops"]:
        ok("boat stop %s lies inside an area (%s)" % (s[0], s[1]), bool(s[1]), s)
    cut = ev("""() => { const G = CREWVIEW.G(), S = G.ISLAND_SET, B = S.bounds, SOL = G.FOOT_SOLID || G.SOLID, WET = ['w','v','vs','vw','ve','W','L','K','R'];
      const BRUSH = ['Tl', 'Tv', 'b'];   // brush is cleared with a blade (data.js, BRUSHY): the ground behind it can be reached
      const walk = t => typeof t === 'string' && !WET.includes(t) && (BRUSH.includes(t) || !t.split('~').every(q => SOL.has(q) || WET.includes(q)));
      const stops = (S.boat || []).map(s => { const pt = G.islandBeach(s.name); return pt ? [pt.x, pt.y] : null; }).filter(Boolean), out = [];
      B.filter(b => b.kind === 'camp' || b.kind === 'jury').forEach(b => { const xs = b.line.map(q => q[0]), ys = b.line.map(q => q[1]);
        const inA = new Set(); for (let y = Math.floor(Math.min(...ys)) - 2; y <= Math.ceil(Math.max(...ys)) + 2; y++) for (let x = Math.floor(Math.min(...xs)) - 2; x <= Math.ceil(Math.max(...xs)) + 2; x++) if (walk(G.islandGround(x, y)) && G.survivorInArea(b.name, x, y)) inA.add(x + ',' + y);
        const st = stops.find(s => inA.has(s[0] + ',' + s[1])); if (!st) return out.push([b.name, -1, 0]);
        const R = new Set([st[0] + ',' + st[1]]); let f = [st];
        while (f.length) { const n = []; for (const [x, y] of f) for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const k = (x + dx) + ',' + (y + dy); if (inA.has(k) && !R.has(k)) { R.add(k); n.push([x + dx, y + dy]); } } f = n; }
        let cutN = 0; const seen = new Set();
        [...inA].filter(k => !R.has(k)).forEach(k0 => { if (seen.has(k0)) return; const comp = [k0]; seen.add(k0); let touch = false;
          for (let i = 0; i < comp.length; i++) { const [x, y] = comp[i].split(',').map(Number); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const k = (x + dx) + ',' + (y + dy); if (inA.has(k)) { if (!seen.has(k)) { seen.add(k); comp.push(k); } } else if (walk(G.islandGround(x + dx, y + dy))) touch = true; } }
          if (touch) cutN += comp.length; });
        out.push([b.name, inA.size, cutN]); });
      return out; }""")
    for c in cut:
        ok("%s: ground cut off by its outline under 1%% (%d of %d)" % (c[0], c[2], c[1]), c[1] > 0 and c[2] < c[1] * 0.01, c)
    # ---- ZORRO IS HELD ----
    ev("() => document.querySelector('#bar [data-show=game]').click()")
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    z = ev("""() => { const H = CREWVIEW.HG; if (!H) return null; const beach = H.islandBeach('TAVUA SE CAMP'); H.ISLAND.go({ x: beach.x, y: beach.y }, false);
      H.survivorArea = H.survivorAreaAt(beach.x, beach.y); const A = H.survivorArea, w = H.map.world;
      // a tile of the camp right beside one outside it, on land
      for (let r = 1; r < 200; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = beach.x + dx, y = beach.y + dy; if (!H.survivorInArea(A, x, y) || H.SOLID.has(H.islandGround(x, y))) continue;
        for (const [ax, ay] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + ax, ny = y + ay; if (H.survivorInArea(A, nx, ny) || H.SOLID.has(H.islandGround(nx, ny)) || ['W','L','K','w','v'].includes(H.islandGround(nx, ny))) continue;
          H.ISLAND.go({ x, y }, false); const w2 = H.map.world; return [A, x, y, nx, ny, H.story.fenceAt(nx - w2.x0, ny - w2.y0), H.story.fenceAt(x - w2.x0 + (ax === 0 ? 1 : 0), y - w2.y0 + (ay === 0 ? 1 : 0))]; } }
      return [A, 'no edge found']; }""")
    ok("Zorro has an area once he is in the game (%s)" % (z and z[0]), bool(z and z[0]), z)
    ok("the edge of his area is solid to him", bool(z and len(z) > 5 and z[5] is True), z)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    # ---- EVENTS: no Floor, the Games category ----
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    ok("Events has no Floor row", ev("() => !document.querySelector('#floor')"))
    ev("() => document.querySelector('#tab-live [data-ev=games]').click()"); pg.wait_for_timeout(400)
    g = ev("() => [...document.querySelectorAll('#gameslist [data-game]')].map(b => b.getAttribute('data-game'))")
    ok("Games lists fire-making and the built games (%s)" % g, 'firemake' in g and 'tiles' in g and len(g) >= 3, g)
    ev("() => document.querySelector('#gameslist [data-game=firemake]').click()"); pg.wait_for_timeout(300)
    two = ev("() => [...document.querySelectorAll('#gfirepick [data-race]')].slice(0, 2).map(b => b.getAttribute('data-race'))")
    for n in two: ev("(n) => document.querySelector('#gfirepick [data-race=\"' + n + '\"]').click()", n); pg.wait_for_timeout(250)
    ok("GO lights with any two picked, long before the final four", ev("() => !document.querySelector('#gfirego').disabled"))
    pg.screenshot(path="/home/claude/shots/b8_games.png")
    ev("() => document.querySelector('#gfirego').click()"); pg.wait_for_timeout(1500)
    fr = ev("() => CREWVIEW.fireRace()")
    ok("the race is on for those two (%s)" % (fr and fr.get('who')), bool(fr and fr.get('on') and sorted(fr.get('who')) == sorted(two)), fr)
    ev("() => document.querySelector('#gameslist [data-game=tiles]').click()"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#gameslist [data-game=tiles]') && document.querySelector('#gamesopen').click()"); pg.wait_for_timeout(400)
    ok("a challenge game opens the Challenge event with it picked", ev("() => !!document.querySelector('#tab-live [data-ev=challenge].on') && /Tile/.test(document.querySelector('#evgame').textContent)"))
    # ---- THE CALL BOX BESIDE THE SEARCH BAR ----
    ev("() => document.querySelector('#tools [data-tool=run]').click()"); pg.wait_for_timeout(500)
    if not ev("() => document.body.classList.contains('shut')"): ev("() => document.querySelector('#tools [data-tool=run]').click()"); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1200)
    pos = ev("() => { const s = document.querySelector('#search .sbar').getBoundingClientRect(), c = document.querySelector('#callbtn').getBoundingClientRect(); return [Math.round(s.width), Math.round(s.top), Math.round(s.right), Math.round(c.left), Math.round(c.top), Math.round(c.height)]; }")
    ok("the search bar is half its old width (%d, was 250)" % pos[0], pos[0] <= 140, pos)
    ok("the mic is now the seventh button on the bottom bar (2026-12-14, 12:25)", ev("() => document.querySelector('#callbtn').parentElement.id === 'tools'"), pos)
    pg.screenshot(path="/home/claude/shots/b8_top.png")
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
