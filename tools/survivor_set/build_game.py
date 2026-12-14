"""build_game.py - builds the GAME WORLD of the real set from the base truth plus the scale file.

  reads   stories/survivor/set_outlines.json, set_zones.json, set_heights.json, set_trails.json   (BASE TRUTH, never changed here)
          stories/survivor/set_scale.json      (every scale number; nothing else holds one)
          stories/survivor/set_handmade.json   (made-up trails, rocks, cliffs: pinned to zones and landmarks)
  writes  stories/survivor/set_game.json       (the game world, in game tiles: islands, zones, trails, things, heights, checks)

  python3 build_game.py            build, run the checks, write the file
  python3 build_game.py --check    build and check, write nothing, say whether the file on disk is up to date
Everything this tool changes from the real place is a liberty and is written down in set_game.json under "liberties".
See stories/survivor/DESIGN.md, "The game scale"."""
import json, math, os, sys, heapq
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
from shapely import affinity
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from skimage.draw import polygon as fill_poly
from skimage import measure

HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, '..', '..', 'stories', 'survivor')
KX, KY, LON0, LAT0 = 106100, 110600, 177.02, -17.578          # the base truth's ruler: metres to a degree, and its corner
WALK, RUN = 6.15, 10.25                                         # tiles a second (the engine's walk; a run is 5/3 of it)
ISLES = ['mana', 'tavua', 'monuriki', 'monu', 'yanuya', 'yadua', 'malolo']
load = lambda n: json.load(open(os.path.join(DIR, n)))
bxy = lambda p: ((p[0] - LON0) * KX, (LAT0 - p[1]) * KY)        # longitude, latitude -> base tile (one metre), y running south


