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
     { t: 'host', cmd: 'say', text }   { t: 'host', cmd: 'cut', title, sub }   { t: 'host', cmd: 'free' }
     { t: 'host', cmd: 'booth', by, names }   the voting booth: write a name on the parchment with a finger, then say who it is
     { t: 'host', cmd: 'vote', title, name, ink }   a vote is read out: its parchment, held up for everyone
   and one this page sends back:  { t: 'voted', by, for, ink }   (ink: the pen strokes, as cell numbers on a 68 by 36 sheet) */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  const F = () => G.S.flags;
  let cast = [], lastMap = null;
  const STEP = { '0,-1': 'up', '0,1': 'down', '-1,0': 'left', '1,0': 'right', '-1,-1': 'left', '1,-1': 'right', '-1,1': 'left', '1,1': 'right' };

  /* ---------------- the cast, as people in the room you are in ---------------- */
  /* THEY LOOK AS THEY DO ON THEIR OWN SCREEN AND THE HOST'S (Tom, 2026-12-07, 21:59 call: the views must match). Each one comes
     with a pose (crew.js, poseOf): the pack on or off, the boat, crouched, what is in the hands. The picture is made from it, and
     what they hold is drawn by the game's one drawing of it (data.js, G.survivorDrawHeld), as for the player himself. */
  const posedOf = {};                                            // one posed picture-style a person, kept so the engine sees the same one each frame
  function styleOf(c) { const q = c.pose || {}; const st = c.host ? G.STYLES.host : G.survivorLook(c.look, c.buff, q.pack !== false, !!q.boat); if (c.host || !c.pose) return st;
    const k = c.id + '|' + st.id, v = posedOf[k] || (posedOf[k] = Object.assign({}, st, { id: st.id + '_posed_' + c.id, base: st })); v.posed = q; return v; }   // moves.js draws it from the pose: the kick, the punch, the arms up, crouched
  function syncCast() {
    if (G.state.scene !== 'world' || !G.map || !G.npcs) return;
    const w = G.map.world, fresh = G.mapId !== lastMap; lastMap = G.mapId;
    const me = G.S && F().me ? F().me.id : null, seen = {};
    cast.forEach(c => {
      if (c.id === me) return;
      const id = 'cast_' + c.id; seen[id] = true;
      let n = G.npcs.find(q => q.id === id);
      if (!n) { n = { id, tx: 0, ty: 0, dir: 'down', mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false, map: '-', cast: true }; G.npcs.push(n); }
      n.style = styleOf(c); n.pose = c.pose || null; n.talk = () => G.say(c.host ? 'The host. He runs the game.' : c.name + ', of the ' + c.tribe + ' tribe.', { name: c.host ? 'THE HOST' : c.name });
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
  const todo = []; let held = false, wake = null, cut = null, dark = null, ride = null;
  const RIDE = window.SURVIVOR_CATALOG.TUNE.boats.ride; G.SURVIVOR_RIDE = RIDE;   // (catalog.js, TUNE.boats)
                                // frames of the boat ride (about four and a half seconds)
  const riders = {};
  function rideStyle() {                          // the player as they look now, sitting in a boat
    const b = G.player.style; if (!b) return null; if ((b.addons || []).indexOf('boat') >= 0) return b;
    return riders[b.id] || (riders[b.id] = Object.assign({}, b, { id: b.id + '_ride', addons: (b.addons || []).concat(['boat']) }));
  }
  function isle(x, palms) {                       // a low island seen from the sea: sand, a green crown, a palm or two
    G.rect(x, 52, 64, 6, C.BT); G.rect(x + 4, 50, 56, 2, C.BT); G.rect(x + 8, 42, 46, 8, C.EM); G.rect(x + 14, 38, 30, 4, C.EM); G.rect(x + 8, 49, 46, 1, C.MT);
    palms.forEach(px => { G.rect(x + px, 30, 2, 14, C.WN); G.rect(x + px - 5, 29, 12, 2, C.EM); G.rect(x + px - 3, 27, 8, 2, C.EM); G.px(x + px - 6, 31, C.EM); G.px(x + px + 7, 31, C.EM); });
  }
  function beach(x, right) {                      // a shore close by: wet sand at the waterline, dry sand, then green and a palm
    const w = 60, x0 = right ? x : x - w;
    G.rect(x0, 70, w, 74, C.BT); G.rect(right ? x0 : x0 + w - 4, 70, 4, 74, C.SK);                          // the sand, its wet edge
    for (let i = 0; i < 9; i++) G.rect(right ? x0 + 8 + (i * 13) % 50 : x0 + 4 + (i * 13) % 50, 78 + (i * 17) % 60, 2, 1, C.PE);
    G.rect(right ? x0 + 26 : x0, 62, 34, 10, C.EM); G.rect(right ? x0 + 30 : x0, 58, 30, 4, C.EM);
    const px = right ? x0 + 40 : x0 + 22; G.rect(px, 40, 2, 24, C.WN); G.rect(px - 7, 38, 16, 2, C.EM); G.rect(px - 4, 36, 10, 2, C.EM); G.px(px - 8, 40, C.EM); G.px(px + 9, 40, C.EM);
  }
  function pier(x) {                               // a wooden pier on posts, running out from the shore to meet the boat
    G.rect(x + 30, 70, 60, 74, C.BT); G.rect(x + 30, 70, 4, 74, C.SK); G.rect(x + 40, 62, 50, 10, C.EM);         // the shore behind it
    G.rect(x, 104, 44, 5, C.WN); G.rect(x, 103, 44, 1, C.BT); for (let i = 0; i < 6; i++) G.rect(x + 2 + i * 8, 104, 1, 5, C.IN);   // the planks
    for (let i = 0; i < 3; i++) G.rect(x + 4 + i * 16, 109, 3, 14, C.WN);                                         // the posts down into the water
  }
  /* YOUR OWN VIEW OF THE TRIP (Tom, 2026-12-03: "your view from your screen should be a fairly zoomed in view of you and your
     tribe mates all moving together as a group ... kind of a bird's eye view of you and your group all moving together. To the
     location. And that can be zoomed out in a pretty far way"). Seen from above: the sea and the islands, a dot a square of the
     chart, and your group's boat in the middle, its wake behind it, going the way the host's map shows. Only your own boat:
     you never see the other tribes'. SEA_ZOOM is how close (screen dots a chart square); how far out is to be tried. */
  const SEA_ZOOM = 2;
  function along(route, f) {
    const segs = route.slice(1).map((p, k) => Math.hypot(p[0] - route[k][0], p[1] - route[k][1])), tot = segs.reduce((x, y) => x + y, 0) || 1; let d = f * tot;
    for (let k = 0; k < segs.length; k++) { if (d <= segs[k] || k === segs.length - 1) { const t = segs[k] ? Math.min(1, d / segs[k]) : 1; return [route[k][0] + (route[k + 1][0] - route[k][0]) * t, route[k][1] + (route[k + 1][1] - route[k][1]) * t]; } d -= segs[k]; }
    return route[route.length - 1];
  }
  function riderStyles(r) {                       // who is in the boat, as they look (you among them)
    if (r.styles) return r.styles;
    const list = (r.riders || []).map(q => q.host ? G.STYLES.host : (q.look ? G.survivorLook(q.look, q.buff, true, false) : null)).filter(Boolean);
    return (r.styles = list.length ? list : [G.player.style].filter(Boolean));
  }
  function drawSea(r) {
    const t = G.tick - r.t0, k = Math.min(1, t / r.n), K = G.islandScale.K, P = SEA_ZOOM, at = along(r.route, k), ahead = along(r.route, Math.min(1, k + 0.01));
    const cx = at[0] / K, cy = at[1] / K, sw = 160 / P, sh = 132 / P, pic = G.islandSeaPic();
    G.rect(0, 0, 160, 144, C.SA); G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(pic, cx - sw / 2, cy - sh / 2, sw, sh, 0, 12, 160, 132);
    for (let i = 0; i < 18; i++) { const x = ((i * 37 + (t >> 1)) % 170) - 5, y = 14 + (i * 23) % 128; G.rect(x, y, 2, 1, C.TL); }   // glints on the water
    /* THE TRIBE IN ITS BOAT (Tom, 2026-12-03: "from their own personal little Game Boy view, they would be seeing that view of the
       whole tribe kind of from a little bird's eye view. zoomed out just far enough to where they can all still be visible"):
       the tribe's own boat (data.js, G.longboatPic) with everyone in it, bigger than the map under it so every face shows. */
    const dx = ahead[0] - at[0], dy = ahead[1] - at[1], ax = Math.abs(dx), ay = Math.abs(dy), tall = r.dir === 'up' || r.dir === 'down';   // bow first, four ways (as on the host's map)
    if (ax + ay > 0.01) r.dir = (tall ? ay > ax * 0.8 : ay > ax * 1.25) ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');
    const boat = G.longboatPic(riderStyles(r), (r.riders || []).length || r.mates || 1, r.dir || 'right', r.buff == null ? null : r.buff), bob = (t >> 4) & 1;
    const by = r.dir === 'up' || r.dir === 'down' ? Math.round(78 - boat.height / 2) : 64;
    for (let j = 1; j <= 7; j++) { const w = (j + (t >> 3)) & 1;                                                       // the wake, out behind the motor
      if (r.dir === 'left' || r.dir === 'right') G.rect(Math.round(80 + (r.dir === 'left' ? 1 : -1) * (boat.width / 2 + j * 5)), 83 + w, 3, 1, C.CR);
      else { const wy = r.dir === 'up' ? by + boat.height + j * 4 : by - j * 4; G.rect(80 - 10 - w - j, wy, 1, 3, C.CR); G.rect(80 + 10 + w + j, wy, 1, 3, C.CR); } }
    G.ctx.drawImage(boat, Math.round(80 - boat.width / 2), by + bob);
    G.rect(0, 0, 160, 12, C.IN); G.textCenter(r.text, 3, C.CR, 1);
  }
  function drawRide(r) {
    const t = G.tick - r.t0, k = Math.min(1, t / r.n);
    G.rect(0, 0, 160, 56, C.SK); G.rect(0, 56, 160, 88, C.SA); G.rect(0, 56, 160, 2, C.TL);               // sky, the far sea, the sea
    for (let i = 0; i < 26; i++) { const x = ((i * 41 - t * (1 + (i % 3))) % 176 + 176) % 176 - 8, y = 62 + (i * 29) % 76; G.rect(x, y, 4 + (i % 3) * 2, 1, i % 4 ? C.TL : C.SK); }   // the water slides by
    isle(Math.round(70 - k * 120), [22]);                                                                    // islands far off, drifting by
    beach(Math.round(64 - Math.min(1, k / 0.3) * 80), false);                                            // the shore you left, close by
    if (k > 0.6) { if (r.how === 'pier') pier(Math.round(166 - (k - 0.6) / 0.4 * 52)); else beach(Math.round(166 - (k - 0.6) / 0.4 * 52), true); }   // the shore you are going to: its pier, or its beach
    const bx = Math.round(34 + (k < 0.2 ? k / 0.2 * 28 : k > 0.82 ? 28 + (k - 0.82) / 0.18 * 20 : 28)), by = 84 + (k < 0.97 ? (t >> 4) & 1 : 0);   // it pulls away, crosses, and runs up onto the sand
    for (let i = 1; i < 6; i++) G.rect(bx - i * 7, by + 25 + (i & 1), 5, 1, C.CR);                        // the wake
    const st = rideStyle(); if (st) { G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(G.sprite(st, 'right', (t >> 3) & 1 ? 1 : 0), bx, by, 32, 32); }
    G.rect(0, 0, 160, 12, C.IN); G.textCenter(r.text, 3, C.CR, 1);
  }
  const next = () => new Promise(r => { if (todo.length) r(todo.shift()); else wake = () => { wake = null; r(todo.shift()); }; });
  async function hold() {                         // one long script: while it runs the engine takes no walking from the player
    held = true;
    for (;;) {
      const d = await next();
      if (d.cmd === 'free') { if (G.tribalLetGo) G.tribalLetGo(); break; }   // let go: off your seat at Tribal, your torch back in your hands (data.js)
      if (d.cmd === 'boat') {                      // between islands
        if (d.fast) { if (G.ISLAND.put) G.ISLAND.put(d.to); G.player.dir = 'up'; continue; }   // a SNAP (the host's fast way, for testing or to save time): no boat, no dark, just there
        /* THE BOAT RIDE (Tom, 2026-12-02: the boat overhaul, "real boat ride"). You see yourself in the boat: it pulls away from
           one shore, crosses open water, and runs up onto the far one. Then you are set down there, on the sand. */
        await G.fadeOut(); ride = { text: d.text || 'THE BOAT', t0: G.tick, n: RIDE, how: d.how || 'beach', route: d.route && d.route.length > 1 && G.islandSeaPic ? d.route : null, mates: d.mates, buff: d.buff, riders: d.riders || null }; G.fadeV = 0;
        await G.wait(RIDE - 18); await G.fadeOut();
        if (d.land && d.walk) {                    // a place up the trail (Tom, 2026-12-03): step off at the landing, a few steps up the trail, then movie magic, you are there
          if (G.ISLAND.put) G.ISLAND.put(d.land); G.player.dir = 'up'; ride = null; await G.fadeIn();
          await G.walk(G.player, d.walk); G.islandStep();
          for (let i = 1; i <= 9; i++) { G.fadeV = i / 9; await G.frame(); }
          if (G.ISLAND.put) G.ISLAND.put(d.to); G.player.dir = 'down';
          for (let i = 8; i >= 0; i--) { G.fadeV = i / 9; await G.frame(); }
          continue;
        }
        if (G.ISLAND.put) G.ISLAND.put(d.to); G.player.dir = d.face || 'up';
        ride = null; await G.fadeIn();
      } else if (d.cmd === 'walk') {               // to your mark, one tile at a time, the computer's feet
        for (const ch of d.path) { await G.walk(G.player, ch); G.islandStep(); }
        if (d.face) G.player.dir = d.face;
      } else if (d.cmd === 'say') await G.say(d.text, { name: 'THE HOST' });
      else if (d.cmd === 'cut') { cut = { title: d.title, sub: d.sub || '', t: 0 }; await G.wait(210); cut = null; }
      else if (d.cmd === 'snuff') { if (G.tribalSnuff) G.tribalSnuff(d.stage); if (d.stage === 'out') await G.wait(30); }   // voted out at Tribal: up with your torch, then it is snuffed (data.js)
      else if (d.cmd === 'booth') await booth(d);
      else if (d.cmd === 'vote') { shown = { title: d.title, name: d.name, ink: d.ink || null }; await G.wait(190); shown = null; }
    }
    held = false;
  }
  /* THE VOTING BOOTH. A sheet of parchment fills the screen. A finger (or the mouse) is the pen: it leaves chunky
     dots, two screen dots square, so a name is writable and still looks like the game. {A} when done, {B} wipes it.
     Handwriting cannot be counted by a computer, so he then picks the same name from a list: that is the vote
     that counts, and the parchment is what the host holds up. */
  const PX = 12, PY = 34, PW = 68, PH = 36;       // where the sheet's writing area is on the screen, and its size in pen dots
  let pen = null, shown = null, last = null;
  async function booth(d) {
    pen = { ink: new Set(), writing: true }; G.pointerGrab = true; G.input.clear();
    for (;;) { await G.frame(); const b = G.input.pop(); if (b === 'a') break; if (b === 'b') pen.ink.clear(); }
    pen.writing = false; let i = -1;
    while (i < 0) i = await G.ask(d.names, { ui: 'journal', rows: Math.min(d.names.length, 8) });
    const ink = [...pen.ink]; pen = null; G.pointerGrab = false; last = null;
    if (chan) chan.postMessage({ t: 'voted', by: d.by, for: d.names[i], ink });
  }
  function dot(e) {
    const r = G.cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) * G.W / r.width - PX) / 2), y = Math.floor(((e.clientY - r.top) * G.H / r.height - PY) / 2);
    const put = (a, b) => { if (a >= 0 && b >= 0 && a < PW && b < PH) pen.ink.add(a + b * PW); };
    if (last) { const n = Math.max(Math.abs(x - last[0]), Math.abs(y - last[1]), 1); for (let k = 0; k <= n; k++) put(Math.round(last[0] + (x - last[0]) * k / n), Math.round(last[1] + (y - last[1]) * k / n)); } else put(x, y);
    last = [x, y];
  }
  G.cv.addEventListener('pointerdown', e => { if (!pen || !pen.writing) return; e.preventDefault(); e.stopPropagation(); last = null; dot(e); try { G.cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } }, true);
  G.cv.addEventListener('pointermove', e => { if (pen && pen.writing && last && (e.buttons || e.pointerType === 'touch')) { e.preventDefault(); dot(e); } }, true);
  ['pointerup', 'pointercancel'].forEach(k => G.cv.addEventListener(k, () => { last = null; }, true));
  if (G.cv.style) G.cv.style.touchAction = 'none';
  function sheet(x, y, ink, name) {                // a parchment, PW by PH pen dots, drawn at x, y
    G.rect(x - 6, y - 6, PW * 2 + 12, PH * 2 + 12, C.AM); G.rect(x - 4, y - 4, PW * 2 + 8, PH * 2 + 8, C.BT); G.rect(x - 4, y + PH * 2 + 2, PW * 2 + 8, 2, C.PE);
    if (ink && ink.length) ink.forEach(n => G.rect(x + (n % PW) * 2, y + Math.floor(n / PW) * 2, 2, 2, C.IN));
    else if (name) G.textCenter(name, y + PH - 8, C.IN, 2);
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
    if ((d.to === 'host') !== !!G.HOSTMODE) return;                // the host's own copy of the game hears only what is sent to it, and a castaway's copy never does
    if (d.t === 'cast') { cast = Array.isArray(d.list) ? d.list : []; G.challengeOn = !!d.challenge; }       // while a challenge runs, a tap no longer finds the way (data.js, hold to walk)
    else if (d.t === 'host') command(d);
  };
  G.overlays.push(function castAndHost() {
    syncCast();
    if (G.survivorDrawHeld && G.state.scene === 'world' && G.at && !(G.isIso && G.isIso())) G.npcs.forEach(n => { if (!n.cast || n.map !== G.mapId || !n.pose || !n.pose.hand) return;   // what each one holds, on top of them
      const a = G.at(n.tx, n.ty), b = { x: Math.round(a.x + (n.mx || 0) * Math.round(n.prog || 0)), y: Math.round(a.y + (n.my || 0) * Math.round(n.prog || 0)) }; if (b.x < -24 || b.x > 184 || b.y < -24 || b.y > 168) return;
      G.survivorDrawHeld(Object.assign({}, n.pose, { style: n.style, dir: n.dir }), b); });
    if (ride) { if (ride.route) drawSea(ride); else drawRide(ride); }
    if (dark) { G.rect(0, 0, 160, 144, C.IN); G.rect(52, 80, 56, 1, C.SA); G.rect(60, 84, 40, 1, C.SA); G.textCenter(dark, 62, C.CR, 1); }
    if (pen) { G.rect(0, 0, 160, 144, C.IN); G.textCenter('WRITE A NAME', 10, C.CR, 1); sheet(PX, PY, [...pen.ink], null); G.textCenter(G.btn('A') + ' DONE    ' + G.btn('B') + ' WIPE', 126, C.SK, 1); }
    if (shown) { G.rect(0, 0, 160, 144, C.IN); G.textCenter(shown.title, 10, C.BT, 1); sheet(PX, PY, shown.ink, shown.name); G.textCenter(shown.name, 124, C.CR, 1); }
    if (cut) {                                     // a cut scene: black bars close in, the words stand, the bars open
      cut.t++; const k = Math.min(1, cut.t / 20, (210 - cut.t) / 20), h = Math.round(46 * Math.max(0, k));
      G.rect(0, 0, 160, h, C.IN); G.rect(0, 144 - h, 160, h, C.IN);
      if (cut.t > 20 && cut.t < 190) { G.rect(0, 58, 160, 28, C.IN); G.textCenter(cut.title, 62, C.BT, 1); if (cut.sub) G.textCenter(cut.sub, 74, C.CR, 1); }
    }
  });
  /* SEATED AT TRIBAL (data.js): you sat down yourself; now the host has you, as if he had walked you there. Nothing moves you until
     he sends you to the booth (a walk and the booth) or lets you go. The script that sat you down may still be finishing: wait for it. */
  G.castSit = function () {
    let n = 0; const go = () => { if (held || ++n > 200) return; if (!G.runScript(async () => { todo.length = 0; await hold(); })) setTimeout(go, 30); };
    go();
  };
  G.castHeld = () => held;                         // for tests
  G.castRide = () => ride;
})();
