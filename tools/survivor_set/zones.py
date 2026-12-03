"""Block out the zones for the sets and arenas on the real islands (pass 2).
Shorelines, beaches, piers, paths: OpenStreetMap (osm.py) where it has them, else the satellite trace (set_outlines.json).
Writes set_zones.json; zones_view.py draws them over the satellite pictures."""
import json
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity
import osm

KX, KY = 106100.0, 110600.0
BOX = {'monuriki': (177.0265, -17.6175, 177.0435, -17.6035), 'mana': (177.0890, -17.6889, 177.1230, -17.6621), 'tavua': (177.0768, -17.6288, 177.1068, -17.6052),
       'monu': (177.0298, -17.6052, 177.0518, -17.5878), 'yanuya': (177.0425, -17.6051, 177.0745, -17.5799), 'yadua': (177.1176, -17.6355, 177.1336, -17.6229)}
m = lambda p: (p[0] * KX, p[1] * KY)
poly = lambda pts: Polygon([m(p) for p in pts]).buffer(0)
TRACED = json.load(open('set_outlines_traced.json'))
LAND = {k: poly(v) for k, v in TRACED['land'].items()}
LAND.update({k: poly(osm.dec(s)) for k, s in osm.COAST.items()})           # the map's shoreline wins where we have it
LAND_FROM = {k: ('OpenStreetMap' if k in osm.COAST else 'satellite trace') for k in LAND}
BEACH = {k: poly(osm.dec(s)) for k, s in osm.BEACH.items()}
P = lambda lon, lat: Point(m((lon, lat)))
circ = lambda lon, lat, r: P(lon, lat).buffer(r, 24)
rect = lambda lo0, la0, lo1, la1: box(*m((min(lo0, lo1), min(la0, la1))), *m((max(lo0, lo1), max(la0, la1))))
line = lambda pts: LineString([m(p) for p in pts])
strip = lambda isl, d: LAND[isl].difference(LAND[isl].buffer(-d))
def shore(isl, a, b):
    """The stretch of an island's shoreline between two points (the shorter way round)."""
    ring = LAND[isl].exterior; da, db = ring.project(P(*a)), ring.project(P(*b)); lo, hi = sorted((da, db)); n = 60
    one = [ring.interpolate(lo + (hi - lo) * i / n) for i in range(n + 1)]
    two = [ring.interpolate((hi + (ring.length - hi + lo) * i / n) % ring.length) for i in range(n + 1)]
    return LineString(one if hi - lo <= ring.length / 2 else two)

CAMP_DEPTH = 95      # metres of ground behind the beach that count as camp. A working number: nobody has published one.
Z = []
def zone(id, isl, name, kind, trust, shape, why, edge, play='', src=()):
    if shape.geom_type in ('MultiPolygon', 'GeometryCollection'): shape = max([g for g in shape.geoms if g.geom_type == 'Polygon'], key=lambda g: g.area)
    Z.append(dict(id=id, island=isl, name=name, kind=kind, trust=trust, why=why, edge=edge, play=play, sources=list(src), _g=shape.simplify(3)))

