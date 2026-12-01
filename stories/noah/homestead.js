/* homestead.js - STORY (Noah's Ark), Chapter 2: the homestead and Noah's wife. Loads after ch2.js.
   The plan is in CHAPTER_GOALS.md, "The homestead and Noah's wife".

   1. The pen for Noah's own goats, built onto the west wall of the stone sheep pen: a low wall with one gap.
      The goats hop straight over it. (A fold divided for sheep and goats, the goats' side higher: RESEARCH.md, 10f.)
   2. You play Noah's wife: she lays thorn brush along the wall, and it holds.
   3. Noah tells her what God said about food (Genesis 6:21). She takes it on.
   4. Her loop: grind, knead, bake, store. After two loads by hand her daughters-in-law keep it going,
      and the jars fill while you do other things.
   After that you swap between Noah and his wife by having one talk to the other.

   Genesis 6:21 is text. Who gathered the food, the pen, the thorns, the grinding stone and the oven are
   fill-ins from what is known of daily life in the ancient Near East (RESEARCH.md, 10f): they carry no verse.
   She is unnamed, as in Genesis. Lines for the old couple come from QUIPS.md. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  const NAME = { W: 'WIFE', N: 'NOAH', SW: 'SHEM\'S WIFE', HW: 'HAM\'S WIFE', JW: 'JAPHETH\'S WIFE' };
  const { pressA, facing, stepToward, settle, dist } = G.CH2;
  const prompt = s => G.CH2.prompt(s);
  const her = () => F().as === 'wife';
  /* true only the first time it is asked (kept in the save): for a line that is said once */
  const first = key => { const f = F(); if (f.said[key]) return false; f.said[key] = 1; return true; };

  /* ---------------- looks ---------------- */
  const GOATS = ['goat1', 'goat2', 'goat3'];
  G.STYLES.goat1 = G.animalStyle('goat', { coat: C.WN });
  G.STYLES.goat2 = G.animalStyle('goat', { coat: C.CR });
  G.STYLES.goat3 = G.animalStyle('goat', { coat: C.LV });

  /* ---------------- where things are, on Noah's land ---------------- */
  /* the goat pen: built onto the west wall of the sheep pen, which is its fourth side. The gap is on the north. */
  const GAP = { x: 16, y: 10 };
  const SIDES = [
    [[14, 10], [14, 11], [14, 12], [14, 13]],             // west
    [[15, 10]],                                           // north, beside the gap
    [[15, 13], [16, 13]]                                  // south
  ];
  const SHARED = [[17, 10], [17, 11], [17, 12], [17, 13]];  // the sheep pen's west wall: the goats' east side
  const ALL = [0, 1, 2];
  const INSIDE = [[15, 11], [16, 11], [15, 12]];          // where the three goats stand
  const TIED = [[4, 14], [5, 14], [6, 14]];               // tied by the sons' tent
  const HEAP = { x: 17, y: 9 }, THICKET = [[18, 14], [19, 14]];
  /* Her kitchen is her side of the tent, and just outside its door (RESEARCH.md, 10g): a tent is divided by a curtain, the
     women's side is kitchen and storeroom, and the fire for baking is outside. You walk into the tent through its door. */
  const DOOR = { x: 4, y: 6 };                            // Noah's tent door on the land; inside, you come in at IN and leave by OUT
  const IN = { x: 4, y: 6 }, OUT = { x: 4, y: 7 };
  const BASKET = { x: 6, y: 1 }, JARS = [[7, 1], [8, 1]], QUERN = { x: 8, y: 3 }, TROUGH = { x: 8, y: 5 }, CLOTH = { x: 3, y: 1 };   // inside
  const HEARTH = { x: 3, y: 7 }, OVEN = { x: 2, y: 7 };   // outside, by the door
  const SITE = { x: 8, y: 6 };                            // where the store tent goes up, east of Noah's tent: its door, once it stands
  const AT_WORK = { shemw: [8, 2, 'down', 'tent'], hamw: [8, 6, 'up', 'tent'], japhw: [1, 9, 'right', 'home'] };   // the daughters-in-law, once they take over. Japheth's wife stands in FRONT of the ovens: behind one, its top hides her legs and she seems to sit on it
  const OVEN2 = { x: 1, y: 8 }, CLAY = [[8, 14], [9, 14], [10, 14]];   // the second oven she builds; and the clay bank it comes from: a stretch of the stream's own bank
  const TABLE = { x: 6, y: 3 };                           // inside the tent, her side: the table Noah builds from the ark's short ends
  const FULL = 12, ROOM = 4, PACE = 80, FAST = 45;        // loads to store; how many fit in her side of the tent; steps per load once the family bakes, and with two ovens
  const cap = () => F().store >= 4 ? FULL : ROOM;         // more only fits once the store tent stands
  ['(', '!', 'c', 'v', 'V', 'G', 'z', 'x', 'b', 'j', 'n', 'J', 'E', 'Q', 'K', 'O', 'U', '=', '~', '?', '[', '>'].concat(G.noahWall.chars).forEach(ch => G.SOLID.add(ch));

  /* the inside of Noah's tent: his side on the left, hers on the right, a curtain of goat hair between */
  function buildTent() {
    const W = 10, H = 8, m = Array.from({ length: H }, () => Array(W).fill('_'));
    for (let x = 0; x < W; x++) { m[0][x] = 'T'; m[H - 1][x] = 'T'; }
    for (let y = 0; y < H; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; }
    m[OUT.y][OUT.x] = '^';                                                   // the way out
    for (let y = 1; y <= 3; y++) m[y][5] = '=';                              // the curtain; open at the door end
    m[1][1] = '~'; m[1][2] = '~';                                            // the bed
    m[CLOTH.y][CLOTH.x] = '?';                                               // the old tent cloth, folded away
    m[BASKET.y][BASKET.x] = 'b'; JARS.forEach(q => { m[q[1]][q[0]] = 'j'; });
    m[QUERN.y][QUERN.x] = 'Q'; m[TROUGH.y][TROUGH.x] = 'K';
    return { id: 'tent', w: W, h: H, t: m, name: 'NOAH\'S TENT', music: 'home' };
  }
  const landMaps = G.buildMaps;
  G.buildMaps = function () {
    const maps = landMaps(), t = maps.home.t;
    t[DOOR.y][DOOR.x] = '^';                                                 // an open door you walk through
    t[HEAP.y][HEAP.x] = 'z'; THICKET.forEach(q => { t[q[1]][q[0]] = 'x'; });
    CLAY.forEach(q => { t[q[1]][q[0]] = '('; });
    return Object.assign(maps, { tent: buildTent() });
  };
  G.WARPS.home.push({ x: DOOR.x, y: DOOR.y, to: 'tent', tx: IN.x, ty: IN.y, dir: 'up', sfx: 'move' });
  G.WARPS.tent = [{ x: OUT.x, y: OUT.y, to: 'home', tx: DOOR.x, ty: DOOR.y + 1, dir: 'down', sfx: 'move' }];
  /* the store tent: a marked site, then a tent with a door you store through */
  function storeTiles() {
    const f = F(), t = G.maps.home.t, up = f.store >= 4;
    for (let x = SITE.x - 1; x <= SITE.x + 1; x++) for (let y = SITE.y - 1; y <= SITE.y; y++) t[y][x] = up ? 'T' : '.';
    t[SITE.y][SITE.x] = up ? '>' : f.store >= 2 ? '[' : '.';
    G.maps.tent.t[CLOTH.y][CLOTH.x] = f.store >= 2 ? '_' : '?';
    G.maps.tent.t[TABLE.y][TABLE.x] = f.table >= 2 ? '!' : '_';
    const o2 = G.npc('oven2'), st = G.npc('tent3');                             // the second oven and the store tent stand as things, once built
    o2.hidden = !(f.oven2 >= 2); o2.style = G.STYLES.oven; G.npc('oven1').style = G.STYLES.oven;
    st.hidden = !up;
  }

  const sideOf = (x, y) => SIDES.findIndex(s => s.some(q => q[0] === x && q[1] === y));
  const built = i => !!(F().sides & (1 << i));
  const thorny = i => F().thorned >= (i < 2 ? 1 : 2);     // the first armful covers west and north, the second the south and the shared wall
  function penTiles() {
    const f = F(), t = G.maps.home.t;
    if (!f.pen) return;
    SIDES.forEach((s, i) => s.forEach(q => { t[q[1]][q[0]] = built(i) ? (thorny(i) ? 'V' : 'v') : 'c'; }));
    t[GAP.y][GAP.x] = f.pen >= 4 ? 'G' : '.';
    if (f.thorned >= 2) SHARED.forEach(q => { t[q[1]][q[0]] = 'V'; });
  }
  function jarTiles() {
    const n = F().stores, t = G.maps.tent.t;              // two jars a tile: four in her side of the tent
    JARS.forEach((q, i) => { const k = Math.max(0, Math.min(2, n - i * 2)); t[q[1]][q[0]] = k >= 2 ? 'J' : k >= 1 ? 'n' : 'j'; });
  }
  /* the walls are drawn thin and joined up (story_art.js, G.noahWall): give every wall tile on Noah's land the picture
     for the sides it joins. penTiles() and the map say what a tile is ('f' 'v' stone, 'c' begun, 'V' thorned); this only picks its shape. */
  const STYLE = { f: 'wall', v: 'wall', c: 'foot', V: 'thorn' };
  function dress() {
    const f = F(), t = G.maps.home.t, W = G.noahWall;
    const style = (x, y) => { const ch = t[y] && t[y][x], i = W.info(ch); return i ? i.style : STYLE[ch] || null; };
    const joins = (x, y) => !!style(x, y) || '12HG'.indexOf(t[y] && t[y][x]) >= 0 || (x === G.GATE.x && y === G.GATE.y) || (f.pen >= 1 && x === GAP.x && y === GAP.y);
    const todo = [];
    for (let y = 0; y < t.length; y++) for (let x = 0; x < t[y].length; x++) {
      const st = style(x, y);
      if (st) todo.push([x, y, W.ch((joins(x, y - 1) ? 1 : 0) | (joins(x + 1, y) ? 2 : 0) | (joins(x, y + 1) ? 4 : 0) | (joins(x - 1, y) ? 8 : 0), st)]);
    }
    todo.forEach(q => { t[q[1]][q[0]] = q[2]; });
  }
  const inGoatPen = (x, y) => sideOf(x, y) >= 0 || SHARED.some(q => q[0] === x && q[1] === y);
  const place = (id, x, y, dir, map) => { const e = G.npc(id); e.map = map || 'home'; e.tx = x; e.ty = y; e.dir = dir; e.moving = false; e.prog = 0; e.mx = 0; e.my = 0; };

  /* who you are playing: the hero wears one look, the one left standing wears the other */
  function applyAs() {
    const w = her();
    G.player.style = G.STYLES[w ? 'wife' : 'noah'];
    G.npc('wife').style = G.STYLES[w ? 'noah' : 'wife'];
    G.story.hero.name = w ? 'NOAH\'S WIFE' : 'NOAH';
  }

  /* put the homestead the way the save says */
  const baseApply = G.ch2Apply;
  G.ch2Apply = function () {
    baseApply();
    const f = F(), t = G.maps.home.t;
    GOATS.forEach((id, i) => { const g = G.npc(id), q = f.pen >= 4 ? INSIDE[i] : TIED[i]; g.hidden = !f.ch2; place(id, q[0], q[1], f.pen >= 4 ? 'down' : 'right'); });
    jarTiles(); storeTiles();
    penTiles(); dress();
    if (f.helpers && f.pen < 4) place('hamw', 18, 9, 'left');
    if (f.food === 2) Object.keys(AT_WORK).forEach(id => place(id, AT_WORK[id][0], AT_WORK[id][1], AT_WORK[id][2], AT_WORK[id][3]));
    if (f.sp) place('wife', f.sp[0], f.sp[1], f.sp[2], f.sp[3]);
    applyAs();
  };

  /* she does not go to the building ground: her work is here */
  const east = G.WARPS.home.find(w => w.to === 'ground'), mayGo = east.requires;
  east.requires = f => mayGo(f) && f.as !== 'wife';
  east.deny = () => her() ? 'The building ground is his. My work is here.' : 'Not yet.';

  /* ---------------- what is in the hands ---------------- */
  const hers = f => f.brand ? 'brand' : f.thorn ? 'brush' : (f.hand || null);
  G.homeHolding = function (noahs) {
    const f = F(), other = G.npc('wife');
    if (!f.ch2) return noahs;
    if (her()) { other.holding = null; return hers(f); }
    other.holding = hers(f);
    return f.pstone && G.mapId === 'home' ? 'stones' : noahs;
  };
  G.homeCarried = function (out) {
    const f = F(), h = hers(f);
    if (!her()) { if (f.pstone) out.push({ item: 'stones', name: 'FIELD STONES', text: 'An armful of stones for the goat pen.' }); return out; }
    return h ? [{ item: h, name: G.items[h].name, text: h === 'brush' ? 'Thorn brush for the top of the pen wall.' : 'In her hands, on its way to being bread.' }] : [];
  };

  /* ---------------- 1. the pen (you are Noah) ---------------- */
  async function heap() {
    const f = F();
    if (her()) {
      await say('His stone heap. He is very proud of the wall.');
      return;
    }
    if (f.pen !== 1 || f.helpers) {
      await say('Field stones. Every ploughing turns up more.');
      return;
    }
    if (f.pstone) {
      await say('My arms are full already.');
      return;
    }
    f.pstone = true; f.heap++;
    G.audio.sfx('bump'); G.toast('FIELD STONES');
    if (f.heap === 1) {
      await say('An armful of field stones. All I can carry.');
    } else if (f.heap === 2) {
      await say('A lizard shot out from under the next one.');
    }
  }
  /* A on any part of the pen with stones in hand: the side you face goes up, or the next one still open */
  async function layStones() {
    const f = F(), t = facing();
    if (!inGoatPen(t.x, t.y)) {
      await say('The sheep pen. Stone, and older than my sons.');
      return;
    }
    if (her()) return wallAsHer();
    if (f.pen >= 5) {
      await say('Stone below, thorns on top. It holds.');
      return;
    }
    if (f.pen !== 1) {
      await say('Waist high, one gap. A very good wall.');
      return;
    }
    if (!f.pstone && !f.helpers) {
      await say('The line of the wall. It wants stones from the heap.');
      return;
    }
    let i = sideOf(t.x, t.y);
    if (i < 0 || built(i)) i = ALL.find(k => !built(k));
    f.sides |= 1 << i; f.pstone = false;
    G.audio.sfx('bump'); await G.wait(8); G.audio.sfx('bump'); await G.wait(8); G.audio.sfx('bump');
    penTiles(); dress();
    const n = ALL.filter(built).length;
    if (n === 1) {
      await say('Big stones low, small ones wedged between.');
    } else if (n === 2) {
      await say('A second side. My back counted every stone.');
      await say('You stack, Father. We will carry.', { name: NAME.HW });
      f.helpers = true;
      place('hamw', 18, 9, 'left');
      await say('Ham\'s wife and Shem\'s wife took over the heap.');
    } else {
      f.pen = 2;
      await say('They handed, I stacked. It went twice as fast.');
      await say('Waist high, one gap, the sheep for neighbours.');
      await say('A very good wall.', { name: NAME.N });
      await say('The goats are tied by our tent. Good luck.', { name: NAME.HW });
    }
    G.autosave();
  }
  async function goatTalk() {
    const f = F();
    if (her() && f.pen >= 5) {
      await say('She eyed the thorns. The thorns won.');
      return;
    }
    if (her()) {
      await say('One of his goats. The brown one started it.');
      return;
    }
    if (f.pen < 2) {
      await say('One of the goats. She was chewing her rope.');
    } else if (f.pen === 2) {
      f.pen = 3;
      G.audio.sfx('select');
      await say('I untied all three. For once, they followed.');
      G.autosave();
    } else if (f.pen === 3) {
      await say('Right behind me. That should have warned me.');
    } else {
      await say('She looked at me as if the wall were my fault.');
    }
  }
  /* the goats walk behind Noah in a line, the way the oxen do */
  function goatsFollow(was) {
    const f = F(), P = G.player;
    if (f.pen !== 3 || her() || G.mapId !== 'home' || !was || was.map !== 'home') return false;
    const g = GOATS.map(id => G.npc(id));
    g.forEach(settle);
    const d = dist(g[0], was.x, was.y);
    if (d > 6) return false;                                                // left behind: they wait for him
    const old = g.map(e => ({ x: e.tx, y: e.ty }));
    if (d > 0) stepToward(g[0], was.x, was.y);
    if (dist(g[1], old[0].x, old[0].y) > 0) stepToward(g[1], old[0].x, old[0].y);
    if (dist(g[2], old[1].x, old[1].y) > 0) stepToward(g[2], old[1].x, old[1].y);
    const atGap = P.tx === GAP.x && (P.ty === GAP.y || P.ty === GAP.y - 1), inPen = P.tx >= 15 && P.tx <= 16 && P.ty >= 11 && P.ty <= 12;
    if (atGap || inPen) { G.runScript(hopScene); return true; }                // near enough: the fade brings the stragglers in
    return false;
  }
  /* a scripted trot along a path like "uull", at a run */
  async function trot(e, path) {
    const D = { u: ['up', 0, -1], d: ['down', 0, 1], l: ['left', -1, 0], r: ['right', 1, 0] };
    for (const ch of path) {
      e.dir = D[ch][0]; e.mx = D[ch][1]; e.my = D[ch][2]; e.prog = 0; e.speed = 3; e.moving = true; e.scripted = true;
      while (e.moving) await G.frame();
      e.scripted = false;
    }
  }
  const rep = (ch, n) => ch.repeat(n);

  /* 2. in they go, and over they come. Then the game hands you to her. */
  async function hopScene() {
    const f = F(), g = GOATS.map(id => G.npc(id));
    await G.fadeOut();
    g.forEach((e, i) => { settle(e); place(GOATS[i], INSIDE[i][0], INSIDE[i][1], 'down'); });
    f.pen = 4; penTiles(); dress();
    place('hamw', 4, 13, 'down');
    G.loadMap('home', 13, 12, 'right');
    await G.fadeIn();
    await say('In they went, meek as lambs.');
    await say('I wedged a hurdle of sticks into the gap.');
    await say('There. Stone on four sides. Let them try.', { name: NAME.N });
    await G.wait(30);
    g[0].dir = 'up';
    await say('The brown one looked at the wall. Then at me.');
    G.audio.sfx('slap');
    const runs = [trot(g[0], 'uu' + rep('l', 9))];
    await G.wait(24); G.audio.sfx('slap');
    runs.push(trot(g[1], 'uu' + rep('l', 9)));
    await G.wait(24); G.audio.sfx('slap');
    runs.push(trot(g[2], 'uuu' + rep('l', 8)));
    await say('Then she simply went over it. The others followed.');
    await say('They are heading for your tent, Father.', { name: NAME.SW });
    await say('Of course they are.', { name: NAME.N });
    await Promise.all(runs);
    await G.fadeOut();
    /* the cut: now you are her */
    f.as = 'wife';
    g.forEach((e, i) => place(GOATS[i], 6 + i, 2, 'up', 'tent'));
    G.npc('wife').hidden = true;
    applyAs();
    G.loadMap('tent', 6, 5, 'up');
    await G.wait(20);
    await G.fadeIn();
    G.toast('YOU ARE NOAH\'S WIFE');
    await say('I heard the jars rattle before I saw them.');
    await say('Three goats. In my tent. Nose deep in my grain.');
    G.audio.sfx('bump');
    await say('Out! Out of it! Shoo!', { name: NAME.W });
    const back = [trot(g[0], 'dd' + 'll' + 'ddd'), trot(g[1], 'dd' + 'lll' + 'ddd'), trot(g[2], 'dd' + 'llll' + 'ddd')];
    await say('Out the door, and back over his wall.');
    await Promise.all(back);
    g.forEach((e, i) => place(GOATS[i], INSIDE[i][0], INSIDE[i][1], 'down'));
    const noah = G.npc('wife');
    place('wife', IN.x, IN.y, 'up', 'tent'); noah.hidden = false;
    await trot(noah, 'u'); noah.dir = 'right';
    G.player.dir = 'left';
    await say('I measured it twice.', { name: NAME.N });
    await say('Did you measure the goat?', { name: NAME.W });
    await say('Stone will hold a sheep. A goat wants thorns on top.', { name: NAME.W });
    await say('Go and stand in your gap. I will fetch the brush.', { name: NAME.W });
    await trot(noah, 'dd');
    place('wife', GAP.x, GAP.y - 1, 'down');
    f.sp = [GAP.x, GAP.y - 1, 'down', 'home'];
    await say('The thorn thicket is behind the sheep pen, by the stream.');
    G.autosave();
  }

  /* ---------------- 3. thorns (you are her) ---------------- */
  async function thicket() {
    const f = F();
    if (!her()) {
      await say('Thorn brush. Nothing pushes through it twice.');
      return;
    }
    if (f.pen !== 4) {
      await say('The thicket. It grows back faster than I cut it.');
      return;
    }
    if (f.thorn) {
      await say('My arms are full of thorns already.');
      return;
    }
    for (let i = 1; i <= 2; i++) {
      prompt('CUT ' + i + ' OF 2: {A}');
      if (!await pressA()) { prompt(null); return; }
      G.audio.sfx('rustle'); prompt('SNIK!'); await G.wait(10);
    }
    prompt(null);
    f.thorn = true;
    G.toast('THORN BRUSH');
    if (first('cut')) await say('Thorn brush. It fought me for every branch.');
  }
  async function wallAsHer() {
    const f = F();
    if (f.pen !== 4) {
      await say('His stones, my thorns. Between us, it holds.');
      return;
    }
    if (!f.thorn) {
      await say('Bare stone. To a goat, that is a stair.');
      return;
    }
    f.thorn = false; f.thorned++;
    G.audio.sfx('rustle');
    penTiles(); dress();
    if (f.thorned < 2) {
      await say('Thorns along the west and north, points out.');
      await say('One more armful will finish it.');
      G.autosave();
      return;
    }
    await thornScene();
  }
  /* the wall holds. Then Noah tells her the last part of what he was told (Genesis 6:21). */
  async function thornScene() {
    const f = F();
    await G.wait(20);
    G.npc('goat1').dir = 'up';
    await say('The brown one put her front feet up on the wall.');
    G.audio.sfx('bump');
    G.npc('goat1').dir = 'down';
    await say('One sniff of the thorns, and she got down again.');
    await say('It only ever needed thorns.', { name: NAME.N });
    await say('You will hold every beast on earth in a boat.', { name: NAME.W });
    await say('And you can not hold a goat in a pen?', { name: NAME.W });
    await say('The boat will have a roof.', { name: NAME.N, ref: 'GEN 6:16' });
    f.pen = 5;
    await G.wait(30);
    await say('There is one more thing I was told.', { name: NAME.N });
    await say('We are to gather food. Every kind, and store it.', { name: NAME.N, ref: 'GEN 6:21' });
    await say('For us, and for every creature that comes.', { name: NAME.N, ref: 'GEN 6:21' });
    await say('I can not build and gather both.', { name: NAME.N });
    await say('No. You can barely build and pen.', { name: NAME.W });
    await say('Leave the food to me. Go and build.', { name: NAME.W });
    f.food = 1;
    G.unlock('stores');
    await say('Food for eight, and for beasts I had never seen.', { ref: 'PROV 31:15' });
    await say('Bread first. Grind, knead, bake, store.');
    await say('To play as Noah again, talk to him.');
    G.autosave();
  }

  /* ---------------- 4. her loop: grind, knead, bake, store ---------------- */
  /* a small job of three presses; false if she stepped away */
  async function work(word, sound, sfx) {
    for (let i = 1; i <= 3; i++) {
      prompt(word + ' ' + i + ' OF 3: {A}');
      if (!await pressA()) { prompt(null); return false; }
      G.audio.sfx(sfx); prompt(sound); await G.wait(10);
    }
    prompt(null);
    return true;
  }
  async function basket() {
    const f = F();
    if (!her() || !f.food) {
      await say('Baskets of barley, from the last harvest.');
      return;
    }
    if (f.stores >= FULL) {
      await say('Twelve loads put by. Bread enough, for now.');
      return;
    }
    if (f.stores >= cap() && f.hand !== 'bread') {
      await say('No more grain until there is somewhere to put the bread.');
      return;
    }
    if (f.hand) {
      await say('One load at a time. My hands are full.');
      return;
    }
    f.hand = 'basket';
    G.audio.sfx('select'); G.toast('GRAIN');
    if (first('grain')) await say('A measure of barley. Now the grinding stone.');
  }
  async function quern() {
    const f = F();
    if (!her()) {
      await say('Her grinding stone. I have been told not to help.');
      return;
    }
    if (!f.food) {
      await say('My grinding stone. It was my mother\'s.');
      return;
    }
    if (!f.hand) {
      await say('It wants grain. The baskets are just there.');
      return;
    }
    if (f.hand === 'clay') {
      await say('Clay on the grinding stone? Never.');
      return;
    }
    if (f.hand !== 'basket') {
      await say('This load is ground already.');
      return;
    }
    if (!await work('GRIND', 'SHRRK!', 'rustle')) return;
    f.hand = 'flour';
    G.toast('FLOUR');
    if (first('grind')) await say('Back and forth on the stone, until it was flour.');
  }
  async function trough() {
    const f = F();
    if (!her() || !f.food) {
      await say('The kneading trough. It smells of yesterday\'s dough.');
      return;
    }
    if (f.hand === 'basket') {
      await say('Whole grain will not knead. Grind it first.');
      return;
    }
    if (f.hand === 'clay') {
      await say('Not with clay on my hands.');
      return;
    }
    if (!f.hand) {
      await say('Nothing to knead yet. Grain first, then the stone.');
      return;
    }
    if (f.hand !== 'flour') {
      await say('Kneaded already. It wants the oven.');
      return;
    }
    if (!await work('KNEAD', 'THUMP!', 'bump')) return;
    f.hand = 'dough';
    G.toast('DOUGH');
    if (first('knead')) await say('Flour, water, a pinch of salt. Then the heel of my hand.', { ref: 'GEN 18:6' });
  }
  async function hearth() {
    const f = F();
    if (!her()) {
      await say('The hearth. I have never once seen it cold.');
      return;
    }
    const want = f.hand === 'dough' || (f.oven2 === 2 && !f.hand);            // dough to bake, or a new oven to fire
    if (!want || f.brand) {
      await say('The hearth. Embers under the ash, day and night.');
      return;
    }
    f.brand = true;
    G.audio.sfx('select'); G.toast('A LIGHT');
    if (first('brand')) await say('A light from the hearth. These embers never go out.');
  }
  /* the oven: light it, let the flames die to a glow, then slap the loaves on the hot wall.
     Every bake makes bread. Too soon is dark, too late is pale. Only a fire left to go right out needs lighting again. */
  let bake = null;                                                          // while baking: { t: 0 to 1 } (0 just lit, 1 burned out)
  const FLAMES = 0.4, GLOW = 0.76, BURN = 300;                              // where the glow starts and ends; frames a fire lasts
  async function oven(which) {
    const f = F(), second = which === 'oven2', me = G.npc(which || 'oven1');
    if (!her()) {
      if (second) {
        await say('A second oven. She built it in a morning.');
        return;
      }
      await say('Her oven. The best smell on our land comes out of it.');
      return;
    }
    if (f.hand === 'clay' && f.oven2 === 1) {
      await shapeOven();
      return;
    }
    if (f.hand === 'clay') {
      await say('It has no need of clay. Not today.');
      return;
    }
    if (second && f.oven2 === 2) {
      await fireOven();
      return;
    }
    if (!f.food) {
      await say('My oven. Clay I shaped with my own hands.');
      return;
    }
    if (f.hand === 'bread') {
      await say('Baked. Into a jar with it.');
      return;
    }
    if (f.hand !== 'dough') {
      await say('No use lighting it with nothing to bake.');
      return;
    }
    if (!f.brand) {
      await say('The oven is cold. It wants a light from the hearth.');
      return;
    }
    f.brand = false;
    me.style = G.STYLES.ovenLit;
    G.audio.sfx('heal');
    if (first('fire')) await say('Flames first. Wait for them to die to a glow.');
    bake = { t: 0 }; prompt('AT THE GLOW: {A}');
    G.input.clear();
    let pressed = false;
    while (bake.t < 1) {
      await G.frame();
      const was = bake.t; bake.t += 1 / BURN;
      if (was < FLAMES && bake.t >= FLAMES) G.audio.sfx('select');          // the glow has come
      if (G.input.pop() === 'a') { pressed = true; break; }
    }
    const t = bake.t;
    bake = null; prompt(null);
    me.style = G.STYLES.oven;
    if (!pressed) {
      G.audio.sfx('back');
      await say('I waited too long. Nothing but ash.');
      await say('Another light from the hearth, then.');
      return;
    }
    f.hand = 'bread';
    G.audio.sfx('slap'); G.toast('BREAD');
    if (t < FLAMES) {
      await say('Too soon. The flames caught one side.');
      if (first('dark')) await say('He likes them dark. So he says.');
    } else if (t < GLOW) {
      await say('They stuck to the hot wall, puffed and browned.');
    } else {
      await say('A little late. Pale, but baked through.');
    }
  }
  /* a second oven (Tom's plan: build more, and the work goes faster). She digs clay, shapes it beside the first, and fires it empty. */
  async function clay() {
    const f = F();
    if (!her()) {
      await say('Red clay in the stream bank. Her oven came out of it.');
      return;
    }
    /* the bank is ground she can dig whenever her hands are free; what she does not need goes back into it */
    if (f.hand === 'clay') {
      f.hand = '';
      G.audio.sfx('rustle');
      await say('I pressed it back into the bank.');
      return;
    }
    if (f.hand) {
      await say('My hands are full. The bank will keep.');
      return;
    }
    if (!await work('DIG', 'SHLUP!', 'rustle')) return;
    f.hand = 'clay';
    G.toast('WET CLAY');
    if (f.oven2 === 1) {
      await say('Cold, heavy and red. Back to my oven with it.');
    } else if (first('clay')) {
      await say('Cold, heavy and red. The bank never runs out.');
    }
  }
  async function shapeOven() {
    const f = F();
    if (!await work('SHAPE', 'PAT!', 'rustle')) return;
    await G.fadeOut();
    f.hand = ''; f.oven2 = 2; storeTiles();
    await G.fadeIn();
    await say('A dome of wet clay, a sister to the first.');
    await say('It must be fired hard before it bakes.');
    await say('A light from the hearth, and empty hands.');
    G.autosave();
  }
  async function fireOven() {
    const f = F();
    if (f.hand) {
      await say('Not yet. It is fired empty first.');
      return;
    }
    if (!f.brand) {
      await say('Wet clay yet. It wants a light from the hearth.');
      return;
    }
    f.brand = false;
    G.npc('oven2').style = G.STYLES.ovenLit;
    G.audio.sfx('heal');
    await G.wait(50);
    G.npc('oven2').style = G.STYLES.oven;
    f.oven2 = 3;
    G.toast('TWO OVENS');
    await say('It fired hard, and rang when I knocked.');
    await say('Two ovens! Now we wait on the dough instead.', { name: NAME.JW });
    G.autosave();
  }
  async function table() {
    if (her()) {
      await say('My table. Level, and smelling of gopher wood.');
    } else {
      await say('Her table. Ark wood, every peg.');
    }
  }
  /* Noah comes home with the ark's short ends (ark.js) and builds the table she asked for */
  async function tableScene() {
    const f = F();
    await say('I brought you something.', { name: NAME.N });
    await say('Short planks. After the ark, I said.', { name: NAME.W });
    await say('These are the ark. The ends too short to use.', { name: NAME.N });
    await say('Then build it before I change my mind.', { name: NAME.W });
    for (let i = 1; i <= 2; i++) if (!await G.CH2.strike('PEG ' + i + ' OF 2')) return;
    await G.fadeOut();
    f.table = 2; storeTiles();
    await G.fadeIn();
    await say('Four legs and a top, set on her side of the tent.');
    await say('It does not wobble.', { name: NAME.W });
    await say('I measured it twice.', { name: NAME.N });
    await say('This time it shows.', { name: NAME.W });
    G.autosave();
  }
  /* a load of bread put by, in her jars or in the store tent */
  async function putAway() {
    const f = F();
    f.hand = ''; f.stores++; f.baked++;
    jarTiles();
    G.audio.sfx('heal'); G.toast('STORES ' + f.stores + ' OF ' + FULL);
    if (first('keep')) await say('Baked hard and dried, it keeps for months.');
    if (f.food === 1 && f.baked >= 2) await takeOver();
    if (f.stores >= ROOM && f.store < 1) await noRoom();
    G.autosave();
  }
  async function jars() {
    const f = F();
    if (!her()) {
      await say('Her store jars. I am not to touch them.');
      return;
    }
    if (f.stores >= ROOM && f.store < 4) {
      await noRoom();
      return;
    }
    if (f.hand !== 'bread') {
      await say('The store jars. Four is all that fits in here.');
      return;
    }
    if (f.stores >= ROOM) {
      await say('These four are full. The rest goes in the store tent.');
      return;
    }
    await putAway();
  }
  /* four jars is all her side of the tent holds. So: a store tent. She patches the old cloth; the frame is Noah's work. */
  async function noRoom() {
    const f = F();
    if (first('noroom')) {
      await say('Four jars, sealed. And nowhere to stand a fifth.');
      await say('Food for every beast will not fit beside our bed.');
      await say('It wants a tent of its own.');
    }
    if (f.store < 2) {
      f.store = 1;
      await say('The old tent cloth is by the bed. Holes and all.');
    } else {
      await say('The cloth is patched. It only wants a frame.');
    }
    G.autosave();
  }
  async function oldCloth() {
    const f = F();
    if (!her()) {
      await say('The old tent. I always meant to mend it.');
      return;
    }
    if (f.store !== 1) {
      await say('Our first tent, folded away. More hole than cloth.');
      return;
    }
    if (!await work('PATCH', 'STITCH!', 'rustle')) return;
    f.store = 2; storeTiles();
    G.toast('TENT CLOTH PATCHED');
    await say('Goat hair, spun and woven tight. The goats owed me that.');
    await say('Now it wants a frame. That is his kind of work.');
    G.autosave();
  }
  /* Noah comes home to set the poles. While he is there, she mentions the next thing. */
  async function storeSite() {
    const f = F();
    if (her()) {
      await say('Here, beside ours. It only wants its poles.');
      return;
    }
    for (let i = 1; i <= 3; i++) {
      prompt('SET POLE ' + i + ' OF 3: {A}');
      if (!await pressA()) { prompt(null); return; }
      G.audio.sfx('bump'); prompt('THUD!'); await G.wait(10);
    }
    prompt(null);
    await say('Three poles, set deep and braced.');
    await G.fadeOut();
    f.store = 4; storeTiles();
    await G.fadeIn();
    await say('And over it goes.', { name: NAME.W });
    await say('She threw the patched cloth across. I pegged it down.');
    await say('While you are home. I want a table.', { name: NAME.W });
    await say('A table.', { name: NAME.N });
    await say('After the ark, if you must.', { name: NAME.W });
    G.unlock('tents');
    G.autosave();
  }
  async function storeDoor() {
    const f = F();
    if (!her()) {
      await say('The store tent. It smells of bread already.');
      return;
    }
    if (f.hand !== 'bread') {
      await say('The store tent. Room for everything, at last.');
      return;
    }
    if (f.stores >= FULL) {
      await say('Twelve loads put by. Bread enough, for now.');
      return;
    }
    await putAway();
  }
  async function bed() {
    if (her()) {
      await say('Our bed. He sleeps like a felled tree.');
    } else {
      await say('Our bed. Fleeces, and her cold feet.');
    }
  }
  async function curtain() {
    if (her()) {
      await say('The curtain. My side is this one. Mostly.');
    } else {
      await say('The curtain. Her side is past it.');
    }
  }
  /* twice by hand is enough: the daughters-in-law keep the bread coming */
  async function takeOver() {
    const f = F();
    await say('Mother. We have watched you do it twice.', { name: NAME.SW });
    await say('Give us the stones. You have an ark to feed.', { name: NAME.JW });
    await say('Eight mouths, and every beast. We had all better bake.', { name: NAME.HW });
    await G.fadeOut();
    f.food = 2;
    Object.keys(AT_WORK).forEach(id => place(id, AT_WORK[id][0], AT_WORK[id][1], AT_WORK[id][2], AT_WORK[id][3]));
    await G.fadeIn();
    await say('So I let them. After that the stones never stopped.');
    await say('The jars fill while we work. A hand from me hurries them.');
  }
  /* the bread comes in while you play, as either of them: one load every PACE steps, until there is no room for more */
  function familyBakes() {
    const f = F();
    if (f.food !== 2 || f.stores >= cap()) return;
    if (++f.fsteps < (f.oven2 >= 3 ? FAST : PACE)) return;
    f.fsteps = 0; f.stores++;
    if (f.stores >= ROOM && !f.store) f.store = 1;                          // her jars are full: time for a store tent
    jarTiles();
    G.toast('STORES ' + f.stores + ' OF ' + FULL);
  }

  /* the fire on screen while she bakes: flames, then the glow, then ash */
  G.overlays = G.overlays || [];
  G.overlays.push(function () {
    if (!bake || G.state.scene !== 'world') return;
    const x = 30, y = 117, w = 100, a = Math.round(w * FLAMES), b = Math.round(w * GLOW);
    G.rect(x - 2, y - 2, w + 4, 11, C.IN);
    G.rect(x, y, a, 7, C.RB); G.rect(x + a, y, b - a, 7, C.BT); G.rect(x + b, y, w - b, 7, C.PW);
    for (let i = 2; i < a; i += 5) G.rect(x + i, y + 1 + ((G.tick >> 2) + i) % 3, 2, 3, C.AM);    // the flames flicker
    const m = x + Math.min(w - 1, Math.round(w * bake.t));
    G.rect(m - 1, y - 2, 3, 11, C.IN); G.rect(m, y - 1, 1, 9, C.CR);
  });

  G.TILE_OBJECTS['z'] = heap;
  ['c', 'v', 'V', 'f'].concat(G.noahWall.chars).forEach(ch => { G.TILE_OBJECTS[ch] = layStones; });   // every shape of wall
  async function hurdle() {
    if (her()) {
      await say('A hurdle of sticks. That part he got right.');
    } else {
      await say('The hurdle. It was never the gap that failed.');
    }
  }
  G.TILE_OBJECTS['G'] = hurdle;
  G.TILE_OBJECTS['x'] = thicket;
  G.TILE_OBJECTS['b'] = basket;
  G.TILE_OBJECTS['Q'] = quern;
  G.TILE_OBJECTS['K'] = trough;
  G.TILE_OBJECTS['E'] = hearth;
  G.TILE_OBJECTS['O'] = oven;
  G.TILE_OBJECTS['('] = clay;
  G.TILE_OBJECTS['!'] = table;
  G.TILE_OBJECTS['j'] = jars;
  G.TILE_OBJECTS['n'] = jars;
  G.TILE_OBJECTS['J'] = jars;
  G.TILE_OBJECTS['?'] = oldCloth;
  G.TILE_OBJECTS['['] = storeSite;
  G.TILE_OBJECTS['>'] = storeDoor;
  G.TILE_OBJECTS['~'] = bed;
  G.TILE_OBJECTS['='] = curtain;

  /* ---------------- swapping: one talks to the other ---------------- */
  async function swap() {
    const f = F(), P = G.player, o = G.npc('wife');
    const a = { x: P.tx, y: P.ty, d: P.dir }, b = { x: o.tx, y: o.ty, d: o.dir };
    f.as = her() ? 'noah' : 'wife';
    P.tx = b.x; P.ty = b.y; P.dir = b.d;
    place('wife', a.x, a.y, a.d, G.mapId);
    f.sp = [a.x, a.y, a.d, G.mapId];
    applyAs();
    G.audio.sfx('heal');
    G.toast(her() ? 'YOU ARE NOAH\'S WIFE' : 'YOU ARE NOAH');
    G.autosave();
  }
  /* Noah talks to his wife. False means: nothing of the homestead to say, use her chapter 2 lines. */
  async function wifeAtHome() {
    const f = F();
    if (!f.measured) return false;
    if (f.table === 1) {
      await tableScene();
      return true;
    }
    if (!f.pen) {
      await say('Staked out already? Good. Now, your goats.', { name: NAME.W });
      await say('They were in my herbs again this morning.', { name: NAME.W });
      await say('They are your goats when there is milk.', { name: NAME.N });
      await say('Build them a pen. Stone, with one gap for a gate.', { name: NAME.W });
      await say('Fair. A pen for three goats, before an ark for the world.');
      await G.fadeOut();
      f.pen = 1; penTiles(); dress();
      await G.fadeIn();
      await say('I scratched its lines against the sheep pen wall.');
      await say('The field stones are heaped just north of it.');
      G.autosave();
    } else if (f.pen === 1) {
      await say('Stone. Waist high. One gap. Off you go.', { name: NAME.W });
    } else if (f.pen === 2) {
      await say('Fetch your goats, then. They are by the sons\' tent.', { name: NAME.W });
    } else if (f.pen === 3) {
      await say('Go on. Put them in your very good pen.', { name: NAME.W });
    } else if (f.store === 2) {
      await say('The cloth is patched. I need three poles set.', { name: NAME.W });
      await say('Just east of our tent. It is marked.', { name: NAME.W });
    } else {
      await say('The bread is in hand. How is the boat?', { name: NAME.W });
      await say('It is an ark.', { name: NAME.N });
      if (await G.ask(['PLAY AS HER', 'STAY AS NOAH'], { ui: 'no1' }) === 0) await swap();
    }
    return true;
  }
  /* she talks to Noah */
  async function noahAtHome() {
    const f = F();
    if (f.pen === 4) {
      await say('I am a gate. Gates do not talk.', { name: NAME.N });
      return;
    }
    await say('It is an ark, not a boat.', { name: NAME.N });
    await say('It floats, dear.', { name: NAME.W });
    if (await G.ask(['PLAY AS NOAH', 'STAY AS HER'], { ui: 'no2' }) === 0) await swap();
  }
  /* the daughters-in-law, once the homestead is under way. False: nothing new, use their chapter 2 lines. */
  async function shemwHome() {
    const f = F();
    if (f.food === 2) {
      await say('Grinding. My arms will be like Shem\'s.', { name: NAME.SW });
    } else if (f.pen >= 4) {
      await say('A pen of stone. He was so pleased with it.', { name: NAME.SW });
    } else {
      return false;
    }
    return true;
  }
  async function hamwHome() {
    const f = F();
    if (f.food === 2) {
      await say('Kneading. Do not tell Ham I enjoy it.', { name: NAME.HW });
    } else if (f.pen >= 4) {
      await say('The goats are back in. For now.', { name: NAME.HW });
    } else if (f.pen === 2 || f.pen === 3) {
      await say('They are tied by our tent. Mind the brown one.', { name: NAME.HW });
    } else if (f.helpers) {
      await say('Stack, Father. I have the next stone ready.', { name: NAME.HW });
    } else {
      return false;
    }
    return true;
  }
  async function japhwHome() {
    const f = F();
    if (her() && f.food === 2 && !f.oven2) {
      await say('One oven, Mother, and three of us.', { name: NAME.JW });
      await say('We wait on it more than we bake.', { name: NAME.JW });
      f.oven2 = 1;
      await say('Then it shall have a sister. There is clay at the stream.');
      G.autosave();
    } else if (her() && f.oven2 === 1) {
      await say('The clay bank is south of the path, by the stream.', { name: NAME.JW });
    } else if (her() && f.oven2 === 2) {
      await say('It wants firing, Mother. A light from the hearth.', { name: NAME.JW });
    } else if (f.oven2 >= 3) {
      await say('Two ovens, and never a cold one.', { name: NAME.JW });
    } else if (f.food === 2) {
      await say('Wait for the glow, then slap. I burned only two.', { name: NAME.JW });
    } else if (her()) {
      await say('Thorns on a wall. I would not have thought of it.', { name: NAME.JW });
    } else {
      return false;
    }
    return true;
  }
  async function eweAsHer() {
    await say('The old ewe. She has never climbed anything.');
  }

  const HOME_TALK = { shemw: shemwHome, hamw: hamwHome, japhw: japhwHome };
  G.NPC_DEFS.forEach(d => {
    const old = d.talk;
    if (d.id === 'wife') d.talk = async () => { if (her()) return noahAtHome(); if (!await wifeAtHome()) await old(); };
    else if (d.id === 'ewe') d.talk = () => her() ? eweAsHer() : old();
    else if (HOME_TALK[d.id]) d.talk = async () => { if (!await HOME_TALK[d.id]()) await old(); };
  });
  G.NPC_DEFS.push(
    { id: 'hearth', map: 'home', x: HEARTH.x, y: HEARTH.y, dir: 'down', style: 'hearth', talk: hearth },
    { id: 'oven1',  map: 'home', x: OVEN.x,   y: OVEN.y,   dir: 'down', style: 'oven', talk: () => oven('oven1') },
    { id: 'oven2',  map: 'home', x: OVEN2.x,  y: OVEN2.y,  dir: 'down', style: 'oven', talk: () => oven('oven2'), hidden: true },
    { id: 'tent3',  map: 'home', x: SITE.x - 1, y: SITE.y, dir: 'down', style: 'tent', hidden: true },                 // the store tent
    { id: 'goat1', map: 'home', x: TIED[0][0], y: TIED[0][1], dir: 'right', style: 'goat1', talk: goatTalk, hidden: true },
    { id: 'goat2', map: 'home', x: TIED[1][0], y: TIED[1][1], dir: 'right', style: 'goat2', talk: goatTalk, hidden: true },
    { id: 'goat3', map: 'home', x: TIED[2][0], y: TIED[2][1], dir: 'right', style: 'goat3', talk: goatTalk, hidden: true }
  );

  /* the things on Noah's land were written in his voice. When you are her, she has her own few words, or none. */
  const HER_LOOK = {
    'home:13,10': () => say('The well. Cold and sweet, even in summer.'),
    'home:10,1': () => say('His altar. He comes down from it quieter.')
  };
  Object.keys(G.OBJECTS).filter(k => k.indexOf('home:') === 0).forEach(k => {
    const old = G.OBJECTS[k];
    G.OBJECTS[k] = () => her() ? (HER_LOOK[k] ? HER_LOOK[k]() : Promise.resolve()) : old();
  });

  /* ---------------- every step ---------------- */
  const baseStep = G.ch2Step;
  let last = null;
  G.ch2Step = function () {
    const P = G.player, was = last;
    last = { map: G.mapId, x: P.tx, y: P.ty };
    const r = baseStep();
    if (!G.S) return r;
    familyBakes();
    return goatsFollow(was) || r;
  };

  /* ---------------- journal ---------------- */
  G.JOURNAL.push(
    { id: 'tents', title: 'Tents',
      text: 'Genesis does not say what Noah lived in before the flood. This game gives him a tent, as the herders of Genesis had. The tents known from the region are split by a curtain: one side for the men and guests, one for the women, the cooking and the stores. The cloth is woven from goat hair.\n(Genesis 4:20)' },
    { id: 'stores', title: 'Food for the ark',
      text: 'God told Noah to take every kind of food that is eaten and store it up, for his family and for the animals. Genesis does not say who gathered it or how. In this game Noah\'s wife takes it on. Her grinding stone, her clay oven and the stone pen with thorns on top come from what is known of daily life in the ancient world.\n(Genesis 6:21)' }
  );

  /* ---------------- goals ---------------- */
  function homeGoal(f) {
    if (f.table === 1) return 'Take the short planks to your wife.';
    if (!f.pen) return 'Your wife wants a word, by the tent.';
    if (f.pen === 1 && (f.pstone || f.helpers)) return 'Stack the goat pen wall, on the west side of the sheep pen.';
    if (f.pen === 1) return 'Build the goat pen onto the west side of the sheep pen. Carry stones from the heap just north of it.';
    if (f.pen === 2) return 'The wall is up. The goats are tied by the sons\' tent.';
    if (f.pen === 3) return 'Lead the goats to the gap in the pen wall. They follow where you walk.';
    if (f.store === 1) return 'Her jars are full. Talk to your wife to play as her.';
    if (f.store === 2) return 'Set the poles for the store tent, just east of your tent.';
    return 'Stores: ' + f.stores + ' of ' + FULL + '. Talk to your wife to play as her.';
  }
  const baseGoal = G.goalText;
  G.goalText = function (f) {
    if (f.as === 'wife') {
      if (f.pen === 4 && f.thorn) return 'Lay the thorn brush along the goat pen wall.';
      if (f.pen === 4) return 'Cut thorn brush at the thicket by the stream, just south of the sheep pen. The goat pen needs two armfuls.';
      if (f.store === 1) return 'The jars in the tent are full. Patch the old tent cloth by the bed, to make a store tent.';
      if (f.store === 2) return 'The cloth is patched. The frame is Noah\'s work: talk to him to play as him, then set the poles east of the tent.';
      if (f.oven2 === 1 && f.hand === 'clay') return 'Take the clay to your oven and shape a second one beside it.';
      if (f.oven2 === 1) return 'Dig clay for a second oven. The bank is by the stream, south of the path.';
      if (f.oven2 === 2) return 'Fire the new oven. Take a light from the hearth to it, with empty hands.';
      if (f.food === 2 && !f.oven2) return 'The family keeps the bread coming, and the jars fill while you play. Stores: ' + f.stores + ' of ' + FULL + '. Japheth\'s wife wants a word, at the oven.';
      if (f.food === 2) return 'The family keeps the bread coming, and the jars fill while you play. Stores: ' + f.stores + ' of ' + FULL + '. Bake a load yourself to hurry them. Talk to Noah to play as him.';
      if (f.brand) return 'Light the oven. When the flames die to a glow, slap the loaves on.';
      if (f.hand === 'basket') return 'Grind the grain on the grinding stone.';
      if (f.hand === 'flour') return 'Knead the flour in the trough.';
      if (f.hand === 'dough') return 'Go out the tent door. Take a light from the hearth to the oven beside it.';
      if (f.hand === 'bread' && f.store >= 4) return 'Store the bread in the store tent, east of yours.';
      if (f.hand === 'bread') return 'Store the bread in the jars, in the tent.';
      return 'Bread for the ark. In the tent: grain from the baskets, grind, knead. Outside the door: a light from the hearth, bake. Then store it in the jars. Stores: ' + f.stores + ' of ' + FULL + '.';
    }
    const main = baseGoal(f);
    return f.measured ? main + '\n\nAT HOME: ' + homeGoal(f) : main;
  };
})();
