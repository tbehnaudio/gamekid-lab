/* story_art.js - STORY (Wimpy Kid). Tiles for the Heffley house, the street and the school, plus the title
   picture. Everything is drawn in code with the shared 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => { if (G.bare === c + 1) return; p.rect(0, 0, 16, 16, c); };     // G.bare: leave the floor out of a piece of furniture lifted off the map (src/map_edits.js)

  /* ---- outdoors ---- */
  TP['.'] = p => { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); };
  TP.t = p => { base(p, MT); p.rect(7, 9, 2, 6, WN); p.disc(8, 6, 6, EM); p.disc(6, 5, 2, MT); };
  TP['-'] = p => { base(p, LV); p.rect(0, 0, 16, 1, PW); p.rect(0, 15, 16, 1, PW); p.rect(7, 0, 1, 16, PW); };
  TP['='] = p => { base(p, PW); p.rect(0, 7, 16, 2, BT); };
  TP.f = p => { base(p, MT); p.rect(0, 6, 16, 2, CR); p.rect(0, 11, 16, 2, CR); [1, 7, 13].forEach(x => p.rect(x, 4, 2, 11, CR)); };
  TP.H = p => { base(p, RB); [0, 4, 8, 12].forEach(y => p.rect(0, y, 16, 1, RO)); };            // roof
  TP.h = p => { base(p, SK); p.rect(0, 0, 16, 2, SA); p.rect(3, 4, 10, 8, IN); p.rect(4, 5, 8, 6, SA); p.rect(7, 5, 2, 6, IN); };   // wall + window
  TP.g = p => { base(p, SK); p.rect(0, 0, 16, 2, SA); p.rect(0, 14, 16, 2, WN); };               // plain wall
  TP.d = p => { base(p, SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 15, WN); p.rect(4, 3, 3, 4, PE); p.rect(9, 3, 3, 4, PE); p.rect(10, 9, 2, 2, AM); };
  TP.B = p => { base(p, RO); [0, 3, 6, 9, 12, 15].forEach(y => p.rect(0, y, 16, 1, RB)); [4, 12].forEach(x => p.rect(x, 0, 1, 16, RB)); };   // school brick
  TP.S = p => { TP.B(p); p.rect(3, 4, 10, 6, IN); p.rect(4, 5, 8, 4, SA); p.rect(7, 5, 2, 4, IN); };  // brick + window
  TP.s = p => { base(p, RO); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 15, AM); p.rect(7, 1, 2, 15, IN); p.rect(5, 8, 1, 2, IN); p.rect(10, 8, 1, 2, IN); };  // school door
  TP.i = p => { base(p, MT); p.rect(7, 6, 2, 9, WN); p.rect(3, 1, 10, 6, CR); p.rect(3, 1, 10, 1, IN); p.rect(3, 6, 10, 1, IN); p.rect(5, 3, 6, 1, IN); };   // sign

  /* ---- indoors ---- */
  TP._ = p => { base(p, PE); p.rect(0, 7, 16, 1, AM); p.rect(0, 15, 16, 1, AM); p.rect(5, 0, 1, 7, AM); p.rect(11, 8, 1, 7, AM); };
  TP['#'] = p => { base(p, SK); p.rect(0, 0, 16, 2, SA); p.rect(0, 12, 16, 4, WN); };
  TP.b = p => { base(p, PE); p.rect(0, 0, 16, 16, IN); p.rect(1, 1, 14, 14, SA); p.rect(1, 1, 14, 5, CR); p.rect(1, 8, 14, 1, IN); };   // bed (two tiles wide, two tall)
  TP.D = p => { base(p, PE); p.rect(0, 2, 16, 12, IN); p.rect(1, 3, 14, 6, WN); p.rect(3, 4, 6, 3, CR); p.rect(10, 4, 3, 3, BT); p.rect(2, 10, 2, 4, IN); p.rect(12, 10, 2, 4, IN); };  // desk with the journal
  TP.k = p => { base(p, PE); p.rect(0, 2, 16, 12, IN); p.rect(1, 3, 14, 4, CR); p.rect(1, 8, 14, 5, SK); p.rect(3, 9, 1, 3, IN); p.rect(12, 9, 1, 3, IN); };       // counter
  TP.o = p => { base(p, PE); p.rect(0, 1, 16, 14, IN); p.rect(1, 2, 14, 12, LV); p.rect(3, 4, 4, 4, IN); p.rect(9, 4, 4, 4, IN); p.rect(5, 10, 6, 2, AM); };   // stove
  TP.R = p => { base(p, PE); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, CR); p.rect(3, 7, 10, 1, IN); p.rect(11, 3, 1, 3, IN); p.rect(11, 9, 1, 4, IN); };  // fridge
  TP.T = p => { base(p, PE); p.rect(0, 3, 16, 11, IN); p.rect(0, 4, 16, 9, SK); p.rect(0, 4, 16, 2, CR); p.rect(1, 13, 2, 3, IN); p.rect(13, 13, 2, 3, IN); };  // table
  TP.M = p => { base(p, SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, AM); p.rect(4, 2, 8, 12, LV); p.rect(5, 3, 2, 4, CR); };   // mirror
  TP.l = p => { base(p, LV); p.rect(0, 0, 16, 16, IN); p.rect(1, 1, 14, 14, SA); p.rect(1, 7, 14, 1, IN); p.rect(11, 3, 2, 2, BT); p.rect(11, 10, 2, 2, BT); };   // locker
  TP.c = p => { base(p, PE); p.rect(0, 3, 16, 10, IN); p.rect(0, 4, 16, 8, LV); p.rect(2, 5, 4, 3, AM); p.rect(9, 5, 4, 3, RB); };      // serving counter
  TP.e = p => { base(p, PE); p.rect(1, 4, 14, 8, IN); p.rect(2, 5, 12, 6, RO); p.rect(5, 7, 6, 2, CR); };   // mat at a door
  TP.u = p => { base(p, PE); p.rect(0, 0, 16, 16, PE); p.rect(2, 4, 12, 8, AM); p.rect(3, 5, 10, 6, BT); };   // lunch-table top (two tiles)
  TP.U = TP.u;
  G.addTiles(TP);
  G.SOLID = new Set('tfHhgBSslbDkoRTMcuUi#'.split(''));
  G.ENCOUNTER = new Set();

  /* ---- title picture: a lined journal page with a scribbled stick kid ---- */
  G.drawKid = function (x, y) {
    G.rect(x + 6, y, 12, 12, IN); G.rect(x + 7, y + 1, 10, 10, PE);                // head
    G.rect(x + 7, y + 1, 10, 3, BT); G.px(x + 10, y + 6, IN); G.px(x + 14, y + 6, IN); G.rect(x + 10, y + 9, 5, 1, IN);
    G.rect(x + 11, y + 12, 2, 12, IN); G.rect(x + 4, y + 15, 16, 2, IN);            // body and arms
    G.rect(x + 8, y + 24, 2, 8, IN); G.rect(x + 14, y + 24, 2, 8, IN);              // legs
  };
})();
