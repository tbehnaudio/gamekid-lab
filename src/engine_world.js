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
    return G.npcs.find(n => n.map === G.mapId && !n.hidden &&
      ((n.tx === x && n.ty === y) || (n.moving && n.tx + n.mx === x && n.ty + n.my === y)));
  }
  function solidAt(x, y) {
    const t = tileAt(x, y);
    if (t === null || G.SOLID.has(t)) return true;
    return !!npcAt(x, y);
  }
  const warpAt = (x, y) => (G.WARPS[G.mapId] || []).find(w => w.x === x && w.y === y);

  /* fifths of a dot per frame. WALK is 80% of the old usual pace (2 dots a frame is now 1.6: ten frames a tile);
     RUN is twice the walk (3.2 dots a frame: five frames a tile). Change WALK and the others follow. */
  const WALK = 8;
  G.PACE_UNITS = { 1: WALK / 2, 2: WALK, 3: WALK * 2, 4: WALK * 2 };

  function stepEnt(e) {
    if (!e.moving) return;
    /* pace (the one place speeds are defined; see DESIGN.md, "Walking and running"). A tile is 16 dots. Progress is
       counted in fifths of a dot so every pace lands exactly on the tile edge with no drift:
       1 stroll (a gentle stick push), 2 walk, 3 run (hold B; also click-to-run), 4 sprint (kept as a name; same as a run). */
    const sp = e.speed || 2;
    const u = Math.round(e.prog * 5) + (G.PACE_UNITS[sp] || G.PACE_UNITS[2]);
    e.prog = u / 5;
    if (u >= 80) {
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

  function tryMove(dir) {
    const P = G.player; P.dir = dir;
    const [dx, dy] = DIRS[dir], nx = P.tx + dx, ny = P.ty + dy;
    if (solidAt(nx, ny)) return;
    const w = warpAt(nx, ny);
    if (w && w.requires && !w.requires(F())) { G.runScript(() => G.say(w.deny ? w.deny() : 'Not yet.')); return; }
    P.mx = dx; P.my = dy; P.prog = 0; P.moving = true; G.mv.steps++;
    P.speed = G.input.held('b') ? 3 : (G.input.speed || 2);   // hold B to run; a touch stick pushed gently asks for a stroll (see pad.js)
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

  async function interact() {
    const P = G.player, [dx, dy] = DIRS[P.dir], x = P.tx + dx, y = P.ty + dy;
    const n = npcAt(x, y);
    if (n && n.talk) { n.dir = OPP[P.dir]; G.audio.sfx('select'); await n.talk(); return; }
    const o = G.OBJECTS[G.mapId + ':' + x + ',' + y];
    if (o) { G.audio.sfx('select'); await o(); }
  }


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
  function updateWorld() {
    const P = G.player, mv = G.mv;
    const d = G.input.heldDir();
    if (G.run && d) G.run = null;                        // the stick or the keys take over from a run
    const chained = mv.chain; if (!P.moving) mv.chain = false;
    if (d !== mv.dir) { mv.dir = d; mv.t = 0; mv.steps = 0; mv.need = 0; if (d && !P.moving && d !== P.dir && !chained) { P.dir = d; mv.need = TURN_FRAMES; } }
    else if (d) mv.t++;
    if (P.moving) { G.input.keepOnly(['a', 'start']); return; }
    const b = G.input.pop();
    if (b && G.run) G.run = null;                        // so does any button
    if (b === 'start') { G.runScript(G.openMenu); return; }
    if (b === 'a') { G.runScript(interact); return; }
    if (G.run) { runStep(); return; }
    if (!d) return;
    if (d !== P.dir) { P.dir = d; if (!chained) { mv.need = Math.max(mv.need, TURN_FRAMES); } }
    if (mv.t < mv.need) return;
    if (mv.steps >= 1 && mv.t < RUN_FRAMES) return;
    tryMove(d);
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
  function runStep() {
    const P = G.player; let r = G.run;
    if (r.path.length) {
      const [dx, dy] = DIRS[r.path[0]];
      if (solidAt(P.tx + dx, P.ty + dy)) {               // someone stepped into the way: look for another way round
        const n = r.n; r = route(r.tx, r.ty);
        if (r) r.n = n;
        G.run = r;
      }
    }
    if (!r || !r.path.length) { if (r && r.face) P.dir = r.face; G.run = null; return; }
    const dir = r.path.shift(); r.n++;
    tryMove(dir);
    if (!P.moving) { G.run = null; return; }             // a locked door said no
    P.speed = (r.n === 1 || !r.path.length) ? 2 : 3;     // start at a walk, run, slow to a walk to arrive: always seen moving, never a pop
  }
  G.goTo = function (tx, ty) {
    if (G.state.scene !== 'world' || G.busy || !G.map) return false;
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false;
    const r = route(tx, ty);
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
      const tx = Math.floor((sx + G.cam.x) / 16), ty = Math.floor((sy + G.cam.y) / 16);
      if (e.shiftKey || e.altKey) G.teleport(tx, ty); else G.goTo(tx, ty);   // a click or a tap runs there; SHIFT+click teleports (testing aid)
    });
  })();

  G.updateWorld = updateWorld;
})();
