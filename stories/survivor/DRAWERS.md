# The three drawers

Tom, 2026-12-09: numbers, rules and pictures are kept apart, so any one can be changed without the others.

| Drawer | File | Holds |
|---|---|---|
| Numbers | `catalog.js` | Every price, rate, timer and dial. |
| Rules | `data.js` (the game), `crew.js` (the host's page), `world.js`, `moves.js` | What happens, and the state of it. A rule never draws. |
| Pictures and animation | `story_art.js` | What it looks like. `G.SURVIVOR_VIEW.name(...)`, `G.survivorFishView`, the item and tile pictures. |
| The host's pictures | `crew_paint.js` | How the host's map looks. Reads the rules through `SURVIVOR_HOST`. |

How a rule asks for a picture: it works out what is so (where on the screen, how full, which frame) and calls the picture by name.
The picture is handed plain facts and nothing else. Each picture's comment says what it is handed.

## The size of the job (counted 2026-12-09)

| File | Lines | Places that draw | Pieces |
|---|---|---|---|
| `data.js` | 2,642 | 180 | 30 overlays |
| `crew.js` | 4,237 | 135 | the host's map, the opening film, the cards |
| `cast.js` | 224 | 54 | the other players, the voting booth |
| `world.js` | 617 | 8 | 1 |
| `moves.js` | 231 | 4 | 1 |

## The parts, in order. Each is tested and merged before the next. No part changes how the game plays.

1. **DONE 2026-12-09.** The fishing view and the shoal ripples. The rustle, the belly bar, the thirst bar, a half-built thing's bars, the placing ghost, the seat's posts (and a bench's now look like a bench's).
2. **DONE 2026-12-09.** The falling item, the fire's sparks and steam, the flying item, the table tops, the Tribal flames, torch shafts and smoke, the turned rock, the thing going up from the hands. (The prompt line under the screen is page text, styled in `style_sheet.js`: already apart. What is held in the hands was already one picture, `G.survivorDrawHeld`.)
3. **DONE 2026-12-09.** The game's big views: the backpack, the table, the set map and the mini map. In each, the rules word the lines and say what is where; the art draws.
3b. **DONE 2026-12-09.** What people wear (the backpack, the host's hat and cape, sitting in a boat), the tribe boats, and the whole film of the arrival moved from `data.js` to `story_art.js` as they were. `data.js` drew in 180 places; it now draws in 10. Left there: the thing held in the hands and its swing (`drawHeld`), the hand slots at the top right, the hold-to-walk demo.
4. **DONE 2026-12-09.** `cast.js` draws nothing now: the sea trip, the boat ride and what it passes, the dark screen, the voting parchment, the cut scene are pictures in `story_art.js`. Also the tool slots and the top banner from `data.js`. **Left in `data.js` (4 places): the thing held in the hands and its swing (`drawHeld`, `swing`): one tightly knit piece, to be moved whole and tested on its own.**
5. `crew.js`, the host's page. The biggest piece, in steps:
   - **5a DONE 2026-12-09.** The page's beat is split in two: `draw()` moves time on (the rules), `paintMap()` paints what is so.
   - **5b DONE 2026-12-09.** `crew_paint.js`, loaded after `crew.js`, holds the painting of the host's map: the film frame, the island names, the boats, the travel board, the island and its trails, and the map itself (8 painters). They read what the rules keep through one doorway, `SURVIVOR_HOST` (74 names, each a getter: read, never changed). `crew.js` drew in 135 places; 5 are left (the sea name tags and the map labels, which also remember where they last put each label: next).
   - **5b2 DONE 2026-12-09.** The sea name tags and the map labels moved too (10 painters). What they remember between frames sits in two boxes in the rules file (`tagBox`, `labBox`). `crew.js` now draws nowhere; it only measures text width (`textW`), which is not drawing.
   - 5c. The cards and the panels are page layout (HTML), styled in `survivor_crew.html`: already apart. The small pictures inside them (`bigPic`, the stage panels) move to `crew_paint.js` too.
5c. **DONE 2026-12-09.** The small pictures on the host's cards (thumbnails, icons, faces, the voting parchment, the mirror of the host's own game screen) are painted from `crew_paint.js`.
5d. **DONE 2026-12-09.** `data.js`: the thing held in the hands and its swing, night and its glows, and things lying on the ground are pictures in `story_art.js`. `world.js`: the island chart. `moves.js`: the poses (arm over walking legs, crouch, arms up) and the shimmy.
5e. **DONE 2026-12-09. The check.** `node tools/check_survivor_drawers.js` fails if `data.js`, `crew.js`, `cast.js`, `world.js` or `moves.js` puts a dot on a screen. Today: none does (it finds 437 places in the two picture files, which is where they belong). Measuring the width of text is not drawing.

## What is left

6. **DONE 2026-12-10 (first pass).** Numbers out of the rules and into `catalog.js`, each with its line of plain words: how long a computer player keeps at each job, how much fire it wants left before cooking, how hard each job pulls on it (20 dials); the hands (lift, swing, strike), the touch stick, the paper map's light, the tribe size regrowth is written for (11 dials). 122 dials now, 92 before. The host's page also kept its own copy of some numbers for the moment before the game loads (fire 8 hours, belly 12 hours, and so on, 36 places): it reads the catalogue now (`TAB`), so no number is written twice. **Not moved, on purpose:** where things sit on a screen (layout is the picture's business) and unit sums (60 minutes in an hour).
7. `world.js` and `moves.js`.

