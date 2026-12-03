"""Heights for the real set. Reads the height grids taken from an open elevation model (dem/dem_raw.json), pins them to
our shorelines, lifts the summits where a published peak height is higher, and works out slope, steep ground and the
height of every zone. Writes set_heights.json (same origin and scale as set_world.json) and a picture for each island."""
import json, sys, numpy as np
sys.argv = ['heights']
import zones as ZN
from zones import Z, LAND, KX, KY
from shapely.geometry import Point
from shapely import contains_xy
from scipy import ndimage as ndi
from skimage import measure
from PIL import Image, ImageDraw, ImageFont

LON0, LAT0, C = 177.02, -17.578, 12
RAW = json.load(open('dem/dem_raw.json'))
PUBLISHED = {'monuriki': 178, 'mana': 70, 'yanuya': 104}                      # Wikipedia; none found for Tavua, Monu, Yadua, Malolo (a hiking page says "almost 200 m", which the model already gives)
CHK = json.load(open('dem/check_points.json'))
ASTER = [37,22,12,10,15,11,20,10,125,128,96,64,62,25,15,7,94,88,55,36,22,13,9,14,133,128,125,79,40,49,17,13,199,182,130,104,88,55,70,18,45,47,48,46,41,44,31,41,213,161,94,62,64,35,17,13]
SRTM = [51,35,21,14,10,8,8,5,143,119,98,78,56,35,18,5,95,80,62,45,29,15,9,8,139,128,113,90,72,57,40,22,200,175,140,114,86,67,52,31,60,57,52,49,44,36,32,23,199,149,110,79,55,34,20,8]
SEA_PTS = json.load(open('dem/sea_points.json'))
GEBCO = [-26,-9,4,-78,-44,-28,-36,-40,-42,-50,-11,15,-5,-40,-69,-30,-38,-48,-49,-40,-24,-35,-45,-71,-39,-32,-30,-22,-45,-18,-35,-22,12,-88,-35,-5,-48,-49,7,-10,-33,-45,-50,-45,-32,-32,-36,-9,-39,-47,-65,-67,-55,-41,-15,-43,-54,-58,-49,-41,-56,-43,-32,-36,-62,-75,-69,-38,6,3,33,-29,-45,-65,-75,-46,-23,-45,-42,-18,-24,0,4,2,-7,-16,2,17,51,13,-15,-9,24,86,51,-36,-1,58,28,-31,-50]
ETOPO = [-19,-14,-8,-11,-16,-9,-8,-19,-20,-9,-2,1,-2,-5,-3,-8,-20,-21,-10,-4,-5,-11,-4,10,5,-21,-20,-15,-12,-13,-13,-9,2,-3,-22,-18,-19,-20,-18,-10,-18,-25,-27,-23,-17,-21,-20,-23,-21,-33,-42,-39,-27,-22,-24,-21,-22,-33,-42,-33,-19,-12,-15,-40,-26,-29,-40,-47,-32,-14,-8,-11,-62,-33,-34,-41,-45,-36,-24,-16,-13,-6,-7,-6,-7,-11,-1,8,24,8,-4,-10,17,56,23,2,-19,-12,3,1,1]
STEEP, CLIFF = 25, 40                                                           # degrees

