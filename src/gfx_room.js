/* gfx_room.js - STORY art for Scout's hideout room. Original tiles, same 16-color palette.
   Adds to G.tiles after gfx.js has built the base set. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  /* the hideout's own floor: dusky periwinkle flagstones */
  function floor(p) { base(p, PW); p.rect(0, 7, 16, 1, IN); p.rect(0, 15, 16, 1, IN); p.rect(5, 0, 1, 7, IN); p.rect(11, 8, 1, 7, IN); p.px(2, 3, LV); p.px(8, 11, LV); p.px(13, 4, LV); }
  function iwall(p) { base(p, SK); p.rect(0, 0, 16, 2, SA); for (let x = 2; x < 16; x += 4) p.rect(x, 3, 1, 9, CR); p.rect(0, 13, 16, 3, WN); }

  TP[':'] = floor;                       // plain hideout floor

  /* door set into an inside wall (both rooms use it) */
  TP['B'] = p => {
    iwall(p); p.rect(3, 0, 10, 16, IN); p.rect(4, 1, 8, 15, AY);
    p.rect(5, 3, 6, 4, RO); p.rect(5, 9, 6, 5, RO); p.px(10, 8, AM);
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
    [[4, 2], [9, 1], [12, 3]].forEach(([x, y]) => p.px(x, y, IN));
  };
  TP['x'] = p => {                       // gear rack: slingshot, wooden sword, cork pop-gun
    floor(p); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 14, CR);
    p.rect(5, 9, 2, 5, WN); p.rect(4, 5, 1, 4, WN); p.rect(7, 5, 1, 4, WN); p.rect(4, 5, 4, 1, RB); // slingshot
    p.rect(10, 2, 2, 9, PW); p.rect(9, 11, 4, 1, WN); p.rect(10, 12, 2, 2, WN);                     // wooden sword
    p.rect(3, 2, 5, 2, IN); p.rect(6, 4, 2, 2, IN);                                                  // pop-gun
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
  TP['g'] = p => {                       // glass orb on a stand
    floor(p); p.rect(5, 12, 6, 3, WN); p.rect(7, 10, 2, 2, WN);
    p.disc(8, 6, 5, IN); p.disc(8, 6, 4, AY); p.disc(7, 5, 1, CR); p.px(9, 8, LV); p.px(6, 7, RO);
  };
  TP['H'] = p => {                       // hat stand with a few hats hung on it
    floor(p); p.rect(7, 4, 2, 11, WN); p.rect(4, 14, 8, 2, WN);
    p.rect(3, 3, 6, 1, WN); p.rect(7, 6, 6, 1, WN);
    p.rect(3, 0, 5, 3, IN); p.rect(4, 1, 3, 2, TL); p.rect(4, 2, 3, 1, RB);          // tall teal hat
    p.rect(9, 3, 5, 3, IN); p.rect(10, 4, 3, 1, AM);                                 // little round hat
  };
  TP['L'] = p => {                       // bed, head end
    floor(p); p.rect(0, 2, 16, 14, IN); p.rect(0, 0, 16, 3, WN);
    p.rect(1, 3, 14, 13, CR); p.rect(2, 4, 12, 5, LV);
  };
  TP['l'] = p => {                       // bed, foot end
    floor(p); p.rect(0, 0, 16, 13, IN); p.rect(1, 0, 14, 12, AY); p.rect(1, 4, 14, 2, RO); p.rect(0, 13, 16, 3, WN);
  };

  Object.keys(TP).forEach(ch => { const s = G.makeCanvas(16, 16); TP[ch](s.p); G.tiles[ch] = s.c; });
})();
