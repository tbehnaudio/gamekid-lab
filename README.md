# Mockingbird Lab (Chapter 1 proof of concept) - v1.3

A small top-down adventure with turn-based encounters, set in Maycomb. You play Scout. About 10 minutes. Everything (art, music, text) is original and generated in code; there are no external assets.

## Run it

Open `mockingbird.html` in any modern browser (or open `index.html` and pick the story). No install, no server. It is a 160x144 screen drawn on a canvas in a 16-color pastel and jewel-tone palette.

## Controls

| Action | Keys |
|---|---|
| Move | Arrow keys or WASD (two together walk on a slant, in a story that turns that on) |
| Confirm / talk | Z, Space or Enter |
| Cancel / run | X, B, Backspace or Shift |
| Menu (Goal, Journal, Bag, Save, Sound) | Esc, M or Tab |
| Run there | Click or tap any tile on the screen |
| Top-down or iso | A story may offer it (Survivor: MENU > VIEW). See DESIGN.md, "Two views" |
| Teleport (testing aid) | Shift+click any tile on the screen |
| Copy a picture of the screen | C, or the PIC button |
| Copy the last 2.4 seconds as one picture | V, or the CLIP button |

Movement: a tap moves exactly one tile. Pressing a new direction turns Scout in place first; hold to keep walking. Teleporting triggers nothing on arrival (no doors, scenes or scraps). Running there is ordinary walking, only faster: the hero takes the shortest way round, every step counts, and the run stops when something happens or you touch the stick or a button. Hold B to run (see DESIGN.md, "Walking and running").

On a phone or tablet, touch controls appear (a thumb stick that centres itself under your thumb, where a gentle push strolls and a full push goes at the usual pace; large A and B buttons; MENU): the screen on top and the controls below in portrait, or a big screen with controls at the sides in landscape. Tap the gear to drag the controls where your hands want them and resize them; your layout is saved on that device. Progress saves to the browser (use Save in the menu; it also autosaves).

Capture (`src/capture.js`): PIC copies the screen to the clipboard at four times life size. CLIP copies the last 2.4 seconds as one sheet of 36 small frames, oldest first, each stamped with its time, the hero's tile and pace. It looks backward, so do the thing and then press it. Paste either into a chat to show what happened. Where the browser will not copy by itself (a phone opened over plain Wi-Fi), the picture is shown on the page to press and hold.

Button names in text: write `{A}`, `{B}`, `{MENU}` or `{MOVE}` in anything a story shows, and the player sees the name that fits how they are playing (A, B, MENU, STICK on a touch screen; Z, X, ESC, ARROWS on a keyboard). A story with the two extra phone buttons (`src/pad.js`) may also write `{A2}` and `{B2}` (A2, B2 on a touch screen; Q, E on a keyboard).

## Dialog styles

People speaking get a light box with a name tag. The narrator is Scout herself, in a dark box with no tag: first person, past tense for story beats, present tense when she looks at things. Pages never break in the middle of a sentence. Backstory lives in things you can examine (family record, photographs, armchair); the Journal fills in as you look around.

## Rumors

Wild rumors in the weeds have a RUMOR option in the fight menu.

- **TRACE IT:** each rumor was started by one of four neighborhood kids, and the way it is worded gives them away. Read the clue under each name and pick the right child. Tracing wins the scrap with bonus XP and adds that child to the Journal. A wrong guess costs a turn.
- **REWRITE IT:** pick three words to build a rumor of your own. Mostly kind or mostly silly wins the scrap and keeps the rumor (up to two of each). Mostly spooky backfires and the rumor grows. Three different tones just tangles it.
- **Boss:** kept rumors appear as a RUMOR option against the Radley Dread. A kind rumor takes 10 off its strength; a silly one makes it lose a turn.

If your nerve runs out you wake up inside the Finch house.

## What to do in Chapter 1

1. Talk to Atticus and Calpurnia in the house, then go outside.
2. Talk to Jem and to Miss Stephanie on the street.
3. Find Dill. Over three "days," look for trouble in the vacant lot weeds (random scraps with rumors, dogs and hornets). Eat teacakes from your bag to heal.
4. Go to the Radley gate and take the dare.

The Journal has ten entries. Two of them (the Finch family and Maycomb) only appear if you examine the family record and the town sign.

## Files

- `index.html`: a short menu of the stories in the lab.
- `mockingbird.html`: the page for this story. It loads the engine, then the story folder.
- Engine, in `src/` (knows nothing about any story; shared by every story):
  - `src/rules.js`: battle maths (XP, health, hit and damage rolls).
  - `src/core.js`: drawing, palette, font, input, saving.
  - `src/audio.js`: reed-organ sound effects and the music sequencer.
  - `src/gfx.js`: the registries a story adds its tiles and enemy art to, and the picture lookup for people.
  - `src/templates.js`: templates (recipes with named parts). The person template, add-ons any character can wear, sizes and footprints.
  - `src/template_props.js`: furniture, building and nature templates (the Dev Room yard shows them).
  - `src/template_car.js`: a test car template (not loaded by any story): the example for new templates.
  - `src/engine_ui.js`: script runner, fades, toasts, dialogue boxes, list menus, text panels.
  - `src/capture.js`: copy a picture of the screen, or of the last few seconds, to the clipboard.
  - `src/engine_world.js`: tiles, collisions, warps, walking feel, talking/examining, click-or-tap-to-run-there, shift+click teleport.
  - `src/engine_menu.js`: the pause menu (the entries are listed in `DESIGN.md`, "The pause menu").
  - `src/engine_battle.js`: wild-encounter roll and the turn-based battle flow.
  - `src/engine_flow.js`: saving, title flow, new game, continue, chapter card.
  - `src/engine_draw.js`: world, battle, dialogue and menu drawing.
  - `src/engine_boot.js`: the frame loop and `G.boot()`. Always the last script.
