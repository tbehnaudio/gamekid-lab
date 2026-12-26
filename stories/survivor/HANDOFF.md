# SURVIVE: handoff for a fresh chat

Read this, then `RULES.md` (the rules that stand). `DESIGN.md` is the history: search it, do not read it whole.
Update this page at the end of every work session. Last updated 2026-12-14, 06:40 (after batch 7). Start at "WHERE THINGS STAND (2026-12-14)" below; older status sections are kept for the record.

## Start
1. Pull `main`. Run `bash stories/survivor/tests/setup.sh` (tests: `tests/README.md`).
2. Live game: https://tbehnaudio.github.io/gamekid-lab/survivor_crew.html (host page; `survivor.html` is the game).
3. Tom works by text and by voice. Voice lines arrive as context; lines marked "Claude (voice)" are not instructions.

## How Tom wants the work done
- Gaps (Tom, 2026-12-15, 06:44): for every gap found, check whether something already built bridges it; say what the bridge is, then whether the gap needs filling or the bridge is good enough.
- Branch `tom/topic`, never `main`. Survivor-only work merges once its checks pass; no approval needed. Ask first for `src/`.
- Before merging: run `tests/batch8_test.py`, the bounds check (Tom, 2026-12-14: "make sure they are going to work proper"). `node tools/check_dialogue.js stories/survivor` must end "OK" (14 lines over since before batch 8: no new ones); `node tools/check_survivor_catalog.js` and `node tools/check_survivor_drawers.js` must pass.
  Tests in batches: the tagged ones while working (`TAG=host bash runfast.sh`), **five or six by hand before any full sweep**, the full sweep (about 37 minutes, 117 tests) before a merge.
- Three drawers: numbers in `catalog.js`, rules in the rules files, pictures in the picture files. A rules file never draws. Layout and status: `DRAWERS.md`.
- Numbers are picked together: Claude proposes and builds with its numbers, marked (C); Tom reacts.
- Every decision goes in `DESIGN.md` in Tom's words with the date, and the rule goes in `RULES.md` in the same branch.
- **Check `RULES.md` before asking Tom anything.** Ask only what is truly open, with options, pros and cons, and a pick.
- Floated ideas are things to weigh, not orders. Flag conflicts with earlier decisions and with the show.
- Mark numbers that are Claude's. Watch how numbers relate; a balance sweep is owed.
- Reports are three parts: LIVE, NOT BUILT, NEED FROM YOU. The long version only when he says "verbalize".
- **On a call: log, do not build.** Each answer is written into one log entry for that call, on one branch, and the reply is one word: "logged". Nothing is built while the talk is still going, so nothing has to be changed midway. When Tom says the call's decisions are done, read the list back numbered, then build it in one go. A bug or anything urgent still gets done at once.
- A late repeat of something already handled gets one word: "logged".
- Screenshots with reports. Mock-ups on the real screen at phone size (390 by 844). Few words on screen.
- Say at once when something will take long, and why.
- Draw in code; no imported art. Never real people's names or likenesses as built-in cast.
- No passwords handled. Tick Attack Toe's live database only on Tom's explicit go; staging first; never touch its data.
- "Turn this into a prompt": hold decisions as one copyable list, build nothing, until he pastes it back.
- Tests (Tom, 2026-12-11): on each build run the checks and the tests for what changed, then merge; run the full sweep (about 50 minutes) once after a few builds or at the end of a session, not on every small build. Say in the report which was run.
- After every build, say whether a full sweep is due (Tom, 2026-12-11: "make a determination like hey I recommend that we do a full test"). Recommend one when any of these holds (C): 3 builds since the last sweep; a build touched a shared file (`data.js`, `crew.js`, `world.js`, `catalog.js` numbers, `events.js`); a number in the economy changed; before Tom shows the game to anyone. Keep the count on the line below.
- Last full sweep: after batches 1 and 2 (2026-12-13, 17:20 to 18:35): 182 of 183 pass (`crab_test`). Since then: batches 3 to 13, quick tests only. Tom (2026-12-13, 22:05): no full-test recommendations until he asks. OPEN: how a tribe's name change should work (the scoreboard and `firePaid` key a tribe by name).
- Every build report gives the three grades (simulator, mixed tribe, ten seasons) beside the tests; the aim is 100 / 85 / 75 (Tom, 2026-12-11).

