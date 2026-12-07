"""SURVIVE's own console (2026-12-03): BACKPACK is the big main button; the gear is the game's settings. Other stories unchanged."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(2500); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    for i in range(60):
        if ev("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        pg.locator("body").press("z"); pg.wait_for_timeout(200)
    st = ev("() => { const s = document.querySelector('#gk-pad [data-k=start]'), r = s.getBoundingClientRect(); const sc = document.querySelector('canvas#screen').getBoundingClientRect(); return [!!s.querySelector('svg'), Math.round(r.width), Math.round(r.height), Math.round(r.left + r.width / 2), Math.round(r.top - sc.bottom)]; }")
    ok("the main button is a little backpack, big, in the middle, clear of the screen (%s)" % st, st[0] and st[1] > 70 and st[2] > 70 and abs(st[3] - 195) < 40 and st[4] > 6)
    clash = ev("() => { const r = document.querySelector('#gk-pad [data-k=start]').getBoundingClientRect(), hit = q => r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; return [...document.querySelectorAll('#gk-pad .gk-c:not([data-k=start]), #gk-gear, #gk-cap > *')].filter(e => hit(e.getBoundingClientRect())).map(e => e.getAttribute('data-k') || e.id).concat(r.bottom > innerHeight ? ['bottom'] : []); }")
    ok("it touches no other button and stays on the screen (%s)" % clash, not clash)
    pg.screenshot(path="/home/claude/shots/console_0.png")
    box = lambda: ev("() => { const r = document.querySelector('#gk-pad [data-k=start]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
    q = box(); pg.touchscreen.tap(q[0], q[1]); pg.wait_for_timeout(700)
    ok("BACKPACK opens the backpack view", ev("() => !!G.busy"))
    pg.screenshot(path="/home/claude/shots/console_1_pack.png")
    pg.locator("body").press("x"); pg.wait_for_timeout(500); pg.locator("body").press("x"); pg.wait_for_timeout(500)
    g = ev("() => { const e = document.querySelector('#gk-gear'), r = e.getBoundingClientRect(); return [getComputedStyle(e).display, r.width]; }")
    ok("no gear on the console (%s)" % g, g[0] == 'none' and g[1] == 0)
    cen = ev("() => { const r = document.querySelector('#gk-pad [data-k=start]').getBoundingClientRect(); return Math.round(r.left + r.width / 2 - innerWidth / 2); }")
    ok("the backpack is in the middle of the phone (%s off)" % cen, abs(cen) <= 3)
    cp = ev("() => { const d = document.querySelector('#gk-pad [data-k=dpad]').getBoundingClientRect(), bs = [...document.querySelectorAll('#gk-cap > *')].map(e => e.getBoundingClientRect()); const l = Math.min(...bs.map(r => r.left)), rr = Math.max(...bs.map(r => r.right)); return { off: Math.round((l + rr) / 2 - (d.left + d.width / 2)), under: Math.round(Math.min(...bs.map(r => r.top)) - d.bottom), row: Math.round(Math.abs(bs[0].top - bs[1].top)), apart: Math.round(Math.abs(bs[0].left - bs[1].left)), on: Math.max(...bs.map(r => r.bottom)) <= innerHeight, hit: bs.some(r => [...document.querySelectorAll('#gk-pad .gk-c:not([data-k=dpad])')].some(e => { const q = e.getBoundingClientRect(); return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; })) }; }")
    ok("CLIP and PIC side by side, centred under the D-pad, on the screen, touching no button (%s)" % cp, abs(cp['off']) <= 2 and 0 < cp['under'] < 30 and cp['row'] == 0 and cp['apart'] >= 34 and cp['on'] and not cp['hit'])
    pg.locator("body").press("Escape"); pg.wait_for_timeout(600)
    for i in range(5): pg.locator("body").press("ArrowRight"); pg.wait_for_timeout(150)
    for i in range(6):
        if ev("() => (G.survivorPackAt() || {}).side === 'more'"): break
        pg.locator("body").press("ArrowDown"); pg.wait_for_timeout(150)
    pg.screenshot(path="/home/claude/shots/console_2_more.png")
    pg.locator("body").press("z"); pg.wait_for_timeout(700)
    lst = ev("() => G.listUI ? G.listUI.items || G.listUI.list || null : null")
    ok("the paintbrush in the backpack holds sound, the buttons and a clean start; the old game menu is for development only (%s)" % lst, lst is not None and 'SOUND' in str(lst) and 'ARRANGE BUTTONS' in str(lst) and 'RESET THIS GAME' in str(lst) and 'GAME MENU' not in str(lst))
    pg.locator("body").press("ArrowDown"); pg.wait_for_timeout(200); pg.locator("body").press("z"); pg.wait_for_timeout(700)
    ok("ARRANGE BUTTONS opens the arranging, with DONE", ev("() => !!(G.pad && G.pad.editing()) && getComputedStyle(document.querySelector('#gk-bar')).display !== 'none'"))
    pg.screenshot(path="/home/claude/shots/console_2_settings.png")
    ok("no page errors", not errs, errs)
    # another story: unchanged
    pg2 = cx.new_page(); pg2.goto("http://localhost:8811/index.html"); pg2.wait_for_timeout(1500)
    others = pg2.evaluate("() => [...document.querySelectorAll('a')].map(a => a.getAttribute('href')).filter(h => h && /\\.html$/.test(h) && !/survivor|crew|dev|style|editor/.test(h)).slice(0, 2)")
    for h in others:
        pg2.goto("http://localhost:8811/" + h); pg2.wait_for_timeout(2500)
        t = pg2.evaluate("() => { const s = document.querySelector('#gk-pad [data-k=start]'), g = document.querySelector('#gk-gear'); return s ? [s.textContent, g && g.title] : null; }")
        ok("%s: MENU and the arrange gear, as before (%s)" % (h, t), t is None or (t[0] == 'MENU' and t[1] == 'Arrange the controls'))
    b.close()
print("FAILS:", fails)
