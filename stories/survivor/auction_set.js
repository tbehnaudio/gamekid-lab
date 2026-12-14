/* auction_set.js - STORY (Survivor). THE AUCTION SET AT THE OVAL (Tom, 2026-12-14, 03:55 to 04:17, built 04:19).
   "I want the benches facing to the east ... on the west side of the set, and then I want the host to be on the east side facing west ...
   on the north side ... and then the table would be to his left ... facing west ... just to the south of the host"; the gap "is between the
   benches and the table and the host". "The table doesn't have to be a real table. It could be just an art piece and then the item ... is
   programmed to float right in the middle on top of the table ... bounds to make people not be able to walk over it"; sized so that
   "somebody could walk right up to it and be in range". One lot on it at a time, as on the show.
     - two rows of bench seats on the west side, facing east: where the bidders sit, held there by the host's gathering
     - the host's mat on the east side, toward the north, facing west
     - the table just south of him, one tile deep and three long, its front to the west: set dressing, solid. Its middle tile is where the
       lot lies (an ordinary thing on the ground, drawn on top of the table); the winner stands in front of it (front) and A reaches it.
   OUR CALL: the sizes and distances. Worked out from the oval's outline; nothing is stored. The tiles are drawn in story_art.js (Qa0 to Qa2,
   Qau), laid over the ground by world.js; the host's page (crew.js) reads the seats, the host's spot, the lot and the front from here. */
(function () {
  'use strict';
  const G = window.G, SET = G.ISLAND_SET; if (!SET) return;
  const K = 65536, key = (x, y) => x + y * K;
  ['Qa0', 'Qa1', 'Qa2'].forEach(t => G.SOLID.add(t));            // the table; the bench seats and the host's mat are open (you stand on them)
  function build(boundName) {
    const zone = (SET.bounds || []).find(z => z.name === boundName); if (!zone) return null;
    const xs = zone.line.map(q => q[0]), ys = zone.line.map(q => q[1]), cx = Math.round((Math.min(...xs) + Math.max(...xs)) / 2), cy = Math.round((Math.min(...ys) + Math.max(...ys)) / 2);
    const tiles = new Map(), put = (x, y, t) => { tiles.set(key(x, y), t); return { x, y }; };
    const seats = [];
    [[-4, 0], [-5, 1]].forEach(([dx, row]) => { for (let dy = -3; dy <= 3; dy++) { const p = put(cx + dx, cy + dy, 'Qau'); seats.push({ x: p.x, y: p.y, face: 'right', row, k: dy }); } });   // 14 seats, the front row first, from the middle out
    seats.sort((a, b) => a.row - b.row || Math.abs(a.k) - Math.abs(b.k) || a.k - b.k);
    const host = put(cx + 4, cy - 2, 'Qh'); host.face = 'left';
    for (let k = 0; k < 3; k++) put(cx + 4, cy - 1 + k, 'Qa' + k);
    const lot = { x: cx + 4, y: cy }, front = { x: cx + 3, y: cy, face: 'right' };
    return { name: boundName, c: { x: cx, y: cy }, seats, host, lot, front,
      at: (x, y) => tiles.get(key(x, y)) || null,
      seatAt: (x, y) => seats.find(s => s.x === x && s.y === y) || null };
  }
  const S = build('MANA: THE OVAL');
  G.AUCTION_SET = S;
  G.auctionTileAt = (x, y) => S ? S.at(x, y) : null;
})();
