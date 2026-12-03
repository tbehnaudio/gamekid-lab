"""cover.py - what grows where on each island of the real set, read off satellite pictures.

Writes stories/survivor/set_cover.json: BASE TRUTH, like the shorelines and the heights. One letter for every
6 metre square of each island:
    F  forest      closed, dark tree canopy (dry forest, and the Leucaena thicket that has replaced much of it)
    S  scrub       broken canopy: trees and bushes with grass showing between
    G  grass       open green grassland
    D  dry grass   the pale, burnt-looking grass of the open slopes (talasiga)
    R  rock        bare rock and bare red earth
    A  sand        dry sand above the tide
    U  built       roofs and worn ground (a village, the resort)
    -  not land

HOW: each picture (Esri World Imagery, looked at 2026-12-01) covers a known box of longitude and latitude. Inside the
island's shoreline (set_outlines.json) every dot is sorted by its colour: how bright, how green, how red. The cut
between forest, scrub and grass is found from the island's own spread of brightness, not set by hand, because each
picture was taken in different light. Small specks are smoothed away.

THE PICTURES ARE NOT IN THIS REPO (they belong to Esri and its suppliers). They are in the set archive on Tom's Mac.
Run:  python3 tools/survivor_set/cover.py <folder holding monuriki.jpg, mana.jpg, ...> [--view out_folder]
The facts about what the plants are, and the sources, are in stories/survivor/SET_RESEARCH.md."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.filters import threshold_multiotsu

HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', '..', 'stories', 'survivor')
BOX = {  # lon west, lat south, lon east, lat north (the same boxes trace.py uses)
    'monuriki': (177.0265, -17.6175, 177.0435, -17.6035), 'mana': (177.0890, -17.6889, 177.1230, -17.6621), 'tavua': (177.0768, -17.6288, 177.1068, -17.6052),
    'monu': (177.0298, -17.6052, 177.0518, -17.5878), 'yanuya': (177.0425, -17.6051, 177.0745, -17.5799), 'yadua': (177.1176, -17.6355, 177.1336, -17.6229),
    'malolo': (177.1380, -17.7720, 177.2000, -17.7270)}
# where the satellite picture sits in each file: the six first pictures are 800 x 600 screenshots with the picture at x 95..705,
# y 50..550. Malolo's (2026-12-03) is the picture alone, 3 m a dot, stitched from Esri's tiles of 26 February 2026 (World
# Imagery Wayback; today's picture has cloud over the island).
CROP = {'malolo': None}
ORIGIN = (177.02, -17.578); KX, KY = 106100, 110600        # base tiles (metres) from longitude and latitude
CELL = 6                                                  # metres to a square of the cover
LETTERS = 'FSGDRAU'
VIEW = {'F': (30, 84, 48), 'S': (92, 128, 60), 'G': (140, 176, 84), 'D': (196, 186, 112), 'R': (150, 110, 100), 'A': (240, 228, 180), 'U': (220, 220, 225), '-': (40, 60, 110)}


def classify(name, pics):
    lo0, la0, lo1, la1 = BOX[name]
    im = np.asarray(Image.open(os.path.join(pics, name + '.jpg')).convert('RGB')).astype(float)
    if CROP.get(name, 1) is not None: im = im[50:550, 95:705]
    H, W = im.shape[:2]
    shore = json.load(open(os.path.join(DIR, 'set_outlines.json')))['land'][name]
    m = Image.new('1', (W, H), 0)
    ImageDraw.Draw(m).polygon([((lo - lo0) / (lo1 - lo0) * W, (la1 - la) / (la1 - la0) * H) for lo, la in shore], fill=1)
    land = np.asarray(m)
    sm = ndi.gaussian_filter(im, (1.2, 1.2, 0)); R, G, B = sm[..., 0], sm[..., 1], sm[..., 2]
    L = (R + G + B) / 3; green = G - B; red = R - G
    rough = ndi.gaussian_filter(np.abs(im.mean(2) - ndi.gaussian_filter(im.mean(2), 2)), 2)      # how speckled: roofs are, grass is not
    sand = (L > 165) & (R - B > 4)
    built = (rough > 9) & (L > 105) & ~sand
    rock = ~sand & ~built & ((red > 18) | (green < 8)) & (L < 165)          # purple-brown and grey: no green in it
    plant = land & ~sand & ~rock & ~built
    t1, t2 = threshold_multiotsu(L[plant], classes=3)
    out = np.full((H, W), '-', dtype='<U1')
    out[plant & (L < t1)] = 'F'; out[plant & (L >= t1) & (L < t2)] = 'S'; out[plant & (L >= t2)] = 'G'
    out[plant & (L >= t1) & (red > 4)] = 'D'                                # olive and tan rather than green: dry grass
    out[land & rock] = 'R'; out[land & sand] = 'A'; out[land & built] = 'U'
    # smooth: each dot takes the commonest kind among its near neighbours (specks go, shapes stay)
    idx = np.zeros((H, W), int)
    for i, c in enumerate(LETTERS): idx[out == c] = i + 1
    votes = np.stack([ndi.uniform_filter((idx == i + 1).astype(float), 3) for i in range(len(LETTERS))])
    best = votes.argmax(0) + 1; idx = np.where(land & (votes.max(0) > 0), best, 0)
    return idx, (lo0, la0, lo1, la1), (t1, t2)


def to_grid(idx, box):
    """from picture dots to 6 m squares of the base map (x east, y south, in metres from the map's origin)"""
    lo0, la0, lo1, la1 = box; H, W = idx.shape
    x0 = (lo0 - ORIGIN[0]) * KX; x1 = (lo1 - ORIGIN[0]) * KX; y0 = (ORIGIN[1] - la1) * KY; y1 = (ORIGIN[1] - la0) * KY
    ys, xs = np.nonzero(idx)
    gx0 = int((x0 + xs.min() / W * (x1 - x0)) // CELL) - 1; gx1 = int((x0 + xs.max() / W * (x1 - x0)) // CELL) + 2
    gy0 = int((y0 + ys.min() / H * (y1 - y0)) // CELL) - 1; gy1 = int((y0 + ys.max() / H * (y1 - y0)) // CELL) + 2
    rows = []
    for gy in range(gy0, gy1):
        py = min(H - 1, max(0, int(((gy + 0.5) * CELL - y0) / (y1 - y0) * H))); row = ''
        for gx in range(gx0, gx1):
            px = min(W - 1, max(0, int(((gx + 0.5) * CELL - x0) / (x1 - x0) * W))); v = idx[py, px]
            row += LETTERS[v - 1] if v else '-'
        rows.append(row)
    return dict(x0=gx0 * CELL, y0=gy0 * CELL, w=gx1 - gx0, h=gy1 - gy0, rows=rows)


def rle(s):
    out, i = '', 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]: j += 1
        out += s[i] + str(j - i); i = j
    return out


def main():
    pics = sys.argv[1]; view = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
    isl = {}
    for name in BOX:
        idx, box, cuts = classify(name, pics); g = to_grid(idx, box)
        n = {c: sum(r.count(c) for r in g['rows']) for c in LETTERS}; tot = sum(n.values()) or 1
        g['share'] = {c: round(100 * n[c] / tot) for c in LETTERS}; g['rows'] = [rle(r) for r in g['rows']]
        isl[name] = g
        print(f"{name:9s} {g['w']:4d} x {g['h']:4d} squares | " + '  '.join(f"{c} {g['share'][c]:2d}%" for c in LETTERS) + f" | cuts {cuts[0]:.0f} {cuts[1]:.0f}")
        if view:
            pic = np.zeros(idx.shape + (3,), 'uint8')
            for i, c in enumerate('-' + LETTERS): pic[idx == i] = VIEW[c]
            Image.fromarray(pic).resize((idx.shape[1] * 2, idx.shape[0] * 2), Image.NEAREST).save(os.path.join(view, 'cover_' + name + '.png'))
    out = dict(
        note="What grows where on each island, one letter for every 6 metre square, read off satellite pictures (Esri World Imagery, looked at 2026-12-01; Malolo 2026-12-03, Esri's picture of 2026-02-26) by tools/survivor_set/cover.py. BASE TRUTH: real, at 1 tile = 1 metre. F forest, S scrub (trees and bushes with grass between), G green grass, D dry pale grass, R bare rock or red earth, A dry sand, U built (roofs, worn ground), - not land. Rows are squeezed: a letter and how many times it repeats. A square (i, j) of an island is at base tile x0 + i*6, y0 + j*6. share is the per cent of the island under each kind.",
        trust="Read from colour alone at about 3 to 5 metres a dot. Good for the shape of forest against open ground. It cannot tell one kind of tree from another, and shade on a steep slope reads as forest. What the plants ARE comes from the papers in SET_RESEARCH.md, not from the picture.",
        origin=list(ORIGIN), cell=CELL, letters=LETTERS, islands=isl)
    json.dump(out, open(os.path.join(DIR, 'set_cover.json'), 'w'), separators=(',', ':'))
    print('wrote set_cover.json', os.path.getsize(os.path.join(DIR, 'set_cover.json')) // 1024, 'KB')


if __name__ == '__main__':
    main()
