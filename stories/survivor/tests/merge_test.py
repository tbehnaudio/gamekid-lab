"""The Merge event (Tom, 2026-12-11, 08:54 to 08:59), on the host's page with computer players: bring them in; Drop your buffs (bare heads,
a buff on the ground for each, which the host collects); Hand out buffs (wrapped, in a colour that is the host's secret; each opens
their own; all open: one tribe); To the new camp (the host picks the camp beach and sends them home to it)."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/merge/"; os.makedirs(SH, exist_ok=True)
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
    N = ev("() => CREWVIEW.crew.season.cast.length"); T0 = ev("() => CREWVIEW.crew.season.tribes.map(t => [t.name, t.color, t.camp])")
    tool("run"); click("#tab-live [data-ev=merge]")
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.textContent.replace(/^[0-9✓ ]+/, '').trim())")
    ok("Merge has five steps: Bring them in, Drop your buffs, Hand out buffs, To the new camp, Their things (%s)" % st, len(st) == 5 and "Their things" in st[4] and "Bring them in" in st[0] and "Drop your buffs" in st[1] and "Hand out buffs" in st[2] and "To the new camp" in st[3], st)
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
    click("#tab-live [data-stage=drop]")
    styles0 = ev("() => CREWVIEW.people.filter(p => p.cast).map(p => p.style.id)")
    click("#evmerge"); pg.wait_for_timeout(600)
    D = ev("() => ({ bare: Object.keys(CREWVIEW.crew.buffs.bare).length, lying: CREWVIEW.crew.ground.filter(g => g.item === 'buff').length, spots: new Set(CREWVIEW.crew.ground.filter(g => g.item === 'buff').map(g => g.x + ',' + g.y)).size, styles: CREWVIEW.people.filter(p => p.cast).map(p => p.style.id), addons: CREWVIEW.people.filter(p => p.cast).map(p => JSON.stringify(p.style.addons)) })")
    ok("Drop your buffs: every head is bare (%d of %d)" % (D["bare"], N), D["bare"] == N and all("buff" not in a for a in D["addons"]) and D["styles"] != styles0, D["addons"][:2])
    ok("and a buff lies on the ground for each, each on its own square (%d)" % D["lying"], D["lying"] == N and D["spots"] == N, [D["lying"], D["spots"]])
    stat = pg.inner_text("#buffstat"); pg.screenshot(path=SH + "1_dropped.png")
    ok("the host is told how many lie there (%s)" % stat, str(N) in stat, stat)
    click("#buffcollect"); pg.wait_for_timeout(400)
    ok("Collect the buffs: they are gone", ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'buff').length") == 0 and "No buffs" in pg.inner_text("#buffstat"))
    click("#buffnext")
    cols = ev("() => [...document.querySelectorAll('#tab-live [data-buffcolor]')].map(b => +b.getAttribute('data-buffcolor'))")
    ok("Hand out buffs: the host picks the new colour, none of the tribes' own (%s)" % cols, len(cols) >= 3 and not (set(cols) & set(t[1] for t in T0)), cols)
    pick = cols[1]; ev("(c) => document.querySelector('#tab-live [data-buffcolor=\"' + c + '\"]').click()", pick); pg.wait_for_timeout(300); pg.screenshot(path=SH + "2_colour.png")
    click("#buffout"); pg.wait_for_timeout(500)
    B = ev("() => { const B = CREWVIEW.crew.buffs; return B && { out: B.out, color: B.color, who: B.who.length, open: Object.keys(B.open).length }; }")
    ok("handed out: every player has one to open, and nobody wears the new colour yet", B and B["out"] and B["color"] == pick and B["who"] == N and B["open"] < N and ev("() => CREWVIEW.crew.season.tribes.length") == len(T0), B)
    seen = []
    for i in range(40):
        t = pg.inner_text("#buffstat") if ev("() => !!document.querySelector('#buffstat')") else ""
        if t and t not in seen: seen.append(t)
        if ev("() => !!CREWVIEW.crew.season.merged"): break
        pg.wait_for_timeout(400)
    S = ev("() => { const S = CREWVIEW.crew.season; return { tribes: S.tribes.map(t => [t.name, t.color, t.camp]), cast: S.cast.map(c => c.tribe), merged: !!S.merged, from: S.merged && S.merged.from.length, buffs: CREWVIEW.crew.buffs, wear: CREWVIEW.people.filter(p => p.cast).map(p => JSON.stringify(p.style.addons)) }; }")
    ok("they open them one by one (%s)" % seen[:4], len(seen) >= 2, seen)
    ok("all open: one tribe, MERGED, in the colour the host picked; everyone is in it and wears it", S["merged"] and S["tribes"] == [["MERGED", pick, T0[0][2]]] and set(S["cast"]) == {0} and S["from"] == len(T0) and all(('["buff",%d]' % pick) in w for w in S["wear"]), [S["tribes"], S["wear"][:1]])
    pg.wait_for_timeout(500); pg.screenshot(path=SH + "3_merged.png")
    done = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => /done|✓/.test(b.className + b.textContent) || !!b.querySelector('.ok, .tickd, svg, .chk'))")
    click("#tab-live [data-stage=camp]")
    camps = ev("() => [...document.querySelectorAll('#mergecamp button')].map(b => b.textContent)")
    ok("To the new camp: every camp beach on the map to pick from (%s)" % camps, len(camps) == ev("() => window.SURVIVOR_SEASON.CAMPS.length") and len(camps) >= 4, camps)
    ev("() => document.querySelectorAll('#mergecamp button')[2].click()"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "4_camp.png")
    click("#mergesend"); pg.wait_for_timeout(3500)
    H = ev("() => { const S = CREWVIEW.crew.season, G = document.querySelector('#game').contentWindow.G, want = window.SURVIVOR_SEASON.CAMPS[2][0], b = G.islandBeach(want); return { camp: S.tribes[0].camp, want, far: Math.max(...CREWVIEW.people.filter(p => p.cast && p.seen).map(p => Math.max(Math.abs(p.x - b.x), Math.abs(p.y - b.y)))) }; }")
    ok("Send them to the new camp: that beach is the merged tribe's camp, and everyone is there (%s)" % H, H["camp"] == H["want"] and H["far"] < 40, H)
    # THEIR THINGS (2026-12-13, 07:10 to 07:20): what the old camps carried, ticked; Move takes the ticked ones to the merge camp
    put = ev("""() => { const c = CREWVIEW.crew, S = c.season, G = document.querySelector('#game').contentWindow.G, from = S.merged.from[1].camp, b = G.islandBeach(from), cb = G.survivorCampOf(b.x, b.y), out = [];
      for (let r = 3; r < 14 && out.length < 3; r++) for (let dx = -r; dx <= r && out.length < 3; dx++) { const x = b.x + dx, y = b.y - r; if ('sg'.includes(String(G.islandGround(x, y))) && G.survivorCampOf(x, y) === cb && !c.ground.some(g => g.x === x && g.y === y)) out.push([x, y]); }
      ['pot', 'machete', 'pillow'].forEach((it, i) => c.ground.push({ map: 'world', x: out[i][0], y: out[i][1], item: it, by: 'TESTGEAR' })); return out.length; }""")
    click("#tab-live [data-ev=merge]"); click("#tab-live [data-stage=gear]")
    chips = ev("() => [...document.querySelectorAll('#tab-live [data-gear]')].map(b => [b.getAttribute('data-gear').split('|')[1], b.classList.contains('on')])")
    ok("Their things: the old camps' carried things, each ticked to begin with (%s)" % chips, put == 3 and all(k in [c[0] for c in chips] for k in ["pot", "machete", "pillow"]) and all(c[1] for c in chips), chips)
    ev("() => document.querySelector('#tab-live [data-gear$=\"|machete\"]').click()"); pg.wait_for_timeout(300); pg.screenshot(path=SH + "5_their_things.png")
    click("#gearmove"); pg.wait_for_timeout(500)
    mv = ev("""() => { const G = document.querySelector('#game').contentWindow.G, S = CREWVIEW.crew.season, b = G.islandBeach(S.tribes[0].camp), to = G.survivorCampOf(b.x, b.y); return CREWVIEW.crew.ground.filter(g => g.by === 'TESTGEAR').map(g => [g.item, G.survivorCampOf(g.x, g.y) === to]).sort(); }""")
    ok("Move: the ticked go to the merge camp; the unticked machete stays (%s)" % mv, mv == [["machete", False], ["pillow", True], ["pot", True]], mv)
    tool("players")
    colsN = ev("() => [...document.querySelectorAll('#tab-cast .tcol .tnm')].map(e => e.textContent)")
    ok("Tribes shows the one tribe (%s)" % colsN, colsN == ["MERGED"], colsN)
    pg.screenshot(path=SH + "6_tribes.png")
    ok("the merge took a split by itself", ev("() => (CREWVIEW.crew.splits || []).map(q => [q.name, q.by])") == [["Merge, day 1", "merge"]], ev("() => (CREWVIEW.crew.splits || []).map(q => q.name)"))
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\nthe merge: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
