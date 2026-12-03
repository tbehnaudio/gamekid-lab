"""Final best-guess zones: give every zone its boundary in the game, and lay the whole set out at game scale.
Writes set_zones.json (final), set_world.json (everything in tiles) and a preview picture."""
import json, math
import zones as ZN
from zones import Z, LAND, KX, KY, CALLS, RULES, SOURCES, OPEN
from shapely.ops import unary_union
from shapely.geometry import Polygon, LineString, Point
from PIL import Image, ImageDraw, ImageFont

M_PER_TILE = 1.0                                  # THE SCALE: one tile is one metre
LON0, LAT0 = 177.0200, -17.5780                   # north-west corner of the world
W_T = round((177.2000 - LON0) * KX / M_PER_TILE); H_T = round((LAT0 - (-17.7720)) * KY / M_PER_TILE)   # east and south edges moved out for Malolo (2026-12-03; were 177.138 E, 17.692 S)
WALK, RUN = 6.15, 10.25                           # tiles a second (the engine's walk; a run is 5/3 of it)
tile = lambda x, y: (round((x / KX - LON0) * KX / M_PER_TILE), round((LAT0 - y / KY) * KY / M_PER_TILE))   # metres -> tile

EDGE = {  # what marks the edge of each kind of zone in the game
 'camp': 'Rocky point or headland at each end of the beach. Thick bush behind. An OFF LIMITS sign on the crew path. Sea in front.',
 'crew': 'Hidden in bush. OFF LIMITS sign. Players cannot enter.',
 'landing': 'The pier or the boat mark. Stepping on it calls the boat.',
 'tribal': 'A walled set. One way in, from its landing. Open only on a Tribal night.',
 'arena': 'Rope line and flags. Open only when a challenge is on.',
 'reward': 'A fenced garden. Open only to reward winners.',
 'twist': 'Sea all round, or headlands at each end of the beach. Reached only by boat.',
 'marooning': 'Headlands and sea. Reached only by boat.',
 'base': 'Resort fence. Not in play.', 'local': 'Village fence. Not in play.',
 'closed': 'A fence from shore to shore, with gates and guard huts.', 'guard': 'A hut and a gate.',
 'wild': 'Bush too thick to cross.',
 'jury': 'Resort fence. Jurors only; they leave only by boat, for Tribal.'}

used = ['mana', 'tavua', 'monuriki', 'monu', 'yanuya', 'yadua', 'malolo']
ring = unary_union([LAND[k] for k in used if k != 'malolo']).buffer(1852, 16).simplify(40)          # the 1 nautical mile no-boat line (the notices name the filming islands; Malolo is not one)
fence = LineString([ZN.m(p) for p in [(177.1089, -17.6712), (177.1093, -17.6743), (177.1103, -17.6767), (177.1104, -17.6777)]])

ll = lambda g: [[round(x / KX, 5), round(y / KY, 5)] for x, y in g.exterior.coords][:-1]
zs, wz = [], []
for z in Z:
    g = z['_g']; c = g.representative_point(); b = g.bounds
    rec = {k: v for k, v in z.items() if k != '_g'} | ({'call': CALLS[z['id']]} if z['id'] in CALLS else {}) | dict(boundary=EDGE[z['kind']],
        at=[round(c.x / KX, 5), round(c.y / KY, 5)], size_m=[round(b[2] - b[0]), round(b[3] - b[1])], area_m2=round(g.area), perimeter_m=round(g.length), shape=ll(g))
    zs.append(rec)
    x0, y0 = tile(b[0], b[3]); x1, y1 = tile(b[2], b[1])
    wz.append(dict(id=z['id'], island=z['island'], kind=z['kind'], name=z['name'], box=[x0, y0, x1, y1], size=[x1 - x0, y1 - y0], walk_across_s=round(max(x1 - x0, y1 - y0) / WALK),
                   shape=[list(tile(x, y)) for x, y in g.simplify(2).exterior.coords][:-1]))
data = dict(status='FINAL BEST GUESS, 2026-12-01 (Tom: call it our best guess and finalize). Change by editing the research tools, not by hand.',
            note='Zones for the sets and arenas on the real islands. Longitude, latitude. See SET_RESEARCH.md sections 9 to 13. trust: official > seen > mapped > reported > fan-located > worked out > best guess > not checked. edge: how the outline was drawn. call: a choice we made where the evidence runs out. boundary: what marks the edge in the game. Shapes from OpenStreetMap: (c) OpenStreetMap contributors.',
            rules=RULES, not_placed=OPEN, sources=SOURCES, no_boat_line=[ll(g) for g in (ring.geoms if ring.geom_type == 'MultiPolygon' else [ring])],
            mana_fence=[[round(x / KX, 5), round(y / KY, 5)] for x, y in fence.coords], zones=zs)
json.dump(data, open('set_zones.json', 'w'), indent=0)

