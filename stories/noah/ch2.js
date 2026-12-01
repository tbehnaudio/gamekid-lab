/* ch2.js - STORY (Noah's Ark), Chapter 2 "The Plan" (Genesis 6:14-16, 6:22). Loads after data.js.
   First slice: Noah tells the family, the building ground opens east of the field, and the ark is measured out.

   The idea of the whole chapter: build the ark exactly as told. So a job only counts when it matches the plan.
   Here that means the measuring cord: 300 cubits long, 50 wide (6:15). One step is 10 cubits.

   All wording is ours. People who pass on the road are tradition and adaptation, not Genesis (RESEARCH.md, 10b),
   so their scoffing carries no verse. Research for this chapter: RESEARCH.md, section 10. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  const NAME = { W: 'WIFE', S: 'SHEM', H: 'HAM', J: 'JAPHETH', SW: 'SHEM\'S WIFE', HW: 'HAM\'S WIFE', JW: 'JAPHETH\'S WIFE', N: 'NOAH', T: 'TRADER', R: 'TRAVELLER' };

  /* ---------------- looks ---------------- */
  G.STYLES.trader = { id: 'trader', robe: true, cloth: C.WN, trim: C.BT, hair: C.IN, beard: true };
  G.STYLES.reveler = { id: 'reveler', skirt: true, cloth: C.BT, trim: C.RO, hair: C.WN, scarf: C.RO };

  /* ---------------- the building ground ---------------- */
  /* One tile is 10 cubits. The four stakes mark an ark 300 cubits by 50: 30 tiles by 5. */
  const STAKES = [{ x: 5, y: 4 }, { x: 35, y: 4 }, { x: 35, y: 9 }, { x: 5, y: 9 }];
  const HOLD = [{ x: 4, y: 4, dir: 'right' }, { x: 36, y: 4, dir: 'left' }, { x: 36, y: 9, dir: 'left' }, { x: 4, y: 9, dir: 'right' }];   // where Japheth holds the cord end
  const NEED = [0, 300, 50, 300];                       // cubits from the stake before
  const EXIT = { x: 25, y: 8 };                         // the gap in the east rocks of Noah's land
  G.CH2 = { STAKES, NEED };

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
    m[STAKES[0].y][STAKES[0].x] = 'i';                                     // Japheth has driven the first stake
    return { id: 'ground', w: W, h: H, t: m, name: 'THE BUILDING GROUND', music: 'home' };
  }
  const baseMaps = G.buildMaps;
  G.buildMaps = function () { return Object.assign(baseMaps(), { ground: buildGround() }); };
  ['Y', 'k'].forEach(ch => G.SOLID.add(ch));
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
  };

  /* ---------------- the measuring cord ---------------- */
  /* how far Noah is from the last stake, and whether the cord runs straight (along a row or a column) */
  function cord() {
    const f = F(), P = G.player, s = STAKES[f.stakes - 1];
    const dx = Math.abs(P.tx - s.x), dy = Math.abs(P.ty - s.y);
    return { from: s, straight: !dx || !dy, cubits: (dx + dy) * 10, need: NEED[f.stakes] };
  }
  const measuring = () => G.S && G.mapId === 'ground' && F().cord && F().stakes < 4;

  /* after each step with the cord: a knot runs through Noah's hand every 50 cubits */
  G.ch2Step = function () {
    if (!measuring()) return;
    const c = cord();
    if (c.straight && c.cubits && c.cubits % 50 === 0) G.audio.sfx(c.cubits === c.need ? 'select' : 'move');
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
  G.TILE_OBJECTS['Y'] = () => say('Gopher trees. Tall and straight.', { ref: 'GEN 6:14' });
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
    for (let i = 1; i < Math.min(f.stakes, 4); i++) line(at(STAKES[i - 1].x, STAKES[i - 1].y), at(STAKES[i].x, STAKES[i].y), C.CR);
    if (f.stakes >= 4) line(at(STAKES[3].x, STAKES[3].y), at(STAKES[0].x, STAKES[0].y), C.CR);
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

  /* ---------------- scenes ---------------- */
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
      await say('The axes are ready when you are.', { name: NAME.S });
    }
  }
  async function hamCh2() {
    const f = F();
    if (!f.measured) {
      await say('Fifty cubits wide. I paced it out in the pen.', { name: NAME.H });
      await say('The pen is not even close.', { name: NAME.H });
    } else {
      await say('I saw the stakes. Father, it is enormous.', { name: NAME.H });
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
    { id: 'trader',  map: 'ground', x: 12, y: 1, dir: 'down', style: 'trader',  talk: traderTalk },
    { id: 'reveler', map: 'ground', x: 27, y: 1, dir: 'down', style: 'reveler', talk: revelerTalk }
  );

  /* ---------------- journal ---------------- */
  G.JOURNAL.push(
    { id: 'plan', title: 'The plan',
      text: 'God gave Noah the plan in detail. An ark of gopher wood. Rooms inside. Pitch inside and out. 300 cubits long, 50 wide, 30 high. A roof. A door in the side. Three decks.\n(Genesis 6:14-16)' },
    { id: 'cubit', title: 'Cubits',
      text: 'A cubit is a forearm: elbow to fingertip, about a foot and a half. So the ark was about 450 feet long, 75 wide and 45 high. It was a great chest, not a ship. It had no sail and nothing to steer it.\n(Genesis 6:15)' }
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
    return 'The ark is measured out: 300 cubits by 50. Next comes the wood. (More of Chapter 2 is on the way.)';
  };
})();
