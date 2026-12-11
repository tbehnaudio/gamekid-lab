/* challenges.js - STORY (Survivor). THE GAMES THAT PLUG IN (Tom, 2026-12-11, 05:43: "each game we would program to have like the
   correct controls"; 05:46: "the journey would also need like a plug and play type system for the event").

   The plumbing is the same for every game: the host starts it, the game is played, and it reports how it came out (the
   finish order of the tribes, or a win or a loss). Each game below says where it is played and how it is laid out; its
   own host controls are drawn by the host page (crew.js, PLAYCTL) from the name in `controls`. Its numbers are in
   catalog.js (TUNE.tiles, TUNE.dig). Loaded by the game page and the host page alike. Rules only: nothing here draws.

   Where each is played is OUR CALL, from the set research and the game map (2026-12-11):
     the tile hunt: a roped area inside Mana's Challenge field (zone mana_field), the open stretch found on the game map;
     the journey dig: the sandbank east of Mana (zone sandbank), drawn as a sand islet by world.js (ISLETS below). */
(function (root) {
  'use strict';
  const T = () => root.SURVIVOR_CATALOG.TUNE;
  /* a little dice that gives the same throws for the same seed, so the host's page and a test lay out the same field */
  const dice = seed => { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const OPEN = 'sgG';                                                // ground a tile or a pile may lie on

  /* THE ISLETS the game map does not have: [the middle, half its width, half its height] in whole-island tiles (world.js draws
     sand there, a strip of wet sand round it, then the lagoon). The sandbank: its zone on the game map, 96 by 105 tiles. */
  const ISLETS = { sandbank: { x: 6332, y: 5348, rx: 40, ry: 44, landing: 'THE SANDBANK' } };

  const GAMES = {
    /* THE TILE HUNT (Tom, 2026-12-07, 2026-12-09 and 2026-12-11, 03:35 to 05:43). Ten blank tiles a tribe lie in the open in a roped
       area; one player a tribe is the caller and sees the numbers from the perch. Fetch: every tile is carried back to the tribe's board
       (ten slots). Solve: once all ten are in, the board unlocks and the caller calls the order; a tile on the board is swapped with
       the one in your hands, or lifted out. The first tribe with 1 to 10 in order wins. */
    tiles: { name: 'Tile hunt', kind: 'challenge', at: { x: 5465, y: 5824 }, controls: 'tiles',
      lay(tribes, seed, ground) {
        const N = T().tiles.n, [W, H] = T().tiles.area, gap = T().tiles.gap, x0 = this.at.x, y0 = this.at.y, r = dice(seed), tiles = [], slots = [], perch = [];
        const room = Math.floor(W / Math.max(1, tribes.length));
        tribes.forEach((t, k) => { const bx = x0 + k * room + Math.floor((room - N) / 2);
          for (let i = 0; i < N; i++) slots.push({ x: bx + i, y: y0 + H - 2, i, tribe: t });
          perch.push({ x: x0 + Math.floor(W / 2) - tribes.length + k * 2, y: y0 + 1, tribe: t }); });
        const far = (x, y) => tiles.every(q => Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) >= gap);
        tribes.forEach(t => { for (let n = 1, tries = 0; n <= N && tries < 4000; tries++) {
          const x = x0 + 2 + Math.floor(r() * (W - 4)), y = y0 + 4 + Math.floor(r() * (H - 9));
          if (!OPEN.includes(ground(x, y)) || !far(x, y)) continue; tiles.push({ x, y, n, tribe: t }); n++; } });
        return { tiles, slots, perch, rope: [x0, y0, W, H] };
      } },
    /* THE JOURNEY DIG (Tom, 2026-12-11, 03:37 to 03:45): risk your vote. A hundred sand piles one every four tiles in a roped patch on the
       sandbank; the item is in one. Two minutes; the journeyer starts in the middle; a dug pile goes flat. Found: the host's advantage.
       Not found: a lost vote. */
    dig: { name: 'Sand dig', kind: 'journey', islet: 'sandbank', controls: 'dig',
      lay(seed) {
        const D = T().dig, I = ISLETS.sandbank, half = Math.floor(D.size / 2), x0 = I.x - half, y0 = I.y - half, r = dice(seed), piles = [];
        for (let y = y0 + 2; y < y0 + D.size - 1; y += D.every) for (let x = x0 + 2; x < x0 + D.size - 1; x += D.every) piles.push({ x: x + Math.floor(r() * 2), y: y + Math.floor(r() * 2) });
        piles.length = Math.min(piles.length, D.piles);
        const mid = { x: I.x, y: I.y }, keep = piles.filter(q => q.x !== mid.x || q.y !== mid.y);
        return { piles: keep, prize: Math.floor(r() * keep.length), start: mid, rope: [x0, y0, D.size, D.size] };
      } }
  };
  /* how a tribe's board stands: 'fetch' (not all in), 'solve' (all in, not in order), 'done' (1 to N in order) */
  const board = (slots, tribe) => { const s = slots.filter(q => q.tribe === tribe).sort((a, b) => a.i - b.i);
    if (s.some(q => !q.tile)) return 'fetch'; return s.every((q, i) => q.tile === i + 1) ? 'done' : 'solve'; };
  const api = { GAMES, ISLETS, board, dice, game: id => GAMES[id] || null };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SURVIVOR_PLAYS = api;
})(typeof window !== 'undefined' ? window : globalThis);
