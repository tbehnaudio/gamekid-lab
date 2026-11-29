/* story_rules.js - STORY (Chili Cook-Off). This story has no battles, so the battle tables are empty.
   The engine still wants these names to exist. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const R = G.rules;
  R.MOVES = {}; R.MOVE_ORDER = []; R.ITEMS = {}; R.ENEMIES = {}; R.WILD_TABLE = [];
})(typeof window !== 'undefined' ? window : globalThis);
