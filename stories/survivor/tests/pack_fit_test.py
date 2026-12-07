from playwright.sync_api import sync_playwright
fails=[]
IPH="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    for w,h in [(390,844),(402,874),(375,667),(430,932),(402,690),(390,660),(375,560),(430,750)]:   # full screen, then the Player view under the host page's top bar (Tom's iPhone, 2026-12-03)
        cx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=IPH); pg = cx.new_page()
        pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(2500)
        r = pg.evaluate("""() => { const s = document.querySelector('#gk-pad [data-k=start]').getBoundingClientRect(), sc = document.querySelector('canvas#screen').getBoundingClientRect(), hit = q => s.left < q.right && s.right > q.left && s.top < q.bottom && s.bottom > q.top;
          return { gap: Math.round(s.top - sc.bottom), size: Math.round(s.height), clash: [...document.querySelectorAll('#gk-pad .gk-c:not([data-k=start]), #gk-gear, #gk-cap > *')].filter(e => hit(e.getBoundingClientRect())).map(e => e.getAttribute('data-k') || e.id) }; }""")
        good = r['gap'] >= 14 and not r['clash']
        print(("PASS " if good else "FAIL ") + "%dx%d %s" % (w, h, r))
        if not good: fails.append((w,h))
        if (w,h)==(402,874): pg.screenshot(path="/home/claude/shots/pack_fit.png")
        cx.close()
    b.close()
print("FAILS:", fails)