def camp(pre, isl, name, front, trust, why, pier, pier_trust, back, src, front_len, depth=None):
    global CAMP_DEPTH; keep = CAMP_DEPTH; CAMP_DEPTH = depth or keep
    tribe = unary_union([front.buffer(CAMP_DEPTH).intersection(LAND[isl]), front.buffer(14)])
    for z in Z:
        if z['island'] == isl and z['kind'] == 'camp': tribe = tribe.difference(z['_g'].buffer(25))
    zone(pre + '_camp', isl, name, 'camp', trust, tribe, why,
         'Shore: %s. Ends of the beach: %s. Depth behind the beach (%d m): a working number.' % (LAND_FROM[isl], front_len, CAMP_DEPTH),
         'Tribe lives here. Shelter, fire, well, tree mail. The edge of this patch is as far as a player may walk.', src)
    if back is None: CAMP_DEPTH = keep; return
    crew = circ(back[0], back[1], 125).intersection(LAND[isl].buffer(-(CAMP_DEPTH + 10))).difference(tribe.buffer(10))
    crew = crew.buffer(-12).buffer(24).buffer(-12)
    zone(pre + '_crew', isl, name + ': camera camp', 'crew', 'best guess', crew, 'Reported: the crew patch is hidden, down a path the tribe may not take. Nobody has published where.',
         'A guess. Put behind the beach.', 'Off limits to players. A sign on the path.', ('people', 'fame10', 'realityblurred'))
    if pier is None: CAMP_DEPTH = keep; return
    g = line(pier).buffer(9) if isinstance(pier[0], (list, tuple)) else P(*pier).buffer(20)
    CAMP_DEPTH = keep
    zone(pre + '_landing', isl, name + ': boat landing', 'landing', pier_trust, g, 'The map has a pier here.' if pier_trust == 'mapped' else 'No pier is mapped. Put at the end of the beach, where the reef flat is narrowest.',
         'Mapped pier, drawn 18 m wide.' if pier_trust == 'mapped' else 'A guess.', 'The boat to challenges and Tribal leaves from here.', ('osm',))

# ---------------- Tavua ----------------
ne = shore('tavua', (177.09522, -17.61468), (177.09846, -17.61727)); se_all = shore('tavua', (177.10001, -17.61837), (177.09654, -17.62392)); se = shore('tavua', (177.09825, -17.62067), (177.09654, -17.62370)); so = shore('tavua', (177.08813, -17.62307), (177.09231, -17.62484))
camp('tavua_ne', 'tavua', 'North-east beach camp', ne, 'official', 'The maritime notices close Tavua\'s north-east to south-east side for the shoot. A location guide pins Survivor 50\'s Cila camp on this beach, at the foot of the mapped pier. Google\'s picture shows the pier line and woods behind the beach.',
     osm.PIERS['tavua_ne'], 'mapped', (177.0958, -17.6166), ('msaf2024', 'msaf2026', 'atlas'), 'seen in the picture; the curved beach is %d m long' % ne.length)
camp('tavua_se', 'tavua', 'South-east beach camp', se, 'official', 'Same notices. Google Maps has a "Survivor Camp Area" pin here. The picture shows the only woods on this shore right behind the pin, and a pier line in the water.',
     osm.PIERS['tavua_se'], 'mapped', (177.0970, -17.6212), ('msaf2024', 'msaf2026', 'atlas'), 'the wooded stretch, %d m of a %d m beach, seen in Google\'s picture' % (se.length, se_all.length))
camp('tavua_s', 'tavua', 'South beach camp', so, 'mapped', 'Google Maps has a "Survivor Camp Area 3" pin here, and the location guide uses that pin for Survivor 50\'s Kalo camp (its words say "south-eastern shore"). Thick forest behind, as described. Not on the side the maritime notices name.',
     None, 'best guess', None, ('gmaps', 'atlas'), 'seen in Google\'s picture; %d m of a beach about 880 m long' % so.length)
zone('tavua_s_clearing', 'tavua', 'South beach: clearing in the forest', 'crew', 'seen', circ(177.08916, -17.62149, 38), 'A cut clearing about 58 m by 44 m in the forest, 130 m behind the south beach. What it is for is not known; a camera camp or a helicopter pad would fit.',
     'Seen in Google\'s picture. Drawn as a 38 m circle.', 'Off limits to players.', ('gmaps',))
zone('tavua_bush', 'tavua', 'The bush between the camps', 'wild', 'reported', LAND['tavua'].buffer(-(CAMP_DEPTH + 5)).intersection(circ(177.0962, -17.6188, 215)).difference(unary_union([z['_g'] for z in Z]).buffer(8)),
     'Reported: thick jungle keeps the two tribes apart. The beaches\' near ends are %d m apart round the point.' % shore('tavua', (177.09846, -17.61727), (177.10001, -17.61837)).length,
     'A patch drawn between the two camps. No real edge.', 'Too thick to cross. A good place to hide things at its edge.', ('atlas',))
