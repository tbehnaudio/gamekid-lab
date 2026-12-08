/* SURVIVE: THE CATALOGUE. One place for every thing in the game and every number the economy runs on.
   (Tom, 2026-12-08: "ensure that the scoring system and the building system and all the systems of the game are not unique one
   offs per item ... create a framework and that way we can tune things and add things very easily"; the standard way: the data in
   one table, the systems read from it, a balance page shows it.)

   HOW TO ADD A THING: one entry in THINGS below, and its picture in story_art.js (G.defineItems). Nothing else.
   HOW TO TUNE: change a number here. survivor_balance.html shows every one of them, sorted, filtered and charted.
   THE CHECK: tools/check_survivor_catalog.js (run it after any change here), and tests/catalog_test.py with the other tests.

   This file is plain data, then a short block of VIEWS at the bottom that hand the game the tables in the shapes it has always
   used (WORD, PILE, FOOD, BUILDS ...). It needs nothing else loaded: the game, the host's page, the balance page and the node
   check all load it by itself. */
(function (root) {
  'use strict';
  /* ---------------------------------------------------------------- THINGS ----------------------------------------------------------------
     One entry a thing that can be carried, held or handed out. Listed in the order of the host's catalogue, category by category.
       word       the game's own word for it (the backpack, the hands, what is said)
       cat, host  the host's catalogue: its category there, and its name in that list. None: the host cannot hand it out
       pile       what the backpack's list calls a pile of them;   pileAt: where in that list (lowest first)
       food       eaten: raw and cooked are meals' worth (0: cannot be eaten that way), cook is minutes in the pot, open: opened first
       found      it turns up on the island (the hunger text counts on it)        needsBox   only carried in a container
       blade      it cuts (fronds, leaves, bamboo, an open coconut)               tribeTool  one a tribe; it goes home by itself
       secret     straight to the pack, never in the hands                        trail      a trail torch (it stands where it is put)
       handsOnly  only ever in the hands, never the pack (the number: which is taken up first)
       owned      a thing every player has from the start, and what it is called as theirs
       artName    the picture's own name where it differs from word (story_art.js) */
  const THINGS = {
    /* Food */
    coconut: { word: 'COCONUT', cat: 'Food', host: 'Coconut', pile: 'Coconuts', pileAt: 50, food: {raw: 1, open: true}, found: true },
    fish: { word: 'FISH', cat: 'Food', host: 'Fish', pile: 'Fish', pileAt: 130, food: {raw: 1, cooked: 2, cook: 3}, found: true },
    grub: { word: 'GRUB', cat: 'Food', host: 'Grub', pile: 'Grubs', pileAt: 140, food: {raw: 1, cooked: 2, cook: 3}, found: true },
    snail: { word: 'SNAIL', cat: 'Food', host: 'Snail', pile: 'Snails', pileAt: 150, food: {raw: 1, cooked: 2, cook: 3} },
    cassava: { word: 'CASSAVA', cat: 'Food', host: 'Cassava', pile: 'Cassava', pileAt: 160, food: {raw: 0, cooked: 1.5, cook: 6} },
    chicken: { word: 'CHICKEN', cat: 'Food', host: 'Chicken', pile: 'Chicken', pileAt: 170, food: {raw: 0, cooked: 3, cook: 5} },
    egg: { word: 'EGG', cat: 'Food', host: 'Egg', pile: 'Eggs', pileAt: 180, food: {raw: 1.5, cooked: 2.5, cook: 2} },
    rice: { word: 'RICE', cat: 'Food', host: 'Rice', pile: 'Rice', pileAt: 30, food: {raw: 0, cooked: 1.5, cook: 5}, needsBox: true },
    /* Food, ready to eat */
    coconut_o: { word: 'OPEN COCONUT', cat: 'Food, ready to eat', host: 'Open coconut', pile: 'Open coconuts', pileAt: 60 },
    fish_c: { word: 'COOKED FISH', cat: 'Food, ready to eat', host: 'Cooked fish', pile: 'Cooked fish', pileAt: 70 },
    grub_c: { word: 'COOKED GRUB', cat: 'Food, ready to eat', host: 'Cooked grub', pile: 'Cooked grubs', pileAt: 80 },
    snail_c: { word: 'COOKED SNAIL', cat: 'Food, ready to eat', host: 'Cooked snail', pile: 'Cooked snails', pileAt: 90 },
    cassava_c: { word: 'COOKED CASSAVA', cat: 'Food, ready to eat', host: 'Cooked cassava', pile: 'Cooked cassava', pileAt: 100 },
    chicken_c: { word: 'COOKED CHICKEN', cat: 'Food, ready to eat', host: 'Cooked chicken', pile: 'Cooked chicken', pileAt: 120 },
    egg_c: { word: 'COOKED EGG', cat: 'Food, ready to eat', host: 'Cooked egg', pile: 'Cooked eggs', pileAt: 110 },
    rice_c: { word: 'COOKED RICE', cat: 'Food, ready to eat', host: 'Cooked rice', pile: 'Cooked rice', pileAt: 40, needsBox: true },
    /* Comfort */
    blanket: { word: 'BLANKET', cat: 'Comfort', host: 'Blanket', pile: 'Blankets', pileAt: 200 },
    pillow: { word: 'PILLOW', cat: 'Comfort', host: 'Pillow', pile: 'Pillows', pileAt: 210 },
    tarp: { word: 'TARP', cat: 'Comfort', host: 'Tarp', pile: 'Tarps', pileAt: 220 },
    /* Gear */
    torch: { word: 'TORCH', cat: 'Gear', host: 'Torch', pile: 'Torches', pileAt: 190, handsOnly: 2 },
    ttorch: { word: 'TRAIL TORCH', cat: 'Gear', host: 'Trail torch', trail: true, handsOnly: 4 },
    machete: { word: 'MACHETE', cat: 'Gear', host: 'Machete', pile: 'Machete', pileAt: 230, blade: true, tribeTool: true },
    sword: { word: 'SWORD', cat: 'Gear', host: 'Sword', pile: 'Sword', pileAt: 240, blade: true },
    pot: { word: 'POT', cat: 'Gear', host: 'Pot', pile: 'Pot', pileAt: 250, tribeTool: true },
    flint: { word: 'FLINT', cat: 'Gear', host: 'Flint', pile: 'Flint', pileAt: 260, tribeTool: true },
    fishgear: { word: 'FISHING SPEAR', cat: 'Gear', host: 'Fishing spear', pile: 'Fishing spear', pileAt: 290, tribeTool: true },
    canteen: { word: 'CANTEEN', cat: 'Gear', host: 'Canteen', pile: 'Canteen, empty', pileAt: 10, owned: 'CANTEEN' },
    /* Materials */
    wood: { word: 'FIREWOOD', cat: 'Materials', host: 'Firewood', pile: 'Firewood', pileAt: 330 },
    bamboo: { word: 'BAMBOO', cat: 'Materials', host: 'Bamboo', pile: 'Bamboo', pileAt: 300 },
    frond: { word: 'FROND', cat: 'Materials', host: 'Frond', pile: 'Fronds', pileAt: 310 },
    leaf: { word: 'PINE LEAF', cat: 'Materials', host: 'Pine leaf', pile: 'Pine leaves', pileAt: 320 },
    /* Advantages */
    idol: { word: 'IDOL', cat: 'Advantages', host: 'Idol', secret: true, artName: 'HIDDEN IDOL' },
    advantage: { word: 'ADVANTAGE', cat: 'Advantages', host: 'Advantage', secret: true },
    note: { word: 'NOTE', cat: 'Advantages', host: 'Note', secret: true },
    /* not in the host's list: made, owned or found in the game */
    canteen_f: { word: 'FULL CANTEEN', pile: 'Canteen, full', pileAt: 20, owned: 'CANTEEN' },
    map: { word: 'MAP', owned: 'MAP' },
    torch_l: { word: 'LIT TORCH', handsOnly: 1 },
    ttorch_l: { word: 'LIT TRAIL TORCH', trail: true, handsOnly: 3 },
    flintrock: { word: 'FLINT ROCK', pile: 'Flint rock', pileAt: 280 },
    flintrock_g: { word: 'FLINT ROCK', pile: 'Flint rock', pileAt: 270 },
  };
  const CATEGORIES = ['Food', 'Food, ready to eat', 'Comfort', 'Gear', 'Materials', 'Advantages'];   // the host's catalogue, in this order

  /* ---------------------------------------------------------------- CONTAINERS ------------------------------------------------------------
     cap: [slots, how many of one thing a slot holds]. one: only one kind in it. food: food only. */
  const BOXES = {sack: {name: 'SACK', cap: [1, 18], one: true, food: true}, crate: {name: 'CRATE', cap: [4, 1]}, basket_s: {name: 'SMALL BASKET', cap: [3, 2], food: true}, basket_l: {name: 'BIG BASKET', cap: [3, 3], food: true}};

  /* ---------------------------------------------------------------- BUILDS AND CRAFTS -----------------------------------------------------
     needs: what it costs. pts: the points a tribe has for having one (one of each kind counts). holds, spots: what it carries.
     lays: the thing it becomes when built (a trail torch is carried and planted). A craft is made at once, into the pack. */
  const BUILDS = {ttorch: {name: 'TRAIL TORCH', needs: {bamboo: 1, frond: 1}, lays: 'ttorch', pts: 1}, woodrack: {name: 'FIREWOOD RACK', needs: {bamboo: 2}, holds: 16, pts: 1}, table: {name: 'TABLE', needs: {bamboo: 24}, spots: 12, pts: 2}, torchstand: {name: 'TORCH STAND', needs: {bamboo: 12}, holds: 6, pts: 2}, chair: {name: 'CHAIR', needs: {bamboo: 6}, pts: 1}};
  const CRAFTS = {mat: {name: 'SLEEPING MAT', needs: {leaf: 3}}};

  /* ---------------------------------------------------------------- WHAT THE ISLAND GIVES -------------------------------------------------
     camp: how many a camp has and the band they stand in, tiles from its beach (the same at every camp: camps start equal).
     gives: what comes off one, how many it holds, and how it comes back. */
  const RESOURCES = {
    palm:   { name: 'Coconut palm', tile: ['P', 'Pg'], camp: { n: 24, band: [0, 25] },
              gives: { coconut: { first: 2, more: 1, moreAfterMin: 60 },                // 2 at once, 1 more an hour later, then none for the season
                       frond:   { each: 3, regrowHours: 48, lastKills: true } } },       // cut with a blade; cutting the last kills the palm
    pine:   { name: 'Screw pine', tile: ['V', 'Vg'], camp: { n: 12, band: [5, 35] },
              gives: { leaf: { each: 3, regrowHours: 48 } } },                           // cut with a blade; a bare pine lives
    bamboo: { name: 'Bamboo stand', tile: ['m'], camp: { n: 5, band: [20, 50], apart: 8 },
              gives: { bamboo: { each: 6, regrowHours: 2 } } },
    rock:   { name: 'Live rock', tile: ['r', 'rk'], camp: { n: 24, band: [10, 40] },
              gives: { grub: { aDay: 6 } } }                                             // of a camp's live rocks, this many hide a grub each day
  };
  const SPAWN_MAX = 60;                                             // nothing a camp's ground gives stands farther from its beach than this

  /* ---------------------------------------------------------------- THE BODY, THE FIRE, THE PACK ------------------------------------------ */
  const TUNE = {
    belly:  {hours: 12, steep: 2.5},                             // hours from full to empty; how many times faster it drains when full than when nearly empty
    thirst: {hours: 6, pts: [0, 0.1, 0.2, 0.3]},                  // hours from full to empty; the points each level pays
    fire:   {hours: 8, stick: 1, pot: 3, carry: 6, perTree: 2, regrow: 8, near: 3, pts: [0, 1, 2, 3], cook: [0, 1, 1.5, 2]},   // hours a full fire burns; what a stick adds; ...; the points and the cooking speed of each level
    pack:   {slots: 9},                                        // slots in the backpack
    sleep:  {mat: 0.25, chair: 0.25}                              // points an hour of night asleep pays, on a mat, in a chair
  };

  /* ================================================================ VIEWS =================================================================
     The same data in the shapes the game has always used. Nothing below holds a value of its own. */
  const ids = Object.keys(THINGS), having = k => ids.filter(id => THINGS[id][k]);
  const mapOf = (list, f) => { const o = {}; list.forEach(id => { o[id] = f(id); }); return o; };
  const VIEWS = {
    WORD: () => mapOf(having('word'), id => THINGS[id].word),
    PILE: () => having('pile').sort((a, b) => THINGS[a].pileAt - THINGS[b].pileAt).map(id => [id, THINGS[id].pile]),
    CATS: () => CATEGORIES.map(c => [c, ids.filter(id => THINGS[id].cat === c).map(id => [id, THINGS[id].host])]),
    FOOD: () => mapOf(having('food'), id => THINGS[id].food),
    SMART_WORD: () => mapOf(having('tribeTool'), id => THINGS[id].word),
    BLADE: () => mapOf(having('blade'), () => 1), FOUND: () => mapOf(having('found'), () => 1), NEEDS_BOX: () => mapOf(having('needsBox'), () => 1), TRAIL: () => mapOf(having('trail'), () => 1),
    NOT_HELD: () => having('secret'),
    HANDS_ONLY: () => having('handsOnly').sort((a, b) => THINGS[a].handsOnly - THINGS[b].handsOnly),
    OWNED: () => mapOf(having('owned'), id => THINGS[id].owned),
    PALM: () => { const c = RESOURCES.palm.gives.coconut; return { first: c.first, more: c.more, regrow: c.moreAfterMin }; },
    FROND: () => { const f = RESOURCES.palm.gives.frond; return { each: f.each, regrow: f.regrowHours }; },
    LEAF: () => { const f = RESOURCES.pine.gives.leaf; return { each: f.each, regrow: f.regrowHours }; },
    BAMBOO: () => { const f = RESOURCES.bamboo.gives.bamboo; return { each: f.each, regrow: f.regrowHours }; },
    GRUB: () => ({ live: RESOURCES.rock.camp.n, grubs: RESOURCES.rock.gives.grub.aDay }),
    SPAWN: () => { const c = k => RESOURCES[k].camp; return { max: SPAWN_MAX, palms: { n: c('palm').n, band: c('palm').band }, rocks: { n: c('rock').n, band: c('rock').band }, bamboo: { n: c('bamboo').n, band: c('bamboo').band, apart: c('bamboo').apart }, pines: { n: c('pine').n, band: c('pine').band } }; }
  };
  const CAT = { THINGS, CATEGORIES, BOXES, BUILDS, CRAFTS, RESOURCES, SPAWN_MAX, TUNE, VIEWS };
  root.SURVIVOR_CATALOG = CAT; if (root.G) root.G.SURVIVOR_CATALOG = CAT;
  if (typeof module !== 'undefined' && module.exports) module.exports = CAT;
})(typeof window !== 'undefined' ? window : globalThis);
