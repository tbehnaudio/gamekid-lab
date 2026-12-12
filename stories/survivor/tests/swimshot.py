import sys, json; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1500)
print("camp", ev("() => G.survivorSwim.myCamp()"))
r = ev("() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()); return R ? [R.area.size, R.edge.size, R.stakes] : null; }")
print("region", r)
# a shore tile of the area nearest the player
at = ev("""() => { const S = G.survivorSwim, R = S.regionOf(S.myCamp()), w = G.map.world, P = G.player, px = w.x0 + P.tx, py = w.y0 + P.ty; let best = null;
  R.area.forEach((d, k) => { if (d !== 0) return; const x = k % 65536, y = Math.floor(k / 65536), e = Math.abs(x - px) + Math.abs(y - py); if (!best || e < best[2]) best = [x, y, e]; }); return best; }""")
print("shore water", at)
sys.stdout.flush()
json.dump({"at": at}, open("/tmp/swim_at.json", "w"))
# stand on land beside it
for dx, dy, d in [(-1,0,'right'),(1,0,'left'),(0,-1,'down'),(0,1,'up')]:
    t = ev("([x,y]) => G.islandGround(x, y)", [at[0]+dx, at[1]+dy])
    if t in ('s','e','g','p'):
        ev("([x,y,d]) => { G.ISLAND.go({x, y}, false); G.player.dir = d; }", [at[0]+dx, at[1]+dy, d]); break
pg.wait_for_timeout(800)
key = {"right":"ArrowRight","left":"ArrowLeft","up":"ArrowUp","down":"ArrowDown"}[d]
def walk(k, n):
    for i in range(n): pg.keyboard.down(k); pg.wait_for_timeout(250); pg.keyboard.up(k); pg.wait_for_timeout(120)
walk(key, 3)
print("pack on, after 3 steps:", ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty, G.islandGround(w.x0 + P.tx, w.y0 + P.ty)]; }"))
pg.screenshot(path="/home/claude/shots/swim_wade.png", clip={"x":0,"y":60,"width":390,"height":330})
# set the pack down and go on
ev("() => { const w = G.map.world, P = G.player; G.S.flags.packAt = { map: 'world', x: w.x0 + P.tx - 40, y: w.y0 + P.ty }; }")
walk(key, 8)
print("pack off, after 8 more:", ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty, G.islandGround(w.x0 + P.tx, w.y0 + P.ty), G.survivorSwim.swimming()]; }"))
pg.screenshot(path="/home/claude/shots/swim_out.png", clip={"x":0,"y":60,"width":390,"height":330})
walk(key, 30)
print("far:", ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty, G.islandGround(w.x0 + P.tx, w.y0 + P.ty)]; }"))
pg.screenshot(path="/home/claude/shots/swim_buoys.png", clip={"x":0,"y":60,"width":390,"height":330})
pg.wait_for_timeout(8000)
print("after drifting:", ev("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; }"))
print(L.errs[:4])
L.close()