zone('tavua_village', 'tavua', 'West shore settlement', 'local', 'mapped', rect(177.0860, -17.6163, 177.0887, -17.6126).intersection(LAND['tavua']), '115 buildings on the map, a mapped housing area 236 m by 380 m. The notices close only the east side.',
     'Mapped housing area.', 'Not in play. A wall of bush, or left off.', ('osm', 'msaf2026'))

# ---------------- Monuriki ----------------
sw = BEACH['monuriki_sw']
tribe_front = sw.exterior
camp('monuriki', 'monuriki', 'South-west beach camp', sw, 'fan-located', 'Survivor 50: Vatu (a location guide pins it at the west corner of this beach). Season 39: Lairo. Season 38: Manu. The long beach facing the reef flat, between two mapped rock points.',
     (177.0339, -17.6117), 'best guess', (177.0322, -17.6100), ('purplerock', 'atlas', 'wiki38', 'msaf2026'), 'mapped beach, 436 m by 227 m, 13,700 sq m of sand')
zone('monuriki_point', 'monuriki', 'East sand point', 'marooning', 'fan-located', unary_union([BEACH['monuriki_e'], BEACH['monuriki_e'].buffer(35).intersection(LAND['monuriki'])]),
     'The film beach. Season 33 marooning, and the walk with torches. Survivor 50\'s first scene was shot at this island. Tours land here; two shelters and a "Beach track" are mapped.',
     'Mapped beach, 305 m by 246 m, 20,000 sq m of sand, plus 35 m of ground behind.', 'Opening scene. Torch walk cut scene.', ('purplerock', 'aol50', 'osm'))

# ---------------- Monu, Yanuya, Yadua, the sandbank ----------------
zone('monu_east', 'monu', 'Long east beach', 'twist', 'official', shore('monu', (177.04546, -17.59865), (177.04613, -17.59328)).buffer(70).intersection(LAND['monu'].buffer(12)),
     'The 2024 maritime notice closes Monu\'s east side. A location guide pins Survivor 50\'s day-four game on this beach. Rumour: Ghost Island was on Monu.',
     'Shore from the map. Google\'s close picture shows about 610 m of plain beach, nothing built. 70 m deep is our call.', 'A journey or twist island. A one-off challenge beach.', ('msaf2024', 'atlas', 'purplerock'))
camp('monu_sw', 'monu', 'South-west beach camp', shore('monu', (177.03774, -17.59605), (177.03918, -17.59895)), 'mapped', 'Google Maps has a "Survivor Camp Area 2" pin here. A fan who circled Monu thought its southern beaches could be camps. Which seasons is not known.',
     None, 'best guess', None, ('gmaps', 'purplerock'), 'seen in Google\'s picture, about 355 m, steep forest behind', depth=70)
zone('monu_ne', 'monu', 'North-east beach', 'twist', 'fan-located', unary_union([BEACH['monu_ne'], BEACH['monu_ne'].buffer(45).intersection(LAND['monu'])]),
     'A fan who circled the island thinks this was Island of the Idols: the cliff and a lone rock match the show. He could not land.', 'Mapped beach, 126 m by 134 m, plus 45 m behind.', 'Island of the Idols, or Exile.', ('purplerock',))
zone('yanuya_west', 'yanuya', 'West beach', 'twist', 'official', line([(177.0500, -17.5876), (177.0528, -17.5897), (177.0576, -17.5927)]).buffer(75).intersection(LAND['yanuya'].buffer(15)),
     'The 2026 notice closes Yanuya\'s west side; the 2023 one named Yanuya. What is filmed here is not said. The rest of the island is a village of 188 buildings.',
     'Google\'s close picture shows about 1 km of beach with open grass behind, nothing built. 75 m deep is our call.', 'Open. A spare beach: Exile, a journey, or a third camp.', ('msaf2023', 'msaf2026'))
zone('yadua', 'yadua', 'Yadua (Nautanivono)', 'twist', 'official', LAND['yadua'], 'In every maritime notice from 2023 to 2026. Edge of Extinction (seasons 38 and 40) is placed here by two fan sources; one press report puts it on Monuriki instead.',
     'The whole islet, shore from the map: 355 m by 513 m.', 'Edge of Extinction, or Exile.', ('msaf2023', 'msaf2024', 'msaf2025', 'msaf2026', 'wikiEoE', 'tvinsider'))
