/* THE HUT'S ROOM: where each mat lies on its floor (Tom, 2026-12-11: "an actual room that players walk around in, like big, almost like a house
   or a cabin. And you have to find a place to set your mat down ... in any direction in the middle or on the edge or anywhere"; "size it for
   a 13 and leave it at that"). The hut is still three tiles on the island and a mat in it still lies, for every other rule, on one of those
   tiles. This file adds one thing: a spot on the room's floor for each such mat (crew.hutIn: by whose mat, the hut, x, y, and which way its
   head points). Rules only, and shared: the player's game (data.js) and the host's page (crew_score.js) both load it. Its size: catalog.js,
   TUNE.hut.room. The picture: story_art.js (room) and crew_paint.js (room). */
window.SURVIVOR_HUTROOM = (function () {
  'use strict';
  const D = () => window.SURVIVOR_CATALOG.TUNE.hut, W = () => D().room[0], H = () => D().room[1];
  const all = crew => crew.hutIn || (crew.hutIn = {});
  const inHut = (crew, id) => Object.keys(all(crew)).filter(w => all(crew)[w] && all(crew)[w].hut === id);
  const matAt = (crew, id, x, y) => inHut(crew, id).find(w => all(crew)[w].x === x && all(crew)[w].y === y) || null;
  const inRoom = (x, y) => x >= 0 && y >= 0 && x < W() && y < H();
  const door = () => ({ x: Math.floor(W() / 2), y: H() });         // the doorway: the square just below the floor, in the middle
  /* a spot for a mat laid without one being chosen (a computer player's, or one laid from outside): along the back wall first, then every
     other row, so there is a way through; heads to the wall */
  function freeSpot(crew, id) { const rows = []; for (let y = 0; y < H(); y += 2) rows.push(y); for (let y = 1; y < H(); y += 2) rows.push(y);
    for (const y of rows) for (let x = 0; x < W(); x++) if (!matAt(crew, id, x, y)) return { x, y, d: 'up' }; return null; }
  const put = (crew, who, id, x, y, d) => { all(crew)[who] = { hut: id, x, y, d: d || 'up' }; };
  const drop = (crew, who) => { if (all(crew)[who]) { delete all(crew)[who]; return true; } return false; };
  /* own: { whose mat: the hut it lies in }, for the names this caller answers for. A mat in a hut with no spot gets one; a spot whose mat has
     left that hut goes. True if anything changed. */
  function sync(crew, own, names) { let ch = false; const seen = {};
    names.forEach(w => { if (seen[w]) return; seen[w] = 1; const h = own[w] || null, e = all(crew)[w];
      if (!h) { if (e) { delete all(crew)[w]; ch = true; } return; }
      if (e && e.hut === h && inRoom(e.x, e.y)) return;
      const s = freeSpot(crew, h); if (s) { put(crew, w, h, s.x, s.y, s.d); ch = true; } else if (e) { delete all(crew)[w]; ch = true; } });
    return ch; }
  return { W, H, door, all, inHut, matAt, inRoom, freeSpot, put, drop, sync };
})();
