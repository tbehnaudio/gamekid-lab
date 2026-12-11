"""The journey (Tom, 2026-12-11, 03:37 to 05:48), through the host's page with computer players: who goes, by boat to the sandbank (an
islet drawn on the map); the host writes the advantage and sets out 100 sand piles (one every 4 tiles, in a roped patch); the offer:
risk your vote or keep it; the dig against the clock; a find wins the advantage, a miss is a lost vote; back to camp."""
from playwright.sync_api import sync_playwright
import os, time
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/journey/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    def events():
        pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); click("#demo"); pg.wait_for_timeout(2500)
    D = ev("() => window.SURVIVOR_CATALOG.TUNE.dig")
    ok("the catalogue: 100 piles, one every 4 tiles, a 40-tile patch, 2 minutes", D == {"piles": 100, "every": 4, "size": 40, "secs": 120}, D)
    ev("() => { window.SURVIVOR_CATALOG.TUNE.dig.secs = 40; }")   # (a shorter clock here: the rule, not the length, is on test)
    G = "document.querySelector('#game').contentWindow.G"
    I = ev("() => window.SURVIVOR_PLAYS.ISLETS.sandbank")
    ok("the sandbank is drawn: sand in the middle, wet sand at its edge, the lagoon round it", ev("([x, y, ry]) => { const G = " + G + "; return [G.islandGround(x, y), G.islandGround(x, y + ry + 2), G.islandGround(x, y + ry + 12)]; }", [I["x"], I["y"], I["ry"]]) == ["s", "w", "L"])
    events(); click("#tab-live [data-ev=journey]")
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.getAttribute('data-stage'))")
    ok("Journey is an event: Who goes, The game, Back to camp (%s)" % st, st == ["send", "game", "back"], st)
    names = ev("() => [...document.querySelectorAll('#jwho [data-jwho]')].map(b => b.getAttribute('data-jwho'))")
    A, B2 = names[0], names[7]
    click("#jwho [data-jwho='%s']" % A); click("#jwho [data-jwho='%s']" % B2)
    ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200)
    click("#jsend"); pg.wait_for_timeout(4000)
    J = ev("() => CREWVIEW.crew.jour")
    ok("To the sandbank: a journey of two (%s)" % (J and J["who"]), J and sorted(J["who"]) == sorted([A, B2]), J)
    at = ev("(ns) => ns.map(n => { const p = CREWVIEW.bots().find(q => q.who === n); return [p.x, p.y]; })", [A, B2])
    ok("they land on the sandbank (%s)" % at, all(abs(x - I["x"]) <= I["rx"] + 2 and abs(y - I["y"]) <= I["ry"] + 2 for x, y in at), at)
    click("#tab-live [data-stage=game]")
    ev("() => { const t = document.querySelector('#jtext'); t.value = 'EXTRA VOTE: play it at your next Tribal.'; t.dispatchEvent(new Event('input')); }")
    click("#jlay"); pg.wait_for_timeout(500)
    M = ev("() => { const m = CREWVIEW.crew.things.filter(t => t.jour); return { n: m.length, prize: m.filter(t => t.holds).length, text: (m.find(t => t.holds) || {}).holds, rope: CREWVIEW.crew.jour.rope }; }")
    ok("the piles: about 100, one hides the advantage the host wrote, a roped patch of 40 (%s)" % {k: M[k] for k in ("n", "prize", "rope")}, 90 <= M["n"] <= 100 and M["prize"] == 1 and "EXTRA VOTE" in M["text"]["text"] and M["rope"][2:] == [40, 40], M)
    click("#joffer"); pg.wait_for_timeout(500)
    ans = ev("() => CREWVIEW.crew.jour.answers")
    ok("the offer: each answers, risk it or keep it (%s)" % ans, set(ans.keys()) == {A, B2} and all(v in ("risk", "keep") for v in ans.values()), ans)
    if not any(v == "risk" for v in ans.values()):
        ev("(n) => { CREWVIEW.crew.jour.answers[n] = 'risk'; }", A); click("#tab-live [data-stage=game]"); ans = ev("() => CREWVIEW.crew.jour.answers")
    click("#jdig"); pg.wait_for_timeout(500)
    ok("Dig!: the clock starts", ev("() => CREWVIEW.crew.jour.phase") == "dig" and ev("() => !!CREWVIEW.crew.jour.t0"))
    pg.screenshot(path=SH + "1_host_dig.png")
    t0 = time.time()
    while time.time() - t0 < 60:
        pg.wait_for_timeout(4000)
        if ev("() => CREWVIEW.crew.jour.phase") == "over": break
    R = ev("() => ({ res: CREWVIEW.crew.jour.result, dug: CREWVIEW.crew.things.filter(t => t.jour && t.dug).length })")
    risk = [n for n, v in ans.items() if v == "risk"]
    ok("those who risked it dug piles flat (%d dug)" % R["dug"], R["dug"] > 0, R)
    ok("when the clock ran out each one who risked it found it or lost their vote (%s)" % R["res"], all(R["res"].get(n) in ("won", "lost") for n in risk), R)
    lost = [n for n in risk if R["res"].get(n) == "lost"]
    if lost: ok("a lost vote shows on the host's page", ev("(n) => !!CREWVIEW.crew.season.cast.find(c => c.name === n).lostVote", lost[0]))
    click("#tab-live [data-stage=back]"); pg.wait_for_timeout(300)
    txt = pg.inner_text("#tab-live")
    ok("Back to camp: how each came out", all(n in txt for n in [A, B2]))
    pg.screenshot(path=SH + "2_host_back.png")
    click("#jhome"); pg.wait_for_timeout(1000)
    ok("and they are sent home, the piles cleared away", ev("() => !CREWVIEW.crew.jour && !CREWVIEW.crew.things.some(t => t.jour)"))
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
