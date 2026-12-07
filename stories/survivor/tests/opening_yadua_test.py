"""The opening and real boats (2026-12-03): Begin plays the marooning; tribes go home in their own boats."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH="/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    ev("() => { CREWVIEW.crew.maroon = 'yadua'; }"); pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ok("Begin starts the season but not the opening (Tom: the intro waits for its event)", not ev("() => CREWVIEW.opening()"))
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=opening]"); pg.wait_for_timeout(400); pg.click("#evopening"); pg.wait_for_timeout(300)
    o = ev("() => CREWVIEW.opening()"); ok("The opening event starts it with the first shot", o and o['phase']=='film1', o)
    ok("one boat a tribe, everyone in a boat", o and all(bb['inBoat']==bb['n'] for bb in o['boats']) and len(o['boats'])==len(ev("() => CREWVIEW.crew.season.tribes")), o and o['boats'])
    pg.wait_for_timeout(1500); pg.screenshot(path=SH+"yad_1_sail.png")
    for i in range(90):
        o = ev("() => CREWVIEW.opening()")
        if not o or o['phase'] not in ('film1', 'film2', 'sail'): break
        pg.wait_for_timeout(200)
    ok("the boats pull in and they step out", o and o['phase'] in ('out','walk'), o and o['phase'])
    pg.wait_for_timeout(500); pg.screenshot(path=SH+"yad_2_out.png")
    for i in range(60):
        o = ev("() => CREWVIEW.opening()")
        if not o or o['phase'] == 'host': break
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(400); pg.screenshot(path=SH+"yad_3_host.png")
    for i in range(60):
        if not ev("() => CREWVIEW.opening()"): break
        pg.wait_for_timeout(200)
    ok("the opening ends by itself", not ev("() => CREWVIEW.opening()"))
    bt = ev("() => CREWVIEW.boats()"); ok("they stand as one group at the marooning", any(t['opening'] and t['phase']=='there' for t in bt['trips']), bt)
    ok("the boats wait at the beach", bt['moored'] == len(ev("() => CREWVIEW.crew.season.tribes")), bt)
    ring = ev("() => CREWVIEW.people.filter(p => p.cast).map(p => [p.x, p.y, p.away])"); host = ev("() => CREWVIEW.people.filter(p => p.host && !p.roam).map(p => [p.x, p.y])")
    ok("nobody is still in a boat", all(not r[2] for r in ring)); ok("the host is there", len(host)==1, host)
    ok("everyone on their own tile", len(set((r[0],r[1]) for r in ring)) == len(ring))
    pg.screenshot(path=SH+"yad_4_ring.png")
    # send everyone to camp: Move, all tribes, Camp, cinematic
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(400)
    pg.click("#tab-cast [data-quick='camp']"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Cinematic/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(300)
    print("trips:", ev("() => CREWVIEW.trips()"))
    bt = ev("() => CREWVIEW.boats()"); ok("a trip home has started", any(not t['opening'] for t in bt['trips']), bt)
    seen = set()
    for i in range(120):
        bt = ev("() => CREWVIEW.boats()"); ph = [t['phase'] for t in bt['trips']]; seen.update(ph)
        if 'board' in ph and 'board_shot' not in seen: seen.add('board_shot'); pg.wait_for_timeout(250); pg.screenshot(path=SH+"yad_5_board.png")
        if 'boat' in ph and 'boat_shot' not in seen: seen.add('boat_shot'); pg.wait_for_timeout(1500); pg.screenshot(path=SH+"yad_6_sea.png")
        if not bt['trips'] and bt['docks']: 
            if 'dock_shot' not in seen: seen.add('dock_shot'); pg.screenshot(path=SH+"yad_7_dock.png")
        if not bt['trips'] and not bt['docks']: break
        pg.wait_for_timeout(150)
    ok("they got back into the boats (the waiting ones)", 'board' in seen, seen)
    ok("they crossed", 'boat' in seen, seen)
    pg.wait_for_timeout(4000)
    free = ev("() => CREWVIEW.people.filter(p => p.cast).map(p => [p.hold, p.away, Math.max(Math.abs(p.x - p.home.x), Math.abs(p.y - p.home.y))])")
    ok("everyone ends at camp and is let go", all((not f[0]) and (not f[1]) and f[2] <= 10 for f in free), free)
    ok("host stand-in gone", not ev("() => CREWVIEW.people.some(p => p.host && !p.roam)"))
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
