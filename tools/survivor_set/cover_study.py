"""cover_study.py - the study of each island AT FULL SIZE: what grows where, on the real hills, with the real trails.

Reads only base truth (stories/survivor/set_cover.json, set_heights.json, set_outlines.json, set_trails.json): the real
place at 1 tile = 1 metre, before the game shrinks or simplifies anything. Draws one map an island (2 metres a dot)
and writes study.json: hectares of each cover, and how the cover sits on the slope.
Run:  python3 tools/survivor_set/cover_study.py <folder to write into>
The pictures are our own drawings from our own data. They go to the set archive, not the repo."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage import measure

HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', '..', 'stories', 'survivor')
load = lambda f: json.load(open(os.path.join(DIR, f)))
KX, KY = 106100, 110600
NAMES = {'F': 'forest', 'S': 'scrub', 'G': 'green grass', 'D': 'dry grass', 'R': 'bare rock', 'A': 'sand', 'U': 'built'}
COL = {'F': (30, 84, 48), 'S': (92, 128, 60), 'G': (140, 176, 84), 'D': (196, 186, 112), 'R': (150, 110, 100), 'A': (240, 228, 180), 'U': (220, 220, 225), '-': (38, 56, 110)}
PX = 3            # dots to a 6 metre square: 2 metres a dot


def opened(rows):
    import re
    return [re.sub(r'(\D)(\d+)', lambda m: m.group(1) * int(m.group(2)), r) for r in rows]


def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    C = load('set_cover.json'); H = load('set_heights.json'); O = load('set_outlines.json'); T = load('set_trails.json')
    cell = C['cell']; hc = H['cell']; org = C['origin']; study = {}
    for k, c in C['islands'].items():
        rows = opened(c['rows']); w, h = c['w'], c['h']
        g = np.array([list(r) for r in rows])
        hi = H['islands'][k]; hm = np.array(hi['rows'], float)
        # the height under every cover square, and its slope in degrees
        ys = ((c['y0'] + (np.arange(h) + 0.5) * cell - hi['y0']) / hc).clip(0, hm.shape[0] - 1); xs = ((c['x0'] + (np.arange(w) + 0.5) * cell - hi['x0']) / hc).clip(0, hm.shape[1] - 1)
        hs = ndi.map_coordinates(hm, np.meshgrid(ys, xs, indexing='ij'), order=1)
        gy, gx = np.gradient(ndi.gaussian_filter(hs, 1), cell); slope = np.degrees(np.arctan(np.hypot(gx, gy)))
        land = g != '-'; ha = cell * cell / 10000
        rec = dict(land_ha=round(land.sum() * ha, 1), peak_m=hi['peak']['h'], peak_published_m=hi.get('peak_published'), cover={})
        for L in 'FSGDRAU':
            m = g == L
            if not m.any(): continue
            rec['cover'][NAMES[L]] = dict(ha=round(m.sum() * ha, 1), share=round(100 * m.sum() / land.sum()), mean_slope_deg=round(float(slope[m].mean()), 1), mean_height_m=round(float(hs[m].mean())),
                                          on_steep_ground_pct=round(100 * float((slope[m] >= 25).mean())))
        steep = land & (slope >= 25); gentle = land & (slope < 12)
        rec['forest_share_of_steep_ground'] = round(100 * float((g[steep] == 'F').mean())) if steep.any() else None
        rec['forest_share_of_gentle_ground'] = round(100 * float((g[gentle] == 'F').mean())) if gentle.any() else None
        rec['steep_ground_pct'] = round(100 * steep.sum() / land.sum())
        study[k] = rec
        # ---- the map
        pic = np.zeros((h, w, 3), 'uint8')
        for L, col in COL.items(): pic[g == L] = col
        shade = (1 + (ndi.gaussian_filter(hs, 1.5) - ndi.shift(ndi.gaussian_filter(hs, 1.5), (2, 2), order=1, mode='nearest')) * 0.035).clip(0.72, 1.25)     # light from the north-west
        pic = (pic * np.where(land, shade, 1)[..., None]).clip(0, 255).astype('uint8')
        im = Image.fromarray(pic).resize((w * PX, h * PX), Image.NEAREST); pad = 150
        full = Image.new('RGB', (im.width + 330, max(im.height, 560) + pad), (24, 30, 52)); full.paste(im, (0, pad)); d = ImageDraw.Draw(full)
        to = lambda bx, by: ((bx - c['x0']) / cell * PX, (by - c['y0']) / cell * PX + pad)
        ll = lambda lo, la: to((lo - org[0]) * KX, (org[1] - la) * KY)
        big = ndi.zoom(ndi.gaussian_filter(hs, 1), PX, order=1)
        for lev in range(20, 400, 20):                                          # a line every 20 metres up
            for con in measure.find_contours(big, lev):
                d.line([(x, y + pad) for y, x in con[::2]], fill=(70, 50, 40) if lev % 100 else (30, 20, 20), width=1 if lev % 100 else 2)
        shore = [ll(lo, la) for lo, la in O['land'][k]]; d.line(shore + [shore[0]], fill=(255, 255, 255), width=2)
        n_tr = 0
        for t in T['trails']:
            if t['island'] != k: continue
            d.line([ll(lo, la) for lo, la in t['points']], fill=(230, 60, 60), width=3); n_tr += 1
        px, py = ll(hi['peak']['lon'], hi['peak']['lat']); d.polygon([(px, py - 9), (px - 8, py + 6), (px + 8, py + 6)], fill=(255, 255, 255), outline=(0, 0, 0)); d.text((px + 11, py - 6), '%d m' % hi['peak']['h'], fill=(255, 255, 255))
        d.text((12, 10), '%s AT FULL SIZE: what grows where' % k.upper(), fill=(255, 255, 255))
        d.text((12, 28), '%.1f hectares of land. Highest point %d m%s. %d%% of the land is steeper than 25 degrees.' % (rec['land_ha'], rec['peak_m'], '' if rec['peak_published_m'] else ' (our height data; no published figure used)', rec['steep_ground_pct']), fill=(210, 215, 230))
        d.text((12, 46), 'Forest covers %s%% of the steep ground and %s%% of the gentle ground.' % (rec['forest_share_of_steep_ground'], rec['forest_share_of_gentle_ground']), fill=(210, 215, 230))
        d.text((12, 64), 'Brown lines: every 20 m up (dark: every 100 m). Red: real mapped trails (%d). White: shoreline. Shading: light from the north-west.' % n_tr, fill=(210, 215, 230))
        d.text((12, 82), 'Cover is our own reading of satellite pictures (set_cover.json), 6 m squares. North is up.', fill=(210, 215, 230))
        bar = 200 / 2; d.rectangle([12, 112, 12 + bar, 118], fill=(255, 255, 255)); d.text((18 + bar, 108), '200 metres', fill=(255, 255, 255))
        x0 = im.width + 16; y = pad
        d.text((x0, y), 'COVER            ha    %   slope', fill=(255, 255, 255)); y += 22
        for L in 'FSGDRAU':
            r = rec['cover'].get(NAMES[L])
            if not r: continue
            d.rectangle([x0, y, x0 + 14, y + 12], fill=COL[L], outline=(255, 255, 255)); d.text((x0 + 22, y), '%-12s %5.1f  %3d   %4.1f' % (NAMES[L], r['ha'], r['share'], r['mean_slope_deg']), fill=(230, 232, 240)); y += 20
        d.text((x0, y + 8), 'slope: the average steepness', fill=(170, 176, 200)); d.text((x0, y + 24), 'of the ground under it, degrees', fill=(170, 176, 200))
        full.save(os.path.join(out, 'fullsize_%s.png' % k))
        print('%-9s %6.1f ha | forest on steep %s%% / on gentle %s%% | steep ground %d%% | ' % (k, rec['land_ha'], rec['forest_share_of_steep_ground'], rec['forest_share_of_gentle_ground'], rec['steep_ground_pct'])
              + '  '.join('%s %d%% (%.0f deg)' % (n[:6], r['share'], r['mean_slope_deg']) for n, r in rec['cover'].items()))
    json.dump(dict(note='The full-size study: each island at 1 tile = 1 metre, from the base truth. ha = hectares. on_steep_ground_pct = share of that cover lying on ground steeper than 25 degrees.', islands=study), open(os.path.join(out, 'study.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