zone('yadua_spit', 'yadua', 'Yadua: the sand triangle', 'marooning', 'seen', circ(177.1262, -17.6300, 95).intersection(LAND['yadua'].buffer(45)).difference(LAND['yadua'].buffer(-25)), 'A location guide says Survivor 50\'s landing and several games were on a white triangle of sand on Yadua. Its map pin is this Yadua. Another report has the first scene at Monuriki. Not settled.',
     'Seen in Google\'s picture: a white triangle of sand about 200 m by 145 m at the south-west corner.', 'A second marooning beach.', ('atlas', 'aol50'))
zone('sandbank', 'mana', 'The sandbank east of Mana', 'twist', 'worked out', poly(osm.dec(osm.SANDBANK)), 'The 2023 notice lists "Nuku" (sand), and a Fiji travel guide lists "Mana Island Sandbank" as a filming place. This mapped sandbank, 1.6 km east of Mana, is the likely one.',
     'Mapped sand, 128 m by 140 m. It moves with the tide.', 'A reward picnic, a journey stop, or a duel.', ('msaf2023', 'pocketguide', 'osm'))

# ---------------- Malolo: Ponderosa (added 2026-12-03) ----------------
# Tom: the jury goes "wherever we find out that they go in the actual show". Ponderosa has moved between resorts; the
# latest report (Reality Blurred, January 2026) puts it at the Malolo Island Resort, on the island's west tip.
pond = Polygon([m(p) for p in [(177.14524, -17.74087), (177.14764, -17.74114), (177.14849, -17.74249), (177.14892, -17.74385), (177.15005, -17.74507),
                               (177.14920, -17.74575), (177.14736, -17.74453), (177.14567, -17.74277)]]).intersection(LAND['malolo'].buffer(30))
zone('malolo_ponderosa', 'malolo', 'Ponderosa (Malolo Island Resort)', 'jury', 'reported', pond,
     'Ponderosa is where voted-out players stay; the jury lives there until the final Tribal. Reported at the Malolo Island Resort for seasons 41 and 42 and again in January 2026 (seasons 43 to 46 used a resort on Viti Levu, 47 and 48 another). The resort fills the west tip of Malolo: its mapped hotel, two pools, a row of beach bures and its jetty.',
     'Drawn round the mapped resort buildings and pools on the satellite picture, out to the beach.', 'Jurors live here between Tribal Councils. They roam the resort and leave only by boat, for Tribal.', ('rbpond', 'osm'))
zone('malolo_jetty', 'malolo', 'Ponderosa jetty', 'landing', 'mapped', line(osm.PIERS['malolo_resort']).buffer(9), 'The mapped jetty at the resort, 46 m long.', 'Mapped.', 'The jury boat to Tribal Council leaves from here.', ('osm',))
zone('malolo_closed', 'malolo', 'The rest of Malolo', 'closed', 'worked out', LAND['malolo'].difference(pond.buffer(40)),
     'Malolo is the largest of the Mamanuca Islands: two villages (Yaro and Solevu) and four other resorts (Likuliku, Six Senses, Funky Fish, Tropica) share it. None of it is part of the show.',
     'The island\'s mapped shore, less the resort.', 'Not in play. The resort fence is the edge of the world for a juror.', ('osm', 'wikimalolo'))

# ---------------- Mana ----------------
east = unary_union([rect(177.1087, -17.6747, 177.1300, -17.6600), rect(177.1103, -17.6900, 177.1300, -17.6747)]).intersection(LAND['mana'])
grass = poly(osm.dec(osm.GRASS_MANA))
zone('mana_closed', 'mana', 'The closed east side', 'closed', 'reported', east, 'Shut to everyone while the show shoots (a local guide). The west end has sets too, and the resort is booked out, so in practice the whole island is the show\'s. A visitor found a padlocked gate and barbed wire across the path in. The mapped open grassland (37 hectares) starts within about 100 m of this line.',
     'The line is from Tom\'s map. The real fence line is not published.', 'Players only come here by boat, for a challenge or Tribal.', ('purplerock', 'liebke5', 'tripforum', 'osm'))
