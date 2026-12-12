"""The wrapped buff on a player's own screen (Tom, 2026-12-11, 08:56: "an event where people can open their buffs"; the colour "will stay a
secret"): the host's hand-out puts a WRAPPED BUFF in the backpack; A on it opens it: it is gone, the host's page is told, YOUR NEW BUFF.
A buff dropped on the ground says so. (The host's side, with computer players: merge_test.)"""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
ev("() => { window.HEARD = []; const ch = new BroadcastChannel('survivor-island'); ch.onmessage = e => HEARD.push(e.data); window.SAY = d => ch.postMessage(d); }")
ev("() => SAY({ t: 'give', item: 'note', name: 'WRAPPED BUFF', find: { name: 'WRAPPED BUFF', text: '', item: 'wbuff' } })"); pg.wait_for_timeout(900)
for i in range(6):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(300)
check("the host's hand-out lands in the backpack as a find", ev("() => (G.S.flags.finds || []).filter(n => n.item === 'wbuff').length") == 1, ev("() => G.S.flags.finds"))
pg.keyboard.press("Escape"); pg.wait_for_timeout(700)
seen = []; found = False
for r in range(8):   # (2026-12-12: a wrapped buff is a note, so it sits in the open space under the squares: walk the rows, left to right)
    for c in range(3):
        n = ev("() => (G.survivorPackSlot() || {}).name"); seen.append(n)
        if n == "WRAPPED BUFF": found = True; break
        if c < 2: pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(160)
    if found: break
    pg.keyboard.press("ArrowLeft"); pg.keyboard.press("ArrowLeft"); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(160)
check("it shows in the backpack as WRAPPED BUFF", found, seen)
L.shot("merge_wrapped.png") if hasattr(L, "shot") else pg.screenshot(path="/home/claude/shots/merge/6_wrapped.png")
pg.keyboard.press("z"); pg.wait_for_timeout(900)
for i in range(6):
    if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(300)
pg.wait_for_timeout(400)
H = ev("() => HEARD.filter(d => d.t === 'play' && d.what === 'buff')")
check("A opens it: it is gone from the backpack", ev("() => (G.S.flags.finds || []).filter(n => n.item === 'wbuff').length") == 0)
check("and the host's page is told who opened theirs", len(H) == 1 and H[0].get("who"), H)
check("no page errors", not errs, errs[:3])
print("\nthe wrapped buff: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close() if hasattr(L, "close") else None
