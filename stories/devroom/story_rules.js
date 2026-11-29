/* story_rules.js - STORY (Dev Room). No battles here; the tables exist because the engine reads them. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const R = G.rules;
  R.MOVES = {}; R.MOVE_ORDER = []; R.ITEMS = {}; R.ENEMIES = {}; R.WILD_TABLE = [];
})(typeof window !== 'undefined' ? window : globalThis);
