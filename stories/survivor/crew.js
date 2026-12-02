/* crew.js - STORY (Survivor test island). The game and the host and production crew's view on one page: a
   MOCK-UP (survivor_crew.html). The game plays in a frame on the left; this file is the crew's side.

   What it shows: one map of the whole island that you drag, pinch and zoom like a phone map; a catalog of things
   to place (a bush, a rock...) with something hidden inside (an idol, an advantage, a note); where every player
   is and how they move; and where each sleeping mat lies.

   What is real: the map and pictures are the game's own (taken from the game in the frame). What you place
   here appears in the game, and can be shaken out and collected there. The game's hero shows here, live.
   What is pretend: MAYA, DEV and LU walk about by themselves so the map has people on it. There is no server
   yet, so the two pages only talk inside one browser (browser storage plus a message channel). */
(function () {
  'use strict';
  const $ = (s, root) => (root || document).querySelector(s);
  const make = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'survivor-crew-v1', T = 16;
  const cv = $('#map'), ctx = cv.getContext('2d'), wrap = $('#mapwrap');
  let G = null, maps = null, base = null;

  /* ---------------- the island as one map: where each room of the game sits ---------------- */
  const ROOMS = [
    { id: 'jungle', name: 'Jungle', ox: 2, oy: 0 }, { id: 'clearing', name: 'Hidden clearing', ox: 26, oy: 4 },
    { id: 'camp', name: 'Camp', ox: 3, oy: 18 }, { id: 'beach', name: 'Beach', ox: 0, oy: 34 }
  ];
  const WW = 38, WH = 48;
  const room = id => ROOMS.find(r => r.id === id);
  function roomAt(wx, wy) {
    for (const r of ROOMS) { const m = maps[r.id], x = wx - r.ox, y = wy - r.oy; if (x >= 0 && y >= 0 && x < m.w && y < m.h) return { room: r, map: r.id, x, y }; }
    return null;
  }
  function groundAt(wx, wy) {                           // the tile to draw at a spot on the big map
    const r = roomAt(wx, wy);
    if (r) return maps[r.map].t[r.y][r.x];
    if (wy >= 34) return maps.beach.t[wy - 34][25];                          // the shore and the sea carry on to the east
    if ((wx === 12 || wx === 13) && (wy === 16 || wy === 17 || wy === 32 || wy === 33)) return 'p';   // the trails between rooms
    if ((wx === 24 || wx === 25) && wy === 8) return 'o';                    // the secret gap
    return '#';
  }

  /* ---------------- what can be placed, and what can be hidden inside ---------------- */
  const KINDS = [['bush', 'Bush'], ['fern', 'Fern'], ['rock', 'Rock'], ['log', 'Log'], ['mound', 'Sand mound']];
  const HOLDS = [['', 'Nothing'], ['idol', 'Idol'], ['advantage', 'Advantage'], ['note', 'Note'], ['coconut', 'Coconut']];
  const kindName = k => k === 'spot' ? 'bush' : (KINDS.find(q => q[0] === k) || ['', k])[1].toLowerCase();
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

  /* ---------------- two maps: the camp area (the hand-made rooms), and the whole big island ---------------- */
  let mode = 'camp';
  const mapW = () => (mode === 'island' ? G.islandScale.across : WW) * T, mapH = () => (mode === 'island' ? G.islandScale.down : WH) * T;
  const inMode = map => (map === 'world') === (mode === 'island');
  const big = () => (G && G.ISLAND_SET) ? 'the set' : 'the big island', Big = () => (G && G.ISLAND_SET) ? 'The set' : 'Big island';   // what the open world is called: the real set, or the old test island
  const nameOf = map => map === 'world' ? Big() : room(map).name;
  const made = new Map();                                       // rooms of the big island worked out so far (for looking up a tile)
  function islandRoom(cx, cy) {
    const k = cx + ',' + cy; let r = made.get(k);
    if (!r) { r = G.islandMake(cx, cy); made.set(k, r); if (made.size > 500) made.delete(made.keys().next().value); }
    return r;
  }
  function tileOf(map, x, y) {
    if (map !== 'world') return (maps[map].t[y] || [])[x];
    const S = G.islandScale; if (x < 0 || y < 0 || x >= S.across || y >= S.down) return null;
    const r = islandRoom(Math.floor(x / S.CS), Math.floor(y / S.CS)); return r.t[y - r.world.y0][x - r.world.x0];
  }

  function read() { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return (c && Array.isArray(c.things)) ? c : { things: [] }; } catch (e) { return { things: [] }; } }
  let crew = read();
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
  const pick = { kind: null, holds: '', preset: '', name: '', text: '', need: 3 };   // what the Place tab is set to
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
  const TABS = { room: [['live', 'Live'], ['place', 'Items'], ['cast', 'Players']], setup: [['cast', 'Season'], ['schedule', 'Schedule'], ['games', 'Games']] };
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
    [['MAYA', 'camp', 6, 8, { cloth: C.RO, hair: C.IN, hairStyle: 'long', addons: [['buff', C.SA], 'backpack'] }, [5, 9]],
      ['DEV', 'jungle', 12, 12, { cloth: C.MT, hair: C.IN, addons: [['buff', C.RB], 'backpack'] }, [15, 5]],
      ['LU', 'beach', 9, 3, { cloth: C.AY, hair: C.AM, addons: [['buff', C.SA], 'backpack'] }, [16, 11]]
    ].forEach(([who, map, x, y, o, mat]) => people.push({ who, style: look(who.toLowerCase(), o), map, x, y, dir: 'down', seen: true, matAt: { x: mat[0], y: mat[1] }, wait: 30 + Math.random() * 90, last: null }));
    people.forEach(p => { p.trail = []; if (p.seen) snap(p); });
    try { const m = JSON.parse(localStorage.getItem('survivor-presence') || 'null'); if (m) hear(m, true); } catch (e) { /* fine */ }
  }
  const wpx = (map, x, y) => { if (map === 'world') return [x * T, y * T]; const r = room(map); return [(r.ox + x) * T, (r.oy + y) * T]; };
  function snap(p) { const q = wpx(p.map, p.x, p.y); p.px = q[0]; p.py = q[1]; p.moving = false; }
  function hear(m, old) {                                       // the game says where its hero is
    const p = person('YOU'); if (!p) return;
    if (m.world) { m = Object.assign({}, m, { map: 'world', x: m.world.x, y: m.world.y }); }   // out on the big island: the place is in whole-island tiles
    else if (!maps[m.map]) return;
    const moved = !p.seen || p.map !== m.map || p.x !== m.x || p.y !== m.y;
    if (p.seen && moved) p.trail.push([p.map, p.x, p.y]);
    if (p.trail.length > 14) p.trail.shift();
    const jump = !p.seen || p.map !== m.map, crossed = p.seen && (p.map === 'world') !== (m.map === 'world');
    if (crossed) p.trail = [];
    p.map = m.map; p.x = m.x; p.y = m.y; p.dir = m.dir || 'down'; p.pace = m.pace || 2; p.pack = m.pack !== false; p.packAt = m.packAt || null; p.matAt = m.matAt || null; const had = (p.has || []).join('|'); p.has = m.has || [];
    p.seen = true; if (jump) snap(p);
    if (!old) heard = Date.now();
    if (crossed && follow === 'YOU') setMode(m.map === 'world' ? 'island' : 'camp', true);
    if (moved || old || had !== p.has.join('|')) renderPanel();
  }
  if (chan) {
    chan.onmessage = e => {
      const d = e.data || {};
      if (d.t === 'pos') hear(d);
      else if (d.t === 'voted') { if (tc && tc.at === d.by) { castVote(d.by, d.for, d.ink); hostCmd({ cmd: 'walk', path: tc.back, face: 'up' }); } }   // the player on this device has written a name in the booth
      else if (d.t === 'crew') { const sea = crew.season; crew = (d.crew && Array.isArray(d.crew.things)) ? d.crew : read(); if (sea) crew.season = sea; if (!(tab === 'cast' && !sea.begun)) renderPanel(); renderCard(); }   // the season is the host's: the game never changes it
    };
    setInterval(() => chan.postMessage({ t: 'hello' }), 2000);
  }
  addEventListener('storage', e => { if (e.key === KEY) { crew = read(); renderPanel(); renderCard(); } });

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
    const ok = STEPS.filter(q => (!p.home || Math.max(Math.abs(p.x + q[0] - p.home.x), Math.abs(p.y + q[1] - p.home.y)) <= 8) && !blocked(p.map, p.x + q[0], p.y + q[1]) && (!q[0] || !q[1] || (!blocked(p.map, p.x + q[0], p.y) && !blocked(p.map, p.x, p.y + q[1]))));
    if (!ok.length) { p.wait = 40; return; }
    const q = (p.last && ok.includes(p.last) && Math.random() < 0.72) ? p.last : ok[Math.floor(Math.random() * ok.length)];
    p.trail.push([p.map, p.x, p.y]); if (p.trail.length > 14) p.trail.shift();
    p.x += q[0]; p.y += q[1]; p.dir = q[2]; p.last = q; p.pace = 2;
    const w = (G.WARPS[p.map] || []).find(o => o.x === p.x && o.y === p.y);
    if (w && maps[w.to]) p.door = w; else if (w) { const back = p.trail.pop(); if (back) { p.x = back[1]; p.y = back[2]; } p.last = null; }   // the pretend players stay in the hand-made rooms
    p.wait = Math.random() < 0.7 ? 0 : 40 + Math.random() * 160;
  }
  function movePeople() {
    people.forEach(p => {
      if (!p.seen) return;
      if (!p.real && !p.hold) wander(p);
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
  let gath = null, pickWho = 'all', pickPlace = 0, lastCast = '', rec = null, clip = null, said = [], mock = [], mockTo = 'Everyone';
  const hostCmd = d => { if (chan) chan.postMessage(Object.assign({ t: 'host' }, d)); };
  function clearGround(cx, cy, w, h) {                          // the nearest patch of open ground that size
    const ok = (x0, y0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = tileOf('world', x0 + i, y0 + j); if (!t || !'sgpy'.includes(t) || thingAt('world', x0 + i, y0 + j)) return false; } return true; };
    for (let r = 0; r <= 90; r += 2) for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x0 = cx - (w >> 1) + i, y0 = cy - (h >> 1) + j; if (ok(x0, y0)) return { x: x0, y: y0 }; }
    return null;
  }
  function startGather() {
    if (gath) return;
    const S = crew.season, P = PLACES[pickPlace], b = G.ISLAND_SET.boat.find(q => q.name === P[0]);
    const tribes = S.tribes.map((t, i) => i).filter(i => pickWho === 'all' || pickWho === i), rows = Math.max(...tribes.map(i => Math.ceil(people.filter(p => p.cast && p.cast.tribe === i).length / 2)));
    const w = tribes.length * 3 - 1,                             // each tribe stands two abreast, a gap between tribes: close enough that a player at the back still sees the host
       at = b && clearGround(b.x, b.y, w + 5, rows + 9);
    if (!at) return say('No clear ground there.');
    const list = [];
    tribes.forEach((ti, k) => people.filter(p => p.cast && p.cast.tribe === ti).forEach((p, m) => { const mark = { x: at.x + 1 + k * 3 + m % 2, y: at.y + 2 + Math.floor(m / 2) }; list.push({ p, mark, land: { x: mark.x, y: mark.y + 6 } }); p.hold = true; }));
    const from = list.reduce((a, o) => [a[0] + o.p.x / list.length, a[1] + o.p.y / list.length], [0, 0]);
    gath = { place: P, phase: 'called', t: 0, list, host: { x: at.x + 1 + (w >> 1), y: at.y }, booth: { x: at.x + w + 3, y: at.y + 1 }, aisle: at.y + 2 + rows, from, to: [at.x + 1 + (w >> 1), at.y + rows + 8], who: pickWho === 'all' ? 'Everyone' : S.tribes[pickWho].name };
    said = []; renderPanel(); say(gath.who + (pickWho === 'all' ? ' are' : ' is') + ' called to ' + P[1] + '.');
  }
  function releaseGather() { if (gath && gath.phase === 'locked') { gath.phase = 'leaving'; gath.t = 0; const me = gath.list.find(o => o.p.real); if (me) hostCmd({ cmd: 'walk', path: 'dddddd', face: 'down' }); renderPanel(); } }
  function dropGather() { if (!gath) return; gath.list.forEach(o => { const p = o.p; p.hold = false; p.away = false; if (!p.real) { p.x = p.home.x; p.y = p.home.y; snap(p); } }); const h = people.findIndex(p => p.host); if (h >= 0) people.splice(h, 1); hostCmd({ cmd: 'free' }); gath = null; tc = null; if (crew.run) crew.run.wait = null; }
  function stepGather() {
    const g = gath; if (!g) return; g.t++;
    const sims = g.list.filter(o => !o.p.real), me = g.list.find(o => o.p.real);
    if (g.phase === 'called' && g.t > 50) {                      // they go to the boat: off the map for a moment
      g.phase = 'boat'; g.t = 0; sims.forEach(o => { o.p.away = true; });
      if (me) hostCmd({ cmd: 'boat', text: 'THE BOAT TAKES YOU TO ' + g.place[2], to: me.land });
      seeBoat(); renderPanel();
    } else if (g.phase === 'boat' && g.t > 170) {                // set down a few steps from their marks; the host is waiting
      g.phase = 'walking'; g.t = 0; sims.forEach(o => { const p = o.p; p.away = false; p.x = o.land.x; p.y = o.land.y; p.dir = 'up'; p.trail = []; snap(p); });
      people.push({ who: 'HOST', host: true, style: G.STYLES.host, map: 'world', x: g.host.x, y: g.host.y, dir: 'down', seen: true, hold: true, trail: [], has: [] }); snap(people[people.length - 1]);
      if (me) hostCmd({ cmd: 'walk', path: 'uuuuuu', face: 'up' });
      follow = null; flyTo((g.host.x + 0.5) * T, (g.host.y + 5) * T, Math.min(2.2, W / (15 * T))); renderPanel();
    } else if (g.phase === 'walking') {                          // walked in by the computer, a tile at a time
      let moving = false; sims.forEach(o => { const p = o.p; if (p.y > o.mark.y) { moving = true; if (!p.moving) { p.y--; p.dir = 'up'; p.pace = 2; } } else if (p.moving) moving = true; });
      if (!moving && g.t > 80) { g.phase = 'locked'; g.t = 0; if (run().wait === 'gather') { run().wait = null; run().step++; quiet(); } renderPanel(); say('Everyone is in place.'); }
    } else if (g.phase === 'leaving') {
      let moving = false; sims.forEach(o => { const p = o.p; if (p.y < o.land.y) { moving = true; if (!p.moving) { p.y++; p.dir = 'down'; p.pace = 2; } } else if (p.moving) moving = true; });
      if (!moving && g.t > 80) { g.phase = 'boatback'; g.t = 0; sims.forEach(o => { o.p.away = true; }); const h = people.findIndex(p => p.host); if (h >= 0) people.splice(h, 1); if (me) hostCmd({ cmd: 'boat', text: 'THE BOAT TAKES YOU BACK TO CAMP', to: me.p.home }); seeBoat(); renderPanel(); }
    } else if (g.phase === 'boatback' && g.t > 170) {
      sims.forEach(o => { const p = o.p; p.away = false; p.hold = false; p.x = p.home.x; p.y = p.home.y; p.trail = []; snap(p); }); if (me) { me.p.hold = false; hostCmd({ cmd: 'free' }); }
      const c = g.from; gath = null; tc = null; if (run().wait === 'release') { run().wait = null; run().step++; quiet(); } flyTo(c[0] * T, c[1] * T, Math.min(1.2, view.s * 3)); renderPanel(); say('Everyone is back at camp.');
    }
  }
  function seeBoat() { const g = gath, dx = Math.abs(g.from[0] - g.to[0]), dy = Math.abs(g.from[1] - g.to[1]); follow = null; flyTo((g.from[0] + g.to[0]) / 2 * T, (g.from[1] + g.to[1]) / 2 * T, Math.min(W / ((dx + 500) * T), H / ((dy + 500) * T))); }   // pull back so the whole crossing shows
  function drawBoats(X, Y) {                                    // the boat, on the host's map, while they are on it
    const g = gath; if (!g || (g.phase !== 'boat' && g.phase !== 'boatback')) return;
    const f = Math.min(1, g.t / 170), a = g.phase === 'boat' ? g.from : g.to, b = g.phase === 'boat' ? g.to : g.from, x = X((a[0] + (b[0] - a[0]) * f) * T), y = Y((a[1] + (b[1] - a[1]) * f) * T);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#0a66d8'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#7a4e32'; ctx.beginPath(); ctx.moveTo(x - 7, y - 1); ctx.lineTo(x + 7, y - 1); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x - 4, y + 4); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 0.5, y - 7, 1.5, 6);
  }
  function tellCast() {                                         // the stand-in for a server: tell the game where everyone else is
    if (!chan || !SEA || !crew.season.begun) { if (lastCast && chan) { lastCast = ''; chan.postMessage({ t: 'cast', list: [] }); } return; }
    const list = people.filter(p => !p.real && p.seen && !p.away && p.map === 'world').map(p => p.host ? { id: 'host', host: true, x: p.x, y: p.y, dir: p.dir } : { id: p.cast.id, name: p.who, tribe: p.tribe.name, look: p.cast.look, buff: p.tribe.color, x: p.x, y: p.y, dir: p.dir });
    const ev = eventNow(), challenge = !!(ev && CHALLENGE.includes(ev.kind) && run().step > 0);     // a challenge is running: the game stops finding the way for the player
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
    if (act === 'gather') { if (gath) return say('They are already gathered. Release them first.'); pickPlace = arg === 'tribal' ? 1 : 0; if (arg !== 'tribal') pickWho = 'all'; startGather(); if (gath) { r.wait = 'gather'; renderPanel(); } return; }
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

  function renderLive() {
    const el = $('#tab-live'), S = crew.season; el.innerHTML = '';
    const bigBtn = (label, cls, fn) => { const b = make('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.style.cssText = 'width:100%;min-height:52px;font-size:17px;margin-top:10px'; b.addEventListener('click', fn); return b; };
    if (!S.begun) { const c = make('div', 'card'); c.appendChild(make('div', 't', 'No season is running')); c.appendChild(make('p', 'hint', 'Set the rules, the cast and the schedule, then press BEGIN.')); c.appendChild(bigBtn('Set up the season and BEGIN \u203a', '', () => openMenu(true, 'cast'))); el.appendChild(c); return; }
    renderToday(el);
    /* gather, by hand: the same thing the timeline does, whenever he wants it */
    const gc = make('div', 'card');
    if (!gath) {
      gc.appendChild(make('div', 'field', '<span>Who</span>')).appendChild(segOf([['all', 'Everyone']].concat(S.tribes.map((t, i) => [i, t.name])), () => pickWho, v => { pickWho = v; }));
      gc.appendChild(make('div', 'field', '<span>Where</span>')).appendChild(segOf(PLACES.map((p, i) => [i, p[1]]), () => pickPlace, v => { pickPlace = v; }));
      const gb = bigBtn('Gather', 'quiet', startGather); gb.id = 'gather'; gc.appendChild(gb);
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
    el.appendChild(make('h2', '', gath ? 'Gathered' : 'Gather by hand')); el.appendChild(gc);
    /* cut scene */
    el.appendChild(make('h2', '', 'Cut scene'));
    const cc = make('div', 'card'), cs = make('div', 'seg'); CUTS.forEach(c => { const b = make('button', '', c[0].charAt(0) + c[0].slice(1).toLowerCase()); b.type = 'button'; b.addEventListener('click', () => { hostCmd({ cmd: 'cut', title: c[0], sub: c[1] }); say('Playing for everyone: ' + c[0].toLowerCase() + '.'); }); cs.appendChild(b); }); cc.appendChild(cs); el.appendChild(cc);
    /* record */
    el.appendChild(make('h2', '', 'Record'));
    const rc = make('div', 'card'); const secs = rec ? Math.round((Date.now() - rec.t0) / 1000) : 0;
    const rb = bigBtn(rec ? '■ Stop  ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : '● Record', rec ? 'warn' : 'quiet', recToggle); rb.style.marginTop = '0'; rb.id = 'rec'; rc.appendChild(rb);
    if (clip && !rec) { const a = make('a', 'btn quiet small', 'Save the video (' + clip.secs + ' s)'); a.href = clip.url; a.download = 'survivor-clip.' + clip.ext; a.id = 'clip'; a.style.cssText = 'display:flex;align-items:center;justify-content:center;margin-top:10px;text-decoration:none'; rc.appendChild(a); }
    rc.appendChild(make('p', 'hint', 'The player screen on this device. No sound.'));
    el.appendChild(rc);
    /* calls and chats: sound only (Tom: everyone is in the game as their avatar; no faces). What the buttons would do, once Discord is behind them */
    const h = make('h2', '', 'Calls and chats '); h.appendChild(make('span', 'tag', 'Mock')); el.appendChild(h);
    const dc = make('div', 'card'), ts = make('select', 'camp'), who = sel && sel.who && person(sel.who) && person(sel.who).cast ? sel.who : null;
    ['Everyone'].concat(S.tribes.map(t => t.name), who ? [who, 'Confessional: ' + who] : []).forEach(n => { const o = make('option'); o.value = o.textContent = n; ts.appendChild(o); });
    if (![...ts.options].some(o => o.value === mockTo)) mockTo = 'Everyone'; ts.value = mockTo; ts.id = 'mockto'; ts.addEventListener('change', () => { mockTo = ts.value; });
    dc.appendChild(line('With', ts));
    const br = make('div', 'seg'); br.style.marginTop = '10px'; [['Call', 'audio'], ['Chat', 'chat']].forEach(k => { const b = make('button', '', k[0]); b.type = 'button'; b.addEventListener('click', () => { mock = mock.filter(m => !(m.to === mockTo && m.kind === k[1])); mock.unshift({ kind: k[1], name: k[1] === 'audio' ? (/^Conf|^[A-Z]+$/.test(mockTo) && mockTo !== 'Everyone' && !S.tribes.some(t => t.name === mockTo) ? 'Call' : 'Group call') : 'Chat', to: mockTo }); if (mock.length > 4) mock.pop(); renderPanel(); }); br.appendChild(b); }); dc.appendChild(br);
    dc.appendChild(make('p', 'hint', 'Sound only: everyone is in the game as their avatar.' + (who ? '' : ' Tap a player on the map to call them, or to open their confessional.')));
    el.appendChild(dc);
    if (mock.length) { const list = make('div', 'list'); list.style.marginTop = '10px'; mock.forEach(m => { const row = make('div', 'item'); row.appendChild(make('div', 'grow', '<div class="t">' + esc(m.name) + ' · ' + esc(m.to) + '</div><div class="s">Production is in it.</div>')); const x = make('button', 'btn warn small', 'End'); x.type = 'button'; x.addEventListener('click', () => { mock = mock.filter(o => o !== m); renderPanel(); }); row.appendChild(x); list.appendChild(row); }); el.appendChild(list); }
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

  function buildBase() {
    base = document.createElement('canvas'); base.width = WW * T; base.height = WH * T;
    const x = base.getContext('2d');
    for (let wy = 0; wy < WH; wy++) for (let wx = 0; wx < WW; wx++) x.drawImage(G.tiles[groundAt(wx, wy)] || G.tiles['#'], wx * T, wy * T);
  }

  /* ---------------- the map view: drag, pinch, wheel, buttons ---------------- */
  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = wrap.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    if (r.width === W && r.height === H && d === dpr) return;
    const first = !W; W = r.width; H = r.height; dpr = d;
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
  function setMode(m, quiet) {                                  // switch between the camp area and the whole big island
    if (m === mode) return;
    mode = m; sel = null; fly = null; if (armed) disarm();
    minS = Math.min(W / mapW(), H / mapH()) * 0.9;
    if (m === 'island' && quiet) { const p = person('YOU'); flyTo(p.px + 8, p.py + 8, 2, true); } else fitAll(true);
    renderChips(); renderCard(); renderPanel();
  }
  const SET_MAP = 'https://claude.ai/artifact/EX7G4Gjqz9hkWK52RL6iMB';   // Tom's own page: the real filming islands, camps, Mana HQ and a camp layout, with sources
  function renderChips() {
    const chips = $('#rooms'); chips.innerHTML = '';
    const add = (label, fn, on) => { const b = make('button', on ? 'on' : '', label); b.type = 'button'; b.addEventListener('click', fn); chips.appendChild(b); return b; };
    if (mode === 'camp') { ROOMS.forEach(r => add(r.name, () => { follow = null; fitRoom(r.id); })); add(Big() + ' \u203a', () => { follow = null; setMode('island'); }, true); }
    else { add('\u2039 Camp area', () => { follow = null; setMode('camp'); }, true); add(G.ISLAND_SET ? 'Whole set' : 'Whole island', () => { follow = null; fitAll(); }); add('Camp gate', () => { follow = null; const g = G.islandGate(); flyTo(g.x * T, g.y * T, 2); });
      if (G.ISLAND_SET && G.ISLAND_SET.bounds) { const b = add('Areas', () => { showBounds = !showBounds; renderChips(); }); if (b && showBounds) b.classList.add('on'); }     // the red bounds of every area: his to switch on and off
    }
    if (follow && follow !== 'YOU') { const p = person(follow); const b = add('Following ' + (p ? p.who : '') + ' \u2715', () => { follow = null; renderChips(); renderPanel(); }); if (b) b.classList.add('on'); }
  }
  function fitRoom(id) { const r = room(id), m = maps[id]; flyTo((r.ox + m.w / 2) * T, (r.oy + m.h / 2) * T, Math.min(W / ((m.w + 2) * T), H / ((m.h + 2) * T))); }
  function showSpot(map, x, y) { setMode(map === 'world' ? 'island' : 'camp'); const q = wpx(map, x, y); flyTo(q[0] + 8, q[1] + 8, closeUp()); }
  const closeUp = () => mode === 'island' ? Math.max(view.s, 2) : Math.max(view.s, Math.min(4, minS * 5));

  const pts = new Map(); let travel = 0, pinch = null;
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); fly = null;
    if (pts.size === 1) travel = 0;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s }; travel = 99; }
  });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) { hover = [e.offsetX, e.offsetY]; return; }
    const dx = e.offsetX - p.x, dy = e.offsetY - p.y; p.x = e.offsetX; p.y = e.offsetY;
    if (pts.size === 1) { travel += Math.abs(dx) + Math.abs(dy); if (travel > 6) { view.x += dx; view.y += dy; clamp(); follow = null; cv.classList.add('drag'); } }
    else if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      view.x += dx / 2; view.y += dy / 2;
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.s * d / pinch.d); follow = null;
    }
  });
  const up = e => {
    const p = pts.get(e.pointerId); if (!p) return;
    pts.delete(e.pointerId); cv.classList.remove('drag');
    if (pts.size < 2) pinch = null;
    if (pts.size === 0 && travel <= 6 && e.type === 'pointerup') tap(p.x, p.y);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { hover = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); fly = null; follow = null; zoomAt(e.offsetX, e.offsetY, view.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0018))); }, { passive: false });
  cv.addEventListener('dblclick', e => { e.preventDefault(); const wx = (e.offsetX - view.x) / view.s, wy = (e.offsetY - view.y) / view.s; flyTo(wx, wy, view.s * 1.8); });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));   // the page itself never zooms
  $('#zoom').addEventListener('click', e => {
    const z = e.target.getAttribute('data-z'); if (!z) return; follow = null;
    if (z === 'fit') return fitAll();
    const cx = (W / 2 - view.x) / view.s, cy = (H / 2 - view.y) / view.s; flyTo(cx, cy, view.s * (z === 'in' ? 1.6 : 1 / 1.6));
  });
  let hover = null;

  /* ---------------- tapping the map ---------------- */
  function spotOf(sx, sy) {
    const x = Math.floor((sx - view.x) / view.s / T), y = Math.floor((sy - view.y) / view.s / T);
    if (mode !== 'island') return roomAt(x, y);
    return tileOf('world', x, y) == null ? null : { map: 'world', x, y };
  }
  function matsList() { return people.filter(p => p.seen && p.matAt).map(p => ({ who: p.who, map: 'camp', x: p.matAt.x, y: p.matAt.y })); }
  function canPlace(r) {
    if (!r) return mode === 'island' ? 'Tap on the island.' : 'Tap inside one of the rooms.';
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
    if (follow && follow !== 'YOU' && !armed) { follow = null; renderChips(); renderPanel(); }      // tapping the map lets go of the player he was following
    if (armed) {
      if (mode === 'island' && view.s * T < 6) { flyTo((sx - view.x) / view.s, (sy - view.y) / view.s, 2); return say('Closer now. Tap the exact spot.'); }   // too far out to aim: the first tap brings him in on that place
      const no = canPlace(r); if (no) return say(no);
      if (armed.move) { const c = thing(armed.move); if (c) { c.map = r.map; c.x = r.x; c.y = r.y; sel = { thing: c.id }; say('Moved.'); } }
      else {
        const c = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 99), map: r.map, x: r.x, y: r.y, kind: armed.kind, holds: holdOf(pick), need: pick.need, found: null };
        crew.things.push(c); sel = null;                            // no card after a drop: the map stays clear for the next one. Tap the thing to see its card
        say(cap(kindName(c.kind)) + ' placed ' + (c.map === 'world' ? 'on ' + big() : 'in the ' + room(c.map).name.toLowerCase()) + (c.holds ? '. It hides ' + aHold(c.holds) + '.' : '. Nothing inside yet.'));
      }
      disarm(); save(); return;
    }
    if (layers.people) {                                        // a person first: they stand on top of everything
      const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s;
      const p = people.find(q => q.seen && inMode(q.map) && wx >= q.px - 2 && wx < q.px + 18 && wy >= q.py - 4 && wy < q.py + 18);
      if (p) { sel = { who: p.who }; setTab('cast'); renderCard(); return; }
    }
    if (r) {
      const c = thingAt(r.map, r.x, r.y);
      if (c) { sel = { thing: c.id }; renderCard(); renderPanel(); return; }
      if (tileOf(r.map, r.x, r.y) === 'b' && (r.map !== 'world' || view.s * T >= 6)) { sel = { spot: [r.map, r.x, r.y] }; renderCard(); return; }
      const m = matsList().find(q => q.map === r.map && q.x === r.x && q.y === r.y);
      if (m) { sel = { who: m.who, mat: true }; renderCard(); return; }
    }
    if (r && r.map === 'world' && view.s * T >= 6 && !solid(tileOf('world', r.x, r.y))) { sel = { place: [r.x, r.y] }; renderCard(); return; }   // a clear spot out on the island: the host can put the player there
    sel = null; renderCard(); renderPanel();
  }
  /* the host moves the player without the walk */
  function sendPlayer(to) {
    if (!live()) return say('Start the game first, on the Player side.');
    if (chan) chan.postMessage({ t: 'goto', to });
    follow = 'YOU'; if (to !== 'camp') setMode('island', true); else setMode('camp');
    say(to === 'camp' ? 'The player is back at camp.' : 'The player is out on ' + big() + '.'); renderPanel();
  }
  $('#go').addEventListener('click', e => { const to = e.target.getAttribute('data-go'); if (to) sendPlayer(to); });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const aHold = h => ({ idol: 'an idol', advantage: 'an advantage', note: 'a note', coconut: 'a coconut' }[h.type] || 'nothing') + (h.name ? ' (' + h.name + ')' : '');
  function arm(a) {
    armed = a; cv.classList.add('aim');
    const bar = $('#armed'); bar.hidden = false;
    $('span', bar).textContent = a.move ? 'Tap where to move it' : 'Tap the map: ' + kindName(a.kind) + (pick.holds ? ' with ' + aHold(holdOf(pick)) + ' inside' : ', empty');
  }
  function disarm() { armed = null; cv.classList.remove('aim'); $('#armed').hidden = true; pick.kind = null; renderPanel(); }
  $('#armed button').addEventListener('click', disarm);
  let toastT = 0;
  function say(text) { const t = $('#toast'); t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }

  /* ---------------- drawing ---------------- */
  let tick = 0;
  function draw() {
    requestAnimationFrame(draw);
    if (!base) return;
    tick++; movePeople(); stepGather(); stepRoutes(); if (!(tick % 12)) tellCast();
    if (wrap.clientWidth < 4) return;                            // only the game is showing
    resize();
    if (fly) { fly.t += 1 / 20; const k = Math.min(1, fly.t), e = 1 - Math.pow(1 - k, 3); ['s', 'x', 'y'].forEach(a => { view[a] = fly.from[a] + (fly.to[a] - fly.from[a]) * e; }); if (k >= 1) { fly = null; clamp(); } }
    if (follow) { const p = person(follow); if (p && p.seen) { view.x += (W / 2 - (p.px + 8) * view.s - view.x) * 0.15; view.y += (H / 2 - (p.py + 8) * view.s - view.y) * 0.15; } }
    const s = view.s, X = wx => Math.round(view.x + wx * s), Y = wy => Math.round(view.y + wy * s);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = mode === 'island' ? '#2866a8' : '#1d5c57'; ctx.fillRect(0, 0, W, H);
    if (mode === 'island') drawIsland(s, X, Y); else ctx.drawImage(base, X(0), Y(0), Math.round(base.width * s), Math.round(base.height * s));
    const tile = (pic, map, x, y, a) => { const q = wpx(map, x, y); if (a != null) ctx.globalAlpha = a; ctx.drawImage(pic, X(q[0]), Y(q[1]), Math.ceil(T * s), Math.ceil(T * s)); ctx.globalAlpha = 1; };
    const ring = (map, x, y, color) => { const q = wpx(map, x, y); ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.strokeRect(X(q[0]) - 2, Y(q[1]) - 2, Math.ceil(T * s) + 4, Math.ceil(T * s) + 4); };
    /* sleeping mats */
    if (layers.mats && mode === 'camp') matsList().forEach(m => tile(bigPic('mat'), m.map, m.x, m.y));
    /* what the crew has placed */
    crew.things.forEach(c => { if (c.kind !== 'spot' && inMode(c.map)) tile(bigPic(c.kind), c.map, c.x, c.y); });
    /* a backpack the player has set down */
    const you = person('YOU');
    if (you && you.seen && you.packAt && inMode(you.packAt.map) && (you.packAt.map === 'world' || maps[you.packAt.map])) { const q = wpx(you.packAt.map, you.packAt.x, you.packAt.y); ctx.drawImage(G.itemIcon('pack'), X(q[0] + 4), Y(q[1] + 5), Math.ceil(8 * s), Math.ceil(8 * s)); }
    /* hidden things: a badge only the crew sees */
    if (layers.hidden) crew.things.forEach(c => {
      if (!c.holds || !inMode(c.map)) return;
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
    if (mode === 'island' && !(SEA && crew.season.begun)) {     // where camp is (once a season has begun, the tribes' badges say it)
      const g = G.islandGate(), gx = X(g.x * T + 8), gy = Y(g.y * T + 8);
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#d6453d'; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(28,28,30,.82)'; const w = ctx.measureText('Camp').width + 10; ctx.fillRect(gx - w / 2, gy + 9, w, 16); ctx.fillStyle = '#fff'; ctx.fillText('Camp', gx, gy + 17.5);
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
      if (T * s >= 5) ctx.drawImage(G.sprite(style, p.dir, frame), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else if (!(p.tribe && !p.real && !picked)) ctx.drawImage(G.sprite(style, p.dir, frame), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else { if (p.tribe && !p.real && !picked) { ctx.globalAlpha = 1; return; } ctx.fillStyle = '#0a66d8'; ctx.beginPath(); ctx.arc(X(p.px + 8), Y(p.py + 8), 6, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }   // far out: a dot for the player and whoever is picked; the rest of a tribe is one badge (below)
      const name = p.who + (p.real && !on ? ' (last seen)' : ''), w = ctx.measureText(name).width + 10, lx = X(p.px + 8), ly = Y(p.py) - 9;
      ctx.fillStyle = p.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; if (p.tribe) { ctx.fillStyle = G.PAL[p.tribe.color]; ctx.beginPath(); ctx.arc(lx - w / 2 - 3, ly, 5, 0, 6.3); ctx.fill(); ctx.fillStyle = p.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; } ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx - w / 2, ly - 8, w, 16, 8) : ctx.rect(lx - w / 2, ly - 8, w, 16); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(name, lx, ly + 0.5); ctx.globalAlpha = 1;
    });
    /* the hard bounds of every area, in red, while he is in Setup (Tom, 2026-12-01: "show me with those red lines the HARD BOUNDS of every area. then we can start refining them") */
    if (mode === 'island' && G.ISLAND_SET && G.ISLAND_SET.bounds && showBounds) {
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#e02020'; ctx.lineWidth = 2; ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      G.ISLAND_SET.bounds.forEach(b => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9; ctx.beginPath();
        b.line.forEach((q, i) => { const x = X(q[0] * T), y = Y(q[1] * T); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.closePath(); if (x1 - x0 > 14) ctx.stroke();                 // far out a small area is only a red knot: leave it off until it can be read
        if (x1 - x0 > 70 && x1 > 0 && x0 < W) { const name = b.name.replace(/^[A-Z]+: /, ''), w = ctx.measureText(name).width + 8; ctx.fillStyle = '#e02020'; ctx.fillRect((x0 + x1) / 2 - w / 2, y0 - 8, w, 15); ctx.fillStyle = '#fff'; ctx.fillText(name, (x0 + x1) / 2, y0); }
      });
    }
    drawBoats(X, Y);
    /* far out, each tribe is one badge at its camp: its color, its name, how many are there */
    if (layers.people && mode === 'island' && T * s < 5 && SEA && crew.season.begun) crew.season.tribes.forEach(tr => {
      const ps = people.filter(p => p.tribe === tr && p.seen && !p.away && p.map === 'world'); if (!ps.length) return;
      const cx = X(ps.reduce((a, p) => a + p.px, 0) / ps.length + 8), cy = Y(ps.reduce((a, p) => a + p.py, 0) / ps.length + 8), name = tr.name + '  ' + ps.length, w = ctx.measureText(name).width + 30;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - w / 2, cy - 11, w, 22, 11) : ctx.rect(cx - w / 2, cy - 11, w, 22); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = G.PAL[tr.color]; ctx.beginPath(); ctx.arc(cx - w / 2 + 12, cy, 6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1c1c1e'; ctx.fillText(name, cx + 8, cy + 0.5);
    });
    /* the names of the rooms, while the map is small */
    if (s < 2.2 && mode === 'camp') { ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; ctx.textAlign = 'left';
      ROOMS.forEach(r => { const tx = X((r.ox + 1) * T) + 4, ty = Y((r.oy + 1) * T) - 2; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(r.name, tx + 1, ty + 1); ctx.fillStyle = '#fff'; ctx.fillText(r.name, tx, ty); }); }
    if (!(tick % 30)) { const pill = $('#live'), on = live(), you2 = person('YOU'); pill.className = 'pill' + (on ? ' on' : ''); pill.textContent = on ? 'Game live' : 'Game not started'; const dot = $('#dot'); dot.className = on ? 'on' : ''; dot.title = pill.textContent; if (((tab === 'cast' && inRoom()) || (tab === 'live' && (rec || (gath && !run().wait)))) && !(tick % 60) && !(document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName))) renderPanel(); }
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
    if (!SEA || !G || !G.ISLAND_SET) { document.querySelectorAll('#tabs button').forEach(b => { const k = b.getAttribute('data-tab'); b.hidden = !k || k === 'live'; b.classList.toggle('on', k === tab); }); ['place', 'hidden', 'cast', 'schedule', 'games', 'live'].forEach(k => { $('#tab-' + k).hidden = k !== tab; }); return; }
    const list = inRoom() ? TABS.room : TABS.setup; if (!list.some(q => q[0] === tab)) tab = list[0][0];
    document.querySelectorAll('#tabs button').forEach(b => { const k = b.getAttribute('data-tab'); if (!k) return; const q = list.find(o => o[0] === k); b.hidden = !q; if (q) b.textContent = q[1]; b.classList.toggle('on', k === tab); });
    const gear = $('#gear'); gear.hidden = false; gear.textContent = admin ? '\u2039 Map' : '\u2630 Menu'; gear.setAttribute('aria-label', admin ? 'Back to the map' : 'Menu: season, schedule, games'); document.body.classList.toggle('menu', admin);
    ['place', 'hidden', 'cast', 'schedule', 'games', 'live'].forEach(k => { $('#tab-' + k).hidden = !(k === tab || (k === 'hidden' && tab === 'place')); });
  }
  $('#tabs').addEventListener('click', e => { const t = e.target.getAttribute('data-tab'); if (t) setTab(t); else if (e.target.id === 'gear') openMenu(!admin); });

  /* ---------------- one page, two sides: show both, or only the game, or only the crew view ---------------- */
  const narrow = () => matchMedia('(max-width: 760px), (max-height: 520px)').matches;   // a phone, either way up
  function show(what) {
    if (what === 'both' && narrow()) what = 'game';              // a phone shows one side at a time
    $('main').setAttribute('data-show', what);
    document.querySelectorAll('#show button, #bar button').forEach(b => b.classList.toggle('on', b.getAttribute('data-show') === what));
    if (what !== 'crew') { try { $('#game').contentWindow.focus(); } catch (e) { /* fine */ } }
  }
  [$('#show'), $('#bar')].forEach(n => n.addEventListener('click', e => { const w = e.target.getAttribute('data-show'); if (w) show(w); }));
  /* held upright, the panel is a sheet over the map: drag the grip, or tap it, for small, half or tall */
  const panel = $('#panel'), grip = $('#grip'), SHEET = [0.1, 0.46, 0.86];
  let sheet = 1, pull = null;
  const sheetOn = () => getComputedStyle(grip).display !== 'none';
  function setSheet(i) { sheet = Math.max(0, Math.min(2, i)); wrap.classList.toggle('tiny', sheetOn() && sheet === 2); panel.style.height = sheetOn() ? Math.max(84, Math.round($('main').clientHeight * SHEET[sheet])) + 'px' : ''; }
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
  addEventListener('resize', () => { if (narrow() && $('main').getAttribute('data-show') === 'both') show('game'); });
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
    HOLDS.forEach(([id, name]) => { const b = make('button', state.holds === id ? 'on' : ''); b.type = 'button'; if (id) b.appendChild(icon(id)); b.appendChild(document.createTextNode(name)); b.addEventListener('click', () => { setHold(state, id); onChange(true); }); seg.appendChild(b); });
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
  function renderPanel() {
    if (!G) return;
    if (!nest) fitTabs();
    if (!nest && tab === 'place' && SEA && G.ISLAND_SET) { nest = true; try { tab = 'hidden'; renderPanel(); tab = 'place'; renderPanel(); } finally { tab = 'place'; nest = false; } { const a = $('#tab-place'), b = $('#tab-hidden'); while (b.firstChild) a.appendChild(b.firstChild); b.hidden = true; } return; }   // in the control room, what is hidden is listed under the hiding tools
    if (tab === 'live') renderLive();
    else if (tab === 'place') {
      const el = $('#tab-place'); el.innerHTML = '';
      if (guide) el.appendChild(guideCard());
      /* THE CATALOGUE (Tom, 2026-12-02): "a scrolling catalogue of items with icons ... tap its picture, then tap
         the spot on the map." One tap on a picture arms it; the sheet drops out of the way so the map is there to tap. */
      const pickUp = () => { if (!pick.kind) pick.kind = 'bush'; arm({ kind: pick.kind }); if (sheetOn()) { setSheet(0); resize(); } renderPanel(); };
      const tile = (pic, name, on, fn) => { const b = make('button', 'cat' + (on ? ' on' : '')); b.type = 'button'; b.appendChild(pic); b.appendChild(make('span', '', name)); b.addEventListener('click', fn); return b; };
      el.appendChild(make('h2', '', 'Items'));
      const items = make('div', 'catalog');
      HOLDS.forEach(([id, name]) => { if (!id) return; items.appendChild(tile(icon(id), name, !!armed && pick.holds === id, () => { setHold(pick, id); pickUp(); })); });
      el.appendChild(items);
      el.appendChild(make('h2', '', 'Hiding places'));
      const grid = make('div', 'catalog');
      KINDS.forEach(([id, name]) => grid.appendChild(tile(thumb(id, null, id === 'mound' || id === 'log' ? 's' : 'g'), name, pick.kind === id, () => { pick.kind = id; if (armed) { arm({ kind: id }); renderPanel(); } else { setHold(pick, ''); pickUp(); } })));
      el.appendChild(grid);
      el.appendChild(make('p', 'hint', armed && armed.kind ? 'Now tap the map: ' + (pick.holds ? cap(pick.holds) + ' in a ' : 'an empty ') + kindName(pick.kind) + '.' : 'Tap an item to hide it in a ' + kindName(pick.kind || 'bush') + ', or tap a hiding place to put it out empty. Then tap the map.'));
      el.appendChild(make('h2', '', 'Details'));
      const card = make('div', 'card'); card.appendChild(insideControls(pick, full => { if (armed && armed.kind) arm(armed); if (full) renderPanel(); })); el.appendChild(card);
      el.appendChild(make('p', 'note', 'Players find a hidden thing by standing at it and shaking it the number of times you set. It falls out onto the ground, and they face it and pick it up.'));
    } else if (tab === 'hidden') {
      const el = $('#tab-hidden'); el.innerHTML = '';
      el.appendChild(make('h2', '', 'Everything you have placed'));
      if (!crew.things.length) { const c = make('div', 'card'); c.appendChild(make('div', 'empty', 'Nothing placed yet.')); el.appendChild(c); return; }
      const list = make('div', 'list');
      crew.things.forEach(c => {
        const b = make('button', 'item' + (sel && sel.thing === c.id ? ' sel' : '')); b.type = 'button';
        b.appendChild(thumb(c.kind, c.holds && c.holds.type, tileOf(c.map, c.x, c.y) === 's' ? 's' : 'g'));
        const txt = make('div', 'grow', '<div class="t">' + esc(c.holds ? holdName(c.holds) + ' in a ' + kindName(c.kind) : cap(kindName(c.kind)) + ', empty') + '</div><div class="s">' + esc((c.holds && c.holds.name ? typeName(c.holds) + ' · ' : '') + nameOf(c.map) + (c.holds ? ' · ' + c.need + (c.need === 1 ? ' shake' : ' shakes') : '')) + '</div>');
        b.appendChild(txt);
        b.appendChild(make('span', 'tag' + (c.found ? ' found' : c.holds ? ' wait' : ''), c.found ? 'Found by ' + esc(c.found) : c.holds ? 'Hidden' : 'Empty'));
        b.addEventListener('click', () => { sel = { thing: c.id }; showSpot(c.map, c.x, c.y); renderCard(); renderPanel(); });
        list.appendChild(b);
      });
      el.appendChild(list);
      const r = make('div', 'row'); r.style.marginTop = '12px';
      const w = make('button', 'btn warn small', wipe ? 'Tap again to remove everything' : 'Remove everything'); w.type = 'button';
      w.addEventListener('click', () => { if (!wipe) { wipe = true; renderPanel(); setTimeout(() => { wipe = false; renderPanel(); }, 3000); return; } wipe = false; crew.things = []; sel = null; save(); say('Everything removed.'); });
      r.appendChild(w); el.appendChild(r);
    } else if (tab === 'schedule') renderSchedule();
    else if (tab === 'games') renderGames();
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
      [['camp', 'At camp'], ['island', 'On ' + big()]].forEach(([to, label]) => { const b = make('button', 'btn quiet small grow', label); b.type = 'button'; b.addEventListener('click', () => sendPlayer(to)); gr.appendChild(b); });
      go.appendChild(gr); el.appendChild(go);
      el.appendChild(make('p', 'hint', 'Or zoom in on ' + big() + ', tap a clear spot, and move the player there.'));
      el.appendChild(make('h2', '', 'Sleeping mats'));
      const mats = make('div', 'list');
      matsList().forEach(m => { const b = make('button', 'item'); b.type = 'button'; b.appendChild(thumb('mat', null, 's')); b.appendChild(make('div', 'grow', '<div class="t">' + esc(m.who) + '’s mat</div><div class="s">Camp. ' + esc(m.who) + ' wakes here.</div>')); b.addEventListener('click', () => { sel = { who: m.who, mat: true }; showSpot(m.map, m.x, m.y); renderCard(); }); mats.appendChild(b); });
      if (!mats.children.length) mats.appendChild(make('div', 'empty', 'No mats laid yet.'));
      el.appendChild(mats);
      el.appendChild(make('p', 'note', 'YOU is the real player: the game on this page. MAYA, DEV and LU are pretend: they walk by themselves so you can see how the map shows people. Each player lays their own mat in camp from the game menu.'));
    }
  }

  /* ---------------- the Season tab: set a season up in three short steps, then BEGIN (lists: season.js) ----------------
     There is no server yet: a season is kept on this device and its other players are walked by this page. */
  let ending = false;
  const dot = color => { const d = make('i'); d.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;flex:none;background:' + G.PAL[color]; return d; };
  const faceOf = (c, tr) => { const cv = document.createElement('canvas'); cv.width = cv.height = 16; cv.getContext('2d').drawImage(G.sprite(G.survivorLook(c.look, tr.color, false, false), 'down', 0), 0, 0); return cv; };
  const typed = (value, hint, put, cls) => { const i = make('input', cls || ''); i.type = 'text'; i.value = value || ''; i.placeholder = hint; i.maxLength = 24; i.addEventListener('input', () => { put(i.value); quiet(); }); return i; };
  function begin() {
    const S = crew.season; S.begun = true; admin = false; document.body.classList.remove('menu'); tab = 'live'; if (!S.cast.some(c => c.id === S.me)) S.me = S.cast[0].id;
    if (!crew.schedule && SCH) { if (!setup) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }); crew.schedule = SCH.build(Object.assign(setup, SEA.forSchedule(S.rules), { players: S.cast.length })); }
    /* on a phone the panel drops out of the way: the map is the news */
    setupPeople(); sendJoin(); fillMe(); follow = null; if (sheetOn()) { setSheet(0); resize(); } setMode('island'); const ps = people.filter(p => p.seen || p.home), xs = ps.map(p => (p.home || p).x), ys = ps.map(p => (p.home || p).y);
    flyTo((Math.min(...xs) + Math.max(...xs)) / 2 * T, (Math.min(...ys) + Math.max(...ys)) / 2 * T, Math.min(W / ((Math.max(...xs) - Math.min(...xs) + 220) * T), H / ((Math.max(...ys) - Math.min(...ys) + 220) * T)));
    save(); say('The season has begun. ' + S.cast.length + ' players are at their camps.');
  }
  function endSeason() { const S = crew.season; if (gath) dropGather(); S.begun = false; S.me = null; ending = false; admin = true; tab = 'cast'; sendJoin(); setupPeople(); fillMe(); sel = null; follow = null; save(); say('The season is over. Set up the next one.'); }
  function fillMe() {                                            // the Player side: which cast member the game on this page is
    const m = $('#me'); if (!m) return; const S = crew.season; m.hidden = !S.begun; m.innerHTML = '';
    S.cast.forEach(c => { const o = make('option'); o.value = c.id; o.textContent = c.name + ' \u00b7 ' + S.tribes[c.tribe].name; m.appendChild(o); }); m.value = S.me || '';
  }
  function renderSeason() {
    const el = $('#tab-cast'), S = crew.season; el.innerHTML = '';
    if (inRoom()) {                                             // the control room's Cast tab: everyone, by tribe
      S.tribes.forEach((tr, ti) => {
        const h = make('h2', ''), camp = (SEA.CAMPS.find(c => c[0] === tr.camp) || [0, tr.camp])[1]; h.appendChild(dot(tr.color)); h.appendChild(document.createTextNode(' ' + tr.name + ' ')); h.appendChild(make('small', '', esc(camp))); h.style.cssText = 'display:flex;align-items:center;gap:6px'; el.appendChild(h);
        const list = make('div', 'list');
        people.filter(p => p.cast && p.cast.tribe === ti).forEach(p => {
          const row = make('button', 'item' + (sel && sel.who === p.who ? ' sel' : '')); row.type = 'button'; row.appendChild(face(p));
          row.appendChild(make('div', 'grow', '<div class="t">' + esc(p.who) + '</div><div class="s">' + esc(p.cast.real || 'No real name yet') + (p.has && p.has.length ? ' \u00b7 holds ' + esc(p.has.join(', ')) : '') + '</div>'));
          if (p.real) row.appendChild(make('span', 'tag' + (live() ? ' live' : ''), live() ? 'You, live' : 'You'));
          row.addEventListener('click', () => { sel = null; follow = p.who; if (p.seen) { setMode(p.map === 'world' ? 'island' : 'camp'); flyTo(p.px + 8, p.py + 8, closeUp()); } if (sheetOn()) { setSheet(0); resize(); } renderChips(); renderPanel(); renderCard(); });   // the map jumps to them and stays on them until he drags or taps it
          list.appendChild(row);
        });
        el.appendChild(list);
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
      const e = make('button', 'btn warn', ending ? 'Tap again to end the season' : 'End the season'); e.type = 'button'; e.style.cssText = 'margin-top:16px;width:100%'; e.addEventListener('click', () => { if (ending) endSeason(); else { ending = true; renderPanel(); } }); el.appendChild(e);
      return;
    }
    /* 2. cast and tribes: the ledger */
    el.appendChild(make('h2', '', '2. Cast and tribes'));
    const cc = make('div', 'card');
    cc.appendChild(line('Players', stepper(() => S.cast.length, v => { SEA.resize(S, v, S.tribes.length); quiet(); }, 6, 24)));
    const tl = line('Tribes', stepper(() => S.tribes.length, v => { SEA.resize(S, S.cast.length, v); quiet(); }, 2, 4)); tl.style.marginTop = '8px'; cc.appendChild(tl);
    const sh = make('button', 'btn quiet small', 'Shuffle the tribes'); sh.type = 'button'; sh.style.cssText = 'margin-top:10px;width:100%'; sh.addEventListener('click', () => { SEA.shuffle(S); quiet(); renderPanel(); }); cc.appendChild(sh);
    el.appendChild(cc);
    S.tribes.forEach((tr, ti) => {
      const head = make('div', 'row'); head.style.cssText = 'margin:14px 2px 6px;gap:8px'; head.appendChild(dot(tr.color));
      head.appendChild(typed(tr.name, 'Tribe name', v => { tr.name = v.toUpperCase().slice(0, 10); }, 'tname'));
      const cs = make('select', 'camp'); SEA.CAMPS.forEach(c => { const o = make('option'); o.value = c[0]; o.textContent = c[1]; cs.appendChild(o); }); cs.value = tr.camp; cs.addEventListener('change', () => { tr.camp = cs.value; quiet(); }); head.appendChild(cs);
      el.appendChild(head);
      const list = make('div', 'list ledger');
      S.cast.filter(c => c.tribe === ti).forEach(c => {
        const row = make('div', 'item'), f = faceOf(c, tr); f.title = 'Tap to change the look'; f.style.cursor = 'pointer'; f.addEventListener('click', () => { SEA.nextLook(c); quiet(); renderPanel(); }); row.appendChild(f);
        const mid = make('div', 'grow'); mid.appendChild(typed(c.name, 'Player name', v => { c.name = v.toUpperCase().slice(0, 10); }, 'pname'));
        const two = make('div', 'row'); two.style.gap = '6px'; two.appendChild(typed(c.real, 'Real name', v => { c.real = v; })); two.appendChild(typed(c.discord, 'Discord', v => { c.discord = v; })); mid.appendChild(two); row.appendChild(mid);
        const mv = make('select', 'tsel'); S.tribes.forEach((t2, k) => { const o = make('option'); o.value = k; o.textContent = t2.name; mv.appendChild(o); }); mv.value = ti; mv.setAttribute('aria-label', 'Tribe'); mv.addEventListener('change', () => { c.tribe = +mv.value; quiet(); renderPanel(); }); row.appendChild(mv);
        list.appendChild(row);
      });
      if (!list.children.length) list.appendChild(make('div', 'empty', 'Nobody yet.'));
      el.appendChild(list);
    });
    /* 3. the schedule: the builder that was already here */
    el.appendChild(make('h2', '', '3. Schedule'));
    const sc = make('div', 'card');
    if (!setup && SCH) setup = Object.assign({}, SCH.DEFAULTS, { start: today() }, crew.schedule ? crew.schedule.set : {});
    if (crew.schedule) { const info = SCH.sum(crew.schedule); sc.appendChild(make('p', '', '<b>' + crew.schedule.days.length + ' days</b>, laid out.')); }
    else if (SCH) { sc.appendChild(line('How many days', stepper(() => setup.days, v => { setup.days = v; }, 1, 39))); sc.appendChild(make('p', 'hint', 'It is laid out for you when you begin.')); }
    const ed = make('button', 'btn quiet small', crew.schedule ? 'Open the schedule' : 'More choices'); ed.type = 'button'; ed.style.cssText = 'margin-top:10px;width:100%'; ed.addEventListener('click', () => setTab('schedule')); sc.appendChild(ed);
    el.appendChild(sc);
    const go = make('button', 'btn', 'Begin the season'); go.type = 'button'; go.id = 'begin'; go.style.cssText = 'margin-top:18px;width:100%;min-height:52px;font-size:17px'; go.addEventListener('click', begin); el.appendChild(go);
    el.appendChild(make('p', 'note', 'Simulated on this device.'));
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
    const go = make('button', 'btn', crew.schedule ? 'Build it again' : 'Build the schedule'); go.type = 'button'; go.style.marginTop = '12px'; go.style.width = '100%';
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
  function renderGames() {
    const el = $('#tab-games'); el.innerHTML = '';
    if (!GMS) { el.appendChild(make('div', 'empty', 'The list of games could not be loaded.')); return; }
    el.appendChild(make('h2', '', 'Games to pick from'));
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
      return;
    }
    if (sel.who && person(sel.who) && person(sel.who).cast && !sel.mat) {   // a cast member: who the avatar really is
      const p = person(sel.who), c = p.cast, r = make('div', 'row'); r.style.gap = '10px'; const f = face(p); f.style.cssText = 'width:48px;height:48px;image-rendering:pixelated;flex:none'; r.appendChild(f);
      r.appendChild(make('div', 'grow', '<h3 style="margin:0">' + esc(p.who) + '</h3><div>' + esc(c.real || 'No real name yet') + (c.discord ? ' \u00b7 @' + esc(c.discord) : '') + '</div>')); card.appendChild(r);
      const t = make('p', ''); t.appendChild(dot(p.tribe.color)); t.appendChild(document.createTextNode(' ' + p.tribe.name + ' tribe \u00b7 ' + (p.has && p.has.length ? 'holds ' + p.has.join(', ') : 'holds nothing') + (p.real ? ' \u00b7 the player on this device' : ''))); card.appendChild(t);
      return;
    }
    if (sel.who) {
      const p = person(sel.who);
      card.appendChild(make('h3', '', esc(sel.mat ? p.who + '’s sleeping mat' : p.who)));
      card.appendChild(make('p', '', esc(sel.mat ? 'In camp. ' + p.who + ' wakes here when they come back to the game.' : (p.real ? (live() ? 'The real player, live. ' : 'The real player. The game has not started. ') : 'A pretend player. ') + (p.map === 'world' ? 'Out on the big island.' : 'In the ' + room(p.map).name.toLowerCase() + '.'))));
      return;
    }
    let c = sel.thing ? thing(sel.thing) : thingAt(sel.spot[0], sel.spot[1], sel.spot[2]);
    if (sel.thing && !c) { sel = null; card.hidden = true; return; }
    const map = c ? c.map : sel.spot[0], isSpot = !c || c.kind === 'spot';
    const h0 = (c && c.holds) || {};
    const state = { holds: h0.type || '', preset: h0.kind || '', name: h0.name || '', text: h0.text || '', need: c ? c.need || 3 : 3 };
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
    { const bi = $('#go [data-go=island]'); if (bi) bi.textContent = Big(); }
    if (SEA && G.ISLAND_SET) { mode = 'island'; admin = !crew.season.begun; tab = admin ? 'cast' : 'live'; document.body.classList.toggle('menu', admin); }   // not begun: the menu opens by itself, on Season, where BEGIN is
    if (SEA) { fillMe(); const m = $('#me'); if (m) m.addEventListener('change', () => { crew.season.me = m.value; castPeople(); sendJoin(); save(); say('You are ' + person('YOU').who + '.'); }); if (crew.season.begun) setTimeout(sendJoin, 1500); }
    buildBase(); setupPeople();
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
  window.CREWVIEW = { get crew() { return crew; }, get mode() { return mode; }, view, people, tap, fitRoom, wpx, layers, person, tileOf, setMode };   // for tests
  requestAnimationFrame(draw);
})();
