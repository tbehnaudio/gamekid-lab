/* rules.js - ENGINE. Pure battle rules (no DOM): progression and attack maths. Used by the game and
   by balance simulations in Node. Each story adds its own tables on top (moves, items, enemies):
   see stories/<name>/story_rules.js. A story may also override the numbers below. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const R = G.rules = {};

  /* ---- Progression ---- */
  R.xpNeed = function (level) { return 10 * level; };
  R.maxHp = function (level) { return 30 + 5 * (level - 1); };
  R.WIN_HEAL = 6;

  R.rand = function (lo, hi, rng) { return lo + Math.floor(rng() * (hi - lo + 1)); };

  R.playerAttack = function (mv, level, rng, bonus) {
    if (rng() * 100 >= mv.acc) return { hit: false, dmg: 0 };
    return { hit: true, dmg: R.rand(mv.lo, mv.hi, rng) + (level - 1) + (bonus || 0) };
  };

  R.enemyAttack = function (mv, weak, rng) {
    if (rng() * 100 >= mv.acc) return { hit: false, dmg: 0 };
    let d = R.rand(mv.lo, mv.hi, rng);
    if (weak > 0) d = Math.ceil(d / 2);
    return { hit: true, dmg: d };
  };

  R.pickEnemyMove = function (def, rng) {
    return def.moves[Math.floor(rng() * def.moves.length)];
  };
})(typeof window !== 'undefined' ? window : globalThis);
