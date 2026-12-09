"""Grubs under the camp's live rocks (2026-12-02)."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/grub/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:260] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
camps = ev("() => G.ISLAND_SET.bounds.filter(b => b.kind === 'camp').map(b => { const l = G.survivorLiveRocks(b.name); return [b.name, l.length, l.filter(k => G.survivorGrubToday(+k.split(',')[0], +k.split(',')[1])).length]; })")
print("   camps:", camps); check("every camp has 24 live rocks, and 6 of them hide a grub today", all(c[1] == 24 and c[2] == 6 for c in camps), camps)
live = ev("() => G.survivorLiveRocks('TAVUA: NORTH-EAST CAMP').map(k => k.split(',').map(Number))")
withg = [r for r in live if ev("([x, y]) => G.survivorGrubToday(x, y)", r)]; without = [r for r in live if r not in withg]
reach = lambda r: ev("([x, y]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].some(d => 'sgp'.includes(G.islandGround(x + d[0], y + d[1])))", r)   # a rock at the water's edge may have no side to stand on: use ones that do
withg = [r for r in withg if reach(r)]; without = [r for r in without if reach(r)]
def face(rock):
    return ev("([x, y]) => { for (const d of [[0, 1, 'up'], [1, 0, 'left'], [-1, 0, 'right'], [0, -1, 'down']]) { if ('sgp'.includes(G.islandGround(x + d[0], y + d[1]))) { G.ISLAND.go({ x: x + d[0], y: y + d[1] }, 'TEST'); G.player.dir = d[2]; return d[2]; } } return null; }", rock)
said = lambda: ev("() => G.dlg ? (G.dlg.lines || []).join(' ') : ''")
def clear():
    for k in range(4):
        if ev("() => !!G.dlg"): pg.keyboard.press("z"); pg.wait_for_timeout(400)
def heave():
    for k in range(3): pg.keyboard.press("z"); pg.wait_for_timeout(750)
    pg.wait_for_timeout(1300); s = said(); clear(); return s
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
face(without[0]); pg.wait_for_timeout(900); L.shot(o + "1_rock.png"); s = heave()
check("a live rock with no grub today: damp sand", "Damp sand" in s, s)
check("and the loose stone under it shows (2026-12-09)", "loose stone" in s, s)
heave(); check("A again heaves the stone out: one stone, mine", F("stone") + (1 if ev("() => G.S.flags.hand === 'stone'") else 0) == 1, [F("stone"), ev("() => G.S.flags.hand")])
ev("() => { const f = G.S.flags; f.stone = 0; if (f.hand === 'stone') f.hand = null; }")
pg.keyboard.press("z"); pg.wait_for_timeout(700); s = said(); clear(); check("turned once and its stone gone: nothing more until tomorrow", "turned over today" in s, s)
face(withg[0]); pg.wait_for_timeout(900); s = heave(); g = ev("() => G.survivorGround().filter(q => q.item === 'grub').length")
check("a live rock with a grub: it drops out", "A grub" in s and g == 1, [s, g]); pg.wait_for_timeout(1800); L.shot(o + "2_grub.png")
gp = ev("() => { const g = G.survivorGround().find(q => q.item === 'grub'); return [g.x, g.y]; }")   # stand on open ground beside the grub, facing it (it can drop two squares off, past the rock)
face(gp); pg.wait_for_timeout(900)
pg.keyboard.press("q"); pg.wait_for_timeout(900); check("he grabs the grub (A2: it comes to his hand)", F("grub") == 1 or ev("() => G.S.flags.hand") == "grub", [F("grub"), ev("() => G.S.flags.hand")])
ev("() => { if (G.S.flags.hand === 'grub') { G.S.flags.hand = null; G.S.flags.grub = (G.S.flags.grub || 0) + 1; } }")
dead = ev("([l]) => { const set = new Set(l.map(k => k.join(','))), b = G.ISLAND_SET.bounds.find(q => q.name === 'TAVUA: NORTH-EAST CAMP'), xs = b.line.map(p => p[0]), ys = b.line.map(p => p[1]); for (let y = Math.min(...ys); y <= Math.max(...ys); y++) for (let x = Math.min(...xs); x <= Math.max(...xs); x++) { const t = G.islandGround(x, y); if ((t === 'r' || t === 'rk') && !set.has(x + ',' + y) && [[0,1],[1,0],[-1,0],[0,-1]].some(d => 'sgp'.includes(G.islandGround(x + d[0], y + d[1])))) return [x, y]; } return null; }", [live])
if dead:
    face(dead); pg.wait_for_timeout(900); pg.keyboard.press("z"); pg.wait_for_timeout(700); s = said(); clear(); check("a rock that is not live is only a rock", "Warm from the sun" in s, s)
# with a coconut: a choice, once
ev("() => { G.S.flags.coconut = 1; }"); face(without[1]); pg.wait_for_timeout(900); pg.keyboard.press("z"); pg.wait_for_timeout(700)
m = ev("() => { const u = G.listUI; return u ? (u.items || u.list || []).map(t => String(t.label || t)) : null; }"); check("holding a coconut at a live rock: bash it or turn the rock", m == ["BASH A COCONUT", "TURN IT OVER", "BACK"], m)
pg.keyboard.press("z"); pg.wait_for_timeout(900)
for k in range(5): pg.keyboard.press("z"); pg.wait_for_timeout(800)
pg.wait_for_timeout(900); check("bash chosen: six bashes open it, with no more asking", F("coconut_o") == 1 and F("coconut") == 0, [F("coconut_o"), F("coconut")])
# eating: a raw grub fills to LOW; cooked would be FULL
ev("() => { G.S.flags.belly = null; G.busy = true; G.packMenu().finally(() => { G.busy = false; }); }"); pg.wait_for_timeout(500); pg.keyboard.press("z"); pg.wait_for_timeout(600)
it = ev("() => (G.listUI.items || G.listUI.list).map(t => String(t.label || t))"); idx = next(i for i, t in enumerate(it) if t.startswith("GRUB, RAW"))
for k in range(idx): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(130)
pg.keyboard.press("z"); pg.wait_for_timeout(700); clear(); check("a raw grub fills the belly to LOW, like a raw fish", ev("() => G.survivorStep()") == 1 and F("grub") == 0, [it, ev("() => G.survivorStep()")])
check("a grub can go in the pot: 3 minutes, and cooked it is FULL", ev("() => G.SURVIVOR_FOOD.grub.cook === 3 && G.SURVIVOR_FOOD.grub.cooked === 2"))
check("no page errors", not errs, errs); print("FAILS:", fails)
