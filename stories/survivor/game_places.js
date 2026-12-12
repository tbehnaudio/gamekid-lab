/* A PLACE YOU STEP INTO (Tom, 2026-12-10: "a view you enter from one spot on the map. To the host and to everyone else you are still at that
   spot"; 2026-12-11, agreed: the hut's room and the dive share this wiring, the hut first). A place has a floor of its own, a way in and a way
   out. While you are in it the island waits: your spot on the map does not change unless the place moves you, and this loop takes the
   buttons. What a place gives (all its own rules, none here):
     id, view (the name of its picture in story_art.js), at { x, y, dir } (where you come in),
     solid(x, y) (no step there), out(x, y) (stepping there leaves),
     a(S) (the A button), menu(S) (MENU), moved(S) (after each step), tick(S) (every frame; set S.left to put you out), picture(S) (what to draw).
   One way of moving so far: the island's own walk (below). The dive will add its own.
   Rules only. data.js calls this (window.SURVIVOR_G_PLACES). */
window.SURVIVOR_G_PLACES = function () {
  'use strict';
  const G = window.G, DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  /* THE WALK IS THE ISLAND'S WALK (Tom, 2026-12-11, 18:59, in the hut's room: "the walking around felt a little bit clunkier for some reason").
     It was a faster step, four ways only, with a beat of standing still between squares. Now it is the engine's own (src/engine_world.js):
     ten frames a square at a walk, six at a run with {B} held, eight ways with two directions held (a slant takes 1.4 times as long, and
     never cuts a corner), and no pause between one square and the next. */
  const FRAMES = (run, diag) => diag ? (run ? 8 : 14) : (run ? 6 : 10);
  let now = null;
  async function run(place) {
    const S = now = { place, x: place.at.x, y: place.at.y, dir: place.at.dir || 'up', step: null, off: 0, prog: 0, t: 0, leg: 0, left: false, cover: false };
    const was = G.busy; G.busy = true; G.input.clear(); if (place.moved) place.moved(S);
    const open = (x, y) => place.out(x, y) || !place.solid(x, y);
    try {
      while (!S.left) {
        await G.frame(); S.t++; if (place.tick) place.tick(S); if (S.left) break;
        if (S.step) { S.prog += 1 / FRAMES(S.run, S.step[0] && S.step[1]); S.off = Math.min(16, S.prog * 16);
          if (S.prog < 1 - 1e-9) continue;
          S.x += S.step[0]; S.y += S.step[1]; S.step = null; S.off = 0; S.prog = 0; S.leg ^= 1; if (place.out(S.x, S.y)) break; if (place.moved) place.moved(S); }   // (and straight on to the next square, this same frame)
        const held = G.input.heldDirs ? G.input.heldDirs() : []; if (!held.length) S.fresh = true;   // the push that brought you in does not carry on inside: let go first
        let b = G.input.pop(); if (!S.fresh && DIR[b]) b = null;
        if (b === 'a') { G.audio.sfx('select'); await place.a(S); G.input.clear(); continue; }
        if (b === 'start') { S.cover = true; try { await place.menu(S); } finally { S.cover = false; } G.input.clear(); continue; }
        const d = S.fresh && held.length ? held[held.length - 1] : DIR[b] ? b : null; if (!d) continue;
        const also = S.fresh ? held.find(h => h !== d && (DIR[h][0] !== 0) !== (DIR[d][0] !== 0)) : null;   // a second direction, across the first: a slant
        S.dir = d; let v = DIR[d].slice(); S.run = !!(G.input.held && G.input.held('b'));
        if (also) { const a = DIR[also]; if (open(S.x + v[0], S.y + v[1]) && open(S.x + a[0], S.y + a[1]) && open(S.x + v[0] + a[0], S.y + v[1] + a[1]) && !place.out(S.x + v[0] + a[0], S.y + v[1] + a[1])) v = [v[0] + a[0], v[1] + a[1]]; else if (!open(S.x + v[0], S.y + v[1]) && open(S.x + a[0], S.y + a[1])) { v = a.slice(); S.dir = also; } }   // pushed at a wall on a slant, you slide along it
        if (open(S.x + v[0], S.y + v[1])) { S.step = v; S.prog = 0; S.off = 0; }
      }
    } finally { now = null; G.busy = was; G.input.clear(); }
    return S;
  }
  G.survivorPlaceNow = () => now;                                   // (tests, and the picture)
  return { run, now: () => now, DIR };
};
