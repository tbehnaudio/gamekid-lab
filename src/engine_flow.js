/* engine_flow.js - ENGINE. Saving, the title screen, starting a new game, continuing a saved one,
   and the chapter-complete card. The words, start position and save contents come from G.story. */
(function () {
  'use strict';
  const G = window.G;

  G.saveGame = function () {
    const P = G.player, s = G.S;
    s.map = G.mapId; s.x = P.tx; s.y = P.ty; s.dir = P.dir;
    return G.store.write(s);
  };
  G.autosave = function () { G.saveGame(); };

  /* ================= title, intro, chapter card ================= */
  async function titleFlow() {
    G.state.scene = 'title'; G.audio.music('title'); G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if ((b === 'a' || b === 'start') && !(G.story.titleHold && G.story.titleHold())) break; }   // opt-in: a story may hold the title (Survivor's queue)
    G.audio.sfx('select');
    const has = !!G.store.read();
    const items = has ? ['CONTINUE', 'NEW GAME'] : ['NEW GAME'];
    const i = await G.ask(items, { ui: 'title', cancel: false });
    if (items[i] === 'CONTINUE') await loadGame(); else await newGame();
  }

  async function newGame() {
    G.S = G.story.newSave(); G.setupWorld(); G.story.applyFlags();
    await G.fadeOut();
    G.state.scene = 'intro'; G.audio.stop();
    await G.fadeIn();
    await G.story.intro();
    await G.fadeOut();
    const st = G.story.start;
    G.loadMap(st.map, st.x, st.y, st.dir);
    G.state.scene = 'world';
    await G.fadeIn();
    await G.story.afterIntro();
  }

  async function loadGame() {
    const raw = G.store.read();
    if (!raw || raw.v !== 1) { await newGame(); return; }
    G.S = G.story.loadSave(raw);
    G.setupWorld(); G.story.applyFlags();
    await G.fadeOut();
    const mapId = G.maps[G.S.map] ? G.S.map : G.story.start.map;
    G.loadMap(mapId, G.S.x, G.S.y, G.S.dir);
    G.state.scene = 'world';
    await G.fadeIn();
  }

  G.showChapterCard = async function () {
    await G.fadeOut();
    G.state.scene = 'card'; G.toastUI = null; G.audio.music('title');
    await G.fadeIn();
    G.audio.sfx('win');
    G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'start') break; }
    await G.fadeOut();
    G.state.scene = 'world'; G.audio.music(G.map.music);
    await G.fadeIn();
  };

  G.titleFlow = titleFlow;
})();