zone('mana_tribal_west', 'mana', 'Tribal Council (west end)', 'tribal', 'seen', circ(177.09482, -17.67235, 55).intersection(LAND['mana'].buffer(10)),
     'Google Maps has "Survivor Tribal Council" and "Survivor Tribal Set" pins here. Google\'s picture shows a structure in the trees with curved boardwalks running up from the beach, just north of the chapel. A visitor found the clearing by the church.',
     'The structure and its walkways cover about 70 m by 85 m in the picture. Drawn as a 55 m circle.', 'Tribal Council.', ('gmaps', 'liebke2'))
zone('mana_tribal', 'mana', 'The oval (south-east end)', 'tribal', 'seen', affinity.scale(circ(177.11723, -17.67873, 1), 24, 35).intersection(LAND['mana']),
     'An oval bare clearing, 40 m by 62 m, with rows of small fittings, beside the east beach. Google\'s pin calls it "Survivor Challenge"; a location guide says it is the Survivor 50 Tribal Council. A local guide (2019) said Tribal moved between the tips of this end.',
     'Measured from Google\'s close picture, plus a few metres.', 'A second Tribal, the final Tribal, or a challenge ring.', ('gmaps', 'atlas', 'purplerock'))
for nm, (x, y), (w, h), rot in [('a', (417, 400), (33, 73), -22), ('b', (638, 405), (25, 62), 4), ('c', (195, 245), (50, 40), 35)]:
    lon, lat = (177.1158 + (x - 400) * 0.727 / 106100, -17.6797 - (y - 300) * 0.727 / 110600); cx, cy = m((lon, lat))
    zone('mana_pad_' + nm, 'mana', 'Challenge pad ' + nm.upper(), 'arena', 'seen', affinity.rotate(box(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), rot),
         'A built pad with rows of fittings, %d m by %d m, seen in Google\'s close picture.' % (w, h) + (' Google\'s "Survivor Mamanuca Challenge Arena" pin is on it.' if nm == 'c' else ''), 'Measured from the picture.', 'A challenge arena.', ('gmaps',))
gp = lambda x, y: (177.1158 + (x - 400) * 0.727 / 106100, -17.6797 - (y - 300) * 0.727 / 110600)        # a dot in Google's close picture of the south-east end -> lon, lat
zone('mana_field', 'mana', 'Challenge field', 'arena', 'seen', poly([gp(*p) for p in [(300, 110), (560, 100), (680, 200), (700, 330), (690, 470), (600, 560), (470, 560), (420, 470), (300, 330), (250, 250), (230, 180)]]).intersection(LAND['mana']),
     'The flat mown ground at the south-east end, ringed by trees along the shore. The three built pads and the oval sit in it, and a trail runs in from the west. This, not the hill, is the field beside the challenge beach.',
     'Traced from Google\'s close picture: about 330 m by 335 m.', 'Land challenges. Each pad is one arena.', ('gmaps', 'purplerock', 'liebke5'))
zone('mana_hill', 'mana', 'Cross Viewpoint hill', 'wild', 'seen', rect(177.1122, -17.6757, 177.1153, -17.6778).intersection(LAND['mana'].buffer(-45)),
     'Open grass and scrub on a hill, with a track to a lookout. The first map had the challenge field here; the close picture shows no flat ground or hollows.',
     'A box on the hill. No real edge.', 'A hill climb, a lookout, or a place to hide something.', ('gmaps',))
zone('mana_beach', 'mana', 'Challenge beach', 'arena', 'mapped', circ(177.1133, -17.6792, 185).intersection(unary_union([BEACH['mana_se'].buffer(22), poly(osm.dec(osm.SCRUB_MANA)), LAND['mana'].buffer(90).difference(LAND['mana'])])),
     'Many beach challenges were on one beach beside the field. A pier and a path down to it are mapped. A visitor found a big cleared patch by the water. Google\'s "Challenge Arena" pin is on it, and its picture shows a dock with boats.',
     'The mapped beach and the scrub behind it, within 185 m of the pier, and 90 m of water.', 'Beach and shallow-water challenges. Tribes land at the pier.', ('purplerock', 'liebke2', 'osm'))
