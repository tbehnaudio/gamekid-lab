"""Cuts one small piece out of the base truth for the isometric test: the Tavua north-east camp beach and the ground
behind it, 400 m square. Writes stories/survivor/iso/iso_patch.js: what the ground is at every metre, how high it is,
and the zones. Run in this folder:  python3 iso_patch.py"""
import json, sys, numpy as np
sys.argv = ['iso_patch']
import zones as ZN
from zones import Z, LAND, KX, KY, TRACED
from shapely import contains_xy
from shapely.geometry import Polygon, LineString, Point
from scipy import ndimage as ndi
import osm

LON0, LAT0 = 177.02, -17.578
X0, Y0, N = 7960, 4020, 400                      # the piece, in world tiles (metres): x0, y0 (north edge), size
H = json.load(open('../../stories/survivor/set_heights.json'))['islands']['tavua']
# local grid: i runs east, j runs NORTH (so the sea, to the north-east, is at the bottom of an isometric screen)
i = np.arange(N); j = np.arange(N); I, J = np.meshgrid(i, j)
WX = X0 + I + 0.5; WY = Y0 + (N - 1 - J) + 0.5      # world tile of each cell centre
MX = (LON0 + WX / KX) * KX; MY = (LAT0 - WY / KY) * KY   # the tools' metres

land = contains_xy(LAND['tavua'], MX, MY)
din = ndi.distance_transform_edt(land); dout = ndi.distance_transform_edt(~land)
reef = contains_xy(Polygon([ZN.m(p) for p in TRACED['reef']['tavua']]).buffer(0), MX, MY)
zone = lambda id: next(z['_g'] for z in Z if z['id'] == id)
camp, crew, bush, se = (contains_xy(zone(k), MX, MY) for k in ('tavua_ne_camp', 'tavua_ne_crew', 'tavua_bush', 'tavua_se_camp'))
pier_line = LineString([ZN.m(p) for p in osm.PIERS['tavua_ne']])
pier = contains_xy(pier_line.buffer(1.6, cap_style=2), MX, MY)
# the beaches: sand only where the pictures show sand (the curved north-east beach, and the top of the south-east one)
arcs = [ZN.shore('tavua', (177.09522, -17.61468), (177.09846, -17.61727)), ZN.shore('tavua', (177.10001, -17.61837), (177.09654, -17.62392))]
near = land & (din < 20); onbeach = np.zeros_like(land)
for jj, ii in zip(*np.nonzero(near)):
    p = Point(MX[jj, ii], MY[jj, ii]); onbeach[jj, ii] = min(a.distance(p) for a in arcs) < 26
beachy = ndi.binary_dilation(onbeach, iterations=2) & near
# woods: seen in Google's close picture behind the middle and south of the beach; grass hills to the north
lon, lat = LON0 + WX / KX, LAT0 - WY / KY
woods = land & (((lon > 177.0931) & (lon < 177.0986) & (lat < -17.6154) & (lat > -17.6189)) | crew | bush)
edge = ndi.gaussian_filter(np.random.default_rng(7).random(land.shape), 6) > 0.5      # a ragged edge to the woods
woods = (ndi.binary_dilation(woods, iterations=6) & edge & land) | (ndi.binary_erosion(woods, iterations=6))

kind = np.full(land.shape, 'W')
kind[~land & reef] = 'l'                                   # reef flat: pale, ankle deep
kind[~land & (dout <= 9)] = 'w'                            # the shallows at the water's edge: you can wade here
kind[land] = 'g'                                           # open grass hill
kind[land & woods] = 'f'                                   # forest
kind[land & camp & woods] = 'c'                            # the camp's own woods: palms, beach trees, clear floor
kind[land & (din < 6) & ~beachy] = 'r'                     # rocky shore at the headlands
kind[beachy & (din < 17)] = 's'                            # sand
kind[beachy & (din < 3)] = 'e'                             # wet sand
kind[pier & ~(land & (din > 4))] = 'p'                     # the pier: planks on posts

