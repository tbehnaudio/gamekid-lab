/* FIRE-MAKING, THE PHONE GAME (Tom, 2026-12-13, 13:05 to 13:23 and 21:55 to 22:01; built 22:19). A hand-skill game, phone first. One screen, a
   table: two posts and a rope, the fire in the middle under it, the flint propped on the left, the knife in the middle, a pile of wood
   shavings on the right, the flag on its axle at the right post. Your own fire fills the screen; a bar at the top shows your rival's flame.
     SPARKS: grab the knife by its handle and drag it down across the flint. An even, firm stroke gives a bright shink and a spray of sparks;
       a jerky one, a dull scrape and a few. Enough good strokes catch the tinder.
     FEED: swipe a shaving out of the pile into the fire. At the right pace (hidden, changing at each of four flame heights) the flame climbs;
       too fast or too slow only slows the climb, never puts it out.
     The flame reaches the rope, the rope burns through, the flag springs up.
   A race is opened by the host's GO (crew.fireRace, crew.js); practice is the same screen alone, with a timer (the practice zone at camp).
   Keys too (a computer, tests): A is a stroke, then a shaving. Rules only: the picture is story_art.js's (G.SURVIVOR_VIEW.fireMake).
   data.js calls this (window.SURVIVOR_G_FIREMAKE); HOST: what this file reads of data.js. Numbers: catalog.js TUNE.firemake. */