zone('mana_reef', 'mana', 'Butterfly Reef', 'arena', 'fan-located', circ(177.1160, -17.6727, 200).difference(LAND['mana'].buffer(25)), 'Off the north-east shore; took many shallow-water challenges (local guide).',
     'A 200 m circle in the water. Soft: the reef is not on the map by name.', 'Water challenges.', ('purplerock',))
zone('mana_north', 'mana', 'North point set', 'arena', 'mapped', circ(177.10909, -17.67232, 60).intersection(LAND['mana']), 'The first map placed a "Survivor set" point here from a published coordinate, and quotes a sailor who hiked in and found a ring-shaped clearing and a field cut from the scrub. Not rechecked in this research.',
     'A 60 m circle on the point.', 'A spare arena.')
zone('mana_pier_n', 'mana', 'North pier', 'landing', 'mapped', line(osm.PIERS['mana_n']).buffer(9), 'A mapped pier inside the closed side, 169 m long.', 'Mapped.', 'Crew boats.', ('osm',))
zone('mana_pier_se', 'mana', 'Challenge beach pier', 'landing', 'mapped', line(osm.PIERS['mana_se']).buffer(9), 'A mapped pier on the challenge beach, 103 m long.', 'Mapped.', 'Where tribes come ashore for a challenge.', ('osm',))
zone('mana_base', 'mana', 'Resort: base camp', 'base', 'reported', rect(177.1018, -17.6707, 177.1082, -17.6749).intersection(LAND['mana']), 'Press reports call Mana "base camp": hundreds of crew live here and the resort is booked out for the shoot. 176 buildings on the map.',
     'A box round the mapped resort buildings.', 'Not in play. Could be the host\'s home screen.', ('tvline', 'insidesurvivor', 'tvinsider', 'osm'))
zone('mana_village', 'mana', 'Village', 'local', 'mapped', rect(177.1062, -17.6750, 177.1102, -17.6784).intersection(LAND['mana']).difference(east), '137 buildings on the map. Villagers reuse set materials.', 'A box round the mapped buildings.', 'Not in play.', ('osm', 'purplerock'))
zone('mana_airstrip', 'mana', 'Airstrip: production yard', 'base', 'seen', line([(177.09653, -17.6707), (177.1002, -17.67463)]).buffer(22), 'Mapped runway, 575 m. Google\'s picture shows the south half lined with big sheds, tents and containers. A visitor saw barrels under old challenge platforms beside it.',
     'Mapped runway, drawn 44 m wide.', 'Not in play.', ('osm', 'dailydot', 'liebke2'))
zone('mana_beach_nw', 'mana', 'Beach challenge (north shore, west end)', 'arena', 'mapped', circ(177.09665, -17.67037, 65).intersection(strip('mana', 60)), 'Google Maps has a "Survivor Beach Challenge" pin here. Tom\'s map had endurance stations on this shore.', 'A 65 m circle on the beach. Soft.', 'Beach challenges.', ('gmaps',))
zone('mana_sanctuary', 'mana', 'The Sanctuary', 'reward', 'mapped', circ(177.09778, -17.67075, 45).intersection(LAND['mana'].buffer(8)), 'Google Maps has a "Survivor Sanctuary" pin here, on the north beach by the top of the airstrip. (Tom\'s map had it at the south-west tip, where Google has the mountain view instead.)', 'A 45 m circle. No size is published.', 'Reward meals.', ('gmaps',))
zone('mana_mountain', 'mana', 'Mountain challenge view', 'arena', 'mapped', circ(177.09743, -17.67523, 50).intersection(LAND['mana']), 'Google Maps has a "Survivor Mountain Challenge View" pin on the south-west hill.', 'A 50 m circle. Soft.', 'A hilltop challenge or a lookout.', ('gmaps',))
zone('mana_helipad', 'mana', 'Helipad', 'landing', 'mapped', circ(177.11492, -17.67612, 22).intersection(LAND['mana'].buffer(10)), 'Google Maps has "Mana Island Helipad" on the east shore, inside the closed side.', 'A point.', 'Where a reward flight leaves from.', ('gmaps',))
for i, (lon, lat, why) in enumerate([(177.1089, -17.6712, 'where the line meets the north shore'), (177.1093, -17.6743, 'where the mapped path from the village crosses the line'), (177.1103, -17.6767, 'where the mapped south path crosses the line')]):
    zone('mana_gate_%d' % (i + 1), 'mana', 'Gate or guard hut', 'guard', 'worked out', P(lon, lat).buffer(14), 'Reported: guard huts around the closed side, and a padlocked gate on the path in. Put ' + why + '.', 'A point.', 'The edge of the world for anyone on foot.', ('purplerock', 'liebke5', 'osm'))

