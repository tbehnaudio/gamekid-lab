/* story_hooks.js - STORY (Survivor). What the engine asks the story for. The full list of
   hooks is documented at the top of stories/mockingbird/story_hooks.js. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.id = 'survivor';
  S.saveKey = G.HOSTMODE ? 'survivor-host-save-v1' : 'survivor-set-save-v1';   // the host's own body keeps its own save

  /* ================= save data ================= */
  function newSave() {
    const on = G.islandEntry();      // you begin on the beach at Tavua's north-east camp
    const save = {
      v: 1, map: on.map, x: on.x, y: on.y, dir: 'left',
      level: 1, xp: 0, hp: R.maxHp(1), pp: {}, bag: {},
      /* idol: 2 once an idol of the old demo is in the backpack (kept for old saves). packAt: null while you wear the backpack, else where it lies { map, x, y }.
         nuts: coconuts shaken from each palm. ground: what lies on the ground, [{ map, x, y, item }].
         matAt: where your sleeping mat lies { map: 'world', x, y }, or null. advantage, moreIdols, notes: what you
         have found that the crew hid. */
      flags: { belly: null, idol: 0, packAt: null, coconut: 0, bamboo: 0, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], seenIsland: false, view: 'top', worldAt: null, boat: false, me: null },
      journal: [], found: []
    };
    save.flags.worldAt = on.at;
    return save;
  }
  S.newSave = newSave;
  S.loadSave = function (raw) {
    G.S = Object.assign(newSave(), raw);
    G.S.flags = Object.assign(newSave().flags, raw.flags || {});
    G.S.bag = Object.assign({}, raw.bag || {});
    G.S.pp = Object.assign({}, raw.pp || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    if (!Array.isArray(G.S.found)) G.S.found = [];
    const mat = G.S.flags.matAt;
    if (mat && mat.map !== 'world') G.S.flags.matAt = null;                  // a mat from the old hand-drawn camp, which is gone
    else if (mat) { G.S.map = 'w0_0'; G.S.flags.worldAt = { x: mat.x, y: mat.y }; G.S.dir = 'down'; G.wokeOnMat = true; }   // you wake on your sleeping mat (world.js finds the room for the place)
    if (!/^w-?\d+_-?\d+$/.test(G.S.map)) { const n = newSave(); G.S.map = n.map; G.S.x = n.x; G.S.y = n.y; G.S.flags.worldAt = n.flags.worldAt; }   // a save from one of the old rooms: begin on the beach
    return G.S;
  };
  S.start = (() => { const s = newSave(); return { map: s.map, x: s.x, y: s.y, dir: s.dir }; })();
  S.applyFlags = function () { G.syncIsland(); };
  S.boxLook = { roundHead: true, neckNotch: true };   // how people are drawn here: a rounder head and a neck (src/templates.js, "the box look")
  S.diagonal = true;                                // walk eight ways: two arrow keys, or the stick at 45 degrees (the engine's switch)
  S.onStep = function () { return G.islandStep(); };   // out on the big island, move on to the next room; and a thing of a walk-over kind is collected by stepping on it (data.js, WALK_OVER: none right now)

  /* ================= how it opens ================= */
  S.intro = async function () {
    if (G.HOSTMODE) return;                         // the host's own body is set down by the map: no opening words
    await G.say('Day 1. The boat leaves you on the sand.');
    await G.say('One island. One tribe. One winner.');
  };
  S.afterIntro = async function () {
    if (G.HOSTMODE) return;
    await G.say('Move with the {MOVE}, or click or tap where you want to go.');
    await G.say('You can walk on a slant here. Push two ways at once.');
    await G.say('Look and use: {A}. Back: {B}. Menu: {MENU}.');
    await G.say('This is the real set, blocked out.'); await G.say('You are on Tavua. Face the sea and press {A} to take a boat.'); await G.say('Or the MENU has a BOAT to every beach.');
  };

  /* ================= the backpack ================= */
  S.hud = false;                                    // no corner icons (Tom, 2026-12-03: the belly bar "still has something behind it"; "as clear as possible"): the console's backpack button says you have it, and it shows on your back
  S.carried = function () {
    return G.S.flags.packAt ? [] : [{ item: 'pack', name: 'BACKPACK', text: G.packInside() }];
  };
  /* MENU opens the backpack view (data.js, THE BACKPACK VIEW); the engine's list of words waits behind its MORE */
  G.packOldMenu = G.openMenu; G.openMenu = G.openPack;
  S.menuExtra = () => [{ label: 'SET MAP', run: G.islandMap }, { label: 'BOAT', run: G.setBoat }].concat([ { label: 'SCHEDULE', run: G.syllabus }, { label: 'BACKPACK', run: G.packMenu }, { label: 'SLEEPING MAT', run: G.matMenu }, { label: 'RESET THIS GAME', run: G.resetMine }]);

  /* ================= not used in this sketch, but the engine may ask ================= */
  S.onDefeat = async function () {};
  S.hero = { name: G.HOSTMODE ? 'HOST' : 'YOU', hpLabel: 'ENERGY', style: G.HOSTMODE ? G.STYLES.host : G.STYLES.you, back: () => G.makeCanvas(24, 24).c };
  S.text = { used: n => n, weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: '', ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };
})();
