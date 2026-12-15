"""The demo walk-through (2026-12-15): the host's path, pressed as the host would. Settings, Begin, the opening, a challenge, Tribal
(bring them in, torches, talk, vote, read, snuff), home. Each stage: open it, press its main button, record what was pressed and what
the panel says; a screenshot each step; page errors. Not a pass/fail test: a log to read (/home/claude/shots/walk/)."""
from playwright.sync_api import sync_playwright
import os, json
SH = "/home/claude/shots/evwalk/"; os.makedirs(SH, exist_ok=True)
log = []
def note(s): print(s, flush=True); log.append(s)
SKIP = ("Pick", "Send", "Rejoin", "End the auction", "Add a prize", "Back", "Turn ", "Clear", "End ", "Take it off", "Remove", "Let them roam", "No:", "Stop", "Host picks")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; n = [0]
    def shot(tag): n[0] += 1; pg.screenshot(path=SH + "%02d_%s.png" % (n[0], tag))
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(600)
        if t == "run" and not ev("() => !!document.querySelector('#tab-live') && !!document.querySelector('#tab-live').offsetParent"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(700); shot("settings")
    ev("() => CREWVIEW.fillAll()"); pg.wait_for_timeout(500)
    if not ev("() => { const b = document.querySelector('#demo'); return !!(b && b.offsetParent); }"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(700)
    ev("() => document.querySelector('#demo').scrollIntoView()"); pg.click("#demo"); pg.wait_for_timeout(2500)
    note("BEGIN: %s players, %s tribes, begun %s" % (ev("() => CREWVIEW.crew.season.cast.length"), ev("() => CREWVIEW.crew.season.tribes.length"), ev("() => CREWVIEW.crew.season.begun")))
    shot("begun")
    def panel(): return ev("() => { const c = document.querySelector('#tab-live .c3det'); return c ? c.innerText.replace(/\\s+/g, ' ').slice(0, 220) : ''; }")
    def buttons(): return ev("() => [...document.querySelectorAll('#tab-live .c3det button.btn, #tab-live .foot button.btn, #tab-live .c3det .chips button')].filter(b => !b.disabled && b.offsetParent).map(b => [b.id || '', b.textContent.trim().slice(0, 40), b.className])")
    def stages(): return ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.getAttribute('data-stage'), b.textContent.trim().replace(/\\s+/g, ' ')])")
    def press(bid, text):
        if bid: ev("(i) => document.getElementById(i).click()", bid)
        else: ev("(t) => [...document.querySelectorAll('#tab-live button')].find(b => b.textContent.trim().startsWith(t)).click()", text)
    def run_event(evid, waits=None, picks=None):
        tool("run")
        if not ev("(e) => { const b = document.querySelector('#tab-live [data-ev=' + e + ']'); if (b) b.click(); return !!b; }", evid):
            note("\n== %s: not in the Events list. Events shown: %s" % (evid.upper(), ev("() => [...document.querySelectorAll('#tab-live [data-ev]')].map(b => b.getAttribute('data-ev'))"))); shot(evid + "_missing"); return
        pg.wait_for_timeout(500)
        ev("() => { const s = [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)); if (s) s.click(); }")
        note("\n== %s: stages %s" % (evid.upper(), [s[1] for s in stages()]))
        for sid, sname in stages():
            ev("(s) => document.querySelector('#tab-live [data-stage=' + s + ']').click()", sid); pg.wait_for_timeout(400)
            ev("() => { const s = [...document.querySelectorAll('#tab-live .seg button')].find(b => /^Snap$/.test(b.textContent.trim())); if (s && !s.classList.contains('on')) s.click(); }"); pg.wait_for_timeout(200)
            for r in range(30):   # the read: tap the vote marked Tap, one by one
                t = ev("() => { const tag = [...document.querySelectorAll('#tab-live .tag')].find(q => q.textContent.trim() === 'Tap') || [...document.querySelectorAll('#tab-live .tag')].find(q => q.textContent.trim() === 'THE BOOT' && !document.querySelector('#evsnuff')); const row = tag && tag.closest('button'); if (row) { row.click(); return true; } return false; }")
                if not t: break
                pg.wait_for_timeout(700)
                if r == 0: note("  [%s] reading the votes, one tap each" % sname)
            ev("""(s) => { const pick = sel => { const b = document.querySelector(sel); if (b && !b.classList.contains('on')) b.click(); };
                if (s === 'send') { pick('#exwho [data-exile]'); const c = document.querySelector('#exclue'); if (c && !c.value) { c.value = 'Under the big rock'; c.dispatchEvent(new Event('input', { bubbles: true })); }
                  [...document.querySelectorAll('#jwho button')].filter(b => !b.classList.contains('on')).slice(0, 2).forEach(b => b.click()); }
                if (s === 'do') { const t = document.querySelector('#tab-live textarea, #tab-live input[type=text]'); if (t && !t.value) { t.value = 'Hello from the host'; t.dispatchEvent(new Event('input', { bubbles: true })); } } }""", sid); pg.wait_for_timeout(300)
            for step in range(6):
                bs = [q for q in buttons() if not any(q[1].startswith(k) for k in SKIP) and 'quiet' not in q[2]]
                if picks and sid in picks:
                    want = picks[sid]; ch = [q for q in buttons() if want(q)]
                    if ch: bs = ch[:1] + bs
                if not bs:
                    row = ev("() => { const r = document.querySelector('#tab-live [data-won]:not(.on)'); if (r && !document.querySelector('#tab-live [data-won].on')) { const t = r.textContent.trim().slice(0, 30); r.click(); return t; } return null; }") if sid == "result" else None
                    if row: note("  [%s] tap '%s'" % (sname, row)); pg.wait_for_timeout(1200); continue
                    if sid in ("vote", "read") and step < 5:
                        for w in range(30):
                            pg.wait_for_timeout(1000)
                            if [q for q in buttons() if not any(q[1].startswith(k) for k in SKIP) and 'quiet' not in q[2]]: break
                        continue
                    note("  [%s] no button. panel: %s" % (sname, panel())); break
                bid, text, cls = bs[0]; note("  [%s] press '%s'" % (sname, text)); press(bid, text)
                pg.wait_for_timeout((waits or {}).get(sid, 1500))
                for w in range(90):   # wait for the step to finish (boats, the walk in), up to 40 s
                    st = dict(stages()); done = '✓' in st.get(sid, '')
                    if done or sid not in ("in", "light"): break
                    pg.wait_for_timeout(1000)
                shot(evid + "_" + sid)
                if sid == "home": note("  [%s] the event is closed" % sname); break
                if done: note("  [%s] done" % sname); break
            else: note("  [%s] still open after 6 presses. panel: %s" % (sname, panel()))
    run_event("mail")
    run_event("exile", waits={"send": 6000})
    run_event("journey", waits={"send": 6000, "game": 4000})
    run_event("auction", waits={"in": 5000, "money": 1500, "lots": 3000})
    run_event("swap", waits={"in": 5000, "buffs": 2000})
    run_event("merge", waits={"in": 5000, "buffs": 2000, "camp": 5000})
    run_event("finaltc", waits={"in": 5000})
    run_event("games")
    note("\nDUMP torches on the ground: %s" % ev("() => { const S = CREWVIEW.G().TRIBAL_SETS[0]; return (CREWVIEW.crew.ground || []).filter(g => /^torch/.test(g.item)).map(g => [g.item, g.by, S ? S.near(g.x, g.y, S.R + 36) : null]).slice(0, 25); }"))
    note("DUMP which set: %s" % ev("() => { const SS = CREWVIEW.G().TRIBAL_SETS || [], g = CREWVIEW.crew.ground.filter(q => /^torch/.test(q.item)), P = CREWVIEW.people.filter(p => p.cast); return { sets: SS.length, torchesNear: SS.map(S => g.filter(q => S.near(q.x, q.y, S.R + 36)).length), peopleNear: SS.map(S => P.filter(p => S.near(p.x, p.y, S.R + 36)).length), torchAt: g.slice(0, 2).map(q => [q.x, q.y]), personAt: P.slice(0, 2).map(p => [p.x, p.y]) }; }"))
    note("DUMP torch count %s, people torch %s" % (ev("() => CREWVIEW.torchCount()"), ev("() => CREWVIEW.people.filter(p => p.cast).map(p => String(p.torch)).join(',')")))
    note("DUMP trips %s" % ev("() => JSON.stringify(CREWVIEW.tripsNow())"))
    note("\npage errors: %s" % errs)
    open(SH + "log.txt", "w").write("\n".join(log))
    b.close()
