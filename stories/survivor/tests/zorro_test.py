"""Zorro from Tom's own turnaround (2026-12-12): his pictures in his own shades (art_zorro.js), the sword in the backpack, his hand or on his
hip; held A2 with the sword in hand puts it on his hip, a tap of A2 with empty hands (nothing to pick up) draws it; only the host."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html?host=1", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
ev("() => { G.ISLAND.go({ x: 4480, y: 2560 }, false); }"); pg.wait_for_timeout(800)
px = ev("""() => { const out = {}; for (const st of ['host', 'host_hip']) for (const d of ['down', 'up', 'left', 'right']) { const c = G.sprite(G.STYLES[st], d, 0), x = c.getContext('2d').getImageData(0, 0, 16, 16).data; let n = 0, k = 0; for (let i = 0; i < x.length; i += 4) { if (x[i + 3]) { n++; if (x[i] === 0 && x[i + 1] === 0 && x[i + 2] === 0) k++; } } out[st + ' ' + d] = [c.width, n, k]; } return out; }""")
check("his own pictures, every way, pure black among his shades (%s)" % px, all(v[0] == 16 and v[1] > 80 and v[2] > 40 for v in px.values()), px)
hat = ev("() => { const c = G.sprite(G.STYLES.host, 'down', 0).getContext('2d').getImageData(0, 0, 16, 16).data, at = (x, y) => Array.from(c.slice((y * 16 + x) * 4, (y * 16 + x) * 4 + 3)).join(','); return [at(0, 3), at(15, 3), at(3, 2), at(12, 2), at(6, 4)]; }")
check("the brim solid black edge to edge; the hat band two greys, lit then shadow; the eyes cream (%s)" % hat, hat[0] == '0,0,0' and hat[1] == '0,0,0' and hat[2] == '51,51,51' and hat[3] == '30,30,30' and hat[4] == '255,244,224', hat)
ev("() => { G.S.flags.sword = 0; G.survivorHands.toHand('sword'); G.player.dir = 'down'; }"); pg.wait_for_timeout(300)
pg.keyboard.down("q"); pg.wait_for_timeout(450); pg.keyboard.up("q"); pg.wait_for_timeout(400)
st = ev("() => [G.S.flags.hand, G.S.flags.swordHip, G.player.style.id, G.survivorPose().hip, (G.survivorCrew().ground || []).filter(g => g.item === 'sword').length]")
check("sword in hand, A2 held: on his hip, not on the ground; his picture and his pose say so (%s)" % st, st == [None, True, 'host_hip', True, 0], st)
pg.keyboard.press("q"); pg.wait_for_timeout(500)
st = ev("() => [G.S.flags.hand, G.S.flags.swordHip, G.player.style.id]")
check("empty hands, nothing in front, A2 tapped: drawn from his hip into his hand (%s)" % st, st == ['sword', False, 'host'], st)
pg.keyboard.press("q"); pg.wait_for_timeout(500)
st = ev("() => [G.S.flags.hand, (G.survivorCrew().ground || []).filter(g => g.item === 'sword').length]")
check("with it in hand, a tap of A2 still puts it down (%s)" % st, st[0] is None and st[1] == 1, st)
check("no page errors", not errs, errs)
L.close()
print("FAILS:", fails)
