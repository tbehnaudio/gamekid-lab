/* story_screens.js - STORY (Noah's Ark). Title screen and the chapter-complete card for Chapter 1. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  S.drawTitle = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.SK);                                             // sky
    G.disc(128, 30, 9, C.BT);                                                 // low sun
    G.disc(80, 150, 70, C.EM); G.disc(80, 152, 69, C.MT);                     // the hill
    G.rect(72, 76, 16, 6, C.IN); G.rect(73, 77, 14, 4, C.LV); G.rect(75, 72, 10, 5, C.IN); G.rect(76, 73, 8, 3, C.PW); // altar
    G.rect(0, 0, 160, 2, C.IN); G.rect(0, 142, 160, 2, C.IN); G.rect(0, 0, 2, 144, C.IN); G.rect(158, 0, 2, 144, C.IN);
    G.textBig('NOAH', 45, 13, C.IN, 3); G.textBig('NOAH', 44, 12, C.SA, 3);
    G.textCenter('AND THE ARK', 44, C.IN, 1);
    G.textCenter('CHAPTER 1: FAVOR', 96, C.IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 110, C.IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 128, C.IN, 1);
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
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 124, C.IN, 1);
  };
})();
