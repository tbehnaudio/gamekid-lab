/* game_raft.js - STORY (Survivor). THE RAFT, RIDDEN (Tom, 2026-12-12, on the call). Rules only; story_art.js draws it (raftRide). Loaded after
   game_dive.js. The raft is still built as before (BUILDS.raft, set in the shallows); now it is a slow little boat:
     - "the raft could reuse [the boat] ... a slow, small boat a player paddles": half walking speed, inside your camp's swim area (the same
       buoys as a swimmer). Backpack off to get on, as before ("you wanted to go on the raft, you have to take your backpack off").
     - "when you build the raft, it just comes with the paddles ... they just paddle themselves technically and your character just kind of
       sits there"; "even if the pole's in your hands ... you would still paddle". A pole works from it (the big fish, game_fishing.js); a
       net does not ("the raft can only hold one person and the net requires two").
     - A facing it, from the sand or from the water: you are on ("Yes"). A facing the sand: you step off; facing the water: you slip in.
     - Left empty, "it should just come straight to where it is ... drift straight to the shore and it could still end up being far from camp"
       (the host's page moves it, game window or not). A rider who sits on it not fishing for RAFT.idle seconds drifts in with it.
     - "an offline player [should not] be able to hog a raft": gone from the game, after the grace the host's page sets them on the sand
       beside it (still seen there) and the raft is free (BUILDS.raft offline: 'free'; crew.js, watchRafts).
     - A storm breaks it (BUILDS.raft storm: true). */
