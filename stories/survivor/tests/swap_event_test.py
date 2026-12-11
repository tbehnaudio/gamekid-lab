"""The Swap event (Tom, 2026-12-11, 14:05 to 14:22): "They still drop it ... and then they draw a new one from a bag"; "It needs to be random."
Bring them in; Drop your buffs; Hand out buffs (wrapped, an even number of each colour, dealt at random; each opens their own; all open:
the tribes are the new ones); Send home, each to their new camp. (The wrapped buff on a player's own screen: merge_buff_test.)"""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/swap/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(350))
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
    tool("gear"); click("#demo"); pg.wait_for_timeout(2500)
    N = ev("() => CREWVIEW.crew.season.cast.length"); T0 = ev("() => CREWVIEW.crew.season.tribes.map(t => [t.name, t.color, t.camp])"); was = ev("() => CREWVIEW.crew.season.cast.map(c => c.tribe)")
    tool("run"); click("#tab-live [data-ev=swap]")
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.textContent.replace(/^[0-9✓ ]+/, '').trim())")
    ok("Swap has four steps (%s)" % st, len(st) == 4 and "Bring them in" in st[0] and "Drop your buffs" in st[1] and "Hand out buffs" in st[2] and "Send home" in st[3], st)
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
    click("#tab-live [data-stage=drop]"); click("#evmerge"); pg.wait_for_timeout(600)
    D = ev("() => ({ bare: Object.keys(CREWVIEW.crew.buffs.bare).length, lying: CREWVIEW.crew.ground.filter(g => g.item === 'buff').length })")
    ok("Drop your buffs: every head bare, a buff on the ground for each", D["bare"] == N and D["lying"] == N, D)
    click("#buffcollect"); click("#buffnext")
    ok("Hand out buffs: one button, nothing to choose (the draw is random)", ev("() => !!document.querySelector('#buffout') && !document.querySelector('#tab-live [data-buffcolor]')"))
    click("#buffout"); pg.wait_for_timeout(400)
    B = ev("() => { const B = CREWVIEW.crew.buffs, n = {}; Object.values(B.draw).forEach(t => { n[t] = (n[t] || 0) + 1; }); return { swap: B.swap, who: B.who.length, bag: n, tribes: CREWVIEW.crew.season.cast.map(c => c.tribe) }; }")
    ok("the bag: an even number of each colour, one for every player (%s)" % B["bag"], B["swap"] and B["who"] == N and len(B["bag"]) == len(T0) and max(B["bag"].values()) - min(B["bag"].values()) <= 1, B["bag"])
    ok("nobody has changed tribe yet", B["tribes"] == was)
    seen = []
    for i in range(40):
        t = pg.inner_text("#buffstat") if ev("() => !!document.querySelector('#buffstat')") else ""
        if t and t not in seen: seen.append(t)
        if ev("() => !CREWVIEW.crew.buffs"): break
        pg.wait_for_timeout(400)
    pg.wait_for_timeout(500)
    S = ev("() => { const S = CREWVIEW.crew.season; return { tribes: S.tribes.map(t => [t.name, t.color, t.camp]), cast: S.cast.map(c => c.tribe), wear: CREWVIEW.people.filter(p => p.cast).map(p => [S.tribes[p.cast.tribe].color, JSON.stringify(p.style.addons)]), homes: CREWVIEW.people.filter(p => p.cast).map(p => { const b = document.querySelector('#game').contentWindow.G.islandBeach(S.tribes[p.cast.tribe].camp); return Math.max(Math.abs(p.home.x - b.x), Math.abs(p.home.y - b.y)); }) }; }")
    sizes = [S["cast"].count(i) for i in range(len(T0))]
    ok("they open them one by one (%s)" % seen[:3], len(seen) >= 2, seen)
    ok("all open: the same tribes, even again (%s), and not as they were (%d of %d moved)" % (sizes, sum(1 for a, c in zip(was, S["cast"]) if a != c), N), S["tribes"] == T0 and max(sizes) - min(sizes) <= 1 and S["cast"] != was, sizes)
    ok("everyone wears their new tribe's colour", all(('["buff",%d]' % c) in w for c, w in S["wear"]), S["wear"][:2])
    ok("and their home is at their new tribe's camp (furthest %s tiles from its beach)" % max(S["homes"]), max(S["homes"]) < 40, max(S["homes"]))
    ok("the trail has moved on to Send home, Hand out buffs ticked", ev("() => document.querySelector('#tab-live [data-stage=buffs]').classList.contains('done') && document.querySelector('#tab-live [data-stage=home]').classList.contains('on')"), ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.className)"))
    pg.screenshot(path=SH + "1_new_tribes.png")
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200)
    click("#release"); pg.wait_for_timeout(4000)
    H = ev("() => { const S = CREWVIEW.crew.season, G = document.querySelector('#game').contentWindow.G; return Math.max(...CREWVIEW.people.filter(p => p.cast && p.seen).map(p => { const b = G.islandBeach(S.tribes[p.cast.tribe].camp); return Math.max(Math.abs(p.x - b.x), Math.abs(p.y - b.y)); })); }")
    ok("Send them home: each is at their new tribe's camp (furthest %s)" % H, H < 40, H)
    tool("players"); cols = ev("() => [...document.querySelectorAll('#tab-cast .tcol')].map(c => c.querySelectorAll('.list .item').length)")
    ok("Tribes shows the new tribes (%s)" % cols, cols == sizes, cols)
    pg.screenshot(path=SH + "2_tribes.png")
    ok("the swap took a split by itself, named for it", ev("() => (CREWVIEW.crew.splits || []).map(q => [q.name, q.by])") == [["Swap, day 1", "swap"]], ev("() => (CREWVIEW.crew.splits || []).map(q => [q.name, q.by])"))
    # ---- into more tribes, then into fewer (Tom, 2026-12-11, 16:00: "in both directions, either more tribes or less tribes")
    def swap_to(n):
        tool("run"); click("#tab-live [data-ev=swap]"); pg.wait_for_timeout(300)
        ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
        click("#tab-live [data-stage=drop]"); click("#evmerge"); pg.wait_for_timeout(500); click("#buffcollect"); click("#buffnext")
        opts = ev("() => [...document.querySelectorAll('#swaptribes button')].map(b => [b.textContent, b.classList.contains('on')])")
        ev("(n) => [...document.querySelectorAll('#swaptribes button')].find(b => b.textContent === String(n)).click()", n); pg.wait_for_timeout(250); click("#buffout")
        for i in range(40):
            if ev("() => !CREWVIEW.crew.buffs"): break
            pg.wait_for_timeout(400)
        pg.wait_for_timeout(500)
        S2 = ev("() => { const S = CREWVIEW.crew.season; return { tribes: S.tribes.map(t => [t.name, t.color, t.camp]), cast: S.cast.map(c => c.tribe), sizes: S.sizes, wear: CREWVIEW.people.filter(p => p.cast).every(p => JSON.stringify(p.style.addons).includes('[\\\"buff\\\",' + S.tribes[p.cast.tribe].color + ']')) }; }")
        ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); click("#release"); pg.wait_for_timeout(4000)
        return opts, S2
    opts, S4 = swap_to(4); n4 = [S4["cast"].count(i) for i in range(4)]
    ok("Hand out buffs asks how many tribes, starting on today's three (%s)" % opts, [o[0] for o in opts] == ["2", "3", "4", "5"] and [o[0] for o in opts if o[1]] == ["3"], opts)
    ok("into four: the three as they were and a new one, in a colour and at a camp no tribe has (%s)" % S4["tribes"][3], len(S4["tribes"]) == 4 and S4["tribes"][:3] == T0 and S4["tribes"][3][0] == "TRIBE 4" and S4["tribes"][3][1] not in [t[1] for t in T0] and S4["tribes"][3][2] not in [t[2] for t in T0], S4["tribes"])
    ok("everyone dealt evenly over the four (%s), each in their tribe's colour" % n4, sorted(n4) == [4, 4, 5, 5] and S4["wear"] and len(S4["sizes"]) == 4, [n4, S4["sizes"]])
    tool("players"); pg.screenshot(path=SH + "3_four_tribes.png")
    opts, S2b = swap_to(2); n2 = [S2b["cast"].count(i) for i in range(2)]
    ok("into two: the first two are kept, nine each (%s)" % n2, S2b["tribes"] == T0[:2] and n2 == [9, 9] and S2b["wear"], [S2b["tribes"], n2])
    tool("score"); click("#scprev"); lab = pg.inner_text("#sclabel"); tr = ev("() => [...document.querySelectorAll('#tab-score .score3 .c3')[0].querySelectorAll('.c3b span')].map(e => e.textContent)")
    ok("the scoreboard: the split at that swap still lists the four tribes that stood then (%s: %s)" % (lab, tr), lab == "Swap, day 1" and tr == ["Everyone", T0[0][0], T0[1][0], T0[2][0], "TRIBE 4"], [lab, tr])
    click("#scnext"); tr = ev("() => [...document.querySelectorAll('#tab-score .score3 .c3')[0].querySelectorAll('.c3b span')].map(e => e.textContent)")
    ok("and Now lists the two", pg.inner_text("#sclabel") == "Now" and tr == ["Everyone", T0[0][0], T0[1][0]], tr)
    pg.screenshot(path=SH + "4_score_after.png")
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe swap: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
