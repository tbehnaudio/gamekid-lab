/* game_swim.js - STORY (Survivor). SWIMMING ON TOP OF THE WATER (Tom, 2026-12-12, on the call). Rules only: story_art.js draws the buoys,
   the stakes, the rope and the water round a swimmer (G.SURVIVOR_VIEW.swim*). Loaded after cast.js.
     - "The whole coast": each camp has its swim area, the water off its own beach, out to TUNE.swim.out tiles ("two screens away"). Only
       your own camp's ("you can only swim from your own camp's beach"; the host keeps to the same buoys). It is worked out once a camp:
       a spread outward from every shore near the camp, each patch of water going to the shore it is nearest to, so camps never share.
     - THE BUOY LINE, like a summer-camp lake: "anchored down with safety stakes ... ropes that are mostly buried in the sand ... a giant
       loop of buoys ... really big end to end". The rope runs round the edge of the area, a buoy every TUNE.swim.gap tiles, staked on the
       sand at its two ends. You cannot swim past it.
     - THE BACKPACK: "the lightest color water ... would allow for standing ... But then if you wanted to get into ... any of the blue, that
       would require taking your backpack off." With it on you wade in the shallows (w) and the foam (v); the blue (lagoon L, breakers K,
       deep W) needs it set down. Coral (R) is never swum through.
     - Half walking speed ("yes it does"), "a little glidey" (TUNE.swim.glide tiles on after you let go), and "if somebody were to just be
       swimming on the surface all the way out to the buoys, then there should be a slow drift inland", straight in ("They should just drift
       straight"), never touching your speed while you swim.
     - Carry, don't use: while swimming A does nothing with what you hold; A2 lets it go and it sinks where you are ("it would sink to the
       bottom and you would have to dive and grab it"). Everything sinks.
     - A storm closes the sea: swimmers wash up on the nearest beach. When the host moves you (an event), your backpack goes back on first.
       Gone offline in the water: back on the nearest beach when you come back (TUNE.swim.offline).
   The engine is not changed: what blocks a step is the story's own list (G.SOLID, the way the boat turns it inside out) and the engine's
   hook for things that stand on the map (G.things.blocked), which this file supplies. */
