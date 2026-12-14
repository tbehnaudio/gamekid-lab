/* THE HAMMOCK (Tom, 2026-12-04: "Reward only. Comfort."; 2026-12-13, 12:47 to 16:37, built 19:29). Won, never made: the host hands it out.
   HUNG BETWEEN TWO PALMS OF YOUR OWN CAMP, ANY DISTANCE APART (16:37): with it in your hands, A on a palm ties the first end; A on another palm
   ties the second and the rope runs between; then the D-pad slides the hammock along the rope and A sets it (B: not now). The rope never blocks
   the way; only the hammock's own square does. In it: A, as a chair (anyone, two at a time). A pillow: tap A with it in hand puts it on, A2
   takes it off. Break or Zorro's sword brings it down, rolled up, where it hung (crew.js breakOne); it is never destroyed.
   What it pays is the host's page's (crew_score.js): any hour, rain stops it; two in it the bench's pair rate. Rules only: the pictures are
   story_art.js's (G.SURVIVOR_VIEW.rope, .hammockAt). data.js calls this (window.SURVIVOR_G_HAMMOCK). HOST: what this file reads of data.js. */
window.SURVIVOR_G_HAMMOCK = function (HOST) {
  'use strict';
  const G = window.G, PALMS = ['P', 'Pg', 'Px', 'Pgx'];
  let tie = null, slide = null;                                  // tie: the first end, tied; slide: placing it along the rope
  const tileAt = q => G.map && G.map.t[q.y] && G.map.t[q.y][q.x];
  const isPalm = q => PALMS.includes(tileAt(q));
  const W = q => HOST.ISLAND.where(G.mapId, q.x, q.y);
  const local = w => { const m = G.map && G.map.world; return m ? { x: w.x - m.x0, y: w.y - m.y0 } : null; };
  const mine = w => !!(G.survivorCampOf && HOST.myCampName && G.survivorCampOf(w.x, w.y) && G.survivorCampOf(w.x, w.y) === HOST.myCampName());
  /* the squares the rope crosses, between the two palms (not the palms themselves) */
  const STEP = { e: [1, 0], v: [0, 1], d: [1, 1], a: [1, -1] };
  /* the way a rope runs, to the nearest of four: across, up and down, or a 45-degree slant (d: down to the right, a: up to the right) */
  function way(a, b) { const dx = b.x - a.x, dy = b.y - a.y, ax = Math.abs(dx), ay = Math.abs(dy);
    if (ay * 2.414 <= ax) return 'e'; if (ax * 2.414 <= ay) return 'v'; return (dx > 0) === (dy > 0) ? 'd' : 'a'; }
  const rootOf = c => (c && c.of ? HOST.crew.things.find(q => q.id === c.of) : c) || null;
  function between(a, b) { const out = [], n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    for (let i = 1; i < n; i++) { const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n); if (!out.some(q => q.x === x && q.y === y)) out.push({ x, y }); }
    return out; }
  const here = () => { const m = G.map && G.map.world; return m && G.player ? { x: m.x0 + G.player.tx, y: m.y0 + G.player.ty } : {}; };
  const free = w => !(here().x === w.x && here().y === w.y) && !G.npcs.some(n => n.cast && n.map === G.mapId && G.map.world && n.tx + G.map.world.x0 === w.x && n.ty + G.map.world.y0 === w.y) && 'sgp'.includes(String(G.islandGround(w.x, w.y))) && !HOST.crew.things.some(c => c.map === 'world' && c.x === w.x && c.y === w.y) && !HOST.ground().some(o => o.map === 'world' && o.x === w.x && o.y === w.y);
  const relay = c => { HOST.liftAt(c); HOST.layAt(c, HOST.thingTile(c)); };   // its picture on the island, again
  const hungAt = w => HOST.crew.things.find(c => c.kind === 'hammock' && c.map === w.map && c.x === w.x && c.y === w.y) || null;
  const ahead = () => { if (!G.player || !G.map || !G.map.world) return null; return hungAt(W(HOST.front())); };
  /* A, with the hammock in your hands: a scene, or null (not at a palm: A does what it always does) */
  function handA() {
    const q = HOST.front(); if (!isPalm(q)) return null; const w = W(q);
    return async () => {
      if (!mine(w)) { G.audio.sfx('bump'); return; }           // both palms in your own camp
      if (!tie || (tie.x === w.x && tie.y === w.y)) { tie = { map: w.map, x: w.x, y: w.y }; G.audio.sfx('select'); return; }   // the first end, tied
      /* ALONG THE ROPE, TWO SQUARES (2026-12-14, 09:39 to 09:40): the nearest of four ways to the rope's slant; a place is two free squares
         that way, the first on the rope */
      const o = way(tie, w), st = STEP[o], sq = []; between(tie, w).forEach(q => [1, -1].forEach(k => { const r = { x: q.x + st[0] * k, y: q.y + st[1] * k }; if (free(q) && free(r) && !sq.some(([a, b]) => (a.x === r.x && a.y === r.y && b.x === q.x && b.y === q.y))) sq.push([q, r]); }));
      if (!sq.length) { G.audio.sfx('bump'); return; }
      await place({ a: tie, b: { map: w.map, x: w.x, y: w.y }, sq, o });
    }; }
  async function place(s) {
    slide = Object.assign(s, { i: Math.floor((s.sq.length - 1) / 2) }); G.busy = true; G.input.clear(); G.audio.sfx('select');
    try { while (true) { await G.frame(); const b = G.input.pop(); if (!b) continue;
      if (b === 'b' || b === 'start') { tie = null; break; }
      if (b === 'left' || b === 'up') { if (slide.i > 0) { slide.i--; G.audio.sfx('move'); } continue; }
      if (b === 'right' || b === 'down') { if (slide.i < slide.sq.length - 1) { slide.i++; G.audio.sfx('move'); } continue; }
      if (b === 'a') { const pr = slide.sq[slide.i], f = HOST.F(), one = pr[0].x < pr[1].x || (pr[0].x === pr[1].x && pr[0].y < pr[1].y) ? pr[0] : pr[1], two = one === pr[0] ? pr[1] : pr[0];   // square 1: the left (or top) one
        const c = { id: 'hm' + Date.now().toString(36), kind: 'hammock', map: 'world', x: one.x, y: one.y, o: slide.o, ends: [{ x: slide.a.x, y: slide.a.y }, { x: slide.b.x, y: slide.b.y }], gift: true, by: HOST.meName() };
        const c2 = { id: c.id + 'b', of: c.id, kind: 'hammock', map: 'world', x: two.x, y: two.y, o: slide.o };   // its second square (one seat each)
        HOST.crew.things.push(c, c2); relay(c); relay(c2);
        f.hand = null; tie = null; HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('bump'); G.autosave(); break; } }
    } finally { slide = null; G.busy = false; G.input.clear(); } }
  /* A PILLOW ON IT ("a collection of the rules of the other rest things": the pillow counts, as on a mat; 19:24) */
  function pillowA() { const f = HOST.F(), c = rootOf(ahead()); if (!c || !/^w?pillow$/.test(f.hand || '') || c.pillow) return null;
    return async () => { c.pillow = f.hand; f.hand = null; relay(c); HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('select'); G.autosave(); }; }
  G.survivorHammockGrab = () => { const f = HOST.F(), c = rootOf(ahead()); if (!c || f.hand || !c.pillow) return false; f.hand = c.pillow; delete c.pillow; relay(c); HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('select'); G.autosave(); return true; };
  /* TAKING IT DOWN (Tom, 2026-12-14, 09:41 to 09:43): HOLD A2 at it, empty-handed, nobody in it: it unties and comes rolled up into your hands, to
     hang anywhere in camp. A pillow on it goes into your backpack if there is room, else it drops at your feet (as a spear's fish go in). */
  G.survivorHammockDown = () => { const f = HOST.F(), c = rootOf(ahead()); if (!c || f.hand) return false;
    if ((HOST.crew.sitting || []).some(q => HOST.crew.things.some(h => h.kind === 'hammock' && (h === c || h.of === c.id) && h.x === q.x && h.y === q.y))) { G.audio.sfx('bump'); return true; }   // someone is in it
    const parts = HOST.crew.things.filter(h => h === c || h.of === c.id), pil = c.pillow;
    parts.forEach(h => HOST.liftAt(h)); HOST.crew.things = HOST.crew.things.filter(h => !parts.includes(h));
    f.hand = 'hammock'; tie = null;
    if (pil) { if (!HOST.gain(pil)) { const P = G.player; G.runScript(async () => { await HOST.drop(pil, P.tx, P.ty); HOST.crewSave(); }); } }
    HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('select'); G.autosave(); return true; };
  /* the hint line (data.js handLine reads it first) */
  function line() { const f = HOST.F();
    if (slide) return '{A} HANG  {B} BACK';
    if (f.hand === 'hammock') { const q = HOST.front(); return isPalm(q) ? (tie ? '{A} TIE' : '{A} TIE') : ''; }
    const c = rootOf(ahead()); if (!c) return '';
    if (/^w?pillow$/.test(f.hand || '') && !c.pillow) return '{A} PUT ON';
    return !f.hand && c.pillow ? '{A} SIT  {A2} PILLOW' : '{A} SIT'; }   // (hold A2 takes it down: no words for a hold, as elsewhere)
  /* what story_art.js draws: every hammock's rope (in world squares, made local), the rope being tied, the hammock being slid along */
  function look() { if (!G.map || !G.map.world) return null; const f = HOST.F(), ropes = [];
    HOST.crew.things.forEach(c => { if (c.kind === 'hammock' && c.map === 'world' && c.ends && !c.of) { const two = HOST.crew.things.find(q => q.of === c.id); ropes.push({ a: local(c.ends[0]), b: local(c.ends[1]), at: local(c), at2: two ? local(two) : null }); } });
    if (slide) { const pr = slide.sq[slide.i]; ropes.push({ a: local(slide.a), b: local(slide.b), at: local(pr[0]), at2: local(pr[1]), ghost: true }); }
    else if (tie && f.hand === 'hammock' && G.player) ropes.push({ a: local(tie), b: { x: G.player.tx, y: G.player.ty }, loose: true });
    else if (f.hand !== 'hammock') tie = null;                   // set down, given away: the tie is undone
    return ropes; }
  G.survivorHammockLook = look; G.survivorHammockState = () => ({ tie, slide });   // (tests)
  return { handA, pillowA, line, hungAt, rootOf, look, sitting: () => !!slide };
};
