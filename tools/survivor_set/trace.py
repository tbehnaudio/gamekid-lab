"""Trace each island's shoreline from a satellite picture (Esri World Imagery, looked at 2026-12-01).
Each picture is a screenshot: the image sits at x 95..705, y 50..550 and covers a known box of longitude and latitude."""
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage import measure
BOX = {  # lon0, lat_south, lon1, lat_north
 'monuriki': (177.0265, -17.6175, 177.0435, -17.6035), 'mana': (177.0890, -17.6889, 177.1230, -17.6621), 'tavua': (177.0768, -17.6288, 177.1068, -17.6052),
 'monu': (177.0298, -17.6052, 177.0518, -17.5878), 'yanuya': (177.0425, -17.6051, 177.0745, -17.5799), 'yadua': (177.1176, -17.6355, 177.1336, -17.6229)}
TUNE = {'monuriki': dict(t=14), 'mana': dict(t=14), 'tavua': dict(t=14), 'monu': dict(t=14), 'yanuya': dict(t=14, pick='centre'), 'yadua': dict(t=12)}
TUNE.update(json.load(open('tune.json')) if __import__('os').path.exists('tune.json') else {})
KX, KY = 106.1, 110.6
out = {}
for name, (lo0, la0, lo1, la1) in BOX.items():
    im = np.asarray(Image.open(name + '.jpg').convert('RGB')).astype(int)[50:550, 95:705]
    R, G, B = im[..., 0], im[..., 1], im[..., 2]; T = TUNE[name]
    # 1. the plants: clearly green. 2. within a short walk of the plants, anything warm (beach, rock) is shore.
    # 3. dry white sand joined to that (a sand point) is land too. Reef flat is not green, not white, and not close in.
    bright = (R + G + B) / 3; warm = (R + G) / 2 - B
    core = (((G - B) > T.get('g', 14)) & (G >= R - 8) & (bright < 200)) | (((G - B) > 5) & ((G - R) > 1) & (bright < T.get('dark', 95)))
    core = ndi.binary_opening(core, iterations=1)
    lab0, n0 = ndi.label(core)
    if n0:                                                     # every sizeable patch of plants near the middle one (a village splits an island's green in two)
        sz = ndi.sum(core, lab0, range(1, n0 + 1)); big = 1 + int(np.argmax(sz))
        if T.get('pick') == 'centre': big = lab0[lab0.shape[0] // 2, lab0.shape[1] // 2] or big
        grown = ndi.binary_dilation(lab0 == big, iterations=max(1, T.get('gap', 1)))
        keep = [i + 1 for i in range(n0) if sz[i] > T.get('min', 40) and (grown & (lab0 == i + 1)).any()]
        for _ in range(3):
            grown = ndi.binary_dilation(np.isin(lab0, keep), iterations=max(1, T.get('gap', 1))); keep = [i + 1 for i in range(n0) if sz[i] > T.get('min', 40) and (grown & (lab0 == i + 1)).any()]
        core = np.isin(lab0, keep)
    core = ndi.binary_closing(np.pad(core, 8), iterations=T.get('join', 4))[8:-8, 8:-8]
    reach = max(2, round(T.get('reach_m', 28) / ((lo1 - lo0) * KX * 1000 / im.shape[1])))
    near = ndi.binary_dilation(core, iterations=reach)
    rocky = ((R - B) > 10) & (bright < 135)
    land = core | (near & ((warm > T.get('t', 10)) | rocky))
    sand = (bright > T.get('sand', 185)) & ((R - B) > 8)
    if T.get('sandfar'): land = ndi.binary_propagation(land, mask=land | sand)
    if T.get('method') == 'warm': land = warm > T.get('t', 14)
    for poly in T.get('cut', []):                              # reef flat that reads as land: cut by hand, from the picture
        m = Image.new('1', (land.shape[1], land.shape[0]), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=1); land &= ~np.asarray(m)
    land = ndi.binary_opening(land, iterations=T.get('open', 1))
    lab, n = ndi.label(land)
    if not n: print(name, 'nothing found'); continue
    sizes = ndi.sum(land, lab, range(1, n + 1))
    k = 1 + int(np.argmax(ndi.sum(core, lab, range(1, n + 1))))    # the piece that holds the plants
    isl = ndi.binary_fill_holes(lab == k)
    isl = ndi.binary_closing(np.pad(isl, 6), iterations=T.get('close', 2))[6:-6, 6:-6]; isl = ndi.binary_fill_holes(isl)
    H, W = isl.shape; mx = (lo1 - lo0) * KX / W; my = (la1 - la0) * KY / H
    c = max(measure.find_contours(np.pad(isl, 1).astype(float), 0.5), key=len) - 1
    poly = measure.approximate_polygon(c, tolerance=T.get('tol', 1.2))[:-1]
    ll = [[round(lo0 + (x + 0.5) / W * (lo1 - lo0), 5), round(la1 - (y + 0.5) / H * (la1 - la0), 5)] for y, x in poly]
    ys, xs = np.nonzero(isl); area = isl.sum() * mx * my
    out[name] = ll
    print(f"{name:9s} points {len(ll):3d} | area {area:.2f} sq km | E-W {(xs.max() - xs.min()) * mx:.2f} km | N-S {(ys.max() - ys.min()) * my:.2f} km | centre {la1 - ys.mean() / H * (la1 - la0):.4f} {lo0 + xs.mean() / W * (lo1 - lo0):.4f} | {mx * 1000:.1f} m a dot")
    v = Image.fromarray(im.astype('uint8')).resize((W * 2, H * 2)); d = ImageDraw.Draw(v)
    d.line([(x * 2 + 1, y * 2 + 1) for y, x in list(poly) + [poly[0]]], fill=(255, 40, 40), width=2); v.save('trace_' + name + '.png')
json.dump(out, open('outlines.json', 'w'))
