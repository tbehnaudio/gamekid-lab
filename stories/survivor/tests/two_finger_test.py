from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); ev = pg.evaluate
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(3000)
    if not ev("() => document.body.classList.contains('shut')"): pg.click("#pshut"); pg.wait_for_timeout(300)
    ev("() => { const V = CREWVIEW.view, g = document.querySelector('#game').contentWindow.G.islandEntry().at, m = document.querySelector('#map').getBoundingClientRect(); V.s = 2; V.x = m.width / 2 - (g.x * 16 + 8) * 2; V.y = m.height / 2 - (g.y * 16 + 8) * 2; }"); pg.wait_for_timeout(300)
    box = ev("() => { const r = document.querySelector('#map').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }"); cxm, cym = box[0] + box[2] / 2, box[1] + box[3] / 2
    pg.click("#roam"); pg.touchscreen.tap(cxm - 32, cym)
    for i in range(40):
        pg.wait_for_timeout(500)
        if ev("() => !!CREWVIEW.roamer"): break
    pg.wait_for_timeout(1200); c = cx.new_cdp_session(pg)
    def touch(kind, pts): c.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})
    st = lambda: ev("() => [Math.round(CREWVIEW.view.s * 100) / 100, Math.round(CREWVIEW.view.x), Math.round(CREWVIEW.view.y), CREWVIEW.centred, CREWVIEW.roamer.x, CREWVIEW.roamer.y]")
    s0 = st(); print("start", s0)
    # pinch out on the spot (two fingers apart, no drag)
    a, bb = (cxm - 30, cym + 150), (cxm + 30, cym + 150); touch("touchStart", [a, bb])
    for k in range(1, 9): touch("touchMove", [(a[0] - k * 6, a[1]), (bb[0] + k * 6, bb[1])]); pg.wait_for_timeout(30)
    touch("touchEnd", []); pg.wait_for_timeout(900); s1 = st(); print("after pinch", s1)
    print("PASS" if s1[0] > s0[0] * 1.3 and s1[3] and s1[4:] == s0[4:] else "FAIL", "a pinch zooms, he stays centred and does not walk")
    # two fingers dragged: the map slides and Centre lets go
    a, bb = (cxm - 30, cym + 150), (cxm + 30, cym + 150); touch("touchStart", [a, bb])
    for k in range(1, 9): touch("touchMove", [(a[0] - k * 10, a[1] - k * 6), (bb[0] - k * 10, bb[1] - k * 6)]); pg.wait_for_timeout(30)
    touch("touchEnd", []); pg.wait_for_timeout(700); s2 = st(); print("after two-finger drag", s2)
    print("PASS" if abs(s2[1] - s1[1]) > 40 and not s2[3] and s2[4:] == s0[4:] else "FAIL", "two fingers dragged slide the map, Centre lets go, he does not walk")
    # one finger held, Centre off: he still comes toward the finger and the map stays
    v0 = st(); px = ev("() => { const V = CREWVIEW.view, p = CREWVIEW.roamer, m = document.querySelector('#map').getBoundingClientRect(); return [m.left + V.x + (p.px + 8) * V.s, m.top + V.y + (p.py + 8) * V.s]; }")
    ev("() => { window.__ev = []; ['pointerdown','pointermove','pointerup','pointercancel'].forEach(t => document.querySelector('#map').addEventListener(t, e => window.__ev.push(t[7] + (e.isPrimary ? 'P' : 's') + e.pointerId), true)); }")
    touch("touchStart", [(px[0] + 150, px[1] + 90)]); pg.wait_for_timeout(1400); print('events', ev('() => window.__ev.join(" ")'), 'body', ev('() => { const g = CREWVIEW.body; return [g.busy, !!g.dlg, g.state.scene, !document.querySelector("#hostcon").hidden]; }')); touch("touchEnd", []); pg.wait_for_timeout(500); s3 = st(); print("after one-finger hold", s3)
    print("PASS" if (s3[4] != v0[4] or s3[5] != v0[5]) and s3[3] else "FAIL", "one finger held: he walks toward it and the map comes back to him")
    b.close()
