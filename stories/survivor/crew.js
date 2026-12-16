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
  /* THE GAME'S TABLES, OR THE CATALOGUE'S (before the hidden game has loaded): one place, so no number is written twice here */
  const TAB0 = {}, TAB = n => (G && G['SURVIVOR_' + n]) || TAB0[n] || (TAB0[n] = (C => ({ BELLY: () => C.TUNE.belly, THIRST: () => C.TUNE.thirst, FISH: () => C.TUNE.fishing, FIRE: C.VIEWS.FIRE, FOOD: C.VIEWS.FOOD, PALM: C.VIEWS.PALM, FROND: C.VIEWS.FROND, LEAF: C.VIEWS.LEAF, BAMBOO: C.VIEWS.BAMBOO, STONE: C.VIEWS.STONE, WORD: C.VIEWS.WORD, BUILDS: () => C.BUILDS, BOXES: () => C.BOXES, LIGHT: () => ({ r: C.TUNE.map.light }) })[n]())(window.SURVIVOR_CATALOG));

  /* ---------------- what can be placed, and what can be hidden inside ---------------- */
  const KINDS = window.SURVIVOR_CATALOG.VIEWS.KINDS();            // what something can be hidden in (catalog.js, FIXTURES)
  const VEILS = window.SURVIVOR_CATALOG.VEILS;                     // the looks a thing can be disguised as (catalog.js)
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
  const builtLine = c => c.kind === 'well' ? 'Water' : c.kind === 'site' ? cap(kindName(c.makes)) + ', ' + (() => { const n = typeof c.need === 'number' ? { bamboo: c.need } : (c.need || {}), g = typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {}); return Object.keys(n).map(k => (g[k] || 0) + ' of ' + n[k] + ' ' + itemName(k).toLowerCase()).join(', '); })() : c.kind === 'torchstand' ? (c.torches || []).length + ' of 6 torches' + ((c.torches || []).length ? ': ' + c.torches.join(', ') : '') : c.kind === 'woodrack' ? (c.wood || 0) + ' of ' + ((TAB('BUILDS')).woodrack || { holds: 16 }).holds + ' firewood' : (c.spots && c.spots.length ? c.spots.map(itemName).join(', ') : 'Nothing on it');
  const BX = () => (G && G.survivorBox) || null;
  const boxLine = c => { const B = BX(), sl = B ? B.slots(c) : (c.slots || []); return (c.held ? c.held + ' is carrying it. ' : '') + (sl.length ? sl.map(q => itemName(q[0]) + ' ' + q[1]).join(', ') : 'Empty'); };
  const catOf = id => (CATS.find(c => c[1].some(q => q[0] === id)) || CATS[CATS.length - 1]);
  const kindName = k => k === 'spot' ? 'bush' : (KINDS.concat(CAMP, BOXK, BUILT).find(q => q[0] === k) || ['', (window.SURVIVOR_CATALOG.BUILDS[k] || window.SURVIVOR_CATALOG.CRAFTS[k] || {}).name || k])[1].toLowerCase();   // (a build the host cannot place, the players' fire pit, by its own name)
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
    if (first) { state.preset = first[0]; state.name = first[0]; state.text = first[1]; powerDefaults(state, first[2]); }
    else { state.preset = ''; state.name = ''; if (id !== 'note') state.text = ''; }
  }
  /* THE ADVANTAGE BUILDER (Tom, 2026-12-14, 15:07 to 15:18): an idol or advantage carries its effect, its window at Tribal and how long it
     is good (pw). The effect comes with the type picked; the window and the good-until the host can change. catalog.js POWERS. */
  const POW = window.SURVIVOR_CATALOG.POWERS;
  function powerDefaults(state, eff) { state.eff = eff || 'other'; const E = POW.effects[state.eff] || POW.effects.other; state.when = E.when; state.until = state.until || POW.untilDefault; state.revote = E.revote; }
  const pwOf = state => { const E = POW.effects[state.eff || 'other'] || POW.effects.other, o = { eff: state.eff || 'other', when: state.when || E.when, until: state.until || POW.untilDefault }; if (E.revote != null) o.revote = state.revote != null ? !!state.revote : E.revote; return o; };
  const holdOf = state => !state.holds ? null : PRESETS[state.holds]
    ? { type: state.holds, kind: state.preset || OWN, name: (state.name || '').trim().slice(0, NAME_MAX), text: (state.text || '').trim().slice(0, TEXT_MAX), pw: pwOf(state) }
    : Object.assign({ type: state.holds, text: state.holds === 'note' ? (state.text || '').trim() : '' }, state.holds === 'key' && state.key ? { key: state.key } : {});   // a key: which hiding place it opens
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
  const HOSTS = ['season', 'schedule', 'weather', 'play', 'jour', 'floor', 'hostPack', 'buffs', 'splits', 'posts'];   // (a challenge game, a journey and the floor are the host's too: 2026-12-11)   // (the weather is the host's: Tom, 2026-12-09)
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
  const TABS = { room: [['cast', 'Tribes'], ['score', 'Score'], ['place', 'Items'], ['talk', 'Talk'], ['live', 'Events']], setup: [['cast', 'Season'], ['roster', 'Players']] };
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
  /* WHAT BUFF A PLAYER WEARS NOW (the Merge event, 2026-12-11). Their tribe's colour; bare-headed ('b' and the colour) once they have dropped
     it; the new colour once they have opened the wrapped one. crew.buffs is the host's: { color, bare: {id}, open: {id: colour}, out } */
  const buffOf = c => { const B = crew.buffs, tr = crew.season.tribes[c.tribe] || crew.season.tribes[0]; if (B && B.open && B.open[c.id] != null) return B.open[c.id]; if (B && B.bare && B.bare[c.id]) return 'b' + tr.color; return tr.color; };
  function restyle() { people.forEach(p => { if (!p.cast || !G.survivorLook) return; const b = buffOf(p.cast); p.style = G.survivorLook(p.cast.look, b, true, false); p.bare = G.survivorLook(p.cast.look, b, false, false); }); lastCast = ''; lastHostCast = ''; sendJoin(); }
  function castPeople() {
    const S = crew.season, was = people.find(p => p.real); people.length = 0; const spots = {};
    S.cast.forEach(c => {
      const tr = S.tribes[c.tribe], list = spots[c.tribe] || (spots[c.tribe] = campSpots(tr.camp, S.cast.filter(q => q.tribe === c.tribe).length + 2)), at = list.shift() || { x: 0, y: 0 };
      const p = { who: c.name, cast: c, tribe: tr, style: G.survivorLook(c.look, buffOf(c), true, false), bare: G.survivorLook(c.look, buffOf(c), false, false), map: 'world', x: at.x, y: at.y, home: at, dir: 'down', seen: true, wait: 20 + Math.random() * 240, last: null, trail: [], has: [] };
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
    if (chan) chan.postMessage({ t: 'join', me: c ? { id: c.id, name: c.name, tribe: S.tribes[c.tribe].name, look: c.look, buff: buffOf(c), at: p.home, waiting: sentWait, here: p.seen && p.map === 'world' && !p.away ? { x: p.x, y: p.y } : null } : null });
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
    if (m.deeds && p.cast) p.cast.deeds = Object.assign(p.cast.deeds || {}, m.deeds);
    if (m.doer && p.cast) p.cast.doer = Object.assign({}, m.doer);   // the jobs that pay their doer, as their game counts them   // what they have done for the tribe, as their game counts it (the computer players' votes)
    p.tools = m.tools || {}; p.gameName = m.me || 'YOU'; p.holds = Array.isArray(m.holds) ? m.holds : []; p.diary = Array.isArray(m.diary) ? m.diary : null;              // what tools ride with them, and what their game calls itself (THE TOOLS GO HOME)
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
      else if (d.t === 'bid') { auctionBid(d.me, !!d.all); }
      else if (d.t === 'fire') { fireIn(d.me, d.flame, d.done); }   // a fire-maker's flame (the phone game)   // a bid from a player's game (the auction)
      else if (d.t === 'alive') { const was = lastAlive[d.who] || 0; lastAlive[d.who] = Date.now(); if (d.act) lastAct[d.who] = d.act; if (Date.now() - was > GRACE && was) backToBooth(d.who); }
      else if (d.t === 'zorro') zorroHeard(d);   // Zorro's sword (data.js): breaks one thing, or knocks a player back
      else if (d.t === 'play' && d.what === 'buff') buffOpened(d.who);   // a player opened their wrapped buff (the Merge event)
      else if (d.t === 'play') playHeard(d);   // the tile hunt and the journey dig (below): a board done, an answer, a dig's end
      else if (d.t === 'power') { if (d.pass) passPower(d.by); else playPower(d.by, d.name, d.on); }   // an idol or advantage from a player's screen (2026-12-14)
      else if (d.t === 'voted' && d.exile) exileVoted(d.by, d.for);   // a vote in the Exile ballot (2026-12-15)
      else if (d.t === 'voted') heardVoted(d);   // the player on this device has written a name in the booth
      else if (d.t === 'clip') clipIn(d);   // a booth confessional, one take (2026-12-15)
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
    const c = thingAt(map, x, y); if (c && c.kind !== 'spot' && c.kind !== 'chair' && c.kind !== 'bench' && c.kind !== 'platform' && c.kind !== 'shelter') return true;
    return people.some(p => p.seen && p.map === map && p.x === x && p.y === y);
  }
  function wander(p) {
    if (p.moving) return;
    if (p.wait > 0) { p.wait--; return; }
    const fa = !p.host && p.map === 'world' && G && G.survivorInArea ? areaOf(p) : null, fin = fa && G.survivorInArea(fa, p.x, p.y);   // inside their area: never a step out of it (2026-12-14)
    const base = p.spot || p.home, ok = STEPS.filter(q => !(fin && !G.survivorInArea(fa, p.x + q[0], p.y + q[1])) && (!base || Math.max(Math.abs(p.x + q[0] - base.x), Math.abs(p.y + q[1] - base.y)) <= 8) && !blocked(p.map, p.x + q[0], p.y + q[1]) && (!q[0] || !q[1] || (!blocked(p.map, p.x + q[0], p.y) && !blocked(p.map, p.x, p.y + q[1]))));
    if (!ok.length) { p.wait = 40; return; }
    const q = (p.last && ok.includes(p.last) && Math.random() < 0.72) ? p.last : ok[Math.floor(Math.random() * ok.length)];
    p.trail.push([p.map, p.x, p.y]); if (p.trail.length > 14) p.trail.shift();
    p.x += q[0]; p.y += q[1]; p.dir = q[2]; p.last = q; p.pace = 2;
    const w = (G.WARPS[p.map] || []).find(o => o.x === p.x && o.y === p.y);
    if (w) { const back = p.trail.pop(); if (back) { p.x = back[1]; p.y = back[2]; } p.last = null; }   // (there are no doors on the set)
    p.wait = Math.random() < 0.7 ? 0 : 40 + Math.random() * 160;
  }
  const { BOTS, botsMode, isBot, botFree, stepOfV, botBelly, GK, dayKey, botLand, palmGapsAt, botClaim, nearestOf, botPack, botToolsBack, EATS, cookPlan, botCook, GROW, frondsOf, leavesOf, torchSpot, botDone, BRAIN, lvlOfW, botThirst, stickN, canesAt, botSpot, botPlace, botNext, lackOf, botScores, botThink, botRegard, botPick, stepBots } = window.SURVIVOR_BOTS;   // (crew_bots.js, loaded before this file)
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
  function hush() { if (HG && HG.input) ['left', 'right', 'up', 'down', 'run', 'a', 'b', 'boot'].forEach(k => { HG.input.release('map:' + k); HG.input.release('con:' + k); }); }
  function roamDrop(x, y, face) {
    bootBody(() => {
      if (!bodyFree()) return say('The game is busy. Answer it first.');
      HG.ISLAND.go({ x, y }, 'YOU ARE IN THE GAME'); if (face && HG.player) HG.player.dir = face; const at = bodyAt(); if (!at) return;
      dropHost();                                                // his body is the host now: no stand-in beside it
      hostArea(at);                                              // held in the area he is dropped in, as a player is (2026-12-14)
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
    HG.ISLAND.go({ x: from.x, y: from.y }, false); const at = bodyAt(); if (!at) return false; hostArea(to);
    if (!roamer) roamer = { who: 'HOST (you)', host: true, roam: true, style: G.STYLES.host, map: 'world', x: at.x, y: at.y, dir: 'down', seen: true, hold: true, trail: [], has: [] };
    roamer.x = at.x; roamer.y = at.y; roamer.trail = []; if (!people.includes(roamer)) people.push(roamer); snap(roamer); dropHost(); lastCast = '';
    roamTo = (to.x !== at.x || to.y !== at.y) ? { x: to.x, y: to.y } : null; stuck = 0; path = null; tries = 0; learned.clear(); renderChips();
    return true;
  }
  /* ZORRO'S AREA (Tom, 2026-12-14, 06:51: "apply all the bounds rule to zorro same as players. So I can feel it"): the area round the spot he
     is dropped or walked in to; his own game holds him at its edge (game_bounds.js), and his taps plan their way inside it */
  function hostArea(at) { try { if (HG && HG.survivorAreaAt) HG.survivorArea = HG.survivorAreaAt(at.x, at.y); } catch (e) { /* fine */ } }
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
  /* the game's own rules for a step (the water: your camp's buoys, the backpack, a pier you can't climb; Tom, 2026-12-12, 18:38: "the
     navigation in host view gets messed up ... I can't tap anymore to move him": swimming, the path was planned by the land's rules) */
  const hgFenced = (a, x, y) => { try { const A = HG && HG.survivorArea; return !!(A && HG.survivorInArea(A, a.x, a.y) && !HG.survivorInArea(A, x, y)); } catch (e) { return false; } };   // past his area's edge
  const hgBlocked = (x, y) => { try { const w = HG && HG.map && HG.map.world; return !!(w && HG.things && HG.things.blocked && HG.things.blocked(HG.mapId, x - w.x0, y - w.y0)); } catch (e) { return false; } };
  function findPath(a, to) {
    const walled = c => { const r = c.of ? crew.things.find(q => q.id === c.of) : c; return !!(r && r.walls); }, things = new Set(crew.things.filter(c => c.map === 'world' && c.kind !== 'chair' && c.kind !== 'bench' && c.kind !== 'platform' && (c.kind !== 'shelter' || walled(c))).map(c => pk(c.x, c.y)));   // (a finished hut is walked round, 2026-12-12)   // (a chair is stepped onto, to sit)
    const open = (x, y) => { const t = HG ? HG.islandGround(x, y) : tileOf('world', x, y); return t != null && !(HG ? HG.SOLID : (G.FOOT_SOLID || G.SOLID)).has(t) && !learned.has(pk(x, y)) && !things.has(pk(x, y)) && !hgBlocked(x, y) && !hgFenced(a, x, y); };   // the host's own game knows the ground best; without it, this page's copy of the island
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
    if (roamer && HG.S && HG.STYLES) { const st = G.STYLES[HG.S.flags.swordHip ? 'host_hip' : 'host']; if (st && roamer.style !== st) { roamer.style = st; lastCast = ''; } }   // his sword on his hip shows on this map and on everyone's screen
    if (steerPend && !steer && pts.size === 1 && performance.now() - steerPend.t > 170) steer = spotOf(steerPend.x, steerPend.y);   // held still long enough: steer
    const con = $('#hostcon'), ask = !bodyFree() && !(hostSeat() && $('main').getAttribute('data-show') !== 'crew');
    if (con.hidden !== !ask) { con.hidden = !ask; if (ask) { hush(); roamTo = steer = null; } }
    if (ask) { PAINT().mirror($('#hostscreen'), HG.cv); return; }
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
  /* the small console (his game wants an answer, or he is under the water): A and B tap; the arrows are held while the finger is down,
     so he can swim a dive from the Host side too (Tom, 2026-12-12, 18:38: "re-look at the controls in the host view and make sure that
     there's nothing that can prevent them from working"; under the water it had only up and down, tapped) */
  const ARROW = new Set(['left', 'right', 'up', 'down']);
  $('#hostcon').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'), k = b && b.getAttribute('data-k'); if (!k || !ARROW.has(k) || !HG) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } HG.input.press('con:' + k, k); });
  const conUp = e => { const b = e.target.closest('[data-k]'), k = b && b.getAttribute('data-k'); if (k && ARROW.has(k) && HG) HG.input.release('con:' + k); };
  $('#hostcon').addEventListener('pointerup', conUp); $('#hostcon').addEventListener('pointercancel', conUp);
  $('#hostcon').addEventListener('click', e => { const b = e.target.closest('[data-k]'), k = b ? b.getAttribute('data-k') : 'a'; if (ARROW.has(k) && e.detail !== 0) return; bodyKey(k); });   // (a keyboard Enter on an arrow still taps it)
  const bodyKey = k => { if (!HG) return; HG.input.press('map:' + k, k); setTimeout(() => { if (HG) HG.input.release('map:' + k); }, 110); };
  function movePeople() {
    if (roamer && !people.includes(roamer)) people.push(roamer);  // a new season rebuilds the list: he stays in
    driveBody();
    people.forEach(p => {
      if (!p.seen) return;
      if (!p.real && !p.hold && !onLeave(p) && !p.job && !(p.cast && p.cast.bot && p.cast.bot.off)) wander(p);   // (logged off on a mat or in a chair: still)
      if (!p.real && !p.host && !p.hold && p.cast && p.map === 'world' && G && G.survivorInArea) {   // THE EDGE holds the computer players too: a step out of their area is taken back
        const a = areaOf(p), k = p.x + ',' + p.y;
        if (a && p.fenceK !== k) { if (G.survivorInArea(a, p.x, p.y)) { p.fenceIn = { x: p.x, y: p.y }; p.fenceK = k; } else if (p.fenceIn && p.fenceA === a && Math.max(Math.abs(p.x - p.fenceIn.x), Math.abs(p.y - p.fenceIn.y)) <= 2) { p.x = p.fenceIn.x; p.y = p.fenceIn.y; p.last = null; p.route = null; } else { p.fenceIn = null; p.fenceK = k; } p.fenceA = a; }
      }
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
  /* TORCHES COME TO TRIBAL BY THEMSELVES (Tom, 2026-12-15, 16:52): when Tribal starts, a torch of anyone there that is not with them,
     in a camp torch stand or lying away from the set, is moved to the way in, as the host's Bring their torches does. */
  function torchesCome() { const S = TSET(); if (!S || !gath || !gath.set) return; const names = new Set(gath.list.map(o => o.p.who).concat(gath.list.map(o => o.p.gameName).filter(Boolean)));
    crew.things.forEach(t => { if (t.kind !== 'torchstand' || !Array.isArray(t.torches)) return; t.torches.filter(n => names.has(n)).forEach(n => { const lit = !!(t.lit && t.lit[n]); (crew.ground = crew.ground || []).push({ map: 'world', x: t.x, y: t.y, item: lit ? 'torch_l' : 'torch', by: n }); if (t.lit) delete t.lit[n]; }); t.torches = t.torches.filter(n => !names.has(n)); });
    const list = forgotten(); if (!list.length) return save(); const spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y));
    list.forEach(g => { const q = spots.shift(); if (!q) return; g.map = 'world'; g.x = q.x; g.y = q.y; }); save(); renderPanel(); }
  function bringTorches() {
    const S = TSET(), list = forgotten(), spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y)); let n = 0;
    list.forEach(g => { const q = spots.shift(); if (!q) return; g.map = 'world'; g.x = q.x; g.y = q.y; n++; });
    if (n) save(); say(n ? n + (n === 1 ? ' torch is' : ' torches are') + ' at the set now.' : 'No torch to bring.'); renderPanel();
  }
  function torchesFor(S, ps) {
    /* SPARES FOLLOW THE TRIBE (2026-12-15, the demo walk-through): the challenge area is close enough to the other Tribal set to count as
       a trip to it, so its spare torches were laid there; at Tribal the world already had one a player, none came to this set, and the
       computer players stood waiting with no torch. The host's spares lying at another set move to this one first. */
    { const away = (crew.ground || []).filter(g => g.map === 'world' && LIVE.test(g.item) && g.by === 'HOST' && !S.near(g.x, g.y, S.R + 36)), need = ps.filter(p => p.cast && !hasTorch(p)).length;
      if (away.length && need) { const spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y)); away.slice(0, need).forEach(g => { const q = spots.shift(); if (!q) return; g.x = q.x; g.y = q.y; }); save(); } }
    const room = crew.season.cast.filter(c => !c.out).length - torchesInWorld(), due = ps.filter(p => p.cast && !hasTorch(p)).slice(0, Math.max(0, room)); if (!due.length) return 0;
    const spots = torchSpots(S).filter(q => !(crew.ground || []).some(g => g.map === 'world' && g.x === q.x && g.y === q.y)); let n = 0;
    due.forEach(() => { const q = spots[n]; if (!q) return; (crew.ground = crew.ground || []).push({ map: 'world', x: q.x, y: q.y, item: 'torch', by: 'HOST', crew: true }); n++; });
    if (n) { save(); say(n + (n === 1 ? ' torch is' : ' torches are') + ' out at the set.'); } return n;
  }

  const atSet = dest => {
    if (!G || !G.TRIBAL_SET || !dest || !dest.at) return false;
    if (dest.name === PLACES[1][1]) { tsetNow = G.TRIBAL_SET; return true; }
    const ar = dest.area ? allAreas().find(q => q.b.name === dest.area) : null, inBox = q => ar && q.c.x >= ar.box[0] && q.c.x <= ar.box[2] && q.c.y >= ar.box[1] && q.c.y <= ar.box[3];   // an area picked by name: the set inside its outline (2026-12-14: an outline grown past its set put the middle too far off)
    const S = (G.TRIBAL_SETS || []).find(q => inBox(q) || q.near(dest.at.x, dest.at.y, q.R + 30)); if (S) tsetNow = S; return !!S;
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
  const standOf = p => { const c = p && p.cast, S = crew.season; if (!c) return 'in'; if (c.jury) return 'jury'; if (c.out) return 'out'; if (S && S.leave && S.leave[c.id]) return 'leave'; if (S && S.stand && S.stand[c.id]) return S.stand[c.id]; return crew.jour && (crew.jour.who || []).includes(p.who) ? 'journey' : 'in'; };   // (on a journey: where they are, while crew.jour holds them, 2026-12-13)
  function setStand(p, k) { const S = crew.season; S.stand = S.stand || {}; if (!p || !p.cast) return; if (k && k !== 'in') S.stand[p.cast.id] = k; else delete S.stand[p.cast.id]; save(); }
  const evLeaves = K => { const e = ((window.SURVIVOR_EVENTS || {}).EVENTS || []).find(q => q.id === K); return (e && e.leaves) || ['out', 'leave', 'exile']; };   // each event's own list (events.js, leaves)
  const evAdd = new Set();                                          // left behind, and added by hand for this bring-in (by name)
  /* who plays at the challenge, by tribe: brought in, not sitting out */
  function playingCounts() { const n = {}; evCall('challenge').who.forEach(p => { if (standOf(p) === 'sit') return; n[p.cast.tribe] = (n[p.cast.tribe] || 0) + 1; }); return n; }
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
  const GRACE = window.SURVIVOR_CATALOG.TUNE.away.graceMs, lastAlive = {}, lastAct = {};   // lastAct: each game's last button pressed (rest mode's idle, 2026-12-13)   // (catalog.js, TUNE.away)
  function layHome(tr, item) {                                    // onto the sand at the tribe's landing, or the nearest free ground beside it
    const b = tr && G.islandBeach && G.islandBeach(tr.camp); if (!b) return false;
    /* THE SHELTER PLANS GO BACK INTO THE CRATE (Tom, 2026-12-13, 13:43: "if they log off with the plans, they just ... go back into the crate"): the tribe's own starting crate if it has a square free, else any crate at their camp, else the landing as the rest */
    if (item === 'plans' && BX()) { const ti = crew.season ? crew.season.tribes.indexOf(tr) : -1, camp = G.survivorCampOf && G.survivorCampOf(b.x, b.y), cs = crew.things.filter(c => c.kind === 'crate' && c.map === 'world' && BX().room(c, 'plans') > 0 && (c.start === ti || (camp && G.survivorCampOf(c.x, c.y) === camp))).sort((p, q) => (q.start === ti) - (p.start === ti)); if (cs[0] && BX().put(cs[0], 'plans', 1)) return true; } const taken = (x, y) => (crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) || crew.things.some(c => c.map === 'world' && c.x === x && c.y === y);
    return layNear(b, item);
  }
  /* onto the nearest free ground round a spot (the landing; or a shelter whose tarp came off, a hammock brought down: 2026-12-13) */
  function layNear(b, item, by) {
    const taken = (x, y) => (crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) || crew.things.some(c => !c.down && c.map === 'world' && c.x === x && c.y === y);
    for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = b.x + dx, y = b.y + dy; if (!'sgp'.includes(String(G.islandGround(x, y))) || taken(x, y)) continue;
      (crew.ground = crew.ground || []).push({ map: 'world', x, y, item, by: by || 'TRIBE' }); return true; }
    return false;
  }
  function toolsHome(p, why) {                                    // every shared tool this player carries goes to their tribe's landing
    const t = p && p.tools; if (!t || !Object.keys(t).length) return false; const tr = p.tribe || (crew.season && crew.season.tribes && crew.season.tribes[p.cast && p.cast.tribe]);
    crew.homed = crew.homed || {}; const h = crew.homed[p.gameName || 'YOU'] = crew.homed[p.gameName || 'YOU'] || {}; const names = [];
    Object.keys(t).forEach(k => { for (let i = 0; i < t[k]; i++) if (layHome(tr, k)) { h[k] = (h[k] || 0) + 1; names.push(k); } });
    p.tools = {}; if (names.length) say(names.map(k => cap(typeName({ type: k }))).join(', ') + ' went home to the landing: ' + p.who + ' ' + why + '.'); return names.length > 0;
  }
  /* THE RAFT (game_raft.js; Tom, 2026-12-12): "an offline player [should not] be able to hog a raft": gone from the game past the grace,
     the rider is set on the sand beside it, still seen there, and it is free. Left empty, it drifts "straight to the shore", a tile every
     TUNE.raft.drift seconds, game window or not. */
  let raftNext = 0;
  function watchRafts() {
    const W = (() => { try { const g = $('#game').contentWindow.G; return g && g.survivorSwim ? g : null; } catch (e) { return null; } })(); if (!W) return false;
    const now = Date.now(), RF = window.SURVIVOR_CATALOG.TUNE.raft, step = now >= raftNext; if (step) raftNext = now + RF.drift * 1000; let any = false;
    /* A BROKEN RAFT WASHES UP (Tom, 2026-12-13, 09:20: "the pile I would expect to wash up to the shore"): its heap drifts in as an empty raft
       does, and stops in the shallows by the shore, to be refilled there; nobody can pick it up */
    (crew.things || []).forEach(c => { const heap = c.kind === 'site' && c.makes === 'raft' && c.heap; if ((c.kind !== 'raft' && !heap) || c.map !== 'world') return;
      if (c.rider && !heap) { const p = people.find(q => q.real && (q.gameName || q.who) === c.rider), seen = p ? lastAlive[p.who] || 0 : 0;
        if (p && seen && now - seen > GRACE) { const at = nearest(c.x, c.y, (x, y) => { const t = W.islandGround(x, y); return t === 's' || t === 'e'; }, 30); if (at) { p.x = at.x; p.y = at.y; snap(p); } c.rider = null; any = true; say(p.who + ' left the game: off the raft, onto the sand.'); }
        return; }
      if (!step || (c.left && now - c.left < (RF.diveWait || 0) * 1000)) return; const S = W.survivorSwim, R = S.areaFor(c.x, c.y) || (W.ISLAND_SET.bounds || []).filter(b => b.kind === 'camp').map(b => S.regionOf(b.name)).find(q => q && q.area.has(c.x + c.y * 65536)), d0 = R && R.area.get(c.x + c.y * 65536); if (!d0) return;   // (whichever camp's water it floats in: the game window's own camp may be another)   // (someone dived off it: it waits for them)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d1 = R.area.get(c.x + dx + (c.y + dy) * 65536); if (d1 != null && d1 < d0) { c.x += dx; c.y += dy; any = true; break; } } });
    return any; }
  function watchTools() {
    let any = !!(G && G.survivorNoRacks && G.survivorNoRacks(crew)); people.forEach(p => { if (isBot(p) || !p.tools || !Object.keys(p.tools).length) return; const seen = lastAlive[p.who] || 0; if (seen && Date.now() - seen > GRACE && toolsHome(p, 'left the game')) any = true; });
    if (any) { save(); renderCard(); renderPanel(); }
  }
  /* OUT OF THE GAME (Tom, 2026-12-07: "make it clean, one rule for eliminating a player. regardless of the situation"): everything they
     hold leaves with them, and the tribe's tools go home first. */
  /* OUT OF THE GAME, CAMP SIDE (Tom, 2026-12-15, 16:37: "it should always happen"): done here the moment they are out, online or not:
     their mat, their set-down backpack, their own canteen, map and torch on the ground, their place in a torch stand, and any idol or
     advantage of theirs hidden or set down (16:47: "it's destroyed ... the game can do it automatically"). Anything else they set
     down (a frond) stays for anyone (16:50). Their pack is their own game's (data.js, outCheck). */
  function outClean(name) { const p = people.find(q => q.who === name || (q.cast && q.cast.name === name)), w = (p && p.real && p.gameName) || name, OWN = window.SURVIVOR_CATALOG.VIEWS.OWNED();
    const mine = g => g.by === w || g.by === name, secret = k => /^(idol|advantage|necklace)$/.test(k || '');
    crew.ground = (crew.ground || []).filter(g => !(mine(g) && (OWN[g.item] || LIVE.test(g.item) || secret(g.item) || (g.find && secret(g.find.item)))));
    [w, name].forEach(k => { if (crew.mats) delete crew.mats[k]; if (crew.packs) delete crew.packs[k]; });
    crew.things.forEach(t => { if (t.kind === 'torchstand' && Array.isArray(t.torches)) { t.torches = t.torches.filter(n => n !== w && n !== name); if (t.lit) { delete t.lit[w]; delete t.lit[name]; } } });
    save(); }
  function stripPlayer(name) {
    outClean(name);
    const p = people.find(q => q.who === name || (q.cast && q.cast.name === name)); if (p && isBot(p)) { botToolsBack(p); if (p.cast.bot) delete p.cast.bot.pack; return; }   // a computer player: the tribe's tool goes home, the rest leaves with them
    if (!p) return;
    toolsHome(p, 'is out of the game'); save(); if (chan) chan.postMessage({ t: 'strip', me: p.gameName || undefined });
  }
  let giveTo = null, giveFor = false, giveKey = null;                                            // sending an item to one player: it goes into their backpack (Tom, 2026-12-02: "only sending items to a player via their pack")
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
  const walkable = (x, y) => { const t = tileOf('world', x, y), c = thingAt('world', x, y); if (c && c.kind === 'raft') return true; if (!t || solid(t)) return false; return !c || c.kind === 'chair' || c.kind === 'bench' || c.kind === 'platform' || c.kind === 'shelter'; };   // (the raft, on the shallows, is stood on to fish)   // a chair is stepped onto to sit (data.js)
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
    else if (L.islet && window.SURVIVOR_PLAYS) { const I = window.SURVIVOR_PLAYS.ISLETS[L.islet]; if (I) at = nearest(I.x, I.y + I.ry, shoreHere, 30); }   // an islet the map does not have (challenges.js)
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
  const TCEV = new Set(['tribal', 'finaltc']);                   // the trips that end on the Tribal Council set: Tribal, and the Final Tribal (2026-12-13)
  function makeTrip(who, dest, snap, label, opt) {                 // dest: 'camp', or { name, at, area?, landing? }
    if (opening) finishOpening();                                  // sent off before the opening is over: it ends where it would have
    /* THE WALK TO TRIBAL BRINGS ON DUSK, HELD UNTIL THE HOST RELEASES THEM (Tom, 2026-12-10, 20:33 to 20:36; 2026-12-11, 01:17; the host's Day or Night button also ends it: "the dusk when the event of tribal happens. And that dusk happens for
       the entire game"; "just the trip to tribal"; "the sun is still out, but it's a little bit going down"). The shared island clock is set to
       the evening fade for everyone, faded in, and held there; night falls when they are released, and the 7-and-5 rhythm carries on from there. */
    if (opt && TCEV.has(opt.event) && crew.season && crew.season.begun && SCH && SCH.islandDusk) { SCH.islandDusk(crew.season, Date.now()); save(); }
    const onBoat = who.filter(p => { const g = tripOf(p); return g && travelling(g); });
    who = who.filter(p => !onBoat.includes(p));
    if (!who.length) { say(onBoat.length ? 'They are still on their way. Send them again once they land.' : 'Nobody to send.'); return null; }
    who.forEach(p => { offGather(p); unTrip(p); });
    if (!(opt && opt.event === 'exile')) who.forEach(p => { if (standOf(p) === 'exile') setStand(p, 'in'); });   // moved off Exile by any road (an event, or Move by hand): they are back in the game
    const home = dest === 'camp';
    let list, L = null, name = home ? 'camp' : dest.name, inland = false;
    if (home) list = who.map(p => ({ p, to: p.home }));
    else {
      if (atSet(dest)) { dest = Object.assign({}, dest, { at: { x: TSET().arrive.x, y: TSET().arrive.y }, toSet: true }); if (G.survivorAreaAt) dest.area = G.survivorAreaAt(dest.at.x, dest.at.y) || dest.area; stools(who); }   // (whichever set it is: its own area holds them)   // to the set: up the boardwalk to its gate; each walks in on their own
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
    const g = { isTrip: true, list, phase: 'called', t: 0, snap, home, name, inland, area: home ? null : (dest.area || null), landing: L ? L.name : null, how: L ? L.how : 'beach', from: mid(0), to: la && inland ? [la.x, la.y] : mid(1), end: mid(1), who: label || tribeLabel(who), many: who.length > 1, event: opt && opt.event || (!home && (dest.toSet || dest.name === PLACES[1][1] || (dest.area && (boundOf(dest.area) || {}).kind === 'tribal')) ? 'tribal' : null)   /* toSet: any Tribal set, the east one too (2026-12-14) */ };   // Move to Tribal Council lines them up on their marks for the vote (Tom, 2026-12-03: bringing them in "is kind of the movement")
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
  const placeDest = i => { const P = PLACES[i]; if (!P) return null; const b = G.ISLAND_SET.boat.find(q => q.name === P[0]); return b ? { name: P[1], at: { x: b.x, y: b.y }, area: P[3] || null } : null; };   // P[3]: the area the event holds them in (events.js PLACES)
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
      g.list.forEach(o => { const p = o.p, at = walkIn ? o.land : o.to; p.spot = g.home ? null : { x: o.to.x, y: o.to.y }; if (g.home && !cine) p.hold = false;
        /* THE LANDING SETS YOUR AREA (2026-12-14): the one the move names, else the outline you are set down in; home: your camp */
        if (p.cast) { const a = g.home ? null : (g.area || (G.survivorAreaAt ? G.survivorAreaAt(o.to.x, o.to.y) : null)); if (a) p.cast.area = a; else delete p.cast.area; } if (p.real) return; p.away = false; p.x = at.x; p.y = at.y; p.dir = 'down'; p.trail = []; snap(p); });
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
    if (g.event === 'exile' || g.event === 'jury') { tripRoam(g); return; }   // (the jury at Ponderosa: free to roam it, 2026-12-13, 16:24)             // on Exile: nobody to stand with, no marks; free on the beach at once (their standing keeps every event off them)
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
  function tripHome(g, how) { if (g && TCEV.has(g.event) && crew.season && SCH.islandNightfall && crew.season.clock && crew.season.clock.hold != null) { SCH.islandNightfall(crew.season, Date.now()); save(); }   // RELEASED FROM TRIBAL: night falls for the whole island (Tom, 2026-12-11)
                                     // the boat takes them back, a boat a tribe (how: an event's own Cinematic or Snap; Move's, when not said)
    g = g || trips.find(x => x.phase === 'there'); if (!g || g.phase !== 'there') return;
    if (gath && gath.trip === g) endGather();
    const ps = g.list.map(o => o.p); trips = trips.filter(x => x !== g); homeOrBack(ps, how == null ? snapMove : how, g.who);
  }
  /* HOME, OR BACK WHERE THEY WERE (Tom, 2026-12-13, 13:27: someone on a journey or on Exile ticked to come to a challenge "their journey waits
     and they go back to their spot after"). Sending a group home sends each to where they belong: camp, or the Exile island, or the sandbank. */
  /* PONDEROSA (2026-12-13, 16:24): where the jury lives, Malolo's resort; its boat landing on the set (set_handmade.json, PONDEROSA) */
  const ponderosaDest = () => { const b = G.ISLAND_SET && G.ISLAND_SET.boat.find(q => q.name === 'PONDEROSA'); return b ? { name: 'Ponderosa', at: { x: b.x, y: b.y }, area: 'MALOLO: PONDEROSA' } : null; };   // (held inside Ponderosa, not on its jetty)
  function awayDest(p) { const k = standOf(p); if (k === 'jury') return ponderosaDest(); if (k === 'exile') return exileDest(); if (k === 'journey' && PLAYS && PLAYS.ISLETS && PLAYS.ISLETS.sandbank) { const I = PLAYS.ISLETS.sandbank; return { name: 'The sandbank', at: { x: I.x, y: I.y }, landing: 'sandbank' }; } return null; }
  function homeOrBack(ps, how, label) {
    const home = ps.filter(p => !awayDest(p)), ex = ps.filter(p => standOf(p) === 'exile' && awayDest(p)), jo = ps.filter(p => standOf(p) === 'journey' && awayDest(p)), ju = ps.filter(p => standOf(p) === 'jury' && awayDest(p));
    if (ju.length) makeTrip(ju, ponderosaDest(), how, ju.length > 1 ? 'The jury' : ju[0].who, { event: 'jury' });   // THE JURY GOES BACK TO PONDEROSA BY ITSELF when Tribal closes (2026-12-13, 16:27)
    if (home.length) makeTrip(home, 'camp', how, label);
    if (ex.length) makeTrip(ex, exileDest(), how, ex.length > 1 ? 'Back to Exile' : ex[0].who, { event: 'exile' });
    if (jo.length) makeTrip(jo, awayDest(jo[0]), how, jo.length > 1 ? 'The journey' : jo[0].who, { event: 'journey' });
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
    if (TCEV.has(g.event) && S && S.near(g.end[0], g.end[1], S.R + 30)) {        // the Tribal Council set: no marks; seats, the host's mat, the booth
      gath = { trip: g, set: true, place: [null, g.name, g.name.toUpperCase()], phase: 'walking', t: 0, list: [], tribes: [], host: { x: S.host.x, y: S.host.y }, booth: { x: S.booth.stand.x, y: S.booth.stand.y }, who: g.who, snap: g.snap };
      joinGather(g.list); follow = null; flyTo((S.c.x + 0.5) * T, (S.c.y + 0.5) * T, Math.min(2.2, W / (24 * T))); setTimeout(torchesCome, 600); return;
    }
    /* THE AUCTION SET (auction_set.js; Tom, 2026-12-14): the bidders on the benches on the west side, facing east; the host on his mat across the
       gap; held there while he runs it ("Everyone else should be locked in their seat"). Only the winner gets up (auctionSold). */
    const AS = G.AUCTION_SET;
    if (g.event === 'auction' && AS && Math.hypot(g.end[0] - AS.c.x, g.end[1] - AS.c.y) < 80) {
      gath = { trip: g, auction: true, place: [null, g.name, g.name.toUpperCase()], phase: 'walking', t: 0, list: [], tribes: [], at: { x: AS.c.x - 6, y: AS.c.y - 4 }, rows: 1, host: { x: AS.host.x, y: AS.host.y }, hostFace: AS.host.face, booth: { x: AS.host.x, y: AS.host.y }, aisle: AS.c.y + 5, who: g.who, snap: g.snap };
      joinGather(g.list); follow = null; flyTo((AS.c.x + 0.5) * T, (AS.c.y + 0.5) * T, Math.min(2.2, W / (18 * T))); return;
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
  const torchNear = (S, p) => (crew.ground || []).filter(g => g.map === 'world' && (g.item === 'torch' || g.item === 'torch_l') && !torchClaim.has(g) && !(g.by && g.by !== 'HOST' && g.by !== p.who && (crew.season.cast || []).some(c => c.name === g.by)) && S.near(g.x, g.y, S.R + 36)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
  function torchAndSit(e, S, snapNow) {
    const p = e.p, seat = e.mark, sit = () => { p.torch = 'lit'; sitDown(p, seat); };
    const dipThenSit = () => { const toSeat = () => { p.torch = 'lit'; if (!routeTo(p, seat)) sitDown(p, seat); else p.then = () => sitDown(p, seat); }; if (e.dip && routeTo(p, e.dip)) p.then = () => { p.dir = e.dip.face; p.torch = 'lit'; setTimeout(toSeat, 500); }; else toSeat(); };   // a moment at the fire: the dip
    const waitFire = () => { e.waiting = true; routeTo(p, seat); };   // an unlit torch before the host's word: to the stump, standing (the ceremony, 2026-12-14)
    if (p.torch && p.torch !== 'lit' && !crew.lightOn && !snapNow) { e.noTorch = false; return waitFire(); }
    e.waiting = false;
    if (p.torch) { e.noTorch = false; if (snapNow) return sit(); if (p.torch === 'lit') { if (!routeTo(p, seat)) sitDown(p, seat); else p.then = () => sitDown(p, seat); return; } return dipThenSit(); }   // lit already (it stays lit till snuffed, 2026-12-14): straight to the seat
    const g = torchNear(S, p); if (!g) { e.noTorch = true; return; }
    e.noTorch = false; torchClaim.add(g);
    const take = () => { crew.ground = (crew.ground || []).filter(q => q !== g); p.torch = g.item === 'torch_l' ? 'lit' : 'unlit'; save(); };
    if (snapNow) { take(); return sit(); }
    const after = () => { take(); if (p.torch !== 'lit' && !crew.lightOn) waitFire(); else dipThenSit(); };
    if (routeTo(p, { x: g.x, y: g.y })) p.then = after; else after();
  }
  function joinSet(list) {
    const ga = gath, S = TSET();
    list.forEach(o => {
      if (ga.list.some(e => e.p === o.p)) return;
      const k = o.p.cast ? o.p.cast.tribe : 0; if (!ga.tribes.includes(k)) ga.tribes.push(k);
      const e = { p: o.p, mark: null }; ga.list.push(e); o.p.sat = false;
      /* A JUROR (2026-12-13, 12:56: "The jurors would only be able to sit and listen"): straight to a seat on the jury's benches, no torch, held there */
      if (o.p.cast && o.p.cast.jury) { const js = (S.jury || []).find(s => !ga.list.some(q => q !== e && q.mark && q.mark.x === s.x && q.mark.y === s.y)); if (js) { e.mark = { x: js.x, y: js.y, face: js.face }; if (o.p.real) hostCmd({ cmd: 'boat', to: { x: js.x, y: js.y }, fast: true, face: js.face }); else sitDown(o.p, js); } o.p.sat = true; e.juror = true; return; }
      if (o.p.real) { hostCmd({ cmd: 'free' }); return; }                          // their own feet from here
      const seat = S.seats.find(s => seatFree(s, ga)); if (!seat) { o.p.sat = true; return; }   // more people than stumps: they stand
      e.mark = { x: seat.x, y: seat.y, face: seat.face }; e.dip = S.dipAt[(ga.list.length - 1) % S.dipAt.length];
      torchAndSit(e, S, ga.snap);
    });
    ga.t = 0; if (ga.phase === 'locked') ga.phase = 'walking'; ga.who = ga.trip.who;
  }
  function joinAuction(list) {                                   // each to a free bench seat, facing the table
    const ga = gath, AS = G.AUCTION_SET;
    list.forEach(o => {
      if (ga.list.some(e => e.p === o.p)) return;
      const k = o.p.cast ? o.p.cast.tribe : 0; if (!ga.tribes.includes(k)) ga.tribes.push(k);
      const seat = AS.seats.find(q => !ga.list.some(e => e.mark && e.mark.x === q.x && e.mark.y === q.y)) || AS.seats[ga.list.length % AS.seats.length];
      const mark = { x: seat.x, y: seat.y, face: seat.face }, e = { p: o.p, mark }; ga.list.push(e);
      if (o.p.real) { const w = stepsToward(o.to ? { x: o.to.x, y: o.to.y } : { x: o.p.x, y: o.p.y }, mark, 60); if (w && !ga.snap) hostCmd({ cmd: 'walk', path: w, face: mark.face }); else hostCmd({ cmd: 'boat', to: mark, fast: true, face: mark.face }); }
      else if (ga.snap || !routeTo(o.p, mark)) { o.p.x = mark.x; o.p.y = mark.y; o.p.dir = mark.face; o.p.trail = []; snap(o.p); }
      else o.p.then = () => { o.p.dir = mark.face; };
    });
    if (ga.phase === 'locked') ga.phase = 'walking'; ga.t = 0; ga.who = ga.trip.who;
  }
  function joinGather(list) {
    const ga = gath; if (!ga) return;
    if (ga.set) return joinSet(list);
    if (ga.auction) return joinAuction(list);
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
  /* THE JURY (2026-12-03 to 05; 2026-12-13, 12:54 to 16:27): from the merge on, the voted out are not booted: a boat takes them to Ponderosa,
     where they roam with no chores and no points (they are out: nothing counts them). What they carry stays theirs, dead (20:38); shared tools
     go home as when anyone leaves. A juror stands 'On the jury': every event leaves them, but Tribal's own button walks them in. */
  /* THE AUCTION (Tom, 2026-12-13, 12:56 to 13:05, 20:32 to 20:44; its numbers: catalog.js TUNE.auction). crew.auction is shared with every
     game: { paid, money: { name: left }, lot: { item, platter, price, lead, open }, who: [the bidders], sold: [...], over }. A bid comes from a
     player's game (chan 'bid'); a computer player bids now and then by itself while a lot is open. */
  const AU = window.SURVIVOR_CATALOG.TUNE.auction;
  function auctionStart() { const who = gath ? gath.list.filter(o => o.p.cast).map(o => o.p.who) : people.filter(p => p.cast && !onLeave(p)).map(p => p.who), money = {};
    who.forEach(n => { money[n] = AU.money; }); crew.auction = { paid: true, money, lot: null, who, sold: [], over: false }; hostCmd({ cmd: 'say', text: 'Everybody has ' + AU.money + ' to spend. Bids go up ' + AU.step + ' at a time. The auction ends without warning.' }); save(); }
  /* THE LOT LIES ON THE TABLE (Tom, 2026-12-14, 03:58 to 04:17): one at a time, an ordinary thing on the ground at the table's middle
     (auction_set.js), bare or under the cover (a disguise: data.js veilUse). Locked: nobody's A takes it till it is sold, then only the winner's.
     The host can lift the cover where it lies (his own A, or the panel) before the bidding. */
  const lotRec = () => (crew.ground || []).find(q => q.lot) || null;
  function lotOff() { crew.ground = (crew.ground || []).filter(q => !q.lot); }
  function auctionLot(item, platter) { const A = crew.auction, AS = G.AUCTION_SET; if (!A || !item) return; A.lot = { item, platter, price: 0, lead: null, open: false, t: Date.now() };
    lotOff(); if (AS) { const rec = { map: 'world', x: AS.lot.x, y: AS.lot.y, item, by: 'HOST', crew: true, lot: true, id: 'v' + Date.now().toString(36), lock: { who: '-' } }; if (platter) rec.veil = 'cover'; crew.ground.push(rec); }
    save(); }
  function auctionBid(who, all) { const A = crew.auction, L = A && A.lot; if (!L || !L.open || L.sold || A.over || !(A.who || []).includes(who)) return false;
    const have = (A.money || {})[who] || 0, want = all ? have : L.price + AU.step; if (want <= L.price || want > have || L.lead === who && !all) return false;
    L.price = want; L.lead = who; save(); renderPanel(); return true; }
  /* SOLD: only the winner gets up, walks to the table, lifts the cover (A) and takes it; everyone else stays in their seat (Tom, 2026-12-14,
     04:02). Then the winner is walked back to their seat. A computer player does the same by itself. */
  function auctionSold() { const A = crew.auction, L = A && A.lot; if (!L || !L.lead) return; const who = L.lead;
    A.money[who] -= L.price; (A.sold = A.sold || []).push({ who, item: L.item, price: L.price, platter: L.platter });
    L.open = false; L.sold = who; const rec = lotRec(); if (rec) rec.lock = { who };
    hostCmd({ cmd: 'cut', title: 'SOLD TO ' + who.toUpperCase(), sub: L.platter ? '' : ((window.SURVIVOR_CATALOG.THINGS[L.item] || {}).word || L.item) });
    const p = person(who), AS = G.AUCTION_SET, e = gath && gath.list.find(o => o.p === p);
    if (A.snap) { auGift(who, L.item); lotOff(); A.lot = null; A.fetch = null; save(); say(who + ' buys it for ' + L.price + '.'); return; }   // SNAP (2026-12-15, 12:11): nobody walks; into their pack, the next lot at once
    if (p && rec && AS) {
      if (p.real) { A.fetch = { who, mark: e ? e.mark : null }; hostCmd({ cmd: 'free' }); }
      else { p.hold = true; const take = () => { p.dir = AS.front.face; setTimeout(() => { const r2 = lotRec(); if (r2) { delete r2.veil; save(); } setTimeout(() => { lotOff(); (crew.gifts = crew.gifts || []).push({ id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to: who, from: 'HOST', item: L.item, t: Date.now() }); save(); if (e && e.mark && !routeTo(p, e.mark)) { p.x = e.mark.x; p.y = e.mark.y; snap(p); } if (e && e.mark) p.then = () => { p.dir = e.mark.face; }; renderPanel(); }, 900); }, 500); };
        if (routeTo(p, AS.front)) p.then = take; else { p.x = AS.front.x; p.y = AS.front.y; snap(p); take(); } }
    } else if (p && !rec) (crew.gifts = crew.gifts || []).push({ id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to: who, from: 'HOST', item: L.item, t: Date.now() });   // no table on this set: straight into the winner's backpack, as before
    save(); say(who + ' buys it for ' + L.price + '.'); }
  const auGift = (to, item) => (crew.gifts = crew.gifts || []).push({ id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to, from: 'HOST', item, t: Date.now() });
  function auctionFetch() {                                       // the lot was taken: the table is clear for the next; the winner goes back to their seat
    const A = crew.auction, L = A && A.lot; if (!L || !L.sold || lotRec()) return;
    const F2 = A.fetch; A.fetch = null; A.lot = null;
    if (F2 && F2.mark) { const p = person(F2.who); if (p && p.real) { const w = stepsToward({ x: p.x, y: p.y }, F2.mark, 60); if (w) hostCmd({ cmd: 'walk', path: w, face: F2.mark.face }); else hostCmd({ cmd: 'boat', to: F2.mark, fast: true, face: F2.mark.face }); } }
    save(); renderPanel(); }
  function auctionBots() { const A = crew.auction, L = A && A.lot; if (!L || !L.open || A.over || botsMode() === 'off' || Math.random() > 0.02) return;
    const bs = people.filter(p => p.cast && isBot(p) && (A.who || []).includes(p.who) && L.lead !== p.who && (A.money[p.who] || 0) >= L.price + AU.step && L.price + AU.step <= AU.money / 2);
    if (bs.length) auctionBid(bs[Math.floor(Math.random() * bs.length)].who, false); }

  /* FIRE-MAKING AT THE FINAL FOUR (2026-12-13, 16:31 to 16:33, 21:55 to 22:01): a stage of Tribal, on by itself when four are left if the
     season's rule is on (the host can turn it off, or on). The host taps the two who are safe (the last immunity winner and who they chose);
     the other two go to their stations; nothing starts till he presses GO; their phones open the game (data.js, game_firemake.js); the first
     rope through wins; the loser gets the snuff and goes to the jury. crew.fireRace: { who, flames, t0, on, won, dur (a computer player's) }. */
  function fireIn(who, flame, done) { const R = crew.fireRace; if (!R || !R.on || !(R.who || []).includes(who)) return; R.flames[who] = Math.max(R.flames[who] || 0, +flame || 0);
    if (done && !R.won) { R.won = who; R.on = false; hostCmd({ cmd: 'cut', title: 'FIRE!', sub: who }); say(who + ' makes fire.'); } save(); renderPanel(); }
  function fireBots() { const R = crew.fireRace; if (!R || !R.on || R.won) return; const t = Date.now(); let ch = false;
    R.who.forEach(n => { const p = people.find(q => q.who === n); if (!p || !isBot(p)) return; const d = R.dur[n] || (R.dur[n] = FMT.cpu[0] + Math.random() * (FMT.cpu[1] - FMT.cpu[0])); const f = Math.min(1, (t - R.t0) / 1000 / d); if (f >= 1) { fireIn(n, 1, true); ch = true; } else if (f > (R.flames[n] || 0) + 0.01) { R.flames[n] = f; ch = true; } });
    if (ch) { save(); if (!((G.tick || 0) % 30)) renderPanel(); } }
  function fireGo(two) { crew.fireRace = { who: two.slice(), flames: {}, t0: Date.now(), on: true, won: null, dur: {} }; hostCmd({ cmd: 'cut', title: 'FIRE-MAKING', sub: two.join(' V ') }); save(); renderPanel();
    if (two.includes('HOST') && $('main').getAttribute('data-show') !== 'game') { const b = $('#bar [data-show=game]'); if (b) b.click(); } }   // racing himself: to the Player side, where his own game opens the race
  const FMT = window.SURVIVOR_CATALOG.TUNE.firemake;
  const juryOn = () => !!(crew.season && crew.season.merged);
  /* LAST WORDS (Tom, 2026-12-15, 07:15: "Yes, build that"): voted out, on their way to the jury or gone, one last confessional, the booth's own:
     one take, a few seconds, filed with their confessionals */
  function lastWords(p) { if (p && p.real) hostCmd({ cmd: 'lastwords', by: p.who, clip: POW.clipSecs }); }
  function toJury() {
    const e = waitingBoot(); if (!e) return; const p = e.p, c = p.cast, d = ponderosaDest(); lastWords(p); c.jury = true; snuffGone = null; offGather(p); p.hold = false;
    if (d) makeTrip([p], d, false, p.who, { event: 'jury' }); save(); say(p.who + ' joins the jury.'); renderPanel(); renderCard();
  }
  function toJuryOf(c) { const p = people.find(q => q.cast === c); c.jury = true; stripPlayer(c.name); if (p) { offGather(p); unTrip(p); p.hold = false; const d = ponderosaDest(); if (d) makeTrip([p], d, false, p.who, { event: 'jury' }); } save(); say(c.name + ' leaves the game, to the jury.'); renderPanel(); renderCard(); }   // a quit or a medical exit after the merge, kept on the jury (06:34)
  const jurors = () => people.filter(p => p.cast && p.cast.jury && !p.cast.gone);
  const juryAway = () => jurors().filter(p => !(gath && gath.list.some(o => o.p === p)) && !(tripOf(p) && travelling(tripOf(p))));
  function juryIn() { const ps = juryAway(); if (!ps.length) return say('The jury is all here.'); makeTrip(ps, placeDest(1), false, 'The jury', { event: (gath && gath.trip && gath.trip.event) || 'tribal' }); }
  function bootOut() {
    const e = waitingBoot(); if (!e) return; const p = e.p, c = p.cast; lastWords(p); c.gone = true;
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
  function endGather() { if (!gath) return; snuff = null; if (crew.lightOn) { crew.lightOn = null; save(); } if (gath.set) { setGates(false); gath.list.forEach(o => { o.p.sat = false; }); } const h = people.findIndex(p => p.host && !p.roam); if (h >= 0) people.splice(h, 1); gath = null; tc = null; }
  function stepGather() {
    const g = gath; if (!g) return; g.t++; auctionBots(); auctionFetch(); fireBots();
    if (g.set) {
      const S = TSET();
      g.list.forEach(o => { if (o.p.real && !o.juror) o.mark = o.p.seat ? { x: o.p.seat.x, y: o.p.seat.y, face: (S.seatAt(o.p.seat.x, o.p.seat.y) || {}).face || 'left' } : null; });
      if (!S.shut && g.list.every(o => S.inside(o.p.x, o.p.y) || o.p.sat)) setGates(true);   // everyone is in: the gates shut behind them (held until the host sends them home)
      if (g.t % 30 === 0) { const was = g.list.filter(o => o.noTorch).length; g.list.forEach(o => { if (!o.p.real && o.noTorch && o.mark && !o.p.route) torchAndSit(o, S, g.snap); }); if (was !== g.list.filter(o => o.noTorch).length) renderPanel(); }   // waiting for a torch: look again
      const seated = g.list.every(o => o.juror ? true : o.p.real ? !!o.p.seat || S.inside(o.p.x, o.p.y) || dropped(o.p) || noShow(o.p.who) : o.p.sat);   // a connected player in the area, or one who has dropped (2026-12-15, 12:33)
      if (g.phase === 'walking' && seated && g.list.length) {
        g.phase = 'locked'; g.t = 0; g.list.forEach(o => { if (o.p.real && !o.juror && !o.p.seat && dropped(o.p) && !noShow(o.p.who)) setNoShow(o, true); });   // dropped: Away by itself (bench empty, torch unlit; the host has their vote)
        if (!people.some(p => p.host && !p.roam) && !hostStepIn(g.host, g.host)) { people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: S.host.face, seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]); }
        renderPanel(); say('Everyone is in their seat.');
      } else if (g.phase === 'locked' && !seated && !tc) { g.phase = 'walking'; renderPanel(); }
      return;
    }
    if (g.phase === 'walking' && g.t > (g.snap ? 2 : 30) && g.list.every(o => o.p.real || !o.p.route)) {
      g.phase = 'locked'; g.t = 0;
      if (!people.some(p => p.host && !p.roam) && !hostStepIn(g.host, g.host)) { people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: g.hostFace || 'down', seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]); }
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
  const tagBox = { memo: { at: {} }, viewWas: '', viewMoved: 0 }, tagOff = {};   // where the painter last put each name tag, and when the map last moved: the painter's own memory, kept here so a tap can ask what is under it (tagHit)
  const HOLD_TAGS = 280;                                         // ms the map must be still before a tag may look for a new spot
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
    let hit = null, bd = 1e9; Object.keys(tagBox.memo.at).forEach(k => { if (k[0] !== 'L' && k[0] !== 'I') return; const q = tagBox.memo.at[k], dx = Math.abs(sx - q[0]), dy = Math.abs(sy - q[1]); if (dx <= q[2] / 2 + 6 && dy <= q[3] / 2 + 8 && dx + dy < bd) { bd = dx + dy; hit = k[0] === 'I' ? '#' + k.slice(1) : k.slice(1); } });
    return hit;
  }
  function isleTags(X, Y) { const out = []; AISLE.forEach(i => { const b = isleBox(i); if (b[0] > b[2]) return; const xa = X(b[0] * T), xb = X(b[2] * T), ya = Y(b[1] * T), yb = Y(b[3] * T); if (xb < 0 || xa > W || yb < 0 || ya > H) return; out.push({ id: 'i' + i, text: i, ax: (xa + xb) / 2, ay: (ya + yb) / 2, r: Math.max(10, Math.min(90, Math.max(xb - xa, yb - ya) / 2)), col: isleCol(i), dim: isleOnly && isleOnly !== i }); }); return out; }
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
  /* BOW FIRST (Tom, 2026-12-03: "the boat should be going ... the way the boat goes forward they looked like they were going
     sideways ... backward and sideways"). A boat is drawn facing the way it is going, in four ways: across the screen from the
     side, up the screen from behind, down the screen bow first. */
  const dir4 = (dx, dy, was) => { const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 1e-6) return was || 'right'; if (was === 'up' || was === 'down' ? ay > ax * 0.8 : ay > ax * 1.25) return dy > 0 ? 'down' : 'up'; return dx > 0 ? 'right' : 'left'; };   // a little give, so a boat on a slant does not flick between the two
  const heading = (r, f, was) => { const a = along(r, Math.max(0, f - 0.015)), b = along(r, Math.min(1, f + 0.015)); return Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05 ? (was || null) : dir4(b[0] - a[0], b[1] - a[1], was); };
  const poseOf = p => { const l = lookOf(p); return { raft: !p.real && (crew.things || []).some(c => c.kind === 'raft' && c.rider === p.who && c.x === p.x && c.y === p.y), hand: l.hand, side: l.side, swing: l.swing, swingDir: l.swingDir, boat: l.boat, crouch: !!p.crouch, pack: !p.real || p.pack !== false, kick: (p.look || {}).kick || 0, hit: (p.look || {}).hit || 0 }; };   // the record another screen draws them from
  /* THE AREA SOMEONE IS HELD IN (Tom, 2026-12-14): the one the host last put them in (a landing sets it, makeTrip), else their camp. The edge
     itself is the game's (game_bounds.js); the computer players are held here, in movePeople. */
  const areaOf = p => (p.cast && p.cast.area) || (p.home && G && G.survivorCampOf ? G.survivorCampOf(p.home.x, p.home.y) : null) || null;
  function tellCast() {                                         // the stand-in for a server: tell the game where everyone else is
    if (!chan || !SEA || !crew.season.begun) { if (lastCast && chan) { lastCast = ''; chan.postMessage({ t: 'cast', list: [], area: null }); } return; }
    const list = people.filter(p => !p.real && p.seen && !p.away && p.map === 'world').map(p => p.host ? { id: p.roam ? 'hostroam' : 'host', host: true, x: p.x, y: p.y, dir: p.dir, pose: { hip: !!(p.roam && HG && HG.S && HG.S.flags.swordHip) } } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: buffOf(p.cast), x: p.x, y: p.y, dir: p.dir, pose: poseOf(p), cpu: isBot(p) || undefined });   // cpu: a computer player (it takes what is handed it at once, data.js, GIVING FROM THE HAND)   // pose: how they look (the views match: 21:59 call)
    const ev = eventNow(), challenge = !!(ev && CHALLENGE.includes(ev.kind) && run().step > 0);     // a challenge is running: the game stops finding the way for the player
    if (bodyUp) { const hl = people.filter(p => !p.roam && !p.host && p.seen && !p.away && p.map === 'world' && p.cast).map(p => p.host ? { id: 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: buffOf(p.cast), x: p.x, y: p.y, dir: p.dir }), hk = JSON.stringify(hl) + challenge; if (hk !== lastHostCast || !(tick % 120)) { lastHostCast = hk; chan.postMessage({ t: 'cast', to: 'host', challenge, list: hl }); } }   // the host's own game sees everyone, the player on this device too
    const me = people.find(p => p.real), area = me ? areaOf(me) : null;   // the area this device's player is held in (game_bounds.js)
    const jury = !!(me && standOf(me) === 'jury');                 // juror mode: no belly, no thirst (game_body.js)
    const key = JSON.stringify(list) + challenge + area + jury; if (key === lastCast && tick % 120) return; lastCast = key; chan.postMessage({ t: 'cast', list, challenge, area, jury });
  }
  /* RECORD. The player's game screen on this device, as a video. No sound, and not the calls: see DESIGN.md. (Not on a button today: kept, it is a decided feature.) */
  function recToggle() {
    if (rec) { rec.r.stop(); return; }
    let cv2 = null; try { cv2 = $('#game').contentDocument.getElementById('screen'); } catch (e) { cv2 = null; }
    if (!cv2 || !cv2.captureStream || !window.MediaRecorder) return say('This browser cannot record the game screen.');
    const chunks = [], r = new MediaRecorder(cv2.captureStream(30)), me = { r, t0: Date.now() };
    r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    r.onstop = () => { const blob = new Blob(chunks, { type: r.mimeType || 'video/webm' }); if (clip) URL.revokeObjectURL(clip.url); clip = { url: URL.createObjectURL(blob), secs: Math.max(1, Math.round((Date.now() - me.t0) / 1000)), ext: /mp4/.test(blob.type) ? 'mp4' : 'webm', kb: Math.round(blob.size / 1024) }; rec = null; renderPanel(); };
    r.start(500); rec = me; renderPanel();
  }

  /* ---------------- today's timeline: the schedule, played one press a step (the lists: events.js) ---------------- */
  const EV = window.SURVIVOR_EVENTS || null, ORD = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH', 'EIGHTH', 'NINTH', 'TENTH', 'ELEVENTH', 'TWELFTH'];
  let tc = null;                                                // a vote in progress: { votes, at, order, read, hot }
  const run = () => crew.run || (crew.run = { day: 1, ev: null, step: 0, wait: null });
  const CHALLENGE = ['reward', 'immunity', 'both', 'finalimm', 'fire'];
  const dayOf = n => crew.schedule ? crew.schedule.days.find(d => d.n === n) : null;
  const eventNow = () => { const d = dayOf(run().day); return d ? d.events.find(e => e.id === run().ev) || null : null; };
  function advance() { const r = run(); r.step++; r.wait = null; quiet(); renderPanel(); }
  /* someone the host page walks follows a route, a tile at a time */
  function routeFrom(x, y, path) { const out = []; for (const ch of path) { if (ch === 'u') y--; else if (ch === 'd') y++; else if (ch === 'l') x--; else x++; out.push([x, y, { u: 'up', d: 'down', l: 'left', r: 'right' }[ch]]); } return out; }
  function stepRoutes() { people.forEach(p => { if (!p.route || p.moving || p.away) return; if (p.route.length) { const q = p.route.shift(); p.x = q[0]; p.y = q[1]; p.dir = q[2]; p.pace = 2; } else { p.route = null; if (p.then) { const f = p.then; p.then = null; f(); } } }); }
  function fire(step) {                                          // the host presses the step that is now
    const r = run(), act = step[1], arg = step[2] || '';
    if (r.wait) return;
    if (act === 'cut') { const a = arg.split('|'); hostCmd({ cmd: 'cut', title: a[0], sub: a[1] || '' }); return advance(); }
    if (act === 'call') { logTalk('call', gath ? gath.who : 'Everyone', 'Group call'); return advance(); }
    if (act === 'say') { hostCmd({ cmd: 'say', text: arg }); said.push(arg); if (said.length > 3) said.shift(); return advance(); }
    if (act === 'vote') { if (!gath || gath.phase !== 'locked') return say('Gather them first.'); const names = gath.list.map(o => o.p.who), hot = names.slice().sort(() => Math.random() - 0.5).slice(0, 2); tc = revote ? { votes: [], at: {}, order: null, read: 0, hot: revote.slice(), round: 2, tied: revote.slice() } : { votes: [], at: {}, order: null, read: 0, hot, round: 1 }; tc.none = {}; tc.went = []; names.forEach(n => { if (lostVote(n)) tc.none[n] = true; }); if (revote && carry) { Object.assign(tc.none, carry.none); tc.blocked = carry.blocked; tc.extra = carry.extra; tc.played = carry.played; } revote = null; carry = null; r.wait = 'vote'; return renderPanel(); }
    if (act === 'tally') { if (!tc || !tc.votes.length) return say('Nobody has voted yet.'); recount(); return advance(); }
    if (act === 'read') { if (!tc || !tc.order) return say('Tally the votes first.'); r.wait = 'read'; return renderPanel(); }
    if (act === 'out' && gath && gath.set && tc && tc.order && tc.order.out) { const name = tc.order.out, c = crew.season.cast.find(q => q.name === name); if (c) { c.out = true; stripPlayer(name); } snuffBring(name); say(name + ' is voted out.'); renderPanel(); return; }
    if (act === 'out') { const o = tc && tc.order; if (o && o.out) { hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: o.out }); const c = crew.season.cast.find(q => q.name === o.out); if (c) { c.out = true; stripPlayer(o.out); } say(o.out + ' is voted out.'); } else hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: '' }); return advance(); }
    if (act === 'swap') { reTribe(); return advance(); }
    if (act === 'release') { if (gath && gath.trip) { if (TCEV.has(gath.trip.event) && crew.season && SCH.islandNightfall) { SCH.islandNightfall(crew.season, Date.now()); save(); } tripHome(gath.trip); } return advance(); }   // (released from Tribal: night falls for the whole island)
    advance();                                                   // a note: the host does it himself
  }
  function reTribe() {                                           // a swap: everyone is dealt into new tribes, and goes home to a new camp
    const S = crew.season; SEA.shuffle(S); const spots = {};
    people.forEach(p => { if (!p.cast) return; const tr = S.tribes[p.cast.tribe]; p.tribe = tr; p.style = G.survivorLook(p.cast.look, tr.color, true, false); p.bare = G.survivorLook(p.cast.look, tr.color, false, false);
      const list = spots[p.cast.tribe] || (spots[p.cast.tribe] = campSpots(tr.camp, 12)); p.home = list.shift() || p.home; });
    lastCast = ''; sendJoin(); fillMe(); quiet(); say('New tribes. Everyone has a new buff.');
  }
  /* THE VOTE. EVERYONE AT ONCE (Tom, 2026-12-15, 05:10: "He could just press send everyone to vote, and then from everyone's screen, it could
     just look like they're the only one getting up to vote, everyone else is sitting down"): the default. Each walks to the booth on their own
     screen; a computer player votes from its seat, as the others would see it. One at a time stays: each row's Send, in any order the host taps.
     tc.at: { name: { back, face, many } } for each one at the booth now. A DROP HOLDS THE VOTE (05:23: "it should not penalize them, and it
     should wait"): one who goes offline at the booth stays there; back online, the host sends the booth again; or he casts what they tell him. */
  const atB = n => !!(tc && tc.at && tc.at[n]), boothN = () => tc && tc.at ? Object.keys(tc.at) : [], offB = n => { if (tc && tc.at) delete tc.at[n]; };
  const dropped = p => !!(p && p.real && Date.now() - (lastAlive[p.who] || 0) > GRACE);
  const unsent = () => !gath || !tc ? [] : gath.list.filter(voterRole).filter(o => !(tc.tied && tc.tied.includes(o.p.who)) && !tc.votes.some(v => v.by === o.p.who) && !(tc.went || []).includes(o.p.who) && !noShow(o.p.who) && !atB(o.p.who) && (!gath.set || o.mark));
  function heardVoted(d) { if (!atB(d.by)) return; const a = tc.at[d.by]; if (d.none) noVoteDone(d.by); else if (d.sitd) sitdTake(d.by); else { (d.played || []).forEach(n => playPower(d.by, n)); (d.nulls || []).forEach(q => playPower(d.by, q.name, q.on, true)); castVote(d.by, d.for, d.ink); (d.more || []).forEach(n => castVote(d.by, n, null)); } hostCmd({ cmd: 'walk', path: a.back, face: a.face || 'up' }); }
  /* BACK AFTER A DROP, STRAIGHT INTO THE BOOTH (Tom, 2026-12-15, 06:21: "They should just go into the booth"): their game is put at the booth
     and the ballot opens by itself; after they vote they walk back to their seat as anyone does. Booth again stays as the host's backup. */
  function backToBooth(who) { if (!atB(who) || !gath) return; const o = gath.list.find(q => q.p.who === who); if (!o || !o.p.real) return; const S = gath.set && TSET();
    if (S && S.booth && S.booth.stand) hostCmd({ cmd: 'boat', fast: true, to: { x: S.booth.stand.x, y: S.booth.stand.y } });
    hostCmd(boothCmd(o)); say(who + ' is back: straight into the booth.'); renderPanel(); }
  function sendAll() { unsent().forEach(o => sendToBooth(o, true)); renderPanel(); }
  function boothCmd(o) {                                           // what this player's booth shows: who they can vote for, and what they hold for it
    const n = o.p.who, none = !!(tc.none && tc.none[n]), blocked = !!(tc.blocked && tc.blocked[n]);
    const sitd = !none && shotNow() && !tc.tied && !tc.final && !((crew.season.sitdUsed || {})[n]);   // Shot in the Dark: every Tribal till used (15:57)
    const pw = powersFor(o, 'booth').filter(q => !none || (blocked && q.pw.eff === 'extra'));   // blocked: only an Extra vote can still give them one (05:03)
    return { cmd: 'booth', by: n, names: votable(o), none, blocked, sitd, extra: (tc.extra || {})[n] || 0, powers: pw.map(q => ({ name: q.name, eff: q.pw.eff })), clip: POW.clipSecs };
  }
  function sendToBooth(o, many) {
    const g = gath, n = o.p.who; if (!tc || !g || atB(n) || tc.votes.some(v => v.by === n) || (tc.went || []).includes(n) || noShow(n)) return;   // (away: the host casts it)
    if (!many && boothN().length) return;                          // one at a time: one at the booth
    const none = !!(tc.none && tc.none[n]);
    if (g.set && !o.mark) return say(n + ' has not sat down yet.');
    const m = o.mark; let path, back, face = 'up', faceBack = 'up';
    if (g.set) {                                                   // the set: from their stump, round to the booth's step and up into it, and back again
      const S = TSET(), st = S.booth.stand; path = stepsToward({ x: m.x, y: m.y }, st); const b0 = stepsToward(st, { x: m.x, y: m.y });
      let ex = st.x, ey = st.y; for (const c of b0) { if (c === 'u') ey--; else if (c === 'd') ey++; else if (c === 'l') ex--; else ex++; }
      back = b0 + (m.x > ex ? 'r' : m.x < ex ? 'l' : m.y > ey ? 'd' : 'u'); face = st.face; faceBack = m.face;
    } else { path = 'd'.repeat(g.aisle - m.y) + 'r'.repeat(g.booth.x - m.x) + 'u'.repeat(g.aisle - g.booth.y); back = [...path].reverse().map(c => ({ u: 'd', d: 'u', l: 'r', r: 'l' }[c])).join(''); }
    const others = votable(o);
    tc.at[n] = { back, face: faceBack, many: !!many };
    if (o.p.real) { hostCmd({ cmd: 'walk', path, face }); hostCmd(boothCmd(o)); }
    else {
      const vote = () => { if (!tc || !atB(n)) return; if (none) return noVoteDone(n); const k = Math.random(), cpu = SEA && SEA.likesOf && isBot(o.p), pick = cpu ? (botPick(o.p, others) || others[0]) : tc.tied ? others[Math.floor(Math.random() * others.length)] : (k < 0.72 ? tc.hot[0] : k < 0.94 ? tc.hot[1] : others[Math.floor(Math.random() * others.length)]); castVote(n, pick === n || !others.includes(pick) ? others.find(q => q !== n) || others[0] : pick, null); };
      if (many) setTimeout(vote, 1200 + Math.random() * 3500);     // all at once: from their seat, a moment each (their own screens show them alone at the booth)
      else { o.p.route = routeFrom(m.x, m.y, path);
        o.p.then = () => { o.p.dir = face; snap(o.p); /* at the booth they face the parchment (Tom, 2026-12-04: "they don't face the right way they need to face the paper when they're voting") */ setTimeout(() => { vote(); o.p.route = routeFrom(g.booth ? g.booth.x : m.x, g.booth ? g.booth.y : m.y, back); o.p.then = () => { o.p.dir = faceBack; }; }, 1300); }; }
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
  let revote = null, carry = null;                                // the tied names, between pressing Revote and the vote opening; what holds through it
  /* THROUGH A REVOTE (Tom, 2026-12-15, 04:59): a vote advantage set to go on through a revote keeps working there (a Block, by default);
     one that does not (an Extra vote, by default: the first vote only) is gone. */
  function carryOf(t) { const out = { none: {}, blocked: {}, extra: {}, played: [] };
    (t.played || []).forEach(q => { if (!q.revote) return; out.played.push(q);
      if (q.eff === 'block' && q.on) { out.none[q.on] = true; out.blocked[q.on] = true; }
      if (q.eff === 'steal' && q.on) { out.none[q.on] = true; out.extra[q.by] = (out.extra[q.by] || 0) + 1; }
      if (q.eff === 'extra') out.extra[q.by] = (out.extra[q.by] || 0) + 1; });
    return out; }
  const tiedNow = () => (tc && tc.order && !tc.order.out && tc.order.tie) || [];
  /* WHO VOTES (2026-12-13): at Tribal everyone but the jury; at the Final Tribal only the jury (and a finalist who breaks a tie) */
  const voterRole = o => tc && tc.final ? (!!(o.p.cast && o.p.cast.jury) || tc.breaker === o.p.who) : !(o.p.cast && o.p.cast.jury);
  const finalists = () => !gath ? [] : gath.list.filter(o => !(o.p.cast && o.p.cast.jury)).map(o => o.p.who);
  const votersNow = () => !gath ? [] : gath.list.filter(voterRole).filter(o => !(tc && tc.tied && tc.tied.includes(o.p.who)) && !(tc && tc.none && tc.none[o.p.who]));   // who votes this round
  const drawers = () => { const t = tiedNow(); return !gath ? [] : gath.list.map(o => o.p.who).filter(n => !t.includes(n)); };   // who would draw a rock
  function tieOut(name, how) {                                    // the tie is settled: this one goes
    if (!tc || !tc.order || tc.order.out) return; tc.order.out = name; tc.order.how = how; tc.order.seal = -1; tc.dead = null;   // no single vote sealed it
    hostCmd({ cmd: 'cut', title: how === 'rocks' ? 'THE ODD ROCK' : 'THE TRIBE HAS SPOKEN', sub: name }); say(name + (how === 'rocks' ? ' drew the odd rock.' : ' goes: the others agreed.')); renderPanel();
  }
  function drawRocks() { if (!tc) return; const safe = tc.safe || [], d = drawers().filter(n => !safe.includes(n)); if (!d.length) return say('Nobody is left to draw.'); tieOut(d[Math.floor(Math.random() * d.length)], 'rocks'); }
  /* NO VOTE (Tom, 2026-12-11): a switch on each player's row; on by itself for one carrying a LOST VOTE. Sent to the booth they walk up and
     back like anyone; nothing is counted, and "everyone has voted" does not wait on them. */
  const lostVote = who => !!(crew.jour && crew.jour.result && crew.jour.result[who] === 'lost') || packOfTrue(who).some(q => /^LOST VOTE$/i.test(q.name || ''));
  /* who a voter may vote for: a revote, only the tied; the Final Tribal, a finalist; Tribal, anyone but themselves and a juror */
  function votable(o) { const g = gath; return !tc || !g ? [] : tc.tied ? tc.tied.slice() : tc.final ? finalists() : g.list.filter(q => q !== o && !(q.p.cast && q.p.cast.jury) && !(tc.left && tc.left[q.p.who]) && q.p.who !== neckOf()).map(q => q.p.who); }
  /* A NO-SHOW (Tom, 2026-12-14, 14:28: "The host should also have a randomize vote button fir that empty player. So it still needs to be
     part of the event. I like the idea of keeping the bench empty so people can see the empty bench for flavour, not filled with a bot").
     The host marks a player Away in the vote list. They stay in the event and can be voted for; their seat stays empty (their figure is
     off the set) and their torch is not lit. Their vote is the host's: CAST the one they sent ahead, 🎲 RANDOM (anyone they could vote
     for), or NO VOTE. gath.noshow: { name: true }. */
  const noShow = who => !!(gath && gath.noshow && gath.noshow[who]);
  function setNoShow(o, on) { if (!gath) return; gath.noshow = gath.noshow || {}; if (on) gath.noshow[o.p.who] = true; else delete gath.noshow[o.p.who];
    o.p.away = !!on; if (!on) { o.p.trail = []; snap(o.p); } if (tc) tc.castFor = null; renderPanel(); }
  function noShowVote(o, how, name) { if (!tc || tc.votes.some(v => v.by === o.p.who)) return; const opts = votable(o);
    if (how === 'none') { (tc.went = tc.went || []).push(o.p.who); tc.none = tc.none || {}; tc.none[o.p.who] = true; tc.castFor = null; return renderPanel(); }
    const pick = how === 'random' ? opts[Math.floor(Math.random() * opts.length)] : name; if (!pick || !opts.includes(pick)) return;
    tc.castFor = null; tc.votes.push({ by: o.p.who, for: pick, ink: null, away: how }); say(o.p.who + "'s vote is in."); renderPanel(); }
  /* IDOLS AND ADVANTAGES AT TRIBAL (Tom, 2026-12-14, 15:00 to 16:01). Each held one carries pw { eff, when, until } (the builder). At each
     window the host presses its button; whoever holds one good for it gets a prompt on their own screen (cast.js 'power'), plays it or not,
     on whom; a play is the walk-up (they walk to the host and back, the view on them). The game counts: an idol (votes on them do not
     count), Steal (their vote is the stealer's), Block (no vote), Safety without power (off the set, safe, no vote), Extra vote (a second
     ballot at the booth), Other (the host by hand). Shot in the Dark: at the booth, once a season, revealed before the read. */
  const DEF_PW = { idol: { eff: 'idol', when: 'after', until: 'f5' }, advantage: { eff: 'other', when: 'after', until: 'f5' } };
  /* SHOT IN THE DARK, GOOD UNTIL (15:59): Off, or to the final 7, 6 (the default, the show's latest, C) or 5, or to the end */
  const SHOT_UNTIL = [['off', 'Off'], ['f7', 'Final 7'], ['f6', 'Final 6'], ['f5', 'Final 5'], ['end', 'End']];
  const shotUntil = () => { const S = crew.season; return S.shotUntil || (S.rules && S.rules.shot === false ? 'off' : 'f6'); };
  const shotNow = () => { const u = shotUntil(); return u === 'off' ? false : u === 'end' ? true : castLeft() >= +u.slice(1); };
  const castLeft = () => crew.season.cast.filter(c => !c.out && !c.gone && !c.jury).length;
  const goodNow = pw => pw.until === 'f5' ? castLeft() >= 5 : pw.until === 'merge' ? !crew.season.merged : true;
  function powersOf(p) { if (!p || !p.real || !tc) return [];    // (computer players do not play them yet: their own rules come later)
    const out = [], played = tc.played || [];
    (p.holds || []).forEach(h => { const f = h.find, item = f ? f.item : h.k; if (item !== 'idol' && item !== 'advantage') return;
      for (let i = 0; i < (h.n || 1); i++) out.push({ name: f ? String(f.name || item).toUpperCase() : 'HIDDEN IDOL', pw: (f && f.pw) || DEF_PW[item] }); });
    const seen = {}; return out.filter(q => { const k = q.name, n = played.filter(x => x.by === p.who && x.name === k).length; seen[k] = (seen[k] || 0) + 1; return seen[k] > n && goodNow(q.pw) && q.pw.eff !== 'half' && q.pw.eff !== 'beware' && !(tc.late && tc.late[p.who + '|' + k]); }); }   // (a half joins, a Beware idol waits for Condition met)
  const powersFor = (o, win) => powersOf(o.p).filter(q => q.pw.when === win);
  /* THE IMMUNITY NECKLACE (Tom, 2026-12-15, 05:24 to 05:29; the show: passed on only before the votes are cast, and the host no longer asks):
     the host puts it on whoever won (and may move it) until the vote opens; nobody can vote for its wearer; taken back at the next Challenge.
     A wearer who wants to give it away has GIVE IT in the "before the vote" window: they walk up and name who gets it. */
  const neckOf = () => (crew.season && crew.season.neck) || null;
  const NECK = 'IMMUNITY NECKLACE';
  function neckRow(x) { if (!gath || !(crew.season.merged || neckOf())) return;   // (individual immunity: after the merge)
    const f = make('div', 'field', '<span>📿</span>'), row = make('div', 'chips'); row.id = 'evneck';
    gath.list.filter(o => !(o.p.cast && o.p.cast.jury)).forEach(o => { const n = o.p.who, b = make('button', 'pick' + (neckOf() === n ? ' on' : ''), esc(n)); b.type = 'button'; b.setAttribute('data-neck', n); b.addEventListener('click', () => { crew.season.neck = neckOf() === n ? null : n; save(); renderPanel(); }); row.appendChild(b); });
    f.appendChild(row); x.c3.appendChild(f); }
  const neckHere = o => neckOf() === o.p.who && o.p.real && !(o.p.cast && o.p.cast.jury);
  /* what a player is asked in a window: their own idols and advantages good for it, and (before the vote) the necklace they wear */
  const askList = (o, win) => powersFor(o, win).map(q => ({ name: q.name, eff: q.pw.eff, target: !!(POW.effects[q.pw.eff] || {}).target }))
    .concat(win === 'before' && neckHere(o) ? [{ name: NECK, eff: 'neck', target: true }] : [])
    .concat(win === 'after' && tc.sitd && tc.sitd[o.p.who] != null && !(tc.sitdSeen || {})[o.p.who] ? [{ name: 'SHOT IN THE DARK', eff: 'sitd' }] : []);
  const windowNames = (o, eff) => gath.list.filter(q => !(q.p.cast && q.p.cast.jury) && !(tc.left && tc.left[q.p.who]) && !(eff === 'neck' && q === o)).map(q => q.p.who);
  function openWindow(win) { if (!tc || !gath) return; const W = tc.win = { win, wait: [] };
    gath.list.filter(o => !noShow(o.p.who) && !(o.p.cast && o.p.cast.jury)).forEach(o => { const list = askList(o, win); if (!list.length) return;
      if (!o.p.real) { if (list.some(q => q.eff === 'sitd')) setTimeout(() => sitdShow(o.p.who), 600); return; }   // (no screen to ask: the scroll is shown for them)
      W.wait.push(o.p.who);
      hostCmd({ cmd: 'power', by: o.p.who, win, list, names: windowNames(o, null), others: windowNames(o, 'neck') }); });
    hostCmd({ cmd: 'say', text: win === 'before' ? 'If anyone has an advantage to play before the vote, now is the time.' : 'If anyone has an idol or an advantage to play, now is the time.' });
    say(W.wait.length ? 'Asked: ' + W.wait.join(', ') + '.' : 'Nobody holds one for now.'); renderPanel(); }
  function walkUp(o, stay) { const g = gath; if (!g || !o.mark) return; const host = g.host || TSET() && TSET().host; if (!host) return;   // the walk-up: to the host and back, the view on them (15:05). stay: they do not walk back
    const to = { x: host.x, y: host.y + 1 }, path = stepsToward({ x: o.mark.x, y: o.mark.y }, to), back = [...path].reverse().map(c => ({ u: 'd', d: 'u', l: 'r', r: 'l' }[c])).join('');
    follow = o.p.who; if (o.p.seen) flyTo(o.p.px + 8, o.p.py + 8, 5);
    if (o.p.real) { hostCmd({ cmd: 'walk', path, face: 'up' }); if (!stay) hostCmd({ cmd: 'walk', path: back, face: o.mark.face || 'up' }); }
    else { o.p.route = routeFrom(o.mark.x, o.mark.y, path); o.p.then = () => { if (stay) return; o.p.route = routeFrom(to.x, to.y, back); o.p.then = () => { o.p.dir = o.mark.face || 'up'; snap(o.p); }; }; } }
  /* SHOT IN THE DARK, SHOWN AT THE IDOL CALL (Tom, 2026-12-15, 05:14: "yes it should be done the way the show does it"): whoever played it at
     the booth walks up with the unopened scroll when the host asks for idols and advantages; he opens it: SAFE (their votes do not count) or NOT SAFE */
  function sitdShow(by) { if (!tc || !tc.sitd || tc.sitd[by] == null || (tc.sitdSeen || {})[by]) return; const o = gath && gath.list.find(q => q.p.who === by); if (!o) return;
    (tc.sitdSeen = tc.sitdSeen || {})[by] = true; if (tc.win) tc.win.wait = tc.win.wait.filter(n => n !== by);
    walkUp(o); const safe = tc.sitd[by]; hostCmd({ cmd: 'cut', title: safe ? 'SAFE' : 'NOT SAFE', sub: by }); if (safe) (tc.immune = tc.immune || []).push(by);
    if (tc.order) recount(); say(by + "'s Shot in the Dark: " + (safe ? 'SAFE.' : 'not safe.')); renderPanel(); }
  /* SAFETY WITHOUT POWER, THE SHOW'S WAY (Tom, 2026-12-15, 04:52): after the walk-up they leave the set, and a boat takes them home at once */
  function swpHome(o) { walkUp(o, true); setTimeout(() => { if (o.p.real) { /* (their game is held: let it go before the boat) */ } makeTrip([o.p], 'camp', false, o.p.who); }, 2500); }
  function playPower(by, name, on, quiet0) { if (!tc || !gath) return; const o = gath.list.find(q => q.p.who === by); if (!o) return;
    const N = String(name).toUpperCase(); if (N === 'SHOT IN THE DARK') return sitdShow(by);
    if (N === NECK) { if (neckOf() !== by || !on || on === by) return; if (tc.win) tc.win.wait = tc.win.wait.filter(n => n !== by); crew.season.neck = on; save(); walkUp(o); hostCmd({ cmd: 'cut', title: 'IMMUNITY', sub: on }); say(by + ' gives the necklace to ' + on + '.'); return renderPanel(); }
    const q = powersOf(o.p).find(x => x.name === N); if (!q) return; const eff = q.pw.eff, E = POW.effects[eff] || {};
    (tc.played = tc.played || []).push({ by, name: q.name, eff, on: on || null, revote: q.pw.revote != null ? !!q.pw.revote : !!E.revote }); if (tc.win) tc.win.wait = tc.win.wait.filter(n => n !== by);
    hostCmd({ cmd: 'spend', name: q.name, by }); tc.none = tc.none || {};
    if (eff === 'nullify' && on) (tc.nulled = tc.nulled || {})[on] = true;   // THE IDOL NULLIFIER (06:40): secret, from the booth
    else if (eff === 'idol' && tc.nulled && tc.nulled[on || by]) hostCmd({ cmd: 'cut', title: 'NULLIFIED', sub: on || by });   // the idol goes up, and does nothing
    else if (eff === 'idol') (tc.immune = tc.immune || []).push(on || by);
    else if (eff === 'steal' && on) { tc.none[on] = true; tc.extra = tc.extra || {}; tc.extra[by] = (tc.extra[by] || 0) + 1; }
    else if (eff === 'block' && on) { tc.none[on] = true; (tc.blocked = tc.blocked || {})[on] = true; }
    else if (eff === 'swp') { tc.none[by] = true; (tc.left = tc.left || {})[by] = true; (tc.immune = tc.immune || []).push(by); }
    else if (eff === 'extra') { tc.extra = tc.extra || {}; tc.extra[by] = (tc.extra[by] || 0) + 1; }
    const secret = q.pw.when === 'pretc' || quiet0;               // set before Tribal: no walk-up, nothing said; only the blocked one learns, at the booth
    if (eff === 'swp') swpHome(o); else if (eff !== 'extra' && !secret) walkUp(o);
    if (eff === 'block' && on && !secret) hostCmd({ cmd: 'say', text: on + "'s vote is blocked." });   // the old way: announced for all
    say(by + ' plays ' + q.name + (on ? ' on ' + on : '') + (eff === 'other' ? ': yours to apply.' : '.'));
    if (eff === 'idol' && tc.order) recount();
    if (eff === 'idol' && tc.nulled && tc.nulled[on || by]) say('Nullified: the votes on ' + (on || by) + ' count.');
    renderPanel(); }
  /* BEFORE TRIBAL (Tom, 2026-12-15, 05:02: the modern show): told to production in their confessional channel; the host sets it here before
     anyone votes. Nothing shows at Tribal; a blocked player reads YOUR VOTE HAS BEEN BLOCKED at the booth. */
  let pretcPick = null;
  function pretcPanel(x) { if (!gath) return; const rows = []; gath.list.filter(o => !noShow(o.p.who)).forEach(o => powersFor(o, 'pretc').forEach(q => rows.push([o, q])));
    if (!rows.length) return; const f = make('div', 'field', '<span>📜</span>'), box = make('div', 'chips'); box.id = 'evpretc';
    rows.forEach(([o, q]) => { const k = o.p.who + '|' + q.name, b = make('button', 'pick' + (pretcPick === k ? ' on' : ''), esc(o.p.who) + ': ' + esc(q.name)); b.type = 'button'; b.setAttribute('data-pretc', k); b.addEventListener('click', () => { pretcPick = pretcPick === k ? null : k; renderPanel(); }); box.appendChild(b); });
    f.appendChild(box); x.c3.appendChild(f);
    const pick = pretcPick && rows.find(([o, q]) => o.p.who + '|' + q.name === pretcPick); if (!pick) return; const [o, q] = pick, E = POW.effects[q.pw.eff] || {};
    const go = on => { pretcPick = null; playPower(o.p.who, q.name, on, true); };
    if (!E.target) return void x.big('Set it', '', () => go(null), 'evpretcset');
    const t = make('div', 'chips'); t.id = 'evpretcon'; windowNames(o, null).filter(n => n !== o.p.who).forEach(n => { const b = make('button', 'pick', esc(n)); b.type = 'button'; b.setAttribute('data-pretcon', n); b.addEventListener('click', () => go(n)); t.appendChild(b); }); x.c3.appendChild(t); }
  /* the count again once an idol or a Shot in the Dark makes someone safe: their votes are read first, DOES NOT COUNT */
  function recount() { if (!tc) return; const imm = tc.immune || [], ok = tc.votes.filter(v => !imm.includes(v.for)), dnc = tc.votes.filter(v => imm.includes(v.for)).map(v => Object.assign({}, v, { dnc: true }));
    const o = EV.readingOrder(ok); o.order = dnc.concat(o.order); o.all = dnc.concat(o.all); o.seal = o.seal < 0 && !dnc.length ? -1 : o.seal + dnc.length; tc.order = o; tc.read = 0; tc.readIdx = []; }
  function passPower(by) { if (tc && tc.win) { tc.win.wait = tc.win.wait.filter(n => n !== by); renderPanel(); } }
  /* the host's button for a window: always there while anyone present holds one good for it (16:01: "so the host doesn't miss them") */
  function powerButton(x, win, label, id) { if (!gath) return; const n = gath.list.filter(o => !noShow(o.p.who) && !(o.p.cast && o.p.cast.jury) && askList(o, win).length).length, W = tc.win && tc.win.win === win ? tc.win : null;
    if (W && W.wait.length) x.stat('Waiting on ' + esc(W.wait.join(', ')) + '.', 'powstat');
    if (W && tc.sitd) W.wait.filter(n => tc.sitd[n] != null && !(tc.sitdSeen || {})[n]).forEach(n => { const b = x.big('Open ' + esc(n) + "'s scroll", 'quiet', () => sitdShow(n)); b.setAttribute('data-sitdopen', n); });   // NEVER BACK (2026-12-15, 10:41): a Shot in the Dark only; an idol is never played for anyone
    if (n && !W) x.big(label + ' (' + n + ')', 'warn', () => openWindow(win), id); }
  function noVoteDone(by) { if (!tc) return; (tc.went = tc.went || []).push(by); offB(by); renderPanel(); }
  function sitdTake(by) { if (!tc) return; const S = crew.season; (S.sitdUsed = S.sitdUsed || {})[by] = true; save();   // the Shot: no vote; one in six safe, told at the read
    (tc.sitd = tc.sitd || {})[by] = Math.floor(Math.random() * POW.sitdOdds) === 0; tc.none = tc.none || {}; tc.none[by] = true; (tc.went = tc.went || []).push(by); offB(by); renderPanel(); }
  const boothLine = () => { const b = boothN(); return !b.length ? '' : b.length === 1 ? esc(b[0]) + ' is at the voting booth.' : b.length + ' at the voting booth.'; };
  const votedN = () => !tc ? 0 : new Set(tc.votes.map(v => v.by)).size;   // (an extra vote is a second ballot, not a second voter)
  function castVote(by, name, ink) { if (!tc) return; tc.votes.push({ by, for: name, ink: ink || null }); offB(by); renderPanel(); }
  /* READING THE VOTES (Tom, 2026-12-04: "the host should see all the votes and then tap which one they read. And then ... the
     vote that's the boot should be sort of indicated that it's the boot so that he can know that he doesn't have to read further
     than that"; "unread ones stay hidden, and ... tapping is what triggers it to show ... on the player's screens"). tc.readIdx:
     which votes he has read, in the order he read them (places in tc.order.all). */
  const readOf = () => (tc && tc.readIdx) || [];
  const sealed = () => { const o = tc && tc.order; if (!o) return false; const r = readOf(); return o.out ? r.includes(o.seal) || r.length >= o.all.length : r.length >= o.order.length; };
  function readVote(i) {
    const o = tc && tc.order; if (!o || sealed() || i < 0 || i >= o.all.length) return; tc.readIdx = readOf(); if (tc.readIdx.includes(i)) return;
    tc.readIdx.push(i); tc.read = tc.readIdx.length; const v = o.all[i]; hostCmd({ cmd: 'vote', title: v.dnc ? 'DOES NOT COUNT' : (ORD[tc.read - 1] || 'NEXT') + ' VOTE', name: v.for, ink: v.ink });
    if (sealed()) { run().wait = null; run().step++; quiet(); }
    renderPanel();
  }
  function voteList() {                                          // who has voted, and a button for each who has not: tap them in any order. Only this list scrolls
    const box = make('div', ''), g = gath;
    const list = make('div', 'list vote');   // small faces, so the names have room on a phone (Tom saw MAYA cut to "M")
    g.list.filter(voterRole).forEach(o => {
      const v = tc.votes.find(q => q.by === o.p.who), row = make('div', 'item'), col = make('div', 'grow'); row.appendChild(PAINT().face(o.p));
      col.appendChild(make('div', 't', esc(o.p.who))); row.appendChild(col);                     // the name on its own line, the button under it: names fit on a phone
      if (tc.tied && tc.tied.includes(o.p.who)) { col.appendChild(make('span', 'tag', 'Tied: no vote')); list.appendChild(row); return; }
      const none = !!(tc.none && tc.none[o.p.who]), went = (tc.went || []).includes(o.p.who);
      if (v) col.appendChild(make('span', 'tag found', noShow(o.p.who) ? 'Away: voted' : 'Voted'));
      else if (went) col.appendChild(make('span', 'tag', noShow(o.p.who) ? 'Away: no vote' : 'No vote'));
      else if (noShow(o.p.who)) {                                   // away: the host casts their vote (14:28)
        const two = make('div', 'sendrow'), btn = (t, id, fn, on) => { const e = make('button', 'pick novote' + (on ? ' on' : ''), t); e.type = 'button'; e.setAttribute(id, o.p.who); e.addEventListener('click', ev => { ev.stopPropagation(); fn(); }); two.appendChild(e); return e; };
        btn('Away', 'data-away', () => setNoShow(o, false), true);
        btn('Cast', 'data-awaycast', () => { tc.castFor = tc.castFor === o.p.who ? null : o.p.who; renderPanel(); }, tc.castFor === o.p.who);
        btn('🎲', 'data-awayrandom', () => noShowVote(o, 'random')).setAttribute('aria-label', 'Random vote');
        btn('No vote', 'data-awaynone', () => noShowVote(o, 'none'));
        col.appendChild(two);
        if (tc.castFor === o.p.who) { const names = make('div', 'sendrow'); votable(o).forEach(n => { const e = make('button', 'pick novote', esc(n)); e.type = 'button'; e.setAttribute('data-castname', n); e.addEventListener('click', ev => { ev.stopPropagation(); noShowVote(o, 'cast', n); }); names.appendChild(e); }); col.appendChild(names); }
      }
      else if (atB(o.p.who)) {                                      // at the booth; one who has dropped: the vote waits, the host sends the booth again or casts what they tell him (05:23)
        const drop = dropped(o.p); col.appendChild(make('span', 'tag wait', drop ? 'Dropped' : 'At the booth'));
        if (o.p.real) { const two = make('div', 'sendrow'), btn = (t, id, fn, on) => { const e = make('button', 'pick novote' + (on ? ' on' : ''), t); e.type = 'button'; e.setAttribute(id, o.p.who); e.addEventListener('click', ev => { ev.stopPropagation(); fn(); }); two.appendChild(e); };
          btn('Booth again', 'data-rebooth', () => { hostCmd(boothCmd(o)); say(o.p.who + ': the booth again.'); });
          btn('Cast', 'data-dropcast', () => { tc.castFor = tc.castFor === o.p.who ? null : o.p.who; renderPanel(); }, tc.castFor === o.p.who);
          col.appendChild(two);
          if (tc.castFor === o.p.who) { const names = make('div', 'sendrow'); votable(o).forEach(n => { const e = make('button', 'pick novote', esc(n)); e.type = 'button'; e.setAttribute('data-castname', n); e.addEventListener('click', ev => { ev.stopPropagation(); tc.castFor = null; const a = tc.at[o.p.who]; castVote(o.p.who, n, null); if (a) hostCmd({ cmd: 'walk', path: a.back, face: a.face || 'up' }); say(o.p.who + "'s vote is in."); }); names.appendChild(e); }); col.appendChild(names); } }
      }
      else { const b = make('button', 'btn small', 'Send'); b.type = 'button'; b.disabled = boothN().length > 0; b.className = 'btn small send'; b.addEventListener('click', e => { e.stopPropagation(); sendToBooth(o); });
        /* Send and No vote side by side under the name, so the name keeps the whole line (Tom saw MAYA cut to "M") */
        const nb = make('button', 'pick novote' + (none ? ' on' : ''), 'No vote'); nb.type = 'button'; nb.setAttribute('data-novote', o.p.who); nb.addEventListener('click', e => { e.stopPropagation(); tc.none = tc.none || {}; if (none) delete tc.none[o.p.who]; else tc.none[o.p.who] = true; renderPanel(); });
        const aw = make('button', 'pick novote', 'Away'); aw.type = 'button'; aw.setAttribute('data-away', o.p.who); aw.addEventListener('click', e => { e.stopPropagation(); setNoShow(o, true); });
        const two = make('div', 'sendrow'); two.appendChild(b); two.appendChild(nb); two.appendChild(aw); col.appendChild(two); if (!boothN().length) { row.style.cursor = 'pointer'; row.addEventListener('click', () => sendToBooth(o)); } }   // the whole row taps too
      list.appendChild(row);
    });
    box.appendChild(list); return box;
  }
  function readOut() {                                           // every vote, in the order to read them; he taps one to read it
    const o = tc.order, r = readOf(), done = sealed(), list = make('div', 'list votes'), next = o.all.findIndex((v, i) => !r.includes(i));
    o.all.forEach((v, i) => {
      const read = r.includes(i), boot = !!o.out && i === o.seal, past = !!o.out && i > o.seal, row = make('button', 'item vrow' + (read ? ' read' : '') + (boot ? ' boot' : '') + (past ? ' past' : '') + (!done && i === next ? ' next' : ''));
      row.type = 'button'; row.disabled = read || done; row.setAttribute('data-vote', i); if (!done && i === next) row.id = 'readnext';
      row.appendChild(PAINT().parch(v, 96));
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
  let evSel = null, evStage = null, evWho = 'all', evPicked = null;
  /* ONE ICON A THING (Tom, 2026-12-03: "Can we try to use the icons that are the same whenever we can?"): the same picture wherever the thing shows */
  const IC = { camp: '🏕️', move: '⛵', pack: '🎒', items: '🛒', message: '💬', call: '📞', conf: '🎤', say: '📣' };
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
    if (K === 'challenge') takeSplit('Challenge', 'challenge');   // a split the moment a Challenge is started (Tom, 2026-12-11: "when the host presses the event for the challenge to bring everyone, that's when he can know who gets the advantage")
    const call = evCall(K, evWho), who = call.who;
    who.forEach(p => { if (standOf(p) === 'exile') setStand(p, 'in'); });   // added by hand from Exile: they are back in the game
    const place = evPlace(K), a = place === 'arena' && evArea ? arenas().find(q => q.b.name === evArea) : null;   // where: the event's own Where (events.js)
    const g = makeTrip(who, a ? { name: a.name, at: a.at, area: a.b.name } : placeDest(place === 'tribal' ? 1 : place === 'auction' ? 2 : 0), evSnap, null, { event: K }); evAdd.clear(); evSnap = false; if (g) renderPanel();
  }
  /* EXILE (the show's usual form, checked 2026-12-08: sent after a challenge, away at least a day, back at the next challenge; SET_RESEARCH
     has where the beach is). Sent: a trip of one to Exile Beach, and they stand "On Exile", which every other event skips. Rejoin:
     back to their own camp, or into another tribe (its buff, its camp), or straight to the challenge. */
  const exileDest = () => { const a = allAreas().find(q => /EXILE/.test(q.b.name)); return a ? { name: a.name, at: a.at, area: a.b.name } : null; };
  const onExile = () => people.filter(p => p.cast && standOf(p) === 'exile');
  /* WHAT WAITS ON EXILE (Tom, 2026-12-14, 15:22; 2026-12-15, 04:50): one crate, always, with a pot, a machete and flint, refilled for each one sent;
     the supplies stay on Exile. The clue the host types goes to the player's journal. On Exile they earn by what they do there (their own fire),
     nothing from their tribe's camp (crew_score.js). */
  const EXILE_KIT = ['pot', 'machete', 'flint'];
  function exileCrate() { const a = allAreas().find(q => /EXILE/.test(q.b.name)); if (!a) return null;
    let c = crew.things.find(t => t.exile && t.kind === 'crate');
    if (!c) { const at = nearest(a.at.x, a.at.y, (x, y) => walkable(x, y) && !crew.things.some(t => t.map === 'world' && t.x === x && t.y === y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y), 12); if (!at) return null;
      c = { id: 'exilecrate', map: 'world', x: at.x, y: at.y, kind: 'crate', holds: null, need: 1, found: null, cap: TAB('BOXES').crate.cap.slice(), slots: [], exile: true }; crew.things.push(c); }
    c.slots = EXILE_KIT.map(id => [id, 1]); return c; }
  function exileSend(p, clue) { const d = exileDest(); if (!p || !d) return say('There is no Exile on this set.'); const g = makeTrip([p], d, evSnap, p.who, { event: 'exile' }); if (!g) return; setStand(p, 'exile'); evSnap = false;
    const box = exileCrate(); if (box && clue) box.note = { name: 'CLUE', text: clue };   // in the crate, found when it is opened (2026-12-14, 15:22; the fix 2026-12-15, 10:01)
    save(); quiet(); renderPanel(); }
  /* THE EXILE BALLOT: on the booth everyone already knows, from where they stand (no walk); a computer player picks as it would vote */
  function exileVoted(by, name) { const es = evState.exile, B = es && es.exb; if (!B || !B.open || !B.voters.includes(by) || B.votes[by] || !B.cands.includes(name)) return; B.votes[by] = name; save(); renderPanel(); }
  function exileBallot(es) { const B = es.exb; B.open = true; B.votes = {};
    B.voters.forEach(n => { const p = person(n); if (!p) return; const names = B.cands.filter(q => q !== n); if (!names.length) return;
      if (p.real) { hostCmd({ cmd: 'booth', by: n, names, exile: true }); hostCmd({ cmd: 'free' }); }
      else setTimeout(() => exileVoted(n, (isBot(p) && botPick(p, names)) || names[Math.floor(Math.random() * names.length)]), 800 + Math.random() * 2500); });
    say('The ballot is open.'); renderPanel(); }
  function exileCount(B) { const n = {}; Object.values(B.votes).forEach(v => { n[v] = (n[v] || 0) + 1; }); const top = Math.max(0, ...Object.values(n)); return { n, top: Object.keys(n).filter(k => n[k] === top) }; }
  function joinTribe(p, ti) {                                       // one player into another tribe: its buff, a place at its camp (a swap of one)
    const S = crew.season, tr = S.tribes[ti]; if (!tr || p.cast.tribe === ti) return; p.cast.tribe = ti; p.tribe = tr; p.style = G.survivorLook(p.cast.look, tr.color, true, false); p.bare = G.survivorLook(p.cast.look, tr.color, false, false);
    const taken = people.filter(q => q !== p && q.cast && q.cast.tribe === ti).map(q => [q.home.x, q.home.y].join()), spot = campSpots(tr.camp, 24).find(q => !taken.includes([q.x, q.y].join())); if (spot) p.home = spot;
    lastCast = ''; sendJoin(); fillMe(); quiet();
  }
  function exileBack(p, to) {                                       // to: 'camp', 'challenge', or a tribe's number (joins it, then its camp)
    if (!p) return;
    /* EXILE'S SUPPLIES STAY ON EXILE (Tom, 2026-12-15, 06:09: "Yes, I want that fixed now"): what they carry of the crate's kit (a pot, a
       machete, flint: one of each at most) goes back into the crate as they leave */
    { const H = holdsOf(p) || []; EXILE_KIT.forEach(id => { if (H.some(q => q.k === id && (q.n || 1) > 0)) packTake(p, { k: id }); }); exileCrate(); }
    if (typeof to === 'number') joinTribe(p, to);
    const a = to === 'challenge' && evArea ? arenas().find(q => q.b.name === evArea) : null;
    const g = makeTrip([p], to === 'challenge' ? (a ? { name: a.name, at: a.at, area: a.b.name } : placeDest(0)) : 'camp', evSnap, p.who, to === 'challenge' ? { event: 'challenge' } : null); if (!g) return;
    setStand(p, 'in'); evSnap = false; quiet(); renderPanel();
  }
  /* ---------------- THE GAMES THAT PLUG IN (Tom, 2026-12-11, 05:43 and 05:46; challenges.js) ----------------
     The same plumbing for every game: the host lays it out and starts it from the event; the game is played on the players' screens;
     it reports the finish order (a challenge) or a win or a loss (a journey). Each game's own controls are its PLAYCTL entry. The state
     is the host's: crew.play (a challenge game), crew.jour (a journey). Pieces on the set: tiles on the ground, the board's slots,
     the perch and the dig's piles in crew.things, each marked play: true, so Clear takes them all away. */
  const PLAYS = window.SURVIVOR_PLAYS;
  const playClear = () => { crew.things = crew.things.filter(c => !c.play); crew.ground = (crew.ground || []).filter(g => !g.play); crew.play = null; save(); };
  const jourClear = () => { crew.things = crew.things.filter(c => !c.jour); crew.jour = null; save(); };
  function playHeard(d) {
    if (d.what === 'joined') say('Two halves joined: ' + d.who + ' holds an idol.');   // (2026-12-15, 06:58)
    if (d.what === 'done' && crew.play && !crew.play.done.includes(d.tribe)) { crew.play.done.push(d.tribe); save(); renderPanel(); }
    if (d.what === 'answer' && crew.jour && crew.jour.id === d.id) { crew.jour.answers[d.who] = d.answer; save(); renderPanel(); }
    if (d.what === 'jour' && crew.jour && crew.jour.id === d.id) { crew.jour.result[d.who] = d.result; jourMark(d.who, d.result); save(); renderPanel(); }
  }
  /* a lost vote shows on the host's page (Tom, 05:47: "you would just know as the host, like that player has that") */
  function jourMark(who, r) { const p = person(who); if (p && p.cast && r === 'lost') p.cast.lostVote = true; }
  const playTribes = () => { const S = crew.season; return S ? S.tribes.map((t, i) => ({ t, i, ps: people.filter(p => p.cast && p.cast.tribe === i && standOf(p) === 'in' && !onLeave(p)) })).filter(q => q.ps.length) : []; };
  /* THE TILE HUNT: lay it out on the field, the callers to their perch, everyone else free on the field */
  function playLay(id) {
    const P = PLAYS.game(id), tr = playTribes(); if (!P || !tr.length) return say('Nobody to play.');
    playClear(); const L = P.lay(tr.map(q => q.t.name), Date.now() & 0xffff, (x, y) => tileOf('world', x, y)), mk = (o, k) => Object.assign({ id: 'pl' + k + Math.random().toString(36).slice(2, 7), map: 'world', holds: null, found: null, play: true }, o);
    L.tiles.forEach(q => (crew.ground = crew.ground || []).push({ map: 'world', x: q.x, y: q.y, item: 'ctile_' + crew.season.tribes.find(t => t.name === q.tribe).color, ctile: q.n, tribe: q.tribe, by: 'HOST', play: true }));
    L.slots.forEach((q, k) => crew.things.push(mk({ kind: 'tslot', x: q.x, y: q.y, i: q.i, tribe: q.tribe, tile: null }, 's' + k)));
    L.perch.forEach((q, k) => crew.things.push(mk({ kind: 'perch', x: q.x, y: q.y, tribe: q.tribe }, 'p' + k)));
    crew.play = { game: id, phase: 'set', rope: L.rope, perch: L.perch, slots: L.slots.filter(q => q.i === 0).map(q => ({ tribe: q.tribe, x: q.x, y: q.y })), callers: {}, done: [], t0: null };
    save(); renderPanel(); say('The field is set out.');
  }
  function playGo() {
    const pl = crew.play; if (!pl) return; const tr = playTribes(); pl.phase = 'on'; pl.t0 = Date.now();
    tr.forEach(q => { const name = q.t.name, caller = person(pl.callers[name]), rest = q.ps.filter(p => p !== caller), sl = pl.slots.find(o => o.tribe === name), pc = pl.perch.find(o => o.tribe === name);
      if (caller && pc) { const g = makeTrip([caller], { name: 'The perch', at: { x: pc.x, y: pc.y + 1 } }, true, caller.who, { event: 'play' }); if (g) g.playPerch = true; }
      if (rest.length && sl) { const g = makeTrip(rest, { name: 'The tile hunt', at: { x: sl.x + 4, y: sl.y - 2 } }, true, name, { event: 'play' }); if (g) g.playField = true; } });
    save(); renderPanel(); say('Go!');
  }
  function playTick() {                                             // the field players are let go once they stand on the field; the board's state
    const pl = crew.play; if (!pl || pl.phase !== 'on') return;
    trips.filter(g => g.playField && g.phase === 'there').forEach(g => tripRoam(g));
    pl.tribes = playTribes().map(q => q.t.name);
    pl.tribes.forEach(t => { const st = PLAYS.board(crew.things.filter(c => c.kind === 'tslot' && c.tribe === t).map(c => ({ i: c.i, tile: c.tile, tribe: t })), t); if (st === 'done' && !pl.done.includes(t)) { pl.done.push(t); save(); renderPanel(); } });
  }
  /* THE JOURNEY: who goes, by boat to the sandbank; the offer; the dig; back to camp */
  function jourSend(names, game) {
    const ps = names.map(person).filter(Boolean), I = PLAYS.ISLETS.sandbank; if (!ps.length) return say('Pick who goes.');
    jourClear(); const g = makeTrip(ps, { name: 'The sandbank', at: { x: I.x, y: I.y }, landing: 'sandbank' }, evSnap, ps.length > 1 ? 'The journey' : ps[0].who, { event: 'journey' }); evSnap = false; if (!g) return;
    crew.jour = { id: 'j' + Date.now().toString(36), who: ps.map(p => p.who), game: game || 'dig', phase: 'there', answers: {}, result: {}, t0: null };
    save(); renderPanel();
  }
  function jourLay(text) {
    const j = crew.jour, P = PLAYS.game(j && j.game); if (!j || !P) return; crew.things = crew.things.filter(c => !c.jour);
    const L = P.lay(Date.now() & 0xffff); L.piles.forEach((q, k) => crew.things.push({ id: 'jd' + k + Math.random().toString(36).slice(2, 6), kind: 'mound', map: 'world', x: q.x, y: q.y, need: 1, dig: true, jour: true, found: null, holds: k === L.prize ? { type: 'advantage', name: 'ADVANTAGE', text: text || '' } : null }));
    j.rope = L.rope; j.start = L.start; j.text = text || ''; save(); renderPanel(); say('The piles are set out.');
  }
  function jourOffer() { const j = crew.jour; if (!j) return; j.phase = 'offer'; people.filter(p => j.who.includes(p.who) && isBot(p)).forEach(p => { j.answers[p.who] = botRisk(p) ? 'risk' : 'keep'; }); save(); renderPanel(); }
  function jourDig() {
    const j = crew.jour; if (!j) return; j.phase = 'dig'; j.t0 = Date.now();
    const risk = people.filter(p => j.who.includes(p.who) && j.answers[p.who] === 'risk'); if (risk.length) { const g = makeTrip(risk, { name: 'The dig', at: j.start }, true, 'The dig', { event: 'journey' }); if (g) g.playDig = true; }
    save(); renderPanel();
  }
  const DIG_GRACE = 5;   // seconds after time up before a real player's silence counts as not found (C)
  function jourTick() {
    const j = crew.jour; if (!j || !j.t0) return;
    if (j.phase === 'over' && !j.swept && Date.now() > j.t0 + (window.SURVIVOR_CATALOG.TUNE.dig.secs + DIG_GRACE) * 1000) { j.swept = true; j.who.forEach(n => { if (j.answers[n] === 'risk' && !j.result[n]) { j.result[n] = 'lost'; jourMark(n, 'lost'); } }); save(); renderPanel(); return; }   // risked, no result, connected or not: the vote is lost (2026-12-15, 12:24)
    if (j.phase !== 'dig') return;
    trips.filter(g => g.playDig && g.phase === 'there').forEach(g => tripRoam(g));
    if (Date.now() > j.t0 + window.SURVIVOR_CATALOG.TUNE.dig.secs * 1000) { j.phase = 'over'; j.who.forEach(n => { if (j.answers[n] === 'risk' && !j.result[n]) { const p = person(n); if (p && isBot(p)) { j.result[n] = 'lost'; jourMark(n, 'lost'); } } }); save(); renderPanel(); }
  }
  /* a computer player takes the risk by its dials: the bold and the strategic risk it, the careful keep it (Claude's rule, C) */
  const botRisk = p => { const D = (SEA && SEA.dialsOf) ? SEA.dialsOf(p.cast) : {}; return Math.random() < 0.5 + 0.15 * ((D.fickle || 0) - (D.lazy || 0)); };
  function jourHome() { const j = crew.jour; if (!j) return; const ps = j.who.map(person).filter(Boolean); if (ps.length) makeTrip(ps, 'camp', evSnap, ps.length > 1 ? 'The journey' : ps[0].who); evSnap = false; jourClear(); renderPanel(); }
  /* THE FLOOR (Tom, 2026-12-11, 03:38 to 03:43): the host hands the floor to one player; their screen says it is their turn and everyone
     sees who has it. A Discord bot will later make the same buttons mute and unmute; the host never has to open Discord. */
  function demoSeason() { const S = crew.season; if (!S || S.begun || !SEA) return; S.tribes.forEach((t, ti) => SEA.fill(S, ti)); S.cast.forEach(c => { c.sched = 'always'; }); /* (always on: a demo shows every player) */ save(); begin(); S.demo = true;   /* (a demo's computer players never take the host's head start: crew_bots.js, stepBots) */ setTimeout(() => { S.cast.forEach(c => { delete c.unplaced; }); window.CREWVIEW.skipOpening(true); people.forEach(p => { if (isBot(p)) p.botWait = 120 + Math.random() * 1200; });   /* a demo is there to be watched: each sets about its day within 20 seconds, not after the three to six minutes a page gives the host to himself */ save(); renderPanel(); say('A demo season: every event is ready.'); }, 300); }
  function floorTo(who) { crew.floor = who && !(crew.floor && crew.floor.who === who) ? { who, t: Date.now() } : null; save(); renderPanel(); }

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
    const S = crew.season, P = S.merged ? person(es.won) : null, group = P ? [es.won].concat(es.bring || []) : null, ti = P ? P.cast.tribe : S.tribes.findIndex(t => t.name === es.won), tr = S.tribes[ti]; if (!tr) return;
    const put = [], free = (x, y) => walkable(x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !people.some(p => p.seen && !p.away && p.x === x && p.y === y);
    const win = people.filter(p => p.cast && (group ? group.includes(p.who) : p.cast.tribe === ti) && p.seen && !p.away && !onLeave(p)), cx = win.length ? Math.round(win.reduce((a, p) => a + p.x, 0) / win.length) : null, cy = win.length ? Math.round(win.reduce((a, p) => a + p.y, 0) / win.length) : null;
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
    gathered() { const ok = trips.some(g => g.phase === 'there' && !g.home); return { ok, why: ok ? '' : 'Nobody is gathered yet.' }; },   // the Merge: they are together somewhere, wherever the host brought them
    tribalSeated() { const ok = !!(gath && gath.phase === 'locked' && gath.trip && trips.includes(gath.trip) && TCEV.has(gath.trip.event)); const no = gath && gath.set ? gath.list.filter(o => o.noTorch).length : 0; return { ok, why: ok ? '' : no ? no + (no === 1 ? ' player has' : ' players have') + ' no torch.' : gath && gath.set && !crew.lightOn && unlitHere().length ? 'The torches are not lit yet.' : 'Nobody is at Tribal yet.' }; },
    atChallenge() { const ok = (crew.play && crew.play.phase !== 'set') || trips.some(g => g.phase === 'there' && !g.home && (g.name === PLACES[0][1] || arenas().some(a => a.name === g.name)));   /* (a game on the field: they are at the challenge) */ return { ok, why: ok ? '' : 'Nobody is at a challenge yet.' }; }
  };
  function stepCond(K) { const e = evDef(K); return e && e.ready ? EVREADY[e.ready]() : { ok: true, why: '' }; }
  const EVUNDO = {                                               // what Back a step also takes back (a stage's undo)
    challengeResult(es) { es.won = null; if (es.given) { const put = es.given; crew.ground = (crew.ground || []).filter(g => !put.some(q => q.x === g.x && q.y === g.y && q.item === g.item && g.by === 'HOST')); es.given = null; } },   // the prizes that were put out and still lie there are taken back
    tribalRead() { if (tc && tc.order && tc.order.out) { const c = crew.season.cast.find(q => q.name === tc.order.out); if (c) c.out = false; tc.read = 0; tc.readIdx = []; run().wait = null; snuffUndo(); } },
    tribalVote() { if (tc) { if (tc.order && tc.order.out && (snuff || snuffGone)) { const c = crew.season.cast.find(q => q.name === tc.order.out); if (c) c.out = false; snuffUndo(); }   // part way through the torch, or walked out and waiting to be booted: they come back too
      tc.order = null; tc.read = 0; tc.readIdx = []; run().wait = null; } }
  };
  let stepArm = 0, stepView = null;   // stepView: the finished step the host tapped to look at ('event:step'); stepArm: when Go back here turned to OK? (4 s, as Clear board)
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
  /* THE CEREMONY (2026-12-14): who at Tribal still holds an unlit torch; crew.lightOn: the host has said "light your torches" */
  const litNow = p => p.torch === 'lit' || !!p.seat || (!p.real && p.sat);
  const unlitHere = () => !gath || !gath.set ? [] : gath.list.filter(o => o.p.cast && !o.juror && !o.p.cast.jury && !o.p.cast.out && !o.p.cast.gone && o.p.torch !== 'out' && !litNow(o.p) && !noShow(o.p.who));   // (a no-show's torch is not lit, 2026-12-14)
  const EVIS = {                                                  // conditions
    tribesEven: () => { const n = playingCounts(); const v = Object.values(n); return v.length > 0 && v.every(k => k === v[0]); },   // the Challenge's Sit out: skipped when even (14:41)
    torchesLit: () => !!(gath && gath.set && gath.list.length && (gath.litDone || (!unlitHere().length && (gath.litDone = true)))),   // once lit, it stays done for this Tribal (a snuffed torch later does not reopen it)
    juryAway: () => juryAway().length > 0,
    auctionPaid: () => !!(crew.auction && crew.auction.paid),                        // jurors not at the set yet (the jury, 2026-12-13)
    seatedHere: x => !!(x.here && x.here.phase === 'locked'),
    trip: x => !!x.mine,
    tripThere: x => !!(x.mine && x.mine.phase === 'there'),
    roamersOut: x => roamersOut(x.es).length > 0,
    canSendHome: x => !!((x.mine && x.mine.phase === 'there') || (!x.mine && roamersOut(x.es).length)),
    prizesGiven: x => x.K === 'challenge' && !!(x.es.won && x.es.given),
    someoneToBring: x => evCall(x.K, evWho).who.length > 0,
    someoneOnExile: () => onExile().length > 0,
    onJourney: () => !!crew.jour,
    playDone: x => { const gm = GMS && x.es.game ? GMS.game(x.es.game) : null; return (!(gm && gm.play && PLAYS.game(gm.play)) && !!(x.es.done && x.es.done.in)) || !!x.es.played; },   // (ticked only once they are there, so the trail reads in order)   // a game with no module of its own is played on the call: nothing to do here
    exilePlace: () => !!exileDest(),
    clueTyped: x => !!String(x.es.clue || '').trim(),
    onTribalSet: () => people.some(p => p.cast && !p.away && !onLeave(p) && (G.TRIBAL_SETS || []).some(q => q.inside(p.x, p.y))),
    openingOver: x => !trips.some(g => g.opening) && !roamersOut(x.es).length,
    swapDone: x => !!(x && x.es && x.es.swapped),                     // the swap's buffs are all open: the tribes are the new ones
    buffsOpen: () => { const B = crew.buffs; return !!crew.season.merged || !!(B && B.out && B.who.every(id => B.open[id] != null)); },   // (merged: the buffs are all open, and the hand-out's own note is gone)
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
    swap(es) { es.swapped = null; es.tribes = null; },
    challenge(es) { if (crew.season) crew.season.neck = null; es.won = null; es.played = false; es.game = null; es.kind = null; es.prizes = []; es.given = null; es.sel = null; es.add = false; es.pick = false; const st = crew.season.stand || {}; Object.keys(st).forEach(id => { if (st[id] === 'sit') delete st[id]; }); }   // (sitting out is one challenge: it ends with it)
  };
  const EVFROM = {                                                // lists to pick from
    canBeExiled: () => evCall('exile', 'all').who,
    onExile: () => onExile(),
    campBeaches: () => SEA.CAMPS.map((q, i) => [i, q[1]]),            // every camp beach on the map, for the merged tribe (the map never changes: he only picks one)
    rejoinPlaces: x => { const p = person(x.es.back); return [['camp', 'Their camp'], ['challenge', 'The challenge']].concat(x.S.tribes.map((t, i) => [i, 'Join ' + t.name]).filter(([i]) => i !== p.cast.tribe)); }
  };
  const EVLINE = {                                                // worked-out words
    auctionMoney: () => { const A = crew.auction; return A && A.paid ? 'Everyone has ' + AU.money + ' to spend.' : 'Everyone gets ' + AU.money + '.'; },
    juryLine: () => { const all = jurors().length, away = juryAway().length; return !all ? 'No jury yet.' : away ? away + ' of ' + all + ' at Ponderosa.' : 'The jury is seated.'; },
    onTheWay: x => x.here && x.here.phase === 'locked' ? 'On their marks.' : 'On their way.',
    whoWon: x => { const es = x.es, pz0 = es.kind === 'immunity' ? [] : (es.prizes || []), n = es.given.filter(q => !q.none).length, tr = pz0.filter(q => q.box === 'trip').map(q => prizeName(q.id)); return '<b>' + esc(es.won) + '</b> won. ' + (n ? n + (n === 1 ? ' prize is' : ' prizes are') + ' out.' : '') + (tr.length ? ' Trip: ' + esc(tr.join(', ')) + '.' : ''); },   // who won and what is out, still in view on Send home
    nobodyOut: x => x.stillAtSet ? 'They are free to roam.' : 'Nobody is out.',
    maroonPlace: () => 'To ' + esc(crew.maroon === 'yadua' ? 'Yadua\'s sand triangle' : 'Monuriki\'s sand point') + '.',
    onExile: () => 'On Exile: <b>' + esc(onExile().map(p => p.who).join(', ')) + '</b>.',
    isOnExile: x => '<b>' + esc(person(x.es.back).who) + '</b> is on Exile.'
  };
  const EVDO = {                                                  // what a button does
    bringIn: x => bringIn(x.K),
    juryIn: () => { juryIn(); renderPanel(); },
    auctionMoney: x => { auctionStart(); x.done.money = true; renderPanel(); },
    /* THE FINAL TRIBAL'S THREE ROUNDS (2026-12-13, 16:30: the show's order): the host's line on every screen; the talk is on the call */
    roundOpen: x => { hostCmd({ cmd: 'say', text: 'Finalists, your opening statements.' }); x.es.r1 = true; renderPanel(); },
    roundJury: x => { hostCmd({ cmd: 'say', text: 'Jury, it is your turn. A question, or a speech.' }); x.es.r2 = true; renderPanel(); },
    roundClose: x => { hostCmd({ cmd: 'say', text: 'Finalists, your closing statements.' }); x.es.r3 = true; x.done.talk = true; renderPanel(); },
    sendHome: x => { if (x.K === 'merge' && crew.season.merged) { mergeCamp(SEA.CAMPS[x.es.camp || 0][0]); x.done.camp = true; }   /* the merged tribe's camp is the one picked: home is there now */ x.done.home = true; x.es.roamers = null; tripHome(x.mine, evSnap); evSnap = false; renderPanel(); },
    letRoam: x => { x.done.home = true; x.es.roamers = x.mine.list.map(o => o.p.who); tripRoam(x.mine); renderPanel(); },
    sendRoamersHome: x => { const out = roamersOut(x.es); x.es.roamers = null; if (x.K === 'merge' && crew.season.merged) { mergeCamp(SEA.CAMPS[x.es.camp || 0][0]); x.done.camp = true; } if (x.K === 'challenge' && crew.play) playClear(); homeOrBack(out, evSnap, tribeLabel(out)); evSnap = false; renderPanel(); },   // let roam: Send them home, when the host is ready
    /* THE OPENING IS AN EVENT (Tom, 2026-12-03: "make the game intro an event that you can fire whenever ... if the game is first starting, obviously you press the start button and it begins ... but the intro doesn't actually fire until you press the event"; "imagine just firing it off randomly just for fun ... it's inconsequential, it's just flavor"). Everyone is boated in to the marooning beach (Settings, 4), and stands there as one group to send on. */
    playOpening: x => { x.done.do = true; x.es.roamers = null; endGather(); if (opening) finishOpening(); trips = []; docks = []; moored = {}; dropHost(); if (beginOpening()) { save(); say('Here come the boats.'); } else say('Nobody to bring in.'); renderPanel(); },
    /* VOICE ONLY (Tom, 2026-12-04: the Talk step "doesn't need something for typing ... it should all just be voice"). The call
         button is a placeholder until Discord is connected. And NO DEAD STOPS ("why do I have to hit the button twice to get
         there?"): Done talking opens the vote. */
    groupCall: x => { const to = x.here ? x.here.who : 'Everyone'; logTalk('call', to, 'Group call'); renderPanel(); },
    talkDone: x => { x.done.talk = true;
      if (x.K === 'tribal') { const S = crew.season, fireNow = (x.es.fire != null ? x.es.fire : finalists().length === 4);   // the final four: fire-making instead of the vote
        if (fireNow) { evStage = 'fire'; renderPanel(); return; } x.done.fire = true; evStage = 'vote'; }
      if (x.K === 'tribal' && x.here && x.here.phase === 'locked' && !tc) evGo(['Open the vote', 'vote']); renderPanel(); },
    exileSend: x => { const p = person(x.es.who), clue = String(x.es.clue || '').trim(); x.es.who = null; x.es.clue = ''; x.es.exb = null; exileSend(p, clue); },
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
      else f3.appendChild(make('span', 'tag', esc(q.place === 'exile' ? exileDest().name : q.place === 'auction' ? PLACES[2][1] : PLACES[1][1])));
      c3.appendChild(f3);
    },
    how: x => x.howSeg(),
    left: x => x.leftList(evCall(x.K, evWho)),
    option(x, q) { const es = x.es, opts = EVFROM[q.from](x); if (!opts.some(o => o[0] === es[q.key])) es[q.key] = q.first; const f2 = make('div', 'field', '<span>' + esc(q.label) + '</span>'), sg = segOf(opts, () => es[q.key], v => { es[q.key] = v; }); sg.id = q.id; f2.appendChild(sg); x.c3.appendChild(f2); },
    line(x, q) { const html = q.line ? EVLINE[q.line](x) : esc(q.text); if (q.hint) x.c3.appendChild(make('p', 'hint', html)); else x.stat(html, q.id); },
    button(x, q) { const b = x.big(q.label, q.cls || '', () => EVDO[q.do](x), q.id); if (q.needs) { b.disabled = !evIs(x, q.needs); b.setAttribute('data-needs', JSON.stringify(q.needs)); } },
    text(x, q) { const t = make('textarea'); t.id = q.id; t.rows = 2; t.placeholder = q.ph || ''; t.value = x.es[q.key] || ''; t.style.cssText = 'width:100%;box-sizing:border-box';   // typing redraws nothing (the box keeps the keyboard): only the buttons that wait on it
      t.addEventListener('input', () => { x.es[q.key] = t.value; document.querySelectorAll('#tab-live [data-needs]').forEach(b => { b.disabled = !evIs(x, JSON.parse(b.getAttribute('data-needs'))); }); }); x.c3.appendChild(t); }
  };
  function drawStage(st, x) {                                     // one stage: its hand-built panel, or its standard controls in order
    if (!st) return;
    if (st.blocked && evIs(x, st.blocked[0])) return void x.c3.appendChild(make('p', 'hint', esc(st.blocked[1])));
    if (st.panel) return void EVPANEL[st.panel](x);
    (st.controls || []).forEach(q => { if (!q.when || evIs(x, q.when)) EVCTL[q.c](x, q); });
  }
  /* THE HAND-BUILT PANELS: the few stages that are truly their own (events.js names them with panel:) */
  /* EACH GAME'S OWN HOST CONTROLS (Tom, 2026-12-11, 05:43: "each game we would program to have like the correct controls") */
  const PLAYCTL = {
    /* the tile hunt: each tribe's caller (the tribe decides on the call, the host taps the name), set out the field, Go, the boards */
    tiles(x, P) { const { c3, es, done, big, stat } = x, pl = crew.play && crew.play.game === 'tiles' ? crew.play : null, tr = playTribes();
      if (!pl) { big('Set out the field', '', () => playLay('tiles'), 'plset'); return; }
      tr.forEach(q => { const name = q.t.name, f = make('div', 'field', '<span>' + esc(name) + '</span>'), row = make('div', 'chips');
        if (pl.phase === 'set') { q.ps.forEach(p => { const b = make('button', 'pick' + (pl.callers[name] === p.who ? ' on' : ''), esc(p.who)); b.type = 'button'; b.setAttribute('data-caller', p.who);
            b.addEventListener('click', () => { pl.callers[name] = pl.callers[name] === p.who ? null : p.who; save(); renderPanel(); }); row.appendChild(b); }); }
        else { const sl = crew.things.filter(c => c.kind === 'tslot' && c.tribe === name), n = sl.filter(c => c.tile).length, k = pl.done.indexOf(name);
          row.appendChild(make('span', 'tag', k >= 0 ? ['1st', '2nd', '3rd', '4th'][k] || (k + 1) + 'th' : n < sl.length ? n + ' of ' + sl.length + ' in' : 'Solving'));
          if (pl.callers[name]) row.appendChild(make('span', 'tag', '🗣 ' + esc(pl.callers[name]))); }
        f.appendChild(row); c3.appendChild(f); });
      if (pl.phase === 'set') { const b = big('Go!', '', () => playGo(), 'plgo'); b.disabled = !tr.every(q => pl.callers[q.t.name]); big('Clear the field', 'quiet', () => { playClear(); renderPanel(); }, 'plclear'); return; }
      const over = pl.done.length >= tr.length;
      if (pl.done.length) stat('<b>' + esc(pl.done[0]) + '</b> is first.', 'plstat');
      big(over ? 'Who won ›' : 'Stop: who won ›', over ? '' : 'quiet', () => { es.won = pl.done[0] || null; pl.phase = 'over'; done.play = true; es.played = true; trips.filter(g => g.playPerch && g.phase === 'there').forEach(g => tripRoam(g)); es.roamers = playTribes().reduce((a, q) => a.concat(q.ps.map(p => p.who)), []); crew.floor = null; save(); renderPanel(); }, 'plwon');
    },
    /* the journey dig: what they win (the host writes it), set out the piles, the offer, the dig, the clock and how it went */
    dig(x, P) { const { c3, es, big, stat } = x, j = crew.jour;
      const f = make('div', 'field', '<span>The advantage</span>'), ta = make('textarea', 'note'); ta.id = 'jtext'; ta.rows = 2; ta.value = es.jtext != null ? es.jtext : (j.text || ''); ta.addEventListener('input', () => { es.jtext = ta.value; }); f.appendChild(ta); c3.appendChild(f);
      const laid = crew.things.some(c => c.jour);
      big(laid ? 'Set out the piles again' : 'Set out the piles', laid ? 'quiet' : '', () => jourLay(es.jtext != null ? es.jtext : j.text), 'jlay');
      if (laid && j.phase === 'there') big('Offer: risk your vote?', '', () => jourOffer(), 'joffer');
      if (j.phase === 'offer' || j.phase === 'dig' || j.phase === 'over') stat(j.who.map(n => '<b>' + esc(n) + '</b>: ' + (j.result[n] === 'won' ? 'found it' : j.result[n] === 'lost' ? 'lost their vote' : j.answers[n] === 'risk' ? 'risks it' : j.answers[n] === 'keep' ? 'keeps their vote' : 'thinking')).join('<br>'), 'jstat');
      if (j.phase === 'offer') { const b = big('Dig! (' + Math.round(window.SURVIVOR_CATALOG.TUNE.dig.secs / 60) + ':00)', '', () => jourDig(), 'jdig'); b.disabled = !j.who.some(n => j.answers[n] === 'risk'); }
      if (j.phase === 'dig') c3.appendChild(make('p', 'hint', Math.max(0, Math.ceil((j.t0 + window.SURVIVOR_CATALOG.TUNE.dig.secs * 1000 - Date.now()) / 1000)) + ' seconds left.'));
    }
  };
  /* THE MERGE, THE HOST'S HANDS (Tom, 2026-12-11). Drop: every player in the game is bare-headed and a buff lies where they stand. Collect:
     the dropped buffs are gone ("the host will pick up all the buffs and delete them"; one button for them all, C). Hand out: a wrapped buff
     in every backpack; the colour is the host's secret until each opens their own. All open: one tribe. */
  const mergeWho = () => crew.season.cast.filter(c => !c.out && !c.gone && !c.jury);   // everyone still in the game, wherever they are: on leave, dropped, away (2026-12-15, 12:38)
  const buffsLying = () => (crew.ground || []).filter(g => g.item === 'buff' && g.map === 'world');
  function buffsDrop(title) { const S = crew.season, B = crew.buffs = { bare: {}, open: {}, who: [], out: false, color: null }; hostCmd({ cmd: 'cut', title: title || 'THE MERGE', sub: 'DROP YOUR BUFFS' });
    mergeWho().forEach(c => { B.bare[c.id] = true; const p = people.find(q => q.cast === c); if (!p || !p.seen || (p.map || 'world') !== 'world') return;
      const at = nearest(p.x, p.y, (x, y) => walkable(x, y) && !thingAt('world', x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !people.some(q => q !== p && q.seen && q.x === x && q.y === y), 4);
      if (at) (crew.ground = crew.ground || []).push({ map: 'world', x: at.x, y: at.y, item: 'buff', by: c.name, crew: true, color: S.tribes[c.tribe].color }); });
    restyle(); save(); say('Buffs dropped.'); }
  function buffsCollect() { crew.ground = (crew.ground || []).filter(g => g.item !== 'buff'); save(); say('Collected.'); }
  function buffsOut(color) { const B = crew.buffs = crew.buffs || { bare: {}, open: {} }; B.color = color; B.out = true; B.who = mergeWho().map(c => c.id); B.open = B.open || {};
    B.who.forEach(id => { B.bare[id] = true; const c = crew.season.cast.find(q => q.id === id), p = people.find(q => q.cast === c); if (!p) return;
      if (p.real) { if (chan) chan.postMessage({ t: 'give', item: 'note', name: 'WRAPPED BUFF', find: { name: 'WRAPPED BUFF', text: '', item: 'wbuff' } }); }
      else setTimeout(() => buffOpened(c.name), 1500 + Math.random() * 4000); });   // a computer player opens its own after a moment
    restyle(); save(); say('Buffs handed out.'); }
  /* (12:39: nothing waits on the buffs: Next makes the new tribes; an unopened buff stays wrapped in its pack. The 10:55 Open for them is gone.) */
  function buffOpened(who) { const B = crew.buffs, p = person(who) || people.find(q => q.gameName === who); if (!B || !B.out || !p || !p.cast || B.open[p.cast.id] != null) return;
    B.open[p.cast.id] = B.swap ? (B.tribes || crew.season.tribes)[B.draw[p.cast.id]].color : B.color; delete B.bare[p.cast.id]; restyle(); if (B.who.every(id => B.open[id] != null)) { if (B.swap) swapNow(); else if (!crew.season.merged) mergeNow(); } save(); renderPanel(); }
  /* THE SWAP'S DRAW (Tom, 2026-12-11, 14:15: "It needs to be random"): the bag holds an even number of each tribe's colour (C: even, as on the
     show; an odd one out lands by luck), shuffled; each player's wrapped buff is one of them. Nobody, the host included, chooses. Opened, a
     player wears the new colour; once all are open the tribes are the new ones and every home is at the new camp. */
  /* INTO MORE TRIBES OR FEWER (Tom, 2026-12-11, 16:00 to 16:01: "in both directions, either more tribes or less tribes"; orgs "take a large game
     with like three tribes and then they'll swap everyone into small tribes of four", or two tribes into four; a new tribe's camp can be "set
     up manually"). The host picks how many tribes come out of the bag. Fewer: the first ones are kept and the rest end (their scores stay in
     the splits). More: a tribe is added for each, in the next unused colour, with a plain name the host retypes and the next camp beach no
     tribe has (C; the host sets that camp up by hand: nothing is built or dug there for them). */
  function swapTribes(n) { const S = crew.season, list = S.tribes.slice(0, n).map(t => Object.assign({}, t)), cols = [9, 12, 7, 11, 3, 5, 8, 10, 13, 14, 2, 4, 6];
    while (list.length < n) { const color = cols.find(c => G.PAL[c] && !list.some(t => t.color === c) && !S.tribes.some(t => t.color === c)), camp = (SEA.CAMPS.find(q => !list.some(t => t.camp === q[0])) || SEA.CAMPS[0])[0]; let k = list.length + 1; while (list.concat(S.tribes).some(t => t.name === 'TRIBE ' + k)) k++; list.push({ name: 'TRIBE ' + k, color: color != null ? color : 2, camp }); }
    return list; }
  function swapOut(n) { const S = crew.season, who = mergeWho().map(c => c.id), list = swapTribes(n || S.tribes.length), T = list.length, bag = who.map((id, i) => i % T);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
    const B = crew.buffs = crew.buffs || { bare: {}, open: {} }; B.swap = true; B.out = true; B.who = who; B.open = {}; B.draw = {}; B.tribes = list; who.forEach((id, i) => { B.draw[id] = bag[i]; B.bare[id] = true; });
    who.forEach(id => { const c = S.cast.find(q => q.id === id), p = people.find(q => q.cast === c); if (!p) return;
      if (p.real) { if (chan) chan.postMessage({ t: 'give', item: 'note', name: 'WRAPPED BUFF', find: { name: 'WRAPPED BUFF', text: '', item: 'wbuff' } }); }
      else setTimeout(() => buffOpened(c.name), 1500 + Math.random() * 4000); });
    restyle(); save(); say('Buffs handed out.'); }
  function swapNow() { const S = crew.season, B = crew.buffs; if (!B || !B.swap) return; const spots = {}, list = B.tribes || S.tribes, was = S.tribes.length;
    takeSplit('Swap', 'swap');                                    // a split of its own, taken while the old tribes still stand: each new tribe counts from here (Tom, 2026-12-11, 16:03)
    S.tribes = list; S.cast.forEach(c => { if (B.draw[c.id] != null) c.tribe = B.draw[c.id]; else if (c.tribe >= list.length) c.tribe = 0; });   // (someone voted out keeps a place in the list)
    if (S.sizes && list.length !== was) { const each = Math.max(1, Math.round(S.cast.filter(c => !c.out).length / list.length)); S.sizes = list.map((t, i) => i < was && S.sizes[i] != null ? S.sizes[i] : each); }   // a new camp's food is sized for an even share (C)
    people.forEach(p => { if (!p.cast) return; const tr = S.tribes[p.cast.tribe]; p.tribe = tr; const l = spots[p.cast.tribe] || (spots[p.cast.tribe] = campSpots(tr.camp, 14)); p.home = l.shift() || p.home; });
    crew.buffs = null; (evState.swap = evState.swap || {}).swapped = Date.now(); restyle(); fillMe(); say('New tribes.'); }
  /* all open: they are one tribe. A stand-in name the host retypes when the players tell him theirs (Tom, 08:58); its camp is the first
     tribe's until "To the new camp" picks one. Players voted out keep their place in the list (tribe 0). */
  function mergeNow() { const S = crew.season, B = crew.buffs; if (S.merged || !B) return; const was = S.tribes.map(t => Object.assign({}, t)); takeSplit('Merge', 'merge');   /* the merge marks the scoreboard: a split of its own, taken while the old tribes still stand (Tom, 2026-12-11, 16:03: "a designator at which point the merge happened") */
    S.tribes = [{ name: 'MERGED', color: B.color, camp: was[0].camp }]; S.cast.forEach(c => { c.tribe = 0; }); S.sizes = [S.cast.filter(c => !c.out).length]; S.merged = { at: Date.now(), from: was };
    people.forEach(p => { if (p.cast) p.tribe = S.tribes[0]; }); crew.buffs = null; restyle(); fillMe(); say('One tribe.'); }
  function mergeCamp(camp) { const S = crew.season, tr = S.tribes[0]; if (!tr) return; tr.camp = camp; const spots = campSpots(camp, people.length + 4); people.forEach(p => { if (p.cast) p.home = spots.shift() || p.home; }); sendJoin(); save(); }
  /* AFTER THE MERGE A PLAYER WINS (Tom, 2026-12-15, 06:13 to 06:33). Who won lists the players; a game's own first finisher is picked for him if
     it says (he can change it). Immunity: 📿 the necklace ceremony, the winner walks up, the necklace goes on, IMMUNITY with their name on every
     screen, they walk back. Reward: in the open, as on the show, the host asks the winner who comes along and taps them, up to the number he
     sets (1 (C)); the prizes are for all of them. */
  const soloCan = () => people.filter(p => p.cast && !p.cast.jury && !p.cast.out && standOf(p) !== 'exile' && p.seen && !p.away).map(p => p.who);
  function neckOn(name) { const S = crew.season, p = person(name); if (!p) return; S.neck = name; save();
    const h = people.find(q => q.host && q.seen && !q.away), back = { x: p.x, y: p.y, dir: p.dir };
    if (h) { const to = { x: h.x, y: h.y + 1 }, path = stepsToward({ x: p.x, y: p.y }, to), rev = [...path].reverse().map(c => ({ u: 'd', d: 'u', l: 'r', r: 'l' }[c])).join('');
      if (p.real) { hostCmd({ cmd: 'walk', path, face: 'up' }); hostCmd({ cmd: 'cut', title: 'IMMUNITY', sub: name }); hostCmd({ cmd: 'walk', path: rev, face: back.dir || 'down' }); }
      else { p.route = routeFrom(p.x, p.y, path); p.then = () => { p.dir = 'up'; hostCmd({ cmd: 'cut', title: 'IMMUNITY', sub: name }); setTimeout(() => { p.route = routeFrom(p.x, p.y, rev); p.then = () => { p.dir = back.dir || 'down'; }; }, 1500); }; } }
    else hostCmd({ cmd: 'cut', title: 'IMMUNITY', sub: name });
    say(name + ' wears the necklace.'); renderPanel(); }
  function challengeSolo(x, KW) { const { c3, es, done, big, stat } = x, S = crew.season, can = soloCan();
    const chips = (id, attr, list, on, fn, off) => { const row = make('div', 'chips'); row.id = id; list.forEach(n => { const b = make('button', 'pick' + (on(n) ? ' on' : ''), esc(n)); b.type = 'button'; b.setAttribute(attr, n); b.disabled = !!off; b.addEventListener('click', () => fn(n)); row.appendChild(b); }); c3.appendChild(row); };
    if (es.won && !can.includes(es.won)) es.won = null;
    chips('evwon', 'data-wonp', can, n => es.won === n, n => { es.won = n; es.bring = []; quiet(); hostCmd({ cmd: 'cut', title: n.toUpperCase() + ' WINS', sub: KW }); renderPanel(); }, es.given);
    if (!es.won) return;
    const imm = es.kind !== 'reward', rew = es.kind !== 'immunity', pz = rew ? (es.prizes || []) : [];
    stat('<b>' + esc(es.won) + '</b> ' + (es.kind === 'reward' ? 'wins reward.' : es.kind === 'immunity' ? 'wins immunity.' : 'wins reward and immunity.'), 'wonstat');
    if (imm) { if (S.neck !== es.won) big('📿 Put on the necklace', '', () => neckOn(es.won), 'evneckon'); else stat('📿 ' + esc(es.won), 'neckstat'); }
    if (rew && pz.length) { const n = S.bringN == null ? 1 : S.bringN; es.bring = (es.bring || []).filter(q => can.includes(q) && q !== es.won).slice(0, n);
      const f = make('div', 'field', '<span>Brings</span>'); f.appendChild(segOf([[0, '0'], [1, '1'], [2, '2'], [3, '3']], () => n, v => { S.bringN = +v; save(); })); c3.appendChild(f);
      if (n) chips('evbring', 'data-bring', can.filter(q => q !== es.won), q => es.bring.includes(q), q => { es.bring = es.bring.includes(q) ? es.bring.filter(r => r !== q) : es.bring.length < n ? es.bring.concat([q]) : es.bring; renderPanel(); }, es.given); }
    if (!es.given) big(pz.length ? 'Give the prizes' : 'Done', '', () => { givePrizes(Object.assign(es, { prizes: pz })); done.result = true; renderPanel(); }, 'evgive');
    else stat('Done.', 'givenstat'); }
  const EVPANEL = {
    exileDecide(x) { const { c3, es, big, stat } = x, can = evCall('exile', 'all').who.map(p => p.who);
      if (es.who) { stat('<b>' + esc(es.who) + '</b> goes.', 'exdecided'); big('🏝️ Send to Exile ›', '', () => { evStage = 'send'; renderPanel(); }, 'exgo'); return; }
      const B = es.exb = es.exb || { voters: can.slice(), cands: can.slice(), votes: {}, open: false };
      B.voters = B.voters.filter(n => can.includes(n)); B.cands = B.cands.filter(n => can.includes(n));
      const chips = (label, id, attr, key, lock) => { const f = make('div', 'field', '<span>' + label + '</span>'), row = make('div', 'chips'); row.id = id;
        can.forEach(n => { const on = B[key].includes(n), b = make('button', 'pick' + (on ? ' on' : ''), esc(n) + (B.open && key === 'voters' ? (B.votes[n] ? ' ✓' : '') : '')); b.type = 'button'; b.setAttribute(attr, n); b.disabled = lock; b.addEventListener('click', () => { B[key] = on ? B[key].filter(q => q !== n) : B[key].concat([n]); renderPanel(); }); row.appendChild(b); });
        f.appendChild(row); c3.appendChild(f); };
      chips('Can go', 'excands', 'data-excand', 'cands', B.open);
      if (!B.open) {
        chips('Votes', 'exvoters', 'data-exvoter', 'voters', false);
        const b1 = big('🗳️ Ballot', '', () => exileBallot(es), 'exballot'); b1.disabled = !B.voters.length || B.cands.length < 2;
        const b2 = big('🪨 Draw rocks', 'warn', () => { const n = B.cands[Math.floor(Math.random() * B.cands.length)]; es.who = n; hostCmd({ cmd: 'cut', title: 'THE ODD ROCK', sub: n }); say(n + ' drew the odd rock.'); renderPanel(); }, 'exrocks'); b2.disabled = B.cands.length < 2;
        return; }
      chips('Votes', 'exvoters', 'data-exvoter', 'voters', true);
      const got = Object.keys(B.votes).length; stat(got + ' of ' + B.voters.length + ' voted.', 'exbstat');
      if (got < B.voters.length && !B.counted) { if (got) big('Count now', 'quiet', () => { B.counted = true; renderPanel(); }, 'exbcount'); return; }   // NEVER BACK (2026-12-15, 10:39): the votes in are counted
      const r = exileCount(B); if (r.top.length === 1) { stat('<b>' + esc(r.top[0]) + '</b>: ' + r.n[r.top[0]] + ' votes.', 'exbstat'); big(esc(r.top[0]) + ' goes ›', '', () => { es.who = r.top[0]; B.open = false; renderPanel(); }, 'exbwin'); return; }
      stat('<b>A tie:</b> ' + esc(r.top.join(' and ')) + '.', 'exbstat');          // a tie is the host's call (C)
      r.top.forEach(n => { const b = big('Host picks ' + esc(n), '', () => { es.who = n; B.open = false; renderPanel(); }); b.setAttribute('data-expick', n); }); },
    mergeDrop(x) { const { c3, done, big, stat } = x, B = crew.buffs, n = buffsLying().length;
      if (crew.season.merged) { c3.appendChild(make('p', 'hint', 'Merged.')); return; }
      if (!B || !Object.keys(B.bare || {}).length && !B.out) { big('🤝 Drop your buffs', '', () => { buffsDrop(x.K === 'swap' ? 'THE SWAP' : null); renderPanel(); }, 'evmerge'); return; }
      stat(n ? n + (n === 1 ? ' buff' : ' buffs') + ' on the ground.' : 'No buffs on the ground.', 'buffstat');
      if (n) big('Collect the buffs', '', () => { buffsCollect(); renderPanel(); }, 'buffcollect');
      big('Next ›', n ? 'quiet' : '', () => { done.drop = true; evStage = 'buffs'; renderPanel(); }, 'buffnext'); },
    swapBuffs(x) { const { stat, big } = x, S = crew.season, B = crew.buffs;
      if (x.es.swapped) { stat('<b>New tribes.</b>', 'buffstat'); S.tribes.forEach((tr, ti) => stat('<i class="dot" style="background:' + G.PAL[tr.color] + '"></i> ' + esc(tr.name) + ': ' + S.cast.filter(c => !c.out && c.tribe === ti).length, 'swapn' + ti)); big('Next \u203A', '', () => { evStage = 'home'; renderPanel(); }, 'buffnext2'); return; }
      if (B && B.out) { const open = B.who.filter(id => B.open[id] != null).length; stat(open + ' of ' + B.who.length + ' opened.', 'buffstat'); big('Next \u203A', '', () => { if (B.swap) swapNow(); else mergeNow(); save(); renderPanel(); }, 'buffgo'); return; }
      if (S.tribes.length < 2) { x.c3.appendChild(make('p', 'hint', 'One tribe.')); return; }
      { const live = mergeWho().length, top = Math.max(2, Math.min(SEA.CAMPS.length, Math.floor(live / 2))), opts = []; for (let n = 2; n <= top; n++) opts.push([n, String(n)]); if (x.es.tribes == null || x.es.tribes > top) x.es.tribes = Math.min(S.tribes.length, top);
        const f = make('div', 'field', '<span>Tribes</span>'), sg = segOf(opts, () => x.es.tribes, v => { x.es.tribes = v; }); sg.id = 'swaptribes'; f.appendChild(sg); x.c3.appendChild(f); }   // how many tribes come out of the bag: it starts on today's number
      big('Hand out buffs', '', () => { swapOut(x.es.tribes); renderPanel(); }, 'buffout'); },
    /* THEIR THINGS (Tom, 2026-12-13, 07:10 to 07:20): at the merge what each tribe carries comes along, what it built stays. Production moves it;
       this is the shortcut: each old camp's loose things (rewards, the pot, tools, food left, crates), ticked to begin with; Move lays the
       ticked ones by the merge camp's beach. Built things are never on the list, and anything can still be placed or removed by hand. */
    mergeGear(x) { const { c3, es, big, stat } = x, S = crew.season, TH = window.SURVIVOR_CATALOG.THINGS;
      if (!S.merged) { c3.appendChild(make('p', 'hint', 'After the merge.')); return; }
      const to = S.tribes[0] && S.tribes[0].camp, toC = to && G.islandBeach && G.islandBeach(to) && G.survivorCampOf(G.islandBeach(to).x, G.islandBeach(to).y), skip = es.gearSkip = es.gearSkip || {};
      const camps = (S.merged.from || []).map(t => { const b = G.islandBeach && G.islandBeach(t.camp); return b ? { name: t.name, camp: G.survivorCampOf(b.x, b.y) } : null; }).filter(q => q && q.camp && q.camp !== toC);
      const carried = g => g.map === 'world' && g.by !== 'ISLAND' && g.item !== 'flintrock' && !/^ttorch/.test(g.item) && g.item !== 'wbuff' && !/^buff/.test(g.item);
      let any = 0;
      camps.forEach((q, ci) => { const L = (crew.ground || []).filter(g => carried(g) && G.survivorCampOf(g.x, g.y) === q.camp), by = {}; L.forEach(g => { by[g.item] = (by[g.item] || 0) + 1; });
        const ks = Object.keys(by); if (!ks.length) return; any += ks.length; stat('<b>' + esc(q.name) + '</b>', 'gearfrom' + ci);
        const row = make('div', 'chips'); ks.forEach(k => { const on = !skip[q.camp + '|' + k], b = make('button', 'pick' + (on ? ' on' : ''), esc((TH[k] && TH[k].host) || k) + (by[k] > 1 ? ' \u00d7' + by[k] : '')); b.type = 'button'; b.setAttribute('data-gear', q.camp + '|' + k); b.addEventListener('click', () => { skip[q.camp + '|' + k] = on; renderPanel(); }); row.appendChild(b); }); c3.appendChild(row); });
      if (!any) { c3.appendChild(make('p', 'hint', es.gearMoved ? 'Moved.' : 'Nothing to move.')); return; }
      big('Move to the merge camp', '', () => { const go = (crew.ground || []).filter(g => carried(g) && camps.some(q => G.survivorCampOf(g.x, g.y) === q.camp && !skip[q.camp + '|' + g.item]));
        const free = (x0, y0) => walkable(x0, y0) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x0 && g.y === y0) && !people.some(p => p.seen && p.x === x0 && p.y === y0);
        const spots = campSpots(to, S.cast.filter(c => !c.out).length + 2 + go.length + 12).slice(S.cast.filter(c => !c.out).length + 2).filter(q => free(q.x, q.y)); let n = 0;
        go.forEach((g, k) => { const at = spots[k]; if (!at) return; g.x = at.x; g.y = at.y; n++; }); es.gearMoved = true; save(); say(n + (n === 1 ? ' thing' : ' things') + ' moved.'); renderPanel(); }, 'gearmove'); },
    mergeBuffs(x) { const { c3, es, big, stat } = x, S = crew.season, B = crew.buffs;
      if (S.merged) { stat('<b>One tribe.</b>', 'buffstat'); big('Next ›', '', () => { x.done.buffs = true; evStage = 'camp'; renderPanel(); }, 'buffnext2'); return; }
      if (B && B.out) { const open = B.who.filter(id => B.open[id] != null).length; stat(open + ' of ' + B.who.length + ' opened.', 'buffstat'); big('Next \u203A', '', () => { if (B.swap) swapNow(); else mergeNow(); save(); renderPanel(); }, 'buffgo'); return; }
      const used = S.tribes.map(t => t.color), free = [9, 12, 7, 11, 3, 5, 8, 10, 13, 14, 2, 4, 6].filter(c => !used.includes(c) && G.PAL[c]); if (es.color == null || used.includes(es.color)) es.color = free[0];
      const f = make('div', 'field', '<span>The new colour</span>'), row = make('div', 'chips'); free.slice(0, 8).forEach(c => { const b = make('button', 'pick' + (es.color === c ? ' on' : ''), '<i class="dot" style="background:' + G.PAL[c] + ';width:16px;height:16px"></i>'); b.type = 'button'; b.setAttribute('data-buffcolor', c); b.addEventListener('click', () => { es.color = c; renderPanel(); }); row.appendChild(b); }); f.appendChild(row); c3.appendChild(f);
      big('Hand out buffs', '', () => { buffsOut(es.color); renderPanel(); }, 'buffout'); },
    lightTorches(x) { const { c3, big, stat } = x;
      if (!gath || !gath.set) return void c3.appendChild(make('p', 'hint', 'Nobody is at Tribal yet.'));
      const un = unlitHere(), all = gath.list.filter(o => o.p.cast && !(o.p.cast.jury)).length;
      if (!un.length) return void stat('Every torch is lit.', 'lightstat');
      if (!crew.lightOn) { stat(un.length + ' of ' + all + ' to light.', 'lightstat'); big('🔥 Light the torches', 'warn', () => { crew.lightOn = Date.now(); save(); gath.list.forEach(o => { if (!o.p.real && !litNow(o.p) && o.mark) torchAndSit(o, TSET(), gath.snap); }); say('Light your torches.'); renderPanel(); }, 'evlight'); return; }
      stat((all - un.length) + ' of ' + all + ' lit.', 'lightstat');
    },
    tribalTorches(x) { if (forgotten().length) x.big('🔥 Bring their torches (' + forgotten().length + ')', '', bringTorches, 'evtorches'); },
    sitOut(x) { const { c3, stat } = x;                             // (2026-12-14, 14:39 to 14:41)
      const C = evCall('challenge'), n = playingCounts(), S = crew.season;
      stat(S.tribes.map((t, i) => n[i] == null ? null : t.name + ' ' + n[i]).filter(Boolean).join(' · '), 'sitstat');
      const list = make('div', 'list');
      C.who.slice().sort((a, b) => a.cast.tribe - b.cast.tribe).forEach(p => { const on = standOf(p) === 'sit', b = make('button', 'item' + (on ? ' on' : ''));
        b.type = 'button'; b.setAttribute('data-sitout', p.who); b.appendChild(PAINT().face(p)); const col = make('div', 'grow'); col.appendChild(make('div', 't', esc(p.who)));
        col.appendChild(make('span', 'tag' + (on ? ' wait' : ''), on ? 'Sitting out' : esc((S.tribes[p.cast.tribe] || {}).name || ''))); b.appendChild(col);
        b.addEventListener('click', () => { setStand(p, on ? 'in' : 'sit'); renderPanel(); }); list.appendChild(b); });
      c3.appendChild(list);
    },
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
    /* THE GAME IS PLAYED (Tom, 2026-12-11): a game that plugs in (challenges.js) brings its own controls; any other is played on the call */
    /* THE GAMES, ONE BY ONE (2026-12-14): pick a game; fire-making starts here with any two players; a challenge or journey game opens its
       own event with the game picked. */
    gamesList(x) { const { c3, es, big, stat } = x, R = crew.fireRace;
      const list = [['firemake', '🔥 Fire-making', 'Any two, here']].concat((GMS ? GMS.GAMES : []).filter(q => q.status === 'built' && q.play).map(q => [q.id, esc(q.name), q.use && q.use.includes('journey') ? 'On a journey' : 'As a challenge']));
      const l = make('div', 'list'); l.id = 'gameslist';
      list.forEach(([id, name, sub]) => { const row = make('button', 'item' + (es.g === id ? ' on' : '')); row.type = 'button'; row.setAttribute('data-game', id); const col = make('div', 'grow'); col.appendChild(make('div', 't', name)); col.appendChild(make('div', 's', sub)); row.appendChild(col); row.addEventListener('click', () => { es.g = es.g === id ? null : id; renderPanel(); }); l.appendChild(row); });
      c3.appendChild(l);
      if (!es.g) return;
      if (es.g === 'firemake') {
        if (R && R.who && R.on && !R.won) { stat(R.who.map(n => '<b>' + esc(n) + '</b> ' + Math.round(100 * (R.flames[n] || 0)) + '%').join('<br>'), 'gfirestat'); big('Stop the race', 'quiet', () => { crew.fireRace = null; save(); renderPanel(); }, 'gfirestop'); return; }
        if (R && R.won) { stat('<b>' + esc(R.won) + '</b> makes fire.', 'gfirestat'); big('Clear', 'quiet', () => { crew.fireRace = null; es.race = []; save(); renderPanel(); }, 'gfireclear'); return; }
        const race = es.race || [], who = ['HOST'].concat(people.filter(p => p.cast && !p.cast.gone).map(p => p.who));   // the host can race too (Tom, 2026-12-14, 07:51: "Still no option for host to play fire making, only players"): his own game opens it, on the Player side
        const r = make('div', 'chips'); r.id = 'gfirepick';   // (no words: the names, then GO)
        who.forEach(n => { const b = make('button', 'pick' + (race.includes(n) ? ' on' : ''), n === 'HOST' ? '🎩 You' : esc(n)); b.type = 'button'; b.setAttribute('data-race', n); b.addEventListener('click', () => { es.race = race.includes(n) ? race.filter(q => q !== n) : race.concat([n]).slice(-2); renderPanel(); }); r.appendChild(b); });
        c3.appendChild(r); const go = big('🔥 GO' + (race.length === 2 ? ': ' + esc(race.join(' v ')) : ''), 'warn', () => fireGo(race), 'gfirego'); go.disabled = race.length !== 2; return; }
      const gm = GMS && GMS.game(es.g); if (!gm) return;
      const jr = gm.use && gm.use.includes('journey');
      big(jr ? '⛵ Open the Journey ›' : '🏆 Open a Challenge with it ›', '', () => { const ev = jr ? 'journey' : 'challenge', st = evState[ev] = evState[ev] || {}; if (!jr) st.game = gm.id; evSel = ev; evStage = null; renderPanel(); }, 'gamesopen');
    },
    challengePlay(x) { const { c3, es, done, big, stat } = x, gm = GMS && es.game ? GMS.game(es.game) : null, P = gm && gm.play ? PLAYS.game(gm.play) : null;
      if (!P || !PLAYCTL[P.controls]) { c3.appendChild(make('p', 'hint', gm ? esc(gm.name) + ': played on the call.' : 'No game picked: played on the call.')); big('Next ›', '', () => { done.play = true; renderPanel(); }, 'evplaynext'); return; }
      PLAYCTL[P.controls](x, P, gm);
    },
    journeySend(x) { const { c3, es, big } = x, S = crew.season, j = crew.jour;
      if (j) { c3.appendChild(make('p', 'hint', 'On the journey: ' + esc(j.who.join(', ')) + '.')); return; }
      es.jwho = (es.jwho || []).filter(n => person(n)); const f = make('div', 'field', '<span>Who</span>'), row = make('div', 'chips'); row.id = 'jwho';
      S.tribes.forEach((t, ti) => people.filter(p => p.cast && p.cast.tribe === ti && standOf(p) === 'in' && !onLeave(p)).forEach(p => { const b = make('button', 'pick' + (es.jwho.includes(p.who) ? ' on' : ''), '<i class="dot" style="background:' + G.PAL[t.color] + '"></i>' + esc(p.who)); b.type = 'button'; b.setAttribute('data-jwho', p.who);
        b.addEventListener('click', () => { es.jwho = es.jwho.includes(p.who) ? es.jwho.filter(n => n !== p.who) : es.jwho.concat([p.who]); renderPanel(); }); row.appendChild(b); }));
      f.appendChild(row); c3.appendChild(f); x.howSeg();
      const b = big('⛵ To the sandbank', '', () => { jourSend(es.jwho, 'dig'); es.jwho = []; }, 'jsend'); b.disabled = !es.jwho.length;
    },
    journeyGame(x) { const { c3, es, big, stat } = x, j = crew.jour;
      if (!j) { c3.appendChild(make('p', 'hint', 'Nobody is on a journey.')); return; }
      PLAYCTL.dig(x, PLAYS.game(j.game));
    },
    journeyBack(x) { const { c3, big, stat } = x, j = crew.jour;
      if (!j) { c3.appendChild(make('p', 'hint', 'Nobody is on a journey.')); return; }
      stat(j.who.map(n => '<b>' + esc(n) + '</b>: ' + (j.result[n] === 'won' ? 'won the advantage' : j.result[n] === 'lost' ? 'lost their vote' : j.answers[n] === 'keep' ? 'kept their vote' : 'nothing yet')).join('<br>'), 'jresult');
      big('⛵ Back to camp', '', () => jourHome(), 'jhome');
    },
    challengeResult(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      const KW = { reward: 'REWARD', immunity: 'IMMUNITY', both: 'REWARD AND IMMUNITY' }[es.kind || 'both'], gm = GMS && es.game ? GMS.game(es.game) : null;
      if (gm) c3.appendChild(make('p', 'hint', esc(gm.name)));
      { const sit = people.filter(p => p.cast && standOf(p) === 'sit'); if (sit.length) c3.appendChild(make('p', 'hint', 'Sitting out: ' + esc(sit.map(p => p.who).join(', ')) + '.')); }
      if (S.merged) return challengeSolo(x, KW);                       // after the merge: a player wins (2026-12-15)
      const g = make('div', 'seg'); g.id = 'evwon'; S.tribes.forEach((t, i) => { const b = make('button', es.won === t.name ? 'on' : '', esc(t.name)); b.type = 'button'; b.setAttribute('data-won', i); b.disabled = !!es.given; b.addEventListener('click', () => { es.won = t.name; quiet(); hostCmd({ cmd: 'cut', title: t.name.toUpperCase() + ' WINS', sub: KW }); renderPanel(); }); g.appendChild(b); }); c3.appendChild(g);
      const pz = es.kind === 'immunity' ? [] : (es.prizes || []);
      if (es.won) stat('<b>' + esc(es.won) + '</b> ' + (es.kind === 'reward' ? 'wins reward.' : es.kind === 'immunity' ? 'wins immunity.' : 'wins reward and immunity.'), 'wonstat');
      if (es.won && !es.given) big(pz.length ? 'Give the prizes' : 'Done', '', () => { givePrizes(Object.assign(es, { prizes: pz })); done.result = true; renderPanel(); }, 'evgive');
      else if (es.given) { const n = es.given.filter(q => !q.none).length, tr = pz.filter(q => q.box === 'trip').map(q => prizeName(q.id)); stat((n ? n + (n === 1 ? ' prize is' : ' prizes are') + ' out.' : '') + (tr.length ? ' Trip: ' + esc(tr.join(', ')) + '.' : '') || 'Done.', 'givenstat'); }
    },
    /* THE AUCTION'S LOTS: pick a thing, bare or under a platter, put it on the table; open the bidding; SOLD; the next; or end it */
    auctionLots(x) { const { c3, es, done, big, stat } = x, A = crew.auction, TH = window.SURVIVOR_CATALOG.THINGS;
      if (!A || !A.paid) return void c3.appendChild(make('p', 'hint', 'Hand out the money first.'));
      if (A.over) return void stat('<b>The auction is over.</b>', 'austat');
      const L = A.lot;
      { const f0 = make('div', 'field', '<span>How</span>'), sg = segOf([[false, 'Cinematic'], [true, 'Snap']], () => !!A.snap, v => { A.snap = v; save(); }); sg.id = 'ausnap'; f0.appendChild(sg); c3.appendChild(f0); }   // as every event move (12:11)
      if (!L) {
        const ids = Object.keys(TH).filter(k => TH[k].host), f = make('div', 'field', '<span>Lot</span>'), sl = make('select', 'camp'); sl.id = 'aulot';
        ids.forEach(k => { const o = make('option'); o.value = k; o.textContent = TH[k].host; sl.appendChild(o); }); sl.value = es.lot && ids.includes(es.lot) ? es.lot : ids[0]; es.lot = sl.value; sl.addEventListener('change', () => { es.lot = sl.value; }); f.appendChild(sl); c3.appendChild(f);
        const f2 = make('div', 'field', '<span>Show</span>'); f2.appendChild(segOf([[false, 'Bare'], [true, 'Covered']], () => !!es.platter, v => { es.platter = v; })); c3.appendChild(f2);
        big('Put it on the table', '', () => { auctionLot(es.lot, !!es.platter); renderPanel(); }, 'auput');
        big('End the auction', 'quiet', () => { A.over = true; A.lot = null; lotOff(); hostCmd({ cmd: 'cut', title: 'THE AUCTION IS OVER', sub: '' }); done.lots = true; save(); renderPanel(); }, 'auend');
        (A.sold || []).forEach(q => stat(esc(q.who) + ': ' + esc((TH[q.item] || {}).host || q.item) + ' for ' + q.price, 'ausold'));
        return; }
      const rec = lotRec();
      stat('<b>' + esc((TH[L.item] || {}).host || L.item) + '</b>' + (rec && rec.veil ? ' (under the cover)' : '') + '<br>' + (L.sold ? esc(L.sold) + ' is coming up for it.' : L.lead ? esc(L.lead) + ' bids ' + L.price : 'No bid yet.'), 'aulotstat');
      if (L.sold) { const w = person(L.sold); if (w && w.real && rec) big('Put it in their pack', 'quiet', () => { auGift(L.sold, L.item); lotOff(); auctionFetch(); }, 'aupack'); return; }   // a winner who dropped, or to hurry (12:11)
      if (rec && rec.veil && !L.open) big('Lift the cover', 'quiet', () => { delete rec.veil; save(); renderPanel(); }, 'aulift');   // or walk up and press A (his own game)
      if (!L.open) big('Open the bidding', '', () => { L.open = true; A.who = gath ? gath.list.filter(o => o.p.cast).map(o => o.p.who) : []; save(); renderPanel(); }, 'auopen');
      else { const b = big('SOLD' + (L.lead ? ' to ' + esc(L.lead) : ''), 'warn', () => { auctionSold(); renderPanel(); }, 'ausold'); b.disabled = !L.lead; }
      big('Take it off the table', 'quiet', () => { A.lot = null; lotOff(); save(); renderPanel(); }, 'auoff');
    },
    fireMaking(x) { const { c3, es, done, big, stat, here } = x, S = crew.season, R = crew.fireRace;
      if (!here || here.phase !== 'locked') return void c3.appendChild(make('p', 'hint', 'Nobody is at Tribal yet.'));
      const fin = finalists(), on = es.fire != null ? es.fire : fin.length === 4;   // ON BY ITSELF AT THE FINAL FOUR
      if (!on && !(R && R.who)) { c3.appendChild(make('p', 'hint', 'Not tonight.')); big('Turn fire-making on', 'quiet', () => { es.fire = true; renderPanel(); }, 'fireon'); return; }
      if (!R || !R.who) { const safe = es.safe || [], four = fin.length === 4;
        /* BEFORE THE FINAL FOUR (turned on by hand to try it): tap the two who race, not the two who are safe (2026-12-14: "The firemaking
           override to test it isn't working": GO wanted exactly two left over, so it never lit) */
        if (!four) { const race = es.race || [];
          stat('Tap the two who make fire.', 'firestat'); const l2 = make('div', 'list vote');
          fin.forEach(n => { const row = make('button', 'item' + (race.includes(n) ? ' on' : '')); row.type = 'button'; row.setAttribute('data-race', n); const col = make('div', 'grow'); col.appendChild(make('div', 't', esc(n))); row.appendChild(col); row.addEventListener('click', () => { es.race = race.includes(n) ? race.filter(q => q !== n) : race.concat([n]).slice(-2); renderPanel(); }); l2.appendChild(row); });
          c3.appendChild(l2); const b2 = big('🔥 GO' + (race.length === 2 ? ': ' + esc(race.join(' v ')) : ''), 'warn', () => fireGo(race), 'firego'); b2.disabled = race.length !== 2;
          big('Turn fire-making off', 'quiet', () => { es.fire = false; done.fire = true; renderPanel(); }, 'fireoff'); return; }
        stat('Tap the two who are safe.', 'firestat'); const l = make('div', 'list vote');
        fin.forEach(n => { const row = make('button', 'item' + (safe.includes(n) ? ' on' : '')); row.type = 'button'; row.setAttribute('data-safe', n); const col = make('div', 'grow'); col.appendChild(make('div', 't', esc(n))); if (safe.includes(n)) col.appendChild(make('span', 'tag found', 'Safe')); row.appendChild(col); row.addEventListener('click', () => { es.safe = safe.includes(n) ? safe.filter(q => q !== n) : safe.concat([n]).slice(-2); renderPanel(); }); l.appendChild(row); });
        c3.appendChild(l); const two = fin.filter(n => !safe.includes(n));
        const b = big('🔥 GO: ' + esc(two.join(' v ')), 'warn', () => fireGo(two), 'firego'); b.disabled = safe.length !== 2 || two.length !== 2;
        big('Turn fire-making off', 'quiet', () => { es.fire = false; done.fire = true; renderPanel(); }, 'fireoff'); return; }
      if (!R.won) { stat(R.who.map(n => '<b>' + esc(n) + '</b> ' + Math.round(100 * (R.flames[n] || 0)) + '%').join('<br>'), 'firestat');
        if (R.who.every(n => dropped(people.find(q => q.who === n)))) big('Start over', 'quiet', () => { crew.fireRace = null; save(); say('The fire race starts over.'); renderPanel(); }, 'fireover');   // both dropped: once they are back, the host starts it over (2026-12-15, 11:52)
        return; }
      const loser = R.who.find(n => n !== R.won); stat('<b>' + esc(R.won) + '</b> makes fire.', 'firestat');
      if (!snuff && !waitingBoot() && !(crew.season.cast.find(c => c.name === loser) || {}).jury) { const c = crew.season.cast.find(q => q.name === loser);
        if (c && !c.out) big('🔥 ' + esc(loser) + ': bring your torch', 'warn', () => { c.out = true; stripPlayer(loser); snuffBring(loser); renderPanel(); }, 'fireout'); }
      else if (snuff && snuff.stage === 'walking') stat(esc(snuff.name) + ' is walking up.', 'snuffstat');
      else if (snuff && snuff.stage === 'there') big('🔥 Snuff the torch', 'warn', () => snuffDo(), 'evsnuff');
      else if (snuff && snuff.stage === 'snuffed') big("It's time for you to go", '', () => { snuffGo(); renderPanel(); }, 'evgo');
      { const w = waitingBoot(); if (w && !snuff) { if (juryOn()) big('⛵ ' + esc(w.p.who) + ' to the jury', 'warn', () => { toJury(); done.fire = true; renderPanel(); }, 'evjury'); big((juryOn() ? 'Gone: boot ' : 'Boot ') + esc(w.p.who), juryOn() ? 'quiet' : 'warn', () => { bootOut(); done.fire = true; renderPanel(); }, 'evboot'); } }   // after the merge the host picks each time: the jury, or gone (2026-12-15, 06:37)
    },
    /* THE FINAL TRIBAL'S VOTE (2026-12-03: a vote FOR a finalist, read on the spot; 2026-12-13): the jury goes to the booth one by one */
    finalVote(x) { const { c3, done, big, stat, here } = x, go = evGo;
      if (!here || here.phase !== 'locked') return void c3.appendChild(make('p', 'hint', 'Nobody is at Tribal yet.'));
      if (!jurors().length) return void c3.appendChild(make('p', 'hint', 'There is no jury.'));
      if (!tc) { big('Open the jury vote', '', () => { go(['Open the vote', 'vote']); if (tc) tc.final = true; renderPanel(); }, 'evfvote'); return; }
      c3.appendChild(voteList()); const nv = votersNow().length, all = votedN() === nv;
      if (!tc.order && unsent().length) big('🗳️ Send the jury to vote', '', sendAll, 'evsendall');   // the jury, all at once too (05:18)
      stat(boothLine() || (all ? '<b>The jury has voted.</b>' : tc.votes.length + ' of ' + nv + ' voted.'), 'votestat');
      if (!tc.order) { const b = big(all ? 'Read the votes ›' : 'Tally now (' + tc.votes.length + ' of ' + nv + ')', '', () => { go(['Tally', 'tally']); done.vote = true; evStage = 'read'; renderPanel(); }, 'evftally'); b.disabled = boothN().length > 0 || !tc.votes.length; }
    },
    /* READ ON THE SPOT, AND A TIE THE SHOW'S WAY (2026-12-13, 20:34: the finalist outside the tie joins the jury and casts the deciding vote;
       nobody outside it: the host settles it, as production does). Then the winner is crowned. */
    finalRead(x) { const { c3, done, big, stat, foot } = x, go = evGo;
      if (!tc || !tc.final || !tc.votes.length) return void c3.appendChild(make('p', 'hint', 'The jury has not voted yet.'));
      if (!tc.order) go(['Tally', 'tally']); if (!tc.order) return;
      if (!sealed()) run().wait = 'read';
      if (!tc.decider) { c3.appendChild(readOut()); foot.appendChild(tallyLine()); }
      if (!sealed()) return;
      const win = tc.winner || tc.order.out;
      if (crew.season.winner) { stat('<b>' + esc(crew.season.winner) + '</b> is the Sole Survivor.', 'winstat'); return; }
      if (win) { stat('<b>' + esc(win) + '</b> wins.', 'winstat'); big('👑 Crown ' + esc(win), 'warn', () => { crew.season.winner = win; hostCmd({ cmd: 'cut', title: 'THE SOLE SURVIVOR', sub: win }); say(win + ' is the Sole Survivor.'); done.read = true; save(); renderPanel(); }, 'evcrown'); return; }
      const tie = tc.order.tie || [], out = finalists().filter(n => !tie.includes(n));
      if (tc.breaker) { const v = tc.votes.find(q => q.by === tc.breaker); if (v) { tc.winner = v.for; renderPanel(); return; }
        stat(esc(tc.breaker) + ' casts the deciding vote.', 'tiestat');
        { const by = tc.breaker, f = make('div', 'field', '<span>Cast for them</span>'), row = make('div', 'chips'); row.id = 'breakcast'; tie.forEach(n => { const c = make('button', 'pick', esc(n)); c.type = 'button'; c.setAttribute('data-breakcast', n); c.addEventListener('click', () => { if (atB(by)) heardVoted({ by, for: n }); else castVote(by, n, null); renderPanel(); }); row.appendChild(c); }); f.appendChild(row); c3.appendChild(f); }   /* the host's override, or wait for them (2026-12-15, 13:35) */ const o = gath && gath.list.find(q => q.p.who === tc.breaker); if (o && !boothN().length) big('Send ' + esc(tc.breaker) + ' to the booth', '', () => { tc.tied = tie.slice(); sendToBooth(o); }, 'evbreak'); return; }
      stat('<b>A tie:</b> ' + esc(tie.join(' and ')) + '.', 'tiestat');
      if (out.length === 1) big(esc(out[0]) + ' breaks the tie ›', '', () => { tc.breaker = out[0]; tc.decider = true; renderPanel(); }, 'evbreaker');
      else tie.forEach(n => big('Host picks ' + esc(n), '', () => { tc.winner = n; renderPanel(); }, 'evpick'));
    },
    tribalVote(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      if (!here || here.phase !== 'locked') c3.appendChild(make('p', 'hint', 'Nobody is at Tribal yet.'));
      else if (!tc) big('Open the vote', '', () => go(['Open the vote', 'vote']), 'evvote');
      else {
        /* the list scrolls; what it says and the one button stay put (Tom, 2026-12-04: "the scrolling is for the list items. If
           it's a control or a label or something, that has to be on a stationary margin"; "Everyone has voted" looked like a
           button and was not one; Tally was a button and looked switched off) */
        const fresh = !tc.votes.length && !boothN().length && !(tc.went || []).length;   // nobody has gone up yet
        if (fresh && !tc.tied) { neckRow(x); powerButton(x, 'before', '🎒 Before the vote', 'evbefore'); }   // the necklace can be moved until anyone goes up   // the window before anyone votes (2026-12-14)
        if (fresh) pretcPanel(x);             // before Tribal: what production was told, set by the host (05:02)
        c3.appendChild(voteList()); const nv = votersNow().length, all = votedN() === nv;
        if (!tc.order && unsent().length) big('🗳️ Send everyone to vote', '', sendAll, 'evsendall');   // the default (05:10); each row's Send is one at a time
        stat((tc.tied ? '<b>Revote:</b> ' + esc(tc.tied.join(' or ')) + '.<br>' : '') + (boothLine() || (all ? '<b>Everyone has voted.</b>' : tc.votes.length + ' of ' + nv + ' voted.')), 'votestat');
        if (!tc.order) { const b = big(all ? 'Tally the votes' : 'Tally now (' + tc.votes.length + ' of ' + nv + ')', '', () => { go(['Tally', 'tally']); done.vote = true; evStage = 'read'; renderPanel(); }, 'evtally'); b.disabled = boothN().length > 0 || !tc.votes.length; }
      }
    },
    tribalRead(x) { const { c3, es, done, big, stat, S, K, here, foot } = x, go = evGo;
      if (!tc || !tc.votes.length) c3.appendChild(make('p', 'hint', 'Nobody has voted yet.'));
      else { if (!tc.order) go(['Tally', 'tally']); if (tc.order) {
        if (!readOf().length) powerButton(x, 'after', '🗿 Idols and advantages', 'evafter');   // after the votes, before the read (15:05); a Shot in the Dark is shown here too (05:14)
        if (!sealed()) run().wait = 'read';
        const picking = sealed() && !tc.order.out && (!!tc.dead || !drawers().length);   // choosing who goes, or who draws: that list has the room, not the votes already read
        if (!picking) { c3.appendChild(readOut()); foot.appendChild(tallyLine()); }
        if (sealed()) { if (tc.dead !== 'rocks') foot.appendChild(resultLine());   // drawing rocks: the line above the list already names the tied, and the list needs the room
          /* A TIE (see "A TIE, THE SHOW'S WAY" above): a revote, then a deadlock, then rocks. The lists scroll; what it says
             and the buttons stay put. */
          if (!tc.order.out) {
            const tie = tiedNow(), dr = drawers(), again = () => { delete done.vote; revote = tie.slice(); carry = carryOf(tc); tc = null; go(['Open the vote', 'vote']); evStage = 'vote'; renderPanel(); };
            const pickList = (names, attr, tag, fn) => { const l = make('div', 'list vote'); names.forEach(n => { const p = people.find(q => q.who === n), row = make('button', 'item'); row.type = 'button'; row.setAttribute(attr, n); if (p) row.appendChild(PAINT().face(p)); const col = make('div', 'grow'); col.appendChild(make('div', 't', esc(n))); const tg = tag(n); if (tg) col.appendChild(make('span', 'tag ' + tg[1], tg[0])); row.appendChild(col); row.addEventListener('click', () => fn(n)); l.appendChild(row); }); c3.appendChild(l); };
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
      { const w = waitingBoot(); if (w && !snuff) { stat('<b>' + esc(w.p.who) + '</b> is at the end of the boardwalk.', 'bootstat'); if (juryOn()) big('⛵ ' + esc(w.p.who) + ' to the jury', 'warn', () => { toJury(); done.read = true; advance(); }, 'evjury'); big((juryOn() ? 'Gone: boot ' : 'Boot ') + esc(w.p.who), juryOn() ? 'quiet' : 'warn', () => { bootOut(); done.read = true; advance(); }, 'evboot'); } }   // (06:37)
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
  const RAIN = window.SURVIVOR_CATALOG.rain, raining = () => RAIN.at({ rain: (crew.weather || {}).rain }, Date.now()), storming = () => RAIN.level({ storm: (crew.weather || {}).storm }, Date.now()) === 2;
  function setRain(on) { crew.weather = RAIN.set(crew.weather, !!on, Date.now()); save(); }
  function setStorm(on) { crew.weather = RAIN.set(crew.weather, !!on, Date.now(), 'storm'); save(); }
  /* BREAK (Tom, 2026-12-10, 06:53: "the break button breaks everything. That's just a trigger that breaks everything, roof included, at the host
     whim"; it was the storm's own doing until then: "the storm takes the roof and leaves the platform"; "one rule for everything a storm
     breaks": a heap where it stood, repaired "for half price" to start; a stone fire pit does not break "though its fire goes out"). The host
     presses it in a storm, in rain, on a clear day, or never (the fake-out); it hits every camp at once, in a moment. What breaks (catalog.js, BUILDS, storm: true):
       a chair, a bench   becomes a heap: a site for the same thing, asking TUNE.storm.repair of its price, rounded up. No points meanwhile.
       the shelter's roof comes off: its tiles are the platform again, with the roof to put back at that share of its price.
     Fires and lit trail torches go out. Returns what it did (tests). */
  let breakArmed = 0;
  /* WHEN THE HUT BREAKS, EVERYTHING SPILLS OUT (Tom, 2026-12-11, 08:50: "Let's have everything spill out"; "like a loot explosion ... everything
     take the nearest available square"; "something would have to happen to players too"). Every mat and every backpack set down on its tiles
     lands on the nearest free square round the platform, which is left bare; anyone inside is stood beside it. Nothing is lost. Each real
     player's game is told where its own things went ('spill'); a computer player's mat is moved here. */
  function hutSpill(c) {
    const T = [c].concat(crew.things.filter(q => q.of === c.id)), onT = m => !!m && m.map === 'world' && T.some(t => t.x === m.x && t.y === m.y), used = new Set();
    const free = (x, y) => walkable(x, y) && !thingAt('world', x, y) && !used.has(x + ',' + y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !Object.values(crew.mats || {}).some(m => m && m.x === x && m.y === y) && !Object.values(crew.packs || {}).some(m => m && m.x === x && m.y === y) && !people.some(p => p.seen && p.x === x && p.y === y);
    const spot = () => { const at = nearest(c.x + 1, c.y, free, 8); if (at) used.add(at.x + ',' + at.y); return at; }, out = { mats: 0, packs: 0, people: 0 };
    /* every mat the crew knows of (each player's game writes its own to crew.mats), every computer player's, every backpack set down, and
       then whoever is standing inside; a real player's own game is told where its things and its player went */
    const tells = {}, tellOf = w => tells[w] || (tells[w] = {}), realOf = w => people.find(p => p.real && (p.gameName === w || p.who === w));
    Object.keys(crew.mats || {}).forEach(w => { const m = crew.mats[w]; if (!onT(m)) return; const at = spot(); if (!at) return; crew.mats[w] = { map: 'world', x: at.x, y: at.y }; const p = realOf(w) || person(w); if (p) p.matAt = crew.mats[w]; tellOf(w).mat = crew.mats[w]; out.mats++; });
    people.forEach(p => { if (!p.cast || !isBot(p)) return; const B = p.cast.bot = p.cast.bot || {}, m = B.matAt || p.matAt; if (!onT(m)) return; const at = spot(); if (!at) return; B.matAt = { map: 'world', x: at.x, y: at.y }; p.matAt = B.matAt; out.mats++; });
    Object.keys(crew.packs || {}).forEach(w => { const k = crew.packs[w]; if (!onT(k)) return; const at = spot(); if (!at) return; k.x = at.x; k.y = at.y; const p = realOf(w) || person(w); if (p) p.packAt = { map: 'world', x: at.x, y: at.y }; tellOf(w).pack = { map: 'world', x: at.x, y: at.y }; out.packs++; });
    people.forEach(p => { if (!p.cast || !p.seen || !onT({ map: p.map || 'world', x: p.x, y: p.y })) return; const at = spot(); if (!at) return; if (!p.real) { p.x = at.x; p.y = at.y; snap(p); } else tellOf(p.gameName || p.who).stand = { x: at.x, y: at.y }; out.people++; });
    if (chan) Object.keys(tells).forEach(w => { if (realOf(w)) chan.postMessage(Object.assign({ t: 'spill', me: w }, tells[w])); });
    return out; }
  function breakHit() {
    const C0 = window.SURVIVOR_CATALOG, BL = C0.BUILDS, K = C0.TUNE.storm.repair, now = Date.now(), SF = G && G.survivorFire, part = needs => { const o = {}; Object.keys(needs).forEach(k => { o[k] = Math.ceil(needs[k] * K); }); return o; }, did = { heaps: 0, roofs: 0, fires: 0, torches: 0 };
    crew.things.forEach(c => breakOne(c, did, now)); crew.things = crew.things.filter(q => !q.down);
    (crew.ground || []).forEach(g => { if (g.item === 'ttorch_l') { g.item = 'ttorch'; did.torches++; } });
    crew.weather = crew.weather || { rain: [] }; (crew.weather.breaks = crew.weather.breaks || []).push(now);
    if (crew.sitting) crew.sitting = []; save(); return did;
  }
  /* ZORRO'S SWORD (Tom, 2026-12-13, 07:22 to 07:25). His game says what the swing met; this page, the island's server, does it.
       break: the thing (by id) breaks as Break breaks it (breakOne), one swing ("if the host does that, he'll just ... drop him a new one").
       knock: the person on that tile is pushed a square straight back, away from him, if the square may take them. No harm, nothing dropped.
         Where they may land, the backpack decides (07:24): on land, any open square; the pale shallows, always; the blue, only with no
         backpack on; off a pier into the water, only with no backpack on. Never into anything solid; else they stay put. A real player's game
         is told where it now stands ('knock'); a computer player is moved here, and has no reaction of its own ("just dumb computer players"). */
  const WADE_T = t => /^(w|v|vs|vw|ve)$/.test(t), BLUE_T = t => /^(W|L|K)$/.test(t), baseT = (x, y) => { const t = tileOf('world', x, y); return t ? String(t).split('+')[0] : null; };
  const inSwim = (x, y) => { const SW = G && G.survivorSwim; if (!SW || !SW.regionOf) return true; return (G.ISLAND_SET.bounds || []).filter(b => b.kind === 'camp').some(b => { const R = SW.regionOf(b.name); return R && R.area.has(x + y * 65536); }); };   // a camp's swim area (the buoy rope)
  function knockTo(p, dx, dy) {
    const x = p.x + dx, y = p.y + dy, t = baseT(x, y), packOn = p.pack !== false && !p.packAt;
    if (!t || thingAt('world', x, y) || (crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) || people.some(q => q !== p && q.seen && q.x === x && q.y === y)) return null;
    if (WADE_T(t) || BLUE_T(t)) { if (packOn && (BLUE_T(t) || (G.islandPierOf && G.islandPierOf(p.x, p.y) != null))) return null; if (BLUE_T(t) && !inSwim(x, y)) return null; return { x, y }; }
    return walkable(x, y) ? { x, y } : null; }
  function zorroHeard(d) {
    if (d.act === 'break') { const c = crew.things.find(q => q.id === d.id); if (c && breakOne(c)) { crew.things = crew.things.filter(q => !q.down); save(); renderPanel(); } return; }
    if (d.act === 'knock') { const p = people.find(q => q.cast && q.seen && !q.away && q.map !== 'dive' && q.x === d.x && q.y === d.y); if (!p) return; const at = knockTo(p, d.dx, d.dy); if (!at) return;
      if (p.real || p.mine) { if (chan) chan.postMessage({ t: 'knock', me: p.gameName || p.who, x: at.x, y: at.y }); }
      else { p.x = at.x; p.y = at.y; snap(p); }
      renderPanel(); } }
  /* ONE THING, BROKEN AS BREAK BREAKS IT: Break itself (all of them, above), and Zorro's sword (one, below). Returns true if it broke. */
  function breakOne(c, did, now) {
    const C0 = window.SURVIVOR_CATALOG, BL = C0.BUILDS, K = C0.TUNE.storm.repair, SF = G && G.survivorFire, part = needs => { const o = {}; Object.keys(needs).forEach(k => { o[k] = Math.ceil(needs[k] * K); }); return o; };
    did = did || { heaps: 0, roofs: 0, fires: 0, torches: 0 }; now = now || Date.now();
    if (c.kind === 'firepit') { if (!(c.until > now)) return false; if (SF) SF.settle(c, now); c.until = now; did.fires++; return true; }   // a stone pit does not break; its fire goes out
    if (c.kind === 'hammock' && c.of) { const r = crew.things.find(q => q.id === c.of); if (!r) return false; c = r; }   // the sword on its second square: the whole hammock
    if (c.map !== 'world' || c.of) return false;
    /* THE HAMMOCK IS NEVER DESTROYED (Tom, 2026-12-13, 12:49): Break or the sword brings it down to the ground, rolled up, where it hung; the tribe
       hangs it up again. Whoever was in it is out of it. (down: taken off the list by the caller, after its loop) */
    if (c.kind === 'hammock') { c.down = true; crew.things.forEach(q => { if (q.of === c.id) q.down = true; }); layNear(c, 'hammock'); did.roofs++; return true; }
    /* A RAFT BROKEN UNDER ITS RIDER (Tom, 2026-12-13, 09:18: "Yes. Do it that way."): a player drops into the water there, swimming, with what
       is in the hand (the backpack is already off: you board without it; game_raft.js lets them go). A computer player never swims (2026-12-12,
       18:28): it is set on the sand nearest, as when a rider leaves the game. The heap then washes ashore (watchRafts). */
    if (c.kind === 'raft' && BL.raft && BL.raft.storm && c.rider) { const p = people.find(q => (q.gameName || q.who) === c.rider || q.who === c.rider);
      if (p && isBot(p)) { const at = nearest(c.x, c.y, (x, y) => { const t = String(G.islandGround(x, y)); return t === 's' || t === 'e'; }, 30); if (at) { p.x = at.x; p.y = at.y; snap(p); } }
      c.rider = null; }
    { if (c.kind === 'platform' && c.walls && BL.walls) { c.walls = false; const was = c.up || null; c.up = { makes: 'walls', need: part(BL.walls.needs), got: {}, by: 'BREAK', fix: true }; if (was) c.owes = [was]; did.roofs++; return true; }   // walled, no roof yet: the walls fall; a roof that was going up waits behind them
      const B = BL[c.kind]; if (!B || !B.storm) return false;
      if (B.on) { if (c.kind === 'shelter' && c.wear && c.wear.tarp) layNear(c, 'tarp');   // THE TARP SURVIVES (Tom, 2026-12-13, 12:46; 19:24: it lands beside the shelter)
        if (c.kind === 'shelter') { const sp = hutSpill(c); did.spilt = (did.spilt || 0) + sp.mats + sp.packs; } crew.things.forEach(q => { if (q === c || q.of === c.id) q.kind = B.on; }); delete c.wear; const roof = { makes: Object.keys(BL).find(k => BL[k] === B), need: part(B.needs), got: {}, by: 'BREAK', fix: true };
        /* THE WALLS GO TOO (Tom, 2026-12-11, 08:49: "the walls, if I press break, would break just like the chairs would. And maybe the only thing
           left standing would be the platform because it's low"). They go back first, then the roof, each for the Break's share of its price. */
        if (c.walls && BL.walls) { c.walls = false; c.up = { makes: 'walls', need: part(BL.walls.needs), got: {}, by: 'BREAK', fix: true }; c.owes = [roof]; } else c.up = roof;
        did.roofs++; return true; }
      crew.things.forEach(q => { if (q.of === c.id) { q.kind = 'siteend'; q.heap = true; } });
      Object.assign(c, { makes: c.kind, kind: 'site', heap: true, need: part(B.needs), got: {}, by: 'BREAK' }); delete c.gave; did.heaps++; }
    return true;
  }
  function renderEvents(el) {
    const S = crew.season; el.classList.add('colmode');
    const K = EVLIST.some(e => e[0] === evSel) ? evSel : null, E = K ? evDef(K) : null, ST = K ? EVSTAGES[K] : [], es = K ? (evState[K] = evState[K] || {}) : {};
    if (K && !ST.some(q => q[0] === evStage)) evStage = ST[0][0];
    const cols = make('div', 'thirds evcols'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
    c1.appendChild(make('div', 'ch', 'Events'));
    EVLIST.forEach(([k, ic, n]) => { const b = make('button', 'c3b evb' + (K === k ? ' on' : ''), '<span class="evn">' + esc(n) + '</span><span class="evi">' + ic + '</span>'); /* the word, then its icon to the right (Tom: the trophy was "coming out of the top of the button") */ b.type = 'button'; b.setAttribute('data-ev', k); b.addEventListener('click', () => { evSel = k; evStage = null; renderPanel(); }); c1.appendChild(b); });
    /* THE WEATHER IS THE HOST'S (Tom, 2026-12-09: "the host should be in full control of the weather, including the rain"; 2026-12-10, 06:53:
       three buttons, Rain, Storm, Break). Rain and Storm are on until he turns them off; Break is a moment, and asks OK? first. */
    { c1.appendChild(make('div', 'ch', 'Weather')); const on = raining(), b = make('button', 'c3b evb' + (on ? ' on' : ''), '<span class="evn">' + (on ? 'Rain: on' : 'Rain: off') + '</span><span class="evi">&#127783;&#65039;</span>'); b.type = 'button'; b.id = 'rainbtn'; b.addEventListener('click', () => { setRain(!raining()); renderPanel(); }); c1.appendChild(b);
      const so = storming(), s = make('button', 'c3b evb' + (so ? ' on' : ''), '<span class="evn">' + (so ? 'Storm: on' : 'Storm: off') + '</span><span class="evi">&#127786;&#65039;</span>'); s.type = 'button'; s.id = 'stormbtn'; s.addEventListener('click', () => { setStorm(!storming()); renderPanel(); }); c1.appendChild(s);
      const armed = breakArmed > Date.now(), k = make('button', 'c3b evb' + (armed ? ' on' : ''), '<span class="evn">' + (armed ? 'OK?' : 'Break') + '</span><span class="evi">&#128165;</span>'); k.type = 'button'; k.id = 'breakbtn';   // (a tap turns it to OK? for 4 seconds, as Clear board does)
      k.addEventListener('click', () => { if (breakArmed > Date.now()) { breakArmed = 0; breakHit(); say('Broken.'); } else { breakArmed = Date.now() + 4000; setTimeout(renderPanel, 4100); } renderPanel(); }); c1.appendChild(k);
      /* DAY AND NIGHT, HERE WITH THE WEATHER (Tom, 2026-12-11: "Where do I change the time of day? ... This should probably be in events, right?").
         The Now row in Settings stays; both turn the same island clock. */
      { const S0 = crew.season; if (S0 && S0.begun) { const night = !!SCH.island(S0, Date.now()).night; [['day', 'Day', '&#9728;&#65039;'], ['night', 'Night', '&#127769;']].forEach(q => { const d = make('button', 'c3b evb' + ((q[0] === 'night') === night ? ' on' : ''), '<span class="evn">' + q[1] + '</span><span class="evi">' + q[2] + '</span>'); d.type = 'button'; d.id = 'ev' + q[0]; d.addEventListener('click', () => { SCH.islandTurn(S0, q[0], Date.now()); save(); renderPanel(); }); c1.appendChild(d); }); } } }
    /* (THE FLOOR moved to the call box, 2026-12-14: "Events should not have all those mics. That's for the new mic tool.") */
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
    const open = k => { const i = ST.findIndex(q => q[0] === k); return (cond.ok || !!E.stages[i].early) && (E.free || !!E.stages[i].any || ST.slice(0, i).every(([q], j) => done[q] || !!E.stages[j].optional)); };   // (optional: a stage that never holds up the next, the Sit out)   // any: open without the stages before it done (the ceremony: they are not seated till it is over)   // (a free event's stages are each a loop of their own, picked in any order: nothing stays ticked to open the next, 2026-12-13)   // a challenge can be set up before anyone is sent to it; bringing them in is how they get there
    if (E && E.free && !open(evStage)) evStage = ST[0][0];
    const optSt = q => !!(E && (E.stages.find(t => t.id === q) || {}).optional);   // an optional stage is never jumped to by itself: the host taps it
    const picked = K && evPicked === K + ':' + evStage && ((E.stages.find(q => q.id === evStage) || {}).any || (stepView === K + ':' + evStage && done[evStage]));   // a finished step tapped to look at stays open (2026-12-16, 07:28)   // a ticked stage marked any, tapped by the host, stays open (the Sit out, 2026-12-14: skipped when even, still tappable)
    if (K && !E.free && !picked && (!open(evStage) || (done[evStage] && ST.some(([q]) => !done[q] && open(q) && !optSt(q))))) { const nx = ST.find(([q]) => !done[q] && open(q) && !optSt(q)); evStage = nx ? nx[0] : (ST.slice().reverse().find(([q]) => done[q]) || ST[0])[0]; }
    /* TAP A FINISHED STEP TO LOOK AT IT; GO BACK HERE TO GO BACK (Tom, 2026-12-16, 07:03: "can you just tap the events"; 07:28, after the
       two-tap list hid the steps: "Do it that way"). A tap on any step opens it; a finished one stays open to look at. Its panel has
       Go back here (red, the right side): a tap turns it to OK? for 4 seconds, as Clear board does; OK? undoes that step and every
       finished one after it, last first, each with its own undo. A tap on a step never fires its action. (It replaces Back a step.) */
    if (stepView && stepView.split(':')[0] !== K) stepView = null;
    ST.forEach(([k, n], i) => { const ok = open(k);
      const b = make('button', 'c3b stb' + (k === evStage ? ' on' : '') + (ok ? '' : ' lock') + (done[k] ? ' done' : ''), '<span class="sn">' + (done[k] ? '\u2713' : i + 1) + '</span>' + esc(n)); b.type = 'button'; b.disabled = !ok && !done[k]; b.setAttribute('data-stage', k);
      b.addEventListener('click', () => { stepView = done[k] ? K + ':' + k : null; stepArm = 0; evStage = k; evPicked = K + ':' + k; renderPanel(); }); c2.appendChild(b); });
    if (K && !cond.ok && cond.why) c2.appendChild(make('p', 'hint', esc(cond.why)));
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
    if (K && S && S.begun && done[evStage] && stepView === K + ':' + evStage) { const i0 = ST.findIndex(q => q[0] === evStage), back = ST.slice(i0).filter(([q]) => done[q]),
        real = Math.max(1, back.filter(([q]) => { const s0 = E.stages.find(z => z.id === q); return s0 && (s0.undo || (!s0.doneWhen && !s0.arrive)); }).length), armed = stepArm > Date.now();   // (real: the steps that truly come undone; one true of the world, like they are there, stays ticked)
      big(armed ? 'OK? ' + real + (real > 1 ? ' steps' : ' step') : '\u21B6 Go back here', 'warn', () => {
        if (!(stepArm > Date.now())) { stepArm = Date.now() + 4000; setTimeout(renderPanel, 4100); return renderPanel(); }
        const k = evStage; stepArm = 0; stepView = null; back.slice().reverse().forEach(([q]) => stepBack(K, q)); evStage = k; evPicked = K + ':' + k; renderPanel(); }, 'stepgo'); }
    framed(c1, 'ev:list'); framed(c2, 'ev:st:' + K); framed(c3, 'ev:c:' + K + ':' + evStage, { foot: foot.children.length ? foot : null });
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
  }
  /* TALKING IS DONE ON THE PIECES (Tom, 2026-12-03: "if he wanted to chat with a player, he could go to the players tab, pick a
     player, and then there could be a message player right there on that player. Or he can tap the tribe, and then there can be
     a message tribe, and then that would go to their tree mail ... maybe the chat bubble ... could just be like a quick history
     of all the players' chats that he could scroll through"). Messages are written on a player's card or a tribe's head; every
     one is kept here, in one list, newest first. Calls and confessionals are logged too (no sound behind them yet). */
  const TALKK = { mail: [IC.mail, 'Tree mail'], dm: [IC.message, 'Message'], conf: [IC.conf, 'Confessional'], call: [IC.call, 'Call'], say: [IC.say, 'Said'] };
  /* THE CALL BOX (Tom, 2026-12-13, 22:09 to 22:12: "a separate little box to run the call from ... the host just kind of needs control over
     muting and opening up the floor"). Its own little box over the host's page, apart from every event: Open the floor, Mute all, and each
     player with a mute toggle to hand them the mic; those at the event now come first. The floor starts MUTED (22:12). The group call is a
     stand-in until Discord: the box keeps who may talk (crew.call) and logs what the host pressed; real muting comes with the Discord bot. */
  function callState() { return crew.call || (crew.call = { floor: false, open: {} }); }
  function callSet(fn, note) { const C = callState(); fn(C); { const one = Object.keys(C.open); crew.floor = !C.floor && one.length === 1 ? { who: one[0], t: Date.now() } : null; }   /* one mic open: that player has the floor (their screen says so; was the Events Floor row) */ save(); if (crew.season) logTalk('call', 'Everyone', note); drawCallBox(); }
  let callOpen = false, callEl = null;
  /* THE MIC CARD (Tom, 2026-12-14, 12:25: "Make a seventh button ... instead of the card coming from the bottom, it'll be a little card, a
     skinny one that comes from the upper right"; 12:26: "the controls would just stay there, and you could still ... go to the different
     tabs"; 12:27: a red dot when live, a gray one when not). The button is the seventh on the bottom bar (survivor_crew.html, #callbtn);
     the card slides in from the upper right over whatever is open and is not one of the tab cards: the other six open and shut as before
     under it. Only on the Host side (2026-12-14, 07:51). Replaces the box beside the search bar (06:51). */
  const callLive = () => { const C = callState(); return !!(C.floor || Object.keys(C.open).length); };
  function callPlace() { if (!callEl) return;
    const hostSide = ($('main') && $('main').getAttribute('data-show')) !== 'game';
    if (!hostSide && callOpen) { callOpen = false; drawCallBox(); return; }
    const bar = $('#bar'), br = bar && bar.offsetParent ? bar.getBoundingClientRect() : null, top = (br && br.height ? Math.round(br.bottom) : 0) + 8;
    const vis = e => e && e.offsetParent && e.getBoundingClientRect().height > 0, pan = $('#panel'), tl = $('#tools');   // stops just above the open card, or the bottom bar (Tom, 14:00)
    const stop = vis(pan) && pan.getBoundingClientRect().top > top + 60 ? pan.getBoundingClientRect().top : vis(tl) ? tl.getBoundingClientRect().top : innerHeight;
    callEl.style.top = top + 'px'; callEl.style.maxHeight = Math.max(80, Math.round(stop - top - 8)) + 'px';
    { const btn = $('#callbtn'); let pill = $('#callpill');   // a wide screen has no bottom bar: the same button floats at the upper right
      if (!pill) { pill = document.createElement('button'); pill.type = 'button'; pill.id = 'callpill'; pill.style.cssText = 'position:fixed;right:8px;top:calc(8px + env(safe-area-inset-top) * 1.25);z-index:59;border:0;border-radius:14px;height:28px;padding:0 10px;background:rgba(28,28,30,.86);color:#fff;font:13px -apple-system,system-ui,sans-serif';
        pill.addEventListener('click', ev => { ev.stopPropagation(); callOpen = !callOpen; drawCallBox(); }); document.body.appendChild(pill); }
      pill.innerHTML = '🎙️ <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + (callLive() ? '#ff3b30' : '#8e8e93') + '"></span>';
      pill.style.display = hostSide && !(btn && btn.offsetParent) && !callOpen ? '' : 'none'; }
    callEl.style.transform = callOpen ? 'translateX(0)' : 'translateX(calc(100% + 16px))'; callEl.style.visibility = callOpen ? 'visible' : 'hidden'; }
  function drawCallBox() {
    const btn = $('#callbtn');
    if (btn && !btn._wired) { btn._wired = true; btn.addEventListener('click', ev => { ev.stopPropagation(); callOpen = !callOpen; drawCallBox(); }); }
    if (btn) { btn.classList.toggle('live', callLive()); btn.title = callLive() ? 'Mic live' : 'Muted'; }
    if (!callEl) { callEl = document.createElement('div'); callEl.id = 'callbox';
      callEl.style.cssText = 'position:fixed;right:8px;top:calc(56px + env(safe-area-inset-top) * 1.25);width:54px;z-index:60;font:10px -apple-system,system-ui,sans-serif;background:#fff;color:#111;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,.35);padding:3px;overflow:auto;transition:transform .22s ease,visibility .22s;visibility:hidden;transform:translateX(calc(100% + 16px))';
      document.body.appendChild(callEl); window.addEventListener('resize', () => setTimeout(callPlace, 50)); setInterval(() => { if (callOpen) callPlace(); }, 300); }
    /* A THIN RAIL (Tom, 14:00: "By half even more. like the sidebar tool tab on Adobe"): one square button each, an icon over a short word */
    const C = callState(), b = (icon, word, title, id, on, fn) => { const e = document.createElement('button'); e.type = 'button'; if (id) e.id = id; e.title = title; e.setAttribute('aria-label', title);
      e.innerHTML = '<span style="display:block;font-size:17px;line-height:19px">' + icon + '</span><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + word + '</span>';
      e.style.cssText = 'display:block;width:48px;border:0;border-radius:9px;padding:3px 1px;margin:2px 0;font:inherit;text-align:center;background:' + (on ? '#0a66d8;color:#fff' : '#e3e3e8;color:#111'); e.addEventListener('click', ev => { ev.stopPropagation(); fn(); }); return e; };
    callEl.innerHTML = '';
    { const x = document.createElement('button'); x.type = 'button'; x.id = 'callshut'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close');
      x.style.cssText = 'display:block;width:48px;height:24px;border:0;background:none;font-size:15px;color:#8e8e93;padding:0'; x.addEventListener('click', ev => { ev.stopPropagation(); callOpen = false; drawCallBox(); }); callEl.appendChild(x); }
    callEl.appendChild(b('📢', 'Floor', 'Open the floor', 'callfloor', C.floor, () => callSet(c => { c.floor = true; }, 'The floor is open')));
    callEl.appendChild(b('🔇', 'All', 'Mute all', 'callmute', !callLive(), () => callSet(c => { c.floor = false; c.open = {}; }, 'Everyone muted')));
    const short = w => { const m = /^(\S)\S*\s+(\d+)$/.exec(w); return m ? m[1] + m[2] : w.slice(0, 5); };   // PLAYER 12 → P12
    const here = gath ? gath.list.map(o => o.p) : [], rest = people.filter(p => p.cast && !p.cast.gone && !here.includes(p));
    here.concat(rest).filter(p => p.cast && !p.cast.gone).forEach(p => { const on = C.floor || !!C.open[p.who];
      const e = b(on ? '🔊' : '🔇', short(p.who), p.who, 'call-' + p.who.replace(/\W/g, ''), on, () => callSet(c => { if (c.floor) { c.floor = false; people.forEach(q => { if (q.cast) c.open[q.who] = true; }); } if (c.open[p.who]) delete c.open[p.who]; else c.open[p.who] = true; }, (callState().open[p.who] ? 'Muted ' : 'Mic to ') + p.who));
      e.setAttribute('data-call', p.who); if (here.includes(p)) e.style.fontWeight = '700'; callEl.appendChild(e); });
    callPlace();
  }
  setTimeout(drawCallBox, 0);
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
  /* THE BOOTH CONFESSIONAL (Tom, 2026-12-15, 05:13 to 05:21): one take, a few seconds, from everyone at the booth. It lands with the player's
     confessionals; the host decides what is ever shared ("That's a function of the host"). The clip itself lives on this page until the
     Discord bot keeps them (not built): a page reloaded keeps the line, not the sound. */
  const clips = {};
  function clipIn(d) { if (!d.by || !d.clip) return; const id = 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4);
    try { clips[id] = URL.createObjectURL(d.clip); } catch (e) { return; }
    const S = crew.season; S.talk = S.talk || []; S.talk.unshift({ t: Date.now(), kind: 'conf', to: d.by, from: d.by, text: (d.last ? '🎤 Last words (' : '🎤 At the voting booth (') + (d.secs || 0) + 's)', clip: id }); save(); if (tab === 'talk') renderPanel(); }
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
        f.appendChild(make('div', 'letter' + (R.kind === 'dm' && !e.from ? ' mine' : ''), '<p>' + esc(e.text) + '</p>' + (e.clip ? (clips[e.clip] ? '<audio controls src="' + clips[e.clip] + '"></audio>' : '<p class="hint">(sound not kept here)</p>') : '') + '<small>' + (R.kind === 'mail' ? (e.to === 'Everyone' ? 'To every tribe' : 'To ' + esc(e.to)) : esc(from)) + ' · ' + tm + '</small>')); });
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
        const n = ofPlayer(talkOnly, p.who).length, b = make('button', 'c3b dayb' + (n ? '' : ' none')); b.type = 'button'; b.setAttribute('data-who', p.who); b.appendChild(PAINT().face(p)); b.appendChild(make('span', 'grow', esc(p.who))); if (n) b.appendChild(make('small', 'cnt', String(n)));
        b.addEventListener('click', () => { readMail = { kind: talkOnly, who: p.who }; renderPanel(); }); c.appendChild(b); });
      framed(c, 'talk:' + talkOnly + ':' + ti); grid.appendChild(c);
    });
    el.appendChild(grid);
  }



  /* ---------------- pictures ---------------- */
  /* CROUCHED ON THE HOST'S MAP TOO (Tom, 2026-12-07: "you can make him crouch in the player view, but in host view, he's not crouched.
     That is a problem with syncing the views"). The game says when its hero is down; he is drawn folded the way the game draws him
     (moves.js, folded): the top half over the feet. */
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
   // a stand with n of its three canes left, as the game draws it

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
    /* SWIM (Tom, 2026-12-12: "a button for the swim view and then if any player were to be swimming ... a list of all the players who are
       currently swimming so you could go to them quickly"; "it would just take you to them if they're swimming in top-down view"; "like
       anyone swimming"). Always there (nothing pops in and out); each tap goes to the next person in the water, on top or under it (under
       it, their bubbles), and follows them. To go down with a diver, hit the game view and dive. */
    add(chips, 'swimgo', '', 'Swim', () => { const W = (() => { try { const g = $('#game').contentWindow.G; return g && g.survivorSwim ? g : null; } catch (e) { return null; } })();
      const inW = p => p.cast && p.seen && ((p.pose && (p.pose.dive || p.pose.raft || p.pose.boat)) || (W && W.survivorSwim.WET(W.islandGround(Math.round(p.x), Math.round(p.y)))));   // (on a raft or in a boat counts: Tom, 2026-12-12, "Let's count being on a boat or a raft as swimming for now")
      const list = people.filter(inW); if (!list.length) { say('Nobody is in the water.'); return; }
      const i = list.findIndex(p => p.who === follow), p = list[(i + 1) % list.length]; follow = p.who;
        /* A DIVER: his own game goes down beside them, in side view, in the small console (Tom, 2026-12-12: "pop yourself into the side view with them") */
        if (p.pose && p.pose.dive) bootBody(() => { if (HG && HG.survivorDive && !HG.survivorDive.now()) HG.runScript(() => HG.survivorDive.hostDive(Math.round(p.x), Math.round(p.y), { watch: true })); });
        say((p.pose && p.pose.dive ? 'Under the water (B comes back up): ' : p.pose && p.pose.raft ? 'On a raft: ' : p.pose && p.pose.boat ? 'In a boat: ' : 'Swimming: ') + p.who + (list.length > 1 ? ' (' + ((i + 1) % list.length + 1) + ' of ' + list.length + ')' : '')); renderChips(); });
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
      /* UNDER THE WATER (Tom, 2026-12-12, 18:27: "when I tap the deep water, then it would take me into the side view"): a tap on a camp's deep
         water opens that stretch in side view in his own game (the small console); he steers to the spot and A hides it there, on the floor or
         in a wreck, with the same locks and keys. No diving down. */
      { let GW = null; try { const g = $('#game').contentWindow.G; GW = g && g.survivorSwim ? g : null; } catch (e) { GW = null; }
        if (r && r.map === 'world' && GW && GW.islandGround(r.x, r.y) === 'W' && GW.survivorSwim.areaFor(r.x, r.y) !== undefined && !armed.move && armed.kind !== 'ground' && !isCamp(armed.kind) && !isBox(armed.kind) && !isBuilt(armed.kind)) {
          const inArea = (crew.season && G.ISLAND_SET ? G.ISLAND_SET.bounds : []).filter(b => b.kind === 'camp').some(b => { const R = GW.survivorSwim.regionOf(b.name); return R && R.area.has(r.x + r.y * 65536); });
          if (inArea) { const h = holdOf(pick); if (!h) { disarm(); return say('Pick an item first.'); }
            const base = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), kind: armed.kind, holds: h, need: pick.need, found: null, gift: true, glint: pick.glint !== '0' }; if (pick.lock && Object.keys(pick.lock).length) base.lock = Object.assign({}, pick.lock);
            const go = () => { if (!HG || !HG.survivorDive) return say('The host could not step into the game.'); HG.runScript(() => HG.survivorDive.hostDive(r.x, r.y, { place: base, done: c => { crew.things.push(c); save(); say(cap(typeName(h)) + (c.wreck ? ' hidden in the wreck.' : ' hidden in the sand.')); disarm(); renderPanel(); } })); say('Under the water: steer to the spot, A hides it there, B comes back up.'); };
            return bootBody(go); } } }
      /* HIDE IN ONE ALREADY THERE (Tom, 2026-12-14, 04:10: "the benefit in being able to hide something in an already existing bush or sand
         pile"): an empty hiding place he placed before takes it; so does a bush that grows there (it stays a bush; data.js searches it) */
      if (!armed.move && r && KINDS.some(k => k[0] === armed.kind)) { const h = holdOf(pick), there = thingAt(r.map, r.x, r.y), lockOf = () => (pick.lock && Object.keys(pick.lock).length ? Object.assign({}, pick.lock) : undefined);
        if (there && KINDS.some(k => k[0] === there.kind) && (!there.holds || there.found)) { if (!h) { disarm(); return say('Pick an item first.'); } there.holds = h; there.found = null; there.need = pick.need; there.gift = true; if (lockOf()) there.lock = lockOf(); else delete there.lock; disarm(); save(); return say(cap(typeName(h)) + ' hidden in the ' + kindName(there.kind) + ' already there.'); }
        /* ...and a rock of the island's own (fixes list, 2026-12-14). There are no logs of the island's own: a log is always one he placed. */
        const gr = r.map === 'world' && G && G.islandGround ? G.islandGround(r.x, r.y) : null, own = (armed.kind === 'bush' && gr === 'b') || (armed.kind === 'rock' && (gr === 'r' || gr === 'rk'));
        if (!there && own) { if (!h) { disarm(); return say('Pick an item first.'); }
          const c = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), map: r.map, x: r.x, y: r.y, kind: armed.kind, natural: true, holds: h, need: pick.need, found: null, gift: true }; if (lockOf()) c.lock = lockOf();
          const kn = kindName(armed.kind); crew.things.push(c); disarm(); save(); return say(cap(typeName(h)) + ' hidden in the ' + kn + ' that is there.'); } }
      const no = canPlace(r); if (no) return say(no);
      if (armed.move) { const c = thing(armed.move); if (c) { const dx = r.x - c.x, dy = r.y - c.y; crew.things.forEach(q => { if (q.of === c.id) { q.map = r.map; q.x += dx; q.y += dy; } }); c.map = r.map; c.x = r.x; c.y = r.y; say('Moved.'); pickThing(c.id); } }   /* (its other squares go with it) */
      else if (armed.kind === 'ground') {                        // straight onto the square he tapped; stays armed, so a row of torches is tap, tap, tap
        const h = holdOf(pick); if (!h) { disarm(); return say('Pick an item first.'); }
        if ((crew.ground || []).some(g => g.map === r.map && g.x === r.x && g.y === r.y)) return say('Something is already there.');
        const rec = { map: r.map, x: r.x, y: r.y, item: h.type, by: 'HOST', crew: true, name: h.name || undefined, text: h.text || undefined, pw: h.pw || undefined };
        if (pick.veil) { rec.veil = pick.veil; rec.id = 'v' + Date.now().toString(36) + Math.floor(Math.random() * 99); rec.need = pick.need; if (pick.lock && Object.keys(pick.lock).length) rec.lock = Object.assign({}, pick.lock); }   // DISGUISED: it wears another look till revealed (data.js)
        (crew.ground = crew.ground || []).push(rec);
        save(); say(cap(typeName(h)) + (pick.veil ? ' disguised.' : ' on the ground.') + ' Tap again for another, or Done.'); return;
      }
      else {
        const c = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), map: r.map, x: r.x, y: r.y, kind: armed.kind, holds: isCamp(armed.kind) || isBox(armed.kind) || isBuilt(armed.kind) ? null : holdOf(pick), need: pick.need, found: null, gift: true }; if (pick.lock && Object.keys(pick.lock).length && !isCamp(armed.kind) && !isBox(armed.kind) && !isBuilt(armed.kind)) c.lock = Object.assign({}, pick.lock);   /* gift: the host placed it, so it never scores (Tom, 2026-12-10, 18:15) */ if (isBox(c.kind)) { c.slots = []; c.cap = ((TAB('BOXES'))[c.kind] || { cap: [1, 1] }).cap.slice(); }   // a container keeps its own two numbers, so one can be changed later
        /* THE HOST PLACES A WHOLE SHELTER (Tom, 2026-12-11, 19:03: "how come I can't place a hut from items?"). A platform or a roofed shelter from Items
           was one bare square: no walls, so no hut and no room. Now it is the real thing: three squares in a row from the one he taps, and a
           roofed one comes walled (a roof only ever goes on walls), so it is a finished hut with its room. */
        if (armed.kind === 'platform' || armed.kind === 'shelter') { const W3 = window.SURVIVOR_CATALOG.BUILDS.platform.wide || 3, rest = []; for (let i = 1; i < W3; i++) rest.push({ map: r.map, x: r.x + i, y: r.y });
          if (rest.some(q => canPlace(q) || thingAt(q.map, q.x, q.y))) return say('It needs ' + W3 + ' clear squares in a row. Tap its left end.');
          if (armed.kind === 'shelter') { c.walls = true; c.wear = { v: 0, t: Date.now() }; }
          rest.forEach((q, i) => crew.things.push({ id: c.id + 'r' + (i ? i + 1 : ''), map: q.map, x: q.x, y: q.y, kind: c.kind, of: c.id, n: i + 1, holds: null, found: null, gift: true })); }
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
    if (r && r.map === 'world' && tileTap(r)) return;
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
      /* TAP A SHOAL, A TREE OR A PLANT (Tom, 2026-12-11: "tapping it ... would give me information on it", "the same pop-up card"; only
         while he looks at the map: roaming, a tap is a step, and never gets here). A title and two lines, no buttons. */
      if (r.map === 'world' && G) { const lk = lookCard(r, near); if (lk) { sel = { look: lk }; renderCard(); return; } }
      if (tileOf(r.map, r.x, r.y) === 'b' && (r.map !== 'world' || view.s * T >= 6)) { sel = { spot: [r.map, r.x, r.y] }; renderCard(); return; }
    }
    /* NO CARD FOR A BARE SPOT (Tom, 2026-12-03: "When you are just on the map and you touch the map a little box comes up about
       moving a player to that spot, I think that's an old card left over from an old idea that should just go away"). */
    sel = null; renderCard(); renderPanel();
  }
  /* THE HOST'S HANDS ON THE TILES (Tom, 2026-12-11: "have the option to flip over tiles with my finger during the game"; "the host should be
     able to have control over the tiles"; a slip is "part of the performance of a dungeon master"). In the tile hunt, on the map: a tap on a
     tile turns it face up, or back (its tribe then sees its number); that tile is then in hand, and a tap on an empty slot of its tribe, or
     on an empty spot inside the rope, moves it there. A tile in a slot is flipped and taken out the same way. No confirmations. */
  let tilePick = null;                                           // { g: [x, y] } a tile on the ground, or { s: id } a tile in a slot
  function tileTap(r) {
    const pl = crew.play && crew.play.game === 'tiles' && crew.play.phase !== 'over' ? crew.play : null; if (!pl) { tilePick = null; return false; }
    const reach = Math.max(0, Math.min(3, Math.round(10 / (T * view.s)))), d = q => Math.max(Math.abs(q.x - r.x), Math.abs(q.y - r.y)), nearest = L => L.filter(q => d(q) <= reach).sort((a, b) => d(a) - d(b))[0] || null;
    const g = nearest((crew.ground || []).filter(q => q.map === 'world' && q.ctile)), slot = nearest(crew.things.filter(c => c.kind === 'tslot' && c.map === 'world'));
    const held = tilePick && (tilePick.g ? (crew.ground || []).find(q => q.map === 'world' && q.ctile && q.x === tilePick.g[0] && q.y === tilePick.g[1]) : crew.things.find(c => c.id === tilePick.s && c.tile)) || null;
    const card = (n, tribe, up, where) => { sel = { look: { title: 'Tile ' + n + ', ' + tribe, a: up ? 'Face up: ' + tribe + ' sees its number.' : 'Face down.', b: where } }; save(); renderCard(); return true; };
    if (held && slot && !slot.tile && slot.tribe === held.tribe && slot !== held) {            // into an empty slot of its own tribe
      slot.tile = held.ctile || held.tile; slot.up = !!held.up;
      if (tilePick.g) crew.ground = crew.ground.filter(q => q !== held); else { held.tile = null; held.up = false; }
      tilePick = { s: slot.id }; return card(slot.tile, slot.tribe, slot.up, 'In the board.'); }
    if (g) { g.up = !g.up; tilePick = { g: [g.x, g.y] }; return card(g.ctile, g.tribe, g.up, 'Tap a slot or a spot to move it.'); }
    if (slot && slot.tile) { slot.up = !slot.up; tilePick = { s: slot.id }; return card(slot.tile, slot.tribe, slot.up, 'Tap a slot or a spot to move it.'); }
    if (held && pl.rope) { const [x0, y0, W, H] = pl.rope;                                  // onto an empty spot inside the rope
      if (r.x >= x0 && r.x < x0 + W && r.y >= y0 && r.y < y0 + H && !thingAt('world', r.x, r.y) && !(crew.ground || []).some(q => q.map === 'world' && q.x === r.x && q.y === r.y)) {
        const n = held.ctile || held.tile, tribe = held.tribe, up = !!held.up, tr = crew.season.tribes.find(t => t.name === tribe);
        if (tilePick.g) crew.ground = crew.ground.filter(q => q !== held); else { held.tile = null; held.up = false; }
        (crew.ground = crew.ground || []).push({ map: 'world', x: r.x, y: r.y, item: 'ctile_' + tr.color, ctile: n, tribe, by: 'HOST', play: true, up });
        tilePick = { g: [r.x, r.y] }; return card(n, tribe, up, 'Moved.'); } }
    tilePick = null; return false;
  }
  /* what the card of a shoal, a tree or a plant says. Waits are in game days, as the island counts them. */
  const LOOKW = { coconut: ['coconut', 'coconuts'], frond: ['frond', 'fronds'], leaf: ['leaf', 'leaves'], twine: ['strip of bark', 'strips of bark'], bamboo: ['cane', 'canes'], wood: ['stick', 'sticks'], fish: ['fish', 'fish'] };
  const waitWords = ms => { const d = ms / (G.SURVIVOR_DAY_MS || 86400000), h = Math.round(d * 24); return h < 1 ? 'under an hour' : h < 20 ? 'about ' + h + (h === 1 ? ' hour' : ' hours') : d < 1.5 ? 'about a day' : 'about ' + Math.round(d) + ' days'; };
  function lookCard(r, near) {
    if (G.survivorShoals && G.survivorWater) { const w = G.survivorWater(r.x, r.y), reach = Math.max(1, Math.min(6, Math.round(14 / (T * view.s)))), sh = w && G.survivorShoals(w, Date.now()).filter(q => Math.max(Math.abs(q.x - r.x), Math.abs(q.y - r.y)) <= reach).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
      if (sh) return { title: 'Shoal', a: sh.left + ' of ' + sh.of + ' fish left.', b: sh.back != null ? 'Full again in ' + waitWords(Math.min(sh.back, sh.moves)) + '.' : 'It moves on in ' + waitWords(sh.moves) + ', full.' }; }
    if (!G.survivorPlantLook || !isFinite(r.x) || !isFinite(r.y)) return null;
    for (const [x, y] of near) { const L = G.survivorPlantLook(x, y); if (!L) continue; const RS = window.SURVIVOR_CATALOG.RESOURCES[L.kind], next = L.has.filter(h => h[3] != null).sort((p, q) => p[3] - q[3])[0];
      return { title: RS.name, a: L.has.map(h => h[1] + ' of ' + h[2] + ' ' + LOOKW[h[0]][h[2] === 1 ? 0 : 1]).join(', ') + ' left.', b: next ? 'The next ' + LOOKW[next[0]][0] + ' is back in ' + waitWords(next[3]) + '.' : 'Full.' }; }
    return null;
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
    $('span', bar).textContent = a.move ? 'Tap where to move it' : a.kind === 'ground' ? 'Tap a square: ' + (pick.holds ? typeName(holdOf(pick)).toLowerCase() : 'item') + (pick.veil ? ', disguised' : ' on the ground') : 'Tap the map: ' + kindName(a.kind) + (pick.holds ? ' with ' + aHold(holdOf(pick)) + ' inside' : ', empty');
  }
  function disarm() { armed = null; cv.classList.remove('aim'); $('#armed').hidden = true; pick.kind = null; renderPanel(); }
  $('#armed button').addEventListener('click', disarm);
  let toastT = 0;
  /* NO POP-UP MESSAGES (Tom, 2026-12-03: "those black messages that happen in the middle of the screen are blocking the view ... take
     those little messages away ... Only if I ever said I wanted a message"). What happened is still kept (the tests read it), never shown. */
  function say(text) { const t = $('#toast'); t.textContent = text; t.hidden = true; }

  /* ---------------- drawing ---------------- */
  let tick = 0, stepAt = 0; const STEP = 1000 / 60;
  let farOut = true, panelTouch = false;
  let drawnTags = null;                                           // what the last frame drew over people: for name_tags_test.py

  ['touchstart', 'pointerdown'].forEach(k => $('#panel').addEventListener(k, () => { panelTouch = true; }, { passive: true })); ['touchend', 'touchcancel', 'pointerup'].forEach(k => $('#panel').addEventListener(k, () => { setTimeout(() => { panelTouch = false; }, 600); }, { passive: true }));
  function draw() {
    requestAnimationFrame(draw);
    if (!base) return;
    /* THE ISLAND RUNS BY THE CLOCK, NOT BY THE FRAME (2026-12-11; Tom, in a demo: "the players seem to just kind of all be staying in the same
       clusters ... Nobody has any wood in their bags. Like nobody's got anything"). Everything here counts ticks of a sixtieth of a second, and a
       tick was one drawn frame: on a screen drawing 10 frames a second the computer players lived six times slower, and waited half an hour
       where three to six minutes was meant. Now each frame takes as many steps as the time since the last one calls for (eight at most: a page
       too slow for that lets the rest go, and a page left hidden carries on from where it is, with no catching up). */
    const nowT = performance.now(), tick0 = tick; if (!stepAt || nowT - stepAt > 2000) stepAt = nowT - STEP;
    let stepsN = 0; while (nowT - stepAt >= STEP && stepsN < 8) { stepAt += STEP; stepsN++; tick++; movePeople(); stepGather(); if (!gath) fireBots(); stepTrips(); stepDocks(); stepOpening(); stepRoutes(); stepBots(); checkQueue(); if (!(tick % 12)) tellCast(); }
    if (stepsN === 8 && nowT - stepAt >= STEP) stepAt = nowT;
    const every = k => Math.floor(tick / k) !== Math.floor(tick0 / k);   // did the clock pass a multiple of k this frame
    if (wrap.clientWidth < 4) return;                            // only the game is showing
    resize();
    if (every(120)) watchTools(); if (every(60) && watchRafts()) save();
    if (every(30)) { snailTick(Date.now()); scoreTick(); playTick(); jourTick(); if (tab === 'cast' && crew.season && crew.season.begun) { const src = scoreSources(); crew.season.tribes.forEach((tr, ti) => { const m = src.filter(q => q.tribe === tr), a = document.querySelector('#tab-cast [data-tot="' + ti + '"]'), b = document.querySelector('#tab-cast [data-rate="' + ti + '"]'); if (a) a.textContent = nice(m.reduce((x, q) => x + q.v, 0)); if (b) b.textContent = '+' + m.reduce((x, q) => x + q.rate, 0) + '/h'; }); }   // the score updates where it stands; the list is not redrawn (Tom: Tribes was "jumping")
 if (tab === 'score' && !document.body.classList.contains('shut') && every(120) && !panelTouch) renderScore(); }   // fresh every 2 s, never under a finger
    if (every(30)) { const pill = $('#live'), on = live(), you2 = person('YOU'); pill.className = 'pill' + (on ? ' on' : ''); pill.textContent = on ? 'Game live' : 'Game not started'; const dot = $('#dot'); dot.className = on ? 'on' : ''; dot.title = pill.textContent; if (((tab === 'cast' && inRoom() && scoreOpen != null) || (tab === 'live' && (rec || gath || trips.length))) && !(tick % 60) && !panelTouch && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) renderPanel(); }
    const risk = riskOn(); if (cineOn()) cineCam(); if (risk) keepJourney(); else if (!trips.some(g => !g.snap && travelling(g))) journeySig = '';
    if (fly) { fly.t += 1 / 20; const k = Math.min(1, fly.t), e = 1 - Math.pow(1 - k, 3); ['s', 'x', 'y'].forEach(a => { view[a] = fly.from[a] + (fly.to[a] - fly.from[a]) * e; }); if (k >= 1) { fly = null; clamp(); } }
    if (follow) { const p = person(follow); if (p && p.seen) { view.x += (W / 2 - (p.px + 8) * view.s - view.x) * 0.15; view.y += (H / 2 - (p.py + 8) * view.s - view.y) * 0.15; } }
    { const z = T * view.s; if (z < 4.6) farOut = true; else if (z > 5.4) farOut = false; }   // far or close, with a little give between, so a pinch near the line does not flicker between the two
    if (hostPuff && ++hostPuff.t > 90) hostPuff = null;            // the smoke of a snuffed torch: its clock (the painting only reads it)
    if (risk && pts.size) boardFree = true;                       // a finger on the travel board frees it (cineOn)
    if (PAINT()) drawnTags = PAINT().paintMap(risk) || drawnTags;   // (crew_paint.js loads just after this file: for a frame or two there is no painter yet)                      // what was painted over people (name_tags_test.py)
  }

  /* the big island, like a phone map: the chart when you are far out, the real tiles as you come in close.
     Tiles are worked out a few rooms a frame and kept, so new ground fills in as you look at it. */
  const chartBox = { pic: null }, cache = new Map();
  const INK = { '~': '#2866a8', '.': '#c8ebc0', j: '#259b6c', c: '#8cc47c', o: '#dcd98f', d: '#b4e09a', h: '#b9a79c', u: '#8ad3ee', l: '#8ad3ee', r: '#f3b48e', w: '#1c8a94', v: '#7a4e32', f: '#f9c9d4', a: '#f8e3a1', k: '#f3b48e', x: '#231f45' };
  function SEA_SET() { return !!(G && G.ISLAND_SET); }
  /* SMART ZOOM (Tom, 2026-12-01). Far out, single trees are noise: the map shows what KIND of country each place is,
     in flat colour, with the trails drawn over it so they never vanish. The real tiles only come in once a tile is
     FAR px wide, big enough to read. People never shrink below a size you can see (see the people, in draw). */
  const FAR = 4;   // (it was 6: Tom, 2026-12-12, wants trees and things clear for longer as he zooms out, so the real tiles are drawn down to 4 dots a tile)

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
    $('main').setAttribute('data-show', what); setTimeout(callPlace, 0);   // the mic button only on the Host side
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
  const LOCK_HANDS = ['machete', 'ttorch_l', 'torch_l', 'husk', 'coconut', 'canteen_f', 'shell', 'stone'].filter(k => window.SURVIVOR_CATALOG.THINGS[k]), HOST_NAME = k => (window.SURVIVOR_CATALOG.THINGS[k].host || k) + (/_l$/.test(k) ? ', lit' : '');
  function insideControls(state, onChange) {
    const box = make('div');
    const seg = make('div', 'seg');
    [['', 'Nothing']].concat(catOf(state.holds)[1]).forEach(([id, name]) => { const b = make('button', state.holds === id ? 'on' : ''); b.type = 'button'; if (id) b.appendChild(PAINT().icon(id)); b.appendChild(document.createTextNode(name)); b.addEventListener('click', () => { setHold(state, id); onChange(true); }); seg.appendChild(b); });
    box.appendChild(seg);
    const field = (label, el) => { const f = make('label', 'field'); f.appendChild(make('span', '', label)); f.appendChild(el); box.appendChild(f); return el; };
    if (state.holds === 'note') { const inp = make('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'What the note says'; inp.value = state.text || ''; inp.addEventListener('input', () => { state.text = inp.value; onChange(false); }); field('The note <small>(the finder reads this)</small>', inp); }
    if (state.holds === 'key') { const locked = crew.things.filter(t => t.lock && t.lock.key), s = make('select');
      if (!locked.length) { const o = make('option'); o.value = ''; o.textContent = 'No locked place yet'; s.appendChild(o); }
      locked.forEach(t => { const o = make('option'); o.value = t.id; o.textContent = cap(kindName(t.kind)) + ' at ' + t.x + ', ' + t.y; if (state.key === t.id) o.selected = true; s.appendChild(o); });
      if (!state.key && locked.length) state.key = locked[0].id; s.addEventListener('change', () => { state.key = s.value; onChange(false); }); field('Opens', s); }
    const list = PRESETS[state.holds];
    if (list) {                                                 // an idol or an advantage: its type, its name, what it does
      const word = state.holds === 'idol' ? 'idol' : 'advantage';
      const pickType = make('select'); pickType.setAttribute('data-f', 'type');
      list.concat([[OWN]]).forEach(q => { const o = make('option'); o.value = q[0]; o.textContent = q[0] === OWN ? 'My own (type it below)' : q[0]; pickType.appendChild(o); });
      pickType.value = list.some(q => q[0] === state.preset) ? state.preset : OWN;
      pickType.addEventListener('change', () => {
        const q = list.find(o => o[0] === pickType.value);
        if (q) { state.preset = q[0]; state.name = q[0]; state.text = q[1]; powerDefaults(state, q[2]); } else { state.preset = OWN; state.name = ''; state.text = ''; powerDefaults(state, 'other'); }
        onChange(true);
      });
      field('Type of ' + word, pickType);
      const name = make('input'); name.type = 'text'; name.maxLength = NAME_MAX; name.placeholder = 'Its name'; name.value = state.name || ''; name.setAttribute('data-f', 'name');
      name.addEventListener('input', () => { state.name = name.value; onChange(false); });
      field('Name', name);
      const text = make('textarea'); text.maxLength = TEXT_MAX; text.rows = 3; text.placeholder = 'What it does, in your words'; text.value = state.text || ''; text.setAttribute('data-f', 'text');
      text.addEventListener('input', () => { state.text = text.value; onChange(false); });
      field('What it does <small>(the finder reads this)</small>', text);
      const sel = (opts, v, f, id) => { const e = make('select'); e.setAttribute('data-f', id); opts.forEach(([k, n]) => { const o = make('option'); o.value = k; o.textContent = n; e.appendChild(o); }); e.value = v; e.addEventListener('change', () => { f(e.value); onChange(false); }); return e; };
      const pw = pwOf(state);
      field('Effect', sel(Object.keys(POW.effects).map(k => [k, POW.effects[k].name]), pw.eff, v => { state.eff = v; state.when = POW.effects[v].when; onChange(true); }, 'eff'));
      field('Played', sel(POW.when, pw.when, v => { state.when = v; }, 'when'));
      field('Good until', sel(POW.until, pw.until, v => { state.until = v; }, 'until'));
      if (pw.revote != null) field('Through a revote', sel([['1', 'Yes'], ['0', 'No']], pw.revote ? '1' : '0', v => { state.revote = v === '1'; }, 'revote'));   // (2026-12-15, 04:59)
    }
    if (state.holds) {
      const r = make('div', 'row'); r.style.marginTop = '10px';
      r.appendChild(make('span', 'grow', 'Shakes to find it'));
      const st = make('div', 'step'), minus = make('button', '', '&minus;'), n = make('b', '', String(state.need)), plus = make('button', '', '+');
      minus.type = plus.type = 'button';
      minus.addEventListener('click', () => { state.need = Math.max(1, state.need - 1); onChange(true); });
      plus.addEventListener('click', () => { state.need = Math.min(9, state.need + 1); onChange(true); });
      st.appendChild(minus); st.appendChild(n); st.appendChild(plus); r.appendChild(st); box.appendChild(r);
      /* KNOWLEDGE LOCKS (Tom, 2026-12-11, 01:55 to 02:06: "the clue ... a type of bush you're looking for ... shake that bush ten times";
         "people figuring out, like, hey, if you find a landmark, just shake every bush 10 times around it"; "put that in the notes, about
         knowledge locks"). It gives up what it hides only when the clue's condition is met: at night, with a certain thing in your hands,
         facing a certain way. Missed, the search finds nothing, the same as an empty one, so searching everything teaches nothing. */
      const L = state.lock = state.lock || {}, sel = (label, opts, key) => { const s = make('select'); opts.forEach(([v, t]) => { const o = make('option'); o.value = v; o.textContent = t; if ((L[key] || '') === v) o.selected = true; s.appendChild(o); }); s.addEventListener('change', () => { if (s.value) L[key] = s.value; else delete L[key]; onChange(false); }); field(label, s); };
      sel('Only when', [['', 'Any time'], ['night', 'At night']], 'when');
      sel('Only holding', [['', 'Anything']].concat(LOCK_HANDS.map(k => [k, HOST_NAME(k)])), 'hand');
      sel('Only facing', [['', 'Any way'], ['up', 'North'], ['down', 'South'], ['left', 'West'], ['right', 'East']], 'face');
      /* A KEY (Tom, 2026-12-12: "a little lock and key game where you find the key and then now you have the key and you're the only one who
         can go down there"). Locked, it gives up nothing without its key; with it, one press, and the key is used up. Hide the key
         somewhere else: choose Key as what is inside another spot, and which locked place it opens. */
      sel('Needs its key', [['', 'No'], ['1', 'Yes']], 'key');
      /* THE MOONLIT GLINT (Tom, 2026-12-13, 07:14: "swimming at night is how you can see ... something hidden down there with a moonlit
         glint"): hidden under the water, it can't be seen by day; at night it glints, if he says so here */
      { const g = make('select'); [['1', 'Yes'], ['0', 'No']].forEach(([v, t]) => { const o = make('option'); o.value = v; o.textContent = t; if ((state.glint || '1') === v) o.selected = true; g.appendChild(o); }); g.setAttribute('data-f', 'glint'); g.addEventListener('change', () => { state.glint = g.value; onChange(false); }); field('Under the water, glints at night', g); }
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
  const labA = {}, labS = {}, labW = new Map(), labBox = { dbg: null }; let labelUI = null;
  const LFAM = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', LFONT = { isle: '600 14px ' + LFAM, place: '500 12px ' + LFAM };
  const textW = (f, t) => { const k = f + '|' + t; let w = labW.get(k); if (w == null) { ctx.save(); ctx.font = f; w = ctx.measureText(t).width; ctx.restore(); labW.set(k, w); } return w; };
  function readLabelUI() {                                         // where the buttons and the search line are, over the map (read again on resize and when the chips change)
    const c0 = cv.getBoundingClientRect(), r = el => { const q = el && el.getBoundingClientRect(); return q && q.height ? [q.left - c0.left - 4, q.top - c0.top - 4, q.right - c0.left + 4, q.bottom - c0.top + 4] : null; };
    labelUI = [r($('#search')), r($('#rooms')), r($('#roambox'))].filter(Boolean);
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
    if (p.real && chan) chan.postMessage(id === 'key' ? { t: 'give', item: 'key', name, find: { name: 'KEY', text: '', item: 'key', key: giveKey } } : { t: 'give', item: id, name });   // (a key carries the hiding place it opens)
    if (isBot(p)) { const bot = p.cast.bot = p.cast.bot || {}, pk = bot.pack = bot.pack || {}; pk[id] = (pk[id] || 0) + 1; }   // a computer player's pack is its own count: what the host gives is truly in it (2026-12-11, so Backpack and In play show it)
    save(); say(name + ' put in ' + who + '\u2019s backpack.'); renderPanel(); renderCard();
  }
  const itemName = id => { for (const [, list] of CATS) { const q = list.find(e => e[0] === id); if (q) return q[1]; } const q = KINDS.concat(CAMP, BOXK, BUILT).find(e => e[0] === id); return q ? q[1] : id; };
  /* WHAT A PLAYER TRULY HOLDS (Tom, 2026-12-11): a real player's game tells us (hear: holds); a computer player's pack is its own count.
     [{ k, name, n, hand, find }], one line a kind. The host's own backpack (crew.hostPack) is the same shape: what he took, with no limit. */
  const nice1 = (k, name) => { const n = itemName(k); return n !== k ? n : cap(String(name || k).toLowerCase()); };
  function holdsOf(p) { if (!p || !p.cast) return [];
    if (isBot(p)) { const pk = (p.cast.bot && p.cast.bot.pack) || {}; return Object.keys(pk).filter(k => pk[k] > 0).map(k => ({ k, name: nice1(k), n: Math.round(pk[k]) })); }
    return (p.holds || []).map(h => ({ k: h.k, name: h.find ? cap(String(h.name).toLowerCase()) : nice1(h.k, h.name), n: h.n, hand: h.hand || 0, find: h.find || null })); }
  const packOfTrue = who => holdsOf(person(who));
  const hostPack = () => crew.hostPack || (crew.hostPack = []);
  function hostKeep(k, name, find) { const e = hostPack().find(q => q.k === k && !find); if (e) e.n++; else hostPack().push({ k, name, n: 1, find: find || null }); }
  /* one thing out of a pack: a real player's game is told; a computer player's count goes down */
  function packTake(p, h) { if (isBot(p)) { const pk = p.cast.bot && p.cast.bot.pack; if (pk && pk[h.k] > 0) { pk[h.k]--; if (p.tools && p.tools[h.k]) p.tools = {}; } }
    else { if (chan) chan.postMessage({ t: 'take', me: p.gameName || undefined, key: h.find ? null : h.k, find: h.find || null }); const e = (p.holds || []).find(q => q.k === h.k); if (e) { e.n--; if (e.n <= 0) p.holds = p.holds.filter(q => q !== e); } } }
  /* one thing into a pack */
  function packGive(p, h) { if (isBot(p)) { const bot = p.cast.bot = p.cast.bot || {}, pk = bot.pack = bot.pack || {}; pk[h.k] = (pk[h.k] || 0) + 1; }
    else { if (chan) chan.postMessage({ t: 'give', item: h.find ? (h.find.item || 'note') : h.k, name: h.name, find: h.find || null }); (p.holds = p.holds || []).push({ k: h.k, name: h.name, n: 1, find: h.find || null }); } }
  /* EVERYTHING IN PLAY (Tom, 2026-12-11: "let's just change the name to in play ... everything that is in people's backpacks should be listed
     here ... It can say where it exists in the details"). One line a kind with a count: what lies loose on the ground, what is in a crate or a
     hiding place, what is in every backpack, and what the host holds. Not what the island lays (snails, crabs, the flint rock), and not a
     game's own pieces. Gear and advantages first (C). */
  function inPlay() { const m = {}, add = (k, name, w) => { const key = w.find ? 'find:' + w.find.name : k, e = m[key] || (m[key] = { k: key, item: k, name, n: 0, where: [], find: w.find || null }); e.n += w.n; e.where.push(w); };
    groundList().filter(g => g.by !== 'ISLAND' && !g.play).forEach(g => add(g.item, g.name ? cap(String(g.name).toLowerCase()) : nice1(g.item), { at: 'ground', x: g.x, y: g.y, n: 1, find: g.name ? { name: g.name, text: g.text || '', item: g.item } : null }));
    crew.things.filter(c => c.map === 'world').forEach(c => { if (c.holds && c.holds.type && !c.found) add(c.holds.type, c.holds.name ? cap(String(c.holds.name).toLowerCase()) : nice1(c.holds.type), { at: 'thing', id: c.id, x: c.x, y: c.y, n: 1, in: kindName(c.kind), find: c.holds.name ? { name: c.holds.name, text: c.holds.text || '', item: c.holds.type } : null });
      if (isBox(c.kind)) { const B = BX(), sl = B ? B.slots(c) : (c.slots || []); sl.forEach(q => { if (q[1] > 0) add(q[0], nice1(q[0]), { at: 'box', id: c.id, x: c.x, y: c.y, n: q[1], in: kindName(c.kind) }); }); } });
    people.filter(p => p.cast && !p.cast.out).forEach(p => holdsOf(p).forEach(h => add(h.k, h.name, { at: 'pack', who: p.who, n: h.n, find: h.find })));
    hostPack().forEach(h => add(h.k, h.name, { at: 'host', n: h.n, find: h.find }));
    const TH = window.SURVIVOR_CATALOG.THINGS, rank = e => e.find || e.item === 'idol' || e.item === 'advantage' || e.item === 'note' ? 1 : (TH[e.item] && TH[e.item].cat === 'Gear') ? 0 : 2;
    return Object.keys(m).map(k => m[k]).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)); }
  /* the four controls on one thing in play: Go to it; Take (into the host's backpack); Remove (gone, after OK?); Give to (pick a player) */
  let playArm = null, playGive = null;                              // Remove waiting on its OK?: 'key|index'; Give to: the same, while he picks who
  /* CONDITION MET (Tom, 2026-12-15, 06:51): the Beware idol's LOST VOTE comes out, and it becomes an idol like any other (its name, its timing kept) */
  function conditionMet(p, e) { if (!p) return; const lost = (p.holds || []).find(h => /^LOST VOTE$/i.test(h.name || '') || (h.find && /^LOST VOTE$/i.test(h.find.name || '')));
    const hb = (p.holds || []).find(h => h.find && h.find.name === e.find.name);
    if (lost) packTake(p, { k: lost.k, find: lost.find || null }); packTake(p, { k: hb ? hb.k : e.item, find: e.find });
    packGive(p, { k: 'find:' + e.find.name, name: e.find.name, find: { item: 'idol', name: e.find.name, text: e.find.text || '', pw: Object.assign({}, e.find.pw, { eff: 'idol', met: true }) } });
    if (tc) (tc.late = tc.late || {})[p.who + '|' + String(e.find.name).toUpperCase()] = true;   // in the middle of a Tribal: it counts from the next one (C)
    save(); say(p.who + ': condition met. Their vote is back; the idol is live.'); renderPanel(); }
  function playOut(e, w) {                                          // take one of this thing from where it is; true if it came out
    if (w.at === 'ground') { const n0 = (crew.ground || []).length; crew.ground = (crew.ground || []).filter(g => !(g.map === 'world' && g.x === w.x && g.y === w.y)); return crew.ground.length < n0; }
    if (w.at === 'thing') { const c = thing(w.id); if (!c || !c.holds) return false; c.holds = null; return true; }
    if (w.at === 'box') { const c = thing(w.id), q = c && (c.slots || []).find(s => s[0] === e.item && s[1] > 0); if (!q) return false; q[1]--; if (!q[1]) c.slots = c.slots.filter(s => s !== q); return true; }
    if (w.at === 'pack') { const p = person(w.who); if (!p) return false; packTake(p, { k: e.item, find: e.find }); return true; }
    if (w.at === 'host') { const h = hostPack().find(q => q.k === e.item && (!e.find || (q.find && q.find.name === e.find.name))); if (!h) return false; h.n--; if (h.n <= 0) crew.hostPack = hostPack().filter(q => q !== h); return true; }
    return false; }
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
        const f = scoreBox.feed.filter(e => e.tribe === tr.name).slice(0, 30); if (!f.length) colEl.appendChild(make('p', 'hint', 'Nothing yet.'));
        f.forEach(e => { const ic = (CATS3.find(c => c[0] === e.cat) || [0, ''])[1], hm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); colEl.appendChild(make('div', 'sf' + (e.note ? ' note' : ''), '<span class="w">' + ic + ' ' + esc(e.what) + '</span>' + (e.pts ? '<b>+' + e.pts + '</b>' : '') + '<small>' + hm + '</small>')); });
      } else {
        const list = make('div', 'list');
        ps.forEach(p => {
          const on = movePick.has(ti) || pickPeople.has(p.who), row = make('div', 'prow');
          const t = make('button', 'ptick', tk(on)); t.type = 'button'; t.setAttribute('data-tp', p.who); t.setAttribute('aria-label', 'Tick ' + p.who); t.disabled = onLeave(p);
          t.addEventListener('click', e => { e.stopPropagation(); if (movePick.has(ti)) { movePick.delete(ti); ps.forEach(q => { if (q !== p && !onLeave(q)) pickPeople.add(q.who); }); } else if (pickPeople.has(p.who)) pickPeople.delete(p.who); else pickPeople.add(p.who); renderPanel(); }); row.appendChild(t);
          const b = make('button', 'item'); b.type = 'button'; b.setAttribute('data-who', p.who); b.appendChild(PAINT().face(p));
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
  let packOpen = null;                                             // the player whose Backpack is open on their card
  function playerIn(colEl, p, ti) {
    /* LEAN (Tom, 2026-12-03: "The player cards have too much text on them"; "I like their body. I like their name"; "An X right next
       to the name"; "maybe message can be a button just like the others"): their body and name, an X, and four buttons. */
    const box = make('div', 'pcard'), r = make('div', 'pchead'), f = PAINT().face(p); f.className = 'pbody'; r.appendChild(f);
    r.appendChild(make('b', 'grow', esc(p.who) + (onLeave(p) ? ' <span class="tag wait">Leave</span>' : '')));
    const x = make('button', 'px', '\u2715'); x.type = 'button'; x.id = 'cardx' + ti; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { delete cardIn[ti]; msgOpen = null; follow = null; renderPanel(); }); r.appendChild(x); box.appendChild(r);
    const acts = make('div', 'acts'), act = (label, fn, id, on) => { const sp = label.indexOf(' '), b = make('button', 'btn quiet small' + (on ? ' on' : ''), '<span class="ic">' + label.slice(0, sp) + '</span><span class="lb">' + esc(label.slice(sp + 1)) + '</span>');   /* the picture over its word, both centred (Tom, 2026-12-11, 13:48: "those emojis are all crooked in the button ... they need to be centered") */ b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); acts.appendChild(b); };
    act(IC.message + ' Message', () => { msgOpen = msgOpen === p.who ? null : p.who; renderPanel(); }, 'pmsg', msgOpen === p.who);
    act(IC.move + ' Move', () => { movePick.clear(); pickPeople.clear(); pickPeople.add(p.who); moveSheet = true; renderPanel(); }, 'pmove');
    act(IC.pack + ' Backpack', () => { packOpen = packOpen === p.who ? null : p.who; renderPanel(); }, 'pback', packOpen === p.who);   /* BACKPACK, NOT ITEM (Tom, 2026-12-11: "instead of item, it said backpack"; "the backpack view can be just for viewing"): what they truly hold, to read. Giving is done from Items; acting on a thing, from In play. The jump into the Items tab's give state is gone. */
    act(IC.call + ' Call', e => { const b = e.currentTarget; b.textContent = IC.call + ' Calling\u2026'; setTimeout(() => { if (b.isConnected) b.textContent = IC.call + ' Call'; }, 1600); }, 'pcall');   /* a call is not kept (Tom: no history of calls); the real call comes with Discord */
    box.appendChild(acts);
    if (msgOpen === p.who) { box.appendChild(writeLine('dm' + ti, 'Message ' + p.who, t => { logTalk('dm', p.who, t); renderPanel(); }));
      (crew.season.talk || []).filter(e => e.to === p.who && e.kind === 'dm').slice(0, 3).forEach(e => box.appendChild(talkRow(e))); }
    if (packOpen === p.who) { const L = holdsOf(p), bx = make('div', 'packview'); bx.id = 'packview';
      if (p.packAt) bx.appendChild(make('div', 'tag', 'Set down'));
      if (!L.length) bx.appendChild(make('div', 'hint', 'Empty'));
      L.forEach(h => { const r = make('div', 'row'); r.setAttribute('data-hold', h.k); r.appendChild(PAINT().icon(h.find ? (h.find.item || 'note') : h.k)); r.appendChild(make('span', 'grow', esc(h.name) + (h.hand ? ' <small>in hands</small>' : ''))); r.appendChild(make('b', '', h.n > 1 ? '\u00d7' + h.n : '')); bx.appendChild(r); });
      /* THEIR JOURNAL (Tom, 2026-12-11, 16:12: "the journal is open to the host and the crew"): the pages with words on them, to read */
      (p.diary || []).forEach((t, i) => { if (!t || !String(t).trim()) return; const r = make('div', 'jpage'); r.setAttribute('data-jpage', i + 1); r.appendChild(make('b', '', 'Journal, page ' + (i + 1))); r.appendChild(make('div', '', esc(String(t)).replace(/\n/g, '<br>'))); bx.appendChild(r); });
      box.appendChild(bx); }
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
      giveTo = null;                                            /* the give state reached from a player's card is gone (Tom, 2026-12-11): giving is "Into a backpack", below */
      /* ITEMS AS THIRDS (Tom, 2026-12-03: "Let's apply that third system to the ... items tab as well"; before: "you have to
         scroll through the whole catalog of items until you get to the details"). What kind | Item | Details, side by side.
         Tap a kind, tap an item: its details are right there, and one button puts it on the map (or in a backpack). */
      el.classList.add('colmode');
      const placed = crew.things.map(c => [c.id, isBuilt(c.kind) ? cap(kindName(c.kind)) + ': ' + builtLine(c) : isBox(c.kind) ? cap(kindName(c.kind)) + ': ' + boxLine(c) : c.holds ? holdName(c.holds) : cap(kindName(c.kind)) + ', empty', c]);
      const groups = CATS.map(([cat, list]) => [cat, list, 'item']).concat([['Hiding places', KINDS, 'spot'], ['Camp', CAMP.concat([['shelter', 'Hut']]), 'camp']   /* A HUT, FROM ITEMS (Tom, 2026-12-11, 19:03: "how come I can't place a hut from items?"): a finished one, walled and roofed, three squares; so the host need not build one to try its room */, ['Containers', BOXK, 'box'], ['Water', WELLS, 'well'], ['In play', inPlay().map(e => ['k:' + e.k, e.name, e]).concat(placed), 'placed']]);   /* IN PLAY, was Placed (Tom, 2026-12-11) */
      if (!groups.some(g => g[0] === itemCat)) itemCat = groups[0][0];
      const G3 = groups.find(g => g[0] === itemCat), cols = make('div', 'thirds items3'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
      c1.appendChild(make('div', 'ch', 'Kind')); groups.forEach(([cat, list]) => { const b = make('button', 'c3b' + (cat === itemCat ? ' on' : ''), esc(cat.replace('Food, ready to eat', 'Ready to eat')) + ' <small>' + list.length + '</small>'); b.type = 'button'; b.setAttribute('data-icat', cat); b.addEventListener('click', () => { itemCat = cat; itemSel = null; if (sel && sel.thing) sel = null; renderPanel(); }); c1.appendChild(b); });
      const picOf = (id, k, c) => k === 'placed' && c.where ? PAINT().icon(c.find ? (c.find.item || 'note') : c.item) : k === 'placed' ? PAINT().thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g') : k === 'spot' ? PAINT().thumb(id, null, id === 'mound' || id === 'log' ? 's' : 'g') : k === 'camp' ? PAINT().thumb(id + '_lit2', null, 's') : k === 'box' || k === 'well' ? PAINT().thumb(id, null, 's') : PAINT().icon(id);
      c2.appendChild(make('div', 'ch', 'Item')); G3[1].forEach(([id, name, thing]) => { const b = make('button', 'c3b' + (itemSel === id ? ' on' : '')); b.type = 'button'; b.setAttribute('data-item', id); b.appendChild(picOf(id, G3[2], thing)); b.appendChild(make('span', '', esc(name) + (thing && thing.where ? ' <small>' + thing.n + '</small>' : '')));
        b.addEventListener('click', () => { if (giveTo && G3[2] !== 'placed') { itemSel = id; return give(giveTo, id, name); } giveFor = false; playArm = playGive = null; itemSel = id; if (G3[2] === 'placed' && thing.where) { sel = null; renderPanel(); return; } if (G3[2] === 'placed') { sel = { thing: id }; showSpot(thing.map, thing.x, thing.y); renderPanel(); return; } if (G3[2] === 'item') { setHold(pick, id); } else { pick.kind = id; setHold(pick, ''); } renderPanel(); }); c2.appendChild(b); });
      c3.appendChild(make('div', 'ch', 'Details'));
      const it = itemSel && G3[1].find(q => q[0] === itemSel);
      if (!it) c3.appendChild(make('p', 'hint', giveTo ? '' : G3[2] === 'placed' ? (G3[1].length ? '' : 'Nothing in play yet.') : 'Tap an item to see it here and put it on the map. Players find a hidden thing by shaking it the number of times you set.'));
      else {
        const hd = make('div', 'dhead'); hd.appendChild(picOf(it[0], G3[2], it[2])); hd.appendChild(make('b', '', esc(it[1]))); c3.appendChild(hd);
        const go = (label, fn) => { const b = make('button', 'btn small', label); b.type = 'button'; b.id = 'itemgo'; b.addEventListener('click', fn); c3.appendChild(b); };
        if (giveTo && G3[2] !== 'placed') { const n = ((crew.season.packs || {})[person(giveTo).cast.id] || {})[it[0]] || 0; c3.appendChild(make('p', 'hint', n ? 'In ' + esc(giveTo) + '’s backpack: ' + n + '.' : '')); go('Into ' + esc(giveTo) + '’s backpack ›', () => give(giveTo, it[0], it[1])); }
        else if (giveFor && G3[2] !== 'placed') {             // PUT IN A BACKPACK, from the item (Tom, 2026-12-03: "a bit of a back and forth feedback loop between some of these tabs"): which player
          c3.appendChild(make('p', 'hint', 'Whose backpack?'));
          /* A KEY GOES STRAIGHT INTO A BACKPACK (Tom, 2026-12-12, 18:28: "Yes, just like any other item"): first, which hiding place it opens */
          if (it[0] === 'key') { const locked = crew.things.filter(t => t.lock && t.lock.key), s2 = make('select'); s2.id = 'givekey';
            if (!locked.length) { const o = make('option'); o.value = ''; o.textContent = 'No locked place yet'; s2.appendChild(o); }
            locked.forEach(t => { const o = make('option'); o.value = t.id; o.textContent = cap(kindName(t.kind)) + ' at ' + t.x + ', ' + t.y; if (giveKey === t.id) o.selected = true; s2.appendChild(o); });
            if (!locked.some(t => t.id === giveKey)) giveKey = locked.length ? locked[0].id : null; s2.addEventListener('change', () => { giveKey = s2.value || null; });
            const f = make('label', 'field'); f.appendChild(make('span', '', 'Opens')); f.appendChild(s2); c3.appendChild(f); }
          crew.season.tribes.forEach((tr, ti) => { c3.appendChild(make('div', 'sub', '<i class="dot" style="background:' + G.PAL[tr.color] + '"></i>' + esc(tr.name)));
            people.filter(q => q.cast && q.cast.tribe === ti).forEach(q => { const b = make('button', 'c3b', esc(q.who)); b.type = 'button'; b.setAttribute('data-giveto', q.who); b.addEventListener('click', () => { give(q.who, it[0], it[1]); giveFor = false; renderPanel(); }); c3.appendChild(b); }); });
          const x = make('button', 'btn small quiet', 'Cancel'); x.type = 'button'; x.addEventListener('click', () => { giveFor = false; renderPanel(); }); c3.appendChild(x);
        }
        else if (G3[2] === 'item') {
          /* ON THE GROUND (Tom, 2026-12-04: "why can't you just tap the ground and have it go into whatever that square is that you
             tapped?"). Any item, any clear square: it lies there (a torch stands in the ground) for a player to pick up. */
          /* PLACE, HIDE, DISGUISE (Tom, 2026-12-14, 04:13: "place an item or ... hide an item or disguise an item"). Place: it lies there as
             itself. Hide: inside a bush, a sand pile and the rest (one already there, or a new one); the spot stays when it is found. Disguise: it
             lies there wearing another look (the auction's cover, a parcel, a bush, a sand pile); the look is gone once it is revealed. The lock
             is the same for Hide and Disguise. */
          const ks = make('select'); ks.id = 'hidein'; { const o = make('option'); o.value = 'ground'; o.textContent = 'On the ground'; o.hidden = true; ks.appendChild(o); } KINDS.forEach(([k, n]) => { const o = make('option'); o.value = k; o.textContent = 'In a ' + n.toLowerCase(); ks.appendChild(o); }); if (pick.kind !== 'ground' && !KINDS.some(k => k[0] === pick.kind)) pick.kind = pick.holds === 'torch' ? 'ground' : 'bush'; ks.value = pick.kind; ks.addEventListener('change', () => { pick.kind = ks.value; pick.veil = null; if (armed) arm({ kind: pick.kind }); renderPanel(); });
          const mode = pick.veil ? 'disguise' : pick.kind === 'ground' ? 'place' : 'hide';
          const ms = segOf([['place', 'Place'], ['hide', 'Hide'], ['disguise', 'Disguise']], () => mode, v => { if (v === 'place') { pick.kind = 'ground'; pick.veil = null; } else if (v === 'hide') { pick.veil = null; if (pick.kind === 'ground') pick.kind = 'bush'; } else { pick.kind = 'ground'; pick.veil = pick.veil || 'cover'; } if (armed) arm({ kind: pick.kind }); });
          ms.id = 'hidemode'; c3.appendChild(ms);
          const f = make('label', 'field'); f.appendChild(make('span', '', 'In a')); f.appendChild(ks); f.hidden = mode !== 'hide'; c3.appendChild(f);
          if (mode === 'disguise') { const vs = make('select'); vs.id = 'veilas'; VEILS.forEach(([k, n]) => { const o = make('option'); o.value = k; o.textContent = n; vs.appendChild(o); }); vs.value = pick.veil; vs.addEventListener('change', () => { pick.veil = vs.value; if (armed) arm({ kind: pick.kind }); });
            const f2 = make('label', 'field'); f2.appendChild(make('span', '', 'Looks like')); f2.appendChild(vs); c3.appendChild(f2); }
          if (mode !== 'place') { const ic = insideControls(pick, full => { if (armed && armed.kind) arm(armed); if (full) renderPanel(); }); ic.classList.add('inside'); c3.appendChild(ic); }
          go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp);
        } else if (G3[2] === 'spot') { c3.appendChild(make('p', 'hint', 'Out on the map, empty.')); go(armed && armed.kind ? 'Now tap the map' : 'Put it out empty ›', pickUp); }
        else if (G3[2] === 'placed' && it[2].where) {          // a kind of thing in play: each one, where it is, and the four controls
          const e = it[2]; hd.appendChild(make('small', '', ' ' + e.n));
          e.where.forEach((w, i) => { const id = e.k + '|' + i, bx = make('div', 'inplay'); bx.setAttribute('data-where', w.at);
            bx.appendChild(make('div', 't', (w.at === 'ground' ? 'On the ground' : w.at === 'pack' ? 'With ' + esc(w.who) : w.at === 'host' ? 'With the host' : 'In a ' + esc(String(w.in).toLowerCase())) + (w.n > 1 ? ' <small>\u00d7' + w.n + '</small>' : '')));
            const row = make('div', 'acts'), btn = (label, cls, fn, key) => { const b = make('button', 'btn small ' + cls, label); b.type = 'button'; b.setAttribute('data-play', key); b.addEventListener('click', fn); row.appendChild(b); return b; };
            const out = () => { playArm = playGive = null; const ok = playOut(e, w); if (!ok) say('It is gone already.'); return ok; };
            if (w.at !== 'host') btn('Go to it', 'quiet', () => { if (w.at === 'pack') { const p = person(w.who); if (p) { packOpen = p.who; openCardIn(p); } } else showSpot('world', w.x, w.y); }, 'go');
            if (w.at !== 'host') btn('Take', 'quiet', () => { if (out()) { hostKeep(e.item, e.name, e.find); save(); say(e.name + ': with the host.'); } renderPanel(); }, 'take');
            btn(playArm === id ? 'OK?' : 'Remove', 'warn', () => { if (playArm === id) { if (out()) { save(); say('Removed.'); } renderPanel(); } else { playArm = id; playGive = null; renderPanel(); setTimeout(() => { if (playArm === id) { playArm = null; renderPanel(); } }, 4100); } }, 'remove');
            btn('Give to', playGive === id ? 'on' : 'quiet', () => { playGive = playGive === id ? null : id; playArm = null; renderPanel(); }, 'give');
            if (w.at === 'pack' && e.find && e.find.pw && e.find.pw.eff === 'beware') btn('Condition met', '', () => conditionMet(person(w.who), e), 'met');   // THE BEWARE IDOL (06:51)
            bx.appendChild(row);
            if (playGive === id) crew.season.tribes.forEach((tr, ti) => { bx.appendChild(make('div', 'sub', '<i class="dot" style="background:' + G.PAL[tr.color] + '"></i>' + esc(tr.name)));
              people.filter(q => q.cast && q.cast.tribe === ti && !q.cast.out && !(w.at === 'pack' && q.who === w.who)).forEach(q => { const b = make('button', 'c3b', esc(q.who)); b.type = 'button'; b.setAttribute('data-playto', q.who); b.addEventListener('click', () => { if (out()) { packGive(q, { k: e.item, name: e.name, find: e.find }); save(); say(e.name + ': with ' + q.who + '.'); } renderPanel(); }); bx.appendChild(b); }); });
            c3.appendChild(bx); }); }
        else if (G3[2] === 'placed') { const c = it[2], host = make('div', 'cardin'); c3.innerHTML = ''; c3.appendChild(make('div', 'ch', 'Details')); c3.appendChild(host);   // its whole card, here in the column (one card, three columns)
          const was = sel; sel = { thing: c.id }; cardHost = host; try { renderCard(); } finally { cardHost = null; } if (!thing(c.id)) sel = was && was.thing === c.id ? null : was;
          go('Show on the map \u203a', () => { showSpot(c.map, c.x, c.y); }); }
        else if (G3[2] === 'well') go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp);
        else if (G3[2] === 'box') { const d = (TAB('BOXES'))[it[0]]; if (d) c3.appendChild(make('p', 'hint', d.cap[0] + (d.cap[0] === 1 ? ' slot' : ' slots') + (d.cap[1] > 1 ? ' of ' + d.cap[1] : '') + (d.one ? ', one kind' : '') + (d.food ? ', food only' : ''))); go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp); }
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
        b.appendChild(PAINT().thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g'));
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
        row.appendChild(PAINT().face(p));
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
      matsList().forEach(m => { const b = make('button', 'item'); b.type = 'button'; b.appendChild(PAINT().thumb('mat', null, 's')); b.appendChild(make('div', 'grow', '<div class="t">' + esc(m.who) + '’s mat</div><div class="s">Camp. ' + esc(m.who) + ' wakes here.</div>')); b.addEventListener('click', () => { sel = { who: m.who, mat: true }; showSpot(m.map, m.x, m.y); renderCard(); }); mats.appendChild(b); });
      if (!mats.children.length) mats.appendChild(make('div', 'empty', 'No mats laid yet.'));
      el.appendChild(mats);
      el.appendChild(make('p', 'note', 'YOU is the real player: the game on this page. Each player lays their own mat in camp from the game menu.'));
    }
  }

  /* ---------------- the Season tab: set a season up in three short steps, then BEGIN (lists: season.js) ----------------
     There is no server yet: a season is kept on this device and its other players are walked by this page. */
  let ending = false;
  const dot = color => { const d = make('i'); d.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;flex:none;background:' + G.PAL[color]; return d; };
  const faceOf = (c, tr) => PAINT().spritePic(G.sprite(G.survivorLook(c.look, tr.color, false, false), 'down', 0));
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
  const filmBox = { cv: null };                                    // the film's own small canvas, made by the painter when first wanted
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
  const PLANS_MAIL = 'In your crate you will find the plans for your shelter. As a tribe, decide where it goes.';
  function startItems() {
    const S = crew.season, ids = (S.rules.startItems || []).filter(id => HOLDS.some(q => q[0] === id)); if (!ids.length) return 0;
    const DEF = TAB('BOXES'), sacked = ids.filter(id => (G.SURVIVOR_NEEDS_BOX || {})[id]), gear = ids.filter(id => !sacked.includes(id)), per = DEF.crate.cap[0];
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
    S.begun = true; S.begunAt = Date.now(); delete S.demo; crew.splits = [];   /* a new season's stopwatch starts clean */ S.sizes = S.tribes.map((t, i) => S.cast.filter(c => c.tribe === i).length);   /* how many live at each camp, for good: food is per player (Tom, 2026-12-09) */ admin = false; crew.palms = {}; crew.pines = {}; crew.rocks = {}; crew.bamboo = {}; crew.sticks = {}; crew.stones = {}; crew.vau = {}; crew.shoals = {}; crew.weather = { rain: [] }; S.cast.forEach(c => { delete c.out; delete c.gone; delete c.bot; });   // a new season: nobody is voted out   // a new season: every palm is whole again, every rock unturned
    document.body.classList.remove('menu'); tab = 'live'; if (!S.cast.some(c => c.id === S.me)) S.me = (S.cast.find(c => c.cpu === false) || S.cast[0]).id;   // this device's player: the first real one, if there is one
    if (!crew.schedule && SCH) { if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }); crew.schedule = SCH.build(Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length })); }
    /* on a phone the panel drops out of the way: the map is the news */
    S.cast.forEach(c => { c.unplaced = true; }); hostCmd({ cmd: 'free' });   // before the people are made, so the player's own screen hears it is waiting; and let go of anything still holding it
    setupPeople(); sendJoin(); fillMe(); follow = null; if (sheetOn()) { setSheet(0); resize(); } setMode('island'); const ps = people.filter(p => p.seen || p.home), xs = ps.map(p => (p.home || p).x), ys = ps.map(p => (p.home || p).y);
    trips = []; docks = []; moored = {}; opening = null; dropHost();
    /* NOBODY ON THE MAP YET (Tom, 2026-12-03: "when you begin, don't drop the players into their tribe yet ... the whole map would be blank ... fire off the animation and then everybody gets gathered at Monuriki and then from there you send everyone to their camps") */
    people.forEach(p => { if (p.cast) { p.away = true; p.hold = true; p.route = null; } });
    void xs; void ys; fitAll();
    if (!S.rules.plans1) { S.rules.plans1 = 1; const have = S.rules.startItems || []; if (!have.includes('plans')) S.rules.startItems = have.concat(['plans']); }   // a season set up before the shelter plans takes them at Begin too, once (Tom, 2026-12-13, 15:19: "Four slots, but I see no shelter plans": it was only done when Settings was opened)
    campWells(); campFlints(); const put = startItems();
    /* DAY ONE'S TREE MAIL (Tom, 2026-12-13, 13:38: "in your crate, you'll find the building plans for your shelter. As a group, you must decide on where the shelter goes"): written into each tribe's tree mail at Begin when the plans are in the starting gear. No scene plays (nobody is on the set yet); it is there in Talk, and in the journal once the journal keeps tree mail. */
    if ((S.rules.startItems || []).includes('plans')) { S.talk = S.talk || []; S.tribes.forEach((tr, ti) => { if (S.cast.some(c => c.tribe === ti)) S.talk.unshift({ t: Date.now(), kind: 'mail', to: tr.name, text: PLANS_MAIL }); }); }
    save(); say('The season has begun. Nobody is on the set yet: play The opening in Events to bring them in.' + (put ? ' ' + put + ' starting items are at the camps.' : ''));
  }
  /* RESET EVERYTHING (Tom, 2026-12-02: "i need a way to hard reset the game to total reset. mat and all everything to nothing ...
     makes me mad ending a game and pressing clear all and then looking and still seeing a bunch of crap everywhere"). Every
     placed thing, every fire, the palms and rocks, and on every player: what they carry, what they left lying, their mat and
     their backpack. The season ends. Kept: the season's setup (rules, cast, tribes, schedule), so the next one starts quick. */

  /* NIGHT SNAILS (Tom, 2026-12-11, 01:41 to 01:48: "different things come out at night"; "a type of ground ... a random spawn in for that type ...
     the game still would limit the frequency"; "certain types of bushes, certain types of ground, where the snails would naturally"; not "way out
     in no man's land"). Each night TUNE.snail.perHead a player come out round each tribe's camp, one at a time through the night, each on a
     random tile of damp shaded ground (TUNE.snail.ground, beside TUNE.snail.shade: open ground right under a bush, a tree or bamboo) between band tiles of the camp's
     beach. They lie there to be picked up, one by one; at dawn those left crawl away. */
  function snailTick(now) {
    const S = crew.season, SN = window.SURVIVOR_CATALOG.TUNE.snail; if (!S || !S.begun || !SN || !(SN.perHead > 0) || !G || !G.islandBeach || !G.islandGround) return;
    const I = SCH.island(S, now), dawn = SCH.islandDawn(S, now), st = crew.snailNight || (crew.snailNight = {}); let any = false;
    if (st.dawn !== dawn) { const n0 = crew.ground.length; crew.ground = crew.ground.filter(g => !g.snail); any = crew.ground.length !== n0; crew.snailNight = { dawn, n: {} }; }   // a new day: those left have gone
    if (I.night) { const N = crew.snailNight, frac = Math.min(1, 1 - I.next / (I.nightHours * 3600000));
      S.tribes.forEach((tr, ti) => { const players = S.cast.filter(c => c.tribe === ti).length; if (!players) return; const quota = Math.round(SN.perHead * players), due = Math.min(quota, Math.ceil(quota * frac)), k = tr.name;
        const b = G.islandBeach(tr.camp); if (!b) return;
        for (let tries = 0; (N.n[k] || 0) < due && tries < 40; tries++) { const r = SN.band[0] + Math.random() * (SN.band[1] - SN.band[0]), a = Math.random() * 6.2832, x = Math.round(b.x + Math.cos(a) * r), y = Math.round(b.y + Math.sin(a) * r);
          const shaded = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => SN.shade.includes(G.islandGround(x + i, y + j)));
          if (!SN.ground.includes(G.islandGround(x, y)) || !shaded || thingAt('world', x, y) || crew.ground.some(g => g.map === 'world' && g.x === x && g.y === y)) continue;
          crew.ground.push({ map: 'world', x, y, item: 'snail', by: 'ISLAND', snail: k }); N.n[k] = (N.n[k] || 0) + 1; any = true; } }); }
    if (any) save();
    crabTick(now, S, I);
  }
  /* SHORE CRABS (Tom, 2026-12-11, 03:28: "do the crabs, make that part of the build"; 03:31: "a net zero on the food supply. Even
     considering this being land"). The night snail's daytime twin: each day TUNE.crab.perHead a player come out round each tribe's camp,
     at low tide (TUNE.crab.tide game hours into the day, for TUNE.crab.stay hours), each on a sand tile right beside the water, between band tiles of the camp's beach. Picked up singly,
     cooked like a snail, a doer point. The tide takes those left. Net zero: they took the place of half the rock grubs. */
  const crabMemo = {};
  function crabSpots(camp, b, CB) {
    if (crabMemo[camp]) return crabMemo[camp]; const out = [], R = CB.band[1];
    for (let y = b.y - R; y <= b.y + R; y++) for (let x = b.x - R; x <= b.x + R; x++) { const d = Math.hypot(x - b.x, y - b.y); if (d < CB.band[0] || d > R || !CB.ground.includes(G.islandGround(x, y))) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => CB.shore.includes(String(G.islandGround(x + i, y + j)).split('~')[0]))) out.push([x, y]); }
    if (out.length) crabMemo[camp] = out; return out;   // (none found: the island not laid out yet on a busy machine; look again next time, never keep an empty list: the unreliable crab_test, 2026-12-14)
  }
  function crabTick(now, S, I) {
    const CB = window.SURVIVOR_CATALOG.TUNE.crab; if (!CB || !(CB.perHead > 0)) return; let any = false;
    const dawn = SCH.islandDawn(S, now), st = crew.crabDay || (crew.crabDay = {});
    const into = I.night ? -1 : I.day - I.next / 3600000, low = into >= CB.tide && into < CB.tide + CB.stay;   // game hours into the day; the low tide
    if (!low || st.dawn !== dawn) { const n0 = crew.ground.length; crew.ground = crew.ground.filter(g => !g.crab); any = crew.ground.length !== n0; if (st.dawn !== dawn) crew.crabDay = { dawn, n: {} }; }
    if (low) { const N = crew.crabDay, frac = 1;
      S.tribes.forEach((tr, ti) => { const players = S.cast.filter(c => c.tribe === ti).length; if (!players) return; const quota = Math.round(CB.perHead * players), due = Math.min(quota, Math.ceil(quota * frac)), k = tr.name;
        const b = G.islandBeach(tr.camp); if (!b) return;
        const spots = crabSpots(tr.camp, b, CB);   // the sand by the water within the band (worked out once a camp: a ring of random tries seldom lands on a thin beach)
        for (let tries = 0; (N.n[k] || 0) < due && tries < 40 && spots.length; tries++) { const [x, y] = spots[Math.floor(Math.random() * spots.length)];
          if (thingAt('world', x, y) || crew.ground.some(g => g.map === 'world' && g.x === x && g.y === y)) continue;
          crew.ground.push({ map: 'world', x, y, item: 'crab', by: 'ISLAND', crab: k }); N.n[k] = (N.n[k] || 0) + 1; any = true; } }); }
    if (any) save();
  }
  const { FEED_KEY, CATS3, scoreBox, fireTribe, scoreSources, SLEEP, onOwnMat, asleep, sitting, sleepTick, scoreTick, takeSplit, scoreView, OWN: SC_OWN, SHARED: SC_SHARED, DOER: SC_DOER } = window.SURVIVOR_SCORE;   // (crew_score.js, loaded before this file)
  const nice = v => (Math.round(v * 10) / 10).toFixed(1);
  /* THE SCORE TAB (Tom, 2026-12-11, 13:35 to 14:04: "The scoreboard gets built next"; "its own tab"; "the same three column system"; "Put score
     to the right of tribes"). Tribes with their totals; that tribe's players in order of score, each with its place ("At every split, there
     needs to be a rank"); then a breakdown: a tribe's totals by category, a category's players in order, or one player's own. Along the top:
     which split is shown (Now is the running one), Stretch or Season, and Split, the stopwatch button. Its numbers: crew_score.js. */
  const scv = { at: null, season: false, tribe: null, who: null, cat: null, arm: 0 };
  function renderScore() {
    const el = $('#tab-score'); if (!el) return; const S = crew.season; el.innerHTML = ''; el.classList.add('colmode');
    if (!S || !S.begun || !S.tribes || !S.tribes.length) { el.appendChild(make('p', 'hint', 'No season yet.')); return; }
    const L = crew.splits || []; if (scv.at != null && !L[scv.at]) scv.at = null;
    const V = scoreView(scv.at, scv.season), names = Object.keys(V.tribes), TN = k => (V.tribes[k] && V.tribes[k].name) || k;   // (a tribe is kept by its colour; its name is the label) if (scv.tribe && !names.includes(scv.tribe)) scv.tribe = null;   // the tribes as they were at that split (Tom, 2026-12-11, 16:03: a tribe a swap has ended keeps its scores) if (scv.who && !V.players[scv.who]) scv.who = null;
    const bar = make('div', 'scbar'), btn = (label, id, fn, off, cls) => { const b = make('button', 'btn quiet small' + (cls || ''), label); b.type = 'button'; b.id = id; b.disabled = !!off; b.addEventListener('click', () => { fn(); renderScore(); }); bar.appendChild(b); return b; };
    const pos = scv.at == null ? L.length : scv.at;                // where the view stands in the list; past its end is Now
    btn('‹', 'scprev', () => { scv.at = pos - 1; }, pos <= 0);
    bar.appendChild(Object.assign(make('b', 'sclabel', esc(scv.at == null ? 'Now' : L[scv.at].name)), { id: 'sclabel' }));
    btn('›', 'scnext', () => { scv.at = pos + 1 >= L.length ? null : pos + 1; }, scv.at == null);
    const sg = segOf([[false, 'Stretch'], [true, 'Season']], () => scv.season, v => { scv.season = v; renderScore(); }); sg.id = 'scmode'; bar.appendChild(sg);
    /* DELETE A SPLIT (Tom, 2026-12-11, 14:16: "Do that"): on a kept split, a cross; a tap turns it to OK? for 4 seconds, OK takes that split out.
       The counts are kept whole in every split, so the stretches on either side of it join by themselves. No names for hand splits. */
    if (scv.at != null) { const armed = scv.arm > Date.now(), at = scv.at; btn(armed ? 'OK?' : '\u2715', 'scdel', () => { if (armed) { crew.splits.splice(at, 1); scv.arm = 0; scv.at = at < crew.splits.length ? at : null; save(); } else { scv.arm = Date.now() + 4000; setTimeout(() => { if (scv.arm && scv.arm <= Date.now() + 50) { scv.arm = 0; if (tab === 'score') renderScore(); } }, 4100); } }, false, ' warn'); }
    else scv.arm = 0;
    /* POST A SPLIT (Tom, 2026-12-15, 07:25 to 07:26): a kept split can be posted: a page in every player's journal, SCORE: the tribes ranked,
       each with that split's own total, never what each thing gave. Not posted, it stays the host's. */
    if (scv.at != null) { const sp = L[scv.at]; if (sp.posted) { const armed = scv.parm > Date.now(); btn(armed ? 'OK?' : '📮✕', 'scunpost', () => { if (armed) { crew.posts = (crew.posts || []).filter(q => q.id !== 'post' + sp.t); sp.posted = false; scv.parm = 0; save(); say(sp.name + ': taken back from every journal.'); } else { scv.parm = Date.now() + 4000; setTimeout(() => renderScore(), 4100); } }); }   // TAKE IT BACK (Tom, 2026-12-15, 10:03)
      btn(sp.posted ? '📮 Posted' : '📮 Post', 'scpost', () => { const V0 = scoreView(scv.at, false), ranks = Object.keys(V0.tribes).map(k => ({ name: V0.tribes[k].name || k, total: Math.round(V0.tribes[k].total || 0) })).sort((a, b) => b.total - a.total);
      (crew.posts = crew.posts || []).push({ id: 'post' + sp.t, t: Date.now(), name: sp.name, ranks }); sp.posted = true; save(); say(sp.name + ': posted to every journal.'); }, !!sp.posted); }
    btn('⏱ Split', 'scsplit', () => { takeSplit('Split', 'hand'); scv.at = null; }, false, ' go');
    el.appendChild(bar);
    const grid = make('div', 'thirds score3'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3');
    const row = (col, html, v, on, fn, id) => { const b = make('button', 'c3b' + (on ? ' on' : ''), html + '<b class="n">' + nice(v) + '</b>'); b.type = 'button'; if (id) b.id = id; if (fn) b.addEventListener('click', () => { fn(); renderScore(); }); else b.classList.add('flat'); col.appendChild(b); return b; };
    const inT = w => !scv.tribe || V.players[w].tribe === scv.tribe, ranked = f => Object.keys(V.players).filter(inT).sort((a, b) => f(V.players[b]) - f(V.players[a]) || a.localeCompare(b));
    const sum = (k) => scv.tribe ? V.tribes[scv.tribe][k] : names.reduce((a, n) => a + V.tribes[n][k], 0);
    /* 1. the tribes */
    c1.appendChild(make('div', 'ch', 'Tribes'));
    row(c1, '<span>Everyone</span>', names.reduce((a, n) => a + V.tribes[n].total, 0), !scv.tribe, () => { scv.tribe = null; scv.who = null; scv.cat = null; }, 'sctall');
    names.forEach((n, ti) => { const now = S.tribes.find(t => 'c' + t.color === n || t.name === n), col = V.tribes[n].color != null ? V.tribes[n].color : now ? now.color : null; row(c1, '<i style="background:' + (col != null ? G.PAL[col] : '#8e8e93') + '"></i><span>' + esc(TN(n)) + '</span>', V.tribes[n].total, scv.tribe === n, () => { scv.tribe = n; scv.who = null; scv.cat = null; }, 'sct' + ti); });
    /* 2. its players, in order of score */
    c2.appendChild(make('div', 'ch', 'Players'));
    ranked(o => o.total).forEach((w, i) => row(c2, '<small class="rk">' + (i + 1) + '</small><span>' + esc(w) + '</span>', V.players[w].total, scv.who === w, () => { scv.who = scv.who === w ? null : w; scv.cat = null; }).setAttribute('data-scp', w));
    /* 3. the breakdown */
    const cat = k => CATS3.find(q => q[0] === k);
    if (scv.who) { const o = V.players[scv.who]; c3.appendChild(make('div', 'ch', esc(scv.who)));
      SC_OWN.forEach(k => { row(c3, '<span>' + cat(k)[1] + ' ' + cat(k)[2] + '</span>', o[k], k === 'doer' && scv.doer, k === 'doer' ? () => { scv.doer = !scv.doer; } : null).setAttribute('data-scc', k);
        if (k === 'doer' && scv.doer) SC_DOER.forEach(([j, word]) => { const b = row(c3, '<span>' + word + '</span>', (o.by || {})[j] || 0); b.classList.add('sub'); b.setAttribute('data-scd', j); }); });   // tap Doer: the same points by job (who fed the fire, who fished)
      if (o.tribe && V.tribes[o.tribe]) { c3.appendChild(make('div', 'ch', esc(TN(o.tribe)))); SC_SHARED.forEach(k => row(c3, '<span>' + cat(k)[1] + ' ' + cat(k)[2] + '</span>', V.tribes[o.tribe][k]).setAttribute('data-scc', k)); } }
    else if (scv.cat) { const k = scv.cat; c3.appendChild(make('div', 'ch', cat(k)[1] + ' ' + cat(k)[2]));
      row(c3, '<span>‹ ' + esc(scv.tribe ? TN(scv.tribe) : 'Everyone') + '</span>', sum(k), false, () => { scv.cat = null; }, 'sccatback');
      if (SC_SHARED.includes(k)) names.filter(n => !scv.tribe || n === scv.tribe).sort((a, b) => V.tribes[b][k] - V.tribes[a][k]).forEach((n, i) => row(c3, '<small class="rk">' + (i + 1) + '</small><span>' + esc(TN(n)) + '</span>', V.tribes[n][k]));   // a fire and what is built are the tribe's, not one player's
      else ranked(o => o[k]).forEach((w, i) => row(c3, '<small class="rk">' + (i + 1) + '</small><span>' + esc(w) + '</span>', V.players[w][k]).setAttribute('data-sccp', w)); }
    else { c3.appendChild(make('div', 'ch', esc(scv.tribe ? TN(scv.tribe) : 'Everyone')));
      CATS3.forEach(([k, ic, word]) => row(c3, '<span>' + ic + ' ' + word + '</span>', sum(k), false, () => { scv.cat = k; }).setAttribute('data-scc', k)); }
    [c1, c2, c3].forEach((c, i) => { framed(c, 'score3:' + i); grid.appendChild(c); }); el.appendChild(grid);
  }
  /* CLEAR BOARD (Tom, 2026-12-03: "clearing a board would only make sense to me if ... something gets so messed up. You just need to
     reset the whole board back to zero, but you don't want to end the season or send everyone out ... And you don't want to have
     to do it manually by tapping each item and pressing delete"; "I think it would just reset everything to 0"). Every placed and
     hidden thing, every fire, palm and rock, what lies about, every mat and backpack, and the scores go back to zero. The season,
     the cast, the tribes and where everyone stands carry on, and nothing is deleted from the device. Ending a season is the other
     thing: it freezes everything where it is. */
  function resetAll() {
    try { localStorage.removeItem('survivor-host-save-v1'); } catch (e) { /* fine */ }   // the host's own body starts clean too: no backpack left lying from the last game (Tom, 2026-12-12)
    crew.splits = []; crew.posts = [];                             // the scores go back to zero, so their splits go too (and the posted pages)
    crew.things = crew.things.filter(c => c.fixed); crew.palms = {}; crew.pines = {}; crew.rocks = {}; crew.bamboo = {}; crew.sticks = {}; crew.stones = {}; crew.vau = {}; crew.shoals = {}; crew.weather = { rain: [] };   // the wells Begin put at the camps are part of the set, not of the board: they stay
    const S = crew.season; if (S) S.packs = {};
    crew.ground = []; crew.mats = {}; crew.packs = {};
    /* THE COMPUTER PLAYERS' PACKS TOO (Tom, 2026-12-09: "Clearing the board should be clearing the flint rock"). A flint rock one of them had
       picked up stayed in its pack through Clear board, with the pole, net and twine it had made; and its mat was still counted as laid. */
    if (S) (S.cast || []).forEach(c => { if (c.bot) { c.bot.pack = {}; delete c.bot.matAt; delete c.bot.torches; } });
    people.forEach(p => { p.tools = {}; });
    crew.flints = {};                                             // CLEAR BOARD CLEARS THE FLINT ROCKS (Tom, 2026-12-10, 11:15: "the flint rock should clear when the board clears. And it should be hidden in a new random spot at the beginning of the season"; till now Clear board laid a fresh one). None turns up again until a season begins (campFlints, at Begin)
    scoreBox.feed.length = 0; scoreBox.seen = {}; try { localStorage.removeItem(FEED_KEY); } catch (e) { /* fine */ }
    people.forEach(p => { p.matAt = null; p.packAt = null; p.has = []; delete p.torch; });
    sel = null; save(); made.clear(); cache.clear();
    if (chan) chan.postMessage({ t: 'reset', crew });
    renderCard(); renderPanel(); say('The board is clear. The season carries on.');
  }

  let resetting = false;
  /* NOTHING TO RESET (Tom, 2026-12-03: "if the game is already reset, the reset everything button should just be grayed out") */
  const isClean = () => { const S = crew.season; return !crew.things.some(c => !c.fixed) && !(crew.ground || []).some(g => g.item !== 'flintrock') && !Object.keys(crew.mats || {}).length && !Object.keys(crew.packs || {}).length && !(S && Object.keys(S.packs || {}).length) && !scoreBox.feed.length && !Object.keys(crew.palms || {}).length && !Object.keys(crew.rocks || {}).length; };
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
    /* 1. SHOT IN THE DARK, GOOD UNTIL (Tom, 2026-12-15, 15:59 to 16:12): the Rules section is gone; this is all that was left of it that
       changes play. Fire-making is the host's call at the final four; the planner's switches became the schedule builder. */
    el.appendChild(make('h2', '', num(1) + 'Shot in the Dark'));
    { const rc = make('div', 'card'); rc.id = 'set-shot'; const sg = segOf(SHOT_UNTIL, () => shotUntil(), v => { S.shotUntil = v; save(); }); sg.id = 'shotuntil'; sg.style.flexWrap = 'wrap'; rc.appendChild(sg);   /* the buttons alone: the label was squeezed behind them (2026-12-15) */ el.appendChild(rc); }
    /* 2. THE SCHEDULE lays itself out (Tom: Print it again, "Yes", take it out). It is built the moment there is none, and again
       whenever the days, the hours, the head count or a rule it hangs on changes. While a season runs the days are fixed. */
    if (SCH) {
      el.appendChild(make('h2', '', num(2) + 'Schedule'));
      const sc = make('div', 'card'); sc.id = 'set-sched';
      /* A SEASON SET UP BEFORE 2026-12-11 TAKES THE NEW DEFAULTS, ONCE (Tom, 2026-12-11, 11:17: "the default days for the season ... are still in the
         settings"): its Days was the old default of 3, and "Tribes start with" was Nothing. Only while it has not begun, and only if they were
         still at the old defaults; what the host changes after that is kept. */
      if (!S.begun && S.rules.dflt !== 3) { S.rules.dflt = 3;   /* (3: the first pass, 2, only replaced a Days of exactly 3 and a start of exactly Nothing, and missed Tom's phone: "the flint is not starting by default ... And the default wasn't set to 26. I had to set that myself", 16:08. Once, and whatever was stored: Days 26, and the pot, the machete and the flint added to what the tribes start with.) */
        const want = window.SURVIVOR_CATALOG.TUNE.start.items, have = S.rules.startItems || []; S.rules.startItems = have.concat(want.filter(k => !have.includes(k)));
        if (crew.schedule && crew.schedule.set && crew.schedule.set.days !== SCH.DEFAULTS.days) { crew.schedule.set.days = SCH.DEFAULTS.days; setup = null; crew.schedule = SCH.build(Object.assign({}, crew.schedule.set)); } quiet(); }
      if (!S.begun && !S.rules.plans1) { S.rules.plans1 = 1; const have = S.rules.startItems || []; if (!have.includes('plans')) S.rules.startItems = have.concat(['plans']); quiet(); }   // a season set up before the shelter plans (2026-12-13) takes them, once: without them a tribe has no way to a shelter
      if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }, crew.schedule ? crew.schedule.set : {});
      const lay = () => { Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length }); delete setup.basic; crew.schedule = SCH.build(setup); openEv = null; quiet(); };
      if (!crew.schedule || (!S.begun && !crew.schedule.edited && (crew.schedule.set.players !== S.cast.length || crew.schedule.days.some(d => d.events.length)))) lay();   // none yet, the cast changed, or an old one with a timetable is still stored
      /* DAYS, AND NOTHING ELSE (Tom, 2026-12-05: "I don't need presets"; "why do you have hours? Hours for what?"; and of the
         line that summed the season up: "I literally said, stop putting so many stupid descriptions everywhere"). */
      if (!S.begun) sc.appendChild(line('Days', stepper(() => setup.days, v => { setup.days = v; const old = crew.schedule; lay(); if (old && old.edited) { old.days.forEach(d => { const n = crew.schedule.days.find(q => q.n === d.n); if (n) n.events = d.events; }); crew.schedule.edited = true; save(); } }, 1, 39)));   // (2026-12-15 cross-check: what was put on the days by the builder stays when Days changes)
      else { const d = make('b', '', String(crew.schedule.days.length)); d.id = 'scheddays'; sc.appendChild(line('Days', d)); }
      /* THE ISLAND CLOCK (Tom, 2026-12-03: "let's go seven and five"; "we should be able to shorten the day and night cycle no matter
         what"; the host turning it by hand or the clock doing it, "The scoring should just adapt"). Hours of each, and which it is now:
         pressing the other turns it now. Its own card, under the Schedule heading: the Schedule box is Days and nothing else
         (Tom, 2026-12-05). */
      { const ob = make('button', 'btn', '📅 Build the schedule'); ob.type = 'button'; ob.id = 'schedbuild'; ob.style.marginTop = '10px'; ob.style.width = '100%'; ob.addEventListener('click', () => schedBuilder(true)); sc.appendChild(ob); }
      el.appendChild(sc); const ck = make('div', 'card'); ck.id = 'set-clock'; ck.style.marginTop = '12px';
      const CK = S.clock || (S.clock = {}), hrs = k => CK[k] != null ? CK[k] : SCH.ISLAND[k];
      const dh = stepper(() => hrs('day'), v => { CK.day = v; quiet(); }, 1, 12); dh.id = 'clockday'; ck.appendChild(line('Day hours', dh));
      const nh = stepper(() => hrs('night'), v => { CK.night = v; quiet(); }, 1, 12); nh.id = 'clocknight'; ck.appendChild(line('Night hours', nh));
      /* THE GAME DAY: how many real hours one of the season's days lasts (the slinky). Set before the season begins; the pages read it as they open. */
      { const gd = make('input', 'camp'); gd.type = 'number'; gd.min = '1'; gd.max = '336'; gd.step = '1'; gd.id = 'gameday'; gd.value = CK.gameDay > 0 ? CK.gameDay : 24; gd.disabled = !!S.begun; gd.style.width = '5em';
        gd.addEventListener('change', () => { const v = Math.max(1, Math.min(336, Math.round(+gd.value || 24))); if (v === 24) delete CK.gameDay; else CK.gameDay = v; save(); location.reload(); }); ck.appendChild(line('A game day, real hours', gd)); }
      /* (Day and Night are on the Events tab, under Weather, and not here any more: Tom, 2026-12-11, 07:49 and 11:17) */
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
          items.forEach(([id, name]) => { const on = have.includes(id), c = make('button', 'tile' + (on ? ' on' : '')); c.type = 'button'; c.setAttribute('data-start', id); c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.appendChild(PAINT().icon(id)); c.appendChild(make('span', '', esc(name))); c.addEventListener('click', () => { tabsAt = fl.scrollLeft; tgl(id); }); row.appendChild(c); }); grid.appendChild(row); });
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
    /* ONE SMALL ROW THAT NEVER CHANGES SIZE (Tom, 2026-12-11: "That's too big ... I want it a lot smaller to match the one that's on top. And I
       don't want it to change sizes"; "Equal spacing fixed. No growing buttons."). Three fixed slots, equal: Begin or End the season; Demo;
       Clear board. One that does not apply is greyed out in its place. End asks OK? in place, as Clear board does. */
    const foot = make('div', 'setfoot'), r = clearRow(), z = r.firstChild;
    const one = S.begun ? make('button', 'btn warn', ending ? 'OK?' : 'End season') : make('button', 'btn', 'Begin'); one.type = 'button'; one.id = S.begun ? 'endseason' : 'begin';
    if (S.begun) one.addEventListener('click', () => { if (ending) endSeason(); else { ending = true; renderPanel(); setTimeout(() => { if (ending) { ending = false; renderPanel(); } }, 4100); } });
    else { one.disabled = !S.cast.length; one.addEventListener('click', begin); }
    /* A DEMO SEASON (Tom, 2026-12-11, 05:50: "just like a dungeon master tool"): every tribe filled with computer players, begun, everyone at
       camp, so any event can be shown at once, in any order */
    const dm = make('button', 'btn quiet', 'Demo'); dm.type = 'button'; dm.id = 'demo'; dm.disabled = !!S.begun; dm.addEventListener('click', demoSeason);
    r.insertBefore(dm, z); r.insertBefore(one, dm);
    [...r.children].forEach(c => { c.style.cssText = 'min-width:0;width:auto;height:32px;min-height:32px;box-sizing:border-box;padding:0 4px;font-size:13px;letter-spacing:0;white-space:nowrap;overflow:hidden;line-height:1'; });
    r.style.cssText = 'display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:8px;margin:0'; foot.appendChild(r);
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
            { const r = make('div', 'dial'); r.setAttribute('data-sched', c.sched || ''); r.appendChild(make('span', 'grow', 'Schedule')); const sg = segOf(SEA.SCHEDS.concat([window.SURVIVOR_CATALOG.BOTS.always]), () => c.sched, v => { c.sched = v; quiet(); });   /* ALWAYS, a fourth choice (Tom, 2026-12-11: "you could just plop one player in there and have them always on") */ sg.classList.add('schedseg'); r.appendChild(sg); grid.appendChild(make('div', 'dsep')); grid.appendChild(r); }   // ITS HOURS (Tom, 2026-12-07: "rolled at random ... and changeable")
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
            if (S.begun && juryOn() && !c.jury && !c.out) { const jb = make('button', 'btn small quiet', '⛵ To the jury'); jb.type = 'button'; jb.setAttribute('data-tojury', c.name); jb.addEventListener('click', () => { openPlayer = null; toJuryOf(c); }); acts.appendChild(jb); }   // removed after the merge: the jury, or gone (2026-12-15, 06:34)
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
  /* THE SCHEDULE BUILDER (Tom, 2026-12-15, 16:12): its own full window, opened from Settings, "separate, but together": it writes the
     same crew.schedule the rest of the page reads. Two halves: the events down one side, the days down the other. Tap an event, then
     tap a day to put it there (C: tap, not drag, on a phone). Tap one on a day to pick it up: tap another day to move it, or Remove.
     It opens on the season's days as they are (days only by default, 2026-12-05: nothing is filled in for him). */
  let sbArm = null, sbPick = null;
  function schedBuilder(open) {
    let box = document.getElementById('schedb');
    if (open === false) { if (box) box.remove(); sbArm = sbPick = null; renderPanel(); return; }
    if (!box && !open) return;
    if (!crew.schedule && SCH) { crew.schedule = SCH.build(Object.assign({}, SCH.DEFAULTS, { start: today(), players: crew.season.cast.length })); save(); }
    const s = crew.schedule; if (!s) return;
    if (!box) { box = make('div', ''); box.id = 'schedb'; box.style.cssText = 'position:fixed;inset:0;z-index:60;background:var(--bg, #f4f1ea);display:flex;flex-direction:column;font:15px system-ui,sans-serif;padding:calc(env(safe-area-inset-top) * 1.25) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';   /* clear of the phone's clock and home bar (2026-12-15) */ document.body.appendChild(box); }
    box.innerHTML = '';
    const head = make('div', ''); head.style.cssText = 'display:flex;align-items:center;gap:10px;padding:12px 12px 8px;border-bottom:1px solid #0002';
    const x = make('button', 'btn small quiet', '✕'); x.type = 'button'; x.id = 'sbclose'; x.addEventListener('click', () => schedBuilder(false)); head.appendChild(x);
    const t = make('b', '', 'Schedule'); t.style.flex = '1'; head.appendChild(t);
    if (sbPick) { const rm = make('button', 'btn small warn', 'Remove'); rm.type = 'button'; rm.id = 'sbremove'; rm.addEventListener('click', () => { const d = s.days.find(q => q.events.some(e => e.id === sbPick)); if (d) d.events = d.events.filter(e => e.id !== sbPick); sbPick = null; s.edited = true; save(); schedBuilder(); }); head.appendChild(rm); }
    box.appendChild(head);
    const body = make('div', ''); body.style.cssText = 'flex:1;display:flex;min-height:0'; box.appendChild(body);
    const col = w => { const c = make('div', ''); c.style.cssText = 'overflow-y:auto;padding:8px;' + w; body.appendChild(c); return c; };
    const left = col('width:42%;border-right:1px solid #0002'), right = col('flex:1');
    const count = {}; s.days.forEach(d => d.events.forEach(e => { count[e.kind] = (count[e.kind] || 0) + 1; }));
    SCH.KINDS.filter(K => K.id !== 'other').concat([SCH.kind('other')]).forEach(K => { const b = make('button', 'pick' + (sbArm === K.id ? ' on' : ''), esc(K.name) + (count[K.id] ? ' <small>×' + count[K.id] + '</small>' : '')); b.type = 'button'; b.setAttribute('data-sbkind', K.id); b.style.cssText = 'display:block;width:100%;text-align:left;margin:0 0 6px;white-space:normal;height:auto;line-height:1.25;padding-top:8px;padding-bottom:8px';
      b.addEventListener('click', () => { sbArm = sbArm === K.id ? null : K.id; sbPick = null; schedBuilder(); }); left.appendChild(b); });
    s.days.forEach(d => { const row = make('div', ''); row.setAttribute('data-sbday', d.n); row.style.cssText = 'border:1px solid #0002;border-radius:10px;padding:8px;margin:0 0 6px;background:' + (sbArm || sbPick ? '#fff' : 'transparent');
      row.appendChild(make('div', 'hint', esc(SCH.dayName(s, d.n)))); const chips = make('div', 'chips');
      d.events.forEach(e => { const c = make('button', 'pick' + (sbPick === e.id ? ' on' : ''), esc(e.title || SCH.kind(e.kind).name)); c.type = 'button'; c.setAttribute('data-sbev', e.id);
        c.addEventListener('click', ev => { ev.stopPropagation(); sbPick = sbPick === e.id ? null : e.id; sbArm = null; schedBuilder(); }); chips.appendChild(c); });
      row.appendChild(chips);
      row.addEventListener('click', () => {
        if (sbArm) { const K = SCH.kind(sbArm), last = d.events[d.events.length - 1]; d.events.push({ id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), t: SCH.clock(last ? SCH.mins(last.t) + 30 : SCH.mins(s.set.from)), kind: K.id, title: K.name, see: K.see, round: 0 }); s.edited = true; save(); schedBuilder(); return; }
        if (sbPick) { const from = s.days.find(q => q.events.some(e => e.id === sbPick)); if (!from || from === d) return; const e = from.events.find(q => q.id === sbPick); from.events = from.events.filter(q => q !== e); d.events.push(e); d.events.sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : 0); sbPick = null; s.edited = true; save(); schedBuilder(); }
      });
      right.appendChild(row); });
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
  function pickThing(id) { sel = { thing: id }; if (admin) openMenu(false); tab = 'place'; itemCat = 'In play'; itemSel = id; giveTo = null; giveFor = false; if (document.body.classList.contains('shut') || sheet === 0) setSheet(1); $('#card').hidden = true; renderPanel(); }
  function renderCard() {
    if (!cardHost && G && sel && sel.thing && thing(sel.thing)) { $('#card').hidden = true; return; }
    const card = cardHost || $('#card');
    if (!G || !sel) { card.hidden = true; return; }
    card.innerHTML = ''; card.hidden = false;
    if (!cardHost) { const x = make('button', 'x', '&times;'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { sel = null; renderCard(); renderPanel(); }); card.appendChild(x); }
    if (sel.who && person(sel.who) && person(sel.who).cast && !sel.mat && !sel.pack) { const p = person(sel.who); sel = null; card.hidden = true; return openCardIn(p); }   // ONE PLAYER CARD (Tom, 2026-12-03: "I don't want a redundant card"): it is the one in their tribe's column
    if (sel.look) { card.appendChild(make('h3', '', esc(sel.look.title))); card.appendChild(make('p', '', esc(sel.look.a))); card.appendChild(make('p', '', esc(sel.look.b))); return; }   // a shoal, a tree or a plant: to read, no buttons
    if (sel.ground) {                                            // a thing a player left lying
      const [gx, gy, item, who] = sel.ground;
      /* NAMED BY THE GAME'S OWN WORD when the host's catalogue has none (Tom, 2026-12-07, a bug: the camp's flint rock showed as "Nothing on
         the ground", and "ISLAND left it here"). What the island lays itself says so. */
      const word = HOLDS.some(q => q[0] === item) ? typeName({ type: item }) : ((TAB('WORD'))[item] || item).toLowerCase();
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
    const state = { holds: h0.type || '', preset: h0.kind || '', name: h0.name || '', text: h0.text || '', key: h0.key || '', need: c ? c.need || 3 : 3, lock: Object.assign({}, (c && c.lock) || {}), glint: c && c.glint === false ? '0' : '1' };
    if (c && isBuilt(c.kind)) {                                  // something the players built: what it is and how it stands
      card.appendChild(make('h3', '', esc(cap(kindName(c.kind)))));
      const pl = make('p', 'tag', esc(builtLine(c))); pl.id = 'builtline'; pl.style.cssText = 'display:block;white-space:normal;margin:0 0 8px'; card.appendChild(pl);
      if (c.by) card.appendChild(make('p', 'hint', 'Started by ' + esc(c.by)));
      /* INSIDE THE HUT (Tom, 2026-12-11: the hut is a room; the host sees in): its floor, each mat where it lies, a red dot where somebody is on theirs */
      { const HR = window.SURVIVOR_HUTROOM, r = c.of ? thing(c.of) || c : c; if (HR && r.kind === 'shelter' && r.walls) { const T = [r].concat(crew.things.filter(q => q.of === r.id)), onT = m => !!m && T.some(t => t.x === m.x && t.y === m.y), PO = crew.pillowOn || {};
          const list = HR.inHut(crew, r.id).map(w => { const e = HR.all(crew)[w], p = people.find(q => q.who === w || q.gameName === w); return { who: p ? p.who : w, x: e.x, y: e.y, d: e.d, pillow: (PO[w] || {}).item || null, here: !!p && p.seen && onT(p) && (!p.real || (p.matAt && p.x === p.matAt.x && p.y === p.matAt.y)) }; });
          const inNow = people.filter(p => p.cast && p.seen && !p.away && (p.map || 'world') === 'world' && onT(p)).map(p => p.who);
          const pic = PAINT().room(HR.W(), HR.H(), HR.door(), list); pic.id = 'hutroom'; pic.style.cssText = 'display:block;width:100%;max-width:300px;image-rendering:pixelated;border-radius:4px;margin:0 0 6px'; card.appendChild(pic);
          const ln = make('p', 'hint', list.length + ' of ' + window.SURVIVOR_CATALOG.TUNE.hut.beds + ' mats' + (inNow.length ? '. Inside: ' + esc(inNow.join(', ')) : '')); ln.id = 'hutline'; card.appendChild(ln); } }
      const row = make('div', 'row'); row.style.gap = '8px';
      const mv = make('button', 'btn small quiet', 'Move'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); say('Tap where it goes.'); }); row.appendChild(mv);
      const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.id = 'builtremove'; rm.addEventListener('click', () => { const root = c.of ? thing(c.of) || c : c; if (root.kind === 'shelter' && root.walls) hutSpill(root);   /* whatever is inside lands outside first */ crew.things = crew.things.filter(q => q !== root && q.of !== root.id && q !== c); sel = null; save(); renderCard(); renderPanel(); }); row.appendChild(rm);
      card.appendChild(row); return;
    }
    if (c && isBox(c.kind)) {                                    // a container: what is in it, and the host's hand on it
      const B = BX(), sl = B ? B.slots(c) : [], capN = B ? B.cap(c) : [1, 1], D = (TAB('BOXES'))[c.kind] || {};
      card.appendChild(make('h3', '', esc(cap(kindName(c.kind))) + ' <span class="tag">' + sl.length + ' of ' + capN[0] + (capN[0] === 1 ? ' slot' : ' slots') + '</span>'));
      const list = make('div', 'boxlist'); list.id = 'boxlist';
      sl.forEach(q => { const r = make('div', 'row'); r.appendChild(PAINT().icon(q[0])); r.appendChild(make('span', 'grow', esc(itemName(q[0])) + ' <b>' + q[1] + '</b>'));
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
      const now = Date.now(), SF = G.survivorFire, FR = TAB('FIRE'), lvl = SF ? SF.level(c, now) : (c.until > now ? 2 : 0), lit = lvl > 0, hrs = lit ? (c.until - now) / 3600000 : 0;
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
        c.holds = holdOf(state); c.need = state.need; if (c.map === 'dive') c.glint = state.glint !== '0'; if (state.lock && Object.keys(state.lock).length) c.lock = Object.assign({}, state.lock); else delete c.lock;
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
    const PM = TAB('PALM'), pm = crew.palms || {}; let nuts = 0, fronds = 0, bare = 0, leaves = 0, canes = 0, sticks = 0;
    L.palms.forEach(q => { const k = q[0] + ',' + q[1], o = pm[k] || [0, 0], f = frondsOf(k, now); fronds += f; if (f < 1) bare++; else nuts += PM.each - GROW(o[0], o[1], PM.each, palmGapsAt(q[0], q[1], PM), now)[0]; });
    L.pines.forEach(q => { leaves += leavesOf(q[0] + ',' + q[1], now); }); L.canes.forEach(q => { canes += canesAt(q[0] + ',' + q[1], now).left; }); L.trees.forEach(q => { sticks += stickN(q); });
    return { nuts, fronds, bare, leaves, canes, sticks, palms: L.palms.length, pines: L.pines.length, stands: L.canes.length }; }
  setTimeout(() => { if (window.CREWVIEW) window.CREWVIEW.events2 = { jourSend: (n, g) => jourSend(n, g), evCall: (K, t) => evCall(K, t), evAdd, bringIn: K => bringIn(K), homeOrBack: (ps, how, l) => homeOrBack(ps, how, l), awayDest: p => awayDest(p), trips: () => trips, jour: () => crew.jour };   /* (tests: events always close, 2026-12-13) */ }, 0);
  window.CREWVIEW = { powerPlay(by, name, on) { /* tests: a player's answer to the prompt */ playPower(by, name, on); }, powersOf(n) { const p = people.find(q => q.who === n); return powersOf(p).map(q => ({ name: q.name, pw: q.pw })); }, tcx() { return tc ? { immune: tc.immune || [], none: tc.none || {}, extra: tc.extra || {}, played: tc.played || [], sitd: tc.sitd || null, sitdSeen: tc.sitdSeen || {}, at: boothN(), blocked: tc.blocked || {}, neck: neckOf(), votes: tc.votes.map(v => [v.by, v.for]), win: tc.win || null, order: tc.order ? tc.order.all.map(v => [v.for, !!v.dnc]) : null, out: tc.order ? tc.order.out : null } : null; }, sitdTake(n) { sitdTake(n); }, noShowOf(n) { /* tests: a no-show's state */ const p = people.find(q => q.who === n); return { away: !!(p && p.away), noshow: noShow(n), unlit: unlitHere().map(o => o.p.who) }; }, lightNow() { /* tests: the host's word at the fire-lighting ceremony, at once */ crew.lightOn = Date.now(); save(); if (gath) gath.list.forEach(o => { if (!o.p.real && !litNow(o.p) && o.mark) torchAndSit(o, TSET(), gath.snap); }); return true; }, G: () => G, showSpot: (m, x, y) => showSpot(m, x, y), areaOf: who => { const p = person(who); return p ? areaOf(p) : null; }, fireRace: () => crew.fireRace, fireIn: (w, f, d) => fireIn(w, f, d), auction: () => crew.auction, auctionBid: (w, a) => auctionBid(w, a), jury: () => ({ all: jurors().map(p => p.who), away: juryAway().map(p => p.who), trip: jurors().map(p => !!tripOf(p)) }), findPath: (a, to) => findPath(a, to), hgOpen: (x, y) => [HG && HG.islandGround(x, y), HG && HG.SOLID.has(HG.islandGround(x, y)), learned.has(pk(x, y)), hgBlocked(x, y)], hostTake(k) { /* tests: the host's Take on the first of a kind in play (Items, In play) */ const e = inPlay().find(q => q.item === k); if (!e) return false; const w = e.where.find(q => q.at !== 'host'); if (!w || !playOut(e, w)) return false; hostKeep(e.item, e.name, e.find); save(); return true; }, inPlayOf(k) { const e = inPlay().find(q => q.item === k); return e ? e.where.map(w => w.at + (w.who ? ':' + w.who : '')) : []; }, pickThing: id => pickThing(id), tripsNow: () => trips.map(g => ({ name: g.name, phase: g.phase, n: g.list.length, field: !!g.playField, perch: !!g.playPerch, event: g.event || null })), snailTick(t) { snailTick(t == null ? Date.now() : t); }, simRun, simStock, rain(on) { if (on !== undefined) setRain(on); return raining(); }, storm(on) { if (on !== undefined) setStorm(on); return storming(); }, brk() { return breakHit(); }, botBedOf(n) { /* tests: where this computer player would lay its mat going to bed, given one at home */ const p = people.find(q => q.who === n); if (!p) return null; const B = p.cast.bot || (p.cast.bot = { v: 1, t: Date.now(), fed: 0 }); B.matAt = B.matAt || { map: 'world', x: p.home.x, y: p.home.y + 3 }; const t = window.SURVIVOR_BOTS.bedFree(p); return t ? [t.x, t.y, 'mat'] : null; }, tags() { return drawnTags; }, eventsMissing, scoreSources() { /* tests: what is earning points now */ return scoreSources().map(q => ({ key: q.key, tribe: q.tribe ? q.tribe.name : null, cat: q.cat, v: q.v, rate: q.rate, lvl: q.lvl, fires: q.fires })); }, lookOf(n) { /* tests: the record a person is drawn from on this map (the views match) */ const p = person(n); if (!p) return null; const l = lookOf(p); return { hand: l.hand, side: l.side, swing: l.swing, swingDir: l.swingDir, boat: l.boat, crouch: !!p.crouch, style: l.style && l.style.id }; }, castSent() { return lastCast; }, tables() { /* tests: the host page's own tables from the catalogue */ return { CATS, HOLDS, SLEEP, BOTS, BRAIN, EATS, BOT_CARRY, KINDS, CAMP, BOXK, BUILT, WELLS, STAND, PLACES, TRIPS, PRIZE_BOXES: BOXES, BOATS: { RIDE, WALKIN, BOARD_GAP, OUT_GAP, SHORE_FAR, BOAT_MIN, OPEN_SAIL, OPEN_IN, FILM1, FILM2 }, GRACE }; }, standOf(n) { /* tests: where a player stands */ return standOf(person(n)); }, setStandOf(n, k) { setStand(person(n), k); renderPanel(); }, setLeaveOf(n, on) { setLeave(person(n), on); }, movePlayerHome(n) { /* tests: Move, by hand, one player home, at once */ return !!makeTrip([person(n)], 'camp', true, n); }, showTile(x, y, z) { /* tests: the map flown in close on a tile of the island */ setMode('island'); const q = wpx('world', x, y); flyTo(q[0] + 8, q[1] + 8, z || 5); }, poseOf(n) { /* tests: the pose record sent on to everyone else's screen */ const p = person(n); return p ? poseOf(p) : null; }, thereAny() { /* tests: is any moved group standing where it was sent */ return trips.some(t => t.phase === 'there'); }, closeOn(n, z) { /* tests: the map flown in close on someone */ const p = person(n); if (p && p.seen) { follow = p.who; flyTo(p.px + 8, p.py + 8, z || 5); } return !!p; }, openGround(g) { /* tests: the card a tap on a thing lying on the ground opens */ sel = { ground: [g.x, g.y, g.item, g.by] }; renderCard(); return document.querySelector('#card') ? document.querySelector('#card').textContent : null; }, tripGo(name, how) { /* tests: what Events' Send home or Let them roam does to the group at that place */ const g = trips.find(t => t.name.includes(name) && t.phase === 'there'); if (!g) return false; if (how === 'roam') tripRoam(g); else tripHome(g); renderPanel(); return true; }, sleeper(n, on) { /* tests: this device's player (as the seat does it), who has left the game lying on their own mat (on false: a step off it) */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c); p.seen = true; p.x = p.home.x; p.y = p.home.y; p.matAt = { map: 'world', x: p.home.x, y: p.home.y }; if (on === false) p.x += 1; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real; }, sleepTick() { sleepTick(); }, sitter(n) { /* tests: this device's player, out of the game, in a chair of the camp's built where they stand */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c); p.seen = true; p.x = p.home.x + 2; p.y = p.home.y; crew.things.push({ id: 'tchair', map: 'world', x: p.x, y: p.y, kind: 'chair', holds: null, found: null }); p.chair = { map: 'world', x: p.x, y: p.y }; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real; }, benchPair(n, m) { /* tests: this device's player and a computer player that has logged off, side by side on a bench built where they stand */ const S = crew.season, c = S.cast.find(q => q.name === n); if (!c) return null; S.me = c.id; try { localStorage.setItem('survivor-seat', 'cast'); } catch (e) { /* fine */ } castPeople(); const p = people.find(q => q.cast === c), o = people.find(q => q.who === m); p.seen = o.seen = true; p.x = p.home.x + 2; p.y = p.home.y; o.x = p.x + 1; o.y = p.y; crew.things.push({ id: 'tbench', map: 'world', x: p.x, y: p.y, kind: 'bench', holds: null, found: null }, { id: 'tbenchr', of: 'tbench', map: 'world', x: o.x, y: o.y, kind: 'bench', holds: null, found: null }); p.chair = { map: 'world', x: p.x, y: p.y }; o.chair = { map: 'world', x: o.x, y: o.y }; o.cast.bot = o.cast.bot || { v: 1, t: Date.now(), fed: 0 }; { const d = new Date(), hr = d.getHours() + d.getMinutes() / 60; o.cast.sched = 'casual'; o.cast.shift = Math.round((hr - 3) * 60); }   /* its hours are over: it stays logged off */ o.cast.bot.off = { where: 'chair', x: o.x, y: o.y }; o.job = null; lastAlive[p.who] = Date.now() - GRACE - 1000; return !!p.real && sitting(p) && sitting(o); }, benchUp(m) { const o = people.find(q => q.who === m); o.chair = null; o.x += 3; }, botOff(n) { const p = people.find(q => q.who === n); return p ? { off: p.cast.bot && p.cast.bot.off || null, seen: !!p.seen, mat: p.cast.bot && p.cast.bot.matAt || null, job: p.job ? p.job.kind : null } : null; }, sitOf(n) { const p = people.find(q => q.who === n); return p && p.cast.sit ? { v: p.cast.sit.v, sitting: sitting(p) } : null; }, sleepOf(n) { const p = people.find(q => q.who === n); return p && p.cast.sleep ? { v: p.cast.sleep.v, asleep: asleep(p), why: { real: !!p.real, leave: !!onLeave(p), away: !!p.away, trip: !!tripOf(p), gone: Date.now() - (lastAlive[p.who] || 0) > GRACE, mat: onOwnMat(p), map: p.map } } : null; }, botsCfg: BOTS, botLand2(n) { const p = people.find(q => q.who === n), L = p && botLand(p); if (!L) return null; const c = nearestOf(p, L.canes, () => true), b = c ? nearest(c[0], c[1], (x, y) => walkable(x, y) && !(crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y), 3) : null; return { stones: L.stones.length, shore: L.shore.length, cane: c, beside: b ? [b.x, b.y] : null }; }, torchSpot(n) { const p = people.find(q => q.who === n); return p ? torchSpot(p) : null; }, frondsOf(k) { return frondsOf(k, Date.now()); }, botPalms(n) { const p = people.find(q => q.who === n), L = p && botLand(p); return L ? L.palms : []; }, botCook(n) { const p = people.find(q => q.who === n), pl = p && cookPlan(p, Date.now()); if (!pl) return false; if (p.job) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; } botCook(p, pl); return !!p.job; }, botPack(n) { const p = people.find(q => q.who === n); return p ? Object.assign({}, botPack(p.cast)) : null; }, botThirst(n) { const p = people.find(q => q.who === n), W = p && botThirst(p.cast); return W ? { v: W.v, lvl: lvlOfW(W.v), fed: W.fed, can: W.can } : null; }, brain: BRAIN, botScores(n) { const p = people.find(q => q.who === n); return p ? botScores(p, Date.now()).map(q => ({ kind: q.kind, need: q.need, score: q.score })) : null; }, botSpot(n) { const p = people.find(q => q.who === n); return p ? botSpot(p) : null; }, botPlace(n, id) { /* tests: where this computer player would start a build */ const p = people.find(q => q.who === n); return p ? botPlace(p, id) : null; }, botNext(n) { const p = people.find(q => q.who === n); return p ? botNext(p) : null; }, botWater(n, open) { /* tests: where this computer player would fish now (open: no shoal) */ const p = people.find(q => q.who === n); const W = p && window.SURVIVOR_BOTS.botWater(p, [p.x, p.y], open); return W ? { shore: W.shore, shoal: !!W.shoal, raft: !!W.raft, walk: W.shore ? walkable(W.shore[0], W.shore[1]) : null } : null; }, botDrop(n) { const p = people.find(q => q.who === n); if (p && p.job) { p.route = null; botDone(p); } }, botThink(n) { const p = people.find(q => q.who === n); if (!p) return null; if (p.job) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; botToolsBack(p); } p.route = null; botThink(p); return p.job ? p.job.kind : null; }, botRegard(n, names) { const p = people.find(q => q.who === n); return p ? botRegard(p, names) : null; }, botPick(n, names) { const p = people.find(q => q.who === n); return p ? botPick(p, names) : null; }, botJob(n) { const p = people.find(q => q.who === n); return p && p.job ? { kind: p.job.kind, stage: p.job.stage } : null; }, whereIs(n) { const p = people.find(q => q.who === n) || person(n); return p ? { x: p.x, y: p.y, home: p.home ? { x: p.home.x, y: p.home.y } : null, tribe: p.cast ? p.cast.tribe : null, seen: !!p.seen, away: !!p.away } : null; }, fillAll(plain) { /* tests: six on every tribe, as a season used to start (computer players; plain: players nobody plays yet) */ const S = crew.season; if (S && !S.begun && SEA) { S.tribes.forEach((t, ti) => { if (plain) { while (SEA.add(S, ti)); } else SEA.fill(S, ti); }); S.cast.forEach(c => { if (c.cpu) c.sched = 'always'; }); save(); renderPanel(); } },   /* (in the tests every computer player is on every hour, unless a test gives it a schedule) */ toolsOf(who) { /* tests: THE TOOLS GO HOME */ const p = people.find(q => q.who === who) || person('YOU'); return p ? { who: p.who, tools: p.tools || {}, tribe: (p.tribe || {}).name } : null; }, strip(name) { stripPlayer(name); }, gone(who) { const p = people.find(q => q.who === who) || person('YOU'); if (p) lastAlive[p.who] = Date.now() - GRACE - 1000; watchTools(); }, path(a, b) { /* tests: the walking path between two tiles */ const r = findPath(a, b); return r ? r.length : null; }, bots() { /* tests: what each computer player is doing */ return people.filter(isBot).map(p => ({ who: p.who, tribe: p.cast.tribe, job: p.job ? [p.job.kind, p.job.stage].join(' ') : null, belly: p.cast.bot ? stepOfV(botBelly(p.cast).v) : null, fed: p.cast.bot ? p.cast.bot.fed : 0, x: p.x, y: p.y, home: p.home, free: botFree(p), wait: Math.round(p.botWait || 0) })); }, botHurry(n) { /* tests: nobody waits before looking at the list */ people.forEach(p => { if (isBot(p)) p.botWait = Math.random() * (n || 30); }); }, botLand(i) { const p = people.find(q => isBot(q) && q.cast.tribe === i); const L = p && botLand(p); return L ? { palms: L.palms.length, trees: L.trees.length, rocks: L.rocks.length } : null; }, botMode(v) { crew.season.rules.bots = v; }, botHungry(h) { /* tests: every belly as if h hours had gone by */ crew.season.cast.forEach(c => { if (!c.bot) c.bot = { v: 0, t: Date.now(), fed: 0 }; c.bot.t -= h * 3600000; c.bot.next = 0; }); }, tellGame() { /* tests: tell the game who its player is, as picking a name does */ sendJoin(); }, torchCount() { /* tests: every torch that still counts, lying, standing or held */ return torchesInWorld(); }, sendAll() { sendAll(); }, conditionMet(n, name) { const p = person(n), h = p && (p.holds || []).find(q => q.find && q.find.name === name); if (h) conditionMet(p, { item: h.find.item, find: h.find }); }, neckOn(n) { neckOn(n); }, backToBooth(n) { backToBooth(n); }, seatHere(n) { /* tests: a stand-in for a player seated by their own game: their mark is where they sit */ const o = gath && gath.list.find(q => q.p.who === n); if (o) { o.p.seat = { x: o.p.x, y: o.p.y }; o.mark = { x: o.p.x, y: o.p.y, face: 'up' }; } return !!o; }, boothOf(n) { const o = gath && gath.list.find(q => q.p.who === n); return o && tc ? boothCmd(o) : null; }, hostVoted(n, d) { heardVoted(Object.assign({ by: n }, d)); }, revoteNow(names) { /* tests: a tie, straight to the revote */ carry = carryOf(tc); revote = names.slice(); tc = null; evGo(['Open the vote', 'vote']); renderPanel(); }, exileCrate() { const c = crew.things.find(t => t.exile && t.kind === 'crate'); return c ? { x: c.x, y: c.y, slots: c.slots } : null; }, gifts() { return crew.gifts || []; }, exileBackOf(n) { exileBack(person(n), 'camp'); }, tc() { /* tests: the vote as it stands */ return tc ? { round: tc.round, tied: tc.tied || null, votes: tc.votes.length, dead: tc.dead || null, safe: tc.safe || [], out: tc.order ? tc.order.out || null : null, how: tc.order ? tc.order.how || null : null, tie: tc.order ? tc.order.tie || null : null, voters: votersNow().map(o => o.p.who) } : null; }, voteAs(by, name) { /* tests: a vote written down without the walk to the booth */ castVote(by, name, null); }, stages() { return (G && G.SURVIVOR_STAGES) || null; }, tiles(x0, y0, x1, y1) { /* tests: the tiles of a box, and whether each can be walked */ const out = []; for (let y = y0; y <= y1; y++) { const r = []; for (let x = x0; x <= x1; x++) r.push([tileOf('world', x, y), walkable(x, y) ? 1 : 0]); out.push(r); } return out; }, journey() { /* tests: the box a trip is fitted to, and where it sits on the screen */ const b = journeyBox(); return { box: b, scr: b ? [b[0] * T * view.s + view.x, b[1] * T * view.s + view.y, (b[2] + 1) * T * view.s + view.x, (b[3] + 1) * T * view.s + view.y] : null, W, seen: seenH(), flying: !!fly, free: boardFree, room: ROOM, cast: people.filter(q => q.cast && q.seen && !q.away).map(q => [q.px * view.s + view.x, q.py * view.s + view.y]) }; }, torchesOut(n) { /* tests: what the host does by hand with Items, Torch, On the ground: a torch on n open squares inside each Tribal ring, by the way in */ (G.TRIBAL_SETS || []).forEach(S => { let k = 0; for (let r = 2; r < 9 && k < n; r++) for (let y = S.gateIn.y - r; y <= S.gateIn.y + r && k < n; y++) for (let x = S.gateIn.x - r; x <= S.gateIn.x + r && k < n; x++) { if (!S.inside(x, y) || S.at(x, y) !== 'Qd' || (crew.ground || []).some(g => g.x === x && g.y === y) || (Math.abs(x - S.gateIn.x) + Math.abs(y - S.gateIn.y)) % 2) continue; (crew.ground = crew.ground || []).push({ map: 'world', x, y, item: 'torch', by: 'HOST', crew: true }); k++; } }); save(); return (crew.ground || []).length; }, snuffWalk(n) { snuffWalk(n); }, labDbg() { return (labBox.dbg || []).map(l => [l.id, Math.round(l.x), Math.round(l.y), Math.round(l.size), l.at ? l.at.map(v => typeof v === 'number' ? Math.round(v) : v) : null]); }, labUI() { return labelUI; }, labels() { return Object.keys(labA).filter(k => labA[k] > 0); }, skipOpening(home) { if (opening) finishOpening(); if (home) { trips = trips.filter(g => !g.opening); dropHost(); moored = {}; people.forEach(p => { if (!p.cast) return; p.hold = false; p.away = false; p.spot = null; p.x = p.home.x; p.y = p.home.y; p.trail = []; snap(p); }); renderPanel(); } }, opening() { return opening ? { gap: opening.gap, hostFrom: opening.hostFrom, centre: opening.centre, sea: opening.sea, marks: opening.cast.map(p => p.mark), phase: opening.phase, t: opening.t, boats: opening.boats.map(b => ({ at: b.at, dock: b.dock, n: b.list.length, inBoat: b.list.filter(p => p.away).length })), centre: opening.centre, gap: opening.gap } : null; }, boats() { return { docks: docks.length, moored: Object.keys(moored).length, trips: trips.map(g => ({ phase: g.phase, t: g.t, opening: !!g.opening, groups: g.groups.map(q => ({ dock: q.dock || null, away: q.list.filter(o => o.p.away).length, n: q.list.length })) })) }; }, view() { return { x: view.x, y: view.y, s: view.s }; }, route(a, b) { const t0 = performance.now(), r = waterRoute(a, b); return { ms: Math.round(performance.now() - t0), r, dry: r.slice(1, -1).filter(q => !SEA_CH.includes((G.islandChart[Math.floor(q[1] / (G.islandScale.down / G.islandChart.length))] || '')[Math.floor(q[0] / (G.islandScale.across / G.islandChart[0].length))])).length, trip: lastTrip() ? { phase: lastTrip().phase, route: lastTrip().route } : null }; }, followInfo() { const trip = lastTrip(), b = trip && (boatAt(trip, trip.groups[0]) || boatAt(trip)); return trip ? { risk: riskOn(), groups: (trip.groups || []).length, minS, s: view.s, free: boardFree, phase: trip.phase, boat: b, scr: b ? [view.x + b[0] * T * view.s, view.y + b[1] * T * view.s] : null, W, H } : null; }, trips() { return trips.map(g => ({ who: g.who, name: g.name, phase: g.phase, n: g.list.length, groups: g.groups.length, event: g.event, home: g.home })); }, gath() { return gath ? { phase: gath.phase, set: !!gath.set, shut: !!(TSET() && TSET().shut), n: gath.list.length, tribes: gath.tribes.length, marks: gath.list.map(o => [o.p.who, o.mark ? o.mark.x : null, o.mark ? o.mark.y : null, o.p.x, o.p.y, !!o.p.real, !!o.p.sat || !!o.p.seat]) } : null; }, tick(who) { who.forEach(w => typeof w === 'number' ? movePick.add(w) : pickPeople.add(w)); renderPanel(); },  setSeat(v) { seat = v; try { localStorage.setItem('survivor-seat', v); } catch (e) { /* fine */ } if (crew.season.begun) castPeople(); else setupPeople(); show($('main').getAttribute('data-show')); }, get HG() { return HG; }, get roamerAt() { return roamer ? [roamer.x, roamer.y] : null; }, openMove(who) { movePick.clear(); pickPeople.clear(); (who || crew.season.tribes.map((t, i) => i)).forEach(w => typeof w === 'number' ? movePick.add(w) : pickPeople.add(w)); if (admin) openMenu(false); tab = 'cast'; moveSheet = true; setSheet(1); renderPanel(); paintTools(); resize(); }, areas() { return allAreas().map((a, i) => ({ name: a.name, isle: a.isle, kind: a.kind, idx: i })); }, tagAll() { return Object.keys(tagBox.memo.at).map(k => [k].concat(tagBox.memo.at[k].map(v => Math.round(v * 10) / 10))); }, tagPlaces() { return Object.keys(tagBox.memo.at).filter(k => k[0] === 'L' || k[0] === 'I').map(k => [k.slice(1), tagBox.memo.at[k][0], tagBox.memo.at[k][1]]); },
    pickLanding(id) { const L = LANDINGS.find(q => q.id === id); pickPlace = { name: L.name, at: landingAt(L), landing: L.id }; renderPanel(); },
    pickArea(n) { const a = allAreas().find(q => q.b.name === n); pickPlace = { name: a.name, at: a.at, area: a.b.name }; renderPanel(); },
    landings() { return LANDINGS.map(L => [L.id, landingAt(L)]); },
    goIsle(i) { fitLandings(i); },
    get roamer() { return roamer; }, get centred() { return centred(); }, get body() { return HG; }, get crew() { return crew; }, get mode() { return mode; }, get tilePick() { return tilePick; }, view, people, tap, wpx, layers, person, tileOf, setMode };   // for tests
  /* WHAT THE PAINTER MAY READ (the three drawers, 2026-12-09). crew_paint.js paints the map from these and nothing else. Each is a
     getter: the painter sees the value as it is now and cannot put another in its place. A new thing for the painter to read is
     added here by name. */
  const PAINT = () => window.SURVIVOR_HOST_PAINT;
  window.SURVIVOR_HOST = { exileNow() { /* (crew_score.js) Exile's box and who is on it */ const a = allAreas().find(q => /EXILE/.test(q.b.name)); return a ? { box: a.box, who: onExile() } : null; }, get lastAct() { return lastAct; }, get hutSpill() { return hutSpill; }, get holdsOf() { return holdsOf; }, get botsMode() { return botsMode; }, get isBot() { return isBot; }, get stepOfV() { return stepOfV; }, get botBelly() { return botBelly; }, get GK() { return GK; }, get dayKey() { return dayKey; }, get lvlOfW() { return lvlOfW; }, get botThirst() { return botThirst; }, get GRACE() { return GRACE; }, get lastAlive() { return lastAlive; }, get cap() { return cap; }, get TAB() { return TAB; }, get SEA() { return SEA; }, get thingAt() { return thingAt; }, get snap() { return snap; }, get onLeave() { return onLeave; }, get layHome() { return layHome; }, get gath() { return gath; }, get walkable() { return walkable; }, get nearest() { return nearest; }, get tripOf() { return tripOf; }, get routeTo() { return routeTo; }, get fireTribe() { return fireTribe; }, get SCH() { return SCH; }, get quiet() { return quiet; }, get tagBox() { return tagBox; }, get HOLD_TAGS() { return HOLD_TAGS; }, get fly() { return fly; }, get onSea() { return onSea; }, get tagOff() { return tagOff; }, get labelUI() { return labelUI; }, get readLabelUI() { return readLabelUI; }, get allAreas() { return allAreas; }, get BIG_KIND() { return BIG_KIND; }, get labA() { return labA; }, get labBox() { return labBox; }, get LFONT() { return LFONT; }, get textW() { return textW; }, get labS() { return labS; }, get ctx() { return ctx; }, get AISLE() { return AISLE; }, get isleBox() { return isleBox; }, get T() { return T; }, get W() { return W; }, get H() { return H; }, get isleOnly() { return isleOnly; }, get isleCol() { return isleCol; }, get pts() { return pts; }, get trips() { return trips; }, get travelling() { return travelling; }, get RIDE() { return RIDE; }, get along() { return along; }, get pinCol() { return pinCol; }, get G() { return G; }, get farOut() { return farOut; }, get riskOn() { return riskOn; }, get styleIn() { return styleIn; }, get view() { return view; }, get tick() { return tick; }, get dir4() { return dir4; }, get heading() { return heading; }, get docks() { return docks; }, get opening() { return opening; }, get moored() { return moored; }, get people() { return people; }, get dpr() { return dpr; }, get mode() { return mode; }, get wpx() { return wpx; }, get crew() { return crew; }, get canesAt() { return canesAt; }, get tileOf() { return tileOf; }, get layers() { return layers; }, get matsList() { return matsList; }, get inMode() { return inMode; }, get isCamp() { return isCamp; }, get isBox() { return isBox; }, get isBuilt() { return isBuilt; }, get person() { return person; }, get maps() { return maps; }, get hostPuff() { return hostPuff; }, get groundList() { return groundList; }, get packsList() { return packsList; }, get sel() { return sel; }, get armed() { return armed; }, get hover() { return hover; }, get spotOf() { return spotOf; }, get thing() { return thing; }, get canPlace() { return canPlace; }, get queued() { return queued; }, get live() { return live; }, get lookOf() { return lookOf; }, get areaSel() { return areaSel; }, get boatPicking() { return boatPicking; }, get tab() { return tab; }, get moveSheet() { return moveSheet; }, get isleTags() { return isleTags; }, get landingTags() { return landingTags; }, get showBounds() { return showBounds; }, get showLabels() { return showLabels; }, get chartBox() { return chartBox; }, get INK() { return INK; }, get SEA_SET() { return SEA_SET; }, get FAR() { return FAR; }, get cache() { return cache; }, get islandRoom() { return islandRoom; }, get filmBox() { return filmBox; }, get FILM1() { return FILM1; }, get FILM2() { return FILM2; } };
  requestAnimationFrame(draw);
})();
