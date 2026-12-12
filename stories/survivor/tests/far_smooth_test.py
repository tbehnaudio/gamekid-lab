"""The host's map far out is smooth (Tom, 2026-12-11: "I don't like how once you zoom out to a certain point, it becomes so jagged, isn't
there a way to smooth it out even as you're zooming"). Each island gets a far picture made from the same ground as the close view, a rough
pass first and then the fine one; the shore is no longer a staircase of the chart's big squares. tags: host"""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(3500); ev = pg.evaluate
    ev("() => CREWVIEW.showTile(5900, 3330, 0.18)"); st = None                      # Yadua, the smallest island, far out (under 4 dots a tile: the far view)
    for i in range(40):
        pg.wait_for_timeout(500); st = [q for q in ev("() => SURVIVOR_HOST_PAINT.farState()") if q["name"] == "YADUA"]
        if st and st[0]["done"]: break
    ok("far out, Yadua's far picture is made (rough, then fine)", bool(st) and st[0]["rough"] and st[0]["done"], st)
    # along the shore the far view is not blocks: across a strip of the screen the colours change in many small steps, not a few big ones
    steps = ev("""() => { const c = document.querySelector('#map') || document.querySelector('canvas'); const x = c.getContext('2d'); const w = c.width, y = Math.floor(c.height / 2); const d = x.getImageData(0, y, w, 1).data; const seen = new Set(); for (let i = 0; i < w; i++) seen.add((d[i * 4] >> 2) + ',' + (d[i * 4 + 1] >> 2) + ',' + (d[i * 4 + 2] >> 2)); return seen.size; }""")
    ok("a line across the map has many colours, tile by tile, not the chart's few flat blocks (%s shades)" % steps, steps > 8, steps)   # (sharp since 2026-12-12: each tile its own colour; the old blocks gave four or five)
    ev("() => CREWVIEW.showTile(5900, 3330, 2)"); pg.wait_for_timeout(2500)
    ok("close in, the real tiles are drawn as before (not far out)", ev("() => CREWVIEW.view.s") > 1)
    ok("no page errors", not errs, errs[:3]); b.close()
print("\nthe far view: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
