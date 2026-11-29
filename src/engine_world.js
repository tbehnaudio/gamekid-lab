/* engine_world.js - ENGINE. Top-down movement: entities, tiles, collisions, warps, talking to
   people and examining objects, the "feel" of walking, and the click-to-teleport testing aid.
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
    P.tx = x; P.ty = y; P.dir = dir || 'down'; P.moving = false; P.prog = 0; P.mx = 0; P.my = 0;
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

  function stepEnt(e) {
    if (!e.moving) return;
    e.prog += 2;
    if (e.prog >= 16) {
      e.tx += e.mx; e.ty += e.my; e.mx = 0; e.my = 0; e.prog = 0; e.moving = false; e.leg ^= 1;
      if (e === G.player && !e.scripted) { G.mv.chain = true; onPlayerStep(); }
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
    const chained = mv.chain; if (!P.moving) mv.chain = false;
    if (d !== mv.dir) { mv.dir = d; mv.t = 0; mv.steps = 0; mv.need = 0; if (d && !P.moving && d !== P.dir && !chained) { P.dir = d; mv.need = TURN_FRAMES; } }
    else if (d) mv.t++;
    if (P.moving) { G.input.keepOnly(['a', 'start']); return; }
    const b = G.input.pop();
    if (b === 'start') { G.runScript(G.openMenu); return; }
    if (b === 'a') { G.runScript(interact); return; }
    if (!d) return;
    if (d !== P.dir) { P.dir = d; if (!chained) { mv.need = Math.max(mv.need, TURN_FRAMES); } }
    if (mv.t < mv.need) return;
    if (mv.steps >= 1 && mv.t < RUN_FRAMES) return;
    tryMove(d);
  }

  /* ---- testing aid: click (or tap) the screen to teleport the hero to that tile.
     Free movement only: nothing triggers on arrival (no warps, scenes or scraps). ---- */
  G.teleport = function (tx, ty) {
    const P = G.player;
    if (G.state.scene !== 'world' || G.busy || !G.map) return false;
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false;
    if (solidAt(tx, ty)) { G.audio.sfx('bump'); return false; }
    P.tx = tx; P.ty = ty; P.mx = 0; P.my = 0; P.prog = 0; P.moving = false;
    G.stepsSince = 0; G.mv.steps = 0; G.mv.chain = false;
    G.tpFx = { x: tx, y: ty, t: 14 };
    G.audio.sfx('move');
    return true;
  };
  (function () {
    const cv = document.getElementById('screen');
    cv.style.cursor = 'crosshair';
    cv.addEventListener('pointerdown', e => {
      if (!G.cam) return;
      const r = cv.getBoundingClientRect();
      const sx = (e.clientX - r.left) * G.W / r.width, sy = (e.clientY - r.top) * G.H / r.height;
      G.teleport(Math.floor((sx + G.cam.x) / 16), Math.floor((sy + G.cam.y) / 16));
    });
  })();

  G.updateWorld = updateWorld;
})();
