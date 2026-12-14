/* game_bounds.js - STORY (Survivor). THE EDGE OF YOUR AREA (Tom, 2026-12-14, 03:42 to 03:53, built 04:19).
   "At the edge of the bounds a player just stops" (2026-12-02), never built till now: every area with an outline holds the people the host
   put there. Camps, Ponderosa, the challenge pads and field, Tribal, the oval. No words: the edge is just solid.
   - YOUR AREA is the one the host last put you in. A boat landing sets it (the area the move names, else the smallest outline you are set
     down in); walking into an area never changes it. Home: your tribe's camp. The host's page decides it and sends it (crew.js, 'cast').
   - NO OUTLINE, NO EDGE: standing outside your area (no outline there, or set down just short of it), you walk freely; once inside, its edge
     holds you.
   - The water is the buoys' (game_swim.js): a camp's swim area is part of the camp, so the rope is the edge out there. Scripted walks (the boat, Tribal's walk out) never ask.
   - The host is held too (2026-12-14): his area is where he was dropped or landed.
   - On the water a camp's edge is its rope (its swim area); a pier's landing covers the whole pier (worked out, not drawn).
   Rules only, nothing drawn. Shared by both pages: the host's page (crew.js) asks G.survivorInArea and G.survivorAreaAt of the game inside it. */
