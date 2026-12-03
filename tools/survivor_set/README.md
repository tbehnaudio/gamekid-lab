# The tools that make the Survivor set data

These make the base truth for the real set: the zones, the world in tiles, and the heights. Python 3 with
`shapely`, `numpy`, `scipy`, `scikit-image` and `Pillow`.

Run them in this folder, in this order. Each writes its result here; copy the results into `stories/survivor/`.

| Step | Command | Reads | Writes |
|---|---|---|---|
| 1 | `python3 zones.py` | `set_outlines_traced.json`, `osm.py` | `set_zones.json` (draft), `set_outlines.json` |
| 2 | `python3 finalize.py` | step 1 | `set_zones.json` (final, with boundaries), `set_world.json`, `world_preview.png` |
| 3 | `python3 heights.py` | `dem/dem_raw.json` | `set_heights.json`, `heights_<island>.png` |

Steps 1 to 3 make the **base truth** (the real place, one tile to one metre). They are only run when research changes.

## The game world (run this after any change of scale, hand-made thing, or base truth)

```
tools/survivor_set/rebuild_game.sh
```

| Step | Command | Reads | Writes |
|---|---|---|---|
| 4 | `python3 trails.py` | the list inside it | `stories/survivor/set_trails.json` (real trails: base truth) |
| 4b | `python3 cover.py <folder of the satellite pictures>` | the seven Esri pictures (NOT in the repo: Tom's set archive), `set_outlines.json` | `stories/survivor/set_cover.json` (what grows where: base truth). The chart (step 6) reads it. |
| 4c | `python3 cover_study.py <folder>` | the base truth | full-size study maps and `study.json` (for the set archive, not the repo) |
| 5 | `python3 build_game.py` | the base truth in `stories/survivor/`, `set_scale.json`, `set_handmade.json` | `stories/survivor/set_game.json` (the game world), and runs the checks |
| 6 | `node ../survivor_set_chart.js` | `set_game.json`, `set_cover.json`, `set_heights.json` | `stories/survivor/set_chart.js` (top-down, `survivor.html?set=1`) |
| 7 | `python3 iso_patch.py` | `set_game.json` (through `build_game.py`) | `stories/survivor/iso/iso_patch.js` (the isometric test) |

`rebuild_game.sh --check` changes nothing and says whether all three results are up to date and the checks pass.
`python3 game_view.py <folder>` draws pictures: before and after, and each island with its zones and trails.
Every scale number is in `stories/survivor/set_scale.json`. No tool holds one.

Malolo (Ponderosa's island) was added 2026-12-03: its map shapes, picture and heights were read through the browser, see
`browser_fetch.md`.

Not runnable from the repo alone, because they need pictures the repo does not keep (see the archive):
- `trace.py` traced shorelines from satellite pictures (result: `set_outlines_traced.json`).
- `zones_view.py` draws the zones over the satellite pictures.
- `dem/decode.py` read the height grids out of pictures taken in a browser (result: `dem/dem_raw.json`).

The full archive, with every picture, is the folder `survivor_set_archive` in Tom's gamekid-lab folder on his
Mac. It is kept out of GitHub on purpose. Shapes in `osm.py` are (c) OpenStreetMap contributors.
