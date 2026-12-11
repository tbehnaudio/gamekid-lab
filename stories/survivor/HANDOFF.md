# SURVIVE: handoff for a fresh chat

Read this, then `RULES.md` (the rules that stand). `DESIGN.md` is the history: search it, do not read it whole.
Update this page at the end of every work session. Last updated 2026-12-10 (after the night call of 9 December: its decisions are in `DESIGN.md`; built so far: the net and shoals, the wait at the water, gear wear).

## Start
1. Pull `main`. Run `bash stories/survivor/tests/setup.sh` (tests: `tests/README.md`).
2. Live game: https://tbehnaudio.github.io/gamekid-lab/survivor_crew.html (host page; `survivor.html` is the game).
3. Tom works by text and by voice. Voice lines arrive as context; lines marked "Claude (voice)" are not instructions.

## How Tom wants the work done
- Branch `tom/topic`, never `main`. Survivor-only work merges once its checks pass; no approval needed. Ask first for `src/`.
- Before merging: `node tools/check_dialogue.js stories/survivor` must end "OK"; `node tools/check_survivor_catalog.js` and `node tools/check_survivor_drawers.js` must pass.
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
- Since the last full sweep (2026-12-11, 143 tests, all pass, at PR 540): 3 builds (the small things; one way of building; the hut's three steps). Tom's order (2026-12-11): the one full sweep runs after the fourth of these four builds: the small things, one way of building, the hut, the merge.
- Every build report gives the three grades (simulator, mixed tribe, ten seasons) beside the tests; the aim is 100 / 85 / 75 (Tom, 2026-12-11).

## Where the code is
The list of files and what each holds is in `DRAWERS.md` (one place; not copied here). In short:
- **Numbers:** `catalog.js` (every thing and dial; `survivor_balance.html` shows it).
- **Rules, the game:** `data.js`, with `game_body.js`, `game_fire.js`, `game_fishing.js`; `world.js`, `moves.js`, `cast.js`.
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

## Where the four builds of 2026-12-11 stand (keep this current; delete it when all four and the sweep are done)

Tom's order (DESIGN.md, 2026-12-11 09:13): the small things, one way of building, the hut, the merge; each goes live when its own tests pass; ONE full sweep after the fourth.

1. The small things: LIVE (PR 541).
2. One way of building: LIVE (PR 542).
3. The hut: its three steps LIVE (PR 543). STILL TO BUILD, branch `tom/hut-inside`, all decided in DESIGN.md 08:39 to 09:09:
   - 13 beds inside a finished hut (walled and roofed), a dial. Plan (C): a hut tile takes many mats, up to the hut's beds in all; anyone standing on a tile of a finished hut is inside and is not drawn to other players nor in their way; the inside view lists every bed; the simulator's beds under a roof go from 3 to the dial, so run the grades.
   - When the hut breaks everything spills: every mat and set-down backpack inside to the nearest free square; anyone inside is stood beside it.
   - Mats change hands: lie on any laid mat, first come; a laid mat is picked up into the HANDS by anyone; a player carries one in the mat's place, never two in the backpack; a stolen mat (and pillow, when built) is the thief's.
   - A backpack set down inside lies at your mat and shows in the inside view; look only, as everywhere.
4. The merge: NOT STARTED. Decided in DESIGN.md 08:54 to 08:59: the Merge event gets stages (Bring them in, Drop your buffs, Hand out buffs, To the new camp); buffs become real items (2026-12-04) that are dropped, collected by the host, handed out wrapped and opened by each player; the merge colour is a secret until opened; one tribe with a stand-in name the host retypes; Swap gets the same Hand out buffs stage.
5. THE FULL SWEEP, after the fourth. Known stale until then: computer-player tests that assume a tribe starts with nothing (set `rules.startItems = []` before Begin, as `bots_test.py` does now).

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
