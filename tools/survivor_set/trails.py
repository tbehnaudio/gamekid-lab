"""Real trails for the set: base truth. Writes stories/survivor/set_trails.json.
MAPPED: every road, track and footpath OpenStreetMap holds on the six islands (read 2026-12-01 from
api.openstreetmap.org, thinned to about 5 m; (c) OpenStreetMap contributors, ODbL).
SEEN: trails visible in the close satellite pictures kept in the archive (pictures/google_close), placed by eye
from the picture, so good to about 15 m.
Numbers are (lon-177)*1e5 , (lat+17)*-1e5, as in osm.py. Run in this folder:  python3 trails.py"""
import json
dec = lambda s: [[round(177 + int(a) / 1e5, 5), round(-17 - int(b) / 1e5, 5)] for a, b in (t.split(',') for t in s.split())]
OSM = {
'mana': [["unclassified",405,"9922,67172 9909,67225 9920,67291 9972,67344 10052,67381 10053,67424 10076,67458"],["footway",621,"10566,67508 10731,67533 10833,67569 10912,67606 10941,67607 10996,67628 11010,67650 11089,67715"],["residential",149,"10021,67505 9934,67524 9890,67549"],
 ["unclassified",2303,"10566,67508 10511,67474 10487,67450 10430,67470 10383,67456 10303,67450 10163,67483 10136,67481 10071,67458 10057,67467 10057,67496 10021,67505 9989,67481 9874,67354 9842,67327 9817,67317 9785,67316 9702,67338 9558,67285 9515,67234 9416,67163 9412,67151 9424,67100 9458,67083 9483,67057 9539,67062 9610,67046 9653,67055 9804,67103 9898,67148 9922,67172 9963,67167 9980,67139 10030,67144 10077,67162"],
 ["footway",137,"10469,67457 10440,67416 10448,67393 10431,67346"],["track",880,"10241,67464 10239,67401 10263,67396 10305,67372 10355,67367 10431,67346 10484,67315 10540,67317 10562,67309 10572,67301 10575,67248 10590,67248 10609,67275 10619,67279 10686,67255 10743,67262 10762,67258 10845,67194 10846,67181 10837,67171"],
 ["footway",150,"10255,67292 10253,67279 10231,67276 10208,67259 10132,67253"],["track",456,"9785,67316 9770,67361 9772,67396 9755,67426 9755,67443 9780,67444 9771,67486 9744,67539 9744,67561 9788,67639 9793,67678"],["track",188,"9890,67549 9838,67578 9795,67558 9791,67544 9780,67545 9771,67526 9753,67520"],
 ["track",233,"10271,67208 10338,67235 10363,67256 10375,67289 10369,67362"],["footway",616,"10460,67284 10491,67264 10585,67247 10603,67228 10670,67225 10686,67201 10740,67199 10837,67171 10874,67140 10885,67142 10910,67168 10944,67223"],
 ["footway",470,"10150,67288 10121,67322 10113,67317 10103,67304 10123,67262 10166,67226 10201,67213 10267,67279 10265,67287 10237,67302 10236,67310 10291,67368"],["track",74,"10394,67357 10399,67423"],["footway",86,"10491,67402 10473,67374 10460,67332"],
 ["footway",233,"10244,67429 10295,67410 10351,67409 10441,67440 10453,67438"],["track",141,"10540,67317 10549,67432 10543,67442"],["footway",94,"10440,67253 10460,67284 10460,67332"],["footway",322,"11012,67281 10960,67359 10935,67429 10948,67458 10859,67483"],
 ["path",471,"10933,67434 10968,67444 11040,67485 11073,67483 11126,67500 11170,67502 11204,67518 11251,67578 11283,67639"],["path",237,"11283,67639 11242,67674 11229,67701 11224,67741 11213,67758 11202,67758 11171,67785 11153,67788"],["path",83,"11283,67639 11310,67646 11359,67640"],
 ["track",112,"9499,67225 9475,67256 9467,67257 9445,67240 9435,67263"],["track",499,"9462,67074 9543,67130 9586,67171 9641,67156 9675,67187 9701,67195 9718,67227 9781,67277 9817,67317"],["service",88,"9702,67338 9680,67367 9663,67407"],["service",86,"9679,67333 9600,67341"],
 ["track",153,"9780,67444 9798,67440 9815,67417 9851,67411 9869,67379 9887,67368"],["footway",99,"10597,67606 10569,67520"],["residential",204,"10192,67477 10150,67416 10116,67404 10083,67381 10046,67378"],["residential",121,"9970,67163 9991,67175 10079,67188"],
 ["track",125,"10305,67372 10291,67368 10215,67385 10203,67378 10202,67369"],["footway",125,"10656,67475 10543,67442"],["residential",92,"10236,67403 10150,67416"],["track",95,"10549,67432 10492,67407 10500,67402 10505,67411"]],
'tavua': [["path",280,"9067,61173 9014,61145 8932,61157 8884,61157 8871,61149 8840,61170"],["path",224,"8840,61170 8790,61181 8753,61211 8750,61218 8771,61232 8774,61250 8744,61287"],["residential",277,"8673,61556 8724,61311"],["residential",299,"8673,61556 8697,61563 8742,61320"],["service",163,"8673,61556 8630,61695"],["service",149,"8717,61456 8759,61470 8758,61559"]],
'yanuya': [["track",475,"6125,59455 6190,59502 6231,59548 6297,59559 6340,59575 6418,59543 6434,59550 6460,59629"]],
'monuriki': [["path",358,"3766,60915 3716,60943 3700,60930 3656,60942 3575,60944 3583,60929 3629,60909 3648,60890 3679,60902"]],
}
SEEN = [
 dict(id='mana_seen_oval_trail', island='mana', picture='g_mana_se_436.jpg', what='A worn trail running east to the oval set', points=[[177.11566, -17.67871], [177.11630, -17.67882], [177.11689, -17.67888], [177.11710, -17.67870]]),
 dict(id='mana_seen_cross_hill_track', island='mana', picture='g_mana_hill_436.jpg', what='The track up the hill to the Cross Viewpoint', points=[[177.11254, -17.67568], [177.11281, -17.67634], [177.11348, -17.67635]]),
]
NOT_USED = [dict(island='monuriki', name='Beach track', why='OpenStreetMap holds it as a closed loop of 456 m at the east point, but the copy we read came back with only its first corner. Not drawn. Read it again in a later pass.')]
NONE = dict(monu='No path of any kind is mapped on Monu.', yadua='No path of any kind is mapped on Yadua.')
out = dict(note='BASE TRUTH. Real trails on the set islands, longitude and latitude. trust: mapped = from OpenStreetMap; seen = visible in a close satellite picture, placed by eye. Made-up trails are NOT here: they are in set_handmade.json. Shapes from OpenStreetMap: (c) OpenStreetMap contributors.',
           trails=[], not_used=NOT_USED, none_mapped=NONE,
           viewpoints=[dict(island='mana', name='Lookout Point', at=[177.1020, -17.6721]), dict(island='mana', name='viewpoint', at=[177.0975, -17.6757]), dict(island='mana', name='Tuilawa Lookout', at=[177.0980, -17.6768]), dict(island='mana', name='Cross Viewpoint', at=[177.1137, -17.6764]), dict(island='monuriki', name='viewpoint', at=[177.0370, -17.6088])])
for isl, ways in OSM.items():
    for n, (kind, length, pts) in enumerate(ways):
        out['trails'].append(dict(id='%s_osm_%02d' % (isl, n + 1), island=isl, kind=kind, trust='mapped', length_m=length, points=dec(pts)))
for s in SEEN: out['trails'].append(dict(id=s['id'], island=s['island'], kind='path', trust='seen', what=s['what'], picture=s['picture'], points=s['points']))
json.dump(out, open('../../stories/survivor/set_trails.json', 'w'), indent=0)
by = {}
for t in out['trails']: by.setdefault(t['island'], [0, 0]); by[t['island']][0] += 1; by[t['island']][1] += t.get('length_m', 0)
print('wrote set_trails.json:', len(out['trails']), 'trails', by)
