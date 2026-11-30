/* data.js - STORY (Survivor test island), sketch 1. A first walkable sketch of Tom's Survivor-style game:
   four rooms, a clue in tree mail, a hidden way through the bushes, an idol that takes effort to find,
   and a backpack you carry, set down and must keep track of. One player. No production screens, no
   online play and no Discord yet. The full vision is in stories/survivor/DESIGN.md.

   Two ideas from that page are tried here for real:
     - FINDING TAKES EFFORT. Nothing is found by bumping into it. You stand at a thing and work at it
       (three shakes of a bush, three pulls of bamboo) before it gives anything up.
     - THE BACKPACK IS A THING IN THE WORLD, not a menu. What you find goes in it only if it is with you. */
(function () {
  'use strict';
  const G = window.G;
  const C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  G.overlays = G.overlays || [];

  /* ---------------- how people look ---------------- */
  /* the hero wears a buff: a band of the tribe's color round the head, drawn over the shared detailed painter */
  function withBuff(p, dir, f, o) {
    G.drawDetailed(p, dir, f, o);
    p.rect(5, 3, 6, 1, o.buff);
    if (dir === 'left') p.px(11, 4, o.buff); else if (dir === 'right') p.px(4, 4, o.buff); else if (dir === 'up') p.rect(7, 4, 2, 1, o.buff);
  }
  G.STYLES = {
    you:  { id: 'you',  draw: withBuff, cloth: C.SK, hair: C.WN, legs: C.IN, buff: C.RB },
    host: { id: 'host', draw: G.drawDetailed, cloth: C.SA, hair: C.WN, legs: C.AM, trim: C.WN },
    crew: { id: 'crew', draw: G.drawDetailed, cloth: C.AY, hair: C.IN, legs: C.IN }
  };

  /* ---------------- tiles ---------------- */
  G.SOLID = new Set('#tbBOmPwWrHfMFkKi'.split(''));
  G.ENCOUNTER = new Set();
  const ROOM = { camp: 'camp', jungle: 'the jungle', clearing: 'the clearing', beach: 'the beach' };

  /* ---------------- the four rooms ---------------- */
  function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  function fill(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  function put(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
  function ring(m, w, h) { fill(m, 0, 0, w, 1, '#'); fill(m, 0, h - 1, w, 1, '#'); fill(m, 0, 0, 1, h, '#'); fill(m, w - 1, 0, 1, h, '#'); }

  function buildCamp() {
    const W = 20, H = 14, m = grid(W, H, 's'); ring(m, W, H);
    fill(m, 9, 0, 2, 4, 'p');                                    // the way north, into the jungle
    fill(m, 9, 10, 2, 4, 'p');                                   // the way south, down to the beach
    fill(m, 3, 2, 3, 2, 'H');                                    // the shelter
    put(m, 7, 3, 'M');                                           // tree mail
    put(m, 10, 7, 'f');                                          // the fire
    put(m, 14, 3, 'F');                                          // the tribe flag
    [[16, 10], [2, 10], [17, 2]].forEach(([x, y]) => put(m, x, y, 'P'));
    return { id: 'camp', w: W, h: H, t: m, name: 'CAMP', music: 'island' };
  }
  const GAP = { x: 19, y: 8 };                                   // the bush that is not like the others
  function buildJungle() {
    const W = 22, H = 16, m = grid(W, H, 'g'); ring(m, W, H);
    fill(m, 20, 1, 1, 14, '#');                                  // thick jungle behind the green wall
    fill(m, 19, 3, 1, 10, 'b');                                  // the green wall: a neat row of bushes
    put(m, GAP.x, GAP.y, 'B');
    fill(m, 10, 10, 2, 6, 'p'); fill(m, 4, 9, 14, 1, 'p'); fill(m, 6, 4, 1, 5, 'p');     // trails
    [[2, 2], [5, 2], [9, 2], [13, 2], [16, 3], [3, 6], [8, 5], [12, 5], [15, 6], [2, 11], [6, 12], [14, 12], [17, 12], [4, 13], [8, 13], [13, 7]].forEach(([x, y]) => put(m, x, y, 't'));
    [[4, 4], [11, 3], [14, 4], [9, 7], [3, 10], [16, 10], [7, 11], [12, 12], [13, 11], [2, 8], [17, 5]].forEach(([x, y]) => put(m, x, y, 'b'));
    put(m, 7, 3, 'm'); put(m, 8, 3, 'm');                        // bamboo
    return { id: 'jungle', w: W, h: H, t: m, name: 'THE JUNGLE', music: 'island' };
  }
  const OLD_TREE = { x: 6, y: 3 };
  function buildClearing() {
    const W = 10, H = 8, m = grid(W, H, 'g'); ring(m, W, H);
    put(m, 0, 4, 'o');                                           // the gap, seen from this side
    put(m, OLD_TREE.x, OLD_TREE.y, 'O');
    [[3, 2], [8, 6], [2, 6]].forEach(([x, y]) => put(m, x, y, 'b'));
    return { id: 'clearing', w: W, h: H, t: m, name: 'A HIDDEN CLEARING', music: 'island' };
  }
  function buildBeach() {
    const W = 26, H = 12, m = grid(W, H, 's'); ring(m, W, H);
    fill(m, 12, 0, 2, 3, 'p');                                   // the way back up to camp
    fill(m, 1, 8, W - 2, 1, 'e'); fill(m, 1, 9, W - 2, 2, 'w'); fill(m, 0, 11, W, 1, 'W');
    fill(m, 21, 1, 4, 8, 'r');                                   // the rocks at the far end
    [[4, 2], [8, 5], [16, 3], [18, 6]].forEach(([x, y]) => put(m, x, y, 'P'));
    return { id: 'beach', w: W, h: H, t: m, name: 'THE BEACH', music: 'island' };
  }
  G.buildMaps = function () { return { camp: buildCamp(), jungle: buildJungle(), clearing: buildClearing(), beach: buildBeach() }; };

  const way = (x, y, to, tx, ty, dir) => ({ x, y, to, tx, ty, dir, sfx: 'move' });
  const WAYS = {
    camp: [way(9, 0, 'jungle', 10, 14, 'up'), way(10, 0, 'jungle', 11, 14, 'up'), way(9, 13, 'beach', 12, 1, 'down'), way(10, 13, 'beach', 13, 1, 'down')],
    jungle: [way(10, 15, 'camp', 9, 1, 'down'), way(11, 15, 'camp', 10, 1, 'down')],
    clearing: [way(0, 4, 'jungle', GAP.x - 1, GAP.y, 'left')],
    beach: [way(12, 0, 'camp', 9, 12, 'up'), way(13, 0, 'camp', 10, 12, 'up')]
  };
  G.WARPS = { camp: WAYS.camp, jungle: WAYS.jungle, clearing: WAYS.clearing, beach: WAYS.beach };

  /* put the world the way the save says it is: the gap, the fallen idol, the backpack on the ground */
  G.syncIsland = function () {
    const f = F(), M = G.maps;
    M.jungle.t[GAP.y][GAP.x] = f.opening ? 'o' : 'B';
    G.WARPS.jungle = WAYS.jungle.concat(f.opening ? [way(GAP.x, GAP.y, 'clearing', 1, 4, 'right')] : []);
    if (f.idol === 1 && f.idolAt) M.clearing.t[f.idolAt[1]][f.idolAt[0]] = 'i';
    if (f.packAt && M[f.packAt.map]) M[f.packAt.map].t[f.packAt.y][f.packAt.x] = f.packAt.under === 'g' ? 'K' : 'k';
  };

  /* ---------------- finding takes effort: stand at a thing and work at it ---------------- */
  let lastKey = null, count = 0, fx = null;
  async function work(x, y, need, word, done) {
    const key = G.mapId + ':' + x + ',' + y;
    if (key !== lastKey) { lastKey = key; count = 0; }          // it has to be the same thing, three times running
    count++;
    fx = { map: G.mapId, x, y, until: G.tick + 16 };
    G.audio.sfx('bump');
    await G.wait(14);
    if (count < need) { G.toast(word + '.'.repeat(count)); return; }
    count = 0; lastKey = null;
    await done();
  }
  G.overlays.push(function drawRustle() {                         // leaves fly out of whatever is being shaken
    if (!fx || fx.map !== G.mapId || G.state.scene !== 'world' || !G.cam || G.tick >= fx.until) return;
    const k = 16 - (fx.until - G.tick), sx = fx.x * 16 - G.cam.x + 8, sy = fx.y * 16 - G.cam.y + 7;
    [[-1, -1], [1, -1], [-1, 0.4], [1, 0.5], [0, -1.3]].forEach(([dx, dy], i) => {
      G.rect(Math.round(sx + dx * (3 + k * 0.6) + ((k + i) & 1)), Math.round(sy + dy * (3 + k * 0.5) + k * 0.15), 2, 1, i % 2 ? C.EM : C.MT);
    });
  });

  /* ---------------- the backpack: a thing in the world ---------------- */
  function inside() {
    const f = F(), l = [];
    if (f.idol === 2) l.push('A hidden immunity idol');
    if (f.coconut) l.push('Coconuts: ' + f.coconut);
    if (f.bamboo) l.push('Bamboo: ' + f.bamboo);
    return l.length ? l.join('\n') : 'Empty, apart from sand.';
  }
  G.packInside = inside;
  const lookInside = () => G.panel('BACKPACK', inside() + '\n\nIt holds what you find. Keep it with you. Leave it lying about and, in the real game, someone may look in it.');
  async function setDown() {
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const clear = typeof ch === 'string' && 'sgpe'.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    F().packAt = { map: G.mapId, x, y, under: ch };
    G.map.t[y][x] = ch === 'g' ? 'K' : 'k';
    G.audio.sfx('move'); G.toast('BACKPACK SET DOWN'); G.unlock('pack');
  }
  async function pickUp(x, y) {
    const i = await G.ask(['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT'], { x: 50, y: 50, w: 90 });
    if (i === 0) { const f = F(); G.map.t[y][x] = f.packAt.under; f.packAt = null; G.audio.sfx('select'); G.toast('BACKPACK ON'); }
    else if (i === 1) await lookInside();
  }
  G.packMenu = async function () {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You left it in ' + ROOM[f.packAt.map] + '.');
    const i = await G.ask(['LOOK INSIDE', 'SET IT DOWN', 'BACK'], { x: 50, y: 50, w: 90 });
    if (i === 0) await lookInside(); else if (i === 1) await setDown();
  };

  /* ---------------- what each kind of thing does when you face it and press the button ---------------- */
  const USE = {
    b: (x, y) => work(x, y, 3, 'RUSTLE', () => say(['Just leaves.', 'A lizard runs out. Nothing else.', 'Leaves, and one annoyed beetle.'][(x + y) % 3])),
    B: (x, y) => work(x, y, 3, 'RUSTLE', async () => {
      F().opening = true; G.syncIsland(); G.audio.sfx('door');
      await say('The branches give way. There is a gap!');
      G.unlock('gap'); G.autosave();
    }),
    O: (x, y) => work(x, y, 3, 'RUSTLE', async () => {
      const f = F(), P = G.player;
      if (f.idol) return say('Only leaves come down now.');
      const spot = [[x + 1, y + 1], [x - 1, y + 1], [x, y + 2]].find(([a, b]) => G.map.t[b][a] === 'g' && !(a === P.tx && b === P.ty));
      f.idol = 1; f.idolAt = spot; G.map.t[spot[1]][spot[0]] = 'i';
      G.audio.sfx('select');
      await say('Something drops out of the branches!');
      G.unlock('tree'); G.autosave();
    }),
    i: async (x, y) => {
      const f = F();
      if (f.packAt) return say('An idol! But your backpack is not with you. You cover it with leaves again.');
      f.idol = 2; f.idolAt = null; G.map.t[y][x] = 'g'; G.audio.sfx('win');
      await say('A hidden immunity idol.');
      await say('You push it deep into your backpack.');
      G.unlock('idol'); G.autosave();
    },
    P: (x, y) => work(x, y, 3, 'SHAKE', async () => {
      const f = F(), key = x + ',' + y;
      if ((f.nuts[key] || 0) >= 2) return say('No more coconuts on this palm.');
      if (f.packAt) return say('A coconut drops and rolls away. Your backpack is not with you.');
      f.nuts[key] = (f.nuts[key] || 0) + 1; f.coconut++; G.audio.sfx('select'); G.toast('COCONUT, INTO THE BACKPACK');
    }),
    m: (x, y) => work(x, y, 3, 'CREAK', async () => {
      const f = F();
      if (f.packAt) return say('A cane comes loose. Your backpack is not with you, so you leave it.');
      if (f.bamboo >= 6) return say('That is all the bamboo you can carry.');
      f.bamboo++; G.audio.sfx('select'); G.toast('BAMBOO, INTO THE BACKPACK');
    }),
    k: pickUp, K: pickUp,
    M: async () => {
      const o = { name: 'TREE MAIL' };
      await say('North of camp the bushes stand in a row.', o);
      await say('All of them alike, but one wears a flower.', o);
      await say('Shake it three times and see.', o);
      if (!F().mail) { F().mail = true; G.unlock('mail'); }
    },
    H: () => say('The shelter. Bamboo and palm. With more bamboo you could build a cot. Not built yet.'),
    f: () => say('The fire. Somebody has to keep it going.'),
    F: () => say('The tribe flag.'),
    t: () => say('A tall tree. Too thick to shake.'),
    w: () => say('The sea. Swimming and diving are not built yet.'),
    W: () => say('The sea. Swimming and diving are not built yet.'),
    r: () => say('The rocks. There may be a way across. Not built yet.')
  };
  /* the engine asks for 'room:x,y'; answer from whatever tile is there now (tiles change as you play) */
  G.OBJECTS = new Proxy({}, { get(own, key) {
    const m = typeof key === 'string' && /^(\w+):(-?\d+),(-?\d+)$/.exec(key);
    if (!m || !G.maps || !G.maps[m[1]]) return undefined;
    const x = +m[2], y = +m[3], row = G.maps[m[1]].t[y], fn = row && USE[row[x]];
    return fn ? () => fn(x, y) : undefined;
  } });

  /* ---------------- people ---------------- */
  async function hostTalk() {
    const o = { name: 'THE HOST' }, f = F();
    if (f.idol === 2) { await say('You found it. Keep it close.', o); await say('Keep your backpack closer.', o); return; }
    await say('Welcome to the test island.', o);
    await say('This is a sketch of a bigger game. One player, for now.', o);
    await say(f.mail ? 'Tree mail gave you a clue. Go and use it.' : 'Tree mail is by the shelter. Read it.', o);
  }
  async function crewTalk() {
    const o = { name: 'CREW' };
    await say('I am production. Pretend I am not here.', o);
    await say('One of us is in every chat. It is a show, after all.', o);
  }
  G.NPC_DEFS = [
    { id: 'host', map: 'camp', x: 13, y: 4, dir: 'down', style: 'host', talk: hostTalk },
    { id: 'crew', map: 'camp', x: 4,  y: 5, dir: 'down', style: 'crew', talk: crewTalk }
  ];

  /* ---------------- journal and goal ---------------- */
  G.JOURNAL = [
    { id: 'mail', title: 'Tree mail', text: 'A clue, left where the whole tribe can read it. In the real game tree mail can hide a clue to an idol, and you answer in your confessional.' },
    { id: 'gap', title: 'The gap', text: 'A secret way through the bushes into a room of jungle nobody told you about. The island is made of rooms, and some of them have to be found.' },
    { id: 'tree', title: 'The old tree', text: 'It took three shakes. Finding is meant to take effort and time, and to be seen by anyone standing near. Nothing is ever found by bumping into it.' },
    { id: 'idol', title: 'The idol', text: 'A hidden immunity idol. In the real game production hides it on the map and chooses the rule for finding it, and the rule can be different every time.' },
    { id: 'pack', title: 'The backpack', text: 'It is a thing in the world, not a menu. Set it down and it stays there. What you find only goes in if it is with you. In the real game somebody else could look inside.' }
  ];
  G.goalText = function (f) {
    if (!f.mail) return 'Read the tree mail by the shelter at camp.';
    if (!f.opening) return 'Tree mail spoke of a row of bushes north of camp, and one that is not like the others.';
    if (f.idol === 0) return 'A hidden clearing. Something may be up in the old tree.';
    if (f.idol === 1) return 'Pick up what fell out of the tree. You need your backpack with you.';
    return 'You hold the idol. Try setting your backpack down from the menu and walking off. Shake a palm on the beach for coconuts.';
  };
})();
