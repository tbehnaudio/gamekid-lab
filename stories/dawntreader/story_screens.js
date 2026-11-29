/* story_screens.js - STORY (Dawn Treader). The title screen and the chapter card. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  const { CR, LV, IN, AM, BT } = G.C;

  S.drawTitle = function () {
    G.drawDawnTitle();
    G.textCenter('DAWN', 6, IN, 2); G.textCenter('DAWN', 5, CR, 2);
    G.textCenter('TREADER', 24, IN, 2); G.textCenter('TREADER', 23, AM, 2);
    G.textCenter('CHAPTER 6: THE LONG SAIL', 123, CR, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 133, BT, 1);
  };
  S.drawCard = function () {
    const s = G.S, f = s.flags, e = s.ending || { title: '', text: '' };
    G.rect(0, 0, 160, 144, IN); G.rect(3, 3, 154, 138, AM); G.rect(5, 5, 150, 134, IN);
    G.textCenter('CHAPTER 6', 12, CR, 2); G.textCenter('LANDFALL', 30, AM, 2);
    G.textCenter(e.title, 52, BT, 1);
    G.wrap(e.text, 24).slice(0, 6).forEach((l, i) => G.textCenter(l, 64 + i * 9, CR, 1));
    G.textCenter('DAY ' + G.dayNow() + '   WATER ' + f.water + '/12', 120, LV, 1);
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 130, CR, 1);
  };
})();
