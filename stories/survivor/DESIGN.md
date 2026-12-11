# Survivor-style online reality game: the concept (Tom)

**The rules that stand today, one line each, are in `RULES.md`. Look there first. This page is the history, in Tom's words, and wins if the two disagree.**

**Status: a vision, plus one small playable sketch.** Tom is talking the idea through and this page keeps
it on record. Tom's own points are written plainly. Anything marked *(Claude's note)* is a suggestion he
has not confirmed. What is actually built is listed under "What is built" just below; everything else on
this page is vision.

## Index: where to look on this page

This page is long (over 4,000 lines). Do not read it whole: search it. The headings, top to bottom:

| Looking for | Search for this heading |
|---|---|
| What the game is, the two sides, a round | `## What it is`, `## Two sides`, `## One round`, `## The parts` |
| The open world and the real set | `## Open world, all in`, `## The real set is the main world`, `## The game scale` |
| The schedule, day and night | `## The schedule`, `## Day and night` |
| The boat, the host's loop | `## The boat`, `## The host demo loop` |
| Hands, legs, how people move | `## Added in sketch 5`, `## How people move` |
| Discord, calls, messages | `## Discord: only in the background`, `## Notifications` |
| The rulebook to encode | `## The rulebook` |
| The first long voice call | `## The morning drive` |
| The name and emblem | `## The name and the emblem` |
| **Every decision since, by date** | `## Decision log`, then `### 2026-12-09` (or any date). Each entry's heading ends with what it is: A DECISION, LOGGED, NOT BUILT, BUILT |

Other pages, each the one place for its subject: `RULES.md` (the rules that stand), `HANDOFF.md` (start here in a fresh chat), `OBJECTIVES.md` (what the game is for), `DRAWERS.md` (how the code is laid out), `NEXT_BUILD.md` (the build order), `ECONOMY_SWEEP.md` and `SEASON_PLAN.md` (the numbers), `RESEARCH_MILESTONES.md` (the show's own days).

## Open world, all in (Tom, 2026-12-02)

Tom: "I think for now I want the hand drawn camp and stuff removed. Archive it of course as an alternate method.
... I'm going open world all in."

**The game is one open world now: the real set.** The four hand-drawn rooms (Camp, Jungle, Hidden Clearing, Beach)
and the old test island are out of the game and off the host's page.

- **Archived, not lost.** The whole thing as it last worked is the branch `archive/survivor-hand-drawn-rooms` on
  GitHub (a frozen copy of `main` from just before). To look at it or bring a piece back, open that branch.
- **Sections below that describe the rooms or the test island are history now.** That means sketches 1 to 4,
  "The chart, cleaned", "Rooms and exploring", and anything that says `?set=0`, `island_chart.js` or
  `tools/survivor_chart.js` (both files are deleted on `main`). They are left as written so the story of how we got
  here is still readable.
- **Sleeping mat:** laid on any clear ground on the set (menu, SLEEPING MAT). You wake on it. *(Claude's call for
  now: the rule "only in your own camp" waits until the camp bounds are tightened, because some camp beaches lie
  outside their drawn area today.)*
- **The host and crew you could talk to in the old camp are gone.** The host and cast you meet in the world are the
  real ones the host's page puts there once a season begins. *(Claude told Tom these two would move to a camp
  beach; they were only there to talk about the old idol hunt, so they were dropped instead. Say if you want them
  back.)*
- **The old idol hunt is gone** (tree mail, the flowered bush, the old tree). The host hides idols anywhere, as
  before. The goal line now asks you to lay your mat, then to explore.
- **No signpost and no door** on the first beach. A new game still begins on Tavua's north-east camp beach.
- **Host's page:** one map. "Camp area" and "Camp gate" are gone; the red dot before a season says "Start". MAYA,
  DEV and LU (the pretend people of the old rooms) are gone; the cast appears when a season begins.
- **Old saved games:** a save made in one of the old rooms opens on the first beach. A mat, a backpack or things
  left in those rooms are dropped from the save.
- **Dev Room:** the Map Table lists no maps for Survivor now, because the set is grown from data, not drawn by
  hand. *(For Tyler to know; nothing in the Dev Room was changed.)*
- **Left in the code on purpose:** `world.js` still has lines that begin "if the real set" from when it grew two
  islands. They do no harm and can be tidied later.
- Files: `data.js`, `world.js`, `story_hooks.js`, `story_screens.js`, `crew.js`, `survivor.html`,
  `survivor_crew.html`, `tools/survivor_set_chart.js` (so `set_chart.js`), `dialog_labels.json`. No `src/` change.

## What is built: sketch 1, "the idol hunt" (2026-11-30)

`survivor.html`, listed in the menu as **Survivor: Test Island**. It is a test area, top-down, one player.

In it:
- Four rooms: camp, the jungle, a hidden clearing, the beach. You walk between them.
- Tree mail with a clue.
- A secret way: one bush in a row is not like the others. Three shakes and it parts.
- An idol up an old tree: three shakes and it drops. Nothing is found by bumping into it, and the three
  shakes have to be on the same thing, one after another.
- The backpack as a thing in the world: you carry it (on your back, since sketch 2), set it down from the
  menu, pick it up again. What you find only goes in if it is with you.
- A taste of camp life: shake a palm for a coconut, pull bamboo.
- A host and a crew member at camp who say what this is.

Not in it: other players, the production screens, Discord, chat, voice, tribal council, challenges,
swimming, the rocks, day and night, crafting. Those are all still vision.

## Added in sketch 2 (2026-11-30): angles, the pack on your back, things that fall

Tom asked for four things after walking round sketch 1.

- **Angles in the look.** Trails fork and run on a slant, the shore cuts across the beach as a bay, the
  corners of every room are cut, the rocks have cut corners. It is done with tiles cut corner to corner,
  half one ground and half another (`G.angleTile`, a shared helper any story can use). Half jungle and
  half rock block the way. Half shallow water you can wade into.
- **Walking on a slant.** Two arrow keys at once, or the stick at 45 degrees. Eight ways in all. It is
  still tile by tile, so everything in the world still works by tiles. See "How people move" below.
- **The backpack is on your back.** You see all of it from behind, its side from the side, the straps
  from the front. Set it down and it is off your back and on the ground.
- **Things fall to the ground.** A coconut shaken loose drops out of the palm, bounces once and lies on
  the sand near the tree. So does a bamboo cane, and so does the idol. *(Changed in sketch 5: a thing on the
  ground is in the way until you face it and pick it up. It was: walk over a thing to collect it.)* It goes into the backpack only if the backpack is with you;
  otherwise it stays where it lies. What lies on the ground is kept in the save.

## Added in sketch 3 (2026-11-30): the crew view mock-up, and sleeping mats

**The crew view** (`survivor_crew.html`, the GAME + CREW button on the menu page; code in `crew.js`). Tom asked
for a mock-up of the host and production side. It is a plain phone-app page, not 8-bit, with the real 8-bit
map inside it, as decided earlier.

**One page, both sides (Tom, 2026-11-30).** The page shows the game and the crew view together, because it
is the demo for somebody Tom wants as host: he has to see, from the host's seat, that the system is good.
The game plays on the left, the crew's map and controls are on the right, and a switch at the top shows
Both, only the Game, or only the Crew side (the Crew side alone is how a host would really use it). On a
phone it shows one side at a time. The keyboard always plays the game. A short "Try it in a minute" card
walks a first-time host through hiding an idol and finding it.

- **One map of the whole island.** The four rooms are laid out as one island. Drag to move, pinch or use
  the wheel to zoom, `+`, `-` and `All` buttons, and a button for each room. The page itself never zooms.
- **A catalog to place from**: bush, fern, rock, log, sand mound. Pick one, tap the map, it is there.
- **Hide something inside**: an idol, an advantage, a note (the crew types what it says) or a coconut, and
  how many shakes it takes to find. You can also tap a bush that is already part of the map and hide
  something in that.
- **A list of everything placed**, saying what is hidden where and whether it has been found, and by whom.
- **Where everybody is.** Each player shows on the map with a name and a short trail of where they have
  just been. Tap `Follow` and the map stays on them.
- **Sleeping mats** show on the map and in a list.

What is real in the mock-up: the map and pictures are the game's own. What the crew places appears in the
game straight away, can be shaken out there, falls to the ground and is collected. The crew view sees it
was found. The real player's place, steps, set-down backpack and mat show live.

What is pretend: MAYA, DEV and LU walk about by themselves so the map has people on it. And there is no
server yet, so the game and the crew view only talk **inside one browser on one computer** (on the one
page, or in two tabs). The crew's list is not kept secret from the player's device, as it must be in the
real game.

*(Claude's note)* The next step that makes it real across devices (play on a phone, watch on a laptop) is
to carry the same messages through the shared room the Dev Room already uses. That needs Tyler's say, as
it is his database.

**Sleeping mats** (in the game). Every player has a mat. `MENU > SLEEPING MAT` lays it on the clear spot
you face, anywhere in camp, and moves it later. When you come back to the game you wake on it. With more
players it is where your character appears when you join.

**On a phone: Player and Host, the whole screen each (Tom, 2026-12-01).** The host must be able to run it
from his phone and flip between the two sides without a computer. On a phone the page has no header and no
labels: one bar, always in the same place (along the bottom when the phone is upright, down the left when
it is sideways), with two buttons, **Player** and **Host**, and a dot that is green while the game is live.
- **Player** is the game alone, on its little console, exactly as a player sees it. The game keeps running
  while the host looks at the other side.
- **Host** is the map as the screen, like a phone map, with the panel as a sheet over it: drag the grip, or
  tap it, for small, half or tall. Sideways, the map and the panel sit side by side.
- While the host types, the sheet moves to the top half so the phone's keyboard does not cover it.
  *(Tested in a phone-size browser only. Not yet tried on a real phone.)*
- The Cast tab has **Put the player somewhere** (at camp, on the big island), because a phone has no strip
  above the game. It also lists what the real player holds.
On a computer the switch reads Both, Player, Host.

**An idol or an advantage has a type, a name and words (Tom, 2026-12-01).** When the host hides one, he
picks its type from a list taken from "The rulebook" below (extra vote, steal a vote, idol nullifier and so
on), which fills in a name and what it does. He can change both, or pick **My own** and type them. The
player who finds it reads the name and the words on a parchment in the game, and the backpack keeps them.
The Hidden tab and the Cast tab show the name. A note still has one line of text. The list is in `crew.js`
(`PRESETS`). *(Claude chose that the finder reads the words; Tom to confirm.)*

## The schedule (Tom, 2026-12-01)

Tom: the show's real rules, order of events and pacing should be baked in, so the host can lay out a season
simply and have it play out as he wants. Which day is the challenge, which day is the journey. ORGs often
run for one weekend, so he picks the number of days. The show's long and short seasons **inform the
choices and the defaults; they are not offered as "eras"**. He must be able to change it on the fly, because
people drop out and plans change. Players get a schedule too, with no spoilers, because real people have
real calendars.

**Built as a mock-up** (the **Schedule** tab on the host side; rules in `schedule.js`, checked by
`node tools/check_survivor_schedule.js`). Nothing in the game runs from it yet: it is what the host sets
and what players read.

- **The host says:** how many real days, how many players, how many reach the end (2 or 3), the start
  date, the hours of play, how a round's challenges go (reward and immunity in one, one of each, or
  immunity only), and whether the season has journeys, a tribe swap, an auction, fire-making at four.
- **It lays out the whole season**, paced the way the show paces one. A round ends in a tribal council and
  one player goes, so there is one round for each player who does not reach the end. In a round: tree mail,
  the challenge or challenges, time at camp, tribal council. The swap comes about a third of the way to the
  merge; the merge comes with about six in ten of the cast left, and the jury starts there; journeys fall
  in early rounds and one after the merge; an auction comes the round after the merge. The last day ends
  with the final immunity challenge, fire-making or a last vote, the final tribal council and the votes.
- **Rounds are spread over the days.** A weekend packs several rounds into a day; two weeks gives about one
  a day; more days than rounds leaves quiet camp days between. It warns when a day is too fast.
- **Then it is his to shift.** Tap any event: change what it is (from the full list of real events), its
  time, its day, his own note, and how players see it. Add or remove events on any day.
- **Someone dropped.** Say how many are left and from which day: the days before stay exactly as they are,
  and the rest is laid out again for who is left. A swap, merge or auction already done is not planned twice.
- **What players see** (SCHEDULE in the game's menu): the same days and times with the surprises left out.
  A swap, a merge or an auction says only "Everyone to the beach"; a journey looks like tree mail;
  fire-making looks like a tribal council; nobody sees how many are left. The host can set any single event
  to shown, hinted or hidden.

**The games (Tom, 2026-12-01: the host needs a way to see the games there are to play).** The host side has
a **Games** tab: every challenge on offer, with its kind (endurance, race, puzzle, memory, skill, quiz, luck,
duel), who plays, how long, where it fits, and whether it is built. On a challenge in the Schedule tab the
host chooses **Which game**; players are never told. The one list is `games.js`. **It is a starter list
drafted by Claude from the kinds of challenge the show keeps coming back to, plus Tom's cups game and the
lab's own four-in-a-row. None is built for the island. Tom is planning the real games** and this list is
his to replace.

**Still to decide or build** *(Claude's notes)*: times are in the host's clock, and a cast spread over the
world needs each player's own time; the schedule should drive the game (open the challenge, call tribal,
turn the sky to night, which is one of the day-and-night settings above); notices to players when it
changes; a double tribal, a rock draw, or a returning player are done by hand for now.

## Added in sketch 4 (2026-11-30): the big island

Tom gave a small pixel map of a real island in Fiji as the **core inspiration for the map**, and said what
he is after: an open world in the style of the big online games, with the feeling of scale of a city
sandbox game, made for exploring, paced so that distance takes real time. It is still built from rooms.

- **The chart.** His picture is in the repo as text, one character a square (`island_chart.js`). No image
  file. It was cleaned on 2026-12-01: see "The chart, cleaned" below.
- **The island is grown from the chart** (`world.js`). Every square of the chart becomes 24 by 24 tiles of
  country. The shore follows the chart's coastline, with a wide beach, wet sand, shallows and deep water, and
  it runs on a slant where it turns. Roads become tracks you can follow. Inland there is open grass, trees,
  bushes, bamboo, thick jungle you must go round, marsh with ponds, meadows, and villages of huts.
- **Nothing is stored.** Any tile is worked out from where it is, so the same place always looks the same.
- **No room changes to see.** The rooms overlap by more than half a screen. When you leave the middle of one,
  the game carries on in the next at the same spot, and the screen does not change. It plays as one open
  world. A test checks that the view is tile for tile the same at every change.
- **How big.** About 2,950 tiles from west to east: roughly eight minutes at a walk, five at a run, and
  about half an hour to walk right round the shore. One number in `world.js` (`K`) sets this.
- **Getting there.** Walk west along the hand-made beach. You come out on the south shore by a signpost;
  the track beside it leads back to camp.
- **ISLAND MAP** in the menu shows the chart, where camp is and where you are. Parts of the island have
  names that show as you cross into them.
- Palms out there give coconuts, bamboo gives canes, and the backpack can be set down anywhere. All of it
  is remembered by its place on the whole island.

**The host's side of the big island (Tom, 2026-11-30: "there needs to be a way to go there as the host").**
- Two buttons over the game, "Host: put the player at Camp / Big island", move the player without the walk.
- The crew map has a second map, **Big island**: the whole island like a phone map. Far out it shows the
  chart; as you zoom in, the real ground fills in, down to single tiles.
- The player shows on it, live, wherever he is out there, and Follow keeps the map on him.
- The host can place things and hide prizes anywhere on the island (zoom in first), and can tap a clear
  spot and choose "Move the player here".

**The sea (Tom: "make the water around the coast look better").** From the sand out: a line of foam, clear
shallows, a teal lagoon too deep to wade with coral reef in patches, a line of breakers along the outer
edge, then deep water. The sea tiles have two pictures each and the game flips between them, so the water
moves a little.

**Plants (Tom: "make sure the wild plant life is native to the island region").** Every wild plant out
there is one that grows in Fiji:
- Checked against sources on 2026-11-30: **vau** (beach hibiscus, the bushes), **vadra** (pandanus, on the
  sand), **mangroves** (dogo and tiri, standing in the shallows along some shores), **bitu** (Fiji's own
  bamboo), **dakua** (the Fiji kauri, the tall inland tree).
- From general knowledge, not checked the same way: coconut palms (on these shores since before anyone
  wrote it down), tree ferns (balabala), beach morning glory (the pink and purple flower patches), and
  sedge in the marshes.
- Added 2026-12-01 for the dry west, checked by web search: **nokonoko** (the beach she-oak, Casuarina
  equisetifolia; sources list Fiji in its native range and give nokonoko as its Fijian name) and the tall
  reed of the grassland (Pacific Island silvergrass, Miscanthus floridulus, native to the Pacific islands).
  The reed is called gasau in the code. *(That Fijian name is from memory, not checked.)*
- Not used on purpose: tagimoucia, Fiji's famous flower, because it grows wild only on other islands of
  the group, not on one shaped like this.

Not built yet: no other players out there. No swimming, so the lagoon, the reef and the small islands off
the coast cannot be reached. Huts cannot be entered. The pretend players stay in the camp rooms.

*(Claude's notes)* This settles "Map size and scale" below in favour of a big open island. The natural
next steps: camp should sit on the island itself, not in a separate set of rooms; and set pieces (tribal
council, a challenge field) can be hand-made rooms placed on the chart.

## The chart, cleaned (Tom, 2026-12-01)

Tom: the chart came from a screenshot of a web map, so it carried that map's leftovers (label text and
shading turned into odd roads, "wetland" and bars of built ground). He asked for an artistic pass: keep
the island, look up its real lie of the land, and take creative liberty with the plants there are.

The island is **Viti Levu**, Fiji's main island. What the chart now holds:

- **The coastline is still Tom's**, tidied: no stray specks, no sea shut inside the land, no one-square
  spikes. Three real small islands near it are drawn whole instead of as specks (Beqa to the south, Ovalau
  to the east, one of the Mamanucas to the west). You cannot walk to them yet.
- **Highlands down the middle**, running north to south. They catch the rain, so the island has two sides:
  **rainforest to the east and south-east**, **dry grassland to the west** (the Fijians call it talasiga,
  "sunburnt land"). Open lowland runs all round the coast.
- **Four rivers** rise in the middle and run out to the sea: the Rewa (east), the Sigatoka (south-west),
  the Ba (north-west) and the Navua (south). A river is too deep to cross except where a track goes over
  it or a bar of wet sand lies across.
- **Mangrove deltas** where the Rewa and the Ba meet the sea, and smaller ones at Nadi bay and the Navua.
- **The dunes** at the mouth of the Sigatoka. **A lake** high in the hills (Monasavu).
- **One road right round the coast**, a few squares in from the shore, as the real one runs; a track over
  the top past the lake; a track up the Sigatoka valley.
- **Villages where the real towns are** (twelve of them, one in the hills), with lanes and grass between
  the houses. Flower meadows in four valleys. The standing stone is on the high track.
- **Camp is where it was**: the signpost on the south shore.

New ground and plants, all in code: a crag (bare rock, blocks the way), the tall reed of the dry west (you
walk through it), and the nokonoko tree. Parts of the island are named as you cross into them: THE
HIGHLANDS, THE RAINFOREST, THE SUNBURNT LAND, THE MANGROVES, THE DUNES, THE LAKE, and the coasts (THE CORAL
COAST and THE SUN COAST are what those shores are really called).

**How to change it.** `tools/survivor_chart.js` draws the chart from its own coastline and short lists of
rivers, towns and tracks. Change a list, run `node tools/survivor_chart.js`, and the island follows. Do not
edit `island_chart.js` by hand. `world.js` grows the country from the chart.

**Checked.** Walking out from the camp gate reaches 92.6% of all open ground, every village, the stone,
the lake, the dunes and every meadow. What it does not reach is the three small islands and some pockets
shut in by thick jungle. Neighbouring rooms agree tile for tile. Both views.

**Not real geography, on purpose:** the scale, exactly where each track runs, the size of the lake and the
dunes, and the names of nothing but the coasts. It is an island like Viti Levu, not a map of it.

**Where it was looked up** (2026-12-01): Britannica, "Fiji: Land" and "Viti Levu" (rivers rise in the
central mountains; the range splits a wet south-east from a dry north-west; plains in the west, north-west
and south-east); Wikipedia, "Viti Levu", "Mount Tomanivi", "Fiji tropical dry forests" (talasiga); SPREP,
Fiji country chapter (mangroves at the mouths of the Ba, Rewa and Nadi rivers); FAO forestry notes on Fiji
(casuarina stands, the Sigatoka coast); Rough Guides, East Viti Levu (the road past Monasavu and Tomanivi).

## Tom's set map: the show's real set (2026-12-01)

Tom made a page, "Survivor: Fiji Set Map", from his own research: the real filming islands (Mana, Tavua,
Monuriki, Monu, Yadua and their neighbours), where the camps, challenge sites and Tribal Council are, how
big everything is, a typical camp layout, and the sources. The host side links to it (**Set map** on the
map's row of buttons). It is his page on claude.ai, so it opens for him; **anyone else needs him to share it.**

What it tells us that the game does not do yet *(Claude's notes, nothing decided)*:
- The show's set is the **small Mamanuca islands**, not the big island the game has. The game's big island
  is Viti Levu, the mainland, about 30 km east of the set on Tom's map.
- Mana is the hub (challenge field, challenge beach, reef, Tribal Council, crew). Camps are on other
  islands: two on Tavua with jungle between them, one on Monuriki. Every trip is by boat.
- A camp has fixed pieces: the well, tree mail, the shelter and fire, a med box, a boat landing, and an OFF
  LIMITS sign with the crew's camera camp behind it. The tribe's area is a beach between two rocky points.
Tom then said the game should follow this map and be as accurate as it can be, and asked for research to
fill its blanks. That research, with every source and how far to trust it, is in `SET_RESEARCH.md`.
The real shorelines are in `set_outlines.json`, and the patch of ground for each set and arena (camps, camera
camps, boat landings, Tribal Council, challenge field, beach and reef, the twist islands) is in
`set_zones.json`, each with how far to trust it. Those two files are the one place for them.
Tom chose to link it for now (2026-12-01). Rebuilding camp from it, or making these islands the world, are
open.

## Two views: top-down and iso (2026-11-30)

`MENU > VIEW` flips the whole game between top-down and iso while you play, camp rooms and big island alike.
It is the engine's new iso view (shared `DESIGN.md`, "Two views"). Survivor tells the engine which tiles
stand up (trees, palms, bushes, the signpost, mangroves) and which are blocks (thick jungle, the shelter).
The choice is kept in the save. The crew map stays a plan from above.

## The real set, blocked out (Tom, 2026-12-01)

**What the open world is for (Tom):**
- The open world is the **sets**: for exploring, and as the stage for **cut-scene animations**.
- **Challenges are mostly little mini-games in their own separate worlds.** They do not need to happen on the
  open map.
- **Idol hunting happens in the player's area, where the camp is.**
- Tom wants the **whole set blocked out so he can explore all of it**. When real players are there the island
  will be more curated: they see less of it.
- ~~All the water is real, with the true gaps between the islands. Nothing is squeezed.~~ **Replaced by Tom,
  2026-12-01:** the sea shrinks too. See "The game scale" below. The true gaps stay in the base truth.

**Scale:** ~~one tile is one metre~~ **Replaced by Tom, 2026-12-01: the game world is not one to one any more.**
See "The game scale" below. One tile to one metre is now only the base truth (`set_world.json`: 19,098 by 21,456
tiles since Malolo was added; 12,520 by 12,608 before; Mana 2,572 tiles long). The game is built from it by the scale file.

**How to see it:** open `survivor.html`. ~~Only with `?set=1`.~~ **Changed by Tom, 2026-12-01: the real set is the
world the game opens on.** The old test island is still there at `survivor.html?set=0`. Each keeps its own save.
See "The real set is the main world" below.

**What is there now:**
- Six islands in their real shapes and places: Mana, Tavua, Monuriki, Monu, Yanuya, Yadua, and the sandbank.
  **And Malolo (2026-12-03), the jury's island:** Ponderosa on its west tip; the rest of it is closed. See the log.
- Beach, lagoon and sea round each. Inside: forest, grass, rocky hill, in broad strokes from the pictures.
- Every zone from `set_zones.json` is on the ground, and its name shows as you walk into it.
  Buildings stand where the resort and the villages are. Built pads and the airstrip are bare ground. Tribal
  Council and the Sanctuary are flower meadow for now. Piers are spits with a track.
- You begin on the beach at Tavua's north-east camp. The signpost there leads to the hand-made camp rooms.
- **MENU, then BOAT:** pick any of 13 beaches and be set down on it. This is a stand-in for the boat ride.
- **MENU, then SET MAP:** the whole set, and where you are.

**Not built:** the sets themselves, fences and signs (a boundary is only a name so far), boats on the water,
cut scenes, other players. You cannot swim. The sea is crossed in the boat you ride, or with the BOAT menu
(see "The boat" below).

**Where it comes from, in order.** Change the first; run the tools; never edit the later ones by hand.
1. **Base truth** (real, one tile to one metre): `SET_RESEARCH.md`, `set_zones.json`, `set_outlines.json`,
   `set_heights.json`, `set_trails.json`, and the same in tiles, `set_world.json`. The tools that make them are in
   `tools/survivor_set/` (Python).
2. **The scale file** `set_scale.json` and **the hand-made layer** `set_handmade.json` (both ours to change).
3. **The game world** `set_game.json`, built from 1 and 2 by `tools/survivor_set/build_game.py`.
4. The chart the top-down game reads, `set_chart.js`, and the isometric piece, `iso/iso_patch.js`: both drawn
   from `set_game.json`.
5. `world.js` grows the chart into tiles, as it does for the test island.

One command does steps 3 and 4 and runs the checks: `tools/survivor_set/rebuild_game.sh`. See "The game scale".

## The game scale (Tom, 2026-12-01)

**Tom's decisions, in his words:**
1. The game world is NOT one to one any more. It is a game. Shrink the islands so the world is still big for a
   Game Boy screen, with plenty to explore, but not the endless real-island feeling.
2. Keep each island's real shape, and keep everything located where it really is.
3. Zones (camps, Tribal Council, challenge areas, twist beaches) stay somewhat in proportion but become bigger
   relative to the island, so they are not tiny dots far apart.
4. Each island gets its own scale. Small islands like Yadua should shrink little or not at all.
5. The sea shrinks roughly in proportion too, but keep a good amount of ocean between islands so each one sits
   clearly on its own when the map is zoomed out. This REPLACES the earlier rule that all the water is real with
   the true gaps.
6. Starting point: Mana at about half, roughly three and a half minutes to walk across. Tom is not sure of the
   number. He wants to walk it and then adjust, so scale must be easy to change.
7. Heights: take liberties. Hills and mountains can be shorter, softer or reshaped. Priority is function,
   smoothness and workability. Players must be able to get where they need to go.
8. Trails: use the real trails where maps show them. Where there are none, make them (a switchback or a spiral
   up a hill), marked as our call.
9. The base truth stays accurate and untouched by any of this. If new research updates it, there must be a
   clean pipeline so the game maps, top-down and isometric, update to match.
10. Every liberty is marked, so we always know what is real and what is our call.

**What these replace or change** *(Claude's check against earlier decisions)*:
- "One tile is one metre" (this file, the real set). Now true of the base truth only.
- "All the water is real, with the true gaps." Replaced by decision 5.
- "Paced so that distance takes real time" (sketch 4, and the decision log of 2026-11-30). Softened: the world is
  still big and walking still costs time, but an island is no longer a real-time walk. The reason behind the old
  line still stands: slipping away to search should cost time and be noticed. Tom to judge by walking it.
- The camp walk limit (95 m into the trees) and the no-boat line (1 nautical mile) were real distances. In the
  game they shrink with the island and the sea. The real numbers stay in `set_zones.json`.
- The isometric test used true heights. It now uses the game's hills.
- `set_chart.js` used to be drawn from `set_world.json`. It is now drawn from `set_game.json`.

**How it is done** *(Claude's choices, checked against how open-world games shrink real places: keep the
landmarks and their order, shrink the empty ground between them, let hills stand in for mountains)*:
- Each island shrinks evenly about its own middle, so its shape is kept.
- A set (camp, Tribal Council, challenge area, twist beach, pier) shrinks less than its island, about its own
  real spot. It never grows past its real size. It stays on the ground: where the sea or a neighbour is in the
  way, it grows along what is free. The big grounds (the closed side, base camp, villages, bush) keep true
  proportion, so the fence stays where it really is.
- The islands move closer together, then any two that end up too close are pushed apart.
- Hills shrink with the island, are lowered by a "hills" number and blurred. Heights are in tiles; one step is
  half a tile.
- Trails: real ones keep their real line. Ours are routed by the easiest way on foot, so a steep hill makes a
  switchback. Every trail is cut into the hill so it is never too steep to walk.
- Things sized for a person have a floor in tiles: beach width, paths, piers, a camp clearing.

**The numbers** are in one place only: `stories/survivor/set_scale.json`. It is written to be read and changed by
hand. Nothing else holds a scale number. *(Single source of truth: do not copy the numbers here.)*

**The hand-made layer** is `stories/survivor/set_handmade.json`: our trails, rocks, a ledge, a cliff, and where
the boat sets you down. Each is pinned to a zone, a real spot or a peak, never to tile numbers, so a rebuild or a
change of scale keeps it in the right place. Everything in it is our call.

**What is real and what is ours.** `set_game.json` says so for every part: `liberties` lists what the build
changes; every trail has `real: true` or `false`; every zone says how much bigger it is than true proportion and
how much of its goal it reached; `crowded` lists zones that could not grow fully. Real trails and what we made
up are also listed in `SET_RESEARCH.md`, section 15.

**The checks**, run by script on every rebuild (the build fails if one does):
- No two zones that are apart in real life overlap. No zone that is on land in real life falls in the sea.
- Every zone can be reached on foot from a landing on its island, two ways: over flat ground (the top-down
  game), and with hills where each step is at most one level up or down (the isometric rule).
- The walk time across each island is written out.

**To change the scale:** edit a number in `set_scale.json`, run `tools/survivor_set/rebuild_game.sh`, open
`survivor.html?set=1` and `survivor_iso.html`. To see pictures: `python3 tools/survivor_set/game_view.py <folder>`.

**Not built / known soft spots:**
- The top-down game draws trails as tracks, but not the rocks, ledge or cliff, and it has no hills.
- Monuriki is small, so at one and a half times the sets cover about two thirds of it.
- One footway OpenStreetMap maps on Mana's south shore is a jetty over the water.

## The real set is the main world (Tom, 2026-12-01)

**Tom's belief, checked in the code:** the old test island (the Fiji pixel map world) was barely attached, so
swapping it for the real island cluster changes nothing that matters. **He was right.** The world code, the host
and crew map, hiding things, "put the player somewhere", the camp gate, the menus and the set map all read
whichever chart they are given. Nothing needed real work.

**Decided (Tom):** the top-down 8-bit game is the game being pitched. The isometric version is a side project in
parallel. Top-down comes first.

**Built:**
- `survivor.html` opens on the real set. `survivor.html?set=0` gives the old test island (and
  `survivor_crew.html?set=0` gives it to both sides). Nothing was deleted.
- The host page says "the set" instead of "the big island". The title says FIJI: THE SET.
- The things placed by hand (`set_handmade.json`) now show in top-down: rocks, the crag (a rock face you cannot
  cross) and the ledge (a patch of trodden ground with rocks at its rim).
- The hand-made camp rooms (torch, jungle, beach) stay attached at the signpost on Tavua's north-east camp beach.

**Shelved with the test island (kept behind the switch):** its four rivers, the lake, mangrove deltas, dunes, the
coast track, the standing stone, and the cleanup of that chart. The code that draws rivers, mangroves and
villages is in `world.js` and works on any chart; villages are already used on Mana and Tavua. The standing stone
and the lake have no real counterpart on the set.

**Saves:** a game saved on the test island does not carry over. The real set starts fresh.

### The map, cleaned (Tom, 2026-12-01)

**Tom, after walking it:** the map needs to be fixed. A lot of nonsense bush placement. A lot of blocked-out
nonsense left over from blocking things out and building boundaries and barriers.

**What was wrong, and what was done:**
- **Zones were painted onto the ground** as blocks: solid jungle for a camera camp, a square of meadow for Tribal
  Council, sand for a pad, a grid of bare lanes for base camp and the villages (their houses never fitted), a ring
  of stones at each gate. **A zone now only gives a place its name.** The ground under it is the island's own.
  Kept: the airstrip is bare ground, the sandbank is land in the sea. (A camp was kept as open lowland at first;
  that was the last of the giant blocks and went the same day: see the next section.)
- **Trails were six tiles wide and stair-stepped**, because a square of the chart is six tiles. Trails and piers
  now go to the game as lines and are laid as footpaths: a trail two tiles wide, a pier three, out over the water.
- **Single trees and bushes were sprinkled evenly** over all the grass. On the real set they first stood in groves
  with open ground between; now they stand where they really are (next section). (The old test island is unchanged.)

**Not built:** the sets themselves (Tribal Council, the pads, the Sanctuary), the buildings of base camp and the
villages, fences, gates and signs. Until they are drawn those places are open ground with a name.

### The ground is the real ground (Tom, 2026-12-01)

**Tom:** "I'd rather you actually use the topography and the zoning of the types of plants and the actual trails
and everything, and not have those giant grids or whatever. Do as much research as you can on the actual plant
placement and topography."

**What that means in the game:**
- **Every square of country is what really grows there.** `set_cover.json` (base truth, made by
  `tools/survivor_set/cover.py` from satellite pictures) says forest, scrub, green grass, dry grass, rock, sand or
  built for every 6 metres of every island. The chart is drawn from it. The hand-written rules ("Tavua: forest in
  the south") are gone.
- **Nothing is sprinkled by chance over an island.** Trees stand where the picture shows trees. Open grass is
  open. The groves of the first clean-up are gone too: they were still invented. Dice only choose which tile inside
  a wood holds a trunk.
- **A wood can always be walked through**, slowly. It is thin at its edge and close inside. The trails are the
  quick way.
- **Along the back of a beach** the trees are coconut palms and pandanus (the coastal strand).
- **The giant blocks were the camps.** A camp zone used to repaint its whole area as lawn. It no longer does: a
  zone only names a place. Kept: the airstrip is bare ground and the sandbank is land in the sea.
- **Rock faces** are where the height data says the open ground is steeper than 33 degrees.
- **Trails** are unchanged: the 43 real ones and our 16 made ones, as thin footpaths.
- **One source:** the cover is defined once, in `set_cover.json`. What the plants are, the sources and how far to
  trust the reading: `SET_RESEARCH.md`, section 16.

**A level of simplifying (Tom, 2026-12-01: "can you do a level of simplifying?").** The picture is read dot by
dot, which is truer than a game map wants. So the game's copy is cleaned: each square takes the commonest cover
within two squares of it, and any wood, clearing or rock patch under 36 squares is folded into what surrounds it.
Both numbers are in `set_scale.json` under `cover` (0 and 0 gives the raw reading back). The base truth is not
touched. The tree in scrub is now the casuarina, because broken dry forest becomes casuarina savanna
(`SET_RESEARCH.md`, 16).

**Softer shapes (Tom, 2026-12-01):** "i like that its a bit crisper like a minecraft world ... id like for the shape
to be a little softer ... and no HARD lines per se except for the actual bounds of the rooms aka the areas."
A tile now weighs the nine chart squares round it and takes the heaviest kind, so the edge of a wood runs as a
curve, not in 6-tile stair steps. Shapes are not moved. The only ruled lines left are meant to be the bounds of the
areas (the zones); **those bounds are not drawn yet**, so today there are none.

**Smart zoom on the host's map (Tom, 2026-12-01):** "when i zoom out the average type of plant life sorta zooms
out too so it seems easier ... same with avatars ... make sure the sprite stays visible as you go out."
- **Far out, the map shows the KIND of country**, in flat colour (forest, scrub, green grass, dry grass, rock, sand),
  not shrunken trees. The real tiles come in once a tile is 6 px wide. This is how phone maps do it.
- **Trails are drawn over the flat colour**, so they never vanish.
- **A person never shrinks below 18 px.** Far out they stand taller than the land, like a pin. A whole tribe is
  still one badge.
- **The hard bounds of every area are drawn in red, in Setup only** (Tom: "show me with those red lines the HARD
  BOUNDS of every area. then we can start refining them"). All 44 areas from the research (`set_zones.json`). The
  Control room does not show them. Next, in Tom's words: "then we will construct the buildings and everything
  needed for each area to have set pieces." Not started.
- Fixed with it: scrub and dry grass had no colour on the far-out map since the cover went in.

**The plants, drawn again (Tom, 2026-12-01: "one more pass at the plant life using more accurate pixel art, making
less mistakes").** Mistakes fixed: palms and pandanus inside a wood stood on squares of sand (they now have a grass
version); tree ferns grew in the dry forest (they belong to wet forest: gone from the real set); inland rock was the
pale beach boulder (now dark volcanic rock on bare ground); the casuarina was a solid blob (now a thin trunk with an
open, hanging crown). New: vao under the trees, a leaf-dropping dry-forest tree (a fifth of the canopy), and
leucaena thicket along the wood's edge and in scrub. Leucaena (vaivai) is not native to Fiji, and the earlier rule was "only plants
native to Fiji". **Tom settled it (2026-12-01): "im fine with a bit of creative liberty with plant life that is
invasive etc. or other plants that are not native but common none the less."** So the rule is now: plants that
really grow there, native or not. Tiles: `story_art.js` (Pg Vg Tv Tb Tl rk, and N redrawn).

**Hold to walk (Tom, 2026-12-01):** "press and hold around the character who seems to stay mostly centered in the
screen and he just follows the direction as i move around him. no circle or indicator. just the functionality."
Built, Survivor only, in `data.js` (no engine change: it uses `G.input.press`, `G.pickTile`, `G.goTo`). Press and
hold on the game screen: the hero walks toward the finger, eight ways, and turns as it slides round him. Right on
him he stands still. **Our call, not asked for:** far from him (over 50 dots) he runs. A quick tap still runs him to
the spot. Nothing is drawn. The numbers are at the top of the block. For every story it would be an engine change
(Tyler).

**The host's map screen, tidied (Tom, 2026-12-01). Wanted, NOT built.**
Tom: "that little drop down menu thing to show the schedule and all that stuff, those are like the rule sets for
the game. I don't think that needs to be so prominent in the map area. I think if anything, in the map area, that
should be like specifically the controls for planting idols and all that stuff, like more prominent ... because I
haven't even really noticed where they are, and then have the rule set for the game be kind of in its own little
area in the menu somewhere, like a menu button, just a cleaner UI." And: "the slide down doesn't need to be
persistent."
- The map screen is for acting on the map: hiding idols and advantages comes forward.
- Rules, schedule and games move behind a menu button, on their own page. The sheet no longer sits over the map.
- This changes "Two modes: Setup and the Control room": Setup stops being a sheet and becomes the menu.
- Claude's flag: before a season has begun, the host MUST pass through setup to press BEGIN. So the menu page
  should open by itself the first time, or BEGIN will be as hard to find as the idol controls are now.

**The game must not solve the island for the player (Tom, 2026-12-01). A standing rule.**
Tom: "when i tap over a wall of bushes, sometimes the character will run around in a crazy path to find the way
around, and that actually i would consider to be a bit of cheating if it were a challenge, where the challenge
were a maze ... i'm wondering if there's a way that you can make that less intelligent. Or, at the very least, less
intelligent during a challenge ... it's probably fine ... when somebody's wandering or exploring, because it's
such a big world. It might be way too annoying to end up getting completely boxed in. Unless there's a way to
actually break plants ... punch plants down, kind of like in Minecraft."
- **The rule:** finding the way is part of the game. Any control that finds it for the player is a strategy leak,
  and in a challenge it is cheating. Check every new control against this.
- **Where it stands:** tap-to-run uses the engine's route finder (`G.goTo`), which finds the shortest way round
  anything. Survivor's own tap handler (`data.js`, hold to walk) is what calls it, so the story can refuse or cut
  a route without an engine change.
- **Tom's decision (same day):** keep the woods dense, "a little bit of a maze aspect" is good. Keep the smart
  route finder when exploring: "if i can have good controls for exploring the open world map, then i feel more
  comfortable having players responsible for going out." So only one thing changes: **in a challenge, a tap walks
  straight at the spot and stops at the first thing in the way.** Not built yet.
- **Camp tools, like the show (Tom, same day). Wanted, NOT built.** "i kind of do want the punch mechanic to harvest
  plants, and using a machete would be even better ... only one machete for the whole camp, just like in Survivor.
  And the same thing with the pot and pan ... they would have little benefits with them. And of course, the flint.
  And everything needs a little place to go, and you can build a little place to go out of bamboo. Bamboo should
  be the primary construction element, meaning bamboo plants should be readily available around camp."
  - One machete, one pot, one flint per tribe: shared, so who is holding it matters.
  - Each has a place at camp, built from bamboo. Each gives a small benefit.
  - **From the show (new era, checked 2026-12-01):** a tribe gets one pot, one machete, one flint and nothing else,
    and it has to EARN them: the first challenge's winner gets them, the others do a "sweat or savvy" task at camp.
    A tribe that loses the first immunity challenge loses its flint until it wins it back. No rice. A pan is not
    part of the kit. Tom to say whether the game follows this.
  - **Bamboo: there is none on the real set today.** The plant pass took it out. Claude said then that bamboo does
    not grow wild on these dry islands: that was Claude's guess, NOT from a source, and Tom pushed back ("i swear i see
    them use bamboo"). He is right about the show: shelters there are a bamboo frame with a palm-frond roof. What is
    not confirmed is whether the bamboo at the Mamanuca camps grows there or is put there for the cast. Either way
    the game needs bamboo stands round each camp. To do.
- **Building (Tom, 2026-12-01). Wanted; only the bamboo is built.** "i definitely want there to be an aspect of
  building, and i think bamboo is the most logical thing, so bamboo would be for the structure and then there could
  be bamboo and there could also be palm leaves for roofing and bedding ... and also gathering stone. stone could
  be used to make a little fire pit."
  - **Built:** five bamboo stands round every camp, set back from its beach (`tools/survivor_set_chart.js`, drawn
    into `set_chart.js`). Where they stand is our call.
  - **Claude's proposal for the system, from the research (`SET_RESEARCH.md`, 17). Tom to decide:**
    1. Five things to gather: bamboo, palm fronds, stone, firewood, food (coconut, fish, crab, cassava).
    2. The machete cuts bamboo and fronds and opens coconuts. One a tribe: whoever holds it is the one who can cut.
    3. Things built at camp, each from a few gathered things: a **shelter** (bamboo frame, then a frond roof, then
       a bamboo bed with frond bedding), a **fire pit** (stone), a **tool rack** (bamboo: where the machete, pot and
       flint live when nobody holds them).
    4. The flint lights the fire pit; the pot on the fire cooks. Cassava must be cooked.
    5. Everything a player gathers or builds is counted for the host. That count is what the gathering challenges use.
  - Open: what the "little benefits" are; whether tools are earned in an opening challenge as on the show.
  - **A lost tool comes home (Tom, 2026-12-01).** "if a team or a tribe has earned their machete and they have it and
    somebody goes and launches off in the middle of the map and drops it, i want [it] to eventually spawn back at
    camp and its location because that's just a little too much friction. i'm not trying to make this like
    Minecraft where it's so punishing." So: a shared tool left lying away from camp goes back to its place at camp
    after a while. Nothing a tribe has earned can be lost for good by carelessness.
  - Claude's flag, same spirit: players are not all on at once. If the one holding the machete logs off, the tribe
    is stuck without it. Proposal: a tool also goes back to its place when its holder leaves the game. Tom to decide.
- **Breaking plants (earlier note):** wanted as an idea, not decided. It would not fix a maze by itself (a player could punch
  through the maze wall), so a maze needs walls that cannot be broken. It fits the gathering challenges (chopping
  gives firewood). It is a bigger build: every broken plant must be saved and shown to every player.
- **Gathering counts (Tom, same day):** the host ends up with who gathered what, through whatever container the
  tribe puts things in. Tribe-mates do not see each other's counts by default; a tribe bulletin board is a maybe.
  Tribes start as three of six, as in the show's new era (already how the game starts).

**Player zoom: asked for, NOT built (needs the engine).** Tom: "i want the player to be able to zoom ... a bit more
view ... limited ... standard pinch to zoom". The engine draws exactly 10 by 9 tiles on a 160 by 144 screen
(`src/engine_draw.js`, `src/core.js`). Showing more ground crisply needs a bigger screen in the engine: a shared
file, so it goes to Tyler first. Proposal: a switch a story turns on (as `G.story.diagonal` is), pinch between the
normal view and about one and a half times as much ground, no further.

**The study at full size (Tom: "also for the study to the full size island").** `tools/survivor_set/cover_study.py`
draws each island at real size (1 tile = 1 metre) from the base truth: cover, height lines every 20 m, real trails,
hectares of each cover and how it sits on the slope. The maps are in the set archive (`cover/`). What it found is in
`SET_RESEARCH.md`, section 16.

**Not done:** hills are still not drawn as height in top-down (the proposal below is still only a proposal). The
isometric test does not read the cover yet. The camp clearings and the sets are still not drawn. The pictures the
cover is read from are not in the repo (they are Esri's); they are in the set archive on Tom's Mac.

### Hills in top-down: a proposal, NOT built *(Claude's; Tom to decide)*

The scaled world knows how high every tile is. Top-down shows none of it. Three ways to show it without touching
the engine, cheapest first:
1. **Ledge lines.** Where the ground rises steeply, draw a line of rock-face tiles along the slope, the way old
   handheld adventure games draw a cliff edge. Trails pass through. Cost: small. The crag tile exists. The chart
   needs the height grid (about 90 KB more). One rule in `world.js`.
2. **Blocked steep ground.** The same lines also block the way, so a hill has to be climbed by its trail. Cost:
   small on top of 1, but it changes where you can walk, so the on-foot check must run on the top-down rules too.
3. **Shading by height.** Lighter grass up high, darker in hollows. Cost: medium. It needs new tile pictures for
   each ground at two or three heights, and the art rules say three tones only, so it risks looking muddy.

Recommended: 1 first, as lines you can still step over, then decide on 2 after walking it.

## The boat (Tom, 2026-12-01)

**Tom asked for:** a boat to get into at a pier or beach and ride along the coast and between islands, top-down
first. Keep the BOAT menu as the fast way.

**What was built (the simplest good version, Claude's choices):**
- **Get in:** stand at the water's edge, on any beach or pier, face the water, press {A}.
- **Steer:** exactly like walking, eight ways. No new buttons.
- **Speed:** a run (ten tiles a second), without holding {B}.
- **What blocks it:** land, coral (steer round it), and the edge of the world.
- **Get out:** face sand, a pier or any ground you could stand on, press {A}. Facing rock or trees it says there
  is no place to land.
- **The BOAT menu** is unchanged and sets you down on foot, even if you were riding.
- A game saved in the boat comes back in the boat. The host moving the player puts him on foot.

**How, with no engine change:** what blocks the way is the story's own list. In the boat that list is turned
inside out: water is open, everything else is shut. The boat is an add-on drawn round the hero, like the backpack.

**Limits, said plainly:**
- **Faster than a run needs the engine.** The engine's pace table has a fixed number for a diagonal run, so a
  faster boat would go slower on the slant than straight. That is one line in a shared file, so it goes to Tyler
  first. Not done.
- **The no-boat line does not stop this boat.** In real life it keeps outside boats away from the set; the
  show's own boats cross it freely. Here the boat stops at the edge of the world, which is past the line.
- There is no boat to see at a pier before you get in. One is always "there". No wake, no sound of its own.
- Shallows count as water, so the boat comes right up to the sand.

**Where a free boat meets what was already decided** *(Claude's check; Tom to settle)*:
- `set_zones.json` says, as a real rule of the show: "Every trip between islands is by boat, from the landing."
  Riding fits the first half. It breaks "from the landing": you can push off from any shore.
- Twist beaches and marooning beaches have the boundary "reached only by boat". A free boat lets anyone reach
  them at any time.
- A camp's boundary is "sea in front". A free boat makes the sea a way out of camp.
- Tom's concept line: the open world is for exploring, and the island is "more curated when actual players are
  there". So the fit is: **the free boat is for Tom and the host exploring; for real players the boat should be
  production's**, called at a landing and taken where the schedule says. That second part is not built.

**How long trips take at this scale**, shore to shore at boat speed:
Tavua to Mana 3:27. Tavua to Yadua 1:54. Tavua to Yanuya 1:39. Tavua to Monuriki 3:13. Mana to Yadua 3:10.
Monuriki to Monu 0:29. Monu to Yanuya 0:29. Mana to Monuriki 6:10. (From `set_game.json`, sea gaps.)

## The host demo loop (Tom, 2026-12-01)

**What Tom asked for:** the host sets up a season on his phone (rules, cast, tribes, schedule), presses one button,
and every player appears at their tribe's camp. He sees them all. We join as one of them on the Player side.
There is no server yet: this is **workflow and loop simulation**, all on one device.

**Tom's rules for it:**
- The host must feel like an actual host running the show, in control.
- **Keep it simple. Strip things down.** If something does not help the host run the show, leave it off his screen.
- Simulated things get one small quiet label. Never imply a real server or a real Discord call exists.
- **Rules: only the most common choices, five to ten.** No "all rules" list. The full rulebook stays in this file.
  If the host asks "what about this?", the answer is that we can add anything.
- The boat is fine as it is: it is for Tom and the host in demo mode.

**Built (jobs 1 to 3):**
- **The Season tab** is the first thing on the host page. Three steps, then one button.
  1. **Rules.** Eight choices, each one line: hidden immunity idols, advantages, Shot in the Dark, tribe swap,
     journeys, auction, fire-making at the final four, how many reach the end. *(Claude picked them: they are the
     ones that change how a season plays. The list is in `season.js`; one more rule is one more line there.)*
  2. **Cast and tribes.** The ledger: for each player an avatar (tap to change the look), the player name, the
     real name, a Discord name, and the tribe. 18 players in three tribes to start; both numbers change. Each tribe
     has a name, a buff color and a camp beach on the real set. Shuffle deals everyone out evenly.
  3. **Schedule.** The builder that was already there. If the host skips it, BEGIN lays one out.
- **BEGIN** keeps the season on this device. Every cast member stands at their tribe's camp beach in their buff
  and moves about a little. Far out, the host's map shows one badge for each tribe; close in, every player. Tap a
  player: avatar, player name, real name, Discord name, tribe, what they hold.
- **Join:** a picker beside the Player and Host buttons says which cast member the Player side is. The game's hero
  takes their look and buff and is set down at their camp. The host sees them among the others.
- The sample cast is made-up people, so the screens are never empty. The host types over any of it.

**Changes to what was there:**
- The Cast tab became the Season tab. The three pretend players (Maya, Dev, Lu, in the old camp rooms) are only
  shown before a season begins.
- Five rules used to be asked on the schedule step (swap, journeys, auction, fire-making, how many reach the end).
  They are now asked once, on the Rules step, and the schedule follows them.
- Earlier decision: "production runs it from Discord". Now the host will run calls from our own screen and
  Discord stays the plumbing behind it. A small shift, noted here; the Discord controls are job 4.

**Job 4 (the live controls) is below.** Nothing a rule switch says is enforced by the game yet: the switches are
recorded, not played.

### Two modes: Setup and the Control room (Tom, 2026-12-01)

**Tom's decision, in his words:** the host needs an area for running an event in the game, and that is different
from when he is setting up the rules for the game. One is a control station for him to manage the game, like the
Truman Show, where he is the master game runner and can see everything. That is his user interface and the game he
is playing, as the host. The other is the administrative stuff: start the room, start the server, adjust something.

1. **Setup** is the administrative side. Rules, cast and tribes, schedule, the Games list (choosing and setting up
   challenges), begin and end the season.
2. **The Control room** is the host's own game. Mostly map, a few big clear buttons.

**Flow:** before a season begins he sees Setup. When he presses BEGIN he lands in the Control room and stays
there. Setup goes behind a small gear, for adjusting things. Hiding idols and advantages lives in the Control room.

**The Games tab stays** (in Setup): it is where he chooses and sets up the challenges. *(Claude had listed it as
something to cut. Tom: no, that is a category for him to manage the game.)*

**Cut from his screen** (Tom): the "Set map" button, the three map checkboxes, the "Try it in a minute" card. None
was needed.

**Built:**
- Setup has three tabs: Season, Schedule, Games. The Control room has three: **Live**, **Cast**, **Hide**, and
  the gear. Hide has the hiding tools with the list of what is hidden under them.
- After a season has begun, Setup shows the rules (still his to change) and End the season.

### The host's live controls (job 4, 2026-12-01)

All of this is on the **Live** tab. All of it is simulated on one device.

- **The cast in the Player's own view.** The other players who are in the room you are in stand there as people
  you can walk up to. The host page tells the game where each one is; they walk a step at a time.
- **GATHER.** Pick who (everyone, or one tribe) and where (the challenge area on Mana, or Tribal Council), press
  Gather. The four steps Tom decided for gatherings: called; brought in; standing locked; released.
  - Nobody snaps. Each player is set down a few steps from their mark and **walked to it by the computer**.
  - They stand tribe by tribe, two abreast, facing the host, who stands in the host's spot in front.
  - The Player on this device is taken too. While he is held the stick does nothing.
  - **Say**: the host types a line and it reaches every held player as the host speaking.
  - **Release** walks them back and returns them to camp.
- **Between islands** *(Claude's choice; Tom asked for a proposal)*: nobody waits through a boat ride. The player's
  screen goes dark for a moment with one line ("THE BOAT TAKES YOU TO THE CHALLENGE"), and he is set down a few
  steps from his mark. On the host's map the view pulls back and a boat crosses from the camps to the place, so
  he sees them travel. It takes about three seconds each way. The real travel times (about three and a half
  minutes from Tavua to Mana) would stall a show; the real show cuts the ride out too.
- **CUT SCENE.** Three for now: Come on in, Tree mail, Tribal Council. Black bars close in on every player's
  screen, the words stand for three seconds, the bars open. The host chooses the moment.
- **RECORD.** Start and stop. **What it records:** the Player's game screen on this device, as a video file he
  can save. **What it cannot:** sound, the calls, the host's own map, or any other player's screen. *(The
  engine's `capture.js` takes pictures only, so this uses the browser's own recorder on the game's screen.)* A
  real recording of a whole show needs the server to do it.
- **CALLS AND CHATS (mock).** Pick who it is with: everyone, a tribe, the player he has tapped, or that player's
  confessional. Then Video call, Audio call or Chat. It lists what is open and says production is in it. Nothing
  is called and nothing is sent: it shows what the buttons would do with Discord behind them.

**Not built / known gaps:**
- If the Player has a message box or a menu open at the moment he is gathered, the command is missed and he
  stays where he is. A server would wait and try again.
- The wide "cinematic" view of a gathering (Tom, "Gatherings") is not built: the Player sees it in the normal view.
- A gathering picks the nearest clear ground to the place. It does not use the real set pieces, which are not
  drawn yet.
- Without the host page open, the game shows no other players: the host page is what moves them.
- The rule switches still change nothing in play.

### The schedule runs the show: calendar, timeline, Tribal Council (job 5, Tom, 2026-12-01)

**Tom's decisions, in his words:**
1. **Calendar view in Setup.** The host builds the schedule day by day on a calendar and puts what goes on each
   day. It is a new view on the schedule builder that already exists, not a rebuild.
2. **Today's timeline in the Control room.** The schedule feeds it. Today's event shows its steps in the correct
   order as a nice clear visual timeline: what is done, what is now, what is next. He presses each step in turn.
   Each press puts everybody where they need to be (at camp, at the challenge, at Tribal Council). Example week:
   challenge Monday, free play Tuesday, Tribal Council Friday. He must be able to click through it very fluidly.
3. **Every event type has its proper order of steps, as the show runs it.** Claude's research decides, not Tom's
   memory. Each list is kept in one place, one line a step.
4. **The call is audio only.** Everyone is in the game as their avatar, no faces: the point is being immersed. A
   step can start the group call for everyone. The Video call button is removed.
5. **Tribal Council steps**, each started by the host, in the show's order.
6. **Voting.** He gets a list of the players and taps them in any order he likes. Each tap has the computer walk
   that player to the voting booth. In the booth the player writes a name on the parchment with a finger, in a
   pixelated pen, so it stays in theme.
7. **Reading the votes.** The computer puts the parchments in the standard suspense order for the show: keep the
   top two tied as long as possible, the deciding vote last. The order is given to him ready. He presses to
   reveal each one.

**Claude's two proposals, both built (Tom to say if they work):**
- The player also picks the name from a list after writing it, so the count is certain. A computer cannot count
  handwriting. The host still sees the real parchment, pen strokes and all.
- Reading stops at the vote that makes the result certain, as on the show. The rule: stop when the leader has more
  than anyone else could reach even if every unread vote went to them.

**What was checked against earlier decisions:**
- **Fits:** "Gatherings" (walked, never snapped, locked). "The rulebook", Tribal council: "Order: talk, vote,
  idols and advantages played, votes read". "Discord: only in the background": the player never leaves the game.
- **Changes:** the mock had a Video call button; removed. `schedule.js` said "nothing in the game runs from the
  schedule yet"; the Control room now plays each day from it.
- **A conflict, flagged:** the rulebook says ties go "revote, then deadlock, then drawing rocks". A tie is detected
  and said plainly, but **the revote is not built**.
- **Not a conflict, but noted:** the schedule builder puts a whole round on one day when a season is short (a
  three-day season has several rounds a day). Tom's example week (challenge Monday, Tribal Friday) needs a longer
  season or events moved by hand on the calendar; both already work.

**Built:**
- **Calendar** (Setup, Schedule tab): a month grid, one cell a day, with a dot for a challenge, Tribal Council or
  a twist. Tap a day and its events are under the calendar, to change, move, add or remove, as before.
- **Today** (Control room, top of the Live tab): the day, its events, and the picked event's steps as a timeline
  with a tick on what is done, a ring on what is now, grey for what is next. One button: Go. A gather step waits
  until everyone is standing, then moves on by itself.
- **The lists** are in `stories/survivor/events.js`, one line a step. All fifteen kinds of event the schedule can
  hold have one. Challenges and Tribal Council are played in full; the others play their gather, call, cut scenes
  and release, and their unbuilt parts are steps the host ticks himself.
- **The voting booth:** the host taps Send beside a name; that player is walked round the back to the booth. A
  player the computer plays votes and walks back. The player on this device gets a sheet of parchment on his
  screen and writes with a finger in chunky dots; {A} when done, {B} wipes it; then he picks the name from a list.
- **The read-out:** each press holds the next parchment up on every held player's screen, with its name. The
  host's list fills in as he goes.
- **A swap** deals everyone into new tribes and sends them home to new camps.

### The order of steps, and where each comes from

The lists themselves are in `events.js` (single source: do not copy them here). What they rest on:

| Event | What the order rests on | Source |
|---|---|---|
| Tribal Council | Torches are lit at a tribe's first visit; the host questions the tribe; they vote one at a time; the host tallies; **before the votes are read he asks whether anyone wants to play a hidden immunity idol**; the votes are read; the torch is snuffed; the rest go back to camp | Survivor Wiki, "Tribal Council"; Entertainment Weekly interview with the host on tallying (via AOL) |
| Reading order | The host takes the votes aside and **puts them in order himself**, for drama, before reading | The same interview; CinemaBlend's report of it; Survivor Wiki |
| Challenges | Tree mail announces it; the host tells them what they are playing for; a bigger tribe sits players out, and nobody sits out twice running; "Survivors ready? Go!"; after immunity the losers go back to camp and then to Tribal Council | Wikipedia, "Survivor (franchise)"; Game Shows Wiki; We Got This Covered, "How does Survivor work?" |
| Tribe swap | "Drop your buffs, we are switching tribes"; old buff down, new one on | Survivor Wiki, "Tribe Switch" |
| Fire-making | The final immunity winner takes one player to the end; the other two make fire for the last place | CinemaBlend, on the final-four fire-making challenge |
| Final Tribal Council | Opening statements, then each juror speaks or asks, then closing statements, then the jury votes; the host does not question anyone | 703 ORG Network Wiki, "Final Tribal Council" (an online-game wiki describing the same format) |
| Merge, journey, auction | **Not looked up this pass.** Written from Claude's general knowledge of the show, and marked "Our call" where a step is ours | none: to be checked |

**Our calls inside the lists** *(Claude)*: "Start the group call" is ours (the show has no call). The exact words
of each host line are ours, modelled on the show's. Where the show does something off camera (the tally), the step
is instant. Unanimous votes: the show's reading order for those is not documented in what was read; ours reads
until the result is certain.

**Not built / known gaps:**
- A tie is called but there is no revote, no rocks.
- Idols, the Shot in the Dark and advantages cannot be played at the vote yet. The idol step is the host's line only.
- The jury, the merge into one tribe, the journey, the auction, fire-making and the jury's vote are steps the host
  ticks by hand.
- A voted-out player is marked but stays in the cast and at camp.
- "Today" does not follow the real date: the host steps through the days with two arrows.
- The computer's players vote at random between two names, so results are noise, not strategy.

**Security, a note from Tom to Claude (not for the host's screen):** the real game must be fair. Players must not
be able to hack it or game the system. How the real game would do it *(Claude's note; none of it exists yet)*:
- The server decides everything. A phone only asks ("I shake this bush") and is told what happened.
- A hidden thing is never sent to a phone until that player has found it. Other players' places are sent only
  when that player could see them.
- Votes, idols and advantages are checked and counted on the server, and every action is written to a log the
  host can read.
- Today the opposite is true: everything is kept in the browser on one device, where anyone could change it.
  That is fine for a demo and must not ship.

## Tom's idea: a true isometric version (2026-12-01; an idea, not a decision)

Tom's words, in short:
- The top-down three-quarter 8-bit game **stays the first version**.
- With this map and this level of detail, a **true isometric open-world version** could be a second version or
  a later season.
- **All the plumbing stays the same and is ported over:** the schedule builder, the zones, the host and crew
  tools, hiding idols and advantages.
- Isometric could make **idol hunting more immersive**. With platforms and height, **the mini-games could happen
  in the real locations in the world** instead of in separate little worlds.

Why the map data was archived first: everything about the set is kept in real metres and longitude and
latitude (`set_outlines.json`, `set_zones.json`, `set_heights.json`), not in the tiles of one way of drawing. So
a top-down game and an isometric game can both be built from it. The full archive, with every picture and
tool, is the folder `survivor_set_archive` in Tom's gamekid-lab folder on his Mac (not on GitHub: the
satellite pictures are other people's, and the repo keeps no image files).

*(Claude's notes, nothing decided)*
- **Carries over as it is:** the base truth (shorelines, zones, heights); the schedule; the games list; the
  crew's hidden things and their notes; the phone host view; the player-to-host messages; saving.
- **Has to be rebuilt:** how the world is drawn (every tile needs an isometric picture, and slopes and cliffs
  need pieces of their own); how the hero moves (up and down slopes, jumping if there is platforming);
  collision (it becomes 3D: you can be under a ledge); how things are hidden (behind and under, not just on).
  The engine's present ISO view only tilts a flat map. It has no height. It proves the plumbing, not the world.
- **What the heights make possible:** lookouts you can really see from; a camp under a wall of hill, as on
  Monuriki; idols hidden up a crag or under a ledge; challenge courses that use the ground.
- **Risks:** art is the big one, many times the tile pictures of the flat game, all drawn in code. Height data
  is good to about 10 m and rounds off cliffs, so anything a player climbs must be shaped by hand. A phone
  screen shows less in isometric. Two games to keep in step if they share plumbing but not a world.
- The question put to Tom was: is the isometric game a separate second game, or a second view of this one?
  His answer and the plan follow.

### Tom's answer (2026-12-01)
- Functionally it is all about the same game. **Ideally it is one engine**, robust enough to keep a catalog of
  items that work for an isometric game or a top-down three-quarter game, so that isometric is a **new alternate
  version** of his Survivor game.
- If the isometric world truly turns out so different that it has to be its own game, he will accept that. That
  is **the fallback, not the plan**.
- Tyler is also building on this engine (the 8-bit MMO concept). An isometric map view **must not mess up, slow
  down or bloat anything Tyler is doing**.

### The plan (agreed with Tom, 2026-12-01)
1. Isometric is an **add-on that is off by default**, not a rewrite.
2. It lives in **Survivor's own folder** as its own piece. Tyler's games never load it.
3. If isometric ever needs a change to a **shared engine file, stop and flag it for Tyler first.** Do not make
   that change.
4. **One catalog:** each item is described once, with a top-down drawing and an isometric drawing. The plumbing
   (schedule, zones, host and crew tools, hidden idols) does not care which view is showing.
5. The top-down game never carries the isometric art, and the other way round.
6. The real unknown is **height**: slopes, cliffs, walking behind things.

### Where this meets what was already decided *(Claude's check; for Tom and Tyler to settle)*
- **The engine already has an iso view.** The lab's `DESIGN.md`, "Two views: top-down and iso": any story can
  turn a map 45 degrees, stand tall things on it, and walk behind them. It is off unless a story asks. It turns
  square tiles into diamonds by itself, so it needs no second drawing. What it does not have is **ground with
  height**: its world is flat, with blocks standing on it. So Tom's idea is not a new view so much as **height
  added to a view the engine has**. That is a shared-engine change, which point 3 says goes to Tyler first.
- **"One catalog" is close to Tyler's library goal** (`DESIGN.md`, "The library goal"): things drawn once in a
  shared library that every story draws from. A catalog with two drawings for each item would belong in that
  library, not in Survivor's folder. Points 2 and 4 pull against each other here; it wants Tyler's view.
- Nothing above is changed by the test below. The test touches no engine file.

### The isometric test (2026-12-01)
A first small piece, to learn what true isometric with real height costs: **the Tavua north-east camp beach
and the ground behind it**, 400 m by 400 m, from the base truth (shoreline, zones, heights).
- Its own page: `survivor_iso.html`. Its own code and art: `stories/survivor/iso/`. It loads `src/palette.js`
  for the lab's 16 colours and nothing else from the engine. The game, `?set=1` and every other story are unchanged.
- What was chosen, and why, is at the top of `stories/survivor/iso/iso_world.js`.
- The patch is cut from the base truth by `tools/survivor_set/iso_patch.py`.

### What the isometric test showed (2026-12-01)
**What is there:** you can walk the beach, wade at the water's edge, walk out on the pier, go up through the
camp's trees into the forest and onto the hill, and pass behind trees. The ground rises in half-metre steps
from the real heights, to 35 m in this piece. The name of the zone shows as you enter it, and your height.

**What it cost:**
- **45 drawings:** 23 ground tops (10 kinds of ground, two or three look-alikes each), 6 step sides, 10 things
  that stand (niu, vadra, vutu, nokonoko, balabala, a bush, a rock, a grass tuft, the flag, a pier post), and
  the player in 6 poses.
- **About 450 lines of new code** in four files, plus an 84-line tool that cuts the patch.
- **No engine file was changed.** It draws a frame in under a millisecond on a desktop.

**What was hard, or is not right yet:**
- **Stepped ground reads as terraces.** Real slopes become bands of little ledges. It is honest to the data and
  it is the usual isometric look, but a smooth dune or hillside wants ramp tiles, which is a drawing for every
  way a slope can face.
- **You cannot yet walk behind a rise here.** The view looks uphill, so higher ground is always behind you. The
  drawing order handles it (it is the same rule that hides you behind a tree), but this piece has no place to
  show it. It needs a ridge, or a way to turn the view.
- **One fixed view.** You cannot turn the camera. Turning it needs every thing drawn from four sides.
- **The player has three views, not the eight a diagonal world wants.**
- **Cliffs are rare in this data** because the heights are smooth. Real crags must be shaped by hand.
- The pier comes out wide and ragged, because a thin line on a slant does not fit square metres well.

**What it says about one engine or two** *(Claude's read)*:
- The **world** is a different thing from the engine's maps: ground with height, drawn in diagonal rows,
  against flat rooms of square tiles. That part cannot be a switch on the present engine without changing how
  the engine holds a map.
- The **plumbing** does not care. Zones, the schedule, the host's map, hidden things and saving all work on
  places and names, and this test used the same zones and the same base truth.
- So the honest shape is: **one game's worth of plumbing, two worlds.** Either the isometric world stays a
  Survivor-only piece beside the engine (as here), or the engine's own iso view is taught about height, which is
  a change for Tyler to agree to.



## Art pass: real shapes (2026-11-30)

Tom asked for a research pass, then: draw the plants from the real Fiji plants, and give huts roofs that
overhang. The drawing rules are in the shared `ART.md`. This is what each thing should look like.
The style sheet (`survivor_style.html`) shows before and after in both views; Tom marks what looks right.

| Thing | Shape to draw | Checked |
|---|---|---|
| Vau, beach hibiscus (the bush) | Low and wide, branches hanging down. Big heart-shaped leaves. Yellow flower with a dark red heart: the one bush with a flower | web search |
| Bitu, the island bamboo | A clump. Thin dark upright canes with long gaps between joints, leaning out and arching. Narrow pointed leaves from the upper joints | web search |
| Dakua, Fiji kauri | Very big tree. Thick pale trunk with patchy shedding bark, broad crown | web search |
| Balabala, tree fern | Slim trunk, pale scales where the fronds start, long arching frond stalks: an umbrella. The common tall tree fern of the lowlands and open ground ([Te Papa](https://collections.tepapa.govt.nz/topic/4068)) | Te Papa |
| Vadra, pandanus | Stilt roots, a fountain of long leaves, a fruit like a pineapple going orange. Not redrawn this pass | web search |
| Mangrove | Low wide crown on arching roots in the shallows | general knowledge |
| Coconut palm | Leaning trunk, drooping fronds, nuts under the crown. Redrawn last pass | general knowledge |

**Huts.** A hut is one building over 3 tiles by 2 (`G.SURVIVOR_HUTS` in `story_art.js` says what each is made of,
once, for both views).

- **The camp shelter:** bamboo walls, a roof of whole palm fronds gone yellow in the sun, their tips hanging ragged
  over the eaves. (Green fronds were tried first: in iso the roof vanished against the jungle behind it.)
- **A village house, a bure:** woven reed walls on a stone footing, a steep four-sided roof of dried thatch,
  the ridge pole out past the thatch at both ends. Real bure are a timber frame with a steep thatched roof and
  walls of reed or woven bamboo ([Far and Away](https://farandawayadventures.com/island-architecture-a-study-of-fiji-samoa-and-vanuatu/)),
  on a raised base.
- **One thing we bend:** real bure keep their eaves narrow, because wide ones tear off in a cyclone
  ([Shelter Cluster](https://s3.eu-west-1.amazonaws.com/sheltercluster.org/public/docs/fji_local_housing_coping_strategies_poster_def_0.pdf),
  [Massey University study](https://www.scimex.org/newsfeed/traditional-knowledge-key-to-building-cyclone-resistant-homes-in-fiji)).
  Ours overhang by 3 dots so the roof reads as a roof at this size. Tom's call.

Not done: you cannot go into a hut. `stories/survivor/art_before.js` keeps the old drawings for the style sheet only.

## Added in sketch 5 (2026-12-01): hands and legs

Tom tried a new way to touch the world, on his phone, in this story. The idea: the sprite's own moves are how you
act on things. A kick or a punch IS the shake. No new mechanic is invented for each case.

- **Two more buttons.** A stays look, talk, use. B stays hold to run. **A2 is the hands**: tap to hit, hold to
  reach out, let go to grab. **B2 is the legs**: tap to kick, hold to crouch (you can still walk, slowly).
  A2 sits under A, B2 under B. One thumb can roll from one to the next: hold B2 to crouch, roll onto A2, use
  your hands. (The buttons are in `src/pad.js`; what they do here is `moves.js`.)
- **Nothing stops the feet.** You hit, reach and kick while standing, walking or running. Kicking on the move
  is a trial; it may become standing-only.
- **What you hit answers.** It shimmies. Plants, big trees and loose things answer a hit or a kick. A rock
  answers a kick only. A hit or kick on a palm or a bush is the story's own shake, so three still do it.
  A swing at nothing says nothing: no message.
- **Things on the ground are in the way until picked up.** Face it and reach (A2), or press A. Walking into
  one stops you beside it. This replaces "walk over it to collect it". Picking up by walking in is kept as a
  switch for each kind of thing (`WALK_OVER` in `data.js`); nothing uses it now.
- **Facing.** On a slant you face the side you are going to. Front and back show only going straight down
  or up.
- **Walking up to a thing.** A thumb a little off straight still walks straight. Pushed on a slant at a
  thing you can use, you stop facing it; plain barriers still slide. Standing, a hit, kick or grab turns
  you to such a thing if it is right beside or behind you. You never turn by yourself (tried, and taken out).
- **A rule that must hold:** which things stop you or turn you goes by the **kind** of thing, never by what
  is hidden in it. Every tree and every bush answers alike. Otherwise the game would point at the idol.

Not real yet (stand-ins in `moves.js`): the reach and crouch pictures; things carried in the hands (a grab
goes into the backpack, as before); what a hit does to another player (not decided); a jump for the rock
route to the cove; a way to move a thing you cannot pick up out of your way (kick or push it).
Open: the game still says SHAKE. and RUSTLE. as you work at a plant; with the shimmy it may not need to.

## How people move (Tom asked what is standard, 2026-11-30)

What games like this do, simplest first:

1. **Tile by tile, four ways.** The classic monster-collecting look. What every other story in the lab
   does. Simple, exact, a little stiff.
2. **Tile by tile, eight ways.** The old tile-based online worlds work like this: you step to any of the
   eight tiles round you, a slanted step takes a little longer, and you may not cut a corner. Everything
   in the world stays on tiles, so hiding, finding and placing things stay simple. **This is what sketch 2
   has.**
3. **Free movement, eight ways from the keys and any angle from a stick.** The 16-bit adventure games
   and the modern farming and life games work like this. People glide freely; the world (trees, bushes,
   things on the ground) still sits on tiles; you act on the tile in front of you. This gives the
   weighty, fluid feel Tom is after, and it is the usual choice for a phone stick.
4. **Click or tap where to go**, on top of any of the above. The room-based online worlds lean on this.
   We already have it.

*(Claude's recommendation)* For the finished game: number 3 for people, with the world still on tiles,
plus number 4. It is the best fit for an online world played on phones. It is also the big one: bumping
into things has to be worked out by each character's body instead of by its tile, and that touches
doors, talking, the other stories' pace and Tyler's planned work on sizes and footprints. So it should be
tried in a test yard of its own, not slipped into this sketch. Number 2 gives slants today at almost no
risk, and nothing built on it is thrown away.

## Three ways of seeing the world (Tom, 2026-11-30)

1. **Top-down**, the classic 8-bit look. People love it.
2. **Side-scrolling**, like a platformer where you run, jump and collect.
3. **A three-quarter view from above and to one side**, like the old city-building and zoo-building games.

Which one is used depends on what an area or a challenge needs.

**Decided: start and sketch everything in top-down.** Keep the three-quarter view in mind for later. Tom
thinks it could be very good for exploring, for looking for idols, for making the backpack feel like a
little object you keep with you, and for walking up to a bush and shaking it.

**Decided: build it as a test area first**, and list it in the menu with its title and a short
description so Tyler can click in and look around.

## What it is

A game management system for an **online reality game** in the style of Survivor, built on our 8-bit
world. You and your friends run a whole season in it: the cast plays inside the game, and the production
crew runs the show from inside it too.

Tom has played several of these games and works production crew on others. Today they are run on a
patchwork: Discord or Facebook for chat, Zoom for tribal councils and some challenges, Facebook Live to
submit a challenge, puzzle websites, Messenger for the vote. This puts it all in one place. The people
who play these games all have Discord accounts and are comfortable with it.

It must stay **faithful to how the show works at its core**, and also fit how an ordinary online
reality game group already plays (the flavor of cups, ping-pong balls and going live should survive).

It is about **story**. The production crew's job is to put on a show.

## Two sides

- **Cast:** drop in, run your avatar around, talk, make alliances, compete, vote.
- **Production:** run the season with very simple controls, see everything, do the reveals, record it
  and go live for the fans.

## One round

Camp life, then tree mail, then the challenge, then the scramble, then tribal council, then the vote
reveal. Then the next round.

## The parts

**Season**
- Cast, tribes, buffs, swaps, the merge, the jury, the schedule.

**Places (set pieces)**
- Open maps, not one endless world: a big camp map, the jungle around it, the challenge field, tribal
  council, the journey.
- Each place should give the feeling of the show. The challenge field gets the wide shot from above
  with everything laid out in the middle. Tribal council has the torches.

**People**
- Everyone has an 8-bit avatar.
- Buffs are worn on the body: around the head, or around the chest.

**The backpack**
- A **storage container, not a menu.** It holds your items: your idol if you have one, your buff, your
  canteen.
- It is a thing in the world that you must keep track of, as on the show. Leave it somewhere and
  someone might go in it.
- So whatever else a player needs to reach (chats, their own information) must live somewhere other
  than the backpack. *(Claude's note: where is not decided.)*

**Talk**
- **Confessional:** your private chat with production. Ask questions, be given your advantages, keep
  track of everything. Tree mail clues are solved by sending the answer here.
- **Alliance chats:** players make their own, name them, and can be in several at once.
- **Rule:** a production person is in every chat room, because it is all about the story.
- **Voice:** some kind of voice communication is needed.

**Secrets and items**
- Hidden immunity idols. In our world they are hidden out in the jungle and you go and search for them
  with your avatar. (Today they are sometimes hidden inside a post.)
- Tree mail, which may hold something random that turns out to be a clue.
- Advantages, given through the confessional.

**Challenges**
- This is where 8-bit shines: side-scrolling platformers and obstacle courses with a strength part, an
  endurance part and a puzzle part, like the show.
- Kinds: endurance, skill, strength, brain (puzzles).
- **Do not design the challenges now.** They are invented season by season. What is wanted now is the
  plumbing that lets a challenge be plugged in.
- Keep room for the real-world kind too (stack cups, toss ping-pong balls, balance on one foot),
  submitted for production to review.

**Tribal council**
- Each player privately gets a parchment. They can write on it, type on it, or put a sticker or a
  little drawing on it, like the show.
- Production reads the votes in an order that builds suspense, so the last vote read is the one that
  decides it. The order depends on the count and how the vote split: a suspense algorithm.
- Idols get played here.

**Production control room**
- A back door with a very simple screen and very simple choices.
- Run each step of the round, hide the idols, score challenges, do the reveals in the host's role.
- **It looks like a normal phone app, not 8-bit** (Tom): ordinary switches and lists, in the plain style
  people know from their phones, because it has to be easy, quick and intuitive for the crew. It is a
  production mode that gives a little extra control, and it is wired straight into the 8-bit game.
- **The 8-bit map is part of it.** Production sees the real map and uses it to hide things: idols,
  advantages.
- **Give a player an item** and it appears in their backpack.

**Hiding things, and how they are found (Tom)**
- Items can be hidden on land or **in the water**.
- There are fish in the water and players can fish.
- A hidden item can be caught on the line, like a fish.
- **How it is found is a rule set that can be different every time.** Tom's examples: cast near the
  item and leave the line for more than 5 seconds, then it attaches and you reel it in; or cast right
  on it and pull in straight away. Players may catch on, and that is the point.
- *(Claude's note: so every hidden item is three choices: what it is, where it is, and the rule for
  finding it. Fishing is one rule among several. Production picks the rule and its numbers. The check must happen on the server, so a hidden item's
  place is never sent to a player's device.)*

**Record and broadcast**
- Production crews are used to going live and posting to their page. Give them simple capture, save and
  go live, so tribal council and challenges can be posted for fans.

## Discord: only in the background (Tom, 2026-11-30)

**Decided: Discord is the way to go**, because these players already have accounts.
- The 8-bit game stays fully immersive and self-contained, with its own screens for everything.
- Text runs through Discord behind the scenes.
- Voice also uses Discord, in a more background way. It does not have to live inside the game's own
  screens as long as it feels seamless to the player.

Tom's rule: **the player never leaves the 8-bit game.** Your menu, your chats, your chat rooms and who is
chatting with you are all inside the game. Discord, if used, is plumbing behind it, tied to your account.

What that means *(Claude's notes, from checking Discord's developer pages)*:
- **Text: yes.** Our own server can pass messages between the game and Discord channels, and a bot can
  make the channels and set who sees each one. The player only ever sees the game's own chat screens.
  A side benefit: production could work from the Discord app if they like, since the same messages are
  in both places.
- **Voice: the open problem.** Discord's kit for voice inside a game is made for installed games, not
  for a game that is a web page like ours. No web version was found. Choices to weigh later: a one-tap
  "join voice" that runs the Discord app in the background; a voice service made for web pages; or
  wrapping the game as an installed app one day.

## Production runs it from Discord (Tom, 2026-11-30)

- The host and production crew run the game from the Discord server, with quick, easy admin access to
  follow every chat. That is an important part of their job, and every player knows it.
- **The rule, which players accept:** production may be in any chat, and at least one production person
  **must** be in it. That includes a one-on-one chat and a private one-on-one call. The game is a show
  for fans to follow, like the real one.
- The players still get a seamless experience inside the 8-bit game.

## Notifications, missed calls and messages (Tom, 2026-11-30)

What Tom wants:
- A notification when something is waiting for you: a missed call, a message.
- You then go into the 8-bit game to read the message or listen to the voice recording.
- From there you reply in the game's message system, or call back. If they do not answer you leave a
  voice message; if they do, you are in a call, with Discord behind it.

How *(Claude's notes)*:
- **Discord sends the notification.** A bot messages the player ("you have a message waiting"), the
  Discord app on their phone does the buzzing, and the note links into the game. Simplest and reliable.
- A web game can also send its own phone notifications once it is saved to the home screen and has a
  proper web address. Possible later; not needed first.
- Voice messages: the game can record from the microphone and play back. Storing them through Discord
  means production can hear them too, which fits the rule above.
- Calls: the system can refuse to start a call until a production person has joined.

## The rulebook: what has to be encoded (drafted 2026-11-30)

Tom asked for the real categories from the show, so production has each rule ready to use. This is a
first list *(drafted by Claude from the show's formats; Tom to correct)*. Each season switches on the
pieces it wants.

**Challenges, by what is at stake**
- Reward challenge.
- Immunity challenge: tribe against tribe before the merge (the losing tribe goes to tribal council),
  individual after it (the winner cannot be voted out).
- Combined reward and immunity.
- The auction: bid on covered items; an advantage can be among them.
- Journey: a few players are sent away to a task or a gamble, often risking their vote for an advantage.
- Final immunity, then fire-making at the final four.

**Challenges, by how they are played**
- Tribe against tribe, individual, or picked teams. Sit-outs when tribes are uneven.
- Obstacle course ending in a puzzle (the classic shape).
- Endurance (last one standing), skill and aim, strength, memory and knowledge, puzzle only.
- For online reality games: live on a call; submit by a deadline; real-world tasks (cups, ping-pong
  balls, balance) reviewed and scored by production.

**Rewards**
- Comfort: hammock, tent, blankets, tarp. Tom: these decorate your camp and can be used. You can go in
  the tent.
- Food: a feast or a picnic.
- Survival tools: flint, fishing gear.
- A trip, where the winner picks who comes along.
- Letters from home.
- An edge in the game: an advantage in the next challenge, or a clue.

**Camp life (Tom's idea)**
- Collect things on the island: bamboo, coconuts.
- With enough bamboo, craft a cot or a shelter. Find something to eat.
- Camp upgrades won as rewards are seen at camp and can be used.

**Camp work earns an edge (Tom, 2026-12-01). Wanted, NOT built.**
Tom: "i want a mechanic for exploration and farming where the tribe that farms and crafts the most can earn an
advantage in a challenge etc. just for this game obviously."
- Fits what is already decided: camp life (collect, craft) and "an advantage in the next challenge" as a reward.
- It is this game's own rule, not the show's. On the show an edge in a challenge is won at a reward challenge or
  bought at the auction; nobody earns one by camp chores.
- **Tom, later the same day, what he means:** it is a kind of CHALLENGE the host sets on the fly, not a running
  score. "maybe one day he wants fish, so you have to catch fish, maybe another day he wants coconuts, maybe
  another day he wants yucca, maybe another day he wants you to stock up on firewood ... They just have to have more
  than the other team of all those things, and they can divide the labor up and work together."
  - The host picks what he wants and by when. It can be one thing, or a list split across the tribe ("one person
    has to collect wood, one person has to collect stone, one person ... coconuts").
  - A tribe's score is everyone's added together, as in ORG group challenges (a scavenger hunt is the model).
  - **Other tribes cannot see your score.** The host sets the scoring as he likes ("somewhat arbitrary").
  - The point is busy work that shows dedication and coordination: who did the whole list and the bonus items, and
    who only got a few things. Useful players are seen to be useful.
  - It can be dressed up: "whoever makes more food will be the tribe to win in kind of a flavorful way".
- Open (Claude's questions): tribes are not the same size, so a straight total favours the bigger one: Tom's call
  whether that is fine. Do tribe-mates see each other's counts, or only the host? Claude's earlier idea of a daily
  cap and a running score is dropped: it was not what Tom meant.

**Idols**
- Hidden immunity idol: played at tribal council after the vote and before the votes are read. Votes
  against the protected player do not count. It can be played for someone else. It stops working at a
  set point late in the game.
- Clues to idols. Fake idols. Idols in parts that must be joined.
- Beware: taking it costs you your vote until a condition is met.
- Idol nullifier: cancels an idol if you correctly guess who it will be played for.

**Advantages**
- Extra vote. Steal a vote. Block a vote.
- Safety without power: leave tribal council before the vote; safe, but no vote.
- Knowledge is power: ask one player whether they hold an idol or advantage; if they do, you take it.
- Bank your vote: skip voting now for an extra vote later.
- Amulet: shared by several players; it grows stronger as holders leave the game.
- Advantage menu: choose one from a short list.
- An advantage in a challenge.
- Every one needs the same facts recorded: who holds it, when it expires, whether it can be given
  away, and who knows about it.

**Shot in the Dark**
- Every player gets one at the start. One use only.
- Give up your vote at tribal council for a one-in-six chance of being safe that night.
- You must have a vote to give up. First vote only, not a revote. It stops working late in the game
  (final seven on the show).

**Tribal council**
- Order: talk, vote, idols and advantages played, votes read.
- Ties: revote, then deadlock, then drawing rocks.
- Lost votes are tracked per player.
- The jury starts at the merge. Final tribal council: the jury votes for the winner.

**Season shape**
- Tribes, swaps, the merge, the jury, the finale. Optional twists per season.

**For production**
- A rulebook of switches for the season.
- A ledger of who holds what, with expiry.
- One tap to apply a rule; the system does the counting.

## Finding must take effort (Tom, 2026-11-30)

- **It can never be as easy as running into the item.** Otherwise someone just runs around the whole map.
- Finding needs **resistance**: somewhat time-consuming and a bit annoying, but always very possible.
- Tom's examples: walk around the thing; a rustling when you come up to something; a pick-up action; a
  shake action in front of a tree, where it takes, say, 3 shakes to get the item out.
- Think of standard escape-room kinds of things to do.
- We will come up with all sorts of these over time. **This is theory and vision only. Not a request to
  build any of it.**

*(Claude's notes)*
- Escape-room families to draw on: search inside or under things; repeat an action (shake, dig, pull);
  need the right tool; do steps in the right order; a code or lock opened by a clue found elsewhere;
  notice something that looks slightly off; wait and be patient; a clue that leads to a place.
- Effort also means being seen. Shaking a tree takes time and other players can watch, as on the show
  where searching gets you noticed.

## Gatherings: when the host speaks (Tom, 2026-11-30)

- At certain times everyone must be together because the host is talking to them.
- The view then shows everybody at once, in a more cinematic third-person, three-quarter view: all the
  little people gathered round, the host in the host's spot.
- **Moving is switched off** while the host talks.
- **Nobody ever snaps into place.** If people were walking about freely while waiting, then when the host
  starts, the computer takes over each sprite and walks it smoothly to its spot. Then everyone is
  listening.
- The call itself is on Discord, heard through the phone's speaker. All of this is on the phone view.

*(Claude's notes)*
- This is one mode with four steps: free to roam, called in (sprites walk themselves to their marks),
  locked with the wide view, released. Production starts and ends it.
- Each set piece needs marks: one for the host, and a place for each tribe or each player.
- We already have the parts: sprites that walk a path by themselves, and a way to lock the controls.
- A truly different camera angle means drawing everything again from that angle. The usual trick is a
  separate "stage" picture for these moments, painted once per set piece, with the sprites placed on
  it. Wide framing of the normal map is the cheaper first version.

## Map size and scale (open, Tom 2026-11-30)

To be thought through: how big the maps are, at what scale, and how everyone moves around on them. Tom
pointed at how other online worlds (Club Penguin and the like) solve the movement problem.

Tom on feel: the movement we have is good and simple, but it could be more fluid, the way a real 8-bit
online world might be. We are looking for a style that gives our games a pleasant, weighty little
feeling.

*(Claude's notes)*
- How those worlds do it: the world is a set of **rooms**, not one endless map. You click where to go
  and your character walks there. Doors and edges link the rooms. Only the people in your room are
  shown. Each player sends "I am going there", not every step, and everyone else's screen plays the walk.
- That fits this game: the rooms are the set pieces (camp, beach, parts of the jungle, the challenge
  field, tribal council). Walking between them should take real time, because slipping away to search
  is supposed to cost time and be noticed.
- What makes movement feel weighty, cheapest first: a camera that follows softly instead of being locked
  to the hero; a shadow and a small bob; easing into and out of a walk; footsteps; more walk frames;
  then free movement off the grid. These belong to the whole lab, not only this game, and are best
  tried side by side before choosing.

*(Claude's notes)*
- A phone shows about 10 tiles across at today's size, so a full cast does not fit in one normal view.
- Size maps by time, not tiles: how long should it take to cross camp, or to search the jungle?

## Day and night (Tom, 2026-11-30): a setting the crew chooses

**Decided: it is a season setting.** The crew picks how day and night work for their game. The choices:
- The island's own clock (cycle length and how much of it is night).
- Each player's own local time.
- The host's time.
- Fixed (always day).
- **Follow the stage of the game** (Tom): after tribal council it is night for everybody, whatever their
  time zone. In the end the sky can simply show where the round is.
- Whichever is chosen, the crew sets the timescale of the days and nights.

*(Claude's note: night-time mechanics only make sense when everyone shares one sky, so they are offered
only with the island clock or the host's time.)*

How the options came up:

- Players are spread over many time zones: across the US, and sometimes Canada, Australia, New Zealand
  or South Africa.
- Tom's first choice: **the sky follows your own local time.** Each player has their own view, so it can
  be night for you and day for someone standing next to you.
- The other option he weighed: everyone follows the host's time. His worry: someone on the other side of
  the world would find it is night every single time they log on.

**Tom's third option, and the current favorite: the island has its own clock.**
- Day and night run by themselves, with two or three nights in every real day.
- Everyone shares the same sky, and wherever you live you get both day and night sooner or later.
- It lets mechanics rely on nighttime, which would be fun.

*(Claude's notes on the third option)*
- If a cycle fits evenly into 24 hours (8 hours, 12 hours), someone who logs on at the same time every
  day always arrives at the same point in the cycle. Pick a length that does not fit evenly, such as 7
  hours. Then the same real-world hour lands 3 hours further along each day, and over a week a player
  sees every part of it.
- Show the island's clock in the game ("night in 40 minutes") so players can plan around it.
- Production can still set the light for the big moments.

*(Claude's earlier suggestion for the own-local-time option, not confirmed)*
- Your own sky while you roam, as Tom prefers. It is only a look, and it never changes what you can do.
- Production sets the light for the big moments, so everyone and the recording match: tribal council
  at night with the torches, challenges in daylight.
- Anything in the rules that depends on time uses the season's own clock (Day 1, Day 2), never the sky.
- Night is dim, not dark, so nobody is worse off for playing at night.

## Rooms and exploring (Tom, 2026-11-30)

- The world is rooms. The camp is a room. The jungle near camp is a room. The beach is its own room,
  and the main beach is probably one really giant room to explore.
- There can be several of each, such as 3 rooms of jungle and 3 of beach.
- **Secret rooms.** Find an opening between the bushes and it leads to another little clearing: "oh man,
  I just found another area." That is another room of jungle.
- **The rocks.** Walk all the way down the beach to the rocks and explore each chunk. At the right
  chunk, press jump and you are up on the rocks. Puzzle your way across, jumping at the right spots,
  and come out on the far side at another little beach with a cove. Maybe there is a canoe there with a
  clue. That is another room.
- **Swimming.** You can swim out a little way from the beach.
- **Diving.** Press a dive button and you go under, into a side-scrolling 8-bit view where you swim side
  to side, as if swimming along the coast.
- **A detail Tom would love:** if someone is under the water and another player is fishing, the diver
  sees the line come down into the water with a little hook on it.

*(Claude's notes)*
- The line and hook cost almost nothing to draw. The game already has to know who cast where, for the
  finding rules. The underwater view only draws a line at that place.
- The real work is the underwater view itself: a second kind of view, with its own art and movement.
  The same side view would also serve the platformer challenges, so it is built once and used twice.
- A secret entrance is the same idea as a hidden item: what it is, where it is, and how it is found.
- Seeing a hook from below also tells the diver where someone is fishing, which is information, and
  information is story.

## What we already have to build on

Avatars and looks, maps, items that can be held, the online room, chat, shared games (Connect Four,
the jukebox), and screen capture. Smooth movement and things in the world you can use are being built
for the lab anyway.

## The hard new parts *(Claude's notes)*

- **Real secrets.** The online room today is open: anyone with the room code can read everything in
  it. Votes, idols, private chats and a searched backpack need a server that enforces who sees what.
- **Slow play.** A round runs over days and across time zones. It cannot only work when everyone is
  online at once.
- **Voice.** Plug in an existing voice service rather than build one.
- **A story log:** who did what and when, for the narrative, the edit and the jury.

## Where to start *(Claude's suggestion, not confirmed)*

Tribal council: the parchment, the vote and the suspense reveal. It is the heart of the show and it
works as a piece by itself.

## The morning drive (Tom, 2026-12-02): decisions from a voice call

Recorded from a voice call while Tom drove. **Nothing here is built.** No engine (`src/`) changes. Lines marked
"Claude's suggestion" are Claude's, agreed or left open as noted. Where this disagrees with something older in this
file, this section wins and the older line is named.

### Tools and smart items
- **Starting tools are NOT a special setting.** "the machete could just be an item, like all other items, and the
  host just has control over when he pops it in. And where he pops it in." (This replaces yesterday's open question
  about earning the tools in an opening challenge: the host can stage that himself by when he drops them.)
- **Key items are smart items. They can never be lost.** "The key items to the game need to be smart items that
  can't be lost." Machete, pot, flint. Left out on the map, they go back to their spot after a while. "i don't want
  to just drop it in the middle of the map and lose it forever." Not like Minecraft.
- **The host can make ANY item a smart item, "even a coconut".**
- **A smart item's home is wherever the host decides.** Simple version: a fixed rack players cannot move. Homes are
  not tied to the shelter, because the shelter may be broken down and rebuilt.
- **Idols are NOT smart items. "idols can be stolen."**
- **Machete:** only the holder can cut bamboo and cassava. If the holder closes the game or disconnects, it goes
  back to its spot after a **30 second grace period** (the grace period is Claude's suggestion; Tom said yes).
- **Checked (Tom asked):** no tool is built. There is no machete, pot, flint or smart item in the code today, so
  nothing returns to camp yet. What exists: shaking a palm, pulling cane from bamboo by hand, things falling and
  being picked up, the backpack.
- **Claude's flag, to settle:** "only the holder can cut bamboo" disagrees with the pattern below ("there is always
  a slow way without"), and today anyone can pull cane from bamboo by hand. Which wins for bamboo?

- **SMART ITEMS ARE BUILT (2026-12-02, Survivor files only, no `src/` change).**
  - **Placing one:** in the host's Items, pick an item, and "Smart item" is ticked for gear (the host can tick it
    for any item, "even a coconut"). Tap the map: the item sits there on a **rack**, in plain sight. That rack is
    its home.
  - **In the game:** face the rack and press {A} to take it; {A} at the rack again puts it back. While you hold
    it nobody else can, and the backpack says it is the tribe's.
  - **It can never be lost.** It is either on its rack or with a player. If the holder leaves the game it goes
    home by itself after 30 seconds. The host's page keeps that watch (it stands in for the server), and the host
    can also "Call it home", move the rack, or remove it from its card.
  - **The machete works:** bamboo takes one chop with it, and five slow pulls by hand (it was three).
  - **The pot, the flint and the fishing spear** can be placed, taken and returned the same way. They do nothing
    yet: that is fire and cooking, next.
  - **Not built:** setting a smart item down somewhere else on the map (it can only be on its rack or in a hand,
    so there is nothing to lose), cutting cassava (no cassava grows yet), and opening coconuts with the machete.
  - *(Claude's catches for the fire and cooking step, against the lines just below.)* Two things built earlier
    this morning disagree with what Tom decided on the drive: fish and cassava can be eaten raw now, but "cassava
    and fish only count as food after the pot on a lit fire"; and a coconut is eaten straight from the backpack,
    but it should first be opened, "quick with the machete, slow by bashing on a rock". Both to be put right
    when cooking is built.

### Pot, fire, flint
- **The pot cooks.** Cassava and fish only count as food after the pot on a lit fire. "The pot actually has
  function."
- **Every tribe must be able to start a fire without the tribe flint, but painstakingly.**
- **Wild flint:** hidden in the jungle inside camp bounds. One use. Then it respawns far away in a different spot,
  "so you would have to do a little search party to go find it."
- **Tribe flint:** a smart item at camp. Relights the fire any time.
- **Fire goes out when it is not fed firewood. A fully fuelled fire lasts 8 real hours.** (Claude suggested 12; Tom:
  "Let's go harsher.")
- **Coconuts:** quick to open with the machete, slow by bashing on a rock.
- **The pattern:** the tool makes it quick; there is always a slow way without.
- **BUILT (2026-12-02, after Tom: "Go for it. Start building"). Every number is in one place, `FIRE` in `data.js`, to
  be turned.**
  - **The fire pit** is a thing the host places (Items, "Camp"). Building one from stone comes with building. Every
    player sees the same fire: what it holds is kept with it.
  - **Firewood:** face any big tree or a mangrove and gather, three presses a stick. A tree gives 2 sticks, then no
    more for 8 hours. A backpack carries 6.
  - **Burning:** a stick is 1 hour. A fire holds 8 hours at most. Sticks go in cold and wait, or onto a lit fire.
    When the wood is gone it goes out by itself.
  - **Lighting:** the tribe flint (a smart item) lights it at once, every time. A loose flint, one the host hid or
    gave, lights one fire and is used up: that is the wild flint. With no flint, rub sticks: 30 presses.
  - **The pot** goes on the fire and stays there, out of everyone's hands. It holds 3 things. Each cooks for its own
    minutes (the food table), and only while the fire burns: if the fire dies the cooking waits. Cooked food is
    taken out into the backpack. The pot comes off only when it is empty.
  - **The host's hand:** tap the fire on the map for its card: how long it has left, what is in the pot and whose,
    and Light it full, Fill it up, Put it out, Finish the cooking, Move, Remove. Firewood and bamboo are in the
    catalogue under Materials.
  - **Claude's calls, for Tom to overrule:** anyone at the fire can take cooked food out of the pot, whoever put it
    in (the host's card shows who did); the number of rubs; 2 sticks a tree; a stick is an hour.
  - **Not built:** the wild flint hiding itself and moving after it is used (today the host hides one by hand);
    building the pit from stone; a fire pit set in each camp from the start.

### Camp and shelter
- **Day one camp is nearly bare:** tribe flag, well, tree mail post, tool rack (Claude's suggestion; Tom said yes).
  The rack is the ready home for smart items.
- **The shelter is "a little home base that the players can go in".**
- **Crafting, like a typical crafting game:** gather the material, and once there is enough, convert it into the
  shelter and place it. (This replaces Claude's idea of building in visible stages.)
- **Place it anywhere for now:** open ground inside camp bounds. Not on water, trails, the well, or rocks. In the
  jungle, clear the bushes first, which needs the machete.
- **Maybe:** the shelter can be broken down and rebuilt elsewhere.
- **Each player builds their own bed in the shelter.** It is where you spawn back at camp. Two tiers: a mat, then a
  pillow from a comfort reward.
- **Shared tribe store, maybe a wood pile.** The host sees who brought what.
- **NOT ANSWERED YET (Claude's proposal):** bamboo is for building, cut with the machete; firewood is fallen sticks
  and driftwood picked up by hand. Ask Tom.

### Gathering and eating (spitballing: keep the options open)
- **Gather:** bamboo, palm leaves, stone, firewood, coconuts, fish, cassava. Tom also mentioned chicken, eggs,
  rabbit, snails. (Claude's note: rabbit is not in what we read about the show's Fiji seasons; the rest is.)
- **Not eating never punishes anyone.** "you don't want people to have to dedicate their entire life to a game ...
  this is supposed to just be kind of a social game for fun. Most people still have jobs."
- **The reward is for the tribe:** the score is the average of how well everyone ate. So the best move is getting
  every tribe-mate to log in and eat.
- **Foods have different values.** Coconut low. Fish, chicken, eggs higher. A reward feast is a big head start. If
  the other tribe out-eats the feast tribe, the feast tribe loses its bonus.
- **Eating stays private.** The host sees everything. At the challenge reveal the better fed tribe is shown, and
  who did not eat. (As in ORGs where you may not tell tribe-mates your score before the reveal.)
- **The score resets after each reveal.** "every round is a fresh chase."
- **The bonus is the host's call each time** (Claude's suggestion).
- **Build the plumbing only:** count who ate what and its value. How it is used stays open.
- **THE FOOD ECONOMY, AS TOM SET IT (2026-12-02, later the same day). This replaces the numbers in the entry below
  it, and one decision from the drive.**
  - **The target:** "I want players to have to eat like 2 times a day. And a hard core player maybe like 4 or 5 to
    stay in that full zone. But eating would require fishing and gathering and fire etc as resistance. This economy
    has to be tough but not needlessly annoying. But also not abundant."
  - **Half steps:** "I think belly should go half steps too." The belly goes empty, half low, low, half high, full,
    half green, green. The number of the step (0, 0.5, 1, 1.5, 2, 2.5, 3) is what it earns in points an hour.
  - **Raw for less, cooked for more:** "Could some food be eaten raw for less points and cooking boosts it." This
    replaces the drive's "cassava and fish only count as food after the pot". Fish and snail are the same ("Snail
    and fish maybe should be equivalent"). Cooked cassava above raw fish stays (Tom: "True. Great catch", after
    asking whether it really is better: it is the most work on the list).

    | Food | Raw | Cooked | Minutes to cook |
    |---|---|---|---|
    | Coconut | 1, once opened | none | opened at once with the machete, or six bashes on a rock |
    | Fish | 1 | 2 | 5 |
    | Snail | 1 | 2 | 5 |
    | Cassava | cannot be eaten | 1.5 | 10 |
    | Egg (reward) | 1.5 | 2.5 | 3 |
    | Chicken (reward) | cannot be eaten | 3 | 8 |

  - **How long it lasts** *(Claude's numbers, worked out to hit the target; Tom has not confirmed them)*: 12 hours
    from full to empty, draining 2.5 times faster at the top than at the bottom. From full that is about 2 hours on
    full, 2.5 on half high, 3 on low, 4 on half low. One good meal is worth about 13 points; two meals a day about
    25; five a day about 40. *(Claude first said 8 hours and "about 21 and 37"; with half steps those came out too
    low and too short, so this corrects it.)*
  - **The pot holds 3 things at once** (Claude's suggestion, not objected to). So six tribe-mates on cassava is two
    pots, 20 minutes of cooking, and that leaves each on half high, not full; six on fish is 10 minutes and full.
  - **The bar is a wedge (Tom, 2026-12-02):** "Is it possible to make the food bar a wedge shape like I had before?"
    Shown two samples, he chose his own: "Do A. That's sweet. Then as the level drops the bar goes down too." Tall
    on the left, a thin tail on the right. Six cells, one a half step; the two tallest are green and only show
    while there is green. The filled part is what is left of the meal and it empties from the tall end. The cell
    being used up sinks as it drains, so the bar is always moving. Built, on the player's screen and on the host's
    card.
  - **Small, in the corners (Tom, 2026-12-02):** "Food bar can be fairly small up in the upper left corner ... and
    maybe the item that you're holding shows up on the right side, the right corner." "Your backpack could be in
    upper right too. Pack in the most right slot as it's perpetual for the most part unless, of course, you drop it
    and then that slot would go away ... as things come in, they slot next to it to the left." So: the wedge is
    small, top left. Top right is a row of small slots: the backpack on the outside while it is on you, then each
    tool in your hands to its left. Set the backpack down and its slot goes; the rest move out to the edge. Built.
  - **The math, checked again (2026-12-02, Tom: "Do another pass at the math ... We need to make sure we are not
    over shooting").** From the code as built. One meal: coconut or raw fish 5.2 points (lasts 7.3 hours), cooked
    cassava 9.1, cooked fish or snail 13.3 (12 hours), cooked egg 17.9, cooked chicken 22.7. A day on cooked fish: 1
    meal 13.3; 2 meals 22.7 to 26.6; 3 meals 32.1; 5 meals 37.6; eating every 2 hours all day 42.2; the ceiling is
    48. So the hardest grinder earns about 1.6 times an ordinary player. A chicken is worth 9.4 more than a fish
    meal: the host's pressure valve. Not overshooting.
  - **Coconuts, counted (same day). NOT DECIDED.** A coconut only fills to low, but a player can stay parked at low
    all day on 6 coconuts for about 21 points, close to two cooked meals; the same effort spent cooking earns about
    double. Palms inside each camp's bounds: Tavua south-east 61, Tavua south 82, Tavua north-east 101, Monu 103,
    Monuriki 113 (average 92). At 2 coconuts a palm and no regrowth, a tribe of 6 that all grinds strips an average
    camp in about 5 days; half grinding, about 10; everyone casual, about 15. Tom's thoughts so far, none settled:
    spread resources evenly between camps; "my gut is telling me that the coconuts probably shouldn't grow back";
    maybe a palm gives 2, grows 1 more, then is dead; or size the supply to a week, so a whole tribe can grind for a
    few days and then feels the scramble, which pushes players into different jobs (fishing, snails, coconuts).
    Claude's flag: a weekly refill and palms that die pull opposite ways. Also found: firewood is not scarce (1,500
    to 7,200 stick-giving trees in a camp).
  - **BUILT so far:** the half steps on the player's bar and on the host's card, the points, every raw and cooked
    value, eating a cooked thing, opening a coconut (machete or rock), and "ready to eat" foods in the host's Items
    so he can hand them out. The fire, the pot at work, the cooking, firewood and flint are built too (see
    "Pot, fire, flint").
- **(Earlier the same day.) THE BELLY IS BUILT (2026-12-02, Survivor files only, no `src/` change).** What is in the game now:
  - **Eating:** MENU, BACKPACK, EAT, then pick a food you carry. Coconut and cassava (low) fill the belly to the
    end of the low zone. Fish and snail (high) fill it to full. Chicken and egg (special) go past full into the
    green. A food that cannot fill you any further is not eaten and not used up.
  - **The bar** is on the player's screen under the backpack: the standard bar with a mark where low ends, and a
    green piece past its end only after special food. Green drains first.
  - **It drains in real time**, game open or closed. Fast at the top, slow at the bottom, as Tom drew it twice.
    Full to empty takes 2 hours, the number on his first sketch.
  - **The food score** is how full you were, added up over time. An empty belly adds nothing. One meal from
    empty is worth about 0.24 (coconut), 0.78 (fish), 1.05 (chicken).
  - **The host sees** each real player's belly and food score on their card. The host's own sprite has a belly
    too, because he is a real player.
  - **Every number is in one place** (`data.js`, `BELLY` and `FOOD`): hours to empty, where low ends, the size of
    the green zone, how much faster the top drains, and each food's level.
  - **Not built:** the tribe average and its reveal, the reset after a reveal, cooking, and leaving out a player
    who is on leave (there is only one real player per device until the server). The pretend cast do not eat.
  - **Still Tom's to settle:** 2 hours against something longer ("most people still have jobs"), and whether the
    belly should only run during the hours the schedule says the game is on.
- **The belly (Tom's sketch, 2026-12-02).** How "how well you ate" is counted. Eating fills your belly. It drains
  in a straight line to empty (his sketch: full to empty in 2 hours). **The fuller the belly, the faster your score
  builds; an empty belly builds nothing.** "Keeping the stomach filled before it goes down is how you maximize the
  mechanic." So the score is how full you were, added up over time. Not built.
  - **Tom, 2026-12-02: "Staying topped up should be kinda hard tho."**
  - **Tom, 2026-12-02: the drain is not a straight line** (his sketch drew one). "The lower it is, the faster it
    drains. The higher it is, the more steady it is." So dense food like chicken fills the belly high and scores
    for a long time; a coconut fills it low and is gone quickly. (Claude first suggested the opposite curve, fast
    at the top; Tom's rule replaces that.)
  - **Tom, 2026-12-02: food comes in levels.** Every food is sorted into one. The level is how high it can fill
    the belly.
    - **Low:** coconut.
    - **High:** fish, snails ("snails would match fish"). The best you can do by your own work.
    - **Extra high:** chicken, eggs. Reward food only (the host provides it). "It might be good if only reward
      food was enough to make it max out."
    - His words for it: "the standard is low and high, with extra high as an option." (He first called them low,
      med and high; same three levels.) Cassava and anything new still need a level.
  - **Tom's second and third sketches, 2026-12-02: one curve, three zones, and the "standard view".** One belly
    curve split by two bars: extra high on the left (he shaded it green), then high, then low as a long tail. A
    food drops you onto the curve at its own level. **The "standard view" is the high and low zones only**: that
    is the belly a player normally sees. The green extra-high zone is a bonus on top, there only after special
    food. **Confirmed by Tom:** "Green only shows after eating your special food item you either found cuz the
    host provided it or the feast etc. The other two are the standard bar, which a player would see." So special
    food reaches a player two ways: the host hides or drops it to be found, or it is won as a feast.
  - **OPEN, Tom to settle:** both sketches draw the curve steep at the top with a long slow tail at the bottom.
    His words the same morning said the opposite ("the lower it is, the faster it drains"). Not built either way.
  - *(Claude's notes on that curve, for Tom to decide.)* It only works if each food has a ceiling (a coconut can
    never fill past "low", however many you eat); otherwise ten coconuts reach the steady top and dense food stops
    mattering. First numbers (placeholders: coconut fills to 40%, fish 70%, chicken 100%; drain eight times faster
    at empty than at full): one chicken meal scores about 14 coconut meals, and a player living on coconuts with a
    few logins a day scores almost nothing. Check that against "most people still have jobs" and against "if the
    other tribe out-eats the feast tribe, the feast tribe loses its bonus".
  - *(Claude's notes, for Tom to decide.)* Eating early tops the belly up, never past full, so nobody can eat ten
    coconuts for ten times the score. Each food adds its own amount (coconut a little, fish more, chicken and eggs
    most), which is the "foods have different values" line above. Two real hours may be short for people with
    jobs and sleep: a longer belly, or counting only the hours the schedule says the game is on, would keep it in
    step with "not eating never punishes anyone". The same idea is used in Valheim, where it is well liked.

### The hook and the host
- **The hook:** a real open world in 8-bit, on a set superfans recognise. "the open world aspect of an 8 bit game is
  just very uncommon or unheard of."
- **The host view IS the game.** "i very much imagine myself as the host, dropping items ... almost role playing as
  Jeff Probst, and like that's the game to me. And then the players in the game are almost just people i need to
  play the game with me."
- **Host screens: in between a plain app and 8-bit.** Speed and efficiency first, "but beautiful, with pictures". A
  scrolling catalogue of items with icons, a bit whimsical like Minecraft's crafting views. (This softens the older
  line that the host's screens look like a standard phone app: still fast like one, but dressed in the game's art.)
- **Dropping an item:** tap its picture, then tap the spot on the map.
- **The host map tidy-up is a GO.** The map is his live control centre with all his controls. Rules, schedule and
  games go behind a menu button.
- **Player list on the map:** tap a name, the map jumps to that player and follows them until he taps away.

### Map, areas, art
- **Tighten the bounds.** Each area is a clean, well designed, well decorated set.
- **Buildings and props in three-quarter view,** like the Noah tent, well and ovens. Keep the current shelter look:
  roof overhang, palm leaves. (The ground stays top-down.)
- **Match the real set. Players can go inside buildings.** Example: cameras on tripods at the camera base camp. Fill
  gaps with imagination and label what is invented.
- **Season one theme:** classic Survivor, old school strength challenges.
- **Three showpieces:** one tribe camp (the lone one on its own island), the best known challenge area, and Tribal
  Council.
- **Bounded areas become separate rooms in a network. The open island is the overworld.** Areas unlock over the
  season.
- **All transitions smooth, never a snap.** Use them for 8-bit cinema.
- **Pinch zoom is DROPPED. Nothing goes to Tyler.** (This closes "Player zoom: asked for, NOT built".)
- **Instead:** a small hollow silhouette of the island in the corner, with one dot for where you are. Silhouette
  alone. **Checked: it needs no `src/` change.** A story can draw over the screen already (`G.overlays`), and the
  island's shape can be taken from the chart the story already has. It gives away no trail and no secret.
- **Hills:** try cliff-edge lines.

### Answers from the drive, part two (Tom, 2026-12-02)
- **Bamboo: slow by hand, quick with the machete.** The slow way stays. (This settles Claude's flag above: the
  machete holder cuts quickly; anyone can still pull cane by hand, slowly.)
- **Bamboo is for building. Firewood is fallen sticks and driftwood, picked up by hand by anyone.**
- **The three showpieces: Monuriki's camp, Mana's challenge beach, Tribal Council.**
- **Rabbit is dropped.**
- **Chicken and eggs are special reward foods. Only the host can provide them.**
- **Snails are creatures like fish: "like MOBs", living in the world, that you catch.**

### The host's control centre (BUILT 2026-12-02, Survivor only, no `src/` change)
Tom: "The map is the host's live control centre with all his controls on it. Rules, schedule and games go behind a
menu button. BEGIN must stay easy to find. Item catalogue with pictures: tap the picture, then tap the spot on the
map. Player list: tap a name, the map jumps to that player and follows until he taps away. Speed first, but
beautiful, with pixel icons."
- **The map has a dock: Live, Items, Players, and a Menu button.** The dock is the old sheet, kept low: it rises
  when he taps a tab and drops out of the way when he picks something to place or someone to follow.
- **Menu** opens a page of its own over the map: Season (rules, cast, BEGIN), Schedule, Games. "‹ Map" goes back.
  This replaces "Two modes: Setup and the Control room": Setup is now the menu.
- **The menu is its own small button on the map (Tom, 2026-12-02).** "The way map and menu work is jank ... the
  menu should really just be its own small button and a new view. The slide up thing is fine, it's just confusing
  when it's down it's items and when it's up it's a menu." So: the slide-up sheet is only ever Live, Items,
  Players. A small button at the top right of the map opens the menu as a page of its own (Season, Schedule,
  Games), with "Map" at the top left to go back.
- **The map comes first (Tom, 2026-12-02).** The host page always opens on the map, on a phone too (it used to open
  on the player's side, and on the menu when no season was running).
- **BEGIN:** with no season running the Live tab shows one big button, "Set up the season and BEGIN", which opens
  the menu on Season, where BEGIN is.
- **Items** is the catalogue: pictures of what can be hidden (idol, advantage, note, coconut) and of the hiding
  places (bush, fern, rock, log, sand mound). Tap a picture and it is armed; tap the map and it is there. If he is
  too far out to aim, the first tap brings him in on that place and the second places it. Details (which idol, how
  many shakes) are under the pictures. Everything placed is listed below.
- **Players:** everyone by tribe. Tap a name: the map jumps to them and follows. A "Following NAME ✕" chip shows on
  the map. Dragging or tapping the map, or the chip, lets go. Tapping a person on the map still opens their card.
- **Areas** is a switch on the map for the red bounds of every area (it was "in Setup only" before).
- **Not in the catalogue yet:** machete, pot, flint, smart items. They do not exist in the game yet, so they are not
  shown as if they did.

### The host's catalogue of everything (Tom, 2026-12-02)
"Host gets a catalog of all the items we create. Categories of items. Food, comfort, gear, like fishing. And he
can make them smart items or he can put a timer on them maybe etc."

- **Every item we make goes in the host's catalogue**, sorted by category: **food**, **comfort**, **gear** (fishing
  gear is his example). It grows from the Items catalogue that is already built (idol, advantage, note, coconut,
  and the hiding places).
- **Advantages is the official name of the category for idols, advantages and notes** (Tom, 2026-12-02:
  "Secrets should be advantages. That's the official category."). So the categories are food, comfort, gear and
  advantages, plus the hiding places.
- **Per item, the host chooses how it behaves** when he puts it out: a **smart item** (see "Tools and smart
  items": it has a home and comes back to it), or **on a timer** (his "maybe": floated, not decided; what the timer
  does is open).
- Special food (chicken, eggs) reaches players this way too: the host places it to be found, or gives it as a
  feast. See "Gathering and eating".
- *(Claude's note.)* Working assumption for the belly until Tom says otherwise: the shape he drew twice, fast at
  the top with a slow tail.
- **BUILT 2026-12-02 (Survivor only, no `src/` change): the categories and the pictures.** The Items tab shows
  Food (coconut, fish, snail, cassava, chicken, egg), Comfort (blanket, pillow, tarp), Gear (machete, pot, flint,
  fishing spear), Advantages (idol, advantage, note), then the hiding places. Tap a picture, tap the map: it is
  hidden in a hiding place, shaken out, picked up and counted in the backpack, like the coconut. *(The three
  comfort items and the fishing spear are Claude's starters so the categories are not empty; Tom to keep, rename
  or drop.)* The list is defined once, `CATS` in `crew.js`; a new item is one line there, a picture in
  `story_art.js`, and a word in `data.js` (`WORD`, `PILE`).
- **NOT built:** what any of them does. No eating, no belly, no tools at work, no smart items, no timers.

### The host screen experiment (Tom, 2026-12-02): a test page, not the real page
Tom: "A timeline for that day is fine for now. Each part of the timeline should have like a live trigger button ...
can we do an experiment, in a test environment, to test UI options? I'm thinking I want more like an Adobe style
where the map is the work space and there are buttons on the sides and bottom and top. More like tool sets, or
buttons that slide up a tool panel for that button."

- **`survivor_ui_lab.html`** is that test page. It is not linked from the menu and it does not touch
  `survivor_crew.html`. The map is the real set (it reads `set_chart.js`); every button is pretend.
- Three layouts, switched at the top of the page:
  - **A, bottom tools:** tools along the bottom; a tool slides a tall panel up.
  - **B, side rail:** tools down the left edge; a tool slides a drawer out beside the rail; a top bar has the
    menu, the day and clock, the next event and GO LIVE.
  - **C, top, side and bottom:** the same top bar; zoom and areas on the right edge; work tools along the bottom;
    a tool opens a short tray that scrolls sideways, so most of the map stays in view.
- **Tom, after trying it:** "I like bottom so far. Menu should be a settings gear instead, at the bottom. That's
  where you go for the full settings page, to find the game settings etc. Icons need to be cool 8 bit style."
  Done on the test page: the gear is the last tool in the bottom row, the menu button is gone, and every tool
  icon is a 12 by 12 pixel picture drawn in code. Not yet moved into the real host page.
- **Tom, next round:** "Can the timeline look less like an iPhone alarm clock view? ... The 8bit icons are bad.
  Let's use emojis. Gear for gear." His six: gear (settings), person (players), speech bubble (talk), cart (items),
  map (areas), clapper board (run). Done on the test page: emoji icons, and the day is drawn as a timeline (a bar
  for the whole day with a "now" needle; below it the events on a line, done ones faded, the next one a big card
  with GO LIVE, later ones small with their own "Go live").
- **Run is functions, not just a schedule (Tom, 2026-12-02).** "I want the run area to be more like functions.
  Host could do anything. Yes it should have a timeline view for schedule but he should be able to fire off any
  function to bring anyone anywhere. Robust. Timeline just shows the order and maybe also be able to fire things
  off there too." And: "two options, one for full cinematic smooth transition and one just snaps everyone fast to
  that, for testing purpose or just for time save."
  - **Do:** bring WHO (everyone, a tribe, one player) to WHERE (a named area of the set, their own camp, or a spot
    he taps), HOW (**cinematic**: the boat, the walk to marks, smooth; or **snap**: everyone is just there), one
    button. Then more functions: hold in place, release, back to camp, start Tribal Council, start a challenge,
    play a cut scene, record.
  - **Timeline:** the order of the day, and each part can still be fired from there.
  - **Tree mail is under Talk, not Run** (Tom: "tree mail probably should be under the talk area"). Talk holds
    everything the host says: who it is for, a line said now, tree mail, and the calls.
  - On the test page only. *(Claude's check against what is built: the real game already has both moves. The
    gather walks and locks people and the boat cut is the cinematic one; setting a player down at a place is the
    snap. So this is a new front for things that exist, plus "anyone, anywhere", which is new.)*
- **Areas is a panel with a list (Tom, 2026-12-02).** "Areas needs a panel view with the areas listed so I can
  select and go to that area. Sorted by island and type of area." On the test page: every known area of the set
  (the list is the set's own, 44 areas), shown **by island** (each row tagged with its type) or **by type** (each
  row tagged with its island). Tap a row and the map goes there and lights that area up. "All bounds" switches
  every red line on or off.
- **The player card (Tom, 2026-12-02).** "We need a standard player card when you select a player to see their data
  and have an option to send them something or call them I think. There might be a fine line between a player
  card and the talk area for one player. But we can figure out what that overlap is." On the test page: name,
  tribe, in the game or away, where they are, the belly bar (low and high, green on top after special food), what
  they carry, and six things to do: follow on the map, bring somewhere, send something, message, call,
  confessional.
  - *(Claude's proposal for the overlap, Tom to decide.)* The card is the person; Talk is the saying. Message on
    the card opens Talk with that player already chosen, so there is one place where words are written. "Bring
    somewhere" opens Run the same way, and "Send something" opens Items the same way.
- In all three, **Run** is today's timeline with a GO LIVE button on every part (decided, see the quote above).
- When Tom picks one (or a mix), it gets built into the real host page and this test page is deleted.

### The host's tools on the real host page (BUILT 2026-12-02, Survivor only, no `src/` change)
Tom, after the test page: "Ok yes this is all close enough to what I want. Go for it."

On a phone held upright, `survivor_crew.html` now works the way the test page's layout A did:

- **The map is the work space.** A row of six tools along the bottom, with emoji for icons: Run, Items, Players,
  Talk, Areas, Settings. A tool slides its panel up; the same tool again, or the cross, puts it away.
- **Settings (the gear)** opens the full settings page: Season, Schedule, Games. The old menu button is gone on a
  phone.
- **The Player or Host switch moved to the top**, so the bottom is free for the tools.
- **Run** has two views. **Do:** bring who (everyone, a tribe, or one player) to where (the two built gathering
  places, or any area of the set), how (**cinematic**: boat and walk to marks; or **snap**: everyone is just
  there), then hold, speak, release; plus cut scenes and recording. **Timeline:** the day's schedule, each part
  fired from there, as before.
- **Talk** is everything the host says: the spoken line (works while players are gathered and held), tree mail
  (a place holder marked "Not built"), and the calls and chats (still marked "Mock").
- **Areas** lists all 44 areas, by island or by type. Tap one: the map goes there and lights it up, and "Bring
  people here" hands that place to Run.
- **The player card:** tap a name in Players (the map still jumps to them and follows). The card shows who they
  are, their tribe, what they hold and where they are, with Follow, Bring somewhere, Message, Call, Confessional.
  Message, Call and Confessional open Talk with that player chosen; Bring somewhere opens Run the same way.
- **Sending an item to a player goes into their backpack** (Tom, 2026-12-02: "We don't need to send items to a
  belly. Only sending items to a player via their pack."). BUILT: "Send an item" on the player card opens Items
  with that player's backpack as the target; tap an item and it is in their pack. The card lists what the host
  has sent. The player on this device gets it in the game's own backpack, with a line on screen. Nothing is ever
  sent to the belly: food only counts when the player eats it.
- **Real and not real.** Real: every move above, snap included, for the cast and for the player on this device.
  Not built: tree mail written by the host, the belly shown on the card, the
  restyled timeline from the test page (the day still shows as it did). Calls stay simulated, with their label.
- **On a computer or a phone on its side** the tools row is not shown: the same five panels are tabs beside the
  map, and the menu button is still there.
- `survivor_ui_lab.html` (the test page) is still there for trying further ideas.

### Doing things together (Tom, 2026-12-02): an idea, NOT built
"I want there to be co op mechanics too. Ways players have of doing things together inside the game as a way to
build bonds. Like imagine a log that's too big to bring alone so you have to find a friend to log on the same time
as you and go to it and team lift. Then one player controls the journey back. Just needing the second player to
grab, so the mechanic now lets them walk with the log. Same for like building a shelter. Everyone on the team has
to be present and do a simultaneous action."

- **Two-player things:** a log too big for one. A second player grabs it, and then one of them steers the walk
  home.
- **Whole-tribe things:** raising the shelter. The tribe is there together and acts at the same moment.
- **Why:** to build bonds. Who you do things with is part of the social game.
- **DECIDED (Tom, 2026-12-02):** "Some things have expectation for whole tribe to be present. And if they are not
  that really has to be a penalty. That's the reality. But that will be decided by the thing."
  - **Each thing sets how many it needs, and what missing it costs.** There is no one rule for all.
  - **Shelter: the whole tribe.** For now this is the only one.
  - **The shelter's penalty is the wait itself** (Tom, 2026-12-02): "Imagine being a day late in the shelter coz one
    player was not on. That's great social game." The tribe has no shelter until everyone is there together. The
    blame lands on the missing player, by the tribe, not by a rule.
  - **The host can lift the head count** "for extenuating circumstances". His examples: "A player gets sick or dies." Real life comes first.
  - **Dropping or benching a player** (Tom, 2026-12-02): "Just might have to drop a player or bench them temporarily
    depending. If a player is benched they wouldn't count." So a player can be **dropped** (out of the season; the
    schedule already has "Someone dropped", which lays the days out again) or **benched** (out for now, back
    later). A benched player does not count toward a head count, so the tribe can build without them.
**This is not the challenge sit-out** (Tom: "benching is normal for challenges but that's different entirely.
    That's in the context of that one challenge only. Totally unrelated."). Sitting out one challenge is ordinary
    play and has nothing to do with head counts. **The words, agreed by Tom:** the challenge one is **"sit out"**; this one is **"on leave"**.
  - **On leave, the rules (Tom, 2026-12-02: "You have all the answers right."):** host only. A player on leave does
    not count toward a head count, does not count in the tribe's food average, and cannot be voted out.
  - **BUILT 2026-12-02 (host page):** "Put on leave" and "Back from leave" on the player card; an "On leave" tag on
    the card and in the Players list; a player on leave is not brought to any gathering, so at Tribal Council
    they neither vote nor can be voted for; they stop wandering; it is kept with the season. **Not built** (because
    the things themselves are not built): leaving them out of a head count and out of the food average. So the host needs a control for it:
    let this tribe build without a named player.
  - **Later, maybe:** a giant log needs 2, a giant rock needs 3.
  - **Players need a reason to want them** (Tom, 2026-12-02: "We need to give players a reason to want to chase
    them tho", as Claude read it). *(Claude's suggestions, not decided: a giant log is the big timber, so it burns
    for hours or makes the shelter better; a giant rock makes the fire pit; and the host can hide something under a
    rock, so three players find it together and have to decide who keeps it.)*
  - This is a chosen exception to "not eating never punishes anyone": that line is about food. Not showing up for
    a whole-tribe thing does cost something. For the shelter the cost is the wait (see above).
- *(Claude's checks against what is already decided, for Tom; written before the decision above.)*
  - "Everyone on the team has to be present" pulls against "you don't want people to have to dedicate their entire
    life to a game ... Most people still have jobs." Six people online at one moment is hard. Ways through: do it at
    a scheduled camp time (the schedule already has them and the host can gather a tribe), or need most of the
    tribe and not all, with late-comers adding their part afterwards.
  - "Not so punishing" (the lost tool comes home): a log should not be lost if a carrier drops off. The 30 second
    grace already written for smart items fits here too.
  - It needs players really sharing one world at the same time. Today the other cast members are simulated on
    one device, so this waits for the real server.
  - It fits the show: tribes carry heavy things together and build the shelter together.
  - The host sees everything, so "who lifted with whom" becomes something the host can see.

### The host plays the raw game (Tom, 2026-12-02): a rule
"The host should be able to play the whole game flawless with no patches or bugs or workaround. The raw game in
pure form. Contestants only get the limited console view."

- **The host's map is the real game, seen from above and zoomable.** Whatever a contestant can do, the host can do
  from his map, by the same rules, not by a second copy of them.
- **Contestants get the console only:** the small screen, the mini map, no zoom.
- **Tom, when asked whether to build it that way:** "Yes one game. One server one map one host. The host is the
  main player if you recall. It's his game. The castaways are his. They view the game and interact in the limited
  way we allow with their limited console view. The host is all powerful and controls the game from his tower."
- **BUILT 2026-12-02 (Survivor files only, no `src/` change): the host's body is the real game.**
  - With Roam on, the first tap starts a copy of the real game out of sight (`survivor.html?host=1`) and sets its
    hero, the host, down where he tapped. From then on the sprite on the map IS that hero: the map only shows
    where the game says he is.
  - A tap close by, or press and hold with Centre on, pushes the game's own direction buttons. He walks, runs,
    stops at things and takes boats by the game's rules.
  - **Use** presses the game's own {A} on whatever he faces. Three shakes of a palm, the coconut falls, he picks
    it up: all of it the game's, none of it copied. The copied version from earlier the same morning is deleted.
  - When the game needs an answer (words, a menu, a panel), its own screen comes up small on the map with its own
    buttons: up, down, B, A.
  - What the game says in passing ("Coconut +1") is shown as a line on the map.
  - The host's game keeps its own save, wears the host's look, and sees every castaway. Castaways see him.
  - A real bug in the game was found and fixed on the way: palms and screw pines standing on grass could not be
    used at all, by anyone.
- **The order of the work (Tom, 2026-12-02):** "Real one server is later, when we hook up the server and Discord
  functionality. Making the game have the power. And the fuel. We are just building the vehicle and the tools."
  So for now: build the game and the host's tools so they are right on one device. The server and Discord are
  the engine and the fuel, and they come after.
- **Touch while roaming, made cleaner (Tom, after testing, 2026-12-02):** "The movement was a little tricky cuz the
  zoom of the map conflicts with the navigation by touch of the sprite. Centering worked. But might need a cleaner
  solution." Now: the moment his sprite is in, the map centres on him by itself. **One finger is the sprite** (a
  tap walks him; press and hold, and after a moment he comes toward the finger). **Two fingers are the map** (a
  pinch zooms round him, and never starts a walk). The zoom buttons keep him in the middle too. **Two fingers also move the
  map** (Tom: "Two finger move the map?"): drag with two fingers and the map slides, which lets go of Centre;
  Centre or Reframe brings it back to him. One finger never slides the map while his sprite is in.
- **Settings keeps the tools on screen (Tom, same message):** "The settings are still making the buttons go away.
  Like the old way." The settings page now covers the map only. The Player or Host switch above and the six tools
  below stay put; the gear is lit while Settings is open, the gear again shuts it, and any other tool goes
  straight to that tool.
- **Limits, plainly.** There is no real server yet, so "one game" is still two copies on one device that agree
  about people and about what the host has hidden, but not about loose things: a coconut the host shakes down
  lies in his copy, not in a castaway's. That goes away with the real server, not before. On a phone, two copies
  of the game cost more battery. Not seen on a real iPhone.
- *(Claude's honest note, written before the build.)* The "Use" button built the same morning is the kind of patch this rule forbids: it
  copies three of the game's actions on the host's page. It should be replaced, not grown. The way to obey the
  rule without touching the shared engine: the host's sprite is a real player in a real copy of the game running
  out of sight, and the map is its camera and its controls (a tap walks it, Use presses the game's own button,
  and what the game says is shown on the map). Then everything the game can do, the host can do, for free and
  for ever. Not built. The other way, the engine itself drawing a zoomable view, is a change to `src/` and so
  is Tyler's to agree first.

### Roam mode for the host (Tom, 2026-12-02): the first part is BUILT
"Can you add a roam mode for the host view where they get dropped into the map live and can play from their map?
With the touch navigation that was added? Host can choose to drop his personal sprite into the game visible to
all. And able to fully interact with items and food etc. while still having access as the full host power in his
map that is zoomable. But with a 'reframe on' function to put him zoomed in on his player. Or a center function so
he can walk the player around as zoomed in or out as he likes. As the host only."

- The host's own sprite on his own map, seen by every player. He walks it by touch (tap to go, press and hold to
  steer), at any zoom. **Reframe** zooms in on him; **Centre** keeps him in the middle at whatever zoom he has.
  All the host tools stay in reach.
- **Tom's answer on how it is switched:** "Roam can be a switch on the map. A tap will place the sprite where he
  wants."
- **BUILT 2026-12-02 (host page, no `src/` change):**
  - A **Roam** switch among the map's buttons. On: a tap on open ground puts the host's own sprite there. A tap
    close by (within 40 tiles) makes him walk there; a tap far away places him. Off: taps select things as before.
  - **Visible to all:** once a season is running, players see him in the game as the host.
  - **Reframe** zooms in on him and stays on him. **Centre** keeps him in the middle at whatever zoom the host has.
  - **With Centre on, press and hold** and he comes toward the finger (the map does not slide). With Centre off, a
    drag slides the map as always.
  - **Take me out** removes his sprite. Every host tool still works while roaming.
  - He walks straight toward where he is sent and stops if something is in the way: no route is found for him.
- **Asked for next (Tom, 2026-12-02), not built:** "And then have console view too, for fun he can use. To see the
  mini map and no zoom just like a real player." So the host can also play his sprite in the console, the way a
  player plays. *(Claude's note: that is the Player side of this page with the host as the one being played. It
  would also give him "fully interact with items and food" for free, because the console is the real game.)*
- **Tom, 2026-12-02: "The map should be able to do it all. And the controls for the map sprite need to be more
  compact and better. Upper right out of the way. All top buttons should be small like the bottom bar."** BUILT:
  - Every button on the map is now small, an emoji and one word, like the tools. Top left: Bounds (the red lines)
    and who is being followed. Top right, in a column: Roam, and once his sprite is in, Reframe, Centre, Use, Out.
    "Whole set" is gone (the zoom's own All does that).
  - **Use** is the host's hands on the map. It works on what his sprite stands next to: a hiding place gives up
    what is in it (and is marked found by the host), a palm gives a coconut, bamboo gives a cane. A line says what
    he now carries.
  - So the map is where the host does things; the console view he also asked for stays an extra, not the way to
    reach anything. *(Claude's reading of "the map should be able to do it all".)*
- **Still not built on the map:** picking up things lying on the ground, eating (not built for anyone), tools,
  and keeping what the host carries when the page is closed.
- **(Earlier note, now out of date in part.)** NOT built: the host picking things up, eating, or using items as his sprite ("fully interact with items and
  food"). His sprite is also not kept when the page is closed.
- *(Claude's notes.)* The game already shows a host character to players when he gathers them, so "visible to all"
  has a path. The hard part is "fully interact with items and food": the host's map is its own drawing, not the
  game, so picking up and using things has to be built for it (or the host's body has to be the game itself, which
  is not zoomable). To be planned with Tom before building.

### What Tom asked Claude to find out
1. **Which camp sits alone on its own island: two do.** Monuriki has one camp (south-west beach) and so does Monu
   (south-west beach). Tavua has three. Claude's pick: **Monuriki.** Its camp is the firmer of the two in the
   research, Survivor 50 used it, the camera camp Tom gave as his example is right beside it, and it is the island
   superfans know from the film Cast Away. Against: it is the smallest and most crowded island.
2. **Which challenge area is the most used: the research does not say.** Mana has two, the challenge field (mown
   arenas with a platform) and the challenge beach (with its pier). Nothing we read counts uses. Claude's pick for
   "best known": **the challenge beach.** It is the one named on public maps ("Survivor Mamanuca Challenge Arena"),
   and its pier gives the boat arrival for 8-bit cinema.
3. **Build first (Claude's recommendation): the host's control centre.** The tidied map, the item catalogue with
   tap-the-picture-then-tap-the-map, and the player list that follows. Everything else today (tools, smart items,
   flint, food) starts with the host dropping an item, so it comes first.

## The name and the emblem (Tom, 2026-12-02)

- **The game is called SURVIVE.** Tom: "The game name is going to be SURVIVE."
- **The slogan is GATHER . BUILD . ENDURE.** Tom: "Gather build endure is great."
- **The emblem is Tom's own design**, worked out with him step by step: a wide oval with a gold rim; inside it a
  sunset over the islands; the name on a dark pill under the oval; the slogan round the top. It is not the TV show's
  logo and is not meant to look like it.
- **Tom's rules for it:**
  - The scene is clean, no speckle. One flat horizon. The sun sits on it between the hills, and its light runs
    straight down the water. Near land sits lower and darker; far hills are paler. Keep the palms, the boat and the
    hills.
  - The slogan letters are all upright, thin, never touching, and follow the oval's curve exactly: every centre the
    same distance from the rim, one equal step from each to the next, the left half the exact mirror of the right.
    GATHER and ENDURE have six letters each; the I of BUILD is on the middle line.
- **Where it is:** the loading cover shows the whole emblem. The title screen is only 160 dots wide and the emblem
  with its curved slogan is 213, so there the slogan runs straight along the top with the badge under it.
- **How it is made:** `tools/survivor_emblem.py` draws it and writes `stories/survivor/emblem.js` (the picture as
  code, in the game's 16 colours read from `src/palette.js`). Change the tool, not the file. `--check` says whether
  the file is up to date.
- The folder and file names still say "survivor"; only what players see was renamed.

## Decision log

- 2026-11-30: Tom laid out the concept. Concept only; nothing to build yet.
- 2026-11-30: The backpack is a storage container you carry and must keep track of, not the player's
  menu (Tom, correcting Claude's first summary).
- 2026-11-30: If Discord is used, it stays in the background. Everything the player sees and does,
  chats included, is inside the 8-bit game (Tom).
- 2026-11-30: Discord is not a barrier for this crowd: they all have accounts and are at home in it.
  It is not a factor in the design (Tom, correcting an earlier note).
- 2026-11-30: Discord is the way to go for text (for sure) and voice (in the background, as long as it
  feels seamless). The game keeps its own screens for everything (Tom).
- 2026-11-30: Production runs the game from the Discord server and can follow every chat. At least one
  production person must be in every chat and on every call, one-on-one included. Players want
  notifications for missed calls and messages, then read, listen and reply inside the game (Tom).
- 2026-11-30: Tom asked for the show's real categories to be encoded (challenge kinds, rewards, idols,
  advantages, Shot in the Dark) so production has each rule ready. First rulebook list drafted; Tom to
  correct. Camp life added: collect bamboo and coconuts, craft a cot or shelter, comfort rewards you
  can use at camp (Tom).
- 2026-11-30: The production screens are a normal phone-app style, not 8-bit, with the 8-bit map built
  in for hiding items. Giving an item puts it in the player's backpack. Items can be hidden in water
  and caught by fishing, and the finding rule can change each time (Tom).
- 2026-11-30: Finding a hidden item must take effort and time (shake a tree three times, and the
  like); never just walking into it. Escape-room style mechanics are the direction. Vision only (Tom).
- 2026-11-30: When the host speaks, everyone is gathered in a wider, more cinematic view, moving is
  off, and sprites walk themselves smoothly to their spots; never a snap. The call is on Discord. Map
  size and scale still to be thought through (Tom).
- 2026-11-30: Day and night: Tom leans toward each player's sky following their own local time,
  because the cast is spread across the world. Not settled.
- 2026-11-30: Day and night, new favorite: the island keeps its own clock with two or three nights per
  real day, shared by everyone, so night-time mechanics become possible (Tom). Not settled.
- 2026-11-30: Day and night is a setting each crew chooses for their season (island clock, own local
  time, host's time, or fixed), not one fixed rule (Tom).
- 2026-11-30: Day and night may simply follow the stage of the game (night after tribal council), and
  the crew sets the timescale. Movement should become more fluid and weighty; map size and how people
  move around are still open (Tom).
- 2026-11-30: The world is rooms (camp, several jungle and beach rooms), with secret rooms to discover,
  a jumping route over the rocks to a hidden cove, swimming, and diving into a side-scrolling
  underwater view where a diver can see another player's fishing line (Tom). Vision only.
- 2026-11-30: Three views are wanted in the end (top-down, side-scrolling, three-quarter). Start in
  top-down. Build it as a test area, listed in the menu for Tyler to explore (Tom).
- 2026-11-30: Sketch 1 built: four rooms, tree mail, the secret gap, the idol in the tree, the backpack
  as a thing in the world. One player.
- 2026-11-30: Sketch 2 (Tom): angles in the look, walking on a slant (eight ways, tile by tile), the
  backpack on the player's back, and things fall to the ground and are collected by walking over them.
  Free movement at any angle is recommended for later and is not built.
- 2026-11-30: Sketch 3 (Tom): a mock-up of the host and production view (one zoomable map of the island,
  a catalog of things to place, prizes hidden inside them, a list of what is hidden, everybody's place and
  movement, the mats), wired to the game inside one browser. Sleeping mats: laid where you like in camp,
  and you wake on yours. Crossing devices needs a server and is not built.
- 2026-11-30: Sketch 4 (Tom): a pixel map of a real island in Fiji is the core inspiration for the map. The
  world is open, big and made for exploring, paced so that distance takes real time, and still built from
  rooms. Built as a chart in text plus an island grown from it, in overlapping rooms so that no room change
  is ever seen. The crew view does not cover it yet.
- 2026-11-30: The game and the crew view go on one page (Tom): it is the demo to win over a host, so it
  must show the whole system from the host's seat with one link. The game alone is still `survivor.html`.
- 2026-11-30: Art pass (Tom): plants redrawn from the real Fiji plants, huts become whole buildings with
  overhanging roofs in both views (shelter: dried palm fronds on bamboo; village: dried thatch on woven walls).
  Tom added: roofs of palm fronds and branches too, with leaf tips over the eaves. A style sheet page shows
  before and after so he can mark what looks right. See "Art pass: real shapes".
- 2026-11-30: People here are drawn with a rounder head and a neck (Tom): `S.boxLook` in `story_hooks.js`; the switches are in the shared person template.
- 2026-12-01: Sketch 5, hands and legs (Tom, tried on his phone in the real page): A2 and B2, moves that do
  not stop the feet, things that shimmy when hit, things on the ground as obstacles until picked up, facing
  the side on a slant, and stopping at things you can use. See "Added in sketch 5". No automatic turning,
  and no "nothing to hit" messages: both were tried and taken out.
- 2026-12-01: The demo page works on a phone as two whole-screen sides, **Player** and **Host**, with one
  switch that never moves; the host side is a map with a pull-up sheet (Tom: the host needs to switch back
  and forth on his phone). An idol or an advantage now has a type, a name and words that say what it does,
  picked from the rulebook list or typed by the host; the finder reads them (Tom). See "Added in sketch 3".
- 2026-12-01: **The schedule** (Tom): the host lays out a season by number of real days, players and the
  show's pieces, and shifts it by hand; "someone dropped" lays the rest out again; players get a schedule
  with no spoilers in the game menu. Long and short seasons of the show inform the options, they are not
  options themselves (Tom: "No old or new. Just use that to inform our options"). A mock-up: nothing runs
  from it yet. See "The schedule".
- 2026-12-01: **The chart of the big island was cleaned** (Tom: it was a screenshot of a web map turned
  into pixels, with that map's leftovers in it). The coastline is kept and tidied; inside it the island is
  laid out from the real Viti Levu: highlands, a dry west, a wet east, four rivers, mangrove deltas, dunes,
  a lake, a road round the coast, villages where the towns are. Three new tiles (crag, reed, nokonoko).
  A tool draws the chart: `tools/survivor_chart.js`. Camp has not moved. Things the crew had placed out on
  the old island may now sit in a river or a rock: it is a mock-up, so they were not moved. See "The chart,
  cleaned".
- 2026-12-01: A **Games** tab on the host side lists the challenges on offer, and a challenge in the
  schedule can be given a game (Tom). The list in `games.js` is a starter drafted by Claude, not a decision.
- 2026-12-01: The host side links to Tom's set map of the show's real filming islands (Tom chose: link it for
  now). It shows the set is the small Mamanuca islands, not Viti Levu. See "Tom's set map".
- 2026-12-01: Tom: the game is to use the real set (his set map) instead, as accurately as it can, with the
  schedule, pacing and cut scenes using the real islands and places. Research goes in `SET_RESEARCH.md`.
  Nothing of the world has been rebuilt yet.
- 2026-12-01: Tom asked for the zones of the sets and arenas to be blocked out on the real islands. They are
  in `set_zones.json` (see `SET_RESEARCH.md`, section 9). Sizes and edges are working numbers, not decisions.
- 2026-12-01: Tom asked for every site to be checked again, with its edge and size. Pass 2 is in
  `SET_RESEARCH.md`, section 10. Four shorelines now come from OpenStreetMap, so the game must show the
  credit "(c) OpenStreetMap contributors" wherever those shapes are used.
- 2026-12-01: Pass 3 (Google Maps pins and its sharper picture) is `SET_RESEARCH.md`, section 11. It changes
  the set: Tribal Council has a site at Mana's west end as well as the south-east end; the Sanctuary is on
  Mana's north beach; Tavua has a third camp beach (south); Monu has a camp beach (south-west).
- 2026-12-01: Tom: his set map was only a first research pass, so keep fixing it; fill blanks with creative
  liberty; boundaries are best guesses. Every open item now has an answer (`SET_RESEARCH.md`, section 12),
  each marked `call` in `set_zones.json` so a choice is never mistaken for a fact. The challenge field moved
  to the flat ground at Mana's south-east end.
- 2026-12-01: Tom: call the set our best guess and finalize the zones, block them off with boundaries, then
  scale it for an open-world 8-bit game. Done: `set_zones.json` is final best guess, every zone has a
  `boundary`. Scale proposed by Claude, **not yet confirmed by Tom**: one tile is one metre; the whole set in
  tiles is `set_world.json` (`SET_RESEARCH.md`, section 13). How the sea between islands is crossed is open.
- 2026-12-01: Tom on what the open world is: the sets, for exploring and for cut-scene animations. Challenges
  are mostly mini-games in their own separate worlds. Idol hunting is in the camp area. He wants the whole
  set blocked out to explore himself; players will see a curated part. All the water is real, with the true
  gaps. Built on branch `tom/survivor-set-world` as `survivor.html?set=1`. See "The real set, blocked out".
- 2026-12-01: Tom: the map work is the base truth; archive all of it in a folder on his Mac (done:
  `survivor_set_archive` in the gamekid-lab folder, kept out of GitHub). Heights researched for all six
  islands (`set_heights.json`, `SET_RESEARCH.md` section 14). His isometric idea is written up as an idea, not
  a decision ("Tom's idea: a true isometric version").
- 2026-12-01: Tom's answer on isometric: ideally one engine and an alternate version of Survivor; its own
  game only as a fallback; it must not disturb Tyler's work. The plan (add-on, off by default, in Survivor's
  folder, no shared engine changes without Tyler) is recorded under "Tom's idea: a true isometric version",
  with two places where it meets things already decided. A first test piece is on branch
  `tom/survivor-iso-test` as `survivor_iso.html`.
- 2026-12-01: **Tom: the game world is not one to one any more.** Ten decisions on scale, recorded in his words
  under "The game scale". They replace "one tile is one metre" and "all the water is real, with the true
  gaps", and soften "paced so that distance takes real time". The base truth stays one to one and untouched.
  New: `set_scale.json` (the only place for scale numbers), `set_handmade.json` (things we place, pinned to
  zones and landmarks), `set_trails.json` (real trails, base truth), `set_game.json` (the game world, built),
  `tools/survivor_set/build_game.py` and `rebuild_game.sh`. The top-down set and the isometric test are both
  drawn from `set_game.json`. Starting numbers are Claude's proposal for Tom to walk and adjust. Branch
  `tom/survivor-scale`.
- 2026-12-01: **Tom: the real set is the main world.** His belief that the test island was barely attached was
  checked in the code and held. `survivor.html` now opens on the real set; `?set=0` gives the old test island.
  Top-down is the game being pitched; isometric is a side project. The host view works on the real set with
  only its words changed. Placed rocks, the crag and the ledge show in top-down.
- 2026-12-01: **The boat you ride** (top-down, the real set). Face the water and press {A}; steer like walking;
  face land and press {A} to get out. No engine change. The BOAT menu stays. Flagged for Tom: a free boat
  conflicts with "every trip is by boat, from the landing" and with boundaries that say "reached only by boat";
  suggested fit is free boat for Tom and the host, production's boat for real players (not built). A proposal
  for hills in top-down is written down, not built. Branch `tom/survivor-main-set`.
- 2026-12-01: **The host demo loop, jobs 1 to 3** (see "The host demo loop"). A Season tab on the host page: eight
  rules, the cast ledger and tribes, the schedule, then BEGIN. The cast stands at its camps on the real set; the
  Player side joins as one of them. All simulated on one device, with one quiet label. Tom: keep it simple; only
  the most common rules on screen; security is a design note, not a screen. New file `season.js`. Branch
  `tom/survivor-host-loop`.
- 2026-12-01: **Tom: the host page has two modes.** Setup (the administrative side) and the Control room (the
  host's own game, "like the Truman Show"). BEGIN lands him in the Control room; Setup is behind a gear. The
  Games tab stays, in Setup. Cut: the Set map button, the map checkboxes, the guide card.
- 2026-12-01: **The host's live controls** (job 4): the cast shows in the Player's own view; GATHER and RELEASE
  with the host speaking; cut scenes on his word; RECORD (the player screen on this device, no sound); mock calls
  and chats. Between islands a gather uses a short dark boat cut instead of a ride (Claude's proposal). New file
  `cast.js`. No engine files. Branch `tom/survivor-host-loop`.
- 2026-12-01: **Tom: the schedule runs the show** (job 5). A calendar in Setup; today's timeline in the Control
  room, one press a step; every kind of event has its order of steps from research into the show (`events.js`,
  sources under "The order of steps"); calls are sound only; Tribal Council with the voting booth, a parchment
  written by finger, and the votes read in suspense order. Claude's two proposals built: pick the name from a
  list as well, and stop reading when the result is certain. Flagged: ties have no revote yet.
- 2026-12-01: **Tom: the map needs to be fixed** (nonsense bushes, blocked-out leftovers). Zones no longer repaint
  the ground; trails and piers are thin footpaths laid from lines; plants on the real set stand in groves. See
  "The map, cleaned". Branch `tom/survivor-map-fix`.
- 2026-12-01: **Tom: use the real topography and the real plant zones, not giant grids.** The country of every
  island now comes from `set_cover.json`, read off satellite pictures; rock faces from the height data. No plants
  are sprinkled by chance; camps no longer repaint their ground. See "The ground is the real ground" and
  `SET_RESEARCH.md` section 16. Branch `tom/survivor-map-fix`.
- 2026-12-01: **Tom: a level of simplifying, a deeper research pass, and the study at full size.** The game's cover
  is smoothed and small patches folded away (numbers in `set_scale.json`, `cover`); scrub trees are casuarinas;
  full-size study maps are in the set archive. Branch `tom/survivor-map-fix`.
- 2026-12-01: **Tom: plants need not be native.** Invasive and other common non-native plants are allowed where they
  really grow (this replaces "only plants native to Fiji"). Leucaena stays.
- 2026-12-02: **Tom: quick deploys.** "we're fast and loose with this. So as long as we're not stepping on each other's
  toes, we're good with just going for quick deploys so that we can test faster." So Claude may merge Survivor-only
  work as soon as its checks pass, without waiting for "ship it", and says what went live. Still stop and ask first
  for anything in `src/`, anything shared, or anything that touches what the other person is working on.
- 2026-12-02: **Tom: the host's panels must scroll normally.** "When you scroll, you can move from left, right, all
  over the place. It just needs to be normal scrolling." The panels now move up and down only. Cause: the tribe
  row on the Season page was wider than the screen. `survivor_crew.html`.
- 2026-12-02: **Tom opened the game from the gamekid page just after an update and got the old one.** A phone may
  keep a page for ten minutes. Both Survivor pages now ask the site, on opening, whether a newer copy exists, and
  load it once if so. `survivor.html`, `survivor_crew.html`.
- 2026-12-02: **Tom: the game is called SURVIVE, the slogan is GATHER . BUILD . ENDURE, and it has its own emblem.**
  On the loading cover and the title screen. See "The name and the emblem".
- 2026-12-02: **Tom: no half-loaded screen.** "it has this loading view with little buttons and like artifacts or
  something until everything loads in. I don't like that." Both Survivor pages now open behind a plain cover
  (the name and a small bar) that lifts once everything is ready. `survivor.html`, `survivor_crew.html`.
- 2026-12-02: **The morning drive.** Tools are ordinary items the host drops; key items are smart items that go home;
  idols can be stolen; pot cooks, fire lasts 8 hours, wild flint; shelter by crafting; eating score (spitballing);
  the host view is the game; areas become rooms; pinch zoom dropped for an island silhouette; three showpieces. All
  in "The morning drive". Nothing built.
- 2026-12-01: **Tom: building.** Bamboo for structure, palm leaves for roof and bedding, stone for a fire pit; one
  machete, pot and flint a tribe as on the show. Bamboo stands round every camp built; in a challenge a tap walks
  straight (built). The rest is a proposal. Research: `SET_RESEARCH.md` section 17.
- 2026-12-01: **Tom: the game must not solve the island for the player.** Tap-to-run finding its way round a wall is
  cheating in a maze challenge. A standing rule for every control. Proposal written; breaking plants floated.
- 2026-12-01: **Tom: the host's map screen is for the map.** Hiding idols comes forward; rules, schedule and games go
  behind a menu button; the sheet need not stay. Written up, not built.
- 2026-12-01: **Tom, clarifying camp work:** it is a challenge the host sets on the fly (fish today, coconuts or
  firewood tomorrow), tribe totals added, hidden from other tribes. Not a running score.
- 2026-12-01: **Tom wants camp work to earn an edge**: the tribe that explores, farms and crafts most earns an
  advantage in a challenge. This game's own rule. Written up under "Camp work earns an edge"; not built.
- 2026-12-01: **Tom: hold to walk.** Press and hold round the hero and he follows the finger; no indicator. Survivor
  only (`data.js`). Branch `tom/survivor-hold-to-walk`.
- 2026-12-01: **Tom: smart zoom, and the bounds of every area in red.** Host map only (`crew.js`). See "Smart zoom on
  the host's map". Branch `tom/survivor-smart-zoom`.
- 2026-12-02: **Tom: the top of the host map was blurry on his iPhone.** The phone blurs whatever sits under its
  clock. The map no longer goes up there: that strip is plain dark now (`survivor_crew.html`). Not seen on a real
  iPhone by Claude. Branch `tom/survivor-iphone-top`.
- 2026-12-02: **Tom: "Map should be the default view for host."** The host page opens on the map every time, never
  on the menu or the player's side. BEGIN is one big button on the Live tab. Branch `tom/survivor-host-map-first`.
- 2026-12-02: **Tom: open world, all in.** The four hand-drawn rooms and the old test island are removed from the
  game and the host's page, and kept on the branch `archive/survivor-hand-drawn-rooms`. Mat on any clear ground;
  the scripted host and crew and the old idol hunt are dropped. See "Open world, all in". Branch
  `tom/survivor-open-world`.
- 2026-12-02: **Tom: the belly.** Eating fills it, it drains to empty, and the fuller it is the faster your food
  score builds. See "Gathering and eating". A design note; not built. Branch `tom/survivor-belly-notes`.
- 2026-12-02: **Tom: food levels.** Low (coconut), high (fish, snails), extra high (chicken, eggs: reward only,
  and the only food that fills the belly to the top). The belly drains faster the lower it is. See "Gathering and
  eating". Design notes; not built.
- 2026-12-02: **Tom: the host's catalogue holds every item, by category** (food, comfort, gear), and the host can
  make an item smart or, maybe, put a timer on it. See "The host's catalogue of everything". Not built.
- 2026-12-02: **The host's catalogue by category is built** (Tom: "Yes. Build them"): Food, Comfort, Gear,
  Advantages, with twelve new item pictures. They can be hidden, found and carried; they do nothing yet. Branch
  `tom/survivor-catalogue`.
- 2026-12-02: **Tom: the menu gets its own small button on the map**, and the sheet is only Live, Items, Players.
  Host page only. Branch `tom/survivor-menu-button`.
- 2026-12-02: **Tom: every part of the day's timeline gets a live trigger button**, and an experiment page for the
  host screen in an "Adobe style" (map as the work space, tools round the edges). Three layouts on
  `survivor_ui_lab.html`; nothing wired. Branch `tom/survivor-ui-lab`.
- 2026-12-02: **Tom: bottom tools, a settings gear at the bottom instead of a menu button, 8-bit icons.** On the
  test page (`survivor_ui_lab.html`). Branch `tom/survivor-ui-lab-2`.
- 2026-12-02: **Tom: emoji for the tool icons (the 8-bit ones were bad), and a timeline that looks like a
  timeline.** On the test page. Branch `tom/survivor-ui-lab-3`.
- 2026-12-02: **Tom: Run is a set of functions.** Bring anyone anywhere, cinematic or snap; the timeline is the
  second view. On the test page. Branch `tom/survivor-ui-lab-4`.
- 2026-12-02: **Tom: tree mail belongs under Talk.** Moved on the test page. Branch `tom/survivor-ui-lab-5`.
- 2026-12-02: **Tom: an Areas panel (by island and by type) and a standard player card.** On the test page.
  Branch `tom/survivor-ui-lab-6`.
- 2026-12-02: **The host's bottom tools are built into the real host page** (Tom: "Go for it"): Run as functions with
  cinematic or snap, Talk, Areas, the player card, the settings gear. Branch `tom/survivor-host-tools`.
- 2026-12-02: **Tom: items reach a player only through their backpack**, never the belly. "Send an item" on the
  player card is built. Branch `tom/survivor-send-to-pack`.
- 2026-12-02: **Tom: co-op mechanics, to build bonds** (a log two must lift, a shelter the tribe raises together).
  An idea, with Claude's checks. See "Doing things together". Not built.
- 2026-12-02: **Tom: each co-op thing sets its own head count and its own penalty.** Shelter needs the whole tribe;
  a giant log (2) and a giant rock (3) may come later. Not built.
- 2026-12-02: **Tom: a tribe waits for its shelter until everyone is there; the host can lift that** for
  extenuating circumstances. Not built.
- 2026-12-02: **Tom: a player can be benched for a while; a benched player does not count** toward head counts.
  Dropping stays as it is. Not built.
- 2026-12-02: **"On leave" (the host's, for real life) and "sit out" (one challenge) are the two words.** On
  leave: no head count, no food average, no vote against them. The switch is built on the host's player card.
  Branch `tom/survivor-on-leave`.
- 2026-12-02: **Roam is built, first part** (Tom: "Roam can be a switch on the map. A tap will place the sprite
  where he wants."): the host's own sprite on his map, seen by players, with Reframe and Centre. Branch
  `tom/survivor-roam`.
- 2026-12-02: **Tom: the map does it all; small buttons; the roam controls go top right.** Built, with a Use
  button for the host's sprite. Branch `tom/survivor-roam-controls`.
- 2026-12-02: **Tom: the host plays the raw game from his map, with no workarounds; contestants get the console
  only.** A rule. The plan (a real hidden game driven from the map) is written under "The host plays the raw
  game"; not built. The zoom control was made small and dark.
- 2026-12-02: **The host's sprite is a real player in the real game** (Tom: "one game. One server one map one
  host."). The map is its camera and controls; the copied Use is gone. Branch `tom/survivor-host-real-game`.
- 2026-12-02: **Tom: the server and Discord come later; now we build the vehicle and the tools.** The two copies on
  one device are accepted until then.
- 2026-12-02: **The belly and eating are built** (Tom: "Yes let's go"). Three food levels, the standard bar with
  the green bonus zone, a real-time drain, the food score, and the belly on the host's player card. Branch
  `tom/survivor-belly`.
- 2026-12-02: **Tom, after testing: cleaner touch while roaming (one finger the sprite, two fingers the map, centred
  by itself), and Settings no longer hides the tools.** Branch `tom/survivor-roam-touch`.
- 2026-12-02: **Tom: two fingers move the map while roaming.** One finger is always the sprite; two fingers zoom and
  slide the map (a slide lets go of Centre). Branch `tom/survivor-two-finger-pan`.
- 2026-12-02: **Smart items are built** (Tom: "Do it"): the rack as a home, take and put back, never lost, home
  after 30 seconds without its holder; the machete cuts bamboo in one. Branch `tom/survivor-tools`.
- 2026-12-02: **Tom set the food economy:** eat about twice a day, four or five times to stay high; the belly in half
  steps, each worth its own points an hour; raw for less and cooked for more; fish and snail the same. Built except
  the fire and the cooking. Branch `tom/survivor-belly-steps`.
- 2026-12-02: **Tom: the food bar is a wedge, tall on the left, as he drew it; the cell in use sinks as it drains.**
  Built. Branch `tom/survivor-belly-wedge`.
- 2026-12-02: **Tom: the food bar is small in the top left corner; the backpack and what you are holding show in
  slots in the top right, backpack outermost, new things slotting in to its left.** Built. Branch
  `tom/survivor-hud-corners`.
- 2026-12-02: **Tom: "Go for it. Start building": fire and cooking.** A fire pit the host places; firewood under
  trees; a stick an hour, 8 hours at most; tribe flint at once, a loose flint once, rubbing sticks the slow way; the
  pot on the fire holds 3 and cooks by the food table's minutes, only while the fire burns. Built. Branch
  `tom/survivor-fire-cooking`.
- 2026-12-02: **Tom, on the host page.** "When I change the tribe names as the host in the settings, it should all
  change live, no delay": a tribe's name now changes in every list as it is typed, and in the player's game.
  "Since the more choices button just takes you to the schedule, shouldn't it just say schedule": it says Schedule.
  "Have the create schedule button be print schedule": it says Print schedule. "No matter how the zoom is he should
  stay centered by default. The center button might be pointless. Host needs smarter tap to navigate thru the
  terrain": while the host's sprite is out the map keeps him in the middle at any zoom, the Centre button is gone
  (two fingers still slide the map to look about; moving him brings it back), and a tap finds its way round trees,
  rocks, water and things. A tap on something solid walks him up to it, facing it, ready for Use. Built. Branch
  `tom/survivor-host-polish`.
- 2026-12-02: **Tom: "You need to solve the mismatch issue every update needing a new link."** The game page and the
  host page now find the newest update by themselves and load every part of it together: the page, every script,
  and the game inside the host page all carry one build mark, so they can never be from different updates. Coming
  back to an open tab after an update loads it by itself; an update that lands while the page is in view shows a
  small bar, "New update. Tap to load it." The same plain link always works. Scripts no longer carry their own
  `?v=` numbers: nothing to remember to bump. How: the top of `survivor.html` and `survivor_crew.html` (the same
  lines in both). Built. Branch `tom/survivor-always-newest`.
- 2026-12-02: **Tom: after that, Edge on his phone no longer offered "Add to Home Screen" for the host page ("it
  works always except now").** The first version sent the page on to an address with a build mark on the end. Now
  the address is never touched: the page asks for its scripts by its own date, and when the site has a newer page it
  reloads in place, as a pull-down would. The home screen manifest Claude added to the host page as a guess is taken
  out again, so the page is as it was before today in every way Edge can see. Branch `tom/survivor-plain-page`.
- 2026-12-02: **Tom, talked through by voice. DECIDED, NOT BUILT YET unless it says so.**
  - **Palms die.** A palm gives 2 coconuts, 1 more grows back after an hour ("let's start with one hour"), then the
    tree is dead for good. "I do want to go with dying palms ... as the season goes on, players are eliminated, so
    there's less and less players ... fighting for fewer and fewer resources." Dead palms are not cut for firewood
    ("let's stick with dead palms for now"). Resources (palms, fish, snails) are to be spread evenly between camps.
  - **Cooked food never spoils.** "Let's leave it so that players can stockpile as much food as they want ... let
    the players decide how they want to play the game."
  - **The fire is a scorekeeper, in three levels.** "The keeping the fire burning in itself could be sort of like a
    belly and the fire could have maybe three different levels." Low, medium, high by how much wood is in it; the
    tribe earns 1, 2 or 3 points an hour. A stick stays one hour.
  - **A hotter fire cooks faster:** today's time on low, quicker on medium, twice as fast on high. Never slower.
  - **Shorter cooking times** ("five minutes kind of is a long time"): egg 2 minutes, fish and snail 3, chicken 5,
    cassava 6, on a low fire. To be tuned again once fishing is built.
  - **Around the clock.** The belly and the fire run day and night. "The server is the server."
  - **The pot has one place for each person at the fire, up to three.** Alone, one thing at a time; two people, two;
    three or more, three. A lone cook can still stockpile for the tribe, only slower. The count is taken when food
    goes in; someone leaving does not spoil what is cooking.
  - **Batches.** Load the pot, start it, and nothing can be added while it cooks. Anyone at the fire can take the pot
    off: that stops it and the clock starts over. One clock for the whole pot, set by its slowest thing.
  - **Anyone at the fire can take cooked food out.** Other tribes will not be there: "the zones are going to be
    gated off."
  - **Bounds hold players in.** "Eventually they will be invisible boundaries that players won't see, but they will
    hold them in, and they will hold them in to infinity." Today the red lines are only drawn on the host's map.
  - **Built today from this:** one switch for the red lines. The area he goes to from the Areas list is lit apart
    from the rest and used to stay on ("they all would turn on and off except one boundary that I had that I went
    to"). Now if any red is showing, the switch turns all of it off. Branch `tom/survivor-bounds-off`.
- 2026-12-02: **Tom, by voice, part two. DECIDED, NOT BUILT. Numbers are starting numbers, to be tuned in play.**
  - **At the edge of the bounds a player just stops.** No words. ("No, they should just stop.")
  - **The boat is a set piece all season.** Players cannot take it. When the season ends the bounds come off and
    free explore opens "for a day or two", then the server closes for maintenance and updates.
  - **Fishing needs the gear, and the gear is won.** No fishing at all until the tribe earns it; the spear and the
    line arrive together ("the spear is part of the fishing gear"). This follows the show (`SET_RESEARCH.md`).
  - **Two ways to fish.** The spear is skill: a sure fish comes by about every 90 seconds and "if you're skilled you
    can definitely get it". The rod is luck: "you cast the line and you have a probability of pulling a fish out",
    and you may get nothing. The rod's odds are NOT SET yet.
  - **Three sizes, and bigger is more food, never better food:** small counts as 1 fish, medium 2, big 3. Nobody
    reaches the green without the host. Spear from the shore: small only. Rod from the shore: small or medium. Rod
    from a raft: all three, and a big fish only ever comes from the raft ("the grand prize").
  - **The spear game.** With the tribe's spear, face the shallows and press: the screen becomes a view out over the
    water. A shadow comes by one at a time, not a crowd. Throw where it will be: the spear takes a beat to land.
    Up to three throws; a hit ends the trip and you go back with that fish; three misses and you go back with
    nothing. You can go straight back in. (Claude's, agreed as fine to build with: tap the water, or move a marker
    with the pad and press A.)
  - **MAYBE LATER, not now:** spear tips that break on a miss, and carving new tips from sticks with the machete.
  - **A raft:** built by players and floated out; the place to fish for the big one. Each camp's bounds must hold
    some water for it. Not designed further.
  - **Food on land, the same pattern as fish ("catches").** A grub hides under a small rock: one person, 1 meal. A
    snail hides under a log or rock that takes two people to lift: 2 meals, one each. Nothing bigger on land. This
    replaces "snails are like MOBs" and "a cooked snail equals a cooked fish": a snail is now two.
  - **Lean supply, the same in every camp:** 24 live rocks, 1 in 4 with a grub, and 3 snail logs with a sure snail.
    A turned rock or log gives nothing more until the next day. That is 12 meals a day: two each for a tribe of 6
    if they share and cook it all. ("But lean, we're going lean.") Lifting together waits on the server.
  - **Weather is the host's hand:** sunny, rainy or stormy. A storm can destroy the shelter and put out the fire:
    "his flavorful way of setting back a tribe." Only when the host sends one. What rain does: not said yet.
  - **Sleep.** Logging off in your bed in the shelter pays half a point an hour, for at most 10 hours in a day,
    however many times you go to bed. 5 points a day each. No shelter, no bed, no sleep points.
  - **The fire stays at 1, 2 and 3 points an hour.** "Fire is an important part of Survivor, so if it's weighted a
    little heavy, maybe that's fine." Held high it is worth about two players eating well.
  - **The whole day, worked out (tribe of 6).** Before the gear: lazy and raw 96; cooking the 12 land meals with a
    low fire 192; the same with a high fire 240. After the gear: 3 cooked meals each 193 food + 48 fire + 30 sleep
    = 271 (71%, 18%, 11%); 8 meals each with a high fire about 355. Winning the gear is worth roughly 50 to 85 a
    day. A chicken feast is about 50 more. A perfect spearer lands about 37 fish an hour.
  - **Nothing counts as decided until Tom says so** (his correction, same day): guesses are called guesses.
- 2026-12-02: **Tom, by voice, part three. DECIDED, NOT BUILT.**
  - **One sky for everyone.** Sunny, rainy or stormy, set by the host, the same for every tribe. Only when the host
    sends it, never by chance.
  - **Rain:** a fire cannot climb above medium ("rain making it so that your fire can't burn as hot"), and sleeping in
    the shelter pays nothing unless the shelter has a tarp over it. (A tarp over the fire was Claude's idea and is
    out: "you would never put a tarp over a fire, it would burn it.")
  - **Storm:** every shelter comes down and every fire goes out, for every tribe; the gap comes from who recovers
    faster. A tarp blows away: the game drops it at a random spot some way off inside that tribe's bounds, and "it's
    up to the host to decide where it lands": he can leave it, move it, hide it by hand, or make it a smart item, in
    which case it simply goes home to its rack ("the blowing away would be superseded by the smartness").
  - **The game never hides the tarp or the flint.** They lie in the open. By "hidden in the jungle" Tom meant out
    there somewhere, in plain sight: "it's punishing enough to have to walk around in crazy no man's land ... on a
    Game Boy size screen." A harder hunt means farther away, nothing else. They are never lost for good.
  - **Bounds: everybody stays where they are put.** A player is held inside the area he is in; the host moves him
    to another. **Design notes only, not to start with:** growing a camp's space a little each day (start with the
    beach and a little jungle, open more coconuts, grubs, snails and wood as the season goes).
- 2026-12-02: **Tom: "the host wants to start seeing the functionality of going to and from places. so i need to wire that up. 'sending a boat' either snap eveyrone for speed and demo or also cinimatic." Built, branch `tom/survivor-send-boat`.**
  - Run > Do is now **Send a boat**: **Who** (everyone, a tribe, or one player from their card), **To where** (their own camp, the Challenge area, Tribal Council, or any of the 44 areas), **How** (Cinematic or Snap), **When they land** (Free to roam, or Held for the host).
  - **Free to roam** is new: they are set down and left free, and stay round there until a boat is sent for them again. "Their own camp" sends each player home. This is the to-and-from.
  - **Held for the host** is the gathering as it was: marks, held, the host speaks, Release sends them home.
  - Cinematic shows the boat crossing on the host's map and the dark boat screen for the real player. Snap just puts them there.
  - Areas' button and the player card's button now read "Send a boat". Code: `startTrip` / `stepTrip` in `crew.js`. No engine change.
  - A guess of mine, not Tom's: Free to roam is the default choice. Not built: the boat as a walk-on set piece, and bounds holding players where they are put.
- 2026-12-02: **Tom: "i need the names of the islands and the areas and such to be better labeld on the butotns with a small very clear icon. and also color coding the islands could help on a macro level. and also when looking thru the list of the places to go to can there be like a feature where u can scroll on it or selct it once to see the map highlight? some way to smooth out the process cuz the names are hard." Built, branch `tom/survivor-area-picker`.**
  - **One colour an island, one icon a type of area.** Both are single tables in `crew.js` (`ISLE_COL`, `AICON`); the Areas list, the Send a boat picker and the map all read them.
  - Every area row: icon, name, type, island name in its colour, and a stripe of that colour down the left.
  - The islands are coloured buttons above the list. Tap one: the list is cut to that island and the map goes to it.
  - **Tap a place once: the map goes there and lights it** (tinted in the island's colour, red line round it). The row then shows its one button: "Choose" in Send a boat, "Send a boat here" in Areas.
  - Send a boat's "To where" is a button that opens this list, not a drop-down. Own camp, Challenge area and Tribal Council are three big buttons at the top.
  - While a list of areas is open the map names each island in its colour.
  - Guesses of mine, not Tom's: which colour each island got and which icon each type got. Not built: lighting places as the list scrolls (tap once does it).
- 2026-12-03: **Tom (voice): "maybe to start, we can have one specific location at each spot the boat arrives at. Because if there's somewhere inland, the boat can't get there ... they would just walk there"; "do a deep dive research pass ... where the boats go for each little coast on every island"; "every coast or something has like a little line with a little boat icon. So you can press that boat icon to the next place ... without having to zoom in and wonder where you are"; inland on Cinematic: "it does show them walking ... and then almost like a movie magic ... they're there instantly". The proposed landing list: "Let's go with it for now." Built, branch `tom/survivor-landings`.**
  - **Landings** (the list is `LANDINGS` in `crew.js`, the one place it is kept). Every place on the set is reached by one landing:
    - Mana: Challenge Pier (Challenge Beach, Pads A, B, C, The Oval, Challenge Field, Cross Hill, Helipad); Tribal Council beach (its own short beach, then up into the clearing); North Pier (North Point Set); Village cove; North Beach (North Beach Set, The Sanctuary, Mountain View); Base Camp beach (Base Camp, the Airstrip, the Closed Side); Butterfly Reef (the shore nearest the reef: the reef is in the water).
    - Tavua: North-East Pier (its camp, the Bush), South-East Pier (its camp, Forest Clearing), South Camp beach, the village beach.
    - Monuriki: west beach (the camp), east beach (Sand Point, the marooning; the torch walk), the Landing (and the camera camp).
    - Monu: Long Beach, south-west beach, north-east beach. Yanuya: Exile Beach. Yadua: Sand Triangle (and The Edge). The Sandbank.
    - Any place not named goes to the nearest landing (camera camps, the gates).
    - What the research found and did not: public sources place the challenges and Tribal Council at Mana's east end (Tribal in a jungle clearing near the sea), Butterfly Reef off Mana's north-east coast, Monuriki's camps on its west beach and the torch march on its east beach, Tavua's camps on its south-east and north-east shores, and Yadua's triangle as where contestants step off. Where the production boats tie up was not found: those spots are our own choice, kept where the set has piers.
  - **Boat tags on the map**: while the host is sending a boat (Run > Do), every landing is a small tag out on the water, in its island's colour, with a thin line to where the boat lands. Seen from far off, a small island's landings are one tag ("Monuriki · 3"); tap it and the map zooms so each landing has its own. Tap a landing's tag: that is where the boat goes. The list (To where) still works, and a place from the list goes by its landing.
  - **Inland**: the boat lands at the place's landing. Cinematic: the player steps off, walks a few steps up the trail, a quick fade, and is there; on the host's map they walk up a little, then are there. Snap: straight there.
  - The player's ride ends at a pier (planks on posts) or a beach, whichever the landing is.
- 2026-12-03: **Tom (voice), small decisions:**
  - Cracking a coconut on a rock is **six bashes** again, as decided before (the hands work had made it 4). The machete still opens one at once.
  - **B2 tap: crouch, and he stays down till the next tap.** B2 held still crouches while it is down.
  - Reset everything keeps the season's setup (rules, cast, tribes, schedule): "stay with whatever the last settings were".
  - Holding: "my visual goal would be to have the item stay as stationary as possible ... with the one caveat of the item being half in front of him when his back is facing you." Built to try as **Steady** (it moves a few dots at most as he turns), next to the current Lego side hold. **The holding demo**: `survivor.html?demo=hold` sets you on open sand holding a coconut; tap the strip at the top to switch styles. The game itself keeps Lego side until Tom picks.
- 2026-12-03: **Tom (voice), decided on the call (written here at his ask; NOT built yet):**
  - **Shelter**: needs bamboo and palm fronds (fronds are not in the game yet). About 72 bamboo for a tribe of 6, two loads each ("tunable").
  - **Bamboo regrows, never dies** (unlike palms): each stand holds 12 stalks and grows one back every 2 hours till full. Five stands near each camp: 60 to start, about 80 within reach over an 8-hour building day; the stands further out help a tribe that wants it done fast.
  - **Sleep, a comfort ladder (halved from Tom's first numbers)**: mat on the ground 0.25 an hour; mat and pillow 0.5; in a shelter 0.75; shelter with a tarp 1. Still at most 10 paid hours a day (top tier 10 a day each, about 20% of a tribe's day). This replaces the flat 0.5 an hour in a shelter bed.
  - **Rain**: without a tarp everyone sleeps at the bottom rate, 0.25 an hour, whatever else they have ("no matter what"). Tom: in the show the rain soaks everything, mats, pillows, blankets, so a roof alone does not save your sleep; the tarp keeps it all dry, so it is what makes the comfort count. (Replaces "rain stops sleep pay without a tarp".)
  - **Palms even across camps**: about 90 in every camp.
  - **A fire's points go to the tribe whose camp it is in.** Tribes see their own score as it goes.
  - **One fire per camp.** The players build the pit (from stone) and light it with their flint; the host placing a pit is only a stand-in until building is made. They may take their pit apart and move it; taking apart a lit pit puts the fire out, wood and all.
  - Open: the rod's odds (Tom wants the spear a little ahead on small fish, the rod rarer still for medium, but worth it).
- 2026-12-03: **Tom (voice), fish. DECIDED, NOT BUILT:**
  - **Spear: a fish every 2 minutes on average**, with random waits between about 30 seconds and 4 minutes (Tom: "whatever is your recommended"). Small fish. About 16 meals an hour.
  - **Rod from shore: about 22 meals an hour.** About 120 casts an hour, 1 in 8 bites, half of those medium. Ahead of the spear, as Tom wanted ("the edge should be a little more clear").
  - **The fish clock runs on its own**, not tied to how many are fishing (per device for now; shared once there is a server).
  - **The raft: 1 in 3 catches big, about 30 meals an hour** (Tom wanted the hard tier to pay more: "Yes"; then "whatever is your recommended for best feel"). About 15 catches an hour: 5 big (3 meals), 5 medium (2), 5 small (1). So the three tiers are spear about 16, rod about 22, raft about 30, close to double the spear. Replaces Claude's first guess of 1 in 5 (about 27).
  - **A raft costs 36 bamboo, half a shelter** (Tom: "What if it were half what a shelter is?" ... "Yep"). One load each for a tribe of 6. Shelter and raft together are about 108, a day and a half of the camp's bamboo, so a tribe chooses which to build first.
  - **Bamboo chairs** (Tom's idea). *(Claude's guess at the cost: one load, 6 bamboo.)* First "Flavor only"; changed later the same call, see below.
- 2026-12-03: **Tom (voice), DAY CHAIR, NIGHT MAT. DECIDED, NOT BUILT. Replaces "chairs are flavor only".**
  - **One clock, day and night for everyone:** "because the server is using one clock, night and day is programmed into the game itself." Needs the server.
  - **Log off on your mat at night, in a chair by day:** "if it's in a day cycle, then you don't want your guys sleeping. You want him mingling. So you put him on a chair. And the chair is like your mat for the day when you're logged out." So there is always something earning, the same for everybody; it takes "foresight and ... diligence" to log off in the right place.
  - **A chair pays 0.25 an hour** while you are logged off in it by day (Claude's number, the mat's rate; Tom: "Yep"). About 3.5 a day each at most, small beside food.
  - **A chair equals a bare mat, rain or shine:** "I feel like a chair should equal what a base mat does." Rain does not lower it (it is already the bottom rate): "even sitting in a chair at a camp ... half burning fire in the rain is still a little relaxing ... especially on Fiji." It pays on its own, not out of sleep's 10 hours.
  - **Scoring follows whatever day or night it is, however it was set:** "it shouldn't matter if whether it's manual done by the host or if the host sets it to a clock. The scoring should just adapt." The chair pays while it is day and the mat while it is night, whether the host flipped it by hand or a clock did.
  - **A storm destroys the chairs** (Tom: "chairs need to be destroyed during a storm when that happens").
- 2026-12-03: **Tom (voice), PALM FRONDS. DECIDED, NOT BUILT.**
  - **Cut with the machete, and they never grow back.**
  - **Two to a cut:** "What if fronds worked like two per one? So each one would be three. And every time you cut one, two go away." A living palm is drawn with 6 fronds, so it gives **3 green fronds**, and each cut takes two off the picture.
  - **A dead palm gives 1 brown frond** (it is drawn with 2 brown fronds hanging). Tom: "Yes."
  - **Brown fronds make baskets:** "you can use the dead ones to make baskets with." **A basket is for food storage** (Tom: "Yes, a basket will be for food storage"): fill it with fish, coconuts or grubs, set it down in camp, and anyone in the tribe can take from it. *(The shared store was Claude's suggestion; Tom said yes.)*
  - **A basket costs 3 brown fronds**, so three dead palms (Tom: "Let's start with three"). He wants the hump a little higher than 2: "baskets be more of like a bit grindier ... because once you get the baskets they really accelerate your tribe life." **A basket holds 10 food** (Claude's number; Tom: "sure if 10 sounds about right to you based on calculations"). An ordinary day for a tribe of 6 is about 18 meals, so a day's stock is 2 baskets. *(A tribe of 6 eating about a dozen coconuts a day kills about 4 palms a day, so a little over one basket a day.)*
- 2026-12-03: **Tom (voice), TO DO: a building ledger.** "we need to really consider the design of our palms and our fronds ... make it very very clear so that we can have a ledger of the what combination cost things are and what they do very similar to like settlers of catan." One clear card: each thing you can make, what it costs (bamboo, fronds green or brown, stone, sticks) and what it does. Palms and fronds need a careful design pass first, and they must read clearly on screen (a living palm's 6 fronds, cut two at a time; a dead palm's 2 brown).
  - **A fire pit takes 8 stones** (Claude's number; Tom: "that sounds fine to me"). **Each stone is carried in your hands, one per player**, not in the backpack: "let's just keep it one stone per player carrying." (Two people to a stone was his first, funny thought; dropped because there are already the extra-large rocks that take two.)
  - **The stones are small loose ones** lying on the beach, picked up by hand: something new, not the big rocks you bash coconuts on or turn over for grubs (Claude's suggestion; Tom: "Yes, small loose stones."). Building a fire pit never uses up the grub rocks.
  - **Moving the fire pit:** taking it apart leaves the 8 stones "in a little heap ... right there." You set a new stake where you want it, then carry the stones over one at a time and fill it: "you would have to physically transport the rocks back and fill the new stake." (Taking apart a lit pit still puts the fire out.)
  - **The same loop for taking apart and moving anything built:** "That's the system or the loop that I want to use for all deconstruction and moving for any item in this game." Take it apart and its materials drop in a heap where it stood; set a new stake; carry the materials over and fill it.
  - **A chair is one full load of bamboo, 6, for one person** (Tom: "one full load for one person").
- 2026-12-03: **Tom (voice), BUILDING WITH A STAKE. DECIDED, NOT BUILT.** He asked for "some smooth system that is fluid between your inventory, your ability to craft things ... and then placing the thing", and how the game knows when everyone is ready ("do they all throw it in a pile ... place a stake and then that stake is where you pay"). Claude described the standard way; Tom: "Perfect. That's a good system."
  - **The stake is a ghost:** pick a thing from a short build list and you see its see-through silhouette, only where it is legal to put it. Then you set it.
  - **Then it is a container** everyone in the tribe can put things into: face it and drop in what you carry. It shows what is left (for example bamboo 40 of 72, fronds 10 of 24). When it is full, it is built.
  - **Two modes, a setting for each thing** (Tom: "Yes, I like that"):
    - **Open:** anyone puts things in whenever they play. Small things such as chairs and baskets.
    - **Together:** it only takes things while the whole tribe is logged in and at camp. "it's not necessarily that everyone has to be in the same little spot ... everyone just has to be logged in and at camp and then you can all go out and collect and then come back at little different times." The shelter (keeps the whole-tribe rule).
  - **The shelter needs everybody, for setting the stake too:** "it has to be everybody, and everybody has to be there to put the stake down as well." Claude asked whether all-but-one would stop one absent player stalling it; Tom: no. "if they're missing for multiple days early on for no reason, then the host is just gonna cut them for sure." The host handles absent players, not the rule.
  - **Keep it robust for more rules later:** "maybe there could be some things that require two people or something like that." So the stake's rule should be a setting that can say how many must be there, not just "anyone" or "everyone".
  - **The fire pit goes through the stake too:** an outline on legal ground, 8 carried stones dropped in, Open mode (Claude asked; Tom: "Yes").
- 2026-12-03: **Tom (voice), PILLOWS. DECIDED, NOT BUILT.**
  - **A real pillow is a reward** from the host: "pillows need to be a reward for sure."
  - **A woven pillow, just for fun:** 2 brown fronds. "it could be funny if making a pillow gave you some little bonus, but it was ... still less than the pillow." It sits half a rung below: mat alone 0.25 an hour, mat and woven pillow 0.375, mat and real pillow 0.5. About a point a night. (Claude's numbers; Tom: "Yes, let's do it just for fun. It's funny.")
  - **A joke side quest on purpose:** "with the fronds, you're better off making a basket ... it's almost like a truly negative little side quest ... that does give you points, but honestly, it's not worth it."
  - **A pillow is its own item, set on your mat.** Tom weighed making it a mat upgrade, then: "I think the pillows need to be separate." Set on your mat, it sits there and counts while you sleep on it. Like any item you can carry it, give it to someone, drop it, or have it stolen from your backpack; and "someone can take it off your mat."
  - **Storms leave pillows alone, woven or real:** "No, pillows just survive. It's just going to be an item." "Just like your mat. Pillows are going to be kind of in the same category as your mat." (Claude had suggested woven ones break.)
  - **Mats too: made of fronds, and they can be stolen** ("a mat can be stolen because let's make a mat be made out of fronds too"). **Nobody starts with a mat: you craft it, 3 green fronds.** Tom asked how the show does it (as far as Claude knows, castaways start with nearly nothing and weave fronds into bedding): "That settles it for me then. The mats have to be something that you craft." 6 fronds was weighed and dropped (a tribe's mats would then cost more than the shelter): "Let's go three." A tribe of 6 needs 18 green fronds on day one. *(Changes the game as built: today everyone starts with a mat.)*
  - **Who can steal: anyone in the same zone as you, for now.** "Stealing should only be able to happen while someone is in the same tribe as you, or I guess in the same zone as you. So if somebody has the opportunity to look in someone else's backpack in the shared space that they're allowed to free roam, then I guess they can steal from anybody. So I guess it should be a by zone thing for now." In practice: only tribe-mates at camp before the merge; anyone sharing a zone (a shared free-roam space, or after the merge).
  - **Only a backpack on the ground can be opened.** "you should only be able to ... look into a backpack that is on the ground." You look in it and take things where it lies; **you cannot pick up someone else's whole backpack and move it.**
  - **You sleep with your backpack on**, and that protects it: "you don't have to ... take your backpack off to sleep. That would be one way of protecting your backpack."
  - **A few rare reasons to take it off:** the raft ("you wanted to go on the raft, you have to take your backpack off and put it somewhere"), and **swimming**: "swimming is a good reason too to take your backpack off because we could have some little underwater things. where you go in and dive, and then we can do the same thing like what we did for the fishing, kind of go into a 8 bit side scroll view." **What is down there** (Claude's suggestion; Tom: "Yes"): giant clams, a few per camp, 2 meals each like a snail, pried open once a day; and the sea floor as a place for the host to hide an idol or a clue. **Scenery too, just to look at, different at each camp:** "let's put ... scenery down there like a little shipwreck just to look at ... for flavor." "Each tribe, each camp can have a different little flavor of what's down there." Taken from the real place: "That character should be taken from maybe landmarks from the show. or something from the show if we can find something concrete for each camp." *(To do: research what is really in the water off each camp.)* "It should be rare." The fun is finding "your own little secret backpack spot and hopefully no one follows you", and losing anyone who does by weaving through the 8-bit world.
  - **The host can always rescue a lost backpack:** "at any moment, if a player loses their backpack ... the host needs to have the ability to take their backpack and send it to them or like drop them on their backpack or put their backpack at their mat." Three ways: back on the player (BUILT: "Put it back on them" on the host map's backpack card), the player sent to the backpack (not built), the backpack sent to the player's mat (not built).
  - **Sleeping on bare ground pays nothing:** "Bare ground gives you no benefit for sleeping." So weaving a mat is the first job of the season.
  - **Fronds never grow back, even from a palm you leave alive** (Tom asked whether unstripped palms could regrow them; Claude: 90 palms would flood the camp with fronds and storms would cost nothing. Tom: "That works for me, and that is exactly what I wanted."). Taking 1 or 2 fronds leaves the palm alive and giving coconuts, so a careful tribe can take one frond from each of three palms for a mat and kill none.
  - *(Claude's flag)* On the call Claude also said a woven pillow in a shelter would be 0.625 against 0.75. But the shelter rungs have no pillow in them, so that part does not fit the ladder; left out until Tom says.
- 2026-12-03: **Tom (voice), TO DO LATER: a big art push.** "Those pictures don't look right, the icons." After he has tested everything on his phone: "a massive art push ... I need to start drawing some icons with cut lines to train you into looking at what some of these shapes need to look like." Hold icon redraws until then.
  - **A shelter takes 24 green fronds**, so 8 living palms stripped, about a tenth of a camp (Tom first thought 12 "a little light relative to how many bamboo it takes"; 24: "Yeah, that sounds good"). Bamboo regrows but fronds never do, so each rebuild after a storm takes another 8 palms: a season with 2 storms is 3 shelters, 72 fronds, 24 palms, about a quarter of a camp. Shaking those palms first loses no food; the cost is time and fewer dead palms left for baskets.
  - **Order of operations: coconuts first, then fronds.** Cutting the last frond off a living palm kills it, and any coconuts still on it are lost, including the one that would grow back. "you can knock the coconuts off first and collect them and then cut the fronds ... coconuts, you can store them ... at your camp. So if you cut all your fronds, then you're just losing coconuts for no reason." Tom: "Exactly. That's the way to maximize your resources."
  - **The hammock** will be a sleep item and a lounge item, night and day, maybe a little extra boost. "let's not do anything with the hammock yet." Maybe a bonus for things that work both ways.
  - *(Claude's flags)* This is passive earning all day, so the chair rate must stay small. Night's length should match the 10-hour sleep cap.
- 2026-12-03: **Tom (voice), THE SCORING RULE. DECIDED.**
  - **Many small ways to earn, each player picks his own:** "every player is going to sort of find the kind of way that they want to play to earn the points ... Some will want to fish and eat, some will want to build chairs and sleep. Some will want to gather coconuts ... Some will want to tend to fire."
  - **The rate is what matters, not the total:** "just because ... there's a total possibility of like ... 100,000 points a week, that doesn't mean that that's actually possible ... what it comes down to is the rate at which anyone can get any points from anything. And how many hours in a day there are." A tribe has few players and a day has 24 hours, so there is always a hard cap. That is the balance built in.
  - **Keep things relative:** "you don't want one thing to be like five points an hour and most other things are like half a point an hour." Every activity pays at about the same rate.
  - **Three tiers in every mechanic:** "the easy way of doing it gives you ... less points the medium a little more and the hard the most so everybody kind of can fit into their thing."
  - **Synergies:** "somebody who's collecting wood ... and doing the fire is synergizing with the person doing the cooking." Jobs that feed each other, in a flavorful way.
  - **Keep the numbers low** (Tom, later the same day): "we've been doing a good job at ... we just need to continue making a ... conscious effort, is keeping our numbers low. For the score, I think that is helpful." New things should pay in small steps (quarters and halves of a point an hour), not big ones.
  - *(Claude's flag)* Passive points (the fire, sleep) keep earning while nobody plays, so they slip past the hours limit. They are the ones to watch; it is why sleep is capped at 10 hours a day.
  - The host's Settings card is "more or less okay": the card pass leaves it as it is.
  - *(Claude's note, best case, tribe of 6, one day, by the rates above)*: everyone eats cooked fish every 2 hours while awake and sleeps 10 hours in a shelter with a tarp; the fire is held high all 24 hours. Food about 240, fire 72, sleep 60: **about 370 a day, about 2,600 a week.** Hard ceiling (belly full every hour of the day) 420 a day, about 2,940 a week. An ordinary day is about 255. Rewards (egg, chicken) and challenges are on top and are the host's call.
- 2026-12-03: **Tom (voice): host roaming, shaking a bush the host had hidden a coconut in: "it shows the coconut coming out ... and then I don't see the coconut on the ground ... it's almost like there's a secret world ... there's not one world". And his phone's player game, where he laid his mat in the isometric view: "everything's ruined over there now. There's no way to undo that." Asked: one shared world, plus a player reset? Tom: "Yes, and also ... the isometric stuff just removed completely for now. That's more of a side project." Built, branch `tom/survivor-one-world`.**
  - **Why**: each game window (the host's map, the host's roaming self, each player's game) kept its own private list of what lies on the ground. A phone's home-screen app is a separate world again: the iPhone gives it its own storage, apart from the browser, and only windows open in the same browser at once can hear each other (until there is a server).
  - **One world**: what lies on the set (shaken out of a bush, fallen from a palm, from under a rock, set down) is one shared list, `crew.ground`, kept with the crew's placed things. Every window lays it, adds to it and takes from it; each thing remembers who left it. Mats and set-down backpacks are told to the crew too (`crew.mats`, `crew.packs`), so the host's map shows them all and can take any away.
  - The season and the schedule stay the host's: a game window never writes them back.
  - **Reset this game** (player, MENU > MORE): what you carry, what you left lying, your mat and backpack go; who you are and where you stand stay. For a phone stuck with old things.
  - Reset everything (host) clears the shared lists too.
  - **The isometric view is put away for Survivor**: no VIEW in the menu, and a save that chose it comes back top-down. The engine's iso view is untouched (Tyler's games, and a side project for later).
- 2026-12-02: **Tom: "The boat system is good, but I think that we need to overhaul it. It seems like it's giving me a message about ... No clear ground near there for that many to land ... It needs to be rethought, redone. There's a lot of good stuff though." Asked four questions; Tom picked: land at the shore; a real boat ride for the player; decide hold or roam after they land; pick where from the list and by tapping the map. Built, branch `tom/survivor-boat-overhaul`.**
  - **Why the message came**: the boat needed a perfectly empty rectangle (about 11 by 9 tiles for 18 people) near the place, and most places have trees or rocks in the way.
  - **Landing at the shore**: the boat comes in at the shore nearest the place (a beach or a pier) and everyone steps off onto the nearest open ground, a step apart where there is room, shoulder to shoulder where there is not. It never refuses. A place more than 14 tiles inland is reached by its trail: they are set down round it instead. A place out on the water (Butterfly Reef) lands them at the nearest shore to it. Checked: all 44 areas, everyone at once.
  - **The real boat ride** (cinematic, the player's screen): you in a small boat, pulling away from the sand, crossing open water with islands drifting by, and running up onto the far beach; the place's name across the top. About four and a half seconds, then you are standing on the sand.
  - **The "At" card**: once there, they stand where they landed (the host can speak to them from Talk). Then **Let them roam** or **Send them home**. The send card no longer asks "when they land".
  - **Send a boat here** from the map: tap open ground on the island, and the card offers it next to "Move the player here".
  - Home trips end free, as before. Snap is still there for speed.
  - Not changed: the schedule's own gatherings (Challenge, Tribal Council: walk to marks, held, released) still use the old way at their two built places.
- 2026-12-02: **Tom: "i need a way to hard reset the game to total reset. mat and all everything to nothing. things need to be easier to grab and remove one by one even when faded out. makes me mad ending a game and pressing clear all and then looking and still seeing a bunch of crap everywhere. i get that it should linger during a game so u can keep track of where it was but im talking about like just when im in host mode i want to be able to have total control. walking with an item is super jumpy item shoots around a bit. jittery. crouch plus kick sometimes works sometimes leg wont come out. the hit and the grab are pretty nice so far." Built, branch `tom/survivor-reset-and-polish`.**
  - **Reset everything** (Settings, Season tab; tap twice): every placed thing and fire, the palms and rocks, and on every player what they carry, what they left lying, their mat and their backpack. The season ends; its setup (rules, cast, tribes, schedule) stays so the next one starts quickly. The player's game reloads empty, where they stood. *(Keeping the setup is my guess; say if it should go too.)*
  - **What players leave lying shows on the host's map** (a coconut that fell, a grub, a thing set down): tap it for its card and **Remove** it. Mats: **Remove the mat**. A backpack set down: **Put it back on them**.
  - **Easier to tap**: a tap a little off still finds the nearest thing, lying thing, mat or backpack within a finger's width (people still come first).
  - The Items list's button now says what it does: "Remove all you placed".
  - **A held thing is steady**: it is drawn from his body's own place, so walking never shakes it; when he turns it slides to its new place over a few frames instead of jumping.
  - **B kicks the moment it goes down**, standing or crouched (it used to wait for the let-go and missed if he had moved or held it a moment). Walking or running, B is the run. A B that closes a message is not a kick. Crouched, the kicking foot is no longer cut off by the fold.
- 2026-12-02: **Tom: "do a pass again over my grab system and make sure the visual is very clean and the holding looks good per industry standard", then "What about holding it like how a Lego man holds things, or like how VeggieTales characters hold things?" Shown three side by side (over the head on raised arms, the classic top-down way; in one hand at the side, Lego; floating beside the body with no hands, VeggieTales). Tom: "lego way is best". Built, branch `tom/survivor-hold-look`.**
  - **Held like a Lego figure**: in the hand at the side, at hip height; facing left or right it is out in front. It moves only as he does (no bob of its own).
  - Walking away (seen from behind), Tom: "you wouldnt be holding it behind you lol. should be peaking out tho". It is in front of him, so his body hides most of it: only its side peeks out at his hip.
  - Which side, facing us or walking away, Tom: "left and right side when facing you would be dictated by which way you were turning from? same with from behind?" Yes: it stays on the side of the screen he last faced (turned from the left, it is on the left; from the right, on the right).
  - **Grabbing**: the arm reaches out, the thing comes to the hand in a small arc with its shadow along the ground, then settles into the hand.
  - **Dropping**: it is lowered to the ground in front, then lies there.
  - No message every time you pick something up: only the first time for each kind of thing. After that the line along the bottom says it.
  - **The line along the bottom**: each button as a small amber cap with its name, then what it does, on one dark strip.
  - The other two ways are kept to try: `survivor.html?hold=up` (over the head) and `?hold=float` (VeggieTales).
  - Fixed on the way: a very quick tap of A2 (shorter than one frame of the game) was missed. The engine now counts it (`src/core.js` counts presses; `src/engine_world.js` CONTROLS).
- 2026-12-02: **Tom: "dropping items and using items needs to be wayyy easier ... my testers did not like just walking to a rock and cracking a coconut and then they had no idea what to do after ... things need clear directive and intuitive loop." Then "can we remap A B and A2 and B2?", "can we add remapping to the core engine?", and "just do it all ... he's good with it as long as his stuff is safe. go". Built, branch `tom/control-map`.**
  - **The buttons**, Tom while it was being built (20:44-20:46): "i want A to be push or hit and A2 to be tap out stretch and an item will magnet to your hand", "i want B to be kick and B2 to be drop maybe", "hitting items is what puts them in your bag. extending and holding out is what goes right to your hand. and then dropping too". Built as Survivor's controls, given to the engine (root `DESIGN.md`, "Buttons"):
    - **A: hit.** A thing lying in front goes into your bag. A plant shakes, a rock rocks and then does its own thing (turn it over), a person talks, the fire opens: A never turns you, it acts on what you face. With a coconut in your hands at a rock, A cracks it (4 hits); with food in your hands, A eats it; at the fire, the fire's choices.
    - **A2: stretch out.** Empty hands: the nearest thing lying within 2 tiles flies into them (a small arc). Full hands: what you hold is set down in front of you. A long press shows the arm reaching.
    - **B: tap = kick, hold = run.** A short B while walking counts as running, not a kick.
    - **B2: held = crouch** (a guess of mine; Tom said "B2 to be drop maybe", then put the drop on A2). B2 tap does nothing yet.
  - **Hands**: one thing at a time, held up over your head. **A line along the bottom** always says what the buttons do now: "A BAG IT  A2 HOLD IT" facing a thing, "A2 GRAB COCONUT" near one, "A CRACK  A2 DROP" holding a coconut at a rock, "A EAT  A2 DROP" holding food.
  - The coconut loop: A2 (it flies to your hands), face a rock, A to crack it, A to eat it.
  - The first time you hold each kind of thing, one line says what it is for ("Shut tight. Face a rock and press A to crack it.").
  - **The backpack view**: A on a thing TAKES IT OUT into your hands (the view shuts). Notes are still read in place. Tools stay in the pack (they work while carried).
  - **Dropping** = take it out, then A2. To bag it again, hit it (A). Things set down stay where you put them, for you only (the shared server: later).
  - Idols, notes and advantages are never held: a grab or a hit puts them straight in the pack, kept secret, as before.
  - Players may also swap buttons themselves (the gear by the console, SWAP). That is the engine's, for every story.
  - Guesses of mine, not Tom's: the magnet reaches 2 tiles; cracking takes 4 hits (it was 6); B2 held is the crouch.
- 2026-12-02: **Tom: "i want pressing menu to take you to the backpack view. like looking into it. or the back of it as a background etc. we can explore. then the stuff: mat, idols, wood, schedule, etc. other outside game settings like brightness will be switches on console, mute, vol knob." Shown two sketches (A looking in, B the back with pockets); Tom: "try mix". Built to try, branch `tom/survivor-pack-view`. NOT final: Tom is exploring.**
  - MENU opens the backpack view, not a list of words. You look down into the pack: one square for each kind of thing, with its picture and how many. The sleeping mat is rolled across the top. Down the side: the schedule paper, the strap to set the pack down, and MORE.
  - Move to a thing (pad, or tap it): the bottom lines say what it is and what A does. A on food eats one. A on a note or a named find reads it. A second tap on the same thing is A. B, MENU or a tap on the bottom lines shuts it.
  - **MORE is temporary**: it opens the old list (goal, journal, bag, save, sound, view, set map, boat, story menu). Tom wants sound, volume and brightness as switches on the console; that is the shared console, so it goes to Tyler first. Until then they stay behind MORE.
  - Guesses of mine, not Tom's: with the pack set down somewhere, MENU still opens the view, greyed, with only the mat, the schedule and MORE working. Twelve squares show at once and the grid scrolls if there are more kinds.
  - Not decided, not built: dropping or removing one item; giving an item to another player; which of the old rows go for good ("save isn't needed. it's a live server game").
  - Code: `openPack`, `packSlots`, `drawPack` in `data.js`; `story_hooks.js` points MENU at it and keeps the engine's menu as `G.packOldMenu`. No engine file changed.
- 2026-12-02: **Tom, with a phone picture of the whole host page pulled up off the bottom: "This dragged up dragging up on the buttons so annoying." Built, branch `tom/survivor-no-page-drag`.** The host page itself never moves. A finger moves only the map, or a list that has more to show; a drag anywhere else (bottom tools, top bar, panel title) does nothing, and if the page is ever off its place it goes straight back.
- 2026-12-02: **Tom, on the host page again (typed). Built, branch `tom/survivor-host-tidy-2`.**
  - "settings button stays. map emoji is the corner only ... settings button highlights when active." The bottom tool always reads Settings and is lit while Settings is open. This replaces the earlier note below that the bottom tool turns into Map.
  - "map small stays where it is. other two move over. stop crowding map." In Settings the map is a small button on its own in the corner; Season and Players sit apart from it.
  - "the text labels are too big when zoomed out blocking the island. they need to move into the water with thin lines pointing to the zone." Far out, island names and tribe badges are small tags set on open sea with a thin line to what they name (`seaTags` in `crew.js`).
  - "areas tab needs to have the filtering more compact to the top of the card more compact everything ... sort better like by camp, by tribal, by challenge." Two thin sliding lines: islands (in their colours) and types (with their icons). They work together. Rows are one line each. By island / By type is gone.
  - "that bounds off button is redundant to the one in the corner." Removed from Areas.
  - The iPhone home-screen blur over the Player / Host switch: Tom, "we ignore for now and work out later". Not touched.
- 2026-12-02: **Tom, on the host page (typed). Built, branch `tom/survivor-host-tidy`.**
  - "Going back to the map from menu needs to have a more clear map button. Make that the map emoji. Make the areas
    be the compass emoji." In Settings the bottom tool reads Map with the map emoji, and so does the button at the
    top. Areas is a compass.
  - **Settings is two tabs, Season and Players.** "The challenges in a round needs to go to the season tab. And
    print schedule is just a button in the how many days box. Start day isn't really important when the schedule
    just says Day 1, Day 2 etc. And adding games should be part of the season tab too. And the players should be in
    a player tab." Season: rules, length (days, challenges in a round, Print schedule), games, Begin. Players: the
    cast and the tribes. No start date is asked for.
  - **The Schedule tab is gone from Settings.** Tom: "If I keep the schedule tab it has to ... actually be the place
    to plan on each day and slot in the time like a calendar time line." Not built. The old day-by-day editor is
    still in the code, unreachable, until that is designed. Run still shows each day.
  - "Pressing and holding highlighting needs to stop working entirely on this webpage ... and zooming for
    everything but the zoom map." Nothing on the host page selects or opens the long-press menu, except inside a
    box you type in; two fingers only zoom the map.
  - "The card ... started coming from the top. I need it to come from the bottom and not have that annoying line
    for pulling it up more or down. The x is fine." The line is gone and the sheet is one height. While typing,
    the sheet and the card stay at the bottom, lifted above the phone's keyboard. (They used to jump to the top.)
  - "Found idols stay where they were found, marked": already so. A found thing stays on the host's map, greyed with
    a green ring, and its card still shows what it was and who found it.
  - "The areas tab needs to be better": not done. What should change is not said yet.
- 2026-12-02: **BUILT from the voice decisions** (branch `tom/survivor-dying-palms`):
  - **Palms die:** 2 coconuts, 1 more an hour later, then a dead palm, the same for every player. A new season
    makes every palm whole again. Numbers: `PALM` in `data.js`.
  - **The fire keeps score:** low, medium and high by thirds of a full fire, earning 1, 2 and 3 points an hour, kept
    with the fire and shown on the host's fire card (with "Score to zero"). Each level has its own flame.
  - **Cooking:** the shorter times; the pot has one place for each person at the fire, up to three (people within 3
    steps count); batches with one clock set by the slowest thing; stop cooking takes it off the flame and the
    clock starts over; a hotter fire cooks faster (1, 1.5 and 2 times). Numbers: `FIRE` and `FOOD` in `data.js`.
  - **Which tribe a fire's score belongs to is not built:** the score is kept on the fire itself for now.
  - **Grubs** (branch `tom/survivor-grubs`): every camp has 24 live rocks, the reachable ones nearest the middle
    of the camp; each day 6 of them hide a grub, the same 6 for every player; a turned rock gives nothing more that
    day. A rock outside a camp, or not live, is only a rock. A grub is food like a small fish: raw to low, cooked
    (3 minutes) to full. Holding a whole coconut at a live rock asks: bash it, or turn the rock. A new season
    unturns every rock. Numbers: `GRUB` in `data.js`. The day turns at the device's midnight until there is a
    server. The host's map does not show the live rocks yet.
  - **The spear game** (same branch): with the fishing spear in his hands he faces the sea and presses. The water
    view; a fish shadow about every 60 to 120 seconds, a clock that runs whether he watches or not; up to three
    throws, a beat for the spear to land, a hit ends the trip with one small fish, a miss scares the fish off. Tap
    the water, or move the mark with the pad and press the button. Numbers: `FISH` in `data.js`. Until the boat
    becomes a set piece, facing the sea without the spear still takes the boat.
  - **Still to build from the voice decisions:** the rod and its odds; the raft; snail logs for two; the boat as a
    set piece; bounds that hold players in; weather; the shelter, sleep points and the tarp; evening out palms
    between camps; which tribe a fire's score belongs to.
  - **Put right on the way:** the page's new way of loading its scripts (the always-newest fix) had stopped the
    Dev Room's Story Editor finding Survivor's dialogue. The scripts are listed as plain tags again, so it does.
- 2026-12-03: **Tom: "The zooming of the map feels good, but the labels feel glitchy. They jump all around ... While I'm pinching to zoom. And moving it around, they kind of blink"; keep them, "just trying to make them a little smarter".** Built, branch `tom/survivor-steady-labels`. Every tag on the water (islands, tribes, boat landings) keeps its spot beside what it names while a finger is on the map or the map is gliding; it rides along, never re-placed. Once the map has been still for about a quarter second, only a tag whose spot no longer works (off screen, over land, on another tag) finds a new one, and slides there (at most 14 px a frame). Far and close have a little give between them (switch at 4.6 and 5.4 px a tile), so a pinch near the line no longer flickers between island tags and island names, or between the tribe badge and the people. Area names in the red bounds fade in as an area grows instead of popping.
- 2026-12-03: **Tom: "i want the host to be able to see the score break down as it goes for each category and where each point comes form as it comes. and a running total ... for each tribe side by side."** Built, branch `tom/survivor-scoreboard`. A new **Score** tool on the host's bottom row (🏆). One column a tribe, side by side, in its colour: the running total, what it is earning an hour now, then Food, Fire and Sleep, each with its points so far and its rate. Under them, **As it comes**: each whole point as it lands ("+2, Tavua north-east beach fire"), and each change in what something earns (a fire lit or going low, medium, high or out; a player's belly moving to another step; a score set to zero), newest first, with the time. Where the points come from today: Food is each real player's food score from the game; Fire is each fire's score, credited to the tribe whose camp it is in (the nearest camp, within 40 tiles; this builds "a fire's points go to the tribe whose camp it is in"). Sleep shows as not built. Reset everything clears the feed.
- 2026-12-03: **Tom: Areas tab test layouts** ("more than half the card is like taken up by headers ... small little header categories ... a wheel with the island names and you scrolled the wheel and as you scrolled it the part of the island would highlight ... the card should be divided into thirds"; "accurate test areas are very important to me"). Built, branch `tom/survivor-areas-tests`: three real layouts in the real panel and map, switched by a thin dashed "Test layout" bar at the top of Areas (also used by Send a boat's "To where"). **Now**: the list as it was. **A, Tight**: one thin line of islands, tiny headers, places as small tiles two to a row. **B, Wheel**: scroll the wheel and the place in the middle lights on the map by itself; the islands above jump the wheel. **C, Thirds**: Island, Type, Place side by side, each narrowing the next. In A, B and C, tapping a place lights it and the action (Send a boat, or Choose) sits in a bar at the foot. The choice is remembered on the device. **Waiting on Tom's pick**; then the others go and that style is carried to the other cards.
- 2026-12-03: **Tom picked C, Thirds: "C, for sure ... this is like turning one card into three cards. And I want the margins to be even tighter on these cards. Because we're a data heavy game. We're a data driven host. We like data. We're engineers."** Built, branch `tom/survivor-areas-thirds`. Areas and Send a boat's "To where" are now only Thirds (Island | Type | Place, each narrowing the next, counts on the right); the test bar and the Now, Tight and Wheel layouts are gone. Tighter: 6 px panel margins, 30 px rows, 12 px type, tiny column heads. "To where" keeps Own camp, Challenge area and Tribal Council as one slim row above. Next: the same tight style on Run, Items, Players and Talk, one at a time; Settings stays.
- 2026-12-03: **The tight style on the other host tools** (Tom: "carry the same style to the other host cards ... one at a time. Settings stays as it is"). Built, branch `tom/survivor-tight-cards`. Every tool panel but Settings: 6 px margins, small uppercase section heads, slimmer rows, buttons and fields. And one card as three where it fits:
  - **Run, Send a boat:** Who | To where | How side by side; one short line under them; the Send button below.
  - **Items:** smaller pictures, seven to a row (the whole food list in one row).
  - **Players:** the tribes side by side, a column each, every player on one screen without scrolling.
  - **Talk:** Say it now | Tree mail side by side while there is nothing to say; Calls and chats below.
  Score keeps its columns. Settings is unchanged.
- 2026-12-03: **Tom: "Let's apply that third system to the ... items tab as well. And I want the margins to be tightened up even more ... nice and tight ... the view to be nice and full and complete."** Built, branch `tom/survivor-items-thirds`. Items is now Kind | Item | Details side by side (Food, Ready to eat, Comfort, Gear, Materials, Advantages, Hiding places, Camp). Tap a kind, tap an item, and its details are right there: where to hide it, how many shakes, an idol's or a note's own fields, Smart item, and one button, "Put it on the map" (or "Into X's backpack" while giving). Everything placed is still listed below. Margins tighter again on every tool panel but Settings: 4 px edges, 3 px gaps, slimmer cards and rows.
- 2026-12-03: **Tom: "I really want these margins tightened up even more ... The size of the buttons are kind of good. Let's not even change those. Let's just tighten those margins up."** Built, branch `tom/survivor-tighter`. Only spacing changed, never button or row size: 2 px panel edges, 1 to 2 px gaps between columns and buttons, headers right on what they head, a slimmer grab bar and title line. Every tool panel but Settings.
- 2026-12-03: **Tom: "each column scrolls independently. I don't like how they all scroll together. Almost like 3 cards ... you could even add a 4th column if you wanted ... the bottom is probably good ... to have ... other extra settings. Let's keep the top clear ... they can go even tighter. The Run tab is still confusing. It's hard to tell exactly what its purpose is. We need to revisit that at some point."** Built, branch `tom/survivor-col-scroll`:
  - **Columns scroll on their own** in Areas, Send a boat's To where, Items and Players. Each column is its own small card that fills the panel and scrolls by itself; its head stays put; the bar with the one action stays at the foot. The top stays clear.
  - **Items: Placed is now a kind** (the last one), instead of a long list under everything: tap one and the map goes to it and its card opens. While giving to a player, one tap on an item puts it in their backpack.
  - **Tighter again:** 1 px panel edges and 1 px gaps. Buttons the same size.
  - A 4th column: not needed yet (three fill a phone); the pattern takes one when a tool wants it.
  - **OPEN: Run needs a rethink** ("hard to tell exactly what its purpose is"). Not started.
- 2026-12-03: **Tom: "The tribe scrolling is a little bit messed up, where the name of the tribes are kind of like scrolling separately ... when you scroll down, the title scrolls down with everything ... there needs to just be like a background card and then like 3 spaces where there's scrollability ... extremely robust and able to do all sorts of things."** Built, branch `tom/survivor-col-frames`. Every column (Areas, To where, Items, Players) is now a frame: a card whose head never moves, with its own body under it that scrolls. The head is no longer inside what scrolls, so pulling past the top or the end moves only the list, never the name. Each column also keeps where it was scrolled to when the panel redraws (tapping an item, a kind, a place); a new list starts at the top. One helper (`framed` in `crew.js`) makes any column a frame, so new tools get it for free.
- 2026-12-03: **Tom: "for the island selector ... make sure that the whole island is within view. And then slowly zoom in as you narrow in on what you're looking for. I want you to apply this column independent scrolling card system to all of the tabs ... including the score tab. This should be a universal looking system to be a starting point."** Built, branch `tom/survivor-frames-everywhere`:
  - **Narrowing in:** tap an island and all of it fits the map above the panel (from the set's own island outline); tap a type and every place of that type on it fills the view; tap a place and it fills the view. Each step zooms in a little more.
  - **Every tool is frames now**, the same way: Run, Score, Items, Players, Talk, Areas (and To where). A frame has a head that never moves and a body that scrolls by itself; the tab never scrolls as a whole.
    - **Run:** a column of what to run (Send a boat, Cut scene, Record, Timeline), and the chosen one in a wide frame beside it. This replaces Do / Timeline. (Run's purpose still needs Tom's rethink; this only puts it in the same system.)
    - **Score:** a frame a tribe: the head holds its name, total and points an hour; the body holds the categories and that tribe's own points as they come.
    - **Talk:** Say it now | Tree mail | Calls and chats, three frames.
  - Score redraws every 2 seconds, and never while a finger is on the panel.
- 2026-12-03: **Tom: "those black messages that happen in the middle of the screen are blocking the view ... take those little messages away. I don't think they're necessary. Only if I ever said I wanted a message."** Built, branch `tom/survivor-no-toasts`: the host page shows no pop-up messages at all. (The player's game keeps its own.)
- 2026-12-03: **Tom on Run (NOT DECIDED, his thoughts):** Run and the boat "need to be better ... something just a little more fluid", like Areas "starting big and working your way narrow". Run is only 2 columns. Tree mail is in two places (Talk and the timeline). Record may not belong in Run: maybe "a different like hub for when the host is running Tribal, like a control panel". The timeline "is so small ... maybe ... more like a vertical timeline of what the schedule is for that day"; its buttons only highlight. "Maybe we need to add another tab. Maybe we can combine tabs better." Claude proposed a plan in chat; waiting on Tom.
- 2026-12-03: **Tom: "we're trying to make a system of boat rides from anywhere to anywhere, when really all we need is a people moving system ... focus more on tribe organization"; "one time I even saw a boat cross land"; "I would like it zoomed in a little more so I can actually see the whole party"; cut scenes "would just kind of happen if you have the cinematic setting turned on"; Record belongs in a future Tribal Council panel (maybe with Discord). Claude's plan; Tom: "do this".** Built, branch `tom/survivor-move`:
  - **Move** (the old Areas tool, ⛵ on the bottom row) is Who | To where | Go. **Who:** Everyone, then each tribe in its colour with its players under it (one tap a tribe, or one player). **To where:** Own camp, Challenge, Tribal Council first; then the islands, each opening its places under it by type (an island fits the map, a type zooms to all of it, a place to itself). **Go:** who and where in words, Cinematic or Snap, and Send at the foot. While a boat is out, Go follows it (on the way; there: Let them roam, Send them home). The 20 landings still decide where a boat pulls in, out of sight. Tapping a ⛵ tag on the map still picks a landing. A player's card, and "Send a boat here" on the map, open Move with that filled in.
  - **The boat goes by water:** its way on the host's map is found through the sea on the island chart, so it never crosses land.
  - **The map follows the party** on Cinematic, close enough to see each person (7 px a tile), gliding in then riding along with them and the boat. A finger on the map lets go for the rest of that trip.
  - **Cut scenes are not buttons any more:** on Cinematic the players get the boat ride and its title by themselves. **Record** is off Run, for the Tribal Council panel later. Run is the timeline for now (Today comes next).
  - **Frames can carry thin buttons in their head and a bar at their foot** (Tom: "use the margin next to the overall column name to have little buttons ... a row or a bar down at the bottom of each card"). Move's Send sits in such a foot bar.
- 2026-12-03: **Tom: on a player's card, "I don't really see a point in the follow pin button if clicking them just follows them"; "When I press send an item, it goes to the item tab, but nothing else happens. Calling goes to the talk, but nothing happens"; pressing a tool again makes things "jumpy and glitchy".** Built, branch `tom/survivor-card-fixes`: no Follow button (tapping a player follows them); Send a boat, Send an item, Message, Call and Confessional now open their tool with the panel up and the card stepped aside (it was covering the panel), with that player chosen (Talk's "With" keeps them); when the panel opens or shuts, the middle of the map stays where it was instead of jumping.
- 2026-12-03: **Tom on the timeline (NOT DECIDED):** it "needs to be a lot more visual ... less buggy"; the steps are "getting a little too granular"; maybe "dial back this whole timeline schedule thing ... the boat rides happen to and from the key places, and the schedule is more of just something that we look at in the settings ... like a print schedule"; maybe "every event kind of have its own little control panel"; he wants "a first principle or ground up kind of study ... about what we need and what our functions are, and go back and maybe look at what my goal is." The Today tab is on hold for that study.
- 2026-12-03: **THE HOST IS A DUNGEON MASTER (Tom, DECIDED).** Claude's ground-up look at the host, from Tom's own goals ("run the season with very simple controls, see everything, do the reveals"; "keep it simple, strip things down"; "it is about story"): the host does six jobs: watch, move people, give and hide things, talk, run an event, set up the season. The timeline tried to script the show; a live event is improvised, so the schedule should be a plan to look at, and each event gets its own control panel. Tom: "I believe that does match what I want the host to be. I almost want the host to be the skilled player. Who understands the game, and who can run the game like a game runner ... like a Dungeon master." So: everything at hand, nothing runs by itself. Built, branch `tom/survivor-tribes-events`:
  - **The bottom row is six tools, one a job:** Tribes, Move, Items, Talk, Events, Settings.
  - **Tribes** (Players and Score together): a frame a tribe; its head holds its name, camp, score and points an hour; its body holds its players, then the score by category, then its points as they come.
  - **Events** (replaces Run and its timeline): the day's events on the left (‹ › in the head change the day), plus "A challenge, now" and "Tribal Council, now"; a few big stages in the middle; the controls for that stage on the right. **Challenge:** Bring them in, Play, Result (tap the winning tribe; their title plays), Send home. **Tribal Council:** Bring them in, Talk (group call, say), Vote (send each to the booth), Read the votes (in suspense order), The tribe has spoken, Send home. **Swap:** one button. **Tree mail:** its title for everyone (writing it waits for Talk). Bring them in uses the gathering (tribes on their marks); the stages never move by themselves.
  - **The schedule stays a plan:** it is set and printed in Settings; Events only lists it.
  - The step-by-step scripts (events.js) stay in the code for now but are not shown.
- 2026-12-03: **Tom: Tribes "jumping ... maybe the scores can just be a button at the top ... pressing that just opens ... the breakdown"; Move: "zooming out all the way so that the whole map is within view ... showing the boats and the crowds moving, but clear the map of everything else ... like a big board game of Risk ... then zoom in at the spot"; "checkboxes ... send 2 tribes ... the tribes are maybe collapsed ... more nested"; "a place on an island ... aren't those the islands?"** Built, branch `tom/survivor-tribes-move-risk`:
  - **Tribes:** the body is only the players. The score is a button in each tribe's head (total and points an hour); tap it and that column shows the breakdown and that tribe's points as they come; tap again for the players. The numbers update where they stand; the list is no longer redrawn every second (the jumping).
  - **Move, Who:** a tick for each tribe (all ticked to start; Everyone ticks or clears them all); each tribe is closed, with ▸ to open its players; tap a player to send just them. **To where:** "Islands" (was "A place on an island").
  - **The board view:** on Cinematic the map shows the whole set, and nothing on it but each tribe's group: a marker in its colour with its head count, then its own boat at sea (side by side when they share a way), a dashed line ahead, and a flag where it is going. When they are there the map zooms in on them (sent to places far apart, such as each to their own camp: on the first tribe). Touch the map and the board view ends for that trip. (This replaces following the party up close.)

- 2026-12-03: **THE HOST PLAYS THE BOARD (Tom, voice, DECIDED).** "We're going to let the dungeon master, or the host as we call him ... just have control over the board and the pieces and how the pieces move. And the different views are going to be from the vantage point of the different players ... it just so happens that these pieces that he's moving around have real people attached to them." So the host's tools are ways to move pieces and hand things out on the board, and every player sees the game from where their own piece stands. What Tom decided on the call (the full write-up is the "Host as Board Master" doc):
  - **Confirmed as built:** Tribes showing only players, "I'm just scrolling on the names and I see their little bodies"; the score button and its breakdown; the board view ("which worked great, by the way").
  - **Several trips at once.** Tom agreed: send any tribe anywhere at any time, even while others are still out; no "release them first".
  - **A third group sent to a place where others already are "would join them as one big group."**
  - **Events are shortcuts.** Tom: "the events are a pre-planned way of just doing another thing ... come to tribal council ... is the same as saying move from here to here. It's like a shortcut." Events are built on Move, so Bring them in gets a boat a tribe too (it was one boat for everyone).
  - **No times in Events.** "The times feel like too much for sure. Right off the bat." Events is a plain list: Challenge, Tribal Council, Tree mail, Swap, Merge.
  - **The schedule is a loose printed plan in Settings.** "That schedule will be what players can look at to get a vague idea of what day a challenge will be happening on, at what time ... able to be altered in the settings area. And a new schedule would be able to be reprinted and that schedule should just go straight to the player's backpack ... the scheduling shouldn't be any tighter than that." The schedule editor stays. **To work out later:** the host's copy can hold "a detailed description of what game is going to be played or some sort of other secret", but "players needs to have the details censored". A snapshot of everything before this change is kept on the branch `archive/survivor-schedule`.
  - **Move is no longer its own tool.** "Let's try to get rid of tools as move as its own tool ... if we need to bring it back ... we can revisit that ... get things to be a little bit more intuitive." In Tribes every tribe and every player has a tick; tick any mix ("check the two other tribes ... and one player who just had like a journey"), then a small panel finishes it: where to, Cinematic or Snap, Send.
  - **A player's card opens inside their tribe's column** ("instead of opening a whole new card ... it just opens that column to the player's card"), and the map still flies to them ("Yes, still fly to them").
  - **Talking is done on the pieces.** "If he wanted to chat with a player, he could go to the players tab, pick a player, and then there could be a message player right there on that player. Or he can tap the tribe, and then there can be a message tribe, and then that would go to their tree mail." The Talk tool becomes "a quick history of all the players' chats that he could scroll through". Tree mail "happens all the time".
  - **Confessionals (later):** for now a typed message in the player's own confessional chat; later "an audio recording which has like a little picture of their avatar, and their little mouth moving, kind of like sitting on a rock", kept in the backpack.
  - **The player's own view of a trip.** "Your view from your screen should be a fairly zoomed in view of you and your tribe mates all moving together as a group." Called to tribal while off collecting coconuts: "you would lose control of it, and your character would automatically start doing his little run, to the group ... then they would all get in the boat ... take its path to the next shore ... walk either in a line ... maybe ... a slow mo portion where they're walking with their torches, into the tribal council area before they sit on their little stools." Released: walk away, boat back to camp, "now you have control over your character" for "the post tribal scramble". A player sees only their own group's journey, never the other boats. How far out the camera sits is to be tried.
- 2026-12-03: **Built from the board decisions above**, branch `tom/survivor-board-master` (Survivor only, no `src/` change):
  - **The bottom row is five tools:** Tribes, Items, Talk, Events, Settings. Move is gone as a tool.
  - **Tribes moves the pieces.** A tick on each tribe's head and on each player. Tick any mix and a bar at the foot names who and offers **⛵ Move ›**, which opens Who | To where | Go (Cinematic or Snap, Send); ‹ Tribes goes back. Each tribe shows its trips: on the way, or there with 🚶 (roam) and 🏠 (home).
  - **Several trips at once.** Anyone can be sent any time; only someone still on a boat has to land first. A group that lands where another stands joins it as one big group.
  - **On Cinematic each group gathers first** (runs together near where they are), then boards its own boat. The board view shows every group on every trip.
  - **Events** is a plain list: Challenge, Tribal Council, Tree mail, Swap, Merge. No days, no times. Bring them in sends a boat a tribe; when they land they walk to their marks and the host appears. A tribe sent there later from Tribes joins the end of the line. Send home is a boat a tribe home. Merge only plays its title for now (joining the tribes is not built).
  - **A player's card opens in their tribe's column**, and the map flies to them. On it: a Message box, Move, Item, Call, Confessional, Leave. Tapping someone on the map still opens the card over the map, with Open in Tribes.
  - **Message tribe:** ✉ on a tribe's head writes its tree mail. The player on this device gets tree mail for their tribe (the title, then the words) and messages to them, as the host speaking.
  - **Talk** is one list of everything said (tree mail, messages, confessionals, calls, things said at gatherings), newest first, with a column to show one kind.
  - **The player's own trip:** they lose control, walk to their group, then see the trip from above: the sea and islands (2 screen dots a chart square, `SEA_ZOOM` in `cast.js`, still to be tried on the phone), their own boat with their tribe mates in their buff colour, its wake, along the same way the host's map shows. Only their own boat. Then they are set down, walk to their mark at a gathering, and get control back when released. Not built yet: the slow walk in with torches, and sitting on stools.
  - The old step-by-step timeline (Today) and the one-boat gathering are removed from the host page; both are on `archive/survivor-schedule`.
- 2026-12-03: **Tom on the host page, by voice, after trying it (DECIDED unless marked):**
  - **The player card is lean.** "The player cards have too much text on them." He likes "their body" and "their name". The card is their body and name, with "an X right next to the name" to close it (the little arrow goes), and four buttons: **Message** ("maybe message can be a button just like the others"), **Move**, **Item**, **Call** ("Call can stay"). Where they are, what they hold and the backpack line come off.
  - **Leave goes to Settings.** "Dropping players or putting them on leave and all that. Should be done in settings for the game."
  - **Confessional is the player's.** "Confessional is something that a player does ... we would put on a player menu when we get to that." It comes off the host's card.
  - **Every item can go into a backpack, and come out, whole.** A fire pit in a backpack is "funny for now. Let's just leave it." Then: "I want all items to be able to go into the backpack ... And be taken out of the backpack. As a whole item. But that doesn't necessarily mean that we're going to make it so that every item can go into the backpack as a player. Like, for example, how would they put a shelter in their backpack?" So the system carries any item; whether a player may pack an item themselves is a separate rule per item (not built). Only the host can put any item in.
  - **Bug:** with "Into a player's backpack" on in Items, food, materials and gear could not be tapped, hiding places only offered "put it out empty", and the fire pit said "put it on the map".
  - **Both ways round:** from a player, Item then the item; from an item, "put in a backpack" then the player ("a bit of a back and forth feedback loop between some of these tabs").
  - **Bots to test with:** "a simulation of what these would look like if bots were actually playing ... little goals." Each tribe of six has "a balance of players with strategies ... different levels of trying hard ... push to at least do teamwork first and foremost" for group jobs such as the shelter, "and then from there each of them kind of go their own way ... lean into a mechanic that ... needs to be tested so that you can get the data." Claude's line-up, which Tom liked ("that feels awesome"): the grinder (food), the builder (building and materials), the fire keeper, the idol hunter, the social one (talk), the slacker (sleep, offline).
  - **One world.** Switching to the player view still meant "press A, press A. Continue or new game. And it's still a separate game. Like I really need everything to be unified here ... it's not necessarily a matter of feel. It just has to be how the plumbing is. It can't be like a copy or an artifact or some kind of over underworld. It has to just be the world."
  - **The console is the game's own.** For SURVIVE the MENU button becomes a **backpack button**, the main button in the middle ("we still have unlimited technology at our fingertips to give the user an 8-bit experience unlike any other"), with a small **Settings** button for game things such as volume. CLIP, PIC and the existing settings button stay. In the engine: "this is actually functionality that we want the engine to have ... the ability for games to add different types of buttons to the console that are custom to your 8-bit game." Tom on doing it in `src/`: "Don't bother showing me before it goes live. Just do it. Me and Tyler love this kind of stuff." (Tyler's games stay as they are unless they opt in.)
  - **Grab reach:** holding something and turning is "really good"; grabbing what is behind you within range is liked, but the reach "might be just a little bit too far". Try 1.5 tiles.
  - **The food bar** on the player's screen "looks like ... is in front of something". To look into.
  - (Not answered: whether a group that was let roam should still show where they are on the tribe, e.g. "Exile Beach, free".)
- 2026-12-03: **THE PLAYER SWITCH IS THE HOST HIMSELF (Tom, DECIDED).** "The host is the game that the host is playing, and the player toggle goes to the console, and it's the host's same character ... through the eyes of a console, as if it were through the eyes of a player, almost like the host comes down from his ivory tower and looks at the game as a player and can interact with the world as a player ... the host would hide something as the host, and then he could drop in and then go look at his player side, and he would be able to actually shake the thing out of the tree and find it ... So the way that you made it is ... like an option to play as a player in the game. So that's not what I meant at all." Until now the Player side was a castaway's own game (with its own title screen and save). From now on the Player side is the host's body, the same one Roam moves on the map: one body, one world. Seeing a castaway's screen stays only as a test option (Claude's call, to check what players see).
- 2026-12-03: **Built** (branch `tom/survivor-card-backpack`): the lean player card (body, name, ✕, then Message, Move, Item, Call; Message opens its box); **one player card only** (Tom: "I don't want a redundant card"): tapping a castaway on the map opens the same card in their tribe's column, and the old card over the map is gone for castaways; **Leave** is a button on each player in Settings, Players; **backpacks carry any item whole**: in "Into X's backpack" every kind gives on one tap (food, materials, gear, hiding places, camp), the banner shows what is in the backpack now (the bug was partly that, with pop-up messages gone, a give showed nothing), and the player's own backpack lists anything the game does not know by name, carried whole; **from an item**: "Into a backpack ›" lists the players by tribe; **grab reach 1.5 tiles** (the touching tiles, corners too); **the toast** on the player's screen sits below the food bar and the backpack slot (Survivor's own place for it; the Menu Editor can still move it).
- 2026-12-03: **Built** (branch `tom/survivor-host-body2`): **the Player side is the host's own body.** Switching to Player shows the host's own game (the same body Roam moves on the map, in the same world; it was running out of sight already). No title screen, no Continue or New game, no castaway picked. The first time, he steps down where the host map is looking; after that he is wherever he was. He finds what he hid himself (checked: a coconut hidden in a bush beside him, shaken out, found by HOST). The name box at the top reads **HOST (you)**; a castaway there is marked **Test:** and shows that castaway's own game, standing in for a player's device. **The console:** BACKPACK is the big main button (eat, look inside, set it down); the gear is the game's settings (the game menu with sound and saving, or arranging the buttons). Built on the new engine console option (root DESIGN.md, 2026-12-03).
  - What is one and what is not yet: the host's map, his body and every castaway's game share one list of the world (everything placed, hidden, lying about, every fire), and the host's page tells every game where everyone is. Each screen still runs its own copy of the engine, as each player's phone will; the single place the world lives will be the server, when there is one.
- 2026-12-03: **Tom, by voice:** the bots play by **the real rules**, "Because then we can see tuning." And **no castaway views on the host page**: the "Test:" names in the top box are "kind of redundant ... I don't think I need that feature at all. I don't need to see any sort of just limited square of a player. All I really need to see of them is just what they're up to and what they're doing." The box is hidden; the Player side is only the host himself. (A castaway's game still runs out of sight, because the host's map is drawn from it; the tests can still sit in it.)
- 2026-12-03: **The BACKPACK button is a little backpack** (Tom: "the backpack button looks messed up. The text is spilling out off of the button. I want the button to actually look like kind of a little bit backpack shaped"). A pixel backpack drawn in code (charcoal, with the case's lime buckle), no words, standing in the middle under the screen. The engine console option gained `tall`, `cls`, `y` and `ly` for the main button (src/pad.js).
- 2026-12-03: **Tom, by voice, and built** (branch `tom/survivor-clean-host`): the faded "YOU (last seen)" / MAYA on the map was the old castaway seat: now **no castaway is "you"** unless a test sits there. **No Use button on the host's map** ("in the host get rid of the use ... because I would just go into the player view"). With the panel up, the Roam, Reframe and Out buttons go in a row so **the zoom's + and − never cover them** (they "come shooting up and blocking"). **Reset everything is a clean start**: it also clears the host's body, a castaway's game and where it last stood, and the page starts again ("hard reset to this brand new state ... clean and workable"). **The backpack button is brown and bigger** ("a little bigger and be brown ... make sure that it's not clashing with anything"), checked clear of the screen, the bottom and every other button.
- 2026-12-03: **Built:** Reset everything is greyed out ("Nothing to reset") when there is nothing to reset (Tom: "if the game is already reset, the reset everything button should just be grayed out"); the score and tree mail buttons on each tribe are bigger, and tree mail shows a palm beside the envelope (🌴✉) (Tom: "put a little palm tree next to the mail ... to make that a little easier to understand").
- 2026-12-03: **Built:** the Events list reads word first, its icon to the right (Tom: the trophy was "coming out of the top of the button"). **One icon a thing** (Tom: "use the icons that are the same whenever we can"): tree mail is 🌴✉ everywhere (tribe head, Events, Talk); a camp is 🏕️ everywhere (Own camp, send home, the camp places); Item on a player's card is 🛒 like the Items tool; Out is ✕ like every close. Two clashes Claude found and fixed: the marooning beach was ⛵ like Move (now 🏝️), the wild places were 🌴 like tree mail (now 🌿), and the crew's camp was 🎥 like Cinematic (now 📷). (Fire in the score and Tribal Council are both 🔥: left as they are, for Tom.) **The console:** A beside B and A2 beside B2, at the same height, where they were across ("vertically align the two B buttons and the two A buttons ... but leave them where they are horizontally"); the backpack sits lower, clear of the screen ("It's touching the bottom of the screen"); the D-pad a little lower to make room. Checked clear on four phone sizes (iPhone SE to Pro Max). A player who has arranged their own buttons keeps their own. Engine: the console option gained `place` (a story's own default spots).
- 2026-12-03: **THE HOST IS ZORRO** (Tom: "Can you update my host character to be Zorro? ... And a sword for me, of course, instead of a machete. It'll be an item in my backpack."). Drawn in code from the 1919 story's own description (Johnston McCulley, "The Curse of Capistrano"), nothing from a film: all in black, a flat wide black hat with a band, a black mask with the eyes showing, a black cape with a pale edge, a sword at his side. His body starts with a **sword** in its backpack; it cuts like the machete (palms, coconuts). The sword is also in Items, Gear, so it can be given. Everywhere the host shows (his body, the host's map, the players' screens) he is Zorro.
- 2026-12-03: **Tom, by voice, and built** (branch `tom/survivor-tribe-head`): the **score and tree mail buttons sit side by side** on each tribe's head, and the score is just the number ("get rid of the plus zero hour ... we don't need a rate there"). The **Events icons** really sit to the right of the word now (an older rule had them in a column; "They're supposed to be to the right"). **Remove a player** ("on leave but also a player who is disqualified and removed from the game ... take them out of the equation altogether"): Settings, Players, **Remove**, two taps; they leave the cast, every trip, gathering and list, and the season keeps a record of who was removed. Leave stays for a while away. What the host says at an event now shows in Talk under **Said** (it was always empty).
- 2026-12-03: **Tom, by voice:** on the map, **Bounds is a small word button** ("doesn't need to have a big red square ... just be a tiny little word button"); **+ and − are gone**, only **All** stays ("I never use those, but I do press the all button"); **All fits the islands**, not the sea round them ("a touch too zoomed out"). Built. **Talk (NOT built yet, Tom's direction):** Calls do not need keeping ("you wouldn't go back in your history of calls ... seems like too much"). What is worth keeping: confessionals (the avatar on a rock, a voice clip; or a typed one from the backpack) and **tree mail, by tribe**: "when you tap the tree mail i want to see maybe like the three columns for the three tribes and be able to click on whatever day the tree mail came day one, day two, day three ... and then read what the tree mail is because it's going to be tiny. So we're going to have to try to figure out a clever way to do the user interface."
- 2026-12-03: **Tom, by voice, and built** (branch `tom/survivor-zorro2`): **double-tap an island and it fills the map** ("if i double click on one of the islands then it goes and fills the screen with that island"); anywhere else a double tap zooms in as before. **Zorro all in black:** "Zorro's hat and his bandana need to be black" (hat and hair black, no band; the mask reads as black across the eyes), "his belt needs to be gray" (the palette's grey-blue), "the hilt of the sword needs to be silver". **A blade points the way he faces:** a sword or machete in the hands flips with him ("it needs to be pointing, so the sword actually needs to change its lean with whatever direction"). **A swings it:** "when you're holding a sword or a machete, pressing A needs to swing it"; the swing shows in front of him and acts on what he faces (a palm, a plant). Held in the hands, a blade also cuts like one (opening coconuts).
- 2026-12-03: **Tom, by voice, and built** (branch `tom/survivor-fit-mail`): **All fits every bit of land**, the smallest islet too ("a little tiny island ... has to stay in view"), **in the part of the map the panel leaves showing** (with the panel up "it barely just doesn't fit"). **Tree mail stays in Events, for everyone** ("a tree mail going to everybody would be like an event. But sometimes a tree mail only goes to one tribe. and their tree mails are slightly different"): Events, Tree mail is now a box that sends one letter to every tribe (before it only played a title); a letter for one tribe is on that tribe's head in Tribes. (Tom was unsure about renaming Reset everything to "Clear board": not changed.)
- 2026-12-03: **CLEAR BOARD, AND WHAT ENDING A SEASON MEANS (Tom, by voice, DECIDED).** "Eventually, this is going to be one server, like a Minecraft server ... you can end the season. And everything, once the season ends, would be basically locked in place ... even if you ended it early, you would just freeze it at where everything is." And "clearing a board would only make sense to me if ... something gets so messed up. You just need to reset the whole board back to zero, but you don't want to end the season or send everyone out ... you don't want to have to do it manually by tapping each item and pressing delete"; "I think it would just reset everything to 0." Also: "I don't think that the reset everything needs to delete ... a game." **Built:** Reset everything is now **Clear board**: every placed and hidden thing, fire, palm and rock, what lies about, every mat and backpack, and the scores go to zero; the season, cast, tribes and where everyone stands carry on; nothing is deleted from the device and the page does not restart. Greyed out ("Nothing to clear") when the board is already empty. **Not built yet:** an ended season frozen as its final state (today End the season goes back to setup).
- 2026-12-03: **Talk keeps what is worth keeping (Tom, by voice, built):** no history of calls ("you wouldn't go back in your history of calls ... seems like too much"); Call on a card shows "Calling..." and is not kept. Talk shows **Tree mail** and **Confessionals**. Tree mail: "the three columns for the three tribes and be able to click on whatever day the tree mail came day one, day two, day three ... and then read what the tree mail is because it's going to be tiny": a column a tribe with its days (a letter to everyone is in every column); tap a day and the letters open wide across the panel, in large type, ✕ to go back. Days are counted from when the season began. Confessionals: empty until players can make them from their backpack (typed, or the avatar on a rock).
- 2026-12-03: **Tom, by voice, and built** (branch `tom/survivor-queue`): **Clear board asks for the host's password** ("put a little password prompt, and the password is just H O S T ... the password will auto put it in capitals"): HOST, typed in capitals as it goes; a wrong one clears nothing. **All is up top**, a small word beside Bounds ("the all button is covering the the little tiny island ... putting that all button at the top ... using the top for little button controls for the map"). **Events, Challenge: pick the area** ("Aren't there multiple challenge areas? ... how do you change ... which one"): a list of every challenge area, the usual one first; picking one lights it on the map. **Score and tree mail buttons just fit what is on them.** **In Items, giving to a backpack is one thin line**: their name, what is in it, Cancel; no "tap any item" ("It doesn't even give you any space left to really scroll ... that's pretty obvious").
- 2026-12-03: **Where a season begins (Tom asked Claude to look it up).** On the show it is the **marooning**: the castaways arrive by boat (sometimes helicopter) and the host meets them on a beach, often with a scramble for supplies before they go to their camps. For the Mamanuca seasons (since season 33) the set already names two marooning beaches (set_zones.json): **Monuriki, East sand point** (season 33's marooning and its torch walk) and **Yadua, the sand triangle** (a location guide says Survivor 50's landing and several games were there). New: a press visit to Survivor 50's marooning (TV Week) says it was on "Castaway Island — where Cast Away with Tom Hanks was filmed". The film was shot on Monuriki, which points to Monuriki; but there is also a resort island called Castaway Island in the Mamanucas, so it is not fully settled. Today Begin puts everyone straight at their camps. (Decided later the same day: Begin plays the marooning there. See "Real boats and the opening".)
- 2026-12-03: **How Swap works now (Tom asked).** Everyone goes into a hat and is dealt out in turn, so the tribes stay the same size; it is fully random (it does not look at who was together before, so someone can stay on their tribe). Then each goes to their new tribe's camp with a new buff.
- 2026-12-03: **Talk: one layout (Tom, by voice, built).** "tree mail would be by tribe ... confessionals that would be by player ... And then there should also be messages by player too"; "what if the tribe columns were the same, where they were all there, but tapping that button for tree mail confessionals or messages just sorted it by tribe so that you can still see the players sorted in their tribe?" Talk has three buttons: **Tree mail**, **Confessionals**, **Messages**. The tribe columns always stay. Tree mail: each column lists the days that tribe got mail. Confessionals and Messages: each column lists that tribe's players, with a count beside those who have any. Tap a day or a player: it opens wide to read, grouped by day (in Messages, the host's own lines are set to the right, a thread). Messages from a player will join the thread once players can write from their backpack.
- 2026-12-03: **Real boats and the opening (Tom, by voice, built).** Boats: "there's an icon of a boat, but there's not actually a boat object that the actual players are getting into"; "real boats and i want the design of these boats to be very nice and the little people to look very good in them"; "if they have to be a little bigger than what is actually like proportionate then that's fine"; "they kind of look maybe a little bit islandy but they're still kind of normal little fishing speedboats"; "The boats might also just match the color of the tribe's color". Each tribe has **its own boat**: an open fibreglass boat with an outboard on the back, the hull in the tribe's colour, a cream rim, a stripe down the side (red on a light hull, cream on a dark one), the tribe sitting in a row inside (G.longboatPic, data.js: one picture for the host's map and the player's screen). On the map it is never smaller than a person. A trip on Cinematic: the tribe walks down to the water where the boat waits, they **step in one by one**, it crosses, pulls up at the landing, they **step out one by one**; going home they walk up to camp together and are let go there ("all the players will get off the boat ... walk into a little group and then they will be released"). A player's own screen shows the whole tribe in the boat from above ("zoomed out just far enough to where they can all still be visible"), then they step off at the water and walk up a few steps before the cut. **The opening:** "the players starting out in the boats and maybe there's three boats ... literally only a few seconds coming in on the boats and then they would be a little bit of walking as a group on the beach and then kind of lining up around a circle and then having the host come walking into frame"; "you wouldn't see them walking into the boat you would just see them starting in the boat". Begin now plays it on **Monuriki's east sand point** (the marooning beach, above): one boat a tribe races in, everyone steps out, walks up the sand into a ring with a gap on the land side, and the host walks in through the gap. A finger on the map skips it. Then they stand there as one group; the boats wait at the beach. The host sends them to camp with Move ("You would just pick all the tribes and move them to their camps"), and they get back into those same boats. Research: on the show the castaways arrive in three boats, one a tribe, racing in to a beach where the host is already waiting (seasons 41 to 47); Fiji's local boats are mostly fibreglass with outboards. Claude found no source on whether the show's boats are painted in the tribe colours, so that is our choice, as Tom suggested. (On the show the host waits on the beach; here he walks in, as Tom asked.)
- 2026-12-03: **The Start dot is gone (Tom, by voice, built).** "Yes, remove it. Not even, don't hide it, just completely purge it." The red Start dot on the host's map (where a new player used to begin, shown before a season) is taken out, with the call only it used (G.islandGate). Where the game itself starts a player before a season is unchanged.
- 2026-12-03: **Decided on a voice call (Tom; not built yet, in this order after the boats):**
  - **Journal replaces Messages.** "let's only use the term confessional for the little avatar sitting on rocks doing a confessional just like the show ... our journal is going to be the typing part, and we'll call it journal. And then the confessional will be the audio recording with the avatar"; "I want to streamline it all to just being the journal. So they can write something in their journal and then that would be where you and the player talk to each other with chats." Talk becomes **Tree mail, Confessionals, Journal**. One journal a player, in their backpack. A player who writes **@host** sends the host a notification on that player; the host's own lines in a journal show in **red**. The Message button on a player's card opens their journal. The look: "easy to read text that maybe is 8 bit, but it might look better if it wasn't 8 bit". Claude makes two samples to pick from (an 8-bit notebook with a clean font inside; plain app text on the host's page).
  - **The players' printed schedule** shows only the times of challenges and Tribal Councils, and a challenge always just says **Challenge** ("some challenges will be a challenge plus a reward, and that needs to be hidden. So it can never say that"). As the days go by, a past day fills in with what it really was ("so that they can see how what all happened"); no results on it.
  - **End the season** freezes everything as the final state, to look through (players, their journals, everything). Later, **Save state** keeps it in the database once there is one. Then **Start new season** begins the next; Clear board is still there.
  - **Packing.** "let's not put restrictions and let players just play" (packing a flint "and act like you stole it" is funny): a player may pack anything except a **shelter** or a **chair**. The host can put anything into any backpack, and take anything out ("It's like a one-way street").
  - **When a smart item goes home.** "if somebody's holding it, then they have it, or if it's in their backpack, then they have it", even a backpack set on the ground. Anything else is loose (on the ground, a rock, a bush, in the water) and goes home after **one minute**; "I don't think I want players to be able to hide anything in bushes". A holder who drops offline still sends it home after 30 seconds ("No, because that's more annoying").
  - **Hold styles:** Claude makes a short sample animation of each (Steady and Lego) for Tom to pick.
  - **Then the bots** (real rules).
- 2026-12-03: **Boats bow first, an arc, pieces on the board (Tom, by voice, built).** "the boat should be going ... the way the boat goes forward they looked like they were going sideways ... backward and sideways": a boat is now drawn the way it is going, four ways: from the side going across the screen, from behind going up it, bow first coming down it (G.longboatPic, data.js). The opening's ring is now "more of an arc ... and not so tight": the tribes stand along a wide curve on the sand, each tribe together with a step between tribes, facing up the beach, and the host walks down to face them. Trips on the host's map: "it's like the map is zoomed all the way out, but the boats are full size ... it would be better to just have it be like the board game risk movement. Because only the players need to be the ones who see their own boat": in the board view each group is a piece in its tribe's colour (a boat on it while at sea, a number while on foot), and the view frames the trips under way rather than the whole set. Close in (a finger on the map, or the opening), the real boats show.
- 2026-12-03: **A clean map, labels the Google Maps way (Tom, by voice and a screenshot of Google Maps, built).** "I don't really like the tags that label the tribe people. I think I want the map to be pretty clean. Except, um, maybe a very faint word over each map of what its island name is"; "use the labels like how Google Maps uses them ... certain towns and stuff drop off but then as you get closer, towns start appearing in. And it they do a good job at like not letting all the labels like clutter"; "a little button next to the bounds". The tribe badges are gone: far out, each player is a small dot in their tribe's colour (a split tribe shows as two clumps). Place names are written on the map itself, white with a dark edge, no boxes or lines: the island names first, faint, from far out; the big places (camps, Tribal, challenge places, the marooning, landings) fade in sooner as you come closer, the rest later; where two would overlap, the more important stays. A **Labels** button beside Bounds turns them on and off (remembered). (Players' own name tags, close in, are unchanged: not asked.)
- 2026-12-03: **The search line (Tom, built).** "Let's make a search button with a drop down that will give you sort of what our area tab used to be, but just kind of a way to kind of easily go sort filter from island to type of area and just kind of like narrowing on like a little search filter, but it would normally just be a little tiny search line collapsed at the top, very thin, very compressed." A thin line across the top of the map (All, Bounds and Labels sit under it, like the chips under Google Maps' search). Tapped: type a name, or pick an island, then a type of place; the map narrows in as you pick; tap a place to go there with its bounds showing. Closed, the line shows the place picked, with ✕ to clear it.
- 2026-12-03: **Dots that show on any ground (Tom, by voice, built).** "you turned all the players into little ... colored dots ... that was a good touch. But one critique: the yellow dots are the same as the yellow ground." Far out, each player's dot is their tribe's colour inside a dark ring and a thin white edge, so yellow shows on sand, green on grass, blue on sea.
- 2026-12-03: **Map pins in primary colours, black edges (Tom, by voice, built).** "make them a little more primary. Even though that's not the color palette of the game engine ... red can be primary too ... with black outlines instead of white"; "you can make them a tiny bit smaller"; "make sure that the name tag and the dot are not overlapping". Only the host's map markers (the far-out player dots, the pieces on the board, the dot on a player's name tag) use plain bright colours (red, blue, yellow, green, and so on for more tribes) with a black edge; the game's own pictures keep the palette. The tribe's dot now sits inside the name tag at its left end. When players bunch up, a name tag that would lie on another moves up one row; if there is still no room it waits until he zooms in, as Google Maps does.
- 2026-12-03: **Map polish (Tom, by voice, built).**
  - **No eye chip.** "I actually don't even want that to come up ... it's obvious that I'm locked on to somebody." Following someone no longer puts a 👁 button on the map (it also stayed after the card was closed).
  - **A fresh page opens on the map.** "every time that I refresh, it always takes me back with the events tab open ... Can it just be no tabs open? ... And all fully everything in view." On a phone the page opens with no tab open and every island in view, with a little sea all round.
  - **Name tags a touch smaller** ("Keep those, but you can make them a tiny bit smaller").
  - **A much smaller search card** ("that needs to be streamlined. to be a much smaller card").
  - **The Sandbank has its name** ("is there a label that goes to that tiny little island? ... can we force it"). Every island is named far out; an island that is only a speck on the screen gets its name beside it with a dot.
  - **The labels, done properly** ("double check your code for the map labels and make sure that it's done as cleanly and smoothly and industry standard as possible"). They now work the way map engines such as Mapbox place labels: ranked (islands, then the big places, then the rest), placed greedily with collision checks, a place's name tries four spots round its dot, names fade in and out instead of popping, a name already showing keeps its place first so nothing flickers while the map moves, and text widths and the buttons' places are measured once rather than every frame.
- 2026-12-03: **The journal's notification trail (Tom, by voice; to build with the Journal).** "It would be notification on the talk tab, and then when you press that, it would have the notification in ... the confessional tab and then or the message tab and then you would press it and then it would show where the notification is." A player's @host puts a badge on the Talk tool, then on Journal (or Confessionals) inside Talk, then on that player, so the host follows it straight to the note; opening it clears it. "these messages are going to be going to discord so the host is going to have the option to check these in discord anyway": Discord will ping the host too, so this trail is the in-game way.
- 2026-12-03: **Name tags and labels settle down; a clean player screen (Tom, by voice, built).**
  - **Name tags:** "I liked it better when the dots were outside the name ... I also liked it better when the name tags didn't raise up and down. It was fine when they ... overlapped each other ... What was bothering me was when the dot was overlapping the name tag next to it." Each tag sits right over its player, the tribe's dot just outside its left end; tags may overlap. All the dots are drawn first and the tags after, so a dot never lies on a tag.
  - **Labels keep their side:** "the labels are kind of like swinging back and forth ... left and right justified ... as I'm zooming ... a little more consistent". A name keeps the side of its dot it was given; if that side gets blocked while it shows, it fades out where it is, and only once gone may it come back on another side.
  - **Bounds** ("Are the bounds actually working?"): yes, the red lines of every area. With Labels on, the bounds no longer repeat the names in red boxes (the labels are the names); with Labels off, the red names come back.
  - **The player's screen as clear as possible** ("I'd like the screen to remain as clear as possible"): the belly bar has nothing behind it (a thin dark edge round each cell, the island showing through the empty ones); the backpack slot in the top right corner is gone (the console's backpack button says it), and what you hold still shows there.
  - **The prompt off the screen:** "I do like the little prompt though, like A2 to drop ... What if the prompt for what to do was above the screen in that blank space?" What each button does now is a small line on the console, off the game screen: above it where the phone leaves room, otherwise just under it.
  - **The backpack button lower** ("The backpack still is too high"): lower on tall phones; on the smallest (iPhone SE) only a little, as lower would touch B.
- 2026-12-03: **The sword in the right hand, and a Zelda swing (Tom, by voice, built).** "a sample of Zorro where the sword always stays in his right hand": a blade (his sword, a machete) is held in the right hand whichever way he faces: on our left when he faces us, on our right when he faces away, out in front facing right, and on his far side facing left, where his body hides part of it. Other things are held as before. (In the Zelda games the sword swaps hands when Link turns, since his left-facing pictures are mirrors of the right; this goes further.) "the sword swinging needs to be a little bit better ... look up how Link swings his sword": A now sweeps the blade in a quick arc in front of him with a white slash trailing it, as in the top-down Zelda games: facing right or left it starts raised and comes over and down in front; facing us it crosses from his right side to his left; facing away, from his right over to his left. The blade is drawn dot by dot (grey hilt, dark guard, bright steel with a dark edge) so it stays crisp and shows on sand. About a fifth of a second.
- 2026-12-03: **The backpack button clear of the screen; the belly bar alone in its corner (Tom, with screenshots from his iPhone, built).** On his phone the Player view sits under the host page's bar and the game leaves a gap above the screen, so the console is shorter than on a full page, and the backpack button ended up against the bottom of the screen. It now always keeps at least 22 dots below the screen (an engine option any game can ask for, GK_CONSOLE `start.clear`), and is checked at eight phone sizes, full page and Player view, as an iPhone. The belly bar is one wedge with a thin dark outline and the food inside, no lines between cells; the "something behind it" was the engine's corner icon for the backpack you wear, now off for SURVIVE (the console's backpack button says it, and it shows on your back).
- 2026-12-03: **The backpack button bigger and further from the screen, with two straps; the prompt bigger (Tom, with a mockup made by moving the button on his phone, built).** "I still want the backpack to be centered, but see how I have it Larger and off the bottom of the screen ... that's more like how I want it"; "The backpack has like one strap thing in the middle. It needs to have the two strap bumps"; the prompt "needs to be a little bit bigger and off the top of the screen it shouldn't be touching". The backpack is about a seventh bigger, always at least 24 dots below the screen, and its picture has two strap bumps on top (the two shoulder straps) instead of one handle; A, B, A2, B2 and the D-pad sit a little lower to make room, checked at eight phone sizes. The prompt is bigger and sits in the middle of the gap above the screen. A button layout Tom arranged by hand on his phone is kept over these defaults; RESET in ARRANGE BUTTONS brings the new defaults.
- 2026-12-03: **One host, never two (Tom, with a screenshot of two Zorros, built).** "when I start the season and the host comes walking out for the circle ... when I go to my player view on the console ... there's two Zorros. What the heck? How does that work on one game." The opening's walk-in (and the host's spot at a gathering) used a stand-in drawn on the host's map, and the host's own game showed it beside his real body. Now, when his own game is running, the walk-in moves his real body (set down up the beach, walking down into the arc) and no stand-in is made; his own game never shows a second host. Only while his game is not running does the map use a stand-in. He also stands a few steps in from the middle of the arc, so the nearest players are on his own screen.
- 2026-12-03: **Boats: snug, with a pilot; filmed trips (Tom, by voice, built).**
  - "when you zoom out when the boats are there ... they're so big. They should probably just not render": far out the boats are not drawn (a boat under way is its small piece); close in they are their true size beside the people, never blown up.
  - "they might be a little wide ... the bare minimum they need to be to fit all six tribe members plus a pilot"; "the pilot should be sitting in the boat waiting. just like in the show"; "a generic island worker. Maybe with their shirts off": each boat is only as long as its seats, a seat a person close together, and narrower seen from above; a shirtless island worker sits at the motor in every boat, waiting at the shore too.
  - "currently, you have them turning around right away. but maybe they should turn around once everyone gets back on them": a boat waits bow to the sand, as it came in, and turns round only as it sets off with everyone aboard.
  - "just try like a little more cinematic with the nice boat design ... Maybe that can be a setting ... when setting up the game": a trip is now filmed: the map follows the groups close enough to see the real boats, the tribe and the pilot (the first group's boat when they are too far apart to frame together); a finger on the map gives the map back. Settings, before Begin, **4. Trips on your map**: Filmed up close (the default) or Pieces on a board (the Risk view).
  - The opening can no longer be skipped by a tap ("If it's firing, it's firing").
- 2026-12-03: **The host's map shows trips as a board, always (Tom, by voice, built).** "If you're the host and everybody's moving in different directions, you just get the risk view. That's why it's the host view. Only the players have the view of whatever tribe they're from because they only need a view of one thing"; there should be no choosing whom a camera follows. The filmed camera and its setting are gone from the host's map: a trip there is always the board (each group a piece in its tribe's colour, the journey in view); the close view of one boat is each player's own screen. (This replaces "Filmed up close" from earlier today.)
- 2026-12-03: **Where the season begins is picked in Settings (Tom, by voice, built).** Settings, before Begin, **4. The marooning**: Monuriki sand point (the default: the better-supported beach, season 33 and reports on Survivor 50) or Yadua sand triangle. The opening plays on the beach picked.
- 2026-12-03: **Decided on a voice call (Tom; not built yet):**
  - **Merge: where everyone goes is in the Merge button's settings.** "That should be something that is decided in the merge button settings": when the host fires Merge, its settings ask where the merged tribe lives: one of the tribes' existing camps, or a fresh merge camp on its own beach.
  - **Swap: drawing wrapped buffs.** "There should be an option to do it by random" and "I want to do the wrap buff where they draw the wrapped up buff and then they unwrap it ... that could be fun for the players. In their view, they get to see their character unwrap ... a buff." The random swap becomes a little scene: everyone draws a wrapped buff, and on each player's own screen their character unwraps it to show their new tribe.
  - **Idols at Tribal: the player's own choice, on their screen.** "while the players are in the tribal council and they have an opportunity to play an idol, they should be prompted and then they should select whether to play it ... on their user interface on their screen." Asked whether the prompt lets them play it for someone else, as on the show: "Exactly." The prompt asks who it is for: themselves or another player.
- 2026-12-03: **Sample: the boats come in on a slant (Tom asked, built for him to judge).** The boats "coming in at a slight angle": in pixel art a boat has four views, so the slant is in the path, not the drawing: the three boats race in along the coast from one side, in a line, seen side-on, then swing round off the beach and run the last stretch straight in, bow first. Easy to take back if it does not look right on his phone.
- 2026-12-03: **Decided on a voice call (Tom; not built yet): after the vote.**
  - **Jurors stay in the game.** "If they're on the jury, then they are still allowed access to the game. and they go to the jury area where ... they can have the resort where they'll be allowed to roam."
  - **Before the jury, out of the game.** "if somebody gets eliminated the host will give them one last confessional and then they'll be removed from the game"; "that setting will be the confessional at the tribal in the dark." Their last confessional (the avatar's audio recording) is set at Tribal Council in the dark; then they are removed.
  - **Proximity chat: not for everyday camp life.** "proximity chat ... actually wouldn't be a good idea because sometimes you just want to be secretive." Then: "Let's just keep it where if you want to join a one on one, you have to call that person directly, even if you guys are logged on together." No proximity chat: a one-on-one is always a call to that person.
- 2026-12-03: **The opening in three shots (Tom, by voice, built).** "I liked it better when they just came straight forward" (the slant is taken back). "What if you showed the boats from the side, from the side view with the horizon to start, like they're on the water and there's three of them, and then you showed them on the water from above, and then you showed them reach the shore." Begin now plays: (1) the side view, letterboxed over the map: sky, clouds, a far line of islands with a palm, and the tribes' boats racing across the sea one behind another with spray; (2) from above: the boats side by side, a V of wake behind each, the sea rushing past, the shallows and sand coming into view; (3) the map: the boats run straight in to the beach, bow first, and the rest is as before. The two shots are drawn like the game, 160 by 144 (G.arrivalShot, data.js), so a player's screen can show them too.
- 2026-12-03: **The immunity necklace, and two new smart-item settings (Tom, by voice; not built yet).** "the immunity necklace will be a smart item" and "should be even more special because that one really can't be stolen ... Not even from a backpack." "But that would just be a smart item setting that any smart item could have": **Can't be stolen** (nobody can take it from its holder, not from their hands and not out of their backpack). "It can be given away, of course, just like in the show"; "Maybe that can be a setting for smart items too. Can't be given away": **Can't be given away** is a second setting (the necklace does not have it). Its home is the host's backpack ("we'll just have it go back into the host backpack"): if it is ever loose, it goes there like any smart item goes home. Taking it back from the winner is a show moment, so it is a step in the Challenge event: the host presses "take back immunity" and it moves from their neck to his backpack (Tom: "Probably").
- 2026-12-03: **Where the jury stays (Tom: "It should go on wherever we find out that they go in the actual show"; Claude looked it up).** On the show it is **Ponderosa**, a villa or resort where the jurors live until the final Tribal. Since the show settled in the Mamanucas it has been at resorts on islands near the filming; one fan report says it was on Bekana Island for a while and, for the New Era, reportedly at the Malolo Island Resort; production keeps it secret, and the sources are thin. Neither island is on our set. (Not decided: where on our map it goes.)
- 2026-12-03: **Fire-making is its own event (Tom, by voice: "There should be fire making for sure").** A button in the host's Events list beside Challenge, Tribal Council, Swap and Merge. At the final four it runs its steps: the immunity winner picks who they take, the other two make fire, the loser is out. How players actually make the fire is not decided ("I'll need to think on it"); "for now, it could just be a stand-in", something as simple as sparking. (The season rule "Fire-making at the final four" already exists and is on by default; this is the event that plays it.)
- 2026-12-03: **The jury's votes are read on the spot (Tom, by voice: "They read them on the spot").** At the final Tribal the host reads the jury's votes right there, as the show has since the New Era, not saved for a reunion. (Claude asked: read them on the spot, or save them for a live finale? Tom chose on the spot.)
- 2026-12-03: **Ponderosa, dug deeper (Tom: "dig deep to figure out how we can do this").** It moves. Reported by Reality Blurred (a journalist who covers the show): seasons 41 and 42 used the **Malolo Island Resort**; seasons 43 to 46 used the **Anchorage Beach Resort** on the west coast of Viti Levu (the big island), confirmed by three former players, later the Love Island villa; 47 and 48 used somewhere else; a January 2026 piece says it is the Malolo Island Resort again. Malolo is the largest of the Mamanuca Islands, about 10 km south-east of Mana. At our map's spacing (islands 0.45 of their real distance apart) it would sit about 5 km south-east of Mana, just past the map's south-east corner. Not decided: whether to add it and how much of it.
- 2026-12-03: **The jury vote works like a regular Tribal vote (Tom, by voice: "Yes").** Same parchment and voting booth; the host reads the votes in suspense order and stops once someone has clinched a majority, as the show does.
- 2026-12-03: **Malolo is on the set, with Ponderosa (Tom, by voice: "do the whole island"; "run every single bit of processing that we did ... the landscaping ... the topography"; "as well as the scaling treatment ... it sounds like it's also going to need to be slightly repositioned to fit within our cluster").** The whole island, through every step the first six went through: its real shore, reef and 59 trails from OpenStreetMap; its heights from the same elevation tiles (peak 199 m); what grows where, read off a satellite picture the same way (today's picture has cloud, so Esri's of 26 February 2026); then the game scale. **Ponderosa** is the Malolo Island Resort on its west tip (a new kind of place, "jury"), with its jetty as the landing (the host's boats can go there: "Ponderosa jetty"); **the rest of Malolo is closed**. Claude's calls, for Tom to change in `set_scale.json`: **size 0.4** (like Yanuya: big, but only the resort is in play) and hills 0.7; **pulled in to 0.85** of its spaced-out distance, so about 2,000 tiles of sea lie between it and Mana, like Tavua and Yadua (a new setting, `sea`, `pull`). The six islands did not move. Research and sources: SET_RESEARCH.md section 18. **Not done (Tom's floated idea, "if we brought our cluster in just a tiny bit"):** squeezing the whole cluster moves every island, so anything already placed on the map would land in the wrong spot; it waits for Tom's go.
- 2026-12-03: **The host's map opens on the filming islands (Tom, by voice: "default make the map stay zoomed in on only the cluster that's relevant for filming").** A fresh page and the All button fit Mana, Tavua, Monuriki, Monu, Yanuya, Yadua and the Sandbank; Malolo is left out of the fit (search "Ponderosa", or pan, to see it). Also decided: **the cluster is not squeezed** ("No, no, no, we're not gonna do that"), and **Malolo is not hidden from players** until the jury (Tom floated it, then: "Drop it ... the players aren't even going to see it").
- 2026-12-03: **Jurors talk only to each other and the host (Tom, by voice: "Yes", to: should jurors at Ponderosa be blocked from calling or writing to players still in the game?).** As on the show. Not built yet (the jury is not built).
- 2026-12-03: **The opening is an event the host fires whenever he likes (Tom, by voice: "make the game intro an event that you can fire whenever ... you press the start button and it begins ... but the intro doesn't actually fire until you press the event"; "imagine just firing it off randomly just for fun to mess with the players ... it's just flavor").** Replaces "Begin plays it": Begin starts the season with everyone at camp; **Events, The opening, Play the opening** boats everyone to the marooning beach (Settings, 4), they line up in the arc and the host walks in, then he sends them on from Tribes. Firing it stops any boat trips under way. It still cannot be skipped once it is playing.
- 2026-12-03: **The boat ride is a little longer, and the islands on the horizon are drawn better (Tom, by voice: "the cinematic boat ride was really good. Can it last a tiny bit longer? ... the islands on the side view ... more well drawn based on more references of realistic little islands ... and the little palm trees look more like little palm trees").** The two shots and the run in are each about a quarter longer (about 9 seconds in all). The islands are drawn as the Mamanuca islands look from a boat: ragged green volcanic hills, darker gullies, patches of pale burnt grass, a rock face, a thin white beach, and coconut palms with curved trunks and drooping fronds along it; the far islands are pale in the haze, and the near one slides a little as the boats come in.
- 2026-12-03: **The opening event stays simple (Tom, by voice: "Just make it so that it's an event, and then let's not worry about adding a bunch of extra stuff. We'll just start there and go from there").** No walking to the boats first, no cutscene-only version: pressing it plays it.
- 2026-12-03: **The Challenge event is slimmed down (Tom, by voice: the Play buttons "don't mean anything"; "the move system already has going to challenges"; "let's slim it down and we can add functionality as we need").** Only the outcome is left: Who won (a tribe; its title plays for everyone). Getting them there and home is Move. Taking back the necklace and the individual winner come with the necklace. Floated, not decided: Claude suggested a rule that Events are the show moments that change the game, and moving people is Move's job.
- 2026-12-03: *(PARTLY REPLACED 2026-12-03/04: torches are items and go in backpacks, as here; but players seat themselves (no auto-walk), the torch goes in the holder by hand, there is no wave, and the snuff is three host steps. See the later Tribal entries and STATUS.md)* **Torches and Tribal (Tom, by voice; not built yet).** Torches are **items** the host can move; the rest of a set is **fixed furniture** ("the torches are, but set pieces, no, that'll just be furniture"). Each player **keeps their torch at camp** ("they keep their own torches at camp"); **a torch can go in a backpack** (Tom first said no, then "Actually, torches do go in backpacks"). At Tribal: **press A at the fire to dip and light it**; **A again waves it, and the flame does a little whoosh**, like the sword. **Past a line at the entrance they are walked to their stools and lose control**, and the torch goes **in a holder behind their seat**, a row of flames behind them. **The host triggers the snuffing**: the voted-out player gets up, brings their torch over and it is snuffed, with no control of their own.
- 2026-12-03: **The sets get their set pieces (Tom, by voice: "start thinking about populating all of our key areas with the proper set pieces, based on a very deep research of imagery, social media posts, satellite imagery, and any sort of reference that you can dredge up ... put buildings and everything that we need ... Obviously, specific types of challenge courses we would leave out").** Next big job.
- 2026-12-03: **Is the Ponderosa line right? (Tom asked.)** Claude's check: it holds the resort's mapped hotel, both pools, the row of beach bures and the jetty (57 mapped buildings) on the west tip. Not sure: a cluster of about 40 buildings 250 m inland, between it and the Likuliku resort next door, may be either resort's staff housing; it is left out. The real fence line is not published.
- 2026-12-03: **Events are triggers; moving is Move (Tom, by voice: "Moving should be moving and the events should just be specific triggers that need to take place").** Tribal Council loses Bring them in: Move a tribe to Tribal Council (Tribes, Move) and they line up on their marks there by themselves. Tribal's steps are Talk, Vote, Read the votes, Send home; Talk keeps only the group call and the say line ("I don't think that there needs to be that text there"). Vote is the list of everyone there: press each one to send them to the booth (as built).
- 2026-12-03: **The step trail (Tom, by voice).** Each step opens only when it makes sense, so nobody is pulled into a booth from camp: Tribal's steps open once a tribe sits there on its marks, a challenge's Who won once someone is at a challenge place. Every step has a dot that turns green when it is done, and the next one opens ("all the buttons have dots ... once they're done, the dot is green, and then it goes to the next button"). **Back a step** undoes the last one ("you would be able to go back"). **Locked steps stay locked**: no forcing ("breaking the order is more annoying than anything else ... you don't want to just accidentally press vote"). A double Tribal is one tribe, then the next. **The trail resets once it is done** and they have gone ("The green is just for you to know what you pressed and what you got to press next").
- 2026-12-03: **A rule: the host's tools are always versatile (Tom, by voice: "the dungeon master's tools should always be very versatile").** Never locked into one path; going back is always possible. **Settings should be changeable mid-season** wherever possible ("many settings should be changeable mid-season"): to check and open up.
- 2026-12-03: **Begin leaves the map empty (Tom, by voice: "when you begin, don't drop the players into their tribe yet ... the whole map would be blank ... fire off the animation and then everybody gets gathered at Monuriki and then from there you send everyone to their camps").** After Begin nobody is on the set; The opening (Events) brings them in by boat. Anyone sent anywhere with Move before that turns up by boat too.
- 2026-12-03: **Note, not done yet (Tom: "make a note though, don't do it yet").** The opening's run in to the beach should be zoomed in closer, at the scale where the plants and the people show: now the boats reach the island while the view is still a little far out.
- 2026-12-03: **Scores and the reveal (Tom, by voice; not built yet).** How long a score builds before it is revealed is **a season setting** ("Can we make score duration be a setting?"), **changeable mid-season**, quietly: players are not told unless the host tells them ("it's just a rebalance of the game"); they find out at the next reveal, or the host announces it like a twist ("this week, only three days count"). **Players see no numbers** between reveals, only a feel for it from the belly bar and the camp ("it would be fun if you didn't really know your exact score"). At the reveal **every player's own contribution is broken down by name** ("no hiding"). **The reveal is an event**, and it lands as **a full page in each player's journal** before the challenge, so the journal keeps a record of each week ("maybe it would be better off as a journal entry"); the page must be easy to read on the small screen (scroll or tap). **You see only your own tribe** until the merge ("a little secrecy"); after the merge, everybody. **After a swap, only the weeks from the swap on.** Tom on the reveal and the merge: "sharing becomes even more interesting".
- 2026-12-03: **Begin and The opening stay two presses (Tom, by voice: "I like it how it is. I want pressing begin to basically start the game, and all the players will just be waiting in the queue effectively, to be released into the island").** Begin starts the season with nobody on the set; The opening (Events) releases them onto the island.
- 2026-12-03: **The queue is just the logo (Tom, by voice: "the queue, as far as the players concerned, will be just the logo").** BUILT. From Begin until The opening brings them in, a player's screen shows only the SURVIVE logo: no PRESS A, no walking, no menu. If they were already playing, the logo covers the game and holds it still. They ride in on the boats like everyone else, and when The opening ends they are let in, standing on their spot on the beach (on the title screen, PRESS A comes back first). Game side: `G.inQueue()` and the logo in `data.js`, `S.titleHold` in `story_screens.js`; one opt-in hook in `src/engine_flow.js` (the title waits while a story's `titleHold()` says so; other games are unchanged). Host side: `crew.js` tells the game `waiting` and `here` in its join message.
- 2026-12-03: **Logging in, and the true state of the game (Tom, by voice: "a system for players to create their little avatar account and log in ... 100% guaranteed to stay connected online and maintain the true state of the game for everybody at all times").** Players **sign in with Discord** ("if we can just have discord accounts then people would be able to just plug their discord right in and the game wouldn't have to be responsible for their account"). Claude's note: no online system can promise 100%; the usual way is **one server that holds the true state**, and a player who drops out reconnects and picks up exactly where everyone is. Not built yet: a plan comes first.
- 2026-12-03: *(SETTLED the same day: torches go home and are carried in. See "Torches go home")* **Torches: research first (Tom, by voice: "I would like for you to do deeper research into that").** Tom thought tribes carry torches back to camp and hike with them; now **leaning toward torches left at Tribal, behind the players' seats**, and maybe the dip as **an animation for flavor** rather than done by hand. To decide after a deep look at what the show really does and what fans like best ("the true location or the best, most average, and fan adoring way of doing it"). This reopens the earlier torch entry (kept at camp, press A to dip).
- 2026-12-03: **Set pieces: in this order (Tom, by voice: "Yes. Let's start with them in that order").** Tribal Council first, then the camps, then the challenge areas.
- 2026-12-03: **Tribal's look: an average modern layout (Tom, by voice: "rather than copying like a theme more like copy the formatting and the structure of where they put things ... take the average layout and go with that").** Research which Tribal sets fans love most, then copy the **structure** (where the seats, fire, torches, host's stand and voting booth go) as an average of the modern era, not one season's theme. Discuss the findings with Tom before building.
- 2026-12-03: **Drawings from Tom are inspiration only (Tom, by voice: "just basic drawings of some shapes to get your structural juices flowing on art and structure and nothing more").** Not plans to build from.
- 2026-12-03: *(SETTLED the same day: torches go home and are carried in)* **Torch research done (see `SET_RESEARCH.md`, section 20); Tom to decide.** The show hands out torches waiting behind the seats at a tribe's first Tribal, dipped once; after that players classically take them home (unlit at camp) and carry them in to every Tribal; snuffed torches stay on the set. Open question: torches go home in the backpack and are carried in (the show's way), or stay behind the seats (Tom's lean). The first dip as an animation either way.
- 2026-12-03: *(BUILT the same day: see "The Tribal Council set: BUILT")* **Tribal layout research done (see `SET_RESEARCH.md`, section 21); to discuss with Tom before building.** Average modern structure: way in, curved rows of seats with a torch holder behind each, a big fire in the middle, the host across the fire with the urn, the jury bench to one side, a raised voting booth out of sight about 20 yards off, a snuff spot by the host and a way out at the back.
- 2026-12-03: **The opening, polished (Tom, typed).** BUILT. (1) **The host walks in from the side**, along the beach ("The host needs to come from the side, not the top"). (2) **Closer when the boats arrive** ("The landscape is too zoomed out when the boats arrive ... You would be much closer"): the map rides along with the boats at about 16 tiles across, then frames the beach as they step out, then the whole arc. This also does the earlier note about zooming in on the run to the beach. (3) **More air and more parallax between the islands** in the side shot. (4) **The host stands at the mouth of the arc**, level with its two ends, not in among the players ("he should be a little bit further out more at the halfway point of the circle"; Claude's reading: the open side of the half circle). (5) **Boat drivers wear island shorts**: teal with a pink and a yellow flower; the top shows over the side of the boat. (6) **No card for tapping a bare spot on the map** ("an old card left over from an old idea that should just go away"): the Move the player here / Send a boat here card is gone. Also: a player waiting in the queue rides in with everyone, and once let in stands still with the group until the host sends it on; a Move before The opening lets them in too.
- 2026-12-03: **One host, always (Tom, by voice: "There's two of me still").** FIXED. When The opening ran while Tom was on the Host side, a stand-in host stood at the mouth of the arc; going to the Player side then dropped his own body somewhere else, so there were two. Now his body steps in on the stand-in's spot and the stand-in goes; any time his body is placed, a stand-in is removed. Tom also confirmed the host's spot at the mouth of the arc ("He's in the right spot. I like the spot he's standing in").
- 2026-12-03: **The server: Survivor's own section of tat-staging (Tom, by voice: "Perfect. Let's do it").** Supabase's free plan allows two projects and both are Tick Attack Toe's, so SURVIVE lives in its own schema, `survive`, inside tat-staging, separate from TAT's data. Made so far: the `survive.players` table (Discord id and name, play name, avatar look), each player edits only their own row. The SQL is in `stories/survivor/server/schema.sql` (run by hand, not as a Supabase migration, so TAT's own migration history is untouched). Still to do: expose the schema to the game, Discord sign-in (Tom's Discord app), and what to do about TAT's sign-up trigger, which would give Survivor players TAT profiles and sign-up requests.
- 2026-12-03: **Survivor players are not Tick Attack Toe sign-ups (Tom: "go ahead and make the change").** DONE. TAT's sign-up step now skips anyone who signs in with Discord (TAT never uses Discord), so Survivor players get no TAT profile, ratings or sign-up request. Written the TAT way as its migration 0094 in the TAT V3 project (staging only; noted in TAT's CLAUDE.md, not committed there) and tested inside a rolled-back transaction.
- 2026-12-03: **The opening's cuts made clean (Tom, by voice: "it starts smooth but there's a bit of a jump and the boat's kind of jitter, and then it's like it shows the shore, but then goes back to the water ... a frame jumps. So I think we just need the sequences to be cleaner").** FIXED, measured frame by frame (tools/opening_frames.py): (1) the map was showing for two frames between the two shots: now a straight cut; (2) the shots now go through black at the start and the end, never one picture over another; (3) the map is close in on the boats from the very first frame, so when the shots end the same boats are there; the camera is locked to them during the run in (they hold still on screen, 0 pixels of drift; before: a 118 pixel jump and a snap); (4) the overhead shot is open water only, so the shore first appears on the map.
- 2026-12-03: **Tribal Council is a place you walk around, and you sit yourself down (Tom, typed: "I want the tribal council area next. I want it to be bound but open for the players. And they choose to sit. Immersive. Cooperative"; then: "I want the tribal council area to be a cooperative little area where everyone has to sit down on their own, just like real life. I want the players to play").** Once everyone is in the area they can run around, look at things, find the fire pit and dip their torch, then take a seat; once in their seat they are **locked in place** while the host runs Tribal; the host releases each one by hand to go vote, and they use the voting screen. The area is **bound**: held inside until the host sends them home ("Yes, held until sent"). **This replaces** the earlier plans that walked players past a line and onto their stools automatically, and that lined everyone up on marks by themselves at Tribal (Move to Tribal now brings them to the set; they seat themselves).
- 2026-12-03: **Torches go home (Tom: "Go home, carried in, and also able to go in the backpack if you put a lit torch in the backpack, it just goes out").** Settles the torch question (and the research): each player keeps their torch, carries it in, dips it at the fire; a lit torch put in the backpack goes out. On a seat, the torch stands in the holder behind it.
- 2026-12-03: **The torch goes in first, then you sit (Tom: "I'd rather you place the torch behind the stump you're gonna sit on and then sit on it. That's a better pattern").** Two presses at a stump: {A} with your lit torch puts it in that stump's holder (the seat is yours); {A} again sits you down. Only with your own lit torch in the holder can you sit, which is simply how it works, not an extra rule (Tom: "I'm just pointing out that that's how it would work"); a forgotten torch is the host's to fetch from camp into your backpack ("You can forget your torch").
- 2026-12-03: **The Tribal Council set: BUILT (first round).** `stories/survivor/tribal_set.js` lays it out at Mana's real Tribal site from the set's own outline and landing (nothing stored); the pieces are drawn in code in `story_art.js` (the Q tiles: plain shapes, ink outlines, line texture, after Tom's sketches); `world.js` lays them over the ground. The average modern layout: a ring of woven screens 21 tiles across with torches on it; a boardwalk from the beach to the gate in, and a way out at the back; the fire pit in the middle; 20 stumps in two curved rows facing the fire, a torch holder behind each; across the fire, the host's mat, his stand, the urn's table, and a ring of pebbles where the voted-out player stands; two jury benches on one side; the voting booth up a step on the other. **Players** (data.js, cast.js): a torch of their own in the backpack each season; {A} at the fire with the torch in hand lights it; {A} at a free stump puts it in the holder, {A} again sits; seated, they are held until the host sends them to vote (they walk from their stump into the booth and back) or lets them go (the lit torch comes back to their hands); a lit torch put in the backpack goes out. **Host** (crew.js): Move a tribe to Tribal Council and they walk up the boardwalk to the gate; the players this page plays walk in, stop at the fire, and take a free stump; the gates shut once everyone is inside, and open at Send home; Talk opens once everyone is seated; Vote walks each from their stump to the booth. **Not yet:** the snuff (walking out with the torch put out), the jury walking in, torches handed out at the first Tribal, the Oval's set.
- 2026-12-04: **The Vote list reads on a phone (Tom saw MAYA shown as "M").** FIXED: in Tribal's Vote list each player's name has its own line with the Send button under it, and the face is smaller; the whole row also taps to send.
- 2026-12-04: **The snuff: BUILT.** As decided ("The host triggers the snuffing: the voted-out player gets up, brings their torch over and it is snuffed, with no control of their own"): at the set, **The tribe has spoken** (after the votes are read) walks the voted-out player up from their stump with their torch lit in hand, round to the ring of pebbles in front of the host; the torch is snuffed (a puff of smoke on everyone's screen; THE TRIBE HAS SPOKEN on the players' screens) and stays at Tribal; then they walk out of the gate at the back to the end of the way out, still held. The rest stay seated. OUR CALL: where they go after that (the Ponderosa, the jury) is still to come.
- 2026-12-04: **"The tribe has spoken" pops up by itself (Tom, by voice: "Let's have it pop up and then change it later if we want").** BUILT: when the torch is snuffed, the host's line ("Maya, the tribe has spoken.") pops up on every player's screen, then the THE TRIBE HAS SPOKEN card. Easy to change later (one line in crew.js snuffWalk).
- 2026-12-04: **The jury walks in after the tribe sits (Tom, by voice: "Yes"; asked to look up the order).** Today's show (season 47 on): the players come in and take their seats, then the host calls the jurors in one by one (seasons 41 to 46 had them seated already; before that the host called them in). So Tribal's trail gets a step **Bring in the jury**, after everyone is seated; **with no jury yet (before the merge) the step is skipped** ("If there is no jury to bring in, then nothing would happen"). Not built yet.
- 2026-12-04: **Idols: the host fires the prompt (Tom, by voice: "I think the host should have manual control").** The idol prompt is its own step the host fires after the votes are in and before they are read; nothing pops up by itself. Not built yet.
- 2026-12-04: **Confessionals from anywhere, with a background (Tom, by voice: "a confessional can happen ... no matter where they are, they'll just be able to pick a background").** No confessional spot on the map for now; the player picks the background. Not built yet.
- 2026-12-04: **The swap, the show's way, as steps in the event (Tom, by voice: "Look up how the show does it", then "Yep, that can be part of the event order").** Everyone is brought to one beach; the host says "Drop your buffs"; each picks a wrapped buff from a basket; they all unwrap together. Not built yet.
- 2026-12-04: **The snuff, in the show's order, three steps (Tom, by voice: "you might need to rethink how you do the message about the tribe [has spoken] and the snuff. I don't know if that's in the right order"; then "Yes").** BUILT. After the last vote is read the host presses, one at a time: **Bring your torch** (the voted-out player gets up with their torch and walks to the pebbles in front of the host), **Snuff the torch** (the host's line "Maya, the tribe has spoken." and the smoke together), **It's time for you to go** (they walk out the back gate; Send home opens). This replaces the single "The tribe has spoken" button at the set.
- 2026-12-04: **The merge is a setting (Tom, by voice: "It should be a setting to pick").** The host picks **classic** (drop your buffs, new buff, feast, the players name the tribe and paint the flag) or **earn the merge** (two teams play for it; the winners get their buffs, immunity and the feast; the rest get buffs after the vote). Not built yet.
- 2026-12-04: **The host runs everything, like a dungeon master (Tom, by voice: "I think everything should just be controlled by the host in like a dungeon master").** Said about the final four pick (the immunity winner tells the host who they take; the host sets it), and it is the rule for choices like it: players say it, the host sets it, nothing asks players on its own.
- 2026-12-04: **The necklace, the show's way (Tom, by voice: "yes but it needs to be accurate to how the show does it").** Looked up: the winner **wears the necklace at Tribal**; nobody can vote for them; they may **give it to someone else, but only before the votes are cast** (the host used to ask, and in recent seasons no longer does). The host **takes it back at the start of the next immunity challenge**, not at Tribal. So: no hand-back step at Tribal; the take-back stays a step in the Challenge event (as already decided), and giving it away is a host action open until Vote starts. Not built yet.
- 2026-12-04: **Final Tribal: one voice at a time, through Discord (Tom, by voice: "Everyone would have to take their turn, and the host would open up the mic for everyone to talk who gets to talk. It wouldn't just be open mic pandemonium"; "But that's Discord functionality"; "The only thing that you would have to maybe build is a user interface to make sure that that functionality is accessible"; "Just put it in the notes").** The jury questions the finalists in turn; the host decides who has the mic. Discord already does this (a Stage channel: the moderator picks who speaks), so the game builds no mic system. Maybe later: a panel on the host page to hand the mic to a name (would need a Discord bot in the server). Note only, not built.
- 2026-12-04: **The necklace goes back at the start of the next challenge (Tom, by voice: "I believe that it needs to be given back at the start of the next challenge. But we need to make sure that it's in the right order for the events").** Confirms the entry above. Order: Challenge: (1) take back the necklace, (2) the challenge, (3) Who won: it goes on the winner. Tribal: worn; the host may move it to another player until Vote starts. Not built yet.
- 2026-12-04: **A full sweep (Tom, by voice: "do a sweep check through the entire game just to make sure that everything is making sense").** Read the notes, the code and ran all 72 test scripts. **Fixed:** (1) a new season gave no torch and kept an old seat (Clear board now wipes the torch, its holder and the seat); (2) a player who reloaded their phone while seated at Tribal could get up and walk out (still seated now means still held, gates shut). **Written:** `STATUS.md`, one page of what is built, what is decided but not built, and what is open; the replaced torch and Tribal log entries are marked. **Found, not fixed:** about 20 older test scripts no longer match the game; old branches on GitHub; the biggest gap is that the game is not online yet.
- 2026-12-04: **Torches, by hand: BUILT (Tom, by voice).** "we can do it the show's way ... he just puts the torches where they go. And then the players grab them there"; no button for it ("Let's just keep everything manual"); "do the torches even need a base? Don't they just stick into the ground? ... the host can just stick their torches in the ground"; "why can't you just tap the ground and have it go into whatever that square is that you tapped?"; "I want players to be able to take their torch". So: **nobody starts with a torch.** Torch is in the host's Items (Gear). Any item now has **On the ground**: tap a square and it is there (it stays armed, so a row is tap, tap, tap); a torch stands upright in the ground. Players pick one up, light it at the fire, put it in the socket behind a stump, sit; let go, it is back in their hands and they carry it home (backpack; it goes out there). The post behind each stump is gone: only a small dark socket ("can the torch stands be clearly marked and not be ugly and too big"). Things can now be set down and picked up on the Tribal set's floor. Also fixed on the way: a torch in the backpack was not showing in the backpack, so it could not be taken out. **This replaces** "everyone gets a torch in the backpack each season". Parked (Tom: "Yep"): snap spots on the corners between squares, until a set piece needs one. OUR CALL, to revisit: the pretend players still sit with a flame behind them without carrying a real torch.
- 2026-12-04: **Events stand alone (Tom, by voice).** Events are the weakest tab and to be rethought; "changes the game" is too vague a test. For now: an event is a ritual's own steps (Vote, Snuff, Drop your buffs); **moving stays Move**, with no travel shortcuts squeezed into events ("maybe the events could just stand more alone").
- 2026-12-04: **The map does not twitch (Tom, by voice: starting a season, or pressing All "when it's already in full view ... does just like the tiniest little motion. So I wish that it didn't move at all").** FIXED: the map glided to the spot asked for, then jumped to the spot its edges allow; now it works out the resting spot first, and does not move if it is already there.
- 2026-12-04: **The journal (Tom, by voice; not built).** Players can write **private notes** ("Yes"); later, a quick entry by tapping another player and writing thoughts about them. **Private from other players "unless they steal your backpack. And the host can read everything", and so can the crew.**
- 2026-12-04: **Crew (Tom, by voice; not built).** Other people helping run a season, with their own login. "for now ... have the crew have full functionality, same as the host, and then as we need, we'll start dialing it back."
- 2026-12-04: **Avatars (Tom, by voice; not built).** Players **build their own character**. "we'll probably have to build our own avatar system that is survivor themed", leaning on what the engine already has (Tyler's character tools; borrow, do not change his).
- 2026-12-04: **Buffs are real items (Tom, by voice; not built).** Worn on the **head, neck or arm, "or if you're a female character, you can wear it as a tube top"**. At a swap or merge the colour does not change by itself: "they get a whole new buff. It's a whole new item. And they have to actually drop their buffs. And then the host will pick up all the buffs and delete them", and he can look through backpacks to check. A buff is a **smart item: no giving away, no stealing**; it can still be dropped.
- 2026-12-04: **Clues are just notes (Tom, by voice: "A clue could come from anything").** No clue system: a note the host writes and puts anywhere (tree mail, a basket at a feast, a bush, a backpack). The show does the same (clues at camp, with rewards, on advantages); no more research needed ("let's not worry about it").
- 2026-12-04: **Rewards researched (Tom, by voice: "do a deep dive ... the categories of rewards ... and a average list of the items").** See `SET_RESEARCH.md`, section 22: starting supplies, fire, fishing gear, shelter, comfort, camp food, a choice, feasts and trips, the auction, letters and loved ones, advantages; and what our catalogue lacks.
- 2026-12-04: **Bots (Tom, by voice; not built).** A bot can **fill an empty seat** in a real season ("That could be funny"). Each kind of bot has a **hidden value system**; if your way of playing fits it (you make a lot of food and it loves eating), it puts you lower on its list to vote for. Not spelled out, readable if you watch, **fair and not abusable**. Bots are **obvious for now**; hiding them may become a game rule.
- 2026-12-04: **Tie votes, the show's way (Tom, by voice: "Yes"; not built).** A revote where the tied players do not vote; if still tied, the others must agree or draw rocks. The host runs each step.
- 2026-12-04: **The voting booth, first person (Tom, by voice; not built).** "when they walk in, it's like a normal view. But then it shows from a first person perspective, looking at a little table with a parchment on it and a pen and then it kind of like zooms in onto the parchment ... you select a name and then it will put that name on the parchment in sort of a 8-bit handwriting style."
- 2026-12-04: **Reading the votes (Tom, by voice; not built).** Each parchment pops up on everyone's screen as it is read ("yes"), and while reading "it can be ... like a close-up side view of the host at the podium, just like the host in the show. with the little jar sitting on the podium".
- 2026-12-04: **Day and night follow the real clock (Tom, by voice; not built).** "I think day and night can be set to the real clock." One clock for everyone, in a time zone the host picks; it starts on the host's own ("it'll just go on the time zone of the host ... Or whatever time zone he wants"). "the host should have the ability ... to change the time of day whenever they want on the fly. But if he has the schedule turned on, it will still follow the schedule." And the automatic cycle is a game setting he can switch off, "and then only handle day and night manually." Like every setting it can be changed mid season ("we want settings as many as we can to be changeable on the fly mid season"). *(Claude's flag: this replaces the 30 Nov favourite, an island clock with two or three nights in every real day. The worry written down then still stands: on the real clock, a player far from the chosen time zone may find it is night every time they log on. The other choices stay as settings.)*
- 2026-12-04: **Weather, said again (Tom, by voice).** Sunshine, rain and a storm, all set by the host. Rain keeps the fire from reaching its top and stops rest unless there is a tarp. Nothing new; already decided.
- 2026-12-04: **Bugs before logins (Tom, by voice: "I want you to clean up all the bugs first").** The Discord app waits until the known bugs and the stale tests are cleaned up.
- 2026-12-04: **Bug cleanup, done (the sweep's list).** FIXED: **Back a step after the snuff** now brings the voted-out player back inside and onto Tribal's list (a pretend player to their stump; a real one in through the gate to light up and sit again), and the votes can be read again. FIXED: the host stepping into the game while the map shows everything (open sea in the middle) left **no host on the host's map**; he now stands where his body woke. TESTS: every test was run; 23 that tested screens we have since replaced were retired (none had found a game bug), 9 were brought up to date (the host's password on Clear board, the season carrying on after it, Begin leaving the map empty, the new backpack line, the game's own gear). 53 tests, all passing. STILL OPEN: 17 old branches on GitHub (cannot be deleted from here); pretend players sit with a flame without carrying a torch.
- 2026-12-04: **Two Tribal Council sites: BUILT (Tom, on a Google map showing the Tribal pin at Mana's south-east end: "I want it added there because the evidence supports that there's basically two locations. So that's flavor for the host to be able to decide which one he wants to use").** The west site stays. A second set, **Tribal Council East**, stands on the built pad by the east beach (it was "Challenge pad B"; the pin sits on it; pads A and C and the Oval stay for challenges), with its boardwalk down to the east beach and its own boat landing. **No setting: "Whichever one you feel like"**: Move a tribe to either and Tribal runs there (the quick "Tribal Council" button is the west one; East is in the list of places). OUR CALL: which pad. `SET_RESEARCH.md` section 11 has the two sites.
- 2026-12-04: **The east site gets its own look, and each set faces the way it really faces (Tom, by voice: "It should have its own look ... maybe we could even have them facing the correct way that they face in real life"). NOT BUILT:** today the east set is the same set, with its gate toward the east beach.
- 2026-12-04: **Voters face the parchment: FIXED (Tom, by voice: "when the people go to vote they don't face the right way they need to face the paper when they're voting").** A pretend player in the booth kept facing the way they had walked.
- 2026-12-04: **An art pass on Tribal: FIRST PASS BUILT** (the wall is one unbroken line: every piece joins its neighbours, and where the ring steps round its curve the piece is drawn on a slant, so the stair of squares reads as a smooth line; the boardwalk has a rope rail down each side and a lamp post every few steps; two carved posts inside the gate; a fire bowl by the jury and one by the booth; red ti plants and small trees planted outside the wall. OUR CALL: what the decorations are. Both sites.) **(Tom, by voice.)** The walls are "kind of like gappy"; more care for the plants that would be around, more decorations; "I wasn't really clear to me the giant wooden path if that's like where they walk". "just maybe a art pass on everything".
- 2026-12-04: **Smoother edges (Tom, by voice; not built).** Big blocks, "but that doesn't mean that the blocks can't have like smooth variation in them to be a little nicer and less jagged toothy": "a more curved shoreline ... a straighter airstrip or a nice more nicely curved road". The way: edge pictures, where a square on a shoreline, road or wall has the curve drawn inside it.
- 2026-12-04: **Stools match who was sent: BUILT (Tom, by voice).** The moment a tribe is sent to a Tribal set, that set has as many stumps as there are players there or on the way (a second tribe sent later adds its own); the front row fills first, from its middle outward. It is kept across a reload. Before any Tribal, all twenty stand. First "the host is the production" (stools by hand), then: "I changed my mind. I think it should be a smart system ... when everyone gets sent to tribal, before they get there, it would know how many got sent. So that would be how many stools get placed." Research found no clear statement on whether the show removes stools; it did find that the show assigns the seats, and ours stays pick-your-own (Tom's earlier choice).
- 2026-12-04: **New items (Tom, by voice; not built).** "Let's change hen and rooster to just chicken. And yes, I want a chair and a hammock." **Rice** as an option to start a season with ("in some seasons they get to start with rice"). The rest of the list (rope, line and hooks, net, mask, beans, fruit, spices) was not asked for.
- 2026-12-04: **Items tribes start with: one setting. BUILT** (Settings, Rules, "Tribes start with", Pick: the whole catalogue as tick boxes; Begin puts one of each ticked thing on the ground at every camp. A new catalogue item shows up in the list by itself. Camp structures are not in the list yet.) **(Tom, by voice.)** "that could just be maybe like one setting ... items that tribes start with, and then the host could pick anything. He could say machete, tarp ... that would just be when he's setting the rules." Then: "before you add it, can you just look at how ... the system already works and just double check if the functionality can be worked into it?" CHECKED: it fits as one more line in Rules (a tick list of the catalogue), and the items would be put at each camp with the place-on-the-ground tool when the season begins. *(Claude's flags: it automates what the host can already do by hand, against "keep everything manual"; a chair already has rules (built from 6 bamboo, the day log-off spot, cannot be packed); the hammock was "let's not do anything with the hammock yet"; rice has no rules yet.)*
- 2026-12-04: **Art: several passes, and lean into the slant (Tom).** "I would like for us to do several art passes when it comes down to it. Refining as we go, making our textures more detailed and industry standard and less stand-in. I'd like for us to really lean into the fact that we have the ability to use 45-degree angles. I would also like for the animations to utilize 45-degree angles. That needs to be part of our art pass." So: art is refined in rounds, not once; a line is drawn flat, upright or on the 45-degree slant (the Tribal wall's slanted corners were the first); and movement clicks through those same directions. FIRST ANIMATION DONE: the blade's swing now steps through the eight clean directions instead of every angle between.
- 2026-12-04: **The sword does not show through him: FIXED (Tom: "the sword, when you're facing away, you can see the sword swinging through the person. It probably should just look like it should be on the front of them. You shouldn't be able to see it through them").** Facing away, his body is drawn over the swing, so only the blade past his outline shows.
- 2026-12-04: **The plan for what comes next is one page: `stories/survivor/NEXT.md`** (Tom, by voice: "start creating a running design update prompt, like a what we will do next ... you're going to be asking me questions ... so that this prompt is extremely tight"; then "look at the prompt and do the prompt after this call"). It holds everything decided on that call, in working order, with what is still open. Work through it from the top; when a part is built, say so here and take it off that page.
- 2026-12-04: **Three rules for the whole host page (Tom, from running a Tribal himself).** (1) **Controls stay still, only lists scroll:** "the scrolling is for the list items. If it's a control or a label or something, that has to be on a stationary margin." (2) **Looks match what it does:** "Everyone has voted ... it's not a button, but it looks like a button"; Tally "is a button, but it's like gray, even though I can press it". Grey only ever means it cannot be pressed. (3) **No dead stops:** "why do I have to hit the button twice to get there?"
- 2026-12-04: **Tribal's Events panel, after Tom's run: BUILT (NEXT.md part 1, bugs 1 to 7, and part 2, items 2 and 4).**
  - **No flicker:** a panel put its columns back where they were scrolled a frame late, so every press flashed the top of the list. They go back at once.
  - **Talk** is voice only (the typing box is gone; "Open the group call" waits for Discord), and **Done talking opens the vote**.
  - **The vote:** the list of players scrolls; under it, fixed, plain words say where things stand ("Everyone has voted.") and there is one button, **Tally the votes** (it says "Tally now (4 of 6)" if you stop early). "Close the voting" is gone: two buttons side by side was how Tom pressed the wrong one.
  - **Reading the votes (Tom: "the host should see all the votes and then tap which one they read ... the vote that's the boot should be sort of indicated"; "unread ones stay hidden, and ... tapping is what triggers it ... on the player's screens").** Every vote is laid out in suspense order, each on its parchment. Tap one to read it out; the next one is lit. The vote that settles it is marked **THE BOOT**, and the ones after it are greyed as unread. Fixed under the list: "Votes read: 7 of 18", each name's count, then who is voted out, then Bring your torch. Nothing is left to press in the list once it is settled.
  - **Buttons:** a second-rank button is white with a blue edge; grey is only for a button that cannot be pressed. **Back a step** stands out.
  - NOT YET: the reveal on players' screens is still the parchment card (the close-up of the host at the podium is art to come).
  - **A tie** used to show "Bring your torch", which did nothing. Now it says nobody goes on a tie and offers **Vote again** (a fresh vote for everyone). The show's revote without the tied players, and the rocks, are decided and still not built.
- 2026-12-04: **More from Tom's Tribal run: BUILT (NEXT.md part 1, bugs 9 to 13, and part 2, item 1).**
  - **Pretend players do the whole torch routine** ("we had talked about everyone ... having to go grab their torch"; the voted-out one "does not have anything in hand"). Each walks to a torch the host has put out near the set, picks it up (it leaves the ground), lights it at the fire and sits with it behind the stump; the host's map shows it, in the hand and behind the seat. **No torches out: nobody sits**, Events says "6 players have no torch" and how to put them out, and they fetch one the moment it is there. They carry it home and use it again next time. The voted-out one carries it to the pebbles and it goes out.
  - **The snuff shows on the host's map:** smoke at the pebbles.
  - **Let them roam:** everyone gets up off their stump, and the trail does not reset while anyone is still on the set.
  - **Voted out means off the tribe's list:** not moved with the tribe, the tick is off, the row says "Voted out".
  - **A tribe's Roam and Home move that tribe only** ("even though the buttons are per tribe, they all work together").
  - **The tribe's head is just its name** ("Get rid of the text in the header, like Northeast Beach ... and get rid of the name of the island"), and where it is, with Roam and Home, sits in that head and never scrolls ("Only the list should ever be scrolling").
  - NOT REPRODUCED: the host vanishing at Bring your torch. STILL TO DO from part 1: the map's framing when groups travel (14) and the cluttered opening beach (15).
- 2026-12-04: **Settings needs a rethink (Tom, typed; not built, in NEXT.md part 4b).** "The settings UI needs to have way better look and feel. Better item filter for adding." "Print it again is kind of doing nothing. What was the point of it?" "The categories need to be more cut and dry and clean. You have challenges in a round on the same category as length. That basically makes no sense." The list of games comes out of Settings ("too long, too many items ... it might be easier just to bring everyone to the challenge area and just start whatever game you want from a big list of games"), and the challenge's kind and prizes are picked in the event, not baked into the schedule ("That doesn't seem like it's very flexible, so I think we need to rethink that").
- 2026-12-04: **One torch a player, in the whole world: BUILT (Tom, by voice, after going back and forth on by-hand).** "I want the torches should to work just like stumps. But the torches are items"; "Can there be some sort of overall rule ... that there can only be one torch per player? So ... once the torches spawn in, they would never spawn in again. Because there's already torches"; "the torch would exist in the world ... So the torches just wouldn't be able to come into the world"; "the only cap per item that I want would be for torches". So: when a tribe is sent to Tribal, at either site, a torch is put out just inside the way in for each player on the way who has none, **but never more than one for every player in the game**: every torch that exists is counted, wherever it is. It therefore happens once; after that nothing appears, and a torch left at camp is the player's to fetch. The host can still put one out by hand. **This replaces "torches by hand" as the usual way** (this morning's decision).
  - **A torch is its owner's** ("we would make the torches smart items that can't be stolen or given away"): one the host put out is anyone's to take, once; one a player has set down can be picked up only by that player; nobody picks up a second.
  - **The host brings a forgotten torch** ("the host would be able to use his powers to grab their torch and send it to tribal"): while Tribal waits, Events shows **Bring their torches** when a player there has left theirs lying somewhere else; one press moves them to the set.
  - A THOUGHT, NOT A DECISION (Tom: "I'm just bringing that up as a thought"): a torch that stays lit even in the backpack, "a lit torch could just be representing your life. So your torch is just always lit", so that any item can go in any container. Today a lit torch goes out in the backpack.
  - A THOUGHT FOR LATER: a cap in the world for other things too ("limiting the number of tarps ... or ... chairs ... if somebody is going to build a million chairs and break the server"). Only torches are capped now.
  - OPEN (Tom asked): what happens to the torch of a player who is voted out.
- 2026-12-04: **Torches placed by hand was looked at again and is no longer the usual way** (see the line above). It stays possible.
- 2026-12-04: **Torches, the show's way: a second prompt, and the research is in (Tom, by voice: "We should match the show wherever possible. But don't do this yet. I want you to make this into a prompt"; then "I want to send the prompt now").** The prompt is `stories/survivor/NEXT_TORCHES.md`; what the show does is `SET_RESEARCH.md`, section 23. Decided on the call, **not built**:
  - **Match the show wherever possible** is the rule to work from.
  - **Owned items: can be put anywhere, but only the owner can hold them.** The canteen, the buff, the torch and the journal. Tom: "there has to be something that rectifies ... the ability for an item like a torch to both not be transferable to a person but be transferable to a container"; "You can take it out and drop it, but somebody else can't pick it up." He tried "if you leave it dropped, it snaps back into your backpack" and dropped it: "let's maybe not have it that way because I do like the idea that somebody could forget their torch."
  - **A thief can read the journal but cannot take it** ("Right"). Nobody carries off another player's backpack; they look in one that is set down (as decided on 3 December).
  - **A snuffed torch stays standing on the set as a record** ("maybe it should just stand there snuffed as a record"), in a row behind the host, named when tapped ("that would be funny"). The show does keep snuffed torches at Tribal.
  - **"Once lit, a torch stays lit until it is snuffed", even in the backpack** ("I confirm that." "The flame represents your life."). *(Claude's flag after the research: the show does not do this. There the flame is lit at Tribal and out at camp. Back to Tom: his version, or the show's.)*
  - THOUGHTS, not decisions: books as items with the journal as one kind of book; caps in the world for other things.
- 2026-12-04: **Torches like the show: BUILT (Tom, after the research: "Do it like the show").**
  - **Lit at Tribal, out at camp:** unchanged, since that is what the show does. The always-lit idea is dropped.
  - **A torch stands behind each stump** when a tribe is first sent (the host's line on the show: "Behind each of you is a torch"). Still one a player in the whole world.
  - **The snuffed torch stays at Tribal:** the voted-out player walks out without it, and it stands by the wall on the host's side of the ring as a record. Press {A} at it and it says whose it was. It no longer counts as a torch and cannot be picked up. Back a step takes it down and gives it back.
  - NOT BUILT: the owned rule beyond the torch (canteen, buff and journal do not exist yet), and a quitter's torch going unsnuffed.
- 2026-12-04: **The twenty open questions, answered (Tom, by voice). DECIDED, NOT BUILT.** The questions, Claude's recommendations and every answer in full are in `NEXT_QUESTIONS.md`; the build order is its Part B. In short:
  - **Host vanishing at "Bring your torch":** closed ("If we can't find this, then let's stop worrying about it").
  - **Tie votes the show's way:** "Yes."
  - **Leaving the game:** the snuff; "It's time for you to go" walks them to the end of the boardwalk with the mic open; the host boots them when he has heard enough; then their own closing screen (a last confessional they can do, skip or retake, then post), then only the logo. The mic and the confessional wait for Discord and recording ("We'll just wait for the recording"). The host's boot button is built now.
  - **No quit button** ("No ability to quit ... the host will just remove them"). A removed player's torch leaves the world with no snuff.
  - **The Challenge event** picks the game, whether it is reward, immunity or both, and the prizes. Prizes are "reward items and also the advantages that are in the game that are legal to give": no furniture, containers or structures. Research the show's legal prizes. Prizes are sorted into two boxes: **Handed over at the challenge** and **Waiting at camp**.
  - **The schedule** is "relegated to being extremely basic". **"Print it again" goes.**
  - **The Journey:** the host picks who goes, the boat takes them, and nothing automatic happens there for now ("Yes").
  - **A slot counts things, not portions** ("Yes, let's do that"). A big fish is one thing.
  - **Two baskets, replacing the one basket of nine.** Both have three slots. Small: two things a slot ("two, four, and six"), 6 in all, costs 2 fronds. Big: three a slot ("three, six, nine"), 9 in all, costs 3 fronds.
  - **The bench:** 12 bamboo, seats two, each gets the chair rate. Built by two: "a bench should be a piece of furniture where you both have to put in the resources", "similar to the shelter, how everyone has to be there" *(Claude's split: 6 each)*. **Sitting with a friend:** "you both can get a little boost to your score, which would matter more during a merge", capped ("we don't necessarily want the pairs to find out that you can just roll over everybody by sitting in a chair with somebody for too long"): with both seats filled each earns 0.50 an hour, not 0.25, for at most 2 hours a day ("bigger boost for two").
  - **The table is an open inventory:** "you would just go up to the table and then look at the table like an inventory ... so that your fishing gear isn't just in a heap somewhere." On the map the icons pile and overlap; opened, it is a tidy grid. **12 spots** ("Let's go with 12"), one thing a spot, no stacking; a sack or a basket takes a spot. 12 bamboo *(Claude's number)*. "If you need another table, build another table." *(Claude's flag: this is close to the shelf dropped earlier; Tom: "it is kinda like a shelf", and kept it.)*
  - **No storage rack** ("leave the rack out").
  - **The firewood rack:** 2 bamboo, holds **16 sticks** ("Let's do 16"), two fills of the fire.
  - **The hammock:** "Reward only. Comfort." Players cannot build one. It counts as a reward item on the prize list.
  - **Water:** rice needs one canteen of water in the pot ("a good thing for it for now"). **And a thirst bar** ("let's put a thirst bar anyway"), like the belly, "simple", with "a moving rate": "when it's full, it gives you more points, and as it goes down, you get less." Small numbers, so food stays the main thing; rates to be proposed with a balance check. It must stay small on screen (the screen "as clear as possible", 3 December).
  - **The canteen:** everyone starts with one, and it starts empty ("an empty canteen"). An owned item.
  - **The east Tribal site's look waits for the research** ("We'll wait for the research").
  - **Art order after the airstrip test:** shoreline, roads and trails, the east Tribal site, characters ("That's a good order").
  - **The island clock and sleep:** "we should be able to shorten the day and night cycle no matter what. And the sleep would just proportionately change your cap." So sleep pays whenever it is night and you are logged off in your bed, and **the night itself is the cap; the fixed 10 hours goes** (Tom: "that's about what I mean"; check the detail when built). The default split is **7 hours of day and 5 of night** in each 12-hour cycle ("let's go seven and five"), which keeps sleep where it is today. The host can change it.
  - **A game day is still a real day:** "we probably still want to use the real world days as the day, and just consider one day having multiple day and night cycles in the game." Day 1, Day 2 and the schedule count real days; the cycles are light and dark inside a day, not new days.
  - **TO REVISIT (Tom, same call):** "that should be revisited because we might want to actually go with the actual days in the game and that could be funny." So the other way is still on the table: each day-and-night cycle counts as a game day, so the season's day number runs ahead of the real calendar (two cycles a real day would make a 13-real-day season read as 26 days, the show's length). Not decided; real days stand until Tom says.
  - **Settled a moment later (Tom): "It's just another setting."** How the season counts its days is a setting: by real days (the default, so the schedule matches the calendar), or by day-and-night cycles ("welcome to day 20, ha ha", when it is day 10 in real life). This replaces "to revisit".
- 2026-12-04: **The last two bugs from Tom's Tribal run: BUILT.**
  - **The map frames the whole journey** (Tom's bug: the map "shows water while pieces move off screen"; his fix: fit every moving piece and where it is going, centred on the middle of them, inside the part of the map the panel does not cover). The box now holds every person on the trip, each boat's spot, every bend of its way across, the landing and where they end up. The room round it is counted on the screen (the search bar and chips above, a token and its name at the edges), so nothing sits under the bar or half behind the panel. It fits again at each stage of the trip. A finger on the map still gives the map back to the host.
  - **Home to each camp ends with every tribe in view**, not only the first tribe close up.
  - **The opening beaches have a clear stage** (Tom: remove "the rock in the host's walk-in path, the tree in front of his spot, and the rock on his left"; "check the Yadua beach for the same problem"). Yadua had the same clutter. On both beaches the loose rocks, pandanus and palms are left off the sand round where the host stands (8 steps) and along the strip he walks in on. Grass and its plants stay, so the beach keeps its edges. It is done in the world itself (`world.js`, `STAGES`), so the host and every player see the same sand. *(Claude's numbers: 8 steps round him, 17 along the walk-in.)*
- 2026-12-04: **SURVIVE with no internet: BUILT (Tom: "take everything, wrap it up, so I can put it on my iPhone and play it fully from my phone without any internet"; "I'm going to be going somewhere without internet. So I need to solve that").**
  - **The phone keeps a whole copy of the game.** Open the host page once with internet and the browser stores both pages and every script they list (`survivor_sw.js`). After that it opens with no internet. With a line, the site is still asked first, so updates arrive as before; the stored copy is used when the site does not answer. **It never sits and spins** (Tom: "every time we open the game, it looks for the latest. So it's just going to spin"): with no line the stored copy is used at once, and on a dead line the first file to wait two and a half seconds marks the line as down, so the rest come from the store with no waiting.
  - **Its own icon on the home screen.** Share, then Add to Home Screen. It opens full screen under the name SURVIVE, with an icon drawn from the emblem (`survivor.webmanifest`).
  - **Only Survivor.** No other story's page is stored, and their pages go to the site exactly as before. No engine file was changed.
  - **What works offline:** the host with pretend players, on the one phone. **What does not:** other real people joining, and anything kept in the cloud (the Story Editor's notes).
  - To know: a home screen app keeps its own saved season, apart from the browser's. Nothing is listed by hand: the list of files is read off the pages each time.
- 2026-12-04: **Tie votes, the show's way: BUILT (Tom: "Yes").** "Vote again" is gone. The host runs each step, in Events, Read the votes.
  - **A tie: a Revote.** The tied players do not vote, and only they can be voted for. In the list they show "Tied: no vote".
  - **Still tied: a deadlock.** Two buttons. **They agreed:** the host taps which of the tied the others all agreed on. **No: draw rocks:** the tied players are safe, everyone else draws, and the odd rock goes to one of them at random.
  - **Immunity at the rocks:** the game does not keep track of who holds immunity, so the host taps anyone who is immune to keep them out of the draw. *(Claude's addition, from the show's rule that immunity holders do not draw.)*
  - **If everyone at Tribal is tied** nobody is left to vote again or to draw, so the host taps who goes. *(On the show a final-four tie is settled by making fire. That is not built.)*
  - Whoever goes, by revote, by agreement or by the rocks, the torch routine follows as usual. Players see "THE ODD ROCK" and the name when rocks decide it.
  - NOT CHECKED: a real player in the booth during a revote (they should be offered only the tied names). Tested with pretend players.
- 2026-12-04: **Leaving the game: BUILT.**
  - **The Boot button.** After "It's time for you to go" the voted-out player walks to the end of the boardwalk and stands there. The host presses **Boot NAME** when he has heard enough (Tom: "he can just boot them right then and there"). They are then off the map, marked Gone in Tribes, and their own screen is the logo and nothing else, for good ("if they tried to get back in, they would just be stuck at the logo"). Send home stays locked until the boot, so nobody is left standing on the boardwalk. The open mic while they stand there, and the closing confessional, wait for Discord and recording.
  - **Back a step** brings them back, whether they are part way through the torch, waiting on the boardwalk, or already booted.
  - **Removed by the host, for any reason** (Tom: "getting booted is just being booted for any reason, whether it's something bad or something innocuous"; "No ability to quit ... the host will just remove them"). Remove, in Settings, Players, already existed. Now their torch goes with them: no snuff and no record on the set, and the world still holds one torch a player. An earlier vote's snuffed torch stays.
  - *(Claude's flag: "boot" is used for two things, the Boot button at the boardwalk and being removed in Settings. Both end the same way, at the logo; only the torch differs.)*
  - NOT CHECKED: a real player's own walk to the boardwalk on a second device. The logo was checked on this device's player.
- 2026-12-04: **Fewer words in Events (Tom: "reduce the description text and instruction text for the events ... I would just rather the buttons be the buttons and the order you press them is just fairly obvious and that is sort of the intuitive instruction").** Every instruction line is gone or cut to a few words. What is left says what IS (who is at the booth, how many have voted, who is tied, where the voted-out player stands), never what to do next. This is the rule for every panel from now on.
- 2026-12-04: **Computer players: BUILT (Tom: "What if it wasn't an AI? What if it was more just like very basic instructions for them to execute that emulated play very simple"; "OK, start with the computer players").** Nothing thinks or learns. Every pretend player who is free runs the same short list, top to bottom, over and over:
  1. **Belly empty?** Walk to a palm or a rock near camp, take the food, eat it, walk back.
  2. **Fire low?** Walk to a big tree or a mangrove, pick up 4 sticks, carry them to the tribe's fire. A cold fire is laid and lit by rubbing. One of the tribe at a time.
  3. **Otherwise** wander round camp, as before.
  - **Night and the mat, and the chair by day, are not in the list yet:** neither the island clock nor the chair is built. They join it when those are.
  - **The same rules as a player.** A palm they shake gives one coconut less to everyone and dies after its last. A rock they turn is turned for the day, and has a grub or has not: they cannot know beforehand. Sticks come from under the big trees. Their belly is the game's own belly, and their food earns for the tribe as a player's does, so the scores now move by themselves.
  - **A switch in Rules, "Computer players":** Use the island (the default), Eat for free (they eat without touching a palm or a rock), Off (they only wander).
  - **They eat about twice a day,** to match Tom's food economy ("eat about twice a day"): when the belly is empty, and then after a wait of their own of up to 8 hours. *(Claude's numbers: the 8 hours, 4 sticks a trip, wood fetched when the fire is on low, 36 steps from camp.)*
  - **They are left alone whenever the host has them:** on a trip, at Tribal, held, on leave or voted out. A job is dropped where it stood.
  - **To know:** they only act while the host's page is open and showing (the page is the server). Bellies still drain while it is shut, so they are hungry when it opens again. They start three to six minutes after the page opens.
  - *(Claude's flag, a balance finding, not a decision:)* with the default, a tribe of six eats about 13 things a day. A camp gives 6 grubs a day and each palm 3 coconuts in its whole life. One camp has only 10 palms in reach, so its coconuts last about 4 days; the best has 23, about 10 days. After that there are only the 6 grubs a day for the whole tribe. That is the scarcity Tom designed ("fewer and fewer resources"), but it now bites with nobody playing. "Eat for free" is there if it is too hard.
  - NOT DONE: they do not fish, cook, build, store or drink; all of them act alike; and they play no part in a challenge.
- 2026-12-04: **Settings, cut and dry: BUILT, first part (Tom: "The settings UI needs to have way better look and feel ... categories need to be more cut and dry. You have challenges in a round on the same category as length ... take all the games out"; "the schedule should be relegated to being extremely basic"; Print it again: "Yes", take it out).**
  - **Four boxes, each one thing:** 1. Rules (the twists, and how many reach the end). 2. Schedule (days and hours). 3. Camps (what tribes start with, the computer players). 4. The opening (which beach). The page is under two screens long; it was nearly five.
  - **The games list is out of Settings.** It comes back inside the Challenge event, where a game is picked.
  - **"Challenges in a round" is gone.** What a challenge is for (reward, immunity or both) is picked in the Challenge event.
  - **The schedule is basic and lays itself out.** One Challenge and one Tribal council a round, and the final tribal council on the last day. Nothing else: no tree mail, camp time, swap, merge, journey or auction lines. Those are things the host does from Events. It is built the moment there is none, and again whenever the days, the hours or the head count change. No Print button. A **Show** button lists it exactly as players see it. (`schedule.js`: the fuller timetable is kept behind `basic: false`; nothing asks for it. `tools/check_survivor_schedule.js` checks both.)
  - **Hours** is a line now ("10:00 AM to 10:00 PM"), since the times are what the schedule is for and there was nowhere left to set them. *(Claude's addition.)*
  - **Tribes start with: a better picker** ("Better item filter for adding"). What is picked shows as chips; tap one to take it off. **Add** opens the catalogue as chips, with a row of kinds to filter by (All, Food, Gear and so on).
  - **Begin stays put** at the bottom while the boxes scroll under it. So does End the season.
  - **Few words:** 88 on the whole page. The Clear board note shows only when there is something to clear.
  - NOT DONE YET: the Players tab's look, the Challenge event's pickers and the prize research.
- 2026-12-04: **The name tags are back (Tom, from a game he started: "their name tags were gone and they just had a dot on their body. Might have either been a glitch or a push").** It was a push: Claude's torch work that morning (10:28) put the torch-in-the-hand line between "close up: draw the player" and its "else: far out, a dot and no name". From then on, close up, every player not carrying a torch got the far-out dot on their body and no name tag. Fixed. Close up: a name tag over every player, the tribe's dot just outside its left end, and no dot on the body. Far out: a dot each and no names, as before. `name_tags_test.py` now holds it; nothing tested the name tags before, which is why it slipped through. Name tags have never depended on the Labels chip: that chip is for place names. *(Claude told Tom otherwise on the call and was wrong.)*
- 2026-12-04: **Settings, cut and dry: the Players tab, BUILT.** The same look as the Season page.
  - **A box a tribe:** its colour, its name and its camp at the top.
  - **A short row a player:** their face and name, with the real name small at the side. A row was about 68 dots tall with three boxes to type in; it is 44 now with none.
  - **Tap a row and it opens.** Before a season: the player's name, real name, Discord, and the tribes as buttons to move them. While one runs: Leave and Remove. One row is open at a time.
  - **Remove still takes two taps.** Leave shows "On leave" on the row. Voted out and Gone show there too.
  - Tap a face to change the look, as before. Shuffle is one small button on the head-count box.
  - The line "The season is running: 18 players in 3 tribes..." is gone.
- 2026-12-04: **Prize research done (`SET_RESEARCH.md`, section 24).** Tom asked for "the actual legal rules" on what can be given, and which prizes are handed over and which wait at camp. The show's rule book is not published; these come from the host's own statements and from episodes. In short: food rewards are eaten where they are served and cannot go back to camp unless that was said beforehand; a reward at camp is timed; nothing may be stolen from another player; an idol or advantage can be given away by its owner, but not once the votes are being read, and not by someone voted out; a winner can give a reward away; immunity can be given away. Carried from the challenge: immunity, flint, fishing gear, tarps. Waiting at camp: food meant for camp. A feast is a trip and is neither box. NOT DECIDED, for Tom: on 2 December he decided idols can be stolen; on the show they cannot.
- 2026-12-04: **Idols and advantages cannot be stolen (Tom, by voice, after the prize research: "stolen according to the rules, then we got to change that. Thanks for finding that. Good catch").** This replaces the 2 December decision "Idols are NOT smart items. idols can be stolen." It is the show's rule: a player may look in another's bag and use what they learn, but may not take the idol or the advantage. So an idol and an advantage join the owned items (canteen, buff, torch, journal): anyone may see them in a backpack set down, and only the owner can take them out. **They can still be given away** by their owner, which the show allows: not once the votes are being read, and not by a player who has just been voted out. Nothing was built the old way (looking in another player's backpack is not built yet), so no code changes.
  - STILL TO ASK TOM: the show's rule covers everything a player owns, not only idols. On 3 December he decided a pillow, a mat and anything else in a backpack set down can be stolen by someone in the same zone. Does that stand, or does all stealing go?
  - **They stay visible** (Tom, same call: "you have to make sure that they can still be visible in a backpack inventory if someone's able to look"). An idol or advantage shows in the list when another player looks in a backpack set down. It cannot be taken out by them.
  - **The backpack itself cannot be stolen either** (Tom, same call: "We should probably make the same rule for a backpack as well, since idols go in backpacks ... That they can't be stolen"). This was already the rule (3 December: "you cannot pick up someone else's whole backpack and move it"; 4 December: only its owner picks it up). Confirmed, with his reason.
  - **A BACKPACK IS LOOK ONLY. SETTLED (Tom, same call):** "the backpack can be put on the ground, if somebody has to go swimming ... Or fishing, that was the other one, fishing from a raft. And somebody could come up to it and look in it. But they wouldn't be able to relocate it. Or take something out of it." So nothing at all can be taken out of another player's backpack: not an idol, not an advantage, not a pillow, not food. Anyone can open one that is set down and see everything in it. This replaces the 3 December rule that things in a backpack on the ground could be stolen by someone in the same zone. It matches the show: look, and use what you learn, but take nothing.
  - *(Claude's note on what is left of 3 December's stealing:)* that day Tom also decided a mat "can be stolen" and that "someone can take it off your mat" for a pillow. Those are things lying out in the world, not in a backpack, so today's rule does not cover them. They stand until Tom says otherwise.
  - When a player sets the backpack down, per Tom: to go swimming, and to fish from a raft.
- 2026-12-04: **The Challenge event picks it all: BUILT (Tom: "take all the games out ... select the prize" in the event, "versus baking it into the schedule").** Two steps in Events, Challenge.
  - **1. Set up** (open any time, before anyone is sent): **Game** (the games list as chips, with a row of kinds to filter by); **For** (Reward, Immunity or Both); **the prizes**, in three boxes.
  - **Three boxes** (Tom: "two boxes that prizes are sorted into"; and for a feast, which fits neither, "Yeah, let's add that"): **Handed over**, **At camp**, **A trip away**. Each prize starts in the box the show would use (gear, comforts and advantages are handed over; food and materials wait at camp; a feast, a picnic and a night away are trips). Tap a prize to move it to the other box or take it off. A thing cannot be made a trip, and a trip cannot be made a thing.
  - **What can be a prize** (Tom: "reward items and also the advantages that are in the game that are legal to give"): the catalogue's food, comforts, gear and materials; an idol or an advantage only if the season's Rules have them; and the three trips. Never a torch (it is its owner's), and no furniture, containers or structures.
  - **2. Who won** (opens once they are at a challenge): tap the tribe. Players see "NIU WINS" and what for. **Give the prizes** puts the handed-over ones on the ground by the winners at the challenge and the camp ones at the winners' camp. A trip puts nothing out: the line names it, and the host sends them with Move. **Back a step** takes the prizes back off the ground.
  - Immunity only: no prize boxes. *(Claude's note: the game does not yet keep track of who holds immunity. "For" is what players are told and what the host is reminded of.)*
  - NOT DONE: a prize for second place; picking one player after the merge (it picks a tribe); the timed meal at camp; a game actually running (they are all still ideas).
  - Two instruction lines in the step trail were cut to status lines: "Nobody is at a challenge yet." and "Nobody is at Tribal yet."
- 2026-12-04: **Containers and rice: BUILT, first slice of job 5 (Tom: "Start it").** Four containers, one list in `data.js` (`BOXES`): sack (1 slot of 18, one kind at a time), crate (4 slots), small basket (3 slots of 2), big basket (3 slots of 3). A player walks up and presses A: TAKE (1 or all) or PUT IN. Full slots of the same thing spill into the next slot, so a big basket is nine coconuts at most.
  - **A crate slot holds 6.** Claude's number, and Tom has now agreed it (4 Dec, evening: "6 is fine. We will tune later"). Open to tuning.
  - **Rice** is new: raw rice is worth 0, cooked rice 2, three minutes on the fire *(Claude's numbers, to match the other food; the water it needs comes with the well, job 6)*. Rice needs a container: set down loose, it is lost (Tom: "loose rice disappears").
  - **Starting gear comes in crates** (Tom: "Maybe the crate is where the gear that we give them at the beginning goes"; "If you add more items, it would just add more crates"). Four things to a crate. Rice ticked in Tribes start with is a full sack of 18 standing beside. No two touch.
  - **The host** has a Containers kind in Items, can put one on the map, and its card lists what is inside with + and - and Put in.
  - A container does not go in a backpack (a container never goes in a container).
  - Not built yet: carrying a container, building baskets (needs fronds), the chair, bench, table and firewood rack, owned items, the backpack look-only rule.
- 2026-12-04: **A backpack is look only: BUILT (Tom: "somebody could come up to it and look in it. But they wouldn't be able to relocate it. Or take something out of it").** A backpack a player sets down now lies there in every player's game. Walk up, press A: its owner's name and everything in it, an idol and an advantage too. There is no menu, so nothing can be taken and it cannot be moved. Only its owner gets PICK IT UP. The host's card for a set-down backpack lists the same things.
  - **Owned items, where that stands.** An idol and an advantage only ever live in the backpack (they cannot be held or set down), so with the backpack look-only they cannot be stolen. A torch was already its owner's alone. The canteen and the journal are not items yet; the rule goes on them when they are built. Giving an idol or advantage to another player is not built.
  - Still open from 3 December: a mat lying out, and a pillow on a mat, can be stolen. Tom has not been asked again.
  - Not tested with two real devices: the test puts a second player's backpack into the shared list by hand.
- 2026-12-04: **Carrying a container: BUILT (Tom: "A player can carry a container"; the shulker box: "the contents stay inside when the container is picked up and carried").** A container's menu has CARRY IT. It leaves the ground and rides in the hands with everything still in it. A2 sets it down on clear ground in front. It does not go in the backpack ("a container cannot go inside another container"). The host's map shows it over the carrier's head, and the Placed list says who is carrying it.
  - If a player resets or leaves with one in their hands, it goes back to where it was lifted *(Claude's addition, so a container is never lost)*.
  - **Anyone can carry any container. SETTLED (Tom, 4 Dec, evening):** "Containers can be carried by anyone but another tribe member wouldn't be able to get it they are bound to their own camp. Unless it's a merge. Then still anyone can carry a container." So no tribe lock: the camp bounds already keep other tribes away.
  - **Floated by Tom, not settled:** "how about a crate or table requires two people to carry?" Today one player carries a crate. The table is not built.
  - No slower walking while carrying. Not decided either way.
- 2026-12-04: **The backpack button puts away what is in your hands: BUILT (Tom: "No clean way of putting a sword back into the backpack").** With a blade held, A swings, so the only way back into the pack was to drop it and then hit it with A. Now: holding something, press the backpack; it goes in and the pack opens. A container stays in the hands. Nothing goes in if the backpack is set down. *(The fix is Claude's choice of how; Tom asked for a clean way.)* Tom also said the buttons were "messed up now" on the gameboy view; the layout checked the same as before, so what he saw is still to be pinned down.
- 2026-12-04: **The backpack view covers the game: FIXED (Tom: "the sword was visible on the character thru the backpack view").** The view was drawn before the held thing, the fires and the belly marks, so they showed through it. It is drawn after them now. This was likely the "messed up" he saw.
- 2026-12-04: **The gameboy view shifted down on the home-screen app: FIXED IN CODE, NOT SEEN ON A PHONE (Tom, with a screenshot: "The buttons on the gameboy view shifted a lot ... Look how the whole view shifted down too").** Cause: the home-screen app (added today) runs under the clock, so the iPhone reports a top inset of about 59 dots. The host page steps clear of it, but the game framed inside was handed the same inset and stepped down again, on top of its own 36. Engine change in `src/pad.js`: a framed game counts the inset as none. A story opened on its own is unchanged, so Tyler's stories look the same. Could not be tested here (a desktop browser has no such inset): Tom to look.
  - **Still open:** a dark band about 60 dots tall along the bottom of the home-screen app, in his screenshot. Known iPhone behaviour for a home-screen app drawn under the clock. Not touched: a wrong guess could hide the bottom buttons, and it cannot be tested here.
- 2026-12-04: **The home-screen app, second pass (Tom's screenshot after the first fix: screen hard against the top, A below B, a small backpack, and still the dark band at the bottom).** Two changes, NEITHER SEEN ON A PHONE BY CLAUDE:
  - **An old saved button arrangement came back.** The buttons sat exactly where the engine's own defaults were before SURVIVE's console was laid out on 3 December (A at 0.33, B at 0.49), with the top gap saved as none. So the app was using an arrangement saved on the phone days ago. SURVIVE's console now names a version (`GK_CONSOLE.ver`, engine option in `src/pad.js`), which starts its saved arrangement and top gap afresh. Other stories name none and keep theirs. *(Claude's reading of the picture; why the phone still had it after the icon was deleted is not known.)*
  - **The dark band.** Opened from the home screen, an iPhone tells the page it is shorter than the screen by the clock strip. There, upright, the host page is now made the screen's own height, and the game keeps clear of the phone's bottom bar. Safari and computers are unchanged. If this is wrong on his phone the bottom buttons could be cut off: Tom to check, and it is one small block in `survivor_crew.html` to take out.
- 2026-12-05: **A juror gets the jury screen, not the voted-out screen (Tom: "If someone goes to the jury they get the jury screen. Not the vote out screen").** Not built: there is no jury screen yet.
- 2026-12-05: **Home-screen app, what Tom's morning screenshot showed.** The dark band at the bottom is gone and the buttons are back to SURVIVE's own layout, so both of last night's fixes worked on his phone. Two faults left, fixed here and checked at his phone's size:
  - The button prompt ("A2 Drop") lay across the backpack. A slip of Claude's from 3 December: the line that centres it had ended up inside a comment, and the gap above the screen was judged one dot too small. It sits centred above the screen again; with no gap it goes beside the backpack, never on it.
  - The screen ran edge to edge, so its dark rim was cut off at the sides. SURVIVE's console now keeps it 6 dots in (`GK_CONSOLE.inset`, an engine option; other stories unchanged).
  - Tom said "Layout for buttons not fixed" without saying what; these are the two faults Claude could see. Open until he says it looks right.
- 2026-12-05: **Tom wants the controls rethought (not settled, options put to him):** "my grab system for press and hold is not good. I need this rethought to be more industry standard"; "the backpack inventory system for putting an item back feels clunky ... Like Zelda I guess. Something a bit more control and fluid."
- 2026-12-05: **The gameboy layout on the home-screen app is NOT RIGHT, and is parked (Tom, 10:31: "It's not right you messed it up with no explanation and not record. Let's forget it for now").** What changed it, in order: (1) 4 Dec 13:14, the home-screen app was added, which runs the page under the clock and at full height; (2) 20:05, a framed game ignores the top inset; (3) 20:24, SURVIVE's saved arrangement starts afresh and the page takes the screen's height; (4) 5 Dec, prompt centred above, screen 6 dots in. Tom has not said what is wrong with it. To come back to: ask him to point at it on a screenshot, and compare against the Safari view he was happy with before 4 December. Do not change the layout again until then.
- 2026-12-05: **The hands work like Zelda: BUILT (Tom: "my grab system for press and hold is not good. I need this rethought to be more industry standard"; of three ways put to him, "Let's do Zelda and go from there").** This replaces the 2 December buttons (A hits a thing into the bag, A2 reaches and it flies to the hand) and 4 December's "the backpack button puts it away".
  - **A** picks up the thing lying in front, into the hands. If the hands were full, what was held goes into the backpack by itself. With nothing lying in front, A uses what is held (swing, eat, crack, cook) or does its ordinary job (shake, talk, open).
  - **A2** puts down what is held. Empty-handed it picks up what is in front, the same as A *(Claude's choice, so the button is never dead)*.
  - Nothing is held down any more, and nothing flies in from a tile away.
  - **The backpack:** what is in the hands is the first square, marked HAND, and the cursor starts on it; A puts it away. A on any other thing takes it out, and what was held goes in by itself: a swap. Opening the backpack no longer puts anything away.
  - The prompt says "A Take" and "A2 Drop".
  - Idols, notes and advantages still go straight to the backpack. A container still does not fit in it.
  - "Go from there": Tom to play it and say what still feels off.
- 2026-12-05: **Building at camp, the firewood rack and the table: BUILT (Tom: "Go").** One list in `data.js` (`BUILDS`).
  - **How a thing is built is Claude's design** (Tom set costs, not steps): hold bamboo, face clear ground, press A, pick what to build. A **site** is marked out and takes the bamboo you carry. A backpack holds 6 bamboo, so a table takes two trips or two players; anyone presses A on the site to add theirs. With its bamboo in, it is built. The prompt says "A Build" and "A Add".
  - **Firewood rack:** 2 bamboo, holds 16 (Tom: "Let's do 16"). Wood in your hands: A stacks all the wood you carry. Empty-handed: A takes what your backpack has room for. Wood both ways: it asks. It looks emptier or fuller on the ground. Only firewood goes on it.
  - **Table:** 12 bamboo *(Claude's number)*, 12 spots, one thing a spot (Tom: "Let's go with 12"). A opens it like an inventory. The square at the side is your hands: A sets the thing on the table. A on a thing on the table takes it into your hands, and what you held goes to your backpack. On the ground, what lies on it shows piled on top (Tom: "the icons can all overlap each other").
  - **Not yet:** a sack or basket on a table (Tom wants one to take a spot); rice cannot lie on a table (it needs a container). Taking a table or rack apart. The host can see, move and remove built things, but cannot place one from Items. Computer players do not use the rack.
  - A blade, food or anything else in the hands no longer swings or gets eaten when you face furniture or a container: A opens it.
  - Missed on the Zelda change this morning: the catalogue test still expected A to bag a thing. Test fixed; the game was right.
- 2026-12-05: **Settings: the Schedule is a number of days and nothing else (Tom, 11:29: "I don't need presets [for] a number of days"; "The schedule doesn't make any sense. The way that you have a tribal council every day is actually stupid"; "I understand the number of days, but why is it filling in all that other stuff"; "why do you have hours? Hours for what?"; of the line that summed the season up, "I literally said, stop putting so many stupid descriptions everywhere").**
  - Gone from the Schedule box: the Weekend / Long weekend / Week / Two weeks buttons, the Hours, the summary line, Show and its list. Left: Days and its number.
  - **No timetable is laid out any more.** Yesterday's "basic" schedule put a Challenge and a Tribal on a clock for every vote-out, squeezing everyone but the finalists into the days chosen (so 18 players in 2 days meant about eight Tribals a day). That was Claude's reading of "extremely basic" and it was wrong. A season now holds its days only; the host runs each challenge and Tribal from Events when he chooses. The two old timetables stay in `schedule.js` behind switches nothing uses. The players' Schedule paper lists the days.
  - "This should all make more sense, like day and night cycle": the island clock (job 7) is where day and night length go. Not built yet.
  - **Kinds and things look different** (Tom: "There needs to be delineation between the categories and the items in those categories"). In Tribes start with, the kinds are a row of tabs across the top of a box, and the things are chips inside it, each kind under its own small heading.
- 2026-12-05: The full test suite, run after the Zelda controls and the camp builds: 70 of 70 pass.
- 2026-12-05: **Placing things, one system for everything built: BUILT (Tom, 12:18: "we need some kind of system for placing" markers "for things like chairs benches tables wood racks and shelters. The menus from the backpack? Using the d pad to move a hollow outline faded? A to place? Backpack to go back? Or like B to let it go?"; 12:25: "The hollow outline on the ground should be like green when it's acceptable and red when it's not"; "the indicator should have kind of a loading bar ... fills in as the resources go in. That should be a universal system"; "if something requires multiple resources, then it would be divided up into a couple loading bars ... some kind of indicator tag on it to indicate which resources are required").** This replaces this morning's "hold bamboo, face clear ground, press A".
  - **Backpack, Build:** a fourth button down the side of the backpack. It lists what can be built with what each needs.
  - **The marker:** a faded picture of the thing in a hollow outline, in front of you. The D-pad moves it a tile at a time; you stand still. Green where it can go, red with a cross where it cannot. It goes up to 3 tiles from you *(Claude's number)*.
  - **A** sets it down. **B** lets it go. **The backpack button** goes back to the list.
  - **The site:** inside the marked-out square, a row for each resource: its picture, then a bar that fills green as it goes in. Anyone walks up and presses A to put in what they carry that it still needs. Full: it is built. Setting a marker down takes nothing from you.
  - **Universal:** a thing's needs are a list (`BUILDS`, `needs: { bamboo: 12 }`), and can name two or three resources. Tested with a made-up thing needing bamboo and firewood: two bars.
  - Whoever set down a marker can take it down while it is still empty *(Claude's addition)*.
  - Only the firewood rack and the table are on the list today. Chair, bench and shelter go on it when they are built; a shelter needs the marker to cover more than one tile, which the outline is ready for but the ground is not.
- 2026-12-05: **Water and thirst: BUILT (job 6; Tom: "Start").**
  - **The canteen.** Everyone starts with one, empty (Tom: "And an empty canteen"). It is its owner's: it lives in the backpack and is never held or set down. In the backpack it has its own square: A drinks.
  - **The well.** Face it, press A: the canteen is filled. Begin puts one at each camp *(Claude's placing; where the wells really are on the set is still to be researched)*. The host can move or remove it, and put more out from Items, Water.
  - **Thirst** works like the belly (Tom: "Yes, simple"): it drains, a drink fills it to the top, and it pays a moving rate by its level (Tom: "when it's full, it gives you more points, and as it goes down, you get less"). Three levels, like the fire. Empty earns nothing and punishes nothing.
  - **The numbers are Claude's, for Tom to turn** (`THIRST` in `data.js`): a full thirst lasts 6 hours; it pays 0.3 an hour at high, 0.2 at medium, 0.1 at low. **Balance check:** one drink is worth 1.2 points. Three drinks a day is about 3.6 points; never letting it drop is about 7. Food is about 25 a day on two meals and 40 on five, so water is roughly a tenth to a sixth of food ("keep the numbers small so food stays the main thing").
  - **The bar** is three small cells under the belly, filled with water to the level.
  - **Rice** needs one canteen of water in the pot: with an empty canteen it will not go in.
  - **The host's score** has a Water line beside Food and Fire.
  - Not yet: computer players do not drink or score water. The canteen cannot be given to another player.
- 2026-12-05: **Settings, Tom's list of 14:58. BUILT.**
  - **The item picker is pictures** ("Having the icons, the actual icons, and their name under them would be better. Make it visual"): each thing is a tile, its picture with its name under it. **The row of kinds keeps its place** when one is touched ("when you scroll all the way to the right and touch materials, it jumps the whole bar to the beginning"): the page is redrawn on a tap, so where the row was scrolled to is now remembered and put back. (A web page cannot use the iPhone's own controls; this was a fault in the page.)
  - **Plain defaults.** Tribes are TRIBE 1, TRIBE 2, TRIBE 3, colours unchanged ("Rename the tribes by default ... leave the colors as they are"). Players are PLAYER 1 to PLAYER 18, six to a tribe in order ("generic names, like player one, player two"). The sample names are gone.
  - **Everyone starts as the same plain figure** ("totally generic skin tone, maple mannequins. The players will get to customize them. The only thing ... the players bodies need to look like is their colored shirts and colored headbands"): maple skin, no hair to speak of, a shirt and headband in the tribe's colour. Tapping a face in Settings no longer changes the look. *(Which palette colour is "maple" is Claude's pick: the amber.)*
  - **The three starting camps are the show's** ("need to match what they are in the show right now"): Survivor 50's camps are Tavua's north-east beach (Cila), Tavua's south-east shore (Kalo) and Monuriki (Vatu) (Atlas of Wonders, March 2026). Tribe 3 used to start on Tavua's south beach; it starts on Monuriki now. A fourth tribe gets Tavua south. "It looks like two of them by default start on the same thing": they were three different beaches, but two were named "Tavua, south-east beach" and "Tavua, south beach" and read the same in the narrow box. The camps are now NE Tavua, SE Tavua, Monuriki, South Tavua, Monu.
  - **A tribe is six slots** ("it's just ... assigning players to the slots six slots max, and if anything, it should just be a little plus button to add a player"). The Players tab before a season: how many tribes; in each tribe its players, a + while a slot is free, and Remove on an opened player. **Gone:** the head count, Shuffle, and moving a player to another tribe ("you would just use the swap event"). Mid-season it still has Leave and Remove ("still good for booting somebody").
  - "Changing the tribe name doesn't automatically change the tribe name in the player card": that was the row of tribe buttons inside an opened player, which is gone with the tribe-moving.
  - A season set up before today and not yet begun is started again from these defaults, once.
- 2026-12-05: **Found by the full test run after those changes, and fixed:**
  - **Monuriki's grubs were out of reach.** Monuriki's "camp" ground is most of the island, and a camp's live rocks were the ones nearest the middle of its ground: up in the hills. Live rocks are now counted out from each camp's own beach. The Tavua camps keep 24 each; Monuriki has 24 near its beach.
  - **Still thin on Monuriki, not fixed:** 7 palms and 8 firewood trees within a tribe's reach, against 23 and 124 at NE Tavua. Tom to decide whether that is the island's character or needs evening out.
  - The canteen is the last square in the backpack, not the first, so food and tools keep the first squares.
  - The wells that Begin puts at the camps are part of the set: Clear board leaves them, and they do not count as something to clear.
  - Three tests were stale from today's earlier builds (the backpack's fourth button, the canteen, the wells) and are fixed. Full suite: all pass after the fixes, with the failed ones rerun.
- 2026-12-06: **Tom's notes of 13:30, logged whole. What was fixed at once is marked BUILT; the rest is open.**
  - **Game ideas for challenges (ideas, nothing built):** "Balance board, ball maze." "Coconut golf, one thumb angle, other thumb power." "Teamwork slide puzzle, your body is the piece." "Key hunt, several keys collect them all. Unlock all the locks and get the puzzle pieces. Team collaborates, putting together the puzzle on the designated square." "Timberline with tiles. Tiles hidden around. Color tiles. Old truck needs to go find the tiles and bring them, and then arrange them."
  - **The mini map: BUILT.** "The mini map on the console view doesn't show, it sounds like you think it's there, but it's not. It's very needed." There was none (only the full SET MAP behind the backpack's MORE). Now a square in the top right corner shows the ground around you from above, about 200 tiles across; you are the blinking dot; your tribe's camp is a dot in its colour, which sits on the edge towards camp when camp is off the square. *(Size, corner and the camp pointer are Claude's choices.)*
  - **Host map, everything visible at every zoom: BUILT.** "In the host view on the map, all items need to be visible, even when zoomed out all the way with their icons." Placed things, mats and lying items are never drawn smaller than about 14 dots.
  - **Zorro and the machete: BUILT.** "The host character, Zorro, cannot hold the machete. He can only hold his own sword. Something must be wrong with the inventory system." It was every player, not only the host: a machete, pot, flint or fishing spear in the backpack answered "A tool. Carry it to use." and would not come out. Left over from before the Zelda hands. Any tool now comes out into the hands on A.
  - **A turned rock looks turned: BUILT.** "When a rock is turned over, it needs to turn over. Half dome rocks." For the rest of the day a turned rock shows its dark underside. *(Whether he also wants the rocks redrawn as half domes is open.)* On "Why are some rocks brown now?" (5 Dec): the dark brown rocks are the volcanic rock that lies on bare ground (tile `rk`), there since the island's art; the pale ones lie on sand.
  - **OPEN: "Tribes are being sent to the same camp."** A fresh season begun today sends the three tribes to three different camps (NE Tavua, SE Tavua, Monuriki; checked). Not reproduced. Asked Tom what he did.
  - **OPEN: Labels.** "Labels button is going too much. The function of the boundaries in the labels on the map needs to be three dif[ferent]". Read as: three separate switches. Which three, asked.
  - **OPEN: Build list.** "Place items and stuff in the build area of the backpack. I didn't see anything for shelter." The list has only the firewood rack and the table. Shelter, chair and bench are not built.
  - **OPEN: the corner of the screen.** "Tell me more about that little square in the upper corner ... Maybe we need to rethink it. I think I like the food belly bar when it is actually divided up cleanly into actual bars, not like one outline." Top left today: the belly (one outline that fills, his 3 Dec choice) and under it the new thirst box of three cells.
  - **OPEN: the schedule loop.** "in the settings something just to set the days and then a little plus to add and what you can add is a handful of selections and it's kind of an on the fly sort of thing. and then it gives a host the option to add days if he wants. The schedule would update live on the player view in the console in the inventory."
  - **OPEN: pictures.** "The inventory selection system in player view needs to include way more icons"; 16-bit "might be coming later in another art pass"; "potentially consider adding more colors to our palette"; more "delineation between things such as the rice bag and the landscape".
  - **OPEN, to talk through:** "Should we have a marker system to find a way around? Torches? Cost 2 sticks and a frond? Talk about this one."
- 2026-12-06: **Tom's answers of 14:33.**
  - **Two tribes on one camp: FIXED.** "1 just settings. Two were set to the same and I didn't like that." In Settings, picking a camp another tribe has makes the two trade camps, so no two tribes can share one. A season not yet begun that already has two on one camp moves the later tribe to a free camp.
  - **The boundaries are lines only: BUILT.** "The boundaries have labels too. Red ones. Not sure they are even needed. Plus google map style labels." The red names on the bounds are off. Bounds shows the red lines; Labels shows the one set of place names.
  - **The belly is signal bars: BUILT.** "Thirst is good as a bar under. The belly bar needs to be like a cell signal and clean." Separate bars, short to tall, a gap between; four when full, a fifth and sixth in green past full; an empty bar is only its foot. Replaces the one outline of 3 December.
  - **The mini map is bottom left: BUILT.** "Mini map lower left in my mind."
  - **Rocks: later.** "Let's explore later. Might have another rock type added. In general there needs to be more clear delineation in when something gives up an item. More visual." Open: a clearer picture for anything that has given up its item (a shaken palm, a cut tree, a turned rock).
  - **Torch markers (not built; needs fronds):** "Don't burn out. Except by storm. They can be relit. With another torch in hand. Minecraft vibes but little dif. We can explore." Cost floated earlier: 2 sticks and a frond.
  - **No walking slower while carrying**, for now.
- 2026-12-06: **Tom's answers by voice, the afternoon's list.**
  - **Thirst stays as built: 6 hours, full pay.** "Getting thirsty faster is more flavorful, because you get thirsty before you get hungry." "I want a frequent player to have a little bit more edge when it comes to thirst because it is easy for a casual player to just go to the well and drink up." (Two logins a day: 2.4 points; five: 5.4. Food: 25 and 40.)
  - **The marker's reach: 3.** "I felt like three was fine. If it needs to be more, I'll let you know."
  - **The table costs 24 bamboo: BUILT.** "Two benches worth." **No points for building** (floated, then: "Let's not do that then. I don't want to do that"). Its reason is storage: "The storage may be enough of an incentive, if one crate to start with comes from the host, and the only way to get another crate is if the host gives you one, which they won't." Sacks and crates are never built by players.
  - **Two to carry a crate or a table (not built):** "the first person to grab it is the one who would steer it. And then you just have to have your friend be near it as well and grab ... the person who grabbed it second ... would be able to let go whenever they want but they would lose control over their player."
  - **Six bamboo to a backpack, every way in: FIXED.** "as the host, I put 36 bamboo in my backpack." Not a host power: picking canes up from the ground one at a time went through the hands and round the limit, for anyone. (The host handing things "Into a backpack" from Items is still not limited.)
  - **The plain figures stay as they are.** "Maple" was a mishearing of **meeple**, "a very generic androgynous wooden figure for a board game". "You actually made it look fine."
  - **The buttons: Game Boy proportions. BUILT.** "On a Game Boy, traditionally, the buttons for A and B are offset of each other. I had the A and B buttons offset ... and then I had the A2 and B2 buttons below those also offset. Then at some point you straightened them up and you made them bigger. I also had them smaller." "start with actual Game Boy proportions if you can find a reference for that. And then build off of that." **Claude straightened them on 3 December with no decision behind it, and on 4 December threw away Tom's own saved arrangement; both were Claude's errors.** Now: A and B are one size, B below and left of A on about the Game Boy's slant, A2 and B2 under them the same; all four smaller; the D-pad back at the engine's place. Reference: the DMG-01's body is 90 by 148 mm and its screen 47 by 43 mm (published). The buttons' own places are read off photographs, about 26 degrees; no published drawing was found. They stay larger than a Game Boy's in proportion, for thumbs on glass.
  - **Stealing.** Mats and pillows can be stolen. Never: torches, journals, idols, the canteen, the buff ("Anything in the actual rules that aren't stealable"; "the canteen and the buff are items that are not allowed to be stolen in the show").
  - **Offline works on his phone:** "Airplane mode has been working just fine."
  - **What players build stays up.** "once they're up, they should be up. and taking them down should be a ability that only the host has." **The storm** "is what breaks things like chairs and shelters"; a torch it only puts out ("I just want it to put the torch out, so they have to relight it"). Thought: a switch on every thing, "destructible or indestructible", like "fits in a backpack".
- 2026-12-06: **The islands' balance pass: BUILT (Tom: "I want all the islands to be balanced ... we can make them all equal right now to our best guess and then tune later").**
  - Measured within a tribe's reach (36 tiles of its beach), before: palms 23 / 10 / 7 / 17 / 10; firewood trees 124 / 46 / 8 / 206 / 251; bamboo 26 / 0 / 0 / 23 / 94 (NE Tavua, SE Tavua, Monuriki, South Tavua, Monu).
  - Now every camp has **24 palms** and **24 rocks' worth** (22 to 24 of its 24 live rocks in reach), and at least **40 firewood trees** and **24 bamboo**. Palms and rocks decide food, so they are equal; firewood and bamboo only need enough, so a camp with more keeps it. The extra ones stand on clear sand and grass near camp, the same on every device. Numbers are Claude's best guess (`EVEN` in `world.js`); `camp_balance.py` measures them.
  - Full suite after it: all pass but two tests that were stale from the wells (fixed).
  - **Facts found on the way, for the economy:** a palm gives 3 coconuts and then is dead for good, so a camp has 72 coconuts for the whole season. Grubs are 6 a day a camp. Bamboo never runs out: a clump gives a cane every time (five presses by hand, one with a machete), so bamboo costs walking only: a table is four backpack loads. Fish need the spear and never run out.
  - **Checked for Tom:** no mat comes in the starting backpack (a player starts with the backpack and an empty canteen). A crate or a table cannot be ticked in Tribes start with, so no empty second crate appears. Nothing a player builds can be broken or taken down by another player.
- 2026-12-06: **Cooking times, the sweep Tom asked for ("how does that cooking time jive with the rest").** What a food is worth cooked, over its minutes in the pot: fish, snail, grub 3 min for +1 level (about 8 points more than raw); egg 2 min for +1 (about 7); cassava 6 min, inedible raw, to 1.5 (about 9 points); chicken 5 min, inedible raw, to 3 (about 18); rice 3 min, inedible raw, to 2 (about 13). Rice is the outlier: the same three minutes as a fish for a full belly from nothing. **Claude's recommendation, not applied: rice 5 minutes**, between fish and cassava. Tom to say.
- 2026-12-06: **The console: no gear, a smaller backpack in the middle, CLIP and PIC under the D-pad: BUILT (Tom, by voice, 17:38 to 17:41).**
  - **The gear is gone.** Of the gear button: "I want it gone." What it opened (GAME MENU, ARRANGE BUTTONS) is now under MORE in the backpack *(Claude's addition: so arranging the buttons is still reachable)*.
  - **The backpack:** "I want the backpack icon a little smaller and centered." About a seventh smaller *(Claude's number)*. It sat left of the middle because a strip down the right edge was kept for CLIP, PIC and the gear; that strip is gone, so it is in the middle of the phone. A, B, A2, B2 and the D-pad keep their sizes and move with it (23 dots right).
  - **CLIP and PIC:** "I want the clip and pick button to be centered underneath the D pad"; "I want them next to each other, of course." (He thought of removing CLIP, then: "Actually, no, leave it.") Sideways they stay where the engine puts them.
  - Engine: `GK_CONSOLE.gear: 'none'` and `GK_CONSOLE.tools: 'dpad'` in `src/pad.js`; a story that does not ask for them is unchanged (checked on Noah and Mockingbird). A saved arrangement on a phone is kept (no new `ver`).
  - **No points for building, again** (17:50, floated "five points from building a table", then: "Let's not do that then. I don't want to do that").
- 2026-12-06: **Rocks are half domes, and a turned one lies on its back: BUILT (Tom, by voice, 17:41).** "I don't really like the rocks that are like two gray pearls ... make the rocks like a half dome sort of structure. very rock like. And when you flip it, now it's like an upside down half dome with a flat top and a rounded bottom." One stone a tile, flat on the ground and round on top; the dark volcanic rock the same shape. Turned, it rests on its round back with the flat damp underside up.
  - **It stays on its back until the new day** (he first said "flip back after a little while"; then, told the rocks reset daily: "that would be good because ... it would help with exploration for around your camp if you already see flipped rocks").
  - **Most rocks are empty, and you cannot tell before turning** (24 live rocks a camp, 6 grubs a day): "I like that."
  - **The note** ("nothing under the rock") is the line already there: pressing A on a turned rock says "This rock was turned over today. Nothing more under it."
  - One drawing for both (`G.survivorRockArt` in `story_art.js`), used by the tile and by `drawTurned` in `data.js`.
- 2026-12-06: **Rice is worth 1.5 and cooks in five minutes: BUILT (Tom, by voice).** "rice shouldn't be as much as the higher items ... It should be considered to be kind of the lowest item"; "maybe rice should actually be less than a fish"; "Rice is worth 1.5 and cooks in five minutes." It was 2 and 3 minutes. **This replaces 4 December's "one portion equals a fish".** Cooked rice is now half a point under a cooked fish (2), level with cassava (1.5), above a raw fish (1). Raw rice is still worth nothing.
- 2026-12-06: **"Tribes start with": the order of the picker: BUILT (Tom, by voice).**
  - **A short Usual tab first**, open when you press Add: machete, pot, flint, rice (Tom: "the usual tab will be machete pot flint and rice"; "and a sack is always added as a container for a thing like rice", which is how it works: the rice comes as a full sack beside the crate).
  - **Then Gear, then Comfort** ("if a season were to start with other things, gear would be the next logical thing. Gear and comfort"), then Advantages *(Claude's place for it)*.
  - **Food, materials and buildable things dead last** ("put like the raw materials and stuff very very dead last"; "raw materials like coconuts and fish"; "and also things that are buildable like furniture and torches"). Cooked food stays in ("we can leave cooked food"). The torch moved from Gear to Buildable. All is the last tab: nothing was taken out of the catalogue.
  - **No table at the start, and no crate to tick:** "a crate is still going to be an item that can't be built and a table can be built. So I think there's no real need to include a table in the start"; "A table should just be considered the same as a chair, but it's for storage of items, more items." Furniture cannot be ticked today; when it can, it goes under Buildable.
  - **A thought, noted only (Tom: "Just for fun, a thought to put on note"):** "if you have your gear on a table, when a storm comes, it stays on the table. But if you have it off a table, a storm could blow it away and you have to go find it."
- 2026-12-06: **The buttons rebalanced: BUILT (Tom, by voice).** "Can you utilize the little bit of extra space to the right now that the clip buttons are gone? And make the A and B buttons kind of shifted over just a touch and kind of rebalance ... just make sure that the clip button are still stayed under the d-pad if you move the d-pad at all." A, B, A2 and B2 are 15 dots further right and the D-pad 5 further left *(Claude's numbers)*, so the gap at each edge of the phone is the same (33 dots at 390 wide). CLIP and PIC follow the D-pad. A layout a player arranged by hand is kept.
- 2026-12-06: **Containers and the table (Tom, by voice).**
  - **No crate inside a crate.** Asked about the risks: "it sounds bad to me." The rule stands (a container never goes inside a container).
  - **A table holds loose things only, for now; a sack stays at 18.** Parked to play with first (Claude: "leave the sack at 18 for now, keep the table to loose items only, and revisit both"; Tom: "Yes"). On the way: "Loose items only", then "Maybe the idea of two sacks on a table isn't so bad", then "Maybe sacks hold too much", "Tricky to think about." **This replaces 5 December's "a sack or a basket takes a spot" on a table** (that was never built). No crates on a table.
  - **Table thoughts, noted only:** "not only does the table make it so that your items don't blow away, but actually it is the fastest way to move items ... if you wanted to move camp, you could put a lot of your items on a table and have somebody move it quickly"; then: "everyone does have backpacks with slots in it, so it's not like it's really that punishing."
  - **A crate of four things** ("I think that I want a crate to only store maybe four items"): settled and built, next entry.
- 2026-12-06: **A small crate: four slots, one thing in each: BUILT (Tom, by voice).** "I was thinking four slots with one thing in each. And even if it were to be a coconut, it would only be one coconut or one bamboo. Or you could put one fishing rod or one machete ... kind of like just a small crate instead of like endless coconuts in one slot. And then that means that you would need a sack. It would make the sacks be even more important. Like if you want to store a lot of one thing in one place, then you're going to need a sack." It was four slots of six (the six was Claude's number), so 24; now 4. The starting machete, pot and flint still fit one crate. A crate already on the map follows the new rule: what is in it stays until taken out, and no more goes in past one a slot. Baskets (3 of 2, 3 of 3) and the sack (18) are unchanged.
- 2026-12-06: **Sacks and baskets are food only: BUILT (Tom, by voice).** Asked what an emptied rice sack would take: as built, 18 of anything (bamboo, firewood, "18 fishing rods"). "I want sacks to be food only." "Baskets and sacks are food only." (Baskets: his 3 December "a basket will be for food storage", never enforced till now.) A sack or a basket takes food, raw, open or cooked, and nothing else; the host's card follows the same rule. Gear goes in a crate (four single things) or on a table (twelve loose things). What is already in one stays until taken out. So each container has one job: crate for gear, sack for a lot of one food, basket for a little mixed food, table for loose things in the open.
- 2026-12-06: **The marker torch: one bamboo and one frond, a thing you build (Tom, by voice, 18:34). NOT BUILT: fronds come first.** "A torch could just be another buildable item"; "it might be better to make it bamboo. If it's going to be both more accurate with the show and accurate for real life ... and if it's going to be a building thing, then it could be one of the more basic things one bamboo and one frond or something like that." **This replaces the afternoon's "2 sticks and a frond".** The tip is a frond (asked if fronds are right for the tips: "It does"). It goes in the Build list and is placed with the same green and red marker; its site shows two bars. Still standing from earlier today: a torch never burns out except by storm, is relit with another torch in hand, stays up, and only the host takes it down. *(Claude's flags: bamboo never runs out today, so the real cost of a torch is its frond; and this marker torch is a different thing from the Tribal torch each player carries, which is already an item called "torch" and cannot be stolen: they need two names.)*
- 2026-12-06: **Living palms grow fronds back, one a day (Tom, by voice, 18:37). NOT BUILT: goes in with fronds.** "do you think that it really would be a bad idea for fronds to grow back in some capacity since we're starting to need them for a lot more than just a couple of items?" Then: "Let's add regrowing on living palms. One frond a day." **This replaces 3 December's "fronds never do" (regrow).** A living palm grows one green frond a day back, up to its 6; a dead palm never does *(the dead-palm half and the cap of 6 are Claude's, said to Tom on the call; he answered "Yes")*. So shaking a palm dead for its coconuts now costs its fronds for the rest of the season. The 3 December sums that leaned on no regrowth (a rebuilt shelter "takes another 8 palms", "a quarter of a camp") are out of date.
  - **Open:** the marker torch's frond, green or brown *(Claude's recommendation: brown, at most 48 a camp, shared with baskets)*.
  - **Floated, not decided (18:35):** no mini map; a map in the backpack that draws itself as you explore, "that you had to actually open and see where you were at". *(Claude's flag: this morning the mini map was "very needed", lower left. Claude's suggestion: the map starts with your own camp already drawn.)*
- 2026-12-06: **A palm gives three fronds, one a cluster; costs stay as they are (Tom, by voice, 18:40). NOT BUILT: goes in with fronds.** "I think I made it two and four and six. So each little cluster on the image was two. And maybe the right answer is actually to just make each one worth one." Asked whether costs halve: "No, it could stay the same. You would just have to get two plants worth." Then: "So three fronds per bush." It was 6 a living palm (two a cluster). So a camp of 24 palms starts with 72 green fronds, not 144; a mat (3) is one palm, a shelter (24) is eight palms, a third of the camp. Regrowth (one a day, living palms only) now refills a palm in three days *(cap of 3: Claude's reading)*.
  - **Open:** what a dead palm gives. It was 2 brown (one cluster), so by the same rule 1 *(Claude's reading, not said by Tom)*: at most 24 brown a camp, and a basket costs 3.
- 2026-12-06: **One kind of frond, no brown; a stripped palm dies (Tom, by voice, 18:44). NOT BUILT: goes in with fronds.** "One kind of frond only, no brown, and but still if you strip it, it will die completely." On the way: "We could get rid of brown altogether"; "the flavor is good, but maybe it is adding a complexity and a scarcity problem that we don't really want to deal with." Three a palm stands: "No, let's go with it."
  - **This replaces 3 December's green and brown fronds.** Everything that named a brown frond now costs the one frond: a basket (3), the marker torch's tip (1). That also settles the torch's open question (green or brown).
  - **Stripping kills:** take all three fronds and the palm is dead for good, so it grows nothing back. Take one or two and it grows back one a day. Tom, a moment later: "if you strip a palm of all its fronds, it will die. So you always have to at least leave one on it to keep it alive." *(The flavour can stay in the art: a dead palm drawn brown, a torch tip drawn dry. Claude's sums: taking two a palm and leaving one, a camp's 24 palms give 48 fronds without killing any, then up to 24 a day growing back.)*
  - **A dead palm gives no coconuts** (Tom: "A dead palm would never give coconuts"). So a palm stripped of its last frond loses whatever coconuts it still had.
  - **Taking a palm's coconuts no longer kills it** (Tom, 18:45: "we kinda like the idea that ... if you take all the coconuts off, it'll die, and then you lose the fronds, but actually ... we're getting rid of the brown fronds now, so let's just make it so that it doesn't die"). **This replaces "a palm gives 3 coconuts and then is dead for good".** A palm out of coconuts stays alive and keeps its fronds; only taking its last frond kills it. NOT BUILT: goes in with fronds (today a palm still dies after its third coconut).
  - **Coconuts do not grow back: three a palm for the season** (asked "Do you want coconuts to stay at three per palm for the season, with no growing back?", Tom, 18:47: "Yes. Keep it that way."; before it: "It depends on how it works with the economy"). The sums he was given: 72 coconuts a camp is about four days of food for a tribe of six by themselves; growing back one a day a palm would be up to 24 a day against about 18 meals, so nobody would need to fish, hunt grubs or win rice. A slow trickle can be added later if a long season feels starved.
- 2026-12-06: **The map in the backpack; the mini map switched off: BUILT (Tom, by voice, 18:35 to 18:51).**
  - **Why:** of the mini map, "to me it seems like it's overpowered." "I'm going to say suppress the mini map because I like it, but let's just get it out of there for now, but try how I like the backpack map." The mini map is switched off (`MINI.on` in `data.js`), not removed. **This sets aside this morning's "mini map ... very needed", lower left, for the trial.**
  - **The map:** "a map that rendered as your character explored it, and you had a map in your backpack that you had to actually open and see where you were at and keep looking at it." "Whole map blank until you walk around. Just you." *(So Claude's idea of starting with your own camp drawn is out.)* You are "a small red dot that doesn't blink." No camp pointer.
  - **Its look:** "a nice, cute little white border on it", "and a crease line"; "drawn with a bit of a zigzag pattern to show it's an accordion unspread open ... while keeping the map nice and clear". The white border's top and bottom edges zigzag panel by panel and the creases are dotted lines; the map itself is straight.
  - **How it is built (Claude's):** MAP is the last square of the backpack; A opens it, B closes, the D-pad slides it, A brings it back to you. A dot of the chart is 6 tiles and shows as 2 screen dots, so the sheet shows about 400 tiles across, roughly one camp's ground. Where you walk, the dot you stand on and the eight touching it are drawn in (about what the screen showed). What you have seen is kept on your own phone only and starts blank with each new season. A backpack set down has no map in reach.
  - **Coming with the torches:** "Maybe the marker torch is the only thing that you get to see that shows up on your map."
- 2026-12-06: **Two torches, two names (Tom, by voice, 18:51):** "One could be called tribal torch. One could be called trail torch." The torch each player carries to Tribal is the TRIBAL TORCH (cannot be stolen). The one you build from 1 bamboo and 1 frond and plant as a marker is the TRAIL TORCH. ("Travel torches" he named and withdrew: "those are different kinds of items.") NOT BUILT: the renaming goes in with the trail torch.
- 2026-12-06: **The end of the evening call (Tom, by voice, about 18:53 to 19:10). Nothing here is built.**
  - **Trail torches on the map:** asked whether the map shows only your own torches or your tribe's, Claude offered "any trail torch you've actually seen, no matter who planted it"; Tom: "Yes, it also makes torch a real decision." "A trail torch can be seen by any player as long as they see it."
  - **A torch that is out is off the map:** "a torch that goes out loses the ability to see it on the minimap until you relight it."
  - **Storms are the host's only:** "Storms only happen when the hosts do it."
  - **An idea to try once trail torches exist, not decided:** "A map only shows where torch is placed. That makes torches necessary." (The map dark but for a circle round each lit trail torch.) He kept the walking map for now: "I think it's fine that it's building ... as you go because doesn't a lot of that code transfer over to the other way of only using the torches?" Asked if the torch-only idea should be kept to try later: "Yeah."
  - **Bamboo, his own test:** "I was able to kick bamboo and get endless bamboo from one bush. It just never stopped coming. I got 30 from one." And: "we lowered our frond math, so maybe we need to lower our bamboo math." He asked for the numbers first, with the trail torches in them ("I'd rather you run the ... numbers first and also take into consideration ... our trail torches"). *(Claude's proposal on the call, not agreed: a stand of 6 stalks, one back every 2 hours, about 5 stands a camp.)*
  - **The full test run before fronds:** "Yeah, of course."
- 2026-12-06: **Fronds, first piece: the palm and its fronds. BUILT (the rules are Tom's, from the entries above).** The full test suite ran clean first (74 of 74).
  - **A frond is an item** (one kind). It is cut from a palm with a blade in hand or the tribe's machete (3 December: "Cut with the machete"): A on the palm asks SHAKE IT or CUT A FROND, once, and keeps to that while you stand there. One A, one frond; it falls to the ground like a coconut. Without a blade A only shakes.
  - **Three a palm, and you can see them:** the crown is three pairs; a cut takes a pair off the picture (the low pair, then the high pair; the wide pair is the last).
  - **One grows back a day** on a living palm, never past three (`FROND` in `data.js`: `each: 3, regrow: 24` hours). *(Claude's open suggestion: every three days, so trail torches stay a choice. Not applied.)*
  - **The last frond kills the palm,** and it asks first: CUT IT. THE PALM DIES / LEAVE IT. A dead palm gives no coconuts and no fronds.
  - **Coconuts no longer kill it:** 2, then 1 more after an hour, then "No coconuts left on this palm." for the season; the palm lives on with its fronds.
  - The host's catalogue has Frond under Materials. A frond goes in a backpack (no limit yet), not in a sack or basket (food only). Computer players leave a dead palm alone.
  - **A bug found on the way, FIXED:** with the machete or sword in your hands, A swung it and did nothing else: bamboo was not chopped, a palm not shaken. (The use was asked for from inside the swing's own script, and the engine starts no script while one runs. It dates from the Zelda hands, 5 December.) The tribe's machete off the rack was not affected.
  - **Not built yet:** what fronds make (mats 3, baskets 3, shelter 24, the trail torch 1 with 1 bamboo), and the trail torch on the map.
- 2026-12-07: **A frond grows back every two days, not every day: BUILT (Tom, by voice, 01:42).** Claude had suggested every three days so trail torches stay a choice; Tom: "that still has to take into consideration balancing building other things with fronds also"; "What about one every two days? A little faster."; "For now, yes. One palm every two days." (`FROND.regrow: 48` hours in `data.js`; it was 24.) **This replaces 6 December's "One frond a day".** The sums he was given *(Claude's)*: about 12 fronds a day a camp with every palm cut down to one; 48 safe to take on day one against a shelter (24) and six mats (18); a shelter a storm breaks is two days of regrowth.
- 2026-12-07: **The map is lit by fire: a fixed view, trail torches, the camp fire, the flint rock (Tom, by voice, about 01:45 to 02:15). NOT BUILT YET, except where a later entry says so.**
  - **A fixed view, no sliding.** "wouldn't it make more sense ... having the torches and having a slightly zoomed out mini map ... the torches would matter more because you would have to make sure that for every view you had of the map, there were at least like two torches kind of in every view to be able to chain yourself." "Yes, I want to switch to a fixed view for the map. Almost like a glorified mini map that opens up the full screen. Showing a maybe double zoomed out view of where you are." **This replaces 6 December's sliding map** (the D-pad sliding and A to come back were Claude's). "Make a note that sliding the map might come later, depending on if the view looks a little rough."
  - **Only fire shows the ground.** "instead of automatically revealing where you've been it will only show where your torch was and we need to come up with a radius for that"; "that sounds about right one screen per torch." **This replaces 6 December's "blank until you walk around".** *(One screen is 10 by 9 tiles; the view is two screens wide, so torches a screen apart both show: Claude's sums.)*
  - **The camp fire is a beacon too:** "Great idea. Let's do that. The campfire will be also a beacon to reveal." "A cold campfire also goes dark on the map, similar to torches."
  - **A lit torch in your hand lights the map round you:** "holding a torch while lit keeps the map lit around you, in that radius."
  - **Trail torches only, not the tribal torch:** "Not their tribal torch ... they could use a trail torch and hold it." Then: "Let's do trail torches only for now. And ... allow them to use their tribal torches if that becomes an issue and a mechanic that people think they like."
  - **A trail torch starts unlit:** "Starts unlit. You'd have to light it from another lit torch or light it from a campfire that's already lit." "And you would not be able to light a torch with a flint rock or a flint." So the camp fire is where every flame comes from.
  - **The flint rock.** "flint is the equipment or the gear that a tribe can win. But each camp is supposed to have one flint rock that randomly spawns out in the jungle. That's a one time use. That every time you finish using it, it respawns back out there in another spot ... in order to start a fire, you have to go find some natural flint and then you got to find more every time you want to restart it." "It's a massive setback if you don't already have a flint." Its look: "totally unique, like a flint rock, black, maybe with a little bit of shine to it. And a little bit of jagged." Where: "randomly just anywhere within the camp bounds, and then that way it's sometimes punishing and sometimes it's not so punishing" (first he said toward the back of the camp).
  - **Wells:** "the wells need to be reconsidered where they go. Right now, they're just like right on the beach, but they need to go in their actual well locations." Told no source gives the spots: "I want a deeper dive into where they go because I think that it'd be possible to find the information if you look harder."
- 2026-12-07: **Bamboo stands and six of a food in the backpack: BUILT (Tom, by voice). The full test suite ran clean on it (75 of 75).**
  - **Bamboo:** "Five stands of six. Growing back every two hours." (Looser than Claude's one every 4 hours: "I definitely want people to enjoy making stuff and finding things throughout the week"; "I just want to make sure that fronds and bamboo are balanced.") **This replaces 3 December's stands of 12, and ends bamboo that never ran out.** A stand holds 6 canes, one backpack load, and grows one back every 2 hours (`BAMBOO` in `data.js`). A tribe shares its stands, like its palms. A cut stand shows it: fewer canes, then stumps; A on a cut-down stand says "Cut down. It grows back."
  - **Five a camp, made equal** (`EVEN.bamboo: 5` in `world.js`; it was "at least 24"): within a tribe's reach every camp has exactly five stands. Where the land had more (Tavua NE 26, Tavua South 23, Monu 94), five stay, the same five every time, and the rest stand as trees. Stands further out than that are as the land has them. *(Claude's sums: 30 canes to start and up to 60 a day a camp; a table, 24, is under half a day; a shelter, 72, a bit over a day.)*
  - **The backpack:** told a backpack held more coconuts than a sack of 18: "Match bamboo and firewood, six in the backpack." Six of each kind of food. A kind is one named thing: six raw fish and six cooked fish are two kinds *(Claude's reading)*. It holds at every way in: picking up, out of the hands, out of a container, off a table or the rack. Food cooked or opened in the pack is not turned away, nor what the host hands out. Gear, fronds and the rest have no limit.
- 2026-12-07: **The map: a fixed view lit by the camp fire. BUILT (first half of the entry "The map is lit by fire").** The backpack's MAP now opens a full-screen sheet centred on you, every tile drawn at half size (19 tiles across by 17 down, about two screens each way). Only ground within 5 tiles of a burning fire pit is drawn (a screen is 10 tiles wide: "one screen per torch"); the rest is blank paper, and a fire gone cold lights nothing. Each fire shows as a small flame. You are the steady red dot in the middle. No sliding; A or B puts it away. The walked-ground memory of 6 December is gone. The blank paper is pale lavender, not butter *(Claude's change: sand is butter-coloured and could not be told from blank paper)*. **Still to build:** a lit trail torch, planted or held, lighting the map the same way.
- 2026-12-07: **Only flint lights a fire; the flint rock: BUILT (Tom, by voice, 02:53).** "Yes, rubbing sticks goes away because only the flint is going to be the mechanic, whether it be the hidden flint or the flint that you have. That'll be the mechanic for lighting fires." **This replaces 2 December's "every tribe must be able to start a fire without the tribe flint, but painstakingly" by rubbing sticks (30 presses): the hunt for the flint rock is the painstaking way now.**
  - **Lighting:** the tribe's flint, any time. A loose flint (one the host hid or gave) or the camp's flint rock: one fire, and it is spent. With none: "No flint."
  - **The flint rock:** Begin lays one for each tribe's camp, anywhere inside the camp's bounds on open ground (so it can be a long way from the beach: on a test season, 190 tiles from the Tavua NE beach). It is a thing to pick up, black and jagged with a glint, like nothing else on the island. When one is spent on a fire, the camp with none lying gets its next, in another spot (the fire's own camp first). A rock picked up and not used can be carried as long as you like; the next does not turn up until one is spent. Clear board lays a fresh one at each camp.
  - **Found on the way, FIXED:** a thing lying where the game had not yet built the ground (anything far from where you started) stayed unseen until something else redrew the island. It is now laid as each piece of ground is built.
- 2026-12-07: **The trail torch can be held, planted, and picked up again by anyone; it cannot be destroyed (Tom, by voice, 02:54 to 02:56). NOT BUILT.** Asked whether it is carried and planted or built in place like a table: "Originally, I was thinking building it like a table, but I think it might be fine. You can plant a torch and then you can grab it and walk with it lit." "we probably should allow the torches to be picked up and moved and used but they just can't be destroyed. I think maybe that's what I meant." "Yeah, let's go anyone can pick it up. That's the survivor way." "Obviously, anyone besides another tribe's person who can't get into the zone." **This replaces 6 December's "once they're up, they should be up" for torches** (the host alone took them down). *(Claude's note: he said "we're setting a precedent that buildable things can be moved"; as built, a firewood rack and a table cannot be moved by players, only containers can.)*
- 2026-12-07: **The wells go at the end of a trail (Tom, by voice, 02:57 to 02:59). NOT BUILT.** Told the real spots cannot be read from any map (the camps are under tree cover on the satellite pictures; one clearing about 40 metres behind Tavua's Camp Area 3): "that would be good if every camp had a little path or a little trail. We could just put the well at the end of it at about 40 meters in the map length, or proportionate ... the trail is always there for them to go and get the well. The well isn't hidden." "if there's not already a trail that exists in the show, we can add one, just taking creative liberty ... I would want it as central to the camp boundaries as it could be, but all extended back to its max 40 meters with a path leading up to it. But not necessarily a straight path, maybe like a path with a couple curves in it." "that's 40 meters away from the camp, straight line. The curved ... trail would be a little longer."
- 2026-12-07: **More from the call (Tom, by voice, about 03:00 to 03:20). NOT BUILT unless a later entry says so.**
  - **The flint rock always turns up, in every camp** (asked if a tribe that owns the real flint still gets one: "What makes more sense? What's easier? What's more industry standard?" then "All right, let's have it always turn up"). **It can be kept in reserve** ("Let's let them keep it in reserve. Why not?"); since the next only turns up when one is spent, a tribe never holds two ("Exactly"). Both are how it was built.
  - **The trail torch is built from the Build list, and then it can be carried** ("but you are going to make it so that it's buildable in the same way, right?"). **Hands only:** "Trail torches, I want hands only." (Not in a backpack, so a long trail means carrying the bamboo and fronds out and building as you go, or carrying one torch at a time.)
  - **The tribal torch is hands only too, and the backpack no longer puts it out:** "I want tribe torches hands only too, because ... there's really no reason for it to go in the backpack, and that would just get rid of the extinguishing in backpack rule, which has always felt to me unrealistic and kind of a backdoor." **This replaces 3 December's "if you put a lit torch in the backpack, it just goes out".** "The tribal torches are carried back to camp and put somewhere." It is lit only at Tribal, is out when you leave, and cannot be lit at the camp fire (Claude's proposal; Tom: "Yeah, that fits it"). So it never lights the map.
  - **A torch stand, to build:** "Let's make a torch stand a buildable object so that they can decide to make a torch stand." 12 bamboo, holds 6 torches ("I think 12 sounds good to me. And it's a nice increment of six"; he weighed 18, "one load per person").
  - **A point for each kind of thing a camp has built.** "for whatever type of furniture you get a point for that, just for having it built. And even if you have more, you only get that one point for having that type at camp. And that would incentivize for each camp to at least build one of everything." "It would be one point, I think, that just gives your camp that baseline of starting each week higher when you have more things built." **This replaces 6 December's "no points for building".** Not a rate: one flat point a kind, for as long as it stands *(how it meets the weekly score is still to work out)*.
- 2026-12-07: **The trail torch: BUILT (the rules are in the two entries above).**
  - **Building it:** TRAIL TORCH is the first line of the Build list, 1 bamboo and 1 frond, placed with the green and red marker like the rack and the table. Built, it stands there unlit.
  - **Carrying it:** A in front of one picks it up; A2 plants it in front of you. Anyone can. It will not go in a backpack ("A TRAIL TORCH IS CARRIED BY HAND"). Nothing destroys it.
  - **Lighting it:** holding one, A at a burning fire lights it (a cold fire: "THE FIRE IS COLD"); A at another trail torch passes the flame whichever way it can go, hand to planted or planted to hand. No flint lights it. It never burns out.
  - **On the map:** a lit one, planted or in your own hand, lights the ground a screen wide, the same as the camp fire. Unlit, it lights nothing. **Another player's hand-held torch does not light your map (Tom, 2026-12-07, 05:09, by voice: "Yes, keep the carried torch private." "Otherwise, wouldn't that show their position?").** Planted torches and fires light everyone's map; a torch in the hand lights only the carrier's.
  - Drawn as a green cane with a frond tip, to tell it from the tribal torch. The host's Items has Trail torch under Gear; the start picker's Buildable group is the trail torch (the tribal torch is back under Gear).
  - **Not built:** a storm putting torches out; a planted torch another player has seen being remembered (the map draws only what is lit now).
- 2026-12-07: **More from the call (Tom, by voice, about 03:20 to 03:40). NOT BUILT.**
  - **A ladder of points for what a camp has built:** "should they all be equal because a shelter is bigger than a chair so maybe we should have a point ladder"; to 1 for the rack and the chair, 2 for the bench, the torch stand and the table, 3 for the shelter *(Claude's rungs)*: "a one two three ladder feels good for now when it comes to the points of the building items."
  - **The flint rock stays within reach** (told one lay about 190 tiles from the beach because camp bounds differ a lot in size, and that palms, rocks and bamboo are counted within the same reach of every camp's beach; asked "Do you want the flint rock kept within reach?": "I do."). **This narrows "anywhere within the camp bounds".**
  - **Resources laid out like a board, shuffled each season.** "it would be interesting that within the camp bounds, we can have a more robust system that involves distributing bamboo and resources and such, and rocks and flint and the like, including snails ... sort of like a Settlers of Catan, where the tiles are randomly placed, so each season could be slightly different." With conditions: "each camp is approximately the same level of randomization and also spread out"; "based on topography and actual facts about plant life, because we need to still respect that about the island"; "I want there to still be camps that are a little bigger ... within reason"; "the camp resources should be very industry standard when it comes to how they're distributed"; "we would still never want a situation where things are getting randomized and put in places that make no sense based on the actual island and what grows there."
  - **Each player carries their own tribal torch to Tribal** ("If they forget it, then the host has powers to grab torches or any item really and bring it anywhere. So he'll just have to do that"). **The torch stand holds tribal torches only** ("Only tribal torches").
  - *(Claude's flag, to square with Tom: as built since 4 December a player's torch stays at Tribal when they leave, "you walk out without it". Carrying it home to a stand at camp replaces that.)*
- 2026-12-07: **The flint rock within reach: BUILT.** It is laid at random within 36 tiles of the camp's own beach (the reach its palms, rocks and bamboo are counted in) and still inside the camp's bounds. On a test season the three rocks lay 26, 28 and 28 tiles from their beaches (one had been about 190).
- 2026-12-07: **The points ladder, filled in (Tom, by voice, about 03:40 to 03:55). NOT BUILT.**
  - **Trail torches are one kind, one point:** "one torch would count as a point on the ladder, and I think it would just be one point for a tiny item. But it doesn't matter if you have as many torches in your camp. It's just one point."
  - **The raft is 3:** first "maybe a two point item"; shown the costs (rack 2, chair 6, bench and torch stand 12, table 24, raft 36, shelter 72 and 24 fronds): "It sounds like the raft should be three points." The shelter stays at 3: "We only have a one, two, and three system."
  - **So the ladder:** 1 for the trail torch, the rack and the chair; 2 for the bench, the torch stand and the table; 3 for the raft and the shelter. A whole camp is 15.
  - **A thing a storm breaks loses its point until it is rebuilt:** "Yes, the point would be gone until it's rebuilt." A storm breaks every one of a kind ("if a storm comes, they would all break").
  - **Watch the relationships between numbers, and sweep them:** "do you see the relationship that we just made? These are the kinds of decisions that I want you to start noticing. These relationships to keep our game balanced." "you can't take it so literally because sometimes our point breakdown might not work that cleanly ... I want you to make sure that all our ratios lead to a game that is balanced, and that can be a sweep that you run." *(So: points follow cost as a guide, not a formula; Claude checks each new number against the ones it is related to and says when one breaks the pattern; a balance sweep across all the ratios is owed.)*
  - **Open, his question:** moving and taking apart what is built. "We talked about the shelter only being able to be moved if you deconstructed it and had a pile of material. But I think we also then discussed that built items can't be destroyed by players. Tell me about that." *(What the log has: 3 December, "That's the system or the loop that I want to use for all deconstruction and moving for any item in this game": take it apart, its materials drop in a heap where it stood, set a new stake, carry them over and fill it. 6 December: "once they're up, they should be up", only the host takes down, the storm breaks. 7 December: torches "picked up and moved and used but they just can't be destroyed". The first two disagree and neither is built for the rack or the table.)*
- 2026-12-07: **The well trails: BUILT (the rules are in "The wells go at the end of a trail"). The full test suite ran clean on it (78 of 78).** Every camp has a footpath two tiles wide, an S with a couple of curves, running back from its beach to its well. The well stands 40 metres from the beach in a straight line at the island's own scale (`set_scale.json`): 20 tiles on Tavua, 24 on Monu, 26 on Monuriki. The walk along the path is longer (21, 26 and 36 steps on a test season). It heads back from the beach leaning toward the middle of the camp's bounds, stays inside them and off the water, and clears what stood on it. Begin puts each tribe's well at the end of its trail, and moves there one an earlier Begin left by the beach. `WELL` in `world.js`; *(the lean, the sway of the S, and reading "proportionate" as the island's scale are Claude's)*.
- 2026-12-07: **Built things are never taken apart; they are moved by carrying (Tom, typed, 03:43). NOT BUILT.** "I don't want things to be able to be deconstructed for materials after they're built. I want the materials to be a real investment cost. I want items to be able to be moved by picking up either with one person or with two people or if they wanna move their shelter, they need the entire island team there. They need the whole tribe to all pick it up together. Same rules apply. first person to pick it up or first person to grab will be the one who steers until all people have attached or grabbed, and then they can decide on where to put it, but only placing it in a legal spot. so that means there has to be a system for placing an item back down similar to the building. Our building system and our place back system could be robust and similar, or unified in some way, and we could also revisit the system to try to make it more fluid, but for now it seems fairly fluid the way you go on your backpack and press build, and then select what you want. It's only a couple buttons."
  - **This replaces 3 December's take-apart loop** ("the system or the loop that I want to use for all deconstruction and moving for any item": materials in a heap, a new stake, carry them over). It keeps 6 December's "only the storm breaks things".
  - **So:** nothing built gives its materials back, ever. A built thing is lifted by the number of people it needs (one, two, or the whole tribe for the shelter); the first to grab steers; it is set down with the same green and red marker a new build is placed with, on a legal spot only.
  - **Still to settle:** how many people each thing takes; whether what is on a table or in a rack rides along; whether the trail torch and the containers (carried by one today) stay as they are.
- 2026-12-07: **The raft is carried by one; and numbers are tuned for flavour (Tom, by voice, 04:29). NOT BUILT.**
  - Shown Claude's list of how many people it takes to carry each thing (one: trail torch, rack, chair; two: bench, torch stand, table, raft; the whole tribe: shelter): "It's an interesting thought, to have two people have to use the raft. I was thinking one person." "I was thinking one person to carry it." Told that breaks the pattern (a 24-bamboo table takes two), asked if the raft is the one exception, carried by one: "Yes."
  - **How to read the patterns:** "Sometimes in Magic the Gathering, the creature has power and toughness. And sometimes the toughness is high and the power is high, and sometimes the toughness is low and the power is high ... These numbers can be tweaked to tune for flavor. And it doesn't always have to be a rule that just because the power is high, the toughness has to be high." *(So a thing's cost, its points and how many carry it are three dials, set one by one for what the thing is. Claude still says when a number breaks a pattern, as asked; breaking one is allowed.)*
  - He went on: "And that should be all of our numbers." "The raft is carried by one person, and it still costs a lot, and that's the part of the flavor."
  - The rest of the list (rack and chair one, bench, torch stand and table two, shelter the whole tribe) he did not speak to; the table at two and the shelter at the whole tribe are his from before.
- 2026-12-07: **How many people carry each thing: settled (Tom, by voice, 04:30).** "The list that you gave me looks fine." With the raft changed to one: **one person** for the trail torch, the firewood rack, the chair and the raft; **two** for the bench, the torch stand and the table; **the whole tribe** for the shelter. (Sacks, crates and baskets stay one person; what is on a table or in a rack rides along: Claude's two assumptions, said to him with the list.)
- 2026-12-07: **The tribal torch goes home (Tom, by voice, 04:30).** Asked whether the torch goes home with the player after every Tribal (since 4 December it stayed at Tribal: "you walk out without it"): "Yes, the player is going to be responsible for their torch. It goes home with them after every tribal. but it goes out when they get back to camp." **This replaces 4 December's torch staying at Tribal, and the earlier line tonight that it is out as you leave Tribal: it burns on the way home and is out once you are back at camp.**
- 2026-12-07: **The tribal torch goes out as it leaves the set (Tom, by voice, 04:31).** "Yeah, tribal torch goes out as soon as they exit the set. Even though this is all done in an automated way with the event, with the host." **This settles it against the line just above ("it goes out when they get back to camp"): it burns only on the Tribal set.** It still goes home with its player, unlit.
- 2026-12-07: **The tribal torch by hand, and the torch stand: BUILT.**
  - **Hands only:** a tribal torch will not go in a backpack ("A TORCH IS CARRIED BY HAND"). The rule that a lit torch went out in the backpack is gone. One the host gives, or one handed back at Tribal while your hands were full, comes to hand the moment they are free.
  - **Lit only on the Tribal set:** lit at Tribal's fire as before; it goes out as you leave the set ("YOUR TORCH IS OUT"); a camp fire will not light it ("IT LIGHTS AT TRIBAL"). So it never lights the map.
  - **It goes home with its player, as it already did.** *(Claude's correction: earlier tonight Claude told Tom that since 4 December the torch stayed at Tribal. That was wrong. Only a snuffed torch stays there; a player the host lets go has always had their torch back in their hands.)*
  - **The torch stand:** in the Build list, 12 bamboo, holds 6, tribal torches only. A with your torch in your hands puts it in; A with empty hands takes your own out; nobody takes another's. It shows a torch for each one in it. A torch can still be set down on the ground. The host's card for it lists whose are in it.
- 2026-12-07: **More from the call (Tom, by voice, 04:32 to 04:34). NOT BUILT.**
  - **The well is inside the camp's bounds** (as built): "Inside the camp bounds, yes, so the other tribe can't get it. And when they merge to all be in the same camp ... they can all get it. So each well is contained by its bounds."
  - **The shuffle, for now, happens once at Begin:** asked for "an option in settings to reshuffle each camp as need be, if the host desires", then: "I think that we should definitely consider a shuffle mechanic, but in the meantime, let's just have the map shuffle once to generate when you press begin season and let's not worry about it, but make a note that this is something that we want to address later."
  - **Computer players drink, and should play smarter:** "Yes, they should drink and score water the same way. They should have their thinking and their little computer brains updated and if possible, could we make them a little smarter and more intelligent to make the game a little more fun, like kind of a game of risk being played on its own."
- 2026-12-07: **Building points: BUILT (Tom: "Go").**
  - **The ladder** ("a one two three ladder feels good for now"): trail torch 1, firewood rack 1, torch stand 2, table 2. Waiting for when they can be built: chair 1, bench 2, raft 3, shelter 3. The number sits beside each thing's cost in the Build list (`BUILDS.pts` in `data.js`), one place.
  - **One of each kind counts**, standing inside the tribe's own camp. A second table adds nothing. A site not finished scores nothing. A thing outside any camp scores for nobody. A trail torch counts planted in camp, lit or not, and not while it is in somebody's hands.
  - **Flat, not a rate.** The points are in the tribe's total for as long as the thing stands there; gone (a storm, or carried out of camp), they go; back, they come back.
  - **On the host's score:** a new Camp row between Fire and Sleep, showing the points and how many kinds; the feed says "Table built +2" once. *(The row, its hut picture and its place are Claude's.)*
  - **Settled (Tom, 2026-12-07, 05:07, by voice): the floor.** "the points for having something built are just there as the new floor for the camp." So they are not earned and spent: whatever stands built is the lowest a camp's score can sit. Today they add into the running total; when the weekly reset is built, a camp restarts from its floor, not from zero.
- 2026-12-07: **The backpack is nine slots, one thing in each (Tom, by voice, 05:17). BUILT the same morning.**
  - **As built:** the backpack view is a 3 by 3 grid, one picture a square, no counts. The HAND is its own square beside the grid; the backpack opens on it when you hold something, and A puts it away if a slot is free ("BACKPACK FULL" if not). A gift from the host always goes in: past nine it shows as a further square (scroll down), and the room is back to nine once the backpack is. A on the canteen asks DRINK, TAKE OUT; on the map OPEN, TAKE OUT. Out of the backpack they are held and set down like anything; set down, only their owner can pick them up ("THAT IS NAME'S CANTEEN."). In the hands, A drinks from a full canteen and opens the map; a well fills a canteen held in the hands. Without the map in the backpack or the hands there is no map to open.
  - **Claude's, to check:** the canteen and the map cannot go on a table or in a container (anyone can take from those, which would get round "can't be picked up or moved by another player"). A container in the hands is too big to swap: it still says HANDS FULL. Things that come to you without being picked up (food out of the pot, a fish on the spear, a tool back from the fire) still go in past nine, as further squares.
  - "A backpack will be three rows of three, nine slots, and only one item per slot. And the canteen and the map are items just like any other. And they can be dropped and picked up by the player. But they're smart items that can't be picked up or moved by another player."
  - **Why:** "we don't want the backpack to carry too much and be overpowered and be abusable. but we also wanted to carry enough to make it worthwhile." One per slot matches the crate. "that still gives you the option to put nine bamboo in your backpack if you want to leave your map and your canteen at camp."
  - **This replaces** the limits of 6 wood, 6 bamboo and 6 of each food (6 and 7 December), and the scrolling grid of 12 squares. No special food rule is needed: the most food a pack holds is 9.
  - **What it does to the numbers** *(Claude's sums)*: with the canteen and the map in, 7 slots are free, so a table (24 bamboo) is 4 trips and a shelter (72 bamboo, 24 fronds) is 14; with both left at camp, 9 a trip. A machete, an idol or a note each costs a slot, so tools want to live on the table.
  - Tools taking slots is wanted: "you would want to be keeping the flint on the table and the machete on the table most of the time so that everyone has access to it."
  - **The hand is a tenth spot (Tom, 05:18, by voice).** "The hand would be a 10th spot because the hand is ... its own thing. Because it's something that you can put something in that's on the ground into your hand without interacting with your backpack inventory. But if something's in your hand already, then you wouldn't be able to put something in your hand until you dropped it."
  - **The host's gift to a full backpack: an extra slot (Tom, 05:23, by voice).** "Let's put a secret 10th slot. that the host can add something in. Or any other slot. So how about the host can just put something in there and it will be an extra slot until they remove it and then their backpack will go back to the nine slots." **Confirmed (Tom, 06:53): "Something a player finds is not a gift. And the gift will get a new slot in the backpack if all the slots are filled."** *(The detail, Claude's: the gift takes a free slot when there is one; with none free it makes one more slot, which goes away as soon as that thing leaves it. Nothing else can be put in the extra slot. Two gifts to a full backpack make two. A find is not a gift: it goes by the hand and the straight swap.)*
  - **Full hands, picking up (Tom, 05:20, by voice; a lean: "Maybe").** "having it move into the backpack whenever it can is good, and then once it's full, the cycle will just start going and moving it to the ground. And if it's something that you pick up that can't go in your backpack, there needs to be a way to handle that too." **Settled (Tom, 05:22): the straight swap.** "A straight swap is exactly how I imagined it." With room in the backpack the held thing slips in; when it cannot (the backpack is full, or it is a hands-only thing like a torch) it is set down on the spot the new thing came from. **No words on screen for it** ("No short message." "The icons will speak for themselves too.").
- 2026-12-07: **The torches redrawn: BUILT (Tom, by voice, 05:24).** "I want a redone art pass on the torches ... we have a green torch and a brown torch i'm not really sure what the difference is between them but they don't look like bamboo at all."
  - Both are now bamboo you can read: a pale cane with a lit side, a shaded side and dark rings at the joints, where before each was a thin dark post.
  - **Tribal torch:** tall, dried yellow bamboo, a bound husk head. **Trail torch:** shorter, green bamboo, a frond fanned out at its tip. Lit, each burns from its head; snuffed, the tribal torch's head is burnt black with a thread of smoke.
  - The backpack icons, the torch behind a stump at Tribal and the torches in a torch stand are yellow bamboo too. *(The drawings are Claude's; drawn in code.)*
- 2026-12-07: **Computer players: a mix of play styles, and which brain (Tom, by voice, 05:26). NOT BUILT.**
  - "what matters most to me is a bit of a balance of play styles for different types of players ... the whole tribe doesn't have to play one way ... a unique play style on every single tribe ... just to see sort of what these combinations of efforts look like." So each computer player gets its own style, and each tribe a different mix.
  - He asked for "a research pass ... what type of computer player brain is the best method ... simple and stays low on data but is also very effective."
  - **The research (Claude, 7 Dec):** the four usual brains are fixed states, behaviour trees, planners, and needs-and-scores (called utility AI; it is how The Sims works). Needs-and-scores fits best: each player has a few needs, every possible job gets a score from how much it helps those needs, and they do one of the top scorers. A personality is only a handful of numbers that tilt the scores, so a play style costs almost no data. The Sims picks at random among the top scorers so they do not all act alike, and adds a few points for the job already in hand so they do not flip back and forth.
  - **Settled (Tom, 05:38, by voice): "Yes, let's go with that."** Needs-and-scores, with six weights a player (food, water, fire, building, exploring, company). Styles are just weight sets, for example Provider, Fire keeper, Builder, Explorer, Talker, Loafer.
- 2026-12-07: **The storm: the host chooses what it breaks (Tom, by voice, 06:54). NOT BUILT.** "Let's have a option for what it breaks. But by default, it will break everything." *(Claude's reading, to confirm: "everything" is everything that can break, the furniture and the shelter. Torches still only go out and are relit, as he said earlier on 7 December: "I don't want it to break a torch. I just want it to put the torch out"; and a trail torch "can't be destroyed".)*
  - **For now (Tom, 06:55, a minute later):** "let's right now make the storm only break the shelter and put the fire out." "And break the chairs." "and the bench." "Torches go out, but they don't get destroyed." So today's list: the shelter, the chairs and the bench break; the fire and the torches go out; the table, the firewood rack and the torch stand stand. The host's option for what breaks comes with it.
  - **Broken, not gone (Tom, 06:56 to 06:58, by voice).** "having it just be broken and needing repaired, not breaking apart and having all the resources either wasted or reappear." It stays where it stood, as a wreck. **Repair costs half of what it cost to build, rounded up** ("Half the original amount sounds right"; "Yes, rounding up is a good rule"). "A wreck shelter gives no points while it's broken. The points start again or come back once it's repaired." *(Claude's sums: shelter 36 bamboo and 12 fronds; bench 6 bamboo; chair 3 bamboo.)*
  - **Where it hits (Tom, 06:58):** "Every camp at once."
  - **How long (Tom, 06:59):** "I think I want the storm and the rain to just last as long as the host turns them on for." The host turns it on and turns it off; no timer.
  - **No fire in a storm (Tom, 06:59):** "If you were to try to light a fire while the storm is going, it wouldn't let you because it would just keep blowing out in reality. So no fires being lit during a storm."
  - **Tribal Council (Tom, 06:59):** untouched by a storm. *(The call's transcript wrote "Travel is untouched"; the question he was answering was whether a storm puts out the torches on the Tribal set.)*
  - **How it shows (Tom, 07:01):** "No text. Just the rain instead of coming down will maybe come ... sideways a little bit at an angle show wind and the items can have ... violent blowing animations." And: "The furniture that breaks in the storm. like the shelter should have a little bit of a wiggle animation and then a bit of a crumble collapsed state."
  - **A wreck cannot be carried (Tom):** "You cannot carry a wreck. You have to repair it first."
  - **No mending in a storm (Tom, 07:00):** "No rebuilding during the storm. No fixing. You have to sit it out."
  - **A per-item setting (Tom, 06:56):** "since ... our items are fairly intelligent, that can be a per item setting." *(Claude's reading: each kind has its own default, and the host can flip it on any single placed thing, alongside its other smart-item settings.)*
  - **How it will be marked** *(Claude's, answering "How does our item system work with destructible items?")*: nothing in the game can be broken today. Each buildable thing has one line in the Build list (`BUILDS` in `data.js`) with its cost and its points; whether a storm breaks it goes on the same line, so there is one place to turn it. The shelter, the chair and the bench cannot be built yet, so until they can, a storm only puts fires and torches out.
- 2026-12-07: **More from the call (Tom, by voice, about 07:00 to 07:40). NOT BUILT unless it says so.**
  - **Computer players' styles:** the six (Provider, Fire keeper, Builder, Explorer, Talker, Loafer) are fine "As long as you think that that covers all the mechanics of our game and we have enough tunability within them ... Can you just double check?" *(The check, Claude, same morning. Today the computer players do two things: eat, and fetch wood for the fire. Against the game's mechanics the six dials cover food, water, fire, building, exploring (trail torches, flint rock, turning rocks, idols) and company. NOT covered: SLEEP (a score row, not built yet: wants a seventh dial, rest, when it is); and how TRIBE-MINDED they are (put tools back and stock the table and containers, or keep things in their own backpack: wants an eighth dial). Outside the dials altogether, to decide when they are built: how they VOTE at Tribal and how they play CHALLENGES. Tunability: besides the dials, three numbers a player: how lazy (how long before they stir: there is one such number today, shared by all), how fickle (how many of the top scorers they pick among), and how stubborn (the bonus for the job in hand). Proposed: eight dials and those three numbers.)* The host can see each one's style: "a setting in the settings tab specifically. Where would you propose that this goes, and how ... would it look?" *(Owed: a picture of it on the real screen.)*
  - **The map and other people's torches: nothing changes.** Any lit, planted torch inside the map's own zoomed-out view shows; one far across the island is simply off the sheet "until we do add a scrolling feature". The older idea, that a torch counts for you only once you have seen it, is dropped.
  - **Reshuffle:** the host gets a button to re-roll where the resources are, only before Begin. "I agree, but where would this button go to reroll?" *(Claude's proposal: beside Begin in Settings. Owed: a picture.)*
  - **The host's Clear board password box is jumpy: to fix.** "The password should be kept, but the jumpiness needs to be fixed." "When you press into the password box, it ... moves the screen up to put the keyboard in ... but then you can't even see where you're typing." "every time you type a key, it makes the whole screen like flicker and blink."
  - **The wells move to the back of camp.** "I feel like the well isn't far enough out ... the well needs to be maybe at the actual back boundary of the map. for each camp location." He walked it: "it took like not even five seconds. So let's just put them all the way back with a path going to them. and see how that looks." "make sure that it is central to the map and all the way back." The paths: "pretty good. They were just a little thick" and, asked, "Yes, a bit thinner." **This replaces the 40 metre rule of 6 December.**
  - **Challenges: the tile hunt first.** "that tile hunt is going to be modeled after the game where a one player is the eyes and everyone else is blindfolded and they have to go and collect the tiles and the person who can see will tell everybody what order they need to put their tile in and so the numbers on the tiles will not be shown for those who are playing in the field and then one player can see the numbers while they're on their perch that would be their perch view". He will tell it again in full when it is time to build.
- 2026-12-07: **The wells at the back of camp, and the password box: BUILT.**
  - **Wells:** each camp's well now stands where the camp's own bounds end, going back from the beach and leaning toward the middle of the bounds, two tiles in from the edge. From the beach in a straight line: Tavua NE 53 tiles, Tavua SE 54, Tavua South 70, Monu 67, Monuriki 87 (they were 20 to 26). At the pace Tom timed (20 tiles in about five seconds) that is about 13 to 22 seconds each way. The path is one tile wide, in an S, with a corner tile wherever it steps sideways so it can be walked. *(The two tiles in, the lean and the S are Claude's. A season already begun keeps its old well until the board is cleared and begun again.)*
  - **The Clear board password box:** the capitals are drawn by the page, so the box is no longer rewritten at every key; its letters are 16px, so a phone does not zoom in on it; once the keyboard is up the box is scrolled into view; and the sheet no longer moves each time the keyboard changes height by a little. *(Not tried on a real phone: Tom to check.)*
- 2026-12-07: **The list from the call of 08:00 to 09:04 (Tom, by voice, then pasted at 09:05: "Log these in DESIGN.md in my words, then build").** What is built says so; the rest waits.
  - **Storm.** "Tribal council will be like a little safe area from storms. It'll look warm. and inviting ... we can always change it to be ice age or anything we want in the future."
  - **Computer players.** Eight dials (food, water, fire, building, exploring, company, rest, tribe-minded) and three numbers each (lazy, fickle, stubborn): "Yes, those dials would be good to have." "I want computer players to be its own card ... it's an extra thing that should be a very small setting at the very very bottom ... only needed for testing." The "Show their play styles" tick box lives in that card, "by default unchecked" and "grayed out when you have it set to off"; on, one small word under each computer player's name in Tribes, for the host only.
  - **Settings, the pinned bottom row.** "Can you make the begin season button never move, just ... stay where it is?" "And the clear buttons too." Two things at a time ("the way you said it with two and two is what I want"): before Begin, Reshuffle and Begin the season; after, Clear and the password box. "if clear ever is needed [before Begin], then we can add it as a third button." The password box is always there ("I wish that the box would just appear"; "the button for clear can be to the left, and then the box to type in could just be to the right"), and "when you type in the password, that's when ... the button will light up that you can press it." **The password fix of this morning did not hold on his phone:** "it still bumps things a little bit because it's putting the password box under the clearboard button"; "the password typing box is still ... behind the keyboard"; "it still blinks when I type." A mock-up first.
  - **Wells: they stay.** "Those well locations look actually pretty good to me right now ... fairly straight with a little bit of curve ... fairly long ... fairly central ... it's just can be a bit of a little walk and that makes it feel a little more real."
  - **Backpack rules.** The canteen and the map stay barred from tables and containers ("Let's bar it"). A container in the hands swaps like a torch, without words ("Let's follow the same rule. Let's do the swap"; "I don't want the messages for sure"); where its spot cannot take it, nothing happens. Only the host's gift gets an extra square: food from the pot, a caught fish and the like need a free square or a free hand ("that breaks the rule about the tenth square being only for a gift from the host"); with both full, "Nothing happens."
  - **Backpack layout.** Nine squares stay (twelve was weighed and dropped). "the mat leave it in its spot." The canteen gets a pocket "like how backpacks have a little water bottle spot", and "I want the map in its own pocket above the canteen", under the hand, so all nine squares are free. The avatar builder goes inside MORE ("that button we can add the avatar builder to"). "can we just do a bit of a space filling ... exercise": Build "more narrow and wider", the others "a little more narrow"; "I do like that everything is big." Build's picture: "let's go hammer and ruler." Set pack down's: the real backpack with a down arrow onto a ground line ("the icon doesn't look like the actual backpack"; "It's going to be cramped, but do your best"). A mock-up first.
  - **Torches.** Of the old drawings: "the first group of four torches. look really good." "the two on the left are taller": "never change the length of the handle. So the flame is always on top." "the player gets to customize the pixels for the handle" and "The topper will also be customizable by the player. They can color their torch however they want, the top and the handle." "part of the game can be designing your own tribal torch." Until designed, "it can just start as the generic one." The trail torch "should match exactly the tribal torch. The only difference being color"; "It can still have the green bamboo look", made to stand out with "a darker green outline ... or ... a yellow outline and a green inside ... We can experiment when we do an art pass." No torch on the map: "the torch is going to be something that the player has to keep track of. And if they lose it, then they got to ask the host to go find it for them." **This replaces the redraw of 05:24 the same morning.**
  - **BUILT from this list, the same morning:** the two torches redrawn slim (one shape; the flame stands on the top and the handle is the same drawing lit or cold; the tribal torch dark with brown bands, the trail torch green with yellow joints); a container in the hands swaps without words; "HANDS FULL" is no longer said anywhere; what you earn (food out of the pot, a fish on the spear, a grub, the pot off the fire) takes a free square, then a free hand, and with neither nothing happens (what does not fit stays in the pot). **NOT BUILT:** the player's own colours on a torch; the pockets and the rest of the backpack layout and the Settings bottom row (mock-ups sent first, as asked); the computer players' card, dials and styles; the avatar builder inside MORE.
  - **Art (preliminary).** "potentially adding more colors and shades. Because I noticed that the bamboo will fall on the grass and then it's the same color green." Stronger outlines: "I wouldn't worry about [them] ... if you have too many outlines, then things start looking like very blocky and thick"; "our outlining that we have is pretty good." "we can do more art passes later."
- 2026-12-07: **The backpack's new layout: BUILT (Tom saw the mock-up; by voice, 09:27 to 09:29).**
  - **The paintbrush.** Of the three-dot button: "I want the three dot button to be a little color wheel", "Because ... that's where we're gonna put the editor for your character. And for your torch." Then, asked what would look better at that size: "Let's do paintbrush." And of the first drawing (typed, 09:36): "The paintbrush needs to be vertical and more paintbrush looking, kind of like how the hammer and the ruler are." So it stands upright, paint on its bristles, with three dabs of colour beside it.
  - **What it opens.** Of the old game menu: "that menu for the game, I think, is only for development ... a lot of that is just development stuff that won't be needed." The list Claude proposed (sound, arrange buttons, reset this game last; the character and the torch editors when they exist) and his answer: "Let's make that work." The old menu (set map, boat, story menu, save, and the engine's own rows) now shows only on the host's own game, or with `?dev=1` in the address.
  - **As built:** nine squares; beside them one column: the HAND, the map's pocket, the canteen's pocket. Neither takes a square, and each goes home to its pocket whether or not the nine are full. Four buttons the height of the grid: the schedule, BUILD (a hammer and a ruler), SET PACK DOWN (the backpack as the console draws it, an arrow, the ground), and the paintbrush (named MAKE IT YOURS on the bottom line: Claude's words). The mat stays in its bar.
  - **Not built:** the character editor and the torch editor inside the paintbrush.
- 2026-12-07: **The list from the call of 09:53 to 10:37 (Tom, by voice, then pasted at 10:37: "Log in DESIGN.md in my words, then build").** What is built says so in a later entry; the rest waits. A progress page with a bar for each item is kept as it is built ("Build me a progress page with its own link ... a loading bar showing how far it has got ... and small screenshots along the way").
  - **Backpack.** The paintbrush's name: "make it yours should be edit". Its drawing: "It needs to have the bristles. The handle look okay ... look less like ... a lollipop with a wrapper"; "instead of that little bar, make that a tiny little color paint palette with paint dots on it", then "We may just want to use the paintbrush, so just make the best paintbrush you can and it might just end up being a paintbrush only." "Found notes stay as squares in the backpack like idols." The nine stay: a player with many idols and advantages "not being able to transport very much ... maybe that's the point because that means that they need to start relying more on baskets and other things."
  - **Settings, the bottom row.** "That's looking right." "The clear button needs to say clear board." A slide lock was weighed and dropped: "let's leave the password because maybe this is going to end up being the same view that the crew uses, and the host might not want the crew to know how to do it." "Host is fine for now. If we need to be able to change it, we can do that later."
  - **Settings, the Players tab.** "I want it to start with nothing and then have a plus button to add these lines": the tribes showing, "the beach where that tribe would go", and "press the plus and then a player line comes in and then you edit it. But if you were to add plus plus plus plus plus, then it would come in like how it is right now with player 1, player 2, player 3". "we can fine tune how the lines actually work with the player name, the real name, and the Discord, and then the remove button." **The computer players move here:** "ripped it out and transplanted it over to the players tab ... a quick [button] to just quickly populate six ... computer players all at once and then you can go into each one of those players and look individually at their tuning and adjust it as you wish." "six per tribe"; a button, not a tick box ("you're right it would be a button"); it tops a tribe up to six ("The topping off plan is correct"); and "this adds the flexibility of being able to potentially add a computer player with a actual cast of real players." **This replaces the morning's small card at the bottom of Settings.**
  - **Removing a player.** "If there's a computer player ... it has to be able to be removed just the same." A Fortnite burst of loot was weighed and dropped: "let's forget about the Fortnite burst altogether. and make it clean, one rule for eliminating a player. regardless of the situation." Everything they hold leaves with them. "But if they try to take like ... a machete or a shared item with them, something needs to block that."
  - **Shared tools go home.** To the tribe's crate was weighed ("There's always going to be a crate, right?") and dropped, because a crate can be carried off: "let's just go with the beach as the home for everything ... make sure that the beach only sends things to a very specific ... clearing which is sort of what ... players will know as kind of their main beach, like where they get picked up by the boats." The same when the holder leaves the game (the 30 seconds of 3 December). *(Claude's: "shared" is the tools a tribe started with and anything the host marks as the tribe's; a taken tile sends it to the nearest free sand.)*
  - **The host placing things.** "the host. should be able to place a tool on the ground wherever they want. Or into a crate, even if it's full, because the same way they can do it in a backpack. It'll just add a spot. But as soon as somebody removes from it, then that means that that spot can't come back." And the tool rack: "Get rid of it. Like the rack, I think we just need to get rid of that idea altogether. I don't like it." (The firewood rack players build stays.)
  - **Sizes.** The crate stays at four ("let's keep it at four"); the table at twelve for now, to look at again once played.
  - **The journal, found again.** Asked whether notes had been replaced by the journal: the log has the journal replacing Messages (3 December), not the papers found on the island. The journal leaves with its player like the other owned things.
  - **An idea for later, not to build: twine.** "That could be a good use for a new item that we can call twine." From coconut ("the flavor suggests that it should come from coconut. And that can give our coconuts another economy reason because we might be loading up fronds a little too much"), "more than one coconut per twine": "three coconut per twine". Reusable. First use: a bundle of six bamboo carried in the hands. *(Claude's sums: a camp has 24 palms of 3 coconuts, 72 in a season, so 24 twine at most; the husk comes from a coconut already eaten.)*
- 2026-12-07: **Built from the 09:53 list: the paintbrush.** The button is named EDIT. The brush is a flat head of six bristle strands, ragged at the tip with wet paint on their ends, a metal band and a short handle; beside it a small palette with three dabs and a thumb hole. *(The palette read well enough to keep: Claude's call, to be checked by Tom. One number in `data.js`, `PV.palette`, takes it away.)*
- 2026-12-07: **Built from the 09:53 list: the pinned row in Settings.**
  - Once the season has begun the row is **Clear board** (left) and its **password box** (right), always there, so nothing moves. Clear board is grey until the box reads HOST; then it lights and one press clears. Before the season the row is **Begin the season**; if the board has something on it before Begin, the Clear board row sits just above Begin.
  - The typing trouble on a phone, tried again: the row is not drawn again while you type; the letters are 16px; the row is the foot of the sheet, which rides above the keyboard; and while typing the page is held from sliding. *(Not tried on a real phone here: Tom to check. If it still blinks, the next thing to try is the page's own letter buttons, with no phone keyboard at all.)*
  - **Claude's, to check:** END THE SEASON moved out of the pinned row to the end of the list above it, since the row is now Clear board's. **Not built: Reshuffle.** The button waits for the shuffle itself (resources placed anew at Begin), which is its own piece of work; a button that did nothing would be worse than none.
- 2026-12-07: **Built from the 09:53 list: no tool rack, the tools go home, out of the game, the host's extra spot.**
  - **The tool rack is gone.** A tool is a thing like any other. The host's Items no longer has "Smart item"; a tool is placed on the ground (or hidden in something) like anything else. An old season's racks are taken away the first time it is opened: a tool at home on one lies on the ground where the rack stood; a pot that was on a fire stays on it.
  - **The flint is kept** *(Claude's, because the rack was what made the tribe's flint last)*: the flint a tribe has lights any number of fires. Only the FLINT ROCK is spent by one fire, as Tom set it.
  - **Tom settled the flint, 7 Dec 12:06, by voice:** "a flint rock is a one time use thing that sparks a fire. And if once you use it, it will spawn back out into the wilderness of the camp. And you have to go find it again. And it can be held on to, but it's always used up. And the flint that you win is a tool that you get in from the gear and that you can win or be given and that will light a fire every time even if the fire goes out." So a flint, won or given, never runs out; the older line about a loose flint working once is dropped. This is how the game plays now; nothing to build. And: "a host could give a flint rock because that's an item it could give them and it would be a one-time use so a host could do that." The flint rock is in the host's Add list already.
  - **The tools go home.** Shared tools are the machete, the pot, the flint and the fishing spear *(Claude's list; marking other things as the tribe's is not built)*. Each game tells the host's page which of them it carries. When their holder has been gone 30 seconds, or is out of the game, the host's page lays them on the sand at the tribe's landing (the landing tile, or the nearest free ground within four steps), one to a tile, and the game drops them from its backpack the next time it is there.
  - **Out of the game** (voted out at Tribal today; the Remove button comes with the Players tab): everything the player holds leaves with them: food, materials, idols, advantages, notes, what is in their hands, their map, canteen, torch, mat and a backpack set down. Nothing is scattered.
  - **The host can go one past full**: adding to a full crate, sack or basket from the host's card makes one more spot; a player's room is still counted from the container's own number, so once something is taken out the spot is gone. Sacks and baskets stay food only, for the host too.
- 2026-12-07: **Built from the 09:53 list: the Players tab and the computer players.**
  - **A new season has nobody in it.** The Players page shows each tribe with its beach. **+** adds one player line, open to be edited (player name, real name, Discord, Remove); pressed again it adds PLAYER 2, PLAYER 3, up to six a tribe. Begin the season is grey until somebody is in the cast.
  - **Computer players are marked as such** (a tribe can mix them with real players). **Fill with computer players** on a tribe tops it up to six, each with a style the tribe does not have yet, in an order of the tribe's own. Their line shows the style as a word. A player line added with + is a real player's: the computer does not play it. *(A season from before today has no marks: there the computer plays everyone nobody is playing, as it did.)*
  - **Their switch moved here** from the Season page: Use the island, Eat for free, Off.
  - **Each opens to its tuning:** eight dials (food, water, fire, building, exploring, company, rest, tribe-minded) and three numbers (lazy, fickle, stubborn), each 0 to 3, turned by a tap. Six styles are sets of them: Provider, Fire keeper, Builder, Explorer, Talker, Loafer; a player whose dials are changed is named for the style nearest to them. *(The numbers in each style are Claude's.)*
  - **What the dials do today, honestly:** the needs-and-scores brain is not built. The computer players still have only two jobs, eating and fetching wood. So three dials bite now: FOOD (3 eats before it is empty; 0 never goes for food), FIRE (3 feeds the fire sooner; 0 never fetches wood) and LAZY (how long they put eating off). The other eight are stored and shown and wait for the brain.
  - **Removing:** a computer player is removed like any other, before the season or during it. Removed during a season, a real player is put out of the game the one way: everything they hold leaves with them and the tribe's tools go home.
- 2026-12-07: **Answers at 12:06 to 12:15 (Tom, by voice). BUILT, except the computer players' votes, which wait for the brain.**
  - **A flint rock the host gives:** "a host could give a flint rock because that's an item it could give them and it would be a one-time use so a host could do that" "but the map can only have one spawn in". So a rock the host gives is its own thing in the code (`flintrock_g`, same name and picture): it is spent first, and no other turns up for it. The island's own rock still turns up again after each use, one a camp.
  - **Thirty seconds before a tool goes home:** "Thirty seconds is good." No longer Claude's number.
  - **End the season shares the pinned row:** "I want end the season to be in the same lower box as clear board and the password. Just share that space, don't change it." "It won't be tight ... Just don't change the size of it. Just fit them both equally in there." The row is three equal parts, 52 tall as before: End the season, Clear board, the password box. The first tap on End the season reads "Tap again to end". The empty box reads "All clear" *(Claude's words, to fit)*.
  - **The foot never scrolls:** "can you make it so that that little bottom piece doesn't scroll up? Because I can scroll and it scrolls up." The Settings list now scrolls in its own box and the foot sits outside it.
  - **Next build is the brain:** "The brain. Go with the brain."
  - **How computer players vote (for the brain):** a simple vote is fine "for now". "is there a way to incorporate the idea that some people value building a little more ... or kind of also randomize it a little bit ... even when it comes to the personalities of the characters and the combinations." "you could have a builder who also likes someone who is ... a food person ... just to make sure that you don't have a situation where people are just voting for the best version of themselves every time." "Same rule for real players when it comes to the computer players. If a computer player votes out a real player for whatever rule set they have, that's just funny." A view of it for the host: "as long as it is very clear and ... the user interface doesn't clash with what we already have"; "I like tapping it and being able to see all of them."
- 2026-12-07: **The computer players' brain: BUILT (Tom, by voice, 12:10 to 12:18).** "The brain. Go with the brain."
  - **Needs and scores.** Every job gets a need (how much it is called for now), weighed by the player's dial for it. A job is worth doing when need times dial reaches 1; of those, they take the highest. Stubborn leans to the job they did last, Fickle adds chance, Lazy stretches the wait between jobs, Tribe-minded weighs the jobs that serve the camp (the fire, building). An empty belly comes before everything else. *(All the numbers are Claude's: `BRAIN` in `crew.js`.)*
  - **All eight dials now do something:** food and fire as before; **water** (a walk to the camp's well, about every 6 hours at an ordinary dial); **exploring** (a walk 20 to 34 tiles out and back, about every 8 hours); **company** (a walk to a tribemate to stand with them, about every 4 hours); **rest** (a long sit at camp, about every 6 hours); **building**; **tribe-minded**. A dial at 0 never; at 3, three times as often.
  - **They build:** "I think the computer players should build if they feel inclined to." They help with any site of the tribe's that still wants bamboo, or start the next thing the camp lacks: a firewood rack, then a torch stand, then a table, one of each *(Claude's list and order: the things that need only bamboo)*. They cut the bamboo from the stands round camp, six canes a trip, by the island's own count.
  - **By the beach:** "Maybe the computer players can attempt to build as much around the beach as they can if there's an industry standard way of doing that." "integrate that as part of the system of how the tribe computer people will build so that we don't end up with tables out in no man's land." A site goes on the nearest open sand or grass to the tribe's landing, within 9 tiles, a step clear of every other thing and off the paths.
  - **What each one values in the others** (Tom's words are in the 12:06 entry above): six things a tribemate can be seen doing (food, water, fire, building, exploring, company), each valued 0 to 3, rolled at random for every computer player; one time in two the thing they do most themselves is valued one more. **The vote:** each computer player votes for whoever at Tribal does least of what it values, measured against whoever there does most of each thing. Real players are measured the same way: their game counts food found, wood on the fire, bamboo into builds and canteens filled; the host's page counts time out past camp and time beside a tribemate. With nothing done by anyone yet, the vote is a name at random.
  - **The view:** open a computer player on the Players tab; under its dials is "Values in others", six rows that read and tap like the dials.
  - **Not in it yet:** thirst (they walk to the well but have no thirst of their own), trail torches (they need a frond and a machete), the storm, bonds between players.
- 2026-12-07: **Computer players, more (Tom, by voice, 13:51 to 13:52). BUILT, except the rule's backlog.**
  - **A RULE: computer players do everything a real player can.** "Yes, I want computer players to simulate every mechanic that is available for real players. And that should be a rule." So every mechanic built for players from now on comes with the computer players' way of doing it. **What they do not do yet** *(Claude's list, the backlog this rule makes)*: thirst and the canteen; cooking in the pot; fishing; cutting fronds; trail torches and tribal torches; carrying things, the backpack, crates and tables; the mat and sleep; the map; idols, notes and advantages; and they still light a fire without a flint, which a real player cannot.
  - **Rest:** asked whether the Rest dial should be greyed out until sleep is built: "That really doesn't matter to me. Once Rest is built and the computer players have it, then they're just gonna have it." So it stays as built: a long sit at camp for now, the mat and sleep when those are built for them.
  - **Rest is something they value in others too, but little:** "It becomes part of their value system, and also ... what they look for." "this ... all has to be balanced relative to everything else. Rest is still fairly low on the hierarchy of what's important in the game." "even in real life, nobody really cares that much how much other people sleep. That's a little bit nosy. But ... you can appreciate it if someone's getting good rest and performing well". Rest is a seventh thing valued in others, rolled 0 or 1 where the others are 0 to 3 *(Claude's size)*. A real player's rest is not counted until sleep is built.
  - **What it thinks of each tribemate** (agreed in the same call: an opinion of each tribemate, the way The Sims and RimWorld keep one; "it sounds like a cheap view, as long as it is very clear and ... doesn't clash with what we already have"; "I like tapping it and being able to see all of them. I just want you to be conscientious about this potential issue", the issue being nesting). Once the season runs, an opened computer player shows THINKS OF: one bar for each tribemate, nothing further to open. The shortest bar is red: who it would vote for today. Each also has a small like or dislike of each tribemate for no reason, half a point either way *(Claude's size)*, so with nothing done yet the votes still differ from player to player.
  - **A hidden power a computer player finds (an idol, an advantage). NOT BUILT; the way is settled.** "I would like for you to do whatever the industry standard would suggest we should do in a case where a computer player can find something that is like an advantage or power that's hidden, used later, and that requires judgment on how to use it." The standard way *(Claude's reading of it)* is a danger estimate against a nerve threshold: the holder keeps it secret and holds it; before each vote it estimates how much danger it is in from what it could fairly know (how the tribe thinks of it, with some error, and how few are left); it plays the power when the danger passes its own threshold, a cautious one early and a bold one late; and it always plays it at the last Tribal where it still works, rather than lose it. Finding one comes from exploring, by the same chance a player has at that spot. It waits on computer players being able to carry things.
  - **That system for hidden powers is the one:** "Great. That sounds like a great system ... it's the right system to add." (The danger estimate against a nerve threshold, above.) NOT BUILT.
  - **Computer players can steal, very rarely. NOT BUILT.** "they should be able to steal, but let's try to make that very rare because I think that stealing in real life probably would happen like once a season, if that." "or twice a season." "So that's how rare it has to be their propensity to steal. But they should all have it." "But better safe than sorry. Tune it to the safe so that it happens maybe like point nine times out of every ... season." So every computer player has the propensity, and it is tuned so that about 0.9 thefts happen in a whole season, all of them together. It waits on computer players being able to carry things.
  - **They play the ideal way.** "let's let the computer players play in at least an ideal way, not destroying things." So they never strip a palm of its last frond, never take apart what stands, never waste. (Today they cannot destroy anything.)
  - **What all this is for:** "we want computer players to be able to simulate the game for us in a useful way eventually. So, all of this is sort of leading toward useful data that we can farm. And I think that utilizing sort of our perfect world numbers is what we want to aim toward." **On the list: a way to simulate games** ("I do want that on the list. Good idea ... way to simulate games is perfect"): whole seasons played by computer players, fast, to read the numbers from. It is what the balance sweep should be run on.
- 2026-12-07: **Simulated seasons and challenges (Tom, by voice, 13:58 to 14:00). NOT BUILT; logged for the simulator.**
  - **Immunity is always decided by the challenge.** Tom floated camp life as part of the score, with a challenge as a share of it, then: "do you think once I do it, immunity should always be decided by the challenge? I think that's the right way to do it, just like the show." Camp life still tells, as on the show: a computer player who is fed, watered and rested does a little better in a challenge ("Yeah, let's put it down that way"). Real players play with their own skill.
  - **A fair way to simulate a challenge:** "we should come up with some sort of industry standard way to simulate the challenge. just ... for data purposes, something that's fair." The way sports simulators do it *(Claude's reading)*: each player's showing is their skill, nudged a little by their condition, plus a random swing the same size for everyone; a tribe's result is the average of its members; the best tribe wins; every run can be replayed exactly from its seed.
  - **A challenge skill number** on each computer player, rolled when it is made, shown and changed with its dials: "Yes, having a skill number would be great. Would that number be tunable?" Yes.
  - **A simulated season runs to the end, as the show does:** the tribes merge, the votes go on to a final three, and the jury (the voted out) picks the winner by what they think of each. Merge point and jury size are host settings with the show's defaults. Tom: "what's nice about that is that the other tribes are going to also have different personality types and different value characters. So you never really know how the merge is going to end up dealing with a player who ends up meeting a new friend."
  - **Thirst for computer players** follows from the rule (asked if they should have the same thirst and need a canteen: "Yes, I want computer players to simulate every mechanic that is available for real players").
  - **Fronds:** a computer player never cuts a palm's last frond (from "play in at least an ideal way, not destroying things").
- 2026-12-07: **Computer players' thirst and canteen: BUILT** (the first gap under the rule "simulate every mechanic that is available for real players"). Their thirst is the game's own: the same six-hour drain, the same levels, the same points an hour, counted on the tribe's Water score as a player's is. Each has a canteen, empty at first. Thirsty with a full canteen, they drink where they stand. Thirsty with an empty one, they walk to the camp's well, drink there and leave with it full (what a player who knows the game does), so one walk is two drinks. The Water dial decides how thirsty they get first: at 1 they go when EMPTY, at 2 when LOW, at 3 when MEDIUM, at 0 never *(Claude's numbers)*.
- 2026-12-07: **Computer players, from the call at about 14:00 to 14:20 (Tom, by voice). NOT BUILT unless a later entry says so.**
  - **Order:** "the definitely getting the mechanics worked out is number one. We were just going on a little side quest here." Carrying things and needing a flint come first; the simulator and the name mixer wait.
  - **A name mixer (side quest):** asked about real castaways' names and figures: "What would be fun is if you took a database of every survivor name and then used that as a name mixer. So it was never an actual name, but all the names would actually truly sound like survivor names."
  - **The tribe's tools always come back:** "I say we let them be fairly reasonable on average about using the machete. Just use it and then go put it back." He floated the less tribe-minded dropping it to go back on its own; told a dropped tool does not go home by itself: "We should make it so that ... the bots never hide the machete or leave it somewhere. I think that is the better way of doing it." So every computer player carries a tribe tool back after the job.
  - **Where they put what they gather: the Tribe-minded dial.** High: firewood on the rack, food in the sack or on the table, for everyone. Low: they keep more in their own backpack and eat from that first. Nobody hides or destroys anything, and tribemates notice who shares, which feeds the votes. "Yes."
  - **Rice:** "Best case scenario, they would ration it. But there can also be the other side to that where they eat it, not like gorge on it, but they definitely are always using it as their coconut replacement." Most eat what they can find first and cook rice only when there is nothing else; the less tribe-minded lean on the rice as their everyday food, without gorging *(the tie to the dial is Claude's)*.
  - **The flint rock:** "the computer players should ... on some level, help look for it, even if they barely help because they aren't really the fire type. But yes, if somebody is ... really into making fires, they're definitely going to be out hunting for it. whether or not they have ... the reward flint and they would find it and they would hold on to it or somebody else might find it who's even just a little bit fire orientated you never know who's going to actually run into it". Everyone looks a little, the fire-minded hunt hardest, even when the tribe has its flint; whoever finds it holds on to it.
  - **They live on while nobody is online:** "we'll let the computer players just live in there and be ... endless little tribe mate". The standard way *(Claude's reading)* is the catch-up idle games use: when the host's page opens, work out in one pass what they would have done in the gap. How the page handles a gap today is to be checked.
  - **Sleeping and sitting schedules:** "we'll ... just make sure that they have sleeping schedules and sitting schedules that mirror what human play would be on all spectrums of grinder to casual." So each computer player has hours it is up and about and hours it sleeps or sits, some like a grinder and some like a casual player.
- 2026-12-07: **Computer players and the flint: BUILT** (from the 14:00 call; the second gap under the rule).
  - **Only flint lights a fire, for them too.** They lit a cold pit by rubbing sticks until now, which no player can do. With no flint to hand they lay the sticks once, ready, and the pit waits.
  - **The tribe's flint is fetched and put back.** They take it from where it lies near camp (the ground, a table, a crate or a sack), fetch the wood, light the fire, and walk the flint back to the very place it was. If the job is cut short while they hold it, it goes to the tribe's landing, as tools do. They never keep it.
  - **The flint rock.** With the fire out and no flint, everyone goes looking, even one with no interest in fire; otherwise only the keenest on fire look (Fire dial 3). They do not know where it lies: each hunt is a walk to somewhere round the camp and a look about, and they come on it if it lies within 10 tiles of where they stand *(Claude's number)*. An explorer's walk can come on it the same way. Whoever finds it keeps it and lights the next cold fire with it; it is spent, and the island lays another in that camp, as for a player. A rock the host gave is spent first and brings no other.
  - **What they carry** starts here: a count of each thing, kept with the cast, as a player's is. Carrying food, wood and the other tools comes next.
- 2026-12-07: **Computer players share or keep: BUILT** (from the 14:00 call: the Tribe-minded dial and where gathered things go).
  - **Eating, in this order:** from their own backpack, where they stand; then what the tribe has put by (a coconut or a grub on a table or in a crate near camp); then the island, as before.
  - **One more for later.** At the palm, after eating, they take a second coconut if the palm has one. Tribe-minded (dial 2 or 3): it is carried to the tribe's table, or a crate with room. Not tribe-minded (0 or 1): it stays in their own backpack, two at most. Six coconuts put by is enough: nobody strips the palms to pile up more. Both coconuts count as food found, for the votes. *(The numbers are Claude's.)*
  - **The firewood rack.** The tribe-minded stock it, four sticks a trip: at dial 1 only an empty rack, at 2 one under half, at 3 one under two thirds, at 0 never. A low fire is fed from the rack first, and from the trees when the rack is bare.
  - **Not in it yet:** rice and the pot, the sack, the machete and fronds, and showing the host what a computer player carries.
- 2026-12-07: **Computer players cook rice: BUILT** (Tom's words on rice are in the 14:00 entry; on tying it to the Tribe-minded dial: "Tie it to the dial").
  - **By the pot's own rules.** A burning fire of the tribe's, the pot on it, rice from the sack, one canteen of water a portion, one portion for one player alone at the fire, the game's cooking time (five minutes on a low fire, faster on a hotter one), and cooked rice fills the belly to HALF HIGH (1.5), as it does a player's.
  - **What they do:** fill the canteen at the well if it is empty, take one portion from the sack, fetch the pot if it is not on the fire yet and put it on (it stays there: that is its place), put the rice and water in, stand by it, take it out cooked and eat it. It counts as food found.
  - **The dial:** the tribe-minded (2 or 3) ration it: rice only when there is nothing in their pack, nothing put by and nothing to be found. The others (0 or 1) cook rice before they would go to a palm: their everyday food, one portion a meal, no gorging.
  - **Never on a cold fire**, and never while someone else's food is in the pot. If the job is cut short with the pot in hand, the pot goes to the tribe's landing.
  - **Not in it yet:** cooking what they find (a grub or a fish is worth twice as much cooked), cooking for others, and fishing.
- 2026-12-07: **Computer players, from the call at about 15:44 (Tom, by voice). NOT BUILT.**
  - **Who the rice is cooked for: the Tribe-minded dial.** Asked whether a computer player cooks for the tribe (a pot, the servings left in it for anyone) or only what it will eat, with the tribe-minded cooking for everyone and the others for themselves: "Tie it to the dial." *(What is built today is each cooking one portion for itself; cooking for the tribe is owed. The pot's own rule limits it: one place in the pot for each person at the fire, three at most.)*
  - **Schedules: three types,** rolled at random for each computer player and changeable with its dials: a **grinder** (active most of the day, short breaks), a **regular** (a few sessions a day, asleep overnight), a **casual** (one or two short visits a day). "Yes, but make sure that the low, medium, and high setting makes sense with the economy and with what a real player would do." So the hours of each type are to be worked out against the food, water and fire economy and against how real players play, before they are set.
  - **Off its schedule, it is gone:** "they would be gone if they log off ... and they're not sitting or sleeping." Logged off means off the island, as a real player is; sitting or sleeping means still there to be seen.
  - **Sitting is only on a chair, a bench or a hammock:** "when I say sitting, I'm only talking about a chair or a bench. or a hammock". "It would be only once ... somebody builds a chair, then it's available to use for sitting." (As settled before for players.)
  - **Do not ask what is already settled.** Tom, when asked where they sit: "Why are you saying things like this? You're acting like this is the first time you've ever heard this." Before a question goes to Tom, the log is checked; only what is truly open is asked.
- 2026-12-07: **The tribe-minded cook for the tribe too: BUILT.** Asked how a lone computer player should cook for everyone, Tom: "Look it up. We already have a rule about it." and "Do you really not remember the rule we came up with to prevent one player from farming?" The rule is the pot's, of 2 December: one place in the pot for each person at the fire, up to three; alone, one thing at a time; "A lone cook can still stockpile for the tribe, only slower." So a tribe-minded computer player (dial 2 or 3) eats its own portion, then cooks one more, one at a time, and leaves it in the pot, cooked. The next of the tribe who is hungry takes it from the pot before looking anywhere but their own backpack ("Anyone at the fire can take cooked food out"), which frees the pot. Each portion still takes its own canteen of water and its own cooking time. More than one portion at once, with two or three at the fire, is not built.
- 2026-12-07: **A short rules sheet: `RULES.md` (Tom, by voice, 16:08).** "It might be a problem having such a long, complicated design log." Asked if he wanted a short sheet of only what stands today, grouped by topic, with this log kept as the history: "Yes. I want extreme compression." Made the same afternoon, newest entries first so a newer rule beats an older one. Read in full: 5 to 7 December and the rule entries of 2 to 4 December. Owed a second pass: the host page's screen details, the set research, and the concept sections from before 2 December. From now on a rule that changes is changed in `RULES.md` in the same piece of work as its log entry here.
- 2026-12-07: **`RULES.md`, the second pass (Tom, by voice, 16:27).** "Let's do the second pass. Let's just get this out of the way." "Remember, I want full compression." The rest of this page was gone through: the log before 5 December entry by entry (the longest entries by their first few hundred characters), the rulebook and "Open world, all in" in full, and "The morning drive" and the other sections from before 2 December by their bold lines. So a detail deep inside a long old entry could still be missing; the sheet is corrected whenever one turns up. About thirty lines were added to the sheet; its header no longer lists anything as owed.
- 2026-12-07: **Trail torches: how much they light, and what gets lit (Tom, by voice, 16:33 to 16:38). NOT BUILT; the reach is not settled.**
  - He asked for the sums: "how many ... torches would it take to make an entire map of your camp visible?" *(Claude's sums, from the real camps: a torch lights 5 tiles out, about 79 tiles of new ground each when spaced evenly. The working part of a camp, 36 tiles round the beach, is 2,800 to 3,100 tiles of land: about 36 to 40 torches. A whole camp inside its bounds is 27,000 to 59,000: about 340 to 750. A camp gives 48 fronds on day one without killing a palm, then about 12 a day.)*
  - **The well trail needs no torches:** "the well trail might not even need lanterns because they are already marked by being a trail."
  - **Torches should light more:** "maybe the answer is letting ... the trail torches illuminate more than what you have." Not double for its own sake: "It doesn't have to be double. Don't you think we could tune it to be better?" *(Claude's way: pick how many torches the working area should take and let that set the reach. Reach 6 about 27 torches, 7 about 20, 8 about 15, 9 about 12, 10 about 10. Claude's pick: 8. Tom has not said yes to a number.)*
  - **Only the working area is ever lit:** told the whole camp would take hundreds at any reach, and offered: the working area can be fully lit; beyond it torches mark trails and spots worth coming back to, and the map stays mostly dark: "I like the way that you're describing it because in real life, in a survivor game, you would never have so many torches to light the entire camp. It would just be your working area that you light."
- 2026-12-07: **Light reaches 8; computer players make trail torches: BUILT (Tom, by voice, 16:38 to 16:41).**
  - **Reach 8:** "I want the fifteen one." About 15 torches light a camp's working area. The camp fire: "Yes, it should match the torches." **This replaces the 5-tile reach ("one screen per torch").** *(Claude's flag, said to Tom: the map sheet is 19 tiles by 17, so one torch now nearly fills it when you stand by it; chaining from torch to torch matters as you walk away. To judge on his phone.)*
  - **Each computer player makes its share and stops:** "Didn't you say it was about two or three each?" then "Yes." Three with the Building dial at 3, two otherwise, none at 0.
  - **Where:** spaced evenly over the working area (36 tiles of the landing, inside the camp) so that their light just meets, the nearest unlit place first. None past the working area and none along the well trail.
  - **How, by the game's own steps:** the tribe's machete is fetched, one frond cut, the machete walked straight back to where it lay; one cane from a stand; the torch built where it will stand; then, if the camp fire burns, picked up, lit at it, carried back and planted lit. A torch left unlit is lit later by one who cares for building or for fire. Cut short with a torch in hand, they plant it where they stand.
  - **Fronds, by the Tribe-minded dial:** asked which dial it belongs to, then "Yes, tie it to tribe minded." At 2 or 3 they cut only from a palm with all three fronds and take one. At 0 or 1 they will take a palm down to one. Never the last.
  - **Not in it:** the machete speeding up bamboo or opening coconuts for them (they still eat a coconut whole at the palm).
- 2026-12-07: **Saving time and tokens (Tom, by voice and typed, 16:41 to 17:10).** He asked for "a report and a method of compressing our conversation even more as a way to save time and data and tokens", and how to start a fresh chat. To the plan (move the tests into the repo, write a one-page handoff, then a fresh chat for each work session): "ok yes. do what you need to do in the right order". Done: the tests are in `stories/survivor/tests` with a set-up script, `HANDOFF.md` is the one page a new chat reads first, and the repo's `CLAUDE.md` points to both. Reports are now three parts (LIVE, NOT BUILT, NEED FROM YOU). The full test run is once a day.
- 2026-12-07: **On a call, log and wait to build (Tom, typed, 17:18).** "I want you to wait on building and do the log, I guess, but I don't want it to start clogging up like how it was before. I don't think it's good to be building and then while we're talking about it, we have to change things midway." So during a call each answer is logged, in one entry for the call, and answered with one word; building starts when the call's decisions are done, from the whole list at once. A bug or anything urgent is still done at once *(Claude's exception, said to Tom)*.
- 2026-12-07: **Computer players open coconuts, use the machete on bamboo, cook what they find, and fish: BUILT** (Tom, typed, 17:48: "you need to just do it all that needs to be done", after the list's first item: "Computer players: opening coconuts and the machete on bamboo; cooking what they find; fishing"). By the rule that they do every mechanic a real player can, and by the game's own steps. Every number is Claude's.
  - **A coconut is opened before it is eaten**, off the palm, from the pack or from the table: "at once with the machete, or six bashes on a rock". They take whichever is quicker: the tribe's machete if it lies nearer than a rock plus six bashes (picked up, used where it lies, left there), else the nearest rock. *(Claude's: a press of A counts as 25 ticks, a step as 10.)* The second coconut a palm gives stays whole, in the pack or on the table, as before.
  - **The machete on bamboo:** a cane is five presses by hand and one with the machete, as for a player. Building, they fetch the tribe's machete when the walk there and back costs less than the presses it saves, cut, and walk it straight back before carrying the canes to the site. For a trail torch the machete still goes back after the frond, so its one cane is cut by hand *(Claude's reading of "fetched and walked straight back"; to confirm)*.
  - **Cooking what they find:** a grub or a fish (1 raw, 2 cooked, 3 minutes) goes in the pot when the tribe's fire will burn long enough and the pot is free, by the pot's rules; the pot stays on the fire. With no fire or no pot, it is eaten raw.
  - **Fishing:** only with the tribe's spear, which is won. Carried to the nearest shore, a shadow waited for (the game's own 1 to 2 minutes), a fish 4 times in 10, up to six shadows, then the spear is walked straight back and the fish cooked if it can be. *(Claude's: 4 in 10 of about 40 shadows an hour is the 16 an hour a player gets.)* The keen (Food 2 or 3) always fish when the spear is there; the others one time in three, or when no palm or rock is left. One fish each trip, for themselves.
  - **Not in it:** fishing for the tribe; cooking more than one find at once; snails, eggs, cassava and chicken.
- 2026-12-07: **Sleep and sitting, two open choices answered (Tom, typed, about 18:20).**
  - **Weaving a mat is on the BUILD list:** asked how a player weaves a mat from 3 fronds (in BUILD, made at once into the pack; a WEAVE button on the fronds in the pack; or a stake), he picked "In BUILD".
  - **Night on the screen:** "Industry standard for switching to night time in a game like this. Let me know any follow-up questions you might have." So, the way top-down pixel games do it *(Claude's reading)*: the island is tinted, not blacked out, and can still be walked; warm at dusk, then a deep blue; a soft flickering glow round every fire, lit trail torch, torch in the hand and Tribal torch; a slow fade either way. The belly, thirst, pack and map stay as they are over it.
- 2026-12-07: **The island clock and night: BUILT.** By the 3 December decisions: one clock for everyone, 7 hours of day and 5 of night in each cycle, kept with the season and read the same by the host's page and the game. In Settings, under Schedule, a card of its own (the Schedule box stays Days and nothing else, as decided on 5 December): Day hours and Night hours (1 to 12 each), and once the season runs, Now: Day or Night, which turns it at once and starts the cycle again from there. A season begins in the day. *(Claude's: the fade is 30 minutes at the end of each part, so dawn is the last half hour of night and a day begins in full light; the tint, the warm dusk and the glow sizes, 2 to 4 tiles by fire level and 2.5 for a torch.)* Scoring by it comes with sleep.
- 2026-12-07: **Weaving the mat and sleep pay: BUILT.** By the 3 December decisions ("Nobody starts with a mat: you craft it, 3 green fronds"; "Log off on your mat at night"; "Bare ground gives you no benefit for sleeping"; the night is the cap) and Tom's pick of 18:20 ("In BUILD").
  - **The mat:** SLEEPING MAT 3 FRONDS is last on the BUILD list, while you have none. Picked with 3 fronds on you, it is woven at once and rolls onto the top of your backpack; without them nothing happens. The top of the pack is empty straps until then. One mat a player. Laying it is as before.
  - **Sleep:** paid on the host's page, since a sleeper's own game is closed. Asleep means: out of the game (no word from it for 30 seconds), lying on your own mat, at night by the island clock, not on leave or on a trip. A mat alone pays 0.25 an hour, on the hours of night only, so a page opened later pays the nights it missed. The tribe's score has its Sleep row now.
  - **Not in it yet:** the pillow (woven or real), the shelter and the tarp rungs; the chair by day; computer players' sleep and schedules.
- 2026-12-07: **The chair, and sitting by day: BUILT.** By the 3 December decisions ("Bamboo chairs", "one full load for one person", "Log off on your mat at night, in a chair by day", "a chair should equal what a base mat does", rain or shine, and it "pays on its own, not out of sleep's") and the points ladder (chair 1).
  - **CHAIR 6 BAMBOO is on the BUILD list**, set down with the marker and filled like the rest. Built, it is a low bamboo seat with a slatted back *(Claude's drawing)*.
  - **Sitting:** {A} facing a chair steps you onto it and you sit, facing out; its posts and seat edge are drawn in front of you. Any step off and you are up. One to a chair: the host's page says who sits where. A chair seat is kept apart from a Tribal seat.
  - **Pay:** out of the game in a chair at camp, by day: 0.25 an hour, on the day hours only, on the host's page, in the Sleep row *(Claude's place for it: it is rest, the day's half of sleep)*.
  - **Not in it yet:** the bench (two seated, 0.50 each, 2 hours a day) and the hammock; the storm breaking chairs; computer players sitting.
- 2026-12-07: **Computer players sleep, sit and keep hours: BUILT.** By the 15:44 call ("sleeping schedules and sitting schedules that mirror what human play would be on all spectrums of grinder to casual"; three types "rolled at random ... and changeable"; "make sure that the low, medium, and high setting makes sense with the economy and with what a real player would do"; "Off its schedule, it is gone ... unless sitting or sleeping") and the rule that they do every mechanic a real player can.
  - **The hours, checked against the economy** *(Claude's, to be turned)*. By the local clock, each computer player shifted by up to 45 minutes. **Grinder** about 14.5 hours (7 to 12, 1 to 6, 7 to 11:30 pm): time for 4 or 5 meals, about 1.6 times a regular, the ceiling found on 2 December. **Regular** about 5.5 hours (7 to 8 am, noon to 1, 6 to 9:30 pm): about 2 meals, the ordinary player of the food economy. **Casual** about an hour (7:30 to 8:30 pm, and a lunch visit every other day): about one meal. Sleep and the chair add at most 2.5 and 3.5 a day, small beside food, so being away never pays more than playing. The mix when a tribe is filled: about 1 in 6 grinder, 3 in 6 regular, 2 in 6 casual. Changeable on the player's card, under the dials (Schedule: Grinder, Regular, Casual).
  - **Logging off where it pays most**, as a player who knows the game would ("foresight and diligence"): when its hours end it drops what it was doing (a tool goes home) and walks to its mat if more night than day will pass before it is back, or to a free chair of the camp's if more day. Lying or sitting there it is still on the island to be seen, and still. With neither it logs off where it stands and is gone from the island. When its hours begin it is back. The host's hand comes first.
  - **Paid as a player is:** asleep on its mat at night, 0.25 an hour; in a chair by day, 0.25 an hour; on the host's page, in the Sleep row.
  - **Its mat:** the Rest dial is how much it cares to sleep well (at 0, never). It fetches the tribe's machete, cuts three fronds by the frond rule of its Tribe-minded dial (never the last), walks the machete straight back, weaves the mat and lays it near camp.
  - **A chair** is the last thing on its list of things to build (after the rack, the torch stand and the table) *(Claude's order)*.
  - **In the tests** every computer player is on every hour unless a test gives it a schedule.
- 2026-12-07: **Bugs from Tom's run (typed, 19:03): FIXED.**
  - **Crouching did not show on the host's map:** "you can make him crouch in the player view, but in host view, he's not crouched. That is a problem with syncing the views." The game now tells the host's page when its hero is down, with where he stands, and the host's map draws him folded the way the game does. (Walking slower while crouched is the rule: "crouched is a stroll".)
  - **The flint rock:** he picked the camp's flint rock up, dropped and lifted it with A2, then tapped it in the HAND square of the backpack: "now it's out of my hand and it's not in my backpack." It was in the pack, but the pack's list of things it draws had only the host's flint rock, not the island's, so it was never shown; and a new season or Reset never cleared it. It is on the list now. Also: **a flint rock in your hands lights the fire** (it only counted one in the pack, so A at the fire with it held did nothing). A dropped flint rock is drawn the same as one the island lays (checked).
  - **Not found:** "You attach it and it says no item on the ground": no message with those words is in the game or the host's page; Tom to say which screen and what he pressed.
- 2026-12-07: **Call, from 19:29 (Tom, by voice). LOGGED, NOT BUILT.**
  - **The wells stay through Clear board:** asked whether all three wells should keep showing after Clear board (they are part of the set since 5 December), and offered to have Clear board remove them: "Let's leave them for now."
  - **The flint rock: within 50 tiles of the camp's beach.** "every spot that I've seen it so far come in has been like right on the beach." Told why (within 36 tiles of the beach, on open ground only, and near camp the open ground is mostly sand), and offered grass only, away from the beach, or anywhere in the camp's bounds. First: "Let's make it random anywhere on the whole camp. Just for fun." Then, asked again with the size gap between camps: "let's just expand it. Uh how many tiles is it within right now?" Told 36: "Let's go let's up that to 50." **So the reach is 50 tiles (was 36), still inside the camp's bounds and on open ground.** Palms, rocks and bamboo keep their 36.
  - **Clear board: one button, then a confirmation OK.** "I want the clear board button to just be one button and you press it and then just a confirmation OK." **This replaces the password box (HOST) beside it in the Settings foot.** On the password: "The password is overkill. I promise you the password is overkill. Just an extra button as safety is good enough." So: Clear board, then an OK button to confirm, in place of the password; no pop-up. Asked whether the button itself should turn to OK for a few seconds, a second tap clearing: "Nope, I just want the button to change. That works just fine." End the season and Clear board share the row in halves: "Yes, split it in half, no more thirds."
  - **The Players tab** (Tom asked for it to start empty, + adds players one at a time up to six, a button fills the rest with computer players): already decided and built this morning; his phone showed an old copy from a home-screen link. Checked on a fresh link: "Yep, I see it."
  - **Night stays off the host's map:** told night is drawn only on the player's screen and offered a light tint or a sun or moon mark on the host's map: "Leave it how it is. That's fine."
  - **The host map's top:** "Can you shorten the search bar in the map or the host view and can you put the roam reframe and out button under the search bar in that area i think that that would look better." So the search bar is shorter, and Roam, Reframe and Out move from their column on the right to under the search bar. **Plain words, the same size as the All, Bounds and Labels chips:** "plain words and the same size as the other three buttons, the all bounds and label buttons." On the chips' row, to their right: "They should go on the same row and to the right of all bounds and labels."
  - **No emojis on Roam, Reframe and Out, only:** "and no more emojis"; then "only remove the emojis on those three buttons the roam button and the out button and the reframe button." **The search bar keeps its glass:** "Leave the emoji search on the search though. I like the search glass." The rest of the host page keeps its pictures.
  - **The Tribes columns' head needs redoing** (Tom's screenshot of the Tribes tab: the tick box, the colour dot, "TRIBE 1" broken over two lines, the score box and the palm-and-letter button): "Very ugly upper bar with a little color dot and the palm tree and the score and the [tribe] number that area needs to be really redone for long [tribe] names so that nothing shifts and organized to be slim trim utilizing the margins." Keep the tribe's colour, shown another way than the dot: "I still want the color, but the color can be indicated ... Differently." Offered a stripe along the top edge of each column or the name written in the colour: "I like the stripe at the top ... [Put] in the tribe's colors." So the dot goes and a stripe in the tribe's colour runs along the top of its column. *(Claude's plan, offered: one line for the tick box and the name, cut short with "…" rather than wrapping; the score and a small palm-and-letter button below. Where the score goes is still to be settled.)* With a second screenshot, a tribe gathered at the marooning, whose column shows a place row under the head (a pin, "the marooning" wrapping onto two lines, and walk and camp buttons): "do you see how it needs to be reworked, even considering how when you have everybody together, there's those quick buttons to move them along?" So the redo takes in that place row and its quick buttons too, with the same no-shifting rule. **The pin and the place name go:** "I want the name, the marooning to go away entirely with the pin. Get rid of that. It's unnecessary labeling once again." Only the quick buttons stay. **Then the quick buttons move to Events:** "the letting them roam and the send them to camp buttons are likely going to be moving to the events tab ... my plan moving forward is to better utilize the events tab for things like releasing groups and if there's a special situation of how the groups should be released, then using the simple tool for moving tribes is all that they would really need to use." Claude agreed (a release is a planned moment, so it belongs with the events; Move stays the quick override when something goes wrong). Confirmed: "Yeah, the for sending everybody back to camp all at once, that would be going to the events." So the tribe head loses its place row entirely. **In the event, a branch:** "if there's ever a situation where the host wants to let them roam for a minute, then there could be either kind of an either or tree on let them roam or and then send them back. And that could be part of the events but if he ever needs to do it specifically, he can check specific tribes and send them anywhere he needs to first. But that would be a more rare edge case." So at that step of an event the host picks Let them roam or Send them back (and from roaming, Send them back later); anything special is done first by ticking tribes and using Move. *(Where in each event the branch sits is to be designed.)* **The tribe's name always fits:** asked whether the head goes on one row: "The name should just always fit. And the letters get smaller if they need to." So no "…" and no wrapping: the letters shrink to fit. *(Claude's plan: with the place row gone, one row under the stripe: tick box, name, score, the palm-and-letter button.)*
  - **Map name tags that pile up when people bunch together:** offered one tag for a group until zoomed in: "I'm not worried about those map name tags." Left as they are.
  - **A new number for computer players: Efficiency.** Asked whether a trail torch's one cane is cut by hand (the machete already walked back) or with the machete first, Tom floated "another setting for the computer players, which is efficiency ... an order of operation for using tools and taking trips and utilizing their backpack." Told it clashes with "they play the ideal way" if some play badly on purpose: "I shouldn't have said worst way. I we should just have it tuned for efficient, most efficient, and then slightly less ... efficient, and then a little bit less efficient. So it is always fine. It's just we can have, you know, extra efficient as the 100%. and then just dial it back two levels." So three levels, all sensible play: the top is the best order of tools, trips and the backpack (for the torch: the cane cut with the machete before it goes back); each level down is a little less tight. The ideal-way rule stands (never destroy, never keep a tribe tool). *(Claude's reading: a fourth number beside Lazy, Fickle and Stubborn, with three settings; what each level does in each job, and how styles set it, to be worked out when built.)*
  - **Sharing the machete, for balance:** asked how it should work, Claude offered: whoever holds it does all their cutting on that trip and then puts it back; nobody hoards it, and if someone else needs it, they finish the cut they are on and bring it back. "Yeah, that sounds fair." *(For the computer players this also settles the trail torch at top Efficiency: the cane is cut with the machete on the same trip.)* Told what the machete is for: a cane is one press with it and five without, one cane at a time either way; it opens a coconut at once (else six bashes on a rock); fronds are only cut with a blade.
  - **A balance and fairness pass on resources.** Shown the five bamboo stands at Monuriki (the yellow tribe), then Tom's own screenshot of the South-East camp's big bamboo groves ("lol"). Told the camps are even only within 36 tiles of the beach (5 stands each), while past that the island's own bamboo was never evened out (about 108 bamboo tiles within 80 tiles of South-East, 5 at North-East and Monuriki), and the South-East well sits up among those groves: "We need to do a balance and fairness pass on resources." *(Its scope, starting from a count of every resource at every camp, to be settled.)*
- 2026-12-07: **The 19:29 call: BUILT** (Tom, typed, 20:13 to 20:14: "Go with what we have now"; "Like go and to the changes"). Read back as a list first, then built in one go.
  1. **The flint rock** lies at random within 50 tiles of its camp's beach (was 36), inside the camp's bounds, on open ground. Palms, rocks and bamboo keep their 36.
  2. **Clear board** is one button: a tap turns it to OK?, a second tap within four seconds clears, otherwise it turns back. The password box is gone. End the season and Clear board share the bottom row in halves.
  3. **The map's top:** Roam, Reframe and Out are on the chips' row, to the right of All, Bounds and Labels, in plain words, chip-sized. The search bar is shorter (250 wide at most) and keeps its glass.
  4. **The tribe's head:** a stripe of the tribe's colour along the top of its column; the dot is gone. The pin, the place name and the walk and camp buttons are gone. **Two slim rows, not one** *(Claude's change while building: a phone's column is about 125 wide, and with the score and the tree mail on the same row the name had almost no room)*: the tick and the name across the top, the name on one line, always fitting, its letters shrinking when they must (13 down to 4); the score and the tree mail under it.
  5. **Release is in Events.** The opening and the challenge now end with a Send home stage, as Tribal Council did: Send them home, or Let them roam; once let roam, Send them home stays there for when the host is ready. *(Claude's call, flagged: a group the host sent with Move, outside any event, still shows just the two buttons on its tribe's head, since nothing else can let it go.)*
  6. **Efficiency** for computer players, three levels on the card (no 0) *(what each does is Claude's first take)*: 3, the machete does all its cutting on the one trip (a trail torch's cane is cut with it before it goes back); 2, as before; 1, they never fetch the machete just to save time on bamboo or a coconut. The styles *(Claude's numbers)*: Provider 3, Builder 3, Explorer 3, Fire keeper 2, Talker 1, Loafer 1.
  7. **The machete** is shared by the rule Tom agreed to: whoever holds it does all their cutting on that trip and puts it back.
  - **Not built:** the balance and fairness pass on resources (its scope to settle; the count is in the call's entry).
  - **Fixed while building, from Tom's message of 20:40 ("notice the host is facing the wrong way? he needs to come walking in from far enough out of frame and have a nice straight path. lol"):** his own body walked in from the side and was never turned, so it stood facing along the beach; now it turns to face the tribes when it arrives, as the stand-in host already did. He starts up to 30 tiles out (as far as his row stays open: Monuriki 18, Yadua 30), on one straight row of tiles, and the opening's shot is framed on where he will stand, so he walks in from out of frame. The cleared strip on both opening beaches runs 31 tiles and covers his row (still only loose rocks, pandanus and palms are taken; a tree beside the row may stay).
  - **Also while building:** the score and the tree mail stay side by side under the name (3 December: "side by side"). On a challenge's Send home stage, who won and what prizes are out stay in view. A group a plain Move sent to a challenge area (not the challenge event) keeps the two buttons on its head.
- 2026-12-07: **Bug (Tom's screenshot, 19:33): the host's card for the camp's flint rock said "Nothing on the ground", "You left it here". FIXED.** The card named things only from the host's catalogue, which has no flint rock; it now falls back to the game's own word. The rock Begin lays was marked as the host's; it is the island's now, as every one after it, and its card says "Laid by the island."
- 2026-12-07: **Call, from 21:59 (Tom, by voice). LOGGED, NOT BUILT.**
  1. Remove every computer player in one go. Tom: "I think there needs to be a way to remove all players that are computer players." (Today each tribe has a Fill with computer players button, and computer players have to be removed one at a time.)
  2. The whole North-East Pier counts as the North-East camp's. Asked whether it should (today only the shore third is inside the camp's red line; the rest is the separate landing area "TAVUA: NORTH-EAST PIER"), Tom: "Yes, it should." (Bounds holding players in is still not built, so nothing blocks the pier today.)
  3. Bug: what a player holds is not the same on the host's view. Tom: "in the host view, I'm not holding a piece of bamboo. But in the player view with the console, the character is holding bamboo"; "I don't understand why it can't just be the same." Why: the game tells the host's page only about some things in the hands (a tribe tool, a torch, a container); anything else (bamboo, a rock, a coconut, a frond) is never sent, so the host draws empty hands. The fix to build: the game sends whatever is in the hands, and the host draws it with the game's own held drawing, so the two can't differ.
  4. A sweep so the views match. Tom: "can you please do a sweep to make sure that these two views can match up? And if you need to make any adjustments using industry standard methods, please do that." Sweep done (reading the code, 22:11). What differs today:
     - Held things: the player sees anything in the hands; the host sees only a container over the head and a torch at a fixed spot (and not where the game puts them).
     - A blade's swing: shown to the player, never to the host.
     - The boat: the player rides in one; it is never sent, so the host sees them on foot.
     - Other people, as a player sees them (cast.js): always with a backpack, never crouched, nothing in their hands, no torch, never in a boat. Computer players the same.
     The fix to build (the standard way: one record, one drawing): every person's look is one record (where, facing, moving, crouched, pack on or off, in a boat, in a chair, what is in the hands, a swing), sent by the game and kept by the host's page for computer players; and one drawing of a person from that record, used by the player's own screen, by others on a player's screen, and by the host's map. A test puts the same person on all three and checks they match.
  5. Bamboo is drawn taller. Tom: "I think drawing it taller is a great idea. Let's go for that." (Taller, with clear joints on the canes, so it stands out from the grass.)
  6. How much bamboo a camp gets: Tom: "you need to do the calculation or look at the calculations that were already done and make a determination that way. Because what dictates it is our scoring system and our economy." The calculation (C):
     - Demand: one of each build counts, so the whole build floor (15 points) costs 165 canes: trail torch 1, rack 2, chair 6, bench 12, torch stand 12, table 24, raft 36, shelter 72.
     - Supply with 5 stands: 30 canes at the start, then one a stand every 2 hours, so 60 a day. The full floor takes at least 2 to 3 days, and the shelter (72) can't be built on the first day: the tribe has to work for it.
     - Supply with 53 or 72 stands (South-East and South today): 318 or 432 canes on the first day, so they could build everything at once and never wait. That is the unfairness.
     - Determination: every camp gets exactly 5 stands inside its whole bounds (as within 36 tiles today). The extra groves inside the South-East and South camps go. Bamboo outside every camp's bounds is left as it is.
  7. Where the 5 stands go. Tom: "Let's render the bamboo and have it spawn in within also 50. Just like the stone. Oh, actually, maybe let's do this one will be 35." Then, at once: "Actually, no, this one should be 45." Then: "it should be 45. Let's 45 to start", and last: "Actually, change it again to 50. Sorry, 50 final answer." So: like the flint rock, each camp's 5 stands are laid at random within 50 tiles of its beach, inside its bounds; none farther out in the camp. (Today the 5 are fixed spots within 36 tiles, the same for every camp; at random within 50, one tribe's may land nearer than another's, as the flint rock's does.)
  8. One spawning rule for every camp resource. Tom asked for Claude's suggestion ("should it be close to camp? Should it be within 50? Should it be the same as the one time use flint rock? Should it be one universal rule?"). Claude's suggestion: one rule, tuned for each resource. Each resource has a count and a band (nearest and farthest tiles from the camp's beach), the same bands for every camp, spaced so they don't clump; bands set by how often a thing is used. Tom: "Yeah, that feels right, but the flint rock, I feel like, should be the most punishing thing." Asked whether some things should go to 60 (every camp has plenty of land inside its bounds at 60 and at 80; the smallest reaches about 187 tiles out at its farthest), and his idea of the smallest camp's size as the limit (at 187 the far land is a thin strip one way, so not fair), Tom: "Yeah, so 60 is our max."
     - Max: 60 tiles from the beach, for anything.
     - Palms: within about 25 (C). Daily food.
     - Rocks: about 10 to 40 (C).
     - Bamboo: 5 stands, 20 to 50 (C). (Item 7 had it anywhere within 50.)
     - Flint rock: 50 to 60 (C), always the longest trip in camp. This changes the 19:29 call's "anywhere in the camp, up to 50".
- 2026-12-07: **The 21:59 call: BUILT** (Tom, by voice, 22:18: "Build now").
  1. **Remove all computer players**: Settings, Players, under Computer players. A tap turns it to OK? for 4 seconds; OK takes every computer player out (in a season, the way Remove does: their torch goes too).
  2. **The North-East Pier is the North-East camp's**: the chart tool (`tools/survivor_set_chart.js`, PART) marks the pier's landing zone as a piece of the camp (`of`); `campAt` counts its ground, pier tip included, as the camp's.
  3. **The views match**: one record of how a person looks (`G.survivorPose`: hands, side, swing, crouched, pack, boat), sent with where they stand; one drawing from it (`G.survivorDrawHeld`, data.js). The game draws its own player with it; the host's map draws everyone with it (computer players from what they are doing); the game draws everyone else with it (cast.js, from crew.js's `poseOf`), folded when crouched and without the pack when it is off. `views_match_test.py` holds it.
  4. **Bamboo two tiles tall**, with clear joints: its top half is drawn over the tile above (the game, after the people; the host's map too).
  5. **One spawning rule** (`world.js`, SPAWN): palms 24 within 25 (the rest of a camp's palms are screw pines); live rocks 24, 10 to 40; bamboo 5 stands, 20 to 50, at random and spread apart (the rest are trees); the flint rock 50 to 60; 60 the most. Only inside a camp's ground. Computer players look out to 60. What it works out is kept on the device, so a page opens quickly the second time. `call_2159_test.py` holds it.
- 2026-12-08: **The screw pines stay** (Tom, by voice, 03:39). A camp's palms past its 24 are screw pines, which give nothing (the 21:59 call's spawning rule). Tom: "So it's two different palms. One palm is useful and the other palm is not."; "I think it's a good idea to keep the screw pines." (Offered instead: plain trees, or bare ground.) A palm a player kills is still a dead palm, as before.
- 2026-12-08: **More kinds of foliage wanted. LOGGED, NOT BUILT** (Tom, by voice, 03:39, right after keeping the screw pines): "Sounds like we're gonna have to replace them with more foliage anyway, though. Because there's not enough types." So the screw pines stay for now; later, the spare palms' places get a mix of plants. Which plants: not decided.
- 2026-12-08: **Screw pines must look distinct. LOGGED, NOT BUILT** (Tom, by voice, 03:43). Checked first: every camp's 24 palms are within 25 tiles of its beach, so a palm is near; but screw pines stand among them (4 at North-East, about 20 at three camps, 37 at South (C)) with the same green crown as a palm. Tom: "Screw pines, yes, should look distinct." To build: redraw the screw pine so it can't be taken for a palm (Claude's suggestion: a shorter, spikier crown in a different green, and stilt roots). The numbers stay.
- 2026-12-08: **Screw pines give weaving leaves, to ease the fronds. LOGGED, NOT BUILT** (Tom, by voice, 03:44). Told that in Fiji the screw pine (pandanus, voivoi) is the weaving plant (mats, baskets, thatch), and that the mat here is woven from palm fronds, Tom: "that's a good idea ... sounds like we can actually ease up our economy on [fronds] a little bit. And use screw pines."
  - This changes two earlier lines: "screw pines give nothing" (21:59 call and 03:39), and the mat's cost of 3 fronds (if the mat moves to screw pine leaves).
  - It needs the fairness rule: screw pines are not even between camps today (within 25 tiles: 4 at North-East, 37 at South (C)), so a camp's useful screw pines need a count and a band like the palms'.
  - Open: which things move from fronds to screw pine leaves (the mat only, or thatch and the rest too); how many leaves a screw pine gives and how fast they grow back; how many useful screw pines a camp gets.
- 2026-12-08: **Camps start equal: a standing rule** (Tom, by voice, 03:45). Told that useful screw pines would need the same fairness rule as palms, Tom: "Yes, that's a given ... that should just be a note that you make. That the camps need to start equal." So: anything a camp's ground gives (now or added later) gets the same count and the same band for every camp, without asking each time. Still open from 03:44: which things move from fronds to screw pine leaves.
- 2026-12-08: **The mat and the woven pillow move to screw pine leaves. LOGGED, NOT BUILT** (Tom, by voice, 03:47). Asked whether the torch should be screw pine too (no: the island torch is a bundle of dried coconut fronds, so it stays a frond: "Okay, that's good"), then whether baskets move or "should it just be pillow and mat?" Claude: just the pillow and the mat (the everyday basket is woven from a green coconut frond; pandanus is for the finer things like sleeping mats), so "things you sleep on come from screw pine". Tom: "I don't know if that's a hard and fast rule, but ... that's a great way for me to think about it. But yes, I want to make this change."
  - Mat and woven pillow: screw pine leaves. Baskets, trail torch, shelter roof: fronds, as now.
  - "Things you sleep on come from screw pine" is a way to think about it, not a rule.
  - Open (Claude to work out from the economy, camps equal): leaves a screw pine gives, how fast they grow back, how many useful screw pines a camp gets and their band, and what the mat and pillow cost in leaves.
- 2026-12-08: **An economy sweep, at some point. NOTED, NOT STARTED** (Tom, by voice, 03:48, after the screw pine leaves): "we'll have to do ... an economy sweep at some point, but just make a note of that." A pass over every resource's counts, costs and regrowth together (coconuts, fronds, screw pine leaves, bamboo, rocks, wood), once the leaves are in. When: not set.
- 2026-12-08: **A plant check and a plant sweep. NOTED, NOT STARTED** (Tom, by voice, 03:48): "Is there any other plant life that we're missing in Fiji that we should have? ... run another topography check, run another scientific check, run another check about the landscape and plant life and location of it, and then do another plant sweep." In the world today: coconut palm, screw pine, bamboo, beach hibiscus (vau), casuarina, mangroves, reeds, bushes, forest trees, the ti plant (at Tribal). Claude's first list of what may be missing (from general knowledge, to be checked with sources in the check itself): on the sand, beach morning glory and beach naupaka; behind the beach, tropical almond (tavola), dilo, fish-poison tree (vutu); food plants, breadfruit, banana, papaya, wild yam, taro in wet ground; in the forest, ferns and vines. Goes with the 03:39 note (more kinds of foliage).
- 2026-12-08: **A snappier way back from the Move screen. LOGGED, NOT BUILT** (Tom, by voice, 03:54 to 03:56). Tom ticked tribes, pressed the boat, and the tribe list turned into Who / To where / Go: "it seems that I'm stuck on this view. I'm trying to figure out how to get back to the tribe view." He then found the small "‹ Tribes" button in the Go column. Tom: "that back button for the tribes needs to just be a little clearer"; "there needs to be a snappier way of getting back to the tribes list. This card is a little weird. It's almost like two cards in one."
  - To build: the back button clearer, and (Claude's suggestion, not yet answered) tapping the Tribes tab at the bottom also goes back to the list.
  - "Two cards in one" (the tribe list and the Move screen sharing one tab): a thought of Tom's, no change decided.
  - Also agreed (03:50): in the next build, cut bamboo shows on the host's map, and the kick and punch show on other players' screens ("Those fixes sound good in the next build"). The plant check runs after this call.
  - Still open: whether plain Move trips keep the two buttons on the tribe head (they show only after Go, once the tribe has arrived); whether removed computer players' things drop at camp.
  - 03:58: Move stays under Tribes (asked whether it should be its own screen). Tom: "I'm not sure that the move needs to be its own tab ... maybe it's fine to be under tribes, because when you go to tribes, like we have the check boxes on all the players, and then it's just a very easy thing to select move." So only the way back changes.
  - 03:59: The Tribes tab stays as it is, apart from the way back. Tom: "the way that the tribes tab is is good because there's always a way it seems to get to the move."
  - 03:59: Removed computer players' things: the same as a real player's (they go with them, as built). Asked whether they should drop at camp instead, Tom: "I think it should just be the same as a normal player." No change.
- 2026-12-08: **The screw pine's drawing stays as it is** (Tom, by voice, 04:00, looking at one beside a palm in the game). This takes back 03:43 ("Screw pines ... should look distinct"): no redraw. Tom: "it ... looks a little spikier"; "Let's leave the screw pines how they are. I kind of like them. I'm sorry ... I didn't realize." Still to come, unchanged: screw pines give weaving leaves (03:44, 03:47), an even count a camp.
- 2026-12-08: **The roam and camp buttons leave the tribe head for good. LOGGED, NOT BUILT** (Tom, by voice, 04:02). Asked whether plain Move trips should keep the two buttons on the tribe head (kept on 2026-12-07 as Claude's call), Tom: "I just want it gone because it's not needed. The only real needed system for moving is the standard system that we have. The only reason you would need those buttons are as quick buttons for events. So those buttons should only really live in the events area." So: no roam or camp button on a tribe's head, ever; a tribe moved by Move is moved again by Move; Events keeps its "Let them roam" and "Send them home". (He did not see them after moving the tribes to their own camps: they never show at home, so that was not a bug.)
- 2026-12-08: **The 04:00 call: BUILT** (Tom, by voice, 04:03: "Yes, everything from the last log should be built now").
  1. **The way back from Move**: a real back button ("‹ Tribes") at the top left of the Move screen, and tapping the Tribes tab goes back to the list.
  2. **No roam or camp button on a tribe's head**, for any trip. Events keeps "Let them roam" and "Send them home".
  3. **A cut bamboo stand shows cut on the host's map** (the game's own drawing, from the same count).
  4. **The kick and the punch show on the other screens** (the host's map and everyone else's game), with the arms held up under a carried thing. The pose record gained `kick` and `hit`; one function draws anyone from it (`G.survivorPosed`, moves.js).
  5. **Screw pine leaves** (`leaf`, PINE LEAF): cut from a screw pine with a blade, 3 a pine, one back every 2 days, a bare pine lives (C). The mat is woven from 3 leaves (it was 3 fronds). Computer players weave theirs from leaves. The woven pillow (2 leaves) is a rule only: pillows are not built yet.
  6. **Camps start equal, so the screw pines are counted**: 12 a camp, 5 to 35 from its beach (C: 36 leaves, against 30 for six mats and six pillows). Every other screw pine on a camp's ground, and every palm past its 24, now stands as a **casuarina** (nokonoko, a beach tree of Fiji already in the world), which gives nothing and looks like neither. This changes the look of the camps' coasts: 250 to 900 casuarinas a camp where screw pines stood. The plant check and sweep (03:48) may change what stands there.
  - Not built, by Tom's word: the screw pine redraw (taken back at 04:00). Still to do: the plant check (after the call), the plant sweep and the economy sweep.
- 2026-12-08: **The plant check: DONE** (asked for at 03:48, "after this call"). It is `SET_RESEARCH.md` section 25: the 2013 plant survey of Monuriki, belt by belt from the sea inward, set against what the game draws. Main findings: the game's plants are right as far as they go; missing on the beach are beach morning glory, dredre and beach heliotrope, and beach acacia on the dunes; the casuarinas put on the beach sand today are a stand-in the plant sweep should swap. A proposal for the sweep is there. Nothing decided.
- 2026-12-08: **After the 04:00 build: the plants found, and too few useful ones. LOGGED, NOT BUILT** (Tom, by voice, 05:27).
  1. The plant check's plants: "I actually like all of these different ... plant life things that you found, especially the food. And some of these flowers and stuff."
  2. Stand-ins (the casuarinas) are fine for now: "I'm fine with stand ins for the plant life for now. And as long as we're making sure that we're getting ourselves set up for a good plant [sweep]."
  3. The worry: "one thing that I don't really like is that there's so few palms and there's so few of the spiky trees that give something. Because we only have like 12 and 24 of them. And then we have hundreds of other plants. I feel like maybe we need to rethink our economy a little bit if our landscape is going to be so sparse. Then we need to think about how we're going to handle it." No answer chosen yet. Claude's suggestion (not decided): many more useful plants, each giving less, so a camp's total stays the same and equal (for example 72 palms of one coconut each, in place of 24 of three).
  4. 05:28 to 05:30, how to handle it: NOT DECIDED, left for the tuning. Tom's ideas: "we could make things cost more ... bigger in the numbers sometimes is what you have to do when you need a bigger number for the amount of resources to fill a set area"; more palms that each give less ("two coconuts per plant", or one). Claude's suggestion was 72 palms of one coconut and two fronds. Tom: "I like the flavor of having three [fronds] because that kind of makes sense for a palm tree. And then maybe the three coconuts is a bit much. Maybe we could just reduce that to two anyway, if we add more palms, but I don't know ... We may need to consider this when we do a tuning. Once we get more of our items and our builds." So: nothing changes now (24 palms, 12 screw pines). For the economy sweep: keep three fronds a palm; more palms with two coconuts each is the leaning; higher costs are on the table.
  5. 05:30, straight after: "but I'm not against having two [fronds] on a palm tree, and one coconut. I'm not against that." So for the tuning, both stay open: three fronds and two coconuts, or two fronds and one coconut (Claude's 72 palms). Still nothing changes now.
- 2026-12-08: **Events gets the moving, with its timings. LOGGED, NOT BUILT** (Tom, by voice, 05:32). "I want you to start thinking more deeply about the events tab and its uses." "Earlier in my design notes, there might be a lot of stuff about me saying I don't want anything to do with move in the events tab, but I've since mostly changed my mind because the moving is ... a bit of a road bump. And having the move for what the move typically is going to be, like, for example, in the intro, when they're all at the beach after the intro, they almost will always send everybody back to camp. So having that as an event shortcut actually is a benefit rather than having to go to the tribe section. It just keeps all the controls neatly in one area. So what I would like to do is get the different movement timings to be added to the events. And for the event to follow ... the format that you have, but start including a little bit more of what the controls would be for all the things that we have so far."
  - This changes 2026-12-03 ("getting there and home is Move's job") and the rule "Events are a ritual's own steps. Moving is Move." Now: an event carries its own usual moves, each with the choice of how (Cinematic or Snap). Move under Tribes stays for everything else.
  - The stage format stays (a few big stages, the controls for the stage on the right). Each stage is to show more of the controls we already have.
  - To work out with Tom: each event's stages and what controls each one shows.
  - 05:33, the flexibility stays: "in the current intro, when they're all at the beach, you can press roam or you can press send home. Or you can, if you want, go to the tribe tab and manually just select one tribe or one player, and then move them to anywhere you want and leave everybody behind. So you have that flexibility. And then when you do that, the buttons don't go away until everybody is gone and that event is over, regardless." So: an event's buttons act on whoever of its group is still there; Move can take any of them away one by one; the event's buttons stay until nobody is left and the event is over. (To check in the build that it already works so for every event.)
  - 05:35: Cinematic is the default for an event's moves, arriving and going home alike (asked whether going home should default to Snap, or each remember the last choice). Tom: "Cinematic should be default." Snap is there to pick.
- 2026-12-08: **Who is not called with the rest. LOGGED, NOT BUILT** (Tom, by voice, 05:36 to 05:38). "we also need to think about if somebody's in a place like exile where they can't come with the group. If you call everybody, they need to be ignored. But we need to check the rules ... to be able to know what those scenarios are so the tool can be smart-ish." "we need to check about the rules with exile, and anywhere else where a player doesn't get called with the rest of the tribes, for an event like a challenge."
  - Checked against RULES.md (05:38). Skipped today when everybody is called: a player on leave, and a player voted out. Nothing else. Exile has a place on the set but no rule yet. "Sit out is one challenge" is a rule, and is not yet something Events knows.
  - The cases to decide, from how the show runs (Claude's list): on Exile (skips the next challenge or comes back at it, by season); sitting out a challenge (comes along, does not play); away on a reward or a journey; the jury (comes to Tribal only, apart from the tribe); voted out but still in the game somewhere (an Edge of Extinction kind of twist); pulled from the game for health.
  - Claude's suggestion (not decided): each player carries one "where they stand" (in the game, on leave, on Exile, sitting out, away, jury, out). An event's "bring them in" skips whoever that rules out, and shows who was left behind and why, so it is never a surprise; the host can still add anyone by hand.
  - 05:39, the status system: yes. Tom: "This system sounds right, and as long as it can be made robust, and smart, then yes, it sounds good." So: one "where they stand" a player; an event's bring-in skips whoever it rules out and shows who was left and why; the host can add anyone by hand. Still open: whether someone on Exile skips the next challenge or comes back for it (asked, not answered).
  - 05:39, Exile: "We would have to check the rules." Checked (the show's own, by web search, 05:40):
    - The usual form: a player is sent after a reward challenge, is away for at least a day, and comes back at the next immunity challenge. Whoever won the reward challenge usually picks who goes. (Wikipedia's summary of the format; fan wiki pages on Exile Island.)
    - Another form (Game Changers): at a swap, the player with no buff goes to Exile, plays no challenge there, and joins whichever tribe loses the next immunity challenge. (CBS News recap.)
    - On Exile the player gets a machete, a pot and flint, and often a clue to an idol. (Fan wiki.)
    - Survivor 50 brought Exile back (Parade interview with the host); how it ran there was not checked.
    - Claude's suggestion (not decided): "On Exile" is skipped by every event until the host brings them back; the usual way back is the next challenge, where the event offers "Bring back from Exile" beside the bring-in.
  - 05:41, Exile is an event: yes to the suggestion, and more. Tom: "Yes, because Exile is going to be an event, so that means if you send someone to Exile, then ... in the event for Exile, there's going to be a bring them to wherever, maybe like rejoin them or something could be an option for that event. So it can all tie together." So: Exile joins the Events list. Its stages (Claude's wording): Send to Exile (who, how) → on Exile (skipped by every other event) → Rejoin (to where: their tribe, another tribe, or a place; how). The next challenge also offers "Bring back from Exile".
- 2026-12-08: **The 05:41 call: BUILT** (Tom, by voice, 05:41: "And then I'm ready for you to build").
  1. **An event's own moves, with How.** Challenge is Set up, Bring them in, Who won, Send home; Tribal Council is Bring them in, Talk, Vote, Read the votes, Send home. Bring them in shows Who, Where, How and who is left behind. Send home has How. How is Cinematic unless Snap is picked, and goes back to Cinematic after each move.
  2. **Where a player stands** (`standOf`, crew.js): in the game, voted out, on leave, on Exile, sitting out. `CALLS` is the one table of who each event leaves behind. The left-behind list says why; a tap adds one by hand. Sitting out is set in Settings, Players; they come along, and it ends with that challenge.
  3. **Exile is an event**: Send to Exile (one player, to Exile Beach on Yanuya; they are free there and every other event skips them), and Rejoin (their camp, the challenge, or join another tribe: its buff and a place at its camp). Anyone moved off Exile by any road is back in the game.
  4. **Checked**: Move can take part of an event's group away, and the event's buttons stay for the rest until nobody is left (`call_0541_test.py`).
  - Not built: the opening's own bring-in is still its one button (it boats everyone in); Swap and Merge are as they were; the standings that need their own features first (away on a reward, the jury, an Edge of Extinction kind of twist). The plant sweep and the palm numbers wait, by Tom's word.
- 2026-12-08: **One framework for items, scoring and building, and a balance page. NOTED, NOT STARTED** (Tom, typed, 05:51). "Is there a way to ensure that the scoring system and the building system and all the systems of the game are not unique one offs per item ... create a framework and that way we can tune things and add things very easily ... a giant view of all the items very simple and nice looking with all their values visible ... see everything ordered in order of value and then have like filters maybe and then even have like a graph that goes with the values for you to analyze to tune everything ... are there changes to the framework of this game that we could make now that will allow for greater robustness and industry standard solid game design?"
  - Claude's answer: yes; it is the standard way (data-driven design). Today about 66 tables of numbers sit across five files, and one item is described in several lists (the pine leaf took five). Proposed, in steps, each on its own branch: (1) one catalogue of things (name, picture, category, cost, what it gives, regrowth, count a camp, score); (2) one sheet of tuning numbers; (3) a balance page that reads the real data: a table to sort and filter, with charts; (4) a check that runs with the tests. It is a restructure: the game must play the same after, and the tests prove it. Best done before the plant sweep and the economy sweep. Waiting on Tom's go.
- 2026-12-08: **The catalogue: BUILT** (Tom, typed, 06:00: "Yes begin after and make sure you have a plan that you check two times. Then let me know that your plan is good and then begin it."). A restructure: nothing plays differently.
  - **`catalog.js`**: one entry a thing (its word, the host's category and name, its pile in the backpack, its food values, its flags), and the containers, builds, crafts, what the island gives (count a camp, band, how much, how it comes back), hunger, thirst, fire, sleep and the pack. Plain data, with a short block of views that hand the game the tables in the shapes it always used. `data.js`, `world.js` and `crew.js` now read 26 tables from it and define none of them.
  - **Proof it is the same**: every table was written out before and after and compared: identical (one, the secret things, is the same set in another order, which nothing depends on).
  - **The check**: `node tools/check_survivor_catalog.js` (500 checks: every need is a thing, every cost a whole number, every band inside the most, cooked forms exist, and so on), and `tests/catalog_test.py` with the other tests (the game's tables are the catalogue's; every thing has a picture whose name agrees).
  - **`survivor_balance.html`**: the balance page. Four views (Things, Builds, The island, Dials), sort by any column, filter by category, the game's own pictures, and six charts (what builds cost and pay, how long a camp waits for each, what a camp's ground gives, one of everything against day one, what food is worth, points an hour). It reads the catalogue, so it cannot go out of date.
  - The plan's two checks changed it: the host's page cannot read the game's data while it loads, so the catalogue is a file both pages load by themselves; the backpack's order is not the host's order, so each thing says where it sits (pileAt); the pictures' names stay with the pictures for now, and the check holds them to the catalogue.
  - Found on the way: the idol is IDOL in the backpack and HIDDEN IDOL on its picture (kept as it was; noted in the catalogue as artName).
  - Not moved yet (the next steps of the framework): the computer players' numbers (BOTS, BRAIN), the island clock, the styles and schedules (`season.js`), the fishing and night numbers, and the pictures' names. The RULES list of builds has more than the game does (bench, raft, shelter are rules only).

### 2026-12-08 07:38, the order of the framework steps
- Tom, on doing faster tests before events as data: "do 4 first to make things faster." "Yes".
- **BUILT 2026-12-08**: `tests/runfast.sh` runs the tests two at a time and runs any that did not pass again alone: 36 minutes against 68 (measured, 47% less). `tests/quick.sh` for an edit to a number: about a minute. Next: events as data, Exile first (`NEXT_FRAMEWORK.md`).

### 2026-12-08 09:46, events as data
- Tom, on the plan in `NEXT_FRAMEWORK.md` (events as data, Exile first): "Go".
- **BUILT 2026-12-08**:
  - `events.js` now holds EVENTS: each event's name, icon, who it leaves behind, its stages, and for each stage its controls from a short standard list (status, who, where, how, left, option, line, button), or the name of a hand-built panel. `crew.js` draws them with one piece of code (`drawStage`); the 130 lines of if / else are gone.
  - Hand-built panels kept, because they are truly their own: the challenge's set-up and result, the vote, reading the votes, tree mail (and the torches button on a locked Tribal).
  - Bring them in and Send home are written once and shared by the events that have them.
  - Nothing changed for the host: every stage in 78 states was compared before and after, identical.
  - The checks: `node tools/check_survivor_events.js` (571 checks on the shape) and `tests/events_data_test.py` (every name exists; change the data and the page follows).
  - Removed: the unused Play stage and its two helpers (it had no way to be reached since 2026-12-03).
  - Not folded in (changed on the second check): the older STEPS lists. The host page does not play them any more; they stay as the reference of the show's order.

### 2026-12-08 10:39, the framework complete
- Tom: "I want the frame work complete. All data to be perfectly sorted and categorized as required. Do these steps in the best and cleanest and safest order. Remember events are loose right now and we have the operating ti shape them to be the best tool for us." (the last part, as typed; taken as: events are still loose, and we have the chance to shape them into the best tool for us. A note to keep, nothing to build from it yet.)
- **BUILT 2026-12-08**, in this order (each step compared before and after; the values the game and the host page use are the same, value for value):
  1. An inventory of every number still in the code files.
  2. Into `catalog.js`: the computer players (body, brain, what they eat and carry, dials, styles, values, hours), reach (placing, the magnet, the flint rock), night, fishing, the island clock, the well, the boats' and the opening's timings, the grace before tools go home, and the fixtures the host places with their names.
  3. Into `events.js`: the standings and their words, the usual places, the prize boxes and the trips.
  4. A thing's name comes from the catalogue; the pictures no longer carry a second copy (44 names removed from `story_art.js`).
  5. LABELS: one line of plain words for each of the 73 dials. The check fails if a dial has none.
  6. The balance page: Dials shows every dial; new views Computer players, Play styles, Events.
  7. Tests by what they cover (`tests/tags.py`, `TAG=events bash runfast.sh`).
- Found on the way:
  - The firewood tree was not in the catalogue. It is now (RESOURCES.tree: at least 40 a camp within 36 tiles, 2 sticks each, all back after 8 hours). Those numbers sat in two places (`world.js` and the fire's dials).
  - `world.js` held a second copy of how many palms, rocks and bamboo a camp has (24, 24, 5). Nothing read it. Gone.
  - The boat ride's length (270) was written in two files. One now.
  - The sleeping mat is a craft but not a thing in THINGS. Left as it is; noted.
- Changed on the second check: the season's set-up, the schedule's kinds and the challenge games stay in `season.js`, `schedule.js` and `games.js`. Each already has one home and a check.
- Not data, on purpose: where things sit on a screen, colours, how a picture is drawn, how long a press is held.

### 2026-12-08 11:35, a sorting pass, then the economy sweep
- Tom: "Great do a pass to make sure things are sorted and grouped in the industry standard and logical way. Then proceed to do the economy sweep".
- **The sorting pass: BUILT 2026-12-08.** Values unchanged (the catalogue compared part by part before and after).
  - The dials in `catalog.js` are grouped by what they are about: the body, the camp, carrying and reaching, getting food, the world, travel, away. The words for them follow the same order, and so does the balance page (it was alphabetical).
  - Two lists that were still in the host's code moved to data: the 22 landings (`set_landings.js`, new) and the kinds of idol and advantage (`catalog.js`, PRESETS).
  - `RULES.md`, "Where data lives", says the order inside the catalogue and that a new entry goes in its group.
  - Caught by the check on the way: two labels (the opening's film shots) dropped out while reordering; the check failed until they were back.
- **The economy sweep: DONE, NOTHING CHANGED.** Findings, tables and Claude's recommendations are in `ECONOMY_SWEEP.md`; the sums are `node tools/survivor_sweep.js`. Waiting on Tom: the palms (24, 36 or 72), wood, bamboo outside the bounds, the spear, the chair.

### 2026-12-08 12:22, the economy is tuned over a whole season (by voice). LOGGED, NOT BUILT
- Tom, after the sweep: "I feel like there should be kind of an equal balance of all these things" (food, materials, time).
- The frame first: "we're tuning the economy without knowing how long a season is supposed to be. So, what I think we should do is start by spreading out our economy over one season ... of the standard days and then using that to base our score to start with the widest frame and then fill in sort of the curve that we want".
- Building lasts: "I want the first kind of like week almost, or the first few days to be spent building, and then maybe even the first couple weeks to be building, and the whole point is to kind of like incrementally get better as a tribe over the season".
- After the merge: "once the merge happens then things are kind of really cooking ... a lot more baskets ... maybe ... a set of fishing gear for everyone to share still ... everyone kind of has this idea of how to play, and that's when things kind of like take off a little bit, and the game sort of is meant to stabilize. And be sort of just a bit of a ... commitment check".
- So (Claude's reading): the season has a shape. Early: scarce, building. Middle: the tribe gets better step by step. After the merge: plenty, steady, and what counts is who keeps showing up.
- Open, to ask: how many days a standard season is (Settings starts at 3 days today; this talks in weeks), and on which day the merge falls.
- 12:24, the words: "I'm referring to weeks because that's how the survivor players interact with the game in a org online ... they do it by week ... But the game is measured in days ... what I need to do is start referring to the game in terms of days just like the show, and spread it out. So I think we should go with the amount of days that are truly in a show of Survivor, go with the official rules."
  - So: the game is counted in days, like the show. A standard season is the show's number of days.
  - The show has two (checked 2026-12-08, Entertainment Weekly and others): 39 days for seasons 1 to 40 (season 2 ran 42), and 26 days from season 41 on, which the host has said is here to stay; season 50 kept 26. Open: which of the two is ours.
  - Open too: how long one game day lasts in real time for the players (today a game day is a real day).
- 12:25, **a standard season is 26 days:** "Let's go with 26 for now, unfortunately, because it is the new era. So let's just try to stick with what is current." (Claude had picked 39 for the longer building stretch; Tom chose the current show.)
  - By the rule of 2026-12-03 ("we probably still want to use the real world days as the day"), 26 game days are 26 real days. To confirm with Tom, since it sets every rate.
  - Open: the day of the merge (said on the call as about day 12 to 14 for the new era: from memory, to be checked against a source before anything is built on it).
  - NOT BUILT: Settings still starts a season at 3 days.
- 12:26 to 12:30, by voice: asked whether a framework begun this way "can be tuned ... to a different schedule and timetable" (yes: the economy as a shape over the season, with the season's length and the real time of a game day as dials). Then: "I'd like to know about the industry standard way of handling a game like this, and how they make the days work. Before I start trying to come up with something crazy due to my inexperience." Told: three clocks kept apart (real-time timers for hunger, regrowth and sleep; the day number as a label that moves on by round; the sky as a short loop).
- 13:26, typed, **the two ways ORGs are played. Both are to be served:** "We should be thinking about both."
  - **Survivor Fantasy Live:** "Monday- reward challenge / Tuesday- immunity challenge / Thursday- results from challenge and tribal". "Fantasy live follows the same tribe break up as the show. Same number of players etc." So one round a week.
  - **Prime time:** "Sunday- immunity challenge + tribal / Monday- immunity challenge + tribal / Thursday-immunity challenge + tribal / Friday- immunity challenge + tribal", "With a reward challenge sometimes tacked with immunity." "Prime time has 24 and breaks it up in tribes of sometimes 2,3or 4." So four rounds a week.
  - Claude's sums (C): Fantasy Live at a round a week is about 13 weeks, 91 real days, for the show's 26 days. Prime time, 24 players down to a final three at one out a Tribal, is about 21 rounds, a little over 5 weeks, 37 real days.
  - What it means for the economy (C): hunger, thirst, fire and sleep run on real hours and are the same in both. What a camp has for the whole season (coconuts) must scale with the season's real days, or Fantasy Live starves and Prime time never feels it. Building milestones are set as a share of the season.
  - **A conflict to settle:** 24 players in 2 or 3 tribes is 12 or 8 a tribe. The rule of 2026-12-05 is "six slots max" a tribe. 4 tribes of 6 fits; 2 or 3 do not.
- 13:28, typed, to the question whether a tribe should hold up to 12: "But think about the merge, and people being voted out as the game goes on."
  - Claude's reading (C): a tribe's size is not fixed. It shrinks with every vote, and at the merge everyone left lives in one camp (2026-12-03: where they go is in the Merge button's settings), which is more than six in either format. So "six slots max" can only be about how a season starts, and the economy cannot be tuned for "a tribe of six": it has to be tuned for each player, each day, with what a camp gives following how many live there.
  - Sums (C): over a season, Fantasy Live is about 1,155 player-days (18 down to 4, a week a round); Prime time about 515 (24 down to 4, four rounds a week). At two meals a day that is about 2,300 and 1,030 meals.
- 13:28, typed, **the merge:** "Merging means the other camps are no longer in play and everyone now playes for the same stuff at one camp".
  - So after the merge there is one camp in play, and what it gives is all there is, for everyone left.
  - Claude's sums (C), with the merge at about six in ten of the cast left (the schedule's rule): Fantasy Live 11 players, Prime time 14. At two meals a day that is 22 and 28 meals a day from one camp, which gives 6 grubs a day and whatever is left of its 72 coconuts. Without fish that is the tightest moment of the season, not the plenty Tom described at 12:22. Fish (the shared spear he named) are what closes the gap: they never run out and cost time at the game.
- 13:30, typed, on whether the fishing gear should come in at the merge: "It's fine however it goes. I was only theorizing. The game should be exciting the whole time lol."
  - So the shape of 12:22 (build early, take off at the merge, a commitment check after) is a thought, not a decision. Nothing is fixed about the spear or the merge camp. The one aim to tune to: exciting the whole time.
  - Standing from this talk: a standard season is 26 days; both ORG formats are to be served; after the merge one camp is in play.
- 13:32, typed: "Think about adding other structures or things to upgrade etc. we can boost the economy with other plants and items and other things to add along the way like how other similar games might do it industry standard."
  - A thing to think about, not to build. Claude's answer (ideas, marked as such) was given in the chat the same minute: tiers that each need the last one's output, upgrades to what stands, made materials, slow-growing food plants, and upkeep (the storm). What is already decided and not built (shelter, raft, bench, hammock, baskets, pillow, tarp, twine as an idea, the storm) comes first.
- 13:32, typed: "Lay it all out too   Go."
  - **DONE, AS A PROPOSAL. NOTHING IN THE GAME CHANGED.** `SEASON_PLAN.md`: a 26-day season laid out for Fantasy Live and Prime time, round by round (who is left, what they need, what the land gives), the rule of four clocks, a building ladder of four tiers, new food, and what Tom would need to decide. The sums: `node tools/survivor_season.js`. Every number in the plan is Claude's.
  - Found: Fantasy Live runs out of coconuts in week 2 of 15; Prime time's last almost exactly to the merge; the merge is the hungriest moment in both.
- 13:36, typed: "We could also try to calculate how it would be if each camp was just dumped with each resource it needed over a season with out growing back. Just as a start point for visual".
  - **DONE (sums only):** `SEASON_PLAN.md`, section 7; `tools/survivor_season.js`, `stocked`. A camp to the merge: 57 palms (Prime time) to 164 (Fantasy Live) in place of 24, 37 bamboo stands in place of 5, 20 screw pines in place of 12, and 210 to 588 firewood trees for a fire lit all day. The merge camp needs its own stock on top. Nothing in the game changed.
- 13:37, typed: "Then dial back the yealds or the rates to control how much can be done week to week".
  - Claude's reading (C): two dials for each resource. How many plants stand is for the look (section 7 of `SEASON_PLAN.md` is the full-season count). What each gives, and how fast it comes back, sets how much a tribe can do in a week. Regrowth days = plants x 7 / what a week should give.
  - A week's budget for a camp of six (C): food 84 meals needed (the 6 grubs a day already cover 42, half); wood 168 sticks for a fire lit all day; bamboo about 57 a week in Prime time and 20 in Fantasy Live for the ladder to last to day 19.
  - **A conflict to settle:** a stock that never grows back cannot be paced week to week, because a tribe can take it all on day one. Pacing needs things to come back at a rate. Coconuts were decided not to grow back (2026-12-06: "Yes. Keep it that way."). Fronds, leaves and bamboo already come back.
- 13:40, typed: "That's why we can control the rates too on top. So we can still have the filler look but with regrowth. This means our dying palm needs ti be reconsidered as well".
  - So: many plants for the fuller look, with regrowth, and the rates as the control. **This reverses 2026-12-06 ("Coconuts do not grow back ... Keep it that way"): coconuts may grow back.** LOGGED, NOT BUILT; no rate chosen.
  - **The dying palm is open again** (today: a palm that has given its 3 coconuts gives no more, and one stripped of all 3 fronds is dead for good). Claude's three options (C): palms never die; stripping still kills; a stripped palm rests bare for a set time and comes back (Claude's pick).
- 13:43, typed, on the resting palm: "That could be the lever we use so palms reset by merge".
  - So the leaning is the resting palm (a stripped palm stands bare, then comes back), with its rest as the lever, set so the palms are whole again by the merge. LOGGED, NOT BUILT. "Could be": a leaning, not yet a decision.
  - Claude's note (C): the merge falls on game day 13 in both formats (52 real days in Fantasy Live, 18 in Prime time), so the rest is best counted in game days or tied to the Merge event itself. It also answers the sweep's finding that the merge is the hungriest moment: the one camp left in play starts whole.
  - Open: a fixed rest, or everything comes back when the host fires Merge.
- 13:43, typed, to "should all palms come back when the host fires Merge?": "The reset can be tuned so that the early palms will be reset by merge."
  - So: not an event. A stripped palm rests for a set time, and that time is tuned so palms stripped early are back by the merge. LOGGED, NOT BUILT.
  - Claude's number (C): a rest of 12 game days. Stripped on day 1, back on day 13, the merge. That is about 48 real days in Fantasy Live and 17 in Prime time. A palm stripped later is still bare at the merge: early greed is forgiven, late greed is not.
- 13:45 to 13:47, typed: "What would the industry standard way be?" Told: things that are gathered do not die; they go bare and come back on a timer, a unit at a time; one rule for every plant with only the numbers differing; stripping one bare may add a longer wait; the timer follows the game's own clock. Tom: "I like the slowly growing back aspect."
  - So: plants come back slowly, a unit at a time. LOGGED, NOT BUILT. Still open: one rule for every plant (palm, pine, bamboo, tree), and whether stripping one bare adds the longer rest on top.
- 13:48, typed, on the longer rest for a plant stripped bare: "That should be its own curve. More time between the first and second than the second and third to grow back".
  - So: regrowth is a curve, not one rate and not a separate rest. The emptier a plant is, the slower the next one comes; the nearer full, the faster. LOGGED, NOT BUILT.
  - Claude's reading and numbers (C): for a palm of three fronds, from bare: 6 game days to the first, 4 to the second, 2 to the third. Take one from a full palm and it is back in 2; strip it and it is 12 to full, which is the merge for a palm stripped on day 1 (13:43). In the catalogue this is one list a resource (the wait for each unit, by how many are on it), so every plant can have its own curve.
  - It replaces the separate "rest" of 13:40 to 13:43: the curve does that job.
- 13:51, typed, **the curve confirmed:** "Yes that's accurate." (slowest from bare, fastest when nearly full). And: "I think I was only thinking of the literal time [between] the fronds only. You seem to be suggesting that the amount of time it takes for it to start growing back, period, should also be longer, depending on what it was stripped at. But I guess we're saying the same thing in slightly different ways."
  - So: one list of waits a plant. The wait before the first unit on a bare plant is just the first number in it; there is no separate delay. The numbers (6, 4, 2) are Claude's, to be turned. NOT BUILT.
- 13:52, typed, **one system for every plant:** "This system should be universal across all plants Is that correct? Because this can work for coconuts too, right?" Claude: yes.
  - So: every plant uses the same rule (what it holds, and a list of waits for each unit to come back), and only the numbers differ. That covers a palm's fronds and its coconuts (each its own list), a screw pine's leaves, a bamboo stand's canes and a tree's sticks. LOGGED, NOT BUILT.
  - This settles the open point of 13:47 (one rule for every plant) and makes coconuts grow back (13:40).
  - Not plants, so not in it (C): the grubs under rocks (6 a camp a day, in rocks chosen at random) and fish.
- 13:54, typed: "Let's think plants first. Then food. Please re run the calculations with these new facts and ideas".
  - **DONE (sums only; nothing in the game changed):** `SEASON_PLAN.md`, section 8; `tools/survivor_season.js`, CURVES, `plants`, `foodAgain`. Claude's numbers (C): 48 palms (3 fronds, waits 6, 4, 2 game days; 2 coconuts, waits 24, 12 real days), 20 screw pines (3 leaves, 6, 4, 2), 20 bamboo stands (3 canes, 3, 2, 1), 60 firewood trees (2 sticks, 4, 2 real days).
  - Found: care pays double (a plant never stripped gives about twice as much); firewood becomes a real job; bamboo just covers the ladder; fronds are far too many (372 to 600 against 31 needed); food is too easy before the merge (the land covers 83%, then over 100% as tribes shrink) and crashes at the merge (36 to 45%).
- 13:59, typed, **the target is perfect management:** "Yeah, we should be tuning these numbers for perfect management, and that should be how to maximize a season. We shouldn't be trying to account for poor management."
  - So: every number is sized so that a tribe that manages its plants perfectly gets exactly what a full season needs. A tribe that manages badly falls short, and that is meant. LOGGED, NOT BUILT.
  - It changes the run of 13:54 (section 8 of `SEASON_PLAN.md`): there bamboo was sized so even a tribe that strips everything finishes ("enough either way"). By this rule that is too generous. With care, a camp of the size tried gathers by day 19 about 440 bamboo, 600 fronds and 250 leaves, against a ladder that costs 221, 31 and 60.
  - Two ways to close that (C): fewer plants or slower waits (against the fuller look), or bigger costs (Tom's own idea, 05:28: "we could make things cost more ... bigger in the numbers").
- 14:02, typed, **costs are sized last, and they go up:** to "Bigger costs, or fewer plants?": "Yes. Perfect idea. Our costs were guesses anyway. We always knew that we would need to retune the costs based on what we learned about our economy as we went, because we came up with the cost first. I like the direction we are headed."
  - So the order of tuning is: 1. how many plants stand (the look); 2. the regrowth curve (the pace); 3. what things cost, sized to what a perfectly managed tribe can gather over a season. LOGGED, NOT BUILT.
  - Every cost set so far is open to change by this, the decided ones too (the shelter's 72 bamboo and 24 fronds, the raft's 36, the bench's 12, the table's 24, and the rest). No new cost is chosen yet.
- 14:04, typed, **keep it tunable; easier, not faster:** "We also have to keep this tunable and think about other levers at our disposal, like creating new things to build, like fish traps, which can both make you use resources but also can make you gain resources faster, like fish, or not necessarily faster but easier. Maybe that's the key. We don't necessarily have to make the resources come faster. We can just make them come a little easier and a little more passive."
  - So: a second kind of lever beside counts, curves and costs. Things to build that cost resources and then bring resources in with less work (the fish trap is his example). Progress in a season is the same resources coming easier, not more of them. LOGGED, NOT BUILT; a direction, no thing chosen.
  - Claude's notes (C): this is the usual late-game step in such games (the work turns from doing to tending). Two cautions from the log: passive points were flagged on 2026-12-03 (the fire and sleep earn with nobody playing), so a passive build should bring in resources, not points; and a cap on what it holds until someone empties it keeps players coming back.
- 14:07, typed: "Let's add fish traps for sure. They also can have a rate lol. No garden. Not on theme. We need on theme things."
  - **Fish traps are in.** A thing to build that catches fish with nobody there, at a rate of its own. LOGGED, NOT BUILT: no cost, rate or limit chosen.
  - **No garden.** It is not on theme. Struck from the proposal in `SEASON_PLAN.md` (it was Claude's idea, tier 3).
  - **A rule for every idea from here: on theme.** What is added has to belong on a Survivor beach.
  - Claude's note (C): a trap fits the one system of 13:52 as it stands (what it holds, and a list of waits for each fish), so it needs no rule of its own.
- 14:09, typed: "Making a fire bigger I like. [But] you have to build on top of your existing fire pit? what happens [when you] start a build and you don't have enough to finish it? Does that mean that it just stays there or can you cancel the build? What happens to the resources if you cancel the build with a bunch of resources in there already?"
  - **Liked: making the fire bigger** (the stone ring idea). LOGGED, NOT BUILT.
  - What the game does today, told to him: a building site stays where it was set, holds what has been put in, shows what is still needed, and scores nothing until it is full. A player cannot cancel one; only the host can remove it.
  - What the log says: nothing on cancelling. 2026-12-07: "I don't want things to be able to be deconstructed for materials after they're built. I want the materials to be a real investment cost."
  - **Open, his three questions:** is an upgrade built on top of the thing it upgrades; can a build be cancelled; what happens to what is already in it. Claude's suggestions (C): an upgrade is a site set on the thing itself, which keeps working meanwhile; a site can be taken back only while it is empty; once anything is in it, it is committed and stays until finished.
- 14:12, typed, **cancelling a build, settled:** shown three ways (never; any time with everything back; only while empty), of the third: "C is good."
  - So: a building site can be taken back only while it is empty. Once anything has been put in, it is committed: it stays until it is finished, and nothing comes back out. LOGGED, NOT BUILT (today a player cannot take a site back at all).
  - Still open from 14:09: whether an upgrade is built on top of the thing it upgrades (Claude's suggestion, not answered).
- 14:12, typed: "This needs to be part of our tuning. Also a bigger fire needs more wood. So you need more wood to keep it burning on its level 3. It should be harder to keep a bigger fire lit and get points from it. So if you try to commit to a big fire without being ready for it, then it needs to maybe somehow not be worth it, or I don't know, maybe penalize you. Just a thought."
  - **Upgrades and taking a site back are part of the tuning.** LOGGED.
  - **A bigger fire burns more wood and is harder to keep at its top level.** LOGGED, NOT BUILT. The penalty for committing unready is "just a thought", not a decision.
  - Claude's suggestion (C): no separate penalty is needed. If a bigger fire burns each stick in half the time and pays more only at its top level, a tribe that cannot feed it earns less than it did with the small one (the same 24 sticks keep it lit half the day), and it cannot go back, because nothing built is taken apart. Being unready costs by itself.
- 14:25 to 14:26, typed: "Does firewood regenerate tho?" (told: today yes, 2 sticks a tree, all back 8 hours after the first; under today's one system, a stick at a time). Then: "So now we can tune and see how a tribe would need to handle the wood to achieve a large fire and also keep it going."
  - **DONE (sums only):** `SEASON_PLAN.md`, section 10; `tools/survivor_season.js`, `fire`. With a tree of 2 sticks and waits of 4 and 2 real days (C), 96 firewood trees a camp is the number at which perfect care gives exactly the 48 sticks a big fire burns in a day; stripped trees keep it lit 16 hours; sticks grabbed as they show only just keep a small fire lit. Nothing in the game changed.

### 2026-12-08 14:30 to 14:38, the big fire, by voice. LOGGED, NOT BUILT
- On what a bigger fire pays: "What if it didn't give more points? What if it only cooked faster?" A thought; Claude agreed (the fire already pays for being lit; faster cooking matters most after the merge, with 11 to 14 at one fire). Not confirmed as a decision.
- A way out of a bad upgrade: "If a fire pit goes out, you can build another one if you have the rocks for it." "So if you try to build a big one, you're just going to have a small one that's waiting to be big ... maybe once you start piling the rocks in ... that pit sort of just like stops working until you fill it up. I know that might be a little different than what we just talked about, but I'm just trying to think of a way of making it so that if a team tries to upgrade their fire pit too early or decides that they don't like it, they can just let it go out. And then once it goes out, then they can build another fire. I don't know if right now we have the ability to build more than one fire."
  - His thoughts, not decisions: a pit being made bigger stops working until it is full; a tribe can let a fire go out and build another pit, small again, if it has the stones.
  - What is true today, told to him: players cannot build a fire pit at all; the host places them. A player-built pit (a stake, 8 carried stones) was decided on 2026-12-03 and is not built. The host can place more than one, and the score counts each fire, so two lit fires in a camp would pay twice.
  - Differs from 14:09 to 14:12 (Claude's suggestion that the fire keeps burning while it is upgraded, and "no way back"). To settle.
- 14:40, by voice, **only one fire pays:** "it doesn't matter how many fires you put down, you only get points for one. I think the system already kind of works like that. But ... if it worked like that, then you could start halfway building a large pit, realize you don't want to do it anymore, and then go build another small pit, and use that. And you're only ever gonna get one point."
  - So: a tribe is paid for one fire however many it has. A half-built big pit can be left, and a small one built beside it and used. LOGGED, NOT BUILT.
  - Claude's correction, told to him: the game does not work like that today. The score counts every fire in a camp (`scoreSources` in `crew.js`), so two lit fires pay twice. What already counts once is a build ("one of each kind counts", 2026-12-07); that is likely what he had in mind.
  - It fits 14:12 (a site with anything in it is committed and nothing comes back out): the half-filled big pit simply stays, with its stones lost to it.
  - Open: which fire pays when more than one is lit (Claude's suggestion: the best one), and whether the pit being upgraded stops working until it is full (his thought at 14:38).
- 14:40, by voice, a moment later, **or every lit fire pays:** "Oh, wait a minute. That could be interesting though, right? Like if you have the ability to keep two fires lit, then sure, why shouldn't you get points for that, right?"
  - A thought that turns the line above round; neither is settled. It is how the game scores today.
  - Claude's sums (C), from section 10 of `SEASON_PLAN.md`: with 96 firewood trees, perfect care gives 48 sticks a day, which is one big fire all day or two small fires all day. So wood is the limit by itself, and a well-run tribe gets a real choice: two small fires for the points (up to 144 a day against 72), or one big fire for the faster cooking (his thought at 14:30). A tribe that strips its trees can hold only one.
  - To watch: the fire pays with nobody playing (flagged 2026-12-03), and this doubles it.
- 14:40, by voice, **back to one fire pays, because of farming:** "But ... that's a way of farming. If you can get points for having lit fires, that's a way of farming. We put controls like that in so that people can't farm."
  - So the thought of paying every lit fire is dropped, by his own catch. **One fire pays a tribe, however many are lit.** LOGGED, NOT BUILT (today every fire pays: to change).
  - It is the same control as the ones already in: one of each kind of build counts (2026-12-07), and sleep pays for at most 10 hours a day (2026-12-03).
  - Still open: which fire pays when two are lit (Claude: the one at the higher level).
- 14:41, by voice, **the fire that pays is the one at the higher level:** to "when two fires are lit, the one at the higher level is the one that pays. Okay?": "Yes, they can have a higher level. They can have one fire be the fire that they keep as like their peak fire, and then the other ones could be ... their other little fires for whatever else they want. And actually, currently, we don't even have any incentive ... for anyone to make multiple fires. Like, I think making multiple fires is technically a waste according to how the game is".
  - So: of a tribe's lit fires, the one at the highest level pays. The rest pay nothing and are there for use. LOGGED, NOT BUILT.
  - On "a waste" (C): once one fire pays, a second one earns nothing, as he says. What a second fire is still good for: a second pot's worth of cooking (a pot has three places, and after the merge 11 to 14 people share a camp) and light at night. Players cannot build a fire today, so none of this shows yet.
- 14:42, by voice, asked to look into whether more than one fire is a waste. What the game does today (checked in `data.js` and `crew.js`):
  - **Points: not a waste today, the opposite.** Every fire in a camp pays, so a second fire the host places doubles a tribe's fire points. This is the farming gap that "one fire pays" (14:40) closes.
  - **Cooking:** a fire cooks only with the pot on it, and a tribe has one pot unless the host gives another. So a second fire cooks nothing without a second pot.
  - **Light:** every lit fire lights the ground round it at night.
  - Players cannot build a fire; only the host places one. So a tribe has a second fire only if the host gives it one.
  - Once one fire pays: a second fire is worth light, and a second pot's cooking if there is a second pot. Nothing else.
- 14:43 to 14:44, by voice, **what a tribe brings to the merge:** asked "do tribes usually bring their gear with them and have a second pot at a merge?", told yes in general, then asked "each tribe's pot comes with it to the merge camp?": "Yes, that's good." And: "we have a setting for what tribes start with. And then maybe we need another setting for what tribes merge with. And by default, it's set to everything. But then there's the option, of course, to deselect things."
  - **So: a tribe's things come with it to the merge camp, its pot too.** And a new setting beside "Tribes start with": **what tribes merge with**, everything ticked to begin with, each thing able to be unticked. LOGGED, NOT BUILT (the "maybe" is his; the default is his).
  - **A correction on the source (Claude):** what was said on the call about the show (that rewards and supplies follow a moving tribe, and that the first season allowed three set items) could not be confirmed when checked. A search on 2026-12-08 found only that tribes pack up and move to one camp at the merge (for example a tribe packing up and heading to the other's camp, and a boat taking everyone to one tribe's beach); nothing found says what gear goes along, and there is no published rulebook. So this rule stands as Tom's choice, not as the show's rule.
- 14:45, by voice, **the setting is the rule; the event is the choice:** asked whether the view shows the items in play or the kinds of item, and told kinds in Settings and the actual things in the Merge event: "That's a great solution because you're right. They're two different things. The settings are the game rules ... which indicate what the maximum would be. But then in the actual gameplay, that's when you're doing the event. And the event is where you can change or choose."
  - So: **Settings, "Tribes merge with"** lists kinds of thing, like "Tribes start with", and is the most that may come. **The Merge event** lists what each tribe really holds that day, inside that most, for the host to untick. LOGGED, NOT BUILT.
  - It joins what the Merge event already has to ask (2026-12-03: where the merged tribe lives, an existing camp or a fresh one).
- 14:46 to 14:47, by voice. Asked where things stood, then: "the other thing that we need to also think about are different sorts of mechanisms to add, like fish traps ... as levers while we all tune these numbers. And also think about the eliminations and that rate of people leaving and then the merge and how that changes with the group coming all at once." Claude offered one season model, round by round, with the head count falling, the jump at the merge and the levers set into tiers, tuned for perfect management, on the assumption that building materials and tiers count game days.
  - **Building materials and tiers count game days:** "I believe that's the way we should do it because that's the best way that we can scale it. Is that correct?" Claude: yes. So one building ladder serves both formats, and a game day is 4 real days in Fantasy Live and 1.4 in Prime time. LOGGED, NOT BUILT (today everything counts real hours).
  - The other half of section 2 of `SEASON_PLAN.md` goes with it and is not yet confirmed by him: hunger, thirst, sleep, the fire and daily food stay on real time.
  - The cost he should know (C): in Fantasy Live a plant comes back four times slower by the clock on the wall than in Prime time.
- 14:48, by voice: "Yes, let's do that. It sounds like a good way for you to begin." (the season model, as a proposal). Then, 14:48 to 14:49, a question, not a decision ("No, no, I'm asking"): "So the belly and the thirst and the point rate should also be hooked or pinned to the game days as well."
  - Claude's answer (C): yes, and it is better than the four clocks of `SEASON_PLAN.md`, section 2. With everything on the game day there is one clock; "eat twice a day" means twice a game day; a season's points come out the same in both formats, so scores can be compared; and food needs no sums of its own for each format. What it costs: in Fantasy Live a full belly lasts about two real days, and in a very fast season (a round a real day) about six real hours, so a lowest length for a game day may be wanted. NOT DECIDED.
- 14:55, by voice, **the slinky:** "If we have everything run on game days, then we can take that almost like a slinky and then you use it and put it between any number of real days. And then the schedule for the real days ... that the org players will use will map to what the game days are. So it'll say ... on this day to this day will be ... day one, and ... from this day to this day will be day two, and so on and so forth."
  - His thought, and his answer to his own question of 14:49: **everything in the game counts game days** (plants, building, hunger, thirst, the fire, the points), and **the schedule says which real dates each game day covers.** A season is 26 game days stretched over however many real days the host sets. LOGGED, NOT BUILT; "here was my thought", so a strong leaning, to confirm.
  - What follows (C): a game day need not be the same length as the next (day 1 may run Monday to Wednesday, day 2 Thursday to Sunday), and everything slows or quickens with it. The players' schedule shows the real dates beside each day number.
  - **This reverses 2026-12-03** ("we probably still want to use the real world days as the day, and just consider one day having multiple day and night cycles in the game"). The sky's day and night stay a short loop of their own.
  - It replaces the four clocks of `SEASON_PLAN.md`, section 2, with one.
- 14:55 to 15:00, by voice, **the frame, said yes to:**
  - Old era: "we have new era. Do we need to think about old era?" Told: tune for 26, keep the day count as a setting, no sums for 39 until a host wants it. "Okay, let's try it."
  - The slinky, checked at his asking: 26 coils, one a game day, the same happening inside each; each coil can be pulled to its own length.
  - Episodes: "Have we been thinking of this all wrong in terms of days when we should be thinking in terms of episodes?" Told: both. The host sets dates for episodes (a challenge and a Tribal); the game days fall between them; the economy stays in days. "That kind of matches what I was picturing".
  - The off time: camp life, confessionals, gathering and building happen while the game days run between the events. How often a player needs to log in follows the stretch (every couple of real days in Fantasy Live, nearly daily in Prime time): "yes, it does."
  - **"I think we're on the right track here. And with that, I'm giving you my verbal yes that I want you to proceed with your actions."** Then: **"Build."**
  - **DONE on that word, the season model:** `SEASON_PLAN.md`, section 11; `tools/survivor_season.js`, MODEL and `model`. A proposal; nothing in the game changed by it.

### 2026-12-08 15:06, how the numbers are picked (by voice)
- Claude had held back from building because the numbers were its own. Tom: "have you already forgotten that the numbers are being picked between me and you in a collaborative fashion? Because I am not capable of calculating these numbers and understanding what the curves need to be. So I'm relying on you to be my eyes into the data and the mouthpiece ... for the data to speak to me and to tell me where the data needs to go, where the economy needs to go. Please understand this."
- **So, a working rule:** Tom sets the direction and says what the game should feel like. Claude works the numbers, says what the data shows, and recommends. When Tom says build, Claude's numbers go in as the starting point: marked (C), kept in `catalog.js` where they can be turned, and reported. Claude does not wait for Tom to choose each number.
- **"Build" (15:00) covers the talk of 12:22 to 15:00,** with the numbers of the season model (`SEASON_PLAN.md`, section 11). The order, safest first, each with all tests passing: 1. one fire pays; an empty site can be taken back. 2. one regrowth system for every plant. 3. everything on game days. 4. the plant counts. 5. the costs and the fish trap. 6. the merge and what tribes bring.
- 15:08, by voice, **the spear is won, not given at the start:** "It's a reward to win. I believe the ... official rules don't really let people start with spears."
  - So: no tribe starts with a fishing spear; it comes as a reward. LOGGED. It answers the sweep's question (the spear decides whether coconuts matter) and fits the season model: before the merge a perfectly run tribe feeds itself without one; after it, the spear is what closes the gap. (What the show's rules say about starting gear was not checked; it is logged as his rule.)
  - In the game today the spear is in the host's list and is not in the "Usual" starting set, so nothing needs changing for this.
- **BUILT 2026-12-08, step 1 of the build: one fire pays a tribe.**
  - Of a tribe's fires, the one at the highest level pays, moment by moment; the rest pay nothing. Two fires at high earn 3 an hour, not 6. A tribe's fire points are one line on the host's score ("NE Tavua fire"), however many pits it has.
  - A season already running keeps what its fires had earned; the rule holds from then on.
  - A fire away from any camp pays nobody, as before.
  - Test: `tests/one_fire_test.py`.
- **A correction (Claude): an empty site can already be taken back.** At 14:09 Claude told Tom a player cannot cancel a building site. That was wrong. The game has had it since the sites were built: the player who set a site can take it down while nothing is in it (A on the site, TAKE IT DOWN). Once anything is in, it stays. So the rule settled at 14:12 was already the game's, and nothing was built for it. One difference left open: only the player who set it can take it down, not a tribemate.

### 2026-12-08 15:08 to 15:35, open questions answered, and the two Tamagotchis (by voice). LOGGED, NOT BUILT unless said
- **A tribe may hold up to 12.** Asked "Should a tribe be able to hold up to 12?" (Prime time's 24 in 2 or 3 tribes): "Yes." **This reverses 2026-12-05 ("six slots max").**
- **Rain wears the shelter's roof down; fronds mend it.** On fronds having nothing to do after the merge, and Claude's idea of roof upkeep: "I like that, but the storm is what fully breaks the shelter, so it should just be the rain that wears it down. That gives rain another thing to do besides keeping a fire down." So: rain wears the roof, fronds repair it, and a storm still breaks the shelter outright (2026-12-02).
- **Bamboo outside a camp's bounds is evened out.** On Tavua South-East's 31 stands within 60 tiles against 5 elsewhere: "Yes, it needs to be evened out."
- **The big fire only cooks faster.** "Only cooking faster, no more points." Settled (it was a thought at 14:30).
- **Making a fire bigger, settled:** "a fire pit that isn't built cannot be lit. And if you go to upgrade a fire pit and you put the stones in, you can't take them out. That's part of our rule. So you're just going to have a half built or quarter built or one eighth built large fire pit." Asked whether the fire then goes out with the first stone and stays out until the last: "That's how I want it, I guess, because ... we still have that timing where you can undo your build as long as you don't commit the resource." So: the upgrade is a site on the pit; while the site is empty the fire burns and the site can be taken back; the first stone puts the fire out, and it cannot be lit again until the big pit is finished.
- **The two Tamagotchis.** "I imagine there's a bit of the same sort of feeling you get when you're playing Tamagotchi." Claude: the camp is a pet the whole tribe shares. Tom: "I was thinking of the Tamagotchi as the player and their avatar. But you're right. There's sort of two Tamagotchis. ... your character, but that's really more of an interface, a cursor, a mouse pointer, if you will, to the Tamagotchi that is your camp."
  - The personal one: belly, thirst, sleep. Only you can keep it alive. The shared one: the fire, the wood, the shelter and its roof.
- **Self, alliance, camp: where to push the tension, and the bench.** "where I want you to really think about pushing this tension is when it comes to the merge. Because then we have choices to make about benefiting ourselves or benefiting the tribe. ... you're also going to want to benefit maybe your alliance. And that is the idea behind the bench, where sitting on a chair can give you points, but sitting on a bench with a friend can give you both points. Now, when you're on a tribe together, that doesn't really matter because the tribe points are all you care about. But when you're in a merge, sitting on a bench with somebody ... really does hurt you in a way because you are also allowing somebody else to get those points. And you have to make sure that that is your friend. But just like in the show, then they're going to know that you guys are friends." "I want you to lean into that when it comes to the mechanics of the game. Having both camp benefit and self benefit. But also having a bit of a ... alliance team benefit".
  - **The wording he asked to have put in the notes** ("you put it very well. And I'd like for you to take the way that you put it and put that in the notes"): The camp is a shared Tamagotchi, and the mechanics should make players feel that: every action helps yourself, the camp, or both. While a tribe is together those are nearly the same thing, because the tribe's points are what matter, so helping the camp is helping yourself. At the merge that breaks. Everyone shares one camp but plays for themselves, so each mechanic should offer a third choice between selfish and communal: helping a chosen few, your alliance. The bench is the model. It pays both people who sit, so it is worth more than a chair, but only if you trust the person beside you, and everyone can see who that is. So the mechanics after the merge are designed with three in mind, self, alliance and camp, and the alliance benefit is always visible.
  - "there's other ... design space for different variations": the bench is the first example, not the only one.
- 15:51, by voice: "I need to know what the best order is that we need to start running things in right now." The order was checked again and changed in two places: the plant counts, the curves and the prices flip together in one step (so supply and costs never disagree between steps), and the merge is built before the things that only matter after it. The order is in `NEXT_BUILD.md`.
- **BUILT 2026-12-08, step 2: the one regrowth rule is wired in.** `catalog.js` has the rule (`grow`) and each plant's waits as a list (`gaps`); the game and the host page both use it, in place of six copies of the same sum. The waits are today's (a frond or a pine leaf every 2 days, a cane every 2 hours), so the game plays the same. The curves themselves come in with the numbers, step 4.
- **BUILT 2026-12-08, step 3: the game-day clock (the slinky).**
  - A season has one number: how many real hours a game day lasts. Settings, Schedule box, "A game day, real hours": 24 to start with, set before the season begins. Fantasy Live's 26 days over 105 real days is 96; Prime time's is 34.
  - Everything on the clock stretches with it: hunger, thirst, how long wood burns, what grows back, a coconut's wait, a rock's "today" and which rocks hide a grub. At 96 a full belly lasts 48 real hours.
  - Points are paid by the game hour (the belly, thirst, the fire, sleep, the chair), so a season scores the same however long it runs.
  - What is done at the screen does not stretch: cooking minutes, walking, the boats. The sky's day and night stay their own loop.
  - Left at 24, nothing changes: every table is as it was.
  - Tests: `tests/gameday_test.py` (at 96, the belly after 8 real hours is the belly after 2 in a real-day season, as full and with the same points).
  - **Not in it yet:** game days of different lengths in one season (each coil its own length); the players' schedule showing real dates beside day numbers; a shortest length; the computer players' own waits (how long they rest, how often they explore) still count real hours; the words "1 AN HOUR" and the host's "+3/h" do not say whether an hour is a game hour.


### 2026-12-08 17:17, the pace of a Fantasy Live season (by voice). LOGGED, A THOUGHT, NOT A DECISION
- Tom: "The only thing is that I would have reservation is that a fantasy live game sounds like it might just draw out a little bit long, but that is kind of the nature of fantasy live. To be fair, there's a lot of time in between to just talk and hang out and maybe doing things slower over time more paced out is better."
- Nothing changes. Where it bites (Claude): a Fantasy Live season is 15 rounds, 105 real days, against 26 game days, so a game day is about four real days. The game-day length is a setting, so the same season can run tighter (two rounds a week halves it) without touching any other number. The fast test season is where the pace can first be felt.
- 17:20, by voice, still thoughts: "That's a good point, thinking about the belly as one of several." And: "It occurs to me also, since you say that, we have the ability to add different incentive structures to the game based on how long it goes." Logged as an idea to come back to (a long season and a short one need not reward the same things); nothing built.

### 2026-12-08 17:27 to 17:29, the slinky stays whole for now (by voice). A DECISION
- Tom, 17:27: "Yes, you should log that as the rule because I think that's getting to the heart of what I'm trying to achieve here ... even though I do appreciate that the game would be drawn out ... having the eating like that seems like kind of a long time between eating, which gives you even more time to harvest, because those rates don't change, right?"
- Tom, 17:28: "just keep it the way we had it: stretch the slinky out end to end, change the ends, and we'll just let the rates be whatever they end up being ... and then once we have the game fleshed out more with everything kind of tuned how it is, then we can start thinking about bifurcating." 17:29: "Go."
- **The rule:** one clock for now. The belly, the thirst, the fire, the points and every plant all stretch with the game day, as built in step 3. A long season and a short one are the same game at different speeds. No number is tuned separately for a long season yet.
- **Later, not now ("bifurcating"):** letting some things keep their own pace in a long season (the belly as one of several clocks; different rewards by how long a season runs). Only after the rest is built and tuned.
- **His question, answered (Claude):** partly right. What a plant gives per game day does not change, because the plants stretch too, so a long season has no more to harvest. What does not stretch is what is done at the screen: walking, cooking, the boats. So in a long season a tribe has more real hours to do the same game day's work, and perfect management gets easier. That is the thing bifurcating would fix.
- **A flag (Claude):** "log that as the rule" answers something said on the call that did not reach this chat word for word. The rule above is what his next message spells out; if he meant something more, it is not here.

- **BUILT 2026-12-08, step 4: the numbers flip, as one change.** Every number is Claude's (C), from the season model, and sits in `catalog.js` to be turned.
  - **A camp's plants, within 60 tiles of its beach:** 48 palms (it was 24 within 25), 20 screw pines (12), 20 bamboo stands of 3 canes (5 of 6), 96 firewood trees. Every camp counts the same. The rule now also works on the wild land round a camp, not only inside its bounds (Tom: "Yes, it needs to be evened out"). **This reverses 2026-12-07: "the land outside is left as it is."**
  - **The waits, in game days, slowest from bare:** fronds 6, 4, 2. Pine leaves 6, 4, 2. Bamboo 3, 2, 1 (it was one cane every 2 hours). Sticks 4, 2 (they were all back after 8 hours).
  - **The palm rests.** Stripped of its fronds it stands bare (the old dead-palm picture), gives nothing, and is a palm again when the first frond is back, 6 days on. **This reverses 2026-12-06: "if you strip a palm of all its fronds, it will die."**
  - **Coconuts come back.** One a palm, back after 20 days. **This reverses 2026-12-06: coconuts do not grow back.** It differs from the model in one way: the model had half the palms bearing 2 with waits of 36 and 18; that needs palms of two kinds and a way to tell them apart, so every palm bears one. A camp starts with the same 48, and a palm shaken on day one bears once more before day 26.
  - **Firewood is counted and shared.** A tree's sticks were each player's own, so one player emptying a tree left it full for the next. They are everyone's now. Only a camp's 96 firewood trees drop sticks; they are spread in three rings (24 within 20 tiles, 36 out to 40, 36 out to 60) so every camp walks as far for its wood. Sticks are drawn at a tree's foot while it has any. Trees far from every camp give as before.
  - **Prices of what can already be built:** rack 4 bamboo (it was 2), chair 8 (6), torch stand 18 (12), table 36 (24).
  - **Computer players** take sticks and coconuts off the same counts as players. They used to take an armful from any tree, without end. They still walk to one tree or palm and gather the ones round it in the same stop.
  - Tests: `tests/numbers_test.py`; the bamboo, palm, fire, building and camp-count tests carry the new numbers.
  - **Not in it yet:** twine and the beach hibiscus; the new things to build (step 5); the host page still shows no count of what a camp has left.

### 2026-12-08, about 17:00 to 19:10, the belly and the bucket (by voice). LOGGED, NOT BUILT
What was said on the call reached this chat afterwards; it fills in the flag under 17:27.
- **Two meals a game day feels right.** Tom: "I think it feels right." In Fantasy Live that is a meal about every two real days; in Prime time about every 17 hours. (C)
- **A shortest game day of 24 real hours** (Claude's, with that rhythm): shorter and the belly wants feeding too often. Not built.
- **The belly is one of several reasons to log in**, not the only one (Tom: "That's a good point, thinking about the belly as one of several"). Each wants its own rhythm: the belly, a fish trap that fills sooner, tree mail, the bench.
- **The bucket.** Tom: "we just use 26 as our ... guidepost for the container size of a game of Survivor ... that's our bucket ... and we can map it to game days in real life. Is that what's happening?" Yes: the economy is tuned inside 26 game days; the schedule maps them onto real days (37 for Prime time, 105 for Fantasy Live).
- **The slinky stretched a little too far.** Tom: "you stretch it out a little too far, so that there's just a bit too much space. But if you were to cut those spaces in half, then that would be good again."
- **The rule he asked to log, for later:** keep meals about a real day apart, whatever the format. The way offered (C): camp days inside a game day, one dial (1 for Prime time, 2 for Fantasy Live); the belly and food run on camp days, building stays on game days, a meal pays half so a season scores the same. This is the "bifurcating" of 17:28: after everything is built and tuned on one clock, not before.
- **Is the slinky a standard method?** Tom asked. Yes: a time scale, one multiplier between the game's clock and the real one, as speed servers do. Coils of different lengths (to match episode gaps) are possible but make hunger uneven; Claude's pick is even coils. Not decided.

### 2026-12-08 19:11, the test season (by voice). BUILT AND RUN
- Tom: "Yes, let's start the test, get the data that we need, to start adding more data and of course I want a test page that I can see the view of the progress ... and I would like it to be visual if at all possible."
- **What it is:** computer players only, a whole season on a fast clock (`tests/season`). 18 players, 3 tribes of 6, 26 game days of 24 hours, nobody voted out, no merge. Each tribe starts with a machete, a pot and a fire pit. About 3 to 4 minutes a game day at first, a minute once the players have little to do. A page shows a picture of the first camp for every day and a chart for each thing counted.
- **What the first run found** (the numbers are in `tests/season/run_2026-12-08`):
  - Building holds. Everything that can be built was built by day 7 (rack and torch stand day 1; chair and table day 1 to 7). The plan aimed for the first rung on day 1 and the second on day 4.
  - After that there is nothing to do. Bamboo was all cut on day 1, whole again by day 7 to 13, and stayed whole. The players had nothing to do 98% of the hours checked.
  - Food is the gap. Two tribes ate all 48 coconuts by day 5; they came back on day 21. In between a tribe had 6 grubs a day for 12 meals, and about 4 of 6 bellies were empty.
  - Firewood is just enough for one fire: the tribe that kept its fire had no sticks in reserve from day 8 and burned each as it fell, about 21 hours a day.
  - The fire decides the score: 4,277 points for the tribe with a fire; 2,018 and 1,168 for the two without.
  - Fronds and pine leaves went almost unused.
  - Two faults in the computer players: a player who picks up the camp's flint rock can keep it in the backpack all season, so the fire stays dark (two tribes of three); and one tribe barely ate with 30 coconuts on its palms (cause not found).
- **Claude's reading, for the numbers (C), not built:** a tribe of 6 needs 12 meals a game day; before the fish trap it has 6 grubs. A coconut back every 8 days instead of 20 gives 6 a day from 48 palms: 12 in all, enough for perfect management and no more.
- **Found on the way, fixed:** the host page worked out a whole camp's plants again at every thought of every computer player, and searched the shore for the camp's beach each time. Both are kept now (`crew.js` botLand, `world.js` islandBeach). The page is lighter for it; nothing plays differently.
- **Not in it:** the merge and anyone leaving; real players; game days longer than 24 hours; a run is one roll of the dice, not an average.

### 2026-12-09 01:23, the fixes and the second test season (by voice: "Go."). BUILT AND RUN
- Tom was offered two ways on: fix the two computer-player faults and the coconut wait and run the season again, or go on to step 5. Claude recommended the first. Tom: "Go."
- **Fixed, the flint rock:** whoever holds the flint rock lights the tribe's cold fire, whatever their taste for fire-tending. Anyone who stumbles on the rock keeps it; a player who never tends fires kept it all season.
- **Found and fixed, the hungry tribe:** its rocks lay nearer than its palms. A hungry player went to whichever was nearer, so it turned rocks all season, mostly for damp sand (6 rocks of 24 hide a grub), and never walked to its coconuts. Now the walk to a rock is weighed by those odds: a sure coconut first, unless a rock is four times nearer.
- **Changed, the coconut wait:** 8 game days, from 20 (C). 48 palms / 8 = 6 a day; with 6 grubs, the 12 meals six players need.
- **The second run** (`tests/season/run_2026-12-09`; same setup as the first):
  - All three tribes kept a fire: 24, 18 and 22 hours a day. Points: 3,874, 3,871 and 4,379 (the first run: 1,168, 2,018, 4,277).
  - Food comes in feasts and famines: every tribe ate all 48 coconuts in 3 days, went hungry for about 5, and the palms were all back at once; three times over the season. About 3 of 6 bellies empty on an average day from day 4 (the first run: 4 or more).
  - The supply is enough by the sums if it is spread; the computer players do not spread it. Nothing in the game rewards one player for leaving a coconut on the palm.
  - Firewood: the two tribes that kept their fire all season had no sticks in reserve from day 8.
  - Building as before: everything by day 7, bamboo whole again by day 10 to 13, nothing to do 98% of the hours checked.
- **Still one run each, not an average.**
- **A test made steady (2026-12-09):** `bot_torch_test.py` failed now and then since step 4. A stand holds three canes now, and a tribemate cutting bamboo for a building could empty the stand the torch-maker was walking to. The game is right (they race for canes); the test now stands the rest of the tribe still for that part. All 107 tests pass.

### 2026-12-09 03:27, typed, with a screen recording of the opening and a picture of the Items card
- **Step 5: go.** Tom: "Yes, move on to step five."
- **Score and the number of players (a thought, to talk through).** Tom: "I was thinking that Score Slinky might be good to map it, or map our rates to also the number of players, if that's possible. If that makes any sense, talk to me about it."
- **Cooking that needs water (a thought, to talk through).** Tom: "What if more things is cooking required water and the pot required two canteen loads of water. I suppose we could introduce at some point a bucket which can hold two canteen loads of water. This allows for collaboration early on, and a reason to go to the well with somebody. Rice is a natural fit. But I was wondering if cassava works too. Maybe cooked coconut, but I don't know. This is just a thought. I need to hear your thoughts on it, and this needs to also be taken into account with the calculation of score and rates and economy."
- **The opening film, to fix.** Tom: "at the beginning, when starting the intro, there's like a flash of a frame at the beginning of a top-down view of the three boats that seems wrong."
- **The side view boat ride, an art pass.** Tom: "I like everything. I want it to stay where it is and as it is, I just want you to do a bit of research on landscapes and apply pixel art effects to the mountains etc. Leave the structure how it is, though."
- **Walking ashore.** Tom: "at the end ... everybody gets out of the boat. They just all kind of pop onto the beach. It would be nice if there was a little bit more of a walking animation from the boat to the beach that was a little more steady where everyone kind of walks to their position from the boats."
- **One card, three columns, everywhere (a rule).** Tom, of the crate's card that slides up over the Items card: "I do not like the system where the card pops up like that. I want everything in my user interface to follow that one card comes up and it has the three columns in it and the three columns are where you can make selections and look at your options like three tiny little screens."
- **BUILT 2026-12-09, from the list above** (branch `tom/host-polish`):
  - **The flash at the start of the opening.** The map dims to black before the side view, and the three boats (already waiting out at sea for the last shot) showed from above under that dimming for a few frames. They are not drawn until the side view is over.
  - **Walking ashore.** Each player steps out at the bow, walks straight up onto the sand and on to their place in the ring without stopping. They used to appear on the sand.
  - **The side view, an art pass, nothing moved.** From landscape pixel art: the sky's bands meet in a dither with a rose glow at the horizon; clouds have a lit top and a flat shaded underside, with thin streaks low and far; the far islands have a pale rim and a foot lost in haze; the middle island is paler (more air); the near island has warm sunlit slopes, cool blue shade on the slopes facing away, and a warm ridge line; the sea is pale at the horizon and deepens, the near islands lie broken on it, and glints come and go. All in the game's 16 colours.
  - **One card, three columns: first part.** A thing that stands on the map (crate, sack, fire pit, well, something built, a hiding place) has no card of its own now. Tapping it on the map opens Items at Placed with it chosen, and its controls are the Details column. **Not yet under the rule:** a thing lying on the ground, a sleeping mat or a set-down backpack, and the empty-square card; they still slide up.
- **Claude's thoughts, given to Tom 2026-12-09, NOT DECIDED:**
  - *Rates and the number of players:* the same idea as the slinky, over people instead of time. Everything today is sized for a tribe of 6 (48 palms a camp whoever lives there), and tribes may be up to 12. One unit, per player: 8 palms, 4 grub rocks, about 3 bamboo stands and 3 screw pines a head, sized at Begin from the tribe's size (6 gives what stands today), not shrunk when someone leaves. Firewood stays per camp (one fire a tribe). A tribe's standing shown per head. The merge stays the hungry moment; fish traps answer it.
  - *Cooking that needs water:* liked. Water gets a second job; two canteen loads is a reason to go to the well together (the bench's idea). Rice and cassava are already foods worth nothing raw, so they fit; cooked coconut does not. Shape: anything boiled in the pot needs it filled, two loads a batch; fish and grubs as they are; the bucket later, built or won ("easier, not faster"). Wild cassava is not a garden; planting it would be (Tom, 2026-12-08: "No garden"). To be priced and run through the test season before it goes in. Place offered: after the drying rack.

### 2026-12-09 04:20, two answers (by voice, from the two questions put to him). DECISIONS
- **Camps are sized per player.** Asked: "Should a camp be sized by how many players live there, 8 palms for each player, set once when the season begins?" Tom: "Yes, per player." The per-head numbers are Claude's (C): 8 palms, 4 grub rocks, about 3 bamboo stands and 3 screw pines a head; firewood trees stay per camp (one fire a tribe); not shrunk when someone leaves. A tribe's standing to be shown per head. **This changes 2026-12-08 step 4 ("every camp has the same"): every camp has the same per player.** NOT BUILT YET.
- **Cooking that needs water goes in, after the drying rack.** Asked: "Should I build cooking that needs water: two canteens fill the pot, for rice and cassava?" Tom: "Yes, after the drying rack." Shape (C): anything boiled in the pot needs it filled, two canteen loads a batch; fish and grubs as they are; the bucket later. To be priced and run through the test season. NOT BUILT YET.

- **BUILT 2026-12-09, step 5, the first thing: the fire pit a tribe builds.** Numbers are Claude's (C).
  - **FIRE PIT is on the BUILD list: 8 stones.** Built, it is the same fire pit the host can place: cold, no wood, and from then on everything a fire pit does.
  - **Where stones come from:** a loose stone lies under each of a camp's 24 live rocks (the grub rocks). Turn the rock over as always, one press and no list; if its stone is still there the game says so, and A again heaves it out (three presses). One a rock, once: stones do not come back. Everyone shares them. 24 a camp: a pit takes 8, so 16 are left for the stone ring of the big fire (12) later.
  - **Already true, and it holds for the pit:** a marker can be taken down only while empty and only by whoever set it; once a stone is in, stones never come out; a pit that is not finished is not a fire pit and cannot be lit. (Tom, 2026-12-08.)
  - **The host can still place a fire pit.** Nothing is taken away.
  - **Computer players:** a tribe with no fire pit rings one before any other building; builders and fire-minders both carry stones, an armful a trip.
  - Tests: `tests/firepit_build_test.py`.
  - **Not in it yet:** "a stuck tribe may build another small pit" works (nothing stops a second pit, and only one fire pays), but the computer players never build a second.

### 2026-12-09 05:33, stones (by voice). LOGGED, A DIRECTION, NOT BUILT
- Claude had said 24 stones that never return is tight: a pit takes 8 and the big fire's ring 12, leaving 4.
- Tom: "stones that slowly return ... when you do a research pass over the topography for our plant life again, because we'll have to do that again at some point ... we can add the stones, to find, and just put them anywhere in the correct number, and we can tune it later. But as far as where they spawn ... we can have them where they don't come back when you find them, like in the inland, but if you take a rock that's like on the rocky shore or like on the beach, those rocks do pop back ... sand gets kicked up and another one is revealed, or ... the high tide comes in and some more rocks wash in. So maybe we can have rocks that are like in a beach zone where the rocks kind of come in."
- **The direction:** stones found inland are there once. Stones on the beach or a rocky shore come back slowly (the tide). Their number and places are set in the catalogue and tuned later, and where they lie is part of the next pass over where the island's plants and things stand.
- **As built today (until then):** one stone under each of a camp's 24 grub rocks, never returning.

### 2026-12-09, about 04:30 to 05:30, what was said by voice about the two answers. CORRECTS THE 04:20 ENTRY
- **Camps per player: palms and grubs.** Tom asked: "Does using the rate of eight palms per person actually work? And if we need to tune it, will all of this be part of our data driven systems? and not complicated?" He was told: 8 palms a head with a coconut back every 8 days is one coconut a player a day, half their food at any tribe size; the other half is grubs, a flat 6 a camp a day today, so grubs must scale per player too; firewood and bamboo stay per camp (one fire, each thing built once); it is one dial in the catalogue. Tom: "Yes, it should be scaled like that."
- **So the rule is:** palms and grubs per player (8 palms a head; one grub a head a day, on 4 grub rocks a head). Firewood and bamboo per camp. **This corrects the 04:20 entry, which also listed bamboo stands and screw pines per head: those were Claude's and were not what Tom was asked.** Screw pines (mats are one a person) are not decided either way.
- **Cooking that needs water, when:** by voice Tom said "It should be built later. It should be built at the same time. Like", and was cut off. The tapped answer was "Yes, after the drying rack". The tapped answer stands until he says otherwise; **to confirm with him.**

### 2026-12-09 05:34, what scales with players (by voice). A DECISION ON GRUBS; THE REST CLAUDE'S LIST
- Tom: "That is about what I thought you were talking about with the grubs. So I think that's a good idea. And can you please tell me about other items that you recommend? And by the way, do you recommend that we do the grubs the same way as the palms and scale it with the number of players?"
- **Grubs scale per player, as palms do** (Tom: "I think that's a good idea"): one grub a head a day, on 4 grub rocks a head (C).
- **Claude's list, given to him, NOT YET ANSWERED.** The rule offered: what goes in one mouth or under one body scales with players; what the tribe shares does not. Per player: palms 8 (coconuts, and their fronds), grubs 1 a day, screw pines about 3 (a mat each). Per camp: firewood (one fire), bamboo (each thing built once), stones, twine. Chairs are one each on per-camp bamboo, left alone on purpose: a big tribe chooses who sits.
- 05:36, Tom, of that list: "Yes, that sounds right to me. And I'd like to talk more about the fish and not scaling the fish." **So the list above is the rule:** palms, grubs and screw pines per player; firewood, bamboo, stones and twine per camp. Fish: to talk through.

- **BUILT 2026-12-09, step 5, the second thing: twine.** Numbers are Claude's (C).
  - **Its plant is the beach hibiscus, vau** (Hibiscus tiliaceus), checked: across the Pacific its inner bark is the fibre for rope, string and fishing line, and vau is its Fijian name. On theme.
  - **12 a camp, within 60 tiles of the beach** (none grows wild on the set, so they are planted, half in grass, half on sand). Per camp: twine goes into what the tribe shares.
  - **With a blade, two presses strip a length:** a hank of twine falls beside the tree. Two a tree. It grows back on the one rule: 4 days from bare, then 2.
  - A new thing, TWINE (Materials), carried like bamboo. Nothing costs it yet: the bench is next.
  - **Found and fixed on the way:** a blade in the hands did nothing at a palm or a screw pine that stood on grass (only at one on sand). A plant on grass now answers as it does on sand.
  - Tests: `tests/twine_test.py`.
  - **Not in it yet:** the computer players do not gather twine (nothing needs it yet); the tree's drawing is a first one.
- 05:39, Tom, on fish (by voice; the words came through as "a poll", taken to mean a fishing pole): "Well, there's also going to be a pole, so it's not going to be just a spear." **Logged:** fishing will have a pole as well as the spear. NOT BUILT. Where it fits (Claude): more than one way to fish means more than one person can fish at once, which is the per-effort growth fish needs without sizing the sea to the tribe. To settle: how a pole is got (made from bamboo and twine, or won), and how its catch differs from the spear's.

### 2026-12-09, about 05:25 to 06:10, by voice: stones, what scales, the fishing gear. DECISIONS, and "Build."
- **Fire pit stones do not come from under the grub rocks.** Tom: "I'm not entirely sure a rock is something that you would find under another rock, with a grub, and then a grub is food"; "we need to think about the stones as part of the economy of the fire and the fire pit building. And we need to think of the grubs as the economy of eating"; "I want to settle once and for all that I do not want them coupled"; and, word for word: "The fire pit stones must not come from under the grub rocks." **This reverses what was built earlier today** (a loose stone under each grub rock). Stones are their own thing to find and pick up. With 05:33: inland stones are there once; stones on the beach or rocky shore slowly come back. "Put them anywhere in the correct number, and we can tune it later"; where exactly they lie belongs to the next pass over the island's topography.
- **What scales with players.** Grubs as palms (05:34). He was also told, and said "Yes, that sounds right to me": food the land hands out freely scales per player (coconuts, grubs, later wild foods); rice is a reward, sized per head; fish from the spear is not scaled; the fish trap is not scaled (a bigger tribe builds a second).
- **Fish is not scaled, nor its rate.** Tom: "To be clear, you're still talking about not scaling the fish, or the rate or anything." Yes.
- **Fishing gear: different gear, not doubled spears.** Tom: "They are not considered to be one item. They are two separate items. But the host has the option ... when you give them fishing gear, you give them the pole, the spear, and a net or something ... I don't want you to double up spears ... instead of doubling up a spear, you should add the other fishing gear ... the tribe has access to a spear, a fishing pole, and then the raft or whatever with the fishing pole on the raft for the big fish. So those are the ways that you should be considering these calculations." And: "a second spear could be on the table ... the host can have the option to add two spears to the reward. It's all flexible, but right now we're just trying to tune it to be within a range of reasonableness."
- **The net is a real item** with its own way of fishing. Tom: "add it as a real item, with its own method of fishing. And that method should be part of our fishing ladder and you should figure out where it needs to fit in the fishing ladder based on our economy." Offered (C): above the spear and the pole, below the raft; a bigger catch in one go, worked by two people.
- **The fishing ladder, so far:** spear, pole, net, the raft with a pole for the big fish. The sums use one of each as the baseline. NOT BUILT (only the spear exists).
- **"Build."** Tom, asked how to be sure it is built after he hangs up: "Build." Order (Claude): the stones first (it corrects today's build), then camps per player, then the bench, the drying rack, cooking with water, the shelter; the fishing ladder after those, priced with the test season.

- **BUILT 2026-12-09: fire pit stones are their own thing to find** (the first thing from "Build."). It replaces the stone under each grub rock, built earlier the same day.
  - **A grub rock gives grubs and nothing else.** Turning one is as it always was.
  - **Stone patches:** a scuffed, pebbly patch with stones on it while there is one to take. A picks it up: one press.
  - **8 on the beach, 16 inland, at every camp** (C), within 60 tiles. A beach stone comes back 6 game days after it is taken (C). An inland one is there once.
  - 24 to start with, as before: a pit takes 8, the stone ring 12. The beach then gives 8 more every 6 days, so a tribe that gets stuck can recover.
  - They are placed by the same rule as the plants, spread at random in their bands. **Where they ought to lie (rocky shore, outcrops) waits for the next pass over the island's topography**, as Tom said.
  - Computer players ring their pit from the patches.
  - **Not in it yet:** the host's map shows the patch but not whether its stone is there.

- **BUILT 2026-12-09: food is per player.** Numbers are Claude's (C). **Built a different way from how it was put to Tom: see the flag.**
  - **Begin writes down how many live at each camp** (`season.sizes`), for good. A camp does not change when someone is voted out. Where no tribe lives, 6.
  - **Coconuts:** a palm's coconut comes back in 8 days for 6 players, 4 days for 12, 16 days for 3. That is one coconut a player a day at any size.
  - **Grubs:** one a head hides each day, on four live rocks a head, of the 24 rocks that stand at a camp. So 3 players have 3 grubs on 12 rocks; 12 players have 12 grubs on 24.
  - **Six players get exactly what they got before.**
  - Tests: `tests/per_player_test.py`.
  - **THE FLAG.** Tom was asked "8 palms for each player ... a tribe of 6 gets 48, a tribe of 12 gets 96" and said yes. What is built gives the same food a head, but the trees drawn on the island stay 48 at every camp: a bigger tribe's palms bear faster, a smaller tribe's slower. The reason: the island is worked out on every device from the set alone, before Begin; counting trees out per head means every device redrawing the island when the season begins (the host's page, each player's game, the caches of both). That can be done, as its own careful piece of work, if he wants the trees themselves to differ. The difference a player would see: a tribe of 12 starts with 48 coconuts on its palms, not 96 (4 each, not 8), and then gets them back twice as fast.
  - **Not in it:** screw pines are not scaled (20 pines give 60 leaves, 20 mats: enough for 12). Tribes of more than 6 cannot be made yet (step 6), so the larger sizes are tested by setting the number, not by playing one. Rice as a reward sized per head: not built.

### 2026-12-09 07:33, palms at a big camp (by voice). LOGGED, A DIRECTION, NOT BUILT

- Tom, answering "the same food a player with 48 trees drawn, or more trees at a big camp": "Maybe not more trees, but just spread out. and more full, I guess, to look more full."
- Claude's reading (C), to check with him: the count stays 48 at every camp. A big camp's palms are spread over more ground, and the camp is drawn to look fuller. "More full" could mean fuller palms (more coconuts showing on each) or a fuller-looking grove: not settled.
- This keeps what is built (food per player by how fast the palms bear). Nothing is rebuilt until he says build.

### 2026-12-09 07:33, typed: gear you make, the pole and the spear, the merge, a big camp. DECISIONS, NOT BUILT YET

- **Made gear is worse than won gear.** Tom: "If we have gear you can make for fishing like a pole or net or spear then that cheapens the reward aspect of the gear. So the heals from gear built from resources should be noticeably worse. We need a reason for the gear."
- **The first to build: a worse fishing pole you make.** Tom: "I like the idea of being able to build a worse version of a fishing pole for now. Let's start with that first with maybe with some amount of bamboo and some amount of twine."
- **Spear and pole.** Tom: "The spear should be consistently slow but reliable. The pole should be sometimes slower with the chance of being faster is how I imagine it. I see a pole and a spear to be fairly equal in that regard with the decision being in your gamble. A built pole would be the slowest of them all".
  - So, the order by fish an hour on average: won spear about the same as won pole; the made pole below both. The spear is steady, the pole swings.
  - This answers the open question "is the pole made or won": both. The won one is a reward; the made one is the slow one.
- **The merge.** Tom: "At merge I'd like to test first just keeping the supply as is. And see how that plays out in the meta." So a merged camp keeps the food it was sized for at Begin. That is what is built already (sizes are written down at Begin, for good).
- **A big camp.** Tom: "Maybe at a big camp, the trees can just be a bit more spread apart. More walking but that's life. Some camps really are better than others." With the 07:33 voice entry above: same count of palms, spread wider at a big camp. Not built.
- A catch for him (C): the net was logged at 05:44 as "a real item with its own method". By this entry a net you make must also fish worse than one that is won, or the net is won only. Not settled.

- **BUILT 2026-12-09: the bamboo pole a player makes.** Numbers are Claude's (C).
  - **Made:** BUILD, BAMBOO POLE, 2 bamboo and 3 twine. It is the player's own, not a tribe tool.
  - **Fishing with it:** face the sea, press A. Drop the float. Wait. When the float goes under, press A at once: a fish. Too slow and it gets away. One fish a trip.
  - **The wait:** 4 to 12 minutes most times; 1 time in 5 it is 30 to 90 seconds. On average about 9 bites an hour, against the spear's about 16 meals an hour. The clock runs while he is away, as the spear's does.
  - **Spear and pole together:** the spear is used, unless the pole is the one in his hands.
  - **Computer players:** with no spear in the tribe, those with Food at 2 or 3 make one (machete fetched, 2 canes, 3 strips of twine, machete back) and fish with it when hungry. They land 85 in 100 bites.
  - Tests: `tests/pole_test.py`, `tests/bot_pole_test.py`.
  - **Not in it:** the won pole (the reward; it should swing round the spear's rate) and bigger fish. The season model (`tools/survivor_season.js`) does not count pole fish yet.
  - **A CONFLICT to settle (C):** RULES had "rod: luck, about 22 an hour" against the spear's 16. Tom on 2026-12-09: "I see a pole and a spear to be fairly equal". The 22 is now out of date; the won pole will be built to about 16 on average unless he says otherwise.

### 2026-12-09 07:56, typed, with two drawings: two ladders of fishing gear. LOGGED, QUESTIONS OUT, NOT BUILT

- Tom: "The old rule for the pole was before our tuning. It needs to be tuned so ignore that." So the "rod about 22 an hour" line is dead.
- Tom: "I'm fine with a net you build too but I feel like all the fishing gear you make should be worse than all the fishing gear that is a reward. So like two ladders? See those two pictures with the pink and blue lines? Those are like the two different ways to deal with the built gear and the gifted gear. give me more questions before building, and then I'll be ready to build."
- The drawings (pink = made, blue = won, a longer bar fishes better; Claude's reading):
  - Drawing 1: the bars alternate pink, blue, pink, blue, each pair longer than the last. Each made thing sits just under its won twin, and a higher made thing beats a lower won thing.
  - Drawing 2: four pink bars growing, then four blue bars growing, each blue a bit longer than the pink of the same step. Two ladders side by side.
- A catch (C): in both drawings the best made gear beats the worst won gear. His words say all made gear is worse than all won gear. These differ: asked.

### 2026-12-09, about 08:00, Tom's answers on the two ladders. DECISIONS, NOT BUILT

- **Ladder shape: pairs, with care.** Tom: "As long as we have a way of balancing it, because it seems wrong to be able to build fishing gear too soon that beats even the basic gear that you get as a gift, we need to make sure that it can't be abused or farmed I'm not opposed to the pairs if it's recommended, but I wanna be cautious".
  - Claude's guard (C), to check with him: a made net must not come early. Its cost (a lot of twine, which grows back slowly: 12 trees, 2 strips, 4 days from bare) and its need for two people are the brake. The test season shows the day a tribe can first afford one.
- **How much worse: about half.** The made pole stays at about 9 an hour against 16.
- **Worse how: slower now, breaking later.** Tom: "I think the idea of slow rolling is fine, but I also like the idea of equipment breaking after a while. That could help with the downside because gear you get as a reward doesn't break. But we can add that later and balance it as needed."
  - So: gear that is won never breaks. Made gear breaking: later.
- **What a player can make: the pole and the net.** Not the spear: the spear is won only.

### 2026-12-09 08:03, typed: the net's price and its catch. DECISIONS, NOT BUILT

- **No day lock on the made net.** Tom: "the price alone will be fine, I think."
- **The catch is not locked to anyone.** Tom: "Should we make it that the catch can go to anybody who is either given to or takes it? Because I believe we have the ability to take food. Anyone can. Obviously, if you're the one who caught it, you're the first in line to grab it, but I don't think the food needs to be locked to a person, if that's what you mean."
  - So (C): a cast's fish land on the sand by the two who cast. Whoever picks one up has it. No owner, no split rule.

### 2026-12-09 08:04, typed: "Build". And 08:39: "Issue I notice the flint rock is not spawning in a random place."

- **BUILT 2026-12-09: the twine net a player makes.** Numbers are Claude's (C).
  - **Made:** BUILD, TWINE NET, 30 twine. A camp's 12 trees hold 24 strips at the start, so a net cannot be made before some twine has grown back.
  - **Cast:** it takes two. With the net, face the sea, someone standing within 2 tiles, press A 6 times. 2 to 4 fish land on the sand. Whoever picks one up has it.
  - **The guard against farming:** each camp's water gives 2 casts a day, whoever casts and however many nets there are. So a made net is about 6 fish a day at most.
  - **Which gear is used at the sea:** the net if it is in his hands; else the spear; else the pole; else the net from the pack.
  - **Computer players:** one who has a pole goes on gathering twine and makes the net when nobody in the tribe has one. Hungry, it calls an idle tribemate to the shore and they cast; the fish go to the two of them.
  - Tests: `tests/net_test.py`, `tests/bot_net_test.py`.
  - **Not in it:** the won net; made gear breaking; the net's own picture of the cast (it uses the work dots for now).
- **FIXED 2026-12-09: the flint rock lies in a new place each time the rocks are laid** (Begin, or Clear board). It was worked out from the camp's name alone, so it was always the same tile. Still 50 to 60 tiles from the beach, and still the same on every device. Test: `tests/flint_place_test.py`.
- **FIXED 2026-12-09 09:00: Clear board clears the flint rock.** Tom: "Clearing the board should be clearing the flint rock". Two things were wrong. The fresh rock was laid on the very tile the old one lay on, so it looked untouched (fixed above: a new place each laying). And a computer player that had picked one up kept it in its pack through Clear board, with anything it had made. Clear board now empties the computer players' packs as well, and forgets their mats and torches. Test: `tests/reset_test.py`.

### 2026-12-09, about 09:40, by voice: how the net is limited. LOGGED, A DIRECTION, NOT BUILT

- Tom: "I don't think a cast limit is the right way of limiting it." "Shouldn't it be limited by the rate of fish?" "Perhaps, maybe".
- Put to him (C): the water by a camp holds a shoal. A cast takes from it and it fills back over time, slowest from empty: the one regrowth rule the plants use. Then the net is limited by the sea, not by a counter. The shoal is for the net only; the spear and the pole stay limited by effort ("Fish is not scaled"), unless he says otherwise.
- He has not said yes or build. Until he does, what is built stays: 2 casts a day in one camp's water (Claude's, and he does not think it right).

### 2026-12-09 09:40, typed: one fishing system for every method? A QUESTION, NOT DECIDED

- Tom: "Do you think that the fishing system should be universal and just tuned for the method?"
- Claude's view (C): yes. One stock of fish in the water by each camp, filling back by the one regrowth rule. Every method takes from it; a method is only how fast and how surely it takes (spear steady, pole a gamble, net a lot at once for two people, made gear about half). A second, bigger stock out deep is what the raft reaches.
- What it would change, to flag: today the spear and the pole never run out (2026-12-09 05:36, "not scaling the fish" still holds: the stock would be per camp, not per player). With one stock, fish near a camp can be fished out for the day. Won gear would then save time more than it adds food.
- Waiting for his word. Nothing built.

### 2026-12-09 09:43, typed: unlimited fish, controlled by rate and chance. A QUESTION, NOT DECIDED

- Tom: "What if we left the "stock" unlimited but used only the rates and probability of the fishing methods as the control?"
- Claude's view (C): yes, and it is simpler than a stock. Every method is the same four numbers: how long to a fish, how likely, how many, how many people. The one measure is fish for each person for each hour. The net then needs no cast limit: after a cast the water needs a wait before it is worth casting again (the same kind of clock the spear's shadow and the pole's bite run on).
- Proposed (C): made pole about 9 a person an hour; made net about 9 a person an hour too (about 3 fish a cast, a cast worth making about every 10 minutes, two people); won gear about double.
- A flag (C): with no stock, time is the only limit. The spear's 16 an hour already feeds six for a day in about 25 minutes. Whether fish makes coconuts pointless is for the test season to show.

### 2026-12-09 09:43, typed, a minute later: "I like the idea of fishing dry the spot." A DIRECTION, NOT DECIDED

- Tom: "I like the idea of fishing dry the spot."
- This pulls against the entry just above (unlimited fish). A way to have both (C), put to him: the sea as a whole never runs out, but each stretch of shore holds a few fish and can be fished dry; it fills back by the one regrowth rule; the methods differ only by rate and chance. Fished dry here, you walk along the shore to fresh water. So the limit is the walk, not a counter.
- Asked: a spot (a stretch of shore), or the whole camp's water? Not settled. Nothing built.

### 2026-12-09 09:44, typed: "I need to know the best industry standard way to handle it for this type of game". ADVICE GIVEN, NOT DECIDED

- What other games do (looked up 2026-12-09): the common pattern is two layers.
  - Open water is endless but slow or poor (World of Warcraft, New World).
  - Fishing spots are better and faster, hold a set number of fish, run dry, and come back on a timer, often somewhere else (WoW pools; New World hotspots: 30, 20 or 10 fish, back in about 20 to 90 minutes).
  - The survival game nearest to this one, Don't Starve, has ponds with a few fish that grow back, and the fewer fish are left the longer a bite takes.
- Claude's recommendation for SURVIVE (C): both layers. Any shore: endless, slow. Shoals near each camp, seen as ripples: fast bites, hold a few fish, run dry, come back later and not always in the same place. Gear only changes rate and chance. The net works only on a shoal and takes several at once. This replaces the 2 casts a day.
- Waiting for "build".

- **BUILT 2026-12-09: the bench.** From Tom's words of 2026-12-04. Price is Claude's (C).
  - **Made:** BUILD, BENCH, 18 bamboo and 4 twine. It takes two tiles side by side; both must be clear.
  - **Two must build it:** no one gives more than half of each thing (9 bamboo, 2 twine). "YOUR HALF IS IN" when a player has given theirs.
  - **Sitting:** each seat works as a chair does (0.25 an hour, by day, out of the game).
  - **With a friend:** both seats filled, each earns 0.50 an hour, not 0.25, for at most 2 hours a day. After that, the chair's rate.
  - 2 points on the ladder.
  - Tests: `tests/bench_test.py`.
  - **Not in it:** carried by two; a storm breaks it; computer players do not build one yet (their building job carries bamboo only), though they will sit on one. The sitter's picture still shows a chair's two posts.

### 2026-12-09 09:50, typed: "What about casting a line into a shoal". ANSWERED, NOT DECIDED

- Claude's answer (C): yes. Every method can use a shoal. The pole's float dropped into the ripples bites fast (and each fish landed is one off the shoal); the spear sees shadows often there; the net works only there. Away from a shoal the pole and spear still work, slowly.

### 2026-12-09 09:53, typed: the two layers of fishing. A DECISION

- Tom, of the plan put to him at 09:44 to 09:50 (fish anywhere, slowly; shoals with ripples that bite fast, run dry and come back, maybe somewhere else; gear sets how fast; the net only on a shoal; the pole and the spear can use a shoal too): "Ok that is a good system. It gives us good levers to tune for the economy sweep".
- So the 2 casts a day goes when this is built. To build next, after the bench. Numbers will be Claude's (C), set as dials for the sweep.

### 2026-12-09 10:31, typed: numbers, rules and pictures kept apart. A RULE FOR HOW WE BUILD

- Tom: "The shoal locations and timing needs to all be robust and data driven so we can make fast changes. All the art needs to be kept separate so that we can change art for different things as needed. The only word I can think of is modular ... the animations for casting the net and casting the line and spearing the fish also need to be built in a way that they could be substituted, and that the art and animations and visuals are separated from the data and the way that we control everything. This should be true just in general for how we build the game, I would think".
- The usual names for it: **data-driven** (numbers live in one table, not in the code) and **keeping the rules apart from how it looks** (often called separating logic from presentation). Three drawers:
  - **Numbers:** `catalog.js`. Every dial, price and rate. Change a number there and nothing else.
  - **Rules:** `data.js` (the game) and `crew.js` (the host's page). What happens, and the state of it.
  - **Pictures and animation:** `story_art.js`. What it looks like. A picture can be swapped without touching a rule.
- Where the game already does this: the catalogue; item and tile pictures. Where it did not: the fishing view was drawn inside the rules file. Moved today (below). Other drawing still inside `data.js` (the chair's posts, the build site's bars, the film of the opening in `crew.js`) is to be moved as each is next touched.

- **BUILT 2026-12-09: fishing in two layers, open water and shoals.** Numbers are Claude's (C), all dials in `catalog.js`, TUNE.shoal.
  - **Open water:** anywhere on the shore. Never runs out. The wait for a fish is 3 times the method's own.
  - **Shoals:** 3 by each camp at a time, within 40 tiles of its beach, in the sea beside the shore. Seen as ripples. The wait there is half the method's own. A shoal holds 6 fish. Each fish caught on it is one fewer.
  - **Fished dry:** it is gone, and a quarter of a day later one is back somewhere else along that shore.
  - **Every method uses the same sea:** the spear, the pole (the float dropped into the ripples), and the net, which works only on a shoal and takes 2 to 4 at a cast.
  - **The 2 casts a day is gone.**
  - **What that makes the rates (C):** on a shoal, twice the old rate; in open water, a third of it. The next test season will show what a tribe really catches.
  - **Computer players** fish beside a shoal when one can be stood beside, else in open water; their catch comes off the shoal.
  - **The pictures are apart:** `story_art.js` has `G.survivorFishView` (the whole water view: spear, pole, float, fish) and `G.survivorShoalArt` (the ripples). The rules only say what is happening.
  - Tests: `tests/shoal_test.py`, and `net_test.py`, `bot_net_test.py`, `fish_test.py` changed to match.
  - **Not in it:** the host's map does not show the shoals; the net still has no cast picture of its own (it will be one more piece in `story_art.js`); shoals do not differ in size or kind of fish.

### 2026-12-09 10:45, typed: a three-drawer pass over the whole game. A PLAN, WAITS FOR "go"

- Tom: "After you are done let me know the results then we will talk about them. Then when I say go, Please do a pass to sort and organize and re write as needed the entire game to be built in the most data efficiently way possible using the three drawer method."
- So: first the results of today's work, then a talk, then on "go" the pass. It is a restructure: its own branch, a `WORKING_ON.md` line first, every open pull request merged before it starts (the repo's rule), and Tyler told.
- Not started.

### 2026-12-09 11:15, typed: storm damage, the roof, and "do everything". DECISIONS, and the go-ahead

- **What a storm breaks becomes a heap to repair.** Tom: "When things break due to a storm, they should be an art heap and wait for more resources to be put in to repair."
  - So (C): a broken thing is not gone. It lies as a heap where it stood, and takes resources again (how much: a dial) to stand again. The heap is a picture in the art drawer.
- **The roof.** Tom: "Also the system for wearing out shelter fronds and replacing them." (As logged: rain wears the roof, fronds mend it.)
- **The go-ahead.** Tom: "I want you to do everything including the three drawer pass in the correct order that you recommend."
- **The order (C), and why:**
  1. The test season now running: its results first, since they may change numbers.
  2. The three-drawer pass, before anything more is built, so the shelter, the heap and the rest are built the tidy way once. Its own branch; open pull requests merged first; Tyler told.
  3. The drying rack, then cooking that needs water.
  4. The shelter in three steps, with the roof wearing in rain and mended with fronds.
  5. Storm damage: a heap that waits for resources.
  6. The rest of fishing: the won pole and net, made gear breaking, the net's cast picture, shoals on the host's map.
  7. Trees spread wider at a big camp; computer players build the bench; then step 6 (the merge).

- **THE THIRD TEST SEASON, 2026-12-09** (pole, net, bench and shoals in). Saved in `tests/season/run_2026-12-09b`.
  - Every tribe made a pole on day 1 and a net by day 5.
  - Fish did not flood the food: food found 214, 288, 248 (second run: 209, 284, 293). Fish off the shoals: 42, 159, 112 in 26 days.
  - Food points up (a cooked fish is 2): 1,618, 2,235, 2,629 against 1,219, 1,671, 1,900. Scores: 4,204, 3,844, 5,120.
  - Hunger no better: about 2 of 6 bellies empty at a day's end (2.15; it was 1.76).
  - To look into: one tribe stopped fishing its shoals on day 13; one let its fire die on day 17.

- **THE THREE-DRAWER PASS, begun 2026-12-09** (Tom: "Ya go"). The plan and what is left: `DRAWERS.md`. Part 1 of 7 done: six more pictures moved out of the rules into `story_art.js` (`G.SURVIVOR_VIEW`). Nothing plays differently, except that the seat drawn over someone sitting on a bench is now a bench's, not a chair's.
- **FIXED 2026-12-09: shoals move on.** From the third test season: one tribe's shoals came to lie where nobody could stand beside them, were never fished, so never moved. Now every 2 days (C; TUNE.shoal.stay) all shoals move on, full again, fished or not. Test: `tests/shoal_test.py`.

### 2026-12-09 12:47, typed, with the "How they spent their time" chart (98% nothing to do). QUESTIONS, ANSWERED, NOT DECIDED

- Tom: "Do computer players have any reason to be making torches? Or do they cheat for navigation? Is that something that can be added? Does it need to be addressed? This chart has me nervous."
- The facts (C): night is a look only. It darkens a real player's screen and a fire or torch lights it; no rule changes in the dark. Computer players do not see the dark at all, so they need no light. They make trail torches only because their Build dial says to and building counts.
- Could be added: at night a computer player works only where there is light (a fire's glow, a lit trail torch), so torches would mark its way to palms and water. Not built; waits for his word.
- The chart: true, and partly how it is counted (one look an hour, and most jobs take minutes). The need is small by design: a meal a day, a fire fed. Work that comes back is what fills it: the roof wearing, storm heaps, cooking with water, the drying rack. Those are next in the order.

### 2026-12-09 13:21, typed: why each piece of work takes so long. ANSWERED; A CHANGE TO HOW WE WORK PROPOSED

- Tom: "Is the game more complex than I give it credit for or just built in a way that is heavy? It feels slow how long each prompt takes to finish even tho I thought being an 8bit style game would simplify things for speed."
- Claude's answer (C): both, and neither is the game running slowly. The 8-bit look makes the pictures cheap; it does nothing for the rules, and the rules are a lot: a shared island for many players, a host's page, computer players, an economy. The waiting is mostly the safety check: 117 tests that each open the real game in a browser, about 36 minutes, run in full after every change.
- Proposed (C): small changes run only the tests for the part they touch (the tests are already tagged: bots, catalog, events, game, host, items, moves, world), a few minutes; the full 117 run once at the end of a batch and always before a restructure part is merged. And the two very large files (`data.js` 2,600 lines, `crew.js` 4,200) are split into smaller ones as the last part of the three-drawer pass, so a change touches less.
- To be used from now unless Tom says no.
- Tom, 13:24: "It should still be safe to make some changes and run some local tests then so sweeps later and repair right?" Yes: agreed, and in use. Small tests as the work goes, the full sweep at the end of a batch, repairs then. Rule in `RULES.md`, How we work.

### 2026-12-09 14:50, by voice: the clean-up comes first, done properly. A DECISION

- Tom: "I want to finish all the behind the scenes passes, the cleanup, the housekeeping, the rebuild, the structure, the data, the three drawer plan, all that. clean and ready to go so that you have a great foundation to continue on with our adding of mechanics and tuning our values, tuning our rates, and then we could even start getting into a little bit of the art but really I just need the game to be in ... the most clean and tidy state that it has been in. And I'm willing to go the distance and do it the proper way ... you need to do that. Now, also, though, with some of these mechanics, we can talk through them."
- So the order is: (1) the whole clean-up, to the end of `DRAWERS.md`, properly, before any new mechanic is built; (2) mechanics and tuning; (3) then some art. Mechanics may be talked through meanwhile: they are logged, not built, until the clean-up is done.
- The clean-up, in full (C): the three drawers, parts 4 to 7; the check that a rules file does not draw; stray numbers into `catalog.js`; the two big files split into smaller ones by subject; dead code and stale comments out; `HANDOFF.md`, `RULES.md`, `NEXT_BUILD.md` and `DRAWERS.md` brought up to date; the long `DESIGN.md` log given a short index at its top.

### 2026-12-09 14:51, by voice: what keeps a player coming back. LOGGED, A VIEW, NOTHING TO BUILD

- Tom, of the 98% idle chart: "I think work that keeps coming back is good. I think the fire is good. That happens throughout the season. I think that the bench and sitting system and sleeping system are good. because that keeps you coming back. So there are little things we already have that can keep you coming back that are ways of just sort of moving your guy into his next passive position, I suppose."
- So: the idle time is not a fault. A visit is short on purpose: feed the fire, eat, then put the player in his next resting place (mat at night, chair or bench by day). More of the same kind is welcome (the roof, storm repairs); a pile of chores is not wanted.
- Follows for the test season (C): "nothing to do" should be split into resting that earns (on a mat, in a chair, on a bench) and truly idle, so the chart shows what Tom means.

### 2026-12-09, about 14:55, by voice: not too much to do; a camp mini game now and then. LOGGED, AN IDEA, NOT BUILT

- Tom: "I do think more to do is probably fine, but I am going to caution myself early right now that having too much to do sort of changes the feel of what Survivor is all about. And Survivor, a lot of times, is a bit of boring sitting on a beach. and just kind of like sitting around chatting. And there may there might be some fun things that you can do along the way, like for example, swimming and fishing and maybe we can put some like interesting mini games or something that once a week or something to allow people to play ... a little camp mini game".
- So: the beach is meant to be slow. Things to do for fun, not chores: fishing (built), swimming, and a small camp game about once a week. What the camp game is, and whether it pays anything, is not said.

### 2026-12-09, 14:58 to about 15:05, by voice: camp mini games; torches and computer players. LOGGED, NOT BUILT

- **Mini games are a category, with flexible pay.** Tom: "the camp game we would keep flexible to have a reward, like an in-game reward option, but there could also be the opportunity to tie the mini game to your camp score where maybe it's a mini game where you all play together and you get a score ... the mini game doesn't have to be one thing ... it could be a category of mini game but the mini game could contribute to different things it could contribute to earning rewards like ... note or a advantage, or it could lead to earning gear. or it could lead to earning points that go to your tribe point total."
- **No cap on them for now.** Tom: "I don't think we need to worry about a cap right now. Farming is just something that we are universally thinking about. We're not controlling for it. right away when we don't really even know like what the nature of a mini game might be ... we don't want farming in the actual environment, but a mini game is different. Like it's controlled farming where if we release a mini game that it allows for the players who farm to get an advantage, then that's what it is, and that's the maybe the point of a mini game."
- **Torches and computer players.** Tom: "I don't think it's necessary to make the computer players absolutely need torches. But there is something to be said about ... the computer players to use their resources to make torches because real players would do that. So, is there some sort of rule ... or a dial that you can give to the computer players to make them build torches? And could maybe it could just be in the build section ... It's just because torches take resources, so I want to make sure that the torches being made reflect that what a real player would do."
  - So: night stays a look. Computer players do not need light.
  - What is already built (C): this is there. A computer player's Build dial sets its trail torches: 0 none, 1 or 2 two each, 3 three each; a frond and a cane a torch, the frond rule by its Tribe-minded dial. A tribe of six at Build 1 or 2 spends 12 canes and 12 fronds on torches.
  - Open (C): whether two or three each is what a real player would make. Nothing to build until he says.

### 2026-12-09, about 15:05 to 15:45, by voice: the eating economy, careful play, a perfect tribe, the season's curve. DECISIONS AND IDEAS, NOT BUILT

- **How much of the food is fish.** Put to him (C): the land covers about three quarters of the need before the merge and fish the last quarter; after the merge (supply kept as is) the land covers about half and fishing is essential. Tom: "That honestly kind of sounds pretty good to me, and you can make a note of that." A direction; numbers to be proposed.
- **Careful play is rewarded with food too, gently. A DECISION.** The line read to him: "careful play should be rewarded with food too, but gently. A tribe that rations its coconuts gets about a quarter more than one that strips its palms, grubs stay a flat floor of one per player a day, open-water fishing never runs out, and every one of those numbers is a dial." Tom: "I agree." Before it he said: "I want the careful play to be rewarded ... in food as well ... in my opinion, that is perfect and better", and asked for real pros and cons, not agreement.
  - Claude's reservations, given to him (C): hunger is urgent, so the penalty lands on a tribe already behind; at the merge the smart move is to grab first; a palm must show how many coconuts it holds (art); the computer players do not ration yet.
  - Proposed (C): a palm holds two coconuts on a curve (slowest from bare). Not built; waits for the clean-up.
- **A perfect tribe as the baseline.** Tom: "Do you think you could model one tribe and maybe call it the super tribe ... they will completely cheat because they're designed to 100% use everything to its peak optimal scoring value and that would give us like a baseline of perfect resource management". Yes: a perfect-play baseline, run beside ordinary tribes in the test season. To build after the clean-up.
- **The season's economy drawn from the top down.** Tom described a set number of days, a set amount for each player, the slinky between real days, and "whatever perfect arch or curve that we want, for the resources to lead to ... the buildings, to lead to the more resources ... at least we know that there is a control and we have the control." The usual names: a budget for each player and game day, a progression curve, faucets and sinks, a perfect-play baseline, and simulation to check it. Tom: "Yes, draw that curve up for me ... And do it in the correct order". A chart for him to react to; it changes nothing in the game; after the clean-up part now running.
- **Research asked for:** over about the last 25 seasons of the show, on which days tribes usually reach their milestones (fire, shelter, fishing gear). After the clean-up work ahead of it.
- **IDEATION ONLY** (Tom: "that's just sort of me spitballing. So I don't want you to take it too too seriously. We are just in ideation phase"):
  - "Day one is hard." Perhaps "a bit of a bell curve ... where the front is still a little higher than the tail".
  - Hard can mean effort, scarcity, risk, or pressure. Perhaps three curves: effort leads early, scarcity in the middle round the merge, pressure in the end game; "the different aspects of hard still need to be present in ... each aspect? They're just less emphasized."
- **FIXED 2026-12-09: a shoal nobody can walk to no longer stops a computer player fishing.** Found by the full sweep (it failed now and then, by where the shoals lay that hour). If the shore beside the shoal cannot be reached, it fishes the nearest shore in open water.

### 2026-12-09, about 15:45 to 16:10, by voice: camp life is a layer round the challenges; a scoreboard. DECISIONS, NOT BUILT

- **Falling behind at camp is part of the game. No catch-up rule.** Tom: "I think falling behind is going to be just part of the game because ... this game within the game is still just a veneer skin over the reality of what's happening with winning immunity ... immunity challenges still are like basically the core of how you ultimately win and win immunity. The mini games of building a fire and earning points and all that stuff, that's just like data and spreadsheet tracking ... for some sort of means which can be determined ... a system of data that can be used to trigger things".
- **An example, in his words:** the tile hunt (one caller who can see, the rest blindfolded, fetching tiles and arranging them) is an immunity challenge, "really where the tribe wins". A tribe that "earned more camp life points ... get ... one tile flipped up for them in the right position. And that's their little advantage ... that doesn't mean that they're going to win because their tribe could totally fall apart and the other tribe could completely roll them."
- **What the points are worth is the host's call each time.** Asked whether a bigger lead earns more, Tom: "it's kind of overthinking it ... the host can just take whatever they want from those scores and say, if you win by this many points, then you get this. They can have a tiered reward if they want." So the game tracks the points honestly and shows them clearly; no advantage is built into the rules.
- **A scoreboard.** Tom, asked which number the host wants (since the last challenge, or the season): "I think that they're going to want everything ... we should probably implement an actual scoreboard". Put to him and agreed ("exactly"): everything in one place, season totals, points since the last challenge, and where they came from.
- **Who sees it.** Tom: "only the host and the crew and if ... the players want to keep track of the score then they're going to have to use their journal which they can do that".
  - This agrees with the standing rule (RULES, Score: "Players see no numbers between reveals").
  - To check with him (C): the standing rule also says the score resets after each reveal. The scoreboard would keep the season's total as well as the count since the last one. Both can be true: asked when it is built.
- Queued after the clean-up, with the rest.
- Tom, typed, 2026-12-09 15:44: "Only the host and the crew get to see the scoreboard". (Confirms the entry above.)

### 2026-12-09 15:51, by voice: how long players are really in it. LOGGED, A VIEW, NOTHING TO BUILD

- Asked how long one visit should be, Tom: "this system is more than just a Tamagotchi. This is a system where you have to go into it to talk to your other tribe mates. And I've seen people play this game where they are contacting their alliances and they're making calls and messaging like almost all day ... multiple 30 minute sessions, like basically multiple hours a day ... Communicating and getting into like scheming ... and then there's also players who play ... more like myself ... 30 minutes a day throughout the day ... maybe like an hour at the end of the day ... or maybe like ... 15 minutes here or there at work ... on a lunch break and then ... just checking in on people ... five minutes here, five minutes there."
- So two kinds of player, both to be served: the all-day schemer (hours, mostly talking) and the checker-in (five to fifteen minutes at a time, perhaps an hour in the evening).
- What follows (C): the camp chores must fit a five-minute check-in. Everything beyond that is talk, and the island should be a good place to do the talking (the bench, the fire), not a list of jobs.

### 2026-12-09 15:54, by voice: the hours can pay at camp too, if you are intentional; three kinds of player. LOGGED, A VIEW, NOTHING TO BUILD

- Asked whether an all-day player's edge should be only social, Tom: "I think that the hours can also pay off for camp, but in a way that sort of makes you have to be intentional ... yes, you can kind of always be doing a little something to be getting a point here or there. But you never really feel like you're missing out on ... a shit ton of points in any one area by not doing that."
- His two pictures. The grinder plans the trip: "first I need to go gather wood to go make a fire. But I want to make sure that I eat ... get a coconut, eat, get their canteen, fill it with water, get a couple loads of water, put it in the pot ... to try to get their stuff to always be at max." The casual one: "I'm going to go fishing for a little bit. That's fun ... And then I'm going to sit on this bench ... anytime I log in to send a message, check a message, chat, like my player is just going to be on the bench until ... the time changes ... now i'm going to put my guy on the mat".
- "maybe we can call it a three tiered system of your casual player your involved player and then your grinder player".
- This agrees with the standing rule (RULES, Score): "Three tiers in every mechanic: easy pays least, hard pays most."
- The usual names (C): player segments (casual, mid-core, hardcore); passive income (the bench and the mat) and active income (a planned trip); diminishing returns (each extra hour pays less than the one before); a low floor and a high ceiling with a small gap; no fear of missing out.
- A target to check in the test season (C): a casual player earns most of what a grinder earns at camp. Proposed for him to react to: casual about 60 in 100, involved about 85, grinder 100. Not set.

### 2026-12-09 15:57, by voice: the gap between players; the objectives written down

- Asked whether to start with a grinder at 100, an involved player at about 85 and a casual player at about 60, Tom: "Yes".
- Tom: "can you commit all of what you were just telling me about the industry to our design log or whatever ... as a reminder of kind of like objectives". Done: `OBJECTIVES.md`, one page. It links here for the decisions and does not copy them.
- Tom, by voice, 15:59, of the above: "I think that kind of sits right with me. I don't want to commit too hard to anything though right away. But I do think that it lends itself to the realism of the flow of the game, and that's kind of my ultimate goal." So the gap and the lessons are a starting point, held loosely. **His ultimate goal, in his words: the realism of the flow of the game.**

### 2026-12-09, 16:03 to 16:06, by voice: the map does not change; the tuning may, by phase. A DECISION, NOT BUILT

- Tom: "one reservation i have to changing the amount of for example palm trees in during the merge or whatever or like any time different is that I don't really like the idea of the map changing."
- Tom: "You might be missing the point that the tuning can be different between three separate tribes and a merged tribe." And, when it was said back to him: "Precisely. Make a note of that."
- So:
  - **The map never changes during a season.** No tree, rock or stand appears or goes because of the merge or anything else. What stands at Begin stands at the end.
  - **The numbers behind the map can differ by phase.** One set of dials while there are separate tribes, another once they are merged: how fast things grow back, how much a thing gives. The player sees the same island; it only bears differently.
- With today's earlier word ("At merge I'd like to test first just keeping the supply as is"): the merged set starts as a copy of the first, and is changed only after a test.
- To build after the clean-up (C): the catalogue's rates take a phase (`tribes`, `merged`); the test season runs through a merge.

### 2026-12-09, about 16:00 to 16:10, by voice: the rest of that talk. LOGGED

- **The order of the three kinds of hard: a leaning, not a commitment.** Effort, then scarcity round the merge, then pressure. Kept for now because it follows how his own rules play out (the merged camp's supply kept as is; every vote removes a mouth). Pressure also spikes at the merge. (Ideation.)
- **Food at the very end: open.** Claude said the last few players eat comfortably; Tom: on the show "are they really hungry because a lot of times they got all the rice to themselves". Tom: "right now i'm still thinking about it". Nothing to build.
- **Two dials for food, one for each phase. A DECISION** (the note he asked for, with the entry above). Tom: "I think I like the idea of tuning the rate that stuff is produced ... to the amount of players that are there. Isn't that ... the faucet and the sink?" Then, of the two phases: "Precisely. Make a note of that."
  - Tribe phase: food for each player at one level (proposed: the land about three quarters of the need). Merged phase: its own level (proposed: about half). The trees never change; only the rate.
  - Within a phase the rate can follow how many live there, so each player's share stays level as people leave.
  - **This changes what is built** (C): today a camp's size is written down at Begin "for good" and does not shrink when someone is voted out. Following the head count is the new word. And "keep the supply as is at the merge, test first" still stands: the merged level starts as a copy.

### 2026-12-09 16:44, by voice: the curve is for the economy only. LOGGED (ideation)

- Tom, having seen the chart: "when it comes to pure economy, that's all we really need to be thinking about. I don't know that we need to be trying to quantify the graph of the votes and trust and the conniving and all that. That's going to happen. What we're looking for is the balance of the things that we can control. So ... effort and scarcity. Are those truly kind of our two main sort of hardness meters? Or can you think of others? And if so, what would they be mechanically?"
- So the pressure line comes off the economy's chart: the social game is not ours to meter.
- Claude's answer (C): effort and scarcity are the two main ones. Three more that the game controls: upkeep (what you have runs down and must be tended: the fire, the roof, storm heaps), risk (how much luck and how dear a mistake: the pole's gamble, a stripped plant, a storm), and coordination (what takes two or more: the bench, the net, the shelter). Each is a set of dials in the catalogue.
- Tom, 16:47, of the answer given on the call: "That works for me. I like that." (Logged here as: the economy's hardness meters are effort and scarcity first, with upkeep, risk and coordination as the others the game controls; the social game is left off the chart. Ideation still; the chart is redrawn that way.)

### 2026-12-09, 16:51 to 16:54, by voice: the shape is a way of describing; and "go". LOGGED

- Tom: "the shape of it is secondary to me. I just want you to sort of use what the shape looks like as a way to describe ... how the game is being played and the feeling and the way that kind of the economy is working. ... I think that just this discovery alone probably gets you in a really good starting point, doesn't it?" So the chart is a way to talk about the economy, not a target to hit. The meters (effort, scarcity, upkeep, risk, working together) are the starting point.
- Tom: "only if it truly makes sense and it will work either way so are you ready to get building or are there more questions you have for me", then "Okay, go."
- Taken as (C): carry on in the order already agreed. The clean-up to its end, then the queue logged on 2026-12-09 (the perfect tribe, the scoreboard, food that rewards care with the two phase dials, the drying rack and the rest). No new order was given.

### 2026-12-09, 16:44 to 16:54, by voice: CORRECTS the two entries above. Two meters, the X, and a fast simulator

(The two entries above were written before the call's own words reached this log. This is what was said.)

- **Two meters, not five.** Asked whether everything hard fits effort and scarcity, the answer given: nearly all. Upkeep is effort that repeats. Working together is effort that needs two. Risk is not a third meter: it is how forgiving the dials are (strip a palm and you have made your own scarcity; let the fire die and you have made your own effort). Tom: "That works for me. I like that."
- **The X.** Tom: "our curve is somewhat X shaped"; "the ultimate shape of it is ... this X and how we want to tune it ... where do we have it cross? ... how high do we have the peaks go? And what sort of variation do we have on like the arms of the X". Effort falls, scarcity rises, they cross before the merge. Scarcity's arm bends back down a little as people leave.
  - What moves each (C): where it crosses, by how long building takes and when the merge lands; how high the peaks, by the build costs and the two food levels; the arms, by new tiers of building, rain and storms.
- **The shape is a way of describing, not a target.** Tom: "the shape of it is secondary to me ... use what the shape looks like as a way to describe ... how the game is being played and the feeling". And: "then it's no longer speculation ... we can set a new rate and we can run the simulation ... and then see how ... the X turns out. game to game."
- **A fast simulator. A DECISION, queued right after the clean-up.** Tom: "what if you were to design a harness or some kind of like ultra efficient fast just data crunching simulator to just push through our perfect play". And: "doesn't this in a way replace the super tribe". Agreed: one tool. The rules run as numbers only, no screen and no walking, reading the same `catalog.js`; a season in seconds, so hundreds can be run. Its first job is the perfect tribe. The slow test season in the real game stays as the now-and-then check against it (it is what found the flint rock and the shoal nobody could reach). Tom: "only if it truly makes sense and it will work either way", then "Okay, go."
  - Cautions given (C): it is a model and can drift from the real game, so it is checked against a full season now and then; walking is estimated, not played.

### 2026-12-10, the clean-up, BUILT (Tom, 2026-12-09 14:50: "finish all the behind the scenes passes ... the proper way")

Nothing plays differently. What changed is where things are kept.

- **No rules file draws.** Every picture is in `story_art.js` (the game) or `crew_paint.js` (the host's page). `node tools/check_survivor_drawers.js` fails if a rules file puts a dot on a screen.
- **Numbers.** 29 numbers that were written inside the rules are dials in `catalog.js` with a line of plain words each (121 dials). The host's page reads the catalogue where it kept its own copy.
- **Files by subject.** Out of `crew.js`: `crew_bots.js` (the computer players), `crew_score.js` (camp points and sleep). Out of `data.js`: `game_body.js` (belly, thirst, night), `game_fire.js`, `game_fishing.js`. The host's tabs stay together until one is rebuilt (`DRAWERS.md` says why).
- **Dead code out:** ten leftovers nothing called (old roam and trip helpers, an old hand rule, a link, a list of cut scenes). The recorder is kept though no button calls it: it is a decided feature.
- **Guides:** `HANDOFF.md` brought up to date; this page has an index at the top.
- Tested: all 117, after each of the four steps.
- **Next, as decided 2026-12-09:** the fast simulator, then the scoreboard.

### 2026-12-10, the fast simulator, first version. BUILT (Tom, 2026-12-09 16:54: "Okay, go")

`node tools/survivor_sim.js` works a 26-day season for one tribe as numbers only, in under a second. Every number of the game is read from `catalog.js`; none is copied. `--page out.html` writes the view page (charts). View page: https://claude.ai/artifact/Q27RtXKY2in7e8u5JQhYWp

**Two ways of playing in it, both assumptions and Claude's (C):** the perfect tribe (six players, on for every hour of light, asleep on a mat every night, all food shared, taken from the fullest plant), and the computer players' way (eat only when empty, after a wait; no hours set).

**Checked against the slow test season** (`tests/season/run_2026-12-09b`). The computer players' way in the simulator, then the slow season's three tribes: food found 247 (214 to 288); fish off the shoals 139 (42 to 159); food points 1,952 (1,618 to 2,629); fire points 1,251 (823 to 1,799); all points 4,146 (3,844 to 5,120). Water points run a fifth high (936 against 779). Two numbers were fitted to make it match, and are marked so: two extra hours before they eat, and that they cook 4 in 10 of what they find.

**What the perfect tribe shows (all C, for Tom to react to):**
- **About 10,000 points**, against about 4,100 for the computer players: 2.4 times.
- **Work is about 11 minutes a player a game day** once the net is made on day 5 (27 minutes before it). Most of that is standing at the pot. The rest of the day is free.
- **Food is not scarce for them.** The net empties a shoal in two casts and a shoal is back six hours later: 912 fish over the season, 35 a day. They take a third of the food on offer and never touch a coconut.
- **So the X is not there today.** Both meters go flat from day 5: effort low, scarcity at a third. Nothing gets harder as the season goes on.
- Camp builds are 9 points of 10,000.

**Not in it yet:** challenges, storms, the merge, people leaving, the hours real players keep (casual, involved, grinder), hunting about for things.

### 2026-12-09, about 22:50 to 23:05, by voice: the net, the shoals and the fishing ladder. DECISIONS, NOT BUILT

Tom was shown what the fast simulator found: a perfect tribe with a net takes about 35 fish a day, because a shoal holds 6, two casts empty it, and it is back six hours later.

- Tom: "The net emptying the shoal doesn't sound right."
- **The limit on fish is the shoal coming back, whoever fishes it and with whatever gear.** A shoal is a bucket of 6 that refills only once every day or two (C: the wait; it is six hours today). Tom: "Yeah, that sounds better."
- **The ladder is about time, not more fish.** Made pole slowest, spear steady and quicker, net quickest with a partner. Better gear gets the same fish for less of your time. Won gear is faster than made gear on each rung. A cooked fish stays worth 2.
- **The net works in both waters, like all other gear.** Tom: "Don't you think it makes sense for the net to be able to be used on the shore and the shoals, just like how everything else can be used for both." **This replaces the decision of 2026-12-09 09:53 that the net works only on a shoal.** In open water: one fish a cast, at about the spear's pace (C), so two people with a net do not beat the slow floor.
- **A net cast on a shoal takes three fish, every time.** Tom: "don't you think it should only take three fish, not two to four?" (It is 2 to 4 today.) So two casts take a shoal's 6.
- To do when Tom says build: the dials (`catalog.js`: shoal.back, net.fish, a net pace for open water), the rule in `RULES.md`, then the simulator run again to see what the perfect tribe gets.

### 2026-12-09 23:03, by voice: "Build." BUILT 2026-12-10 (the net and the shoals)

- **A shoal is back two days after it is emptied** (`catalog.js`, shoal.back: 2; it was a quarter of a day). (C) Two, not one and a half: every shoal also moves on and fills every two days, so anything shorter gave a camp two fills in two days. Now a camp's three shoals give 18 fish every two days: 9 a day.
- **A net cast on a shoal takes 3, every time** (net.fish: 3 to 3).
- **The net works in open water:** 1 fish a cast (net.open), then that caster's open water wants 270 seconds before the next (net.rest, C: the spear's pace there). It still takes two. The words when it is too soon: "Nothing in the net. Give the water time, or cast where it ripples."
- Not built: the computer players still net only on a shoal.
- **The simulator, run again (perfect tribe):** fish off the shoals fell from 912 to 234 over the season. But the tribe is fed just the same: 702 fish from open water, for about 10 minutes of work a player a day. **Why:** the wait for a bite runs while the player is away (the pole and the spear have always worked so), so open water costs a perfect player almost no time. If the wait only ran while he stood there, the same tribe would work about 50 minutes a player a day (30 to 110). For Tom to decide.

### 2026-12-09, 23:11 to 23:15, by voice: the wait at the water, tribe sizes, and what the simulator is for. DECISIONS AND IDEAS, NOT BUILT

- **The wait for a bite counts only while you stand at the water.** Tom: "Yeah, let's do that then. I think that it was not a final decision to have the timer run independently. That was just the idea." This replaces the pole's and the spear's clock that runs while the player is away. (Asked because the simulator showed a perfect tribe fed from open water for ten minutes of work a day.)
- **The perfect tribe is worked out at several sizes: six, eight and twelve.** Tom: "Yeah, let's do the multiple." "Six, eight, and twelve is a good."
- **Shoals back after two days: start there.** Tom: "Yeah, start at two days. But also we could consider having only two shoals instead." Two shoals: an idea to try in the simulator, not decided.
- **What the simulator is for.** Tom: "It sounds like you could do lots of combinations. That's sort of what I want this testing to be. Is for lots of different tuning and maybe even experimenting. And you could find a really good tuning." So: it tries many settings of the dials and reports the good ones; Claude proposes, Tom reacts.
- **A way of thinking, not a rule.** Tom, on sorting activities by the kinds of player (casual, involved, grinder): "almost in a way mentally categorizing these activities as part of that hierarchy." Then: "This is only a mental thought of how to categorize it. I just don't think that it needs to be blanket applied here." Not to be applied across the board.

### 2026-12-09, 23:15 to about 23:55, by voice: the rest of the night call. DECISIONS, LEANINGS AND PARKED THINGS. NOT BUILT

Tom asked for Claude's open questions one at a time ("Next question"). Numbers are Claude's (C) and are dials.

**Fishing**
- Counting the wait at the water is the standard way (a cast time). Kept as decided at 23:11.
- A fishing trip is a sit of about fifteen minutes, not a five-minute check-in (C). Tom: "That's a good idea."
- **Made gear wears out by use, not by time.** A made pole lasts about 30 fish, a made net about 20 casts, then it is mended with about half its materials. Won gear never breaks. Tom: "those numbers sound fine to start with."
- **A net cast can come up empty, in open water only.** Tom: "Shouldn't there at least be some odds of nothing coming up? and wasting a cast." In open water a cast brings one fish or nothing, half the time each (C). On a shoal it is three every time, as decided. Tom: "Yeah, that sounds about right. Those numbers can be tuned, of course."

**The scoreboard**
- Both counts are shown: points since the last challenge (resets at each reveal, the older rule) and the season total under it, host and crew only. Tom: "you're just talking about how the scoreboard view looks." Start simple, tune after he sees it. Going deeper is by taps.
- A separate "Report" screen was Tom's illustration only: "It's just a hyperbolic example ... not something to take super seriously." Not a design.

**Events**
- The stage list for each event: left until the events are rebuilt.
- **Events can run inside one another, and several at once.** Tom: an advantage played at Tribal that takes a player out "would have to use an event"; "multiple people in the same tribal" may do it; and of Exile: "while one player is away, that event is still open." So each event keeps its own players and its own place in its stages. To be built in from the start when events are rebuilt.

**The season's shape**
- Effort and scarcity cross just before the merge, about day 10 or 11. Tom: "Yeah, that sounds right." In practice: before it the problem is work (building camp); after it, food.

**The shelter, in tiers**
- Tom: "a three tiered shelter ... you could build at least have one earlier and then you could upgrade it as resources become available."
- Tier 1, early: Tom: "the first shelter is just like a bamboo platform with a back wall that kind of leans over ... a little platform that three mats fit on." Tier 2, the proper shelter. Tier 3, walls.
- **It sleeps a limited number, and each tier fits more:** 3, 6, 8 (C). Tom: "Sounds fine." His reason: players cannot see points, so "to fit everybody" is a reason to upgrade they can see. Whoever does not fit sleeps on a mat beside it at the mat's rate.
- **Rain.** Tom: "No fronds for a roof means that you get wet. If you have a roof of fronds, then they keep you dry but wear out, and keep you less dry. And if you have a tarp, that keeps you all the way dry and doesn't wear out." "This ladder can be tuned with our economy."
- **The tarp is won, not made,** like the spear, and goes on any frond roof. The third tier is walls the tribe builds. Tom: "Yep. That sounds right."
- **Parked, to tune later:** a second shelter at a camp (Tom is "not opposed", but the whole tribe building one after a merge "doesn't seem like a reasonable ask", and the show hardly ever builds another); who must be there to build (Claude's suggestion: everyone gives a share to the first, two builders for anything after). Tom: "we don't need to worry about it right now."

**ONE RULE FOR EVERY UPGRADE (a decision)**
- Tom: "Yes. I want one consistent rule." Anything being upgraded keeps working at its old level until the last piece is in. What goes in does not come out.
- **This replaces the fire pit rule that the first stone puts the fire out.** Tom: "Replacing that rule was just a stand in anyway."

**A thought, not a rule:** the kinds of player (casual, involved, grinder) as a way to think about activities. Not to be applied across the board (logged at 23:15).

**The weather (same call)**
- **The host is in full control of the weather, rain included.** Tom: "Yeah, the host should be in full control of the weather, including the rain." A storm is the host's to fire; rain does not fall at a rate of its own. (Claude had suggested steady rain by itself; Tom chose the host for both.)
- **Weather in the simulator: try many seasons, not a couple.** Tom, 23:49: "maybe you can be part of your tuning and your simulations running different games with multiple storms and at different timings and what happens if a season is like rainy or not rainy ... you don't have to just do it a couple times, you can kind of experiment." So the simulator takes a weather plan (how many storms, on which days; how many rainy days) and runs many of them: dry seasons, wet ones, an early storm, a late one, several. In the game the host still decides the weather; the simulator only asks what each choice would do.

### 2026-12-09 23:49, by voice: "build". BUILT 2026-12-10 (the game's part)

- **The wait counts only at the water.** The spear's fish and the pole's bite are due at a clock time while he fishes; when he leaves, the time he left is noted, and when he is back the due time moves on by as long as he was gone. The old "one has had time to come while he was away" is gone.
- **The net:** an open-water cast is empty half the time (net.empty 0.5, C), says AN EMPTY NET, and the 270 seconds before the next open-water cast run down only while he faces the sea with the net.
- **Wear:** the made pole is worn out after 30 fish (pole.lasts), the made net after 20 casts (net.lasts). Worn out, it will not fish and says to mend it; its line on BUILD reads MEND, at half its price (mend 0.5: the pole 1 bamboo and 2 twine, the net 15 twine). The spear does not wear.
- **One rule for every upgrade:** written into `RULES.md`. No code yet: the stone ring and the shelter tiers are not built, and will be built to it.
- Not built: the computer players' gear does not wear, and they still net only on a shoal.
- 128 dials. Tests: `pole_test`, `net_test`, `shoal_test`, `fish_test` updated; the whole sweep before merge.

### 2026-12-10, the simulator after the build: three sizes and the first sweep. BUILT (tools only)

`node tools/survivor_sim.js` now also runs the perfect tribe at 6, 8 and 12 players, and tries 18 settings of the shoals and open water at each size. It follows the game's new rules: a wait is time standing at the water, an open-water net cast is empty half the time, made gear wears and is mended. The perfect tribe makes a pole each when the twine is there. View page: https://claude.ai/artifact/Q27RtXKY2in7e8u5JQhYWp

**The perfect tribe now, a player a game day, from day 6 on** (all C):

| Players | Work | Meals | Fish off the shoals | Open water | Land (grubs, coconuts) | Empty bellies at day's end |
|---|---|---|---|---|---|---|
| 6 | 80 min | 5.9 | 24% | 57% | 19% | 0.3 |
| 8 | 92 min | 6.0 | 18% | 65% | 17% | 0 |
| 12 | 66 min | 4.8 | 15% | 58% | 27% | 2.9 |

- **Counting the wait at the water did what was wanted:** work went from about 10 minutes a player a day to about 80. Open water is the slow floor now.
- **At six, shoal fish are a quarter of what is eaten,** with three shoals back in two days: today's numbers.
- **A tribe of twelve goes short.** Three shoals and twelve hibiscus are the same at every camp, so twelve players share the shoals and cannot all have a pole. About three of twelve end the day empty. Grubs and coconuts scale by head; fish and twine do not.
- **Twine has a job now.** The net came on day 13, not day 5, because poles and mending take twine first. Gear was mended 22 times in the season at six players.
- **The sweep** (shoals 2 or 3; back in 1, 2 or 3 days; open water 3, 5 or 8 times the wait), marked against two aims of Claude's (C): shoal fish a quarter of the diet, and 30 to 60 minutes of work. Today's numbers rank third of 18. Nearest: two shoals back in one day (33%, 25%, 19% at 6, 8, 12 players; 65 to 85 minutes). Making open water slower only adds work. No setting reaches 30 to 60 minutes while the tribe eats six meals a day each: the work is the eating.
- Still not in it: weather and the shelter (so no storm seasons yet), challenges, the merge, people leaving.

### 2026-12-10, about 00:30 to 00:40, by voice: a big tribe may be a little hungrier. A DECISION, NOTHING TO BUILD

Asked because the simulator showed about three of twelve ending the day empty: should shoals and twine grow with the tribe's size, as grubs and coconuts do?

- **No. Shoals and twine stay the same at every camp, whatever the tribe's size.** Tom: "I feel like it's fine for people to be a little hungrier. Because in reality, there's going to be people who don't log on as much and so on and so forth." This keeps the earlier decisions that fish is not scaled and twine is per camp.
- On everyone in a big tribe having a pole: Tom: "I don't think I like everyone being able to have a pole necessarily." So gear staying short at a big camp is fine too.
- Tom, on why: "I believe that fits with our idea of scarcity. And difficulty." A bigger tribe sharing the same water is the scarcity meter at work, by size.

### 2026-12-10, about 00:40 to 00:47, by voice: meals, and how the belly bar reads. LOGGED, NOTHING TO BUILD

- **Two meals against six** (the simulator, a tribe of six, C): six meals a day each is 80 minutes of work and 9,788 points; three meals, 17 minutes and 8,597 (88%); two meals, 6 minutes and 7,723 (79%). The two-meal tribe still kept fire, water and sleep perfect, so a real casual lands lower. Tom: "I think that the belly is probably fine." The belly's rules stay.
- **How the bar reads.** Tom: "make each bar be a half point band so that as the bar fills up or goes down ... I don't have to wonder what range it's in."
- **Checked in the code: it already is that.** (`story_art.js`, `belly`.) One bar stands for each half step: one bar is half a point an hour, two is 1, three is 1.5, four is a full belly at 2, and a fifth and sixth in green are 2.5 and 3. A bar is never half height. Claude had told Tom on the call that a bar could be half full and a full bar paid a whole point: that was wrong, and is corrected here.
- **The belly bar's picture, to change (Tom, 00:47). NOT BUILT.** "The bars can be a little thinner, so we can try to keep approximately the same footprint." "Right now, it's like lines, and then the bars build off of that. I want the bars to just always be there, and they'll fill up when they're in their zone, and then they'll slowly drop down as they drop down." So: every bar is always drawn as an empty frame (today an empty one is only a line at the foot). A bar is filled while the belly is in or above its band, and the top one's fill sinks slowly as the belly drains toward the next band. Six bars (four, and two green), a little thinner, in about the space it takes now. A picture only: `story_art.js`, `belly`; the rule hands it how far through the band the belly is.
- **The two green bars show only when reached** (Tom, 00:49: "Yes, log that. Only when reached."). He weighed the other way first: empty green frames could make players wonder "how come I can't fill my belly?" until a reward food fills them, "the aha moment"; but "it may just come across as a problem or a bug." So the four ordinary bars are always there as frames; the green pair appears when a food reaches it.

### 2026-12-10 00:50, typed: who gets a spot in the shelter. A DECISION, NOT BUILT

- **First come, first served.** Tom: "Yes, first come, first serve." Whoever lays their mat on the platform has the spot until they get up. Nobody can reserve one. (The lean-to sleeps 3, a tribe has 6 or more; the rest sleep on a mat beside it at the mat's rate, as logged on 9 December.)

### 2026-12-10, 00:50 to 00:52, by voice: the first tier is the SHELTER PLATFORM. A DECISION (the name and the look), NOT BUILT

- **Its name: the shelter platform.** Tom first said sleeping platform, then: "maybe instead we just call it shelter platform because we can almost imagine that it's the base of the shelter." (Not "lean-to".)
- **Its look:** "made of bamboo and fronds, and it just kind of looked like a palm bed or something." A raised bamboo bed with fronds laid on it. No roof, so nobody expects it to keep rain off (the rain ladder of 9 December stands).
- **So the upgrade reads as building up from the base:** the platform, then the shelter on it, then walls. It fits the one upgrade rule.
- Cost, Claude's suggestion, not answered yet: bamboo and fronds only, no twine (20 bamboo, 30 fronds, C), so it can go up on day one or two; twine first comes in at the proper shelter.

### 2026-12-10, 00:52 to 01:03, by voice: the shelter made simpler. DECISIONS AND A SPITBALL, NOT BUILT

Tom: "I am thinking that maybe this is too complicated or this could get too complicated so I want to be careful."

- **Two tiers to start: the shelter platform, then the roofed shelter on it.** Walls are held back as a possible later add. Tom: "That would match the fire" (a small pit and a big fire). "That does sound more in line with what I'm thinking."
- **No limit on who sleeps there, to start, with a dial for one.** Tom: "just for data collection and testing purposes to start with, we set no occupancy cap in our shelters and platforms, but we added the dial so that we can run simulations and tests and tune it. And get data on how it affects the game." His reason for dropping the cap: "putting an occupancy cap may be that extra sentence that we want to get rid of." **This replaces, for now, the spots of 3, 6 and 8 logged on 9 December.** First come, first served (00:50) stays as the rule for when the dial is set to a number.
- **What each tier is for, in one sentence:** a platform gets you off the ground, a roof keeps you dry. Rain is the reason players can see.
- **Materials climb with the tiers** (Tom's idea of a ladder of materials): the platform is bamboo and fronds; the shelter adds twine. If walls come later they add screw pine leaves. The tarp is won, not built (9 December). **No twine in the platform:** Claude's judgment, asked for by Tom ("I'm going to have to rely on your calculations and also I would like a bit of feedback and your judgment on the twine"): players meet twine on day one through the pole, and a camp's 24 strips are already wanted by poles, the bench and the net. Numbers to come from the simulator (C: 20 bamboo, 30 fronds to start).
- Claude's suggestions, not answered: a slightly better sleep rate under a roof, so the roof pays even in a season where the host sends no rain; walls, if added, make a shelter stand up to a storm (it loses roof fronds but is not a heap).
- **Not decided: the footprint.** Tom thought of the shelter growing, then: "what if you build it in a location to start with, and if it grows, then it might not be able to grow if there's something there. So I think I need to rethink that thought." Claude's suggestion: the platform takes the shelter's full ground from the day it is placed, and the roof builds upward.
- **A spitball, logged as one** (Tom: "Log it as a spitball"): platforms in sizes for two, four, six, up to twelve, or one two-mat section placed side by side, so "the building system can just be a little bit more robust." Not the plan. To look at again after the simple version has been played.
- **The platform fits what it shows (Tom, 01:05). A LEANING, AMENDS THE LINE ABOVE.** His catch: under a roof "you won't be able to see the mats ... you can fake the size being bigger. But if it's a platform, you can't fake it ... you would have a hard time trying to illustrate six sleeping pads on a shelter platform." Then: "I think that a platform that only fits what it shows sounds right." So the cap dial is per tier: the platform's is the number of mats its picture holds (three to start, C); the roofed shelter's starts at none, and it fits everyone. The limit is something a player can see, not a rule to remember. First come, first served applies on the platform.
- **The footprint is settled (Tom, 01:06: "That settles it for me").** The platform claims its ground the day it is placed; the roof goes up on that same ground. Nothing can be in the way later.
- **Inside the roofed shelter: a room. AN IDEA, to check before building.** Tom: "when you walk under [it] in the game, we can design it so that you actually walk into like a room and then that room will always have enough to fit 12." (He said "under the platform"; taken to mean the roofed shelter, since the platform shows its mats.) **Two things to weigh against earlier decisions:** (1) on 2026-12-02 the game went "open world, all in" and the separate rooms were taken out, so a room you step into would be the first one back; the other way is to stay on the one map and simply not draw the mats under the roof. (2) A merged camp is 11 to 14 people, so "fits 12" may be one or two short.

### 2026-12-10, 01:06 to 01:10, by voice: INTERIOR VIEWS. The open world stays. A DECISION (the pattern), NOT BUILT

- **The open world does not change.** Tom: "yes, of course, everything is still in the open world map, that decision does not change." He used the word "room" only to describe what he means.
- **An interior view** (Claude's name for it; Tom: "that describes it better"): a view you enter from one spot on the map. To the host and to everyone else you are still at that spot. The island is not split into rooms again.
- **The roofed shelter has one.** Tom: "being able to walk into a little space and then be able to see inside of it, like, under the roof, and then also being able to leverage that in taking a footprint that only can hold, let's say, 8, or 10, and then having an inside view of it, that can be 14." So: a small footprint on the map, and inside it room for 14 (a dial; a merged camp is 11 to 14). Tom: "A room for 14 works."
- **Swimming would be another. AN IDEA, NOT DECIDED, a big build.** Tom: "I wanted to do, like, a swimming mechanic ... you would sort of wade out as far as you could walk, and then, like, press B or something to dive, and then it would go into a sort of side scroller platformer, that would show you swimming left and right, up and down the shore, and you could see stuff down there." Claude's cautions, for when it is taken up: it is a second way of moving with its own art and controls; and Tom's own caution of 9 December that too much to do changes what Survivor is. The shelter's inside is the small first test of the pattern.
- **Swimming, one more piece of the idea (Tom, 01:11): you surface where you swam to.** "Surfacing to where you swim matches what I pictured." Not back where you dived. Two things follow, for when it is built: your place on the map moves along the shore as you swim, so the host still sees where you are (unlike the shelter's inside, where you stay at the door); and the swim has edges at the camp's bounds, so it is not a way onto another tribe's beach. Still an idea, not decided to build.

### 2026-12-10 01:12, by voice: the shelter is two tiers. A DECISION, NOT BUILT

- Tom: "Yes, let's start with the two-tier system, keeping the third tier as a potential option that we can explore later if we desire."
- **Tier 1, the shelter platform:** bamboo and fronds, no twine. Fits the mats its picture shows (three, C), first come, first served. No roof: rain gets you wet.
- **Tier 2, the roofed shelter,** built on the platform's own ground, which keeps working while it goes up (the one upgrade rule): adds twine. An interior view inside with room for 14 (a dial). A frond roof keeps you dry, wears, and is mended with fronds; a won tarp on it keeps you fully dry and does not wear.
- **Held back, an option for later:** walls (screw pine leaves), whose job would be standing up to a storm.
- This is the shelter to build. It replaces the three tiers and the spots of 3, 6 and 8 logged on 9 December.

### 2026-12-10 01:13, by voice: the sleep ladder with the shelter in it. A DECISION, NOT BUILT

- Tom: "Yes, that ladder sounds correct."
- **Three steps of sleep pay:** a mat on the ground pays least (0.25 an hour of night today); a mat on the shelter platform pays a bit more, "up off the sand"; a mat under the roof pays most. (C, to start: 0.25, 0.35, 0.5. Dials. The pillow rungs decided earlier still sit on top of whichever of these you are on.)
- **Rain** stops rest on the ground and on the platform. Only a roof keeps you resting through it: a frond roof less so as it wears, a tarp fully (the rain ladder of 9 December).
- Bare ground with no mat still pays nothing, as before.
- **Sleeping in the rain pays 0** (Tom, 01:14: "my intuition is that the rain should make sleeping, if you're in the rain, 0 points"). On the ground and on the platform. Only a roof keeps you earning.
- **The tarp protects the score, it does not raise it** (Tom, 01:15: "That suits me"). Under a fresh frond roof you earn the roof's full rate; rain wears the roof and a worn one pays less in the rain until it is mended with fronds (how much less: a dial, not set). Under a tarp you earn the full rate through any rain and nobody spends fronds mending. No extra points for having one.

### 2026-12-10, 01:15 to 01:18, by voice: what a storm does to the shelter. A DECISION, NOT BUILT

- **A storm takes the roof and leaves the platform.** Tom: "Yes, the storm takes the roof and leaves the platform." The tribe is back on tier one until the roof is repaired.
- **The roof becomes a heap, repaired for half its price to start.** Tom first thought of the roof simply gone ("just for flavor ... not in a heap"), then chose the heap: "I agree with you about the heap ... I think the repair cost is better. ... We should start with half price and then tune it from there." So the heap rule of 9 December stands for the shelter too. (C: the same half as mending worn gear, so one number says what a repair costs; a dial.)
- **A tarp does not protect from a storm.** It only stops rain wearing the roof.
- **A tarp on the roof blows away in a storm and is findable.** Tom: "It should not be lost for good. It should be findable." It lands somewhere on the camp's land (C), to be found and put back.
- **Chairs and benches too: one rule for everything a storm breaks** (Tom, 01:19: "yes, for the breaking and the repairing"). Whatever a storm breaks becomes a heap where it stood and is repaired for half its price (a chair of 8 bamboo for 4; a bench of 18 bamboo and 4 twine for 9 and 2). Checked in the code: there is no storm in the game yet, so nothing breaks today; all of it is to be built together.

### 2026-12-10, 01:19 to 01:23, by voice: how storm damage is built. A DECISION (the plan), NOT BUILT

- **Each buildable thing says in the catalogue whether a storm breaks it** (a yes or no beside its price). A chair and a bench: yes. The shelter: its roof breaks, its platform does not. A stone fire pit: no, though its fire goes out.
- **One shared dial for what a repair costs,** set at half; a single thing can have its own later.
- **Two heap pictures to start, a small and a large,** by the thing's footprint, so nothing is without one. A heap of its own for a particular thing is art to add later. Tom: "Sure. Because to me right now, the artwork is pretty arbitrary."
- Tom's caution, agreed: ticking the box is not the whole job. "Even if you tick a box, that doesn't mean that that item will be destructible ... you would still have to program it." The storm itself is built once (it reads the setting, swaps the thing for a heap, opens a repair); after that, for an ordinary thing, the setting is enough. Special cases, like the shelter, are their own work.

### 2026-12-10 01:24, by voice: the game working comes before its pictures. HOW WE WORK

- Tom: "I'm definitely design minded and visual, and I care about the visual art. But I'm also very technical minded, and I'm an engineer at heart. And I respect engineering and the plumbing and the core bones and structure of a game. And I believe that even a game that has no pictures at all can be a better game than a bad game that has beautiful pictures. So I care more about the game working and being balanced and then I do the artwork later and don't labor it in the meantime."
- **So:** rules and balance first. A new thing gets a plain stand-in picture, good enough to read, and no more time than that. The art pass comes later, and the three drawers mean it can be swapped in without touching a rule. This is not "art does not matter".

### 2026-12-10 01:24, by voice: rain knocks the fire down. A DECISION, NOT BUILT

- Tom (Claude had suggested rain leave the fire alone): "You know, the rain does do something to the fire. It knocks it down, so it can't get to full power."
- **So rain has two jobs:** it stops rest for anyone without a roof, and while it falls a fire cannot be at its top level.
- (C, to start, a dial) In rain the fire is held to "steady", one level under "roaring": it pays 2 points an hour, not 3, and cooks at the steady speed. Wood burns as usual. When the rain stops it can roar again. A storm still puts fires out.
- **Held to steady: confirmed** (Tom, 01:25: "I think steady sounds right"). In rain a fire tops out at steady. The number stays a dial.
- Tom, on why steady is right: "It's not too punishing, but it's flavor." Rain is meant to be felt, not to hurt much.

### 2026-12-10, 01:25 to 01:28, by voice: the fish trap. DECISIONS, NOT BUILT

- **The far end of the ladder:** fish for almost none of your time, so it is slow and small. About two fish a day in open water (C). Made from bamboo and twine; it wears out like other made gear. Tom: "It does" (sound like the trap he had in mind).
- **If a shoal comes over it:** like all gear, slow in open water and fast on a shoal. It fills quickly, and those fish come out of the shoal's own six. Tom: "No, that works. And it fits accuracy and it fits fishing luck."
- **It holds two.** Tom: "Yes, log the trap is holding two." (His gut said two; three "could work". Claude's reason for two: a net cast is a sure three and takes two people, so a trap that needs nobody sits a step under it. A dial.) Full, it catches no more until it is emptied.
- It is the one piece of gear whose wait runs while nobody stands there: that is its point, and its slow rate is the price.
- To settle when it is built: how many traps a camp may have (C: one to start), and when it comes in. `NEXT_BUILD.md` has the fish trap among the things that matter after the merge.

### 2026-12-10, 01:28 to 01:30, by voice: the trap fills on a reversed curve; would many traps be farmed? ONE DECISION, ONE OPEN QUESTION

- **The reversed curve (logged at Tom's word).** Tom: "What if we made the fish catching in a trap sort of the reverse variable of like things growing back? So that the first fish comes a little sooner, second fish will take longer." The plants' curve with the waits turned round: an empty trap catches soonest. (C, to start: the first fish after a third of a day, the second two thirds of a day after that. Left alone, two a day; emptied as soon as the first is in, about three.) It rewards checking in, a little.
- **Open: do the materials stop a tribe farming many traps?** Tom: "you would be slowed down by being able to get the materials. And then ... you would be using all those materials for a trap and not something else that you need. Like, does the balance shift actually mean that it matters?"
- **Claude's rough sum (C), to be checked in the simulator:** a camp's hibiscus give about 4 to 6 twine a day. If a trap costs about 8 twine and wears out after about 20 fish (mended for half), then building is slowed as Tom says (each trap is a day and a half or two of all the camp's twine, taken from poles, the net and the bench), but keeping one going is cheap: under half a twine a day for two or three fish. So the materials delay it and do not stop it. A tribe that chose traps over a net could have about six by the merge: 12 to 18 fish a day for no work, which feeds six people. So either the cap dial stays (one or two a camp), or the trap is priced and wears so that it stops paying. To decide from the simulator's numbers, not from this sum.

### 2026-12-10, 01:30 to 01:32, by voice: wear is the brake on traps; start strict and ease up. A DECISION AND A WAY OF TUNING, NOT BUILT

- **The trap wears out fast.** Tom: "We could make the wear more punishing." "Yes, set the trap to wear out a little faster." (C, to start: about 8 fish, then mended for half. At two or three fish a day that is a mend every three days or so, about one and a third twine a day a trap; a camp grows 4 to 6 twine a day, so one or two traps are comfortable and six would take all its twine and more.) Wear is a rate, like the shoal's return: the same kind of limit Tom chose for the net over a count.
- **The cap on traps stays a dial, left at none,** to see in the simulator whether wear alone holds it.
- **A WAY OF TUNING (Tom):** "maybe we should just kind of keep that as our base for things wearing out faster to start and then ease up as we need." Start on the strict side and loosen when the numbers or play show it is too hard. (Taken to mean new wear numbers from here on. The pole at 30 fish and the net at 20 casts were set a few hours ago as "fine to start with" and are built; the simulator already shows twine tight with them, so Claude's read is to leave those two and ask.)

### 2026-12-10 01:35, by voice: should the pole and net wear faster too? SETTLED BY THE SIMULATOR: no

Tom's intuition was to dial them back a little; Claude's read was to leave them. Tom: "Yes, settle it that way, that sounds logical." The perfect tribe, three settings, three sizes (C):

| Wear | Players | Net made | Mends in the season | Empty bellies at day's end |
|---|---|---|---|---|
| As built (pole 30 fish, net 20 casts) | 6 | day 13 | 22 | 0.3 |
| | 8 | never | 34 | 0 |
| | 12 | never | 37 | 2.9 |
| Tighter (20 and 12) | 6 | never | 38 | 0 |
| | 8 | never | 43 | 1.7 |
| | 12 | never | 44 | 4.7 |
| Much tighter (12 and 8) | 6 | never | 44 | 1.7 |
| | 8 | never | 44 | 4.4 |
| | 12 | never | 44 | 7.4 |

- **Leave the pole and net as built.** Twine is already the tight thing: at eight and twelve players the tribe never saves the 30 twine for a net even as built, because mending the pole takes it first. Tighter wear takes the net away at six as well and people go hungry.
- One caution on the simulator: its tribe always mends before it saves for a net. A canny tribe would save first, so "never" is a little harsh. The direction is not in doubt.
- "Start strict" stands for new wear numbers (the trap). If anything, this says twine wants watching once the roof, the bench and the trap ask for it too.

### 2026-12-10, 01:35 to 01:37, by voice: nothing on the build list is held back by the calendar. A DECISION, NOT BUILT

Claude had picked "the fish trap comes in after the merge". Tom chose otherwise.

- Tom: "I don't know that it's a good idea to limit items that they have access to." Not including it, or greying it out, "and then all of a sudden adding it later, that could seem a little glitchy."
- **The fish trap is on the build list from the start.** What makes it a later thing is its price: "maybe just the cost structure in general will lend itself to being something that more commonly happens later."
- **And choosing it early is the players' call to get right or wrong:** "if a tribe sees fish trap on the list ... and they want to invest their resources in it and they don't really realize that skipping other things along the way is costing them points, then I think that is kind of what we're looking for when it comes to playing optimally versus playing suboptimally."
- **So, as a rule: things are gated by what they cost, not by the day.** This sets aside the idea in Claude's season model (`SEASON_PLAN.md`, the tiers that "open" on game days 1, 5, 10 and 16): those days are when a well-run tribe can afford a tier, not locks. `NEXT_BUILD.md`'s "after the merge" for the trap is the order to build it in, not when players may have it.

### 2026-12-10 01:39, by voice: the net is a late thing a well-run tribe can still reach before the merge. A LEANING, a target for tuning

- Asked whether every well-run tribe should be able to afford a net before the merge. Tom: "yes, but I do kind of like it being some soft gated, as you say, to being more of a late game item."
- **Target for tuning (C):** a well-run tribe of six can afford its net around day 10 to 12, close to the merge, not day 5. A bigger tribe later, or by choosing it over other things.
- **This moves an earlier aim.** On 9 December the net arriving on day 5 was "as meant" (its 30 twine held it back about four days). With mending and the wait at the water in, the simulator has it on day 13 at six players and never at eight and twelve. So the tuning is to bring it in a little, not a lot, through the net's price or the camp's twine (per camp, not per player), once the roof and the trap are asking for twine too.

### 2026-12-10 01:41, by voice: the net is mid game; and lasting in the game is how you get to see it. A DECISION (the net's place) AND AN OBJECTIVE

- **The net is a mid-game thing** (Claude had said "late"; Tom: "that would be considered maybe more mid game"; "I think mid game is better"). Day 10 to 12 of 26, just before the merge on day 13, as the target stands (C).
- **Why it should not come early.** Tom: "the net being sort of like almost one of the best fishing options. That shouldn't be something that you can just get ... you kind of want it to be something where there's been several eliminations already and those players don't even get to experience a net."
- **AN OBJECTIVE: the game is seen by lasting in it.** Tom: "for a game like this it's kind of like an arcade game where it doesn't exist anywhere else except for me and the host are gonna have the game. So if somebody wants to play it and see all of its secrets and get all the way through it, then they're gonna have to not get voted out. And if you get voted out, then that's sort of the game over screen for you. And you sadly just don't get to experience it."
- So the better things arriving in the middle and late season is wanted, not a fault to tune away. It sits with "gated by cost, not by the day" (01:37): nothing is locked, the price and the season's pace put the good things later.
- Tom, right after: "it doesn't mean that we want to make the game lame and boring for the early players. But it just means that we can kind of have a feeling and an objective to kind of work toward." The early days stay good in their own right; the later things are something to reach for.
- **A red flag, in Tom's words (01:43):** "building being over in the first week is definitely a red flag for me that something is wrong. There should be ... that tiered progression or whatever, soft gates." So the build list is to be priced so that building runs through the season: something to finish early, something in the middle, something late. A thing the simulator is to check every time the prices change: the day each thing is built.

### 2026-12-10 01:45, by voice: the raft is the big late build, a moment for the merged tribe. A DECISION (its place), NOT BUILT

- Asked whether the raft should be the season's capstone build (the dearest thing on the list; out past the reef for the big fish; a well-run merged camp reaching it about day 18 to 20, C). Tom: "I think so."
- **His reason, which is the point of it:** "somebody building a raft and using a raft, I think would be fun to be like a tribe moment for the merged people to all ... have either seen it or heard about it and all be on the beach ... somebody to be on the raft catching fish and somebody to be watching them in the game and then messaging everyone like, oh man, so and so's on a raft and he's fishing, let's go watch ... it's just a something that happens and then people can join in. Whereas if you allow for the raft to come in during pre merge, then a raft story is isolated to one beach."
- **So the raft belongs after the merge.** To square that with "gated by cost, not by the day" (01:37): it is on the list from the start and priced so that one tribe cannot reasonably afford it before the merge (C: the dearest build, in bamboo and twine). No lock. The simulator is to confirm no tribe of six, eight or twelve reaches it before day 13 without giving up nearly everything else.
- Design note for when it is built: it should be watchable from the beach, since being seen is half of what it is for.
- **The raft on the list from day one is part of the fun** (Tom, 01:45): "that could be something funny for them to be all looking at together is like, how do we build a raft? And then kind of slowly realizing as they collect materials ... that it ain't gonna happen, and the only way to build it is to make it all the way, and then it kind of gives people that arcade game reward feeling of like, 'Oh, man, I gotta make it to see this raft.'" So its price shows on the list from the start, out of one tribe's reach, as the thing to last for.

### 2026-12-10 01:47, by voice: the build list shows what a thing costs in pictures. A DECISION, NOT BUILT

- Tom: "the build list should include the resources needed, and it should have them in picture form icons with a little X ... X2, X20 or whatever. Like Settlers of Catan sort of does with their resources."
- **So each line of BUILD shows the thing's name, then each resource's own small picture with its count** (the bamboo picture and x18, the twine picture and x4), in place of the words it has today ("BENCH 18 BAMBOO, 4 TWINE"). The pictures are the ones the game already has for those things. Fewer words, as Tom wants on screens.
- It serves the raft: its whole price is there to be read from day one.
- To settle when it is built: whether a count the tribe already has enough of looks different from one it is short of (C: yes, the short ones dimmer or marked, so "what are we missing" is read at a glance).
- **Every cost looks the same** (Tom, 01:49; Claude had picked marking the ones you are short of). "Every cost should just look the same. And if we want to make it smarter, then we could work on that." His worry: it "would have to keep track of like every piece of wood that was collected and brought into the vicinity ... an extra layer of tracking things that doesn't really have much of a payoff. We can just keep it simple." (For the record: the game already knows what is in your own pack and what a started build site still needs, so marking against those would need no new tracking; marking against what the whole camp holds would. Kept simple, as he says: no marking.)

### 2026-12-10 01:50, by voice: the build order through a season, as targets. AGREED, to tune as we go

Tom: "that sounds about right to me, we can tune it as we go." For a well-run tribe (C; the prices are tuned to land these, nothing is locked by day):

| When | What |
|---|---|
| Day 1 or 2 | the shelter platform, a pole |
| Day 6 to 8 | the roof |
| Day 10 to 12 | the net |
| After the merge (day 13) | the fish trap, the big fire |
| Day 18 to 20 | the raft |

The simulator reports the day each is built whenever prices change, against this table.

### 2026-12-10 01:51, by voice: the simulator's baseline season comes from the show. RESEARCHED, to confirm

- Tom, asked about a baseline of 18 in three tribes: "Did you get those numbers from a research pass? Can you do a research pass on ... the seasons that are considered new era and just go with ... the most common and typical?"
- **Looked up** (`RESEARCH_MILESTONES.md`, "The shape of a new-era season"): the typical new-era season is 18 players in three tribes of six over 26 days; all on one beach about day 12 with 13 left, 12 after that vote; a final three on day 26. Claude's earlier numbers were from memory and were right but for one thing: 13 reach the one beach, not 12.
- **Proposed baseline for the simulator:** exactly that. Other shapes (two tribes, 24 players) run after.
- **Confirmed** (Tom, 01:52: "Yes, that research pass suits me"). The simulator's baseline season: 18 players, three tribes of six, 26 days; all on one beach on day 12 with 13 left, 12 after that vote; a final three on day 26.

### 2026-12-10 01:53, by voice: cooking with water comes early in the build order. A DECISION (the order)

- Claude had put the drying rack and cooking with water after the fish trap. Tom: "Cooking with water would have to be earlier because you can have rice as early as day one."
- **So cooking with water is built early,** before the shelter and storm piece: rice cannot be eaten raw, and a host can hand a tribe rice on day one.
- The drying rack was not answered; it stays after the fish trap (its job is a surplus of fish) unless Tom says otherwise.
- **The drying rack is programmed after the fish trap; the order of the work is Claude's to choose** (Tom, 01:55: "Yeah, and I want you to build it in the best way that you think is the best for success"). Cleared up on the way: this is the order things are programmed in, not when a tribe may build them. Once a thing is in the game it is on the build list from day one and only its price paces it (01:37).
- **The order of the work, as it stands:** the belly bar's new look; the build list with cost pictures; cooking with water; the storm, heaps and repairs with the two-tier shelter, rain and the sleep ladder; the fish trap; the drying rack; the simulator catching up (shelter, weather seasons, the trap, the merge and people leaving on the researched baseline, the day each thing is built). Then the raft, the big fire, the scoreboard. Swimming is an idea.

### 2026-12-10 01:56, by voice: what the drying rack does. A DECISION, NOT BUILT

- Tom: "Yes, that's how I imagined the drying rack to fit in."
- **Fish hung on the rack dry by themselves, in about a day, with nobody standing there.** A dried fish can be carried and eaten anywhere.
- **It is worth a little less than a cooked one.** So cooking pays best and costs your time at the pot; drying pays a little less and costs none. (C, to start: raw 1, dried 1.5, cooked 2, on the belly's half steps; about one game day to dry. Dials.)
- It is for the tribe with more fish than time, and it helps a casual player eat well without sitting at the fire.
- To settle when it is built: how many fish a rack holds (C: four), and whether grubs dry too (C: no, fish only, to start).
- **A dried fish is worth three quarters of a cooked one: confirmed** (Tom, 01:58: "I agree with your first assessment then, three quarters"). He asked about two thirds; that is 1.33 and falls between the belly's half steps, while three quarters of 2 is 1.5, the one step between raw (1) and cooked (2). So: raw 1, dried 1.5, cooked 2.

### 2026-12-10 01:59, by voice: the big fire is mid game, just barely reachable. A LEANING, a target for tuning (changes the table of 01:50)

- Claude had caught that the big fire at 12 stones could be built in the first week (a camp has 16 stones left once its pit is ringed), and picked pricing it to land after the merge. Tom: "Or instead of after the merge, maybe think of it more like mid game, where if a big fire is something that a tribe wanted to do, it could be achievable by the end, but maybe sort of like just barely."
- **Claude's reading, to confirm:** a tribe that sets out for the big fire can just have it by the end of its time as a tribe, about day 11 to 13, and only by picking up nearly every stone. A tribe that does not chase it gets it after the merge.
- **The sum (C):** a camp has 8 beach stones (back 6 days after they are taken) and 16 inland stones that are there once. By day 12 that is about 40 stones in all, 8 of them in the pit, so about 32 to spare. A price near 30 is "just barely". To be set in the simulator.
- In the table of targets (01:50) the big fire moves from "after the merge" to "day 11 to 13 for a tribe that chases it".
- **The reading is confirmed** (Tom, 02:00: "Yep. Let's start there"). The big fire is a stretch goal for a tribe: one that commits to it can just about finish before the merge, about day 11 or 12; most will not. The stone price is tuned to that in the simulator (about 30, C). It does not crowd the net: the net wants twine, the fire wants stones.
- **How a tribe gets there, in Tom's words (02:01), and it matches the game as built:** "they would have to stay on top of harvesting the stones from the shores that would replenish, because they're not going to replenish and just add stones to the shore. You have to extract them and then ... put them at your tribe camp and save them." (`catalog.js`: a beach stone spot holds one stone, back 6 days after it is taken; stones do not pile up on the shore.) So a stone left lying on the beach is a wasted six days. That is the careful play the big fire rewards. By the one upgrade rule the stones can go straight into the ring as they are found: what goes in stays in, and the small fire keeps burning until the last one.

### 2026-12-10, 02:01 to 02:04, by voice: the kinds of player are read off each run, not fixed beforehand. A DECISION (for the simulator)

- Claude had picked fixed work for the three kinds (a casual 10 minutes of camp work a game day, an involved player 30, a grinder perfect play). Tom asked whether those were tunable (yes: they are simulator settings only, not in the game), then: "What if instead of trying to define it right now, we just looked at it for each run in terms of like a third breakdown percentage, sort of like this is how much the casual player played, this is the core, and this is the hardcore."
- **So the simulator runs a tribe whose players differ in how much they do, and reports each run in thirds:** the third who played least, the middle third, the third who played most. For each: minutes of camp work a day, points, and points against the top third (to hold up against the 100, 85, 60 gap). The minutes are a result to look at, not a definition.
- "Work" here is camp work only: walking to things, fishing, cooking, hauling, building. Talking and standing about are not counted (Tom: "So that's 30 minutes of action, not just ... walking around and ... chatting"; agreed).
- Tom's names in this exchange: casual, core, hardcore. (He has also said casual, involved, grinder. The same three.)
- Also said, 02:02: loose stones can simply be left in a pile at camp, or put into the big fire's site as they come; either works. (A pile can be picked up by anyone; stones in the site are safe.)
- **The breakdown, made exact (Tom, 02:05). This is the version to build; it sharpens the line above.** "you have the perfect player, which is effectively the min maxer, the hardcore person, and then you would have whatever the spread is from there ... for that particular run, and then you could just kind of break it down by the three levels." So each run reports three players measured against that run's own perfect player: the perfect one (hardcore); one doing about two thirds of the perfect one's camp work (core); one doing about a third (casual). The levels move with the game as prices change; nothing is pinned in minutes. For each: minutes a day, points, and points against the perfect one (to hold up against 100, 85, 60).

### 2026-12-10 02:07, typed: "Build". BUILT, first two pieces

- **The belly bar's new look** (`story_art.js`, `belly`; a picture only): the four bars always stand as empty frames; a bar is filled while the belly is in or above its band; the top one's fill sinks as the belly drains through its band; the two green bars show only once reached. Thinner (three dots wide), six fit in about the old space.
- **The build list shows costs in pictures** (`data.js`, `buildPick`; `story_art.js`, `costs`): a line is the thing's name, then each resource's own small picture with x and its count. Every cost looks the same. A worn pole or net reads MEND POLE, MEND NET, at half price.
- Next, in the order logged at 01:55: cooking with water; the storm, heaps and repairs with the two-tier shelter, rain and the sleep ladder; the fish trap; the drying rack. Each goes into the simulator as numbers first.


### 2026-12-10, BUILT: cooking with water (third piece of the "Build" order)

Tom, 2026-12-09, by voice: more things cooked should need water, the pot taking two canteen loads, "a reason to go to the well with somebody"; and 2026-12-10: "Cooking with water would have to be earlier because you can have rice as early as day one."

- **What is boiled needs the pot filled first.** Rice and cassava carry `boil: true` in `catalog.js`. A batch with either in it needs 2 canteens in the pot (C) (`TUNE.fire.water`, on the host's dials). Fish, grubs and eggs cook as they did.
- **POUR WATER IN** is on the fire's list while the pot is on, your canteen is full and the pot is not: one canteen a pour, by anyone. LOOK says how much is in it.
- START COOKING without enough says what is missing. Stopping gives the water back to the pot. Taking the pot off tips it out.
- **This replaces** rice's one canteen a portion (2026-12-04, line "Rice needs one canteen of water in the pot"): rice now goes in dry and the water is the batch's, not the portion's. Three portions cost 2 canteens, where they cost 3.
- The computer players do the same: pot on, pour, back to the well for the second, then cook (`crew_bots.js`).
- The bucket (one carry fills the pot) is later. The simulator has no rice or cassava in it yet, so this piece changes none of its numbers; that is noted, not hidden.

### 2026-12-10, BUILT: rain (fourth piece of the "Build" order, part one of three)

Tom: "the host should be in full control of the weather, including the rain" (2026-12-09); "the rain should make sleeping, if you're in the rain, 0 points"; rain "knocks [the fire] down, so it can't get to full power"; "I think steady sounds right"; "It's not too punishing, but it's flavor" (2026-12-10).

- **The host turns it on and off.** Events has a Weather heading with one button, Rain: off / Rain: on. Nothing falls by itself. A new season starts dry.
- **In rain a fire is no higher than steady** (level 2) (C; `TUNE.rain.fire`, on the host's dials). It pays 2 an hour, not 3, and cooks at the steady speed. Wood burns as usual. LOOK says "The rain holds it down." When the rain stops it can roar again.
- **In rain a sleeper on a mat earns 0.** Only the dry hours of night are paid. No roof exists yet, so every mat is in the rain.
- **The chair pays as before.** Tom, 3 December: a chair equals a bare mat "rain or shine", "even sitting in a chair at a camp ... in the rain is still a little relaxing". The 10 December words stop "rest on the ground and on the platform" and do not name the chair. Claude kept the older rule and flags it: if Tom wants chairs to stop in rain too, it is one line.
- **How it is kept:** the crew carries when it rained (`crew.weather.rain`, a list of from and to). Fire and sleep scores are counted back over time, so they ask which hours were wet (`catalog.js`, `rain`). A host page opened later still pays the right hours.
- **The picture** is a plain stand-in: the world a shade greyer, light streaks falling. Art later.
- **The simulator first** (`tools/survivor_sim.js`, the weather trial; C): the perfect tribe of six, no roof, five seasons at each amount of rain. Points a player at the end: no rain 1,631; a tenth of the hours wet 1,614; a quarter 1,592; half 1,559. So a season that rains half the time costs about 4 in 100. Felt, not punishing, as Tom asked. Meals are unchanged (5.9 a day).
- Not in this piece: the two-tier shelter and the sleep ladder (next), the storm with heaps and repairs (after), rain wearing the roof, the tarp. The computer players do not yet change what they do when it rains.

### 2026-12-10, BUILT: the shelter in two tiers, and the sleep ladder (fourth piece, part two of three)

Tom: "let's start with the two-tier system"; the platform "made of bamboo and fronds ... like a palm bed"; "a platform that only fits what it shows"; "Yes, first come, first serve"; "I want one consistent rule" (a thing being upgraded keeps working); the ladder "sounds correct".

- **SHELTER PLATFORM** on the BUILD list: 20 bamboo, 30 fronds, no twine (C). Three tiles in a row. 2 points (C).
- **A mat goes on each tile.** Lay it from the backpack, facing the tile. One mat a tile: "A mat is there already." You step onto the platform to lie down.
- **SHELTER ROOF** on the BUILD list: 20 bamboo, 60 fronds, 30 twine (C). Its marker is green only on a platform. While it goes up the platform is still a platform, mats and all; the last piece in makes it the roofed shelter. 3 points (C), in place of the platform's 2.
- **The sleep ladder** (points an hour of night; C; dials): mat on the ground 0.25, on the platform 0.35, under the roof 0.5.
- **In rain** only a mat under the roof keeps earning.
- **The simulator first, and what it changed** (the shelter trial; C). The first prices (roof 12 bamboo, 24 fronds, 6 twine) put platform and roof both up on day 1. Twine is what holds a roof back: a camp starts with 24 strips. At the old pace of the vine (back in 4 and 2 days) no tribe of 8 or 12 ever made a net, with or without a roof. So two numbers moved together:
  - the roof takes 30 twine, the same as the net;
  - **the beach hibiscus grows back twice as fast** (2 days and 1, it was 4 and 2). This is a change to a number already in the game.
  - With both: platform day 1, roof day 5, net day 11 to 15 by tribe size (aims: day 1 to 2, day 6 to 8, day 10 to 12). The roof is a day early and the net a little late for big tribes. Near enough to start; to be tuned.
- **Not built, and said so:** the inside view with room for 14 (so for now the roof covers only its three tiles: three sleepers); the roof wearing in rain and mended with fronds; the tarp; the storm. The computer players do not build or use the shelter yet. Pictures are plain stand-ins.

### 2026-12-10 05:47, by voice: a chair in the rain stops paying. A DECISION, BUILT

- Asked which stands, "rain or shine" (3 December) or rain stopping rest (10 December), Tom: "Yes, a chair in the rain should stop paying. It's the cleaner option."
- **So rain stops all rest that has no roof over it:** a mat on the ground, a mat on the platform, a chair, a bench (the pair's extra too). Only the dry hours count. **This replaces "a chair equals a bare mat, rain or shine" of 3 December.**
- Built in `crew_score.js` (sleepTick); `tests/rain_test.py` checks it.

### 2026-12-10 05:51, by voice: twine stays plentiful; tunings can meet in the middle. A DECISION (the principle); the numbers not changed yet

- Asked whether to keep the faster vine or go back, Tom: "I think it's probably good to keep the twine more plentiful and ... it doesn't have to be one or the other, right? ... We can make the cost a little less and make the twine a little more. Like you can kind of meet in the middle on these tunings."
- **The principle, for all tuning:** not one dial pushed all the way. A bit of each: supply a little up, prices a little down, until the days land.
- **Tried in the simulator at once (C)**, the perfect tribe at 6, 8 and 12 players:
  - today (vine back in 2 days and 1; roof 30 twine, net 30): roof day 5; net day 11, 13, 15.
  - a middle vine (2.5 days and 1.25), roof 30, net 30: roof day 6, 6, 8, on the aim; net day 16, 18, 23, late.
  - a middle vine, roof 28, net 28: roof day 3, 6, 6; net day 13, 16, 18.
  - a net under 30 with any vine: bought with the twine a camp starts with, in the first days. Too early.
- **Claude's reading:** the roof's day and the net's day pull against each other through the one vine. The fish trap will want twine too. So the numbers stay as built until the trap is in, then roof, net and trap are tuned together, meeting in the middle as Tom says.

### 2026-12-10 05:52, by voice: the target days are not final. A NOTE

- Tom: "these target days, by the way, are still subject to change. So the fact that you're able to kind of find these tunings to understand where things land where, I think is good just to keep track of because I need to discuss with the host what his ideal pacing is for the game because I'm going off right now my best information."
- **So:** the aims (platform day 1 to 2, roof day 6 to 8, net day 10 to 12, and the rest) are Tom's best guess, to be settled with the host. Claude keeps a record of which numbers land which days (the simulator's trials, on its view page and in this log), so that when the pacing is set the numbers can be picked from it. No number is tuned hard to a target until then.

### 2026-12-10 05:54, by voice: what the economy work is for. A DIRECTION, NOT BUILT

- Tom: "you're coming up with our data sheet ... the blends and the recipes for how this system kind of works because that's what it is. It's an economy, it's a system, and it requires adjustment to the number of players, sort of what day you want things to happen on. ... we're building almost like a robust economy setting system so that we could even have a situation where we could have a 15 day blitz round and ... run that 15 day blitz round in a weekend."
- **In the trade's words (Claude's, at Tom's asking):** a data-driven, tunable economy. The numbers live in one balance sheet (`catalog.js`); the simulator is the balancing tool; a set of numbers that goes together is a **preset** (a "recipe"): a season format. Its inputs are the season's length in game days, how long a game day lasts in real time, the tribe sizes, and the pacing curve (the day each milestone should land: platform, roof, net, big fire, trap, raft). The simulator's job is to find the numbers that hit a given curve, so a format is picked, not rebuilt.
- **Example Tom gave:** a 15-day blitz season played over a weekend.
- What exists toward it: every number in one file and on the host's dials; a game-day length the season already scales by; the simulator's trials (sizes, rain, shelter, storms). What does not: named presets, a pacing curve as an input, the simulator searching for numbers by itself.

### 2026-12-10, BUILT: the storm, heaps and repairs (fourth piece, part three of three)

Tom: "the storm takes the roof and leaves the platform"; "start with half price and then tune it from there"; chairs and benches too, "yes, for the breaking and the repairing"; each thing says in the catalogue whether a storm breaks it; a stone fire pit does not, "though its fire goes out"; "Two heap pictures to start, a small and a large".

- **The host fires it:** Events, Weather, Storm; a second tap on OK? within four seconds. It hits every camp at once, in a moment. Players see A STORM HIT THE CAMP.
- **What breaks** carries `storm: true` beside its price in `catalog.js`: the chair, the bench, the shelter's roof. Nothing else.
- **A broken chair or bench is a heap where it stood.** It asks half its price, rounded up (one dial, `TUNE.storm.repair`, 0.5): a chair 4 bamboo, a bench 9 bamboo and 2 twine. Anyone walks up and puts it in, as with anything being built. It pays no points while broken, and cannot be carried or taken down.
- **The roof comes off; the platform stays,** mats and all. The roof goes back for half: 10 bamboo, 30 fronds, 15 twine.
- **Fires go out** (the pit stands; any pot waits). **Lit trail torches go out.**
- **The simulator first** (the storm trial; C): the perfect tribe of six, points a player at the end. No storm 1,660. One on day 8: 1,640. One on day 16: 1,609. Days 8 and 20: 1,606. Three (6, 13, 20): 1,598. So a storm costs 1 to 3 in 100; a late one costs more, because twine for the roof is short by then.
- **How it is built:** a heap is the same building site every build uses, marked as a heap, so the bars, the giving and the finishing are one system. The roof's repair is the same "going up on the platform" the first roof uses.
- **Not built:** a storm that lasts (the old rule "no fires lit and no mending during a storm"), the tarp (blows away, findable), the storm's own pictures (angled rain, a wiggle then a collapse). The two heap pictures are stand-ins, and the bars for what a heap needs sit over them. The computer players mend a heap only where they already build that thing (the chair).

### 2026-12-10, about 06:00, by voice: the roof on day 5 is fine for now. A NOTE

- Tom, told the roof lands on day 5 for the perfect tribe against an aim of day 6 to 8: "this is for perfect play and ... a real tribe would actually go slower, so it's probably fine to be on the lowest end of the target, is that correct?" Claude: yes. Perfect play is the earliest it can happen, a floor.
- **So the roof's numbers stand.** How much later a real tribe lands is not measured yet: that is what the three-level breakdown (perfect, core, casual) is for.

### 2026-12-10 06:43, by voice: the storm is a state, with a start and an end. A DECISION, NOT BUILT

- Asked whether the storm should last, Tom: "Yes, it needs to have a start and an end." (As built on 10 December it is one moment. This changes that.)
- **Its look:** "it would look like rain, but more intense ... the raindrops would come straight down. And then the storm drops would come at a 45 degree angle."
- **Plants:** "in the rain, none of the plants would do anything. But in a storm, the plants would have a bit of a swaying, blowing animation. Different from the punching or whatever, the kicking or the harvesting animations."
- **To fix when built:** the stand-in rain of 10 December falls on a slight slant. Rain is to fall straight down.
- **Claude's suggestions for the rules (C), not answered:**
  - The host turns the storm on and off, as he does rain. The damage lands when it starts.
  - While it is on, it counts as rain (no rest without a roof, and with the roof gone that is everyone), no fire can be lit, and nothing can be mended. This is the old rule "no fires lit and no mending during a storm", which needs a storm that lasts.
  - Tribal Council is untouched, as the old rule says.
- **Order (Tom's own rule, game before pictures):** the start and end and their rules first, with slanted streaks as a stand-in. The swaying plants are art and come with the art pass, unless Tom wants them sooner.

### 2026-12-10 06:46, by voice: the storm hits at the push of the button, then rains harder. A DECISION, NOT BUILT

- Claude had suggested a warning and the damage partway through (how many games do it). Tom pushed back: "I like it that the storm will just destroy everything with the push of a button. That's sort of the mechanic here. And then the rest of the storm is just sort of like added rain on top of that."
- **So:** the damage lands the moment the host starts the storm (as built). The storm then stays on, a state, until the host ends it. While it is on it does everything rain does, and more.
- **The fire penalty is greater in a storm:** "maybe we can make the fire penalty greater so that the fire only can be at level 1." Rain holds a fire to steady (2); a storm holds it to low (1). (C: a dial beside the rain's.)
- **The warning is the host's to give, if he wants:** "if the host wants, they can start the rain cycle and that could be warning enough. Players might realize, oh, a storm could come." No warning is built in.
- **A conflict to settle (Claude's catch):** the old rule says "no fires lit ... during a storm". A fire held to low only matters if one can burn. Either fires can be relit in a storm and burn no higher than low, or they cannot be lit at all and the low cap does nothing. Asked of Tom.
- The old rule's "no mending during a storm" is not touched by this; it stands unless Tom says.

### 2026-12-10 06:49, by voice: the weather ladder; Break as its own button. A DECISION AND A SPITBALL, NOT BUILT

- **The fire in a storm: relit, held to low. DECIDED.** Claude laid out no fire at all against a fire relit at level 1 (a total ban takes the players' choices away and could starve a tribe in a long storm; survival games mostly let you light one in bad weather). Tom: "Okay, let's do that. Let's do a clear clear ladder." **This replaces "no fires lit during a storm"** in the old rule.
- **The ladder:** clear, a fire can roar (3); rain, held to steady (2); storm, held to low (1). The storm still puts every fire out when it breaks things, so the tribe relights it in the storm.
- **A SPITBALL (Tom: "I'm just spitballing here"), with Claude asked to weigh it:** "What if destroy the stuff was its own button? That way the host could run rain, then he could run a storm, and then for flavor at any point he could either break everything or he could even fake everyone out and not break everything. That could be even funnier."
- **Sleep in a storm, a spitball:** "we could add some points back to sleeping ... in the light rain as long as you have a shelter but maybe the shelter doesn't work in a storm i don't know".
- **Claude's recommendation (C), asked of Tom:**
  - Break as its own button: yes. Three host controls, Rain, Storm, Break. Each one thing. The fake-out comes free.
  - Sleep: keep one rule for rain and storm. A roof keeps you earning in both. In a fake-out storm the tribe that built its roof is rewarded for it; when the host presses Break, the roof is gone anyway and everyone is on 0. The storm's own sting is the fire, and the Break.
  - Light rain already pays under a roof (built today); nothing to add back.

### 2026-12-10 06:49, by voice: a storm wears the roof faster than rain. AN IDEA, NOT BUILT

- Tom: "we could have the storm break the roof faster than the rain and then that means that players would have to maybe go out and repair the roof that could be another tuning".
- **Fits what is decided (checked):** 9 December, "it should just be the rain that wears it down", mended with fronds. Roof wear is not built yet. This adds a second, faster rate for a storm.
- **Claude's reading (C):** one wear rate a weather, as dials: rain wears the roof, a storm wears it faster (to start, twice as fast). A worn roof pays less until mended with fronds. Break still takes the roof off whole. So a fake-out storm still costs a tribe fronds, and a long one costs more. To be built with roof wear, after the fish trap and the drying rack.

### 2026-12-10 06:50 to 06:53, by voice: three weather buttons; wear never breaks a roof. DECISIONS, NOT BUILT

- **Three host buttons: Rain, Storm, Break. DECIDED.** Tom: "the break button breaks everything. That's just a trigger that breaks everything, roof included, at the host whim." **This replaces 06:46** ("the storm will just destroy everything with the push of a button"): the storm now breaks nothing by itself. Break can be pressed in a storm, in rain or on a clear day, or never (the fake-out). Today's Storm button (built 10 December, which breaks at once) becomes Break; a Storm that lasts is added beside Rain.
- **A standing roof pays in a storm. DECIDED.** Tom: "Yes, a standing roof would still pay in a storm as long as you kept your fronds healthy."
- **Wear never breaks a roof. CORRECTED at 06:54, see below.** Tom: "your roof couldn't break by itself just from taking rain damage, or storm damage twice as fast." Wear lowers what the roof pays; only Break turns it into a heap.
- **The tarp stops all wear, rain and storm** (Claude's pick from how games do it: the better cover ignores slow wear and only the big event hurts it; Tom put it back in his own words, "the tarp would protect the shelter in rain or storm, but if they didn't have the tarp, then the frond roof would take damage faster and need to be repaired"). Break still takes the roof off and the tarp blows away, findable.
- **Open, asked of Tom (C):** what a fully worn roof pays. Claude's pick: it falls to the platform's rate (0.35 dry, nothing in rain) and stands there until mended with fronds.

### 2026-12-10 06:54, by voice: a roof worn to zero falls, and costs half its price. A DECISION, NOT BUILT. CORRECTS 06:53

- Claude had logged "wear never breaks a roof" from Tom's words at 06:53. Tom: "No, I was saying that the roof could fully go to zero, right? If you never repaired it while the storm or the rain brought it down." Asked whether at zero it still stands (a few fronds fix it) or falls into a heap: "Right. It would need half its price. That's what I'm thinking."
- **So:** rain wears a frond roof; a storm wears it twice as fast (C); a tarp stops both. Mended with fronds before it runs out, it is cheap to keep. **Left to run out, it falls into a heap like Break's**, and goes back for half its price (today 10 bamboo, 30 fronds, 15 twine), the same as after Break.
- So a tribe has two ways to lose a roof: the host's Break, and its own neglect. The cheap fix is to mend it in time.
- Claude's pick at 06:53 (a worn-out roof stands at the platform's rate) is set aside.

### 2026-12-10 06:57, by voice: the roof shows its wear in three looks, then a heap. A DECISION (the look), NOT BUILT

- Claude had said the roof's wear must be visible, "so a tribe can see it slipping before it falls". Tom: "We could have like a three-tiered visual. Like full of fronds, a little bit sparse, and then totally sparse. And then completely gone and in a heap. And that would be what when you have to pay half price."
- **So the roof has four states a player can see:**
  1. full of fronds;
  2. a little sparse;
  3. totally sparse;
  4. gone, a heap: half its price to put back (as after Break).
- (C, to start) The wear is a number from full to nothing, cut in thirds for the three looks; what the roof pays slides down with it; a few fronds put it back up while it stands. At nothing, it falls. Stand-in pictures first (game before pictures).
- Also on this call, checked with Tom: the roof differs from the fishing gear (gear works until worn out; the roof pays less as it wears), and that is fine because they do different jobs. What players learn is the same everywhere: worn out costs half to put right.

### 2026-12-10 06:58 to 07:03, by voice: what the roof costs to keep and pays as it wears. DECISIONS, NOT BUILT

- **Keeping it up costs fronds only; letting it fall costs half price.** Tom floated a fallen roof needing only fronds back ("Maybe the twine isn't something that you need to re-add"), then settled it himself: "if you stay on top of your roof, then all you need to do is just nurse it with new fronds now and then. But if you let it break totally, then you have to also reinvest a bit of twine for half price." Asked if the fronds-only rebuild drops out: "Yeah, that's right." **So the heap from neglect is half price, twine included, the same as after Break.**
- **The roof's pay, an hour of night, by its look** (Tom, 07:03: "Yes, those are good starting"; dials):
  - full of fronds: 0.5
  - a little sparse: 0.45 (C)
  - totally sparse: 0.4 (C)
  - gone, a heap: the roof pays nothing; sleepers are on the bare platform, 0.35 dry, 0 in rain or a storm.
- A standing roof pays its rate in rain and in a storm alike. A tarp holds it at the full 0.5 and stops it wearing.
- For comparison: a mat on the ground 0.25, nothing in rain.
- Tom may have more questions on this; he asked for time to think.

### 2026-12-10 07:05, by voice: mending the roof costs 10 fronds a step. A DECISION, NOT BUILT

- Claude's pick, Tom: "Yes." **10 fronds tops the roof up one look** (a dial): a little sparse back to full, 10; totally sparse back to full, 20. Nothing else.
- Against that, a roof let fall costs half its price to put back: 10 bamboo, 30 fronds, 15 twine. The gap is what makes keeping up with it worth doing.

### 2026-12-10 07:05 to 07:09, by voice: how fast the roof wears, and its mending price. DECISIONS, NOT BUILT. REPLACES 10 FRONDS A STEP (07:05)

- Tom on the first pace Claude offered (a step every 12 hours of rain, 6 of storm): "a little slow ... the storm may only be like a one day event. So you may want people to kind of have to check in and coordinate a little bit better." Then, on fronds running out: "you could still lower the number of fronds. You can make it like six instead of ten." Tunings meet in the middle again: a cheaper step, faster wear.
- **Mending: 6 fronds a step** (a dial). Totally sparse back to full: 12. **Replaces 10 a step, logged at 07:05.**
- **Wear (dials, game hours):** rain, one step every 6 hours; a storm, twice as fast, one every 3. Left alone, a full roof falls after 18 hours of rain, or 9 of storm.
- So a day of storm wants three or four mends (about 48 fronds); a day of rain about 24. A fallen roof costs half price: 10 bamboo, 30 fronds, 15 twine.
- **Claude's caution, answered:** rain had been "flavor, not punishing" (said of the fire, 01:25). At this pace a roof left alone in plain rain falls in 18 hours. Tom: "Let's start with a little punishing." (The same as "start strict, then ease up".)
- To check in the simulator when it is built: whether a tribe that keeps its roof up still has fronds for the rest (mats are leaves; fronds go to the platform, the roof, trail torches and mending). If not, fronds grow back faster or the wear slows.

### 2026-12-10 07:11, by voice: computer players use the shelter. A DECISION, NOT BUILT

- Claude's pick: computer players take a free mat tile on the platform at night (first come, first served, like anyone), and the ones with a Build dial top the roof up when it reaches a little sparse. Tom: "Yes, having the computer players the access to do everything that a real player would do is good, in my opinion."
- This is the rule of 7 December again ("simulate every mechanic that is available for real players"): without it the slow test seasons have nobody on the platform and nobody mending, and their numbers come out wrong.
- Still owed under the same rule: computer players building the platform and the roof, repairing heaps after Break, mending benches, building the bench, using the fish trap once it is in.

### 2026-12-10, BUILT: Rain, Storm and Break; the roof wears and is mended; computer players use the shelter

Built on Tom's "Build now" (07:12), from the decisions of 06:43 to 07:11.

- **Three host buttons** under Events, Weather: Rain (on and off), Storm (on and off), Break (a moment, asks OK?). Today's single storm button became Break; a storm now breaks nothing by itself.
- **The ladder:** clear 3, rain 2, storm 1. A fire can be lit in a storm and burns low.
- **A storm is rain and more:** no rest without a roof, no chair paying, the roof wearing twice as fast.
- **The roof wears** a step every 6 game hours of rain, every 3 of storm, through three looks (full, a little sparse, totally sparse: 0.5, 0.45, 0.4 an hour of night, rain or storm alike). A at the roof with 6 fronds mends a step. Worn right through, it falls: the platform again, the roof to put back for half its price (10 bamboo, 30 fronds, 15 twine). The host's page makes it fall.
- **Computer players** lay their mat on a free tile of their tribe's platform or roof at night (a roofed one first), and builders mend the roof once it shows wear (machete fetched, 6 fronds cut by their palm rule, machete back).
- **Pictures (stand-ins):** rain straight down; a storm darker, its drops at 45 degrees; the roof's two worn looks show the bamboo frame through gaps.
- **Two old rules replaced, and said so:** "no fires lit ... during a storm" (Tom chose the fire held low, 06:49), and "no mending during a storm" (Claude's reading: the roof wears fastest in a storm and Tom wants tribes to "check in and coordinate" to mend it, 07:05; so mending must go on in one). Flagged to Tom.
- **The simulator first** (C), the perfect tribe of six. Rain trial: with the roof wearing, a quarter of the hours wet costs about 134 fronds a season in mending, half wet about 266; no roof fell and no mend was missed for want of fronds. Storm trial (a storm lasts the day): no storm 1,660 points each; a storm on day 8 and no Break 1,652; with Break 1,632; one on day 16 with Break 1,600; two 1,589; three 1,570.
- **Not built:** the tarp; plants swaying in a storm (art pass); the inside view. Computer players do not yet build the platform or roof, repair heaps, or build and mend the bench.

### 2026-12-10 08:09 to 08:15, typed with two sketches: each kind of point should step down evenly with effort. A DIRECTION, NOT BUILT

- Tom: "food accounts for a lot of points with perfect play." Then, with hand-drawn bar charts (hardcore, core, casual, each bar a step shorter than the one above, an even slope): "see how there's a pretty clear and incremental step up for the different levels of effort versus what it looks like the food graph is, which perfect tribes absolutely dominate and it's not even close, and then the other graphs like fire, water ... there's like no difference between a perfect tribe and a computer player, same with camp ... sleep and sitting is another absolute blowout with the perfect tribe totally lopsided. Maybe these graphs are something we can start thinking about how to tune as well."
- **The aim, in Tom's sketch:** every kind of point (food, water, fire, sleep and sitting, camp) shows the same even staircase from hardcore to core to casual. None a blowout, none flat. (It agrees with the season aim of about 100, 85 and 60 logged earlier.)
- **What the simulator shows today (C),** the perfect tribe of six against the computer players' way, points a tribe over the season: food 6,405 against 1,902 (64% of the perfect tribe's points); fire 1,664 against 1,251; water 936 and 936; sleep and sitting 941 against 0; camp 12 and 10.
- **Claude's reading of why (C):** food pays by how full the belly is and the perfect tribe keeps it high, so effort multiplies it; water is one drink that fills you, so nothing more is gained by trying harder; sleep is all or nothing in the comparison (the slow season's computer players never logged off); camp points are flat and few.
- **What has to come first:** the comparison is perfect against computer players, not the three levels Tom drew. The core and casual levels in the simulator (planned) make the real staircase; then each kind of point is tuned toward the even step.

### 2026-12-10 08:36, by voice: "Yes, do that." BUILT: hardcore, core and casual in the simulator

- **The three levels** (`tools/survivor_sim.js`, PLAYS; C): all play as well as the perfect tribe (the min-maxer, "hardcore"); core is on two hours in three of light, casual one in three, staggered so someone in the tribe is usually about. Off by day they sit in a chair if the camp has one and it is dry; every night they sleep on their mat. These are assumptions about people, to be checked against real play.
- **What it shows, points a player at the end of the season, as a share of hardcore** (aim about 100, 85, 60):
  - all: 1,660 / 1,554 / 1,488, so 100 / 94 / 90. **Far too flat.**
  - food: 100 / 92 / 87. Drops, but little: a belly takes 12 hours to empty, so a player on a third of the time still eats most meals.
  - water: 100 / 82 / 76. The closest to the aim.
  - fire: 100 / 100 / 100. Flat: one fire for the tribe, and somebody is always about to feed it.
  - sleep and sitting: 100 / 104 / 107. **Upside down:** the less you play, the longer you sit in a chair off-line, and a chair pays.
  - camp: equal, and too small to matter.
- Tom's earlier sketch compared hardcore with the computer players and saw food as a blowout. Against core and casual the opposite shows: effort barely matters. Both are true; the first is skill (eating early, sharing), the second is time.
- Asked whether this is the setting to tune toward, and which levers; nothing tuned yet.

### 2026-12-10 08:38, typed: "Yes, try them." The chair cap and a faster belly, tried in the simulator. FINDINGS, NOTHING CHANGED IN THE GAME

- **Tried** (C): a cap on the hours a chair pays a player a day (none, 3, 2, 1) against the belly's hours from full to empty (12 today, 10, 8, 6). Then, beyond what was asked, two more: everyone in a core or casual tribe on at the same hours, and scarcer fish (shoals of 2 or 3, the pole's wait doubled or tripled).
- **What they do to the staircase** (share of hardcore, hardcore / core / casual; aim 100 / 85 / 60):
  - today: 100 / 94 / 90.
  - belly 8 hours: 100 / 91 / 86. Belly 6: 100 / 88 / 83, but every level goes hungry about once a day.
  - the chair cap barely moves it (a point at most), and it does not turn sleep the right way up: a player on all day never sits (a chair pays only off-line), so sitting is pay for being away by its nature.
  - scarcer fish makes it flatter, not steeper (100 / 96 / 92): hardcore is held back by the fish, not by hands.
  - a core or casual tribe on at the same hours: flatter still (100 / 99 / 95 today).
- **Claude's reading (C):** the staircase is flat because nearly every point is shared or passive. Sleep at night is the same for everyone; the fire is the tribe's; food is caught for the tribe and a belly empties slowly; and the work is light (hardcore spends about 83 minutes a day), so two people on at a time can feed six. Effort is rewarded only through what a player eats while on.
- **Three ways forward, asked of Tom:** (1) a faster belly, 8 hours (cheap, a dial, gets to about 91 / 86); (2) some points that only the doer earns (a point a fish caught, a stick carried: a design change, the one that would make a real staircase); (3) accept a gentler staircase on purpose, so casual players are not shut out (Tom, earlier: not to "make the game lame and boring for the early players").

### 2026-12-10 08:41, by voice: look for the step player by player, not tribe by tribe. A DIRECTION; TRIED IN THE SIMULATOR

- Tom: "Maybe you need to start taking into account the individual players and not just look at the tribe totals ... break it down and try to find that gradient or find that step within the players themselves."
- **Built** (`tools/survivor_sim.js`, the mixed tribe; C): one tribe of two hardcore, two core and two casual. Food, water and sleep are each player's own; the fire and the camp are the tribe's, the same for all six (about 279 points each, near a fifth of what a player earns). Shelter beds go round fairly; a player on all day never sits (a chair pays only off-line).
- **The step is clearer this way** (share of the hardcore pair, hardcore / core / casual; aim 100 / 85 / 60):
  - today (belly 12, no chair cap): 100 / 94 / 89. Food 100 / 93 / 83; water 100 / 80 / 67; sleep and sitting 100 / 118 / 145 (upside down).
  - belly 8, chair capped at 2 hours a day: 100 / 89 / 80. Food 100 / 85 / 74; sleep and sitting 100 / 102 / 104.
  - belly 8, no chair pay at all: 100 / 88 / 79.
- **Claude's reading (C):** inside one tribe the chair cap does what it could not do between tribes: it stops the casual player out-earning the hardcore one on sitting. What still flattens the step is what everyone gets alike: the shared fire and a night's sleep. To reach about 60 for casual, some points would have to go to the doer.

### 2026-12-10 08:44, by voice: "yes". BUILT: the belly empties in 8 hours; sitting pays at most 2 hours a day

- Tom had been asked whether to set the belly to 8 hours and cap the chair at 2 hours a day, after the player-by-player trial. His reasoning on the call, before saying yes: the belly's gradient was meant to make the step, "the hardcore player min maxing filling the belly to keep it in the top but the less casual player keeps it in the lower end". Claude: it does, but at 12 hours to empty it is forgiving; a faster drain sharpens it.
- **The belly:** a full belly empties in 8 game hours (`TUNE.belly.hours`, was 12). **A number already in the game changed.**
- **Sitting:** a chair or a bench pays a player at most 2 game hours a day (`TUNE.sleep.chairHours`). The bench's pair rate (2 hours a day) now counts inside those same 2 hours, so sitting with a friend still pays more, but no longer for longer.
- **What the simulator says now** (C): one mixed tribe, player by player, hardcore / core / casual: 100 / 89 / 80 (was 100 / 94 / 89). Food 100 / 85 / 74; sleep and sitting 100 / 102 / 104 (was 100 / 118 / 145). The perfect tribe of six eats about 7.8 meals a day a player (6 before), points each 1,497 (1,660).
- **To watch (Claude's catch):** bigger tribes go hungrier at 8 hours. Empty bellies a player a day in the perfect tribe: 0.6 at six, 1.4 at eight, 4.4 at twelve (it was 2.9 at twelve). The merged tribe will feel it most. The land's food is per head, so this is the meals' pace, not their count. To look at with the merge.
- Still to try: a small share of points that only the doer earns, to bring casual toward 60.

### 2026-12-10 08:45 to 08:47, by voice: points for the doer. A DECISION, NOT BUILT

- Tom had meant something else by "per player" (that the simulator should track each player, which it now does). Told what Claude meant by doer points (a small extra to whoever did a job, on top of what the tribe shares: the fish still feeds whoever eats it, but its catcher ends the day a little ahead), Tom: "this is actually maybe what I truly needed to be picturing ... if they catch the fish and they build something or whatever, they did the work, but the tribe gets the points. So actually, a doer bonus may be the way to do that because also that will help when it comes to the merge ... we'll have a system already in place for these little tasks to give you small amounts of points." "And it's still grindy."
- **Doer points:** a small number of points to the player who does a job: catching a fish, carrying wood to the fire, putting a piece into something being built. Most points stay shared.
- **Low to start** (Tom: "you're gonna make them low ... to start with?"; Claude: yes, about half a point a fish caught and small amounts for other jobs; "It's easier to add a bit than to take points away from players").
- Why it matters for the merge (Tom): the individual game needs a way to reward individual work, and this is it, ready.

### 2026-12-10, BUILT: doer points

- **The numbers** (low to start, C, `TUNE.doer`): a fish caught 0.5; a stick put on the fire 0.05; a piece put into a build (or a roof mend) 0.05. A net's catch pays the caster.
- **In the game:** each player's game counts their jobs and sends them; the host's page pays them, a computer player's too. The tribe's score has a sixth row, Doer.
- **The simulator first** (C), the mixed tribe, player by player (hardcore / core / casual): none 100 / 89 / 80; today's 100 / 88 / 77; twice 100 / 87 / 75; four times 100 / 86 / 70. At today's strength doer points are about 6% of a hardcore player's season (about 95 points of 1,591). The simulator shares an hour's jobs evenly among those on that hour; in play the grinder who does more of them gets more, so the real step should be a little steeper.
- **Claude's reading:** low doer points nudge it; to reach about 60 for casual they would need four times today's or more. Left low as Tom said, to raise once played.

### 2026-12-10, BUILT: the fish trap (fifth piece of the "Build" order)

Built to the decisions of 01:25 to 01:37 (holds two; the reversed curve; fast on a shoal from its six; wears out fast, mended at half; on the list from the start, held back by its price; cap left at none). Tom, 10:20, by voice: "Yes, it should be built."

- **On the BUILD list:** FISH TRAP, 4 bamboo and 8 twine (C), 1 camp point (C). Set on sand with water within two tiles (the sand at the water's very edge is a shoreline tile where nothing can stand; Claude's call). The marker is red anywhere else.
- **It fills by itself:** the first fish a third of a game day after it was emptied, the second two thirds of a day after that (`TUNE.trap.gaps`, C); 2 at most. With a shoal beside it both waits shrink as a shoal shrinks any wait, and the fish come out of the shoal's six.
- **Emptying:** A takes what is in it into the backpack; those fish pay the one who empties them as doer points (Claude's call: the catcher of a fish is whoever brings it in). A fish that does not fit stays in the trap.
- **Wear:** after 8 fish (C) it is a heap, put right for half its price (2 bamboo, 4 twine): the one rule for anything worn out or broken.
- **Pictures:** a stand-in basket, empty, with one fish, with two.
- **Computer players** who care for food empty it. They do not build one yet (they gather only bamboo for builds).
- **The simulator first** (C; the perfect tribe; traps come after the pole and the net): with 8 twine a trap first comes on day 19 at six players, day 25 at eight, never at twelve, and it brings 15 to 22 fish a season at six. Allowing more traps changes nothing: twine runs out first (roof, net, poles, mends). At 4 twine six traps would bring 54 fish at six players; at 2 twine 75. **So the farming worry does not arise at today's price;** if anything the trap comes too late to matter. Left strict, as Tom said ("start strict, then ease up"); the twine pass after this (roof, net, trap together) is where to move it.
- Not built: a storm or Break doing anything to traps (not decided); the drying rack (next).

### 2026-12-10, about 10:21, by voice: the merge's hunger stays as it is for now. A DECISION

- The issue (Claude): with the 8-hour belly a perfect tribe of twelve has about 4.4 empty bellies a day (2.9 before), because the shoals do not grow with the tribe (decided so on purpose). Claude's pick was to trim it back to about 3 with a little more food at the merged camp.
- Tom: "Let's leave the hunger and the food as it is for the merge. And let's just see how the squeeze ends up being once we have it programmed and we can actually do tests."
- **So nothing changes now.** The merge's food is tuned when the merge is built and can be tested. The fish trap (built today) is not yet in that 4.4; it may bring it down by itself.

### 2026-12-10, about 10:23 to 10:35, by voice: torches. A DECISION (Tom: "Let's log that as what we decide"); TO BUILD WHEN NIGHT MATTERS

- **How many:** no cap, no count per player. Tom: "Why not soft gate it with resources?" (his rule: gated by price, not by a count). Anyone can make as many as they can pay for and plant them anywhere.
- **One in the hand at a time** (Tom: "I was thinking they could only carry one in their hand").
- **Made of bamboo, one piece a torch.** Tom on wood: "I feel like wood is the wrong material to pay for a torch." Claude agreed: wood is the fire's, so torches in wood would fight the fire's points; bamboo makes a torch something you make. Tom: "we have an economy of bamboo under tighter control than wood."
- **It burns out each night and is relit by carrying flame from another torch or the fire** (Tom: "What if they just burn out? and you have to relight them with another torch?").
- **Fed a coconut husk each night** (Tom asked for an island material instead of fronds; Claude: the husk, the dry fibre left when a coconut is eaten, the islands' old torch fuel). A by-product of eating, not a new thing to farm, so a hungry tribe ends up with a dark camp. Replaces Claude's earlier ideas of five burns' wear, or a frond a night.
- **Claude's read on scores and data (C):** almost nothing to the score until night does something (a torch earns nothing by itself); a small bamboo drain (a trail of six is 6 bamboo against 20 for a platform); twine untouched; one new item to track (the husk). **To be built together with whatever makes night matter**; built before, it is cost with no payoff.
- **Conflicts with what is built (Claude's catch):** today's trail torch costs 1 bamboo and 1 frond (`BUILDS.ttorch`), never burns out, and computer players make 2 or 3 each by their Build dial. All three change when this is built.

### 2026-12-10 11:10, by voice: food at the very end of the season tightens with the head count. A LEANING ("for now"), NOT BUILT; A CONFLICT TO SETTLE

- Claude: by the final days only a handful are left, so the camp's food is suddenly plentiful and hunger stops mattering just when it should be hardest; pick: the land's food follows the head count, so a final four eats like four. Tom: "It's possible that that should be the case. We can do it for now."
- **Conflict (Claude's catch):** on 9 December the land's food per player was "sized at Begin from the tribe's size ... not shrunk when someone leaves". This leaning undoes that for the end of the season. Asked of Tom: shrink with every boot, only after the merge, or only for the last days.
- Not built; the merge and the end of the season are built later.
- Tom, 11:10: "But it's all tunable." So when it is built, when the food shrinks is a dial (with every boot, after the merge, the last days), not a rule; Claude's pick to start: after the merge.
- Tom, 11:11: "There's still no merge added." True: the merge is not built, so the merge's hunger and the end-of-season shrink both wait on it. Claude asked whether to move the merge up, to right after the drying rack (its pick).

### 2026-12-10 11:11, by voice: the fish trap goes in the water, with a bobber. A CORRECTION, NOT BUILT YET

- Tom: "The fish trap should be in the water. Close to shore. Not on the beach." "And there should be a bobber."
- **Replaces** Claude's call of earlier today (built in PR #488): the trap set on dry sand with water within two tiles. Now: set on a water tile next to the shore (shallow water), a bobber floating over it to show where it is.
- To build next, right after the drying rack. What it needs: a placed thing standing on a water tile (today everything placed stands on land); A at the water's edge facing the trap empties it before any fishing starts there; the marker is green only on water beside the shore.
- Tom, 11:14, on moving the merge up to right after the drying rack (and the trap's move into the water): "Yes, I like that." **The order now:** the drying rack and the trap in the water (under way), then the merge, then the twine pass, the raft, the big fire, the scoreboard.

### 2026-12-10, BUILT: the drying rack, and the fish trap moved into the water

- **The drying rack** (decided 01:56 and 01:58): DRYING RACK on the BUILD list, 6 bamboo and 2 twine (C), 1 point (C), holds 4. A hangs the raw fish you carry (up to the room left) and takes down what has dried; with both to do, it asks which. A fish dries in one game day (`TUNE.dry.days`). Dried fish: a new thing in the backpack, worth 1.5 (raw 1, cooked 2). Checked against today's numbers: no conflict (a cooked fish is still 2).
- **The simulator:** the perfect tribe cooks every fish, so a rack gives it nothing, and building one first only spends twine (it pushed the net from day 13 to 15 when tried). It is left out of the simulator's tribe. The rack is for the tribe with more fish than time; the core and casual levels share the cooking today, so they do not dry either. To look at when players' own habits are modelled.
- **The trap in the water** (Tom, 11:11): set on a shallows tile close to shore, a bobber over it; its marked-out site and its heap stand in the water too. The marker is red on the beach. A from the shore facing it empties it. The picture: the basket's rim under the water, a line up to a red and white bobber, a ring round the bobber for each fish in it.
- Not done: computer players using the rack, or building the trap.

### 2026-12-10, about 11:15 to 11:19, by voice: the flint rock and Clear board, and where it hides. A FIX (BUILT) AND A DIRECTION (NOT BUILT)
- Tom: "the flint rock should clear when the board clears. And it should be hidden in a new random spot at the beginning of the season." And: "It doesn't clear when the board clears ... when you press clear it just resets to the same spot every time."
- **FIXED: Clear board removes the flint rocks and lays none.** Begin hides one in each camp at a new random spot. (Before, Clear board laid a fresh rock straight away, so it looked like it never cleared.) Test: `tests/reset_test.py`.
- Tom on losing the flint: "that's the downside when a team doesn't have their flint ... hunt for your flint rock." He thought about making the made ones more fragile, then: "Never mind then."
- **A DIRECTION, NOT BUILT: hide it far.** Tom: "I think the hiding spot should be far too ... all the way out to the outer boundaries of the map or of the camp within like five blocks of the outer boundary ... even on a big camp, it just means it's even more punishing, which is fine cause that's survivor. It's not always symmetrical."
  - **CONFLICT, ASKED:** 2026-12-07 kept it within reach, 50 to 60 from the beach ("60 is our max"), the same luck for every tribe. This would replace that.
  - Measured (tiles from the beach to camp-edge spots at least 50 out; nearest / middle / farthest): Tavua NE 50/97/196, Tavua SE 50/143/191, Tavua S 51/109/230, Monu SW 50/129/202, Monuriki 61/174/351.
  - Proposed (C): within 5 tiles of the camp's edge, at least 50 from the beach, as a dial. Waiting on "build".
- **2026-12-10 11:30, by voice: SETTLED, 90 to 110 from the beach. A DECISION, NOT BUILT (waits on "build").** Tom: "What if we increased it just to 100 from the beach?" Claude proposed a band so players can't walk a fixed circle. Tom: "Ninety to one hundred and ten is fine."
  - This replaces the camp-edge idea and keeps the 2026-12-07 rule of the same luck for every tribe; only the band moves (TUNE.reach.flint, [50, 60] to [90, 110]). Every camp has land that far out (the smallest reaches about 190).
  - To check when built: the computer players' flint hunt (bots.body.huntMins) may need longer for the farther walk.

### 2026-12-10 11:31, by voice: the host's map shows everything. A DECISION, NOT BUILT (waits on "build")
- Claude asked: the host sees the shoals as they move, every trap and how full it is, and the flint rock. Tom: "Yes, that suits me." And: "The host map basically just sees the entire map as it is, and the player map is the one that has the restricted view."
- The rule: the host's map is the whole truth; only the players' view is limited.
- Today: the flint rock shows (a small dark rock; a clearer icon waits for the art pass). The shoals and the traps do not show on the host's map yet. Plain markers (C) to start.

### 2026-12-10 11:32 to 11:34, by voice: the flint hunt's bite, and the trap a little earlier. DECISIONS, NOT BUILT
- Flint hunt: Tom: "A bigger flint hunt is good because with 3 people, it's actually probably pretty easy, especially if you have torches." This backs the 90 to 110 band above. (Torches only matter once night does; for now the hunt is the same day or night.)
- Fish trap timing: the simulator has a perfect tribe of six getting its first trap on day 19, twelve never. Claude proposed the twine pass bring it in around the merge, a little cheaper in twine. Tom: "It suits me for the trap to come in a little earlier. That's fine."
  - So the twine pass (roof, net, trap together) aims the trap at about the merge. Record which numbers land which days; no hard tuning (target days wait on the host).

### 2026-12-10 11:40 to 11:48, by voice: active and passive points; the fire trial. A DIRECTION TO TEST, NOT A DECISION
- Claude asked whether the fire stays shared or pays only who is there. Tom: "the only thing that you can get from being passive is rest points maybe, and then all other points come from being logged on." On the belly: "I don't know how that ... messes up the belly." Claude: a full belly pays while away, but you filled it by being on, so it is earned. Tom: "Yes, I want you to run it. I like that. I like the flavor of it too." And: "if you're logged on, then you're at camp and ... I consider that to be getting the points."
- The rule being tested: logged on means at camp and earning. Away, only the body's states pay (a full belly, water drunk, rest). The fire pays only the players logged on that hour.
- The simulator, one tribe of two hardcore, two core, two casual (share of hardcore):
  - Fire shared (today): 100 / 89-90 / 83-84.
  - Fire on only: 100 / 84-86 / 74-75. Hardcore lose about 95 points a season too, as nobody is on at night.
  - The aim was about 100 / 85 / 60, so this steps closer.
- Simulator fix (C): core and casual hours now shift by a day each day. Before, the same hours every day put one core player on at the good fishing times all season (96% of hardcore by luck).

### 2026-12-10 12:34, by voice: the fire pays only players who are logged on. A DECISION, NOT BUILT (waits on "build")
- Tom: "Fire should only pay players who are logged on." Before, at 11:48: "if you're logged on, then you're at camp and ... I consider that to be getting the points", "around the fire" as a figure of speech. And: the fire "still is a communal asset because anybody can feed the fire and keep it going. But in order to actually benefit from it, you have to be online."
- The rule: anyone can feed the tribe's fire; its points go to each player of the tribe for the time they are logged on, wherever they are on the map. Away, only the body's states pay (a full belly, water drunk, rest).
- This changes 2026-12-08 "one fire pays a tribe": still one fire a tribe pays, but now per logged-on player, not to the tribe as a whole.
- Simulator (share of hardcore): casual 83-84 to 74-75, core 89-90 to 84-86. Hardcore lose about 95 points a season (no one is on at night).
- Open for the build: what counts as logged on (the game page open, or also idle?), and whether the computer players count as logged on all the time.
- **12:36, by voice: away earns a lower share, not nothing. A PROPOSAL, ASKED.** Tom: "what if ... it was just a different, a lower payout, like the sleeping went by quarter points. So maybe it can still earn something, and then that would still incentivize keeping the fire lit." (Against Claude's worry that tribes would let the fire die overnight to save wood.)
  - Simulator (share of hardcore, hardcore / core / casual): shared 100 / 90 / 83; away nothing 100 / 86 / 74; away a quarter 100 / 87 / 76; away a half 100 / 88 / 78.
  - A quarter keeps nearly all the staircase and gives the overnight fire a reason. It still needs "logged on" defined.

### 2026-12-10 12:37 to 12:38, by voice: tune the doer points first; the fire stays shared for now. A DECISION, BUILT
- Tom asked whether tracking who is logged on adds complication, and whether tuning could do it instead. Claude: a little (idle players, dropped connections, how computer players count), and paying for being logged on rewards presence, not play; doer points reward doing. Tom: "Yeah, it suits me. Let's start by tuning doer points first."
- So the fire stays shared. The logged-on fire (with a quarter for players away) stays logged above as a flavor idea, to come back to if tuning falls short.
- Simulator, the mixed tribe (share of hardcore, hardcore / core / casual; doer points as a share of a hardcore season):
  - none 100 / 90 / 86; today x1 100 / 89 / 83 (6%); x2 100 / 89 / 81 (12%); **x3 100 / 88 / 79 (17%)**; x4 100 / 87 / 77 (21%); x6 100 / 86 / 73 (29%).
  - Correction: on the call Claude said two to three times would bring casual to about 76; the run shows 79 to 81. Four times gives 77.
- **Built (C): three times today's.** A fish 1.5, a stick 0.15, a piece into a build 0.15. Middle of the range, still under a fifth of a hardcore season.
- What the doer points cannot do: core barely moves (90 to 86 even at six times). Doer points split casual from the rest; the core step has to come from elsewhere (the belly, or what core players do with their hours).

### 2026-12-10 12:38, by voice: "Yes, those should be built." The flint rock 90 to 110 out: BUILT. The host's map: waits on the simulator-window question
- `TUNE.reach.flint` is [90, 110]. Every camp has land that far out.
- The computer players' hunt walks anywhere out to the far edge of the band (they do not know where it lies), and they count a rock as theirs to hunt up to twice the band out. Before, both were a fixed 60.
- Tests: flint_test, call_1930_test, call_2159_test (the band), bot_flint_test.

### 2026-12-10 12:40 to 12:55, by voice: the grading system, a simulator-only window, and sloppier core and casual players. DECISIONS
- **The grading system.** Tom: "I've been thinking of it in terms of like a school grade ... an A and a B student, and a C student, but you don't want the C student to be like in the 60s." Claude: hardcore the A, core the B, casual the C. Tom: "Yes. Log that as the new grading system."
  - **The aim is now 100 / 85 / 75** (hardcore / core / casual, a player's season as a share of hardcore). It was about 100 / 85 / 60.
  - Doer points stay at three times (Claude: four times only moves casual 79 to 77, and more makes it grindy). Today: 100 / 88 / 79.
- **A simulator-only window.** Tom: "everything that we do for a certain window period ... totally data driven ... simulations ... that only take a minute or a couple minutes to run ... every mechanic we add we just add it as the item and we don't do all those passes that take so long ... I feel like there's a lot of friction right now." And: "as long as it doesn't interrupt anything. And we can just let what's going finish up."
  - While it lasts, changes go into the simulator (tools/survivor_sim.js), not the game. It ends on results, not the calendar (Tom: "Yeah, that works"): when the grades land near 100 / 85 / 75 and the builds land near their target days for tribes of 6, 8 and 12. Then one catch-up build into the game, with one full test run.
  - First in it: the merge in the simulator, and every result averaged over ten seasons (Tom: "It does suit me").
  - Cautions (Claude): the two can drift apart, and the simulator's versions are simplified.
- **Sloppier core and casual players in the simulator.** Tom: "Give the simulator's core players about 90% efficiency and the casuals about 75." Placeholders (C) until a real test season calibrates them. (Tom asked whether it is industry standard: the method is common practice, modelling player types with a skill or efficiency setting; the numbers are guesses until real play.)

### 2026-12-10, BUILT: the host's map shows the shoals and the traps
- Each shoal by a camp: a blue ring with the fish left in it (faded when empty). Each fish trap: an orange badge with the fish waiting in it (grey at 0). Plain markers (C); a picture pass can replace them.
- Test: `tests/host_sees_test.py`.
- Next (Tom, 12:40: "Teach the computer players to build and repair. because they're supposed to be able to do everything that a normal non computer player can do."): then the simulator-only window.

### 2026-12-10, BUILT: the computer players build and repair everything
- Tom, 12:40: "Teach the computer players to build and repair. because they're supposed to be able to do everything that a normal non computer player can do."
- Their list (BOTS.brain.want) runs on past the chair: platform, bench, trap, drying rack, roof (C, this order).
- A project is a marked-out site, a heap after Break, or a roof going up on a platform. They bring what it lacks first, of bamboo, twine and fronds: bamboo from the stands; twine and fronds with the tribe's machete, walked straight back; one armful (BRAIN.haul) a trip.
- As in the game: the platform is laid three wide; the roof goes up on a platform; the trap is marked out in the shallows close to shore; the bench takes no more than half of each from one player; a finished trap starts its clock, a finished roof starts with no wear.
- Test: `tests/bot_build_test.py`. Full set: 128 of 128 pass.

### 2026-12-10, SIMULATOR WINDOW, first results: ten seasons, sloppier play, the merge
- **Ten seasons averaged:** each with its own rain (a tenth of the hours wet, C) and its own turn of who is on which hours.
- **Core plays at 90%, casual at 75%** of hardcore's pace (Tom's placeholders): an hour of theirs does that much work, and doer points go by the work done.
- **The grades land on the aim:** 100 / 85-87 / 74-77 (aim 100 / 85 / 75), with doer points as they are (three times the first setting). Nothing to tune there for now.
- **The merge (C shape):** three tribes of six; this tribe loses one on days 3 and 9; on day 13 the four left are joined by eight (bringing two poles); then one leaves on days 14, 15, 17, 18, 20, 21, 23, 24, 25.
  - It barely squeezes: a perfect tribe is short one day (day 14, 45% empty), then full again; the mixed tribe stays at about 20% empty bellies all season, merge or not. With two boots before it, the camp (sized for six) has food stored up by day 13, and the boots after it come fast.
  - Net, roof, trap (perfect / mixed): days 13, 5, 23 / 11, 5, 19.
- To decide with Tom: whether the merge should squeeze harder (and how: the merge camp's food, or the fish), and whether the boot schedule above is the shape to tune to.

### 2026-12-10, about 14:00, by voice: the merge squeeze from the land. RUN IN THE SIMULATOR; IT DOES NOT WORK
- Tom asked whether lowering fish or land resources would squeeze the merge. Claude picked the land (fish are the effort lever). Tom: "That's true." / "Yeah, that'd be great."
- **Result: the land is only about a tenth of what is eaten after the merge** (perfect 10%, mixed 13%); fish are the rest. Cutting the land to half or a third changes nothing (empty bellies 5% / 19% either way); tribes just fish a little more.
- So this conflicts with 2026-12-09 ("fish about a quarter before the merge and about half after"): today fish are about nine tenths after it.
- Open water slower (the fish that never runs out): it bites before the merge (perfect 0% to 17% empty at one and a half times the wait; mixed 19% to 30%) but not after it, where the net and the shoals carry the tribe.
- **Who leaves (Tom, 14:03: "how are you deciding who gets eliminated"):** it was the last on the list (so casual first, and at the merge the newcomers first). Now anyone, by each season's draw, averaged over the ten. The results above did not change.
- **14:05, the fish after the merge, run:** the net resting two or four times as long, and shoals back in 3 or 4 days (not 2): **no change at all** (perfect 5% empty after the merge, mixed 19%).
  - Why: after the merge the tribe lives on open-water fishing (58 to 80 fish a day at 10 to 12 players; shoals give 18 every other day, land a handful). Open water never runs out, and every new mouth is also a new pair of hands to fish. So more players never means less food, only more fishing.
  - The mixed tribe's 19% is the same in every trial: it is core and casual players being away at meal times, not a lack of food.
  - **So the merge squeezes time, not food:** a perfect player works about 140 to 160 minutes a game day after the merge. To squeeze food it would take a limit on open water (for instance, so many open-water fish a camp a day). Asked of Tom.

### 2026-12-10 14:14, by voice: the merge squeezes time, not food. A DECISION
- Claude: after the merge there is still enough food for everyone, but it takes longer to get; with 12 mouths a perfect player works about 2 and a half hours a game day to keep everyone fed; those who put the time in stay full, those who do not go hungry. The other way (a cap on open-water fish) would make food run out however hard people work.
- Tom: "Yes, that's perfect for the merge because that's when it's individual and people should be rewarded more for their individual efforts."
- **So no cap on open-water fish,** and no extra food squeeze at the merge. The squeeze is the work.
- **Flag (Claude's catch):** this sets aside the 11:10 leaning that food tightens with the head count at the very end of the season, and the 2026-12-09 leaning of fish about half the diet after the merge. With open water feeding the tribe, shrinking the land changes nothing. Both are left as notes, not to be built.

### 2026-12-10 14:16 to 14:17, by voice: open water slower after the merge (run); who leaves when (kept)
- Tom: "You still could reduce fishing rates as well after the merge, and that would put even more of a clamp on it." / "I believe that would be a good thing to check."
- **Run (mixed tribe, ten seasons, the wait for an open-water bite times 1, 1.5, 2, 3 from the merge on):** the work goes up (89, 125, 161, 234 minutes a player a game day), but nothing else moves: empty bellies 18% every time, and the grades after the merge stay 100 / 85 / 72 (points a day present: 60 / 51 / 43).
  - Why: in the simulator everyone who is on has spare time, so a slower fish is just more of their hour spent fishing; the food still comes in. The clamp only bites once the hours run out (about three times as slow), and then it is the work, not the grades, that shows it.
  - Caution (Claude): the simulator's players never tire of fishing. Real players will; a slower fish may thin the grades in real play where it does not here. A first real season will tell.
  - Not set: left at today's rate unless Tom wants it.
- **Who leaves when:** Claude's pick, keep the made-up schedule (three tribes of six; two leave this tribe before day 13; eight join at the merge; nine leave after, to a final three) until Tom has talked pacing with the host. Tom: "Yeah. Keep it as it is."
- The simulator now keeps each player's own place in the mix when others leave, and who leaves is drawn at random.

### 2026-12-10 14:18 to 14:20, by voice: a grinder works two hours a day; open water as it was after the merge
- Tom: "two and a half hours is a long time for even a grinder to spend." / "let's say that a grinder is a 2 hour a day person. When it comes to pure camp game work."
- Tom, on the slower open water after the merge (up to 4 hours of work): "I like the pure time squeeze, but I think the experiment shows that that was too much. 4 hours is crazy. So let's leave it as it was and keep tuning as we already decided." **Open water after the merge stays as it was.**
- **In the simulator now:** a hardcore player gives at most 2 hours of camp work a game day; core about 80 minutes, casual about 40 (their share of the hours, C).
- **What that showed:** at today's numbers a tribe of two-hour grinders goes hungry (29% empty bellies before the merge, 60% after); the economy was asking about two and a half hours. Open water was the lever that fixed it:
  - open-water wait 3 (today): perfect 29% / 60% empty; mixed 58% / 69%.
  - 2.5: perfect 2% / 14%; mixed 46% / 49%.
  - **2: perfect 0% / 3%; mixed 24% / 21%** (back to where it was), grades 100 / 85 / 72.
- **Set in the simulator window (C): open water 2** (bites half as long again as quick). Listed in the simulator's WINDOW, for the catch-up build. With it: grades 100 / 86 / 76; net day 13 / 11, roof day 5, trap day 23 / 19 (perfect / mixed).

### 2026-12-10 14:25 to 14:32, by voice: levers for even A, B, C steps under the two-hour grinder
- Tom likes the shape: food steps (100 / 87 / 82), water steps, the shared things level. He asked for the gentlest lever to fine-tune the steps.
- **Tom's catch:** the belly's top two green bars are reached only with reward food (2026-12-10, 00:49), so paying more for them rewards challenges, not camp effort. That lever is out.
- **A very gentle nudge on the pole** (Tom: "let's do a very gentle nudge on what you suggest and then run another simulation"): the made pole's wait to a bite 240 to 720 seconds becomes 220 to 660 (C), in the simulator's WINDOW.
  - Result: the grades do not move (100 / 86 / 76; food 100 / 87 / 82); empty bellies a little down (mixed 24% / 21% to 23% / 19%), work a little down (59 to 56 minutes a player a day).
  - **What it shows:** a faster pole is a comfort for everyone, not a step-maker. The steps come from hours present and being there at meal times, not from how fast a fish bites. Levers that would move the steps: doer points, and how much the shared fire and camp weigh. Both are close to aim already.
- The "points at the end, by where they came from" chart (perfect tribe vs computer players vs the slow season) is off the simulator page (Tom: "that data is not helping me with anything").

### 2026-12-10 14:35, typed: "Build". THE CATCH-UP BUILD; THE SIMULATOR WINDOW ENDS
- Claude's list (14:34): finish the build-day check, look at empty bellies, end the window with one catch-up build and a full test run, then a real test season.
- **Build days (perfect tribe, two-hour grinder, ten seasons):** roof day 5 (7 at 12 players); net day 13 / 17 / 19 at 6 / 8 / 12 players.
- **The trap, aimed at the merge:** in the simulator a perfect tribe now builds its trap right after the net, before more poles (C: the passive fish first). At 8 twine (unchanged) it lands on day 15 for 6 players, 19 for 8; 12 never. Cheaper twine did not move it: the order did. So the price stays.
- **Into the game (catalog.js):** open water 2 (was 3); the made pole 220 to 660 seconds (was 240 to 720). The simulator's WINDOW is empty again.
- **Flag (Claude):** a tribe of 12 (Prime time's two tribes of twelve) is hungry under the two-hour grinder: about 5 of 12 empty bellies a day, and no trap all season. Logged 2026-12-10: "fine for people in a bigger tribe to be a little hungrier"; this is more than a little. Left as it is; to look at with the host's format in hand.
- Empty bellies in a mixed tribe stay about 1 in 5 (core and casual away at meal times). Left as it is; a slower belly drain is the gentle fix if play shows it harsh.

### 2026-12-10 15:32, by voice: the economy page (faucets and sinks, the build ladder). BUILT
- Tom asked for an industry-standard visual chart of the economy, "the sinks and the faucets", a hierarchy to scroll through. Claude: a Sankey (faucets to sinks) and a build tree. Tom: "yes make that". And (15:35): "Check it to see if it's all grinders": it was; it now switches between all grinders and a mixed tribe.
- `node tools/survivor_sim.js --economy out.html`: drawn from the simulator's ten seasons, so it follows every change to catalog.js.
- **What it shows (all grinders, tribe of 6):** bamboo 99% and twine 96% of what the land gives are used (the tight ones); fronds 43%, pine leaves 13%, stones 14%, firewood 80%. **Mending the pole takes 64 twine and 32 bamboo a season, about 40% of all twine**: the biggest single sink after the roof. Food: open-water fish 778, shoal fish 234 (all of them), grubs 156 (all), coconuts 28 of 192, trap fish 19. The drying rack is never built.

### 2026-12-10 15:40 to 15:43, by voice: a price ladder. A DECISION, NOT BUILT (waits on "build")
- Tom: "these numbers seem like they're a bit random, like they're not multiples of anything ... is there something to be said about ... a visual multiple system ... now let's shape it." And: "That's hard for us because we do things that are, like, a lot of 2s and 3s." Claude: a short ladder of allowed numbers. Tom: "I do, let's do that."
- **The ladder (C): 1, 2, 3, 4, 6, 8, 12, 16, 20, 30, 40, 60.** Every price, yield and regrowth time a player sees snaps to the nearest step. (Season totals on the economy page are sums and stay uneven.)
- Checked against today's catalogue: the yields and regrowth times are already on it. Three prices are not: **table 36 to 40 bamboo, torch stand 18 to 20, bench 18 to 20 (twine 4 stays).**
- Simulator (ten seasons): no build day moves and the grades stay 100 / 86 / 76; the one change is that an all-grinder tribe's bench slips past the end of the season (it was day 23). Bamboo is the tight one, so 6 more of it shows there first.
- **15:46, Tom: "let's just do the test run".** Built: table 40, torch stand 20, bench 20 (catalog.js). Tests updated to the new prices: bench, torch_stand, camp_build, brain, catalog. Grades in the simulator unchanged (100 / 86 / 76), so no tuning follows from it.

### 2026-12-10 15:50, by voice: a husked coconut is still a coconut. AN IDEA, NOT BUILT (with the torches, when night matters)
- Tom: "after you husk it, it would still look like a coconut, and you don't have to crack it. You could put it in your backpack and take it back to camp, and then store it in a basket."
- So, with the decision of earlier today (husking is a required step and drops the husk into your pack): the steps are knock it down, husk it (a husk in your pack, a husked coconut in your hand), then crack it whenever you like; a husked coconut can be carried and stored in a basket or crate until then. No conflict with what is logged.
- Note (Claude): husks come only from coconuts a tribe husks; the economy page shows a tribe eats about 28 coconuts a season, about one husk a day. If husking is its own step, a tribe could husk and store coconuts it does not eat yet, which would make husks easier to come by for torches. To weigh when the torches are built.

### 2026-12-10 15:54 to 15:56, by voice: a food faucets-and-sinks chart; the pole's mending twine
- Tom: "how cool it would be to have a faucet and sinks chart for the food items. And then flowing into the bellies." **Built on the economy page:** palms, live rocks, shoals, open water, traps; then coconuts, grubs, fish; then into the bellies of grinders, core and casual (one tribe's bellies for all grinders), and what was never eaten.
  - Mixed tribe, a season: open water 525 fish, shoals 234, traps 23, grubs 156; no coconuts eaten (the palms' 192 all left); grinders eat 415, core 277, casual 242; 196 pieces never eaten.
- Tom: "I want the simulator to try ... making the twine cost for mending the pole less because ... the only other thing that comes close to it is the whole shelter." **Run (ten seasons):**
  - today (half its price: 1 bamboo, 2 twine): pole mending 62 twine a season (grinders), 46 (mixed); net day 13 / 11, trap day 15 / 13.
  - 1 bamboo and 1 twine: 29 / 21 twine; net day 9 / 9, trap day 11 / 11; grades unchanged (100 / 86 / 76).
  - a pole that lasts 60 casts (not 30), mended for half: 30 / 20 twine; net 9, trap 12.
  - The freed twine brings the net about 4 days sooner, a little before the mid-game target (days 10 to 12). **Claude's pick: mend for 1 bamboo and 1 twine; if the net then feels early, nudge its price.** NOT BUILT, asked.
- Price ladder: full set 128 of 128 pass (storm_test updated: a broken bench needs 10 bamboo and 2 twine, half of 20 and 4).
- **16:42, Tom on the food chart: "palms are left over for food. But palms aren't eaten, they produce coconuts. Coconuts are eaten."** Fixed: every coconut the palms give flows through Coconuts; those never picked end as "On the palms". Firewood now has its own small chart into the fire (on the materials chart it dwarfed everything else).

### 2026-12-10 16:49 to 16:53, by voice: woven baskets from pine leaves. A DECISION, NOT BUILT (waits on "build")
- Tom, on the economy page: "there are a lot of pine leaves and not much to do with them. So, what if we added something to do with pine leaves?" Not fewer plants: "if you start reducing the amount of pine leaves, then ... on a big island ... extremely hard to find pine leaves at all."
- Today baskets are not made of anything: the small and big basket (food only) and the sack and crate come from the host (starting gear or rewards).
- Tom: "making baskets is something that I've wanted from the beginning. But does pine leaves make sense compared to fronds?" Claude: in Fiji the quick everyday basket is woven from a coconut frond, the finer and longer-lasting ones from pandanus (screw pine) leaves; and fronds already go to the roof, while pine leaves lie unused. Tom: **"Yes, it should. And for both tiers of baskets, and those should have numbers for values. And that could go into the economy."**
- **Proposed numbers (C), on the price ladder:** small basket 6 pine leaves; big basket 12 pine leaves; 1 camp point each. A season gives about 140 leaves and the mats take 18, so a tribe can weave several.
- Tom on storage: "that adds storage for food, which I don't really know how much that will really affect anything because ... we're already tuning the fish ... to not really matter ... whether they store it or not is a little bit different." Claude's read: food is not scarce, so storage changes little for hunger; what a basket gives is convenience (food kept at camp for those who come on later), a place for husked coconuts (the torch husks), and its camp point. The simulator will count the leaves and the point; it has no use for stored food.
- Host-given baskets stay as they are (rewards and starting gear).
- Claude (voice): a stocked basket at camp could feed core and casual players who are away at meal times. Tom, 16:53: "But only if the hardcore players leave it there for them, which they probably won't during a merge situation. They probably will put a basket and hide it somewhere and then go find it later for themselves." So a woven basket is also a hidden stash: before the merge it feeds the tribe, after it a grinder's private larder. That is play, not a rule: nothing to build for it beyond a basket that can be set down anywhere and opened by whoever finds it. Not counted by the simulator.

### 2026-12-10 16:57 to 16:58, by voice: woven baskets, and the pole mended for 1 bamboo and 1 twine. BUILT
- Tom: "I think woven baskets being built at 6 pine leaves for small and 12 for the big is good." And on the pole: "I want to go with the 58 ... the one and the one" (the trial on the economy page, mend pole 93 to 58 a season).
- **Built:** on BUILD, SMALL BASKET (6 pine leaves) and BIG BASKET (12): woven, it is set down in front of you, empty (the same containers the host gives: food only; 3 slots of 2, 3 slots of 3). With no room in front, nothing is used. Test: `tests/basket_weave_test.py`.
- **Built:** a worn pole is mended for 1 bamboo and 1 twine (TUNE.pole.mend 0.3, rounded up; it was half, 1 and 2). Test: `tests/pole_test.py`.
- Not done (C, to raise): the camp point of 1 a basket proposed at 16:53 (the camp points count builds, and the host's own baskets would count too; left out until Tom says); computer players weaving baskets; baskets in the simulator.
- The economy page's trial buttons go away until there is a new trial.

### 2026-12-10 17:00 to 17:01, by voice: the fish trap as it stands is weak; a trial. RUN; NOTHING CHANGED
- Tom: "Sounds like the trap doesn't do much." / "What's your honest take?" Claude: a weak build as it stands (8 twine, the tightest thing, for about 4% of the food); worth fixing for the players away at meal times; proposed holding 3 fish not 2 and lasting 12 not 8. Tom: "Yes, try that."
- **Run (mixed tribe, ten seasons, pole mended for 1 and 1):** today 31 fish a season, 23% empty bellies; **holds 3, lasts 12: 27 to 31 fish, 23%**; twice as quick (a fish every 4 hours): 49 to 55 fish, still 23%. Grades 100 / 86 / 76 in every case.
- **Why:** someone is on most hours, so the trap is emptied before it ever holds more than one; what limits it is how quickly a fish comes, not how many it holds. And the empty bellies do not come from too little food: they are core and casual players away at meal times. More food at camp, from a trap or a basket, does not reach a belly that is not there to eat.
- **So (Claude):** the trap cannot fix that hunger. What would is the belly itself (a slower drain while away, or a full belly lasting longer). The trap stays as it is, a small passive extra; its makeover can wait for real play.
- The simulator's trap now fills one fish a gap for as many gaps as it has (it held 2 by rule before).

### 2026-12-10 18:04 to 18:05, by voice: is eating the easy part? A trial: everyone keeps fed
- Tom: "isn't eating kind of like ... one of the easiest things that you can do to just keep your belly full and earn passive points ... Or ... you have nothing to eat, so you have to grind, and that's where the grinder comes into play?" Claude: mostly the first; food is rarely short, the belly is a clock (8 hours full to empty), so food points mostly measure how often you check in; Claude's pick, leave the belly as it is. Tom: "Could you run a simulation where everybody does a good job at keeping their belly full and see how much better the grinder does just off of his doer points?"
- **Run (mixed tribe, ten seasons; everyone comes on to eat when due, by day):**
  - as today: grades 100 / 86 / 76; food 988 / 864 / 813; doer 338 / 234 / 103; water 156 / 128 / 118.
  - **everyone keeps fed: grades 100 / 91 / 80**; food 924 / 911 / 881 (nearly level); doer 405 / 266 / 113; water 155 / 127 / 117.
- **So:** with bellies kept full, food stops separating players; the steps come from doer points (a grinder about 3 and a half times a casual player) and water. A staircase remains, a little flatter (B 91, C 80 against the aim of 85 and 75). Today about a third of the step comes from meals missed while away, and two thirds from what players do.
- Simulator switch: EATALL (a trial only).

### 2026-12-10 18:08: how much the efficiency guesses matter (a sweep). RUN
- Tom asked whether data could get closer than the 90% / 75% guesses: "Only if you think that it would benefit us." Claude ran a sensitivity sweep (mixed tribe, ten seasons).
- **Core at 70% to 100% gives core 83 to 88; casual at 50% to 100% gives casual 73 to 78.** The grades hardly move.
- **So the efficiency guesses barely matter. What sets the B and C steps is how many hours core and casual players are on** (two thirds and one third of the light, also guesses). That is the number a real test season needs to measure: how often each kind of player is logged in.

### 2026-12-10 18:09 to 18:12, by voice: points reward commitment; the fire-tending test. A DESIGN PRINCIPLE
- Tom: "really to reward yourself, you just have to get on and do some stuff. And you don't even have to really grind ... you can just eat and get most of the points you need. And then anything from there is grinding to try to get that edge on your opponent."
- Claude: time counts for much more than skill here (the sweep). Tom: "No, this is more, I think, about commitment ... some of these points are basically a bit of a test on you just sticking around and doing some ... fetch quest little things ... as a way of just logging time and being at camp, and talking to somebody else who might be there doing the same thing you are, like, 'Hey, let's go get some wood.'"
- Tom: "Chores ... I think the fire tending is almost very emblematic of the type of game that I'm going for here." / "You should log that."
- **The principle:** camp points reward commitment, not skill. Showing up and eating earns most of a player's points; the grind is the edge over an opponent. Chores are a reason to be at camp, be seen pulling your weight, and run into someone; the social game happens there.
- **The fire-tending test (for every new chore or mechanic):** does it feel like tending the fire? Easy to do; better done together (nobody can keep it going alone forever); a reason to stay at camp.
- **18:13 to 18:14, the chair and the bench, the second emblem.** Tom: "The sitting in the chair one is also emblematic ... sitting in a chair by yourself is easy to do and it gets you points. But sitting on a bench with someone else can give you more points, but it's a public act and it gives somebody else points that you're with, which has different implications when you're on the same tribe or on a merged tribe." Asked whether to log it beside the fire-tending test: "Yes, it should."
  - **The bench test (beside the fire-tending test):** the best mechanics make a points choice a social move. Alone is easy and private; together pays more but is public and pays the other player too. In a tribe it builds the tribe; after the merge everyone sees who sits with whom, so it signals an alliance and hands points to someone you may have to beat.

### 2026-12-10 18:15, by voice: a camp point only for what you build, never a host gift. A DECISION, NOT BUILT (waits on "build")
- Asked whether woven baskets earn a camp point, and only those players weave. Tom: "That's right. A camp point would only come from something that you build, not a host gift."
- **So:** a woven basket earns 1 camp point (C), one of each kind standing at camp as with builds; a basket the host gives earns none.
- **As a rule for everything:** camp points come from what players build; a thing the host places or gives (a reward, starting gear) never scores. To check when built: whether a build the host places today (from the host's Items) is counted, and leave it out if so.

### 2026-12-10 18:16, by voice: how short a tribe of 12 runs, and when. RUN
- Tom: "I'd like to see the data on exactly how short it runs ... maybe ... toward the end, that's when you really want to have people show commitment, so the people with the real commitment will come in and be eating."
- **Run (ten seasons, a tribe living together all season, no boots), meals a player a day:**
  - all grinders, 6: days 1-6 7.3, 7-12 7.2, 13-18 8.0, 19-26 8.0. **12: 6.7, 6.1, 6.7, 8.0.**
  - mixed, 6: 6.0 all season. **12: 5.0, 5.6, 6.0, 6.0.**
- **So a tribe of 12 runs short early, not late:** about 10 to 17% fewer meals in the first half of the season, ending when its net comes (about day 19 for all grinders, day 13 for a mixed tribe). From then on it eats as well as a tribe of 6. Same per-player work (73 minutes a day for grinders).
- Why: the land's food is sized per player but the shoals are not, so early on 12 share what 6 would; the net (open-water casts and shoal hauls) is what lifts them, and a big tribe gets it later because twine is not sized per player either.
- **Tom's idea (late in the season, commitment decides who eats) is a different thing:** today nothing squeezes the end of the season; that would be its own lever (for example the land's food per player shrinking as players leave; see 11:10, set aside at 14:14). Asked of Tom.
- **18:17 to 18:20, decided:** the net costs 30 twine only (no bamboo; mended for 15). Tom kept his decision of earlier today (shoals and twine the same at every camp whatever its size). On the early shortage of a tribe of 12: "Yes, that's the simplest solution. If it really matters, I can start them with some equipment." **So nothing changes in the game:** a host who wants to ease a big tribe's start gives it gear (an extra pole, some twine) with "Tribes start with".

### 2026-12-10 18:22, by voice: the belly stays as it is. A DECISION
- Asked whether about 1 in 5 empty bellies in a mixed tribe stands as the fair cost of being away. Tom: "Yes, because when everybody's belly's full, then they're all pretty much on an equal playing field. And then it's just a matter of who does more, and who's more present and who logs in more ... somebody who is not logging in as much is naturally just going to be hungrier and that's just going to have to be how the game works."
- **So:** no slower belly while away. Hunger is the cost of absence.

### 2026-12-10 18:23, by voice: the end of the season stays as it is. A DECISION, with a rundown
- Tom: "Let's have it stay as it is. But can you give me a bit of a rundown on exactly how tight it is?"
- **Run (the merge shape, ten seasons), by stretch: players, meals a player a day (8 is full), empty bellies, minutes of work a player a day:**
  - all grinders: days 1-12 (5 on average): 7.6, 17%, 69 min; days 13-15 (11): 8.0, 0%, 95 min; 16-20 (8): 8.0, 0%, 92 min; 21-24 (5): 8.0, 0%, 72 min; 25-26 (3): 8.0, 0%, 45 min.
  - mixed: days 1-12: 6.0, 23%, 50 min; 13-15: 6.3, 19%, 71 min; 16-20: 6.3, 19%, 66 min; 21-24: 6.5, 16%, 53 min; 25-26: 6.6, 17%, 31 min.
- **So:** the tightest stretch is the start of the merge, and it is tight in work, not food (a grinder's work peaks near an hour and a half a day). Food never runs short after the merge; the work falls to well under an hour by the final three. Hunger left is the cost of being away (about 1 in 5 in a mixed tribe, easing a little to the end).

### 2026-12-10 18:33, by voice: build the outstanding stuff. BUILT
- Tom: "Let's build the outstanding stuff. Then have more things to tune."
- **Built:**
  - **Camp points only from what players build** (18:15). A thing the host drops from Items is marked a gift; gifts and what a tribe starts with never score. A woven basket scores 1 (C), one of each kind at camp, only if a player wove it. Test: `tests/basket_point_test.py`.
  - **Computer players weave baskets.** Builders who have their mat weave the kind the tribe lacks: the machete, the leaves, the machete back, the basket set down at camp. Test: `tests/bot_basket_test.py`.
  - **The big fire** (decided 2026-12-08 and 2026-12-10, 01:59). On BUILD, BIG FIRE goes on the fire pit: 30 stones (C), put in while the small fire keeps burning; done, it cooks twice as fast (C), no more points. Computer players start it when it is next on their list and carry stones an armful a trip. Stand-in pictures: an outer ring of stones. Tests: `tests/bigfire_raft_test.py`, `tests/bot_bigfire_test.py`.
  - **The raft** (decided 01:45). 60 bamboo, 40 twine, 3 camp points (C). Set in the shallows, one step from land, and stood on. From it fish come twice as often and each catch is a big one of 2 fish (C). Computer players fish from it when there is no shoal. Stand-in picture: lashed bamboo. Tests: the same two.
- **Not built:** riding the raft out past the reef (for now you stand on it at the shore's edge); torches (still waiting on night mattering).
- **The simulator now has all four** (baskets, big fire, raft; beach stones come back every 6 days as in the game). Grades unchanged: 100 / 86 / 76. Ten seasons:
  - baskets: both woven by day 3 (6 players), day 5 (8 or 12).
  - **big fire: day 13** at every size, with or without the merge: the beach stones coming back are what time it. On target (day 11 to 13 for a tribe that chases it).
  - **raft: never built**, at any size, merge or not. After the merge every piece of bamboo and twine goes to upkeep (poles for 12, mends) and furniture. Cheaper prices barely help: 20 bamboo and 10 twine lands it day 19 to 21 after the merge, but before the merge that price is reached by day 7. The camp is richer in spare bamboo before the merge than after it, so a price alone cannot make the raft a merged tribe's build. **A question for Tom.**
- Economy page republished with the new sinks.
- Known: `net_test.py` fails 3 checks on main too (not from this build).

### 2026-12-10 19:59 to 20:04, by voice: the raft is the goal just after the merge. A DECISION; a price run (NOT BUILT, waits on "build")
- Tom asked what happens if one player saves up for it; when it would matter most. Claude: right after the merge, when the game squeezes time; the raft's gift is time. Tom: "That's kind of when I was thinking about it too." Asked to log it and find a price that lands it just after the merge: "Yes, as long as that doesn't put it below the other fishing equipment. But maybe if we find out it does put it below, eh, maybe that's not a bad thing. I don't know."
- **So:** the raft is the post-merge goal, saved for in the late pre-merge days.
- **Simulator:** saving is now real: from a set day, once the net is made, what is left after upkeep goes into a pot only the raft may use (C). Without a pot the raft is never built (the pile is spent on mends and poles first).
- **Run (the merge shape, ten seasons), the day the raft lands:**
  - saving from day 9: 60 bamboo + 40 twine (today's price): day 22 to 23; 40 + 30: day 21; 30 + 30: day 21; 30 + 20: day 17.
  - saving from day 5 or 7 changes nothing at 30 twine: day 21. **Twine coming back is the clock**, not when saving starts.
  - **The cost:** while the pot fills, grinders' empty bellies go from 6% to about 19% (40 + 30) or 28% (30 + 30); a mixed tribe from 20% to about 25%. The pot takes twine the poles would have been mended with.
- **So:** at the net's own twine price (30) the raft lands about day 21, a week after the merge. To land it in the first days after the merge it would need 20 twine or less, below the net. **Claude's pick: 40 bamboo and 30 twine** (not below the net, a little dearer in bamboo; about day 21, at a real hunger cost to whoever saves, which is the "private payoff, public cost" Tom liked). Asked of Tom.

### 2026-12-10 20:05 to 20:09, by voice: the raft dearer in bamboo, cheaper in twine. A RUN (NOT BUILT, waits on "build")
- Tom: "What if we made it cost more bamboo? ... And less twine?" Asked the simulator to try it.
- **Run (the merge shape, saving from day 9, ten seasons): the day it lands; empty bellies, grinders / mixed:**
  - 40 bamboo, 30 twine: day 21; 19% / 25%.
  - **60 bamboo, 20 twine: day 18; 24% / 25%.**
  - 80 bamboo, 20 twine: day 24; 24% / 26%.
  - 60 bamboo, 16 twine: day 19 to 21; 24% / 25%.
  - 40 bamboo, 20 twine: day 18 to 19; 19% / 25%.
  - (today's price, 60 and 40: day 22 to 23.)
- **So:** 60 bamboo and 20 twine lands it about day 18, five days after the merge, and it is still the dearest thing on the list (80 pieces against the net's 30). Past 60 bamboo, bamboo becomes the clock and it slips late. The net comes on day 9 either way. Saving costs grinders the same hunger as other prices.
- **Claude's pick: 60 bamboo and 20 twine.** Asked of Tom.

### 2026-12-10 20:14, by voice: the raft is 60 bamboo and 20 twine. A DECISION, BUILT
- Tom (20:10): "Flavor-wise, it makes more sense for the net to use more twine, doesn't it?" Then: "Yes, let's cut the twine in half."
- **Built:** the raft costs 60 bamboo and 20 twine (was 40 twine). The simulator's tribe saves for it from day 9; it lands about day 18. Test: `tests/bigfire_raft_test.py`.

### 2026-12-10, about 20:22 to 20:33, by voice: the island clock stays 12 hours; Tribal moves the clock. DECISIONS, NOT BUILT (waits on "build")
- Asked how the industry handles day and night (Claude: a fast shared clock on real time, as SURVIVE has; each player's local time; tied to the game's calendar; driven by events). Tom liked the event-driven option, but: "if you leave tribal and it looks dark and you're back at camp and it's dark, but then the code thinks that it's daytime. then that would be annoying."
- **So events move the clock itself, not just the look:** the travel to Tribal sets the island clock to dusk; night follows for its usual hours; dawn comes on its own. Back at camp it is dark and it really is night: the mat pays, the chair does not. (Claude: a cycle with Tribal in it runs a little shorter or longer than usual, so points shift slightly that day; the simulator can check it.) Tom: "I like that, and then that can play well with our automatic, uh, night for the travel."
- **The cycle stays 7 hours of light and 5 of dark (12 hours, two a real day).** Tom floated 6 and 4, then: "the drift is a problem. Because then if you do a travel and you turn at night ... that can be jarring." A cycle that divides 24 evenly lands the same way every day. "Let's keep that."
- Night stays what decides rest points: sleep on your mat at night (night itself is the cap, no 2-hour cap), a chair by day (2 hours a day). Confirmed, nothing to change.

### 2026-12-10 20:34 to 20:35, by voice: each Tribal resets the island clock to dusk, for the whole game. A DECISION, NOT BUILT (waits on "build")
- Tom: "is there something to be said about ... the actual world clock being reset after each tribal just to kind of keep the rhythm consistent. Or would that throw things off?" Claude: it re-anchors the rhythm to the show's schedule; the jump is small when Tribals fall at about the same real time; it should fade in, not snap.
- Tom: "I like the reset. I want that to be decided. I like the night, the dusk when the event of tribal happens. And that dusk happens for the entire game, including the tribe that is not going to tribal."
- **So:** when Tribal happens, the shared island clock is set to dusk for everyone, every camp included; night runs its usual hours and dawn comes on its own; the 7-and-5 cycle carries on from there. The change fades in (C). Sleep and the chair follow the clock as always.
- 20:35, asked whether only Tribal turns the clock to dusk, or other trips too. Tom: "Just travel for now." (Read as the travel to Tribal; earlier he called it "our automatic night for the travel".) **So only the trip to Tribal resets the clock, for now;** other trips leave the sky alone.

### 2026-12-10 20:36, by voice: the torches, with coconut husks. BUILT
- Tom: "I want the torches built. And I want the coconut husks a part of the economy of torches." Built to the torch decisions of 10:23 to 10:35 and the husk decision (husking is a step that drops the husk into your pack):
  - **The trail torch is one bamboo** (it was one bamboo and one frond).
  - **Every coconut opened gives a husk** into the pack: cracked on a rock, opened with the machete, or bashed. (The husked-but-whole coconut that can be stored, 15:50, is not built: the husk comes off as the coconut is opened.)
  - **Lighting a trail torch burns a husk** from the lighter's pack, at the fire or from another torch. Without one: "IT NEEDS A HUSK".
  - **It burns out at the island's next dawn**, planted (the host's page puts them out) or in your hand.
  - **Computer players:** a builder makes its torches from one cane cut by hand and lights them if it carries a husk; with dark torches at camp, a fire burning and no husk, those who mind building or the fire knock a coconut down and open it for its husk, then relight. Every coconut they open gives them a husk.
  - Stand-in picture: a husk icon. Tests: `trail_torch_test.py`, `bot_torch_test.py`, `belly_test.py` (the husk), `brain_test.py`.
- **Simulator:** each player keeps two torches (C), lit in the last hour of light, a husk each; short of husks they open coconuts for more (the open coconut is food for later). Ten seasons, a tribe of six:
  - **Coconuts are used now: 144 of 192 a season** (all grinders 56 before; mixed 40 before). About 100 to 140 are opened for their husks.
  - **But only about a quarter of torch-nights are lit** (19 to 25%; 46% at twelve players): twelve torches, two nights a real day, want about 24 husks a day, and the palms give about 7.
  - Grades unchanged: 100 / 86 / 76.
- **A question for Tom:** how many torches a camp should keep lit, or how long a husk lasts. Claude's read: one husk a torch a night makes the husk the brake (good, it is the coconut's job now), but it means most torches stand dark. A husk lasting a whole game day (two nights), or a camp lighting a few torches rather than two each, would match the supply.
- Noted: the raft saving (from day 9, decided 20:14) makes the simulator's tribe hungrier in its days of saving (a perfect six: about 23% empty bellies across the season, 15% before), as the raft run showed.

### 2026-12-10 20:36 to 20:38, by voice: the walk to Tribal at sunset; a cinematic walk (A THOUGHT); "build everything else". BUILT
- Tom: "No, just the trip to tribal ... Just like in the show, when they're walking to tribal, a lot of times they're in a line. It's slow motion and the sun is still out, but it's a little bit going down."
- **A THOUGHT, NOT TO BUILD:** "I'm even gonna have a cinematic walking scene, just like how I have it for the intro with the boats." "it would be cinematic shot for the people who are still at the tribes that are still at their island, so they get to watch the cinematic shot. They don't get to watch the tribal though, because that's not part of the rules." Tom: "Just add that as a thought though."
- Tom: "I'm ready to have this all built into the game." / "But everything else should be."
- **Built:** sending a group to Tribal (an Events trip to Tribal) sets the shared island clock to the start of the evening fade (C: the fade, 30 minutes), for every camp; night falls as the fade ends, lasts its 5 hours, and the 7-and-5 rhythm carries on from there. The change fades in over a minute (C) from how dark it was. Other trips leave the sky alone. Sleep and the chair follow the clock as always. Test: `tests/tribal_dusk_test.py`.
- (Built earlier tonight: the torches and husks, the raft at 60 bamboo and 20 twine.)

### 2026-12-11 01:17, by voice: night falls when the host releases everyone from Tribal. A DECISION, NOT BUILT (waits on "build")
- Tom: "I think the nighttime should happen ... only when the host releases everyone from tribal. Because sometimes tribal took longer than a half hour."
- **So (replaces "night falls 30 minutes after the walk begins", built 2026-12-10):** the walk to Tribal brings on dusk for the whole island as now, and the sky **holds at dusk** for as long as Tribal runs. When the host releases them (the Tribal event's send-home), night falls for everyone; it lasts its 5 hours, dawn comes, and the 7-and-5 rhythm carries on from there.
- Claude's notes: while held at dusk it counts as day (the chair pays, sleep does not), for every camp; a Tribal that runs 3 hours keeps the other camps at dusk 3 hours too. If the host never releases, the dusk would hold: a limit (say 3 hours, then night falls anyway) is Claude's suggestion, asked of Tom.
- Tom (01:18): "So when the other team sees it turn to night, that's when they can know tribal's over." **So nightfall is the signal to the other camps that Tribal has ended** (a reason the hold at dusk matters).

### 2026-12-11 01:19 to 01:22, by voice: no safety limit on the dusk; torches stay lit longer. BUILT
- Tom (01:19), on a limit if the host forgets to release Tribal: "Let's not worry about it. The host, if he forgets, he'll just change it back to night or day or whatever." **No limit**; the host's Day or Night button ends the hold.
- **Built:** the walk to Tribal holds the island at dusk (a third of the way into the evening fade) while Tribal runs; no night is counted while held. Sending them home from Tribal (the Events Send home, or Release) brings the night at once, faded in; it lasts 5 hours and the rhythm carries on. The host's Day or Night button also ends the hold. Test: `tests/tribal_dusk_test.py`.
- Tom (01:20), on husks running short: "Let's have them stay lit longer." (01:22) "That could be okay because if you put torches up on different days, it's sort of like you have to do a few torches on this night, a few on this night go out."
- **Built:** one husk lights a trail torch for **2 nights** (C, TUNE.ttorch.nights); it goes out at the dawn after its second night. Torches lit on different nights go out on different mornings, so a camp relights a few each night.
- **Simulator:** with two nights a husk, torch-nights lit rise from about a quarter to about half (45 to 55% at six or eight players, 66% at twelve); coconuts used stay about 144 of 192. Grades unchanged: 100 / 86 / 76.

### 2026-12-11 01:23, by voice: a torch burns three nights on one husk. A DECISION, BUILT
- Tom, after Claude offered three or four nights (relighting twelve torches every night was a chore; "How bad would it be if they never burned out?"; Claude: the upkeep and the husks' job would go): "Yes. Let's make it last three nights."
- **Built:** TUNE.ttorch.nights 3 (was 2). Simulator: torch-nights lit about 63 to 75% for a tribe of six or eight, 94% at twelve; coconuts used about 144 of 192. Grades unchanged.

### 2026-12-11 01:34, by voice: stand-in art; torches stay on or off; the husked coconut. BUILT
- Tom: "Yes, let's use stand-in art. but let's keep the torches just on or off. Don't make them like the fire." **So no burning-down looks for the trail torch:** lit or dark.
- **Built: husking is a step of its own.** A coconut in your hand at a rock: HUSK (the husk to your pack, the coconut now husked and still shut). A husked coconut at a rock: CRACK (open, no second husk). A husked coconut is food that keeps: carry it, or put it in a basket; the machete opens either kind (a whole one gives its husk as it opens). Bashing one from the pack still opens it in one go, husk and all. Stand-in picture: a smaller, paler coconut. Test: `belly_test.py`.
- Catalogue check: a food's opened form may be named (openTo): the husked coconut opens to an open coconut.

### 2026-12-11 01:36, by voice: is the reason to make torches compelling enough? A RUN, nothing decided
- Tom: "look into points for each torch ... and also look at doer points and how that would work into the economy but look at counting all torches as just one camp point ... I'm just trying to think of incentives for people to make torches"; resources maybe "within a hundred blocks" of camp, a torch kept at "a little pile of rocks they found" or "a cluster of bamboo they found"; "but if it's so close then they don't really need a torch ... is the reason compelling enough".
- Today: all trail torches together are worth one camp point (one of a kind), lit or not; lighting one pays nothing; night on screen is a tint with a glow round torches and fires, and it hides nothing.
- **Run (simulator, a mixed tribe of six, ten seasons): doer points for each lighting** (the simulator's tribe keeps two torches a player, a husk burning three nights):
  - 0: grades 100 / 87 / 76; points 1798 / 1558 / 1371.
  - 0.15 (a build piece's worth): +6 points a season for a grinder.
  - 0.5: +20 (about 1%); grades 100 / 86 / 76.
  - 1: +40 (about 2%); 100 / 86 / 75.
  - 2: +80 (about 4%); 100 / 85 / 74.
  - Torch-nights lit (74%) and coconuts used (144) do not change: the husks are the limit, not the will.
- **Claude's read:** points can make relighting feel paid (0.5 to 1 a lighting keeps the grades on aim), but they are not what makes a torch matter. With everything a short walk away and night hiding nothing, a torch has no job a player feels. The compelling reasons would be a night that hides things (pickups, plants, rocks show only inside firelight or torchlight, so night gathering needs a torch), or a torch marking a spot (as Tom said, a pile of rocks or a stand of bamboo found further out). Asked of Tom.

### 2026-12-11 01:37 to 01:40, by voice: a quarter doer point to light a torch. A DECISION, BUILT
- Tom: "What do you think about the doer points for this? Does that fit into everything else? ... would it be weird having some things have no doer points and some things have them?" Claude: every camp chore pays something, sized by how long it takes; relighting is a camp chore like tending the fire, so it should pay a little; things that only help yourself earn their points another way. Tom: "Why not a quarter point?" (a relight burns a husk, which took work.) "Yes, let's do a quarter point to relight."
- **Built:** TUNE.doer.torch 0.25: each trail torch lit (at the fire or torch to torch, a husk burnt) pays the lighter a quarter doer point; computer players too. Tests: `trail_torch_test.py`, `bot_torch_test.py`, `doer_test.py`. All the trail torches together stay one camp point.

### 2026-12-11 01:41 to 01:43, by voice: a darker night that needs light; land critters at night, net zero. DECISIONS, NOT BUILT (wait on "build")
- Tom (01:41): "make darkness a little bit more punishing, but use an industry standard way of making a nice looking darkness that requires light. Don't just make it like black with a glow ... you should still be able to see like silhouettes. just like artistically shown."
  - **The industry way (Claude):** an ambient light floor, never black (about a quarter brightness, so shapes and silhouettes read); the whole scene graded cool and desaturated (moonlight blue); a light map of soft circles round each fire and lit torch that brings back full colour, warm at the centre, stepped or dithered at the edge to keep the pixel look (as Terraria, Stardew Valley and Graveyard Keeper do it). **What makes it need light:** small things (pickups, plants ready to pick, rocks to turn, critters) show only inside light; outside it you see the land's shapes but not what is on it.
- Tom (01:41): "one way that Minecraft does it is that different things come out at night ... grubs and snails were kind of small, and fish ... were more. So what if we shifted the balance a little bit to keep everything like net zero? ... so that flavor wise, the snails and grubs maybe could play a little bit more of a role for land."
- Tom (01:43): "definitely not half. Only a slice just to make a little more creepy crawlies a little more prominent, but nothing more. And also the critters on the land, you can have whatever their spawn points are, similar to fish ... a truly net zero ... trying to find a snail or whatever is something that you have to do at night and you got to go on a little walk to do it, so it's kind of like fishing ... the rate that they spawn in and that you find [is] the soft gate that keeps everything fairly net zero".
  - **So:** night critters (snails first) come out at night at spawn spots on land, like shoals: a spot holds a few, is picked out, and comes back over time; found only at night, a short walk from camp, and seen only in light (a torch's job). A slice of the food (about a tenth, C) moves from open-water fish to them, so the season's meals stay the same: the simulator to find the spot count, refill time and the open-water change that keep it net zero.
- Tom (01:44): "but it wouldn't be exactly like that because it would be maybe a little more like how a snail would do it, you know, not a fish." **So not a shoal:** snails come out one by one after dark on damp, shaded ground (under bushes and trees, along streams and the bush edge), scattered and slow, picked up singly as you walk with a light; a spot that has been picked over refills slowly. The spots and their refill are the soft gate, as the shoals' are.

### 2026-12-11 01:47 to 01:57, by voice: night snails and the darker night BUILT; reasons to explore (THOUGHTS)
- Tom (01:47): snail spawns need not be "zones that are predetermined" for a player to remember: "a type of ground. And then it could be just a random spawn ... the game still would limit the frequency ... certain types of bushes, certain types of ground, where the snails would naturally" (Fiji's land snails live in the leaf litter under plants, in the wetter ground). (01:48) not "way out ... in no man's land, like 200 blocks away"; the flint's limit "would probably be maybe good to keep snails contained". (01:50) "That sounds like a good idea. Let's make it work that way. and tune it as needed."
- **Built: night snails.** Each night 0.35 a player (C) come out round each tribe's camp, one by one through the night, each on a random tile of open ground right beside a bush, a tree or bamboo, 10 to 60 tiles from the camp's beach (inside the flint's 90 to 110). They lie there to be picked up; at dawn those left are gone. Computer players who mind food walk out and pick them up, and cook or eat them as a grub. Test: `tests/snail_night_test.py`.
- **Simulator (ten seasons, a tribe of six):** at 0.35 snails are about a tenth of what is found (10% mixed, 8% all grinders); fish found drop by about the same, so meals stay level (915 to 917 mixed; 1135 to 1169 all grinders, +3%); grades 100 / 87 / 77. **Net zero without touching open water:** hunger is presence, so snails stand in for fish rather than add meals.
- **Built: the darker night** (the industry way logged at 01:41): the full-night tint darker but never black; colour drained outside the light; a light's edge drawn in four steps; a dim circle round you so you see your feet; once it is half dark, small things lying on the ground (pickups, snails, coconuts, stones) show only inside firelight or torchlight. Glow sizes up a little (fire 3, 4, 5 tiles; torch 3). All Claude's numbers (TUNE.night). Test: `night_test.py` (13 checks).
- **THOUGHTS, NOT TO BUILD (01:50 to 01:57):** reasons to walk out to the edge of the camp's land, not every day: things to see (a lizard, which Tom liked: "Make a note of that"; snakes to scare you), landmarks (a broken-down hut, an overturned canoe, a large tiki head, a small shipwreck), and the host hiding advantages out there with a note at camp as a clue ("a shipwreck that's to the east"). The item need not lie on the landmark: the clue can name a rock formation or a kind of bush nearby, and "you would have to shake that bush ten times to actually get the idol out of it", set by the host. Tom's worry: players learning to "just shake every bush 10 times" round any landmark. **Knowledge locks** (Tom, 01:57: "put that in the notes"): the industry answer is a lock that only the clue opens, not effort: the hiding place is told by a detail only the clue gives (which bush by what stands beside it, which way you face, what you hold, a count that changes), so searching everything is slow, costly and seen, while knowing is quick. Other tools: decoy landmarks, searches that cost time and can be watched, and the host moving or re-hiding.

### 2026-12-11 02:01 onward, by voice: the next round of building, gone through item by item. DECISIONS, BUILT (02:09 onward)
- Tom: "I want to send another round of building through, so we should probably go through what we have ready to be built and then tighten down certain things."
- **Snails come out 20 to 80 tiles from camp** (was 10 to 60, built 01:50; Claude had offered 30 to 80 to keep them past the firelight). Tom: "How about 20 to 80?" All past the biggest fire's light (5 tiles), inside the flint's 90 to 110.
- **Landmarks: placed by the host, never spawned.** Tom (02:03): "Sure, you can make some stand-in art. but don't make them spawn. We'll just have them placeable by the host. He can choose where to hide them if he wants for now." So: a broken-down hut, an overturned canoe, a tiki head, a small shipwreck (and lizards and snakes to see), as host Items with stand-in pictures; none on the map until the host puts one there.
- **Lizards and snakes show up on their own**, now and then, as life on the island (not host-placed). Tom (02:05): "let's make the lizards skittish so you can't actually catch them ... they'll just like run up to you within grabbing distance, but as soon as you try to grab them, they run away." So a lizard comes close, and darts off the moment you press to grab it; it can never be caught. Snakes (Tom, 02:06: "Yes, that's how I imagine it"): one now and then slides across your path in the bush and away, a small scare, harmless, not catchable.
- **The knowledge-lock hiding tool: this round, built into the hiding places the host already has** (Items, "Hiding places": bush, fern, rock, log, sand mound, each with its search word and how many searches it takes). Tom (02:06): "The knowledge lock hiding tool could probably be built this round. And you should look in the items and you'll actually see that there are hiding places already there ... that's where you could include the hiding system." So (Claude's shape, C): on a hiding place the host can add locks: only at night, only with a certain thing in your hands, only facing a certain way; a search that fails a lock finds nothing (and looks the same as an empty one, so a brute-force search learns nothing); the clue is a note the host writes and hands out, which already exists.
- **Small things in the dark show as a faint silhouette, not bare ground** (replaces the hiding built at 01:50, and the "glint" Claude offered). Tom (02:08): "a faint silhouette of the object that only became clear once it was in light, or like a faint gray outline ... the objects are very obscured, but you could at least tell that there was something there ... it seems a little odd to me if you're walking around and all you see bare ground until the light comes in and then you see a snail ... You don't want it to give away too much." So (Claude's shape, C): outside the light, a small thing on the ground is drawn as a flat dark shape, no colour or detail (you can tell something is there, not what), and only within about 4 tiles of you; further off it is not shown at all. In light it shows as it is.
- **Riding the raft out past the reef: later** (Tom, 02:09: "Raft should be later").
- **The round, settled (waits on "build"):** snails 20 to 80 tiles out; host-placed landmarks (broken-down hut, overturned canoe, tiki head, small shipwreck) with stand-in pictures; lizards and snakes showing up on their own; knowledge locks on the hiding places; silhouettes in the dark within about 4 tiles; the shelter's interior view (decided 2026-12-10).

### 2026-12-11 02:09, typed: "Build". The round BUILT
- Snails 20 to 80 tiles out. Faint dark shapes in the dark within 4 tiles (C). Lizards and snakes on their own (a lizard every 90 to 240 s standing still by day, 1 in 4 a snake, C). Landmarks (ruined hut, overturned canoe, tiki head, shipwreck) as host hiding places, stand-in pictures. Knowledge locks on every hiding place (night, in hand, facing), set on the host's Inside card. The shelter's inside view: {A} at the roofed shelter.
- Conflict to settle: the inside view was decided "room for 14", and later "it fits what it shows". Built as what it shows: 3 beds, one a tile. Room for 14 waits on a bigger shelter.
- Raft past the reef: later (Tom).

### 2026-12-11 03:10, by voice: a cleanup round next. A DECISION, NOT BUILT (waits on "build")
- Claude asked: fix the failing net test and tidy up before anything new? Tom: "Yes, I want to do that."
- Host scenery placing (Tom floated, still open): "it might be good if they could place it anywhere without restriction ... maybe it can go anywhere, except for a place where there's already another placed item." As built, the host can place only on clear ground and never on something already placed (a crate, a fire, a mat or a person), so nothing gets wiped. The canoe under a tree came from the test setting it down directly, not from the host screen.
- **Landmarks: clear ground only** (Tom, 03:12: "All right, let's go clear ground only"). As built: the host can't place them on trees, bushes, water, doorways, mats, people or anything already placed. No change needed.

### 2026-12-11 03:11, by voice: grades back toward the aim. A DECISION, NOT BUILT (waits on "build")
- Tom: "I want those tuned to be closer to our targets." (Now 100 / 87 / 77; the aim is 85 / 75.)
- Run (mixed tribe, ten seasons), every doer point times: x1 gives 100 / 87 / 77; x1.5 gives 100 / 85 / 73; x2 gives 100 / 84 / 70; x3 gives 100 / 83 / 65.
- Claude's pick (C): doer points x1.5 (core lands on 85, casual 2 under). The step is set mostly by the guessed hours each kind is on, so a real test season should settle it.
- Tom (03:14 to 03:17): a snail could pay 1 doer point ("they are easier to find because they're just on land with a torch"), and run the one and a half times again. Run (ten seasons; the snail's point raised along with the rest):
  - snail 1 alone: 100 / 86 / 76. x1.5 alone: 100 / 85 / 73. x1.5 with snail: 100 / 85 / 72. **x1.25 with snail: 100 / 85 / 74.** x1.75 with snail: 100 / 84 / 70.
  - Claude's pick (C): every chore pays a quarter more (fish 1.5 to about 1.9) and a snail pays about 1.25. Closest to 85 / 75.
- Tom asked again (03:19): "So you said instead of one and a half times, you're going one and a quarter more?" Claude: yes, plus the snail point. Not yet confirmed; waits on Tom.

### 2026-12-11 03:18, by voice: tell players what perfect play takes. A THOUGHT
- Tom: tell players ahead of time "the game was designed with about 2 hours of perfect play possible ... that sets the expectation ... somebody might accidentally think they got to grind for four hours." Claude: good practice (respecting player time); say "about", since the 2 hours comes from the simulator, and don't promise 2 hours gets everything (rain, tribe size, the merge).

### 2026-12-11 03:23, by voice: pinch points, one at a time
- **New recipes come from the slack materials** (fronds, pine leaves, stones), not bamboo and twine, which pace the game. Tom: "Yes, that sounds right to me." A DECISION (a rule for new things).
- **Raft saving: leave it as is for now** (Tom, 03:23). If it feels harsh in play, the gentle fix (C): cap what goes into the pot a day, so poles get mended first.
- **A grade check after every build round** (Tom, 03:24: "That sounds right"): the simulator's three grades (mixed tribe, ten seasons) go in each build report beside the tests, so a drift is caught at one point, not five.
- **Night stays a small slice** (Tom, 03:24: "right now I'm only thinking about the snails, really"): snails are the only night-only reward; don't stack more without checking day players.

### 2026-12-11 03:25 to 03:28, by voice: snails as flavour; crabs (A THOUGHT); the drying rack dropped
- Tom on the snails: "there's so many free fish that maybe we can add a little bit of flavor to the game by shifting some of those free fish over to free snails ... I just kind of liked the idea of using ground critters as a replacement for the most basic fish."
- **Crabs (A THOUGHT):** "another tenth of the food supply on little crabs ... tuned the same way to have a net zero effect." Claude: daytime on the shore (low tide), to balance the night snails; snails and crabs together a fifth of the food at most, since fish are the effort lever after the merge.
- **The drying rack: dropped for now** (Tom, 03:28: "I think it might be clutter. Let's drop it for now."). Its job was banking food, but food rarely runs short (hunger comes from being away) and baskets now store food; it cost bamboo and twine. A DECISION, NOT BUILT (on "build": off the BUILD list and the computer players' list; dried fish goes with it).
- Tom (03:28): "I don't think I've ever seen anyone dry food on Survivor. It's always just cooking it." (Another reason to drop the rack.)
- **Crabs: part of the next build** (Tom, 03:28: "do the crabs, make that part of the build"). Claude's shape (C): small shore crabs by day, on sand beside the water, at low tide; picked up singly, cooked like a snail; about a tenth of the food, taken from the free fish and tuned in the simulator to come out even (net zero); a doer point like the snail. The grade check covers the drift.
- **Big tribes (12): later** (Tom, 03:29: "That's an edge case."). When a Prime time season is close: run the simulator at 12 and set the starting gear from it.
- **Doer points: every chore pays a quarter more, and a snail pays a doer point** (Tom, 03:30: "Yes, that is correct on the doer points and those numbers that you gave me"). Fish 1.5 to about 1.9, wood and build 0.15 to about 0.19, torch 0.25 to about 0.31, snail about 1.25 (C). Simulated: 100 / 85 / 74. A DECISION, NOT BUILT (waits on "build").
- **Crabs must be net zero on food** (Tom, 03:31: "make sure that the tuning of their timing and frequency ... is a net zero on the food supply. Even considering this being land."). The check (C): the simulator runs ten seasons with and without crabs; meals eaten and empty bellies must match within 1%, with the land walk counted as time. If crabs add food, the free fish drop by the same amount, as with the snails.

### 2026-12-11 03:33, by voice: a whole host day, a real challenge, a journey. A DECISION, NOT BUILT (being talked through)
- Tom: the timed host walkthrough "shouldn't go in it exactly, but I do want to start getting the host event control system able to run through like a whole day ... one thing that I believe that we're missing that's critical is an actual challenge to simulate. And also having a journey with the journey challenge. Like having each step, having every event with an example and a sequence to click through everything and show every feature what it can do."
- Today: the challenge step says "The challenge games are not built yet. Run it on the call." (events.js); the journey's boat trip is a note, "not built yet". games.js is a starter list ("Tom will plan the real games"); only Four in a row runs in the lab.
- Tom (03:34): "I have two in mind that are fairly simple. So don't just arbitrarily build the challenge, but you can build the wiring and plumbing if that's what needs to happen." So: no challenge game picked by Claude; build the slot a game plugs into (start it for the players at the challenge, collect results, hand the winner to the host's "Announce the result").
- **Tom's first game: the tile hunt, for immunity** (03:35): "an open field and one player with a more zoomed out view where he can see the tiles, and he would be on the Discord call with his whole group, and would be telling everyone where to go, and then they would be walking around trying to pick up the tiles, and ordering them in the right number order, but they would not be able to see the numbers on the tiles." Agrees with 2026-12-07 (the caller on his perch) and 2026-12-09 (camp points can earn a tribe one tile flipped up in the right place, the host's call). Still to hear: the second game.
- **Where the tile hunt is played** (Tom, 03:37: "a challenge location that is like a field ... look up whatever the most common challenge field is"): Mana's **Challenge field**, already on the map (set research: the mapped path from the village ends in it; visitors describe mown arenas with a platform; about 340 by 330 m). The platform is the caller's perch (C).
- **Tom's second game: the journey** (03:37): "the player goes on a journey to whatever island they're supposed to go on ... find the clue buried in the sand ... a bunch of hiding places that are the little sand pile ... maybe a hundred of them ... a certain amount of time to run around and digging through each pile to find the hidden item. And then that'll have the like beware advantage on it." Where: no public source names the journey beach; the set research made its own call on 2026-12-01: **the sandbank east of Mana** ("where a journey ends"). The sand mound is already one of the host's hiding places (C: 100 by hand is too many taps; a "scatter" for the host).

### 2026-12-11 03:38, by voice: passing the mic during an event. BEING TALKED THROUGH
- Tom: "one type of control that I think about that the host is going to need is a way to pass the mic cleanly to each player during an event ... at the beginning of the challenge ... the host always does like a little talk with everybody, and maybe some people can say a few words."
- Earlier (2026-12-04, Final Tribal): Discord's Stage channel already lets the host pick who speaks, so the game builds no mic system; "maybe later: a panel on the host page to hand the mic to a name (would need a Discord bot in the server)". This wish is that panel, for every event, not just Final Tribal.
- **The journey is on the sandbank east of Mana** (Tom, 03:41: "Yes"). No tribe lives there.
- **Piles closer** (Tom, 03:41: "a little closer. Probably like one per square ... Or is that too close? One per chunk. Or block."). One a tile would pave the sand solid (a tile is 1 m). Claude's offer (C): the 100 piles in one patch about 40 by 40 tiles, one every 4 tiles, so about 6 on the screen at once with sand to walk between. Settled (Tom, 03:42: "Yes. That is a good distance").
- **Floor buttons now, wired to Discord later** (Tom, 03:43): "the host shouldn't have to go to Discord to actually do anything. Everything should be on the app for them to use seamlessly. Discord is just like the service that we're using to run the machine." So the host taps a name to give the floor (that player sees it is their turn; everyone sees who has it); a Discord bot later makes the same buttons mute and unmute. **This replaces the 2026-12-04 line "the game builds no mic system".** A DECISION, NOT BUILT.
- **The dig's time: a research pass** (Tom, 03:44: "they could be spending all that time walking in the other direction, but I guess that's the risk you run ... making it the coin flip"). Found: the show's journeys are timed tasks with a cost for failing (one episode: move every bag in time or both lose their vote); risk is the player's choice. Search design: searching turns into busy work unless the player can tell what is done; a timer adds the urgency. Claude's shape (C, not settled): 2 minutes; the journeyer starts in the middle of the patch (no pile is more than about 20 tiles away, so no direction is "wrong" for long); a dug pile flattens, so you never dig one twice. Settled (Tom, 03:45: "Yeah, that sounds good. Let's go for that.").
- **The dig patch has a clear boundary** (Tom, 03:45: "And a clear boundary."). Claude's shape (C): a rope line on stakes round the 40 by 40 patch, stand-in art; no pile outside it.
- **Round order: cleanup first, then the host day** (Tom, 03:47: "Yes, the cleanup being first is the order that I want."). Cleanup: the net test, the drying rack out, crabs, doer points. Host day: challenge plumbing (tile hunt field and perch), the journey dig on the sandbank, floor buttons, a click-through day of every event.
- **The dig's boundary: shells or rope** (Tom, 03:46: "can we make the boundary out of shells? ... Or ... what they would use on the show. I think maybe they use rope ... Can we test?"). A side-by-side test picture (shots/border). **Rope** (Tom, 04:28, typed: "Rope"). Also seen in the test: the sand piles are faint on sand and want a darker outline; the sandbank is still water on the game map and must be drawn.

### 2026-12-11 03:48, typed: "Build". The cleanup round BUILT
- **The net test** was not stale: it caught a real bug. A fish (from a net, a tree, anything that drops) with the sand round it already covered had nowhere to land and was lost. Things now land up to 4 tiles out (was 2).
- **The drying rack is gone**, and dried fish with it (BUILD list, computer players' list, pictures, test).
- **Doer points a quarter more** (fish 1.9, wood and build 0.19, torch 0.31) and **a snail or a crab picked up pays 1.25** (C).
- **Shore crabs:** 0.35 a player come out at low tide, 2 game hours into the day, for 2 hours, on sand right beside the water 5 to 80 tiles from camp; the tide takes those left. Cooked like a snail. Computer players pick them up. Test: `crab_test.py`. (All C.)
- **Net zero (Tom, 03:31):** turning the fish down did nothing (fish are not what limits food: the catch follows what is eaten). What crabs stand in for is the other free land food, the rock grubs. **Rock grubs halved (1 a player a day to 0.5)**; then (ten seasons, mixed tribe) meals 917 to 920 and empty bellies 28.2% to 27.7%. The slice came from grubs, not fish: Tom agreed (05:38, by voice: "Yes, I'm okay with the food coming out of the grubs.").
- **Grades:** 100 / 85 / 73 (aim 85 / 75). The grub cut took casual from 74 to 73.
- **Tile hunt in two stages** (Tom, 05:40, by voice: "everybody bring the tiles to the area, like they had to go out and get them and then bring them back to the team. And they could only start solving once they had all of them. And then that's when the player who could see would start calling."). Claude's offer before it (C): 10 tiles a tribe, a board of 10 slots at the tribe's end. Agrees with the camp-points advantage (2026-12-09: one tile shown in its right slot). The caller works both stages: steers the fetch from the perch, then calls the order (Tom, 05:40: "Yeah, let's have them be involved in both.").
- **Tiles lie in the open, blank** (Tom, 05:41: "Just this blank ones. in the open. And then the caller can try to describe where to go. That's good because I did forget that most players are gonna have a limited view."). Players see only the ground round them; the caller sees the whole field from the perch.
- **10 tiles a tribe, in a roped play area of about 60 by 40 tiles inside the challenge field** (Tom, 05:42: "Yeah, that sounds fine. Ten is fine."). The count a dial. A board of 10 slots at each tribe's end.
- **Each challenge game brings its own host controls** (Tom, 05:43: "that would be part of the game. Like each game we would program to have like the correct controls"). So the plumbing is general (start, finish order, the result to the host); a game adds its own buttons to the host page. The tile hunt's: pick each tribe's caller (the tribe decides on the call, the host taps the name).
- **The journey is "risk your vote" with the dig** (Tom, 05:46: "we'll make the journey work that way"). At the sandbank a note offers the dig: say no and nothing happens; say yes and you have two minutes: find the item and you win an advantage, miss it and you lose your vote at the next Tribal. (Claude set apart the Beware Advantage, a find at camp, from the journey's risk-your-vote, as on the show.)
- **Journeys plug in too** (Tom: "Not all journeys do that though, so I think the journey would also need like a plug and play type system for the event"). Same plumbing as challenges: the journey starts its game; the game brings its own host controls and reports the result.
- **A lost journey gives an item, not a rule** (Tom, 05:47: "aside from just giving that person that advantage that they can't now get rid of or give away ... then you would just know as the host, like that player has that, and then you would skip them in the voting ... or you wouldn't allow them to write on the parchment ... you could make it automated, but I don't know. We need to talk about it more."). So: a "lost vote" the player cannot drop or give away; the host sees it and handles the vote by hand. Automating it: OPEN, to talk about. A win: an advantage note the host writes before the journey; the player carries it (Tom, 05:48: "Correct. That's how I imagine it.").
- **No set order for the demo day** (Tom, 05:50: "all those elements are the right things to have. But you trying to order them is thinking too much about it ... we just need all of those things to be able to be done. And then I can show the host in any order"). So: a demo season with example players where every event (tree mail, challenge with the tile hunt, journey with the dig, Tribal) can be started from the host page at any time, every button working.

### The host-day round, settled (waits on "build")
- Challenge plumbing (start, finish order, the result to the host); each game brings its own host controls.
- The tile hunt: Mana's challenge field, a roped play area about 60 by 40, 10 blank tiles a tribe in the open; fetch, then solve on a board of 10 slots; a caller a tribe on the platform perch (the tribe decides, the host taps the name), seeing the numbers, working both stages; the first tribe in order wins.
- The journey: plug-in too; risk your vote with the dig on the sandbank east of Mana (drawn as land); 100 piles one every 4 tiles in about 40 by 40, a rope boundary, start in the middle, dug piles flatten, 2 minutes; piles drawn darker so they read on sand. Win: a host-written advantage note. Lose: a "lost vote" item that cannot be dropped or given.
- Floor buttons on the host page (a Discord bot later).
- A demo season where every event can be run in any order.

### 2026-12-11 05:51, typed: "Build". The host-day round BUILT
- **Games plug in** (`challenges.js`): each game says where it is played and how it is laid out; its own host controls are its entry in `PLAYCTL` (crew.js); the player's side is `game_play.js`. The plumbing: the host sets it out and starts it from the event; the game reports the finish order (a challenge) or a win or a loss (a journey). A game with no module is played on the call (a Next button).
- **The challenge has a Play stage** (Set up, Bring them in, **Play**, Who won, Send home).
- **The tile hunt:** Set out the field (a roped area of 60 by 40 tiles in Mana's Challenge field; 10 blank tiles a tribe in its colour; a board of 10 slots a tribe along the bottom; a perch a tribe at the top); the host taps each tribe's caller (Go waits for all); Go: callers to the perch, the rest to their board, free on the field. Fetch: A picks up a tile of your tribe; A at an empty slot puts it in. Once all ten are in, the board opens: A swaps the tile in your hands with the one in a slot, or lifts it out. 1 to 10 in order: the host is told, in finish order; Who won takes the first. The caller sees the perch view: the area from above, his tribe's tiles with their numbers, his tribemates, the board below. Computer players fetch and then put the board right a swap at a time (every 6 seconds a tribe, C). Send home clears the field away.
- **The journey** is an event (Who goes, The game, Back to camp; any order). By boat to the sandbank (now drawn: sand, wet sand, lagoon; landing "The sandbank"). The game: the host writes the advantage; Set out the piles (100, one every 4 tiles in a roped 40 by 40, start in the middle); Offer: each journeyer answers RISK MY VOTE or KEEP MY VOTE (computer players by their dials, C); Dig!: a 2:00 clock on the journeyer's screen; A at a pile digs it flat; the one pile with the advantage gives the host's note. The clock runs out with nothing found: a LOST VOTE in the pack (read only: it cannot be put down or given); the host's page marks it. Back to camp: how each came out; the piles cleared.
- **The floor:** under Floor on the Events tab, whoever is gathered at an event (or on the field); a tap gives the floor (their screen: YOUR TURN; everyone else: the name), a second tap takes it back. Discord wiring later.
- **A demo season:** a button beside Begin fills every tribe with computer players (always on), begins, everyone at camp: any event can be shown at once, in any order.
- Tests: `tile_hunt_test.py`, `tile_play_test.py`, `journey_dig_test.py`, `dig_play_test.py`, `floor_test.py`.
- (C) all stand-in pictures; the swap pace; computer players' risk rule. The sand piles now have a darker outline (they were faint on sand).
- **A stone patch never blocks the way** (Tom, 2026-12-11, 06:47, typed: "When I pick up a stone, something is still on the ground blocking my path."). The patch is pebbles drawn on the ground; it was counted as solid, with a stone or without. It is walked over now; A still takes the stone. Test: `firepit_build_test.py`.
- The Play stage ticks itself once they are there when the game has no module of its own (played on the call), so the older flow is one tap shorter, not longer.

### 2026-12-11 07:41, by voice: "Always" as a fourth Schedule choice. A DECISION, NOT BUILT (waits on "build")
- The demo season sets every computer player always on, but the Schedule picker on a player's card offers only Grinder, Regular and Casual, so it cannot be set by hand or set back.
- Tom: "Yes, I would like to have it as an option. Because then you could just plop one player in there and have them always on if you wanted." So: Always, a fourth button on the Schedule row, for any computer player in any season.

### 2026-12-11 07:42 to 07:45, by voice: the host's map: a shoal icon, and tap to inspect. A DECISION, NOT BUILT (waits on "build")
- Tom: "How come the shoals in the host view have little number sixes on them?" (The fish left in each shoal: the host's map shows everything.) He wants "a little fish icon or like a little three wave icon, and then tapping it ... would give me information on it", like tapping a crate or a player; and, of trees: "is that too much data to keep track of all at once? Will that balloon the game?" Claude: no; the game already keeps what each shoal, tree and plant has left (regrowth runs on it); a tap only reads it.
- So: a shoal is a small wave icon that, like the flint and the crates, never shrinks past a least size; the bare number goes. Tap a shoal, a tree or a plant: a small card with what it is, what is left on it, and when it comes back.
- **Only while the host is looking at the map, not walking in it** (Tom, 07:45: "it should only work ... when the host isn't in the map because then when I press roam and then put the host into the map, then tapping needs to just be navigation ... at least for now").
- **The same pop-up card as crates and things on the ground** (Tom, 07:47: "Yes. Great idea."): a title and two lines, no buttons (e.g. "Shoal. 4 of 6 fish left. Full again in about a day.").

### 2026-12-11 07:48 to 07:51, by voice: rain and storm by day and by night. SETTLED: THE RAIN STAYS AS IT IS
- Tom: "I think the storm and the rain need to have day and night modes because it looks like the storm and rain are only in night mode."
- As built: rain has one look at any hour, a blue-grey shade over the whole screen (the storm's is darker and bluer) and pale streaks; it is not tied to the island clock, and at night it is laid on top of the night's dark. The storm's shade is dark and blue enough to read as night by day.
- Claude's offer (C): by day, a lighter and greyer shade (overcast, not dusk; the storm darker but still grey) with the streaks; by night, no extra shade at all (the night is dark already), only the streaks, a little dimmer.
- **Day and Night go on the Events tab** (Tom, 07:49: "Where do I change the time of day? Is that not in yet?" It is in Settings, Schedule, the clock card, the Now row; then: "This should probably be in events, right?"). So: Day and Night under Weather on the Events tab, beside Rain, Storm and Break; the Now row in Settings stays (C) with the day and night hours.
- **The rain stays as it is** (Tom, 07:51: "No, I think it looks good ... I think I figured out the settings. I think just moving the day and night to events would have solved this."). It was night when he turned the rain on. Claude's day and night shades: dropped.

### 2026-12-11 07:53 to 07:54, by voice: fewer full test sweeps. A DECISION (how the work is done)
- Tom: "Are you still running long tests in between every change? ... it's taking a long time." The full sweep (143 tests, about 50 minutes) ran at the end of every build. Tom: "something small where I just say like, you know, add a crab ... we could add a few things and then do a sweep."
- So: each build runs the checks and the tests for what changed, then merges. The full sweep runs once after a few builds or at the end of a session. The report says which was run. (HANDOFF.md.)
- Tom (07:55): after each build Claude makes "a determination like hey I recommend that we do a full test after this session because we have enough things built up". So every build report ends with: sweep due or not, and why. Due when (C): 3 builds since the last one; a shared file was touched; an economy number changed; or before the game is shown to anyone. The count is kept in HANDOFF.md.

### 2026-12-11 07:57 to 07:59, by voice: the host's hands on a game's pieces, not a fixed advantage button. A DECISION, NOT BUILT (waits on "build")
- Claude asked about a "one tile shown" button for the camp-points advantage (2026-12-09). Tom: "instead of giving me a way for ... the advantage to be literal, could you just have the game ... have the option to flip over tiles with my finger during the game". And, of a slip of the finger: "Jeff Probst has to also make sure that he doesn't accidentally say something too early or mess something up ... it's part of the performance of a dungeon master". Put to him (direct tap-to-flip controls in the tile hunt, no fixed advantage button, no confirmations): "exactly".
- So: in the tile hunt the host taps a tile to turn it face up (its number shows to that tribe's players), and taps again to turn it back; any tile, any time, as many as he likes. An advantage is the host using that. No "are you sure". A rule for every game that plugs in: it gives the host hands-on control of its own pieces.
- **Scores never hand out advantages by themselves** (Tom, 08:00: "you don't have to worry necessarily about the tribe scores ... being responsible for like automatically handing out advantages ... every game that we make just think like is this a game we want to have somebody with an advantage yes or no and if it is we'll add that mechanic into the game"). Agrees with 2026-12-09 ("What the points are worth is the host's call each time"; no advantage built into the rules). For each new game: does it want an advantage? If yes, the game has a host control for it.
- **Challenge games are their own wave of work, and plug into the events system** (Tom: "that's going to be a whole nother like wave of development ... they need to be kind of like plug and play into our events system"). As built 2026-12-11: `challenges.js` (where and how it is laid out), `PLAYCTL` (its host controls), `game_play.js` (the player's side), a line in `games.js`. To do for that wave (C): a one-page "how to add a game" in HANDOFF.md.
- **In the tile hunt the host has control of the tiles** (Tom, 08:02: "Yes, for this call out game, the host should be able to have control over the tiles."). So, on the host's map: tap a tile to turn it face up or back; tap a tile and then a slot (or a spot on the field) to move it there; a tile in a slot can be taken back out the same way. No confirmations.

### 2026-12-11 08:03, by voice: the foot of Settings: one small row that never changes size. A DECISION, NOT BUILT (waits on "build")
- Tom, of "that little lower chin part where the begin season button and clear board and all that" in Settings: "That's too big."
- Cause: the Demo season button (built today) went in as a row of its own under Begin (52 px high), so before a season the foot is up to three rows: Clear board, Begin, Demo. Claude's offer (C): Begin and Demo side by side on one row, in halves, at the ordinary button height (as End the season and Clear board already share a row).
- Tom: "I want it a lot smaller to match the one that's on top. And I don't want it to change sizes." "All the buttons can be next to each other and they can be small."
- So (replaces Claude's offer above): the foot is ONE row, the height of the Season / Players row at the top of Settings (36 px; it is 123 px now), its buttons side by side and small: before a season Begin, Demo, and Clear board when there is something to clear; in a season End the season and Clear board. The same height in every state. (Claude had it wrong: Clear board has no password any more; Tom, 08:04: "It just asks for a confirmation tap." The button turns to OK? for four seconds, in place, so the row never grows.)
- Tom (08:04): "Are they all going to be evenly spaced?" Yes: equal shares of the row. Open (C): three fixed slots (Begin or End the season; Demo; Clear board), one that does not apply greyed out, so nothing moves; or only the buttons that apply, stretched to fill.
- **Three fixed slots, equal, never growing** (Tom, 08:05: "Equal spacing fixed. No growing buttons."): Begin or End the season; Demo; Clear board. One that does not apply is greyed out in its place.

### 2026-12-11 08:06, by voice: a new season is 26 days by default. A DECISION, NOT BUILT (waits on "build")
- Tom: "shouldn't the days be by default? Twenty six days." Today a new season's Days is 3 (schedule.js, DEFAULTS, a test length from early on); the economy, the simulator and the season research are all built on 26 (confirmed 2026-12-10). So: Days starts at 26. A season already set up keeps what it has.
- Asked just before: what camps start with. By default nothing ("Tribes start with": Nothing); every camp has its well, a flint rock out at 90 to 110 tiles, and what grows there. The host's Usual list is machete, pot, flint, rice.

### 2026-12-11 08:07 to 08:09, by voice: tribes start with a pot and a machete. A DECISION, NOT BUILT (waits on "build")
- Tom: "Pot and machete though are typically given to new era tribes when they start."
- Our own research (SET_RESEARCH.md, "What a tribe starts with"): one pot, one machete, one flint, no rice; and they are EARNED: the first challenge's winner gets them, the others do a "sweat or savvy" task at camp; a tribe has failed to earn them at all (season 45); a tribe that loses the first immunity gives up its flint till it wins it back (season 41).
- Today "Tribes start with" is Nothing by default. Claude's offer (C): the default becomes pot and machete (the host can still take them off or add to them); the flint stays out, since the game already has a flint rock to find at 90 to 110 tiles and fire is the first thing a tribe earns.
- **Decided** (Tom, 08:09: "we start with the flint rock. So that's already more than what the tribes get. So that's going to be like the flint, and then we'll just start them with the pot and a machete."). The default for "Tribes start with": pot and machete. No flint: the flint rock out past camp is the flint. The host can still change the list.
- **The flint is won** (Tom, 08:09: "winning the flint ... they'll get their flint ... for winning."). The proper flint is a challenge prize, as on the show: the host adds Flint to the challenge's prizes (it is already in the prize list, under Gear, handed over to the winners). Until a tribe wins one, the flint rock out past camp is its only fire. Nothing to build.
- And (Tom, 08:09): "Instead of the losing tribe losing their flint." So our way differs from the show's: nobody starts with a flint and nobody has one taken away; a tribe wins its flint at a challenge and keeps it.
- **Second thoughts (Tom, 08:10), not settled:** "the flint rock is not immediately obvious. And maybe it would be better for each tribe to just have their flint, like the show, and then when they lose it, then that's when they have to learn about the rock." That would be: tribes start with pot, machete AND flint; the tribe that loses immunity gives up its flint (the show's way, SET_RESEARCH: season 41) and wins it back later; the flint rock is what a tribe without its flint falls back on. This would REPLACE the two entries above (no flint to start; a flint is won, never taken). Claude: agrees (a first-day player has fire the obvious way; the rock becomes a consequence to discover). To settle: how the host takes a flint back (it may be in a pack, a crate or on the ground).
- **SETTLED (Tom, 08:11): tribes start with a pot, a machete and a flint.** "the flint rock would still ... no changes about it. I like how it works right now. Every time we start a new game, it just pops in ... I'm just talking about adding the flint to the default gear, which reverses what we had just said earlier, which I'm fine with." So the default for "Tribes start with": pot, machete, flint. The flint rock is unchanged (one a camp, out at 90 to 110 tiles, laid when a season begins). **This REPLACES the two entries above** ("no flint to start" and "a flint is won, never taken away"). A DECISION, NOT BUILT (waits on "build").
- Still open: whether, and how, the losing tribe gives up its flint (Claude's offer, C: a "Take the flint" control for the host at Who won). Tom has not answered; nothing is built for it.
- **Giving up the flint: handled like the torches** (Tom, 08:12: "we could handle it kinda how we handle the torches. Where we have the expectation that the players are going to bring it."). As the torches work (2026-12-04): players are expected to carry theirs to Tribal; one left behind shows on the host's page with a "Bring their torches" button. So for the flint (Claude's reading, C, to confirm): each tribe is expected to bring its flint to the immunity challenge; the losing tribe sets it down there and the host picks it up; a flint left at camp shows on the challenge's page with a "Bring their flint" button, as forgotten torches do. This replaces Claude's "Take the flint" offer. NOT BUILT.
- **Finding the flint through Items, Placed** (Tom, 08:13: "We have a category at the bottom of items called placed. Where all the wells are ... when you click each one, it zooms you over to where it is ... can we use this system to find the flint?"). Today Placed lists only placed things (wells, crates with what is in them, builds, hiding places); a flint lying on the ground or riding in a player's pack is not in it, though the host's page knows both (the ground list; the tribe tools each player carries). Claude's offer (C): Placed also lists each tribe's shared tools (machete, pot, flint, fishing spear) with where each is: in a crate, on the ground, or with a named player; a tap flies the map there (to the crate, the spot, or the player). Then no "Bring their flint" button is needed: the host finds it and deals with it by hand. Not settled.
- **"In play", a kind of its own in Items** (Tom, 08:14: "It wouldn't be placed, but it's in the item section, so ... there could be an in play. And then tap the in play, and ... it's sort of like a sorting system for everything in play, that way you can easily find the flint ... Let me know how this could possibly work."). Claude's shape (C), in the Items thirds (kind | item | details): the kind column gets In play beside Placed; the middle column lists each kind of thing now in the game with how many (Flint 3, Machete 3, Pot 3, Idol 1 ...); tap one and the details column lists each of them and where it is (in a crate, on the ground, with a named player), a tap on a line flying the map there. To start: the tribes' shared tools and the advantages (idols, advantages, notes), the things a host hunts for; food and materials left out so the list stays short. This replaces "extend Placed". Not settled.
- **In play: yes, and the host can look in any backpack** (Tom, 08:16: "I'm thinking yes ... the host and the crew are supposed to have access to everything, including the players' backpacks ... would it be possible to also have, like, players' backpacks to be able to look at them?"). What the host's page knows today: a computer player's whole pack; a real player's shared tools (sent with where they stand), what the host himself gave them, and the whole pack only once it is set down on the ground. A real player's carried pack is not sent. So (Claude's shape, C): each player's game also tells the host what is in the pack and the hands as it changes (a short list, as the set-down pack already sends); the player's card on the host's page shows it (hands, the nine squares, the pockets), read only; In play reads the same lists, so "with PLAYER 8" is always true. Agrees with "the host's map shows everything". Not settled in detail; NOT BUILT.
- Tom (08:16): "Or would that be better in the players section? ... Or the tribe section." Claude's answer (C): two questions, two places, one list underneath. "What does this player have?" is asked of a player: the backpack goes on the one player card in the Tribes tab (there is one card a player: 2026-12-03, "I don't want a redundant card"). "Where is the flint?" is asked of a thing: In play, in Items. A line in In play that says "with PLAYER 8" opens that same card. Not settled.
- Tom (08:18): on a player in Tribes, the Item button goes to Items with a line "PLAYER 3, empty" and a backpack icon: "do you think this system already exists?" Half of it: that line is the place to show a pack, and the way to put a thing INTO one (2026-12-03). But what it shows is only a count of what the HOST has given that player (season.packs: it goes up on a give and never down); it is not what is in the pack. It says "empty" for a player whose pack is full of what they found. So the display is there to be reused; the true contents still have to be sent by each player's game. (C)

### 2026-12-11 08:20, by voice: the backpack view belongs in Tribes; and a comb through the host's screens. BEING TALKED THROUGH
- Tom: yes to reusing the backpack line with the pack's true contents. And: "when I'm in tribes and I press items, it takes me to the ... items tab, but it says player 3 empty with cancel ... I just don't like this view. I think this whole view would be better if you're in tribes and then you go to the backpack and ... that was just a view in the tribe area ... I can understand why ... going straight to the items section because that's where you would be giving items out ... but I feel like there's an overlap ... I don't know if there's ... some kind of litmus test ... to track my interfaces and where they all lead, to try to comb it ... imagine you running fingers through hair ... trying to get the chunks straightened out."
- Claude's names for it: the Items tab in "give" state is a MODE (the same screen meaning something else, with a Cancel to get out); jumping tabs to finish a job is a CONTEXT SWITCH; how the screens are sorted is the INFORMATION ARCHITECTURE; the comb is a NAVIGATION MAP with a heuristic review.
- Claude's offer (C), not settled: (1) the backpack is a view inside the player's card in Tribes (what they hold, read only), with one Give button there that opens the item picker over it, so the host never leaves Tribes; (2) a map of every host screen and where each button leads, made by walking the real page, with every tab jump, mode and doubled-up job marked, for Tom to read before anything is moved.
- **The backpack view first; the comb later, one by one** (Tom, 08:21: "No, let's do the backpack view because I think everything is pretty well sorted ... catch them one by one, and then at some point we can do a sweep ... sort out how it interacts with the items so that we don't have this doubled up situation"). The map of the host's screens: not now.
- What is doubled today (read from crew.js): giving has two roads. (a) Tribes, a player, Item: jumps to the Items tab in a give state ("PLAYER 3, empty", Cancel) where every item tapped goes into that pack. (b) Items, an item, "Into a backpack", then pick the player. Seeing a pack has no road at all.
- Claude's shape (C), not settled: SEEING lives in Tribes, GIVING lives in Items. (1) On a player's card in Tribes the Item button becomes Backpack: a view in the Tribes panel of what they truly hold (hands, the nine squares, pockets, finds such as an advantage or a LOST VOTE). (2) Road (a) and its give state go: no "PLAYER 3, empty", no Cancel. (3) Giving is road (b) only. (4) So the host is not stranded, the Backpack view has a Give button that opens Items with that player already chosen for "Into a backpack", and after the give a "Back to PLAYER 3" button returns to the view, which now shows the thing.
- Tom (08:22), of how Move was sorted out before: "we had a move tab ... if you were in the tribes area, you could select a player there and then hit move and then it would send you to the ... move tab with ... a different view so we changed that so that move actually is just sort of like a function that ... you can ... access ... from the tribe area". So Move is the pattern: a job done on a player is a function inside Tribes, with no tab of its own to be thrown into.
- Claude's shape redone on that pattern (C, replaces points 3 and 4 above; not settled): giving to a player is a function of the Backpack view in Tribes. Give opens the item picker in place, in the Tribes panel (kind, then item); a tap puts the thing in the pack and the view shows it; the host never leaves Tribes. The Items tab is then only for putting things on the map; its "Into a backpack" button goes, so giving has one road.
- Tom (08:22): "we might need to rethink that too a little bit to make this work a little better" (Move). As built: a player's card in Tribes has four buttons, Message, Move, Item, Call. Message opens in the card. Move opens a sheet over Tribes (pick where, send). Item is the only one that leaves the tab. Open: what Tom wants changed about Move.
- **Move stays as it is; and why Items is different** (Tom, 08:25): "for the time being, I wouldn't change anything about move." Move went into Tribes because "really, it's moving players ... I'm basically having two lists of players ... move is just kind of like another function within tribe. Because it's all about moving people. Items are a little different ... items require me to deal with ... the players, and also the map environment. So I need to be able to ... scroll my catalogs of all the items ... in items I have the ability to put it into a player's pack just directly from item because that's like my item catalog where I have robust ability to do anything with it from there."
- The rule under it (Claude's wording, C): each list lives once. The players are listed in Tribes; the items are listed in Items. A second item picker inside Tribes would be the two-lists mistake again, so Claude's "picker in place" shape above is withdrawn.
- Claude's shape now (C, not settled): (1) Tribes, a player, Backpack (was Item): a view in Tribes of what they truly hold; seeing only. (2) Giving stays in Items, as Tom describes: an item, "Into a backpack", pick the player. (3) The road from Tribes into the Items tab's give state ("PLAYER 3, empty", Cancel) goes: that was the doubled-up one.
- **The Items tab stays as it is** (Tom, 08:26: "I don't think you have to rework the items tab too much ... I like how it is ... the three columns ... kind and then the item and then the details where you can hide it in a bush ... how many shakes, only when, only holding, only facing ... and then I can put it on the map or into a backpack ... I like that flow").
- **The Backpack is in the player's card in Tribes** (Tom, 08:27): "I could open up the player and then it goes to their little player card. And then instead of item, it said backpack. And then ... pressing that went into a backpack view just right in that little card ... It doesn't even have to be the view of their backpack. It could just be the list of the items in their backpack. And then from there I can like delete that item out or I could like give it to someone else or something ... somewhat related to the items tab, but fairly distinct."
- So (settled in outline; details C): on a player's card the Item button becomes Backpack; it opens, inside the card, the list of what that player truly holds (hands, pack, pockets, finds); on a thing in the list the host can take it out (it is gone from the pack) or give it to another player (picked from the tribes' own lists). The jump from Tribes into the Items tab's give state goes with the old Item button. Giving a new thing is still done from Items ("Into a backpack"). This is also how a host takes a flint back, or finds who carries it: no "Take the flint" or "Bring their flint" button is needed. Needs: each player's game telling the host what it holds, and obeying "take this out". NOT BUILT (waits on "build").
- **Taken out means into the host's own backpack** (Tom, 08:28: "Maybe taken out means transferred to the host's backpack."). Claude: agrees; nothing is destroyed by a slip, the host holds what he took (a flint, an idol) and gives it on from there, as the show's host does; the host's sprite already has a backpack (it shows on his own card when he is in the game). C: the host's pack has no nine-square limit; his own Backpack list has the same "give to a player" on each thing. NOT BUILT (waits on "build").
- Tom (08:28): from his own backpack "the host could delete it and add another one if he wants".
- **In play is in** (Tom, 08:29: "what about if the flint is just on the map or in a crate somewhere? Then the host needs a way to get it. So just to make sure that we're still on the same page with in the items tab adding the in play"). Settled as shaped at 08:14: Items gets a kind In play beside Placed; the middle column lists each kind of thing now in the game with a count (to start: the tribes' shared tools and the advantages, notes and lost votes); the details column lists each one and where it is (in a crate, on the ground, with a named player); a tap on a line flies the map there, and a line that says "with PLAYER 8" opens that player's card at the Backpack. C, so the host can get it wherever it is: each line has Take, which puts the thing in the host's backpack whether it lay on the ground, in a crate or in a pack. NOT BUILT (waits on "build").
- **In play, in doubt again (Tom, 08:30), not settled:** "we don't need to say in play because placed already covers that, doesn't it? It has the crates and it shows the stuff inside the crates ... what about baskets ... could a flint be hidden in a basket? ... placed is only placed by the host"; and: "other gear like fishing gear if the host ... put gear in their backpack that's not placed so I don't know if it would show up here".
- What is so (read from crew.js and catalog.js): Placed lists EVERY thing standing on the map, not only the host's: crates and sacks with what is in them, and what players built or set down (a woven basket too, with its contents; a basket and a sack take food only, so a flint cannot be in one). Placed does NOT list: a thing lying loose on the ground (it shows on the map and can be tapped there, but is not in any list), and anything in a backpack, whoever put it there (gear the host gave is in the pack, so not in Placed). The Backpack list (decided 08:27) covers packs, one player at a time.
- So what In play would add over Placed plus Backpack is: loose things on the ground in a list, and one list across all the packs. Claude's offer (C): no new kind; Placed also lists loose things lying on the ground (not what the island lays: snails, crabs, the flint rock); and in Tribes each player's row shows a small mark for a tribe tool they carry, so the host sees who has the flint without opening eighteen packs.
- **SETTLED (Tom, 08:32): Placed is renamed In play, and it lists everything.** "let's just change the name to in play that makes more sense in my brain and I still think ... everything that is in people's backpacks should be listed here ... It can say where it exists in the details, right?" So one kind in Items, In play (no second kind): what stands on the map (as Placed lists today), what lies loose on the ground, and what is in every backpack; the details say where each is (in a crate, on the ground, with a named player), and a tap flies the map there or opens that player's Backpack. This replaces Claude's "tool mark on a player's row". Take on a line (into the host's backpack) stands. To settle (C): how the list stays short with eighteen packs of food and materials in it. NOT BUILT (waits on "build").
- **In play: grouped by kind, with its controls** (Tom, 08:32: "Yeah, perfect. It should be like that. And then ... there should be the controls in there to remove it and all that stuff."). The middle column is one line a kind with a count (Flint 3, Fish 41), gear and advantages first, food and materials below (C); the details list each one and where it is. On each: go to it (the map flies there, or the player's Backpack opens), Take (into the host's backpack), Remove (gone). A placed thing keeps the controls it has in Placed today (what is in it, move it, remove it).
- **The Backpack view in Tribes is for viewing only** (Tom, 08:33: "the backpack view can be just for viewing, right?"). This changes 08:27 (take out or give on from the Backpack list): the controls have one home, In play. So the Backpack in a player's card is a list to read; to act on a thing the host goes to In play. C: so nothing is lost by that, an In play line also has "Give to" (pick a player), which is how the host hands on what is in his own backpack (his things are in In play too, as "with the host").
- **In play has four controls on each thing** (Tom, 08:35: "Yes. Let's add that. That sounds good."): Go to it; Take (into the host's backpack); Remove (gone); Give to (pick a player: into their pack). The host's own things are listed "with the host", so Give to is how he hands a flint back. A DECISION, NOT BUILT (waits on "build").

### 2026-12-11 08:36, by voice: a player with no vote still walks up to the booth. A DECISION in outline, NOT BUILT (waits on "build")
- Tom: "someone who loses their vote still gets up and pretends like they're going to go vote. So you still need to have the ability as the host to send the player up there ... have them walk up there, pause, ... but then you have to make sure that they aren't able to vote. So there needs to be ... an extra control to be able to ... have a player come up without a vote."
- So this settles the open question of 05:47 (automating the lost vote): the host stays in control, with one control more. Claude's shape (C): in the Tribal vote list each player's row has a "no vote" switch the host can turn on or off; one carrying a LOST VOTE comes with it on. Sent to the booth, that player walks up and stands there the same length of time as anyone; on their own screen the parchment cannot be written on; they walk back. To everyone else it looks like any other vote. Their vote is not in the count, and "everyone has voted" does not wait on it.
- **The player ends it** (Tom, 08:38: "The players will do it ... a person who walks up there to lose their vote would still see all the same stuff, but instead of having the option to vote, it would be like a button that says, 'Sit back down,' or 'Go back'"). So at the booth the player with no vote sees what every voter sees, but where a voter casts the vote there is one button, GO BACK (C: Claude's word of his two); pressing it walks them back to their seat. No fixed time.
- Tom, a second way (08:38): "or maybe a message that pops up that says, 'You have no vote,' or 'You lost your vote.' And then they have to press OK, and then they go sit back down." Claude's pick of the two (C): the message. It says why (a GO BACK button alone could puzzle a player who forgot), it is the game's own message box, and the player still chooses when to press, so the pause is theirs. Words (C): YOU HAVE NO VOTE. Not settled between the two.
- **SETTLED: the message** (Tom, 08:39: "Yeah, that's the one I want."). At the booth the player with no vote gets the game's message box, YOU HAVE NO VOTE; they press OK when they choose; then they walk back to their seat. The GO BACK button is dropped. NOT BUILT (waits on "build").

### 2026-12-11 08:39, by voice: how many the shelter's inside holds. BEING TALKED THROUGH
- Claude asked: keep 3 beds, or 14? Tom: "Doesn't it only need to hold 12?"
- What the log says (2026-12-10, 01:05 to 01:10): "fits what it shows" was said of the PLATFORM (no roof: the mats show). Of the roofed shelter Tom said the opposite: "you can fake the size being bigger"; "a footprint that only can hold, let's say, 8, or 10, and then having an inside view of it, that can be 14"; a dial; "a merged camp is 11 to 14". So there was no conflict: Claude misread it on 2026-12-11 when it built the inside view with 3 beds and called 14 "a bigger shelter later". The inside view was meant to hold more than the three tiles outside.
- On 12: the season's shape (2026-12-10, 01:52): all on one beach on day 12 with 13 left, 12 after that night's vote. So a merged camp sleeps 13 at most, for the nights before its first Tribal, then 12 and fewer. 12 falls one short for those nights; 13 covers every night; the number is a dial either way.
- Tom (08:39): "Or you're talking about for the merge?" Yes: the 14 was for the merged camp. Then (08:41): "It's a tough decision because visually the shelters don't have walls, right? It's just a platform and a roof is all we have."
- So: three tiles of platform under a frond roof, no walls (walls: held back). His own answer to this on 2026-12-10: under a roof "you won't be able to see the mats ... you can fake the size being bigger". Claude's read (C), not settled: seen from above the roof covers what is under it, so the trick holds if nobody lying under the roof is drawn on the map (they are seen only in the inside view, where each has a bed); what would give it away is thirteen sprites stacked on three tiles. The other ways: the shelter is lengthened a section at a time, three beds a section (true to what it shows, but it costs materials and ground); or it stays at three and a merged camp builds more than one.

### 2026-12-11 08:43, by voice: walls for the shelter. BEING TALKED THROUGH
- Tom: "let's add walls. Let's just make walls ... one of the building parts of it ... should the walls break with the rain, or should that still just be the roof? I feel like that should still be the roof ... a platform, and then walls, and then a roof, and then maybe the walls have to go first before the roof, and the walls don't have to cost that much, and they can be built with ... our surplus material."
- What was decided before (2026-12-10): the ladder builds up from the base, "the platform, then the shelter on it, then walls" (walls third); walls "add screw pine leaves"; held back, "whose job would be standing up to a storm"; the tiers sleep 3, 6, 8 (C). **A change of order to flag:** Tom now puts walls second and the roof third.
- The surplus materials (the economy page, 2026-12-10): screw pine leaves (13% used), stones (14%), fronds (43%). Sticks are not surplus (80%). Bamboo and twine are the tight ones.
- Claude's shape (C), not settled: WALLS, on the platform, of screw pine leaves and fronds woven (numbers from the simulator on build), 1 camp point; the ROOF then goes on the walled platform (its price as now). Only the roof wears in rain (Tom). With walls and a roof nobody can see in, so the inside view holds the merged camp (13, a dial) honestly; a platform, walled or not, without a roof holds the 3 it shows.
- **Walls are made of fronds** (Tom, 08:43: "Let's do fronds for the walls."). This changes 2026-12-10's "walls ... add screw pine leaves". To check on build (C): fronds are 43% used and are also the platform (30), the roof (60) and the roof's mending, so the wall's price is set with the simulator so the roof is not starved; a first number: 20 fronds, 1 camp point.
- Tom (08:43): "And then we can have more of like a little hut." So the finished shelter (platform, frond walls, frond roof) reads as a small hut: closed in, which is what lets its inside hold more than its three tiles. Stand-in picture on build; the art direction's 45-degree hut look comes with the art pass.
- Tom (08:43): "that's a good spot for people to be able to lay their mat down and then you could leave your mat in there and then come back in and your mat is there. Or you could set your backpack down at your mat and then it'll still be there ... if someone didn't ... go through it." An idea to consider, not built.
  - What is so now: the inside view already shows whose mat lies on each bed, and a backpack can be set down anywhere and lies there in every player's game.
  - **To flag against 2026-12-04:** a backpack set down is LOOK ONLY (Tom: "somebody could come up to it and look in it. But they wouldn't be able to relocate it. Or take something out of it"). So "go through it" means look, not take, unless Tom changes that.
  - Claude's shape (C), not settled: each bed in the hut is a player's spot: their mat stays on it while they are away, and a backpack set down inside lies at their mat and shows in the inside view; anyone inside can look in it (look only).
- **Look only stands inside the hut** (Tom, 08:45: "Yeah, it does. That's why I was saying someone could look in it. And not move it."). No change to 2026-12-04: a backpack set down in the hut can be looked in, never moved and nothing taken out.
- Tom (08:46), on walls second, 20 fronds, the hut holds 13: "I believe so, but what happens if a tribe makes their platform and then tries to put a roof on it without putting up walls?"
  - Claude's answer (C), not settled: with a strict order the roof is not on the BUILD list until the walls are up; at a bare platform the list offers WALLS only. One path, no message needed. The other way: the roof may go on first (an open shelter: dry, holds the 3 it shows) and walls later make it the hut. Claude's pick: the strict order, since walls are cheap and it keeps the one upgrade rule.
- **The strict order, and the BUILD list shows one step at a time** (Tom, 08:47: "that's kind of cool, right? ... all they see is platform, sleeping platform. So then they build it. And then they see walls and then they can build that. And then they'll see roof. So they don't see all three at once."). NOT BUILT.
  - What is so now (read from data.js and catalog.js): the BUILD list shows SHELTER ROOF from the start; it can only be placed on a platform. So this is a change: WALLS shows once the tribe has a platform standing, ROOF once it has a walled one.
  - Claude's working-out (C): "the tribe has one" is read from what stands at its camp, so every tribemate sees the same list. A storm that takes the roof leaves the walled platform, so ROOF is on the list again. The rest of the list (mat, chair, baskets, fire) is unchanged.
- Tom (08:48), on the roof on a bare platform: "No, I don't like that." So the strict order stands. Then: "How about the storm breaks the walls too?" BEING TALKED THROUGH.
  - What is so now (RULES, Weather, 2026-12-10): rain and storm WEAR the roof (rain a step every 6 hours, storm every 3; 6 fronds mend a step). The host's BREAK button is what breaks things: chair, bench, the shelter's roof; the platform stays; a broken thing goes back for half its price.
  - Claude's read (C), not settled: this fits Break, not wear. Walls get `storm: true`: Break takes the roof and the walls, the platform stays; walls go back for half (10 fronds), then the roof for half (30 fronds, 15 twine, 10 bamboo), in the strict order. Rain and a storm's wear still touch only the roof (Tom, 08:43). It opposes Claude's unanswered suggestion of 2026-12-10 (walls help a shelter stand up to a storm), which was never decided.
- **Break takes the walls too; wear is still only the roof** (Tom, 08:49: "I'm talking about the break button ... not the rain. Just like how rain and the storm doesn't inherently break the chairs, but then you press break and then they break. So the roof would naturally wear over just the rain because we built that mechanic. But the walls, if I press break, would break just like the chairs would. And maybe the only thing left standing would be the platform because it's low."). NOT BUILT.
  - So: walls are `storm: true`. Break takes the roof and the walls; the platform stays. Rebuilt in the strict order at half price (the standing rule, `TUNE.storm.repair`): walls 10 fronds (C), then the roof.
- Tom (08:50): "what happens to all the items that are in a room that can sleep 13, but then it breaks and can only sleep three? ... Should it just all pile like ... a loot explosion, and just everything take the nearest available square?" BEING TALKED THROUGH.
  - Claude's shape (C), not settled: yes, a spill, with the rule the game already has for a thing that needs a place (`landing()`, the nearest free square, rings 1 to 4). The first three mats stay on the platform's three tiles (it holds the 3 it shows); every other mat and every backpack inside lands on the nearest free square around the platform. Nothing is lost; packs stay look only; a mat is still its owner's. Anyone lying inside is stood up beside it. Rebuilt, nothing moves back by itself: players carry their things in again.
- **When the hut breaks, everything spills out** (Tom, 08:50: "Let's have everything spill out." And: "something would have to happen to players too."). NOT BUILT. Every mat and every backpack inside lands on the nearest free square around the platform (the game's own landing rule); the platform is left bare. Anyone lying inside is stood up beside it (C). Nothing is lost; packs stay look only; a mat is its owner's. After the rebuild nothing moves back by itself (C).

### 2026-12-11 08:52, by voice: a "how to add a game" sheet
- Tom: "You can make that sheet, but I have a feeling that we're gonna figure out that it's not gonna cover enough, and or covering the wrong things, and we're gonna need to change it. So keep that in mind."
- Written in `HANDOFF.md` as a first draft that says so, with the rule that whoever finds a gap fixes the sheet in the same branch.

### 2026-12-11 08:53, by voice: two builds
- Claude's pick: the small things first, the hut second with its own economy check. Tom: "Yes. Two builds sounds good to me. If that's what sounds good to you."
- Build 1 (on "build"): Day and Night on Events; the shoal icon; tap to inspect; Always on the Schedule picker; the host's hands on the tiles; the Settings foot; 26 days; pot, machete and flint by default (the grade check); Backpack on the player card; In play; no vote at Tribal.
- Build 2: the hut (walls, the order shown a step at a time, 13 inside, Break and the spill, mats and backpacks left inside), with the simulator setting the wall's price.
- **One full sweep, after build 2** (Tom, 08:53: "the first build, just do local checks, and then ... after you finish the second build, then do the full check."). Build 1: the four checks, the tests for what changed, and the simulator's grade check (minutes, not the sweep) since the default gear is an economy input. Build 2: the same, then the full sweep.

### 2026-12-11 08:54, by voice: the merge, the move
- Claude asked: at the merge, do players walk to the new beach themselves, or does the host move them all at once? Tom: "The host moves them." NOT BUILT.
- What is so now: the host has Move on a player's card, one player at a time. Open (C): one button that moves a whole tribe; which beach the merged tribe lives on; what becomes of the camp left behind.
- Tom (08:54): "because it might be like on a different island. So the host will move them just like how he moves them everywhere. I guess that would be an event."
- **So the move is part of the Merge event.** What is so now (read from events.js): a Merge event exists with one stage and one button, "Drop your buffs" (the title card). Nothing moves anyone or makes one tribe.
- Claude's shape (C), not settled, in the pattern of the other events: Merge gets stages: Bring them in (the buttons the challenge uses), Drop your buffs (as now), then To the new camp: the host picks a landing from the list he already has (any island) and sends everyone there, the way "Send them home" works. It fits "the map never changes": the island is already on the map, the host only chooses it.
- **Correction** (Tom, 08:55: "There's a way to move a whole tribe ... There's already checkbox to select each tribe."). He is right: each tribe's header in Tribes has a tick that picks the whole tribe to move (crew.js, "the tribe's tick"; his words of an earlier day: "check the box, like move this tribe"). Claude's "open: one button that moves a whole tribe" above was wrong; nothing new is needed for the move. At the merge: tick the tribes, pick the landing, move them.
- Tom (08:55), on the Merge event: "there's gonna have to be ... another thing in the little timeline there for handing out new buffs, which is usually random ... in the new era a lot of times they cut and everyone just has their new buff, but in this game it might be kind of fun to have like a little, not a mini game, but like an event where people can open their buffs." An idea to consider, not built.
  - **What he already decided (2026-12-03 and 2026-12-04), which this matches:** at a SWAP everyone draws a wrapped buff and "they get to see their character unwrap ... a buff" on their own screen; buffs are real items ("they have to actually drop their buffs. And then the host will pick up all the buffs and delete them"); the merge is a setting, classic or earn the merge; in classic the players name the tribe and paint the flag.
  - To flag: the random part belongs to a swap (which tribe you land on). At a merge every buff is the same, so opening one is a reveal with no surprise in it, unless the merge colour is kept secret until they open.
  - Claude's shape (C), not settled: one "Hand out buffs" stage, the same in Swap and Merge: the host gives the wrapped buffs, each player opens theirs with A on their own screen, and the stage ticks itself when all are open.
- Tom (08:56): "I was mixing up the swaps and the merge, but the point still stands that the timeline works." So: a "Hand out buffs" stage in the Swap and the Merge timelines. NOT BUILT.
- **The merge colour is a secret until the buffs are opened** (Tom, 08:57: "Yeah, it'll stay a secret, and then they'll know what tribe they're all, what camp they're all going to."). So the order in Merge: Bring them in, Drop your buffs, Hand out buffs (opened: the colour is seen), then To the new camp. Still open: who names the merged tribe and when (2026-12-04, classic: "the players name the tribe and paint the flag").
- **The players name the merged tribe; the host types it in** (Tom, 08:58: "for the ORG games, the players pretty much always come up with their own tribe name, and they usually come up with something silly because it's ... fun that way, and they'll just communicate with each other and then they'll let the host know."). NOT BUILT. No naming screen for the players: they agree among themselves and tell the host. Claude's working-out (C): the merged tribe starts with a stand-in name (MERGED) so nothing waits on it, and the host renames it whenever they tell him, in the tribe's name box he already has.
- **Held back, an option for later** (Tom, 08:58): "maybe at some point we can make an event for that, where the host can send everybody a ballot in their backpack, and ... make a whole big deal about it, but I think for now, let's just leave it as it is." Naming stays: the players tell the host, he types it in.
- **The merge is build 3, after the hut** (Tom, 08:59: "Let's put it after the hut."). So the one full sweep moves to the end of build 3 (C, following his "one massive check after you do everything"); builds 1 and 2 run the checks, the tests for what changed, and the grade check.
  - To flag (C): "Hand out buffs" rests on buffs being real items (decided 2026-12-04, not built), so build 3 carries that too: the buff as an item, dropping it, the host collecting them, the wrapped buff and opening it.
- **Each build goes live as it is finished, before the long check** (Tom, 09:00: "deploy each one as you go, and before you run the check, so that way while you're running the check, I can at least play it on my side."). Claude's reading (C): the four checks and the tests for what changed are minutes and still run before the merge, so what he plays is not broken; the full sweep runs after the build is live, and anything it finds is repaired in a follow-up.

### 2026-12-11 09:01, by voice: a mat and a pillow are their owner's
- Claude asked whether mats and backpacks staying in the hut should go into build 2. Tom: "Well, right now, as it is, our mats, something that another player can pick up. That's yours. A mat and a pillow."
- Claude's reading: a mat and a pillow belong to their owner and nobody else picks them up. What is so now (read from data.js): that is how the mat is built: it has its own place on the pack, only its owner lays or moves it (`matAt`, `crew.mats`), and no other player's A lifts it. The pillow is not built.
- **This answers the question left open on 2026-12-04** ("On 3 December he decided a pillow, a mat and anything else in a backpack set down can be stolen ... Does that stand?"): it does not stand for the mat and the pillow. With the backpack look only, nothing of a player's is stolen.
- **CORRECTION, Claude misread him** (Tom, 09:02: "No, I think that a mat and a pillow could be stolen. I think that's why I said it, and then we just crossed wires and it never got through."). So 3 December stands: **a mat and a pillow can be stolen.** His 09:01 line was a question about how it is built now, not a new rule. The reading and the "this answers" line above are wrong and are withdrawn.
  - What is so now (read from data.js): the mat is NOT built that way: only its owner can lay or move it. So this is a change to build. The pillow is not built.
  - To flag (2026-12-04, after the prize research): the show's rule protects everything a player owns; Tom took it for idols and advantages ("we got to change that") and made the backpack look only. A mat and a pillow that can be taken is his own rule, on purpose, and it only bites when they are out of the backpack: a mat laid out, a pillow on it.
  - Open (C): how a taken mat works with "one a player" and "asleep on your own mat"; whether a mat inside the hut can be taken too.
- **A stolen mat is the thief's to sleep on; the victim weaves a new one** (Tom, 09:04, asked just that: "Of course."). NOT BUILT. So a mat is a thing that changes hands: whoever holds it lays it and sleeps on it. "One a player" stays (C): a player with a mat cannot take a second; taken, it goes onto the taker's pack in the mat's own place.
- **A stolen pillow is the thief's to use as well** (Tom, 09:04). NOT BUILT (the pillow itself is not built). Checked on the web the same minute (Tom asked whether the show gives players mats): it does not; players sleep on bamboo, and blankets and pillows come only as rewards. So a woven mat a player makes and a real pillow won as a reward match the show.
- Tom (09:04): "what's funny about pillows is that they are comfort item, and ... I believe there's not enough when they give them to the players. So they're gonna have to decide who gets it, and that'll be fun." A thought, not built.
  - How it fits what is decided (C): this is the REAL pillow (a reward; mat + real pillow 0.5 an hour). The host already chooses what goes in a reward crate and how many, so "fewer pillows than players" needs no rule of its own: he puts in fewer. The WOVEN pillow (2 pine leaves, 0.375) anyone can make, so it is not scarce. With pillows stealable, who ends up with one stays a live question at camp.
- **A player can end up with more than one mat** (Tom, 09:05, against Claude's "one a player still"): "they could have a mat on the ground, and then they can put one in their backpack, and then just use the one on the ground ... that they stole." So Claude's (C) is withdrawn: a thief who has a mat can still take another. NOT BUILT.
  - What is so now: the mat has its own place on the pack (not one of the nine squares), and MAT is off the weave list while you have one.
  - Claude's working-out (C), not settled: a mat becomes a thing like any other: a laid mat can be picked up by anyone; your first rides in the mat's own place, any more take a backpack square; you sleep on whichever laid mat you lie down on. Weaving stays as it is (only while you hold none), so the extra mats in a camp are only ever stolen ones.
- **Lie on any laid mat** (Tom, 09:05: "if there's 3 mats ... on the platform, because somebody didn't put it back in their backpack, they could just lay on that ... with their [own] in their backpack, and then that leaves somebody without a mat. Which is funny."). So a mat left laid is anyone's to lie on, first come, and its weaver can be the one left without. This replaces "asleep ... on your own mat": asleep on a mat, whoever wove it. NOT BUILT.
- **One mat carried, no more** (Tom, 09:06, against Claude's "any extra one takes a backpack square"): "Just not in the backpack, though. They can't have 2 mats in their backpack because there's only 1 mat slot." So Claude's (C) is withdrawn. A player carries one mat, in the mat's own place; any other mat is one lying laid somewhere. A thief takes a laid mat only with the mat's place empty (their own laid out, or none). NOT BUILT.
  - Open (C): once a laid mat is anyone's, the game no longer knows whose it is, so "MAT is off the weave list while you have one" needs a new test. The plain one: you can weave whenever your mat's place is empty. That lets a player lay one and weave another, 3 pine leaves each (leaves are 13% used).
- Tom (09:06), finishing the thought: "Or in a player's hand because they pick it up." So a laid mat is picked up like any other thing: into the HANDS. From the hands it goes to the mat's place if that is empty, or is laid, or stays held. So the most a player has on them is one in the mat's place and one in the hands; never two in the backpack.
- **The mat stays 3 pine leaves; weave one whenever the mat's place is empty** (Tom, 09:07, told the price and that mats could pile up: "Yeah. That sounds fine to me. We shouldn't mess with the economy yet."). NOT BUILT (the weave test changes; the price does not).
- Tom (09:08): "isn't it building? Like, don't you build a mat so you would ... build it on the ground, right? And just put the resources into it. So maybe it's fine if you build a mat while you have one. ... I guess it's mat farming, but it's harmless, right? You're not getting points from doing it." BEING TALKED THROUGH.
  - What is so now (RULES, catalog.js): not quite. A mat is on the BUILD list but is WOVEN: 3 pine leaves, made at once and onto the pack, no marker and no filling. It is hidden while you have one. He is right about points: the mat has none of its own (`CRAFTS.mat` has no `pts`); it only pays the one player asleep on it.
  - Claude's read (C): harmless, yes. Leaves are 13% used, a mat is walked over (it blocks nothing), and a second mat earns nobody anything. The plain build: MAT is always on the list; woven, it goes to the mat's place if that is empty, and otherwise is set down in front of you, the way a woven basket is. This replaces "only while the mat's place is empty" of a minute ago.
- Tom (09:09): "it doesn't make sense to me why it wouldn't be under build. Is making a net under build? Or is that under weave also?" Answer (read from catalog.js and data.js): there is ONE list, BUILD, and no weave menu; Claude's wording muddled it. The mat is on BUILD, and so are the baskets, the bamboo pole and the twine net. Two kinds share the list: things set down with the marker and filled over time (chair, platform, roof), and things made at once from what you carry (mat, baskets, pole, net; the game says WOVEN or MADE). Nothing to change here.
- Tom (09:09), yes to weaving a mat any time, then: "don't you think it would be good if everything that's buildable just uses the same build system?" BEING TALKED THROUGH. He asked for Claude's view.
  - Claude's view (C): yes for the mat, the baskets and the net; with one cost to know. One system means: pick it on BUILD, set the marker down, put the materials in, and the finished thing stands or lies there; a carried thing (mat, pole, net) is then picked up. For it: one thing to learn; a tribe can fill a marker together (the net's 30 twine no longer has to be in one backpack); and "weave a mat while you have one" needs no special rule, the mat just lies where it was made. Against it: the small ones take a step more than today (a mat is 3 leaves you already carry), and the computer players and their tests weave and make these at once now, so it is a real rebuild of working parts.
- Tom (09:10): "to me it's like having two build systems that don't really need to be two different ones ... imagine if there's a personal build that requires ... more stuff than you can carry in your backpack, then it wouldn't work that way." Then (09:11), on the net: "30 twine does more than push it. It is like over double."
- **He is right, and it is a real fault, FOUND 2026-12-11 (not fixed).** Read from data.js and catalog.js: the backpack is nine slots, one thing in each, and the hands are a tenth (his rule of 2026-12-07). A thing made at once needs all its materials carried at once. So a real player can hold 10 at most, and:
  - TWINE NET, 30 twine: cannot be made by a player. Three times what can be carried.
  - Mending a worn net, half its price, 15 twine: cannot be done.
  - BIG BASKET, 12 pine leaves: cannot be made.
  - Fine: mat (3), small basket (6), bamboo pole (5), mending a pole (2).
  - Why the tests passed: `net_test.py` sets 30 twine straight into the player's count, past the backpack; the computer players do not go through the nine slots. The nine-slot rule (2026-12-07) came before the net (2026-12-09) and nobody checked one against the other. Claude's miss.
- So the case for one build system is no longer taste: with the marker, materials go in a few at a time and by several people, and nothing has to fit in one backpack.
- **One way of building** (Tom, 09:12: "Yes, I want one build, one way of building."). NOT BUILT. Everything on BUILD is set down with the marker and filled; nothing is made at once from the backpack. A finished thing you carry (mat, pole, net) lies there to be picked up. Mending a worn pole or net is the same: materials go into it where it lies (C). Where it sits in the order of builds: asked, not yet answered (Claude's pick: second, before the hut, since the net cannot be made today).

### 2026-12-11 09:13, typed: the order, and "begin the build"
- Tom: "Yes, that order is right. And just before you do it, I want you to do a quick little double check and make sure you've got all the context and everything is clear to you. And then you can ask me any questions that you have and then begin the build."
- The order: (1) the small things, (2) one way of building, (3) the hut, (4) the merge. Each goes live when its checks and its own tests pass; the one full sweep after build 4.
- The double check: every entry from 07:41 re-read; no question blocks build 1. Claude's own calls in it (C): Remove in In play asks OK? in place (it destroys; Take, Give to and Go to act at once); gear and advantages first in In play; the grade check for the default gear.

### 2026-12-11, build 1 of 4: the small things. BUILT
All eleven, as decided above (07:41 to 08:39). Claude's own calls are marked (C).
- **Day and Night on Events**, under Weather, beside Rain, Storm and Break; the one that is so is lit. The Now row in Settings stays; both turn the same island clock.
- **Shoals are three waves in a ring**, never smaller than the ring's least size; the number is gone.
- **Tap a shoal, a tree or a plant** on the host's map: the pop-up card, a title and two lines, no buttons ("Shoal. 6 of 6 fish left. It moves on in about 2 days, full."; "Coconut palm. 1 of 1 coconut, 3 of 3 fronds left. Full."). Waits are in game days. A firewood tree, a palm, a screw pine, a beach hibiscus, a bamboo stand. Not while roaming: there a tap is a step. (C: a grub rock and loose stones have no card yet; he asked for shoals, trees and plants.)
- **Always** is a fourth button on the Schedule row of a player's card (Settings, Players). Never rolled.
- **The host's hands on the tiles.** In the tile hunt, on the map: a tap on a tile turns it face up, or back; its tribe's players then see its number over it. The tile just tapped is in his hand: a tap on an empty slot of its tribe, or on an empty spot inside the rope, moves it. A tile in the board is flipped and taken out the same way. No confirmations. On the host's map every tile now shows its number (he sees everything), lit when face up. (C: a tile a player picks up or sets in the board is face down again. C, to know: moving a tile begins with a tap on it, and that tap flips it; tap it once more to turn it back.)
- **The Settings foot** is one row, 36 high, three fixed equal slots: Begin or End season; Demo; Clear board. Greyed in place when it does not apply. It is 59 high in every state (it was 123). (C: the words are shorter so they fit a third: Begin, End season, Demo. End season turns to OK? for four seconds, as Clear board does; it said "Tap again to end".)
- **A new season is 26 days.**
- **Tribes start with a pot, a machete and a flint** (`TUNE.start.items`). The grade check: 100 / 85 / 73, unchanged. Why unchanged: the simulator has always assumed a tribe can cut, cook and light a fire from day 1; the game now starts the same way.
- **Backpack** on the player card in Tribes (was Item): a list of what they truly hold, hands and finds too, to read. Every player's game now tells the host what it holds; a computer player's pack is its own count. The jump into the Items tab's give state ("PLAYER 3, empty", Cancel) is gone.
- **In play** (was Placed), in Items: what stands on the map as before, and above it one line a kind with a count for everything loose (on the ground, in a crate or hiding place, in every backpack, with the host), gear and advantages first (C). Each one has Go to it, Take, Remove, Give to. Take puts it in the host's backpack, which has no limit. (C: Remove turns to OK? first, since it destroys; the other three act at once. C: the host's backpack is the host page's own list, not his roaming figure's pack; it is listed "With the host".)
- **No vote.** Each row of the vote list has a No vote switch beside Send, on by itself for one carrying a LOST VOTE. Sent up, they walk to the booth like anyone, read YOU HAVE NO VOTE, press OK when they choose, and walk back. Nothing is counted and "Everyone has voted" does not wait on them. Computer players do the same walk.
- **Found and fixed on the way:** a thing given to a computer player from Items never reached its pack (only the host's tally went up); it does now.
- **Flint, as decided 08:12:** with In play's Take and Give to there is no flint button. Not built: showing a flint left at camp on the challenge's page.
- **Run:** the four checks (dialogue 1095 sentences; catalogue 1561 checks, 185 dials; drawers, 12 rules files; events 614 checks); the two new tests (`small_things_test.py`, `novote_play_test.py`); 31 tests of what was touched, all pass, 13 of them updated for the new defaults and names (the foot, 26 days, starting gear, Backpack, In play, the shoal). **Not run: the full sweep** (after build 4, as Tom asked). Known to be stale until then: other computer-player tests that assume a tribe starts with nothing.

### 2026-12-11, build 2 of 4: one way of building. BUILT
- **Everything on BUILD is set down with the marker and filled.** The sleeping mat, the two baskets, the bamboo pole and the twine net used to be made at once from the backpack; now each is picked on BUILD, its marker set down, and what you carry put in with A, a load at a time, by anyone. A mat, a pole or a net then lies there and A picks it up; a basket stands there, an empty container.
- **This mends the fault found at 09:11:** a net is three loads of ten twine, a big basket two loads of leaves. Before, a player could make neither.
- **MAT is always on the list** (Tom, 09:08). A second mat lies where it was made; you carry one, so A at it says "A sleeping mat. You have one." (Mats changing hands is build 3.)
- **Mending the same way** (C): with a worn pole or net its line is MEND POLE or MEND NET; the worn one goes into the marker, which wants the mending's share; filled, a sound one lies there. Taking an empty marker down gives the worn one back.
- **No economy number changed.** These five still pay one deed when done and no doer points (C: so the grades cannot move; the chair and bench pay doer points a piece, these never did). Grades not re-run: no number the simulator reads has changed.
- **Computer players do it the same way:** they set the marker down at camp and carry their leaves, canes and twine to it, ten at a time (a big basket takes them two trips, a net three). The builders haul bamboo and twine to a pole or a net going up, as to any marker, and whoever wants it picks up the finished one.
- **Where the numbers live:** still `CRAFTS` in catalog.js (now with how each ends: lays, becomes). The game's site code reads both lists as one.
- **Run:** the four checks; the new `one_build_test.py`; 13 tests of what was touched, all pass, 6 updated to build the marker's way (`tests/mk.py` is the shared helper). The full sweep: after build 4.

### 2026-12-11, build 3 of 4, first part: the hut's three steps. BUILT
- **Walls are a step of their own:** SHELTER WALLS, 20 fronds, 1 camp point, on a platform. The roof needs them: no roof on a bare platform (Tom, 08:48: "No, I don't like that").
- **The BUILD list shows only the next step** (Tom, 08:47): the platform at first; WALLS once the tribe's camp has a bare platform; ROOF once it has a walled one. Read from what stands at the camp, so every tribemate sees the same.
- **Break takes the walls too** (Tom, 08:49): the roof and the walls come off, the platform stays; the walls are owed first (10 fronds), then the roof (half), and A at the platform puts in what you carry, as with any upgrade. A walled platform with no roof loses its walls. A roof built before today (no walls) loses only its roof, as before.
- **Only the roof wears** in rain and storm, as before.
- **The price, with the simulator:** at 20 fronds the roof still goes up on day 3, as it did, and the grades are 100 / 85 / 73 (the walls add a camp point: 1927 / 1640 / 1406 points against 1926 / 1639 / 1405).
- **Pictures (stand-ins):** a walled platform shows a low frond wall round its back and ends, its mats still in sight; the hut shows the wall across the front with a doorway.
- **Computer players** build the walls before the roof (their list has walls before the roof) and put a Break's walls back.
- **NOT BUILT in this part, still to come in build 3:** 13 beds inside the finished hut (it sleeps the 3 its tiles show, as the roofed shelter did); everything spilling out when it breaks; mats that anyone may lie on or carry off; a backpack set down at your mat inside.
- **Run:** the four checks; two new tests (`hut_test.py`, `hut_break_test.py`); 7 tests of what was touched, 3 updated. The full sweep: after build 4.

### 2026-12-11, build 3 of 4, second part: inside the hut, the spill, mats that change hands. BUILT
- **13 inside** (`TUNE.hut.beds`). A finished hut (walled and roofed) takes mats up to 13, several to a tile. Whoever stands on one of its tiles is inside: other players do not see them and are not blocked by them (Tom: walls and a roof, nobody can see in). A at the hut looks inside: 13 beds, seven to a row, a mat on each bed that has one with its owner's first letters, who is lying there, and a backpack set down beside it; "5 OF 13". The D-pad goes from bed to bed. A platform, walled or not, still holds the one mat a tile it shows; so does a roof built before there were walls.
- **The spill** (Tom, 08:50): when the host's Break takes a hut, every mat and every set-down backpack inside lands on the nearest free square round the platform, each on its own; anyone inside is stood beside it; what was in a backpack is still in it. (C: the same when a hut's roof wears right through, since a walled platform holds three.)
- **Mats change hands** (Tom, 09:02 to 09:07). A at any laid mat picks it up: on the ground, on a platform tile, or at a bed in the hut's inside view. Your own asks PICK IT UP first (C: it is where you sleep); another player's, or one left loose, is one press. It goes into the mat's place on the backpack; carrying one, you cannot take another ("there's only 1 mat slot"). With your own mat laid somewhere you can carry one besides ("a mat on the ground, and ... one in their backpack"), and laying that one leaves the old one lying loose, anyone's. The owner of a taken mat finds it gone. Other players' laid mats are now drawn in every player's game (they were not: only your own was).
- **Lie on any laid mat, first come** (Tom, 09:05): the host's page pays sleep to whoever lies where a mat lies, their own, another's or a loose one; no more sleepers than mats on a tile, or in a hut. This replaces "asleep on your own mat".
- **The simulator:** with 13 under the roof all six sleep at the roof's rate (three did); points 1959 / 1673 / 1438 (they were 1927 / 1640 / 1406), grades 100 / 85 / 73, unchanged.
- **Found and fixed on the way:** a backpack set down anywhere made the host's map painter throw on every frame (it has no ground picture of its own); it is drawn from its item picture now.
- **NOT BUILT, said plainly:** a second mat carried in the hands (Tom, 09:06: "Or in a player's hand because they pick it up"): today the second goes in the mat's place only while your own is laid. The pillow (not built at all). Computer players do not take mats, and their own laid mats cannot be taken (they are not in the crew's list of mats): against "computer players do everything a real player does", to do. Looking into a backpack from the hut's inside view.
- **Run:** the four checks; three new tests (`hut_inside_test.py`, `sleep_any_mat_test.py`, and the spill in `hut_break_test.py`); 18 tests of what was touched, all pass (one flaked once under load and passed alone). The full sweep: after build 4.


### 2026-12-11, 11:17, a repair of build 1: Settings Tom still saw as it was. BUILT
Tom: "Looks like the default days for the season and the day and the night button are still in the settings ... The lower margin with the demo button and all that still looks a lot bigger than the top."
- **Days.** The default became 26, but a season already set up on his phone kept its stored 3. A season that has not begun and is still at the old defaults takes the new ones, once (Days 26; starts with pot, machete, flint). After that, what the host sets is kept.
- **Day and Night** were added to Events but never taken out of Settings. Taken out: they are on Events only.
- **The foot** (Begin, Demo, Clear board): its padding kept room for the phone's home bar, which the tool bar below it already does. It is 41 high now (it was about 70), buttons 32, like the Season / Players row at the top.
- **Run:** the four checks; small_things, foot, settings, night, start_items, schedule tests pass.

### 2026-12-11, build 4 of 4: the merge. BUILT
Tom, 08:54 to 08:59: "The host moves them"; "that would be an event"; "another thing in the little timeline there for handing out new buffs ... an event where people can open their buffs"; the colour "will stay a secret, and then they'll know ... what camp they're all going to."
- **Four steps** on the Merge event: Bring them in; Drop your buffs; Hand out buffs; To the new camp. The trail opens once they are gathered anywhere (C: any place the host brought them, not only the challenge area).
- **Drop your buffs:** every player's head is bare and a buff lies on its own square by each. "Collect the buffs" takes them up. Next works either way (C).
- **Hand out buffs:** the host picks the new colour from those no tribe wears (C: up to eight shown). Each player gets a WRAPPED BUFF in the backpack; A on it opens it. Computer players open theirs after a moment (C: 1.5 to 5.5 seconds). The host sees "7 of 18 opened." When all are open: one tribe, named MERGED (C: a stand-in; the players name it and the host types it in), in that colour, and everyone wears it.
- **To the new camp:** the host picks one of the map's camp beaches and sends them; that beach is the merged tribe's camp from then on.
- **Pictures:** the buff and the wrapped buff are stand-ins.
- **NOT BUILT:** the Swap handing out buffs the same way (decided, not started). A naming ballot (held back by Tom). The simulator still plays no merge. A real player's own dropped buff shows on the host's map; on their own screen it is their bare head only until the host's page says so.
- **Run:** the four checks (events: 711 checks, 23 stages); `merge_test.py` and `merge_buff_test.py` new, all pass; events_data (updated), swap, challenge_event, tribal_play, novote_play, backpack, card_acts, host_tools, small_things pass. Grades 100 / 85 / 73, unchanged.

### 2026-12-11, the full sweep after the four builds. DONE
152 tests, all pass. Four needed their own repair, none in the game: `bigfire_raft` and `trap` counted down the BUILD list by the catalogue's order (the list now shows a step only when it is next); `brain` and `snail_night` assumed a tribe starts with nothing. `hands` failed once under load ("B tap kicks") and passes alone, as before. Left over from the four builds, all said above: the Swap's buff hand-out; a second mat in the hands; the pillow; computer players and mats; the simulator's merge.

### 2026-12-11, 13:22 to 13:35, on a call, after the value chains audit: what points are, and the fish point. BUILT (the number)
The audit is research and lives in its own doc (the SURVIVE value chains audit); these are the decisions Tom made from it.
- **What camp is** (13:22): "a place to mingle, plot, play, be involved, and also have a way of tracking that involvement."
- **What points are** (13:22, 13:24): "a data system to be able to attempt quantifying a camp member's involvement", a reason to come to camp and do something, and "maybe earn a benefit". "Eating is involvement. Fishing is involvement. Building something is involvement. Resting is involvement." The point of earning them "is not necessarily to spend them on things"; it is "to give a player something to do while they have to be in the app for mingling, and like plotting." SURVIVE is "a reskin of what they already do" on Facebook or Discord, "engaging and immersive and open."
- **What the host can do with them** (13:27): "the host can choose to use those points for anything he wants": the most points by a challenge gets an advantage at it; after the merge the player with the most; "or it could be an advantage at a tribal." (As 9 December: the host's call each time.)
- **Two layers** (13:26): resources are spent on things (a husk lights a torch); points are a score and are not spent.
- **The mix** (13:26): "It's probably not good for one activity to be worth 10 times more. That is probably a red flag." Rebalance where we can.
- **Fishing stays unlimited** (13:29): "you're still capped by a very slow pace"; "somebody could outfish somebody, and you're not gonna have a tie. So it really does show a lot of fishing commitment."
- **The fish point** (13:35): "set it to 1.0, cut it in half." `TUNE.doer.fish` 1.9 to 1. How fast fish come is untouched, so bellies are too. Tested first on a copy of the simulator, mixed tribe, ten seasons: 1.9 gives grades 100 / 85 / 73; 1.0 gives 100 / 86 / 76; 0.5 gives 100 / 87 / 78; Claude's taper (1.9 for 8 a day, then 0.5) changed nothing, since nobody simulated catches more than 8 a day. Two hours with a won spear (arithmetic, 16 fish an hour): 61 points before, 32 now.
- **Not decided:** the rest of the audit's small items (leaves, fronds and stones nobody needs; the fish trap; the table and bench nobody affords). The host's scoreboard is the most useful missing piece.

### 2026-12-11, 13:35 to 13:45, on a call: the host's scoreboard. DECIDED SO FAR, NOT BUILT (the call is still on)
- **Next to build** (Tom, 13:35): "The scoreboard gets built next."
- **Its own tab:** "it should be its own tab", and "it should use the same three column system."
- **The three columns** (Claude's layout; Tom: "Approximately. Let's go with that. And then we can tune it from there."): the tribes, each with its total; that tribe's players, ranked by points; then a breakdown. Tap a tribe: the tribe's totals by category (food, fire, water, sleep, camp, doer). Tap a category: the players ranked within it. Tap a player: their own breakdown. Tom asked for the tribe view: "all of the things that the tribe is just overall achieving ... for the individual categories, and then break it down by how the players are doing in those individual categories."
- **Splits, like a stopwatch** (Tom): "I almost think of it more like a stopwatch that you use to take splits with." A split is taken "whenever an event was started ... so that way when the host presses the event for the challenge to bring everyone, that's when he can know who gets the advantage for the challenge if they get one." Every split is kept and carries the event's name (C: "Challenge, day 6"); the running season total stays.
- **Conflicts to settle (flagged by Claude):** (1) `RULES.md`, Score, says "The score resets after each reveal": splits that are all kept would replace that. (2) The host page has five tools (Tribes, Items, Talk, Events, Settings); a sixth on a phone's bar is tight. (3) Which events take a split: all eight, or only the gathering ones.
- **A split is one moment for the whole game** (Tom, 13:40, asking "what happens if you do an event and take one person? Are the splits tracked per player or per tribe?"; Claude's answer, Tom: "Cool."): points are counted per player always, a tribe's total is its players added up, and a split marks one moment for everyone, labelled with the event and who it took. Every event start is a split.
- **A rank at every split** (Tom, 13:40): "At every split, there needs to be a rank. The players need to be in order of score. That would help."
- **Which events take a split** (Tom, 13:42; this replaces "every event start is a split"): "we should make a distinction ... Only the events that take people" away from camp. Today that is Challenge, Tribal Council, Exile, Journey and Merge (C: the ones with a trip). Not Tree mail. Swap moves nobody today, so it takes none until it does (C).
- **What the rank counts** (Tom, 13:42: "Yeah, so that means everybody would be starting at zero"): at each split the players are ranked by points since the split before it, with one switch to the season so far. The season total never resets. (This is the older "the score resets after each reveal", kept as a view and not as a wipe.)
- **Flagged, open:** the count starts again at the event's start, not on the return to camp, so what a belly earns during a challenge falls in the next stretch. And a one-player event (Exile, a Journey) starts everyone's count again mid-week.
- **How a split works** (Tom, 13:43): "you would take the split and right as you take it, it would freeze that in that moment just like a stopwatch and then the next count would just keep going. So the new score would begin as soon as the old score was frozen." The passive things (belly, thirst, a burning fire) go on scoring while players are away (Tom: "the fire would still be scoring even while they're at a challenge").
- **Only the main group events take a split** (Tom, 13:44; this replaces "the events that take people from camp"): "it should be the group, the main group events, are what take the split." So a one-player event (Exile, a Journey) takes none and never restarts anyone's count. Which events count as main group events is open: Claude's reading is Challenge, Tribal Council and Merge (C).
- **Just the Challenge, for now** (Tom, 13:44; this settles the line above): "maybe it should just be the challenge for now because that's how I envision it. Is that the score happens for the challenge." A split is taken when the host starts a Challenge (Bring them in), and by nothing else.
- **And a button** (Tom, 13:44): "also just have a manual button as well to take a split." So a split comes two ways: by itself when a Challenge starts, and by hand whenever the host presses Split on the scoreboard.

### 2026-12-11, 13:45, on a call: the bench stays bamboo. DECIDED; how to make it worth more is OPEN
- Claude proposed re-pricing the table and the bench in stones and pine leaves (the audit's slack materials). Tom: "No, we need the bench to be bamboo, and the bench is actually more important than the chair in my opinion because it can go with two players and it has that flavor with it." And: "maybe we just actually need to think about how to make those more worthwhile."
- **Found while checking (Claude):** "nobody builds the bench" was partly the simulator, not the game. Its build order (`tools/survivor_sim.js`, `want`) puts a chair for every player (48 bamboo for six) ahead of the table and the bench, and it does not model the bench's pair rate at all. On the dials a bench seat is already the better buy: 10 bamboo and 2 twine a seat paying 0.5 an hour as a pair, against a chair's 8 bamboo paying 0.25. What holds every seat down is the cap: 2 hours a day, so a bench is worth 1 point a day a player at most.
- **Direction agreed** (Tom, 13:47: "Yes."): pay more for two on a bench and leave the chair as it is. Claude's starting numbers, to test, not decided: a pair on a bench about 1 an hour each (0.5 today), with the bench's own cap of about 4 hours a day (2 today); a chair alone stays 0.25 for 2 hours (C). NOT BUILT: the simulator needs the bench and its pair rate added before the numbers can be tested.
- **Six tabs** (Tom, 13:47, on the scoreboard as a sixth tool on the host's bar): "Yes, because already there's plenty of space." Its name, icon and place on the bar are Claude's to propose (C: "Scores", between Talk and Events).

### 2026-12-11, 13:48 to 13:54, on a call: the player card's buttons (BUILT), the fish trap (LEFT)
- **The card's buttons** (Tom, 13:48): "the backpack icon in the tribe player card area is still a shopping cart", and "those emojis are all crooked in the button ... they need to be centered." Backpack shows a backpack; on Message, Move, Backpack and Call the picture sits centred over its word, and the words are no longer cut off in a narrow column. Tom, 13:54: "Yes, the button fix should go live."
- **The fish trap is left as it is** (Tom, 13:51 and 13:54): "I want you to leave the fish trap. It's passive." The audit's finding 7 (it adds nothing for a perfect tribe) is closed as deliberate.
- **The slack materials wait** (Tom, 14:02, on pine leaves 26% used, fronds 50%, stones 68%): "Let's wait and remeasure before inventing anything." Nothing new is invented for them now. (A correction for the record: those figures already include the hut's walls, 20 fronds, and the mats; they were measured on 2026-12-11 after PR 548. So a re-measure shows a change only after later builds.)
- **Where the tab goes** (Tom, 14:04; this replaces Claude's "between Talk and Events"): "Put score to the right of tribes." The host's bar reads Tribes, Score, Items, Talk, Events, Settings. (The word on it, Score, is as Tom said it (C).)
- **The table is left open** (Tom, 14:03, asked whether it is a luxury or something every tribe should have): "Not sure. We'll have to think more about it." Its price stays; the simulator's build order (a chair for every player first) gets put right when the bench goes into it.

### 2026-12-11, 14:04: the host's Score tab and its splits. BUILT (Tom: "Build can start.")
- **The tab:** Score, the second tool on the host's bar (Tribes, Score, Items, Talk, Events, Settings). Three columns. Tribes: Everyone, then each tribe, with totals. Players: that tribe's (or everyone's), in order of score, each with its place. The breakdown: the six categories for whoever is picked; tap a category for its players in order; tap a player for their own four (food, water, sleep, doer) and their tribe's fire and camp.
- **Along the top:** which split is shown (Now is the running one; the arrows step through the kept ones), Stretch or Season, and Split.
- **Splits:** one when the host presses Bring them in on a Challenge; one by the Split button; by nothing else. A split freezes every count and the next starts at once. Stretch shows what was earned between a split and the one before it; Season the total so far, which never resets. Splits are the host's own (`crew.splits`): a player's game never writes them back. Begin and Clear board empty the list.
- **Claude's calls (C):** an Everyone row (for one player's advantage across tribes); a player's score is their own four categories, and a tribe's is its players added up plus its fire and what it built; fire and camp are shown as the tribe's, never split between its players; a hand split is named "Split, day N" and takes no confirmation; the old "As it comes" feed is no longer shown on this tab (it is still under a tribe's score on Tribes).
- **NOT BUILT:** a reveal for players; a filter or a way to delete a split taken by mistake; naming a hand split.
- **Run:** the four checks; `scoreboard_test.py` new (20 checks); challenge_event, small_things, host_tools (updated), doer, events_data, card_acts, colscroll, reset pass.

### 2026-12-11, from 14:05, on the same call: what was decided while the scoreboard was being built. LOGGED, NOT BUILT
- **Swap comes next** (Tom, 14:05: "After the scoreboard."). And what a swap is: "It's not really a swap buff. They still drop it, I'm pretty sure, don't they? And then they draw a new one from a bag." So the Swap event gets the merge's steps: drop your buffs, then each draws a wrapped one and opens it; the colour inside is the tribe they land on.
- **"The work runs out" is deliberate** (the audit's finding 4; closed). Tom: "They can still fish and eat ... What else are you supposed to do on Survivor?" "Players can still tick their score up ... not showing up at all means that you're not ticking your score up by sleeping, sitting, doing all the normal things that you've been doing all season. That never run out." "We already know you can't farm, so you can still only grind as much as you can grind ... until you get soft gated by the anti grind systems." "Even though the spear never wears out, you still have to stand at the water for multiple minutes being bored stabbing fish."
- **A key for players** (the audit's finding 1, from the player's side). Tom: "the players could get a key that shows what a score breakdown would be for that season." It shows the rates: "a little score sheet like Settlers of Catan, show them what things are worth", in points an hour at that season's scale ("whether it's a Fantasy Live or a Prime time"), with the belly's steps spelled out ("if your belly is this full, you get this many points per hour"). And what things are made of: "the resources let them know what they need to go be going out and looking for and gathering." "It might end up being two sheets ... their answer key or their little instruction book for how the game pieces work." No player's score is shown.
- **Where the key lives:** "It'll live in the journal ... the first two pages in the journal, or maybe the last two pages." Claude's pick, the last two, like the card at the back of a rulebook; Tom: "Yes." (The journal itself is not built.)
- **The simulator gets the bench** (Tom: "Yes ... the merge should go into the simulator along with the bench. I thought it already was"). For the record: the merge is already in the simulator, as its own trial (grades 100 / 85 / 70 with it); what is missing is two players on a bench, and its build order buying a chair for every player first.
- **Computer players never take mats** (Tom: "don't steal mats. That's just bad player behavior that we want to allow for, but we're not testing for it."). Real players still can. This closes "computer players and mats" from build 3's left-overs.

### 2026-12-11, 14:15: Swap's bag is random; the bench in the simulator
- **The swap's draw** (Tom, 14:15, asked whether the bag is even and random like the show or the host places each player): "It needs to be random." The bag holds an even number of each colour and luck decides who lands where (C: even, as on the show). NOT BUILT.
- **The bench is in the simulator** (`tools/survivor_sim.js`; research, nothing in the game changed). Two changes, both (C): the bench now comes before the chairs on its build list, and chairs are bought for the players a bench does not seat; two sitting in the same hour on a bench earn the pair rate, to the pair's own cap. With today's dials the mixed tribe's grades are 100 / 86 / 77 (points 1868 / 1614 / 1429).
- **What it showed.** A bench bought early (day 6) is a real choice: the perfect tribe's net slips from day 9 to day 11 and its raft from day 17 to day 24, and its work goes from 39 to 53 minutes a day. That is the bamboo and twine doing their job, and it is the simulator's order, not a rule.
- **The bench numbers, tested** (mixed tribe, ten seasons; sleep and sitting points a head over a season for grinder / core / casual): today's pair 0.5 for 2 hours gives 146 / 145 / 141 and grades 100 / 86 / 77. Pair 1.0 for 2 hours: 167 / 165 / 153, grades 100 / 87 / 76. Pair 1.0 for 4 hours: 209 / 201 / 192, grades 100 / 86 / 77. Pair 0.75 for 4 hours: 188 / 182 / 176, grades 100 / 86 / 77. So paying a pair 1.0 for up to 4 hours adds about 60 points a head a season (about 3% of a score) and leaves the grades where they are. Limit: the simulator seats one pair on one bench; who sits when is its assumption.

### 2026-12-11, 14:16: delete a split. BUILT
- Claude's pick, put to Tom: add a delete for a split taken by mistake, leave hand splits unnamed. Tom: "Yes." "Do that."
- On a kept split the Score tab's bar shows a cross. A tap turns it to OK? for 4 seconds; OK takes that split out. Every split holds the whole count, so the stretches on either side join by themselves. There is no cross on Now.
- **Run:** the four checks; `scoreboard_test.py` (23 checks) passes.

### 2026-12-11, 14:18: whose points are whose, and the doer points by job. BUILT (the doer view)
- **A player's score is their own points** (Tom, 14:18, on fire and camp points shown as the tribe's): "only the personal points that that player earned for themselves need to go to their personal score, I guess." So the Score tab stays as built: food, water, sleep and doer are a player's; the fire's hourly points and what is built are the tribe's and are not shared out.
- **Who fed the fire** (Tom): "we did want a way to see who fed the fire ... who fed the wood." "So doer points cover that." "The doer points could be broken up by how they earned their own personal doer points." Built: on a player's breakdown, a tap on Doer opens the same points by job: fish caught, wood on the fire, pieces built, torches lit, snails, crabs. Every split keeps them, so a stretch shows them too.
- **Run:** the four checks; `scoreboard_test.py` (24 checks) passes.

### 2026-12-11, 14:20: was it the bench that held up the net and the raft? Mostly not (a correction)
- Tom: "Do you think that the bench really is what prevented the net and the raft?" Checked, perfect tribe of six, ten seasons, one thing changed at a time:
  - no bench: net day 9, raft day 17, 44 minutes of work a day.
  - the bench alone: net day 11, raft day 18, 53 minutes.
  - the bench, then a chair for the other four straight after (the order Claude had put in): net day 11, raft day 24.
- So the bench costs the net two days and the raft one. The week on the raft was the chairs (32 bamboo on day 10), which was the simulator's order and Claude's mistake to pin on the bench. Put right in `tools/survivor_sim.js` (C): the chairs wait for the raft. Now: bench day 6, net day 11, raft day 19, grades 100 / 86 / 77.

### 2026-12-11, 14:20 to 14:21: the bench's pair rate (BUILT), and tribes taking a worse road
- **Two on a bench: 1 an hour each, still 2 hours a day** (`TUNE.sleep.pair` 0.5 to 1). Tom asked to be consulted ("I don't know. I need you to consult me on this one."). Put to him: 1.0 for up to 4 hours lifts sitting together to about 3% of a score, but two players can park for 4 hours, and his grinder plays about 2 hours a day; the middle way is 1.0 inside the 2-hour cap. Tom: "Yes, let's try that and give it a test." Tested on the simulator after the change (mixed tribe, ten seasons): grades 100 / 87 / 76 (they were 100 / 86 / 77), points 1890 / 1635 / 1444 a head. The four checks pass; bench_test (updated) and chair_test pass.
- **A worse road is fine** (Tom, 14:21): "it's fine if there's a less optimal route that teams take. Maybe you waste resources in a suboptimal way and you're not able to hit the raft ... or you're not able to hit the net. I guess that's just what happens." And: "if you really want the raft or you really want the net, then you should probably be skipping some of the medium things and saving up a little bit." He wondered whether telling players the resources would help ("if you would just look at the cost of things"): that is what the players' key and the BUILD list's prices are for; nothing new decided.
