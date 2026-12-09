/* crew.js - STORY (Survivor). The game and the host and production crew's view on one page: a
   MOCK-UP (survivor_crew.html). The game plays in a frame on the left; this file is the crew's side.

   What it shows: one map of the whole island that you drag, pinch and zoom like a phone map; a catalog of things
   to place (a bush, a rock...) with something hidden inside (an idol, an advantage, a note); where every player
   is and how they move; and where each sleeping mat lies.

   What is real: the map and pictures are the game's own (taken from the game in the frame). What you place
   here appears in the game, and can be shaken out and collected there. The game's hero shows here, live.
   What is pretend: once a season begins, the cast walk about by themselves. There is no server
   yet, so the two pages only talk inside one browser (browser storage plus a message channel). */
(function () {
  'use strict';
  const $ = (s, root) => (root || document).querySelector(s);
  const make = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'survivor-crew-v1', T = 16;
  const cv = $('#map'), ctx = cv.getContext('2d'), wrap = $('#mapwrap');
  let G = null, maps = null, base = null;

  /* ---------------- what can be placed, and what can be hidden inside ---------------- */
  const KINDS = window.SURVIVOR_CATALOG.VIEWS.KINDS();            // what something can be hidden in (catalog.js, FIXTURES)
  const CAMP = window.SURVIVOR_CATALOG.VIEWS.CAMP();                       // things a camp has: placed the same way, but nothing is hidden in them
  /* THE CATALOGUE BY CATEGORY (Tom, 2026-12-02): "Host gets a catalog of all the items we create. Categories of
     items. Food, comfort, gear." and "Secrets should be advantages. That's the official category." A new item is
     one entry in catalog.js (THINGS) and a picture in story_art.js. */
  const CATS = window.SURVIVOR_CATALOG.VIEWS.CATS();              // (catalog.js: each thing's cat and host name; CATEGORIES is the order)
  const HOLDS = [['', 'Nothing']].concat(...CATS.map(c => c[1]));
  const isCamp = k => CAMP.some(q => q[0] === k);
  /* CONTAINERS (Tom, 2026-12-04): a sack, a crate, two baskets. What each holds is the game's to say (data.js, BOXES: the one
     list); this is only their names for the host's catalogue. The sack and the crate are the host's to give; baskets will be
     the players' to build. */
  const BOXK = window.SURVIVOR_CATALOG.VIEWS.BOXK();              // (catalog.js, BOXES: each one's host name)
  const isBox = k => BOXK.some(q => q[0] === k);
  /* BUILT AT CAMP (Tom, 2026-12-05): what the players build from bamboo. The game owns what each costs and holds (data.js, BUILDS). */
  const BUILT = window.SURVIVOR_CATALOG.VIEWS.BUILT();            // (catalog.js: BUILDS with a host name, then FIXTURES marked built)   // (the well is the host's, not built: it shares their card and their place on the map)
  const WELLS = window.SURVIVOR_CATALOG.VIEWS.WELLS();
  const isBuilt = k => BUILT.some(q => q[0] === k);
  const builtLine = c => c.kind === 'well' ? 'Water' : c.kind === 'site' ? cap(kindName(c.makes)) + ', ' + (() => { const n = typeof c.need === 'number' ? { bamboo: c.need } : (c.need || {}), g = typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {}); return Object.keys(n).map(k => (g[k] || 0) + ' of ' + n[k] + ' ' + itemName(k).toLowerCase()).join(', '); })() : c.kind === 'torchstand' ? (c.torches || []).length + ' of 6 torches' + ((c.torches || []).length ? ': ' + c.torches.join(', ') : '') : c.kind === 'woodrack' ? (c.wood || 0) + ' of ' + (((G && G.SURVIVOR_BUILDS) || {}).woodrack || { holds: 16 }).holds + ' firewood' : (c.spots && c.spots.length ? c.spots.map(itemName).join(', ') : 'Nothing on it');
  const BX = () => (G && G.survivorBox) || null;
  const boxLine = c => { const B = BX(), sl = B ? B.slots(c) : (c.slots || []); return (c.held ? c.held + ' is carrying it. ' : '') + (sl.length ? sl.map(q => itemName(q[0]) + ' ' + q[1]).join(', ') : 'Empty'); };
  const catOf = id => (CATS.find(c => c[1].some(q => q[0] === id)) || CATS[CATS.length - 1]);
  const kindName = k => k === 'spot' ? 'bush' : (KINDS.concat(CAMP, BOXK, BUILT).find(q => q[0] === k) || ['', (window.SURVIVOR_CATALOG.BUILDS[k] || {}).name || k])[1].toLowerCase();   // (a build the host cannot place, the players' fire pit, by its own name)
  const typeName = h => (HOLDS.find(q => q[0] === (h ? h.type : '')) || HOLDS[0])[1];
  const holdName = h => (h && h.name) || typeName(h);
  /* An idol or an advantage has a type, a name and words that say what it does. The host picks a type from the
     show's own list (stories/survivor/DESIGN.md, "The rulebook") and may change the name and the words, or picks
     "My own" and types all of it. The player who finds it reads the name and the words in the game. */
  const PRESETS = window.SURVIVOR_CATALOG.PRESETS;               // the kinds of idol and advantage the host can pick from (catalog.js)
  const NAME_MAX = 24, TEXT_MAX = 160, OWN = 'My own';
  function setHold(state, id) {                                 // the Place tab or a card switches what is inside
    state.holds = id;
    const first = PRESETS[id] && PRESETS[id][0];
    if (first) { state.preset = first[0]; state.name = first[0]; state.text = first[1]; }
    else { state.preset = ''; state.name = ''; if (id !== 'note') state.text = ''; }
  }
  const holdOf = state => !state.holds ? null : PRESETS[state.holds]
    ? { type: state.holds, kind: state.preset || OWN, name: (state.name || '').trim().slice(0, NAME_MAX), text: (state.text || '').trim().slice(0, TEXT_MAX) }
    : { type: state.holds, text: state.holds === 'note' ? (state.text || '').trim() : '' };
  const OPEN = { includes: t => typeof t === 'string' && (t.length === 1 ? 'sgpeqyG'.includes(t) : t === 'Qd' || t === 'Qe' || t === 'Qy') };   // clear ground, and the Tribal set's floor and boardwalk

  /* ---------------- one map: the whole set (the hand-drawn camp rooms were taken out, 2026-12-02) ---------------- */
  const mode = 'island';
  const mapW = () => G.islandScale.across * T, mapH = () => G.islandScale.down * T;
  const inMode = map => map === 'world';
  const big = () => 'the set', Big = () => 'The set';
  const nameOf = () => Big();
  const made = new Map();                                       // rooms of the big island worked out so far (for looking up a tile)
  function islandRoom(cx, cy) {
    const k = cx + ',' + cy; let r = made.get(k);
    if (!r) { r = G.islandMake(cx, cy); made.set(k, r); if (made.size > 500) made.delete(made.keys().next().value); }
    return r;
  }
  function tileOf(map, x, y) {
    if (map !== 'world') return null;
    const S = G.islandScale; if (x < 0 || y < 0 || x >= S.across || y >= S.down) return null;
    const r = islandRoom(Math.floor(x / S.CS), Math.floor(y / S.CS)); return r.t[y - r.world.y0][x - r.world.x0];
  }

  function read() { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'), r = (c && Array.isArray(c.things)) ? c : { things: [] }; try { if (G && G.survivorNoRacks) G.survivorNoRacks(r); } catch (e) { /* the engine is not up yet: watchTools does it */ } return r; } catch (e) { return { things: [] }; } }   // (an old season's tool racks are taken away: data.js)
  let crew = read();
  /* a game window writes the shared list too (one world: what lies about, mats, packs, palms). What only the host decides, the
     season and its schedule, stays the host's own whatever comes back from a game window */
  const HOSTS = ['season', 'schedule'];
  function keepMine(c) { HOSTS.forEach(k => { if (crew && crew[k] !== undefined) c[k] = crew[k]; }); return c; }
  const SEA = window.SURVIVOR_SEASON || null;                  // setting up a season: rules, tribes, cast (season.js)
  if (SEA && !crew.season) crew.season = SEA.fresh();
  if (SEA && crew.season && !crew.season.begun && crew.season.v !== 2) crew.season = SEA.fresh();   // a season not yet begun, set up before 5 December (sample names, old tribes and camps): start it from the plain defaults
  if (SEA && crew.season && !crew.season.begun) crew.season.tribes.forEach((t, k) => { if (crew.season.tribes.slice(0, k).some(q => q.camp === t.camp)) { const free = SEA.CAMPS.find(c => !crew.season.tribes.some(q => q.camp === c[0])); if (free) t.camp = free[0]; } });   // a season not yet begun with two tribes on one camp: the later one moves to a free camp
  const solid = t => (G.FOOT_SOLID || G.SOLID).has(t);          // what blocks someone on foot (the game's own list is turned inside out while the player is in the boat)
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(crew)); } catch (e) { /* no storage */ }
    if (chan) chan.postMessage({ t: 'crew', crew });             // the list travels in the message: storage can lag behind it
    renderPanel(); renderCard();
  }
  const thingAt = (map, x, y) => crew.things.find(c => c.map === map && c.x === x && c.y === y);
  const thing = id => crew.things.find(c => c.id === id);

  /* ---------------- the state of this screen ---------------- */
  const pick = { kind: null, holds: '', preset: '', name: '', text: '', need: 3, smart: false };   // what the Place tab is set to
  let armed = null;                                            // { kind } while placing, { move: id } while moving
  let sel = null;                                              // { thing: id } | { spot: [map, x, y] } | { who: name }
  let follow = null, tab = SEA ? 'cast' : 'place', wipe = false;
  /* Two modes (Tom, 2026-12-01). SETUP is the administrative side: rules, cast and tribes, schedule, the games list,
     begin and end. The CONTROL ROOM is the host's own game: mostly map, his live controls, hiding things. Before a
     season begins he is in Setup; BEGIN lands him in the Control room; Setup is then behind the gear. */
  /* THE HOST'S CONTROL CENTRE (Tom, 2026-12-02): "the map is his live control centre with all his controls. Rules,
     schedule and games go behind a menu button." `admin` now means THE MENU IS OPEN: a page of its own over the
     map (Season with BEGIN, Schedule, Games). Closed, the map has a dock: Live, Items, Players. */
  const srch = { open: false, text: '', isle: null, kind: null };   // the search line on the map (renderSearch)
  let admin = false, nest = false, showBounds = false, showLabels = (() => { try { return localStorage.getItem('survivor-labels') !== 'off'; } catch (e) { return true; } })();
  const inRoom = () => !!(SEA && G && G.ISLAND_SET && !admin);
  const TABS = { room: [['cast', 'Tribes'], ['place', 'Items'], ['talk', 'Talk'], ['live', 'Events']], setup: [['cast', 'Season'], ['roster', 'Players']] };
  function openMenu(on, to) { admin = !!on; tab = admin ? (to || 'cast') : (crew.season.begun ? 'live' : 'place'); if (armed) disarm(); document.body.classList.toggle('menu', admin && !!(SEA && G && G.ISLAND_SET)); renderPanel(); if (!admin) { resize(); } }
  const layers = { people: true, hidden: true, mats: true };
  const view = { s: 2, x: 0, y: 0 }; let fly = null, minS = 0.5;

  /* ---------------- people ---------------- */
  const people = [];
  const person = who => people.find(p => p.who === who) || (who === 'YOU' ? people.find(p => p.real) : undefined);   // YOU is whoever the game on this page is playing
  let heard = 0;
  /* a season the host has begun: every cast member stands at their tribe's camp on the set, in their buff */
  function campSpots(camp, n) {
    const b = G.islandBeach && G.islandBeach(camp), out = []; if (!b) return out;
    for (let r = 0; r < 14 && out.length < n; r++) for (let j = -r; j <= r && out.length < n; j++) for (let i = -r; i <= r && out.length < n; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const x = b.x + i, y = b.y + j, t = tileOf('world', x, y);
      if (t && 'sg'.includes(t) && !out.some(q => Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) < 2) && 'sgpe'.includes(tileOf('world', x, y + 1) || '#')) out.push({ x, y });
    }
    return out;
  }
  const seatCast = () => { try { return localStorage.getItem('survivor-seat') === 'cast'; } catch (e) { return false; } };   // the Player side is the host (Tom, 2026-12-03): no castaway is this device's, except in the tests
  function castPeople() {
    const S = crew.season, was = people.find(p => p.real); people.length = 0; const spots = {};
    S.cast.forEach(c => {
      const tr = S.tribes[c.tribe], list = spots[c.tribe] || (spots[c.tribe] = campSpots(tr.camp, S.cast.filter(q => q.tribe === c.tribe).length + 2)), at = list.shift() || { x: 0, y: 0 };
      const p = { who: c.name, cast: c, tribe: tr, style: G.survivorLook(c.look, tr.color, true, false), bare: G.survivorLook(c.look, tr.color, false, false), map: 'world', x: at.x, y: at.y, home: at, dir: 'down', seen: true, wait: 20 + Math.random() * 240, last: null, trail: [], has: [] };
      if (S.me === c.id && seatCast() && c.unplaced) p.mine = true;   // this device's player, waiting in the queue: moved like everyone else until let in
      else if (S.me === c.id && seatCast()) { p.real = true; p.seen = false; if (was && was.seen) Object.assign(p, { map: was.map, x: was.x, y: was.y, dir: was.dir, pack: was.pack, packAt: was.packAt, matAt: was.matAt, chair: was.chair || null, has: was.has || [], seen: true }); }
      if (c.cpu !== false && c.bot) { if (c.bot.matAt) p.matAt = c.bot.matAt; if (c.bot.off) { if (c.bot.off.where) { p.x = c.bot.off.x; p.y = c.bot.off.y; if (c.bot.off.where === 'chair') p.chair = { map: 'world', x: p.x, y: p.y }; } else p.seen = false; } }   // a computer player logged off stays on its mat or in its chair, or is gone
      if (c.gone) { p.away = true; p.hold = true; }         // booted: off the island (Tom, 2026-12-04)
      if (c.unplaced) { p.away = true; p.hold = true; }     // not on the set yet: the season has begun but nobody has been brought in (Tom, 2026-12-03: "the whole map would be blank")
      /* THE QUEUE (Tom, 2026-12-03: "all the players will just be waiting in the queue effectively. to be released into the island ...
         the queue, as far as the players concerned, will be just the logo"). A player waiting is like everyone else on this map: The
         opening brings them in on the boats. Their own screen shows only the logo until then (data.js). */
      people.push(p); if (p.seen) snap(p);
    });
  }
  let sentWait = null;                                          // what the game was last told: waiting in the queue, or not
  function sendJoin() {                                         // tell the game who its player is this season (or nobody, when the season ends)
    const S = crew.season, c = S.begun ? S.cast.find(q => q.id === S.me) : null, p = c && people.find(q => q.cast === c);
    sentWait = !!(c && (c.unplaced || c.gone));                             // waiting: their screen shows only the logo. here: where they stand when they are let in
    if (chan) chan.postMessage({ t: 'join', me: c ? { id: c.id, name: c.name, tribe: S.tribes[c.tribe].name, look: c.look, buff: S.tribes[c.tribe].color, at: p.home, waiting: sentWait, here: p.seen && p.map === 'world' && !p.away ? { x: p.x, y: p.y } : null } : null });
  }
  const queued = p => !!(p && p.mine && p.cast && p.cast.unplaced);   // this device's player, still in the queue: moved like everyone else
  function checkQueue() {                                       // the player on this device was let in (by The opening, or a Move): from now on their game moves them
    const p = people.find(q => (q.real || q.mine) && q.cast); if (!p || !crew.season.begun) return;
    if (p.mine && !p.cast.unplaced) { delete p.mine; p.real = true; }
    else if (p.real && p.cast.unplaced) { p.real = false; p.mine = true; }
    if (sentWait === null) { sentWait = queued(p); return; }
    if (queued(p) !== sentWait) {
      save(); sendJoin();
      /* let in where the others stand still (the ring at the marooning, a group set down by a Move): they stand still too, until the
         host sends the group on. A moment later, once their game has set them down. */
      if (!queued(p) && p.hold) setTimeout(() => hostCmd({ cmd: 'boat', to: { x: p.x, y: p.y }, fast: true, face: p.dir || 'up' }), 500);
    }
  }
  function setupPeople() {
    people.length = 0;
    if (SEA && crew.season.begun && G.ISLAND_SET) { castPeople(); try { const m = JSON.parse(localStorage.getItem('survivor-presence') || 'null'); if (m) hear(m, true); } catch (e) { /* fine */ } return; }
    const C = G.C, you = G.STYLES.you_pack;
    const look = (id, o) => Object.assign({}, you, { id: 'crewview_' + id }, o);
    if (seatCast()) people.push({ who: 'YOU', real: true, style: you, bare: G.STYLES.you, seen: false });
    people.forEach(p => { p.trail = []; if (p.seen) snap(p); });
    try { const m = JSON.parse(localStorage.getItem('survivor-presence') || 'null'); if (m) hear(m, true); } catch (e) { /* fine */ }
  }
  const wpx = (map, x, y) => [x * T, y * T];
  function snap(p) { const q = wpx(p.map, p.x, p.y); p.px = q[0]; p.py = q[1]; p.moving = false; }
  function hear(m, old) {                                       // the game says where its hero is
    const p = person('YOU'); if (!p || queued(p)) return;          // still in the queue: their screen is only the logo, so what it says is old
    if (m.world) { m = Object.assign({}, m, { map: 'world', x: m.world.x, y: m.world.y }); }   // out on the big island: the place is in whole-island tiles
    else return;
    if (m.deeds && p.cast) p.cast.deeds = Object.assign(p.cast.deeds || {}, m.deeds);   // what they have done for the tribe, as their game counts it (the computer players' votes)
    p.tools = m.tools || {}; p.gameName = m.me || 'YOU';              // what tools ride with them, and what their game calls itself (THE TOOLS GO HOME)
    const moved = !p.seen || p.map !== m.map || p.x !== m.x || p.y !== m.y;
    if (p.seen && moved) p.trail.push([p.map, p.x, p.y]);
    if (p.trail.length > 14) p.trail.shift();
    const jump = !p.seen || p.map !== m.map, crossed = p.seen && (p.map === 'world') !== (m.map === 'world');
    if (crossed) p.trail = [];
    p.map = m.map; p.x = m.x; p.y = m.y; p.dir = m.dir || 'down'; p.pace = m.pace || 2; p.pack = m.pack !== false; p.packAt = m.packAt || null; p.matAt = m.matAt || null; p.ground = Array.isArray(m.ground) ? m.ground : []; p.belly = m.belly; p.fed = m.fed; const had = (p.has || []).join('|'); p.has = m.has || [];
    p.chair = m.chair || null; p.crouch = !!m.crouch; p.seat = m.seat || null; p.torch = m.torch || null; p.carry = m.carry || null;           // sat down at Tribal, and where their torch is (data.js)
    p.look = m.look || null;                                         // how they look, as their game draws them: what is in the hands, which side, a swing, the boat (data.js, G.survivorPose)
    p.seen = true; if (jump) snap(p);
    if (!old) heard = Date.now();
    if (moved || old || had !== p.has.join('|')) renderPanel();
  }
  if (chan) {
    chan.onmessage = e => {
      const d = e.data || {};
      if (d.t === 'pos') lastAlive[d.who === 'HOST' ? 'HOST' : (person('YOU') || { who: 'YOU' }).who] = Date.now();
      if (d.t === 'pos' && d.who === 'HOST') hearHost(d);
      else if (d.t === 'pos') hear(d);
      else if (d.t === 'alive') { lastAlive[d.who] = Date.now(); }
      else if (d.t === 'voted') { if (tc && tc.at === d.by) { const f = tc.backFace || 'up'; castVote(d.by, d.for, d.ink); hostCmd({ cmd: 'walk', path: tc.back, face: f }); } }   // the player on this device has written a name in the booth
      else if (d.t === 'crew') { crew = keepMine((d.crew && Array.isArray(d.crew.things)) ? d.crew : read()); if (!((tab === 'cast' || tab === 'roster') && admin)) renderPanel(); renderCard(); }   // the season is the host's: the game never changes it
    };
    setInterval(() => chan.postMessage({ t: 'hello' }), 2000);
  }
  addEventListener('storage', e => { if (e.key === KEY) { crew = keepMine(read()); renderPanel(); renderCard(); } });

  /* the pretend players: a slow wander, eight ways, by the same rules as the game (no cutting corners) */
  const STEPS = [[0, -1, 'up'], [0, 1, 'down'], [-1, 0, 'left'], [1, 0, 'right'], [-1, -1, 'left'], [1, -1, 'right'], [-1, 1, 'left'], [1, 1, 'right']];
  function blocked(map, x, y) {
    const t = tileOf(map, x, y);
    if (t == null || solid(t)) return true;
    const c = thingAt(map, x, y); if (c && c.kind !== 'spot' && c.kind !== 'chair' && c.kind !== 'bench') return true;
    return people.some(p => p.seen && p.map === map && p.x === x && p.y === y);
  }
  function wander(p) {
    if (p.moving) return;
    if (p.wait > 0) { p.wait--; return; }
    const base = p.spot || p.home, ok = STEPS.filter(q => (!base || Math.max(Math.abs(p.x + q[0] - base.x), Math.abs(p.y + q[1] - base.y)) <= 8) && !blocked(p.map, p.x + q[0], p.y + q[1]) && (!q[0] || !q[1] || (!blocked(p.map, p.x + q[0], p.y) && !blocked(p.map, p.x, p.y + q[1]))));
    if (!ok.length) { p.wait = 40; return; }
    const q = (p.last && ok.includes(p.last) && Math.random() < 0.72) ? p.last : ok[Math.floor(Math.random() * ok.length)];
    p.trail.push([p.map, p.x, p.y]); if (p.trail.length > 14) p.trail.shift();
    p.x += q[0]; p.y += q[1]; p.dir = q[2]; p.last = q; p.pace = 2;
    const w = (G.WARPS[p.map] || []).find(o => o.x === p.x && o.y === p.y);
    if (w) { const back = p.trail.pop(); if (back) { p.x = back[1]; p.y = back[2]; } p.last = null; }   // (there are no doors on the set)
    p.wait = Math.random() < 0.7 ? 0 : 40 + Math.random() * 160;
  }
  /* COMPUTER PLAYERS (Tom, 2026-12-04: "What if it wasn't an AI? What if it was more just like very basic instructions for
     them to execute that emulated play very simple"; "OK, start with the computer players"). Nothing here thinks or learns.
     Every pretend player who is free runs the same short list, top to bottom, over and over:
       1. Belly low?  Walk to food near camp, take it, eat it.
       2. Fire low?   Walk to a big tree, pick up sticks, carry them to the tribe's fire.
       3. Otherwise   wander round camp, as before.
     (Night and the mat, and the chair by day, join the list when the island clock and the chair are built.)
     So they do not all move as one, each has a wait of its own before it looks at the list again.
     THE SAME RULES AS A PLAYER, where the island is used (the Rules setting "Computer players": Use the island): a palm they
     shake gives one coconut less to everyone and dies after its last; a rock they turn over is turned for the day, and has a
     grub under it or does not, which they cannot know beforehand; sticks come from under the big trees and the mangroves.
     With "Eat for free" they eat without touching the island. With "Off" they only wander, as before.
     Their belly is the game's own belly (the same drain, the same steps, the same points an hour), kept with the cast
     (cast.bot) so it outlasts the page. A whole coconut or a raw grub fills to LOW, as it does for a player.
     They are left alone whenever the host has them: on a trip, at Tribal, held, on leave or voted out. */
  /* HOW OFTEN THEY EAT. Tom's food economy (2 December): "eat about twice a day" for an ordinary player. A raw coconut or grub
     fills to LOW, which lasts about 7 hours to empty. So they eat when the belly is EMPTY, and then not at once: each waits
     a time of its own, anything up to "lazy" hours. That comes to about two meals a day each. Eating the moment the belly
     dipped would be eight meals a day, and a tribe of six would strip its camp's palms in a day. */
  const BOTS = window.SURVIVOR_CATALOG.BOTS.body;                 // (catalog.js, BOTS.body)   // go for food at this step or under, after up to this many hours; for wood at this fire level or under; how far from camp they look; ticks at a task; sticks a trip; ticks to light a cold fire by rubbing;
  // (C) ticks a press of A takes at a rock or a bamboo stand; ticks a walking step takes (1.6 dots a tick, 16 a tile); a fish speared, a shadow in that many (0.4 of about 40 shadows an hour: the 16 an hour of RULES); shadows before they give up; chance they fish when a palm or rock would do (the keen, Food 2 or 3, always do)
  const botsMode = () => { const S = crew.season, m = S && S.rules && S.rules.bots; return m === 'off' || m === 'free' ? m : 'island'; };
  const isBot = p => !!(p && p.cast && p.cast.cpu !== false && !p.real && !p.mine);   // a computer player (Tom, 2026-12-07: a tribe can mix real and computer players). A season from before the mark: everyone nobody is playing, as it was
  const botFree = p => isBot(p) && p.seen && !p.away && !p.hold && !onLeave(p) && !p.cast.unplaced && !tripOf(p) && !(gath && gath.list.some(o => o.p === p));
  const stepOfV = v => Math.max(0, Math.ceil(v * 4 - 1e-9)) / 2;
  function botBelly(c, now) {                                    // the game's belly (data.js, belly()), for someone this page plays
    const BL = (G && G.SURVIVOR_BELLY) || { hours: 12, steep: 2.5 }, kc = 1 / (BL.steep - 1), kb = Math.log(BL.steep) / BL.hours, t = now || Date.now();
    const B = c.bot || (c.bot = { v: 0, t, fed: 0 }); let h = Math.max(0, (t - B.t) / 3600000); B.t = t;
    while (h > 0 && B.v > 0) { const lvl = stepOfV(B.v), edge = Math.max(0, (lvl - 0.5) / 2), tEdge = Math.log((B.v + kc) / (edge + kc)) / kb, d = Math.min(h, tEdge); B.fed += lvl * d / GK(); B.v = d >= tEdge ? edge : (B.v + kc) * Math.exp(-kb * d) - kc; h -= d; }
    return B;
  }
  const botAte = (p, lvl) => { const B = botBelly(p.cast); if (stepOfV(B.v) < lvl) B.v = lvl / 2; delete B.next; p.belly = stepOfV(B.v); p.fed = Math.round(B.fed * 10) / 10; };
  /* THE GAME DAY (data.js, GAMEDAY): how many real hours a game day lasts this season, as a stretch of a real day. The game scales its own
     tables (G.SURVIVOR_BELLY and the rest), which this page reads; what this page sums for itself is scaled here. */
  const GK = () => { const h = crew.season && crew.season.clock && crew.season.clock.gameDay; return h > 0 ? h / 24 : 1; };
  const dayKey = () => { if (G && G.survivorToday) return G.survivorToday(); const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };   // as data.js writes a turned rock
  const SEA_T = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].includes(t.split('~')[0]);   // the sea, as data.js knows it (seaTile): what a spear is thrown into
  const botNear = {};                                             // what is in reach of each camp: found once (the island does not move)
  function botLand(p) {
    const h = p.home; if (!h) return null; const k = h.x + ',' + h.y + ':' + (p.cast.tribe); if (botNear[k]) return botNear[k];   // (kept by where they live: it was kept one a tribe, so tribemates with homes a step apart worked the whole camp out again at every thought)
    const R = BOTS.reach, palms = [], trees = [], canes = [], stones = [], shore = [], pines = [], pebbles = [], vaus = []; for (let y = h.y - R; y <= h.y + R; y++) for (let x = h.x - R; x <= h.x + R; x++) { const t = tileOf('world', x, y); if (t === 'P' || t === 'Pg') palms.push([x, y]); else if (t === 't' || t === 'D') trees.push([x, y]); else if (t === 'm') canes.push([x, y]); else if (t === 'V' || t === 'Vg') pines.push([x, y]); else if (t === 'r' || t === 'rk') stones.push([x, y]); else if (t === 'z' || t === 'zg') pebbles.push([x, y, t === 'z']); else if (t === 'Y' || t === 'Yg') vaus.push([x, y]);
      else if (walkable(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => SEA_T(tileOf('world', x + i, y + j)))) shore.push([x, y]); }   // rocks to bash a coconut on (any rock, as for a player); the shore to fish from
    const camp = G.survivorCampOf ? G.survivorCampOf(h.x, h.y) : null;                        // the camp whose ground they stand on
    const rocks = camp && G.survivorLiveRocks ? G.survivorLiveRocks(camp).map(q => q.split(',').map(Number)).filter(q => Math.max(Math.abs(q[0] - h.x), Math.abs(q[1] - h.y)) <= 60) : [];
    return (botNear[k] = { k, palms, trees, canes, rocks, stones, shore, pines, pebbles, vaus });   // (stones: rocks to bash a coconut on; pebbles: the patches with a loose stone for the fire pit, [x, y, on the beach])
  }
  const palmGapsAt = (x, y, PM) => (G && G.survivorPalmGaps) ? G.survivorPalmGaps(x, y) : PM.gaps;   // a coconut's wait depends on how many live at the camp (data.js, palmGaps)
  const palmHas = (x, y, now) => { const PM = (G && G.SURVIVOR_PALM) || { each: 1, gaps: [8] }, q = (crew.palms || {})[x + ',' + y] || [0, 0]; return !q[4] && frondsOf(x + ',' + y, now) > 0 && GROW(q[0], q[1], PM.each, palmGapsAt(x, y, PM), now)[0] < PM.each; };   // a coconut on it (a bare palm gives none)
  const botSkip = {};                                             // a fire nobody could walk to: not tried again until this tick
  const botClaim = {};                                            // one of them to a palm, a rock or a fire at a time
  const nearestOf = (p, list, ok) => { let best = null, bd = 1e9; list.forEach(q => { const k = q[0] + ',' + q[1]; if (botClaim[k] || !ok(q)) return; const d = Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y); if (d < bd) { bd = d; best = q; } }); return best; };
  const botFace = (p, x, y) => { const dx = x - p.x, dy = y - p.y; p.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
  const botFire = (p, at) => { const SF = G.survivorFire; return crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && Math.max(Math.abs(c.x - p.home.x), Math.abs(c.y - p.home.y)) <= BOTS.reach && !botClaim['fire' + c.id] && !(botSkip['fire' + c.id] > tick) && (SF ? SF.level(c, Date.now()) : (c.until > Date.now() ? 2 : 0)) <= (at == null ? BOTS.woodAt : at)) || null; };
  const lazyOf = p => [0.5, 1, 2, 4][Math.max(0, Math.min(3, Math.round((SEA && SEA.dialsOf ? SEA.dialsOf(p.cast) : {}).lazy == null ? 1 : SEA.dialsOf(p.cast).lazy)))];   // how long they put the next thing off
  /* WHAT A COMPUTER PLAYER CARRIES (the start of it: the flint and the flint rock). cast.bot.pack, a count for each thing, as a player's
     flags are. A TRIBE TOOL NEVER STAYS WITH THEM (Tom, 2026-12-07: "the bots never hide the machete or leave it somewhere"): it is
     taken for one job and walked back to where it lay; if the job is cut short it goes to the tribe's landing, as tools do. */
  const botPack = c => { const B = c.bot || (c.bot = { v: 0, t: Date.now(), fed: 0 }); return B.pack || (B.pack = {}); };
  function botToolsBack(p) { const pk = botPack(p.cast); ['flint', 'pot', 'machete', 'fishgear'].forEach(t => { if (pk[t] > 0) { pk[t] = 0; layHome(p.tribe, t); p.tools = {}; quiet(); } });
    ['ttorch', 'ttorch_l'].forEach(t => { if (pk[t] > 0) { pk[t] = 0; const at = nearest(p.x, p.y, (x, y) => walkable(x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y), 4) || { x: p.x, y: p.y }; (crew.ground = crew.ground || []).push({ map: 'world', x: at.x, y: at.y, item: t, by: p.who }); quiet(); } }); }   // a trail torch in the hand is planted where they stand: it is never lost
  function toolNear(p, id) {                                         // one of the tribe's tools within reach of camp: on the ground, on a table, in a crate or a sack
    const g = (crew.ground || []).find(q => q.map === 'world' && q.item === id && nearHome(p, q));
    if (g) return { x: g.x, y: g.y, take: () => { const i = crew.ground.indexOf(g); if (i < 0) return false; crew.ground.splice(i, 1); return true; }, put: () => { if ((crew.ground || []).some(q => q.map === 'world' && q.x === g.x && q.y === g.y) || thingAt('world', g.x, g.y)) layHome(p.tribe, id); else crew.ground.push(g); } };
    for (const c of crew.things) { if (c.map !== 'world' || !nearHome(p, c)) continue;
      if (c.kind === 'table' && (c.spots || []).includes(id)) return { x: c.x, y: c.y, take: () => { const i = (c.spots || []).indexOf(id); if (i < 0) return false; c.spots.splice(i, 1); return true; }, put: () => { if (crew.things.includes(c) && c.kind === 'table') c.spots.push(id); else layHome(p.tribe, id); } };
      const sl = Array.isArray(c.slots) ? c.slots.find(q => q && q[0] === id && q[1] > 0) : null;
      if (sl) return { x: c.x, y: c.y, take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; }, put: () => { if (crew.things.includes(c) && Array.isArray(c.slots)) c.slots.push([id, 1]); else layHome(p.tribe, id); } }; }
    return null;
  }
  const flintNear = p => toolNear(p, 'flint');
  function hostFlintAgain(fx, fy) {                               // an island rock was spent: another turns up in that camp (as data.js, flintAgain)
    const camps = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).filter(q => q.kind === 'camp').map(q => q.name), F0 = crew.flints || (crew.flints = {}), lying = n => (crew.ground || []).some(g => g.item === 'flintrock' && g.flint === n);
    const want = camps.filter(n => F0[n] != null && !lying(n)); if (!want.length || !G.survivorFlintSpot) return; const here = G.survivorCampOf ? G.survivorCampOf(fx, fy) : null, camp = here && want.includes(here) ? here : want[0];
    F0[camp] = (F0[camp] || 0) + 1; const at = G.survivorFlintSpot(camp, F0[camp], crew.flintSalt); if (at) (crew.ground = crew.ground || []).push({ map: 'world', x: at.x, y: at.y, item: 'flintrock', by: 'ISLAND', flint: camp });
  }
  /* ONLY FLINT LIGHTS A FIRE, FOR THEM TOO (Tom's rule of 2026-12-07; they lit one by rubbing sticks until now). The tribe's flint
     lights it and is kept. A flint rock lights one fire and is spent: one the host gave first, and for the island's own another turns up. */
  function botLight(p, f, t) { const pk = botPack(p.cast), FR = (G && G.SURVIVOR_FIRE) || { hours: 8, stick: 1 }, how = pk.flint > 0 ? 'flint' : pk.flintrock_g > 0 ? 'given' : pk.flintrock > 0 ? 'rock' : null; if (!how || !(f.wood > 0)) return false;
    if (how === 'given') pk.flintrock_g--; if (how === 'rock') pk.flintrock--; f.until = t + Math.min(FR.hours, f.wood * FR.stick) * 3600000; f.wood = 0; if (how === 'rock') hostFlintAgain(f.x, f.y); return true; }
  function botFind(p) {                                           // a flint rock lying within sight of where they stand is picked up and kept ("whoever stumbles on it holds on to it")
    const i = (crew.ground || []).findIndex(g => g.map === 'world' && (g.item === 'flintrock' || g.item === 'flintrock_g') && Math.max(Math.abs(g.x - p.x), Math.abs(g.y - p.y)) <= BRAIN.sight); if (i < 0) return false;
    const g = crew.ground.splice(i, 1)[0], pk = botPack(p.cast); pk[g.item] = (pk[g.item] || 0) + 1; return true; }
  /* WHAT THE TRIBE HAS PUT BY: food on a table or in a crate near camp. An open coconut is eaten; a whole one is opened first; a grub or a fish goes in the pot if it can. */
  const EATS = window.SURVIVOR_CATALOG.BOTS.eats, BOXCAP = c => (Array.isArray(c.cap) ? c.cap[0] : 4), TABLECAP = () => (((G && G.SURVIVOR_BUILDS) || {}).table || { spots: 12 }).spots;
  function foodNear(p) {
    for (const c of crew.things) { if (c.map !== 'world' || !nearHome(p, c) || botClaim['store' + c.id]) continue;
      if (c.kind === 'table') { const id = EATS.find(k => (c.spots || []).includes(k)); if (id) return { id: c.id, food: id, x: c.x, y: c.y, take: () => { const i = (c.spots || []).indexOf(id); if (i < 0) return false; c.spots.splice(i, 1); return true; } }; }
      if (c.kind === 'crate' && Array.isArray(c.slots)) { const sl = c.slots.find(q => q && EATS.includes(q[0]) && q[1] > 0); if (sl) return { id: c.id, food: sl[0], x: c.x, y: c.y, take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; } }; } }
    return null;
  }
  function storeNear(p, id) {                                     // somewhere of the tribe's with room for one more, while it holds fewer than BRAIN.larder of them: a table first, then a crate
    const have = c => c.kind === 'table' ? (c.spots || []).filter(k => k === id).length : (c.slots || []).filter(q => q && q[0] === id).reduce((a, q) => a + q[1], 0), near = crew.things.filter(c => c.map === 'world' && nearHome(p, c) && (c.kind === 'table' || (c.kind === 'crate' && Array.isArray(c.slots))));
    if (near.reduce((a, c) => a + have(c), 0) >= BRAIN.larder) return null;
    const t = near.find(c => c.kind === 'table' && (c.spots || (c.spots = [])).length < TABLECAP()); if (t) return { x: t.x, y: t.y, put: () => { if (!crew.things.includes(t) || t.spots.length >= TABLECAP()) return false; t.spots.push(id); return true; } };
    const b = near.find(c => c.kind === 'crate' && c.slots.length < BOXCAP(c)); if (b) return { x: b.x, y: b.y, put: () => { if (!crew.things.includes(b) || b.slots.length >= BOXCAP(b)) return false; b.slots.push([id, 1]); return true; } };
    return null;
  }
  /* RICE, AND THE POT (Tom, 2026-12-07: "Best case scenario, they would ration it. But there can also be the other side to that where
     they eat it, not like gorge on it, but they definitely are always using it as their coconut replacement"; and of tying which
     they are to the Tribe-minded dial: "Tie it to the dial"). By the game's own rules (data.js, fireUse): the pot sits on a burning
     fire; a portion of rice takes one canteen of water; alone at the fire the pot takes one thing; it cooks FOOD.rice.cook minutes,
     faster on a hotter fire; cooked rice fills the belly to 1.5. A computer player cooks ONE portion for itself and eats it from the
     pot. The tribe-minded (dial 2 or 3) do it only when there is nothing else to eat; the others before they would go to a palm. */
  function riceNear(p) { for (const c of crew.things) { if (c.map !== 'world' || !nearHome(p, c) || !Array.isArray(c.slots)) continue; const sl = c.slots.find(q => q && q[0] === 'rice' && q[1] > 0); if (sl) return { x: c.x, y: c.y, left: sl[1], take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; } }; } return null; }
  function cookPlan(p, now) {                                     // everything rice needs, or null: a burning fire of the tribe's with the pot free, the pot, rice, and water (in the canteen, or a well to fill it at)
    const f = crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now + 600000 && !c.batch && !(c.food && c.food.length) && !botClaim['pot' + c.id]); if (!f) return null;
    const pot = f.pot ? null : toolNear(p, 'pot'); if (!f.pot && !pot) return null; const rice = riceNear(p); if (!rice) return null;
    const W = botThirst(p.cast, now), well = W.can ? null : crew.things.filter(c => c.kind === 'well' && c.map === 'world' && nearHome(p, c, BRAIN.well)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0]; if (!W.can && !well) return null;
    return { f, pot, rice, well };
  }
  function botCook(p, plan, leave) {
    const f = plan.f, FD = ((G && G.SURVIVOR_FOOD) || {}).rice || { cooked: 1.5, cook: 5 }, SF = G.survivorFire, pk = botPack(p.cast), job = { kind: 'cook', claim: 'pot' + f.id, limit: 90000 };
    const eat = () => { const t = Date.now(); if (!crew.things.includes(f) || !f.batch || !(f.food || []).some(q => q.by === p.who)) return botHome(p); if (SF) SF.settle(f, t);
      if (!(f.until > t)) { f.batch = null; return botHome(p); }                                  // the fire went out under it: the rice waits in the pot, raw, for whoever lights it
      if (SF && !SF.done(f, t)) { job.stage = 'work'; job.until = tick + Math.max(60, Math.ceil(SF.left(f, t) / 1000 * 60) + 30); job.at = eat; return; }   // not done yet: they stand by it
      if (leave) { deedOf(p.cast, 'food'); quiet(); return botHome(p); }                          // the second portion: left in the pot, cooked, for whoever of the tribe is hungry next
      f.food = f.food.filter(q => q.by !== p.who); if (!f.food.length) f.batch = null; botAte(p, FD.cooked); deedOf(p.cast, 'food'); quiet();
      /* A LONE COOK STOCKPILES FOR THE TRIBE, ONLY SLOWER (the pot's rule of 2026-12-02; and Tom, 2026-12-07, of the tribe-minded cooking for everyone: "Tie it to the dial"): one more portion, one at a time, for the next one hungry. */
      if (((SEA.dialsOf(p.cast) || {}).tribe || 0) < 2) return botHome(p);
      delete botClaim[job.claim]; const more = cookPlan(p, Date.now()); if (!more) { botClaim[job.claim] = p.who; return botHome(p); }
      p.job = null; botCook(p, more, true); if (!p.job) { p.job = job; botHome(p); } };
    const atFire = () => { const t = Date.now(), W = botThirst(p.cast, t); if (!crew.things.includes(f) || !(f.until > t) || f.batch || (f.food && f.food.length) || !(pk.rice > 0) || !W.can) return botHome(p); if (SF) SF.settle(f, t);
      if (!f.pot) { if (!(pk.pot > 0)) return botHome(p); pk.pot = 0; p.tools = {}; f.pot = { loose: true }; }   // THE POT GOES ON THE FIRE AND STAYS THERE: that is its place
      pk.rice--; W.can = 0; f.food = [{ id: 'rice', by: p.who }]; f.batch = { need: FD.cook * 60000, done: 0, last: t }; quiet();
      job.stage = 'work'; job.until = tick + Math.max(60, Math.ceil((SF ? SF.left(f, t) : FD.cook * 60000) / 1000 * 60) + 30); job.at = eat; };
    const toFire = () => botLeg(p, job, [f.x, f.y], 'carry', BOTS.work / 2, atFire);
    const toPot = () => plan.pot ? botLeg(p, job, [plan.pot.x, plan.pot.y], 'go', BOTS.work / 2, () => { if (!plan.pot.take()) return botHome(p); pk.pot = 1; p.tools = { pot: 1 }; quiet(); toFire(); }) : toFire();
    const gotRice = () => { if (!(pk.rice > 0)) { if (!plan.rice.take()) return botHome(p); pk.rice = 1; } quiet(); toPot(); };   // (a portion still in hand from a cook that fell through is used first)
    if (plan.well) return botGo(p, job, [plan.well.x, plan.well.y], () => { botThirst(p.cast, Date.now()).can = 1; quiet(); botLeg(p, job, [plan.rice.x, plan.rice.y], 'go', BOTS.work / 2, gotRice); });
    return botGo(p, job, [plan.rice.x, plan.rice.y], gotRice);
  }
  /* WHAT THEY FIND, AS A PLAYER HAS IT (Tom, 2026-12-07: "computer players do everything a real player can"). Every number is Claude's.
     OPENING A COCONUT: "at once with the machete, or six bashes on a rock" (RULES, Food). They weigh the walk: the tribe's machete, if it
       is nearer than a rock and six bashes, is picked up, used where it lies and put straight back; else the nearest rock, six presses.
     A FIND IN THE POT: a grub or a fish is worth 1 raw and 2 cooked, three minutes in the pot. With the tribe's fire burning and its pot
       free they cook it, by the pot's rules (one place at the fire, the batch, the clock); with neither, they eat it raw.
     FISHING: only with the tribe's spear, which is won. Carried to the nearest shore, a shadow waited for (the game's own gap), three
       throws, a fish one time in BOTS.fishHit; the spear walked straight back; the fish cooked if it can be. */
  const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
  /* EFFICIENCY (Tom, 2026-12-07: "an order of operation for using tools and taking trips and utilizing their backpack"; "most efficient, and
     then slightly less ... and then a little bit less efficient. So it is always fine"). 3: the best order (the machete does all its cutting
     on the one trip). 2: as they have played until now. 1: plainer: they do not fetch the machete just to save time. (What each level
     does is Claude's first take.) An old season's computer players are 2. */
  const effOf = p => { const v = ((SEA && SEA.dialsOf ? SEA.dialsOf(p.cast) : {}) || {}).efficient; return v >= 1 ? Math.min(3, v) : 2; };   // (there is no 0: missing or 0 is the middle)
  function botOpen(p, job, then) {                                // one whole coconut from their pack, opened; then(true) when it is open
    const pk = botPack(p.cast); if (!(pk.coconut > 0)) return then(false);
    const open = () => { if (!(pk.coconut > 0)) return then(false); pk.coconut--; quiet(); then(true); };
    if (pk.machete > 0) return botLeg(p, job, [p.x, p.y], 'work', BOTS.press, () => { p.cast.bot.opened = 'machete'; open(); });
    const L = botLand(p) || { stones: [] }, here = [p.x, p.y], mach = toolNear(p, 'machete');
    let rock = null; (L.stones || []).forEach(q => { if (!rock || dist(here, q) < dist(here, rock)) rock = q; });
    const cR = rock ? dist(here, rock) * BOTS.tile + 6 * BOTS.press : 1e9, cM = mach ? dist(here, [mach.x, mach.y]) * BOTS.tile + BOTS.press : 1e9;
    if (effOf(p) >= 2 && cM < cR) return botLeg(p, job, [mach.x, mach.y], 'go', BOTS.press, () => { if (!mach.take()) return then(false); mach.put(); p.cast.bot.opened = 'machete'; open(); });   // used where it lies, and left there
    /* the nearest rock that can be walked up to: a rock at the water's edge may have no side to stand on (2026-12-07: the camp's
       rocks now lie 10 to 40 out, and the nearest was one of those), so a few are tried in turn */
    const near = (L.stones || []).slice().sort((a, b) => dist(here, a) - dist(here, b)).slice(0, 6); let k = 0;
    const tryRock = () => { const r = near[k++]; if (!r) { then(false); return true; } botLeg(p, job, r, 'go', 6 * BOTS.press, () => { p.cast.bot.opened = 'rock'; open(); }, tryRock); return true; };
    if (rock) return tryRock();
    then(false);
  }
  function findPlan(p, id, now) {                                 // the tribe's fire burning long enough, its pot free and on it or near: or null
    const FD = ((G && G.SURVIVOR_FOOD) || {})[id]; if (!FD || !FD.cooked) return null;
    const f = crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now + FD.cook * 60000 + 300000 && !c.batch && !(c.food && c.food.length) && !botClaim['pot' + c.id]); if (!f) return null;
    const pot = f.pot ? null : toolNear(p, 'pot'); if (!f.pot && !pot) return null; return { f, pot, FD };
  }
  function botCookFind(p, job, id) {                              // a find in their pack: into the pot if it can be, else eaten raw
    const pk = botPack(p.cast), raw = () => { if (pk[id] > 0) { pk[id]--; botAte(p, (((G && G.SURVIVOR_FOOD) || {})[id] || { raw: 1 }).raw); } quiet(); botHome(p); };
    if (!(pk[id] > 0)) return botHome(p); const pl = findPlan(p, id, Date.now()); if (!pl) return raw();
    const f = pl.f, SF = G.survivorFire; if (job.claim) delete botClaim[job.claim]; job.claim = 'pot' + f.id; botClaim[job.claim] = p.who; job.limit = 1e9;
    const eat = () => { const t = Date.now(); if (!crew.things.includes(f) || !f.batch || !(f.food || []).some(q => q.by === p.who)) return botHome(p); if (SF) SF.settle(f, t);
      if (!(f.until > t)) { f.batch = null; f.food = f.food.filter(q => q.by !== p.who); pk[id] = (pk[id] || 0) + 1; return raw(); }   // the fire died under it: taken out and eaten as it is
      if (SF && !SF.done(f, t)) { job.stage = 'work'; job.until = tick + Math.max(60, Math.ceil(SF.left(f, t) / 1000 * 60) + 30); job.at = eat; return; }
      f.food = f.food.filter(q => q.by !== p.who); if (!f.food.length) f.batch = null; botAte(p, pl.FD.cooked); quiet(); botHome(p); };
    const atFire = () => { const t = Date.now(); if (!crew.things.includes(f) || !(f.until > t) || f.batch || (f.food && f.food.length) || !(pk[id] > 0)) return raw(); if (SF) SF.settle(f, t);
      if (!f.pot) { if (!(pk.pot > 0)) return raw(); pk.pot = 0; p.tools = {}; f.pot = { loose: true }; }
      pk[id]--; f.food = [{ id, by: p.who }]; f.batch = { need: pl.FD.cook * 60000, done: 0, last: t }; quiet();
      job.stage = 'work'; job.until = tick + Math.max(60, Math.ceil((SF ? SF.left(f, t) : pl.FD.cook * 60000) / 1000 * 60) + 30); job.at = eat; };
    const toFire = () => botLeg(p, job, [f.x, f.y], 'carry', BOTS.work / 2, atFire);
    if (pl.pot) return botLeg(p, job, [pl.pot.x, pl.pot.y], 'go', BOTS.work / 2, () => { if (!pl.pot.take()) return raw(); pk.pot = 1; p.tools = { pot: 1 }; quiet(); toFire(); });
    toFire();
  }
  function fishPlan(p) {                                          // the tribe's spear, and the shore nearest it
    const spear = toolNear(p, 'fishgear'); if (!spear) return null; const L = botLand(p); if (!L || !L.shore || !L.shore.length) return null;
    const W = botWater(p, [spear.x, spear.y]); return W && W.shore ? { spear, shore: W.shore, W } : null;
  }
  function botFish(p, plan) {
    const pk = botPack(p.cast), FI = (G && G.SURVIVOR_FISH) || { gap: [60, 120] }, job = { kind: 'fish', limit: 1e9 }, spear = plan.spear; let tries = 0;
    const back = () => botLeg(p, job, [spear.x, spear.y], 'return', BOTS.work / 2, () => { if (pk.fishgear > 0) { pk.fishgear = 0; spear.put(); p.tools = {}; quiet(); } if (pk.fish > 0) return botCookFind(p, job, 'fish'); botHome(p); });   // THE SPEAR GOES STRAIGHT BACK
    const wait = () => { if (p.job !== job) return; const sea = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => SEA_T(tileOf('world', p.x + i, p.y + j))); if (sea) botFace(p, p.x + sea[0], p.y + sea[1]);
      job.stage = 'work'; job.until = tick + Math.round((FI.gap[0] + Math.random() * (FI.gap[1] - FI.gap[0])) * 60 * waterMult(plan.W)); job.at = () => { tries++;   // a shadow comes by: three throws at it
        if (Math.random() < BOTS.fishHit) { const sh = liveShoal(plan.W); if (sh) shoalOff(sh, 1); pk.fish = (pk.fish || 0) + 1; deedOf(p.cast, 'food'); quiet(); return back(); }
        if (tries >= BOTS.fishTries) return back(); wait(); }; };
    botGo(p, job, [spear.x, spear.y], () => { if (!spear.take()) return botHome(p); pk.fishgear = 1; p.tools = { fishgear: 1 }; quiet();
      if (p.x === plan.shore[0] && p.y === plan.shore[1]) return wait(); if (!routeTo(p, { x: plan.shore[0], y: plan.shore[1] })) {   /* THE SHOAL CANNOT BE WALKED TO (2026-12-09: a shoal lay off a shore nobody could reach, and they gave up fishing): open water, the nearest shore, instead */
        const W2 = plan.W && plan.W.shoal ? botWater(p, [p.x, p.y], true) : null; if (!W2 || !W2.shore) return back(); plan.W = W2; plan.shore = W2.shore;
        if (p.x === plan.shore[0] && p.y === plan.shore[1]) return wait(); if (!routeTo(p, { x: plan.shore[0], y: plan.shore[1] })) return back(); }
      job.stage = 'carry'; p.then = wait; });   // onto the shore itself, facing the sea
  }
  /* THE BAMBOO POLE THEY MAKE (Tom, 2026-12-09: "a worse version of a fishing pole"; "a built pole would be the slowest of them all").
     A tribe with no spear: the keen on food make one each (the pole job, in botScores) and fish with it. To the nearest shore, the float
     in, the game's own wait for a bite (long most times, short when lucky: catalog.js, TUNE.pole), a fish BOTS.poleHit of the time.
     One bite a trip. The pole is their own: it stays in their pack. */
  function botPoleFish(p) {
    const pk = botPack(p.cast), L = botLand(p), PL = window.SURVIVOR_CATALOG.TUNE.pole, job = { kind: 'polefish', limit: 1e9 }; if (!L || !L.shore || !L.shore.length) return false;
    const W = botWater(p, [p.x, p.y]); if (!W || !W.shore) return false; const shore = W.shore;
    const wait = () => { if (p.job !== job) return; const sea = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => SEA_T(tileOf('world', p.x + i, p.y + j))); if (sea) botFace(p, p.x + sea[0], p.y + sea[1]);
      const r = Math.random() < PL.luck ? PL.quick : PL.wait; job.stage = 'work'; job.until = tick + Math.round((r[0] + Math.random() * (r[1] - r[0])) * 60 * waterMult(W));
      job.at = () => { if (Math.random() < BOTS.poleHit) { const sh = liveShoal(W); if (sh) shoalOff(sh, 1); pk.fish = (pk.fish || 0) + 1; deedOf(p.cast, 'food'); quiet(); return botCookFind(p, job, 'fish'); } botHome(p); }; };
    botGo(p, job, shore, wait);
    if (p.job !== job && W.shoal) { const W2 = botWater(p, [p.x, p.y], true); if (W2 && W2.shore) { W.shore = W2.shore; W.shoal = null; botGo(p, job, W2.shore, wait); } }   // the shoal cannot be walked to: open water instead
    return true;
  }
  /* THE NET THEY MAKE (2026-12-09). Twine is gathered a trip at a time by those who already have a pole (the net job, in botScores),
     until there is enough (BOTS.netAt, the catalogue's price); then the net is made. To fish with it one of the tribe who is doing
     nothing is called to the shore: when both stand there the net is cast, if the camp's water has a cast left today (crew.nets, as
     the game counts it). The fish go to the two of them: the caster the bigger half. */
  /* THE SEA, AS THE GAME COUNTS IT (data.js, SHOALS): the shoals by a camp, where they lie and what is left in them; a fish taken. */
  const SHO = () => window.SURVIVOR_CATALOG.TUNE.shoal;
  const shoalQ = (camp, i, now) => { const e = Math.floor(Math.max(0, now - (crew.flintSalt || 0)) / (SHO().stay * 86400000 * GK())); let q = (crew.shoals || {})[camp + ':' + i] || [0, 0, 0, e]; if ((q[3] || 0) !== e) q = [q[0], 0, 0, e]; if (q[1] >= SHO().fish && now - q[2] >= SHO().back * 86400000 * GK()) return [q[0] + 1, 0, 0, e]; return q; };   // (they all move on every SHOAL.stay days: data.js, shoalNow)
  const botShoals = (p, now) => { if (!G || !G.survivorWater || !G.survivorShoalSpot) return []; const camp = G.survivorWater(p.home.x, p.home.y), out = []; for (let i = 0; i < SHO().n; i++) { const q = shoalQ(camp, i, now), at = G.survivorShoalSpot(camp, i, q[0] + (q[3] || 0) * 1000); if (at && q[1] < SHO().fish) out.push({ camp, i, x: at.x, y: at.y, left: SHO().fish - q[1] }); } return out; };
  const shoalOff = (s, n) => { const now = Date.now(), q = shoalQ(s.camp, s.i, now).slice(), m = Math.min(n, SHO().fish - q[1]); if (m <= 0) return 0; q[1] += m; if (q[1] >= SHO().fish) q[2] = now; (crew.shoals = crew.shoals || {})[s.camp + ':' + s.i] = q; return m; };
  /* where they fish: the shore beside the nearest shoal that has fish, if one can be stood beside; else the nearest shore, and open water */
  function botWater(p, from, open) { const L = botLand(p), now = Date.now(); if (!L || !L.shore || !L.shore.length) return null; const R = SHO().reach;
    let best = null; if (!open) botShoals(p, now).forEach(s => { L.shore.forEach(q => { if (Math.max(Math.abs(q[0] - s.x), Math.abs(q[1] - s.y)) > R) return; const d = dist(from, q); if (!best || d < best.d) best = { d, shore: q, shoal: s }; }); });
    if (best) return best; let shore = null; L.shore.forEach(q => { if (!shore || dist(from, q) < dist(from, shore)) shore = q; }); return { shore, shoal: null }; }
  const liveShoal = w => w && w.shoal && shoalQ(w.shoal.camp, w.shoal.i, Date.now())[1] < SHO().fish ? w.shoal : null;   // still fish in it, now
  const waterMult = w => liveShoal(w) ? SHO().fast : SHO().open;
  function botNetFish(p) {
    const pk = botPack(p.cast), L = botLand(p), NT = window.SURVIVOR_CATALOG.TUNE.net, job = { kind: 'netfish', limit: 1e9 }; if (!L || !L.shore || !L.shore.length) return false; const W = botWater(p, [p.x, p.y]); if (!W || !W.shoal) return false;   // a net is cast only on a shoal
    const mate = people.find(q => q !== p && isBot(q) && q.seen && q.tribe === p.tribe && !q.job && !(q.cast.bot && q.cast.bot.off)); if (!mate) return false;
    const shore = W.shore;
    const mjob = { kind: 'nethelp', limit: 1e9 }; botGo(mate, mjob, shore, () => { mjob.stage = 'work'; mjob.until = tick + 36000; mjob.at = () => botHome(mate); });
    const cast = () => { if (p.job !== job) return; job.stage = 'work'; job.until = tick + NT.work * BOTS.press; job.at = () => {
        const near = mate.job === mjob && Math.max(Math.abs(mate.x - p.x), Math.abs(mate.y - p.y)) <= NT.near + 1;
        if (!near) { if ((job.tries = (job.tries || 0) + 1) < 40 && mate.job === mjob) { job.until = tick + 120; return; } if (mate.job === mjob) botHome(mate); return botHome(p); }   // they wait for the other to come
        const sh = liveShoal(W); if (!sh) { botHome(mate); return botHome(p); }
        const n = shoalOff(sh, NT.fish[0] + Math.floor(Math.random() * (NT.fish[1] - NT.fish[0] + 1))), mine = Math.ceil(n / 2), mp = botPack(mate.cast);
        pk.fish = (pk.fish || 0) + mine; mp.fish = (mp.fish || 0) + (n - mine); deedOf(p.cast, 'food'); quiet();
        botHome(mate); botCookFind(p, job, 'fish'); }; };
    botGo(p, job, shore, cast); return true;
  }
  const twineAt = (q, now) => { const TW = window.SURVIVOR_CATALOG.VIEWS.TWINE(), o = (crew.vau || {})[q[0] + ',' + q[1]] || [0, 0]; return TW.each - GROW(o[0], o[1], TW.each, TW.gaps, now)[0]; };   // strips of bark on a beach hibiscus, as the game counts them (data.js, vauNow)
  const twineCut = (q, now) => { const TW = window.SURVIVOR_CATALOG.VIEWS.TWINE(), k = q[0] + ',' + q[1], o = (crew.vau = crew.vau || {})[k] || [0, 0], r = GROW(o[0], o[1], TW.each, TW.gaps, now); if (TW.each - r[0] < 1) return false; crew.vau[k] = window.SURVIVOR_CATALOG.take(r[0], r[1], now); return true; };
  const GROW = (taken, since, each, gaps, now) => window.SURVIVOR_CATALOG.grow(taken, since, each, gaps, now, 86400000 * GK());   // the one regrowth rule (catalog.js): the same sum the game does
  /* A PALM'S FRONDS, as the game counts them (data.js, palmNow): three, one back every FROND.regrow hours; the last one kills it. */
  function palmF0(k, now) { const FR = (G && G.SURVIVOR_FROND) || { each: 3, regrow: 48 }, q = ((crew.palms || {})[k] || [0, 0]).slice(); q[2] = q[2] || 0; q[3] = q[3] || 0; q[4] = q[4] || 0;
    if (!q[4]) { const r = GROW(q[2], q[3], FR.each, FR.gaps || [FR.regrow / 24], now); q[2] = r[0]; q[3] = r[1]; } return q; }
  const frondsOf = (k, now) => { const q = palmF0(k, now); return q[4] ? 0 : ((G && G.SURVIVOR_FROND) || { each: 3 }).each - q[2]; };
  /* a screw pine's leaves, as the game counts them (data.js, LEAF): the mat is woven from them since 2026-12-08 */
  function pineF0(k, now) { const LF = (G && G.SURVIVOR_LEAF) || { each: 3, regrow: 48 }, q = ((crew.pines || {})[k] || [0, 0]).slice(); q[0] = q[0] || 0; q[1] = q[1] || 0;
    const r = GROW(q[0], q[1], LF.each, LF.gaps || [LF.regrow / 24], now); q[0] = r[0]; q[1] = r[1]; return q; }
  const leavesOf = (k, now) => ((G && G.SURVIVOR_LEAF) || { each: 3 }).each - pineF0(k, now)[0];
  function cutLeaf(k, now) { const q = pineF0(k, now); if (leavesOf(k, now) < 1) return false; q[0]++; if (!q[1]) q[1] = now; (crew.pines = crew.pines || {})[k] = q; return true; }
  function cutFrond(k, now) { const q = palmF0(k, now); if (frondsOf(k, now) < 2) return false; q[2]++; if (!q[3]) q[3] = now; (crew.palms = crew.palms || {})[k] = q; return true; }   // never the last ("not destroying things")
  /* WHERE THE NEXT TRAIL TORCH GOES: the working area (BOTS.reach of home, inside the camp) on an even lattice, the nearest point to home
     that no fire or torch of the camp already lights. The lattice step is what makes circles of the light's reach just meet. */
  function torchSpot(p) {
    const r = ((G && G.SURVIVOR_LIGHT) || { r: 8 }).r, step = Math.round((r + 0.5) * 1.6), row = Math.round(step * 0.87), camp = G.survivorCampOf ? G.survivorCampOf(p.home.x, p.home.y) : null;
    const lights = crew.things.filter(c => c.kind === 'firepit' && c.map === 'world' && nearHome(p, c, BOTS.reach + r)).map(c => [c.x, c.y]).concat((crew.ground || []).filter(g => g.map === 'world' && (g.item === 'ttorch' || g.item === 'ttorch_l') && nearHome(p, g, BOTS.reach + r)).map(g => [g.x, g.y]));
    const free = (x, y) => { const t = tileOf('world', x, y); return (t === 's' || t === 'g') && walkable(x, y) && !thingAt('world', x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !people.some(q => q.home && q.home.x === x && q.home.y === y); };
    let best = null, bd = 1e9;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const cx = p.home.x + i * step + (j & 1 ? Math.round(step / 2) : 0), cy = p.home.y + j * row; if (Math.max(Math.abs(cx - p.home.x), Math.abs(cy - p.home.y)) > BOTS.reach) continue;
      const at = nearest(cx, cy, free, 3); if (!at || (camp && G.survivorCampOf(at.x, at.y) !== camp) || botClaim['torch' + at.x + ',' + at.y]) continue;
      if (lights.some(q => Math.hypot(q[0] - at.x, q[1] - at.y) < step * 0.8)) continue; const d = Math.hypot(at.x - p.home.x, at.y - p.home.y); if (d < bd) { bd = d; best = at; } }
    return best;
  }
  function botLeg(p, job, to, stage, work, at, stuck) {           // a later leg of a job: walk to beside a tile, work there, then "at"
    const there = () => { if (p.job !== job) return; botFace(p, to[0], to[1]); job.stage = 'work'; job.until = tick + work; job.at = at; };
    if (Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]) <= 1) return there(); if (!routeTo(p, { x: to[0], y: to[1] })) { if (stuck && stuck() === true) return; return botDone(p); }   // (stuck may try another way: true keeps the job)
    job.stage = stage; p.then = there;
  }
  function botDone(p) { botToolsBack(p); const j = p.job; if (j && j.claim) delete botClaim[j.claim]; p.job = null; p.botWait = (120 + Math.random() * 900) * lazyOf(p); }
  function botHome(p) {                                           // back to camp, then free to wander: wander keeps to a few steps of home
    const j = p.job; const to = nearest(p.home.x + Math.round(Math.random() * 6 - 3), p.home.y + Math.round(Math.random() * 6 - 3), walkable, 6) || p.home;
    if (Math.max(Math.abs(p.x - p.home.x), Math.abs(p.y - p.home.y)) <= 6 || !routeTo(p, to)) return botDone(p);
    j.stage = 'home'; p.then = () => { if (p.job === j) botDone(p); };
  }
  function botGo(p, job, to, at) {                                // set off for a tile; "at" runs when they stand beside it
    job.t0 = tick; if (job.claim) botClaim[job.claim] = p.who; p.job = job; p.last = null;
    const there = () => { if (p.job !== job) return; botFace(p, to[0], to[1]); job.stage = 'work'; job.until = tick + (job.work || BOTS.work); job.at = at; };
    if (Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]) <= 1) return there();
    if (!routeTo(p, { x: to[0], y: to[1] })) return botDone(p);
    job.stage = 'go'; p.then = there;
  }
  /* THE BRAIN: NEEDS AND SCORES (Tom, 2026-12-07: "Yes, let's go with that"; "The brain. Go with the brain"). Every job a computer
     player could do gets a NEED (how much it is called for right now) and is weighed by that player's DIAL for it (0 never, 1
     ordinary, 3 above all). A job is worth doing when need x dial reaches 1. Of those worth doing they take the highest, after two
     nudges: STUBBORN leans to the job they did last, FICKLE adds chance. LAZY stretches the wait between jobs. TRIBE-MINDED weighs
     the jobs that serve the camp (the fire, building). Every number here is Claude's, to be turned.
       food     the belly is empty, and their own time to get round to it has come (as before: about two meals a day)
       fire     the tribe's fire is low: sticks from the trees, onto the fire
       build    "the computer players should build if they feel inclined to": a site of the tribe's that still wants bamboo, or the
                next thing the camp lacks (a firewood rack, a torch stand, a table: one of each). Built by the beach they landed
                on, never out in the jungle (Tom: "so that we don't end up with tables out in no man's land")
       water    thirsty, with an empty canteen: a walk to the camp's well
       explore  a walk out past the camp and back
       company  a walk to a tribemate, to stand with them a while
       rest     a long sit at camp
     What each does is counted on their cast line (deeds), for the votes (botPick, below). */
  const BRAIN = window.SURVIVOR_CATALOG.BOTS.brain;               // (catalog.js, BOTS.brain)
  const deedOf = (c, k, n) => { const d = c.deeds || (c.deeds = {}); d[k] = (d[k] || 0) + (n || 1); };
  /* THEIR THIRST IS THE GAME'S OWN (Tom, 2026-12-07: "I want computer players to simulate every mechanic that is available for real
     players. And that should be a rule"). The same drain, the same levels, the same points an hour (data.js, thirst()), kept with
     the cast (cast.bot.w). Each has a canteen, empty at first (w.can: 1 when it is full). A full canteen is one drink, anywhere;
     it is filled at the camp's well. At the well they do what a player who knows the game does: drink, and leave with it full. */
  const lvlOfW = v => Math.max(0, Math.min(3, Math.ceil(v * 3 - 1e-9)));
  function botThirst(c, now) {
    const TH = (G && G.SURVIVOR_THIRST) || { hours: 6, pts: [0, 0.1, 0.2, 0.3] }, t = now || Date.now(), B = c.bot || (c.bot = { v: 0, t, fed: 0 }), W = B.w || (B.w = { v: 0, t, fed: 0, can: 0 });
    let h = Math.max(0, (t - W.t) / 3600000); W.t = t;
    while (h > 0 && W.v > 0) { const lvl = lvlOfW(W.v), edge = (lvl - 1) / 3, tEdge = (W.v - edge) * TH.hours, d = Math.min(h, tEdge); W.fed += TH.pts[lvl] * d; W.v = d >= tEdge ? edge : W.v - d / TH.hours; h -= d; }
    return W;
  }
  const botFed = p => { botAte(p, 1); deedOf(p.cast, 'food'); };   // a meal they found themselves: eaten, and counted
  const sinceOf = (B, k, now, span) => { const A = B.at || (B.at = {}); if (A[k] == null) A[k] = now - Math.random() * span * 3600000; return (now - A[k]) / 3600000; };   // hours since they last did it (the first time: somewhere along the way)
  /* STICKS ARE COUNTED FOR THE COMPUTER PLAYERS TOO (2026-12-08): they took an armful from one tree, any tree, without end. Now a tree must be
     a firewood tree with a stick under it, and an armful comes off that tree and the firewood trees nearest it (they walk to the one;
     the grove round it is gathered in the same stop). */
  const stickKey = q => ['world', [q[0], q[1]].join(',')].join(String.fromCharCode(58));   // the game's key for a tree (data.js, treeKey)
  const stickN = q => { const FR = (G && G.SURVIVOR_FIRE) || { perTree: 2, gaps: [4, 2] }, o = (crew.sticks || {})[stickKey(q)] || [0, 0], off = G && G.islandWood && !G.islandWood(q[0], q[1]); if (off) return 0; return FR.perTree - GROW(o[0], o[1], FR.perTree, FR.gaps, Date.now())[0]; }, stickTree = q => stickN(q) > 0;   // (from the host's own list, as the palms and the bamboo)
  function botSticks(p, tree, want) { const L = botLand(p), now = Date.now(), FR = (G && G.SURVIVOR_FIRE) || { perTree: 2, gaps: [4, 2] }; let got = 0; if (!L || !tree) return want;
    L.trees.map(q => [Math.abs(q[0] - tree[0]) + Math.abs(q[1] - tree[1]), q]).filter(q => q[0] <= 24).sort((a, b) => a[0] - b[0]).some(([, q]) => { const k = stickKey(q);
      while (got < want && stickN(q) > 0) { const o = (crew.sticks = crew.sticks || {})[k] || [0, 0], r = GROW(o[0], o[1], FR.perTree, FR.gaps, now); crew.sticks[k] = window.SURVIVOR_CATALOG.take(r[0], r[1], now); got++; }
      return got >= want; });
    return got; }
  const canesAt = (k, now) => { const BM = (G && G.SURVIVOR_BAMBOO) || { each: 6, regrow: 2 }, q = ((crew.bamboo || {})[k] || [0, 0]).slice(); { const r = GROW(q[0], q[1], BM.each, BM.gaps || [BM.regrow / 24], now); q[0] = r[0]; q[1] = r[1]; } return { q, left: BM.each - q[0] }; };   // a bamboo stand, as the game counts it (data.js, standNow)
  const nearHome = (p, c, r) => Math.max(Math.abs(c.x - p.home.x), Math.abs(c.y - p.home.y)) <= (r || BOTS.reach);
  const siteWants = c => { const n = typeof c.need === 'number' ? { bamboo: c.need } : (c.need || {}), g = typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {}); return Math.max(0, (n.bamboo || 0) - (g.bamboo || 0)); };
  const botSite = p => crew.things.find(c => c.kind === 'site' && c.map === 'world' && nearHome(p, c) && siteWants(c) > 0 && !botClaim['site' + c.id]) || null;
  const botNext = p => BRAIN.want.find(id => !crew.things.some(c => c.map === 'world' && nearHome(p, c) && (c.kind === id || (c.kind === 'site' && c.makes === id)))) || null;
  function botSpot(p) {                                           // where to build: open sand or grass by the landing, a step clear of everything else
    const clear = (x, y) => { const t = tileOf('world', x, y); if (!(t === 's' || t === 'g') || !walkable(x, y)) return false; if (Math.max(Math.abs(x - p.home.x), Math.abs(y - p.home.y)) < 2) return false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (thingAt('world', x + i, y + j)) return false; const u = tileOf('world', x + i, y + j); if (u === 'p') return false; }
      return !people.some(q => q.home && q.home.x === x && q.home.y === y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y); };
    return nearest(p.home.x, p.home.y, clear, BRAIN.near);
  }
  function botScores(p, now) {
    const mode = botsMode(), B = botBelly(p.cast, now), D = (SEA && SEA.dialsOf) ? SEA.dialsOf(p.cast) : { food: 1, fire: 1, lazy: 1, tribe: 1 }, out = [];
    const dial = k => D[k] == null ? 0 : D[k], tilt = 0.5 + 0.5 * (D.tribe == null ? 1 : D.tribe), island = mode === 'island';
    const add = (kind, need, w, go) => { if (need > 0 && w > 0) out.push({ kind, need: Math.round(need * 100) / 100, score: Math.round(need * w * 100) / 100, go }); };
    const L = island ? (botLand(p) || { palms: [], trees: [], canes: [], rocks: [] }) : null, A = B.at || (B.at = {}), pk0 = botPack(p.cast);
    /* food */
    const eatAt = dial('food') >= 3 ? 1 : BOTS.eatAt, lazy = BOTS.lazy * [0.25, 1, 1.75, 2.5][Math.max(0, Math.min(3, Math.round(dial('lazy'))))];
    if (dial('food') > 0 && p.belly <= eatAt && B.next == null) B.next = now + Math.random() * lazy * 3600000;   // empty: they get round to it in their own time
    add('food', dial('food') > 0 && p.belly <= eatAt && now >= B.next ? 10 : 0,   /* an empty belly comes before everything else */ Math.max(1, dial('food')), () => {
      if (mode === 'free') { p.job = { kind: 'eat', stage: 'work', until: tick + BOTS.work, at: () => { botFed(p); quiet(); botDone(p); } }; return; }
      const mine = EATS.find(k => pk0[k] > 0);                   // FROM THEIR OWN BACKPACK FIRST, then what the tribe has put by, then the island
      if (mine) { const job = { kind: 'eat', limit: 1e9 }; return botGo(p, job, [p.x, p.y], () => {
        if (mine === 'coconut') return botOpen(p, job, ok => { if (ok) botAte(p, 1); quiet(); botHome(p); });   // a whole one is opened first
        if (mine === 'coconut_o') { pk0[mine]--; botAte(p, 1); quiet(); return botHome(p); }
        botCookFind(p, job, mine); }); }   // a grub or a fish: into the pot if it can be
      const SF0 = G.survivorFire, hot = SF0 ? crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && c.batch && c.food && c.food.length && SF0.done(c, now) && !botClaim['pot' + c.id]) : null;
      if (hot) return botGo(p, { kind: 'serve', claim: 'pot' + hot.id }, [hot.x, hot.y], () => { const t = Date.now(), FD = (G && G.SURVIVOR_FOOD) || {}; if (hot.batch && hot.food && hot.food.length && SF0.done(hot, t)) { const q = hot.food.shift(); if (!hot.food.length) hot.batch = null; botAte(p, (FD[q.id] || {}).cooked || 1); } quiet(); botHome(p); });   // cooked food waiting in the tribe's pot: "Anyone at the fire can take cooked food out"
      const lean = (D.tribe == null ? 1 : D.tribe) < 2, plan = cookPlan(p, now); if (lean && plan) return botCook(p, plan);   // rice as their everyday food
      const put = foodNear(p); if (put) return botGo(p, { kind: 'larder', claim: 'store' + put.id, limit: 1e9 }, [put.x, put.y], () => { const job = p.job; if (!put.take()) return botHome(p);
        pk0[put.food] = (pk0[put.food] || 0) + 1; quiet();
        if (put.food === 'coconut') return botOpen(p, job, ok => { if (ok) botAte(p, 1); quiet(); botHome(p); });
        if (put.food === 'coconut_o') { pk0.coconut_o--; botAte(p, 1); quiet(); return botHome(p); }
        botCookFind(p, job, put.food); });
      const day = dayKey(), palm = nearestOf(p, L.palms, q => palmHas(q[0], q[1], now)), rock = nearestOf(p, L.rocks, q => (crew.rocks || {})[q[0] + ',' + q[1]] !== day);
      /* A COCONUT ON A PALM IS A SURE MEAL; A ROCK IS A GAMBLE (2026-12-09, from the test season: a tribe whose rocks lay nearer than its palms
         turned rocks all season, mostly for damp sand, and went hungry with 30 coconuts on its palms). So the walk to a rock is weighed by its odds:
         of a camp's rocks, so many hide a grub (catalog.js, RESOURCES.rock). */
      const RK0 = window.SURVIVOR_CATALOG.RESOURCES.rock, odds = Math.max(0.05, RK0.gives.grub.aDay / RK0.camp.n);
      const d = q => q ? Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y) : 1e9, pick = !rock || (palm && d(palm) <= d(rock) / odds) ? (palm || rock) : rock;
      const fp = fishPlan(p); if (fp && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt)) return botFish(p, fp);
      if (!fp && pk0.net > 0 && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt) && botNetFish(p)) return;   // the net they made, and someone to cast it with
      if (!fp && pk0.pole > 0 && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt) && botPoleFish(p)) return;   // no spear: the pole they made   // the tribe's spear: the keen always fish, the rest now and then
      if (pick && pick === palm) return botGo(p, { kind: 'palm', claim: palm[0] + ',' + palm[1], limit: 1e9 }, palm, () => {
        const k = palm[0] + ',' + palm[1], q = (crew.palms = crew.palms || {})[k] || [0, 0]; if (!palmHas(palm[0], palm[1], Date.now())) return botHome(p);
        const PM = (G && G.SURVIVOR_PALM) || { each: 1, gaps: [8] }, nut = k => { const t = Date.now(), o = (crew.palms[k] || [0, 0]).slice(), r = GROW(o[0], o[1], PM.each, palmGapsAt(+k.split(',')[0], +k.split(',')[1], PM), t), u = window.SURVIVOR_CATALOG.take(r[0], r[1], t); o[0] = u[0]; o[1] = u[1]; crew.palms[k] = o; };   // one coconut off a palm, by the one regrowth rule
        nut(k); pk0.coconut = (pk0.coconut || 0) + 1; deedOf(p.cast, 'food'); quiet();   // into the pack, whole: it has to be opened
        /* ONE MORE FOR LATER, if the palm has it (Tom, 2026-12-07, the Tribe-minded dial: high, "food goes in the sack or on the table, for everyone"; low, "it keeps more in its own backpack and eats from that first"). */
        const share = (D.tribe == null ? 1 : D.tribe) >= 2, st = share ? storeNear(p, 'coconut') : null, job = p.job;
        /* (a palm holds one coconut now, so the second comes off the nearest other palm of the grove, within a short walk, in the same stop) */
        const palm2 = nearestOf({ x: palm[0], y: palm[1] }, L.palms, q => palmHas(q[0], q[1], Date.now()) && Math.abs(q[0] - palm[0]) + Math.abs(q[1] - palm[1]) <= 24), more = !!palm2 && (share ? !!st : (pk0.coconut || 0) - 1 < BRAIN.keep);
        if (more) { nut(palm2[0] + ',' + palm2[1]); pk0.coconut++; deedOf(p.cast, 'food'); quiet(); }
        botOpen(p, job, ok => { if (ok) botAte(p, 1); quiet();          // the first one opened and eaten; the second stays whole
          if (!more || !share) return botHome(p);
          botLeg(p, job, [st.x, st.y], 'carry', BOTS.work / 2, () => { if (pk0.coconut > 0 && st.put()) pk0.coconut--; quiet(); botHome(p); }); }); });
      if (pick) return botGo(p, { kind: 'rock', claim: rock[0] + ',' + rock[1], limit: 1e9 }, rock, () => {
        const k = rock[0] + ',' + rock[1]; (crew.rocks = crew.rocks || {})[k] = dayKey(); if (!(G.survivorGrubToday && G.survivorGrubToday(rock[0], rock[1]))) { quiet(); return botHome(p); }   // a grub, or damp sand: they cannot know which
        pk0.grub = (pk0.grub || 0) + 1; deedOf(p.cast, 'food'); quiet(); botCookFind(p, p.job, 'grub'); });   // a grub: cooked if the fire and the pot allow
      if (plan) return botCook(p, plan);                         // nothing to be found: now the rice (rationed)
    });
    if (!island) return out;                                     // "Eat for free": the island is left alone
    /* fire */
    /* WHOEVER HOLDS THE FLINT ROCK LIGHTS THE FIRE (2026-12-09, from the test season: anyone who stumbles on the rock keeps it, and a player
       who does not tend fires kept it in the backpack all season while the tribe's pit stood cold with wood beside it; two tribes of three had
       no fire for 26 days). With the rock in the pack and the tribe's pit cold, they see to the fire as an ordinary player would. */
    const pk = botPack(p.cast), rockIn = (pk.flintrock || 0) + (pk.flintrock_g || 0) > 0;
    const fireD = rockIn && dial('fire') < 1 && crew.things.some(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && !(c.until > now)) ? 1 : dial('fire');
    const f = fireD > 0 ? botFire(p, fireD >= 3 ? 2 : BOTS.woodAt) : null, cold = !!f && !(f.until > now);
    const src = cold && !rockIn ? flintNear(p) : null, canLight = !cold || rockIn || !!src;
    add('fire', !f ? 0 : cold && rockIn ? 3 : canLight ? 1 : ((f.wood || 0) < BOTS.carry ? 1 : 0), fireD * tilt, () => { const tree = nearestOf(p, L.trees, stickTree) || (crew.things.some(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && c.wood > 0) ? [p.x, p.y] : null); if (!tree) return;   // (no flint anywhere: the sticks are laid once, ready, and the pit waits)
      const job = { kind: 'wood', claim: 'fire' + f.id, limit: 21600 };
      const back = () => { const S0 = job.src; if (!S0 || !(pk.flint > 0)) return botHome(p);          // THE FLINT GOES BACK WHERE IT WAS (Tom: "Just use it and then go put it back")
        botLeg(p, job, [S0.x, S0.y], 'return', BOTS.work / 2, () => { pk.flint = 0; S0.put(); p.tools = {}; quiet(); botHome(p); }); };
      const atFire = () => { const t = Date.now(), FR = (G && G.SURVIVOR_FIRE) || { hours: 8, stick: 1 }, H = 3600000, SF = G.survivorFire; if (SF) SF.settle(f, t);
        if (f.until > t) f.until = Math.min(t + FR.hours * H, f.until + job.sticks * FR.stick * H);   // onto a burning fire
        else { f.wood = Math.min(FR.hours / FR.stick, (f.wood || 0) + job.sticks); botLight(p, f, t); }   // into a cold pit, and lit if they carry a flint or a flint rock
        deedOf(p.cast, 'fire', job.sticks); quiet(); back(); };
      const toFire = () => { job.sticks = job.had || botSticks(p, tree, BOTS.carry); if (job.sticks < 1) return botHome(p); botClaim[job.claim] = p.who; botLeg(p, job, [f.x, f.y], 'carry', BOTS.work, atFire, () => { botSkip['fire' + f.id] = tick + 36000; }); };
      const toTree = () => botLeg(p, job, tree, 'go', BOTS.work, toFire);
      const rack = crew.things.find(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && c.wood > 0);
      if (rack && !src) return botGo(p, job, [rack.x, rack.y], () => { const n = Math.min(BOTS.carry, rack.wood || 0); if (n < 1) return botHome(p); rack.wood -= n; job.had = n; quiet(); toFire(); });   // the tribe's firewood rack first: that is what it is for
      if (!src) return botGo(p, job, tree, toFire);
      return botGo(p, job, [src.x, src.y], () => { if (src.take()) { pk.flint = 1; job.src = src; p.tools = { flint: 1 }; quiet(); } toTree(); }); });   // the tribe's flint first, from wherever it lies; then the wood
    /* stock: firewood onto the tribe's rack (Tom, 2026-12-07: the tribe-minded put "firewood on the rack ... for everyone"). The emptier the rack, the more it calls; the Tribe-minded dial is the weight: at 1 only an empty rack, at 2 under half, at 3 under two thirds, at 0 never. */
    const RK = ((G && G.SURVIVOR_BUILDS) || {}).woodrack || { holds: 16 }, lowRack = (D.tribe || 0) > 0 ? crew.things.find(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && (c.wood || 0) < RK.holds && !botClaim['rack' + c.id]) : null;
    add('stock', lowRack ? 1 - (lowRack.wood || 0) / RK.holds : 0, D.tribe || 0, () => { const tree = nearestOf(p, L.trees, stickTree); if (!tree) return;
      const job = { kind: 'stock', claim: 'rack' + lowRack.id, limit: 14400 };
      return botGo(p, job, tree, () => { job.got = botSticks(p, tree, BOTS.carry); if (job.got < 1) return botHome(p); botClaim[job.claim] = p.who; botLeg(p, job, [lowRack.x, lowRack.y], 'carry', BOTS.work / 2, () => { if (crew.things.includes(lowRack)) { const n = Math.min(job.got || 0, RK.holds - (lowRack.wood || 0)); lowRack.wood = (lowRack.wood || 0) + n; deedOf(p.cast, 'fire', n); } quiet(); botHome(p); }); }); });
    /* trail torches (Tom, 2026-12-07). "It would just be your working area that you light": about 15 torches light the 36 tiles round the
       beach, "two or three each" for a tribe of six, so each computer player makes its share (3 with the Building dial at 3, else 2) and
       stops. Spaced evenly; none past the working area; none along the well trail ("already marked by being a trail"). By the game's own
       steps: the tribe's machete fetched, one frond cut and the machete walked straight back, one cane, the torch built where it will
       stand, then lit at the camp fire if it burns. FRONDS, by the Tribe-minded dial ("Yes, tie it to tribe minded"): at 2 or 3 they
       cut only from a palm with all three and take one; at 0 or 1 they will take a palm down to one. Never the last. */
    const TB = B.torches || 0, share = dial('build') >= 3 ? 3 : dial('build') > 0 ? 2 : 0, mach = TB < share ? toolNear(p, 'machete') : null, spot = mach ? torchSpot(p) : null;
    const frondOk = q => { const f = frondsOf(q[0] + ',' + q[1], now); return (D.tribe == null ? 1 : D.tribe) >= 2 ? f >= 3 : f >= 2; }, palmF = spot ? nearestOf(p, L.palms, frondOk) : null, caneT = palmF ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left > 0) : null;
    add('torch', caneT ? 0.8 : 0, dial('build') * tilt, () => { const job = { kind: 'torch', claim: 'torch' + spot.x + ',' + spot.y, limit: 36000 }, pk1 = botPack(p.cast);
      const light = () => { const f1 = crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && c.until > Date.now()), g = (crew.ground || []).find(q => q.map === 'world' && q.x === spot.x && q.y === spot.y && q.item === 'ttorch'); if (!f1 || !g) return botHome(p);
        crew.ground.splice(crew.ground.indexOf(g), 1); pk1.ttorch = 1; quiet();                      // picked up again, carried to the fire, lit, carried back and planted
        botLeg(p, job, [f1.x, f1.y], 'carry', BOTS.work / 2, () => { if (f1.until > Date.now()) { pk1.ttorch = 0; pk1.ttorch_l = 1; } botLeg(p, job, [spot.x, spot.y], 'carry', BOTS.work / 2, () => { const it = pk1.ttorch_l > 0 ? 'ttorch_l' : 'ttorch'; pk1.ttorch = 0; pk1.ttorch_l = 0; crew.ground.push({ map: 'world', x: spot.x, y: spot.y, item: it, by: p.who }); quiet(); botHome(p); }); }); };
      const plant = () => { if (!(pk1.frond > 0) || !(pk1.bamboo > 0) || thingAt('world', spot.x, spot.y) || (crew.ground || []).some(q => q.map === 'world' && q.x === spot.x && q.y === spot.y)) return botHome(p);
        pk1.frond--; pk1.bamboo--; (crew.ground = crew.ground || []).push({ map: 'world', x: spot.x, y: spot.y, item: 'ttorch', by: p.who }); B.torches = TB + 1; deedOf(p.cast, 'build', 2); quiet(); light(); };
      const toSpot = () => botLeg(p, job, [spot.x, spot.y], 'carry', BOTS.work, plant);
      /* the cane is cut by hand: the machete has already gone back (five presses, as a player) */
      const toCane = () => botLeg(p, job, caneT, 'go', 5 * BOTS.press, () => { const k = caneT[0] + ',' + caneT[1], t = Date.now(), st = canesAt(k, t); if (st.left < 1) return botHome(p); st.q[0]++; if (!st.q[1]) st.q[1] = t; (crew.bamboo = crew.bamboo || {})[k] = st.q; pk1.bamboo = (pk1.bamboo || 0) + 1; quiet(); toSpot(); });
      const back = () => botLeg(p, job, [mach.x, mach.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; mach.put(); p.tools = {}; quiet(); } pk1.frond > 0 ? toCane() : botHome(p); });   // THE MACHETE GOES STRAIGHT BACK ("Just use it and then go put it back")
      /* EFFICIENCY 3: the machete does all its cutting on the one trip (Tom, 2026-12-07: "whoever holds it does all their cutting on that trip"): the frond, then the cane in one press, then it goes back */
      const caneM = () => botLeg(p, job, caneT, 'go', BOTS.press, () => { const k = caneT[0] + ',' + caneT[1], t = Date.now(), st = canesAt(k, t); if (st.left >= 1 && pk1.machete > 0) { st.q[0]++; if (!st.q[1]) st.q[1] = t; (crew.bamboo = crew.bamboo || {})[k] = st.q; pk1.bamboo = (pk1.bamboo || 0) + 1; quiet(); }
        botLeg(p, job, [mach.x, mach.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; mach.put(); p.tools = {}; quiet(); } if (!(pk1.frond > 0)) return botHome(p); pk1.bamboo > 0 ? toSpot() : toCane(); }); });
      const toPalm = () => botLeg(p, job, palmF, 'go', BOTS.work, () => { if (pk1.machete > 0 && frondOk(palmF)) { cutFrond(palmF[0] + ',' + palmF[1], Date.now()); pk1.frond = (pk1.frond || 0) + 1; quiet(); } effOf(p) >= 3 && pk1.frond > 0 ? caneM() : back(); });
      return botGo(p, job, [mach.x, mach.y], () => { if (!mach.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; quiet(); toPalm(); }); });
    /* an unlit torch of the camp's, and the fire burning: someone who cares for building or for fire lights it */
    const dim = (dial('build') > 0 || dial('fire') > 0) ? (crew.ground || []).find(q => q.map === 'world' && q.item === 'ttorch' && nearHome(p, q) && !botClaim['torch' + q.x + ',' + q.y]) : null, hot1 = dim ? crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now) : null;
    add('relight', hot1 ? 0.6 : 0, Math.max(dial('build'), dial('fire')) * tilt, () => { const job = { kind: 'relight', claim: 'torch' + dim.x + ',' + dim.y, limit: 21600 }, pk1 = botPack(p.cast);
      return botGo(p, job, [dim.x, dim.y], () => { const i = (crew.ground || []).indexOf(dim); if (i < 0) return botHome(p); crew.ground.splice(i, 1); pk1.ttorch = 1; quiet();
        botLeg(p, job, [hot1.x, hot1.y], 'carry', BOTS.work / 2, () => { if (hot1.until > Date.now()) { pk1.ttorch = 0; pk1.ttorch_l = 1; } botLeg(p, job, [dim.x, dim.y], 'carry', BOTS.work / 2, () => { const it = pk1.ttorch_l > 0 ? 'ttorch_l' : 'ttorch'; pk1.ttorch = 0; pk1.ttorch_l = 0; crew.ground.push({ map: 'world', x: dim.x, y: dim.y, item: it, by: dim.by || p.who }); quiet(); botHome(p); }); }); }); });
    /* THEIR MAT (Tom, 2026-12-03: "Nobody starts with a mat: you craft it, 3 green fronds"; "weaving a mat is the first job of the
       season"; 2026-12-07: computer players do every mechanic a real player can). The Rest dial is how much they care to sleep well:
       at 0 they never weave one. The tribe's machete is fetched, three fronds cut by the frond rule of their Tribe-minded dial (never
       the last), the machete walked straight back, the mat woven, and laid near camp. Numbers are Claude's. */
    /* (2026-12-08: the mat is woven from screw pine leaves, not fronds. A pine may be cut bare: it does not die. The tribe-minded
       leave one leaf on each pine for the others; the rest take all three.) */
    const leafOk = q => leavesOf(q[0] + ',' + q[1], now) >= ((D.tribe == null ? 1 : D.tribe) >= 2 ? 2 : 1);
    const noMat = !B.matAt && !(pk0.mat > 0), machM = noMat && dial('rest') > 0 ? toolNear(p, 'machete') : null, pineM = machM ? nearestOf(p, L.pines || [], leafOk) : null;
    add('mat', pineM ? 1.2 : 0, dial('rest'), () => { const job = { kind: 'mat', limit: 1e9 }, pk1 = botPack(p.cast);
      const lay = () => { if (!(pk1.mat > 0)) return botHome(p); const at = botSpot(p); if (!at) return botHome(p); botLeg(p, job, [at.x, at.y], 'carry', BOTS.work / 2, () => { pk1.mat = 0; B.matAt = { map: 'world', x: at.x, y: at.y }; p.matAt = B.matAt; deedOf(p.cast, 'build', 1); quiet(); botHome(p); }); };
      const weave = () => { if ((pk1.leaf || 0) >= 3) { pk1.leaf -= 3; pk1.mat = 1; quiet(); return lay(); } botHome(p); };
      const back = () => botLeg(p, job, [machM.x, machM.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machM.put(); p.tools = {}; quiet(); } weave(); });   // THE MACHETE GOES STRAIGHT BACK
      const ok1 = q => leavesOf(q[0] + ',' + q[1], Date.now()) >= ((D.tribe == null ? 1 : D.tribe) >= 2 ? 2 : 1);
      const cut = () => { if ((pk1.leaf || 0) >= 3 || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.pines || [], ok1); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { const k = q[0] + ',' + q[1]; while (pk1.machete > 0 && (pk1.leaf || 0) < 3 && ok1(q) && cutLeaf(k, Date.now())) { pk1.leaf = (pk1.leaf || 0) + 1; quiet(); }
          cut(); }, () => { (L.pines || []).splice((L.pines || []).indexOf(q), 1); cut(); return true; }); };   // (a pine that cannot be walked up to is passed over)
      return botGo(p, job, [machM.x, machM.y], () => { if (!machM.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; quiet(); cut(); }); });
    /* THEIR BAMBOO POLE (2026-12-09). With no spear in the tribe, those who care most for food (the dial at 2 or 3) make a pole: the
       machete fetched, two canes cut, twine stripped from the beach hibiscus (two a tree), the machete walked straight back, the pole
       made. What it takes is the catalogue's (CRAFTS.pole). */
    const PC = window.SURVIVOR_CATALOG.CRAFTS.pole.needs, wantPole = !(pk0.pole > 0) && dial('food') >= 2 && !toolNear(p, 'fishgear') && L.shore && L.shore.length, machP = wantPole ? toolNear(p, 'machete') : null;
    const caneP = machP ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left >= PC.bamboo) : null, vauP = caneP ? nearestOf(p, L.vaus || [], q => twineAt(q, now) > 0) : null;
    add('pole', vauP ? 1 : 0, dial('food') * tilt, () => { const job = { kind: 'pole', limit: 1e9 }, pk1 = botPack(p.cast);
      const make = () => { if ((pk1.bamboo || 0) >= PC.bamboo && (pk1.twine || 0) >= PC.twine) { pk1.bamboo -= PC.bamboo; pk1.twine -= PC.twine; pk1.pole = 1; deedOf(p.cast, 'build', 1); quiet(); } botHome(p); };
      const back = () => botLeg(p, job, [machP.x, machP.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machP.put(); p.tools = {}; quiet(); } make(); });   // THE MACHETE GOES STRAIGHT BACK
      const strip = () => { if ((pk1.twine || 0) >= PC.twine || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.vaus || [], v => twineAt(v, Date.now()) > 0); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { while ((pk1.twine || 0) < PC.twine && twineCut(q, Date.now())) { pk1.twine = (pk1.twine || 0) + 1; quiet(); } strip(); }, () => { L.vaus.splice(L.vaus.indexOf(q), 1); strip(); return true; }); };
      const cane = () => botLeg(p, job, caneP, 'go', BOTS.press * PC.bamboo, () => { const k = caneP[0] + ',' + caneP[1], t = Date.now(), st = canesAt(k, t); if (st.left < PC.bamboo) return back(); st.q[0] += PC.bamboo; if (!st.q[1]) st.q[1] = t; (crew.bamboo = crew.bamboo || {})[k] = st.q; pk1.bamboo = (pk1.bamboo || 0) + PC.bamboo; quiet(); strip(); });
      return botGo(p, job, [machP.x, machP.y], () => { if (!machP.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; quiet(); cane(); }); });
    /* THEIR TWINE NET (2026-12-09). Those who have made their pole go on to a net when nobody in the tribe has one: the machete, every
       strip of twine they can reach, the machete back; made once they hold the price. */
    const NC = window.SURVIVOR_CATALOG.CRAFTS.net.needs, tribeNet = people.some(q => q.tribe === p.tribe && q.cast && botPack(q.cast).net > 0);
    const wantNet = pk0.pole > 0 && !tribeNet && dial('food') >= 2 && !toolNear(p, 'fishgear'), machN = wantNet && (pk0.twine || 0) < NC.twine ? toolNear(p, 'machete') : null, vauN = machN ? nearestOf(p, L.vaus || [], q => twineAt(q, now) > 0) : null;
    if (wantNet && (pk0.twine || 0) >= NC.twine) { pk0.twine -= NC.twine; pk0.net = 1; deedOf(p.cast, 'build', 1); quiet(); }
    add('net', vauN ? 0.6 : 0, dial('food') * tilt, () => { const job = { kind: 'net', limit: 1e9 }, pk1 = botPack(p.cast);
      const back = () => botLeg(p, job, [machN.x, machN.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machN.put(); p.tools = {}; quiet(); } botHome(p); });   // THE MACHETE GOES STRAIGHT BACK
      const strip = () => { if ((pk1.twine || 0) >= NC.twine || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.vaus || [], v => twineAt(v, Date.now()) > 0); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { while ((pk1.twine || 0) < NC.twine && twineCut(q, Date.now())) { pk1.twine = (pk1.twine || 0) + 1; quiet(); } strip(); }, () => { L.vaus.splice(L.vaus.indexOf(q), 1); strip(); return true; }); };
      return botGo(p, job, [machN.x, machN.y], () => { if (!machN.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; quiet(); strip(); }); });
    /* THE TRIBE'S OWN FIRE PIT (2026-12-09, step 5). A tribe with no fire pit rings one: 8 loose stones (catalog.js, BUILDS.pit), picked up
       from the stone patches round camp (on the beach, where they come back; inland, where they do not: never from under the grub rocks).
       It comes before the other building, and those who mind the fire help as well as the builders. They carry an armful a trip, gathered
       from the patches round the one they walk to (as the firewood is). */
    const PIT = ((G && G.SURVIVOR_BUILDS) || {}).pit, ringD = Math.max(dial('build'), dial('fire')), STN = (G && G.SURVIVOR_STONE) || { each: 1, gaps: [6] }, stoneQ = q => { const o = (crew.stones || {})[q[0] + ',' + q[1]] || [0, 0]; return q[2] ? GROW(o[0], o[1], STN.each, STN.gaps, Date.now()) : [o[0] ? 1 : 0, o[1] || 0]; }, stoneAt = q => stoneQ(q)[0] < STN.each;
    const pitAny = !PIT || crew.things.some(c => c.map === 'world' && nearHome(p, c) && c.kind === 'firepit'), pitSite = PIT && !pitAny ? crew.things.find(c => c.kind === 'site' && c.makes === 'pit' && c.map === 'world' && nearHome(p, c)) : null;
    const rockS = ringD > 0 && !pitAny && !(pitSite && botClaim['site' + pitSite.id]) ? nearestOf(p, L.pebbles || [], stoneAt) : null;
    add('ring', rockS ? 2 : 0, ringD * tilt, () => {
      let c = pitSite; if (!c) { const at = botSpot(p); if (!at) return; c = { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), map: 'world', x: at.x, y: at.y, kind: 'site', makes: 'pit', need: Object.assign({}, PIT.needs), got: {}, holds: null, found: null, by: p.who }; crew.things.push(c); quiet(); }
      const job = { kind: 'ring', claim: 'site' + c.id, limit: 1e9 };
      const cands = (L.pebbles || []).filter(stoneAt).map(q => [Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(q => q[1]);   // the nearest that can be walked up to (some rocks stand where nobody can reach)
      for (const rockS of cands) { goRing(rockS); if (p.job === job) return; }
      function goRing(rockS) { botGo(p, job, rockS, () => { const want = Math.min(BRAIN.haul, c.need.stone - (c.got.stone || 0)); let n = 0; crew.stones = crew.stones || {};
        (L.pebbles || []).map(q => [Math.abs(q[0] - rockS[0]) + Math.abs(q[1] - rockS[1]), q]).filter(q => q[0] <= 40).sort((a, b) => a[0] - b[0]).some(([, q]) => { if (n >= want) return true; if (stoneAt(q)) { const r = stoneQ(q); crew.stones[q[0] + ',' + q[1]] = window.SURVIVOR_CATALOG.take(r[0], r[1], Date.now()); n++; } return false; });
        if (n < 1 || !crew.things.includes(c)) return botHome(p); quiet();
        botLeg(p, job, [c.x, c.y], 'carry', BOTS.work, () => { if (crew.things.includes(c) && c.kind === 'site') { c.got.stone = (c.got.stone || 0) + n; deedOf(p.cast, 'build', n);
            if (c.got.stone >= c.need.stone) { c.kind = PIT.becomes; delete c.makes; delete c.need; delete c.got; c.until = 0; c.wood = 0; c.score = 0; } }   // ringed: a fire pit, cold, as the game makes it (data.js, siteGive)
          quiet(); botHome(p); }); }); } });
    /* build */
    const site = dial('build') > 0 ? botSite(p) : null, next = dial('build') > 0 && !site ? botNext(p) : null, cane = (site || next) ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left > 0) : null;
    add('build', cane ? (site ? 1 : 0.8) : 0, dial('build') * tilt, () => {
      let c = site; if (!c) { const at = botSpot(p), BD = (G && G.SURVIVOR_BUILDS) || {}; if (!at || !BD[next]) return;
        c = { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), map: 'world', x: at.x, y: at.y, kind: 'site', makes: next, need: Object.assign({}, BD[next].needs), got: {}, holds: null, found: null, by: p.who }; crew.things.push(c); quiet(); }
      /* THE MACHETE ON BAMBOO (Tom: "slow by hand, quick with the machete"; a cane is five presses by hand, one with the blade). They fetch the
         tribe's machete when the walk there and back costs less than the presses it saves, cut, and walk it straight back. */
      const job = { kind: 'build', claim: 'site' + c.id, limit: 1e9 }, n0 = Math.max(1, Math.min(BRAIN.haul, canesAt(cane[0] + ',' + cane[1], now).left, siteWants(c))), mach = toolNear(p, 'machete'), pk2 = botPack(p.cast);
      const here = [p.x, p.y], m = mach ? [mach.x, mach.y] : null, at = [c.x, c.y], useM = m && effOf(p) >= 2 && (dist(here, m) + 2 * dist(m, cane) + dist(m, at) - dist(here, cane) - dist(cane, at)) * BOTS.tile < n0 * 4 * BOTS.press;
      const cutHere = () => { const k = cane[0] + ',' + cane[1], t = Date.now(), st = canesAt(k, t), n = Math.min(BRAIN.haul, st.left, siteWants(c));
        if (n < 1 || !crew.things.includes(c)) return false;
        st.q[0] += n; if (!st.q[1]) st.q[1] = t; (crew.bamboo = crew.bamboo || {})[k] = st.q; job.canes = n; if (job.claim) botClaim[job.claim] = p.who; quiet(); return true; };
      const toSite = () => {
        const there = () => { if (p.job !== job) return; botFace(p, c.x, c.y); job.stage = 'work'; job.until = tick + BOTS.work;
          job.at = () => { if (crew.things.includes(c) && c.kind === 'site') { const m = Math.min(job.canes, siteWants(c)); c.need = typeof c.need === 'number' ? { bamboo: c.need } : c.need; c.got = typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {}); c.got.bamboo = (c.got.bamboo || 0) + m; deedOf(p.cast, 'build', m);
              if (Object.keys(c.need).every(r => (c.got[r] || 0) >= c.need[r])) { c.kind = (((G && G.SURVIVOR_BUILDS) || {})[c.makes] || {}).becomes || c.makes; delete c.makes; delete c.need; delete c.got; if (c.kind === 'firepit') { c.until = 0; c.wood = 0; c.score = 0; } if (c.kind === 'woodrack') c.wood = 0; if (c.kind === 'table') c.spots = []; if (c.kind === 'torchstand') c.torches = []; } }   // built: as the game does it (data.js, siteGive)
            quiet(); botHome(p); }; };
        if (Math.abs(p.x - c.x) + Math.abs(p.y - c.y) <= 1) return there(); if (!routeTo(p, { x: c.x, y: c.y })) return botDone(p);
        job.stage = 'carry'; p.then = there; };
      if (!useM) { job.work = n0 * 5 * BOTS.press; return botGo(p, job, cane, () => cutHere() ? toSite() : botHome(p)); }
      return botGo(p, job, m, () => { if (!mach.take()) { job.stage = 'go'; return botLeg(p, job, cane, 'go', n0 * 5 * BOTS.press, () => cutHere() ? toSite() : botHome(p)); }
        pk2.machete = 1; p.tools = { machete: 1 }; quiet();
        botLeg(p, job, cane, 'go', n0 * BOTS.press, () => { const ok = cutHere(); botLeg(p, job, m, 'return', BOTS.work / 2, () => { if (pk2.machete > 0) { pk2.machete = 0; mach.put(); p.tools = {}; quiet(); } ok ? toSite() : botHome(p); }); }); }); });
    /* water */
    const well = dial('water') > 0 ? crew.things.filter(c => c.kind === 'well' && c.map === 'world' && nearHome(p, c, BRAIN.well)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    const W = botThirst(p.cast, now), dry = [1, 0.5, 0.34, 0][lvlOfW(W.v)];   // EMPTY: anyone who drinks at all goes. LOW: those who care (2). MEDIUM: only the keenest (3). And never with a full canteen in hand: that is drunk first (botThink)
    add('water', well && !W.can ? dry : 0, dial('water'), () => botGo(p, { kind: 'water', limit: 21600 }, [well.x, well.y], () => { const w = botThirst(p.cast, Date.now()); if (lvlOfW(w.v) < 3) w.v = 1; w.can = 1; A.water = Date.now(); deedOf(p.cast, 'water'); quiet(); botHome(p); }));
    /* explore */
    add('explore', Math.min(2, sinceOf(B, 'explore', now, BRAIN.explore) / BRAIN.explore), dial('explore'), () => { for (let i = 0; i < 8 && !p.job; i++) {   // a way out there that can be walked: the sea is on one side of every camp
      const a = Math.random() * Math.PI * 2, r = BRAIN.far[0] + Math.random() * (BRAIN.far[1] - BRAIN.far[0]), to = nearest(Math.round(p.home.x + Math.cos(a) * r), Math.round(p.home.y + Math.sin(a) * r), walkable, 6); if (!to) continue;
      botGo(p, { kind: 'explore', limit: 14400 }, [to.x, to.y], () => { A.explore = Date.now(); deedOf(p.cast, 'explore'); botFind(p); quiet(); botHome(p); }); } });
    /* the hunt for the flint rock (Tom, 2026-12-07: "the computer players should ... on some level, help look for it, even if they barely
       help because they aren't really the fire type ... if somebody is ... really into making fires, they're definitely going to be out
       hunting for it. whether or not they have ... the reward flint"). They do not know where it lies: a walk to somewhere round the
       camp, and a look about. With the fire cold and no flint to hand, everyone goes; otherwise only the keenest on fire. */
    const pit = crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && fireTribe(c) === p.tribe && nearHome(p, c)), dark = !!pit && !(pit.until > now) && !rockIn && !flintNear(p);
    add('hunt', rockIn || !(crew.ground || []).some(g => g.map === 'world' && (g.item === 'flintrock' || g.item === 'flintrock_g') && nearHome(p, g, 60)) ? 0 : dark ? 3 : 0.34, 0.34 + dial('fire'), () => { for (let i = 0; i < 8 && !p.job; i++) {
      const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * (BOTS.reach - 6), to = nearest(Math.round(p.home.x + Math.cos(a) * r), Math.round(p.home.y + Math.sin(a) * r), walkable, 6); if (!to) continue;
      botGo(p, { kind: 'hunt', limit: 14400 }, [to.x, to.y], () => { botFind(p); quiet(); botHome(p); }); } });
    /* company */
    const mate = dial('company') > 0 ? people.filter(q => q !== p && q.cast && q.cast.tribe === p.cast.tribe && q.seen && !q.away && q.map === 'world' && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) <= 40).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    add('company', mate ? Math.min(2, sinceOf(B, 'company', now, BRAIN.company) / BRAIN.company) : 0, dial('company'), () => botGo(p, { kind: 'company', work: BRAIN.chat }, [mate.x, mate.y], () => { A.company = Date.now(); deedOf(p.cast, 'company'); quiet(); botHome(p); }));
    /* rest */
    add('rest', Math.min(2, sinceOf(B, 'rest', now, BRAIN.rest) / BRAIN.rest), dial('rest'), () => botGo(p, { kind: 'rest', work: BRAIN.restFor * (0.5 + Math.random()), limit: 1e9 }, [p.home.x, p.home.y], () => { A.rest = Date.now(); deedOf(p.cast, 'rest'); quiet(); botDone(p); }));
    return out;
  }
  function botThink(p) {
    const mode = botsMode(), now = Date.now(), B = botBelly(p.cast, now); p.belly = stepOfV(B.v); p.fed = Math.round(B.fed * 10) / 10;
    if (mode === 'off') { p.botWait = 600; return; }
    const D = (SEA && SEA.dialsOf) ? SEA.dialsOf(p.cast) : {}, W = botThirst(p.cast, now); p.thirst = lvlOfW(W.v); p.drank = Math.round(W.fed * 100) / 100;
    if (W.can && (D.water == null ? 1 : D.water) > 0 && [1, 0.5, 0.34, 0][lvlOfW(W.v)] * (D.water == null ? 1 : D.water) >= BRAIN.go) { W.v = 1; W.can = 0; p.thirst = 3; quiet(); }   // thirsty with water in the canteen: they drink where they stand
    const list = botScores(p, now).filter(q => q.score >= BRAIN.go);
    list.forEach(q => { q.rank = q.score + (q.kind === B.last ? BRAIN.stick * (D.stubborn || 0) : 0) + Math.random() * BRAIN.noise * (D.fickle || 0); });
    list.sort((a, b) => b.rank - a.rank);
    for (const q of list) { p.botWait = null; q.go(); if (p.job) { B.last = q.kind; p.doing = q.kind; return; } }   // the best they can actually set about
    p.doing = null; p.botWait = (240 + Math.random() * 600) * lazyOf(p);   // nothing to do: wander, and look again in a while
  }
  /* HOW A COMPUTER PLAYER VOTES (Tom, 2026-12-07; his words are with VALUES in season.js). Each values some of the things a tribemate
     can be seen doing. Everyone at Tribal, real or computer ("Same rule for real players ... If a computer player votes out a real
     player for whatever rule set they have, that's just funny"), is measured on each thing against whoever there does most of it.
     The vote goes to whoever comes out lowest by this voter's values. A fickle voter adds chance. Nobody has done anything yet: a
     name at random. */
  function botRegard(p, names) {
    const L = SEA.likesOf(p.cast), D = SEA.dialsOf(p.cast), castOf = n => { const q = people.find(x => x.who === n); return q && q.cast; };
    const all = (gath ? gath.list.map(o => o.p.cast) : names.map(castOf)).filter(Boolean), top = {};
    SEA.VALUES.forEach(([k]) => { top[k] = Math.max(0, ...all.map(c => (c.deeds || {})[k] || 0)); });
    const F = p.cast.fond || (p.cast.fond = {});               // a small like or dislike of each tribemate, for no reason at all: rolled once, kept (Claude's size: half a point either way)
    return names.map(n => { const c = castOf(n), d = (c && c.deeds) || {}; let v = 0; SEA.VALUES.forEach(([k]) => { if (top[k] > 0) v += (L[k] || 0) * (d[k] || 0) / top[k]; }); if (F[n] == null) F[n] = Math.round((Math.random() - 0.5) * 100) / 100; v += F[n]; return { name: n, regard: Math.round(v * 100) / 100, rank: v + Math.random() * 0.3 * (D.fickle || 0) }; });
  }
  function botPick(p, names) { const r = botRegard(p, names); if (!r.length) return null; return r.slice().sort((a, b) => a.rank - b.rank)[0].name; }
  /* LOGGING OFF AND ON (Tom, 2026-12-07: "Off its schedule, it is gone: they would be gone if they log off ... and they're not sitting
     or sleeping"; 2026-12-03: "Log off on your mat at night, in a chair by day ... it takes foresight and ... diligence to log off in
     the right place"). A computer player's hours are its schedule (season.js). When they end it drops what it was doing (a tool goes
     home) and logs off where it will earn most while it is away, as a player who knows the game would: on its mat if more night than
     day will pass before it is back, in a free chair of the camp's if more day; with neither, wherever it stands, and it is gone from
     the island. Lying on a mat or sitting in a chair it is still there to be seen. When its hours begin it is back. The host's hand
     comes first: one the host holds, moves or has at Tribal is left alone. */
  function botBed(p, now) {                                       // where to log off, or null: [x, y, 'mat' | 'chair']
    const B = p.cast.bot || {}, back = SEA.nextOnline(p.cast, now), night = SCH.islandNight(crew.season, now, back), day = (back - now) / 3600000 - night;
    const taken = (x, y) => people.some(q => q !== p && q.chair && q.chair.x === x && q.chair.y === y);
    const chair = day > night ? crew.things.filter(c => (c.kind === 'chair' || c.kind === 'bench') && c.map === 'world' && nearHome(p, c) && !taken(c.x, c.y)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    if (chair) return [chair.x, chair.y, 'chair']; if (B.matAt) return [B.matAt.x, B.matAt.y, 'mat']; return null;
  }
  function botShift(p) {
    const c = p.cast, B = c.bot || (c.bot = { v: 0, t: Date.now(), fed: 0 }), now = Date.now(), on = !SEA.onlineAt || SEA.onlineAt(c, now);
    if (on) { if (B.off) { B.off = null; p.chair = null; if (!p.seen && !p.away) { p.seen = true; p.x = p.home.x; p.y = p.home.y; snap(p); } p.botWait = 60 + Math.random() * 600; quiet(); } return false; }   // its hours have begun: back
    if (B.off) return true;                                        // logged off: nothing to do
    if (!botFree(p)) return false;                                 // the host has them: as before
    if (p.job && p.job.kind === 'bed') return false;               // on its way to bed
    if (p.job) { p.route = null; botDone(p); }                     // its hours are over: it drops what it was doing (a tool goes home)
    const off = (where) => { B.off = { where, x: p.x, y: p.y }; if (where === 'chair') p.chair = { map: 'world', x: p.x, y: p.y }; if (!where) { p.seen = false; } quiet(); };
    const bed = botBed(p, now); if (!bed) { off(null); return true; }
    if (p.x === bed[0] && p.y === bed[1]) { off(bed[2]); return true; }
    p.job = { kind: 'bed', stage: 'go', t0: tick, limit: 1e9 }; p.last = null; const j = p.job;
    if (!routeTo(p, { x: bed[0], y: bed[1] })) { p.job = null; off(null); return true; }
    p.then = () => { if (p.job !== j) return; p.job = null; off(p.x === bed[0] && p.y === bed[1] ? bed[2] : null); };
    return false;
  }
  function stepBots() {
    const S = crew.season; if (!S || !S.begun || opening) return;
    if (tick % 36000 === 0) people.forEach(p => { if (!p.real || !p.seen || p.away || !p.cast || !p.home || p.map !== 'world') return;   // a real player, every ten minutes: out past the camp counts as exploring, beside a tribemate as company
      if (!nearHome(p, p)) deedOf(p.cast, 'explore'); if (people.some(q => q !== p && q.cast && q.cast.tribe === p.cast.tribe && q.seen && !q.away && Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 3)) deedOf(p.cast, 'company'); });
    people.forEach(p => {
      if (!isBot(p)) return;
      if (botsMode() !== 'off' && botShift(p)) return;             // off its hours: logging off, or logged off
      if (p.job && !botFree(p)) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; botToolsBack(p); return; }   // the host has them now: the job is dropped where it stood
      if (!botFree(p)) return;
      const j = p.job;
      if (j) { if (j.stage === 'work' && tick >= j.until && !p.moving) { const at = j.at; j.at = null; j.stage = 'done'; if (at) at(); else botDone(p); }
        else if (tick - (j.t0 || tick) > (j.limit || 7200)) { p.route = null; botDone(p); }   // two minutes and still not there: give it up
        return; }
      if (p.botWait == null) p.botWait = 10800 + Math.random() * 10800;   // each starts at a moment of its own, three to six minutes after the page opens: the host has the island to himself first
      if (p.botWait-- > 0) return;
      botThink(p);
    });
  }
  /* ROAM, AND THE HOST'S BODY (Tom, 2026-12-02).
     Roam: "a roam mode for the host view where they get dropped into the map live ... a 'reframe' function ... Or a center
     function so he can walk the player around as zoomed in or out as he likes."
     One game: "The host should be able to play the whole game flawless with no patches or bugs or workaround. The raw game in
     pure form. Contestants only get the limited console view." and "one game. One server one map one host. The host is the
     main player."
     So the host's sprite is NOT acted out on this page. It is a real player in a real copy of the game (survivor.html?host=1,
     run out of sight in #hostgame). This page is that game's camera and controls: a tap sets the real hero down or walks him,
     press and hold steers him, Use presses the game's own {A}, and whatever the game shows that needs an answer (words, a
     menu, a panel) comes up in a small window of the game's own screen. Nothing the game can do is copied here. */
  let lastHostCast = '', steerPend = null;
  let roam = false, roamer = null, roamTo = null, steer = null, HG = null, bodyUp = false, bodyWait = null, lastSay = '', stuck = 0, lastAt = -1;
  const centred = () => !!(roamer && follow === roamer.who);
  const bodyAt = () => { const r = HG && HG.map && HG.map.world, P = HG && HG.player; return r && P ? { x: r.x0 + P.tx + (P.moving ? P.mx : 0), y: r.y0 + P.ty + (P.moving ? P.my : 0) } : null; };   // the tile he is stepping onto counts, so he never walks one too far
  const bodyFree = () => !!(HG && HG.state && HG.state.scene === 'world' && !HG.busy && !HG.dlg && HG.map && HG.map.world);
  function bootBody(then) {                                      // start the host's own copy of the game, and get it past its title screen
    if (bodyUp) return then(); if (bodyWait) { bodyWait.push(then); return; } bodyWait = [then]; say('Stepping into the game...');
    const f = document.createElement('iframe'); f.id = 'hostgame'; f.title = 'The host, in the game'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.src = 'survivor.html?host=1' + (window.GK_BUILD ? '&b=' + window.GK_BUILD : ''); ($('#gamewrap') || document.body).appendChild(f);   // in the game's place, out of sight until the Player side shows it
    let n = 0; const t = setInterval(() => {
      try { HG = f.contentWindow.G || null; } catch (e) { HG = null; }
      if (++n > 400) { clearInterval(t); bodyWait = null; return say('The host could not step into the game. Try Roam again.'); }
      if (!HG || !HG.input || !HG.state || !HG.ISLAND) return;
      if (bodyFree()) { clearInterval(t); bodyUp = true; const w = bodyWait; bodyWait = null; w.forEach(g => g()); return; }
      if (n % 2) HG.input.press('map:boot', 'a'); else HG.input.release('map:boot');   // through the title, as a player presses {A}
    }, 150);
  }
  function hush() { if (HG && HG.input) ['left', 'right', 'up', 'down', 'run', 'a', 'b', 'boot'].forEach(k => HG.input.release('map:' + k)); }
  function roamDrop(x, y, face) {
    bootBody(() => {
      if (!bodyFree()) return say('The game is busy. Answer it first.');
      HG.ISLAND.go({ x, y }, 'YOU ARE IN THE GAME'); if (face && HG.player) HG.player.dir = face; const at = bodyAt(); if (!at) return;
      dropHost();                                                // his body is the host now: no stand-in beside it
      const first = !roamer; if (!roamer) roamer = { who: 'HOST (you)', host: true, roam: true, style: G.STYLES.host, map: 'world', x: at.x, y: at.y, dir: 'down', seen: true, hold: true, trail: [], has: [] };
      roamer.x = at.x; roamer.y = at.y; roamer.trail = []; if (!people.includes(roamer)) people.push(roamer); snap(roamer); roamTo = null; lastCast = ''; if (first) follow = roamer.who;   // he starts in the middle of the map: one finger moves him, two fingers zoom
      if (at.x !== x || at.y !== y) say('He cannot stand there. Tap open ground.'); else say(first ? 'You are in the game. Players can see you.' : 'Placed.'); renderChips();
    });
  }
  /* ONE HOST (Tom, 2026-12-03: "when I start the season and the host comes walking out for the circle ... when I go to my player
     view on the console ... there's two Zorros. What the heck? How does that work on one game"). The host is one body. When his
     own game is running, the opening's walk-in (and his spot at a gathering) moves that real body: no stand-in is made, and his
     own game never shows a second host. Only while his game is not running does the map use a stand-in. */
  function hostStepIn(from, to) {                              // true: the real body is doing it
    if (!bodyUp || !HG || !HG.ISLAND || !bodyFree()) return false;
    HG.ISLAND.go({ x: from.x, y: from.y }, false); const at = bodyAt(); if (!at) return false;
    if (!roamer) roamer = { who: 'HOST (you)', host: true, roam: true, style: G.STYLES.host, map: 'world', x: at.x, y: at.y, dir: 'down', seen: true, hold: true, trail: [], has: [] };
    roamer.x = at.x; roamer.y = at.y; roamer.trail = []; if (!people.includes(roamer)) people.push(roamer); snap(roamer); dropHost(); lastCast = '';
    roamTo = (to.x !== at.x || to.y !== at.y) ? { x: to.x, y: to.y } : null; stuck = 0; path = null; tries = 0; learned.clear(); renderChips();
    return true;
  }
  function roamOut() { hush(); const i = people.indexOf(roamer); if (i >= 0) people.splice(i, 1); if (roamer && follow === roamer.who) follow = null; roamer = null; roamTo = steer = null; lastCast = ''; const f = $('#hostgame'); if (f) f.remove(); HG = null; bodyUp = false; $('#hostcon').hidden = true; renderChips(); say('Your sprite is out of the game.'); }
  function roamTap(r) {
    if (!r) return say('Tap on the map.');
    if (!roamer || Math.max(Math.abs(r.x - roamer.x), Math.abs(r.y - roamer.y)) > 40) return roamDrop(r.x, r.y);
    roamTo = { x: r.x, y: r.y }; stuck = 0; path = null; tries = 0; learned.clear(); recentre();
  }
  /* HE STAYS IN THE MIDDLE (Tom, 2026-12-02: "No matter how the zoom is he should stay centered by default. The center button
     might be pointless."). While the host's sprite is out, the map keeps him in the middle at any zoom. Two fingers can
     still slide the map to look about; the moment he is moved again the map comes back to him. */
  function recentre() { if (roamer && follow !== roamer.who) { follow = roamer.who; renderChips(); } }
  /* A SMARTER TAP (Tom: "Host needs smarter tap to navigate thru the terrain"). A tap finds a way round trees, rocks, water
     and things, by the game's own ground. Tap something solid (a tree, a fire, a rack) and he walks up to it and faces it,
     ready for Use. If the game stops him on the way (something lying there), he remembers that spot and finds another way. */
  let path = null, pathTo = '', tries = 0, faceTo = null, faceN = 0; const learned = new Set();
  const pk = (x, y) => x * 65536 + y;
  function findPath(a, to) {
    const things = new Set(crew.things.filter(c => c.map === 'world' && c.kind !== 'chair' && c.kind !== 'bench').map(c => pk(c.x, c.y)));   // (a chair is stepped onto, to sit)
    const open = (x, y) => { const t = HG ? HG.islandGround(x, y) : tileOf('world', x, y); return t != null && !(HG ? HG.SOLID : (G.FOOT_SOLID || G.SOLID)).has(t) && !learned.has(pk(x, y)) && !things.has(pk(x, y)); };   // the host's own game knows the ground best; without it, this page's copy of the island
    const M = 24, x0 = Math.min(a.x, to.x) - M, y0 = Math.min(a.y, to.y) - M, w = Math.abs(a.x - to.x) + 2 * M + 1, h = Math.abs(a.y - to.y) + 2 * M + 1;
    const from = new Int32Array(w * h).fill(-1), q = new Int32Array(w * h), solid = !open(to.x, to.y); let qh = 0, qt = 0, end = -1;
    const s0 = (a.y - y0) * w + (a.x - x0); from[s0] = s0; q[qt++] = s0;
    const goal = (x, y) => solid ? Math.abs(x - to.x) + Math.abs(y - to.y) === 1 : (x === to.x && y === to.y);
    while (qh < qt) {
      const i = q[qh++], x = i % w + x0, y = Math.floor(i / w) + y0;
      if (goal(x, y)) { end = i; break; }
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + d[0], ny = y + d[1]; if (nx < x0 || ny < y0 || nx >= x0 + w || ny >= y0 + h) continue; const j = (ny - y0) * w + (nx - x0); if (from[j] >= 0 || !open(nx, ny)) continue; from[j] = i; q[qt++] = j; }
    }
    if (end < 0) return null;
    const out = []; for (let i = end; i !== s0; i = from[i]) out.push([i % w + x0, Math.floor(i / w) + y0]);
    out.reverse(); out.solid = solid; return out;
  }
  function hearHost(d) {                                        // the host's own game says where its hero is
    if (!roamer || !d.world) return; const p = roamer;
    if (p.x !== d.world.x || p.y !== d.world.y) { p.trail.push([p.map, p.x, p.y]); if (p.trail.length > 14) p.trail.shift(); }
    const jump = Math.max(Math.abs(p.x - d.world.x), Math.abs(p.y - d.world.y)) > 3; p.x = d.world.x; p.y = d.world.y; p.dir = d.dir || p.dir; p.pace = d.pace || 2; p.crouch = !!d.crouch; p.belly = d.belly; p.fed = d.fed; p.thirst = d.thirst; p.drank = d.drank; if (jump) { p.trail = []; snap(p); }
  }
  function driveBody() {                                        // every tick: steer the real hero toward where the host points, and pass on what the game says
    if (!HG || !bodyUp) return;
    if (steerPend && !steer && pts.size === 1 && performance.now() - steerPend.t > 170) steer = spotOf(steerPend.x, steerPend.y);   // held still long enough: steer
    const con = $('#hostcon'), ask = !bodyFree() && !(hostSeat() && $('main').getAttribute('data-show') !== 'crew');
    if (con.hidden !== !ask) { con.hidden = !ask; if (ask) { hush(); roamTo = steer = null; } }
    if (ask) { const c = $('#hostscreen'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; try { x.drawImage(HG.cv, 0, 0, c.width, c.height); } catch (e) { /* not ready */ } return; }
    const t = HG.toastUI && HG.toastUI.t > 0 ? HG.toastUI.text : ''; if (t && t !== lastSay) say(t.charAt(0) + t.slice(1).toLowerCase()); lastSay = t;
    const at = bodyAt(), to = steer || roamTo; if (!at || !roamer) return hush();
    if (!to) return hush();
    const press = dir => ['left', 'right', 'up', 'down'].forEach(k => { if (k === dir) HG.input.press('map:' + k, k); else HG.input.release('map:' + k); });
    const dirOf = (dx, dy) => dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : dy > 0 ? 'down' : null;
    const want = to.x + ',' + to.y; recentre();
    if (!path || pathTo !== want) { path = findPath(at, to); pathTo = want; faceTo = null; faceN = 0; if (!path) { if (roamTo) say('No way there on foot.'); roamTo = null; path = null; return hush(); } if (path.solid) faceTo = to; }
    while (path.length && path[0][0] === at.x && path[0][1] === at.y) path.shift();
    if (!path.length) {                                          // there: turn to face what was tapped, then rest
      const d = faceTo && dirOf(faceTo.x - at.x, faceTo.y - at.y);
      if (d && HG.player.dir !== d && ++faceN < 24) { if (!HG.player.moving) press(d); return; }   // hold the way until the game has turned him
      faceTo = null; faceN = 0;
      if (roamTo) { roamTo = null; path = null; } return hush();
    }
    const n = path[0];
    if (Math.abs(n[0] - at.x) + Math.abs(n[1] - at.y) !== 1) { path = null; return; }       // off the way (pushed, or carried): look again
    const key = pk(at.x, at.y);
    if (key === lastAt && !HG.player.moving) { if (++stuck > 18) { stuck = 0; learned.add(pk(n[0], n[1])); path = null; if (++tries > 6) { roamTo = null; tries = 0; say('Something is in the way.'); return hush(); } return; } } else stuck = 0;
    lastAt = key;
    press(dirOf(n[0] - at.x, n[1] - at.y));
    if (path.length > 6) HG.input.press('map:run', 'b'); else HG.input.release('map:run');
  }
  $('#hostcon').addEventListener('click', e => { const b = e.target.closest('[data-k]'); bodyKey(b ? b.getAttribute('data-k') : 'a'); });
  const bodyKey = k => { if (!HG) return; HG.input.press('map:' + k, k); setTimeout(() => { if (HG) HG.input.release('map:' + k); }, 110); };
  function roamUse() { if (!bodyUp) return; hush(); roamTo = null; bodyKey('a'); }   // the game's own {A}, on whatever its hero faces
  function movePeople() {
    if (roamer && !people.includes(roamer)) people.push(roamer);  // a new season rebuilds the list: he stays in
    driveBody();
    people.forEach(p => {
      if (!p.seen) return;
      if (!p.real && !p.hold && !onLeave(p) && !p.job && !(p.cast && p.cast.bot && p.cast.bot.off)) wander(p);   // (logged off on a mat or in a chair: still)
      const q = wpx(p.map, p.x, p.y), dx = q[0] - p.px, dy = q[1] - p.py, d = Math.hypot(dx, dy);
      if (d > 40) { snap(p); return; }
      const sp = p.pace >= 3 ? 3.2 : p.pace === 1 ? 0.8 : 1.6;
      if (d <= sp) {
        p.px = q[0]; p.py = q[1]; if (p.moving) p.leg = !p.leg; p.moving = false;
        if (p.door) { const w = p.door; p.door = null; p.map = w.to; p.x = w.tx; p.y = w.ty; p.dir = w.dir || p.dir; p.last = null; snap(p); }
      } else { p.px += dx / d * sp; p.py += dy / d * sp; p.moving = true; }
    });
  }
  const live = () => Date.now() - heard < 5000;

  /* ---------------- the control room: the host's live hand (all of it simulated on this device) ---------------- */
  /* GATHER. Four steps, as Tom decided for gatherings: called, brought in (walked by the computer, never snapped),
     standing locked while the host speaks, released. Between islands nobody waits for a boat ride: the players go
     dark for a moment ("the boat takes you to...") and are set down a few steps from their marks. */
  const PLACES = window.SURVIVOR_EVENTS.PLACES;                   // the usual challenge area, and Tribal (events.js)
  /* THE TRIBAL COUNCIL SET (tribal_set.js, in the game): a place people walk round, dip their torches and sit down by themselves */
  /* TWO TRIBAL SITES (Tom, 2026-12-04: "flavor for the host to be able to decide which one he wants to use"): the set in use is
     the one the host last sent people to; the west one until then. */
  let tsetNow = null;
  const TSET = () => tsetNow || (G && G.TRIBAL_SET) || null;
  /* AS MANY STUMPS AS WERE SENT (Tom, 2026-12-04; tribal_set.js). Counted as they are sent, before they get there: these, anyone
     already at that set, and anyone else on the way to it. Kept with the season's things, so a reload shows the same stumps. */
  function stools(who) {
    const S = TSET(), i = (G.TRIBAL_SETS || []).indexOf(S); if (i < 0) return;
    const there = new Set(who.filter(p => p.cast).map(p => p.who));
    if (gath && gath.set) gath.list.forEach(o => { if (o.p.cast) there.add(o.p.who); });
    trips.forEach(g => { if (!g.home && g.end && S.near(g.end[0], g.end[1], S.R + 30)) g.list.forEach(o => { if (o.p.cast) there.add(o.p.who); }); });
    const n = Math.max(1, there.size); crew.tribalSeats = crew.tribalSeats || []; crew.tribalSeats[i] = n; save();
    G.tribalSeats(i, n); if (HG && HG.tribalSeats) HG.tribalSeats(i, n); made.clear(); cache.clear();
    if (chan) chan.postMessage({ t: 'seats', seats: crew.tribalSeats });
    torchesFor(S, people.filter(p => there.has(p.who)));
  }
  /* ONE TORCH A PLAYER, IN THE WHOLE WORLD (Tom, 2026-12-04: "I want the torches should to work just like stumps. But the torches
     are items"; "Can there be some sort of overall rule ... that there can only be one torch per player? So ... once the torches
     spawn in, they would never spawn in again. Because there's already torches"; "the torch would exist in the world, is what
     I'm saying. So the torches just wouldn't be able to come into the world"). When a tribe is sent to Tribal, at whichever
     site, a torch is put out there for each player on the way who has none, but never more than the world has room for: every
     torch that exists is counted (on the ground anywhere, hidden in something, in a hand, in a backpack, behind a stump), and
     once there is one for every player in the game no more can appear. So it happens once, and a torch left at camp is still
     the player's to go and fetch. The host can still put one out by hand (Items). */
  const hasTorch = p => !!p.torch || (p.has || []).some(x => /^torch/.test(x));
  const LIVE = /^torch(_l)?$/;                                   // a torch that still counts: not a snuffed one standing at Tribal
  const torchesInWorld = () => (crew.ground || []).filter(g => LIVE.test(g.item)).length + crew.things.filter(c => c.holds && LIVE.test(c.holds.type || '')).length + people.filter(p => p.cast && hasTorch(p)).length;
  /* BEHIND EACH STUMP, AS ON THE SHOW (SET_RESEARCH 23: the host's line at a first Tribal is "Behind each of you is a torch"; Tom,
     2026-12-04: "the torches should ... work just like stumps", then "Do it like the show"). A torch stands on the square behind
     each stump that is out, on the side away from the fire. Where that square is not open floor, the open floor by the way in. */
  const torchSpots = S => { const out = [], v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }; S.seats.forEach(q => { const d = v[q.face] || [0, 0], x = q.x - d[0], y = q.y - d[1]; if (S.at(x, y) === 'Qd' && !out.some(o => o.x === x && o.y === y)) out.push({ x, y }); }); for (let r = 2; r < 9; r++) for (let y = S.gateIn.y - r; y <= S.gateIn.y + r; y++) for (let x = S.gateIn.x - r; x <= S.gateIn.x + r; x++) { if (Math.max(Math.abs(x - S.gateIn.x), Math.abs(y - S.gateIn.y)) !== r || !S.inside(x, y) || S.at(x, y) !== 'Qd' || (Math.abs(x - S.gateIn.x) + Math.abs(y - S.gateIn.y)) % 2 || Math.abs(S.gateIn.x === S.c.x ? x - S.c.x : y - S.c.y) < 2) continue; out.push({ x, y }); } return out; };
  /* THE HOST BRINGS A FORGOTTEN TORCH (Tom, 2026-12-03: "You can forget your torch"; 2026-12-04: "the host would be able to use his
     powers to grab their torch and send it to tribal"). Every torch a player at this Tribal has left lying somewhere else is
     moved to just inside the way in. */
  const forgotten = () => { const S = TSET(); if (!S || !gath || !gath.set) return []; const names = new Set(gath.list.map(o => o.p.who)); return (crew.ground || []).filter(g => LIVE.test(g.item) && names.has(g.by) && !(G.TRIBAL_SETS || []).some(q => q.near(g.x, g.y, q.R + 36))); };
  function bringTorches() {
    const S = TSET(), list = forgotten(), spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y)); let n = 0;
    list.forEach(g => { const q = spots.shift(); if (!q) return; g.map = 'world'; g.x = q.x; g.y = q.y; n++; });
    if (n) save(); say(n ? n + (n === 1 ? ' torch is' : ' torches are') + ' at the set now.' : 'No torch to bring.'); renderPanel();
  }
  function torchesFor(S, ps) {
    const room = crew.season.cast.filter(c => !c.out).length - torchesInWorld(), due = ps.filter(p => p.cast && !hasTorch(p)).slice(0, Math.max(0, room)); if (!due.length) return 0;
    const spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y)); let n = 0;
    due.forEach(() => { const q = spots[n]; if (!q) return; (crew.ground = crew.ground || []).push({ map: 'world', x: q.x, y: q.y, item: 'torch', by: 'HOST', crew: true }); n++; });
    if (n) { save(); say(n + (n === 1 ? ' torch is' : ' torches are') + ' out at the set.'); } return n;
  }

  const atSet = dest => {
    if (!G || !G.TRIBAL_SET || !dest || !dest.at) return false;
    if (dest.name === PLACES[1][1]) { tsetNow = G.TRIBAL_SET; return true; }
    const S = (G.TRIBAL_SETS || []).find(q => q.near(dest.at.x, dest.at.y, q.R + 30)); if (S) tsetNow = S; return !!S;
  };
  /* ON LEAVE (Tom, 2026-12-02): the host takes a player out for a while for a real-life reason (his examples: sick, a death).
     Host only. A player on leave does not count toward a head count, is not brought to gatherings, so cannot vote or be voted
     out, and will not count in the tribe's food average. It is NOT the challenge sit-out, which is one challenge only. */
  const onLeave = p => !!(p && p.cast && (p.cast.out || (crew.season && crew.season.leave && crew.season.leave[p.cast.id])));   // away from the game, or voted out (Tom, 2026-12-04: the voted-out player "went too" when the tribe was moved home): not moved with the tribe, not ticked, not wandering
  /* WHERE A PLAYER STANDS (Tom, 2026-12-08, by voice: "if somebody's in a place like exile where they can't come with the group.
     If you call everybody, they need to be ignored ... so the tool can be smart-ish"; of one standing a player, events skipping
     whoever it rules out, the host shown who was left and why, and able to add anyone by hand: "This system sounds right, and as
     long as it can be made robust, and smart, then yes"). One word a player:
       in      in the game                     out     voted out            leave   on leave (the host's, for real life)
       exile   on Exile (the Exile event)      sit     sitting out one challenge (Settings, Players)
     out and leave are kept where they always were (cast.out, season.leave); exile and sit in season.stand. WHO AN EVENT CALLS is
     written on each event (events.js, leaves): a challenge and Tribal leave behind anyone out, on leave or on Exile; someone sitting out comes along.
     Not built, each needs its own feature first: away on a reward, the jury, an Edge of Extinction kind of twist. */
  const STAND = window.SURVIVOR_EVENTS.STANDINGS;                 // (events.js)
  const standOf = p => { const c = p && p.cast, S = crew.season; if (!c) return 'in'; if (c.out) return 'out'; if (S && S.leave && S.leave[c.id]) return 'leave'; return (S && S.stand && S.stand[c.id]) || 'in'; };
  function setStand(p, k) { const S = crew.season; S.stand = S.stand || {}; if (!p || !p.cast) return; if (k && k !== 'in') S.stand[p.cast.id] = k; else delete S.stand[p.cast.id]; save(); }
  const evLeaves = K => { const e = ((window.SURVIVOR_EVENTS || {}).EVENTS || []).find(q => q.id === K); return (e && e.leaves) || ['out', 'leave', 'exile']; };   // each event's own list (events.js, leaves)
  const evAdd = new Set();                                          // left behind, and added by hand for this bring-in (by name)
  function evCall(K, tribe) {                                       // who "bring them in" takes, and who it leaves, each with why
    const no = evLeaves(K), all = people.filter(p => p.cast && !p.cast.gone && (tribe === 'all' || tribe == null || p.cast.tribe === tribe));
    const who = [], left = []; all.forEach(p => { const k = standOf(p); if (no.includes(k) && !(evAdd.has(p.who) && k !== 'out')) left.push({ p, k, why: STAND[k] }); else who.push(p); });
    return { who, left, sit: who.filter(p => standOf(p) === 'sit') };
  }
  function setLeave(p, on) { const S = crew.season; S.leave = S.leave || {}; if (on) S.leave[p.cast.id] = true; else delete S.leave[p.cast.id]; save(); say(p.who + (on ? ' is on leave. They do not count until they are back.' : ' is back from leave.')); renderPanel(); renderCard(); renderChips(); }
  /* THE TOOLS GO HOME (Tom, 2026-12-07, by voice). A tool shared by the tribe (machete, pot, flint, fishing spear) never leaves the
     game with a player: "if they try to take like ... a machete or a shared item with them, something needs to block that." Home is
     the tribe's landing: "the beach as the home for everything ... a very specific ... clearing ... where they get picked up by the
     boats." The same when the holder has been gone from the game for 30 seconds (his rule of 3 December). This page is the stand-in
     for the server: each game says what tools it carries; this page lays them at the landing and leaves a note (crew.homed) so the
     game drops them from its backpack when it is next there. */
  const GRACE = window.SURVIVOR_CATALOG.TUNE.away.graceMs, lastAlive = {};   // (catalog.js, TUNE.away)
  function layHome(tr, item) {                                    // onto the sand at the tribe's landing, or the nearest free ground beside it
    const b = tr && G.islandBeach && G.islandBeach(tr.camp); if (!b) return false; const taken = (x, y) => (crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) || crew.things.some(c => c.map === 'world' && c.x === x && c.y === y);
    for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = b.x + dx, y = b.y + dy; if (!'sgp'.includes(String(G.islandGround(x, y))) || taken(x, y)) continue;
      (crew.ground = crew.ground || []).push({ map: 'world', x, y, item, by: 'TRIBE' }); return true; }
    return false;
  }
  function toolsHome(p, why) {                                    // every shared tool this player carries goes to their tribe's landing
    const t = p && p.tools; if (!t || !Object.keys(t).length) return false; const tr = p.tribe || (crew.season && crew.season.tribes && crew.season.tribes[p.cast && p.cast.tribe]);
    crew.homed = crew.homed || {}; const h = crew.homed[p.gameName || 'YOU'] = crew.homed[p.gameName || 'YOU'] || {}; const names = [];
    Object.keys(t).forEach(k => { for (let i = 0; i < t[k]; i++) if (layHome(tr, k)) { h[k] = (h[k] || 0) + 1; names.push(k); } });
    p.tools = {}; if (names.length) say(names.map(k => cap(typeName({ type: k }))).join(', ') + ' went home to the landing: ' + p.who + ' ' + why + '.'); return names.length > 0;
  }
  function watchTools() {
    let any = !!(G && G.survivorNoRacks && G.survivorNoRacks(crew)); people.forEach(p => { if (isBot(p) || !p.tools || !Object.keys(p.tools).length) return; const seen = lastAlive[p.who] || 0; if (seen && Date.now() - seen > GRACE && toolsHome(p, 'left the game')) any = true; });
    if (any) { save(); renderCard(); renderPanel(); }
  }
  /* OUT OF THE GAME (Tom, 2026-12-07: "make it clean, one rule for eliminating a player. regardless of the situation"): everything they
     hold leaves with them, and the tribe's tools go home first. */
  function stripPlayer(name) {
    const p = people.find(q => q.who === name || (q.cast && q.cast.name === name)); if (p && isBot(p)) { botToolsBack(p); if (p.cast.bot) delete p.cast.bot.pack; return; }   // a computer player: the tribe's tool goes home, the rest leaves with them
    if (!p) return;
    toolsHome(p, 'is out of the game'); save(); if (chan) chan.postMessage({ t: 'strip', me: p.gameName || undefined });
  }
  let giveTo = null, giveFor = false;                                            // sending an item to one player: it goes into their backpack (Tom, 2026-12-02: "only sending items to a player via their pack")
  let snapMove = false, areaSort = 'island', areaSel = null;   // the host's tools (Tom, 2026-12-02): Run is functions, with the timeline as its second view
  let gath = null, pickPlace = 0, lastCast = '', rec = null, clip = null, said = [];
  const hostCmd = d => { if (chan) chan.postMessage(Object.assign({ t: 'host' }, d)); };
  function clearGround(cx, cy, w, h) {                          // the nearest patch of open ground that size
    const ok = (x0, y0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = tileOf('world', x0 + i, y0 + j); if (!t || solid(t) || thingAt('world', x0 + i, y0 + j)) return false; } return true; };
    for (let r = 0; r <= 90; r += 2) for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x0 = cx - (w >> 1) + i, y0 = cy - (h >> 1) + j; if (ok(x0, y0)) return { x: x0, y: y0 }; }
    return null;
  }
  /* SEND A BOAT (Tom, 2026-12-02: "the host wants to start seeing the functionality of going to and from places ... 'sending a
     boat' either snap everyone for speed and demo or also cinematic"). Anyone, to any area of the set, any spot he taps on the
     map, or back to their own camp; the cinematic way (they go to the boat, the crossing shows on his map, the player sees a
     real boat ride) or as a snap.
     THE OVERHAUL (Tom, 2026-12-02: "the boat system is good, but I think that we need to overhaul it ... No clear ground near
     there for that many to land"). Picked by Tom: they LAND AT THE SHORE nearest the place (a beach or a pier) and step off
     onto the nearest open ground, spread out: it never needs a perfect empty square, so it never says there is no room. A
     place far inland (more than SHORE_FAR tiles from any shore) is reached by its trail: they are set down round it instead.
     Once there they STAND where they landed, and the host decides then (the "At" card): let them roam, or send them home. */
  const BT = window.SURVIVOR_CATALOG.TUNE.boats;                  // boats and the walk in (catalog.js, TUNE.boats)
  const WET = /^[WKLRwv]/, SHORE_FAR = BT.shoreFar, RIDE = BT.ride;
  const walkable = (x, y) => { const t = tileOf('world', x, y); if (!t || solid(t)) return false; const c = thingAt('world', x, y); return !c || c.kind === 'chair' || c.kind === 'bench'; };   // a chair is stepped onto to sit (data.js)
  const wet = (x, y) => { const t = tileOf('world', x, y); return !!t && WET.test(t); };
  function nearest(cx, cy, test, lim) {                          // the nearest tile, ring by ring, that passes the test
    for (let r = 0; r <= lim; r++) { let best = null, bd = 1e9;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = cx + i, y = cy + j; if (!test(x, y)) continue; const d = i * i + j * j; if (d < bd) { bd = d; best = { x, y }; } }
      if (best) return best; }
    return null;
  }
  function landing(cx, cy, n, inland) {                          // where n people step off: { spots, shore, at }. inland: spread round the place itself
    const shoreOk = (x, y) => walkable(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => wet(x + d[0], y + d[1]));
    let at = inland ? null : nearest(cx, cy, shoreOk, SHORE_FAR), shore = !!at;
    if (!at) { const far = nearest(cx, cy, (x, y) => !(x % 3) && !(y % 3) && walkable(x, y), 330); if (far) at = nearest(far.x, far.y, shoreOk, 6) || far; }   // a place out on the water (a reef): the nearest land to it, at its shore
    if (!at) return null;
    const key = q => q.x + ',' + q.y, seen = new Set([key(at)]), todo = [at], order = [];
    while (todo.length && order.length < n * 8 + 40) { const q = todo.shift(); order.push(q);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const o = { x: q.x + d[0], y: q.y + d[1] }; if (!seen.has(key(o)) && walkable(o.x, o.y)) { seen.add(key(o)); todo.push(o); } }); }
    const spots = [];
    order.forEach(q => { if (spots.length < n && !spots.some(o => Math.max(Math.abs(o.x - q.x), Math.abs(o.y - q.y)) < 2)) spots.push(q); });   // a step apart where there is room
    order.forEach(q => { if (spots.length < n && spots.indexOf(q) < 0) spots.push(q); });                                                       // shoulder to shoulder where there is not
    while (spots.length < n) spots.push(spots[spots.length % Math.max(1, spots.length)] || at);
    return { spots: spots.slice(0, n), shore, at };
  }
  const isAre = g => (g.many && g.who !== 'Everyone') ? ' are' : ' is';
  const LANDINGS = window.SURVIVOR_LANDINGS;                      // every landing on the set (set_landings.js; landingAt, below, works out where each one is and keeps it on the entry)
  const inPoly = (x, y, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [xi, yi] = L[i], [xj, yj] = L[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const boundOf = n => (G.ISLAND_SET.bounds || []).find(b => b.name === n);
  const midOf = b => { const xs = b.line.map(q => q[0]), ys = b.line.map(q => q[1]); return { x: Math.round(xs.reduce((a, v) => a + v, 0) / xs.length), y: Math.round(ys.reduce((a, v) => a + v, 0) / ys.length) }; };
  const shoreHere = (x, y) => walkable(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => wet(x + d[0], y + d[1]));
  function landingAt(L) {                                          // where the boat sets them down for this landing (worked out once)
    if (L.at !== undefined) return L.at;
    let at = null;
    if (L.pier != null) {                                          // the end of the pier that stands out in the water
      const pr = (G.ISLAND_SET.piers || [])[L.pier];
      if (pr) { const ends = [pr[0], pr[pr.length - 1]], water = e => { let n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (wet(e[0] + i, e[1] + j)) n++; return n; }, e = water(ends[0]) >= water(ends[1]) ? ends[0] : ends[1];
        at = nearest(e[0], e[1], walkable, 6); }
    } else if (L.beach) {                                          // the sandy shore of that place nearest its middle
      const b = boundOf(L.beach); if (b) { const m = midOf(b); at = nearest(m.x, m.y, (x, y) => inPoly(x, y, b.line) && shoreHere(x, y), 320) || nearest(m.x, m.y, shoreHere, 200); }
    } else if (L.near) { const b = boundOf(L.near); if (b) { const m = midOf(b); at = nearest(m.x, m.y, shoreHere, 60); if (!at) { const far = nearest(m.x, m.y, (x, y) => !(x % 3) && !(y % 3) && walkable(x, y), 330); if (far) at = nearest(far.x, far.y, shoreHere, 6) || far; } } }
    L.how = L.pier != null ? 'pier' : 'beach';
    return (L.at = at);
  }
  function landingFor(dest) {                                      // which landing takes a boat to this place
    if (dest.landing) return LANDINGS.find(L => L.id === dest.landing) || null;
    if (dest.area) { const L = LANDINGS.find(q => q.serves && q.serves.indexOf(dest.area) >= 0); if (L) return L; }
    let best = null, bd = 1e18; LANDINGS.forEach(L => { const a = landingAt(L); if (!a) return; const d = (a.x - dest.at.x) * (a.x - dest.at.x) + (a.y - dest.at.y) * (a.y - dest.at.y); if (d < bd) { bd = d; best = L; } });
    return best;
  }
  function stepsToward(a, b, n) {                                  // the first few steps of the trail from a toward b, as the game's walk letters
    const path = findPath(a, b); if (!path) return ''; let out = '', x = a.x, y = a.y;
    for (const [nx, ny] of path.slice(0, n)) { out += nx > x ? 'r' : nx < x ? 'l' : ny > y ? 'd' : 'u'; x = nx; y = ny; }
    return out;
  }
  /* SEVERAL TRIPS AT ONCE (Tom, 2026-12-03: "we're going to let the dungeon master ... just have control over the board and the
     pieces and how the pieces move"). Any tribe or player can be sent anywhere at any time, even while others are still out.
     Each trip is on its own; a group that lands where another group is already standing joins them "as one big group".
     Someone still on a boat cannot be sent again until they land. */
  let trips = [], boardFree = false, moveSheet = false;
  const lastTrip = () => trips[trips.length - 1] || null;
  const tripOf = p => trips.find(g => g.list.some(o => o.p === p)) || null;
  const travelling = g => g.phase !== 'there';
  function tribeLabel(ps) {                                         // who, in words: whole tribes by name, the rest by player
    const S = crew.season, all = i => people.filter(p => p.cast && !onLeave(p) && p.cast.tribe === i);
    const full = S.tribes.map((t, i) => i).filter(i => all(i).length && all(i).every(p => ps.includes(p)));
    if (full.length === S.tribes.length) return 'Everyone';
    const words = full.map(i => S.tribes[i].name).concat(ps.filter(p => !full.includes(p.cast ? p.cast.tribe : -1)).map(p => p.who));
    return words.length > 1 ? words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1] : words[0] || 'Nobody';
  }
  function groupsOf(list) {                                         // one group a tribe, each with its own boat
    const byT = {}; list.forEach(o => { const k = o.p.cast ? o.p.cast.tribe : 'x'; (byT[k] = byT[k] || []).push(o); });
    const cen = (L2, f) => L2.reduce((a, o) => { const q = f(o); return [a[0] + q.x / L2.length, a[1] + q.y / L2.length]; }, [0, 0]);
    return Object.keys(byT).map(k => { const L2 = byT[k], tr = crew.season.tribes[k]; return { list: L2, color: tr ? G.PAL[tr.color] : '#0a66d8', col: tr ? tr.color : null, name: tr ? tr.name : '', from: cen(L2, o => o.p), to: cen(L2, o => o.land || o.to), end: cen(L2, o => o.to) }; });
  }
  function unTrip(p) {                                              // take someone out of the trip they were standing in
    const g = tripOf(p); if (!g) return; g.list = g.list.filter(o => o.p !== p); g.groups = groupsOf(g.list);
    if (!g.list.length) { trips = trips.filter(x => x !== g); if (g.opening) dropHost(); } else g.who = tribeLabel(g.list.map(o => o.p));
  }
  function makeTrip(who, dest, snap, label, opt) {                 // dest: 'camp', or { name, at, area?, landing? }
    if (opening) finishOpening();                                  // sent off before the opening is over: it ends where it would have
    const onBoat = who.filter(p => { const g = tripOf(p); return g && travelling(g); });
    who = who.filter(p => !onBoat.includes(p));
    if (!who.length) { say(onBoat.length ? 'They are still on their way. Send them again once they land.' : 'Nobody to send.'); return null; }
    who.forEach(p => { offGather(p); unTrip(p); });
    if (!(opt && opt.event === 'exile')) who.forEach(p => { if (standOf(p) === 'exile') setStand(p, 'in'); });   // moved off Exile by any road (an event, or Move by hand): they are back in the game
    const home = dest === 'camp';
    let list, L = null, name = home ? 'camp' : dest.name, inland = false;
    if (home) list = who.map(p => ({ p, to: p.home }));
    else {
      if (atSet(dest)) { dest = Object.assign({}, dest, { at: { x: TSET().arrive.x, y: TSET().arrive.y } }); stools(who); }   // to the set: up the boardwalk to its gate; each walks in on their own
      L = landingFor(dest); const la = L && landingAt(L);
      if (!la) { say('That place cannot be reached by boat yet. Pick another.'); return null; }
      const far = Math.max(Math.abs(la.x - dest.at.x), Math.abs(la.y - dest.at.y)) > SHORE_FAR;   // the place is up the trail from its landing
      inland = far && !dest.landing;
      const Land = landing(la.x, la.y, who.length), There = inland ? landing(dest.at.x, dest.at.y, who.length, true) : Land;
      if (!Land || !There) { say('That place cannot be reached. Pick another.'); return null; }
      list = who.map((p, i) => ({ p, land: Land.spots[i], to: There.spots[i] }));
      if (dest.landing) name = L.name;
    }
    const mid = k => list.reduce((a, o) => [a[0] + (k ? o.to.x : o.p.x) / list.length, a[1] + (k ? o.to.y : o.p.y) / list.length], [0, 0]);
    list.forEach(o => { o.p.hold = true; o.p.route = null; });
    const la = L ? landingAt(L) : null;
    const g = { isTrip: true, list, phase: 'called', t: 0, snap, home, name, inland, landing: L ? L.name : null, how: L ? L.how : 'beach', from: mid(0), to: la && inland ? [la.x, la.y] : mid(1), end: mid(1), who: label || tribeLabel(who), many: who.length > 1, event: opt && opt.event || (!home && (dest.name === PLACES[1][1] || (dest.area && (boundOf(dest.area) || {}).kind === 'tribal')) ? 'tribal' : null) };   // Move to Tribal Council lines them up on their marks for the vote (Tom, 2026-12-03: bringing them in "is kind of the movement")
    g.groups = groupsOf(list); g.many = g.who === 'Everyone' || who.length > 1;
    trips.push(g);
    if (!snap) { boardFree = false; follow = null; if (tripView() === 'board') fitJourney(); }   // filmed (cineCam), or the whole journey in view as a board
    renderPanel(); say(g.who + isAre(g) + (snap ? ' snapped to ' : ' called to the boat for ') + (home ? 'home' : name) + (L && !snap && inland ? ', by ' + L.name : '') + '.');
    return g;
  }
  /* WHO IS TICKED (Tom, 2026-12-03: "check the box, like move this tribe, move this tribe ... or have a check mark on the players
     where I could just check the player and then check like the two other tribes"). Tribes and players, in any mix. */
  const movePick = new Set(), pickPeople = new Set();
  const ticked = () => people.filter(p => p.cast && !onLeave(p) && (movePick.has(p.cast.tribe) || pickPeople.has(p.who)));
  /* THE JOURNEY IN VIEW (Tom, 2026-12-03: on the trip to camp "the boats looked enormous ... just the zoom, the way that the zoom
     was. The boat sizes actually kind of looked okay"). The board view frames every trip under way, from where they set off to
     where they land, not the whole set, so the map is no further out than it needs to be. */
  /* THE WHOLE JOURNEY IN VIEW (Tom, 2026-12-04, from his Tribal run: "the map shows water while pieces move off screen"; the fix
     he asked for: fit every moving piece and where it is going, centred on the middle of them, inside the part of the map the
     panel does not cover). Everything a trip touches goes in the box: where each person stands, the boat's spot, every bend of
     its way across, the landing and the marks. The room left round the box is counted on the screen, not in tiles, so a token
     never sits under the search bar and its chips or half behind the panel's top edge, however far out the map has to go. */
  const ROOM = { top: 92, side: 50, bottom: 46 };                  // the search bar and chips above; a token and the name under it at the edges
  function fitRoom(b, maxS) {                                      // a box of tiles, in the part of the map that shows, with that room
    const seen = seenH(), w = Math.max(60, W - ROOM.side * 2), h = Math.max(60, seen - ROOM.top - ROOM.bottom);
    const s = Math.max(minS, Math.min(maxS || 2, w / ((b[2] - b[0] + 1) * T), h / ((b[3] - b[1] + 1) * T)));
    follow = null; flyTo((b[0] + b[2] + 1) / 2 * T, (b[1] + b[3] + 1) / 2 * T + (H / 2 - (ROOM.top + h / 2)) / s, s);
  }
  function journeyBox() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (x, y) => { if (!isFinite(x) || !isFinite(y)) return; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    trips.forEach(g => { if (g.snap || !travelling(g)) return;
      g.list.forEach(o => { if (!o.p.away) add(o.p.x, o.p.y); if (o.land) add(o.land.x, o.land.y); add(o.to.x, o.to.y); });
      g.groups.forEach(q => { [q.dock, q.muster, q.landDock].forEach(d => { if (d) add(d.x, d.y); }); if (q.route) q.route.forEach(r => add(r[0], r[1])); if (q.end) add(q.end[0], q.end[1]); }); });
    docks.forEach(d => add(d.at[0], d.at[1]));
    return x1 < x0 ? null : [x0, y0, x1, y1];
  }
  function fitJourney() { const b = journeyBox(); if (!b) return fitAll(); fitRoom(b); }
  let journeySig = '';                                             // the box grows as a trip goes on (the boat's spot, then its way across): fit again at each stage
  function keepJourney() { const sig = trips.filter(g => !g.snap && travelling(g)).map(g => g.phase + g.list.length).join('|'); if (sig === journeySig) return; journeySig = sig; if (sig) fitJourney(); }
  function startTrip() {
    const who = ticked(); if (!who.length) return say('Tick a tribe or a player first.');
    const dest = pickPlace === 'camp' ? 'camp' : (pickPlace && typeof pickPlace === 'object') ? pickPlace : placeDest(pickPlace);
    if (!dest) return say('Pick where first.');
    const g = makeTrip(who, dest, snapMove); if (!g) return;
    movePick.clear(); pickPeople.clear(); moveSheet = false; renderPanel();
  }
  const placeDest = i => { const P = PLACES[i]; if (!P) return null; const b = G.ISLAND_SET.boat.find(q => q.name === P[0]); return b ? { name: P[1], at: { x: b.x, y: b.y } } : null; };
  const WALKIN = BT.walkIn;                                            // ticks of the walk in from the landing before the cut (movie magic)
  function stepTrips() { trips.slice().forEach(stepTrip); }
  /* REAL BOATS (Tom, 2026-12-03: "there's an icon of a boat, but there's not actually a boat object that the actual players are
     getting into ... you could actually see the players getting in the boat"; then for a trip to camp: "all the players getting
     back into their boats ... the boat will go to the shore or to the dock ... all the players will get off the boat ... walk into
     a little group and then they will be released"). On Cinematic each tribe walks down to the water where its boat waits, they
     step in one by one, the boat crosses, pulls up at the landing, they step out one by one, and walk up together. Going home
     they walk up to their camp and are let go there. The boat is G.longboatPic (data.js): the tribe's own boat. */
  const BOARD_GAP = BT.boardGap, OUT_GAP = BT.outGap;                               // ticks between one person stepping in (or out) and the next
  const wetBy = (x, y, lim) => nearest(x, y, (i, j) => wet(i, j) && wet(i + 1, j) && wet(i - 1, j), lim || 12);   // a spot of water a boat fits in, near a tile
  let docks = [];                                                  // boats that have just pulled in, emptying: { at, col, dir, seats, list: [person], t0 }
  function stepTrip(g) {
    if (g.phase === 'there') return; g.t++;
    const sims = g.list.filter(o => !o.p.real), me = g.list.find(o => o.p.real);
    if (g.phase === 'called') {
      /* THEY GATHER FIRST (Tom, 2026-12-03: "your character would automatically start doing his little run, to the group where the
         group would gather, at the boat, and then they would all get in the boat"). On Cinematic each group runs together to the
         water's edge, where its boat waits, before they board. */
      if (g.t === 1 && !g.snap) g.groups.forEach(q => { const fx = Math.round(q.from[0]), fy = Math.round(q.from[1]), tb = q.list[0] && q.list[0].p.cast ? q.list[0].p.cast.tribe : -1, mb = moored[tb] && Math.max(Math.abs(moored[tb].x - fx), Math.abs(moored[tb].y - fy)) < 40 ? moored[tb] : null;   // their boat from the marooning is still at the beach: back into it
        const c = mb ? (nearest(mb.x, mb.y, shoreHere, 12) || nearest(fx, fy, shoreHere, 30)) : (nearest(fx, fy, shoreHere, 30) || nearest(fx, fy, walkable, 30)); if (!c) return; q.muster = c; q.dock = mb || wetBy(c.x, c.y, 8); if (mb) { delete moored[tb]; q.dir = mb.dir; } q.list.forEach((o, k) => { if (o.p.real) return; const spot = nearest(c.x + (k % 3) - 1, c.y + Math.floor(k / 3) - 1, walkable, 6) || c; routeTo(o.p, spot, 40); }); });
      if (g.t === 1 && !g.snap && me) { const q = g.groups.find(q2 => q2.list.includes(me)); if (q && q.muster) { const w = stepsToward({ x: me.p.x, y: me.p.y }, q.muster, 40); if (w) hostCmd({ cmd: 'walk', path: w, face: 'down' }); } }
      const gathered = g.snap || g.t > 200 || (g.t > 50 && sims.every(o => !o.p.route));
      if (!gathered) return;
      if (g.snap) { g.phase = 'boat'; g.t = 0; sims.forEach(o => { o.p.away = true; o.p.route = null; }); setSail(g); }
      else { g.phase = 'board'; g.t = 0; sims.forEach(o => { o.p.route = null; }); }
      renderPanel();
    } else if (g.phase === 'board') {                                          // one by one into the boat
      let left = 0; g.groups.forEach(q => q.list.filter(o => !o.p.real).forEach((o, k) => { if (g.t >= 6 + k * BOARD_GAP) { if (!o.p.away) { o.p.away = true; o.p.dir = 'right'; } } else left++; }));
      if (!left && g.t > 6 + 6 * BOARD_GAP + 16) { g.phase = 'boat'; g.t = 0; setSail(g); renderPanel(); }
    } else if (g.phase === 'boat' && g.t > (g.snap ? 2 : RIDE)) {               // set down at the landing (or, on a snap, straight where they are going)
      const walkIn = g.inland && !g.snap, cine = !g.snap;
      g.list.forEach(o => { const p = o.p, at = walkIn ? o.land : o.to; p.spot = g.home ? null : { x: o.to.x, y: o.to.y }; if (g.home && !cine) p.hold = false; if (p.real) return; p.away = false; p.x = at.x; p.y = at.y; p.dir = 'down'; p.trail = []; snap(p); });
      if (cine) unload(g);
      if (g.home) { g.list.forEach(o => { if (o.p.cast) delete o.p.cast.unplaced; }); trips = trips.filter(x => x !== g); follow = null; if (!g.snap && !trips.some(x => travelling(x) && !x.snap)) zoomToParty(g); say(g.who + isAre(g) + (cine ? ' pulling in at camp.' : ' back at camp.')); }
      else if (walkIn) { g.phase = 'walk'; g.t = -(OUT_GAP * 6 + 10); sims.forEach(o => { o.p.hold = true; }); say(g.who + isAre(g) + ' at ' + g.landing + ', walking up to ' + g.name + '.'); }
      else arrive(g);
      renderPanel();
    } else if (g.phase === 'walk') {                                            // a few steps up the trail, then a cut: they are there
      sims.forEach(o => { const p = o.p; if (g.t > 0 && g.t % 12 === 0 && !p.away) { const st = findPath({ x: p.x, y: p.y }, o.to); if (st && st.length) { const [nx, ny] = st[0]; p.dir = nx > p.x ? 'right' : nx < p.x ? 'left' : ny > p.y ? 'down' : 'up'; p.x = nx; p.y = ny; snap(p); } } });
      if (g.t > WALKIN) { sims.forEach(o => { const p = o.p; p.hold = true; p.away = false; p.x = o.to.x; p.y = o.to.y; p.dir = 'down'; p.trail = []; snap(p); }); arrive(g); renderPanel(); }
    }
  }
  function setSail(g) {                                           // the way across: from the boat's spot in the water to the water off the landing
    const me = g.list.find(o => o.p.real);
    if (!g.snap) g.groups.forEach(q => {
      const a = q.dock ? [q.dock.x, q.dock.y] : (q.muster ? [q.muster.x, q.muster.y] : q.from), e = wetBy(Math.round(q.to[0]), Math.round(q.to[1]), 14);
      q.from = a; q.landDock = e; q.route = waterRoute(a, e ? [e.x, e.y] : q.to);
    });
    if (!g.snap) g.route = waterRoute(g.from, g.to);
    if (me) {
      const q = g.groups.find(q2 => q2.list.includes(me)); let land = null, walk = g.inland && !g.snap && me.land ? stepsToward(me.land, me.to, 5) : '';
      if (walk) land = me.land; else if (!g.snap && q && q.landDock) { const sh = nearest(q.landDock.x, q.landDock.y, shoreHere, 10); const w2 = sh ? stepsToward(sh, me.to, 8) : ''; if (w2) { land = sh; walk = w2; } }   // off the boat at the water, a few steps up with the tribe, then there
      hostCmd({ cmd: 'boat', text: g.home ? 'THE BOAT TAKES YOU HOME' : ('TO ' + g.name.toUpperCase()).slice(0, 26), to: me.to, land, walk, how: g.how, fast: !!g.snap, route: q && q.route ? q.route.map(v => [Math.round(v[0]), Math.round(v[1])]) : null, mates: q ? q.list.length : 1, buff: me.p.tribe ? me.p.tribe.color : null, riders: q ? q.list.map(o => o.p.host ? { host: true } : { look: o.p.cast ? o.p.cast.look : null, buff: o.p.tribe ? o.p.tribe.color : null }) : null });
      if (g.home) hostCmd({ cmd: 'free' });
    }
  }
  function unload(g) {                                            // the boat pulls in: they step out one by one, then walk up together
    g.groups.forEach(q => {
      const list = q.list.map(o => o.p).filter(p => !p.real), last = q.route ? q.route[q.route.length - 2] || q.from : q.from, end = q.landDock ? [q.landDock.x, q.landDock.y] : q.to;
      docks.push({ at: end, col: q.col, dir: q.dir || dir4(end[0] - last[0], end[1] - last[1]), seats: q.list.length, list, t0: tick });
      list.forEach((p, k) => { p.away = true; p.outAt = tick + 10 + k * OUT_GAP;
        if (g.home) { const goal = { x: p.x, y: p.y }, sh = q.landDock ? (nearest(q.landDock.x, q.landDock.y, shoreHere, 10) || goal) : goal; p.x = sh.x; p.y = sh.y; p.hold = true; p.afterOut = () => { p.then = () => { p.hold = false; p.dir = 'down'; }; if (!routeTo(p, goal, 120)) { p.x = goal.x; p.y = goal.y; p.hold = false; } }; }   // home: up the beach to camp, then free
      });
    });
  }
  function stepDocks() {
    docks.forEach(d => d.list.forEach(p => { if (p.away && p.outAt && tick >= p.outAt) { p.away = false; p.outAt = 0; p.trail = []; snap(p); if (p.afterOut) { const f = p.afterOut; p.afterOut = null; f(); } } }));
    docks = docks.filter(d => d.list.some(p => p.outAt) || tick - d.t0 < d.list.length * OUT_GAP + 70);
  }
  function arrive(g) {                                              // they are there. Others already standing there: one big group
    g.phase = 'there'; follow = null; g.list.forEach(o => { if (o.p.cast) delete o.p.cast.unplaced; });
    if (g.event === 'exile') { tripRoam(g); return; }             // on Exile: nobody to stand with, no marks; free on the beach at once (their standing keeps every event off them)
    const other = trips.find(x => x !== g && x.phase === 'there' && !x.home && x.name === g.name);
    let into = g;
    if (other) { other.list = other.list.concat(g.list); other.groups = groupsOf(other.list); other.who = tribeLabel(other.list.map(o => o.p)); other.many = true; other.event = other.event || g.event; trips = trips.filter(x => x !== g); into = other; }
    if (into.event && (gath && gath.trip === into)) joinGather(g.list);
    else if (into.event) formGather(into);
    const still = trips.some(x => travelling(x) && !x.snap);
    if (!gath || gath.trip !== into) { if (!still || into.snap) { if (g.snap) { const c = g.end; flyTo((c[0] + 0.5) * T, (c[1] + 0.5) * T, Math.min(2.2, W / (22 * T))); } else zoomToParty(into); } }
    say(into.who + isAre(into) + ' at ' + into.name + '.');
  }
  function tripRoam(g) {                                          // let them go about
    g = g || trips.find(x => x.phase === 'there'); if (!g || g.phase !== 'there') return;
    const up = gath && gath.trip === g && gath.set ? g.list.map(o => o.p).filter(p => p.sat) : [];
    if (gath && gath.trip === g) endGather(); if (g.opening) dropHost();
    up.forEach(p => { p.sat = true; standUp(p); });
    g.list.forEach(o => { o.p.hold = false; }); if (g.list.some(o => o.p.real)) hostCmd({ cmd: 'free' });
    trips = trips.filter(x => x !== g); renderPanel(); say(g.who + isAre(g) + ' free to roam ' + g.name + '.');
  }
  function tripHome(g, how) {                                     // the boat takes them back, a boat a tribe (how: an event's own Cinematic or Snap; Move's, when not said)
    g = g || trips.find(x => x.phase === 'there'); if (!g || g.phase !== 'there') return;
    if (gath && gath.trip === g) endGather();
    const ps = g.list.map(o => o.p); trips = trips.filter(x => x !== g); makeTrip(ps, 'camp', how == null ? snapMove : how, g.who);
  }
  function clearMoves() {                                         // reset: nobody is held, everybody is at home
    endGather(); if (opening) finishOpening(); if (trips.some(g => g.opening)) dropHost(); docks = []; moored = {}; trips.forEach(g => g.list.forEach(o => { const p = o.p; p.hold = false; p.away = false; p.route = null; if (!p.real) { p.x = p.home.x; p.y = p.home.y; snap(p); } })); trips = []; hostCmd({ cmd: 'free' });
  }
  function routeTo(p, to, lim) {                                  // walk someone the host page moves there, a tile at a time (on the trail)
    const path = findPath({ x: p.x, y: p.y }, to); if (!path || !path.length) return false;
    let x = p.x, y = p.y; p.route = path.slice(0, lim || 400).map(([nx, ny]) => { const d = nx > x ? 'right' : nx < x ? 'left' : ny > y ? 'down' : 'up'; x = nx; y = ny; return [nx, ny, d]; }); return true;
  }
  /* A GATHERING (Tribal Council, a challenge): built on a trip. When an event's trip lands, each tribe walks to its marks, two
     abreast with a gap between tribes, close enough that a player at the back still sees the host. A tribe that lands there
     later joins on the end. Send home is the trip home. */
  function formGather(g) {
    const S = TSET();
    if (g.event === 'tribal' && S && S.near(g.end[0], g.end[1], S.R + 30)) {        // the Tribal Council set: no marks; seats, the host's mat, the booth
      gath = { trip: g, set: true, place: [null, g.name, g.name.toUpperCase()], phase: 'walking', t: 0, list: [], tribes: [], host: { x: S.host.x, y: S.host.y }, booth: { x: S.booth.stand.x, y: S.booth.stand.y }, who: g.who, snap: g.snap };
      joinGather(g.list); follow = null; flyTo((S.c.x + 0.5) * T, (S.c.y + 0.5) * T, Math.min(2.2, W / (24 * T))); return;
    }
    const ts = []; g.list.forEach(o => { const k = o.p.cast ? o.p.cast.tribe : 0; if (!ts.includes(k)) ts.push(k); });
    const rows = Math.max(1, ...ts.map(i => Math.ceil(g.list.filter(o => o.p.cast && o.p.cast.tribe === i).length / 2))), w = ts.length * 3 - 1;
    const at = clearGround(Math.round(g.end[0]), Math.round(g.end[1]), w + 9, rows + 4) || { x: Math.round(g.end[0]) - (w >> 1), y: Math.round(g.end[1]) - 2 };
    gath = { trip: g, place: [null, g.name, g.name.toUpperCase()], phase: 'walking', t: 0, list: [], at, tribes: [], rows, host: { x: at.x + 1 + (w >> 1), y: at.y }, booth: { x: at.x + w + 3, y: at.y + 1 }, aisle: at.y + 2 + rows, who: g.who, snap: g.snap };
    joinGather(g.list);
    follow = null; flyTo((gath.host.x + 0.5) * T, (gath.host.y + 4) * T, Math.min(2.2, W / (15 * T)));
  }
  /* AT THE SET (Tom, 2026-12-03: "once everyone's in the area, they'll all have an opportunity to run around and look at some stuff
     and find the fire pit and dip their torch, and then take a seat"). Nobody is put anywhere. The player on this device walks in
     on their own (let go here); the ones this page plays walk in, dip at the fire and take a free stump. */
  const seatFree = (s, ga) => !ga.list.some(o => o.mark && o.mark.x === s.x && o.mark.y === s.y) && !people.some(q => q.x === s.x && q.y === s.y && q.cast);
  function sitDown(p, s) { p.route = null; p.x = s.x; p.y = s.y; p.dir = s.face; p.sat = true; p.trail = []; snap(p); }
  /* A PRETEND PLAYER DOES THE WHOLE TORCH ROUTINE (Tom, 2026-12-04: "when everyone went to tribal ... they all went right to their
     seats. But we had talked about everyone ... having to go grab their torch"; the voted-out one "does not have anything in
     hand"; "accurate test areas are very important to me"). Like a real player: find a torch the host has put out near the set,
     walk to it and pick it up (it leaves the ground), light it at the fire, then sit with it standing behind the stump. No torch
     to be found: they wait where they are, and look again every second, until the host puts one out. One they already carry
     (taken home from the last Tribal) is used again. p.torch: 'unlit', 'lit' or 'out' (snuffed). */
  const torchClaim = new WeakSet();
  const torchNear = (S, p) => (crew.ground || []).filter(g => g.map === 'world' && (g.item === 'torch' || g.item === 'torch_l') && !torchClaim.has(g) && S.near(g.x, g.y, S.R + 36)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
  function torchAndSit(e, S, snapNow) {
    const p = e.p, seat = e.mark, sit = () => { p.torch = 'lit'; sitDown(p, seat); };
    const dipThenSit = () => { const toSeat = () => { p.torch = 'lit'; if (!routeTo(p, seat)) sitDown(p, seat); else p.then = () => sitDown(p, seat); }; if (e.dip && routeTo(p, e.dip)) p.then = () => { p.dir = e.dip.face; p.torch = 'lit'; setTimeout(toSeat, 500); }; else toSeat(); };   // a moment at the fire: the dip
    if (p.torch) { e.noTorch = false; return snapNow ? sit() : dipThenSit(); }
    const g = torchNear(S, p); if (!g) { e.noTorch = true; return; }
    e.noTorch = false; torchClaim.add(g);
    const take = () => { crew.ground = (crew.ground || []).filter(q => q !== g); p.torch = g.item === 'torch_l' ? 'lit' : 'unlit'; save(); };
    if (snapNow) { take(); return sit(); }
    if (routeTo(p, { x: g.x, y: g.y })) p.then = () => { take(); dipThenSit(); }; else { take(); dipThenSit(); }
  }
  function joinSet(list) {
    const ga = gath, S = TSET();
    list.forEach(o => {
      if (ga.list.some(e => e.p === o.p)) return;
      const k = o.p.cast ? o.p.cast.tribe : 0; if (!ga.tribes.includes(k)) ga.tribes.push(k);
      const e = { p: o.p, mark: null }; ga.list.push(e); o.p.sat = false;
      if (o.p.real) { hostCmd({ cmd: 'free' }); return; }                          // their own feet from here
      const seat = S.seats.find(s => seatFree(s, ga)); if (!seat) { o.p.sat = true; return; }   // more people than stumps: they stand
      e.mark = { x: seat.x, y: seat.y, face: seat.face }; e.dip = S.dipAt[(ga.list.length - 1) % S.dipAt.length];
      torchAndSit(e, S, ga.snap);
    });
    ga.t = 0; if (ga.phase === 'locked') ga.phase = 'walking'; ga.who = ga.trip.who;
  }
  function joinGather(list) {
    const ga = gath; if (!ga) return;
    if (ga.set) return joinSet(list);
    list.forEach(o => { const k = o.p.cast ? o.p.cast.tribe : 0; if (!ga.tribes.includes(k)) ga.tribes.push(k); });
    list.forEach(o => {
      const k = ga.tribes.indexOf(o.p.cast ? o.p.cast.tribe : 0), m = ga.list.filter(q => (q.p.cast ? q.p.cast.tribe : 0) === ga.tribes[k]).length;
      let mark = { x: ga.at.x + 1 + k * 3 + m % 2, y: ga.at.y + 2 + Math.floor(m / 2) }; if (!walkable(mark.x, mark.y) && !people.some(q => q.x === mark.x && q.y === mark.y)) mark = nearest(mark.x, mark.y, walkable, 4) || mark;
      const e = { p: o.p, mark }; ga.list.push(e);
      if (o.p.real) { const w = stepsToward(o.to ? { x: o.to.x, y: o.to.y } : { x: o.p.x, y: o.p.y }, mark, 60); if (w && !ga.snap) hostCmd({ cmd: 'walk', path: w, face: 'up' }); else if (ga.snap) hostCmd({ cmd: 'boat', to: mark, fast: true, face: 'up' }); }
      else if (ga.snap || !routeTo(o.p, mark)) { o.p.x = mark.x; o.p.y = mark.y; o.p.dir = 'up'; o.p.trail = []; snap(o.p); }
      else o.p.then = () => { o.p.dir = 'up'; };
    });
    const w = ga.tribes.length * 3 - 1; ga.booth.x = ga.at.x + w + 3; ga.aisle = Math.max(ga.aisle, ...ga.list.map(e => e.mark.y + 1));
    if (ga.phase === 'locked') ga.phase = 'walking'; ga.t = 0; ga.who = ga.trip.who;
  }
  function offGather(p) { if (!gath) return; gath.list = gath.list.filter(o => o.p !== p); if (!gath.list.length) endGather(); }
  /* THE SNUFF (Tom, 2026-12-03: "The host triggers the snuffing: the voted-out player gets up, brings their torch over and it is
     snuffed, with no control of their own"). Up from their stump with their torch, round to the ring of pebbles in front of the host,
     snuffed (smoke, and THE TRIBE HAS SPOKEN on the players' screens), then out of the gate at the back and off the set. */
  /* IN THE SHOW'S ORDER, THREE STEPS (Tom, 2026-12-04: "you might need to rethink how you do the message about the tribe [has
     spoken] ... and the snuff. I don't know if that's in the right order"; then "Yes" to: Bring your torch, Snuff, Time to go).
     1 BRING YOUR TORCH: up from their stump with it, round to the pebbles in front of the host.  2 SNUFF: the host's line and the
     smoke together.  3 TIME TO GO: out of the gate at the back, off the set. The host presses each. */
  let snuff = null, hostPuff = null;                                              // { name, stage: 'walking' | 'there' | 'snuffed' }
  function snuffBring(name) {
    const S = TSET(), g = gath, e = g && g.list.find(o => o.p.who === name); if (!S || !e) return;
    const p = e.p, sp = S.snuff, spot = { x: sp.x, y: sp.y }; snuff = { name, e, stage: 'walking' };
    const there = () => { if (snuff && snuff.e === e) { snuff.stage = 'there'; renderPanel(); } };
    p.sat = false;
    if (p.real) { const path = stepsToward({ x: p.x, y: p.y }, spot); hostCmd({ cmd: 'snuff', stage: 'take' }); hostCmd({ cmd: 'walk', path, face: sp.face }); setTimeout(there, path.length * 270 + 400); return; }
    p.hold = true; const at = () => { p.dir = sp.face; there(); };
    if (routeTo(p, spot)) p.then = at; else { p.x = spot.x; p.y = spot.y; snap(p); at(); }
  }
  function snuffDo() {
    const S = TSET(); if (!snuff || snuff.stage !== 'there' || !S) return; const name = snuff.name, p = snuff.e.p;
    const spoken = name.charAt(0) + name.slice(1).toLowerCase() + ', the tribe has spoken.';   // pops up by itself (Tom, 2026-12-04: "Let's have it pop up and then change it later if we want")
    if (chan) chan.postMessage({ t: 'snuff', x: S.snuff.x, y: S.snuff.y });
    if (p.real) hostCmd({ cmd: 'snuff', stage: 'out' });
    if (people.some(q => q.real)) { hostCmd({ cmd: 'say', text: spoken }); hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: name }); }
    if (!p.real) p.torch = 'out'; hostPuff = { x: S.snuff.x, y: S.snuff.y, t: 0 };   // on the host's own map too (Tom, 2026-12-04: on the Host side, 'nothing happens')
    say(spoken); snuff.stage = 'snuffed'; renderPanel();
  }
  /* THE SNUFFED TORCH STAYS (the show keeps it in the background at later Tribals; Tom, 2026-12-04: "maybe it should just stand there
     snuffed as a record"; in a row behind the host, named when tapped: "that would be funny"). It stands by the wall on the
     host's side of the ring, it is not a torch any more (it does not count, and cannot be picked up), and it knows whose it was. */
  function snuffSpots(S) { const out = [], hx = Math.sign(S.host.x - S.c.x), hy = Math.sign(S.host.y - S.c.y); for (let k = 0; k < 24; k++) { const side = k % 2 ? 1 : -1, a = (0.34 + Math.floor(k / 2) * 0.13) * side, r = S.R - 2, u = Math.round(r * Math.cos(a)), w = Math.round(r * Math.sin(a)), x = S.c.x + (hx ? hx * u : w), y = S.c.y + (hx ? w : hy * u); if (S.at(x, y) === 'Qd' && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !out.some(o => o.x === x && o.y === y)) out.push({ x, y }); } return out; }
  function snuffKeep(S, name) { const q = snuffSpots(S)[0]; if (!q) return; (crew.ground = crew.ground || []).push({ map: 'world', x: q.x, y: q.y, item: 'torch_x', by: 'HOST', name, crew: true }); save(); }
  function snuffGo() {
    const S = TSET(); if (!snuff || snuff.stage !== 'snuffed' || !S) return; const e = snuff.e, p = e.p; snuff = null; snuffGone = e;
    S.setShut(false);
    snuffKeep(S, p.who); if (p.real) hostCmd({ cmd: 'snuff', stage: 'leave' }); else delete p.torch;   // they walk out without it
    if (p.real) { const out = stepsToward({ x: S.snuff.x, y: S.snuff.y }, S.outEnd); hostCmd({ cmd: 'walk', path: out, face: 'right' }); }
    else if (!routeTo(p, S.outEnd)) { p.x = S.outEnd.x; p.y = S.outEnd.y; snap(p); }
    if (gath) S.setShut(true);
    if (gath) gath.list = gath.list.filter(o => o !== e);       // off Tribal's list: the rest are still held in their seats
    say("It's time for you to go.");
  }
  /* BOOTED (Tom, 2026-12-04: the voted-out player is "escorted out, onto the boardwalk, out of the council area, and then
     it stands on the end there. That could be the opportunity for the host to keep the mic open for them until the host decides,
     all right, you've been talking long enough, and then he can just boot them right then and there"; after that "they would be
     out of the server. And if they tried to get back in, they would just be stuck at the logo"). After "It's time for you to
     go" they stand at the end of the boardwalk until the host presses Boot. Then they are gone from the island: off the map,
     and their own screen is the logo and nothing else, for good (cast.gone, kept with the season). The mic while they stand
     there and the closing confessional come with Discord and recording. */
  const waitingBoot = () => (snuffGone && snuffGone.p && snuffGone.p.cast && snuffGone.p.cast.out && !snuffGone.p.cast.gone) ? snuffGone : null;
  function bootOut() {
    const e = waitingBoot(); if (!e) return; const p = e.p, c = p.cast; c.gone = true;
    p.route = null; p.then = null; p.away = true; p.hold = true; p.trail = []; Object.keys(cardIn).forEach(k => { if (cardIn[k] === p.who) delete cardIn[k]; }); if (follow === p.who) follow = null;
    save(); sendJoin(); hostCmd({ cmd: 'cut', title: 'GONE', sub: p.who }); say(p.who + ' is out of the game.'); renderPanel(); renderCard();
  }
  /* BACK A STEP after the snuff (the sweep, 2026-12-04: "Back a step" un-read the votes but left the player standing outside, or
     stuck at the pebbles). Whoever was walked out comes back inside and is on Tribal's list again: a pretend player straight to
     their stump, a real one in through the gate to light up and sit again like anyone else. */
  let snuffGone = null;
  function snuffUndo() {
    const S = TSET(), e = (snuff && snuff.e) || snuffGone; snuff = null; snuffGone = null; if (!S || !gath || !e) return;
    if (e.p.cast && e.p.cast.gone) { delete e.p.cast.gone; e.p.away = false; save(); sendJoin(); }   // booted, and he went back a step: they are in the game again
    { const n = (crew.ground || []).length; crew.ground = (crew.ground || []).filter(g => !(g.item === 'torch_x' && g.name === e.p.who)); if (crew.ground.length !== n) { save(); if (e.p.real) hostCmd({ cmd: 'snuff', stage: 'back' }); else e.p.torch = 'lit'; } }   // Back a step: the record comes down and the torch is theirs again
    const p = e.p; if (!gath.list.includes(e)) gath.list.push(e);
    if (p.real) { S.setShut(false); hostCmd({ cmd: 'walk', path: stepsToward({ x: p.x, y: p.y }, S.arrive), face: 'up' }); S.setShut(true); return; }
    p.hold = true; p.then = null; p.trail = [];
    if (e.mark) { p.x = e.mark.x; p.y = e.mark.y; p.sat = true; if (p.torch) p.torch = 'lit'; snap(p); }
  }
  function snuffWalk(name) {                                     // all three in a row (tests)
    snuffBring(name); const t0 = Date.now(), tick = () => { if (!snuff) return; if (snuff.stage === 'there') { snuffDo(); setTimeout(snuffGo, 2600); return; } if (Date.now() - t0 < 30000) setTimeout(tick, 200); }; tick();
  }
  function setGates(on) { const S = TSET(); if (!S || S.shut === on) return; S.setShut(on); if (chan) chan.postMessage({ t: 'tribal', shut: on }); }
  function endGather() { if (!gath) return; snuff = null; if (gath.set) { setGates(false); gath.list.forEach(o => { o.p.sat = false; }); } const h = people.findIndex(p => p.host && !p.roam); if (h >= 0) people.splice(h, 1); gath = null; tc = null; }
  function stepGather() {
    const g = gath; if (!g) return; g.t++;
    if (g.set) {
      const S = TSET();
      g.list.forEach(o => { if (o.p.real) o.mark = o.p.seat ? { x: o.p.seat.x, y: o.p.seat.y, face: (S.seatAt(o.p.seat.x, o.p.seat.y) || {}).face || 'left' } : null; });
      if (!S.shut && g.list.every(o => S.inside(o.p.x, o.p.y) || o.p.sat)) setGates(true);   // everyone is in: the gates shut behind them (held until the host sends them home)
      if (g.t % 30 === 0) { const was = g.list.filter(o => o.noTorch).length; g.list.forEach(o => { if (!o.p.real && o.noTorch && o.mark && !o.p.route) torchAndSit(o, S, g.snap); }); if (was !== g.list.filter(o => o.noTorch).length) renderPanel(); }   // waiting for a torch: look again
      const seated = g.list.every(o => o.p.real ? !!o.p.seat : o.p.sat);
      if (g.phase === 'walking' && seated && g.list.length) {
        g.phase = 'locked'; g.t = 0;
        if (!people.some(p => p.host && !p.roam) && !hostStepIn(g.host, g.host)) { people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: S.host.face, seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]); }
        renderPanel(); say('Everyone is in their seat.');
      } else if (g.phase === 'locked' && !seated && !tc) { g.phase = 'walking'; renderPanel(); }
      return;
    }
    if (g.phase === 'walking' && g.t > (g.snap ? 2 : 30) && g.list.every(o => o.p.real || !o.p.route)) {
      g.phase = 'locked'; g.t = 0;
      if (!people.some(p => p.host && !p.roam) && !hostStepIn(g.host, g.host)) { people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: 'down', seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]); }
      renderPanel(); say('Everyone is on their mark.');
    }
  }
  /* LABELS IN THE WATER (Tom, 2026-12-02: "the text labels are too big when zoomed out blocking the island. they need to
     move into the water with thin lines pointing to the zone"). Far out, every name on the map (an island, a tribe) is a
     small tag set down on open sea beside what it names, with a thin line to it. Each tag takes the nearest free spot:
     on the screen, on water, clear of the corner buttons and of the tags already down. */
  const SEAT = 'WKLR', onSea = (sx, sy) => { const t = G.islandGround(Math.floor((sx - view.x) / view.s / T), Math.floor((sy - view.y) / view.s / T)); return t == null || SEAT.includes(t); };
  /* STEADY TAGS (Tom, 2026-12-03: "the labels feel glitchy. They jump all around ... While I'm pinching to zoom. And moving it
     around, they kind of blink"; keep them, "just trying to make them a little smarter"). A tag keeps its place beside what
     it names. While a finger is on the map, or the map is still gliding, no tag looks for a new spot: each rides along with
     its place. Once the map settles, a tag that no longer fits (off the screen, over land, on another tag) finds the
     nearest spot that does and slides there. A tag that still fits never moves. */
  let tagMemo = { at: {} }, tagOff = {}, viewWas = '', viewMoved = 0;
  const HOLD_TAGS = 280;                                         // ms the map must be still before a tag may look for a new spot
  function seaTags(tags) {                                       // tags: { id, text, ax, ay, r, col, dot }
    const vk = Math.round(view.x) + ',' + Math.round(view.y) + ',' + view.s.toFixed(4) + ',' + W + ',' + H, now = performance.now();
    if (vk !== viewWas) { viewWas = vk; viewMoved = now; }
    const still = now - viewMoved > HOLD_TAGS && !pts.size && !fly;
    if (!tags.length) { tagMemo = { at: {} }; return; }
    ctx.save(); ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const keep = [[0, 0, 104, 112], [W - 104, 0, W, 112], [W - 104, H - 290, W, H]], hit = (R, q) => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1];
    const mx = tags.reduce((a, t) => a + t.ax, 0) / tags.length, my = tags.reduce((a, t) => a + t.ay, 0) / tags.length, down = [], at = {};
    const lands = tags.filter(t => t.r > 8).map(t => [t.ax - t.r, t.ay - t.r, t.ax + t.r, t.ay + t.r, t.id]);
    const fits = (t, x, y, w, h) => { const R = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      return !(R[0] < 4 || R[2] > W - 4 || R[1] < 4 || R[3] > H - 4 || keep.some(q => hit(R, q)) || down.some(q => hit(R, [q[0] - 4, q[1] - 4, q[2] + 4, q[3] + 4])) || lands.some(q => q[4] !== t.id && hit(R, q)))
        && [[x, y], [R[0], R[1]], [R[2], R[1]], [R[0], R[3]], [R[2], R[3]]].every(q => onSea(q[0], q[1])); };
    const place = (t, w, h) => { const a0 = (t.ax === mx && t.ay === my) ? -Math.PI / 2 : Math.atan2(t.ay - my, t.ax - mx);
      for (let d = t.r + 16; d <= t.r + 150; d += 18) for (let k = 0; k < 12; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = t.ax + Math.cos(a) * (d + w / 2 * Math.abs(Math.cos(a))), y = t.ay + Math.sin(a) * d; if (fits(t, x, y, w, h)) return [x, y]; }
      return [Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, t.ax)), Math.max(124, Math.min(H - 14, t.ay - t.r - 16))]; };
    tags.forEach(t => { const w = ctx.measureText(t.text).width + (t.dot ? 24 : 12), h = 18; let o = tagOff[t.id];
      if (!o) { const q = place(t, w, h); o = tagOff[t.id] = { ox: q[0] - t.ax, oy: q[1] - t.ay, gx: q[0] - t.ax, gy: q[1] - t.ay }; }
      else if (still && !fits(t, t.ax + o.gx, t.ay + o.gy, w, h)) { const q = place(t, w, h); o.gx = q[0] - t.ax; o.gy = q[1] - t.ay; }   // settled, and its spot no longer works: a new goal
      if (still) { const dx = o.gx - o.ox, dy = o.gy - o.oy, d = Math.hypot(dx, dy), step = Math.min(d, Math.max(1, Math.min(14, d * 0.2))); if (d < 0.5) { o.ox = o.gx; o.oy = o.gy; } else { o.ox += dx / d * step; o.oy += dy / d * step; } }   // slide to it, never jump (at most 14 px a frame)
      const x = t.ax + o.ox, y = t.ay + o.oy; down.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]); at[t.id] = [x, y, w, h, t.ax, t.ay]; });
    Object.keys(tagOff).forEach(k => { if (!at[k]) delete tagOff[k]; });   // a tag gone from the map forgets its spot
    tagMemo = { at };
    tags.forEach(t => { const q = at[t.id], x = q[0], y = q[1], w = q[2], h = q[3], ex = Math.max(x - w / 2, Math.min(x + w / 2, t.ax)), ey = Math.max(y - h / 2, Math.min(y + h / 2, t.ay));
      ctx.globalAlpha = t.dim ? 0.45 : 1; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(t.ax, t.ay); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(t.ax, t.ay, 2, 0, 6.3); ctx.fill();
      ctx.fillStyle = t.dot ? '#fff' : t.col; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h / 2, w, h, 9) : ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); if (!t.dot) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); }
      if (t.dot) { ctx.fillStyle = t.col; ctx.beginPath(); ctx.arc(x - w / 2 + 9, y, 4.5, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1c1c1e'; ctx.fillText(t.text, x + 6, y + 0.5); } else { ctx.fillStyle = '#fff'; ctx.fillText(t.text, x, y + 0.5); } });
    ctx.restore();
  }
  /* BOAT TAGS (Tom, 2026-12-03: "every coast or something has like a little line with a little boat icon. So you can press that
     boat icon ... an easier way of being able to touch things and send things from one coast to another on the map without
     having to zoom in and wonder where you are"). While the host is sending a boat, every landing is a small tag out on the
     water, in its island's colour, with a thin line to where the boat lands. Tap one: that is where the boat goes. */
  const boatPicking = () => tab === 'cast' && moveSheet && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') && mode === 'island';
  const landingIsle = L => { const n = L.pier != null ? (['Mana', 'Mana', 'Tavua', 'Tavua', 'Malolo'][L.pier]) : ((L.beach || L.near || '').split(':')[0] || 'Sandbank'); return title(n.indexOf(':') < 0 && /SANDBANK/.test(n) ? 'Sandbank' : n); };
  function landingTags(X, Y) {                                     // one tag a landing; an island seen from far off gets one tag for all its landings, which zooms to it
    const out = [], by = {};
    LANDINGS.forEach(L => { const a = landingAt(L); if (!a) return; const i = landingIsle(L); (by[i] = by[i] || []).push([L, X((a.x + 0.5) * T), Y((a.y + 0.5) * T)]); });
    Object.keys(by).forEach(isle => {
      const q = by[isle], xs = q.map(e => e[1]), ys = q.map(e => e[2]), span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      if (q.length > 1 && span < 18 * q.length) {                    // too close together to tell apart: the island's own tag
        const cx = xs.reduce((a, v) => a + v, 0) / q.length, cy = ys.reduce((a, v) => a + v, 0) / q.length; if (cx < -60 || cx > W + 60 || cy < -60 || cy > H + 60) return;
        out.push({ id: 'I' + isle, text: '⛵ ' + isle + ' · ' + q.length, ax: cx, ay: cy, r: 6, col: isleCol(isle), isle });
        return;
      }
      q.forEach(([L, sx, sy]) => { if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) return;
        const chosen = pickPlace && typeof pickPlace === 'object' && pickPlace.landing === L.id;
        out.push({ id: 'L' + L.id, text: '⛵ ' + L.name, ax: sx, ay: sy, r: 4, col: chosen ? '#0a66d8' : isleCol(isle), landing: L.id }); });
    });
    return out;
  }
  function fitLandings(isle) {                                   // zoom so all of one island's landings, with room for their tags, fill the map
    const pts = LANDINGS.filter(L => landingIsle(L) === isle).map(landingAt).filter(Boolean); if (!pts.length) return;
    const x0 = Math.min(...pts.map(q => q.x)), x1 = Math.max(...pts.map(q => q.x)), y0 = Math.min(...pts.map(q => q.y)), y1 = Math.max(...pts.map(q => q.y));
    follow = null; areaSel = null; flyTo((x0 + x1 + 1) / 2 * T, (y0 + y1 + 1) / 2 * T, Math.max(minS, Math.min(1.5, (W - 200) / ((x1 - x0 + 8) * T), (H - 180) / ((y1 - y0 + 8) * T)))); renderChips();
  }
  function tagHit(sx, sy) {                                      // the boat tag under a finger, if any (with a little room round it)
    let hit = null, bd = 1e9; Object.keys(tagMemo.at).forEach(k => { if (k[0] !== 'L' && k[0] !== 'I') return; const q = tagMemo.at[k], dx = Math.abs(sx - q[0]), dy = Math.abs(sy - q[1]); if (dx <= q[2] / 2 + 6 && dy <= q[3] / 2 + 8 && dx + dy < bd) { bd = dx + dy; hit = k[0] === 'I' ? '#' + k.slice(1) : k.slice(1); } });
    return hit;
  }
  function isleTags(X, Y) { const out = []; AISLE.forEach(i => { const b = isleBox(i); if (b[0] > b[2]) return; const xa = X(b[0] * T), xb = X(b[2] * T), ya = Y(b[1] * T), yb = Y(b[3] * T); if (xb < 0 || xa > W || yb < 0 || ya > H) return; out.push({ id: 'i' + i, text: i, ax: (xa + xb) / 2, ay: (ya + yb) / 2, r: Math.max(10, Math.min(90, Math.max(xb - xa, yb - ya) / 2)), col: isleCol(i), dim: isleOnly && isleOnly !== i }); }); return out; }
  function drawIsles(X, Y) {                                     // close in: the island's name, small, at the top of what he sees of it
    ctx.save(); ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    AISLE.forEach(i => { const b = isleBox(i); if (b[0] > b[2]) return; const w = ctx.measureText(i).width + 12, xa = X(b[0] * T), xb = X(b[2] * T), ya = Y(b[1] * T), yb = Y(b[3] * T); if (xb < 0 || xa > W || yb < 0 || ya > H) return; const x = Math.max(w / 2 + 110, Math.min(W - w / 2 - 110, (xa + xb) / 2)), y = Math.max(16, Math.min(H - 20, ya - 14));
      ctx.globalAlpha = isleOnly && isleOnly !== i ? 0.45 : 1; ctx.fillStyle = isleCol(i); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - 9, w, 18, 9) : ctx.rect(x - w / 2, y - 9, w, 18); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(i, x, y + 0.5); });
    ctx.restore();
  }
  /* THE BOAT GOES BY WATER (Tom, 2026-12-03: "one time I even saw a boat cross land"). Its way on the host's map is found
     through the sea, in steps of 8 tiles, from the water nearest where they board to the water nearest where they land. */
  const SEA_CH = '~ulw';                                         // the chart's water (deep, lagoon, shallow, reef channel)
  function waterRoute(a, b) {                                    // through the sea on the island chart (one cell is several tiles), so it is quick
    const CH = G.islandChart, S = G.islandScale; if (!CH || !S) return [a, b];
    const fx = S.across / CH[0].length, fy = S.down / CH.length, cw = CH[0].length, chh = CH.length;
    const sea = (i, j) => i >= 0 && j >= 0 && i < cw && j < chh && SEA_CH.includes(CH[j][i]);
    const near = (x, y) => { const ci = Math.floor(x / fx), cj = Math.floor(y / fy); for (let r = 0; r < 60; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; if (sea(ci + di, cj + dj)) return [ci + di, cj + dj]; } return null; };
    const s0 = near(a[0], a[1]), s1 = near(b[0], b[1]); if (!s0 || !s1) return [a, b];
    const pad = 40, i0 = Math.max(0, Math.min(s0[0], s1[0]) - pad), j0 = Math.max(0, Math.min(s0[1], s1[1]) - pad), i1 = Math.min(cw - 1, Math.max(s0[0], s1[0]) + pad), j1 = Math.min(chh - 1, Math.max(s0[1], s1[1]) + pad), nw = i1 - i0 + 1, nh = j1 - j0 + 1;
    const id = (i, j) => (j - j0) * nw + (i - i0), back = new Int32Array(nw * nh).fill(-1), start = id(s0[0], s0[1]), goal = id(s1[0], s1[1]), q = [start]; back[start] = start;
    for (let h = 0; h < q.length && back[goal] < 0; h++) { const c = q[h], i = c % nw + i0, j = ((c / nw) | 0) + j0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < i0 || nj < j0 || ni > i1 || nj > j1 || !sea(ni, nj)) continue; const k = id(ni, nj); if (back[k] >= 0) continue; back[k] = c; q.push(k); } }
    const mid = (i, j) => [(i + 0.5) * fx, (j + 0.5) * fy];
    if (back[goal] < 0) return [a, mid(s0[0], s0[1]), mid(s1[0], s1[1]), b];
    const path = []; for (let c = goal; ; c = back[c]) { path.push(mid(c % nw + i0, ((c / nw) | 0) + j0)); if (c === back[c]) break; }
    path.reverse(); const thin = path.filter((p, k) => k % 4 === 0 || k === path.length - 1);
    return [a].concat(thin, [b]);
  }
  function along(route, f) {                                     // the point a fraction f of the way along a route
    const segs = route.slice(1).map((p, k) => Math.hypot(p[0] - route[k][0], p[1] - route[k][1])), tot = segs.reduce((x, y) => x + y, 0) || 1; let d = f * tot;
    for (let k = 0; k < segs.length; k++) { if (d <= segs[k] || k === segs.length - 1) { const t = segs[k] ? Math.min(1, d / segs[k]) : 1; return [route[k][0] + (route[k + 1][0] - route[k][0]) * t, route[k][1] + (route[k + 1][1] - route[k][1]) * t]; } d -= segs[k]; }
    return route[route.length - 1];
  }
  function boatAt(g, q) {                                       // where a trip's boat (or one group's boat) is now, or null
    if (!g || g.phase !== 'boat' || g.snap) return null; const f = Math.min(1, g.t / RIDE), r = q ? q.route : g.route;
    return r ? along(r, f) : null;
  }
  /* THE BOARD VIEW (Tom, 2026-12-03: "zooming out all the way so that the whole map is within view, and then using the little icons
     and showing the boats and the crowds moving, but clear the map of everything else ... like a big board game of Risk ... and
     then zoom in at the spot to where everybody is"). While a cinematic trip is under way the host's map shows the whole set
     and nothing on it but each tribe's group: a marker while they walk to the boat, a boat in their colour at sea, and where
     they are going. When they are there, the map zooms in on them. A finger on the map ends the board view for that trip. */
  /* THE HOST SEES THE BOARD (Tom, 2026-12-03: "If you're the host and everybody's moving in different directions, you just get the
     risk view. That's why it's the host view. Only the players have the view of whatever tribe they're from because they only need
     a view of one thing"; "there shouldn't be a decision ... who the camera follows"). Trips on the host's map are always the board
     view; the close view of one boat is each player's own screen. (The filmed camera, cineCam, is kept but off.) */
  const tripView = () => 'board';
  const riskOn = () => tripView() === 'board' && !boardFree && trips.some(g => !g.snap && travelling(g)) && !document.body.classList.contains('menu') && mode === 'island';   // the board view rests: a trip is now filmed (cineCam)
  /* THE TRIP, FILMED (Tom, 2026-12-03: "just try like a little more cinematic with the nice boat design"). While a cinematic trip is
     under way the host's map is a camera on it: it frames every group (walking down, in its boat at sea, stepping out) close
     enough that the real boats show, with the tribe and the pilot in them. If the groups are too far apart for that, it follows
     the first group's boat. It glides; a finger on the map gives the map back to him for the rest of the trip. */
  const cineOn = () => tripView() === 'film' && !boardFree && trips.some(g => !g.snap && travelling(g)) && !document.body.classList.contains('menu') && mode === 'island';
  function cineCam() {
    if (pts.size) { boardFree = true; return; }
    const spots = []; trips.forEach(g => { if (g.snap || !travelling(g)) return; g.groups.forEach(q => { let at = null;
      if (g.phase === 'boat' && q.route) at = along(q.route, Math.min(1, g.t / RIDE));
      else if (g.phase === 'board' && q.dock) at = [q.dock.x, q.dock.y];
      else { const ps = q.list.map(o => o.p).filter(p => !p.away && p.seen); if (ps.length) at = [ps.reduce((a, p) => a + p.x, 0) / ps.length, ps.reduce((a, p) => a + p.y, 0) / ps.length]; }
      if (at) spots.push(at); }); });
    docks.forEach(d => spots.push(d.at));
    if (!spots.length) return;
    const pn = $('#panel'), c0 = cv.getBoundingClientRect(), pr = pn && !document.body.classList.contains('shut') ? pn.getBoundingClientRect() : null, seen = pr && pr.top > c0.top + 80 && pr.top < c0.bottom ? pr.top - c0.top : H;
    const x0 = Math.min(...spots.map(q => q[0])), x1 = Math.max(...spots.map(q => q[0])), y0 = Math.min(...spots.map(q => q[1])), y1 = Math.max(...spots.map(q => q[1]));
    let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ts = Math.min(1, (W - 120) / ((x1 - x0 + 1) * T), (seen - 140) / ((y1 - y0 + 1) * T));
    if (ts < 0.36) { cx = spots[0][0]; cy = spots[0][1]; ts = 0.55; }                  // too far apart to see the boats: stay with the first group
    const tx = W / 2 - (cx + 0.5) * T * ts, ty = seen / 2 - (cy + 0.5) * T * ts, k = 0.06;
    fly = null; follow = null; view.s += (ts - view.s) * k; view.x += (W / 2 - (cx + 0.5) * T * view.s - view.x) * k * 2; view.y += (seen / 2 - (cy + 0.5) * T * view.s - view.y) * k * 2;
  }
  function zoomToParty(g) {
    const pts2 = g.list.map(o => o.to), x0 = Math.min(...pts2.map(q => q.x)), x1 = Math.max(...pts2.map(q => q.x)), y0 = Math.min(...pts2.map(q => q.y)), y1 = Math.max(...pts2.map(q => q.y));
    if (x1 - x0 > 60 || y1 - y0 > 60) return fitRoom([x0, y0, x1, y1]);   // gone to places apart (home to each camp): every group in view, centred on the middle of them (Tom, 2026-12-04)
    fitBox([x0, y0, x1, y1], 6);
  }
  function drawRisk(X, Y) {                                       // every group on every trip under way: a marker, then its boat, and a flag where it is going
    if (pts.size) { boardFree = true; return; }
    const font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.save(); ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const all = []; trips.forEach(g => { if (!g.snap && travelling(g)) g.groups.forEach(q => all.push([g, q])); });
    all.forEach(([g, q], gi) => {
      const f = Math.min(1, g.t / RIDE), off = (gi - (all.length - 1) / 2) * 30;     // groups side by side, so boats going the same way do not hide each other
      const dx = X((q.end[0] + 0.5) * T), dy = Y((q.end[1] + 0.5) * T);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx, dy - 16); ctx.stroke(); ctx.fillStyle = q.color; ctx.beginPath(); ctx.moveTo(dx, dy - 16); ctx.lineTo(dx + 10, dy - 12); ctx.lineTo(dx, dy - 8); ctx.closePath(); ctx.fill();
      let at, boat = false, waiting = false;
      if (g.phase === 'board' && q.dock && q.list.some(o => !o.p.real && o.p.away)) { at = [q.dock.x, q.dock.y]; waiting = true; }   // getting in: the boat at the water's edge
      else if (g.phase === 'boat' && q.route) { at = along(q.route, f); boat = true;
        ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); const rest = q.route.filter((p2, k) => k / (q.route.length - 1) >= f); ctx.moveTo(X(at[0] * T), Y(at[1] * T)); rest.forEach(p2 => ctx.lineTo(X(p2[0] * T), Y(p2[1] * T))); ctx.stroke(); ctx.setLineDash([]);
      } else { const ps = q.list.map(o => o.p).filter(p => !p.away); if (!ps.length) return; at = [ps.reduce((a, p) => a + p.x, 0) / ps.length + 0.5, ps.reduce((a, p) => a + p.y, 0) / ps.length + 0.5]; }
      let x = X(at[0] * T) + off, y = Y(at[1] * T), r = boat ? 13 : 11;
      /* PIECES ON THE BOARD (Tom, 2026-12-03: "the map is zoomed all the way out, but the boats are full size ... it would be better
         to just have it be like the board game risk movement"; "only the players need to be the ones who see their own boat"). Far
         out, a group is one piece in its tribe's colour: a boat on it while they are in the boat, how many they are while on foot. */
      ctx.fillStyle = q.col == null ? q.color : pinCol(q.col); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#000'; ctx.stroke();
      if (boat || waiting) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 7, y + 1); ctx.lineTo(x + 7, y + 1); ctx.lineTo(x + 4, y + 5); ctx.lineTo(x - 4, y + 5); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 0.5, y - 7, 1.5, 7); ctx.beginPath(); ctx.moveTo(x + 1, y - 7); ctx.lineTo(x + 6, y - 1); ctx.lineTo(x + 1, y - 1); ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle = '#fff'; ctx.fillText(String(q.list.length), x, y + 0.5); }
      const label = q.name || g.who, w = ctx.measureText(label).width + 10; ctx.fillStyle = 'rgba(28,28,30,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y + r + 3, w, 15, 7) : ctx.rect(x - w / 2, y + r + 3, w, 15); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + r + 10.5);
    });
    ctx.restore();
  }
  /* A BOAT ON THE MAP: the tribe's own boat (G.longboatPic, data.js) with whoever is in it. Close in it is its true size; far
     out it never shrinks below BOAT_MIN screen dots, like a person (Tom: "if they have to be a little bigger than what is
     actually proportionate then that's fine"). at: tiles. */
  /* MAP PINS IN PRIMARY COLOURS (Tom, 2026-12-03: the yellow dots "are the same as the yellow ground ... The same with the blue ...
     make them a little more primary. Even though that's not the color palette of the game engine ... red can be primary too
     ... with black outlines instead of white"). Only the host's map markers (the far-out player dots, the pieces on the board):
     a tribe's palette colour turned into a plain bright one. The game's own pictures keep the palette. */
  const PIN = { 9: '#ff2020', 12: '#1f5bff', 7: '#ffd500', 11: '#00c23a', 13: '#a020f0', 10: '#ff8c00', 14: '#00c8d2', 4: '#ff5fa2' };
  const pinCol = c => PIN[c] || G.PAL[c] || '#888';
  const BOAT_MIN = BT.min;
  const styleIn = p => p.host ? G.STYLES.host : (p.real && !p.pack ? p.bare : p.style);
  function drawLongboat(at, ps, seats, col, dir, moving, offX) {
    if (!G.longboatPic || (farOut && !riskOn())) return null;       // far out the boats are not drawn (Tom, 2026-12-03: "when you zoom out when the boats are there ... they're so big. They should probably just not render"); a boat under way is its piece instead (drawBoats)
    const pic = G.longboatPic(ps.map(styleIn), seats, dir, col), k = Math.max(T * view.s, 18) / 16,   // the people in it the size of people on the map
      w = pic.width * k, h = pic.height * k;
    const x = view.x + (at[0] + 0.5) * T * view.s + (offX || 0), y = view.y + (at[1] + 0.5) * T * view.s + (((tick >> 4) & 1) ? Math.round(k * 0.5) : 0);
    const tall = dir === 'up' || dir === 'down', top = tall ? y - h / 2 : y - h * 0.7, d = Math.max(1, Math.round(k / 2));
    if (moving) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 1; i <= 5; i++) { const j = (i + (tick >> 3)) & 1;   // the wake, out behind the motor
      if (!tall) { const bx = dir === 'right' ? x - w / 2 - i * 5 * k / 2 : x + w / 2 + i * 5 * k / 2 - 4 * k / 2; ctx.fillRect(Math.round(bx), Math.round(y + h * 0.3 + j * k), Math.max(2, Math.round(3 * k / 2)), d); }
      else { const by = dir === 'up' ? top + h + i * 5 * k / 2 : top - i * 5 * k / 2; ctx.fillRect(Math.round(x - w * 0.3 - j * k - i * k / 2), Math.round(by), d, Math.max(2, Math.round(3 * k / 2))); ctx.fillRect(Math.round(x + w * 0.3 + j * k + i * k / 2), Math.round(by), d, Math.max(2, Math.round(3 * k / 2))); } } }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(pic, Math.round(x - w / 2), Math.round(top), Math.round(w), Math.round(h));
    return [x, top + h];
  }
  /* BOW FIRST (Tom, 2026-12-03: "the boat should be going ... the way the boat goes forward they looked like they were going
     sideways ... backward and sideways"). A boat is drawn facing the way it is going, in four ways: across the screen from the
     side, up the screen from behind, down the screen bow first. */
  const dir4 = (dx, dy, was) => { const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 1e-6) return was || 'right'; if (was === 'up' || was === 'down' ? ay > ax * 0.8 : ay > ax * 1.25) return dy > 0 ? 'down' : 'up'; return dx > 0 ? 'right' : 'left'; };   // a little give, so a boat on a slant does not flick between the two
  const heading = (r, f, was) => { const a = along(r, Math.max(0, f - 0.015)), b = along(r, Math.min(1, f + 0.015)); return Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05 ? (was || null) : dir4(b[0] - a[0], b[1] - a[1], was); };
  function drawBoats(X, Y) {                                    // every boat out now: waiting at the shore, crossing, or emptying at the landing
    trips.forEach(g => { if (g.snap) return; g.groups.forEach(q => {
      const ps = q.list.map(o => o.p).filter(p => !p.real);
      if ((g.phase === 'called' || g.phase === 'board') && q.dock) { q.dir = q.dir || (q.muster ? dir4(q.muster.x - q.dock.x, q.muster.y - q.dock.y) : 'right'); /* waiting at the shore, bow to the sand; it turns round as it sets off */ drawLongboat([q.dock.x, q.dock.y], ps.filter(p => p.away), q.list.length, q.col, q.dir, false); }
      else if (g.phase === 'boat' && q.route && farOut) { const at = along(q.route, Math.min(1, g.t / RIDE)), x = view.x + (at[0] + 0.5) * T * view.s, y = view.y + (at[1] + 0.5) * T * view.s;   /* far out, a boat under way is its piece, as on the board */
        ctx.fillStyle = q.col == null ? q.color : pinCol(q.col); ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.3); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 5, y + 1); ctx.lineTo(x + 5, y + 1); ctx.lineTo(x + 3, y + 4); ctx.lineTo(x - 3, y + 4); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 0.5, y - 5, 1.5, 5); }
      else if (g.phase === 'boat' && q.route) { const f = Math.min(1, g.t / RIDE); q.dir = heading(q.route, f, q.dir); drawLongboat(along(q.route, f), q.list.map(o => o.p), q.list.length, q.col, q.dir || 'right', true); }
    }); });
    docks.forEach(d => drawLongboat(d.at, d.list.filter(p => p.away && p.outAt), d.seats, d.col, d.dir, false));
    if (opening && opening.phase !== 'film1') opening.boats.forEach(b => { if (b.at) drawLongboat(b.at, b.list.filter(p => p.away), b.list.length, b.col, b.dir, opening.phase === 'sail'); });
    Object.keys(moored).forEach(k => { const m = moored[k], n = people.filter(p => p.cast && p.cast.tribe === +k).length; drawLongboat([m.x, m.y], [], Math.max(1, n), m.col, m.dir, false); });
  }
  const poseOf = p => { const l = lookOf(p); return { hand: l.hand, side: l.side, swing: l.swing, swingDir: l.swingDir, boat: l.boat, crouch: !!p.crouch, pack: !p.real || p.pack !== false, kick: (p.look || {}).kick || 0, hit: (p.look || {}).hit || 0 }; };   // the record another screen draws them from
  function tellCast() {                                         // the stand-in for a server: tell the game where everyone else is
    if (!chan || !SEA || !crew.season.begun) { if (lastCast && chan) { lastCast = ''; chan.postMessage({ t: 'cast', list: [] }); } return; }
    const list = people.filter(p => !p.real && p.seen && !p.away && p.map === 'world').map(p => p.host ? { id: p.roam ? 'hostroam' : 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: p.tribe.color, x: p.x, y: p.y, dir: p.dir, pose: poseOf(p) });   // pose: how they look (the views match: 21:59 call)
    const ev = eventNow(), challenge = !!(ev && CHALLENGE.includes(ev.kind) && run().step > 0);     // a challenge is running: the game stops finding the way for the player
    if (bodyUp) { const hl = people.filter(p => !p.roam && !p.host && p.seen && !p.away && p.map === 'world' && p.cast).map(p => p.host ? { id: 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: p.tribe.color, x: p.x, y: p.y, dir: p.dir }), hk = JSON.stringify(hl) + challenge; if (hk !== lastHostCast || !(tick % 120)) { lastHostCast = hk; chan.postMessage({ t: 'cast', to: 'host', challenge, list: hl }); } }   // the host's own game sees everyone, the player on this device too
    const key = JSON.stringify(list) + challenge; if (key === lastCast && tick % 120) return; lastCast = key; chan.postMessage({ t: 'cast', list, challenge });
  }
  /* RECORD. The player's game screen on this device, as a video. No sound, and not the calls: see DESIGN.md. */
  function recToggle() {
    if (rec) { rec.r.stop(); return; }
    let cv2 = null; try { cv2 = $('#game').contentDocument.getElementById('screen'); } catch (e) { cv2 = null; }
    if (!cv2 || !cv2.captureStream || !window.MediaRecorder) return say('This browser cannot record the game screen.');
    const chunks = [], r = new MediaRecorder(cv2.captureStream(30)), me = { r, t0: Date.now() };
    r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    r.onstop = () => { const blob = new Blob(chunks, { type: r.mimeType || 'video/webm' }); if (clip) URL.revokeObjectURL(clip.url); clip = { url: URL.createObjectURL(blob), secs: Math.max(1, Math.round((Date.now() - me.t0) / 1000)), ext: /mp4/.test(blob.type) ? 'mp4' : 'webm', kb: Math.round(blob.size / 1024) }; rec = null; renderPanel(); };
    r.start(500); rec = me; renderPanel();
  }
  const CUTS = [['COME ON IN', ''], ['TREE MAIL', 'SOMETHING WAITS AT CAMP'], ['TRIBAL COUNCIL', 'ONE OF YOU GOES HOME']];

  /* ---------------- today's timeline: the schedule, played one press a step (the lists: events.js) ---------------- */
  const EV = window.SURVIVOR_EVENTS || null, ORD = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH', 'EIGHTH', 'NINTH', 'TENTH', 'ELEVENTH', 'TWELFTH'];
  let tc = null;                                                // a vote in progress: { votes, at, order, read, hot }
  const run = () => crew.run || (crew.run = { day: 1, ev: null, step: 0, wait: null });
  const CHALLENGE = ['reward', 'immunity', 'both', 'finalimm', 'fire'];
  const dayOf = n => crew.schedule ? crew.schedule.days.find(d => d.n === n) : null;
  const eventNow = () => { const d = dayOf(run().day); return d ? d.events.find(e => e.id === run().ev) || null : null; };
  function advance() { const r = run(); r.step++; r.wait = null; quiet(); renderPanel(); }
  function pickEvent(e) { const r = run(); if (r.wait) return; r.ev = e ? e.id : null; r.step = 0; tc = null; quiet(); renderPanel(); }
  /* someone the host page walks follows a route, a tile at a time */
  function routeFrom(x, y, path) { const out = []; for (const ch of path) { if (ch === 'u') y--; else if (ch === 'd') y++; else if (ch === 'l') x--; else x++; out.push([x, y, { u: 'up', d: 'down', l: 'left', r: 'right' }[ch]]); } return out; }
  function stepRoutes() { people.forEach(p => { if (!p.route || p.moving || p.away) return; if (p.route.length) { const q = p.route.shift(); p.x = q[0]; p.y = q[1]; p.dir = q[2]; p.pace = 2; } else { p.route = null; if (p.then) { const f = p.then; p.then = null; f(); } } }); }
  function fire(step) {                                          // the host presses the step that is now
    const r = run(), act = step[1], arg = step[2] || '';
    if (r.wait) return;
    if (act === 'cut') { const a = arg.split('|'); hostCmd({ cmd: 'cut', title: a[0], sub: a[1] || '' }); return advance(); }
    if (act === 'call') { logTalk('call', gath ? gath.who : 'Everyone', 'Group call'); return advance(); }
    if (act === 'say') { hostCmd({ cmd: 'say', text: arg }); said.push(arg); if (said.length > 3) said.shift(); return advance(); }
    if (act === 'vote') { if (!gath || gath.phase !== 'locked') return say('Gather them first.'); const names = gath.list.map(o => o.p.who), hot = names.slice().sort(() => Math.random() - 0.5).slice(0, 2); tc = revote ? { votes: [], at: null, order: null, read: 0, hot: revote.slice(), round: 2, tied: revote.slice() } : { votes: [], at: null, order: null, read: 0, hot, round: 1 }; revote = null; r.wait = 'vote'; return renderPanel(); }
    if (act === 'tally') { if (!tc || !tc.votes.length) return say('Nobody has voted yet.'); tc.order = EV.readingOrder(tc.votes); tc.read = 0; tc.readIdx = []; return advance(); }
    if (act === 'read') { if (!tc || !tc.order) return say('Tally the votes first.'); r.wait = 'read'; return renderPanel(); }
    if (act === 'out' && gath && gath.set && tc && tc.order && tc.order.out) { const name = tc.order.out, c = crew.season.cast.find(q => q.name === name); if (c) { c.out = true; stripPlayer(name); } snuffBring(name); say(name + ' is voted out.'); renderPanel(); return; }
    if (act === 'out') { const o = tc && tc.order; if (o && o.out) { hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: o.out }); const c = crew.season.cast.find(q => q.name === o.out); if (c) { c.out = true; stripPlayer(o.out); } say(o.out + ' is voted out.'); } else hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: '' }); return advance(); }
    if (act === 'swap') { reTribe(); return advance(); }
    if (act === 'release') { if (gath && gath.trip) tripHome(gath.trip); return advance(); }
    advance();                                                   // a note: the host does it himself
  }
  function reTribe() {                                           // a swap: everyone is dealt into new tribes, and goes home to a new camp
    const S = crew.season; SEA.shuffle(S); const spots = {};
    people.forEach(p => { if (!p.cast) return; const tr = S.tribes[p.cast.tribe]; p.tribe = tr; p.style = G.survivorLook(p.cast.look, tr.color, true, false); p.bare = G.survivorLook(p.cast.look, tr.color, false, false);
      const list = spots[p.cast.tribe] || (spots[p.cast.tribe] = campSpots(tr.camp, 12)); p.home = list.shift() || p.home; });
    lastCast = ''; sendJoin(); fillMe(); quiet(); say('New tribes. Everyone has a new buff.');
  }
  /* the vote: one at a time to the booth, in whatever order the host taps them */
  function sendToBooth(o) {
    const g = gath; if (!tc || tc.at || !g || tc.votes.some(v => v.by === o.p.who)) return;
    if (g.set && !o.mark) return say(o.p.who + ' has not sat down yet.');
    tc.at = o.p.who; const m = o.mark; let path, back, face = 'up', faceBack = 'up';
    if (g.set) {                                                   // the set: from their stump, round to the booth's step and up into it, and back again
      const S = TSET(), st = S.booth.stand; path = stepsToward({ x: m.x, y: m.y }, st); const b0 = stepsToward(st, { x: m.x, y: m.y });
      let ex = st.x, ey = st.y; for (const c of b0) { if (c === 'u') ey--; else if (c === 'd') ey++; else if (c === 'l') ex--; else ex++; }
      back = b0 + (m.x > ex ? 'r' : m.x < ex ? 'l' : m.y > ey ? 'd' : 'u'); face = st.face; faceBack = m.face;
    } else { path = 'd'.repeat(g.aisle - m.y) + 'r'.repeat(g.booth.x - m.x) + 'u'.repeat(g.aisle - g.booth.y); back = [...path].reverse().map(c => ({ u: 'd', d: 'u', l: 'r', r: 'l' }[c])).join(''); }
    const others = tc.tied ? tc.tied.slice() : g.list.filter(q => q !== o).map(q => q.p.who);   // a revote: only the tied players can be voted for
    tc.back = back; tc.backFace = faceBack;
    if (o.p.real) { hostCmd({ cmd: 'walk', path, face }); hostCmd({ cmd: 'booth', by: o.p.who, names: others }); }
    else {
      o.p.route = routeFrom(m.x, m.y, path);
      o.p.then = () => { o.p.dir = face; snap(o.p); /* at the booth they face the parchment (Tom, 2026-12-04: "they don't face the right way they need to face the paper when they're voting") */ setTimeout(() => { if (!tc) return; const k = Math.random(), cpu = SEA && SEA.likesOf && isBot(o.p), pick = cpu ? (botPick(o.p, others) || others[0]) : tc.tied ? others[Math.floor(Math.random() * others.length)] : (k < 0.72 ? tc.hot[0] : k < 0.94 ? tc.hot[1] : others[Math.floor(Math.random() * others.length)]); castVote(o.p.who, pick === o.p.who ? tc.hot.find(n => n !== o.p.who) || others[0] : pick, null); o.p.route = routeFrom(g.booth.x, g.booth.y, back); o.p.then = () => { o.p.dir = faceBack; }; }, 1300); };
    }
    renderPanel();
  }
  /* A TIE, THE SHOW'S WAY (Tom, 2026-12-04: "Yes"; decided 2 December from the rulebook: "revote, then deadlock, then drawing
     rocks"). The host runs each step.
     1. A tie: a REVOTE. The tied players do not vote, and only they can be voted for.
     2. Still tied: a DEADLOCK. The others must all agree on which of the tied goes. The host hears them out and taps the name.
     3. They cannot agree: ROCKS. The tied players are now safe. Everyone else draws, bar anyone the host marks as holding
        immunity, and whoever draws the odd rock goes. (The game does not keep track of who holds immunity, so he marks it.)
     If nobody is left to vote again or to draw (everyone at Tribal is tied), there is nothing the game can settle: he picks.
     tc.round: 1 the vote, 2 the revote. tc.tied: who was tied, in a revote. tc.dead: 'agree' or 'rocks', once he has chosen.
     tc.safe: who he has marked safe from the rocks. tc.order.how: 'agreed' or 'rocks', when that is how the vote ended. */
  let revote = null;                                              // the tied names, between pressing Revote and the vote opening
  const tiedNow = () => (tc && tc.order && !tc.order.out && tc.order.tie) || [];
  const votersNow = () => !gath ? [] : gath.list.filter(o => !(tc && tc.tied && tc.tied.includes(o.p.who)));   // who votes this round
  const drawers = () => { const t = tiedNow(); return !gath ? [] : gath.list.map(o => o.p.who).filter(n => !t.includes(n)); };   // who would draw a rock
  function tieOut(name, how) {                                    // the tie is settled: this one goes
    if (!tc || !tc.order || tc.order.out) return; tc.order.out = name; tc.order.how = how; tc.order.seal = -1; tc.dead = null;   // no single vote sealed it
    hostCmd({ cmd: 'cut', title: how === 'rocks' ? 'THE ODD ROCK' : 'THE TRIBE HAS SPOKEN', sub: name }); say(name + (how === 'rocks' ? ' drew the odd rock.' : ' goes: the others agreed.')); renderPanel();
  }
  function drawRocks() { if (!tc) return; const safe = tc.safe || [], d = drawers().filter(n => !safe.includes(n)); if (!d.length) return say('Nobody is left to draw.'); tieOut(d[Math.floor(Math.random() * d.length)], 'rocks'); }
  function castVote(by, name, ink) { if (!tc) return; tc.votes.push({ by, for: name, ink: ink || null }); tc.at = null; renderPanel(); }
  /* READING THE VOTES (Tom, 2026-12-04: "the host should see all the votes and then tap which one they read. And then ... the
     vote that's the boot should be sort of indicated that it's the boot so that he can know that he doesn't have to read further
     than that"; "unread ones stay hidden, and ... tapping is what triggers it to show ... on the player's screens"). tc.readIdx:
     which votes he has read, in the order he read them (places in tc.order.all). */
  const readOf = () => (tc && tc.readIdx) || [];
  const sealed = () => { const o = tc && tc.order; if (!o) return false; const r = readOf(); return o.out ? r.includes(o.seal) || r.length >= o.all.length : r.length >= o.order.length; };
  function readVote(i) {
    const o = tc && tc.order; if (!o || sealed() || i < 0 || i >= o.all.length) return; tc.readIdx = readOf(); if (tc.readIdx.includes(i)) return;
    tc.readIdx.push(i); tc.read = tc.readIdx.length; const v = o.all[i]; hostCmd({ cmd: 'vote', title: (ORD[tc.read - 1] || 'NEXT') + ' VOTE', name: v.for, ink: v.ink });
    if (sealed()) { run().wait = null; run().step++; quiet(); }
    renderPanel();
  }
  function readNext() { const o = tc && tc.order; if (!o) return; const r = readOf(); for (let i = 0; i < o.all.length; i++) if (!r.includes(i)) return readVote(i); }
  function parch(v, w) {                                         // a parchment, as the host sees it: the player's own pen strokes, or (for the ones this page plays) the name
    const c = document.createElement('canvas'); c.width = 68; c.height = 36; const x = c.getContext('2d'); x.fillStyle = G.PAL[G.C.BT]; x.fillRect(0, 0, 68, 36); x.fillStyle = G.PAL[G.C.AM]; x.fillRect(0, 0, 68, 1); x.fillRect(0, 35, 68, 1);
    x.fillStyle = G.PAL[G.C.IN];
    if (v.ink && v.ink.length) v.ink.forEach(n => x.fillRect(n % 68, Math.floor(n / 68), 1, 1));
    else { x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(34, 19); x.rotate(((v.by || '').length % 5 - 2) * 0.04); x.fillText(v.for, 0, 0, 62); x.restore(); }
    c.style.cssText = 'width:' + w + 'px;height:' + Math.round(w * 36 / 68) + 'px;image-rendering:pixelated;border-radius:4px;flex:none'; return c;
  }
  function voteList() {                                          // who has voted, and a button for each who has not: tap them in any order. Only this list scrolls
    const box = make('div', ''), g = gath;
    const list = make('div', 'list vote');   // small faces, so the names have room on a phone (Tom saw MAYA cut to "M")
    g.list.forEach(o => {
      const v = tc.votes.find(q => q.by === o.p.who), row = make('div', 'item'), col = make('div', 'grow'); row.appendChild(face(o.p));
      col.appendChild(make('div', 't', esc(o.p.who))); row.appendChild(col);                     // the name on its own line, the button under it: names fit on a phone
      if (tc.tied && tc.tied.includes(o.p.who)) { col.appendChild(make('span', 'tag', 'Tied: no vote')); list.appendChild(row); return; }
      if (v) col.appendChild(make('span', 'tag found', 'Voted'));
      else if (tc.at === o.p.who) col.appendChild(make('span', 'tag wait', 'At the booth'));
      else { const b = make('button', 'btn small', 'Send'); b.type = 'button'; b.disabled = !!tc.at; b.className = 'btn small send'; b.addEventListener('click', e => { e.stopPropagation(); sendToBooth(o); }); col.appendChild(b); if (!tc.at) { row.style.cursor = 'pointer'; row.addEventListener('click', () => sendToBooth(o)); } }   // the whole row taps too
      list.appendChild(row);
    });
    box.appendChild(list); return box;
  }
  function readOut() {                                           // every vote, in the order to read them; he taps one to read it
    const o = tc.order, r = readOf(), done = sealed(), list = make('div', 'list votes'), next = o.all.findIndex((v, i) => !r.includes(i));
    o.all.forEach((v, i) => {
      const read = r.includes(i), boot = !!o.out && i === o.seal, past = !!o.out && i > o.seal, row = make('button', 'item vrow' + (read ? ' read' : '') + (boot ? ' boot' : '') + (past ? ' past' : '') + (!done && i === next ? ' next' : ''));
      row.type = 'button'; row.disabled = read || done; row.setAttribute('data-vote', i); if (!done && i === next) row.id = 'readnext';
      row.appendChild(parch(v, 96));
      const col = make('div', 'grow'); row.setAttribute('aria-label', v.for);   // the parchment says the name: no second copy beside it, so more votes fit on a phone
      col.appendChild(make('span', 'tag' + (read ? ' found' : boot ? ' bootag' : ''), read ? 'Read ' + (r.indexOf(i) + 1) : boot ? 'THE BOOT' : past ? 'Unread' : (i === next ? 'Tap' : '')));
      row.appendChild(col); row.addEventListener('click', () => readVote(i)); list.appendChild(row);
    });
    return list;
  }
  function tallyLine() {                                         // what has been read so far, for the host: stays put above the list
    const o = tc.order, r = readOf(), n = {}; r.forEach(i => { const f = o.all[i].for; n[f] = (n[f] || 0) + 1; });
    const p = make('p', 'fstat'); p.id = 'tallyline'; p.innerHTML = 'Votes read: <b>' + r.length + ' of ' + o.all.length + '</b>' + (r.length ? '<br>' + esc(Object.keys(n).sort((a, b) => n[b] - n[a]).map(k => k + ' ' + n[k]).join(', ')) : ''); return p;
  }
  function resultLine() { const o = tc.order, p = make('p', 'fstat result'); p.id = 'resultline'; p.innerHTML = o.out ? '<b>' + esc(o.out) + '</b> ' + (o.how === 'rocks' ? 'drew the odd rock.' : o.how === 'agreed' ? 'goes: the others agreed.' : 'is voted out.') : '<b>' + (tc.round === 2 ? 'Still tied:' : 'A tie:') + '</b> ' + esc(o.tie.join(' and ')) + '.'; return p; }

  /* FEW WORDS IN EVENTS (Tom, 2026-12-04: "reduce the description text and instruction text for the events ... I would just
     rather the buttons be the buttons and the order you press them is just fairly obvious and that is sort of the intuitive
     instruction"). A line of text here says what IS (who is at the booth, how many have voted, who is tied), never what to do
     next: the buttons say that. */
  function renderLive(part) {                                    // part 'talk': the Talk tool; otherwise Events
    const TALK = part === 'talk', el = $(TALK ? '#tab-talk' : '#tab-live'), S = crew.season; el.innerHTML = '';
    const bigBtn = (label, cls, fn) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.style.cssText = 'width:100%;min-height:52px;font-size:17px;margin-top:10px'; b.addEventListener('click', fn); return b; };
    if (!S.begun) { const c = make('div', 'card'); c.appendChild(make('div', 't', 'No season is running')); c.appendChild(make('p', 'hint', 'Begin a season first.')); c.appendChild(bigBtn('Set up the season and BEGIN ›', '', () => openMenu(true, 'cast'))); el.appendChild(c); return; }
    if (TALK) return renderTalk(el);
    renderEvents(el);
  }
  /* EVENTS ARE SHORTCUTS (Tom, 2026-12-03: "the events are a pre-planned way of just doing another thing ... come to tribal council
     ... is the same as saying move from here to here. It's like a shortcut"; "The times feel like too much for sure"). A plain
     list, no times and no days: Challenge, Tribal Council, Tree mail, Swap, Merge. The one picked shows a few big stages; the
     controls for the stage are on the right. Bring them in is a trip (a boat a tribe), and they stand on their marks when they
     land. Everything is at hand and nothing runs by itself. The loose plan of what happens when lives in Settings. */
  let evSel = null, evStage = null, evWho = 'all';
  /* ONE ICON A THING (Tom, 2026-12-03: "Can we try to use the icons that are the same whenever we can?"): the same picture wherever the thing shows */
  const IC = { camp: '🏕️', move: '⛵', items: '🛒', message: '💬', call: '📞', conf: '🎤', say: '📣' };
  /* THE EVENTS ARE DATA (events.js, EVENTS: Tom, 2026-12-08, "the structure of the game is coded with data"). This page draws them:
     the list, each event's stages, and each stage's controls. An event's icon is written there too, once. */
  const EVENTS = (EV && EV.EVENTS) || [], evDef = K => EVENTS.find(e => e.id === K) || null;
  EVENTS.forEach(e => { IC[e.id] = e.icon; });
  const EVLIST = EVENTS.map(e => [e.id, e.icon, e.name]);
  /* AN EVENT CARRIES ITS OWN USUAL MOVES (Tom, 2026-12-08, by voice: "I've since mostly changed my mind because the moving is ... a
     bit of a road bump ... having that as an event shortcut actually is a benefit rather than having to go to the tribe section.
     It just keeps all the controls neatly in one area. So what I would like to do is get the different movement timings to be
     added to the events"; "Cinematic should be default"). This takes back 2026-12-03 ("getting there and home is Move's job"):
     a challenge and Tribal have Bring them in again, every move in an event has How (Cinematic, or Snap), and Exile is an event
     ("Exile is going to be an event ... in the event for Exile, there's going to be a bring them to wherever, maybe like rejoin
     them"). Move under Tribes stays for everything else, and can still take anyone out of an event's group one at a time; the
     event's buttons stay until nobody of the group is left. */
  let evSnap = false;                                              // How, for an event's moves: Cinematic unless Snap is picked for this one
  /* SEND HOME IS THE EVENT'S LAST STAGE (Tom, 2026-12-07: "the letting them roam and the send them to camp buttons are likely going to be moving to the events tab"; "for sending everybody back to camp all at once, that would be going to the events"): Let them roam, or Send them home; and Send them home later, once they have roamed */
  /* slimmed (Tom, 2026-12-03: the Play buttons "don't mean anything"; getting there and home is Move's job, "we can add functionality as we need"): only the outcome is left */
  const EVSTAGES = {}; EVENTS.forEach(e => { EVSTAGES[e.id] = e.stages.map(q => [q.id, q.name]); });
  const evState = {};                                            // what happened in an event this time round (who won)
  /* WHICH CHALLENGE AREA (Tom, 2026-12-03: "Aren't there multiple challenge areas? ... how do you change like where which one") */
  let evArea = null;
  const arenas = () => allAreas().filter(a => a.kind === 'arena');
  const evPlace = K => { const e = evDef(K), st = e && e.stages.find(q => q.arrive), w = st && (st.controls || []).find(q => q.c === 'where'); return w ? w.place : 'arena'; };
  function bringIn(K) {
    const call = evCall(K, evWho), who = call.who;
    who.forEach(p => { if (standOf(p) === 'exile') setStand(p, 'in'); });   // added by hand from Exile: they are back in the game
    const place = evPlace(K), a = place === 'arena' && evArea ? arenas().find(q => q.b.name === evArea) : null;   // where: the event's own Where (events.js)
    const g = makeTrip(who, a ? { name: a.name, at: a.at, area: a.b.name } : placeDest(place === 'tribal' ? 1 : 0), evSnap, null, { event: K }); evAdd.clear(); evSnap = false; if (g) renderPanel();
  }
  /* EXILE (the show's usual form, checked 2026-12-08: sent after a challenge, away at least a day, back at the next challenge; SET_RESEARCH
     has where the beach is). Sent: a trip of one to Exile Beach, and they stand "On Exile", which every other event skips. Rejoin:
     back to their own camp, or into another tribe (its buff, its camp), or straight to the challenge. */
  const exileDest = () => { const a = allAreas().find(q => /EXILE/.test(q.b.name)); return a ? { name: a.name, at: a.at, area: a.b.name } : null; };
  const onExile = () => people.filter(p => p.cast && standOf(p) === 'exile');
  function exileSend(p) { const d = exileDest(); if (!p || !d) return say('There is no Exile on this set.'); const g = makeTrip([p], d, evSnap, p.who, { event: 'exile' }); if (!g) return; setStand(p, 'exile'); evSnap = false; quiet(); renderPanel(); }
  function joinTribe(p, ti) {                                       // one player into another tribe: its buff, a place at its camp (a swap of one)
    const S = crew.season, tr = S.tribes[ti]; if (!tr || p.cast.tribe === ti) return; p.cast.tribe = ti; p.tribe = tr; p.style = G.survivorLook(p.cast.look, tr.color, true, false); p.bare = G.survivorLook(p.cast.look, tr.color, false, false);
    const taken = people.filter(q => q !== p && q.cast && q.cast.tribe === ti).map(q => [q.home.x, q.home.y].join()), spot = campSpots(tr.camp, 24).find(q => !taken.includes([q.x, q.y].join())); if (spot) p.home = spot;
    lastCast = ''; sendJoin(); fillMe(); quiet();
  }
  function exileBack(p, to) {                                       // to: 'camp', 'challenge', or a tribe's number (joins it, then its camp)
    if (!p) return; if (typeof to === 'number') joinTribe(p, to);
    const a = to === 'challenge' && evArea ? arenas().find(q => q.b.name === evArea) : null;
    const g = makeTrip([p], to === 'challenge' ? (a ? { name: a.name, at: a.at, area: a.b.name } : placeDest(0)) : 'camp', evSnap, p.who, to === 'challenge' ? { event: 'challenge' } : null); if (!g) return;
    setStand(p, 'in'); evSnap = false; quiet(); renderPanel();
  }
  /* THE CHALLENGE EVENT PICKS IT ALL (Tom, 2026-12-04: "take all the games out ... select the prize" in the event, "versus
     baking it into the schedule"; the three picks, in order: the game; reward, immunity or both; the prizes. "The only things
     that really would need to be in there are reward items and also the advantages that are in the game that are legal to
     give": no furniture, containers or structures). Three boxes for the prizes (Tom: "two boxes that prizes are sorted into",
     and, after the research showed a feast fits neither, "Yeah, let's add that"):
       Handed over   put out at the challenge, by the winners, when the host gives the prizes
       At camp       put out at the winners' camp, to be there when they get home
       A trip away   nothing is put anywhere: the winners go, and come back with nothing (the show's rule on food rewards)
     Each prize starts in the box the show would use (SET_RESEARCH.md, 24) and the host can move it. es: game, kind
     ('reward' | 'immunity' | 'both'), prizes [{ id, box }], given (what was put out, so Back a step can take it back). */
  const BOXES = window.SURVIVOR_EVENTS.PRIZE_BOXES, TRIPS = window.SURVIVOR_EVENTS.TRIPS;   // (events.js)
  const prizeCats = () => { const R = crew.season.rules || {}; return CATS.map(([cat, items]) => [cat, items.filter(([id]) => id !== 'torch' && (cat !== 'Advantages' || (id === 'idol' ? R.idols !== false : R.advantages !== false)))]).filter(c => c[1].length).concat([['Trips', TRIPS]]); };   // a torch is its owner's, never a prize; an idol or advantage only if the season has them
  const prizeName = id => (TRIPS.find(q => q[0] === id) || HOLDS.find(q => q[0] === id) || [0, id])[1];
  const prizeBox = id => /^trip:/.test(id) ? 'trip' : (catOf(id)[0] === 'Food' || catOf(id)[0] === 'Food, ready to eat' || catOf(id)[0] === 'Materials') ? 'camp' : 'hand';   // food and materials wait at camp; gear, comforts and advantages are handed over
  function givePrizes(es) {                                       // put the prizes out: by the winners at the challenge, and at their camp
    const S = crew.season, ti = S.tribes.findIndex(t => t.name === es.won), tr = S.tribes[ti]; if (!tr) return;
    const put = [], free = (x, y) => walkable(x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !people.some(p => p.seen && !p.away && p.x === x && p.y === y);
    const win = people.filter(p => p.cast && p.cast.tribe === ti && p.seen && !p.away && !onLeave(p)), cx = win.length ? Math.round(win.reduce((a, p) => a + p.x, 0) / win.length) : null, cy = win.length ? Math.round(win.reduce((a, p) => a + p.y, 0) / win.length) : null;
    crew.ground = crew.ground || [];
    (es.prizes || []).filter(q => q.box === 'hand').forEach(q => { if (cx == null) return; const at = nearest(cx, cy, free, 9); if (!at) return; const g = { map: 'world', x: at.x, y: at.y, item: q.id, by: 'HOST', crew: true }; crew.ground.push(g); put.push(g); });
    const camp = (es.prizes || []).filter(q => q.box === 'camp'), size = S.cast.filter(c => c.tribe === ti).length, spots = campSpots(tr.camp, size + 2 + camp.length + 12).slice(size + 2).filter(q => free(q.x, q.y));
    camp.forEach((q, k) => { const at = spots[k]; if (!at) return; const g = { map: 'world', x: at.x, y: at.y, item: q.id, by: 'HOST', crew: true }; crew.ground.push(g); put.push(g); });
    es.given = put.map(g => ({ x: g.x, y: g.y, item: g.item })); if (!es.given.length) es.given = [{ none: true }];
    const trip = (es.prizes || []).filter(q => q.box === 'trip').map(q => prizeName(q.id));
    save(); say(tr.name + ': ' + (put.length ? put.length + (put.length === 1 ? ' prize is' : ' prizes are') + ' out' : 'nothing to put out') + (trip.length ? '. ' + trip.join(', ') + ': send them with Move' : '') + '.');
  }
  /* when an event's steps can be used at all: Tribal once a tribe sits there on its marks; a challenge's Who won once someone
     is at a challenge place. The rest are a single press, open any time. */
  const EVREADY = {
    tribalSeated() { const ok = !!(gath && gath.phase === 'locked' && gath.trip && trips.includes(gath.trip) && gath.trip.event === 'tribal'); const no = gath && gath.set ? gath.list.filter(o => o.noTorch).length : 0; return { ok, why: ok ? '' : no ? no + (no === 1 ? ' player has' : ' players have') + ' no torch.' : 'Nobody is at Tribal yet.' }; },
    atChallenge() { const ok = trips.some(g => g.phase === 'there' && !g.home && (g.name === PLACES[0][1] || arenas().some(a => a.name === g.name))); return { ok, why: ok ? '' : 'Nobody is at a challenge yet.' }; }
  };
  function stepCond(K) { const e = evDef(K); return e && e.ready ? EVREADY[e.ready]() : { ok: true, why: '' }; }
  const EVUNDO = {                                               // what Back a step also takes back (a stage's undo)
    challengeResult(es) { es.won = null; if (es.given) { const put = es.given; crew.ground = (crew.ground || []).filter(g => !put.some(q => q.x === g.x && q.y === g.y && q.item === g.item && g.by === 'HOST')); es.given = null; } },   // the prizes that were put out and still lie there are taken back
    tribalRead() { if (tc && tc.order && tc.order.out) { const c = crew.season.cast.find(q => q.name === tc.order.out); if (c) c.out = false; tc.read = 0; tc.readIdx = []; run().wait = null; snuffUndo(); } },
    tribalVote() { if (tc) { if (tc.order && tc.order.out && (snuff || snuffGone)) { const c = crew.season.cast.find(q => q.name === tc.order.out); if (c) c.out = false; snuffUndo(); }   // part way through the torch, or walked out and waiting to be booted: they come back too
      tc.order = null; tc.read = 0; tc.readIdx = []; run().wait = null; } }
  };
  function stepBack(K, k) {                                      // undo the last step done (Tom: "you would be able to go back")
    const es = evState[K] || {}, done = es.done || {}, e = evDef(K), st = e && e.stages.find(q => q.id === k); delete done[k];
    if (st && st.undo) EVUNDO[st.undo](es);
    save(); quiet();
  }
  const roamersOut = es => (es.roamers || []).map(n => people.find(p => p.who === n)).filter(p => p && p.cast && !p.away && !onLeave(p) && !tripOf(p) && p.home && Math.max(Math.abs(p.x - p.home.x), Math.abs(p.y - p.home.y)) > 40);   // who an event let roam and is still away from camp
  /* WHAT THE NAMES IN events.js MEAN. Every condition, finder, list, line, action and panel an event names is one function
     here. x is what a stage is handed: K, E (the event), es (its state this time round), done, S, c3 and foot (where controls
     go), big and stat (a button, a status line), status, howSeg, leftList, here (the gathering), mine (its group on the map). */
  const evGo = step => { run().wait = null; fire(step); };
  const EVIS = {                                                  // conditions
    trip: x => !!x.mine,
    tripThere: x => !!(x.mine && x.mine.phase === 'there'),
    roamersOut: x => roamersOut(x.es).length > 0,
    canSendHome: x => !!((x.mine && x.mine.phase === 'there') || (!x.mine && roamersOut(x.es).length)),
    prizesGiven: x => x.K === 'challenge' && !!(x.es.won && x.es.given),
    someoneToBring: x => evCall(x.K, evWho).who.length > 0,
    someoneOnExile: () => onExile().length > 0,
    exilePlace: () => !!exileDest(),
    onTribalSet: () => people.some(p => p.cast && !p.away && !onLeave(p) && (G.TRIBAL_SETS || []).some(q => q.inside(p.x, p.y))),
    openingOver: x => !trips.some(g => g.opening) && !roamersOut(x.es).length,
    never: () => false
  };
  /* one condition, or a list that must all hold; "!" in front turns it round; "picked:key" is true once a player is picked */
  const evIs = (x, w) => Array.isArray(w) ? w.every(q => evIs(x, q)) : w[0] === '!' ? !evIs(x, w.slice(1)) : /^picked:/.test(w) ? !!(x.es[w.slice(7)] && person(x.es[w.slice(7)])) : !!EVIS[w](x);
  const EVTRIP = {                                                // which group on the map is this event's
    opening: () => trips.find(g => g.opening && g.phase === 'there') || null,
    challenge: K => trips.find(g => g.event === K) || trips.find(g => g.phase === 'there' && !g.home && !g.event && (g.name === PLACES[0][1] || arenas().some(a => a.name === g.name))) || null,
    event: K => trips.find(g => g.event === K)
  };
  const EVRESET = {                                               // what else is cleared when a finished trail resets
    challenge(es) { es.won = null; es.game = null; es.kind = null; es.prizes = []; es.given = null; es.sel = null; es.add = false; es.pick = false; const st = crew.season.stand || {}; Object.keys(st).forEach(id => { if (st[id] === 'sit') delete st[id]; }); }   // (sitting out is one challenge: it ends with it)
  };
  const EVFROM = {                                                // lists to pick from
    canBeExiled: () => evCall('exile', 'all').who,
    onExile: () => onExile(),
    rejoinPlaces: x => { const p = person(x.es.back); return [['camp', 'Their camp'], ['challenge', 'The challenge']].concat(x.S.tribes.map((t, i) => [i, 'Join ' + t.name]).filter(([i]) => i !== p.cast.tribe)); }
  };
  const EVLINE = {                                                // worked-out words
    onTheWay: x => x.here && x.here.phase === 'locked' ? 'On their marks.' : 'On their way.',
    whoWon: x => { const es = x.es, pz0 = es.kind === 'immunity' ? [] : (es.prizes || []), n = es.given.filter(q => !q.none).length, tr = pz0.filter(q => q.box === 'trip').map(q => prizeName(q.id)); return '<b>' + esc(es.won) + '</b> won. ' + (n ? n + (n === 1 ? ' prize is' : ' prizes are') + ' out.' : '') + (tr.length ? ' Trip: ' + esc(tr.join(', ')) + '.' : ''); },   // who won and what is out, still in view on Send home
    nobodyOut: x => x.stillAtSet ? 'They are free to roam.' : 'Nobody is out.',
    maroonPlace: () => 'To ' + esc(crew.maroon === 'yadua' ? 'Yadua\'s sand triangle' : 'Monuriki\'s sand point') + '.',
    onExile: () => 'On Exile: <b>' + esc(onExile().map(p => p.who).join(', ')) + '</b>.',
    isOnExile: x => '<b>' + esc(person(x.es.back).who) + '</b> is on Exile.'
  };
  const EVDO = {                                                  // what a button does
    bringIn: x => bringIn(x.K),
    sendHome: x => { x.done.home = true; x.es.roamers = null; tripHome(x.mine, evSnap); evSnap = false; renderPanel(); },
    letRoam: x => { x.done.home = true; x.es.roamers = x.mine.list.map(o => o.p.who); tripRoam(x.mine); renderPanel(); },
    sendRoamersHome: x => { const out = roamersOut(x.es); x.es.roamers = null; makeTrip(out, 'camp', evSnap, tribeLabel(out)); evSnap = false; renderPanel(); },   // let roam: Send them home, when the host is ready
    /* THE OPENING IS AN EVENT (Tom, 2026-12-03: "make the game intro an event that you can fire whenever ... if the game is first starting, obviously you press the start button and it begins ... but the intro doesn't actually fire until you press the event"; "imagine just firing it off randomly just for fun ... it's inconsequential, it's just flavor"). Everyone is boated in to the marooning beach (Settings, 4), and stands there as one group to send on. */
    playOpening: x => { x.done.do = true; x.es.roamers = null; endGather(); if (opening) finishOpening(); trips = []; docks = []; moored = {}; dropHost(); if (beginOpening()) { save(); say('Here come the boats.'); } else say('Nobody to bring in.'); renderPanel(); },
    /* VOICE ONLY (Tom, 2026-12-04: the Talk step "doesn't need something for typing ... it should all just be voice"). The call
         button is a placeholder until Discord is connected. And NO DEAD STOPS ("why do I have to hit the button twice to get
         there?"): Done talking opens the vote. */
    groupCall: x => { const to = x.here ? x.here.who : 'Everyone'; logTalk('call', to, 'Group call'); renderPanel(); },
    talkDone: x => { x.done.talk = true; if (x.K === 'tribal' && x.here && x.here.phase === 'locked' && !tc) evGo(['Open the vote', 'vote']); renderPanel(); },
    exileSend: x => { const p = person(x.es.who); x.es.who = null; exileSend(p); },
    exileBack: x => { const p = person(x.es.back), to = x.es.to; x.es.to = null; x.es.back = null; exileBack(p, to); },
    swap: () => { reTribe(); renderPanel(); },
    mergeCut: () => { hostCmd({ cmd: 'cut', title: 'THE MERGE', sub: 'DROP YOUR BUFFS' }); }
  };
  /* THE STANDARD CONTROLS (events.js says which a stage has, top to bottom) */
  const EVCTL = {
    status: x => x.status(),
    who(x, q) {
      const { c3, es, S } = x;
      if (q.of === 'tribes') { const f1 = make('div', 'field', '<span>Who</span>'); f1.appendChild(segOf([['all', 'Everyone']].concat(S.tribes.map((t, i) => [i, t.name])), () => evWho, v => { evWho = v; evAdd.clear(); })); c3.appendChild(f1); return; }
      const can = EVFROM[q.of](x), k = q.key; if (es[k] && !can.some(p => p.who === es[k])) es[k] = null;
      if (q.as === 'seg') { if (!es[k] && can.length === 1) es[k] = can[0].who;                       // one to pick from: picked
        if (can.length > 1) { const f1 = make('div', 'field', '<span>Who</span>'), sg = segOf(can.map(p => [p.who, p.who]), () => es[k], v => { es[k] = v; }); sg.id = q.id; f1.appendChild(sg); c3.appendChild(f1); } return; }
      const f1 = make('div', 'field', '<span>Who</span>'), row = make('div', 'chips'); row.id = q.id;   // chips: every player, by tribe; a tap picks, a second tap lets go
      S.tribes.forEach((t, ti) => can.filter(p => p.cast.tribe === ti).forEach(p => { const b = make('button', 'pick' + (es[k] === p.who ? ' on' : ''), '<i class="dot" style="background:' + G.PAL[t.color] + '"></i>' + esc(p.who)); b.type = 'button'; b.setAttribute(q.attr, p.who); b.addEventListener('click', () => { es[k] = es[k] === p.who ? null : p.who; renderPanel(); }); row.appendChild(b); }));
      f1.appendChild(row); c3.appendChild(f1);
    },
    where(x, q) {
      const c3 = x.c3, f3 = make('div', 'field', '<span>Where</span>');
      if (q.place === 'arena') { const sl = make('select', 'camp'); sl.id = 'evarea'; [['', PLACES[0][1] + ' (the usual)']].concat(arenas().map(a => [a.b.name, a.name + ', ' + a.isle])).forEach(([v, n]) => { const o = make('option'); o.value = v; o.textContent = n; sl.appendChild(o); }); sl.value = evArea || ''; sl.addEventListener('change', () => { evArea = sl.value || null; const a = arenas().find(q => q.b.name === evArea); if (a) lightArea(a); renderPanel(); }); f3.appendChild(sl); }
      else f3.appendChild(make('span', 'tag', esc(q.place === 'exile' ? exileDest().name : PLACES[1][1])));
      c3.appendChild(f3);
    },
    how: x => x.howSeg(),
    left: x => x.leftList(evCall(x.K, evWho)),
    option(x, q) { const es = x.es, opts = EVFROM[q.from](x); if (!opts.some(o => o[0] === es[q.key])) es[q.key] = q.first; const f2 = make('div', 'field', '<span>' + esc(q.label) + '</span>'), sg = segOf(opts, () => es[q.key], v => { es[q.key] = v; }); sg.id = q.id; f2.appendChild(sg); x.c3.appendChild(f2); },
    line(x, q) { const html = q.line ? EVLINE[q.line](x) : esc(q.text); if (q.hint) x.c3.appendChild(make('p', 'hint', html)); else x.stat(html, q.id); },
    button(x, q) { const b = x.big(q.label, q.cls || '', () => EVDO[q.do](x), q.id); if (q.needs) b.disabled = !evIs(x, q.needs); }
  };
  function drawStage(st, x) {                                     // one stage: its hand-built panel, or its standard controls in order
    if (!st) return;
    if (st.blocked && evIs(x, st.blocked[0])) return void x.c3.appendChild(make('p', 'hint', esc(st.blocked[1])));
    if (st.panel) return void EVPANEL[st.panel](x);
    (st.controls || []).forEach(q => { if (!q.when || evIs(x, q.when)) EVCTL[q.c](x, q); });
  }
  /* THE HAND-BUILT PANELS: the few stages that are truly their own (events.js names them with panel:) */
  const EVPANEL = {
    tribalTorches(x) { if (forgotten().length) x.big('🔥 Bring their torches (' + forgotten().length + ')', '', bringTorches, 'evtorches'); },
    challengeSetup(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      es.kind = es.kind || 'both'; es.prizes = es.prizes || [];
      const chip = (label, on, fn, attr, val) => { const b = make('button', 'pick' + (on ? ' on' : ''), label); b.type = 'button'; if (attr) b.setAttribute(attr, val); b.addEventListener('click', fn); return b; };
      /* 1. the game */
      { const f = make('div', 'field', '<span>Game</span>'), g = GMS && es.game ? GMS.game(es.game) : null, row = make('div', 'chips');
        row.appendChild(chip(g ? esc(g.name) : 'Pick', !!g, () => { es.pick = !es.pick; es.add = false; renderPanel(); }, 'id', 'evgame')); f.appendChild(row);
        if (es.pick && GMS) { const kinds = [['', 'All']].concat([...new Set(GMS.GAMES.map(q => q.kind))].map(k => [k, k])), fl = segOf(kinds, () => es.gk || '', v => { es.gk = v; }); fl.classList.add('filter'); fl.id = 'evgamekinds'; f.appendChild(fl);
          const list = make('div', 'chips'); list.id = 'evgames'; GMS.GAMES.filter(q => !es.gk || q.kind === es.gk).forEach(q => list.appendChild(chip(esc(q.name), es.game === q.id, () => { es.game = es.game === q.id ? null : q.id; es.pick = false; renderPanel(); }, 'data-game', q.id))); f.appendChild(list); }
        c3.appendChild(f); }
      /* 2. what it is for */
      { const f = make('div', 'field', '<span>For</span>'), sg = segOf([['reward', 'Reward'], ['immunity', 'Immunity'], ['both', 'Both']], () => es.kind, v => { es.kind = v; }); sg.id = 'evkind'; f.appendChild(sg); c3.appendChild(f); }
      /* 3. the prizes, in their boxes */
      if (es.kind !== 'immunity') {
        BOXES.forEach(([bx, name]) => { const f = make('div', 'field pbox', '<span>' + esc(name) + '</span>'), row = make('div', 'chips'); f.setAttribute('data-box', bx);
          es.prizes.filter(q => q.box === bx).forEach(q => { row.appendChild(chip(esc(prizeName(q.id)), es.sel === q.id, () => { es.sel = es.sel === q.id ? null : q.id; renderPanel(); }, 'data-prize', q.id));
            if (es.sel === q.id) { const mv = make('div', 'seg moveto'); BOXES.forEach(([b2, n2]) => { if (b2 === bx || (b2 === 'trip') !== /^trip:/.test(q.id)) return; const m = make('button', '', '→ ' + esc(n2)); m.type = 'button'; m.setAttribute('data-move', b2); m.addEventListener('click', () => { q.box = b2; es.sel = null; renderPanel(); }); mv.appendChild(m); });
              const rm = make('button', '', '× Take off'); rm.type = 'button'; rm.setAttribute('data-off', q.id); rm.addEventListener('click', () => { es.prizes = es.prizes.filter(o => o !== q); es.sel = null; renderPanel(); }); mv.appendChild(rm); row.appendChild(mv); } });
          if (!row.children.length) row.appendChild(make('span', 'tag', 'Nothing'));
          f.appendChild(row); c3.appendChild(f); });
        const ab = make('button', 'btn small' + (es.add ? '' : ' quiet'), es.add ? 'Done' : 'Add a prize'); ab.type = 'button'; ab.id = 'evaddprize'; ab.addEventListener('click', () => { es.add = !es.add; es.pick = false; es.sel = null; renderPanel(); }); c3.appendChild(ab);
        if (es.add) { const cats = prizeCats(), fl = segOf([['', 'All']].concat(cats.map(c => [c[0], c[0]])), () => es.pc || '', v => { es.pc = v; }); fl.classList.add('filter'); fl.id = 'evprizecats'; c3.appendChild(fl);
          const grid = make('div', 'chips'); grid.id = 'evprizegrid'; cats.forEach(([cat, items]) => { if (es.pc && es.pc !== cat) return; items.forEach(([id, name]) => { const have = es.prizes.some(q => q.id === id); grid.appendChild(chip(esc(name), have, () => { if (have) es.prizes = es.prizes.filter(q => q.id !== id); else es.prizes.push({ id, box: prizeBox(id) }); renderPanel(); }, 'data-addprize', id)); }); }); c3.appendChild(grid); }
      }
      big('Ready ›', '', () => { done.setup = true; es.pick = es.add = false; es.sel = null; renderPanel(); }, 'evready');
    },
    challengeResult(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      const KW = { reward: 'REWARD', immunity: 'IMMUNITY', both: 'REWARD AND IMMUNITY' }[es.kind || 'both'], gm = GMS && es.game ? GMS.game(es.game) : null;
      if (gm) c3.appendChild(make('p', 'hint', esc(gm.name)));
      { const sit = people.filter(p => p.cast && standOf(p) === 'sit'); if (sit.length) c3.appendChild(make('p', 'hint', 'Sitting out: ' + esc(sit.map(p => p.who).join(', ')) + '.')); }
      const g = make('div', 'seg'); g.id = 'evwon'; S.tribes.forEach((t, i) => { const b = make('button', es.won === t.name ? 'on' : '', esc(t.name)); b.type = 'button'; b.setAttribute('data-won', i); b.disabled = !!es.given; b.addEventListener('click', () => { es.won = t.name; quiet(); hostCmd({ cmd: 'cut', title: t.name.toUpperCase() + ' WINS', sub: KW }); renderPanel(); }); g.appendChild(b); }); c3.appendChild(g);
      const pz = es.kind === 'immunity' ? [] : (es.prizes || []);
      if (es.won) stat('<b>' + esc(es.won) + '</b> ' + (es.kind === 'reward' ? 'wins reward.' : es.kind === 'immunity' ? 'wins immunity.' : 'wins reward and immunity.'), 'wonstat');
      if (es.won && !es.given) big(pz.length ? 'Give the prizes' : 'Done', '', () => { givePrizes(Object.assign(es, { prizes: pz })); done.result = true; renderPanel(); }, 'evgive');
      else if (es.given) { const n = es.given.filter(q => !q.none).length, tr = pz.filter(q => q.box === 'trip').map(q => prizeName(q.id)); stat((n ? n + (n === 1 ? ' prize is' : ' prizes are') + ' out.' : '') + (tr.length ? ' Trip: ' + esc(tr.join(', ')) + '.' : '') || 'Done.', 'givenstat'); }
    },
    tribalVote(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      if (!here || here.phase !== 'locked') c3.appendChild(make('p', 'hint', 'Nobody is at Tribal yet.'));
      else if (!tc) big('Open the vote', '', () => go(['Open the vote', 'vote']), 'evvote');
      else {
        /* the list scrolls; what it says and the one button stay put (Tom, 2026-12-04: "the scrolling is for the list items. If
           it's a control or a label or something, that has to be on a stationary margin"; "Everyone has voted" looked like a
           button and was not one; Tally was a button and looked switched off) */
        c3.appendChild(voteList()); const nv = votersNow().length, all = tc.votes.length === nv;
        stat((tc.tied ? '<b>Revote:</b> ' + esc(tc.tied.join(' or ')) + '.<br>' : '') + (tc.at ? esc(tc.at) + ' is at the voting booth.' : all ? '<b>Everyone has voted.</b>' : tc.votes.length + ' of ' + nv + ' voted.'), 'votestat');
        if (!tc.order) { const b = big(all ? 'Tally the votes' : 'Tally now (' + tc.votes.length + ' of ' + nv + ')', '', () => { go(['Tally', 'tally']); done.vote = true; evStage = 'read'; renderPanel(); }, 'evtally'); b.disabled = !!tc.at || !tc.votes.length; }
      }
    },
    tribalRead(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      if (!tc || !tc.votes.length) c3.appendChild(make('p', 'hint', 'Nobody has voted yet.'));
      else { if (!tc.order) go(['Tally', 'tally']); if (tc.order) {
        if (!sealed()) run().wait = 'read';
        const picking = sealed() && !tc.order.out && (!!tc.dead || !drawers().length);   // choosing who goes, or who draws: that list has the room, not the votes already read
        if (!picking) { c3.appendChild(readOut()); foot.appendChild(tallyLine()); }
        if (sealed()) { if (tc.dead !== 'rocks') foot.appendChild(resultLine());   // drawing rocks: the line above the list already names the tied, and the list needs the room
          /* A TIE (see "A TIE, THE SHOW'S WAY" above): a revote, then a deadlock, then rocks. The lists scroll; what it says
             and the buttons stay put. */
          if (!tc.order.out) {
            const tie = tiedNow(), dr = drawers(), again = () => { delete done.vote; revote = tie.slice(); tc = null; go(['Open the vote', 'vote']); evStage = 'vote'; renderPanel(); };
            const pickList = (names, attr, tag, fn) => { const l = make('div', 'list vote'); names.forEach(n => { const p = people.find(q => q.who === n), row = make('button', 'item'); row.type = 'button'; row.setAttribute(attr, n); if (p) row.appendChild(face(p)); const col = make('div', 'grow'); col.appendChild(make('div', 't', esc(n))); const tg = tag(n); if (tg) col.appendChild(make('span', 'tag ' + tg[1], tg[0])); row.appendChild(col); row.addEventListener('click', () => fn(n)); l.appendChild(row); }); c3.appendChild(l); };
            if (tc.round !== 2 && dr.length) { big('Revote \u203a', '', again, 'evrevote'); }
            else if (!dr.length) { stat('Who goes?', 'tiestat'); pickList(tie, 'data-agree', () => null, n => tieOut(n, 'agreed')); }
            else if (!tc.dead) { stat('<b>Deadlock.</b>', 'tiestat'); big('They agreed \u203a', '', () => { tc.dead = 'agree'; renderPanel(); }, 'evagree'); big('🪨 No: draw rocks \u203a', 'warn', () => { tc.dead = 'rocks'; tc.safe = []; renderPanel(); }, 'evrocks'); }
            else if (tc.dead === 'agree') { stat('Who goes?', 'tiestat'); pickList(tie, 'data-agree', () => null, n => tieOut(n, 'agreed')); big('\u2039 Back', 'quiet', () => { tc.dead = null; renderPanel(); }, 'evdeadback'); }
            else { const safe = tc.safe || [], left = dr.filter(n => !safe.includes(n));
              stat(esc(tie.join(' and ')) + (tie.length > 1 ? ' are' : ' is') + ' safe. <b>' + left.length + '</b> ' + (left.length === 1 ? 'draws' : 'draw') + '. Tap anyone immune.', 'tiestat');
              pickList(dr, 'data-rock', n => safe.includes(n) ? ['Immune: no rock', 'found'] : ['Draws', ''], n => { tc.safe = safe.includes(n) ? safe.filter(q => q !== n) : safe.concat([n]); renderPanel(); });
              const b = big('🪨 Draw the rocks', 'warn', () => drawRocks(), 'evdraw'); b.disabled = !left.length; big('\u2039 Back', 'quiet', () => { tc.dead = null; renderPanel(); }, 'evdeadback'); }
          }
          else if (waitingBoot() && !snuff) { /* walked out and waiting at the end of the boardwalk: the Boot button is below */ }
          else if (!(gath && gath.set && TSET())) big('🔥 The tribe has spoken', 'warn', () => { go(['Out', 'out']); done.read = true; renderPanel(); }, 'evout');
          else if (!snuff) big('🔥 Bring your torch', 'warn', () => go(['Out', 'out']), 'evout');
          else if (snuff.stage === 'walking') stat(esc(snuff.name) + ' is walking up.', 'snuffstat');
          else if (snuff.stage === 'there') big('🔥 Snuff the torch', 'warn', () => snuffDo(), 'evsnuff');
          else if (snuff.stage === 'snuffed') big("It's time for you to go", '', () => { snuffGo(); renderPanel(); }, 'evgo'); } } }
      { const w = waitingBoot(); if (w && !snuff) { stat('<b>' + esc(w.p.who) + '</b> is at the end of the boardwalk.', 'bootstat'); big('Boot ' + esc(w.p.who), 'warn', () => { bootOut(); done.read = true; advance(); }, 'evboot'); } }
    },
    /* TREE MAIL FOR EVERYONE (Tom, 2026-12-03: "a tree mail going to everybody would be like an event. But sometimes a tree mail only goes to one tribe"): one letter, every tribe. A letter to one tribe is on that tribe's head in Tribes. */
    treeMail(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      c3.appendChild(make('p', 'hint', 'One letter to every tribe.'));
      c3.appendChild(writeLine('mailall', 'Tree mail for everyone', t => { logTalk('mail', 'Everyone', t); renderPanel(); }));
      (S.talk || []).filter(e => e.kind === 'mail' && e.to === 'Everyone').slice(0, 3).forEach(e => c3.appendChild(talkRow(e)));
    }
  };
  /* tests: every name events.js uses is a function here (an empty list is right) */
  function eventsMissing() {
    const miss = [], need = (t, n, where) => { if (n && !(/^picked:/.test(n)) && typeof t[n] !== 'function') miss.push([where, n].join(' ')); }, cond = (w, where) => [].concat(w || []).forEach(q => need(EVIS, q.replace(/^!/, ''), where));
    EVENTS.forEach(e => { const at = e.id; cond(e.stays, at); cond(e.over, at); need(EVREADY, e.ready, at); need(EVTRIP, e.trip, at); need(EVRESET, e.reset, at); need(EVPANEL, e.locked, at);
      e.stages.forEach(st => { const w = at + '.' + st.id; cond(st.doneWhen, w); need(EVUNDO, st.undo, w); need(EVPANEL, st.panel, w); if (st.blocked) cond(st.blocked[0], w);
        (st.controls || []).forEach(q => { need(EVCTL, q.c, w); cond(q.when, w); cond(q.needs, w); need(EVDO, q.do, w); need(EVLINE, q.line, w); if (q.c === 'who' && q.of !== 'tribes') need(EVFROM, q.of, w); need(EVFROM, q.from, w); }); }); });
    return miss;
  }
  function renderEvents(el) {
    const S = crew.season; el.classList.add('colmode');
    const K = EVLIST.some(e => e[0] === evSel) ? evSel : null, E = K ? evDef(K) : null, ST = K ? EVSTAGES[K] : [], es = K ? (evState[K] = evState[K] || {}) : {};
    if (K && !ST.some(q => q[0] === evStage)) evStage = ST[0][0];
    const cols = make('div', 'thirds evcols'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
    c1.appendChild(make('div', 'ch', 'Events'));
    EVLIST.forEach(([k, ic, n]) => { const b = make('button', 'c3b evb' + (K === k ? ' on' : ''), '<span class="evn">' + esc(n) + '</span><span class="evi">' + ic + '</span>'); /* the word, then its icon to the right (Tom: the trophy was "coming out of the top of the button") */ b.type = 'button'; b.setAttribute('data-ev', k); b.addEventListener('click', () => { evSel = k; evStage = null; renderPanel(); }); c1.appendChild(b); });
    c2.appendChild(make('div', 'ch', 'Stages'));
    void 0;
    /* THE STEP TRAIL (Tom, 2026-12-03: "when those buttons are pressed, then it sort of like releases the next one ... all the
       buttons have dots, and when once they're done, the dot is green, and then it goes to the next button"; a step is open only
       when it makes sense, so nobody is pulled into a booth from camp; "you would be able to go back"; locked steps stay locked:
       "breaking the order is more annoying than anything else"; "it would reset once it's done"). The dots are the host's
       checklist: what is done, and what is next. */
    /* the trail does not reset while they are still on the set (Tom, 2026-12-04: after Let them roam "the tribal council event has reset" with everyone still there) */
    const stillAtSet = !!(E && E.stays && EVIS[E.stays]({}));
    const done = es.done = es.done || {}, cond0 = stepCond(K), allDone = ST.length && ST.every(([k]) => done[k]), cond = allDone && !cond0.ok && stillAtSet ? { ok: true, why: '' } : cond0;
    if (allDone && (!cond.ok || (E.over && EVIS[E.over]({ es })))) { Object.keys(done).forEach(k => delete done[k]); if (E.reset) EVRESET[E.reset](es); }   // (sitting out is one challenge: it ends with it)   // the trail resets once it is over and they have gone
    /* Bring them in is done once they are there (however they came: this stage, or Move), and not done again once they have gone */
    if (E) { const ii = E.stages.findIndex(q => q.arrive); if (ii >= 0) { const k = ST[ii][0]; if (cond0.ok) done[k] = true; else if (!ST.slice(ii + 1).some(([q]) => done[q])) delete done[k]; } }
    if (E) E.stages.forEach(q => { if (q.doneWhen) { if (evIs({ es }, q.doneWhen)) done[q.id] = true; else delete done[q.id]; } });   // Exile: sent while someone is there; over when nobody is
    const open = k => { const i = ST.findIndex(q => q[0] === k); return (cond.ok || !!E.stages[i].early) && ST.slice(0, i).every(([q]) => done[q]); };   // a challenge can be set up before anyone is sent to it; bringing them in is how they get there
    if (E && E.free && !open(evStage)) evStage = ST[0][0];
    if (K && !E.free && (!open(evStage) || (done[evStage] && ST.some(([q]) => !done[q] && open(q))))) { const nx = ST.find(([q]) => !done[q] && open(q)); evStage = nx ? nx[0] : (ST.slice().reverse().find(([q]) => done[q]) || ST[0])[0]; }
    ST.forEach(([k, n], i) => { const ok = open(k), b = make('button', 'c3b stb' + (k === evStage ? ' on' : '') + (ok ? '' : ' lock') + (done[k] ? ' done' : ''), '<span class="sn">' + (done[k] ? '\u2713' : i + 1) + '</span>' + esc(n)); b.type = 'button'; b.disabled = !ok; b.setAttribute('data-stage', k); b.addEventListener('click', () => { evStage = k; renderPanel(); }); c2.appendChild(b); });
    if (K && !cond.ok && cond.why) c2.appendChild(make('p', 'hint', esc(cond.why)));
    const lastDone = ST.slice().reverse().find(([k]) => done[k]);
    if (lastDone) { const bk = make('button', 'c3b stback', '\u2039 Back a step'); bk.type = 'button'; bk.id = 'stepback'; bk.addEventListener('click', () => { stepBack(K, lastDone[0]); evStage = lastDone[0]; renderPanel(); }); c2.appendChild(bk); }
    const foot = make('div', '');
    const stat = (html, id) => { const p = make('p', 'fstat', html); if (id) p.id = id; foot.appendChild(p); return p; };   // a status: plain words in the margin, never drawn like a button
    const big = (label, cls, fn, id) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); foot.appendChild(b); return b; };
    c3.appendChild(make('div', 'ch', esc(K ? (ST.find(q => q[0] === evStage) || [0, ''])[1] : 'Controls')));
    const here = gath && gath.trip && trips.includes(gath.trip) ? gath : null, mine = E && E.trip ? EVTRIP[E.trip](K) : null;
    const status = () => { if (mine) c3.appendChild(make('p', '', '<b>' + esc(mine.who) + ' → ' + esc(mine.name) + '</b><br>' + (mine.phase === 'called' ? 'Gathering at the boat.' : mine.phase === 'boat' ? 'On the boats.' : mine.phase === 'walk' ? 'Walking up from the landing.' : here && here.trip === mine ? (here.phase === 'locked' ? (gath && gath.set ? 'In their seats.' : 'On their marks.') : 'Walking to their marks.') : 'There.'))); };
    const say1 = t => { hostCmd({ cmd: 'say', text: t }); said.push(t); if (said.length > 3) said.shift(); logTalk('say', here ? here.who : 'Everyone', t); };   // kept in Talk as Said
    const howSeg = () => { const f = make('div', 'field', '<span>How</span>'), sg = segOf([[false, 'Cinematic'], [true, 'Snap']], () => evSnap, v => { evSnap = v; }); sg.id = 'evhow'; f.appendChild(sg); c3.appendChild(f); };   // every move in an event: Cinematic unless Snap is picked (it goes back to Cinematic after each move)
    /* who is left behind, and why; a tap adds them by hand (never someone voted out) */
    const leftList = call => { if (!call.left.length && !call.sit.length) return; const f = make('div', 'field', '<span>Left behind</span>'), row = make('div', 'chips'); row.id = 'evleft';
      call.left.forEach(o => { const b = make('button', 'pick', esc(o.p.who) + ' <small>' + esc(o.why) + '</small>'); b.type = 'button'; b.setAttribute('data-left', o.p.who); b.setAttribute('data-why', o.k); b.disabled = o.k === 'out'; b.addEventListener('click', () => { evAdd.add(o.p.who); renderPanel(); }); row.appendChild(b); });
      [...evAdd].forEach(n => { const p = person(n); if (!p || !call.who.includes(p)) return; const b = make('button', 'pick on', esc(n) + ' <small>added</small>'); b.type = 'button'; b.setAttribute('data-added', n); b.addEventListener('click', () => { evAdd.delete(n); renderPanel(); }); row.appendChild(b); });
      if (row.children.length) { f.appendChild(row); c3.appendChild(f); }
      if (call.sit.length) c3.appendChild(make('p', 'hint', 'Sitting out: ' + esc(call.sit.map(p => p.who).join(', ')) + '.')); };
    const x = { K, E, es, done, S, c3, foot, big, stat, status, howSeg, leftList, here, mine, cond, stillAtSet };   // what every control and panel is handed
    if (!S || !S.begun) c3.appendChild(make('p', 'hint', 'Begin a season first.'));
    else if (K && !open(evStage)) { c3.appendChild(make('p', 'hint', esc(cond.why || 'Do the step before first.'))); if (E.locked) EVPANEL[E.locked](x); }
    else if (!K) c3.appendChild(make('p', 'hint', ''));
    else drawStage(E.stages.find(q => q.id === evStage), x);
    framed(c1, 'ev:list'); framed(c2, 'ev:st:' + K); framed(c3, 'ev:c:' + K + ':' + evStage, { foot: foot.children.length ? foot : null });
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
  }
  /* TALKING IS DONE ON THE PIECES (Tom, 2026-12-03: "if he wanted to chat with a player, he could go to the players tab, pick a
     player, and then there could be a message player right there on that player. Or he can tap the tribe, and then there can be
     a message tribe, and then that would go to their tree mail ... maybe the chat bubble ... could just be like a quick history
     of all the players' chats that he could scroll through"). Messages are written on a player's card or a tribe's head; every
     one is kept here, in one list, newest first. Calls and confessionals are logged too (no sound behind them yet). */
  const TALKK = { mail: [IC.mail, 'Tree mail'], dm: [IC.message, 'Message'], conf: [IC.conf, 'Confessional'], call: [IC.call, 'Call'], say: [IC.say, 'Said'] };
  function logTalk(kind, to, text) {
    const S = crew.season; S.talk = S.talk || []; S.talk.unshift({ t: Date.now(), kind, to, text: text || '' }); if (S.talk.length > 300) S.talk.length = 300;
    const me = people.find(p => p.real);                          // the player on this device hears it (the stand-in for a server)
    if (me && me.cast) { const tr = me.tribe ? me.tribe.name : '';
      if (kind === 'mail' && (to === tr || to === 'Everyone')) { hostCmd({ cmd: 'cut', title: 'TREE MAIL', sub: '' }); if (text) hostCmd({ cmd: 'say', text }); }
      else if ((kind === 'dm' || kind === 'conf') && to === me.who && text) hostCmd({ cmd: 'say', text }); }
    save();
  }
  function writeLine(id, ph, sendIt) {                              // a one-line box with Send
    const row = make('div', 'row wline'), i = make('input'), b = make('button', 'btn small', 'Send'); i.type = 'text'; i.placeholder = ph; i.maxLength = 140; i.className = 'grow sayline'; i.id = id; b.type = 'button'; b.id = id + 'go';
    const go = () => { const t = i.value.trim(); if (!t) return; sendIt(t); }; b.addEventListener('click', go); i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); row.appendChild(i); row.appendChild(b); return row;
  }
  const talkRow = e => { const k = TALKK[e.kind] || ['•', e.kind], hm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return make('div', 'sf talkrow', '<span class="w">' + k[0] + ' <b>' + esc(e.to) + '</b>' + (e.text ? ' ' + esc(e.text) : ' <i>' + k[1].toLowerCase() + '</i>') + '</span><small>' + hm + '</small>'); };
  /* TALK KEEPS WHAT IS WORTH KEEPING (Tom, 2026-12-03: calls are "not really anything that ... you would go back in your history of
     ... seems like too much"; "the only thing you would want to keep track of are" confessionals, "and i guess the tree mail could be
     good because tree mail goes per tribe so when you tap the tree mail i want to see maybe like the three columns for the three
     tribes and be able to click on whatever day the tree mail came day one, day two, day three ... and then read what the tree mail
     is because it's going to be tiny ... figure out a clever way"). Tree mail: a column a tribe, its days in it; tap a day and the
     letter opens wide across the panel to read. A letter to everyone is in every tribe's column. Confessionals: kept for when
     players can make them. */
  /* ONE LAYOUT FOR ALL OF TALK (Tom, 2026-12-03: "tree mail would be by tribe ... confessionals that would be by player ... And then
     there should also be messages by player too"; "what if the tribe columns were the same, where they were all there, but tapping
     that button for tree mail confessionals or messages just sorted it by tribe so that you can still see the players sorted in
     their tribe?"). The tribe columns always stay. Tree mail: each column lists the days that tribe got mail. Confessionals and
     Messages: each column lists that tribe's players. Tap a day or a player: it opens wide to read, by day. */
  let talkOnly = 'mail', readMail = null;
  const seasonDay = t => { const S = crew.season, all = (S.talk || []).map(e => e.t), t0 = S.begunAt || (all.length ? Math.min(...all) : t), d0 = new Date(t0); d0.setHours(0, 0, 0, 0); return Math.floor((t - d0.getTime()) / 864e5) + 1; };
  const TALKSHOW = [['mail', IC.mail, 'Tree mail'], ['conf', IC.conf, 'Confessionals'], ['dm', IC.message, 'Messages']];
  const ofPlayer = (kind, who) => (crew.season.talk || []).filter(e => e.kind === kind && (e.to === who || e.from === who) && e.text);
  function renderTalk(el) {
    const S = crew.season, all = S.talk || []; el.classList.add('colmode');
    if (readMail) {                                             // open wide to read
      const R = readMail, f = make('div', 'c3 wide c3det mailread'); let list, head;
      if (R.kind === 'mail') { const tr = S.tribes[R.ti]; head = IC.mail + ' ' + tr.name + ' · Day ' + R.day; list = all.filter(e => e.kind === 'mail' && (e.to === tr.name || e.to === 'Everyone') && seasonDay(e.t) === R.day); }
      else { head = (R.kind === 'conf' ? IC.conf : IC.message) + ' ' + R.who; list = ofPlayer(R.kind, R.who); }
      f.appendChild(make('div', 'ch', esc(head)));
      list = list.slice().sort((a, b) => a.t - b.t);
      if (!list.length) f.appendChild(make('p', 'hint', R.kind === 'conf' ? 'No confessionals yet.' : R.kind === 'dm' ? 'No messages yet. Write to them from their card in Tribes.' : 'No tree mail that day.'));
      let day = null;
      list.forEach(e => { const d = seasonDay(e.t); if (R.kind !== 'mail' && d !== day) { day = d; f.appendChild(make('div', 'sub', 'Day ' + d)); }
        const from = e.from ? e.from : 'You (host)', tm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        f.appendChild(make('div', 'letter' + (R.kind === 'dm' && !e.from ? ' mine' : ''), '<p>' + esc(e.text) + '</p><small>' + (R.kind === 'mail' ? (e.to === 'Everyone' ? 'To every tribe' : 'To ' + esc(e.to)) : esc(from)) + ' · ' + tm + '</small>')); });
      framed(f, 'talk:read', { acts: [['\u2715', () => { readMail = null; renderPanel(); }, false, 'mailx']] }); el.appendChild(f); return;
    }
    const top = make('div', 'seg talkshow'); TALKSHOW.forEach(([k, ic, n]) => { const b = make('button', talkOnly === k ? 'on' : '', ic + ' ' + n); b.type = 'button'; b.setAttribute('data-talk', k); b.addEventListener('click', () => { talkOnly = k; renderPanel(); }); top.appendChild(b); }); el.appendChild(top);
    const grid = make('div', 'thirds talkcols'); grid.style.gridTemplateColumns = 'repeat(' + S.tribes.length + ', minmax(0, 1fr))';
    S.tribes.forEach((tr, ti) => {
      const c = make('div', 'c3'), h = make('div', 'ch'); h.appendChild(dot(tr.color)); h.appendChild(document.createTextNode(' ' + tr.name)); c.appendChild(h);
      if (talkOnly === 'mail') {
        const days = {}; all.filter(e => e.kind === 'mail' && (e.to === tr.name || e.to === 'Everyone')).forEach(e => { const d = seasonDay(e.t); days[d] = (days[d] || 0) + 1; });
        const ks = Object.keys(days).map(Number).sort((a, b) => b - a);
        if (!ks.length) c.appendChild(make('p', 'hint', 'No tree mail yet.'));
        ks.forEach(d => { const b = make('button', 'c3b dayb', '<b>Day ' + d + '</b> <small>' + (days[d] > 1 ? days[d] + ' letters' : '') + '</small>'); b.type = 'button'; b.setAttribute('data-day', ti + ':' + d); b.addEventListener('click', () => { readMail = { kind: 'mail', ti, day: d }; renderPanel(); }); c.appendChild(b); });
      } else people.filter(p => p.cast && p.cast.tribe === ti).forEach(p => {
        const n = ofPlayer(talkOnly, p.who).length, b = make('button', 'c3b dayb' + (n ? '' : ' none')); b.type = 'button'; b.setAttribute('data-who', p.who); b.appendChild(face(p)); b.appendChild(make('span', 'grow', esc(p.who))); if (n) b.appendChild(make('small', 'cnt', String(n)));
        b.addEventListener('click', () => { readMail = { kind: talkOnly, who: p.who }; renderPanel(); }); c.appendChild(b); });
      framed(c, 'talk:' + talkOnly + ':' + ti); grid.appendChild(c);
    });
    el.appendChild(grid);
  }



  /* ---------------- pictures ---------------- */
  const pics = {};
  function bigPic(kind) {                                       // a placed thing, on clear glass
    if (!pics[kind]) { const c = G.makeCanvas(16, 16); G.ISLAND_ART[kind === 'spot' ? 'bush' : kind](c.p); pics[kind] = c.c; }
    return pics[kind];
  }
  function thumb(kind, hold, ground) {                          // a small picture for lists: the thing on its ground, and what is inside
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d');
    x.drawImage(G.tiles[ground || 'g'], 0, 0);
    if (kind) x.drawImage(bigPic(kind), 0, 0);
    if (hold) x.drawImage(G.itemIcon(hold), kind ? 8 : 4, kind ? 0 : 4);
    return c;
  }
  function icon(id) { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').drawImage(G.itemIcon(id), 0, 0); return c; }
  /* CROUCHED ON THE HOST'S MAP TOO (Tom, 2026-12-07: "you can make him crouch in the player view, but in host view, he's not crouched.
     That is a problem with syncing the views"). The game says when its hero is down; he is drawn folded the way the game draws him
     (moves.js, folded): the top half over the feet. */
  const folds = new WeakMap();
  /* HOW SOMEONE LOOKS, AS ONE RECORD (21:59 call): a player as their game sent it (p.look); a computer player worked out here from
     what it is doing, the way a player doing the same would look (a torch, the machete at work or on the way, what it carries
     to the fire, the site or the larder). style: the person's picture, with the boat when they are in it. */
  const BOT_CARRY = window.SURVIVOR_CATALOG.BOTS.carry;           // (catalog.js, BOTS.carry)   // (a mat's leaves are in the pack while the machete is in the hands)
  function botHand(p) {
    const j = p.job; if (!j || !p.cast) return null; const pk = botPack(p.cast);
    if (pk.ttorch_l > 0) return 'ttorch_l'; if (pk.ttorch > 0 && j.stage === 'carry') return 'ttorch';
    if (j.stage === 'carry') { const want = BOT_CARRY[j.kind]; if (want && (pk[want] > 0 || want === 'wood')) return want; return ['bamboo', 'frond', 'coconut', 'grub', 'fish', 'pot'].find(k => pk[k] > 0) || null; }
    if (pk.machete > 0) return 'machete';
    if (pk.fishgear > 0 && j.kind === 'fish') return 'fishgear';
    if (pk.pole > 0 && j.kind === 'polefish') return 'pole';
    if (pk.net > 0 && j.kind === 'netfish') return 'net';
    return null;
  }
  function lookOf(p) {
    const L = p.look || {}, real = !isBot(p), hand = real ? (L.hand || null) : botHand(p);
    let style = p.real && !p.pack ? p.bare : p.style;
    if (L.boat && p.cast && p.tribe && G.survivorLook) style = G.survivorLook(p.cast.look, p.tribe.color, p.pack !== false, true);
    else if (L.boat && G.STYLES) style = G.STYLES[(p.pack === false ? 'you' : 'you_pack') + '_boat'] || style;
    return { hand, side: L.side || 'right', swing: real ? (L.swing || 0) : 0, swingDir: L.swingDir || p.dir, boat: !!L.boat, style };
  }
  const cutStands = []; function cutStand(n) { return cutStands[n] || (cutStands[n] = (() => { const q = G.makeCanvas(16, 16); G.survivorBambooArt(q.p, n); return q.c; })()); }   // a stand with n of its three canes left, as the game draws it
  function downIf(p, im) { if (!p.crouch || !im) return im; let c = folds.get(im); if (!c) { c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 16, 8, 0, 4, 16, 8); x.drawImage(im, 0, 12, 16, 4, 0, 12, 16, 4); folds.set(im, c); } return c; }
  function face(p) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(G.sprite(p.real && !p.pack ? p.bare : p.style, 'down', 0), 0, 0); return c; }

  /* ---------------- the map view: drag, pinch, wheel, buttons ---------------- */
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (r.width === W && r.height === H && d === dpr) return;
    const first = !W, oW = W, oH = H; W = r.width; H = r.height; dpr = d; if (!first) { view.x += (W - oW) / 2; view.y += (H - oH) / 2; }   // the middle stays the middle when the panel opens or shuts (no jump)
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    minS = Math.min(W / mapW(), H / mapH()) * 0.9;
    if (first) fitAll(true); else clamp(); labelUI = null;
    wrap.classList.toggle('short', H < 470);                        // a short map (the panel up): the roam buttons go in a row, clear of the zoom (Tom, 2026-12-03)
  }
  function clamp() {
    view.s = Math.max(minS, Math.min(8, view.s));
    const mw = mapW() * view.s, mh = mapH() * view.s, pad = 60;
    view.x = mw <= W ? (W - mw) / 2 : Math.max(W - mw - pad, Math.min(pad, view.x));
    view.y = mh <= H ? (H - mh) / 2 : Math.max(H - mh - pad, Math.min(pad, view.y));
  }
  function zoomAt(sx, sy, s) {
    s = Math.max(minS, Math.min(8, s));
    const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s;
    view.s = s; view.x = sx - wx * s; view.y = sy - wy * s; clamp();
  }
  function flyTo(cx, cy, s, now) {                              // glide so that world point cx,cy (dots) is in the middle
    s = Math.max(minS, Math.min(8, s));
    const to = { s, x: W / 2 - cx * s, y: H / 2 - cy * s };
    /* where it will really come to rest (the map's edges hold it): glide straight there, and not at all if it is there already
       (Tom, 2026-12-04: starting a season, or pressing All when it is already in full view, "does just like the tiniest little
       motion. So I wish that it didn't move at all"). It used to glide to the spot asked for, then jump to the spot allowed. */
    { const was = Object.assign({}, view); Object.assign(view, to); clamp(); Object.assign(to, view); Object.assign(view, was); }
    if (now) { Object.assign(view, to); fly = null; }
    else if (Math.abs(to.s - view.s) < 1e-6 && Math.abs(to.x - view.x) < 0.5 && Math.abs(to.y - view.y) < 0.5) fly = null;
    else fly = { from: Object.assign({}, view), to, t: 0 };
  }
  /* ALL fits the islands, not the whole sea round them (Tom, 2026-12-03: "a touch too zoomed out") */
  /* ...and every bit of land, the smallest islet too (Tom: "a little tiny island ... has to stay in view"), in the part of the map the
     panel leaves showing (Tom: with the panel up "it barely just doesn't fit") */
  let landBox = null; const NOT_FILMED = ['MALOLO'];
  function allLand() {
    if (landBox) return landBox; const CH = G && G.islandChart, S = G && G.islandScale; if (!CH || !S) return null;
    const k = S.across / CH[0].length, sea = '~ulw'; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    /* ...but only the islands the show films on (Tom, 2026-12-03: "default make the map stay zoomed in on only the cluster that's
       relevant for filming"). Malolo, the jury's island, is left out of the fit: search or pan to see it. */
    const off = ((G.ISLAND_SET && G.ISLAND_SET.isles) || []).filter(q => NOT_FILMED.includes(q.name)).map(q => q.box);
    const out = (i, j) => off.some(b => (i + 0.5) * k >= b[0] - 60 && (i + 0.5) * k <= b[2] + 60 && (j + 0.5) * k >= b[1] - 60 && (j + 0.5) * k <= b[3] + 60);
    CH.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (!sea.includes(row[i]) && !out(i, j)) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } });
    return (landBox = x1 < 0 ? null : [x0 * k, y0 * k, (x1 + 1) * k, (y1 + 1) * k]);
  }
  const fitAll = now => { const b = allLand(); if (!b) return flyTo(mapW() / 2, mapH() / 2, minS / 0.9 * 0.96, now); fitSeen(b, Math.max(48, Math.round(Math.max(b[2] - b[0], b[3] - b[1]) * 0.05)), now); };   // a little sea all round, so nothing (the Sandbank) sits on the edge
  const fitSeen = (b, pad, now) => {                             // a box of tiles, fitted into the part of the map above the panel
    const pn = $('#panel'), c0 = cv.getBoundingClientRect(), pr = pn && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') ? pn.getBoundingClientRect() : null;
    const seen = pr && pr.top > c0.top + 80 && pr.top < c0.bottom ? pr.top - c0.top : H, s = Math.min(2, W / ((b[2] - b[0] + pad * 2) * T), seen / ((b[3] - b[1] + pad * 2) * T));
    flyTo((b[0] + b[2]) / 2 * T, (b[1] + b[3]) / 2 * T + (H - seen) / 2 / Math.max(minS, s), s, now); };
  function setMode() {}                                         // there was a second map once (the camp rooms); callers are left as they were
  const SET_MAP = 'https://claude.ai/artifact/EX7G4Gjqz9hkWK52RL6iMB';   // Tom's own page: the real filming islands, camps, Mana HQ and a camp layout, with sources
  /* THE SMALL BUTTONS ON THE MAP (Tom, 2026-12-02: "the controls for the map sprite need to be more compact and better. Upper
     right out of the way. All top buttons should be small like the bottom bar."). Each is an emoji with one small word, like
     the tools. Top left: the red bounds, and who is being followed. Top right, in a column: Roam and, once his sprite is in,
     Reframe, Centre, Use and Out. ("Whole set" went: the zoom's own All does it.) */
  /* ONE SWITCH FOR THE RED LINES (Tom, 2026-12-02: he turned the bounds on, went to a camp from the Areas list, and "they all
     would turn on and off except one boundary that I had that I went to. That boundary stayed on"). The area he goes to is
     lit by itself, apart from the rest. So the switch now means: if any red is showing, all of it goes off, the one he went
     to included; if none is showing, all of them come on. */
  function boundsSwitch() { if (showBounds || areaSel) { showBounds = false; areaSel = null; } else showBounds = true; renderChips(); renderPanel(); }
  function renderChips() {
    if (!srch.open) renderSearch(); labelUI = null;
    const chips = $('#rooms'), side = $('#roambox'); chips.innerHTML = ''; side.innerHTML = '';
    const add = (box, id, icon, word, fn, on) => { const b = make('button', 'mini' + (on ? ' on' : '') + (icon ? '' : ' wordb'), (icon ? '<i>' + icon + '</i>' : '') + word); b.type = 'button'; b.id = id; b.setAttribute('aria-label', word); b.addEventListener('click', fn); box.appendChild(b); return b; };
    if (G.ISLAND_SET && G.ISLAND_SET.bounds) add(chips, 'fitall', '', 'All', () => fitAll());   /* All is up top with the other map controls (Tom, 2026-12-03: at the bottom it covered the little island) */
    if (G.ISLAND_SET && G.ISLAND_SET.bounds) add(chips, 'bounds', '', 'Bounds', boundsSwitch, showBounds || !!areaSel);     // the red bounds of every area: his to switch on and off
    if (G.ISLAND_SET && G.ISLAND_SET.bounds) add(chips, 'labels', '', 'Labels', () => { showLabels = !showLabels; try { localStorage.setItem('survivor-labels', showLabels ? 'on' : 'off'); } catch (e) { /* fine */ } renderChips(); }, showLabels);   // the place names: his to switch on and off
    /* no 👁 chip while following someone (Tom, 2026-12-03: "That shouldn't even be a thing ... it's obvious that I'm locked on to somebody") */
    /* ROAM, REFRAME AND OUT ON THE CHIPS' ROW, IN PLAIN WORDS (Tom, 2026-12-07: "put the roam reframe and out button under the search bar"; "plain words and the same size as the other three buttons"; "only remove the emojis on those three buttons"; "the same row and to the right of all bounds and labels") */
    add(chips, 'roam', '', 'Roam', () => { roam = !roam; if (armed) disarm(); if (!roam) { roamTo = steer = null; } else if (roamer) follow = roamer.who; renderChips(); say(roam ? (roamer ? 'Roam is on. Tap to walk or to place yourself.' : 'Roam is on. Tap the map where you want to stand.') : 'Roam is off. Taps select things again.'); }, roam);
    if (roamer) {
      add(chips, 'reframe', '', 'Reframe', () => { follow = roamer.who; flyTo(roamer.px + 8, roamer.py + 8, Math.max(2, closeUp())); renderChips(); });
      add(chips, 'roamout', '', 'Out', roamOut);
    }
  }
  function showSpot(map, x, y) { const q = wpx(map, x, y); flyTo(q[0] + 8, q[1] + 8, closeUp()); }
  const closeUp = () => Math.max(view.s, 2);

  const pts = new Map(); let travel = 0, pinch = null;
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    if (e.isPrimary) pts.clear();                                // a new touch starts clean: a finger whose lift was never reported must not turn the next touch into a pinch
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); fly = null;
    if (pts.size === 1) travel = 0;
    if (pts.size === 1 && roam && roamer) { steerPend = { t: performance.now(), x: e.offsetX, y: e.offsetY }; stuck = 0; }   // one finger, held: he will come toward it (after a moment, so a tap or a pinch is not taken for a walk)
    if (pts.size >= 2) { steer = null; steerPend = null; }       // two fingers are always the map's: zoom   // roaming with Centre on: press and hold, and he comes toward the finger
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; travel = 99; }
  });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) { hover = [e.offsetX, e.offsetY]; return; }
    const dx = e.offsetX - p.x, dy = e.offsetY - p.y; p.x = e.offsetX; p.y = e.offsetY;
    if (pts.size === 1 && roam && roamer) { travel += Math.abs(dx) + Math.abs(dy); if (steerPend) { steerPend.x = e.offsetX; steerPend.y = e.offsetY; if (steer || performance.now() - steerPend.t > 170) steer = spotOf(e.offsetX, e.offsetY); } }
    else if (pts.size === 1) { travel += Math.abs(dx) + Math.abs(dy); if (travel > 6) { view.x += dx; view.y += dy; clamp(); follow = null; cv.classList.add('drag'); } }
    else if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      view.x += dx / 2; view.y += dy / 2;
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.s * d / pinch.d);
      if (!(roam && centred())) follow = null;
      else if (Math.hypot((a.x + b.x) / 2 - pinch.mx, (a.y + b.y) / 2 - pinch.my) > 14) { follow = null; renderChips(); }   // roaming: two fingers DRAGGED slide the map and let go of Centre; two fingers pinched on the spot only zoom   // roaming and centred: the pinch zooms round him and he stays in the middle
    }
  });
  const up = e => {
    const p = pts.get(e.pointerId); if (!p) return;
    pts.delete(e.pointerId); cv.classList.remove('drag'); steer = null; steerPend = null;
    if (pts.size < 2) pinch = null;
    if (pts.size === 0 && (travel <= 6 || (roam && roamer && travel < 14)) && e.type === 'pointerup') tap(p.x, p.y);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { hover = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); fly = null; if (!(roam && centred())) follow = null; zoomAt(e.offsetX, e.offsetY, view.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0018))); }, { passive: false });
  /* DOUBLE-TAP AN ISLAND: IT FILLS THE MAP (Tom, 2026-12-03: "if i double click on one of the islands then it goes and fills the screen
     with that island"). Anywhere else, a double tap zooms in there as before. */
  function isleUnder(sx, sy) { const tx = (sx - view.x) / view.s / T, ty = (sy - view.y) / view.s / T, I = (G && G.ISLAND_SET && G.ISLAND_SET.isles) || []; let best = null;
    I.forEach(q => { const b = q.box; if (tx >= b[0] && tx <= b[2] && ty >= b[1] && ty <= b[3]) { const a = (b[2] - b[0]) * (b[3] - b[1]); if (!best || a < best.a) best = { q, a }; } }); return best ? best.q : null; }
  function doubleTap(sx, sy) { const q = isleUnder(sx, sy); if (q) { follow = null; areaSel = null; fitBox(q.box, 6); return; } const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s; flyTo(wx, wy, view.s * 1.8); }
  let lastTapAt = null;
  cv.addEventListener('dblclick', e => { e.preventDefault(); doubleTap(e.offsetX, e.offsetY); });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));   // the page itself never zooms
  $('#zoom').addEventListener('click', e => {
    const z = e.target.getAttribute('data-z'); if (!z) return; if (!(roam && centred())) follow = null;
    if (z === 'fit') return fitAll();
    const cx = (W / 2 - view.x) / view.s, cy = (H / 2 - view.y) / view.s; flyTo(cx, cy, view.s * (z === 'in' ? 1.6 : 1 / 1.6));
  });
  let hover = null;

  /* ---------------- tapping the map ---------------- */
  function spotOf(sx, sy) {
    const x = Math.floor((sx - view.x) / view.s / T), y = Math.floor((sy - view.y) / view.s / T);
    return tileOf('world', x, y) == null ? null : { map: 'world', x, y };
  }
  /* ONE WORLD (Tom, 2026-12-03): what lies on the set, the mats and the backpacks set down are the crew's shared lists
     (crew.ground, crew.mats, crew.packs), written by every game window. The host's map reads them, not each player's report. */
  const groundList = () => Array.isArray(crew.ground) ? crew.ground.filter(g => g.map === 'world') : [];
  function matsList() { const m = crew.mats || {}; return Object.keys(m).filter(w => m[w] && m[w].map === 'world').map(w => ({ who: w, map: 'world', x: m[w].x, y: m[w].y })); }
  function packsList() { const m = crew.packs || {}; return Object.keys(m).filter(w => m[w] && m[w].map === 'world').map(w => ({ who: w, map: 'world', x: m[w].x, y: m[w].y })); }
  function canPlace(r) {
    if (!r) return 'Tap on the island.';
    if (r.map === 'world' && view.s * T < 6) return 'Zoom in closer to place something exactly.';
    const t = tileOf(r.map, r.x, r.y);
    if (!OPEN.includes(t)) return 'That spot is not clear ground.';
    if (thingAt(r.map, r.x, r.y)) return 'Something is already there.';
    if ((G.WARPS[r.map] || []).some(w => w.x === r.x && w.y === r.y)) return 'That is a way in or out. Keep it clear.';
    if (matsList().some(m => m.map === r.map && m.x === r.x && m.y === r.y)) return 'That is somebody\'s sleeping mat.';
    if (people.some(p => p.seen && p.map === r.map && p.x === r.x && p.y === r.y)) return 'Somebody is standing there.';
    return '';
  }
  function tap(sx, sy) {
    { const now = performance.now(), L = lastTapAt; lastTapAt = { t: now, x: sx, y: sy }; if (L && now - L.t < 330 && Math.hypot(sx - L.x, sy - L.y) < 28 && !armed && !roam) { lastTapAt = null; return doubleTap(sx, sy); } }   // a second quick tap on a phone
    const r = spotOf(sx, sy);
    if (roam && !armed) return roamTap(r);
    if (boatPicking() && !armed) { const hitK = tagHit(sx, sy); if (hitK && hitK[0] === '#') { fitLandings(hitK.slice(1)); return; } const id = hitK; if (id) { const L = LANDINGS.find(q => q.id === id); pickPlace = { name: L.name, at: landingAt(L), landing: L.id }; renderPanel(); say('The boat goes to ' + L.name + '.'); return; } }
    if (follow && follow !== 'YOU' && !armed) { follow = null; renderChips(); renderPanel(); }      // tapping the map lets go of the player he was following
    if (armed) {
      if (mode === 'island' && view.s * T < 6) { flyTo((sx - view.x) / view.s, (sy - view.y) / view.s, 2); return say('Closer now. Tap the exact spot.'); }   // too far out to aim: the first tap brings him in on that place
      const no = canPlace(r); if (no) return say(no);
      if (armed.move) { const c = thing(armed.move); if (c) { c.map = r.map; c.x = r.x; c.y = r.y; say('Moved.'); pickThing(c.id); } }
      else if (armed.kind === 'ground') {                        // straight onto the square he tapped; stays armed, so a row of torches is tap, tap, tap
        const h = holdOf(pick); if (!h) { disarm(); return say('Pick an item first.'); }
        if ((crew.ground || []).some(g => g.map === r.map && g.x === r.x && g.y === r.y)) return say('Something is already there.');
        (crew.ground = crew.ground || []).push({ map: r.map, x: r.x, y: r.y, item: h.type, by: 'HOST', crew: true, name: h.name || undefined, text: h.text || undefined });
        save(); say(cap(typeName(h)) + ' on the ground. Tap again for another, or Done.'); return;
      }
      else {
        const c = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), map: r.map, x: r.x, y: r.y, kind: armed.kind, holds: isCamp(armed.kind) || isBox(armed.kind) || isBuilt(armed.kind) ? null : holdOf(pick), need: pick.need, found: null }; if (isBox(c.kind)) { c.slots = []; c.cap = ((G.SURVIVOR_BOXES || {})[c.kind] || { cap: [1, 1] }).cap.slice(); }   // a container keeps its own two numbers, so one can be changed later
        crew.things.push(c); sel = null;                            // no card after a drop: the map stays clear for the next one. Tap the thing to see its card
        say(c.kind === 'well' ? 'Well placed.' : isBox(c.kind) ? cap(kindName(c.kind)) + ' placed, empty.' : isCamp(c.kind) ? cap(kindName(c.kind)) + ' placed. It is cold: it needs firewood and a light.' : cap(kindName(c.kind)) + ' placed ' + 'on ' + big() + (c.holds ? '. It hides ' + aHold(c.holds) + '.' : '. Nothing inside yet.'));
      }
      disarm(); save(); return;
    }
    if (layers.people) {                                        // a person first: they stand on top of everything
      const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s;
      const p = people.find(q => q.seen && inMode(q.map) && wx >= q.px - 2 && wx < q.px + 18 && wy >= q.py - 4 && wy < q.py + 18);
      if (p) { if (p.cast) return openCardIn(p); sel = { who: p.who }; setTab('cast'); renderCard(); return; }   // a castaway: their card in their tribe's column, the only player card
    }
    if (r) {
      /* EASIER TO TAP (Tom, 2026-12-02: "things need to be easier to grab and remove one by one even when faded out"): a tap a little
         off still finds the nearest thing, a thing a player left lying, or a mat, within a finger's width */
      const reach = Math.max(1, Math.min(6, Math.round(14 / (T * view.s)))), near = [];
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) near.push([r.x + dx, r.y + dy, dx * dx + dy * dy]);
      near.sort((a, b) => a[2] - b[2]);
      for (const [x, y] of near) {
        const c = thingAt(r.map, x, y); if (c) { pickThing(c.id); return; }
        const g = groundList().find(q => q.x === x && q.y === y); if (g) { sel = { ground: [x, y, g.item, g.by || 'Someone'] }; renderCard(); return; }
        const m = matsList().find(q => q.x === x && q.y === y); if (m) { sel = { who: m.who, mat: true }; renderCard(); return; }
        const pk = packsList().find(q => q.x === x && q.y === y); if (pk) { sel = { who: pk.who, pack: true }; renderCard(); return; }
      }
      const c = thingAt(r.map, r.x, r.y);
      if (c) { pickThing(c.id); return; }
      if (tileOf(r.map, r.x, r.y) === 'b' && (r.map !== 'world' || view.s * T >= 6)) { sel = { spot: [r.map, r.x, r.y] }; renderCard(); return; }
    }
    /* NO CARD FOR A BARE SPOT (Tom, 2026-12-03: "When you are just on the map and you touch the map a little box comes up about
       moving a player to that spot, I think that's an old card left over from an old idea that should just go away"). */
    sel = null; renderCard(); renderPanel();
  }
  /* the host moves the player without the walk */
  function sendPlayer(to) {
    if (!live()) return say('Start the game first, on the Player side.');
    if (chan) chan.postMessage({ t: 'goto', to });
    follow = 'YOU'; say('The player is on the start beach.'); renderPanel();
  }
  $('#go').addEventListener('click', e => { const to = e.target.getAttribute('data-go'); if (to) sendPlayer(to); });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const aHold = h => (h && h.type ? (/^[aeiou]/i.test(typeName(h)) ? 'an ' : 'a ') + typeName(h).toLowerCase() : 'nothing') + (h.name ? ' (' + h.name + ')' : '');
  function arm(a) {
    armed = a; cv.classList.add('aim');
    const bar = $('#armed'); bar.hidden = false;
    $('span', bar).textContent = a.move ? 'Tap where to move it' : a.kind === 'ground' ? 'Tap a square: ' + (pick.holds ? typeName(holdOf(pick)).toLowerCase() : 'item') + ' on the ground' : 'Tap the map: ' + kindName(a.kind) + (pick.holds ? ' with ' + aHold(holdOf(pick)) + ' inside' : ', empty');
  }
  function disarm() { armed = null; cv.classList.remove('aim'); $('#armed').hidden = true; pick.kind = null; renderPanel(); }
  $('#armed button').addEventListener('click', disarm);
  let toastT = 0;
  /* NO POP-UP MESSAGES (Tom, 2026-12-03: "those black messages that happen in the middle of the screen are blocking the view ... take
     those little messages away ... Only if I ever said I wanted a message"). What happened is still kept (the tests read it), never shown. */
  function say(text) { const t = $('#toast'); t.textContent = text; t.hidden = true; }

  /* ---------------- drawing ---------------- */
  let tick = 0;
  let farOut = true, panelTouch = false;
  let drawnTags = null;                                           // what the last frame drew over people: for name_tags_test.py

  ['touchstart', 'pointerdown'].forEach(k => $('#panel').addEventListener(k, () => { panelTouch = true; }, { passive: true })); ['touchend', 'touchcancel', 'pointerup'].forEach(k => $('#panel').addEventListener(k, () => { setTimeout(() => { panelTouch = false; }, 600); }, { passive: true }));
  function draw() {
    requestAnimationFrame(draw);
    if (!base) return;
    tick++; movePeople(); stepGather(); stepTrips(); stepDocks(); stepOpening(); stepRoutes(); stepBots(); checkQueue(); if (!(tick % 12)) tellCast();
    if (wrap.clientWidth < 4) return;                            // only the game is showing
    resize();
    if (!(tick % 120)) watchTools();
    if (!(tick % 30)) { scoreTick(); if (tab === 'cast' && crew.season && crew.season.begun) { const src = scoreSources(); crew.season.tribes.forEach((tr, ti) => { const m = src.filter(q => q.tribe === tr), a = document.querySelector('#tab-cast [data-tot="' + ti + '"]'), b = document.querySelector('#tab-cast [data-rate="' + ti + '"]'); if (a) a.textContent = nice(m.reduce((x, q) => x + q.v, 0)); if (b) b.textContent = '+' + m.reduce((x, q) => x + q.rate, 0) + '/h'; }); }   // the score updates where it stands; the list is not redrawn (Tom: Tribes was "jumping")
 if (tab === 'score' && !document.body.classList.contains('shut') && !(tick % 120) && !panelTouch) renderScore(); }   // fresh every 2 s, never under a finger
    if (!(tick % 30)) { const pill = $('#live'), on = live(), you2 = person('YOU'); pill.className = 'pill' + (on ? ' on' : ''); pill.textContent = on ? 'Game live' : 'Game not started'; const dot = $('#dot'); dot.className = on ? 'on' : ''; dot.title = pill.textContent; if (((tab === 'cast' && inRoom() && scoreOpen != null) || (tab === 'live' && (rec || gath || trips.length))) && !(tick % 60) && !panelTouch && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) renderPanel(); }
    const risk = riskOn(); if (cineOn()) cineCam(); if (risk) keepJourney(); else if (!trips.some(g => !g.snap && travelling(g))) journeySig = '';
    if (fly) { fly.t += 1 / 20; const k = Math.min(1, fly.t), e = 1 - Math.pow(1 - k, 3); ['s', 'x', 'y'].forEach(a => { view[a] = fly.from[a] + (fly.to[a] - fly.from[a]) * e; }); if (k >= 1) { fly = null; clamp(); } }
    if (follow) { const p = person(follow); if (p && p.seen) { view.x += (W / 2 - (p.px + 8) * view.s - view.x) * 0.15; view.y += (H / 2 - (p.py + 8) * view.s - view.y) * 0.15; } }
    { const z = T * view.s; if (z < 4.6) farOut = true; else if (z > 5.4) farOut = false; }   // far or close, with a little give between, so a pinch near the line does not flicker between the two
    if (hostPuff && ++hostPuff.t > 90) hostPuff = null;            // the smoke of a snuffed torch: its clock (the painting only reads it)
    drawnTags = paintMap(risk) || drawnTags;                      // what was painted over people (name_tags_test.py)
  }
  /* THE HOST'S MAP, PAINTED (the three drawers, 2026-12-09). draw() above is the rules' beat of the page: time moves on, people walk, the
     camera follows. This only paints what is so. It changes nothing: it hands back what it painted over people, for the tests. */
  function paintMap(risk) {
    const s = view.s, X = wx => Math.round(view.x + wx * s), Y = wy => Math.round(view.y + wy * s);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = mode === 'island' ? '#2866a8' : '#1d5c57'; ctx.fillRect(0, 0, W, H);
    drawIsland(s, X, Y);
    if (risk) { drawRisk(X, Y); return; }   // the board view while people travel: only them
    /* EVERYTHING PLACED SHOWS AT EVERY ZOOM (Tom, 2026-12-06: "In the host view on the map, all items need to be visible, even when zoomed
       out all the way with their icons"). A thing is never drawn smaller than SEE dots across: zoomed out past that, it keeps
       that size, centred on its tile, so it can still be found and tapped. */
    const SEE = 14, wide = Math.ceil(T * s);
    const tile = (pic, map, x, y, a, keep) => { const q = wpx(map, x, y), z = keep ? Math.max(wide, SEE) : wide, o = (z - wide) / 2; if (a != null) ctx.globalAlpha = a; ctx.drawImage(pic, X(q[0]) - o, Y(q[1]) - o, z, z); ctx.globalAlpha = 1; };
    const ring = (map, x, y, color) => { const q = wpx(map, x, y); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.strokeRect(X(q[0]) - 2, Y(q[1]) - 2, Math.ceil(T * s) + 4, Math.ceil(T * s) + 4); };
    /* A CUT BAMBOO STAND SHOWS IT HERE TOO (Tom, 2026-12-07, the views must match; 2026-12-08: "Those fixes sound good in the next
       build"). The game draws a stand short of canes with fewer canes, then stumps (data.js, drawStands and drawBambooTops); this
       map drew every stand whole. The same drawing, from the same count. */
    if (mode === 'island' && !farOut && G.survivorBambooArt && G.tiles && G.tiles.g) { const now = Date.now(), bm = crew.bamboo || {};
      Object.keys(bm).forEach(k => { if (!(bm[k] && bm[k][0] > 0)) return; const left = canesAt(k, now).left, n = Math.ceil(left * 3 / (((G && G.SURVIVOR_BAMBOO) || { each: 3 }).each)); if (n >= 3) return;
        const c = k.split(',').map(Number); if (tileOf('world', c[0], c[1]) !== 'm') return;
        tile(G.tiles.g, 'world', c[0], c[1]); tile(cutStand(n), 'world', c[0], c[1]);
        const up = tileOf('world', c[0], c[1] - 1); if (up && G.tiles[up]) tile(G.tiles[up], 'world', c[0], c[1] - 1); if (n && G.survivorBambooTopPic) tile(G.survivorBambooTopPic(n), 'world', c[0], c[1] - 1); }); }
    /* sleeping mats */
    if (layers.mats) matsList().forEach(m => tile(bigPic('mat'), m.map, m.x, m.y, null, true));
    /* what the crew has placed */
    crew.things.forEach(c => { if (c.kind !== 'spot' && inMode(c.map)) tile(bigPic((c.kind === 'rack' || isCamp(c.kind) || isBox(c.kind) || isBuilt(c.kind)) && G.ISLAND.lays ? G.ISLAND.lays(c) : c.kind), c.map, c.x, c.y, null, true); });
    /* a backpack the player has set down */
    const you = person('YOU');
    if (you && you.seen && you.packAt && inMode(you.packAt.map) && (you.packAt.map === 'world' || maps[you.packAt.map])) { const q = wpx(you.packAt.map, you.packAt.x, you.packAt.y); ctx.drawImage(G.itemIcon('pack'), X(q[0] + 4), Y(q[1] + 5), Math.ceil(8 * s), Math.ceil(8 * s)); }
    /* what players have left lying about (a coconut that fell, a grub, a thing set down): the host sees it and can take it away */
    if (hostPuff) { const q = wpx('world', hostPuff.x, hostPuff.y), k = hostPuff.t / 90; for (let i = 0; i < 5; i++) { ctx.globalAlpha = Math.max(0, 0.75 - k) * (1 - i * 0.12); ctx.fillStyle = i % 2 ? '#c2c3c7' : '#fff1e8'; ctx.beginPath(); ctx.arc(X(q[0] + 8 + Math.sin(hostPuff.t / 9 + i * 2) * (3 + i)), Y(q[1] - 2 - k * 26 - i * 4), Math.max(2, (3 + i * 1.2 + k * 5) * s), 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; }   // the snuff's smoke
    groundList().forEach(g => { const q = wpx('world', g.x, g.y), ic = G.itemIcon(g.item), z = Math.max(11, Math.ceil(8 * s)), o = (z - Math.ceil(8 * s)) / 2; if (ic) ctx.drawImage(ic, X(q[0] + 4) - o, Y(q[1] + 5) - o, z, z); });   // never smaller than 11 dots: found at any zoom
    if (layers.mats) packsList().forEach(m => tile(bigPic('pack'), m.map, m.x, m.y));
    if (sel && sel.ground) ring('world', sel.ground[0], sel.ground[1], '#0a66d8');
    /* hidden things: a badge only the crew sees */
    if (layers.hidden) crew.things.forEach(c => {
      if (!c.holds || !inMode(c.map) || c.kind === 'rack') return;   // a smart item is in plain sight on its rack: no "hidden" bubble
      const q = wpx(c.map, c.x, c.y), R = Math.max(9, 5.5 * s), bx = X(q[0] + 13), by = Y(q[1] + 3);
      ctx.beginPath(); ctx.arc(bx, by, R, 0, 6.3); ctx.fillStyle = c.found ? '#e3f4ea' : '#fff'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = c.found ? '#1f8a4c' : '#e8a020'; ctx.stroke();
      ctx.globalAlpha = c.found ? 0.45 : 1; ctx.drawImage(G.itemIcon(c.holds.type), Math.round(bx - R * 0.62), Math.round(by - R * 0.62), Math.round(R * 1.24), Math.round(R * 1.24)); ctx.globalAlpha = 1;
    });
    /* a ghost of the thing being placed, under a mouse */
    if (armed && hover && !pts.size) { const r = spotOf(hover[0], hover[1]); if (r) { tile(bigPic(armed.move ? (thing(armed.move) || {}).kind || 'bush' : armed.kind), r.map, r.x, r.y, 0.6); ring(r.map, r.x, r.y, canPlace(r) ? '#c9302c' : '#1f8a4c'); } }
    /* what is selected */
    if (sel && sel.thing && thing(sel.thing) && inMode(thing(sel.thing).map)) { const c = thing(sel.thing); ring(c.map, c.x, c.y, '#0a66d8'); }
    if (sel && sel.spot && inMode(sel.spot[0])) ring(sel.spot[0], sel.spot[1], sel.spot[2], '#0a66d8');
    if (sel && sel.place && mode === 'island') ring('world', sel.place[0], sel.place[1], '#0a66d8');
    /* people: where they have been, where they are, who they are */
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';   // name tags a touch smaller (Tom, 2026-12-03)
    const nameTags = []; let farDots = 0;
    if (layers.people) people.forEach(p => {
      if (!p.seen || p.away || !inMode(p.map)) return;
      const on = !p.real || queued(p) || live(), picked = sel && sel.who === p.who;
      p.trail.forEach((t, i) => { if (t[0] !== p.map) return; const q = wpx(t[0], t[1], t[2]); ctx.globalAlpha = (i + 1) / p.trail.length * 0.75; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(q[0] + 8), Y(q[1] + 12), Math.max(2, 1.6 * s), 0, 6.3); ctx.fill(); });
      ctx.globalAlpha = on ? 1 : 0.5;
      const style = p.real && !p.pack ? p.bare : p.style, frame = p.moving ? ((Math.floor(tick / 9) & 1) ? 1 : 2) : 0;
      if (picked) { ctx.strokeStyle = '#0a66d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 9), 12 * s, 0, 6.3); ctx.stroke(); }
      const big = Math.max(Math.ceil(T * s), 18);                     // a person never shrinks below 18 px on the screen: far out they stand taller than the land, like a pin on a phone map
      if (!farOut && p.torch) {                                      // their torch: standing behind the stump while they sit, behind them while they walk away from us
        const ic = G.itemIcon(p.torch === 'lit' ? 'torch_l' : 'torch'), v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir] || [0, 1], z = Math.max(6, Math.ceil(10 * s));
        if (ic && p.sat) ctx.drawImage(ic, X(p.px + 8 - v[0] * 13) - z / 2, Y(p.py + 6 - v[1] * 13) - z / 2, z, z);
        else if (ic && p.dir === 'up') ctx.drawImage(ic, X(p.px + 13) - z / 2, Y(p.py + 2) - z / 2, z, z); }
      /* THE NAME TAGS WENT MISSING (Tom, 2026-12-04: "their name tags were gone and they just had a dot on their body"). The
         torch-in-the-hand line was put between "close up: draw them" and its "else: far out, a dot and no name", so the else
         hung off the torch instead: close up, everyone not carrying a torch got the far-out dot on their body and no name.
         The torch now sits inside the close-up branch, and the far-out dot is far out only again. name_tags_test.py holds it. */
      if (!farOut) { const lk = lookOf(p), st = lk.style || style, bx = X(p.px + 8) - big / 2, by = Y(p.py + 16) - big;
        ctx.drawImage(G.survivorPosed && p.real ? G.survivorPosed(st, p.dir, frame, { kick: (p.look || {}).kick, hit: (p.look || {}).hit, hand: lk.hand, crouch: p.crouch }) : downIf(p, G.sprite(st, p.dir, frame)), bx, by, big, big);   // a player: posed as their own screen shows them (the kick, the punch, the arms up, crouched)
        /* WHAT THEY HOLD, DRAWN AS THEIR OWN SCREEN DRAWS IT (Tom, 2026-12-07, 21:59 call: the views must match). The game's own
           drawing (data.js, G.survivorDrawHeld) from the same record, at this map's size. It replaced a container over the head
           and a torch at a fixed spot, which were all this map used to show. */
        if (G.survivorDrawHeld && lk.hand) G.survivorDrawHeld(Object.assign({}, lk, { style: st, dir: p.dir }), { x: bx, y: by }, { ctx, s: big / 16 }); }
      else if (!(p.tribe && !p.real && !picked)) ctx.drawImage(downIf(p, G.sprite(style, p.dir, frame)), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else { if (p.tribe && !p.real && !picked) { farDots++; ctx.fillStyle = pinCol(p.tribe.color); ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 8), 3.7, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.globalAlpha = 1; return; }   /* a bright dot with a black edge (pinCol) */ ctx.fillStyle = '#0a66d8'; ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 8), 6, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }   // far out: a dot for each player, in their tribe's colour; the player on this device and whoever is picked, blue
      const name = p.who + (p.real && !on ? ' (last seen)' : ''), w = ctx.measureText(name).width + 10, lx = X(p.px + 8);
      /* NAME TAGS STAY PUT (Tom, 2026-12-03: "I liked it better when the dots were outside the name ... I also liked it better when
         the name tags didn't raise up and down. It was fine when they ... overlapped each other, because they move so frequently.
         What was bothering me was when the dot was overlapping the name tag next to it"). Each tag sits right over its player, the
         tribe's dot just outside its left end. All the dots are drawn first and all the tags after, so a tag may cover a
         neighbour's dot but a dot never lies on a tag. */
      nameTags.push({ name, lx, ly: Y(p.py) - 9, w, col: p.tribe ? pinCol(p.tribe.color) : null, real: p.real, alpha: on ? 1 : 0.5 });
      ctx.globalAlpha = 1;
    });
    const painted = { names: nameTags.map(t => t.name), dots: farDots, farOut };
    nameTags.forEach(t => { if (!t.col) return; ctx.globalAlpha = t.alpha; ctx.fillStyle = t.col; ctx.beginPath(); ctx.arc(t.lx - t.w / 2 - 6, t.ly, 3.4, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke(); });
    nameTags.forEach(t => { ctx.globalAlpha = t.alpha; ctx.fillStyle = t.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(t.lx - t.w / 2, t.ly - 7, t.w, 14, 7) : ctx.rect(t.lx - t.w / 2, t.ly - 7, t.w, 14); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t.name, t.lx, t.ly + 0.5); });
    ctx.globalAlpha = 1;
    /* the hard bounds of every area, in red, while he is in Setup (Tom, 2026-12-01: "show me with those red lines the HARD BOUNDS of every area. then we can start refining them") */
    let farTags = [];
    if (areaSel) { ctx.beginPath(); areaSel.b.line.forEach((q, i) => { const x = X(q[0] * T), y = Y(q[1] * T); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.globalAlpha = 0.32; ctx.fillStyle = isleCol(areaSel.isle); ctx.fill(); ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#e02020'; ctx.lineWidth = 3.5; ctx.stroke(); }
    const boatMode = boatPicking();
    if (mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && (tab === 'cast' && moveSheet) && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') && !boatMode) { if (farOut) farTags = isleTags(X, Y); else drawIsles(X, Y); }
    if (boatMode) farTags = farTags.concat(landingTags(X, Y));   // the area chosen in the Areas tool
    if (mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && showBounds) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#e02020'; ctx.lineWidth = 2; ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      G.ISLAND_SET.bounds.forEach(b => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9; ctx.beginPath();
        b.line.forEach((q, i) => { const x = X(q[0] * T), y = Y(q[1] * T); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.closePath(); if (x1 - x0 > 14) ctx.stroke();                 // far out a small area is only a red knot: leave it off until it can be read
        if (false && x1 - x0 > 56 && x1 > 0 && x0 < W && !showLabels) {   /* THE BOUNDS ARE LINES ONLY (Tom, 2026-12-06: "The boundaries have labels too. Red ones. Not sure they are even needed. Plus google map style labels"): their red names are off; Labels is the one set of names */ ctx.globalAlpha = Math.min(1, (x1 - x0 - 56) / 28);   /* with Labels on, the names are the labels: the bounds are only their red lines */ const name = b.name.replace(/^[A-Z]+: /, ''), w = ctx.measureText(name).width + 8; ctx.fillStyle = '#e02020'; ctx.fillRect((x0 + x1) / 2 - w / 2, y0 - 8, w, 15); ctx.fillStyle = '#fff'; ctx.fillText(name, (x0 + x1) / 2, y0); ctx.globalAlpha = 1; }   // an area's name fades in as the area grows, not pops
      });
    }
    drawBoats(X, Y);
    /* NO TRIBE BADGES (Tom, 2026-12-03: "I don't think we should have that anymore ... a lot of times the tribes are going to be
       like uh separated"). Far out, each player is a small dot in their tribe's colour (above), so a tribe split in two shows as
       two clumps, never one badge pointing at the empty ground between them. */
    if (showLabels && mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && !boatMode && !(tab === 'cast' && moveSheet && !document.body.classList.contains('shut'))) mapLabels(X, Y);
    seaTags(farTags.filter(t => t.ax > -40 && t.ax < W + 40 && t.ay > -40 && t.ay < H + 40));
    if (opening && (opening.phase === 'film1' || opening.phase === 'film2')) drawFilm(opening);
    return painted;
  }

  /* the big island, like a phone map: the chart when you are far out, the real tiles as you come in close.
     Tiles are worked out a few rooms a frame and kept, so new ground fills in as you look at it. */
  let chartPic = null; const cache = new Map();
  const INK = { '~': '#2866a8', '.': '#c8ebc0', j: '#259b6c', c: '#8cc47c', o: '#dcd98f', d: '#b4e09a', h: '#b9a79c', u: '#8ad3ee', l: '#8ad3ee', r: '#f3b48e', w: '#1c8a94', v: '#7a4e32', f: '#f9c9d4', a: '#f8e3a1', k: '#f3b48e', x: '#231f45' };
  function SEA_SET() { return !!(G && G.ISLAND_SET); }
  /* SMART ZOOM (Tom, 2026-12-01). Far out, single trees are noise: the map shows what KIND of country each place is,
     in flat colour, with the trails drawn over it so they never vanish. The real tiles only come in once a tile is
     FAR px wide, big enough to read. People never shrink below a size you can see (see the people, in draw). */
  const FAR = 6;
  function drawTrails(s, X, Y) {
    const set = G.ISLAND_SET; if (!set || !set.trails) return;
    ctx.lineJoin = ctx.lineCap = 'round';
    [['rgba(60,40,20,.55)', 2], ['#f4dfae', 0]].forEach(([ink, more]) => {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.5, 2 * T * s) + more; ctx.beginPath();
      set.trails.concat(set.piers || []).forEach(t => t.forEach((q, i) => { const x = X((q[0] + 0.5) * T), y = Y((q[1] + 0.5) * T); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }));
      ctx.stroke();
    });
  }
  function drawIsland(s, X, Y) {
    const S = G.islandScale, CH = G.islandChart;
    if (!chartPic) { chartPic = document.createElement('canvas'); chartPic.width = CH[0].length; chartPic.height = CH.length; const c = chartPic.getContext('2d'); CH.forEach((row, y) => { for (let x = 0; x < row.length; x++) { c.fillStyle = INK[row[x]] || '#c8ebc0'; c.fillRect(x, y, 1, 1); } }); }
    ctx.drawImage(chartPic, X(0), Y(0), Math.round(S.across * T * s), Math.round(S.down * T * s));
    const tp = T * s; if (tp < (SEA_SET() ? FAR : 2.5)) { drawTrails(s, X, Y); return; }
    const lod = tp >= 9 ? 16 : 4, block = S.CS * T;
    const cx0 = Math.max(0, Math.floor(-view.x / s / block)), cy0 = Math.max(0, Math.floor(-view.y / s / block));
    const cx1 = Math.min(Math.floor(S.across / S.CS), Math.floor((W - view.x) / s / block)), cy1 = Math.min(Math.floor(S.down / S.CS), Math.floor((H - view.y) / s / block));
    let budget = 3;
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const key = lod + ':' + cx + ',' + cy; let pic = cache.get(key);
      if (!pic && budget > 0) {
        budget--; const r = islandRoom(cx, cy); pic = document.createElement('canvas'); pic.width = pic.height = S.CS * lod;
        const c = pic.getContext('2d'); c.imageSmoothingEnabled = false;
        for (let y = 0; y < S.CS; y++) for (let x = 0; x < S.CS; x++) c.drawImage(G.tiles[r.t[y + S.MG][x + S.MG]] || G.tiles['#'], x * lod, y * lod, lod, lod);
        if (G.survivorBambooTopPic) for (let y = 0; y < S.CS; y++) for (let x = 0; x < S.CS; x++) if ((r.t[y + 1 + S.MG] || [])[x + S.MG] === 'm') c.drawImage(G.survivorBambooTopPic(3), x * lod, y * lod, lod, lod);   // bamboo stands two tiles tall, as in the game (2026-12-07)
        cache.set(key, pic);
        const mine = [...cache.keys()].filter(k => k.startsWith(lod + ':'));
        if (mine.length > (lod === 16 ? 36 : 400)) cache.delete(mine[0]);
      }
      if (pic) { cache.delete(key); cache.set(key, pic); ctx.drawImage(pic, X(cx * block), Y(cy * block), Math.ceil(block * s) + 1, Math.ceil(block * s) + 1); }
    }
  }

  /* ---------------- the side panel ---------------- */
  function setTab(t) { tab = t; renderPanel(); }
  function fitTabs() {                                           // the tabs of the mode he is in; the gear goes between the two
    if (!SEA || !G || !G.ISLAND_SET) { document.querySelectorAll('#tabs button').forEach(b => { const k = b.getAttribute('data-tab'); b.hidden = !k || k === 'live'; b.classList.toggle('on', k === tab); }); ['place', 'hidden', 'cast', 'roster', 'schedule', 'games', 'live', 'talk', 'areas', 'score'].forEach(k => { $('#tab-' + k).hidden = k !== tab; }); return; }
    const list = inRoom() ? TABS.room : TABS.setup; if (!list.some(q => q[0] === tab)) tab = list[0][0];
    document.querySelectorAll('#tabs button').forEach(b => { const k = b.getAttribute('data-tab'); if (!k) return; const q = list.find(o => o[0] === k); b.hidden = !q; if (q) b.textContent = q[1]; b.classList.toggle('on', k === tab); });
    const gear = $('#gear'); gear.hidden = !admin; gear.textContent = '\uD83D\uDDFA\uFE0F'; gear.setAttribute('aria-label', 'Back to the map'); $('#menubtn').hidden = false; document.body.classList.toggle('menu', admin);   // the menu is opened by its own small button on the map; inside it, this is the way back
    ['place', 'hidden', 'cast', 'roster', 'schedule', 'games', 'live', 'talk', 'areas', 'score'].forEach(k => { $('#tab-' + k).hidden = k !== tab; /* what is placed is a kind in Items now: Placed */ });
    paintTools();
  }
  /* THE HOST'S TOOLS (Tom, 2026-12-02): on a phone the map is the work space and the tools are a row along the bottom. A tool
     slides its panel up; the same tool again, or the cross, puts it away. The gear is the full settings page. */
  const TOOL_TAB = { run: 'live', events: 'live', tribes: 'cast', score: 'score', items: 'place', players: 'cast', talk: 'talk', areas: 'cast' };
  function paintTools() { const shut = document.body.classList.contains('shut');   // Tom, 2026-12-02: "settings button stays. map emoji is the corner only ... settings button highlights when active"
    document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.getAttribute('data-tool') === 'gear' ? admin : (!shut && !admin && TOOL_TAB[b.getAttribute('data-tool')] === tab))); const q = TABS.room.find(o => o[0] === tab); $('#ptitle').textContent = q ? q[1] : ''; }
  $('#tools').addEventListener('click', e => {
    const b = e.target.closest('[data-tool]'); if (!b) return; const id = b.getAttribute('data-tool');
    if (id === 'gear') { openMenu(!admin); paintTools(); resize(); return; }   // the gear opens the settings page, and shuts it again
    const t = TOOL_TAB[id], was = admin; if (admin) openMenu(false);
    const shut = document.body.classList.contains('shut');
    if (!was && !shut && tab === t) setSheet(0); else { tab = t; if (shut || sheet === 0) setSheet(1); renderPanel(); }
    paintTools(); resize();
  });
  $('#pshut').addEventListener('click', () => { setSheet(0); paintTools(); resize(); });
  $('#tabs').addEventListener('click', e => { const t = e.target.getAttribute('data-tab'); if (t === 'cast' && tab === 'cast' && moveSheet) { moveSheet = false; renderPanel(); return; }   // the Tribes tab, tapped on the Move screen, goes back to the list (2026-12-08)
    if (t) setTab(t); else if (e.target.id === 'gear') openMenu(false); });
  $('#menubtn').addEventListener('click', () => openMenu(true));

  /* ---------------- one page, two sides: show both, or only the game, or only the crew view ---------------- */
  const narrow = () => matchMedia('(max-width: 760px), (max-height: 520px)').matches;   // a phone, either way up
  /* THE PLAYER SIDE IS THE HOST HIMSELF (Tom, 2026-12-03: "the player toggle goes to the console, and it's the host's same character
     ... almost like the host comes down from his ivory tower and looks at the game as a player ... he would be able to actually
     shake the thing out of the tree and find it as the host"). The Player side shows the host's own body: the same one Roam moves
     on the map, in the same world. The first time, he steps down where the map is looking. A castaway's screen is only a test
     seat now, picked in the name box (it stands in for a player's own device). */
  let seat = 'host'; try { seat = localStorage.getItem('survivor-seat') || 'host'; } catch (e) { /* fine */ }
  const hostSeat = () => seat === 'host';
  function stepDown() {                                          // the host's body, on the Player side
    $('main').classList.add('hostseat');
    bootBody(() => {
      /* ONE HOST (Tom, 2026-12-03: "There's two of me still"): if a stand-in has been standing for him (he was on the Host side when
         The opening put him in front of everyone), his body steps in right there and the stand-in goes. */
      const st = people.find(p => p.host && !p.roam && p.map === 'world');
      if (st) roamDrop(st.x, st.y, st.dir);
      else if (!roamer) { const c = spotOf(W / 2, H / 2), at = (c && nearest(c.x, c.y, walkable, 200)) || bodyAt(); if (at) roamDrop(at.x, at.y); }   // looking at open sea (the whole map): he stands where his body woke, so the map still shows him (sweep, 2026-12-04)
      $('main').classList.add('bodyready'); const f = $('#hostgame'); if (f && $('main').getAttribute('data-show') !== 'crew') try { f.contentWindow.focus(); } catch (e) { /* fine */ }
    });
  }
  function show(what) {
    if (what === 'both' && narrow()) what = 'crew';              // a phone shows one side at a time: the host's map first
    $('main').setAttribute('data-show', what);
    document.querySelectorAll('#show button, #bar button').forEach(b => b.classList.toggle('on', b.getAttribute('data-show') === what));
    $('main').classList.toggle('hostseat', hostSeat());
    if (what !== 'crew') { if (hostSeat()) stepDown(); else try { $('#game').contentWindow.focus(); } catch (e) { /* fine */ } }
  }
  [$('#show'), $('#bar')].forEach(n => n.addEventListener('click', e => { const w = e.target.getAttribute('data-show'); if (w) show(w); }));
  /* held upright, the panel is a sheet over the map: drag the grip, or tap it, for small, half or tall */
  const panel = $('#panel'), grip = $('#grip'), SHEET = [0.1, 0.46, 0.86];
  let sheet = 1, pull = null;
  const sheetOn = () => getComputedStyle(grip).display !== 'none';
  /* how tall the phone's keyboard is, for lifting the sheet and the card clear of it */
  /* THE KEYBOARD'S HEIGHT, HELD STEADY (Tom, 2026-12-07, of the Clear board password: "every time you type a key, it makes the whole screen
     like flicker and blink"). A phone's keyboard changes height by a little as you type (its row of suggestions comes and goes), and
     each change moved the whole sheet. Now a small change while it is up is ignored: the sheet sits above the tallest it has been. */
  { const vv = window.visualViewport; let kbNow = 0; const kb = () => { const h = Math.max(0, Math.round(window.innerHeight - (vv ? vv.height + vv.offsetTop : window.innerHeight))); if (h < 60) kbNow = 0; else if (!kbNow || Math.abs(h - kbNow) >= 80) kbNow = h; else kbNow = Math.max(kbNow, h); document.documentElement.style.setProperty('--kb', kbNow + 'px'); }; if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); } kb(); }
  /* nothing highlights on a long press, no long-press menu, and two fingers only zoom the map (Tom, 2026-12-02) */
  { const typed = e => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
    document.addEventListener('selectstart', e => { if (!typed(e)) e.preventDefault(); });
    document.addEventListener('contextmenu', e => { if (!typed(e)) e.preventDefault(); });
    /* the page itself never moves (Tom, 2026-12-02, with a picture of the whole page pulled up by a drag on the bottom tools:
       "dragging up on the buttons so annoying"). A finger only moves the map, or a list that really has more to show. */
    const slides = t => { for (let n = t; n && n !== document.body && n.nodeType === 1; n = n.parentNode) { if (n.id === 'map') return true; const c = getComputedStyle(n); if ((/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 1) || (/auto|scroll/.test(c.overflowX) && n.scrollWidth > n.clientWidth + 1)) return true; } return false; };
    document.addEventListener('touchmove', e => { const map = e.target && e.target.closest && e.target.closest('#map'); if (e.touches.length > 1 ? !map : !(typed(e) || slides(e.target))) e.preventDefault(); }, { passive: false });
    const home = () => { if (document.body.classList.contains('typing')) return; if (window.scrollY || window.scrollX) window.scrollTo(0, 0); if (document.documentElement.scrollTop) document.documentElement.scrollTop = 0; if (document.body.scrollTop) document.body.scrollTop = 0; };
    window.addEventListener('scroll', home, { passive: true }); document.addEventListener('touchend', () => setTimeout(home, 60), { passive: true }); }
  function setSheet(i) { sheet = Math.max(0, Math.min(2, i)); document.body.classList.toggle('shut', sheetOn() && sheet === 0); if (typeof paintTools === 'function') paintTools(); wrap.classList.toggle('tiny', sheetOn() && sheet === 2); panel.style.height = sheetOn() ? Math.max(84, Math.round($('main').clientHeight * SHEET[sheet])) + 'px' : ''; }
  grip.addEventListener('pointerdown', e => { try { grip.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } pull = { y: e.clientY, h: panel.offsetHeight, moved: 0 }; });
  grip.addEventListener('pointermove', e => { if (!pull) return; const d = pull.y - e.clientY; pull.moved = Math.max(pull.moved, Math.abs(d)); const H0 = $('main').clientHeight; panel.style.height = Math.max(84, Math.min(H0 * 0.9, pull.h + d)) + 'px'; });
  const let_go = () => {
    if (!pull) return; const moved = pull.moved; pull = null;
    if (moved < 6) { eat = Date.now(); return setSheet(sheet === 1 ? 2 : 1); }   // a tap: half and tall, back and forth
    const f = panel.offsetHeight / $('main').clientHeight; let best = 0; SHEET.forEach((v, i) => { if (Math.abs(v - f) < Math.abs(SHEET[best] - f)) best = i; }); setSheet(best);
  };
  let eat = 0; panel.addEventListener('click', e => { if (Date.now() - eat < 450 && !grip.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);   // the panel grows under the finger that tapped the grip: that tap must not press what slides in beneath it
  grip.addEventListener('pointerup', let_go); grip.addEventListener('pointercancel', let_go);
  addEventListener('resize', () => setSheet(sheet));
  $('#tabs').addEventListener('click', () => { if (sheetOn() && sheet === 0) setSheet(1); });
  /* typing on a phone: the sheet moves to the top half, clear of the keyboard, and back when done */
  const typing = on => document.body.classList.toggle('typing', on && sheetOn());
  /* a phone slides the whole page about to keep the letters in view, at every key: while typing, the page is held where it is */
  { const vv = window.visualViewport; let held = 0; const hold = () => { if (!document.body.classList.contains('typing') || held) return; held = requestAnimationFrame(() => { held = 0; if (window.scrollY || window.scrollX) window.scrollTo(0, 0); }); }; if (vv) vv.addEventListener('scroll', hold); addEventListener('scroll', hold, { passive: true }); }
  document.addEventListener('focusin', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') typing(true); });
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName) || a.type === 'checkbox') typing(false); }, 60));
  addEventListener('resize', () => { if (narrow() && $('main').getAttribute('data-show') === 'both') show('both'); });
  show('both');
  /* the keyboard always plays the game, wherever you last clicked (except while typing a note) */
  ['keydown', 'keyup'].forEach(type => addEventListener(type, e => {
    const tg = e.target, win = $('#game').contentWindow;
    if ((tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) || e.metaKey || e.ctrlKey || e.altKey || !win) return;
    if (/^(Arrow|Escape$| $|Enter$|Tab$|Backspace$)/.test(e.key) || /^[zxbmwasd]$/i.test(e.key)) e.preventDefault();
    try { win.dispatchEvent(new win.KeyboardEvent(type, { key: e.key, repeat: e.repeat, bubbles: true })); } catch (x) { /* fine */ }
  }));

  /* a first-time guide: the quickest way to see the two sides work together */
  let guide = false;                                           // the first-time guide card is off the host's screen (Tom, 2026-12-01: keep it simple)
  function guideCard() {
    const c = make('div', 'card guide', '<b>Try it in a minute</b><ol><li>Pick <b>Bush</b> below, choose <b>Idol</b>, and tap a clear spot at camp on the map.</li><li>In the game, walk up to that bush and press Z (or A) until it gives.</li><li>Walk over the idol. The <b>Hidden</b> tab now says who found it.</li></ol>');
    const b = make('button', 'btn quiet small', 'Got it'); b.type = 'button';
    b.addEventListener('click', () => { guide = false; try { localStorage.setItem('survivor-crew-guide-done', '1'); } catch (e) { /* fine */ } renderPanel(); });
    c.appendChild(b); return c;
  }

  /* the "what is inside" controls, used in the Place tab and on a selected thing's card */
  function insideControls(state, onChange) {
    const box = make('div');
    const seg = make('div', 'seg');
    [['', 'Nothing']].concat(catOf(state.holds)[1]).forEach(([id, name]) => { const b = make('button', state.holds === id ? 'on' : ''); b.type = 'button'; if (id) b.appendChild(icon(id)); b.appendChild(document.createTextNode(name)); b.addEventListener('click', () => { setHold(state, id); onChange(true); }); seg.appendChild(b); });
    box.appendChild(seg);
    const field = (label, el) => { const f = make('label', 'field'); f.appendChild(make('span', '', label)); f.appendChild(el); box.appendChild(f); return el; };
    if (state.holds === 'note') { const inp = make('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'What the note says'; inp.value = state.text || ''; inp.addEventListener('input', () => { state.text = inp.value; onChange(false); }); field('The note <small>(the finder reads this)</small>', inp); }
    const list = PRESETS[state.holds];
    if (list) {                                                 // an idol or an advantage: its type, its name, what it does
      const word = state.holds === 'idol' ? 'idol' : 'advantage';
      const pickType = make('select'); pickType.setAttribute('data-f', 'type');
      list.concat([[OWN]]).forEach(q => { const o = make('option'); o.value = q[0]; o.textContent = q[0] === OWN ? 'My own (type it below)' : q[0]; pickType.appendChild(o); });
      pickType.value = list.some(q => q[0] === state.preset) ? state.preset : OWN;
      pickType.addEventListener('change', () => {
        const q = list.find(o => o[0] === pickType.value);
        if (q) { state.preset = q[0]; state.name = q[0]; state.text = q[1]; } else { state.preset = OWN; state.name = ''; state.text = ''; }
        onChange(true);
      });
      field('Type of ' + word, pickType);
      const name = make('input'); name.type = 'text'; name.maxLength = NAME_MAX; name.placeholder = 'Its name'; name.value = state.name || ''; name.setAttribute('data-f', 'name');
      name.addEventListener('input', () => { state.name = name.value; onChange(false); });
      field('Name', name);
      const text = make('textarea'); text.maxLength = TEXT_MAX; text.rows = 3; text.placeholder = 'What it does, in your words'; text.value = state.text || ''; text.setAttribute('data-f', 'text');
      text.addEventListener('input', () => { state.text = text.value; onChange(false); });
      field('What it does <small>(the finder reads this)</small>', text);
    }
    if (state.holds) {
      const r = make('div', 'row'); r.style.marginTop = '10px';
      r.appendChild(make('span', 'grow', 'Shakes to find it'));
      const st = make('div', 'step'), minus = make('button', '', '&minus;'), n = make('b', '', String(state.need)), plus = make('button', '', '+');
      minus.type = plus.type = 'button';
      minus.addEventListener('click', () => { state.need = Math.max(1, state.need - 1); onChange(true); });
      plus.addEventListener('click', () => { state.need = Math.min(9, state.need + 1); onChange(true); });
      st.appendChild(minus); st.appendChild(n); st.appendChild(plus); r.appendChild(st); box.appendChild(r);
    }
    return box;
  }
  /* AREAS (Tom, 2026-12-02): "a panel view with the areas listed so I can select and go to that area. Sorted by island and
     type of area." The list is the set's own (set_chart.js, bounds); only the words for each type are written here. */
  const AKIND = [['camp', 'Camp'], ['tribal', 'Tribal Council'], ['arena', 'Challenge arena'], ['reward', 'Reward'], ['twist', 'Twist or exile'], ['marooning', 'Marooning'], ['landing', 'Pier or landing'], ['wild', 'Wild'], ['local', 'Village'], ['crew', 'Crew'], ['base', 'Base'], ['guard', 'Gate'], ['closed', 'Closed'], ['jury', 'Jury (Ponderosa)']];
  const AISLE = ['Tavua', 'Monuriki', 'Monu', 'Mana', 'Yanuya', 'Yadua', 'Sandbank', 'Malolo'];
  /* Tom, 2026-12-02: "the names of the islands and the areas ... better labeled on the buttons with a small very clear icon.
     and also color coding the islands could help on a macro level." One colour an island, one icon a type of area; the
     list, the picker in Send a boat and the map all use these two tables and nothing else. */
  const ISLE_COL = { Tavua: '#0c8599', Monuriki: '#1c7ed6', Monu: '#7048e8', Mana: '#e8590c', Yanuya: '#b8860b', Yadua: '#c2255c', Sandbank: '#5c677d', Malolo: '#2f9e44' };
  const AICON = { camp: '\uD83C\uDFD5\uFE0F', tribal: '\uD83D\uDD25', arena: '\uD83C\uDFC6', reward: '\uD83C\uDF81', twist: '\uD83C\uDF00', marooning: '\uD83C\uDFDD\uFE0F', landing: '\u2693', wild: '\uD83C\uDF3F', local: '\uD83C\uDFD8\uFE0F', crew: '\uD83D\uDCF7', base: '\uD83C\uDFE2', guard: '\uD83D\uDEA7', closed: '\u26D4', jury: '\uD83C\uDFE8' };
  const isleCol = i => ISLE_COL[i] || '#5c677d', aIcon = k => AICON[k] || '\uD83D\uDCCD', kName = k => (AKIND.find(q => q[0] === k) || [k, k])[1];
  const isleChip = (i, small) => '<span class="isle' + (small ? ' sm' : '') + '" style="background:' + isleCol(i) + '">' + esc(i) + '</span>';
  let isleOnly = null;                       // Send a boat's "To where" list is open; and the one island it is cut down to
  const ASHORT = { camp: 'Camp', tribal: 'Tribal', arena: 'Challenge', reward: 'Reward', twist: 'Twist', marooning: 'Marooning', landing: 'Pier', wild: 'Wild', local: 'Village', crew: 'Crew', base: 'Base', guard: 'Gate', closed: 'Closed', jury: 'Jury' };
  let kindOnly = null, itemCat = 'Food', itemSel = null, scoreOpen = null; const moveOpen = new Set();   // Move: the tribes ticked (all to start), and the ones opened to their players
  /* PLACE NAMES, THE GOOGLE MAPS WAY (Tom, 2026-12-03: "I want the map to be pretty clean. Except, um, maybe a very faint word over
     each map of what its island name is"; "use the labels like how Google Maps uses them ... the way that they scale and like
     certain towns and stuff drop off but then as you get closer, towns start appearing in. And it they do a good job at like
     not letting all the labels like clutter"; a Labels button by Bounds). Names are written on the map itself, white with a dark
     edge, no boxes and no lines. The islands' names come first, faint, from far out. A place comes in as it grows on the screen:
     the big ones (camps, Tribal, challenge places, the marooning, landings) sooner, the rest later, each fading in. Where two
     would overlap, the more important one stays and the other waits for room. */
  const BIG_KIND = ['camp', 'tribal', 'arena', 'marooning', 'reward', 'landing', 'twist', 'jury'];
  /* How it works (the way map engines such as Mapbox place their labels, kept small):
     - each frame, every candidate name is ranked (islands, then the big places, then the rest; within a rank the one already
       showing first, then the larger), and placed greedily: the first spot that collides with nothing placed is taken;
     - a place name tries four spots round its dot (right, left, above, below); an island's name sits over the island, or, when
       the island is only a speck on the screen, beside it with a dot (so the Sandbank always has its name);
     - names never cover the map's buttons, the search line, or a player and their name tag;
     - names fade in and out (about a fifth of a second) instead of popping, and one already showing keeps its spot first,
       so nothing flickers while the map moves;
     - text widths are measured once and kept; the buttons' places are read only when they change (labelUI). */
  const labA = {}, labS = {}, labW = new Map(); let labelUI = null, labDbg = null;
  const LFAM = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', LFONT = { isle: '600 14px ' + LFAM, place: '500 12px ' + LFAM };
  const textW = (f, t) => { const k = f + '|' + t; let w = labW.get(k); if (w == null) { ctx.save(); ctx.font = f; w = ctx.measureText(t).width; ctx.restore(); labW.set(k, w); } return w; };
  function readLabelUI() {                                         // where the buttons and the search line are, over the map (read again on resize and when the chips change)
    const c0 = cv.getBoundingClientRect(), r = el => { const q = el && el.getBoundingClientRect(); return q && q.height ? [q.left - c0.left - 4, q.top - c0.top - 4, q.right - c0.left + 4, q.bottom - c0.top + 4] : null; };
    labelUI = [r($('#search')), r($('#rooms')), r($('#roambox'))].filter(Boolean);
  }
  function mapLabels(X, Y) {
    if (!labelUI) readLabelUI();
    const taken = labelUI.slice(), hit = R => R[0] < 2 || R[2] > W - 2 || R[1] < 2 || R[3] > H - 2 || taken.some(q => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1]);
    if (layers.people) people.forEach(p => { if (!p.seen || p.away || p.map !== 'world') return; const px = X(p.px + 8), py = Y(p.py + 8), r = farOut ? 6 : Math.max(T * view.s, 18) * 0.6; taken.push([px - r, py - r - (farOut ? 0 : 22), px + r, py + r]); });   // never on a player, nor their name tag
    const want = [];
    AISLE.forEach(i => { const b = isleBox(i); if (b[0] > b[2]) return; const xa = X(b[0] * T), xb = X(b[2] * T), ya = Y(b[1] * T), yb = Y(b[3] * T); if (xb < -40 || xa > W + 40 || yb < -40 || ya > H + 40) return;
      const size = Math.max(xb - xa, yb - ya); want.push({ id: 'i' + i, text: i, x: (xa + xb) / 2, y: (ya + yb) / 2, rank: 0, size, isle: true, speck: size < 18, op: 0.68 }); });
    allAreas().forEach(ar => { if (ar.kind === 'closed') return; const big = BIG_KIND.includes(ar.kind), need = big ? 70 : 150, size = Math.max(ar.box[2] - ar.box[0], ar.box[3] - ar.box[1]) * T * view.s; if (size < need) return;
      const x = X((ar.at.x + 0.5) * T), y = Y((ar.at.y + 0.5) * T); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return;
      want.push({ id: 'a' + ar.isle + '|' + ar.name, text: ar.name, x, y, rank: big ? 1 : 2, size, op: Math.min(1, 0.35 + (size - need) / 80) }); });
    want.sort((p, q) => p.rank - q.rank || ((labA[q.id] || 0) > 0.5) - ((labA[p.id] || 0) > 0.5) || q.size - p.size);
    const shown = {}; labDbg = want;
    ctx.save(); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    want.forEach(l => {
      const big = l.isle && !l.speck, f = big ? LFONT.isle : LFONT.place, w = textW(f, l.text), h = big ? 18 : 15;
      const spots = big ? [[Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, l.x)), l.y, 'center']]
        : [[l.x + 7, l.y, 'left'], [l.x - 7, l.y, 'right'], [l.x, l.y - h + 2, 'center'], [l.x, l.y + h - 2, 'center']];
      /* ONE SIDE, KEPT (Tom, 2026-12-03: "the labels are kind of like swinging back and forth ... left and right justified ... as
         I'm zooming ... a little more consistent on ... which side of the dot the text goes on"). A name keeps the side it was
         given. If that side gets blocked while it shows, it fades out where it is rather than jumping to the other side; only
         once it has faded away may it come back on another side. A new name tries right first, then left, above, below. */
      let at = null; const was = labS[l.id], showing = (labA[l.id] || 0) > 0;
      const order = was != null ? (showing ? [was] : [was].concat(spots.map((q, k) => k).filter(k => k !== was))) : spots.map((q, k) => k);
      for (const k of order) { if (!spots[k]) continue; const [tx, ty, al] = spots[k], x0 = al === 'left' ? tx : al === 'right' ? tx - w : tx - w / 2, R = [x0 - 3, ty - h / 2, x0 + w + 3, ty + h / 2], D = big ? null : [l.x - 4, l.y - 4, l.x + 4, l.y + 4];
        if (!hit(R) && !(D && hit(D))) { at = [tx, ty, al]; labS[l.id] = k; taken.push([R[0] - 4, R[1] - 3, R[2] + 4, R[3] + 3]); if (D) taken.push(D); break; } }
      const a = labA[l.id] = Math.max(0, Math.min(1, (labA[l.id] || 0) + (at ? 0.2 : -0.2)));   // fade toward shown or hidden
      l.at = at || (a > 0 ? spots[labS[l.id] || 0] : null);           // fading out: where it last stood, beside where the place is now
      shown[l.id] = true;
      if (!a || !l.at) return;
      ctx.globalAlpha = a * l.op; ctx.font = f;
      if (!big) { ctx.fillStyle = 'rgba(20,24,32,.75)'; ctx.beginPath(); ctx.arc(l.x, l.y, 3.6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(l.x, l.y, 2.2, 0, 6.3); ctx.fill(); }   // the place's dot
      ctx.textAlign = l.at[2]; ctx.strokeStyle = 'rgba(20,24,32,.72)'; ctx.lineWidth = 3; ctx.strokeText(l.text, l.at[0], l.at[1]); ctx.fillStyle = '#fff'; ctx.fillText(l.text, l.at[0], l.at[1]);
    });
    Object.keys(labA).forEach(k => { if (!(k in shown)) { delete labA[k]; delete labS[k]; } });   // gone from view: forgotten
    ctx.restore();
  }
  function isleBox(i) {                                          // the whole island: its outline from the set when there is one, else every area on it
    const o = G.ISLAND_SET && (G.ISLAND_SET.isles || []).find(q => q.name.toLowerCase() === String(i).toLowerCase()); if (o) return o.box.slice();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; allAreas().forEach(a => { if (a.isle !== i) return; x0 = Math.min(x0, a.box[0]); y0 = Math.min(y0, a.box[1]); x1 = Math.max(x1, a.box[2]); y1 = Math.max(y1, a.box[3]); }); return [x0, y0, x1, y1]; }
  function fitBox(b, pad) {                                      // glide so the whole box (tiles) is in view, with a little room round it
    const p = pad == null ? 8 : pad, w = (b[2] - b[0] + p * 2) * T, h = (b[3] - b[1] + p * 2) * T; follow = null;
    flyTo((b[0] + b[2] + 1) / 2 * T, (b[1] + b[3] + 1) / 2 * T, Math.min(3, W / w, H / h)); renderChips();
  }
  /* NARROWING IN (Tom, 2026-12-03: "for the island selector ... make sure that the whole island is within view. And then slowly
     zoom in as you narrow in on what you're looking for"): an island shows all of itself; a type shows every place of that
     type on it; a place shows itself. */
  /* THE SEARCH LINE (Tom, 2026-12-03, with a picture of Google Maps: "Let's make a search button with a drop down that will give
     you sort of what our area tab used to be, but just kind of a way to kind of easily go sort filter from island to type of
     area and just kind of like narrowing on like a little search filter, but it would normally just be a little tiny search line
     collapsed at the top, very thin, very compressed"). Closed, it is one thin line at the top of the map (showing the place
     picked, if any). Open: type a name, or pick an island and then a type of place; the map narrows in as you pick (an island
     shows all of itself, a type every place of that type on it); tap a place to go there and see its bounds. */
  function renderSearch() {
    const box = $('#search'); if (!box) return; box.innerHTML = '';
    if (!(G.ISLAND_SET && G.ISLAND_SET.bounds)) return;
    const bar = make('div', 'sbar'); box.appendChild(bar); bar.appendChild(make('span', 'sic', '\uD83D\uDD0D'));
    if (!srch.open) {
      bar.appendChild(make('span', 'grow', areaSel ? esc(areaSel.name) + ' <span style="opacity:.6">· ' + esc(areaSel.isle) + '</span>' : 'Search places'));
      bar.setAttribute('role', 'button'); bar.id = 'searchbar'; bar.addEventListener('click', () => { srch.open = true; renderSearch(); const i = $('#searchin'); if (i) i.focus(); });
      if (areaSel) { const x = make('button', 'sx', '\u2715'); x.type = 'button'; x.setAttribute('aria-label', 'Clear'); x.addEventListener('click', e => { e.stopPropagation(); areaSel = null; renderChips(); renderSearch(); }); bar.appendChild(x); }
      return;
    }
    const inp = make('input'); inp.id = 'searchin'; inp.type = 'search'; inp.placeholder = 'Search places'; inp.value = srch.text; inp.autocomplete = 'off';
    inp.addEventListener('input', () => { srch.text = inp.value; fillDrop(); }); bar.appendChild(inp);
    const x = make('button', 'sx', '\u2715'); x.type = 'button'; x.id = 'searchx'; x.setAttribute('aria-label', 'Close search'); x.addEventListener('click', () => { srch.open = false; renderSearch(); }); bar.appendChild(x);
    const drop = make('div', 'sdrop'); drop.id = 'searchdrop'; box.appendChild(drop); fillDrop();
  }
  function fillDrop() {
    const drop = $('#searchdrop'); if (!drop) return; drop.innerHTML = '';
    const q = srch.text.trim().toLowerCase(), all = allAreas();
    const r1 = make('div', 'srow'); drop.appendChild(r1);
    [[null, 'All islands']].concat(AISLE.map(i => [i, i])).forEach(([v, n]) => { if (v && !all.some(a => a.isle === v)) return; const b = make('button', srch.isle === v ? 'on' : '', esc(n)); b.type = 'button'; b.setAttribute('data-sisle', v || ''); if (v) b.innerHTML = '<span style="display:inline-block;width:8px;height:8px;border-radius:4px;margin-right:6px;background:' + isleCol(v) + '"></span>' + esc(n);
      b.addEventListener('click', () => { srch.isle = v; srch.kind = null; if (v) goIsle(v); else fitAll(); fillDrop(); }); r1.appendChild(b); });
    const inIsle = all.filter(a => !srch.isle || a.isle === srch.isle), kinds = AKIND.filter(k => inIsle.some(a => a.kind === k[0]));
    const r2 = make('div', 'srow'); drop.appendChild(r2);
    [[null, 'Any type']].concat(kinds).forEach(([v, n]) => { const b = make('button', srch.kind === v ? 'on' : '', (v ? AICON[v] + ' ' : '') + esc(v ? ASHORT[v] || n : n)); b.type = 'button'; b.setAttribute('data-skind', v || '');
      b.addEventListener('click', () => { srch.kind = v; if (srch.isle) goKind(srch.isle, v); else if (v) { const L = all.filter(a => a.kind === v); fitBox([Math.min(...L.map(a => a.box[0])), Math.min(...L.map(a => a.box[1])), Math.max(...L.map(a => a.box[2])), Math.max(...L.map(a => a.box[3]))], 8); } fillDrop(); }); r2.appendChild(b); });
    const hits = inIsle.filter(a => (!srch.kind || a.kind === srch.kind) && (!q || a.name.toLowerCase().includes(q) || a.isle.toLowerCase().includes(q))).sort((a, b) => a.isle.localeCompare(b.isle) || a.name.localeCompare(b.name));
    hits.slice(0, 60).forEach(a => { const b = make('button', 'sres', '<span>' + (AICON[a.kind] || '\uD83D\uDCCD') + '</span><span>' + esc(a.name) + '</span><small>' + esc(a.isle) + '</small>'); b.type = 'button'; b.setAttribute('data-sarea', a.isle + '|' + a.name);
      b.addEventListener('click', () => { srch.open = false; goArea(a); renderSearch(); }); drop.appendChild(b); });
    if (!hits.length) drop.appendChild(make('div', 'snone', 'No places match.'));
    const pn = $('#panel'), top = drop.getBoundingClientRect().top, pr = pn && !document.body.classList.contains('shut') ? pn.getBoundingClientRect() : null;   // never under the panel
    drop.style.maxHeight = Math.max(120, Math.min(innerHeight * 0.34, (pr && pr.top > top ? pr.top : innerHeight) - top - 10)) + 'px';
  }
  function goIsle(i) { areaSel = null; fitBox(isleBox(i), 10); }
  function goKind(i, k) { const L = allAreas().filter(a => a.isle === i && (!k || a.kind === k)); if (!L.length) return goIsle(i); if (!k) return goIsle(i);
    fitBox([Math.min(...L.map(a => a.box[0])), Math.min(...L.map(a => a.box[1])), Math.max(...L.map(a => a.box[2])), Math.max(...L.map(a => a.box[3]))], 8); }
  const title = t => t.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  let areaList = null;
  function allAreas() {
    if (areaList) return areaList; const seen = {}; areaList = [];
    (G.ISLAND_SET.bounds || []).forEach(b => { const i = b.name.indexOf(': '), isle = i < 0 ? 'Sandbank' : title(b.name.slice(0, i)), name = title(i < 0 ? b.name : b.name.slice(i + 2)), key = isle + '|' + name; seen[key] = (seen[key] || 0) + 1;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; b.line.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      areaList.push({ b, isle, name: name + (seen[key] > 1 ? ' ' + seen[key] : ''), kind: b.kind, box: [x0, y0, x1, y1], at: { x: Math.round((x0 + x1) / 2), y: Math.round((y0 + y1) / 2) } }); });
    return areaList;
  }
  function goArea(a) {
    areaSel = a; follow = null; const w = (a.box[2] - a.box[0] + 20) * T, h = (a.box[3] - a.box[1] + 20) * T;
    flyTo(a.at.x * T, a.at.y * T, Math.max(0.12, Math.min(3, W / w, H / h))); renderChips(); renderPanel();
  }
  /* the host puts an item into one player's backpack. The host's page keeps the list (with the season); the player on this
     device is told, so the game's own backpack gets it too. */
  function give(who, id, name) {
    const p = person(who); if (!p || !p.cast) { giveTo = null; return renderPanel(); }
    const S = crew.season; S.packs = S.packs || {}; const bag = S.packs[p.cast.id] = S.packs[p.cast.id] || {}; bag[id] = (bag[id] || 0) + 1;
    if (p.real && chan) chan.postMessage({ t: 'give', item: id, name });
    save(); say(name + ' put in ' + who + '\u2019s backpack.'); renderPanel(); renderCard();
  }
  const itemName = id => { for (const [, list] of CATS) { const q = list.find(e => e[0] === id); if (q) return q[1]; } const q = KINDS.concat(CAMP, BOXK, BUILT).find(e => e[0] === id); return q ? q[1] : id; };
  const packOf = p => { const bag = (crew.season.packs || {})[p.cast.id] || {}; return Object.keys(bag).filter(k => bag[k]).map(k => itemName(k) + ' \u00d7' + bag[k]); };   // anything at all, whole (Tom, 2026-12-03)

  /* AREAS: THIRDS (Tom, 2026-12-03, from three test layouts: "C, for sure ... this is like turning one card into three cards.
     And I want the margins to be even tighter ... we're a data heavy game"). Island | Type | Place side by side, each
     column narrowing the next. Tap a place: it lights on the map, and the one action for it sits in the bar at the foot.
     The same in Areas and in Send a boat's "To where". */
  const rankK = k => { const i = AKIND.findIndex(q => q[0] === k); return i < 0 ? 99 : i; };
  function lightArea(a) {                                         // light it on the map without rebuilding the panel, in the part of the map the panel leaves showing
    areaSel = a; follow = null; const pn = $('#panel'), cv0 = cv.getBoundingClientRect(), pr = pn && !document.body.classList.contains('shut') ? pn.getBoundingClientRect() : null;
    const seen = pr && pr.top > cv0.top + 80 && pr.top < cv0.bottom ? pr.top - cv0.top : H, w = (a.box[2] - a.box[0] + 20) * T, h = (a.box[3] - a.box[1] + 20) * T, sc = Math.max(0.12, Math.min(3, W / w, seen / h));
    flyTo(a.at.x * T, a.at.y * T + (H - seen) / 2 / Math.max(minS, Math.min(8, sc)), sc); renderChips(); }
  /* A COLUMN IS A FRAME (Tom, 2026-12-03: "there needs to just be like a background card and then like 3 spaces where there's
     scrollability ... extremely robust"). A column is a card with a head that never moves and a body under it that scrolls by
     itself. Pulling past the top or the end only moves the body, never the head. Each body keeps where it was scrolled to
     when the panel is drawn again (the key says which list it is, so a new list starts at the top). */
  const colAt = {};
  /* Also (Tom, 2026-12-03: "use the margin next to the overall column name to have little buttons ... thin little buttons or thin
     switches ... a row or a bar down at the bottom of each card and put buttons in there ... and then have things scroll in
     between"): opt.acts puts thin buttons in the head, beside its name ([label, fn, on]); opt.foot is a bar that stays at the
     foot of the column, with the list scrolling between head and foot. */
  /* NO FLICKER (Tom, 2026-12-04: the list "glitches out. It kind of like jumps"; "Read the votes is very flickery"). A panel is
     drawn again from scratch on every change; its columns were put back where they had been scrolled to a frame later, so each
     press showed the top of the list for an instant. They are put back at once now, before anything is painted. */
  const pendScroll = [];
  function flushScroll() { while (pendScroll.length) { const [body, key] = pendScroll.pop(); if (body.isConnected) body.scrollTop = colAt[key]; } }
  function framed(col, key, opt) {
    const head = col.firstElementChild, body = make('div', 'cbody'); col.classList.add('frame'); if (head) head.classList.add('chead');
    while (col.children.length > 1) body.appendChild(col.children[1]);
    body.setAttribute('data-key', key); col.appendChild(body); body.addEventListener('scroll', () => { colAt[key] = body.scrollTop; }, { passive: true });
    if (opt && opt.acts && opt.acts.length && head) { const a = make('span', 'hacts'); opt.acts.forEach(([label, fn, on, id]) => { const b = make('button', on ? 'on' : '', label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); a.appendChild(b); }); head.appendChild(a); }
    if (opt && opt.foot) { opt.foot.classList.add('cfoot'); col.appendChild(opt.foot); }
    if (colAt[key]) { pendScroll.push([body, key]); requestAnimationFrame(() => { body.scrollTop = colAt[key]; }); }
    return col;
  }
  /* MOVE IS IN TRIBES (Tom, 2026-12-03: "Let's try to get rid of tools as move as its own tool ... if we need to bring it back
     ... we can revisit that ... get things to be a little bit more intuitive"). Tick tribes and players in Tribes; the bar at the
     foot opens this panel to finish it: who (the ticks), to where, how, Send. */
  function renderMove(el) {
    const S = crew.season, A = allAreas().slice().sort((a, b) => AISLE.indexOf(a.isle) - AISLE.indexOf(b.isle) || rankK(a.kind) - rankK(b.kind) || a.name.localeCompare(b.name));
    const isles = AISLE.filter(i => A.some(a => a.isle === i)), who = ticked();
    const cols = make('div', 'thirds movecols'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
    c1.appendChild(make('div', 'ch', 'Who'));
    S.tribes.forEach((tr, ti) => { const ps = who.filter(p => p.cast.tribe === ti); if (!ps.length) return;
      c1.appendChild(make('div', 'sub', '<i class="dot" style="background:' + G.PAL[tr.color] + '"></i>' + esc(tr.name) + (movePick.has(ti) ? ' <small>all</small>' : '')));
      ps.forEach(p => { const g = tripOf(p), b = make('button', 'c3b oneb on', '<span class="tick on">✓</span>' + esc(p.who) + (g && travelling(g) ? ' <small>on a boat</small>' : '')); b.type = 'button'; b.setAttribute('data-untick', p.who); b.addEventListener('click', () => { if (movePick.has(ti)) { movePick.delete(ti); people.filter(q => q.cast && q.cast.tribe === ti && q !== p && !onLeave(q)).forEach(q => pickPeople.add(q.who)); } pickPeople.delete(p.who); if (!ticked().length) moveSheet = false; renderPanel(); }); c1.appendChild(b); }); });
    c2.appendChild(make('div', 'ch', 'To where'));
    [['camp', IC.camp, 'Own camp'], [0, IC.challenge, 'Challenge'], [1, IC.tribal, 'Tribal Council']].forEach(([v, ic, n]) => { const b = make('button', 'c3b quickb' + (pickPlace === v ? ' on' : ''), '<span class="aic">' + ic + '</span>' + n); b.type = 'button'; b.setAttribute('data-quick', v); b.addEventListener('click', () => { pickPlace = v; areaSel = null; renderChips(); renderPanel(); }); c2.appendChild(b); });
    c2.appendChild(make('div', 'sub', 'Islands'));
    isles.forEach(i => { const L = A.filter(a => a.isle === i), open = isleOnly === i;
      const b = make('button', 'c3b isleb' + (open ? ' open' : ''), '<i style="background:' + isleCol(i) + '"></i>' + esc(i) + ' <small>' + (open ? '▾' : L.length) + '</small>'); b.type = 'button'; b.setAttribute('data-isle', i); b.addEventListener('click', () => { isleOnly = open ? null : i; kindOnly = null; areaSel = null; if (!open) goIsle(i); renderPanel(); }); c2.appendChild(b);
      if (!open) return;
      AKIND.map(k => k[0]).filter(k => L.some(a => a.kind === k)).forEach(k => { const LK = L.filter(a => a.kind === k), h = make('button', 'sub subb' + (kindOnly === k ? ' on' : ''), aIcon(k) + ' ' + esc(ASHORT[k] || kName(k)) + ' <small>' + LK.length + '</small>'); h.type = 'button'; h.setAttribute('data-kind', k); h.addEventListener('click', () => { kindOnly = kindOnly === k ? null : k; areaSel = null; goKind(i, kindOnly); renderPanel(); }); c2.appendChild(h);
        LK.forEach(a => { const on = pickPlace && typeof pickPlace === 'object' && pickPlace.area === a.b.name, p = make('button', 'c3b placeb' + (on ? ' on' : ''), esc(a.name)); p.type = 'button'; p.setAttribute('data-area', allAreas().indexOf(a)); p.addEventListener('click', () => { lightArea(a); pickPlace = { name: a.name, at: a.at, area: a.b.name }; renderPanel(); }); c2.appendChild(p); }); }); });
    c3.appendChild(make('div', 'ch', 'Go'));
    const foot = make('div', ''), big = (label, cls, fn, id) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); foot.appendChild(b); return b; };
    const cur = pickPlace && typeof pickPlace === 'object' ? allAreas().find(a => a.b.name === pickPlace.area) : null;
    const whereTxt = pickPlace === 'camp' ? IC.camp + ' ' + (who.length === 1 || new Set(who.map(p => p.cast.tribe)).size === 1 ? 'Their camp' : 'Each to their own camp') : pickPlace === 0 || pickPlace === 1 ? (pickPlace ? '🔥 ' : '🏆 ') + esc(PLACES[pickPlace][1]) : cur ? aIcon(cur.kind) + ' ' + esc(cur.name) + ' ' + isleChip(cur.isle, 1) : pickPlace && typeof pickPlace === 'object' ? esc(pickPlace.name) : '<span class="hint">Pick where</span>';
    const tw = make('div', 'fromto', '<div class="ft"><small>Who</small><b>' + (who.length ? esc(tribeLabel(who)) : '<span class="hint">Nobody ticked</span>') + '</b></div><div class="ft"><small>To</small><b>' + whereTxt + '</b></div>'); tw.id = 'tripto'; c3.appendChild(tw);
    const f2 = make('div', 'field', '<span>How</span>'); f2.appendChild(segOf([[false, '🎥 Cinematic'], [true, '⚡ Snap']], () => snapMove, v => { snapMove = v; })); c3.appendChild(f2);
    c3.appendChild(make('p', 'hint', snapMove ? 'Snap: they are just there.' : 'Cinematic: each group boards its own boat. Your map shows the whole board. Or tap a ⛵ tag on the map.'));
    const gb = big('⛵ Send', '', startTrip, 'gather'); if (pickPlace == null || !who.length) gb.disabled = true;
    framed(c1, 'move:who'); framed(c2, 'move:where'); framed(c3, 'move:go', { foot });
    /* THE WAY BACK IS CLEAR AND QUICK (Tom, 2026-12-08, stuck on this screen: "that back button for the tribes needs to just be a
       little clearer"; "there needs to be a snappier way of getting back to the tribes list"). A real back button at the top left,
       where one is looked for (it was a small chip in the Go column's head); and tapping the Tribes tab goes back too (#tabs). */
    { const bk = make('button', 'backb', '‹ Tribes'); bk.type = 'button'; bk.id = 'moveback'; bk.addEventListener('click', e => { e.stopPropagation(); moveSheet = false; renderPanel(); }); const h = c1.firstElementChild; h.insertBefore(bk, h.firstChild); }
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
  }
  /* A TRIP, SHOWN ON THE TRIBE (the piece says where it is): on its way, or there with Roam and Home */
  /* ONE TRIBE'S BUTTONS MOVE ONE TRIBE (Tom, 2026-12-04: "even though the buttons are per tribe, they all work together"). A trip can
     hold several tribes; a tribe's Roam and Home take only that tribe's people out of it. */
  const tribeIn = (g, ti) => g.list.map(o => o.p).filter(p => p.cast && p.cast.tribe === ti && !onLeave(p));
  function tribeRoam(g, ti) {
    const ps = tribeIn(g, ti); if (!ps.length) return; if (g.list.every(o => ps.includes(o.p) || onLeave(o.p))) return tripRoam(g);
    ps.forEach(p => { standUp(p); offGather(p); unTrip(p); p.hold = false; }); if (ps.some(p => p.real)) hostCmd({ cmd: 'free' });
    renderPanel(); say(tribeLabel(ps) + ' ' + (ps.length === 1 ? 'is' : 'are') + ' free to roam.');
  }
  function tribeHome(g, ti) { const ps = tribeIn(g, ti); if (!ps.length) return; if (g.list.every(o => ps.includes(o.p) || onLeave(o.p))) return tripHome(g); makeTrip(ps, 'camp', snapMove, tribeLabel(ps)); renderPanel(); }
  /* a pretend player gets up off their stump when let go (Tom, 2026-12-04: after Let them roam "Everyone's still on the stump") */
  function standUp(p) {
    const S = TSET(); if (p.real || !S || !p.sat) { p.sat = false; return; } p.sat = false;
    const dx = Math.sign(S.c.x - p.x), dy = Math.sign(S.c.y - p.y), tries = [[dx, dy], [dx, 0], [0, dy], [-dx, 0], [0, -dy]];
    for (const [a, b] of tries) { const to = { x: p.x + a, y: p.y + b }; if ((a || b) && walkable(to.x, to.y) && !people.some(q => q !== p && q.x === to.x && q.y === to.y) && routeTo(p, to)) return; }
  }
  /* THE TRIBE'S HEAD HAS NO PLACE ROW AND NO BUTTONS (Tom, 2026-12-07: "I want the name, the marooning to go away entirely with the
     pin ... It's unnecessary labeling once again"; 2026-12-08, of the roam and camp buttons a Move trip had kept: "I just want it
     gone because it's not needed. The only real needed system for moving is the standard system that we have ... those buttons
     should only really live in the events area"). A group sent with Move is moved again with Move; an event's group is let go
     or sent home in Events. */
  const eventTrip = g => !!(g.event || g.opening);   // a trip an event started (a plain Move to a challenge area is not one)
  function tripStrip() { return null; }
  function fitNames() { document.querySelectorAll('#panel .tcol .tnm').forEach(n => { n.style.fontSize = ''; let f = parseFloat(getComputedStyle(n).fontSize) || 14; while (n.scrollWidth > n.clientWidth + 0.5 && f > 4) { f -= 0.5; n.style.fontSize = f + 'px'; } }); }   // a long name shrinks until it fits, on one line
  let mailOpen = null; const cardIn = {};                          // the tribe whose tree mail is being written; the player whose card is open in each tribe's column
  function renderTribes(el) {
    const S = crew.season; el.classList.add('colmode');
    if (moveSheet && ticked().length) return renderMove(el);
    moveSheet = false;
    const grid = make('div', 'tribes3'); grid.style.gridTemplateColumns = 'repeat(' + S.tribes.length + ', minmax(0, 1fr))'; el.appendChild(grid);
    const src = scoreSources(), tk = on => '<span class="tick' + (on ? ' on' : '') + '">' + (on ? '✓' : '') + '</span>';
    S.tribes.forEach((tr, ti) => {
      const colEl = make('div', 'tcol'); grid.appendChild(colEl); colEl.style.setProperty('--c', G.PAL[tr.color]);
      const mine = src.filter(q => q.tribe === tr), tot = mine.reduce((a, q) => a + q.v, 0), rate = mine.reduce((a, q) => a + q.rate, 0);
      const ps = people.filter(p => p.cast && p.cast.tribe === ti), open = cardIn[ti] && ps.find(p => p.who === cardIn[ti]);
      const h = make('h2', ''), camp = (SEA.CAMPS.find(c => c[0] === tr.camp) || [0, tr.camp])[1];
      /* the tribe's tick (Tom: "check the box, like move this tribe"): the whole tribe */
      const tb = make('button', 'ttick', tk(movePick.has(ti))); tb.type = 'button'; tb.setAttribute('data-tt', ti); tb.setAttribute('aria-label', 'Tick ' + tr.name); tb.addEventListener('click', e => { e.stopPropagation(); if (movePick.has(ti)) movePick.delete(ti); else { movePick.add(ti); ps.forEach(p => pickPeople.delete(p.who)); } renderPanel(); }); h.appendChild(tb);
      h.appendChild(make('span', 'tnm', esc(tr.name))); void camp;   /* THE COLOUR IS A STRIPE ALONG THE TOP (Tom, 2026-12-07: "I like the stripe at the top"); the name always fits: "the letters get smaller if they need to" (fitNames) */   /* just the tribe's name (Tom, 2026-12-04: "Get rid of the text in the header, like Northeast Beach ... and get rid of the name of the island. Just keep the tribe name") */
      const sb = make('button', 'tscore' + (scoreOpen === ti ? ' on' : ''), '<b data-tot="' + ti + '">' + nice(tot) + '</b>'); /* just the score (Tom, 2026-12-03: "get rid of the plus zero hour ... we don't need a rate there") */ sb.type = 'button'; sb.setAttribute('data-score', ti); sb.addEventListener('click', e => { e.stopPropagation(); scoreOpen = scoreOpen === ti ? null : ti; delete cardIn[ti]; renderPanel(); }); h.appendChild(sb);
      h.style.cssText = 'display:flex;align-items:center;gap:4px;flex-wrap:nowrap';
      /* where the tribe is, with Roam and Home, is part of the head: it never scrolls away (Tom, 2026-12-04: "make the release buttons and the roam buttons only be up in that header. I don't like those buttons scrolling. Only the list should ever be scrolling") */
      const head = make('div', 'thead'); head.appendChild(h); colEl.appendChild(head);
      const seen = new Set(); ps.forEach(p => { const g = onLeave(p) ? null : tripOf(p); if (g && !seen.has(g)) { seen.add(g); const st = tripStrip(g, ti); if (st) head.appendChild(st); } });
      if (mailOpen === ti) {                                         // tree mail for this tribe (Tom: "message tribe, and then that would go to their tree mail")
        const box = make('div', 'mailbox'); box.appendChild(writeLine('mail' + ti, 'Tree mail for ' + tr.name, t => { logTalk('mail', tr.name, t); mailOpen = null; renderPanel(); }));
        (S.talk || []).filter(e => e.kind === 'mail' && (e.to === tr.name || e.to === 'Everyone')).slice(0, 3).forEach(e => box.appendChild(talkRow(e))); colEl.appendChild(box);
      }
      if (open) playerIn(colEl, open, ti);
      else if (scoreOpen === ti) {
        colEl.appendChild(make('div', 'sfh', 'Score'));
        CATS3.forEach(([k, ic, word]) => { const m = mine.filter(q => q.cat === k), v = m.reduce((a, q) => a + q.v, 0), r = m.reduce((a, q) => a + q.rate, 0); colEl.appendChild(make('div', 'srow', '<span>' + ic + ' ' + word + '</span><b>' + nice(v) + '</b><small>' + (k === 'camp' ? m.length + (m.length === 1 ? ' kind' : ' kinds') : '+' + r + '/h') + '</small>')); });
        colEl.appendChild(make('div', 'sfh', 'As it comes'));
        const f = scoreFeed.filter(e => e.tribe === tr.name).slice(0, 30); if (!f.length) colEl.appendChild(make('p', 'hint', 'Nothing yet.'));
        f.forEach(e => { const ic = (CATS3.find(c => c[0] === e.cat) || [0, ''])[1], hm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); colEl.appendChild(make('div', 'sf' + (e.note ? ' note' : ''), '<span class="w">' + ic + ' ' + esc(e.what) + '</span>' + (e.pts ? '<b>+' + e.pts + '</b>' : '') + '<small>' + hm + '</small>')); });
      } else {
        const list = make('div', 'list');
        ps.forEach(p => {
          const on = movePick.has(ti) || pickPeople.has(p.who), row = make('div', 'prow');
          const t = make('button', 'ptick', tk(on)); t.type = 'button'; t.setAttribute('data-tp', p.who); t.setAttribute('aria-label', 'Tick ' + p.who); t.disabled = onLeave(p);
          t.addEventListener('click', e => { e.stopPropagation(); if (movePick.has(ti)) { movePick.delete(ti); ps.forEach(q => { if (q !== p && !onLeave(q)) pickPeople.add(q.who); }); } else if (pickPeople.has(p.who)) pickPeople.delete(p.who); else pickPeople.add(p.who); renderPanel(); }); row.appendChild(t);
          const b = make('button', 'item'); b.type = 'button'; b.setAttribute('data-who', p.who); b.appendChild(face(p));
          b.appendChild(make('div', 'grow', '<div class="t">' + esc(p.who) + '</div><div class="s">' + esc(p.cast.real || 'No real name yet') + '</div>'));
          if (onLeave(p)) b.appendChild(make('span', 'tag wait', p.cast.gone ? 'Gone' : p.cast.out ? 'Voted out' : 'Leave')); if (p.real) b.appendChild(make('span', 'tag' + (live() ? ' live' : ''), 'You'));
          b.addEventListener('click', () => { cardIn[ti] = p.who; scoreOpen = scoreOpen === ti ? null : scoreOpen; follow = p.who; if (p.seen) { flyTo(p.px + 8, p.py + 8, closeUp()); } renderChips(); renderPanel(); });   // the column becomes their card, and the map flies to them (Tom: "Yes, still fly to them")
          row.appendChild(b); list.appendChild(row);
        });
        colEl.appendChild(list);
      }
      const mailAct = [IC.mail, () => { mailOpen = mailOpen === ti ? null : ti; renderPanel(); }, mailOpen === ti, 'mailbtn' + ti];
      framed(colEl, (open ? 'card:' : scoreOpen === ti ? 'score:' : 'players:') + ti, { acts: [mailAct] });
      { const ha = colEl.querySelector('.chead .hacts'); if (ha) ha.insertBefore(sb, ha.firstChild); }   /* score and tree mail side by side (Tom, 2026-12-03) */
    });
    requestAnimationFrame(fitNames);
    const who = ticked();                                          // the bar at the foot: what is ticked, and Move
    if (who.length) { const bar = make('div', 'gobar movebar'); bar.appendChild(make('span', 'gn', '<b>' + esc(tribeLabel(who)) + '</b> <small>' + who.length + '</small>'));
      const c = make('button', 'btn small quiet', 'Clear'); c.type = 'button'; c.id = 'tickclear'; c.addEventListener('click', () => { movePick.clear(); pickPeople.clear(); renderPanel(); }); bar.appendChild(c);
      const m = make('button', 'btn small', '⛵ Move ›'); m.type = 'button'; m.id = 'movego'; m.addEventListener('click', () => { moveSheet = true; renderPanel(); }); bar.appendChild(m); el.appendChild(bar); }
  }
  /* THE PLAYER'S CARD, IN THEIR TRIBE'S COLUMN (Tom, 2026-12-03: "instead of opening a whole new card for them, we stay in their
     column and it just opens that column to the player's card. So it would be a smaller card, but we have the detail here") */
  function openCardIn(p) {                                        // a castaway's card, from anywhere: Tribes, their column, the map flies to them
    const ti = p.cast.tribe; cardIn[ti] = p.who; if (scoreOpen === ti) scoreOpen = null; moveSheet = false; sel = null; renderCard();
    if (admin) openMenu(false); tab = 'cast'; follow = p.who; if (p.seen) flyTo(p.px + 8, p.py + 8, Math.max(view.s, closeUp()));
    setSheet(1); renderChips(); renderPanel(); paintTools(); resize();
  }
  let msgOpen = null;                                              // the player whose Message box is open on their card
  function playerIn(colEl, p, ti) {
    /* LEAN (Tom, 2026-12-03: "The player cards have too much text on them"; "I like their body. I like their name"; "An X right next
       to the name"; "maybe message can be a button just like the others"): their body and name, an X, and four buttons. */
    const box = make('div', 'pcard'), r = make('div', 'pchead'), f = face(p); f.className = 'pbody'; r.appendChild(f);
    r.appendChild(make('b', 'grow', esc(p.who) + (onLeave(p) ? ' <span class="tag wait">Leave</span>' : '')));
    const x = make('button', 'px', '\u2715'); x.type = 'button'; x.id = 'cardx' + ti; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { delete cardIn[ti]; msgOpen = null; follow = null; renderPanel(); }); r.appendChild(x); box.appendChild(r);
    const acts = make('div', 'acts'), act = (label, fn, id, on) => { const b = make('button', 'btn quiet small' + (on ? ' on' : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); acts.appendChild(b); };
    act(IC.message + ' Message', () => { msgOpen = msgOpen === p.who ? null : p.who; renderPanel(); }, 'pmsg', msgOpen === p.who);
    act(IC.move + ' Move', () => { movePick.clear(); pickPeople.clear(); pickPeople.add(p.who); moveSheet = true; renderPanel(); }, 'pmove');
    act(IC.items + ' Item', () => { giveTo = p.who; tab = 'place'; paintTools(); renderPanel(); }, 'pitem');
    act(IC.call + ' Call', e => { const b = e.currentTarget; b.textContent = IC.call + ' Calling\u2026'; setTimeout(() => { if (b.isConnected) b.textContent = IC.call + ' Call'; }, 1600); }, 'pcall');   /* a call is not kept (Tom: no history of calls); the real call comes with Discord */
    box.appendChild(acts);
    if (msgOpen === p.who) { box.appendChild(writeLine('dm' + ti, 'Message ' + p.who, t => { logTalk('dm', p.who, t); renderPanel(); }));
      (crew.season.talk || []).filter(e => e.to === p.who && e.kind === 'dm').slice(0, 3).forEach(e => box.appendChild(talkRow(e))); }
    colEl.appendChild(box);
  }

  function renderPanel() { document.querySelectorAll('#panel .cbody[data-key]').forEach(b => { colAt[b.getAttribute('data-key')] = b.scrollTop; }); renderPanel0(); flushScroll(); }   // where each column is scrolled to is read off the page itself, just before it is drawn again
  function renderPanel0() {
    if (!G) return;
    if (!nest) fitTabs();
    document.querySelectorAll('#panel .tab.colmode').forEach(e => e.classList.remove('colmode'));   // a tab whose columns scroll on their own says so each time it is drawn
    if (tab === 'live') renderLive();
    else if (tab === 'score') renderScore();
    else if (tab === 'place') {
      const el = $('#tab-place'); el.innerHTML = '';
      if (guide) el.appendChild(guideCard());
      /* THE CATALOGUE (Tom, 2026-12-02): "a scrolling catalogue of items with icons ... tap its picture, then tap
         the spot on the map." One tap on a picture arms it; the sheet drops out of the way so the map is there to tap. */
      const pickUp = () => { if (!pick.kind) pick.kind = 'bush'; arm({ kind: pick.kind }); if (sheetOn()) { setSheet(0); resize(); } renderPanel(); };
      const tile = (pic, name, on, fn) => { const b = make('button', 'cat' + (on ? ' on' : '')); b.type = 'button'; b.appendChild(pic); b.appendChild(make('span', '', name)); b.addEventListener('click', fn); return b; };
      if (giveTo && !person(giveTo)) giveTo = null;
      if (giveTo) {                                             /* one thin line (Tom, 2026-12-03: the banner took "so much space ... get rid of that little descriptor") */
        const got = packOf(person(giveTo)), c = make('div', 'givebar'); c.appendChild(make('span', 'gb', '🎒 <b>' + esc(giveTo) + '</b> <small id="packnow">' + (got.length ? esc(got.join(', ')) : 'empty') + '</small>'));
        const x = make('button', 'btn quiet small', 'Cancel'); x.type = 'button'; x.id = 'givecancel'; x.addEventListener('click', () => { giveTo = null; renderPanel(); }); c.appendChild(x); el.appendChild(c); }
      /* ITEMS AS THIRDS (Tom, 2026-12-03: "Let's apply that third system to the ... items tab as well"; before: "you have to
         scroll through the whole catalog of items until you get to the details"). What kind | Item | Details, side by side.
         Tap a kind, tap an item: its details are right there, and one button puts it on the map (or in a backpack). */
      el.classList.add('colmode');
      const placed = crew.things.map(c => [c.id, isBuilt(c.kind) ? cap(kindName(c.kind)) + ': ' + builtLine(c) : isBox(c.kind) ? cap(kindName(c.kind)) + ': ' + boxLine(c) : c.holds ? holdName(c.holds) : cap(kindName(c.kind)) + ', empty', c]);
      const groups = CATS.map(([cat, list]) => [cat, list, 'item']).concat([['Hiding places', KINDS, 'spot'], ['Camp', CAMP, 'camp'], ['Containers', BOXK, 'box'], ['Water', WELLS, 'well'], ['Placed', placed, 'placed']]);
      if (!groups.some(g => g[0] === itemCat)) itemCat = groups[0][0];
      const G3 = groups.find(g => g[0] === itemCat), cols = make('div', 'thirds items3'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
      c1.appendChild(make('div', 'ch', 'Kind')); groups.forEach(([cat, list]) => { const b = make('button', 'c3b' + (cat === itemCat ? ' on' : ''), esc(cat.replace('Food, ready to eat', 'Ready to eat')) + ' <small>' + list.length + '</small>'); b.type = 'button'; b.setAttribute('data-icat', cat); b.addEventListener('click', () => { itemCat = cat; itemSel = null; if (sel && sel.thing) sel = null; renderPanel(); }); c1.appendChild(b); });
      const picOf = (id, k, c) => k === 'placed' ? thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g') : k === 'spot' ? thumb(id, null, id === 'mound' || id === 'log' ? 's' : 'g') : k === 'camp' ? thumb(id + '_lit2', null, 's') : k === 'box' || k === 'well' ? thumb(id, null, 's') : icon(id);
      c2.appendChild(make('div', 'ch', 'Item')); G3[1].forEach(([id, name, thing]) => { const b = make('button', 'c3b' + (itemSel === id ? ' on' : '')); b.type = 'button'; b.setAttribute('data-item', id); b.appendChild(picOf(id, G3[2], thing)); b.appendChild(make('span', '', esc(name)));
        b.addEventListener('click', () => { if (giveTo && G3[2] !== 'placed') { itemSel = id; return give(giveTo, id, name); } giveFor = false; itemSel = id; if (G3[2] === 'placed') { sel = { thing: id }; showSpot(thing.map, thing.x, thing.y); renderPanel(); return; } if (G3[2] === 'item') { setHold(pick, id); } else { pick.kind = id; setHold(pick, ''); } renderPanel(); }); c2.appendChild(b); });
      c3.appendChild(make('div', 'ch', 'Details'));
      const it = itemSel && G3[1].find(q => q[0] === itemSel);
      if (!it) c3.appendChild(make('p', 'hint', giveTo ? '' : G3[2] === 'placed' ? (placed.length ? 'Tap one: the map goes to it and its card opens.' : 'Nothing placed yet.') : 'Tap an item to see it here and put it on the map. Players find a hidden thing by shaking it the number of times you set.'));
      else {
        const hd = make('div', 'dhead'); hd.appendChild(picOf(it[0], G3[2], it[2])); hd.appendChild(make('b', '', esc(it[1]))); c3.appendChild(hd);
        const go = (label, fn) => { const b = make('button', 'btn small', label); b.type = 'button'; b.id = 'itemgo'; b.addEventListener('click', fn); c3.appendChild(b); };
        if (giveTo && G3[2] !== 'placed') { const n = ((crew.season.packs || {})[person(giveTo).cast.id] || {})[it[0]] || 0; c3.appendChild(make('p', 'hint', n ? 'In ' + esc(giveTo) + '’s backpack: ' + n + '.' : '')); go('Into ' + esc(giveTo) + '’s backpack ›', () => give(giveTo, it[0], it[1])); }
        else if (giveFor && G3[2] !== 'placed') {             // PUT IN A BACKPACK, from the item (Tom, 2026-12-03: "a bit of a back and forth feedback loop between some of these tabs"): which player
          c3.appendChild(make('p', 'hint', 'Whose backpack?'));
          crew.season.tribes.forEach((tr, ti) => { c3.appendChild(make('div', 'sub', '<i class="dot" style="background:' + G.PAL[tr.color] + '"></i>' + esc(tr.name)));
            people.filter(q => q.cast && q.cast.tribe === ti).forEach(q => { const b = make('button', 'c3b', esc(q.who)); b.type = 'button'; b.setAttribute('data-giveto', q.who); b.addEventListener('click', () => { give(q.who, it[0], it[1]); giveFor = false; renderPanel(); }); c3.appendChild(b); }); });
          const x = make('button', 'btn small quiet', 'Cancel'); x.type = 'button'; x.addEventListener('click', () => { giveFor = false; renderPanel(); }); c3.appendChild(x);
        }
        else if (G3[2] === 'item') {
          /* ON THE GROUND (Tom, 2026-12-04: "why can't you just tap the ground and have it go into whatever that square is that you
             tapped?"). Any item, any clear square: it lies there (a torch stands in the ground) for a player to pick up. */
          const ks = make('select'); ks.id = 'hidein'; { const o = make('option'); o.value = 'ground'; o.textContent = 'On the ground'; ks.appendChild(o); } KINDS.forEach(([k, n]) => { const o = make('option'); o.value = k; o.textContent = 'In a ' + n.toLowerCase(); ks.appendChild(o); }); if (pick.kind !== 'ground' && !KINDS.some(k => k[0] === pick.kind)) pick.kind = pick.holds === 'torch' ? 'ground' : 'bush'; ks.value = pick.kind; ks.addEventListener('change', () => { pick.kind = ks.value; if (armed) arm({ kind: pick.kind }); });
          const f = make('label', 'field'); f.appendChild(make('span', '', 'Hide it')); f.appendChild(ks); c3.appendChild(f);
          const ic = insideControls(pick, full => { if (armed && armed.kind) arm(armed); if (full) renderPanel(); }); ic.classList.add('inside'); c3.appendChild(ic);
          go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp);
        } else if (G3[2] === 'spot') { c3.appendChild(make('p', 'hint', 'Out on the map, empty.')); go(armed && armed.kind ? 'Now tap the map' : 'Put it out empty ›', pickUp); }
        else if (G3[2] === 'placed') { const c = it[2], host = make('div', 'cardin'); c3.innerHTML = ''; c3.appendChild(make('div', 'ch', 'Details')); c3.appendChild(host);   // its whole card, here in the column (one card, three columns)
          const was = sel; sel = { thing: c.id }; cardHost = host; try { renderCard(); } finally { cardHost = null; } if (!thing(c.id)) sel = was && was.thing === c.id ? null : was;
          go('Show on the map \u203a', () => { showSpot(c.map, c.x, c.y); }); }
        else if (G3[2] === 'well') go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp);
        else if (G3[2] === 'box') { const d = (G.SURVIVOR_BOXES || {})[it[0]]; if (d) c3.appendChild(make('p', 'hint', d.cap[0] + (d.cap[0] === 1 ? ' slot' : ' slots') + (d.cap[1] > 1 ? ' of ' + d.cap[1] : '') + (d.one ? ', one kind' : '') + (d.food ? ', food only' : ''))); go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp); }
        else { c3.appendChild(make('p', 'hint', 'Cold until it has firewood and a light.')); go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp); }
      }
      if (it && !giveTo && !giveFor && G3[2] !== 'placed' && G3[2] !== 'box' && G3[2] !== 'well' && crew.season.begun) { const b = make('button', 'btn small quiet', '🎒 Into a backpack ›'); b.type = 'button'; b.id = 'intopack'; b.addEventListener('click', () => { giveFor = true; renderPanel(); }); c3.appendChild(b); }
      framed(c1, 'items:kind'); framed(c2, 'items:' + itemCat); framed(c3, 'items:det:' + itemCat + ':' + itemSel);
      cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
    } else if (tab === 'hidden') {
      const el = $('#tab-hidden'); el.innerHTML = '';
      el.appendChild(make('h2', '', 'Everything you have placed'));
      if (!crew.things.length) { const c = make('div', 'card'); c.appendChild(make('div', 'empty', 'Nothing placed yet.')); el.appendChild(c); return; }
      const list = make('div', 'list');
      crew.things.forEach(c => {
        const b = make('button', 'item' + (sel && sel.thing === c.id ? ' sel' : '')); b.type = 'button';
        b.appendChild(thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g'));
        const txt = make('div', 'grow', '<div class="t">' + esc(c.holds ? holdName(c.holds) + (c.kind === 'rack' ? ' on its rack' : ' in a ' + kindName(c.kind)) : cap(kindName(c.kind)) + ', empty') + '</div><div class="s">' + esc((c.holds && c.holds.name ? typeName(c.holds) + ' · ' : '') + nameOf(c.map) + (c.holds ? ' · ' + c.need + (c.need === 1 ? ' shake' : ' shakes') : '')) + '</div>');
        b.appendChild(txt);
        b.appendChild(make('span', 'tag' + (c.found ? ' found' : c.holds ? ' wait' : ''), c.found ? 'Found by ' + esc(c.found) : c.holds ? 'Hidden' : 'Empty'));
        b.addEventListener('click', () => { showSpot(c.map, c.x, c.y); pickThing(c.id); });
        list.appendChild(b);
      });
      el.appendChild(list);
      const r = make('div', 'row'); r.style.marginTop = '12px';
      const w = make('button', 'btn warn small', wipe ? 'Tap again to remove all you placed' : 'Remove all you placed'); w.type = 'button';
      w.addEventListener('click', () => { if (!wipe) { wipe = true; renderPanel(); setTimeout(() => { wipe = false; renderPanel(); }, 3000); return; } wipe = false; crew.things = []; sel = null; save(); say('Everything removed.'); });
      r.appendChild(w); el.appendChild(r);
    } else if (tab === 'talk') renderLive('talk');
    else if (tab === 'schedule') renderSchedule();
    else if (tab === 'games') renderGames();
    else if (tab === 'roster') renderRoster();
    else if (SEA && G.ISLAND_SET) renderSeason();
    else {
      const el = $('#tab-cast'); el.innerHTML = '';
      el.appendChild(make('h2', '', 'Who is on the island'));
      const list = make('div', 'list');
      people.forEach(p => {
        const row = make('div', 'item' + (sel && sel.who === p.who ? ' sel' : ''));
        row.appendChild(face(p));
        const where = !p.seen ? 'Not in the game yet' : nameOf(p.map) + (p.real ? (p.pack ? '' : ' · backpack set down') : '') + (p.has && p.has.length ? ' · holds ' + p.has.join(', ') : '');
        row.appendChild(make('div', 'grow', '<div class="t">' + esc(p.who) + '</div><div class="s">' + esc(where) + '</div>'));
        row.appendChild(make('span', 'tag' + (p.real && live() ? ' live' : ''), p.real ? (live() ? 'Live' : p.seen ? 'Last seen' : 'Away') : 'Pretend'));
        if (p.seen) {
          const f = make('button', 'btn small ' + (follow === p.who ? '' : 'quiet'), follow === p.who ? 'Following' : 'Follow'); f.type = 'button';
          f.addEventListener('click', () => { follow = follow === p.who ? null : p.who; sel = { who: p.who }; if (follow) { setMode(p.map === 'world' ? 'island' : 'camp'); flyTo(p.px + 8, p.py + 8, closeUp()); } renderPanel(); renderCard(); });
          row.appendChild(f);
        }
        list.appendChild(row);
      });
      el.appendChild(list);
      el.appendChild(make('h2', '', 'Put the player somewhere (host)'));
      const go = make('div', 'card'), gr = make('div', 'row');
      [['island', 'On the start beach']].forEach(([to, label]) => { const b = make('button', 'btn quiet small grow', label); b.type = 'button'; b.addEventListener('click', () => sendPlayer(to)); gr.appendChild(b); });
      go.appendChild(gr); el.appendChild(go);
      el.appendChild(make('p', 'hint', 'Or zoom in on ' + big() + ', tap a clear spot, and move the player there.'));
      el.appendChild(make('h2', '', 'Sleeping mats'));
      const mats = make('div', 'list');
      matsList().forEach(m => { const b = make('button', 'item'); b.type = 'button'; b.appendChild(thumb('mat', null, 's')); b.appendChild(make('div', 'grow', '<div class="t">' + esc(m.who) + '’s mat</div><div class="s">Camp. ' + esc(m.who) + ' wakes here.</div>')); b.addEventListener('click', () => { sel = { who: m.who, mat: true }; showSpot(m.map, m.x, m.y); renderCard(); }); mats.appendChild(b); });
      if (!mats.children.length) mats.appendChild(make('div', 'empty', 'No mats laid yet.'));
      el.appendChild(mats);
      el.appendChild(make('p', 'note', 'YOU is the real player: the game on this page. Each player lays their own mat in camp from the game menu.'));
    }
  }

  /* ---------------- the Season tab: set a season up in three short steps, then BEGIN (lists: season.js) ----------------
     There is no server yet: a season is kept on this device and its other players are walked by this page. */
  let ending = false;
  const dot = color => { const d = make('i'); d.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;flex:none;background:' + G.PAL[color]; return d; };
  const faceOf = (c, tr) => { const cv = document.createElement('canvas'); cv.width = cv.height = 16; cv.getContext('2d').drawImage(G.sprite(G.survivorLook(c.look, tr.color, false, false), 'down', 0), 0, 0); return cv; };
  /* a tribe's name changes everywhere as it is typed (Tom, 2026-12-02: "it should all change live, no delay"): every list on
     this page that shows it, the map, and the player's own game. The box being typed in is left alone. */
  function renamed() {
    const S = crew.season;
    document.querySelectorAll('select.tsel').forEach(sel => [...sel.options].forEach((o, k) => { if (S.tribes[k]) o.textContent = S.tribes[k].name; }));
    fillMe(); renderChips(); lastCast = ''; lastHostCast = '';
    const c = S.begun ? S.cast.find(q => q.id === S.me) : null;
    if (chan && c) chan.postMessage({ t: 'rename', me: { id: c.id, name: c.name, tribe: S.tribes[c.tribe].name } });
  }
  const typed = (value, hint, put, cls) => { const i = make('input', cls || ''); i.type = 'text'; i.value = value || ''; i.placeholder = hint; i.maxLength = 24; i.addEventListener('input', () => { put(i.value); quiet(); }); return i; };
  /* THE OPENING (Tom, 2026-12-03: "the cinematic opening would be the players starting out in the boats and maybe there's three
     boats ... literally only a few seconds coming in on the boats and then they would be a little bit of walking as a group on
     the beach and then kind of lining up around a circle and then having the host come walking into frame ... a quick little
     animation kind of cute and then that would be how the season starts"; "you wouldn't see them walking into the boat you would
     just see them starting in the boat"). The Events tab's "The opening" plays it (Begin no longer does: Tom, 2026-12-03) on the marooning beach, Monuriki's east sand point (DESIGN.md, "Where a
     season begins"): one boat a tribe races in, they step out one by one, walk up the sand and stand in a ring with a gap on the
     land side, and the host walks in through the gap. Then they stand there as one group (a trip that is there), and the host
     sends them to camp with Move (or the group's 🏕️), back into the boats waiting at the beach. A finger on the map skips it. */
  let opening = null, moored = {};                                  // moored: a tribe's boat left at the beach after the opening, { x, y, dir, col }
  const OPEN_SAIL = BT.openSail, OPEN_IN = BT.openIn, FILM1 = BT.film1, FILM2 = BT.film2;   // a little longer (Tom, 2026-12-03: "the cinematic boat ride was really good. Can it last a tiny bit longer?")                              // ticks the boats take to come in; tiles out to sea they start
  const dropHost = () => { const h = people.findIndex(p => p.host && !p.roam); if (h >= 0) people.splice(h, 1); };
  const lookAt = (a, b) => Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? (b.x >= a.x ? 'right' : 'left') : (b.y >= a.y ? 'down' : 'up');
  function beginOpening() {
    const L = LANDINGS.find(q => q.id === (crew.maroon || 'monuriki-east')) || LANDINGS.find(q => q.id === 'monuriki-east'), la = L && landingAt(L); if (!la) return false;
    let vx = 0, vy = 0; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (wet(la.x + i, la.y + j)) { vx += i; vy += j; }
    const m = Math.hypot(vx, vy); if (!m) return false; vx /= m; vy /= m;                 // v: out to sea from the beach
    const S = crew.season, cast = people.filter(p => p.cast && !onLeave(p) && !p.real); if (!cast.length) return false;   // a player waiting in the queue comes in on the boats like everyone else
    const tribes = S.tribes.map((tr, i) => ({ tr, list: cast.filter(p => p.cast.tribe === i) })).filter(t => t.list.length), n = tribes.length;
    const dir = dir4(-vx, -vy);                                                       // bow first, in toward the beach
    const boats = tribes.map((t, k) => { const o = (k - (n - 1) / 2) * 8, d = wetBy(Math.round(la.x + vx * 3 - vy * o), Math.round(la.y + vy * 3 + vx * o), 12) || { x: Math.round(la.x + vx * 3), y: Math.round(la.y + vy * 3) };
      return { col: t.tr.color, list: t.list, dock: d, from: [d.x + vx * OPEN_IN + (k - (n - 1) / 2) * 3, d.y + vy * OPEN_IN], at: null, dir }; });   // straight in, bow first (Tom, 2026-12-03: "I liked it better when they just came straight forward")
    const land = landing(la.x, la.y, cast.length); if (!land) return false;
    const side = q => -q.x * vy + q.y * vx, spots = land.spots.slice().sort((a, b) => side(a) - side(b)); let si = 0;
    boats.forEach(b => b.list.forEach(p => { p.land = spots[si++] || la; }));
    /* AN ARC, NOT A RING (Tom, 2026-12-03: "it should probably be more like a just kind of like a semicircle like an arc and not
       so tight ... usually they're kind of a little bit more in like a curved line"). The tribes stand along a wide curve on the
       sand, each tribe together with a step between tribes, all facing up the beach to the spot the host walks in to. */
    const SP = 1.4, gaps = tribes.length - 1, span = Math.PI * 0.8, R = Math.max(6, Math.ceil((cast.length + gaps * 0.8) * SP / span));
    const centre = nearest(Math.round(la.x - vx * (R + 3)), Math.round(la.y - vy * (R + 3)), walkable, 12) || { x: Math.round(la.x - vx * (R + 3)), y: Math.round(la.y - vy * (R + 3)) };
    const a0 = Math.atan2(vy, vx), taken = new Set(), key = q => q.x + ',' + q.y, slots = cast.length + gaps * 0.8;
    let slot = 0; tribes.forEach((t, ti) => { if (ti) slot += 0.8; t.list.forEach(p => {
      const th = a0 - span / 2 + (slot + 0.5) / slots * span; slot++;
      let mk = { x: Math.round(centre.x + R * Math.cos(th)), y: Math.round(centre.y + R * Math.sin(th)) };
      if (!walkable(mk.x, mk.y) || taken.has(key(mk))) mk = nearest(mk.x, mk.y, (x, y) => walkable(x, y) && !taken.has(x + ',' + y), 4) || mk; taken.add(key(mk)); p.mark = mk; }); });
    /* THE HOST AT THE MOUTH OF THE ARC (Tom, 2026-12-03: "[the host is] standing a little bit too close to the middle of the radius,
       he should be a little bit further out more at the halfway point of the circle"): level with the two ends of the half circle,
       not in among them. */
    const fwd = Math.round(R * Math.cos(span / 2)), gap = nearest(Math.round(centre.x + vx * fwd), Math.round(centre.y + vy * fwd), (x, y) => walkable(x, y) && !taken.has(x + ',' + y), 6) || centre;   // he stands a few steps in from the middle of the arc, so the nearest players are on his own screen
    /* HE COMES IN FROM THE SIDE (Tom, 2026-12-03: "The host needs to come from the side, not the top"): along the beach, from
       whichever side has sand to walk on. */
    const sideFrom = sg => { for (const d of [14, 11, 8]) { const q = nearest(Math.round(gap.x - vy * d * sg), Math.round(gap.y + vx * d * sg), (x, y) => walkable(x, y) && !taken.has(x + ',' + y), 4); if (q) return q; } return null; };
    /* FROM WELL OUT OF FRAME, ON A STRAIGHT LINE (Tom, 2026-12-07: "he needs to come walking in from far enough out of frame and have a nice
       straight path"). Along a row or a column of tiles, the one nearest the beach's own line, as far out as the sand stays clear (up to
       30 tiles; a screen is 10 wide); else the old way. (Claude's numbers.) */
    const along = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((a, b) => Math.abs(b[0] * -vy + b[1] * vx) - Math.abs(a[0] * -vy + a[1] * vx));
    const clearLine = (d, n) => { for (let k = 1; k <= n; k++) { const x = gap.x + d[0] * k, y = gap.y + d[1] * k; if (!walkable(x, y) || taken.has(x + ',' + y) || (k <= 17 && (!walkable(x + d[1], y + d[0]) || !walkable(x - d[1], y - d[0])))) return false; } return true; };   // the row open all the way; a step either side open too, near his spot
    let straight = null; for (const n of [30, 26, 22, 18, 14]) { const d = along.slice(0, 2).find(q => clearLine(q, n)); if (d) { straight = { d, n }; break; } }
    const hostFrom = straight ? { x: gap.x + straight.d[0] * straight.n, y: gap.y + straight.d[1] * straight.n } : sideFrom(1) || sideFrom(-1) || nearest(Math.round(centre.x - vx * 10), Math.round(centre.y - vy * 10), walkable, 10) || centre;
    cast.forEach(p => { p.away = true; p.hold = true; p.route = null; p.trail = []; });
    opening = { phase: 'film1', t: 0, boats, centre, gap, hostFrom, straight, cast, la, R, sea: [vx, vy] };
    const xs = boats.map(b => b.from[0]).concat(cast.map(p => p.mark.x), [gap.x]), ys = boats.map(b => b.from[1]).concat(cast.map(p => p.mark.y), [gap.y]);   // framed on where he will stand, not where he starts: he walks in from out of frame
    void xs; void ys;
    /* CLEAN CUTS (Tom, 2026-12-03: "it starts smooth but there's a bit of a jump and the boat's kind of jitter ... a frame jumps. So
       I think we just need the sequences to be cleaner"). The boats are on the water, and the map is already close in on them, from
       the first frame: when the shots end, the map under them shows the very same boats, and the run in starts from there. */
    boats.forEach(b => { b.at = b.from.slice(); });
    openingCam(Object.assign({}, opening, { phase: 'sail', t: 0 }));
    return true;
  }
  /* CLOSE IN ON THE BOATS (Tom, 2026-12-03: "The landscape is too zoomed out when the boats arrive ... You would be much closer"; noted
     earlier: "zoomed in a little bit more on the island"). While they run in, the map rides along with the boats, close enough that
     the plants, the boats and the people read; once they are on the sand it frames the beach, still close. */
  const OPEN_TILES = 16, RING_TILES = 19;                          // how many tiles fit across the map: running in, then stepping out
  const seenH = () => { const pn = $('#panel'), c0 = cv.getBoundingClientRect(), pr = pn && !document.body.classList.contains('shut') ? pn.getBoundingClientRect() : null; return pr && pr.top > c0.top + 80 && pr.top < c0.bottom ? pr.top - c0.top : H; };   // the part of the map the panel leaves showing
  const closeS = n => Math.min(3, Math.min(W, seenH()) / (n * T));
  const flyAt = (cx, cy, sc, now) => flyTo(cx, cy + (H - seenH()) / 2 / sc, sc, now);   // centred in the part that shows
  function openingCam(o) {
    if (o.phase === 'sail') {
      const ats = o.boats.map(b => b.at || b.from), mx = ats.reduce((a, q) => a + q[0], 0) / ats.length, my = ats.reduce((a, q) => a + q[1], 0) / ats.length;
      const cx = (mx - o.sea[0] * 3 + 0.5) * T, cy = (my - o.sea[1] * 3 + 0.5) * T;   // a little ahead of them, so the beach comes into view
      flyAt(cx, cy, closeS(OPEN_TILES), true);                     // locked to the boats every frame: they hold still on screen and the sea slides by
    } else if (o.phase === 'out' && o.t === 1) {
      const ls = o.cast.map(p => p.land || o.la), cx = (ls.reduce((a, q) => a + q.x, 0) / ls.length + 0.5) * T, cy = (ls.reduce((a, q) => a + q.y, 0) / ls.length + 0.5) * T;
      flyAt(cx, cy, closeS(RING_TILES));
    } else if (o.phase === 'walk' && o.t === 1) {                // up the beach: the whole arc and the host's spot, as close as they fit
      const xs = o.cast.map(p => p.mark.x).concat([o.gap.x]), ys = o.cast.map(p => p.mark.y).concat([o.gap.y]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      flyAt((x0 + x1 + 1) / 2 * T, (y0 + y1 + 1) / 2 * T, Math.min(3, W / ((x1 - x0 + 3) * T), seenH() / ((y1 - y0 + 3) * T)));
    }
  }
  function stepOpening() {
    const o = opening; if (!o) return; o.t++;
    /* no skipping it (Tom, 2026-12-03: "I don't think that anyone should be able to tap to skip it. If it's firing, it's firing") */
    /* THE OPENING, IN THREE SHOTS (Tom, 2026-12-03: "What if you showed the boats from the side, from the side view with the horizon
       to start, like they're on the water and there's three of them, and then you showed them on the water from above, and then you
       showed them reach the shore"). Two shots drawn like the game (G.arrivalShot, data.js), letterboxed over the map, then the
       map itself: the boats run in to the beach. */
    if (o.phase === 'film1' && o.t > FILM1) { o.phase = 'film2'; o.t = 0; }
    else if (o.phase === 'film2' && o.t > FILM2) { o.phase = 'sail'; o.t = 0; }
    openingCam(o);
    if (o.phase === 'sail') {                                      // the boats race in
      const k = Math.min(1, o.t / OPEN_SAIL), e = 1 - Math.pow(1 - k, 2);
      o.boats.forEach(b => { b.at = [b.from[0] + (b.dock.x - b.from[0]) * e, b.from[1] + (b.dock.y - b.from[1]) * e]; });
      openingCam(o);                                             // the camera keeps up with this very frame's boats (no one-frame lag)
      if (k >= 1) { o.phase = 'out'; o.t = 0; }
    } else if (o.phase === 'out') {                                 // one by one onto the sand
      /* THEY WALK FROM THE BOAT (Tom, 2026-12-09: "They just all kind of pop onto the beach ... a little bit more of a walking animation from
         the boat to the beach that was a little more steady where everyone kind of walks to their position from the boats"). Each steps out
         at the bow, walks straight up onto the sand, and goes on to their place in the ring without stopping. */
      const lineTo = (p, to) => { const r = []; let x = p.x, y = p.y; while ((x !== to.x || y !== to.y) && r.length < 40) { const dx = to.x - x, dy = to.y - y; let d; if (Math.abs(dx) >= Math.abs(dy)) { x += Math.sign(dx); d = dx > 0 ? 'right' : 'left'; } else { y += Math.sign(dy); d = dy > 0 ? 'down' : 'up'; } r.push([x, y, d]); } return r; };
      const toMark = p => { p.then = () => { p.dir = lookAt(p, o.centre); }; if (!routeTo(p, p.mark, 60)) { p.x = p.mark.x; p.y = p.mark.y; snap(p); p.dir = lookAt(p, o.centre); } };
      let left = 0; o.boats.forEach(b => b.list.forEach((p, k) => { if (o.t >= 8 + k * OUT_GAP) { if (p.away) { p.away = false; p.x = Math.round(b.dock.x); p.y = Math.round(b.dock.y); p.trail = []; snap(p); p.route = lineTo(p, p.land); p.then = () => toMark(p); if (!p.route.length) toMark(p); } } else left++; }));
      if (!left && o.t > 8 + 6 * OUT_GAP + 14) { o.phase = 'walk'; o.t = 0; }
    } else if (o.phase === 'walk') {                                // up the beach into a ring
      if ((o.t > 20 && o.cast.every(p => !p.route)) || o.t > 300) {
        o.cast.forEach(p => { if (p.route) { p.route = null; p.x = p.mark.x; p.y = p.mark.y; snap(p); } p.dir = lookAt(p, o.centre); });
        o.phase = 'host'; o.t = 0; dropHost();
        if (hostStepIn(o.hostFrom, o.gap)) o.real = true;            // his own body walks in
        else { const h = { who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: o.hostFrom.x, y: o.hostFrom.y, dir: 'down', seen: true, hold: true, trail: [], has: [] }; people.push(h); snap(h); o.host = h;
          h.then = () => { h.dir = dir4(o.sea[0], o.sea[1]); };
          if (o.straight) { const d = o.straight.d, w = d[0] > 0 ? 'left' : d[0] < 0 ? 'right' : d[1] > 0 ? 'up' : 'down'; h.route = []; for (let k = o.straight.n - 1; k >= 0; k--) h.route.push([o.gap.x + d[0] * k, o.gap.y + d[1] * k, w]); }   // the straight line in
          else if (!routeTo(h, o.gap, 60)) { h.x = o.gap.x; h.y = o.gap.y; snap(h); } }
      }
    } else if (o.phase === 'host') {                                // the host walks in through the gap
      if (o.real) { if ((o.t > 10 && !roamTo) || o.t > 900) { faceBody(dir4(o.sea[0], o.sea[1])); finishOpening(); } return; }
      if ((o.t > 10 && !o.host.route) || o.t > 900) { if (o.host.route) { o.host.route = null; o.host.x = o.gap.x; o.host.y = o.gap.y; snap(o.host); } o.host.dir = dir4(o.sea[0], o.sea[1]); if (o.t > 40 || !o.host.route) finishOpening(); }
    }
  }
  let filmCv = null;
  function drawFilm(o) {                                           // a shot of the opening, 160 by 144 like the game's screen, over the whole map, with black bars
    if (!G.arrivalShot) return;
    if (!filmCv) { filmCv = document.createElement('canvas'); filmCv.width = 160; filmCv.height = 144; }
    const fx = filmCv.getContext('2d'), k = o.t / (o.phase === 'film1' ? FILM1 : FILM2); fx.imageSmoothingEnabled = false;
    G.arrivalShot(fx, o.phase === 'film1' ? 'side' : 'above', Math.min(1, k), o.boats.map(b => ({ styles: b.list.map(p => p.style), col: b.col })));
    const sc = Math.min(W / 160, H / 144), w = 160 * sc, h = 144 * sc, x0 = (W - w) / 2, y0 = (H - h) / 2;
    /* THROUGH BLACK (Tom, 2026-12-03: "a frame jumps ... the sequences to be cleaner"): the map dims to black, then the first shot comes
       up; a straight cut to the second shot; it goes down to black, then the map comes up under it. Never one picture showing
       through another. */
    const D = 10, cl = v => Math.max(0, Math.min(1, v));
    const bA = o.phase === 'film1' ? cl(o.t / D) : cl((FILM2 - o.t) / D), pA = o.phase === 'film1' ? cl((o.t - D) / D) : cl((FILM2 - D - o.t) / D);
    ctx.save(); ctx.fillStyle = '#000'; ctx.globalAlpha = bA; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = pA; ctx.imageSmoothingEnabled = false; ctx.drawImage(filmCv, Math.round(x0), Math.round(y0), Math.round(w), Math.round(h));
    ctx.globalAlpha = bA; const bar = Math.round(h * 0.09); ctx.fillRect(x0, y0, w, bar); ctx.fillRect(x0, y0 + h - bar, w, bar);   // the letterbox
    ctx.restore();
  }
  /* HIS OWN BODY TURNED TO FACE THE CAST (Tom, 2026-12-07: "notice the host is facing the wrong way?": his body walked in from the side and
     was left facing along the beach) */
  function faceBody(d) { if (HG && HG.player) { HG.player.dir = d; if (HG.player.facing !== undefined) HG.player.facing = d; } if (roamer) roamer.dir = d; }
  function finishOpening() {                                       // they stand in the ring, a group the host can send anywhere
    const o = opening; if (!o) return; opening = null;
    o.cast.forEach(p => { if (p.cast) delete p.cast.unplaced; });
    o.cast.forEach(p => { p.away = false; p.route = null; p.then = null; p.x = p.mark.x; p.y = p.mark.y; p.dir = lookAt(p, o.centre); p.hold = true; p.spot = { x: p.mark.x, y: p.mark.y }; p.trail = []; snap(p); });
    if (o.real || hostStepIn(o.gap, o.gap)) { roamTo = null; dropHost(); if (roamer && (roamer.x !== o.gap.x || roamer.y !== o.gap.y) && HG && HG.ISLAND) HG.ISLAND.go({ x: o.gap.x, y: o.gap.y }, false); faceBody(dir4(o.sea[0], o.sea[1])); }   // his own body stands at the gap, facing the cast
    else { if (!o.host) { dropHost(); const h = { who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: o.gap.x, y: o.gap.y, dir: 'down', seen: true, hold: true, trail: [], has: [] }; people.push(h); o.host = h; }
    o.host.route = null; o.host.then = null; o.host.x = o.gap.x; o.host.y = o.gap.y; o.host.dir = dir4(o.sea[0], o.sea[1]); snap(o.host); }
    o.boats.forEach(b => { moored[b.list[0].cast.tribe] = { x: b.dock.x, y: b.dock.y, dir: b.dir, col: b.col }; });   // the boats wait at the beach as they came in, bow to the sand; they turn round only once everyone is back aboard and they set off (Tom, 2026-12-03)
    const list = o.cast.map(p => ({ p, to: { x: p.x, y: p.y } })), c = [o.centre.x, o.centre.y];
    const g = { isTrip: true, list, phase: 'there', t: 0, snap: false, home: false, name: 'the marooning', inland: false, landing: crew.maroon === 'yadua' ? 'Sand Triangle' : 'Monuriki east beach', how: 'beach', from: c, to: c, end: c, who: 'Everyone', many: true, event: null, opening: true };
    g.groups = groupsOf(list); trips = trips.filter(x => !x.opening); trips.push(g);
    renderPanel(); say('Everyone is on the beach. Send them to camp from Tribes: tick the tribes, Move, Camp.');
  }
  let startOpen = false;
  /* THE STARTING GEAR COMES IN A CRATE (Tom, 2026-12-04: "Maybe the crate is where the gear that we give them at the beginning
     goes"; "If you add more items, it would just add more crates"; a container does not go in a container, so the sack of rice
     stands next to it; and crates placed by the game never touch: "at least one block" between them). What is ticked in Tribes
     start with is found in crates at each camp, four things to a crate, clear of where the tribe will stand. Rice ticked is a
     full sack, 18. Returns how many things were given (tests). */
  /* A WELL AT EVERY CAMP (Tom, 2026-12-04: "A well, and a canteen that fills at it"). Where the wells really are on the set is
     still to be researched, so for now Begin puts one at each camp that has none near, on clear ground a little way off
     from where the tribe stands (Claude's placing). The host can move it, remove it, or put more out from Items. */
  /* A FLINT ROCK AT EVERY TRIBE'S CAMP (Tom, 2026-12-07: "each camp is supposed to have one flint rock that randomly spawns"). Begin lays
     the first, anywhere inside the camp's bounds; the game lays the next each time one is spent (data.js, THE FLINT ROCK). */
  function campFlints() {
    const S = crew.season; crew.flints = {}; crew.flintSalt = Date.now();   /* a new place each time they are laid (Tom, 2026-12-09) */ crew.ground = (crew.ground || []).filter(g => g.item !== 'flintrock'); if (!G || !G.survivorFlintSpot) return 0; let n = 0;
    S.tribes.forEach((tr, ti) => { if (!S.cast.some(c => c.tribe === ti)) return; const b = G.islandBeach && G.islandBeach(tr.camp), camp = b && G.survivorCampOf(b.x, b.y); if (!camp || crew.flints[camp] != null) return;
      const at = G.survivorFlintSpot(camp, 0, crew.flintSalt); if (!at) return; crew.flints[camp] = 0; crew.ground.push({ map: 'world', x: at.x, y: at.y, item: 'flintrock', by: 'ISLAND', flint: camp }); n++; });   // the island's, as every one after it (data.js, flintAgain)
    return n;
  }
  function campWells() {
    const S = crew.season; let n = 0;
    S.tribes.forEach((tr, ti) => { const size = S.cast.filter(c => c.tribe === ti).length, b = G.islandBeach && G.islandBeach(tr.camp); if (!size || !b) return;
      /* THE WELL STANDS AT THE END OF ITS TRAIL (Tom, 2026-12-07: world.js, THE WELL TRAIL). Begin puts it there, and moves there a well an
         earlier Begin left by the beach. A camp the land gave no trail to keeps the old spot at the edge of camp. */
      const end = G.islandWell && G.islandWell(tr.camp), near = c => c.kind === 'well' && c.fixed && c.map === 'world' && Math.max(Math.abs(c.x - b.x), Math.abs(c.y - b.y)) <= 110;
      if (end) { const old = crew.things.find(near); if (old) { if (old.x !== end.x || old.y !== end.y) { old.x = end.x; old.y = end.y; n++; } return; }
        crew.things.push({ id: 't' + Date.now().toString(36) + 'w' + ti, map: 'world', x: end.x, y: end.y, kind: 'well', holds: null, need: 1, found: null, fixed: true }); n++; return; }
      if (crew.things.some(c => c.kind === 'well' && c.map === 'world' && Math.max(Math.abs(c.x - b.x), Math.abs(c.y - b.y)) <= 20)) return;
      const spots = campSpots(tr.camp, size + 16).slice(size + 8).filter(at => !thingAt('world', at.x, at.y)), at = spots[spots.length - 1]; if (!at) return;
      crew.things.push({ id: 't' + Date.now().toString(36) + 'w' + ti, map: 'world', x: at.x, y: at.y, kind: 'well', holds: null, need: 1, found: null, fixed: true }); n++; });
    return n;
  }
  function startItems() {
    const S = crew.season, ids = (S.rules.startItems || []).filter(id => HOLDS.some(q => q[0] === id)); if (!ids.length) return 0;
    const DEF = (G && G.SURVIVOR_BOXES) || { crate: { cap: [4, 1] }, sack: { cap: [1, 18] } }, sacked = ids.filter(id => (G.SURVIVOR_NEEDS_BOX || {})[id]), gear = ids.filter(id => !sacked.includes(id)), per = DEF.crate.cap[0];
    const crates = []; for (let k = 0; k < gear.length; k += per) crates.push(gear.slice(k, k + per));
    let n = 0, seq = 0; const id0 = () => 't' + Date.now().toString(36) + (seq++) + Math.floor(Math.random() * 99);
    S.tribes.forEach((tr, ti) => { const size = S.cast.filter(c => c.tribe === ti).length; if (!size) return;
      const spots = campSpots(tr.camp, size + 2 + crates.length + sacked.length + 6).slice(size + 2).filter(at => !thingAt('world', at.x, at.y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === at.x && g.y === at.y));   // campSpots keeps a block between any two: so no two crates touch
      crates.forEach(list => { const at = spots.shift(); if (!at) return; crew.things.push({ id: id0(), map: 'world', x: at.x, y: at.y, kind: 'crate', holds: null, need: 1, found: null, cap: DEF.crate.cap.slice(), slots: list.map(id => [id, 1]), start: ti }); n += list.length; });
      sacked.forEach(id => { const at = spots.shift(); if (!at) return; crew.things.push({ id: id0(), map: 'world', x: at.x, y: at.y, kind: 'sack', holds: null, need: 1, found: null, cap: DEF.sack.cap.slice(), slots: [[id, DEF.sack.cap[1]]], start: ti }); n++; }); });
    return n;
  }
  function begin() {
    const S = crew.season; if (!S.cast.length) return;               // nobody to begin with (the button is grey)
    S.begun = true; S.begunAt = Date.now(); S.sizes = S.tribes.map((t, i) => S.cast.filter(c => c.tribe === i).length);   /* how many live at each camp, for good: food is per player (Tom, 2026-12-09) */ admin = false; crew.palms = {}; crew.pines = {}; crew.rocks = {}; crew.bamboo = {}; crew.sticks = {}; crew.stones = {}; crew.vau = {}; crew.shoals = {}; S.cast.forEach(c => { delete c.out; delete c.gone; delete c.bot; });   // a new season: nobody is voted out   // a new season: every palm is whole again, every rock unturned
    document.body.classList.remove('menu'); tab = 'live'; if (!S.cast.some(c => c.id === S.me)) S.me = (S.cast.find(c => c.cpu === false) || S.cast[0]).id;   // this device's player: the first real one, if there is one
    if (!crew.schedule && SCH) { if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }); crew.schedule = SCH.build(Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length })); }
    /* on a phone the panel drops out of the way: the map is the news */
    S.cast.forEach(c => { c.unplaced = true; }); hostCmd({ cmd: 'free' });   // before the people are made, so the player's own screen hears it is waiting; and let go of anything still holding it
    setupPeople(); sendJoin(); fillMe(); follow = null; if (sheetOn()) { setSheet(0); resize(); } setMode('island'); const ps = people.filter(p => p.seen || p.home), xs = ps.map(p => (p.home || p).x), ys = ps.map(p => (p.home || p).y);
    trips = []; docks = []; moored = {}; opening = null; dropHost();
    /* NOBODY ON THE MAP YET (Tom, 2026-12-03: "when you begin, don't drop the players into their tribe yet ... the whole map would be blank ... fire off the animation and then everybody gets gathered at Monuriki and then from there you send everyone to their camps") */
    people.forEach(p => { if (p.cast) { p.away = true; p.hold = true; p.route = null; } });
    void xs; void ys; fitAll();
    campWells(); campFlints(); const put = startItems();
    save(); say('The season has begun. Nobody is on the set yet: play The opening in Events to bring them in.' + (put ? ' ' + put + ' starting items are at the camps.' : ''));
  }
  /* RESET EVERYTHING (Tom, 2026-12-02: "i need a way to hard reset the game to total reset. mat and all everything to nothing ...
     makes me mad ending a game and pressing clear all and then looking and still seeing a bunch of crap everywhere"). Every
     placed thing, every fire, the palms and rocks, and on every player: what they carry, what they left lying, their mat and
     their backpack. The season ends. Kept: the season's setup (rules, cast, tribes, schedule), so the next one starts quick. */

  /* THE SCORE (Tom, 2026-12-03: "i want the host to be able to see the score break down as it goes for each category and
     where each point comes form as it comes. and a running total ... for each tribe side by side"). One column a tribe:
     its running total, then each category with its points so far and what it is earning an hour now. Under them, the feed:
     every whole point as it lands, and every change in what something earns, newest first.
     Where points come from today: FOOD is each real player's food score (from the game, his belly); FIRE is each fire's
     score, and a fire belongs to the tribe whose camp it is in (the nearest camp, within 40 tiles). CAMP is the points ladder
     for what stands built in the tribe's camp (2026-12-07). SLEEP is decided but not built, so it shows as such. */
  const FEED_KEY = 'survivor-score-feed-v1', CATS3 = [['food', '🍞', 'Food'], ['water', '💧', 'Water'], ['fire', '🔥', 'Fire'], ['camp', '🛖', 'Camp'], ['sleep', '🛌', 'Sleep']];
  let scoreFeed = (() => { try { return JSON.parse(localStorage.getItem(FEED_KEY)) || []; } catch (e) { return []; } })(), scoreSeen = {}, scoreSeeded = false;
  function fireTribe(c) {                                        // the tribe whose camp this fire is in, if any
    const S = crew.season; if (!S || !S.tribes || c.map !== 'world') return null; let best = null, bd = 41;
    S.tribes.forEach(tr => { const b = G.islandBeach && G.islandBeach(tr.camp); if (!b) return; const d = Math.max(Math.abs(b.x - c.x), Math.abs(b.y - c.y)); if (d < bd) { bd = d; best = tr; } });
    return best;
  }
  /* what each tribe's fires have paid: one ledger a tribe (season.firePaid), brought up to now by adding, stretch by stretch, the points of
     whichever of its fires stood highest. A season from before this rule starts its ledger at what its fires had earned, so no total drops. */
  function firePaid(now) {
    const S = crew.season, SF = G && G.survivorFire, FR = (G && G.SURVIVOR_FIRE) || { pts: [0, 1, 2, 3], hours: 8 }, H = 3600000; if (!S || !SF) return {};
    const L = S.firePaid = S.firePaid || {}, by = {};
    crew.things.forEach(c => { if (!isCamp(c.kind) || c.map !== 'world') return; const tr = fireTribe(c); if (tr) (by[tr.name] = by[tr.name] || []).push(c); });
    const untilAt = (c, t) => (c.since != null && t < c.since) ? (c.until0 || 0) : (c.until || 0);
    const lvl = (c, t) => { const h = (untilAt(c, t) - t) / H; return h <= 0 ? 0 : h > FR.hours * 2 / 3 ? 3 : h > FR.hours / 3 ? 2 : 1; };
    Object.keys(by).forEach(n => { const fs = by[n]; if (!L[n]) { L[n] = { v: fs.reduce((a, c) => a + SF.score(c, now), 0), t: now }; return; }
      const q = L[n]; if (now <= q.t) return; const cuts = [q.t, now];
      fs.forEach(c => { if (c.since > q.t && c.since < now) cuts.push(c.since); [c.until || 0, c.until0 || 0].forEach(u => [0, 1, 2].forEach(k => { const t = u - k * FR.hours * H / 3; if (t > q.t && t < now) cuts.push(t); })); });
      cuts.sort((a, b) => a - b); for (let i = 1; i < cuts.length; i++) { const mid = (cuts[i - 1] + cuts[i]) / 2, top = Math.max(0, ...fs.map(c => lvl(c, mid))); q.v += (FR.pts[top] || 0) * (cuts[i] - cuts[i - 1]) / H; }
      q.t = now; });
    return L;
  }
  function scoreSources() {                                      // every thing earning points now: { key, tribe, cat, what, v (so far), rate (an hour) }
    const out = [], now = Date.now(), SF = G.survivorFire, FR = G.SURVIVOR_FIRE || { pts: [0, 1, 2, 3] };
    /* ONE FIRE PAYS A TRIBE (Tom, 2026-12-08, by voice: "it doesn't matter how many fires you put down, you only get points for one"; paying
       every lit fire "is a way of farming. We put controls like that in so that people can't farm"; "one fire be the fire that they keep as
       like their peak fire, and then the other ones could be ... their other little fires for whatever else they want"). The one at the
       highest level pays, moment by moment (firePaid). A fire away from any camp pays nobody, as before. */
    const paid = firePaid(now), seen = {};
    crew.things.forEach(c => { if (!isCamp(c.kind)) return; const lvl = SF ? SF.level(c, now) : 0, tr = fireTribe(c);
      if (!tr) { out.push({ key: 'fire:' + c.id, tribe: null, cat: 'fire', what: 'Fire away from camp fire', v: SF ? SF.score(c, now) : (c.score || 0), rate: FR.pts[lvl] || 0, lvl }); return; }
      const q = seen[tr.name]; if (q) { if (lvl > q.lvl) { q.lvl = lvl; q.rate = FR.pts[lvl] || 0; } q.fires++; return; }
      out.push(seen[tr.name] = { key: 'fire:' + tr.name, tribe: tr, cat: 'fire', what: cap((SEA.CAMPS.find(k => k[0] === tr.camp) || [0, 'camp'])[1]) + ' fire', v: (paid[tr.name] || { v: 0 }).v, rate: FR.pts[lvl] || 0, lvl, fires: 1 }); });
    people.forEach(p => { if (!p.real || p.fed == null) return; out.push({ key: 'food:' + p.who, tribe: p.tribe || null, cat: 'food', what: p.who, v: p.fed || 0, rate: p.belly || 0 }); });
    people.forEach(p => { if (!(p.real || isBot(p)) || !p.cast || !p.cast.sleep) return; const night = SCH && SCH.island(crew.season, now).night; out.push({ key: 'sleep:' + p.who, tribe: p.tribe || null, cat: 'sleep', what: p.who, v: p.cast.sleep.v || 0, rate: night && asleep(p) ? sleepRate(p) : 0 }); if (p.cast.sit) out.push({ key: 'sit:' + p.who, tribe: p.tribe || null, cat: 'sleep', what: p.who + ' in a chair', v: p.cast.sit.v || 0, rate: !night && sitting(p) ? SLEEP.chair / GK() : 0 }); });   // sleep: what they have slept, and the rate while they sleep now
    people.forEach(p => { if (!p.real || p.drank == null) return; out.push({ key: 'water:' + p.who, tribe: p.tribe || null, cat: 'water', what: p.who, v: p.drank || 0, rate: ((G.SURVIVOR_THIRST || { pts: [0, .1, .2, .3] }).pts[p.thirst || 0]) || 0 }); });   // thirst pays a little, by its level (Tom, 2026-12-04)
    /* CAMP: WHAT A TRIBE HAS BUILT (Tom, 2026-12-07: the points ladder, data.js BUILDS.pts). One of each kind standing inside the
       tribe's own camp counts, at its rung; more of a kind adds nothing. Flat points, not a rate: they are in the total for as
       long as the thing stands there. A trail torch counts planted, lit or not, not in somebody's hands. */
    { const BL = G.SURVIVOR_BUILDS || {}, S = crew.season, campOf = tr => { const b = G.islandBeach && G.islandBeach(tr.camp); return b && G.survivorCampOf ? G.survivorCampOf(b.x, b.y) : null; };
      ((S && S.tribes) || []).forEach(tr => { const camp = campOf(tr); if (!camp) return; const here = o => o.map === 'world' && G.survivorCampOf(o.x, o.y) === camp, got = {};
        crew.things.forEach(c => { if (BL[c.kind] && BL[c.kind].pts && here(c)) got[c.kind] = 1; });
        (crew.ground || []).forEach(g => { if ((g.item === 'ttorch' || g.item === 'ttorch_l') && here(g)) got.ttorch = 1; });
        Object.keys(got).forEach(k => out.push({ key: 'camp:' + tr.name + ':' + k, tribe: tr, cat: 'camp', what: cap(BL[k].name.toLowerCase()), v: BL[k].pts, rate: 0 })); }); }
    if (botsMode() !== 'off') people.forEach(p => { if (!isBot(p) || !p.cast.bot || onLeave(p)) return; const B = botBelly(p.cast, now); out.push({ key: 'food:' + p.who, tribe: p.tribe || null, cat: 'food', what: p.who, v: B.fed || 0, rate: stepOfV(B.v) }); const W = botThirst(p.cast, now); out.push({ key: 'water:' + p.who, tribe: p.tribe || null, cat: 'water', what: p.who, v: Math.round(W.fed * 100) / 100, rate: ((G.SURVIVOR_THIRST || { pts: [0, .1, .2, .3] }).pts[lvlOfW(W.v)]) || 0 }); });   // the computer players eat by the same belly (Tom, 2026-12-04)
    return out;
  }
  /* SLEEP (Tom, 2026-12-03: "Log off on your mat at night, in a chair by day"; "the night itself is the cap"; "Bare ground gives you no
     benefit for sleeping"). Paid here, on the host's page, because a sleeper's own game is closed. Asleep: the game left (no word
     from it for GRACE), lying on your own mat, at night by the island clock, not on leave or on a trip. Paid on the hours of night
     since it was last counted, so a page opened later catches up. A mat alone is the bottom rung of the ladder (RULES: 0.25 an hour);
     the pillow, the shelter and the tarp are the rungs still to come. */
  const SLEEP = window.SURVIVOR_CATALOG.TUNE.sleep;   // the chair by day: "a chair should equal what a base mat does" (Tom, 2026-12-03), rain or shine
  const onOwnMat = p => !!(p.matAt && p.matAt.map === (p.map || 'world') && p.matAt.x === p.x && p.matAt.y === p.y);
  const sleepRate = p => onOwnMat(p) ? SLEEP.mat / GK() : 0;   // (points are paid by the game hour)
  const outOfGame = p => isBot(p) ? !!(p.cast.bot && p.cast.bot.off) : !!p.real && Date.now() - (lastAlive[p.who] || 0) > GRACE;   // a computer player is out of the game when it has logged off
  const asleep = p => !!(p.cast && outOfGame(p) && !onLeave(p) && !p.away && !tripOf(p) && sleepRate(p) > 0);
  /* IN A CHAIR BY DAY: the same, by day and in a chair of the camp's ("It pays on its own, not out of sleep's"). */
  const inChair = p => !!(p.chair && p.chair.x === p.x && p.chair.y === p.y && crew.things.some(c => (c.kind === 'chair' || c.kind === 'bench') && c.map === p.chair.map && c.x === p.x && c.y === p.y));
  const benchMate = p => { const c = crew.things.find(q => q.kind === 'bench' && q.map === 'world' && q.x === p.x && q.y === p.y); if (!c) return null; const o = crew.things.find(q => q.kind === 'bench' && q !== c && (q.of === c.id || c.of === q.id)); return (o && people.find(q => q !== p && q.x === o.x && q.y === o.y && sitting(q))) || null; };   // who sits in the other seat of the bench
  const sitting = p => !!(p.cast && outOfGame(p) && !onLeave(p) && !p.away && !tripOf(p) && inChair(p));
  function sleepTick() {
    const S = crew.season; if (!S || !S.begun || !SCH || !SCH.islandNight) return; const now = Date.now(); let any = false;
    people.forEach(p => { if (!p.cast || !(p.real || (isBot(p) && botsMode() !== 'off'))) return; if (isBot(p) && p.cast.bot && p.cast.bot.matAt) p.matAt = p.cast.bot.matAt; const z = p.cast.sleep || (p.cast.sleep = { v: 0, t: now }), d = p.cast.sit || (p.cast.sit = { v: 0, t: now });
      if (asleep(p)) { const h = SCH.islandNight(S, z.t, now); if (h > 0) { z.v += sleepRate(p) * h; any = true; } }
      if (sitting(p)) { const h = (now - d.t) / 3600000 - SCH.islandNight(S, d.t, now); if (h > 0) { d.v += SLEEP.chair * h / GK(); any = true; } }
      /* TWO ON A BENCH (Tom, 2026-12-04: "you both can get a little boost to your score"; capped, so pairs cannot "roll over everybody by
         sitting in a chair with somebody for too long"). With both seats filled each earns SLEEP.pair an hour, not the chair's rate, for
         at most SLEEP.pairHours a day. */
      if (sitting(p) && benchMate(p)) { const h = ((now - d.t) / 3600000 - SCH.islandNight(S, d.t, now)) / GK(), day = dayKey(); if (d.pairDay !== day) { d.pairDay = day; d.pairH = 0; }
        const hp = Math.min(h, SLEEP.pairHours - d.pairH); if (hp > 0) { d.v += (SLEEP.pair - SLEEP.chair) * hp; d.pairH += hp; any = true; } }
      z.t = now; d.t = now; });
    const sat = people.filter(p => p.chair && inChair(p)).map(p => ({ who: p.who, x: p.x, y: p.y })), was = JSON.stringify(crew.sitting || []);
    if (JSON.stringify(sat) !== was) { crew.sitting = sat; any = true; }   // who is in which chair: one to a chair (data.js, chairSit)
    if (any) quiet();
  }
  const LVLWORD = ['out', 'low', 'medium', 'high'];
  function scoreTick() {                                         // note each whole point as it lands, and each change in what a thing earns
    if (!crew.season || !crew.season.begun) return; sleepTick(); const add = [];
    scoreSources().forEach(q => { const was = scoreSeen[q.key]; scoreSeen[q.key] = { v: q.v, rate: q.rate };
      if (!was && q.cat === 'camp') { if (scoreSeeded) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: 'camp', what: q.what + ' built', pts: q.v }); return; }   // a new kind of thing stands at camp: its points, once
      if (!was) { if (scoreSeeded && q.rate) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.cat === 'fire' ? q.what + ' lit, ' + LVLWORD[q.lvl] + ': ' + q.rate + ' an hour' : q.what + ' earns ' + q.rate + ' an hour', pts: 0, note: 1 }); return; }   // new since the page opened
      const gain = Math.floor(q.v) - Math.floor(was.v); if (gain > 0) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.what, pts: gain });
      else if (q.v < was.v - 0.05) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.what + ': score set to zero', pts: 0 });
      if (q.rate !== was.rate) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.cat === 'fire' ? q.what + ' went ' + LVLWORD[q.lvl] + ': ' + q.rate + ' an hour' : q.what + ' now earns ' + q.rate + ' an hour', pts: 0, note: 1 }); });
    scoreSeeded = true; if (!add.length) return; scoreFeed = add.reverse().concat(scoreFeed).slice(0, 60); try { localStorage.setItem(FEED_KEY, JSON.stringify(scoreFeed)); } catch (e) { /* fine */ }
  }
  const nice = v => (Math.round(v * 10) / 10).toFixed(1);
  function renderScore() {
    const el = $('#tab-score'); if (!el) return; const S = crew.season; el.innerHTML = '';
    if (!S || !S.begun || !S.tribes || !S.tribes.length) { el.appendChild(make('p', 'hint', 'The score shows here once a season has begun: each tribe side by side, by category, with every point as it lands.')); return; }
    /* SCORE AS FRAMES (Tom, 2026-12-03: "including the score tab ... a universal looking system"): one frame a tribe. Its head
       never moves: name, running total, what it earns an hour. Its body scrolls: each category, then that tribe's points as
       they come. */
    el.classList.add('colmode');
    const src = scoreSources(), grid = make('div', 'thirds scorecols'); grid.style.gridTemplateColumns = 'repeat(' + S.tribes.length + ', minmax(0, 1fr))';
    S.tribes.forEach((tr, ti) => {
      const mine = src.filter(q => q.tribe === tr), col = make('div', 'c3 scol'); col.style.borderTop = '3px solid ' + G.PAL[tr.color];
      const tot = mine.reduce((a, q) => a + q.v, 0), rate = mine.reduce((a, q) => a + q.rate, 0);
      col.appendChild(make('div', 'ch shead', '<div class="sname"><i style="background:' + G.PAL[tr.color] + '"></i>' + esc(tr.name) + '</div><div class="stot">' + nice(tot) + '</div><div class="srate">+' + rate + ' an hour</div>'));
      CATS3.forEach(([k, ic, word]) => { const m = mine.filter(q => q.cat === k), v = m.reduce((a, q) => a + q.v, 0), r = m.reduce((a, q) => a + q.rate, 0);
        col.appendChild(make('div', 'srow', '<span>' + ic + ' ' + word + '</span><b>' + nice(v) + '</b><small>' + (k === 'camp' ? m.length + (m.length === 1 ? ' kind' : ' kinds') : '+' + r + '/h') + '</small>')); });
      if (!ti) { const loose = src.filter(q => !q.tribe && q.v > 0); if (loose.length) col.appendChild(make('p', 'hint', 'No tribe: ' + loose.map(q => esc(q.what) + ' ' + nice(q.v)).join(', '))); }
      col.appendChild(make('div', 'sfh', 'As it comes'));
      const f = scoreFeed.filter(e => e.tribe === tr.name).slice(0, 40);
      if (!f.length) col.appendChild(make('p', 'hint', 'Nothing yet.'));
      f.forEach(e => { const ic = (CATS3.find(c => c[0] === e.cat) || [0, ''])[1], hm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        col.appendChild(make('div', 'sf' + (e.note ? ' note' : ''), '<span class="w">' + ic + ' ' + esc(e.what) + '</span>' + (e.pts ? '<b>+' + e.pts + '</b>' : '') + '<small>' + hm + '</small>')); });
      framed(col, 'score:' + tr.name); grid.appendChild(col);
    });
    el.appendChild(grid);
  }
  /* CLEAR BOARD (Tom, 2026-12-03: "clearing a board would only make sense to me if ... something gets so messed up. You just need to
     reset the whole board back to zero, but you don't want to end the season or send everyone out ... And you don't want to have
     to do it manually by tapping each item and pressing delete"; "I think it would just reset everything to 0"). Every placed and
     hidden thing, every fire, palm and rock, what lies about, every mat and backpack, and the scores go back to zero. The season,
     the cast, the tribes and where everyone stands carry on, and nothing is deleted from the device. Ending a season is the other
     thing: it freezes everything where it is. */
  function resetAll() {
    crew.things = crew.things.filter(c => c.fixed); crew.palms = {}; crew.pines = {}; crew.rocks = {}; crew.bamboo = {}; crew.sticks = {}; crew.stones = {}; crew.vau = {}; crew.shoals = {};   // the wells Begin put at the camps are part of the set, not of the board: they stay
    const S = crew.season; if (S) S.packs = {};
    crew.ground = []; crew.mats = {}; crew.packs = {};
    /* THE COMPUTER PLAYERS' PACKS TOO (Tom, 2026-12-09: "Clearing the board should be clearing the flint rock"). A flint rock one of them had
       picked up stayed in its pack through Clear board, with the pole, net and twine it had made; and its mat was still counted as laid. */
    if (S) (S.cast || []).forEach(c => { if (c.bot) { c.bot.pack = {}; delete c.bot.matAt; delete c.bot.torches; } });
    people.forEach(p => { p.tools = {}; });
    if (S && S.begun) campFlints();                              // each camp's flint rock is part of the set too: a fresh one is laid
    scoreFeed.length = 0; scoreSeen = {}; try { localStorage.removeItem(FEED_KEY); } catch (e) { /* fine */ }
    people.forEach(p => { p.matAt = null; p.packAt = null; p.has = []; delete p.torch; });
    sel = null; save(); made.clear(); cache.clear();
    if (chan) chan.postMessage({ t: 'reset', crew });
    renderCard(); renderPanel(); say('The board is clear. The season carries on.');
  }

  let resetting = false;
  /* NOTHING TO RESET (Tom, 2026-12-03: "if the game is already reset, the reset everything button should just be grayed out") */
  const isClean = () => { const S = crew.season; return !crew.things.some(c => !c.fixed) && !(crew.ground || []).some(g => g.item !== 'flintrock') && !Object.keys(crew.mats || {}).length && !Object.keys(crew.packs || {}).length && !(S && Object.keys(S.packs || {}).length) && !scoreFeed.length && !Object.keys(crew.palms || {}).length && !Object.keys(crew.rocks || {}).length; };
  /* CLEAR BOARD: ONE BUTTON, THEN OK (Tom, 2026-12-07: "I want the clear board button to just be one button and you press it and then just
     a confirmation OK"; "The password is overkill ... Just an extra button as safety is good enough"; "I just want the button to change").
     The password box is gone. The first tap turns the button to OK?; a second tap within a few seconds clears; otherwise it turns back.
     Grey when there is nothing to clear. (Replaces the HOST password of 3 December.) */
  let clearArmed = 0;
  function clearRow() {
    const clean = isClean(), row = make('div', 'row pwrow'), armed = clearArmed > Date.now(), z = make('button', 'btn warn', armed ? 'OK?' : 'Clear board');
    z.type = 'button'; z.id = 'resetall'; z.disabled = clean; z.style.cssText = 'min-height:52px;padding:0 14px;white-space:nowrap';
    z.addEventListener('click', () => { if (isClean()) return; if (clearArmed > Date.now()) { clearArmed = 0; resetAll(); return; } clearArmed = Date.now() + 4000; renderPanel(); setTimeout(() => { if (clearArmed && clearArmed <= Date.now()) { clearArmed = 0; renderPanel(); } }, 4100); });
    row.style.cssText = 'display:flex;gap:8px;align-items:stretch;margin:0'; row.appendChild(z); return row;
  }
  function endSeason() { const S = crew.season; clearMoves(); S.begun = false; S.me = null; ending = false; admin = true; tab = 'cast'; sendJoin(); setupPeople(); fillMe(); sel = null; follow = null; save(); say('The season is over. Set up the next one.'); }
  function fillMe() {                                            // the Player side: which cast member the game on this page is
    const m = $('#me'); if (!m) return; const S = crew.season; m.hidden = !S.begun; m.innerHTML = '';
    { const o = make('option'); o.value = 'host'; o.textContent = 'HOST (you)'; m.appendChild(o); m.hidden = true; }   // NO CASTAWAY VIEWS (Tom, 2026-12-03: "I don't need to see any sort of just limited square of a player. All I really need to see of them is just what they're up to"): the box is gone; the castaway seat is only a test hook (CREWVIEW.setSeat)
    S.cast.forEach(c => { const o = make('option'); o.value = c.id; o.textContent = c.name + ' \u00b7 ' + S.tribes[c.tribe].name; m.appendChild(o); }); m.value = hostSeat() || !S.begun ? 'host' : (S.me || 'host');
  }
  let tabsAt = 0;                                                // how far along the row of kinds was scrolled, kept across a redraw
  function renderSeason() {
    const el = $('#tab-cast'), S = crew.season, was = el.querySelector(':scope > .setbody'), wasAt = was ? was.scrollTop : 0; el.innerHTML = ''; el.classList.remove('footed');
    if (inRoom()) return renderTribes(el);                         // the control room's Tribes (Tom, 2026-12-03: one card as three)
    if (S.begun) {                                              // Setup, opened from the control room with the gear: adjust, or end
      const top = make('div', 'card'), r = make('div', 'row'); r.appendChild(make('span', 'grow', '<b>Season running</b>')); r.appendChild(make('span', 'tag', 'Simulated on this device')); top.appendChild(r);
      const days = crew.schedule ? crew.schedule.days.length : 0; top.appendChild(make('p', 'hint', S.cast.length + ' players \u00b7 ' + S.tribes.length + ' tribes' + (days ? ' \u00b7 ' + days + ' days' : '')));
      el.appendChild(top);
    }
    /* SETTINGS, CUT AND DRY (Tom, 2026-12-04: "The settings UI needs to have way better look and feel ... categories need to be
       more cut and dry. You have challenges in a round on the same category as length ... take all the games out"; "the schedule
       should be relegated to being extremely basic"; Print it again "is kind of doing nothing"). Four boxes, each one thing:
         1. Rules      what is in this season: the twists, and how many reach the end
         2. Schedule   how many days and between which hours. It lays itself out, and shows what players will see
         3. Camps      what each tribe starts with, and what the computer players do
         4. The opening  which beach
       Then Begin, which stays put at the bottom however far the page is scrolled. Nothing here names a game or says what a
       challenge is for: that is chosen in the Challenge event. Few words: a box's name and its controls say what it is. */
    const num = n => S.begun ? '' : n + '. ';
    el.appendChild(make('h2', '', num(1) + 'Rules'));
    const rc = make('div', 'card'); rc.id = 'set-rules';
    SEA.RULES.forEach(R => {
      if (R.options) { rc.appendChild(line(R.name, segOf(R.options, () => S.rules[R.id], v => { S.rules[R.id] = v; ruleChanged(R); }))); return; }
      const l = make('label', 'sw'), i = make('input'); i.type = 'checkbox'; i.checked = !!S.rules[R.id]; i.addEventListener('change', () => { S.rules[R.id] = i.checked; ruleChanged(R); }); l.appendChild(make('span', '', R.name)); l.appendChild(i); rc.appendChild(l);
    });
    el.appendChild(rc);
    /* 2. THE SCHEDULE lays itself out (Tom: Print it again, "Yes", take it out). It is built the moment there is none, and again
       whenever the days, the hours, the head count or a rule it hangs on changes. While a season runs the days are fixed. */
    if (SCH) {
      el.appendChild(make('h2', '', num(2) + 'Schedule'));
      const sc = make('div', 'card'); sc.id = 'set-sched';
      if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }, crew.schedule ? crew.schedule.set : {});
      const lay = () => { Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length }); delete setup.basic; crew.schedule = SCH.build(setup); openEv = null; quiet(); };
      if (!crew.schedule || (!S.begun && !crew.schedule.edited && (crew.schedule.set.players !== S.cast.length || crew.schedule.days.some(d => d.events.length)))) lay();   // none yet, the cast changed, or an old one with a timetable is still stored
      /* DAYS, AND NOTHING ELSE (Tom, 2026-12-05: "I don't need presets"; "why do you have hours? Hours for what?"; and of the
         line that summed the season up: "I literally said, stop putting so many stupid descriptions everywhere"). */
      if (!S.begun) sc.appendChild(line('Days', stepper(() => setup.days, v => { setup.days = v; lay(); }, 1, 39)));
      else { const d = make('b', '', String(crew.schedule.days.length)); d.id = 'scheddays'; sc.appendChild(line('Days', d)); }
      /* THE ISLAND CLOCK (Tom, 2026-12-03: "let's go seven and five"; "we should be able to shorten the day and night cycle no matter
         what"; the host turning it by hand or the clock doing it, "The scoring should just adapt"). Hours of each, and which it is now:
         pressing the other turns it now. Its own card, under the Schedule heading: the Schedule box is Days and nothing else
         (Tom, 2026-12-05). */
      el.appendChild(sc); const ck = make('div', 'card'); ck.id = 'set-clock'; ck.style.marginTop = '12px';
      const CK = S.clock || (S.clock = {}), hrs = k => CK[k] != null ? CK[k] : SCH.ISLAND[k];
      const dh = stepper(() => hrs('day'), v => { CK.day = v; quiet(); }, 1, 12); dh.id = 'clockday'; ck.appendChild(line('Day hours', dh));
      const nh = stepper(() => hrs('night'), v => { CK.night = v; quiet(); }, 1, 12); nh.id = 'clocknight'; ck.appendChild(line('Night hours', nh));
      /* THE GAME DAY: how many real hours one of the season's days lasts (the slinky). Set before the season begins; the pages read it as they open. */
      { const gd = make('input', 'camp'); gd.type = 'number'; gd.min = '1'; gd.max = '336'; gd.step = '1'; gd.id = 'gameday'; gd.value = CK.gameDay > 0 ? CK.gameDay : 24; gd.disabled = !!S.begun; gd.style.width = '5em';
        gd.addEventListener('change', () => { const v = Math.max(1, Math.min(336, Math.round(+gd.value || 24))); if (v === 24) delete CK.gameDay; else CK.gameDay = v; save(); location.reload(); }); ck.appendChild(line('A game day, real hours', gd)); }
      if (S.begun) { const sg = segOf([['day', '☀ Day'], ['night', '☾ Night']], () => SCH.island(S, Date.now()).night ? 'night' : 'day', v => { SCH.islandTurn(S, v, Date.now()); save(); }); sg.id = 'clocknow'; ck.appendChild(line('Now', sg)); }
      el.appendChild(ck);
    }
    /* 3. CAMPS: what is on the ground at each camp when a season begins, and what the pretend players do */
    el.appendChild(make('h2', '', num(3) + 'Camps'));
    const cc = make('div', 'card'); cc.id = 'set-camps';
    /* ITEMS TRIBES START WITH (Tom, 2026-12-04: "items that tribes start with, and then the host could pick anything"; and
       "Better item filter for adding"). What is picked shows as chips: tap one to take it off. Add opens the catalogue under
       it: a row of kinds to filter by, and every item of that kind as a chip to tap on or off. */
    { const have = S.rules.startItems = (S.rules.startItems || []).filter(id => HOLDS.some(q => q[0] === id));
      const tgl = id => { const k = have.indexOf(id); if (k < 0) have.push(id); else have.splice(k, 1); save(); };
      const b = make('button', 'btn small' + (startOpen ? '' : ' quiet'), startOpen ? 'Done' : 'Add'); b.type = 'button'; b.id = 'startpick'; b.addEventListener('click', () => { startOpen = !startOpen; renderPanel(); }); cc.appendChild(line('Tribes start with', b));
      const mine = make('div', 'chips'); mine.id = 'startsum'; if (!have.length) mine.appendChild(make('span', 'tag', 'Nothing'));
      have.forEach(id => { const c = make('button', 'pick on', esc(typeName({ type: id })) + ' <i>×</i>'); c.type = 'button'; c.setAttribute('data-have', id); c.addEventListener('click', () => tgl(id)); mine.appendChild(c); }); cc.appendChild(mine);
      /* KINDS AND THINGS LOOK DIFFERENT (Tom, 2026-12-05: "There needs to be delineation between the categories and the items in
         those categories"). The kinds are a row of tabs along the top of a box; the things are chips inside it, each kind
         under its own small heading. */
      /* PICTURES, AND THE TABS STAY PUT (Tom, 2026-12-05: "Having the icons, the actual icons, and their name under them would be
         better. Make it visual"; "when you scroll all the way to the right and touch materials, it jumps the whole bar to the
         beginning"). Each thing is a tile: its picture, its name under it. The row of kinds keeps its place when one is
         touched (the page is redrawn, so where it was scrolled to is remembered and put back). */
      if (startOpen) { const box = make('div', 'pickbox'); box.id = 'startbox';
        /* THE ORDER OF THE PICKER (Tom, 2026-12-06, by voice): a short Usual list first, "gear would be the next logical thing. Gear and
           comfort", then "the raw materials and stuff very very dead last ... like coconuts and fish", "and also things that are
           buildable like furniture and torches". Usual is Claude's list (machete, pot, flint, rice). Nothing is taken out: the
           whole catalogue is still here (All, the last tab). */
        const pick = ids => ids.map(id => HOLDS.find(q => q[0] === id)).filter(Boolean), cat = n => (CATS.find(c => c[0] === n) || [n, []])[1];
        const SC = [['Usual', pick(['machete', 'pot', 'flint', 'rice'])], ['Gear', cat('Gear').filter(q => q[0] !== 'ttorch')], ['Comfort', cat('Comfort')], ['Advantages', cat('Advantages')],
          ['Food, ready to eat', cat('Food, ready to eat')], ['Food', cat('Food')], ['Materials', cat('Materials')], ['Buildable', pick(['ttorch'])]];
        const kinds = SC.map(c => [c[0], c[0]]).concat([['', 'All']]), fl = make('div', 'kindtabs'); fl.id = 'startcats';
        kinds.forEach(([v, name]) => { const t = make('button', startCat === v ? 'on' : '', esc(name)); t.type = 'button'; t.addEventListener('click', () => { startCat = v; tabsAt = fl.scrollLeft; renderPanel(); }); fl.appendChild(t); }); box.appendChild(fl);
        const at = tabsAt; requestAnimationFrame(() => { fl.scrollLeft = at; const on = fl.querySelector('.on'); if (on) { const a = on.offsetLeft, b = a + on.offsetWidth; if (a < fl.scrollLeft) fl.scrollLeft = a - 8; else if (b > fl.scrollLeft + fl.clientWidth) fl.scrollLeft = b - fl.clientWidth + 8; } });
        const grid = make('div', ''); grid.id = 'startgrid';
        SC.forEach(([cat, items]) => { if (startCat ? cat !== startCat : cat === 'Usual') return; grid.appendChild(make('div', 'kindhead', esc(cat))); const row = make('div', 'tiles');
          items.forEach(([id, name]) => { const on = have.includes(id), c = make('button', 'tile' + (on ? ' on' : '')); c.type = 'button'; c.setAttribute('data-start', id); c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.appendChild(icon(id)); c.appendChild(make('span', '', esc(name))); c.addEventListener('click', () => { tabsAt = fl.scrollLeft; tgl(id); }); row.appendChild(c); }); grid.appendChild(row); });
        box.appendChild(grid); cc.appendChild(box); } }
    /* COMPUTER PLAYERS (Tom, 2026-12-04): what the pretend players do by themselves. See COMPUTER PLAYERS, by wander(). */
    el.appendChild(cc);
    /* 4. where the season opens (Tom, 2026-12-03: the marooning beach picked in the setup, Monuriki the default) */
    el.appendChild(make('h2', '', num(4) + 'The opening'));
    const mb = make('div', 'card'); mb.id = 'set-open'; mb.appendChild(segOf([['monuriki-east', 'Monuriki sand point'], ['yadua', 'Yadua sand triangle']], () => crew.maroon || 'monuriki-east', v => { crew.maroon = v; save(); renderPanel(); })); el.appendChild(mb);
    /* THE PINNED ROW (Tom, 2026-12-07: "Can you make the begin season button never move"; "And the clear buttons too"; "two and two"). Before the
       season: Begin (Reshuffle joins it on the left when the shuffle is built). Once begun: Clear board and its password box. If the board
       needs clearing before Begin ("if clear ever is needed, then we can add it"), its row sits above Begin. END THE SEASON is the last thing
       in the list above, since the row is taken (Claude's placing). */
    const foot = make('div', 'setfoot');
    if (S.begun) {                                               // END THE SEASON shares the row (Tom, 2026-12-07: "in the same lower box as clear board and the password. Just share that space, don't change it"; "fit them both equally in there")
      const r = clearRow(), e = make('button', 'btn warn', ending ? 'Tap again to end' : 'End the season'); e.type = 'button'; e.id = 'endseason';
      e.addEventListener('click', () => { if (ending) endSeason(); else { ending = true; renderPanel(); } }); r.insertBefore(e, r.firstChild);
      [...r.children].forEach(c => { c.style.flex = '1 1 0'; c.style.minWidth = '0'; c.style.boxSizing = 'border-box'; c.style.width = 'auto'; c.style.letterSpacing = '0'; c.style.padding = '0 6px'; c.style.whiteSpace = 'normal'; c.style.lineHeight = '1.1'; });
      r.style.display = 'grid'; r.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))'; foot.appendChild(r); }   // in halves (Tom, 2026-12-07: "split it in half, no more thirds")
    else { if (!isClean()) { const r = clearRow(); r.style.marginBottom = '8px'; foot.appendChild(r); }
      const go = make('button', 'btn', 'Begin the season'); go.type = 'button'; go.id = 'begin'; go.style.cssText = 'width:100%;min-height:52px;font-size:17px'; go.disabled = !S.cast.length; go.addEventListener('click', begin); foot.appendChild(go); }   // grey with nobody in the cast: add players first (Players)
    /* THE FOOT NEVER MOVES (Tom, 2026-12-07: "make it so that that little bottom piece doesn't scroll up. Because I can scroll and it
       scrolls up"): the list above scrolls in its own box, and the foot sits outside that box. */
    const body = make('div', 'setbody'); while (el.firstChild) body.appendChild(el.firstChild); el.appendChild(body); el.appendChild(foot); el.classList.add('footed'); body.scrollTop = wasAt;
  }
  let schedOpen = false, startCat = 'Usual';
  /* THE PLAYERS TAB of Settings (Tom, 2026-12-02: "the players should be in a player tab"): the cast and the tribes. Once a
     season is running the head counts are fixed; a tribe's name can still be changed. */
  /* REMOVED (Tom, 2026-12-03: "a player to be on leave but also a player who is disqualified and removed from the game ... take
     them out of the equation altogether"). Leave is for a while; Remove is for good: they leave the cast, every trip and gathering,
     and every list. Their name is kept in the season's record of who was removed. Two taps, so it is never by accident. */
  let removing = null;
  let cpuArmed = 0;                                              // Remove all computer players: armed until then
  function removePlayer(c) {
    const S = crew.season, p = people.find(q => q.cast === c);
    if (p && S.begun) stripPlayer(p.who);                              // out of the game: one rule (2026-12-07)
    if (p) { offGather(p); unTrip(p); const i = people.indexOf(p); if (i >= 0) people.splice(i, 1); Object.keys(cardIn).forEach(k => { if (cardIn[k] === p.who) delete cardIn[k]; }); pickPeople.delete(p.who); }
    /* THEIR TORCH GOES WITH THEM (Tom, 2026-12-04: "No ability to quit ... the host will just remove them"; "getting booted is
       just being booted for any reason, whether it's something bad or something innocuous"). Removed by the host, for whatever
       reason: no snuff and no record on the set (the show does not snuff a quitter's torch). The one they own, wherever it
       lies, is taken out of the world; if they never picked one up, one of the spare torches standing at Tribal goes, so there
       is still one torch a player and no more. A snuffed torch from an earlier vote is somebody else's record and stays. */
    { const g0 = crew.ground || []; let g1 = g0.filter(g => !(LIVE.test(g.item) && g.by === c.name)); crew.things.forEach(t => { if (t.holds && LIVE.test(t.holds.type || '') && t.holds.by === c.name) t.holds = null; });
      crew.ground = g1; const left = S.cast.filter(q => q !== c && !q.out).length; if (torchesInWorld() > left) { const i = crew.ground.findIndex(g => LIVE.test(g.item) && g.by === 'HOST'); if (i >= 0) crew.ground.splice(i, 1); } }
    S.cast = S.cast.filter(q => q !== c); if (S.leave) delete S.leave[c.id]; S.removed = (S.removed || []).concat([{ name: c.name, real: c.real || '', tribe: (S.tribes[c.tribe] || {}).name || '', at: Date.now() }]);
    if (S.me === c.id) S.me = null; save(); sendJoin(); fillMe(); renderPanel(); renderCard();
  }
  /* THE PLAYERS TAB, CUT AND DRY (Tom, 2026-12-04: the Settings "needs to have way better look and feel"; "keep description and
     instruction text to a minimum"). The same look as the Season page.
       - The head counts in one box.
       - Each tribe is a box of its own: its colour, its name and its camp at the top.
       - A player is one short row: their face and their name. Tap the row and it opens: before a season, their names, their
         Discord and which tribe; while one runs, Leave and Remove. One row is open at a time, so the page stays short.
       - Remove still takes two taps.
     Tap a face to change the look, as before. */
  let openPlayer = null;
  function renderRoster() {
    const el = $('#tab-roster'); el.innerHTML = ''; const S = crew.season;
    /* A TRIBE IS SIX SLOTS (Tom, 2026-12-05: "it's just ... assigning players to the slots, six slots max, and if anything, it should
       just be a little plus button to add a player"; nobody is moved between tribes here: "you would just use the swap event").
       Before the season: how many tribes, and in each tribe its players, a + while a slot is free, and Remove on a player. */
    if (!S.begun) {
      const cc = make('div', 'card'); cc.id = 'set-cast';
      cc.appendChild(line('Tribes', stepper(() => S.tribes.length, v => { SEA.resize(S, S.cast.length, v); quiet(); }, 2, 4)));
      el.appendChild(cc);
    }
    /* THE COMPUTER PLAYERS LIVE HERE NOW (Tom, 2026-12-07: "ripped it out and transplanted it over to the players tab"). How they eat is
       one switch for all of them; each tribe has a button that tops it up to six with them; and each one opens to its own dials. */
    { const cb = make('div', 'card'); cb.id = 'set-bots'; const sg = segOf([['island', 'Use the island'], ['free', 'Eat for free'], ['off', 'Off']], () => botsMode(), v => { S.rules.bots = v; save(); }); sg.id = 'botsmode'; const f = make('div', 'field'); f.appendChild(make('span', '', 'Computer players')); f.appendChild(sg); cb.appendChild(f);
      /* REMOVE ALL COMPUTER PLAYERS (Tom, 2026-12-07, 21:59 call: "there needs to be a way to remove all players that are computer
         players"). One button; a tap turns it to OK? for 4 seconds, as Clear board does; OK? takes every one of them out (in a season,
         the way Remove takes a player out: their torch and their things go with them). */
      const bots0 = S.cast.filter(c => c.cpu);
      if (bots0.length) { const armed = cpuArmed > Date.now(), z = make('button', 'btn small ' + (armed ? 'warn' : 'quiet'), armed ? 'OK?' : 'Remove all computer players'); z.type = 'button'; z.id = 'rmbots';
        z.addEventListener('click', () => { if (cpuArmed <= Date.now()) { cpuArmed = Date.now() + 4000; renderPanel(); setTimeout(() => { if (cpuArmed && cpuArmed <= Date.now()) { cpuArmed = 0; renderPanel(); } }, 4100); return; }
          cpuArmed = 0; openPlayer = null; S.cast.filter(c => c.cpu).forEach(c => { if (S.begun) removePlayer(c); else SEA.drop(S, c.id); }); quiet(); save(); renderPanel(); });
        cb.appendChild(z); }
      el.appendChild(cb); }
    S.tribes.forEach((tr, ti) => {
      const box = make('div', 'card tribebox'); box.setAttribute('data-tribebox', ti);
      const head = make('div', 'row thd'); head.appendChild(dot(tr.color));
      head.appendChild(typed(tr.name, 'Tribe name', v => { tr.name = v.toUpperCase().slice(0, 10); renamed(); }, 'tname'));
      if (!S.begun) { const cs = make('select', 'camp'); SEA.CAMPS.forEach(c => { const o = make('option'); o.value = c[0]; o.textContent = c[1]; cs.appendChild(o); }); cs.value = tr.camp; cs.addEventListener('change', () => { const was = tr.camp, other = S.tribes.find(t2 => t2 !== tr && t2.camp === cs.value); tr.camp = cs.value; if (other) other.camp = was; quiet(); renderPanel(); }); head.appendChild(cs); }   // NO TWO TRIBES ON ONE CAMP (Tom, 2026-12-06: "Two were set to the same and I didn't like that"): pick a camp another tribe has and the two trade
      else head.appendChild(make('span', 'grow soft', esc((SEA.CAMPS.find(c => c[0] === tr.camp) || [0, ''])[1])));
      box.appendChild(head);
      const list = make('div', 'plist');
      S.cast.filter(c => c.tribe === ti).forEach(c => {
        const open = openPlayer === c.id, row = make('div', 'prow' + (open ? ' open' : '')), top = make('div', 'ptop'), f = faceOf(c, tr); row.setAttribute('data-player', c.name);
        const p = people.find(q => q.cast === c), away = S.begun && onLeave(p);
        top.appendChild(f); top.appendChild(make('b', 'grow', esc(c.name)));
        if (c.cpu) top.appendChild(make('span', 'tag cpu', esc(SEA.styleOf(c))));                 // a computer player: its style in a word
        if (c.real && !open) top.appendChild(make('span', 'soft', esc(c.real)));
        if (S.begun && (c.gone || c.out || away)) top.appendChild(make('span', 'tag' + (c.out ? '' : ' wait'), c.gone ? 'Gone' : c.out ? 'Voted out' : 'On leave'));
        else if (S.begun && S.stand && S.stand[c.id]) top.appendChild(make('span', 'tag wait', STAND[S.stand[c.id]]));
        top.appendChild(make('span', 'chev', open ? '▾' : '›'));
        top.addEventListener('click', () => { openPlayer = open ? null : c.id; renderPanel(); }); row.appendChild(top);
        if (open) { const more = make('div', 'pmore');
          if (c.cpu) {                                              // ITS TUNING (Tom, 2026-12-07: "go into each one of those players and look individually at their tuning and adjust it as you wish")
            const D = c.dials = c.dials || Object.assign({}, SEA.dialsOf(c)), grid = make('div', 'dials');
            SEA.DIALS.concat(SEA.NUMBERS).forEach(([k, name], n) => { if (n === SEA.DIALS.length) grid.appendChild(make('div', 'dsep'));
              const r = make('div', 'dial'); r.setAttribute('data-dial', k); r.appendChild(make('span', 'grow', name));
              for (let v = 0; v <= 3; v++) { const b = make('button', 'pip' + (v <= (D[k] || 0) && v > 0 ? ' on' : '') + (v === 0 ? ' zero' + ((D[k] || 0) === 0 ? ' on' : '') : ''), v === 0 ? '0' : ''); b.type = 'button'; b.setAttribute('aria-label', name + ' ' + v); b.addEventListener('click', () => { D[k] = v; c.style = SEA.styleOf(c); quiet(); renderPanel(); }); r.appendChild(b); }
              grid.appendChild(r); });
            { const k = SEA.EFFICIENT[0], r = make('div', 'dial'); r.setAttribute('data-dial', k); r.appendChild(make('span', 'grow', SEA.EFFICIENT[1]));   // EFFICIENCY, THREE LEVELS (Tom, 2026-12-07): no 0, every level plays sensibly
              const ev0 = D[k] >= 1 ? D[k] : 2; for (let v = 1; v <= 3; v++) { const b = make('button', 'pip' + (v <= ev0 ? ' on' : ''), ''); b.type = 'button'; b.setAttribute('aria-label', SEA.EFFICIENT[1] + ' ' + v); b.addEventListener('click', () => { D[k] = v; quiet(); renderPanel(); }); r.appendChild(b); }
              grid.appendChild(r); }
            { const r = make('div', 'dial'); r.setAttribute('data-sched', c.sched || ''); r.appendChild(make('span', 'grow', 'Schedule')); const sg = segOf(SEA.SCHEDS, () => c.sched, v => { c.sched = v; quiet(); }); sg.classList.add('schedseg'); r.appendChild(sg); grid.appendChild(make('div', 'dsep')); grid.appendChild(r); }   // ITS HOURS (Tom, 2026-12-07: "rolled at random ... and changeable")
            /* WHAT IT VALUES IN THE OTHERS, the same rows (Tom, 2026-12-07: "as long as it is very clear and ... doesn't clash with what we already have"; "I like tapping it and being able to see all of them") */
            const L = SEA.likesOf(c); grid.appendChild(make('div', 'dsep')); grid.appendChild(make('div', 'dvhead', 'Values in others'));
            SEA.VALUES.forEach(([k, name]) => { const r = make('div', 'dial'); r.setAttribute('data-like', k); r.appendChild(make('span', 'grow', name));
              for (let v = 0; v <= 3; v++) { const b = make('button', 'pip' + (v <= (L[k] || 0) && v > 0 ? ' on' : '') + (v === 0 ? ' zero' + ((L[k] || 0) === 0 ? ' on' : '') : ''), v === 0 ? '0' : ''); b.type = 'button'; b.setAttribute('aria-label', 'Values ' + name + ' ' + v); b.addEventListener('click', () => { L[k] = v; quiet(); renderPanel(); }); r.appendChild(b); }
              grid.appendChild(r); });
            /* WHAT IT THINKS OF EACH TRIBEMATE, once the season runs (Tom, 2026-12-07: "it sounds like a cheap view, as long as it is very clear and ... doesn't clash with what we already have"; "I like tapping it and being able to see all of them"; and of nesting: "be conscientious"). One bar each, in this same opened line: nothing further to open. The shortest bar is who it would vote for today. */
            const me = S.begun && people.find(q => q.cast === c), mates = me ? people.filter(q => q !== me && q.cast && q.cast.tribe === c.tribe && !q.cast.out && !q.cast.gone).map(q => q.who) : [];
            if (mates.length) { const rg = botRegard(me, mates), lo = Math.min(...rg.map(q => q.regard)), hi = Math.max(...rg.map(q => q.regard));
              grid.appendChild(make('div', 'dsep')); grid.appendChild(make('div', 'dvhead', 'Thinks of'));
              rg.forEach(q => { const r = make('div', 'dial'); r.setAttribute('data-thinks', q.name); r.appendChild(make('span', 'grow', esc(q.name))); const bar = make('span', 'think' + (q.regard === lo && hi > lo ? ' low' : '')), fill = make('i'); fill.style.width = Math.round(12 + 88 * (hi > lo ? (q.regard - lo) / (hi - lo) : 0.5)) + '%'; bar.appendChild(fill); r.appendChild(bar); grid.appendChild(r); }); }
            more.appendChild(grid);
          }
          if (!S.begun) {
            more.appendChild(typed(c.name, 'Player name', v => { c.name = v.toUpperCase().slice(0, 10); }, 'pname'));
            if (!c.cpu) { const two = make('div', 'row'); two.style.gap = '6px'; two.appendChild(typed(c.real, 'Real name', v => { c.real = v; })); two.appendChild(typed(c.discord, 'Discord', v => { c.discord = v; })); more.appendChild(two); }
            const rm = make('button', 'btn small quiet', 'Remove'); rm.type = 'button'; rm.setAttribute('data-drop', c.name); rm.addEventListener('click', () => { SEA.drop(S, c.id); openPlayer = null; quiet(); renderPanel(); }); more.appendChild(rm);
          } else {
            if (c.real || c.discord) more.appendChild(make('div', 'soft', esc(c.real || '') + (c.real && c.discord ? ' · ' : '') + esc(c.discord || '')));
            const acts = make('div', 'row'); acts.style.gap = '8px';
            /* LEAVE IS IN SETTINGS (Tom, 2026-12-03: "Dropping players or putting them on leave and all that. Should be done in settings for the game") */
            if (p && !c.out) { const lv = make('button', 'btn small' + (away ? ' warn' : ' quiet'), away ? 'Back from leave' : 'Leave'); lv.type = 'button'; lv.setAttribute('data-leave', c.name); lv.addEventListener('click', () => setLeave(p, !onLeave(p))); acts.appendChild(lv);
              if (!away && standOf(p) !== 'exile') { const sitting = standOf(p) === 'sit', so = make('button', 'btn small' + (sitting ? ' warn' : ' quiet'), sitting ? 'Sitting out' : 'Sit out'); so.type = 'button'; so.setAttribute('data-sit', c.name); so.title = 'Sits out the next challenge'; so.addEventListener('click', () => { setStand(p, sitting ? 'in' : 'sit'); renderPanel(); }); acts.appendChild(so); } }
            const rm = make('button', 'btn small ' + (removing === c.id ? 'warn' : 'quiet'), removing === c.id ? 'Tap again: remove' : 'Remove'); rm.type = 'button'; rm.setAttribute('data-remove', c.name);
            rm.addEventListener('click', () => { if (removing !== c.id) { removing = c.id; renderPanel(); setTimeout(() => { if (removing === c.id) { removing = null; renderPanel(); } }, 3000); return; } removing = null; openPlayer = null; removePlayer(c); }); acts.appendChild(rm);
            more.appendChild(acts);
          }
          row.appendChild(more); }
        list.appendChild(row);
      });
      if (!S.begun && list.children.length < SEA.SLOTS) { const adds = make('div', 'row addrow'); adds.style.gap = '8px';
        const ad = make('button', 'addp', '+'); ad.type = 'button'; ad.setAttribute('data-addplayer', ti); ad.setAttribute('aria-label', 'Add a player'); ad.addEventListener('click', () => { const np = SEA.add(S, ti); if (np) openPlayer = np.id; quiet(); renderPanel(); }); adds.appendChild(ad);
        const fl = make('button', 'btn small quiet fillp', 'Fill with computer players'); fl.type = 'button'; fl.setAttribute('data-fill', ti); fl.addEventListener('click', () => { SEA.fill(S, ti); quiet(); renderPanel(); }); adds.appendChild(fl);
        list.appendChild(adds); }
      else if (!list.children.length) list.appendChild(make('div', 'empty', 'Nobody.'));
      box.appendChild(list); el.appendChild(box);
    });
  }
  function ruleChanged(R) {                                      // a rule the schedule depends on: lay the season out again, unless the host has shifted things by hand
    if (R.sched && crew.schedule && !crew.schedule.edited && SCH) crew.schedule = SCH.build(Object.assign({}, crew.schedule.set, SEA.forSchedule(crew.season.rules)));
    quiet(); renderPanel();
  }

  /* ---------------- the Schedule tab: the season, laid out for the host, his to shift (rules: schedule.js) ---------------- */
  const SCH = window.SURVIVOR_SCHEDULE;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  let calDay = 1, setup = null, showSetup = false, showPlayers = false, showDrop = false, openEv = null, drop = null;
  const quiet = () => { try { localStorage.setItem(KEY, JSON.stringify(crew)); } catch (e) { /* fine */ } if (chan) chan.postMessage({ t: 'crew', crew }); };   // keep a change without redrawing (while typing)
  function stepper(get, put, min, max) {
    const st = make('div', 'step'), minus = make('button', '', '&minus;'), n = make('b', '', String(get())), plus = make('button', '', '+'); minus.type = plus.type = 'button';
    minus.addEventListener('click', () => { put(Math.max(min, get() - 1)); renderPanel(); }); plus.addEventListener('click', () => { put(Math.min(max, get() + 1)); renderPanel(); });
    st.appendChild(minus); st.appendChild(n); st.appendChild(plus); return st;
  }
  const line = (label, el) => { const r = make('div', 'row'); r.appendChild(make('span', 'grow', label)); r.appendChild(el); return r; };
  function segOf(options, get, put) { const seg = make('div', 'seg'); options.forEach(([v, name]) => { const b = make('button', get() === v ? 'on' : '', name); b.type = 'button'; b.addEventListener('click', () => { put(v); renderPanel(); }); seg.appendChild(b); }); return seg; }
  function setupCard() {
    const c = make('div', 'card'), S = setup;
    c.appendChild(line('How many days', stepper(() => S.days, v => { S.days = v; }, 1, 39)));
    const quick = segOf([[2, 'A weekend'], [3, 'A long weekend'], [7, 'A week'], [14, 'Two weeks']], () => S.days, v => { S.days = v; }); quick.style.marginTop = '8px'; c.appendChild(quick);
    if (SEA) Object.assign(S, SEA.forSchedule(crew.season.rules), { players: crew.season.cast.length });   // the rules and the head count are set once, on the Season tab
    else { c.appendChild(line('How many players', stepper(() => S.players, v => { S.players = v; }, 4, 24)));
    c.appendChild(line('How many reach the end', segOf([[2, '2'], [3, '3']], () => S.end, v => { S.end = v; }))); }
    const date = make('input'); date.type = 'date'; date.value = S.start || ''; date.addEventListener('change', () => { S.start = date.value; }); c.appendChild(line('It starts on', date));
    const hrs = make('div', 'row'), a = make('input'), b = make('input'); a.type = b.type = 'time'; a.value = S.from; b.value = S.to; a.step = b.step = 300;
    a.addEventListener('change', () => { S.from = a.value || S.from; }); b.addEventListener('change', () => { S.to = b.value || S.to; }); hrs.style.gap = '6px'; hrs.appendChild(a); hrs.appendChild(document.createTextNode('to')); hrs.appendChild(b);
    c.appendChild(line('Play between', hrs));
    const f = make('div', 'field'); f.appendChild(make('span', '', 'Challenges in a round')); f.appendChild(segOf([['both', 'Reward + immunity in one'], ['separate', 'One of each'], ['immunity', 'Immunity only']], () => S.challenges, v => { S.challenges = v; })); c.appendChild(f);
    const g = make('div', 'field'); g.hidden = !!SEA; g.appendChild(make('span', '', 'This season has'));
    [['journeys', 'Journeys'], ['swap', 'A tribe swap'], ['auction', 'An auction'], ['fire', 'Fire-making at the final four']].forEach(([k, name]) => { const l = make('label', 'sw'), i = make('input'); i.type = 'checkbox'; i.checked = !!S[k]; i.addEventListener('change', () => { S[k] = i.checked; }); l.appendChild(make('span', '', name)); l.appendChild(i); g.appendChild(l); });
    c.appendChild(g);
    const go = make('button', 'btn', crew.schedule ? 'Print it again' : 'Print schedule'); go.type = 'button'; go.style.marginTop = '12px'; go.style.width = '100%';
    go.addEventListener('click', () => { crew.schedule = SCH.build(S); showSetup = false; openEv = null; save(); say('The season is laid out. Shift anything you like.'); });
    c.appendChild(go);
    if (crew.schedule && crew.schedule.edited) c.appendChild(make('p', 'hint', 'Building again replaces the changes you made by hand.'));
    return c;
  }
  const SEE = [['name', 'Shown'], ['vague', 'Hinted'], ['no', 'Hidden']];
  function eventEditor(s, day, e) {
    const box = make('div', 'edit'), touch = () => { s.edited = true; };
    const field = (label, el) => { const f = make('label', 'field'); f.appendChild(make('span', '', label)); f.appendChild(el); box.appendChild(f); return el; };
    const kinds = make('select'); SCH.KINDS.forEach(k => { const o = make('option'); o.value = k.id; o.textContent = k.name; kinds.appendChild(o); }); kinds.value = e.kind;
    kinds.addEventListener('change', () => { const K = SCH.kind(kinds.value); e.kind = K.id; e.title = K.name; e.see = K.see; touch(); save(); });
    field('What happens', kinds);
    const fit = GMS ? GMS.fits(e.kind) : [];
    if (fit.length) {                                           // a challenge: which game is it? (the Games tab has the list)
      const gsel = make('select'), none = make('option'); none.value = ''; none.textContent = 'Not chosen yet'; gsel.appendChild(none);
      fit.forEach(g => { const o = make('option'); o.value = g.id; o.textContent = g.name + ' (' + g.kind.toLowerCase() + ', ' + g.mins + ' min)'; gsel.appendChild(o); }); gsel.value = e.game || '';
      gsel.addEventListener('change', () => { e.game = gsel.value || undefined; touch(); save(); });
      field('Which game <small>(players are not told)</small>', gsel);
    }
    const title = make('input'); title.type = 'text'; title.maxLength = 60; title.value = e.title || ''; title.addEventListener('input', () => { e.title = title.value; touch(); quiet(); }); field('Your note for it <small>(only the crew sees what is in brackets)</small>', title);
    const r = make('div', 'row'); r.style.marginTop = '12px'; r.style.gap = '8px';
    const t = make('input'); t.type = 'time'; t.step = 300; t.value = e.t; t.style.flex = 'none'; t.style.minWidth = '128px'; t.addEventListener('change', () => { if (!t.value) return; e.t = t.value; day.events.sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : 0); touch(); save(); });
    const dsel = make('select'); s.days.forEach(d => { const o = make('option'); o.value = d.n; o.textContent = SCH.dayName(s, d.n); dsel.appendChild(o); }); dsel.value = day.n;
    dsel.addEventListener('change', () => { const to = s.days.find(d => d.n === +dsel.value); if (!to || to === day) return; day.events = day.events.filter(o => o !== e); to.events.push(e); to.events.sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : 0); touch(); save(); say('Moved to ' + SCH.dayName(s, to.n) + '.'); });
    r.appendChild(t); r.appendChild(dsel); box.appendChild(r);
    const f = make('div', 'field'); f.appendChild(make('span', '', 'Players see it as')); f.appendChild(segOf(SEE, () => e.see || SCH.kind(e.kind).see, v => { e.see = v; touch(); quiet(); })); box.appendChild(f);
    const pv = SCH.forPlayers({ set: s.set, days: [{ n: day.n, events: [e] }] })[0].events[0];
    box.appendChild(make('p', 'hint', pv ? 'In their schedule: ' + esc(SCH.time12(pv.t) + ' ' + pv.text) : 'It is not in their schedule at all.'));
    const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.style.marginTop = '10px'; rm.addEventListener('click', () => { day.events = day.events.filter(o => o !== e); openEv = null; touch(); save(); }); box.appendChild(rm);
    return box;
  }
  function renderSchedule() {
    const el = $('#tab-schedule'); el.innerHTML = '';
    if (!SCH) { el.appendChild(make('div', 'empty', 'The schedule could not be loaded.')); return; }
    const s = crew.schedule;
    if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }, s ? s.set : {});
    if (!s) {
      el.appendChild(make('h2', '', 'Lay out a season'));
      el.appendChild(make('p', 'hint', 'Say how long it runs and who plays. It lays out every day the way a season is paced. Then you shift whatever you like.'));
      const c = setupCard(); c.style.marginTop = '10px'; el.appendChild(c); return;
    }
    const info = SCH.sum(s), top = make('div', 'card');
    top.appendChild(make('div', 't', '<b>' + esc(info.text) + '</b>'));
    if (s.shape.now) top.appendChild(make('p', 'hint', 'Laid out again from Day ' + s.shape.from + ' for ' + s.shape.now + ' players.'));
    if (info.warn) top.appendChild(make('div', 'warnbox', esc(info.warn)));
    const acts = make('div', 'row'); acts.style.marginTop = '10px'; acts.style.flexWrap = 'wrap'; acts.style.gap = '8px';
    [['Setup', () => { showSetup = !showSetup; showDrop = false; }, showSetup], ['Someone dropped', () => { showDrop = !showDrop; showSetup = false; drop = { left: Math.max(s.set.end + 1, s.set.players - 1), from: 1 }; }, showDrop], ['What players see', () => { showPlayers = !showPlayers; }, showPlayers]]
      .forEach(([name, fn, on]) => { const b = make('button', 'btn small ' + (on ? '' : 'quiet'), name); b.type = 'button'; b.addEventListener('click', () => { fn(); renderPanel(); }); acts.appendChild(b); });
    top.appendChild(acts); el.appendChild(top);
    if (showSetup) { const c = setupCard(); c.style.marginTop = '10px'; el.appendChild(c); }
    if (showDrop) {                                             // changes on the fly: keep what is done, lay out the rest again
      const c = make('div', 'card'); c.style.marginTop = '10px';
      c.appendChild(make('p', 'hint', 'Somebody dropped out, or the plan changed. Days before the one you pick stay exactly as they are. The rest is laid out again for who is left.'));
      c.appendChild(line('Players left now', stepper(() => drop.left, v => { drop.left = v; }, s.set.end + 1, 24)));
      c.appendChild(line('Lay out again from day', stepper(() => drop.from, v => { drop.from = v; }, 1, s.set.days)));
      const go = make('button', 'btn', 'Lay out the rest again'); go.type = 'button'; go.style.marginTop = '12px'; go.style.width = '100%';
      go.addEventListener('click', () => { crew.schedule = SCH.rebuildFrom(s, drop.from, drop.left); showDrop = false; openEv = null; save(); say('Done. Day ' + drop.from + ' onward is laid out for ' + drop.left + ' players.'); });
      c.appendChild(go); el.appendChild(c);
    }
    if (showPlayers) {
      el.appendChild(make('h2', '', 'What players see (SCHEDULE in the game menu)'));
      const c = make('div', 'card'), pre = make('p', 'syl');
      pre.textContent = SCH.forPlayers(s).map(d => d.name + '\n' + (d.events.length ? d.events.map(e => '  ' + SCH.time12(e.t) + '  ' + e.text).join('\n') : '  Nothing posted')).join('\n\n');
      c.appendChild(pre); el.appendChild(c);
      el.appendChild(make('p', 'note', 'No surprises: a swap, a merge or an auction only says "Everyone to the beach", a journey looks like tree mail, and nobody sees how many are left.'));
      return;
    }
    /* the calendar: every day of the season at a glance; tap a day to see and change what is on it */
    if (!s.days.some(d => d.n === calDay)) calDay = 1;
    { const cal = make('div', 'card cal'), first = SCH.dateOf(s, 1); cal.style.marginTop = '10px';
      const mark = d => { const ks = d.events.map(e => e.kind), o = []; if (ks.some(k => ['reward', 'immunity', 'both', 'finalimm'].includes(k))) o.push('c'); if (ks.some(k => ['tribal', 'finaltc', 'fire', 'votes'].includes(k))) o.push('t'); if (ks.some(k => ['swap', 'merge', 'journey', 'auction'].includes(k))) o.push('w'); return o; };
      const cell = d => { const b = make('button', 'day' + (d.n === calDay ? ' on' : '')); b.type = 'button'; const dt = SCH.dateOf(s, d.n); b.appendChild(make('b', '', dt ? String(dt.getDate()) : String(d.n))); b.appendChild(make('small', '', 'Day ' + d.n)); const m = make('span', 'dots'); mark(d).forEach(k => m.appendChild(make('i', k))); b.appendChild(m); b.addEventListener('click', () => { calDay = d.n; openEv = null; renderPanel(); }); return b; };
      const grid = make('div', 'calgrid');
      if (first) { ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(w => grid.appendChild(make('span', 'wd', w))); for (let i = 0; i < first.getDay(); i++) grid.appendChild(make('span', '')); }
      s.days.forEach(d => grid.appendChild(cell(d))); cal.appendChild(grid);
      cal.appendChild(make('p', 'hint', '<i class="k c"></i> challenge &nbsp; <i class="k t"></i> Tribal Council &nbsp; <i class="k w"></i> a twist'));
      el.appendChild(cal); }
    s.days.filter(day => day.n === calDay).forEach(day => {
      el.appendChild(make('h2', '', esc(SCH.dayName(s, day.n))));
      const list = make('div', 'list');
      day.events.forEach(e => {
        const b = make('button', 'item' + (openEv === e.id ? ' sel' : '')); b.type = 'button';
        b.appendChild(make('span', 'when', esc(SCH.time12(e.t))));
        const gm = GMS && e.game ? GMS.game(e.game) : null;
        b.appendChild(make('div', 'grow', '<div class="t">' + esc(e.title || SCH.kind(e.kind).name) + '</div>' + (gm ? '<div class="s">' + esc(gm.name) + '</div>' : '')));
        const see = e.see || SCH.kind(e.kind).see; b.appendChild(make('span', 'tag' + (see === 'name' ? ' found' : see === 'vague' ? ' wait' : ''), (SEE.find(q => q[0] === see) || SEE[0])[1]));
        b.addEventListener('click', () => { openEv = openEv === e.id ? null : e.id; renderPanel(); });
        list.appendChild(b);
        if (openEv === e.id) list.appendChild(eventEditor(s, day, e));
      });
      if (!day.events.length) list.appendChild(make('div', 'empty', 'Nothing on this day.'));
      el.appendChild(list);
      const add = make('button', 'btn quiet small', '+ Add to ' + 'Day ' + day.n); add.type = 'button'; add.style.marginTop = '8px';
      add.addEventListener('click', () => { const last = day.events[day.events.length - 1], K = SCH.kind('other'), e = { id: 'x' + Date.now().toString(36), t: SCH.clock(last ? SCH.mins(last.t) + 30 : SCH.mins(s.set.from)), kind: K.id, title: K.name, see: K.see, round: 0 }; day.events.push(e); s.edited = true; openEv = e.id; save(); });
      el.appendChild(add);
    });
    const r = make('div', 'row'); r.style.marginTop = '16px';
    const w = make('button', 'btn warn small', 'Clear the schedule'); w.type = 'button'; w.addEventListener('click', () => { crew.schedule = null; setup = null; showSetup = false; save(); }); r.appendChild(w); el.appendChild(r);
    el.appendChild(make('p', 'note', 'The Control room plays each day from this schedule, one step at a time.'));
  }

  /* ---------------- the Games tab: what there is to play (the one list: games.js) ---------------- */
  const GMS = window.SURVIVOR_GAMES;
  let gameKind = '';
  function renderGames(into, title) {
    const el = into || $('#tab-games'); el.innerHTML = '';
    if (!GMS) { el.appendChild(make('div', 'empty', 'The list of games could not be loaded.')); return; }
    el.appendChild(make('h2', '', title || 'Games to pick from'));
    const kinds = [['', 'All']].concat([...new Set(GMS.GAMES.map(g => g.kind))].map(k => [k, k]));
    const seg = segOf(kinds, () => gameKind, v => { gameKind = v; }); seg.style.marginBottom = '10px'; el.appendChild(seg);
    const used = {}; if (crew.schedule) crew.schedule.days.forEach(d => d.events.forEach(e => { if (e.game) used[e.game] = (used[e.game] || 0) + 1; }));
    GMS.GAMES.filter(g => !gameKind || g.kind === gameKind).forEach(g => {
      const c = make('div', 'card game');
      c.appendChild(make('div', 't', esc(g.name)));
      const tags = make('div', 'tags');
      [[g.kind, ''], [g.who, ''], ['about ' + g.mins + ' min', ''], [g.status === 'lab' ? 'Runs in the lab today' : 'Idea, not built', g.status === 'lab' ? ' found' : ' wait']].forEach(([t, cls]) => tags.appendChild(make('span', 'tag' + cls, esc(t))));
      if (used[g.id]) tags.appendChild(make('span', 'tag live', 'In the schedule ' + used[g.id] + (used[g.id] === 1 ? ' time' : ' times')));
      c.appendChild(tags);
      c.appendChild(make('p', '', esc(g.how)));
      c.appendChild(make('p', 'hint', 'Fits: ' + esc(g.use.map(u => ({ immunity: 'immunity', reward: 'reward', journey: 'a journey', final: 'the end game' }[u])).join(', ')) + '.'));
      el.appendChild(c);
    });
    el.appendChild(make('p', 'note', 'A starter list, drawn from the kinds of challenge the show keeps coming back to. None is built for the island yet; one already runs elsewhere in the lab. Tom is planning the real games. To put a game on a day, open a challenge in the Schedule tab and choose it under "Which game".'));
  }

  /* keep the selected spot in sight: if the card would cover it, slide the map up a little */
  function lift(map, x, y, card) {
    requestAnimationFrame(() => {
      if (getComputedStyle(card).position === 'fixed') return;   // on a phone the card sits over the panel, not the map
      const q = wpx(map, x, y), sy = view.y + (q[1] + 16) * view.s, top = H - card.offsetHeight - 80;
      if (!fly && sy > top) flyTo((W / 2 - view.x) / view.s, (H / 2 - view.y + (sy - top) + 24) / view.s, view.s);
    });
  }

  /* the card over the map for whatever is selected */
  /* the belly on a card (Tom's sketches, 2026-12-02): the standard bar with its low and high zones, and green past the end
     after special food. The numbers come from the game (data.js, BELLY); only the real players have one. */
  function bellyBar(p) {                                        // p.belly is the step he is on: 0, 0.5 ... 2 (full), up to 3 (all the green). It is also his points an hour
    const lvl = Math.max(0, p.belly || 0), box = make('div', 'bellywrap'), NAME = { 0: 'empty', 0.5: 'half low', 1: 'low', 1.5: 'half high', 2: 'full', 2.5: 'full, half green', 3: 'full, all the green' };
    let cells = ''; [26, 23, 18, 15, 12, 9].forEach((h, k) => { const n = 5 - k; if (n >= 4 && lvl * 2 <= 4) return; cells += '<i class="' + (lvl * 2 > n ? (n >= 4 ? 'g' : 'on') : '') + '" style="height:' + h + 'px"></i>'; });   // the wedge, as on the player's screen: tall on the left, the tail on the right
    box.appendChild(make('div', 'bellycells', cells));
    box.appendChild(make('p', 'hint', 'Belly: ' + (NAME[lvl] || lvl) + ' \u00b7 earning ' + lvl + ' an hour \u00b7 food score ' + (p.fed || 0).toFixed(1)));
    return box;
  }
  /* ONE CARD, THREE COLUMNS (Tom, 2026-12-09, of the crate's card sliding up over the Items card: "I do not like the system where the card
     pops up like that. I want everything in my user interface to follow that one card comes up and it has the three columns in it ... like
     three tiny little screens"). A thing that stands on the map (a crate, a fire pit, a well, something built, a hiding place) no longer
     gets a card of its own: tapping it opens Items at Placed with that thing chosen, and its controls are the Details column. cardHost is
     that column while it is being filled. */
  let cardHost = null;
  function pickThing(id) { sel = { thing: id }; if (admin) openMenu(false); tab = 'place'; itemCat = 'Placed'; itemSel = id; giveTo = null; giveFor = false; if (document.body.classList.contains('shut') || sheet === 0) setSheet(1); $('#card').hidden = true; renderPanel(); }
  function renderCard() {
    if (!cardHost && G && sel && sel.thing && thing(sel.thing)) { $('#card').hidden = true; return; }
    const card = cardHost || $('#card');
    if (!G || !sel) { card.hidden = true; return; }
    card.innerHTML = ''; card.hidden = false;
    if (!cardHost) { const x = make('button', 'x', '&times;'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { sel = null; renderCard(); renderPanel(); }); card.appendChild(x); }
    if (sel.who && person(sel.who) && person(sel.who).cast && !sel.mat && !sel.pack) { const p = person(sel.who); sel = null; card.hidden = true; return openCardIn(p); }   // ONE PLAYER CARD (Tom, 2026-12-03: "I don't want a redundant card"): it is the one in their tribe's column
    if (sel.ground) {                                            // a thing a player left lying
      const [gx, gy, item, who] = sel.ground;
      /* NAMED BY THE GAME'S OWN WORD when the host's catalogue has none (Tom, 2026-12-07, a bug: the camp's flint rock showed as "Nothing on
         the ground", and "ISLAND left it here"). What the island lays itself says so. */
      const word = HOLDS.some(q => q[0] === item) ? typeName({ type: item }) : ((G.SURVIVOR_WORD || {})[item] || item).toLowerCase();
      card.appendChild(make('h3', '', esc(cap(word)) + ' on the ground'));
      card.appendChild(make('p', '', who === 'ISLAND' ? 'Laid by the island.' : esc(who === 'HOST' ? 'You' : who) + ' left it here (it fell from a tree or a bush, came out from under a rock, or was set down).'));
      const b = make('button', 'btn warn small', 'Remove'); b.type = 'button';
      b.addEventListener('click', () => { crew.ground = (crew.ground || []).filter(q => !(q.map === 'world' && q.x === gx && q.y === gy)); sel = null; save(); say('Removed.'); });
      card.appendChild(b); return;
    }
    if (sel.who && (sel.mat || sel.pack)) {                      // a player's mat, or the backpack they set down
      const p = person(sel.who);
      card.appendChild(make('h3', '', esc(p.who + (sel.mat ? '’s sleeping mat' : '’s backpack, set down'))));
      card.appendChild(make('p', '', sel.mat ? esc(p.who) + ' wakes here when they come back to the game.' : 'Anyone can look in it. Only ' + esc(p.who) + ' can take from it.'));
      if (sel.pack) { const pin = make('p', 'tag', esc(((crew.packs || {})[sel.who] || {}).inside || 'Empty').replace(/\n+/g, '<br>')); pin.id = 'packin'; pin.style.cssText = 'display:block;white-space:normal;line-height:1.5;margin:0 0 8px'; card.appendChild(pin); }   // what anyone who walks up to it sees
      const b = make('button', 'btn ' + (sel.mat ? 'warn' : '') + ' small', sel.mat ? 'Remove the mat' : 'Put it back on them'); b.type = 'button';
      b.addEventListener('click', () => { if (chan) chan.postMessage({ t: 'lift', who: sel.who, mat: !!sel.mat, pack: !!sel.pack }); if (sel.mat) { if (crew.mats) delete crew.mats[sel.who]; p.matAt = null; } else { if (crew.packs) delete crew.packs[sel.who]; p.packAt = null; } sel = null; save(); say('Done.'); });
      card.appendChild(b); return;
    }
    if (sel.who) {
      const p = person(sel.who);
      card.appendChild(make('h3', '', esc(sel.mat ? p.who + '’s sleeping mat' : p.who)));
      if (!sel.mat && p.belly != null) card.appendChild(bellyBar(p));
      card.appendChild(make('p', '', esc(sel.mat ? p.who + ' wakes here when they come back to the game.' : (p.real ? (live() ? 'The real player, live. ' : 'The real player. The game has not started. ') : (p.host ? (p.roam ? 'Your own sprite, in the real game. Players can see it. ' + (HG && HG.packInside ? 'Backpack: ' + HG.packInside().replace(/\n+/g, ', ') + ' ' : '') : 'The host. ') : 'A pretend player. ')) + (p.map === 'world' ? 'Out on the big island.' : 'In the ' + room(p.map).name.toLowerCase() + '.'))));
      return;
    }
    let c = sel.thing ? thing(sel.thing) : thingAt(sel.spot[0], sel.spot[1], sel.spot[2]);
    if (sel.thing && !c) { sel = null; card.hidden = true; return; }
    const map = c ? c.map : sel.spot[0], isSpot = !c || c.kind === 'spot';
    const h0 = (c && c.holds) || {};
    const state = { holds: h0.type || '', preset: h0.kind || '', name: h0.name || '', text: h0.text || '', need: c ? c.need || 3 : 3 };
    if (c && isBuilt(c.kind)) {                                  // something the players built: what it is and how it stands
      card.appendChild(make('h3', '', esc(cap(kindName(c.kind)))));
      const pl = make('p', 'tag', esc(builtLine(c))); pl.id = 'builtline'; pl.style.cssText = 'display:block;white-space:normal;margin:0 0 8px'; card.appendChild(pl);
      if (c.by) card.appendChild(make('p', 'hint', 'Started by ' + esc(c.by)));
      const row = make('div', 'row'); row.style.gap = '8px';
      const mv = make('button', 'btn small quiet', 'Move'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); say('Tap where it goes.'); }); row.appendChild(mv);
      const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.id = 'builtremove'; rm.addEventListener('click', () => { crew.things = crew.things.filter(q => q !== c); sel = null; save(); renderCard(); renderPanel(); }); row.appendChild(rm);
      card.appendChild(row); return;
    }
    if (c && isBox(c.kind)) {                                    // a container: what is in it, and the host's hand on it
      const B = BX(), sl = B ? B.slots(c) : [], capN = B ? B.cap(c) : [1, 1], D = (G.SURVIVOR_BOXES || {})[c.kind] || {};
      card.appendChild(make('h3', '', esc(cap(kindName(c.kind))) + ' <span class="tag">' + sl.length + ' of ' + capN[0] + (capN[0] === 1 ? ' slot' : ' slots') + '</span>'));
      const list = make('div', 'boxlist'); list.id = 'boxlist';
      sl.forEach(q => { const r = make('div', 'row'); r.appendChild(icon(q[0])); r.appendChild(make('span', 'grow', esc(itemName(q[0])) + ' <b>' + q[1] + '</b>'));
        const m = make('button', 'btn small quiet', '−'); m.type = 'button'; m.setAttribute('data-boxless', q[0]); m.addEventListener('click', () => { B.take(c, q[0], 1); save(); }); r.appendChild(m);
        const pl = make('button', 'btn small quiet', '+'); pl.type = 'button'; pl.setAttribute('data-boxmore', q[0]); pl.disabled = !B.hostRoom(c, q[0]); pl.addEventListener('click', () => { B.hostPut(c, q[0], 1); save(); }); r.appendChild(pl); list.appendChild(r); });
      if (!sl.length) list.appendChild(make('span', 'tag', 'Empty')); card.appendChild(list);
      const add = make('select'); add.id = 'boxadd'; { const o = make('option'); o.value = ''; o.textContent = 'Put in…'; add.appendChild(o); }
      CATS.forEach(([cat, items]) => { if (cat === 'Advantages') return; const og = document.createElement('optgroup'); og.label = cat; items.forEach(([id, name]) => { if (id === 'torch' || !B || !B.hostRoom(c, id)) return; const o = make('option'); o.value = id; o.textContent = name; og.appendChild(o); }); if (og.children.length) add.appendChild(og); });
      add.addEventListener('change', () => { if (!add.value || !B) return; B.hostPut(c, add.value, D.one ? capN[1] : 1); save(); });   // (the host can go one past full: data.js, hostPut)   // a sack is filled in one go (the host can take some out); anything else goes in one at a time
      card.appendChild(add);
      const row = make('div', 'row'); row.style.marginTop = '8px'; row.style.gap = '8px';
      const mv = make('button', 'btn small quiet', 'Move'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); say('Tap where it goes.'); }); row.appendChild(mv);
      const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.id = 'boxremove'; rm.addEventListener('click', () => { crew.things = crew.things.filter(q => q !== c); sel = null; save(); renderCard(); renderPanel(); }); row.appendChild(rm);
      card.appendChild(row); return;
    }
    if (c && isCamp(c.kind)) {                                   // the fire: how it stands, its score, and the host's hand on it
      const now = Date.now(), SF = G.survivorFire, FR = G.SURVIVOR_FIRE || { hours: 8, pts: [0, 1, 2, 3] }, lvl = SF ? SF.level(c, now) : (c.until > now ? 2 : 0), lit = lvl > 0, hrs = lit ? (c.until - now) / 3600000 : 0;
      const potOn = !!c.pot, food = c.food || [], cooked = SF && SF.done(c, now);
      const touch = () => { if (SF) SF.settle(c, Date.now()); };    // the score and the cooking are brought up to date before the host changes the fire
      card.appendChild(make('h3', '', 'Fire pit ' + (lit ? '<span class="tag found">' + ['', 'Low', 'Medium', 'High'][lvl] + '</span>' : '<span class="tag wait">Cold</span>')));
      card.appendChild(make('p', '', esc(nameOf(map) + '. ' + (lit ? (hrs >= 1 ? 'About ' + Math.round(hrs) + (Math.round(hrs) === 1 ? ' hour' : ' hours') : 'Under an hour') + ' of wood left. Earning ' + FR.pts[lvl] + (FR.pts[lvl] === 1 ? ' point' : ' points') + ' an hour.' : c.wood ? 'Sticks waiting in it: ' + c.wood + '.' : 'No wood in it.'))));
      card.appendChild(make('p', '', '<b>Fire score: ' + (SF ? Math.round(SF.score(c, now) * 10) / 10 : 0) + '</b>'));
      card.appendChild(make('p', '', potOn ? 'The pot is on it' + (food.length ? ': ' + esc(food.map(q => typeName({ type: q.id }) + (q.by ? ' from ' + q.by : '')).join(', ')) + '. ' + (cooked ? 'Done.' : !c.batch ? 'Not started.' : lit ? 'Cooking, about ' + Math.max(1, Math.ceil(SF.left(c, now) / 60000)) + ' min.' : 'Waiting: the fire is out.') : ', empty.') : 'No pot on it.'));
      card.appendChild(make('p', 'hint', 'Low, medium and high earn the tribe ' + FR.pts.slice(1).join(', ') + ' points an hour. A hotter fire cooks faster. A full fire burns ' + FR.hours + ' hours.'));
      const row = make('div', 'row'); row.style.gap = '8px'; row.style.flexWrap = 'wrap';
      const b1 = make('button', 'btn small', lit ? 'Fill it up' : 'Light it, full'); b1.type = 'button'; b1.addEventListener('click', () => { touch(); c.until = Date.now() + FR.hours * 3600000; c.wood = 0; save(); say('The fire burns. ' + FR.hours + ' hours of wood.'); renderCard(); }); row.appendChild(b1);
      if (lit) { const b2 = make('button', 'btn quiet small', 'Put it out'); b2.type = 'button'; b2.addEventListener('click', () => { touch(); c.until = 0; save(); say('The fire is out.'); renderCard(); }); row.appendChild(b2); }
      if (c.batch && !cooked) { const b3 = make('button', 'btn quiet small', 'Finish the cooking'); b3.type = 'button'; b3.addEventListener('click', () => { touch(); c.batch.done = c.batch.need; save(); say('Everything in the pot is done.'); renderCard(); }); row.appendChild(b3); }
      if (c.score) { const b4 = make('button', 'btn quiet small', 'Score to zero'); b4.type = 'button'; b4.addEventListener('click', () => { touch(); c.score = 0; save(); say('Fire score set to zero.'); renderCard(); }); row.appendChild(b4); }
      const mv = make('button', 'btn quiet small', 'Move'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); if (sheetOn()) { setSheet(0); resize(); } }); row.appendChild(mv);
      const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.addEventListener('click', () => { crew.things = crew.things.filter(q => q !== c); sel = null; save(); renderCard(); renderPanel(); }); row.appendChild(rm);
      card.appendChild(row); return;
    }
    card.appendChild(make('h3', '', esc(cap(c ? kindName(c.kind) : 'bush') + (isSpot ? ' (part of the map)' : ''))));
    card.appendChild(make('p', '', esc(nameOf(map) + '. ') + (c && c.found ? '<span class="tag found">Found by ' + esc(c.found) + '</span>' : c && c.holds ? '<span class="tag wait">Hidden, not found yet</span>' : 'Nothing inside. Hide something:')));
    card.appendChild(insideControls(state, full => {
      if (!c && state.holds) { c = { id: 's' + Date.now().toString(36), map: sel.spot[0], x: sel.spot[1], y: sel.spot[2], kind: 'spot', holds: null, need: 3, found: null }; crew.things.push(c); }
      if (c) {
        c.holds = holdOf(state); c.need = state.need;
        if (full) c.found = null;                               // changing what is inside hides it afresh
        if (c.kind === 'spot' && !c.holds) { crew.things = crew.things.filter(o => o !== c); c = null; }
      }
      if (full) save(); else { try { localStorage.setItem(KEY, JSON.stringify(crew)); } catch (e) { /* fine */ } if (chan) chan.postMessage({ t: 'crew', crew }); }
    }));
    lift(map, c ? c.x : sel.spot[1], c ? c.y : sel.spot[2], card);
    if (c) {
      const r = make('div', 'row'); r.style.marginTop = '12px';
      if (c.found) { const again = make('button', 'btn small', 'Hide it again'); again.type = 'button'; again.addEventListener('click', () => { c.found = null; save(); say('Hidden again.'); }); r.appendChild(again); }
      if (!isSpot) { const mv = make('button', 'btn quiet small', 'Move'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); card.hidden = true; }); r.appendChild(mv); }
      const rm = make('button', 'btn warn small', isSpot ? 'Take it out' : 'Remove'); rm.type = 'button';
      rm.addEventListener('click', () => { crew.things = crew.things.filter(o => o !== c); sel = null; save(); say('Removed.'); }); r.appendChild(rm);
      card.appendChild(r);
    }
  }

  /* ---------------- start: borrow the island from the game page ---------------- */
  function start() {
    try { G = $('#game').contentWindow.G; } catch (e) { G = null; }
    if (!G || !G.buildMaps || !G.ISLAND_ART) { liftSplash(); $('#wait').innerHTML = 'The island could not be loaded.<br>Open this page from the lab’s web address (the one that starts with http), not as a file.'; return; }
    show($('main').getAttribute('data-show'));                    // give the game the keyboard
    maps = G.buildMaps();
    if (SEA && G.ISLAND_SET) { admin = false; tab = 'live'; document.body.classList.remove('menu'); }   // the map first, always
    if (SEA) { fillMe(); const m = $('#me'); if (m) m.addEventListener('change', () => { seat = m.value === 'host' ? 'host' : 'cast'; try { localStorage.setItem('survivor-seat', seat); } catch (e) { /* fine */ } if (seat === 'cast') { crew.season.me = m.value; castPeople(); sendJoin(); save(); } show($('main').getAttribute('data-show')); }); if (crew.season.begun) setTimeout(sendJoin, 1500); }
    base = true; setupPeople();
    renderChips();
    $('#wait').hidden = true;
    renderPanel(); setSheet(sheetOn() ? 0 : 1); resize(); fitAll(true);   // a fresh page: the map with nothing open, everything in view (Tom, 2026-12-03: "every time that I refresh, it always takes me back with the events tab open ... Can it just be no tabs open? ... And all fully everything in view")
    if (chan) chan.postMessage({ t: 'hello' });
    liftSplash();
  }
  function liftSplash() { const sp = $('#splash'); if (!sp) return; requestAnimationFrame(() => requestAnimationFrame(() => { sp.classList.add('gone'); setTimeout(() => sp.remove(), 400); })); }   // the loading cover goes once the island is on the map
  setTimeout(liftSplash, 10000);                                  // and after ten seconds whatever happens, so an error is never hidden
  const frame = $('#game');
  let ready = false; try { ready = !!(frame.contentWindow && frame.contentWindow.G && frame.contentDocument.readyState === 'complete' && frame.contentWindow.G.boot); } catch (e) { ready = false; }
  if (ready) start(); else frame.addEventListener('load', start);
  /* THE TEST SEASON (Tom, 2026-12-08: "let's start the test, get the data that we need"). Two hooks for tests/season_run.py, which plays
     computer players through a whole season on a clock of its own (window.top.__vt, read by Date.now there). simRun steps the island
     the way a frame does, a sixtieth of a second each, without drawing; when nobody is walking or working it skips ahead to the next
     moment someone will look up (a minute at most). simStock counts what a tribe's camp still has on its plants. */
  function simRun(ms) { const T = window.top, end = T.__vt + ms; let n = 0;
    while (T.__vt < end) { const busy = people.some(p => p.seen && p.job && (p.job.stage !== 'work' || p.moving)); let k = 1;   // (someone only strolling about camp is not busy: the stroll waits; nor is someone standing at a job until its time is up)
      if (!busy) { k = 3600; people.forEach(p => { if (p.seen && p.job && p.job.stage === 'work') { k = Math.min(k, Math.max(1, p.job.until - tick)); return; } if (isBot(p) && p.seen && !(p.cast.bot && p.cast.bot.off)) k = Math.min(k, Math.max(1, Math.floor(p.botWait == null ? 1 : p.botWait))); }); k = Math.max(1, Math.min(k, Math.ceil((end - T.__vt) * 0.06)));
        if (k > 1) { people.forEach(p => { if (p.botWait > 0) p.botWait -= k - 1; }); tick += k - 1; T.__vt += (k - 1) * 1000 / 60; } }
      tick++; T.__vt += 1000 / 60; movePeople(); stepRoutes(); stepBots(); n++; }
    return n; }
  function simStock(tribe) { const p = people.find(q => isBot(q) && q.cast.tribe === tribe && q.home), L = p && botLand(p), now = Date.now(); if (!L) return null;
    const PM = (G && G.SURVIVOR_PALM) || { each: 1, gaps: [8] }, pm = crew.palms || {}; let nuts = 0, fronds = 0, bare = 0, leaves = 0, canes = 0, sticks = 0;
    L.palms.forEach(q => { const k = q[0] + ',' + q[1], o = pm[k] || [0, 0], f = frondsOf(k, now); fronds += f; if (f < 1) bare++; else nuts += PM.each - GROW(o[0], o[1], PM.each, palmGapsAt(q[0], q[1], PM), now)[0]; });
    L.pines.forEach(q => { leaves += leavesOf(q[0] + ',' + q[1], now); }); L.canes.forEach(q => { canes += canesAt(q[0] + ',' + q[1], now).left; }); L.trees.forEach(q => { sticks += stickN(q); });
    return { nuts, fronds, bare, leaves, canes, sticks, palms: L.palms.length, pines: L.pines.length, stands: L.canes.length }; }
  window.CREWVIEW = { simRun, simStock, tags() { return drawnTags; }, eventsMissing, scoreSources() { /* tests: what is earning points now */ return scoreSources().map(q => ({ key: q.key, tribe: q.tribe ? q.tribe.name : null, cat: q.cat, v: q.v, rate: q.rate, lvl: q.lvl, fires: q.fires })); }, lookOf(n) { /* tests: the record a person is drawn from on this map (the views match) */ const p = person(n); if (!p) return null; const l = lookOf(p); return { hand: l.hand, side: l.side, swing: l.swing, swingDir: l.swingDir, boat: l.boat, crouch: !!p.crouch, style: l.style && l.style.id }; }, castSent() { return lastCast; }, tables() { /* tests: the host page's own tables from the catalogue */ return { CATS, HOLDS, SLEEP, BOTS, BRAIN, EATS, BOT_CARRY, KINDS, CAMP, BOXK, BUILT, WELLS, STAND, PLACES, TRIPS, PRIZE_BOXES: BOXES, BOATS: { RIDE, WALKIN, BOARD_GAP, OUT_GAP, SHORE_FAR, BOAT_MIN, OPEN_SAIL, OPEN_IN, FILM1, FILM2 }, GRACE }; }, standOf(n) { /* tests: where a player stands */ return standOf(person(n)); }, setStandOf(n, k) { setStand(person(n), k); renderPanel(); }, setLeaveOf(n, on) { setLeave(person(n), on); }, movePlayerHome(n) { /* tests: Move, by hand, one player home, at once */ return !!makeTrip([person(n)], 'camp', true, n); }, showTile(x, y, z) { /* tests: the map flown in close on a tile of the island */ setMode('island'); const q = wpx('world', x, y); flyTo(q[0] + 8, q[1] + 8, z || 5); }, poseOf(n) { /* tests: the pose record sent on to everyone else's screen */ const p = person(n); return p ? poseOf(p) : null; }, thereAny() { /* tests: is any moved group standing where it was sent */ return trips.some(t => t.phase === 'there'); }, closeOn(n, z) { /* tests: the map flown in close on someone */ const p = person(n); if (p && p.seen) { follow = p.who; flyTo(p.px + 8, p.py + 8, z || 5); } return !!p; }, openGround(g) { /* tests: the card a tap on a thing lying on the ground opens */ sel = { ground: [g.x, g.y, g.item, g.by] }; renderCard(); return document.querySelector('#card') ? document.querySelector('#card').textContent : null; }, tripGo(name, how) { /* tests: what Events' Send home or Let them roam does to the group at that place */ const g = trips.find(t => t.name.includes(name) && t.phase === 'there'); if (!g) return false; if (how === 'roam') tripRoam(g); else tripHome(g); renderPanel(); return true; }, sleeper(n, on) { /* tests: this device's player (as the seat does it), who has left the game lying on their own mat (on false: a step off it) */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c); p.seen = true; p.x = p.home.x; p.y = p.home.y; p.matAt = { map: 'world', x: p.home.x, y: p.home.y }; if (on === false) p.x += 1; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real; }, sleepTick() { sleepTick(); }, sitter(n) { /* tests: this device's player, out of the game, in a chair of the camp's built where they stand */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c); p.seen = true; p.x = p.home.x + 2; p.y = p.home.y; crew.things.push({ id: 'tchair', map: 'world', x: p.x, y: p.y, kind: 'chair', holds: null, found: null }); p.chair = { map: 'world', x: p.x, y: p.y }; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real; }, benchPair(n, m) { /* tests: this device's player and a computer player that has logged off, side by side on a bench built where they stand */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c), o = people.find(q => q.who === m); p.seen = o.seen = true; p.x = p.home.x + 2; p.y = p.home.y; o.x = p.x + 1; o.y = p.y; crew.things.push({ id: 'tbench', map: 'world', x: p.x, y: p.y, kind: 'bench', holds: null, found: null }, { id: 'tbenchr', of: 'tbench', map: 'world', x: o.x, y: o.y, kind: 'bench', holds: null, found: null }); p.chair = { map: 'world', x: p.x, y: p.y }; o.chair = { map: 'world', x: o.x, y: o.y }; o.cast.bot = o.cast.bot || { v: 1, t: Date.now(), fed: 0 }; { const d = new Date(), hr = d.getHours() + d.getMinutes() / 60; o.cast.sched = 'casual'; o.cast.shift = Math.round((hr - 3) * 60); }   /* its hours are over: it stays logged off */ o.cast.bot.off = { where: 'chair', x: o.x, y: o.y }; o.job = null; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real && sitting(p) && sitting(o); }, benchUp(m) { const o = people.find(q => q.who === m); o.chair = null; o.x += 3; }, botOff(n) { const p = people.find(q => q.who === n); return p ? { off: p.cast.bot && p.cast.bot.off || null, seen: !!p.seen, mat: p.cast.bot && p.cast.bot.matAt || null, job: p.job ? p.job.kind : null } : null; }, sitOf(n) { const p = people.find(q => q.who === n); return p && p.cast.sit ? { v: p.cast.sit.v, sitting: sitting(p) } : null; }, sleepOf(n) { const p = people.find(q => q.who === n); return p && p.cast.sleep ? { v: p.cast.sleep.v, asleep: asleep(p), why: { real: !!p.real, leave: !!onLeave(p), away: !!p.away, trip: !!tripOf(p), gone: Date.now() - (lastAlive[p.who] || 0) > GRACE, mat: onOwnMat(p), map: p.map } } : null; }, botsCfg: BOTS, botLand2(n) { const p = people.find(q => q.who === n), L = p && botLand(p); if (!L) return null; const c = nearestOf(p, L.canes, () => true), b = c ? nearest(c[0], c[1], (x, y) => walkable(x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y), 3) : null; return { stones: L.stones.length, shore: L.shore.length, cane: c, beside: b ? [b.x, b.y] : null }; }, torchSpot(n) { const p = people.find(q => q.who === n); return p ? torchSpot(p) : null; }, frondsOf(k) { return frondsOf(k, Date.now()); }, botPalms(n) { const p = people.find(q => q.who === n), L = p && botLand(p); return L ? L.palms : []; }, botCook(n) { const p = people.find(q => q.who === n), pl = p && cookPlan(p, Date.now()); if (!pl) return false; if (p.job) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; } botCook(p, pl); return !!p.job; }, botPack(n) { const p = people.find(q => q.who === n); return p ? Object.assign({}, botPack(p.cast)) : null; }, botThirst(n) { const p = people.find(q => q.who === n), W = p && botThirst(p.cast); return W ? { v: W.v, lvl: lvlOfW(W.v), fed: W.fed, can: W.can } : null; }, brain: BRAIN, botScores(n) { const p = people.find(q => q.who === n); return p ? botScores(p, Date.now()).map(q => ({ kind: q.kind, need: q.need, score: q.score })) : null; }, botSpot(n) { const p = people.find(q => q.who === n); return p ? botSpot(p) : null; }, botDrop(n) { const p = people.find(q => q.who === n); if (p && p.job) { p.route = null; botDone(p); } }, botThink(n) { const p = people.find(q => q.who === n); if (!p) return null; if (p.job) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; botToolsBack(p); } p.route = null; botThink(p); return p.job ? p.job.kind : null; }, botRegard(n, names) { const p = people.find(q => q.who === n); return p ? botRegard(p, names) : null; }, botPick(n, names) { const p = people.find(q => q.who === n); return p ? botPick(p, names) : null; }, botJob(n) { const p = people.find(q => q.who === n); return p && p.job ? { kind: p.job.kind, stage: p.job.stage } : null; }, whereIs(n) { const p = people.find(q => q.who === n) || person(n); return p ? { x: p.x, y: p.y, home: p.home ? { x: p.home.x, y: p.home.y } : null, tribe: p.cast ? p.cast.tribe : null, seen: !!p.seen, away: !!p.away } : null; }, fillAll(plain) { /* tests: six on every tribe, as a season used to start (computer players; plain: players nobody plays yet) */ const S = crew.season; if (S && !S.begun && SEA) { S.tribes.forEach((t, ti) => { if (plain) { while (SEA.add(S, ti)); } else SEA.fill(S, ti); }); S.cast.forEach(c => { if (c.cpu) c.sched = 'always'; }); save(); renderPanel(); } },   /* (in the tests every computer player is on every hour, unless a test gives it a schedule) */ toolsOf(who) { /* tests: THE TOOLS GO HOME */ const p = people.find(q => q.who === who) || person('YOU'); return p ? { who: p.who, tools: p.tools || {}, tribe: (p.tribe || {}).name } : null; }, strip(name) { stripPlayer(name); }, gone(who) { const p = people.find(q => q.who === who) || person('YOU'); if (p) lastAlive[p.who] = Date.now() - GRACE - 1000; watchTools(); }, path(a, b) { /* tests: the walking path between two tiles */ const r = findPath(a, b); return r ? r.length : null; }, bots() { /* tests: what each computer player is doing */ return people.filter(isBot).map(p => ({ who: p.who, tribe: p.cast.tribe, job: p.job ? [p.job.kind, p.job.stage].join(' ') : null, belly: p.cast.bot ? stepOfV(botBelly(p.cast).v) : null, fed: p.cast.bot ? p.cast.bot.fed : 0, x: p.x, y: p.y, home: p.home, free: botFree(p), wait: Math.round(p.botWait || 0) })); }, botHurry(n) { /* tests: nobody waits before looking at the list */ people.forEach(p => { if (isBot(p)) p.botWait = Math.random() * (n || 30); }); }, botLand(i) { const p = people.find(q => isBot(q) && q.cast.tribe === i); const L = p && botLand(p); return L ? { palms: L.palms.length, trees: L.trees.length, rocks: L.rocks.length } : null; }, botMode(v) { crew.season.rules.bots = v; }, botHungry(h) { /* tests: every belly as if h hours had gone by */ crew.season.cast.forEach(c => { if (!c.bot) c.bot = { v: 0, t: Date.now(), fed: 0 }; c.bot.t -= h * 3600000; c.bot.next = 0; }); }, tellGame() { /* tests: tell the game who its player is, as picking a name does */ sendJoin(); }, torchCount() { /* tests: every torch that still counts, lying, standing or held */ return torchesInWorld(); }, tc() { /* tests: the vote as it stands */ return tc ? { round: tc.round, tied: tc.tied || null, votes: tc.votes.length, dead: tc.dead || null, safe: tc.safe || [], out: tc.order ? tc.order.out || null : null, how: tc.order ? tc.order.how || null : null, tie: tc.order ? tc.order.tie || null : null, voters: votersNow().map(o => o.p.who) } : null; }, voteAs(by, name) { /* tests: a vote written down without the walk to the booth */ castVote(by, name, null); }, stages() { return (G && G.SURVIVOR_STAGES) || null; }, tiles(x0, y0, x1, y1) { /* tests: the tiles of a box, and whether each can be walked */ const out = []; for (let y = y0; y <= y1; y++) { const r = []; for (let x = x0; x <= x1; x++) r.push([tileOf('world', x, y), walkable(x, y) ? 1 : 0]); out.push(r); } return out; }, journey() { /* tests: the box a trip is fitted to, and where it sits on the screen */ const b = journeyBox(); return { box: b, scr: b ? [b[0] * T * view.s + view.x, b[1] * T * view.s + view.y, (b[2] + 1) * T * view.s + view.x, (b[3] + 1) * T * view.s + view.y] : null, W, seen: seenH(), flying: !!fly, free: boardFree, room: ROOM, cast: people.filter(q => q.cast && q.seen && !q.away).map(q => [q.px * view.s + view.x, q.py * view.s + view.y]) }; }, torchesOut(n) { /* tests: what the host does by hand with Items, Torch, On the ground: a torch on n open squares inside each Tribal ring, by the way in */ (G.TRIBAL_SETS || []).forEach(S => { let k = 0; for (let r = 2; r < 9 && k < n; r++) for (let y = S.gateIn.y - r; y <= S.gateIn.y + r && k < n; y++) for (let x = S.gateIn.x - r; x <= S.gateIn.x + r && k < n; x++) { if (!S.inside(x, y) || S.at(x, y) !== 'Qd' || (crew.ground || []).some(g => g.x === x && g.y === y) || (Math.abs(x - S.gateIn.x) + Math.abs(y - S.gateIn.y)) % 2) continue; (crew.ground = crew.ground || []).push({ map: 'world', x, y, item: 'torch', by: 'HOST', crew: true }); k++; } }); save(); return (crew.ground || []).length; }, snuffWalk(n) { snuffWalk(n); }, labDbg() { return (labDbg || []).map(l => [l.id, Math.round(l.x), Math.round(l.y), Math.round(l.size), l.at ? l.at.map(v => typeof v === 'number' ? Math.round(v) : v) : null]); }, labUI() { return labelUI; }, labels() { return Object.keys(labA).filter(k => labA[k] > 0); }, skipOpening(home) { if (opening) finishOpening(); if (home) { trips = trips.filter(g => !g.opening); dropHost(); moored = {}; people.forEach(p => { if (!p.cast) return; p.hold = false; p.away = false; p.spot = null; p.x = p.home.x; p.y = p.home.y; p.trail = []; snap(p); }); renderPanel(); } }, opening() { return opening ? { gap: opening.gap, hostFrom: opening.hostFrom, centre: opening.centre, sea: opening.sea, marks: opening.cast.map(p => p.mark), phase: opening.phase, t: opening.t, boats: opening.boats.map(b => ({ at: b.at, dock: b.dock, n: b.list.length, inBoat: b.list.filter(p => p.away).length })), centre: opening.centre, gap: opening.gap } : null; }, boats() { return { docks: docks.length, moored: Object.keys(moored).length, trips: trips.map(g => ({ phase: g.phase, t: g.t, opening: !!g.opening, groups: g.groups.map(q => ({ dock: q.dock || null, away: q.list.filter(o => o.p.away).length, n: q.list.length })) })) }; }, view() { return { x: view.x, y: view.y, s: view.s }; }, route(a, b) { const t0 = performance.now(), r = waterRoute(a, b); return { ms: Math.round(performance.now() - t0), r, dry: r.slice(1, -1).filter(q => !SEA_CH.includes((G.islandChart[Math.floor(q[1] / (G.islandScale.down / G.islandChart.length))] || '')[Math.floor(q[0] / (G.islandScale.across / G.islandChart[0].length))])).length, trip: lastTrip() ? { phase: lastTrip().phase, route: lastTrip().route } : null }; }, followInfo() { const trip = lastTrip(), b = trip && (boatAt(trip, trip.groups[0]) || boatAt(trip)); return trip ? { risk: riskOn(), groups: (trip.groups || []).length, minS, s: view.s, free: boardFree, phase: trip.phase, boat: b, scr: b ? [view.x + b[0] * T * view.s, view.y + b[1] * T * view.s] : null, W, H } : null; }, trips() { return trips.map(g => ({ who: g.who, name: g.name, phase: g.phase, n: g.list.length, groups: g.groups.length, event: g.event, home: g.home })); }, gath() { return gath ? { phase: gath.phase, set: !!gath.set, shut: !!(TSET() && TSET().shut), n: gath.list.length, tribes: gath.tribes.length, marks: gath.list.map(o => [o.p.who, o.mark ? o.mark.x : null, o.mark ? o.mark.y : null, o.p.x, o.p.y, !!o.p.real, !!o.p.sat || !!o.p.seat]) } : null; }, tick(who) { who.forEach(w => typeof w === 'number' ? movePick.add(w) : pickPeople.add(w)); renderPanel(); },  setSeat(v) { seat = v; try { localStorage.setItem('survivor-seat', v); } catch (e) { /* fine */ } if (crew.season.begun) castPeople(); else setupPeople(); show($('main').getAttribute('data-show')); }, get HG() { return HG; }, get roamerAt() { return roamer ? [roamer.x, roamer.y] : null; }, openMove(who) { movePick.clear(); pickPeople.clear(); (who || crew.season.tribes.map((t, i) => i)).forEach(w => typeof w === 'number' ? movePick.add(w) : pickPeople.add(w)); if (admin) openMenu(false); tab = 'cast'; moveSheet = true; setSheet(1); renderPanel(); paintTools(); resize(); }, areas() { return allAreas().map((a, i) => ({ name: a.name, isle: a.isle, kind: a.kind, idx: i })); }, tagAll() { return Object.keys(tagMemo.at).map(k => [k].concat(tagMemo.at[k].map(v => Math.round(v * 10) / 10))); }, tagPlaces() { return Object.keys(tagMemo.at).filter(k => k[0] === 'L' || k[0] === 'I').map(k => [k.slice(1), tagMemo.at[k][0], tagMemo.at[k][1]]); },
    pickLanding(id) { const L = LANDINGS.find(q => q.id === id); pickPlace = { name: L.name, at: landingAt(L), landing: L.id }; renderPanel(); },
    pickArea(n) { const a = allAreas().find(q => q.b.name === n); pickPlace = { name: a.name, at: a.at, area: a.b.name }; renderPanel(); },
    landings() { return LANDINGS.map(L => [L.id, landingAt(L)]); },
    goIsle(i) { fitLandings(i); },
    get roamer() { return roamer; }, get centred() { return centred(); }, get body() { return HG; }, get crew() { return crew; }, get mode() { return mode; }, view, people, tap, wpx, layers, person, tileOf, setMode };   // for tests
  requestAnimationFrame(draw);
})();
