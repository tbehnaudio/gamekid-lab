/* story_screens.js - STORY (Chili Cook-Off). The title screen and the ending card. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  const { CR, LV, IN, RB, AM, BT, SA, RO } = G.C;

  S.drawTitle = function () {
    G.rect(0, 0, 160, 144, CR); G.rect(0, 110, 160, 34, RO); G.rect(0, 110, 160, 2, IN);
    G.rect(0, 0, 160, 2, IN); G.rect(0, 142, 160, 2, IN); G.rect(0, 0, 2, 144, IN); G.rect(158, 0, 2, 144, IN);
    G.textCenter('CHILI', 12, IN, 3); G.textCenter('CHILI', 11, RB, 3);
    G.textCenter('COOK-OFF', 36, IN, 2); G.textCenter('COOK-OFF', 35, AM, 2);
    G.textCenter('A PARISH MISCHIEF', 56, SA, 1);
    G.drawPot(60, 82);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 117, IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 130, IN, 1);
  };

  S.drawCard = function () {
    const e = G.S.ending || { title: 'THE END', text: '' }, f = G.S.flags;
    G.rect(0, 0, 160, 144, IN); G.rect(2, 2, 156, 140, RO); G.rect(4, 4, 152, 136, IN); G.rect(5, 5, 150, 134, CR);
    G.textCenter('THE COOK-OFF', 12, AM, 1); G.textCenter('ENDS', 22, RB, 2);
    G.textCenter(e.title, 44, IN, 1);
    G.wrap(e.text, 24).slice(0, 5).forEach((l, i) => G.textCenter(l, 58 + i * 9, IN, 1));
    const how = (f.judge ? 'JUDGE ' : '') + (f.wine || f.pin ? 'KINDNESS ' : '') + (f.poison.earl || f.poison.marge ? 'MISCHIEF ' : '') + (G.S.mask ? 'MASKED' : '');
    G.textCenter(how.trim() || 'PRAYER ONLY', 108, SA, 1);
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 126, IN, 1);
  };
})();
