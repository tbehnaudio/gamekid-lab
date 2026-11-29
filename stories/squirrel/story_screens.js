/* story_screens.js - STORY (Squirrel Noir). The title screen and the chapter card. Drawn in normal colors;
   the story's filter makes them black and white. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  const { CR, LV, IN, RB, AM, PE } = G.C;

  S.drawTitle = function () {
    G.drawNoirTitle();
    G.textCenter('SQUIRREL', 8, IN, 2); G.textCenter('SQUIRREL', 7, CR, 2);
    G.textCenter('NOIR', 26, IN, 2); G.textCenter('NOIR', 25, AM, 2);
    G.textCenter('CHAPTER 0: THE FIRST DROP', 111, IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 121, IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 132, IN, 1);
  };
  S.drawCard = function () {
    const s = G.S, f = s.flags, e = s.ending || { title: '', text: '' };
    G.rect(0, 0, 160, 144, IN); G.rect(3, 3, 154, 138, CR); G.rect(5, 5, 150, 134, IN);
    G.textCenter('CHAPTER 0', 12, CR, 2); G.textCenter('CLOSED', 30, RB, 2);
    G.textCenter(e.title, 52, AM, 1);
    G.wrap(e.text, 24).slice(0, 5).forEach((l, i) => G.textCenter(l, 64 + i * 9, CR, 1));
    const sum = Object.values(f.aff).reduce((a, b) => a + b, 0);
    G.textCenter('TRUE CLUES ' + G.clueCount() + '/4   AFFINITY ' + (sum > 0 ? '+' : '') + sum, 112, LV, 1);
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 126, CR, 1);
  };
})();
