/* story_screens.js - STORY (Survivor test island). The title screen, and a plain card the engine may ask for. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  /* a low sun, the sea, and one small island with a palm and a torch */
  S.drawTitle = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.PE);                                             // evening sky
    G.rect(0, 0, 160, 37, C.RO); G.rect(0, 37, 160, 13, C.BT);
    G.disc(80, 78, 16, C.AM); G.disc(80, 78, 13, C.BT);                       // the sun, going down
    G.rect(0, 78, 160, 66, C.SA);                                             // the sea
    [[10, 88, 14], [120, 86, 18], [54, 96, 10], [96, 104, 16], [22, 112, 20], [128, 118, 14]].forEach(([x, y, w]) => G.rect(x, y, w, 1, C.SK));
    G.rect(70, 80, 20, 1, C.BT); G.rect(74, 84, 12, 1, C.BT); G.rect(77, 88, 6, 1, C.BT);            // the sun on the water
    G.disc(40, 98, 22, C.IN); G.rect(14, 98, 54, 20, C.SA);                   // the island, a dark hump
    G.disc(40, 98, 20, C.EM); G.rect(18, 98, 46, 2, C.BT); G.rect(14, 100, 54, 44, C.SA);
    G.rect(46, 62, 2, 20, C.IN);                                                                       // a palm: trunk, then fronds that droop
    [[43, 57, 8, 3], [38, 59, 6, 2], [34, 61, 5, 2], [32, 63, 3, 3], [50, 59, 6, 2], [55, 61, 5, 2], [58, 63, 3, 3], [45, 55, 4, 3], [45, 62, 2, 2], [48, 62, 2, 2]].forEach(([x, y, w, h]) => G.rect(x, y, w, h, C.IN));
    G.rect(30, 74, 1, 8, C.IN); G.rect(29, 71, 3, 3, C.RB); G.px(30, 70, C.BT);                       // a torch
    G.rect(0, 0, 160, 2, C.IN); G.rect(0, 142, 160, 2, C.IN); G.rect(0, 0, 2, 144, C.IN); G.rect(158, 0, 2, 144, C.IN);
    G.textBig('SURVIVOR', 9, 15, C.IN, 3); G.textBig('SURVIVOR', 8, 14, C.CR, 3);
    G.textCenter(G.ISLAND_SET ? 'FIJI: THE SET' : 'TEST ISLAND', 40, C.IN, 1);
    G.textCenter('SKETCH 2: THE IDOL HUNT', 108, C.CR, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS {A}', 120, C.CR, 1);
    G.textCenter('ONE PLAYER. A TEST.', 132, C.SK, 1);
  };

  S.drawCard = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.IN); G.rect(4, 4, 152, 136, C.CR);
    G.textCenter('SURVIVOR', 30, C.SA, 2);
    G.textCenter(G.ISLAND_SET ? 'FIJI: THE SET' : 'TEST ISLAND', 56, C.IN, 1);
    if ((G.tick >> 5) & 1) G.textCenter('PRESS {A}', 120, C.IN, 1);
  };
})();
