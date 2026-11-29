/* story_hooks.js - STORY (Noah's Ark). What the engine asks the story for. The full list of hooks is
   documented at the top of stories/mockingbird/story_hooks.js. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.id = 'noah';
  S.saveKey = 'noah-ark-save-v1';

  /* ================= save data ================= */
  function newSave() {
    return {
      v: 1, map: 'home', x: 6, y: 8, dir: 'left',
      level: 1, xp: 0, hp: R.maxHp(1), pp: {}, bag: {},
      /* water: 0 not drawn, 1 carrying the jar, 2 delivered. sheaf: 0 none, 1 carrying it */
      flags: { wife: false, water: 0, shem: false, ham: false, japheth: false, sheaf: 0, done: false },
      journal: []
    };
  }
  S.newSave = newSave;
  S.loadSave = function (raw) {
    G.S = Object.assign(newSave(), raw);
    G.S.flags = Object.assign(newSave().flags, raw.flags || {});
    G.S.bag = Object.assign({}, raw.bag || {});
    G.S.pp = Object.assign({}, raw.pp || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    return G.S;
  };
  S.start = { map: 'home', x: 6, y: 8, dir: 'left' };
  S.applyFlags = function () { /* nobody moves or hides in Chapter 1 */ };

  /* ================= new game narration (Noah's own voice; Genesis 6:5-9) ================= */
  S.intro = async function () {
    await G.say('The world I was born into had gone wrong.');
    await G.say('It was not one great evil. It was every heart, bent a little further each year.');
    await G.say('I had a wife, three sons and their wives, a field, and a flock.');
    await G.say('And I walked with God. It was the one thing I knew how to do.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and look: Z or Space.');
    await G.say('Back: X. Menu: Esc or M. Testing: click anywhere to teleport.');
    await G.say('Morning. My wife would be up, by our tent.');
  };

  /* ================= things Noah is carrying (shown in the BAG) ================= */
  S.carried = function () {
    const f = G.S.flags, out = [];
    if (f.water === 1) out.push({ name: 'WATER JAR', text: 'A clay jar, full and cold from the well.' });
    if (f.sheaf === 1 && !f.done) out.push({ name: 'FIRST GRAIN', text: 'The first bundle of this year\'s grain, tied with a twist of straw. It goes to the altar on the hill.' });
    return out;
  };

  /* ================= not used in Chapter 1, but the engine may ask ================= */
  S.onDefeat = async function () {
    G.S.hp = R.maxHp(G.S.level);
    G.loadMap(S.start.map, S.start.x, S.start.y, S.start.dir);
    await G.fadeIn();
  };

  /* ================= hero labels and wording ================= */
  S.hero = { name: 'NOAH', hpLabel: 'STRENGTH', style: G.STYLES.noah, back: () => G.noahBack() };
  S.text = {
    used: name => 'NOAH used ' + name + '!',
    weaken: 'The next two blows will land softer!',
    healMove: n => 'Noah steadies himself. Strength +' + n + '!',
    took: (dmg, soft) => 'Noah took ' + dmg + (soft ? ' (softened)' : '') + '!',
    bagFull: 'Noah\'s strength is already full!',
    bagFullMenu: 'Noah\'s strength is already full.',
    ate: (n, it) => 'Noah used ' + (it ? it.name : 'it') + '. Strength +' + n + '!',
    runBoss: 'There is no walking away from this.',
    runOk: 'Noah walked away.',
    xp: gain => 'Noah earned ' + gain + ' XP.',
    level: (lvl, max) => 'Noah grew to level ' + lvl + '! Max STRENGTH is now ' + max + '.',
    breath: n => 'Noah catches his breath. Strength +' + n + '.',
    lose: 'Noah\'s strength gave out...'
  };
})();
