/* engine_world.js - ENGINE. Top-down movement: entities, tiles, collisions, warps, talking to
   people and examining objects, the "feel" of walking, click-or-tap-to-run-there, and the
   SHIFT+click teleport testing aid.
   Maps, NPCs, warps and objects come from the story's data file (data.js); the hero's look from
   G.story.hero.style. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
    const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const F = () => G.S.flags;

  /* ================= world ================= */
  function makeEnt(x, y, dir, style) { return { tx: x, ty: y, dir, style, mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false }; }

  function setupWorld() {
    G.maps = G.buildMaps();
    G.npcs = G.NPC_DEFS.map(d => Object.assign(makeEnt(d.x, d.y, d.dir, G.STYLES[d.style]),
      { id: d.id, map: d.map, hidden: !!d.hidden, talk: d.talk }));
    G.player = makeEnt(0, 0, 'down', G.story.hero.style);
    if (G.liftFurniture) G.liftFurniture();                      // furniture drawn as tiles becomes objects (src/map_edits.js)
    if (G.applyMapEdits) G.applyMapEdits();                      // changes made at the Map Table, laid over the story's own maps (src/map_edits.js)
  }
  G.npc = id => G.npcs.find(n => n.id === id);


  function loadMap(id, x, y, dir) {
    G.mapId = id; G.map = G.maps[id];
    const P = G.player;
    P.tx = x; P.ty = y; P.dir = dir || 'down'; P.moving = false; P.prog = 0; P.mx = 0; P.my = 0; P.speed = 0; G.run = null;
    G.audio.music(G.map.music);
  }

  const tileAt = (x, y) => (x < 0 || y < 0 || x >= G.map.w || y >= G.map.h) ? null : G.map.t[y][x];
  function npcAt(x, y) {
    return G.npcs.find(n => n.map === G.mapId && !n.hidden && G.footOf(n.style).blocks.some(b =>      // b: a tile the picture blocks (a person: only its own)
      (n.tx + b[0] === x && n.ty + b[1] === y) || (n.moving && n.tx + n.mx + b[0] === x && n.ty + n.my + b[1] === y)));
  }
  function solidAt(x, y) {
    const t = tileAt(x, y);
    if (t === null || G.SOLID.has(t)) return true;
    if (G.things && G.things.blocked(G.mapId, x, y)) return true;      // a solid thing stands there (src/things.js, only if the story's page loads it)
    if (G.story && G.story.fenceAt && G.story.fenceAt(x, y)) return true;   // the story says the hero may not step there (an edge he is held inside); scripted walks (G.walk) never ask
    return !!npcAt(x, y);
  }
  /* the things system, if this page loads it: tell it what the ground is, who stands where, and where a character is.
     A character is named 'player' or by an NPC's id. */
  if (G.things) {
    const who = id => id === 'player' ? G.player : (G.npcs || []).find(n => n.id === id);
    G.things.ground = (map, x, y) => { const m = G.maps && G.maps[map], t = m && m.t[y] && m.t[y][x]; return t == null ? null : (G.SOLID.has(t) ? 'solid' : 'open'); };
    /* anyone or anything that blocks the tile counts: a person, or a thing with a footprint (a house, a table, something added at the Map Table) */
    G.things.personAt = (map, x, y) => { const P = G.player; if (P && G.mapId === map && P.tx === x && P.ty === y) return 'player';
      const n = (G.npcs || []).find(q => q.map === map && !q.hidden && G.footOf(q.style).blocks.some(b => q.tx + b[0] === x && q.ty + b[1] === y)); return n ? n.id : null; };
    G.things.locate = id => { const e = who(id); return e ? { map: id === 'player' ? G.mapId : e.map, x: e.tx, y: e.ty, dir: e.dir } : null; };
  }
  const warpAt = (x, y) => (G.WARPS[G.mapId] || []).find(w => w.x === x && w.y === y);

  /* fifteenths of a dot per frame (a tile is 240 of them). WALK is 1.6 dots a frame: ten frames a tile.
     RUN is 5/3 of the walk: six frames a tile (the nearest whole number of frames to 1.6 times the walk; it was twice,
     five frames). Change WALK and the others follow, but keep RUN a number that divides 240 (a tile) or it will not land on the tile edge. */
  const WALK = 24;
  G.PACE_UNITS = { 1: WALK / 2, 2: WALK, 3: WALK * 5 / 3, 4: WALK * 5 / 3 };

  function stepEnt(e) {
    if (!e.moving) return;
    /* pace (the one place speeds are defined; see DESIGN.md, "Walking and running"). A tile is 16 dots. Progress is
       counted in fifteenths of a dot (twenty-firsts on a diagonal) so every pace lands exactly on the tile edge with no drift:
       1 stroll (a gentle stick push), 2 walk, 3 run (hold B; also click-to-run), 4 sprint (kept as a name; same as a run). */
    const sp = e.speed || 2;
    /* a diagonal step (only in a story that walks eight ways) is 1.4 tiles long, so it takes 1.4 times as many
       frames: the hero covers ground at the same speed in every direction */
    const diag = e.mx && e.my, per = diag ? 21 : 15;
    const u = Math.round(e.prog * per) + (diag && sp >= 3 ? 42 : (G.PACE_UNITS[sp] || G.PACE_UNITS[2]));   // 42: a diagonal run is eight frames a corner
    e.prog = u / per;
    if (u >= 16 * per) {
      e.tx += e.mx; e.ty += e.my; e.mx = 0; e.my = 0; e.prog = 0; e.moving = false; e.beat = 0;
      if (e.speed >= 3) { e.stride = !e.stride; if (e.stride) e.leg ^= 1; } else e.leg ^= 1;   // a run takes long strides
      e.speed = 0;
      if (e === G.player && !e.scripted) { G.mv.chain = true; onPlayerStep(); if (G.busy) G.run = null; }
    }
  }

  /* scripted walking: path like "uurr" (u/d/l/r), ignores collisions */
  G.walk = async function (ent, path) {
    const map = { u: 'up', d: 'down', l: 'left', r: 'right' };
    for (const ch of path) {
      const dir = map[ch]; const [dx, dy] = DIRS[dir];
      ent.dir = dir; ent.mx = dx; ent.my = dy; ent.prog = 0; ent.moving = true; ent.scripted = true;
      while (ent.moving) await G.frame();
      ent.scripted = false;
    }
  };

  /* also: a second direction held at the same time, in a story that walks eight ways (G.story.diagonal).
     The hero then steps corner to corner, but never cuts a corner: both tiles beside the way must be clear.
     Pushed at a plain barrier on a slant (a wall, the sea), the hero slides along it at once, so he never catches on it.
     SNAP: pushed on a slant at something he can USE, he stops, facing it; keep pushing for a moment and he walks on past.
     A story says what can be used with  G.story.interactiveAt(x, y)  (true or false for a tile of the map he is on).
     It must answer by the KIND of thing, never by what is hidden in it, or stopping would give a hiding place away.
     A story without that hook slides everywhere, as before. */
  const SNAP_HOLD = 16, snap = { dir: null, also: null, n: 0, last: 0, on: false };   // SNAP: frames of pushing (about a quarter of a second) before he walks on past a thing he snapped to
  function tryMove(dir, also) {
    const P = G.player; P.dir = dir;
    let [dx, dy] = DIRS[dir];
    if (also) {
      const [ax, ay] = DIRS[also];
      const ahead = solidAt(P.tx + dx, P.ty + dy), beside = solidAt(P.tx + ax, P.ty + ay);
      /* SNAP: is one of the two things in the way something to USE (a story says which, by G.story.interactiveAt)? */
      const use = G.story.interactiveAt, useA = !!(ahead && use && use(P.tx + dx, P.ty + dy)), useB = !!(beside && use && use(P.tx + ax, P.ty + ay));
      if (!ahead && !beside && !solidAt(P.tx + dx + ax, P.ty + dy + ay)) { dx += ax; dy += ay; }
      else if (useA || useB) {                           // something to use: he stops, FACING it. Keep pushing for a moment and he goes on past it
        if (!useA) P.dir = also;                         // it is the one above or below him
        if (snap.dir !== dir || snap.also !== also || G.tick - snap.last > 20) { snap.dir = dir; snap.also = also; snap.n = 0; snap.on = false; }
        snap.last = G.tick;
        if (!snap.on) { if (++snap.n < SNAP_HOLD) return; snap.on = true; }
        if (ahead && beside) return;                     // nowhere to go
        if (ahead) { P.dir = also; dx = ax; dy = ay; } else P.dir = dir;      // on, the free way
      }
      else if (ahead && !beside) { P.dir = also; dx = ax; dy = ay; }   // a plain barrier: he slides along it at once, so he never catches on it
    }
    const nx = P.tx + dx, ny = P.ty + dy;
    if (solidAt(nx, ny)) return;
    const w = warpAt(nx, ny);
    if (w && w.requires && !w.requires(F())) { G.runScript(() => G.say(w.deny ? w.deny() : 'Not yet.')); return; }
    P.mx = dx; P.my = dy; P.prog = 0; P.moving = true; G.mv.steps++;
    P.speed = G.controls.doing('run') ? 3 : (G.input.speed || 2);   // hold B to run (or whichever button the story's controls say runs); a touch stick pushed gently asks for a stroll (see pad.js)
  }

  /* Eight-way stories. Two keys are never pressed in the very same instant: if the second one arrives just after a
     straight step has begun, that step turns into a slanted one, so "both at once" always walks on a slant. */
  const BEND = 3.3;                                      // dots into the step: two frames at a walk
  function bend(dir, also) {
    const P = G.player;
    if ((P.mx !== 0) === (P.my !== 0) || P.prog > BEND) return;
    const held = [dir, also], along = held.find(k => DIRS[k][0] === P.mx && DIRS[k][1] === P.my);
    const across = held.find(k => (DIRS[k][0] !== 0) !== (P.mx !== 0));
    if (!along || !across) return;
    const [ax, ay] = DIRS[across], nx = P.tx + P.mx + ax, ny = P.ty + P.my + ay;
    if (solidAt(nx, ny) || solidAt(P.tx + ax, P.ty + ay) || warpAt(nx, ny)) return;
    P.mx += ax; P.my += ay;
  }

  function onPlayerStep() {
    const P = G.player;
    G.stepsSince++;
    const w = warpAt(P.tx, P.ty);
    if (w) { G.runScript(() => doWarp(w)); return; }
    if (G.story.onStep && G.story.onStep()) return;   // story triggers (cutscenes on a tile, etc.)
    if (G.ENCOUNTER.has(tileAt(P.tx, P.ty)) && G.stepsSince >= 4 && Math.random() < 0.13) G.runScript(G.wildEncounter);
  }

  async function doWarp(w) {
    G.audio.sfx(w.sfx || 'door');
    await G.fadeOut();
    loadMap(w.to, w.tx, w.ty, w.dir);
    await G.fadeIn();
  }

  /* What pressing {A} at a tile of this map would do, or nothing: a thing that happens at a spot (G.OBJECTS) or, for things that
     belong to a TILE and travel with it when the Map Table moves it, by tile (G.TILE_OBJECTS). The one place that decides it,
     so a story's G.story.interactiveAt (the slant rule above) can ask the same question the {A} button does. */
  G.objectAt = (x, y) => G.OBJECTS[G.mapId + ':' + x + ',' + y] || (G.TILE_OBJECTS && G.TILE_OBJECTS[G.map.t[y] && G.map.t[y][x]]) || null;
  async function interact() {
    const P = G.player, [dx, dy] = DIRS[P.dir], x = P.tx + dx, y = P.ty + dy;
    const n = npcAt(x, y);
    if (n && n.talk) { n.dir = OPP[P.dir]; G.audio.sfx('select'); await n.talk(); return; }
    const o = G.objectAt(x, y);
    if (o) { G.audio.sfx('select'); await o(); }
  }


  /* where is this tile on the current map? (first match, or null) */
  G.findTile = (ch, id) => { const m = id ? G.maps[id] : G.map; if (m) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.t[y][x] === ch) return { x, y }; return null; };
  G.setupWorld = setupWorld;
  G.loadMap = loadMap;
  G.stepEnt = stepEnt;

  /* ================= update + main loop ================= */
  /* Movement feel: a tap is always exactly one tile. Pressing a new direction
     first turns the hero in place (a short beat) and only walks if you keep holding.
     Running on after the first tile needs a deliberate hold. The hero stops at the
     end of the current tile and never drifts further. */
  const TURN_FRAMES = 6, RUN_FRAMES = 10;
  G.mv = { dir: null, t: 0, steps: 0, chain: false, need: 0 };
  /* CONTROLS (Tom, 2026-12-02: "can we add remapping to the core engine?"; Tyler: fine, as long as his stories are safe).
     What each button does out in the world, as a table a story may give (G.story.controls). Every story that gives none gets
     exactly the old buttons: A uses, B held runs, MENU opens the menu. A story's table is laid over that one, a button at a
     time (null takes a button's job away). For each button:
       tap:   what a press does. A word for one of the engine's own jobs ('use', 'menu'), or a function of the story's.
       hold:  'run' (run while it is held), or a function, called once when the press has lasted HOLD_MS.
       letgo: a function, called when a hold ends.
     A button with only a tap acts the moment it goes down (as A always has). A button with a tap AND a hold waits: let go
     before HOLD_MS and it was a tap; keep it down and it is a hold. A tap on a button that also runs does not count if the
     hero walked while it was down (he was running, not tapping).
       holdWhen: a function. With it, the button waits for its hold only when a fresh press finds this true (say, he faces a thing
              the hold is for); otherwise it acts the moment it goes down, as a button with only a tap.
     Menus, talk and every list keep A as yes and B as back:
     this table is only the world. Which cap sends which button is the player's own choice (src/core.js, SWAPPED BUTTONS). */
  const HOLD_MS = 200, BASE = { a: { tap: 'use' }, b: { hold: 'run' }, start: { tap: 'menu' } };
  let ctlFrom = null, ctlMade = null;
  function ctl() {
    const s = G.story && G.story.controls; if (s === ctlFrom && ctlMade) return ctlMade;
    ctlFrom = s; ctlMade = Object.assign({}, BASE); if (s) Object.keys(s).forEach(k => { if (s[k]) ctlMade[k] = s[k]; else delete ctlMade[k]; });
    return ctlMade;
  }
  const twoWay = k => { const c = ctl()[k]; return !!(c && c.tap && (c.hold || c.letgo) && !(c.holdWhen && !pressed[k] && !c.holdWhen())); };
  const pressOnly = () => Object.keys(ctl()).filter(k => ctl()[k].tap && !twoWay(k));
  function doJob(job) {
    if (job === 'use') G.runScript(interact);
    else if (job === 'menu') G.runScript(G.openMenu);
    else if (typeof job === 'function') job();
  }
  const pressed = {}, seen = {}, st0 = {}; let lastFrame = -9, msNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  function gestures() {                                  // true when a job was started this frame (so the world waits)
    const C = ctl(), P = G.player;
    if (G.tick - lastFrame > 2) { Object.keys(pressed).forEach(k => { pressed[k] = { stale: true }; }); Object.keys(C).forEach(k => { seen[k] = G.input.presses ? G.input.presses(k) : 0; }); }   // a scene just ended: nothing half-pressed carries over, and presses made during it are not taps
    lastFrame = G.tick;
    let fired = false;
    Object.keys(C).forEach(k => {
      const c = C[k]; if (!c || !(c.hold || c.letgo)) return;
      const on = G.input.held(k), st = pressed[k], n = G.input.presses ? G.input.presses(k) : 0;
      if (c.holdWhen && !st && (n === (seen[k] || 0) || !c.holdWhen())) { seen[k] = n; return; }   // not a fresh press at a thing its hold is for: a plain press, taken off the queue below as ever
      const quick = n !== (seen[k] || 0) && !on && !st; seen[k] = n;
      if (quick && !st0[k]) { if (c.tap) { if (G.run) G.run = null; doJob(c.tap); fired = true; } return; }   // down and up again between two frames: a tap
      st0[k] = false;
      if (on && !st) pressed[k] = { t0: msNow(), long: false, moved: !!(P && P.moving) };
      else if (on && st && st.stale) return;
      else if (on && st) { if (P && P.moving) st.moved = true; if (!st.long && msNow() - st.t0 >= HOLD_MS) { st.long = true; if (typeof c.hold === 'function') { c.hold(); fired = true; } } }
      else if (!on && st) { delete pressed[k];
        if (st.stale) return;
        if (st.long) { if (typeof c.letgo === 'function') { c.letgo(); fired = true; } }
        else if (c.tap && !(c.hold === 'run' && st.moved)) { if (G.run) G.run = null; doJob(c.tap); fired = true; } }
    });
    if (fired) G.input.keepOnly([]);
    return fired && !!G.busy;
  }
  G.controls = {
    HOLD_MS,
    table: () => Object.assign({}, ctl()),
    do: job => doJob(job),                               // a story's own job can hand on to one of the engine's ('use', 'menu')
    doing: job => { const C = ctl(); return Object.keys(C).some(k => C[k] && C[k].hold === job && G.input.held(k)); },   // is a button with this hold job down?
    state: k => { const st = pressed[k]; return st && !st.stale ? { down: true, long: st.long, since: st.t0 } : { down: false, long: false }; }
  };

  function updateWorld() {
    const P = G.player, mv = G.mv;
    let d = G.input.heldDir(), also = null;
    if (d && G.isIso && G.isIso()) {
      /* the iso view is the map turned 45 degrees: straight up the screen is a corner-to-corner step on the map,
         and a slant on the screen (two keys) is a straight step. So the keys and the stick always mean the screen. */
      const held = G.input.heldDirs(), v = held.filter(k => k === 'up' || k === 'down').pop(), h = held.filter(k => k === 'left' || k === 'right').pop();
      if (v && h) d = v === 'up' ? (h === 'right' ? 'up' : 'left') : (h === 'right' ? 'right' : 'down');
      else { const t = { up: ['up', 'left'], right: ['right', 'up'], down: ['down', 'right'], left: ['left', 'down'] }[v || h]; d = t[0]; also = t[1]; if (P.dir === also) { also = t[0]; d = t[1]; } }
    } else if (d && G.story.diagonal) {                  // a story that walks eight ways: is a second direction held too?
      const side = G.input.heldDirs().filter(k => (k === 'up' || k === 'down') !== (d === 'up' || d === 'down'));
      also = side.length ? side[side.length - 1] : null;
      if (also && (d === 'up' || d === 'down')) { const v = d; d = also; also = v; }   // FACE: on a slant he faces the side he is going to; his front or back shows only going straight down or up
    }
    if (G.run && d) G.run = null;                        // the stick or the keys take over from a run
    const chained = mv.chain; if (!P.moving) mv.chain = false;
    if (d !== mv.dir) { mv.dir = d; mv.t = 0; mv.steps = 0; mv.need = 0; if (d && !P.moving && d !== P.dir && !chained) { P.dir = d; mv.need = TURN_FRAMES; } }
    else if (d) mv.t++;
    if (gestures()) return;                              // a button the story gave a tap AND a hold: settled by how long it is held (CONTROLS, below)
    if (P.moving) { if (also && !G.run && !P.scripted) bend(d, also); G.input.keepOnly(pressOnly()); return; }
    const b = G.input.pop();
    if (b && G.run) G.run = null;                        // so does any button
    const job = b && ctl()[b] && !twoWay(b) ? ctl()[b].tap : null;
    if (job) { doJob(job); return; }
    if (G.run) { runStep(); return; }
    if (!d) return;
    if (d !== P.dir) { P.dir = d; if (!chained) { mv.need = Math.max(mv.need, TURN_FRAMES); } }
    if (mv.t < mv.need) return;
    if (mv.steps >= 1 && mv.t < RUN_FRAMES) return;
    tryMove(d, also);
  }

  /* ---- click or tap a spot and the hero runs there by the shortest way round (mouse and touch alike).
     It is ordinary walking at the run pace (twice the walk): every step still counts (doors, scenes, things to find), and
     the run stops the moment something happens, or when the player touches the stick or a button.
     Tap a person or a thing and the hero runs up to it and faces it. ---- */
  function route(tx, ty) {
    const P = G.player, W = G.map.w, H = G.map.h;
    const sx = P.tx + P.mx, sy = P.ty + P.my;            // from the tile the hero is on, or is just arriving at
    const isStart = (x, y) => x === sx && y === sy, isGoal = (x, y) => x === tx && y === ty;
    const open = (x, y) => isStart(x, y) || (!solidAt(x, y) && (!warpAt(x, y) || isGoal(x, y)));   // doors only if tapped
    const steps = Object.keys(DIRS).map(k => [k, DIRS[k][0], DIRS[k][1]]);
    const blocked = solidAt(tx, ty) && !isStart(tx, ty);
    const goals = blocked ? steps.map(q => [tx + q[1], ty + q[2]]).filter(g => open(g[0], g[1])) : [[tx, ty]];
    const dist = new Int16Array(W * H).fill(-1), todo = [];
    goals.forEach(g => { dist[g[1] * W + g[0]] = 0; todo.push(g); });
    for (let i = 0; i < todo.length; i++) {              // spread outward from the goal, one step at a time
      const [x, y] = todo[i];
      for (const [, dx, dy] of steps) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || dist[ny * W + nx] >= 0 || !open(nx, ny)) continue;
        dist[ny * W + nx] = dist[y * W + x] + 1; todo.push([nx, ny]);
      }
    }
    if (dist[sy * W + sx] < 0) return null;              // no way there
    /* of all the shortest ways, take the one with the fewest turns: T = fewest turns still to come from a
       tile, given the direction the hero arrives in (tiles are visited nearest-the-goal first) */
    const T = new Int16Array(W * H * 4);
    const next = (x, y, n) => { const nx = x + steps[n][1], ny = y + steps[n][2]; return (nx < 0 || ny < 0 || nx >= W || ny >= H) ? -1 : ny * W + nx; };
    for (const [x, y] of todo) {
      const here = dist[y * W + x]; if (!here) continue;
      for (let d = 0; d < 4; d++) {
        let best = 9999;
        for (let n = 0; n < 4; n++) { const c = next(x, y, n); if (c >= 0 && dist[c] === here - 1) best = Math.min(best, T[c * 4 + n] + (n !== d ? 1 : 0)); }
        T[(y * W + x) * 4 + d] = best;
      }
    }
    const path = []; let x = sx, y = sy, d = steps.findIndex(q => q[0] === P.dir), first = true;
    while (dist[y * W + x] > 0) {
      let pick = -1, cost = 9999;
      for (let n = 0; n < 4; n++) {
        const c = next(x, y, n); if (c < 0 || dist[c] !== dist[y * W + x] - 1) continue;
        const k = (T[c * 4 + n] + (n !== d && !first ? 1 : 0)) * 2 + (n !== d ? 1 : 0);   // turning on the spot at the start is free
        if (k < cost) { cost = k; pick = n; }
      }
      path.push(steps[pick][0]); d = pick; first = false; x += steps[pick][1]; y += steps[pick][2];
    }
    const f = blocked && steps.find(q => x + q[1] === tx && y + q[2] === ty);
    return { path, face: f ? f[0] : null, tx, ty, n: 0 };
  }
  /* The same for a story that walks eight ways (G.story.diagonal). A corner-to-corner step counts 1.4 steps and
     never cuts a corner. Of the shortest ways it keeps going the way it is going, so the run has few turns.
     A corner-to-corner step is written 'up+left': the first word is the way the hero faces. */
  const WAYS8 = [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0],
    ['up+left', -1, -1], ['up+right', 1, -1], ['down+left', -1, 1], ['down+right', 1, 1]];
  function route8(tx, ty) {
    const P = G.player, W = G.map.w, H = G.map.h;
    const sx = P.tx + P.mx, sy = P.ty + P.my;
    const isStart = (x, y) => x === sx && y === sy, isGoal = (x, y) => x === tx && y === ty;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
    const open = (x, y) => inside(x, y) && (isStart(x, y) || (!solidAt(x, y) && (!warpAt(x, y) || isGoal(x, y))));
    const clear = (x, y) => isStart(x, y) || !solidAt(x, y);                    // the two tiles beside a corner-to-corner step
    const can = (x, y, q) => open(x + q[1], y + q[2]) && (!q[1] || !q[2] || (clear(x + q[1], y) && clear(x, y + q[2])));
    const blocked = solidAt(tx, ty) && !isStart(tx, ty);
    const goals = blocked ? WAYS8.slice(0, 4).map(q => [tx + q[1], ty + q[2]]).filter(g => open(g[0], g[1])) : [[tx, ty]];
    const cost = new Int32Array(W * H).fill(-1), todo = [];
    goals.forEach(g => { cost[g[1] * W + g[0]] = 0; todo.push(g); });
    while (todo.length) {                                // spread outward from the goal, nearest first (straight 5, corner to corner 7)
      let k = 0; for (let i = 1; i < todo.length; i++) if (cost[todo[i][1] * W + todo[i][0]] < cost[todo[k][1] * W + todo[k][0]]) k = i;
      const [x, y] = todo.splice(k, 1)[0], here = cost[y * W + x];
      for (const q of WAYS8) {
        const nx = x - q[1], ny = y - q[2];              // the tile a step q would have come from
        if (!inside(nx, ny) || !open(nx, ny) || !can(nx, ny, q)) continue;
        const c = here + (q[1] && q[2] ? 7 : 5), was = cost[ny * W + nx];
        if (was >= 0 && was <= c) continue;
        if (was < 0) todo.push([nx, ny]);
        cost[ny * W + nx] = c;
      }
    }
    if (cost[sy * W + sx] < 0) return null;
    const path = []; let x = sx, y = sy, last = null, face = P.dir;
    while (cost[y * W + x] > 0) {
      const here = cost[y * W + x];
      const ok = WAYS8.filter(q => can(x, y, q) && cost[(y + q[2]) * W + x + q[1]] === here - (q[1] && q[2] ? 7 : 5));
      const q = ok.find(o => o === last) || ok.find(o => o[1] && o[2]) || ok[0];
      if (!q) return null;
      let parts = q[0].split('+');
      if (parts.length > 1) parts = parts.includes(face) ? [face, parts.find(k => k !== face)] : [parts[1], parts[0]];   // on a slant, keep facing the same way if it is one of the two; else face sideways
      face = parts[0]; path.push(parts.join('+')); last = q; x += q[1]; y += q[2];
    }
    const f = blocked && WAYS8.slice(0, 4).find(o => x + o[1] === tx && y + o[2] === ty);
    return { path, face: f ? f[0] : null, tx, ty, n: 0 };
  }
  const findWay = (tx, ty) => (G.story.diagonal || (G.isIso && G.isIso()) ? route8 : route)(tx, ty);
  function runStep() {
    const P = G.player; let r = G.run;
    if (r.path.length) {
      const [d0, a0] = r.path[0].split('+'), ax = a0 ? DIRS[a0][0] : 0, ay = a0 ? DIRS[a0][1] : 0;
      const dx = DIRS[d0][0] + ax, dy = DIRS[d0][1] + ay;
      if (solidAt(P.tx + dx, P.ty + dy) || (a0 && (solidAt(P.tx + dx, P.ty) || solidAt(P.tx, P.ty + dy)))) {   // someone stepped into the way: look for another way round
        const n = r.n; r = findWay(r.tx, r.ty);
        if (r) r.n = n;
        G.run = r;
      }
    }
    if (!r || !r.path.length) { if (r && r.face) P.dir = r.face; G.run = null; return; }
    let [dir, also] = r.path.shift().split('+'); r.n++;
    if (also && (dir === 'up' || dir === 'down')) { const v = dir; dir = also; also = v; }   // FACE: the same on a tapped run
    tryMove(dir, also);
    if (!P.moving) { G.run = null; return; }             // a locked door said no
    P.speed = (r.n === 1 || !r.path.length) ? 2 : 3;     // start at a walk, run, slow to a walk to arrive: always seen moving, never a pop
  }
  G.goTo = function (tx, ty) {
    if (G.state.scene !== 'world' || G.busy || !G.map) return false;
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false;
    const r = findWay(tx, ty);
    if (!r) { G.audio.sfx('bump'); return false; }
    G.run = (r.path.length || r.face) ? r : null;         // no flash here: the corner marks show where the run is heading
    if (G.run) G.audio.sfx('move');
    return true;
  };

  /* ---- testing aid: SHIFT+click (or ALT+click) the screen to teleport the hero to that tile.
     Free movement only: nothing triggers on arrival (no warps, scenes or scraps). ---- */
  G.teleport = function (tx, ty) {
    const P = G.player;
    if (G.state.scene !== 'world' || G.busy || !G.map) return false;
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false;
    if (solidAt(tx, ty)) { G.audio.sfx('bump'); return false; }
    P.tx = tx; P.ty = ty; P.mx = 0; P.my = 0; P.prog = 0; P.moving = false; G.run = null;
    G.stepsSince = 0; G.mv.steps = 0; G.mv.chain = false;
    G.tpFx = { x: tx, y: ty, t: 14 };
    G.audio.sfx('move');
    return true;
  };
  (function () {
    const cv = document.getElementById('screen');
    cv.style.cursor = 'crosshair';
    cv.addEventListener('pointerdown', e => {
      if (!G.cam || G.pointerGrab) return;                       // a full-screen tool (the Dev Room painter) uses the pointer itself
      const r = cv.getBoundingClientRect();
      const sx = (e.clientX - r.left) * G.W / r.width, sy = (e.clientY - r.top) * G.H / r.height;
      const at = G.pickTile(sx, sy), tx = at.x, ty = at.y;        // which tile is under the pointer, in whichever view is showing (engine_draw.js)
      if (e.shiftKey || e.altKey) G.teleport(tx, ty); else G.goTo(tx, ty);   // a click or a tap runs there; SHIFT+click teleports (testing aid)
    });
  })();

  G.updateWorld = updateWorld;
})();
