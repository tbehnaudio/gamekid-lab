import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ev("() => { const f = G.S.flags; f.bamboo = 5; f.coconut = 2; f.idol = 2; f.moreIdols = 1; f.advantage = 1; f.notes = ['Dig by the twisted palm.']; f.finds = [{ name: 'TREE MAIL', text: 'Come to the beach.', item: 'note' }]; }")
pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
print('room', ev("() => G.survivorPackRoom()"))
pg.screenshot(path="/home/claude/shots/pack_special_1.png", clip={"x":0,"y":30,"width":390,"height":360})
for k in range(3): pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(220)
for k in range(5): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(220)
pg.wait_for_timeout(300)
pg.screenshot(path="/home/claude/shots/pack_special_2.png", clip={"x":0,"y":30,"width":390,"height":360})
L.close()
