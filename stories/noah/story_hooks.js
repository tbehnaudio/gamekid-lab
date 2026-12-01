/* story_hooks.js - STORY (Noah's Ark). What the engine asks the story for. The full list of hooks is
   documented at the top of stories/mockingbird/story_hooks.js. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  S.boxLook = { roundHead: true, neckNotch: true };   // how people are drawn here: a rounder head and a neck (src/templates.js, "the box look")
  S.id = 'noah';
  S.saveKey = 'noah-ark-save-v1';

  /* ================= save data ================= */
  function newSave() {
    return {
      v: 1, map: 'home', x: 6, y: 8, dir: 'left',
      level: 1, xp: 0, hp: R.maxHp(1), pp: {}, bag: {},
      /* water: 0 not drawn, 1 carrying the jar, 2 delivered. sheaf: 0 none, 1 carrying the first grain.
         ewe: 0 loose, 2 home. wood: rails in hand. gate: rails fitted (0 to 3). */
      /* Chapter 2 (ch2.js). ch2: 0 not begun, 1 the family knows. cord: Japheth has handed over the cord.
         stakes: corners staked (the first is Japheth's). measured: the four corners close true. */
      flags: { wife: false, water: 0, shem: false, ham: false, japheth: false, sheaf: 0, done: false, ewe: 0, wood: 0, gate: 0,
               ch2: 0, cord: false, stakes: 1, measured: false,
               /* the wood. edge: sharp blows left. felled: trees down. timber: trunks at the stack. ox: 0 grazing, 1 following, 2 yoked, 3 wandered back to the river (once). feed: Noah has the barley they follow. */
               axe: false, edge: 0, honed: false, dullSaid: false, felled: 0, timber: 0, needOx: false, ox: 0, oxStop: 0, wooded: false,
               feed: false, trough: 0,                           // the oxen's new trough: 1 told to build it, 2 hollowed and set, 3 filled
               /* the homestead (homestead.js). as: who you play. pen: 0 not begun, 1 build the wall, 2 fetch the goats, 3 they follow,
                  4 they hopped it (she lays thorns), 5 done. sides: wall sides up (bits). food: 0, 1 her bread by hand, 2 the family bakes. */
               as: 'noah', sp: null, pen: 0, sides: 0, pstone: false, helpers: false, heap: 0, thorn: false, thorned: 0,
               food: 0, hand: '', brand: false, stores: 0, baked: 0, fsteps: 0, said: {},
               store: 0,                            // the store tent: 1 her jars are full, 2 she has patched the cloth, 4 it stands
               /* the ark going up (ark.js). ark: 0 to 7, see ark.js. bottom: sections laid (of 6). posts: corners up (bits). door: its column. */
               ark: 0, bottom: 0, asteps: 0, posts: 0, door: 0,
               table: 0,                            // her table: 1 Noah has the short planks, 2 it stands in the tent
               oven2: 0 },                          // the second oven: 1 wanted, 2 shaped in wet clay, 3 fired and in use
      trees: {},                                    // gopher trees felled: 'x,y' -> 'l' (a trunk lying) or 'u' (a stump)
      journal: [], found: []
    };
  }
  S.newSave = newSave;
  S.loadSave = function (raw) {
    G.S = Object.assign(newSave(), raw);
    G.S.flags = Object.assign(newSave().flags, raw.flags || {});
    G.S.bag = Object.assign({}, raw.bag || {});
    G.S.pp = Object.assign({}, raw.pp || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    if (!Array.isArray(G.S.found)) G.S.found = [];
    G.S.trees = Object.assign({}, raw.trees || {});
    G.S.flags.said = Object.assign({}, (raw.flags || {}).said || {});
    return G.S;
  };
  S.start = { map: 'home', x: 6, y: 8, dir: 'left' };
  /* put the world back the way the save says it is: the gate, the ewe, and what has been picked up */
  S.applyFlags = function () {
    const f = G.S.flags, t = G.maps.home.t, e = G.npc('ewe');
    t[G.GATE.y][G.GATE.x] = f.gate ? '12H'[f.gate - 1] : '.';
    if (f.ewe === 2) { e.tx = G.GATE.x; e.ty = G.GATE.y + 1; e.dir = 'down'; }
    G.KEEPSAKES.forEach(k => { if (G.S.found.includes(k.id)) t[k.y][k.x] = '.'; });
    G.ch2Apply();                                   // Chapter 2: the way east, Japheth, the stakes (ch2.js)
  };

  /* Noah walks eight ways, the way Survivor: Test Island does (the engine's switch, src/engine_world.js): on a slant he faces
     the side, and pushed at a plain wall he slides along it. Pushed on a slant at someone to talk to, or at a thing
     to use, he stops facing it instead (keep pushing and he goes on past).
     Noah has no hand and leg buttons: he picks a keepsake up by walking onto it (S.onStep below), and what he holds is
     what he carries (S.carried, S.holding). */
  S.diagonal = true;
  /* Something to use is anyone to talk to, and anything pressing {A} would act on (the engine's own answer, G.objectAt: by spot
     or by tile, so a thing added later is covered without touching this). Walls are the exception: a pen wall or a side of the
     ark has words when you look at it, but it is a barrier, and he slides along it. */
  const WALLS = new Set(['f', 'v', 'c', 'V', 'aN', 'aW'].concat(G.noahWall.chars));
  S.interactiveAt = (x, y) => G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y)
    || (!!G.objectAt(x, y) && !WALLS.has(G.map.t[y] && G.map.t[y][x]));

  /* after every step: pick up a keepsake underfoot, and let the loose ewe react */
  S.onStep = function () {
    const P = G.player, k = G.KEEPSAKES.find(q => q.x === P.tx && q.y === P.ty && !G.S.found.includes(q.id));
    if (G.mapId === 'home' && k) {
      G.S.found.push(k.id); G.map.t[k.y][k.x] = '.';
      G.audio.sfx('select'); G.toast('KEPT: ' + k.name);
      G.runScript(() => G.say(k.text, { ref: k.ref }));
      return true;
    }
    if (G.ch2Step()) return true;                   // Chapter 2: the measuring cord, the oxen (ch2.js)
    return G.eweFlee();
  };

  /* ================= new game narration (Noah's own voice; Genesis 6:5-9) ================= */
  S.intro = async function () {
    await G.say('The world I was born into had gone wrong.', { ref: 'GEN 6:11' });
    await G.say('Every heart bent a little further each year.', { ref: 'GEN 6:5' });
    await G.say('My father named me Noah. It sounds like rest.', { ref: 'GEN 5:29' });
    await G.say('He hoped I would bring some.', { ref: 'GEN 5:29' });
    await G.say('I had my family, a field and a flock.', { ref: 'GEN 6:10' });
    await G.say('And I walked with God.', { ref: 'GEN 6:9' });
  };
  S.afterIntro = async function () {
    await G.say('Move with the {MOVE}, or click or tap where you want to go.');
    await G.say('Talk and look: {A}. Back: {B}. Menu: {MENU}.');
    G.unlock('name');
    await G.say('Morning. My wife is by our tent.');
  };

  /* ================= extra lines in the pause menu ================= */
  S.menuExtra = () => G.devMapEntry();              // builders only: the Dev Room's Map Table, on the map you are standing in (src/map_edits.js)

  /* ================= things Noah is carrying (shown in the BAG) ================= */
  S.hud = true;                                     // show carried items as icons in the corner
  S.carried = function () {
    const f = G.S.flags, out = [];
    if (f.water === 1) out.push({ item: 'jar', name: 'WATER JAR', text: 'A clay jar of cold well water.' });
    if (f.wood > 0) out.push({ item: 'rail', count: f.wood, name: 'RAILS x' + f.wood, text: 'Gate rails, all cut to one length.' });
    if (f.sheaf === 1 && !f.done) out.push({ item: 'grain', name: 'FIRST GRAIN', text: 'The first grain of the harvest, for the altar.' });
    if (f.axe && !f.wooded) out.push({ item: 'axe', name: f.edge > 0 ? 'AXE (SHARP)' : 'AXE (DULL)', text: 'A bronze axe. A sharp one fells a tree in half the blows.', ref: 'GEN 4:22' });
    if (f.feed) out.push({ item: 'basket', name: 'BARLEY', text: 'Grain for the oxen. They follow it while it is in your hand.' });
    if (f.table === 1) out.push({ item: 'offcuts', name: 'SHORT PLANKS', text: 'Ends of gopher plank, too short for the ark.' });
    if ((f.cord && !f.measured) || f.ark === 3) out.push({ item: 'cord', name: 'MEASURING CORD', text: 'A knotted cord. One step pays out ten cubits.' });
    G.KEEPSAKES.forEach(k => { if (G.S.found.includes(k.id)) out.push({ item: k.id, name: k.name, text: k.text }); });
    return G.homeCarried(out);                      // the homestead: stones for the pen; and her own things when you play Noah's wife (homestead.js)
  };
  /* what Noah has in his hands right now; the engine draws it on him. Others hold things too. */
  S.holding = function () {
    const f = G.S.flags;
    G.npc('wife').holding = f.water === 2 ? 'jar' : null;
    G.npc('japheth').holding = f.ch2 ? (f.measured ? null : 'cord') : 'rail';
    G.npc('shem').holding = f.sheaf ? null : 'grain';
    if (f.cord && !f.measured && G.mapId === 'ground') return G.homeHolding('cord');
    if (f.feed && f.ox === 1 && G.mapId === 'ground') return G.homeHolding('basket');     // held out for the oxen to follow
    if (f.axe && !f.wooded && G.mapId === 'ground') return G.homeHolding('axe');
    if (f.ark === 3 && G.mapId === 'ground') return G.homeHolding('cord');
    if (f.table === 1 && G.mapId !== 'ground') return G.homeHolding('offcuts');
    return G.homeHolding(f.water === 1 ? 'jar' : f.wood > 0 ? 'rail' : (f.sheaf === 1 && !f.done) ? 'grain' : null);   // homestead.js has the last word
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
