/* rules.js - pure game rules (no DOM). Used by the game and by the balance simulator. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const R = G.rules = {};

  /* ---- Scout's moves ---- */
  R.MOVES = {
    scrap:   { key: 'scrap',   name: 'SCRAP',      pp: 25, kind: 'dmg',    lo: 4, hi: 7,  acc: 100, desc: 'A scrappy swing.' },
    words:   { key: 'words',   name: 'BIG WORDS',  pp: 10, kind: 'dmg',    lo: 6, hi: 10, acc: 85,  desc: 'Fancy talk. Hits hard.' },
    stare:   { key: 'stare',   name: 'STARE DOWN', pp: 8,  kind: 'weaken', acc: 100,               desc: 'Foe hits half as hard for 2 turns.' },
    atticus: { key: 'atticus', name: 'ATTICUS',    pp: 3,  kind: 'heal',   heal: 10, acc: 100,    desc: 'Recall his calm. Heals 10.' }
  };
  R.MOVE_ORDER = ['scrap', 'words', 'stare', 'atticus'];

  R.ITEMS = {
    teacake: { key: 'teacake', name: 'TEACAKE', heal: 15, desc: "Calpurnia's baking. Heals 15." }
  };

  /* ---- Enemies ---- */
  R.ENEMIES = {
    rumor: {
      key: 'rumor', name: 'WILD RUMOR', hp: 14, xp: 6, art: 'rumor',
      intro: 'A WILD RUMOR drifts out of the weeds!',
      win: 'The rumor fizzled out.',
      moves: [
        { name: 'WHISPER', lo: 2, hi: 3, acc: 95, text: 'The rumor whispers something awful!' },
        { name: 'SPOOK',   lo: 3, hi: 4, acc: 80, text: 'The rumor tells a ghost story!' }
      ]
    },
    dog: {
      key: 'dog', name: 'STRAY DOG', hp: 18, xp: 8, art: 'dog',
      intro: 'A STRAY DOG pads out of the weeds!',
      win: 'The dog lost interest and trotted off.',
      moves: [
        { name: 'GROWL', lo: 1, hi: 3, acc: 100, text: 'The dog growls low and mean!' },
        { name: 'NIP',   lo: 3, hi: 5, acc: 85,  text: 'The dog snaps at Scout!' }
      ]
    },
    hornet: {
      key: 'hornet', name: 'HORNET', hp: 10, xp: 5, art: 'hornet',
      intro: 'A HORNET buzzes up from the weeds!',
      win: 'The hornet zigzagged away.',
      moves: [
        { name: 'BUZZ',  lo: 1, hi: 2, acc: 100, text: 'The hornet buzzes around her head!' },
        { name: 'STING', lo: 3, hi: 5, acc: 90,  text: 'The hornet stings!' }
      ]
    },
    dread: {
      key: 'dread', name: 'RADLEY DREAD', boss: true, hp: 56, xp: 25, art: 'dread',
      intro: 'The Radley Place seems to lean closer...',
      win: 'The dread loosened its grip.',
      moves: [
        { name: 'CREAKING SHUTTER',    lo: 5, hi: 7, acc: 90, text: 'A shutter creaks. Scout flinches!' },
        { name: 'COLD WHISPER',        lo: 6, hi: 8, acc: 85, text: 'A cold whisper curls around Scout!' },
        { name: 'SHADOW AT THE WINDOW', lo: 7, hi: 10, acc: 75, text: 'Something shifts behind the glass!' }
      ]
    }
  };
  R.WILD_TABLE = ['rumor', 'rumor', 'rumor', 'dog', 'dog', 'hornet', 'hornet'];

  /* ---- the rumor mill: who starts rumors, and the words you can twist them with ---- */
  R.KIDS = {
    tobe:   { id: 'tobe',   name: 'TOBE',   tell: 'Stretches every story bigger.',
              line: 'Okay, I stretched it a little. Maybe a lot.' },
    josie:  { id: 'josie',  name: 'JOSIE',  tell: 'Afraid of the dark. Tells night tales.',
              line: 'I only heard it after dark. It sounded real!' },
    hollis: { id: 'hollis', name: 'HOLLIS', tell: 'Swears he saw it all himself.',
              line: 'Fine. So maybe I did not see it myself.' },
    pearl:  { id: 'pearl',  name: 'PEARL',  tell: 'Repeats whatever her mama says.',
              line: 'It is what Mama said! I just passed it along.' }
  };
  R.RUMORS = [
    { text: 'Boo is ten feet tall and eats raw cats.', src: 'tobe' },
    { text: 'Mr. Radley buried a hundred gold coins out there!', src: 'tobe' },
    { text: 'A light creeps through the attic at midnight.', src: 'josie' },
    { text: 'Something whispers at the shutters nightly.', src: 'josie' },
    { text: 'I saw Boo myself, hiding behind a pecan tree!', src: 'hollis' },
    { text: 'I saw Boo at the window with my own eyes!', src: 'hollis' },
    { text: 'My mama says the Radleys never come to church.', src: 'pearl' },
    { text: 'My mama says Boo is kept locked up in there.', src: 'pearl' }
  ];
  /* three slots; every option carries a tone: k = kind, s = spooky, y = silly */
  R.TWIST = [
    { label: 'Who is it about?', opts: [ { w: 'Boo', t: 'k' }, { w: 'The phantom', t: 's' }, { w: 'The Radley cat', t: 'y' } ] },
    { label: 'What does he do?', opts: [ { w: 'leaves gifts for kids', t: 'k' }, { w: 'rattles the shutters', t: 's' }, { w: 'tells knock-knock jokes', t: 'y' } ] },
    { label: 'When does it happen?', opts: [ { w: 'when nobody is looking', t: 'k' }, { w: 'at midnight', t: 's' }, { w: 'in his socks', t: 'y' } ] }
  ];
  /* majority tone of three picks; three different tones is a muddle */
  R.twistFlavor = function (tones) {
    const c = { k: 0, s: 0, y: 0 };
    tones.forEach(t => { c[t]++; });
    if (c.k >= 2) return 'kind';
    if (c.y >= 2) return 'silly';
    if (c.s >= 2) return 'spooky';
    return 'muddled';
  };
  R.RUMOR_CAP = 2;
  R.KIND_DMG = 10;

  /* ---- Progression ---- */
  R.xpNeed = function (level) { return 10 * level; };
  R.maxHp = function (level) { return 30 + 5 * (level - 1); };
  R.WIN_HEAL = 6;
  R.BOSS_CHEER_BONUS = 3;

  R.rand = function (lo, hi, rng) { return lo + Math.floor(rng() * (hi - lo + 1)); };

  R.playerAttack = function (mv, level, rng, bonus) {
    if (rng() * 100 >= mv.acc) return { hit: false, dmg: 0 };
    return { hit: true, dmg: R.rand(mv.lo, mv.hi, rng) + (level - 1) + (bonus || 0) };
  };

  R.enemyAttack = function (mv, weak, rng) {
    if (rng() * 100 >= mv.acc) return { hit: false, dmg: 0 };
    let d = R.rand(mv.lo, mv.hi, rng);
    if (weak > 0) d = Math.ceil(d / 2);
    return { hit: true, dmg: d };
  };

  R.pickEnemyMove = function (def, rng) {
    return def.moves[Math.floor(rng() * def.moves.length)];
  };
})(typeof window !== 'undefined' ? window : globalThis);
