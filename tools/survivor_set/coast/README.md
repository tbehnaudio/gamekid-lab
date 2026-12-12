# The coast pass (research, 2026-12-11)

Three scripts that made the before and after of the sea round each island. Nothing here changes the game.

| Script | Does | Needs |
|---|---|---|
| `sample.py` | asks the game itself (`G.islandGround`) what every third tile round each island is today | the test server (`stories/survivor/tests/srv.sh`) |
| `real.py` | reads reef flat, lagoon and deep water off the satellite pictures, on a grid of 4 m | the pictures in Tom's set archive (`survivor_set_archive/pictures`, NOT in the repo), copied to `arch/` beside the script |
| `styl.py` | the stylized coast Tom asked for: close views of eight beaches, NOW beside STYLIZED, one tile at a time | the two above it and the test server |
| `compare.py` | puts the real reef into game tiles (each island's own size), draws NOW over REAL REEF, measures every camp and beach | the two above |

They were run from a scratch folder (`/home/claude/coast`, results in `out/`); the paths inside say so. Findings: `stories/survivor/SET_RESEARCH.md`, "The coast pass".

## The coast in the game (built 2026-12-11)

| File | What |
|---|---|
| `stories/survivor/set_coast.json` | the dials: 4 tiles at the thinnest, 7 at the widest, and the rest |
| `stories/survivor/set_reef.json` | BASE TRUTH: how wide the real reef is off every shore (made once from the readings: `build_reef.py --truth <folder>`) |
| `build_reef.py` | makes `stories/survivor/set_reef.js`, the coarse map of widths the game reads. Run it after changing a dial or after `rebuild_game.sh` (the islands' places come from `set_game.json`) |
| `built.py` | draws the eight beaches from the game itself beside the mock-up |
