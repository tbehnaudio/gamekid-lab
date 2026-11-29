/* gfx.js - ENGINE. Drawing helpers every story shares: the tile registry, the 16x16 person painter
   and the enemy-art registry. The pictures themselves belong to each story: a story registers its
   tiles with G.addTiles() and its battle art with G.addArt() (see stories/<name>/story_art.js). */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  /* painters: { mapChar: function (painter) {...} }. Each is drawn once onto its own small canvas. */
  G.tiles = {};
  G.addTiles = function (painters) {
    Object.keys(painters).forEach(ch => {
      const s = G.makeCanvas(16, 16); painters[ch](s.p); G.tiles[ch] = s.c;
    });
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
  }
  const spriteCache = {};
  G.sprite = function (style, dir, f) {
    const key = style.id + '|' + dir + '|' + f;
    if (!spriteCache[key]) {
      const s = G.makeCanvas(16, 16);
      if (style.draw) style.draw(s.p, dir, f, style); else paintPerson(s.p, dir, f, style);   // a story may draw its own sprites (animals, robed figures...)
      spriteCache[key] = s.c;
    }
    return spriteCache[key];
  };

  /* ================= ENEMY ART ================= */
  /* arts: { name: [width, height, function (painter) {...}] }. Drawn the first time it is asked for. */
  const ARTS = {};
  G.addArt = function (arts) { Object.assign(ARTS, arts); };
  const artCache = {};
  G.art = function (name) {
    if (!artCache[name]) { const a = ARTS[name]; const s = G.makeCanvas(a[0], a[1]); a[2](s.p); artCache[name] = s.c; }
    return artCache[name];
  };
})();