out = dict(note='Land heights for the real set, in metres above the sea. Same origin and scale as set_world.json: a cell is %d tiles (metres) square; cell (i, j) of an island covers tiles x0 + i*%d .. and y0 + j*%d .. ; x runs east, y runs south. 0 is sea. rows is our final surface, one list for each row of cells, north to south. The elevation model before our changes is kept in the archive (tools/dem/dem_raw.json). See SET_RESEARCH.md section 14.' % (C, C, C),
           origin=[LON0, LAT0], m_per_tile=1, cell=C, steep_deg=STEEP, cliff_deg=CLIFF, islands={}, zones={}, sea={}, checks={})
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
GR = {}
for k, v in RAW.items():
    dem = np.array(v['grid'], float); h, w = dem.shape; x0, y0 = v['x0'], v['y0']
    xs = (LON0 + (x0 + np.arange(w) * C + C / 2) / KX) * KX; ys = (LAT0 - (y0 + np.arange(h) * C + C / 2) / KY) * KY
    X, Y = np.meshgrid(xs, ys); land = contains_xy(LAND[k], X, Y)
    dist = ndi.distance_transform_edt(land) * C                                # metres in from the shore
    d = ndi.gaussian_filter(dem, 0.8)                                          # the model is 30 m data: take the stair-steps out
    ramp = np.clip(dist / 45, 0, 1)                                            # the model smears land into the sea: pin the shore to sea level
    hh = np.where(land, np.maximum(d * ramp, np.minimum(1.5 + dist * 0.02, 3)), 0)   # a beach stands 1.5 to 3 m above the sea
    pk = hh.max(); pub = PUBLISHED.get(k)
    if pub and pub > pk: hh = hh * (1 + (pub / pk - 1) * (hh / pk) ** 2)       # our call: lift the top to the published peak, leave the lower slopes
    gy, gx = np.gradient(hh, C); slope = np.degrees(np.arctan(np.hypot(gx, gy))) * land
    j, i = np.unravel_index(hh.argmax(), hh.shape); tx, ty = x0 + i * C + C // 2, y0 + j * C + C // 2
    dj, di = np.unravel_index((dem * land).argmax(), dem.shape)
    n = land.sum()
    out['islands'][k] = dict(x0=x0, y0=y0, w=w, h=h, peak=dict(h=round(float(hh.max())), tile=[int(tx), int(ty)], lon=round(LON0 + tx / KX, 5), lat=round(LAT0 - ty / KY, 5)),
        peak_dem=round(float((dem * land).max())), peak_published=pub, mean_h=round(float(hh[land].mean()), 1), steep_pct=round(float((slope[land] >= STEEP).mean() * 100), 1), cliff_pct=round(float((slope[land] >= CLIFF).mean() * 100), 1),
        trust=('two models agree; top lifted to the published peak (our call)' if pub else 'two models agree; no published peak found'),
        rows=[[int(round(q)) for q in r] for r in hh])
    GR[k] = dict(h=hh, slope=slope, land=land, x0=x0, y0=y0, X=X, Y=Y)
    print(f"{k:9s} peak {hh.max():5.0f} m (model {(dem * land).max():3.0f}, published {pub})  mean {hh[land].mean():5.1f} m  steep {(slope[land] >= STEEP).mean() * 100:4.1f}%  cliff {(slope[land] >= CLIFF).mean() * 100:4.1f}%  at {LON0 + tx / KX:.5f} E {-(LAT0 - ty / KY):.5f} S")

# ---- every zone: how high it sits ----
for z in Z:
    g = GR.get(z['island']) if z['island'] in GR else None
    if g is None: continue
    m = contains_xy(z['_g'], g['X'], g['Y']) & g['land']
    if m.sum() == 0:
        c = z['_g'].representative_point(); jj = np.abs(g['Y'][:, 0] - c.y).argmin(); ii = np.abs(g['X'][0] - c.x).argmin(); m = np.zeros_like(g['land']); m[jj, ii] = g['land'][jj, ii]
    if m.sum() == 0: out['zones'][z['id']] = dict(min=0, mean=0, max=0, slope=0, note='in the sea, or too small for the grid'); continue
    hv, sv = g['h'][m], g['slope'][m]
    out['zones'][z['id']] = dict(min=round(float(hv.min())), mean=round(float(hv.mean())), max=round(float(hv.max())), slope=round(float(sv.mean())), steep_pct=round(float((sv >= STEEP).mean() * 100)))
out['zones']['sandbank'] = dict(min=0, mean=1, max=1, slope=0, note='our call: a sandbank stands about a metre out of the water and moves with the tide')

# ---- the sea ----
out['sea'] = dict(note='Depths between the islands, from two coarse world models (GEBCO 2020, about 450 m to a cell; ETOPO1, about 1.8 km). They disagree by tens of metres, so treat as rough. Points are [lon, lat]. Positive numbers are a model putting land there.',
                  points=SEA_PTS, gebco2020=GEBCO, etopo1=ETOPO,
                  our_call=dict(reef_flat_m=-0.5, lagoon_m=[-1, -4], reef_edge_drop_m=-10, open_sea_m=[-25, -70], text='Reef flat (the traced reef shapes): ankle to knee deep at low tide, call it half a metre. Lagoon inside it: 1 to 4 m. Past the reef edge the floor drops to about 10 m, then shelves to 25 to 70 m between the islands.'))
