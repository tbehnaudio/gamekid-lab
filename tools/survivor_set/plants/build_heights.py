"""build_heights.py - the height of the ground, for the plants.

  reads   stories/survivor/set_game.json    'heights': the ground of every island at game scale, in steps of half a tile, on 6-tile squares
  writes  stories/survivor/set_heights.js   window.SURVIVOR_HEIGHT: the same, for every island but Malolo (no camp there)

  python3 build_heights.py

The game shapes its woods with it (world.js, THE RESOURCE PASS): thick in the folds and on the lower slopes, thin on ridges and steep ground.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', '..', '..', 'stories', 'survivor')
H = json.load(open(os.path.join(DIR, 'set_game.json')))['heights']
out = {'cell': H['cell'], 'islands': {k: v for k, v in H['islands'].items() if k != 'malolo'}}
js = ('/* set_heights.js - STORY (Survivor). The height of the ground on every island but Malolo, at game scale: steps of half a tile on '
      '6-tile squares, two characters a square, base 36.\n   DO NOT EDIT BY HAND: made by tools/survivor_set/plants/build_heights.py from set_game.json. */\n'
      'window.SURVIVOR_HEIGHT = ' + json.dumps(out, separators=(',', ':')) + ';\n')
open(os.path.join(DIR, 'set_heights.js'), 'w').write(js); print('set_heights.js', len(js), 'bytes')
