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
    cassava: { word: 'CASSAVA', cat: 'Food', host: 'Cassava', pile: 'Cassava', pileAt: 160, food: {raw: 0, cooked: 1.5, cook: 6, boil: true} },
    chicken: { word: 'CHICKEN', cat: 'Food', host: 'Chicken', pile: 'Chicken', pileAt: 170, food: {raw: 0, cooked: 3, cook: 5} },
    egg: { word: 'EGG', cat: 'Food', host: 'Egg', pile: 'Eggs', pileAt: 180, food: {raw: 1.5, cooked: 2.5, cook: 2} },
    rice: { word: 'RICE', cat: 'Food', host: 'Rice', pile: 'Rice', pileAt: 30, food: {raw: 0, cooked: 1.5, cook: 5, boil: true}, needsBox: true },
    /* Food, ready to eat */
    coconut_h: { word: 'HUSKED COCONUT', cat: 'Food', host: 'Husked coconut', pile: 'Husked coconuts', pileAt: 55, food: {raw: 1, open: true, openTo: 'coconut_o'} },   // husked on a rock, the husk in your pack; still shut: crack it on a rock to eat; keeps, and goes in a basket (Tom, 2026-12-10 and 12-11)
    coconut_o: { word: 'OPEN COCONUT', cat: 'Food, ready to eat', host: 'Open coconut', pile: 'Open coconuts', pileAt: 60 },
    fish_c: { word: 'COOKED FISH', cat: 'Food, ready to eat', host: 'Cooked fish', pile: 'Cooked fish', pileAt: 70 },
    grub_c: { word: 'COOKED GRUB', cat: 'Food, ready to eat', host: 'Cooked grub', pile: 'Cooked grubs', pileAt: 80 },
    crab: { word: 'CRAB', cat: 'Food', host: 'Shore crab', pileAt: 155, pile: 'Crabs', food: {raw: 1, cooked: 2, cook: 3} },   // SHORE CRABS (Tom, 2026-12-11, 03:28): by day on the sand by the water; a snail's twin
    crab_c: { word: 'COOKED CRAB', cat: 'Food, ready to eat', host: 'Cooked crab', pile: 'Cooked crabs', pileAt: 95 },
    clam: { word: 'CLAM', cat: 'Food', host: 'Clam', pile: 'Clams', pileAt: 157, food: {raw: 1, cooked: 2, cook: 3} },   // CLAMS (Tom, 2026-12-15, 07:37): a find under the water; a crab's twin until the belly tuning (C)
    clam_c: { word: 'COOKED CLAM', cat: 'Food, ready to eat', host: 'Cooked clam', pile: 'Cooked clams', pileAt: 96 },
    snail_c: { word: 'COOKED SNAIL', cat: 'Food, ready to eat', host: 'Cooked snail', pile: 'Cooked snails', pileAt: 90 },
    cassava_c: { word: 'COOKED CASSAVA', cat: 'Food, ready to eat', host: 'Cooked cassava', pile: 'Cooked cassava', pileAt: 100 },
    chicken_c: { word: 'COOKED CHICKEN', cat: 'Food, ready to eat', host: 'Cooked chicken', pile: 'Cooked chicken', pileAt: 120 },
    egg_c: { word: 'COOKED EGG', cat: 'Food, ready to eat', host: 'Cooked egg', pile: 'Cooked eggs', pileAt: 110 },
    rice_c: { word: 'COOKED RICE', cat: 'Food, ready to eat', host: 'Cooked rice', pile: 'Cooked rice', pileAt: 40, needsBox: true },
    /* Comfort */
    blanket: { word: 'BLANKET', cat: 'Comfort', host: 'Blanket', pile: 'Blankets', pileAt: 200 },
    pillow: { word: 'PILLOW', cat: 'Comfort', host: 'Pillow', pile: 'Pillows', pileAt: 210 },
    wpillow: { word: 'WOVEN PILLOW', cat: 'Comfort', host: 'Woven pillow', pile: 'Woven pillows', pileAt: 212 },   // the one a player weaves from two pine leaves (Tom, 2026-12-03 and 2026-12-11); the PILLOW above is the real one, a reward
    tarp: { word: 'TARP', cat: 'Comfort', host: 'Tarp', pile: 'Tarps', pileAt: 220 },   // won, never made: on a roofed shelter it stops the roof wearing (2026-12-09, 2026-12-13); it lands beside the shelter when the roof is knocked off
    firekit: { word: 'FIRE KIT', cat: 'Gear', host: 'Fire-making practice', pile: 'Fire kits', pileAt: 226 },   // THE FIRE-MAKING PRACTICE ZONE (2026-12-13, 22:01): the host sets it down at camp before the final four; A at it practises (never carried)
    hammock: { word: 'HAMMOCK', cat: 'Comfort', host: 'Hammock', pile: 'Hammocks', pileAt: 225 },   // won, never made (2026-12-04): hung between two palms of your own camp; rests anyone, two at a time, any hour (2026-12-13)
    /* Gear */
    torch: { word: 'TORCH', cat: 'Gear', host: 'Torch', pile: 'Torches', pileAt: 190, handsOnly: 2 },
    ttorch: { word: 'TRAIL TORCH', cat: 'Gear', host: 'Trail torch', trail: true, handsOnly: 4 },
    machete: { word: 'MACHETE', cat: 'Gear', host: 'Machete', pile: 'Machete', pileAt: 230, blade: true, tribeTool: true },
    sword: { word: 'SWORD', cat: 'Gear', host: 'Sword', pile: 'Sword', pileAt: 240, blade: true },
    pot: { word: 'POT', cat: 'Gear', host: 'Pot', pile: 'Pot', pileAt: 250, tribeTool: true },
    flint: { word: 'FLINT', cat: 'Gear', host: 'Flint', pile: 'Flint', pileAt: 260, tribeTool: true },
    fishgear: { word: 'FISHING SPEAR', cat: 'Gear', host: 'Fishing spear', pile: 'Fishing spear', pileAt: 290, tribeTool: true },
    pole: { word: 'BAMBOO POLE', cat: 'Gear', host: 'Bamboo pole (made)', pile: 'Bamboo pole', pileAt: 295 },   // the fishing pole a player makes: the slowest way to fish (Tom, 2026-12-09)
    net: { word: 'TWINE NET', cat: 'Gear', host: 'Twine net (made)', pile: 'Twine net', pileAt: 297 },   // the net a player makes: worked by two (Tom, 2026-12-09)
    canteen: { word: 'CANTEEN', cat: 'Gear', host: 'Canteen', pile: 'Canteen, empty', pileAt: 10, owned: 'CANTEEN' },
    /* Materials */
    wood: { word: 'FIREWOOD', cat: 'Materials', host: 'Firewood', pile: 'Firewood', pileAt: 330 },
    bamboo: { word: 'BAMBOO', cat: 'Materials', host: 'Bamboo', pile: 'Bamboo', pileAt: 300 },
    twine: { word: 'TWINE', cat: 'Materials', host: 'Twine', pile: 'Twine', pileAt: 315 },   // bark of the beach hibiscus (vau), stripped and twisted: what lashes a bench, a rack, a shelter (2026-12-09)
    stone: { word: 'STONE', cat: 'Materials', host: 'Stone', pile: 'Stones', pileAt: 305 },   // a loose stone from beside one of the camp's live rocks: what a fire pit is ringed with (2026-12-09)
    frond: { word: 'FROND', cat: 'Materials', host: 'Frond', pile: 'Fronds', pileAt: 310 },
    husk: { word: 'HUSK', cat: 'Materials', host: 'Coconut husk', pile: 'Husks', pileAt: 325 },   // the dry fibre round a coconut: every coconut opened gives one; a trail torch burns one a night (Tom, 2026-12-10)
    leaf: { word: 'PINE LEAF', cat: 'Materials', host: 'Pine leaf', pile: 'Pine leaves', pileAt: 320 },
    /* Advantages */
    idol: { word: 'IDOL', cat: 'Advantages', host: 'Idol', secret: true, artName: 'HIDDEN IDOL', special: true },
    advantage: { word: 'ADVANTAGE', cat: 'Advantages', host: 'Advantage', secret: true, special: true },
    note: { word: 'NOTE', cat: 'Advantages', host: 'Note', secret: true, special: true },   // special: kept in the open space under the backpack's nine squares, taking none of them (Tom, 2026-12-12: "what if idols, advantages, and notes and things like that got their own special slots?")
    key: { word: 'KEY', cat: 'Advantages', host: 'Key', secret: true, special: true },   // A KEY (Tom, 2026-12-12: "a little lock and key game where you find the key and then now you have the key and you're the only one who can go down there"; "a key would go into the advantage area ... and then there would be ... a corresponding hiding place"): it opens its own hiding place and no other
    bucket: { word: 'BUCKET', cat: 'Gear', host: 'Bucket', pile: 'Bucket, empty', pileAt: 291, tribeTool: true },   // THE BUCKET (Tom, 2026-12-13, 12:50 to 19:28): won, tribe gear; two canteen loads, one pot batch; filled at the well; water to and from a canteen; never drunk from; stays full
    bucket_1: { word: 'BUCKET, HALF', pile: 'Bucket, half', pileAt: 292, tribeTool: true },
    bucket_2: { word: 'FULL BUCKET', pile: 'Bucket, full', pileAt: 293, tribeTool: true },
    plans: { word: 'SHELTER PLANS', cat: 'Gear', host: 'Shelter plans', pile: 'Shelter plans', pileAt: 298, tribeTool: true },   // THE SHELTER PLANS (Tom, 2026-12-13, 13:32 to 13:54): one a tribe, in its crate on day one; in the hands, A marks out the shelter's spot, which the whole tribe then agrees (data.js). Left with a player who logs off, they go back to the crate
    snorkel: { word: 'SNORKEL', cat: 'Gear', host: 'Snorkel', pile: 'Snorkel', pileAt: 299 },   // worn, not held (in the backpack = on your face): over the deep, A puts your face in the water, the side view, look only, as long as you like; A again looks up (Tom, 2026-12-11 and 12)
    ctile: { word: 'TILE', handsOnly: 5 },   // a tile of the tile hunt, in the hands (Tom, 2026-12-11): it lies blank, in its tribe's colour
    /* not in the host's list: made, owned or found in the game */
    canteen_f: { word: 'FULL CANTEEN', pile: 'Canteen, full', pileAt: 20, owned: 'CANTEEN' },
    map: { word: 'MAP', owned: 'MAP' },
    torch_l: { word: 'LIT TORCH', handsOnly: 1 },
    ttorch_l: { word: 'LIT TRAIL TORCH', trail: true, handsOnly: 3 },
    flintrock: { word: 'FLINT ROCK', pile: 'Flint rock', pileAt: 280 },
    flintrock_g: { word: 'FLINT ROCK', pile: 'Flint rock', pileAt: 270 },
  };
  const CATEGORIES = ['Food', 'Food, ready to eat', 'Comfort', 'Gear', 'Materials', 'Advantages'];   // the host's catalogue, in this order
  /* the kinds of idol and advantage the host can hand out: [its name, what it does]. He can also write his own. */
  /* IDOLS AND ADVANTAGES AT TRIBAL (Tom, 2026-12-14, 15:00 to 16:01). A preset's third word is its EFFECT, which the game counts; none is
     OTHER (the host applies it by hand). WHEN: its window at Tribal (before the vote, at the booth, after the votes before the read).
     UNTIL: how long it is good. target: it asks on whom. The host's advantage builder (Items) sets each; these are the defaults. */
  const POWERS = {
    /* revote: good through a revote too (Tom, 2026-12-15, 04:59: the builder's THROUGH A REVOTE; Block yes, Extra vote no (C), Steal no (C)).
       Block a vote is played BEFORE TRIBAL by default: told to production, the host sets it (the modern show; 05:02); "before" is the old,
       announced way. */
    effects: { idol: { name: 'Idol', when: 'after', target: true }, extra: { name: 'Extra vote', when: 'booth', revote: false }, steal: { name: 'Steal a vote', when: 'before', target: true, revote: false },
      block: { name: 'Block a vote', when: 'pretc', target: true, revote: true }, swp: { name: 'Safety without power', when: 'before' },
      nullify: { name: 'Idol nullifier', when: 'booth', target: true }, beware: { name: 'Beware idol', when: 'after', target: true }, half: { name: 'Half an idol', when: 'after' },   // (2026-12-15: 06:40, 06:51, 06:58)
      other: { name: 'Other (by hand)', when: 'after' } },
    when: [['pretc', 'Before Tribal'], ['before', 'Before the vote'], ['booth', 'At the booth'], ['after', 'After the votes']],
    clipSecs: 5,                                                         // the booth confessional: one take, this long at most (C) (2026-12-15, 05:13)
    until: [['f5', 'The final five'], ['merge', 'The merge'], ['season', 'The end']],
    untilDefault: 'f5',
    sitdOdds: 6                                                          // Shot in the Dark: one in six is safe (the show's)
  };
  const PRESETS = {
    idol: [
      ['Hidden immunity idol', 'Play it at tribal council after the vote, before the votes are read. Votes against you do not count.', 'idol'],
      ['Idol nullifier', 'Play it in secret when you vote. Name a player. If an idol is played for them, it does nothing.', 'nullify'],
      ['Beware idol', 'It is yours now, and you have no vote until its condition is met.', 'beware'],
      ['Half an idol', 'It has no power alone. Join it with the other half.', 'half']
    ],
    advantage: [
      ['Extra vote', 'Cast a second vote at one tribal council.', 'extra'],
      ['Steal a vote', 'Take one player\'s vote at tribal council and cast it yourself.', 'steal'],
      ['Block a vote', 'Stop one player from voting at one tribal council.', 'block'],
      ['Safety without power', 'Leave tribal council before the vote. You are safe, and you do not vote.', 'swp'],
      ['Knowledge is power', 'Ask one player if they hold an idol or an advantage. If they do, it is yours.'],
      ['Bank your vote', 'Skip your vote now. Cast an extra vote at a later tribal council.'],
      ['Challenge advantage', 'A head start in the next challenge.']
    ]
  };

  /* ---------------------------------------------------------------- CONTAINERS ------------------------------------------------------------
     cap: [slots, how many of one thing a slot holds]. one: only one kind in it. food: food only. host: its name in the host's lists. */
  const BOXES = {sack: {name: 'SACK', host: 'Sack', cap: [1, 18], one: true, food: true}, crate: {name: 'CRATE', host: 'Crate', cap: [4, 1], carry: 2}, basket_s: {name: 'SMALL BASKET', host: 'Small basket', cap: [3, 2], food: true}, basket_l: {name: 'BIG BASKET', host: 'Big basket', cap: [3, 3], food: true}};

  /* ---------------------------------------------------------------- BUILDS AND CRAFTS -----------------------------------------------------
     needs: what it costs. pts: the points a tribe has for having one (one of each kind counts). holds, spots: what it carries.
     lays: the thing it becomes when built (a trail torch is carried and planted). A craft is made at once, into the pack.
     host: its name in the host's lists (one without is not placed by the host). */
  /* pit (2026-12-09, step 5): the tribe rings its own fire pit, 8 stones (C). becomes: once built it is that fixture, the same fire pit the host can place. No points for standing: its fire is what pays. */
  /* THE PRICE LADDER (Tom, 2026-12-10, 15:43: "I do, let's do that"): every price, yield and regrowth time a player sees is one of
     1, 2, 3, 4, 6, 8, 12, 16, 20, 30, 40, 60 (C). Table 40 (was 36), torch stand 20 and bench 20 (were 18). */
  /* carry: 2 = it takes two to carry (Tom, 2026-12-07 and 2026-12-14: the bench, the torch stand, the table, the crate; game_pair.js) */
  const BUILDS = {pit: {name: 'FIRE PIT', needs: {stone: 8}, becomes: 'firepit', pts: 0}, ttorch: {name: 'TRAIL TORCH', needs: {bamboo: 1}, lays: 'ttorch', pts: 1}, woodrack: {name: 'FIREWOOD RACK', host: 'Firewood rack', needs: {bamboo: 4}, holds: 16, pts: 1}, table: {name: 'TABLE', host: 'Table', needs: {bamboo: 40}, spots: 12, pts: 2, carry: 2}, torchstand: {name: 'TORCH STAND', host: 'Torch stand', needs: {bamboo: 20}, holds: 6, pts: 2, carry: 2}, chair: {name: 'CHAIR', host: 'Chair', needs: {bamboo: 8}, pts: 1, storm: true, offline: 'keep'}, bench: {name: 'BENCH', host: 'Bench', needs: {bamboo: 20, twine: 4}, pts: 2, wide: 2, pair: true, carry: 2, storm: true, offline: 'keep'},   // offline: what happens to it when whoever is on it goes offline: 'keep' (they stay on it, seen there: a chair, a bench, a mat) or 'free' (they are set down beside it and it is free for the next: the raft; Tom, 2026-12-12: "an offline player [should not] be able to hog a raft ... But an offline player should be able to hog a chair. Or a bed.")   // storm: a storm breaks it into a heap (the trap and the raft too, Tom 2026-12-12: "the trap will break and the raft will break too"; the table stands), repaired at TUNE.storm.repair of its price (Tom, 2026-12-10: each thing says so "beside its price")
    /* THE SHELTER, IN TWO TIERS (Tom, 2026-12-10: "let's start with the two-tier system"). The platform: bamboo and fronds, no twine; three
       tiles, a mat on each ("a platform that only fits what it shows"). The roof goes up on a platform (on: 'platform') and adds twine; the
       platform keeps working until the last piece is in (the one upgrade rule). All the prices and points here are (C). */
    platform: {name: 'SHELTER PLATFORM', host: 'Shelter platform', needs: {bamboo: 20, frond: 30}, pts: 2, wide: 3, bed: true, plans: true},   // plans: not on a player's BUILD list; it is set down with the tribe's shelter plans
    /* THE HUT'S WALLS (Tom, 2026-12-11, 08:43 to 08:49: "let's add walls ... a platform, and then walls, and then a roof"; "Let's do fronds for
       the walls"; "more of like a little hut"). The second step of three, on a platform (on), marking it walled (sets). The roof then needs the
       walls (shelter: after). Walls never wear; the host's Break takes them with the roof (storm) and only the platform stays, "because it's
       low". step: on the BUILD list only when the tribe has something to put it on (Tom, 08:47: "they don't see all three at once").
       20 fronds and 1 point are (C): the simulator's roof still goes up the same day. */
    walls: {name: 'SHELTER WALLS', needs: {frond: 20}, pts: 1, on: 'platform', sets: 'walls', storm: true, step: true},
    /* THE FISH TRAP (Tom, 2026-12-10, 01:25 to 01:37): set at the water's edge, it catches with nobody there, holds 2, fills on the reversed curve
       (TUNE.trap), fast where a shoal is; on the list from the start, held back only by its price. Price and points (C). */
    /* (THE DRYING RACK was dropped, 2026-12-11: "I think it might be clutter"; on the show they always just cook it. DESIGN.md.) */
    trap: {name: 'FISH TRAP', host: 'Fish trap', needs: {bamboo: 4, twine: 8}, pts: 1, shore: true, storm: true},
    /* THE BIG FIRE (Tom, 2026-12-08: built on the existing pit, it "only cooks faster", no more points; 2026-12-10, 01:59 to 02:00: "mid game ...
       achievable by the end, but maybe sort of like just barely"). An upgrade on the fire pit (on: 'firepit'), so the small fire keeps burning until
       the last stone is in (the one upgrade rule); what goes in stays in. Done, the pit is marked big (sets) and cooks TUNE.bigfire.cook times as
       fast. About 30 stones (C), the simulator to check it lands about day 11 or 12 for a tribe that chases it. */
    bigfire: {name: 'BIG FIRE', needs: {stone: 30}, pts: 0, on: 'firepit', sets: 'big'},
    /* THE RAFT (Tom, 2026-12-10, 01:45: "the big late build, a moment for the merged tribe"; on the list from day one, out of one tribe's reach by
       its price alone). Set in the shallows with land beside it (board: one step from land, so it can be stepped onto). Stood on, a pole or a
       spear reaches the deep water: fish come TUNE.raft.wait times as often and each is a big one, TUNE.raft.fish fish. Price, points and
       the deep water's numbers (C); the simulator to check no tribe reaches it before the merge. Twine cut to 20 (Tom, 2026-12-10, 20:14: "let's cut the twine in half"): mostly poles, lashed; saved for from the late pre-merge days it lands about day 18. */
    raft: {name: 'RAFT', host: 'Raft', needs: {bamboo: 60, twine: 20}, pts: 3, shore: true, board: true, storm: true, offline: 'free'},
    shelter: {name: 'SHELTER ROOF', host: 'Roofed shelter', needs: {bamboo: 20, frond: 60, twine: 30}, pts: 3, on: 'platform', after: 'walls', bed: true, roof: true, storm: true, step: true}};   // (a storm takes the roof and leaves the platform)   // the bench: two tiles, and no one gives more than half of it (Tom, 2026-12-04); its price (C)
  /* WOVEN BASKETS (Tom, 2026-12-10, 16:53 and 16:58: "making baskets is something that I've wanted from the beginning"; from pine leaves,
     the pandanus a finer basket is woven from; "6 pine leaves for small and 12 for the big is good"). box: woven, it is set down in front of
     you as an empty container (BOXES). The host's baskets stay as they are. */
  /* ONE WAY OF BUILDING (Tom, 2026-12-11: "Yes, I want one build, one way of building"). These used to be made at once from the backpack, which
     held 10 at most: the net (30 twine) and the big basket (12 leaves) could not be made by a player at all. Now each is set down with the
     marker and filled like anything in BUILDS, a few at a time, by anyone. lays: finished, it lies there to be picked up. becomes: finished, it
     stands there (a basket). done: the word the game says. They stay a list of their own only because they pay no doer points (as before). */
  const CRAFTS = {mat: {name: 'SLEEPING MAT', needs: {leaf: 3}, done: 'WOVEN', lays: 'mat'}, wpillow: {name: 'WOVEN PILLOW', needs: {leaf: 2}, done: 'WOVEN', lays: 'wpillow'}, basket_s: {name: 'SMALL BASKET', needs: {leaf: 6}, done: 'WOVEN', box: true, pts: 1, becomes: 'basket_s'}, basket_l: {name: 'BIG BASKET', needs: {leaf: 12}, done: 'WOVEN', box: true, pts: 1, becomes: 'basket_l'}, pole: {name: 'BAMBOO POLE', needs: {bamboo: 2, twine: 3}, done: 'MADE', lays: 'pole'}, net: {name: 'TWINE NET', needs: {twine: 30}, done: 'MADE', lays: 'net'}};   // the pole: (C)

  /* ---------------------------------------------------------------- FIXTURES --------------------------------------------------------------
     What the host places that is never carried. hides: something can be hidden in it, and this is the word for searching it.
     camp: a camp has one. built: it sits with the builds in the host's lists. well: it is a well. */
  const FIXTURES = {
    bush: { host: 'Bush', hides: 'RUSTLE' }, fern: { host: 'Fern', hides: 'RUSTLE' }, rock: { host: 'Rock', hides: 'HEAVE' }, log: { host: 'Log', hides: 'ROLL' }, mound: { host: 'Sand mound', hides: 'DIG' },
    /* LANDMARKS (Tom, 2026-12-11, 01:53 and 02:03: "a little ruins, like a broken down hut ... an overturned canoe ... a large tiki head ... a
       little shipwreck way out there"; "don't make them spawn ... placeable by the host. He can choose where to hide them"). Never on the map
       until the host places one; each can hide something too, for a clue to send a player to (with a knowledge lock if he likes). */
    ruin: { host: 'Ruined hut', hides: 'SEARCH', landmark: true }, canoe: { host: 'Overturned canoe', hides: 'LIFT', landmark: true },
    tiki: { host: 'Tiki head', hides: 'LOOK', landmark: true }, wreck: { host: 'Shipwreck', hides: 'SEARCH', landmark: true },
    firepit: { host: 'Fire pit', camp: true },
    site: { host: 'Building site', built: true }, well: { host: 'Well', built: true, well: true }
  };

  /* ---------------------------------------------------------------- WHAT THE ISLAND GIVES -------------------------------------------------
     camp: how many a camp has and the band they stand in, tiles from its beach (the same at every camp: camps start equal).
     atLeast: the camp has this many or more (the rest have exactly n).
     gives: what comes off one, how many it holds, and how it comes back (gaps: the wait in days for each one, by how many are on the plant, from bare; one number: the same wait for all;
     aDay: so many a day). */
  const RESOURCES = {
    /* THE NUMBERS FLIPPED TOGETHER (2026-12-08, step 4 of the build; all Claude's (C), from the season model in tools/survivor_season.js):
       more plants for the fuller look, each slow to come back, slowest from bare. Waits are game days. */
    /* PER PLAYER (Tom, 2026-12-09: "Yes, per player"; "Yes, it should be scaled like that"). What goes in one mouth scales with how many live
       at a camp: perHead. A camp's size is its tribe's at Begin (season.sizes), 6 where no tribe lives. The plants and rocks drawn on the island
       are the same at every camp (48 palms, 24 grub rocks: what 6 players get at 8 palms and 4 rocks a head); what changes with the tribe's size
       is what they give: a palm's coconut comes back in 8 days x (6 / the tribe's size), and one grub a head hides each day. So 6 get what they
       always did, and every player has the same food at any size. (Counting trees out per head would mean redrawing the island on every
       device at Begin: see DESIGN.md, 2026-12-09.) */
    palm:   { name: 'Coconut palm', tile: ['P', 'Pg'], camp: { n: 48, band: [0, 60], perHead: 8 },
              gives: { coconut: { each: 1, gaps: [8] },                                  // one a palm; back 8 game days after it is shaken down (20 at first; the test season of 2026-12-08 showed a tribe of 6 on 6 grubs a day from day 5 to day 21. 48 palms / 8 days = 6 a day, with the grubs the 12 meals it needs)
                       frond:   { each: 3, gaps: [6, 4, 2] } } },                        // cut with a blade; a bare palm rests and gives nothing until one is back
    pine:   { name: 'Screw pine', tile: ['V', 'Vg'], camp: { n: 20, band: [5, 60] },
              gives: { leaf: { each: 3, gaps: [6, 4, 2] } } },                           // cut with a blade; a bare pine lives
    /* LOOSE STONES, FOR THE FIRE (Tom, 2026-12-09: "The fire pit stones must not come from under the grub rocks"; the fire's economy and the
       eating economy are kept apart). Their own thing to find and pick up. Two kinds (Tom: inland "they don't come back when you find them";
       "on the rocky shore or like on the beach, those rocks do pop back ... the high tide comes in and some more rocks wash in"). The counts,
       bands and wait are Claude's (C), to be tuned; where they lie is for the next pass over the island's topography. */
    shore:  { name: 'Beach stones', tile: ['z'], camp: { n: 8, band: [3, 30] },
              gives: { stone: { each: 1, gaps: [6] } } },                                // on the sand: the tide brings another, 6 game days on
    scree:  { name: 'Inland stones', tile: ['zg'], camp: { n: 16, band: [15, 60] },
              gives: { stone: { once: 1 } } },                                           // in the grass: there once
    vau:    { name: 'Beach hibiscus', tile: ['Y', 'Yg'], camp: { n: 12, band: [5, 60] },   // vau: its bark is the Pacific's cordage. 12 a camp (C), planted where there is room
              gives: { twine: { each: 2, gaps: [2, 1] } } },                             // stripped with a blade; the bark grows back (C). Twice as fast since 2026-12-10 (it was 4 and 2 days): at the old pace no tribe of 8 or 12 ever made a net, and the roof wants twine too (the simulator's shelter trial)
    bamboo: { name: 'Bamboo stand', tile: ['m'], camp: { n: 20, band: [12, 60], apart: 5 },
              gives: { bamboo: { each: 3, gaps: [3, 2, 1] } } },
    rock:   { name: 'Live rock', tile: ['r', 'rk'], camp: { n: 24, band: [10, 40], perHead: 4 },
              gives: { grub: { aDay: 6, perHead: 0.5 } } },   // perHead 0.5 (was 1): the shore crabs took the other half (2026-12-11, net zero)                                            // of a camp's live rocks, this many hide a grub each day
    tree:   { name: 'Firewood tree', tile: ['t', 'D'], camp: { n: 96, band: [0, 60], rings: [[20, 24], [40, 36], [60, 36]] },   // 96 of a camp's trees drop sticks (they show at its foot), so many in each ring out from the beach; its other trees give none
              gives: { wood: { each: 2, gaps: [4, 2] } } }                               // sticks picked up under it, shared by everyone
  };
  const SPAWN_MAX = 60;                                             // nothing a camp's ground gives stands farther from its beach than this
  const SPAWN_CLEAR = 9;                                            // nothing is planted nearer a camp's beach than this

  /* ---------------------------------------------------------------- THE DIALS ---------------------------------------------------------------
     Every number that tunes how the game plays, grouped by what it is about. What each one means: LABELS, further down. */
  const TUNE = {
    /* ---- the player's body */
    belly:  {hours: 8, steep: 2.5},   // 8 since 2026-12-10 (it was 12): Tom, 08:44, "yes" to a faster belly, so the player who keeps it full earns clearly more than one who checks in now and then (the simulator's player-by-player trial)   // hours from full to empty; how many times faster it drains when full than when nearly empty
    thirst: {hours: 6, pts: [0, 0.1, 0.2, 0.3]},   // hours from full to empty; the points each level pays
    hut:    {beds: 13, room: [8, 5]},   // room: the floor of the hut's room, squares wide and deep (C: 40 squares for 13 mats, one screen, no scrolling; Tom, 2026-12-11: "size it for a 13")
    //   // mats a finished hut (walled and roofed) holds inside: the merged camp on one beach (Tom, 2026-12-10: "that can be 14"; 13 are there at the merge; C). A platform, walled or not, holds the 3 its tiles show
    storm:  {repair: 0.5, fire: 1},   // fire: in a storm a fire burns no higher than this (1 is low: Tom, 2026-12-10, 06:46 "the fire only can be at level 1")   // the share of its price that repairs what a storm broke, rounded up (Tom, 2026-12-10: "start with half price and then tune it from there")
    rain:   {fire: 2},   // (C) in rain a fire burns no higher than this level (2 is steady: Tom, 2026-12-10, "I think steady sounds right")
    doer:   {fish: 1, wood: 0.19, build: 0.19, torch: 0.31, snail: 1.25, crab: 1.25},   // a quarter more, and the snail and crab pay (Tom, 2026-12-11, 03:14 to 03:30: grades toward 100 / 85 / 75)   // fish: 1, half of 1.9 (Tom, 2026-12-11, 13:35: "set it to 1.0, cut it in half": no one activity worth ten times another; grades 100 / 86 / 76)   // torch: lighting a trail torch (Tom, 2026-12-11, 01:40: "let's do a quarter point to relight")
      // DOER POINTS (Tom, 2026-12-10, 08:47; low to start, C; three times that 12:38: "Let's start by tuning doer points first", C): to the player who does the job, on top of what the tribe shares: a fish caught, a stick carried to the fire, a piece put into something being built
    trap:   {gaps: [0.33, 0.67], lasts: 8, mend: 0.5},   // the fish trap (C): game days to its first fish, then to its second (the reversed curve: Tom, 2026-12-10, "the first fish comes a little sooner, second fish will take longer"); fish it catches before it wears out ("set the trap to wear out a little faster"); the share of its price that mends it
    roof:   {rain: 6, storm: 3, steps: 3, mend: 6},   // the frond roof wears (Tom, 2026-12-10, 07:05 to 07:09): a step every 6 game hours of rain, every 3 of storm; it falls after 3 steps; 6 fronds mend a step
    sleep:  {mat: 0.25, platform: 0.35, roof: 0.5, worn: [0.45, 0.4], chair: 0.25, chairHours: 2, pair: 1, pairHours: 2, pillowWoven: 0.05, pillowReal: 0.25, hammock: 0.5, hammockHours: 10},   // the real one 0.25 (Tom, 2026-12-11, 16:00: "a nice even quarter"; "Yep. Let's do that"; it was 0.1, then 0.2 for a minute): worth fighting over; the woven one stays small, a fun thing to make   // a pillow with you on your mat: a little more an hour asleep, the woven one half the real one's (Tom, 2026-12-11: "that's what a pillow should do"; the numbers are C, kept small: a comfort, not a must)   // pair: 1 an hour each for two on a bench (Tom, 2026-12-11, 14:20: "Yes, let's try that and give it a test"; it was 0.5), still inside the 2 hours a day   // points an hour of night asleep pays: on a mat on the ground, on the shelter platform, under the roof (C: 0.35, 0.5; Tom, 2026-12-10, "that ladder sounds correct"); in a chair
    /* ---- the camp */
    fire:   {hours: 8, stick: 1, pot: 3, carry: 6, near: 3, water: 2, pts: [0, 1, 2, 3], cook: [0, 1, 1.5, 2]},   // hours a full fire burns; what a stick adds; ...; the points and the cooking speed of each level (what a tree gives: RESOURCES.tree)
    crab: {perHead: 0.35, tide: 2, stay: 2, band: [5, 80], ground: ['s'], shore: ['w', 'v', 'vs', 'vw', 've', 'L']},   // SHORE CRABS (Tom, 2026-12-11, 03:28 to 03:31): this many a player come out at low tide (tide game hours into the day, for stay hours) on sand right beside the water, round camp; net zero on food: the simulator (ten seasons) shows crabs take the place of half the rock grubs, not fish (meals 917 to 920, empty bellies 28.2% to 27.7%). (C)
    snail: {perHead: 0.35, band: [20, 80], ground: ['g', 'G', 'q', 'y'], shade: ['b', 'Tb', 'Tl', 'Tv', 't', 'N', '#']},   // NIGHT SNAILS (Tom, 2026-12-11, 01:41 to 01:48): this many a player come out each night on damp, shaded ground: open ground (ground) right beside a bush, a tree or bamboo (shade), as Fiji's snails live in the leaf litter under plants, at random within band tiles of camp, one by one; gone at dawn if not picked up. 0.35 a player a night: about a tenth of the food (simulator, 2026-12-11; C)
    tiles:  {n: 10, area: [60, 40], gap: 5, every: 6},   // THE TILE HUNT (Tom, 2026-12-11, 03:35 to 05:43): tiles a tribe (10); the roped play area in tiles (about 60 by 40); the least gap between two tiles; a computer player's solve: a swap every so many seconds (as the caller calls it). (C)
    dig:    {piles: 100, every: 4, size: 40, secs: 120},   // THE JOURNEY DIG (Tom, 2026-12-11, 03:37 to 03:45): sand piles; one every so many tiles; the patch's side in tiles; seconds to dig. (C, settled with Tom)
    critters: {every: [90, 240], snake: 0.25, lizardWait: 20, near: [3, 5]},   // LIZARDS AND SNAKES (Tom, 2026-12-11, 02:05): a bit of life now and then, by day: one every so many seconds (from, to); the share that are snakes; how long a lizard waits by you; how far off one appears (tiles). C
    ttorch: {nights: 3},   // a trail torch, lit with one husk, burns this many nights before it goes out at dawn (Tom, 2026-12-11, 01:20: "Let's have them stay lit longer"; 01:23: "Let's make it last three nights")
    bigfire: {cook: 2},   // the big fire cooks this many times as fast (C)
    raft: {wait: 0.5, fish: 2, idle: 180, drift: 2, diveWait: 180, botStep: 40, botOut: 16},   // idle: seconds a rider sits without fishing before the raft drifts in; drift: seconds a tile (Tom, 2026-12-12)   // from the raft: the wait for a fish times this, and each catch is this many fish, a big one (C)
    /* ---- carrying and reaching */
    pack:   {slots: 9},   // slots in the backpack
    journal: {pages: 4, letters: 240},   // (C) pages to write on in a player's journal; letters a page holds (the key's two sheets come after them)
    start:  {items: ['pot', 'machete', 'flint', 'plans']},   // what "Tribes start with" holds in a new season (Tom, 2026-12-11); the host can change the list
    reach:  {place: 3, magnet: 1.5, flint: [90, 110]},   // tiles a build can be placed from you; tiles a thing flies to your hand from; a camp's flint rock lies this far from its beach
    /* ---- getting food */
    shoal:   {n: 3, fish: 6, back: 2, stay: 2, band: 40, reach: 2, fast: 0.5, open: 2},   // open 2 (was 3): the two-hour grinder's tribe stays fed (Tom, 2026-12-10, 14:18; C, from the simulator window)
      // (C) shoals by a camp at a time; fish in one; days before an emptied one is back, elsewhere; days before every shoal moves on and is full again, fished or not; how far from the camp's beach they may lie; how near the cast must land, tiles; the wait on a shoal, times; the wait in open water, times
    net:     {fish: [3, 3], near: 2, work: 6, open: 1, rest: 270, empty: 0.5, lasts: 20, mend: 0.5},   // the made net: fish a cast on a shoal (three, every time: Tom, 2026-12-09); how near the second person stands; presses of A a cast takes; (C) fish a cast in open water; seconds of standing at the water with it before the next cast there (the spear's pace: 90 seconds, times three); how often an open-water cast comes up empty; casts before it is worn out; the share of its price that mends it
    pole:    {wait: [220, 660], quick: [30, 90], luck: 0.2, bite: 60, lasts: 30, mend: 0.3},   // mend 0.3: 1 bamboo and 1 twine, rounded up (Tom, 2026-12-10, 16:58: "I want to go with the 58 ... the one and the one"; it was half, 1 and 2)
      // the made pole (C; 220 to 660 was 240 to 720, Tom 2026-12-10 14:32: "a very gentle nudge"): seconds to a bite, most times; seconds when lucky; how often lucky; ticks to press A once it bites
    fishing: {gap: [60, 120], throws: 3, beat: 18, pace: [0.45, 0.75], reach: [9, 6]},   // seconds between fish; throws a trip; ticks the spear takes; how fast a fish swims (dots a tick); how near counts
    /* ---- the world: its clock, its night, the well */
    clock:  {day: 7, night: 5, fade: 30},   // hours of light; hours of dark; minutes a fade takes
    night:  {col: [38, 46, 104], warm: [255, 168, 112], glow: [255, 226, 180], fire: [3, 4, 5], torch: 3, flick: 1.5, steps: 4, desat: 0.65, self: 1.5, hide: 0.5, shape: 4},   // (2026-12-11, Tom: "make darkness a little bit more punishing ... an industry standard way", silhouettes kept: darker floor (col), colour drained outside the light (desat), the light's edge in steps (steps), a dim circle round you (self), small things hidden outside light once it is this dark (hide), shown as a faint dark shape within shape tiles of you (2026-12-11, 02:08); C)   // the full-night tint (multiplied), the dusk tint, the light's colour; glow radius in tiles by fire level, for a torch; flicker in dots
    well:   {in: 2, sway: 4, from: 4, wide: 2},   // tiles in from the camp's edge; how wide the path's S swings; tiles from the beach the S starts; how many tiles wide the path is (it was 1: Tom, 2026-12-12, no path is one tile wide)
    paths:  {reach: 4, join: 5},
    dive:   {breath: [15, 45], hang: 3, refill: 3, floor: [6, 14], pockets: 2, pocketW: 3, ease: 0.12, jab: 1.2, sees: 3, dart: 4, settle: 2.5, spread: 4, spear: 2, clumps: 0.14},   // THE DIVE (Tom, 2026-12-11 and 12)
    swim:   {out: 20, gap: 3, idle: 4, drift: 1.5, glide: 1, offline: 30},   // SWIMMING (Tom, 2026-12-12)
    brush:  {back: 2},   // brush (leucaena, vao saplings, little bushes) cleared with a blade grows back after this many game days (Tom, 2026-12-12)   // a tree or bush in the inside corner of a path's slant is moved to plain grass at most this many tiles off (so the corner can be cut on the slant)
    /* the resource pass (Tom, 2026-12-12: "a resource pass ... comprehensive"; "I want to go with that plan"). Woods in groves and glades,
       firewood trees spread out and near where people walk, stones by rock, bamboo in the wood's edge. camps: where it is tried (null: everywhere) */
    grow:   {camps: ['ALL'], mass: 26, grove: 10, clump: 4, thick: 0.5, top: 0.6, under: 0.09, fold: 0.35, steep: 0.9, gap: 4, mangrove: 4, trail: 3},
    /* ---- travel: boats and the walk in (ticks, 60 a second, unless said) */
    boats:  {ride: 270, walkIn: 100, boardGap: 7, outGap: 7, shoreFar: 14, min: 54, openSail: 160, openIn: 22, film1: 210, film2: 185},   // the ride; the walk in from the landing; between one person stepping in, and out; tiles from shore that count as inland; the smallest a boat is drawn (screen dots); the opening: the sail in, tiles out it starts, its two film shots
    /* ---- away from the game */
    hands:  {lift: 6, swing: 12, strike: 9, seen: 320},   // ticks to lift a thing overhead; frames a blade's swing shows; frames a strike shows; ms another screen shows a move
    touch:  {hold: 170, slip: 5, still: 9, run: 50},   // the touch stick: ms before a press is a hold; dots of slide that make it one at once; dead middle; how far out is a run
    map:    {light: 8, heads: 6},   // tiles a fire or lit trail torch shows on the paper map; the tribe size the regrowth numbers are written for
    away:   {graceMs: 30000, idleMin: 10},   // idleMin: no button pressed this many minutes and you count as away (rest mode, 2026-12-13, 12:30)
    auction: {money: 500, step: 20},
    firemake: {meterPerfect: 0.25, meterGood: 0.17, meterPoor: 0.07, streak2: 0.15, streak3: 0.3, startPerfect: 0.25, startGood: 0.5, acrossPerfect: [0.4, 0.65], acrossGood: [0.25, 0.9], evenPerfect: 0.35, evenGood: 0.6, straightPerfect: 2, straightGood: 4, aimPerfect: 20, aimGood: 40, followPerfect: [4, 14], followGood: [1, 22], band: 7, keyGap: 0.25, feeds: 60, pace: [1.6, 2.2, 2.8, 3.4], tol: 0.35, off: 0.3, pulse: 0.55, cpu: [180, 300]},   // FIRE-MAKING (2026-12-13; the stroke graded 2026-12-14, the call of 08:56 to 09:50): what a perfect, good and poor stroke adds to the tinder's hidden meter (full is 1); the bonus for a 2nd and a 3rd perfect in a row; where a stroke starts (share of the rod from its back end) for perfect and for good; the time across the whole rod (seconds) for perfect and good; evenness (spread of speed) for perfect and good (folded into SPEED); how far the line wanders (px) and how far off the tinder it aims (degrees) for perfect and good (THE LINE, with the start; Claude's first numbers, 2026-12-14 12:29, to tune from the swipe lab); follow-through past the tip (px) for perfect and good; how far off the rod still counts (px); feeds at the right pace to reach the rope; the right pace (seconds a shaving) at each of four heights; how near counts as right; what an off-pace shaving gives; a computer player's time (seconds). Tuned to about 3 minutes for a good player, 5 for a slow one (21:55)   // THE AUCTION (Tom, 2026-12-13, 20:32: "Lock it in"): everyone's money, and what one tap of BID adds; hold BID bids it all (as the show: $500, $20 steps)
    rest:   {half: 0.5}   // REST MODE (Tom, 2026-12-13, 12:19 to 12:30): away, the fire pays you by where you rest, hour by hour. The proper place (a mat at night, a seat by day, a hammock always) pays all; the other one this share; anywhere else none   // gone this long, a player's shared tools go home to the landing
  };

  /* ---------------------------------------------------------------- THE COMPUTER PLAYERS --------------------------------------------------
     body: when they eat, fetch and fish, and how long things take. brain: how they choose a job. dials, styles, values, hours:
     who each one is. Every number here is Claude's (C). */
  const BOTS = {
    body:  {eatAt: 0, lazy: 8, woodAt: 1, reach: 60, work: 100, carry: 4, light: 420, press: 25, tile: 10, fishHit: 0.4, fishTries: 6, fishAt: 0.34, poleHit: 0.85, netAt: 30, jobMins: 10, cookMins: 25, woodMins: 6, waterMins: 6, stockMins: 4, exploreMins: 4, huntMins: 4, fireSpare: 10, cookSpare: 5,
            headStart: [180, 360], resume: [2, 20], torchCasual: [2, 3], torchRegular: [5, 6], torchGrinder: [5, 6]},   // trail torches a computer player makes in a season, by its kind (the low number with the Building dial at 1 or 2, the high at 3; none at 0) (Tom, 2026-12-12: "two to three for a casual and five to six for the core and the hardcore")   // headStart: seconds after a season BEGINS before each sets about its day (the host has the island to himself first). resume: seconds after the host's page is loaded again in a season already running, and in a demo (Tom, 2026-12-11, 20:24: a reload must not put the long wait back) (C)
    brain: {go: 1, needFood: 10, needCold: 3, needRoof: 1.5, needTrap: 1.2, needSnail: 0.9, needTorch: 0.8, needTorchEarly: 0.2, needRelight: 0.6, needMat: 1.2, needBasket: 0.7, needPole: 1, needNet: 0.6, needRing: 2, needBuild: 1, needNew: 0.8, stick: 0.15, noise: 0.2, haul: 6, near: 9, sight: 10, keep: 2, larder: 6, explore: 8, company: 4, rest: 6, restFor: 10800, chat: 600, far: [20, 34], well: 110, want: ['woodrack', 'torchstand', 'table', 'chair', 'platform', 'bench', 'trap', 'walls', 'shelter', 'bigfire', 'raft']},   // (the chair: Claude's, last)
    /* what they care about: a dial is 0 (never) to 3 (above all), 1 is ordinary; a style is a set of dials (season.js rolls and uses them) */
    dials: [['food', 'Food'], ['water', 'Water'], ['fire', 'Fire'], ['build', 'Building'], ['explore', 'Exploring'], ['company', 'Company'], ['rest', 'Rest'], ['tribe', 'Tribe-minded']],
    numbers: [['lazy', 'Lazy'], ['fickle', 'Fickle'], ['stubborn', 'Stubborn']],
    efficient: ['efficient', 'Efficiency'],
    styles: {
    Provider:      { food: 3, water: 2, fire: 1, build: 1, explore: 1, company: 1, rest: 1, tribe: 2, lazy: 1, fickle: 1, stubborn: 2, efficient: 3 },
    'Fire keeper': { food: 1, water: 1, fire: 3, build: 1, explore: 0, company: 1, rest: 1, tribe: 2, lazy: 1, fickle: 0, stubborn: 3, efficient: 2 },
    Builder:       { food: 1, water: 1, fire: 1, build: 3, explore: 1, company: 0, rest: 1, tribe: 2, lazy: 0, fickle: 1, stubborn: 2, efficient: 3 },
    Explorer:      { food: 1, water: 1, fire: 0, build: 1, explore: 3, company: 1, rest: 0, tribe: 0, lazy: 1, fickle: 3, stubborn: 1, efficient: 1 },
    Talker:        { food: 1, water: 1, fire: 1, build: 0, explore: 1, company: 3, rest: 1, tribe: 1, lazy: 2, fickle: 2, stubborn: 0, efficient: 2 },
    Loafer:        { food: 1, water: 1, fire: 0, build: 0, explore: 0, company: 2, rest: 3, tribe: 0, lazy: 3, fickle: 1, stubborn: 1, efficient: 1 }
  },
    /* what they value in the others, each 0 to 3; mild: valued at most this */
    values: [['food', 'Food'], ['water', 'Water'], ['fire', 'Fire'], ['build', 'Building'], ['explore', 'Exploring'], ['company', 'Company'], ['rest', 'Rest']],
    mild: { rest: 1 },
    /* the hours they are in the game, by the local clock */
    scheds: [['grinder', 'Grinder'], ['regular', 'Regular'], ['casual', 'Casual']],
    always: ['always', 'Always'],   // a fourth choice on a player's card, never rolled: in the game every hour (Tom, 2026-12-11)
    hours: { grinder: [[7, 12], [13, 18], [19, 23.5]], regular: [[7, 8], [12, 13], [18, 21.5]], casual: [[19.5, 20.5]], lunch: [12.25, 12.75] },
    eats:  ['coconut_o', 'grub', 'fish', 'coconut'],              // what they eat, the first they have
    carry: {wood: 'wood', build: 'bamboo', site: 'bamboo', chair: 'bamboo', torch: 'bamboo', mat: 'mat', pole: 'bamboo', polefish: 'pole', net: 'twine', netfish: 'net', nethelp: 'net', stock: 'coconut', serve: 'coconut', cook: 'grub', eat: 'coconut'}   // what is drawn in their hands on each job (a mat's leaves are in the pack while the machete is in the hands)
  };

  /* ---------------------------------------------------------------- WHAT EVERY NUMBER MEANS -----------------------------------------------
     One line of plain words for every dial above (TUNE and BOTS), by its path. The balance page shows them; the check
     (tools/check_survivor_catalog.js) fails if a dial has no line, so a number can never be added without saying what it is. */
  const LABELS = {
    'belly.hours': 'Hunger: hours from full to empty', 'belly.steep': 'Hunger: times faster it drains when full than when nearly empty',
    'thirst.hours': 'Thirst: hours from full to empty', 'thirst.pts': 'Thirst: points an hour, by level (empty, low, medium, high)',
    'sleep.mat': 'Sleep: points an hour asleep on a mat, at night', 'sleep.platform': 'Sleep: points an hour of night on a mat on the shelter platform', 'sleep.roof': 'Sleep: points an hour of night on a mat under the shelter roof', 'sleep.chair': 'Sleep: points an hour asleep in a chair, at night', 'sleep.pair': 'Bench: points an hour each when both seats are filled', 'sleep.pairHours': 'Bench: hours a day the two-seat rate pays', 'sleep.pillowWoven': 'Sleep: points an hour more with a woven pillow', 'sleep.pillowReal': 'Sleep: points an hour more with a real pillow',
    'tiles.n': 'Tile hunt: tiles a tribe', 'tiles.area': 'Tile hunt: the roped play area, tiles across and down', 'tiles.gap': 'Tile hunt: the least gap between two tiles', 'tiles.every': 'Tile hunt: a computer tribe swaps two tiles every so many seconds', 'dig.piles': 'Journey dig: sand piles', 'dig.every': 'Journey dig: tiles between piles', 'dig.size': 'Journey dig: the patch, tiles a side', 'dig.secs': 'Journey dig: seconds to dig', 'crab.perHead': 'Shore crabs: how many a player come out a day', 'crab.tide': 'Shore crabs: game hours into the day the low tide comes', 'crab.stay': 'Shore crabs: game hours they stay out', 'crab.band': 'Shore crabs: tiles from camp they come out in', 'crab.ground': 'Shore crabs: the ground they come out on', 'crab.shore': 'Shore crabs: the water that must be beside it', 'snail.perHead': 'Night snails: how many a player come out a night', 'snail.band': 'Night snails: tiles from camp they come out in', 'snail.ground': 'Night snails: the ground they come out on', 'snail.shade': 'Night snails: what must stand beside that ground (bushes, trees, bamboo)', 'critters.every': 'Lizards and snakes: seconds between one and the next', 'critters.snake': 'Lizards and snakes: the share that are snakes', 'critters.lizardWait': 'Lizards: seconds one waits by you', 'critters.near': 'Lizards and snakes: tiles off they appear', 'ttorch.nights': 'Trail torch: nights one husk burns', 'bigfire.cook': 'Big fire: how many times as fast it cooks', 'raft.wait': 'Raft: the wait for a fish, times this', 'raft.fish': 'Raft: fish in one big catch', 'fire.hours': 'Fire: hours a full fire burns', 'fire.stick': 'Fire: hours one stick adds', 'fire.pot': 'Fire: places in the pot, at most (one a person at the fire)', 'fire.carry': 'Fire: sticks carried at once', 'storm.repair': 'Storm: share of its price to repair a thing', 'storm.fire': 'Storm: highest level a fire burns at (1 is low)', 'doer.fish': 'Doer points: a fish caught, to its catcher', 'doer.wood': 'Doer points: a stick carried to the fire', 'doer.torch': 'Doer points: a trail torch lit', 'doer.snail': 'Doer points: a night snail picked up', 'doer.crab': 'Doer points: a shore crab picked up', 'doer.build': 'Doer points: a piece put into a build', 'trap.gaps': 'Fish trap: game days to its first fish, then its second', 'trap.lasts': 'Fish trap: fish before it wears out', 'trap.mend': 'Fish trap: share of its price to mend it', 'roof.rain': 'Roof: game hours of rain to wear one step', 'roof.storm': 'Roof: game hours of storm to wear one step', 'roof.steps': 'Roof: steps of wear before it falls', 'roof.mend': 'Roof: fronds that mend one step', 'sleep.chairHours': 'Sitting: game hours a day a chair pays a player', 'sleep.worn': 'Sleep: an hour under a roof a little, then totally sparse', 'rain.fire': 'Rain: the highest level a fire burns at while it falls (2 is steady)', 'fire.water': 'Pot: canteens of water a batch of boiled food needs (rice, cassava)', 'fire.near': 'Fire: steps away that still count as at the fire', 'fire.pts': 'Fire: points an hour, by level (out, low, steady, roaring)', 'fire.cook': 'Fire: cooking speed, by level (out, low, steady, roaring)',
    'pack.slots': 'Backpack: slots', 'journal.pages': 'Journal: pages to write on', 'journal.letters': 'Journal: letters a page holds',
    'hut.beds': 'The hut: mats it holds inside', 'hut.room': 'Hut room: floor squares wide, deep',
    'start.items': 'Tribes start with (a new season)',
    'reach.place': 'Reach: tiles from you a build can be placed', 'reach.magnet': 'Reach: tiles from which a thing flies to your hand', 'reach.flint': 'Reach: tiles from a camp\'s beach to its flint rock (least, most)',
    'shoal.stay': 'Shoals: days before they all move on, full again',
    'shoal.n': 'Shoals: how many by a camp at a time', 'shoal.fish': 'Shoals: fish in one', 'shoal.back': 'Shoals: days before an emptied one is back, somewhere else', 'shoal.band': 'Shoals: how far from the camp\'s beach, tiles', 'shoal.reach': 'Shoals: how near the cast must be, tiles', 'shoal.fast': 'Shoals: the wait for a fish on one, times', 'shoal.open': 'Open water: the wait for a fish, times',
    'net.fish': 'Made net: fish a cast on a shoal (least, most)', 'net.open': 'Made net: fish a cast in open water', 'net.rest': 'Made net: seconds at the water between casts in open water', 'net.empty': 'Made net: how often an open-water cast is empty (0 to 1)', 'net.lasts': 'Made net: casts before it is worn out', 'net.mend': 'Made net: share of its price that mends it', 'pole.lasts': 'Made pole: fish before it is worn out', 'pole.mend': 'Made pole: share of its price that mends it', 'net.near': 'Made net: how near the second person must stand, tiles', 'net.work': 'Made net: presses of A a cast takes',
    'pole.wait': 'Made pole: seconds to a bite (least, most)', 'pole.quick': 'Made pole: seconds to a bite when lucky (least, most)', 'pole.luck': 'Made pole: how often lucky (0 to 1)', 'pole.bite': 'Made pole: ticks to press A when it bites',
    'fishing.gap': 'Fishing: seconds between fish (least, most)', 'fishing.throws': 'Fishing: throws a trip', 'fishing.beat': 'Fishing: ticks a throw takes', 'fishing.pace': 'Fishing: how fast a fish swims, dots a tick (slowest, fastest)', 'fishing.reach': 'Fishing: how near the spear must land, in dots (across, down)',
    'clock.day': 'Island clock: hours of light in a cycle', 'clock.night': 'Island clock: hours of dark in a cycle', 'clock.fade': 'Island clock: minutes a fade between them takes',
    'night.shape': 'Night: tiles off a dark thing still shows as a shape', 'night.steps': 'Night: rings in a light\'s edge', 'night.desat': 'Night: how much colour drains outside the light', 'night.self': 'Night: tiles you see round yourself with no light', 'night.hide': 'Night: how dark before small things hide outside light', 'night.col': 'Night: the full-night tint (red, green, blue)', 'night.warm': 'Night: the dusk tint', 'night.glow': 'Night: the colour of firelight', 'night.fire': 'Night: tiles a fire lights, by level (low, steady, roaring)', 'night.torch': 'Night: tiles a torch lights', 'night.flick': 'Night: how much the light flickers, in dots',
    'well.in': 'Well: tiles in from the camp\'s far edge', 'well.sway': 'Well: how wide its path swings', 'well.from': 'Well: tiles from the beach its path starts', 'well.wide': 'Well: how many tiles wide its path is', 'paths.reach': 'Paths: how far a plant in a corner may be moved', 'paths.join': 'Paths: a well path this close to a trail is joined to it', 'dive.breath': 'Dive: seconds of breath, empty belly and full (Tom: "keep them, and then tune them as needed")', 'dive.hang': 'Dive: seconds at the bottom of the deepest pocket on a full belly', 'dive.refill': 'Dive: seconds for the breath to come back on top', 'dive.floor': 'Dive: the floor\'s depth in tiles, where the reef is wide and where the deep comes close', 'dive.pockets': 'Dive: deep pockets (trenches) along a camp\'s stretch of coast', 'dive.pocketW': 'Dive: tiles of flat at the bottom of a pocket', 'dive.ease': 'Dive: how quickly you get up to speed and slow down (the glide)', 'dive.jab': 'Dive: how far the spear reaches, tiles', 'dive.sees': 'Dive: how near in front of a fish it sees you, tiles', 'dive.dart': 'Dive: how far a fish darts off, tiles', 'dive.settle': 'Dive: seconds before it settles back', 'dive.spread': 'Dive: how far a school swims back and forth, tiles', 'dive.spear': 'Dive: fish the spear holds', 'raft.idle': 'Raft: seconds a rider can sit there not fishing before it starts to drift in', 'raft.drift': 'Raft: seconds a tile as it drifts straight in to the shore', 'raft.diveWait': 'Raft: seconds it waits for someone who dived off it, before it drifts in', 'raft.botStep': 'Raft: sixtieths of a second a square as a computer player paddles it', 'raft.botOut': 'Raft: how many squares out a computer player will paddle to reach the dark deep water', 'dive.clumps': 'Dive: coral and seaweed clumps on the floor, a chance each tile (sparse: Tom, 2026-12-12)', 'swim.out': 'Swimming: how far out from your camp\'s shore the buoys run, in tiles (Tom: "two screens away")', 'swim.gap': 'Swimming: a buoy every this many tiles along the rope', 'swim.idle': 'Swimming: seconds floating still before the current takes you', 'swim.drift': 'Swimming: seconds the current takes for each tile it carries you straight in', 'swim.glide': 'Swimming: tiles you glide on after letting go', 'swim.offline': 'Swimming: seconds after a swimmer goes offline before they are set on the beach', 'brush.back': 'Brush: game days before cleared brush grows back', 'grow.camps': 'Resource pass: the camps it is used at (ALL: every camp)', 'grow.mass': 'Woods: tiles between the great masses of wood', 'grow.grove': 'Woods: tiles between groves', 'grow.clump': 'Woods: tiles between small clumps', 'grow.thick': 'Woods: how thick the woods are', 'grow.top': 'Woods: the most of any patch that is trees', 'grow.under': 'Woods: how much undergrowth', 'grow.fold': 'Woods: how much thicker in hollows, thinner on ridges', 'grow.steep': 'Woods: how much thinner on steep ground', 'grow.gap': 'Firewood: fewest tiles between two firewood trees', 'grow.mangrove': 'Firewood: most mangroves a camp counts as firewood', 'grow.trail': 'Firewood: tiles from a trail that count as beside it',
    'boats.ride': 'Boats: ticks a boat ride lasts', 'boats.walkIn': 'Boats: ticks of the walk in from the landing', 'boats.boardGap': 'Boats: ticks between one person stepping in and the next', 'boats.outGap': 'Boats: ticks between one person stepping out and the next', 'boats.shoreFar': 'Boats: tiles from any shore that count as inland', 'boats.min': 'Boats: the smallest a boat is drawn, in screen dots', 'boats.openSail': 'The opening: ticks the boats sail in', 'boats.openIn': 'The opening: tiles out the boats start', 'boats.film1': 'The opening: ticks of the first film shot', 'boats.film2': 'The opening: ticks of the second film shot',
    'hands.lift': 'Hands: ticks to lift a thing overhead', 'hands.swing': 'Hands: frames a blade\'s swing shows', 'hands.strike': 'Hands: frames a hit or kick shows', 'hands.seen': 'Hands: milliseconds another screen shows a move',
    'touch.hold': 'Touch stick: milliseconds before a press is a hold', 'touch.slip': 'Touch stick: dots of slide that make it a hold at once', 'touch.still': 'Touch stick: the dead middle, in dots', 'touch.run': 'Touch stick: dots out that make a run',
    'map.light': 'Paper map: tiles a fire or a lit trail torch shows each way', 'map.heads': 'Regrowth: the tribe size the numbers are written for',
    'away.graceMs': 'Away: milliseconds gone before a player\'s shared tools go home', 'away.idleMin': 'Away: minutes with no button pressed before a player counts as away', 'firemake.meterPerfect': 'Fire-making: what a perfect stroke adds to the tinder (full is 1)', 'firemake.meterGood': 'Fire-making: what a good stroke adds', 'firemake.meterPoor': 'Fire-making: what a poor stroke adds', 'firemake.streak2': 'Fire-making: bonus for a 2nd perfect in a row', 'firemake.streak3': 'Fire-making: bonus for a 3rd perfect in a row (and on)', 'firemake.startPerfect': 'Fire-making: a perfect stroke starts this near the back end', 'firemake.startGood': 'Fire-making: a good stroke starts this near', 'firemake.acrossPerfect': 'Fire-making: seconds across the rod for a perfect stroke', 'firemake.acrossGood': 'Fire-making: seconds across the rod for a good stroke', 'firemake.evenPerfect': 'Fire-making: how uneven a perfect stroke may be', 'firemake.evenGood': 'Fire-making: how uneven a good stroke may be', 'firemake.straightPerfect': 'Fire-making: how far a perfect line may wander (px)', 'firemake.straightGood': 'Fire-making: how far a good line may wander (px)', 'firemake.aimPerfect': 'Fire-making: degrees off the tinder for perfect aim', 'firemake.aimGood': 'Fire-making: degrees off the tinder for good aim', 'firemake.followPerfect': 'Fire-making: a perfect follow-through past the tip (px)', 'firemake.followGood': 'Fire-making: follow-through for a good stroke (px)', 'firemake.band': 'Fire-making: how far off the rod the blade may be (px)', 'firemake.pulse': 'Fire-making: how strong the embers pulse (0 to 1)', 'firemake.keyGap': 'Fire-making: seconds between key presses for a good stroke', 'firemake.feeds': 'Fire-making: right-paced shavings to reach the rope', 'firemake.pace': 'Fire-making: the right pace at each of four heights (seconds)', 'firemake.tol': 'Fire-making: how near the pace counts as right', 'firemake.off': 'Fire-making: what an off-pace shaving gives', 'firemake.cpu': 'Fire-making: a computer player\'s time (seconds)', 'auction.money': 'Auction: the money everyone gets', 'auction.step': 'Auction: what one tap of bid adds', 'rest.half': 'Rest mode: the share of the fire paid in the lesser spot (a mat by day, a seat at night)', 'sleep.hammock': 'Sleep: points an hour in a hammock, any hour', 'sleep.hammockHours': 'Sleep: hours a day a hammock pays',
    'bots.body.woodMins': 'They give fetching wood up after this many minutes', 'bots.body.waterMins': 'They give fetching water up after this many minutes', 'bots.body.stockMins': 'They give stocking the rack up after this many minutes', 'bots.body.exploreMins': 'An exploring walk lasts at most this many minutes', 'bots.body.huntMins': 'A hunt for the flint lasts at most this many minutes',
    'bots.body.jobMins': 'They give a job up after this many minutes', 'bots.body.headStart': 'Seconds they wait when a season begins', 'bots.body.torchCasual': 'Trail torches a casual player makes (Building 1-2, 3)', 'bots.body.torchRegular': 'Trail torches a regular player makes (Building 1-2, 3)', 'bots.body.torchGrinder': 'Trail torches a grinder makes (Building 1-2, 3)', 'bots.body.resume': 'Seconds they wait when the page reloads', 'bots.body.cookMins': 'They give cooking up after this many minutes', 'bots.body.fireSpare': 'They heat water only if the fire has this many minutes left', 'bots.body.cookSpare': 'They cook only if the fire outlasts the pot by this many minutes',
    'bots.body.eatAt': 'They go for food at this belly step or under (0 is empty)', 'bots.body.lazy': 'They wait up to this many hours before going', 'bots.body.woodAt': 'They fetch wood when the fire is at this level or under', 'bots.body.reach': 'Tiles from camp they look for things', 'bots.body.work': 'Ticks spent at a task', 'bots.body.carry': 'Sticks carried a trip', 'bots.body.light': 'Ticks to light a cold fire by rubbing', 'bots.body.press': 'Ticks to open a coconut with a machete (six times this on a rock)', 'bots.body.tile': 'Ticks counted for a tile of walking, when choosing rock or machete', 'bots.body.fishHit': 'Chance a throw catches a fish', 'bots.body.fishTries': 'Throws before they give up', 'bots.body.netAt': 'Twine they gather before they make a net', 'bots.body.poleHit': 'Chance they land a fish that bites their bamboo pole', 'bots.body.fishAt': 'Chance they fish when food is not what they care for most',
    'bots.brain.needBasket': 'How hard a basket the tribe has not woven yet pulls', 'bots.brain.needSnail': 'How hard a night snail lying out round camp pulls', 'bots.brain.needTrap': 'How hard a fish in the trap pulls (empty it)', 'bots.brain.needRoof': 'How hard a thinning roof pulls (mend it)', 'bots.brain.needFood': 'How hard an empty belly pulls (other jobs pull about 1)', 'bots.brain.needCold': 'How hard a cold fire pulls when they hold a flint', 'bots.brain.needTorch': 'How hard making a trail torch pulls', 'bots.brain.needTorchEarly': 'How hard it pulls before the camp has a fire pit and a roofed shelter (Tom, 2026-12-12: a roof and a fire come first)', 'bots.brain.needRelight': 'How hard relighting a dead trail torch pulls', 'bots.brain.needMat': 'How hard making a sleeping mat pulls', 'bots.brain.needPole': 'How hard making a fishing pole pulls', 'bots.brain.needNet': 'How hard making a net pulls', 'bots.brain.needRing': 'How hard laying the fire ring pulls', 'bots.brain.needBuild': 'How hard a started build pulls', 'bots.brain.needNew': 'How hard starting a new build pulls',
    'bots.brain.go': 'A job is worth doing when need times dial reaches this', 'bots.brain.stick': 'Stubborn: how much they lean to the job they did last', 'bots.brain.noise': 'Fickle: how much chance is added', 'bots.brain.haul': 'Bamboo carried to a site a trip, at most', 'bots.brain.near': 'Tiles from home they build within', 'bots.brain.sight': 'Tiles from which they see a flint rock', 'bots.brain.keep': 'Coconuts they keep on them', 'bots.brain.larder': 'A table or crate is stocked up to this many of one food', 'bots.brain.explore': 'Hours until a walk out is wanted again', 'bots.brain.company': 'Hours until company is wanted again', 'bots.brain.rest': 'Hours until a rest is wanted again', 'bots.brain.restFor': 'Ticks a rest lasts (half to one and a half times this)', 'bots.brain.chat': 'Ticks they stand with a tribemate', 'bots.brain.far': 'Tiles a walk out goes (least, most)', 'bots.brain.well': 'Tiles from home a well may be', 'bots.brain.want': 'What they build, in this order'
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
    SPECIAL: () => mapOf(having('special'), () => 1),
    FIRE: () => { const f = TUNE.fire, w = RESOURCES.tree.gives.wood; return { hours: f.hours, stick: f.stick, pot: f.pot, carry: f.carry, perTree: w.each, regrow: w.gaps[w.gaps.length - 1] * 24, gaps: w.gaps, near: f.near, water: f.water, rain: TUNE.rain.fire, storm: TUNE.storm.fire, pts: f.pts, cook: f.cook }; },
    KIND: () => mapOf(Object.keys(FIXTURES).filter(k => FIXTURES[k].hides), k => FIXTURES[k].hides),
    KINDS: () => Object.keys(FIXTURES).filter(k => FIXTURES[k].hides).map(k => [k, FIXTURES[k].host]),
    CAMP: () => Object.keys(FIXTURES).filter(k => FIXTURES[k].camp).map(k => [k, FIXTURES[k].host]),
    BOXK: () => Object.keys(BOXES).map(k => [k, BOXES[k].host]),
    BUILT: () => Object.keys(BUILDS).filter(k => BUILDS[k].host).map(k => [k, BUILDS[k].host]).concat(Object.keys(FIXTURES).filter(k => FIXTURES[k].built).map(k => [k, FIXTURES[k].host])),
    WELLS: () => Object.keys(FIXTURES).filter(k => FIXTURES[k].well).map(k => [k, FIXTURES[k].host]),
    WORLD: () => { const c = RESOURCES.tree.camp; return { reach: c.band[1], trees: c.n, rings: c.rings, clear: SPAWN_CLEAR }; },
    PALM: () => { const c = RESOURCES.palm.gives.coconut, p = RESOURCES.palm.camp; return { each: c.each, gaps: c.gaps, n: p.n, perHead: p.perHead }; },
    FROND: () => { const f = RESOURCES.palm.gives.frond; return { each: f.each, regrow: f.gaps[f.gaps.length - 1] * 24, gaps: f.gaps }; },   // (regrow: hours for one to come back to a nearly full plant; gaps: the whole curve, in days)
    STONE: () => { const s = RESOURCES.shore.gives.stone; return { each: s.each, gaps: s.gaps }; },   // a beach stone coming back; an inland one never does
    TWINE: () => { const f = RESOURCES.vau.gives.twine; return { each: f.each, gaps: f.gaps }; },
    LEAF: () => { const f = RESOURCES.pine.gives.leaf; return { each: f.each, regrow: f.gaps[f.gaps.length - 1] * 24, gaps: f.gaps }; },
    BAMBOO: () => { const f = RESOURCES.bamboo.gives.bamboo; return { each: f.each, regrow: f.gaps[f.gaps.length - 1] * 24, gaps: f.gaps }; },
    GRUB: () => ({ live: RESOURCES.rock.camp.n, grubs: RESOURCES.rock.gives.grub.aDay, perHead: RESOURCES.rock.gives.grub.perHead, rocksAHead: RESOURCES.rock.camp.perHead }),
    SPAWN: () => { const c = k => RESOURCES[k].camp; return { max: SPAWN_MAX, palms: { n: c('palm').n, band: c('palm').band }, rocks: { n: c('rock').n, band: c('rock').band }, bamboo: { n: c('bamboo').n, band: c('bamboo').band, apart: c('bamboo').apart }, pines: { n: c('pine').n, band: c('pine').band }, vau: { n: c('vau').n, band: c('vau').band }, shore: { n: c('shore').n, band: c('shore').band }, scree: { n: c('scree').n, band: c('scree').band } }; }
  };
  /* ONE REGROWTH RULE FOR EVERY PLANT (Tom, 2026-12-08: "This system should be universal across all plants"; "More time between the first
     and second than the second and third to grow back"). A plant holds `each` of a thing. `taken` of them are gone, the oldest gap running
     since `since` (0 when the plant is full). gaps[n] is the wait, in days, for the plant to go from n on it to n + 1: gaps[0] is from bare.
     Returns the plant as it stands at `now`: [how many are still gone, since when the next one has been growing]. Pure: the game and the
     host page both call it, so they can never disagree. dayMs: the length of a day in milliseconds. */
  function grow(taken, since, each, gaps, now, dayMs) {
    let t = Math.max(0, Math.min(each, taken || 0)), s = since || 0; if (!t || !s) return [t, t ? s : 0];
    for (;;) { const on = each - t, wait = (gaps[Math.min(on, gaps.length - 1)] || 0) * dayMs; if (wait <= 0 || now - s < wait) break; t--; s += wait; if (!t) { s = 0; break; } }
    return [t, s];
  }
  /* taking one: the count goes up; a full plant starts its clock now, a plant already growing keeps the clock it has */
  function take(taken, since, now) { return [(taken || 0) + 1, since || now]; }
  /* RAIN (Tom, 2026-12-09: "the host should be in full control of the weather, including the rain"). The crew keeps when it fell:
     weather = { rain: [[from, to], ...] }, the last one open (to: 0) while it falls. Scores are counted back over time (a fire's, a
     sleeper's), so they ask here when it was wet. at: is it raining at t; parts: the time from t0 to t1 cut where rain starts or stops,
     [[a, b, wet], ...]; set: turn it on or off now. */
  const rain = {};
  /* THE STORM, A STATE (Tom, 2026-12-10, 06:43: "it needs to have a start and an end"; 06:49: "a clear ladder"). A second list beside the
     rain's, storm: [[from, to], ...]. level: 0 clear, 1 rain, 2 storm (a storm is rain and more). at: is it wet (rain or storm). parts now
     also says each stretch's level: [a, b, wet, level]. set(W, on, now, 'storm') turns the storm on or off. */
  const inSpan = (L, t) => !!L && L.some(s => t >= s[0] && (!s[1] || t < s[1]));
  Object.assign(rain, {
    level(W, t) { return !W ? 0 : inSpan(W.storm, t) ? 2 : inSpan(W.rain, t) ? 1 : 0; },
    at(W, t) { return rain.level(W, t) > 0; },
    parts(W, t0, t1) { if (!(t1 > t0)) return []; const cuts = [t0, t1]; ((W && W.rain) || []).concat((W && W.storm) || []).forEach(s => [s[0], s[1]].forEach(u => { if (u > t0 && u < t1) cuts.push(u); }));
      cuts.sort((a, b) => a - b); const out = []; for (let i = 1; i < cuts.length; i++) { if (cuts[i] <= cuts[i - 1]) continue; const l = rain.level(W, (cuts[i - 1] + cuts[i]) / 2); out.push([cuts[i - 1], cuts[i], l > 0, l]); } return out; },
    set(W, on, now, key) { key = key || 'rain'; W = W || {}; W[key] = W[key] || []; const L = W[key], last = L[L.length - 1], open = !!last && !last[1]; if (on && !open) L.push([now, 0]); if (!on && open) last[1] = now; return W; },
    /* THE FROND ROOF WEARS (Tom, 2026-12-10, 06:57 to 07:09): steps of wear from 0 (full of fronds) to TUNE.roof.steps (it falls); a step
       every TUNE.roof.rain game hours of rain, every TUNE.roof.storm of storm. w: { v: steps at t, t }. K: real hours in a game hour. */
    wear(W, w, now, K) { const R = TUNE.roof, H = 3600000 * (K || 1); w = w || { v: 0, t: now };
      if (w.tarp) now = Math.max(w.t, Math.min(now, w.tarp));   // A TARP ON THE ROOF: no more wear from the moment it went on (2026-12-09, 2026-12-13)
      return rain.parts(W, w.t, now).reduce((v, q) => v + (q[3] === 2 ? (q[1] - q[0]) / H / R.storm : q[3] === 1 ? (q[1] - q[0]) / H / R.rain : 0), w.v || 0); },
    look(v) { return Math.min(TUNE.roof.steps, Math.floor(v + 1e-9)); }    // 0 full, 1 a little sparse, 2 totally sparse, 3 fallen
  });
  /* DISGUISES (Tom, 2026-12-14, 04:04 to 04:14: "disguise an item"): the looks a thing can wear till it is revealed. The look is drawn
     (story_art.js, veil_<key>); A reveals it (data.js). The auction's lots wear the cover. */
  const VEILS = [['cover', 'The auction cover'], ['parcel', 'A parcel'], ['bush', 'A bush'], ['mound', 'A sand pile']];
  const CAT = { THINGS, CATEGORIES, PRESETS, POWERS, BOXES, BUILDS, CRAFTS, FIXTURES, RESOURCES, SPAWN_MAX, SPAWN_CLEAR, TUNE, BOTS, LABELS, VIEWS, VEILS, grow, take, rain };
  root.SURVIVOR_CATALOG = CAT; if (root.G) root.G.SURVIVOR_CATALOG = CAT;
  if (typeof module !== 'undefined' && module.exports) module.exports = CAT;
})(typeof window !== 'undefined' ? window : globalThis);