- Story, in `stories/mockingbird/` (Chapter 1 / Maycomb):
  - `story_hooks.js`: save contents, start position, flags, triggers, defeat, hero labels and battle wording. Its header lists every hook the engine calls.
  - `story_rules.js`: Scout's moves, bag items, enemies, and the rumor tables.
  - `story_art.js`: map tiles, enemy art, Scout's battle sprite, the title bird.
  - `story_music.js`: the music, written as bars of chords and melody.
  - `data.js`: maps, characters, dialogue, journal, scenes.
  - `story_wardrobe.js`: the Wardrobe (clothes Scout owns and wears), the mirror screen, and the pocket items in her bag.
  - `story_room.js`: Scout's hideout room (things to examine) and the hat. Art for it is in `gfx_room.js`.
  - `story_rumors.js`: the rumor mill (trace, rewrite, spread) as a battle extra.
  - `story_screens.js`: title screen and chapter-complete card.
  - `CHAPTER_GOALS.md`: one goal for each of the 31 chapters, with a play style to test.

## Using it as a lab

- **New chapter:** add a map and NPCs in the story's `data.js`, a scene function in `G.scenes`, a goal in `G.goalText`, and journal entries.
- Story, in `stories/wimpy/` (Diary of a Wimpy Kid, Chapter 1; plays from `wimpy.html`): `data.js` (maps, doors, people, journal), `story_cast.js` (dialogue, POP and FRIEND, lunch tables), `story_art.js`, `story_music.js`, `story_hooks.js`, `story_screens.js`, `story_rules.js` (empty, no battles) and `CHAPTERS.md` (the plan for all 8 chapters).
- Story, in `stories/chili/` (Chili Cook-Off, one chapter; plays from `chili.html`): `data.js` (maps, doors, people, journal), `story_art.js` (tiles, title picture), `story_music.js` (hall song, title, tense), `story_hooks.js` (save, intro), `story_cast.js` (what people say), `story_items.js` (things to pick up, the pots), `story_judging.js` (the tasting and endings), `story_wardrobe.js` (masks and mirror), `story_piano.js` (edit and commit the hall music), `story_screens.js`.
- Story, in `stories/squirrel/` (Squirrel Noir, Chapter 0; plays from `squirrel.html`): same file layout as the others, plus `CHAPTERS.md` (the ten-chapter plan). Its `story_hooks.js` shows how to give a story a starting color filter (`G.story.defaultFilter = 'noir'`) and a rain overlay.
- **New story:** copy `stories/mockingbird/` to `stories/<name>/` and `mockingbird.html` to `<name>.html`, point the page at the new folder, give the story its own `saveKey` in `story_hooks.js`, and add a line to `index.html`. Leave `src/` alone. The hook list is at the top of `story_hooks.js`.
- **New play style:** encounters are started by `G.startBattle`. Swap in your own function (dialogue duel, stealth, puzzle) and keep the same win/lose return value.
- **Balance:** tune the story's `story_rules.js` (and the shared maths in `src/rules.js`). Both load headless in Node, in that order (`src/rules.js` first), so you can simulate many fights without playing.

## Version history

- **v1.3**: 16-color pastel/jewel palette; Scout narrates; reed-organ sound effects (softer, quieter dialog blips) and longer 1930s country-flavored music (waltz, two-beat, parlor, chase and minor-key tracks, 16 to 32 bars each); crunch and rustle before Dill steps out of the collards; defeat returns you to the house; rumor tracing and rewriting.
- **v1.2**: fixed dialog vanishing during black fades; tighter movement; click-to-teleport; shorter dialogue with lore moved into examinable objects; sentence-safe paging; narrator vs. character dialog styles; version label (top-right corner).
- v1.1 and earlier: first playable Chapter 1.

- **Color filters:** `src/filters.js` holds the filter presets; `src/palette.js` holds the 16 colors. A story's look is set in the Dev Room's **Story Editor** (the story desk), shared with everyone and kept in `art/drawn.js`; a story's own starting look in code is `G.story.defaultFilter`. The menu page has RUN only (the old per-phone TWEAK is gone).
- **Story Editor:** `stories/devroom/storyed.js`. Name, description, color look, notes for Claude and dialogue edits for each story. `tools/notes.js` is how Claude reads and closes the notes.
- Story, in `stories/dawntreader/` (Dawn Treader, Chapter 6 "The Long Sail"; plays from `dawntreader.html`): the voyage east, twelve chapters planned in `CHAPTERS.md`. `story_sailing.js` is the **sea chart** mechanic (steer a ship on open water with wind, a water supply, fog of the unknown, a chart screen, buoys to land at, and a hunting serpent); copy it for any story that sails. People use Tom's detailed painter (`G.drawDetailed`); Reepicheep and the serpent are drawn in `story_art.js`. Stories can add entries to the pause menu with `G.story.menuExtra()`.
- Dev Room, in `stories/devroom/` (plays from `devroom.html`): a clubhouse two or more people walk around in at once. Everyone sees the others' sprites, name tags and speech; stations (the easel for the sprite painter, the piano; the mirror on the north wall changes your look) carry a polite "I'm working here" sign; a chat log is kept for good. The shared layer is `src/net_room.js` (plain web requests to a free Firebase Realtime Database, or demo mode with no database). The easel opens a pixel painter for any picture in the game; its drawings are text in `art/drawn.js` (see DESIGN.md, "Hand-drawn sprites"). Setup steps and the posting script for Claude are in `devroom/README.md`.
