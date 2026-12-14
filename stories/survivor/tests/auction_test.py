"""The auction (built 2026-12-13, batch 5b): its event at the oval; everyone gets 500; a lot on the table, bare or under a platter; tap A bids
20, hold A all in; SOLD puts it in the winner's backpack and opens the platter for everyone. Minimum checks (Tom, 18:51)."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
from lab import Lab
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); ev = pg.evaluate
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=auction]"); pg.wait_for_timeout(400)
    t = ev("() => [...document.querySelectorAll('.c3det')].map(e => e.innerText).join(' | ')")
    ok("the Auction gathers at the oval", "The oval" in t, t[-200:])
    ev("() => [...document.querySelectorAll('.c3det .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#evbring")
    for i in range(80):
        if ev("() => !!document.querySelector('#tab-live [data-stage=money]') && !document.querySelector('#tab-live [data-stage=money]').disabled"): break
        pg.wait_for_timeout(500)
    pg.click("#tab-live [data-stage=money]"); pg.wait_for_timeout(300); pg.click("#aumoneybtn"); pg.wait_for_timeout(300)
    A = ev("() => CREWVIEW.auction()")
    ok("everyone gets 500 (%d players)" % len(A["who"]), A and A["paid"] and len(A["who"]) > 2 and all(v == 500 for v in A["money"].values()), A and A["money"])
    ev("() => { CREWVIEW.crew.season.botsMode = 'off'; }"); pg.click("#tab-live [data-stage=lots]"); pg.wait_for_timeout(300)
    ev("() => { const s = document.querySelector('#aulot'); s.value = 'machete'; s.dispatchEvent(new Event('change')); }")
    ev("() => [...document.querySelectorAll('.c3det .seg button')].find(b => /platter/.test(b.textContent)).click()"); pg.click("#auput"); pg.wait_for_timeout(200); pg.click("#auopen"); pg.wait_for_timeout(200)
    w = A["who"]; a, c = w[0], w[1]
    r = [ev("([w]) => CREWVIEW.auctionBid(w, false)", [a]), ev("() => CREWVIEW.auction().lot.price"), ev("([w]) => CREWVIEW.auctionBid(w, false)", [c]), ev("() => CREWVIEW.auction().lot.price"), ev("([w]) => CREWVIEW.auctionBid(w, true)", [a]), ev("() => [CREWVIEW.auction().lot.price, CREWVIEW.auction().lot.lead]")]
    ok("tap bids 20 more each time; hold goes all in (%s)" % r, r[0] and r[1] == 20 and r[2] and r[3] == 40 and r[4] and r[5] == [500, a], r)
    ok("nobody can bid past their money", ev("([w]) => !CREWVIEW.auctionBid(w, false)", [a]))
    pg.click("#ausold"); pg.wait_for_timeout(300); A = ev("() => CREWVIEW.auction()")
    gift = ev("([w]) => (CREWVIEW.crew.gifts || []).some(g => g.to === w && g.item === 'machete') || !!(CREWVIEW.people.find(p => p.who === w).cast.bot)", [a])
    ok("SOLD: the money comes off, the lot leaves the table, it goes to the winner", A["money"][a] == 0 and A["lot"] is None and A["sold"][0]["item"] == "machete" and gift, [A["money"][a], A["sold"]])
    ok("no page errors (host)", not errs, errs); b.close()
# a player's game: the lot shows, A bids
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ev("""() => { window.__bids = []; const bc = new BroadcastChannel('survivor-island'); bc.onmessage = e => { if (e.data && e.data.t === 'bid') window.__bids.push(e.data); };
  const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'), me = G.S.flags.me ? G.S.flags.me.name : 'YOU';
  c.auction = { paid: true, money: { [me]: 500, ZED: 500 }, who: [me, 'ZED'], lot: { item: 'pot', platter: false, price: 60, lead: 'ZED', open: true }, sold: [] };
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); bc.postMessage({ t: 'crew', crew: c }); }""")
pg.wait_for_timeout(900)
pr = ev("() => { const e = document.querySelector('.sv-prompt'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")
ok("the line: tap A bids 20, hold A all in (%s)" % pr, "20" in pr and "all in" in pr.lower(), pr)
L.shot("/home/claude/shots/auction_player.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600)
pg.keyboard.down("z"); pg.wait_for_timeout(600); pg.keyboard.up("z"); pg.wait_for_timeout(600)
bids = ev("() => window.__bids.map(b => b.all)")
ok("A sends a bid; holding A sends an all-in bid (%s)" % bids, bids[:1] == [False] and True in bids, bids)
ok("no page errors (player)", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
