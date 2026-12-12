/* set_dive.js - STORY (Survivor). UNDER THE WATER: data only (game_dive.js reads it).
   THE WRECKS (Tom, 2026-12-12: "Let's do a fixed wreck. and then I'm sure it'll be modular enough to change it, right?"): part of the sea
   floor from the start, so the underwater map never changes under the players; the host hides things in them. One a camp to start.
     camp:  the camp whose water it lies in
     along: how far along that camp's stretch of coast, 0 at one end to 1 at the other
     kind:  what it looks like (story_art.js, diveWreck): 'boat' a small boat on its side, 'mast' a broken mast and hull
   Move one, or add another, by editing this list. */
(function () {
  'use strict';
  window.SURVIVOR_DIVE = {
    wrecks: [
      { id: 'w_tne', camp: 'TAVUA: NORTH-EAST CAMP', along: 0.62, kind: 'boat' },
      { id: 'w_tse', camp: 'TAVUA: SOUTH-EAST CAMP', along: 0.4, kind: 'mast' },
      { id: 'w_ts', camp: 'TAVUA: SOUTH CAMP', along: 0.55, kind: 'boat' },
      { id: 'w_mk', camp: 'MONURIKI: CAMP', along: 0.35, kind: 'mast' },
      { id: 'w_mo', camp: 'MONU: SOUTH-WEST CAMP', along: 0.5, kind: 'boat' }
    ]
  };
})();
