/* story_hooks.js - STORY (Mockingbird, Chapter 1 / Maycomb). What the engine asks the story for.
   To make a different story, copy this folder to stories/<name>/, give it its own page (see
   mockingbird.html) and keep these hook names. The engine calls them if present:

     G.story.id / saveKey             short name of the story, and the browser key its save lives under

     G.story.newSave()                fresh save object (start flags, bag, journal...)
     G.story.loadSave(raw)            merge a saved object onto the defaults
     G.story.start                    { map, x, y, dir } where a new game begins
     G.story.applyFlags()             place/hide people to match the story flags
     G.story.intro() / afterIntro()   narration before / after the first map appears
     G.story.onStep()                 called after each step; return true if it started a scene
     G.story.afterWild(result)        after a wild encounter ends ('win' | 'lose' | 'run')
     G.story.onDefeat()               what happens when the hero loses a battle
     G.story.hero                     { name, hpLabel, style, back() } labels, walking look, battle sprite
     G.story.carried()                inert pocket items shown in the BAG: [{ name, text }] (story_wardrobe.js)
     (the story may also add drawing functions to G.overlays to show its own screens)
     G.story.text                     wording the engine needs (see below); 'ate' also gets the item used
     G.story.drawTitle() / drawCard() title screen and chapter-complete card (story_screens.js)
     G.story.battleInit(B, def) / battleStart(ctx) / battleActions(ctx) / battleAction(act, ctx) /
       afterAction(ctx)               extra battle behaviour (story_rumors.js)

   The other story files in this folder fill in the rest: story_rules.js (moves, items, enemies; an enemy
   may set music: '<track>'), story_art.js and gfx_room.js (tiles, enemy art), story_music.js (scores; the
   engine asks for 'title' and 'battle'), data.js (maps, people, dialogue, journal), story_screens.js
   (title, card), story_wardrobe.js and story_room.js (the Wardrobe and the hideout room). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};
  const F = () => G.S.flags;

  S.id = 'mockingbird';
  S.saveKey = 'mockingbird-lab-save-v1';

  /* ================= save data ================= */
  function newSave() {
    const pp = {}; R.MOVE_ORDER.forEach(k => { pp[k] = R.MOVES[k].pp; });
    return {
      v: 1, map: 'house', x: 6, y: 7, dir: 'up',
      level: 1, xp: 0, hp: R.maxHp(1), pp, bag: { teacake: 0 },
      flags: { atticus: false, cal: false, jem: false, steph: false, dill: false, days: 0, ready: false, done: false },
      journal: [], rumors: { kind: 0, silly: 0 }, traced: {}
    };
  }
  S.newSave = newSave;

  S.loadSave = function (raw) {
    const base = newSave();
    G.S = Object.assign(base, raw);
    G.S.flags = Object.assign(newSave().flags, raw.flags || {});
    G.S.pp = Object.assign(newSave().pp, raw.pp || {});
    G.S.bag = Object.assign({ teacake: 0 }, raw.bag || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    G.S.rumors = Object.assign({ kind: 0, silly: 0 }, raw.rumors || {});
    G.S.traced = Object.assign({}, raw.traced || {});
    return G.S;
  };

  S.start = { map: 'house', x: 6, y: 7, dir: 'up' };

  function applyFlags() {
    const f = F(), dill = G.npc('dill'), jem = G.npc('jem');
    dill.hidden = !f.dill;
    if (f.dill) { dill.tx = 35; dill.ty = 6; dill.dir = 'down'; jem.tx = 34; jem.ty = 6; jem.dir = 'right'; }
    if (f.done) { jem.tx = 42; jem.ty = 7; jem.dir = 'up'; dill.hidden = false; dill.tx = 44; dill.ty = 7; dill.dir = 'up'; }
  }
  S.applyFlags = applyFlags;

  /* ================= new game narration ================= */
  S.intro = async function () {
    await G.say('MAYCOMB, ALABAMA. A tired old town where summer slowed everything down.');
    await G.say('I will tell you how my brother Jem broke his arm.');
    await G.say('To tell it right, I have to start much earlier.');
    await G.say('It was the summer before I turned six.');
  };
  S.afterIntro = async function () {
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space.');
    await G.say('Back: X. Menu: Esc or M. Testing: click anywhere to teleport.');
    await G.say('GOAL: Talk to Atticus and Calpurnia, then head out the front door.');
  };

  /* ================= story triggers ================= */
  /* the first time you walk past Miss Rachel's with everyone met, Dill appears */
  S.onStep = function () {
    const P = G.player, f = F();
    if (G.mapId === 'street' && !f.dill && f.atticus && f.cal && f.jem && f.steph && P.ty === 7 && P.tx >= 34 && P.tx <= 36) {
      G.runScript(G.scenes.dill); return true;
    }
    return false;
  };

  /* three days of scraps in the vacant lot after Dill arrives */
  S.afterWild = async function (res) {
    const f = F();
    if (res === 'win' && f.dill && f.days < 3) {
      f.days++;
      if (f.days === 1) await G.say('One day gone. Jem is still stalling.');
      else if (f.days === 2) await G.say('Two days gone. Jem has gone very quiet.');
      else {
        f.ready = true;
        await G.say('The third day is done.');
        await G.say('All right. To the Radley gate.', { name: 'JEM' });
        await G.say('Goal updated: head east to the Radley gate.');
        G.autosave();
      }
    }
  };

  /* Scout's nerve gave out: Cal carries her home */
  S.onDefeat = async function () {
      const s = G.S;
      s.hp = R.maxHp(s.level);
      R.MOVE_ORDER.forEach(k => { s.pp[k] = R.MOVES[k].pp; });
      applyFlags();
      G.loadMap('house', 7, 4, 'left');
      await G.fadeIn();
      await G.say('My nerve gave out. Cal heard the ruckus and carried me home.');
      await G.say('A glass of cool water and a rest on the rug put me right.');
  };

  /* ================= hero labels and wording ================= */
  S.hero = { name: 'SCOUT', hpLabel: 'NERVE', style: G.STYLES.scout, back: () => G.scoutBack() };

  S.text = {
    used: name => 'SCOUT used ' + name + '!',
    weaken: 'The foe\'s next two attacks will hit softer!',
    healMove: n => 'Scout remembers Atticus\'s calm. Nerve +' + n + '!',
    took: (dmg, soft) => 'Scout took ' + dmg + (soft ? ' (softened)' : '') + '!',
    bagFull: 'Scout\'s nerve is already full!',
    bagFullMenu: 'Scout\'s nerve is already full.',
    ate: n => 'Scout nibbled a teacake. Nerve +' + n + '!',
    runBoss: 'There is no running from a dare!',
    runOk: 'Scout slipped away safely!',
    xp: gain => 'Scout earned ' + gain + ' XP.',
    level: (lvl, max) => 'Scout grew to level ' + lvl + '! Max NERVE is now ' + max + '.',
    breath: n => 'Scout catches her breath. Nerve +' + n + '.',
    lose: 'Scout\'s nerve ran out...'
  };
})();
