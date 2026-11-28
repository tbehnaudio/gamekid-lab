/* story_screens.js - STORY. The title screen and the chapter-complete card for Chapter 1. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  S.drawTitle = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.SK); G.rect(0, 104, 160, 40, C.MT); G.rect(0, 104, 160, 2, C.EM);
    G.disc(138, 66, 8, C.BT);
    G.rect(0, 0, 160, 2, C.IN); G.rect(0, 142, 160, 2, C.IN); G.rect(0, 0, 2, 144, C.IN); G.rect(158, 0, 2, 144, C.IN);
    G.textBig('SCOUT', 36, 13, C.IN, 3); G.textBig('SCOUT', 35, 12, C.RB, 3);
    G.textCenter('A MAYCOMB SUMMER', 44, C.AY, 1);
    G.drawBird(60, 56);
    G.textCenter('CHAPTER 1: DILL\'S DARE', 88, C.IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 110, C.IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 128, C.IN, 1);
  };

  S.drawCard = function () {
    const s = G.S, C = G.C;
    G.rect(0, 0, 160, 144, C.IN); G.rect(2, 2, 156, 140, C.RO); G.rect(4, 4, 152, 136, C.IN); G.rect(5, 5, 150, 134, C.CR);
    G.textCenter('CHAPTER 1', 14, C.AY, 2);
    G.textCenter('COMPLETE', 34, C.RB, 2);
    G.textCenter('Dill\'s Dare', 58, C.SA, 1);
    G.textCenter('Journal ' + s.journal.length + '/' + G.JOURNAL.length + '  Scout Lv ' + s.level, 74, C.IN, 1);
    G.wrap(G.CH1_TEASER, 24).forEach((l, i) => G.textCenter(l, 92 + i * 10, C.IN, 1));
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 124, C.IN, 1);
  };
})();
