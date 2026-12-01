# Working on

A courtesy board, not a hard lock. Before you start, click **Fetch origin** (or **Pull origin**) in GitHub Desktop and read this.
Add a line when you begin, delete it when your branch is merged.

| Who | Branch | Files / area | Started |
|-----|--------|--------------|---------|
| (example) Tom | tom/audio-tweaks | src/audio.js | 2026-11-28 |
| Tom | tom/survivor-demo | all of Survivor: the schedule, the cleaned island, the phone view (three branches in one, for the demo) | 2026-12-01 |
| Tom | tom/survivor-set-world | Survivor: the real set blocked out (`survivor.html?set=1`, `set_chart.js`, small changes in `world.js` and `story_hooks.js`). Built on top of tom/survivor-demo | 2026-12-01 |
| Tom | tom/survivor-iso-test | Survivor: a true isometric test piece, its own page (`survivor_iso.html`) and folder (`stories/survivor/iso/`). No engine files. Built on top of tom/survivor-set-world | 2026-12-01 |
| Tom | tom/survivor-scale | Survivor: the game scale. A scale file, a hand-made layer and a build tool (`set_scale.json`, `set_handmade.json`, `set_game.json`, `tools/survivor_set/`); the real set (`set_chart.js`) and the isometric piece rebuilt from them. No engine files. Built on top of tom/survivor-iso-test | 2026-12-01 |
| Tom | tom/survivor-main-set | Survivor: the real set becomes the world the game opens on (`?set=0` for the old test island); the host view on it; a boat you ride (`world.js`, `data.js`, `crew.js`, `story_hooks.js`, `story_screens.js`, `survivor.html`, `survivor_crew.html`, `tools/survivor_set_chart.js`). No engine files. Built on top of tom/survivor-scale | 2026-12-01 |
| Tom | tom/survivor-host-loop | Survivor: the host demo loop. A Season tab on the host page (rules, cast and tribes, schedule, BEGIN), the cast at its camps, joining as a player and the host's two modes and live controls (`season.js`, `cast.js` and `events.js` new; `schedule.js` comment; `crew.js`, `data.js`, `world.js`, `survivor.html`, `survivor_crew.html`). No engine files. Built on top of tom/survivor-main-set | 2026-12-01 |

Rules of thumb:
- Two people in the same file is fine if you touch different parts. Say so in the Area column.
- If you need a file someone has listed, message them first.
- Keep your branch short-lived. Merge back within a day or two when you can.
