"""The 04:00 call (Tom, 2026-12-08, by voice). Screw pines give weaving leaves and the mat is woven from them; 12 screw pines a camp,
5 to 35 from its beach, the rest of a camp's (and its spare palms) stand as casuarinas; the way back from Move is a real back
button and the Tribes tab; no roam or camp button on a tribe's head; a cut bamboo stand shows on the host's map.
(The kick and the punch on the other screens: views_match_test.py. The mat from leaves: sleep_test.py.)"""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/call_0400/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2000)
# THE COUNT, camp by camp
r = ev("""() => { const out = {}; ['TAVUA NE CAMP', 'TAVUA SE CAMP', 'MONURIKI CAMP', 'TAVUA SOUTH CAMP', 'MONU SW CAMP'].forEach(n => { const b = G.islandBeach(n), camp = G.survivorCampOf(b.x, b.y); const far = (x, y) => Math.max(Math.abs(x - b.x), Math.abs(y - b.y)); const pines = [], palms = []; let cas = 0;
    for (let y = b.y - 400; y <= b.y + 400; y++) for (let x = b.x - 400; x <= b.x + 400; x++) { const t = G.islandGround(x, y); if (G.survivorCampOf(x, y) !== camp) continue; if (t === 'V' || t === 'Vg') pines.push(far(x, y)); else if (t === 'P' || t === 'Pg') palms.push(far(x, y)); else if (t === 'N' || t === 'Ns') cas++; }
    out[n] = { pines: [pines.length, Math.min(...pines), Math.max(...pines)], palms: [palms.length, Math.max(...palms)], casuarinas: cas }; }); return out; }""")
for k, v in r.items(): print("   ", k, v)
cnt = ev("() => { const o = {}; ['TAVUA NE CAMP', 'TAVUA SE CAMP', 'MONURIKI CAMP', 'TAVUA SOUTH CAMP', 'MONU SW CAMP'].forEach(n => { o[n] = G.islandCount(n); }); return o; }")
check("every camp: 20 screw pines within 60 of its beach, none nearer than 5 (2026-12-08; it was 12, 5 to 35)", len(r) == 5 and all(c["pines"] == 20 for c in cnt.values()) and all(v["pines"][1] >= 5 and v["pines"][2] <= 60 for v in r.values()), cnt)
check("every camp: 48 palms within 60 (it was 24 within 25)", all(c["palms"] == 48 for c in cnt.values()) and all(v["palms"][1] <= 60 for v in r.values()), cnt)
check("the rest stand as casuarinas", all(v["casuarinas"] > 0 for v in r.values()))
# A LEAF IS CUT WITH A BLADE
pine = ev("() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty; for (let q = 1; q < 60; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy, t = G.islandGround(x, y); if ((t === 'V' || t === 'Vg') && [[0,1],[-1,1],[1,1],[-1,0],[1,0],[0,2]].every(d => 'sgp'.includes(G.islandGround(x + d[0], y + d[1])))) return [x, y, t]; } return null; }")
print("   pine:", pine)
def at_pine(): ev("([x, y]) => { G.ISLAND.go({ x, y: y + 1 }, 'TEST'); G.player.dir = 'up'; }", pine); pg.wait_for_timeout(900)
def clear():
    for k in range(4):
        if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
leaves = lambda: ev("() => G.survivorGround().filter(g => g.item === 'leaf').length")
left = lambda: ev("([x, y]) => G.survivorPine(x, y).leaves", pine)
at_pine(); L.shot(o + "1_pine.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900); said = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); clear()
check("no blade: it only says what it is, and nothing falls", "screw pine" in said and leaves() == 0 and left() == 3, said)
ev("() => { G.S.flags.hand = 'machete'; }"); pg.wait_for_timeout(300)
def cut():
    pg.keyboard.press("z"); pg.wait_for_timeout(2200); s = ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''"); clear(); return s
cut(); check("with the machete a leaf falls beside it; the pine has two left", leaves() == 1 and left() == 2, [leaves(), left()])
cut(); cut(); check("three in all; the pine is bare and still stands (it does not die)", leaves() == 3 and left() == 0 and ev("([x, y]) => G.islandGround(x, y)", pine) in ("V", "Vg"), [leaves(), left()])
s = cut(); check("bare: nothing more to cut, and it says they grow back", leaves() == 3 and "grows back" in s, s)
L.shot(o + "2_leaves.png")
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); const q = c.pines[x + ',' + y]; q[1] -= 145 * 3600000; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew' }); }", pine); pg.wait_for_timeout(900)
ev("() => location.reload()"); pg.wait_for_timeout(3000)
for i in range(40):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
check("six days on (the long wait from bare), one leaf has grown back", left() == 1, left())
check("no page errors (game)", not errs, errs)
L.close() if hasattr(L, "close") else None

