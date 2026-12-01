/* story_art.js - STORY (Noah's Ark). The pictures: map tiles and Noah's back view.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const L = G.LIB, base = L.base;                                          // the shared library of forms (src/tile_library.js)
  const earth = L.sand;                                          // ground that is bare earth
  const grass = L.grass;
  function tent(p) { base(p, PE); for (let x = 1; x < 16; x += 5) p.rect(x, 0, 1, 16, AM); p.rect(0, 0, 16, 1, WN); p.rect(0, 15, 16, 1, WN); }

  TP['.'] = earth;
  TP['g'] = grass;
  TP['h'] = p => { base(p, MT); p.rect(0, 5, 16, 1, EM); p.rect(0, 12, 16, 1, EM); p.px(4, 2, CR); p.px(11, 9, CR); };   // hillside
  TP['p'] = L.path;                                                    // worn path
  TP['#'] = p => { base(p, WN); p.disc(5, 6, 4, AY); p.disc(11, 10, 4, AY); p.rect(3, 5, 3, 1, LV); p.rect(10, 9, 2, 1, LV); }; // rock
  TP['t'] = L.tree(earth);                                             // olive tree
  TP['T'] = tent;
  TP['D'] = p => { tent(p); p.rect(4, 2, 8, 14, IN); p.rect(5, 3, 6, 13, WN); p.rect(5, 3, 2, 13, AM); };                 // tent door, flap tied back
  TP['W'] = p => { earth(p); p.disc(8, 9, 6, IN); p.disc(8, 9, 5, LV); p.disc(8, 9, 3, SA); p.rect(2, 1, 2, 9, WN); p.rect(12, 1, 2, 9, WN); p.rect(2, 1, 12, 2, WN); p.rect(7, 3, 1, 4, IN); }; // well
  TP['F'] = p => { base(p, BT); for (let x = 1; x < 16; x += 3) { p.rect(x, 3, 1, 12, AM); p.rect(x, 1, 1, 3, PE); p.px(x + 1, 2, AM); } };                // ripe grain
  TP['f'] = L.fence(earth);                                            // pen fence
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
  /* Chapter 2: the building ground */
  TP[','] = p => { base(p, PE); p.px(3, 4, AM); p.px(11, 2, AM); p.px(7, 10, AM); p.px(13, 13, AM); p.px(1, 13, CR); p.px(9, 6, CR); };      // levelled ground, raked flat
  TP['i'] = p => { TP[','](p); p.rect(6, 12, 5, 2, AM); p.rect(7, 4, 3, 9, IN); p.rect(8, 5, 1, 8, WN); p.rect(6, 3, 5, 2, IN); p.rect(7, 3, 3, 1, PE); p.px(10, 7, CR); p.px(11, 8, CR); };   // a stake, with the cord tied on
  TP['Y'] = p => { grass(p); p.rect(7, 9, 2, 7, IN); p.rect(7, 10, 1, 6, WN); [[8, 0, 1], [7, 1, 3], [6, 3, 5], [5, 5, 7], [4, 7, 9], [3, 9, 11]].forEach(([x, y, w]) => { p.rect(x - 1, y, w + 2, 2, IN); p.rect(x, y, w, 2, EM); p.px(x + 1, y, MT); }); };   // a gopher tree: tall and straight
  TP['k'] = p => { grass(p); p.disc(8, 9, 6, IN); p.disc(7, 8, 3, WN); p.px(5, 7, PW); p.px(9, 10, PW); p.rect(10, 5, 2, 1, AY); };   // the pitch seep
  G.addTiles(TP);

  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    jar:     { name: 'WATER JAR',     icon: p => { p.rect(2, 0, 4, 1, IN); p.rect(3, 1, 2, 1, WN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, AM); p.rect(2, 3, 4, 1, SK); p.px(2, 5, PE); } },
    rail:    { name: 'RAIL',          icon: p => { p.rect(0, 2, 8, 4, IN); p.rect(0, 3, 8, 2, WN); p.rect(1, 3, 3, 1, AM); p.px(6, 4, AM); } },
    cord:    { name: 'MEASURING CORD', icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, PE); p.px(4, 4, IN); p.rect(6, 5, 2, 1, IN); p.px(7, 6, IN); p.px(3, 2, CR); p.px(5, 6, AM); } },
    grain:   { name: 'FIRST GRAIN',   icon: p => { [1, 3, 5].forEach(x => { p.rect(x, 1, 1, 6, AM); p.rect(x, 0, 2, 2, BT); }); p.rect(0, 5, 7, 1, WN); p.rect(2, 6, 3, 2, AM); } },
    leaf:    { name: 'OLIVE LEAF',    hold: false, icon: p => { p.rect(2, 1, 4, 5, EM); p.rect(1, 2, 6, 3, EM); p.rect(3, 2, 1, 4, MT); p.px(3, 6, WN); p.px(3, 7, WN); } },
    feather: { name: 'DOVE FEATHER',  hold: false, icon: p => { p.rect(3, 0, 3, 5, CR); p.rect(2, 1, 1, 4, LV); p.rect(6, 1, 1, 3, LV); p.rect(4, 1, 1, 6, LV); p.px(4, 7, IN); } },
    stone:   { name: 'RIVER STONE',   hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, LV); p.px(3, 3, CR); } },
    pitch:   { name: 'LUMP OF PITCH', hold: false, icon: p => { p.disc(4, 4, 3, IN); p.px(3, 3, AY); p.px(5, 5, AY); p.px(4, 2, PW); } }
  });

  /* ================= NOAH, seen from behind (24x24, for the engine's battle screen) ================= */
  G.noahBack = function () {
    if (G._nb) return G._nb;
    const c = G.makeCanvas(24, 24), p = c.p;
    p.disc(12, 8, 7, IN); p.disc(12, 8, 6, LV);            // gray hair
    p.rect(10, 14, 4, 2, PE);                              // neck
    p.rect(3, 15, 18, 9, IN); p.rect(4, 16, 16, 8, SA);    // shoulders and robe
    p.rect(11, 16, 2, 8, AM);                              // sash down the back
    G._nb = c.c; return G._nb;
  };
})();
