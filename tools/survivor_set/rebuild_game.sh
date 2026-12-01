#!/bin/sh
# Rebuilds the GAME world of the real set from the base truth, the scale file and the hand-made layer.
# Run it after changing stories/survivor/set_scale.json or set_handmade.json, or after new research changes the base truth.
#   tools/survivor_set/rebuild_game.sh            build everything and run the checks
#   tools/survivor_set/rebuild_game.sh --check    change nothing; say whether everything is up to date and passes
set -e
cd "$(dirname "$0")"
if [ "$1" = "--check" ]; then
  python3 build_game.py --check && node ../survivor_set_chart.js --check && python3 iso_patch.py --check
  exit $?
fi
python3 trails.py                     # real trails -> set_trails.json (base truth)
python3 build_game.py                 # base truth + set_scale.json + set_handmade.json -> set_game.json, and the checks
node ../survivor_set_chart.js         # set_game.json -> set_chart.js (the top-down set, survivor.html?set=1)
python3 iso_patch.py                  # set_game.json -> iso/iso_patch.js (the isometric test, survivor_iso.html)
echo "Done. Both maps are rebuilt from the same game world."
