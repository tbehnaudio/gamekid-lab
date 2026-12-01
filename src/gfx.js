/* gfx.js - ENGINE. Drawing helpers every story shares: the tile registry, the picture lookup for people
   (the person painter itself is the PERSON template in src/templates.js) and the enemy-art registry. The pictures themselves belong to each story: a story registers its
   tiles with G.addTiles() and its battle art with G.addArt() (see stories/<name>/story_art.js).
   */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  /* painters: { mapChar: function (painter) {...} }. Each is drawn once onto its own small canvas. */
  G.tiles = {};
  const tilePaint = {};
  G.storyId = () => (G.story && G.story.id) || '';
  /* A hand-drawn picture (src/sprites.js, art/drawn.js) replaces the code painter when there is one. */
  const drawnCanvas = key => { const r = G.drawnRows && G.drawnRows(key); return r ? G.drawnCanvas(r) : null; };
  G.rawTile = ch => { const s = G.makeCanvas(16, 16); tilePaint[ch](s.p); return s.c; };
  function renderTile(ch) { G.tiles[ch] = drawnCanvas('tile/' + G.storyId() + '/' + ch) || G.rawTile(ch); }
  G.addTiles = function (painters) {
    Object.keys(painters).forEach(ch => { tilePaint[ch] = painters[ch]; renderTile(ch); });
  };
  G.tileChars = () => Object.keys(tilePaint);

  /* Angled edges. G.angleTile('s', 'w', 'se') makes a tile that is ground 's' with its south-east half, cut corner
     to corner, painted as 'w', and returns its map id ('s~w~se') to put in a map. corner is 'ne', 'nw', 'se' or 'sw'.
     edge (optional) is a color for a one-dot line along the cut (foam on a shore, a dark rim on a thicket).
     It is built from the two tiles as they look now, so a hand-drawn tile carries over. Whether it blocks the way
     is the story's choice (add the id to G.SOLID). */
  G.angleTile = function (a, b, corner, edge) {
    const id = a + '~' + b + '~' + corner;
    if (G.tiles[id]) return id;
    const s = G.makeCanvas(16, 16), A = G.tiles[a] || G.tiles['.'], B = G.tiles[b] || G.tiles['.'];
    s.x.drawImage(A, 0, 0);
    for (let y = 0; y < 16; y++) {
      const cut = (corner === 'ne' || corner === 'sw') ? y : 15 - y;          // where the cut crosses this row
      const right = corner === 'ne' || corner === 'se';
      const x0 = right ? cut + 1 : 0, w = right ? 15 - cut : cut;
      if (w > 0) s.x.drawImage(B, x0, y, w, 1, x0, y, w, 1);
      if (edge != null) s.p.px(cut, y, edge);
    }
    G.tiles[id] = s.c;
    return id;
  };

  /* ================= MATERIALS: what a surface is made of =================
     A material says what color each dot of a flat surface is: G.MATERIALS.brick(u, v) with u across (0 to 15,
     and it repeats) and v down. They are used for the walls and roofs of blocks and buildings in the iso view (engine_draw.js),
     and any story may use them or add its own with G.addMaterial('name', (u, v) => color).
     Light comes from the top left: the engine darkens a whole face that is in shade with G.SHADE (each of the
     16 colors has a darker partner), so a material is drawn once, as if lit. */
  G.SHADE = [LV, PW, IN, IN, RB, TL, EM, AM, AM, AY, WN, TL, IN, IN, IN, IN];
  const mod = (n, m) => ((n % m) + m) % m;
  const noiseAt = (u, v, s) => { let h = (Math.imul(u | 0, 374761393) + Math.imul(v | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  G.MATERIALS = {
    /* brick: courses four dots high, every other course shifted half a brick, pale mortar */
    brick: (u, v) => { const row = Math.floor(v / 4), x = mod(u + (row & 1) * 4, 8); return mod(v, 4) === 3 || x === 7 ? CR : (noiseAt(Math.floor((u + (row & 1) * 4) / 8), row, 1) < 0.25 ? RB : PE); },
    /* stone: big uneven blocks with dark joints and a light upper edge */
    stone: (u, v) => { const row = Math.floor(v / 5), w = 5 + (row % 3), x = mod(u + row * 3, w); return mod(v, 5) === 4 || x === w - 1 ? IN : (mod(v, 5) === 0 ? CR : (noiseAt(Math.floor((u + row * 3) / w), row, 2) < 0.4 ? PW : LV)); },
    /* planks: upright boards four dots wide, a dark gap between, a knot here and there */
    planks: (u, v) => { const x = mod(u, 4); return x === 3 ? IN : (noiseAt(Math.floor(u / 4), Math.floor(v / 3), 3) < 0.12 ? WN : (x === 0 ? BT : AM)); },
    /* bamboo: round canes side by side, a highlight down each, a joint every few dots */
    bamboo: (u, v) => { const x = mod(u, 3), cane = Math.floor(u / 3); return mod(v + cane * 2, 6) === 5 ? WN : (x === 0 ? BT : x === 1 ? AM : WN); },
    /* thatch: layers of palm fronds, each layer ending in a ragged dark fringe */
    thatch: (u, v) => { const k = mod(v, 5); return k === 4 ? (noiseAt(u, Math.floor(v / 5), 4) < 0.5 ? IN : EM) : (mod(u + Math.floor(v / 5) * 2, 4) === 0 ? MT : (k === 0 ? MT : EM)); },
    /* leaves: the wall of a thicket. Clumps of leaf, dark gaps between, a few pale leaves catching the light, trunks low down */
    leaves: (u, v, h) => { if (h && v >= h - 4 && mod(u, 7) === 3) return WN; const n = noiseAt(Math.floor((u + (Math.floor(v / 3) & 1) * 2) / 3), Math.floor(v / 3), 5), f = noiseAt(u, v, 6); return n < 0.22 ? IN : (f < 0.1 ? MT : (n < 0.6 ? EM : TL)); },
    /* rock: a rough face, light on top, cracks and shadows lower down */
    rock: (u, v) => { const n = noiseAt(Math.floor(u / 2), Math.floor(v / 2), 7); return v === 0 ? CR : (n < 0.18 ? IN : n < 0.55 ? PW : LV); },
    /* earth: packed soil with stones in it */
    earth: (u, v) => { const n = noiseAt(u, v, 8); return v === 0 ? AM : (n < 0.08 ? LV : n < 0.2 ? IN : WN); }
  };
  /* woven: a wall of split bamboo or reed, woven over and under */
  G.MATERIALS.woven = (u, v) => { const a = mod(u, 4), b = mod(v, 4), over = (Math.floor(u / 4) + Math.floor(v / 4)) & 1; return over ? (b === 3 ? WN : (b === 0 ? BT : AM)) : (a === 3 ? WN : (a === 0 ? BT : PE)); };
  /* straw: thatch that has dried in the sun. Layers of grass or leaf, each ending in a ragged darker fringe */
  G.MATERIALS.straw = (u, v) => { const k = mod(v, 5), row = Math.floor(v / 5); return k === 4 ? (noiseAt(Math.floor(u / 2), row, 8) < 0.4 ? WN : AM) : (k === 3 && noiseAt(Math.floor(u / 2), row, 9) < 0.35 ? AM : (k < 3 && k > 0 && mod(u + row * 3, 7) === 0 ? AM : BT)); };
  /* fronds: big palm leaves laid in rows like scales, each row half a leaf along from the last. A leaf is 8 dots wide with
     a pale rib down it and a pointed tip; under the tips the row below lies in shadow */
  const frondsOf = (body, rib, edge, gap, deep) => (u, v) => { const row = Math.floor(v / 6), k = mod(v, 6), x = mod(u + (row & 1) * 4, 8), g = [0, 0, 0, 1, 2, 3][k]; return (x < g || x >= 8 - g) ? (k === 5 ? deep : gap) : (x === 3 && k < 5 ? rib : (x === 7 - g && k < 3 ? edge : body)); };
  G.MATERIALS.fronds = frondsOf(EM, MT, TL, TL, IN);        // green, fresh cut
  G.MATERIALS.dryfronds = frondsOf(BT, PE, AM, AM, WN);     // the same leaves gone yellow in the sun
  /* branches: sticks and poles laid side by side, of uneven thickness, lashed across with cord now and then */
  G.MATERIALS.branches = (u, v) => { const x = mod(u, 4), stick = Math.floor(u / 4); return mod(v + (stick & 1) * 4, 9) === 8 ? BT : (x === 3 ? WN : (noiseAt(stick, Math.floor(v / 5), 10) < 0.12 ? WN : (x === 0 ? PE : AM))); };
  G.noiseAt = noiseAt;
  /* cobble: small field stones for a small round thing (a well, a fire ring): courses three dots high, soft joints, a light upper edge */
  G.MATERIALS.cobble = (u, v) => { const row = Math.floor(v / 3), w = 4 + (row & 1), x = mod(u + row * 2, w); return x === w - 1 ? PW : (mod(v, 3) === 0 ? CR : (mod(v, 3) === 2 && noiseAt(Math.floor((u + row * 2) / w), row, 12) < 0.5 ? PW : LV)); };
  /* boulders: round stones set in a wall, each a separate lump with its own light and shade, darker fill between them */
  G.MATERIALS.boulders = (u, v) => {
    const row = Math.floor(v / 6), uu = u + (row & 1) * 4, col = Math.floor(uu / 7), j = noiseAt(col, row, 13);
    const dx = mod(uu, 7) - 3 - (j - 0.5), dy = mod(v, 6) - 2.5, rx = 2.7 + j * 0.5, d = (dx * dx) / (rx * rx) + (dy * dy) / 5.5;
    if (d > 1) return LV;                                   // the wall between the stones
    if (d > 0.55) return PW;                                // each stone's own edge
    return dy > 0.6 && dx > -0.5 ? LV : CR;                 // lit, with a little shade low on the right
  };
  /* clay: a smooth hand-shaped surface, a few darker hand marks and a faint band */
  G.MATERIALS.clay = (u, v) => { const n = noiseAt(Math.floor(u / 2), Math.floor(v / 2), 11); return n < 0.07 ? AM : (mod(v, 7) === 6 && n < 0.5 ? AM : PE); };
  G.addMaterial = (name, fn) => { G.MATERIALS[name] = fn; };

  /* ================= PEOPLE (16x16) ================= */
  /* The person painter is now the PERSON template in src/templates.js (one look: the detailed one). */
  let spriteCache = {};
  G.rawSprite = function (style, dir, f, pose) {
    const T = G.templateOf ? G.templateOf(style) : null, sz = (G.sizeOf && G.sizeOf(style)) || [16, 16];
    const s = G.makeCanvas(sz[0], sz[1]);
    if (style.draw) style.draw(s.p, dir, f, style);
    else if (T && T.id !== 'person') T.draw(s.p, dir, f, style, pose);
    else G.drawPerson(s.p, dir, f, style, pose);   // a story may draw its own sprites (animals, robed figures...)
    return s.c;
  };
  /* The picture of a person. pose is 'walk' (the default; frames 0-2), or run, idle, sit, hit (src/templates.js).
     A style with its own draw() knows only walking. A hand-drawn picture of the pose wins; failing that, run and idle
     borrow the hand-drawn walking picture of the same direction (so a hand-drawn character does not turn back into
     the code version when it runs); sit and hit come from the template. */
  G.sprite = function (style, dir, f, pose) {
    const TT = G.templateOf ? G.templateOf(style) : null;
    if (TT && TT.id !== 'person' && !style.draw) {                      // a world design: one picture, hand-drawn rows or a patch on the template's own
      const wk = style.id + '|thing';
      if (!spriteCache[wk]) {
        const own = 'thing/' + style.id, pv = G.patchOf ? G.patchOf(own) : null;
        spriteCache[wk] = pv ? G.applyPatch(G.rawSprite(style, 'down', 0), pv) : (drawnCanvas(own) || G.rawSprite(style, 'down', 0));
      }
      return spriteCache[wk];
    }
    pose = pose && pose !== 'walk' && !style.draw ? pose : 'walk';
    const key = style.id + '|' + dir + '|' + f + (pose === 'walk' ? '' : '|' + pose);
    if (!spriteCache[key]) {
      const at = pose === 'walk' ? '' : pose + '/', base = 'person/' + style.id + '/', own = base + at + dir + '/' + f;
      const worn = !!(G.DRAWN && G.DRAWN['assign/' + style.id]);                // a character wearing another's pictures has no patches of its own
      const patch = k => (!worn && G.patchOf) ? G.patchOf(k) : null;
      const onTemplate = v => G.applyPatch(G.rawSprite(style, dir, f, pose), v);
      let c = null, v = patch(own);
      if (v) c = onTemplate(v);
      else c = drawnCanvas(own) || (pose === 'run' || pose === 'idle' ? drawnCanvas(base + dir + '/' + (pose === 'idle' ? 0 : f)) : null);
      if (!c && pose === 'idle' && (v = patch(base + dir + '/0'))) c = onTemplate(v);      // idle stands like walk frame 0, so it wears that frame's patch
      spriteCache[key] = c || G.rawSprite(style, dir, f, pose);
    }
    return spriteCache[key];
  };

  /* ================= ITEMS: one shared list, for any story =================
     G.defineItems({ jar: { name: 'WATER JAR', icon: p => {...}, hold: true } })
       name  what the player reads
       icon  paints the item on an 8x8 canvas (same painter as tiles: p.rect, p.px, p.disc)
       hold  true (the default) if it shows in a character's hands when held
     Anything with an id in G.items can be: listed by a story's carried() as { item: id, count },
     shown in the corner of the screen as an icon, and held by any character (entity.holding = id).
     Items are plain data on purpose: a save, another story, or one day a server can name them by id. */
  G.items = {};
  G.defineItems = function (defs) {
    Object.keys(defs).forEach(id => { G.items[id] = Object.assign({ id, name: id.toUpperCase(), hold: true }, defs[id]); });
  };
  let iconCache = {};
  G.rawIcon = function (id) {
    const s = G.makeCanvas(8, 8), it = G.items[id];
    if (it && it.icon) it.icon(s.p); else { s.p.rect(1, 1, 6, 6, IN); s.p.rect(2, 2, 4, 4, CR); }
    return s.c;
  };
  G.itemIcon = function (id) {
    if (!iconCache[id]) iconCache[id] = drawnCanvas('item/' + id) || G.rawIcon(id);
    return iconCache[id];
  };

  /* ================= ANIMALS (16x16), for any story =================
     G.animals.<kind>(p, dir, f, style) paints one. Use  G.animalStyle('squirrel')  as a character's style,
     or  G.animalStyle('squirrel', { coat: G.C.WN })  for another coat color. f: 0 standing, 1 and 2 walking.
     Side views are drawn facing left and mirrored for right. */
  function mirrored(p, flip) {
    return {
      rect: (x, y, w, h, c) => p.rect(flip ? 16 - x - w : x, y, w, h, c),
      px: (x, y, c) => p.px(flip ? 15 - x : x, y, c),
      disc: (x, y, r, c) => p.disc(flip ? 15 - x : x, y, r, c)
    };
  }
  G.animals = {
    sheep(p, dir, f, o) {
      const wool = o.coat == null ? CR : o.coat;
      if (dir === 'left' || dir === 'right') {
        const q = mirrored(p, dir === 'right');
        if (f !== 2) q.rect(6, 13, 1, 3, IN);
        if (f !== 1) q.rect(11, 13, 1, 3, IN);
        q.disc(9, 9, 5, IN); q.disc(9, 9, 4, wool);
        q.px(8, 7, LV); q.px(11, 10, LV); q.px(10, 6, LV); q.px(7, 11, LV);            // curls of wool
        q.rect(1, 6, 4, 5, IN); q.rect(2, 7, 2, 3, PE); q.px(2, 8, IN);                // head and eye
        q.px(4, 5, IN); q.px(13, 8, wool);                                             // ear, stub of a tail
      } else {
        if (f !== 2) p.rect(5, 13, 1, 3, IN);
        if (f !== 1) p.rect(10, 13, 1, 3, IN);
        p.disc(8, 8, 5, IN); p.disc(8, 8, 4, wool);
        p.px(6, 6, LV); p.px(10, 7, LV); p.px(7, 10, LV);
        if (dir === 'down') { p.rect(6, 8, 4, 5, IN); p.rect(7, 9, 2, 3, PE); p.px(7, 10, IN); p.px(8, 10, IN); p.px(5, 8, IN); p.px(10, 8, IN); }
        else p.rect(7, 12, 2, 2, wool);
      }
    },
    squirrel(p, dir, f, o) {
      const fur = o.coat == null ? AM : o.coat, light = BT, belly = CR;
      if (dir === 'left' || dir === 'right') {
        const q = mirrored(p, dir === 'right');
        // the tail: a tall plume curling up over the back
        q.disc(12, 5, 4, IN); q.disc(12, 5, 3, fur); q.rect(11, 8, 4, 6, IN); q.rect(12, 8, 2, 5, fur);
        q.px(13, 3, light); q.px(11, 4, light); q.px(13, 6, light); q.px(13, 9, light); q.px(12, 11, light);
        // body, sitting up, with a pale chest
        q.disc(8, 11, 4, IN); q.disc(8, 11, 3, fur); q.rect(6, 10, 2, 4, belly);
        // a round head with a short snout, one ear, a bright eye
        q.disc(5, 7, 3, IN); q.disc(5, 7, 2, fur); q.rect(1, 7, 2, 2, IN); q.px(2, 7, fur);
        q.rect(6, 2, 2, 3, IN); q.px(6, 3, fur);
        q.px(4, 6, IN); q.px(4, 9, belly); q.px(5, 9, belly);
        // paws: the front ones reach when walking
        q.rect(f === 1 ? 3 : 4, f === 1 ? 13 : 12, 2, 1, IN);
        q.rect(f === 2 ? 8 : 7, 15, 4, 1, IN);
      } else if (dir === 'down') {
        p.disc(12, 8, 3, IN); p.disc(12, 8, 2, fur); p.px(13, 7, light); p.px(12, 9, light);     // tail, peeking out behind
        p.disc(8, 11, 4, IN); p.disc(8, 11, 3, fur); p.rect(7, 10, 2, 4, belly);
        p.rect(5, 1, 2, 3, IN); p.rect(9, 1, 2, 3, IN); p.px(5, 2, fur); p.px(10, 2, fur);        // ears
        p.disc(8, 5, 3, IN); p.rect(6, 4, 5, 3, fur); p.rect(7, 6, 3, 2, belly);
        p.px(6, 5, IN); p.px(10, 5, IN); p.px(8, 6, IN);                                         // eyes, nose
        p.rect(f === 1 ? 5 : 6, 14, 2, 1, IN); p.rect(f === 2 ? 10 : 9, 14, 2, 1, IN);           // feet
        p.px(6, 10, IN); p.px(10, 10, IN);                                                       // little hands
      } else {
        p.disc(8, 11, 4, IN); p.disc(8, 11, 3, fur);
        p.rect(5, 2, 2, 3, IN); p.rect(9, 2, 2, 3, IN); p.rect(6, 4, 4, 3, IN); p.rect(6, 4, 4, 2, fur);   // ears and the back of the head
        p.disc(8, 8, 4, IN); p.disc(8, 8, 3, fur); p.rect(8, 5, 1, 6, light); p.px(7, 7, light); p.px(9, 9, light);   // the tail, seen from behind
        p.rect(f === 1 ? 5 : 6, 14, 2, 1, IN); p.rect(f === 2 ? 10 : 9, 14, 2, 1, IN);
      }
    }
  };
  G.animalStyle = function (kind, o) {
    const coat = o && o.coat != null ? '_' + o.coat : '';
    return Object.assign({ id: 'animal_' + kind + coat, draw: G.animals[kind] }, o);
  };

  /* ================= ENEMY ART ================= */
  /* arts: { name: [width, height, function (painter) {...}] }. Drawn the first time it is asked for. */
  const ARTS = {};
  G.addArt = function (arts) { Object.assign(ARTS, arts); };
  let artCache = {};
  G.artList = () => Object.keys(ARTS).map(n => ({ name: n, w: ARTS[n][0], h: ARTS[n][1] }));
  G.rawArt = function (name) { const a = ARTS[name]; const s = G.makeCanvas(a[0], a[1]); a[2](s.p); return s.c; };
  G.art = function (name) {
    if (!artCache[name]) artCache[name] = drawnCanvas('art/' + name) || G.rawArt(name);
    return artCache[name];
  };

  /* After a hand-drawn picture changes (G.setDrawn in src/sprites.js), forget what was painted so it is made again. */
  G.forgetPainted = function () {
    spriteCache = {}; iconCache = {}; artCache = {};
    Object.keys(tilePaint).forEach(renderTile);
  };
})();
