/* data.js - STORY (Survivor test island), sketch 2. A first walkable sketch of Tom's Survivor-style game:
   four rooms, a clue in tree mail, a hidden way through the bushes, an idol that takes effort to find,
   and a backpack you carry, set down and must keep track of. One player. No production screens, no
   online play and no Discord yet. The full vision is in stories/survivor/DESIGN.md.

   Ideas from that page that are tried here for real:
     - FINDING TAKES EFFORT. Nothing is found by bumping into it. You stand at a thing and work at it
       (three shakes of a bush, three pulls of bamboo) before it gives anything up.
     - THE BACKPACK IS A THING IN THE WORLD, not a menu. You wear it on your back. What you find goes in it
       only if it is with you.
     - THINGS FALL TO THE GROUND. A coconut shaken loose drops, bounces and lies there. Walk over it to
       collect it.
     - ANGLES. The island is not all square corners: trails, the shore and the edge of the jungle run on
       a slant, and you can walk on a slant too (two arrow keys, or the stick at 45 degrees). */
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
  G.SOLID = new Set('#tbBOmPwvWrHfMF'.split(''));
  G.ENCOUNTER = new Set();

  /* The hero with the backpack on: the same person (buff and all) with the pack drawn on top. All of it shows from
     behind, its side from the side, only the straps from the front. It is a style of its own so the engine's sprite
     store keeps both looks. (Kept apart from the styles above on purpose; it can become a named add-on later.) */
  function withPack(p, dir, f, o) {
    (G.STYLES.you.draw || G.drawDetailed)(p, dir, f, o);
    if (dir === 'up') { p.rect(4, 7, 8, 7, C.IN); p.rect(5, 8, 6, 5, C.AM); p.rect(5, 8, 6, 1, C.BT); p.rect(6, 10, 4, 2, C.WN); p.px(7, 10, C.BT); p.px(8, 10, C.BT); }
    else if (dir === 'down') { p.rect(6, 7, 1, 3, C.WN); p.rect(9, 7, 1, 3, C.WN); p.px(3, 8, C.IN); p.px(12, 8, C.IN); p.rect(3, 9, 1, 2, C.AM); p.rect(12, 9, 1, 2, C.AM); p.px(3, 11, C.IN); p.px(12, 11, C.IN); }
    else { const x = dir === 'left' ? 11 : 2, in1 = dir === 'left' ? x : x + 1; p.rect(x, 7, 3, 7, C.IN); p.rect(in1, 8, 2, 5, C.AM); p.rect(in1, 8, 2, 1, C.BT); p.rect(dir === 'left' ? 9 : 6, 7, 1, 2, C.WN); }
  }
  G.STYLES.you_pack = Object.assign({}, G.STYLES.you, { id: 'you_pack', draw: withPack });
  const ROOM = { camp: 'camp', jungle: 'the jungle', clearing: 'the clearing', beach: 'the beach' };

  /* ---------------- the four rooms ---------------- */
  function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  function fill(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  function put(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
  function ring(m, w, h) { fill(m, 0, 0, w, 1, '#'); fill(m, 0, h - 1, w, 1, '#'); fill(m, 0, 0, 1, h, '#'); fill(m, w - 1, 0, 1, h, '#'); }

  /* ---- angles: a tile cut corner to corner, half one ground and half another (G.angleTile in src/gfx.js) ---- */
  const RIM = { '#': C.IN, w: C.CR, W: C.SK, r: C.IN };          // the line drawn along a cut into this ground
  const PLAIN = 'sgpe';                                          // open ground
  function half(m, x, y, b, corner) {                            // the tile keeps its ground; the half nearest that corner becomes b
    const a = m[y] && m[y][x];
    if (typeof a !== 'string' || a.length !== 1 || a === b) return;
    const id = G.angleTile(a, b, corner, RIM[b] != null ? RIM[b] : RIM[a]);
    if (!PLAIN.includes(a) || '#rW'.includes(b)) G.SOLID.add(id);   // half jungle or half rock blocks the way; half shallow water you can wade
    m[y][x] = id;
  }
  /* thicken the jungle into one corner of a room and cut it on a slant: which is 'nw', 'ne', 'sw' or 'se' */
  function corner(m, W, H, which, n) {
    const sx = which[1] === 'w' ? 1 : -1, sy = which[0] === 'n' ? 1 : -1, x0 = sx > 0 ? 1 : W - 2, y0 = sy > 0 ? 1 : H - 2;
    for (let j = 0; j < n; j++) for (let i = 0; i + j < n; i++) {
      const x = x0 + i * sx, y = y0 + j * sy;
      if (i + j < n - 1) m[y][x] = '#'; else half(m, x, y, '#', which);
    }
  }
  /* a trail on a slant: len tiles going down the map from x,y, to the right (sx 1) or to the left (sx -1) */
  function slantTrail(m, x, y, len, sx) {
    for (let i = 0; i < len; i++) {
      const cx = x + i * sx, cy = y + i;
      if (m[cy] && PLAIN.includes(m[cy][cx])) m[cy][cx] = 'p';
      half(m, cx + sx, cy, 'p', sx > 0 ? 'sw' : 'se');
      half(m, cx - sx, cy, 'p', sx > 0 ? 'ne' : 'nw');
    }
  }
  /* a shore on a slant. line[x] is how far down the first ground reaches at the left edge of column x (so it has
     one more entry than the room is wide) and may change by one, up or down, from one column to the next.
     grounds are laid from the top down; depth[k] is how many tiles further down ground k+1 gives way to the next. */
  function shore(m, W, H, line, grounds, depth) {
    for (let x = 0; x < W; x++) {
      const l = line[x], r = line[x + 1], top = Math.min(l, r);
      for (let y = 0; y < H; y++) {
        if (m[y][x] !== grounds[0]) continue;
        let k = 0, cut = null;
        depth.forEach((d, i) => {
          if (y > top + d || (l === r && y === top + d)) k = i + 1;
          else if (y === top + d) cut = [i, r > l ? 'sw' : 'se'];
        });
        if (cut) { m[y][x] = grounds[cut[0]]; half(m, x, y, grounds[cut[0] + 1], cut[1]); }
        else m[y][x] = grounds[k];
      }
    }
  }

  function buildCamp() {
    const W = 20, H = 14, m = grid(W, H, 's'); ring(m, W, H);
    corner(m, W, H, 'nw', 2); corner(m, W, H, 'ne', 2); corner(m, W, H, 'sw', 3); corner(m, W, H, 'se', 3);
    fill(m, 9, 0, 2, 6, 'p');                                    // the way north, into the jungle
    fill(m, 9, 9, 2, 5, 'p');                                    // the way south, down to the beach
    fill(m, 8, 6, 4, 3, 'p');                                    // worn ground round the fire, its corners cut
    half(m, 8, 8, 's', 'sw'); half(m, 11, 8, 's', 'se');
    slantTrail(m, 6, 4, 2, 1);                                   // a trail on a slant from the fire up to tree mail
    slantTrail(m, 13, 4, 2, -1);                                 // and one up to the host by the flag
    fill(m, 3, 2, 3, 2, 'H');                                    // the shelter
    put(m, 6, 3, 'M');                                           // tree mail
    put(m, 10, 7, 'f');                                          // the fire
    put(m, 14, 3, 'F');                                          // the tribe flag
    [[16, 9], [2, 9], [17, 2]].forEach(([x, y]) => put(m, x, y, 'P'));
    return { id: 'camp', w: W, h: H, t: m, name: 'CAMP', music: 'island' };
  }
  const GAP = { x: 19, y: 8 };                                   // the bush that is not like the others
  function buildJungle() {
    const W = 22, H = 16, m = grid(W, H, 'g'); ring(m, W, H);
    fill(m, 20, 1, 1, 14, '#');                                  // thick jungle behind the green wall
    fill(m, 19, 3, 1, 10, 'b');                                  // the green wall: a neat row of bushes
    put(m, GAP.x, GAP.y, 'B');
    corner(m, W, H, 'nw', 2); corner(m, W, H, 'sw', 2);
    put(m, 19, 1, '#'); half(m, 18, 1, '#', 'ne'); half(m, 19, 2, '#', 'ne');
    put(m, 19, 14, '#'); half(m, 18, 14, '#', 'se'); half(m, 19, 13, '#', 'se');
    fill(m, 10, 11, 2, 5, 'p');                                  // the trail in from camp
    slantTrail(m, 6, 7, 4, 1);                                   // it forks: one arm on a slant up to the left...
    fill(m, 6, 4, 1, 3, 'p');                                    // ...then north to the bamboo
    put(m, 5, 7, 'g');                                           // (the trail turns north here, so its outer edge stays straight)
    slantTrail(m, 14, 8, 3, -1);                                 // ...and one arm up to the right...
    fill(m, 15, 8, 4, 1, 'p');                                   // ...then east along the green wall
    [[2, 2], [5, 2], [9, 2], [13, 2], [16, 3], [3, 6], [9, 5], [12, 5], [15, 6], [2, 11], [6, 12], [14, 12], [17, 12], [4, 13], [8, 13], [13, 6]].forEach(([x, y]) => put(m, x, y, 't'));
    [[4, 4], [11, 3], [14, 4], [10, 7], [3, 10], [16, 10], [7, 11], [13, 12], [15, 11], [2, 8], [17, 5]].forEach(([x, y]) => put(m, x, y, 'b'));
    put(m, 7, 3, 'm'); put(m, 8, 3, 'm');                        // bamboo
    return { id: 'jungle', w: W, h: H, t: m, name: 'THE JUNGLE', music: 'island' };
  }
  const OLD_TREE = { x: 6, y: 3 };
  function buildClearing() {
    const W = 10, H = 8, m = grid(W, H, 'g'); ring(m, W, H);
    ['nw', 'ne', 'sw', 'se'].forEach(c => corner(m, W, H, c, 2));
    put(m, 0, 4, 'o');                                           // the gap, seen from this side
    put(m, OLD_TREE.x, OLD_TREE.y, 'O');
    [[3, 2], [6, 6], [3, 5]].forEach(([x, y]) => put(m, x, y, 'b'));
    return { id: 'clearing', w: W, h: H, t: m, name: 'A HIDDEN CLEARING', music: 'island' };
  }
  function buildBeach() {
    const W = 26, H = 14, m = grid(W, H, 's');
    /* the shore runs on a slant: a bay bites into the sand in the middle of the beach */
    const line = []; for (let x = 0; x <= W; x++) line.push(x <= 5 ? 9 : x <= 8 ? 14 - x : x <= 15 ? 6 : x <= 18 ? x - 9 : 9);
    shore(m, W, H, line, ['s', 'e', 'w', 'W'], [0, 1, 3]);
    for (let x = 0; x < W; x++) for (let y = 1; y < H; y++) if (m[y][x] === 'w' && m[y - 1][x] === 'e') m[y][x] = 'v';   // foam where a level shore meets the sea
    fill(m, 0, 0, W, 1, '#'); for (let y = 1; y < H; y++) [0, W - 1].forEach(x => { if (PLAIN.includes(m[y][x]) || m[y][x].length > 1) m[y][x] = '#'; });
    corner(m, W, H, 'nw', 2);
    fill(m, 12, 0, 2, 3, 'p'); half(m, 11, 2, 'p', 'se'); half(m, 14, 2, 'p', 'sw');     // the way back up to camp, widening onto the sand
    fill(m, 21, 1, 4, 10, 'r'); put(m, 21, 1, 's'); half(m, 21, 1, 'r', 'se'); put(m, 21, 10, 'v'); half(m, 21, 10, 'r', 'ne');   // the rocks at the far end
    [[4, 2], [8, 4], [16, 3], [18, 6]].forEach(([x, y]) => put(m, x, y, 'P'));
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

  /* ---------------- things lying on the ground ---------------- */
  /* A thing on the ground is part of the map: its tile is the ground it lies on plus the thing ('s+coconut').
     The picture is put together the first time it is needed. Where things lie is kept in the save (flags.ground),
     so the world can be put back exactly. Only the backpack blocks the way; the rest you walk over. */
  const SHADE = { s: C.PE, g: C.EM, p: C.AM, e: C.AM };
  function lying(base, item) {
    const id = base + '+' + item;
    if (!G.tiles[id]) {
      const t = G.makeCanvas(16, 16);
      t.x.drawImage(G.tiles[base], 0, 0);
      t.p.rect(4, 13, 8, 1, SHADE[base] == null ? C.IN : SHADE[base]);          // a little shadow
      t.x.drawImage(G.itemIcon(item), 4, 5);
      G.tiles[id] = t.c;
    }
    if (item === 'pack') G.SOLID.add(id);
    return id;
  }
  const lyingAt = (map, x, y) => {
    const row = G.maps[map] && G.maps[map].t[y], t = row && row[x], i = typeof t === 'string' ? t.indexOf('+') : -1;
    return i < 0 ? null : { base: t.slice(0, i), item: t.slice(i + 1) };
  };
  function lay(map, x, y, item) { const t = G.maps[map].t; if (PLAIN.includes(t[y][x])) t[y][x] = lying(t[y][x], item); }
  function lift(map, x, y) { const l = lyingAt(map, x, y); if (l) G.maps[map].t[y][x] = l.base; return l; }

  /* put the world the way the save says it is: the gap, what lies on the ground, the backpack worn or set down */
  G.syncIsland = function () {
    const f = F(), M = G.maps;
    M.jungle.t[GAP.y][GAP.x] = f.opening ? 'o' : 'B';
    G.WARPS.jungle = WAYS.jungle.concat(f.opening ? [way(GAP.x, GAP.y, 'clearing', 1, 4, 'right')] : []);
    if (!Array.isArray(f.ground)) f.ground = [];
    if (f.idol === 1 && f.idolAt && !f.ground.some(g => g.item === 'idol')) f.ground.push({ map: 'clearing', x: f.idolAt[0], y: f.idolAt[1], item: 'idol' });   // a save from before things lay on the ground
    Object.keys(M).forEach(id => M[id].t.forEach((row, y) => row.forEach((t, x) => { if (lyingAt(id, x, y)) lift(id, x, y); })));
    f.ground = f.ground.filter(g => M[g.map] && M[g.map].t[g.y] && PLAIN.includes(M[g.map].t[g.y][g.x]));
    f.ground.forEach(g => lay(g.map, g.x, g.y, g.item));
    if (f.packAt && M[f.packAt.map]) { const t = M[f.packAt.map].t, a = f.packAt; if (PLAIN.includes(t[a.y][a.x])) t[a.y][a.x] = lying(t[a.y][a.x], 'pack'); else f.packAt = null; }
    wear();
  };
  function wear() { if (G.player) G.player.style = F().packAt ? G.STYLES.you : G.STYLES.you_pack; }   // the backpack shows on your back while you have it

  /* a thing drops from x,y (a tree, say), falls to clear ground close by, bounces and lies there */
  let fall = null;
  function landing(x, y) {
    const P = G.player, t = G.map.t;
    for (let r = 1; r <= 2; r++) {
      const spots = [];
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r || !t[j] || !PLAIN.includes(t[j][i])) continue;
        if ((i === P.tx && j === P.ty) || G.npcs.some(n => n.map === G.mapId && n.tx === i && n.ty === j)) continue;
        if ((G.WARPS[G.mapId] || []).some(w => w.x === i && w.y === j)) continue;
        spots.push([i, j]);
      }
      if (spots.length) return spots[Math.floor(Math.random() * spots.length)];
    }
    return null;
  }
  async function drop(item, x, y) {
    const spot = landing(x, y);
    if (!spot) return null;
    const AIR = 16, BOUNCE = 10;
    fall = { map: G.mapId, item, x0: x * 16 + 4, y0: y * 16, x1: spot[0] * 16 + 4, y1: spot[1] * 16 + 5, t0: G.tick, air: AIR, bounce: BOUNCE };
    await G.wait(AIR); G.audio.sfx('bump');
    await G.wait(BOUNCE);
    fall = null;
    F().ground.push({ map: G.mapId, x: spot[0], y: spot[1], item });
    lay(G.mapId, spot[0], spot[1], item);
    return spot;
  }
  G.overlays.push(function drawFall() {
    if (!fall || fall.map !== G.mapId || G.state.scene !== 'world' || !G.cam) return;
    const k = G.tick - fall.t0;
    let x, y;
    if (k < fall.air) { const u = k / fall.air; x = fall.x0 + (fall.x1 - fall.x0) * u; y = fall.y0 + (fall.y1 - fall.y0) * u * u - Math.sin(u * Math.PI) * 5; }   // out and down, faster as it falls
    else { const u = Math.min(1, (k - fall.air) / fall.bounce); x = fall.x1; y = fall.y1 - Math.sin(u * Math.PI) * 4; }                                       // one small bounce
    G.ctx.drawImage(G.itemIcon(fall.item), Math.round(x - G.cam.x), Math.round(y - G.cam.y));
  });

  /* collecting: walk over a thing (or face it and press the button). It goes into the backpack, if the backpack is
     with you. Returns a little scene to play, or nothing. */
  const WORD = { coconut: 'COCONUT', bamboo: 'BAMBOO', idol: 'IDOL' };
  function collect(x, y, walked) {
    const f = F(), l = lyingAt(G.mapId, x, y);
    if (!l || l.item === 'pack') return null;
    if (f.packAt) {
      if (l.item === 'idol' && !walked) return () => say('An idol! But your backpack is not with you. You cover it with leaves again.');
      G.toast('NO BACKPACK. IT STAYS.'); return null;
    }
    if (l.item === 'bamboo' && f.bamboo >= 6) { G.toast('NO ROOM FOR MORE BAMBOO'); return null; }
    lift(G.mapId, x, y);
    f.ground = f.ground.filter(g => !(g.map === G.mapId && g.x === x && g.y === y));
    if (l.item === 'idol') {
      f.idol = 2; f.idolAt = null; G.audio.sfx('win');
      return async () => { await say('A hidden immunity idol.'); await say('You push it deep into your backpack.'); G.unlock('idol'); G.autosave(); };
    }
    f[l.item]++; G.audio.sfx('select'); G.toast(WORD[l.item] + ' +1');
    return null;
  }
  G.islandStep = function () { const P = G.player, scene = collect(P.tx, P.ty, true); if (scene) G.runScript(scene); return !!scene; };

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
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    F().packAt = { map: G.mapId, x, y };
    lay(G.mapId, x, y, 'pack'); wear();
    G.audio.sfx('move'); G.toast('BACKPACK SET DOWN'); G.unlock('pack');
  }
  async function pickUp(x, y) {
    const i = await G.ask(['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT'], { x: 50, y: 50, w: 90 });
    if (i === 0) { lift(G.mapId, x, y); F().packAt = null; wear(); G.audio.sfx('select'); G.toast('BACKPACK ON'); }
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
      const f = F();
      if (f.idol) return say('Only leaves come down now.');
      const spot = await drop('idol', x, y);
      if (!spot) return say('Something is caught up there. Clear the ground round the tree.');
      f.idol = 1; f.idolAt = spot;
      await say('Something drops out of the branches!');
      G.unlock('tree'); G.autosave();
    }),
    P: (x, y) => work(x, y, 3, 'SHAKE', async () => {
      const f = F(), key = G.mapId + ':' + x + ',' + y;
      if ((f.nuts[key] || 0) >= 2) return say('No more coconuts on this palm.');
      if (!await drop('coconut', x, y)) return say('Nothing falls. Pick up what is lying round the palm first.');
      f.nuts[key] = (f.nuts[key] || 0) + 1;
    }),
    m: (x, y) => work(x, y, 3, 'CREAK', async () => {
      if (!await drop('bamboo', x, y)) return say('The cane will not come free. Pick up what is lying about first.');
    }),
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
    v: () => say('The sea. Swimming and diving are not built yet.'),
    W: () => say('The sea. Swimming and diving are not built yet.'),
    r: () => say('The rocks. There may be a way across. Not built yet.')
  };
  /* the engine asks for 'room:x,y'; answer from whatever tile is there now (tiles change as you play) */
  G.OBJECTS = new Proxy({}, { get(own, key) {
    const m = typeof key === 'string' && /^(\w+):(-?\d+),(-?\d+)$/.exec(key);
    if (!m || !G.maps || !G.maps[m[1]]) return undefined;
    const x = +m[2], y = +m[3], row = G.maps[m[1]].t[y], l = lyingAt(m[1], x, y);
    if (l) return l.item === 'pack' ? () => pickUp(x, y) : async () => { const scene = collect(x, y, false); if (scene) await scene(); };   // a thing lying on the ground
    const fn = row && USE[row[x]];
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
    { id: 'host', map: 'camp', x: 13, y: 3, dir: 'down', style: 'host', talk: hostTalk },
    { id: 'crew', map: 'camp', x: 4,  y: 5, dir: 'down', style: 'crew', talk: crewTalk }
  ];

  /* ---------------- journal and goal ---------------- */
  G.JOURNAL = [
    { id: 'mail', title: 'Tree mail', text: 'A clue, left where the whole tribe can read it. In the real game tree mail can hide a clue to an idol, and you answer in your confessional.' },
    { id: 'gap', title: 'The gap', text: 'A secret way through the bushes into a room of jungle nobody told you about. The island is made of rooms, and some of them have to be found.' },
    { id: 'tree', title: 'The old tree', text: 'It took three shakes. Finding is meant to take effort and time, and to be seen by anyone standing near. Nothing is ever found by bumping into it.' },
    { id: 'idol', title: 'The idol', text: 'A hidden immunity idol. In the real game production hides it on the map and chooses the rule for finding it, and the rule can be different every time.' },
    { id: 'pack', title: 'The backpack', text: 'It is a thing in the world, not a menu. You wear it on your back. Set it down and it stays there. What you find only goes in if it is with you. In the real game somebody else could look inside.' }
  ];
  G.goalText = function (f) {
    if (!f.mail) return 'Read the tree mail by the shelter at camp.';
    if (!f.opening) return 'Tree mail spoke of a row of bushes north of camp, and one that is not like the others.';
    if (f.idol === 0) return 'A hidden clearing. Something may be up in the old tree.';
    if (f.idol === 1) return 'Pick up what fell out of the tree. You need your backpack with you.';
    return 'You hold the idol. Try setting your backpack down from the menu and walking off. Shake a palm on the beach: the coconut falls, and you walk over it to collect it.';
  };
})();
