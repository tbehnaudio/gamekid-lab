/* data.js - STORY (Survivor test island), sketch 2. A first walkable sketch of Tom's Survivor-style game:
   four rooms, a clue in tree mail, a hidden way through the bushes, an idol that takes effort to find,
   and a backpack you carry, set down and must keep track of. One player. No production screens, no
   online play and no Discord yet. The full vision is in stories/survivor/DESIGN.md.

   Ideas from that page that are tried here for real:
     - FINDING TAKES EFFORT. Nothing is found by bumping into it. You stand at a thing and work at it
       (three shakes of a bush, three pulls of bamboo) before it gives anything up.
     - THE BACKPACK IS A THING IN THE WORLD, not a menu. You wear it on your back. What you find goes in it
       only if it is with you.
     - THINGS FALL TO THE GROUND. A coconut shaken loose drops, bounces and lies there, and it is in the way
       until you pick it up: face it and reach for it (A2, or A). Picking up by walking into a thing is kept
       as a switch for each kind of thing (WALK_OVER below); nothing uses it right now.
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
  /* the hero wears a buff: a band of the tribe's color round the head. The buff is one of the shared clothes now (src/templates.js) */
  G.STYLES = {
    you:  { id: 'you',  cloth: C.SK, hair: C.WN, legs: C.IN, addons: [['buff', C.RB]] },
    host: { id: 'host', cloth: C.SA, hair: C.WN, legs: C.AM, trim: C.WN },
    crew: { id: 'crew', cloth: C.AY, hair: C.IN, legs: C.IN }
  };

  /* ---------------- tiles ---------------- */
  const HUT = [0, 1, 2, 3, 4, 5].map(k => 'H' + k), BURE = [0, 1, 2, 3, 4, 5].map(k => 'Hb' + k);   // the six tiles of the shelter, and of a village house (story_art.js)
  G.SOLID = new Set('#tbBOmPwvWrHfMFXSLRKDVANC'.split('').concat(['vs', 'vw', 've', 'Pg', 'Vg', 'Tv', 'Tb', 'Tl', 'rk'], HUT, BURE));   // Pg Vg Tv Tb Tl rk: the real set's own plants and rock (story_art.js)
  G.ENCOUNTER = new Set();
  /* for the iso view (src/engine_draw.js): which tiles are things standing on some ground, and which are blocks with height */
  G.STANDING = { t: 'g', b: 'g', B: 'g', O: 'g', m: 'g', A: 'g', P: 's', V: 's', M: 's', F: 's', S: 's', r: 's', f: 'p', X: 'p', D: 'w', N: 'g' };
  G.BLOCKS = { '#': { h: 13, side: 'leaves' }, C: { h: 15, side: 'rock' }, H: G.SURVIVOR_HUTS.shelter };                       // thick jungle: a wall of leaves. Huts are buildings: what they are made of is in story_art.js
  HUT.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.shelter; }); BURE.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.bure; });

  /* The backpack, worn: a named add-on on the shared person template, so anyone can wear one. All of it shows from
     behind, its side from the side, only the straps from the front. The hero with it on is a style of its own
     (you_pack) so the sprite store keeps both looks. */
  G.addAddon('backpack', function (p, dir, f, m) {
    const y = m.bodyY;                                           // the shoulders
    if (dir === 'up') { p.rect(4, y, 8, 7, C.IN); p.rect(5, y + 1, 6, 5, C.AM); p.rect(5, y + 1, 6, 1, C.BT); p.rect(6, y + 3, 4, 2, C.WN); p.rect(7, y + 3, 2, 1, C.BT); }
    else if (dir === 'down') { p.rect(6, y, 1, 3, C.WN); p.rect(9, y, 1, 3, C.WN); [3, 12].forEach(x => { p.px(x, y + 1, C.IN); p.rect(x, y + 2, 1, 2, C.AM); p.px(x, y + 4, C.IN); }); }
    else { const x = dir === 'left' ? 11 : 2, inner = dir === 'left' ? x : x + 1; p.rect(x, y, 3, 7, C.IN); p.rect(inner, y + 1, 2, 5, C.AM); p.rect(inner, y + 1, 2, 1, C.BT); p.rect(dir === 'left' ? 9 : 6, y, 1, 2, C.WN); }
  });
  G.STYLES.you_pack = Object.assign({}, G.STYLES.you, { id: 'you_pack', addons: G.STYLES.you.addons.concat(['backpack']) });
  /* The boat (the real set: world.js, "the boat you ride"). A small open boat drawn round the person, who sits in
     it: an add-on like the backpack, so anyone can be put in one. Hull in the tribe's wood, a pale rim, a dark keel line. */
  G.addAddon('boat', function (p, dir, f, m) {
    const y = m.bodyY + 4, bob = f ? 1 : 0;                      // the hull covers him from the waist down; it rocks a dot as he moves
    if (dir === 'left' || dir === 'right') {
      p.rect(1, y + bob, 14, 5, C.IN); p.rect(2, y + bob, 12, 4, C.AM); p.rect(1, y + bob, 14, 1, C.BT); p.rect(3, y + 3 + bob, 10, 1, C.WN);
      const bow = dir === 'left' ? 0 : 15; p.rect(bow, y + bob, 1, 2, C.IN); p.px(dir === 'left' ? 1 : 14, y + 4 + bob, C.SK);
      p.rect(dir === 'left' ? 13 : 2, y - 2 + bob, 1, 3, C.WN);                                   // the tiller at the stern
    } else {
      p.rect(3, y + bob, 10, 6, C.IN); p.rect(4, y + bob, 8, 5, C.AM); p.rect(3, y + bob, 10, 1, C.BT); p.rect(5, y + 4 + bob, 6, 1, C.WN);
      if (dir === 'down') { p.rect(6, y + 6 + bob, 4, 1, C.IN); p.px(4, y + 5 + bob, C.SK); p.px(11, y + 5 + bob, C.SK); } else p.rect(6, y - 1 + bob, 4, 1, C.IN);   // the bow
    }
  });
  ['you', 'you_pack'].forEach(k => { G.STYLES[k + '_boat'] = Object.assign({}, G.STYLES[k], { id: k + '_boat', addons: G.STYLES[k].addons.concat(['boat']) }); });
  const ROOM = { camp: 'camp', jungle: 'the jungle', clearing: 'the clearing', beach: 'the beach', world: 'a spot out on the island' };

  /* ---------------- the four rooms ---------------- */
  function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  function fill(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  function put(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
  function ring(m, w, h) { fill(m, 0, 0, w, 1, '#'); fill(m, 0, h - 1, w, 1, '#'); fill(m, 0, 0, 1, h, '#'); fill(m, w - 1, 0, 1, h, '#'); }

  /* ---- angles: a tile cut corner to corner, half one ground and half another (G.angleTile in src/gfx.js) ---- */
  const RIM = { '#': C.IN, w: C.CR, L: C.SK, W: C.TL, r: C.IN };          // the line drawn along a cut into this ground
  const PLAIN = 'sgpeqyG';                                       // open ground (q marsh, y flower meadow and G reeds are out on the big island)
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
    HUT.forEach((id, k) => put(m, 3 + k % 3, 2 + Math.floor(k / 3), id));   // the shelter: one hut over 3 tiles by 2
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
     so the world can be put back exactly. They block the way until picked up, except the sleeping mat and any kind in WALK_OVER. */
  const SHADE = { s: C.PE, g: C.EM, p: C.AM, e: C.AM };
  /* big things the production crew can place, to hide something in: the word you see while you work at one */
  const KIND = { bush: 'RUSTLE', fern: 'RUSTLE', rock: 'HEAVE', log: 'ROLL', mound: 'DIG' };
  G.ISLAND_KINDS = KIND;
  /* The kinds of thing that are picked up by WALKING INTO them (they lie flat; stepping on one collects it, as every small thing
     used to). The mechanic is kept whole; Survivor uses it for nothing right now. Put a kind here, e.g. ['coconut'], to use it. */
  const WALK_OVER = [];
  function lying(base, item) {
    const id = base + '+' + item;
    if (!G.tiles[id]) {
      const t = G.makeCanvas(16, 16), big = G.ISLAND_ART[item];
      t.x.drawImage(G.tiles[base], 0, 0);
      if (big) big(t.p);                                                         // a whole-tile picture (a plant, a rock, the sleeping mat)
      else { t.p.rect(4, 13, 8, 1, SHADE[base] == null ? C.IN : SHADE[base]); t.x.drawImage(G.itemIcon(item), 4, 5); }   // a small thing and its shadow
      G.tiles[id] = t.c;
    }
    if (item !== 'mat' && WALK_OVER.indexOf(item) < 0) G.SOLID.add(id);          // a thing on the ground blocks the way until it is picked up, unless its kind is picked up by walking into it
    if (item !== 'mat') G.STANDING[id] = base;                                   // in the iso view it stands on its ground (the mat lies flat)
    return id;
  }
  const lyingAt = (map, x, y) => {
    const row = G.maps[map] && G.maps[map].t[y], t = row && row[x], i = typeof t === 'string' ? t.indexOf('+') : -1;
    return i < 0 ? null : { base: t.slice(0, i), item: t.slice(i + 1) };
  };
  function lay(map, x, y, item) { const t = G.maps[map].t; if (PLAIN.includes(t[y][x])) t[y][x] = lying(t[y][x], item); }
  function lift(map, x, y) { const l = lyingAt(map, x, y); if (l) G.maps[map].t[y][x] = l.base; return l; }

  /* A place is { map, x, y }. In the hand-made rooms that is simply the room and the tile. The big island
     (world.js) is one huge map shown as many overlapping rooms, so out there a place is { map: 'world', x, y }
     in whole-island tiles, and the same place can be in several rooms at once. world.js swaps in its own
     where() and rooms(), and adds step() and sync(). */
  const ISLAND = G.ISLAND = {
    where: (map, x, y) => ({ map, x, y }),
    rooms: p => (G.maps[p.map] ? [[p.map, p.x, p.y]] : []),
    PLAIN, half, lay, way, walkOver: WALK_OVER,
    kinds: KIND, things: () => crew.things                       // what the crew has placed (world.js lays it in new rooms)
  };
  const layAt = (p, item) => ISLAND.rooms(p).forEach(r => lay(r[0], r[1], r[2], item));
  const liftAt = p => ISLAND.rooms(p).forEach(r => lift(r[0], r[1], r[2]));
  const same = (a, b) => a.map === b.map && a.x === b.x && a.y === b.y;

  /* put the world the way the save says it is: the gap, what lies on the ground, the backpack worn or set down */
  G.syncIsland = function () {
    const f = F(), M = G.maps;
    if (ISLAND.sync) ISLAND.sync();                               // the big island builds the rooms it needs right now
    M.jungle.t[GAP.y][GAP.x] = f.opening ? 'o' : 'B';
    G.WARPS.jungle = WAYS.jungle.concat(f.opening ? [way(GAP.x, GAP.y, 'clearing', 1, 4, 'right')] : []);
    if (!Array.isArray(f.ground)) f.ground = [];
    if (f.idol === 1 && f.idolAt && !f.ground.some(g => g.item === 'idol')) f.ground.push({ map: 'clearing', x: f.idolAt[0], y: f.idolAt[1], item: 'idol' });   // a save from before things lay on the ground
    Object.keys(M).forEach(id => M[id].t.forEach((row, y) => row.forEach((t, x) => { if (lyingAt(id, x, y)) lift(id, x, y); })));
    f.ground = f.ground.filter(g => g.map === 'world' || (M[g.map] && M[g.map].t[g.y] && PLAIN.includes(M[g.map].t[g.y][g.x])));
    f.ground.forEach(g => layAt(g, g.item));
    if (f.packAt && f.packAt.map !== 'world' && !(M[f.packAt.map] && PLAIN.includes(M[f.packAt.map].t[f.packAt.y][f.packAt.x]))) f.packAt = null;
    if (f.packAt) layAt(f.packAt, 'pack');
    if (f.matAt) lay('camp', f.matAt.x, f.matAt.y, 'mat');
    crew.things.forEach(c => { if (KIND[c.kind]) layAt(c, c.kind); });   // what the crew has placed, in the hand-made rooms or out on the island
    G.setView(f.view === 'iso' ? 'iso' : 'top');                    // the view this player chose (MENU > VIEW)
    wear();
  };
  G.flipView = function () {                                      // top-down or iso: the same island either way
    const f = F(); f.view = G.isIso() ? 'top' : 'iso'; G.setView(f.view);
    G.audio.sfx('select'); G.toast(f.view === 'iso' ? 'ISO VIEW' : 'TOP-DOWN VIEW');
  };

  /* ---------------- the production crew's hand ---------------- */
  /* The crew view (survivor_crew.html) places things on the island and hides things in them. Until there is a
     server, the two pages talk inside one browser: the crew's list is kept in the browser's storage, and a
     message tells the other page to look again. The game tells the crew view where the hero is. */
  const CREW_KEY = 'survivor-crew-v1';
  let crew = { things: [] }, lastSent = '', joining = null;
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  function crewLoad() {
    try { const c = JSON.parse(localStorage.getItem(CREW_KEY) || 'null'); crew = (c && Array.isArray(c.things)) ? c : { things: [] }; } catch (e) { crew = { things: [] }; }
  }
  function crewSave() { try { localStorage.setItem(CREW_KEY, JSON.stringify(crew)); } catch (e) { /* no storage: nothing to share */ } if (chan) chan.postMessage({ t: 'crew', crew }); }
  const crewAt = (map, x, y) => { const p = ISLAND.where(map, x, y); return crew.things.find(c => same(c, p)); };
  const hidden = c => c && c.holds && !c.found;
  crewLoad();
  if (chan) chan.onmessage = e => {
    const d = e.data || {};
    if (d.t === 'crew') {                                        // the list travels in the message: storage can lag behind it
      if (d.crew && Array.isArray(d.crew.things)) crew = d.crew; else crewLoad();
      if (G.maps && G.S) G.syncIsland();
    }
    else if (d.t === 'hello') lastSent = '';                     // a crew view has just opened: tell it where the hero is
    else if (d.t === 'goto' && ISLAND.go) ISLAND.go(d.to);
    else if (d.t === 'join') joining = { me: d.me || null };     // the host began a season, or the player picked who to be: step in as them (done when the game is free)       // the host moves the player: to camp, or out to the big island
  };
  G.overlays.push(function tellCrew() {                          // draws nothing: it reports the hero's place whenever it changes
    if (G.state.scene !== 'world' || !G.player || !G.map || !G.S) return;
    if (G.wokeOnMat) { G.wokeOnMat = false; G.toast('YOU WAKE ON YOUR MAT'); }
    if (joining && !G.busy && !G.dlg) {                          // become a cast member: their look and buff, set down at their tribe's camp
      const me = joining.me, was = F().me; joining = null; F().me = me ? { id: me.id, name: me.name, tribe: me.tribe, look: me.look, buff: me.buff } : null;
      if (me && me.at && ISLAND.go && (!was || was.id !== me.id || was.tribe !== me.tribe)) ISLAND.go(me.at, 'YOU ARE ' + me.name + ' OF ' + me.tribe);
      wear(); lastSent = ''; if (G.autosave) G.autosave();
    }
    if (!chan) return;
    const P = G.player, f = F();
    const out = G.map.world ? { x: G.map.world.x0 + P.tx + P.mx, y: G.map.world.y0 + P.ty + P.my } : null;   // out on the big island: the place in whole-island tiles
    const msg = { t: 'pos', who: 'YOU', map: G.mapId, x: P.tx + P.mx, y: P.ty + P.my, world: out, dir: P.dir, pace: P.moving ? (P.speed || 2) : 0, pack: !f.packAt, packAt: f.packAt, matAt: f.matAt, has: (f.finds || []).map(n => n.name) };
    const key = JSON.stringify(msg); if (key === lastSent) return;
    lastSent = key; msg.at = Date.now(); chan.postMessage(msg);
    try { localStorage.setItem('survivor-presence', JSON.stringify(msg)); } catch (e) { /* fine */ }
  });
  /* SCHEDULE in the menu: the season as the host has laid it out, with the surprises left out (schedule.js) */
  G.syllabus = async function () {
    const S = window.SURVIVOR_SCHEDULE, days = S ? S.forPlayers(crew.schedule) : [];
    if (!days.length) return say('No schedule is posted yet.');
    await G.panel('SCHEDULE', days.map(d => d.name.replace(' \u00b7 ', ', ') + '\n' + (d.events.length ? d.events.map(e => S.time12(e.t) + ' ' + e.text).join('\n') : 'Nothing posted')).join('\n\n'));
  };
  /* something the crew hid comes out: it falls to the ground like anything else */
  async function reveal(c, x, y) {
    const spot = await drop(c.holds.type, x, y, { crew: c.id, text: c.holds.text || '', name: c.holds.name || '' });
    if (!spot) return say('Something is stuck in there. Clear the ground round it first.');
    c.found = 'YOU'; crewSave();
    await say('Something drops out!');
  }
  const search = (x, y, word, nothing) => { const c = crewAt(G.mapId, x, y); return work(x, y, hidden(c) ? (c.need || 3) : 3, word, () => hidden(c) ? reveal(c, x, y) : nothing()); };
  /* A cast member's look (season.js): the shared person, in their own hair, skin and shirt, with their tribe's buff.
     Each look is a style of its own, so the sprite store keeps them apart. The host page uses this too. */
  G.survivorLook = function (look, buff, pack, boat) {
    const id = 'cast_' + [look.hair, look.hairStyle, look.skin, look.cloth, buff, pack ? 1 : 0, boat ? 1 : 0].join('_');
    if (!G.STYLES[id]) G.STYLES[id] = Object.assign({}, G.STYLES.you, { id, hair: look.hair, hairStyle: look.hairStyle, skin: look.skin, cloth: look.cloth, addons: [['buff', buff]].concat(pack ? ['backpack'] : [], boat ? ['boat'] : []) });
    return G.STYLES[id];
  };
  function wear() {                                              // the hero's look: who he is this season (if the host has begun one), his backpack, the boat
    if (!G.player) return;
    const f = F(), me = f.me;
    G.player.style = me ? G.survivorLook(me.look, me.buff, !f.packAt, !!f.boat) : G.STYLES[(f.packAt ? 'you' : 'you_pack') + (f.boat ? '_boat' : '')];
  }
  G.survivorWear = wear;                                         // world.js calls this when he gets into or out of the boat   // the backpack shows on your back while you have it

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
  async function drop(item, x, y, more) {
    const spot = landing(x, y);
    if (!spot) return null;
    const AIR = 16, BOUNCE = 10;
    fall = { map: G.mapId, item, from: [x, y], to: spot, t0: G.tick, air: AIR, bounce: BOUNCE };
    await G.wait(AIR); G.audio.sfx('bump');
    await G.wait(BOUNCE);
    fall = null;
    const rec = Object.assign(ISLAND.where(G.mapId, spot[0], spot[1]), { item }, more || {});
    F().ground.push(rec); layAt(rec, item);
    return spot;
  }
  G.overlays.push(function drawFall() {
    if (!fall || fall.map !== G.mapId || G.state.scene !== 'world' || !G.cam) return;
    const k = G.tick - fall.t0, a = G.at(fall.from[0], fall.from[1]), b = G.at(fall.to[0], fall.to[1]);       // from the tree to the ground, in either view
    const x0 = a.x + 4, y0 = a.y, x1 = b.x + 4, y1 = b.y + 5;
    let x, y;
    if (k < fall.air) { const u = k / fall.air; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * 5; }   // out and down, faster as it falls
    else { const u = Math.min(1, (k - fall.air) / fall.bounce); x = x1; y = y1 - Math.sin(u * Math.PI) * 4; }                       // one small bounce
    G.ctx.drawImage(G.itemIcon(fall.item), Math.round(x), Math.round(y));
  });

  /* collecting: face a thing and reach for it or press the button (or, for a kind in WALK_OVER, walk over it). It goes into the backpack, if the backpack is
     with you. Returns a little scene to play, or nothing. */
  /* an idol or an advantage the crew gave a name and words to: what the finder reads, and what the backpack remembers */
  const keep = (f, g, item) => { f.finds = (f.finds || []).concat([{ item, name: g.name, text: g.text || '' }]); };
  const parchment = g => G.panel(g.name, g.text || 'Nothing more is written on it.');
  const WORD = { coconut: 'COCONUT', bamboo: 'BAMBOO', idol: 'IDOL', advantage: 'ADVANTAGE', note: 'NOTE' };
  function collect(x, y, walked) {
    const f = F(), l = lyingAt(G.mapId, x, y);
    if (!l || !WORD[l.item]) return null;                        // the backpack, the mat and the crew's plants are not picked up this way
    if (f.packAt) {
      if (l.item === 'idol' && !walked) return () => say('An idol! But your backpack is not with you. You cover it with leaves again.');
      G.toast('NO BACKPACK. IT STAYS.'); return null;
    }
    if (l.item === 'bamboo' && f.bamboo >= 6) { G.toast('NO ROOM FOR MORE BAMBOO'); return null; }
    const here = ISLAND.where(G.mapId, x, y), g = f.ground.find(o => same(o, here)) || {};
    liftAt(here);
    f.ground = f.ground.filter(o => !same(o, here));
    if (l.item === 'idol') {
      if (g.crew) f.moreIdols = (f.moreIdols || 0) + 1; else { f.idol = 2; f.idolAt = null; }
      G.audio.sfx('win');
      if (g.name) keep(f, g, 'idol');                             // the crew named it and said what it does: the finder reads that
      return async () => { if (g.name) { await say('An idol!'); await parchment(g); } else await say('A hidden immunity idol.'); await say('You push it deep into your backpack.'); G.unlock('idol'); G.autosave(); };
    }
    if (l.item === 'note') {
      f.notes = (f.notes || []).concat([g.text || '']); G.audio.sfx('select');
      return async () => { await say('A note. It says:'); await say(g.text || 'Nothing. It is blank.', { name: 'NOTE' }); G.autosave(); };
    }
    f[l.item] = (f[l.item] || 0) + 1; G.audio.sfx(l.item === 'advantage' ? 'win' : 'select');
    if (l.item === 'advantage' && g.name) {
      keep(f, g, 'advantage');
      return async () => { await say('An advantage!'); await parchment(g); await say('You push it deep into your backpack.'); G.autosave(); };
    }
    G.toast(WORD[l.item] + ' +1');
    return null;
  }
  G.islandStep = function () {
    if (ISLAND.step) ISLAND.step();                               // out on the big island: move on to the next room without a seam
    const P = G.player, scene = collect(P.tx, P.ty, true); if (scene) G.runScript(scene); return !!scene;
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
    const k = 16 - (fx.until - G.tick), at = G.at(fx.x, fx.y), sx = at.x + 8, sy = at.y + 7;     // G.at: the right spot on the screen in either view
    [[-1, -1], [1, -1], [-1, 0.4], [1, 0.5], [0, -1.3]].forEach(([dx, dy], i) => {
      G.rect(Math.round(sx + dx * (3 + k * 0.6) + ((k + i) & 1)), Math.round(sy + dy * (3 + k * 0.5) + k * 0.15), 2, 1, i % 2 ? C.EM : C.MT);
    });
  });

  /* ---------------- the backpack: a thing in the world ---------------- */
  function inside() {
    const f = F(), l = [], idols = (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0);
    if (idols === 1) l.push('A hidden immunity idol'); else if (idols) l.push('Hidden immunity idols: ' + idols);
    if (f.advantage) l.push('Advantages: ' + f.advantage);
    (f.finds || []).forEach(n => l.push('\n' + n.name + '\n' + (n.text || '')));        // each named one, and what it does
    if (f.notes && f.notes.length) l.push('Notes: ' + f.notes.length);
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
    F().packAt = ISLAND.where(G.mapId, x, y);
    layAt(F().packAt, 'pack'); wear();
    G.audio.sfx('move'); G.toast('BACKPACK SET DOWN'); G.unlock('pack');
  }
  async function pickUp(x, y) {
    const i = await G.ask(['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT'], { ui: 'su1' });
    if (i === 0) { liftAt(F().packAt); F().packAt = null; wear(); G.audio.sfx('select'); G.toast('BACKPACK ON'); }
    else if (i === 1) await lookInside();
  }
  G.packMenu = async function () {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You left it in ' + ROOM[f.packAt.map] + '.');
    const i = await G.ask(['LOOK INSIDE', 'SET IT DOWN', 'BACK'], { ui: 'su2' });
    if (i === 0) await lookInside(); else if (i === 1) await setDown();
  };

  /* ---------------- the sleeping mat: where you wake ---------------- */
  /* Every player has a mat. You lay it where you like in camp, and when you come back to the game you wake on it.
     (With more players, it is where your character appears when you join.) */
  G.matMenu = async function () {
    const f = F();
    const i = await G.ask([f.matAt ? 'MOVE IT HERE' : 'LAY IT HERE', 'WHAT IS IT FOR?', 'BACK'], { ui: 'su3' });
    if (i === 1) { await say('Your sleeping mat. Lay it where you like in camp.'); await say('When you come back to the game, you wake on it.'); return; }
    if (i !== 0) return;
    if (G.mapId !== 'camp') return say('Your mat belongs in camp. Lay it there.');
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    if (f.matAt) { const l = lyingAt('camp', f.matAt.x, f.matAt.y); if (l && l.item === 'mat') lift('camp', f.matAt.x, f.matAt.y); }
    f.matAt = { x, y }; lay('camp', x, y, 'mat');
    G.audio.sfx('move'); G.toast('MAT LAID. YOU WAKE HERE.'); G.unlock('mat'); G.autosave();
  };

  /* ---------------- what each kind of thing does when you face it and press the button ---------------- */
  const USE = {
    b: (x, y) => search(x, y, 'RUSTLE', () => say(['Just leaves. It is a vau, the beach hibiscus.', 'A lizard runs out. Nothing else.', 'Leaves, and one annoyed beetle.'][(x + y) % 3])),   // the crew may have hidden something in any bush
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
      const f = F(), at = ISLAND.where(G.mapId, x, y), key = at.map + ':' + at.x + ',' + at.y;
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
    H: () => say(G.map.world ? 'A bure, a village house. Nobody is home.' : 'The shelter. Bamboo and palm. With more bamboo you could build a cot. Not built yet.'),
    f: () => say('The fire. Somebody has to keep it going.'),
    F: () => say('The tribe flag.'),
    t: () => say('A dakua, the Fiji kauri. Too thick to shake.'),
    D: () => say('Mangrove: dogo and tiri, with their roots in the sea.'),
    V: () => say('A vadra, the screw pine. Its leaves are woven into mats.'),
    A: () => say('A balabala. A tree fern, taller than you.'),
    w: () => say('The sea. Swimming and diving are not built yet.'),
    v: () => say('The sea. Swimming and diving are not built yet.'),
    L: () => say('The lagoon. Too deep to wade. Swimming is not built yet.'),
    R: () => say('Reef. Coral, just under the water.'),
    W: () => say('The sea. Swimming and diving are not built yet.'),
    r: () => say(G.map.world ? 'Rock. Warm from the sun.' : 'The rocks. There may be a way across. Not built yet.'),
    X: async () => { await say('An old carved stone, taller than you.'); await say('This is the middle of the island.'); G.unlock('stone'); },
    S: () => say('A sign: CAMP. The track runs east along the shore.')
  };
  HUT.concat(BURE).forEach(id => { USE[id] = USE.H; });
  /* the engine asks for 'room:x,y'; answer from whatever tile is there now (tiles change as you play) */
  G.OBJECTS = new Proxy({}, { get(own, key) {
    const m = typeof key === 'string' && /^(\w+):(-?\d+),(-?\d+)$/.exec(key);
    if (!m || !G.maps || !G.maps[m[1]]) return undefined;
    const x = +m[2], y = +m[3], row = G.maps[m[1]].t[y], l = lyingAt(m[1], x, y);
    if (l && l.item === 'pack') return () => pickUp(x, y);
    if (l && KIND[l.item]) return () => search(x, y, KIND[l.item], () => say('Nothing in there.'));         // something the crew placed
    if (l && l.item === 'mat') return () => say('Your sleeping mat. You wake here.');
    if (l) return async () => { const scene = collect(x, y, false); if (scene) await scene(); };            // a small thing lying on the ground
    if (G.boat && row) { const b = G.boat.use(x, y, row[x]); if (b) return b; }                              // the real set: get into the boat from the shore, or out of it onto land (world.js)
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
    if (!f.matAt) await say('And lay your sleeping mat somewhere in camp. It is in the menu.', o);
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
    { id: 'island', title: 'The island', text: 'West along the beach the shore opens out and you can simply keep walking. The whole island is there, drawn from a chart of a real one. It takes minutes to cross and much longer to walk round. ISLAND MAP in the menu shows where you are. The plants are the island\'s own: coconut palms and vadra on the sand, vau bushes, mangroves in the shallows, bitu bamboo, tree ferns and the great dakua inland.' },
    { id: 'stone', title: 'The standing stone', text: 'The middle of the island. In the real game, places like this are where production can hide things, start a challenge, or call everybody together.' },
    { id: 'mat', title: 'The sleeping mat', text: 'Yours, laid where you chose in camp. You wake on it when you come back. In the real game it is where your character appears when you join, and the crew can see every mat.' },
    { id: 'pack', title: 'The backpack', text: 'It is a thing in the world, not a menu. You wear it on your back. Set it down and it stays there. What you find only goes in if it is with you. In the real game somebody else could look inside.' }
  ];
  G.goalText = function (f) {
    if (!f.mail) return 'Read the tree mail by the shelter at camp.';
    if (!f.opening) return 'Tree mail spoke of a row of bushes north of camp, and one that is not like the others.';
    if (f.idol === 0) return 'A hidden clearing. Something may be up in the old tree.';
    if (f.idol === 1) return 'Pick up what fell out of the tree. You need your backpack with you.';
    return 'You hold the idol. The whole island is open now: walk west along the beach and keep going. ISLAND MAP in the menu shows where you are.';
  };
})();

/* ---------------- HOLD TO WALK (Tom, 2026-12-01) ----------------
   "press and hold around the character ... and he just follows the direction as i move around him. no circle or
   indicator. just the functionality."
   Press and hold anywhere on the game screen: the hero walks toward your finger, eight ways, and turns as you slide it
   round him. Close to him he walks, far from him he runs, right on him he stands still. Lift to stop. A quick tap
   still runs him to the spot, as before. Nothing is drawn.
   Story-side only: it uses the engine's own doors (G.input.press / release, G.pickTile, G.goTo). The engine's tap
   listener is on the same canvas, so this one listens a step earlier and hands a tap back by calling G.goTo itself. */
(function () {
  'use strict';
  const G = window.G, cv = G.cv, DIRS = ['up', 'down', 'left', 'right'];
  const HOLD_MS = 170, SLIP = 5, STILL = 9, RUN = 50;          // ms before a press is a hold; dots of slide that make it one at once; dead middle; how far out is a run
  let hold = null;
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  const free = () => !!(G.cam && !G.cam.iso && !G.pointerGrab && !G.busy && !G.dlg && !G.listUI && G.state && G.state.scene === 'world' && G.player);
  function let_go() { DIRS.forEach(k => G.input.release('f:' + k)); G.input.release('f:run'); }
  function steer() {
    const P = G.player, px = P.tx * 16 + P.mx * Math.round(P.prog) - G.cam.x + 8, py = P.ty * 16 + P.my * Math.round(P.prog) - G.cam.y + 8;
    const dx = hold.x - px, dy = hold.y - py, d = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy), want = {};
    if (d >= STILL) { if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1; }
    DIRS.forEach(k => { if (want[k]) G.input.press('f:' + k, k); else G.input.release('f:' + k); });
    if (d > RUN) G.input.press('f:run', 'b'); else G.input.release('f:run');        // far from him: run (the same as holding B)
  }
  addEventListener('pointerdown', e => {
    if (e.target !== cv || e.shiftKey || e.altKey || !free()) return;                // SHIFT+click still teleports (the engine's testing aid)
    e.stopPropagation();
    const [x, y] = spot(e); hold = { id: e.pointerId, x, y, x0: x, y0: y, t: Date.now(), on: false };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  }, true);
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const [x, y] = spot(e); hold.x = x; hold.y = y;
    if (!hold.on && Math.hypot(x - hold.x0, y - hold.y0) > SLIP) hold.on = true;
  }, true);
  const end = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold; let_go(); hold = null;
    if (!h.on && e.type === 'pointerup' && free()) {                                // a quick tap: run there, as before
      const at = G.pickTile(h.x0, h.y0);
      if (G.challengeOn) straight(at.x, at.y); else G.goTo(at.x, at.y);
    }
  };
  /* IN A CHALLENGE the game must not solve the island for the player (DESIGN.md, a standing rule). A tap then walks
     him straight at the spot and he stops at the first thing in his way. No route is found. */
  let line = null;
  function straight(tx, ty) { line = { tx, ty, map: G.mapId, t: 0 }; if (G.run) G.run = null; }
  function walkLine() {
    const P = G.player, dx = line.tx - P.tx - (P.moving ? P.mx : 0), dy = line.ty - P.ty - (P.moving ? P.my : 0), ax = Math.abs(dx), ay = Math.abs(dy), want = {};   // counted from the tile he is stepping onto, so he does not take one step too many
    if ((!dx && !dy) || line.map !== G.mapId || ++line.t > 900) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; }
    const here = P.tx * 4096 + P.ty;                                                // stood on the same tile for ten frames: something is in the way, so stop
    if (!P.moving) { if (line.at === here && ++line.stuck > 10) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; } if (line.at !== here) { line.at = here; line.stuck = 0; } }
    if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1;
    DIRS.forEach(k => { if (want[k]) G.input.press('l:' + k, k); else G.input.release('l:' + k); });
  }
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  G.overlays.push(function holdToWalk() {                       // draws nothing: it turns the hero toward the finger every frame, since he moves under it
    if (line && (hold || !free())) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); }
    if (line) walkLine();
    if (!hold) return;
    if (!free()) { let_go(); hold.on = false; hold.t = Infinity; return; }           // a talk or a scene started: stop, and do not start again on this press
    if (!hold.on && Date.now() - hold.t > HOLD_MS) { hold.on = true; if (G.run) G.run = null; }
    if (hold.on) steer();
  });
})();
