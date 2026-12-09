"""The numbers flip (2026-12-08, step 4 of the build). Every camp has the same plants within 60 tiles of its beach; a palm stripped of its
fronds rests and comes back; its coconut comes back; a tree's sticks are everyone's and come back; only a camp's firewood trees drop sticks."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; G = "document.querySelector('#game').contentWindow.G"
    r = ev("""() => { const G = %s, R = window.SURVIVOR_CATALOG.RESOURCES, out = { want: { palms: R.palm.camp.n, pines: R.pine.camp.n, bamboo: R.bamboo.camp.n, wood: R.tree.camp.n, vau: R.vau.camp.n, shore: R.shore.camp.n, scree: R.scree.camp.n }, camps: {} };
      G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { out.camps[q.name] = G.islandCount(q.name); }); return out; }""" % G)
    ok("there are camps to count", len(r["camps"]) >= 2, list(r["camps"]))
    for n, c in r["camps"].items(): ok(n + ": the catalogue's palms, pines, bamboo, firewood trees and beach hibiscus within 60 tiles of its beach", c == r["want"], c)
    # one camp's plants, and the clock moved under them
    t = ev("""() => { const G = %s, C = window.SURVIVOR_CATALOG, D = G.SURVIVOR_DAY_MS, name = G.ISLAND_SET.boat.find(q => /CAMP/.test(q.name)).name, c = G.islandBeach(name), R = 60, out = {};
      let palm = null, wood = null, plain = null; for (let y = c.y - R; y <= c.y + R && !(palm && wood && plain); y++) for (let x = c.x - R; x <= c.x + R; x++) { const t = G.islandGround(x, y);
        if (!palm && (t === 'P' || t === 'Pg')) palm = [x, y]; if (t === 't' || t === 'D') { if (G.islandWood(x, y)) wood = wood || [x, y]; else plain = plain || [x, y]; } }
      const crew = G.survivorCrew ? G.survivorCrew() : null; out.crew = !!crew; if (!crew) return out;
      const now = Date.now(), pk = palm[0] + ',' + palm[1], F = C.RESOURCES.palm.gives.frond, N = C.RESOURCES.palm.gives.coconut, W = C.RESOURCES.tree.gives.wood;
      out.fresh = G.survivorPalm(palm[0], palm[1]);
      (crew.palms = crew.palms || {})[pk] = [1, now, 3, now, 0]; out.bare = G.survivorPalm(palm[0], palm[1]);
      crew.palms[pk] = [1, now - (F.gaps[0] + 0.01) * D, 3, now - (F.gaps[0] + 0.01) * D, 0]; out.one = G.survivorPalm(palm[0], palm[1]);
      crew.palms[pk] = [1, now - (N.gaps[0] + 0.01) * D, 3, now - (N.gaps[0] + 0.01) * D, 0]; out.late = G.survivorPalm(palm[0], palm[1]); delete crew.palms[pk];
      out.gaps = { frond: F.gaps, nut: N.gaps, wood: W.gaps, each: W.each };
      out.sticks0 = G.survivorSticks(wood[0], wood[1]); out.plain = G.survivorSticks(plain[0], plain[1]);
      (crew.sticks = crew.sticks || {})['world:' + wood[0] + ',' + wood[1]] = [2, now]; out.sticksNone = G.survivorSticks(wood[0], wood[1]);
      crew.sticks['world:' + wood[0] + ',' + wood[1]] = [2, now - (W.gaps[0] + 0.01) * D]; out.sticksOne = G.survivorSticks(wood[0], wood[1]);
      crew.sticks['world:' + wood[0] + ',' + wood[1]] = [2, now - (W.gaps[0] + W.gaps[1] + 0.01) * D]; out.sticksTwo = G.survivorSticks(wood[0], wood[1]); delete crew.sticks['world:' + wood[0] + ',' + wood[1]];
      return out; }""" % G)
    ok("the game hands its crew list to the test", t.get("crew"), t)
    if t.get("crew"):
        ok("a fresh palm: three fronds, a coconut, alive", t["fresh"]["fronds"] == 3 and t["fresh"]["left"] == 1 and not t["fresh"]["dead"], t["fresh"])
        ok("stripped of its fronds it is bare, not dead", t["bare"]["fronds"] == 0 and not t["bare"]["dead"], t["bare"])
        ok("its first frond is back after the long wait from bare", t["one"]["fronds"] == 1, [t["one"], t["gaps"]])
        ok("its coconut is back after the coconut's wait", t["late"]["left"] == 1, [t["late"], t["gaps"]])
        ok("a firewood tree has its sticks; a tree that is not one has none", t["sticks0"] == t["gaps"]["each"] and t["plain"] == 0, [t["sticks0"], t["plain"]])
        ok("sticks taken are gone for everyone, and fall again one at a time, slowest from bare", [t["sticksNone"], t["sticksOne"], t["sticksTwo"]] == [0, 1, 2], [t["sticksNone"], t["sticksOne"], t["sticksTwo"]])
    ok("no page errors", not errs, errs)
    b.close()
print("\nRESULT:", "ALL PASS" if not fails else "FAILED: " + ", ".join(fails))
