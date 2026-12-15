"""The auction (built 2026-12-13, batch 5b; the set and the covers 2026-12-14): its event at the oval, everyone on the benches facing the
table; everyone gets 500; one lot on the table, bare or covered; tap A bids 20, hold A all in; SOLD: only the winner gets up, lifts the
cover and takes it. Minimum checks."""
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
    seats = ev("""() => { const S = CREWVIEW.G().AUCTION_SET, ps = CREWVIEW.people.filter(p => p.cast && !p.real); return ps.map(p => !!S.seats.find(q => q.x === p.x && q.y === p.y) && p.dir === 'right'); }""")
    ok("on the benches, facing the table (%d of %d)" % (sum(seats), len(seats)), seats and all(seats), seats)
    A = ev("() => CREWVIEW.auction()")
    ok("everyone gets 500 (%d players)" % len(A["who"]), A and A["paid"] and len(A["who"]) > 2 and all(v == 500 for v in A["money"].values()), A and A["money"])
    ev("() => { const S = CREWVIEW.crew.season; S.rules = S.rules || {}; S.rules.bots = 'off'; }");   # (the computer players' own bids, off while the test bids) pg.click("#tab-live [data-stage=lots]"); pg.wait_for_timeout(300)
    ev("() => { const s = document.querySelector('#aulot'); s.value = 'machete'; s.dispatchEvent(new Event('change')); }")
    ev("() => [...document.querySelectorAll('.c3det .seg button')].find(b => /Covered/.test(b.textContent)).click()"); pg.click("#auput"); pg.wait_for_timeout(200)
    rec = ev("() => { const S = CREWVIEW.G().AUCTION_SET, r = (CREWVIEW.crew.ground || []).find(q => q.lot); return r && [r.x === S.lot.x && r.y === S.lot.y, r.veil, r.lock && r.lock.who]; }")
    ok("the lot lies on the table's middle, under the cover, locked to nobody (%s)" % rec, rec and rec[0] and rec[1] == 'cover' and rec[2] == '-', rec)
    pg.click("#auopen"); pg.wait_for_timeout(200)
    w = ev("() => CREWVIEW.auction().who.filter(n => { const p = CREWVIEW.people.find(q => q.who === n); return p && !p.real; })"); a, c = w[0], w[1]
    r = [ev("([w]) => CREWVIEW.auctionBid(w, false)", [a]), ev("() => CREWVIEW.auction().lot.price"), ev("([w]) => CREWVIEW.auctionBid(w, false)", [c]), ev("() => CREWVIEW.auction().lot.price"), ev("([w]) => CREWVIEW.auctionBid(w, true)", [a]), ev("() => [CREWVIEW.auction().lot.price, CREWVIEW.auction().lot.lead]")]
    ok("tap bids 20 more each time; hold goes all in (%s)" % r, r[0] and r[1] == 20 and r[2] and r[3] == 40 and r[4] and r[5] == [500, a], r)
    ok("nobody can bid past their money", ev("([w]) => !CREWVIEW.auctionBid(w, false)", [a]))
    pg.click("#ausold"); pg.wait_for_timeout(300); A = ev("() => CREWVIEW.auction()")
    lk = ev("() => { const r = (CREWVIEW.crew.ground || []).find(q => q.lot); return r && r.lock && r.lock.who; }")
    ok("SOLD: the money comes off; the lot is the winner's alone to take (%s)" % lk, A["money"][a] == 0 and A["sold"][0]["item"] == "machete" and A["lot"]["sold"] == a and lk == a, [A["money"][a], A["lot"]])
    others = ev("([w]) => CREWVIEW.people.filter(p => p.cast && !p.real && p.who !== w).every(p => { const S = CREWVIEW.G().AUCTION_SET; return !!S.seats.find(q => q.x === p.x && q.y === p.y); })", [a])
    for i in range(40):
        if ev("() => !(CREWVIEW.crew.ground || []).some(q => q.lot)"): break
        pg.wait_for_timeout(300)
    A = ev("() => CREWVIEW.auction()")
    gift = ev("([w]) => (CREWVIEW.crew.gifts || []).some(g => g.to === w && g.item === 'machete')", [a])
    ok("the winner walks up and takes it; the rest stay in their seats; the table is clear", A["lot"] is None and gift and others, [A["lot"], gift, others])
    # Snap (2026-12-15, 12:11): nobody walks; into the pack; the next lot at once
    ev("() => [...document.querySelectorAll('#ausnap button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200)
    ev("() => { const s = document.querySelector('#aulot'); s.value = 'pot'; s.dispatchEvent(new Event('change')); }"); pg.click("#auput"); pg.wait_for_timeout(200); pg.click("#auopen"); pg.wait_for_timeout(200)
    ev("([w]) => CREWVIEW.auctionBid(w, false)", [c]); pg.click("#ausold"); pg.wait_for_timeout(300)
    sn = ev("([w]) => [CREWVIEW.auction().lot, (CREWVIEW.crew.ground || []).some(q => q.lot), (CREWVIEW.crew.gifts || []).some(g => g.to === w && g.item === 'pot'), !!document.querySelector('#auput')]", [c])
    ok("Snap: SOLD goes straight into their pack, the table clear, the next lot ready (%s)" % sn, sn[0] is None and not sn[1] and sn[2] and sn[3], sn)
    pg.screenshot(path="/home/claude/shots/auction_snap.png")
    ev("() => { const S = CREWVIEW.G().AUCTION_SET; CREWVIEW.showSpot && CREWVIEW.showSpot('world', S.c.x, S.c.y); }"); pg.wait_for_timeout(800); pg.screenshot(path="/home/claude/shots/auction_host.png")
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
  const S = G.AUCTION_SET; c.ground = (c.ground || []).filter(q => !q.lot).concat([{ map: 'world', x: S.lot.x, y: S.lot.y, item: 'pot', by: 'HOST', crew: true, lot: true, id: 'vt', veil: 'cover', lock: { who: 'ZED' } }]);
  localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); bc.postMessage({ t: 'crew', crew: c }); }""")
pg.wait_for_timeout(900)
pr = ev("() => { const e = document.querySelector('.sv-prompt'); return e ? e.textContent.replace(/\\s+/g, ' ').trim() : ''; }")
ok("the line: tap A bids 20, hold A all in (%s)" % pr, "20" in pr and "all in" in pr.lower(), pr)
L.shot("/home/claude/shots/auction_player.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600)
pg.keyboard.down("z"); pg.wait_for_timeout(600); pg.keyboard.up("z"); pg.wait_for_timeout(600)
bids = ev("() => window.__bids.map(b => b.all)")
ok("A sends a bid; holding A sends an all-in bid (%s)" % bids, bids[:1] == [False] and True in bids, bids)
# the lot under its cover, on the table: someone else's A does nothing; the winner's lifts the cover and takes it
ev("() => { const S = G.AUCTION_SET; G.ISLAND.go({ x: S.front.x, y: S.front.y }, false); G.player.dir = 'right'; }"); pg.wait_for_timeout(900)
ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); c.auction.lot.open = false; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(700)
L.shot("/home/claude/shots/auction_cover.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900)
still = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const r = c.ground.find(q => q.lot); return !!(r && r.veil); }")
ok("someone else's A at the covered lot does nothing", still and ev("() => G.S.flags.hand") != 'pot')
ev("""() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')), me = G.S.flags.me ? G.S.flags.me.name : 'YOU'; c.ground.find(q => q.lot).lock = { who: me }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"""); pg.wait_for_timeout(700)
pg.keyboard.press("z"); pg.wait_for_timeout(1500)
for i in range(6):
    if not ev("() => !!G.dlg"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(500)
got = ev("() => [G.S.flags.hand, (G.S.flags.pot || 0), !JSON.parse(localStorage.getItem('survivor-crew-v1')).ground.some(q => q.lot)]")
ok("the winner's A lifts the cover and takes it (%s)" % got, (got[0] == 'pot' or got[1] > 0) and got[2], got)
L.shot("/home/claude/shots/auction_taken.png")
ok("no page errors (player)", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
