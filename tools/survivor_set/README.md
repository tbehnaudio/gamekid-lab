# The tools that make the Survivor set data

These make the base truth for the real set: the zones, the world in tiles, and the heights. Python 3 with
`shapely`, `numpy`, `scipy`, `scikit-image` and `Pillow`.

Run them in this folder, in this order. Each writes its result here; copy the results into `stories/survivor/`.

| Step | Command | Reads | Writes |
|---|---|---|---|
| 1 | `python3 zones.py` | `set_outlines_traced.json`, `osm.py` | `set_zones.json` (draft), `set_outlines.json` |
| 2 | `python3 finalize.py` | step 1 | `set_zones.json` (final, with boundaries), `set_world.json`, `world_preview.png` |
| 3 | `python3 heights.py` | `dem/dem_raw.json` | `set_heights.json`, `heights_<island>.png` |
| 4 | `node ../survivor_set_chart.js` (from the repo) | `stories/survivor/set_world.json` | `stories/survivor/set_chart.js` |
| 5 | `python3 iso_patch.py` | `stories/survivor/set_heights.json`, the zones | `stories/survivor/iso/iso_patch.js` (the piece the isometric test walks) |

Not runnable from the repo alone, because they need pictures the repo does not keep (see the archive):
- `trace.py` traced shorelines from satellite pictures (result: `set_outlines_traced.json`).
- `zones_view.py` draws the zones over the satellite pictures.
- `dem/decode.py` read the height grids out of pictures taken in a browser (result: `dem/dem_raw.json`).

The full archive, with every picture, is the folder `survivor_set_archive` in Tom's gamekid-lab folder on his
Mac. It is kept out of GitHub on purpose. Shapes in `osm.py` are (c) OpenStreetMap contributors.
