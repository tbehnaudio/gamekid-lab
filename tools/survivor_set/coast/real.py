"""The real shallows round each island, read off the pictures, on a grid of base metres (one cell = RES m)."""
import json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
RES = 4; KX, KY, LON0, LAT0 = 106100, 110600, 177.02, -17.578
INDEX = json.load(open('arch/pictures/INDEX.json')); ES = INDEX['satellite_esri']; GO = INDEX['google_close']
OUT = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_outlines.json'))
bxy = lambda p: ((p[0] - LON0) * KX, (LAT0 - p[1]) * KY)
MARG = {'mana': 1500, 'tavua': 900, 'monuriki': 800, 'monu': 700, 'yanuya': 900, 'yadua': 700}
GOOGLE = {'yadua': ['g_yadua'], 'tavua': ['g_tavua_ne', 'g_tavua_se', 'g_tavua_s'], 'yanuya': ['g_yanuya_w'], 'mana': ['g_mana_se', 'g_mana_mid', 'g_mana_west'], 'monu': ['g_monu_e', 'g_monu_sw'], 'monuriki': ['g_monuriki_sw']}
def poly_mask(pts, x0, y0, w, h):
    im = Image.new('L', (w, h), 0); ImageDraw.Draw(im).polygon([((x - x0) / RES, (y - y0) / RES) for x, y in pts], fill=1); return np.asarray(im) > 0
res = {}
for k in MARG:
    land_pts = [bxy(p) for p in OUT['land'][k]]; xs = [p[0] for p in land_pts]; ys = [p[1] for p in land_pts]; m = MARG[k]
    x0, y0, x1, y1 = min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m; w, h = int((x1 - x0) / RES), int((y1 - y0) / RES)
    land = poly_mask(land_pts, x0, y0, w, h)
    gy, gx = np.mgrid[0:h, 0:w]; bx = x0 + (gx + 0.5) * RES; by = y0 + (gy + 0.5) * RES; lon = LON0 + bx / KX; lat = LAT0 - by / KY
    shallow = np.zeros((h, w), bool); seen = np.zeros((h, w), bool); src = np.zeros((h, w), np.uint8)   # 1 esri colour, 2 google colour, 3 the 1 December trace
    # --- Esri: colour, where the sun does not glare ---
    W, S, E, N = ES[k + '.jpg']; a = np.asarray(Image.open('arch/pictures/satellite_esri/%s.jpg' % k).convert('RGB').crop((95, 50, 705, 550))).astype(float); a = ndi.gaussian_filter(a, (1.5, 1.5, 0))
    px = (lon - W) / (E - W) * 610; py = (N - lat) / (N - S) * 500; inside = (px >= 0) & (px < 609) & (py >= 0) & (py < 499)
    smp = lambda ch: ndi.map_coordinates(a[..., ch], [np.clip(py, 0, 499), np.clip(px, 0, 609)], order=1)
    R, G, B = smp(0), smp(1), smp(2); mean = (R + G + B) / 3
    glare = (mean > 105) & (G < (R + B) / 2 + 1)                      # pale lilac: the sun on the water, nothing can be read
    glare = ndi.binary_opening(glare, iterations=3)
    es = ((G - (R + B) / 2 > 2) & (G > 70)) | ((mean > 82) & ~glare & (k in ('yanuya', 'monu', 'monuriki')))
    if k != 'yadua': shallow |= es & inside & ~glare; seen |= inside & ~glare; src[es & inside & ~glare] = 1
    # --- Google close pictures: clean colour ---
    for name in GOOGLE.get(k, []):
        c = GO[name + '.jpg']; mp = c['m_a_dot']; g = np.asarray(Image.open('arch/pictures/google_close/%s.jpg' % name).convert('RGB')).astype(float); g = ndi.gaussian_filter(g, (1.2, 1.2, 0))
        cx, cy = bxy(c['centre']); qx = 400 + (bx - cx) / mp; qy = 300 + (by - cy) / mp
        ok = (qx > 64) & (qx < 790) & (qy > 44) & (qy < 568) & ~((qx > 680) & (qy < 50)) & ~((qx < 180) & (qy < 50))
        s2 = lambda ch: ndi.map_coordinates(g[..., ch], [np.clip(qy, 0, 599), np.clip(qx, 0, 799)], order=1)
        r, gg, b = s2(0), s2(1), s2(2); sh = (gg > 80) & (gg > 0.8 * b) & ok                        # pale or turquoise: reef flat and sand. Navy (deep) and dark teal (a lagoon) fail it
        shallow[ok] = sh[ok]; seen |= ok; src[ok & sh] = 2; src[ok & ~sh] = 0
    # --- the trace of 1 December, where nothing above could see ---
    if k in OUT['reef']:
        tr = poly_mask([bxy(p) for p in OUT['reef'][k]], x0, y0, w, h); ring = ndi.binary_fill_holes(ndi.binary_closing(shallow | land, iterations=int(120 / RES))); use = tr & ~seen & ~ring; shallow |= use; src[use] = 3   # not inside a ring of reef already read: that is a lagoon, grey like glare
    if k in ('monuriki', 'monu', 'tavua'): shallow &= ndi.binary_dilation(tr, iterations=int(200 / RES))   # a streak of glare or wake far from the traced reef is not reef
    if k == 'mana': shallow &= ~(inside & (py > 305 + px * 0.4875 + 8))   # the 1 December trace took in a block of deep water south-west of the breaker line: out
    shallow &= ~land
    shallow = ndi.binary_closing(shallow | land, iterations=3) & ~land                                 # close hairline gaps
    lab, n = ndi.label(shallow | land); keep = np.unique(lab[land]); shallow &= np.isin(lab, keep)     # only what joins the island (or an islet beside it)
    shallow = ndi.binary_opening(shallow | land, iterations=1) & ~land
    solid = ndi.binary_closing(shallow | land, iterations=int(120 / RES)); lagoon = ndi.binary_fill_holes(solid) & ~shallow & ~land
    lab, n = ndi.label(lagoon); sizes = ndi.sum(lagoon, lab, range(1, n + 1)); lagoon = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s * RES * RES > 20000])   # a lagoon is 2 hectares or more; smaller holes are reef
    if k != 'mana': lagoon[:] = False                                       # OUR CALL: only Mana has a true lagoon; the dark patches elsewhere are rock platform and seagrass, still shallow
    lagoon = ndi.binary_closing(lagoon, iterations=6) & ~land; shallow &= ~lagoon
    shallow |= (ndi.binary_fill_holes(shallow | land | lagoon) & ~land & ~lagoon)
    cls = np.zeros((h, w), np.uint8); cls[shallow] = 1; cls[lagoon] = 2; cls[land] = 3
    np.savez_compressed('out/real_%s.npz' % k, cls=cls, src=src, seen=seen, box=np.array([x0, y0, x1, y1]))
    A = lambda mm: round(mm.sum() * RES * RES / 1e6, 2)
    res[k] = dict(land_km2=A(land), reef_km2=A(shallow), lagoon_km2=A(lagoon), unseen_share=round(float((~seen & ~land).mean()), 2))
    col = np.array([[28, 60, 120], [120, 215, 205], [60, 130, 170], [70, 110, 60]], np.uint8)[cls]; Image.fromarray(col).save('out/real_%s.png' % k)
    print(k, res[k], flush=True)
json.dump(res, open('out/real_areas.json', 'w'))
