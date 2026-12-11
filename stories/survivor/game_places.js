/* A PLACE YOU STEP INTO (Tom, 2026-12-10: "a view you enter from one spot on the map. To the host and to everyone else you are still at that
   spot"; 2026-12-11, agreed: the hut's room and the dive share this wiring, the hut first). A place has a floor of its own, a way in and a way
   out. While you are in it the island waits: your spot on the map does not change unless the place moves you, and this loop takes the
   buttons. What a place gives (all its own rules, none here):
     id, view (the name of its picture in story_art.js), at { x, y, dir } (where you come in),
     solid(x, y) (no step there), out(x, y) (stepping there leaves),
     a(S) (the A button), menu(S) (MENU), moved(S) (after each step), tick(S) (every frame; set S.left to put you out), picture(S) (what to draw).
   One way of moving so far: walk, a square at a time, as on the island. The dive will add its own.
   Rules only. data.js calls this (window.SURVIVOR_G_PLACES). */
window.SURVIVOR_G_PLACES = function () {
  'use strict';
  const G = window.G, DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, PACE = 2;   // (pixels a frame: the island's walk)
  let now = null;
  async function run(place) {
    const S = now = { place, x: place.at.x, y: place.at.y, dir: place.at.dir || 'up', step: null, off: 0, t: 0, leg: 0, left: false, cover: false };
    const was = G.busy; G.busy = true; G.input.clear(); if (place.moved) place.moved(S);
    try {
      while (!S.left) {
        await G.frame(); S.t++; if (place.tick) place.tick(S); if (S.left) break;
        if (S.step) { S.off += PACE; if (S.off >= 16) { S.x += S.step[0]; S.y += S.step[1]; S.step = null; S.off = 0; S.leg++; if (place.out(S.x, S.y)) break; if (place.moved) place.moved(S); } continue; }
        let b = G.input.pop(); if (!S.fresh && DIR[b] && G.input.held(b)) b = null;
        if (b === 'a') { G.audio.sfx('select'); await place.a(S); G.input.clear(); continue; }
        if (b === 'start') { S.cover = true; try { await place.menu(S); } finally { S.cover = false; } G.input.clear(); continue; }
        const held = G.input.heldDirs ? G.input.heldDirs() : []; if (!held.length) S.fresh = true;   // the push that brought you in does not carry on inside: let go first
        const d = DIR[b] ? b : S.fresh ? held[held.length - 1] : null;
        if (!d) continue;
        S.dir = d; const nx = S.x + DIR[d][0], ny = S.y + DIR[d][1];
        if (place.out(nx, ny) || !place.solid(nx, ny)) S.step = DIR[d];
      }
    } finally { now = null; G.busy = was; G.input.clear(); }
    return S;
  }
  G.survivorPlaceNow = () => now;                                   // (tests, and the picture)
  return { run, now: () => now, DIR };
};
