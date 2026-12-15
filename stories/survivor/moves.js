/* moves.js - STORY (Survivor test island). HANDS AND LEGS: what the two extra phone buttons do here (control scheme 1, Tom).

     A   as in every story: look, talk, use       B   as in every story: hold to run
     A   hit: a thing lying in front goes into the bag (and still talk, open, shake)     B   tap = kick, hold = run
     A2  put down what you hold (empty-handed: pick up what you face). Since 2026-12-05      B2  hold = crouch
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

   The buttons are Survivor's table of controls, given to the engine (G.story.controls; src/engine_world.js, CONTROLS).
   This file still wraps G.sprite (the arm, the kick, the crouch) and G.updateWorld (crouched is a stroll). Stand-ins:
     - ARM OVER WALKING LEGS: the top twelve rows of the punch pose laid over the walking picture's legs
       (the person template has no "walk and hit" or "reach" pose)
     - CROUCH: the picture with its middle folded away (no crouch pose)
     - WHAT COUNTS AS A THING TO USE is a list in this file (kindAt). In the engine it would be a fact about the kind of thing.
     - THINGS IN THE HANDS are Survivor's own for now (data.js, HANDS: one thing at a time), not src/things.js yet */
(function () {
  'use strict';
  const G = window.G; if (!G || !G.updateWorld || !G.sprite) return;
  const SWING = window.SURVIVOR_CATALOG.TUNE.hands.strike;                                       // frames a strike shows
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const SHAKEN = 'bBOPm';                                // Survivor's tiles that are worked at: bushes, the old tree, palms, bamboo (stories/survivor/data.js, USE)
  const now = () => performance.now();

  /* What a tile is, for hands and legs:  'work' it is shaken or searched,  'loose' it is picked up (the pack, a coconut),
     'person' somebody stands there,  'look' it only reads when you press A (a big tree, tree mail),  'rock' a rock.  null: a plain barrier or open ground.
     It goes by the KIND of thing, never by whether something is hidden in it: every bush and every tree answers alike,
     so being helped to face one gives nothing away. */
  const LOOKED = 'tAVMYz';                                // the dakua, the tree fern, the pandanus, tree mail, the beach hibiscus
  const ON_GRASS = { Pg: 'P', Vg: 'V', Yg: 'Y', zg: 'z' };         // the same plant standing on grass answers as it does on sand (2026-12-09: a blade in the hands did nothing at a palm, a screw pine or a hibiscus that stood on grass)
  function kindAt(x, y) {
    let t = G.map.t[y] && G.map.t[y][x]; if (ON_GRASS[t]) t = ON_GRASS[t];
    if (G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y)) return 'person';
    if (typeof t !== 'string') return null;
    const i = t.indexOf('+'), item = i < 0 ? null : t.slice(i + 1);
    if (item) return (G.ISLAND_KINDS && G.ISLAND_KINDS[item]) ? 'work' : item === 'mat' ? null : 'loose';      // something the crew placed is worked at; the pack and small things are picked up
    if (t.length === 1 && SHAKEN.indexOf(t) >= 0) return 'work';
    if (t === 'Tl' || t === 'Tv') return 'work';         // brush: a blade clears it (data.js, BRUSH)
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

  let strikeUntil = 0, kickUntil = 0;                    // a swing shows until this tick (the clock runs even while a scene plays)
  let strikeWall = 0, kickWall = 0, kickN = 0;   // kickN: kicks thrown (tests)                      // and when each began, by the clock: told to the other screens so they show it too (G.survivorPosed, below)
  let crouchOn = false;                                  // a tap of B2 crouches him and he stays down till the next tap (Tom, 2026-12-03); held, he crouches while it is down
  const crouching = () => crouchOn || G.controls.state('b2').long;
  G.survivorCrouching = () => !!(G.controls && crouching());   // told to the host's page with where he stands (data.js, tellCrew), so his map shows him down too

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
  /* THE BUTTONS (Tom, 2026-12-02: "A = do it, B = hold run / tap stow, A2 = grab or set down, B2 = tap kick / hold crouch").
     Given to the engine as Survivor's controls (src/engine_world.js, CONTROLS); what the hands do is data.js, HANDS. */
  const H = () => G.survivorHands;
  /* Tom, 2026-12-02, 20:44-20:46: "A to be push or hit and A2 to be tap out stretch and an item will magnet to your hand",
     "B to be kick", "hitting items is what puts them in your bag. extending and holding out is what goes right to your hand.
     and then dropping too". So: A hits (a thing lying in front goes into the bag; a plant shakes; a person talks, as A did);
     A2 stretches out (empty hands: the nearest thing flies into them; full hands: it is set down); B tap kicks, B held runs.
     B2 held is the crouch; a B2 tap crouches him till the next tap (Tom, 2026-12-03); a long A2 shows the arm reaching. */
  /* THE HANDS, LIKE ZELDA (Tom, 2026-12-05: "my grab system for press and hold is not good. I need this rethought to be more
     industry standard"; of three ways put to him: "Let's do Zelda and go from there"). This replaces the 2 December rule above.
       A   does the obvious thing with what he faces. A thing lying there: he picks it up, into his hands (what he held goes
           into the backpack by itself). Nothing lying there: he uses what he holds (swing, eat, crack, cook), or else A's
           ordinary job (shake, talk, open).
       A2  puts down what he holds. Empty-handed it picks up what he faces, the same as A. One press: nothing is held down, and
           nothing flies to him from a distance. */
  function hitA() { if (G.survivorBidding && G.survivorBidding()) { G.survivorBid(false); return; }   // a lot open at the auction: A bids
    if (G.survivorCritterGrab && G.survivorCritterAhead && G.survivorCritterAhead()) { G.survivorCritterGrab(); return; }
    if (G.survivorOfferA && G.survivorOfferA()) return;
    if (G.survivorNoteA && G.survivorNoteA()) return;          // a note lying there: read it, full screen (data.js)       // facing a player: give what you hold, or take what they hold out (data.js, GIVING FROM THE HAND)   // a lizard in front: it darts off (game_body.js, LIZARDS AND SNAKES)

    const q0 = facing(null);                             // A never turns him: it acts on what he faces, as A always did
    if (q0.kind === 'loose' && H() && H().grab()) return;                      // a thing lying there: into the hands
    strikeUntil = G.tick + SWING; strikeWall = Date.now();
    const sc = H() && H().doIt(); if (sc) { G.runScript(sc); return; }         // a coconut in your hands at a rock, food to eat, the fire
    const q = q0;
    if (q.kind === 'loose') { shimmy(q, 8); G.runScript(() => use(q)); return; }  // a lying thing that cannot be held: its own use
    if (q.kind === 'rock') shimmy(q, 8);                // a rock rocks; then its own use (turn it over, bash a coconut)
    if (!G.OBJECTS[G.mapId + ':' + q.x + ',' + q.y] && pierJump(q)) return;   // nothing else there (the boat is A's first): off the pier into the water
    G.controls.do('use');                                // a plant shakes, a person talks, a thing opens: as A always did
  }
  /* JUMPING OFF A PIER (Tom, 2026-12-12, 18:32; 2026-12-13, 09:27: "if you're in front of the boat, A puts you in the boat. If you're not
     close enough to the boat, you jump into the water"; 09:28: "if you were wearing the backpack ... A would not get you into the water").
     From a pier, facing water with nothing else there: in you go, if the water may take you (your camp's buoy rope, no storm; with the
     backpack on, never: the backpack button shakes). Out again on the beach only, as ever (game_swim.js). */
  function pierJump(q) {
    const w = G.map && G.map.world, P = G.player; if (!w || !G.islandPierOf || G.islandPierOf(w.x0 + P.tx, w.y0 + P.ty) == null) return false;
    const SW = G.survivorSwim; if (!SW || !SW.WET(G.islandGround(w.x0 + q.x, w.y0 + q.y)) || G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === q.x && n.ty === q.y)) return false;
    if (!G.S.flags.packAt) { G.survivorPackShake = Date.now(); G.audio.sfx('bump'); return true; }
    if (G.things.blocked(G.mapId, q.x, q.y) || (G.SWIM_SOLID || G.SOLID).has(G.map.t[q.y][q.x])) { G.audio.sfx('bump'); return true; }
    const d = DIRS[P.dir]; P.mx = d[0]; P.my = d[1]; P.prog = 0; P.moving = true; P.speed = 1; G.audio.sfx('door'); return true; }
  function putDown() { const h = H(); if (!h) return; if (h.hand()) { h.setDown(); return; } if (G.survivorPlansLift && G.survivorPlansLift()) return; if (G.survivorPairGrab && G.survivorPairGrab()) return; if (G.survivorBoxGrab && G.survivorBoxGrab()) return; if (G.survivorNoteGrab && G.survivorNoteGrab()) return; if (G.survivorHammockGrab && G.survivorHammockGrab()) return;   /* the shelter's spot, not yet agreed: it comes back up as the plans (data.js) */ facing(['loose']); if (h.grab()) return;
    if (G.HOSTMODE && G.S.flags.swordHip && G.survivorHands.toHand('sword')) { G.S.flags.swordHip = false; G.survivorWear && G.survivorWear(); G.audio.sfx('select'); G.autosave && G.autosave(); return; }   // Zorro: nothing to pick up, so the sword comes from his hip
    G.audio.sfx('bump'); }
  /* ZORRO'S HIP (Tom, 2026-12-12, 23:21: "Let's have pressing and holding A2 put it on the hip"; 23:22: with empty hands the same draws it, here a
     tap, since a held A2 with empty hands is the reach). Only the host has it. With a hold on A2, its tap waits for the let-go, so a hold never
     puts the sword down first. */
  function zorroHip() { const h = H(); if (!h || h.hand() !== 'sword') return; G.S.flags.hand = null; G.S.flags.swordHip = true; G.survivorWear && G.survivorWear(); G.audio.sfx('select'); G.autosave && G.autosave(); }   // A2: down it goes; empty-handed, up comes what he faces
  /* HOLD A2 (Tom, 2026-12-13, 07:03 to 07:07): what is in your hand goes into your backpack (data.js, G.survivorPackHand); Zorro's sword to his
     hip. Empty hands: nothing here, the reach shows while it is held. */
  function packHold() { const h = H(); if (!h) return; if (!h.hand()) { if (G.survivorHammockDown) G.survivorHammockDown(); return; }   // empty hands at a hammock: down it comes (2026-12-14, 09:42)
    if (!h.hand()) return; if (G.HOSTMODE && h.hand() === 'sword') return zorroHip(); if (G.survivorPackHand) G.survivorPackHand(); }
  G.story.controls = {
    /* HOLD A ADDS (Tom, 2026-12-13, 13:52: "press and hold A ... a fast shortcut to dump your resources into your build"; "pressing and
       holding A wouldn't do anything else"). A waits for the let-go only when he faces a thing that takes materials (holdWhen); everywhere
       else it acts on the press, as ever. The rules: data.js, addTarget. */
    a:  { tap: hitA, hold: () => (G.survivorBidding && G.survivorBidding()) ? G.survivorBid(true) : G.survivorAddHold && G.survivorAddHold(), holdWhen: () => !!(G.survivorAddAt && G.survivorAddAt()) || !!(G.survivorBidding && G.survivorBidding()) },   // (the auction: tap A bids 20 more, hold A goes all in, 2026-12-13, 20:33)
    a2: { tap: putDown, hold: packHold },               // a tap waits for the let-go, so a hold never sets the thing down first
    b:  { hold: 'run' },                                  // the kick is on the press itself (below): standing or crouched it comes out at once
    b2: { tap: () => { crouchOn = !crouchOn; G.audio.sfx('move'); }, hold: () => { crouchOn = false; }, letgo: () => {} },  // tap: down and stays down, tap again: up. Held: crouched while it is down
    /* THE CONSOLE IS THE GAME'S OWN (Tom, 2026-12-03: "a backpack button could be like the main button in the middle of the console ...
       the settings button could just be where you press settings ... the game settings like volume"). The big button is the
       backpack view; the gear is the game's settings: the game menu (sound, saving), or arranging the buttons. */
    /* start stays the engine's 'menu', which in SURVIVE is the backpack view (story_hooks.js) */
    /* the gear is gone (Tom, 2026-12-06: "I want it gone"): the game menu and arranging the buttons are under MORE in the backpack */
  };
  /* drawn first of the story's extras, so the leaves that fly out of a shaken plant stay on top. The thing is lifted off its ground
     (the same cut-out the iso view uses) and set down one dot to the left, then one to the right, and so on. */
  G.overlays.unshift(function drawShimmy() {
    if (!shake || shake.map !== G.mapId || G.state.scene !== 'world' || !G.cam || !G.map) return;
    const k = G.tick - shake.t0; if (k >= shake.n) { shake = null; return; }
    const id = G.map.t[shake.y] && G.map.t[shake.y][shake.x], pic = G.tiles[id]; if (!pic) return;
    const dx = ((k >> 1) & 1) ? 1 : -1, at = G.at(shake.x, shake.y), baseId = (G.STANDING || {})[id], base = baseId != null && G.tiles[baseId];
    const cut = base && G.isoArt ? G.isoArt.cutout(pic, base) : null;
    G.SURVIVOR_VIEW.shimmy(pic, base, cut, at, dx, G.isIso());
  });

  const world = G.updateWorld;
  let bSeen = null, bTick = -9;
  G.updateWorld = function () {
    const P = G.player, n = G.input.presses ? G.input.presses('b') : 0;
    if (bSeen === null || G.tick - bTick > 2) bSeen = n;  // first frame, or back from a scene: a B that closed a box is not a kick
    bTick = G.tick;
    /* B KICKS THE MOMENT IT GOES DOWN (Tom, 2026-12-02: "crouch plus kick sometimes works sometimes leg won't come out"). A tap
       that waited for the let-go missed whenever he had moved, or held it a moment too long. Now: standing, or crouched, B
       kicks at once; walking or running, B is the run. */
    if (n !== bSeen) { bSeen = n; if (!P.moving || crouching()) { kickUntil = G.tick + SWING; kickWall = Date.now(); kickN++; act('kick'); } }
    world();                                             // the feet and the buttons are the engine's own (CONTROLS)
    if (crouching() && P.moving && P.speed > 1) P.speed = 1;   // crouched: a stroll, even with B held
  };

  /* ---- the hero's picture: the engine's own choice (standing, walking, running), with the arm, the kick and the crouch laid on ---- */
  const sprite = G.sprite, { armOver, foldedKick, folded, armsUp, noHands } = G.SURVIVOR_POSES;   // the poses are pictures: story_art.js
  G.survivorHoldTop = style => { const P = G.partsOf('person'); return style && style.small ? P.headTop.small : style && style.kid ? P.headTop.kid : P.headTop.adult; };
  /* ANYONE ELSE, POSED AS THEIR OWN SCREEN SHOWS THEM (Tom, 2026-12-07: the views must match; 2026-12-08: the kick and the punch on
     the other screens too). q is their pose record (data.js, G.survivorPose): kick and hit are when the last one began, by the
     clock; hand is what they hold; crouch. The same pictures the hero's own are made of, a little longer on the screen (SEEN),
     since word of it takes a moment to arrive. */
  const SEEN = window.SURVIVOR_CATALOG.TUNE.hands.seen;
  G.survivorPosed = function (style, dir, f, q) {
    let im = sprite(style, dir, f); if (!q) return im; const now = Date.now(), kick = q.kick && now - q.kick < SEEN, hit = q.hit && now - q.hit < SEEN;
    if (kick) im = sprite(style, dir, 1, 'kick');
    if (hit && !(/^host/.test(style.id || '') && q.hand && G.survivorBlade && G.survivorBlade(q.hand))) im = armOver(sprite(style, dir, 1, 'hit'), im);   // (Zorro's sword swing: not both arms out)
    else if (q.hand && !kick && G.survivorHands && !(G.survivorBlade && G.survivorBlade(q.hand))) { const hs = G.survivorHands.style(); if (hs === 'up') im = armsUp(im, style, dir); else if (hs === 'float') im = noHands(im, style, dir); }
    return q.crouch ? (kick ? foldedKick(im) : folded(im)) : im;
  };
  G.survivorActs = () => ({ kick: kickWall, hit: strikeWall });
  G.sprite = function (style, dir, f, pose) {
    if (style && style.posed && style.base) return G.survivorPosed(style.base, dir, f, style.posed);   // someone else on this screen (cast.js)
    let im = sprite(style, dir, f, pose);
    const P = G.player;
    if (!P || style !== P.style || !G.state || G.state.scene !== 'world') return im;
    if (G.tick < kickUntil) im = sprite(style, dir, 1, 'kick');                                     // the kick, standing or on the move
    else if (G.controls.state('b').down && !G.controls.state('b').long && !P.moving) im = sprite(style, dir, 0, 'kick'); // the knee comes up the moment B goes down (standing only)
    const a2 = G.controls.state('a2'), arm = G.tick < strikeUntil ? 1 : a2.down ? (a2.long ? 1 : 0) : null;    // held out (1), drawn back (0)
    const zorroSwing = /^host/.test(style.id || '') && G.survivorBlade && G.survivorBlade(G.S && G.S.flags.hand);   // Zorro swinging his sword: only the sword arm moves (the blade's own drawing); never both arms out (Tom, 2026-12-12)
    if (arm != null && !zorroSwing) im = armOver(sprite(style, dir, arm, 'hit'), im);
    else if (G.survivorHands && G.survivorHands.lifted() && G.tick >= kickUntil) { const hs = G.survivorHands.style(); if (hs === 'up') im = armsUp(im, style, dir); else if (hs === 'float') im = noHands(im, style, dir); }   // something held (HOW A THING IS HELD, data.js)
    return crouching() ? (G.tick < kickUntil ? foldedKick(im) : folded(im)) : im;
  };

  /* a keyboard has no A2 or B2 yet: Q and E stand in here (C and V are already PIC and CLIP) */
  const KEYS = { q: 'a2', e: 'b2' };
  addEventListener('keydown', ev => { const b = KEYS[(ev.key || '').toLowerCase()]; if (b && !ev.repeat && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { ev.preventDefault(); G.input.press('k:moves-' + b, b); } });
  addEventListener('keyup', ev => { const b = KEYS[(ev.key || '').toLowerCase()]; if (b) G.input.release('k:moves-' + b); });
  G.survivorMoves = { crouching, facing, kindAt, shaking: () => shake && (shake.x + ',' + shake.y), state: () => { const a2 = G.controls.state('a2'); return { kicks: kickN, reach: a2.down && a2.long, wind: a2.down && !a2.long, strike: G.tick < strikeUntil, kick: G.tick < kickUntil, crouch: crouching() }; } };
})();
