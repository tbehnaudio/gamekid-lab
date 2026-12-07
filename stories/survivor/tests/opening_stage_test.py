"""The opening beaches have a clear stage (Tom's run, bug 15, 2026-12-04): nothing in the host's walk-in path, in front of
his spot or beside him, on Monuriki and on Yadua; and world.js's stages sit where crew.js stands him."""
from playwright.sync_api import sync_playwright
out="/home/claude/shots/stage_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
def run(p, maroon, label):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    if maroon: ev("(m) => { CREWVIEW.crew.maroon = m; }", maroon)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=opening]"); pg.wait_for_timeout(400); pg.click("#evopening"); pg.wait_for_timeout(600)
    o = ev("() => CREWVIEW.opening()"); g, f = o["gap"], o["hostFrom"]
    st = ev("() => CREWVIEW.stages()")
    near = min(max(abs(s[0] - g["x"]), abs(s[1] - g["y"])) for s in st)
    ok(label + ": the cleared stage is where the host stands (off by %d)" % near, near <= 1, [g, st])
    x0, y0, x1, y1 = min(g["x"], f["x"]) - 4, min(g["y"], f["y"]) - 5, max(g["x"], f["x"]) + 16, max(g["y"], f["y"]) + 5
    rows = ev("([x0,y0,x1,y1]) => CREWVIEW.tiles(x0,y0,x1,y1)", [x0, y0, x1, y1]); T = lambda x, y: rows[y - y0][x - x0]
    CL = ("r", "V", "P")
    by = [[x, y, T(x, y)[0]] for y in range(g["y"] - 4, g["y"] + 5) for x in range(g["x"] - 4, g["x"] + 5) if T(x, y)[0] in CL]
    ok(label + ": no rock, pandanus or palm within four steps of his spot", not by, by)
    n = max(abs(g["x"] - f["x"]), abs(g["y"] - f["y"])); path = [[round(f["x"] + (g["x"] - f["x"]) * k / n), round(f["y"] + (g["y"] - f["y"]) * k / n)] for k in range(n + 1)]
    blocked = [[x, y + d, T(x, y + d)[0]] for x, y in path for d in (-1, 0, 1) if not T(x, y + d)[1]]
    ok(label + ": his walk-in from the side is open, a step either side too", not blocked, blocked)
    front = [[g["x"] + round(o["sea"][0] * k), g["y"] + round(o["sea"][1] * k)] for k in (1, 2, 3)]
    ok(label + ": nothing stands between him and the tribes", all(T(x, y)[1] or [x, y] in [[m["x"], m["y"]] for m in o["marks"]] for x, y in front), [[x, y, T(x, y)] for x, y in front])
    for i in range(500):
        q = ev("() => { const o = CREWVIEW.opening(); return o && o.phase; }")
        if not q: break
        pg.wait_for_timeout(60)
    pg.wait_for_timeout(600); pg.screenshot(path=out + label + ".png")
    ok(label + ": no page errors", not errs, errs); b.close()
with sync_playwright() as p:
    run(p, None, "monuriki"); run(p, "yadua", "yadua")
print("FAILS:", fails)
