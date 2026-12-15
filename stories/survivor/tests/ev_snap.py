"""A picture, in words, of every event's stages and controls in a run of fixed states. Not a test: a tool for a restructure of
the Events tab. Run it before and after (python3 ev_snap.py before.json; ... after.json) and compare the two files."""
from playwright.sync_api import sync_playwright
import json, sys
out = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/shots/ev_snap.json"; snaps = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    def click(sel, wait=300):
        ev("(s) => { const e = document.querySelector(s); if (e && !e.disabled) e.click(); }", sel); pg.wait_for_timeout(wait)
    def events():
        pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    def how():
        ev("() => { const b = [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap'); if (b) b.click(); }"); pg.wait_for_timeout(200)
    def snap(label):
        s = ev("""() => { const q = s => [...document.querySelectorAll('#tab-live ' + s)];
          const cols = q('.evcols > .c3'), c3 = cols[2];
          return { list: q('[data-ev]').map(b => [b.getAttribute('data-ev'), b.textContent, b.classList.contains('on')]),
            stages: q('[data-stage]').map(b => [b.getAttribute('data-stage'), b.textContent, b.disabled, b.className]),
            c2: cols[1] ? cols[1].innerHTML : '', c3: c3 ? c3.innerHTML : '' }; }""")
        s["label"] = label; snaps.append(s)
    def walk(label, K):
        click("#tab-live [data-ev=%s]" % K); snap(label + " / " + K)
        for k in ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].filter(b => !b.disabled).map(b => b.getAttribute('data-stage'))"):
            click("#tab-live [data-stage=%s]" % k); snap(label + " / " + K + " / " + k)
    ALL = ["opening", "challenge", "tribal", "exile", "mail", "swap", "merge"]
    events(); snap("before a season")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    names = ev("() => CREWVIEW.crew.season.cast.map(c => [c.name, c.tribe])"); A, B, C = names[0][0], names[1][0], names[7][0]
    events(); snap("season begun, nothing picked")
    for K in ALL: walk("fresh", K)
    # Exile
    click("#tab-live [data-ev=exile]"); click("#exwho [data-exile='%s']" % A); snap("exile, one picked")
    how(); snap("exile, Snap picked")
    pg.fill("#exclue", "A clue."); click("#exsend", 2500); events(); walk("one on Exile", "exile")
    click("#exto button:nth-child(2)"); snap("exile, rejoin to the challenge picked")
    # leave, sit out; a challenge
    ev("(n) => CREWVIEW.setLeaveOf(n, true)", B); ev("(n) => CREWVIEW.setStandOf(n, 'sit')", C)
    for K in ["challenge", "tribal", "exile"]: walk("one on Exile, one on leave, one sitting out", K)
    click("#tab-live [data-ev=challenge]"); click("#tab-live [data-stage=setup]"); click("#evready"); snap("challenge, ready")
    click("#evleft [data-left='%s']" % A); snap("challenge, the exiled one added")
    how(); click("#evbring", 2600)
    events(); walk("at the challenge", "challenge")
    click("#tab-live [data-stage=result]"); click("#evwon [data-won='0']"); snap("challenge, a winner"); click("#evgive", 500); walk("prizes given", "challenge")
    for K in ["tribal", "exile", "opening"]: walk("while at the challenge", K)
    click("#tab-live [data-ev=challenge]"); click("#tab-live [data-stage=home]"); click("#evroam", 800); events(); walk("let roam", "challenge")
    how(); click("#evback", 2600); click("#release", 2600); events(); walk("sent home", "challenge")
    # Tribal
    click("#tab-live [data-ev=tribal]"); ev("() => { const b = [...document.querySelectorAll('#tab-live .field .seg button')].find(b => b.textContent !== 'Everyone' && b.textContent !== 'Cinematic' && b.textContent !== 'Snap'); if (b) b.click(); }"); pg.wait_for_timeout(300); snap("tribal, one tribe picked")
    how(); click("#evbring", 6000)
    events(); walk("at Tribal", "tribal")
    click("#tab-live [data-stage=talk]"); click("#evtalkdone", 800); walk("the vote is open", "tribal")
    # Exile: back
    click("#tab-live [data-ev=exile]"); click("#tab-live [data-stage=back]"); snap("exile, rejoin"); click("#exback", 2600); events(); walk("back from Exile", "exile")
    for K in ALL: walk("the end", K)
    b.close()
json.dump({"snaps": snaps, "errs": errs}, open(out, "w"), indent=1); print(len(snaps), "pictures,", len(errs), "page errors", errs[:2])