window.SURVIVOR_G_FIREMAKE = function (HOST) {
  'use strict';
  const G = window.G, FM = window.SURVIVOR_CATALOG.TUNE.firemake;
  const L = { flint: { x: 8, y: 96, w: 30, h: 24 }, knife0: { x: 66, y: 124 }, pile: { x: 118, y: 102, w: 36, h: 24 }, fire: { x: 64, y: 70, w: 32, h: 34 } };   // where things lie on the table (the picture follows)
  let view = null, down = null;
  const now = () => performance.now() / 1000;
  /* the pace for the flame's height now: four steps on the way to the rope */
  const paceAt = f => FM.pace[Math.min(FM.pace.length - 1, Math.floor(f * FM.pace.length))];
  function stroke(len, speed) {                                   // the knife has gone down across the flint
    const v = view; if (!v || v.phase !== 'spark') return;
    const good = len >= FM.strokeLen && speed >= FM.strokeMin && speed <= FM.strokeMax;
    const n = good ? 14 + Math.floor(Math.random() * 8) : 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) v.sparks.push({ x: L.flint.x + L.flint.w - 4, y: L.flint.y + 6 + Math.random() * 10, vx: 0.6 + Math.random() * (good ? 2.6 : 1), vy: -1.6 + Math.random() * 1.4, life: good ? 18 + Math.random() * 14 : 8 });
    if (good) { G.audio.tone && G.audio.tone(1900 + Math.random() * 300, 0.07); v.tinder = Math.min(1, v.tinder + 1 / FM.sparks); } else G.audio.tone && G.audio.tone(140, 0.09);
    if (v.tinder >= 1) { v.phase = 'feed'; v.flame = 0.03; v.lastFeed = now(); G.audio.sfx('select'); }
  }
  function feed() {                                               // a shaving into the fire
    const v = view; if (!v || v.phase !== 'feed') return; const t = now(), dt = t - (v.lastFeed || t), want = paceAt(v.flame);
    v.lastFeed = t; v.fed++; const onPace = dt > 0 && Math.abs(dt - want) / want <= FM.tol;
    v.flame = Math.min(1, v.flame + (onPace ? 1 : FM.off) / FM.feeds); v.flash = onPace ? 10 : 3; v.flying.push({ t: 0, on: onPace });
    G.audio.tone && G.audio.tone(onPace ? 620 : 300, 0.05);
    if (v.flame >= 1) { v.phase = 'done'; v.doneAt = t; G.audio.sfx('win'); }
  }
  /* touch: the knife's handle is picked up and follows the finger; a shaving is swiped from the pile toward the fire */
  const gp = e => { const r = G.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height }; };
  const inBox = (p, b, m) => p.x >= b.x - (m || 0) && p.x <= b.x + b.w + (m || 0) && p.y >= b.y - (m || 0) && p.y <= b.y + b.h + (m || 0);
  addEventListener('pointerdown', e => { if (!view || e.target !== G.cv) return; e.stopPropagation(); e.preventDefault(); const p = gp(e), k = view.knife;
    if (view.phase === 'spark' && Math.abs(p.x - k.x) < 26 && Math.abs(p.y - k.y) < 14) { down = { what: 'knife', dx: k.x - p.x, dy: k.y - p.y, path: [] }; k.held = true; return; }
    if (view.phase === 'feed' && inBox(p, L.pile, 6)) { down = { what: 'shaving', x0: p.x, y0: p.y }; view.drag = { x: p.x, y: p.y }; } }, true);
  addEventListener('pointermove', e => { if (!view || !down) return; const p = gp(e);
    if (down.what === 'knife') { const k = view.knife; k.x = p.x + down.dx; k.y = p.y + down.dy; down.path.push({ x: k.x - 18, y: k.y, t: now() });   // the blade's tip, left of the handle
      const over = down.path.filter(q => inBox(q, L.flint, 4)); if (over.length >= 2) { const a = over[0], b = over[over.length - 1], len = Math.hypot(b.x - a.x, b.y - a.y), dt = Math.max(0.016, b.t - a.t);
        if (b.y - a.y > 0 && !inBox(down.path[down.path.length - 1], L.flint, 4)) { stroke(len, len / dt); down.path = []; } } }   // across and off the flint: one stroke
    else if (down.what === 'shaving') view.drag = { x: p.x, y: p.y }; }, true);
  addEventListener('pointerup', e => { if (!view || !down) return; const p = gp(e);
    if (down.what === 'knife') { view.knife.held = false; const k = view.knife; k.x += (L.knife0.x - k.x); k.y += (L.knife0.y - k.y); }   // set down, back on the table
    else if (down.what === 'shaving' && (inBox(p, L.fire, 10) || p.x < down.x0 - 20)) feed();   // swiped out toward the fire
    view.drag = null; down = null; }, true);
  /* the screen: a race (rival, the host's GO already given) or practice (alone, a timer). Ends when the flag is up (a beat to see it), or B in practice. */
  async function play(opts) {
    opts = opts || {};
    view = { phase: 'spark', tinder: 0, flame: 0, fed: 0, sparks: [], flying: [], knife: { x: L.knife0.x, y: L.knife0.y, held: false }, t0: now(), rival: opts.rival || null, practice: !!opts.practice, L, flash: 0 };
    G.busy = true; G.input.clear(); let lastA = 0, sent = 0;
    try {
      while (true) {
        await G.frame(); const v = view, t = now();
        v.sparks = v.sparks.filter(s => { s.x += s.vx; s.y += s.vy; s.vy += 0.12; return --s.life > 0; });
        v.flying = v.flying.filter(f => ++f.t < 14); if (v.flash) v.flash--;
        v.secs = Math.floor(((v.doneAt || t) - v.t0)); if (opts.rivalOf) v.rival = opts.rivalOf();
        if (opts.report && t - sent > 0.5) { sent = t; opts.report(v.flame, v.phase === 'done'); }
        if (v.phase === 'done' && t - v.doneAt > 2.5) break;
        if (opts.stop && opts.stop()) break;                      // the host has ended it (the rival won)
        const b = G.input.pop(); if (!b) continue;
        if (b === 'b' && v.practice) break;
        if (b === 'a') { const gap = t - lastA; lastA = t; if (v.phase === 'spark') stroke(gap > FM.keyGap ? FM.strokeLen + 1 : 2, gap > FM.keyGap ? (FM.strokeMin + FM.strokeMax) / 2 : 0); else if (v.phase === 'feed') feed(); }
      }
      return { done: view.phase === 'done', secs: view.secs };
    } finally { if (opts.report) opts.report(view.flame, view.phase === 'done'); view = null; down = null; G.busy = false; G.input.clear(); }
  }
  G.survivorFireMake = () => view;                                // what story_art.js draws (and tests read)
  G.survivorFireFeed = () => feed(); G.survivorFireStroke = (len, sp) => stroke(len, sp);   // (tests)
  return { play, view: () => view };
};