def build(scale=None, only=None, say=print):
    SC = scale or load('set_scale.json'); OUT = load('set_outlines.json'); ZB = load('set_zones.json'); HB = load('set_heights.json'); TB = load('set_trails.json'); HM = load('set_handmade.json')
    S = {k: SC['islands'][k]['size'] for k in ISLES}; HILL = {k: SC['islands'][k]['hills'] for k in ISLES}
    BOOST, PLAIN = SC['zones']['boost'], set(SC['zones']['not_boosted']); FL = SC['floors']
    landB = {k: Polygon([bxy(p) for p in OUT['land'][k]]).buffer(0) for k in ISLES}
    bc = {k: ((landB[k].bounds[0] + landB[k].bounds[2]) / 2, (landB[k].bounds[1] + landB[k].bounds[3]) / 2) for k in ISLES}
    zoneB = {z['id']: Polygon([bxy(p) for p in z['shape']]).buffer(0) for z in ZB['zones']}
    ZI = {z['id']: z for z in ZB['zones']}

    # ---------- 1. where each island sits: its own size, then the sea between ----------
    loc = {k: affinity.scale(affinity.translate(landB[k], -bc[k][0], -bc[k][1]), S[k], S[k], origin=(0, 0)) for k in ISLES}   # each island, shrunk about its own middle
    allb = unary_union([landB[k] for k in ISLES if k != 'malolo']).bounds; C0 = ((allb[0] + allb[2]) / 2, (allb[1] + allb[3]) / 2)   # the middle of the six filming islands (Malolo, added later, leaves the others where they were)
    gc = {k: [(bc[k][0] - C0[0]) * SC['sea']['shrink'], (bc[k][1] - C0[1]) * SC['sea']['shrink']] for k in ISLES}
    PULL = SC['sea'].get('pull', {})
    for k, f in PULL.items():                                                                # an island brought in towards the cluster (a liberty: set_scale.json, sea, pull)
        if k in gc: gc[k] = [gc[k][0] * f, gc[k][1] * f]
    gap = SC['sea']['min_gap_tiles']; pushed = {}
    for _ in range(400):                                                                     # push apart any two islands that sit too close
        moved = False
        for a in range(len(ISLES)):
            for b in range(a + 1, len(ISLES)):
                ka, kb = ISLES[a], ISLES[b]
                d = affinity.translate(loc[ka], *gc[ka]).distance(affinity.translate(loc[kb], *gc[kb]))
                if d < gap - 0.5:
                    vx, vy = gc[ka][0] - gc[kb][0], gc[ka][1] - gc[kb][1]; n = math.hypot(vx, vy) or 1; m = (gap - d) / 2 + 0.5
                    gc[ka][0] += vx / n * m; gc[ka][1] += vy / n * m; gc[kb][0] -= vx / n * m; gc[kb][1] -= vy / n * m; moved = True
                    pushed[ka + '+' + kb] = True
        if not moved: break
    toG0 = lambda k, x, y: (gc[k][0] + (x - bc[k][0]) * S[k], gc[k][1] + (y - bc[k][1]) * S[k])
    zscale = {}
    for z in ZB['zones']:
        k = z['island']; g = zoneB[z['id']]; mr = g.minimum_rotated_rectangle; c = list(mr.exterior.coords); short = min(math.dist(c[0], c[1]), math.dist(c[1], c[2])) or 1
        zs = S[k] if z['kind'] in PLAIN else min(1.0, S[k] * BOOST); zs = max(zs, S[k])
        fl = FL['camp_clearing_tiles'] if z['kind'] == 'camp' else FL['pier_tiles'] if z['kind'] == 'landing' else 0
        zscale[z['id']] = max(zs, min(1.0, fl / short)) if fl else zs
    def targ(zid):                                                                           # a zone at its boosted size, on its real spot
        z = ZI[zid]; k = z['island']; g = zoneB[zid]; a = g.centroid if g.contains(g.centroid) else g.representative_point()
        seed = affinity.scale(affinity.translate(g, -bc[k][0], -bc[k][1]), S[k], S[k], origin=(0, 0)); ax, ay = (a.x - bc[k][0]) * S[k], (a.y - bc[k][1]) * S[k]
        return seed, affinity.scale(seed, zscale[zid] / S[k], zscale[zid] / S[k], origin=(ax, ay))
    seedL, targL = {}, {}
    for zid in zoneB: seedL[zid], targL[zid] = targ(zid)
    foot = [affinity.translate(unary_union([loc[k]] + [targL[z] for z in zoneB if ZI[z]['island'] == k]), *gc[k]) for k in ISLES]
    fb = unary_union(foot).bounds; noboat = 1852 * SC['sea']['no_boat_line']; edge = noboat + SC['sea']['edge_tiles']
    sx, sy = round(edge - fb[0]), round(edge - fb[1])
    for k in ISLES: gc[k] = [round(gc[k][0] + sx, 2), round(gc[k][1] + sy, 2)]
    WW, WH = int(math.ceil(fb[2] - fb[0] + 2 * edge)), int(math.ceil(fb[3] - fb[1] + 2 * edge))
    toG = lambda k, x, y: (gc[k][0] + (x - bc[k][0]) * S[k], gc[k][1] + (y - bc[k][1]) * S[k])     # base tile -> game tile, in island k's frame
    landG = {k: affinity.translate(loc[k], *gc[k]) for k in ISLES}

    # ---------- 2. each island on its own grid of game tiles ----------
    R = {}; zonesOut = {}; crowd = []; trailsOut = []; thingsOut = []; reach = {}; notes = []
    def rel(a, b):                                                                           # how two zones stand in the base truth
        ga, gb = zoneB[a], zoneB[b]; i = ga.intersection(gb).area; sm = min(ga.area, gb.area)
        if i < 0.02 * sm: return 'apart'
        if i > 0.9 * gb.area and gb.area <= ga.area: return 'holds'                          # a holds b
        if i > 0.9 * ga.area and ga.area < gb.area: return 'in'                              # a is in b
        return 'mixed'
    for k in ISLES:
        if only and k != only: continue
        zid = [z['id'] for z in ZB['zones'] if z['island'] == k]
        fbk = unary_union([landG[k]] + [affinity.translate(targL[z], *gc[k]) for z in zid]).bounds
        ox, oy = int(math.floor(fbk[0])) - 30, int(math.floor(fbk[1])) - 30; W, H = int(math.ceil(fbk[2])) + 30 - ox, int(math.ceil(fbk[3])) + 30 - oy
        def mask(g):
            m = np.zeros((H, W), bool)
            for p in (g.geoms if hasattr(g, 'geoms') else [g]):
                if p.geom_type != 'Polygon' or p.is_empty: continue
                x, y = np.array(p.exterior.coords).T; rr, cc = fill_poly(y - oy - 0.5, x - ox - 0.5, (H, W)); m[rr, cc] = True
            return m
        land = mask(landG[k]); din = ndi.distance_transform_edt(land); dout = ndi.distance_transform_edt(~land)
        # --- zones: boosted size on the real spot, kept on the ground, shared out where they meet ---
        seed = {z: mask(affinity.translate(seedL[z], *gc[k])) for z in zid}
        for z in zid:
            if not seed[z].any(): c = affinity.translate(seedL[z], *gc[k]).centroid; seed[z][int(c.y - oy), int(c.x - ox)] = True
        M = {}; allowed = {}; goal = {}
        for z in zid:
            wet = 1 - zoneB[z].intersection(landB[k]).area / zoneB[z].area                    # a zone that is mostly sea (a reef, a pier) grows out to sea; a zone on the ground grows along the ground
            reach_out = float(dout[seed[z]].max()) * (zscale[z] / S[k] if wet > 0.5 else 1) + 1
            allowed[z] = dout <= reach_out
            M[z] = (mask(affinity.translate(targL[z], *gc[k])) | seed[z]) & (allowed[z] | seed[z])
            goal[z] = max(zoneB[z].area * zscale[z] ** 2, seed[z].sum())
        RL = {(a, b): rel(a, b) for a in zid for b in zid if a != b}
        dseed = {z: ndi.distance_transform_edt(~seed[z]) for z in zid}
        def settle():
            for a in zid:                                                                    # a zone inside a plain ground (the closed side) stays inside its fence; a boosted parent grows to hold it
                for b in zid:
                    if a != b and RL[(a, b)] == 'in':
                        if zscale[b] == S[k]: M[a] &= (M[b] | seed[a])
                        else: M[b] |= M[a]
            for i, a in enumerate(zid):                                                      # two zones that are apart in real life never overlap: the nearer one keeps the ground
                for b in zid[i + 1:]:
                    if RL[(a, b)] != 'apart': continue
                    o = M[a] & M[b]
                    if not o.any(): continue
                    mine = dseed[a] <= dseed[b]; M[a] &= ~(o & ~mine); M[b] &= ~(o & mine)
        settle()
        for rnd in range(60):                                                                # top up any zone that lost ground (to the sea, or to a neighbour), along what is free
            grew = False
            for z in zid:
                if M[z].sum() >= 0.97 * goal[z] or zscale[z] == S[k]: continue
                free = allowed[z].copy()
                for b in zid:
                    if b != z and RL[(z, b)] == 'apart': free &= ~M[b]
                    if b != z and RL[(z, b)] == 'in' and zscale[b] == S[k]: free &= M[b]
                ring = ndi.binary_dilation(M[z]) & free & ~M[z]
                if ring.any(): M[z] |= ring; grew = True
            if not grew: break
        settle()
        for z in zid:
            lab, n = ndi.label(M[z])
            if n > 1: big = 1 + np.argmax(ndi.sum(M[z], lab, range(1, n + 1))); M[z] = lab == big
            cs = measure.find_contours(np.pad(M[z], 1).astype(float), 0.5); c = max(cs, key=len)
            poly = Polygon([(x - 1 + ox + 0.5, y - 1 + oy + 0.5) for y, x in c]).buffer(0).simplify(0.6)
            if poly.geom_type != 'Polygon': poly = max(poly.geoms, key=lambda g: g.area)
            share = M[z].sum() / (zoneB[z].area * zscale[z] ** 2)
            b = poly.bounds; zi = ZI[z]
            zonesOut[z] = dict(id=z, island=k, kind=zi['kind'], name=zi['name'], trust=zi['trust'], box=[round(b[0]), round(b[1]), round(b[2]), round(b[3])], size=[round(b[2] - b[0]), round(b[3] - b[1])],
                               walk_across_s=round(max(b[2] - b[0], b[3] - b[1]) / WALK), scale=round(zscale[z], 3), next_to_island=round(zscale[z] / S[k], 2), tiles=int(M[z].sum()), share_of_goal=round(float(share), 2),
                               on_land=round(float((M[z] & land).sum() / M[z].sum()), 2), on_land_real=round(float(zoneB[z].intersection(landB[k]).area / zoneB[z].area), 2),
                               shape=[[round(x, 1), round(y, 1)] for x, y in poly.exterior.coords][:-1], _poly=poly)
            if share < 0.85 and zscale[z] > S[k]: crowd.append((z, round(float(share), 2)))

        # --- the hills: shrunk with the island, then softened ---
        hb = HB['islands'][k]; g = np.array(hb['rows'], float); cell = HB['cell']
        jj, ii = np.mgrid[0:H, 0:W]; BX = bc[k][0] + (ii + ox + 0.5 - gc[k][0]) / S[k]; BY = bc[k][1] + (jj + oy + 0.5 - gc[k][1]) / S[k]
        h = ndi.map_coordinates(g, [(BY - hb['y0']) / cell - 0.5, (BX - hb['x0']) / cell - 0.5], order=1, mode='nearest') * S[k] * HILL[k]
        h = ndi.gaussian_filter(h, SC['hills']['smooth_tiles']); h = np.where(land, np.maximum(h * np.clip(din / 6, 0, 1), 0.5), 0.0)
        natural = h.copy()

        # --- pins: a zone, a peak or a real spot, turned into a tile ---
        landidx = ndi.distance_transform_edt(~ndi.binary_erosion(land, iterations=2), return_indices=True)[1]
        def snap(x, y):                                                                      # the nearest dry tile, two tiles in from the water
            j, i = int(np.clip(y - oy, 0, H - 1)), int(np.clip(x - ox, 0, W - 1)); return int(landidx[1][j, i]), int(landidx[0][j, i])
        def pin(p):
            if 'peak' in p: j, i = np.unravel_index(h.argmax(), h.shape); q = (i, j)
            elif 'real' in p: x, y = toG(k, *bxy(p['real'])); q = snap(x, y)
            else:
                m = M[p['zone']] & land; m = m if m.any() else ndi.binary_dilation(M[p['zone']], iterations=6) & land
                core = ndi.binary_erosion(m, iterations=3); core = core if core.any() else m; ys, xs = np.nonzero(core); side = p.get('side', 'centre')
                if side == 'north': n = ys.argmin()
                elif side == 'south': n = ys.argmax()
                elif side == 'west': n = xs.argmin()
                elif side == 'east': n = xs.argmax()
                elif side == 'shore': n = din[ys, xs].argmin()
                else: n = ((xs - xs.mean()) ** 2 + (ys - ys.mean()) ** 2).argmin()
                q = (int(xs[n]), int(ys[n]))
            if 'nudge' in p: q = snap(q[0] + ox + p['nudge'][0], q[1] + oy + p['nudge'][1])
            return q

        # --- trails: the real ones first, then ours ---
        tr = []
        for t in TB['trails']:
            if t['island'] != k: continue
            pts = [toG(k, *bxy(p)) for p in t['points']]; pts = [(x - ox, y - oy) for x, y in pts]
            tr.append(dict(id=t['id'], real=True, trust=t['trust'], kind=t['kind'], style='real', pts=pts))
        trailcost = np.ones((H, W), 'float32')
        def stamp(pts, val=0.55):
            ln = LineString(pts)
            for d in np.arange(0, ln.length + 0.5, 0.5):
                p = ln.interpolate(d); j, i = int(p.y), int(p.x)
                if 0 <= j < H and 0 <= i < W: trailcost[j, i] = val
        for t in tr: stamp(t['pts'])
        G3 = 3; climb = SC['hills']['trail_climb']
        def route(a, b):                                                                     # the easiest way on foot from a to b: steep ground costs dear, so a hill makes a switchback
            hs = h[G3 // 2::G3, G3 // 2::G3]; ls = land[G3 // 2::G3, G3 // 2::G3]; ts = ndi.minimum_filter(trailcost, G3)[G3 // 2::G3, G3 // 2::G3]
            hh, ww = hs.shape; A = (min(a[0] // G3, ww - 1), min(a[1] // G3, hh - 1)); B = (min(b[0] // G3, ww - 1), min(b[1] // G3, hh - 1))
            NB = [(dx, dy, math.hypot(dx, dy) * G3) for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2) if (dx or dy) and math.gcd(abs(dx), abs(dy)) == 1]
            best = {A: 0.0}; prev = {}; pq = [(0.0, A)]; done = set()
            while pq:
                c, u = heapq.heappop(pq)
                if u in done: continue
                done.add(u)
                if u == B: break
                for dx, dy, dist in NB:
                    v = (u[0] + dx, u[1] + dy)
                    if not (0 <= v[0] < ww and 0 <= v[1] < hh) or not ls[v[1], v[0]] or v in done: continue
                    gr = abs(hs[v[1], v[0]] - hs[u[1], u[0]]) / dist
                    nc = c + dist * (1 + (gr / (climb * 0.75)) ** 4) * float(ts[v[1], v[0]])
                    if nc < best.get(v, 1e18): best[v] = nc; prev[v] = u; heapq.heappush(pq, (nc + math.hypot(v[0] - B[0], v[1] - B[1]) * G3 * 0.55, v))
            if B not in prev and A != B: return None
            p = [B]
            while p[-1] != A: p.append(prev[p[-1]])
            pts = [(x * G3 + G3 / 2, y * G3 + G3 / 2) for x, y in p[::-1]]; pts = [(a[0] + 0.5, a[1] + 0.5)] + pts[1:-1] + [(b[0] + 0.5, b[1] + 0.5)]
            for _ in range(2):                                                               # round the corners
                q = [pts[0]]
                for u, v in zip(pts, pts[1:]): q += [(u[0] * .75 + v[0] * .25, u[1] * .75 + v[1] * .25), (u[0] * .25 + v[0] * .75, u[1] * .25 + v[1] * .75)]
                pts = q + [pts[-1]]
            return pts
        def spiral(a, b):                                                                    # walk to the foot of the hill, then round and round it to the top (b)
            lab, _ = ndi.label(h > 0.35 * h[b[1], b[0]]); r0 = min(math.hypot(a[0] - b[0], a[1] - b[1]), math.sqrt((lab == lab[b[1], b[0]]).sum() / math.pi) * 0.9)
            a0 = math.atan2(a[1] - b[1], a[0] - b[0]); s0 = snap(b[0] + r0 * math.cos(a0) + ox, b[1] + r0 * math.sin(a0) + oy); rise = h[b[1], b[0]] - h[s0[1], s0[0]]
            turns = max(1.5, math.ceil(rise / climb / (math.pi * r0) * 2) / 2); pts = (route(a, s0) or [])[:-1]
            for n in range(241):
                f = n / 240; r = r0 * (1 - f); an = a0 + f * turns * 2 * math.pi; x, y = b[0] + r * math.cos(an), b[1] + r * math.sin(an)
                i, j = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1))
                if din[j, i] < 3: i, j = int(landidx[1][j, i]), int(landidx[0][j, i]); x, y = i + 0.5, j + 0.5
                pts.append((x, y))
            return pts
        for t in HM['trails']:
            if t['island'] != k: continue
            a, b = pin(t['from']), pin(t['to']); pts = spiral(a, b) if t['style'] == 'spiral' else route(a, b)
            if not pts: notes.append('trail %s: no way found on foot' % t['id']); continue
            tr.append(dict(id=t['id'], real=False, trust='our call', kind='path', style=t['style'], pts=pts, why=t['why'])); stamp(pts)
        # cut every trail into the hill so it is never steeper than the climb limit, and never narrower than the path floor
        tm = np.zeros((H, W), bool); th = np.zeros((H, W))
        for t in tr:
            ln = LineString(t['pts']); ds = np.arange(0, ln.length + 0.5, 0.5); P = [ln.interpolate(d) for d in ds]
            ok = [0 <= int(p.y) < H and 0 <= int(p.x) < W and land[int(p.y), int(p.x)] for p in P]
            prof = np.array([natural[int(p.y), int(p.x)] if o else 0.5 for p, o in zip(P, ok)]); cut = prof.copy()
            for n in range(1, len(cut)): cut[n] = min(cut[n], cut[n - 1] + climb * 0.5)
            for n in range(len(cut) - 2, -1, -1): cut[n] = min(cut[n], cut[n + 1] + climb * 0.5)
            for p, o, v in zip(P, ok, cut):
                if o: tm[int(p.y), int(p.x)] = True; th[int(p.y), int(p.x)] = v
            t['length'] = round(ln.length); t['deepest_cut'] = round(float((prof - cut).max()), 1); t['top'] = round(float(cut.max()), 1); t['on_land'] = round(float(np.mean(ok)), 2)
        if tm.any():
            dt, (ij, ii2) = ndi.distance_transform_edt(~tm, return_indices=True); near = th[ij, ii2]; w = max(FL['path_tiles'], 2) / 2 + 0.5
            f = np.clip((dt - w) / 4, 0, 1); h = np.where(land, near * (1 - f) + h * f, 0.0)
            path = land & (dt <= w)
        else: path = np.zeros((H, W), bool)

        # --- placed things: rocks, a ledge, a cliff ---
        rock = np.zeros((H, W), bool)
        for t in HM['things']:
            z = t['at'].get('zone'); isl = ZI[z]['island'] if z else t.get('island') or t['at'].get('peak')
            if isl != k: continue
            i, j = pin(t['at']); rec = dict(id=t['id'], type=t['type'], island=k, at=[i + ox, j + oy], why=t['why'])
            if t['type'] == 'rocks':
                rng = np.random.default_rng(sum(map(ord, t['id']))); pts = []
                for _ in range(t['count']):
                    x, y = int(i + rng.normal(0, t['spread'] / 2)), int(j + rng.normal(0, t['spread'] / 2))
                    if 0 <= y < H and 0 <= x < W and land[y, x] and not path[y, x]: pts.append([x + ox, y + oy])
                rec['rocks'] = pts
            elif t['type'] == 'ledge':
                yy, xx = np.ogrid[0:H, 0:W]; d = np.hypot(xx - i, yy - j); f = np.clip((d - t['size']) / 4, 0, 1); h = np.where(land, h[j, i] * (1 - f) + h * f, 0.0); rec['size'] = t['size']
            elif t['type'] == 'cliff':
                gy, gx = np.gradient(ndi.gaussian_filter(natural, 4)); ux, uy = gx[j, i], gy[j, i]; n = math.hypot(ux, uy) or 1; ux, uy = ux / n, uy / n      # uphill
                yy, xx = np.mgrid[0:H, 0:W]; along = (xx - i) * -uy + (yy - j) * ux; up = (xx - i) * ux + (yy - j) * uy
                face = (np.abs(along) <= t['size'] / 2) & (up >= 0) & (up < 12) & land & ~path
                h = h + np.where(face, t['rise'] * np.clip(1 - up / 12, 0, 1), 0); rock |= (np.abs(along) <= t['size'] / 2) & (up >= 0) & (up < 2) & land & ~path
                rec['size'] = t['size']; rec['rise'] = t['rise']; rec['faces'] = [round(-ux, 2), round(-uy, 2)]
            thingsOut.append(rec)

        # --- checks on foot: (flat) over any dry ground; (hills) only where each step is one level up or down ---
        lev = np.where(land, np.maximum(1, np.round(h * 2)), 0).astype(int)
        def parts(use_hills):
            idx = -np.ones((H, W), int); idx[land] = np.arange(land.sum()); r, c = [], []
            for dj, di in ((0, 1), (1, 0)):
                a = idx[:H - dj, :W - di]; b = idx[dj:, di:]; ok = (a >= 0) & (b >= 0)
                if use_hills: ok &= np.abs(lev[:H - dj, :W - di] - lev[dj:, di:]) <= 1
                r.append(a[ok]); c.append(b[ok])
            r, c = np.concatenate(r), np.concatenate(c); n = int(land.sum())
            lab = connected_components(coo_matrix((np.ones(len(r), bool), (r, c)), shape=(n, n)), directed=False)[1]; out = -np.ones((H, W), int); out[land] = lab; return out
        flat, hilly = parts(False), parts(True)
        lands = [z for z in zid if ZI[z]['kind'] == 'landing'] + [b['zone'] for b in HM['boat_landings'] if ZI[b['zone']]['island'] == k]
        def comps(z, lab):
            m = ndi.binary_dilation(M[z], iterations=3) & land if ZI[z]['kind'] == 'landing' else M[z] & land; v = lab[m]; return set(np.unique(v[v >= 0]).tolist())
        for z in zid:
            if zonesOut[z]['on_land'] < 0.05 and ZI[z]['kind'] != 'landing': reach[z] = dict(flat='by boat only', hills='by boat only', note='stands in the sea in real life'); continue
            res = {}
            for nm, lab in (('flat', flat), ('hills', hilly)):
                mine = comps(z, lab); frm = [l for l in lands if l != z and comps(l, lab) & mine]; res[nm] = ('is a landing' if z in lands else '') if (z in lands and not frm) else ('from ' + frm[0] if frm else 'NO WAY')
                if z in lands and frm: res[nm] = 'is a landing; also from ' + frm[0]
                if z in lands and not frm: res[nm] = 'is a landing'
            reach[z] = res
        steep = float((np.hypot(*np.gradient(h))[land] > 0.5).mean())
        j, i = np.unravel_index(h.argmax(), h.shape)
        R[k] = dict(ox=ox, oy=oy, W=W, H=H, land=land, din=din, dout=dout, h=h, natural=natural, lev=lev, path=path, rock=rock, M=M, trails=tr, peak=(i + ox, j + oy, float(h.max())), steep=steep, hilly=hilly)
        for t in tr:
            trailsOut.append({kk: vv for kk, vv in dict(id=t['id'], island=k, real=t['real'], trust=t['trust'], kind=t['kind'], style=t['style'], length=t['length'], top=t['top'], deepest_cut=t['deepest_cut'], on_land=t['on_land'], why=t.get('why'),
                              points=[[round(x + ox, 1), round(y + oy, 1)] for x, y in LineString(t['pts']).simplify(0.5).coords]).items() if vv is not None})
        say('%-9s %4d x %4d tiles  zones %2d  trails %2d real, %2d ours  top %4.1f  steep ground %4.1f%%' % (k, *[round(v) for v in (landG[k].bounds[2] - landG[k].bounds[0], landG[k].bounds[3] - landG[k].bounds[1])], len(zid), sum(t['real'] for t in tr), sum(not t['real'] for t in tr), h.max(), steep * 100))

    # ---------- 3. the checks ----------
    fails = []
    zs = list(zonesOut.values())
    for a in range(len(zs)):
        for b in range(a + 1, len(zs)):
            A, B = zs[a], zs[b]
            if A['box'][2] < B['box'][0] or B['box'][2] < A['box'][0] or A['box'][3] < B['box'][1] or B['box'][3] < A['box'][1]: continue
            if A['island'] == B['island'] and rel(A['id'], B['id']) != 'apart': continue
            ov = A['_poly'].intersection(B['_poly']).area
            if ov > 0.03 * min(A['_poly'].area, B['_poly'].area) + 4: fails.append('zones overlap: %s and %s (%d tiles)' % (A['id'], B['id'], ov))
    for z in zs:
        if z['on_land'] < z['on_land_real'] - 0.2: fails.append('zone in the sea: %s (%.0f%% on land, %.0f%% in real life)' % (z['id'], z['on_land'] * 100, z['on_land_real'] * 100))
    for z, r in reach.items():
        if r['flat'] == 'NO WAY': fails.append('no way on foot to %s from any landing' % z)
        if r['hills'] == 'NO WAY': fails.append('no way on foot over the hills to %s from any landing' % z)
    for t in trailsOut:
        if t['on_land'] < 0.9: notes.append('trail %s: %.0f%% of it is off our shoreline (the map and our outline differ)' % (t['id'], (1 - t['on_land']) * 100))
    fails += [n for n in notes if 'no way' in n]

    # ---------- 4. the file ----------
    isl = {}
    for k in ISLES:
        b = landG[k].bounds; hb = HB['islands'][k]; r = R.get(k)
        isl[k] = dict(size_setting=S[k], hills_setting=HILL[k], box=[round(v) for v in b], size=[round(b[2] - b[0]), round(b[3] - b[1])], real_size=[round(landB[k].bounds[2] - landB[k].bounds[0]), round(landB[k].bounds[3] - landB[k].bounds[1])],
                      walk_across_s=round(max(b[2] - b[0], b[3] - b[1]) / WALK), run_across_s=round(max(b[2] - b[0], b[3] - b[1]) / RUN), real_walk_across_s=round(max(landB[k].bounds[2] - landB[k].bounds[0], landB[k].bounds[3] - landB[k].bounds[1]) / WALK),
                      frame=dict(base_centre=[round(v, 1) for v in bc[k]], game_centre=gc[k], size=S[k]), peak_real_m=hb['peak']['h'],
                      peak=(dict(h=round(r['peak'][2], 1), tile=[r['peak'][0], r['peak'][1]]) if r else None), steep_pct=(round(r['steep'] * 100, 1) if r else None),
                      shape=[[round(x, 1), round(y, 1)] for x, y in landG[k].simplify(0.5).exterior.coords][:-1])
    gaps = {}
    for a in range(len(ISLES)):
        for b in range(a + 1, len(ISLES)): gaps[ISLES[a] + '>' + ISLES[b]] = dict(game=round(landG[ISLES[a]].distance(landG[ISLES[b]])), real=round(landB[ISLES[a]].distance(landB[ISLES[b]])))
    ring = unary_union(list(landG.values())).buffer(noboat, 16).simplify(8)
    fence = [list(map(lambda v: round(v, 1), toG('mana', *bxy(p)))) for p in ZB['mana_fence']]
    cellH = SC['detail']['heights_cell_tiles']; hts = {}
    for k, r in R.items():
        sub = r['lev'][cellH // 2::cellH, cellH // 2::cellH]; hts[k] = dict(x0=r['ox'], y0=r['oy'], w=int(sub.shape[1]), h=int(sub.shape[0]), rows=[''.join(np.base_repr(int(min(v, 1295)), 36).lower().rjust(2, '0') for v in row) for row in sub])
    boats = []
    for b in HM['boat_landings']:
        if b['zone'] in zonesOut:
            bx = zonesOut[b['zone']]['box']; cx, cy = (bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2
            zp = next((z['_poly'] for z in zs if z['id'] == b['zone'] and z.get('_poly') is not None), None)
            if zp is not None and not zp.contains(Point(cx, cy)): rp = zp.representative_point(); cx, cy = rp.x, rp.y   # the middle of its box can fall outside a bent outline (Tavua NE camp, 2026-12-14): a point inside it
            boats.append(dict(name=b['name'], zone=b['zone'], x=round(cx), y=round(cy), dx=b['sea'][0], dy=b['sea'][1]))
    for z in zs: z.pop('_poly')
    for z in zs: z['on_foot'] = reach.get(z['id'])
    libs = ['Each island is shrunk about its own middle by its "size" number. Its shape is kept.',
            'The islands are moved closer together (sea shrink %g), then pushed apart to at least %d tiles of open water. Pushed: %s.' % (SC['sea']['shrink'], gap, ', '.join(sorted(pushed)) or 'none'),
            *(['Brought in towards the others, beyond the sea shrink: %s.' % ', '.join('%s (%g of the way)' % (k, f) for k, f in PULL.items())] if PULL else []),
            'Sets (every zone but %s) are %g times bigger next to their island than in real life, never bigger than real size. Where two meet, the nearer keeps the ground.' % (', '.join(sorted(PLAIN)), BOOST),
            'Hills are shrunk with the island, then made lower by the "hills" number and blurred over %g tiles. Heights are in tiles; one step is half a tile.' % SC['hills']['smooth_tiles'],
            'Every trail is cut into the hill so it never climbs faster than %g. Real trails keep their real line; only the ground under them is shaped.' % SC['hills']['trail_climb'],
            'Trails marked real: false, and everything under "things", are made up (set_handmade.json).',
            'The no-boat line is %d tiles out (real: 1,852 m).' % round(noboat)]
    game = dict(note='THE GAME WORLD of the real set. Built by tools/survivor_set/build_game.py from the base truth and set_scale.json. DO NOT EDIT BY HAND. In game tiles: x runs east, y runs south. This is NOT one tile to one metre: see "scale" and "liberties". The true-size world is set_world.json. Shorelines of Mana, Tavua, Yadua and Monu, and the real trails, are from OpenStreetMap: (c) OpenStreetMap contributors.',
                scale=SC, size=[WW, WH], walk_tiles_s=WALK, run_tiles_s=RUN, base_origin=[LON0, LAT0], islands=isl, sea_gaps_tiles=gaps, zones=zs, trails=trailsOut, things=thingsOut, boat=boats, clearings=[dict(zone=c['zone'], to=c['to'], edge=c.get('edge', 0), keep=c.get('keep', 0), rect=bool(c.get('rect'))) for c in HM.get('clearings', []) if c['zone'] in zonesOut],
                heights=dict(note='Height of the ground in steps (one step is half a tile), on a grid of %d-tile squares; two characters a square, base 36. Cell (i, j) of an island is at tile x0 + i*%d, y0 + j*%d.' % (cellH, cellH, cellH), cell=cellH, islands=hts),
                no_boat_line=[[[round(x), round(y)] for x, y in g.exterior.coords] for g in (ring.geoms if ring.geom_type == 'MultiPolygon' else [ring])], mana_fence=fence,
                liberties=libs, crowded=[dict(zone=z, share_of_goal=s) for z, s in crowd], notes=notes, checks=dict(passed=not fails, failed=fails))
    return game, R


if __name__ == '__main__':
    game, R = build()
    txt = json.dumps(game, separators=(',', ':'), default=lambda o: o.item()).replace('},{"id"', '},\n{"id"')
    f = os.path.join(DIR, 'set_game.json')
    print('world %d x %d tiles' % tuple(game['size']))
    for k, v in game['islands'].items(): print('  %-9s size %.2f  %4d x %4d tiles  walk across %d:%02d (real %d:%02d)  top %5.1f tiles (real %d m)' % (k, v['size_setting'], *v['size'], v['walk_across_s'] // 60, v['walk_across_s'] % 60, v['real_walk_across_s'] // 60, v['real_walk_across_s'] % 60, v['peak']['h'], v['peak_real_m']))
    print('crowded:', ', '.join('%s %d%%' % (c['zone'], c['share_of_goal'] * 100) for c in game['crowded']) or 'nothing')
    for n in game['notes']: print('note:', n)
    print('CHECKS:', 'ALL PASSED' if game['checks']['passed'] else 'FAILED'); [print('  FAIL:', x) for x in game['checks']['failed']]
    if '--check' in sys.argv:
        same = os.path.exists(f) and open(f).read() == txt; print('OK: set_game.json is up to date.' if same else 'STALE: run python3 build_game.py'); sys.exit(0 if same and game['checks']['passed'] else 1)
    open(f, 'w').write(txt); print('wrote set_game.json', len(txt) // 1024, 'KB')
    sys.exit(0 if game['checks']['passed'] else 1)
