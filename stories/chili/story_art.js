/* story_art.js - STORY (Chili Cook-Off). Tiles for the parish hall and its closets, the title picture.
   Everything is drawn in code with the shared 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => { if (G.bare === c + 1) return; p.rect(0, 0, 16, 16, c); };     // G.bare: leave the floor out of a piece of furniture lifted off the map (src/map_edits.js)

  TP._ = p => { base(p, PE); [0, 8].forEach(y => p.rect(0, y, 16, 1, AM)); p.rect(5, 0, 1, 8, AM); p.rect(11, 8, 1, 8, AM); };
  TP['#'] = p => { base(p, SK); p.rect(0, 0, 16, 2, SA); p.rect(0, 9, 16, 7, WN); p.rect(0, 9, 16, 1, PE); [3, 8, 13].forEach(x => p.rect(x, 12, 1, 3, AM)); };
  TP.W = p => { base(p, SK); p.rect(0, 0, 16, 2, SA); p.rect(3, 3, 10, 9, IN); p.rect(4, 4, 8, 7, SA); p.rect(4, 4, 8, 2, LV); p.rect(7, 4, 2, 7, IN); p.rect(0, 13, 16, 3, WN); };
  TP.n = p => { TP['#'](p); p.rect(1, 2, 14, 8, RB); p.rect(1, 2, 14, 1, IN); p.rect(1, 9, 14, 1, IN); p.rect(3, 4, 3, 4, BT); p.rect(7, 4, 2, 4, CR); p.rect(10, 4, 3, 4, BT); };   // banner
  TP.S = p => { base(p, WN); [0, 5, 10].forEach(y => p.rect(0, y, 16, 1, AM)); p.rect(0, 15, 16, 1, IN); };
  TP.u = p => { base(p, RB); p.rect(0, 0, 16, 1, AM); p.rect(0, 15, 16, 1, AM); p.rect(3, 4, 10, 8, RO); p.rect(5, 6, 6, 4, RB); };
  TP.L = p => { TP.S(p); p.rect(3, 3, 10, 11, IN); p.rect(4, 4, 8, 9, AM); p.rect(5, 2, 6, 3, WN); p.rect(7, 6, 2, 2, CR); };            // lectern
  TP.J = p => { base(p, PE); p.rect(0, 2, 16, 11, IN); p.rect(0, 3, 16, 9, CR); p.rect(0, 3, 16, 2, SA); p.rect(2, 7, 3, 3, AM); p.rect(10, 7, 3, 3, LV); };  // judges table
  TP.T = p => { base(p, PE); p.rect(0, 3, 16, 11, IN); p.rect(0, 4, 16, 9, SK); p.rect(0, 4, 16, 2, CR); p.rect(1, 13, 2, 3, IN); p.rect(13, 13, 2, 3, IN); };
  TP.F = p => { base(p, PE); p.rect(1, 4, 14, 8, IN); p.rect(2, 5, 12, 6, MT); p.rect(2, 5, 12, 1, CR); p.rect(3, 12, 1, 3, IN); p.rect(12, 12, 1, 3, IN); p.rect(5, 6, 3, 3, RB); };
  function pot(p, body, tag) {
    TP.T(p);
    p.rect(3, 0, 10, 8, IN); p.rect(4, 1, 8, 6, body); p.rect(4, 1, 8, 2, CR); p.rect(6, 0, 4, 1, SK); p.rect(1, 4, 2, 2, IN); p.rect(13, 4, 2, 2, IN);
    p.rect(6, 4, 4, 2, tag);
  }
  TP['1'] = p => pot(p, RB, AM);          // Earl's red pot
  TP['2'] = p => pot(p, CR, SA);          // Bernadette's white pot
  TP['3'] = p => pot(p, EM, BT);          // Marge's green pot
  TP.k = p => { base(p, PE); p.rect(0, 1, 16, 14, IN); p.rect(0, 2, 16, 4, WN); p.rect(2, 3, 10, 2, AM); p.rect(0, 7, 16, 8, CR); for (let x = 3; x < 16; x += 4) p.rect(x, 7, 1, 8, IN); p.rect(1, 12, 15, 3, IN); };
  TP.K = p => { base(p, PE); p.rect(0, 1, 16, 14, IN); p.rect(0, 2, 16, 4, WN); p.rect(0, 7, 16, 8, CR); for (let x = 3; x < 16; x += 4) p.rect(x, 7, 1, 8, IN); p.rect(0, 12, 15, 3, IN); p.rect(11, 3, 4, 2, BT); };
  TP.d = p => { base(p, SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 15, WN); p.rect(4, 2, 3, 5, PE); p.rect(9, 2, 3, 5, PE); p.rect(10, 9, 2, 2, AM); };
  TP.e = p => { base(p, PE); p.rect(1, 4, 14, 8, IN); p.rect(2, 5, 12, 6, RO); p.rect(5, 7, 6, 2, CR); };
  TP.y = p => { base(p, PE); p.rect(0, 0, 16, 3, IN); p.rect(1, 1, 14, 1, AM); [2, 7, 12].forEach((x, i) => { p.rect(x, 3, 2, 10, IN); p.rect(x - 1, 4, 4, 8, [AY, SA, RB][i]); }); };   // coats
  TP.m = p => { base(p, SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, AM); p.rect(4, 2, 8, 12, LV); p.rect(5, 3, 2, 4, CR); p.rect(9, 9, 2, 3, CR); };
  TP.w = p => { base(p, PE); p.rect(0, 0, 16, 16, IN); p.rect(1, 1, 14, 14, WN); p.rect(7, 1, 2, 14, IN); p.rect(5, 7, 1, 3, AM); p.rect(10, 7, 1, 3, AM); p.rect(3, 3, 3, 3, RB); p.rect(10, 3, 3, 3, AY); };
  TP.s = p => { base(p, PE); p.rect(0, 0, 16, 14, IN); p.rect(1, 1, 14, 12, WN); [4, 8].forEach(y => p.rect(1, y, 14, 1, IN)); p.rect(3, 1, 3, 3, SA); p.rect(9, 5, 3, 3, AM); p.rect(3, 9, 4, 3, MT); p.rect(10, 9, 3, 3, RB); };
  TP.B = p => { base(p, PE); p.rect(4, 3, 8, 11, IN); p.rect(5, 4, 6, 9, SA); p.rect(3, 2, 10, 2, IN); p.rect(7, 0, 2, 3, AM); };
  TP.o = p => { base(p, PE); p.rect(0, 1, 16, 14, IN); p.rect(1, 2, 14, 12, LV); p.rect(3, 4, 4, 4, IN); p.rect(9, 4, 4, 4, IN); p.rect(5, 10, 6, 2, AM); };
  TP.R = p => { base(p, PE); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, CR); p.rect(3, 7, 10, 1, IN); p.rect(11, 3, 1, 3, IN); p.rect(11, 9, 1, 4, IN); };
  TP.h = p => { base(p, PE); p.rect(3, 4, 10, 10, IN); p.rect(4, 5, 8, 8, SA); p.rect(5, 6, 6, 3, LV); p.rect(7, 0, 2, 5, CR); p.rect(6, 0, 4, 1, CR); };           // holy water font
  TP.c = p => { base(p, PE); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 14, AY); p.rect(7, 1, 2, 14, IN); p.rect(5, 7, 1, 3, AM); p.rect(10, 7, 1, 3, AM); };
  G.addTiles(TP);
  G.SOLID = new Set('#WnLJT123kKFymwsBoRhc'.split(''));
  G.ENCOUNTER = new Set();

  /* ---------------- the title picture: a big pot of chili with a veil on it ---------------- */
  G.drawPot = function (x, y) {
    G.rect(x + 6, y - 14, 3, 12, LV); G.rect(x + 18, y - 18, 3, 16, LV); G.rect(x + 30, y - 12, 3, 10, LV);      // steam
    G.rect(x, y, 40, 22, IN); G.rect(x + 2, y + 2, 36, 18, RB); G.rect(x + 2, y + 2, 36, 5, AM);
    G.rect(x - 5, y + 6, 6, 4, IN); G.rect(x + 39, y + 6, 6, 4, IN); G.rect(x + 4, y + 22, 32, 3, IN);
    G.rect(x + 14, y + 9, 12, 8, CR); G.rect(x + 19, y + 10, 2, 6, IN); G.rect(x + 16, y + 12, 8, 2, IN);       // a white cross
  };
})();
