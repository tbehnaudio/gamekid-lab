/* story_hooks.js - STORY (Wimpy Kid). What the engine asks the story for: save data, start position, opening
   words and labels. (Hook names are listed at the top of stories/mockingbird/story_hooks.js.)
   The other story files: data.js (maps, people list, journal), story_cast.js (what people say, the scores,
   the lunch tables), story_art.js, story_music.js, story_screens.js, story_rules.js (empty: no battles). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.id = 'wimpy';
  S.saveKey = 'wimpy-lab-save-v1';

  R.maxHp = () => 10;                       // the menu's "PATIENCE x/y" slot shows popularity out of 10 here

  const freshFlags = () => ({ pop: 1, friend: 1, mom: false, rodrick: false, manny: false, gel: false, advice: false,
    rowley: false, fregley: false, done: false });
  S.newSave = function () {
    return { v: 1, map: 'house', x: 3, y: 3, dir: 'down', level: 1, xp: 0, hp: 1, pp: {}, bag: {}, flags: freshFlags(), journal: [] };
  };
  S.loadSave = function (raw) {
    G.S = Object.assign(S.newSave(), raw);
    G.S.flags = Object.assign(freshFlags(), raw.flags || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    G.S.hp = G.S.flags.pop;
    return G.S;
  };
  S.start = { map: 'house', x: 3, y: 3, dir: 'down' };

  S.applyFlags = function () {
    const f = G.S.flags;
    G.npc('rowley').hidden = f.rowley;               // once he has walked with you he is at school
    G.npc('rowleyS').hidden = !f.rowley;
  };

  S.intro = async function () {
    await G.say('SEPTEMBER. The first day of middle school.');
    await G.say('I am not going to tell you my whole life story. I am going to tell you the useful parts.');
    await G.say('Mom gave me this book to write in. It is a JOURNAL. Not a diary. Please remember that.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space. Back: X. Menu: Esc or M.');
    await G.say('GOAL: Talk to Mom in the kitchen, then head out the front door.');
  };

  S.hero = { name: 'GREG', hpLabel: 'POP', style: G.STYLES.greg, back: () => G.sprite(G.STYLES.greg, 'up', 0) };
  S.onDefeat = async function () {};
  S.afterWild = async function () {};
  S.text = { used: n => 'GREG used ' + n + '!', weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: 'Nothing to use.',
    ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };
})();
