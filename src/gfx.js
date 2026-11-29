/* gfx.js - procedural art: tiles, people, enemies. Everything is original, drawn in a 16-color pastel and jewel palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  function grass(p) { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13], [9, 14]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); }
  function floor(p) { base(p, BT); p.rect(0, 7, 16, 1, PE); p.rect(0, 15, 16, 1, PE); p.rect(5, 0, 1, 7, PE); p.rect(11, 8, 1, 7, PE); }
  function wallBase(p) { base(p, BT); [3, 7, 11, 15].forEach(y => p.rect(0, y, 16, 1, PE)); }
  function rwallBase(p) { base(p, PW); [0, 4, 8, 12].forEach(x => p.rect(x, 0, 1, 16, IN)); p.rect(5, 6, 2, 1, LV); p.rect(10, 11, 2, 1, LV); }
  function iwall(p) { base(p, SK); p.rect(0, 0, 16, 2, SA); for (let x = 2; x < 16; x += 4) p.rect(x, 3, 1, 9, CR); p.rect(0, 13, 16, 3, WN); }

  TP['.'] = grass;
  TP[','] = p => {                       // tall weeds: scraps happen here
    base(p, MT);
    for (let i = 0; i < 5; i++) {
      const x = 1 + i * 3, top = 2 + ((i * 5) % 4);
      p.rect(x, top, 1, 12 - top, EM);
      p.rect(x + 1, top + 3, 1, 9 - top, EM);
      p.rect(x, top, 1, 2, TL);
    }
  };
  TP['='] = p => { base(p, BT); [[2, 3], [9, 1], [13, 7], [5, 12], [11, 14], [1, 9]].forEach(([x, y]) => p.px(x, y, AM)); p.rect(6, 6, 2, 1, PE); p.rect(12, 11, 2, 1, PE); };
  TP['-'] = p => { base(p, CR); p.rect(0, 0, 16, 1, LV); p.rect(0, 15, 16, 1, LV); p.rect(8, 1, 1, 14, LV); };
  TP['t'] = p => { grass(p); p.rect(7, 11, 3, 5, WN); p.disc(8, 6, 6, TL); p.disc(8, 6, 5, EM); p.rect(5, 3, 2, 1, MT); p.rect(10, 5, 1, 2, MT); };
  TP['p'] = p => { TP['t'](p); [[5, 7], [10, 3], [11, 8], [7, 9]].forEach(([x, y]) => p.px(x, y, BT)); };
  TP['f'] = p => {
    grass(p);
    p.rect(0, 6, 16, 1, WN); p.rect(0, 10, 16, 1, WN);
    for (let i = 0; i < 4; i++) { const x = 1 + i * 4; p.rect(x, 3, 3, 11, WN); p.rect(x + 1, 4, 1, 9, CR); p.px(x + 1, 2, WN); }
  };
  TP['r'] = p => {                       // Finch roof
    base(p, SA);
    for (let k = 0; k < 4; k++) {
      const y = k * 4; p.rect(0, y, 16, 1, IN);
      for (let x = (k % 2) * 4; x < 16; x += 8) p.rect(x, y + 1, 1, 3, IN);
    }
  };
  TP['R'] = p => {                       // Radley roof
    base(p, AY);
    for (let k = 0; k < 4; k++) {
      const y = k * 4; p.rect(0, y, 16, 1, IN);
      for (let x = (k % 2) * 4; x < 16; x += 8) p.rect(x, y + 1, 1, 3, IN);
    }
  };
  TP['w'] = p => wallBase(p);
  TP['W'] = p => rwallBase(p);
  TP['n'] = p => {
    wallBase(p); p.rect(3, 2, 10, 11, WN); p.rect(4, 3, 8, 9, SK); p.rect(7, 3, 2, 9, WN); p.rect(4, 7, 8, 1, WN);
    p.rect(5, 4, 1, 2, CR); p.rect(10, 4, 1, 2, CR);
  };
  TP['N'] = p => {
    rwallBase(p); p.rect(3, 2, 10, 11, IN); p.rect(4, 3, 8, 9, PW);
    [4, 6, 8, 10].forEach(y => p.rect(4, y, 8, 1, IN));
  };
  TP['M'] = p => {          // Radley shutter, slightly ajar
    rwallBase(p); p.rect(3, 2, 10, 11, IN); p.rect(4, 3, 8, 9, IN);
    p.rect(4, 3, 3, 9, PW); [4, 6, 8, 10].forEach(y => p.rect(4, y, 3, 1, IN));
    p.rect(9, 5, 2, 2, BT);
  };
  function door(p, dark) {
    if (dark) {
      rwallBase(p); p.rect(3, 0, 10, 16, IN); p.rect(5, 3, 6, 5, PW); p.rect(5, 9, 6, 5, PW); p.px(10, 8, BT);
    } else {
      wallBase(p); p.rect(3, 0, 10, 16, IN); p.rect(4, 1, 8, 15, RB); p.rect(5, 3, 6, 5, AY); p.rect(5, 9, 6, 5, AY);
      p.rect(6, 4, 4, 3, RB); p.rect(6, 10, 4, 3, RB); p.px(10, 8, AM);
    }
  }
  TP['d'] = p => door(p, false);
  TP['D'] = p => door(p, false);
  TP['Z'] = p => door(p, true);
  TP['G'] = p => {
    grass(p); p.rect(1, 3, 14, 1, IN); p.rect(1, 12, 14, 1, IN);
    for (let x = 3; x <= 12; x += 3) { p.rect(x, 2, 1, 13, IN); p.px(x, 1, IN); }
    p.rect(0, 1, 2, 14, IN); p.rect(14, 1, 2, 14, IN);
  };
  TP['c'] = p => {
    base(p, WN);
    [[4, 4], [11, 4], [4, 11], [11, 11]].forEach(([cx, cy]) => { p.disc(cx, cy, 3, TL); p.disc(cx, cy, 2, EM); p.px(cx, cy, MT); });
  };
  TP['b'] = p => { base(p, MT); p.disc(8, 9, 6, TL); p.disc(8, 9, 5, EM); p.rect(5, 6, 2, 1, MT); p.rect(9, 8, 2, 1, MT); };
  TP['i'] = p => { grass(p); p.rect(7, 9, 2, 7, WN); p.rect(2, 2, 12, 8, WN); p.rect(3, 3, 10, 6, CR); p.rect(4, 4, 8, 1, PW); p.rect(4, 6, 6, 1, PW); };

  /* interior */
  TP['_'] = floor;
  TP['#'] = iwall;
  TP['k'] = p => {
    iwall(p); p.rect(1, 0, 14, 16, WN); p.rect(2, 1, 12, 14, IN);
    p.rect(2, 5, 12, 1, WN); p.rect(2, 10, 12, 1, WN);
    const bk = [RB, SA, EM, AM, AY, TL];
    [4, 9, 14].forEach((yb, r) => {
      for (let i = 0; i < 6; i++) { const h = 3 + ((i + r) % 2); p.rect(3 + i * 2, yb - h + 1, 1, h, bk[(i + r * 2) % 6]); }
    });
  };
  TP['P'] = p => { iwall(p); p.rect(3, 2, 10, 11, AM); p.rect(4, 3, 8, 9, CR); p.disc(8, 6, 2, PE); p.rect(5, 9, 6, 3, SA); };
  TP['u'] = p => { base(p, RB); p.rect(0, 0, 16, 1, AM); p.rect(0, 15, 16, 1, AM); p.rect(7, 7, 2, 2, AM); p.rect(3, 3, 1, 1, CR); p.rect(12, 12, 1, 1, CR); p.rect(12, 3, 1, 1, CR); p.rect(3, 12, 1, 1, CR); };
  TP['T'] = p => { floor(p); p.rect(0, 2, 16, 11, WN); p.rect(1, 3, 14, 9, PE); p.rect(4, 6, 2, 2, CR); p.rect(10, 6, 2, 2, CR); };
  TP['S'] = p => { floor(p); p.rect(0, 0, 16, 14, IN); p.rect(1, 1, 14, 12, SK); p.disc(4, 5, 2, PW); p.disc(11, 5, 2, PW); p.px(4, 5, IN); p.px(11, 5, IN); p.rect(2, 10, 12, 1, CR); };
  TP['A'] = p => { floor(p); p.rect(1, 1, 14, 14, IN); p.rect(2, 2, 12, 12, RB); p.rect(2, 2, 12, 3, AY); p.rect(4, 6, 8, 7, RO); };
  TP['e'] = p => { floor(p); p.rect(1, 3, 14, 10, IN); p.rect(2, 4, 12, 8, SA); p.rect(2, 7, 12, 2, CR); };

  G.tiles = {};
  Object.keys(TP).forEach(ch => {
    const s = G.makeCanvas(16, 16); TP[ch](s.p); G.tiles[ch] = s.c;
  });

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
    if (!spriteCache[key]) { const s = G.makeCanvas(16, 16); paintPerson(s.p, dir, f, style); spriteCache[key] = s.c; }
    return spriteCache[key];
  };

  /* ================= ENEMY ART ================= */
  function artRumor(p) {                       // a gossip bubble with a sly face
    p.rect(4, 2, 32, 22, IN); p.rect(2, 4, 36, 18, IN);
    p.rect(5, 3, 30, 20, RO); p.rect(3, 5, 34, 16, RO);
    for (let i = 0; i < 7; i++) p.rect(9, 23 + i, 8 - i, 1, IN);
    for (let i = 0; i < 6; i++) p.rect(10, 23 + i, 6 - i, 1, RO);
    p.rect(12, 9, 4, 3, IN); p.rect(24, 9, 4, 3, IN);
    p.rect(11, 7, 6, 1, AY); p.rect(23, 7, 6, 1, AY);
    [[13, 16], [15, 15], [17, 16], [19, 15], [21, 16], [23, 15], [25, 16]].forEach(([x, y]) => p.rect(x, y, 2, 1, IN));
    p.px(31, 12, AY); p.px(33, 12, AY); p.px(35, 12, AY);
  }
  function artDog(p) {
    p.rect(38, 8, 3, 11, IN); p.rect(39, 9, 1, 9, WN);                  // tail
    p.rect(12, 12, 27, 12, IN); p.rect(13, 13, 25, 10, WN);             // body
    p.rect(14, 24, 4, 10, IN); p.rect(15, 24, 2, 9, WN);                // legs
    p.rect(33, 24, 4, 10, IN); p.rect(34, 24, 2, 9, WN);
    p.rect(2, 8, 15, 14, IN); p.rect(3, 9, 13, 12, WN);                 // head
    p.rect(0, 13, 6, 7, IN); p.rect(1, 14, 4, 5, PE);                   // snout
    p.rect(0, 13, 2, 2, IN);                                            // nose
    p.rect(11, 3, 5, 9, IN); p.rect(12, 4, 3, 7, AM);                   // ear
    p.rect(8, 11, 3, 2, CR); p.px(8, 11, IN);                           // eye
    p.rect(2, 18, 4, 1, IN); p.px(3, 19, CR); p.px(5, 19, CR);          // snarl
  }
  function artHornet(p) {
    p.disc(15, 7, 5, SA); p.disc(15, 7, 4, SK);                         // wings
    p.disc(22, 8, 4, SA); p.disc(22, 8, 3, SK);
    p.disc(18, 16, 7, IN); p.disc(18, 16, 6, BT);                       // body
    p.rect(13, 13, 11, 2, IN); p.rect(13, 18, 11, 2, IN);
    p.disc(8, 16, 4, IN); p.disc(8, 16, 3, AM); p.rect(6, 15, 2, 2, CR); // head
    p.rect(25, 15, 5, 3, IN); p.rect(30, 16, 2, 1, IN);                 // stinger
    p.rect(12, 23, 1, 3, IN); p.rect(18, 23, 1, 3, IN); p.rect(23, 22, 1, 3, IN);
  }
  function artDread(p) {
    for (let i = 0; i < 12; i++) { const half = 4 + i * 2; p.rect(32 - half, 2 + i, half * 2, 1, AY); }
    p.rect(46, 3, 5, 8, IN);                                            // chimney
    p.rect(4, 13, 56, 2, IN);
    p.rect(6, 14, 52, 31, IN); p.rect(8, 16, 48, 27, PW);               // house
    p.rect(12, 20, 12, 13, IN); p.rect(13, 21, 10, 11, LV);             // left window (shuttered)
    [23, 26, 29].forEach(y => p.rect(13, y, 10, 1, IN));
    p.rect(40, 20, 12, 13, IN); p.rect(41, 21, 10, 11, IN);             // right window (watching)
    p.rect(43, 25, 2, 2, BT); p.rect(47, 25, 2, 2, BT);
    p.rect(27, 28, 10, 17, IN); p.rect(29, 30, 6, 6, AY); p.rect(29, 37, 6, 6, AY);
    p.rect(2, 45, 60, 3, IN); p.rect(26, 48, 12, 2, IN);
    p.rect(10, 38, 6, 1, IN); p.rect(44, 38, 6, 1, IN);
  }
  const ARTS = { rumor: [40, 32, artRumor], dog: [42, 34, artDog], hornet: [32, 28, artHornet], dread: [64, 52, artDread] };
  const artCache = {};
  G.art = function (name) {
    if (!artCache[name]) { const a = ARTS[name]; const s = G.makeCanvas(a[0], a[1]); a[2](s.p); artCache[name] = s.c; }
    return artCache[name];
  };

  /* Scout seen from behind for the battle screen (24x24, drawn at 2x) */
  G.scoutBack = function () {
    const L = (G.scoutLook && G.scoutLook()) || {};                  // what Scout is wearing (the story supplies it)
    const key = [L.hat ? L.hat.kind + L.hat.color : '', L.shirt == null ? '' : L.shirt, L.boots == null ? '' : L.boots].join('|');
    G._sb = G._sb || {};
    if (G._sb[key]) return G._sb[key];
    const s = G.makeCanvas(24, 24), p = s.p;
    p.disc(12, 8, 7, IN); p.disc(12, 8, 6, AM);            // hair
    p.rect(4, 8, 2, 4, IN); p.rect(5, 9, 1, 2, PE);        // ears
    p.rect(18, 8, 2, 4, IN); p.rect(18, 9, 1, 2, PE);
    p.rect(10, 14, 4, 2, PE);                              // neck
    p.rect(3, 15, 18, 8, IN);                              // shoulders + body outline
    const sl = L.shirt == null ? CR : L.shirt;
    p.rect(4, 16, 4, 5, sl); p.rect(16, 16, 4, 5, sl);     // shirt sleeves
    p.rect(8, 16, 8, 6, SA);                               // overalls
    p.rect(9, 16, 1, 4, IN); p.rect(14, 16, 1, 4, IN);     // straps
    p.rect(9, 20, 6, 2, IN); p.rect(10, 21, 4, 1, SA);     // back pocket
    const bc = L.boots == null ? IN : L.boots;
    p.rect(7, 22, 4, 2, bc); p.rect(13, 22, 4, 2, bc);     // feet
    if (L.hat) {
      const c = L.hat.color, k = L.hat.kind;
      if (k === 'crown') { p.rect(7, 2, 10, 3, c); p.rect(7, 0, 2, 2, c); p.rect(11, 0, 2, 2, c); p.rect(15, 0, 2, 2, c); }
      else if (k === 'cone') { p.rect(10, 0, 4, 2, c); p.rect(8, 2, 8, 3, c); }
      else { p.rect(7, 0, 2, 2, c); p.rect(15, 0, 2, 2, c); p.rect(7, 2, 10, 3, c); p.rect(8, 4, 8, 1, AM); p.rect(4, 5, 16, 2, IN); }
    }
    G._sb[key] = s.c; return G._sb[key];
  };

  /* mockingbird (title screen) */
  G.drawBird = function (x, y) {
    G.rect(x - 2, y + 19, 40, 2, WN);                                   // branch
    G.rect(x + 1, y + 12, 11, 2, PW); G.rect(x + 3, y + 14, 8, 1, PW);  // tail
    G.disc(x + 14, y + 10, 5, PW); G.disc(x + 18, y + 10, 5, PW);       // body
    G.disc(x + 18, y + 12, 3, LV);                                      // belly
    G.rect(x + 12, y + 8, 7, 2, CR);                                    // wing bar
    G.disc(x + 25, y + 6, 4, PW);                                       // head
    G.rect(x + 29, y + 6, 5, 2, AM); G.px(x + 33, y + 7, AM);           // beak
    G.px(x + 26, y + 5, IN);                                            // eye
    G.rect(x + 15, y + 15, 1, 4, IN); G.rect(x + 19, y + 15, 1, 4, IN); // legs
  };
})();
