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
  const KINDS = [['bush', 'Bush'], ['fern', 'Fern'], ['rock', 'Rock'], ['log', 'Log'], ['mound', 'Sand mound']];
  const CAMP = [['firepit', 'Fire pit']];                       // things a camp has: placed the same way, but nothing is hidden in them
  /* THE CATALOGUE BY CATEGORY (Tom, 2026-12-02): "Host gets a catalog of all the items we create. Categories of
     items. Food, comfort, gear." and "Secrets should be advantages. That's the official category." A new item is
     one line here, a picture in story_art.js and a word in data.js (WORD, PILE). */
  const CATS = [
    ['Food', [['coconut', 'Coconut'], ['fish', 'Fish'], ['grub', 'Grub'], ['snail', 'Snail'], ['cassava', 'Cassava'], ['chicken', 'Chicken'], ['egg', 'Egg']]],
    ['Food, ready to eat', [['coconut_o', 'Open coconut'], ['fish_c', 'Cooked fish'], ['grub_c', 'Cooked grub'], ['snail_c', 'Cooked snail'], ['cassava_c', 'Cooked cassava'], ['chicken_c', 'Cooked chicken'], ['egg_c', 'Cooked egg']]],
    ['Comfort', [['blanket', 'Blanket'], ['pillow', 'Pillow'], ['tarp', 'Tarp']]],
    ['Gear', [['machete', 'Machete'], ['pot', 'Pot'], ['flint', 'Flint'], ['fishgear', 'Fishing spear']]],
    ['Materials', [['wood', 'Firewood'], ['bamboo', 'Bamboo']]],
    ['Advantages', [['idol', 'Idol'], ['advantage', 'Advantage'], ['note', 'Note']]]
  ];
  const HOLDS = [['', 'Nothing']].concat(...CATS.map(c => c[1]));
  const isCamp = k => CAMP.some(q => q[0] === k);
  const catOf = id => (CATS.find(c => c[1].some(q => q[0] === id)) || CATS[CATS.length - 1]);
  const kindName = k => k === 'spot' ? 'bush' : (KINDS.concat(CAMP).find(q => q[0] === k) || ['', k])[1].toLowerCase();
  const typeName = h => (HOLDS.find(q => q[0] === (h ? h.type : '')) || HOLDS[0])[1];
  const holdName = h => (h && h.name) || typeName(h);
  /* An idol or an advantage has a type, a name and words that say what it does. The host picks a type from the
     show's own list (stories/survivor/DESIGN.md, "The rulebook") and may change the name and the words, or picks
     "My own" and types all of it. The player who finds it reads the name and the words in the game. */
  const PRESETS = {
    idol: [
      ['Hidden immunity idol', 'Play it at tribal council after the vote, before the votes are read. Votes against you do not count.'],
      ['Idol nullifier', 'Play it in secret when you vote. Name a player. If an idol is played for them, it does nothing.'],
      ['Beware idol', 'It is yours now, and you have no vote until its condition is met.'],
      ['Half an idol', 'It has no power alone. Join it with the other half.']
    ],
    advantage: [
      ['Extra vote', 'Cast a second vote at one tribal council.'],
      ['Steal a vote', 'Take one player\'s vote at tribal council and cast it yourself.'],
      ['Block a vote', 'Stop one player from voting at one tribal council.'],
      ['Safety without power', 'Leave tribal council before the vote. You are safe, and you do not vote.'],
      ['Knowledge is power', 'Ask one player if they hold an idol or an advantage. If they do, it is yours.'],
      ['Bank your vote', 'Skip your vote now. Cast an extra vote at a later tribal council.'],
      ['Challenge advantage', 'A head start in the next challenge.']
    ]
  };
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
  const OPEN = 'sgpeqyG';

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

  function read() { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return (c && Array.isArray(c.things)) ? c : { things: [] }; } catch (e) { return { things: [] }; } }
  let crew = read();
  /* a game window writes the shared list too (one world: what lies about, mats, packs, palms). What only the host decides, the
     season and its schedule, stays the host's own whatever comes back from a game window */
  const HOSTS = ['season', 'schedule'];
  function keepMine(c) { HOSTS.forEach(k => { if (crew && crew[k] !== undefined) c[k] = crew[k]; }); return c; }
  const SEA = window.SURVIVOR_SEASON || null;                  // setting up a season: rules, tribes, cast (season.js)
  if (SEA && !crew.season) crew.season = SEA.fresh();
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
  let admin = false, nest = false, showBounds = false;
  const inRoom = () => !!(SEA && G && G.ISLAND_SET && !admin);
  const TABS = { room: [['cast', 'Tribes'], ['areas', 'Move'], ['place', 'Items'], ['talk', 'Talk'], ['live', 'Events']], setup: [['cast', 'Season'], ['roster', 'Players']] };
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
  function castPeople() {
    const S = crew.season, was = people.find(p => p.real); people.length = 0; const spots = {};
    S.cast.forEach(c => {
      const tr = S.tribes[c.tribe], list = spots[c.tribe] || (spots[c.tribe] = campSpots(tr.camp, S.cast.filter(q => q.tribe === c.tribe).length + 2)), at = list.shift() || { x: 0, y: 0 };
      const p = { who: c.name, cast: c, tribe: tr, style: G.survivorLook(c.look, tr.color, true, false), bare: G.survivorLook(c.look, tr.color, false, false), map: 'world', x: at.x, y: at.y, home: at, dir: 'down', seen: true, wait: 20 + Math.random() * 240, last: null, trail: [], has: [] };
      if (S.me === c.id) { p.real = true; p.seen = false; if (was && was.seen) Object.assign(p, { map: was.map, x: was.x, y: was.y, dir: was.dir, pack: was.pack, packAt: was.packAt, matAt: was.matAt, has: was.has || [], seen: true }); }
      people.push(p); if (p.seen) snap(p);
    });
  }
  function sendJoin() {                                         // tell the game who its player is this season (or nobody, when the season ends)
    const S = crew.season, c = S.begun ? S.cast.find(q => q.id === S.me) : null, p = c && people.find(q => q.cast === c);
    if (chan) chan.postMessage({ t: 'join', me: c ? { id: c.id, name: c.name, tribe: S.tribes[c.tribe].name, look: c.look, buff: S.tribes[c.tribe].color, at: p.home } : null });
  }
  function setupPeople() {
    people.length = 0;
    if (SEA && crew.season.begun && G.ISLAND_SET) { castPeople(); try { const m = JSON.parse(localStorage.getItem('survivor-presence') || 'null'); if (m) hear(m, true); } catch (e) { /* fine */ } return; }
    const C = G.C, you = G.STYLES.you_pack;
    const look = (id, o) => Object.assign({}, you, { id: 'crewview_' + id }, o);
    people.push({ who: 'YOU', real: true, style: you, bare: G.STYLES.you, seen: false });
    people.forEach(p => { p.trail = []; if (p.seen) snap(p); });
    try { const m = JSON.parse(localStorage.getItem('survivor-presence') || 'null'); if (m) hear(m, true); } catch (e) { /* fine */ }
  }
  const wpx = (map, x, y) => [x * T, y * T];
  function snap(p) { const q = wpx(p.map, p.x, p.y); p.px = q[0]; p.py = q[1]; p.moving = false; }
  function hear(m, old) {                                       // the game says where its hero is
    const p = person('YOU'); if (!p) return;
    if (m.world) { m = Object.assign({}, m, { map: 'world', x: m.world.x, y: m.world.y }); }   // out on the big island: the place is in whole-island tiles
    else return;
    const moved = !p.seen || p.map !== m.map || p.x !== m.x || p.y !== m.y;
    if (p.seen && moved) p.trail.push([p.map, p.x, p.y]);
    if (p.trail.length > 14) p.trail.shift();
    const jump = !p.seen || p.map !== m.map, crossed = p.seen && (p.map === 'world') !== (m.map === 'world');
    if (crossed) p.trail = [];
    p.map = m.map; p.x = m.x; p.y = m.y; p.dir = m.dir || 'down'; p.pace = m.pace || 2; p.pack = m.pack !== false; p.packAt = m.packAt || null; p.matAt = m.matAt || null; p.ground = Array.isArray(m.ground) ? m.ground : []; p.belly = m.belly; p.fed = m.fed; const had = (p.has || []).join('|'); p.has = m.has || [];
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
      else if (d.t === 'voted') { if (tc && tc.at === d.by) { castVote(d.by, d.for, d.ink); hostCmd({ cmd: 'walk', path: tc.back, face: 'up' }); } }   // the player on this device has written a name in the booth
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
    const c = thingAt(map, x, y); if (c && c.kind !== 'spot') return true;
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
    f.src = 'survivor.html?host=1' + (window.GK_BUILD ? '&b=' + window.GK_BUILD : ''); document.body.appendChild(f);
    let n = 0; const t = setInterval(() => {
      try { HG = f.contentWindow.G || null; } catch (e) { HG = null; }
      if (++n > 400) { clearInterval(t); bodyWait = null; return say('The host could not step into the game. Try Roam again.'); }
      if (!HG || !HG.input || !HG.state || !HG.ISLAND) return;
      if (bodyFree()) { clearInterval(t); bodyUp = true; const w = bodyWait; bodyWait = null; w.forEach(g => g()); return; }
      if (n % 2) HG.input.press('map:boot', 'a'); else HG.input.release('map:boot');   // through the title, as a player presses {A}
    }, 150);
  }
  function hush() { if (HG && HG.input) ['left', 'right', 'up', 'down', 'run', 'a', 'b', 'boot'].forEach(k => HG.input.release('map:' + k)); }
  function roamDrop(x, y) {
    bootBody(() => {
      if (!bodyFree()) return say('The game is busy. Answer it first.');
      HG.ISLAND.go({ x, y }, 'YOU ARE IN THE GAME'); const at = bodyAt(); if (!at) return;
      const first = !roamer; if (!roamer) roamer = { who: 'HOST (you)', host: true, roam: true, style: G.STYLES.host, map: 'world', x: at.x, y: at.y, dir: 'down', seen: true, hold: true, trail: [], has: [] };
      roamer.x = at.x; roamer.y = at.y; roamer.trail = []; if (!people.includes(roamer)) people.push(roamer); snap(roamer); roamTo = null; lastCast = ''; if (first) follow = roamer.who;   // he starts in the middle of the map: one finger moves him, two fingers zoom
      if (at.x !== x || at.y !== y) say('He cannot stand there. Tap open ground.'); else say(first ? 'You are in the game. Players can see you.' : 'Placed.'); renderChips();
    });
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
    const things = new Set(crew.things.filter(c => c.map === 'world').map(c => pk(c.x, c.y)));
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
    const jump = Math.max(Math.abs(p.x - d.world.x), Math.abs(p.y - d.world.y)) > 3; p.x = d.world.x; p.y = d.world.y; p.dir = d.dir || p.dir; p.pace = d.pace || 2; p.belly = d.belly; p.fed = d.fed; if (jump) { p.trail = []; snap(p); }
  }
  function driveBody() {                                        // every tick: steer the real hero toward where the host points, and pass on what the game says
    if (!HG || !bodyUp) return;
    if (steerPend && !steer && pts.size === 1 && performance.now() - steerPend.t > 170) steer = spotOf(steerPend.x, steerPend.y);   // held still long enough: steer
    const con = $('#hostcon'), ask = !bodyFree();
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
      if (!p.real && !p.hold && !onLeave(p)) wander(p);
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
  const PLACES = [['MANA OVAL', 'Challenge area', 'THE CHALLENGE'], ['MANA TRIBAL', 'Tribal Council', 'TRIBAL COUNCIL']];
  /* ON LEAVE (Tom, 2026-12-02): the host takes a player out for a while for a real-life reason (his examples: sick, a death).
     Host only. A player on leave does not count toward a head count, is not brought to gatherings, so cannot vote or be voted
     out, and will not count in the tribe's food average. It is NOT the challenge sit-out, which is one challenge only. */
  const onLeave = p => !!(p && p.cast && crew.season && crew.season.leave && crew.season.leave[p.cast.id]);
  function setLeave(p, on) { const S = crew.season; S.leave = S.leave || {}; if (on) S.leave[p.cast.id] = true; else delete S.leave[p.cast.id]; save(); say(p.who + (on ? ' is on leave. They do not count until they are back.' : ' is back from leave.')); renderPanel(); renderCard(); renderChips(); }
  /* a smart item goes home when its holder has left the game (Tom: a 30 second grace period). This page is the stand-in for
     the server, so it keeps the watch: every player's game says "still here" every few seconds. */
  const GRACE = 30000, lastAlive = {};
  function watchRacks() {
    let any = false; crew.things.forEach(c => { if (c.kind !== 'rack' || !c.held || c.held === 'THE FIRE') return; const seen = Math.max(lastAlive[c.held] || 0, c.since || 0); if (Date.now() - seen > GRACE) { say(cap(typeName(c.holds)) + ' went home: ' + c.held + ' left the game.'); c.held = null; any = true; } });
    if (any) { save(); renderCard(); renderPanel(); }
  }
  let giveTo = null;                                            // sending an item to one player: it goes into their backpack (Tom, 2026-12-02: "only sending items to a player via their pack")
  let liveView = 'do', pickOne = null, snapMove = false, areaSort = 'island', areaSel = null;   // the host's tools (Tom, 2026-12-02): Run is functions, with the timeline as its second view
  let trip = null;                                             // a boat sent somewhere (see SEND A BOAT)
  let gath = null, pickWho = 'all', pickPlace = 0, lastCast = '', rec = null, clip = null, said = [], mock = [], mockTo = 'Everyone';
  const hostCmd = d => { if (chan) chan.postMessage(Object.assign({ t: 'host' }, d)); };
  function clearGround(cx, cy, w, h) {                          // the nearest patch of open ground that size
    const ok = (x0, y0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = tileOf('world', x0 + i, y0 + j); if (!t || solid(t) || thingAt('world', x0 + i, y0 + j)) return false; } return true; };
    for (let r = 0; r <= 90; r += 2) for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x0 = cx - (w >> 1) + i, y0 = cy - (h >> 1) + j; if (ok(x0, y0)) return { x: x0, y: y0 }; }
    return null;
  }
  function startGather() {
    if (gath) return;
    /* BRING ANYONE ANYWHERE (Tom, 2026-12-02): the place is one of the two built gathering places, or ANY area of the set
       (pickPlace is then that area); who is everyone, a tribe, or one player (pickOne); and it is done the cinematic way
       (boat, walk to marks) or as a SNAP (everyone is simply there: for testing, or to save time). */
    const S = crew.season, anyArea = pickPlace && typeof pickPlace === 'object', P = anyArea ? [null, pickPlace.name, pickPlace.name.toUpperCase()] : PLACES[pickPlace], b = anyArea ? pickPlace.at : G.ISLAND_SET.boat.find(q => q.name === P[0]);
    const one = pickOne && people.find(p => p.cast && p.who === pickOne), inIt = p => p.cast && !onLeave(p) && (!one || p === one), snapIt = snapMove;
    const tribes = S.tribes.map((t, i) => i).filter(i => one ? one.cast.tribe === i : (pickWho === 'all' || pickWho === i)), rows = Math.max(1, ...tribes.map(i => Math.ceil(people.filter(p => inIt(p) && p.cast.tribe === i).length / 2)));
    const w = tribes.length * 3 - 1,                             // each tribe stands two abreast, a gap between tribes: close enough that a player at the back still sees the host
       at = b && clearGround(b.x, b.y, w + 5, rows + 9);
    if (!at) return say('No clear ground near there for ' + (one ? 'them' : 'that many') + ' to stand. Try another place.');
    const list = [];
    tribes.forEach((ti, k) => people.filter(p => inIt(p) && p.cast.tribe === ti).forEach((p, m) => { const mark = { x: at.x + 1 + k * 3 + m % 2, y: at.y + 2 + Math.floor(m / 2) }; list.push({ p, mark, land: { x: mark.x, y: mark.y + (snapIt ? 0 : 6) } }); p.hold = true; }));
    if (!list.length) return say(one && onLeave(one) ? one.who + ' is on leave.' : 'Nobody to bring.');
    const from = list.reduce((a, o) => [a[0] + o.p.x / list.length, a[1] + o.p.y / list.length], [0, 0]);
    gath = { place: P, phase: 'called', t: 0, list, host: { x: at.x + 1 + (w >> 1), y: at.y }, booth: { x: at.x + w + 3, y: at.y + 1 }, aisle: at.y + 2 + rows, from, to: [at.x + 1 + (w >> 1), at.y + rows + 8], who: one ? one.who : pickWho === 'all' ? 'Everyone' : S.tribes[pickWho].name, snap: snapIt };
    said = []; renderPanel(); say(gath.who + (pickWho === 'all' && !one ? ' are' : ' is') + (snapIt ? ' snapped to ' : ' called to ') + P[1] + '.');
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
  const WET = /^[WKLRwv]/, SHORE_FAR = 14, RIDE = 270;
  const walkable = (x, y) => { const t = tileOf('world', x, y); return !!t && !solid(t) && !thingAt('world', x, y); };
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
  /* THE LANDINGS (Tom, 2026-12-03: "maybe to start, we can have one specific location at each spot the boat arrives at ...
     if there's somewhere inland, the boat can't get there ... they would just walk there"; then "Let's go with it for now"
     for this list). Every place on the set is reached by one landing: a pier where the set has one, otherwise a stretch of
     its beach. A place inland lands at its landing and they walk the trail in (on Cinematic: a few steps, then movie magic,
     they are there). This list is the one place landings are kept; DESIGN.md "Landings" says why each is where it is.
       pier:  which of the set's piers (set_chart.js piers, in order)
       beach: the area whose own shore is the landing (the sandy shore nearest its middle)
       near:  the shore nearest that area's middle
       serves: the places it is the landing for (any place not named goes to the nearest landing) */
  const LANDINGS = [
    { id: 'mana-challenge', name: 'Challenge Pier', pier: 1, serves: ['MANA: CHALLENGE BEACH', 'MANA: CHALLENGE PAD A', 'MANA: CHALLENGE PAD B', 'MANA: CHALLENGE PAD C', 'MANA: THE OVAL', 'MANA: CHALLENGE FIELD', 'MANA: CROSS HILL', 'MANA: HELIPAD', 'MANA: CHALLENGE PIER'] },
    { id: 'mana-tribal', name: 'Tribal Council beach', near: 'MANA: TRIBAL COUNCIL', serves: ['MANA: TRIBAL COUNCIL'] },
    { id: 'mana-north', name: 'North Pier', pier: 0, serves: ['MANA: NORTH PIER', 'MANA: NORTH POINT SET'] },
    { id: 'mana-village', name: 'Village cove', beach: 'MANA: THE VILLAGE', serves: ['MANA: THE VILLAGE'] },
    { id: 'mana-northbeach', name: 'North Beach', beach: 'MANA: NORTH BEACH SET', serves: ['MANA: NORTH BEACH SET', 'MANA: THE SANCTUARY', 'MANA: MOUNTAIN VIEW'] },
    { id: 'mana-base', name: 'Base Camp beach', beach: 'MANA: BASE CAMP', serves: ['MANA: BASE CAMP', 'MANA: THE AIRSTRIP', 'MANA: THE CLOSED SIDE'] },
    { id: 'mana-reef', name: 'Butterfly Reef', near: 'MANA: BUTTERFLY REEF', serves: ['MANA: BUTTERFLY REEF'] },
    { id: 'tavua-ne', name: 'Tavua North-East Pier', pier: 2, serves: ['TAVUA: NORTH-EAST CAMP', 'TAVUA: NORTH-EAST PIER', 'TAVUA: THE BUSH'] },
    { id: 'tavua-se', name: 'Tavua South-East Pier', pier: 3, serves: ['TAVUA: SOUTH-EAST CAMP', 'TAVUA: SOUTH-EAST PIER', 'TAVUA: FOREST CLEARING'] },
    { id: 'tavua-s', name: 'Tavua South Camp beach', beach: 'TAVUA: SOUTH CAMP', serves: ['TAVUA: SOUTH CAMP'] },
    { id: 'tavua-village', name: 'Tavua village beach', beach: 'TAVUA: THE VILLAGE', serves: ['TAVUA: THE VILLAGE'] },
    { id: 'monuriki-west', name: 'Monuriki west beach', beach: 'MONURIKI: CAMP', serves: ['MONURIKI: CAMP'] },
    { id: 'monuriki-east', name: 'Monuriki east beach', beach: 'MONURIKI: SAND POINT', serves: ['MONURIKI: SAND POINT'] },
    { id: 'monuriki-landing', name: 'Monuriki Landing', near: 'MONURIKI: LANDING', serves: ['MONURIKI: LANDING', 'MONURIKI: CAMERA CAMP'] },
    { id: 'monu-long', name: 'Monu Long Beach', beach: 'MONU: LONG BEACH', serves: ['MONU: LONG BEACH'] },
    { id: 'monu-sw', name: 'Monu south-west beach', beach: 'MONU: SOUTH-WEST CAMP', serves: ['MONU: SOUTH-WEST CAMP'] },
    { id: 'monu-ne', name: 'Monu north-east beach', beach: 'MONU: NORTH-EAST BEACH', serves: ['MONU: NORTH-EAST BEACH'] },
    { id: 'yanuya', name: 'Exile Beach', beach: 'YANUYA: EXILE BEACH', serves: ['YANUYA: EXILE BEACH'] },
    { id: 'yadua', name: 'Sand Triangle', beach: 'YADUA: SAND TRIANGLE', serves: ['YADUA: SAND TRIANGLE', 'YADUA: THE EDGE'] },
    { id: 'sandbank', name: 'The Sandbank', beach: 'THE SANDBANK', serves: ['THE SANDBANK'] }
  ];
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
  function makeTrip(who, dest, snap, label) {                    // dest: 'camp', or { name, at, area?, landing? }
    const home = dest === 'camp';
    let list, L = null, name = home ? 'camp' : dest.name, inland = false;
    if (home) list = who.map(p => ({ p, to: p.home }));
    else {
      L = landingFor(dest); const la = L && landingAt(L);
      if (!la) return say('That place cannot be reached by boat yet. Pick another.');
      const far = Math.max(Math.abs(la.x - dest.at.x), Math.abs(la.y - dest.at.y)) > SHORE_FAR;   // the place is up the trail from its landing
      inland = far && !dest.landing;
      const Land = landing(la.x, la.y, who.length), There = inland ? landing(dest.at.x, dest.at.y, who.length, true) : Land;
      if (!Land || !There) return say('That place cannot be reached. Pick another.');
      list = who.map((p, i) => ({ p, land: Land.spots[i], to: There.spots[i] }));
      if (dest.landing) name = L.name;
    }
    const mid = k => list.reduce((a, o) => [a[0] + (k ? o.to.x : o.p.x) / list.length, a[1] + (k ? o.to.y : o.p.y) / list.length], [0, 0]);
    list.forEach(o => { o.p.hold = true; });
    const la = L ? landingAt(L) : null;
    trip = { list, phase: 'called', t: 0, snap, home, name, inland, landing: L ? L.name : null, how: L ? L.how : 'beach', from: mid(0), to: la && inland ? [la.x, la.y] : mid(1), end: mid(1), who: label, many: who.length > 1 };
    const byT = {}; list.forEach(o => { const k = o.p.cast ? o.p.cast.tribe : 'x'; (byT[k] = byT[k] || []).push(o); });   // one group a tribe, each with its own boat
    const cen = (L2, f) => L2.reduce((a, o) => { const q = f(o); return [a[0] + q.x / L2.length, a[1] + q.y / L2.length]; }, [0, 0]);
    trip.groups = Object.keys(byT).map(k => { const L2 = byT[k], tr = crew.season.tribes[k]; return { list: L2, color: tr ? G.PAL[tr.color] : '#0a66d8', name: tr ? tr.name : '', from: cen(L2, o => o.p), to: cen(L2, o => o.land || o.to), end: cen(L2, o => o.to) }; });
    if (!snap) fitAll();                                        // the whole board in view while they travel
    renderPanel(); say(label + isAre(trip) + (snap ? ' snapped to ' : ' called to the boat for ') + (home ? 'home' : name) + (L && !snap && inland ? ', by ' + L.name : '') + '.');
  }
  function startTrip() {
    if (gath || trip) return;
    const S = crew.season, one = pickOne && people.find(p => p.cast && p.who === pickOne);
    const who = people.filter(p => p.cast && !onLeave(p) && (one ? p === one : movePick.has(p.cast.tribe)));
    if (!who.length) return say(one && onLeave(one) ? one.who + ' is on leave.' : 'Nobody to send.');
    const dest = pickPlace === 'camp' ? 'camp' : (pickPlace && typeof pickPlace === 'object') ? pickPlace : (() => { const b = G.ISLAND_SET.boat.find(q => q.name === PLACES[pickPlace][0]); return { name: PLACES[pickPlace][1], at: { x: b.x, y: b.y } }; })();
    const names = S.tribes.filter((t, i) => movePick.has(i)).map(t => t.name); makeTrip(who, dest, snapMove, one ? one.who : names.length === S.tribes.length ? 'Everyone' : names.join(' and '));
  }
  const WALKIN = 100;                                            // ticks of the walk in from the landing before the cut (movie magic)
  function stepTrip() {
    const g = trip; if (!g || g.phase === 'there') return; g.t++;
    const sims = g.list.filter(o => !o.p.real), me = g.list.find(o => o.p.real);
    if (g.phase === 'called' && g.t > (g.snap ? 1 : 50)) {                      // they go to the boat: off the map for the crossing
      g.phase = 'boat'; g.t = 0; sims.forEach(o => { o.p.away = true; });
      if (me) {
        const walk = g.inland && !g.snap && me.land ? stepsToward(me.land, me.to, 5) : '';
        hostCmd({ cmd: 'boat', text: g.home ? 'THE BOAT TAKES YOU HOME' : ('TO ' + g.name.toUpperCase()).slice(0, 26), to: me.to, land: walk ? me.land : null, walk, how: g.how, fast: !!g.snap });
        if (g.home) hostCmd({ cmd: 'free' });
      }
      if (!g.snap) { g.route = waterRoute(g.from, g.to); (g.groups || []).forEach(q => { q.route = waterRoute(q.from, q.to); }); } renderPanel();
    } else if (g.phase === 'boat' && g.t > (g.snap ? 2 : RIDE)) {               // set down at the landing (or, on a snap, straight where they are going)
      const walkIn = g.inland && !g.snap;
      g.list.forEach(o => { const p = o.p, at = walkIn ? o.land : o.to; p.spot = g.home ? null : { x: o.to.x, y: o.to.y }; if (g.home) p.hold = false; if (p.real) return; p.away = false; p.x = at.x; p.y = at.y; p.dir = 'down'; p.trail = []; snap(p); });
      follow = null; const c = walkIn ? g.to : g.end; if (g.snap) flyTo((c[0] + 0.5) * T, (c[1] + 0.5) * T, Math.min(2.2, W / (22 * T))); else if (!walkIn) zoomToParty(g);
      if (g.home) { trip = null; say(g.who + isAre(g) + ' back at camp.'); }
      else if (walkIn) { g.phase = 'walk'; g.t = 0; sims.forEach(o => { o.p.hold = true; }); say(g.who + isAre(g) + ' at ' + g.landing + ', walking up to ' + g.name + '.'); }
      else { g.phase = 'there'; say(g.who + isAre(g) + ' at ' + g.name + '. Standing where they landed.'); }
      renderPanel();
    } else if (g.phase === 'walk') {                                            // a few steps up the trail, then a cut: they are there
      sims.forEach(o => { const p = o.p; if (g.t % 12 === 0) { const st = findPath({ x: p.x, y: p.y }, o.to); if (st && st.length) { const [nx, ny] = st[0]; p.dir = nx > p.x ? 'right' : nx < p.x ? 'left' : ny > p.y ? 'down' : 'up'; p.x = nx; p.y = ny; snap(p); } } });
      if (g.t > WALKIN) {
        sims.forEach(o => { const p = o.p; p.hold = true; p.x = o.to.x; p.y = o.to.y; p.dir = 'down'; p.trail = []; snap(p); });
        if (!g.snap) zoomToParty(g);
        g.phase = 'there'; say(g.who + isAre(g) + ' at ' + g.name + '. Standing where they are.'); renderPanel();
      }
    }
  }
  function tripRoam() {                                          // the "At" card: let them go about
    const g = trip; if (!g || g.phase !== 'there') return;
    g.list.forEach(o => { o.p.hold = false; }); if (g.list.some(o => o.p.real)) hostCmd({ cmd: 'free' });
    trip = null; renderPanel(); say(g.who + isAre(g) + ' free to roam ' + g.name + '.');
  }
  function tripHome() {                                          // the "At" card: the boat takes them back
    const g = trip; if (!g || g.phase !== 'there') return;
    trip = null; makeTrip(g.list.map(o => o.p), 'camp', snapMove, g.who);
  }
  function releaseGather() { if (gath && gath.phase === 'locked') { gath.phase = 'leaving'; gath.t = 0; const me = gath.list.find(o => o.p.real); if (me && !gath.snap) hostCmd({ cmd: 'walk', path: 'dddddd', face: 'down' }); renderPanel(); } }
  function dropGather() { if (!gath) return; gath.list.forEach(o => { const p = o.p; p.hold = false; p.away = false; if (!p.real) { p.x = p.home.x; p.y = p.home.y; snap(p); } }); const h = people.findIndex(p => p.host && !p.roam); if (h >= 0) people.splice(h, 1); hostCmd({ cmd: 'free' }); gath = null; tc = null; if (crew.run) crew.run.wait = null; }
  function stepGather() {
    const g = gath; if (!g) return; g.t++;
    const sims = g.list.filter(o => !o.p.real), me = g.list.find(o => o.p.real);
    if (g.phase === 'called' && g.t > (g.snap ? 1 : 50)) {                      // they go to the boat: off the map for a moment
      g.phase = 'boat'; g.t = 0; sims.forEach(o => { o.p.away = true; });
      if (me) hostCmd({ cmd: 'boat', text: 'THE BOAT TAKES YOU TO ' + g.place[2], to: me.land, fast: !!g.snap });
      seeBoat(); renderPanel();
    } else if (g.phase === 'boat' && g.t > (g.snap ? 2 : 170)) {                // set down a few steps from their marks; the host is waiting
      g.phase = 'walking'; g.t = 0; sims.forEach(o => { const p = o.p; p.away = false; p.x = o.land.x; p.y = o.land.y; p.dir = 'up'; p.trail = []; snap(p); });
      people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: 'down', seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]);
      if (me && !g.snap) hostCmd({ cmd: 'walk', path: 'uuuuuu', face: 'up' });
      follow = null; flyTo((g.host.x + 0.5) * T, (g.host.y + 5) * T, Math.min(2.2, W / (15 * T))); renderPanel();
    } else if (g.phase === 'walking') {                          // walked in by the computer, a tile at a time
      let moving = false; sims.forEach(o => { const p = o.p; if (p.y > o.mark.y) { moving = true; if (!p.moving) { p.y--; p.dir = 'up'; p.pace = 2; } } else if (p.moving) moving = true; });
      if (!moving && g.t > (g.snap ? 2 : 80)) { g.phase = 'locked'; g.t = 0; if (run().wait === 'gather') { run().wait = null; run().step++; quiet(); } renderPanel(); say('Everyone is in place.'); }
    } else if (g.phase === 'leaving') {
      let moving = false; sims.forEach(o => { const p = o.p; if (p.y < o.land.y) { moving = true; if (!p.moving) { p.y++; p.dir = 'down'; p.pace = 2; } } else if (p.moving) moving = true; });
      if (!moving && g.t > (g.snap ? 2 : 80)) { g.phase = 'boatback'; g.t = 0; sims.forEach(o => { o.p.away = true; }); const h = people.findIndex(p => p.host && !p.roam); if (h >= 0) people.splice(h, 1); if (me) hostCmd({ cmd: 'boat', text: 'THE BOAT TAKES YOU BACK TO CAMP', to: me.p.home, fast: !!g.snap }); seeBoat(); renderPanel(); }
    } else if (g.phase === 'boatback' && g.t > (g.snap ? 2 : 170)) {
      sims.forEach(o => { const p = o.p; p.away = false; p.hold = false; p.x = p.home.x; p.y = p.home.y; p.trail = []; snap(p); }); if (me) { me.p.hold = false; hostCmd({ cmd: 'free' }); }
      const c = g.from; gath = null; tc = null; if (run().wait === 'release') { run().wait = null; run().step++; quiet(); } flyTo(c[0] * T, c[1] * T, Math.min(1.2, view.s * 3)); renderPanel(); say('Everyone is back at camp.');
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
  const boatPicking = () => tab === 'areas' && !gath && !trip && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') && mode === 'island';
  const landingIsle = L => { const n = L.pier != null ? (['Mana', 'Mana', 'Tavua', 'Tavua'][L.pier]) : ((L.beach || L.near || '').split(':')[0] || 'Sandbank'); return title(n.indexOf(':') < 0 && /SANDBANK/.test(n) ? 'Sandbank' : n); };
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
  function boatAt(g) {                                           // where the boat is now, or null
    if (!g || (g.phase !== 'boat' && g.phase !== 'boatback')) return null; const f = Math.min(1, g.t / (g === trip ? RIDE : 170));
    if (g === trip) { if (g.snap) return null; if (!g.route) g.route = waterRoute(g.from, g.to); return along(g.route, f); }
    const a = g.phase === 'boat' ? g.from : g.to, b = g.phase === 'boat' ? g.to : g.from; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  /* THE MAP FOLLOWS THE PARTY (Tom: "I would like it zoomed in a little more so I can actually see the whole party ... close enough
     to actually see the characters"). On a cinematic trip the map glides along with them (or the boat) at a zoom where each
     person shows; a finger on the map lets go for the rest of the trip. */
  const FOLLOW_TS = 7;                                           // px a tile while following: people are drawn, not dots
  function followTrip() {
    const g = trip; if (!g || g.snap || g.phase === 'there' || g.camFree || document.body.classList.contains('menu')) return;
    if (pts.size) { g.camFree = true; return; }
    let c = boatAt(g); if (!c) { const ps = g.list.map(o => o.p).filter(p => !p.away && p.map === 'world'); if (!ps.length) return; c = [ps.reduce((a, p) => a + p.x, 0) / ps.length, ps.reduce((a, p) => a + p.y, 0) / ps.length]; }
    const s = FOLLOW_TS / T; fly = null; follow = null;
    const easing = Math.abs(view.s - s) > 0.004; view.s += (s - view.s) * 0.15; const k = easing ? 0.25 : 1; view.x += (W / 2 - (c[0] + 0.5) * T * view.s - view.x) * k; view.y += (H / 2 - (c[1] + 0.5) * T * view.s - view.y) * k;   // glide in, then ride along exactly (a lagging camera trails a fast boat off the screen)
  }
  /* THE BOARD VIEW (Tom, 2026-12-03: "zooming out all the way so that the whole map is within view, and then using the little icons
     and showing the boats and the crowds moving, but clear the map of everything else ... like a big board game of Risk ... and
     then zoom in at the spot to where everybody is"). While a cinematic trip is under way the host's map shows the whole set
     and nothing on it but each tribe's group: a marker while they walk to the boat, a boat in their colour at sea, and where
     they are going. When they are there, the map zooms in on them. A finger on the map ends the board view for that trip. */
  const riskOn = () => !!(trip && !trip.snap && trip.groups && !trip.camFree && (trip.phase === 'called' || trip.phase === 'boat' || trip.phase === 'walk') && !document.body.classList.contains('menu') && mode === 'island');
  function zoomToParty(g) {
    const pts2 = g.list.map(o => o.to), x0 = Math.min(...pts2.map(q => q.x)), x1 = Math.max(...pts2.map(q => q.x)), y0 = Math.min(...pts2.map(q => q.y)), y1 = Math.max(...pts2.map(q => q.y));
    if (x1 - x0 > 300 || y1 - y0 > 300) { const c = g.groups && g.groups.length ? g.groups[0].end : g.end; return flyTo((c[0] + 0.5) * T, (c[1] + 0.5) * T, 6 / T); }   // gone to places far apart (home to each camp): the first group, close up
    fitBox([x0, y0, x1, y1], 6);
  }
  function drawRisk(X, Y) {
    const g = trip; if (pts.size) { g.camFree = true; return; }
    const f = Math.min(1, g.t / RIDE), font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.save(); ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const n = g.groups.length;
    g.groups.forEach((q, gi) => {
      const off = (gi - (n - 1) / 2) * 30;                               // groups side by side, so boats going the same way do not hide each other
      const dx = X((q.end[0] + 0.5) * T), dy = Y((q.end[1] + 0.5) * T);       // where they are going: a flag
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx, dy - 16); ctx.stroke(); ctx.fillStyle = q.color; ctx.beginPath(); ctx.moveTo(dx, dy - 16); ctx.lineTo(dx + 10, dy - 12); ctx.lineTo(dx, dy - 8); ctx.closePath(); ctx.fill();
      let at, boat = false;
      if (g.phase === 'boat' && q.route) { at = along(q.route, f); boat = true;
        ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); const rest = q.route.filter((p2, k) => k / (q.route.length - 1) >= f); ctx.moveTo(X(at[0] * T), Y(at[1] * T)); rest.forEach(p2 => ctx.lineTo(X(p2[0] * T), Y(p2[1] * T))); ctx.stroke(); ctx.setLineDash([]);
      } else { const ps = q.list.map(o => o.p).filter(p => !p.away); if (!ps.length) return; at = [ps.reduce((a, p) => a + p.x, 0) / ps.length + 0.5, ps.reduce((a, p) => a + p.y, 0) / ps.length + 0.5]; }
      const x = X(at[0] * T) + off, y = Y(at[1] * T), r = boat ? 13 : 11;
      ctx.fillStyle = boat ? '#fff' : q.color; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = boat ? q.color : '#fff'; ctx.stroke();
      if (boat) { ctx.fillStyle = '#7a4e32'; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.lineTo(x + 4, y + 5); ctx.lineTo(x - 4, y + 5); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 0.5, y - 7, 1.5, 7); ctx.fillStyle = q.color; ctx.beginPath(); ctx.moveTo(x + 1, y - 7); ctx.lineTo(x + 6, y - 2); ctx.lineTo(x + 1, y - 2); ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle = '#fff'; ctx.fillText(String(q.list.length), x, y + 0.5); }
      const label = q.name || g.who, w = ctx.measureText(label).width + 10; ctx.fillStyle = 'rgba(28,28,30,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y + r + 3, w, 15, 7) : ctx.rect(x - w / 2, y + r + 3, w, 15); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + r + 10.5);
    });
    ctx.restore();
  }
  function seeBoat() { const g = gath || trip, dx = Math.abs(g.from[0] - g.to[0]), dy = Math.abs(g.from[1] - g.to[1]); follow = null; flyTo((g.from[0] + g.to[0]) / 2 * T, (g.from[1] + g.to[1]) / 2 * T, Math.min(W / ((dx + 500) * T), H / ((dy + 500) * T))); }   // pull back so the whole crossing shows
  function drawBoats(X, Y) {                                    // the boat, on the host's map, while they are on it
    const g = gath || trip; if (!g || (g.phase !== 'boat' && g.phase !== 'boatback')) return;
    const at = boatAt(g); if (!at) return; const x = X(at[0] * T), y = Y(at[1] * T);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#0a66d8'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#7a4e32'; ctx.beginPath(); ctx.moveTo(x - 7, y - 1); ctx.lineTo(x + 7, y - 1); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x - 4, y + 4); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 0.5, y - 7, 1.5, 6);
  }
  function tellCast() {                                         // the stand-in for a server: tell the game where everyone else is
    if (!chan || !SEA || !crew.season.begun) { if (lastCast && chan) { lastCast = ''; chan.postMessage({ t: 'cast', list: [] }); } return; }
    const list = people.filter(p => !p.real && p.seen && !p.away && p.map === 'world').map(p => p.host ? { id: p.roam ? 'hostroam' : 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: p.tribe.color, x: p.x, y: p.y, dir: p.dir });
    const ev = eventNow(), challenge = !!(ev && CHALLENGE.includes(ev.kind) && run().step > 0);     // a challenge is running: the game stops finding the way for the player
    if (bodyUp) { const hl = people.filter(p => !p.roam && p.seen && !p.away && p.map === 'world' && (p.cast || p.host)).map(p => p.host ? { id: 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: p.tribe.color, x: p.x, y: p.y, dir: p.dir }), hk = JSON.stringify(hl) + challenge; if (hk !== lastHostCast || !(tick % 120)) { lastHostCast = hk; chan.postMessage({ t: 'cast', to: 'host', challenge, list: hl }); } }   // the host's own game sees everyone, the player on this device too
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
  function stepRoutes() { people.forEach(p => { if (!p.route || p.moving) return; if (p.route.length) { const q = p.route.shift(); p.x = q[0]; p.y = q[1]; p.dir = q[2]; p.pace = 2; } else { p.route = null; if (p.then) { const f = p.then; p.then = null; f(); } } }); }
  function fire(step) {                                          // the host presses the step that is now
    const r = run(), act = step[1], arg = step[2] || '';
    if (r.wait) return;
    if (act === 'cut') { const a = arg.split('|'); hostCmd({ cmd: 'cut', title: a[0], sub: a[1] || '' }); return advance(); }
    if (act === 'gather') { if (gath) return say('They are already gathered. Release them first.'); pickPlace = arg === 'tribal' ? 1 : 0; if (arg !== 'tribal') pickWho = 'all'; pickOne = null; snapMove = false; startGather(); if (gath) { r.wait = 'gather'; renderPanel(); } return; }
    if (act === 'call') { const to = gath ? gath.who : 'Everyone'; mock = mock.filter(m => !(m.kind === 'audio' && m.to === to)); mock.unshift({ kind: 'audio', name: 'Group call', to }); return advance(); }
    if (act === 'say') { hostCmd({ cmd: 'say', text: arg }); said.push(arg); if (said.length > 3) said.shift(); return advance(); }
    if (act === 'vote') { if (!gath || gath.phase !== 'locked') return say('Gather them first.'); const names = gath.list.map(o => o.p.who), hot = names.slice().sort(() => Math.random() - 0.5).slice(0, 2); tc = { votes: [], at: null, order: null, read: 0, hot }; r.wait = 'vote'; return renderPanel(); }
    if (act === 'tally') { if (!tc || !tc.votes.length) return say('Nobody has voted yet.'); tc.order = EV.readingOrder(tc.votes); tc.read = 0; return advance(); }
    if (act === 'read') { if (!tc || !tc.order) return say('Tally the votes first.'); r.wait = 'read'; return renderPanel(); }
    if (act === 'out') { const o = tc && tc.order; if (o && o.out) { hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: o.out }); const c = crew.season.cast.find(q => q.name === o.out); if (c) c.out = true; say(o.out + ' is voted out.'); } else hostCmd({ cmd: 'cut', title: 'THE TRIBE HAS SPOKEN', sub: '' }); return advance(); }
    if (act === 'swap') { reTribe(); return advance(); }
    if (act === 'release') { if (!gath) return advance(); if (gath.phase !== 'locked') return; r.wait = 'release'; return releaseGather(); }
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
    tc.at = o.p.who; const m = o.mark, path = 'd'.repeat(g.aisle - m.y) + 'r'.repeat(g.booth.x - m.x) + 'u'.repeat(g.aisle - g.booth.y);
    const back = [...path].reverse().map(c => ({ u: 'd', d: 'u', l: 'r', r: 'l' }[c])).join(''), others = g.list.filter(q => q !== o).map(q => q.p.who);
    tc.back = back;
    if (o.p.real) { hostCmd({ cmd: 'walk', path, face: 'up' }); hostCmd({ cmd: 'booth', by: o.p.who, names: others }); }
    else {
      o.p.route = routeFrom(m.x, m.y, path);
      o.p.then = () => setTimeout(() => { if (!tc) return; const k = Math.random(), pick = (k < 0.72 ? tc.hot[0] : k < 0.94 ? tc.hot[1] : others[Math.floor(Math.random() * others.length)]); castVote(o.p.who, pick === o.p.who ? tc.hot.find(n => n !== o.p.who) || others[0] : pick, null); o.p.route = routeFrom(g.booth.x, g.booth.y, back); o.p.then = () => { o.p.dir = 'up'; }; }, 1300);
    }
    renderPanel();
  }
  function castVote(by, name, ink) { if (!tc) return; tc.votes.push({ by, for: name, ink: ink || null }); tc.at = null; renderPanel(); }
  function readNext() {
    const o = tc && tc.order; if (!o || tc.read >= o.order.length) return;
    const v = o.order[tc.read++]; hostCmd({ cmd: 'vote', title: (ORD[tc.read - 1] || 'NEXT') + ' VOTE', name: v.for, ink: v.ink });
    if (tc.read >= o.order.length) { run().wait = null; run().step++; quiet(); }
    renderPanel();
  }
  function parch(v, w) {                                         // a parchment, as the host sees it: the player's own pen strokes, or (for the ones this page plays) the name
    const c = document.createElement('canvas'); c.width = 68; c.height = 36; const x = c.getContext('2d'); x.fillStyle = G.PAL[G.C.BT]; x.fillRect(0, 0, 68, 36); x.fillStyle = G.PAL[G.C.AM]; x.fillRect(0, 0, 68, 1); x.fillRect(0, 35, 68, 1);
    x.fillStyle = G.PAL[G.C.IN];
    if (v.ink && v.ink.length) v.ink.forEach(n => x.fillRect(n % 68, Math.floor(n / 68), 1, 1));
    else { x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(34, 19); x.rotate(((v.by || '').length % 5 - 2) * 0.04); x.fillText(v.for, 0, 0, 62); x.restore(); }
    c.style.cssText = 'width:' + w + 'px;height:' + Math.round(w * 36 / 68) + 'px;image-rendering:pixelated;border-radius:4px;flex:none'; return c;
  }
  function renderToday(el) {
    const s = crew.schedule, r = run(); if (!s || !EV) return;
    if (!dayOf(r.day)) r.day = 1;
    const day = dayOf(r.day), card = make('div', 'card'), head = make('div', 'row');
    const nav = (t, d) => { const b = make('button', 'btn quiet small', t); b.type = 'button'; b.disabled = !!r.wait || !dayOf(r.day + d); b.addEventListener('click', () => { r.day += d; r.ev = null; r.step = 0; tc = null; quiet(); renderPanel(); }); return b; };
    head.appendChild(nav('‹', -1)); head.appendChild(make('b', 'grow', esc(SCH.dayName(s, r.day)))).style.textAlign = 'center'; head.appendChild(nav('›', 1)); card.appendChild(head);
    if (!day.events.length) card.appendChild(make('p', 'hint', 'Nothing is scheduled today. Free play.'));
    const ev = eventNow();
    const chips = make('div', 'seg'); chips.style.marginTop = '10px';
    day.events.forEach(e => { const b = make('button', ev === e ? 'on' : '', esc(SCH.time12(e.t)) + ' · ' + esc(SCH.kind(e.kind).name)); b.type = 'button'; b.addEventListener('click', () => pickEvent(ev === e ? null : e)); chips.appendChild(b); });
    card.appendChild(chips);
    if (ev) {
      const steps = EV.stepsOf(ev.kind), tl = make('div', 'tl');
      steps.forEach((st, i) => {
        const state = i < r.step ? 'done' : i === r.step ? 'now' : 'next', row = make('div', 'tlrow ' + state);
        row.appendChild(make('i', '', state === 'done' ? '✓' : ''));
        const body = make('div', 'grow'); body.appendChild(make('div', 't', esc(st[0]) + (st[3] ? ' <span class="tag">Our call</span>' : '')));
        if (state === 'now') {
          if (st[1] === 'note') body.appendChild(make('div', 's', esc(st[2] || '')));
          if (st[1] === 'say') body.appendChild(make('div', 's', '“' + esc(st[2]) + '”'));
          if (st[1] === 'gather' && st[2] === 'tribal' && !r.wait) { const f = make('div', 'field', '<span>Which tribe</span>'); f.appendChild(segOf([['all', 'Everyone']].concat(crew.season.tribes.map((t, k) => [k, t.name])), () => pickWho, v => { pickWho = v; })); body.appendChild(f); }
          if (r.wait === 'gather' || r.wait === 'release') body.appendChild(make('div', 's', gath ? { called: 'Called. Going to the boat.', boat: 'On the boat.', walking: 'Walking to their marks.', locked: 'In place.', leaving: 'Walking back to the boat.', boatback: 'On the boat back to camp.' }[gath.phase] : ''));
          else if (r.wait === 'vote') body.appendChild(voteList());
          else if (r.wait === 'read') body.appendChild(readOut());
          else { const b = make('button', 'btn', st[1] === 'note' ? 'Done' : 'Go'); b.type = 'button'; b.id = 'stepgo'; b.style.cssText = 'margin-top:8px;min-height:46px;width:100%;font-size:16px'; b.addEventListener('click', () => fire(st)); body.appendChild(b); }
        }
        row.appendChild(body); tl.appendChild(row);
      });
      if (r.step >= steps.length) tl.appendChild(make('div', 'tlrow done', '<i>✓</i><div class="grow"><div class="t">Done.</div></div>'));
      else if (tc && tc.order && r.step > steps.findIndex(q => q[1] === 'read') && steps.some(q => q[1] === 'read')) card.appendChild(resultLine());
      card.appendChild(tl);
    }
    el.appendChild(make('h2', '', 'Today')); el.appendChild(card);
  }
  function voteList() {                                          // who has voted, and a button for each who has not: tap them in any order
    const box = make('div', ''), g = gath; box.appendChild(make('div', 's', tc.at ? tc.at + ' is at the voting booth.' : 'Tap a player to send them to the booth.'));
    const list = make('div', 'list'); list.style.marginTop = '8px';
    g.list.forEach(o => {
      const v = tc.votes.find(q => q.by === o.p.who), row = make('div', 'item'); row.appendChild(face(o.p)); row.appendChild(make('div', 'grow', '<div class="t">' + esc(o.p.who) + '</div>'));
      if (v) row.appendChild(make('span', 'tag found', 'Voted'));
      else if (tc.at === o.p.who) row.appendChild(make('span', 'tag wait', 'At the booth'));
      else { const b = make('button', 'btn small', 'Send'); b.type = 'button'; b.disabled = !!tc.at; b.className = 'btn small send' + (tc.at ? ' quiet' : ''); b.addEventListener('click', () => sendToBooth(o)); row.appendChild(b); }
      list.appendChild(row);
    });
    box.appendChild(list);
    const done = make('button', 'btn' + (tc.votes.length === g.list.length ? '' : ' quiet'), tc.votes.length === g.list.length ? 'Everyone has voted' : 'Close the voting (' + tc.votes.length + ' of ' + g.list.length + ')'); done.type = 'button'; done.id = 'votedone'; done.disabled = !!tc.at || !tc.votes.length; done.style.cssText = 'margin-top:10px;width:100%;min-height:44px';
    done.addEventListener('click', advance); box.appendChild(done); return box;
  }
  function readOut() {                                           // the votes, in the order they will be read; one press reveals the next
    const box = make('div', ''), o = tc.order, list = make('div', 'list'); list.style.marginTop = '8px';
    o.order.forEach((v, i) => { const row = make('div', 'item'); if (i < tc.read) { row.appendChild(parch(v, 96)); row.appendChild(make('div', 'grow', '<div class="t">' + esc(v.for) + '</div><div class="s">' + ORD[i].charAt(0) + ORD[i].slice(1).toLowerCase() + ' vote</div>')); } else row.appendChild(make('div', 'grow s', (ORD[i] || '').charAt(0) + (ORD[i] || '').slice(1).toLowerCase() + ' vote: not read yet')); list.appendChild(row); });
    box.appendChild(list);
    if (o.unread) box.appendChild(make('div', 's', o.unread + ' left unread: the result is certain before them.')).style.marginTop = '6px';
    const b = make('button', 'btn', 'Read the next vote'); b.type = 'button'; b.id = 'readnext'; b.style.cssText = 'margin-top:10px;width:100%;min-height:46px;font-size:16px'; b.addEventListener('click', readNext); box.appendChild(b);
    return box;
  }
  function resultLine() { const o = tc.order, n = {}; o.order.slice(0, tc.read).forEach(v => { n[v.for] = (n[v.for] || 0) + 1; }); const p = make('p', ''); p.innerHTML = (o.out ? '<b>' + esc(o.out) + '</b> is voted out. ' : '<b>A tie:</b> ' + esc(o.tie.join(' and ')) + '. A revote is not built yet. ') + esc(Object.keys(n).sort((a, b) => n[b] - n[a]).map(k => k + ' ' + n[k]).join(', ')); return p; }

  /* TO WHERE (Tom, 2026-12-02: "when looking thru the list of the places to go to can there be like a feature where u can ...
     select it once to see the map highlight? some way to smooth out the process cuz the names are hard"). Tap a place once:
     the map goes there and lights it. Tap its button: that is where the boat goes. */
  function wherePicker(el) {
    const A = allAreas(), done = v => { pickPlace = v; wherePick = false; renderPanel(); };
    const head = make('div', 'row'); head.appendChild(make('h2', '', 'To where?')); head.firstChild.style.cssText = 'flex:1;margin:0'; const x = make('button', 'btn small quiet', 'Back'); x.type = 'button'; x.id = 'whereback'; x.addEventListener('click', () => { wherePick = false; renderPanel(); }); head.appendChild(x); el.appendChild(head);
        const quick = make('div', 'quick tight'); [['camp', '\uD83C\uDFE0', 'Own camp'], [0, '\uD83C\uDFC6', PLACES[0][1]], [1, '\uD83D\uDD25', PLACES[1][1]]].forEach(q => { const r = make('button', 'arow' + (pickPlace === q[0] ? ' on' : ''), '<span class="aic">' + q[1] + '</span>' + esc(q[2])); r.type = 'button'; r.setAttribute('data-quick', q[0]); r.addEventListener('click', () => { areaSel = null; renderChips(); done(q[0]); }); quick.appendChild(r); }); el.appendChild(quick);
    areaBrowser(el, 'Choose \u203a', a => done({ name: a.name, at: a.at, area: a.b.name }));
  }
  function renderLive(part) {                                    // part 'talk': the Talk tool's half (what the host SAYS); otherwise Run (what he DOES)
    const TALK = part === 'talk', el = $(TALK ? '#tab-talk' : '#tab-live'), S = crew.season; el.innerHTML = '';
    const bigBtn = (label, cls, fn) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.style.cssText = 'width:100%;min-height:52px;font-size:17px;margin-top:10px'; b.addEventListener('click', fn); return b; };
    if (!S.begun) { const c = make('div', 'card'); c.appendChild(make('div', 't', 'No season is running')); c.appendChild(make('p', 'hint', 'Set the rules, the cast and the schedule, then press BEGIN.')); c.appendChild(bigBtn('Set up the season and BEGIN \u203a', '', () => openMenu(true, 'cast'))); el.appendChild(c); return; }
    if (TALK) return renderTalk(el, bigBtn);
    /* RUN IS FUNCTIONS (Tom, 2026-12-02): "more like functions. Host could do anything ... fire off any function to bring anyone
       anywhere ... Timeline just shows the order", and things can be fired from there too. */
    if (wherePick && liveView === 'do' && !gath && !trip) return wherePicker(el);
    if (liveView === 'both') {                                   // for the tests only: everything stacked in one panel (CREWVIEW.liveBoth)
      renderToday(el); let out = el;
    /* gather, by hand: the same thing the timeline does, whenever he wants it */
      const gc = make('div', 'card');
      if (!gath) {
        if (trip && trip.phase === 'there') {                        // THE "AT" CARD: they are there, standing where they landed
          gc.appendChild(make('p', '', '<b>' + esc(trip.who) + ' at ' + esc(trip.name) + '</b><br>Standing where they landed. Speak to them from Talk.'));
          const r1 = bigBtn('\uD83D\uDEB6 Let them roam', '', tripRoam); r1.id = 'triproam'; gc.appendChild(r1);
          const r2 = bigBtn('\u26F5 Send them home', 'quiet', tripHome); r2.id = 'triphome'; gc.appendChild(r2);
        } else if (trip) {
          gc.appendChild(make('p', '', '<b>' + esc(trip.who) + ' \u2192 ' + esc(trip.home ? 'their camp' : trip.name) + '</b><br>' + (trip.phase === 'called' ? 'Called. They are going to the boat.' : trip.phase === 'walk' ? 'Landed at ' + esc(trip.landing) + '. Walking up.' : 'On the boat.' + (trip.landing ? ' Landing at ' + esc(trip.landing) + '.' : ''))));
        } else {
        const anyArea = pickPlace && typeof pickPlace === 'object', areas = allAreas();
        const b3 = make('div', liveView === 'both' ? 'boat3' : 'boatstack'); gc.appendChild(b3);          // Who, To where, How
        b3.appendChild(make('div', 'field', '<span>Who</span>')).appendChild(segOf([['all', 'Everyone']].concat(S.tribes.map((t, i) => [i, t.name]), pickOne ? [['one', pickOne]] : []), () => pickOne ? 'one' : pickWho, v => { if (v !== 'one') { pickWho = v; pickOne = null; } }));
        /* where: one button that says where, with its icon and its island's colour; it opens the list (wherePicker) */
        const cur = anyArea ? areas.find(a => a.name === pickPlace.name && a.at.x === pickPlace.at.x && a.at.y === pickPlace.at.y) : null;
        const wb = make('button', 'wherebtn', pickPlace === 'camp' ? '<span class="aic">\uD83C\uDFE0</span><span class="grow"><b>Their own camp</b><small>Each player goes home</small></span>' : cur ? '<span class="aic">' + aIcon(cur.kind) + '</span><span class="grow"><b>' + esc(cur.name) + '</b><small>' + esc(kName(cur.kind)) + '</small></span>' + isleChip(cur.isle, 1) : anyArea ? '<span class="grow"><b>' + esc(pickPlace.name) + '</b></span>' : '<span class="aic">' + (pickPlace ? '\uD83D\uDD25' : '\uD83C\uDFC6') + '</span><span class="grow"><b>' + esc(PLACES[pickPlace][1]) + '</b><small>Built for gathering</small></span>');
        wb.type = 'button'; wb.id = 'tripto'; wb.appendChild(make('span', 's', 'Change \u203a')); if (cur) wb.style.borderLeft = '5px solid ' + isleCol(cur.isle);
        wb.addEventListener('click', () => { wherePick = true; if (cur) areaSel = cur; renderChips(); renderPanel(); });
        const wf = make('div', 'field', '<span>To where</span>'); wf.appendChild(wb); b3.appendChild(wf);
        b3.appendChild(make('div', 'field', '<span>How</span>')).appendChild(segOf([[false, '🎥 Cinematic'], [true, '⚡ Snap']], () => snapMove, v => { snapMove = v; }));
        gc.appendChild(make('p', 'hint', (snapMove ? 'Snap: they are just there, at its landing.' : 'Cinematic: the boat crosses your map; the player rides it to its landing.') + ' Or tap a \u26F5 tag on the map.'));
        const gb = bigBtn('\u26F5 Send the boat', 'quiet', startTrip); gb.id = 'gather'; gc.appendChild(gb);
        }
      } else {
        const words = { called: 'Called. They are going to the boat.', boat: 'On the boat.', walking: 'Walking to their marks.', locked: 'In place. They cannot move.', leaving: 'Walking back to the boat.', boatback: 'On the boat back to camp.' }[gath.phase];
        gc.appendChild(make('p', '', '<b>' + esc(gath.who) + ' → ' + esc(gath.place[1]) + '</b><br>' + words));
        if (gath.phase === 'locked') {
          const r = make('div', 'row'), i = make('input'), b = make('button', 'btn small', 'Say'); i.type = 'text'; i.placeholder = 'Say something to them'; i.maxLength = 90; i.className = 'grow sayline'; i.id = 'sayline'; b.type = 'button'; b.id = 'saybtn'; r.style.marginTop = '10px';
          const send = () => { const t = i.value.trim(); if (!t) return; hostCmd({ cmd: 'say', text: t }); said.push(t); if (said.length > 3) said.shift(); renderPanel(); };
          b.addEventListener('click', send); i.addEventListener('keydown', e => { if (e.key === 'Enter') send(); }); r.appendChild(i); r.appendChild(b); gc.appendChild(r);
          said.forEach(t => gc.appendChild(make('p', 'hint', '“' + esc(t) + '”')));
          if (!run().wait) { const rb = bigBtn('Release', 'warn', releaseGather); rb.id = 'release'; gc.appendChild(rb); }
        }
      }
      el.appendChild(make('h2', '', gath ? 'Gathered' : 'Send a boat')); el.appendChild(gc);
      el.appendChild(make('h2', '', 'Cut scene'));
    const cc = make('div', 'card'), cs = make('div', 'seg'); CUTS.forEach(c => { const b = make('button', '', c[0].charAt(0) + c[0].slice(1).toLowerCase()); b.type = 'button'; b.addEventListener('click', () => { hostCmd({ cmd: 'cut', title: c[0], sub: c[1] }); say('Playing for everyone: ' + c[0].toLowerCase() + '.'); }); cs.appendChild(b); }); cc.appendChild(cs); out.appendChild(cc);
      el.appendChild(make('h2', '', 'Record'));
    const rc = make('div', 'card'); const secs = rec ? Math.round((Date.now() - rec.t0) / 1000) : 0;
      const rb = bigBtn(rec ? '■ Stop  ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : '● Record', rec ? 'warn' : 'quiet', recToggle); rb.style.marginTop = '0'; rb.id = 'rec'; rc.appendChild(rb);
      if (clip && !rec) { const a = make('a', 'btn quiet small', 'Save the video (' + clip.secs + ' s)'); a.href = clip.url; a.download = 'survivor-clip.' + clip.ext; a.id = 'clip'; a.style.cssText = 'display:flex;align-items:center;justify-content:center;margin-top:10px;text-decoration:none'; rc.appendChild(a); }
      rc.appendChild(make('p', 'hint', 'The player screen on this device. No sound.'));
      out.appendChild(rc);
      renderTalk(el, bigBtn); return;
    }
    /* EVENTS (Tom, 2026-12-03: "I almost want the host to be the skilled player. Who understands the game, and who can run the game
       like a game runner ... Like a Dungeon master"; the timeline was "getting a little too granular"). Not a script: the day's
       events on the left; a few big stages for the one picked in the middle; the controls for that stage on the right.
       Everything is at hand and nothing runs by itself. */
    renderEvents(el);
  }
  let evSel = null, evStage = null;
  const EVSTAGES = { challenge: [['in', 'Bring them in'], ['play', 'Play'], ['result', 'Result'], ['home', 'Send home']], tribal: [['in', 'Bring them in'], ['talk', 'Talk'], ['vote', 'Vote'], ['read', 'Read the votes'], ['home', 'Send home']], journey: [['in', 'Bring them in'], ['home', 'Send home']], swap: [['do', 'Swap the tribes']], mail: [['do', 'Tree mail']], other: [['do', 'Do it']] };
  const evKind = k => CHALLENGE.includes(k) ? 'challenge' : k === 'tribal' || k === 'finaltc' ? 'tribal' : EVSTAGES[k] ? k : 'other';
  function renderEvents(el) {
    const S = crew.season, s = crew.schedule, r = run(); el.classList.add('colmode');
    if (s && !dayOf(r.day)) r.day = 1;
    const day = s ? dayOf(r.day) : null, NOW = [{ id: 'now-ch', t: null, kind: 'both', title: 'A challenge, now' }, { id: 'now-tc', t: null, kind: 'tribal', title: 'Tribal Council, now' }];
    const all = (day ? day.events : []).concat(NOW), ev = all.find(e => e.id === evSel) || null, K = ev ? evKind(ev.kind) : null, ST = K ? EVSTAGES[K] : [];
    if (ev && !ST.some(q => q[0] === evStage)) evStage = ST[0][0];
    const cols = make('div', 'thirds evcols'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
    /* 1. the day: its events in order, then the ones you can call any time */
    c1.appendChild(make('div', 'ch', s ? esc(SCH.dayName(s, r.day)).replace(/ · .*/, '') : 'Today'));
    if (day) day.events.forEach(e => { const k = SCH.kind(e.kind), b = make('button', 'c3b evb' + (ev === e ? ' on' : ''), '<span class="et">' + esc(SCH.time12(e.t)) + '</span>' + esc(e.title || k.name)); b.type = 'button'; b.setAttribute('data-ev', e.id); b.addEventListener('click', () => { evSel = e.id; evStage = null; renderPanel(); }); c1.appendChild(b); });
    if (day && !day.events.length) c1.appendChild(make('p', 'hint', 'Nothing planned today.'));
    c1.appendChild(make('div', 'sub', 'Any time'));
    NOW.forEach(e => { const b = make('button', 'c3b evb' + (ev === e ? ' on' : ''), esc(e.title)); b.type = 'button'; b.setAttribute('data-ev', e.id); b.addEventListener('click', () => { evSel = e.id; evStage = null; renderPanel(); }); c1.appendChild(b); });
    /* 2. the stages of the one picked */
    c2.appendChild(make('div', 'ch', ev ? 'Stages' : 'Stages'));
    if (!ev) c2.appendChild(make('p', 'hint', 'Pick an event.'));
    ST.forEach(([k, n], i) => { const b = make('button', 'c3b stb' + (k === evStage ? ' on' : ''), '<span class="sn">' + (i + 1) + '</span>' + esc(n)); b.type = 'button'; b.setAttribute('data-stage', k); b.addEventListener('click', () => { evStage = k; renderPanel(); }); c2.appendChild(b); });
    /* 3. the controls for that stage */
    const foot = make('div', ''), big = (label, cls, fn, id) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); foot.appendChild(b); return b; };
    const stName = ev ? (ST.find(q => q[0] === evStage) || [0, ''])[1] : 'Controls';
    c3.appendChild(make('div', 'ch', esc(stName)));
    const status = () => { if (gath) c3.appendChild(make('p', '', '<b>' + esc(gath.who) + ' → ' + esc(gath.place[1]) + '</b><br>' + ({ called: 'Called. Going to the boat.', boat: 'On the boat.', walking: 'Walking to their marks.', locked: 'In place.', leaving: 'Walking back to the boat.', boatback: 'On the boat back to camp.' }[gath.phase] || ''))); };
    const sayLine = () => { const row = make('div', 'row'), i = make('input'), b = make('button', 'btn small', 'Say'); i.type = 'text'; i.placeholder = 'Say something to them'; i.maxLength = 90; i.className = 'grow sayline'; i.id = 'sayline'; b.type = 'button'; b.id = 'saybtn'; const send = () => { const t = i.value.trim(); if (!t) return; hostCmd({ cmd: 'say', text: t }); said.push(t); if (said.length > 3) said.shift(); renderPanel(); }; b.addEventListener('click', send); i.addEventListener('keydown', e => { if (e.key === 'Enter') send(); }); row.appendChild(i); row.appendChild(b); c3.appendChild(row); said.forEach(t => c3.appendChild(make('p', 'hint', '“' + esc(t) + '”'))); };
    const quickSay = list => { const g = make('div', 'seg'); list.forEach(t => { const b = make('button', '', esc(t)); b.type = 'button'; b.addEventListener('click', () => { hostCmd({ cmd: 'say', text: t }); said.push(t); if (said.length > 3) said.shift(); renderPanel(); }); g.appendChild(b); }); c3.appendChild(g); };
    const go = (step) => { const rr = run(); rr.wait = null; fire(step); };
    if (!S || !S.begun) c3.appendChild(make('p', 'hint', 'Begin a season first.'));
    else if (!ev) c3.appendChild(make('p', 'hint', 'Pick an event on the left, then a stage. Nothing runs by itself: you run it.'));
    else if (evStage === 'in') {
      status();
      if (!gath) {
        const f1 = make('div', 'field', '<span>Who</span>'); f1.appendChild(segOf([['all', 'Everyone']].concat(S.tribes.map((t, i) => [i, t.name])), () => pickWho, v => { pickWho = v; pickOne = null; })); c3.appendChild(f1);
        const f2 = make('div', 'field', '<span>How</span>'); f2.appendChild(segOf([[false, '🎥 Cinematic'], [true, '⚡ Snap']], () => snapMove, v => { snapMove = v; })); c3.appendChild(f2);
        c3.appendChild(make('p', 'hint', 'To ' + esc(PLACES[K === 'tribal' ? 1 : 0][1]) + '. They stand on their marks, tribe by tribe.'));
        big('Bring them in', '', () => { pickPlace = K === 'tribal' ? 1 : 0; pickOne = null; startGather(); renderPanel(); }, 'evbring');
      } else c3.appendChild(make('p', 'hint', gath.phase === 'locked' ? 'Everyone is on their mark. Next stage when you are ready.' : 'On their way.'));
    } else if (evStage === 'play') {
      status(); c3.appendChild(make('p', 'hint', 'The challenge itself plugs in later. Run it your way, and call it.'));
      quickSay(['Survivors ready?', 'Go!', 'We have a winner!']); sayLine();
    } else if (evStage === 'result') {
      c3.appendChild(make('p', 'hint', 'Who won?'));
      const g = make('div', 'seg'); S.tribes.forEach((t, i) => { const b = make('button', ev.won === t.name ? 'on' : '', esc(t.name)); b.type = 'button'; b.setAttribute('data-won', i); b.addEventListener('click', () => { ev.won = t.name; quiet(); hostCmd({ cmd: 'cut', title: t.name + ' WINS', sub: SCH.kind(ev.kind).name.toUpperCase() }); renderPanel(); }); g.appendChild(b); }); c3.appendChild(g);
      if (ev.won) c3.appendChild(make('p', '', '<b>' + esc(ev.won) + '</b> won. Give a reward from Items if there is one.'));
    } else if (evStage === 'talk') {
      status(); if (!gath) c3.appendChild(make('p', 'hint', 'Bring them in first.'));
      big('📞 Open the group call', 'quiet', () => { const to = gath ? gath.who : 'Everyone'; mock = mock.filter(m => !(m.kind === 'audio' && m.to === to)); mock.unshift({ kind: 'audio', name: 'Group call', to }); if (mock.length > 4) mock.pop(); renderPanel(); }, 'evcall');
      sayLine();
    } else if (evStage === 'vote') {
      if (!gath || gath.phase !== 'locked') c3.appendChild(make('p', 'hint', 'Bring them in first: they vote from their marks.'));
      else if (!tc) big('Open the vote', '', () => go(['Open the vote', 'vote']), 'evvote');
      else { c3.appendChild(voteList()); if (tc.votes.length && !tc.order) big('Tally the votes', 'quiet', () => { go(['Tally', 'tally']); evStage = 'read'; renderPanel(); }, 'evtally'); }
    } else if (evStage === 'read') {
      if (!tc || !tc.votes.length) c3.appendChild(make('p', 'hint', 'Nobody has voted yet.'));
      else { if (!tc.order) go(['Tally', 'tally']); if (tc.order) { if (run().wait !== 'read' && tc.read < tc.order.order.length) { run().wait = 'read'; } c3.appendChild(readOut()); if (tc.read >= tc.order.order.length) { c3.appendChild(resultLine()); big('🔥 The tribe has spoken', 'warn', () => { go(['Out', 'out']); renderPanel(); }, 'evout'); } } }
    } else if (evStage === 'home') {
      status(); if (gath && gath.phase === 'locked') big('⛵ Send them home', '', () => { releaseGather(); renderPanel(); }, 'release'); else if (!gath) c3.appendChild(make('p', 'hint', 'Everyone is home.'));
    } else if (evStage === 'do') {
      if (K === 'swap') { c3.appendChild(make('p', 'hint', 'Everyone is dealt into new tribes and goes to a new camp.')); big('Swap the tribes', 'warn', () => { reTribe(); renderPanel(); }, 'evswap'); }
      else if (K === 'mail') { c3.appendChild(make('p', 'hint', 'Write tree mail from Talk (not built yet). This plays its title for everyone.')); big('📬 Tree mail is here', 'quiet', () => { hostCmd({ cmd: 'cut', title: 'TREE MAIL', sub: 'SOMETHING WAITS AT CAMP' }); }, 'evmail'); }
      else c3.appendChild(make('p', 'hint', esc((EV.stepsOf(ev.kind)[0] || [])[2] || 'Run it your way.')));
    }
    framed(c1, 'ev:day:' + r.day, { acts: s ? [['‹', () => { if (dayOf(r.day - 1)) { r.day--; evSel = null; renderPanel(); } }], ['›', () => { if (dayOf(r.day + 1)) { r.day++; evSel = null; renderPanel(); } }]] : [] });
    framed(c2, 'ev:st:' + evSel); framed(c3, 'ev:c:' + evSel + ':' + evStage, { foot: foot.children.length ? foot : null });
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
  }
  /* TALK (Tom, 2026-12-02: "tree mail probably should be under the talk area"): everything the host says. */
  function renderTalk(el, bigBtn) {
    const S = crew.season, there = trip && trip.phase === 'there', saying = (gath && gath.phase === 'locked') || there;
    /* TALK AS FRAMES (Tom, 2026-12-03: "all of the tabs ... one consistent method"): Say it now | Tree mail | Calls and chats,
       three frames side by side, each with its own head and its own scrolling body. */
    const framesOn = !el.classList.contains('stacked') && el.id === 'tab-talk';
    const top = make('div', framesOn ? 'thirds talkcols' : ''), c1 = make('div', framesOn ? 'c3' : ''), c2 = make('div', framesOn ? 'c3' : ''), c3 = make('div', framesOn ? 'c3 wide' : ''); top.appendChild(c1); top.appendChild(c2); top.appendChild(c3); el.appendChild(top);
    if (framesOn) { el.classList.add('colmode'); top.style.gridTemplateColumns = saying ? '1.5fr 0.8fr 1fr' : '1fr 0.9fr 1.2fr'; }
    c1.appendChild(make(framesOn ? 'div' : 'h2', framesOn ? 'ch' : '', '\uD83D\uDCE3 Say it now'));
    const sc = make('div', 'card');
    if (saying) {
      const r = make('div', 'row'), i = make('input'), b = make('button', 'btn small', 'Say'); i.type = 'text'; i.placeholder = 'Say something to them'; i.maxLength = 90; i.className = 'grow sayline'; b.type = 'button';
      const send = () => { const t = i.value.trim(); if (!t) return; hostCmd({ cmd: 'say', text: t }); said.push(t); if (said.length > 3) said.shift(); renderPanel(); };
      b.addEventListener('click', send); i.addEventListener('keydown', e => { if (e.key === 'Enter') send(); }); r.appendChild(i); r.appendChild(b); sc.appendChild(r);
      sc.appendChild(make('p', 'hint', there ? 'Heard by ' + esc(trip.who) + ', standing at ' + esc(trip.name) + '.' : 'Heard by ' + esc(gath.who) + ', gathered at ' + esc(gath.place[1]) + '.')); said.forEach(t => sc.appendChild(make('p', 'hint', '\u201c' + esc(t) + '\u201d')));
    } else sc.appendChild(make('p', 'hint', 'To players you sent somewhere and are holding. Send a boat from Run first.'));
    c1.appendChild(sc);
    { const h = make(framesOn ? 'div' : 'h2', framesOn ? 'ch' : '', '\uD83D\uDCEC Tree mail '); h.appendChild(make('span', 'tag', 'Not built')); c2.appendChild(h); const c = make('div', 'card'); c.appendChild(make('p', 'hint', 'Not built yet. The schedule still has its tree mail step.')); c2.appendChild(c); }
    /* calls and chats: sound only (Tom: everyone is in the game as their avatar; no faces). What the buttons would do, once Discord is behind them */
    const h = make(framesOn ? 'div' : 'h2', framesOn ? 'ch' : '', '\uD83D\uDCDE Calls and chats '); h.appendChild(make('span', 'tag', 'Mock')); c3.appendChild(h);
    const dc = make('div', 'card'), ts = make('select', 'camp'), mt = String(mockTo).replace(/^Confessional: /, ''), who = sel && sel.who && person(sel.who) && person(sel.who).cast ? sel.who : person(mt) && person(mt).cast ? mt : null;
    ['Everyone'].concat(S.tribes.map(t => t.name), who ? [who, 'Confessional: ' + who] : []).forEach(n => { const o = make('option'); o.value = o.textContent = n; ts.appendChild(o); });
    if (![...ts.options].some(o => o.value === mockTo)) mockTo = 'Everyone'; ts.value = mockTo; ts.id = 'mockto'; ts.addEventListener('change', () => { mockTo = ts.value; });
    dc.appendChild(line('With', ts));
    const br = make('div', 'seg'); br.style.marginTop = '10px'; [['Call', 'audio'], ['Chat', 'chat']].forEach(k => { const b = make('button', '', k[0]); b.type = 'button'; b.addEventListener('click', () => { mock = mock.filter(m => !(m.to === mockTo && m.kind === k[1])); mock.unshift({ kind: k[1], name: k[1] === 'audio' ? (/^Conf|^[A-Z]+$/.test(mockTo) && mockTo !== 'Everyone' && !S.tribes.some(t => t.name === mockTo) ? 'Call' : 'Group call') : 'Chat', to: mockTo }); if (mock.length > 4) mock.pop(); renderPanel(); }); br.appendChild(b); }); dc.appendChild(br);
    dc.appendChild(make('p', 'hint', 'Sound only: everyone is in the game as their avatar.' + (who ? '' : ' Tap a player on the map to call them, or to open their confessional.')));
    c3.appendChild(dc);
    if (mock.length) { const list = make('div', 'list'); list.style.marginTop = '10px'; mock.forEach(m => { const row = make('div', 'item'); row.appendChild(make('div', 'grow', '<div class="t">' + esc(m.name) + ' · ' + esc(m.to) + '</div><div class="s">Production is in it.</div>')); const x = make('button', 'btn warn small', 'End'); x.type = 'button'; x.addEventListener('click', () => { mock = mock.filter(o => o !== m); renderPanel(); }); row.appendChild(x); list.appendChild(row); }); c3.appendChild(list); }
    if (framesOn) { framed(c1, 'talk:say'); framed(c2, 'talk:mail'); framed(c3, 'talk:calls'); }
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
  function face(p) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(G.sprite(p.real && !p.pack ? p.bare : p.style, 'down', 0), 0, 0); return c; }

  /* ---------------- the map view: drag, pinch, wheel, buttons ---------------- */
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (r.width === W && r.height === H && d === dpr) return;
    const first = !W, oW = W, oH = H; W = r.width; H = r.height; dpr = d; if (!first) { view.x += (W - oW) / 2; view.y += (H - oH) / 2; }   // the middle stays the middle when the panel opens or shuts (no jump)
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    minS = Math.min(W / mapW(), H / mapH()) * 0.9;
    if (first) fitAll(true); else clamp();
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
    if (now) { Object.assign(view, to); clamp(); fly = null; } else fly = { from: Object.assign({}, view), to, t: 0 };
  }
  const fitAll = now => flyTo(mapW() / 2, mapH() / 2, minS / 0.9 * 0.96, now);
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
    const chips = $('#rooms'), side = $('#roambox'); chips.innerHTML = ''; side.innerHTML = '';
    const add = (box, id, icon, word, fn, on) => { const b = make('button', 'mini' + (on ? ' on' : ''), '<i>' + icon + '</i>' + word); b.type = 'button'; b.id = id; b.setAttribute('aria-label', word); b.addEventListener('click', fn); box.appendChild(b); return b; };
    if (G.ISLAND_SET && G.ISLAND_SET.bounds) add(chips, 'bounds', '\uD83D\uDFE5', 'Bounds', boundsSwitch, showBounds || !!areaSel);     // the red bounds of every area: his to switch on and off
    if (follow && follow !== 'YOU' && !centred()) { const p = person(follow); add(chips, 'following', '\uD83D\uDC41\uFE0F', (p ? p.who : '') + ' \u2715', () => { follow = null; renderChips(); renderPanel(); }, true).classList.add('wide'); }
    add(side, 'roam', '\uD83D\uDEB6', 'Roam', () => { roam = !roam; if (armed) disarm(); if (!roam) { roamTo = steer = null; } else if (roamer) follow = roamer.who; renderChips(); say(roam ? (roamer ? 'Roam is on. Tap to walk or to place yourself.' : 'Roam is on. Tap the map where you want to stand.') : 'Roam is off. Taps select things again.'); }, roam);
    if (roamer) {
      add(side, 'reframe', '\uD83C\uDFAF', 'Reframe', () => { follow = roamer.who; flyTo(roamer.px + 8, roamer.py + 8, Math.max(2, closeUp())); renderChips(); });
      add(side, 'roamuse', '\u270B', 'Use', roamUse);
      add(side, 'roamout', '\u2716\uFE0F', 'Out', roamOut);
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
  cv.addEventListener('dblclick', e => { e.preventDefault(); const wx = (e.offsetX - view.x) / view.s, wy = (e.offsetY - view.y) / view.s; flyTo(wx, wy, view.s * 1.8); });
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
    const r = spotOf(sx, sy);
    if (roam && !armed) return roamTap(r);
    if (boatPicking() && !armed) { const hitK = tagHit(sx, sy); if (hitK && hitK[0] === '#') { fitLandings(hitK.slice(1)); return; } const id = hitK; if (id) { const L = LANDINGS.find(q => q.id === id); pickPlace = { name: L.name, at: landingAt(L), landing: L.id }; pickOne = pickOne || null; wherePick = false; renderPanel(); say('The boat goes to ' + L.name + '.'); return; } }
    if (follow && follow !== 'YOU' && !armed) { follow = null; renderChips(); renderPanel(); }      // tapping the map lets go of the player he was following
    if (armed) {
      if (mode === 'island' && view.s * T < 6) { flyTo((sx - view.x) / view.s, (sy - view.y) / view.s, 2); return say('Closer now. Tap the exact spot.'); }   // too far out to aim: the first tap brings him in on that place
      const no = canPlace(r); if (no) return say(no);
      if (armed.move) { const c = thing(armed.move); if (c) { c.map = r.map; c.x = r.x; c.y = r.y; sel = { thing: c.id }; say('Moved.'); } }
      else {
        const c = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), map: r.map, x: r.x, y: r.y, kind: pick.smart && pick.holds && !isCamp(armed.kind) ? 'rack' : armed.kind, holds: isCamp(armed.kind) ? null : holdOf(pick), need: pick.need, found: null }; if (c.kind === 'rack') { c.smart = true; c.held = null; }
        crew.things.push(c); sel = null;                            // no card after a drop: the map stays clear for the next one. Tap the thing to see its card
        say(isCamp(c.kind) ? cap(kindName(c.kind)) + ' placed. It is cold: it needs firewood and a light.' : c.kind === 'rack' ? cap(typeName(c.holds)) + ' on its rack. That is its home.' : cap(kindName(c.kind)) + ' placed ' + 'on ' + big() + (c.holds ? '. It hides ' + aHold(c.holds) + '.' : '. Nothing inside yet.'));
      }
      disarm(); save(); return;
    }
    if (layers.people) {                                        // a person first: they stand on top of everything
      const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s;
      const p = people.find(q => q.seen && inMode(q.map) && wx >= q.px - 2 && wx < q.px + 18 && wy >= q.py - 4 && wy < q.py + 18);
      if (p) { sel = { who: p.who }; setTab('cast'); renderCard(); return; }
    }
    if (r) {
      /* EASIER TO TAP (Tom, 2026-12-02: "things need to be easier to grab and remove one by one even when faded out"): a tap a little
         off still finds the nearest thing, a thing a player left lying, or a mat, within a finger's width */
      const reach = Math.max(1, Math.min(6, Math.round(14 / (T * view.s)))), near = [];
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) near.push([r.x + dx, r.y + dy, dx * dx + dy * dy]);
      near.sort((a, b) => a[2] - b[2]);
      for (const [x, y] of near) {
        const c = thingAt(r.map, x, y); if (c) { sel = { thing: c.id }; renderCard(); renderPanel(); return; }
        const g = groundList().find(q => q.x === x && q.y === y); if (g) { sel = { ground: [x, y, g.item, g.by || 'Someone'] }; renderCard(); return; }
        const m = matsList().find(q => q.x === x && q.y === y); if (m) { sel = { who: m.who, mat: true }; renderCard(); return; }
        const pk = packsList().find(q => q.x === x && q.y === y); if (pk) { sel = { who: pk.who, pack: true }; renderCard(); return; }
      }
      const c = thingAt(r.map, r.x, r.y);
      if (c) { sel = { thing: c.id }; renderCard(); renderPanel(); return; }
      if (tileOf(r.map, r.x, r.y) === 'b' && (r.map !== 'world' || view.s * T >= 6)) { sel = { spot: [r.map, r.x, r.y] }; renderCard(); return; }
    }
    if (r && r.map === 'world' && view.s * T >= 6 && !solid(tileOf('world', r.x, r.y))) { sel = { place: [r.x, r.y] }; renderCard(); return; }   // a clear spot out on the island: the host can put the player there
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
    $('span', bar).textContent = a.move ? 'Tap where to move it' : 'Tap the map: ' + kindName(a.kind) + (pick.holds ? ' with ' + aHold(holdOf(pick)) + ' inside' : ', empty');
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
  ['touchstart', 'pointerdown'].forEach(k => $('#panel').addEventListener(k, () => { panelTouch = true; }, { passive: true })); ['touchend', 'touchcancel', 'pointerup'].forEach(k => $('#panel').addEventListener(k, () => { setTimeout(() => { panelTouch = false; }, 600); }, { passive: true }));
  function draw() {
    requestAnimationFrame(draw);
    if (!base) return;
    tick++; movePeople(); stepGather(); stepTrip(); stepRoutes(); if (!(tick % 12)) tellCast();
    if (wrap.clientWidth < 4) return;                            // only the game is showing
    resize();
    if (!(tick % 120)) watchRacks();
    if (!(tick % 30)) { scoreTick(); if (tab === 'cast' && crew.season && crew.season.begun) { const src = scoreSources(); crew.season.tribes.forEach((tr, ti) => { const m = src.filter(q => q.tribe === tr), a = document.querySelector('#tab-cast [data-tot="' + ti + '"]'), b = document.querySelector('#tab-cast [data-rate="' + ti + '"]'); if (a) a.textContent = nice(m.reduce((x, q) => x + q.v, 0)); if (b) b.textContent = '+' + m.reduce((x, q) => x + q.rate, 0) + '/h'; }); }   // the score updates where it stands; the list is not redrawn (Tom: Tribes was "jumping")
 if (tab === 'score' && !document.body.classList.contains('shut') && !(tick % 120) && !panelTouch) renderScore(); }   // fresh every 2 s, never under a finger
    if (!(tick % 30)) { const pill = $('#live'), on = live(), you2 = person('YOU'); pill.className = 'pill' + (on ? ' on' : ''); pill.textContent = on ? 'Game live' : 'Game not started'; const dot = $('#dot'); dot.className = on ? 'on' : ''; dot.title = pill.textContent; if (((tab === 'cast' && inRoom() && scoreOpen != null) || (tab === 'live' && (rec || gath || trip))) && !(tick % 60) && !panelTouch && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) renderPanel(); }
    const risk = riskOn();
    if (fly) { fly.t += 1 / 20; const k = Math.min(1, fly.t), e = 1 - Math.pow(1 - k, 3); ['s', 'x', 'y'].forEach(a => { view[a] = fly.from[a] + (fly.to[a] - fly.from[a]) * e; }); if (k >= 1) { fly = null; clamp(); } }
    if (follow) { const p = person(follow); if (p && p.seen) { view.x += (W / 2 - (p.px + 8) * view.s - view.x) * 0.15; view.y += (H / 2 - (p.py + 8) * view.s - view.y) * 0.15; } }
    const s = view.s, X = wx => Math.round(view.x + wx * s), Y = wy => Math.round(view.y + wy * s);
    if (T * s < 4.6) farOut = true; else if (T * s > 5.4) farOut = false;   // far or close, with a little give between, so a pinch near the line does not flicker between the two
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = mode === 'island' ? '#2866a8' : '#1d5c57'; ctx.fillRect(0, 0, W, H);
    drawIsland(s, X, Y);
    if (risk) { drawRisk(X, Y); return; }   // the board view while people travel: only them
    const tile = (pic, map, x, y, a) => { const q = wpx(map, x, y); if (a != null) ctx.globalAlpha = a; ctx.drawImage(pic, X(q[0]), Y(q[1]), Math.ceil(T * s), Math.ceil(T * s)); ctx.globalAlpha = 1; };
    const ring = (map, x, y, color) => { const q = wpx(map, x, y); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.strokeRect(X(q[0]) - 2, Y(q[1]) - 2, Math.ceil(T * s) + 4, Math.ceil(T * s) + 4); };
    /* sleeping mats */
    if (layers.mats) matsList().forEach(m => tile(bigPic('mat'), m.map, m.x, m.y));
    /* what the crew has placed */
    crew.things.forEach(c => { if (c.kind !== 'spot' && inMode(c.map)) tile(bigPic((c.kind === 'rack' || isCamp(c.kind)) && G.ISLAND.lays ? G.ISLAND.lays(c) : c.kind), c.map, c.x, c.y); });
    /* a backpack the player has set down */
    const you = person('YOU');
    if (you && you.seen && you.packAt && inMode(you.packAt.map) && (you.packAt.map === 'world' || maps[you.packAt.map])) { const q = wpx(you.packAt.map, you.packAt.x, you.packAt.y); ctx.drawImage(G.itemIcon('pack'), X(q[0] + 4), Y(q[1] + 5), Math.ceil(8 * s), Math.ceil(8 * s)); }
    /* what players have left lying about (a coconut that fell, a grub, a thing set down): the host sees it and can take it away */
    groundList().forEach(g => { const q = wpx('world', g.x, g.y), ic = G.itemIcon(g.item); if (ic) ctx.drawImage(ic, X(q[0] + 4), Y(q[1] + 5), Math.max(4, Math.ceil(8 * s)), Math.max(4, Math.ceil(8 * s))); });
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
    if (!(SEA && crew.season.begun)) {     // where a new player starts (once a season has begun, the tribes' badges say where the camps are)
      const g = G.islandGate(), gx = X(g.x * T + 8), gy = Y(g.y * T + 8);
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#d6453d'; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(28,28,30,.82)'; const w = ctx.measureText('Start').width + 10; ctx.fillRect(gx - w / 2, gy + 9, w, 16); ctx.fillStyle = '#fff'; ctx.fillText('Start', gx, gy + 17.5);
    }
    /* people: where they have been, where they are, who they are */
    ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (layers.people) people.forEach(p => {
      if (!p.seen || p.away || !inMode(p.map)) return;
      const on = !p.real || live(), picked = sel && sel.who === p.who;
      p.trail.forEach((t, i) => { if (t[0] !== p.map) return; const q = wpx(t[0], t[1], t[2]); ctx.globalAlpha = (i + 1) / p.trail.length * 0.75; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(q[0] + 8), Y(q[1] + 12), Math.max(2, 1.6 * s), 0, 6.3); ctx.fill(); });
      ctx.globalAlpha = on ? 1 : 0.5;
      const style = p.real && !p.pack ? p.bare : p.style, frame = p.moving ? ((Math.floor(tick / 9) & 1) ? 1 : 2) : 0;
      if (picked) { ctx.strokeStyle = '#0a66d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 9), 12 * s, 0, 6.3); ctx.stroke(); }
      const big = Math.max(Math.ceil(T * s), 18);                     // a person never shrinks below 18 px on the screen: far out they stand taller than the land, like a pin on a phone map
      if (!farOut) ctx.drawImage(G.sprite(style, p.dir, frame), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else if (!(p.tribe && !p.real && !picked)) ctx.drawImage(G.sprite(style, p.dir, frame), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else { if (p.tribe && !p.real && !picked) { ctx.globalAlpha = 1; return; } ctx.fillStyle = '#0a66d8'; ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 8), 6, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }   // far out: a dot for the player and whoever is picked; the rest of a tribe is one badge (below)
      const name = p.who + (p.real && !on ? ' (last seen)' : ''), w = ctx.measureText(name).width + 10, lx = X(p.px + 8), ly = Y(p.py) - 9;
      ctx.fillStyle = p.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; if (p.tribe) { ctx.fillStyle = G.PAL[p.tribe.color]; ctx.beginPath(); ctx.arc(lx - w / 2 - 3, ly, 5, 0, 6.3); ctx.fill(); ctx.fillStyle = p.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; } ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx - w / 2, ly - 8, w, 16, 8) : ctx.rect(lx - w / 2, ly - 8, w, 16); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(name, lx, ly + 0.5); ctx.globalAlpha = 1;
    });
    /* the hard bounds of every area, in red, while he is in Setup (Tom, 2026-12-01: "show me with those red lines the HARD BOUNDS of every area. then we can start refining them") */
    let farTags = [];
    if (areaSel) { ctx.beginPath(); areaSel.b.line.forEach((q, i) => { const x = X(q[0] * T), y = Y(q[1] * T); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.globalAlpha = 0.32; ctx.fillStyle = isleCol(areaSel.isle); ctx.fill(); ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#e02020'; ctx.lineWidth = 3.5; ctx.stroke(); }
    const boatMode = boatPicking();
    if (mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && (wherePick && tab === 'live' || tab === 'areas') && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') && !boatMode) { if (farOut) farTags = isleTags(X, Y); else drawIsles(X, Y); }
    if (boatMode) farTags = farTags.concat(landingTags(X, Y));   // the area chosen in the Areas tool
    if (mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && showBounds) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#e02020'; ctx.lineWidth = 2; ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      G.ISLAND_SET.bounds.forEach(b => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9; ctx.beginPath();
        b.line.forEach((q, i) => { const x = X(q[0] * T), y = Y(q[1] * T); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.closePath(); if (x1 - x0 > 14) ctx.stroke();                 // far out a small area is only a red knot: leave it off until it can be read
        if (x1 - x0 > 56 && x1 > 0 && x0 < W) { ctx.globalAlpha = Math.min(1, (x1 - x0 - 56) / 28); const name = b.name.replace(/^[A-Z]+: /, ''), w = ctx.measureText(name).width + 8; ctx.fillStyle = '#e02020'; ctx.fillRect((x0 + x1) / 2 - w / 2, y0 - 8, w, 15); ctx.fillStyle = '#fff'; ctx.fillText(name, (x0 + x1) / 2, y0); ctx.globalAlpha = 1; }   // an area's name fades in as the area grows, not pops
      });
    }
    drawBoats(X, Y);
    /* far out, each tribe is one badge at its camp: its color, its name, how many are there */
    if (layers.people && mode === 'island' && farOut && SEA && crew.season.begun) crew.season.tribes.forEach(tr => {
      const ps = people.filter(p => p.tribe === tr && p.seen && !p.away && p.map === 'world'); if (!ps.length) return;
      farTags.push({ id: 't' + tr.name, text: tr.name + ' ' + ps.length, ax: X(ps.reduce((a, p) => a + p.px, 0) / ps.length + 8), ay: Y(ps.reduce((a, p) => a + p.py, 0) / ps.length + 8), r: 4, col: G.PAL[tr.color], dot: true });
    });
    seaTags(farTags.filter(t => t.ax > -40 && t.ax < W + 40 && t.ay > -40 && t.ay < H + 40));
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
  const TOOL_TAB = { run: 'live', events: 'live', tribes: 'cast', score: 'score', items: 'place', players: 'cast', talk: 'talk', areas: 'areas' };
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
  $('#tabs').addEventListener('click', e => { const t = e.target.getAttribute('data-tab'); if (t) setTab(t); else if (e.target.id === 'gear') openMenu(false); });
  $('#menubtn').addEventListener('click', () => openMenu(true));

  /* ---------------- one page, two sides: show both, or only the game, or only the crew view ---------------- */
  const narrow = () => matchMedia('(max-width: 760px), (max-height: 520px)').matches;   // a phone, either way up
  function show(what) {
    if (what === 'both' && narrow()) what = 'crew';              // a phone shows one side at a time: the host's map first
    $('main').setAttribute('data-show', what);
    document.querySelectorAll('#show button, #bar button').forEach(b => b.classList.toggle('on', b.getAttribute('data-show') === what));
    if (what !== 'crew') { try { $('#game').contentWindow.focus(); } catch (e) { /* fine */ } }
  }
  [$('#show'), $('#bar')].forEach(n => n.addEventListener('click', e => { const w = e.target.getAttribute('data-show'); if (w) show(w); }));
  /* held upright, the panel is a sheet over the map: drag the grip, or tap it, for small, half or tall */
  const panel = $('#panel'), grip = $('#grip'), SHEET = [0.1, 0.46, 0.86];
  let sheet = 1, pull = null;
  const sheetOn = () => getComputedStyle(grip).display !== 'none';
  /* how tall the phone's keyboard is, for lifting the sheet and the card clear of it */
  { const vv = window.visualViewport, kb = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(window.innerHeight - (vv ? vv.height + vv.offsetTop : window.innerHeight))) + 'px'); if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); } kb(); }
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
  const AKIND = [['camp', 'Camp'], ['tribal', 'Tribal Council'], ['arena', 'Challenge arena'], ['reward', 'Reward'], ['twist', 'Twist or exile'], ['marooning', 'Marooning'], ['landing', 'Pier or landing'], ['wild', 'Wild'], ['local', 'Village'], ['crew', 'Crew'], ['base', 'Base'], ['guard', 'Gate'], ['closed', 'Closed']];
  const AISLE = ['Tavua', 'Monuriki', 'Monu', 'Mana', 'Yanuya', 'Yadua', 'Sandbank'];
  /* Tom, 2026-12-02: "the names of the islands and the areas ... better labeled on the buttons with a small very clear icon.
     and also color coding the islands could help on a macro level." One colour an island, one icon a type of area; the
     list, the picker in Send a boat and the map all use these two tables and nothing else. */
  const ISLE_COL = { Tavua: '#0c8599', Monuriki: '#1c7ed6', Monu: '#7048e8', Mana: '#e8590c', Yanuya: '#b8860b', Yadua: '#c2255c', Sandbank: '#5c677d' };
  const AICON = { camp: '\uD83C\uDFD5\uFE0F', tribal: '\uD83D\uDD25', arena: '\uD83C\uDFC6', reward: '\uD83C\uDF81', twist: '\uD83C\uDF00', marooning: '\u26F5', landing: '\u2693', wild: '\uD83C\uDF34', local: '\uD83C\uDFD8\uFE0F', crew: '\uD83C\uDFA5', base: '\uD83C\uDFE2', guard: '\uD83D\uDEA7', closed: '\u26D4' };
  const isleCol = i => ISLE_COL[i] || '#5c677d', aIcon = k => AICON[k] || '\uD83D\uDCCD', kName = k => (AKIND.find(q => q[0] === k) || [k, k])[1];
  const isleChip = (i, small) => '<span class="isle' + (small ? ' sm' : '') + '" style="background:' + isleCol(i) + '">' + esc(i) + '</span>';
  let wherePick = false, isleOnly = null;                       // Send a boat's "To where" list is open; and the one island it is cut down to
  const ASHORT = { camp: 'Camp', tribal: 'Tribal', arena: 'Challenge', reward: 'Reward', twist: 'Twist', marooning: 'Marooning', landing: 'Pier', wild: 'Wild', local: 'Village', crew: 'Crew', base: 'Base', guard: 'Gate', closed: 'Closed' };
  let kindOnly = null, itemCat = 'Food', itemSel = null, scoreOpen = null; const movePick = new Set([0, 1, 2, 3, 4, 5]), moveOpen = new Set();   // Move: the tribes ticked (all to start), and the ones opened to their players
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
  const packOf = p => { const bag = (crew.season.packs || {})[p.cast.id] || {}; return HOLDS.filter(q => q[0] && bag[q[0]]).map(q => q[1] + ' \u00d7' + bag[q[0]]); };

  /* AREAS: THIRDS (Tom, 2026-12-03, from three test layouts: "C, for sure ... this is like turning one card into three cards.
     And I want the margins to be even tighter ... we're a data heavy game"). Island | Type | Place side by side, each
     column narrowing the next. Tap a place: it lights on the map, and the one action for it sits in the bar at the foot.
     The same in Areas and in Send a boat's "To where". */
  const rankK = k => { const i = AKIND.findIndex(q => q[0] === k); return i < 0 ? 99 : i; };
  function lightArea(a) {                                         // light it on the map without rebuilding the panel, in the part of the map the panel leaves showing
    areaSel = a; follow = null; const pn = $('#panel'), cv0 = cv.getBoundingClientRect(), pr = pn && !document.body.classList.contains('shut') ? pn.getBoundingClientRect() : null;
    const seen = pr && pr.top > cv0.top + 80 && pr.top < cv0.bottom ? pr.top - cv0.top : H, w = (a.box[2] - a.box[0] + 20) * T, h = (a.box[3] - a.box[1] + 20) * T, sc = Math.max(0.12, Math.min(3, W / w, seen / h));
    flyTo(a.at.x * T, a.at.y * T + (H - seen) / 2 / Math.max(minS, Math.min(8, sc)), sc); renderChips(); }
  function goBar(a, doName, doIt) {                              // the one action for what is lit, at the foot
    const f = make('div', 'gobar'); if (!a) { f.appendChild(make('span', 'hint', 'Tap a place to light it on the map.')); return f; }
    f.appendChild(make('span', 'gn', '<span class="aic">' + aIcon(a.kind) + '</span><b>' + esc(a.name) + '</b> ' + isleChip(a.isle, 1)));
    const b = make('button', 'btn small', doName); b.type = 'button'; b.setAttribute('data-do', '1'); b.addEventListener('click', () => doIt(a)); f.appendChild(b); return f;
  }
  function areaBrowser(el, doName, doIt) {
    const A = allAreas().slice().sort((a, b) => AISLE.indexOf(a.isle) - AISLE.indexOf(b.isle) || rankK(a.kind) - rankK(b.kind) || a.name.localeCompare(b.name));
    el.classList.add('colmode');
    const cols = make('div', 'thirds'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide');
    const isles = AISLE.filter(i => A.some(a => a.isle === i)); const I = isleOnly && isles.includes(isleOnly) ? isleOnly : (areaSel ? areaSel.isle : isles[0]);
    c1.appendChild(make('div', 'ch', 'Island')); isles.forEach(i => { const n = A.filter(a => a.isle === i).length, b = make('button', 'c3b' + (i === I ? ' on' : ''), '<i style="background:' + isleCol(i) + '"></i>' + esc(i) + ' <small>' + n + '</small>'); b.type = 'button'; b.style.setProperty('--c', isleCol(i)); b.setAttribute('data-isle', i); b.addEventListener('click', () => { isleOnly = i; kindOnly = null; goIsle(i); renderPanel(); }); c1.appendChild(b); });
    const kinds = AKIND.map(k => k[0]).filter(k => A.some(a => a.isle === I && a.kind === k)), K = kindOnly && kinds.includes(kindOnly) ? kindOnly : null;
    c2.appendChild(make('div', 'ch', 'Type')); [null].concat(kinds).forEach(k => { const n = A.filter(a => a.isle === I && (!k || a.kind === k)).length; const b = make('button', 'c3b' + (k === K ? ' on' : ''), (k ? aIcon(k) + ' ' + esc(ASHORT[k] || kName(k)) : 'All') + ' <small>' + n + '</small>'); b.type = 'button'; b.setAttribute('data-kind', k || ''); b.addEventListener('click', () => { kindOnly = k; areaSel = null; goKind(I, k); renderPanel(); }); c2.appendChild(b); });
    c3.appendChild(make('div', 'ch', 'Place')); A.filter(a => a.isle === I && (!K || a.kind === K)).forEach(a => { const b = make('button', 'c3b' + (areaSel === a ? ' on' : ''), '<span class="aic">' + aIcon(a.kind) + '</span>' + esc(a.name)); b.type = 'button'; b.setAttribute('data-area', allAreas().indexOf(a)); b.addEventListener('click', () => { lightArea(a); c3.querySelectorAll('.c3b.on').forEach(q => q.classList.remove('on')); b.classList.add('on'); foot.replaceWith(foot = goBar(a, doName, doIt)); }); c3.appendChild(b); });
    const ak = el.id + ':'; framed(c1, ak + 'isle'); framed(c2, ak + 'kind:' + I); framed(c3, ak + 'place:' + I + ':' + K);
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
    let foot = goBar(areaSel && areaSel.isle === I ? areaSel : null, doName, doIt); el.appendChild(foot);
  }
  /* A COLUMN IS A FRAME (Tom, 2026-12-03: "there needs to just be like a background card and then like 3 spaces where there's
     scrollability ... extremely robust"). A column is a card with a head that never moves and a body under it that scrolls by
     itself. Pulling past the top or the end only moves the body, never the head. Each body keeps where it was scrolled to
     when the panel is drawn again (the key says which list it is, so a new list starts at the top). */
  const colAt = {};
  /* Also (Tom, 2026-12-03: "use the margin next to the overall column name to have little buttons ... thin little buttons or thin
     switches ... a row or a bar down at the bottom of each card and put buttons in there ... and then have things scroll in
     between"): opt.acts puts thin buttons in the head, beside its name ([label, fn, on]); opt.foot is a bar that stays at the
     foot of the column, with the list scrolling between head and foot. */
  function framed(col, key, opt) {
    const head = col.firstElementChild, body = make('div', 'cbody'); col.classList.add('frame'); if (head) head.classList.add('chead');
    while (col.children.length > 1) body.appendChild(col.children[1]);
    col.appendChild(body); body.addEventListener('scroll', () => { colAt[key] = body.scrollTop; }, { passive: true });
    if (opt && opt.acts && opt.acts.length && head) { const a = make('span', 'hacts'); opt.acts.forEach(([label, fn, on, id]) => { const b = make('button', on ? 'on' : '', label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', e => { e.stopPropagation(); fn(); }); a.appendChild(b); }); head.appendChild(a); }
    if (opt && opt.foot) { opt.foot.classList.add('cfoot'); col.appendChild(opt.foot); }
    if (colAt[key]) requestAnimationFrame(() => { body.scrollTop = colAt[key]; });
    return col;
  }
  /* MOVE PEOPLE (Tom, 2026-12-03: "we're trying to make a system of boat rides from anywhere to anywhere, when really all we
     need is a people moving system. It's less about the locations and more about like moving the people ... focus more on
     tribe organization"). Who | To where | Go. Pick a tribe (or everyone, or one player), pick where (camp, the challenge,
     Tribal Council, or any place on an island), and send. Cinematic plays the boat ride and its title for the players by
     itself; there is nothing else to fire. While they are out, Go follows them: on the way, there (roam, or home). */
  function renderAreas() {
    const el = $('#tab-areas'), S = crew.season; el.innerHTML = ''; el.classList.add('colmode');
    const A = allAreas().slice().sort((a, b) => AISLE.indexOf(a.isle) - AISLE.indexOf(b.isle) || rankK(a.kind) - rankK(b.kind) || a.name.localeCompare(b.name));
    const isles = AISLE.filter(i => A.some(a => a.isle === i)), begun = S && S.begun;
    const cols = make('div', 'thirds movecols'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
    /* 1. who (Tom, 2026-12-03: "maybe you want to send not everybody, but you want to send 2 tribes ... the tribes are maybe
       collapsed ... more nested, sorted by tribe"): a tick for each tribe (Everyone ticks them all); a tribe opens to its
       players, and tapping one sends just them. */
    c1.appendChild(make('div', 'ch', 'Who'));
    if (!begun) c1.appendChild(make('p', 'hint', 'Begin a season first.'));
    else {
      const allOn = S.tribes.every((t, i) => movePick.has(i)), tick = on => '<span class="tick' + (on ? ' on' : '') + '">' + (on ? '✓' : '') + '</span>';
      const ev = make('button', 'c3b' + (!pickOne && allOn ? ' on' : ''), tick(!pickOne && allOn) + '<b>Everyone</b> <small>' + people.filter(p => p.cast && !onLeave(p)).length + '</small>'); ev.type = 'button'; ev.setAttribute('data-who', 'all'); ev.addEventListener('click', () => { if (allOn && !pickOne) movePick.clear(); else S.tribes.forEach((t, i) => movePick.add(i)); pickOne = null; renderPanel(); }); c1.appendChild(ev);
      S.tribes.forEach((tr, ti) => { const ps = people.filter(p => p.cast && p.cast.tribe === ti), on = !pickOne && movePick.has(ti), open = moveOpen.has(ti);
        const row = make('div', 'triberow'); row.style.setProperty('--c', G.PAL[tr.color]);
        const b = make('button', 'c3b tribeb' + (on ? ' on' : ''), tick(on) + '<i style="background:' + G.PAL[tr.color] + '"></i><b>' + esc(tr.name) + '</b> <small>' + ps.filter(p => !onLeave(p)).length + '</small>'); b.type = 'button'; b.setAttribute('data-who', ti); b.addEventListener('click', () => { if (pickOne) { pickOne = null; movePick.clear(); movePick.add(ti); } else if (movePick.has(ti)) movePick.delete(ti); else movePick.add(ti); renderPanel(); });   /* from one player back to a tribe: just that tribe */
        const x = make('button', 'openb', open ? '▾' : '▸'); x.type = 'button'; x.setAttribute('data-open', ti); x.setAttribute('aria-label', 'Players'); x.addEventListener('click', () => { if (open) moveOpen.delete(ti); else moveOpen.add(ti); renderPanel(); });
        row.appendChild(b); row.appendChild(x); c1.appendChild(row);
        if (open) ps.forEach(p => { const o = make('button', 'c3b oneb' + (pickOne === p.who ? ' on' : ''), esc(p.who) + (onLeave(p) ? ' <small>leave</small>' : p.real ? ' <small>you</small>' : '')); o.type = 'button'; o.setAttribute('data-one', p.who); o.addEventListener('click', () => { pickOne = pickOne === p.who ? null : p.who; renderPanel(); }); c1.appendChild(o); }); });
    }
    /* 2. to where: the three you use most, then any place on any island (an island opens its places under it) */
    c2.appendChild(make('div', 'ch', 'To where'));
    [['camp', '🏠', 'Own camp'], [0, '🏆', 'Challenge'], [1, '🔥', 'Tribal Council']].forEach(([v, ic, n]) => { const b = make('button', 'c3b quickb' + (pickPlace === v ? ' on' : ''), '<span class="aic">' + ic + '</span>' + n); b.type = 'button'; b.setAttribute('data-quick', v); b.addEventListener('click', () => { pickPlace = v; areaSel = null; renderChips(); renderPanel(); }); c2.appendChild(b); });
    c2.appendChild(make('div', 'sub', 'Islands'));
    isles.forEach(i => { const L = A.filter(a => a.isle === i), open = isleOnly === i;
      const b = make('button', 'c3b isleb' + (open ? ' open' : ''), '<i style="background:' + isleCol(i) + '"></i>' + esc(i) + ' <small>' + (open ? '▾' : L.length) + '</small>'); b.type = 'button'; b.setAttribute('data-isle', i); b.addEventListener('click', () => { isleOnly = open ? null : i; kindOnly = null; areaSel = null; if (!open) goIsle(i); renderPanel(); }); c2.appendChild(b);
      if (!open) return;
      AKIND.map(k => k[0]).filter(k => L.some(a => a.kind === k)).forEach(k => { const LK = L.filter(a => a.kind === k), h = make('button', 'sub subb' + (kindOnly === k ? ' on' : ''), aIcon(k) + ' ' + esc(ASHORT[k] || kName(k)) + ' <small>' + LK.length + '</small>'); h.type = 'button'; h.setAttribute('data-kind', k); h.addEventListener('click', () => { kindOnly = kindOnly === k ? null : k; areaSel = null; goKind(i, kindOnly); renderPanel(); }); c2.appendChild(h);
        LK.forEach(a => { const on = pickPlace && typeof pickPlace === 'object' && pickPlace.area === a.b.name, p = make('button', 'c3b placeb' + (on ? ' on' : ''), esc(a.name)); p.type = 'button'; p.setAttribute('data-area', allAreas().indexOf(a)); p.addEventListener('click', () => { lightArea(a); pickPlace = { name: a.name, at: a.at, area: a.b.name }; renderPanel(); }); c2.appendChild(p); }); }); });
    /* 3. go */
    c3.appendChild(make('div', 'ch', gath ? 'Gathered' : trip ? (trip.phase === 'there' ? 'There' : 'On the way') : 'Go'));
    const foot = make('div', ''), big = (label, cls, fn, id) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); foot.appendChild(b); return b; };
    if (!begun) c3.appendChild(make('p', 'hint', 'No season is running.'));
    else if (gath) {
      const words = { called: 'Called. They are going to the boat.', boat: 'On the boat.', walking: 'Walking to their marks.', locked: 'In place. They cannot move.', leaving: 'Walking back to the boat.', boatback: 'On the boat back to camp.' }[gath.phase];
      c3.appendChild(make('p', '', '<b>' + esc(gath.who) + ' → ' + esc(gath.place[1]) + '</b><br>' + words));
      if (gath.phase === 'locked' && !run().wait) big('Release', 'warn', releaseGather, 'release');
    } else if (trip && trip.phase === 'there') {                    // THE "AT" CARD: they are there, standing where they landed
      c3.appendChild(make('p', '', '<b>' + esc(trip.who) + ' at ' + esc(trip.name) + '</b><br>Standing where they landed. Speak to them from Talk.'));
      big('🚶 Let them roam', '', tripRoam, 'triproam'); big('⛵ Send them home', 'quiet', tripHome, 'triphome');
    } else if (trip) {
      c3.appendChild(make('p', '', '<b>' + esc(trip.who) + ' → ' + esc(trip.home ? 'their camp' : trip.name) + '</b><br>' + (trip.phase === 'called' ? 'Called. They are going to the boat.' : trip.phase === 'walk' ? 'Landed at ' + esc(trip.landing) + '. Walking up.' : 'On the boat.' + (trip.landing ? ' Landing at ' + esc(trip.landing) + '.' : ''))));
      if (!trip.snap) c3.appendChild(make('p', 'hint', 'Your map shows the whole set while they travel, then zooms in where they land. Touch the map to look around yourself.'));
    } else {
      const picked = S.tribes.filter((t, i) => movePick.has(i)), tr = picked.length === 1 ? picked[0] : null, whoTxt = pickOne ? esc(pickOne) : picked.length === S.tribes.length ? 'Everyone' : picked.length ? picked.map(t => '<i class="dot" style="background:' + G.PAL[t.color] + '"></i>' + esc(t.name)).join(' ') : '<span class="hint">Tick a tribe</span>';
      const cur = pickPlace && typeof pickPlace === 'object' ? allAreas().find(a => a.b.name === pickPlace.area) : null;
      const whereTxt = pickPlace === 'camp' ? '🏠 ' + (pickOne || tr ? 'Their camp' : 'Each to their own camp') : pickPlace === 0 || pickPlace === 1 ? (pickPlace ? '🔥 ' : '🏆 ') + esc(PLACES[pickPlace][1]) : cur ? aIcon(cur.kind) + ' ' + esc(cur.name) + ' ' + isleChip(cur.isle, 1) : pickPlace && typeof pickPlace === 'object' ? esc(pickPlace.name) : '<span class="hint">Pick where</span>';
      const tw = make('div', 'fromto', '<div class="ft"><small>Who</small><b>' + whoTxt + '</b></div><div class="ft"><small>To</small><b>' + whereTxt + '</b></div>'); tw.id = 'tripto'; c3.appendChild(tw);
      const f2 = make('div', 'field', '<span>How</span>'); f2.appendChild(segOf([[false, '🎥 Cinematic'], [true, '⚡ Snap']], () => snapMove, v => { snapMove = v; })); c3.appendChild(f2);
      c3.appendChild(make('p', 'hint', snapMove ? 'Snap: they are just there.' : 'Cinematic: the boat goes round by water and your map follows; the players ride it, with its title.'));
      const gb = big('⛵ Send', '', startTrip, 'gather'); if (pickPlace == null || (!pickOne && !movePick.size)) gb.disabled = true;
    }
    framed(c1, 'move:who'); framed(c2, 'move:where'); framed(c3, 'move:go', { foot: foot.children.length ? foot : null });
    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3); el.appendChild(cols);
  }
  function renderPanel() {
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
      if (giveTo) { const c = make('div', 'card'); c.style.background = 'var(--blue-soft)'; c.appendChild(make('div', 't', 'Into ' + esc(giveTo) + '\u2019s backpack')); c.appendChild(make('p', 'hint', 'Tap an item below. It goes straight into their backpack.')); const x = make('button', 'btn quiet small', 'Cancel'); x.type = 'button'; x.id = 'givecancel'; x.addEventListener('click', () => { giveTo = null; renderPanel(); }); c.appendChild(x); el.appendChild(c); }
      /* ITEMS AS THIRDS (Tom, 2026-12-03: "Let's apply that third system to the ... items tab as well"; before: "you have to
         scroll through the whole catalog of items until you get to the details"). What kind | Item | Details, side by side.
         Tap a kind, tap an item: its details are right there, and one button puts it on the map (or in a backpack). */
      el.classList.add('colmode');
      const placed = crew.things.map(c => [c.id, c.holds ? holdName(c.holds) : cap(kindName(c.kind)) + ', empty', c]);
      const groups = CATS.map(([cat, list]) => [cat, list, 'item']).concat([['Hiding places', KINDS, 'spot'], ['Camp', CAMP, 'camp'], ['Placed', placed, 'placed']]);
      if (!groups.some(g => g[0] === itemCat)) itemCat = groups[0][0];
      const G3 = groups.find(g => g[0] === itemCat), cols = make('div', 'thirds items3'), c1 = make('div', 'c3'), c2 = make('div', 'c3'), c3 = make('div', 'c3 wide c3det');
      c1.appendChild(make('div', 'ch', 'Kind')); groups.forEach(([cat, list]) => { const b = make('button', 'c3b' + (cat === itemCat ? ' on' : ''), esc(cat.replace('Food, ready to eat', 'Ready to eat')) + ' <small>' + list.length + '</small>'); b.type = 'button'; b.setAttribute('data-icat', cat); b.addEventListener('click', () => { itemCat = cat; itemSel = null; renderPanel(); }); c1.appendChild(b); });
      const picOf = (id, k, c) => k === 'placed' ? thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g') : k === 'spot' ? thumb(id, null, id === 'mound' || id === 'log' ? 's' : 'g') : k === 'camp' ? thumb(id + '_lit2', null, 's') : icon(id);
      c2.appendChild(make('div', 'ch', 'Item')); G3[1].forEach(([id, name, thing]) => { const b = make('button', 'c3b' + (itemSel === id ? ' on' : '')); b.type = 'button'; b.setAttribute('data-item', id); b.appendChild(picOf(id, G3[2], thing)); b.appendChild(make('span', '', esc(name)));
        b.addEventListener('click', () => { if (giveTo && G3[2] === 'item') return give(giveTo, id, name); itemSel = id; if (G3[2] === 'placed') { sel = { thing: id }; showSpot(thing.map, thing.x, thing.y); renderCard(); renderPanel(); return; } if (G3[2] === 'item') { setHold(pick, id); pick.smart = itemCat === 'Gear'; } else { pick.kind = id; setHold(pick, ''); } renderPanel(); }); c2.appendChild(b); });
      c3.appendChild(make('div', 'ch', 'Details'));
      const it = itemSel && G3[1].find(q => q[0] === itemSel);
      if (!it) c3.appendChild(make('p', 'hint', giveTo ? 'Tap an item: it goes into ' + esc(giveTo) + '’s backpack.' : G3[2] === 'placed' ? (placed.length ? 'Tap one: the map goes to it and its card opens.' : 'Nothing placed yet.') : 'Tap an item to see it here and put it on the map. Players find a hidden thing by shaking it the number of times you set.'));
      else {
        const hd = make('div', 'dhead'); hd.appendChild(picOf(it[0], G3[2], it[2])); hd.appendChild(make('b', '', esc(it[1]))); c3.appendChild(hd);
        const go = (label, fn) => { const b = make('button', 'btn small', label); b.type = 'button'; b.id = 'itemgo'; b.addEventListener('click', fn); c3.appendChild(b); };
        if (G3[2] === 'item' && giveTo) go('Into ' + esc(giveTo) + '’s backpack ›', () => give(giveTo, it[0], it[1]));
        else if (G3[2] === 'item') {
          const ks = make('select'); ks.id = 'hidein'; KINDS.forEach(([k, n]) => { const o = make('option'); o.value = k; o.textContent = 'In a ' + n.toLowerCase(); ks.appendChild(o); }); if (!KINDS.some(k => k[0] === pick.kind)) pick.kind = 'bush'; ks.value = pick.kind; ks.addEventListener('change', () => { pick.kind = ks.value; if (armed) arm({ kind: pick.kind }); });
          const f = make('label', 'field'); f.appendChild(make('span', '', 'Hide it')); f.appendChild(ks); c3.appendChild(f);
          const ic = insideControls(pick, full => { if (armed && armed.kind) arm(armed); if (full) renderPanel(); }); ic.classList.add('inside'); c3.appendChild(ic);
          const l = make('label', 'smartl'), cb = make('input'); cb.type = 'checkbox'; cb.id = 'smart'; cb.checked = !!pick.smart; cb.addEventListener('change', () => { pick.smart = cb.checked; renderPanel(); }); l.appendChild(cb); l.appendChild(make('span', '', '<b>Smart item</b> <small>on a rack in plain sight; it always comes home</small>')); c3.appendChild(l);   // SMART ITEM (Tom: "the host can make ANY item a smart item, even a coconut")
          go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp);
        } else if (G3[2] === 'spot') { c3.appendChild(make('p', 'hint', 'Out on the map, empty.')); go(armed && armed.kind ? 'Now tap the map' : 'Put it out empty ›', pickUp); }
        else if (G3[2] === 'placed') { const c = it[2]; c3.appendChild(make('p', 'hint', esc((c.holds ? (c.kind === 'rack' ? 'On its rack' : 'In a ' + kindName(c.kind)) + ' \u00b7 ' + c.need + (c.need === 1 ? ' shake' : ' shakes') : 'Empty') + ' \u00b7 ' + nameOf(c.map)))); c3.appendChild(make('span', 'tag' + (c.found ? ' found' : c.holds ? ' wait' : ''), c.found ? 'Found by ' + esc(c.found) : c.holds ? 'Hidden' : 'Empty')); go('Show on the map \u203a', () => { sel = { thing: c.id }; showSpot(c.map, c.x, c.y); renderCard(); }); }
        else { c3.appendChild(make('p', 'hint', 'Cold until it has firewood and a light.')); go(armed && armed.kind ? 'Now tap the map' : 'Put it on the map ›', pickUp); }
      }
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
        b.addEventListener('click', () => { sel = { thing: c.id }; showSpot(c.map, c.x, c.y); renderCard(); renderPanel(); });
        list.appendChild(b);
      });
      el.appendChild(list);
      const r = make('div', 'row'); r.style.marginTop = '12px';
      const w = make('button', 'btn warn small', wipe ? 'Tap again to remove all you placed' : 'Remove all you placed'); w.type = 'button';
      w.addEventListener('click', () => { if (!wipe) { wipe = true; renderPanel(); setTimeout(() => { wipe = false; renderPanel(); }, 3000); return; } wipe = false; crew.things = []; sel = null; save(); say('Everything removed.'); });
      r.appendChild(w); el.appendChild(r);
    } else if (tab === 'talk') renderLive('talk');
    else if (tab === 'areas') renderAreas();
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
  function begin() {
    const S = crew.season; S.begun = true; admin = false; crew.palms = {}; crew.rocks = {};   // a new season: every palm is whole again, every rock unturned
    document.body.classList.remove('menu'); tab = 'live'; if (!S.cast.some(c => c.id === S.me)) S.me = S.cast[0].id;
    if (!crew.schedule && SCH) { if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }); crew.schedule = SCH.build(Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length })); }
    /* on a phone the panel drops out of the way: the map is the news */
    setupPeople(); sendJoin(); fillMe(); follow = null; if (sheetOn()) { setSheet(0); resize(); } setMode('island'); const ps = people.filter(p => p.seen || p.home), xs = ps.map(p => (p.home || p).x), ys = ps.map(p => (p.home || p).y);
    flyTo((Math.min(...xs) + Math.max(...xs)) / 2 * T, (Math.min(...ys) + Math.max(...ys)) / 2 * T, Math.min(W / ((Math.max(...xs) - Math.min(...xs) + 220) * T), H / ((Math.max(...ys) - Math.min(...ys) + 220) * T)));
    save(); say('The season has begun. ' + S.cast.length + ' players are at their camps.');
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
     score, and a fire belongs to the tribe whose camp it is in (the nearest camp, within 40 tiles). SLEEP is decided but not
     built, so it shows as such. */
  const FEED_KEY = 'survivor-score-feed-v1', CATS3 = [['food', '🍞', 'Food'], ['fire', '🔥', 'Fire'], ['sleep', '🛌', 'Sleep']];
  let scoreFeed = (() => { try { return JSON.parse(localStorage.getItem(FEED_KEY)) || []; } catch (e) { return []; } })(), scoreSeen = {}, scoreSeeded = false;
  function fireTribe(c) {                                        // the tribe whose camp this fire is in, if any
    const S = crew.season; if (!S || !S.tribes || c.map !== 'world') return null; let best = null, bd = 41;
    S.tribes.forEach(tr => { const b = G.islandBeach && G.islandBeach(tr.camp); if (!b) return; const d = Math.max(Math.abs(b.x - c.x), Math.abs(b.y - c.y)); if (d < bd) { bd = d; best = tr; } });
    return best;
  }
  function scoreSources() {                                      // every thing earning points now: { key, tribe, cat, what, v (so far), rate (an hour) }
    const out = [], now = Date.now(), SF = G.survivorFire, FR = G.SURVIVOR_FIRE || { pts: [0, 1, 2, 3] };
    crew.things.forEach(c => { if (!isCamp(c.kind)) return; const lvl = SF ? SF.level(c, now) : 0, v = SF ? SF.score(c, now) : (c.score || 0); const tr = fireTribe(c);
      out.push({ key: 'fire:' + c.id, tribe: tr, cat: 'fire', what: (tr ? cap((SEA.CAMPS.find(q => q[0] === tr.camp) || [0, 'camp'])[1]) : 'Fire away from camp') + ' fire', v, rate: FR.pts[lvl] || 0, lvl }); });
    people.forEach(p => { if (!p.real || p.fed == null) return; out.push({ key: 'food:' + p.who, tribe: p.tribe || null, cat: 'food', what: p.who, v: p.fed || 0, rate: p.belly || 0 }); });
    return out;
  }
  const LVLWORD = ['out', 'low', 'medium', 'high'];
  function scoreTick() {                                         // note each whole point as it lands, and each change in what a thing earns
    if (!crew.season || !crew.season.begun) return; const add = [];
    scoreSources().forEach(q => { const was = scoreSeen[q.key]; scoreSeen[q.key] = { v: q.v, rate: q.rate };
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
        col.appendChild(make('div', 'srow' + (k === 'sleep' ? ' off' : ''), '<span>' + ic + ' ' + word + '</span><b>' + (k === 'sleep' ? '–' : nice(v)) + '</b><small>' + (k === 'sleep' ? 'not built' : '+' + r + '/h') + '</small>')); });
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
  function resetAll() {
    if (gath) dropGather(); trip = null;
    crew.things = []; crew.palms = {}; crew.rocks = {};
    const S = crew.season; if (S) { S.packs = {}; if (S.begun) { S.begun = false; S.me = null; } }
    crew.ground = []; crew.mats = {}; crew.packs = {};
    scoreFeed.length = 0; scoreSeen = {}; try { localStorage.removeItem(FEED_KEY); } catch (e) { /* fine */ }
    people.forEach(p => { p.matAt = null; p.packAt = null; });
    sel = null; follow = null; save(); made.clear(); cache.clear();
    if (chan) chan.postMessage({ t: 'reset', crew });
    sendJoin(); setupPeople(); fillMe(); renderCard(); renderPanel(); say('Everything is reset. Nothing is left on the set.');
  }
  let resetting = false;
  function resetButton(el) { const z = make('button', 'btn warn', resetting ? 'Tap again: everything goes' : 'Reset everything'); z.type = 'button'; z.id = 'resetall'; z.style.cssText = 'margin-top:16px;width:100%'; z.addEventListener('click', () => { if (!resetting) { resetting = true; renderPanel(); setTimeout(() => { resetting = false; renderPanel(); }, 3000); return; } resetting = false; resetAll(); }); el.appendChild(z); el.appendChild(make('p', 'hint', 'Every placed thing, every fire, every palm and rock, and everything each player carries or left lying, their mat and backpack too. The season ends. Its setup stays.')); }
  function endSeason() { const S = crew.season; if (gath) dropGather(); S.begun = false; S.me = null; ending = false; admin = true; tab = 'cast'; sendJoin(); setupPeople(); fillMe(); sel = null; follow = null; save(); say('The season is over. Set up the next one.'); }
  function fillMe() {                                            // the Player side: which cast member the game on this page is
    const m = $('#me'); if (!m) return; const S = crew.season; m.hidden = !S.begun; m.innerHTML = '';
    S.cast.forEach(c => { const o = make('option'); o.value = c.id; o.textContent = c.name + ' \u00b7 ' + S.tribes[c.tribe].name; m.appendChild(o); }); m.value = S.me || '';
  }
  function renderSeason() {
    const el = $('#tab-cast'), S = crew.season; el.innerHTML = '';
    if (inRoom()) {                                             // the control room's Cast tab: everyone, by tribe, the tribes side by side (Tom, 2026-12-03: one card as three)
      el.classList.add('colmode'); const grid = make('div', 'tribes3'); grid.style.gridTemplateColumns = 'repeat(' + S.tribes.length + ', minmax(0, 1fr))'; el.appendChild(grid);
      const src = scoreSources();                                 // TRIBES (Tom, 2026-12-03: Players and Score as one tool): a frame a tribe; its head holds the score
      S.tribes.forEach((tr, ti) => {
        const colEl = make('div', 'tcol'); grid.appendChild(colEl);
        const mine = src.filter(q => q.tribe === tr), tot = mine.reduce((a, q) => a + q.v, 0), rate = mine.reduce((a, q) => a + q.rate, 0);
        const h = make('h2', ''), camp = (SEA.CAMPS.find(c => c[0] === tr.camp) || [0, tr.camp])[1]; h.appendChild(dot(tr.color)); h.appendChild(document.createTextNode(' ' + tr.name + ' ')); h.appendChild(make('small', '', esc(camp))); const sb = make('button', 'tscore' + (scoreOpen === ti ? ' on' : ''), '<b data-tot="' + ti + '">' + nice(tot) + '</b> <em data-rate="' + ti + '">+' + rate + '/h</em>'); sb.type = 'button'; sb.setAttribute('data-score', ti); sb.addEventListener('click', e => { e.stopPropagation(); scoreOpen = scoreOpen === ti ? null : ti; renderPanel(); }); h.appendChild(sb); /* the score is a button (Tom, 2026-12-03): tap it for the breakdown */ h.style.cssText = 'display:flex;align-items:center;gap:4px;flex-wrap:wrap'; colEl.appendChild(h);
        const list = make('div', 'list');
        people.filter(p => p.cast && p.cast.tribe === ti).forEach(p => {
          const row = make('button', 'item' + (sel && sel.who === p.who ? ' sel' : '')); row.type = 'button'; row.appendChild(face(p));
          row.appendChild(make('div', 'grow', '<div class="t">' + esc(p.who) + '</div><div class="s">' + esc(p.cast.real || 'No real name yet') + (p.has && p.has.length ? ' \u00b7 holds ' + esc(p.has.join(', ')) : '') + '</div>'));
          if (onLeave(p)) row.appendChild(make('span', 'tag wait', 'On leave'));
          if (p.real) row.appendChild(make('span', 'tag' + (live() ? ' live' : ''), live() ? 'You, live' : 'You'));
          row.addEventListener('click', () => { sel = { who: p.who }; follow = p.who; if (p.seen) { setMode(p.map === 'world' ? 'island' : 'camp'); flyTo(p.px + 8, p.py + 8, closeUp()); } if (sheetOn()) { setSheet(0); resize(); } renderChips(); renderPanel(); renderCard(); });   // the map jumps to them and stays on them until he drags or taps it
          list.appendChild(row);
        });
        if (scoreOpen !== ti) colEl.appendChild(list);
        else {
        colEl.appendChild(make('div', 'sfh', 'Score'));
        CATS3.forEach(([k, ic, word]) => { const m = mine.filter(q => q.cat === k), v = m.reduce((a, q) => a + q.v, 0), r = m.reduce((a, q) => a + q.rate, 0); colEl.appendChild(make('div', 'srow' + (k === 'sleep' ? ' off' : ''), '<span>' + ic + ' ' + word + '</span><b>' + (k === 'sleep' ? '\u2013' : nice(v)) + '</b><small>' + (k === 'sleep' ? 'not built' : '+' + r + '/h') + '</small>')); });
        colEl.appendChild(make('div', 'sfh', 'As it comes'));
        const f = scoreFeed.filter(e => e.tribe === tr.name).slice(0, 30); if (!f.length) colEl.appendChild(make('p', 'hint', 'Nothing yet.'));
        f.forEach(e => { const ic = (CATS3.find(c => c[0] === e.cat) || [0, ''])[1], hm = new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); colEl.appendChild(make('div', 'sf' + (e.note ? ' note' : ''), '<span class="w">' + ic + ' ' + esc(e.what) + '</span>' + (e.pts ? '<b>+' + e.pts + '</b>' : '') + '<small>' + hm + '</small>')); });
        }
        framed(colEl, (scoreOpen === ti ? 'score:' : 'players:') + ti);
      });
      return;
    }
    if (S.begun) {                                              // Setup, opened from the control room with the gear: adjust, or end
      const top = make('div', 'card'), r = make('div', 'row'); r.appendChild(make('span', 'grow', '<b>Season running</b>')); r.appendChild(make('span', 'tag', 'Simulated on this device')); top.appendChild(r);
      const days = crew.schedule ? crew.schedule.days.length : 0; top.appendChild(make('p', 'hint', S.cast.length + ' players \u00b7 ' + S.tribes.length + ' tribes' + (days ? ' \u00b7 ' + days + ' days' : '')));
      el.appendChild(top);
    }
    /* 1. rules: the short list. One line each, so one more rule is one more line. */
    el.appendChild(make('h2', '', S.begun ? 'Rules' : '1. Rules'));
    const rc = make('div', 'card');
    SEA.RULES.forEach(R => {
      if (R.options) { rc.appendChild(line(R.name, segOf(R.options, () => S.rules[R.id], v => { S.rules[R.id] = v; ruleChanged(R); }))); return; }
      const l = make('label', 'sw'), i = make('input'); i.type = 'checkbox'; i.checked = !!S.rules[R.id]; i.addEventListener('change', () => { S.rules[R.id] = i.checked; ruleChanged(R); }); l.appendChild(make('span', '', R.name)); l.appendChild(i); rc.appendChild(l);
    });
    el.appendChild(rc);
    if (S.begun) {
      resetButton(el);
      const e = make('button', 'btn warn', ending ? 'Tap again to end the season' : 'End the season'); e.type = 'button'; e.style.cssText = 'margin-top:16px;width:100%'; e.addEventListener('click', () => { if (ending) endSeason(); else { ending = true; renderPanel(); } }); el.appendChild(e);
      return;
    }
    /* 2. how long, and the round: one small box, with the schedule printed from it (Tom, 2026-12-02: "print schedule is just a
       button in the how many days box. Start day isn't really important when the schedule just says Day 1, Day 2") */
    el.appendChild(make('h2', '', '2. Length'));
    const sc = make('div', 'card');
    if (!setup && SCH) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }, crew.schedule ? crew.schedule.set : {});
    if (SCH) {
      sc.appendChild(line('How many days', stepper(() => setup.days, v => { setup.days = v; }, 1, 39)));
      const quick = segOf([[2, 'A weekend'], [3, 'A long weekend'], [7, 'A week'], [14, 'Two weeks']], () => setup.days, v => { setup.days = v; }); quick.style.marginTop = '8px'; sc.appendChild(quick);
      const f = make('div', 'field'); f.appendChild(make('span', '', 'Challenges in a round')); f.appendChild(segOf([['both', 'Reward + immunity in one'], ['separate', 'One of each'], ['immunity', 'Immunity only']], () => setup.challenges, v => { setup.challenges = v; })); sc.appendChild(f);
      const pr = make('button', 'btn quiet small', crew.schedule ? 'Print it again' : 'Print schedule'); pr.type = 'button'; pr.id = 'print'; pr.style.cssText = 'margin-top:10px;width:100%';
      pr.addEventListener('click', () => { Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length }); crew.schedule = SCH.build(setup); openEv = null; save(); say('Printed: ' + crew.schedule.days.length + ' days, Day 1 to Day ' + crew.schedule.days.length + '.'); });
      sc.appendChild(pr);
      sc.appendChild(make('p', 'hint', crew.schedule ? crew.schedule.days.length + ' days are laid out. Run shows each day as it comes.' : 'It is laid out for you when you begin, if you have not printed it.'));
    }
    el.appendChild(sc);
    /* 3. the games, here too ("adding games should be part of the season tab") */
    if (GMS) { const g = make('div'); renderGames(g, '3. Games'); el.appendChild(g); }
    el.appendChild(make('p', 'hint', 'The cast and the tribes are on the Players tab.'));
    const go = make('button', 'btn', 'Begin the season'); go.type = 'button'; go.id = 'begin'; go.style.cssText = 'margin-top:18px;width:100%;min-height:52px;font-size:17px'; go.addEventListener('click', begin); el.appendChild(go);
    resetButton(el);
    el.appendChild(make('p', 'note', 'Simulated on this device.'));
  }
  /* THE PLAYERS TAB of Settings (Tom, 2026-12-02: "the players should be in a player tab"): the cast and the tribes. Once a
     season is running the head counts are fixed; a tribe's name can still be changed. */
  function renderRoster() {
    const el = $('#tab-roster'); el.innerHTML = ''; const S = crew.season;
    if (!S.begun) {
      el.appendChild(make('h2', '', 'Cast and tribes'));
      const cc = make('div', 'card');
      cc.appendChild(line('Players', stepper(() => S.cast.length, v => { SEA.resize(S, v, S.tribes.length); quiet(); }, 6, 24)));
      const tl = line('Tribes', stepper(() => S.tribes.length, v => { SEA.resize(S, S.cast.length, v); quiet(); }, 2, 4)); tl.style.marginTop = '8px'; cc.appendChild(tl);
      const sh = make('button', 'btn quiet small', 'Shuffle the tribes'); sh.type = 'button'; sh.style.cssText = 'margin-top:10px;width:100%'; sh.addEventListener('click', () => { SEA.shuffle(S); quiet(); renderPanel(); }); cc.appendChild(sh);
      el.appendChild(cc);
    } else el.appendChild(make('p', 'hint', 'The season is running: ' + S.cast.length + ' players in ' + S.tribes.length + ' tribes. A tribe can still be renamed.'));
    S.tribes.forEach((tr, ti) => {
      const head = make('div', 'row'); head.style.cssText = 'margin:14px 2px 6px;gap:8px'; head.appendChild(dot(tr.color));
      head.appendChild(typed(tr.name, 'Tribe name', v => { tr.name = v.toUpperCase().slice(0, 10); renamed(); }, 'tname'));
      if (!S.begun) { const cs = make('select', 'camp'); SEA.CAMPS.forEach(c => { const o = make('option'); o.value = c[0]; o.textContent = c[1]; cs.appendChild(o); }); cs.value = tr.camp; cs.addEventListener('change', () => { tr.camp = cs.value; quiet(); }); head.appendChild(cs); }
      el.appendChild(head);
      const list = make('div', 'list ledger');
      S.cast.filter(c => c.tribe === ti).forEach(c => {
        const row = make('div', 'item'), f = faceOf(c, tr); row.appendChild(f);
        if (S.begun) { row.appendChild(make('div', 'grow', '<div class="t">' + esc(c.name) + '</div><div class="s">' + esc(c.real || 'No real name yet') + (c.discord ? ' · ' + esc(c.discord) : '') + '</div>')); list.appendChild(row); return; }
        f.title = 'Tap to change the look'; f.style.cursor = 'pointer'; f.addEventListener('click', () => { SEA.nextLook(c); quiet(); renderPanel(); });
        const mid = make('div', 'grow'); mid.appendChild(typed(c.name, 'Player name', v => { c.name = v.toUpperCase().slice(0, 10); }, 'pname'));
        const two = make('div', 'row'); two.style.gap = '6px'; two.appendChild(typed(c.real, 'Real name', v => { c.real = v; })); two.appendChild(typed(c.discord, 'Discord', v => { c.discord = v; })); mid.appendChild(two); row.appendChild(mid);
        const mv = make('select', 'tsel'); S.tribes.forEach((t2, k) => { const o = make('option'); o.value = k; o.textContent = t2.name; mv.appendChild(o); }); mv.value = ti; mv.setAttribute('aria-label', 'Tribe'); mv.addEventListener('change', () => { c.tribe = +mv.value; quiet(); renderPanel(); }); row.appendChild(mv);
        list.appendChild(row);
      });
      if (!list.children.length) list.appendChild(make('div', 'empty', 'Nobody yet.'));
      el.appendChild(list);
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
  function renderCard() {
    const card = $('#card');
    if (!G || !sel) { card.hidden = true; return; }
    card.innerHTML = ''; card.hidden = false;
    const x = make('button', 'x', '&times;'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { sel = null; renderCard(); renderPanel(); }); card.appendChild(x);
    if (sel.place) {
      card.appendChild(make('h3', '', 'A spot on ' + big()));
      card.appendChild(make('p', '', 'As host you can put the player here, without the walk.'));
      const b = make('button', 'btn small', 'Move the player here'); b.type = 'button';
      b.addEventListener('click', () => { const at = sel.place; sel = null; renderCard(); sendPlayer({ x: at[0], y: at[1] }); }); card.appendChild(b);
      const bt = make('button', 'btn small', '\u26F5 Send a boat here'); bt.type = 'button'; bt.id = 'boathere'; bt.style.marginLeft = '8px';
      bt.addEventListener('click', () => { const at = sel.place; sel = null; renderCard(); pickPlace = { name: 'the spot you picked', at: { x: at[0], y: at[1] } }; pickOne = null; tab = 'areas'; wherePick = false; if (sheetOn()) setSheet(1); renderPanel(); resize(); }); card.appendChild(bt);
      return;
    }
    if (sel.who && person(sel.who) && person(sel.who).cast && !sel.mat) {   // a cast member: who the avatar really is
      const p = person(sel.who), c = p.cast, r = make('div', 'row'); r.style.gap = '10px'; const f = face(p); f.style.cssText = 'width:48px;height:48px;image-rendering:pixelated;flex:none'; r.appendChild(f);
      r.appendChild(make('div', 'grow', '<h3 style="margin:0">' + esc(p.who) + '</h3><div>' + esc(c.real || 'No real name yet') + (c.discord ? ' \u00b7 @' + esc(c.discord) : '') + '</div>')); card.appendChild(r);
      const t = make('p', ''); t.appendChild(dot(p.tribe.color)); t.appendChild(document.createTextNode(' ' + p.tribe.name + ' tribe \u00b7 ' + (p.has && p.has.length ? 'holds ' + p.has.join(', ') : 'holds nothing') + (p.real ? ' \u00b7 the player on this device' : ''))); card.appendChild(t);
      /* THE PLAYER CARD (Tom, 2026-12-02): "see their data and have an option to send them something or call them". The card is
         the person; Talk is the saying: Message and Call hand over to Talk with this player chosen, Bring to Run. */
      card.appendChild(make('p', 'hint', esc((p.seen ? 'At ' + title(String(G.islandZone(p.x, p.y)).replace(/^[A-Z]+: /, '')) + (G.islandZone(p.x, p.y).indexOf(': ') > 0 ? ', ' + title(G.islandZone(p.x, p.y).split(': ')[0]) : '') : 'Not in the game yet') + (p.real ? (p.pack === false ? ' \u00b7 backpack set down' : '') + (live() ? ' \u00b7 live' : '') : ' \u00b7 walks by itself (pretend)'))));
      if (p.belly != null) card.appendChild(bellyBar(p));
      if (onLeave(p)) card.appendChild(make('p', '', '<span class="tag wait">On leave</span> Does not count toward a head count, is not brought to gatherings, and cannot vote or be voted out.'));
      const acts = make('div', 'acts'), act = (label, fn) => { const b = make('button', 'btn quiet small', label); b.type = 'button'; b.addEventListener('click', fn); acts.appendChild(b); };
      const confTo = ['Confessional', p.who].join(': ');
      const toTool = t => { follow = p.who; sel = null; tab = t; if (admin) openMenu(false); setSheet(1); renderPanel(); renderCard(); paintTools(); resize(); };   // the card steps aside so the tool can be seen   // the tool opens, always (Tom, 2026-12-03: Send an item and Call went to their tool "but nothing happens")
      /* no Follow button: tapping a player already follows them (Tom: "I don't really see a point in the follow pin button") */
      act('\u26F5 Send a boat', () => { pickOne = p.who; toTool('areas'); sel = null; renderCard(); });
      act('\uD83C\uDF81 Send an item', () => { giveTo = p.who; toTool('place'); });
      act('\uD83D\uDCAC Message', () => { mockTo = p.who; toTool('talk'); });
      act('\uD83D\uDCDE Call', () => { mockTo = p.who; mock = mock.filter(m => !(m.to === p.who && m.kind === 'audio')); mock.unshift({ kind: 'audio', name: 'Call', to: p.who }); if (mock.length > 4) mock.pop(); toTool('talk'); });
      act('\uD83C\uDFA4 Confessional', () => { mockTo = confTo; mock = mock.filter(m => m.to !== confTo); mock.unshift({ kind: 'audio', name: 'Call', to: confTo }); if (mock.length > 4) mock.pop(); toTool('talk'); });
      act(onLeave(p) ? '\u2705 Back from leave' : '\uD83D\uDECC Put on leave', () => setLeave(p, !onLeave(p)));
      card.appendChild(acts);
      { const got = packOf(p); card.insertBefore(make('p', 'hint', 'Sent to their backpack by the host: ' + (got.length ? esc(got.join(', ')) : 'nothing yet')), acts); }
      return;
    }
    if (sel.ground) {                                            // a thing a player left lying
      const [gx, gy, item, who] = sel.ground;
      card.appendChild(make('h3', '', esc(cap(typeName({ type: item }))) + ' on the ground'));
      card.appendChild(make('p', '', esc(who === 'HOST' ? 'You' : who) + ' left it here (it fell from a tree or a bush, came out from under a rock, or was set down).'));
      const b = make('button', 'btn warn small', 'Remove'); b.type = 'button';
      b.addEventListener('click', () => { crew.ground = (crew.ground || []).filter(q => !(q.map === 'world' && q.x === gx && q.y === gy)); sel = null; save(); say('Removed.'); });
      card.appendChild(b); return;
    }
    if (sel.who && (sel.mat || sel.pack)) {                      // a player's mat, or the backpack they set down
      const p = person(sel.who);
      card.appendChild(make('h3', '', esc(p.who + (sel.mat ? '’s sleeping mat' : '’s backpack, set down'))));
      card.appendChild(make('p', '', sel.mat ? esc(p.who) + ' wakes here when they come back to the game.' : 'They set it down here. It is not on their back.'));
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
    if (c && isCamp(c.kind)) {                                   // the fire: how it stands, its score, and the host's hand on it
      const now = Date.now(), SF = G.survivorFire, FR = G.SURVIVOR_FIRE || { hours: 8, pts: [0, 1, 2, 3] }, lvl = SF ? SF.level(c, now) : (c.until > now ? 2 : 0), lit = lvl > 0, hrs = lit ? (c.until - now) / 3600000 : 0;
      const potOn = !!c.pot && (c.pot.loose || crew.things.some(q => q.id === c.pot.rack && q.held === 'THE FIRE')), food = c.food || [], cooked = SF && SF.done(c, now);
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
      const rm = make('button', 'btn warn small', 'Remove'); rm.type = 'button'; rm.addEventListener('click', () => { crew.things.forEach(q => { if (c.pot && q.id === c.pot.rack && q.held === 'THE FIRE') q.held = null; }); crew.things = crew.things.filter(q => q !== c); sel = null; save(); renderCard(); renderPanel(); }); row.appendChild(rm);
      card.appendChild(row); return;
    }
    if (c && c.kind === 'rack') {                                // a smart item: where it is, who has it, and a way to call it home
      card.appendChild(make('h3', '', esc(cap(typeName(c.holds))) + ' <span class="tag">Smart item</span>'));
      card.appendChild(make('p', '', c.held === 'THE FIRE' ? 'On a fire. Its home is this rack.' : c.held ? 'Held by <b>' + esc(c.held) + '</b>. Its home is this rack.' : 'At home on its rack.'));
      card.appendChild(make('p', 'hint', 'It can never be lost. If its holder leaves the game it comes home after ' + GRACE / 1000 + ' seconds.'));
      const row = make('div', 'row'); row.style.gap = '8px';
      if (c.held) { const b = make('button', 'btn small', 'Call it home'); b.type = 'button'; b.addEventListener('click', () => { c.held = null; save(); say(cap(typeName(c.holds)) + ' is back on its rack.'); renderCard(); }); row.appendChild(b); }
      const mv = make('button', 'btn quiet small', 'Move the rack'); mv.type = 'button'; mv.addEventListener('click', () => { arm({ move: c.id }); if (sheetOn()) { setSheet(0); resize(); } }); row.appendChild(mv);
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
    if (SEA) { fillMe(); const m = $('#me'); if (m) m.addEventListener('change', () => { crew.season.me = m.value; castPeople(); sendJoin(); save(); say('You are ' + person('YOU').who + '.'); }); if (crew.season.begun) setTimeout(sendJoin, 1500); }
    base = true; setupPeople();
    renderChips();
    $('#wait').hidden = true;
    renderPanel(); setSheet(1); resize();
    if (chan) chan.postMessage({ t: 'hello' });
    liftSplash();
  }
  function liftSplash() { const sp = $('#splash'); if (!sp) return; requestAnimationFrame(() => requestAnimationFrame(() => { sp.classList.add('gone'); setTimeout(() => sp.remove(), 400); })); }   // the loading cover goes once the island is on the map
  setTimeout(liftSplash, 10000);                                  // and after ten seconds whatever happens, so an error is never hidden
  const frame = $('#game');
  let ready = false; try { ready = !!(frame.contentWindow && frame.contentWindow.G && frame.contentDocument.readyState === 'complete' && frame.contentWindow.G.boot); } catch (e) { ready = false; }
  if (ready) start(); else frame.addEventListener('load', start);
  window.CREWVIEW = { route(a, b) { const t0 = performance.now(), r = waterRoute(a, b); return { ms: Math.round(performance.now() - t0), r, dry: r.slice(1, -1).filter(q => !SEA_CH.includes((G.islandChart[Math.floor(q[1] / (G.islandScale.down / G.islandChart.length))] || '')[Math.floor(q[0] / (G.islandScale.across / G.islandChart[0].length))])).length, trip: trip ? { phase: trip.phase, route: trip.route } : null }; }, followInfo() { const b = trip && boatAt(trip); return trip ? { risk: riskOn(), groups: (trip.groups || []).length, minS, s: view.s, free: !!trip.camFree, phase: trip.phase, boat: b, scr: b ? [view.x + b[0] * T * view.s, view.y + b[1] * T * view.s] : null, W, H } : null; }, areas() { return allAreas().map((a, i) => ({ name: a.name, isle: a.isle, kind: a.kind, idx: i })); }, tagAll() { return Object.keys(tagMemo.at).map(k => [k].concat(tagMemo.at[k].map(v => Math.round(v * 10) / 10))); }, tagPlaces() { return Object.keys(tagMemo.at).filter(k => k[0] === 'L' || k[0] === 'I').map(k => [k.slice(1), tagMemo.at[k][0], tagMemo.at[k][1]]); },
    pickLanding(id) { const L = LANDINGS.find(q => q.id === id); pickPlace = { name: L.name, at: landingAt(L), landing: L.id }; renderPanel(); },
    pickArea(n) { const a = allAreas().find(q => q.b.name === n); pickPlace = { name: a.name, at: a.at, area: a.b.name }; renderPanel(); },
    landings() { return LANDINGS.map(L => [L.id, landingAt(L)]); },
    goIsle(i) { fitLandings(i); },
    get roamer() { return roamer; }, get centred() { return centred(); }, get body() { return HG; }, liveBoth() { liveView = 'both'; renderPanel(); }, get crew() { return crew; }, get mode() { return mode; }, view, people, tap, wpx, layers, person, tileOf, setMode };   // for tests
  requestAnimationFrame(draw);
})();
