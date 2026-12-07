from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:200] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    who = ev("() => document.querySelectorAll('#tab-cast .tcol .item')[1].querySelector('.t').textContent")
    ev("() => document.querySelectorAll('#tab-cast .tcol .item')[1].click()"); pg.wait_for_timeout(500); pg.click("#pmsg"); pg.wait_for_timeout(300)
    pg.fill("#dm0", "Meet me at the well"); pg.click("#dm0go"); pg.wait_for_timeout(300)
    pg.click("#tools [data-tool=talk]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=talk]"); pg.wait_for_timeout(500)
    tabs = ev("() => [...document.querySelectorAll('#tab-talk [data-talk]')].map(b => b.textContent.trim())"); ok("Talk: Tree mail, Confessionals, Messages (%s)" % tabs, len(tabs) == 3 and 'Messages' in tabs[2])
    pg.click("#tab-talk [data-talk=dm]"); pg.wait_for_timeout(300)
    cols = ev("() => document.querySelectorAll('#tab-talk .talkcols .chead').length"); n = ev("(w) => { const b = document.querySelector('#tab-talk [data-who=\"' + w + '\"]'); return b ? (b.querySelector('.cnt') || {}).textContent : null; }", who)
    ok("Messages: the tribe columns stay, players in them; %s shows 1 (%s)" % (who, n), cols == 3 and n == '1')
    pg.screenshot(path="/home/claude/shots/talk_dm.png")
    ev("(w) => document.querySelector('#tab-talk [data-who=\"' + w + '\"]').click()", who); pg.wait_for_timeout(300)
    t = pg.inner_text("#tab-talk .mailread"); ok("tap the player: the thread opens wide, by day", "Meet me at the well" in t and "Day 1" in t.replace("DAY","Day"), t[:120])
    pg.screenshot(path="/home/claude/shots/talk_thread.png")
    pg.click("#mailx"); pg.wait_for_timeout(200); pg.click("#tab-talk [data-talk=conf]"); pg.wait_for_timeout(300)
    ok("Confessionals: the same columns of players", ev("() => document.querySelectorAll('#tab-talk .talkcols [data-who]').length") >= 15)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
