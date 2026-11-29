/* story_hooks.js - STORY (Chili Cook-Off). What the engine asks the story for: save data, where a new
   game starts, the opening words and the labels. (Hook names are listed in stories/mockingbird/story_hooks.js.)
   The other story files fill in the rest:
     story_wardrobe.js  the masks and the cloakroom mirror      story_items.js    things to pick up, pots, closets
     story_cast.js      what every person says                  story_judging.js  the tasting and the endings
     story_piano.js     the piano that rewrites the hall music  story_screens.js  title picture and ending card */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};

  S.id = 'chili';
  S.saveKey = 'chili-lab-save-v1';

  function freshFlags() {
    return { pruitt: false, judge: false, earlGone: false, kitchen: false, wine: false, pin: false,
      glassesGiven: false, advice: false, suspicion: 0, done: false,
      poison: { earl: null, marge: null }, taken: {} };
  }
  S.newSave = function () {
    return { v: 1, map: 'hall', x: 10, y: 12, dir: 'up', level: 1, xp: 0, hp: 30, pp: {}, bag: {},
      flags: freshFlags(), journal: [], inv: ['rosary'] };
  };
  S.loadSave = function (raw) {
    const base = S.newSave();
    G.S = Object.assign(base, raw);
    G.S.flags = Object.assign(freshFlags(), raw.flags || {});
    G.S.flags.poison = Object.assign({ earl: null, marge: null }, (raw.flags || {}).poison || {});
    G.S.flags.taken = Object.assign({}, (raw.flags || {}).taken || {});
    G.S.inv = Array.isArray(raw.inv) ? raw.inv.slice() : ['rosary'];
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    return G.S;
  };
  S.start = { map: 'hall', x: 10, y: 12, dir: 'up' };

  /* put people where the story flags say they are */
  S.applyFlags = function () {
    const f = G.S.flags, earl = G.npc('earl'), dol = G.npc('dolores');
    if (f.earlGone) { earl.tx = 12; earl.ty = 3; earl.dir = 'down'; }
    if (f.kitchen) { dol.tx = 18; dol.ty = 4; dol.dir = 'down'; }
  };

  S.intro = async function () {
    await G.say('ST. BRIGID PARISH HALL. The forty-first annual Chili Cook-Off, and a roof that has leaked since Lent.');
    await G.say('Mother Agnes knew three things: the Lord provides, the Lord moves in mysterious ways, and Sister Bernadette\'s beans ought to win.');
    await G.say('"We will let Heaven decide," she told herself. Then she rolled up her sleeves, just in case.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space. Back: X. Menu: Esc or M.');
    await G.say('GOAL: Find Mr. Pruitt, the organizer, at the lectern on the stage.');
  };

  S.hero = { name: 'AGNES', hpLabel: 'PATIENCE', style: G.STYLES.agnes, back: () => G.sprite(G.player.style, 'up', 0) };
  S.onDefeat = async function () {};
  S.afterWild = async function () {};
  S.text = {
    used: n => 'AGNES used ' + n + '!', weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: 'Nothing to use.',
    ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: ''
  };
})();
