"""The walk to Tribal brings on dusk for the whole game (Tom, 2026-12-10, 20:33 to 20:36), held for as long as Tribal runs; night falls when the
host releases them (2026-12-11, 01:17), or when the host turns the clock by hand; the 7-and-5 rhythm carries on; every change fades in."""
import subprocess, json
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
JS = r"""
const S = require('/home/claude/gamekid-lab/stories/survivor/schedule.js'), H = 3600000, out = {};
const mk = () => ({ begun: 1, begunAt: 0, clock: {} });
let se = mk(); const t = 2 * H; S.islandDusk(se, t);                      // mid-morning
out.held = [S.island(se, t + 5 * 60000).night, S.island(se, t + 3 * H).night, S.island(se, t + 3 * H).dusk > 0.1, S.islandNight(se, t, t + 3 * H)];
const r = t + 3 * H; S.islandNightfall(se, r);                              // released after three hours
out.morning = [S.island(se, r + 30000).night, S.island(se, r + 4 * H).night, S.island(se, r + 5 * H + 60000).night];
out.dawn = S.islandDawn(se, r + 5 * H + 60000) > r;
se = mk(); S.islandDusk(se, t); S.islandTurn(se, 'night', t + H); out.turn = [se.clock.hold == null, S.island(se, t + H + 2 * 60000).night];
se = mk(); const n = 9 * H; out.wasNight = S.island(se, n).night; S.islandDusk(se, n);   // in the middle of the night
out.fade = [S.island(se, n).dark, S.island(se, n + 30000).dark, S.island(se, n + 61000).dark].map(v => Math.round(v * 100) / 100);
console.log(JSON.stringify(out));
"""
r = json.loads(subprocess.run(["node", "-e", JS], capture_output=True, text=True).stdout)
ok("set in the morning: dusk (light, warm), held for three hours of Tribal, no night counted", r["held"] == [False, False, True, 0], r["held"])
ok("released: night falls at once and lasts its 5 hours", r["morning"] == [True, True, False], r["morning"])
ok("the host's Night button also ends the hold", r["turn"] == [True, True], r["turn"])
ok("then a new day begins: the rhythm carries on from there", r["dawn"])
ok("set in the middle of the night: it fades from dark to dusk over a minute, not a snap", r["wasNight"] and r["fade"][0] == 1 and 0.3 < r["fade"][1] < 0.7 and r["fade"][2] < 0.1, r["fade"])
src = open("/home/claude/gamekid-lab/stories/survivor/crew.js").read()
ok("the trip to Tribal (and no other) sets it, for the whole island", "opt && TCEV.has(opt.event) && crew.season && crew.season.begun && SCH && SCH.islandDusk" in src)   # (TCEV: Tribal and the Final Tribal, 2026-12-13)
ok("sending them home from Tribal brings the night", "g && TCEV.has(g.event) && crew.season && SCH.islandNightfall" in src)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