(function () {
  'use strict';
  const G = window.G;
  const SKIP = new Set(['closed', 'guard']);                      // not places anyone is put: the closed side, the gates
  const B = () => (G.ISLAND_SET && G.ISLAND_SET.bounds) || [];
  const inPoly = (L, x, y) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const box = b => b._box || (b._box = b.line.reduce((r, p) => [Math.min(r[0], p[0]), Math.min(r[1], p[1]), Math.max(r[2], p[0]), Math.max(r[3], p[1])], [1e9, 1e9, -1e9, -1e9]));
  const size = b => { const r = box(b); return (r[2] - r[0]) * (r[3] - r[1]); };
  const memo = {};
  const K = (x, y) => x + y * 65536;
  /* ON THE WATER, THE ROPE IS THE EDGE (Tom, 2026-12-14, 06:58: "So the bounds will work in land and the ropes in water?" "Outlines should be
     robust. Not a massive headache to redraw."). A camp's ground is its outline AND its swim area (game_swim.js, worked out from the coast and
     TUNE.swim.out), so a swimmer is held by the buoys, never by a line drawn across the water. Nothing to redraw when the swim area changes. */
  const swimOf = name => { const S = G.survivorSwim; if (!S || !S.regionOf) return null; try { return S.regionOf(name); } catch (e) { return null; } };
  /* A PIER'S OUTLINE IS WORKED OUT FROM THE PIER (06:58: "Pier outlines come from the pier itself"): the landing round a pier (the one that
     holds most of its tiles, or the nearest) is its drawn line's tiles plus every tile of the pier and one round it. b.genTiles is what the
     rules ask; b.genLine (traced round those tiles) is what the host's map draws. b.line itself is never changed (world.js keys its layout on it). */
  let prepped = false; const SEA = new Set(['w', 'v', 'vs', 'vw', 've', 'W', 'L', 'K', 'R']);
  function traceTiles(T) {                                       // the outer edge of a set of tiles, as a line of corners, simplified
    const V = (x, y) => (x + 1) + (y + 1) * 65536, edges = new Map(), add = (a, b) => { const k = V(a[0], a[1]); if (!edges.has(k)) edges.set(k, []); edges.get(k).push(b); };
    T.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536);
      if (!T.has(K(x, y - 1))) add([x, y], [x + 1, y]); if (!T.has(K(x + 1, y))) add([x + 1, y], [x + 1, y + 1]);
      if (!T.has(K(x, y + 1))) add([x + 1, y + 1], [x, y + 1]); if (!T.has(K(x - 1, y))) add([x, y + 1], [x, y]); });
    let best = null, bestA = 0; const used = new Set(), XY = k => [k % 65536 - 1, Math.floor(k / 65536) - 1];
    edges.forEach((outs, k0) => outs.forEach((o, oi) => { if (used.has(k0 * 4 + oi)) return; const loop = []; let cur = k0, i = oi, guard = 0;
      while (guard++ < 200000) { if (used.has(cur * 4 + i)) break; used.add(cur * 4 + i); loop.push(XY(cur)); const nx = edges.get(cur)[i]; cur = V(nx[0], nx[1]); const l = edges.get(cur) || []; i = l.findIndex((q, j) => !used.has(cur * 4 + j)); if (i < 0) break; }
      let a = 0; for (let j = 0; j < loop.length; j++) { const p = loop[j], q = loop[(j + 1) % loop.length]; a += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(a) > bestA) { bestA = Math.abs(a); best = loop; } }));
    if (!best) return null;
    const dp = (pts, eps) => { if (pts.length < 3) return pts; let dm = 0, im = 0; const a = pts[0], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      for (let j = 1; j < pts.length - 1; j++) { const d = Math.abs((b[0] - a[0]) * (a[1] - pts[j][1]) - (a[0] - pts[j][0]) * (b[1] - a[1])) / L; if (d > dm) { dm = d; im = j; } }
      return dm > eps ? dp(pts.slice(0, im + 1), eps).slice(0, -1).concat(dp(pts.slice(im), eps)) : [a, b]; };
    const h = Math.floor(best.length / 2); return dp(best.slice(0, h + 1), 0.8).slice(0, -1).concat(dp(best.slice(h).concat([best[0]]), 0.8).slice(0, -1));
  }
  function prep() {
    if (prepped) return; const S = G.ISLAND_SET; if (!S || !S.piers || !G.islandPierOf || !G.islandGround) return; prepped = true;
    const L = B().filter(b => b.kind === 'landing' && b.line);
    S.piers.forEach((pr, i) => {
      const xs = pr.map(q => q[0]), ys = pr.map(q => q[1]), P = new Set();
      for (let y = Math.min(...ys) - 6; y <= Math.max(...ys) + 6; y++) for (let x = Math.min(...xs) - 6; x <= Math.max(...xs) + 6; x++) if (G.islandPierOf(x, y) === i) P.add(K(x, y));
      if (!P.size) return;
      let land = null, most = 0; L.forEach(b => { let n = 0; P.forEach(k => { if (inPoly(b.line, k % 65536 + 0.5, Math.floor(k / 65536) + 0.5)) n++; }); if (n > most) { most = n; land = b; } });
      if (!land) { let dn = 12; L.forEach(b => b.line.forEach(q => pr.forEach(e => { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < dn) { dn = d; land = b; } }))); }
      if (!land) return;
      const T = land.genTiles || new Set();
      if (!land.genTiles) { const r = box(land); for (let y = Math.floor(r[1]); y <= Math.ceil(r[3]); y++) for (let x = Math.floor(r[0]); x <= Math.ceil(r[2]); x++) if (inPoly(land.line, x + 0.5, y + 0.5) && !SEA.has(G.islandGround(x, y))) T.add(K(x, y)); }   // its land only: out on the water the pier is the landing
      P.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) T.add(K(x + dx, y + dy)); });
      land.genTiles = T; land.genPier = i; land._box = null;
    });
    L.forEach(b => { if (!b.genTiles) return; const line = traceTiles(b.genTiles); if (line && line.length > 3) b.genLine = line; delete b._box; });
  }
  G.survivorBoundsPrep = prep;
  /* is a whole-island tile inside the named area? A camp counts its pieces and piers (data.js, G.survivorCampOf); any other area its outline
     and its pieces (an outline marked "of" it) */
  function inArea(name, x, y) {
    prep(); const m = memo[name] || (memo[name] = new Map()), k = x * 65536 + y; if (m.has(k)) return m.get(k);
    const all = B(), b = all.find(q => q.name === name); let v = false;
    if (b && b.line) {
      if (b.kind === 'camp' && G.survivorCampOf) { v = G.survivorCampOf(x, y) === name; if (!v) { const R = swimOf(name); v = !!(R && R.area.has(K(x, y))); } }   // its outline, its piers, and its swim area
      else if (b.genTiles) { v = b.genTiles.has(K(x, y)); if (!v) v = all.some(q => q.of === name && q.line && inPoly(q.line, x + 0.5, y + 0.5)); }
      else { const r = box(b); v = x + 0.5 >= r[0] && x + 0.5 <= r[2] && y + 0.5 >= r[1] && y + 0.5 <= r[3] && inPoly(b.line, x + 0.5, y + 0.5); if (!v) v = all.some(q => q.of === name && q.line && inPoly(q.line, x + 0.5, y + 0.5)); }
    }
    if (m.size > 200000) m.clear();
    m.set(k, v); return v;
  }
  /* the area a tile is in: the smallest outline round it (the oval inside the challenge field), a camp first, a pier or jetty last */
  function areaAt(x, y) {
    if (G.survivorCampOf) { const c = G.survivorCampOf(x, y); if (c) return c; }
    { const S = G.survivorSwim; if (S && S.regionCached) for (const b of B()) if (b.kind === 'camp') { const R = S.regionCached(b.name); if (R && R.area.has(K(x, y))) return b.name; } }   // in a camp's water
    prep(); let best = null;                                      // a pier or a jetty only when nothing else is round it: nobody is held on a jetty
    const better = (b, o) => !o || ((b.kind === 'landing') !== (o.kind === 'landing') ? o.kind === 'landing' : size(b) < size(o));
    B().forEach(b => { if (!b.line || SKIP.has(b.kind) || b.of || b.kind === 'camp') return;
      if (b.genTiles) { if (b.genTiles.has(K(x, y)) && better(b, best)) best = b; return; }
      const r = box(b); if (x + 0.5 < r[0] || x + 0.5 > r[2] || y + 0.5 < r[1] || y + 0.5 > r[3]) return;
      if (inPoly(b.line, x + 0.5, y + 0.5) && better(b, best)) best = b; });
    return best ? best.name : null;
  }
  G.survivorInArea = inArea;
  G.survivorAreaAt = areaAt;
  G.survivorArea = null;                                          // the area the host has put this player in (cast.js sets it from the host's page)
  /* ZORRO IS HELD TOO (Tom, 2026-12-14, 06:51: "apply all the bounds rule to zorro same as players. So I can feel it"; was "The host is never
     held"). His area is the one he is dropped or landed in (crew.js sets G.survivorArea on his own game, as the host's page does for a player). */
  /* THE EDGE: a step from inside your area to outside it is a step into something solid (src/engine_world.js asks) */
  const S = G.story = G.story || {};
  S.fenceAt = function (x, y) {
    if (G.survivorPairStuck && G.survivorPairStuck()) return true;   // holding one end alone, or following the one who steers: your own feet stay (game_pair.js)
    const a = G.survivorArea, w = G.map && G.map.world, P = G.player;
    if (!a || !w || !P) return false;
    const px = w.x0 + P.tx, py = w.y0 + P.ty;
    if (!inArea(a, px, py)) return false;                         // outside it: walk freely
    return !inArea(a, w.x0 + x, w.y0 + y);
  };
})();
