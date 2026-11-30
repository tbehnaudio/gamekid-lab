/* gfx.js - ENGINE. Drawing helpers every story shares: the tile registry, the 16x16 person painter
   and the enemy-art registry. The pictures themselves belong to each story: a story registers its
   tiles with G.addTiles() and its battle art with G.addArt() (see stories/<name>/story_art.js).
   Two person painters live here: the plain one every story uses by default, and G.drawDetailed, which a
   story can choose per character. */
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

  /* ================= PEOPLE (16x16) ================= */
  function paintPerson(p, dir, f, o) {
    const small = !!o.small, kid = !!o.kid || small;
    const top = small ? 4 : (kid ? 3 : 1);
    const bodyY = top + 7;
    const hair = o.hair == null ? WN : o.hair, skin = o.skin == null ? PE : o.skin, cloth = o.cloth == null ? PW : o.cloth;
    const legs = o.legs == null ? IN : o.legs;
    const side = dir === 'left' || dir === 'right';
    // legs / feet
    if (!o.skirt) {
      const lY = f === 1 ? 15 : 14, rY = f === 2 ? 15 : 14;
      const lx = side ? 6 : 5, rx = side ? 8 : 9;
      p.rect(lx, lY, 2, 16 - lY, legs); p.rect(rx, rY, 2, 16 - rY, legs);
    } else {
      p.rect(5, 15, 2, 1, IN); p.rect(9, 15, 2, 1, IN);
    }
    // body
    const bodyH = o.skirt ? 15 - bodyY : 14 - bodyY;
    p.rect(4, bodyY, 8, bodyH, IN);
    p.rect(5, bodyY, 6, bodyH - 1, cloth);
    if (dir === 'down') {
      if (o.vest) p.rect(7, bodyY, 2, bodyH - 1, o.vest === true ? CR : o.vest);
      if (o.straps) { p.rect(6, bodyY, 1, 2, IN); p.rect(9, bodyY, 1, 2, IN); }
      if (o.apron) p.rect(6, bodyY + 1, 4, Math.max(1, bodyH - 3), CR);
    }
    // head
    p.rect(4, top, 8, 7, IN);
    p.rect(5, top + 1, 6, 5, skin);
    const long = o.hairStyle === 'long';
    if (dir === 'up') {
      p.rect(5, top + 1, 6, 5, hair);
    } else {
      p.rect(5, top + 1, 6, 2, hair);
      if (dir === 'down') {
        if (long) { p.rect(5, top + 1, 1, 5, hair); p.rect(10, top + 1, 1, 5, hair); }
      } else if (dir === 'left') {
        p.rect(8, top + 1, 3, long ? 5 : 3, hair);
      } else {
        p.rect(5, top + 1, 3, long ? 5 : 3, hair);
      }
      if (dir === 'down') { p.px(6, top + 3, IN); p.px(9, top + 3, IN); }
      else if (dir === 'left') p.px(6, top + 3, IN);
      else p.px(9, top + 3, IN);
    }
    if (o.hairStyle === 'bun') p.rect(6, top - 1, 4, 2, hair);
    if (o.hat) {                                                   // construction-paper hats: { kind, color }
      const c = o.hat.color;
      if (o.hat.kind === 'crown') {                                // paper crown: a band with three points
        p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 1, 2, c); p.rect(7, top - 3, 2, 2, c); p.rect(10, top - 3, 1, 2, c);
        p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN);
      } else if (o.hat.kind === 'cone') {                          // party cone
        p.rect(7, top - 3, 2, 1, c); p.rect(6, top - 2, 4, 1, c); p.rect(5, top - 1, 6, 2, c);
        p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN); p.px(7, top - 1, G.C.CR);
      } else {                                                     // dark cap with two pointed ears, amber band, brim
        p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 2, 2, c); p.rect(9, top - 3, 2, 2, c);
        p.rect(6, top, 4, 1, AM); p.rect(3, top + 1, 10, 1, IN);
      }
    }
    if (o.paint) o.paint(p, dir, f, { top, bodyY, kid, small });   // a story may draw its own extras (habit, mask...)
  }
  /* A more detailed person, for any story that wants it. It takes the same options as the plain painter
     above (hair, skin, cloth, legs, skirt, vest, apron, straps, hairStyle, kid, small) and adds
     beard: true, scarf: color (a head covering), trim: color (sash, belt and hem) and shoes: color.
     To switch a character over, add  draw: G.drawDetailed  to its style. Nothing changes until you do.
     Hats (o.hat) work the same as in the plain painter. Not yet supported here: the o.paint extras hook. */
  G.drawDetailed = function (p, dir, f, o) {
    const small = !!o.small, kid = !!o.kid || small;
    const top = small ? 4 : (kid ? 3 : 1);                   // same head heights as the plain painter
    const hair = o.hair == null ? WN : o.hair, skin = o.skin == null ? PE : o.skin, cloth = o.cloth == null ? PW : o.cloth;
    const legs = o.legs == null ? IN : o.legs, shoe = o.shoes == null ? WN : o.shoes;
    const trim = o.trim == null ? null : o.trim;               // no sash, belt or hem unless the style asks for one
    const cover = o.scarf == null ? hair : o.scarf, side = dir === 'left' || dir === 'right', L = dir === 'left';
    const by = top + 6, long = o.hairStyle === 'long';
    // feet: both down when standing, one at a time when walking
    const fx = side ? [6, 9] : [5, 9];
    if (f !== 2) p.rect(fx[0], 15, 2, 1, shoe);
    if (f !== 1) p.rect(fx[1], 15, 2, 1, shoe);
    if (o.skirt) {                                           // a long garment: shoulders, a wider skirt, sash and hem
      p.rect(4, by, 8, 12 - by, IN); p.rect(5, by, 6, 12 - by, cloth);
      p.rect(3, 11, 10, 4, IN); p.rect(4, 11, 8, 3, cloth); p.rect(4, 14, 8, 1, trim == null ? cloth : trim);
      if (trim != null) p.rect(5, 10, 6, 1, trim);
      if (dir === 'down') { p.px(7, 12, IN); p.px(8, 13, IN); }
    } else {                                                 // shirt, belt and two legs
      p.rect(4, by, 8, 15 - by, IN); p.rect(5, by, 6, 12 - by, cloth);
      p.rect(5, 12, 2, 3, legs); p.rect(9, 12, 2, 3, legs);
      if (trim != null) p.rect(5, 11, 6, 1, trim);
    }
    if (dir === 'down') {
      if (o.vest) p.rect(7, by, 2, 11 - by, o.vest === true ? CR : o.vest);
      if (o.straps) { p.rect(6, by, 1, 2, IN); p.rect(9, by, 1, 2, IN); }
      if (o.apron) p.rect(6, by + 1, 4, Math.max(1, 12 - by), CR);
    }
    if (side) p.px(L ? 5 : 10, by + 2, skin); else { p.px(4, by + 2, skin); p.px(11, by + 2, skin); }   // hands
    // head
    p.rect(4, top, 8, 7, IN); p.rect(5, top + 1, 6, 5, skin);
    if (o.hairStyle === 'bun') p.rect(6, top - 1, 4, 2, hair);
    if (dir === 'up') {
      p.rect(5, top + 1, 6, 5, cover);
      if (o.scarf != null || long) p.rect(5, top + 6, 6, 1, cover);
    } else if (dir === 'down') {
      p.rect(5, top + 1, 6, 2, cover);
      p.px(6, top + 3, IN); p.px(9, top + 3, IN);
      if (o.scarf != null || long) { p.rect(5, top + 3, 1, 3, cover); p.rect(10, top + 3, 1, 3, cover); }
      if (o.scarf != null) { p.px(4, top + 6, cover); p.px(11, top + 6, cover); }
      if (o.beard) { p.rect(5, top + 5, 6, 1, hair); p.px(5, top + 4, hair); p.px(10, top + 4, hair); p.rect(6, top + 6, 4, 1, hair); p.rect(7, top + 7, 2, 1, hair); }
    } else {
      p.rect(5, top + 1, 6, 2, cover);
      p.rect(L ? 8 : 5, top + 1, 3, (o.scarf != null || long) ? 5 : 3, cover);                          // the back of the head
      p.px(L ? 6 : 9, top + 3, IN);
      if (o.scarf != null) p.px(L ? 9 : 6, top + 6, cover);
      if (o.beard) { p.rect(L ? 5 : 9, top + 5, 2, 1, hair); p.px(L ? 5 : 10, top + 4, hair); p.px(L ? 5 : 10, top + 6, hair); }
    }
    if (o.hat) {                                             // the same paper hats as the plain painter: { kind, color }
      const c = o.hat.color;
      if (o.hat.kind === 'crown') {
        p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 1, 2, c); p.rect(7, top - 3, 2, 2, c); p.rect(10, top - 3, 1, 2, c);
        p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN);
      } else if (o.hat.kind === 'cone') {
        p.rect(7, top - 3, 2, 1, c); p.rect(6, top - 2, 4, 1, c); p.rect(5, top - 1, 6, 2, c);
        p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN); p.px(7, top - 1, G.C.CR);
      } else {
        p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 2, 2, c); p.rect(9, top - 3, 2, 2, c);
        p.rect(6, top, 4, 1, AM); p.rect(3, top + 1, 10, 1, IN);
      }
    }
  };

  let spriteCache = {};
  G.rawSprite = function (style, dir, f) {
    const s = G.makeCanvas(16, 16);
    if (style.draw) style.draw(s.p, dir, f, style); else paintPerson(s.p, dir, f, style);   // a story may draw its own sprites (animals, robed figures...)
    return s.c;
  };
  G.sprite = function (style, dir, f) {
    const key = style.id + '|' + dir + '|' + f;
    if (!spriteCache[key]) spriteCache[key] = drawnCanvas('person/' + style.id + '/' + dir + '/' + f) || G.rawSprite(style, dir, f);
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
