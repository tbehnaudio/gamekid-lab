/* game_dive.js - STORY (Survivor). THE DIVE (Tom, 2026-12-11 and 2026-12-12): over the deep water, B2 takes you down into the side view.
   Rules only; story_art.js draws it (G.SURVIVOR_VIEW.dive, diveSink). Loaded after game_swim.js.
     - THE POOL: "think of it like you have the lap pool ... take the whole coast ... scale it down ... still make it long and then just map
       it". One straight strip a camp, as long as its stretch of coast (game_swim.js: each swim tile's place along the coast, s, and how far
       out, d). The view depends only on where you are along the coast ("the view in the underwater swimming room would be the same no
       matter what ... No matter how far out you went down").
     - THE FLOOR: three layers ("a layer of like dark wet sand after the bedrock and then the like ocean sand"), its depth from the real
       coast (deeper where the deep water comes close in), smoothed, two sizes of mound, no slope steeper than 45 degrees ("make sure to use
       the smoothing out and industry standard methods"). Most of it within an empty belly's breath; a few pockets deep enough that only a
       full belly gets down, has TUNE.dive.hang seconds there ("there should always be at least a little bit of hang time"), and back.
     - BREATH follows the belly (15, 30, 45 seconds: "keep them, and then tune them as needed"); empty, you pop up unharmed. Back on top it
       comes back in TUNE.dive.refill seconds; you may go down again at once on what has come back ("Quick refill").
     - Bright by day ("very visible down there in the day, not too dark"); at night dimmed, moonlit, no light of your own.
     - THE SPEAR: A jabs straight ahead; a fish on it, two at most. Fish swim back and forth; "approaching it from the front ... a little bit
       punishing": one that sees you darts out of reach; from behind you get right up to it ("a bit of a timing game"). A school is its
       shoal's other window: a fish taken from one is gone from the other ("two different places to drain from it").
     - THE WRECKS: fixed, from set_dive.js. Things let go sink and lie on the floor ("it's always going to be reachable"); A picks one up
       (a second hand under the water: the spear in one, a find in the other).
     - COMING UP: "along the beach, you come up where you swam to, and out from shore, as far out as you dived."
     - Others: they see your bubbles at the surface ("little like bubbling animations"), moving smoothly; divers see each other below.
     - Sound: the music muffled, little bubbles, a splash coming up (src/audio.js, muffle).
     - THE SNORKEL (a reward): "with the snorkel, you're on the surface, but you have the side view": float at the top and watch, as long
       as you like, and go down when you choose. */
