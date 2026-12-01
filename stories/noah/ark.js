/* ark.js - STORY (Noah's Ark), Chapter 2: the ark itself goes up. Loads after ch2.js and before homestead.js.
   This slice: the bottom, the corner posts, the place for the door, and the sides as high as the lower deck.

   What is text: an ark of gopher wood, 300 cubits by 50 (Gen 6:14-15); lower, second and third decks, and a door
   in its side (6:16); Noah did all that he was told (6:22). The bottom planking is the floor of the lower deck.
   What is filled in (RESEARCH.md, 10h; no verse on any of it): how it was built. Old plank hulls were built shell
   first: the planks joined edge to edge and pegged, starting from the bottom. Corner posts, because the ark is a
   chest. Where along the side the door goes is not in the text: the player picks the place.

   How it plays (the homestead's rule, DESIGN.md): Noah does a job by hand a few times, then his sons keep it going
   while he does the next thing, and his own part is keeping it exactly to the plan. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  const NAME = { S: 'SHEM', H: 'HAM', J: 'JAPHETH', N: 'NOAH' };
  const { pressA, facing } = G.CH2;
  const prompt = s => G.CH2.prompt(s);

  /* ---------------- where the ark stands ---------------- */
  /* One tile is 10 cubits, so the bottom is 30 tiles by 5. It is laid in six sections of 50 cubits, from the west end. */
  const X0 = 5, Y0 = 4, LONG = 30, WIDE = 5, SECTION = 5, SECTIONS = 6;
  const X1 = X0 + LONG - 1, Y1 = Y0 + WIDE - 1;                              // the last column and row of the bottom
  const CORNERS = [[X0 - 1, Y0 - 1], [X1 + 1, Y0 - 1], [X1 + 1, Y1 + 1], [X0 - 1, Y1 + 1]];
  const PACE = 30;                                                           // steps of Noah's per section, once his sons are laying
  const inside = (x, y) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
  ['aX', 'aN', 'aW', 'aP'].forEach(ch => G.SOLID.add(ch));
  Object.assign(G.CH2, { ARK: { X0, Y0, X1, Y1 } });

  /* the ground the way the save says. ark: 0 not begun, 1 laying the bottom by hand, 2 his sons lay it, 3 walk it with
     the cord, 4 trim the plank too many, 5 the corner posts, 6 choose the place for the door, 7 the sides stand. */
  function arkTiles() {
    const f = F(), g = G.maps.ground.t;
    for (let i = 0; i < f.bottom; i++) for (let y = Y0; y <= Y1; y++) for (let x = X0 + i * SECTION; x < X0 + (i + 1) * SECTION; x++) g[y][x] = 'aF';
    for (let y = Y0; y <= Y1; y++) if (g[y][X1 + 1] === 'aX') g[y][X1 + 1] = y === Y0 ? 'i' : ',';     // the plank too many, once trimmed: the stake shows again
    if (f.ark === 3 || f.ark === 4) for (let y = Y0; y <= Y1; y++) g[y][X1 + 1] = 'aX';
    if (f.ark >= 5) CORNERS.forEach((q, i) => { if (f.posts & (1 << i)) g[q[1]][q[0]] = 'aP'; });
    if (f.ark >= 7) {
      for (let x = X0; x <= X1; x++) { g[Y0 - 1][x] = 'aN'; g[Y1 + 1][x] = 'aN'; }
      for (let y = Y0; y <= Y1; y++) { g[y][X0 - 1] = 'aW'; g[y][X1 + 1] = 'aW'; }
      CORNERS.forEach(q => { g[q[1]][q[0]] = 'aP'; });
      g[Y1 + 1][f.door] = 'aG';
    }
  }
  const put = (id, x, y, dir) => { const e = G.npc(id); e.map = 'ground'; e.tx = x; e.ty = y; e.dir = dir; e.moving = false; e.prog = 0; e.mx = 0; e.my = 0; };
  function arkPeople() {
    const f = F();
    if (!f.ark) return;
    put('japheth', 3, 5, 'right');
    if (f.ark >= 7) { put('shem', X1 - 4, Y0 + 2, 'left'); put('ham', X0 + 6, Y0 + 2, 'right'); return; }
    if (f.ark < 2) return;
    const edge = Math.min(X1, X0 + f.bottom * SECTION);                      // where the laying has got to
    put('shem', edge, Y1 + 2, 'up'); put('ham', edge, Y0 - 2, 'down');       // a step back from the line the sides will stand on
  }
  const baseApply = G.ch2Apply;
  G.ch2Apply = function () { baseApply(); arkTiles(); arkPeople(); };

  /* ---------------- the mallet: press when it is over the peg ---------------- */
  let swing = null;                                                          // while a peg waits: { t: frames }
  const SWEEP = 64, ZONE = 0.14;                                             // frames for one pass; how near the middle counts
  const where = t => { const u = (t % (SWEEP * 2)) / SWEEP; return u <= 1 ? u : 2 - u; };   // 0 to 1 and back
  /* true when the peg is home; false if Noah stepped away (B) */
  async function strike(word) {
    swing = { t: 0 }; prompt(word + ': {A}');
    G.input.clear();
    while (true) {
      await G.frame(); swing.t++;
      const b = G.input.pop();
      if (b === 'b') { swing = null; prompt(null); return false; }
      if (b !== 'a') continue;
      if (Math.abs(where(swing.t) - 0.5) <= ZONE) break;
      G.audio.sfx('back'); prompt('GLANCED OFF!'); await G.wait(14); prompt(word + ': {A}'); G.input.clear();
    }
    swing = null;
    G.audio.sfx('bump'); prompt('TOK!'); await G.wait(10); prompt(null);
    return true;
  }
  G.CH2.strike = strike;                                                     // homestead.js pegs a table with it
  G.overlays = G.overlays || [];
  G.overlays.push(function () {
    if (!swing || G.state.scene !== 'world') return;
    const x = 30, y = 117, w = 100, a = Math.round(w * (0.5 - ZONE)), b = Math.round(w * (0.5 + ZONE));
    G.rect(x - 2, y - 2, w + 4, 11, C.IN);
    G.rect(x, y, w, 7, C.WN); G.rect(x + a, y, b - a, 7, C.BT);
    G.rect(x + (w >> 1) - 1, y + 2, 3, 3, C.IN);                             // the peg
    const m = x + Math.min(w - 1, Math.round(w * where(swing.t)));
    G.rect(m - 2, y - 2, 5, 11, C.IN); G.rect(m - 1, y - 1, 3, 9, C.CR);     // the mallet
  });

  /* ---------------- 1. the bottom ---------------- */
  async function layBottom(x) {
    const f = F(), sec = Math.floor((x - X0) / SECTION);
    if (sec !== f.bottom) {
      if (!f.bottom) {
        await say('It starts at the west end, by the first stake.');
      } else {
        await say('Planks join edge to edge. The next go beside the last.');
      }
      return;
    }
    if (!f.said.mallet) {
      f.said.mallet = 1;
      await say('Press {A} when the mallet is over the peg.');
    }
    for (let i = 1; i <= 2; i++) if (!await strike('PEG ' + i + ' OF 2')) return;
    f.bottom++;
    arkTiles();
    G.audio.sfx('slap'); G.toast('BOTTOM ' + f.bottom + ' OF ' + SECTIONS);
    if (f.bottom === 1) {
      await say('Plank to plank, edge to edge, and a peg through each joint.');
      await say('Fifty cubits of floor. Five more like it.');
    } else {
      await G.scenes.mallets();
    }
    G.autosave();
  }
  async function malletsScene() {
    const f = F();
    await say('Give us the mallets, Father. You keep the cord.', { name: NAME.S });
    await say('Four more like that? Done by supper.', { name: NAME.H });
    f.ark = 2; f.asteps = 0;
    arkPeople();
    await say('It was not done by supper. But they laid, and I kept the plan.');
    await say('The bottom grows while I walk. There is work at home too.');
  }
  G.scenes.mallets = malletsScene;
  /* his sons lay a section every PACE steps of his, wherever he walks */
  function sonsLay() {
    const f = F();
    if (f.ark !== 2 || ++f.asteps < PACE) return;
    f.asteps = 0; f.bottom++;
    if (f.bottom >= SECTIONS) { f.bottom = SECTIONS; f.ark = 3; }
    arkTiles(); arkPeople();
    G.toast(f.ark === 3 ? 'THE BOTTOM IS LAID' : 'BOTTOM ' + f.bottom + ' OF ' + SECTIONS);
  }
  /* Noah walks the bottom with the cord. It runs out at 300, and the planks do not. */
  async function cordScene() {
    const f = F();
    G.audio.sfx('select');
    await say('Three hundred. The cord ran out in my hand.', { ref: 'GEN 6:15' });
    await say('The planks did not. They ran on, one plank more.');
    await say('One plank, Father. Does it matter?', { name: NAME.J });
    await say('Not a cubit more than I was told.', { name: NAME.N, ref: 'GEN 6:22' });
    f.ark = 4;
    await say('Trim it back to the chalk line.');
    G.autosave();
  }
  G.scenes.cord = cordScene;
  async function trim() {
    const f = F();
    if (f.ark !== 4) {
      await say('The east end. I have not walked it with the cord yet.');
      return;
    }
    for (let i = 1; i <= 3; i++) {
      prompt('TRIM ' + i + ' OF 3: {A}');
      if (!await pressA()) { prompt(null); return; }
      G.audio.sfx('bump'); prompt('CHOK!'); await G.wait(10);
    }
    prompt(null);
    f.ark = 5;
    G.story.applyFlags();
    G.audio.sfx('heal');
    await say('Three hundred! On the mark!', { name: NAME.J });
    await say('The bottom of the ark, edge to edge, and true.', { ref: 'GEN 6:22' });
    await say('That last plank was Shem\'s.', { name: NAME.H });
    await say('It was not.', { name: NAME.S });
    await say('Now the corners. A post where each stake stood.');
    G.autosave();
  }
  G.TILE_OBJECTS['aX'] = trim;

  /* ---------------- 2. the corner posts ---------------- */
  async function post(i) {
    const f = F(), q = CORNERS[i];
    if (!await strike('DRIVE THE POST')) return;
    f.posts |= 1 << i;
    G.map.t[q[1]][q[0]] = 'aP';
    const n = [0, 1, 2, 3].filter(k => f.posts & (1 << k)).length;
    G.toast('CORNER ' + n + ' OF 4');
    if (n === 1) {
      await say('A post as thick as my waist, set plumb.');
    }
    if (n === 4) {
      await say('Four posts, plumb and braced.');
      await say('And the door, Father? Which side?', { name: NAME.J });
      await say('In its side. That is what I was told.', { name: NAME.N, ref: 'GEN 6:16' });
      f.ark = 6;
      await say('The south side looks to the river. Somewhere along it.');
    }
    G.autosave();
  }
  async function postLook() {
    if (F().ark >= 7) {
      await say('A corner of the ark. It does not give.');
    } else {
      await say('A corner post, plumb and braced.');
    }
  }
  G.TILE_OBJECTS['aP'] = postLook;

  /* ---------------- 3. the place for the door, and the sides ---------------- */
  async function door(x) {
    const f = F();
    await say('The door here?');
    if (await G.ask(['THE DOOR GOES HERE', 'NOT HERE'], { ui: 'no3' }) !== 0) return;
    f.door = x;
    await G.scenes.sides();
  }
  async function sidesScene() {
    const f = F();
    G.audio.sfx('bump');
    await say('I marked the gap, and we left it open.');
    await G.fadeOut();
    f.ark = 7;
    G.story.applyFlags();
    G.loadMap('ground', f.door, Y1 + 2, 'up');
    await G.wait(30);
    await G.fadeIn();
    await say('The sides went up plank on plank, pegged edge to edge.');
    await say('By the season\'s end they stood as high as the lower deck.', { ref: 'GEN 6:16' });
    await say('It looks like a box, Father.', { name: NAME.H });
    await say('It is a chest. It only has to float.', { name: NAME.N });
    await say('These short ends are no use to the ark.', { name: NAME.S });
    await say('They are some use to me.', { name: NAME.N });
    if (!f.table) { f.table = 1; G.audio.sfx('select'); G.toast('GOT: SHORT PLANKS'); }
    G.unlock('hull');
    G.autosave();
    await say('Next, the decks above.', { ref: 'GEN 6:16' });
  }
  G.scenes.sides = sidesScene;
  async function wallLook() {
    await say('Gopher planks, edge to edge. No room for a blade between.', { ref: 'GEN 6:14' });
  }
  G.TILE_OBJECTS['aN'] = wallLook;
  G.TILE_OBJECTS['aW'] = wallLook;

  /* ---------------- the ground itself: what pressing {A} on it does, job by job ---------------- */
  const baseGround = G.TILE_OBJECTS[','];
  async function ground() {
    const f = F(), t = facing();
    if (G.mapId !== 'ground' || !f.ark || f.ark >= 7) return baseGround();
    if (f.ark === 1 && inside(t.x, t.y)) return layBottom(t.x);
    if (f.ark === 5) {
      const i = CORNERS.findIndex(q => q[0] === t.x && q[1] === t.y);
      if (i >= 0) return post(i);
      await say('The corner posts first. One at each corner of the bottom.');
      return;
    }
    if (f.ark === 6) {
      if (t.y === Y1 + 1 && t.x > X0 && t.x < X1) return door(t.x);
      await say('The door goes in the long south side, not at a corner.');
      return;
    }
    if (inside(t.x, t.y)) {
      await say('Bare ground yet. The planks are coming.');
      return;
    }
    return baseGround();
  }
  G.TILE_OBJECTS[','] = ground;
  G.TILE_OBJECTS['i'] = ground;

  /* ---------------- every step ---------------- */
  const baseStep = G.ch2Step;
  G.ch2Step = function () {
    const r = baseStep();
    if (!G.S) return r;
    sonsLay();
    const f = F(), P = G.player;
    if (f.ark === 3 && G.mapId === 'ground' && P.tx === X1 && P.ty >= Y0 && P.ty <= Y1) { G.runScript(() => G.scenes.cord()); return true; }
    return r;
  };
  /* the cord while he walks the bottom: Japheth holds the west end */
  G.overlays.push(function () {
    const f = G.S && F(), P = G.player;
    if (!f || f.ark !== 3 || G.state.scene !== 'world' || G.mapId !== 'ground' || G.dlg) return;
    if (P.ty < Y0 || P.ty > Y1 || P.tx < X0) return;
    const y = P.ty * 16 - G.cam.y + 10, x0 = Math.max(0, (X0 - 1) * 16 - G.cam.x + 12);
    const px = Math.round(P.tx * 16 + (P.moving ? P.mx * P.prog : 0) - G.cam.x + 8);
    for (let x = x0; x <= px; x += 2) if (x >= 0 && x < 160) G.rect(x, y, 1, 1, C.CR);
    const s = 'CORD ' + (P.tx - X0 + 1) * 10 + ' OF 300';
    G.rect(2, 129, s.length * 6 + 7, 13, C.IN); G.rect(3, 130, s.length * 6 + 5, 11, C.CR);
    G.text(s, 6, 132, C.IN);
  });

  /* ---------------- people ---------------- */
  async function shemArk() {
    const f = F();
    if (!f.ark) {
      await say('Split, dressed and stacked, Father. Planks enough to start.', { name: NAME.S });
      await say('Where does an ark begin?', { name: NAME.S });
      await say('At the bottom. Plank to plank, edge to edge.', { name: NAME.N });
      f.ark = 1;
      arkPeople();
      await say('The west end first, by the stake Japheth drove.');
      await say('Stand by the bare ground there and press {A}.');
      G.autosave();
    } else if (f.ark === 1) {
      await say('Start at the west end. Each section joins the last.', { name: NAME.S });
    } else if (f.ark === 2) {
      await say('We lay. You keep the cord. It suits us all.', { name: NAME.S });
    } else if (f.ark === 3) {
      await say('All six laid. Walk it with the cord before we go on.', { name: NAME.S });
    } else if (f.ark === 4) {
      await say('That last plank was Ham\'s.', { name: NAME.S });
    } else if (f.ark === 5) {
      await say('The posts are cut. One for each corner.', { name: NAME.S });
    } else if (f.ark === 6) {
      await say('Say where the door goes, and we plank around it.', { name: NAME.S });
    } else {
      await say('The lower deck. I can stand up straight in it.', { name: NAME.S });
    }
  }
  async function hamArk() {
    const f = F();
    if (f.ark === 1) {
      await say('The oxen dragged every plank down here.', { name: NAME.H });
    } else if (f.ark === 2) {
      await say('Keep up, Shem! I am a plank ahead.', { name: NAME.H });
    } else if (f.ark === 3) {
      await say('Three hundred cubits of floor. Go and walk it.', { name: NAME.H });
    } else if (f.ark === 4) {
      await say('That last plank was Shem\'s.', { name: NAME.H });
    } else if (f.ark === 5) {
      await say('Four posts. They only want driving.', { name: NAME.H });
    } else if (f.ark === 6) {
      await say('A door wide enough for an ox, I hope.', { name: NAME.H });
    } else {
      await say('No bow. No sail. The best thing we ever built.', { name: NAME.H });
    }
  }
  async function japhethArk() {
    const f = F();
    if (f.ark <= 2) {
      await say('The cord is coiled, Father. Call when you want it.', { name: NAME.J });
    } else if (f.ark === 3) {
      await say('I hold this end. Walk east until it runs out.', { name: NAME.J });
    } else if (f.ark === 4) {
      await say('Three hundred and ten. I counted the knots twice.', { name: NAME.J });
    } else if (f.ark === 5) {
      await say('Four posts, where the four stakes stood.', { name: NAME.J });
    } else if (f.ark === 6) {
      await say('In its side. Did He say where along it?', { name: NAME.J });
      await say('No. So I will choose with care.', { name: NAME.N });
    } else {
      await say('It echoes when I shout. I have tested this a good deal.', { name: NAME.J });
    }
  }
  /* once the timber is stacked, the three sons talk about the ark; before that they say what they always did */
  const ARK_TALK = { shem: f => f.wooded && shemArk, ham: f => f.ark && hamArk, japheth: f => f.ark && japhethArk };
  G.NPC_DEFS.forEach(d => {
    const old = d.talk, now = ARK_TALK[d.id];
    if (!now) return;
    d.talk = async function () { const t = now(F()); return t ? t() : old(); };
  });

  /* ---------------- journal ---------------- */
  G.JOURNAL.push(
    { id: 'hull', title: 'How it was built',
      text: 'Genesis gives the ark\'s size, its three decks, its door and its roof. It does not say how the planks were joined. Early plank hulls were built shell first: the planks were set edge to edge and pegged, from the bottom up. This game builds the ark that way. It also lets you choose where along the side the door goes, because the text says only "in its side".\n(Genesis 6:14-16)' }
  );

  /* ---------------- goals ---------------- */
  const baseGoal = G.goalText;
  G.goalText = function (f) {
    if (!f.wooded) return baseGoal(f);
    if (!f.ark) return 'The timber is stacked. Shem is by the gopher grove, at the east end. Ask him about the bottom of the ark.';
    if (f.ark === 1) return 'Lay the bottom of the ark, from the west end. Stand by the bare ground inside the stakes and press A. Bottom: ' + f.bottom + ' of 6.';
    if (f.ark === 2) return 'Your sons are laying the bottom. It grows as you walk, here or at home. Bottom: ' + f.bottom + ' of 6.';
    if (f.ark === 3) return 'The bottom is laid. Walk it from the west end to the east end with the cord. It must be 300 cubits.';
    if (f.ark === 4) return 'One plank too long. Trim it at the east end of the bottom.';
    if (f.ark === 5) return 'Drive a corner post at each of the four corners of the bottom.';
    if (f.ark === 6) return 'Choose the place for the door. Face the south edge of the bottom, the long side by the river, and press A.';
    return 'The lower deck stands: the bottom, and the sides with a gap for the door. Next come the decks above. (More of Chapter 2 is on the way.)';
  };
})();
