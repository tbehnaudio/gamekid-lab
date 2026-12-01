/* moves.js - STORY (Survivor test island). HANDS AND LEGS: what the two extra phone buttons do here (control scheme 1, Tom).

     A   as in every story: look, talk, use       B   as in every story: hold to run
     A2  hands:  tap = hit     hold = reach out, let go = grab what is there
     B2  legs:   tap = kick    hold = crouch (you can still walk, slowly)
   On a keyboard, for now: Q is A2 and E is B2 (C and V are PIC and CLIP).

   NOTHING HERE STOPS THE FEET. Hands and legs work standing, walking and running: the arm swings or stays out over the
   walking legs, and a kick can be thrown on the move (to be tried; it may end up standing-only).
   WHAT IS HIT ANSWERS: it shimmies on the spot. Plants, big trees and loose things answer a hit or a kick; a rock answers a
   kick only. A hit or a kick on something that is worked at (a palm, a bush) IS the story's own shake or search, asked for
   through G.OBJECTS, so three of them still do what three presses of A do. A swing at nothing says nothing.
   FORGIVING AIM, standing only: if what is in front is not the kind of thing the move is for, but such a thing is right
   beside or behind him, he turns to it. He never turns by himself.
   THINGS TO USE (kindAt, and the engine's snap, src/engine_world.js) go by the KIND of thing, never by what is hidden in
   it: every bush and every tree answers alike, so nothing is given away.

   THIS IS A SKETCH, like the rest of the test island. The engine has no way yet for a story to say "this button does that
   move" (the control map is planned: DESIGN.md), so this file wraps two engine functions from outside, G.updateWorld and
   G.sprite. When the control map exists this file becomes Survivor's table of moves. Stand-ins until then:
     - ARM OVER WALKING LEGS: the top twelve rows of the punch pose laid over the walking picture's legs
       (the person template has no "walk and hit" or "reach" pose)
     - CROUCH: the picture with its middle folded away (no crouch pose)
     - WHAT COUNTS AS A THING TO USE is a list in this file (kindAt). In the engine it would be a fact about the kind of thing.
     - GRAB puts the thing in the backpack, as Survivor does today (Survivor is not on src/things.js yet, so nothing is
       carried in the hands here) */
