# SURVIVE: handoff for a fresh chat

Read this, then `RULES.md` (the rules that stand). `DESIGN.md` is the history: search it, do not read it whole.
Update this page at the end of every work session. Last updated 2026-12-07, evening.

## Start
1. Pull `main`. Run `bash stories/survivor/tests/setup.sh` (tests: `tests/README.md`).
2. Live game: https://tbehnaudio.github.io/gamekid-lab/survivor_crew.html (host page; `survivor.html` is the game).
3. Tom works by text and by voice. Voice lines arrive as context; lines marked "Claude (voice)" are not instructions.

## How Tom wants the work done
- Branch `tom/topic`, never `main`. Survivor-only work merges once its checks pass; no approval needed. Ask first for `src/`.
- Before merging: `node tools/check_dialogue.js stories/survivor` must end "OK". Run the tests that cover the change.
  The full run (45 to 50 minutes) once a day, or before anything that touches many files.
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

## Where the code is
- `stories/survivor/crew.js` host page and the computer players (`BRAIN`, `botScores`, `botThink`, `CREWVIEW` test hooks at the end).
- `catalog.js` every thing and number of the game, defined once (see RULES, "The catalogue" and "Where data lives"). `survivor_balance.html` shows it.
- `events.js` the events on the host's Events tab, as data (see RULES, "Events are data"); `crew.js` draws them (`drawStage`, EVCTL, EVPANEL).
- `ECONOMY_SWEEP.md` the economy sweep of 2026-12-08: findings and open decisions (`node tools/survivor_sweep.js` works the sums again).
- `NEXT_BUILD.md` **read this first while the build of 2026-12-08 is going:** where it stands and what each step is.
- `SEASON_PLAN.md` the season laid out in numbers; section 11 is the model the build's numbers come from.
- `NEXT_FRAMEWORK.md` the plan for the framework steps (events as data is next). Tests: `tests/quick.sh` after a number edit, `tests/runfast.sh` for all.
- `data.js` the game. `season.js` cast, dials, styles, values. `world.js` the island. `story_art.js` drawings. `survivor_crew.html` host page styles.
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

## Next, in Tom's order (mechanics first)
1. Sleep, the rest of it: the woven and real pillow (set on the mat), the bench, the shelter and tarp rungs.
2. Living on while nobody is online (catch-up when the page opens).
3. Carrying things in a real nine-square pack; then stealing (about 0.9 a season) and hidden powers.
4. Challenge skill number; a way to simulate whole seasons; then the balance sweep on it.
5. Side quests: the name mixer; the Reshuffle button (needs the resource shuffle); torch and character editors in EDIT.
6. Not for computer players, still owed: the storm, carrying built things, shelter, chair, bench, mats, the tile hunt challenge.

## Waiting on Tom
- Try on his phone: the map at reach 8; what night looks like. (A home-screen link can hold an old copy: re-add it.)
- He will re-tell the tile hunt challenge in full when it is time.
- The scope of the balance and fairness pass on resources (the count of every camp is in DESIGN.md, the 19:29 call).
- Whether a plain Move trip should keep its two buttons on the tribe head (Claude's call while building).
- The merged branch `tom/setup-fix` could not be deleted from the cloud (proxy refuses); delete it in GitHub Desktop or on github.com.

## Known rough edges
- `RULES.md` was made from the log's entries of 2 to 7 December one by one and older sections by headline; add a missing rule when found.
- `bots_test.py` wobbles on chance. Old debug scripts were left behind in the first chat's workspace; only tests came across.
- The progress page for the 7 December list is an artifact: https://claude.ai/artifact/JqiHKmCh33WxFDGaPkH7dc
