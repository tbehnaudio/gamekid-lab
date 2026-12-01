"""Cuts one small piece out of the GAME WORLD for the isometric test: the Tavua north-east camp beach and the ground
behind it. It is built by the same pipeline as the top-down set (build_game.py: base truth + set_scale.json +
set_handmade.json), so a change of scale or new research moves both. The piece is pinned to a real spot (the camp),
not to tile numbers. Writes stories/survivor/iso/iso_patch.js.  Run in this folder:  python3 iso_patch.py [--check]"""
import json, os, re, sys, numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import substring
from scipy import ndimage as ndi
from skimage.draw import polygon as fill_poly
import build_game as BG, osm

K = 'tavua'; CAMP = (177.0968, -17.61655); MID = (177.0968, -17.6173); N = 260       # the camp fire (real spot); the middle of the piece (real spot); how many tiles square the piece is (a view size, not a scale)
game, R = BG.build(only=K, say=lambda *a: None); r = R[K]; SC = game['scale']; FR = game['islands'][K]['frame']; s = FR['size']; FL = SC['floors']
toG = lambda p: (FR['game_centre'][0] + (BG.bxy(p)[0] - FR['base_centre'][0]) * s, FR['game_centre'][1] + (BG.bxy(p)[1] - FR['base_centre'][1]) * s)
mx, my = toG(MID); X0, Y0 = round(mx - N / 2), round(my - N / 2)                         # the piece, in game tiles
a, b = Y0 - r['oy'], X0 - r['ox']; cut = lambda m: m[a:a + N, b:b + N][::-1]            # rows from the south up: j runs NORTH, so the sea (north-east) is at the bottom of an isometric screen
land, din, dout, hm, path, rock = (cut(r[k]) for k in ('land', 'din', 'dout', 'h', 'path', 'rock'))
jj, ii = np.mgrid[0:N, 0:N]; GX = X0 + ii + 0.5; GY = Y0 + (N - 1 - jj) + 0.5           # game tile of each cell
loc = lambda x, y: [round(x - X0, 1), round(N - (y - Y0), 1)]                            # game tile -> local i, j
def mask(pts):
    m = np.zeros((N, N), bool); x, y = np.array([loc(*p) for p in pts]).T; rr, cc = fill_poly(y - 0.5, x - 0.5, (N, N)); m[rr, cc] = True; return m
zone = lambda id: next(z for z in game['zones'] if z['id'] == id)
camp, crew, bush = (mask(zone(k)['shape']) for k in ('tavua_ne_camp', 'tavua_ne_crew', 'tavua_bush'))
reef = mask([toG(p) for p in BG.load('set_outlines.json')['reef'][K]])
# sizes that follow the island, but never fall below what a person needs (set_scale.json, floors)
BEACH = max(FL['beach_tiles'], 17 * s); WET = max(2, 3 * s); ROCKY = max(3, 6 * s); WADE = max(5, 9 * s); PIER = max(FL['pier_tiles'], 3.2 * s)
shore = Polygon(game['islands'][K]['shape']).exterior
def arc(p, q):                                                                           # the stretch of shoreline between two real spots (the shorter way round)
    d0, d1 = sorted((shore.project(Point(*toG(p))), shore.project(Point(*toG(q))))); one = substring(shore, d0, d1)
    return one if one.length <= shore.length / 2 else LineString(list(substring(shore, d1, shore.length).coords) + list(substring(shore, 0, d0).coords))
arcs = [arc((177.09522, -17.61468), (177.09846, -17.61727)), arc((177.10001, -17.61837), (177.09654, -17.62392))]   # sand only where the pictures show sand
near = land & (din < BEACH + 3); onbeach = np.zeros_like(land)
for j, i in zip(*np.nonzero(near)): onbeach[j, i] = min(q.distance(Point(GX[j, i], GY[j, i])) for q in arcs) < BEACH * 1.5
beachy = ndi.binary_dilation(onbeach, iterations=2) & near
pier = np.zeros_like(land); pl = LineString([toG(p) for p in osm.PIERS['tavua_ne']]).buffer(PIER / 2, cap_style=2); x, y = np.array([loc(*p) for p in pl.exterior.coords]).T; rr, cc = fill_poly(y - 0.5, x - 0.5, (N, N)); pier[rr, cc] = True
# woods: seen in the close picture behind the middle and south of the beach; grass hills to the north
BXr = FR['base_centre'][0] + (GX - FR['game_centre'][0]) / s; BYr = FR['base_centre'][1] + (GY - FR['game_centre'][1]) / s; lon = BG.LON0 + BXr / BG.KX; lat = BG.LAT0 - BYr / BG.KY
woods = land & (((lon > 177.0931) & (lon < 177.0986) & (lat < -17.6154) & (lat > -17.6189)) | crew | bush)
edge = ndi.gaussian_filter(np.random.default_rng(7).random(land.shape), 5) > 0.5         # a ragged edge to the woods
woods = (ndi.binary_dilation(woods, iterations=4) & edge & land) | ndi.binary_erosion(woods, iterations=4)

