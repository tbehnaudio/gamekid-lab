"""The game day (Tom, 2026-12-08, the slinky: everything runs on game days, stretched over any number of real days). A season has one number,
the real hours a game day lasts. With 96 (a game day is four real days) hunger, thirst, the fire and what grows back all run four times slower
by the clock on the wall, and the points come out the same for a game day."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
def settle(n=60):
    for i in range(n):
        if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): return True
        pg.keyboard.press("z"); pg.wait_for_timeout(220)
def start(hours):
    ev("(h) => { localStorage.clear(); if (h) localStorage.setItem('survivor-crew-v1', JSON.stringify({ things: [], season: { clock: { gameDay: h }, begunAt: Date.now() - 3 * 3600000 } })); }", hours)
    pg.reload(); pg.wait_for_timeout(2500); settle(); pg.wait_for_timeout(300)
belly = "(h) => { const f = G.S.flags, t0 = Date.now(); f.belly = { v: 1, t: t0, fed: 0 }; const b = G.survivorBelly(t0 + h * 3600000); return [Math.round(b.v * 1e6) / 1e6, Math.round(b.fed * 1e6) / 1e6]; }"
thirst = "(h) => { const f = G.S.flags, t0 = Date.now(); f.thirst = { v: 1, t: t0, fed: 0 }; const b = G.survivorThirst(t0 + h * 3600000); return [Math.round(b.v * 1e6) / 1e6, Math.round(b.fed * 1e6) / 1e6]; }"
tables = "() => ({ k: G.SURVIVOR_GAMEDAY.k, belly: G.SURVIVOR_BELLY.hours, thirst: G.SURVIVOR_THIRST.hours, tpts: G.SURVIVOR_THIRST.pts, fire: G.SURVIVOR_FIRE.hours, stick: G.SURVIVOR_FIRE.stick, fpts: G.SURVIVOR_FIRE.pts, cook: G.SURVIVOR_FIRE.cook, day: G.SURVIVOR_DAY_MS, gaps: G.SURVIVOR_FROND.gaps, today: G.survivorToday(), palm: G.SURVIVOR_PALM.regrow })"
# ---- a game day is a real day (nothing set): as it always was
start(0); t1 = ev(tables); b1 = ev(belly, 2); w1 = ev(thirst, 1.5)
check("nothing set: a game day is a real day, and every table is the catalogue's", t1["k"] == 1 and t1["belly"] == 12 and t1["thirst"] == 6 and t1["fire"] == 8 and t1["stick"] == 1 and t1["fpts"] == [0, 1, 2, 3] and t1["day"] == 86400000, t1)
check("a rock's today is the calendar day", "-" in t1["today"], t1["today"])
# ---- a game day is four real days
start(96); t4 = ev(tables); b4 = ev(belly, 8); w4 = ev(thirst, 6)
check("96 hours set: everything stretches by four", t4["k"] == 4 and t4["belly"] == 48 and t4["thirst"] == 24 and t4["fire"] == 32 and t4["stick"] == 4 and t4["day"] == 4 * 86400000 and t4["palm"] == 4 * t1["palm"], t4)
check("points are paid by the game hour (a fire at high: 3 a game hour, 0.75 a real hour)", t4["fpts"] == [0, 0.25, 0.5, 0.75] and t4["tpts"] == [p / 4 for p in t1["tpts"]], [t4["fpts"], t4["tpts"]])
check("cooking does not stretch, and the curve's waits are the same in days", t4["cook"] == t1["cook"] and t4["gaps"] == t1["gaps"], [t4["cook"], t4["gaps"]])
check("the belly after 8 real hours is the belly after 2 in a real-day season: as full, and the same points", b4 == b1, [b1, b4])
check("thirst after 6 real hours is thirst after 1.5: as full, and the same points", abs(w4[0] - w1[0]) < 1e-5 and abs(w4[1] - w1[1]) < 1e-5, [w1, w4])
check("a rock's today is the game day's number", t4["today"] == "g0", t4["today"])
check("no page errors", not errs, errs[:2])
print("FAILS:", fails)
