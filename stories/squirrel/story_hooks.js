/* story_hooks.js - STORY (Squirrel Noir). What the engine asks the story for, plus this story's COLOR FILTER:
   G.story.filter turns the finished frame into high-contrast black and white. Rain is drawn in normal colors
   under the filter. (Hook names: see stories/mockingbird/story_hooks.js. The rest: data.js, story_cast.js,
   story_art.js, story_music.js, story_screens.js, story_rules.js, CHAPTERS.md.) */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};
  const { CR, LV } = G.C;

  S.id = 'squirrel';
  S.saveKey = 'squirrel-lab-save-v1';
  R.maxHp = () => 10;

  /* ---- the filter: gray, with the contrast pushed hard ---- */
  S.filter = {
    name: 'noir',
    pixel(r, g, b) {
      const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const t = Math.max(0, Math.min(1, (l - 0.12) / 0.85));          // stretch the palette's range to 0..1
      const v = 0.45 * t + 0.55 * (t * t * (3 - 2 * t));              // then an S-curve: deep shadows, bright highlights
      const c = Math.round(v * 255);
      return [c, c, c];
    }
  };

  /* ---- rain, over the world and the title ---- */
  G.overlays.push(function drawRain() {
    const sc = G.state.scene;
    if (sc !== 'world' && sc !== 'title') return;
    for (let i = 0; i < 46; i++) {
      const y = (i * 53 + G.tick * 5) % 160 - 10, x = (i * 41 + (y >> 2) + (G.tick >> 3)) % 160;
      G.rect(x, y, 1, 4, i % 3 ? LV : CR);
    }
  });

  const freshFlags = () => ({ note: false, done: false, clue: { chestnut: null, filbert: null, violet: null, hickory: null },
    aff: { chestnut: 0, filbert: 0, violet: 0, hickory: 0 }, learned: {} });
  S.newSave = function () { return { v: 1, map: 'office', x: 4, y: 4, dir: 'up', level: 1, xp: 0, hp: 10, pp: {}, bag: {}, flags: freshFlags(), journal: [] }; };
  S.loadSave = function (raw) {
    G.S = Object.assign(S.newSave(), raw);
    const f = freshFlags(), rf = raw.flags || {};
    G.S.flags = Object.assign(f, rf);
    G.S.flags.clue = Object.assign(freshFlags().clue, rf.clue || {});
    G.S.flags.aff = Object.assign(freshFlags().aff, rf.aff || {});
    G.S.flags.learned = Object.assign({}, rf.learned || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    return G.S;
  };
  S.start = { map: 'office', x: 4, y: 4, dir: 'up' };
  S.applyFlags = function () {};

  S.intro = async function () {
    await G.say('OAKRIDGE. A city built along one enormous oak, in the rain. It rains here more than it should.');
    await G.say('My name is Burrow. Sadie Burrow. I ask questions for a living. Nobody ever answers them straight.');
    await G.say('That night, a note slid under my door. It was the start of something. In my line of work it usually is.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space. Back: X. Menu: Esc or M.');
    await G.say('GOAL: Read the note on your desk.');
  };
  S.hero = { name: 'SADIE', hpLabel: 'GRIT', style: G.STYLES.sadie, back: () => G.sprite(G.STYLES.sadie, 'up', 0) };
  S.onDefeat = async function () {};
  S.afterWild = async function () {};
  S.text = { used: n => n, weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: 'Nothing to use.', ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };

  /* once you have heard from three squirrels, stepping back into the office ends the chapter */
  S.onStep = function () {
    const f = G.S.flags;
    if (G.mapId === 'office' && !f.done && f.note && Object.keys(f.clue).filter(k => f.clue[k]).length >= 3) { G.runScript(G.scenes.ending); return true; }
    return false;
  };
})();
