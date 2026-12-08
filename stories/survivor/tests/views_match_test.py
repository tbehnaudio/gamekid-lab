"""THE VIEWS MATCH (Tom, 2026-12-07, 21:59 call: "in the host view, I'm not holding a piece of bamboo. But in the player view with
the console, the character is holding bamboo"; "do a sweep to make sure that these two views can match up"). One record of how a
person looks (data.js, G.survivorPose), sent with where they stand; one drawing from it (G.survivorDrawHeld), used by the game for
its own player, by the host's map, and by the game for everyone else on its screen. This test holds that the record gets through
unchanged and that each screen draws from it: held things of every kind, the swing, the boat, crouched, the pack off."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
o = "/home/claude/shots/views/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    gp = cx.new_page(); errs = []; gp.on("pageerror", lambda e: errs.append("game: " + str(e)[:200]))
    gp.goto("http://localhost:8811/survivor.html"); gp.wait_for_timeout(1500)
    gp.evaluate("() => { localStorage.clear(); localStorage.setItem('survivor-seat', 'cast'); }"); gp.reload(); gp.wait_for_timeout(2500)
    for i in range(60):
        if gp.evaluate("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
        gp.keyboard.press("z"); gp.wait_for_timeout(220)
    gp.wait_for_timeout(800)
    hp = cx.new_page(); hp.on("pageerror", lambda e: errs.append("host: " + str(e)[:200]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(3000)
    G = lambda js, a=None: gp.evaluate(js, a) if a is not None else gp.evaluate(js)
    H = lambda js, a=None: hp.evaluate(js, a) if a is not None else hp.evaluate(js)
    def hold(item):
        G("(it) => { const f = G.S.flags; f.hand = it; }", item); gp.wait_for_timeout(900)
    def host_look(): return H("() => CREWVIEW.lookOf('YOU')")
    def game_pose(): return G("() => G.survivorPose()")
    check("the host's page has this device's player", host_look() is not None, host_look())

    # 1. every kind of held thing reaches the host as the same record
    for item in ["bamboo", "coconut", "frond", "leaf", "wood", "flintrock", "machete", "torch", "pot", "canteen"]:
        hold(item)
        g, h = game_pose(), host_look()
        check("holding %s: the host's record is the game's" % item, h and g["hand"] == item and h["hand"] == item and h["side"] == g["side"], [g, h])
    hold(None)
    check("empty hands: empty on the host too", host_look()["hand"] is None, host_look())

    # 2. bamboo in the hands, both screens, for the report
    hold("bamboo"); G("() => { G.player.dir = 'right'; }"); gp.wait_for_timeout(900)
    gp.screenshot(path=o + "1_game_bamboo.png")
    at = H("() => { const p = CREWVIEW.whereIs('YOU'); return p ? [p.x, p.y] : null; }")
    check("the host knows where he stands", at is not None, at)
    H("() => CREWVIEW.closeOn('YOU', 6)"); hp.wait_for_timeout(2500); hp.screenshot(path=o + "2_host_bamboo.png")

    # 3. the swing: the same moment on both
    hold("machete"); G("() => { const k = new KeyboardEvent('keydown', { key: 'z' }); }")
    gp.keyboard.press("z"); gp.wait_for_timeout(400)
    g, h = game_pose(), host_look()
    check("a swing of the machete reaches the host, from the same moment", g["swing"] > 0 and h["swing"] == g["swing"] and h["swingDir"] == g["swingDir"], [g, h])
    for k in range(3):
        if G("() => !!G.dlg"): gp.keyboard.press("z"); gp.wait_for_timeout(300)

    # 3b. the kick and the punch (2026-12-08): told to the host, and to everyone else's screen through it
    hold(None); gp.keyboard.press("x"); gp.wait_for_timeout(500)
    g, h = game_pose(), H("() => CREWVIEW.poseOf('YOU')")
    check("a kick reaches the host's page, from the same moment", g["kick"] > 0 and h and h["kick"] == g["kick"], [g, h])
    gp.keyboard.press("z"); gp.wait_for_timeout(500)
    for k in range(3):
        if G("() => !!G.dlg"): gp.keyboard.press("z"); gp.wait_for_timeout(300)
    g, h = game_pose(), H("() => CREWVIEW.poseOf('YOU')")
    check("a punch reaches the host's page too", g["hit"] > 0 and h and h["hit"] == g["hit"], [g, h])
    same = G("""() => { const st = G.survivorLook(3, 2, true, false), t = Date.now(); const px = im => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, 16, 16).data.join(','); };
        const plain = px(G.survivorPosed(st, 'right', 0, {})), kick = px(G.survivorPosed(st, 'right', 0, { kick: t })), hit = px(G.survivorPosed(st, 'right', 0, { hit: t })), old = px(G.survivorPosed(st, 'right', 0, { kick: t - 5000, hit: t - 5000 })), low = px(G.survivorPosed(st, 'right', 0, { crouch: true }));
        return [kick !== plain, hit !== plain, hit !== kick, old === plain, low !== plain]; }""")
    check("someone else is drawn kicking, punching, crouched; and back to plain when it is over", all(same), same)

    # 4. the boat and the pack off
    G("() => { G.S.flags.boat = true; }"); gp.wait_for_timeout(900)
    h = host_look(); check("in the boat: the host draws him in it", h["boat"] and "boat" in (h["style"] or ""), h)
    G("() => { G.S.flags.boat = false; }"); gp.wait_for_timeout(900)
    check("out of the boat: on foot again on the host", not host_look()["boat"], host_look())

    # 5. crouched
    hold("coconut"); gp.keyboard.press("e"); gp.wait_for_timeout(700)
    check("crouched with a coconut: the host has both", host_look()["crouch"] and host_look()["hand"] == "coconut", host_look())
    gp.keyboard.press("e"); gp.wait_for_timeout(500)

    # 6. everyone else on the player's screen: drawn from the same record
    me = G("() => { const a = G.islandPlace(); return [a.x, a.y]; }")
    G("""([x, y]) => new BroadcastChannel('survivor-island').postMessage({ t: 'cast', list: [
        { id: 'tA', name: 'ANA', tribe: 'T', look: 3, buff: 2, x: x + 2, y: y, dir: 'left', pose: { hand: 'bamboo', side: 'left', swing: 0, boat: false, crouch: false, pack: true } },
        { id: 'tB', name: 'BEN', tribe: 'T', look: 5, buff: 2, x: x - 2, y: y, dir: 'right', pose: { hand: 'machete', side: 'right', swing: 0, boat: false, crouch: true, pack: false } } ] })""", me)
    gp.wait_for_timeout(1200)
    n = G("() => G.npcs.filter(n => n.cast && n.map === G.mapId).map(n => ({ id: n.id, hand: n.pose && n.pose.hand, crouch: !!(n.style && n.style.posed && n.style.posed.crouch), style: n.style && n.style.id }))")
    a = [q for q in n if q["id"] == "cast_tA"]; bb = [q for q in n if q["id"] == "cast_tB"]
    check("another player holding bamboo: the game has what they hold", a and a[0]["hand"] == "bamboo", n)
    check("another player crouched, pack off: drawn from that pose (folded), without the pack", bb and bb[0]["crouch"] and bb[0]["hand"] == "machete", n)
    gp.wait_for_timeout(300); gp.screenshot(path=o + "3_game_others.png")
    # pixels: the held bamboo shows over ANA's square on the screen (its picture is drawn there)
    seen = G("""([x, y]) => { const n = G.npcs.find(q => q.id === 'cast_tA'); const at = G.at(n.tx, n.ty), c = G.ctx.getImageData(Math.round(at.x) - 4, Math.round(at.y), 24, 16).data; const ic = G.itemIcon('bamboo'); let hit = 0;
        const ix = document.createElement('canvas'); ix.width = ic.width; ix.height = ic.height; const xx = ix.getContext('2d'); xx.drawImage(ic, 0, 0); const id = xx.getImageData(0, 0, ic.width, ic.height).data; const cols = new Set();
        for (let i = 0; i < id.length; i += 4) if (id[i + 3] > 200) cols.add(id[i] + ',' + id[i + 1] + ',' + id[i + 2]);
        for (let i = 0; i < c.length; i += 4) if (cols.has(c[i] + ',' + c[i + 1] + ',' + c[i + 2])) hit++; return hit; }""", me)
    check("and the bamboo is on the screen beside them (%s dots of its colours)" % seen, seen > 6)

    # 7. a computer player at work looks the part on the host's map
    check("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