# heights, in metres: the 12 m grid, made smooth at 1 m, then the beach given its own gentle shape
g = np.array(H['rows'], float); gx = (WX - H['x0']) / 12 - 0.5; gy = (WY - H['y0']) / 12 - 0.5
hm = ndi.map_coordinates(g, [gy, gx], order=1, mode='nearest'); hm = ndi.gaussian_filter(hm, 4)
berm = np.clip(0.5 + din * 0.11, 0.5, 2.3)                 # sand climbs from the water to a low bank
hm = np.where(land, np.maximum(hm * np.clip((din - 10) / 30, 0, 1), berm), 0)
hm = ndi.gaussian_filter(hm, 1.2) * land
print('piece: %d m square; land %.0f%%; highest %.1f m; kinds' % (N, land.mean() * 100, hm.max()), {k: int((kind == k).sum()) for k in 'Wlwesrcfgp'})

rle = lambda s: __import__('re').sub(r'(.)\1*', lambda m: m.group(1) + str(len(m.group(0))), s)
rows = [rle(''.join(r)) for r in kind]
G4 = hm[2::4, 2::4]; b36 = lambda v: np.base_repr(int(v), 36).lower().rjust(2, '0')
hrows = [''.join(b36(round(v * 8)) for v in r) for r in G4]
loc = lambda x, y: [round((x / KX - LON0) * KX - X0, 1), round(N - ((LAT0 - y / KY) * KY - Y0), 1)]      # the tools' metres -> local i, j
zs = [dict(name=n, shape=[loc(x, y) for x, y in zone(k).simplify(2).exterior.coords]) for k, n in (('tavua_ne_landing', 'TAVUA: NORTH-EAST PIER'), ('tavua_ne_crew', 'TAVUA: CAMERA CAMP'), ('tavua_ne_camp', 'TAVUA: NORTH-EAST CAMP'), ('tavua_se_camp', 'TAVUA: SOUTH-EAST CAMP'), ('tavua_bush', 'TAVUA: THE BUSH'))]
start = loc(*ZN.m((177.0968, -17.61655)))
out = """/* iso_patch.js - STORY (Survivor, the isometric test). One small piece of the real set: the Tavua north-east camp
   beach and the ground behind it, %d m square, cut from the base truth (set_outlines, set_zones, set_heights).
   One cell is one metre. i runs east, j runs north. DO NOT EDIT BY HAND: tools/survivor_set/iso_patch.py draws it.
   The shoreline is from OpenStreetMap: (c) OpenStreetMap contributors.
     kinds  W deep sea  l reef flat  w shallows  e wet sand  s sand  r rocky shore  c camp woods  f forest  g grass hill  p pier
     rows   one string for each row of cells from j = 0 (south) up, squeezed: a letter and how many times it repeats
     high   heights on a grid of 4 m squares, two characters a square (base 36), in eighths of a metre */
window.ISO_PATCH = { n: %d, world: [%d, %d], start: %s,
 zones: %s,
 rows: %s,
 high: %s };
""" % (N, N, X0, Y0, json.dumps(start), json.dumps(zs), json.dumps(rows), json.dumps(hrows))
open('../../stories/survivor/iso/iso_patch.js', 'w').write(out); print('wrote iso_patch.js', len(out) // 1024, 'KB; start', start)
Image = __import__('PIL.Image', fromlist=['Image'])
COL = dict(W=(27, 63, 122), l=(63, 152, 176), w=(127, 199, 208), e=(205, 185, 138), s=(238, 214, 150), r=(130, 130, 130), c=(70, 150, 80), f=(31, 90, 48), g=(150, 190, 100), p=(122, 78, 50))
im = np.zeros(kind.shape + (3,), 'uint8')
for k, c in COL.items(): im[kind == k] = c
im = (im * np.clip(0.7 + hm[..., None] / 80, 0.7, 1.3)).clip(0, 255).astype('uint8')
Image.fromarray(im[::-1]).resize((800, 800), 0).save('/home/claude/shots/iso_patch_plan.png')
