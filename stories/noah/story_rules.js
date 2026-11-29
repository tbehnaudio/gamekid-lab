/* story_rules.js - STORY (Noah's Ark). Battle tables. Chapter 1 has no encounters, so these are
   nearly empty; they exist because the engine reads them. Loads after src/rules.js. */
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
