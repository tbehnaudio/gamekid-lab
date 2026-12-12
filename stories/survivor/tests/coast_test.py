"""The coast of the real set (Tom, 2026-12-11: "stylize this a little bit, reduce it to about what it was before, but respecting the shape";
"Four to seven is the one to build"). The band of shallow water follows the real reef: thin off Tavua's east camps, wider off Monuriki's
camp and widest off Mana's South Beach (all reef: the lagoon dial is off; Tom, 2026-12-11, "just make that all reef"). Open sea is open sea. tags: world"""
import json
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
G = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_game.json')); C = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_coast.json'))
BAND = """([x0, y0, n]) => { const W = [], L = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = G.islandGround(x0 + x, y0 + y); const wet = 'WKLRw'.includes(t) || t[0] === 'v'; (wet ? W : L).push([x, y, t]); }
  const land = new Set(L.filter(q => q[2] !== 'p').map(q => q[0] + q[1] * 1000)), deep = W.filter(q => q[2] === 'W'), out = [];
  for (const q of W) { if (![[1,0],[-1,0],[0,1],[0,-1]].some(d => land.has(q[0] + d[0] + (q[1] + d[1]) * 1000))) continue; if (Math.hypot(q[0] - n / 2, q[1] - n / 2) > 40) continue;
    let b = 1e9; for (const d of deep) { const k = (d[0] - q[0]) ** 2 + (d[1] - q[1]) ** 2; if (k < b) b = k; } out.push(Math.sqrt(b)); }
  out.sort((a, b) => a - b); return out.length ? out[Math.floor(out.length / 2)] : null; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"]); pg = b.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(4000); ev = pg.evaluate
    ok("the reef map is loaded, and its dials are the coast file's", ev("() => !!window.SURVIVOR_REEF && SURVIVOR_REEF.min") == C['min_tiles'] and ev("() => SURVIVOR_REEF.max") == C['max_tiles'])
    sea = ev("() => { const c = {}; for (let y = 3000; y < 3300; y++) for (let x = 3200; x < 3500; x++) { const t = G.islandGround(x, y); c[t] = (c[t] || 0) + 1; } return c; }")
    ok("open sea is deep water and nothing else", list(sea.keys()) == ['W'], sea)
    def band(zid):
        z = [q for q in G['zones'] if q['id'] == zid][0]; cx = (z['box'][0] + z['box'][2]) / 2; cy = (z['box'][1] + z['box'][3]) / 2
        s = ev("([x,y]) => { for (let r = 2; r < 200; r += 2) for (let a = 0; a < 32; a++) { const px = Math.round(x + Math.cos(a / 32 * 6.283) * r), py = Math.round(y + Math.sin(a / 32 * 6.283) * r); const t = G.islandGround(px, py); if ('WKLRw'.includes(t)) return [px, py]; } return [x, y]; }", [cx, cy])
        return ev(BAND, [int(s[0] - 65), int(s[1] - 65), 130])
    thin = band('tavua_se_camp'); wide = band('monuriki_camp'); mana = band('mana_beach')
    ok("Tavua's south-east camp, a thin fringe: deep water about %d tiles out (%.1f)" % (C['min_tiles'], thin), C['min_tiles'] - 1.2 <= thin <= C['min_tiles'] + 1.2, thin)
    ok("Monuriki's camp, a wide reef: further out (%.1f), and never past %d" % (wide, C['max_tiles'] + 1), thin + 0.9 <= wide <= C['max_tiles'] + 1.2, wide)
    if C.get('lagoon'): ok("Mana's South Beach has its lagoon: deep water inside the reef, close to the sand (%.1f)" % mana, mana <= C['lagoon_from'] + 1.2, mana)
    else: ok("Mana's South Beach is all reef, the widest of any beach: deep water %.1f tiles out, past Monuriki's" % mana, wide - 0.6 <= mana <= C['max_tiles'] + 1.2, (mana, wide))
    ok("no page errors", not errs, errs[:3]); b.close()
print("\nthe coast: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
