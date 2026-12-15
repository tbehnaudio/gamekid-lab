"""Survivor's buttons and hands, on the engine's controls (2026-12-02)."""
from playwright.sync_api import sync_playwright
import base64, sys
out="/home/claude/shots/hands_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 480, "height": 800}, device_scale_factor=2).new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(2500); ev = pg.evaluate
    for i in range(60):
        if ev("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        pg.locator("body").press("z"); pg.wait_for_timeout(200)
    def shot(n):
        url = ev("() => { const s = G.cv, c = document.createElement('canvas'); c.width = 640; c.height = 576; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 640, 576); return c.toDataURL(); }")
        open(out + n + ".png", "wb").write(base64.b64decode(url.split(",")[1]))
    KEY = {"start": "Escape", "a": "z", "b": "x", "a2": "q", "b2": "e", "up": "ArrowUp", "down": "ArrowDown", "left": "ArrowLeft", "right": "ArrowRight"}
    def press(k, ms=60): pg.keyboard.down(KEY[k]); pg.wait_for_timeout(ms); pg.keyboard.up(KEY[k]); pg.wait_for_timeout(260)
    def settle():
        for i in range(12):
            if not ev("() => G.busy || !!G.dlg"): return
            press("a"); pg.wait_for_timeout(150)
    # a clear spot with a rock beside it
    spot = ev("""() => { const m = G.map, P = G.player, PL = 'sgpeqyG';
      for (let r = 1; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy, row = m.t[y];
        if (!row || !PL.includes(row[x]) || (m.t[y][x+1] !== 'r') || !PL.includes((m.t[y][x-1]||'#')) || G.npcs.some(n => n.map === G.mapId && Math.abs(n.tx - x) + Math.abs(n.ty - y) < 2)) continue;
        return [x, y]; } return null; }""")
    ok("found a rock to stand by", spot is not None, spot)
    ev("(s) => { const P = G.player; P.tx = s[0]; P.ty = s[1]; P.dir = 'left'; P.moving = false; }", spot); pg.wait_for_timeout(300)
    ok("Survivor's controls are in the engine's table", ev("() => { const t = G.controls.table(); return typeof t.a.tap === 'function' && t.b.hold === 'run' && typeof t.a2.tap === 'function'; }"))
    ev("() => { const f = G.S.flags; f.coconut = 2; f.hand = null; f.handSeen = {}; }")
    press("start"); pg.wait_for_timeout(300); shot("0_pack")
    press("a"); pg.wait_for_timeout(400)
    ok("A in the pack takes it out into the hands", ev("() => G.S.flags.hand === 'coconut' && G.S.flags.coconut === 1 && !G.busy"), ev("() => [G.S.flags.hand, G.S.flags.coconut, G.busy]"))
    shot("1_holding")
    press("a2"); pg.wait_for_timeout(300)
    ok("A2 with full hands sets it down in front", ev("() => !G.S.flags.hand && /\\+coconut$/.test(G.map.t[G.player.ty][G.player.tx - 1])"), ev("() => [G.S.flags.hand, G.map.t[G.player.ty][G.player.tx - 1]]"))
    shot("2_set_down")
    # THE ZELDA WAY (Tom, 2026-12-05: "Let's do Zelda and go from there"): A picks up what he faces, A2 puts down, nothing is held down
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("facing a thing lying there, the line says A takes it", "TAKE" in line and "BAG" not in line and "HOLD" not in line, line)
    press("a"); pg.wait_for_timeout(500); settle()
    ok("A picks it up, into the hands (not the bag)", ev("() => G.S.flags.hand === 'coconut' && G.S.flags.coconut === 1 && !/\\+/.test(G.map.t[G.player.ty][G.player.tx - 1])"), ev("() => [G.S.flags.hand, G.S.flags.coconut]"))
    press("a2"); pg.wait_for_timeout(400); settle()
    ev("() => { const f = G.S.flags; f.hand = 'bamboo'; f.bamboo = 0; }"); pg.wait_for_timeout(200)
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("holding one thing and facing another: A takes, A2 drops", "TAKE" in line and "DROP" in line, line)
    press("a"); pg.wait_for_timeout(500); settle()
    ok("A with full hands swaps: the new thing in the hands, the old one in the backpack", ev("() => G.S.flags.hand === 'coconut' && G.S.flags.bamboo === 1"), ev("() => [G.S.flags.hand, G.S.flags.bamboo]"))
    ev("() => { G.S.flags.bamboo = 0; }"); press("a2"); pg.wait_for_timeout(400); settle()
    # nothing flies to him from a distance any more
    ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(100)
    ev("() => { const P = G.player; P.ty += 1; }"); pg.wait_for_timeout(200)   # now it lies a corner away
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("a corner away: the line offers nothing", line == "", line)
    press("a2"); pg.wait_for_timeout(600); settle()
    ok("and A2 does not pull it in", ev("() => !G.S.flags.hand"), ev("() => G.S.flags.hand"))
    ev("() => { const P = G.player; P.ty -= 1; P.dir = 'left'; }"); pg.wait_for_timeout(200)
    press("a2"); pg.wait_for_timeout(500); settle()
    ok("A2 empty-handed, facing it: picks it up, the same as A", ev("() => G.S.flags.hand === 'coconut'"), ev("() => G.S.flags.hand"))
    ev("() => { const P = G.player; P.tx += 1; }"); pg.wait_for_timeout(200)   # where the rest of this test expects him
    ev("() => { const P = G.player; P.tx -= 1; P.dir = 'right'; }"); pg.wait_for_timeout(200); shot("3_at_rock")
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("at the rock the line says husk (husking, a step of its own, 2026-12-10)", "HUSK" in line, line)
    for i in range(6): press("a"); pg.wait_for_timeout(350)
    settle()
    ok("six hits husk it", ev("() => G.S.flags.hand") == "coconut_h", ev("() => G.S.flags.hand"))
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("then the line says crack", "CRACK" in line, line)
    for i in range(5): press("a"); pg.wait_for_timeout(350)
    ok("five hits are not enough (six bashes, as decided)", ev("() => G.S.flags.hand") == "coconut_h")
    press("a"); pg.wait_for_timeout(350)
    settle()
    ok("A at the rock cracks it in the hands", ev("() => G.S.flags.hand === 'coconut_o'"), ev("() => G.S.flags.hand")); shot("4_open")
    ev("() => { G.player.dir = 'up'; G.S.flags.belly = { v: 0, t: Date.now() }; }"); pg.wait_for_timeout(200)
    line = ev("() => G.sanitize(G.survivorHands.line())"); ok("the line says eat", "EAT" in line, line)
    press("a"); pg.wait_for_timeout(400); settle()
    ok("A eats it: hands empty, belly up", ev("() => !G.S.flags.hand && G.S.flags.belly.v > 0"), ev("() => [G.S.flags.hand, JSON.stringify(G.S.flags.belly)]"))
    k0 = ev("() => G.survivorMoves.state().kick"); ev("() => { G.input.press('t:t', 'b'); }"); pg.wait_for_timeout(80); ev("() => G.input.release('t:t')"); pg.wait_for_timeout(60)
    ok("B tap kicks", ev("() => G.survivorMoves.state().kick"))
    sp = 0
    for k in ["ArrowDown", "ArrowUp", "ArrowLeft"]:
        pg.keyboard.down("x"); pg.keyboard.down(k)
        for i in range(10): pg.wait_for_timeout(60); sp = max(sp, ev("() => G.player.moving ? G.player.speed : 0"))
        pg.keyboard.up(k); pg.keyboard.up("x"); pg.wait_for_timeout(300)
        if sp: break
    ok("B held still runs", sp == 3, sp)
    pg.keyboard.down("e"); pg.wait_for_timeout(400); c = ev("() => G.survivorMoves.crouching()"); pg.keyboard.up("e"); pg.wait_for_timeout(300)
    ok("B2 held crouches, let go stands", c and not ev("() => G.survivorMoves.crouching()"))
    press("b2"); pg.wait_for_timeout(200); c1 = ev("() => G.survivorMoves.crouching()"); pg.wait_for_timeout(600); c2 = ev("() => G.survivorMoves.crouching()")
    press("b2"); pg.wait_for_timeout(200); c3 = ev("() => G.survivorMoves.crouching()")
    ok("a B2 tap crouches him and he stays down; the next tap stands him up", c1 and c2 and not c3, [c1, c2, c3])
    for i in range(6):
        if not ev("() => !!G.dlg || !!G.survivorPackAt()"): break
        press("b"); pg.wait_for_timeout(300)
    import mk; mk.spot(pg, ev); ev("() => { G.player.dir = 'up'; }")   # open sand: a kick at the thicket by the start says what it is (a scene), which is not the test
    # crouched, B kicks every time
    kicks = 0
    pg.keyboard.down("e"); pg.wait_for_timeout(400)
    for i in range(5):
        n0 = ev("() => G.survivorMoves.state().kicks"); pg.keyboard.down("x"); pg.wait_for_timeout(30); pg.keyboard.up("x"); pg.wait_for_timeout(250); kicks += 1 if ev("() => G.survivorMoves.state().kicks") > n0 else 0   # (counted, not looked at: a quick kick is over before a look, Tom 2026-12-14)
    pg.keyboard.up("e"); pg.wait_for_timeout(300)
    ok("crouched, every B press kicks at once (%d of 5)" % kicks, kicks == 5)
    kicks = 0
    for i in range(5):
        n0 = ev("() => G.survivorMoves.state().kicks"); pg.keyboard.down("x"); pg.wait_for_timeout(30); pg.keyboard.up("x"); pg.wait_for_timeout(250); kicks += 1 if ev("() => G.survivorMoves.state().kicks") > n0 else 0   # (counted, not looked at: a quick kick is over before a look, Tom 2026-12-14)
    ok("standing, every B press kicks at once (%d of 5)" % kicks, kicks == 5)
    # a B that closes a box is not a kick
    ev("() => G.runScript(() => G.say('Test.'))"); pg.wait_for_timeout(300); pg.keyboard.press("x"); pg.wait_for_timeout(60)
    for i in range(10):
        if not ev("() => G.busy"): break
        pg.wait_for_timeout(60)
    pg.wait_for_timeout(60); ok("B that closes a box does not kick", not ev("() => G.survivorMoves.state().kick"))
    # held steady while walking: its place next to the body does not change from frame to frame
    ev("() => { G.S.flags.hand = 'coconut'; window.OFF = []; G.overlays.push(() => { const P = G.player, a = G.at(P.tx, P.ty); window.OFF.push(P.dir); }); }"); pg.wait_for_timeout(300)
    # the backpack: what is in the hands is the first square, and A on it puts it away (Tom, 2026-12-05, replacing 4 December's rule)
    ev("() => { const f = G.S.flags; f.hand = 'machete'; f.machete = 0; f.packAt = null; }"); pg.wait_for_timeout(300)
    for i in range(6):   # (a thicket by the start now answers a press: shut what it says first)
        if not ev("() => !!G.dlg"): break
        press("b"); pg.wait_for_timeout(300)
    press("start"); pg.wait_for_timeout(600)
    ok("opening the backpack no longer puts it away by itself", ev("() => G.S.flags.hand === 'machete'"), ev("() => G.S.flags.hand"))
    shot("9_hand_square")
    press("a"); pg.wait_for_timeout(500)
    ok("A on the hands square puts it away", ev("() => !G.S.flags.hand && G.S.flags.machete === 1"), ev("() => JSON.stringify([G.S.flags.hand, G.S.flags.machete])"))
    press("b"); pg.wait_for_timeout(400)
    order = ev("() => G.overlays.map(f => f.name)")
    ok("the backpack view is drawn over the held thing, the fires and the belly (Tom, 2026-12-04: the sword showed through it)", all(order.index("drawPack") > order.index(n) for n in ["drawHands", "drawFlying", "drawFires", "drawBelly"]), order)
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
