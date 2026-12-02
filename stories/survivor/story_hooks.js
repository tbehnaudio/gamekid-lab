/* story_hooks.js - STORY (Survivor test island). What the engine asks the story for. The full list of
   hooks is documented at the top of stories/mockingbird/story_hooks.js. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.id = 'survivor';
  S.saveKey = G.ISLAND_SET ? 'survivor-set-save-v1' : 'survivor-island-save-v1';   // the real set (the main world) and the old test island (?set=0) each keep their own save

  /* ================= save data ================= */
  function newSave() {
    const on = G.ISLAND_SET && G.islandEntry ? G.islandEntry() : null;      // the real set: you begin on the beach at Tavua's north-east camp
    const save = {
      v: 1, map: on ? on.map : 'camp', x: on ? on.x : 10, y: on ? on.y : 10, dir: on ? 'left' : 'up',
      level: 1, xp: 0, hp: R.maxHp(1), pp: {}, bag: {},
      /* mail: tree mail read. opening: the gap in the bushes is open. idol: 0 hidden, 1 on the ground, 2 in
         the backpack. packAt: null while you wear the backpack, else where it lies { map, x, y }.
         nuts: coconuts shaken from each palm. ground: what lies on the ground, [{ map, x, y, item }].
         matAt: where your sleeping mat lies in camp { x, y }, or null. advantage, moreIdols, notes: what you
         have found that the crew hid. */
      flags: { mail: false, opening: false, idol: 0, idolAt: null, packAt: null, coconut: 0, bamboo: 0, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], seenIsland: false, view: 'top', worldAt: null, boat: false, me: null },
      journal: [], found: []
    };
    if (on) save.flags.worldAt = on.at;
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
    if (mat) { G.S.map = 'camp'; G.S.x = mat.x; G.S.y = mat.y; G.S.dir = 'down'; G.wokeOnMat = true; }   // you wake on your sleeping mat
    return G.S;
  };
  S.start = (() => { const s = newSave(); return { map: s.map, x: s.x, y: s.y, dir: s.dir }; })();
  S.applyFlags = function () { G.syncIsland(); };
  S.boxLook = { roundHead: true, neckNotch: true };   // how people are drawn here: a rounder head and a neck (src/templates.js, "the box look")
  S.diagonal = true;                                // walk eight ways: two arrow keys, or the stick at 45 degrees (the engine's switch)
  S.onStep = function () { return G.islandStep(); };   // out on the big island, move on to the next room; and a thing of a walk-over kind is collected by stepping on it (data.js, WALK_OVER: none right now)

  /* ================= how it opens ================= */
  S.intro = async function () {
    await G.say('Day 1. The boat leaves you on the sand.');
    await G.say('One island. One tribe. One winner.');
  };
  S.afterIntro = async function () {
    await G.say('Move with the {MOVE}, or click or tap where you want to go.');
    await G.say('You can walk on a slant here. Push two ways at once.');
    await G.say('Look and use: {A}. Back: {B}. Menu: {MENU}.');
    if (G.ISLAND_SET) { await G.say('This is the real set, blocked out.'); await G.say('You are on Tavua. Face the sea and press {A} to take a boat.'); await G.say('Or the MENU has a BOAT to every beach.'); return; }
    await G.say('This is camp. The host is by the flag.');
  };

  /* ================= the backpack ================= */
  S.hud = true;                                     // the backpack shows in the corner while you wear it (and on your back: see withBuff in data.js)
  S.carried = function () {
    return G.S.flags.packAt ? [] : [{ item: 'pack', name: 'BACKPACK', text: G.packInside() }];
  };
  S.menuExtra = () => [{ label: G.isIso() ? 'VIEW: TOP-DOWN' : 'VIEW: ISO', run: G.flipView }, { label: G.ISLAND_SET ? 'SET MAP' : 'ISLAND MAP', run: G.islandMap }].concat(G.ISLAND_SET ? [{ label: 'BOAT', run: G.setBoat }] : []).concat([ { label: 'SCHEDULE', run: G.syllabus }, { label: 'BACKPACK', run: G.packMenu }, { label: 'SLEEPING MAT', run: G.matMenu }]);

  /* ================= not used in this sketch, but the engine may ask ================= */
  S.onDefeat = async function () {};
  S.hero = { name: 'YOU', hpLabel: 'ENERGY', style: G.STYLES.you, back: () => G.makeCanvas(24, 24).c };
  S.text = { used: n => n, weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: '', ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };
})();
