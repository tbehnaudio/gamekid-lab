/* story_screens.js - STORY (Wimpy Kid). The title screen (a page from the journal) and the chapter card. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  const { CR, LV, IN, RB, AM, SA, BT } = G.C;

  function paper() {
    G.rect(0, 0, 160, 144, CR);
    for (let y = 14; y < 144; y += 10) G.rect(0, y, 160, 1, LV);
    G.rect(14, 0, 1, 144, RB); G.rect(0, 0, 160, 2, IN); G.rect(0, 142, 160, 2, IN);
  }
  S.drawTitle = function () {
    paper();
    G.textCenter('DIARY OF A', 10, IN, 1); G.rect(30, 21, 100, 1, RB);
    G.textCenter('WIMPY KID', 26, IN, 2); G.textCenter('WIMPY KID', 25, RB, 2);
    G.textCenter('(IT\'S A JOURNAL)', 46, SA, 1);
    G.drawKid(66, 62);
    G.textCenter('CHAPTER 1: THE JOURNAL', 104, IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 116, IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 130, IN, 1);
  };
  S.drawCard = function () {
    const s = G.S, f = s.flags, e = s.ending || { title: '', text: '' };
    paper();
    G.textCenter('CHAPTER 1', 10, AM, 2); G.textCenter('COMPLETE', 28, RB, 2);
    G.textCenter(e.title, 48, IN, 1);
    G.wrap(e.text, 24).slice(0, 5).forEach((l, i) => G.textCenter(l, 60 + i * 9, IN, 1));
    G.textCenter('POP ' + f.pop + '   FRIEND ' + f.friend, 108, SA, 1);
    G.wrap(G.CH1_TEASER, 24).forEach((l, i) => G.textCenter(l, 118 + i * 8, IN, 1));
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 134, IN, 1);
  };
})();
