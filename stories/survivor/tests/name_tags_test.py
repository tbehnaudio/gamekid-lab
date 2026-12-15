"""Name tags (Tom, 2026-12-04: "their name tags were gone and they just had a dot on their body"). Close up, every player in
view has a name tag over them and no dot on their body; far out, a dot each and no names. With and without a torch."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/tags_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    t = ev("() => CREWVIEW.tags()"); ok("a new game, the whole sea in view: a dot a player, no names", t["farOut"] and t["dots"] >= 17 and len(t["names"]) <= 1, t)
    # close up on one tribe at camp: tap a player in Tribes, the map flies to them
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if "Tribes" not in ev("() => document.querySelector('#ptitle').textContent"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    ev("() => { const r = [...document.querySelectorAll('#tab-cast .tcol button')].find(b => /PLAYER 4/.test(b.textContent)); r.click(); }"); pg.wait_for_timeout(2800)
    t = ev("() => CREWVIEW.tags()"); tribe = ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0).map(p => p.who)")
    ok("close up at camp: every player of that tribe has a name tag (%d names)" % len(t["names"]), not t["farOut"] and all(n in t["names"] for n in tribe), [t, tribe])
    ok("close up: nobody has the far-out dot on their body", t["dots"] == 0, t["dots"]); pg.screenshot(path=SH+"1_camp.png")
    ok("the Labels chip is for place names: it is not what shows a player's name", ev("() => { const c = [...document.querySelectorAll('#rooms button, .chip')].find(b => /Labels/.test(b.textContent)); if (!c) return false; c.click(); return true; }")); pg.wait_for_timeout(600)
    t2 = ev("() => CREWVIEW.tags()"); ok("with Labels switched off the name tags are still there", all(n in t2["names"] or n in t2.get("hidden", []) for n in tribe), t2)
    # at Tribal, torches lit and seated: names too
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(9000)
    t = ev("() => CREWVIEW.tags()"); ok("at Tribal, torches and all: all six names (%s)" % t["names"], not t["farOut"] and all(n in t["names"] for n in tribe) and t["dots"] == 0, t); pg.screenshot(path=SH+"2_tribal.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
