"""Rice is worth 1.5 and cooks in five minutes (Tom, 2026-12-06)."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
F = ev("() => { const F = G.SURVIVOR_FOOD || null; return F ? { rice: F.rice, fish: F.fish, cassava: F.cassava } : null; }")
print(F)
check("the game shares its food list", F is not None)
if F:
    check("cooked rice is worth 1.5, less than a cooked fish and level with cassava", F['rice']['cooked'] == 1.5 and F['rice']['cooked'] < F['fish']['cooked'] and F['rice']['cooked'] == F['cassava']['cooked'], F)
    check("it cooks in five minutes", F['rice']['cook'] == 5)
    check("raw rice is still worth nothing", F['rice']['raw'] == 0)
print("FAILS:", fails)
