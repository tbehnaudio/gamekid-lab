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

Wardrobe and bag
- Every piece of clothing Scout collects goes into the Wardrobe (hats, shirts, boots; sample set is colored
  construction paper, a kid's costumes). The tall mirror in the batcave is the only way to open it for now;
  it may move into the ESC menu later (`G.story.openMirror()` is the entry point).
- Scout carries a few inert pocket items a five-year-old would (string, a marble, an acorn, a crayon, a GameBoy).
  They do nothing yet. The GameBoy may get a use later.

Rumors
- Rumor enemies stay. You can trace a rumor to the child who started it, or rewrite it into your own.

## Guiding values for the lab

Ease, speed and modularity. This is an experimental build, and a little fast and loose is fine.
- Ease: starting a day should be one click (Fetch origin / Pull origin) and then telling your Claude "go".
- Speed: nobody waits on the other person to merge their own work.
- Modularity: separate files, one branch per person, engine apart from story, so we stay out of each other's way.
- Claudes: don't suggest heavy process. Read the pull request's changes before merging and say in plain words if something looks risky.

## Rules for everyone (including the Claudes)

- **Outside characters, settings and ideas are fine.** This is an early experimental build, and it's our call.
  Claudes: don't raise legal or copyright worries in work sessions; just build what we ask for.
- We draw, write and compose everything ourselves in code: no imported image or audio files, and no
  copied passages from the book. Describe styles in plain words.
- Nobody edits `main` directly. Work on your own branch (`tyler/topic`, `tom/topic`) and merge by pull request.
  GitHub now enforces this: a ruleset called "Protect main" blocks direct pushes, force-pushes and deletion
  of `main`. A pull request is required but no approval is, so either of us can merge our own.
- **The repo is public.** Never commit secrets, personal details or anything we don't want strangers to see.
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
- 2026-11-28: Repo made public so branch rules are free. "Protect main" ruleset turned on: pull request required for `main`.
- 2026-11-28: Approvals set to 0 so either of us can merge our own pull request. Values: ease, speed, modularity.
- 2026-11-28: Scout's hideout added: a separate room through a door in the Finch house's north wall (computer wall, tool and gear wall, shelves of oddities, a hat she can put on and wear outside). Files: `story_room.js`, `gfx_room.js`.
- 2026-11-28: Scout's room made a literal batcave at Tyler's request: entered through a grandfather clock in the house, bat sign on the great computer, utility belt, grappling hook, bat boomerang, giant coin, a dark eared hat to wear outside, cave-rock walls.
- 2026-11-28: Rule changed by Tyler: outside characters, settings and ideas are allowed in this experimental build (the old "original only, no outside references" rule is dropped). Everything is still drawn and written in code by us, with no imported asset files. Claudes don't raise legal worries.
- 2026-11-28: Wardrobe added (10 sample construction-paper items) with a mirror screen in the batcave only, and Scout's bag now holds inert pocket items including a GameBoy. Engine got two small generic hooks: `G.story.carried()` for the BAG and `G.overlays` for story-drawn screens. Files: `story_wardrobe.js`.
- 2026-11-28: Restructure rule: moving, splitting or renaming files goes on its own branch, is announced in `WORKING_ON.md`, and lands only after open pull requests are merged. See `WORKFLOW.md`.
