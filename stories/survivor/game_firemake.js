/* FIRE-MAKING, THE PHONE GAME (Tom, 2026-12-13, 13:05 to 13:23 and 21:55 to 22:01; built 22:19). A hand-skill game, phone first. One screen, a
   table: two posts and a rope, the fire in the middle under it, the flint propped on the left, the knife in the middle, a pile of wood
   shavings on the right, the flag on its axle at the right post. Your own fire fills the screen; a bar at the top shows your rival's flame.
     SPARKS (2026-12-14, the call of 08:56 to 09:50): the rod is propped with its tip aimed roughly at the tinder; the knife lies square across
       it. Grab the knife by its handle and drag the blade along the rod toward its tip. Each stroke is graded perfect, good or poor on three
       things (Tom, 12:22 to 12:23): SPEED (the time across, calm and steady beats a flick; how even it is folds in), THE LINE (straight and
       aimed at the tinder; where it starts folds in: near the back end is best), and the FOLLOW-THROUGH past the tip (medium is best). Each
       adds by its grade to the tinder's hidden meter (it glows more); two or three perfect strokes in a row add a big bonus; no single stroke
       catches it. No trail is drawn in the game (12:18; the swipe lab keeps it); a good hit makes the tinder flare instead of a shake, and a
       perfect one sends a thin white ring out. On the phone A does nothing here: only the swipe (Tom, 09:03).
     FEED: swipe a shaving out of the pile into the fire. At the right pace (hidden, changing at each of four flame heights) the flame climbs;
       too fast or too slow only slows the climb, never puts it out. The embers pulse at the right pace, no words (09:09); a shaving on the
       pulse flashes bright. The shavings pile up in the fire.
     The flame reaches the rope, the rope burns through, the flag springs up.
   A race is opened by the host's GO (crew.fireRace, crew.js); practice is the same screen alone, with a timer (the practice zone at camp).
   Keys too (a computer, tests): A is a stroke, then a shaving. Rules only: the picture is story_art.js's (G.SURVIVOR_VIEW.fireMake).
   data.js calls this (window.SURVIVOR_G_FIREMAKE); HOST: what this file reads of data.js. Numbers: catalog.js TUNE.firemake. */
/* THE STROKE'S RULES, ON THEIR OWN (no game needed): the rod and the grade. The swipe lab (firelab.html) uses the same, so what it measures is
   what the game judges. */
