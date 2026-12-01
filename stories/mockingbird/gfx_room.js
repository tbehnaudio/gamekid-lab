/* gfx_room.js - STORY art for Scout's hideout room. Original tiles, same 16-color palette.
   Adds to G.tiles after story_art.js has built the base set. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = G.LIB.base;                                          // the shared library (src/tile_library.js)
  /* the hideout's own floor: dusky periwinkle flagstones */
  function floor(p) { if (G.bare) return; base(p, PW); p.rect(0, 7, 16, 1, IN); p.rect(0, 15, 16, 1, IN); p.rect(5, 0, 1, 7, IN); p.rect(11, 8, 1, 7, IN); p.px(2, 3, LV); p.px(8, 11, LV); p.px(13, 4, LV); }
  function iwall(p) { base(p, SK); p.rect(0, 0, 16, 2, SA); for (let x = 2; x < 16; x += 4) p.rect(x, 3, 1, 9, CR); p.rect(0, 13, 16, 3, WN); }

  TP[':'] = floor;                       // plain hideout floor

  /* the grandfather clock in the Finch house: it swings open onto the secret passage */
  TP['Q'] = p => {
    iwall(p); p.rect(3, 0, 10, 16, IN); p.rect(4, 1, 8, 15, WN);
    p.disc(8, 5, 3, CR); p.rect(8, 3, 1, 3, IN); p.rect(8, 5, 2, 1, IN);          // face and hands
    p.rect(6, 10, 4, 5, IN); p.rect(7, 12, 2, 2, AM);                              // pendulum case
    p.rect(11, 1, 1, 15, IN); p.rect(12, 2, 1, 14, PW);                            // dark gap: it is ajar
  };
  /* the passage down from the clock: steps cut into rock */
  TP['E'] = p => {
    base(p, IN); [2, 6, 10, 14].forEach((y, i) => { p.rect(2, y, 12, 3, i % 2 ? PW : LV); p.rect(2, y + 2, 12, 1, IN); });
  };
  /* cave rock for the room's walls */
  TP['%'] = p => {
    base(p, IN);
    [[0, 1, 7, 6], [9, 0, 7, 5], [2, 8, 6, 7], [10, 7, 6, 8]].forEach(([x, y, w, h]) => { p.rect(x, y, w, h, PW); p.rect(x, y, w, 1, LV); p.rect(x, y + h - 1, w, 1, SA); });
  };

  /* the great computer: screens run edge to edge so the tiles join into one wall of glass */
  TP['Y'] = p => {
    base(p, IN); p.rect(0, 2, 16, 11, TL); p.rect(0, 13, 16, 3, WN);
    [[2, 4, 9], [2, 6, 11], [2, 8, 6], [2, 10, 8]].forEach(([x, y, w]) => p.rect(x, y, w, 1, MT));
    p.px(13, 4, AM); p.px(13, 6, RB);
  };
  TP['y'] = p => {
    base(p, IN); p.rect(0, 2, 16, 11, IN); p.rect(0, 12, 16, 1, TL); p.rect(0, 13, 16, 3, WN);
    [[2, 4, EM], [5, 7, AM], [8, 5, RO], [11, 8, SK], [14, 3, MT]].forEach(([x, h, c]) => p.rect(x, 12 - h, 2, h, c));
    p.rect(0, 2, 16, 1, TL);
  };
  function emblem(p, ox) {               // 32x16 picture, drawn shifted so each tile gets its half
    base(p, IN);
    for (let dy = -6; dy <= 5; dy++) { const half = Math.floor(15 * Math.sqrt(1 - (dy * dy) / 42)); p.rect(16 - half - ox, 7 + dy, half * 2, 1, AM); }
    [[14, 2, 1, 2], [17, 2, 1, 2], [14, 4, 4, 2], [7, 5, 18, 2], [5, 7, 22, 2], [7, 9, 4, 1], [12, 9, 8, 1], [21, 9, 4, 1], [9, 10, 1, 1], [15, 10, 2, 1], [22, 10, 1, 1]]
      .forEach(([x, y, w, h]) => p.rect(x - ox, y, w, h, IN));
    p.rect(0, 13, 16, 3, WN);
  }
  TP['1'] = p => emblem(p, 0);
  TP['2'] = p => emblem(p, 16);
  TP['K'] = p => {                       // the console desk under the screens
    floor(p); p.rect(0, 2, 16, 12, IN); p.rect(0, 3, 16, 9, WN);
    for (let x = 1; x < 15; x += 3) { p.rect(x, 4, 2, 2, CR); p.rect(x, 7, 2, 2, CR); }
    p.rect(2, 10, 2, 1, RB); p.rect(7, 10, 2, 1, EM); p.rect(12, 10, 2, 1, AM);
  };
  TP['X'] = p => {                       // tool rack: pegboard with hung tools
    floor(p); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 14, SK);
    p.rect(4, 3, 1, 9, WN); p.rect(3, 3, 3, 2, PW);                    // hammer
    p.rect(8, 2, 2, 10, PW); p.rect(7, 2, 4, 2, PW); p.rect(8, 4, 2, 1, SK); // wrench
    p.rect(12, 4, 1, 7, IN); p.rect(11, 10, 3, 2, WN);                 // pliers
    p.rect(3, 12, 10, 2, AM); p.rect(7, 12, 2, 2, IN); p.px(4, 13, IN); p.px(11, 13, IN);          // utility belt
    [[4, 2], [9, 1], [12, 3]].forEach(([x, y]) => p.px(x, y, IN));
  };
  TP['x'] = p => {                       // gear rack: bat-shaped boomerang, grappling hook on rope, wooden sword
    floor(p); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 14, CR);
    p.rect(4, 2, 3, 1, IN); p.rect(9, 2, 3, 1, IN); p.rect(4, 3, 8, 2, IN); p.rect(6, 5, 4, 1, IN); p.px(4, 5, IN); p.px(11, 5, IN); // boomerang
    p.rect(3, 8, 5, 4, WN); p.rect(4, 9, 3, 2, CR); p.rect(8, 7, 1, 5, IN); p.rect(8, 7, 3, 1, IN); p.px(10, 8, IN); // rope + hook
    p.rect(11, 7, 2, 6, PW); p.rect(10, 13, 4, 1, WN);                                                // sword
  };
  TP['o'] = p => {                       // shelf of oddities
    floor(p); p.rect(1, 0, 14, 16, WN); p.rect(2, 1, 12, 14, IN);
    p.rect(2, 6, 12, 1, WN); p.rect(2, 11, 12, 1, WN);
    p.rect(3, 2, 4, 4, SK); p.rect(3, 1, 4, 1, WN); p.px(4, 4, MT); p.px(5, 3, EM);   // jar
    p.disc(11, 3, 2, AM); p.px(11, 3, IN);                                            // watch
    p.rect(3, 8, 5, 2, CR); p.px(3, 8, IN); p.px(7, 9, IN);                           // bone
    p.rect(10, 7, 3, 3, AY); p.px(11, 8, LV);                                         // crystal
    p.rect(3, 12, 2, 3, EM); p.rect(7, 12, 2, 3, RB); p.rect(11, 12, 2, 3, SA);       // bottles
  };
  TP['g'] = p => {                       // a coin as big as a dinner plate, leaning on a stand
    floor(p); p.rect(4, 13, 8, 2, WN);
    p.disc(8, 7, 6, IN); p.disc(8, 7, 5, AM); p.disc(8, 7, 3, PE); p.rect(6, 5, 1, 4, AM); p.px(7, 4, LV); p.px(5, 6, LV);
  };
  TP['H'] = p => {                       // hat stand with a few hats hung on it
    floor(p); p.rect(7, 4, 2, 11, WN); p.rect(4, 14, 8, 2, WN);
    p.rect(3, 3, 6, 1, WN); p.rect(7, 6, 6, 1, WN);
    p.rect(3, 0, 2, 2, IN); p.rect(7, 0, 2, 2, IN); p.rect(3, 2, 6, 2, IN); p.rect(4, 3, 4, 1, AM); // dark eared hat
    p.rect(9, 3, 5, 3, IN); p.rect(10, 4, 3, 1, RB);                                                // little round hat
  };
  TP['J'] = p => {                       // tall standing mirror, top half
    floor(p); p.rect(2, 2, 12, 14, WN); p.rect(3, 3, 10, 13, IN); p.rect(4, 4, 8, 12, SK);
    p.rect(5, 5, 1, 3, CR); p.rect(6, 8, 1, 2, CR); p.rect(10, 10, 1, 4, LV);
  };
  TP['j'] = p => {                       // mirror, bottom half with feet
    floor(p); p.rect(2, 0, 12, 12, WN); p.rect(3, 0, 10, 11, IN); p.rect(4, 0, 8, 10, SK);
    p.rect(5, 1, 1, 3, CR); p.rect(10, 4, 1, 4, LV); p.rect(2, 12, 3, 3, WN); p.rect(11, 12, 3, 3, WN);
  };
  TP['L'] = p => {                       // bed, head end
    floor(p); p.rect(0, 2, 16, 14, IN); p.rect(0, 0, 16, 3, WN);
    p.rect(1, 3, 14, 13, CR); p.rect(2, 4, 12, 5, LV);
  };
  TP['l'] = p => {                       // bed, foot end
    floor(p); p.rect(0, 0, 16, 13, IN); p.rect(1, 0, 14, 12, AY); p.rect(1, 4, 14, 2, RO); p.rect(0, 13, 16, 3, WN);
  };

  G.addTiles(TP);                        // (also puts them in the painter's tile list, and lets furniture lifted off the map redraw them: src/map_edits.js)
})();
