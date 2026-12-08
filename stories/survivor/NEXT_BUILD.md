# SURVIVE: the build of 2026-12-08, step by step

Tom said "Build" at 15:00 for the talk of 12:22 to 15:35 (`DESIGN.md`, 2026-12-08). The numbers are Claude's (C), from the season
model (`SEASON_PLAN.md`, section 11; `tools/survivor_season.js`, MODEL), and go in as the starting point. Safest first; every step on
its own branch, all tests passing before it merges. This page says where the build stands, so any session can pick it up.

## Done
1. **One fire pays a tribe** (PR 450). The site take-back was already in the game.

## Step 2: one regrowth system for every plant (branch `tom/regrowth`)
- **The rule:** a plant holds so many of a thing; each one taken comes back after a wait; the wait depends on how many are on the
  plant (slowest from bare). Nothing dies: a palm stripped of its fronds stands bare and comes back.
- **Data** (`catalog.js`, RESOURCES): each thing a plant gives becomes `{ each, gaps: [wait from 0 to 1, from 1 to 2, ...] }`, counted
  in game days. Until step 3 a game day is a real day.
- **One helper** (`catalog.js`, `grow(taken, since, each, gaps, now, dayMs)`): returns how many are still taken and since when.
  Used by the game and by the host page; today the same sum is written out five times (`standNow`, `palmNow`, `pineNow` in
  `data.js`; `canesAt`, `pineF0`, `palmHas` in `crew.js`).
- **Coconuts** come back (2 a palm; waits 36, 18). **Firewood** comes back a stick at a time (2 a tree; waits 4, 2) and moves from
  each player's own record (`flags.sticks`) to the crew's, so trees are shared like every other plant.
- **The palm rests:** `Px` (the dead palm picture) shows while a palm has no fronds; it gives coconuts again once a frond is back.
- **Numbers (C):** fronds 6, 4, 2; leaves 6, 4, 2; bamboo 3 a stand, 3, 2, 1; sticks 4, 2; coconuts 36, 18.
- **Proof:** a node test of `grow` against hand sums; the plant tests (`bamboo_test`, `call_0400_test`, `frond*`, `palm*`, `fire*`,
  the bots' tests) updated for the new waits; the full suite.

## Step 3: everything counts game days (the slinky)
- A season setting: the real length of each game day (the schedule maps game days to real dates; episodes pin them).
- One function, `dayMs(now)`, that every rate goes through: regrowth, the belly, thirst, the fire, sleep and chair points.
- The sky's day and night stay their own loop.
- The players' schedule shows the real dates beside each day number. A shortest length for a game day.

## Step 4: the fuller island
- A camp: 48 palms (24 bearing coconuts), 20 screw pines, 20 bamboo stands, 12 beach hibiscus (vau: check the plant first), 96
  firewood trees marked as such. Evened out within 60 tiles of the beach, not only inside the bounds (Tom, 15:20).

## Step 5: the costs and the new things
- Reprice what exists (ladder in `SEASON_PLAN.md`, section 11). Then, each its own piece of work with a picture drawn in code:
  twine, the bench, the drying rack, the shelter in three steps (rain wears the roof, fronds mend it), the fish trap, the stone
  ring (the big fire: burns a stick in half the time, cooks faster, no more points; the fire is out from the first stone to the
  last), the player-built fire pit (8 stones), the raft, the hammock.

## Step 6: the merge
- Settings: "Tribes merge with" (kinds; everything ticked). The Merge event: where they go, and what each tribe really brings.
- Tribes of up to 12. One camp in play after it.
