# SURVIVE: the rules that stand

One short line a rule. Only what stands today; replaced rules are left out. `DESIGN.md` is the history, in
Tom's words, and wins if the two disagree: fix this page. **Look here before asking Tom anything.**

- `TODO` = decided, not built. `(C)` = the number or detail is Claude's, to be tuned.
- Made 2026-12-07 from `DESIGN.md`, newest first, in two passes: 2 to 7 December entry by entry, older sections by their headlines. If a rule is missing here, check the log, then add it. The set's research
  (`SET_RESEARCH.md`) is facts about the show, not rules, and is not here.

## The catalogue
- Every thing and every number of the economy is defined once, in `catalog.js`. Never in `data.js`, `crew.js` or `world.js`.
- A new item: one entry in `catalog.js` (THINGS) and its picture in `story_art.js`. Nothing else.
- To tune: change the number in `catalog.js`. Look at it on `survivor_balance.html`.
- After any change there: `node tools/check_survivor_catalog.js` must pass.
- Every dial (TUNE, and the computer players' body and brain) has one line of plain words in LABELS. The check fails without it.
- A thing's name is the catalogue's. The pictures in `story_art.js` carry no name for a thing or a container.

## Where data lives
Each kind of data has one home. Code files (`data.js`, `crew.js`, `world.js`, `cast.js`, `moves.js`) hold no game numbers of their own.

| What | Home | Check |
|---|---|---|
| Things, containers, builds, crafts, fixtures the host places | `catalog.js`: THINGS, BOXES, BUILDS, CRAFTS, FIXTURES | `node tools/check_survivor_catalog.js` |
| What the island gives (palm, pine, bamboo, rock, firewood tree) | `catalog.js`: RESOURCES, SPAWN_MAX, SPAWN_CLEAR | same |
| Dials: hunger, thirst, fire, pack, sleep, reach, night, fishing, island clock, well, boats, away | `catalog.js`: TUNE, with LABELS | same |
| Computer players: body, brain, what they eat and carry, dials, styles, values, hours | `catalog.js`: BOTS | same |
| Events on the host's tab, standings, the usual places, prize boxes, trips | `events.js`: EVENTS, STANDINGS, PLACES, PRIZE_BOXES, TRIPS | `node tools/check_survivor_events.js` |
| The season's set-up: rules, tribes, camps, slots | `season.js` | `tests/` |
| The schedule: kinds of event, defaults | `schedule.js` | `node tools/check_survivor_schedule.js` |
| Challenge games | `games.js` | same |
| The set: islands, bounds, marks | `set_chart.js` (made by `tools/survivor_set_chart.js`) | |
| The set: where the boats land | `set_landings.js` | `tests/landings_test.py` |
| The kinds of idol and advantage the host can hand out | `catalog.js`: PRESETS | `node tools/check_survivor_catalog.js` |

Inside `catalog.js` the order is: things, then what holds and is built from them, then what the island gives, then the dials (grouped: the body, the camp, carrying and reaching, getting food, the world, travel, away), then the computer players, then the words for every dial. A new entry goes in its group, never at the end.

Not data, on purpose: where things sit on a screen, colours, how a picture is drawn, and how long a press is held. They stay beside the code that draws them.
See it all on `survivor_balance.html`.

## Self, alliance, camp (Tom, 2026-12-08)
- A player keeps two things alive: their own character (belly, thirst, sleep) and the camp the tribe shares (fire, wood, shelter).
- While a tribe is together, helping the camp is helping yourself.
- After the merge, a mechanic should offer three choices: help yourself, help the camp, or help a chosen few. Helping a chosen few is always seen by everyone. The bench is the model.

## The game day
- Everything on the clock counts game days. A season says how many real hours a game day lasts; 24 unless set.
- A new rate is written in game hours or game days and goes through the game day (`data.js`, GAMEDAY and K). Points are paid by the game hour.
- What a player does at the screen (cooking, walking) and the sky's day and night do not stretch.

## Scoring controls (against farming)
- One fire pays a tribe: the one at the highest level, moment by moment. More fires earn nothing more.
- One of each kind of build counts. Sleep pays for at most 10 hours a day.
- A new way to earn points is checked against this list before it goes in: can it be repeated for free?

## Events are data
- An event on the host's Events tab is one entry in `events.js` (EVENTS): its name, icon, who it leaves behind, its stages, and each stage's controls. Never written out by hand in `crew.js`.
- A stage is built from the standard controls (who, where, how, left behind, a pick, a line, a button). Only a stage that is truly its own gets a hand-built panel (`crew.js`, EVPANEL): today the challenge's set-up and result, the vote, reading the votes, tree mail.
- A new control kind is added only when a second event needs it.
- After any change there: `node tools/check_survivor_events.js` must pass, and `tests/events_data_test.py`.

## How we work
- Nothing is decided until Tom says so. Guesses are called guesses.
- The numbers are worked out together (Tom, 2026-12-08): Tom sets the direction; Claude works the numbers, says what the data shows and recommends. On "build", Claude's numbers go in as the starting point, marked (C) and kept where they can be turned. Claude does not wait for Tom to pick each number.
- Check the log before asking. Flag conflicts with earlier decisions and with the show.
- On a call: log each answer, build nothing until the call's decisions are done, then build in one go.
- Match the show wherever possible. The host runs everything, like a dungeon master.
- Few words on screen: buttons are the buttons. Panels say what is, never what to do.
- Grey only ever means cannot be pressed. Controls stay still; only lists scroll. No double presses.
- Cost, points and carriers are three dials, tuned per thing for flavour. Say when a number breaks a pattern.
- Keep numbers low. Every way of earning pays at about the same rate. A balance sweep is owed.
- Never re-arrange the console buttons or the home-screen layout without a decision.
- Quick deploys: Survivor-only work merges once its checks pass. Ask first for `src/` or anything shared.
- The game must not solve the island for the player. Finding takes effort and time, never just walking into it.
- All transitions smooth, never a snap.
- The fast simulator (Tom, 2026-12-09): `node tools/survivor_sim.js`. It reads every number from `catalog.js` and copies none; how a tribe plays is an assumption written in its PLAYS table, marked (C). After a change to the economy's numbers, run it and look at the page. The slow test season (`tests/season`) stays the reality check.
- The game working and balanced comes before its pictures (Tom, 2026-12-10). A new thing gets a plain stand-in picture and no more time than that; the art pass comes later.
- The BUILD list shows a thing's price as pictures with a count (x18), every cost looking the same (Tom, 2026-12-10). Things are on the list from the start: what paces them is their price, never the day.
- The belly bar: one bar a half-point band; four always stand as frames, the top one's fill sinks as the belly drains; two green ones appear only when reached (Tom, 2026-12-10).
- Three drawers (Tom, 2026-12-09). Numbers: `catalog.js`. Rules: `data.js`, `crew.js`, `cast.js`, `world.js`, `moves.js`. Pictures and animation: `story_art.js` (the game) and `crew_paint.js` (the host's page), swappable without touching a rule. A rules file never draws: `node tools/check_survivor_drawers.js` must pass. Plan and status: `DRAWERS.md`.
- Testing (Tom, 2026-12-09): while working, run the tests for the part touched (`TAG=... bash runfast.sh`). The full run once at the end of a batch, and before each restructure part is merged. Repair what it finds then.

## The world
- The game is SURVIVE. Slogan: GATHER . BUILD . ENDURE.
- One shared world: the show's real islands in Fiji, at the game's own scale (`set_scale.json`). No isometric view.
- The set research is a best guess; blanks are filled with creative liberty. Plants need not be native.
- Camps: NE Tavua, SE Tavua, Monuriki, then South Tavua, Monu. No two tribes on one camp.
- Camps start equal. Anything a camp's ground gives, now or later, gets the same count and band at every camp. Don't ask; do it.
- One spawning rule, the same for every camp, counted from its beach. 60 tiles is the most for anything.
- Palms: 24, within 25. Screw pines: 12, 5 to 35. Live rocks: 24, 10 to 40. Bamboo: 5 stands, 20 to 50, at random. Flint rock: 90 to 110 (2026-12-10; was 50 to 60). Bands are (C).
- Other palms and screw pines on a camp's ground are casuarinas (they give nothing); other bamboo is trees. Land outside camps is left alone. 40+ firewood trees within 36.
- The whole North-East Pier is the North-East camp's.
- Bounds hold players in (BUILT 2026-12-14). At the edge you just stop, no words. Every outlined area: camps, Ponderosa, the challenge pads and field, Tribal, the oval. Your area is where the host last put you: a boat landing sets it (the area the move names, else the outline you land in); walking in never changes it; home is your camp. No outline, no edge: outside your area you walk freely. Swimmers and rafts are held by the buoys. Computer players are held the same. On the water a camp's edge is its rope: its swim area is camp ground (2026-12-14). A pier's landing covers the whole pier, worked out from the pier's tiles, never drawn by hand. The host is held too (2026-12-14): his area is where he is dropped or walked in. The bounds check (`tests/batch8_test.py`) runs with every build.
- Other tribes can never reach your camp. After the season: bounds off, free explore a day or two.
- Boats are set pieces. Players cannot take one.
- TODO: resources laid out like a shuffled board each season, fair between camps, true to the island. NOT BUILT: the same layout every season, only the flint moves (checked 2026-12-15); left until there are returning players.

## Player basics
- Starts with: backpack, empty canteen, map. No mat. Same plain figure, tribe-colour shirt and headband.
- Hands (Zelda): A picks up what lies in front, or uses what is held; at a thing being built a tap of A puts in the one piece in your hand and HOLD A puts in everything that applies from hand and backpack (2026-12-13; A waits for the let-go only there); at a pier's edge facing open water (no boat there, backpack off) it jumps you in. A2 tap puts down (in the pale shallows it lies on the bottom; over the blue it sinks); A2 held puts what is held in the backpack (a spear's fish first; Zorro's sword to his hip). B2 tap = crouch.
- Idols, notes and advantages go straight to the backpack.
- No slower walking while carrying. B tap kicks, B held runs.
- A held thing sits steady at the side. A blade is always in the right hand.
- The player's screen stays as clear as possible. The button prompt sits off the screen.
- Reset this game (in EDIT) clears what you carry, what you left lying, your mat and backpack.

## Backpack
- 9 squares, one thing each. The hand is a 10th spot.
- Map and canteen have their own pockets. They are owned: nobody else can take them. Barred from tables and containers.
- Picking up with full hands: the held thing slips into the pack, else a straight swap onto the spot. No words.
- A find needs a free square, then a free hand, else nothing happens. What does not fit stays in the pot.
- A host's gift to a full pack makes an extra square until it is removed.
- Tools take squares. They are meant to live on the table.
- Buttons: schedule, BUILD, SET PACK DOWN, EDIT (paintbrush). The game menu is dev only.
- A backpack set down is look only. Anyone can see inside; only the owner picks it up. The host can put it back on them.
- You sleep with your backpack on. Reasons to take it off: the raft, swimming.
- TODO: character and torch editors inside EDIT.

## Owned and stolen
- Owned (only the owner holds them): canteen, map, buff, tribal torch, journal, idol, advantage, necklace.
- Idols and advantages can be given away by their owner, not once votes are being read.
- Items reach a player only through their backpack. The host can put any item in, whole.
- Can be stolen: mats and pillows lying out. Nothing else.
- A second mat is carried in the hands, never in the backpack (BUILT 2026-12-11): the backpack has one place for a mat.

## Tribe tools
- Machete, pot, flint, fishing spear, shelter plans (2026-12-13; these go back into the crate, the rest to the landing). No tool rack.
- They never leave with a player. Voted out, removed, or game closed for 30 seconds: the tool goes to the tribe's landing.
- The host can place a tool on the ground anywhere.

## Leaving the game
- One rule for every exit: everything they hold leaves with them, except tribe tools.
- Voted out: Bring your torch, Snuff, It's time for you to go, walk to the boardwalk, host presses Boot. Then only the logo, for good.
- A player who keeps missing things: no rule, no tally, no strikes (2026-12-14, 14:44). The host knows, and removes or puts them On leave.
- No quit button. The host removes. A removed player's torch leaves with no snuff.
- On leave (the host's, for real life): no head count, no food average, no vote against them. Sit out is one challenge.
- Juror mode (BUILT 2026-12-14): at Ponderosa no belly, no thirst, no bars; held inside Ponderosa's edge.
- Before the jury or gone, a last confessional (BUILT 2026-12-15: LAST WORDS, the booth's one-take clip). Jurors go to Ponderosa, talk only to jurors and the host, and get the jury screen.

## Food and the belly
- Belly runs day and night. Shown as signal bars. Target: about two meals a day, four or five to stay high.
- Not eating never punishes; an empty belly only earns nothing. The fuller, the more it pays; it drains fastest when full.
- A full belly empties in 8 game hours (12 until 2026-12-10; Tom, 08:44: "yes"). So the player who keeps it full earns clearly more than one who checks in now and then.
- Chicken and eggs are reward only. Eating is private; the host sees everything.
- Worth raw / cooked, and minutes in the pot: fish, snail, grub 1 / 2, 3. Egg 1.5 / 2.5, 2. Cassava 0 / 1.5, 6. Rice 0 / 1.5, 5. Chicken 0 / 3, 5. Coconut 1.
- Coconut: six bashes on a rock, or the machete at once.
- Palm: 2 coconuts, 1 more after an hour, then none for the season. Coconuts first, then fronds.
- Rocks: half domes. A turned rock stays turned till the new day. 24 live a camp, half a grub a player a day (was one: the shore crabs took the other half, 2026-12-11). You cannot tell before turning.
- Cooked food never spoils.
- (The drying rack was dropped, 2026-12-11.)
- New foods (BUILT batch 19, 2026-12-15): a snail hidden in a log lifts only with a second player beside it, one each; clams, found under the water. The host places them; where they turn up by themselves and what they give: the economy and belly tuning.

## Fire, pot, flint
- DECIDED, NOT BUILT (2026-12-10): the fire pays only players who are logged on. Anyone can feed it.
- One fire a camp. Three levels by wood. The camp's tribe earns 1 / 2 / 3 points an hour. A stick is an hour; a fire holds 8.
- Only flint lights a fire. No rubbing sticks. Flint never lights a torch.
- Flint (won or given): lights every time. Flint rock: one fire, spent, another turns up in that camp 90 to 110 tiles from the beach. A new place each Begin. Clear board removes it and lays none. One in the hands lights it too.
- Only the host takes a tribe's flint (Items, In play, Take), as a story beat; it stays in his backpack until he gives it back, and nothing sends it home (2026-12-12).
- A finished hut: press A at it to go in (pushing does nothing); it is solid from outside (2026-12-12).
- Computer players live by every rule a player does, with no special treatment (2026-12-12): their mats are in the shared list and can be taken like anyone's.
- Computer players make torches only a little till their camp has a fire pit and a roofed shelter (BOTS.brain.needTorchEarly).
- What a storm breaks is a switch on each build (catalog.js, storm): chair, bench, walls, roof, fish trap, raft. The table stands. Fires and torches go out.
- What happens when someone on a thing goes offline is a setting on each (offline): keep (chair, bench, mat: they stay, seen there) or free (the raft).
- The special space: idols, advantages, notes (THINGS special) sit in the open space after the nine squares and take none of them. No limit; the backpack scrolls.
- Giving: next to another player, from the backpack (a thing in it or in the hand): GIVE. Not the journal, canteen, map, a torch or a wrapped buff; an idol or advantage not once the votes are being read.
- A hiding place can need its key (lock.key). Without the key it gives up nothing; with it, one press, and the key is used up. A key opens its own place only, sits in the special space, and can be given.
- Swimming: only in your own camp's swim area, inside the buoys (20 tiles out). Backpack on: wade in the palest water only. Backpack off: swim the blue. Half walking speed, a little glide, the current drifts you straight in when still. Carry, don't use; let go and it sinks. A storm shuts the sea.
- The dive: B2 over the deep water. Breath 15 to 45 s by the belly; a quick refill on top. The spear jabs ahead, two fish at most; a fish sees you from the front and darts off. A school is its shoal. Come up where you swam to, as far out as you went down. Others see bubbles.
- The raft: backpack off, A at it to get on; it goes where you go in your swim area, slowly, paddling itself. A pole fishes from it, a net does not. A at the sand steps off. Idle, or empty, it drifts straight in. Gone offline on it: you are set on the sand and it is free.
- One island rock a camp. It can be kept in reserve. A rock the host gives: one fire, no new one.
- Pot: one place per person at the fire (within 3 steps), three at most. A lone cook stockpiles, only slower. This stops one player farming.
- Batches: load, start, nothing added while it cooks. One clock, set by the slowest thing. Stopping restarts it.
- Hotter fire cooks faster: x1, x1.5, x2. Anyone at the fire can take cooked food out.
- What is boiled (rice, cassava) needs water in the pot first: 2 canteens a batch (C), poured in one at a time by anyone at the fire (POUR WATER IN). Fish and grubs cook without. Taking the pot off tips the water out. Rice still needs a container to carry it. (Tom, 2026-12-09; built 2026-12-10; replaces one canteen a portion.)
- Players build the pit from 8 loose stones (BUILT: BUILDS.pit, catalog.js).

## Water
- One well a camp, inside its bounds, at the back, central, on a one-tile path.
- A fills the canteen. One fill is one drink.
- The bucket (BUILT 2026-12-13): won, tribe gear, goes home by itself and stays full. It holds 2 canteen loads, one pot batch. At the well, A fills it. At a set-down bucket, A with an empty canteen fills the canteen from it; with a full canteen, pours it in. Nobody drinks from it. At the fire, POUR THE BUCKET IN fills the pot.
- Thirst: full lasts 6 hours. Pays 0.3 / 0.2 / 0.1 an hour by level. Empty never punishes. (C)

## Palms, fronds, bamboo, firewood
- The counts, bands and waits are in `catalog.js`, RESOURCES. These are the numbers of 2026-12-08, all (C). Waits are game days.
- Every camp has the same within 60 tiles of its beach, inside its bounds (2026-12-12; was wild land included): 48 palms, 20 screw pines, 20 bamboo stands, 96 firewood trees. Past the bounds a palm or pine is a casuarina and no tree drops wood.
- Every counted thing can be walked to from the camp's beach, inside the bounds; no patch of open ground is walled in (2026-12-12).
- Woods: groves and glades, by the cover and the real heights (thicker in hollows, thinner on ridges); open country stays open. Dials `TUNE.grow` (2026-12-12).
- One regrowth rule for every plant. Slowest from bare. Leave some on and it comes back sooner.
- Fronds: 3 a palm, cut with a blade. Waits from bare: 6, 4, 2 days.
- A palm does not die. Stripped, it stands bare and gives nothing until a frond is back. Cutting the last asks first.
- Coconuts: 1 a palm. Back 8 days after it is shaken down (C; 20 until the test season of 2026-12-08). A bare palm gives none.
- Screw pine leaves: 3 a pine, cut with a blade. Waits 6, 4, 2 days. (C)
- Leaves make the mat and the woven pillow. Fronds make baskets, the trail torch and the shelter roof.
- The screw pine's drawing stays as it is (Tom, 2026-12-08).
- Bamboo: 3 canes a stand. Waits 3, 2, 1 days. The tribe shares them. Drawn two tiles tall, with clear joints.
- Firewood: 2 sticks a tree. Waits 4, 2 days. Everyone shares a tree's sticks. Sticks show at its foot.
- Twine: from the beach hibiscus (vau). 12 trees a camp, 2 lengths a tree, stripped with a blade. Waits 4, 2 days. (C)
- Only a camp's 96 firewood trees drop sticks: 24 within 20 tiles, 36 out to 40, 36 out to 60. Its other trees give none. Trees far from every camp give as before.
- The 96 are fixed (the same every season), picked after the woods are laid: at least `grow.gap` tiles apart, beside a trail or open ground first, at most `grow.mangrove` mangroves, each side of camp in turn, only where someone can stand (2026-12-12).
- Brush (leucaena, vao saplings, little bushes): one swing of a blade clears a tile; it gives nothing; it grows back after `TUNE.brush.back` game days (2). Shared. Without a blade it stays, and there is always a way round (2026-12-12). A bush with something hidden in it gives that up first.
- Inland stones lie by a rock or on rock ground; bamboo at a wood's edge, off the beach; hibiscus at the beach or a wood's edge (2026-12-12).

## Building
- Backpack, BUILD. Marker: D-pad moves it, green ok, red no, reach 3 tiles. A sets, B lets go.
- Filling (2026-12-13): tap A adds the one piece in your hand, never from the backpack. HOLD A dumps all that applies, and does nothing else anywhere. A platform or fire pit with something going up on it is used as ever on a tap; its outline and bars show only while A is held or for a moment after.
- A site shows a bar per resource. Anyone adds. Full means built.
- A tribe builds its own fire pit: 8 stones (C).
- Stones are their own thing to find, never under the grub rocks (Tom, 2026-12-09). A stone patch never blocks the way (2026-12-11). A camp has 8 patches on the beach and 16 inland (C). A picks one up.
- A beach stone comes back in 6 days (C). An inland stone is there once.
- The fire's things (stones, sticks) and the eating things (grubs, coconuts) are kept apart.
- Food is per player (Tom, 2026-12-09). A camp's size is its tribe's at Begin, for good.
- Coconut: back in 8 days for 6 players; faster for more, slower for fewer (48 days divided by the tribe's size). (C)
- Grubs: one a head a day, on 4 live rocks a head. (C)
- Per camp, whatever the tribe's size: firewood, bamboo, stones, twine. Fish is not scaled.
- The host can still place a fire pit.
- Costs today (C, 2026-12-08): trail torch 1 bamboo + 1 frond. Rack 4. Chair 8. Torch stand 20. Table 40 (the price ladder, 2026-12-10; were 18 and 36). Not built yet, prices in `tools/survivor_season.js`: bench, drying rack, shelter, raft.
- Points: trail torch 1, rack 1, chair 1. Bench 2, torch stand 2, table 2. Raft 3, shelter 3.
- One of each kind counts, standing in your own camp. Flat, not a rate. They are the camp's floor.
- Nothing built is ever taken apart. Materials never come back. Only a storm breaks things.
- Buildable today: trail torch, firewood rack, torch stand, table, chair. Woven, the same way: sleeping mat, baskets.
- Rack: holds 16 sticks, firewood only. Table: 12 loose things. Torch stand: 6 tribal torches, your own only.
- TODO carrying built things: 1 person = trail torch, rack, chair, raft. 2 = bench, torch stand, table. Whole tribe = shelter. First to grab steers.
- Shelter (BUILT 2026-12-13): not on BUILD. One set of SHELTER PLANS a tribe, in its crate on day one (tree mail says so). Plans in hand, A marks the spot. Every real tribemate presses A on it to agree (a tick shows over each who has; computer players do not count; the host's A settles it at once). A2 picks the spot back up: plans in hand, agreements gone. Agreed, the plans are used up and it fills like any site. Walls and roof are still on BUILD, one step at a time. Plans left with a player who logs off go back into the crate. A second shelter: the host gives another set of plans.
- Bench: seats two, built by two. Two seated earn 1 an hour each (2026-12-11), 2 hours a day at most (BUILT: crew_score.js, TUNE.sleep.pair and pairHours; checked 2026-12-14).
- Hammock: reward only.

## Containers
- Containers open as squares with pictures, your hands at the side (2026-12-13): A on a square takes one out, A on your hands puts it in. A tap of A at a container with something in your hand puts it in first. Standing at one, A2 grabs it (a chair too).
- Giving (2026-12-13): something in your hand, facing a player, A holds it out; they take it with A facing you. Walking away ends it. A computer player takes it at once.
- Button words are only on the console line (under the screen, above the backpack), never on the game picture (2026-12-13).
- Crate: gear, 4 slots, one thing each. Sack: one food, 18. Basket: a little mixed food. Table: 12 loose things.
- No container inside a container. None on a table. Players never build crates or sacks.
- Anyone can carry a container. Contents stay inside. The host can put one thing past full.
- Baskets (BUILT, woven: CRAFTS basket_s and basket_l in catalog.js, its costs there; the old 2 and 3 fronds is out of date).

## Torches
- Tribal torch: one a player in the whole world. Hands only. Lit at Tribal's fire the first time, then lit until the host snuffs it, everywhere, even in the sea (the host's decision, 2026-12-14). A torch stand keeps it lit. Goes home with its player.
- A snuffed torch stays at Tribal as a record. The host can bring a forgotten torch.
- Trail torch: one bamboo (2026-12-10). Starts unlit. Lit at a camp fire or from another lit trail torch; each lighting burns one coconut husk from the lighter's pack. Burns 3 nights on one husk (Tom, 2026-12-11), then goes out at dawn. Cannot be destroyed. Hands only. Anyone can pick it up.
- Husks: every coconut opened (on a rock, with the machete, or bashed) gives one husk into the pack. Computer players with no husk and a dark torch at camp knock down a coconut and open it for one.
- Drawing: slim, one shape, handle never changes length, flame on top. Trail torch is the same shape in green.
- No torch on the map. Lose it and you ask the host.
- TODO: the player designs their own torch.

## Map
- The map is an item. It opens a fixed full-screen view centred on you. No sliding.
- Only ground within 8 tiles of a burning camp fire or a lit trail torch is drawn. You are a steady red dot.
- About 15 torches light a camp's working area (36 tiles round the beach). Only the working area is ever lit; beyond it torches mark spots. The well trail needs none.
- A torch in someone else's hand does not light your map. The mini map is off.

## Score
- What points are (Tom, 2026-12-11, 13:22 to 13:27): a measure of a camp member's involvement, first. Eating, fishing, building and resting are all involvement. They give a player something to do at camp while the real game (mingling, plotting) happens. The host can also turn them into an advantage whenever he likes: at a challenge, for a player after the merge, or at Tribal. Points are never spent; resources are (a husk for a torch).
- Sources: food, water, fire, camp (built things), sleep.
- The rate matters, not the total. Three tiers in every mechanic: easy pays least, hard pays most.
- A tribe is its colour (2026-12-12): its fire, its camp points and its splits are kept under its colour; the name is a label and can change any time. Colours never change once a season begins; a swap that adds a tribe brings a new colour.
- Players see no numbers between reveals. Nothing resets: the scoreboard's splits start at zero at each event, and the season total runs on underneath (2026-12-12; was "the score resets after each reveal").
- The score is the host's only (2026-12-15, 07:23), unless he posts a split (07:25, BUILT batch 19: 📮 Post on a kept split): a page in every player's journal SCORE tab, the tribes ranked with that split's own total, never what each thing gave. (Was: score duration a setting; the reveal; the journal.)
- The journal stays in the backpack (2026-12-14, 15:30): read it only with your pack (on you or at it); never dropped, given or taken. Mail lands in it anywhere; a note picked up away from your pack stays in your hand till you are back with it (C).
- The journal (BUILT 2026-12-14): the backpack's upper right button (out of the nine squares); a note goes straight into the journal's own Notes section, never a backpack square; tabs down the book's left side, one a section, tap to jump: Notes, Mail, Schedule, Key (confirmed 14:52), and Scores (15:19: each reveal a page there, oldest first).
- The players' key (decided 2026-12-11, NOT BUILT): the last two pages of the journal. A score sheet (what each thing pays, in points an hour at that season's scale, the belly's steps spelled out) and what each thing is made of. Never anyone's score.
- A tribe may take a worse road (Tom, 2026-12-11): spend on the middle things and miss the net or the raft, "that's just what happens." A tribe that wants one saves for it. The prices are there to be read.
- The lean is toward the grinder, on purpose (Tom, 2026-12-11): a casual player's 70 after the merge is fine; each step up is a bit more effort, and the caps hold the top.
- The chores are meant to run short late in a season: sleeping, sitting, eating and fishing never run out, and the anti-farming rules are the limit (Tom, 2026-12-11).
- Camp points come only from what players build, never from a host gift: a thing the host places or a tribe starts with scores nothing (Tom, 2026-12-10).
- Camp points decide nothing by rule (Tom, 2026-12-09). Immunity challenges are where a tribe wins. What points are worth is the host's call each time. No catch-up rule.
- TODO a scoreboard for host and crew only: season totals, since the last challenge, and where from. Players keep their own count in the journal.
- The scoreboard (BUILT 2026-12-11): its own tab on the host page, Score, to the right of Tribes (six tabs), the same three columns: tribes with totals; that tribe's players ranked; a breakdown (a tribe's totals by category, a category's players ranked, or one player's own). Splits like a stopwatch: one is taken when the host starts a Challenge, or when he presses Split on the scoreboard, and by nothing else for now; it freezes that moment for the whole game and the next count starts at once. Every split is kept and shows the players in order of points since the split before, with a switch to the season total, which never resets. Belly, thirst and a burning fire go on scoring while players are away. A kept split can be deleted (a cross, then OK?); the stretches either side join.
- Camp work as a challenge the host sets on the fly (most fish, most firewood): by the bridge (2026-12-15): splits at go and stop, the work counts by job; he announces.

## Sleep and sitting
- Log off on your mat at night, in a chair by day. Something is always earning.
- A pillow (BUILT 2026-12-11): it works only laid on a mat. Set down on a laid mat it lies there, its own thing; A takes the pillow first, into the hands, then the mat. Whoever sleeps on that mat earns a little more an hour: woven 0.05 (small on purpose: a fun thing to make), real 0.25 (Tom), on top of what is under the mat. In a backpack it does nothing. Woven pillow: 2 pine leaves on BUILD. The real one is a reward. (The ladder of 3 December, 0.25 / 0.375 / 0.5 and 0.75 in a shelter, is replaced by the dials in `TUNE.sleep`.)
- Chair by day 0.25. Sitting is only on a chair, bench or hammock, once one is built. Chair BUILT: 6 bamboo on BUILD, A to sit, a step off to stand, one to a chair.
- Mat: woven from 3 pine leaves, on BUILD, with the marker like anything else; it lies where it was made and is picked up (2026-12-11). Always on the list. A player carries one. BUILT. Woven pillow: 2 pine leaves (not built). A real pillow is a reward.
- Asleep: out of the game 30 s, on your own mat, at night, not on leave or a trip. Paid on night hours, so a late page catches up. BUILT for the mat rung.
- Day 7 hours, night 5, in each 12-hour cycle. The host can change it, or turn it to day or night now. The night is the cap on sleep. Clock BUILT.
- Night on screen: tinted, warm at dusk, deep blue at night, a glow round fires and lit torches, a slow fade. Belly and map stay clear.
- Darker night (2026-12-11): never black (shapes and silhouettes read); colour drains outside the light; a light's edge in steps; a dim circle round you. Once it is half dark, a small thing on the ground outside any light shows as a faint dark shape, no colour or detail, within 4 tiles of you (C); further off, nothing. In light it shows as it is.
- Night snails (2026-12-11): 0.35 a player a night (C) come out round each camp, one by one, on open ground beside a bush, tree or bamboo, 20 to 80 tiles out; picked up singly, cooked like a grub; gone at dawn.
- The walk to Tribal brings on dusk for the whole game, every camp included (Tom, 2026-12-10): the island clock is set to the evening fade and held there while Tribal runs (dusk counts as day). Night falls when the host sends them home from Tribal (2026-12-11), or when the host turns the clock by hand; then the 7-and-5 rhythm carries on. Every change fades in over a minute. Only the trip to Tribal does this.
- Weaving a mat is on the BUILD list: 3 pine leaves into its marker.
- Bench: 20 bamboo, 4 twine (C; 18 until 2026-12-10), two tiles, 2 points. No one gives more than half. Each seat is a chair. Both seats filled: 1 an hour each (Tom, 2026-12-11; was 0.50), at most 2 hours a day.
- Bench (BUILT, checked 2026-12-15): carried by two (BOXES carry 2, game_pair.js); a storm breaks it into a heap to repair; bots build one (TUNE.bots brain want list).
- The hammock (BUILT 2026-12-13): won, never made. With it in hand, A on a palm of your own camp ties one end, A on another palm (any distance) ties the other; left/right slide it along the rope, A hangs it, B stops. The rope never blocks; the hammock's square is sat in like a chair (A), two at a time, anyone. Away in it: 0.5 an hour at any hour, at most 10 hours a day; two in it, 1 an hour each for 2 hours a day (the bench's), then 0.5; a pillow on it adds as on a mat (tap A puts it on, A2 takes it off). Rain stops it. Break or the sword brings it down to the ground where it hung; never destroyed.
- The hammock (BUILT 2026-12-14): along its rope (the nearest of four ways), two squares long, one seat each. Hold A2 at it, empty-handed, nobody in it: it comes down into your hands; its pillow to the backpack, else at your feet.
- Rest mode (BUILT 2026-12-13): the tribe's fire pays each player a share. In the game (a button in the last 10 minutes), on leave, on a trip or in an event: all. Away (or idle): at night a mat all, a seat half; by day a seat all, a mat half; a hammock all; anywhere else nothing. Judged hour by hour by the island clock, where you are now. Computer players count as on. In the rules sheet (the journal's WHAT PAYS), not on screen.

## The shelter (two tiers BUILT 2026-12-10; roof wear BUILT 2026-12-10)
- While walls or a roof go up, their bars stand just above the platform, which shows clear (2026-12-13).
- Shelter platform: 20 bamboo, 30 fronds (C). Three tiles; one mat a tile, first come, first served. 2 points (C).
- Shelter roof: 20 bamboo, 60 fronds, 30 twine (C). Goes up on a platform, which keeps working until the last piece is in. 3 points (C).
- Sitting (a chair, a bench) pays at most 2 game hours a day a player (`TUNE.sleep.chairHours`; Tom, 2026-12-10, 08:44). The bench's pair rate counts inside those 2 hours.
- Sleep, an hour of night (dials): mat on the ground 0.25, on the platform 0.35, under a full roof 0.5, a little sparse 0.45, totally sparse 0.4. A standing roof pays in rain and storm alike.
- The frond roof wears: a step every 6 game hours of rain, every 3 of storm (dials, `TUNE.roof`). Three looks: full, a little sparse, totally sparse. 6 fronds mend a step (A at the roof).
- Worn right through it falls: the platform again, the roof to put back for half its price, as after Break. Keeping it up costs fronds only.
- Computer players lay their mat on a free tile of their tribe's platform or roof at night, and those with a Build dial mend the roof once it shows wear.
- The tarp (BUILT 2026-12-13): won, never made. Tap A with it at a roofed shelter: it goes on and the roof wears no more (rain or storm). It does not raise the pay. Break or the sword takes the roof off anyway; the tarp lands beside the shelter.
- The inside view (BUILT 2026-12-11): {A} at the roofed shelter, empty-handed, looks inside: its beds, whose mat lies on each, who is lying there now. {B} comes out. You never leave your spot on the map. One bed per tile (3 now); room for 14 waits on a bigger shelter.

## The drying rack: DROPPED (2026-12-11)
- Clutter, and never on the show (they always cook it). Removed with dried fish.

## The fish trap (BUILT 2026-12-10)
- On the BUILD list from the start; only its price holds it back: 4 bamboo, 8 twine (C). 1 camp point (C).
- Set in the shallows close to shore, not on the beach (Tom, 2026-12-10, 11:11), a bobber over it. It catches with nobody there. Holds 2.
- The reversed curve: the first fish after a third of a game day, the second two thirds of a day after that, counted from when it was last emptied (`TUNE.trap.gaps`). A shoal beside it makes both waits as short as a shoal makes any wait, and its fish come out of the shoal's six.
- A empties it into your backpack; the fish pay you as doer points. Worn out after 8 fish (`TUNE.trap.lasts`) it is a heap, put right for half its price (2 bamboo, 4 twine).
- Computer players who care for food empty it. They do not build one yet.
- No cap on how many (a dial to add if needed).

## Doer points (BUILT 2026-12-10)
- A small extra to whoever does a job, on top of what the tribe shares (Tom, 2026-12-10, 08:47). (C, dials, `TUNE.doer`; tripled 2026-12-10 12:38): a fish caught 1.5; a stick put on the fire 0.15; a piece put into a build or a roof mend 0.15.
- A net's catch is the caster's to be paid for; whoever picks a fish up eats it.
- Counted by each player's game, paid on the host's page; a computer player's the same. Shown as Doer in the tribe's score.

## Weather (Rain, Storm and Break BUILT 2026-12-10)
- One sky for everyone. Only the host sends it. Three buttons under Events, Weather: Rain and Storm stay on until he turns them off; Break is a moment and asks OK? first (Tom, 2026-12-10, 06:53).
- The ladder (06:49): clear, a fire can roar (3); rain holds it to steady (2, `TUNE.rain.fire`); a storm to low (1, `TUNE.storm.fire`). It pays and cooks at that level. Wood burns as usual. A fire can be lit in a storm (this replaces "no fires lit during a storm").
- Rain or storm: no rest without a roof. A mat on the ground or the platform pays 0; a chair or bench pays 0 (replaces "rain or shine" of 3 December).
- A storm wears the roof twice as fast as rain. Mending goes on in a storm (it has to: the roof wears fastest then). This replaces "no mending during a storm".
- Break (any weather, or never: the fake-out). What it breaks says so in `catalog.js` (`storm: true`): chair, bench, the shelter's roof. Not the platform, the table, the racks, the stone fire pit.
- A broken chair or bench is a heap where it stood, repaired for half its price, rounded up (`TUNE.storm.repair`). No points while broken. It cannot be carried or taken down. The roof comes off and the platform stays; the roof goes back for half.
- Break puts fires and lit trail torches out. Players see THE CAMP IS WRECKED.
- No warning is built in. If the host wants one, he starts rain first.
- When it rained and stormed is kept with the crew (`crew.weather`), so scores counted later know the wet hours.
- Pictures (stand-ins): rain falls straight down; a storm is darker, its drops at 45 degrees. TODO: plants swaying in a storm (art pass).

## Fishing
- Needs the gear, and the gear is won.
- Spear is skill: one shadow at a time, three throws. About 16 meals an hour.
- TODO rod: luck, about 22 an hour. TODO raft: 1 in 3 big, about 30. Sizes: small 1, medium 2, big 3 meals.
- Two ladders (Tom, 2026-12-09). Made gear fishes about half as well as its won twin. Made: pole, net. Won only: spear.
- Two layers (Tom, 2026-12-09). Open water: anywhere, never runs out, the wait times 2 (3 until 2026-12-10). Shoals: 3 a camp, within 40 of the beach, ripples; the wait halved; 6 fish; fished dry it is back in a quarter day, elsewhere. All move on every 2 days, full again. Dials: TUNE.shoal. (C)
- Made net: 30 twine. Takes two (the second within 2 tiles). On a shoal: 3 fish a cast, every time, onto the sand; whoever picks one up has it. In open water: 1 fish a cast or none, then 270 seconds (C) at the water before the next there. No count of casts. (Tom, 2026-12-09, night; replaces "only on a shoal".)
- The wait for a fish or a bite counts only while you stand at the water (Tom, 2026-12-09, night; replaces the clock that ran while you were away). Leave, and the wait stands still until you are back. The net's rest in open water counts the same way: facing the sea with the net.
- An open-water net cast comes up empty half the time (C). A shoal cast is three, every time.
- Made gear wears out by use: a made pole after 30 fish, a made net after 20 casts (C). Worn out, it is mended on BUILD (MEND POLE, MEND NET: the worn one goes into a marker, which wants the mending's share; filled, a sound one lies there): the pole for 1 bamboo and 1 twine (2026-12-10), the net for half its price. Won gear never breaks. (The computer players' gear does not wear yet.)
- ONE RULE FOR EVERY UPGRADE (Tom, 2026-12-09, night: "I want one consistent rule"): a thing being upgraded keeps working at its old level until the last piece is in; what goes in does not come out. This holds for the fire pit's stone ring too (it replaces "the fire is out from the first stone to the last") and for the shelter's tiers.
- The host controls all weather, rain included (Tom, 2026-12-09, night). Nothing falls by itself.
- The fishing ladder is about time, not more fish (Tom, 2026-12-09, night): the limit is the shoal coming back, two days after it is emptied (C), whatever the gear. Better gear gets the same fish in less of your time.
- At the sea: net in hands, else spear, else pole, else net from the pack.
- Bots with a pole gather twine for a net; an idle tribemate helps cast. (C)
- Won gear never breaks. TODO made gear breaks after a while (for the economy pass, 2026-12-15). TODO made net must not come early (cost and two people).
- Won spear: steady. Won pole: swings, about the same on average (TODO; the 22 an hour above is out of date).
- Made pole: 2 bamboo, 3 twine. Float, wait, A when it goes under. Wait 4 to 12 min; 1 in 5 it is 30 to 90 s. About 9 an hour. One fish a trip. Own, not a tribe tool. (C)
- Bots with Food 2 or 3 and no spear make a pole and fish with it; 85 in 100 bites landed. (C)
- The map never changes in a season (Tom, 2026-12-09). The tuning may differ by phase: separate tribes, merged. TODO the phase dials.
- At the merge the camp's supply stays as it was. A big camp's trees are spread wider, not more. TODO (the spreading).

## Tribal Council
- Fire-making (BUILT 2026-12-13): a stage of Tribal, on by itself at the final four if the season's rule is on. The host taps the two who are safe and presses GO; the other two race on their phones: drag the knife down the flint for sparks till the tinder catches, then swipe shavings into the fire at the hidden pace (four heights); the first rope through raises the flag. The loser is snuffed and goes to the jury. A computer player takes 3 to 5 minutes. Practice: the fire kit at camp (host's item list), alone, with a timer.
- Fire-making's stroke (BUILT 2026-12-14): the rod aimed roughly at the tinder, the knife square across it. Drag the blade along the rod to its tip: graded on three parts (2026-12-14, 12:22; the worst counts): SPEED (time across, evenness folded in), THE LINE (straight, aimed at the tinder; the start folded in), FOLLOW-THROUGH (medium). No trail drawn and no shake (12:18): a good hit sends a flame burst up with a brighter base; a perfect one a thin white ring pulsing out. The swipe lab keeps the trail. A hidden meter fills by grade; 2 or 3 perfect in a row add a big bonus; no single stroke catches it. A on the phone does nothing. Embers pulse at the feeding pace, no words. Numbers: TUNE.firemake. The swipe lab: survivor_firelab.html.
- The Games event (2026-12-14): every game on its own. Fire-making runs right there with any two, the host among them ("You": GO takes him to the Player side and his own game opens it). A challenge game opens the Challenge event with it picked; a journey game opens the Journey. Turned on by hand at Tribal before the final four, the host taps the two who race.
- The call box (BUILT 2026-12-13; moved 2026-12-14, 12:25 to 12:27): the seventh button on the bottom bar, a mic with a red dot when live and a gray dot when not. A tap slides a thin rail (54 px, 14:00; icon over a short word, like a tool bar) in from the upper right, stopping just above the open card over whatever is open; it is not a tab card, so the other six open and shut under it. X left of its title. A wide screen (no bottom bar) has the same button floating at the upper right. Host side only. It runs the Events voice channel only (2026-12-14, 14:08); tribe channels and one on ones are never touched. Discord bot later: mute only those in the Events channel, unmute when they leave it. Starts muted. Open the floor, Mute all, or a player's own toggle to hand them the mic. Real muting comes with Discord. One player's mic open gives them the floor (their screen says it is their turn). Events has no mics of its own (2026-12-14).
- The jury (BUILT 2026-12-13): from the merge on, after "It's time for you to go" the host presses To Ponderosa instead of Boot. Changed (2026-12-15, 06:37, BUILT batch 18): two buttons each time, To the jury or Gone; the host decides. A player removed after the merge: To the jury beside Remove. A boat takes them to Ponderosa (Malolo), free to roam it, no chores, no points; they keep their backpack, dead. They stand "On the jury": every event leaves them. At Tribal, "Bring in the jury" walks them to the jury's benches; they sit and listen and never vote. Send home takes them back to Ponderosa by itself.
- The Final Tribal (BUILT 2026-12-13), its own event: bring them in, the jury walks in, three rounds (opening statements, the jury's turn, closing statements), the jury votes FOR a finalist, read on the spot. A tie between two: the third finalist casts the deciding vote. Nobody outside the tie: the host picks. Then he crowns the Sole Survivor.
- The auction (BUILT 2026-12-13), its own event, at the oval: Hand out the money (500 each); a lot at a time from the item list, bare or under a platter; Open the bidding; tap A bids 20 more, hold A bids all you have; the set (BUILT 2026-12-14): benches on the west side facing east, the host on the east side toward the north facing west, the table just south of him, one tile deep, three long, set dressing; one lot on its middle, bare or covered (a disguise); the host can lift the cover before the bidding; everyone stays in their seat; SOLD: only the winner gets up, walks to the table, A lifts the cover and takes it, then is walked back to their seat; End the auction any time. Left-over money is worth nothing. Computer players bid now and then, never past half their money.
- Two sites on Mana. Move a tribe to either. Stumps match who was sent.
- Players walk in, light their torch, put it behind a stump, sit themselves down, and are held. The fire-lighting ceremony (2026-12-14): Tribal's second stage, Light the torches; until the host presses it the fire takes no torch; skipped once every torch there is lit (a tribe's later Tribals).
- Steps: Light the torches (first Tribal), Talk, Vote, Tally, Read the votes, Bring your torch, Snuff, It's time for you to go, Boot, Send home. Back a step undoes.
- Reading: the host taps each parchment. The boot is marked. Unread votes stay hidden.
- No-show (BUILT 2026-12-14): a player not online at Tribal stays in the event and can be voted for; their seat stays empty for all to see (never a bot); the host marks them Away and casts the vote they sent ahead, a random vote (not themselves, not the immune; in a revote only the tied) (C), or no vote. Their torch is not lit.
- Tie: revote, the tied do not vote. The revote uses the same send-everyone vote (2026-12-15, 05:16, BUILT batch 17; Tom: "why build it twice"); the booth list shows only the tied. Still tied: they agree, or draw rocks (the tied are safe, immune players stay out).
- Vote, send everyone (2026-12-15, 05:10, BUILT batch 17: 🗳️ Send everyone to vote; computer players vote from their seats): the host presses one button and everyone votes at once, the way the online games run it (Tom: "everyone's online separated from each other. So they send everybody at the same time"). On each screen only you get up and walk to the booth; everyone else stays seated. The host sees each one's state (at the booth, voted, Away) and closes the vote. One at a time stays as an option; send everyone is the default. A player who drops offline mid-vote is never penalised (05:23; BUILT: the row says Dropped, Tally waits, Booth again or Cast; back online they go straight into the booth, the ballot open (06:21, BUILT batch 18)): the vote holds and waits for them; back online, they go on at the booth; or the host reaches them (text or other) and casts the vote they tell him.
- Booth confessional (2026-12-15, 05:13, BUILT batch 17: CONFESSIONAL or DONE after the vote; the clip lands in Talk, Confessionals; the Discord bot that posts it is NOT BUILT, so a reload keeps the line, not the sound): a confessional button in the booth for a short clip, like the line said to camera on the show. A time limit (5 seconds (C)), one take, no retries. Recorded in the game, so the game holds the limit; it posts to the player's Discord confessional channel. Each clip lands in that player's confessional channel, where the host sees them all; what he shares and when is his job, outside the game (05:20). Players with no vote (blocked, lost vote, Shot in the Dark) still get it (05:17). One booth for everything: Tribal, revote, the jury vote and the Exile ballot share it; send everyone replaces the one-at-a-time booth (05:17). The Final Tribal jury vote gets both: send everyone and the confessional (05:18).
- TODO: jury walks in after the tribe sits. Idol prompt fired by the host after the votes, before the read. First-person voting booth.
- Necklace (BUILT batch 17: 📿 row on Vote, after the merge): worn at Tribal, cannot be stolen, the host may move it until Vote starts, taken back at the next Challenge. Put on by a ceremony (2026-12-15, 06:13 to 06:20, BUILT batch 18): after the merge Who won lists players; 📿 the winner walks up, the necklace goes on, an IMMUNITY banner with their name for everyone, they walk back. Giving it away (2026-12-15, 05:24, BUILT batch 17, in the 🎒 Before the vote window: KEEP IT / GIVE IT; the show: only before the votes are cast, and the host no longer asks, the holder speaks up): the holder has a GIVE IMMUNITY button until Vote starts; the idol walk-up, they hand it to the host and name who gets it; that one is safe, the giver is not.

- No vote (BUILT 2026-12-11): a No vote switch on each row of the vote list, on by itself for one carrying a LOST VOTE. Sent up, they walk to the booth like anyone, read YOU HAVE NO VOTE, press OK when they choose, walk back. Nothing counted; "Everyone has voted" does not wait on them.

## Idols and advantages
- Each has a type, a name and words that say what it does, picked or typed by the host. The finder reads them.
- Idol: played after the vote, before the read; can be played for someone else. BUILT (2026-12-14, 15:05 on): a stage of the Tribal event; the host presses it, each player holding an idol they may legally play gets the prompt on their screen (play or not, for whom); the host moves on when he chooses. A play, an idol's or any advantage's (16:01): the view zooms in, they pull it out, walk up and hand it to the host.
- Advantages (BUILT 2026-12-14, batch 16): every rule (Steal, Block, Extra vote, Lose your vote, Shot in the Dark) is built into the Tribal event in its own window by the show's timing; at each window the host presses its button and anyone holding one good for that window gets a prompt on their own screen (play or not, on whom) (16:00); the game counts. Played before Tribal: the player tells production in their Discord confessional channel; production applies it. TODO (15:07) an advantage builder: idols and advantages are made there, each with its timing; the Tribal event shows a button for every timing some live advantage has, so the host cannot miss it. Block a vote, two versions (2026-12-15, 05:02): BEFORE TRIBAL is the default (the modern show); BEFORE THE VOTE at Tribal is the old one (announced for all). The default: told to production, set by the host before the vote opens; the blocked player walks to the booth and reads YOUR VOTE HAS BEEN BLOCKED (only they see it; it never says who; the show's way). A blocked player holding an Extra vote may play it at the booth and cast one vote (the show since 47; 2026-12-15, 05:03). An extra vote counts in the first vote only, not a revote. The builder has THROUGH A REVOTE for a vote advantage: Block yes, Extra vote no, Steal no by default (C) (04:59). Safety without power: after the walk-up they leave and a boat takes them home at once, the show's way (2026-12-15, 04:52). ALL BUILT batch 17: the builder's Played has Before Tribal (Block's default); the Vote stage shows 📜 Before Tribal with each such advantage held: tap it, tap the target; nothing is shown at Tribal. Effects built in (15:09): idol, Extra vote, Steal a vote, Block a vote, Shot in the Dark, Safety Without Power. Anything else: Other (its timing button stays; the host applies it by hand). Each has a GOOD UNTIL (15:18), the default up to the final five (C, the show's); the prompt goes only to one still good.
- Rules switches a season can turn on: advantages, Shot in the Dark, tribe swap, journeys, auction, fire-making at four, how many reach the end.
- Shot in the Dark (show's rule): give up your vote for a one-in-six chance of safety; first vote only. BUILT (2026-12-14, 15:57): the booth offers it every Tribal to a player who has not used it this season, once each; the host reveals it, safe or not, before reading the votes (C). Changed (2026-12-15, 05:14, BUILT batch 17), the show's way: no separate button. At the idol call (🗿 Idols and advantages), whoever played it gets SHOW YOUR SHOT IN THE DARK, walks up and hands over the unopened scroll; the host opens it: SAFE (votes against them do not count) or NOT SAFE.

## Events and the season
- Begin leaves the map empty. Players see only the logo until The opening brings them in.
- Events carry their own usual moves (since 2026-12-08). Every move in an event has How: Cinematic by default, or Snap.
- Challenge: Set up, Bring them in, Who won, Send home. Tribal: Bring them in, Talk, Vote, Read the votes, Send home.
- Exile is an event: Send to Exile (one player, Exile Beach), then Rejoin (their camp, the challenge, or join another tribe). BUILT batch 17 (2026-12-14, 15:22): Send to Exile sets a crate on Exile Beach, always: a pot, a machete, flint and a clue the host types as he sends them (C); the clue goes to the player's journal, Notes. The pot, machete and flint stay on Exile: the crate is refilled for the next exile; nothing goes home (2026-12-15, 04:50; BUILT 06:09: on Rejoin what they carry of the kit goes back into the crate). One crate only. On Exile they earn by what they do there, as at camp, and nothing from their tribe's camp while away (04:51). Who goes (15:26): usually they agree and tell the host, who sends who they pick; only if they cannot decide, DRAW ROCKS (random among those who can be picked) (C); or an in-game BALLOT: the host picks who votes and who can be picked, each votes on their screen, the host sends the most voted; a tie is his call (C). BUILT batch 17: the Exile event's stage Can't decide (Can go, Votes, 🗳️ Ballot, 🪨 Draw rocks); Send waits for the clue; a fire on Exile pays the exiled player (doer points).
- Move under Tribes still moves anyone, any time. An event's buttons stay while any of its group is still there.
- Where a player stands: in the game, voted out, on leave, on Exile, sitting out. One word a player.
- Bring them in leaves behind anyone voted out, on leave or on Exile, lists them with why, and a tap adds one by hand (never someone voted out).
- Sitting out: set in Settings, Players. They come along. It ends with that challenge. BUILT (2026-12-14): a Sit out step in the Challenge event, after Bring them in; the host taps who sits out. A no-show is simply not there: nothing automatic. When the counts match it skips itself, but the host can still tap it (an advantage, a penalty).
- Anyone moved off Exile, by an event or by Move, is back in the game.
- Challenge event: pick the game, what it is for, and the prizes (Handed over, At camp, A trip away). Then Who won.
- Immunity is always decided by the challenge.
- Prizes are never a torch, furniture, containers or structures.
- Schedule in Settings is a number of days. The host runs each event when he chooses.
- Journey: the host picks who goes. Nothing automatic happens there.
- Clues are just notes the host writes and puts anywhere.
- BUILT: the merge (2026-12-11), the Final Tribal with the jury's vote, fire-making at the final four. TODO: the swap handing out wrapped buffs like the merge; merge as a setting: closed 2026-12-15, 06:43 (an earned merge is a Challenge after the merge plus LOST VOTE from Items).
- TODO (2026-12-14, 14:46): each challenge GAME is LIVE (everyone there: the tile hunt) or OWN TIME (each plays alone within a window the host sets: e.g. a maze solved fast; the host reveals after) (C). The game decides which, not the host. Tribal is always live (C). Each game scores tribes by TOTAL or AVERAGE (its setting); the default is total for now (Tom, 14:48; average is his lean, to settle with the production host).
- TODO challenges: the tile hunt first (a caller on a perch sees the numbers, the field is blindfolded).

## Host page
- Tools: Tribes, Score, Items, Talk, Events, Settings. The map shows every item at every zoom.
- The host is Zorro, with a sword. One host, never two. The Player switch is his own body in the same world.
- Opens on the map, the filming islands in view. Chips: All, Bounds (red lines), Labels (place names, the Google Maps way), then Roam, Reframe, Out: plain words, chip size. A short search bar (half, 2026-12-14; stays half, 13:52) with its glass; the mic is on the bottom bar (2026-12-14, 12:25), not beside it.
- Tribe head: a colour stripe on top; tick and name (one line, shrinks to fit); score and tree mail below. No place row. Night is never drawn on the host's map.
- Close up: a name tag a player. Far out: a tribe-colour dot. Two tags that touch both hide until the players are far enough apart (2026-12-15, 06:05, BUILT batch 18). No dot beside a tag (10:26): the buff and shirt show the tribe.
- Every screen draws a person from one record: what is in the hands, the side, a swing, a kick, a punch, crouched, the pack, the boat. The player's own screen, the others on it, and the host's map match.
- A cut bamboo stand shows cut on the host's map too.
- No pop-up messages. The page never drags. Tight, data-heavy cards; each column scrolls on its own. One icon a thing.
- Move: tick any mix of tribes and players, then where to, Filmed or Snap. Several trips at once. Boats go by water and never refuse.
- Move lives under Tribes. Back to the list: the back button at the top left, or tap the Tribes tab.
- Release is in Events: every gathering event ends with Send home (Send them home, or Let them roam; Send them home later). No roam or camp button on a tribe's head, ever: a Move trip is moved again with Move.
- A player on a trip loses control, rides their own boat, and gets control back when released.
- Player card: body, name, then Message, Move, Backpack, Call. Leave and Remove are in Settings, Players.
- Backpack (BUILT 2026-12-11): opens in the card, in Tribes: what that player truly holds, to read. No buttons. A real player's game reports it; a computer player's pack is its own count.
- Giving has one road: Items, an item, Into a backpack, pick the player.
- Remove all computer players: one button under Computer players. A tap turns it to OK? for 4s; OK removes them all.
- Talk: tree mail by tribe, confessionals, journal. No history of calls.
- Settings foot never scrolls and never changes size (BUILT 2026-12-11): one row, 36 high, three fixed equal slots: Begin or End season; Demo; Clear board. What does not apply is greyed in its place. End season and Clear board turn to OK? for 4 s, in place. No password.
- Players tab starts empty. Plus adds a line. A tribe is six slots.
- Tribes start with: Usual (machete, pot, flint, rice in a sack), then Gear, Comfort, Advantages.
- A new season: 26 days, and tribes start with a pot, a machete, a flint and the shelter plans (2026-12-13) (BUILT 2026-12-11; `schedule.js` DEFAULTS, `TUNE.start.items`). The host can change both. The flint rock is unchanged.
- Schedule on a player's card (Settings, Players): Grinder, Regular, Casual, Always (BUILT 2026-12-11). Always is never rolled.
- Items, In play (was Placed; BUILT 2026-12-11): what stands on the map as before, and one line a kind with a count for everything loose: on the ground, in a crate or hiding place, in every backpack, with the host. Gear and advantages first (C). Not what the island lays (snails, crabs, the flint rock) nor a game's pieces. On each: Go to it, Take (into the host's backpack, no limit), Remove (OK? first (C)), Give to (pick a player).
- The host's backpack is the host page's own list (`crew.hostPack`), not his roaming figure's pack (C).
- Crate holds 4, table 12. The host can go one past full in a crate.
- TODO: Reshuffle button before Begin.