window.SURVIVOR_FIRE_RULES = (function () {
  'use strict';
  const FM = window.SURVIVOR_CATALOG.TUNE.firemake;
  /* the rod: back end B, tip T, aimed roughly at the tinder (Tom, 09:01: "more just aiming"); the knife lies square across it */
  const ROD = { B: { x: 8, y: 122 }, T: { x: 46, y: 104 } };
  const RL = Math.hypot(ROD.T.x - ROD.B.x, ROD.T.y - ROD.B.y), U = { x: (ROD.T.x - ROD.B.x) / RL, y: (ROD.T.y - ROD.B.y) / RL }, N = { x: -U.y, y: U.x };   // along the rod; square across it
  /* THE KNIFE'S ANGLE (Tom, 2026-12-14, 10:59: "The knife needs to face the other way. Handle down. Knife blade up. 45 degrees to the left."):
     the blade points up and to the left at 45 degrees from the handle in the hand; the point of the blade that meets the rod is along it */
  const KD = { x: -Math.SQRT1_2, y: -Math.SQRT1_2 };
  const TINDER = { x: 80, y: 97 };                                  // what the stroke aims at: the tinder nest
  const blade = k => ({ x: k.x + KD.x * 13, y: k.y + KD.y * 13 });   // where the blade meets the rod, from where the hand holds the handle
  const onRod = p => { const dx = p.x - ROD.B.x, dy = p.y - ROD.B.y; return { s: (dx * U.x + dy * U.y) / RL, d: dx * N.x + dy * N.y }; };
  /* THE GRADE of one stroke (Tom, 2026-12-14, 12:22 to 12:23): three parts, the stroke takes the worst; 2 perfect, 1 good, 0 poor.
     SPEED: the time across the rod, with how even it is folded in. THE LINE: how straight, and how well aimed at the tinder, with where
     it starts folded in. FOLLOW-THROUGH: how far past the tip (medium is best). st.parts = [speed, line, follow]. */
  const band2 = (x, p, g) => x >= p[0] && x <= p[1] ? 2 : x >= g[0] && x <= g[1] ? 1 : 0, under = (x, p, g) => x <= p ? 2 : x <= g ? 1 : 0;
  function grade(st) {
    let speed = 0;
    if (st.tTip != null) { const T = (st.tTip - st.t0) / Math.max(0.05, 1 - st.s0); st.T = T; speed = band2(T, FM.acrossPerfect, FM.acrossGood);
      const sp = st.sp.filter(q => q.s > 0.2 && q.s < 0.85).map(q => q.v);
      if (sp.length >= 3) { const m = sp.reduce((a, b) => a + b, 0) / sp.length, sd = Math.sqrt(sp.reduce((a, b) => a + (b - m) * (b - m), 0) / sp.length), cv = m > 0 ? sd / m : 9; st.cv = cv; speed = Math.min(speed, under(cv, FM.evenPerfect, FM.evenGood)); } }
    let line = under(st.s0, FM.startPerfect, FM.startGood);
    const P = st.pts || [];
    if (P.length >= 3) { const a = P[0], b = P[P.length - 1], L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L >= 4) { const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
        st.straight = Math.sqrt(P.reduce((q, p) => { const d = (p.x - a.x) * -uy + (p.y - a.y) * ux; return q + d * d; }, 0) / P.length);
        const tx = TINDER.x - a.x, ty = TINDER.y - a.y, c = (ux * tx + uy * ty) / Math.max(1e-6, Math.hypot(tx, ty));
        st.aim = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
        line = Math.min(line, under(st.straight, FM.straightPerfect, FM.straightGood), under(st.aim, FM.aimPerfect, FM.aimGood)); } }
    const over = Math.max(0, (st.sMax - 1) * RL); st.over = over;
    const follow = st.tTip == null ? 0 : band2(over, FM.followPerfect, FM.followGood);
    st.parts = [speed, line, follow]; return ['poor', 'good', 'perfect'][Math.min(speed, line, follow)];
  }
  /* A STROKE, step by step: tracker() follows the blade's edge; step(p, t) returns the finished stroke (graded) or null */
  function tracker() {
    let st = null, pts = [];
    function done() { if (!st) return null; const s = st; st = null; s.pts = pts.slice(s.pts0); s.g = grade(s); pts = []; return s; }
    return {
      step(e, t) { const r = onRod(e), on = Math.abs(r.d) <= FM.band; pts.push({ x: e.x, y: e.y });
        if (!st) { if (on && r.s >= -0.05 && r.s < 1) st = { s0: Math.max(0, r.s), t0: t, tTip: null, sMax: r.s, sp: [], lastS: r.s, lastT: t, pts0: pts.length - 1 }; return null; }
        const ds = r.s - st.lastS, dt = Math.max(0.001, t - st.lastT);
        if (st.tTip == null) {
          if (!on || ds < -0.08) return done();                   // off the rod, or back up it: the stroke ends where it got to (short)
          st.sp.push({ s: r.s, v: ds * RL / dt }); if (r.s >= 1) st.tTip = st.lastT + dt * Math.max(0, Math.min(1, (1 - st.lastS) / Math.max(1e-6, ds)));
        }
        st.sMax = Math.max(st.sMax, r.s); st.lastS = r.s; st.lastT = t;
        if (st.tTip != null && (ds <= 0.002 || t - st.tTip > 0.5)) return done();   // the follow-through ends where the hand stops
        return null; },
      end() { return done(); }
    };
  }
  return { FM, ROD, RL, U, N, KD, TINDER, HAND: { x: -KD.x, y: -KD.y }, blade, onRod, grade, tracker };
})();
window.SURVIVOR_G_FIREMAKE = function (HOST) {
  'use strict';
  const G = window.G, FM = window.SURVIVOR_CATALOG.TUNE.firemake;
  const RU = window.SURVIVOR_FIRE_RULES, ROD = RU.ROD, RL = RU.RL, U = RU.U, N = RU.N;
  const L = { rod: ROD, U, N, KD: RU.KD, HAND: RU.HAND, len: RL, pile: { x: 118, y: 102, w: 36, h: 24 }, fire: { x: 64, y: 70, w: 32, h: 34 }, knife0: { x: 86, y: 130 } };
  let view = null, down = null;
  const now = () => performance.now() / 1000;
  const paceAt = f => FM.pace[Math.min(FM.pace.length - 1, Math.floor(f * FM.pace.length))];
  const grade = RU.grade;
  /* a stroke is done: sparks, sound and the meter by its grade */
  function strike(g, pts, st) {
    const v = view; if (!v || v.phase !== 'spark') return;
    v.streak = g === 'perfect' ? v.streak + 1 : 0;
    const flick = g === 'poor' && st && st.T != null && st.T < FM.acrossGood[0];   // a flick (too fast across) throws nothing that catches: no spamming the strokes either (11:37)
    const add = g === 'perfect' ? FM.meterPerfect + (v.streak >= 3 ? FM.streak3 : v.streak === 2 ? FM.streak2 : 0) : g === 'good' ? FM.meterGood : flick ? 0 : FM.meterPoor;
    v.tinder = Math.min(1, v.tinder + add); v.last = g; v.strokes++;
    const n = g === 'perfect' ? 26 + Math.floor(Math.random() * 10) : g === 'good' ? 12 + Math.floor(Math.random() * 6) : 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) { const sp = (g === 'perfect' ? 2.4 : g === 'good' ? 1.6 : 0.7) * (0.5 + Math.random());   // the sparks fly off the tip, toward the tinder
      v.sparks.push({ x: ROD.T.x, y: ROD.T.y, vx: U.x * sp + (Math.random() - 0.5) * 0.8, vy: U.y * sp - 0.6 - Math.random() * 0.8, life: g === 'poor' ? 8 : 16 + Math.random() * 16 }); }
    v.flash = g === 'perfect' ? 12 : g === 'good' ? 6 : 0;
    if (g !== 'poor') v.burst = 14; if (g === 'perfect') v.ring = 16;   // no shake, no trail (12:18): the tinder flares; a perfect one rings white
    sound(g); if (g === 'perfect' && v.streak >= 2) G.audio.tone && G.audio.tone(2600 + v.streak * 200, 0.08);
    if (v.tinder >= 1) { v.phase = 'feed'; v.flame = 0.03; v.lastFeed = now(); G.audio.sfx('select'); }
  }
  /* SOUNDS (fixes list, 2026-12-14): a bright crackling shink, a softer one, a dull scrape; the engine's own noises, nothing imported */
  function sound(g) { const A = G.audio; if (!A) return;
    if (g === 'perfect') { A.sfx('rustle'); A.tone && A.tone(2300 + Math.random() * 300, 0.06); }
    else if (g === 'good') { A.sfx('miss'); A.tone && A.tone(1700 + Math.random() * 200, 0.05); }
    else A.sfx('hit'); }
  function feed() {                                               // a shaving into the fire
    const v = view; if (!v || v.phase !== 'feed') return; const t = now(), dt = t - (v.lastFeed || t), want = paceAt(v.flame);
    v.lastFeed = t; v.fed++; const onPace = dt > 0 && Math.abs(dt - want) / want <= FM.tol, tooSoon = !onPace && dt < want;
    /* SPAMMING SMOTHERS (Tom, 2026-12-14, 11:37: "spamming the wood shaving as fast as you can still beats steady perfect pace"): a shaving fed
       before the pace comes round adds nothing (it smothers; the flame never goes down); one fed late still adds a little */
    v.flame = Math.min(1, v.flame + (onPace ? 1 : tooSoon ? 0 : FM.off) / FM.feeds); if (tooSoon) v.smother = 10; v.flash = onPace ? 14 : 3; v.flying.push({ t: 0, on: onPace, curl: Math.random() < 0.5 ? 1 : -1 });
    if (onPace) { v.burst = 14; G.audio.sfx('rustle'); } else G.audio.tone && G.audio.tone(300, 0.05);
    if (v.flame >= 1) { v.phase = 'done'; v.doneAt = t; G.audio.sfx('win'); }
  }
  /* the embers' pulse (0 to 1): brightest each time the right pace comes round since the last shaving (09:09: "a medium sort of pulsing") */
  function pulse(v, t) { if (v.phase !== 'feed') return 0; const want = paceAt(v.flame), ph = ((t - (v.lastFeed || t)) % want) / want; return FM.pulse * Math.pow(Math.max(0, Math.cos(ph * Math.PI * 2)), 3); }
  /* touch: the knife's handle is picked up and follows the finger; its blade's edge on the rod makes the stroke */
  const gp = e => { const r = G.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height }; };
  const inBox = (p, b, m) => p.x >= b.x - (m || 0) && p.x <= b.x + b.w + (m || 0) && p.y >= b.y - (m || 0) && p.y <= b.y + b.h + (m || 0);
  function strokeStep(p, t) { const st = down.tr.step(RU.blade(view.knife), t); if (st) { view.lastStroke = st; strike(st.g, st.pts, st); } }   // the blade moved
  function finish() { const st = down && down.tr && down.tr.end(); if (st) { view.lastStroke = st; strike(st.g, st.pts, st); } }
  addEventListener('pointerdown', e => { if (!view || e.target !== G.cv) return; e.stopPropagation(); e.preventDefault(); const p = gp(e), k = view.knife;
    if (view.phase === 'spark' && Math.hypot(p.x - k.x, p.y - k.y) < 18) { down = { what: 'knife', dx: k.x - p.x, dy: k.y - p.y, tr: RU.tracker() }; k.held = true; return; }
    if (view.phase === 'feed' && inBox(p, L.pile, 6)) { down = { what: 'shaving', x0: p.x, y0: p.y }; view.drag = { x: p.x, y: p.y }; } }, true);
  addEventListener('pointermove', e => { if (!view || !down) return; const p = gp(e);
    if (down.what === 'knife') { const k = view.knife; k.x = p.x + down.dx; k.y = p.y + down.dy; strokeStep(p, now()); }
    else if (down.what === 'shaving') view.drag = { x: p.x, y: p.y }; }, true);
  addEventListener('pointerup', e => { if (!view || !down) return; const p = gp(e);
    if (down.what === 'knife') { finish(); view.knife.held = false; view.knife.x = L.knife0.x; view.knife.y = L.knife0.y; }   // set down, back on the table
    else if (down.what === 'shaving' && (inBox(p, L.fire, 10) || p.x < down.x0 - 20)) feed();   // swiped out toward the fire
    view.drag = null; down = null; }, true);
  /* the screen: a race (rival, the host's GO already given) or practice (alone, a timer). Ends when the flag is up (a beat to see it), or B in practice. */
  async function play(opts) {
    opts = opts || {};
    view = { phase: 'spark', tinder: 0, flame: 0, fed: 0, strokes: 0, streak: 0, last: null, sparks: [], flying: [], knife: { x: L.knife0.x, y: L.knife0.y, held: false }, t0: now(), rival: opts.rival || null, practice: !!opts.practice, L, flash: 0, burst: 0, ring: 0, glow: 0 };
    G.busy = true; G.input.clear(); let lastA = 0, sent = 0;
    try {
      while (true) {
        await G.frame(); const v = view, t = now();
        v.sparks = v.sparks.filter(s => { s.x += s.vx; s.y += s.vy; s.vy += 0.12; return --s.life > 0; });
        v.flying = v.flying.filter(f => ++f.t < 16); if (v.flash) v.flash--; if (v.smother) v.smother--; if (v.burst) v.burst--; if (v.ring) v.ring--;
        v.glow = pulse(v, t);
        v.secs = Math.floor(((v.doneAt || t) - v.t0)); if (opts.rivalOf) v.rival = opts.rivalOf();
        if (opts.report && t - sent > 0.5) { sent = t; opts.report(v.flame, v.phase === 'done'); }
        if (v.phase === 'done' && t - v.doneAt > 2.5) break;
        if (opts.stop && opts.stop()) break;                      // the host has ended it (the rival won)
        const b = G.input.pop(); if (!b) continue;
        if (b === 'b' && v.practice) break;
        /* A ON THE PHONE DOES NOTHING (Tom, 2026-12-14, 09:03): only a keyboard's A strokes or feeds (a computer, and the tests) */
        if (b === 'a' && G.input.mode && G.input.mode() === 'keys') { const gap = t - lastA; lastA = t; if (v.phase === 'spark') strike(gap > FM.keyGap ? 'good' : 'poor', null); else if (v.phase === 'feed') feed(); }
      }
      return { done: view.phase === 'done', secs: view.secs };
    } finally { if (opts.report) opts.report(view.flame, view.phase === 'done'); view = null; down = null; G.busy = false; G.input.clear(); }
  }
  G.survivorFireMake = () => view;                                // what story_art.js draws (and tests read)
  G.survivorFireFeed = () => feed(); G.survivorFireStrike = g => strike(g, null); G.survivorFireGrade = st => grade(st);   // (tests, and the swipe lab)
  G.survivorFireRod = () => L;
  return { play, view: () => view, grade, L };
};
