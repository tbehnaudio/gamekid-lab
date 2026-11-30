/* story_screens.js - STORY (Noah's Ark). Title screen and the chapter-complete card for Chapter 1. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  /* a flat horizon, a low sun, and the ark standing on the plain: long, boxy and made of wood */
  S.drawTitle = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.SK);                                             // sky
    G.disc(132, 26, 8, C.BT);                                                 // sun
    G.rect(0, 100, 160, 44, C.MT); G.rect(0, 100, 160, 1, C.EM);              // the plain, dead flat
    [[8, 104], [150, 103], [6, 113], [152, 114], [10, 124], [148, 125], [5, 137], [151, 138]].forEach(([x, y]) => G.rect(x, y, 3, 1, C.EM));
    // the ark: roof, hull of planks, three decks, a door in its side
    G.rect(38, 60, 84, 3, C.IN); G.rect(40, 57, 80, 4, C.WN); G.rect(40, 57, 80, 1, C.IN);            // roof
    for (let x = 44; x < 118; x += 8) G.rect(x, 62, 4, 2, C.BT);                                       // the opening under the roof
    G.rect(30, 64, 100, 36, C.IN); G.rect(31, 65, 98, 34, C.AM);                                       // hull
    for (let y = 70; y < 99; y += 5) G.rect(31, y, 98, 1, C.WN);                                       // plank lines
    for (let x = 43; x < 128; x += 14) for (let y = 65; y < 99; y += 10) { const px = x + ((y / 10) & 1) * 7; if (px < 128) G.rect(px, y, 1, 5, C.WN); }   // plank ends
    G.rect(31, 76, 98, 1, C.IN); G.rect(31, 87, 98, 1, C.IN);                                          // the three decks
    G.rect(30, 96, 4, 4, C.MT); G.rect(126, 96, 4, 4, C.MT); G.rect(32, 96, 2, 2, C.IN); G.rect(126, 96, 2, 2, C.IN);    // turned-up ends
    G.rect(74, 84, 12, 16, C.IN); G.rect(75, 85, 10, 15, C.WN); G.rect(79, 85, 1, 15, C.IN);            // the door in the side
    G.rect(0, 0, 160, 2, C.IN); G.rect(0, 142, 160, 2, C.IN); G.rect(0, 0, 2, 144, C.IN); G.rect(158, 0, 2, 144, C.IN);
    G.textBig('NOAH', 45, 9, C.IN, 3); G.textBig('NOAH', 44, 8, C.SA, 3);
    G.textCenter('AND THE ARK', 40, C.IN, 1);
    G.textCenter('CHAPTER 1: FAVOR', 106, C.IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS {A}', 118, C.IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 131, C.IN, 1);
  };

  S.drawCard = function () {
    const s = G.S, C = G.C;
    G.rect(0, 0, 160, 144, C.IN); G.rect(2, 2, 156, 140, C.SA); G.rect(4, 4, 152, 136, C.IN); G.rect(5, 5, 150, 134, C.CR);
    G.textCenter('CHAPTER 1', 14, C.AY, 2);
    G.textCenter('COMPLETE', 34, C.SA, 2);
    G.textCenter('Favor', 58, C.SA, 1);
    G.textCenter('Genesis 6:5-13', 70, C.IN, 1);
    G.textCenter('Journal ' + s.journal.length + '/' + G.JOURNAL.length + '  Kept ' + s.found.length + '/' + G.KEEPSAKES.length, 82, C.IN, 1);
    G.wrap(G.CH1_TEASER, 24).forEach((l, i) => G.textCenter(l, 96 + i * 10, C.IN, 1));
    if ((G.tick >> 5) & 1) G.textCenter('PRESS {A}', 124, C.IN, 1);
  };
})();