(function () {
  'use strict';
  const G = window.G; if (!G || !G.updateWorld || !G.sprite) return;
  const HOLD_MS = 200;                                   // still down after this long: it is a hold, not a tap
  const SWING = 9;                                       // frames a strike shows
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const SHAKEN = 'bBOPm';                                // Survivor's tiles that are worked at: bushes, the old tree, palms, bamboo (stories/survivor/data.js, USE)
  const now = () => performance.now();

  /* What a tile is, for hands and legs:  'work' it is shaken or searched,  'loose' it is picked up (the pack, a coconut),
     'person' somebody stands there,  'look' it only reads when you press A (a big tree, tree mail),  'rock' a rock.  null: a plain barrier or open ground.
     It goes by the KIND of thing, never by whether something is hidden in it: every bush and every tree answers alike,
     so being helped to face one gives nothing away. */
  const LOOKED = 'tAVM';                                 // the dakua, the tree fern, the pandanus, tree mail
  function kindAt(x, y) {
    const t = G.map.t[y] && G.map.t[y][x];
    if (G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y)) return 'person';
    if (typeof t !== 'string') return null;
    const i = t.indexOf('+'), item = i < 0 ? null : t.slice(i + 1);
    if (item) return (G.ISLAND_KINDS && G.ISLAND_KINDS[item]) ? 'work' : item === 'mat' ? null : 'loose';      // something the crew placed is worked at; the pack and small things are picked up
    if (t.length === 1 && SHAKEN.indexOf(t) >= 0) return 'work';
    if (t === 'r') return 'rock';                        // rocks: they answer a kick, nothing else
    return (t.length === 1 && LOOKED.indexOf(t) >= 0) ? 'look' : null;
  }
  /* the engine asks this when the hero is pushed on a slant at something solid: is it a thing to use? Then he stops facing it (src/engine_world.js, SNAP) */
  G.story.interactiveAt = (x, y) => { const k = kindAt(x, y); return !!k && k !== 'rock'; };   // a wall of rocks is a barrier: he slides along it

  /* what a move lands on. In front: of the tile the hero stands on, or, on the move, of the tile he is arriving at.
     FORGIVING AIM (standing only): if what is in front is not the kind of thing this move is for, but such a thing is right beside
     him (or behind), he turns to it. */
  const TURN = { up: ['left', 'right', 'down'], down: ['left', 'right', 'up'], left: ['up', 'down', 'right'], right: ['up', 'down', 'left'] };
  function facing(want) {
    const P = G.player, bx = P.tx + (P.moving ? P.mx : 0), by = P.ty + (P.moving ? P.my : 0);
    const at = dir => { const d = DIRS[dir], x = bx + d[0], y = by + d[1]; return { x, y, dir, kind: kindAt(x, y) }; };
    const q = at(P.dir);
    if (!want || want.indexOf(q.kind) >= 0 || P.moving) return q;
    const near = TURN[P.dir].map(at).find(n => want.indexOf(n.kind) >= 0);
    if (near) { P.dir = near.dir; return near; }
    return q;
  }
  const use = q => { const o = G.OBJECTS[G.mapId + ':' + q.x + ',' + q.y]; return o ? o() : null; };              // what pressing A there does, in the story's own words

  let A2 = null, B2 = null, was = { a2: false, b2: false }, crouch = false;
  let strikeUntil = 0, kickUntil = 0, lastTick = 0;      // a swing shows until this tick (the clock runs even while a scene plays)

  /* THE THING ANSWERS: whatever is hit or kicked shimmies on the spot for a moment. Plants, big trees and loose things answer a hit or a
     kick; a rock answers a kick only. No words: a swing at nothing says nothing. */
  let shake = null;                                      // { map, x, y, t0, n }: the tile that is shimmying, since when, for how many frames
  const shimmy = (q, n) => { shake = { map: G.mapId, x: q.x, y: q.y, t0: G.tick, n: n || 12 }; };
  function act(verb) {                                   // a hit or a kick lands on what is in front
    const q = facing(['work']);
    if (q.kind === 'work') { shimmy(q); G.runScript(() => use(q)); }                       // the story's own shake or search, and it moves
    else if (q.kind === 'look' || q.kind === 'loose') { shimmy(q); G.audio.sfx('bump'); }
    else if (q.kind === 'rock' && verb === 'kick') { shimmy(q, 8); G.audio.sfx('bump'); }
  }
  function grab() {                                      // letting go of a reach
    const q = facing(['loose']);
    if (q.kind === 'loose') G.runScript(() => use(q));
  }
  /* drawn first of the story's extras, so the leaves that fly out of a shaken plant stay on top. The thing is lifted off its ground
     (the same cut-out the iso view uses) and set down one dot to the left, then one to the right, and so on. */
  G.overlays.unshift(function drawShimmy() {
    if (!shake || shake.map !== G.mapId || G.state.scene !== 'world' || !G.cam || !G.map) return;
    const k = G.tick - shake.t0; if (k >= shake.n) { shake = null; return; }
    const id = G.map.t[shake.y] && G.map.t[shake.y][shake.x], pic = G.tiles[id]; if (!pic) return;
    const dx = ((k >> 1) & 1) ? 1 : -1, at = G.at(shake.x, shake.y), baseId = (G.STANDING || {})[id], base = baseId != null && G.tiles[baseId];
    const cut = base && G.isoArt ? G.isoArt.cutout(pic, base) : null;
    if (G.isIso()) { if (cut) G.ctx.drawImage(cut, at.x + dx, at.y); return; }
    if (cut) { G.ctx.drawImage(base, at.x, at.y); G.ctx.drawImage(cut, at.x + dx, at.y); } else G.ctx.drawImage(pic, at.x + dx, at.y);
  });

  const world = G.updateWorld;
  G.updateWorld = function () {
    const P = G.player, a2 = G.input.held('a2'), b2 = G.input.held('b2');
    if (G.tick - lastTick > 2) { A2 = null; B2 = null; crouch = false; was = { a2, b2 }; }   // a scene just ended: nothing half-pressed carries over
    lastTick = G.tick;
    /* ---- A2: hands ---- */
    if (a2 && !was.a2) A2 = { t0: now(), held: false };
    if (A2 && a2 && !A2.held && now() - A2.t0 >= HOLD_MS) A2.held = true;                  // the arm is out: a reach
    if (A2 && !a2) { const tap = !A2.held; A2 = null; if (tap) { strikeUntil = G.tick + SWING; act('hit'); } else grab(); }
    /* ---- B2: legs ---- */
    if (b2 && !was.b2) B2 = { t0: now(), held: false };
    if (B2 && b2 && !B2.held && now() - B2.t0 >= HOLD_MS) { B2.held = true; crouch = true; }
    if (B2 && !b2) { const tap = !B2.held; B2 = null; crouch = false; if (tap) { kickUntil = G.tick + SWING; act('kick'); } }
    if (!b2) crouch = false;
    was = { a2, b2 };
    if (!G.busy) world();                                // the feet are the engine's own, untouched
    if (crouch && P.moving && P.speed > 1) P.speed = 1;  // crouched: a stroll, even with B held
  };

  /* ---- the hero's picture: the engine's own choice (standing, walking, running), with the arm, the kick and the crouch laid on ---- */
  const sprite = G.sprite, pairs = new WeakMap(), low = new WeakMap();
  function armOver(top, legs) {                          // the top twelve rows of one picture over the bottom four of another
    let m = pairs.get(top); if (!m) pairs.set(top, m = new WeakMap());
    let c = m.get(legs);
    if (!c) { const s = G.makeCanvas(16, 16); s.x.drawImage(legs, 0, 0); s.x.clearRect(0, 0, 16, 12); s.x.drawImage(top, 0, 0, 16, 12, 0, 0, 16, 12); c = s.c; m.set(legs, c); }
    return c;
  }
  function folded(im) {
    let c = low.get(im);
    if (!c) { const s = G.makeCanvas(16, 16); s.x.drawImage(im, 0, 0, 16, 8, 0, 4, 16, 8); s.x.drawImage(im, 0, 12, 16, 4, 0, 12, 16, 4); c = s.c; low.set(im, c); }
    return c;
  }
  G.sprite = function (style, dir, f, pose) {
    let im = sprite(style, dir, f, pose);
    const P = G.player;
    if (!P || style !== P.style || !G.state || G.state.scene !== 'world') return im;
    if (G.tick < kickUntil) im = sprite(style, dir, 1, 'kick');                                     // the kick, standing or on the move
    else if (B2 && !B2.held && !P.moving && G.input.held('b2')) im = sprite(style, dir, 0, 'kick'); // the knee comes up the moment B2 goes down (standing only)
    const arm = G.tick < strikeUntil ? 1 : (A2 && G.input.held('a2')) ? (A2.held ? 1 : 0) : null;    // struck or held out (1), drawn back (0)
    if (arm != null) im = armOver(sprite(style, dir, arm, 'hit'), im);
    return crouch ? folded(im) : im;
  };

  /* a keyboard has no A2 or B2 yet: Q and E stand in here (C and V are already PIC and CLIP) */
  const KEYS = { q: 'a2', e: 'b2' };
  addEventListener('keydown', ev => { const b = KEYS[(ev.key || '').toLowerCase()]; if (b && !ev.repeat && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { ev.preventDefault(); G.input.press('k:moves-' + b, b); } });
  addEventListener('keyup', ev => { const b = KEYS[(ev.key || '').toLowerCase()]; if (b) G.input.release('k:moves-' + b); });
  G.survivorMoves = { crouching: () => crouch, facing, kindAt, shaking: () => shake && (shake.x + ',' + shake.y), state: () => ({ reach: !!(A2 && A2.held), wind: !!(A2 && !A2.held), strike: G.tick < strikeUntil, kick: G.tick < kickUntil, crouch }) };
})();
