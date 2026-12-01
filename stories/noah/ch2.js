/* ch2.js - STORY (Noah's Ark), Chapter 2 "The Plan" (Genesis 6:14-16, 6:22). Loads after data.js.
   Slice 1: Noah tells the family, the building ground opens east of the field, and the ark is measured out.
   Slice 2: the wood. A dull axe and a whetstone, felling gopher trees, and a pair of oxen to drag the timber.

   The idea of the whole chapter: build the ark exactly as told. So a job only counts when it matches the plan.
   Here that means the measuring cord: 300 cubits long, 50 wide (6:15). One step is 10 cubits.

   All wording is ours. People who pass on the road are tradition and adaptation, not Genesis (RESEARCH.md, 10b),
   so their scoffing carries no verse. Genesis does not say how the wood was cut or moved: the whetstone, the oxen
   and the drag sled are fill-ins from what is known of the ancient world (RESEARCH.md, 10d), and carry no verse either.
   Research for this chapter: RESEARCH.md, section 10. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  const NAME = { W: 'WIFE', S: 'SHEM', H: 'HAM', J: 'JAPHETH', SW: 'SHEM\'S WIFE', HW: 'HAM\'S WIFE', JW: 'JAPHETH\'S WIFE', N: 'NOAH', T: 'TRADER', R: 'TRAVELLER' };

  /* ---------------- looks ---------------- */
  G.STYLES.trader = { id: 'trader', robe: true, cloth: C.WN, trim: C.BT, hair: C.IN, beard: true };
  G.STYLES.ox = G.animalStyle('ox');
  G.STYLES.reveler = { id: 'reveler', skirt: true, cloth: C.BT, trim: C.RO, hair: C.WN, scarf: C.RO };

  /* ---------------- the building ground ---------------- */
  /* One tile is 10 cubits. The four stakes mark an ark 300 cubits by 50: 30 tiles by 5. */
  const STAKES = [{ x: 5, y: 4 }, { x: 35, y: 4 }, { x: 35, y: 9 }, { x: 5, y: 9 }];
  const HOLD = [{ x: 4, y: 4, dir: 'right' }, { x: 36, y: 4, dir: 'left' }, { x: 36, y: 9, dir: 'left' }, { x: 4, y: 9, dir: 'right' }];   // where Japheth holds the cord end
  const NEED = [0, 300, 50, 300];                       // cubits from the stake before
  const EXIT = { x: 25, y: 8 };                         // the gap in the east rocks of Noah's land
  /* the wood yard at the east end, by the grove */
  const WHET = { x: 36, y: 7 }, STACK = [{ x: 36, y: 10 }, { x: 37, y: 10 }], HITCH = [{ x: 38, y: 9 }, { x: 39, y: 9 }];
  const TROUGH = { x: 38, y: 10 }, RIVER_TROUGH = { x: 11, y: 11 };     // where the oxen feed: the new trough by the grove, the old one by the river
  const AWAY = [{ x: 9, y: 10 }, { x: 10, y: 10 }];      // where the oxen stand once they have wandered back: on open ground beside their old trough
  const FEEDER = { x: 37, y: 11 };                      // where Ham stands with the grain, by the new trough
  const TIMBER = 6;                                     // trunks for this part of the work
  G.CH2 = { STAKES, NEED, TIMBER };                     // homestead.js adds the helpers it shares further down

  function buildGround() {
    const W = 42, H = 14, m = Array.from({ length: H }, () => Array(W).fill('g'));
    const fill = (x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = ch; };
    fill(0, 0, W, 1, '#'); fill(0, H - 1, W, 1, '#'); fill(0, 0, 1, H, '#'); fill(W - 1, 0, 1, H, '#');
    fill(1, 1, W - 2, 1, 'p');                                             // the road along the north edge
    fill(2, 3, 36, 8, ',');                                                // levelled ground
    fill(1, 6, 1, 1, 'p'); m[6][0] = 'p';                                  // the way home
    fill(1, 12, W - 2, 1, 'w');                                            // the river
    fill(38, 3, 3, 5, 'Y'); m[5][38] = 'g'; m[7][39] = 'g';                // the gopher grove (for the next job)
    m[10][39] = 'k'; m[10][40] = 'k'; m[11][40] = 'k';                     // the pitch seep by the river
    m[RIVER_TROUGH.y][RIVER_TROUGH.x] = 'R';                               // the oxen's trough by the river
    m[WHET.y][WHET.x] = 'q';                                               // the whetstone, by the grove
    m[STAKES[0].y][STAKES[0].x] = 'i';                                     // Japheth has driven the first stake
    return { id: 'ground', w: W, h: H, t: m, name: 'THE BUILDING GROUND', music: 'home' };
  }
  const baseMaps = G.buildMaps;
  G.buildMaps = function () { return Object.assign(baseMaps(), { ground: buildGround() }); };
  ['Y', 'y', 'k', 'q', 'l', 'm', 'M', 'r', 'R'].forEach(ch => G.SOLID.add(ch));
  const open = f => f.ch2 >= 1;
  G.WARPS.home.push({ x: EXIT.x, y: EXIT.y, to: 'ground', tx: 1, ty: 6, dir: 'right', sfx: 'move', requires: open });
  G.WARPS.ground = [{ x: 0, y: 6, to: 'home', tx: EXIT.x - 1, ty: EXIT.y, dir: 'left', sfx: 'move' }];

  /* put the world the way the save says: the way east, where Japheth stands, and the stakes driven so far */
  G.ch2Apply = function () {
    const f = F(), home = G.maps.home.t, g = G.maps.ground.t, j = G.npc('japheth');
    if (f.ch2 >= 1) {
      for (let x = 19; x <= EXIT.x; x++) home[EXIT.y][x] = 'p';
      j.map = 'ground';
      const h = HOLD[Math.min(f.stakes, 4) - 1] || HOLD[0];
      j.tx = h.x; j.ty = h.y; j.dir = h.dir;
    }
    STAKES.forEach((s, i) => { g[s.y][s.x] = i < Math.max(1, f.stakes) ? 'i' : ','; });
    /* the wood: who is at the grove, the trees felled so far, the stack, the oxen */
    const shem = G.npc('shem'), ham = G.npc('ham'), o1 = G.npc('ox1'), o2 = G.npc('ox2');
    if (f.measured) {
      shem.map = 'ground'; shem.tx = 36; shem.ty = 6; shem.dir = 'down';
      ham.map = 'ground'; ham.tx = 8; ham.ty = 11; ham.dir = 'right';
    }
    Object.keys(G.S.trees).forEach(k => { const [x, y] = k.split(',').map(Number); g[y][x] = G.S.trees[k]; });
    stackTiles();
    if (f.trough >= 2) g[TROUGH.y][TROUGH.x] = f.trough === 2 ? 'r' : 'R';
    if (f.ox === 2) { [o1, o2].forEach((o, i) => { o.tx = HITCH[i].x; o.ty = HITCH[i].y; o.dir = 'left'; }); }
    ham.hidden = f.ox === 4;                                                 // gone home for grain while Noah drives the oxen east
    if (f.ox === 2 && (f.trough === 1 || f.trough === 2)) { ham.tx = FEEDER.x; ham.ty = FEEDER.y; ham.dir = 'up'; ham.holding = 'basket'; } else ham.holding = null;
    if (f.ox === 3 || f.ox === 4) { [o1, o2].forEach((o, i) => { o.tx = AWAY[i].x; o.ty = AWAY[i].y; o.dir = 'left'; o.moving = false; o.prog = 0; }); }   // wandered back to their feed
  };
  /* the stack grows as trunks come in */
  function stackTiles() {
    const g = G.maps.ground.t, n = F().timber;
    g[STACK[0].y][STACK[0].x] = n >= 3 ? 'M' : n >= 1 ? 'm' : ',';
    g[STACK[1].y][STACK[1].x] = n >= 6 ? 'M' : n >= 4 ? 'm' : ',';
  }

  /* ---------------- the measuring cord ---------------- */
  /* how far Noah is from the last stake, and whether the cord runs straight (along a row or a column) */
  function cord() {
    const f = F(), P = G.player, s = STAKES[f.stakes - 1];
    const dx = Math.abs(P.tx - s.x), dy = Math.abs(P.ty - s.y);
    return { from: s, straight: !dx || !dy, cubits: (dx + dy) * 10, need: NEED[f.stakes] };
  }
  const measuring = () => G.S && G.mapId === 'ground' && F().cord && F().stakes < 4;

  /* after each step with the cord: a knot runs through Noah's hand every 50 cubits */
  let last = null;                                                         // where Noah stood before this step
  G.ch2Step = function () {
    const P = G.player, was = last;
    last = { map: G.mapId, x: P.tx, y: P.ty };
    if (G.mapId !== 'ground' || !G.S) return false;
    if (measuring()) {
      const c = cord();
      if (c.straight && c.cubits && c.cubits % 50 === 0) G.audio.sfx(c.cubits === c.need ? 'select' : 'move');
    }
    return oxenFollow(was) || oxenDrive();
  };

  async function driveStake() {
    const f = F(), P = G.player;
    if (f.stakes >= 4) {
      await say('Levelled ground, staked at four corners.');
      return;
    }
    if (!f.cord) {
      await say('Japheth has the cord. I should start with him.');
      return;
    }
    const c = cord(), t = STAKES[f.stakes];
    if (!c.cubits) {
      await say('The last stake. The cord starts here.');
      return;
    }
    if (!c.straight) {
      await say('The cord runs crooked from here.');
      await say('Square to the last stake, or it is not the plan.');
      return;
    }
    if (c.cubits < c.need) {
      G.toast(c.cubits + ' OF ' + c.need);
      await say('Too short. The cord is not paid out yet.');
      return;
    }
    if (c.cubits > c.need || P.tx !== t.x || P.ty !== t.y) {
      G.toast(c.cubits + ' OF ' + c.need);
      await say('Too far. Not a cubit more than I was told.', { ref: 'GEN 6:22' });
      return;
    }
    /* exact: the stake goes in where Noah stands */
    G.map.t[t.y][t.x] = 'i';
    f.stakes++;
    G.audio.sfx('bump'); await G.wait(8); G.audio.sfx('bump'); await G.wait(8); G.audio.sfx('bump');
    const j = G.npc('japheth'), h = HOLD[f.stakes - 1];
    if (f.stakes === 2) {
      await say('Three hundred cubits. I drove the stake.', { ref: 'GEN 6:15' });
      j.tx = h.x; j.ty = h.y; j.dir = h.dir;
      await say('Japheth came running with the cord end.');
      await say('I can hardly see where we started!', { name: NAME.J });
      await say('Now the width. Fifty cubits, square to this.', { name: NAME.N, ref: 'GEN 6:15' });
    } else if (f.stakes === 3) {
      await say('Fifty cubits. The second corner.', { ref: 'GEN 6:15' });
      j.tx = h.x; j.ty = h.y; j.dir = h.dir;
      await say('Six times as long as it is wide.', { name: NAME.J });
      await say('Now back the whole length. Three hundred again.', { name: NAME.N });
    } else {
      j.tx = h.x; j.ty = h.y; j.dir = h.dir;
      await G.scenes.measured();
    }
    G.autosave();
  }
  G.TILE_OBJECTS = G.TILE_OBJECTS || {};
  G.TILE_OBJECTS[','] = driveStake;
  G.TILE_OBJECTS['i'] = driveStake;
  G.TILE_OBJECTS['Y'] = () => chopTree();
  G.TILE_OBJECTS['k'] = () => say('Pitch, seeping black out of the bank.', { ref: 'GEN 6:14' });

  /* the cord on screen: a line from the last stake to Noah, and the count in the corner */
  G.overlays = G.overlays || [];
  G.overlays.push(function () {
    if (G.state.scene !== 'world' || !G.S || G.mapId !== 'ground') return;
    const f = F(), at = (x, y) => ({ x: x * 16 - G.cam.x + 8, y: y * 16 - G.cam.y + 10 });
    const line = (a, b, col) => {
      const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) >> 1;
      for (let i = 0; i <= n; i++) { const x = Math.round(a.x + (b.x - a.x) * i / (n || 1)), y = Math.round(a.y + (b.y - a.y) * i / (n || 1)); if (x >= 0 && x < 160 && y >= 0 && y < 144) G.rect(x, y, 1, 1, col); }
    };
    if (!(f.ark >= 5)) {                                                     // the cord comes up once the corner posts stand (ark.js)
      for (let i = 1; i < Math.min(f.stakes, 4); i++) line(at(STAKES[i - 1].x, STAKES[i - 1].y), at(STAKES[i].x, STAKES[i].y), C.CR);
      if (f.stakes >= 4) line(at(STAKES[3].x, STAKES[3].y), at(STAKES[0].x, STAKES[0].y), C.CR);
    }
    if (!measuring()) return;
    const c = cord(), P = G.player;
    const px = P.tx * 16 + (P.moving ? P.mx * P.prog : 0) - G.cam.x + 8, py = P.ty * 16 + (P.moving ? P.my * P.prog : 0) - G.cam.y + 10;
    const hit = c.straight && c.cubits === c.need;
    line(at(c.from.x, c.from.y), { x: Math.round(px), y: Math.round(py) }, hit ? C.BT : C.CR);
    if (G.dlg) return;
    const s = 'CORD ' + c.cubits + ' OF ' + c.need;
    for (let k = 5; c.straight && k * 10 <= c.cubits; k += 5) {                  // a knot every 50 cubits
      const q = at(c.from.x + Math.sign(P.tx - c.from.x) * k, c.from.y + Math.sign(P.ty - c.from.y) * k);
      if (k * 10 < c.cubits || !P.moving) G.rect(q.x - 1, q.y - 1, 3, 3, C.IN), G.rect(q.x, q.y, 1, 1, C.BT);
    }
    G.rect(2, 129, s.length * 6 + 7, 13, C.IN); G.rect(3, 130, s.length * 6 + 5, 11, hit ? C.BT : C.CR);
    G.text(s, 6, 132, C.IN);
  });

  /* ---------------- the wood: axe, whetstone, trees, oxen ---------------- */
  /* A sharp axe fells a tree in two blows, a dull one in four. The edge lasts EDGE blows: five trees (Tom).
     Nothing stops Noah working with a dull axe: sharpening is quicker, never a wall. */
  const EDGE = 10;                                                         // sharp blows per whetting
  const chops = {};                                                        // blows landed on each standing tree
  let prompt = null;                                                       // words shown while a small job waits for {A}
  const facing = () => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; return { x: P.tx + d[0], y: P.ty + d[1] }; };
  async function pressA() { G.input.clear(); while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a') return true; if (b === 'b') return false; } }

  async function whetstone() {
    const f = F();
    if (!f.axe) {
      await say('A flat whetstone, worn hollow in the middle.');
      return;
    }
    if (f.edge >= EDGE) {
      await say('The edge is keen already.');
      return;
    }
    for (let i = 1; i <= 3; i++) {
      prompt = 'STROKE ' + i + ' OF 3: {A}';
      if (!await pressA()) { prompt = null; return; }
      G.audio.sfx('rustle'); prompt = 'SHHK!'; await G.wait(10);
    }
    prompt = null;
    f.edge = EDGE;
    G.audio.sfx('heal');
    if (!f.honed) {
      f.honed = true;
      await say('Three slow strokes, and the edge came back bright.');
      await say('A sharp axe does the work in half the blows.');
    } else {
      G.toast('AXE SHARP');
    }
  }

  async function chopTree() {
    const f = F(), t = facing(), k = t.x + ',' + t.y;
    if (!f.axe) {
      await say('Gopher trees. Tall and straight.', { ref: 'GEN 6:14' });
      return;
    }
    if (f.timber >= TIMBER) {
      await say('Enough felled for now. The rest can stand.');
      return;
    }
    const sharp = f.edge > 0;
    chops[k] = (chops[k] || 0) + (sharp ? 2 : 1);
    G.audio.sfx('bump');
    if (sharp && --f.edge === 0) G.toast('THE AXE IS DULL');
    if (chops[k] < 4) {
      G.map.t[t.y][t.x] = 'y'; await G.wait(5); G.map.t[t.y][t.x] = 'Y';      // the tree shudders
      if (!sharp && !f.dullSaid) {
        f.dullSaid = true;
        await say('The axe bounced. Dull as a river stone.');
        await say('The whetstone is right by Shem.');
      }
      return;
    }
    /* down it comes */
    delete chops[k];
    G.map.t[t.y][t.x] = 'y'; await G.wait(8);
    G.audio.sfx('slap');
    G.map.t[t.y][t.x] = 'l'; G.S.trees[k] = 'l';
    f.felled++;
    if (f.felled === 1) {
      await say('It came down slow, then all at once.');
      await say('One trunk, as long as six men.');
    } else if (f.felled === 2) {
      await say('A dove burst out of the branches and was gone.', { ref: 'GEN 8:8' });
    } else if (f.felled === 4) {
      await say('Straight grain. This will plank well.', { name: NAME.S });
    }
    if (f.ox === 2 && !f.trough && f.timber >= 1) await G.scenes.wander();
    else if (hauling()) await dragLog(t.x, t.y);
    G.autosave();
  }

  /* a felled trunk: the oxen drag it to the stack. Without them it does not move. */
  async function dragLog(x, y) {
    const f = F();
    G.audio.sfx('move');
    G.map.t[y][x] = 'u'; G.S.trees[x + ',' + y] = 'u';
    f.timber++;
    stackTiles();
    G.toast('TIMBER ' + f.timber + ' OF ' + TIMBER);
    if (f.timber === 1) {
      await say('The oxen leaned, and the trunk slid to the stack.');
    }
    if (f.timber >= TIMBER) await G.scenes.timber();
  }
  /* the oxen haul once they are yoked, but not while Shem is holding them for the trough to be made */
  const hauling = () => { const f = F(); return f.ox === 2 && (!f.trough || f.trough >= 3); };
  async function logLook() {
    const f = F(), t = facing();
    if (hauling()) {
      await dragLog(t.x, t.y);
      G.autosave();
      return;
    }
    if (!f.needOx) {
      await say('I got my arms around one end and heaved.');
      await say('It did not so much as rock.');
      f.needOx = true;
      await say('This would go easier with a pair of oxen.');
      await say('Ham has ours down by the river.', { name: NAME.S });
      G.autosave();
      return;
    }
    if (f.trough === 1 && f.ox === 2) {
      /* Noah makes the trough himself: three cuts to hollow the trunk */
      for (let i = 1; i <= 3; i++) {
        prompt = 'HOLLOW ' + i + ' OF 3: {A}';
        if (!await pressA()) { prompt = null; return; }
        G.audio.sfx('bump'); prompt = 'CHOK!'; await G.wait(10);
      }
      prompt = null;
      await say('With the heart cut out, it was light enough to roll.');
      await G.fadeOut();
      G.map.t[t.y][t.x] = 'u'; G.S.trees[t.x + ',' + t.y] = 'u';
      G.map.t[TROUGH.y][TROUGH.x] = 'r';
      f.trough = 2;
      await G.fadeIn();
      await say('Shem and I set it on the grass, below the grove.');
      await say('A trough wants filling.', { name: NAME.S });
      G.autosave();
      return;
    }
    if (f.trough === 2) {
      await say('The trough first. Shem can not hold them all day.');
      return;
    }
    await say('It is not going anywhere without the oxen.');
  }
  /* the troughs: an ox stays near the one that has feed in it */
  async function troughLook() {
    const f = F(), t = facing();
    if (t.x === TROUGH.x && f.trough === 2) {
      G.audio.sfx('rustle');
      G.map.t[TROUGH.y][TROUGH.x] = 'R';
      f.trough = 3;
      G.npc('ham').holding = null;
      await say('Ham tipped the basket. Barley and chopped straw, to the brim.');
      await say('Shem let go of the yoke. They did not move a step.');
      await say('Now they have a place up here.');
      G.autosave();
      return;
    }
    if (t.x === TROUGH.x) {
      await say('The new trough. They never stray far from it.');
    } else {
      await say('The oxen\'s trough. Wherever they wander, they end up here.');
    }
  }
  G.TILE_OBJECTS['r'] = troughLook;
  G.TILE_OBJECTS['R'] = troughLook;
  G.TILE_OBJECTS['l'] = logLook;
  G.TILE_OBJECTS['u'] = () => say('A stump. The rings are too many to count.');
  G.TILE_OBJECTS['q'] = whetstone;
  G.TILE_OBJECTS['m'] = () => say('Gopher trunks, stacked to season.');
  G.TILE_OBJECTS['M'] = () => say('The stack is taller than I am.');

  /* the oxen walk behind Noah: the nearer one steps to where he just stood, the other to where the first one stood */
  const OXEN = ['ox1', 'ox2'];
  const dist = (a, x, y) => Math.abs(a.tx - x) + Math.abs(a.ty - y);
  const settle = e => { if (e.moving) { e.tx += e.mx; e.ty += e.my; e.moving = false; e.prog = 0; } };      // finish the step it was on
  /* one step toward a tile, the long way first, round anything in the way */
  function stepToward(e, x, y) {
    const dx = Math.sign(x - e.tx), dy = Math.sign(y - e.ty), P = G.player;
    const tries = Math.abs(x - e.tx) >= Math.abs(y - e.ty) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
    for (const [mx, my] of tries) {
      if (!mx && !my) continue;
      const nx = e.tx + mx, ny = e.ty + my, t = G.map.t[ny] && G.map.t[ny][nx];
      if (t == null || G.SOLID.has(t) || (P.tx === nx && P.ty === ny)) continue;
      if (G.npcs.some(n => n !== e && n.map === G.mapId && !n.hidden && n.tx === nx && n.ty === ny)) continue;
      e.dir = mx > 0 ? 'right' : mx < 0 ? 'left' : my > 0 ? 'down' : 'up';
      e.mx = mx; e.my = my; e.prog = 0; e.moving = true; e.speed = G.player.speed || 2;
      return true;
    }
    return false;
  }
  function oxenFollow(was) {
    const f = F(), P = G.player;
    if (f.ox !== 1 || !was || was.map !== 'ground') return false;
    const o = OXEN.map(id => G.npc(id));
    o.forEach(settle);
    const lead = dist(o[0], was.x, was.y) <= dist(o[1], was.x, was.y) ? 0 : 1, d = dist(o[lead], was.x, was.y);
    if (d > 6) return false;                                                // left behind: they wait until Noah comes back for them
    const from = { x: o[lead].tx, y: o[lead].ty }, other = o[1 - lead];
    if (d > 0) stepToward(o[lead], was.x, was.y);
    if (dist(other, from.x, from.y) > 0) stepToward(other, from.x, from.y);
    if (P.tx >= 34 && d <= 3) { G.runScript(() => G.scenes.hitch()); return true; }
    return false;
  }
  /* Driving (the second trip only): walk at the oxen and the pair trots away from you, a few tiles at a go. It is the ewe's
     rule from Chapter 1, and a first taste of the herding to come. They will not run back west past where they started. */
  const RUN = 5, WEST = 6;
  function oxenDrive() {
    const f = F(), P = G.player;
    if (f.ox !== 4 || G.mapId !== 'ground') return false;
    const o = OXEN.map(id => G.npc(id));
    o.forEach(settle);
    const near = o.find(e => dist(e, P.tx, P.ty) === 1);
    if (!near) return false;
    const dx = near.tx - P.tx, dy = near.ty - P.ty;
    G.runScript(async () => {
      G.audio.sfx('move');
      for (let k = 0; k < RUN; k++) {
        const order = o.slice().sort((a, b) => (b.tx * dx + b.ty * dy) - (a.tx * dx + a.ty * dy));     // the one in front goes first
        let moved = false;
        for (const e of order) {
          const nx = e.tx + dx, ny = e.ty + dy;
          if ((dx < 0 && nx < WEST) || ny < 2 || ny > 11) continue;
          if (stepToward(e, nx, ny)) moved = true;
        }
        if (!moved) break;
        while (o.some(e => e.moving)) await G.frame();
        o.forEach(settle);
        if (o.some(e => e.tx >= 33)) { await G.scenes.hitch(); return; }
      }
    });
    return true;
  }
  async function oxTalk() {
    const f = F();
    if (f.ox === 4) {
      await say('He will not be led. I must get behind and drive.');
      return;
    }
    if (f.ox === 2) {
      await say('Yoked and patient. They work harder than I do.');
      return;
    }
    if (f.ox === 0) {
      await say('One of our oxen. He looked at me and kept chewing.');
      return;
    }
    await say('Slow and steady, right behind me.');
  }
  async function hamGround() {
    const f = F();
    if (f.ox === 2 && (f.trough === 1 || f.trough === 2)) {
      await say('Barley, from our own field. Make the trough and I pour.', { name: NAME.H });
    } else if (f.ox === 2) {
      await say('They pull well for you. Mind their water.', { name: NAME.H });
    } else if (f.ox === 1) {
      await say('Walk on. They follow.', { name: NAME.H });
    } else if (!f.needOx) {
      await say('The oxen like it here by the water.', { name: NAME.H });
      await say('I saw the stakes. Father, it is enormous.', { name: NAME.H });
    } else if (f.ox === 3) {
      await say('They walked in a while ago. They always do.', { name: NAME.H });
      await say('Here is the secret, Father.', { name: NAME.H });
      await say('An ox walks to where its feed is. Every time.', { name: NAME.H });
      await say('Give them a trough by the grove, and they stay.', { name: NAME.H });
      await say('A fallen trunk, hollowed out. That is all it takes.', { name: NAME.H });
      await say('They have just fed. They will not follow you now.', { name: NAME.H });
      await say('Get behind them and drive them. I will fetch grain.', { name: NAME.H });
      await G.fadeOut();
      f.trough = 1; f.ox = 4;
      G.npc('ham').hidden = true;
      await G.fadeIn();
      await say('Ham ran for the field at home. I had two oxen to shift.');
      await say('Walk at an ox, and it moves away from you.');
      G.autosave();
    } else {
      await say('Trunks to drag? Then take them both.', { name: NAME.H });
      await say('They know you. Just walk, and do not rush them.', { name: NAME.H });
      f.ox = 1;
      await say('The oxen fell in behind me.');
      G.autosave();
    }
  }
  async function shemGround() {
    const f = F();
    if (!f.axe) {
      await say('Every axe we own, Father. This one is yours.', { name: NAME.S });
      f.axe = true;
      G.audio.sfx('select'); G.toast('GOT: AXE');
      await say('The wood first. Gopher wood, as I was told.', { name: NAME.N, ref: 'GEN 6:14' });
      await say('It needs an edge. The whetstone is right here.', { name: NAME.S });
      G.autosave();
    } else if (f.timber >= TIMBER) {
      await say('We will keep felling. You have the plan to keep.', { name: NAME.S });
    } else if (f.ox === 3 || f.ox === 4) {
      await say('They went back to the river. Ham will have them.', { name: NAME.S });
    } else if (f.trough === 1) {
      await say('Hollow that trunk for a trough. I have the oxen.', { name: NAME.S });
    } else if (f.trough === 2) {
      await say('Fill the trough. It is on the grass below the grove.', { name: NAME.S });
    } else if (f.needOx && f.ox < 2) {
      await say('Ham has the oxen by the river, at the west end.', { name: NAME.S });
    } else {
      await say('Face a tree and swing. I will trim the branches.', { name: NAME.S });
    }
  }

  /* shared with homestead.js: the same small-job prompt, the same way of following */
  Object.assign(G.CH2, { pressA, facing, stepToward, settle, dist, prompt: s => { prompt = s; } });

  /* the small prompt for jobs that wait on {A} */
  G.overlays = G.overlays || [];
  G.overlays.push(function () {
    if (!prompt || G.state.scene !== 'world') return;
    const s = prompt.replace('{A}', 'PRESS A');
    G.rect(2, 129, s.length * 6 + 7, 13, C.IN); G.rect(3, 130, s.length * 6 + 5, 11, C.CR);
    G.text(s, 6, 132, C.IN);
  });

  /* ---------------- scenes ---------------- */
  async function hitchScene() {
    const f = F();
    await G.fadeOut();
    OXEN.forEach((id, i) => { const o = G.npc(id); o.moving = false; o.prog = 0; o.tx = HITCH[i].x; o.ty = HITCH[i].y; o.dir = 'left'; });
    f.ox = 2;
    G.story.applyFlags();
    G.loadMap('ground', 37, 8, 'down');
    await G.fadeIn();
    if (f.trough) {
      await say('Shem caught the yoke as they came, and held on.');
      await say('I have them, Father. You make the trough.', { name: NAME.S });
      await say('Ham came up behind, a basket of barley on his shoulder.');
    } else {
      await say('Shem had a drag sled waiting by the grove.');
      await say('He yoked them to it before they could think.');
      await say('Now fell them, Father. These two will do the carrying.', { name: NAME.S });
    }
    G.autosave();
  }
  G.scenes.hitch = hitchScene;
  /* The first time only (Tom): while Noah is busy with the axe the oxen slip away and walk back to the river. He has to go
     and fetch them, and only then does Ham tell him the secret: an animal stays where it has a place. So he builds them a
     trough by the grove, and they never stray again. The game teaches the rule by letting it happen once. */
  async function wanderScene() {
    const f = F(), o = OXEN.map(id => G.npc(id));
    await say('I turned to call the oxen. The sled stood empty.');
    for (let k = 0; k < 4; k++) { o.forEach(e => { e.dir = 'left'; e.tx--; }); G.audio.sfx('move'); await G.wait(12); }
    await say('There they went, down the whole length of the ground.');
    f.ox = 3;
    o.forEach((e, i) => { e.tx = AWAY[i].x; e.ty = AWAY[i].y; e.dir = 'left'; });
    await say('Back to Ham, Father. Straight as a cord.', { name: NAME.S });
  }
  G.scenes.wander = wanderScene;
  async function timberScene() {
    const f = F();
    await say('Six trunks, stacked and drying.');
    await say('That is the floor of one corner. Maybe.', { name: NAME.S });
    await say('Then we had better love this work.', { name: NAME.N });
    await G.fadeOut();
    await G.wait(30);
    await G.fadeIn();
    await say('My sons took the axes. I kept the plan.');
    await say('The stack grew all that season.');
    f.wooded = true;
    G.unlock('gaps');
    G.autosave();
    await say('Next, the bottom of the ark.', { ref: 'GEN 6:16' });
  }
  G.scenes.timber = timberScene;

  /* Noah tells the family. Genesis records no words of Noah's; this is the game giving him some (DESIGN.md). */
  async function tableScene() {
    const f = F(), P = G.player;
    await G.fadeOut();
    const seat = { wife: [5, 7, 'right'], shem: [8, 7, 'left'], ham: [8, 9, 'left'], japheth: [5, 9, 'right'], shemw: [9, 8, 'left'], hamw: [7, 10, 'up'], japhw: [6, 10, 'up'] };
    Object.keys(seat).forEach(id => { const n = G.npc(id); n.tx = seat[id][0]; n.ty = seat[id][1]; n.dir = seat[id][2]; });
    G.loadMap('home', 6, 8, 'right');
    await G.fadeIn();
    await say('That night I told them all of it.');
    await say('God is going to end the violence. With a flood.', { name: NAME.N, ref: 'GEN 6:17' });
    await say('We are to build an ark. A great chest of wood.', { name: NAME.N, ref: 'GEN 6:14' });
    await say('How great?', { name: NAME.J });
    await say('Three hundred cubits long. Fifty wide. Thirty high.', { name: NAME.N, ref: 'GEN 6:15' });
    await say('That is longer than our whole field!', { name: NAME.H });
    await say('Three decks. A roof. One door, in its side.', { name: NAME.N, ref: 'GEN 6:16' });
    await say('Rooms all through it, like nests. Pitch inside and out.', { name: NAME.N, ref: 'GEN 6:14' });
    await say('And who goes into it?', { name: NAME.W });
    await say('All of us. You. Our sons. Their wives.', { name: NAME.N, ref: 'GEN 6:18' });
    await say('A flood. Here? We are days from the sea.', { name: NAME.JW });
    await say('Did He give a reason for each part?', { name: NAME.S });
    await say('He gave the sizes. That is enough to start.', { name: NAME.N, ref: 'GEN 6:22' });
    await say('Then we start in the morning.', { name: NAME.W });
    await G.fadeOut();
    f.ch2 = 1;
    G.story.applyFlags();
    G.loadMap('home', 6, 8, 'right');
    await G.wait(30);
    await G.fadeIn();
    G.unlock('plan');
    await say('Morning. Japheth took the measuring cord east.');
    await say('The flat ground is past the field, through the rocks.');
    G.autosave();
  }
  G.scenes.table = tableScene;

  /* the fourth stake is in: check the last side, then stand back and look */
  async function measuredScene() {
    const f = F();
    await say('Three hundred. The last corner.', { ref: 'GEN 6:15' });
    await say('Then the cord back to the first stake.');
    await G.wait(20);
    G.audio.sfx('heal');
    await say('Fifty! On the mark!', { name: NAME.J });
    await say('It closed true. Four corners, and not a cubit off.', { ref: 'GEN 6:22' });
    await say('I had said the numbers. Now I had walked them.');
    await say('It was bigger than anything I had ever built.');
    await say('Father. Can we really do this?', { name: NAME.J });
    await say('One piece at a time. Exactly as told.', { name: NAME.N, ref: 'GEN 6:22' });
    f.measured = true;
    G.unlock('cubit');
    await say('Next, the wood.', { ref: 'GEN 6:14' });
  }
  G.scenes.measured = measuredScene;

  /* ---------------- people ---------------- */
  async function japhethGround() {
    const f = F();
    if (!f.cord) {
      await say('The first stake is in, Father. I hold this end.', { name: NAME.J });
      await say('Three hundred cubits east. Not one less.', { name: NAME.N, ref: 'GEN 6:15' });
      f.cord = true;
      await say('One step of mine is ten cubits.');
      await say('Walk the cord out, then press {A} to drive a stake.');
    } else if (f.stakes === 1) {
      await say('East, Father. Straight as the cord.', { name: NAME.J });
    } else if (f.stakes === 2) {
      await say('Fifty cubits for the width. Square to the long side.', { name: NAME.J });
    } else if (f.stakes === 3) {
      await say('Three hundred back. Then we see if it closes.', { name: NAME.J });
    } else {
      await say('I keep walking around it. It does not get smaller.', { name: NAME.J });
    }
  }
  async function wifeCh2() {
    const f = F();
    if (!f.measured) {
      await say('Go on. Japheth is waiting with the cord.', { name: NAME.W });
      await say('East, past the field.', { name: NAME.W });
    } else {
      await say('Staked out already? Then sit and eat first.', { name: NAME.W });
    }
  }
  async function shemCh2() {
    const f = F();
    if (!f.measured) {
      await say('I am sharpening every axe we own.', { name: NAME.S });
      await say('Good. The wood comes after the measure.', { name: NAME.N, ref: 'GEN 6:14' });
    } else {
      await shemGround();
    }
  }
  async function hamCh2() {
    const f = F();
    if (!f.measured) {
      await say('Fifty cubits wide. I paced it out in the pen.', { name: NAME.H });
      await say('The pen is not even close.', { name: NAME.H });
    } else {
      await hamGround();
    }
  }
  async function shemwCh2() {
    await say('An ark. I keep saying the word to myself.', { name: NAME.SW });
  }
  async function hamwCh2() {
    await say('Eight workers means bread for eight.', { name: NAME.HW, ref: 'GEN 7:13' });
  }
  async function japhwCh2() {
    await say('Rooms like nests. I like that part.', { name: NAME.JW, ref: 'GEN 6:14' });
  }
  /* the road: people going about their own business */
  async function traderTalk() {
    const f = F();
    if (!f.measured) {
      await say('What are you staking out? A town?', { name: NAME.T });
      await say('An ark.', { name: NAME.N });
      await say('A boat. Up here. On dry rock.', { name: NAME.T });
      await say('And I thought my brother was the fool.', { name: NAME.T });
    } else {
      await say('Three hundred cubits of nothing. Good luck, old man.', { name: NAME.T });
    }
  }
  async function revelerTalk() {
    await say('Can not stop! My cousin marries tomorrow.', { name: NAME.R, ref: 'MATT 24:38' });
    await say('A feast for the whole valley. You should come!', { name: NAME.R });
    await say('She did not look at the stakes once.');
  }

  /* in Chapter 2 the family have new things to say; before it they say what they always did */
  const CH2_TALK = { wife: wifeCh2, shem: shemCh2, ham: hamCh2, japheth: japhethGround, shemw: shemwCh2, hamw: hamwCh2, japhw: japhwCh2 };
  G.NPC_DEFS.forEach(d => {
    const old = d.talk, now = CH2_TALK[d.id];
    if (!now) return;
    d.talk = async function () {
      const f = F();
      if (f.ch2 >= 1) return now();
      await old();
      if (d.id === 'wife' && f.done) await G.scenes.table();
    };
  });
  G.NPC_DEFS.push(
    { id: 'ox1',     map: 'ground', x: 9,  y: 11, dir: 'left', style: 'ox', talk: oxTalk },
    { id: 'ox2',     map: 'ground', x: 10, y: 11, dir: 'left', style: 'ox', talk: oxTalk },
    { id: 'trader',  map: 'ground', x: 12, y: 1, dir: 'down', style: 'trader',  talk: traderTalk },
    { id: 'reveler', map: 'ground', x: 27, y: 1, dir: 'down', style: 'reveler', talk: revelerTalk }
  );

  /* ---------------- journal ---------------- */
  G.JOURNAL.push(
    { id: 'plan', title: 'The plan',
      text: 'God gave Noah the plan in detail. An ark of gopher wood. Rooms inside. Pitch inside and out. 300 cubits long, 50 wide, 30 high. A roof. A door in the side. Three decks.\n(Genesis 6:14-16)' },
    { id: 'cubit', title: 'Cubits',
      text: 'A cubit is a forearm: elbow to fingertip, about a foot and a half. So the ark was about 450 feet long, 75 wide and 45 high. It was a great chest, not a ship. It had no sail and nothing to steer it.\n(Genesis 6:15)' },
    { id: 'gaps', title: 'Filling the gaps',
      text: 'Genesis says what the ark was made of and how big it was. It does not say how Noah cut the wood or moved it. The whetstone, the oxen and the drag sled in this game come from what is known of the ancient world. The game adds them to tell the story, and never puts a verse on them.\n(Genesis 6:14)' }
  );

  /* ---------------- goals ---------------- */
  const baseGoal = G.goalText;
  G.goalText = function (f) {
    if (!f.done) return baseGoal(f);
    if (!f.ch2) return 'God has spoken. Find your wife by the tent.';
    if (!f.cord) return 'Chapter 2: The Plan. Go east past the field to the building ground. Japheth has the measuring cord.';
    if (f.stakes === 1) return 'Measure the length. Walk 300 cubits east from the first stake and drive a stake. One step is 10 cubits.';
    if (f.stakes === 2) return 'Measure the width. 50 cubits south, square to the long side.';
    if (f.stakes === 3) return 'Measure the far side. 300 cubits back west.';
    if (!f.axe) return 'The ark is measured out. Now the wood. Shem is by the gopher grove at the east end.';
    if (f.wooded) return 'The timber is stacked and seasoning. Next comes the bottom of the ark. (More of Chapter 2 is on the way.)';
    if (!f.felled) return 'Fell a gopher tree: face it and swing. A sharp axe works faster. The whetstone is by the grove.';
    if (!f.needOx) return 'A trunk is down. Try to move it.';
    if (f.ox === 3) return 'The oxen have walked back to the river. Go and fetch them from Ham, at the west end.';
    if (f.ox === 0) return 'The trunk is too heavy. Ham has the oxen by the river, at the west end.';
    if (f.ox === 1) return 'Lead the oxen east to the grove. They follow where you walk.';
    if (f.ox === 4) return 'Drive the oxen east to the grove. Walk at them from the west and they move away from you.';
    if (f.trough === 1) return 'An ox stays where its feed is. Hollow a fallen trunk into a trough, with the axe.';
    if (f.trough === 2) return 'Fill the new trough. It is on the grass below the grove.';
    return 'Fell gopher trees. The oxen drag each trunk to the stack. Timber: ' + f.timber + ' of ' + G.CH2.TIMBER + '.';
  };
})();
