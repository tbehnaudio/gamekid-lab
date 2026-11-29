/* story_hooks.js - STORY (Dawn Treader). What the engine asks the story for. (Hook names: see
   stories/mockingbird/story_hooks.js. The sailing rules are in story_sailing.js, the people in story_cast.js.) */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.id = 'dawntreader';
  S.saveKey = 'dawntreader-lab-save-v1';
  R.maxHp = () => 10;

  /* flags: briefed (spoke to Drinian), sea (has taken the helm), water (barrels), strokes (effort toward the next barrel),
     steps (leagues sailed), seen (the chart: one 0/1 per tile), serp {on, done, x, y}, pool/statue/quarrel/voices/done (story beats) */
  const freshFlags = () => ({ briefed: false, sea: false, water: 12, strokes: 0, steps: 0, seen: '0'.repeat(G.SEA.w * G.SEA.h),
    serp: { on: false, done: false, x: 0, y: 0 }, pool: false, statue: false, quarrel: false, voices: false, done: false, retreats: 0 });
  S.newSave = function () { return { v: 1, map: 'deck', x: 6, y: 4, dir: 'up', level: 1, xp: 0, hp: 10, pp: {}, bag: {}, flags: freshFlags(), journal: [] }; };
  S.loadSave = function (raw) {
    G.S = Object.assign(S.newSave(), raw);
    const f = freshFlags(), rf = raw.flags || {};
    G.S.flags = Object.assign(f, rf);
    G.S.flags.serp = Object.assign(freshFlags().serp, rf.serp || {});
    if (typeof G.S.flags.seen !== 'string' || G.S.flags.seen.length !== G.SEA.w * G.SEA.h) G.S.flags.seen = freshFlags().seen;
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    return G.S;
  };
  S.start = { map: 'deck', x: 6, y: 4, dir: 'up' };

  S.hero = { name: 'LUCY', hpLabel: 'HEART', style: G.STYLES.lucy, back: () => G.sprite(G.STYLES.lucy, 'up', 0) };
  S.applyFlags = function () {                       // after a new game or a load: put the ship, the serpent and the hero's look right
    const sp = G.S.flags.serp, n = G.npc('serpent');
    n.hidden = !sp.on; n.tx = sp.x; n.ty = sp.y;
    G.player.style = G.S.map === 'sea' ? G.STYLES.ship : S.hero.style;
  };

  S.intro = async function () {
    await G.say('Dragon Island was a smudge behind us. Eustace had stopped being a dragon and had started, very slowly, to be a boy again.');
    await G.say('The Dawn Treader had sailed for some time. East. Always east, because that is where the seven lords went and the sea has never said where they stopped.');
    await G.say('I am Lucy. Today I wanted to see the sea chart and everybody told me I would have to ask Drinian.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space. Back: X. Menu: Esc or M.');
    await G.say('GOAL: Talk to Captain Drinian at the helm.');
  };
  S.onDefeat = async function () {};
  S.afterWild = async function () {};
  S.text = { used: n => n, weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: 'Nothing to use.', ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };
})();
