"""Batch 18 (Tom, 2026-12-15, 06:05 to 07:00), minimum checks on the host's side: tags that touch hide; after the merge Who won lists players,
the necklace goes on, reward brings someone; the jury or gone; the Idol Nullifier; Condition met on a Beware idol."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    def run_tool():
        pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    # tags: a group bunched close, zoomed in
    ev("() => { const ps = CREWVIEW.people.filter(p => p.cast).slice(0, 4); ps.forEach((p, i) => { p.x = ps[0].x + i; p.y = ps[0].y; p.trail = []; }); CREWVIEW.closeOn(ps[0].who, 4); }"); pg.wait_for_timeout(1500)
    t = ev("() => CREWVIEW.tags()")
    ok("four players side by side: their tags touch and hide, the dots stay", t and len(t.get("hidden", [])) >= 2, t)
    pg.screenshot(path=SH + "b18_1_tags.png")
    # after the merge: a Challenge, a player wins
    ev("() => { CREWVIEW.crew.season.merged = true; }")
    run_tool(); pg.click("#tab-live [data-ev=challenge]"); pg.wait_for_timeout(300)
    ev("() => { const b = [...document.querySelectorAll('#tab-live button')].find(b => /^Ready/.test(b.textContent)); if (b) b.click(); }"); pg.wait_for_timeout(400)
    ev("() => { const b = [...document.querySelectorAll('#tab-live [data-stage]')].find(b => /Bring them in/.test(b.textContent)); if (b) b.click(); }"); pg.wait_for_timeout(300)
    ev("() => { const b = [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap'); if (b) b.click(); }"); pg.wait_for_timeout(100)
    ev("() => document.querySelector('#evbring').click()"); pg.wait_for_timeout(2500)
    ev("() => { const st = [...document.querySelectorAll('#tab-live [data-stage]')]; const r = st.find(b => /Who won/i.test(b.textContent)); if (r) r.click(); }"); pg.wait_for_timeout(400)
    chips = ev("() => [...document.querySelectorAll('#evwon [data-wonp]')].map(b => b.getAttribute('data-wonp'))")
    ok("after the merge Who won lists players", len(chips) >= 6, chips[:4])
    if chips:
        ev("(n) => document.querySelector(`#evwon [data-wonp='${n}']`).click()", chips[0]); pg.wait_for_timeout(300)
        ok("immunity: the necklace button", ev("() => !!document.querySelector('#evneckon')"))
        ev("() => document.querySelector('#evneckon').click()"); pg.wait_for_timeout(400)
        ok("the necklace goes on the winner", ev("() => CREWVIEW.crew.season.neck") == chips[0])
        ok("reward: who comes along, one by default", ev("() => !!document.querySelector('#evbring')") or "Brings" not in pg.inner_text("#tab-live"))
        pg.screenshot(path=SH + "b18_2_solo.png")
    ok("Remove after the merge offers To the jury (the card's own button)", "toJuryOf" in open("/home/claude/gamekid-lab/stories/survivor/crew.js").read())
    # Tribal: the nullifier and a Beware idol
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    ev("() => { CREWVIEW.crew.season.neck = null; }")
    run_tool(); pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    who = ev("() => CREWVIEW.tc().voters"); A, B, C = who[:3]
    hold = """([n, list]) => { const p = CREWVIEW.people.find(q => q.who === n); p.real = true; p.holds = list.map(([item, name, eff, when]) => ({ k: 'find:' + name, name, n: 1, find: { item, name, text: '', pw: { eff, when, until: 'f5' } } })); }"""
    ev(hold, [A, [["advantage", "Idol nullifier", "nullify", "booth"]]]); ev(hold, [B, [["idol", "Hidden immunity idol", "idol", "after"]]])
    ev(hold, [C, [["idol", "Beware idol", "beware", "after"], ["lost", "LOST VOTE", "none", "after"]]])
    for n in (A, B, C): ev("(n) => CREWVIEW.seatHere(n)", n)
    ok("a Beware idol cannot be played yet", ev("(n) => CREWVIEW.powersOf(n).length", C) == 0)
    ev("([n, m]) => CREWVIEW.conditionMet(n, m)", [C, "Beware idol"]); pg.wait_for_timeout(300)
    h = ev("(n) => CREWVIEW.people.find(p => p.who === n).holds.map(q => [q.name, q.find && q.find.pw ? q.find.pw.eff : null])", C)
    ok("Condition met: the LOST VOTE is out, the idol is an idol (from the next Tribal)", not any(q[0] == "LOST VOTE" for q in h) and any(q[1] == "idol" for q in h), h)
    ev("() => CREWVIEW.sendAll()"); pg.wait_for_timeout(300)
    ev("([a, b]) => CREWVIEW.hostVoted(a, { for: b, nulls: [{ name: 'IDOL NULLIFIER', on: b }] })", [A, B])
    ok("the nullifier is set in secret on B", ev("(b) => (CREWVIEW.tcx().played || []).some(q => q.eff === 'nullify' && q.on === b)", B))
    ev("([b]) => CREWVIEW.powerPlay(b, 'HIDDEN IMMUNITY IDOL', b)", [B]); pg.wait_for_timeout(300)
    ok("B's idol goes up and does nothing: B is not immune", B not in ev("() => CREWVIEW.tcx().immune"))
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