CALLS = {
 'malolo_ponderosa': 'Our call: Ponderosa is the Malolo Island Resort, the latest reported spot. It has moved between resorts before, and production keeps it quiet.',
 'malolo_closed': 'Our call: only the resort is in play on Malolo.',
 'mana_tribal_west': 'Our call: this is THE Tribal Council. It is the only site where a set is seen standing.',
 'mana_tribal': 'Our call: the final Tribal Council, and the fire-making ring. (A location guide says Survivor 50 held Tribal here.)',
 'tavua_s_camp': 'Our call: Kalo\'s beach in Survivor 50. The pin and the thick forest fit; the guide\'s words ("south-east") fit the next beach round.',
 'tavua_se_camp': 'Our call: the third tribe\'s beach when Tavua holds two tribes on its east side, and the merge camp.',
 'yadua': 'Our call: Edge of Extinction is here. Two fan sources against one press line; a bare rock with one beach suits it.',
 'yadua_spit': 'Our call: the season\'s opening beach. The location guide\'s pin and its "white triangle" both match this sand.',
 'yanuya_west': 'Our call: Exile. It is officially closed for the shoot, nobody says what for, and it is out of sight of every camp.',
 'sandbank': 'Our call: where a journey ends. Players from each tribe meet on the sand with nothing around them.',
 'monu_ne': 'Our call: the twist island (Island of the Idols, or a shrine to find).',
 'monu_east': 'Our call: the one-off challenge beach away from Mana.',
 'monu_sw_camp': 'Our call: a spare camp, used after a swap.',
 'tavua_s_clearing': 'Our call: the camera camp for the south beach.',
 'tavua_ne_crew': 'Our call. Put in the woods behind the pier.', 'tavua_se_crew': 'Our call. Put in the woods behind the pier.', 'monuriki_crew': 'Our call. Put on the flat ground behind the west corner.',
 'monuriki_landing': 'Our call. The east end of the beach, where the reef flat is narrowest.',
 'mana_closed': 'Our call on the line: straight across the island\'s neck, through the two points where mapped paths cross it.',
 'mana_reef': 'Our call on the size. One source names it.',
 'tavua_bush': 'Our call on the shape.',
}
RULES = {'camp_depth_m': CAMP_DEPTH, 'camp_walk': 'A player may walk the whole beach between its two ends, and %d m into the trees. Past that is off limits. Our call: no real number is published.' % CAMP_DEPTH,
         'travel': 'Every trip between islands is by boat, from the landing. Real.', 'no_boat_line_nm': 1}