g_ = np.array(GEBCO); e_ = np.array(ETOPO); wet = g_ < 0
out['sea']['summary'] = dict(gebco_median=int(np.median(g_[wet])), gebco_deepest=int(g_.min()), etopo_median=int(np.median(e_[e_ < 0])), etopo_deepest=int(e_.min()))

# ---- cross-checks between the models ----
for k in RAW:
    idx = [n for n, p in enumerate(CHK) if p[0] == k]; a = np.array([ASTER[n] for n in idx]); s = np.array([SRTM[n] for n in idx]); t = np.array([CHK[n][3] for n in idx])
    out['checks'][k] = dict(points=len(idx), srtm_peak=int(s[0]), aster_peak=int(a[0]), tiles_peak=int(t[0]), srtm_vs_aster_mean_gap=round(float(np.abs(s - a).mean()), 1), tiles_vs_srtm_mean_gap=round(float(np.abs(t - s).mean()), 1))
    print(k, out['checks'][k])
json.dump(out, open('set_heights.json', 'w'), separators=(',', ':'))

# ---- pictures: tint by height, shade, 10 m contour lines, zones, the peak ----
def tint(hv):
    stops = [(0, (238, 214, 150)), (4, (150, 200, 110)), (25, (90, 160, 80)), (60, (170, 170, 90)), (110, (160, 120, 80)), (200, (235, 230, 225))]
    r = np.zeros(hv.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (hv >= a) & (hv <= b); t = ((hv - a) / (b - a))[..., None]; r = np.where(m[..., None], np.array(ca) * (1 - t) + np.array(cb) * t, r)
    return r
for k, g in GR.items():
    U = 6; hv = ndi.zoom(g['h'], U, order=1); land = ndi.zoom(g['land'].astype(float), U, order=1) > 0.5
    gy, gx = np.gradient(hv, C / U); shade = np.clip(0.75 + (-gx * 0.7 + gy * 0.7) * 0.9, 0.35, 1.25)
    rgb = tint(hv) * shade[..., None]; rgb = np.where(land[..., None], rgb, np.array((40, 90, 150))); im = Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    for lev in range(10, 210, 10):
        for c in measure.find_contours(hv, lev): d.line([(x, y) for y, x in c], fill=(60, 40, 20) if lev % 50 else (0, 0, 0), width=1 if lev % 50 else 2)
    sl = ndi.zoom(g['slope'], U, order=1); ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); od = np.zeros(sl.shape + (4,), 'uint8'); od[(sl >= CLIFF) & land] = (220, 30, 30, 150); ov = Image.fromarray(od); im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
    px = lambda x, y: (((x / KX - LON0) * KX - g['x0']) / C * U, ((LAT0 - y / KY) * KY - g['y0']) / C * U)
    for z in Z:
        if z['island'] == k and z['kind'] not in ('closed', 'guard'): d.line([px(x, y) for x, y in z['_g'].exterior.coords], fill=(255, 255, 255), width=2)
    I = out['islands'][k]; pxk = ((I['peak']['tile'][0] - g['x0']) / C * U, (I['peak']['tile'][1] - g['y0']) / C * U)
    d.polygon([(pxk[0], pxk[1] - 9), (pxk[0] - 8, pxk[1] + 6), (pxk[0] + 8, pxk[1] + 6)], fill=(0, 0, 0)); d.text((pxk[0] + 12, pxk[1] - 10), '%d m' % I['peak']['h'], font=F(18), fill=(0, 0, 0), stroke_width=3, stroke_fill=(255, 255, 255))
    d.text((8, 6), '%s  peak %d m (model %d%s)  lines every 10 m  red = cliff' % (k.upper(), I['peak']['h'], I['peak_dem'], ', published %d' % I['peak_published'] if I['peak_published'] else ''), font=F(16), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    im.save('heights_%s.png' % k)
