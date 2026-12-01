/* world.js - STORY (Survivor test island). THE BIG ISLAND: open country to explore, grown from the chart in
   island_chart.js (a small pixel map of a real island in Fiji that Tom chose as the inspiration).

   How it works
   - The chart is 140 squares by 116. Every square becomes K by K tiles, so the island is thousands of tiles
     across. K is the one number that sets the scale (see "How big" below).
   - Nothing is stored: any tile of the island is worked out from its place alone (the chart round it, plus a
     little steady randomness), so the same spot always looks the same.
   - It is still made of rooms, as the engine wants. But the rooms OVERLAP: each is a 32 by 32 block with an
     10 tile border that it shares with its neighbours. When you step out of a block the game moves you to the
     next room at the very same spot, and because the border is wider than half the screen, the picture on the
     screen does not change at all. You never see a room change. It feels like one open world.
   - Things on the ground and the backpack are remembered by their place on the whole island, so they are
     there whichever room shows them.

   How big: at K = 24 the island is about 2,950 tiles from west to east. That is roughly eight minutes at a walk
   and five at a run, and about half an hour to walk right round the shore. */
(function () {
  'use strict';
  const G = window.G, C = G.C, I = G.ISLAND, CHART = G.ISLAND_CHART;
  const CW = CHART[0].length, CH = CHART.length;
  const K = 24;                                   // tiles to one square of the chart: the scale of the island
  const CS = 32, MG = 10, RS = CS + MG * 2;       // a room is a CS block plus a border of MG tiles shared with its neighbours (wide enough for the iso view too)
  const F = () => G.S.flags;

  /* ---------------- steady randomness: the same answer for the same place, every time ---------------- */
  function hash(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function noise(x, y, s) {                       // smooth: hills and hollows of randomness
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  /* ---------------- reading the chart ---------------- */
  const sq = (cx, cy) => (cx < 0 || cy < 0 || cx >= CW || cy >= CH) ? '~' : CHART[cy][cx];
  /* how much of one kind of square is round a tile: 1 in the middle of such a square, fading to 0 a square away */
  function amount(gx, gy, kinds) {
    const u = (gx + 0.5) / K - 0.5, v = (gy + 0.5) / K - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
    const a = kinds.includes(sq(x0, y0)) ? 1 : 0, b = kinds.includes(sq(x0 + 1, y0)) ? 1 : 0, c = kinds.includes(sq(x0, y0 + 1)) ? 1 : 0, d = kinds.includes(sq(x0 + 1, y0 + 1)) ? 1 : 0;
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const LAND = '.rwvfakx', ROAD = 'rvkx';
  const isRoad = (cx, cy) => ROAD.includes(sq(cx, cy));
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  }
  /* how far a tile is from the nearest track, in tiles. Tracks join the middles of neighbouring road squares. */
  function trackDist(gx, gy) {
    const u = (gx + 0.5) / K + (noise(gx / 11, gy / 11, 21) - 0.5) * 0.3, v = (gy + 0.5) / K + (noise(gx / 11, gy / 11, 22) - 0.5) * 0.3;
    const cx = Math.floor(u), cy = Math.floor(v); let best = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const ax = cx + i, ay = cy + j; if (!isRoad(ax, ay)) continue;
      const px = ax + 0.5, py = ay + 0.5; let linked = false;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if ((!ox && !oy) || !isRoad(ax + ox, ay + oy)) continue;
        if (ox && oy && (isRoad(ax + ox, ay) || isRoad(ax, ay + oy))) continue;     // a corner already joined the long way round
        linked = true; best = Math.min(best, segDist(u, v, px, py, px + ox / 2, py + oy / 2));
      }
      if (!linked) best = Math.min(best, Math.hypot(u - px, v - py));
    }
    return best * K;
  }

  /* ---------------- the one place the hand-made rooms and the big island meet ---------------- */
  /* West along the hand-made beach you come out on the island's south shore, at a signpost. */
  let GATE = null;
  function shoreValue(gx, gy) { return amount(gx, gy, LAND) + (noise(gx / 6, gy / 6, 1) - 0.5) * 0.2 + (noise(gx / 19, gy / 19, 2) - 0.5) * 0.26; }
  function findGate() {
    const k = CHART.findIndex(r => r.includes('k')), kx = k < 0 ? 85 : CHART[k].indexOf('k');
    const gx = kx * K + (K >> 1);
    for (let gy = (k < 0 ? 91 : k) * K; gy < CH * K; gy++) { const a = shoreValue(gx, gy), b = shoreValue(gx, gy + 2); if (a < 0.72 && a >= 0.62 && b >= 0.56) return { x: gx, y: gy }; }
    return { x: gx, y: 100 * K };
  }
  function special(gx, gy) {                      // the signpost and the track to camp, and clear sand round them
    const dx = gx - GATE.x, dy = gy - GATE.y;
    if (dx === 0 && dy === -1) return 'S';
    if ((dx === 1 || dx === 2) && (dy === 0 || dy === 1)) return 'p';
    if (Math.abs(dx) <= 3 && dy >= -2 && dy <= 2) return 's';
    return null;
  }
  const isGate = (gx, gy) => (gx === GATE.x + 2) && (gy === GATE.y || gy === GATE.y + 1);

  /* ---------------- what is at any tile of the island ---------------- */
  function ground(gx, gy) {
    const sp = special(gx, gy); if (sp) return sp;
    const land = shoreValue(gx, gy);
    if (land < 0.13) return 'W';
    if (land < 0.17) return noise(gx / 4, gy / 4, 14) > 0.42 ? 'K' : 'W';       // breakers along the outer edge of the reef
    if (land < 0.36) return noise(gx / 4, gy / 4, 13) > 0.7 ? 'R' : 'L';        // the lagoon, with reef in patches
    if (land >= 0.43 && land < 0.57 && noise(gx / 16, gy / 16, 15) > 0.64) return 'D';   // mangroves hold some stretches of shore
    if (land < 0.50) return 'w';
    if (land < 0.54) return 'e';
    const h = hash(gx, gy, 9);
    if (land < 0.80) {                            // the beach: a wide strip of sand, palms, a few rocks
      if (noise(gx / 5, gy / 5, 7) > 0.8 && h < 0.5) return 'r';
      return h > 0.965 ? 'P' : h > 0.953 ? 'V' : 's';                           // coconut palms and pandanus
    }
    const cx = Math.floor(gx / K), cy = Math.floor(gy / K), here = sq(cx, cy), track = trackDist(gx, gy);
    if (here === 'x') { const ox = gx - cx * K - (K >> 1), oy = gy - cy * K - (K >> 1), d = Math.hypot(ox, oy); if (!ox && !oy) return 'X'; if (d < 6) return (d > 4.4 && d < 5.4 && h < 0.6) ? 'r' : 'p'; }
    if (amount(gx, gy, 'v') > 0.42) {             // a village: huts in rows on worn ground
      const lx = ((gx % 7) + 7) % 7, ly = ((gy % 6) + 6) % 6;
      if (lx >= 1 && lx <= 3 && ly >= 1 && ly <= 2 && hash(Math.floor(gx / 7), Math.floor(gy / 6), 31) < 0.6) {    // a house: 3 tiles by 2, and only where all six fit
        const hx = gx - (lx - 1), hy = gy - (ly - 1); let room = true;
        for (let j = 0; j < 2 && room; j++) for (let i = 0; i < 3; i++) if (trackDist(hx + i, hy + j) <= 2.5 || amount(hx + i, hy + j, 'v') <= 0.42 || sq(Math.floor((hx + i) / K), Math.floor((hy + j) / K)) === 'x') { room = false; break; }
        if (room) return 'Hb' + ((ly - 1) * 3 + (lx - 1));
      }
      return 'p';
    }
    if (track < 1.5) return 'p';
    if (amount(gx, gy, 'a') > 0.5) return 's';
    if (amount(gx, gy, 'w') > 0.5) return (noise(gx / 5, gy / 5, 3) > 0.7 && track > 3) ? 'w' : (h < 0.05 ? 'b' : 'q');
    if (amount(gx, gy, 'f') > 0.5) return h < 0.03 ? 'b' : 'y';
    if (track > 3 && noise(gx / 8, gy / 8, 4) + (noise(gx / 3, gy / 3, 5) - 0.5) * 0.2 > 0.68) return '#';
    if (h < 0.06) return 't';
    if (h < 0.10) return 'b';
    if (h < 0.118) return 'A';
    if (h < 0.4 && noise(gx / 10, gy / 10, 6) > 0.78) return 'm';
    return 'g';
  }

  /* ---------------- rooms cut from the island ---------------- */
  const idOf = (cx, cy) => 'w' + cx + '_' + cy;
  const RANK = { W: 0, K: 0, L: 0.5, R: 0.5, w: 1, e: 2, s: 3, '#': 3.5 };          // which ground cuts into which on a slant: sea into shore, shore into grass, thick jungle into open grass
  const rank = t => (RANK[t] == null ? 4 : RANK[t]);
  /* work out one room of the island. It is not put in the game here, so the crew view can use it for its map too. */
  function make(cx, cy) {
    const x0 = cx * CS - MG, y0 = cy * CS - MG, raw = [];
    for (let y = -1; y <= RS; y++) { const row = []; for (let x = -1; x <= RS; x++) row.push(ground(x0 + x, y0 + y)); raw.push(row); }
    const at = (x, y) => raw[y + 1][x + 1], m = [];
    for (let y = 0; y < RS; y++) { const row = []; for (let x = 0; x < RS; x++) row.push(at(x, y)); m.push(row); }
    /* the shore, and the edge of the thick jungle, run on a slant wherever they turn a corner; a level shore gets a line of foam */
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) {
      const a = at(x, y); if (!'LwesgqyR'.includes(a)) continue;
      const n = at(x, y - 1), s = at(x, y + 1), w = at(x - 1, y), e = at(x + 1, y), ra = rank(a);
      const cut = a === 'R' ? null : [['ne', n, e, s, w], ['nw', n, w, s, e], ['se', s, e, n, w], ['sw', s, w, n, e]].find(q => q[1] === q[2] && 'WLwes#'.includes(q[1]) && rank(q[1]) < ra && q[3] !== q[1] && q[4] !== q[1]);
      if (cut) I.half(m, x, y, cut[1], cut[0]);
      else if (a === 'w') { const side = n === 'e' ? 'v' : s === 'e' ? 'vs' : w === 'e' ? 'vw' : e === 'e' ? 've' : null; if (side) m[y][x] = side; }   // foam where the shallows meet the wet sand
    }
    return { id: idOf(cx, cy), w: RS, h: RS, t: m, name: 'THE ISLAND', music: 'island', world: { cx, cy, x0, y0 } };
  }
  function build(cx, cy) {
    const room = make(cx, cy), id = room.id, x0 = room.world.x0, y0 = room.world.y0;
    G.maps[id] = room;
    const ways = [];
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) if (isGate(x0 + x, y0 + y)) ways.push(I.way(x, y, 'beach', 1, 5 + (y0 + y - GATE.y), 'right'));
    G.WARPS[id] = ways;
    /* what lies on the ground here, and the backpack if it was set down here */
    const f = G.S && G.S.flags;
    if (f) {
      (f.ground || []).forEach(g => { if (g.map === 'world') put(room, g.x, g.y, g.item); });
      if (f.packAt && f.packAt.map === 'world') put(room, f.packAt.x, f.packAt.y, 'pack');
    }
    I.things().forEach(c => { if (c.map === 'world' && I.kinds[c.kind]) put(room, c.x, c.y, c.kind); });   // what the crew has placed out here
    return room;
  }
  function put(room, gx, gy, item) { const x = gx - room.world.x0, y = gy - room.world.y0; if (x >= 0 && y >= 0 && x < RS && y < RS) I.lay(room.id, x, y, item); }
  function ensure(cx, cy) {
    const id = idOf(cx, cy);
    if (!G.maps[id]) {
      build(cx, cy);
      const loaded = Object.keys(G.maps).filter(k => G.maps[k].world && k !== id && k !== G.mapId && k !== entry().id);
      if (loaded.length > 10) loaded.slice(0, loaded.length - 10).forEach(k => { delete G.maps[k]; delete G.WARPS[k]; });   // forget rooms far behind
    }
    return G.maps[id];
  }
  /* the room and the tile in it for a place on the island */
  function roomFor(gx, gy) { const cx = Math.floor(gx / CS), cy = Math.floor(gy / CS); return { cx, cy, id: idOf(cx, cy), x: gx - (cx * CS - MG), y: gy - (cy * CS - MG) }; }
  const entry = () => roomFor(GATE.x - 1, GATE.y);

  /* places on the island are remembered in whole-island tiles (see data.js, G.ISLAND) */
  const whereWas = I.where, roomsWas = I.rooms;
  I.where = (map, x, y) => { const r = G.maps[map]; return (r && r.world) ? { map: 'world', x: r.world.x0 + x, y: r.world.y0 + y } : whereWas(map, x, y); };
  I.rooms = p => {
    if (p.map !== 'world') return roomsWas(p);
    return Object.keys(G.maps).map(k => G.maps[k]).filter(r => r.world && p.x >= r.world.x0 && p.y >= r.world.y0 && p.x < r.world.x0 + RS && p.y < r.world.y0 + RS).map(r => [r.id, p.x - r.world.x0, p.y - r.world.y0]);
  };
  I.sync = function () {                          // a new or loaded game: build the rooms needed right now
    if (!GATE) GATE = findGate();
    const e = entry(); ensure(e.cx, e.cy);
    const m = /^w(-?\d+)_(-?\d+)$/.exec((G.S && G.S.map) || '');
    if (m) {
      const at = G.S.flags && G.S.flags.worldAt;                  // the saved place in whole-island tiles: right whatever size the rooms are
      if (at) { const r = roomFor(at.x, at.y); ensure(r.cx, r.cy); G.S.map = r.id; G.S.x = r.x; G.S.y = r.y; } else ensure(+m[1], +m[2]);
    }
    zone = null;
  };

  /* after every step out there: if the hero has left the middle block of this room, carry on in the next room,
     at the same spot. The screen does not change, so nobody sees it happen. */
  let zone = null;
  const ZONES = [['NORTH-WEST SHORE', 'THE NORTH COAST', 'THE NORTH CAPE'], ['WEST BAY', 'THE HIGHLANDS', 'THE EAST COAST'], ['SOUTH-WEST POINT', 'THE SOUTH SHORE', 'THE SOUTH-EAST REEF']];
  function zoneOf(gx, gy) {
    const cx = gx / K, cy = gy / K, mid = CHART.findIndex(r => r.includes('x'));
    if (mid >= 0 && Math.hypot(cx - CHART[mid].indexOf('x'), cy - mid) < 7) return 'THE HEART OF THE ISLAND';
    return ZONES[cy < 40 ? 0 : cy < 78 ? 1 : 2][cx < 50 ? 0 : cx < 95 ? 1 : 2];
  }
  I.step = function () {
    const r = G.map && G.map.world; if (!r) { zone = null; F().worldAt = null; return; }
    const P = G.player, gx = r.x0 + P.tx, gy = r.y0 + P.ty, to = roomFor(gx, gy);
    F().worldAt = { x: gx, y: gy };
    if (to.cx !== r.cx || to.cy !== r.cy) {
      ensure(to.cx, to.cy);
      const run = G.run, dx = to.x - P.tx, dy = to.y - P.ty;
      G.loadMap(to.id, to.x, to.y, P.dir);
      if (run) { run.tx += dx; run.ty += dy; G.run = run; }     // a run to a tapped spot carries on
    }
    const z = zoneOf(gx, gy);
    if (z !== zone) { if (zone !== null || !F().seenIsland) { G.toast(z); } zone = z; if (!F().seenIsland) { F().seenIsland = true; G.unlock('island'); } }
  };
  G.islandPlace = function () {                   // where the hero is, in whole-island tiles (the camp counts as the signpost)
    const r = G.map && G.map.world, P = G.player;
    return r ? { x: r.x0 + P.tx, y: r.y0 + P.ty, out: true } : { x: GATE.x, y: GATE.y, out: false };
  };
  G.islandScale = { K, CS, MG, across: CW * K, down: CH * K };
  G.islandRoomAt = (gx, gy) => { const r = roomFor(gx, gy); ensure(r.cx, r.cy); return r; };   // the room and tile for a place (tools and tests)
  G.islandGate = () => GATE;
  G.islandMake = make;                             // one room of the island, by block number, for the crew's map
  G.islandChart = CHART;
  /* the host moves the player without the walk: out to the island's shore by the signpost, or back to camp */
  I.go = function (to) {
    if (G.state.scene !== 'world' || G.busy || !G.map) return;
    if (to === 'island') { const e = entry(); ensure(e.cx, e.cy); G.loadMap(e.id, e.x, e.y, 'left'); zone = null; I.step(); }
    else if (to && typeof to === 'object') { const r = roomFor(to.x, to.y); ensure(r.cx, r.cy); if (!G.SOLID.has(G.maps[r.id].t[r.y][r.x])) { G.loadMap(r.id, r.x, r.y, 'down'); zone = null; I.step(); } }
    else G.loadMap('camp', 10, 10, 'down');
    G.audio.sfx('move'); G.toast(to === 'camp' ? 'THE HOST BRINGS YOU TO CAMP' : 'THE HOST MOVES YOU');
  };

  /* the hand-made beach gets a way out at its west end */
  const buildWas = G.buildMaps;
  G.buildMaps = function () {
    const maps = buildWas();
    if (!GATE) GATE = findGate();
    maps.beach.t[5][0] = 'p'; maps.beach.t[6][0] = 'p';
    return maps;
  };
  (function () {
    GATE = findGate(); const e = entry();
    G.WARPS.beach.push(I.way(0, 5, e.id, e.x, e.y, 'left'), I.way(0, 6, e.id, e.x, e.y + 1, 'left'));
  })();

  /* ---------------- ISLAND MAP: the chart, and where you are on it ---------------- */
  let mapOn = false, chartPic = null;
  const INK = { '~': C.SK, '.': C.MT, r: C.PE, w: C.TL, v: C.WN, f: C.RO, a: C.BT, k: C.PE, x: C.IN };
  G.overlays.push(function drawIslandMap() {
    if (!mapOn) return;
    if (!chartPic) { const c = G.makeCanvas(CW, CH); CHART.forEach((row, y) => { for (let x = 0; x < CW; x++) c.p.px(x, y, INK[row[x]] == null ? C.MT : INK[row[x]]); }); chartPic = c.c; }
    G.rect(0, 0, 160, 144, C.IN); G.rect(9, 17, CW + 2, CH + 2, C.CR);
    G.ctx.drawImage(chartPic, 10, 18);
    G.text('THE ISLAND', 10, 5, C.CR); G.text(G.btn('B') + ' BACK', 160 - 10 - (G.btn('B').length + 5) * 6, 5, C.SK);
    const at = G.islandPlace(), mx = 10 + Math.floor(at.x / K), my = 18 + Math.floor(at.y / K), on = (G.tick >> 3) & 1;
    const gx = 10 + Math.floor(GATE.x / K), gy = 18 + Math.floor(GATE.y / K);
    G.rect(gx - 1, gy - 1, 3, 3, C.RB);                                               // camp
    G.rect(mx - 2, my - 2, 5, 5, on ? C.IN : C.CR); G.rect(mx - 1, my - 1, 3, 3, on ? C.CR : C.RB);   // you
    G.text(at.out ? zoneOf(at.x, at.y) : 'AT CAMP', 10, 136, C.CR);
  });
  G.islandMap = async function () {
    mapOn = true; G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'b' || b === 'start') break; }
    mapOn = false; G.audio.sfx('select');
  };
})();