## Where the code is
The list of files and what each holds is in `DRAWERS.md` (one place; not copied here). In short:
- **Numbers:** `catalog.js` (every thing and dial; `survivor_balance.html` shows it).
- **Rules, the game:** `data.js`, with `game_body.js`, `game_fire.js`, `game_fishing.js`, `game_journal.js`, `game_places.js` (a place you step into), `hut_room.js` (the hut's floor, shared with the host's page); `world.js`, `moves.js`, `cast.js`.
- **Rules, the host's page:** `crew.js`, with `crew_bots.js` (computer players: `BRAIN`, `botScores`, `botThink`) and `crew_score.js`. Test hooks: `CREWVIEW` at the end of `crew.js`.
- **Pictures:** `story_art.js` (the game), `crew_paint.js` (the host's map and cards).
- `events.js`, `season.js`, `schedule.js`, `games.js`: lists as data (see RULES, "Where data lives").
- `OBJECTIVES.md` what the game is for. `NEXT_BUILD.md` the build order. `ECONOMY_SWEEP.md`, `SEASON_PLAN.md` the numbers. `tests/season/` the slow test season.
- `tools/refactor/` the tools that move code between files safely.
- State: `localStorage` key `survivor-crew-v1`; host page and games talk over BroadcastChannel `survivor-island`.

## Live (7 December)
- Players tab, pinned Settings foot, nine-square backpack with pockets, EDIT button, wells at the back of camp, flint rules, light reach 8.
- Computer players: needs-and-scores brain, all eight dials, building by the beach, thirst and canteen, flint and the flint rock hunt,
  sharing food and stocking the rack, cooking rice (and one more portion for the tribe), trail torches, values and votes,
  and the host's view of each (dials, Values in others, Thinks of).
  Opening coconuts (machete or six bashes), the machete on bamboo, cooking grubs and fish they find, fishing with the tribe's spear.
  Schedules (grinder, regular, casual), their mat, logging off on the mat or in a chair, back when their hours begin.
- The island clock (7 day, 5 night; Settings card under Schedule) and night on the screen. Mat woven on BUILD; sleep 0.25/h on your mat at night.
  The chair (6 bamboo), sitting by day 0.25/h. Sleep row in the score.
- From the 19:29 call: flint rock within 50 tiles; Clear board tap then OK (no password), foot in halves; Roam/Reframe/Out on the chips row in words;
  shorter search bar; tribe head = colour stripe, name that shrinks to fit, score and mail below, no place row; Send home stage on opening and
  challenge (roam, then Send them home later); Efficiency 1 to 3 for computer players.

## Since 7 December (the log has each: `DESIGN.md`, 2026-12-08 and 2026-12-09)
- The economy build (`NEXT_BUILD.md`, steps 1 to 5 so far): one fire pays, one regrowth rule, the game-day clock, the fuller island, the fire pit, twine, the bench.
- Fishing in two layers: open water (endless, slow) and shoals (fast, run dry, move on). A pole and a net a player makes; won gear is better and never breaks.
- Three test seasons run by computer players (`tests/season/`).
- The clean-up of 9 and 10 December (three drawers, numbers, files by subject): `DRAWERS.md`.

## Next, in Tom's order (decided 2026-12-09)
1. **The fast simulator: first version built 2026-12-10** (`node tools/survivor_sim.js`, `--page out.html` for the view page; findings in `DESIGN.md`, 2026-12-10). It runs the perfect tribe at 6, 8 and 12 and sweeps dials (`DESIGN.md`, 2026-12-10, "three sizes and the first sweep"). Next for it: the shelter and weather (so storm and rain seasons can be tried), then the merge and people leaving.
2. **The scoreboard,** for the host and crew only: season totals, since the last challenge, where points came from.
3. Food dials by phase (tribes, merged; can follow head count), careful play paid gently in food.
4. The test season's chart split (resting that earns, idle; minutes worked).
5. The drying rack, cooking with water, the shelter and its roof wearing, storm heaps awaiting repair.
6. The rest of fishing (won pole and net, made gear breaking, the net's picture, shoals on the host's map).
7. Trees spread wider at a big camp; computer players build the bench; camp mini games; the tile hunt; then the merge (`NEXT_BUILD.md`, step 6).

## Waiting on Tom (none blocks the work)
- Does the cross of the two meters come before the merge or at it?
- The perfect tribe: at six players, or at several sizes?
- Is two or three torches a player about right?
- Food at the very end of a season.
- An older rule says the score resets after each reveal; the scoreboard keeps season totals. Which stands?
- A flint-lost penalty, as on the show?
- He will re-tell the tile hunt challenge in full when it is time.
- Old merged branches cannot be deleted from the cloud (the proxy refuses): delete them in GitHub Desktop or on github.com.

- **Live before the long check** (Tom, 2026-12-11): a build is merged as soon as its checks and its own tests pass; a full sweep, when one is due, runs after it is live, so Tom can play meanwhile. What the sweep finds is repaired in a follow-up.

## How to add a game (first draft, 2026-12-11)

Tom expects this sheet to be wrong or thin in places ("it's not gonna cover enough ... we're gonna need to change it"). When adding a game shows a gap, fix the sheet in the same branch.

Copy the tile hunt (`tiles`) or the sandbank dig (`dig`). A game is five things:

1. **Its numbers:** a `TUNE.<id>` line in `catalog.js`. Run `node tools/check_survivor_catalog.js`.
2. **Its layout:** `GAMES.<id>` in `challenges.js` (where it is, and `lay()` that puts its pieces down from a seed).
3. **The host's hands:** `PLAYCTL.<id>` in `crew.js`. The host moves and flips the game's own pieces, no confirmations. Scores never hand out an advantage by themselves.
4. **The player's side:** in `game_play.js` (what A does at a piece; what is drawn comes from `story_art.js`, never from the rules files).
5. **One line in `games.js`** with `play: '<id>'` and `status: 'built'`.

Then: computer players play it too (`playBot` in `crew_bots.js`); one test of the game and one of a real play in `tests/`; a line in `RULES.md`.

It runs inside an event (the challenge's Play stage, or the journey). The event does not change for a new game.

## Known rough edges
- (Fixed 2026-12-11, one way of building: the net, mending it and the big basket could not be made by a player, who holds 10. A test that sets a count straight into `G.S.flags` goes past the backpack: prefer loads a player could carry, as `one_build_test.py` does. `tests/mk.py` builds a thing the marker's way for other tests.)
- `RULES.md` was made from the log's entries of 2 to 7 December one by one and older sections by headline; add a missing rule when found.
- `bots_test.py` wobbles on chance. The host's tabs in `crew.js` share screen state and are not split yet (`DRAWERS.md`). Old debug scripts were left behind in the first chat's workspace; only tests came across.
- The progress page for the 7 December list is an artifact: https://claude.ai/artifact/JqiHKmCh33WxFDGaPkH7dc

## 2026-12-26: the checkup and the lighter host page are live (`DESIGN.md`, 2026-12-26). After a change to plants, camps or the set, run `python3 tools/survivor_even.py`. Next, in order: the full sweep's results; SURVIVE to its own home; then the server (one true copy of the board), then the baked map in chunks. No new features until then. Work one branch a session and log decisions in a batch.

## After Friday 2026-12-18: the design talk on players joining from their own phones (Firebase from the Dev Room, or other; what is stored; the Tribal save lives there: a host reload loses the vote, the gathering and boats under way, all held only in the page). Also the disconnect rule's waiting room (DESIGN.md, 2026-12-15, 12:27): back after a drop, a player waits until the current step ends, then rejoins; nothing settled is asked again. Read that rule before any drop question.
## When Tom is ready: the computer players do nothing visible in camp (DESIGN.md, 2026-12-15, 19:19). Check on screen, not by job names.
## Next pass, when Tom says go: the Rules section goes and the visual schedule builder comes in (DESIGN.md, 2026-12-15, 16:12). Groundwork only until then. Until then, little things only (Tom, 2026-12-15, 10:00).

## When Discord work starts: make sure jurors at Ponderosa cannot talk to the other players, only to each other (Tom, 2026-12-15, 07:19).

## 2026-12-15: batch 17 live (Tribal and Exile; `DESIGN.md`, 05:30). A full sweep is due.

## WHERE THINGS STAND (2026-12-14, 06:40)
Live: batches 1 to 7 of 13 and 14 December (`DESIGN.md`, 2026-12-13 14:02 to 2026-12-14 04:19): events always close; the journal as a
book; camp things (bucket, tarp, hammock, rest mode); the jury, the Final Tribal and the auction; fire-making with its Tribal stage, the
practice kit, the host's call box, rocks drawn at ground level (the purple dots fixed); the edge of your area, juror mode, the auction set
and covers, Place/Hide/Disguise, carried by two. Earlier "LOGGED, NOT BUILT" headings in `DESIGN.md` (12 December: the key given straight to
a player, hiding under the water, solid build sites, life on the sea floor, fish before the spear) were built since; only the headings are old.

**Batch 8 (2026-12-14, 07:40, live):** the rope is the edge on the water; pier landings worked out from the pier; Zorro held by the bounds;
the Games event (fire-making with any two); no Floor row in Events; the mic beside a half-width search bar; the bounds check. `DESIGN.md`, 06:58.
Known: `swim_test` "float still ... straight in" fails on main too (drifts a tile sideways); not yet looked at.

**Full test (2026-12-14, 16:24 on):** 170 of 198 first pass; fixes merged (`DESIGN.md`, 16:24 to 18:20). Fixed since: fish, trap, hands (test spots), the four older ones (east Tribal and swimming were real). Then (12-15) night, scoreboard, snail_night, bot_flint: all pass (test spots; two only failed under load).
**Batch 16 (16:01 "Build.", live):** the Tribal batch: the advantage builder (Items: Effect, Played, Good until), Before the vote and Idols and advantages buttons with prompts on players' screens, the walk-up, the booth's extra votes and Shot in the Dark, the count (DOES NOT COUNT read first). Tests: `powers_test.py`, `powers_game_test.py`; `host_tools_test.py` fixed for the Mic button. Not built: computer players playing them; Safety without power walking out.
**Batch 15 (15:32 "Build", live):** the no-show at Tribal (Away; Cast, 🎲, No vote); the Challenge's Sit out stage; the journal on the backpack's top side button, five tabs, read only with your pack. Tests: `noshow_test.py`, `batch15_test.py`. Decided today, not built: the idol step and advantage builder (Tribal batch), Exile's crate and ballot, own-time games, total or average scoring (`DESIGN.md`, 2026-12-14 14:10 on). The bucket: reward only (15:56).
**Batch 14 (12:29 "Build", live):** fire-making: no trail in the game, no shake (flame burst, white ring on a perfect), the stroke graded on speed, the line, follow-through (line numbers Claude's, tune from the lab); the mic is the seventh bottom-bar button (red/gray dot) with a skinny card from the upper right that stays while tabs change; the box beside the search bar is gone. Test: `batch14_test.py`. Mic card a thin rail (54 px, 14:00) stopping above the open card; search bar stays half (13:52).
**Batch 13 (11:45, live):** the fire-lighting ceremony, Tribal's stage Light the torches (skipped once all are lit). Failing on main too: tribal_east, novote_play, tribal_dusk.
**Batch 12 (11:00, live):** the tribal torch stays lit until snuffed (the host's decision).
**Batch 11 (10:40, live):** fire-making's graded stroke, spark meter, streak, pulse, curly shavings, tapered flame, sounds; the swipe lab
(survivor_firelab.html); the roped practice zone; the hammock along its rope, two squares, hold A2 to take it down; hiding in the island's
own rocks; crab_test and bot_torch_test steadied; the chart's tracks walked for corners. The FIXES TO DO list below is done.
**Batch 10 (08:40, live):** the host's race opens even when his own game was not stepped into yet.
**Batch 9 (07:58, live):** the mic button Host side only; the host can race at fire-making from Events, Games.

**FIXES TO DO (Tom asked for these notes, 2026-12-14, 06:35). DONE in batch 11** (art stand-ins remain for the art push).
1. **Hide in the island's own rocks and logs.** Hide works only in a rock or log the host placed (batch 7). Add the island's own, as
   bushes already work (it stays the island's rock or log).
2. **Fire-making practice as a roped-off zone.** Today it is one kit item (`firekit`). Make it the practice zone with its own look, as
   decided (2026-12-13, 22:01; `survive-challenge-games` idea of a camp practice zone).
3. **Fire-making sounds.** Real stroke, shink and scrape sounds, not just tones (written in code).
4. **Flaky tests.** `bot_torch_test` fails about one run in four, alone too; `crab_test` fails under load. Make both steady.
5. **The chart's tracks: the corner pass.** Mapped trails and well paths have it; the chart's tracks (about 3 wide) still leave steps
   where a palm, rock or bamboo sits in a corner (2026-12-12).
6. **Stand-in art to swap in the art push (not now; game first):** the auction table and covers, the thing carried by two, the crate and
   the plans, the journal book, fire-making.

**OPEN QUESTIONS (ask with options and a pick; check `RULES.md` first):**
- None. Closed 2026-12-14 12:28: computer players do not help carry (Tom); giving was already settled and built (hand it over
  with A, `DESIGN.md` 2026-12-13 15:58; backpack GIVE stays only for idols, advantages and notes until they can be held); a renamed
  tribe keeps everything by its colour (built 2026-12-12 13:10).

**BIGGER THINGS STILL AHEAD:** the economy sweep that is owed (numbers changed in batches 1 to 7); Discord wiring (calls, the mute
panel's real mute, journals as the record: memory note "survive-discord-storage"); a full sweep when Tom asks.

## WHERE THINGS STAND (2026-12-12, 12:00)
The resource pass is live everywhere (`DESIGN.md`, 08:37 to 12:00). A FULL SWEEP IS DUE. Then, decided and waiting: brush you chop with the
machete, the tribe's colour as its fixed tag, the host taking a tribe's flint, torch counts by kind of player, and press A at a hut's door (the dry-branch mark was dropped) (`DESIGN.md`, 11:00).

## WHERE THINGS STAND (2026-12-12, 01:05)
Done tonight, all live: the computer players' wait after a page load; the coast pass and the coast (4 to 7, no lagoon); the host's far view (smooth, then sharp); coral's picture; the ruled edge on Monuriki. NEXT, in Tom's order: swimming and the dive (item 2 below), then one art pass for the hut's room and the dive together. Closed: smoothing the close-in shoreline (Tom: only the zoomed-out view was ever the complaint). Open: the raft's place once there is swimming. Trails and paths are done (two wide, the well's path too; slants filled; plants moved out of corners; never blocked: `DESIGN.md`, 2026-12-12, 02:48 and 06:54). Not yet: the chart's tracks have not had the corner pass. Still on Tom's list: the same slant care for shore, reef and shallows where the present cut misses (breakers, coral), then other edges.

## START HERE NEXT SESSION (written 2026-12-11, 20:04)
Tom's order, in his words: the coast research pass first ("in a new session"), then swimming and the dive, then one art pass for the hut's room and the dive together.

0. **DONE 2026-12-11 (22:25): the coast pass and the coast, 4 to 7** (`DESIGN.md`, 21:31 onward; `SET_RESEARCH.md`, "The coast pass"; dials in `set_coast.json`). Deep water now starts 4 to 7 tiles out; there is no lagoon (Mana's South Beach is all reef). What follows as item 1 is kept for the record.
1. **The coast pass (research, then a before and after for Tom; change nothing before he has seen it).** The sea round every island is made by one rule in `world.js` (shallows, a lagoon band with reef patches, breakers, deep water) and was never checked against the real reefs. Look at the real reef and lagoon round Mana, Monuriki, Monu and Tavua, beach by beach. It also gives the dive its sea floor ("using the ocean topography ... as a starting point") and decides where the deep (dark blue) water starts, which is the only place a dive may begin.
2. **Swimming and the dive.** Every decision is in `DESIGN.md` under 2026-12-11 (16:13 to 20:04) and in `RULES.md`. It plugs into `game_places.js` (the hut's room is its first place). In short: swim on top inside buoys along the whole coast; dive only in deep water, at the nearest of 10 to 15 spots a beach, into one straight shared pool; breath by belly (15 / 30 / 45 seconds, C); no backpack in the water; two hands (the spear, and one find); two fish at most on the spear; a note, an idol and an advantage are held like anything else and all look like one little wrapped parcel, and set down only their owner picks them up; the snorkel is a reward; computer players stay out; nothing hidden deeper than a full breath reaches; no caves yet.
3. **The journal, changed (decided, not built):** a real book with two facing pages; the schedule inside it; it takes the schedule's place at the side of the backpack; picture icons on its two sheets (which are already in order).
4. **Small things not built:** taking a computer player's mat in the hut's room; computer players walking round a hut and not across it; the X on a message being read.
5. **To confirm with Tom:** his demo's other tribes at zero: one cause found and fixed 2026-12-11, 20:35 (a page load put the computer players' long wait back; `DESIGN.md`), but he saw them moving and that is not explained: ask how his next demo goes. The journal's stand-in place until item 3.

