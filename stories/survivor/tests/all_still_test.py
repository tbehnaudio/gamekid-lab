"""All, pressed when the map is already in full view, does not move it; nor does Begin (Tom, 2026-12-04)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(n,g,d=""):
    print(("PASS  " if g else "FAIL  ")+n+("  "+str(d)[:200] if d!="" else ""))
    if not g: fails.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page()
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(3000)
    ev = pg.evaluate
    def watch(ms):
        ev("() => { window.__v = []; const t0 = performance.now(); const f = () => { const v = CREWVIEW.view; window.__v.push([v.s, v.x, v.y]); if (performance.now() - t0 < %d) requestAnimationFrame(f); }; f(); }" % ms)
    def moved():
        v = ev("() => window.__v"); return max(abs(a[1]-v[0][1]) + abs(a[2]-v[0][2]) + abs(a[0]-v[0][0])*1000 for a in v)
    allb = "() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'All').click()"
    ev(allb); pg.wait_for_timeout(1500)
    watch(1200); ev(allb); pg.wait_for_timeout(1500); ok("All again: no motion", moved() < 0.5, moved())
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600); ev(allb); pg.wait_for_timeout(1500)
    watch(2500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(2700)
    print("begin moved", moved())
print("FAILS:", fails)