(function () {
  'use strict';
  const G = window.G; if (!G || !G.survivorSwim || !window.SURVIVOR_CATALOG) return;
  const CAT = window.SURVIVOR_CATALOG, DV = CAT.TUNE.dive, SW = CAT.TUNE.swim, DATA = window.SURVIVOR_DIVE || { wrecks: [] };
  const F = () => G.S.flags, K = (x, y) => x + y * 65536, SWIM = G.survivorSwim;
  const V = 0.05;                                                // tiles a frame: half the walk (the engine's walk is 1.6 dots a frame; a tile is 16)
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const smooth = (s, seed, scale) => { const i = Math.floor(s / scale), t = s / scale - i, a = hash(i, seed), b = hash(i + 1, seed), u = t * t * (3 - 2 * t); return a + (b - a) * u; };
  const deepest = () => Math.floor((DV.breath[1] - DV.hang) * V * 60 / 2 * 0.92);   // a full belly's breath, down, the hang, and up
  /* ---------------- the pool of a camp ---------------- */
  const pools = {};
  function poolOf(camp) {
    if (pools[camp] !== undefined) return pools[camp];
    const R = SWIM.regionOf(camp); if (!R || !R.length) return (pools[camp] = null);
    const L = R.length + 1, seed = [...camp].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 65521, 7), raw = new Array(L).fill(null);
    R.bySD.forEach((row, s) => { let w = Infinity; row.forEach(([k, d]) => { if (G.islandGround(k % 65536, Math.floor(k / 65536)) === 'W') w = Math.min(w, d); });
      const steep = w === Infinity ? 0 : Math.max(0, 1 - w / SW.out); raw[s] = DV.floor[0] + (DV.floor[1] - DV.floor[0]) * steep; });
    for (let s = 0; s < L; s++) if (raw[s] == null) { let a = s - 1, b = s + 1; while (a >= 0 && raw[a] == null) a--; while (b < L && raw[b] == null) b++; raw[s] = a < 0 ? (b < L ? raw[b] : DV.floor[0]) : b >= L ? raw[a] : raw[a] + (raw[b] - raw[a]) * (s - a) / (b - a); }
    let dep = raw.slice(); for (let pass = 0; pass < 2; pass++) dep = dep.map((_, s) => { let n = 0, t = 0; for (let k = -5; k <= 5; k++) { const q = s + k; if (q >= 0 && q < L) { t += dep[q]; n++; } } return t / n; });
    dep = dep.map((v, s) => Math.min(DV.floor[1] + 1, v + (smooth(s, seed, 12) - 0.5) * 2.4 + (smooth(s, seed + 9, 4) - 0.5) * 0.8));   // two sizes of mound
    const P = deepest(), pockets = [];
    /* the deep pockets: DV.pockets of them, wide enough that their sides keep to 45 degrees all the way down (a trench, not a hole) */
    for (let i = 0; i < DV.pockets; i++) { const c = Math.round(L * (i + 0.5 + (hash(seed, i + 3) - 0.5) * 0.4) / DV.pockets), hw = Math.round((P - DV.floor[0]) * 1.15) + DV.pocketW; if (c < 8 || c > L - 8) continue; pockets.push(c);
      for (let s = Math.max(0, c - hw); s <= Math.min(L - 1, c + hw); s++) { const u = Math.abs(s - c) / hw; dep[s] = Math.max(dep[s], P - (P - DV.floor[0]) * u * 1.1 - (u < 0.08 ? 0 : 0)); } }
    const wrecks = DATA.wrecks.filter(w => w.camp === camp).map(w => ({ id: w.id, kind: w.kind, x: Math.round(w.along * (L - 1)) }));
    wrecks.forEach(w => { const flat = Math.min(DV.floor[1], dep[w.x]); for (let s = w.x - 3; s <= w.x + 3; s++) if (s >= 0 && s < L) dep[s] = flat; });   // a wreck sits on a flat of the floor
    /* the floor in dots, one a column, never steeper than 45 degrees: ease every column to within a dot of its neighbours, both ways */
    const W = L * 16, fy = new Array(W); for (let x = 0; x < W; x++) { const s = x / 16, i = Math.min(L - 2, Math.floor(s)), t = s - i; fy[x] = Math.round(16 * (dep[i] + (dep[i + 1] - dep[i]) * t * t * (3 - 2 * t))); }
    for (let x = 1; x < W; x++) fy[x] = Math.max(fy[x - 1] - 1, Math.min(fy[x - 1] + 1, fy[x])); for (let x = W - 2; x >= 0; x--) fy[x] = Math.max(fy[x + 1] - 1, Math.min(fy[x + 1] + 1, fy[x]));
    /* THE FLOOR IN BLOCKS (Tom, 2026-12-12, 22:30, his drawing: "no more bedrock. this is the design i want now"): sand blocks the size of a
       tile, 45-degree ramps between a block and the next one down, flat tops; under the flat sea floor a row of sand then a row of dark packed
       sand; some mounds are stone. (His drawing is not to scale for depth: the depths stay as they were.) The floor you bump is the blocks. */
    const NB = Math.ceil(W / 16), H = []; for (let i = 0; i < NB; i++) { let t = 0, n = 0; for (let x = i * 16; x < Math.min(W, i * 16 + 16); x++) { t += fy[x]; n++; } H.push(Math.max(1, Math.round(t / n / 16))); }
    for (let i = 1; i < NB; i++) H[i] = Math.max(H[i - 1] - 1, Math.min(H[i - 1] + 1, H[i])); for (let i = NB - 2; i >= 0; i--) H[i] = Math.max(H[i + 1] - 1, Math.min(H[i + 1] + 1, H[i]));   // a block at a time: every step is a 45-degree ramp
    for (let x = 0; x < W; x++) { const i = Math.floor(x / 16), u = (x % 16) + 0.5; let y = H[i] * 16;
      const l = i > 0 && H[i - 1] < H[i], r = i < NB - 1 && H[i + 1] < H[i];
      if (l && r) y = Math.min((H[i] - 1) * 16 + u, H[i] * 16 - u);                                // a dip between two: a V
      else if (l) y = (H[i] - 1) * 16 + u;                                                         // a ramp down from the shallower block on the left
      else if (r) y = H[i] * 16 - u;                                                               // a ramp up to the shallower block on the right
      fy[x] = Math.round(y); }
    const F = H.map((_, i) => { let m = 0; for (let k = -8; k <= 8; k++) { const q = H[i + k]; if (q != null) m = Math.max(m, q); } return m; });   // the flat sea floor round each block
    const stone = H.map((_, i) => hash(seed + 97, Math.floor(i / 6)) < 0.3);                        // some mounds are stone (a stretch at a time)
    const base = (Math.max(...H) + 2) * 16;
    /* a little life on the floor, sparse (18:23: "There should be some sparse stuff going on"): coral and seaweed, the same every time */
    const clumps = []; for (let s0 = 1; s0 < L - 1; s0++) { if (hash(seed + 71, s0) > (DV.clumps || 0)) continue; const x = s0 + hash(seed + 5, s0) * 0.8; if (wrecks.some(w => Math.abs(w.x - x) < 3)) continue;
      clumps.push({ x, kind: hash(seed + 13, s0) < 0.45 ? 'weed' : hash(seed + 17, s0) < 0.75 ? 'coral' : 'shell', h: 5 + Math.round(hash(seed + 29, s0) * 7), n: 2 + Math.round(hash(seed + 31, s0) * 2) }); }
    return (pools[camp] = { camp, R, L, fy, pockets, wrecks, deepest: P, seed, base, H, F, stone, clumps });
  }
  const floorAt = (pool, x) => pool.fy[Math.max(0, Math.min(pool.fy.length - 1, Math.round(x * 16)))] / 16;   // tiles below the surface
  /* where a tile of the swim area is along the pool, and back: the tile at the surface for a place along the pool, as far out as d */
  const sOf = (R, wx, wy) => { const v = R.S.get(K(wx, wy)); if (v != null) return v; let best = null; R.S.forEach((s, k) => { const x = k % 65536, y = Math.floor(k / 65536), e = Math.abs(x - wx) + Math.abs(y - wy); if (!best || e < best[1]) best = [s, e]; }); return best ? best[0] : 0; };
  function surfaceTile(R, s, d) { let best = null; const s0 = Math.round(s);   // the nearest tile in both: along the coast and out from it (a bay's far water belongs to shore a little either side)
    for (let r = 0; r < 60 && !(best && r > 14); r++) for (const q of r ? [s0 - r, s0 + r] : [s0]) { const row = R.bySD.get(q); if (!row) continue; row.forEach(([k, dd]) => { const e = r + 2 * Math.abs(dd - d); if (!best || e < best[1]) best = [k, e]; }); }
    return best ? [best[0] % 65536, Math.floor(best[0] / 65536)] : null; }
  /* ---------------- breath ---------------- */
  const full = () => { const b = G.survivorBelly ? G.survivorBelly().v : 0.5; return DV.breath[0] + (DV.breath[1] - DV.breath[0]) * Math.max(0, Math.min(1, b)); };
  const breathNow = () => { const f = F(), up = f.upAt || 0, frac = Math.min(1, (Date.now() - up) / (DV.refill * 1000)), left = f.breathLeft == null ? full() : f.breathLeft; return left + (full() - left) * frac; };
  /* ---------------- the fish: each shoal of the camp is a school here ---------------- */
  const boatName = {};                                            // the shoals go by the boat's name for a camp (game_fishing.js): the one whose beach is on this camp's ground
  const shoalCamp = camp => { if (boatName[camp] !== undefined) return boatName[camp]; const b = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).find(q => { const be = G.islandBeach && G.islandBeach(q.name); return be && G.survivorCampOf(be.x, be.y) === camp; }); return (boatName[camp] = b ? b.name : null); };
  function schools(pool) { const nm = shoalCamp(pool.camp), list = nm && G.survivorShoals ? G.survivorShoals(nm) : []; return list.filter(sh => sh.left > 0).map(sh => ({ sh, x: sOf(pool.R, sh.x, sh.y), n: sh.left, key: sh.camp + ':' + sh.i })); }
  const dart = {};                                                // a fish that saw you: off out of reach for a moment
  /* ONE SCHOOL FOR EVERYONE (Tom, 2026-12-13, 07:12: "It's a shared world"): the fish swim by the clock on the wall, not by this game's own
     frame count, so two divers at the same spot see the same fish in the same places; how many are left is the camp's shoal, shared already */
  const T = () => Math.floor(Date.now() / (1000 / 60));
  function fishOf(pool, t) {
    const out = []; schools(pool).forEach((sc, j) => { const fl = floorAt(pool, sc.x), mid = Math.min(fl - 1.5, Math.max(2.5, fl * 0.55));
      for (let i = 0; i < sc.n; i++) { const ph = hash(j * 13 + i, pool.seed) * 6.28, sp = 0.012 + hash(i, j + 5) * 0.01, k = sc.key + '#' + i, dd = dart[k];
        let x = sc.x + Math.sin(t * sp + ph) * DV.spread, y = mid + (hash(i, j) - 0.5) * 2.2 + Math.sin(t * sp * 1.7 + ph) * 0.3, dir = Math.cos(t * sp + ph) >= 0 ? 1 : -1;
        if (dd) { const age = (t - dd.t) / 60; if (age > DV.settle) delete dart[k]; else { const e = age < 0.4 ? age / 0.4 : 1 - (age - 0.4) / (DV.settle - 0.4); x += dd.dir * DV.dart * Math.max(0, e); dir = dd.dir; } }
        out.push({ x, y, dir, k, sc }); } });
    return out; }
  /* ---------------- going down ---------------- */
  const canDive = () => { if (!G.S || F().boat || G.busy) return false; const w = G.map && G.map.world, P = G.player; if (!w) return false; return G.islandGround(w.x0 + P.tx, w.y0 + P.ty) === 'W' && !!SWIM.areaFor(w.x0 + P.tx, w.y0 + P.ty); };
  let now = null; G.survivorDiving = false; G.freeStick = false;
  async function dive(snorkel) {
    const w = G.map.world, P = G.player, wx = w.x0 + P.tx, wy = w.y0 + P.ty, R = SWIM.areaFor(wx, wy); if (!R) return;
    const pool = poolOf(R.camp); if (!pool) return; const f = F(), d0 = R.area.get(K(wx, wy)) || 0;
    const was = G.busy; G.busy = true; G.input.clear();
    /* "the dive down should actually animate from above to make it look like you are going down in the spot that you're in" */
    if (!snorkel) { for (let i = 0; i <= 24; i++) { G.survivorDiveSink = i / 24; await G.frame(); } }
    G.survivorDiveSink = 0; G.survivorDiving = true; G.freeStick = true; if (G.audio.muffle) G.audio.muffle(true);
    const S = now = { pool, x: sOf(R, wx, wy), y: snorkel ? 0.2 : 0.15, vx: 0, vy: snorkel ? 0 : 0.09, splash: snorkel ? 0 : 20, dir: P.dir === 'left' ? -1 : 1, d0, t: 0, breath: breathNow(), full: full(), snorkel: !!snorkel, jab: 0, left: false, say: null, sayT: 0 };
    const fishAt = () => fishOf(pool, T());
    try {
      while (!S.left) {
        await G.frame(); S.t++; if (S.splash > 0) S.splash--;
        const top = S.y <= 0.25, floating = S.snorkel;
        if (!floating) S.breath -= 1 / 60;
        if (S.breath <= 0) { S.breath = 0; S.say = 'OUT OF BREATH'; break; }                // pops up, unharmed
        const h = d => G.input.held && G.input.held(d), ax = (h('right') ? 1 : 0) - (h('left') ? 1 : 0), ay = S.snorkel ? 0 : (h('down') ? 1 : 0) - (h('up') ? 1 : 0);   // (looking through the snorkel you float along the top)
        if (ax) S.dir = ax;
        const dg = ax && ay ? Math.SQRT1_2 : 1;                                                // DIAGONALS, as on top (Tom, 2026-12-12: "there needs to be swimming diagonally ... like a top-down view of itself"): the same speed any way
        S.vx += (ax * V * dg - S.vx) * DV.ease; S.vy += (ay * V * dg - S.vy) * DV.ease;        // "a little glidey": eased in, and on a little after you let go
        if (ax || ay) { const want = ay === 0 ? 0 : ax === 0 ? ay * 2 : ay; if (want === S.tiltWant) S.tiltN = (S.tiltN || 0) + 1; else { S.tiltWant = want; S.tiltN = 0; } if (S.tiltN >= 4 || S.tilt == null) S.tilt = want; }   // which way he points, in 45-degree steps (level, 45, straight up or down), once held a moment: letting go of a diagonal one key at a time does not flick him
        S.x = Math.max(0, Math.min(pool.L - 1, S.x + S.vx)); S.y = Math.min(floorAt(pool, S.x) - 0.7, S.y + S.vy);
        if (S.y < 0) { const rising = ay < 0 || S.vy < -0.01; S.y = 0; S.vy = 0;
          /* UP THROUGH THE LINE (Tom, 2026-12-12: "it needs to show the character kind of like swimming up ... kicking up"; going down and up
             "mirror each other"): you kick up to the flat line, break it with a splash, and the top view takes over there */
          if (rising && !S.snorkel) { S.up = 1; for (let i = 0; i <= 16; i++) { S.y = -0.25 * i / 16; S.splash = 16 - i; await G.frame(); S.t++; } break; } }                           // up through the top: you come up (with the snorkel you float there; B takes your face out)
        if (S.jab > 0) S.jab--;
        /* the fish see you from the front */
        fishAt().forEach(q => { if (dart[q.k]) return; const dx = S.x - q.x, dy = S.y - q.y; if (Math.abs(dy) < 1.4 && Math.abs(dx) < DV.sees && Math.sign(dx) === q.dir) dart[q.k] = { t: T(), dir: -Math.sign(dx) }; });
        let b = G.input.pop();
        if ((b === 'b' || b === 'a') && S.snorkel) break;                                       // with the snorkel, A (or B) takes your face out of the water
        if (b === 'b2' && S.snorkel) { S.snorkel = false; S.vy = 0.05; G.audio.sfx('move'); continue; }   // B2: down you go, a real dive from here
        if (b === 'a' && !S.snorkel) await act(S, fishAt());
        if (b === 'a2' && F().hand) { const it = F().hand2 || F().hand; if (F().hand2) F().hand2 = null; else F().hand = null; G.survivorSink(it, 0, 0, { pool: pool.camp, px: S.x }); S.say = 'IT SINKS'; S.sayT = G.tick; }
        if (S.t % 150 === 0 && G.audio.tone) G.audio.tone(700 + Math.random() * 500, 0.05);    // a little bubble now and then
        /* to the host and everyone else you are at the surface above where you are (your bubbles), as far out as you went down */
        if (S.t % 10 === 0) { const st = surfaceTile(pool.R, S.x, S.d0); if (st && G.map && G.map.world) { const ww = G.map.world, rx = st[0] - ww.x0, ry = st[1] - ww.y0; if (rx >= 0 && ry >= 0 && rx < G.map.w && ry < G.map.h) { G.player.tx = rx; G.player.ty = ry; } } }
      }
    } finally {
      now = null; G.survivorDiving = false; G.freeStick = false; if (G.audio.muffle) G.audio.muffle(false);
      f.breathLeft = S.breath; f.upAt = Date.now(); G.busy = was; G.input.clear();
      const st = surfaceTile(pool.R, S.x, S.d0);                                                // "along the beach, you come up where you swam to, and out from shore, as far out as you dived"
      if (st) { const ww = G.map.world, rx = st[0] - ww.x0, ry = st[1] - ww.y0; if (rx >= 0 && ry >= 0 && rx < G.map.w && ry < G.map.h) { G.player.tx = rx; G.player.ty = ry; G.player.mx = G.player.my = 0; G.player.moving = false; } else G.ISLAND.go({ x: st[0], y: st[1] }, false); }
      G.survivorSurfaceAt = G.tick; G.audio.sfx('door'); if (S.say) G.toast(S.say); G.autosave && G.autosave();   // (a splash ring on top: game_swim.js)
    }
  }
  /* THE HOST UNDER THE WATER (Tom, 2026-12-12: "tap the deep water on the map, the side view opens"; "the pool is its own map"). From the host's
     page, with no swim: his own game goes to the side view at the stretch he tapped. No breath, free to move; B comes back up. To hide a thing
     (opts.place): A puts it on the floor there, or in the wreck if he is at one, and the page is told (opts.done). To watch (opts.watch): he
     sees whoever is diving there. On the host's page his game shows in the small console. */
  async function hostDive(wx, wy, opts) {
    const R = SWIM.areaFor(wx, wy) || (SWIM.regionOf && (window.G.ISLAND_SET.bounds || []).filter(b => b.kind === 'camp').map(b => SWIM.regionOf(b.name)).find(q => q && q.area.has(K(wx, wy)))); if (!R || now) return false;
    const pool = poolOf(R.camp); if (!pool) return false; const was = G.busy; G.busy = true; G.input.clear(); G.survivorDiving = true; G.freeStick = true;
    const S = now = { pool, x: sOf(R, wx, wy), y: 1.5, vx: 0, vy: 0, dir: 1, d0: R.area.get(K(wx, wy)) || 0, t: 0, breath: 1, full: 1, snorkel: false, host: true, place: opts && opts.place || null, jab: 0, left: false, say: opts && opts.place ? 'A: HIDE IT HERE' : 'B: BACK UP', sayT: G.tick + 60 };
    try { while (true) { await G.frame(); S.t++;
      const h = d => G.input.held && G.input.held(d), ax = (h('right') ? 1 : 0) - (h('left') ? 1 : 0), ay = (h('down') ? 1 : 0) - (h('up') ? 1 : 0); if (ax) S.dir = ax;
      S.vx += (ax * V * 1.5 - S.vx) * DV.ease; S.vy += (ay * V * 1.5 - S.vy) * DV.ease; S.x = Math.max(0, Math.min(pool.L - 1, S.x + S.vx)); S.y = Math.max(0, Math.min(floorAt(pool, S.x) - 0.7, S.y + S.vy));
      const b = G.input.pop(); if (b === 'b' || b === 'start') break;
      if (b === 'a' && S.place) { const wk = pool.wrecks.find(q => Math.abs(q.x - S.x) < 1.6 && floorAt(pool, q.x) - S.y < 3), c = Object.assign({}, S.place, { map: 'dive', x: 0, y: 0 });
        if (wk) c.wreck = wk.id; else { c.pool = pool.camp; c.px = Math.round(S.x * 10) / 10; }
        if (opts.done) opts.done(c); G.audio.sfx('select'); break; } } }
    finally { now = null; G.survivorDiving = false; G.freeStick = false; G.busy = was; G.input.clear(); }
    return true; }
  /* A under the water: the spear jabs; empty-handed, or with a free second hand, pick up what lies on the floor; at a wreck, search it */
  async function act(S, fish) {
    const f = F(), pool = S.pool;
    const lying = (G.survivorCrew().seabed || []).map((q, i) => ({ q, i, x: q.pool === pool.camp ? q.px : (q.pool ? null : sOf(pool.R, q.x, q.y)) })).filter(o => o.x != null && (o.q.pool === pool.camp || SWIM.areaFor(o.q.x, o.q.y) === pool.R));
    const near = lying.find(o => Math.abs(o.x - S.x) < 0.9 && floorAt(pool, o.x) - S.y < 1.6);
    if (near && (!f.hand || !f.hand2)) { const c = G.survivorCrew(); c.seabed.splice(near.i, 1); if (!f.hand) f.hand = near.q.item; else f.hand2 = near.q.item; G.audio.sfx('select'); S.say = 'GOT IT'; S.sayT = G.tick; G.survivorCrewSave && G.survivorCrewSave(); return; }
    const wreck = pool.wrecks.find(wk => Math.abs(wk.x - S.x) < 1.6 && floorAt(pool, wk.x) - S.y < 3);
    if (wreck) { await searchWreck(S, wreck); return; }
    /* a thing the host hid in the sand (crew.things, map 'dive', pool, px): A on it, as at a wreck */
    const spot = (G.survivorCrew().things || []).find(t => t.map === 'dive' && t.pool === pool.camp && t.px != null && t.holds && !t.found && Math.abs(t.px - S.x) < 0.9 && floorAt(pool, t.px) - S.y < 1.8);
    if (spot) { await searchWreck(S, { id: spot.id, spot }); return; }
    if (f.hand !== 'fishgear') { G.audio.sfx('bump'); return; }
    S.jab = 10; G.audio.sfx('bump');
    const hit = fish.find(q => !dart[q.k] && (q.x - S.x) * S.dir > 0 && Math.abs(q.x - S.x) <= DV.jab && Math.abs(q.y - S.y) < 0.7);
    /* THE SPEAR IS FULL, SHOWN NOT SAID (Tom, 2026-12-13, 07:00): the fish you thrust at darts off, and the fish on the spear give a wiggle */
    if ((f.spearFish || 0) >= DV.spear) { if (hit) dart[hit.k] = { t: T(), dir: S.dir }; S.wiggle = G.tick; return; }
    if (hit && G.survivorShoalTake && G.survivorShoalTake(hit.sc.sh, 1)) { f.spearFish = (f.spearFish || 0) + 1; G.audio.sfx('win'); S.say = 'A FISH!'; S.sayT = G.tick; G.autosave && G.autosave(); }
  }
  /* a wreck: what the host hid in it (crew.things, map 'dive', wreck: its id), found the way a hiding place is on land (presses, a key) */
  const presses = {};
  async function searchWreck(S, wk) {
    const c = wk.spot ? wk.spot : (G.survivorCrew().things || []).find(t => t.map === 'dive' && t.wreck === wk.id && t.holds && !t.found);
    const key = c && c.lock && c.lock.key ? (F().finds || []).find(n => n.item === 'key' && n.key === c.id) : null;
    const open = c && (!c.lock || !c.lock.key || key), need = key ? 1 : (c && c.need) || 3;
    presses[wk.id] = (presses[wk.id] || 0) + 1; G.audio.sfx('bump');
    if (presses[wk.id] < need) { S.say = 'SEARCH' + '.'.repeat(presses[wk.id]); S.sayT = G.tick; return; }
    presses[wk.id] = 0;
    if (!open) { S.say = 'NOTHING IN THERE'; S.sayT = G.tick; return; }
    c.found = G.HOSTMODE ? 'HOST' : 'YOU'; if (key) F().finds.splice(F().finds.indexOf(key), 1);
    const it = c.holds.type, f = F();
    if (it === 'idol' || it === 'advantage' || it === 'note' || it === 'key') (f.finds = f.finds || []).push(Object.assign({ item: it, name: c.holds.name || window.SURVIVOR_CATALOG.THINGS[it].word, text: c.holds.text || '' }, c.holds.key ? { key: c.holds.key } : {}));
    else if (!f.hand) f.hand = it; else if (!f.hand2) f.hand2 = it; else G.survivorSink(it, 0, 0, { pool: S.pool.camp, px: wk.x });
    G.audio.sfx('win'); S.say = 'SOMETHING WAS IN THERE!'; S.sayT = G.tick; G.survivorCrewSave && G.survivorCrewSave(); G.autosave && G.autosave();
  }
  /* ---------------- B2: down you go (or, crouch as ever) ---------------- */
  const C = G.story && G.story.controls;
  if (C && C.b2) { const tap = C.b2.tap; C.b2.tap = function () { if (canDive()) { const sn = false;
    /* OFF THE RAFT, DOWN (Tom, 2026-12-12, 18:48): the raft stays and waits for you (TUNE.raft.diveWait, "give it like three minutes"), then
       drifts in as an empty raft does; swim back up to it and A gets you on again */
    if (F().raft && G.survivorRaft) { const c = G.survivorRaft.raftOf(F().raft); if (c) { c.rider = null; c.left = Date.now(); if (G.survivorCrewSave) G.survivorCrewSave(); } F().raft = null; G.survivorWear && G.survivorWear(); }
    G.runScript(() => dive(sn)); return; } return tap.apply(this, arguments); }; }
  /* the second hand, back on land: what was in it comes to the first hand once that is free */
  G.overlays.unshift(function secondHand() { if (!G.S || G.busy) return; const f = F(); if (f.hand2 && !f.hand && !SWIM.inWater()) { f.hand = f.hand2; f.hand2 = null; } });
  /* (fish on the spear go into the backpack when it goes back on, before the spear itself: data.js, G.survivorPackOn) */
  /* ---------------- the picture ---------------- */
  G.overlays.push(function drawDive() {
    const S = now; if (!S || !G.SURVIVOR_VIEW || !G.SURVIVOR_VIEW.dive) return; const pool = S.pool, f = F();
    const cx = Math.max(-24, Math.min(pool.L * 16 - 136, S.x * 16 - 80)), cy = Math.max(-24, Math.min(pool.base + 36 - 144, S.y * 16 - 56));   // (a little past each end: the net)
    const N = G.survivorNight && G.survivorNight();
    const others = (G.npcs || []).filter(n => n.cast && n.pose && n.pose.dive && n.map === G.mapId).map(n => { const ww = G.map.world; return { x: sOf(pool.R, ww.x0 + n.tx, ww.y0 + n.ty), y: n.pose.diveY || 3, dir: n.pose.diveDir || 1, style: n.style }; });
    const items = (G.survivorCrew().seabed || []).filter(q => q.pool === pool.camp || (!q.pool && SWIM.areaFor(q.x, q.y) === pool.R)).map(q => ({ x: q.pool ? q.px : sOf(pool.R, q.x, q.y), item: q.item }));
    const rafts = (G.survivorCrew().things || []).filter(c => c.kind === 'raft' && c.map === 'world' && SWIM.areaFor(c.x, c.y) === pool.R).map(c => ({ x: sOf(pool.R, c.x, c.y), rider: !!c.rider }));   // what floats on the line above you
    const spots = S.host ? (G.survivorCrew().things || []).filter(t => t.map === 'dive' && !t.found && (t.pool === pool.camp ? t.px != null : pool.wrecks.some(w => w.id === t.wreck))).map(t => { const x = t.px != null ? t.px : pool.wrecks.find(w => w.id === t.wreck).x; return { x, y: floorAt(pool, x) }; }) : [];   // the host sees what is hidden here
    /* THE MOONLIT GLINT (Tom, 2026-12-13, 07:14): what the host hid here is not seen by day; at night it catches the moonlight, unless he
       said it should not (crew.js: "Under the water, glints at night") */
    const glints = !S.host && N && N.dark > 0.5 ? (G.survivorCrew().things || []).filter(t => t.map === 'dive' && !t.found && t.holds && t.glint !== false && (t.pool === pool.camp ? t.px != null : pool.wrecks.some(w => w.id === t.wreck))).map(t => { const x = t.px != null ? t.px : pool.wrecks.find(w => w.id === t.wreck).x; return { x, y: floorAt(pool, x), k: t.id }; }) : [];
    G.SURVIVOR_VIEW.dive({ cx, cy, glints, fy: pool.fy, L: pool.L, base: pool.base, H: pool.H, F: pool.F, stone: pool.stone, spots, host: !!S.host, clumps: pool.clumps, rafts, splash: S.splash || 0, up: S.up || 0, me: { x: S.x, y: S.y, dir: S.dir, tilt: S.snorkel ? 0 : (S.tilt || 0), jab: S.jab, t: S.t, hand: f.hand, hand2: f.hand2, style: G.player.style }, fish: fishOf(pool, T()), wrecks: pool.wrecks.map(w => ({ x: w.x, kind: w.kind, y: floorAt(pool, w.x) })),
      items: items.map(o => ({ x: o.x, y: floorAt(pool, o.x), item: o.item })), others, breath: S.breath / S.full, look: !!S.snorkel, night: N ? N.dark : 0, spear: f.spearFish || 0, wiggle: S.wiggle != null && G.tick - S.wiggle < 30 ? G.tick - S.wiggle : -1, say: S.say && G.tick - S.sayT < 90 ? S.say : null, snorkel: S.snorkel, t: G.tick });
  });
  /* THE SNORKEL IS WORN (Tom, 2026-12-12, 18:49): one in the backpack is on your face, shown on you; TAKE OFF in the backpack puts it in your
     hands (put it away and it is on again). Over the dark blue, A puts your face in the water (the side view, at the surface, look only:
     no spear); A again, or B, looks up; B2 dives from either. */
  const withMask = st => { if (!st) return st; const id = st.id + '_mask'; return G.STYLES[id] || (G.STYLES[id] = Object.assign({}, st, { id, addons: (st.addons || []).concat(['mask']) })); };
  G.survivorWithMask = withMask;
  const wear0 = G.survivorWear; if (wear0) G.survivorWear = function () { wear0.apply(this, arguments); if (G.player && G.S && (F().snorkel || 0) > 0 && !G.HOSTMODE) G.player.style = withMask(G.player.style); };
  let maskWas = null; G.overlays.unshift(function maskLook() { if (!G.S) return; const on = (F().snorkel || 0) > 0; if (on !== maskWas) { maskWas = on; G.survivorWear && G.survivorWear(); } });
  if (C && C.a) { const aTap = C.a.tap; C.a.tap = function () { if (canDive() && (F().snorkel || 0) > 0 && !F().raft) { G.runScript(() => dive(true)); return; } return aTap.apply(this, arguments); }; }
  G.survivorDive = { hostDive, poolOf, floorAt, surfaceTile, sOf, breathNow, full, canDive, dive, now: () => now, fishOf, deepest, clock: T };   // (tests)
  /* what the others are told of your dive (data.js, G.survivorPose: dive), with how deep you are and which way you face */
  const pose = G.survivorPose; if (pose) G.survivorPose = function () { const p = pose.apply(this, arguments); if (now) { p.diveY = Math.round(now.y * 10) / 10; p.diveDir = now.dir; } return p; };
})();
