"""build_reef.py - the map of reef widths the game reads.

  reads   stories/survivor/set_reef.json   BASE TRUTH: how wide the real reef is off every stretch of shore, and where a lagoon lies inside it
          stories/survivor/set_coast.json  the coast dials (every number)
          stories/survivor/set_game.json   where each island sits in the game, and its size
  writes  stories/survivor/set_reef.js     window.SURVIVOR_REEF: for each island a coarse grid, one letter a cell:
                                           0 to 9 = how wide the band is there (0 the thinnest, 9 the widest); a to j = the same, with a lagoon inside

  python3 build_reef.py            build set_reef.js from the base truth
  python3 build_reef.py --truth F  first remake the base truth from the readings in folder F (real_<island>.npz, made by real.py from the
                                   satellite pictures in Tom's set archive; the pictures are not in the repo)
"""
import json, os, sys, numpy as np
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', '..', '..', 'stories', 'survivor')
KX, KY, LON0, LAT0 = 106100, 110600, 177.02, -17.578; bxy = lambda p: ((p[0] - LON0) * KX, (LAT0 - p[1]) * KY)
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'; CELL = 16; STEP = 20          # the base truth: one letter is CELL metres of sea; a width is counted in STEPs of metres
load = lambda n: json.load(open(os.path.join(DIR, n)))

def truth(folder):
    from PIL import Image, ImageDraw
    OUT = load('set_outlines.json'); res = {}
    for k in ['mana', 'tavua', 'monuriki', 'monu', 'yanuya', 'yadua', 'malolo']:
        f = os.path.join(folder, 'real_%s.npz' % k)
        if os.path.exists(f): z = np.load(f); cls = z['cls']; x0, y0 = float(z['box'][0]), float(z['box'][1]); res_m = 4
        else:                                                                     # Malolo: no reading; its reef is the mapped one (OpenStreetMap)
            land = [bxy(p) for p in OUT['land'][k]]; reef = [bxy(p) for p in OUT['reef'][k]]; xs = [p[0] for p in land + reef]; ys = [p[1] for p in land + reef]
            x0, y0 = min(xs) - 200, min(ys) - 200; res_m = 4; w, h = int((max(xs) + 200 - x0) / 4), int((max(ys) + 200 - y0) / 4)
            def mask(pts): im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).polygon([((x - x0) / 4, (y - y0) / 4) for x, y in pts], fill=1); return np.asarray(im) > 0
            L = mask(land); cls = np.zeros((h, w), np.uint8); cls[mask(reef)] = 1; cls[L] = 3
        land = cls == 3; d_deep = ndi.distance_transform_edt(cls != 0) * res_m; d_dl = ndi.distance_transform_edt((cls != 0) & (cls != 2)) * res_m
        _, (iy, ix) = ndi.distance_transform_edt(~land, return_indices=True)       # every spot of sea: the nearest spot of shore
        wr = d_deep[iy, ix]; lag = d_dl[iy, ix] < wr - 40                          # how wide the reef is off that shore; whether a lagoon lies inside it
        s = CELL // res_m; wr = wr[::s, ::s]; lag = lag[::s, ::s]
        res[k] = dict(x0=round(x0), y0=round(y0), w=int(wr.shape[1]), h=int(wr.shape[0]), width=[''.join(B36[min(35, int(round(v / STEP)))] for v in r) for r in wr], lagoon=[''.join('1' if v else '0' for v in r) for r in lag])
    json.dump({'READ ME': 'BASE TRUTH (the real place): how wide the reef flat is off the nearest shore, read off satellite pictures on 2026-12-11 (SET_RESEARCH.md, "The coast pass"). x0, y0: the north-west corner in base metres (the ruler of build_game.py). One letter is %d m of sea. width: a letter 0 to z, times %d m (z = 700 m or more). lagoon: 1 where a lagoon lies inside the reef off that shore. Good to about 50 m. Made by tools/survivor_set/coast/build_reef.py --truth; do not edit by hand.' % (CELL, STEP), 'cell_m': CELL, 'step_m': STEP, 'islands': res}, open(os.path.join(DIR, 'set_reef.json'), 'w'), separators=(',', ':'))

def build():
    T = load('set_reef.json'); C = load('set_coast.json'); G = load('set_game.json'); ct = C['cell_tiles']; out = []
    for k, isl in G['islands'].items():
        t = T['islands'].get(k)
        if not t: continue
        W = np.array([[B36.index(c) * T['step_m'] for c in r] for r in t['width']], float); Lg = np.array([[c == '1' for c in r] for r in t['lagoon']])
        fr = isl['frame']; S = fr['size']; bc = fr['base_centre']; gc = fr['game_centre']; x0, y0, x1, y1 = isl['box']; m = 36; x0 -= m; y0 -= m; x1 += m; y1 += m
        nx, ny = int(np.ceil((x1 - x0) / ct)), int(np.ceil((y1 - y0) / ct)); gy, gx = np.mgrid[0:ny, 0:nx]
        bx = (x0 + (gx + 0.5) * ct - gc[0]) / S + bc[0]; by = (y0 + (gy + 0.5) * ct - gc[1]) / S + bc[1]
        ci = np.clip(((bx - t['x0']) / T['cell_m']).astype(int), 0, t['w'] - 1); cj = np.clip(((by - t['y0']) / T['cell_m']).astype(int), 0, t['h'] - 1)
        f = np.minimum(1, W[cj, ci] / C['full_m']) ** C['curve']; f = ndi.gaussian_filter(f, 0.7); lg = ndi.gaussian_filter(Lg[cj, ci].astype(float), 0.7) > 0.5
        if not C.get('lagoon'): lg[:] = False                                    # the lagoon dial is off: all reef
        rows = [''.join('abcdefghij'[int(round(v * 9))] if l else str(int(round(v * 9))) for v, l in zip(fr_, lr)) for fr_, lr in zip(f, lg)]
        out.append(dict(id=k, x0=int(x0), y0=int(y0), w=nx, h=ny, rows=rows))
    js = '/* THE REEF, for the game (made by tools/survivor_set/coast/build_reef.py from set_reef.json and set_coast.json: DO NOT EDIT BY HAND).\n   For each island of the real set a coarse grid, one letter a cell of %d tiles: 0 to 9 = how wide the band of shallow water is there\n   (0 the thinnest, 9 the widest); a to j = the same, with a lagoon inside the reef. world.js reads it (ground0). */\n' % ct
    js += 'window.SURVIVOR_REEF = ' + json.dumps(dict(cell=ct, min=C['min_tiles'], max=C['max_tiles'], sway=C['sway_tiles'], lagoonFrom=C['lagoon_from'], lagoonRim=C['lagoon_rim'], isles=out), separators=(',', ':')) + ';\n'
    open(os.path.join(DIR, 'set_reef.js'), 'w').write(js); print('set_reef.js:', len(js), 'letters;', ', '.join('%s %dx%d' % (o['id'], o['w'], o['h']) for o in out))

if __name__ == '__main__':
    if '--truth' in sys.argv: truth(sys.argv[sys.argv.index('--truth') + 1])
    build()
