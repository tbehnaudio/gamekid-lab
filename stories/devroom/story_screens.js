/* story_screens.js - STORY (Dev Room). The title screen. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  S.drawTitle = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.IN);
    G.rect(0, 100, 160, 44, C.WN); G.rect(0, 100, 160, 2, C.AM);
    G.rect(20, 52, 120, 48, C.PE); G.rect(20, 52, 120, 3, C.AM);                                       // the clubhouse
    G.rect(14, 44, 132, 10, C.RB); G.rect(10, 52, 140, 3, C.IN);                                        // roof
    G.rect(70, 64, 20, 36, C.IN); G.rect(72, 66, 16, 34, C.WN); G.rect(85, 82, 2, 2, C.AM);             // door
    [[30, 64], [112, 64]].forEach(([x, y]) => { G.rect(x, y, 18, 16, C.IN); G.rect(x + 2, y + 2, 14, 12, ((G.tick >> 6) & 1) ? C.BT : C.SK); G.rect(x + 8, y + 2, 2, 12, C.IN); });
    G.textBig('DEV ROOM', 20, 12, C.AM, 3); G.textBig('DEV ROOM', 19, 11, C.BT, 3);
    G.textCenter('THE CLUBHOUSE', 34, C.LV, 1);
    const R = G.dev && G.dev.room;
    const who = R ? R.onlineNames().length : 0;
    G.textCenter(!R ? 'STARTING...' : R.status === 'demo' ? 'DEMO: ONLY THIS BROWSER' : R.status === 'online' ? 'ONLINE: ' + who + ' HERE' : R.status === 'error' ? 'NO CONNECTION' : 'CONNECTING...', 108, R && R.status === 'online' ? C.MT : R && R.status === 'error' ? C.RO : C.BT, 1);
    G.textCenter('YOU ARE ' + (G.dev ? G.dev.name : '?'), 118, C.CR, 1);
    if (((G.tick >> 5) & 1)) G.textCenter('PRESS {A}', 130, C.CR, 1);
  };
  S.drawCard = function () { G.clear(3); };
})();