## Computer players
- When a season begins they wait three to six minutes before setting about their day (the host has the island first), counted from when the season began. When the host's page is loaded again in a season under way, and in a demo, they carry on within 2 to 20 seconds (C; `catalog.js`, BOTS.body `headStart`, `resume`). Built 2026-12-11.
- Rule: they do every mechanic a real player can. Except taking another player's mat: allowed for real players, never done by computer players (Tom, 2026-12-11). They play the ideal way: never destroy, never keep a tribe tool.
- Brain: needs and scores. A job goes when need x dial reaches 1. An empty belly comes first. (C)
- Dials 0 to 3: food, water, fire, building, exploring, company, rest, tribe-minded. Numbers: lazy, fickle, stubborn. Efficiency 1 to 3 (always sensible; 3 the tightest order). (C)
- The machete: whoever holds it does all their cutting on that trip, then puts it back. Nobody hoards it.
- Six styles are dial sets. Each tribe gets a mix. Real and computer players can share a tribe.
- Eating order: own pack, cooked food in the tribe's pot, the tribe's table or crate, the island.
- Tribe-minded (2 or 3): carry a second coconut to the table, stock the firewood rack, ration rice, cook one more portion for the tribe.
- Not tribe-minded (0 or 1): keep the second coconut (two at most), cook rice before going to a palm.
- Thirst is the game's own. Canteen each. Drink where they stand, else walk to the well.
- Fire needs flint. The tribe's flint is fetched and walked back to where it lay.
- Flint rock: fire out and no flint, everyone hunts. Else only Fire dial 3. The finder keeps it.
- They build a rack, a torch stand and a table, one each, within 9 tiles of the landing. (C)
- Trail torches: two each (three at Building 3), spaced evenly over the working area, lit at the camp fire. The machete is fetched and walked straight back.
- Fronds: tribe-minded cut only from a palm with all three; the others take a palm down to one. Never the last.
- Coconuts are opened first: the tribe's machete if nearer than a rock plus six bashes, used where it lies; else six bashes on the nearest rock. (C)
- Bamboo: five presses a cane by hand, one with the machete. They fetch the machete when it saves time, and walk it straight back. (C)
- A grub or fish goes in the pot when the fire and the pot allow (worth 2), else eaten raw (1).
- Fishing: only with the tribe's spear. Shore, wait for a shadow, a fish 4 in 10, spear straight back. Food 2 or 3 always fish; others 1 in 3. (C)
- Votes: each values seven things in others, rolled at random (rest only 0 or 1), plus a small like or dislike. Lowest gets the vote. Real players are judged the same.
- Host view: Players tab, open one: dials, Values in others, Thinks of.
- Left alone whenever the host has them.
- The host's page runs the island by the clock, not by the frame (2026-12-11): a slow screen does not slow the computer players. With that page closed or hidden, nothing moves.
- Schedules BUILT: grinder ~14.5 h, regular ~5.5 h, casual ~1 h a day, local clock, each shifted up to 45 min. Rolled about 1:3:2; changeable on the card. (C)
- Off its hours: to its mat if more night is ahead, a free chair if more day, else gone from the island. Back when its hours begin.
- Their mat: Rest dial (0 never). Machete, 3 pine leaves (the tribe-minded leave one on each pine), machete straight back, woven, laid near camp. A chair is last on their build list. (C)
- TODO: live on while nobody is online. Stealing, all of them, about 0.9 thefts a season. Hidden powers: never (2026-12-15, 04:12: they are there to test the economy; idols, advantages and Tribal play are not their job).
- TODO: challenge skill number. Sleep, map, idols.
- TODO: a way to simulate whole seasons, replayable, to a merge, final three and jury vote. A simulated challenge is skill, nudged by condition, plus an equal random swing.
- TODO: name mixer from Survivor names, never a real name.