(function () {
  'use strict';
  const G = window.G; if (!G || !G.islandGround || !window.SURVIVOR_CATALOG) return;
  const SW = window.SURVIVOR_CATALOG.TUNE.swim;
  const F = () => G.S.flags;
  const WADE = t => t === 'w' || t === 'v' || t === 'vs' || t === 'vw' || t === 've';
  const BLUE = t => t === 'W' || t === 'L' || t === 'K';
  const WET = t => WADE(t) || BLUE(t);
  const LAND = t => !WET(t) && t !== 'R';
  const K = (x, y) => x + y * 65536;
  const ground = (x, y) => G.islandGround(x, y);
  /* ---------------- the swim areas ---------------- */
  const regions = {};
  const bounds = () => ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).filter(q => q.kind === 'camp');
  function regionOf(camp) {
    if (regions[camp] !== undefined) return regions[camp];
    const B = bounds().find(q => q.name === camp); if (!B || !G.survivorCampOf) return (regions[camp] = null);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; B.line.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    const pad = SW.out + 6; x0 = Math.floor(x0 - pad); y0 = Math.floor(y0 - pad); x1 = Math.ceil(x1 + pad); y1 = Math.ceil(y1 + pad);
    const inBox = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const lab = new Map(), dist = new Map(), src = new Map(); let q = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = ground(x, y); if (!WET(t)) continue;
      for (const [dx, dy] of D) { const u = ground(x + dx, y + dy); if (LAND(u) && u !== 'p') {   /* the beach is the shore, not a pier (a pier is the camp's ground, but its sides are not a beach) */ const mine = G.survivorCampOf(x + dx, y + dy) === camp; if (!lab.has(K(x, y)) || mine) { lab.set(K(x, y), mine ? 1 : 0); dist.set(K(x, y), 0); src.set(K(x, y), K(x, y)); } } }
      if (lab.has(K(x, y))) q.push([x, y]); }
    for (let d = 1; q.length && d <= SW.out; d++) { const nq = [];
      for (const [x, y] of q) { const l = lab.get(K(x, y)); for (const [dx, dy] of D) { const a = x + dx, b = y + dy, k = K(a, b); if (!inBox(a, b) || lab.has(k) || !WET(ground(a, b))) continue; lab.set(k, l); dist.set(k, d); src.set(k, src.get(K(x, y))); nq.push([a, b]); } }
      q = nq; }
    const area = new Map(); lab.forEach((l, k) => { if (l === 1) area.set(k, dist.get(k)); });
    /* the rope: just outside the area, on the water that touches it (so it never sits on a swimmer) */
    const edge = new Set(), stakes = [];
    area.forEach((d, k) => { const x = k % 65536, y = Math.floor(k / 65536);
      for (const [dx, dy] of D) { const a = x + dx, b = y + dy, kk = K(a, b); if (!area.has(kk) && WET(ground(a, b))) edge.add(kk); } });
    /* the stakes: where the rope comes ashore, one at each end */
    edge.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536);
      if (!D.some(([dx, dy]) => (area.get(K(x + dx, y + dy)) ?? 9) <= 1)) return;
      for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (LAND(ground(a, b)) && ground(a, b) !== 'p' && !stakes.some(s => Math.abs(s[0] - a) + Math.abs(s[1] - b) < 12)) stakes.push([a, b, x, y]); } });
    /* ALONG THE COAST (for the dive: "take the whole coast ... scale it down ... still make it long and then just map it"): the shore's
       tiles in order, end to end (the farthest from any, then the distance from that end, round the shore), and every tile of the area
       by how far along the coast its nearest shore is (s) and how far out it is (d). */
    const shore = [...area.keys()].filter(k => area.get(k) === 0), sh = new Set(shore), along = new Map(); let off = 0;
    const walk = from => { const m = new Map([[from, 0]]); let f = [from], far = from;
      while (f.length) { const n = []; for (const k of f) { const x = k % 65536, y = Math.floor(k / 65536); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const kk = K(x + dx, y + dy); if (sh.has(kk) && !m.has(kk)) { m.set(kk, m.get(k) + 1); n.push(kk); if (m.get(kk) > m.get(far)) far = kk; } } } f = n; }
      return { m, far }; };
    for (const k of shore) { if (along.has(k)) continue; const a = walk(walk(k).far).m; let top = 0; a.forEach((v, kk) => { along.set(kk, off + v); top = Math.max(top, v); }); off += top + 6; }
    /* WHICH WAY IS LEFT (Tom, 2026-12-12: "you have the left and the right wrong ... when I swim to the left, I should be hitting the pier, but
       I'm not. I'm swimming away from it"): face the open sea from this beach; along the coast, your left is the side view's left. */
    { let ox = 0, oy = 0, n = 0, sx = 0, sy = 0; area.forEach((d, k) => { const s0 = src.get(k); if (s0 == null || d < 3) return; ox += (k % 65536) - (s0 % 65536); oy += Math.floor(k / 65536) - Math.floor(s0 / 65536); n++; });
      const lx = oy, ly = -ox; let m = 0, cnt = 0; shore.forEach(k => { const v = along.get(k); if (v != null) { m += v; cnt++; } }); m = cnt ? m / cnt : 0;
      let corr = 0; shore.forEach(k => { const v = along.get(k); if (v == null) return; sx = k % 65536; sy = Math.floor(k / 65536); corr += (v - m) * (sx * lx + sy * ly); });
      if (n && corr > 0) { const top = Math.max(...along.values()); along.forEach((v, k) => along.set(k, top - v)); } }   // the numbers ran to the left: turn them round
    const S = new Map(), bySD = new Map(); area.forEach((d, k) => { const v = along.get(src.get(k)); if (v == null) return; S.set(k, v); const row = bySD.get(v) || (bySD.set(v, []), bySD.get(v)); row.push([k, d]); });
    /* THE REEF A RAFT FLOATS OVER (Tom, 2026-12-12, 18:55: "Yes, that's what I want"): the coral joined to your swim area, any depth */
    const reef = new Set(); { let f = []; area.forEach((d, k) => f.push(k));
      while (f.length) { const n = []; for (const k of f) { const x = k % 65536, y = Math.floor(k / 65536); for (const [dx, dy] of D) { const a = x + dx, b = y + dy, kk = K(a, b); if (!inBox(a, b) || reef.has(kk) || area.has(kk) || ground(a, b) !== 'R') continue; reef.add(kk); n.push(kk); } } f = n; } }
    return (regions[camp] = { camp, area, edge, stakes, S, bySD, reef, length: off - 6 });
  }
  let lastCamp = null;
  const myCamp = () => { const S = G.survivorCrew && G.survivorCrew().season, me = G.S && F().me, t = S && me && (S.tribes || []).find(q => q.name === me.tribe), b = t && G.islandBeach && G.islandBeach(t.camp);
    if (b) return G.survivorCampOf(b.x, b.y); const w = G.map && G.map.world, c = w && G.player ? G.survivorCampOf(w.x0 + G.player.tx, w.y0 + G.player.ty) : null; if (c) lastCamp = c; return c || lastCamp; };   // (with no tribe yet: the camp whose sand you last stood on)
  /* the host has no camp of his own: the area of whichever camp the water is off (the same buoys as everyone) */
  function areaFor(wx, wy) { if (G.HOSTMODE) { for (const b of bounds()) { const R = regionOf(b.name); if (R && R.area.has(K(wx, wy))) return R; } return null; }
    const c = myCamp(), R = c && regionOf(c); return R && R.area.has(K(wx, wy)) ? R : null; }
  const storm = () => !!(G.survivorRain && G.survivorRain() === 2);
  const onReef = (wx, wy) => { if (G.HOSTMODE) return bounds().some(b => { const R = regionOf(b.name); return R && R.reef.has(K(wx, wy)); }); const c = myCamp(), R = c && regionOf(c); return !!(R && R.reef.has(K(wx, wy))); };
  /* ---------------- what blocks a step ---------------- */
  let shook = 0;
  function blocked(map, x, y) {
    if (!G.map || !G.map.world || map !== G.mapId || (G.S && F().boat)) return false;
    const w = G.map.world, wx = w.x0 + x, wy = w.y0 + y, t = ground(wx, wy);
    if (G.S && F().raft) { if (t === 'R') return !onReef(wx, wy); if (!WET(t)) return true; }   // the raft stays on the water (and floats over your reef): A at the sand steps you off
    if (!WET(t)) { const h = here(); return t === 'p' && !!h && WET(ground(h[0], h[1])) && !(G.S && F().raft); }   // out of the water on the beach only, never up a pier ("Place to jump from", 18:33)
    if (storm()) return true;
    if (!areaFor(wx, wy)) return true;
    if (G.S && F().raft) return false;
    if (BLUE(t) && !(G.S && F().packAt)) { if (Date.now() - shook > 900) { shook = Date.now(); G.survivorPackShake = Date.now(); } return true; }   // the backpack button gives a little shake: take it off to swim
    return false;
  }
  const prev = G.things; G.things = Object.assign(prev || {}, { blocked: (m, x, y) => blocked(m, x, y) || !!(prev && prev.blocked && prev.blocked !== G.things.blocked && prev.blocked(m, x, y)) });
  const FOOT = G.FOOT_SOLID || G.SOLID, OPEN_WET = new Set(['w', 'v', 'vs', 'vw', 've', 'W', 'L', 'K']);
  /* a tile cut corner to corner (the 45-degree shore, 'a~b'): open to a swimmer if each half is water or ground you can walk on (Tom, 18:34:
     "I think it's the 45 degree angles that are blocking me") */
  const openHalf = q => OPEN_WET.has(q) || !FOOT.has(q);
  const raftOpen = t => !!(G.S && G.S.flags && G.S.flags.raft) && typeof t === 'string' && t.split('~').some(q => q === 'R') && t.split('~').every(q => q === 'R' || openHalf(q));   // coral, to a raft (blocked() keeps it to your own reef)
  const SWIM_SOLID = { has: t => OPEN_WET.has(t) || raftOpen(t) ? false : typeof t === 'string' && t.indexOf('~') > 0 && t.split('~').every(openHalf) && t.split('~').some(q => OPEN_WET.has(q)) ? false : FOOT.has(t), add: t => FOOT.add(t), delete: t => FOOT.delete(t), forEach: f => FOOT.forEach(f) };
  G.SWIM_SOLID = SWIM_SOLID;
  /* ---------------- where you are ---------------- */
  const here = () => { const w = G.map && G.map.world, P = G.player; return w && P ? [w.x0 + P.tx, w.y0 + P.ty] : null; };
  const inWater = () => { const h = here(); return !!h && WET(ground(h[0], h[1])); };
  const swimming = () => { const h = here(); return !!h && BLUE(ground(h[0], h[1])); };
  const regionCached = camp => regions[camp];   // (no work: the host's map draws only what is already worked out)
  G.survivorSwim = { regionOf, regionCached, areaFor, swimming, inWater, myCamp, WET, BLUE, WADE, dbg: () => ({ still, driftAt, glideLeft, wasMoving }) };   // (tests, and the dive)
  /* ---------------- each frame: the list that blocks, the pace, the glide, the drift ---------------- */
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const held = () => G.input && G.input.held && ['up', 'down', 'left', 'right'].some(d => G.input.held(d));
  const stepOpen = (dx, dy) => { const P = G.player, x = P.tx + dx, y = P.ty + dy, t = G.map.t[y] && G.map.t[y][x]; return typeof t === 'string' && !G.SOLID.has(t) && !G.things.blocked(G.mapId, x, y) && !G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y); };
  const step = (dx, dy, dir) => { const P = G.player; P.dir = dir || P.dir; P.mx = dx; P.my = dy; P.prog = 0; P.moving = true; P.speed = 1; };
  const BACK = { up: 'down', down: 'up', left: 'right', right: 'left' };
  let shakeSeen = 0, wasMoving = false, lastDir = null, glideLeft = 0, still = 0, driftAt = 0, drifting = false, gliding = false;
  function swimFrame() {
    if (G.state.scene !== 'world' || !G.map || !G.map.world || !G.S) return;
    const P = G.player, f = F();
    if (!f.boat) { const h = here(), near = h && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => WET(ground(h[0] + dx, h[1] + dy)));
      if (near && G.SOLID !== SWIM_SOLID) G.SOLID = SWIM_SOLID; else if (!near && G.SOLID === SWIM_SOLID) G.SOLID = FOOT; }
    else { if (G.SOLID === SWIM_SOLID) G.SOLID = FOOT; wasMoving = P.moving; return; }   // in the boat: the boat's own rules (world.js)
    if (f.raft) { wasMoving = P.moving; return; }                                       // on the raft: game_raft.js
    const sw = swimming();
    /* a lit trail torch into the sea goes out; you swim on carrying it, like a spear or a frond (Tom, 2026-12-12, 18:49). The tribal torch stays lit till snuffed (2026-12-14, 10:53) */
    if (sw && f.hand === 'ttorch_l') { f.hand = 'ttorch'; f.handLit = null; G.audio.sfx('bump'); G.toast('THE TORCH WENT OUT'); G.autosave(); }
    /* the backpack button's little shake (survivor.html, .sv-shake) */
    if (G.survivorPackShake && G.survivorPackShake !== shakeSeen) { shakeSeen = G.survivorPackShake; const k = document.querySelector('#gk-pad [data-k=start]'); if (k) { k.classList.remove('sv-shake'); void k.offsetWidth; k.classList.add('sv-shake'); setTimeout(() => k.classList.remove('sv-shake'), 450); } }
    if (sw && P.moving && P.speed > 1) P.speed = 1;                                         // half walking speed, on top and under
    if (storm() && inWater() && !G.busy) { ashore('THE SEA IS CLOSED IN A STORM'); return; }
    if (G.busy || G.dlg || G.listUI) { wasMoving = P.moving; return; }
    /* the glide: let go while swimming and you go on a little */
    if (!P.moving && !wasMoving) drifting = gliding = false;
    if (held()) gliding = false;
    /* (a glide step is a step too: it must not top the glide up again, or a tap swims on for ever. Tom, 18:37: "when you just press an
       arrow direction, it just keeps going. It's not a glide.") */
    if (P.moving) { if (drifting) glideLeft = 0; else if (!gliding) { glideLeft = sw ? SW.glide : 0; lastDir = P.dir; still = 0; } }
    else if (!drifting && wasMoving && sw && glideLeft > 0 && !held()) { const d = DIRS[lastDir]; glideLeft--; if (d && stepOpen(d[0], d[1])) { gliding = true; step(d[0], d[1], lastDir); } }
    /* the current: still on the surface, it takes you straight in, a tile at a time */
    if (sw && !P.moving && !held()) { still += 1 / 60;
      if (still >= SW.idle && Date.now() >= driftAt) { const h = here(), R = areaFor(h[0], h[1]); driftAt = Date.now() + SW.drift * 1000;
        if (R) { const d0 = R.area.get(K(h[0], h[1])); let best = null; for (const [dir, [dx, dy]] of Object.entries(DIRS)) { const d1 = R.area.get(K(h[0] + dx, h[1] + dy)); if ((d1 != null && (d1 < d0 || (BACK[lastDir] === dir && d1 <= d0))) || (d1 == null && LAND(ground(h[0] + dx, h[1] + dy)))) { const v = d1 == null ? -1 : d1, back = BACK[lastDir] === dir; if (!best || (back && !best[4]) || (!best[4] && v < best[3])) best = [dx, dy, dir, v, back]; } }   /* any way in that is the way you came wins: straight in, as Tom asked (2026-12-14) */
          if (best && stepOpen(best[0], best[1])) { const keep = P.dir; step(best[0], best[1], best[2]); P.dir = keep; drifting = true; } } } }
    else if (!sw) still = 0;
    wasMoving = P.moving;
  }
  /* out of the water onto the nearest sand (a storm, the host moving you, coming back from offline) */
  function ashore(say) {
    const h = here(); if (!h) return false; const w = G.map.world;
    for (let r = 1; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = h[0] + dx, y = h[1] + dy, t = ground(x, y);
      if (t === 's' || t === 'e') { G.ISLAND.go({ x, y }, false); if (say) G.toast(say); return true; } }
    return false; }
  G.survivorAshore = ashore;
  const world = G.updateWorld;
  G.updateWorld = function () { world(); swimFrame(); };
  /* the host moves you (an event, a trip): out of the water, your backpack back on, then on your way */
  const go = G.ISLAND && G.ISLAND.go;
  if (go) G.ISLAND.go = function (to, say) { if (G.S && !G.HOSTMODE && inWater() && to && typeof to === 'object' && say !== false && G.survivorPackOn) G.survivorPackOn(); return go.apply(this, arguments); };
  /* back from offline in the water: on the beach */
  let woke = false;
  G.overlays.unshift(function swimWake() { if (woke || !G.S || G.state.scene !== 'world' || !G.map || !G.map.world) return; woke = true; if (inWater() && swimming()) ashore(); });
  /* ---------------- the buttons while swimming: carry, don't use ---------------- */
  const C = G.story && G.story.controls;
  if (C) {
    const a = C.a && C.a.tap, a2 = C.a2 && C.a2.tap;
    if (a) C.a.tap = function () { if (swimming() && !F().boat && !F().raft) { G.audio.sfx('bump'); return; } return a.apply(this, arguments); };   // (on the raft you fish, as from the sand)
    if (a2) C.a2.tap = function () {
      if (swimming() && !F().boat && F().hand) { const h = here(), item = F().hand; F().hand = null; G.survivorSink(item, h[0], h[1]); G.audio.sfx('move'); G.toast('IT SINKS'); G.autosave && G.autosave(); return; }
      return a2.apply(this, arguments); };
  }
  /* ---------------- drawing (story_art.js): the rope, buoys, stakes; the water round anyone in it ---------------- */
  G.overlays.unshift(function swimDraw() {
    if (G.state.scene !== 'world' || !G.map || !G.map.world || !G.at || !G.cam || G.isIso()) return;
    const w = G.map.world, V = G.SURVIVOR_VIEW; if (!V || !V.swimBuoy) return;
    const tx0 = Math.floor(G.cam.x / 16) - 1, ty0 = Math.floor(G.cam.y / 16) - 1, cx = w.x0 + tx0, cy = w.y0 + ty0;
    const camps = G.HOSTMODE ? bounds().map(b => b.name) : [myCamp()];
    camps.forEach(c => { const R = c && regionOf(c); if (!R) return;
      for (let y = cy; y < cy + 11; y++) for (let x = cx; x < cx + 12; x++) { const k = K(x, y); if (!R.edge.has(k)) continue; const a = G.at(x - w.x0, y - w.y0);
        V.swimRope(a.x, a.y, [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([dx, dy]) => R.edge.has(K(x + dx, y + dy))));
        if ((x + y) % SW.gap === 0) V.swimBuoy(a.x, a.y, G.tick + x * 7); }
      R.stakes.forEach(s => { if (s[0] < cx - 1 || s[0] > cx + 12 || s[1] < cy - 1 || s[1] > cy + 11) return; const a = G.at(s[0] - w.x0, s[1] - w.y0), b = G.at(s[2] - w.x0, s[3] - w.y0); V.swimStake(a.x, a.y, b.x, b.y); }); });
    /* anyone in the water: the water laps over them (the hero, and the others the game shows) */
    /* THE WATER OVER YOU, SMOOTHLY (Tom, 2026-12-12: at the pier "a bit of a blink or a jitter"): the plain water of the tile's own kind (never the
       picture of a slanted square, which carried a piece of pier or sand over you), and the waterline eased from one step to the next */
    const topOf = t => BLUE(t) ? 9 : WADE(t) ? 13 : 16, waterPic = t => G.tiles[t] || G.tiles.w || null;
    const lap = (px, py, tx, ty, nx, ny, prog) => { const t0 = ground(w.x0 + tx, w.y0 + ty), t1 = nx == null ? t0 : ground(w.x0 + nx, w.y0 + ny), a = topOf(t0), b = topOf(t1);
      const tp = Math.round(a + (b - a) * Math.min(1, (prog || 0) / 16)); if (tp >= 16) return; V.swimLap(px, py, waterPic(WET(t1) && (prog || 0) > 8 ? t1 : WET(t0) ? t0 : t1), tp === 9 ? 'swim' : tp, G.tick); };
    const P = G.player, pp = { x: P.tx * 16 + P.mx * Math.round(P.prog) - G.cam.x, y: P.ty * 16 + P.my * Math.round(P.prog) - G.cam.y };
    if (!F().boat && !F().raft) { if (G.survivorDiveSink > 0) { V.swimLap(pp.x, pp.y, G.tiles[(G.map.t[P.ty] || [])[P.tx]] || null, 'swim', G.tick, G.survivorDiveSink); V.swimBubbles(pp.x, pp.y, G.tick); if (V.swimSplash) V.swimSplash(pp.x, pp.y, Math.round(G.survivorDiveSink * 20)); } else lap(pp.x, pp.y, P.tx, P.ty, P.moving ? P.tx + P.mx : null, P.moving ? P.ty + P.my : null, P.moving ? P.prog : 0); }
    if (G.survivorSurfaceAt && G.tick - G.survivorSurfaceAt < 21 && V.swimSplash && !G.survivorDiving) V.swimSplash(pp.x, pp.y, G.tick - G.survivorSurfaceAt);   // up through the line: a splash ring
    G.npcs.forEach(n => { if (n.map !== G.mapId || !n.cast) return; if (n.pose && n.pose.raft) return; if (n.pose && n.pose.dive) { V.swimBubbles(n.tx * 16 + n.mx * Math.round(n.prog || 0) - G.cam.x, n.ty * 16 + n.my * Math.round(n.prog || 0) - G.cam.y, G.tick + n.tx * 5); return; } if (n.hidden) return; lap(n.tx * 16 + n.mx * Math.round(n.prog || 0) - G.cam.x, n.ty * 16 + n.my * Math.round(n.prog || 0) - G.cam.y, n.tx, n.ty, n.moving ? n.tx + n.mx : null, n.moving ? n.ty + n.my : null, n.moving ? n.prog : 0); });
  });
  /* the overlays drawn first are the world's own layer: put these after the world but under the night (game_body.js) */
})();
