"""The isometric test page at phone size: load, read the numbers, stand in a few places, walk, take pictures."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
import os; o = os.environ.get("SHOTS", "/home/claude/shots/iso/")
L = Lab("survivor_iso.html", phone=True); pg = L.pg
print("errors at load:", [e for e in L.errs if 'TUNNEL' not in e])
print("stats:", L.ev("() => ISO.stats()"))
print("start:", L.ev("() => [ISO.hero.x, ISO.hero.y, ISO.level(Math.floor(ISO.hero.x), Math.floor(ISO.hero.y)), ISO.place(), ISO.drawn()]"))
L.shot(o + "p0_start.png")
def canvas(name): pg.locator("#iso").screenshot(path=o + name)
canvas("c0_start.png")
if len(sys.argv) > 1: L.close(); sys.exit()
# find places by what they are, then stand there and look
find = """([want, minLev, near]) => { let best = null; for (let r = 0; r < 220 && !best; r += 2) for (let a = 0; a < 64; a++) { const i = Math.round(near[0] + Math.cos(a / 64 * 6.283) * r), j = Math.round(near[1] + Math.sin(a / 64 * 6.283) * r); if (ISO.kind(i, j) === want && ISO.level(i, j) >= minLev && !ISO.thing(i, j)) { best = [i, j, ISO.level(i, j)]; break; } } return best; }"""
st = L.ev("() => [Math.floor(ISO.hero.x), Math.floor(ISO.hero.y)]")
spots = {"beach": st, "camp_woods": L.ev(find, ["c", 3, st])[:2], "forest": L.ev(find, ["f", 12, st])[:2], "hill": L.ev("() => { let b = null; for (let j = 4; j < ISO.n - 4; j++) for (let i = 4; i < ISO.n - 4; i++) if (!ISO.thing(i, j) && (!b || ISO.level(i, j) > b[2])) b = [i, j, ISO.level(i, j)]; return b; }")[:2], "grass": L.ev(find, ["g", 6, st])[:2], "pier": L.ev(find, ["p", 2, [st[0] + 40, st[1] + 40]])[:2]}
print(spots)
for name, (i, j) in spots.items():
    L.ev("([i, j]) => { ISO.put(i, j); ISO.step(0.016, 1); }", [i, j]); pg.wait_for_timeout(400)
    canvas("c_" + name + ".png"); print(name, L.ev("() => [ISO.place(), ISO.level(Math.floor(ISO.hero.x), Math.floor(ISO.hero.y)) / 2, ISO.drawn(), ISO.hero.covered]"))
# walk: from the beach up into the trees with the keyboard, and count how far he gets
L.ev("([i, j]) => ISO.put(i, j)", st); pg.wait_for_timeout(200)
a = L.ev("() => [ISO.hero.x, ISO.hero.y]")
pg.keyboard.down("ArrowUp"); pg.wait_for_timeout(4000); pg.keyboard.up("ArrowUp"); pg.wait_for_timeout(200)
b = L.ev("() => [ISO.hero.x, ISO.hero.y, ISO.level(Math.floor(ISO.hero.x), Math.floor(ISO.hero.y)) / 2, ISO.place(), ISO.hero.covered]"); print("walked up the screen for 4 s:", a, "->", b); canvas("c_walk_up.png")
# touch: drag a thumb on the pad
box = pg.locator("#pad").bounding_box(); cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
c0 = L.ev("() => [ISO.hero.x, ISO.hero.y]")
pg.touchscreen.tap(cx, cy)
cdp = pg.context.new_cdp_session(pg)
cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": cx, "y": cy}]}); pg.wait_for_timeout(60)
cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": cx + 40, "y": cy + 30}]}); pg.wait_for_timeout(1500)
L.shot(o + "p1_touch.png")
cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(200)
print("thumb drag right and down for 1.5 s:", c0, "->", L.ev("() => [ISO.hero.x, ISO.hero.y, ISO.place()]"))
# hiding: stand right behind a tree (one tile up the screen from it)
hid = L.ev("""() => { const H = ISO.hero; for (let r = 2; r < 80; r++) for (let a = 0; a < 48; a++) { const i = Math.round(H.x + Math.cos(a / 48 * 6.283) * r), j = Math.round(H.y + Math.sin(a / 48 * 6.283) * r); if (['vutu', 'niu'].includes(ISO.thing(i, j)) && !ISO.thing(i - 1, j - 1) && 'cf'.includes(ISO.kind(i - 1, j - 1))) { ISO.put(i - 1, j - 1); ISO.step(0.016, 1); return [i, j, ISO.thing(i, j), H.covered]; } } return null; }""")
pg.wait_for_timeout(300); print("behind a tree:", hid, L.ev("() => ISO.hero.covered")); canvas("c_behind_tree.png")
# speed: how long a frame takes
print("ms a frame:", L.ev("() => { const t = performance.now(); for (let q = 0; q < 60; q++) ISO.step(0.016, 1); return ((performance.now() - t) / 60).toFixed(2); }"))
print("errors:", [e for e in L.errs if 'TUNNEL' not in e]); L.close()
