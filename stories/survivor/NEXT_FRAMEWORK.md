# SURVIVE: the framework, step by step

Tom, 2026-12-08: "ensure that ... all the systems of the game are not unique one offs per item ... create a framework and
that way we can tune things and add things very easily"; "a more robust framework ... that allows the UI to make more flexible
and faster changes"; "Double check the plan so we are doing the best way to make the game data efficient and fast for edits and
updates." This page is the plan. `DESIGN.md` has the decisions; `RULES.md`, "The catalogue", has the rules that stand.

## Done: step 1, the catalogue (2026-12-08)
`catalog.js`: every thing, build, craft, container, what the island gives, hunger, thirst, fire, sleep. The game and the host
page read it. `tools/check_survivor_catalog.js` checks it. `survivor_balance.html` shows it.

## Done: step 2, events as data (2026-12-08)
Built as planned, all seven events at once (the page drew every stage the same before and after: 78 pictures compared,
identical). One change on the second check: `STEPS`, the older list in `events.js`, was not folded in. The host page no
longer plays it, and its kinds are the schedule's (reward, immunity, the auction), not the tab's events. It stays as the
reference. The plan as written:
**Why:** events are what will multiply (swap, merge, reward trips, the jury, an auction). Today the list of an event's stages
is data (`EVSTAGES`), but what each stage shows is written out by hand in `renderEvents` (crew.js), about 130 lines of if / else.

**What:** one definition an event, in `events.js` (already the home of the order of steps):
- its name and icon, who it leaves behind (today's `CALLS`), and its stages in order;
- for each stage: when it is open, when it counts as done, and its controls, picked from a short standard list:
  `who` (everyone or a tribe), `where` (a fixed place, a picked arena, Exile), `how` (Cinematic or Snap), `left` (who is left
  behind, and why), `pickPlayer`, `pickOption`, `line` (a status in plain words), `button` (a label and one of the named
  actions the page already has: bring in, send home, roam, cut, say, vote, tally, read, out, swap);
- and `panel: name` for the few stages that are truly their own (the challenge's prizes, the vote list, reading the votes and a
  tie, writing tree mail). Those stay hand-built, each in its own named function. Forcing them into data would make them worse.

**How, so nothing breaks:** one event at a time, each on the same branch, tests after each: Exile (newest and simplest), the
opening, the shared Bring them in and Send home stages, Tribal, the challenge, then swap, merge and tree mail. The proof is the
event tests passing unchanged, and a picture of every stage's controls taken before and after and compared.

**A check:** `tools/check_survivor_events.js`: every control and action an event names exists; stage names are unique; every
event that gathers people has a way to send them home.

**After it:** a new event with standard stages is about ten lines in `events.js`, and every event looks and works alike.

## Done: step 3, the rest of the numbers (2026-12-08). The framework is complete.
Tom: "I want the frame work complete. All data to be perfectly sorted and categorized as required." Built: everything listed
below is in `catalog.js`, and more that the inventory found (the fixtures the host places and their names, reach, the well, the
boats' timings, the firewood tree, which the catalogue did not have). Every dial has a line of plain words (LABELS) and the
check fails without one. `RULES.md`, "Where data lives", is the map. Tests can be run by what they cover (`tests/tags.py`).
Changed on the second check: the season's set-up, the schedule's kinds and the challenge games stay in their own data files
(`season.js`, `schedule.js`, `games.js`). Each already had one home and a check; one giant file would be harder to edit, not easier.
The plan as written:
Into `catalog.js`, shown under Dials on the balance page: the computer players' numbers (`BOTS`, `BRAIN`), the island clock,
the play styles and schedules (`season.js`), fishing, night. And the pictures take their names from the catalogue, so a name
lives in one place only (today the check only holds them equal).

## Done first: step 4, faster feedback (2026-12-08)
Tom: "do 4 first to make things faster." Built: `tests/quick.sh` (about a minute) and `tests/runfast.sh` (two at a time:
36 minutes against 68, measured, all 103 passing, none needed a second go). Still open: tagging tests by what they cover.
The plan as written:
The 103 tests take about 95 minutes, one at a time. That is the real brake on quick changes.
- A **quick set** for an edit to `catalog.js`: the node check and `catalog_test.py`, under a minute.
- Run the full set **two at a time** (this workspace has two cores): about half the time, to be measured. Tests already use
  their own browser and their own saved state, so they should not collide; any that do get marked to run alone.
- Tag each test with what it covers (events, bots, world, items), so a change to events runs the event tests first.

## Not doing, on purpose
- **No general "UI from data" engine** for the player card, Settings or the Items tab. They change rarely; a format for them
  would cost more than it saves. If one starts to change often, it gets the events treatment then.
- **No editing on the balance page.** It shows; `catalog.js` is edited. One place to change a number, with its history in git.
- **No change to saved games or the engine (`src/`).**

## The plan, checked twice
1. **Against the code.** `events.js` is loaded only by the host page, which is the only place events are drawn: right home.
   It already has a second, older list (`STEPS`, the order of steps the host's timeline plays): step 2 folds the two into one
   definition, so an event is described once. The stage code leans on about a dozen values worked out in `renderEvents`
   (the group that is there, the gathering, the vote in progress): they become one context object handed to every control and
   panel, not globals.
2. **Against how it is usually done.** Data for what repeats, code for what is unique (the `panel` escape hatch); small steps
   each proved by tests; one definition a thing; a check that runs by itself; views worked out from the data, never copied.
   The one risk is over-building: so the format only grows a control when a second event needs it.