# THE HOST'S PAGE
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    hp = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    H = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500); H("() => CREWVIEW.fillAll()"); hp.wait_for_timeout(400)
    H("() => document.querySelector('#tabs [data-tab=cast]').click()"); hp.wait_for_timeout(300); H("() => document.querySelector('#begin').click()"); hp.wait_for_timeout(800)
    H("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1000)
    hp.click("#tools [data-tool=people]") if H("() => !!document.querySelector('#tools [data-tool=people]')") else None
    H("() => document.querySelector('#tabs [data-tab=cast]').click()"); hp.wait_for_timeout(500)
    H("() => CREWVIEW.openMove()"); hp.wait_for_timeout(500); hp.screenshot(path=o + "3_move_back.png")
    bk = H("() => { const b = document.querySelector('#moveback'); if (!b) return null; const r = b.getBoundingClientRect(), c = b.closest('.c3').getBoundingClientRect(), all = [...document.querySelectorAll('#tab-cast .movecols .c3')]; return { text: b.textContent, h: r.height, first: all.indexOf(b.closest('.c3')) === 0, left: r.left - c.left, top: r.top - c.top }; }")
    check("Move: a real back button at the top left of the first column, a finger tall (%s)" % bk, bk and bk["first"] and bk["h"] >= 28 and bk["left"] < 12 and bk["top"] < 12 and "Tribes" in bk["text"])
    H("() => document.querySelector('#tabs [data-tab=cast]').click()"); hp.wait_for_timeout(400)
    check("tapping the Tribes tab on the Move screen goes back to the list", H("() => !document.querySelector('#moveback') && !!document.querySelector('#tab-cast .tcol')"))
    H("() => CREWVIEW.openMove()"); hp.wait_for_timeout(300); H("() => document.querySelector('#moveback').click()"); hp.wait_for_timeout(300)
    check("and so does the back button", H("() => !document.querySelector('#moveback') && !!document.querySelector('#tab-cast .tcol')"))
    # a Move trip: there, and no button on the head
    H("() => { CREWVIEW.openMove(); CREWVIEW.pickLanding(CREWVIEW.landings()[0][0]); }"); hp.wait_for_timeout(300)
    H("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); hp.wait_for_timeout(200); hp.click("#gather"); hp.wait_for_timeout(2000)
    H("() => { if (document.querySelector('#moveback')) document.querySelector('#moveback').click(); }"); hp.wait_for_timeout(400)
    check("a tribe sent with Move is there, and its head has no roam or camp button", H("() => CREWVIEW.thereAny() && !document.querySelector('#tab-cast [data-roam], #tab-cast [data-home], #tab-cast .tstrip')"))
    hp.screenshot(path=o + "4_no_head_buttons.png")
    # a cut bamboo stand shows on this map
    st = H("() => { const G = document.querySelector('#game').contentWindow.G; const b = G.ISLAND_SET.bounds.find(q => q.kind === 'camp'); return G.islandStands(b.name)[0]; }")
    H("() => { CREWVIEW.closeSheet && CREWVIEW.closeSheet(); }"); H("([x, y]) => CREWVIEW.showTile(x, y, 6)", st); hp.wait_for_timeout(2500)
    def grab(): return H("() => { const c = document.querySelector('#map'), W = c.width, Hh = c.height, d = c.getContext('2d').getImageData(Math.round(W / 2 - 40), Math.round(Hh / 2 - 90), 80, 130).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2]) | 0; return h; }")
    whole = grab(); hp.screenshot(path=o + "5_stand_whole.png")
    H("([x, y]) => { CREWVIEW.crew.bamboo = CREWVIEW.crew.bamboo || {}; CREWVIEW.crew.bamboo[x + ',' + y] = [6, Date.now()]; }", st); hp.wait_for_timeout(900)
    cutp = grab(); hp.screenshot(path=o + "6_stand_cut.png")
    check("a bamboo stand cut to stumps is drawn so on the host's map (it was always whole)", whole != cutp, [st, whole, cutp])
    check("no page errors (host)", not herr, herr)
    b.close()
print("FAILS:", fails)