isl = {}
for k in used:
    b = LAND[k].bounds; x0, y0 = tile(b[0], b[3]); x1, y1 = tile(b[2], b[1])
    isl[k] = dict(box=[x0, y0, x1, y1], size=[x1 - x0, y1 - y0], walk_across_s=round(max(x1 - x0, y1 - y0) / WALK), run_across_s=round(max(x1 - x0, y1 - y0) / RUN), shore_tiles=round(LAND[k].length / M_PER_TILE),
                  shape=[list(tile(x, y)) for x, y in LAND[k].simplify(4).exterior.coords][:-1])
cen = {k: LAND[k].centroid for k in used}
trips = {a + '>' + b: round(cen[a].distance(cen[b]) / M_PER_TILE) for a in used for b in used if a < b}
world = dict(note='The real set laid out at game scale. One tile is %g m. x runs east, y runs south, from the north-west corner at %g E, %g S.' % (M_PER_TILE, LON0, -LAT0),
             m_per_tile=M_PER_TILE, origin=[LON0, LAT0], size=[W_T, H_T], walk_tiles_s=WALK, run_tiles_s=RUN, islands=isl, boat_trips_tiles=trips, zones=wz,
             no_boat_line=[[list(tile(x, y)) for x, y in g.exterior.coords] for g in (ring.geoms if ring.geom_type == 'MultiPolygon' else [ring])], mana_fence=[list(tile(x, y)) for x, y in fence.coords])
json.dump(world, open('set_world.json', 'w'))
print('world', W_T, 'x', H_T, 'tiles')
for k, v in isl.items(): print(f"{k:9s} {v['size'][0]:5d} x {v['size'][1]:5d} tiles  walk across {v['walk_across_s']//60}:{v['walk_across_s']%60:02d}  run {v['run_across_s']//60}:{v['run_across_s']%60:02d}  shore {v['shore_tiles']} tiles = {round(v['shore_tiles']/WALK/60)} min walk")
for k in ['mana>tavua', 'monuriki>tavua', 'mana>monuriki', 'mana>yadua', 'monu>monuriki', 'tavua>yadua', 'malolo>mana']: print(k, trips[k], 'tiles')

# ---------- the preview: the whole world, 8 m to a dot, in the game's flat colours ----------
S = 8; im = Image.new('RGB', (W_T // S, H_T // S), (24, 60, 120)); d = ImageDraw.Draw(im)
T = lambda g: [(x / S, y / S) for x, y in (tile(px, py) for px, py in g.exterior.coords)]
reef = json.load(open('set_outlines.json'))['reef']                                # traced, and Malolo's from the map
for k, pts in reef.items(): d.polygon([(tx / S, ty / S) for tx, ty in (tile(*ZN.m(p)) for p in pts)], fill=(64, 150, 170))
for k, g in LAND.items():
    d.polygon(T(g.buffer(14)), fill=(238, 214, 150)); d.polygon(T(g.buffer(-10)) if g.buffer(-10).geom_type == 'Polygon' else T(g), fill=(60, 140, 70))
COL = dict(camp=(255, 120, 40), crew=(120, 120, 130), landing=(255, 255, 255), tribal=(200, 60, 255), arena=(255, 220, 40), twist=(255, 90, 160), marooning=(60, 230, 240), base=(70, 130, 255), local=(150, 110, 70), wild=(20, 90, 40), reward=(255, 150, 210), guard=(0, 0, 0), closed=None, jury=(170, 90, 255))
for z in sorted(Z, key=lambda z: -z['_g'].area):
    c = COL[z['kind']]
    if c: d.polygon(T(z['_g']), fill=c, outline=(0, 0, 0))
d.line([(x / S, y / S) for x, y in world['mana_fence']], fill=(255, 40, 40), width=2)
for r in world['no_boat_line']:
    ringline = LineString([(x / S, y / S) for x, y in r])
    for i in range(0, int(ringline.length), 14):
        p = ringline.interpolate(i); d.rectangle((p.x - 1, p.y - 1, p.x + 1, p.y + 1), fill=(255, 255, 255))
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
for k, v in isl.items():
    x0, y0, x1, y1 = [t / S for t in v['box']]
    d.text(((x0 + x1) / 2, y1 + 16), '%s  %d x %d tiles' % (k.upper(), *v['size']), font=F(20), fill=(255, 255, 255), anchor='mt', stroke_width=3, stroke_fill=(0, 0, 0))
d.text((14, 12), 'THE SET AT GAME SCALE: 1 tile = 1 m. World %s x %s tiles. This picture: 1 dot = 8 tiles.' % (f'{W_T:,}', f'{H_T:,}'), font=F(22), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
d.line([(20, im.size[1] - 30), (20 + 1000 / S, im.size[1] - 30)], fill=(255, 255, 255), width=4); d.text((20, im.size[1] - 58), '1,000 tiles = 1 km = 2:43 walk, 1:38 run', font=F(18), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
im.save('world_preview.png'); print(im.size)
