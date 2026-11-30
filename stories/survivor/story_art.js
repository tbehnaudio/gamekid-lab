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
  TP['e'] = p => { base(p, PE); p.rect(0, 12, 16, 4, SK); p.rect(0, 11, 16, 1, CR); p.px(4, 5, AM); p.px(11, 8, AM); };                                // wet sand at the water's edge
  TP['w'] = p => { base(p, SK); p.rect(2, 4, 5, 1, CR); p.rect(10, 10, 4, 1, CR); p.rect(8, 2, 3, 1, SA); p.rect(1, 13, 3, 1, SA); };                  // shallow sea
  TP['W'] = p => { base(p, SA); p.rect(3, 5, 4, 1, SK); p.rect(10, 11, 4, 1, SK); };                                                                   // deep sea
  TP['r'] = p => { sand(p); p.disc(5, 6, 5, IN); p.disc(5, 6, 4, LV); p.disc(11, 11, 4, IN); p.disc(11, 11, 3, PW); p.px(4, 4, CR); p.px(10, 10, LV); };   // rocks
  TP['H'] = p => { base(p, AM); [0, 5, 10, 15].forEach(x => p.rect(x, 0, 1, 16, WN)); p.rect(0, 0, 16, 4, EM); p.rect(0, 4, 16, 1, IN); [2, 7, 12].forEach(x => p.rect(x, 1, 2, 2, MT)); };   // the shelter: bamboo under palm thatch
  TP['f'] = p => { sand(p); p.disc(8, 10, 6, IN); p.disc(8, 10, 5, LV); p.disc(8, 10, 3, IN); p.rect(6, 5, 4, 6, RB); p.rect(7, 3, 2, 6, AM); p.px(7, 7, BT); p.px(8, 6, BT); };   // the fire
  TP['M'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(3, 2, 10, 7, IN); p.rect(4, 3, 8, 5, AM); p.rect(6, 5, 4, 2, IN); p.rect(13, 2, 2, 3, RB); };   // tree mail
  TP['F'] = p => { sand(p); p.rect(4, 1, 1, 15, IN); p.rect(5, 1, 9, 7, IN); p.rect(5, 2, 8, 5, RB); p.rect(7, 3, 4, 3, BT); };                          // the tribe flag
  const pack = (p, x, y) => { p.rect(x + 1, y, 6, 1, IN); p.rect(x, y + 1, 8, 7, IN); p.rect(x + 1, y + 2, 6, 5, SA); p.rect(x + 2, y + 4, 4, 2, SK); p.rect(x + 3, y + 1, 2, 1, WN); };
  TP['k'] = p => { sand(p); p.rect(4, 12, 9, 1, PE); pack(p, 4, 4); };                                                                                  // the backpack, set down on sand
  TP['K'] = p => { grass(p); p.rect(4, 12, 9, 1, EM); pack(p, 4, 4); };                                                                                 // the backpack, set down on grass
  TP['i'] = p => { grass(p); p.rect(6, 5, 5, 8, IN); p.rect(7, 6, 3, 6, BT); p.px(8, 7, RB); p.rect(7, 10, 3, 1, AM); p.px(8, 4, IN); p.px(8, 3, WN); };   // the idol, lying where it fell
  G.addTiles(TP);

  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    pack:    { name: 'BACKPACK', icon: p => pack(p, 0, 0) },
    idol:    { name: 'HIDDEN IDOL', hold: false, icon: p => { p.rect(2, 0, 4, 8, IN); p.rect(3, 1, 2, 6, BT); p.px(3, 2, RB); p.rect(3, 5, 2, 1, AM); } },
    coconut: { name: 'COCONUT', hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, WN); p.px(3, 3, AM); p.px(5, 3, IN); } },
    bamboo:  { name: 'BAMBOO', hold: false, icon: p => { p.rect(1, 0, 2, 8, MT); p.rect(4, 0, 2, 8, MT); p.rect(1, 3, 2, 1, EM); p.rect(4, 5, 2, 1, EM); p.px(6, 1, EM); } }
  });
})();
