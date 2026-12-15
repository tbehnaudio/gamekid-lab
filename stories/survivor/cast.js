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
     { t: 'host', cmd: 'booth', by, names }   the voting booth: write a name on the parchment with a finger, then say who it is (none: true, no vote: a message, OK, and back)
     { t: 'host', cmd: 'vote', title, name, ink }   a vote is read out: its parchment, held up for everyone
   and one this page sends back:  { t: 'voted', by, for, ink }   (ink: the pen strokes, as cell numbers on a 68 by 36 sheet) */
(function () {
  'use strict';
  const G = window.G;
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  const F = () => G.S.flags;
  let cast = [], lastMap = null;
  const STEP = { '0,-1': 'up', '0,1': 'down', '-1,0': 'left', '1,0': 'right', '-1,-1': 'left', '1,-1': 'right', '-1,1': 'left', '1,1': 'right' };

  /* ---------------- the cast, as people in the room you are in ---------------- */
  /* THEY LOOK AS THEY DO ON THEIR OWN SCREEN AND THE HOST'S (Tom, 2026-12-07, 21:59 call: the views must match). Each one comes
     with a pose (crew.js, poseOf): the pack on or off, the boat, crouched, what is in the hands. The picture is made from it, and
     what they hold is drawn by the game's one drawing of it (data.js, G.survivorDrawHeld), as for the player himself. */
  const posedOf = {};                                            // one posed picture-style a person, kept so the engine sees the same one each frame
  function styleOf(c) { const q = c.pose || {}; const st0 = c.host ? G.STYLES[q.hip ? 'host_hip' : 'host'] : G.survivorLook(c.look, c.buff, q.pack !== false, !!q.boat), st1 = q.mask && G.survivorWithMask ? G.survivorWithMask(st0) : st0, st = q.raft && G.survivorWithRaft ? G.survivorWithRaft(st1) : st1;   // (the snorkel worn: game_dive.js)   // (on a raft: game_raft.js) if (c.host || !c.pose) return st;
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
      n.who = c.name; n.host = !!c.host; n.cpu = !!c.cpu; n.hidden = !!(G.survivorInHut && G.survivorInHut(c.x, c.y)) || !!(c.pose && c.pose.dive);   // (under the water: only their bubbles show, game_swim.js)   // INSIDE A HUT, OUT OF SIGHT (Tom, 2026-12-11: walls and a roof; nobody can see in): not drawn, and not in anyone's way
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
  function drawSea(r) {                            // where the boat is and which way it heads: the rules. The picture: story_art.js (G.SURVIVOR_VIEW.seaTrip)
    const t = G.tick - r.t0, k = Math.min(1, t / r.n), at = along(r.route, k), ahead = along(r.route, Math.min(1, k + 0.01));
    const dx = ahead[0] - at[0], dy = ahead[1] - at[1], ax = Math.abs(dx), ay = Math.abs(dy), tall = r.dir === 'up' || r.dir === 'down';   // bow first, four ways (as on the host's map)
    if (ax + ay > 0.01) r.dir = (tall ? ay > ax * 0.8 : ay > ax * 1.25) ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');
    G.SURVIVOR_VIEW.seaTrip({ t, at, K: G.islandScale.K, zoom: SEA_ZOOM, pic: G.islandSeaPic(), dir: r.dir || 'right', text: r.text,
      boat: G.longboatPic(riderStyles(r), (r.riders || []).length || r.mates || 1, r.dir || 'right', r.buff == null ? null : r.buff) });
  }
  function drawRide(r) { const t = G.tick - r.t0; G.SURVIVOR_VIEW.boatRide({ t, k: Math.min(1, t / r.n), how: r.how, text: r.text, style: rideStyle() }); }   // (the picture: story_art.js)
  const next = () => new Promise(r => { if (todo.length) r(todo.shift()); else wake = () => { wake = null; r(todo.shift()); }; });
  async function hold() {                         // one long script: while it runs the engine takes no walking from the player
    held = true;
    for (;;) {
      const d = await next();
      if (d.cmd === 'free') { G.survivorVotesRead = 0; if (G.tribalLetGo) G.tribalLetGo(); break; }   // let go: off your seat at Tribal, your torch back in your hands (data.js)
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
      else if (d.cmd === 'lastwords') await clip(Object.assign({ last: true }, d));   // voted out: last words (2026-12-15)
      else if (d.cmd === 'power') await powerAsk(d);
      else if (d.cmd === 'spend') spend(d.name);
      else if (d.cmd === 'vote') { G.survivorVotesRead = Date.now(); shown = { title: d.title, name: d.name, ink: d.ink || null }; await G.wait(190); shown = null; }   // (the votes are being read: idols and advantages can't be given now)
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
    /* NO VOTE (Tom, 2026-12-11: "someone who loses their vote still gets up and pretends like they're going to go vote"; "a message that pops up
       that says, 'You have no vote' ... And then they have to press OK, and then they go sit back down"). They walked up like anyone; the
       pause at the booth is theirs. */
    /* BLOCKED (Tom, 2026-12-15, 05:02: the show's way): only they see it, and it never says who. Holding an Extra vote, they may play it and
       cast one vote (the show since 47; 05:03). */
    let played = [];
    if (d.none) { await G.say(d.blocked ? 'YOUR VOTE HAS BEEN BLOCKED' : 'YOU HAVE NO VOTE');
      const ex = d.blocked ? (d.powers || []).find(q => q.eff === 'extra') : null;
      if (!ex || (await G.ask(['PLAY EXTRA VOTE', 'NOT NOW'], { ui: 'journal' })) !== 0) { await clip(d); if (chan) chan.postMessage({ t: 'voted', by: d.by, none: true }); return; }
      played = [ex.name]; d = Object.assign({}, d, { powers: [], sitd: false, extra: 0, one: true }); }                                              // a booth advantage (an extra vote): asked first (2026-12-14)
    const nulls = [];                                               // an Idol nullifier: on whom, in secret (2026-12-15, 06:40)
    for (const q of d.powers || []) { await G.say(q.name); if ((await G.ask(['PLAY IT', 'NOT NOW'], { ui: 'journal' })) !== 0) continue;
      if (q.eff === 'nullify') { let j = -1; while (j < 0) j = await G.ask(d.names, { ui: 'journal', rows: Math.min(d.names.length, 8) }); nulls.push({ name: q.name, on: d.names[j] }); } else played.push(q.name); }
    const more = d.one ? 0 : (d.extra || 0) + played.length;   // (an Extra vote played over a block is their one vote)
    pen = { ink: new Set(), writing: true }; G.pointerGrab = true; G.input.clear();
    for (;;) { await G.frame(); const b = G.input.pop(); if (b === 'a') break; if (b === 'b') pen.ink.clear(); }
    pen.writing = false; let i = -1;
    const list = d.sitd ? d.names.concat(['SHOT IN THE DARK']) : d.names;   // the Shot: instead of a vote, once a season (15:57)
    while (i < 0) i = await G.ask(list, { ui: 'journal', rows: Math.min(list.length, 8) });
    const ink = [...pen.ink]; pen = null; G.pointerGrab = false; last = null;
    if (d.exile) { if (chan) chan.postMessage({ t: 'voted', by: d.by, for: d.names[i], exile: true }); return; }   // the Exile ballot: just the name (2026-12-15)
    if (d.sitd && i === d.names.length) { await clip(d); if (chan) chan.postMessage({ t: 'voted', by: d.by, sitd: true, played }); return; }
    const extra = []; for (let k = 0; k < more; k++) { await G.say('YOUR EXTRA VOTE'); let j = -1; while (j < 0) j = await G.ask(d.names, { ui: 'journal', rows: Math.min(d.names.length, 8) }); extra.push(d.names[j]); }
    await clip(d);
    if (chan) chan.postMessage({ t: 'voted', by: d.by, for: d.names[i], ink, more: extra, played, nulls });
  }
  /* THE BOOTH CONFESSIONAL (Tom, 2026-12-15, 05:13: "a little like five second thing ... a limit to how long ... it's one take and then, uh,
     that's it"; 05:17: those with no vote too). Recorded here, so the game holds the limit and the one take; it goes to the host's page with
     their confessionals (to their Discord confessional channel once the bot is built). G.survivorRecord can be swapped (tests). */
  G.survivorRecord = G.survivorRecord || async function (secs) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return null;
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return null; }
    const parts = [], r = new MediaRecorder(st); r.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    const done = new Promise(res => { r.onstop = res; }); r.start(); await G.wait(secs * 60); r.stop(); await done; st.getTracks().forEach(t => t.stop());
    return new Blob(parts, { type: r.mimeType || 'audio/webm' }); };
  async function clip(d) { if (!d.clip) return;
    if (d.last) await G.say('LAST WORDS');
    let b = null;                                                   // NO MICROPHONE (Tom, 2026-12-15, 09:56): OK, and back to the choice, to plug one in; the take counts only once recorded
    for (;;) { if ((await G.ask(['CONFESSIONAL', 'DONE'], { ui: 'journal' })) !== 0) return;
      cut = { title: 'ONE TAKE', sub: d.clip + ' SECONDS', t: 0 }; b = await G.survivorRecord(d.clip); cut = null;
      if (b) break; await G.say('NO MICROPHONE'); }
    if (chan) chan.postMessage({ t: 'clip', by: d.by, clip: b, secs: d.clip, last: !!d.last }); }
  /* AN IDOL OR ADVANTAGE, ASKED (Tom, 2026-12-14, 16:00: "They would get a prompt on their screen if they have a qualifying advantage. or
     idol"). Each held one good now: play it or not; on whom, where it asks. The host hears each play; none played, a pass. */
  async function powerAsk(d) { let any = false;
    for (const q of d.list || []) {
      if (q.eff === 'sitd') { await G.say('SHOW YOUR SHOT IN THE DARK'); await G.ask(['SHOW IT'], { ui: 'journal' }); any = true; if (chan) chan.postMessage({ t: 'power', by: d.by, name: q.name }); continue; }   // the show's way: it is shown, unopened (2026-12-15, 05:14)
      await G.say(q.name); if ((await G.ask(q.eff === 'neck' ? ['KEEP IT', 'GIVE IT'] : ['PLAY IT', 'NOT NOW'], { ui: 'journal' })) !== (q.eff === 'neck' ? 1 : 0)) continue;   // the necklace: keep it, or give it away (05:27)
      const names = q.eff === 'neck' ? (d.others || d.names) : d.names;
      let on = null; if (q.target) { let j = -1; while (j < 0) j = await G.ask(names, { ui: 'journal', rows: Math.min(names.length, 8) }); on = names[j]; }
      any = true; if (chan) chan.postMessage({ t: 'power', by: d.by, name: q.name, on }); }
    if (!any && chan) chan.postMessage({ t: 'power', by: d.by, pass: true }); }
  function spend(name) { const f = G.S && G.S.flags; if (!f) return; const N = String(name || '').toUpperCase(), i = (f.finds || []).findIndex(n => String(n.name || '').toUpperCase() === N);   // played: it goes to the host
    if (i >= 0) { f.finds.splice(i, 1); return; } if (f.moreIdols > 0) f.moreIdols--; else if (f.idol === 2) f.idol = 0; }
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
    if (d.t === 'cast') { cast = Array.isArray(d.list) ? d.list : []; G.challengeOn = !!d.challenge; if ('area' in d) G.survivorArea = d.area || null; G.survivorJuror = !!d.jury; }   // (the area the host has you in: game_bounds.js)       // while a challenge runs, a tap no longer finds the way (data.js, hold to walk)
    else if (d.t === 'host') command(d);
  };
  G.overlays.push(function castAndHost() {
    syncCast();
    if (G.survivorDrawHeld && G.state.scene === 'world' && G.at && !(G.isIso && G.isIso())) G.npcs.forEach(n => { if (!n.cast || n.map !== G.mapId || !n.pose || !n.pose.hand) return;   // what each one holds, on top of them
      const a = G.at(n.tx, n.ty), b = { x: Math.round(a.x + (n.mx || 0) * Math.round(n.prog || 0)), y: Math.round(a.y + (n.my || 0) * Math.round(n.prog || 0)) }; if (b.x < -24 || b.x > 184 || b.y < -24 || b.y > 168) return;
      G.survivorDrawHeld(Object.assign({}, n.pose, { style: n.style, dir: n.dir }), b); });
    if (ride) { if (ride.route) drawSea(ride); else drawRide(ride); }
    const VW = G.SURVIVOR_VIEW, SH = { x: PX, y: PY, w: PW, h: PH };   // (the pictures: story_art.js)
    if (dark) VW.darkTrip(dark);
    if (pen) VW.voteWrite(SH, [...pen.ink]);
    if (shown) VW.voteShown(SH, shown);
    if (cut) { cut.t++; VW.cutScene(cut); }
  });
  /* SEATED AT TRIBAL (data.js): you sat down yourself; now the host has you, as if he had walked you there. Nothing moves you until
     he sends you to the booth (a walk and the booth) or lets you go. The script that sat you down may still be finishing: wait for it. */
  G.castSit = function () {
    let n = 0; const go = () => { if (held || ++n > 200) return; if (!G.runScript(async () => { todo.length = 0; await hold(); })) setTimeout(go, 30); };
    go();
  };
  G.castHeld = () => held;                         // for tests
  G.survivorCastOf = who => cast.find(c => (who === 'HOST' ? c.host : c.name === who)) || null;   // where someone else is, in whole-island tiles (game_pair.js: the one carrying the other end)
  G.castRide = () => ride;
})();
