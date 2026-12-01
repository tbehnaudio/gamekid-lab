/* cast.js - STORY (Survivor). The other players, and the host's hand on this player.
   There is no server yet. The host page (crew.js) plays the part of one: it walks the rest of the cast and tells
   this page where each of them is, and it sends this player the host's commands. This file only shows what it is told.
     - the cast: every other player who is in the room you are in stands there as a person you can walk up to.
       They are ordinary people of the engine (G.npcs), added and moved from here.
     - the host has you: a boat ride (a short dark cut), a walk to your mark, standing locked while the host speaks,
       a cut scene, and being let go. While the host has you the stick does nothing.
   Messages (BroadcastChannel 'survivor-island', all from the host page):
     { t: 'cast', list: [{ id, name, tribe, look, buff, x, y, dir }] }     where everyone else is, in whole-set tiles
     { t: 'host', cmd: 'boat', text, to: {x, y} }   { t: 'host', cmd: 'walk', path: 'uuu', face }
     { t: 'host', cmd: 'say', text }   { t: 'host', cmd: 'cut', title, sub }   { t: 'host', cmd: 'free' } */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  const F = () => G.S.flags;
  let cast = [], lastMap = null;
  const STEP = { '0,-1': 'up', '0,1': 'down', '-1,0': 'left', '1,0': 'right', '-1,-1': 'left', '1,-1': 'right', '-1,1': 'left', '1,1': 'right' };

  /* ---------------- the cast, as people in the room you are in ---------------- */
  function styleOf(c) { return c.host ? G.STYLES.host : G.survivorLook(c.look, c.buff, true, false); }
  function syncCast() {
    if (G.state.scene !== 'world' || !G.map || !G.npcs) return;
    const w = G.map.world, fresh = G.mapId !== lastMap; lastMap = G.mapId;
    const me = G.S && F().me ? F().me.id : null, seen = {};
    cast.forEach(c => {
      if (c.id === me) return;
      const id = 'cast_' + c.id; seen[id] = true;
      let n = G.npcs.find(q => q.id === id);
      if (!n) { n = { id, tx: 0, ty: 0, dir: 'down', mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false, map: '-', cast: true }; G.npcs.push(n); }
      n.style = styleOf(c); n.talk = () => G.say(c.host ? 'The host. He runs the game.' : c.name + ', of the ' + c.tribe + ' tribe.', { name: c.host ? 'THE HOST' : c.name });
      const x = w ? c.x - w.x0 : -1, y = w ? c.y - w.y0 : -1;
      if (!w || x < 0 || y < 0 || x >= G.map.w || y >= G.map.h) { n.map = '-'; n.moving = false; return; }       // somewhere else on the set
      const here = n.map === G.mapId && !fresh; n.map = G.mapId;
      if (n.moving) return;
      const dx = x - n.tx, dy = y - n.ty;
      if (!dx && !dy) { if (c.dir) n.dir = c.dir; return; }
      if (here && Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && !(G.player.tx + G.player.mx === x && G.player.ty + G.player.my === y)) { n.dir = STEP[dx + ',' + dy]; n.mx = dx; n.my = dy; n.prog = 0; n.moving = true; n.speed = 2; }   // one step: walked, never snapped
      else if (!here || Math.abs(dx) > 1 || Math.abs(dy) > 1) { n.tx = x; n.ty = y; n.mx = 0; n.my = 0; n.prog = 0; if (c.dir) n.dir = c.dir; }
    });
    G.npcs.forEach(n => { if (n.cast && !seen[n.id]) n.map = '-'; });
  }

  /* ---------------- the host has you ---------------- */
  const todo = []; let held = false, wake = null, cut = null, dark = null;
  const next = () => new Promise(r => { if (todo.length) r(todo.shift()); else wake = () => { wake = null; r(todo.shift()); }; });
  async function hold() {                         // one long script: while it runs the engine takes no walking from the player
    held = true;
    for (;;) {
      const d = await next();
      if (d.cmd === 'free') break;
      if (d.cmd === 'boat') {                      // between islands: not a long ride, a short dark cut with one line of words
        await G.fadeOut(); dark = d.text || 'THE BOAT'; G.fadeV = 0;       // the dark screen is drawn here (below), so the words can stand on it
        if (G.ISLAND.put) G.ISLAND.put(d.to); G.player.dir = 'up';
        await G.wait(80); G.fadeV = 1; dark = null; await G.fadeIn();
      } else if (d.cmd === 'walk') {               // to your mark, one tile at a time, the computer's feet
        for (const ch of d.path) { await G.walk(G.player, ch); G.islandStep(); }
        if (d.face) G.player.dir = d.face;
      } else if (d.cmd === 'say') await G.say(d.text, { name: 'THE HOST' });
      else if (d.cmd === 'cut') { cut = { title: d.title, sub: d.sub || '', t: 0 }; await G.wait(210); cut = null; }
    }
    held = false;
  }
  function command(d) {
    if (!G.S || G.state.scene !== 'world') return;
    if (!held) {
      if (d.cmd === 'free') return;
      todo.length = 0; todo.push(d);
      if (!G.runScript(async () => { if (d.cmd === 'say' || d.cmd === 'cut') todo.push({ cmd: 'free' }); await hold(); })) { todo.length = 0; }   // free to roam: a word or a cut scene on its own lets go by itself
      return;
    }
    todo.push(d); if (wake) wake();
  }
  if (chan) chan.onmessage = e => {
    const d = e.data || {};
    if (d.t === 'cast') cast = Array.isArray(d.list) ? d.list : [];
    else if (d.t === 'host') command(d);
  };
  G.overlays.push(function castAndHost() {
    syncCast();
    if (dark) { G.rect(0, 0, 160, 144, C.IN); G.rect(52, 80, 56, 1, C.SA); G.rect(60, 84, 40, 1, C.SA); G.textCenter(dark, 62, C.CR, 1); }
    if (cut) {                                     // a cut scene: black bars close in, the words stand, the bars open
      cut.t++; const k = Math.min(1, cut.t / 20, (210 - cut.t) / 20), h = Math.round(46 * Math.max(0, k));
      G.rect(0, 0, 160, h, C.IN); G.rect(0, 144 - h, 160, h, C.IN);
      if (cut.t > 20 && cut.t < 190) { G.rect(0, 58, 160, 28, C.IN); G.textCenter(cut.title, 62, C.BT, 1); if (cut.sub) G.textCenter(cut.sub, 74, C.CR, 1); }
    }
  });
  G.castHeld = () => held;                         // for tests
})();
