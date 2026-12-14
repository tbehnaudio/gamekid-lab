/* game_bounds.js - STORY (Survivor). THE EDGE OF YOUR AREA (Tom, 2026-12-14, 03:42 to 03:53, built 04:19).
   "At the edge of the bounds a player just stops" (2026-12-02), never built till now: every area with an outline holds the people the host
   put there. Camps, Ponderosa, the challenge pads and field, Tribal, the oval. No words: the edge is just solid.
   - YOUR AREA is the one the host last put you in. A boat landing sets it (the area the move names, else the smallest outline you are set
     down in); walking into an area never changes it. Home: your tribe's camp. The host's page decides it and sends it (crew.js, 'cast').
   - NO OUTLINE, NO EDGE: standing outside your area (no outline there, or set down just short of it), you walk freely; once inside, its edge
     holds you.
   - The water is the buoys' (game_swim.js); they stop at the camp's line already. Scripted walks (the boat, Tribal's walk out) never ask.
   - The host is never held.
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
  /* is a whole-island tile inside the named area? A camp counts its pieces and piers (data.js, G.survivorCampOf); any other area its outline
     and its pieces (an outline marked "of" it) */
  function inArea(name, x, y) {
    const m = memo[name] || (memo[name] = new Map()), k = x * 65536 + y; if (m.has(k)) return m.get(k);
    const all = B(), b = all.find(q => q.name === name); let v = false;
    if (b && b.line) {
      if (b.kind === 'camp' && G.survivorCampOf) v = G.survivorCampOf(x, y) === name;
      else { const r = box(b); v = x + 0.5 >= r[0] && x + 0.5 <= r[2] && y + 0.5 >= r[1] && y + 0.5 <= r[3] && inPoly(b.line, x + 0.5, y + 0.5); if (!v) v = all.some(q => q.of === name && q.line && inPoly(q.line, x + 0.5, y + 0.5)); }
    }
    if (m.size > 200000) m.clear();
    m.set(k, v); return v;
  }
  /* the area a tile is in: the smallest outline round it (the oval inside the challenge field), a camp first, a pier or jetty last */
  function areaAt(x, y) {
    if (G.survivorCampOf) { const c = G.survivorCampOf(x, y); if (c) return c; }
    let best = null;                                              // a pier or a jetty only when nothing else is round it: nobody is held on a jetty
    const better = (b, o) => !o || ((b.kind === 'landing') !== (o.kind === 'landing') ? o.kind === 'landing' : size(b) < size(o));
    B().forEach(b => { if (!b.line || SKIP.has(b.kind) || b.of || b.kind === 'camp') return; const r = box(b); if (x + 0.5 < r[0] || x + 0.5 > r[2] || y + 0.5 < r[1] || y + 0.5 > r[3]) return;
      if (inPoly(b.line, x + 0.5, y + 0.5) && better(b, best)) best = b; });
    return best ? best.name : null;
  }
  G.survivorInArea = inArea;
  G.survivorAreaAt = areaAt;
  G.survivorArea = null;                                          // the area the host has put this player in (cast.js sets it from the host's page)
  /* THE EDGE: a step from inside your area to outside it is a step into something solid (src/engine_world.js asks) */
  const S = G.story = G.story || {};
  S.fenceAt = function (x, y) {
    if (G.survivorPairStuck && G.survivorPairStuck()) return true;   // holding one end alone, or following the one who steers: your own feet stay (game_pair.js)
    const a = G.survivorArea, w = G.map && G.map.world, P = G.player;
    if (!a || G.HOSTMODE || !w || !P) return false;
    const px = w.x0 + P.tx, py = w.y0 + P.ty;
    if (!inArea(a, px, py)) return false;                         // outside it: walk freely
    return !inArea(a, w.x0 + x, w.y0 + y);
  };
})();
