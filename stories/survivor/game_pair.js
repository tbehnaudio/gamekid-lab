/* game_pair.js - STORY (Survivor). CARRIED BY TWO (Tom, 2026-12-06 and 07; 2026-12-14, 03:39 to 03:41, built 04:19).
   "first person to pick it up or first person to grab will be the one who steers"; the second grabs too, follows and loses control of
   their player while carrying, and may let go any time. The bench, the torch stand, the table and the crate (catalog.js: carry: 2). Sacks
   and baskets stay one person's; a crate is still opened where it sits, alone.
     - A tap of A2 at it, hands empty: you hold one end. Alone you cannot walk off with it (you stay put, facing it); A2 again lets go.
     - A second player's A2 at it: it is lifted. The first steers, as with a chair in the hands (A2 sets it down in front, where it fits);
       the second follows a step behind, with no control of their own.
     - The second lets go (A2): one alone cannot carry it, so it is set down where it is.
   Shared through the crew's list (crew.things): c.grip { lead, t } while one end is held; lifted, c.map 'held', c.held (who steers),
   c.mate (who follows). Rules only, nothing drawn. data.js calls this (window.SURVIVOR_G_PAIR). HOST: what this file reads of data.js. */
window.SURVIVOR_G_PAIR = function (HOST) {
  'use strict';
  const G = window.G, CAT = window.SURVIVOR_CATALOG;
  const GRIP_MS = 120000;                                         // a held end nobody came for is let go after this (its holder went offline)
  const things = () => HOST.crew.things;
  const root = c => (c && c.of ? things().find(r => r.id === c.of) : c) || null;
  const parts = c => [c].concat(things().filter(q => q.of === c.id));
  const two = c => { const r = root(c); return !!(r && ((CAT.BUILDS[r.kind] || {}).carry === 2 || (CAT.BOXES[r.kind] || {}).carry === 2)); };
  const F = () => HOST.F();
  const here = () => { const w = G.map && G.map.world, P = G.player; return w && P ? { x: w.x0 + P.tx, y: w.y0 + P.ty } : null; };
  const W = q => HOST.ISLAND.where(G.mapId, q.x, q.y);
  /* A2, hands empty, facing it: true if this was a thing for two */
  function grab() {
    const f = F(); if (f.hand || !G.player) return false;
    if (f.grip) { const c = things().find(q => q.id === f.grip); if (c) { delete c.grip; HOST.crewSave(); } f.grip = null; G.audio.sfx('bump'); return true; }   // let go of the end you hold
    const q = HOST.front(), c0 = HOST.crewAt(G.mapId, q.x, q.y); if (!c0 || !two(c0)) return false;
    const c = root(c0), me = HOST.meName();
    if (c.map === 'held' || (HOST.crew.sitting || []).some(s => parts(c).some(p => s.x === p.x && s.y === p.y))) { G.audio.sfx('bump'); return true; }   // carried already, or someone is sitting on it
    const g = c.grip && Date.now() - c.grip.t < GRIP_MS && c.grip.lead !== me ? c.grip : null;
    if (!g) { c.grip = { lead: me, t: Date.now() }; f.grip = c.id; HOST.crewSave(); G.audio.sfx('select'); return true; }   // the first end
    parts(c).forEach(p => { HOST.liftAt(p); p.was = { map: p.map, x: p.x, y: p.y }; p.map = 'held'; });   // the second: up it goes
    c.held = g.lead; c.mate = me; delete c.grip; f.carryWith = c.id; follow.at = null;
    HOST.crewSave(); G.audio.sfx('select'); HOST.wire.lastSent = ''; G.autosave(); return true;
  }
  /* the first one's hands take it once the second has lifted (called from data.js boxMend, and every frame) */
  function adopt() {
    const f = F(), me = HOST.meName(); if (!f.grip) return;
    const c = things().find(q => q.id === f.grip);
    if (!c) { f.grip = null; return; }
    if (c.map === 'held' && c.held === me && c.mate) { f.hand = c.kind; f.boxId = c.id; f.grip = null; HOST.wire.lastSent = ''; G.autosave(); return; }
    if (!c.grip || c.grip.lead !== me) f.grip = null;             // let go of from elsewhere
  }
  /* the second one follows: a step behind the one who steers, where they just were */
  const follow = { at: null };
  function trail() {
    const f = F(); if (!f.carryWith) return;
    const c = things().find(q => q.id === f.carryWith), me = HOST.meName();
    if (!c || c.map !== 'held' || c.mate !== me) { f.carryWith = null; follow.at = null; HOST.wire.lastSent = ''; return; }   // set down, by them or by me
    const L = G.survivorCastOf && G.survivorCastOf(c.held); if (!L || G.busy) return;
    const at = { x: L.x, y: L.y };
    if (follow.at && (follow.at.x !== at.x || follow.at.y !== at.y)) {
      const to = follow.at, h = here();
      if (h && (h.x !== to.x || h.y !== to.y) && G.ISLAND.put) { G.ISLAND.put(to); G.player.dir = at.x > to.x ? 'right' : at.x < to.x ? 'left' : at.y > to.y ? 'down' : 'up'; }
    }
    follow.at = at;
  }
  /* the second lets go: it comes down where it is (in front of the one steering, else by them) */
  function letGo() {
    const f = F(); if (!f.carryWith) return false;
    const c = things().find(q => q.id === f.carryWith); f.carryWith = null; follow.at = null;
    if (c && c.map === 'held') {
      const L = G.survivorCastOf && G.survivorCastOf(c.held), d = L && { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[L.dir] || [0, 1];
      const free = (x, y) => { const t = G.islandGround(x, y); return t != null && 'sgpeqyG'.includes(String(t)) && !things().some(o => o.map === 'world' && o.x === x && o.y === y) && !(HOST.crew.ground || []).some(o => o.map === 'world' && o.x === x && o.y === y) && !(L && L.x === x && L.y === y); };
      const h = here(), tries = L ? [[L.x + d[0], L.y + d[1]], [L.x + 1, L.y], [L.x - 1, L.y], [L.x, L.y + 1], [L.x, L.y - 1]] : [];
      const at = tries.find(([x, y]) => free(x, y) && !(h && h.x === x && h.y === y)) || (c.was ? [c.was.x, c.was.y] : null);
      if (at) setDown(c, { map: 'world', x: at[0], y: at[1] });
    }
    G.audio.sfx('bump'); HOST.wire.lastSent = ''; G.autosave(); return true;
  }
  /* down on the ground, every square of it, as it was laid out when lifted */
  function setDown(c, to) {
    const ps = parts(c), ox = c.was ? c.was.x : to.x, oy = c.was ? c.was.y : to.y;
    ps.forEach(p => { const dx = p.was ? p.was.x - ox : 0, dy = p.was ? p.was.y - oy : 0; p.map = to.map; p.x = to.x + dx; p.y = to.y + dy; delete p.was; });
    delete c.held; delete c.mate; delete c.grip;
    ps.forEach(p => HOST.layAt(p, HOST.thingTile(p))); HOST.crewSave();
  }
  /* the edge of what you can do: holding one end alone, or following, your own feet do not move you */
  const stuck = () => { const f = F(); return !!(f.grip || f.carryWith); };
  G.overlays.push(function pairTick() { if (G.state.scene !== 'world' || !G.S) return; adopt(); trail(); });
  G.survivorPairState = () => { const f = F(); return { grip: f.grip || null, carryWith: f.carryWith || null, hand: f.hand || null }; };   // (tests)
  return { two, grab, adopt, letGo, setDown, stuck, parts };
};
