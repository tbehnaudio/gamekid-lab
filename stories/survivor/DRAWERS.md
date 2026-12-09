# The three drawers

Tom, 2026-12-09: numbers, rules and pictures are kept apart, so any one can be changed without the others.

| Drawer | File | Holds |
|---|---|---|
| Numbers | `catalog.js` | Every price, rate, timer and dial. |
| Rules | `data.js` (the game), `crew.js` (the host's page), `world.js`, `moves.js` | What happens, and the state of it. A rule never draws. |
| Pictures and animation | `story_art.js` | What it looks like. `G.SURVIVOR_VIEW.name(...)`, `G.survivorFishView`, the item and tile pictures. |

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
   - 5b. A new file, `crew_paint.js`, loaded after `crew.js`. The painting moves into it one function at a time: the film frame, the island names, the boats, the travel board, the island and its trails, and last the map itself. The painting reads about 70 things the rules keep (the people, the camera, what is selected, the layers). The rules hand those over through one object, `SURVIVOR_HOST`, so the painter can read them and cannot change them. (Done 2026-12-09: the three things the painter used to set, far or close, which name tags were drawn and the puff's clock, are back with the rules. `paintMap` changes nothing now.)
   - 5c. The cards and the panels are page layout (HTML), styled in `survivor_crew.html`: already apart. The small pictures inside them (`bigPic`, the stage panels) move to `crew_paint.js` too.
6. Numbers still written in the rules: sizes, timings and reaches that are not yet dials. Each goes into `catalog.js` TUNE with a label.
7. `world.js` and `moves.js`.

After part 7 a check is added to `tools/` that fails if a rules file draws.
