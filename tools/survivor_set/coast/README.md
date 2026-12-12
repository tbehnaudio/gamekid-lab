# The coast pass (research, 2026-12-11)

Three scripts that made the before and after of the sea round each island. Nothing here changes the game.

| Script | Does | Needs |
|---|---|---|
| `sample.py` | asks the game itself (`G.islandGround`) what every third tile round each island is today | the test server (`stories/survivor/tests/srv.sh`) |
| `real.py` | reads reef flat, lagoon and deep water off the satellite pictures, on a grid of 4 m | the pictures in Tom's set archive (`survivor_set_archive/pictures`, NOT in the repo), copied to `arch/` beside the script |
| `styl.py` | the stylized coast Tom asked for: close views of eight beaches, NOW beside STYLIZED, one tile at a time | the two above it and the test server |
| `compare.py` | puts the real reef into game tiles (each island's own size), draws NOW over REAL REEF, measures every camp and beach | the two above |

They were run from a scratch folder (`/home/claude/coast`, results in `out/`); the paths inside say so. Findings: `stories/survivor/SET_RESEARCH.md`, "The coast pass".