OPEN = ['Where on each camp beach the shelter stood: place it by eye when the camp is built']
SOURCES = {'gmaps': 'Google Maps: its place pins and its satellite picture, looked at 2026-12-01', 'msaf2023': 'Fiji Times, maritime notice 2023', 'msaf2024': 'Fiji Times, maritime notice 2024', 'msaf2025': 'Fiji Times, maritime notice 2025', 'msaf2026': 'Fiji Times, maritime notice 2026',
           'atlas': 'Atlas of Wonders, Survivor 50 locations', 'purplerock': 'Purple Rock Podcast, a fan\'s boat survey with a local guide (2019)', 'osm': 'OpenStreetMap', 'tripcom': 'Trip.com hotel pages (distances to Google Maps pins)',
           'liebke2': 'Dan Liebke, Survivor Holiday day 2', 'liebke5': 'Dan Liebke, Survivor Holiday day 5', 'tripforum': 'Tripadvisor Mana Island forum', 'vuda': 'Vuda Water Taxi', 'tvinsider': 'TV Insider, on the Survivor 50 set',
           'aol50': 'AOL, on the Survivor 50 set', 'tvline': 'TVLine, the Dream Team', 'insidesurvivor': 'Inside Survivor, On Fire podcast notes', 'dailydot': 'Daily Dot, the set on Google Maps', 'pocketguide': 'Fiji Pocket Guide',
           'wiki38': 'Wikipedia, Survivor: Edge of Extinction', 'wikiEoE': 'Survivor Wiki and Wikipedia (Nautanivono)', 'people': 'People, on the Survivor 50 set', 'fame10': 'Fame10', 'realityblurred': 'Reality Blurred, camera camps',
           'rbpond': 'Reality Blurred, on Ponderosa: 2022 (Survivor 42), July 2025 (the Love Island villa, seasons 43 to 46) and January 2026 (Malolo Island Resort)', 'wikimalolo': 'Wikipedia, Malolo'}

if __name__ == '__main__':
    ll = lambda g: [[round(x / KX, 5), round(y / KY, 5)] for x, y in g.exterior.coords][:-1]
    data = dict(note='Zones for the sets and arenas on the real islands. Longitude, latitude. See SET_RESEARCH.md sections 9 and 10. trust says how sure we are that the thing is here: official > seen > mapped > reported > fan-located > worked out > best guess > not checked. edge says how the outline was drawn. call marks a choice we made where the evidence runs out (Tom, 2026-12-01: fill the blanks with creative liberty). Shapes from OpenStreetMap: (c) OpenStreetMap contributors.',
                rules=RULES, not_placed=OPEN, sources=SOURCES, zones=[])
    for z in Z:
        g = z['_g']; c = g.representative_point()
        data['zones'].append({k: v for k, v in z.items() if k != '_g'} | ({'call': CALLS[z['id']]} if z['id'] in CALLS else {}) | dict(at=[round(c.x / KX, 5), round(c.y / KY, 5)], size_m=[round(g.bounds[2] - g.bounds[0]), round(g.bounds[3] - g.bounds[1])], area_m2=round(g.area), perimeter_m=round(g.length), shape=ll(g)))
    json.dump(data, open('set_zones.json', 'w'), indent=0)
    for z in data['zones']: print(f"{z['id']:18s} {z['kind']:9s} {z['trust']:11s} {z['size_m'][0]:4d} x {z['size_m'][1]:4d} m {z['area_m2']:7d} m2  edge {z['perimeter_m']:5d} m")
    for i, a in enumerate(Z):
        for b in Z[i + 1:]:
            if a['island'] == b['island'] and 'yadua' not in (a['id'], b['id']) and not {'closed', 'landing', 'guard'} & {a['kind'], b['kind']} and a['_g'].intersection(b['_g']).area > 80: print('  OVERLAP', a['id'], b['id'], round(a['_g'].intersection(b['_g']).area))
    print('beach lengths: tavua ne %d m, se %d m' % (ne.length, se.length))
    out = dict(note='Shorelines. mana, tavua, yadua, monu: OpenStreetMap, thinned to 3 m ((c) OpenStreetMap contributors). monuriki, yanuya: traced from satellite pictures. malolo: OpenStreetMap. reef: traced, except Malolo\'s (OpenStreetMap).', land={k: ll(LAND[k]) for k in LAND}, land_from=LAND_FROM, reef=TRACED['reef'] | {k: osm.dec(v) for k, v in osm.REEF.items()},
               beach={k: ll(v) for k, v in BEACH.items()})
    json.dump(out, open('set_outlines.json', 'w'))
