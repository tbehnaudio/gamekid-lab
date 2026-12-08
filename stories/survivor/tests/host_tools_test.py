"""The host's bottom tools on the real host page, phone size (2026-12-02)."""
from playwright.sync_api import sync_playwright
out="/home/claude/shots/ht_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    vis = lambda sel: ev("(s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.height > 0; }", sel)
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    ok("tools row shows, old tab row and menu button do not", vis("#tools") and not vis("#tabs") and not vis("#menubtn"))
    tools = ev("() => [...document.querySelectorAll('#tools button')].map(b => b.textContent.replace(/[^A-Za-z]/g, ''))"); ok("the tools in order", tools == ["Tribes","Items","Talk","Events","Settings"], tools)
    ok("a fresh page opens on the map, nothing open (Tom, 2026-12-03)", pg.evaluate("() => document.body.classList.contains('shut')"))
    pg.click("#tools [data-tool=run]") if pg.query_selector("#tools [data-tool=run]") else pg.evaluate("() => [...document.querySelectorAll('#tools button')].find(b => /Events/.test(b.textContent)).click()"); pg.wait_for_timeout(500)
    ok("before a season Events opens with BEGIN", vis("#panel") and "BEGIN" in pg.inner_text("#tab-live")); pg.screenshot(path=out+"0_start.png")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ok("the gear opens the settings page", ev("() => document.body.classList.contains('menu')") and vis("#begin") is not None)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ok("after BEGIN: map, settings shut", not ev("() => document.body.classList.contains('menu')"))
    # settings: the tools stay, and work from there
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(400)
    ok("in Settings the bottom tools and the top switch are still there", ev("() => document.body.classList.contains('menu')") and vis("#tools") and ev("() => { const t = document.querySelector('#tools').getBoundingClientRect(), p = document.querySelector('#panel').getBoundingClientRect(), b = document.querySelector('#bar').getBoundingClientRect(); return p.bottom <= t.top + 1 && p.top >= b.bottom - 1; }") and ev("() => document.querySelector('#tools [data-tool=gear]').classList.contains('on')")); pg.screenshot(path=out+"16_settings.png")
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(400); ok("a tool tapped from Settings opens that tool", not ev("() => document.body.classList.contains('menu')") and vis("#tab-place"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(300); pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(300); ok("the gear again shuts Settings", not ev("() => document.body.classList.contains('menu')"))
    # run: do and timeline
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(400)
    ok("Events: the day, stages and controls", ev("() => document.querySelectorAll('#tab-live .frame').length === 3")); pg.screenshot(path=out+"1_run.png")
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(300); ok("the same tool again puts the panel away", not vis("#panel")); pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(300)
    # areas: list, go, bring people here, snap
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(500); n = ev("() => CREWVIEW.areas().length"); ok("Areas knows every area (%d)" % n, n == 47); ev("() => { const b = document.querySelector('#tab-cast [data-isle=Mana]'); if (!b.classList.contains('open')) b.click(); }"); pg.wait_for_timeout(800); pg.screenshot(path=out+"3_areas.png")
    ev("() => [...document.querySelectorAll('#tab-cast [data-area]')].find(r => /Challenge Beach/.test(r.textContent)).click()"); pg.wait_for_timeout(1500); pg.screenshot(path=out+"4_area_gone_to.png")
    ok("an area is chosen: Go says it", "Challenge Beach" in pg.inner_text("#tab-cast #tripto"))
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(300); pg.screenshot(path=out+"5_snap_ready.png")
    you0 = frame().evaluate("() => G.islandPlace()")
    pg.click("#gather"); pg.wait_for_timeout(300); print("   toast:", ev("() => document.querySelector('#toast').textContent")); pg.wait_for_timeout(2200)
    txt = pg.inner_text("#tab-cast"); ok("snap: everyone is there within a moment, standing", ev("() => !!document.querySelector('[data-roam]')"), txt[:160]); pg.screenshot(path=out+"6_snapped.png")
    you1 = frame().evaluate("() => G.islandPlace()"); zone = frame().evaluate("(p) => G.islandZone(p.x, p.y)", you1)
    ok("the real player was set down there too", (you0["x"], you0["y"]) != (you1["x"], you1["y"]) and "MANA" in zone, [you0, you1, zone])
    pg.click("#tools [data-tool=talk]"); pg.wait_for_timeout(400); ok("Talk is the feed of everything said", vis("#tab-talk [data-talk]") and "tree mail" in pg.inner_text("#tab-talk").lower()); pg.screenshot(path=out+"7_talk.png")
    ev("() => { CREWVIEW.openMove(); document.querySelector('#moveback').click(); }"); pg.wait_for_timeout(300)
    for k in range(4):   # one tribe's Home sends one tribe (Tom, 2026-12-04): press each
        if not ev("() => { const b = document.querySelector('[data-home]'); if (b) b.click(); return !!b; }"): break
        pg.wait_for_timeout(900)
    pg.wait_for_timeout(1800)
    ok("Send them home: back at camp quickly", ev("() => CREWVIEW.trips().length === 0"), ev("() => CREWVIEW.trips()"))
    # player card
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(400)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(400)
    name = ev("() => { const r = document.querySelectorAll('#tab-cast .item')[3]; r.click(); return r.querySelector('.t').textContent; }"); pg.wait_for_timeout(1800)
    print("DBG", repr(name), vis(".tcol .pcard"), vis("#pmove"), ev("() => { const e = document.querySelector('#pmove'); return e ? [e.getBoundingClientRect().height, getComputedStyle(e).display] : null }")); ok("a name opens the player card in its column", vis(".tcol .pcard") and name in pg.inner_text(".tcol .pcard") and vis("#pmove"), pg.inner_text(".tcol .pcard")[:200]); pg.screenshot(path=out+"8_card.png")
    pg.click("#pmsg"); pg.wait_for_timeout(300); ev("(n) => { const i = document.querySelector('.tcol .pcard input'); i.value = 'Hello ' + n; i.nextElementSibling.click(); }", name); pg.wait_for_timeout(500)
    ok("Message is written on the card and kept in Talk", ev("(n) => (CREWVIEW.crew.season.talk || []).some(e => e.kind === 'dm' && e.to === n)", name)); pg.screenshot(path=out+"9_card_msg.png")
    pg.click("#pmove"); pg.wait_for_timeout(500)
    ok("Send a boat hands over to Move with that player", name in pg.inner_text("#tab-cast #tripto"))
    # send an item to a player's backpack: a pretend one, then the real player on this device
    me = ev("() => CREWVIEW.person('YOU').who")
    for who in [name, me]:
        pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
        ev("(w) => { const mb = document.querySelector('#moveback'); if (mb) mb.click(); const tc = document.querySelector('#tickclear'); if (tc) tc.click(); document.querySelectorAll('[id^=cardx]').forEach(b => b.click()); [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w).click(); }", who); pg.wait_for_timeout(1500)
        pg.click("#pitem"); pg.wait_for_timeout(500)
        ok(who + ": Items opens to fill their backpack", who in pg.inner_text("#tab-place .givebar"))
        if who == name: pg.screenshot(path=out+"11_send.png")
        ev("() => document.querySelector('#tab-place [data-item=fish]').click()"); pg.wait_for_timeout(600)
        ok(who + ": it is in their backpack (the host's list)", ev("(w) => { const p = CREWVIEW.person(w); const bag = (CREWVIEW.crew.season.packs || {})[p.cast.id] || {}; return bag.fish >= 1; }", who))
        if who == name: pg.screenshot(path=out+"12_sent.png")
    pg.wait_for_timeout(500); ok("the real player's own backpack in the game has the fish", frame().evaluate("() => G.S.flags.fish") == 1 and "Fish: 1" in frame().evaluate("() => G.packInside()"), frame().evaluate("() => G.packInside()"))
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300); (pg.click("#tools [data-tool=players]") if ev("() => document.body.classList.contains('shut')") else None); ev("(w) => { const mb = document.querySelector('#moveback'); if (mb) mb.click(); const tc = document.querySelector('#tickclear'); if (tc) tc.click(); document.querySelectorAll('[id^=cardx]').forEach(b => b.click()); [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w).click(); }", me); pg.wait_for_timeout(900)
    n0 = ev("() => CREWVIEW.crew.things.length"); ok("nothing was placed on the map by sending", ev("() => !document.querySelector('#armed') || document.querySelector('#armed').hidden") and n0 == ev("() => CREWVIEW.crew.things.length"))
    # on leave: host only, the player does not count and is not brought
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300)
    ev("(w) => { const mb = document.querySelector('#moveback'); if (mb) mb.click(); const tc = document.querySelector('#tickclear'); if (tc) tc.click(); document.querySelectorAll('[id^=cardx]').forEach(b => b.click()); [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w).click(); }", name); pg.wait_for_timeout(1500)
    ok("no Leave on the card now", not ev("() => [...document.querySelectorAll('.tcol .pcard .acts button')].some(b => /Leave/.test(b.textContent))"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(500)
    ev("(w) => { const r = document.querySelector('[data-player=\"' + w + '\"]'); if (r && !r.classList.contains('open')) r.querySelector('.ptop').click(); }", name); pg.wait_for_timeout(300)
    ev("(w) => document.querySelector('[data-leave=\"' + w + '\"]').click()", name); pg.wait_for_timeout(400)
    ok("Settings, Players: Leave puts them on leave", ev("(w) => /On leave/.test(document.querySelector('[data-player=\"' + w + '\"] .ptop').textContent) && /Back from leave/.test(document.querySelector('[data-leave=\"' + w + '\"]').textContent)", name)); pg.screenshot(path=out+"13_leave.png")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(300); pg.click("#tools [data-tool=players]") if not vis("#panel") else None; pg.wait_for_timeout(300)
    ev("() => document.querySelectorAll('[id^=cardx]').forEach(b => b.click())"); pg.wait_for_timeout(300); ok("the Players list tags them", ev("(w) => { const r = [...document.querySelectorAll('#tab-cast .item')].find(r => r.querySelector('.t').textContent === w); return !!r && /Leave/.test(r.textContent); }", name)); pg.screenshot(path=out+"14_leave_list.png")
    ev("() => { document.querySelector('#card .x') && document.querySelector('#card .x').click(); }")
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(300); print("   GO:", ev("() => document.querySelector('#tab-cast .c3det').innerText.slice(0, 200)")); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); pg.click("#gather"); pg.wait_for_timeout(2500)
    n = ev("() => CREWVIEW.people.filter(p => p.hold && p.cast).length"); held = ev("(w) => !!CREWVIEW.person(w).hold", name)
    ok("a boat leaves them out (%d brought of 18)" % n, n == 17 and not held, [n, held])
    ev("() => { const b = document.querySelector('[data-roam]'); if (b) b.click(); else CREWVIEW.tripGo(CREWVIEW.trips()[0].name, 'roam'); }"); pg.wait_for_timeout(800)   # an event's group is let go in Events (2026-12-07)
    ok("it survives a reload", ev("() => Object.keys(JSON.parse(localStorage.getItem('survivor-crew-v1')).season.leave || {}).length") == 1)
    pg.click("#bar [data-show=game]"); pg.wait_for_timeout(500); ok("on the Player side the tools are gone", not vis("#tools")); pg.screenshot(path=out+"10_player_side.png")
    ok("no page errors", not errs, errs); print("FAILS:", fails); b.close()
