"""The build of 2026-12-13 (batch 5a), on the host's page: after the merge the voted out go by boat to Ponderosa as jurors (not booted);
Tribal's own button walks the jury in to their benches; the Final Tribal is an event of its own. Minimum checks (Tom, 18:51)."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
exec(open("/home/claude/tools/boot_test.py").read().split("with sync_playwright() as p:")[0].split('SH = ')[0])
exec("def tribal" + open("/home/claude/tools/boot_test.py").read().split("def tribal")[1].split("with sync_playwright() as p:")[0])
SH = "/home/claude/shots/batch5_"
with sync_playwright() as p:
    b, pg, ev, errs = tribal(p); ev("() => { CREWVIEW.crew.season.merged = true; }")
    who = ev("() => CREWVIEW.tc().voters"); X = who[-1]
    vote_out(ev, pg, X); pg.click("#evgo"); pg.wait_for_timeout(500)
    ok("after the merge: To the jury and Gone, both (Tom, 2026-12-15: the host picks)", ev("() => !!document.querySelector('#evjury') && !!document.querySelector('#evboot')"), pg.inner_text("#tab-live")[-200:])
    pg.click("#evjury"); pg.wait_for_timeout(600)
    st = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n); return [!!q.cast.jury, !!q.cast.gone]; }", X)
    ok("they join the jury, still in the game", st == [True, False], st)
    for i in range(120):
        at = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n), z = document.querySelector('#game').contentWindow.G.ISLAND_SET.bounds.find(b => b.name === 'MALOLO: PONDEROSA'), xs = z.line.map(v => v[0]), ys = z.line.map(v => v[1]); return [q.x, q.y, q.x >= Math.min(...xs) - 30 && q.x <= Math.max(...xs) + 30 && q.y >= Math.min(...ys) - 30 && q.y <= Math.max(...ys) + 30, !!q.hold]; }", X)
        if at[2] and not at[3]: break
        pg.wait_for_timeout(500)
    ok("a boat takes them to Ponderosa, free to roam there (%s)" % at, at[2] and not at[3], at)
    pg.screenshot(path=SH + "1_ponderosa.png")
    ok("no page errors (to Ponderosa)", not errs, errs); b.close()
    # the jury walks in at Tribal: a fresh Tribal with a juror already at Ponderosa
    src = open("/home/claude/tools/boot_test.py").read().split("def tribal")[1].split("with sync_playwright() as p:")[0]
    src = src.replace('pg.click("#evtalkdone"); pg.wait_for_timeout(500)', 'pg.wait_for_timeout(300)').replace('ev("() => CREWVIEW.openMove([0])")', 'ev("() => { const S = CREWVIEW.crew.season; S.merged = true; const c = S.cast.find(q => q.tribe === 0 && !q.cpu); const J = S.cast.filter(q => q.tribe === 0).slice(-1)[0]; J.out = true; J.jury = true; window.__J = J.name; }"); ev("() => CREWVIEW.openMove([0])")')
    exec("def tribal2" + src)
    b, pg, ev, errs = tribal2(p); J = ev("() => window.__J")
    ok("Tribal: a Bring in the jury button (%s)" % CREWVIEW_J if False else "Tribal: a Bring in the jury button", ev("() => !!document.querySelector('#evjuryin')"), ev("() => [...document.querySelectorAll('.c3det')].map(e => e.innerText).join(' | ')")[-300:])
    v0 = ev("() => CREWVIEW.tc() ? CREWVIEW.tc().voters : null")
    pg.click("#evjuryin")
    for i in range(200):
        j = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n), S = document.querySelector('#game').contentWindow.G.TRIBAL_SET; return S.jury.some(s => s.x === q.x && s.y === q.y); }", J)
        if j: break
        pg.wait_for_timeout(500)
    ok("the juror walks in and sits on the jury's bench", j)
    pg.screenshot(path=SH + "2_jury_bench.png")
    # the Final Tribal
    pg.click("#tab-live [data-ev=finaltc]"); pg.wait_for_timeout(500)
    t = pg.inner_text("#tab-live")
    ok("the Final Tribal is its own event, with its stages", all(w in t for w in ["Three rounds", "The jury votes", "Read and crown"]), t[-300:])
    ok("no page errors", not errs, errs); b.close()
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
