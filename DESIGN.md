# gamekid-lab: what we are building

This is the shared understanding for Tyler, Tom and both of their Claudes. If something here is out of
date, fix it in the same branch as the change that made it out of date (see "Changing this file").

## What the project is

gamekid-lab is a **laboratory for a game engine**: top-down walking around, with turn-based encounters
now and then. Its job is to let us **test different play styles** (scraps, dialogue duels, stealth,
puzzles, quiet observation) inside one small engine.

It is not a game about any one story. The current **test story** is *To Kill a Mockingbird*, where you play
Scout. Later we may swap in other stories and settings. When in doubt, favor the lab over the story.

## Engine and story stay separate

- **Engine** (`src/engine_*.js`): movement, dialogue boxes, battles, menus, drawing, saving, audio. It must
  not name the story (no "Scout", "Maycomb", "Atticus" in engine code).
- **Story** (`src/story_*.js`, `src/data.js`, the enemy/kid/rumor tables in `src/rules.js`, art in
  `src/gfx.js`): maps, characters, dialogue, journal, rumors, wording.
- The engine reaches the story only through `G.story` hooks. The list is at the top of `src/story_hooks.js`.
- If the engine needs a new story-specific thing, add a hook. Don't write the story into the engine.

Known leftovers (the engine still names the story in a few places; clean up on a later branch):
- The teacake item is hard-coded in `engine_battle.js` and `engine_menu.js` (bag logic and `R.ITEMS.teacake`).
- `engine_world.js` builds the player with `G.STYLES.scout`.
- `rules.js` mixes engine rules (moves, XP) with story content (enemies, kids, rumors).

## Principles for the current build

Play and structure
- Each chapter has one goal and a play style to test. See `CHAPTER_GOALS.md`. Only Chapter 1 is built (about 10 minutes).
- The player should learn the whole story by playing it.
- Click-to-teleport stays in during the testing phase.
- Every build shows its version number in the corner. Bump it only when we agree on a release.

Dialogue
- No exposition dumps. Carry backstory through things you can examine (a photograph, an armchair).
- Never split a sentence across dialogue screens.
- The narrator looks different from character speech. The narrator is Scout herself, first person.

Look and sound
- 16-color pastel and jewel-tone palette. No green-dominant look.
- Audio: smooth, comforting, old home-organ tones, not bright or blippy. Longer, developed music
  drawing on 1930s country-western radio harmony.

Rumors
- Rumor enemies stay. You can trace a rumor to the child who started it, or rewrite it into your own.

## Rules for everyone (including the Claudes)

- **Original art, music and text only.** No outside assets, no passages from the book. Describe styles in
  generic terms.
- No outside branded games or characters as references in code, art, text or notes.
- Nobody edits `main` directly. Work on your own branch (`tyler/topic`, `tom/topic`) and merge by pull request.
  GitHub now enforces this: a ruleset called "Protect main" blocks direct pushes, requires 1 approval from
  the other person, and blocks force-pushes and deletion. Tyler can bypass the approval for pull requests only.
- **The repo is public.** Never commit secrets, personal details or anything we don't want strangers to see.
  That makes "original art, music and text only" matter even more.
- Check `WORKING_ON.md` before you start, and keep it current.
- Keep files small so we rarely edit the same one.

## Changing this file

When Tyler and Tom decide something that changes the project (a principle, a rule, the engine/story line):

1. Say so to your Claude and ask it to update this file.
2. It goes on a branch and a pull request like any other change. The other person approves it.
3. Add a line to the decision log below: date, what changed, why.
4. After it merges, both of you pull. Until then the other Claude does not know.

Start of every session: pull `main`, then read this file.

## Decision log

- 2026-11-28: Project named gamekid-lab. Mockingbird is the test story only; other stories may replace it.
- 2026-11-28: `src/game.js` split into `engine_*` and `story_*` files so the story can be swapped. Behavior unchanged.
- 2026-11-28: Work by branch and pull request, using GitHub Desktop. See `WORKFLOW.md`.
- 2026-11-28: Repo made public so branch rules are free. "Protect main" ruleset turned on: pull request + 1 approval required for `main`.