## The host's page: where buttons go (2026-12-11)
- A card's X is at the left, before its title. Buttons that do things are on the right, by the thumb. Never an X right above a button that does something.

## The journal (built 2026-12-11; a book since 2026-12-13)
- Every player has one, in the backpack, after their things; it takes none of the nine squares and can never be taken out, laid or stolen. Nor can the map or the canteen be stolen.
- It opens full screen, as a book: one page at a time, oldest first, newest at the back. Left and right (or a swipe) turn the page. B closes. It opens on the newest page.
- The pages: your own notes, tree mail to your tribe or to everyone, and the host's messages to you, all in one time order. Each is stamped with who wrote it and the island's day and time ("DAY 4, 3:15 PM").
- The blank page at the back: A writes (240 letters). The quill in the top corner (touch) goes straight to a new page. A on your own page changes its words; its stamp stays.
- Hold A2 on a page: it is torn out, into your hand, as a note (a small wrapped parcel). It is gone from the book.
- A note in your hand: A reads it. Tap A2 sets it down. Hold A2 puts it back into the journal. It can be offered to someone like any held thing; its words go with it.
- A note lying there: A reads it, full screen (anyone). A2 takes it: its owner only, or anyone if nobody owns it. It never flies to you on its own.
- A note the host hides and you find goes into your journal as a page.
- Place, Hide, Disguise (BUILT 2026-12-14), the host's item card. Place: it lies there as itself. Hide: inside a bush, sand pile, rock, log and the rest; an empty one already there, or a bush that grows there, takes it; else a new one is planted; the spot stays when it is found. Disguise: it lies there wearing another look (the auction cover, a parcel, a bush, a sand pile); A reveals it and the look is gone, the thing in your hands (the host's A only lifts the look). One lock for both (shakes, a key, night, what you hold, facing, or one player only).
- Carried by two (BUILT 2026-12-14): the bench, the torch stand, the table, the crate. A2 holds one end (alone you stay put; A2 again lets go). A second A2 lifts it: the first steers and sets it down with A2; the second follows a step behind with no control, and their A2 lets go: it comes down where it is. Sacks, baskets, chairs: one person. Computer players never help carry (Tom, 2026-12-14 12:28).
- After the pages, the players' key: WHAT PAYS and WHAT THINGS COST, read from the catalogue, and nothing else.
- Private: only its owner, the host and the crew read it (the host's card, under Backpack). Whoever looks into a set-down backpack does not.

## The hut's room (built 2026-12-11)
- A finished hut (walls and roof) is a room inside: 8 squares by 5, one screen. It opens only when the roof is on. Nothing outside says so.
- Step onto the hut and you are in. Walk out through the doorway and you are where you came in. No button, no words.
- A mat is laid on the square in front of you, its head the way you face. 13 mats, one a square, with a thin gap drawn between. Mats and people never block the way.
- A at a mat: pillow on, pillow off, then the mat is picked up.
- Nothing is built or set down in the room.
- On the island the hut is still three tiles, and every older rule (sleep, the roof, pillows, the spill) reads a mat in it as lying on one of them.
- A hut that breaks has no room: its people stand outside, its mats and pillows lie on free ground round it.
- The host can put down a finished hut from Items, Camp: three clear squares in a row. It scores nothing.
- The host taps the hut to see its floor. A computer player's mat gets a spot along the back wall.
- The room is the first "place you step into" (`game_places.js`). The dive is the next.

## Decided on 2026-12-11, not built
- The journal becomes a real book (two facing pages), holds the schedule, and takes the schedule's place at the side of the backpack; its two sheets get picture icons.
- A coast pass: check every island's reef and shallows against the real ones; show before and after first.
- The coast (Tom, 2026-12-11; BUILT): on the real set the band of shallow water is 4 tiles wide where the real reef is a thin fringe and 7 where it is widest (`set_coast.json`; widths from `set_reef.json`). There is no lagoon: Mana's South Beach is all reef, the widest band of any (Tom, 2026-12-11; the `lagoon` dial is off). A boat rides over deep water, reef and shallows and is stopped only by coral patches. Open sea is deep water and nothing else. The land is never moved by the coast dials.
- The host's map far out (built 2026-12-11): each island is painted from the same ground as the close view, blended, never as the chart's blocks; single plants are averaged. Painted in `crew_paint.js` (`drawFar`).
- Trails (Tom, 2026-12-12; built): a trail is two tiles wide everywhere and never trimmed; on a slant the plain grass in each inside corner is given to the trail, so its edge is a straight slant and it is three tiles at most. Nothing that grows may stand on a trail. No path is one tile wide: the path to a camp's well is two as well (`TUNE.well.wide`). A tree or bush in the inside corner of a slant is moved a few tiles onto plain grass (`TUNE.paths.reach`), never removed; palms, bamboo, rocks and stones are never moved.
- Swimming: from above like the rest of the island, with buoys at the edge of the swim area; a dive is a side view, with breath that runs out and pops you back up unharmed; spear fishing, and wrecks to search for idols with the lock system.
- The hut room and the dive share one piece of wiring (agreed): a place stepped into from one spot on the map. The hut room is built first; the dive waits for it.
- Diving is allowed only in deep water (the dark blue); the shallows are for swimming.
- The water is a hiding place, not a better way to fish. Computer players never go in.
- The sea floor is a side grid of bedrock, sand and water, with mounds and small cliffs, shaped from the real sea floor as a starting point and never repeating. No caves in the first build.
- Nothing is hidden deeper than a full belly's breath can reach with time to take it.
- In the water you have two hands: the spear in one, one find in the other. No pocket. On shore the spear is put down first, the find second. Putting the backpack on takes the find straight in if there is room.
- On a dive a speared fish stays on the spear, two at most; then you swim back to unload.
- A spear set down keeps its fish; whoever picks it up has both. With the backpack on, fish go into it as far as there is room and the rest stay on the spear.
- In the hand, or set down, a note, an idol and an advantage all look the same: a little wrapped parcel. Everyone can see it; nobody but its holder knows which it is. They are held like any other thing, on land too (the old "never held" was Claude's, not Tom's). Set down, one can be picked up only by its owner: idols and advantages cannot be stolen (2026-12-04).
- The snorkel is a reward, worn on the face: look from the surface for as long as you like, dive on your breath as ever.
- The host hides things under the water the way he does on land, and sees the divers.
- The dive, in full: the whole coast; one straight pool as long as the coast measured straight, joined to it at 10 to 15 pop-out spots a beach; swim anywhere on top, dive where you are and arrive at the nearest spot; shared, divers see each other; breath by belly (15, 30, 45 seconds to start), empty pops you up unharmed; no backpack in the water; a shoal seen from below is a school, the same fish on the same clock; a snorkel is an idea.
- The players' key shows what each activity pays and what each build costs, and nothing else. Looking into packs, taking mats and pillows, the hut's room and what is under the water are for players to find.
- The table is a luxury and a red herring, on purpose: a camp point and a place for things. Left as it is.

## Later
- Discord stays in the background: text for sure, voice if seamless. Everything a player does is inside the game.
- Production is in every chat and call. No proximity chat: a one-on-one is always a call.
- Bugs before logins. Server and Discord sign-in. Crew logins. Journal with private notes. Avatar builder. Buffs as real items. Confessionals.
- Art: several passes, 45-degree lines, more colours and shades. Tom's drawings are inspiration only.
- The game works offline on one phone for the host with computer players.

## The host's map
- The host sees the whole map as it is; only players' views are limited (2026-12-10). Shoals show with the fish left; traps with the fish waiting; the flint rock where it lies.

- A shoal is a ring with three waves, never smaller than its least size; no number (BUILT 2026-12-11).
- Tap a shoal, a tree or a plant: a card with what it is, what is left, when the next is back. A title and two lines, no buttons. Only while looking at the map: roaming, a tap is a step (BUILT 2026-12-11).
- Day and Night are on Events under Weather, and in Settings (the Now row): one island clock (BUILT 2026-12-11).

## Computer players: building and repair
- They build everything a player can: the list runs woodrack, torch stand, table, chair, platform, bench, trap, roof, big fire, raft. Builders with their mat weave the tribe's baskets, one of each kind. The big fire's stones are carried an armful a trip. With no shoal to fish, they fish from the tribe's raft. They fill heaps after Break and put the roof up on a platform. Bamboo, twine and fronds, an armful a trip; the machete straight back. The bench: half each.

## The merge (simulator, 2026-12-10)
- The players name the merged tribe among themselves and tell the host, who types it in (Tom, 2026-12-11). No naming screen. NOT BUILT.
- The Merge event's stages (decided 2026-12-11, NOT BUILT): Bring them in, Drop your buffs, Hand out buffs (wrapped; each player opens theirs; the merge colour is a secret until then), To the new camp. Swap gets the same Hand out buffs stage.
- At the merge the host moves the players to the merged beach; they do not walk it themselves (Tom, 2026-12-11). NOT BUILT.
- Swap (BUILT 2026-12-11): an event with four steps: Bring them in, Drop your buffs, Hand out buffs, Send home. They drop their buffs and each draws a wrapped one; the colour inside is their tribe. The draw is random: an even number of each colour in the bag. The host picks how many tribes come out, more or fewer (2 to 5); kept tribes keep their names, colours and camps; a new one gets the next colour and the next free camp beach, set up by hand. A swap and the merge each take a split on the scoreboard, and every split keeps the tribes and lineups of its moment.
- The merge squeezes time, not food: open-water fishing never runs out and every player is another fisher, so the merged tribe eats if it puts the hours in. No cap on open-water fish.

## Time
- A grinder gives about 2 hours of camp work a game day (Tom, 2026-12-10); the economy is tuned so that is enough to stay fed. The simulator gives core and casual their share of that.
- The made pole: a bite in 220 to 660 seconds most times (2026-12-10; was 240 to 720).

## Prices
- Every price, yield and regrowth time is one of 1, 2, 3, 4, 6, 8, 12, 16, 20, 30, 40, 60 (2026-12-10). Table 40 bamboo, torch stand 20, bench 20 bamboo and 4 twine.

## Woven baskets
- On BUILD: small basket 6 pine leaves, big basket 12. Set down in front of you, empty. A woven basket is worth 1 camp point, one of each kind at camp (C). Food only (small 3 slots of 2, big 3 slots of 3). The host's baskets as before.
- A worn pole is mended for 1 bamboo and 1 twine (2026-12-10).

## The big fire (BUILT 2026-12-10)
- An upgrade on the fire pit: 30 stones (C). Stones go in while the small fire burns on; what goes in stays in. Done, it cooks twice as fast (C). No more points.

## The raft (BUILT 2026-12-10)
- 60 bamboo and 20 twine (Tom, 2026-12-10), 3 camp points (C). The goal just after the merge, saved for in the late pre-merge days (about day 18). Set in the shallows, one step from land. Stood on, a pole or spear reaches the deep water: fish come twice as often and each catch is a big one, 2 fish (C).

## The test for a new chore
- Does it feel like tending the fire? Easy to do, better done together, a reason to stay at camp. Camp points reward commitment, not skill (Tom, 2026-12-10).
- Does it feel like the chair and the bench? A points choice that is also a social move: alone is easy and private; together pays more, is seen, and pays the other player too (it means one thing in a tribe, another after the merge).

## Hunger
- The belly drains the same whether you are on or away (8 hours full to empty). A player who logs in less is hungrier; that is how the game works (Tom, 2026-12-10).

## Life on the island (BUILT 2026-12-11)
- Lizards and snakes show up on their own, by day, now and then (every 90 to 240 seconds you stand still, C). A lizard comes within grabbing distance; press to grab and it darts off. It can never be caught. A snake (1 in 4, C) slides across your path and away: a scare, harmless, not catchable.
- Landmarks: a ruined hut, an overturned canoe, a tiki head, a shipwreck. Placed by the host only, never spawned. Each is also a hiding place.

## Knowledge locks (BUILT 2026-12-11)
- Any host hiding place can carry locks: only at night, only holding a certain thing, only facing a certain way. A search that misses a lock looks the same as an empty search. The clue is a note the host writes and hands out.

## New recipes
- New things cost the slack materials (fronds, pine leaves, stones), not bamboo and twine, which pace the game (Tom, 2026-12-11).

## The host and Discord
- The host never has to open Discord: every control is on the host page. Discord is only the service underneath (Tom, 2026-12-11). Passing the mic: floor buttons on the host page; a bot wires them to Discord later.

## Shore crabs (BUILT 2026-12-11)
- 0.35 a player come out at low tide (2 game hours into the day, for 2 hours) on sand beside the water, 5 to 80 tiles from camp; picked up singly, cooked like a snail; the tide takes the rest. They took the place of half the rock grubs (net zero on food).

## Doer points (2026-12-11)
- A fish 1 (Tom, 2026-12-11, 13:35; was 1.9), a stick on the fire 0.19, a piece into a build 0.19, a torch lit 0.31, a snail or crab picked up 1.25 (C). Aim: grades 100 / 85 / 75.
- Fishing has no limit, on purpose (Tom, 2026-12-11, 13:29): the slow pace is its cap, nobody ties, and it shows commitment. What a fish pays is the dial, never how fast fish come: that one feeds bellies.
- No one activity should be worth ten times another (Tom, 2026-12-11, 13:26).

## Games that plug in (BUILT 2026-12-11)
- The plumbing is the same for every game: the host sets it out and starts it; it reports the finish order or a win or a loss. Each game brings its own host controls.  Those give the host hands-on control of the game's own pieces, with no confirmations: an advantage is the host using them (Tom, 2026-12-11). A game without its own module is played on the call.
- The tile hunt (challenge): 10 blank tiles a tribe in a roped 60 by 40 area of Mana's Challenge field; one caller a tribe on the perch sees the numbers; fetch all ten to the board, then the board opens and the order is called (swap or lift); first in order wins.
- The journey dig (risk your vote): on the sandbank, 100 piles one every 4 tiles in a roped 40 by 40, 2 minutes, start in the middle, dug piles flatten. Found: the host's advantage note. Not found: a LOST VOTE that cannot be dropped or given; the host handles the vote by hand.
- A demo season (beside Begin): every tribe filled with computer players, always on, everyone at camp.
- A backpack set down inside the hut is look only, like anywhere else (Tom, 2026-12-11 08:45). It shows in the inside view beside its owner's mat (BUILT). Not built: looking into one from the inside view.
- The hut, its three steps (BUILT 2026-12-11): platform, then WALLS (20 fronds (C), 1 pt (C); never wear), then ROOF. Strict order: no roof without walls. The BUILD list shows only the next step: WALLS once the tribe's camp has a bare platform, ROOF once it has a walled one. Only the roof wears in rain.
- Inside the hut (BUILT 2026-12-11): a finished hut (walled and roofed) holds 13 mats (`TUNE.hut.beds`), several to a tile; whoever stands on its tiles is inside: not drawn to other players and not in their way. A at it looks inside: a bed for every mat, who lies there, a backpack set down beside it. A platform, walled or not, and a roof without walls hold the one mat a tile they show.
- The hut and Break (BUILT 2026-12-11): Break takes the roof and the walls; the platform stays (it is low). Walls never wear; only the roof does. Rebuilt in order at the Break's share of the price: the walls first (10 fronds), then the roof. A roof from before there were walls loses only its roof.
- The hut breaks (BUILT 2026-12-11): everything inside spills: every mat and set-down backpack to the nearest free square, the platform left bare; anyone inside is stood beside it (C). Nothing lost. Nothing moves back by itself (C). The same when a hut's roof wears right through (C): it is a walled platform again, which holds three.
- Mats change hands (BUILT 2026-12-11; Tom, 3 December and 2026-12-11 09:02 to 09:07): A at any laid mat picks it up (your own asks first): on the ground, on a platform, or from a bed in the hut's inside view. A stolen mat is the thief's to sleep on; its owner finds it gone and weaves another. A backpack has one place for a mat: carrying one, you cannot take another; with your own laid somewhere you can carry one besides, and laying that one leaves the old one lying loose, anyone's. Lie on any laid mat, first come: sleep is paid to whoever lies where a mat lies, no more sleepers than mats (on a tile, or in a hut). Weaving: 3 pine leaves as now, any time. Everything in a backpack is safe (look only); idols and advantages are never stolen. NOT BUILT: a second mat carried in the hands; the pillow; computer players taking mats, and their own mats being taken.
- One way of building (BUILT 2026-12-11): everything on BUILD is set down with the marker and filled, a load at a time, by anyone: the mat, the baskets, the pole and the net too. Nothing is made at once from the backpack. A mat, a pole or a net then lies there to be picked up; a basket stands there. Mending is the same way (C). These five pay one deed when done and no doer points, as before (C). Computer players do it the same way, a load of ten at a time; the builders haul bamboo and twine to a pole or net going up.
- Tile hunt, the host's hands (BUILT 2026-12-11): on the map a tap on a tile turns it face up or back (its tribe sees its number over it); that tile is then in hand: a tap on an empty slot of its tribe, or an empty spot inside the rope, moves it. A tile in the board the same. No confirmations. A tile a player handles is face down again.

## The merge (BUILT 2026-12-11)
The host runs it as the Merge event, in four steps: Bring them in; Drop your buffs (every head is bare, a buff lies where each stood, the host collects them); Hand out buffs (wrapped; the colour is the host's secret until each player opens their own in the backpack; when all are open they are one tribe); To the new camp (the host picks the camp beach and sends them). The players name the tribe and the host types it in.
- Powers built in (2026-12-15, batch 18): Idol nullifier (at the booth, in secret, on a name; an idol for them does nothing), Beware idol (a LOST VOTE with it until the host's Condition met), Half an idol (two in one pack join). Read in the backpack, each shows its timing and good-until, or EXPIRED. Knowledge is Power, re-hiding idols, back-to-back sit-outs, two Tribals a night and an earned merge stay the host's by hand (2026-12-15 call).

## A player who drops mid-event (2026-12-15, 10:55; Never back BUILT 11:05, Back in NOT BUILT)
- Never back: a step waiting on one missing player gets a host button to finish it for them (Open their buff, Open their scroll for a Shot in the Dark only, Count now). An idol or advantage is never played for anyone.
- Back in (after Friday): a returner goes where they should be and is asked only what is still open; settled things are dropped, not stacked. Last words are the one thing kept for next login.
- Strict in games (2026-12-15, 11:49): a challenge game, fire-making or a journey dig never pauses or waits for a dropped player; the rest play on, and a dropped fire racer loses. Votes are not games: the booth rule stands.  A remaining fire racer must still finish to win; no exceptions (a solo journey too) until Tom talks to the host.
