/* story_rules.js - STORY (Survivor test island). Battle tables. This sketch has no fights, so these are
   empty; they exist because the engine reads them. Loads after src/rules.js. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const R = G.rules;

  R.MOVES = {};
  R.MOVE_ORDER = [];
  R.ITEMS = {};
  R.ENEMIES = {};
  R.WILD_TABLE = [];
})(typeof window !== 'undefined' ? window : globalThis);
