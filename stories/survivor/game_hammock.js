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
      const sq = between(tie, w).filter(free); if (!sq.length) { G.audio.sfx('bump'); return; }
      await place({ a: tie, b: { map: w.map, x: w.x, y: w.y }, sq });
    }; }
  async function place(s) {
    slide = Object.assign(s, { i: Math.floor((s.sq.length - 1) / 2) }); G.busy = true; G.input.clear(); G.audio.sfx('select');
    try { while (true) { await G.frame(); const b = G.input.pop(); if (!b) continue;
      if (b === 'b' || b === 'start') { tie = null; break; }
      if (b === 'left' || b === 'up') { if (slide.i > 0) { slide.i--; G.audio.sfx('move'); } continue; }
      if (b === 'right' || b === 'down') { if (slide.i < slide.sq.length - 1) { slide.i++; G.audio.sfx('move'); } continue; }
      if (b === 'a') { const at = slide.sq[slide.i], f = HOST.F();
        const c = { id: 'hm' + Date.now().toString(36), kind: 'hammock', map: 'world', x: at.x, y: at.y, ends: [{ x: slide.a.x, y: slide.a.y }, { x: slide.b.x, y: slide.b.y }], gift: true, by: HOST.meName() };
        HOST.crew.things.push(c); relay(c);
        f.hand = null; tie = null; HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('bump'); G.autosave(); break; } }
    } finally { slide = null; G.busy = false; G.input.clear(); } }
  /* A PILLOW ON IT ("a collection of the rules of the other rest things": the pillow counts, as on a mat; 19:24) */
  function pillowA() { const f = HOST.F(), c = ahead(); if (!c || !/^w?pillow$/.test(f.hand || '') || c.pillow) return null;
    return async () => { c.pillow = f.hand; f.hand = null; relay(c); HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('select'); G.autosave(); }; }
  G.survivorHammockGrab = () => { const f = HOST.F(), c = ahead(); if (!c || f.hand || !c.pillow) return false; f.hand = c.pillow; delete c.pillow; relay(c); HOST.crewSave(); HOST.wire.lastSent = ''; G.audio.sfx('select'); G.autosave(); return true; };
  /* the hint line (data.js handLine reads it first) */
  function line() { const f = HOST.F();
    if (slide) return '{A} HANG  {B} BACK';
    if (f.hand === 'hammock') { const q = HOST.front(); return isPalm(q) ? (tie ? '{A} TIE' : '{A} TIE') : ''; }
    const c = ahead(); if (!c) return '';
    if (/^w?pillow$/.test(f.hand || '') && !c.pillow) return '{A} PUT ON';
    return !f.hand && c.pillow ? '{A} SIT  {A2} PILLOW' : '{A} SIT'; }
  /* what story_art.js draws: every hammock's rope (in world squares, made local), the rope being tied, the hammock being slid along */
  function look() { if (!G.map || !G.map.world) return null; const f = HOST.F(), ropes = [];
    HOST.crew.things.forEach(c => { if (c.kind === 'hammock' && c.map === 'world' && c.ends) ropes.push({ a: local(c.ends[0]), b: local(c.ends[1]), at: local(c) }); });
    if (slide) ropes.push({ a: local(slide.a), b: local(slide.b), at: local(slide.sq[slide.i]), ghost: true });
    else if (tie && f.hand === 'hammock' && G.player) ropes.push({ a: local(tie), b: { x: G.player.tx, y: G.player.ty }, loose: true });
    else if (f.hand !== 'hammock') tie = null;                   // set down, given away: the tie is undone
    return ropes; }
  G.survivorHammockLook = look; G.survivorHammockState = () => ({ tie, slide });   // (tests)
  return { handA, pillowA, line, hungAt, look, sitting: () => !!slide };
};
