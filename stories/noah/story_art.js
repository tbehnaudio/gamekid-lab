/* story_art.js - STORY (Noah's Ark). The pictures: map tiles and Noah's back view.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  function earth(p) { base(p, BT); [[2, 3], [9, 1], [13, 8], [5, 12], [11, 14]].forEach(([x, y]) => p.px(x, y, PE)); p.rect(6, 6, 2, 1, PE); }
  function grass(p) { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); }
  function tent(p) { base(p, PE); for (let x = 1; x < 16; x += 5) p.rect(x, 0, 1, 16, AM); p.rect(0, 0, 16, 1, WN); p.rect(0, 15, 16, 1, WN); }

  TP['.'] = earth;
  TP['g'] = grass;
  TP['h'] = p => { base(p, MT); p.rect(0, 5, 16, 1, EM); p.rect(0, 12, 16, 1, EM); p.px(4, 2, CR); p.px(11, 9, CR); };   // hillside
  TP['p'] = p => { base(p, PE); [[3, 2], [10, 5], [6, 10], [13, 13], [1, 14]].forEach(([x, y]) => p.px(x, y, AM)); };      // worn path
  TP['#'] = p => { base(p, WN); p.disc(5, 6, 4, AY); p.disc(11, 10, 4, AY); p.rect(3, 5, 3, 1, LV); p.rect(10, 9, 2, 1, LV); }; // rock
  TP['t'] = p => { earth(p); p.rect(7, 10, 3, 6, WN); p.disc(8, 6, 6, TL); p.disc(8, 6, 5, EM); p.px(5, 5, MT); p.px(10, 4, MT); p.px(8, 8, IN); p.px(11, 7, IN); }; // olive tree
  TP['T'] = tent;
  TP['D'] = p => { tent(p); p.rect(4, 2, 8, 14, IN); p.rect(5, 3, 6, 13, WN); p.rect(5, 3, 2, 13, AM); };                 // tent door, flap tied back
  TP['W'] = p => { earth(p); p.disc(8, 9, 6, IN); p.disc(8, 9, 5, LV); p.disc(8, 9, 3, SA); p.rect(2, 1, 2, 9, WN); p.rect(12, 1, 2, 9, WN); p.rect(2, 1, 12, 2, WN); p.rect(7, 3, 1, 4, IN); }; // well
  TP['F'] = p => { base(p, BT); for (let x = 1; x < 16; x += 3) { p.rect(x, 3, 1, 12, AM); p.rect(x, 1, 1, 3, PE); p.px(x + 1, 2, AM); } };                // ripe grain
  TP['f'] = p => { earth(p); p.rect(0, 6, 16, 2, WN); p.rect(0, 11, 16, 2, WN); p.rect(2, 3, 2, 12, WN); p.rect(12, 3, 2, 12, WN); };                       // pen fence
  TP['A'] = p => { base(p, MT); p.rect(2, 8, 12, 7, IN); p.rect(3, 9, 12 - 2, 5, LV); p.rect(4, 5, 8, 4, IN); p.rect(5, 6, 6, 2, PW); p.px(6, 11, PW); p.px(10, 12, PW); }; // altar of stones
  TP['S'] = p => { earth(p); p.disc(8, 9, 5, IN); p.disc(8, 9, 4, CR); p.rect(11, 6, 4, 4, IN); p.rect(12, 7, 2, 2, PE); p.rect(5, 13, 1, 3, IN); p.rect(10, 13, 1, 3, IN); };   // sheep
  TP['w'] = p => { base(p, SK); p.rect(1, 4, 5, 1, CR); p.rect(9, 10, 5, 1, CR); p.rect(5, 13, 3, 1, SA); p.rect(11, 2, 3, 1, SA); };                       // stream
  TP['B'] = p => { base(p, SK); p.rect(0, 2, 16, 12, WN); [1, 5, 9, 13].forEach(x => p.rect(x, 2, 1, 12, IN)); p.rect(0, 2, 16, 1, IN); p.rect(0, 13, 16, 1, IN); };          // plank bridge
  TP['L'] = p => { earth(p); p.rect(1, 9, 14, 5, IN); p.rect(2, 10, 12, 3, WN); p.rect(3, 5, 10, 5, IN); p.rect(4, 6, 8, 3, WN); p.disc(3, 11, 1, PE); p.disc(12, 7, 1, PE); }; // cut logs
  TP['o'] = p => { earth(p); p.rect(7, 7, 2, 2, CR); p.px(6, 8, LV); p.px(9, 7, LV); p.px(8, 5, CR); p.px(8, 10, CR); };        // something small catching the light
  const post = p => { earth(p); p.rect(1, 2, 2, 13, WN); p.rect(13, 2, 2, 13, WN); p.px(1, 1, IN); p.px(14, 1, IN); };             // the gateposts
  TP['1'] = p => { post(p); p.rect(1, 11, 14, 2, WN); p.rect(1, 13, 14, 1, IN); };                                             // one rail up
  TP['2'] = p => { TP['1'](p); p.rect(1, 7, 14, 2, WN); p.rect(1, 9, 14, 1, IN); };                                            // two
  TP['H'] = p => { TP['2'](p); p.rect(1, 3, 14, 2, WN); p.rect(1, 5, 14, 1, IN); p.px(3, 4, AM); p.px(12, 8, AM); p.px(3, 12, AM); }; // three, pegged
  G.addTiles(TP);

  /* ================= PEOPLE: robed figures with more detail than the shared painter =================
     o = { robe, trim, hair, skin, beard: true, scarf: color }. Used through the engine's style.draw hook. */
  G.drawRobed = function (p, dir, f, o) {
    const skin = o.skin == null ? PE : o.skin, robe = o.robe, trim = o.trim == null ? AM : o.trim, hair = o.hair;
    const top = o.scarf == null ? hair : o.scarf, side = dir === 'left' || dir === 'right', L = dir === 'left';
    // sandals: both down when standing, one at a time when walking
    const fx = side ? [6, 9] : [5, 9];
    if (f !== 2) p.rect(fx[0], 15, 2, 1, WN);
    if (f !== 1) p.rect(fx[1], 15, 2, 1, WN);
    // robe: shoulders, a wider skirt, a sash and a hem
    p.rect(4, 7, 8, 5, IN); p.rect(5, 7, 6, 5, robe);
    p.rect(3, 11, 10, 4, IN); p.rect(4, 11, 8, 3, robe); p.rect(4, 14, 8, 1, trim);
    p.rect(5, 10, 6, 1, trim);
    if (!side) { p.px(4, 9, skin); p.px(11, 9, skin); if (dir === 'down') { p.px(7, 12, IN); p.px(8, 13, IN); } }       // hands, a fold
    else p.px(L ? 5 : 10, 9, skin);
    // head
    p.rect(4, 1, 8, 7, IN); p.rect(5, 2, 6, 5, skin);
    if (dir === 'up') { p.rect(5, 2, 6, 5, top); if (o.scarf != null) p.rect(5, 7, 6, 1, top); return; }
    p.rect(5, 2, 6, 2, top);
    if (dir === 'down') {
      p.px(6, 4, IN); p.px(9, 4, IN);
      if (o.scarf != null) { p.rect(5, 4, 1, 3, top); p.rect(10, 4, 1, 3, top); p.px(4, 7, top); p.px(11, 7, top); }
      if (o.beard) { p.rect(5, 6, 6, 1, hair); p.px(5, 5, hair); p.px(10, 5, hair); p.rect(6, 7, 4, 1, hair); p.rect(7, 8, 2, 1, hair); }
    } else {
      const bx = L ? 8 : 5;                                   // the back of the head
      p.rect(bx, 2, 3, o.scarf != null ? 5 : 3, top);
      p.px(L ? 6 : 9, 4, IN);
      if (o.scarf != null) p.px(L ? 9 : 6, 7, top);
      if (o.beard) { p.rect(L ? 5 : 9, 6, 2, 1, hair); p.px(L ? 5 : 10, 5, hair); p.px(L ? 5 : 10, 7, hair); }
    }
  };

  /* ================= THE EWE (16x16) ================= */
  G.drawEwe = function (p, dir, f) {
    const side = dir === 'left' || dir === 'right', L = dir === 'left';
    if (side) {
      if (f !== 2) p.rect(L ? 6 : 9, 13, 1, 3, IN);
      if (f !== 1) p.rect(L ? 11 : 4, 13, 1, 3, IN);
      p.disc(L ? 9 : 6, 9, 5, IN); p.disc(L ? 9 : 6, 9, 4, CR);
      p.px(L ? 8 : 7, 7, LV); p.px(L ? 11 : 4, 10, LV); p.px(L ? 10 : 5, 6, LV);                 // curls of wool
      p.rect(L ? 1 : 11, 6, 4, 5, IN); p.rect(L ? 2 : 12, 7, 2, 3, PE); p.px(L ? 2 : 13, 8, IN);  // head and eye
      p.px(L ? 4 : 11, 5, IN);                                                                   // ear
    } else {
      if (f !== 2) p.rect(5, 13, 1, 3, IN);
      if (f !== 1) p.rect(10, 13, 1, 3, IN);
      p.disc(8, 8, 5, IN); p.disc(8, 8, 4, CR);
      p.px(6, 6, LV); p.px(10, 7, LV); p.px(7, 10, LV);
      if (dir === 'down') { p.rect(6, 8, 4, 5, IN); p.rect(7, 9, 2, 3, PE); p.px(7, 10, IN); p.px(8, 10, IN); p.px(5, 8, IN); p.px(10, 8, IN); }
      else p.rect(7, 12, 2, 2, CR);                                                              // tail
    }
  };

  /* ================= NOAH, seen from behind (24x24, for the engine's battle screen) ================= */
  G.noahBack = function () {
    if (G._nb) return G._nb;
    const s = G.makeCanvas(24, 24), p = s.p;
    p.disc(12, 8, 7, IN); p.disc(12, 8, 6, LV);            // gray hair
    p.rect(10, 14, 4, 2, PE);                              // neck
    p.rect(3, 15, 18, 9, IN);                              // shoulders and robe
    p.rect(4, 16, 16, 8, SA);
    p.rect(11, 16, 2, 8, AM);                              // sash down the back
    G._nb = s.c; return G._nb;
  };
})();
