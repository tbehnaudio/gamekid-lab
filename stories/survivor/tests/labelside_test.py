"""Labels keep their side while zooming (2026-12-03): a showing label never flips left/right; name tags: dots outside, never on a tag."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2000); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(4000)
    flips = pg.evaluate("""async () => { const v = CREWVIEW.view, W = innerWidth, H = 500, seen = {}, flips = []; let shown = 0;
      const cx = 4900 * 16, cy = 5500 * 16; v.s = 0.02; v.x = W / 2 - cx * v.s; v.y = H / 2 - cy * v.s;
      for (let i = 0; i < 360; i++) { await new Promise(r => requestAnimationFrame(r)); const k = i < 180 ? 1.02 : 1 / 1.02; v.x = W / 2 - (W / 2 - v.x) * k; v.y = H / 2 - (H / 2 - v.y) * k; v.s *= k;
        CREWVIEW.labDbg().forEach(([id, x, y, size, at]) => { if (!at) { delete seen[id]; return; } shown++; if (seen[id] && seen[id] !== at[2]) flips.push([i, id, seen[id], at[2]]); seen[id] = at[2]; }); }
      return { flips, shown }; }""")
    print("label-frames shown:", flips['shown'])
    ok("zooming in and out: no label jumps sides while showing (%d flips)" % len(flips['flips']), not flips['flips'], flips['flips'][:6])
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