kind = np.full(land.shape, 'W')
kind[~land & reef] = 'l'                                   # reef flat: pale, ankle deep
kind[~land & (dout <= WADE)] = 'w'                         # the shallows at the water's edge: you can wade here
kind[land] = 'g'                                           # open grass hill
kind[land & woods] = 'f'                                   # forest
kind[land & camp & woods] = 'c'                            # the camp's own woods: palms, beach trees, clear floor
kind[land & (din < ROCKY) & ~beachy] = 'r'                 # rocky shore at the headlands
kind[beachy & (din < BEACH)] = 's'                         # sand
kind[beachy & (din < WET)] = 'e'                           # wet sand
kind[land & path & ~(beachy & (din < BEACH))] = 't'        # a trail (real or ours), cut into the hill by build_game.py
kind[land & rock] = 'r'                                    # a rock face we shaped (set_handmade.json)
kind[pier & ~(land & (din > 3))] = 'p'                     # the pier: planks on posts

hm = np.where(land, np.maximum(hm, np.clip(0.5 + din * 0.11, 0.5, 1.2) * (din < BEACH)), 0)   # the sand climbs from the water to a low bank
HC = 2; G4 = hm[HC // 2::HC, HC // 2::HC]; b36 = lambda v: np.base_repr(int(v), 36).lower().rjust(2, '0')
rows = [re.sub(r'(.)\1*', lambda m: m.group(1) + str(len(m.group(0))), ''.join(q)) for q in kind]
hrows = [''.join(b36(round(v * 8)) for v in q) for q in G4]
zs = [dict(name=n, shape=[loc(x, y) for x, y in zone(k)['shape']]) for k, n in (('tavua_ne_landing', 'TAVUA: NORTH-EAST PIER'), ('tavua_ne_crew', 'TAVUA: CAMERA CAMP'), ('tavua_ne_camp', 'TAVUA: NORTH-EAST CAMP'), ('tavua_se_camp', 'TAVUA: SOUTH-EAST CAMP'), ('tavua_bush', 'TAVUA: THE BUSH'))]
rocks = [[int(v) for v in loc(x + 0.5, y + 0.5)] for t in game['things'] if t['island'] == K for x, y in t.get('rocks', [])]
trails = [dict(id=t['id'], real=t['real'], points=[loc(x, y) for x, y in t['points']]) for t in game['trails'] if t['island'] == K and any(0 <= loc(x, y)[0] < N and 0 <= loc(x, y)[1] < N for x, y in t['points'])]
start = loc(*toG(CAMP))
out = """/* iso_patch.js - STORY (Survivor, the isometric test). One small piece of the real set AT GAME SCALE: the Tavua
   north-east camp beach and the ground behind it, %d tiles square (Tavua's size is %g of real). Cut from the game world
   (base truth + set_scale.json + set_handmade.json). One cell is one tile. i runs east, j runs north.
   DO NOT EDIT BY HAND: tools/survivor_set/iso_patch.py draws it (run tools/survivor_set/rebuild_game.sh).
   The shoreline is from OpenStreetMap: (c) OpenStreetMap contributors.
     kinds  W deep sea  l reef flat  w shallows  e wet sand  s sand  r rock  c camp woods  f forest  g grass hill  t trail  p pier
     rows   one string for each row of cells from j = 0 (south) up, squeezed: a letter and how many times it repeats
     high   heights on a grid of %d-tile squares, two characters a square (base 36), in eighths of a tile (one step is half a tile)
     rocks  rocks placed by hand.  trails: the trails that cross the piece (real: false is one we made up) */
window.ISO_PATCH = { n: %d, hcell: %d, world: [%d, %d], size: %g, start: %s,
 zones: %s,
 trails: %s,
 rocks: %s,
 rows: %s,
 high: %s };
""" % (N, s, HC, N, HC, X0, Y0, s, json.dumps(start), json.dumps(zs), json.dumps(trails), json.dumps(rocks), json.dumps(rows), json.dumps(hrows))
f = os.path.join(BG.DIR, 'iso', 'iso_patch.js')
if '--check' in sys.argv:
    same = os.path.exists(f) and open(f).read() == out; print('OK: iso_patch.js is up to date.' if same else 'STALE: run python3 iso_patch.py'); sys.exit(0 if same else 1)
open(f, 'w').write(out)
print('wrote iso_patch.js: %d tiles square at game tile %d, %d; land %.0f%%; highest %.1f tiles; start %s; kinds' % (N, X0, Y0, land.mean() * 100, hm.max(), start), {k: int((kind == k).sum()) for k in 'Wlwesrcfgtp'})
if len(sys.argv) > 1 and not sys.argv[1].startswith('-'):
    from PIL import Image
    COL = dict(W=(27, 63, 122), l=(63, 152, 176), w=(127, 199, 208), e=(205, 185, 138), s=(238, 214, 150), r=(130, 130, 130), c=(70, 150, 80), f=(31, 90, 48), g=(150, 190, 100), p=(122, 78, 50), t=(200, 130, 70))
    im = np.zeros(kind.shape + (3,), 'uint8')
    for k, c in COL.items(): im[kind == k] = c
    im = (im * np.clip(0.75 + hm[..., None] / 40, 0.75, 1.3)).clip(0, 255).astype('uint8'); Image.fromarray(im[::-1]).resize((780, 780), 0).save(sys.argv[1])
