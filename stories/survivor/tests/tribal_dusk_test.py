"""The walk to Tribal brings on dusk for the whole game (Tom, 2026-12-10, 20:33 to 20:36): the shared island clock is set to the evening fade,
night follows as the fade ends, the 7-and-5 rhythm carries on, and the change fades in from how dark it was (never a snap)."""
import subprocess, json
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
JS = r"""
const S = require('/home/claude/gamekid-lab/stories/survivor/schedule.js'), H = 3600000, out = {};
const mk = () => ({ begun: 1, begunAt: 0, clock: {} });
let se = mk(); const t = 2 * H; S.islandDusk(se, t);                      // mid-morning
out.morning = [S.island(se, t).night, S.island(se, t + 29 * 60000).night, S.island(se, t + 31 * 60000).night, S.island(se, t + 31 * 60000 + 5 * H).night];
out.dawn = S.islandDawn(se, t + 31 * 60000 + 5 * H + 60000) > t;
se = mk(); const n = 9 * H; out.wasNight = S.island(se, n).night; S.islandDusk(se, n);   // in the middle of the night
out.fade = [S.island(se, n).dark, S.island(se, n + 30000).dark, S.island(se, n + 61000).dark].map(v => Math.round(v * 100) / 100);
console.log(JSON.stringify(out));
"""
r = json.loads(subprocess.run(["node", "-e", JS], capture_output=True, text=True).stdout)
ok("set in the morning: still light (the evening fade), night falls 30 minutes on and lasts 5 hours", r["morning"] == [False, False, True, False], r["morning"])
ok("then a new day begins: the rhythm carries on from there", r["dawn"])
ok("set in the middle of the night: it fades from dark to dusk over a minute, not a snap", r["wasNight"] and r["fade"][0] == 1 and 0.3 < r["fade"][1] < 0.7 and r["fade"][2] < 0.1, r["fade"])
src = open("/home/claude/gamekid-lab/stories/survivor/crew.js").read()
ok("the trip to Tribal (and no other) sets it, for the whole island", "opt && opt.event === 'tribal' && crew.season && crew.season.begun && SCH && SCH.islandDusk" in src)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