(function () {
  'use strict';
  const G = window.G; if (!G || !G.survivorSwim || !window.SURVIVOR_CATALOG) return;
  const RAFT = window.SURVIVOR_CATALOG.TUNE.raft, SWIM = G.survivorSwim, F = () => G.S.flags, K = (x, y) => x + y * 65536;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const me = () => (F().me ? F().me.name : 'YOU');
  const crew = () => G.survivorCrew();
  const raftOf = id => (crew().things || []).find(c => c.id === id && c.kind === 'raft') || null;
  const here = () => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty]; };
  const ahead = () => { const w = G.map.world, P = G.player, d = DIRS[P.dir] || [0, 1]; return [w.x0 + P.tx + d[0], w.y0 + P.ty + d[1]]; };
  const save = () => { if (G.survivorCrewSave) G.survivorCrewSave(); };
  function board(c) {
    const f = F(); if (!f.packAt) { G.audio.sfx('bump'); G.survivorPackShake = Date.now(); G.toast('BACKPACK OFF FIRST'); return; }
    if (c.rider && c.rider !== me()) { G.audio.sfx('bump'); G.toast('SOMEONE IS ON IT'); return; }
    c.rider = me(); c.riderT = Date.now(); c.left = null; f.raft = c.id; save();
    const w = G.map.world, rx = c.x - w.x0, ry = c.y - w.y0, P = G.player; P.tx = rx; P.ty = ry; P.mx = P.my = 0; P.moving = false;
    G.syncIsland && G.syncIsland(); G.audio.sfx('move'); G.toast('ON THE RAFT'); G.autosave && G.autosave(); }
  function off(land) {
    const f = F(), c = raftOf(f.raft); f.raft = null; if (c) { const h = here(); c.x = h[0]; c.y = h[1]; c.rider = null; save(); }
    const a = ahead(), P = G.player, w = G.map.world, d = DIRS[P.dir]; P.tx += d[0]; P.ty += d[1]; P.mx = P.my = 0; P.moving = false;
    G.syncIsland && G.syncIsland(); G.audio.sfx(land ? 'door' : 'move'); G.autosave && G.autosave(); return a; }
  /* A: on, or off */
  const C = G.story && G.story.controls;
  if (C && C.a) { const a = C.a.tap; C.a.tap = function () {
    if (G.S && G.map && G.map.world && !F().boat) {
      const f = F(), [ax, ay] = ahead(), t = G.islandGround(ax, ay);
      if (f.raft) { const P = G.player, d = DIRS[P.dir], nx = P.tx + d[0], ny = P.ty + d[1], id = (G.map.t[ny] || [])[nx];
        if (G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === nx && n.ty === ny)) { G.audio.sfx('bump'); return; }
        if (SWIM.WET(t)) { if (f.hand) return a.apply(this, arguments);                       // a pole or a spear in your hands: you fish from it, as ever
          if (!SWIM.areaFor(ax, ay)) { G.audio.sfx('bump'); return; } off(false); return; }    // empty-handed, facing the water: you slip in
        if (typeof id !== 'string' || (G.FOOT_SOLID || G.SOLID).has(id)) { G.audio.sfx('bump'); return; }
        off(true); return; }
      else { const c = (crew().things || []).find(q => q.kind === 'raft' && q.map === 'world' && q.x === ax && q.y === ay); if (c) { board(c); return; } }
    }
    return a.apply(this, arguments); }; }
  /* riding: half walking speed, over the water of your swim area (game_swim.js lets the water be stepped on; here the raft goes where you go) */
  let lastAt = null, still = 0, driftAt = 0, drifting = false;
  function frame() {
    if (G.state.scene !== 'world' || !G.map || !G.map.world || !G.S) return; const f = F(); if (!f.raft) return;
    const c = raftOf(f.raft), P = G.player;
    /* broken under you (Zorro's sword, or Break: Tom, 2026-12-13, 09:18): you are in the water, swimming, with what is in your hand */
    if (!c && (crew().things || []).some(q => q.id === f.raft && q.heap && q.makes === 'raft')) { f.raft = null; G.survivorWear && G.survivorWear(); G.audio.sfx('bump'); return; }
    if (!c || c.rider !== me()) { f.raft = null; if (SWIM.inWater() && SWIM.swimming() && G.survivorAshore) G.survivorAshore(); return; }   // freed while you were away: on the sand
    if (P.moving && P.speed > 1) P.speed = 1;
    const h = here(); if (!P.moving && (!lastAt || lastAt[0] !== h[0] || lastAt[1] !== h[1])) { lastAt = h; c.x = h[0]; c.y = h[1]; c.riderT = Date.now(); save(); }
    if (G.busy || G.dlg || G.listUI) { still = 0; return; }                                  // fishing, or anything else that keeps you busy: it holds still
    const held = G.input && G.input.held && ['up', 'down', 'left', 'right'].some(d => G.input.held(d));
    if (P.moving && !drifting) still = 0; if (!P.moving) drifting = false;
    if (!P.moving && !held) { still += 1 / 60;
      if (still >= RAFT.idle && Date.now() >= driftAt) { driftAt = Date.now() + RAFT.drift * 1000; const R = SWIM.areaFor(h[0], h[1]); if (!R) return; const d0 = R.area.get(K(h[0], h[1]));
        for (const [dir, [dx, dy]] of Object.entries(DIRS)) { const d1 = R.area.get(K(h[0] + dx, h[1] + dy)); if (d1 != null && d1 < d0) { const keep = P.dir; P.mx = dx; P.my = dy; P.prog = 0; P.moving = true; P.speed = 1; P.dir = keep; drifting = true; break; } } } }
  }
  const world = G.updateWorld; G.updateWorld = function () { world(); frame(); };
  /* the swimmer's rule says the blue needs the backpack off; on the raft the water is open to you (game_swim.js asks) */
  G.survivorOnRaft = () => !!(G.S && F().raft);
  /* the picture: the raft is an add-on drawn round its rider, as the boat is (story_art.js, raft), for the hero and for the others (cast.js) */
  const withRaft = st => { if (!st) return st; const id = st.id + '_raft'; return G.STYLES[id] || (G.STYLES[id] = Object.assign({}, st, { id, addons: (st.addons || []).concat(['raft']) }, /^host(_hip)?$/.test(st.id) && G.survivorZorroDraw ? { draw: G.survivorZorroDraw(st.id) } : {})); };   // (Zorro: his own picture under the raft)
  G.survivorWithRaft = withRaft;
  const wear = G.survivorWear; if (wear) G.survivorWear = function () { wear.apply(this, arguments); if (G.player && G.S && F().raft) G.player.style = withRaft(G.player.style); };
  let wasOn = false; G.overlays.unshift(function raftLook() { if (!G.S) return; const on = !!F().raft; if (on !== wasOn) { wasOn = on; G.survivorWear && G.survivorWear(); } });
  G.survivorRaft = { board, off, raftOf };                         // (tests)
})();
