"""MENU opens the backpack view (2026-12-02)."""
from playwright.sync_api import sync_playwright
import base64
out="/home/claude/shots/pack_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 480, "height": 800}, device_scale_factor=2).new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(2500); ev = pg.evaluate
    for i in range(60):
        if ev("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        pg.locator("body").press("z"); pg.wait_for_timeout(200)
    def shot(n):
        url = ev("() => { const s = G.cv, c = document.createElement('canvas'); c.width = 640; c.height = 576; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 640, 576); return c.toDataURL(); }")
        open(out + n + ".png", "wb").write(base64.b64decode(url.split(",")[1]))
    KEY = {"start": "Escape", "a": "z", "b": "x", "up": "ArrowUp", "down": "ArrowDown", "left": "ArrowLeft", "right": "ArrowRight"}
    press = lambda k: (pg.keyboard.press(KEY[k]), pg.wait_for_timeout(200))
    ev("() => { const f = G.S.flags; f.coconut_o = 3; f.fish_c = 2; f.grub = 4; f.wood = 6; f.bamboo = 2; f.blanket = 1; f.moreIdols = 1; f.advantage = 1; f.notes = ['Look under the tall palm.']; f.coconut = 1; f.mat = 1; }")   # a woven mat on top (2026-12-07: nobody starts with one)
    press("start"); pg.wait_for_timeout(300)
    ok("MENU opens the backpack view, not the list of words", ev("() => G.busy && !G.listUI")); shot("1_open")
    b0 = ev("() => JSON.stringify(G.S.flags.belly || null)"); n0 = ev("() => G.S.flags.fish_c")
    for k in ["right"] * 1: press(k)
    shot("2_on_food"); press("a"); pg.wait_for_timeout(400)
    n1 = ev("() => [G.S.flags.hand, G.S.flags.coconut_o, G.busy]"); ok("A on a food takes it out into the hands, and the pack shuts", n1 == ["coconut_o", 2, False], n1); shot("3_ate")
    press("start"); pg.wait_for_timeout(300)
    for i in range(6): 
        if ev("() => !!G.dlg"): press("a")
    for k in ["up", "up", "up"]: press(k)
    shot("4_mat"); 
    for k in ["down", "right", "right", "right", "right"]: press(k)
    shot("5_sched"); press("a"); pg.wait_for_timeout(500); shot("6_sched_open"); ok("the paper opens the schedule", ev("() => !!(G.dlg || G.listUI || G.panelUI)"))
    for i in range(8):
        if ev("() => !!(G.dlg || G.listUI || G.panelUI)"): press("b"); press("a")
    press("down"); press("down"); press("down"); shot("7_more"); press("a"); pg.wait_for_timeout(400); ok("MORE opens the old menu", ev("() => !!G.listUI")); shot("8_old")
    press("b"); pg.wait_for_timeout(400)
    for i in range(4):
        if ev("() => G.busy"): press("b"); pg.wait_for_timeout(200)
    ok("B shuts it: back in the world", ev("() => !G.busy"))
    # tap
    press("start"); pg.wait_for_timeout(300); r = ev("() => { const r = G.cv.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    tap = lambda x, y: (pg.mouse.click(r[0] + x * r[2] / 160, r[1] + y * r[3] / 144), pg.wait_for_timeout(250))
    tap(5 + 32 * 2 + 14, 17 + 12); shot("9_tapped"); tap(80, 125); pg.wait_for_timeout(300); ok("a tap on the bottom lines shuts it", ev("() => !G.busy"))
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
