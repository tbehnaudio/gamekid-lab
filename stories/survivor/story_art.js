/* story_art.js - STORY (Survivor test island). The pictures: map tiles and item icons.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  function sand(p) { base(p, BT); [[2, 3], [9, 1], [13, 8], [5, 12], [11, 14]].forEach(([x, y]) => p.px(x, y, PE)); p.rect(6, 6, 2, 1, PE); }
  function grass(p) { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); }
  function bush(p) { p.disc(8, 9, 6, IN); p.disc(8, 9, 5, EM); p.disc(6, 7, 2, MT); p.px(10, 10, TL); p.px(7, 11, TL); p.px(11, 7, TL); }

  TP['s'] = sand;
  TP['g'] = grass;
  TP['p'] = p => { base(p, PE); [[3, 2], [10, 5], [6, 10], [13, 13], [1, 14]].forEach(([x, y]) => p.px(x, y, AM)); };          // worn path
  TP['#'] = p => { base(p, TL); p.disc(4, 5, 5, EM); p.disc(12, 4, 4, EM); p.disc(8, 12, 5, EM); p.px(3, 4, MT); p.px(12, 3, MT); p.px(7, 11, MT); p.px(13, 12, IN); p.px(2, 12, IN); };   // thick jungle
  TP['t'] = p => { grass(p); p.rect(7, 9, 3, 7, WN); p.disc(8, 6, 6, IN); p.disc(8, 6, 5, EM); p.px(5, 5, MT); p.px(10, 4, MT); p.px(8, 8, TL); };       // a jungle tree
  TP['b'] = p => { grass(p); bush(p); };                                                                                                              // a bush
  TP['B'] = p => { grass(p); bush(p); p.px(9, 5, CR); p.px(10, 5, RO); p.px(9, 6, RO); };                                                             // the bush that is not like the others: one small flower
  TP['o'] = p => { base(p, PE); p.disc(0, 4, 4, EM); p.disc(0, 12, 4, EM); p.disc(15, 4, 4, EM); p.disc(15, 12, 4, EM); p.px(7, 6, AM); p.px(9, 11, AM); };   // a gap pushed through the bushes
  TP['O'] = p => { grass(p); p.rect(6, 8, 5, 8, WN); p.rect(7, 8, 1, 8, AM); p.disc(8, 5, 7, IN); p.disc(8, 5, 6, TL); p.disc(6, 4, 3, EM); p.disc(11, 6, 2, EM); p.px(4, 7, AM); p.px(12, 3, AM); };   // the old tree
  TP['m'] = p => { grass(p); [3, 7, 11].forEach((x, i) => { p.rect(x, 1 + i, 2, 15 - i, IN); p.rect(x, 1 + i, 1, 15 - i, MT); [4, 9, 13].forEach(y => p.rect(x, y, 2, 1, EM)); p.rect(x + 2, 3 + i * 2, 3, 1, EM); }); };   // bamboo
  TP['P'] = p => { sand(p); p.rect(5, 14, 7, 1, PE);                                                                                                  // a palm with coconuts
    p.rect(7, 7, 3, 9, IN); p.rect(8, 7, 1, 9, WN); p.px(8, 9, AM); p.px(8, 12, AM);                                                                    // trunk
    [[5, 1, 6, 5], [2, 3, 5, 3], [9, 3, 5, 3], [0, 5, 3, 3], [13, 5, 3, 3], [1, 8, 2, 2], [13, 8, 2, 2]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, IN));   // fronds, outlined
    [[6, 2, 4, 3], [3, 4, 4, 1], [9, 4, 4, 1], [1, 6, 2, 1], [13, 6, 2, 1], [1, 8, 1, 1], [14, 8, 1, 1]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    p.px(7, 3, MT); p.px(4, 4, MT); p.px(11, 4, MT);
    p.rect(6, 6, 2, 2, WN); p.rect(9, 6, 2, 2, WN); p.px(6, 6, AM); p.px(9, 6, AM); };
  TP['e'] = p => { base(p, PE); [[4, 5], [11, 8], [2, 12], [13, 2]].forEach(([x, y]) => p.px(x, y, AM)); p.rect(7, 11, 2, 1, BT); };                   // wet sand at the water's edge
  TP['v'] = p => { TP['w'](p); p.rect(0, 0, 16, 1, CR); p.rect(3, 1, 4, 1, CR); p.rect(11, 1, 3, 1, CR); };                                            // shallow sea with foam along its top: where a level shore meets the water
  TP['w'] = p => { base(p, SK); p.rect(2, 4, 5, 1, CR); p.rect(10, 10, 4, 1, CR); p.rect(8, 2, 3, 1, SA); p.rect(1, 13, 3, 1, SA); };                  // shallow sea
  TP['W'] = p => { base(p, SA); p.rect(3, 5, 4, 1, SK); p.rect(10, 11, 4, 1, SK); };                                                                   // deep sea
  TP['r'] = p => { sand(p); p.disc(5, 6, 5, IN); p.disc(5, 6, 4, LV); p.disc(11, 11, 4, IN); p.disc(11, 11, 3, PW); p.px(4, 4, CR); p.px(10, 10, LV); };   // rocks
  TP['H'] = p => { base(p, AM); [0, 5, 10, 15].forEach(x => p.rect(x, 0, 1, 16, WN)); p.rect(0, 0, 16, 4, EM); p.rect(0, 4, 16, 1, IN); [2, 7, 12].forEach(x => p.rect(x, 1, 2, 2, MT)); };   // the shelter: bamboo under palm thatch
  TP['f'] = p => { TP['p'](p); p.disc(8, 10, 6, IN); p.disc(8, 10, 5, LV); p.disc(8, 10, 3, IN); p.rect(6, 5, 4, 6, RB); p.rect(7, 3, 2, 6, AM); p.px(7, 7, BT); p.px(8, 6, BT); };   // the fire
  TP['M'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(3, 2, 10, 7, IN); p.rect(4, 3, 8, 5, AM); p.rect(6, 5, 4, 2, IN); p.rect(13, 2, 2, 3, RB); };   // tree mail
  TP['F'] = p => { sand(p); p.rect(4, 1, 1, 15, IN); p.rect(5, 1, 9, 7, IN); p.rect(5, 2, 8, 5, RB); p.rect(7, 3, 4, 3, BT); };                          // the tribe flag
  /* out on the big island (world.js) */
  TP['q'] = p => { base(p, MT); [[1, 3], [9, 6], [5, 12], [12, 13]].forEach(([x, y]) => p.rect(x, y, 3, 1, TL)); [[4, 2], [13, 4], [2, 9], [10, 10], [7, 14]].forEach(([x, y]) => { p.rect(x, y, 1, 3, EM); p.px(x + 1, y + 1, EM); }); p.rect(6, 7, 2, 1, SK); };   // marsh: wet ground, reeds, a glint of water
  TP['y'] = p => { grass(p); [[3, 2, RO], [10, 4, AY], [6, 8, CR], [13, 10, RO], [2, 12, AY], [9, 13, RO]].forEach(([x, y, c]) => { p.px(x, y, c); p.px(x + 1, y, c); p.px(x, y + 1, c); p.px(x + 1, y + 1, IN === c ? c : BT); }); };   // a meadow in flower
  TP['X'] = p => { TP['p'](p); p.rect(4, 13, 9, 2, AM); p.rect(5, 1, 6, 13, IN); p.rect(6, 2, 4, 11, LV); p.rect(6, 2, 1, 11, CR); p.rect(7, 4, 2, 1, PW); p.rect(7, 7, 2, 2, PW); p.px(8, 11, PW); };   // the standing stone
  TP['S'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(2, 2, 12, 7, IN); p.rect(3, 3, 10, 5, BT); p.rect(4, 5, 6, 1, WN); p.rect(10, 4, 1, 3, WN); p.px(11, 5, WN); };   // a signpost: an arrow
  /* Things lying on the ground (the backpack, a coconut, the idol) are not tiles of their own: data.js lays the
     item's icon over whatever ground it is on. */
  G.addTiles(TP);
  const pack = (p, x, y) => { p.rect(x + 1, y, 6, 1, IN); p.rect(x, y + 1, 8, 7, IN); p.rect(x + 1, y + 2, 6, 5, AM); p.rect(x + 1, y + 2, 6, 1, BT); p.rect(x + 2, y + 4, 4, 2, WN); p.rect(x + 3, y + 4, 2, 1, BT); };   // canvas, with a pocket

  /* ================= BIG THINGS (16x16, drawn over whatever ground they stand on) =================
     The sleeping mat, and what the production crew can place to hide something in (see the crew view). */
  G.ISLAND_ART = {
    bush: bush,
    fern: p => { [[8, 5, 12], [5, 7, 13], [11, 7, 13], [3, 10, 14], [13, 10, 14]].forEach(([x, y, to]) => p.rect(x, y, 1, to - y, IN));
      [[8, 6, 12], [5, 8, 13], [11, 8, 13], [3, 11, 14], [13, 11, 14]].forEach(([x, y, to]) => { p.rect(x - 1, y, 1, to - y - 1, EM); p.rect(x + 1, y, 1, to - y - 1, EM); });
      p.rect(6, 12, 5, 2, IN); p.rect(7, 12, 3, 1, MT); p.px(8, 5, MT); p.px(5, 7, MT); p.px(11, 7, MT); },
    rock: p => { p.disc(7, 9, 5, IN); p.disc(7, 9, 4, LV); p.disc(12, 12, 3, IN); p.disc(12, 12, 2, PW); p.px(5, 7, CR); p.px(6, 7, CR); p.px(11, 11, LV); p.rect(4, 13, 6, 1, PW); },
    log: p => { p.rect(1, 7, 14, 7, IN); p.rect(2, 8, 12, 5, WN); p.rect(2, 8, 12, 1, AM); p.rect(11, 8, 3, 5, PE); p.rect(12, 9, 1, 3, AM); p.px(5, 10, IN); p.px(8, 11, IN); p.px(4, 12, AM); },
    mound: p => { p.rect(5, 8, 6, 1, AM); p.rect(3, 9, 10, 1, AM); p.rect(2, 10, 12, 4, AM); p.rect(5, 9, 6, 1, BT); p.rect(3, 10, 10, 3, BT); p.px(6, 10, CR); p.px(9, 11, PE); p.px(5, 12, PE); p.px(11, 12, PE); },
    mat: p => { p.rect(2, 1, 12, 14, IN); p.rect(3, 2, 10, 12, AM); [4, 7, 10].forEach(y => p.rect(3, y + 1, 10, 1, WN)); p.rect(4, 2, 8, 3, CR); p.rect(4, 4, 8, 1, LV); }
  };

  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    pack:    { name: 'BACKPACK', hold: false, icon: p => pack(p, 0, 0) },
    idol:    { name: 'HIDDEN IDOL', hold: false, icon: p => { p.rect(2, 0, 4, 8, IN); p.rect(3, 1, 2, 6, BT); p.px(3, 2, RB); p.rect(3, 5, 2, 1, AM); } },
    advantage: { name: 'ADVANTAGE', hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(2, 2, 4, 4, CR); p.rect(3, 3, 2, 1, IN); p.px(4, 5, RB); p.px(3, 5, RB); } },
    note:    { name: 'NOTE', hold: false, icon: p => { p.rect(1, 0, 6, 8, IN); p.rect(2, 1, 4, 6, BT); p.rect(3, 2, 2, 1, WN); p.rect(3, 4, 2, 1, WN); } },
    coconut: { name: 'COCONUT', hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, WN); p.px(3, 3, AM); p.px(5, 3, IN); } },
    bamboo:  { name: 'BAMBOO', hold: false, icon: p => { p.rect(1, 0, 2, 8, MT); p.rect(4, 0, 2, 8, MT); p.rect(1, 3, 2, 1, EM); p.rect(4, 5, 2, 1, EM); p.px(6, 1, EM); } }
  });
})();
