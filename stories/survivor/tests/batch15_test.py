"""Batch 15 (2026-12-14, 15:32 "Build"): the Challenge's Sit out stage (skipped when even, still tappable); the journal on the backpack's
top side button (out of the squares), five tabs down the left, read only with your pack. (The no-show: noshow_test.py.) Minimal checks."""
from playwright.sync_api import sync_playwright
import base64
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    # ---- the Sit out stage ----
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='0']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=challenge]"); pg.wait_for_timeout(400)
    st = lambda: ev("() => { const b = [...document.querySelectorAll('#tab-live .stb')].find(b => /Sit out/.test(b.textContent)); return b ? b.className : null; }")
    ok("Sit out is a stage of the Challenge, ticked when the tribes are even (%s)" % st(), st() is not None and "done" in st())
    pg.click("#tab-live [data-stage=sit]"); pg.wait_for_timeout(400)
    rows = ev("() => [...document.querySelectorAll('#tab-live [data-sitout]')].map(b => b.getAttribute('data-sitout'))")
    ok("still tappable: everyone listed (%d)" % len(rows), len(rows) >= 12, rows[:4])
    ev("(n) => document.querySelector('#tab-live [data-sitout=\"' + n + '\"]').click()", rows[0]); pg.wait_for_timeout(400)
    ok("one sat out: uneven, the stage opens again (%s)" % st(), "done" not in st() and ev("(n) => CREWVIEW.standOf(n)", rows[0]) == "sit")
    ok("the counts by tribe show", "5" in (ev("() => (document.querySelector('#sitstat') || {}).textContent || ''")), ev("() => (document.querySelector('#sitstat') || {}).textContent || ''"))
    pg.screenshot(path="/home/claude/shots/b15_sitout.png")
    ok("no page errors (host)", not errs, errs)
    # ---- the journal ----
    g = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); e2 = []
    g.on("pageerror", lambda e: e2.append(str(e)[:300]))
    g.goto("http://localhost:8811/survivor.html"); g.wait_for_timeout(2200); g.evaluate("() => localStorage.clear()"); g.reload(); g.wait_for_timeout(2500)
    gv = g.evaluate
    for i in range(60):
        if gv("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
        g.keyboard.press("z"); g.wait_for_timeout(220)
    g.wait_for_timeout(1000)
    gv("() => G.survivorJournal.add({ text: 'Vote Lee.' })")
    gv("() => G.runScript(() => G.openPack())"); g.wait_for_timeout(600)
    g.keyboard.press("ArrowRight"); g.wait_for_timeout(150)
    for i in range(4): g.keyboard.press("ArrowRight"); g.wait_for_timeout(150)
    for i in range(4): g.keyboard.press("ArrowUp"); g.wait_for_timeout(150)
    side = gv("() => G.survivorPackAt()")
    ok("the backpack's top side button is the journal (%s)" % side, side and side.get("side") == "journal", side)
    url = gv("() => G.cv.toDataURL()"); open("/home/claude/shots/b15_pack.png", "wb").write(base64.b64decode(url.split(",")[1]))
    g.keyboard.press("z"); g.wait_for_timeout(500)
    bk = gv("() => { const b = G.survivorBook(); return b && { tab: b.l.tab, tabs: b.l.tabs, kind: b.l.kind, text: b.l.text }; }")
    ok("A there opens the book on your newest note, five tabs (%s)" % (bk and bk["tabs"]), bk and bk["tabs"] == ["NOTES", "MAIL", "SCHED", "KEY", "SCORE"] and bk["text"] == "Vote Lee." and bk["tab"] == 0, bk)
    url = gv("() => G.cv.toDataURL()"); open("/home/claude/shots/b15_book.png", "wb").write(base64.b64decode(url.split(",")[1]))
    g.keyboard.press("ArrowDown"); g.wait_for_timeout(200)
    ok("down jumps to the next tab: Mail", gv("() => G.survivorBook().l.tab") == 1, gv("() => G.survivorBook().l"))
    tap = gv("""() => { const r = G.cv.getBoundingClientRect(), T = G.survivorBook().l.TAB, x = r.left + (T.x + 10) * r.width / G.W, y = r.top + (T.y + 3 * T.h + 8) * r.height / G.H;
      G.cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true })); G.cv.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, bubbles: true })); return [x, y]; }""")
    g.wait_for_timeout(300)
    ok("a tap on the KEY tab jumps there", gv("() => G.survivorBook().l.tab") == 3 and gv("() => G.survivorBook().l.kind") == "sheet", gv("() => G.survivorBook().l"))
    url = gv("() => G.cv.toDataURL()"); open("/home/claude/shots/b15_key.png", "wb").write(base64.b64decode(url.split(",")[1]))
    g.keyboard.press("x"); g.wait_for_timeout(300); g.keyboard.press("x"); g.wait_for_timeout(400)
    # the pack set down far away: the journal will not open
    gv("() => { const P = G.player; G.S.flags.packAt = { map: G.mapId, x: P.tx + 9, y: P.ty }; }")
    gv("() => G.runScript(() => G.openPack())"); g.wait_for_timeout(600)
    g.keyboard.press("z"); g.wait_for_timeout(500)
    ok("pack set down away from you: no book (read it at your pack)", not gv("() => !!G.survivorBook()"))
    ok("no page errors (game)", not e2, e2)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
