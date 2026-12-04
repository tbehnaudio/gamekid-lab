/* story_screens.js - STORY (Survivor). The title screen, and a plain card the engine may ask for. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  /* THE TITLE (Tom, 2026-12-02): the game's own emblem, on the same blue as the loading cover. The picture is made by
     tools/survivor_emblem.py and lives in emblem.js. The screen is 160 wide and the emblem with its curved slogan is
     213, so here the slogan runs straight along the top and the badge (the oval and the name) sits under it. */
  let badge = null;
  S.drawTitle = function () {
    const C = G.C, E = window.SURVIVOR_EMBLEM;
    G.rect(0, 0, 160, 144, C.SA);
    if (E) {
      if (!badge) badge = E.canvas('badge');
      G.ctx.drawImage(badge, 0, 0, 160, 124, 0, 11, 160, 124);            // 161 wide: the spare see-through column falls off the right edge
      const words = E.slogan.split(' . '), w = words.join('   ').length * 6, x0 = Math.round((160 - w) / 2);
      G.text(words.join('   '), x0 + 1, 3, C.IN); G.text(words.join('   '), x0, 2, C.CR);
      let n = 0; words.slice(0, -1).forEach(wd => { n += wd.length; G.rect(x0 + n * 6 + 7, 5, 2, 2, C.AM); n += 3; });   // a gold dot between the words
    } else G.textCenter('SURVIVE', 60, C.CR, 2);
    if (!G.listUI && !S.titleHold() && ((G.tick >> 5) & 1)) G.textCenter('PRESS {A}', 135, C.CR, 1);   // waiting in the queue: the logo and nothing else (data.js)
  };

  S.titleHold = () => !!(G.inQueue && G.inQueue());              // the title waits: A does nothing until the player is let in

  S.drawCard = function () {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.IN); G.rect(4, 4, 152, 136, C.CR);
    G.textCenter('SURVIVE', 30, C.SA, 2);
    G.textCenter('FIJI: THE SET', 56, C.IN, 1);
    if ((G.tick >> 5) & 1) G.textCenter('PRESS {A}', 120, C.IN, 1);
  };
})();
