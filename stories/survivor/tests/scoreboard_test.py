"""The host's Score tab and its splits (Tom, 2026-12-11, 13:35 to 14:04): its own tab, to the right of Tribes; the three columns (tribes with
totals; that tribe's players in order of score, each with its place; a breakdown: a tribe's categories, a category's players, or one
player's own); splits like a stopwatch: one when a Challenge is started, one by the Split button, each kept, the season total never reset."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/score/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(350))
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
    bar = ev("() => [...document.querySelectorAll('#tools button')].map(b => b.textContent.replace(/[^A-Za-z]/g, ''))")
    ok("six tools, Score to the right of Tribes (%s)" % bar, bar == ["Tribes", "Score", "Items", "Talk", "Events", "Settings", "Mic"], bar)   # (the Mic seventh, 2026-12-14)
    wide = ev("() => { const B = [...document.querySelectorAll('#tools button')].map(b => b.getBoundingClientRect()); return [Math.round(B[0].left), Math.round(B[B.length - 1].right), innerWidth, Math.min(...B.map(r => Math.round(r.width)))]; }")
    ok("all six fit a phone's width (%s)" % wide, wide[0] >= 0 and wide[1] <= wide[2] and wide[3] >= 44, wide)
    tool("gear"); click("#demo"); pg.wait_for_timeout(2500)
    T = ev("() => CREWVIEW.crew.season.tribes.map(t => t.name)"); N = ev("() => CREWVIEW.crew.season.cast.length")
    # two players with work to their name: 10 fish in tribe 1, 4 fish in tribe 2
    A, B2 = ev("() => { const P = CREWVIEW.people.filter(p => p.cast), a = P.find(p => p.cast.tribe === 0), b = P.find(p => p.cast.tribe === 1); a.cast.doer = { fish: 10 }; b.cast.doer = { fish: 4 }; return [a.who, b.who]; }")
    FISH = ev("() => window.SURVIVOR_CATALOG.TUNE.doer.fish")
    tool("score")
    cols = ev("() => [...document.querySelectorAll('#tab-score .score3 .c3')].map(c => c.querySelector('.ch').textContent)")
    ok("three columns: Tribes, Players, then the breakdown (%s)" % cols, cols == ["Tribes", "Players", "Everyone"], cols)
    c1 = ev("() => [...document.querySelectorAll('#tab-score .score3 .c3')[0].querySelectorAll('.c3b span')].map(e => e.textContent)")
    ok("the tribes, under Everyone (%s)" % c1, c1 == ["Everyone"] + T, c1)
    rows = lambda i: ev("(i) => [...document.querySelectorAll('#tab-score .score3 .c3')[i].querySelectorAll('.c3b')].map(b => [(b.querySelector('.rk') || {}).textContent || '', b.querySelector('span').textContent, +b.querySelector('.n').textContent])", i)
    P = rows(1)
    ok("every player, in order of score, each with its place (%d; top: %s)" % (len(P), P[:2]), len(P) == N and [r[0] for r in P] == [str(i + 1) for i in range(N)] and all(P[i][2] >= P[i + 1][2] for i in range(N - 1)) and P[0][1] == A and P[0][2] >= 10 * FISH - 0.05, P[:3])
    cats = rows(2)
    ok("the breakdown: six categories (%s)" % [c[1] for c in cats], len(cats) == 6 and any("Doer" in c[1] and abs(c[2] - 14 * FISH) < 0.06 for c in cats), cats)
    pg.screenshot(path=SH + "1_everyone.png")
    click("#sct1"); P = rows(1); head = ev("() => document.querySelectorAll('#tab-score .score3 .c3')[2].querySelector('.ch').textContent")
    ok("tap a tribe: only its players, and its own breakdown (%s, %d players)" % (head, len(P)), head == T[1] and P[0][1] == B2 and 0 < len(P) < N, [head, P[:2]])
    ev("() => document.querySelector('#tab-score [data-scc=doer]').click()"); pg.wait_for_timeout(300); R = rows(2)
    ok("tap a category: that tribe's players in order within it (%s)" % R[:2], R[1][1] == B2 and abs(R[1][2] - 4 * FISH) < 0.06 and R[1][0] == "1", R[:3])
    pg.screenshot(path=SH + "2_category.png")
    click("#sctall"); ev("(w) => document.querySelector('#tab-score [data-scp=\"' + w + '\"]').click()", A); pg.wait_for_timeout(300); R = rows(2)
    heads = ev("() => [...document.querySelectorAll('#tab-score .score3 .c3')[2].querySelectorAll('.ch')].map(e => e.textContent)")
    ok("tap a player: their own four, then their tribe's fire and camp (%s)" % heads, heads == [A, T[0]] and len(R) == 6 and any("Doer" in r[1] and abs(r[2] - 10 * FISH) < 0.06 for r in R), [heads, R])
    # tap Doer on a player: the same points by job
    ev("(w) => { Object.assign(CREWVIEW.people.find(p => p.who === w).cast.doer, { wood: 10, build: 5 }); }", A); ev("() => document.querySelector('#tab-score [data-scc=doer]').click()"); pg.wait_for_timeout(300)
    D = ev("() => Object.fromEntries([...document.querySelectorAll('#tab-score [data-scd]')].map(b => [b.getAttribute('data-scd'), +b.querySelector('.n').textContent]))"); DO = ev("() => window.SURVIVOR_CATALOG.TUNE.doer")
    ok("tap Doer: by job, fish, wood on the fire, pieces built and the rest (%s)" % D, list(D) == ["fish", "wood", "build", "torch", "snail", "crab"] and abs(D["fish"] - 10 * DO["fish"]) < 0.06 and abs(D["wood"] - 10 * DO["wood"]) < 0.06 and abs(D["build"] - 5 * DO["build"]) < 0.06, D)
    ev("(w) => { const d = CREWVIEW.people.find(p => p.who === w).cast.doer; d.wood = 0; d.build = 0; }", A); ev("() => document.querySelector('#tab-score [data-scc=doer]').click()"); pg.wait_for_timeout(300)
    pg.screenshot(path=SH + "3_player.png")
    # the stopwatch: Split freezes this moment and the next count starts at once
    ok("no split yet: the view is Now", pg.inner_text("#sclabel") == "Now" and ev("() => (CREWVIEW.crew.splits || []).length") == 0)
    tot = lambda who: ev("(w) => +document.querySelector('#tab-score [data-scp=\"' + w + '\"] .n').textContent", who)
    before = tot(A); click("#scsplit"); L = ev("() => CREWVIEW.crew.splits.map(s => [s.name, s.by])")
    ok("Split: one split, named and kept (%s)" % L, L == [["Split, day 1", "hand"]], L)
    ok("the new count starts at once: %s had %s, now %s" % (A, before, tot(A)), before >= 10 * FISH - 0.05 and tot(A) < 0.5, [before, tot(A)])
    click("#scprev"); ok("step back: the split shows what was earned up to it (%s: %s)" % (pg.inner_text("#sclabel"), tot(A)), pg.inner_text("#sclabel") == "Split, day 1" and abs(tot(A) - before) < 0.2, tot(A))
    click("#scnext"); ev("() => [...document.querySelectorAll('#scmode button')].find(b => b.textContent === 'Season').click()"); pg.wait_for_timeout(300)
    ok("Season: the total never resets (%s)" % tot(A), pg.inner_text("#sclabel") == "Now" and tot(A) >= before - 0.05, tot(A))
    ev("() => [...document.querySelectorAll('#scmode button')].find(b => b.textContent === 'Stretch').click()"); pg.wait_for_timeout(300)
    # more work after the split lands in the new stretch only
    ev("(w) => { CREWVIEW.people.find(p => p.who === w).cast.doer.fish += 3; }", A); tool("score"); tool("score") if ev("() => document.body.classList.contains('shut')") else None; pg.wait_for_timeout(2300)
    ok("three more fish after the split: the running stretch shows those three (%s)" % tot(A), abs(tot(A) - 3 * FISH) < 0.3, tot(A))
    pg.screenshot(path=SH + "4_after_split.png")
    # a Challenge takes one by itself, the moment it is started
    tool("run"); click("#tab-live [data-ev=challenge]"); click("#evready"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); click("#evbring"); pg.wait_for_timeout(2500)
    L = ev("() => CREWVIEW.crew.splits.map(s => [s.name, s.by])")
    ok("Bring them in on a Challenge takes a split (%s)" % L, L == [["Split, day 1", "hand"], ["Challenge, day 1", "challenge"]], L)
    n0 = len(L); click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); click("#tab-live [data-ev=treemail]") if ev("() => !!document.querySelector('#tab-live [data-ev=treemail]')") else None
    ok("looking at another event takes none", ev("() => CREWVIEW.crew.splits.length") == n0)
    tool("score"); click("#scprev"); lab = pg.inner_text("#sclabel")
    ok("the Challenge's split shows the three fish, ranked (%s)" % lab, lab == "Challenge, day 1" and abs(tot(A) - 3 * FISH) < 0.3 and rows(1)[0][1] == A, [lab, tot(A), rows(1)[:1]])
    pg.screenshot(path=SH + "5_challenge_split.png")
    # a split taken by mistake is deleted: a cross on a kept split, OK? first; the stretches either side join
    click("#scnext"); ok("no cross on Now", ev("() => !document.querySelector('#scdel')") and pg.inner_text("#sclabel") == "Now")
    click("#scprev"); click("#scprev"); lab = pg.inner_text("#sclabel"); click("#scdel")
    ok("on a kept split (%s): a cross, and a tap turns it to OK? and deletes nothing" % lab, lab == "Split, day 1" and pg.inner_text("#scdel") == "OK?" and ev("() => CREWVIEW.crew.splits.length") == 2)
    click("#scdel"); L = ev("() => CREWVIEW.crew.splits.map(s => s.name)"); lab = pg.inner_text("#sclabel")
    ok("OK: that split is gone, the other is kept (%s), and its stretch now holds both halves (%s)" % (L, tot(A)), L == ["Challenge, day 1"] and lab == "Challenge, day 1" and abs(tot(A) - 13 * FISH) < 0.4, [L, lab, tot(A)])
    ok("the player's game never writes the splits back", "splits" in ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1')).splits ? ['splits'] : []"))
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe scoreboard: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
