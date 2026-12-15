/* data.js - STORY (Survivor test island), sketch 2. A first walkable sketch of Tom's Survivor-style game:
   four rooms, a clue in tree mail, a hidden way through the bushes, an idol that takes effort to find,
   and a backpack you carry, set down and must keep track of. One player. No production screens, no
   online play and no Discord yet. The full vision is in stories/survivor/DESIGN.md.

   Ideas from that page that are tried here for real:
     - FINDING TAKES EFFORT. Nothing is found by bumping into it. You stand at a thing and work at it
       (three shakes of a bush, three pulls of bamboo) before it gives anything up.
     - THE BACKPACK IS A THING IN THE WORLD, not a menu. You wear it on your back. What you find goes in it
       only if it is with you.
     - THINGS FALL TO THE GROUND. A coconut shaken loose drops, bounces and lies there, and it is in the way
       until you pick it up: face it and reach for it (A2, or A). Picking up by walking into a thing is kept
       as a switch for each kind of thing (WALK_OVER below); nothing uses it right now.
     - ANGLES. The island is not all square corners: trails, the shore and the edge of the jungle run on
       a slant, and you can walk on a slant too (two arrow keys, or the stick at 45 degrees). */
(function () {
  'use strict';
  const G = window.G;
  const CAT = window.SURVIVOR_CATALOG;                           // THE CATALOGUE (catalog.js): every thing and every number of the economy is defined there, once; the tables below are its views
  const C = G.C;
  const wire = {};                                               // a box other files may read and set: wire.lastSent (what the host was last told; '' to tell it again)
  /* THE DOORWAY for the game's other files (game_body.js, game_fire.js, game_fishing.js): what they read of this one, each a getter, read when used */
  const GAME = { get wire() { return wire; }, get F() { return F; }, get ISLAND() { return ISLAND; }, get gain() { return gain; }, get crew() { return crew; }, get crewSave() { return crewSave; }, get drop() { return drop; }, get work() { return work; }, get packView() { return packView; }, get DAY_MS() { return DAY_MS; }, get mix() { return mix; }, get thingTile() { return thingTile; }, get meName() { return meName; }, get hasTool() { return hasTool; }, get deed() { return deed; }, get layAt() { return layAt; }, get liftAt() { return liftAt; }, get doer() { return doer; }, get onRaft() { return () => { if (F().raft) return true; const P = G.player, c = P && crewAt(G.mapId, P.tx, P.ty); return !!c && c.kind === 'raft'; }; }, get crewAt() { return crewAt; }, get WORD() { return WORD; }, get K() { return K; }, get FOOD() { return FOOD; }, get flintAgain() { return flintAgain; }, get SMART_WORD() { return SMART_WORD; }, get cut() { return cut; }, get ground() { return ground; }, get lvlAt() { return lvlAt; }, get ts() { return ts; }, get groundTake() { return groundTake; }, get keep() { return keep; }, get lyingAt() { return lyingAt; }, get tell() { return m => { if (chan) chan.postMessage(m); }; }, get say() { return say; }, get tearOut() { return tearOut; }, get front() { return front; }, get myCampName() { return myCampName; }, get tellMine() { return tellMine; }, get STEP_NAME() { return STEP_NAME; }, get THIRST_NAME() { return THIRST_NAME; } };
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  G.overlays = G.overlays || [];

  /* ---------------- how people look ---------------- */
  /* the hero wears a buff: a band of the tribe's color round the head. The buff is one of the shared clothes now (src/templates.js) */
  G.STYLES = {
    you:  { id: 'you',  cloth: C.SK, hair: C.WN, legs: C.IN, addons: [['buff', C.RB]] },
    host: { id: 'host', cloth: C.IN, hair: C.IN, legs: C.IN, trim: C.PW, addons: ['zorro'] },   // black hair under a black hat, a grey belt (Tom, 2026-12-03)   // the host is ZORRO (Tom, 2026-12-03): see the add-on below
    crew: { id: 'crew', cloth: C.AY, hair: C.IN, legs: C.IN },
    pilot: { id: 'pilot', skin: C.WN, cloth: C.WN, hair: C.IN, legs: C.TL }      // the boat's driver: always in the boat, at the motor; "a generic island worker. Maybe with their shirts off" (Tom, 2026-12-03)
  };

  /* ---------------- tiles ---------------- */
  const HUT = [0, 1, 2, 3, 4, 5].map(k => 'H' + k), BURE = [0, 1, 2, 3, 4, 5].map(k => 'Hb' + k);   // the six tiles of the shelter, and of a village house (story_art.js)
  /* a stone patch (z, zg) is pebbles on the ground: it never blocks the way, with or without a stone to take (Tom, 2026-12-11, 06:47: "When I pick up a stone, something is still on the ground blocking my path") */
  G.SOLID = new Set('#tbBOmPwvWrHfMFXSLRKDVANC'.split('').concat(['vs', 'vw', 've', 'Pg', 'Vg', 'Y', 'Yg', 'Tv', 'Tb', 'Tl', 'rk', 'Px', 'Pgx', 'Ns'], HUT, BURE));   // Pg Vg Tv Tb Tl rk: the real set's own plants and rock (story_art.js)
  G.ENCOUNTER = new Set();
  /* for the iso view (src/engine_draw.js): which tiles are things standing on some ground, and which are blocks with height */
  G.STANDING = { t: 'g', b: 'g', B: 'g', O: 'g', m: 'g', A: 'g', P: 's', Px: 's', Pgx: 'g', V: 's', M: 's', F: 's', S: 's', r: 's', f: 'p', X: 'p', D: 'w', N: 'g' };
  G.BLOCKS = { '#': { h: 13, side: 'leaves' }, C: { h: 15, side: 'rock' }, H: G.SURVIVOR_HUTS.shelter };                       // thick jungle: a wall of leaves. Huts are buildings: what they are made of is in story_art.js
  HUT.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.shelter; }); BURE.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.bure; });

  /* (What people wear, the tribe boats and the film of the arrival are pictures: they are in story_art.js. The three drawers, 2026-12-09.) */
  G.STYLES.you_pack = Object.assign({}, G.STYLES.you, { id: 'you_pack', addons: G.STYLES.you.addons.concat(['backpack']) });   // the hero with the backpack on: a style of its own, so the sprite store keeps both looks
  /* ONE GAME (Tom, 2026-12-02): "one server one map one host ... The host is the main player ... The castaways view the game and
     interact in the limited way we allow with their limited console view." The host's own sprite is a real player in this
     same game: the host's page runs a copy of it out of sight (survivor.html?host=1) and is its camera and its controls
     (crew.js, "the host's body"). In that copy the hero is the host, it keeps its own save, and it answers to the map, not to
     the orders meant for a castaway. */
  G.HOSTMODE = (() => { try { return /[?&]host=1\b/.test(location.search); } catch (e) { return false; } })();
  if (G.HOSTMODE) G.overlays.push(function hostSword() { if (G.S && G.S.flags && !G.S.flags.swordGiven) { G.S.flags.swordGiven = true; G.S.flags.sword = 1; } });   // the host carries his sword in his backpack
  G.STYLES.host_hip = Object.assign({}, G.STYLES.host, { id: 'host_hip' });   // Zorro with his sword sheathed on his hip (art_zorro.js draws both)
  ['you', 'you_pack', 'host', 'host_hip'].forEach(k => { G.STYLES[k + '_boat'] = Object.assign({}, G.STYLES[k], { id: k + '_boat', addons: (G.STYLES[k].addons || []).concat(['boat']) }); });
  ['host_boat', 'host_hip_boat'].forEach(k => { if (G.survivorZorroDraw) G.STYLES[k].draw = G.survivorZorroDraw(k.replace('_boat', '')); });   // Zorro in a boat: his own picture, the boat round him (story_art.js)
  
  /* ---------------- one open world (Tom, 2026-12-02) ----------------
     The four hand-drawn rooms (camp, jungle, hidden clearing, beach) and the old test island are gone from the
     game. They are kept whole on the branch archive/survivor-hand-drawn-rooms. Everything is the real set now
     (world.js). */
  /* ---- angles: a tile cut corner to corner, half one ground and half another (G.angleTile in src/gfx.js) ---- */
  const RIM = { '#': C.IN, w: C.CR, L: C.SK, W: C.TL, r: C.IN };          // the line drawn along a cut into this ground
  /* ...and the floor and boardwalk of the Tribal Council set (two-letter tiles): things can be set down and picked up there too */
  const PLAIN = { one: 'sgpeqyG', more: ['Qd', 'Qe', 'Qy', 'Qa1'], includes(t) { return typeof t === 'string' && (t.length === 1 ? this.one.includes(t) : this.more.includes(t)); } };   // (Qa1: the middle of the auction's table, where its lot lies: auction_set.js)
  function half(m, x, y, b, corner) {                            // the tile keeps its ground; the half nearest that corner becomes b
    const a = m[y] && m[y][x];
    if (typeof a !== 'string' || a.length !== 1 || a === b) return;
    const id = G.angleTile(a, b, corner, RIM[b] != null ? RIM[b] : RIM[a]);
    if (!PLAIN.includes(a) || '#rW'.includes(b)) G.SOLID.add(id);   // half jungle or half rock blocks the way; half shallow water you can wade
    m[y][x] = id;
  }
  G.buildMaps = function () { return {}; };          // no rooms made by hand: world.js builds the set as you walk
  const way = (x, y, to, tx, ty, dir) => ({ x, y, to, tx, ty, dir, sfx: 'move' });
  G.WARPS = {};

  /* ---------------- things lying on the ground ---------------- */
  /* A thing on the ground is part of the map: its tile is the ground it lies on plus the thing ('s+coconut').
     The picture is put together the first time it is needed. Where things lie is kept in the save (flags.ground),
     so the world can be put back exactly. They block the way until picked up, except the sleeping mat and any kind in WALK_OVER. */
  const SHADE = { s: C.PE, g: C.EM, p: C.AM, e: C.AM };
  /* big things the production crew can place, to hide something in: the word you see while you work at one */
  const KIND = CAT.VIEWS.KIND();                                   // (catalog.js, FIXTURES: what can hide something, and the word for searching it)
  G.ISLAND_KINDS = KIND;
  /* The kinds of thing that are picked up by WALKING INTO them (they lie flat; stepping on one collects it, as every small thing
     used to). The mechanic is kept whole; Survivor uses it for nothing right now. Put a kind here, e.g. ['coconut'], to use it. */
  const WALK_OVER = [];
  function lying(base, item) {
    const id = base + '+' + item;
    if (!G.tiles[id]) {
      G.tiles[id] = G.SURVIVOR_VIEW.lyingPic(base, item, SHADE[base] == null ? C.IN : SHADE[base]);
    }
    if (item !== 'mat' && item !== 'chair' && !/^hammock_h/.test(item) && item !== 'bench' && item !== 'bench_r' && item !== 'raft' && (!/^(platform|shelter)/.test(item) || /^shelterw/.test(item)) && WALK_OVER.indexOf(item) < 0) G.SOLID.add(id);   // (a finished hut, roofed on walls, is solid from outside: Tom, 2026-12-12, "The hut cannot be walked through"; you press {A} at it to go in)   // (the shelter's platform is stepped onto, to lie on your mat)
      // (a chair is sat in: you step onto it; the raft is stood on, to fish the deep water)          // a thing on the ground blocks the way until it is picked up, unless its kind is picked up by walking into it
    if (item !== 'mat') G.STANDING[id] = base;                                   // in the iso view it stands on its ground (the mat lies flat)
    return id;
  }
  const gTile = g => g.veil ? 'veil_' + g.veil : g.item;        // a thing lying there, or the look it is disguised in (2026-12-14: Disguise)
  const lyingAt = (map, x, y) => {
    const row = G.maps[map] && G.maps[map].t[y], t = row && row[x], i = typeof t === 'string' ? t.indexOf('+') : -1;
    return i < 0 ? null : { base: t.slice(0, i), item: t.slice(i + 1) };
  };
  const SHALLOWS = ['w', 'v', 'vs', 'vw', 've'];               // the water close to shore, where a fish trap is set (and its marked-out site, and its heap when worn) (Tom, 2026-12-10, 11:11: "in the water. Close to shore. Not on the beach")
  function lay(map, x, y, item) { const t = G.maps[map].t; if (PLAIN.includes(t[y][x]) || SHALLOWS.includes(t[y][x])) t[y][x] = lying(t[y][x], item); }   // anything may lie in the shallows (Tom, 2026-12-13, 07:07: set down in the pale water, it lies on the bottom); a trap, site, heap or raft always could
  function lift(map, x, y) { const l = lyingAt(map, x, y); if (l) G.maps[map].t[y][x] = l.base; return l; }

  /* A place is { map, x, y }. In the hand-made rooms that is simply the room and the tile. The big island
     (world.js) is one huge map shown as many overlapping rooms, so out there a place is { map: 'world', x, y }
     in whole-island tiles, and the same place can be in several rooms at once. world.js swaps in its own
     where() and rooms(), and adds step() and sync(). */
  const ISLAND = G.ISLAND = {
    where: (map, x, y) => ({ map, x, y }),
    rooms: p => (G.maps[p.map] ? [[p.map, p.x, p.y]] : []),
    PLAIN, half, lay, way, walkOver: WALK_OVER,
    kinds: KIND, things: () => crew.things,                      // what the crew has placed (world.js lays it in new rooms)
    lays: c => thingTile(c)                                      // the picture a placed thing shows right now (a rack shows its tool only while the tool is home)
  };
  /* THE TRIBE'S TOOLS (Tom, 2026-12-07, by voice). The tool rack is gone: "Get rid of it. Like the rack, I think we just need to get rid
     of that idea altogether. I don't like it." A tool is a thing like any other: it lies on the ground, sits in a crate, rides in a
     backpack or the hands. What is left of the old idea is that A SHARED TOOL NEVER LEAVES THE GAME WITH A PLAYER: when its holder is
     out of the game, or gone from it for more than 30 seconds, it goes home to the tribe's landing (the host's page does that:
     crew.js, THE TOOLS GO HOME; this game tells it what it carries, and drops what it is told went home). */
  const SMART_WORD = CAT.VIEWS.SMART_WORD();
  /* THE SHELTER'S BEDS (Tom, 2026-12-10). A platform or a roofed shelter is three tiles, and a mat goes on each: "a platform that only fits
     what it shows"; "first come, first serve". isBed: is this placed thing one; bedAt: the one at a place; matOn: is anyone's mat on it
     (mine from my save, the others' from the crew's list); bedRoot: its first tile, which carries a roof going up (up). */
  const isBed = c => !!c && (c.kind === 'platform' || c.kind === 'shelter');
  const bedAt = p => crew.things.find(c => isBed(c) && c.map === p.map && c.x === p.x && c.y === p.y) || null;
  const matOn = c => { const f = G.S ? F() : {}, me = G.S ? meName() : '',   /* (the host's own map has no player of its own) */ at = m => !!m && m.map === c.map && m.x === c.x && m.y === c.y; return at(f.matAt) || Object.keys(crew.mats || {}).some(w => w !== me && at(crew.mats[w])); };
  const bedRoot = c => c.of ? crew.things.find(q => q.id === c.of) || c : c;
  /* THE HUT HOLDS MANY (Tom, 2026-12-11: walls and a roof make "more of like a little hut"; nobody can see in, so its inside can hold a merged
     camp). A finished hut (roofed, on walls) takes mats up to TUNE.hut.beds in all, several to a tile; whoever stands on one of its tiles is
     inside: not drawn to the others and not in their way (cast.js). A platform, walled or not, still holds the one mat a tile it shows. */
  const HUTD = CAT.TUNE.hut;
  const isHut = c => !!c && c.kind === 'shelter' && !!bedRoot(c).walls;
  const hutTiles = r => [r].concat(crew.things.filter(q => q.of === r.id));
  const hutMats = r => { const T = hutTiles(r), on = m => !!m && T.some(c => c.map === m.map && c.x === m.x && c.y === m.y), f = G.S ? F() : {}, me = G.S ? meName() : '', out = [];
    if (on(f.matAt)) out.push(me); Object.keys(crew.mats || {}).forEach(w => { if (w !== me && on(crew.mats[w])) out.push(w); }); return out; };
  G.survivorInHut = (wx, wy) => { const b = crew.things.find(q => q.kind === 'shelter' && q.map === 'world' && q.x === wx && q.y === wy); return isHut(b); };   // (cast.js: who is out of sight)
  G.survivorHutMats = id => { const r = crew.things.find(q => q.id === id); return r ? hutMats(r) : []; };   // (tests)
  const bedsRelay = () => crew.things.forEach(c => { if (isBed(c)) { liftAt(c); layAt(c, thingTile(c)); } });
  /* THE ROOF WEARS in rain, twice as fast in a storm, and is mended with fronds a step at a time (Tom, 2026-12-10, 06:57 to 07:09). Its wear is
     kept on its first tile (wear: { v, t }); catalog.js works out how far it has gone since. Looks: 0 full, 1 a little sparse, 2 totally sparse. */
  const roofWear = c => CAT.rain.wear(crew.weather, bedRoot(c).wear, Date.now(), K);
  const roofLook = c => CAT.rain.look(roofWear(c));
  function thingTile(c) {
    if (c.natural) return null;                                  // hidden in a bush that grows there (2026-12-14): the bush is the island's own, nothing laid over it
    if (c.kind === 'firepit') { const l = lvlAt(c, Date.now()); return 'firepit' + (l ? '_lit' + l : c.wood ? '_w' : '') + (potOn(c) ? '_pot' : '') + (c.big ? '_big' : c.up ? '_up' : ''); }   // (big: the big fire's wide ring; up: its stones going in round the small one)
    if (G.survivorPlayTile) { const pt = G.survivorPlayTile(c); if (pt) return pt; }   // a board slot, the caller's perch, a dug pile (game_play.js)
    if (c.kind === 'raft') return c.rider ? null : 'raft';   // (ridden, it is drawn under its rider: game_raft.js)   // cold, laid with wood, or burning; with or without the pot
    if (c.kind === 'well') return 'well';
    if ((c.kind === 'site' || c.kind === 'siteend') && c.heap) return c.kind === 'siteend' ? 'heap_r' : (MK(c.makes) || {}).wide > 1 ? 'heap_l' : 'heap';   // what a storm broke: a heap where it stood (small, or the two halves of a large one)
    if (c.kind === 'site' || c.kind === 'siteend') { const wd = c.kind === 'site' ? (MK(c.makes) || {}).wide || 1 : ((MK((crew.things.find(q => q.id === c.of) || {}).makes) || {}).wide || 1); return wd < 2 ? 'site' : c.kind === 'site' ? 'site_l' : c.n >= wd - 1 ? 'site_r' : 'site_m'; }   // one marker over the whole footprint
    if (c.kind === 'bench') return c.of ? 'bench_r' : 'bench';
    if (isBed(c)) return (bedRoot(c).walls ? (c.kind === 'shelter' ? 'shelterw' : 'platformw') : c.kind) + (c.kind === 'shelter' && roofLook(c) > 0 ? '_s' + Math.min(2, roofLook(c)) : '') + (!c.of ? '' : c.n === BUILDS.platform.wide - 1 ? '_r' : '_m') + (c.kind === 'platform' && matOn(c) ? '_mat' : '');   // its left, middle and right tile; a mat on the platform shows (under the roof it does not)
    if (c.kind === 'trap') { const n = trapFish(c, Date.now()); return 'trap' + (n ? '_' + n : ''); }   // the fish trap, with what is in it
    if (c.kind === 'woodrack') return 'woodrack' + (c.wood >= 11 ? '_3' : c.wood >= 5 ? '_2' : c.wood > 0 ? '_1' : '');
    if (c.kind === 'table') return 'table';
    if (c.kind === 'hammock') { if (c.o) { const r = c.of ? crew.things.find(q => q.id === c.of) : c; return 'hammock_h' + c.o + (c.of ? '2' : '1' + (r && r.pillow ? '_p' : '')); } return 'hammock_h' + (c.pillow ? '_p' : ''); }   // hung (game_hammock.js): along its rope, two squares (2026-12-14); an old one-square one as it was
    if (c.kind === 'chair') return c.held ? null : 'chair';   // (carried: it is in someone's hands, 2026-12-13)
    if (c.kind === 'torchstand') { const n = Math.min(BUILDS.torchstand.holds, (c.torches || []).length), id = 'torchstand' + (n ? '_' + n : '');
      if (n && !G.ISLAND_ART[id]) G.ISLAND_ART[id] = G.SURVIVOR_VIEW.standWith(n);   // a cold torch standing in it for each one left there
      return id; }
    if (BOXES[c.kind]) return c.held ? null : c.kind + (!boxCount(c) && G.ISLAND_ART[c.kind + '_e'] ? '_e' : '');   // a container: slumped or open when it is empty
    return KIND[c.kind] ? c.kind : null;
  }
  /* THE LAST BUTTON PRESSED (rest mode, 2026-12-13, 12:30): ten minutes with none and you count as away. Any key, tap or typing counts. */
  let lastAct = Date.now(); ['keydown', 'pointerdown', 'touchstart', 'input'].forEach(k => addEventListener(k, () => { lastAct = Date.now(); }, true));
  const meName = () => G.HOSTMODE ? 'HOST' : (F().me ? F().me.name : 'YOU');
  const hasTool = t => F()[t] > 0 || F().hand === t;            // in the backpack or in the hands
  const SHARED = Object.keys(SMART_WORD);                        // the tools a tribe shares: machete, pot, flint, fishing spear
  /* WHAT THIS PLAYER TRULY HOLDS, FOR THE HOST (Tom, 2026-12-11: "the host and the crew are supposed to have access to everything, including the
     players' backpacks"). One line a kind: [{ k, name, n, hand, find }]. The pack, the hands, and the finds (an advantage, a LOST VOTE). It
     rides in the 'pos' message, so the host's Backpack view and In play are never a guess. A pack set down is still listed: it is theirs. */
  const holdsList = () => { const f = F(), o = {}, add = (k, name, more) => { const e = o[k] || (o[k] = Object.assign({ k, name, n: 0 }, more || {})); e.n++; return e; };
    PILE.forEach(q => { for (let i = 0; i < (f[q[0]] || 0); i++) add(q[0], WORD[q[0]] || String(q[1]).toUpperCase()); });
    if (f.hand) add(f.hand, WORD[f.hand] || String(f.hand).toUpperCase()).hand = 1;
    for (let i = 0; i < (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0); i++) add('idol', 'HIDDEN IDOL');
    for (let i = 0; i < (f.advantage || 0); i++) add('advantage', 'ADVANTAGE');
    (f.finds || []).forEach(n => add('find:' + n.name, String(n.name || 'A FIND').toUpperCase(), { find: Object.assign({ name: n.name, text: n.text || '', item: n.item || 'note' }, n.pw ? { pw: n.pw } : {}) }));
    (f.notes || []).forEach(() => add('note', 'NOTE'));
    if (f.carry) Object.keys(f.carry).forEach(k => { for (let i = 0; i < (f.carry[k].n || 0); i++) add(k, String(f.carry[k].name || k).toUpperCase()); });
    return Object.keys(o).map(k => o[k]); };
  const toolsHeld = () => { const f = F(), o = {}; SHARED.concat(['snorkel']).forEach(t => { const n = (f[t] || 0) + (f.hand === t ? 1 : 0); if (n) o[t] = n; }); return o; };   // (the snorkel goes home as the machete does: Tom, 2026-12-12)
  G.survivorTools = toolsHeld;                                   // (tests)
  /* an old season's racks: a tool at home on one lies on the ground there; one that was out, or on a fire, is counted as home too */
  G.survivorNoRacks = c => { if (!c || !Array.isArray(c.things) || !c.things.some(q => q.kind === 'rack')) return false;
    c.things.forEach(q => { if (q.kind !== 'rack') return; const onFire = c.things.find(p => p.pot && p.pot.rack === q.id); if (onFire) { onFire.pot = { loose: true }; return; }
      if (q.holds && q.holds.type && q.map === 'world' && !(c.ground || []).some(g => g.map === q.map && g.x === q.x && g.y === q.y)) (c.ground = c.ground || []).push({ map: q.map, x: q.x, y: q.y, item: q.holds.type, by: 'HOST' }); });
    c.things = c.things.filter(q => q.kind !== 'rack'); return true; };
  /* what the host's page sent home while this game was away: it is not in this backpack any more */
  function homedCheck() { const h = crew.homed && crew.homed[meName()]; if (!h || !G.S) return; const f = F();
    Object.keys(h).forEach(t => { let n = h[t]; if (f.hand === t && n > 0) { f.hand = null; n--; } f[t] = Math.max(0, (f[t] || 0) - n); });
    delete crew.homed[meName()]; crewSave(); wire.lastSent = ''; if (G.autosave) G.autosave(); }
  G.survivorHas = hasTool;
  const BLADE = CAT.VIEWS.BLADE();
  const cut = () => hasTool('machete') || hasTool('sword') || !!BLADE[F().hand];   // the host's sword cuts like a machete (Tom, 2026-12-03: "a sword for me, of course, instead of a machete")
  /* CONTAINERS (Tom, 2026-12-04: "Like the shulker boxes in Minecraft"; "a backpack is another container, basically").
     A container is a thing the crew places (or the season's start does) that HOLDS things in slots. Like things stack in a
     slot. A slot counts things, not portions ("Yes, let's do that": a big fish is one thing). What is inside stays inside.
       sack           1 slot of 18, one kind at a time ("A sack of beans can only hold beans. But you can take the beans out
                      and put rice in"): an empty sack takes whatever goes in first
       crate          4 slots, one thing in each (Tom: "A crate will have four"; 2026-12-06: "four slots with one thing in each")
       small basket   3 slots of 2: "two, four, and six"
       big basket     3 slots of 3: "three, six, nine"
     Each container keeps its own two numbers (c.cap: [slots, per]) so one can be changed later without touching the others.
     c.slots is [[item, n], ...]. A container never goes inside a container, and so not into a backpack.
     NEEDS A CONTAINER (Tom: loose rice on the ground "disappears ... it needs a container"): a switch on the item, not a rice
     rule. Such a thing can sit in a container, a backpack or the pot. Set down on the ground, it is gone. */
  const BOXES = CAT.BOXES;
  /* FOOD ONLY (Tom, 2026-12-06, by voice: "I want sacks to be food only"; of baskets, 2026-12-03: "a basket will be for food storage"). A sack
     emptied of its rice would have held 18 bamboo, 18 firewood or 18 fishing spears. Now a sack and a basket take food, raw, open or
     cooked, and nothing else; gear goes in a crate or on a table. What is already in one stays until it is taken out. */
  const isFood = id => !!FOOD[String(id).replace(/_[co]$/, '')];
  const NEEDS_BOX = CAT.VIEWS.NEEDS_BOX();
  G.SURVIVOR_BOXES = BOXES; G.SURVIVOR_NEEDS_BOX = NEEDS_BOX;
  /* THINGS CARRIED WHOLE IN THE HANDS: a container (2026-12-04), and a chair (Tom, 2026-12-13, 15:46: "A2 would be what you would need to pick
     it up. because A would be interacting with it and sitting in it"; one person carries a chair, 2026-12-07). Never in a backpack, set down
     whole on the ground in front. */
  const LUG = { chair: 'CHAIR', bench: 'BENCH', table: 'TABLE', torchstand: 'TORCH STAND' };   // (the bench, the table and the torch stand take two: game_pair.js)
  const lugged = id => !!BOXES[id] || !!LUG[id];
  const boxKind = id => { const k = String(id || '').replace(/_e$/, ''); return BOXES[k] ? k : null; };
  /* A SMALL CRATE (Tom, 2026-12-06, by voice: "four slots with one thing in each ... even if it were to be a coconut, it would only be
     one coconut or one bamboo ... kind of like just a small crate instead of like endless coconuts in one slot. And then that means
     that you would need a sack"). It was four slots of six. A crate set down before this change carries the old numbers; it follows
     the new ones (what is already in it stays until it is taken out). */
  const boxCap = c => (Array.isArray(c.cap) && c.cap.length === 2 && !(c.kind === 'crate' && c.cap[1] === 6) ? c.cap : BOXES[c.kind].cap);
  const boxSlots = c => (Array.isArray(c.slots) ? c.slots : (c.slots = [])).filter(q => q && q[1] > 0);
  const boxCount = c => boxSlots(c).reduce((a, q) => a + q[1], 0);
  function boxRoom(c, id) {                                       // how many more of this thing it will take
    const cap = boxCap(c), sl = boxSlots(c), mine = sl.filter(q => q[0] === id), free = cap[0] - sl.length;
    if (BOXES[c.kind].food && !isFood(id)) return 0;
    if (BOXES[c.kind].one && sl.length && !mine.length) return 0;  // a sack of one thing takes only that thing
    return Math.max(0, mine.reduce((a, q) => a + Math.max(0, cap[1] - q[1]), 0) + Math.max(0, free) * cap[1]);
  }
  function boxPut(c, id, n) {                                     // returns how many went in
    const cap = boxCap(c); let left = Math.min(n, boxRoom(c, id)); const went = left; c.slots = boxSlots(c);
    c.slots.forEach(q => { if (q[0] === id && left > 0) { const k = Math.max(0, Math.min(left, cap[1] - q[1])); q[1] += k; left -= k; } });
    while (left > 0 && c.slots.length < cap[0]) { const k = Math.min(left, cap[1]); c.slots.push([id, k]); left -= k; }
    return went;
  }
  function boxTake(c, id, n) { let left = n; c.slots = boxSlots(c); for (let i = c.slots.length - 1; i >= 0 && left > 0; i--) { const q = c.slots[i]; if (q[0] !== id) continue; const k = Math.min(left, q[1]); q[1] -= k; left -= k; } c.slots = c.slots.filter(q => q[1] > 0); return n - left; }
  /* THE HOST CAN PUT A THING IN A FULL CONTAINER (Tom, 2026-12-07: "even if it's full, because the same way they can do it in a backpack.
     It'll just add a spot. But as soon as somebody removes from it, then that means that that spot can't come back"). A spot past the
     container's own is simply one more slot; a player's room is counted from the container's own number, so once it is back to that,
     nothing more goes in. Food-only containers stay food-only, for the host too. */
  const hostRoom = (c, id) => (BOXES[c.kind].food && !isFood(id)) || (BOXES[c.kind].one && boxSlots(c).length && !boxSlots(c).some(q => q[0] === id)) ? 0 : Math.max(1, boxRoom(c, id));
  function hostPut(c, id, n) { if (!hostRoom(c, id)) return 0; const went = boxPut(c, id, n); if (went) return went; c.slots = boxSlots(c); c.slots.push([id, 1]); return 1; }
  G.survivorBox = { room: boxRoom, put: boxPut, take: boxTake, count: boxCount, slots: boxSlots, cap: boxCap, hostRoom, hostPut };   // the host's page fills and empties them by the same rules
  /* HOW MANY OF A THING A BACKPACK HOLDS. Firewood and bamboo: six. FOOD TOO, six of each kind (Tom, 2026-12-07, by voice, told a
     backpack held more coconuts than a sack of 18: "Match bamboo and firewood, six in the backpack"). A kind is one thing as it is
     named: six raw fish and six cooked fish are two kinds *(Claude's reading)*. Gear and the rest have no limit. Every way in
     asks here: picking up, out of the hands, out of a container, off a table or the rack. Food made in the pack (cooked, opened)
     is not turned away, and neither is what the host hands out. */
  /* THE BACKPACK IS NINE SLOTS, ONE THING IN EACH (Tom, 2026-12-07, by voice: "A backpack will be three rows of three, nine slots,
     and only one item per slot. And the canteen and the map are items just like any other."). This replaces the limits of six
     firewood, six bamboo and six of a food. The hands are a tenth spot of their own. What the host gives always goes in: with
     no slot free it makes one more, which is gone again when the backpack is back to nine. */
  const PACK = CAT.TUNE.pack;
  const packRoom = () => Math.max(0, PACK.slots - packSlots().filter(q => !q.free).length);   // the journal takes none of the nine
  /* WHAT YOU EARN NEEDS A FREE SQUARE OR A FREE HAND (Tom, 2026-12-07, of food from the pot and a fish on the spear going in past
     nine: "that breaks the rule about the tenth square being only for a gift from the host"). With both full: "Nothing happens."
     No words. true: it went in (a square first, then the hands). */
  /* WHAT A PLAYER DOES FOR THE TRIBE, COUNTED (2026-12-07, for the computer players' votes: Tom, "Same rule for real players when it
     comes to the computer players"). Food found, wood put on the fire, what goes into a build, water drawn. It rides to the host's page
     with where they are. Nobody is shown it. */
  const deed = (k, n) => { const f = F(), d = f.deeds || (f.deeds = {}); d[k] = (d[k] || 0) + (n || 1); };
  /* DOER POINTS (Tom, 2026-12-10, 08:47): a count of the jobs that pay their doer (fish caught, sticks on the fire, pieces into a build); the host's page pays them (crew_score.js) */
  const doer = (k, n) => { const f = F(), d = f.doer || (f.doer = {}); d[k] = (d[k] || 0) + (n == null ? 1 : n); wire.lastSent = ''; };
  const FOUND = CAT.VIEWS.FOUND();
  const gain = id => { const f = F(); let ok = false; if (!f.packAt && (packRoom() > 0 || SPECIAL[id])) { f[id] = (f[id] || 0) + 1; ok = true; } else if (!f.hand && holdable(id)) { f.hand = id; ok = true; } if (ok && FOUND[id]) deed('food'); return ok; };
  G.survivorGain = id => gain(id);                             // (tests)
  /* A PLAYER CAN CARRY A CONTAINER (Tom, 2026-12-04, the shulker box: "the contents stay inside when the container is picked
     up and carried"; it does not fit in a backpack). Lifted, it leaves the ground and rides in the hands: the same thing in the
     crew's list, marked held, with what is in it untouched. A2 sets it down in front, as with anything held. */
  function boxLift(c) {
    const f = F(); if (f.hand && !stow(true)) return;   // full hands that cannot be emptied: nothing happens, no words (Tom, 2026-12-07)
    liftAt(c); c.was = { map: c.map, x: c.x, y: c.y }; c.map = 'held'; c.held = meName();
    f.hand = c.kind; f.boxId = c.id; lifting = { t0: G.tick }; G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave();
  }
  function boxDown(q) {                                          // onto the clear ground in front
    const f = F(), c = crew.things.find(o => o.id === f.boxId), here = ISLAND.where(G.mapId, q.x, q.y);
    f.hand = null; f.boxId = null;
    if (c && c.mate && G.survivorPairSetDown) { G.survivorPairSetDown(c, here); G.audio.sfx('bump'); wire.lastSent = ''; G.autosave(); return; }   // carried by two: every square of it comes down (game_pair.js)
    if (c) { c.map = here.map; c.x = here.x; c.y = here.y; delete c.held; delete c.was; layAt(c, thingTile(c)); crewSave(); }
    G.audio.sfx('bump'); wire.lastSent = ''; G.autosave();
  }
  function boxMend() {                                           // a container marked as carried by me that is not in my hands goes back where it was lifted
    if (G.survivorPairAdopt) G.survivorPairAdopt();               // (lifted by two: the one who steers takes it into their hands first, game_pair.js)
    const f = F(), me = meName(); let n = 0;
    if (f.hand && lugged(f.hand) && !crew.things.some(c => c.id === f.boxId && c.held === me)) { f.hand = null; f.boxId = null; }
    crew.things.forEach(c => { if (lugged(c.kind) && c.held === me && !(lugged(f.hand) && f.boxId === c.id)) { if (c.was) Object.assign(c, c.was); delete c.held; delete c.was; n++; } });
    if (n) crewSave();
  }
  /* ---------------- THINGS THE TRIBE BUILDS AT CAMP (Tom, 2026-12-04; the build step itself 2026-12-05) ----------------
     One list, BUILDS: what can be built, what it costs in bamboo, what it holds.
       FIREWOOD RACK  2 bamboo. "two pieces of bamboo on the ground that you stack firewood on". Holds 16 sticks ("Let's do 16").
                      Furniture, not a container: only firewood goes on it.
       TABLE          24 bamboo (Tom, 2026-12-06: "Two benches worth"). "you would just go up to the table and then look at the table like an inventory".
                      12 spots, one thing a spot, no stacking ("Let's go with 12"; "if you need another table, build another").
     HOW A THING IS BUILT (Claude's design: Tom set the costs, not the steps). Hold bamboo, face clear ground, press A: pick what to
     build. A SITE is marked out there and takes the bamboo you carry. A backpack holds 6 bamboo, so a table takes more than
     one trip, or more than one player: anyone can press A on a site to add theirs. When it has its bamboo, it is built. */
  /* pts: THE POINTS LADDER (Tom, 2026-12-07, by voice). "for whatever type of furniture you get a point for that, just for having it
     built. And even if you have more, you only get that one point for having that type at camp." "a one two three ladder feels
     good for now": 1 for the trail torch, the rack and the chair; 2 for the bench, the torch stand and the table; 3 for the raft
     and the shelter. Points follow cost as a guide, not a formula ("These numbers can be tweaked to tune for flavor"). The host's
     page counts them (crew.js, THE SCORE): one of each kind standing in a tribe's camp. */
  const BUILDS = CAT.BUILDS;   // the chair: "one full load for one person" (Tom, 2026-12-03); 1 point (the ladder, 2026-12-07)   // the torch stand: 12 bamboo, 6 tribal torches (Tom, 2026-12-07: "I think 12 sounds good to me. And it's a nice increment of six"; "Only tribal torches")   // the table: "Two benches worth" (Tom, 2026-12-06): a bench is 12 bamboo, so 24
  G.SURVIVOR_BUILDS = BUILDS;
  /* PLACING A THING: THE MARKER (Tom, 2026-12-05: "we need some kind of system for placing"; "Using the d pad to move a hollow
     outline faded? A to place? Backpack to go back? Or like B to let it go?"; "The hollow outline on the ground should be like
     green when it's acceptable and red when it's not"; "the indicator should have kind of a loading bar ... fills in as the
     resources go in. That should be a universal system"; "if something requires multiple resources, then it would be divided
     up into a couple loading bars ... some kind of indicator tag on it to indicate which resources are required").
       1. BACKPACK, BUILD: the list of what can be built, with what each needs.
       2. A faded outline of the thing stands in front of you. The D-pad moves it, a tile at a time, up to REACH tiles from
          you; you stand still. Green: it can go there. Red: it cannot.
       3. A sets the marker down. B lets it go. The backpack button goes back to the list.
       4. The marker shows a bar for each thing it needs, tagged with that thing's picture, filling as it goes in. Anyone
          walks up and presses A to put in what they carry. Full: it is built.
     One system for everything that is built: a new thing is a line in BUILDS (its needs can name more than one resource). */
  const REACH = CAT.TUNE.reach.place;                           // (catalog.js, TUNE.reach)
  const MK = id => BUILDS[id] || CAT.CRAFTS[id];                 // ONE WAY OF BUILDING (Tom, 2026-12-11): what was woven or made at once is set down and filled like the rest
  const needOf = c => typeof c.need === 'number' ? { bamboo: c.need } : (c.need || {});          // (a site marked out before 5 December counted bamboo only)
  const gotOf = c => typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {});
  const costLine = id => Object.keys(MK(id).needs).map(k => MK(id).needs[k] + ' ' + (WORD[k] || k.toUpperCase())).join(', ');
  /* TAP A ADDS THE ONE PIECE IN YOUR HAND; HOLD A DUMPS ALL THAT APPLIES (Tom, 2026-12-13, 13:46 to 13:53: "press and hold A ... a fast
     shortcut to dump your resources into your build"; "Yes, that is a good rule"). It was: A puts in all you carry (2026-12-05). handOnly
     is set for the length of a tap's give, so the backpack is never touched by a tap. */
  let handOnly = false;
  const carried = id => (handOnly ? 0 : (F()[id] || 0)) + (F().hand === id ? 1 : 0);
  const tapGive = fn => { handOnly = true; try { return fn(); } finally { handOnly = false; } };
  const siteWants = c => { const n = needOf(c), g = gotOf(c); return Object.keys(n).filter(k => (g[k] || 0) < n[k]); };
  const canGive = c => siteWants(c).some(k => carried(k) > 0);
  const clearAhead = q => { const ch = G.map.t[q.y] && G.map.t[q.y][q.x]; return typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === q.x && n.ty === q.y) && !(G.WARPS[G.mapId] || []).some(w => w.x === q.x && w.y === q.y); };
  function siteGive(c) {                                         // what I carry that it still needs goes in; then built, or its bars move
    const f = F(), n = needOf(c), g = Object.assign({}, gotOf(c)); let gave = 0;
    /* A THING TWO MUST BUILD (Tom, 2026-12-04, of the bench: "a piece of furniture where you both have to put in the resources"). No one
       gives more than half of each thing it needs; who gave what is kept on the site. */
    const B0 = MK(c.makes), me = meName(), mine = B0.pair ? ((c.gave = c.gave || {})[me] = c.gave[me] || {}) : null; let capped = false;
    siteWants(c).forEach(k => { let m = Math.min(n[k] - (g[k] || 0), carried(k)); if (mine) { const room = Math.ceil(n[k] / 2) - (mine[k] || 0); if (m > room) { m = Math.max(0, room); capped = true; } if (m > 0) mine[k] = (mine[k] || 0) + m; } if (m <= 0) return; g[k] = (g[k] || 0) + m; gave += m; if (f.hand === k) { f.hand = null; m--; } f[k] = (f[k] || 0) - m; });
    c.need = n; c.got = g; const B = MK(c.makes), craft = !!CAT.CRAFTS[c.makes]; liftAt(c); if (gave && !craft) { deed('build', gave); doer('build', gave); }   // (a mat, a basket, a pole, a net: one deed when it is done and no doer points, as when they were made at once)
    if (craft && !siteWants(c).length) deed('build', 1);
    if (!siteWants(c).length && B.lays) {                       // a thing that is carried once built (the trail torch): it stands there, anyone's to pick up
      crew.things = crew.things.filter(q => q !== c); const rec = { map: c.map, x: c.x, y: c.y, item: B.lays }; groundAdd(rec); layAt(rec, B.lays);
      G.audio.sfx('win'); G.toast(B.name + ' ' + (B.done || 'BUILT')); crewSave(); wire.lastSent = ''; G.autosave(); return; }
    if (capped && !gave) G.toast('YOUR HALF IS IN');
    if (!siteWants(c).length) { c.kind = B.becomes || c.makes; delete c.makes; delete c.need; delete c.got; delete c.gave; delete c.heap; crew.things.filter(q => q.of === c.id).forEach(q => { q.kind = c.kind; delete q.heap; liftAt(q); layAt(q, thingTile(q)); }); if (c.kind === 'firepit') { c.until = 0; c.wood = 0; c.score = 0; } if (c.kind === 'trap') { c.t = Date.now(); c.wear = 0; } if (c.kind === 'woodrack') c.wood = 0; if (c.kind === 'table') c.spots = []; if (c.kind === 'torchstand') c.torches = []; if (BOXES[c.kind]) { c.need = 1; c.cap = BOXES[c.kind].cap.slice(); c.slots = []; c.holds = null; c.found = null; }   /* a woven basket: a container, empty */ G.audio.sfx('win'); G.toast(B.name + ' ' + (B.done || 'BUILT')); }
    else G.audio.sfx(gave ? 'bump' : 'move');
    layAt(c, thingTile(c)); crewSave(); wire.lastSent = ''; G.autosave();
  }
  /* WOVEN AND MADE THINGS ARE BUILT LIKE THE REST (Tom, 2026-12-11: "one build, one way of building"; it was "made at once from what you
     carry", 2026-12-03 and 2026-12-07). The mat, the baskets, the pole and the net are on BUILD, set down with the marker and filled. A mat,
     a pole or a net then lies there to be picked up; a basket stands there. MAT is always on the list (Tom, 2026-12-11: "it's fine if you
     build a mat while you have one ... it's harmless"). */
  const CRAFTS = CAT.CRAFTS;   // screw pine leaves since 2026-12-08 (it was 3 fronds): see LEAF
  G.SURVIVOR_CRAFTS = CRAFTS;
  const hasMat = () => (F().mat || 0) > 0 || !!F().matAt || (F().mat2 || 0) > 0;
  G.survivorHasMat = hasMat;
  const craftLine = id => { const n = craftNeeds(id); return Object.keys(n).map(k => n[k] + ' ' + (WORD[k] || k.toUpperCase())).join(', '); };
  /* MADE GEAR WEARS OUT BY USE AND IS MENDED (Tom, 2026-12-09, night: a made pole about 30 fish, a made net about 20 casts, mended with
     about half its materials; won gear never breaks). Worn out, its line on BUILD is MEND, at that share of its price (catalog.js: lasts, mend). */
  const WEARS = { pole: 'poleWear', net: 'netWear' }, worn = id => !!WEARS[id] && (F()[WEARS[id]] || 0) >= CAT.TUNE[id].lasts && ((F()[id] || 0) > 0 || F().hand === id);
  const craftNeeds = id => { if (!worn(id)) return CRAFTS[id].needs; const o = {}; Object.keys(CRAFTS[id].needs).forEach(k => { o[k] = Math.ceil(CRAFTS[id].needs[k] * CAT.TUNE[id].mend); }); return o; };
  /* THE BUILD LIST SHOWS WHAT A THING COSTS IN PICTURES (Tom, 2026-12-10: "it should have them in picture form icons with a little X ... X2,
     X20 or whatever"; "Every cost should just look the same"). A line is the thing's name; beside it each resource's own small picture and
     its count. The list is the engine's; the pictures are laid over it every frame (story_art.js, costs). */
  /* THE HUT GOES UP A STEP AT A TIME, AND THE LIST SHOWS ONLY THE NEXT STEP (Tom, 2026-12-11, 08:47: "all they see is platform ... So then they
     build it. And then they see walls ... And then they'll see roof. So they don't see all three at once"). A step is on the list when the
     tribe's camp has something it can go on: WALLS a bare platform, ROOF a walled one. Read from what stands at the camp, so every tribemate
     sees the same next step. */
  const myCampName = () => { const S = crew.season, t = S && F().me && (S.tribes || []).find(q => q.name === F().me.tribe), b = t && G.islandBeach && G.islandBeach(t.camp); if (b) return G.survivorCampOf(b.x, b.y); const w = G.map && G.map.world; return w && G.player ? G.survivorCampOf(w.x0 + G.player.tx, w.y0 + G.player.ty) : null; };
  const stepOpen = id => { const B = MK(id); if (!B.step) return true; const camp = myCampName();
    return crew.things.some(c => c.map === 'world' && !c.of && c.kind === B.on && !c.up && !(B.sets && c[B.sets]) && (!B.after || c[B.after]) && (!camp || G.survivorCampOf(c.x, c.y) === camp)); };
  G.survivorStepOpen = stepOpen;                                  // (tests)
  const buildPick = async () => { const ids = Object.keys(BUILDS).concat(Object.keys(CRAFTS)).filter(k => stepOpen(k) && !(BUILDS[k] && BUILDS[k].plans));   // (the shelter's platform is not on the list: it is set down with the tribe's plans, THE SHELTER PLANS)
    const lines = ids.map(k => ({ name: BUILDS[k] ? BUILDS[k].name : worn(k) ? 'MEND ' + CRAFTS[k].name.split(' ').pop() : CRAFTS[k].name, needs: BUILDS[k] ? BUILDS[k].needs : craftNeeds(k) }));
    const wide = Math.max.apply(null, lines.map(l => l.name.length)), most = Math.max.apply(null, lines.map(l => Object.keys(l.needs).length));
    const i = await G.ask(lines.map(l => l.name + ' '.repeat(wide - l.name.length + 1 + most * 5)).concat(['BACK']), { preview: (idx, L) => G.SURVIVOR_VIEW.costs(L, lines, wide) });
    return i != null && i >= 0 && i < ids.length ? ids[i] : null; };
  let placing = null;                                            // { id, x, y, ok }: the marker being moved about
  async function placeMode(id, opt) {                            // 'placed', 'let go', or 'list' (back to the list). opt.plans: the shelter's spot, set down with the tribe's plans, to be agreed
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], q = placing = { id, x: P.tx + d[0], y: P.ty + d[1], ok: false, t: 0 };
    const MV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    G.input.clear();
    try {
      while (true) {
        const wide = MK(id).wide || 1, on = MK(id).on;
        if (on) { const b = crewAt(G.mapId, q.x, q.y), r0 = b && bedRoot(b); q.ok = !!b && b.kind === on && !r0.up && !(MK(id).sets && r0[MK(id).sets]) && (!MK(id).after || !!r0[MK(id).after]); }   // (a roof goes up on a platform that has none going up)
        else { q.ok = true; for (let i = 0; i < wide; i++) q.ok = q.ok && clearAhead({ x: q.x + i, y: q.y }) && !(q.x + i === P.tx && q.y === P.ty); }
        if (MK(id).shore) { const ch = G.map.t[q.y] && G.map.t[q.y][q.x], w = ISLAND.where(G.mapId, q.x, q.y); let land = false; const R0 = MK(id).board ? 1 : 2; for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) if ('esg'.includes(G.islandGround(w.x + dx, w.y + dy))) land = true; q.ok = SHALLOWS.includes(ch) && land && !(q.x === P.tx && q.y === P.ty); }   // (the fish trap: in the shallows, close to shore; not on the beach)   // (a bench is two tiles, a platform three: those to its right must be clear too)
        await G.frame(); q.t++; const b = G.input.pop(); if (!b) continue;
        if (MV[b]) { const x = q.x + MV[b][0], y = q.y + MV[b][1]; if (Math.max(Math.abs(x - P.tx), Math.abs(y - P.ty)) <= REACH && G.map.t[y] && G.map.t[y][x] != null) { q.x = x; q.y = y; G.audio.sfx('move'); } else G.audio.sfx('bump'); continue; }
        if (b === 'b') { G.audio.sfx('move'); return 'let go'; }
        if (b === 'start') return 'list';
        if (b === 'a') {
          if (!q.ok) { G.audio.sfx('bump'); continue; }
          if (MK(id).on) { const r = bedRoot(crewAt(G.mapId, q.x, q.y)); r.up = { makes: id, need: Object.assign({}, MK(id).needs), got: {}, by: meName() }; G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave(); return 'placed'; }   // an upgrade: what stands there keeps working while it goes up
          const c = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), kind: 'site', makes: id, need: Object.assign({}, MK(id).needs), got: {}, holds: null, found: null, by: meName() });
          /* MENDING IS THE SAME WAY (2026-12-11, C): a worn pole or net goes into the marker, which then wants the mending's share of its price;
             filled, a sound one lies there */
          if (worn(id)) { const f = F(); c.need = Object.assign({}, craftNeeds(id)); c.mend = true; if (f.hand === id) f.hand = null; else f[id] = Math.max(0, (f[id] || 0) - 1); f[WEARS[id]] = 0; }
          if (opt && opt.plans) { c.agree = {}; if (F().hand === 'plans') F().hand = null; }   // the plans lie in the spot till every tribemate has agreed (or it is picked back up)
          crew.things.push(c); layAt(c, thingTile(c));
          for (let i = 1; i < (MK(id).wide || 1); i++) { const e = Object.assign(ISLAND.where(G.mapId, q.x + i, q.y), { id: c.id + 'r' + (i > 1 ? i : ''), kind: 'siteend', of: c.id, n: i, holds: null, found: null }); crew.things.push(e); layAt(e, thingTile(e)); }
          G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave(); return 'placed';
        }
      }
    } finally { placing = null; G.input.clear(); }
  }
  async function buildFlow() { let id = await buildPick(); while (id) { const r = await placeMode(id); if (r !== 'list') return; id = await buildPick(); } }
  G.survivorBuild = buildFlow;
  G.survivorPlacing = () => placing ? { id: placing.id, ok: placing.ok, dx: placing.x - G.player.tx, dy: placing.y - G.player.ty } : null;   // tests
  G.survivorPackSlot = () => { if (packView && packView.at === 'hand') return { name: 'HAND', n: 1, hand: F().hand || null }; if (packView && packView.at === 'pocket') { const sl = pockets()[packView.k]; return { name: sl ? sl.name : 'POCKET', n: sl ? 1 : 0, pocket: packView.k }; } if (!packView || packView.at !== 'grid') return null; const sl = packView.slots[(packView.top + packView.r) * PV.cols + packView.c]; return sl ? { name: sl.name, n: sl.n } : null; };   // the square under the cursor (tests)
  G.survivorPackAt = () => packView ? { at: packView.at, side: packView.at === 'side' ? SIDE[packView.s][0] : null } : null;
  async function siteUse(x, y) {
    let c = crewAt(G.mapId, x, y); if (c && c.kind === 'siteend') c = crew.things.find(q => q.id === c.of);   // its other half: the same site
    if (!c || c.kind !== 'site') return;
    if (c.agree) return agreeUse(c);                              // the shelter's spot, not yet agreed (THE SHELTER PLANS, below)
    if (tapGive(() => canGive(c))) return tapGive(() => siteGive(c));
    const g = gotOf(c), empty = !Object.keys(g).some(k => g[k] > 0);
    if (empty && c.by === meName()) { const i = await G.ask(['TAKE IT DOWN', 'BACK']); if (i === 0) { crew.things.filter(q => q.of === c.id).forEach(q => { liftAt(q); crew.things.splice(crew.things.indexOf(q), 1); }); liftAt(c); crew.things.splice(crew.things.indexOf(c), 1); if (c.mend && WEARS[c.makes]) { const f = F(); f[c.makes] = (f[c.makes] || 0) + 1; f[WEARS[c.makes]] = CAT.TUNE[c.makes].lasts; }   /* the worn one comes back out, still worn */ G.audio.sfx('move'); crewSave(); wire.lastSent = ''; G.autosave(); } return; }
    const n = needOf(c); return say((c.heap ? 'A broken ' + MK(c.makes).name.toLowerCase() + '. ' : 'A ' + MK(c.makes).name.toLowerCase() + ', not built yet. ') + Object.keys(n).map(k => (g[k] || 0) + ' of ' + n[k] + ' ' + (WORD[k] || k).toLowerCase()).join(', ') + '.');
  }
  /* A ROOF GOING UP ON A PLATFORM (Tom, 2026-12-09: "I want one consistent rule": a thing being upgraded keeps working at its old level until
     the last piece is in; what goes in does not come out). The platform's first tile carries the job (up: what it makes, needs, has). */
  const upWants = u => Object.keys(u.need).filter(k => (u.got[k] || 0) < u.need[k]);
  function upGive(c) { const u = c.up, f = F(); let gave = 0; barsShow(c);
    upWants(u).forEach(k => { let m = Math.min(u.need[k] - (u.got[k] || 0), carried(k)); if (m <= 0) return; u.got[k] = (u.got[k] || 0) + m; gave += m; if (f.hand === k) { f.hand = null; m--; } f[k] = (f[k] || 0) - m; });
    if (gave) { deed('build', gave); doer('build', gave); }
    if (!upWants(u).length) { delete c.up; if (c.owes && c.owes.length) { c.up = c.owes.shift(); if (!c.owes.length) delete c.owes; }   /* after a Break the walls go back first, then the roof (Tom, 2026-12-11) */ if (BUILDS[u.makes].sets) c[BUILDS[u.makes].sets] = true; else c.kind = u.makes; if (c.kind === 'shelter') c.wear = { v: 0, t: Date.now() }; crew.things.filter(q => q.of === c.id).forEach(q => { q.kind = c.kind; }); G.audio.sfx('win'); G.toast(BUILDS[u.makes].name + ' BUILT'); } else { G.audio.sfx(gave ? 'bump' : 'move'); if (gave && !isBed(c)) G.toast(BUILDS[u.makes].name + ': ' + Object.keys(u.need).map(k => (u.got[k] || 0) + '/' + u.need[k]).join(' ')); }
    bedsRelay(); crewSave(); wire.lastSent = ''; G.autosave(); }
  /* THE SHELTER PLANS (Tom, 2026-12-13, 13:32 to 13:54). A tribe has ONE set of plans, in its crate on day one ("Only the shelter comes by
     crate"), so one shelter, and where it goes is the tribe's to agree. With the plans in your hands, A marks out the spot (the marker, as
     any build). It is not a site yet: every real tribemate walks up and presses A to agree ("Press A to agree on location", then "Waiting
     on tribemates"; the others "Press A to agree": "this text is good in my opinion"). Agreeing stands after you walk away. A2 with empty
     hands picks the spot back up: the plans are in that player's hands and every agreement is gone. When the last one agrees the plans
     are used up and it is a site like any other. Computer players do not count. The host's own A settles it at once (2026-12-02: the
     host can lift the whole-tribe rule). c.agree: { name: true } while it waits. */
  const realMates = () => { const S = crew.season, me = F().me; if (!S || !me || !Array.isArray(S.cast)) return [meName()];
    const ti = (S.tribes || []).findIndex(t => t.name === me.tribe), L = S.cast.filter(c => c.tribe === ti && c.cpu === false && !c.out).map(c => c.name);
    return L.includes(meName()) ? L : L.concat([meName()]); };
  const agreeAt = q => { let c = crewAt(G.mapId, q.x, q.y); if (c && c.kind === 'siteend') c = crew.things.find(k => k.id === c.of); return c && c.kind === 'site' && c.agree ? c : null; };
  const agreeLeft = c => realMates().filter(n => !c.agree[n]);
  function agreeUse(c) {
    const me = meName(), done = () => { crewSave(); wire.lastSent = ''; G.autosave(); };
    if (!G.HOSTMODE) { if (c.agree[me]) { G.audio.sfx('move'); G.toast('WAITING ON TRIBEMATES'); return; } c.agree[me] = true; }
    if (G.HOSTMODE || !agreeLeft(c).length) { delete c.agree; G.audio.sfx('win'); G.toast('THE SHELTER GOES HERE'); return done(); }
    G.audio.sfx('select'); G.toast('WAITING ON TRIBEMATES'); done(); }
  function agreeLine(q) { const c = agreeAt(q); if (!c) return ''; if (G.HOSTMODE) return '{A} SETTLE IT';
    return c.agree[meName()] ? 'WAITING ON TRIBEMATES' : Object.keys(c.agree).length ? 'PRESS {A} TO AGREE' : 'PRESS {A} TO AGREE ON LOCATION'; }
  G.survivorPlansLift = () => { if (!G.player || F().hand) return false; const c = agreeAt(front()); if (!c) return false;   // A2, empty hands: the spot comes back up
    crew.things.filter(q => q.of === c.id).forEach(q => liftAt(q)); liftAt(c); crew.things = crew.things.filter(q => q !== c && q.of !== c.id);
    F().hand = 'plans'; justUp = Date.now(); lifting = { t0: G.tick }; G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave(); return true; };
  G.survivorAgree = () => crew.things.filter(c => c.kind === 'site' && c.agree).map(c => ({ id: c.id, x: c.x, y: c.y, agreed: Object.keys(c.agree), left: agreeLeft(c) }));   // (tests)
  /* WHO HAS AGREED SHOWS OVER THEIR HEADS (Tom, 2026-12-13, 13:54: "Great idea"): a small tick over each player who has, while a spot waits */
  G.overlays.push(function drawAgree() {
    if (G.state.scene !== 'world' || !G.S || !G.map || packView || tableView || boxView) return; const names = {}; crew.things.forEach(c => { if (c.kind === 'site' && c.agree && ISLAND.rooms(c).some(r => r[0] === G.mapId)) Object.keys(c.agree).forEach(n => { names[n] = 1; }); });
    if (!Object.keys(names).length || !G.SURVIVOR_VIEW.agreeTick) return;
    if (names[meName()]) { const P = G.player, a = G.at(P.tx, P.ty), d = Math.round(P.prog || 0); G.SURVIVOR_VIEW.agreeTick(Math.round(a.x) + (P.mx || 0) * d, Math.round(a.y) + (P.my || 0) * d); }
    G.npcs.forEach(n => { if (n.map !== G.mapId || n.hidden || !names[n.who || (n.cast && n.cast.name)]) return; const a = G.at(n.tx, n.ty), d = Math.round(n.prog || 0); G.SURVIVOR_VIEW.agreeTick(Math.round(a.x) + (n.mx || 0) * d, Math.round(a.y) + (n.my || 0) * d); });
  });
  /* THE NEXT STAGE SHOWS ONLY WHEN ASKED (Tom, 2026-12-13, 13:47: the build-site marker on a finished platform "wouldn't easily indicate to
     players that that is a usable platform"). What is finished always looks finished; the outline and bars of walls or a roof going up show
     while A is held at it and for a moment after something goes in or it is looked at. */
  const barsUntil = {}, BARS_MS = 2500;
  const barsShow = c => { if (c) barsUntil[c.id] = Date.now() + BARS_MS; };
  /* WHAT HOLD A IS FOR: the thing he faces that can take materials. A marked-out site (not the shelter's spot while it is being agreed), or
     a platform or fire pit with something going up on it. */
  function addTarget() {
    if (!G.player || !G.map) return null; const q = front(); let c = crewAt(G.mapId, q.x, q.y); if (!c) return null;
    if (c.kind === 'siteend') c = crew.things.find(k => k.id === c.of); if (!c) return null;
    if (c.kind === 'site') return c.agree ? null : { site: c };
    if (isBed(c)) { const r = bedRoot(c); return r.up ? { up: r } : null; }
    return c.kind === 'firepit' && c.up ? { up: c } : null; }
  G.survivorAddAt = () => G.state.scene === 'world' && !G.busy && !packView && !tableView && !boxView && !placing && !!addTarget();
  G.survivorAddHold = () => { const t = addTarget(); if (!t) return;
    if (t.site) { if (canGive(t.site)) siteGive(t.site); else G.audio.sfx('bump'); return; }
    if (upWants(t.up.up).some(k => carried(k) > 0)) upGive(t.up); else { barsShow(t.up); G.audio.sfx('bump'); } };
  async function bedUse(x, y) { const b = crewAt(G.mapId, x, y); if (!isBed(b)) return; const r = bedRoot(b), u = r.up;
    if (u && tapGive(() => upWants(u).some(k => carried(k) > 0))) return tapGive(() => upGive(r));   // the one piece in your hand goes in
    if (u) barsShow(r);                                            // walls or a roof going up: the platform is used as ever (2026-12-09: it keeps working at its old level); its bars show a moment. HOLD A adds (addHold, below)
    if (b.kind === 'shelter' && roofLook(b) > 0) { const R = CAT.TUNE.roof;
      if (carried('frond') < R.mend) return say('The roof is wearing thin. ' + R.mend + ' fronds mend it a step.');
      let m = R.mend; const f = F(); if (f.hand === 'frond') { f.hand = null; m--; } f.frond = (f.frond || 0) - m; r.wear = Object.assign({ v: Math.max(0, roofWear(r) - 1), t: Date.now() }, r.wear && r.wear.tarp ? { tarp: Date.now() } : {});
      deed('build', R.mend); doer('build', R.mend); G.audio.sfx('bump'); G.toast('ROOF MENDED'); bedsRelay(); crewSave(); wire.lastSent = ''; G.autosave(); return; }
    if (isHut(r)) return hutRoom(r, ISLAND.where(G.mapId, G.player.tx, G.player.ty));   // THE HUT'S ROOM (below): you go in
    if (b.kind === 'shelter') return insideView(r);   // THE INSIDE VIEW (below): a roof with no walls is looked under
    { const here = { map: b.map, x: b.x, y: b.y }; if (matWhose(here)) { const pl = pillowAt(here); if (pl) return void pillowGrab(pl.key); return matPick(here); } }   // a mat on this tile: anyone may pick it up (its pillow first)
    return say(r.walls ? 'The shelter, walled. It wants a roof.' : 'The shelter platform. Lay your mat on it.'); }
  /* THE SHELTER'S INSIDE VIEW (Tom, 2026-12-10, 01:06 to 01:10: "being able to walk into a little space and then be able to see inside of it,
     like, under the roof"; an INTERIOR VIEW: "a view you enter from one spot on the map. To the host and to everyone else you are still at
     that spot"). {A} at the roofed shelter, empty-handed, looks inside: under the roof, its beds, whose mat lies on each and who is lying
     there now; {B} or {A} comes back out. You never leave your spot on the map. The picture: story_art.js, inside. */
  async function insideView(r) {
    const tiles = [r].concat(crew.things.filter(q => q.of === r.id)).sort((a, b) => a.x - b.x || a.y - b.y), f = F(), me = meName();
    const wx = G.map.world || { x0: 0, y0: 0 }, onT = (x, y) => tiles.some(c => c.x === x && c.y === y), packIn = w => { const q = w === me ? f.packAt : (crew.packs || {})[w]; return !!q && q.map === 'world' && onT(q.x, q.y); };
    let beds;
    if (isHut(r)) {                                              // the hut: a bed for every mat inside, then the free ones, up to its beds
      const inNow = w => w === me ? tiles.some(c => wherePlayer(c)) : G.npcs.some(n => n.cast && n.who === w && n.map === G.mapId && onT(wx.x0 + n.tx, wx.y0 + n.ty));
      beds = hutMats(r).map(w => ({ who: w, here: inNow(w), pack: packIn(w), pillow: (pillows()[w] || {}).item || null })); while (beds.length < HUTD.beds) beds.push({ who: null, here: false });
    } else beds = tiles.map(c => { const at = m => !!m && m.map === c.map && m.x === c.x && m.y === c.y; const who = at(f.matAt) ? me : Object.keys(crew.mats || {}).find(w => w !== me && at(crew.mats[w])) || null;
      const lx = c.x - wx.x0, ly = c.y - wx.y0, someone = G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === lx && n.ty === ly);
      return { who, here: (G.player && wherePlayer(c)) || someone, pack: !!who && packIn(who), pillow: (who && (pillows()[who] || {}).item) || null }; });   // (here: someone is lying on it now)
    const V0 = G.survivorInsideNow = { beds, look: roofLook(r), sel: 0, hut: isHut(r) }; G.busy = true; G.input.clear(); G.audio.sfx('select'); let took = null;
    /* in the hut the D-pad goes from bed to bed, and A at a bed with a mat on it picks that mat up (MATS CHANGE HANDS); A at a free bed, or B, goes out */
    try { while (true) { await G.frame(); const b = G.input.pop(), N = beds.length; if (!b) continue;
        if (V0.hut && { left: 1, right: 1, up: 1, down: 1 }[b]) { V0.sel = (V0.sel + { left: N - 1, right: 1, up: N - 7, down: 7 }[b]) % N; if (V0.sel >= N) V0.sel = N - 1; G.audio.sfx('move'); continue; }
        if (b === 'a' && V0.hut && beds[V0.sel] && beds[V0.sel].who) { const bd = beds[V0.sel], w = bd.who, mAt = w === me ? f.matAt : (crew.mats || {})[w];
          if (PILLOWS[f.hand] && !bd.pillow && mAt) { const id = f.hand; if (pillowLay(w, mAt, id)) bd.pillow = id; continue; }   // a pillow in the hands goes on this bed
          if (bd.pillow) { if (pillowGrab(w)) bd.pillow = null; continue; }                                                       // the pillow comes off first, into the hands
          took = w; break; }
        if (b === 'b' || b === 'a' || b === 'start') break; } } finally { G.survivorInsideNow = null; G.busy = false; G.input.clear(); }
    if (took) { const here = took === me ? f.matAt : (crew.mats || {})[took]; if (here) await matPick({ map: here.map, x: here.x, y: here.y }); }
  }
  /* THE HUT IS A ROOM (Tom, 2026-12-11, 16:20 to 17:00: "I want it to be an actual room that players walk around in, like big, almost like a house
     or a cabin. And you have to find a place to set your mat down ... in any direction in the middle or on the edge or anywhere"; "size it for
     a 13"; "you just walk through"; "it kind of sucks you in"; it opens "at the roof": "that's going to be the surprise for everybody. That it's
     so roomy in there and big. Everyone's gonna laugh"; "as long as everyone has the ability to walk over mats and walk over people").
     Press {A} at a finished hut (2026-12-12; walking into it took you in till then) and you are in its room: a floor of TUNE.hut.room squares, a doorway in the middle of the
     near wall. Walk out through the doorway and you stand where you came in. To the island you never left the hut's three tiles: on your own
     mat you are on the tile your mat lies on (so you sleep there), anywhere else on another of its tiles. A mat laid in the room has a spot on
     its floor and a way round (hut_room.js, crew.hutIn). {A} at a mat: a pillow in the hands goes on it, a pillow on it comes off, and then
     the mat is picked up (MATS CHANGE HANDS). Mats and people are walked over. The loop: game_places.js. The picture: story_art.js, room. */
  const HR = window.SURVIVOR_HUTROOM, PLACES = window.SURVIVOR_G_PLACES();
  let hutNow = null, hutFrom = null, hutPush = 0, hutCool = 0;
  const hutOf = m => { if (!m || m.map !== 'world') return null; const b = bedAt(m); return isHut(b) ? bedRoot(b) : null; };
  function hutSyncMine() { if (!G.S || G.HOSTMODE) return false; const me = meName(), r = hutOf(F().matAt), own = {}; if (r) own[me] = r.id; return HR.sync(crew, own, [me]); }
  async function hutA(r, S) {
    const f = F(), me = meName(), d = PLACES.DIR[S.dir], x = S.x + d[0], y = S.y + d[1], w = HR.matAt(crew, r.id, x, y); if (!w) return;
    const mAt = w === me ? f.matAt : (crew.mats || {})[w] || { map: 'world', x: r.x, y: r.y };   // (a computer player's mat is not in crew.mats: it is taken all the same, and crew.matGone tells it: Tom, 2026-12-12, "no special privileges")
    if (PILLOWS[f.hand] && !pillows()[w]) { pillowLay(w, mAt, f.hand); return; }             // a pillow in the hands goes on this mat
    if (pillows()[w]) { pillowGrab(w); return; }                                             // the pillow comes off first, into the hands
    if (w === me) { const i = await G.ask(['PICK IT UP', 'BACK']); if (i !== 0) return; }
    if (matTake({ map: mAt.map, x: mAt.x, y: mAt.y }, w === me ? { mine: true } : { owner: w })) { HR.drop(crew, w); crewSave(); }
  }
  function hutLay(r, S) {                                         // true: my mat lies in front of me, the way I face
    const f = F(), me = meName(), d = PLACES.DIR[S.dir], x = S.x + d[0], y = S.y + d[1], on = HR.inRoom(x, y) ? HR.matAt(crew, r.id, x, y) : 'wall';
    if (on && on !== me) { G.audio.sfx('bump'); G.toast('NO ROOM THERE'); return false; }
    const mats = hutMats(r); if (!mats.includes(me) && mats.length >= HUTD.beds) { G.audio.sfx('bump'); G.toast('THE HUT IS FULL'); return false; }
    const spare = (f.mat2 || 0) > 0;
    if (f.matAt && spare) { if (!bedAt(f.matAt)) groundAdd({ map: f.matAt.map, x: f.matAt.x, y: f.matAt.y, item: 'mat' }); f.mat2 = 0; }
    else if (f.matAt) ISLAND.rooms(f.matAt).forEach(q => { const l = lyingAt(q[0], q[1], q[2]); if (l && l.item === 'mat') lift(q[0], q[1], q[2]); });
    f.matAt = { map: 'world', x: r.x, y: r.y }; HR.put(crew, me, r.id, x, y, S.dir); bedsRelay(); tellMine();
    G.audio.sfx('move'); G.toast('MAT LAID. YOU WAKE HERE.'); G.unlock('mat'); G.autosave(); return true; }
  async function hutRoom(r, from, wake) {
    if (hutNow || !G.map || !G.map.world) return;
    const f = F(), me = meName(), P = G.player, T = hutTiles(r).slice().sort((a, b) => a.x - b.x || a.y - b.y), W = HR.W(), H = HR.H(), door = HR.door();
    if (hutSyncMine()) crewSave();
    const mine = () => { const e = HR.all(crew)[me]; return e && e.hut === r.id ? e : null; }, onT = (x, y) => T.some(c => c.x === x && c.y === y);
    const stand = S => { const e = mine(), lying = !!e && e.x === S.x && e.y === S.y && !!f.matAt, c = lying ? f.matAt : (T.find(q => !(f.matAt && q.x === f.matAt.x && q.y === f.matAt.y)) || T[0]);
      const w = G.map.world; P.tx = c.x - w.x0; P.ty = c.y - w.y0; P.mx = P.my = 0; P.moving = false; S.lying = lying; wire.lastSent = ''; };
    const near = []; for (let k = 1; k <= W; k++) [-k, k].forEach(dx => { const x = door.x + dx; if (x >= 0 && x < W) near.push([x, H - 1]); });   // where the ones with no mat here stand: by the door
    /* WHO ELSE IS IN THE ROOM. Only somebody who has stayed: a computer player crossing the hut's tiles on the way somewhere was shown by the door
       for the moment it took, so one "would kind of blink in and out" (Tom, 2026-12-11, 19:50). Now a person shows after two seconds on its
       tiles, standing still: lying on their mat if they have one here, by the door if not. */
    const since = {}, STAY = 120;
    const others = () => { const out = [], w = G.map.world, here = {}; let i = 0; G.npcs.forEach(n => { if (!n.cast || n.map !== G.mapId || !onT(w.x0 + n.tx, w.y0 + n.ty)) return; here[n.who] = 1;
        if (n.moving) since[n.who] = G.tick; else if (since[n.who] == null) since[n.who] = G.tick;
        const e = HR.all(crew)[n.who], lying = !!e && e.hut === r.id, slot = lying ? null : near[i++ % near.length]; if (G.tick - since[n.who] < STAY) return;
        out.push({ who: n.who, x: lying ? e.x : slot[0], y: lying ? e.y : slot[1], dir: lying ? e.d : 'up', lying, style: n.style }); });
      Object.keys(since).forEach(k => { if (!here[k]) delete since[k]; }); return out; };
    const place = { id: 'hut:' + r.id, view: 'room', at: wake && mine() ? { x: mine().x, y: mine().y, dir: mine().d } : { x: door.x, y: H - 1, dir: 'up' },
      solid: (x, y) => !HR.inRoom(x, y), out: (x, y) => x === door.x && y === H,
      moved: S => { hutNow.S = S; stand(S); },
      tick: S => { hutNow.S = S; if (!isHut(crew.things.find(q => q.id === r.id))) S.left = true; },   // the hut broke: everyone is out (the host's page says where: 'spill')
      a: S => hutA(r, S), menu: () => openPack(),
      picture: S => ({ W, H, door, look: roofLook(r), cover: S.cover, me: { x: S.x, y: S.y, dir: S.dir, step: S.step, off: S.off, leg: S.leg, lying: !!S.lying && !S.step, style: G.story.hero.style },
        mats: HR.inHut(crew, r.id).map(k => { const e = HR.all(crew)[k]; return { who: k, x: e.x, y: e.y, d: e.d, mine: k === me, pillow: (pillows()[k] || {}).item || null }; }), people: others() }) };
    hutNow = { r, S: null }; G.audio.sfx('select');
    try { await PLACES.run(place); } finally { hutNow = null; }
    /* out through the doorway: where you came in. (If the hut broke, the host's page may have stood you somewhere already.) */
    const here = ISLAND.where(G.mapId, P.tx, P.ty), w = G.map.world; hutCool = G.tick + 30; hutPush = 0; hutFrom = null;
    if (!w || !onT(here.x, here.y)) return;
    const clearAt = (x, y) => { const ch = G.map.t[y] && G.map.t[y][x]; return typeof ch === 'string' && PLAIN.includes(ch) && !onT(w.x0 + x, w.y0 + y) && !crewAt(G.mapId, x, y); };
    let to = from && !onT(from.x, from.y) ? { x: from.x - w.x0, y: from.y - w.y0 } : null;   // (from: in whole-island tiles; the island's own view may have slid since)
    for (let k = 1; k < 6 && !to; k++) for (const c of T) { const q = [[0, k], [-k, 0], [k, 0], [0, -k]].map(v => ({ x: c.x - w.x0 + v[0], y: c.y - w.y0 + v[1] })).find(v => clearAt(v.x, v.y)); if (q) { to = q; break; } }
    if (to) { P.tx = to.x; P.ty = to.y; } P.mx = P.my = 0; P.moving = false; P.dir = 'down'; wire.lastSent = ''; G.audio.sfx('move'); G.autosave();
  }
  G.survivorHut = { now: () => hutNow, room: HR, enter: (id, from) => { const r = crew.things.find(q => q.id === id); return r ? hutRoom(r, from || null, !from) : null; } };   // (tests)
  /* THE DOORWAY (Tom: "you just walk through"; "it kind of sucks you in"). Standing on a finished hut's tile (you woke there, or were put
     there) you are in its room. Walking into one, a third of a second of pushing takes you in. */
  G.overlays.push(function hutDoor() {
    if (!G.S || G.HOSTMODE || hutNow || G.busy || G.dlg || G.listUI || G.panelUI || packView || G.state.scene !== 'world' || !G.map || !G.map.world || !G.player || G.tick < hutCool) return;
    const P = G.player, on = bedAt(ISLAND.where(G.mapId, P.tx, P.ty));
    if (isHut(on)) { const here = ISLAND.where(G.mapId, P.tx, P.ty), from = hutFrom && Math.abs(hutFrom.x - here.x) + Math.abs(hutFrom.y - here.y) <= 1 ? hutFrom : null; P.moving = false; P.mx = P.my = 0; G.runScript(() => hutRoom(bedRoot(on), from, !from)); return; }   /* you did not walk here (you woke here, or were put here): you are on your mat */   // a step onto its tile and you are in: it sucks you in
    hutFrom = ISLAND.where(G.mapId, P.tx, P.ty);
    if (P.moving || P.mx || P.my) { hutPush = 0; return; }
    hutPush = 0;   /* PRESS A TO GO IN (Tom, 2026-12-12: "I think you should have to press A and decide"; it was a third of a second of pushing).
                      Pushing at a hut does nothing now: you walk round it, and {A} at it takes you in (USE, bedUse). */
  });
  G.overlays.push(function drawPlace() { const S = PLACES.now(); if (S && !S.cover && !packView) G.SURVIVOR_VIEW[S.place.view](S.place.picture(S)); });
  const wherePlayer = c => { const w = ISLAND.where(G.mapId, G.player.tx, G.player.ty); return w.x === c.x && w.y === c.y; };
  G.overlays.push(function drawInside() { if (G.survivorInsideNow) G.SURVIVOR_VIEW.inside(G.survivorInsideNow); });
  async function woodrackUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c) return; c.wood = c.wood || 0;
    const f = F(), cap = BUILDS.woodrack.holds, mine = (f.wood || 0) + (f.hand === 'wood' ? 1 : 0), canPut = Math.min(mine, cap - c.wood), canTake = Math.min(c.wood, packRoom());
    let put = canPut > 0;
    if (canPut > 0 && canTake > 0 && f.hand !== 'wood') { const i = await G.ask(['PUT WOOD ON', 'TAKE WOOD', 'BACK']); if (i !== 0 && i !== 1) return; put = i === 0; }
    if (put) { let n = canPut; if (f.hand === 'wood') { f.hand = null; n--; } f.wood = (f.wood || 0) - n; c.wood += canPut; G.audio.sfx('bump'); }
    else if (canTake > 0 && !f.packAt) { f.wood = (f.wood || 0) + canTake; c.wood -= canTake; G.audio.sfx('select'); }
    else if (!c.wood) return say('An empty firewood rack.');
    else if (mine > 0) return G.toast('THE RACK IS FULL. ' + cap + ' OF ' + cap);
    else return G.toast(f.packAt ? 'NO BACKPACK ON YOU' : 'BACKPACK FULL');
    liftAt(c); layAt(c, thingTile(c)); G.toast('FIREWOOD RACK ' + c.wood + ' OF ' + cap); crewSave(); wire.lastSent = ''; G.autosave();
  }
  /* THE TABLE, LOOKED AT LIKE AN INVENTORY. Twelve squares; the square at the side is your hands. A on your hands sets the thing
     on the table; A on a thing on the table takes it into your hands (what you held goes into your backpack, as everywhere).
     Not on a table: a container (later: Tom wants a sack or basket to take a spot), and rice, which needs a container. */
  let tableView = null;
  const TV = { cols: 4, rows: 3 };
  /* THE TORCH STAND (Tom, 2026-12-07, by voice). The tribal torch no longer goes in a backpack, so "they're gonna have to have a
     little spot to put it, at camp": "Let's make a torch stand a buildable object so that they can decide to make a torch stand."
     12 bamboo, holds 6, tribal torches only. A with your torch in your hands: it goes in. A with empty hands: yours comes out
     (only yours: a torch is its owner's). A torch can also just be set down on the ground, as before. */
  async function standUse(x, y) {
    const here = ISLAND.where(G.mapId, x, y), c = crew.things.find(q => q.kind === 'torchstand' && same(q, here)); if (!c) return;
    const f = F(), me = meName(), T = c.torches || (c.torches = []), cap = BUILDS.torchstand.holds, mine = T.indexOf(me);
    const done = () => { liftAt(c); layAt(c, thingTile(c)); crewSave(); wire.lastSent = ''; G.autosave(); };
    if (/^torch/.test(f.hand || '')) { if (T.length >= cap) return say('The torch stand is full.'); (c.lit || (c.lit = {}))[me] = f.hand === 'torch_l'; f.hand = null; T.push(me); G.audio.sfx('move'); G.toast('TORCH IN THE STAND ' + T.length + ' OF ' + cap); return done(); }
    if (TRAIL[f.hand]) return say('The stand is for tribal torches.');
    if (mine >= 0) { if (f.hand && !stow(true)) return; T.splice(mine, 1); f.hand = c.lit && c.lit[me] ? 'torch_l' : 'torch'; if (c.lit) delete c.lit[me]; G.audio.sfx('select'); G.toast('YOUR TORCH'); return done(); }
    return say('A torch stand. ' + T.length + ' of ' + cap + '.');
  }
  /* SITTING IN A CHAIR (Tom, 2026-12-03: "if it's in a day cycle ... you put him on a chair. And the chair is like your mat for the day
     when you're logged out"; 2026-12-07: "Sitting is only on a chair, a bench or a hammock ... once ... somebody builds a chair"). {A}
     facing a chair: you step onto it and sit, facing out. Any step off it and you are up. The host's page pays it by day while you are
     out of the game in it. One to a chair. */
  async function chairSit(x, y) {
    const f = F(), w = ISLAND.where(G.mapId, x, y); if (f.chair && same(f.chair, w)) return;
    if ((crew.sitting || []).filter(q => q.x === w.x && q.y === w.y && q.who !== meName()).length >= ((h => h ? (h.o ? 1 : 2) : 1)(HAMMOCK.hungAt(w)))) { G.audio.sfx('bump'); return; }   // someone is in it (a hammock holds two: 2026-12-13, 16:35)
    const P = G.player, dx = x - P.tx, dy = y - P.ty; G.audio.sfx('select');
    await G.walk(P, dx > 0 ? 'r' : dx < 0 ? 'l' : dy > 0 ? 'd' : 'u'); G.islandStep && G.islandStep();
    f.chair = { map: w.map, x: w.x, y: w.y }; P.dir = 'down'; wire.lastSent = ''; G.autosave();
  }
  G.overlays.push(function chairUp() {                           // a step off the chair and you are up; while you sit, the chair's posts and seat edge are drawn in front of you
    if (!G.S || !G.S.flags || G.state.scene !== 'world' || !G.islandPlace) return; const f = F(); if (!f.chair) return; const at = G.islandPlace();
    if (at.x !== f.chair.x || at.y !== f.chair.y) { f.chair = null; wire.lastSent = ''; G.autosave(); return; }
    const P = G.player; if (!P || !G.at) return; const a = G.at(P.tx, P.ty), x = Math.round(a.x), y = Math.round(a.y);
    { const c = crew.things.find(q => q.map === f.chair.map && q.x === f.chair.x && q.y === f.chair.y); G.SURVIVOR_VIEW.seated(x, y, c && c.kind === 'bench' ? (c.of ? 'bench_r' : 'bench') : c && c.kind === 'hammock' ? 'hammock' : 'chair'); }   // (the picture: story_art.js)
  });
  async function tableUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c) return; c.spots = c.spots || [];
    const f = F(), q = tableView = { c, at: f.hand ? 'hand' : 'grid', r: 0, k: 0, t: 0 }, cap = BUILDS.table.spots, done = () => { crewSave(); wire.lastSent = ''; G.autosave(); };
    G.input.clear(); G.audio.sfx('select');
    try {
      while (true) {
        await G.frame(); q.t++; const b = G.input.pop(); if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'a') {
          if (q.at === 'hand') {
            const id = f.hand; if (!id) { G.audio.sfx('bump'); continue; }
            if (lugged(id) || NEEDS_BOX[id]) { G.toast(lugged(id) ? 'NOT ON A TABLE YET' : 'IT NEEDS A CONTAINER'); continue; }
            if (OWNED[id]) { G.toast('YOURS ALONE. NOT ON A TABLE'); continue; }   // anyone takes from a table; the canteen and the map are their owner's
            if (c.spots.length >= cap) { G.toast('THE TABLE IS FULL'); continue; }
            c.spots.push(id); f.hand = null; G.audio.sfx('bump'); done(); q.at = 'grid'; q.r = Math.floor((c.spots.length - 1) / TV.cols); q.k = (c.spots.length - 1) % TV.cols; continue;
          }
          const i = q.r * TV.cols + q.k, id = c.spots[i]; if (!id) { G.audio.sfx('bump'); continue; }
          c.spots.splice(i, 1); if (!toHand(id)) { c.spots.splice(i, 0, id); continue; } G.audio.sfx('select'); done(); continue;
        }
        const was = q.at + q.r + q.k;
        if (q.at === 'hand') { if (b === 'left') { q.at = 'grid'; q.k = TV.cols - 1; } }
        else if (b === 'left') q.k = Math.max(0, q.k - 1); else if (b === 'right') { if (q.k < TV.cols - 1) q.k++; else q.at = 'hand'; } else if (b === 'up') q.r = Math.max(0, q.r - 1); else if (b === 'down') q.r = Math.min(TV.rows - 1, q.r + 1);
        if (was !== q.at + q.r + q.k) G.audio.sfx('move');
      }
    } finally { tableView = null; G.input.clear(); }
  }
  /* A CONTAINER, LOOKED INTO LIKE THE BACKPACK (Tom, 2026-12-13, 11:12: "The crate needs a visual view just like the backpack"; 13:55:
     "using icons ... instead of having to go through that little text menu"). It was a list of words (TAKE X, PUT IN, CARRY IT). Now: a
     square for each slot with the thing's picture (and how many, past one), your hands at the side, as the table. A on your hands puts the
     thing in; A on a square takes one out into your hands (what you held goes in your backpack; what only rides in a container goes
     straight to the backpack). A2 lifts the whole container, to carry. The rules of what goes in are the container's own (boxRoom).
     The picture: story_art.js, box. */
  let boxView = null;
  const boxGrid = c => { const n = Math.max(boxCap(c)[0], boxSlots(c).length), cols = n <= 3 ? n : n <= 4 ? 2 : 3; return { n, cols, rows: Math.ceil(n / cols) }; };
  async function boxUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c || !BOXES[c.kind]) return;
    const f = F(), name = BOXES[c.kind].name, done = () => { crewSave(); G.syncIsland(); wire.lastSent = ''; G.autosave(); };
    /* A NOTE LEFT IN A CRATE (the Exile clue: Tom, 2026-12-14, 15:22; fixed 2026-12-15, 10:01): the first to open it takes it, into the journal */
    if (c.note) { (f.finds = f.finds || []).push({ item: 'note', name: c.note.name || 'A NOTE', text: c.note.text || '' }); delete c.note; done(); await say('A NOTE WAS IN THE ' + name + '. IT IS IN YOUR JOURNAL.'); }
    /* A TAP OF A WITH SOMETHING IN YOUR HAND PUTS IT IN, THEN OPENS (Tom, 2026-12-13, 16:00: "Yes, lock it in"): into a free square, and the view
       opens on it, so you see where it went and can take what you came for. Full, or a thing that may not go in (a note, an idol, an advantage;
       yours alone; a container): it only opens. */
    let k0 = 0; const h0 = f.hand;
    if (h0 && !lugged(h0) && !OWNED[h0] && !/^torch/.test(h0) && !SECRET_GIFT[h0] && h0 !== 'note' && h0 !== 'wbuff' && boxRoom(c, h0) > 0) { boxPut(c, h0, 1); f.hand = null; G.audio.sfx('bump'); done(); k0 = Math.max(0, boxSlots(c).map(q => q[0]).lastIndexOf(h0)); }
    const q = boxView = { c, at: f.hand && !boxSlots(c).length ? 'hand' : 'grid', k: k0, t: 0 };
    G.input.clear(); G.audio.sfx('select');
    try {
      while (true) {
        await G.frame(); q.t++; let b = G.input.pop(); const g = boxGrid(c);
        /* TOUCH, AS IN THE BACKPACK (Tom, 2026-12-13, 15:20: "I should be able to touch inside the crate box ... just like how you can do it in your backpack"): a tap picks a square or the hands; a second tap on it is A; a tap on the lines at the foot shuts it */
        if (q.tap) { const t = q.tap; q.tap = null; if (t.at === 'shut') break; const same = t.at === q.at && (t.at === 'hand' || t.k === q.k); q.at = t.at; if (t.at === 'grid') q.k = t.k; if (same) b = 'a'; else { G.audio.sfx('move'); continue; } }
        if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'a') {
          if (q.at === 'hand') {
            const id = f.hand; if (!id) { G.audio.sfx('bump'); continue; }
            if (lugged(id)) { G.toast('NOT IN A CONTAINER'); continue; }                 // a container never goes inside a container
            if (OWNED[id] || /^torch/.test(id)) { G.toast('YOURS ALONE'); continue; }
            if (boxRoom(c, id) < 1) { G.toast(BOXES[c.kind].food && !isFood(id) ? 'FOOD ONLY' : 'THE ' + name + ' IS FULL'); continue; }
            boxPut(c, id, 1); f.hand = null; G.audio.sfx('bump'); done(); q.at = 'grid'; q.k = Math.max(0, boxSlots(c).findIndex(s => s[0] === id)); continue;
          }
          const sl = boxSlots(c)[q.k]; if (!sl) { G.audio.sfx('bump'); continue; } const id = sl[0];
          if (NEEDS_BOX[id]) { if (f.packAt || packRoom() < 1) { G.toast(f.packAt ? 'NO BACKPACK ON YOU' : 'BACKPACK FULL'); continue; } boxTake(c, id, 1); f[id] = (f[id] || 0) + 1; G.audio.sfx('select'); done(); continue; }   // (rice: it only rides in a container, and a backpack is one)
          boxTake(c, id, 1); if (!toHand(id)) { boxPut(c, id, 1); continue; } done(); continue;
        }
        const was = q.at + q.k, col = q.k % g.cols, row = Math.floor(q.k / g.cols);
        if (q.at === 'hand') { if (b === 'left') { q.at = 'grid'; q.k = Math.min(g.n - 1, g.cols - 1); } }
        else if (b === 'left') { if (col > 0) q.k--; } else if (b === 'right') { if (col < g.cols - 1 && q.k + 1 < g.n) q.k++; else q.at = 'hand'; }
        else if (b === 'up') { if (row > 0) q.k -= g.cols; } else if (b === 'down') { if (q.k + g.cols < g.n) q.k += g.cols; }
        if (was !== q.at + q.k) G.audio.sfx('move');
      }
    } finally { boxView = null; G.input.clear(); }
  }
  const boxAt = g => ({ gx: Math.round((124 - g.cols * PV.cw) / 2) + 2, gy: PV.gy + Math.round((3 - g.rows) * PV.ch / 2) });   // where the squares stand (story_art.js, box, draws them there)
  addEventListener('pointerdown', e => {
    const q = boxView; if (!q || e.target !== G.cv || G.dlg || G.listUI) return; e.stopPropagation(); e.preventDefault();
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height, g = boxGrid(q.c), o = boxAt(g);
    if (y >= 104) { q.tap = { at: 'shut' }; return; }
    if (x >= PV.sx - 4 && y >= PV.gy - 2 && y < PV.gy + 38) { q.tap = { at: 'hand' }; return; }
    const k = Math.floor((x - o.gx) / PV.cw), row = Math.floor((y - o.gy) / PV.ch), i = row * g.cols + k;
    if (k >= 0 && k < g.cols && row >= 0 && row < g.rows && i < g.n) q.tap = { at: 'grid', k: i };
  }, true);
  /* A2 AT A CONTAINER PICKS IT UP (Tom, 2026-12-13, 15:29: "That wouldn't happen when you're in the crate view. That happens when you're
     standing next to it"; "It would be like grab"). Empty hands, facing a crate, a sack or a basket: a tap of A2 lifts it, what is in it
     untouched, as A2 grabs anything lying in front. Opening it is A. */
  G.survivorBoxGrab = () => { if (F().hand || !G.player) return false; const q = front(), l = lyingAt(G.mapId, q.x, q.y); if (!l) return false;
    const c = crewAt(G.mapId, q.x, q.y); if (!c) return false;
    if (c.kind === 'bench' || (c.of && (crew.things.find(r => r.id === c.of) || {}).kind === 'bench')) { G.audio.sfx('bump'); return true; }   // a bench takes two to carry (2026-12-07): not built yet
    if (c.kind === 'chair' && !c.of) { if ((crew.sitting || []).some(s => s.x === c.x && s.y === c.y)) { G.audio.sfx('bump'); return true; }   // someone is sitting in it
      justUp = Date.now(); boxLift(c); return true; }
    if (!boxKind(l.item) || !BOXES[c.kind]) return false; justUp = Date.now(); boxLift(c); return true; };
  G.survivorBoxView = () => boxView ? { at: boxView.at, k: boxView.k, kind: boxView.c.kind, slots: boxSlots(boxView.c).map(s => s.slice()) } : null;   // (tests)
  const layAt = (p, item) => ISLAND.rooms(p).forEach(r => lay(r[0], r[1], r[2], item));
  const liftAt = p => ISLAND.rooms(p).forEach(r => lift(r[0], r[1], r[2]));
  const same = (a, b) => a.map === b.map && a.x === b.x && a.y === b.y;
  /* ONE WORLD (Tom, 2026-12-03: "it's almost like there's a secret world ... there's not one world ... so many discrepancies").
     What lies on the ground (a coconut shaken out of a bush, a grub from under a rock, a thing set down) used to live in each
     game window's own save, so the host's map, the host's roaming self and each player all saw a different set. Now there is
     one list, crew.ground, shared like the crew's placed things: every window lays it, adds to it, takes from it. Each thing
     remembers who left it (by). Mats and backpacks set down are told to the crew too (crew.mats, crew.packs), so the host's
     map shows them all and can take them away. */
  const ground = () => (Array.isArray(crew.ground) ? crew.ground : (crew.ground = []));
  G.survivorGround = () => ground();                              // for tests and tools: the one list
  function groundAdd(rec) { rec.by = meName(); if (rec.item === 'ttorch_l' && rec.lit == null) rec.lit = F().handLit || Date.now(); ground().push(rec); crewSave(); }   // (a lit torch keeps when it was lit: it burns out at the next dawn)
  function groundTake(here) { const g = ground().find(o => same(o, here)) || null; crew.ground = ground().filter(o => !same(o, here)); crewSave(); return g; }
  function tellMine() { if (HR) hutSyncMine();                                          // this player's mat and set-down backpack, as the crew knows them
    const f = F(), me = meName(), m = crew.mats || (crew.mats = {}), k = crew.packs || (crew.packs = {}), was = JSON.stringify([m[me], k[me]]);
    if (f.matAt) m[me] = { map: f.matAt.map, x: f.matAt.x, y: f.matAt.y }; else delete m[me];
    if (f.packAt) k[me] = { map: f.packAt.map, x: f.packAt.x, y: f.packAt.y, inside: inside() }; else delete k[me];   // what is in it goes too: anyone may look (Tom, 2026-12-04)
    if (JSON.stringify([m[me], k[me]]) !== was) crewSave();
  }

  /* put the world the way the save says it is: the gap, what lies on the ground, the backpack worn or set down */
  G.syncIsland = function () {
    const f = F(), M = G.maps;
    homedCheck();
    if (ISLAND.sync) ISLAND.sync();                               // the big island builds the rooms it needs right now
    if (Array.isArray(f.ground) && f.ground.length) { f.ground.forEach(g => ground().push(Object.assign({ by: meName() }, g))); crewSave(); }   // an old save kept its own: it joins the one list
    f.ground = [];
    Object.keys(M).forEach(id => M[id].t.forEach((row, y) => row.forEach((t, x) => { if (lyingAt(id, x, y)) lift(id, x, y); })));
    crew.ground = ground().filter(g => g.map === 'world' || (M[g.map] && M[g.map].t[g.y] && PLAIN.includes(M[g.map].t[g.y][g.x])));
    ground().forEach(g => layAt(g, gTile(g)));
    if (f.packAt && f.packAt.map !== 'world' && !(M[f.packAt.map] && PLAIN.includes(M[f.packAt.map].t[f.packAt.y][f.packAt.x]))) f.packAt = null;
    if (f.packAt) layAt(f.packAt, 'pack');
    othersPacks().forEach(w => layAt(crew.packs[w], 'pack'));
    boxMend();     // the others' backpacks, set down: there to be looked in
    if (f.matAt && f.matAt.map !== 'world') f.matAt = null;       // a mat from the old hand-drawn camp: that camp is gone
    if (f.matAt && !bedAt(f.matAt)) layAt(f.matAt, 'mat');                                  // (on the shelter's platform the platform's own picture shows it)
    { const me0 = meName(); Object.keys(crew.mats || {}).forEach(w => { const m = crew.mats[w]; if (w !== me0 && m && m.map === 'world' && !bedAt(m) && !(f.matAt && same(f.matAt, m))) layAt(m, 'mat'); }); }   // the other players' mats lie there too, for anyone to see, lie on or take (MATS CHANGE HANDS, 2026-12-11)
    crew.things.forEach(c => { const t = thingTile(c); if (t) layAt(c, t); });   // what the crew has placed
    Object.keys(M).forEach(deadIn);                               // palms that have given their last
    f.view = 'top'; G.setView('top');                               // the iso view is put away for Survivor (Tom, 2026-12-03: "the isometric stuff just removed completely for now ... a side project"); a save that chose it comes back top-down
    wear();
  };
  /* RESET THIS GAME (Tom, 2026-12-03): the player's own clean start, for a game stuck with old things (a home-screen app keeps
     its own copy of everything, apart from the browser). What you carry, what you left lying, your mat and backpack go. Who
     you are and where you stand are kept. */
  function resetMine(reload) {
    const f = F(), me = meName();
    PILE.forEach(q => { f[q[0]] = 0; });
    Object.assign(f, { belly: null, idol: 0, idolAt: null, packAt: null, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, fishNext: 0, boat: false, view: 'top' });
    crew.ground = ground().filter(g => g.by !== me); if (crew.mats) delete crew.mats[me]; if (crew.packs) delete crew.packs[me]; crewSave();
    if (G.autosave) G.autosave(); if (reload) setTimeout(() => location.reload(), 60);
  }
  G.resetMine = async function () {
    const i = await G.ask(['YES, START CLEAN', 'NO'], { ui: 'journal', rows: 2 });
    if (i !== 0) return;
    resetMine(true);
  };

  /* ---------------- the production crew's hand ---------------- */
  /* The crew view (survivor_crew.html) places things on the island and hides things in them. Until there is a
     server, the two pages talk inside one browser: the crew's list is kept in the browser's storage, and a
     message tells the other page to look again. The game tells the crew view where the hero is. */
  const CREW_KEY = 'survivor-crew-v1';
  let crew = { things: [] }; wire.lastSent = ''; let joining = null; let joinId;
  /* THE QUEUE (Tom, 2026-12-03: "pressing begin to basically start the game, and all the players will just be waiting in the queue
     effectively. to be released into the island ... the queue, as far as the players concerned, will be just the logo"). From Begin
     until The opening brings them in, a player's screen is the logo and nothing else: no PRESS A, no walking, no menu. When they are
     let in, they stand where The opening left them on the beach. Who this screen's player is: the host's last word, or else the
     test seat picked in the host's name box. */
  const QKEY = 'survivor-queued';
  let wasQueued = (() => { try { return localStorage.getItem(QKEY) === '1'; } catch (e) { return false; } })();
  G.inQueue = function () {
    const S = crew.season; if (G.HOSTMODE || !S || !S.begun || !Array.isArray(S.cast)) return false;
    let id = joinId; if (id === undefined) { let seat = null; try { seat = localStorage.getItem('survivor-seat'); } catch (e) { /* fine */ } id = seat === 'cast' ? S.me : null; }
    const c = id && S.cast.find(q => q.id === id); return !!(c && (c.unplaced || c.gone));   // not let in yet, or booted (Tom, 2026-12-04: "if they tried to get back in, they would just be stuck at the logo")
  };
  function queueMark(on) { wasQueued = on; try { if (on) localStorage.setItem(QKEY, '1'); else localStorage.removeItem(QKEY); } catch (e) { /* fine */ } }
  function queueScreen() {                                       // the logo over everything while waiting; the game itself is held still (below)
    if (!G.inQueue()) return;
    if (!wasQueued) queueMark(true);
    if (G.state.scene === 'world' && G.story.drawTitle) G.story.drawTitle();
  }
  window.addEventListener('load', () => G.overlays.push(queueScreen));   // last, so nothing the game draws (the backpack, the belly) shows over the logo
  async function holdQueue() { while (G.inQueue()) await G.frame(); }
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  function crewLoad() {
    try { const c = JSON.parse(localStorage.getItem(CREW_KEY) || 'null'); crew = (c && Array.isArray(c.things)) ? c : { things: [] }; } catch (e) { crew = { things: [] }; }
    G.survivorNoRacks(crew);
  }
  function crewSave() { try { const cur = JSON.parse(localStorage.getItem(CREW_KEY) || 'null'); if (cur) ['season', 'schedule', 'play', 'jour', 'floor', 'lightOn', 'posts'].forEach(k => { if (cur[k] !== undefined) crew[k] = cur[k]; }); } catch (e) { /* fine */ }   // the host's own (the season, the schedule): never written back stale from here
    try { localStorage.setItem(CREW_KEY, JSON.stringify(crew)); } catch (e) { /* no storage: nothing to share */ } if (chan) chan.postMessage({ t: 'crew', crew }); }
  const crewAt = (map, x, y) => { const p = ISLAND.where(map, x, y); return crew.things.find(c => same(c, p)); };
  const hidden = c => c && c.holds && !c.found;
  crewLoad();
  if (chan) chan.onmessage = e => {
    const d = e.data || {};
    if (d.t === 'crew') {                                        // the list travels in the message: storage can lag behind it
      if (d.crew && Array.isArray(d.crew.things)) crew = d.crew; else crewLoad();
      { const st = (crew.weather && crew.weather.breaks) || [], last = st[st.length - 1] || 0; if (G.S && last > (F().breakSeen || 0)) { const first = F().breakSeen == null; F().breakSeen = last; if (!first || Date.now() - last < 60000) { G.audio.sfx('bump'); G.toast('THE CAMP IS WRECKED'); } } }   // the host's Break: said once
      if (G.survivorNoRacks(crew)) crewSave();
      homedCheck(); matGone(); giftsIn(); outCheck();
      if (G.maps && G.S) G.syncIsland();
    }
    else if (d.t === 'give' && G.S) receive(d);                  // the host put something in this player's backpack (Tom, 2026-12-02: items reach a player "via their pack")
    /* THE HOST TAKES ONE THING OUT OF THIS PLAYER'S BACKPACK OR HANDS (Tom, 2026-12-11, In play: Take, Remove, Give to). One of that kind goes;
       where it goes next is the host's page's business. */
    else if (d.t === 'take' && G.S && !G.HOSTMODE && (!d.me || d.me === meName())) {
      const f = F(), k = d.key;
      if (d.find) { const i = (f.finds || []).findIndex(n => n.name === d.find.name); if (i >= 0) f.finds.splice(i, 1); }
      else if (k === 'idol') { if ((f.moreIdols || 0) > 0) f.moreIdols--; else if (f.idol === 2) f.idol = 0; }
      else if (k === 'advantage') f.advantage = Math.max(0, (f.advantage || 0) - 1);
      else if (k === 'note') (f.notes || []).pop();
      else if ((f[k] || 0) > 0 && typeof f[k] === 'number') f[k]--;
      else if (f.hand === k) { f.hand = null; if (k === 'ctile') f.ctile = null; }
      else if (f.carry && f.carry[k] && f.carry[k].n > 0) { f.carry[k].n--; if (!f.carry[k].n) delete f.carry[k]; }
      wire.lastSent = ''; if (G.autosave) G.autosave();
    }
    /* THE HUT BROKE AND EVERYTHING SPILT (Tom, 2026-12-11): the host's page says where this player's mat and set-down backpack landed, and
       where they themselves stand now. */
    else if (d.t === 'spill' && G.S && !G.HOSTMODE && (!d.me || d.me === meName())) {
      const f = F();
      if (d.mat && f.matAt) { ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); }); f.matAt = { map: d.mat.map, x: d.mat.x, y: d.mat.y }; if (!bedAt(f.matAt)) layAt(f.matAt, 'mat'); }
      if (d.pack && f.packAt) { liftAt(f.packAt); f.packAt = { map: d.pack.map, x: d.pack.x, y: d.pack.y }; layAt(f.packAt, 'pack'); }
      if (d.stand && G.ISLAND && G.ISLAND.go) G.ISLAND.go({ x: d.stand.x, y: d.stand.y }, 'SPILL');
      bedsRelay(); tellMine(); wire.lastSent = ''; if (G.autosave) G.autosave();
    }
    /* KNOCKED BACK BY ZORRO'S SWORD (Tom, 2026-12-13, 07:23): the host's page says where you stand now; nothing is lost */
    else if (d.t === 'knock' && G.S && !G.HOSTMODE && (!d.me || d.me === meName())) { const P = G.player, w = G.map && G.map.world, rx = w ? d.x - w.x0 : -1, ry = w ? d.y - w.y0 : -1; if (P && !G.busy && w && rx >= 0 && ry >= 0 && rx < G.map.w && ry < G.map.h) { P.tx = rx; P.ty = ry; P.mx = P.my = 0; P.moving = false; G.run = null; G.syncIsland && G.syncIsland(); } else if (G.ISLAND && G.ISLAND.go) G.ISLAND.go({ x: d.x, y: d.y }, false); G.audio.sfx('bump'); wire.lastSent = ''; }
    else if (d.t === 'rename' && G.S && !G.HOSTMODE) {           // the host retyped a name: it changes here at once, and nobody is moved
      const me = F().me; if (me && d.me && me.id === d.me.id) { me.name = d.me.name; me.tribe = d.me.tribe; wire.lastSent = ''; if (G.autosave) G.autosave(); }
    }
    else if (d.t === 'hello') wire.lastSent = '';                     // a crew view has just opened: tell it where the hero is
    /* THE HOST'S HAND ON WHAT LIES ABOUT (Tom, 2026-12-02: "things need to be easier to grab and remove one by one ... when I'm in
       host mode I want to be able to have total control"). 'lift': one thing this player left lying (a dropped coconut, a grub,
       their mat, their backpack) is taken away. 'reset': everything this player has and has left about goes, and the game
       starts again from where they stand (who they are, and where, are kept). */
    else if (d.t === 'lift' && G.S && (!d.who || d.who === meName())) {
      const f = F();
      if (d.mat && f.matAt) { liftAt(f.matAt); f.matAt = null; bedsRelay(); }
      else if (d.pack && f.packAt) { liftAt(f.packAt); f.packAt = null; wear(); }
      else if (d.x != null) { const here = { map: 'world', x: d.x, y: d.y }; liftAt(here); if (ground().some(o => same(o, here))) groundTake(here); }
      wire.lastSent = ''; if (G.autosave) G.autosave();
    }
    else if (d.t === 'strip' && G.S && (!d.me || d.me === meName())) outCheck();   // OUT OF THE GAME: looked up, not only told (outCheck, 2026-12-15)
    else if (d.t === 'reset' && G.S) {
      const f = F();
      PILE.forEach(q => { f[q[0]] = 0; });
      Object.assign(f, { belly: null, idol: 0, idolAt: null, packAt: null, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, fishNext: 0, biteNext: 0, boat: false, view: 'top', torch: 0, torchFor: null, torchSet: null, seat: null });   // and the torch: a new season hands out a new one (sweep, 2026-12-04)
      if (d.crew) crew = d.crew;                                   // the host's emptied set comes with the order
      if (G.autosave) G.autosave(); setTimeout(() => location.reload(), 60);
    }
    else if (d.t === 'tribal' && G.TRIBAL_SET && !G.HOSTMODE) G.TRIBAL_SET.setShut(!!d.shut);
    else if (d.t === 'seats' && G.tribalSeats && Array.isArray(d.seats)) d.seats.forEach((n, i) => { if (n) G.tribalSeats(i, n); });   // as many stumps as were sent (tribal_set.js)
    else if (d.t === 'snuff') puff = { x: d.x, y: d.y, t: 0 };     // a torch snuffed at Tribal: smoke where it went out   // Tribal is on: the set's gates are shut until the host sends everyone home
    else if (G.HOSTMODE) { /* the rest are orders for a castaway */ }
    else if (d.t === 'goto' && ISLAND.go) ISLAND.go(d.to);
    else if (d.t === 'join') { joining = { me: d.me || null }; joinId = d.me ? d.me.id : null; }     // the host began a season, or the player picked who to be: step in as them (done when the game is free)       // the host moves the player: to camp, or out to the big island
  };
  G.overlays.push(function tellCrew() {                          // draws nothing: it reports the hero's place whenever it changes
    if (G.state.scene !== 'world' || !G.player || !G.map || !G.S) return;
    if (G.wokeOnMat) { G.wokeOnMat = false; G.toast('YOU WAKE ON YOUR MAT'); }
    if (joining && !G.busy && !G.dlg && !G.HOSTMODE) {                          // become a cast member: their look and buff, set down at their tribe's camp
      const me = joining.me, was = F().me; joining = null; F().me = me ? { id: me.id, name: me.name, tribe: me.tribe, look: me.look, buff: me.buff } : null;
      const letIn = me && !me.waiting && wasQueued; if (me && !me.waiting) queueMark(false);
      if (me && me.waiting) { /* in the queue: they are set down when they are let in */ }
      else if (letIn && ISLAND.go && (me.here || me.at)) ISLAND.go(me.here || me.at, 'YOU ARE ' + me.name + ' OF ' + me.tribe);
      else if (me && me.at && ISLAND.go && (!was || was.id !== me.id || was.tribe !== me.tribe)) ISLAND.go(me.at, 'YOU ARE ' + me.name + ' OF ' + me.tribe);
      wear(); wire.lastSent = ''; if (G.autosave) G.autosave();
    }
    if (G.inQueue()) { if (!G.busy) G.runScript(holdQueue); return; }   // waiting: held still, and nothing to tell the host
    if (!chan) return;
    if (!(G.tick % 300)) { outCheck(); chan.postMessage({ t: 'alive', who: meName(), act: lastAct }); }   // still here: the host's page lets a smart item go home when its holder stops saying so
    const P = G.player, f = F();
    const out = G.map.world ? { x: G.map.world.x0 + P.tx + P.mx, y: G.map.world.y0 + P.ty + P.my } : null;   // out on the big island: the place in whole-island tiles
    tellMine();
    const msg = { t: 'pos', me: meName(), tools: toolsHeld(), holds: holdsList(), who: G.HOSTMODE ? 'HOST' : 'YOU', map: G.mapId, x: P.tx + P.mx, y: P.ty + P.my, world: out, dir: P.dir, pace: P.moving ? (P.speed || 2) : 0, pack: !f.packAt, packAt: f.packAt, matAt: f.matAt, seat: f.seat || null, chair: f.chair || null, crouch: !!(G.survivorCrouching && G.survivorCrouching()), torch: f.hand === 'torch_l' ? 'lit' : f.hand === 'torch' ? 'hand' : (f.torch || 0) > 0 ? 'pack' : f.torchSet ? 'holder' : null, carry: BOXES[f.hand] ? f.hand : null, look: G.survivorPose ? G.survivorPose() : null, has: (f.finds || []).map(n => n.name), belly: stepOf(belly().v), fed: Math.round(belly().fed * 10) / 10, thirst: thirstLvl(), drank: Math.round(thirst().fed * 100) / 100, deeds: f.deeds || null, doer: f.doer || null, diary: JOURNAL.written() ? JOURNAL.mine() : null };   // the host and crew read it (production: 2026-12-13)
    const key = JSON.stringify(msg); if (key === wire.lastSent) return;
    wire.lastSent = key; msg.at = Date.now(); chan.postMessage(msg);
    if (!G.HOSTMODE) try { localStorage.setItem('survivor-presence', JSON.stringify(msg)); } catch (e) { /* fine */ }
  });
  /* SCHEDULE in the menu: the season as the host has laid it out, with the surprises left out (schedule.js) */
  G.syllabus = async function () {
    const S = window.SURVIVOR_SCHEDULE, days = S ? S.forPlayers(crew.schedule) : [];
    if (!days.length) return say('No schedule is posted yet.');
    if (!days.some(d => d.events.length)) return G.panel('SCHEDULE', days.map(d => d.name.replace(' \u00b7 ', ', ')).join('\n'));   // days only: the host calls each challenge and Tribal himself (Tom, 2026-12-05)
    await G.panel('SCHEDULE', days.map(d => d.name.replace(' \u00b7 ', ', ') + '\n' + (d.events.length ? d.events.map(e => S.time12(e.t) + ' ' + e.text).join('\n') : 'Nothing posted')).join('\n\n'));
  };
  /* something the crew hid comes out: it falls to the ground like anything else */
  async function reveal(c, x, y) {
    const spot = await drop(c.holds.type, x, y, Object.assign({ crew: c.id, text: c.holds.text || '', name: c.holds.name || '' }, c.holds.key ? { key: c.holds.key } : {}, c.holds.pw ? { pw: c.holds.pw } : {}));
    if (!spot) return say('Something is stuck in there. Clear the ground round it first.');
    c.found = G.HOSTMODE ? 'HOST' : 'YOU'; crewSave();
    await say('Something drops out!');
  }
  /* A DISGUISE (Tom, 2026-12-14, 04:04 to 04:14: "if you disguise it, then once you reveal it, it goes away because it was just a veneer
     ... and then you have the item"). A thing on the ground wearing another look (crew.ground: veil, its lock, how many presses: need). A
     player whose lock opens: the look is gone, the thing comes into their hands (the auction: the winner lifts the cover in front of everyone).
     The host: A lifts the look and leaves the thing lying there, for all to see ("pop it right there so it's visible"). The lock is the one a
     hiding place has (unlocked, below). */
  async function veilUse(x, y) {
    const here = ISLAND.where(G.mapId, x, y), g = ground().find(o => same(o, here)); if (!g || !g.veil) return;
    const open = async () => { liftAt(here); delete g.veil; crewSave(); layAt(g, gTile(g)); G.audio.sfx('select'); wire.lastSent = '';
      if (G.HOSTMODE) return; const scene = collect(x, y, false); if (scene) await scene(); };
    if (!G.HOSTMODE && !unlocked(g)) { G.audio.sfx('bump'); return; }
    if ((g.need || 1) <= 1) return open();
    return work(x, y, g.need, 'SEARCH', open);
  }
  /* A KNOWLEDGE LOCK (crew.js, insideControls): what is hidden gives itself up only when the clue's condition is met; missed, the search is
     the same as an empty one (the same shakes, the same nothing) */
  const keyFor = id => (F().finds || []).find(n => n.item === 'key' && n.key === id) || null;   // a key in my backpack for this hiding place
  /* (who: only that one, the auction's winner: 2026-12-14) */
  const unlocked = c => { const L = c && c.lock; if (!L) return true; if (L.who && L.who !== meName()) return false; if (L.key && !keyFor(c.id)) return false; const N = G.survivorNight && G.survivorNight(); if (L.when === 'night' && !(N && N.night)) return false; if (L.hand && F().hand !== L.hand) return false; if (L.face && G.player && G.player.dir !== L.face) return false; return true; };
  const findable = c => hidden(c) && unlocked(c);
  /* A SNAIL UNDER A LOG TAKES TWO (Tom, 2026-12-15, 07:37): a log hiding a snail lifts only with a second player beside it; each gets one
     (the lifter the one beneath, the helper one by the crew's gifts). What a snail gives: the belly tuning. */
  const logMate = (c, x, y) => (G.npcs || []).find(n => n.cast && !n.host && n.map === G.mapId && Math.max(Math.abs(n.tx - x), Math.abs(n.ty - y)) <= 1) || null;
  const logSnail = c => !!(c && c.kind === 'log' && c.holds && c.holds.type === 'snail');
  const search = (x, y, word, nothing) => { const c = crewAt(G.mapId, x, y), K = c && c.lock && c.lock.key && findable(c);   // WITH ITS KEY: one press, and the key is used up (2026-12-12)
    if (logSnail(c) && findable(c) && !logMate(c, x, y)) return async () => { await say('IT TAKES TWO TO LIFT THIS LOG.'); };
    const mate = logSnail(c) && findable(c) ? logMate(c, x, y) : null;
    if (mate && !c.mateGift) { c.mateGift = true; let n = 0; const iv = setInterval(() => { if (++n > 60) { clearInterval(iv); delete c.mateGift; return; } if (!c.found || !mate.who) return; clearInterval(iv); (crew.gifts = crew.gifts || []).push({ id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to: mate.who, from: 'HOST', item: 'snail', t: Date.now() }); crewSave(); }, 500); }   // once it is lifted: the helper's snail
    return work(x, y, K ? 1 : findable(c) ? (c.need || 3) : 3, word, async () => { if (!findable(c)) return nothing(); const k = K ? keyFor(c.id) : null; await reveal(c, x, y); if (k && c.found) { const i = F().finds.indexOf(k); if (i >= 0) F().finds.splice(i, 1); G.autosave(); } }); };   // (the key is used up only once it has opened it)
  /* A cast member's look (season.js): the shared person, in their own hair, skin and shirt, with their tribe's buff.
     Each look is a style of its own, so the sprite store keeps them apart. The host page uses this too. */
  G.survivorLook = function (look, buff, pack, boat) {
    /* A BUFF DROPPED (Tom, 2026-12-04: "they have to actually drop their buffs"; the Merge event, 2026-12-11): buff given as 'b' and a colour
       number means bare-headed, the shirt still in that colour, until a new buff is opened */
    const bare = typeof buff === 'string' && buff[0] === 'b', col = bare ? +buff.slice(1) : buff;
    const cloth = look.cloth === 'tribe' || look.cloth == null ? col : look.cloth;      // a plain figure wears a shirt in its tribe's colour (Tom, 2026-12-05)
    const id = 'cast_' + [look.hair, look.hairStyle, look.skin, cloth, buff, pack ? 1 : 0, boat ? 1 : 0].join('_');
    if (!G.STYLES[id]) G.STYLES[id] = Object.assign({}, G.STYLES.you, { id, hair: look.hair, hairStyle: look.hairStyle, skin: look.skin, cloth, addons: (bare ? [] : [['buff', col]]).concat(pack ? ['backpack'] : [], boat ? ['boat'] : []) });
    return G.STYLES[id];
  };
  function wear() {                                              // the hero's look: who he is this season (if the host has begun one), his backpack, the boat
    if (!G.player) return;
    const f = F(), me = f.me;
    G.player.style = G.HOSTMODE ? G.STYLES[(f.swordHip ? 'host_hip' : 'host') + (f.boat ? '_boat' : '')] : me ? G.survivorLook(me.look, me.buff, !f.packAt, !!f.boat) : G.STYLES[(f.packAt ? 'you' : 'you_pack') + (f.boat ? '_boat' : '')];
  }
  G.survivorWear = wear;                                         // world.js calls this when he gets into or out of the boat   // the backpack shows on your back while you have it

  /* a thing drops from x,y (a tree, say), falls to clear ground close by, bounces and lies there */
  let fall = null;
  function landing(x, y) {
    const P = G.player, t = G.map.t;
    for (let r = 1; r <= 4; r++) {   // (out to 4: with the sand round him covered, a catch went nowhere and was lost; the net test caught it, 2026-12-11)
      const spots = [];
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r || !t[j] || !PLAIN.includes(t[j][i])) continue;
        if ((i === P.tx && j === P.ty) || G.npcs.some(n => n.map === G.mapId && n.tx === i && n.ty === j)) continue;
        if ((G.WARPS[G.mapId] || []).some(w => w.x === i && w.y === j)) continue;
        spots.push([i, j]);
      }
      if (spots.length) return spots[Math.floor(Math.random() * spots.length)];
    }
    return null;
  }
  async function drop(item, x, y, more) {
    const spot = landing(x, y);
    if (!spot) return null;
    const AIR = 16, BOUNCE = 10;
    fall = { map: G.mapId, item, from: [x, y], to: spot, t0: G.tick, air: AIR, bounce: BOUNCE };
    await G.wait(AIR); G.audio.sfx('bump');
    await G.wait(BOUNCE);
    fall = null;
    const rec = Object.assign(ISLAND.where(G.mapId, spot[0], spot[1]), { item }, more || {});
    groundAdd(rec); layAt(rec, item);
    return spot;
  }
  G.overlays.push(function drawFall() {
    if (!fall || fall.map !== G.mapId || G.state.scene !== 'world' || !G.cam) return;
    const k = G.tick - fall.t0, a = G.at(fall.from[0], fall.from[1]), b = G.at(fall.to[0], fall.to[1]);       // from the tree to the ground, in either view
    G.SURVIVOR_VIEW.fall(a, b, k, fall);   // (the picture: story_art.js)
  });

  /* collecting: face a thing and reach for it or press the button (or, for a kind in WALK_OVER, walk over it). It goes into the backpack, if the backpack is
     with you. Returns a little scene to play, or nothing. */
  /* an idol or an advantage the crew gave a name and words to: what the finder reads, and what the backpack remembers */
  const keep = (f, g, item) => { f.finds = (f.finds || []).concat([Object.assign({ item, name: g.name, text: g.text || '' }, g.pw ? { pw: g.pw } : {})]); kept(f, g); };   // (pw: what it does at Tribal, 2026-12-14)
  /* WHAT SOME POWERS DO THE MOMENT THEY ARE TAKEN (Tom, 2026-12-15, 06:51 and 06:58). A BEWARE IDOL: a LOST VOTE comes with it, until the host
     taps Condition met (the show, 41 to 43). HALF AN IDOL: any two in one backpack join into a whole idol, and the host's log says so. */
  function kept(f, g) { const pw = g && g.pw; if (!pw) return;
    if (pw.eff === 'beware') f.finds.push({ item: 'lost', name: 'LOST VOTE', text: 'You cannot vote until the Beware condition is met.' });
    if (pw.eff === 'half') { const hs = f.finds.filter(n => n.pw && n.pw.eff === 'half'); if (hs.length < 2) return; const two = hs.slice(0, 2);
      f.finds = f.finds.filter(n => !two.includes(n)); f.finds.push({ item: 'idol', name: 'HIDDEN IMMUNITY IDOL', text: 'Two halves, joined.', pw: { eff: 'idol', when: 'after', until: pw.until || 'f5' } });
      G.toast('TWO HALVES JOIN: AN IDOL'); if (chan) chan.postMessage({ t: 'play', what: 'joined', who: meName() }); } }
  const parchment = g => G.panel(g.name, g.text || 'Nothing more is written on it.');
  /* AN IDOL SHOWS ITS OWN DATA (Tom, 2026-12-15, 07:00): read in the backpack, when it is played and how long it is good; EXPIRED once it has run out */
  const PW_WHEN = { pretc: 'BEFORE TRIBAL', before: 'BEFORE THE VOTE', booth: 'AT THE BOOTH', after: 'AFTER THE VOTES' }, PW_TILL = { f5: 'TO FINAL 5', merge: 'TO THE MERGE', season: 'TO THE END' };
  function pwLine(pw) { if (!pw || pw.eff === 'half') return ''; const S = crew.season, left = S && Array.isArray(S.cast) ? S.cast.filter(c => !c.out && !c.gone && !c.jury).length : 99;
    const gone = pw.until === 'f5' ? left < 5 : pw.until === 'merge' ? !!(S && S.merged) : false;
    return '\n\n' + (gone ? 'EXPIRED' : (pw.eff === 'beware' && !pw.met ? 'LOCKED - ' : '') + (PW_WHEN[pw.when] || '') + (PW_TILL[pw.until] ? ' - ' + PW_TILL[pw.until] : '')); }
  const GIVEN = id => (id === 'torch' || id === 'ttorch') ? 'FOR YOUR HANDS: ' : 'IN YOUR BACKPACK: ';   // what the host hands over: a torch is carried by hand, and comes to hand when they are free
  const WORD = CAT.VIEWS.WORD();                                 // the game's word for every thing (catalog.js, THINGS: word)
  G.SURVIVOR_TABLES = () => ({ WORD, PILE, SMART_WORD, BLADE, BOXES, NEEDS_BOX, FOUND, BUILDS, CRAFTS, FOOD, BELLY, THIRST, FIRE, PALM, BAMBOO, FROND, LEAF, GRUB, NOT_HELD, TRAIL, HANDS_ONLY, OWNED, PACK, SPAWN: G.SURVIVOR_SPAWN, NIGHT, FISH, REACH, MAGNET, FLINT: [FLINT_NEAR, FLINT_REACH], KIND, WORLD: G.SURVIVOR_WORLD_T, RIDE: G.SURVIVOR_RIDE });   // every table the catalogue holds, as the game uses it (the catalogue's check compares them)
  G.SURVIVOR_WORD = WORD;                                        // the game's own word for every thing (the host's map names what lies on the ground by it)
  /* the host's catalogue (Tom, 2026-12-02): what the backpack calls a pile of each. They are carried and counted; what they DO (eating, tools) is not built. */
  const PILE = CAT.VIEWS.PILE();                                 // (catalog.js, THINGS: pile and pileAt)
  function collect(x, y, walked) {
    const f = F(), l = lyingAt(G.mapId, x, y);
    if (!l || !WORD[l.item]) return null;                        // the backpack, the mat and the crew's plants are not picked up this way
    { const g0 = ground().find(o => same(o, ISLAND.where(G.mapId, x, y))); if (g0 && g0.lock && !unlocked(g0)) { G.audio.sfx('bump'); return null; } }   // locked to someone else (the auction's lot: its winner only)
    if (f.packAt) {
      if (l.item === 'idol' && !walked) return () => say('An idol! But your backpack is not with you. You cover it with leaves again.');
      G.toast('NO BACKPACK. IT STAYS.'); return null;
    }
    if (notYours(ISLAND.where(G.mapId, x, y), l.item)) return null;
    if (!OWNED[l.item] && !SPECIAL[l.item] && packRoom() < 1) { G.toast('BACKPACK FULL'); return null; }   // nine slots (a find is not a gift: Tom, 2026-12-07); a special thing needs none (the special space, 2026-12-12)
    const here = ISLAND.where(G.mapId, x, y);
    liftAt(here);
    const g = groundTake(here) || {};
    if (g.snail || g.crab) doer(g.snail ? 'snail' : 'crab');   // a night snail or a shore crab picked up pays a doer point (Tom, 2026-12-11)
    if (l.item === 'idol') {
      if (g.crew) f.moreIdols = (f.moreIdols || 0) + 1; else { f.idol = 2; f.idolAt = null; }
      G.audio.sfx('win');
      if (g.name) keep(f, g, 'idol');                             // the crew named it and said what it does: the finder reads that
      return async () => { if (g.name) { await say('An idol!'); await parchment(g); } else await say('A hidden immunity idol.'); await say('You push it deep into your backpack.'); G.unlock('idol'); G.autosave(); };
    }
    if (l.item === 'key') {                                       // a key: into the special space, and it opens its own hiding place
      f.finds = (f.finds || []).concat([{ item: 'key', name: g.name || 'KEY', text: g.text || 'It opens one hiding place.', key: g.key || null }]); G.audio.sfx('win');
      return async () => { await say('A key!'); if (g.text) await say(g.text, { name: 'KEY' }); G.autosave(); };
    }
    if (l.item === 'note') {
      JOURNAL.add({ by: '', title: g.name || '', text: g.text || '' }); G.audio.sfx('select');   // a found note is a page of your journal (2026-12-13)
      return async () => { await say('A note. It says:'); await say(g.text || 'Nothing. It is blank.', { name: 'NOTE' }); G.autosave(); };
    }
    f[l.item] = (f[l.item] || 0) + 1; G.audio.sfx(l.item === 'advantage' ? 'win' : 'select');
    if (l.item === 'advantage' && g.name) {
      keep(f, g, 'advantage');
      return async () => { await say('An advantage!'); await parchment(g); await say('You push it deep into your backpack.'); G.autosave(); };
    }
    G.toast(WORD[l.item] + ' +1');
    return null;
  }
  G.islandStep = function () {
    if (ISLAND.step) ISLAND.step();                               // out on the big island: move on to the next room without a seam
    const P = G.player, scene = collect(P.tx, P.ty, true); if (scene) G.runScript(scene); return !!scene;
  };

  /* ---------------- finding takes effort: stand at a thing and work at it ---------------- */
  let lastKey = null, count = 0, fx = null;
  async function work(x, y, need, word, done) {
    const key = G.mapId + ':' + x + ',' + y;
    if (key !== lastKey) { lastKey = key; count = 0; }          // it has to be the same thing, three times running
    count++;
    fx = { map: G.mapId, x, y, until: G.tick + 16 };
    G.audio.sfx('bump');
    await G.wait(14);
    if (count < need) { G.toast(word + '.'.repeat(count)); return; }
    count = 0; lastKey = null;
    await done();
  }
  G.overlays.push(function drawRustle() {                         // leaves fly out of whatever is being shaken
    if (!fx || fx.map !== G.mapId || G.state.scene !== 'world' || !G.cam || G.tick >= fx.until) return;
    const k = 16 - (fx.until - G.tick), at = G.at(fx.x, fx.y), sx = at.x + 8, sy = at.y + 7;     // G.at: the right spot on the screen in either view
    G.SURVIVOR_VIEW.rustle(sx, sy, k);   // (the picture: story_art.js)
  });

  /* ---------------- the backpack: a thing in the world ---------------- */
  function inside() {
    const f = F(), l = [], idols = (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0);
    if (idols === 1) l.push('A hidden immunity idol'); else if (idols) l.push('Hidden immunity idols: ' + idols);
    if (f.advantage) l.push('Advantages: ' + f.advantage);
    (f.finds || []).forEach(n => l.push('\n' + n.name + '\n' + (n.text || '')));        // each named one, and what it does
    PILE.forEach(q => { if (f[q[0]]) l.push(q[1] + ': ' + f[q[0]]); });
    Object.keys(f.carry || {}).forEach(k => { const c = f.carry[k]; if (c.n) l.push(c.name + ': ' + c.n); });   // carried whole, by name
    /* (the journal is not shown: nobody reads it but its owner and production, 2026-12-13, 11:12 on; it was open to whoever looked in, 2026-12-11) */
    return l.length ? l.join('\n') : 'Empty, apart from sand.';
  }
  G.packInside = inside;
  const lookInside = () => G.panel('BACKPACK', inside());
  /* A BACKPACK IS LOOK ONLY (Tom, 2026-12-04: "somebody could come up to it and look in it. But they wouldn't be able to
     relocate it. Or take something out of it"). Another player's backpack, set down, lies there in everyone's game. Walk up
     and press A: everything in it is listed, an idol and an advantage too ("they can still be visible in a backpack inventory
     if someone's able to look"). There is no way to take from it or to move it: only its owner picks it up. */
  const othersPacks = () => { const k = crew.packs || {}, me = meName(); return Object.keys(k).filter(w => w !== me && k[w] && typeof k[w].x === 'number'); };
  const packOwner = here => othersPacks().find(w => same(crew.packs[w], here)) || null;
  const lookInTheirs = w => G.panel(String(w).toUpperCase() + '\'S BACKPACK', crew.packs[w].inside || 'Empty, apart from sand.');
  async function setDown() {
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    F().packAt = ISLAND.where(G.mapId, x, y);
    layAt(F().packAt, 'pack'); wear();
    G.audio.sfx('move'); G.toast('BACKPACK SET DOWN'); G.unlock('pack');
  }
  async function pickUp(x, y) {
    const i = await G.ask(['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT'], { ui: 'su1' });
    if (i === 0) { liftAt(F().packAt); F().packAt = null; wear(); G.audio.sfx('select'); G.toast('BACKPACK ON'); }
    else if (i === 1) await lookInside();
  }
  G.packMenu = async function () {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You left it out on the set.');
    const i = await G.ask(['EAT', 'LOOK INSIDE', 'SET IT DOWN'], { ui: 'su3' });
    if (i === 0) await eat(); else if (i === 1) await lookInside(); else if (i === 2) await setDown();
  };

  /* ---------------- THE BACKPACK VIEW (Tom, 2026-12-02) ----------------
     "i want pressing menu to take you to the backpack view. like looking into it. or the back of it as a background ... then
     the stuff: mat, idols, wood, schedule." MENU opens this, not a list of words. You look down into the pack: every kind of
     thing in it is one square with its picture and how many. The sleeping mat is rolled across the top, the schedule is
     the paper down the side. Move to a thing and the bottom lines say what it is and what A does. The old menu's test rows
     (view, set map, boat, sound, save, story menu) wait behind MORE until the console has its own switches (Tyler's). */
  let packView = null;
  const EDIBLE = id => { const base = id.replace(/_[co]$/, ''); return !!FOOD[base]; };
  function receive(d) {                                          // a thing given into this backpack: by the host, or by a player beside you (gifts)
      /* ANY ITEM, WHOLE (Tom, 2026-12-03: "I want all items to be able to go into the backpack ... And be taken out of the backpack. As
         a whole item"). What the game knows counts as itself; anything else (a fire pit, a fern) is carried whole, by name. */
      const f = F(); if (d.find) { (f.finds = f.finds || []).push(Object.assign({ name: d.find.name, text: d.find.text || '', item: d.find.item || 'note' }, d.find.key ? { key: d.find.key } : {}, d.find.pw ? { pw: d.find.pw } : {})); kept(f, d.find); } else if (d.item === 'idol') f.moreIdols = (f.moreIdols || 0) + 1; else if (d.item === 'note') JOURNAL.add({ by: d.from || '', text: d.text || '' }); else if (WORD[d.item]) f[d.item] = (f[d.item] || 0) + 1;   // (a given find keeps its settings and does what a pickup does, 2026-12-15)
      else { f.carry = f.carry || {}; const c = f.carry[d.item] = f.carry[d.item] || { name: d.name || d.item, n: 0 }; c.n++; }
      const w = WORD[d.item] || String(d.name || d.item).toUpperCase(); G.toast(GIVEN(d.item) + w); G.audio.sfx('select'); wire.lastSent = ''; if (G.autosave) G.autosave();
  }
  /* GIVING (Tom, 2026-12-12: "the give mechanic would be either from your hand or from your backpack, but ... the user interface would be in
     your backpack"; anything you carry, "but you wouldn't be able to give somebody your items that are locked to your backpack, for example,
     your journal, your water bottle, or your map"; the buff can't be given; the immunity necklace and idols can, not once the votes are being
     read). Stand next to someone, open the backpack, A on the thing: GIVE. It goes into the shared lists (crew.gifts) and their own game
     takes it in (giftsIn), or the host's page for a computer player (crew_bots.js). */
  const GIFT_NO = id => !id || (id === 'sword' && !G.HOSTMODE) || !!OWNED[id] || /^torch/.test(id) || /^ttorch/.test(id) || id === 'wbuff' || lugged(id) || HANDS_ONLY.indexOf(id) >= 0;
  const SECRET_GIFT = { idol: 1, advantage: 1, necklace: 1 };
  function besideMe() { if (!G.S || G.HOSTMODE || hutNow || !G.map || !G.map.world || !G.player) return []; const P = G.player, me = meName();
    return G.npcs.filter(n => n.cast && n.who && !n.host && n.who !== me && n.map === G.mapId && !n.hidden && Math.max(Math.abs(n.tx - P.tx), Math.abs(n.ty - P.ty)) === 1).map(n => n.who); }
  function giftOf(sl) { if (!sl || sl.journal || sl.wbuff || sl.map || sl.drink != null) return null;
    if (sl.give === 'find') return { item: sl.find.item || 'note', find: sl.find }; if (sl.give === 'note') return { item: 'note', note: sl.note }; if (sl.give) return { item: sl.give };
    if (sl.take && !GIFT_NO(sl.take)) return { item: sl.take }; return null; }
  async function giveFlow(g, fromHand) {
    if (juror()) { G.audio.sfx('bump'); G.toast('ON THE JURY: NOTHING GOES BACK IN'); return false; }   // (2026-12-15, 16:42)
    const who = besideMe(); if (!who.length) return false;
    if (SECRET_GIFT[g.find ? g.find.item : g.item] && G.survivorVotesRead) { G.audio.sfx('bump'); G.toast('NOT ONCE THE VOTES ARE READ'); return false; }
    let to = who[0]; if (who.length > 1) { const i = await G.ask(who.map(w => String(w).toUpperCase()).concat(['BACK'])); if (i < 0 || i >= who.length) return false; to = who[i]; }
    const f = F(), rec = { id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to, from: meName(), item: g.item, t: Date.now() };
    if (fromHand) { if (f.hand !== g.item) return false; f.hand = null; }
    else if (g.find) { const i = (f.finds || []).indexOf(g.find); if (i < 0) return false; f.finds.splice(i, 1); rec.find = { name: g.find.name, text: g.find.text || '', item: g.find.item || 'note' }; }
    else if (g.item === 'note') { const t = (f.notes || [])[g.note]; if (t === undefined) return false; f.notes.splice(g.note, 1); rec.find = { name: 'NOTE', text: t || '', item: 'note' }; }
    else if (g.item === 'idol') { if ((f.moreIdols || 0) > 0) f.moreIdols--; else if (f.idol === 2) f.idol = 0; else return false; }
    else { if (!((f[g.item] || 0) > 0)) return false; f[g.item]--; }
    (crew.gifts = crew.gifts || []).push(rec); crewSave(); wire.lastSent = ''; G.audio.sfx('select'); G.toast('GIVEN TO ' + String(to).toUpperCase()); G.autosave(); return true; }
  /* OUT OF THE GAME (Tom, 2026-12-07: "one rule for eliminating a player"; 2026-12-15, 16:34 to 16:52). Looked up from the season, not
     only sent once, so a player who was offline then is cleared when the game next opens. The host page has already cleared their
     things at camp (crew.js, outClean). Here, their own pack:
     - OFF THE ISLAND (out before the merge, Gone, or removed): everything goes. "we burn their backpack, and all its contents".
     - TO THE JURY: only the tribe's shared tools go (home, by the host page); they keep the rest, and every idol and advantage is
       EXPIRED ("to taunt them"); nothing they keep can be given to anyone still playing (giveFlow, the hand offer).
     Voted out after the merge and not yet sent to the jury or home: wait for the host's choice. */
  function outMode() { const S = crew.season; if (!S || !S.begun || G.HOSTMODE) return null; const me = meName();
    if ((S.removed || []).some(r => r.name === me)) return 'home'; const c = (S.cast || []).find(q => q.name === me); if (!c) return null;
    if (c.jury) return 'jury'; if (c.gone || (c.out && !S.merged)) return 'home'; return null; }
  function outCheck() { if (!G.S) return; const f = F(), m0 = outMode(), mode = m0 && m0 + '|' + (crew.season.begunAt || 0); if (!mode || f.outDone === mode) return;   // (per season: a new season clears it again)
    const me = meName();
    if (m0 === 'home') { PILE.forEach(q => { f[q[0]] = 0; }); Object.assign(f, { idol: 0, idolAt: null, packAt: null, matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, boxId: null, map: 0, torch: 0, torchSet: null, carry: {} }); }
    else { SHARED.concat(['snorkel']).forEach(t => { f[t] = 0; }); if (f.hand && (SHARED.includes(f.hand) || f.hand === 'snorkel' || /^torch/.test(f.hand))) f.hand = null; Object.assign(f, { packAt: null, matAt: null, torch: 0, torchSet: null }); }
    crew.ground = ground().filter(g => !(g.by === me && (OWNED[g.item] || /^torch/.test(g.item) || SECRET_GIFT[g.item] || (g.find && SECRET_GIFT[g.find.item])))); if (crew.mats) delete crew.mats[me]; if (crew.packs) delete crew.packs[me];
    f.outDone = mode; crewSave(); wire.lastSent = ''; if (G.maps) G.syncIsland(); if (G.autosave) G.autosave(); }
  const juror = () => /^jury\|/.test(F().outDone || '') && F().outDone === 'jury|' + ((crew.season && crew.season.begunAt) || 0);
  G.survivorOut = { outMode, outCheck };   // (tests)
  function giftsIn() { if (!G.S || G.HOSTMODE || !crew.gifts || !crew.gifts.length) return; const me = meName(), mine = crew.gifts.filter(q => q.to === me); if (!mine.length) return;
    crew.gifts = crew.gifts.filter(q => q.to !== me); mine.forEach(q => receive({ item: q.find ? (q.find.item || 'note') : q.item, name: q.find ? q.find.name : null, find: q.find || null })); crewSave(); }
  G.survivorGive = { besideMe, giftOf, giveFlow, giftsIn };          // (tests)
  /* GIVING FROM THE HAND, OUT IN THE WORLD (Tom, 2026-12-13, 15:58: "Yeah, that works"; 16:00: an offer nobody takes "ends if either of you
     walks away"). Something in your hand, facing a player: a tap of A offers it; it stays in your hand. They see it over your head, and a
     tap of A facing you takes it: what they held goes into their backpack, else it is set down beside them. If either of you walks away, or
     your hand changes, the offer is gone. A computer player takes it at once (as a gift always went to one, crew_bots.js). The backpack's
     GIVE stays for what cannot be held yet (an idol, an advantage, a note: the parcel, still to build). crew.offers: { id, from, to, item, at, taken } */
  const offers = () => (Array.isArray(crew.offers) ? crew.offers : (crew.offers = []));
  const npcAhead = () => { if (!G.player || !G.map) return null; const q = front(); return G.npcs.find(n => n.cast && n.who && !n.host && n.map === G.mapId && !n.hidden && n.tx === q.x && n.ty === q.y) || null; };
  const offerTo = n => offers().find(r => r.to === meName() && r.from === n.who && !r.taken) || null;
  function besideFree() { const P = G.player; for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]]) { const x = P.tx + dx, y = P.ty + dy, ch = G.map.t[y] && G.map.t[y][x];
      if (typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) && !lyingAt(G.mapId, x, y)) return { x, y }; } return null; }
  G.survivorOfferA = () => {
    if (!G.S || G.HOSTMODE) return false; const n = npcAhead(); if (!n) return false; const f = F(), me = meName();
    const o = offerTo(n);
    if (o) {                                                     // taking what they hold out
      if (f.hand) { if (!stow(true)) { const at = besideFree(); if (!at || lugged(f.hand) || NEEDS_BOX[f.hand]) { G.audio.sfx('bump'); return true; } const rec = Object.assign(ISLAND.where(G.mapId, at.x, at.y), { item: f.hand }); f.hand = null; groundAdd(rec); layAt(rec, rec.item); } }
      o.taken = Date.now(); f.hand = o.item; if (o.item === 'note') f.handNote = o.page || { by: o.from, text: '' }; lifting = { t0: G.tick }; G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave(); return true; }
    const id = f.hand; if (!id || GIFT_NO(id) || juror()) return false;
    if (SECRET_GIFT[id] && G.survivorVotesRead) { G.audio.sfx('bump'); return true; }
    if (n.cpu) { (crew.gifts = crew.gifts || []).push({ id: 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), to: n.who, from: me, item: id, t: Date.now() }); f.hand = null; G.audio.sfx('select'); crewSave(); wire.lastSent = ''; G.autosave(); return true; }   // a computer player takes it at once
    crew.offers = offers().filter(r => r.from !== me);
    const P = G.player; offers().push(Object.assign({ id: 'o' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), from: me, to: n.who, item: id, at: { map: G.mapId, x: P.tx, y: P.ty }, t: Date.now() }, id === 'note' && f.handNote ? { page: Object.assign({}, f.handNote) } : {}));
    G.audio.sfx('move'); crewSave(); return true; };
  function offerWatch() {                                          // the giver's game keeps its offer honest
    if (!G.S || G.HOSTMODE || !crew.offers || !crew.offers.length || !G.player) return; const me = meName(), f = F(), P = G.player; let ch = false;
    crew.offers = crew.offers.filter(o => { if (o.from !== me) return true;
      if (o.taken) { if (f.hand === o.item) { f.hand = null; if (o.item === 'note') f.handNote = null; wire.lastSent = ''; G.autosave(); } ch = true; return false; }
      const n = G.npcs.find(k => k.who === o.to && k.map === G.mapId && !k.hidden), near = n && Math.max(Math.abs(n.tx - P.tx), Math.abs(n.ty - P.ty)) <= 1;
      if (f.hand !== o.item || G.mapId !== o.at.map || P.tx !== o.at.x || P.ty !== o.at.y || !near) { ch = true; return false; } return true; });
    if (ch) crewSave(); }
  G.overlays.push(function offerShow() {                          // the thing held out, over the giver's head, for the one it is held out to
    if (G.tick % 10 === 0) offerWatch();
    if (G.state.scene !== 'world' || !G.S || !crew.offers || !crew.offers.length || packView || tableView || boxView) return; const me = meName();
    crew.offers.forEach(o => { if (o.to !== me || o.taken) return; const n = G.npcs.find(k => k.who === o.from && k.map === G.mapId && !k.hidden); if (!n) return; const a = G.at(n.tx, n.ty); G.SURVIVOR_VIEW.offer(Math.round(a.x), Math.round(a.y), o.item, G.tick); });   // (the picture: story_art.js)
  });
  G.survivorOffers = () => offers().map(o => Object.assign({}, o));   // (tests)
  function offerLine() { const n = npcAhead(); if (!n || G.HOSTMODE) return ''; if (offerTo(n)) return '{A} TAKE'; const f = F(); if (!f.hand || GIFT_NO(f.hand)) return '';
    return offers().some(o => o.from === meName() && o.to === n.who && !o.taken) ? 'HELD OUT' : '{A} GIVE  {A2} DROP'; }
  /* for swimming (game_swim.js): the backpack back on, and a thing that sinks to the sea floor where it is let go */
  /* FISH ON THE SPEAR GO IN FIRST (Tom, 2026-12-13, 07:03 to 07:07): as many as there is room for; the spear stays in your hand while any are
     left on it, and goes in itself only once it is bare and there is still room. */
  const spearOff = () => { const f = F(); let n = 0; while ((f.spearFish || 0) > 0 && packRoom() > 0) { f.fish = (f.fish || 0) + 1; f.spearFish--; n++; } return n; };
  G.survivorPackOn = () => { const f = F(); if (f.packAt) { liftAt(f.packAt); f.packAt = null; wear(); } spearOff(); if (f.hand && !GIFT_NO(f.hand) && !(f.hand === 'fishgear' && f.spearFish > 0) && packRoom() > 0) stow(true); wire.lastSent = ''; G.autosave(); };
  /* HOLD A2: WHAT IS IN YOUR HAND GOES INTO YOUR BACKPACK (Tom, 2026-12-13, 07:03 to 07:07). Zorro's sword goes to his hip instead (moves.js).
     A spear with fish on it: the first hold moves the fish that fit, the next packs the bare spear. With no backpack on, or no room, or a thing
     that never goes in one, nothing moves and the backpack button gives its little shake. Empty hands: the reach, as ever (moves.js). */
  G.survivorPackHand = () => { const f = F(), id = f.hand; if (!id) return false;
    const no = () => { G.audio.sfx('bump'); G.survivorPackShake = Date.now(); return false; };
    if (f.packAt) return no();
    if (id === 'fishgear' && f.spearFish > 0) { if (!spearOff()) return no(); G.audio.sfx('select'); wire.lastSent = ''; G.autosave(); return true; }
    if (GIFT_NO(id) && !OWNED[id] && id !== 'mat' && id !== 'note') return no();
    return stow(true) ? (wire.lastSent = '', true) : no(); };
  G.survivorCrewSave = () => { crewSave(); wire.lastSent = ''; };
  G.survivorSink = (item, wx, wy, more) => { (crew.seabed = crew.seabed || []).push(Object.assign({ x: wx, y: wy, item, by: meName(), t: Date.now() }, more || {})); crewSave(); wire.lastSent = ''; };
  function packSlots() {                                         // every kind of thing in the pack, in the order it is shown
    const f = F(), out = [], idols = (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0);
    if (f.packAt) return out;
    /* WHAT IS IN YOUR HANDS IS THE FIRST SQUARE (Tom, 2026-12-05, the Zelda way: "the backpack inventory system for putting an
       item back feels clunky"). The backpack opens with the cursor on it: A puts it away. A on anything else takes that out,
       and what you held goes in by itself: a swap. (This replaces 4 December's "the backpack button puts it away".) */
    /* ONE SQUARE A THING (2026-12-07): six bamboo are six squares. The hands are not in here: they are a spot of their own. */
    /* THE SPECIAL SPACE (Tom, 2026-12-12: "what if idols, advantages, and notes and things like that got their own special slots?";
       "underneath the nine squares ... a space down there ... that can fill up"; "It wouldn't look the same as the nine squares. It would be
       like an empty space where your icons start building up"; "And then you can click the icons"; no limit, "it would go down to a fourth
       row and just extend"). What the catalogue marks special (SPECIAL), and a wrapped buff, takes none of the nine: spec, and free. */
    const each = (n, sl) => { for (let i = 0; i < n; i++) out.push(sl); }, sp = id => !!SPECIAL[id];
    PILE.forEach(q => { if (f[q[0]] > 0 && EDIBLE(q[0])) each(f[q[0]], { icon: q[0], n: 1, name: WORD[q[0]] || q[1].toUpperCase(), eat: q[0], take: q[0] }); });
    PILE.forEach(q => { if (f[q[0]] > 0 && !EDIBLE(q[0]) && q[0].indexOf('canteen') !== 0) each(f[q[0]], Object.assign({ icon: q[0], n: 1, name: WORD[q[0]] || q[1].toUpperCase(), says: 'Use it out on the set.', take: q[0] }, sp(q[0]) ? { spec: true, free: true } : {})); });
    JOURNAL.written();                                             // (brings notes and pages from before into the book, once)
    /* (the journal is the side's top button now, not in the squares: 2026-12-14, 14:51) */
    each(idols, { icon: 'idol', n: 1, name: 'HIDDEN IDOL', says: juror() ? 'EXPIRED.' : 'Play it at Tribal Council.', give: 'idol', spec: sp('idol'), free: sp('idol') });
    each(f.advantage || 0, { icon: 'advantage', n: 1, name: 'ADVANTAGE', says: juror() ? 'EXPIRED.' : 'Keep it secret.', give: 'advantage', spec: sp('advantage'), free: sp('advantage') });
    (f.finds || []).forEach((n, i) => { const k = n.item === 'wbuff' ? 'wbuff' : n.item === 'idol' || n.item === 'advantage' || n.item === 'note' || n.item === 'key' ? n.item : 'note', s = k === 'wbuff' || sp(k);
      out.push(Object.assign(n.item === 'wbuff' ? { icon: 'wbuff', n: 1, name: 'WRAPPED BUFF', wbuff: true, says: 'Open it.' } : { icon: k, n: 1, name: String(n.name || 'A FIND').toUpperCase(), read: [n.name, (n.text || '') + (juror() && SECRET_GIFT[n.item] ? '\n\nEXPIRED' : pwLine(n.pw))], give: 'find', find: n }, s ? { spec: true, free: true } : {})); });
    /* (a note is a page in the journal now, never a thing in the backpack: 2026-12-13) */
    return out;
  }
  /* the backpack as the screen lays it out: the squares (at least nine, three to a row), then the special space after them, three to a row */
  function packLayout() { const all = packSlots(), sq = all.filter(q => !q.spec), spec = all.filter(q => q.spec), n = Math.max(PACK.slots, Math.ceil(sq.length / PV.cols) * PV.cols), out = sq.slice();
    while (out.length < n) out.push(null); const res = spec.length ? out.concat(spec, new Array((PV.cols - spec.length % PV.cols) % PV.cols).fill(null)) : out; res.gridN = n; return res; }
  /* THE POCKETS (Tom, 2026-12-07, 08:45: "like how backpacks have a little water bottle spot"; "I want the map in its own pocket above
     the canteen"). The map and the canteen do not take one of the nine squares: each has a pocket of its own, under the hand. */
  const pockets = () => { const f = F(); return [f.map > 0 ? { icon: 'map', n: 1, name: 'MAP', map: true, take: 'map' } : null,
    (f.canteen_f || 0) + (f.canteen || 0) > 0 ? { icon: f.canteen_f ? 'canteen_f' : 'canteen', n: 1, name: f.canteen_f ? 'CANTEEN, FULL' : 'CANTEEN, EMPTY', drink: !!f.canteen_f, take: f.canteen_f ? 'canteen_f' : 'canteen' } : null]; };
  const PV = { gx: 4, gy: 17, cw: 31, ch: 27, cols: 3, rows: 3, sx: 131, sw: 27, sh: 18, hx: 98, palette: true };
  G.survivorPackLook = PV;                                       // (tests and pictures: the palette switch)                // the grid, and where the side strip starts
  const SP = 20.3;                                              // the side buttons: four, this far apart (the height of the grid between them)
  const SIDE = [['journal', 'JOURNAL', 'Yours to write in.', 'OPEN'],   // the journal takes the paper's place; the schedule is inside it (2026-12-14, 14:51)
                ['build', 'BUILD', 'Furniture for camp.', 'OPEN'], ['down', 'SET PACK DOWN', 'Leave it on the ground.', 'SET DOWN'], ['more', 'EDIT', 'Sound and buttons.', 'OPEN']];
  function pvAt(q) {                                             // what the cursor is on: { kind, slot? , side? }
    if (q.at === 'mat') return { kind: 'mat' };
    if (q.at === 'side') return { kind: 'side', side: SIDE[q.s] };
    if (q.at === 'hand') return { kind: 'hand' };
    if (q.at === 'pocket') return { kind: 'slot', pocket: q.k, slot: pockets()[q.k] || null };
    return { kind: 'slot', slot: q.slots[q.top * PV.cols + q.r * PV.cols + q.c] || null };
  }
  async function pvDo(q) {                                       // A on whatever the cursor is on. true: shut the view
    const w = pvAt(q), f = F();
    if (w.kind === 'mat') { await G.matMenu(); return true; }
    if (w.kind === 'side') {
      if (w.side[0] === 'journal') {                              // READ ONLY WITH YOUR PACK (Tom, 2026-12-14, 15:30: "You have to go back to your pack to read it")
        const pa = f.packAt; if (pa && !(pa.map === G.mapId && Math.abs(pa.x - G.player.tx) + Math.abs(pa.y - G.player.ty) <= 1)) { G.audio.sfx('bump'); G.toast('YOUR PACK IS NOT ON YOU'); return false; }
        await JOURNAL.open(); return false; }
      if (hutNow && (w.side[0] === 'build' || w.side[0] === 'down')) { G.audio.sfx('bump'); G.toast('NOT IN HERE'); return false; }   // in the hut's room there is nothing to build, and a backpack stays on (Tom, 2026-12-11: "there's really no reason to put your bag down")
      if (w.side[0] === 'build') { q.then = 'build'; return true; }                           // the pack shuts, then the list and the marker
      if (w.side[0] === 'down') { if (f.packAt) { await say('Your backpack is not with you. You left it out on the set.'); return false; } await setDown(); return true; }
      /* THE PAINTBRUSH (Tom, 2026-12-07: "that's where we're gonna put the editor for your character. And for your torch"; of the old game
         menu: "a lot of that is just development stuff that won't be needed"). It holds what a player needs: sound, the buttons, a clean
         start. The character and torch editors come here when they are built. The old menu shows only on the host's own game or with
         ?dev=1 in the address. */
      { const dev = G.HOSTMODE || /[?&]dev=1\b/.test(location.search), opts = ['SOUND ' + (G.audio.isMuted() ? 'OFF' : 'ON'), 'ARRANGE BUTTONS', 'RESET THIS GAME'].concat(dev ? ['GAME MENU'] : [], ['BACK']), i = await G.ask(opts), o = opts[i];
        if (o && o.indexOf('SOUND') === 0) { G.audio.setMuted(!G.audio.isMuted()); G.audio.init(); return false; }
        if (o === 'ARRANGE BUTTONS' && G.pad && G.pad.arrange) { G.pad.arrange(true); return true; }
        if (o === 'RESET THIS GAME') { await G.resetMine(); return true; }
        if (o === 'GAME MENU') { await oldMenu(); return true; } return false; }
    }
    if (w.kind === 'hand' && f.hand && !GIFT_NO(f.hand) && besideMe().length) { const i = await G.ask(['PUT AWAY', 'GIVE', 'BACK']); if (i === 1) return await giveFlow({ item: f.hand }, true); if (i !== 0) return false; }   // someone beside you: GIVE (2026-12-12)
    if (w.kind === 'hand') { if (f.hand && stow()) G.audio.sfx('move'); return false; }      // the hands: A puts it away, if a slot is free
    const sl = w.slot; if (!sl) return false;
    { const g = w.pocket == null ? giftOf(sl) : null; if (g && besideMe().length) { const i = await G.ask([sl.take ? 'TAKE OUT' : sl.read ? 'READ' : 'LOOK', 'GIVE', 'BACK']); if (i === 1) return await giveFlow(g, false); if (i !== 0) return false; } }   // someone beside you: GIVE
    if (sl.map) { const i = await G.ask(['OPEN', 'TAKE OUT', 'BACK']); if (i === 0) { q.then = 'map'; return true; } if (i !== 1) return false; }
    else if (sl.drink != null) { const i = await G.ask([sl.drink ? 'DRINK' : 'EMPTY', 'TAKE OUT', 'BACK']); if (i === 0) { if (sl.drink) drink(); else await say('Empty. A well fills it.'); return false; } if (i !== 1) return false; }
    if (sl.take === 'snorkel') { const i = await G.ask(['TAKE OFF', 'BACK']); if (i !== 0) return false; }   // a snorkel in the backpack is worn: off, it is in your hands (put it away and it is on again)
    if (sl.take) { if (f[sl.take] > 0) { f[sl.take]--; if (!G.survivorHands.toHand(sl.take)) f[sl.take]++; } return true; }   // into your hands (HANDS, below): the view shuts so you can use it
    /* A WRAPPED BUFF (Tom, 2026-12-03 and 2026-12-11: "they get to see their character unwrap ... a buff"; the colour is a secret until then).
       A on it in the backpack opens it: it is gone from the backpack, the host's page is told, and it sends this player's new look. */
    if (sl.wbuff) { const f = F(), i = (f.finds || []).findIndex(n => n.item === 'wbuff'); if (i >= 0) f.finds.splice(i, 1); G.audio.sfx('win');
      if (chan) chan.postMessage({ t: 'play', what: 'buff', who: meName() }); wire.lastSent = ''; G.autosave(); G.toast('YOUR NEW BUFF'); return true; }
    if (sl.journal) { await JOURNAL.open(); return false; }
    if (sl.read) { await G.panel(String(sl.read[0]).toUpperCase(), sl.read[1]); return false; }
    await say(sl.says); return false;
  }
  const oldMenu = () => G.packOldMenu();                     // the engine's own list of words (story_hooks.js keeps it)
  async function openPack() {
    const q = packView = { at: 'grid', r: 0, c: 0, s: 0, top: 0, slots: packLayout(), t: 0, tap: null };
    if (F().packAt) { q.at = 'side'; q.s = 0; } else if (F().hand) q.at = 'hand';   // it opens on what you hold: A puts it away
    G.input.clear(); G.audio.sfx('select');
    try {
      while (true) {
        await G.frame(); q.t++; q.slots = packLayout();
        const maxTop = Math.max(0, Math.ceil(q.slots.length / PV.cols) - PV.rows); q.top = Math.min(q.top, maxTop);
        let b = G.input.pop();
        if (q.tap) { const tp = q.tap; q.tap = null; const same = tp.at === q.at && (tp.at === 'mat' || tp.at === 'hand' || (tp.at === 'pocket' ? tp.k === q.k : false) || (tp.at === 'side' ? tp.s === q.s : tp.r === q.r && tp.c === q.c)); if (tp.at === 'shut') b = 'b'; else { q.at = tp.at; if (tp.at === 'side') q.s = tp.s; if (tp.at === 'pocket') q.k = tp.k; if (tp.at === 'grid') { q.r = tp.r; q.c = tp.c; } if (same) b = 'a'; else G.audio.sfx('move'); } }
        if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'a') { G.audio.sfx('select'); if (await pvDo(q)) break; G.input.clear(); continue; }
        const was = q.at + q.r + q.c + q.s + q.top + (q.k || 0);
        if (q.at === 'mat') { if (b === 'down') q.at = F().packAt ? 'side' : 'grid'; }
        else if (q.at === 'side') { if (b === 'up') { if (q.s > 0) q.s--; else if (hasMat()) q.at = 'mat'; } else if (b === 'down') q.s = Math.min(SIDE.length - 1, q.s + 1); else if (b === 'left' && !F().packAt) { if (q.s === 0) q.at = 'hand'; else { q.at = 'pocket'; q.k = q.s < 3 ? 0 : 1; } } }
        else if (q.at === 'hand') { if (b === 'up') { if (hasMat()) q.at = 'mat'; } else if (b === 'right') { q.at = 'side'; q.s = 0; } else if (b === 'down') { q.at = 'pocket'; q.k = 0; } else if (b === 'left') { q.at = 'grid'; q.c = PV.cols - 1; q.r = 0; } }
        else if (q.at === 'pocket') { if (b === 'up') { if (q.k) q.k = 0; else q.at = 'hand'; } else if (b === 'down') q.k = 1; else if (b === 'right') { q.at = 'side'; q.s = q.k ? 3 : 1; } else if (b === 'left') { q.at = 'grid'; q.c = PV.cols - 1; q.r = q.k + 1; } }
        else { if (b === 'left') q.c = Math.max(0, q.c - 1); else if (b === 'right') { if (q.c < PV.cols - 1) q.c++; else if (q.r === 0) q.at = 'hand'; else { q.at = 'pocket'; q.k = Math.min(1, q.r - 1); } }
          else if (b === 'up') { if (q.r > 0) q.r--; else if (q.top > 0) q.top--; else if (hasMat()) q.at = 'mat'; } else if (b === 'down') { if (q.r < PV.rows - 1) q.r++; else if (q.top < maxTop) q.top++; } }
        if (was !== q.at + q.r + q.c + q.s + q.top + (q.k || 0)) G.audio.sfx('move');
      }
    } finally { packView = null; G.input.clear(); }
    if (q.then === 'build') await buildFlow();
    if (q.then === 'map') await openMap();
  }
  G.openPack = openPack;
  G.survivorPackSlots = packSlots; G.survivorPackRoom = packRoom;   // (tests)
  addEventListener('pointerdown', e => {                          // a tap picks a thing; a second tap on it is A; a tap on the bottom lines shuts the pack
    const q = packView; if (!q || e.target !== G.cv || G.dlg || G.listUI) return; e.stopPropagation(); e.preventDefault();
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (y < 15) { if (hasMat()) q.tap = { at: 'mat' }; }
    else if (y >= 104) q.tap = { at: 'shut' };
    else if (x >= PV.sx) q.tap = { at: 'side', s: Math.max(0, Math.min(SIDE.length - 1, Math.floor((y - PV.gy) / SP))) };
    else if (x >= PV.hx - 2 && !F().packAt) { const row = Math.max(0, Math.min(2, Math.floor((y - PV.gy) / PV.ch))); q.tap = row ? { at: 'pocket', k: row - 1 } : { at: 'hand' }; }
    else if (!F().packAt) q.tap = { at: 'grid', c: Math.max(0, Math.min(PV.cols - 1, Math.floor((x - PV.gx) / PV.cw))), r: Math.max(0, Math.min(PV.rows - 1, Math.floor((y - PV.gy) / PV.ch))) };
  }, true);
  /* THE BACKPACK VIEW. The rules here say what is so: where the mark is, what is in each square, and the three lines at the foot (what it
     is, what it does, what A does). story_art.js draws it (G.SURVIVOR_VIEW.pack). */
  G.overlays.push(function drawPack() {
    const q = packView; if (!q) return; const f = F(), gone = !!f.packAt;
    /* the bottom lines: what it is, and what A does */
    const w = pvAt(q); let name = '', line = '', act = '';
    const handName = () => WORD[f.hand] || (BOXES[f.hand] || {}).name || (G.items[f.hand] || {}).name || 'THING';
    if (gone && w.kind === 'slot') { name = 'NOT WITH YOU'; line = 'You left it on the set.'; }
    else if (w.kind === 'mat') { name = 'SLEEPING MAT'; line = f.matAt && !(f.mat2 > 0) ? 'It is laid out. Move it?' : 'Lay it on clear ground.'; act = 'A ' + (f.matAt && !(f.mat2 > 0) ? 'MOVE' : 'LAY'); }
    else if (w.kind === 'side') { name = w.side[1]; line = w.side[0] === 'down' && gone ? 'It is not with you.' : w.side[2]; act = 'A ' + w.side[3]; }
    else if (w.slot && w.slot.drink != null) { name = w.slot.name; line = 'Thirst: ' + THIRST_NAME[thirstLvl()].toLowerCase() + '.'; act = 'A USE'; }
    else if (w.slot && w.slot.map) { name = 'MAP'; act = 'A USE'; }
    else if (w.kind === 'hand') { name = f.hand ? 'IN HAND: ' + handName() : 'EMPTY HANDS'; const big = BOXES[f.hand] || HANDS_ONLY.indexOf(f.hand) >= 0; line = !f.hand ? '' : big ? 'Carried by hand.' : ''; act = f.hand && !big ? 'A PUT AWAY' : ''; }
    else if (w.slot) { const sl = w.slot; name = sl.name; if (sl.eat) { const base = sl.eat.replace(/_[cod]$/, ''), d = FOOD[base], lvl = /_c$/.test(sl.eat) ? d.cooked : /_d$/.test(sl.eat) ? d.dried : /_o$/.test(sl.eat) ? d.raw : d.open ? -1 : d.raw; line = lvl === -1 ? 'Shut. Crack it on a rock.' : !lvl ? 'Cook it first.' : 'Eat it: belly ' + STEP_NAME[lvl].toLowerCase() + '.'; act = 'A TAKE OUT'; } else if (sl.journal) { line = 'Yours to write in.'; act = 'A OPEN'; } else { line = sl.read ? 'Something is written.' : sl.says; act = sl.read ? 'A READ' : sl.take ? 'A TAKE OUT' : ''; } }
    else { const any = q.slots.some(Boolean); name = any ? 'EMPTY' : 'EMPTY BACKPACK'; line = any ? '' : 'Apart from sand.'; }
    cueIs(act, 'CLOSE');
    G.SURVIVOR_VIEW.pack({ at: q.at, r: q.r, c: q.c, k: q.k, s: q.s, top: q.top, slots: q.slots, gridN: q.slots.gridN || PACK.slots, gone, mat: hasMat(), hand: f.hand, pockets: pockets(), PV, SIDE, SP, name, line, act });
  });

  /* A PAGE TORN OUT OF THE JOURNAL (Tom, 2026-12-13, 16:17: "Lock it in"): into your hand as a note, a wrapped parcel. What you held goes into the
     backpack (a note: back into the journal), or beside you if there is no room. false: nothing could be done (the page stays). */
  function tearOut(p) { const f = F();
    if (f.hand && !stow(true)) { const at = besideFree(); if (!at || lugged(f.hand) || NEEDS_BOX[f.hand]) { G.audio.sfx('bump'); return false; } const rec = Object.assign(ISLAND.where(G.mapId, at.x, at.y), { item: f.hand }); f.hand = null; groundAdd(rec); layAt(rec, rec.item); }
    f.hand = 'note'; f.handNote = { by: p.by || '', t: p.t || Date.now(), title: p.title || '', text: p.text || '' }; lifting = { t0: G.tick }; wire.lastSent = ''; G.autosave(); return true; }
  /* A NOTE LYING THERE: A reads it, anyone (16:18); A2 takes it, its owner only; one nobody owns (a host's, hidden) goes to whoever finds it
     (2026-12-13, 11:12 on; 18:51, "Both are good"). It shows as a wrapped parcel (story_art.js, note). */
  const noteAhead = () => { if (!G.player || !G.map) return null; const q = front(), w = ISLAND.where(G.mapId, q.x, q.y); return ground().find(o => same(o, w) && o.item === 'note' && o.page) || null; };
  G.survivorNoteA = () => { const g = noteAhead(); if (!g) return false; G.runScript(() => JOURNAL.read(g.page)); return true; };
  G.survivorNoteGrab = () => { const g = noteAhead(); if (!g || F().hand) return false; if (g.owner && g.owner !== meName()) { G.audio.sfx('bump'); return true; }
    const w = { map: g.map, x: g.x, y: g.y }; groundTake(w); liftAt(w); F().hand = 'note'; F().handNote = Object.assign({}, g.page); lifting = { t0: G.tick }; G.audio.sfx('select'); wire.lastSent = ''; G.autosave(); return true; };
  G.survivorNoteLine = () => { const g = noteAhead(); if (!g) return ''; return !F().hand && (!g.owner || g.owner === meName()) ? '{A} READ  {A2} TAKE' : '{A} READ'; };
  const JOURNAL = window.SURVIVOR_G_JOURNAL(GAME);
  const HAMMOCK = window.SURVIVOR_G_HAMMOCK(GAME);
  /* CARRIED BY TWO (game_pair.js, loaded before this file; it runs here) */
  const PAIR = window.SURVIVOR_G_PAIR(GAME);
  G.survivorPairGrab = () => PAIR.letGo() || PAIR.grab(); G.survivorPairAdopt = PAIR.adopt; G.survivorPairSetDown = PAIR.setDown; G.survivorPairStuck = PAIR.stuck;
  /* FIRE-MAKING (game_firemake.js). A RACE: once the host has pressed GO (crew.fireRace) and you are one of the two, the screen opens by itself;
     your flame goes to the host's page as it climbs, your rival's comes back from it. PRACTICE: A at the practice zone (the fire kit the host
     set down at camp), alone, with a timer. */
  const FIREMAKE = window.SURVIVOR_G_FIREMAKE(GAME); let fireRacing = false;
  let fireSince = 0;
  function fireWatch() { if (!G.S || !crew.fireRace) return; const R = crew.fireRace, me = meName();
    /* A RACE CUT SHORT (Tom, 2026-12-14, 08:25: "it didn't take me to the game. It just took me back onto the map where my player was"): the
       host's own game was still being stepped in when the race opened, and being set down on the map ended its screen without a word. A
       race screen keeps the game busy; once it is not, and the race is still on, it opens again. */
    if (fireRacing && !G.busy && Date.now() - fireSince > 1500) fireRacing = false;
    if (fireRacing || !R || !R.on || R.won || !(R.who || []).includes(me) || G.state.scene !== 'world') return;
    fireRacing = true; fireSince = Date.now(); const rv = R.who.find(n => n !== me);
    G.runScript(async () => { try { await FIREMAKE.play({ rivalOf: () => ({ name: rv, flame: ((crew.fireRace || {}).flames || {})[rv] || 0 }), report: (flame, done) => { if (chan) chan.postMessage({ t: 'fire', me, flame, done }); }, stop: () => { const Q = crew.fireRace; return !Q || !Q.on || (!!Q.won && Q.won !== me); } }); } finally { fireRacing = false; } }); }
  async function firePractice() { const r = await FIREMAKE.play({ practice: true }); if (r && r.done) G.toast('YOUR FIRE: ' + Math.floor(r.secs / 60) + ':' + String(r.secs % 60).padStart(2, '0')); }
  /* THE AUCTION, IN A PLAYER'S GAME (Tom, 2026-12-13): while a lot is open and you are one of the bidders, A bids: a tap 20 more, a hold all your
     money. The host's page keeps the count (crew.js auctionBid); this only asks. What is on the table, its price and who leads show over the screen. */
  const auctionMe = () => { const A = crew.auction; return A && !A.over && A.lot && (A.who || []).includes(meName()) ? A : null; };
  G.survivorBidding = () => { const A = auctionMe(); return !!(A && A.lot.open && !G.busy); };
  G.survivorBid = all => { const A = auctionMe(); if (!A || !A.lot.open) return; const have = (A.money || {})[meName()] || 0, want = all ? have : A.lot.price + CAT.TUNE.auction.step;
    if (want <= A.lot.price || want > have || (A.lot.lead === meName() && !all)) { G.audio.sfx('bump'); return; }
    if (chan) chan.postMessage({ t: 'bid', me: meName(), all: !!all }); G.audio.sfx('select'); };
  G.overlays.push(function fireTick() { fireWatch(); });
  addEventListener('load', () => G.overlays.push(function drawFireMake() { const v = G.survivorFireMake && G.survivorFireMake(); if (v && G.SURVIVOR_VIEW && G.SURVIVOR_VIEW.fireMake) G.SURVIVOR_VIEW.fireMake(v); }));   // over everything (the picture: story_art.js)
  G.overlays.push(function drawAuction() { if (G.state.scene !== 'world' || !G.SURVIVOR_VIEW || !G.SURVIVOR_VIEW.auction) return; const A = auctionMe(); if (!A) return;
    G.SURVIVOR_VIEW.auction({ item: A.lot.item, platter: A.lot.platter, price: A.lot.price, lead: A.lot.lead, open: A.lot.open, mine: (A.money || {})[meName()] || 0, me: meName() }); });   // (the picture: story_art.js)
  G.survivorFireZones = () => { const w = G.map && G.map.world; return w ? ground().filter(g => g.item === 'firekit' && g.map === 'world').map(g => ({ x: g.x - w.x0, y: g.y - w.y0 })) : []; };   // where a fire-making practice zone stands (the picture: story_art.js)
  G.survivorTarpTiles = () => { const out = []; crew.things.forEach(c => { if (c.kind !== 'shelter' || !(bedRoot(c).wear || {}).tarp) return; const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (r) out.push({ x: r[1], y: r[2] }); }); return out; };   // where a tarp lies over a roof (the picture: story_art.js)                // (game_hammock.js: hanging it, a pillow on it)   // (game_journal.js, loaded before this file; it runs here)
  G.survivorJournal = JOURNAL;                                   // (tests)
  const { GAMEDAY, K, BELLY, FOOD, STEP_NAME, stepOf, belly, eat, THIRST, THIRST_NAME, thirst, thirstLvl, drink, wellUse, NIGHT } = window.SURVIVOR_G_BODY(GAME);   // (game_body.js, loaded before this file; it runs here)
  const { FIRE, potOn, lvlAt, stickNow, sticksLeft, woodTree, sticksTook, fireUse } = window.SURVIVOR_G_FIRE(GAME);   // (game_fire.js, loaded before this file; it runs here)
  /* ---------------- the sleeping mat: where you wake ---------------- */
  /* Every player has a mat. You lay it where you like in camp, and when you come back to the game you wake on it.
     (With more players, it is where your character appears when you join.) */
  /* MATS CHANGE HANDS (Tom, 3 December and 2026-12-11, 09:02 to 09:06: "a mat and a pillow could be stolen"; a stolen mat is the thief's to sleep
     on, "Of course"; "they could have a mat on the ground, and then they can put one in their backpack"; "They can't have 2 mats in their
     backpack because there's only 1 mat slot"). A at any laid mat: PICK IT UP. It goes into the mat's place if that is empty. Whose it was:
     mine (matAt), another player's (crew.mats: they are told, crew.matGone), or one left loose (the ground list). f.mat2: a mat carried
     while my own is still laid somewhere. NOT BUILT: a second mat carried in the hands. */
  const matCarried = () => { const f = F(); return ((f.mat || 0) > 0 && !f.matAt) || (f.mat2 || 0) > 0; };
  const matWhose = here => { const f = F(), me = meName(); if (f.matAt && same(f.matAt, here)) return { mine: true }; const w = Object.keys(crew.mats || {}).find(q => q !== me && crew.mats[q] && same(crew.mats[q], here)); if (w) return { owner: w }; return ground().some(o => same(o, here) && o.item === 'mat') ? { loose: true } : null; };
  /* A PILLOW WORKS ONLY LAID ON A MAT (Tom, 2026-12-11, 15:53 to 15:55: "the pillow only works when it's laid on the mat"; "still have them be
     separate items"; "you would be able to grab a pillow off a mat without picking up the mat"; "it would go right into your hand"; "Yep, this
     is how it should work"). Nothing is attached: a pillow set down on a laid mat lies there as its own thing (crew.pillowOn, by whose mat it
     is, or by the square for a loose mat), and a mat with a pillow lying on it is a pillowed mat. {A} at such a mat takes the pillow, into the
     hands; {A} again takes the mat. One pillow a mat. In a backpack a pillow does nothing. */
  const PILLOWS = { pillow: 1, wpillow: 1 }, pillows = () => crew.pillowOn || (crew.pillowOn = {});
  const matKey = (here, who) => who.mine ? meName() : who.owner ? who.owner : 'g:' + here.map + ',' + here.x + ',' + here.y;
  const pillowAt = here => { const who = matWhose(here); if (!who) return null; const key = matKey(here, who), rec = pillows()[key]; return rec ? { key, rec } : null; };
  function pillowLay(key, at, id) { if (pillows()[key]) return false; pillows()[key] = { item: id, map: at.map, x: at.x, y: at.y }; F().hand = null; G.audio.sfx('bump'); crewSave(); wire.lastSent = ''; G.autosave(); return true; }
  function pillowGrab(key) { const rec = pillows()[key]; if (!rec) return false; if (!toHand(rec.item)) { G.audio.sfx('bump'); G.toast('YOUR HANDS ARE FULL'); return false; } delete pillows()[key]; crewSave(); wire.lastSent = ''; G.autosave(); return true; }
  G.survivorPillows = () => pillows();                                // (tests)
  G.overlays.push(function pillowsOnMats() {                        // drawn over the mat they lie on (not inside a hut: that is the inside view's)
    if (!G.S || G.state.scene !== 'world' || !G.map || !G.map.world || !G.at || G.survivorInsideNow) return; const w = G.map.world, P = G.player, mx = w.x0 + P.tx, my = w.y0 + P.ty, PO = crew.pillowOn || {};
    Object.keys(PO).forEach(k => { const q = PO[k]; if (!q || q.map !== 'world' || Math.abs(q.x - mx) > 7 || Math.abs(q.y - my) > 6 || G.survivorInHut(q.x, q.y)) return; G.SURVIVOR_VIEW.pillowOn(G.at(q.x - w.x0, q.y - w.y0), q.item); });
  });
  function matTake(here, who) {                                  // true if it is in my mat's place now
    const f = F();
    /* A SECOND MAT GOES IN THE HANDS (Tom, 2026-12-11, 09:06: "they can't have 2 mats in their backpack because there's only 1 mat slot. Or in a
       player's hand because they pick it up"). With the mat's place taken, a mat picked up is carried by hand like anything else: {A2} puts it
       down, loose, anyone's. With the hands full too, it stays where it lies. */
    if (matCarried()) { if (f.hand) { G.audio.sfx('bump'); G.toast('YOUR HANDS ARE FULL'); return false; }
      if (who.mine) { ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); }); f.matAt = null; f.mat = 1; f.mat2 = 0; }   // my own laid one, with a spare carried: the spare was in the mat's place, so it stays there and this one is in my hands
      else { if (who.owner) { delete crew.mats[who.owner]; (crew.matGone = crew.matGone || {})[who.owner] = Date.now(); } else groundTake(here); if (!bedAt(here)) liftAt(here); }
      f.hand = 'mat'; G.audio.sfx('select'); G.toast('SLEEPING MAT'); bedsRelay(); tellMine(); crewSave(); wire.lastSent = ''; G.autosave(); return true; }
    if (who.mine) { ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); }); f.matAt = null; f.mat = 1; }
    else { if (who.owner) { delete crew.mats[who.owner]; (crew.matGone = crew.matGone || {})[who.owner] = Date.now(); } else groundTake(here);
      if (!bedAt(here)) liftAt(here); if (f.matAt) f.mat2 = 1; else f.mat = 1; }
    G.audio.sfx('select'); G.toast('SLEEPING MAT'); bedsRelay(); tellMine(); crewSave(); wire.lastSent = ''; G.autosave(); return true; }
  async function matPick(here) { const who = matWhose(here); if (!who) return; if (who.mine) { const i = await G.ask(['PICK IT UP', 'BACK']); if (i !== 0) return; } matTake(here, who); }   // (your own asks first: it is where you sleep; another's or a loose one is one press, like anything lying there)
  /* my laid mat was taken while I was away or looking elsewhere: it is gone (a spare I carry is my mat now) */
  function matGone() { const f = G.S ? F() : null, me = G.S ? meName() : null; if (!f || !crew.matGone || !crew.matGone[me]) return; delete crew.matGone[me];
    if (f.matAt) { ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); }); f.matAt = null; f.mat = (f.mat2 || 0) > 0 ? 1 : 0; f.mat2 = 0; }
    bedsRelay(); crewSave(); wire.lastSent = ''; if (G.autosave) G.autosave(); }
  G.survivorMatGone = matGone;
  G.matMenu = async function () {
    const f = F();
    const spare = (f.mat2 || 0) > 0;                               // a mat carried while my own is laid: laying it leaves the old one lying, anyone's
    const i = await G.ask([f.matAt && !spare ? 'MOVE IT HERE' : 'LAY IT HERE', 'WHAT IS IT FOR?', 'BACK'], { ui: 'su3' });
    if (i === 1) { await say('Your sleeping mat. Lay it on clear ground.'); await say('When you come back to the game, you wake on it.'); return; }
    if (i !== 0) return;
    if (hutNow && hutNow.S) { hutLay(hutNow.r, hutNow.S); return; }   // in the hut's room: on the floor in front of you, the way you face
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const bed = crewAt(G.mapId, x, y), onBed = isBed(bed);                                    // on the shelter's platform: one mat a tile, first come, first served (Tom, 2026-12-10)
    if (onBed && isHut(bed)) { const r0 = bedRoot(bed); if (!hutMats(r0).includes(meName()) && hutMats(r0).length >= HUTD.beds) return say('The hut is full.'); }   // a hut: many mats, up to its beds
    else if (onBed && matOn(bed) && !(f.matAt && same(f.matAt, bed))) return say('A mat is there already.');
    const clear = onBed || (typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y));
    if (!clear) return say('No room there. Face a clear spot and try again.');
    if (f.matAt && spare) { if (!bedAt(f.matAt)) groundAdd({ map: f.matAt.map, x: f.matAt.x, y: f.matAt.y, item: 'mat' }); f.mat2 = 0; }   // the one I had laid stays where it is, loose
    else if (f.matAt) ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); });
    f.matAt = ISLAND.where(G.mapId, x, y); if (!onBed) layAt(f.matAt, 'mat'); bedsRelay(); tellMine();
    G.audio.sfx('move'); G.toast('MAT LAID. YOU WAKE HERE.'); G.unlock('mat'); G.autosave();
  };

  /* the palms' numbers, to be turned: coconuts at first, how many more grow back, and after how many minutes */
  const PALM = CAT.VIEWS.PALM();                                 // coconuts on a palm, and the wait for one to come back (game days: the one regrowth rule)
  G.SURVIVOR_PALM = PALM;
  const palms = () => crew.palms || (crew.palms = {});
  let palmDo = { k: null, what: null };
  const palmKey = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.x + ',' + at.y; };
  /* BAMBOO RUNS OUT AND GROWS BACK (Tom, 2026-12-03: stands of 12 that grow one back every 2 hours; 2026-12-06, from his own run: "I
     was able to kick bamboo and get endless bamboo from one bush ... I got 30 from one"; "we lowered our frond math, so maybe we need
     to lower our bamboo math"; 2026-12-07, by voice: looser than Claude's one-every-4-hours, "I definitely want people to enjoy
     making stuff"; "I just want to make sure that fronds and bamboo are balanced"; to "5 stands of 6 near each camp, one stalk back
     every 2 hours": "Yeah, let's do that."). A stand holds 6 canes, one backpack load. Kept with the crew's list like the palms,
     so a tribe shares its stands: [canes cut, when the next one started growing]. The five-a-camp is in world.js (SPAWN: 20 to 50 from the beach). */
  const DAY_MS = 86400000 * K; G.SURVIVOR_DAY_MS = DAY_MS;                                       // the length of a day for everything that grows back (one place: a game day will be set here)
  const BAMBOO = CAT.VIEWS.BAMBOO();   // canes in a whole stand; hours for one to grow back
  G.SURVIVOR_BAMBOO = BAMBOO;
  const stands = () => crew.bamboo || (crew.bamboo = {});
  function standNow(k, now) {
    const q = (stands()[k] || [0, 0]).slice();
    const r = CAT.grow(q[0], q[1], BAMBOO.each, BAMBOO.gaps, now, DAY_MS); q[0] = r[0]; q[1] = r[1];   // (the one regrowth rule: catalog.js, grow)
    return q;
  }
  const canesLeft = q => BAMBOO.each - q[0];
  G.survivorStand = (x, y) => canesLeft(standNow(x + ',' + y, Date.now()));   // tools and tests
  const DEAD = { P: 'Px', Pg: 'Pgx' };
  /* FRONDS, AND WHAT KILLS A PALM (Tom, 2026-12-06, by voice). "One kind of frond only, no brown." "So three fronds per bush." "Let's add
     regrowing on living palms. One frond a day." "if you strip a palm of all its fronds, it will die. So you always have to at least
     leave one on it to keep it alive." "A dead palm would never give coconuts." And of its coconuts: "let's just make it so that it
     doesn't die": a palm out of coconuts lives on and keeps its fronds (it was "dead for good" after its third). Coconuts do not
     grow back past the three ("Yes. Keep it that way"). Fronds are cut with the machete (3 December).
     A palm in the crew's list: [coconuts taken, when, fronds cut, when the next one started growing, 1 if it is dead].
     SINCE 2026-12-08 (Tom, by voice): the palm rests instead of dying. Stripped, it stands bare and gives nothing until a frond is back
     (the long wait from bare), then it is a palm again. Its coconut comes back too. The 1 is only for a season begun before that. */
  const FROND = CAT.VIEWS.FROND();   // fronds on a whole palm; hours for one to grow back (Tom, 2026-12-07: "For now, yes. One palm every two days"; it was one a day)
  G.SURVIVOR_FROND = FROND;
  function palmNow(k, now) {                                     // the palm as it stands now, its fronds grown back as far as they have
    const q = (palms()[k] || [0, 0]).slice(); q[2] = q[2] || 0; q[3] = q[3] || 0; q[4] = q[4] || 0;
    { const r = CAT.grow(q[0], q[1], PALM.each, palmGaps(k), now, DAY_MS); q[0] = r[0]; q[1] = r[1]; }   // its coconuts come back too (Tom, 2026-12-08: one system for every plant)
    if (!q[4]) { const r = CAT.grow(q[2], q[3], FROND.each, FROND.gaps, now, DAY_MS); q[2] = r[0]; q[3] = r[1]; }
    return q;
  }
  const frondsLeft = q => q[4] ? 0 : FROND.each - q[2];
  /* SCREW PINE LEAVES (Tom, 2026-12-08, by voice: "we can actually ease up our economy on [fronds] a little bit. And use screw
     pines"; the mat and the woven pillow are made of them; baskets, the trail torch and the shelter's roof stay fronds). A camp
     has its screw pines (catalog.js, RESOURCES.pine: 20 since 2026-12-08). Three leaves a pine, back on the palm's curve; a pine cut bare
     does not die. THE NUMBERS ARE CLAUDE'S. A pine in the crew's list: [leaves cut, when the next one started growing]. */
  const LEAF = CAT.VIEWS.LEAF();
  G.SURVIVOR_LEAF = LEAF;
  const pines = () => crew.pines || (crew.pines = {});
  const STONE = CAT.VIEWS.STONE(), stones = () => crew.stones || (crew.stones = {});
  const stoneNow = (k, beach, now) => { const q = stones()[k] || [0, 0]; return beach ? CAT.grow(q[0], q[1], STONE.each, STONE.gaps, now, DAY_MS) : [q[0] ? 1 : 0, q[1] || 0]; };   // a beach stone comes back on the one regrowth rule; an inland one never
  const stoneLeft = (k, beach, now) => STONE.each - stoneNow(k, beach, now)[0];
  G.SURVIVOR_STONE = STONE; G.survivorStone = (x, y) => { const t = G.islandGround ? G.islandGround(x, y) : null; return (t === 'z' || t === 'zg') ? stoneLeft(x + ',' + y, t === 'z', Date.now()) : 0; };   // by island tile (the host's page, tests)
  const TWINE = CAT.VIEWS.TWINE(), vaus = () => crew.vau || (crew.vau = {}), vauNow = (k, now) => { const q = vaus()[k] || [0, 0]; return CAT.grow(q[0], q[1], TWINE.each, TWINE.gaps, now, DAY_MS); };   // the beach hibiscus: bark strips taken, and when (the one regrowth rule)
  G.SURVIVOR_TWINE = TWINE; G.survivorVau = (x, y) => ({ left: TWINE.each - vauNow(x + ',' + y, Date.now())[0] });   // by island tile (the host's page, tests)
  function pineNow(k, now) { const q = (pines()[k] || [0, 0]).slice(); q[0] = q[0] || 0; q[1] = q[1] || 0;
    const r = CAT.grow(q[0], q[1], LEAF.each, LEAF.gaps, now, DAY_MS); q[0] = r[0]; q[1] = r[1];
    return q; }
  const leavesLeft = q => LEAF.each - q[0];
  G.survivorPine = (x, y) => ({ leaves: leavesLeft(pineNow(x + ',' + y, Date.now())) });   // tools and tests
  G.survivorPalm = (x, y) => { const q = palmNow(x + ',' + y, Date.now()); return { coconuts: q[0], left: PALM.each - q[0], fronds: frondsLeft(q), dead: !!q[4] }; };   // tools and tests
  /* WHAT A TREE OR A PLANT HAS LEFT, AND WHEN THE NEXT IS BACK (Tom, 2026-12-11: "tapping it ... would give me information on it"; "is that
     too much data to keep track of all at once?" No: regrowth already runs on these lists; this only reads them). By island tile, for the
     host's card. { kind, has: [[thing, left, of, ms until the next one or null]] }, or null where nothing grows. */
  G.survivorPlantLook = (x, y) => { const t = G.islandGround ? G.islandGround(x, y) : null, k = x + ',' + y, now = Date.now();
    const wait = (gone, since, each, gaps) => (gone > 0 && since) ? Math.max(0, (gaps[Math.min(each - gone, gaps.length - 1)] || 0) * DAY_MS - (now - since)) : null;
    if (t === 'P' || t === 'Pg' || t === 'Px' || t === 'Pgx') { const q = palmNow(k, now), pg = palmGaps(k); return { kind: 'palm', has: [['coconut', PALM.each - q[0], PALM.each, wait(q[0], q[1], PALM.each, pg)], ['frond', frondsLeft(q), FROND.each, wait(q[2], q[3], FROND.each, FROND.gaps)]] }; }
    if (t === 'V' || t === 'Vg') { const q = pineNow(k, now); return { kind: 'pine', has: [['leaf', leavesLeft(q), LEAF.each, wait(q[0], q[1], LEAF.each, LEAF.gaps)]] }; }
    if (t === 'Y' || t === 'Yg') { const q = vauNow(k, now); return { kind: 'vau', has: [['twine', TWINE.each - q[0], TWINE.each, wait(q[0], q[1], TWINE.each, TWINE.gaps)]] }; }
    if (t === 'm') { const q = standNow(k, now); return { kind: 'bamboo', has: [['bamboo', canesLeft(q), BAMBOO.each, wait(q[0], q[1], BAMBOO.each, BAMBOO.gaps)]] }; }
    if ((t === 't' || t === 'D') && G.islandWood && G.islandWood(x, y)) { const q = stickNow('world:' + k, now); return { kind: 'tree', has: [['wood', FIRE.perTree - q[0], FIRE.perTree, wait(q[0], q[1], FIRE.perTree, FIRE.gaps)]] }; }
    return null; };
  function deadIn(id) {                                          // show the bare palms of one built room (and the dead ones of a season from before palms rested)
    const r = G.maps[id]; if (!r || !r.world) return; const pm = palms();
    const now = Date.now(), ALIVE = { Px: 'P', Pgx: 'Pg' };
    Object.keys(pm).forEach(k => { const q = palmNow(k, now), bare = !!q[4] || frondsLeft(q) < 1, c = k.split(','), x = c[0] - r.world.x0, y = c[1] - r.world.y0, row = r.t[y]; if (!row) return;
      if (bare && DEAD[row[x]]) row[x] = DEAD[row[x]]; else if (!bare && ALIVE[row[x]]) row[x] = ALIVE[row[x]]; });   // bare while it has no fronds; a palm again once one is back
  }
  /* world.js calls this for each room it builds. What lies on the ground is laid in it too (2026-12-07): a thing lying where no
     room had been built yet (a flint rock far across the camp) used to stay unseen until something else redrew the island. */
  ISLAND.dress = room => { deadIn(room.id); if (typeof brushIn === 'function') brushIn(room.id); ground().forEach(g => { if (g.map === 'world') layAt(g, gTile(g)); }); };
  /* ---------------- what each kind of thing does when you face it and press the button ---------------- */
  const USE = {
    b: (x, y) => search(x, y, 'RUSTLE', () => say(['Just leaves. It is a vau, the beach hibiscus.', 'A lizard runs out. Nothing else.', 'Leaves, and one annoyed beetle.'][(x + y) % 3])),   // the crew may have hidden something in any bush
    /* A PALM (Tom, 2026-12-02): it gives 2 coconuts and 1 more after an hour. That was the end of it; since 2026-12-06 it lives on,
       out of coconuts, and only cutting its last frond kills it (FRONDS, above). The count is kept with the crew's list, not in
       one player's save, so every player meets the same tree. With a blade there are two things to do to it: the first time at
       a palm it asks which, and keeps to that while you stand there. */
    P: async (x, y) => {
      const k = palmKey(x, y), q0 = palmNow(k, Date.now());
      const here = k + '@' + G.player.tx + ',' + G.player.ty; let what = 'shake';
      if (cut() && frondsLeft(q0) > 0) {                          // a blade, and fronds to cut: which? Asked once; it holds while he stands there
        if (palmDo.k !== here) palmDo = { k: here, what: null };
        if (!palmDo.what) palmDo.what = ['shake', 'cut', null][await G.ask(['SHAKE IT', 'CUT A FROND', 'BACK'], { ui: 'su3' })] || null;
        what = palmDo.what; if (!what) { palmDo = { k: null, what: null }; return; }
      } else palmDo = { k: null, what: null };
      if (what === 'cut') {
        if (frondsLeft(q0) === 1 && (await G.ask(['CUT IT. IT GOES BARE', 'LEAVE IT'], { ui: 'su3' })) !== 0) return;
        return work(x, y, 1, 'CUT', async () => {
          const now = Date.now(), q = palmNow(k, now); if (frondsLeft(q) < 1) return;
          if (!await drop('frond', x, y)) return say('It will not fall. Pick up what is lying round the palm first.');
          q[2]++; if (!q[3]) q[3] = now;
          if (q[2] >= FROND.each) { palms()[k] = q; G.toast('ITS LAST FROND. THE PALM IS BARE'); crewSave(); G.syncIsland(); }   // (it rests and comes back: Tom, 2026-12-08; it used to die)
          else { palms()[k] = q; crewSave(); }
        });
      }
      return work(x, y, 3, 'SHAKE', async () => {
        const now = Date.now(), q = palmNow(k, now);
        if (frondsLeft(q) < 1) return say('A bare palm. Its fronds are growing back.');
        if (q[0] >= PALM.each) return say('No coconuts on this palm. One is growing. Come back later.');
        if (!await drop('coconut', x, y)) return say('Nothing falls. Pick up what is lying round the palm first.');
        { const r = CAT.take(q[0], q[1], now); q[0] = r[0]; q[1] = r[1]; } palms()[k] = q; crewSave();
      });
    },
    /* a bare palm: stripped of its fronds, it gives nothing until one has grown back; then it is a palm again */
    Px: async (x, y) => { const q = palmNow(palmKey(x, y), Date.now()); if (!q[4] && frondsLeft(q) > 0) { G.syncIsland(); return USE.P(x, y); } return say(q[4] ? 'A dead palm.' : 'A bare palm. Its fronds are growing back.'); },
    /* bamboo: slow by hand, quick with the machete (Tom: the slow way stays). A stand runs out and grows back (BAMBOO, below). */
    m: async (x, y) => {
      const k = palmKey(x, y); if (canesLeft(standNow(k, Date.now())) < 1) return say('Cut down. It grows back.');
      return work(x, y, cut() ? 1 : 5, cut() ? 'CHOP' : 'CREAK', async () => {
        const now = Date.now(), q = standNow(k, now); if (canesLeft(q) < 1) return say('Cut down. It grows back.');
        if (!await drop('bamboo', x, y)) return say('The cane will not come free. Pick up what is lying about first.');
        q[0]++; if (!q[1]) q[1] = now; stands()[k] = q; crewSave();
      });
    },
    H: () => say('A bure, a village house. Nobody is home.'),
    f: () => say('The fire. Somebody has to keep it going.'),
    F: () => say('The tribe flag.'),
    /* firewood: fallen sticks and driftwood, picked up by hand by anyone (Tom). Under any big tree, and among the mangroves */
    t: (x, y) => work(x, y, 3, 'GATHER', async () => {
      if (!woodTree(x, y)) return say('A dakua, the Fiji kauri. No dry sticks under this one.');
      if (!sticksLeft(x, y)) return say('A dakua, the Fiji kauri. No more dry sticks under it for now.');
      if (!await drop('wood', x, y)) return say('Pick up what is lying about first.');
      sticksTook(x, y);
    }),
    D: (x, y) => work(x, y, 3, 'GATHER', async () => {
      if (!woodTree(x, y)) return say('Mangrove: dogo and tiri. No driftwood in these roots.');
      if (!sticksLeft(x, y)) return say('Mangrove: dogo and tiri. No more driftwood in its roots for now.');
      if (!await drop('wood', x, y)) return say('Pick up what is lying about first.');
      sticksTook(x, y);
    }),
    /* A SCREW PINE GIVES WEAVING LEAVES (Tom, 2026-12-08, by voice; LEAF below the palms). With a blade, a leaf is cut and falls
       beside it, as a frond does. Three a pine; one grows back every two days; cutting never kills it. */
    V: async (x, y) => {
      const k = palmKey(x, y), left = leavesLeft(pineNow(k, Date.now()));
      if (!cut()) return say(left > 0 ? 'A vadra, the screw pine. Its leaves are woven into mats. A blade would cut one.' : 'A vadra, the screw pine. Its leaves are cut. They grow back.');
      if (left < 1) return say('No leaves to cut. They grow back.');
      return work(x, y, 1, 'CUT', async () => {
        const now = Date.now(), q = pineNow(k, now); if (leavesLeft(q) < 1) return;
        if (!await drop('leaf', x, y)) return say('It will not fall. Pick up what is lying round the pine first.');
        q[0]++; if (!q[1]) q[1] = now; pines()[k] = q; crewSave();
      });
    },
    /* LOOSE STONES, FOR THE FIRE PIT (Tom, 2026-12-09: "scattered and findable and something that you pick up"; "The fire pit stones must
       not come from under the grub rocks"). A patch on the sand or in the grass with a stone to take: A picks it up. One on the beach comes
       back (the tide); one inland is there once. Everyone shares them (crew.stones: taken, and when). */
    z: async (x, y) => {
      const at = ISLAND.where(G.mapId, x, y), k = at.x + ',' + at.y, beach = String(G.map.t[y][x]).split('+')[0] === 'z';
      if (stoneLeft(k, beach, Date.now()) < 1) return say(beach ? 'Pebbles. The tide will bring another stone.' : 'Pebbles. The stones here are gone.');
      if (!gain('stone')) return G.toast(F().packAt ? 'NO BACKPACK ON YOU' : 'BACKPACK FULL');
      const q = stoneNow(k, beach, Date.now()); stones()[k] = CAT.take(q[0], q[1], Date.now()); G.audio.sfx('select'); G.toast('STONE +1'); crewSave(); wire.lastSent = ''; G.autosave();
    },
    /* A BEACH HIBISCUS GIVES TWINE (2026-12-09, step 5). Vau: the bark of its young branches is the Pacific's cordage. With a blade a
       strip is cut and twisted, and falls beside it as a frond does. Two a tree; they grow back, slowest from bare. */
    Y: async (x, y) => {
      const k = palmKey(x, y), left = TWINE.each - vauNow(k, Date.now())[0];
      if (!cut()) return say(left > 0 ? 'A vau, the beach hibiscus. Its bark twists into twine. A blade would strip some.' : 'A vau, the beach hibiscus. Its bark is stripped. It grows back.');
      if (left < 1) return say('No bark to strip. It grows back.');
      return work(x, y, 2, 'STRIP', async () => {
        const now = Date.now(), q = vauNow(k, now); if (TWINE.each - q[0] < 1) return;
        if (!await drop('twine', x, y)) return say('It will not fall. Pick up what is lying round the tree first.');
        vaus()[k] = CAT.take(q[0], q[1], now); crewSave();
      });
    },
    A: () => say('A balabala. A tree fern, taller than you.'),
    w: () => say('The sea. Swimming and diving are not built yet.'),
    v: () => say('The sea. Swimming and diving are not built yet.'),
    L: () => say('The lagoon. Too deep to wade. Swimming is not built yet.'),
    R: () => say('Reef. Coral, just under the water.'),
    W: () => say('The sea. Swimming and diving are not built yet.'),
    /* a rock: a place to bash a coconut open, and, if it is one of the camp's live rocks, a thing to turn over for a grub */
    r: async (x, y) => {
      const f = F(), k = rockKey(x, y), live = liveRock(x, y), turned = live && rocks()[k] === today();
      if (rockDo.k !== k) rockDo = { k, what: null };
      if (!rockDo.what) rockDo.what = !(f.coconut > 0) ? 'turn' : (!live || turned) ? 'bash' : ['bash', 'turn', null][await G.ask(['BASH A COCONUT', 'TURN IT OVER', 'BACK'], { ui: 'su3' })] || null;
      if (rockDo.what === 'bash' && f.coconut > 0) return bash(x, y);
      if (rockDo.what !== 'turn') return;
      if (!live) return say('Rock. Warm from the sun.');
      if (turned) return say('This rock was turned over today. Nothing more under it.');
      return work(x, y, 3, 'HEAVE', async () => {
        rocks()[k] = today(); Object.keys(rocks()).forEach(q => { if (rocks()[q] !== today()) delete rocks()[q]; }); crewSave();
        if (!grubUnder(x, y)) return say('You turn it over. Damp sand, and nothing else.');
        if (!await drop('grub', x, y)) { if (gain('grub')) G.toast('GRUB +1'); return; }
        await say('A grub! Fat and white. It wriggles out onto the sand.');
      });
    }
  };
  /* GRUBS UNDER ROCKS (Tom, 2026-12-02, by voice): "A grub is under a small rock ... worth what a small fish is worth." Lean
     supply, the same in every camp: GRUB.live rocks in a camp can be turned over, and each day GRUB.grubs of them hide a
     grub. A turned rock gives nothing more until the next day. Which rocks are live is fixed (the ones nearest the middle of
     the camp), and which hide a grub today is the same for every player. A rock outside a camp is only a rock. */
  const GRUB = CAT.VIEWS.GRUB();
  G.SURVIVOR_GRUB = GRUB;
  let rockDo = { k: null, what: null };
  const rocks = () => crew.rocks || (crew.rocks = {});
  const rockKey = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.x + ',' + at.y; };
  /* a rock's "today", and which rocks hide a grub today: the calendar day when a game day is a real day; the game day's own number when it is not */
  const gameDayNo = () => Math.floor((Date.now() - ((crew.season && crew.season.begunAt) || 0)) / (GAMEDAY * 3600000));
  const today = () => { if (K !== 1) return 'g' + gameDayNo(); const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const dayNo = () => { if (K !== 1) return gameDayNo(); const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };
  G.survivorToday = today;
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const mix = (a, b, c) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const liveOf = {};
  function campLive(b) {                                          // the live rocks of one camp: worked out once, the same on every device
    const key = [b.name, liveAt(b)].join('|'); if (liveOf[key]) return liveOf[key];
    const xs = b.line.map(p => p[0]), ys = b.line.map(p => p[1]), all = []; let cx = xs.reduce((a, v) => a + v, 0) / xs.length, cy = ys.reduce((a, v) => a + v, 0) / ys.length;
    /* THE LIVE ROCKS ARE THE ONES NEAREST WHERE THE TRIBE LIVES (2026-12-05). They used to be the ones nearest the middle of the
       camp's ground; on Monuriki that ground is most of the island, so its live rocks were up in the hills, a long walk from
       the beach, and the computer players never found them. Now they are counted out from the camp's own beach. */
    { const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5)); if (land) { cx = land.x; cy = land.y; } }
    for (let y = Math.min.apply(null, ys); y <= Math.max.apply(null, ys); y++) for (let x = Math.min.apply(null, xs); x <= Math.max.apply(null, xs); x++) {
      const t = G.islandGround(x, y); if (t !== 'r' && t !== 'rk') continue;
      if (!inPoly(b.line, x + 0.5, y + 0.5) || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => PLAIN.includes(G.islandGround(x + d[0], y + d[1]) || '#'))) continue;   // inside the camp, and with somewhere to stand beside it
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cy)), RB = (G.SURVIVOR_SPAWN && G.SURVIVOR_SPAWN.rocks.band) || [0, 1e9]; if (d < RB[0] || d > RB[1]) continue;   // in the rocks' band (world.js, SPAWN: 10 to 40 from the beach)
      all.push([x, y, Math.hypot(x - cx, y - cy)]);
    }
    all.sort((p, q) => p[2] - q[2] || p[0] - q[0] || p[1] - q[1]);
    return (liveOf[key] = all.slice(0, liveAt(b)).map(p => p[0] + ',' + p[1]));
  }
  const BOUNDS = () => (G.ISLAND_SET && G.ISLAND_SET.bounds) || [];
  /* HOW MANY LIVE AT A CAMP (Tom, 2026-12-09: food is per player). The tribe's size at Begin (season.sizes, one a tribe, set by the host's
     page and never shrunk: a camp does not change when someone is voted out). A place is the camp of the tribe whose beach is nearest,
     within 80 tiles; where no tribe lives, 6. */
  const HEADS = CAT.TUNE.map.heads;                              // (catalog.js, TUNE.map)
  function sizeAt(wx, wy) { const S = crew.season, sz = S && S.begun && S.sizes; if (!sz || !G.islandBeach) return HEADS; let best = HEADS, bd = 81;
    (S.tribes || []).forEach((tr, i) => { const c = tr.camp && G.islandBeach(tr.camp); if (!c || !(sz[i] > 0)) return; const d = Math.max(Math.abs(c.x - wx), Math.abs(c.y - wy)); if (d < bd) { bd = d; best = sz[i]; } }); return best; }
  G.survivorSizeAt = sizeAt;
  /* a coconut's wait at this palm: 8 days for 6 players, 4 for 12, 12 for 4 */
  function palmGaps(k) { const c = String(k).split(','), n = sizeAt(+c[0], +c[1]); if (n === HEADS || !PALM.perHead) return PALM.gaps;
    const by = PALM.n / (PALM.perHead * n); return PALM.gaps.map(g => g * by); }
  G.survivorPalmGaps = (x, y) => palmGaps(x + ',' + y);
  const grubsAt = b => { const n = sizeBound(b); return GRUB.perHead ? Math.max(1, Math.round(GRUB.perHead * n)) : GRUB.grubs; };   // grubs a day at this camp: one a head
  const liveAt = b => GRUB.rocksAHead ? Math.min(GRUB.live, Math.round(GRUB.rocksAHead * sizeBound(b))) : GRUB.live;   // its live rocks: four a head, of the 24 that stand there
  function sizeBound(b) { const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5)); return land ? sizeAt(land.x, land.y) : HEADS; }
  const campAt = (wx, wy) => { const B = BOUNDS(), b = B.find(q => q.kind === 'camp' && inPoly(q.line, wx + 0.5, wy + 0.5)); if (b) return b;
    const near = (q, x, y) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]].some(d => inPoly(q.line, x + d[0] + 0.5, y + d[1] + 0.5));   // a piece's outline runs along the pier's tip: the end tiles count
    const part = B.find(q => q.of && near(q, wx, wy)); if (part) return B.find(q => q.kind === 'camp' && q.name === part.of) || null;
    /* A PIER IS ONE PIECE (2026-12-12: since the piers run at 45 degrees, a leg can leave the outline drawn along the old line): any tile of a pier is
       the ground of the camp its ends are on */
    const pi = G.islandPierOf ? G.islandPierOf(wx, wy) : null, pr = pi != null && G.ISLAND_SET && G.ISLAND_SET.piers[pi];
    if (pr) for (const e of [pr[0], pr[pr.length - 1]]) { const b2 = B.find(q => q.kind === 'camp' && inPoly(q.line, e[0] + 0.5, e[1] + 0.5)) || (() => { const p2 = B.find(q => q.of && near(q, e[0], e[1])); return p2 ? B.find(q => q.kind === 'camp' && q.name === p2.of) : null; })(); if (b2) return b2; }
    return null; };   // a piece of a camp (the North-East Pier: Tom, 2026-12-07) is that camp's ground
  const inCampOf = (b, x, y) => { const c = campAt(x, y); return !!c && c.name === b.name; };
  function liveRock(x, y) { const at = ISLAND.where(G.mapId, x, y), b = at.map === 'world' && campAt(at.x, at.y); return !!b && campLive(b).indexOf(at.x + ',' + at.y) >= 0; }
  function grubUnder(x, y) {                                     // today's grubs: the same few rocks for everyone, different each day
    const at = ISLAND.where(G.mapId, x, y), b = campAt(at.x, at.y); if (!b) return false;
    const day = dayNo();
    const order = campLive(b).slice().sort((p, q) => { const a = p.split(','), c = q.split(','); return mix(+a[0], +a[1], day) - mix(+c[0], +c[1], day); });
    return order.slice(0, grubsAt(b)).indexOf(at.x + ',' + at.y) >= 0;
  }
  /* THE FLINT ROCK (Tom, 2026-12-07, by voice). "each camp is supposed to have one flint rock that randomly spawns out in the jungle.
     That's a one time use. That every time you finish using it, it respawns back out there in another spot ... in order to start
     a fire, you have to go find some natural flint and then you got to find more every time you want to restart it." "It's a
     massive setback if you don't already have a flint." Where: "randomly just anywhere within the camp bounds, and then that way
     it's sometimes punishing and sometimes it's not so punishing."
     HOW (Claude's): it lies on the ground as a thing to pick up, tagged with its camp, somewhere within reach of the camp's beach. crew.flints counts, camp by camp, how many
     that camp has had, and the count decides the spot, so every device puts the next one in the same place. The host lays the
     first at Begin (crew.js). When one is spent on a fire, the camp that has none lying gets its next: the fire's own camp first. */
  const FLINT_REACH = CAT.TUNE.reach.flint[1], FLINT_NEAR = CAT.TUNE.reach.flint[0];   // (catalog.js, TUNE.reach)                    // (Tom, 2026-12-07, 21:59 call: "the flint rock ... should be the most punishing thing"; "60 is our max": it lies 50 to 60 from the beach, always the longest trip in camp. It was anywhere up to 50)                                      // (Tom, 2026-12-07, 19:31: "let's up that to 50"; it was 36, the reach of the camp's palms, rocks and bamboo, which stay at 36)
  G.survivorFlintSpot = (camp, n, at) => {
    const b = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).find(q => q.kind === 'camp' && q.name === camp); if (!b || !G.islandGround) return null;
    let xs = b.line.map(p => p[0]), ys = b.line.map(p => p[1]), x0 = Math.floor(Math.min.apply(null, xs)), y0 = Math.floor(Math.min.apply(null, ys)), w = Math.ceil(Math.max.apply(null, xs)) - x0 + 1, h = Math.ceil(Math.max.apply(null, ys)) - y0 + 1;
    /* WITHIN REACH (Tom, 2026-12-07, told one lay about 190 tiles from the beach because camps differ so much in size: "Do you want the
       flint rock kept within reach?" "I do."). The same reach from the camp's own beach that its palms, rocks and bamboo are counted
       in (FLINT_REACH, world.js's EVEN.reach), and still inside the camp's bounds: the same luck for every tribe. Now the band 50 to 60 (FLINT_NEAR to FLINT_REACH). */
    const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5));
    { if (land) { x0 = land.x - FLINT_REACH; y0 = land.y - FLINT_REACH; w = h = FLINT_REACH * 2 + 1; } }
    let seed = 0; for (let i = 0; i < camp.length; i++) seed = (seed * 31 + camp.charCodeAt(i)) % 65521;
    /* A NEW PLACE EACH SEASON (Tom, 2026-12-09: "the flint rock is not spawning in a random place"). The place was worked out from the
       camp's name and the count alone, so every season's first rock lay on the same tile. The moment the rocks were laid (Begin, or Clear board) is now part of it. */
    seed = (seed + Math.floor((at || crew.flintSalt || 0) / 1000)) % 65521;   // (the host's page hands its own copy of the start: this page's may be a moment behind)
    for (let i = 0; i < 3000; i++) { const x = x0 + Math.floor(mix(seed, n * 977 + i, 311) * w), y = y0 + Math.floor(mix(seed, n * 977 + i, 733) * h);
      if (land && Math.max(Math.abs(x - land.x), Math.abs(y - land.y)) < FLINT_NEAR) continue;   // never nearer than the band
      if (!inCampOf(b, x, y) || !'sg'.includes(G.islandGround(x, y)) || !'sgp'.includes(G.islandGround(x, y + 1))) continue;
      if ((crew.things || []).some(c => c.map === 'world' && c.x === x && c.y === y) || ground().some(g => g.map === 'world' && g.x === x && g.y === y)) continue;
      return { x, y }; }
    return null;
  };
  function flintAgain(fx, fy) {
    const camps = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).filter(q => q.kind === 'camp').map(q => q.name), F0 = crew.flints || (crew.flints = {});
    const lying = n => ground().some(g => g.item === 'flintrock' && g.flint === n), here = campAt(fx, fy);
    const want = camps.filter(n => F0[n] != null && !lying(n)); if (!want.length) return;
    const camp = here && want.indexOf(here.name) >= 0 ? here.name : want[0]; F0[camp] = (F0[camp] || 0) + 1;
    const at = G.survivorFlintSpot(camp, F0[camp]); if (at) ground().push({ map: 'world', x: at.x, y: at.y, item: 'flintrock', by: 'ISLAND', flint: camp });
    crewSave(); G.syncIsland && G.syncIsland();
  }
  G.survivorCampOf = (wx, wy) => { const b = campAt(wx, wy); return b ? b.name : null; };   // which camp's ground a tile is on (the host's page)
  G.survivorLiveRocks = name => { const b = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).find(q => q.name === name); return b ? campLive(b) : []; };   // for the host's page and for tests
  G.survivorGrubToday = (wx, wy) => { const b = campAt(wx, wy); if (!b) return false; const day = dayNo(); return campLive(b).slice().sort((p, q) => { const a = p.split(','), c = q.split(','); return mix(+a[0], +a[1], day) - mix(+c[0], +c[1], day); }).slice(0, grubsAt(b)).indexOf(wx + ',' + wy) >= 0; };
  /* a coconut is opened on a rock the slow way: six bashes (the machete does it at once: see eat) */
  const bash = (x, y) => work(x, y, 6, 'BASH', async () => { const f = F(); f.coconut--; f.coconut_o = (f.coconut_o || 0) + 1; f.husk = (f.husk || 0) + 1; G.toast('COCONUT OPEN. HUSK +1'); G.autosave(); });   // (the husk comes off first: every coconut opened gives one, Tom, 2026-12-10)
  { const rock = USE.r; USE.r = (x, y) => { const c = crewAt(G.mapId, x, y); if (c && c.natural && c.holds && !c.found) return search(x, y, 'HEAVE', () => rock(x, y)); return rock(x, y); }; }   // a thing hidden in a rock of the island's own (2026-12-14) is found first
  USE.rk = USE.r;
  ['Tb', 'N'].forEach(id => { USE[id] = USE.t; });               // the other trees of the real set: sticks lie under them too
  /* BRUSH (Tom, 2026-12-12, 10:58: "a little barrier, but you can chop them and get to the places you need to go a little quicker";
     "they wouldn't give any resources ... they would grow back"; "Yes, that sounds exactly right"). The leucaena thicket, the vao saplings
     and the little bushes are brush: one swing of a blade clears a tile, it gives nothing, and it grows back after TUNE.brush.back game
     days. Everyone shares what is cleared (crew.brush). There is always a way round without a blade (world.js keeps one). */
  const BRUSH = (CAT.TUNE && CAT.TUNE.brush) || { back: 2 }, brushes = () => crew.brush || (crew.brush = {});
  const brushCut = (k, now) => { const t = brushes()[k]; if (!t) return false; if (now - t < BRUSH.back * DAY_MS) return true; delete brushes()[k]; return false; };
  G.survivorBrushCut = (x, y) => brushCut(x + ',' + y, Date.now());   // by island tile (tests)
  function brushIn(id) { const r = G.maps[id]; if (!r || !r.world) return; const now = Date.now(); Object.keys(brushes()).forEach(k => { const c = k.split(','), x = c[0] - r.world.x0, y = c[1] - r.world.y0, row = r.t[y]; if (row && row[x] !== undefined && BRUSHY[row[x]] && brushCut(k, now)) row[x] = 'g'; }); }
  const BRUSHY = { Tl: 1, Tv: 1, b: 1 };
  const chop = (x, y, word) => work(x, y, 1, word, async () => { const k = palmKey(x, y); brushes()[k] = Date.now(); crewSave(); G.map.t[y][x] = 'g'; G.toast('CLEARED'); G.autosave(); });
  const brushUse = (x, y, said) => cut() ? chop(x, y, 'CHOP') : say(said);
  USE.Tl = (x, y) => brushUse(x, y, 'Leucaena, a thicket of thin stems. A blade would clear it.');
  USE.Tv = (x, y) => brushUse(x, y, 'A vao sapling. A blade would clear it.');
  { const bush = USE.b; USE.b = (x, y) => cut() ? search(x, y, 'CHOP', () => { const k = palmKey(x, y); brushes()[k] = Date.now(); crewSave(); G.map.t[y][x] = 'g'; G.toast('CLEARED'); G.autosave(); }) : bush(x, y); }   // (anything hidden in it is found first)
  HUT.concat(BURE).forEach(id => { USE[id] = USE.H; });
  USE.Pg = USE.P; USE.Pgx = USE.Px; USE.Vg = USE.V; USE.Yg = USE.Y; USE.zg = USE.z;                               // the same palm and the same screw pine, standing on grass (the real set's plants): they were drawn but could not be used
  /* ---------------- TRIBAL COUNCIL (the set: tribal_set.js) ----------------
     Tom, 2026-12-03: "once everyone's in the area, they'll all have an opportunity to run around and look at some stuff and find
     the fire pit and dip their torch, and then take a seat once they're in their seat. They will be locked in place while the host
     does the tribal." And: you sit only with your torch, lit, which goes in the holder behind the stump; a torch left at camp is
     the host's to bring (he puts it in your backpack). "You can forget your torch."
       {A} at the fire with your torch in your hands: it is lit.     {A} at a free stump with it lit: you sit, it stands behind you,
       and you are held there (cast.js) until the host sends you to vote or sends you home. Let go, it is back in your hands. */
  const ts = () => {                                             // the Tribal set you are at: the nearer of the two (tribal_set.js loads after this file)
    if (!G.tribalSetNear) return G.TRIBAL_SET || null;
    const w = G.map && G.map.world, P = G.player; return (w && P) ? G.tribalSetNear(w.x0 + P.tx, w.y0 + P.ty) : G.TRIBAL_SET || null;
  };
  const seatTaken = (x, y) => G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y);
  function tribalFire() {
    const f = F();
    if (hand() === 'torch' && !crew.lightOn) return say('Wait for the host. The torches are lit together.');   // the ceremony (2026-12-14): the host's word first
    if (hand() === 'torch') { f.hand = 'torch_l'; G.audio.sfx('select'); G.flash && G.flash(2); G.toast('YOUR TORCH IS LIT'); G.autosave(); return; }
    if (hand() === 'torch_l') return say('Your torch is already lit. Take a seat.');
    if ((f.torch || 0) > 0) return say('Fire represents your life in this game. Put down what you hold, and dip your torch here.');
    return say('Fire represents your life in this game. Find a torch and dip it here.');
  }
  /* TWO STEPS AT A STUMP (Tom, 2026-12-03: "I'd rather you place the torch behind the stump you're gonna sit on and then sit on
     it. That's a better pattern"). {A} with your torch lit: it goes in that stump's holder, and the seat is yours. {A} again: you sit. */
  async function tribalSit(x, y) {
    const f = F(), w = ISLAND.where(G.mapId, x, y), seat = ts() && ts().seatAt(w.x, w.y); if (!seat) return;
    if (seatTaken(x, y)) return say('Someone is sitting there.');
    const mine = f.torchSet && f.torchSet.x === seat.x && f.torchSet.y === seat.y;
    if (f.torchSet && !mine) return say('Your torch is in the holder of another seat. Sit there.');
    if (!mine) {                                                   // step one: the torch into the holder
      if (hand() !== 'torch_l') return say(hand() === 'torch' ? 'Light your torch at the fire first. Then put it in the holder behind a seat.' : (f.torch || 0) > 0 ? 'Put down what you hold, and light your torch at the fire.' : 'You need a torch. Pick one up, or is yours back at camp?');
      f.hand = null; f.torchSet = { x: seat.x, y: seat.y, lit: true }; G.audio.sfx('select'); G.toast('TORCH IN ITS HOLDER'); wire.lastSent = ''; G.autosave();
      return;
    }
    f.seat = { x: seat.x, y: seat.y };                             // step two: sit down
    const P = G.player, dx = x - P.tx, dy = y - P.ty; G.audio.sfx('select');
    await G.walk(P, dx > 0 ? 'r' : dx < 0 ? 'l' : dy > 0 ? 'd' : 'u'); G.islandStep();
    P.dir = seat.face; wire.lastSent = ''; G.autosave();
    if (G.castSit) G.castSit();                                    // held in place until the host lets you go
  }
  /* THE SNUFF (Tom, 2026-12-03: "The host triggers the snuffing: the voted-out player gets up, brings their torch over and it is
     snuffed, with no control of their own"). The host's page walks them; here only the torch: out of its holder and into their hands,
     then out. A snuffed torch stays at Tribal. */
  G.tribalSnuff = function (stage) {
    const f = F();
    if (stage === 'take') { if (f.torchSet) { f.hand = f.torchSet.lit ? 'torch_l' : 'torch'; f.torchSet = null; } f.seat = null; }
    else if (stage === 'out') { if (/^torch/.test(f.hand || '')) f.hand = 'torch'; f.torchSet = null; f.seat = null; G.audio.sfx('hurt'); }   // snuffed: it is dead in your hands
    else if (stage === 'leave') { if (/^torch/.test(f.hand || '')) f.hand = null; f.torch = 0; f.torch_l = 0; }   // it stays at Tribal: you walk out without it (the show; Tom, 2026-12-04)
    else if (stage === 'back') { if (!f.hand) f.hand = 'torch_l'; }                                                // Back a step: it is yours and alight again
    else { f.hand = null; f.torchSet = null; f.seat = null; }
    wire.lastSent = ''; G.autosave();
  };
  /* BACK AFTER A RELOAD (sweep, 2026-12-04): still seated at Tribal means still held, and the gates still shut. Without this a
     player who refreshed their phone could get up and walk out. */
  (function reseat() { let n = 0; const go = () => { if (++n > 300) return; if (!G.S || !G.map || G.state.scene !== 'world') return setTimeout(go, 100); if (F().seat && ts() && G.castSit && !G.HOSTMODE) { ts().setShut(true); G.castSit(); } }; setTimeout(go, 100); })();
  G.tribalLetGo = function () {                                    // the host has let you go (cast.js): your seat is free, your torch is in your hands again
    const f = F(); if (!f.seat && !f.torchSet) return;
    const t = f.torchSet; f.seat = null; f.torchSet = null;
    if (t) { if (f.hand) stow(true); if (!f.hand) f.hand = t.lit ? 'torch_l' : 'torch'; else f.torch = (f.torch || 0) + 1; }   // (hands that cannot be emptied: it waits, and comes to hand the moment they are free: handsOnly, below)
    wire.lastSent = ''; G.autosave();
  };
  function TRIBAL_USE(t) {
    if (!ts() || typeof t !== 'string' || t[0] !== 'Q') return null;
    if (ts().isFire(t)) return () => tribalFire();
    if (/^Qs[udlr]$/.test(t)) return (x, y) => tribalSit(x, y);
    const SAY = { Qp: 'The host\'s stand.', Qu: 'The urn. Every vote goes in it.', Qw: 'Woven screens close in the set.', Qt: 'A torch on the wall.', Qx: 'A ring of pebbles in the ground.', Qh: 'A woven mat. The host stands here.' };
    if (/^Qj/.test(t)) return () => say('The jury\'s bench. Once the game merges, the players voted out sit here and watch.');
    if (/^Qb/.test(t)) return () => say('The voting booth, up a step. The host sends you here to vote.');
    return SAY[t] ? () => say(SAY[t]) : null;
  }
  /* flames: on the torches round the wall, and in the holder behind every stump someone sits on (their torch, lit) */
  let puff = null;
  G.overlays.push(function tribalFlames() {
    if (!ts() || G.state.scene !== 'world' || !G.map || !G.map.world || !G.at) return;
    const w = G.map.world, P = G.player, mx = w.x0 + P.tx, my = w.y0 + P.ty; if (!ts().near(mx, my, ts().R + 12)) return;
    const k = G.tick >> 3, f = F(), flame = (x, y, n) => { const a = G.at(x - w.x0, y - w.y0); if (a.x < -16 || a.x > 160 || a.y < -16 || a.y > 144) return; G.SURVIVOR_VIEW.flame(a.x + n[0], a.y + n[1], k + x, k + y); };   // (the picture: story_art.js)
    for (let y = my - 6; y <= my + 6; y++) for (let x = mx - 6; x <= mx + 6; x++) { const q = ts().at(x, y); if (q && q[1] === 't') flame(x, y, [8, 1]); else if (q === 'Qo') flame(x, y, [8, 4]); }
    const HOLD = { left: [14, 3], right: [0, 3], up: [7, 6], down: [7, -8] };   // the top of a torch standing in the socket behind the stump
    const shaft = (x, y, n) => { const a = G.at(x - w.x0, y - w.y0); if (a.x < -16 || a.x > 160 || a.y < -24 || a.y > 144) return; G.SURVIVOR_VIEW.torchShaft(a.x + n[0], a.y + n[1]); };   // slim and dark, like the torch in the hand
    if (puff && ++puff.t < 70) { const a = G.at(puff.x - w.x0, puff.y - w.y0); G.SURVIVOR_VIEW.smoke(a.x, a.y, puff.t); }   // the smoke of a snuffed torch
    else if (puff) puff = null;
    ts().seats.forEach(s => {
      const mine = f.torchSet && f.torchSet.x === s.x && f.torchSet.y === s.y;
      const sat = mine ? f.torchSet.lit : G.npcs.some(n => n.cast && n.map === G.mapId && w.x0 + n.tx === s.x && w.y0 + n.ty === s.y);
      if (sat || mine) { shaft(s.x, s.y, HOLD[s.face]); if (sat) flame(s.x, s.y, [HOLD[s.face][0] + 1, HOLD[s.face][1]]); }
    });
  });
  /* the engine asks for 'room:x,y'; answer from whatever tile is there now (tiles change as you play) */
  G.OBJECTS = new Proxy({}, { get(own, key) {
    const m = typeof key === 'string' && /^(\w+):(-?\d+),(-?\d+)$/.exec(key);
    if (!m || !G.maps || !G.maps[m[1]]) return undefined;
    const x = +m[2], y = +m[3], row = G.maps[m[1]].t[y], l = lyingAt(m[1], x, y);
    if (l && l.item === 'pack') { const here = ISLAND.where(m[1], x, y), f = F(), w = f.packAt && same(f.packAt, here) ? null : packOwner(here); return w ? () => lookInTheirs(w) : () => pickUp(x, y); }   // yours to pick up; anyone else's to look in, no more
    if (l && l.item.indexOf('firepit') === 0) return () => { const c = crewAt(G.mapId, x, y); return c && c.up && tapGive(() => upWants(c.up).some(k => carried(k) > 0)) ? tapGive(() => upGive(c)) : fireUse(x, y); };   // (the big fire going up takes the stone in your hand; HOLD A, all you carry)                                     // the fire
    { const pl = G.survivorPlayAt && G.survivorPlayAt(x, y, l); if (pl) return pl; }   // the tile hunt and the journey dig (game_play.js)
    if (l && /^veil_/.test(l.item)) return () => veilUse(x, y);   // something disguised (2026-12-14): A reveals it
    if (l && boxKind(l.item)) return () => boxUse(x, y);
    if (l && l.item === 'well') return () => wellUse();
    if (l && l.item === 'firekit') return () => firePractice();     // the fire-making practice zone (2026-12-13)
    if (l && (/^site/.test(l.item) || /^heap/.test(l.item))) return () => siteUse(x, y);                                                    // a thing half built
    if (l && l.item.indexOf('woodrack') === 0) return () => woodrackUse(x, y);
    if (l && l.item.indexOf('torchstand') === 0) return () => standUse(x, y);
    if (l && l.item === 'table') return () => tableUse(x, y);
    if (l && (l.item === 'chair' || l.item === 'bench' || l.item === 'bench_r' || /^hammock_h/.test(l.item))) return () => chairSit(x, y);                                                        // a sack, a crate, a basket
    if (l && KIND[l.item]) return () => search(x, y, KIND[l.item], () => say('Nothing in there.'));         // something the crew placed
    if (l && /^trap/.test(l.item)) return () => trapUse(crewAt(G.mapId, x, y));                                   // the fish trap: what is in it comes out
    if (l && /^(platform|shelter)/.test(l.item)) return () => bedUse(x, y);                                    // the shelter: a roof going up takes what you carry
    if (l && l.item === 'mat') { const here = ISLAND.where(m[1], x, y);
      return () => { const pl = pillowAt(here); if (pl) return void pillowGrab(pl.key); return matPick(here); }; }   // any laid mat: yours, another's, or one left loose (MATS CHANGE HANDS, above); the pillow on it comes off first
    if (l && l.item === 'buff') return () => say('A buff, dropped.');                                            // the host collects them (the Merge event)
    if (l && l.item === 'torch_x') { const g = ground().find(o => same(o, ISLAND.where(m[1], x, y))); return () => say((g && g.name ? g.name + '\'s' : 'A') + ' torch, snuffed. The tribe has spoken.'); }   // a record of who has gone: it cannot be taken
    if (l) return async () => { const scene = collect(x, y, false); if (scene) await scene(); };            // a small thing lying on the ground
    if (row && seaTile(row[x]) && F().hand === 'net' && !F().boat) return () => netCast(x, y);                 // the net in his hands
    if (row && seaTile(row[x]) && hasTool('fishgear') && !F().boat) return () => (F().hand === 'pole' ? poleFish() : fish());                    // the spear in his hands, the sea in front of him
    if (row && seaTile(row[x]) && hasTool('pole') && !F().boat) return () => poleFish();                    // the pole he made, the sea in front of him
    if (row && seaTile(row[x]) && hasTool('net') && !F().boat) return () => netCast(x, y);                    // only the net with him
    if (G.boat && row) { const b = G.boat.use(x, y, row[x]); if (b) return b; }                              // the real set: get into the boat from the shore, or out of it onto land (world.js)
    const fn = row && (USE[row[x]] || TRIBAL_USE(row[x]));
    return fn ? () => fn(x, y) : undefined;
  } });

  const { fishBox, FISH, seaTile, fish, netCast, poleFish, trapFish, trapUse, trapSea } = window.SURVIVOR_G_FISH(GAME);
  if (window.SURVIVOR_G_PLAY) window.SURVIVOR_G_PLAY(GAME);   // the tile hunt, the journey dig, the floor (game_play.js, loaded before this file; it runs here)   // (game_fishing.js, loaded before this file; it runs here)
  /* ---------------- people ---------------- */
  /* The host and the cast you meet are the real ones, put in the world by the host's page (cast.js). The two
     scripted people of the hand-drawn camp went with it. */
  G.NPC_DEFS = [];

  /* ---------------- journal and goal ---------------- */
  G.JOURNAL = [
    { id: 'idol', title: 'The idol', text: 'A hidden immunity idol. In the real game production hides it on the map and chooses the rule for finding it, and the rule can be different every time.' },
    { id: 'island', title: 'The set', text: 'The real islands of the show, drawn from maps and pictures of them. Tavua, Monuriki, Monu and Mana. Walk anywhere. Face the sea and press {A} to take a boat. SET MAP in the menu shows where you are.' },
    { id: 'mat', title: 'The sleeping mat', text: 'Woven from 3 screw pine leaves (BUILD). Yours, laid where you chose. You wake on it when you come back. At night, leave the game lying on it and you sleep. In the real game it is where your character appears when you join, and the crew can see every mat.' },
    { id: 'net', title: 'The twine net', text: 'Made from 30 twine (BUILD). A net takes two. Hold it, face the sea with someone standing by you, and press {A} until it is cast. The fish land on the sand. Whoever picks one up has it. It works only where the water ripples.' },
    { id: 'pole', title: 'The bamboo pole', text: 'Made from 2 bamboo and 3 twine (BUILD). Face the sea and press {A}. Drop the float and wait. The wait is long most times, short now and then. When the float goes under, press {A} at once. One fish a trip. Where the water ripples the wait is short.' },
    { id: 'fish', title: 'Spearfishing', text: 'With the spear in your hands, face the sea and press {A}. A fish comes by now and then as a shadow. Throw where it is going, not where it is. Three throws. A hit and you go back with it.' },
    { id: 'fire', title: 'Fire and cooking', text: 'A fire burns the wood you give it and then goes out. Sticks lie under big trees. Only flint lights it: the tribe flint, or the flint rock lying somewhere in your camp. Put the pot on, put food in, and come back when it is done.' },
    { id: 'pack', title: 'The backpack', text: 'It is a thing in the world, not a menu. You wear it on your back. Set it down and it stays there. What you find only goes in if it is with you. Only its owner can take from it or move it.' }
  ];
  G.goalText = function (f) {
    if (!hasMat()) return 'Weave a sleeping mat: BUILD, 3 pine leaves.';
    if (!f.matAt) return 'Lay your sleeping mat on clear ground. It is in the backpack.';
    return 'The set is open. Explore it. The host will call you when the game needs you.';
  };

  /* ---------------- HANDS (Tom, 2026-12-02) ----------------
     "dropping items and using items needs to be wayyy easier. what is the industry standard ways of doing it? my testers did
     not like just walking to a rock and cracking a coconut and then they had no idea what to do after." Picked: one thing in
     your hands, and a line at the bottom that always says what each button does with it. (Buttons: moves.js.)
       A   hit (Tom, 20:44-20:46): a thing lying in front goes into your bag. With a coconut in your hands at a rock it
           cracks it; food in your hands, it eats.
       A2  puts down what you hold; empty-handed it picks up what you face. (Until 2026-12-05 it reached out and the nearest
           thing flew to your hands: Tom dropped that for the Zelda way. grabNear, below, is no longer called.)
     Your backpack's view (MENU) can TAKE OUT a thing into your hands. The first time you hold each kind of thing, one line
     tells you what it is for. Things set down stay where you put them, for you (on the shared server: later). */
  const NOT_HELD = CAT.VIEWS.NOT_HELD();   // these go straight into the pack, kept secret (till 2026-12-07 the canteen was here too: it is a thing like any other now)
  /* THE TRAIL TORCH (Tom, 2026-12-06 and 12-07, by voice). One bamboo (2026-12-10; it was one bamboo and one frond), from the Build list. Built, it stands where it
     was built, unlit ("Starts unlit. You'd have to light it from another lit torch or light it from a campfire that's already
     lit"; "you would not be able to light a torch with a flint rock or a flint"). "You can plant a torch and then you can grab it
     and walk with it lit"; "picked up and moved and used but they just can't be destroyed"; "anyone can pick it up. That's the
     survivor way." Hands only: it never goes in a backpack. It burns out at dawn and is lit again with a husk (2026-12-10, below; it never burnt out before).
     Lit, planted or in your own hand, it lights the map a screen wide ("holding a torch while lit keeps the map lit around you").
     HOW: it is a thing like any other you hold: A in front of one picks it up, {A2} plants it in front of you. Holding one, A at a
     burning fire lights it, and A at another torch passes the flame whichever way it can go. */
  const TRAIL = CAT.VIEWS.TRAIL();
  /* IT BURNS OUT EACH NIGHT (Tom, 2026-12-10, 10:23 to 10:35: "What if they just burn out? and you have to relight them with another torch?";
     fed a coconut husk each night). A torch lit before the island's last dawn is out: the one in your hand here, the planted ones on the
     host's page (crew_score.js, torchTick). Lighting one burns a husk from the lighter's pack. */
  G.overlays.push(function torchOut() { if (G.tick % 30) return; const f = G.S && F(), S = crew.season, SC = window.SURVIVOR_SCHEDULE; if (!f || f.hand !== 'ttorch_l' || !S || !S.begun || !SC) return;
    if ((f.handLit || 0) < SC.islandDawn(S, Date.now(), CAT.TUNE.ttorch.nights)) { f.hand = 'ttorch'; wire.lastSent = ''; G.toast('THE TORCH BURNT OUT'); G.autosave(); } });
  /* TORCHES THAT WAIT FOR FREE HANDS, AND THE TRIBAL TORCH GOING OUT AT CAMP (Tom, 2026-12-07). A torch the host gives, or one handed
     back at Tribal while the hands were full, cannot go in the backpack any more: it comes to hand the moment the hands are free.
     And: "It goes home with them after every tribal", and, a minute later, "tribal torch goes out as soon as they exit the set." So it
     burned only on the Tribal set, out as you left. REPLACED 2026-12-14, 10:33 (the host's decision; Tom: "lit on the first tribal and then stay
     lit"; 10:53: "Lit until snuffed only"): lit once at Tribal's fire, it stays lit everywhere, even in the sea, until the host snuffs it. */
  const HANDS_ONLY = CAT.VIEWS.HANDS_ONLY();
  G.overlays.unshift(function torchTick() {
    if (G.tick % 20 || G.state.scene !== 'world' || !G.S || G.busy) return; const f = F();
    if (!f.hand) { const id = HANDS_ONLY.find(k => f[k] > 0); if (id) { f[id]--; f.hand = id; wire.lastSent = ''; G.autosave(); } }
    /* (2026-12-14, 10:33, the host's decision: the tribal torch stays lit until it is snuffed. It no longer goes out as you leave the set.) */
  });
  const holdable = id => !!WORD[id] && NOT_HELD.indexOf(id) < 0;
  const HAND_HINT = {
    ttorch: 'A trail torch. A fire and a husk light it.', ttorch_l: 'Lit. {A2} plants it.',
    coconut: 'In its husk. Face a rock and press {A} to husk it.', coconut_h: 'Husked. Face a rock and press {A} to crack it.', coconut_o: 'Open. Press {A} to drink and eat it.',
    fish: 'Cook it at the fire for a fuller belly.', grub: 'Cook it at the fire, or press {A} to eat it raw.', snail: 'Cook it at the fire.', crab: 'Cook it at the fire.', clam: 'Cook it at the fire.',
    cassava: 'It has to be cooked. Take it to the fire.', chicken: 'It has to be cooked. Take it to the fire.', egg: 'Cook it at the fire.',
    wood: 'For the fire. Face it and press {A}.', bamboo: 'For building. BUILD is in the backpack.',
    torch: 'Your torch. Dip it in the fire at Tribal Council.', torch_l: 'Lit until it is snuffed. At Tribal, put it in the holder behind a stump, then sit.'
  };
  const hand = () => F().hand || null;
  const front = () => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; return { x: P.tx + d[0], y: P.ty + d[1] }; };
  const fireAhead = q => { const l = lyingAt(G.mapId, q.x, q.y); return !!(l && l.item.indexOf('firepit') === 0); };
  const rockAhead = q => { const row = G.map.t[q.y]; return !!row && row[q.x] === 'r'; };
  const eatLevel = id => { const base = id.replace(/_[cod]$/, ''), d = FOOD[base]; if (!d) return null; return /_c$/.test(id) ? d.cooked : /_d$/.test(id) ? d.dried : /_o$/.test(id) ? d.raw : d.open ? -1 : d.raw; };
  function toHand(id) {                                          // a thing comes into your hands (what was in them goes in the pack first)
    const f = F();
    if (f.hand && !stow(true)) return false;
    f.hand = id; G.audio.sfx('select'); lifting = { t0: G.tick };
    f.handSeen = f.handSeen || {};
    if (!f.handSeen[id]) { f.handSeen[id] = 1; const h = HAND_HINT[id]; if (h && !/\{A|\{B/.test(h)) G.toast(h); }   // (a hint that names a button is not shown on the picture: the console line says it, 2026-12-13, 16:12)   // the first time only: after that the line at the bottom says it
    G.autosave(); return true;
  }
  function stow(quiet) {                                         // hands into the pack
    const f = F(), id0 = f.hand; if (!id0) return true;
    if (id0 === 'note') { JOURNAL.add(Object.assign({}, f.handNote || { by: '', text: '' })); f.hand = null; f.handNote = null; G.audio.sfx('select'); wire.lastSent = ''; G.autosave(); return true; }   // A NOTE IN THE HANDS GOES INTO THE JOURNAL (Tom, 2026-12-13, 07:03 and 16:01), its stamp kept
    if (lugged(id0)) { if (!quiet) G.toast('A ' + (BOXES[id0] || { name: LUG[id0] }).name + ' DOES NOT FIT IN A BACKPACK'); return false; }   // a container never goes in a container
    if (f.packAt) { if (!quiet) G.toast('NO BACKPACK ON YOU'); return false; }
    if (TRAIL[id0]) { if (!quiet) G.toast('A TRAIL TORCH IS CARRIED BY HAND'); return false; }   // hands only (Tom, 2026-12-07: "Trail torches, I want hands only")
    /* A TORCH IS CARRIED BY HAND (Tom, 2026-12-07: "I want tribe torches hands only too ... that would just get rid of the extinguishing in
       backpack rule, which has always felt to me unrealistic and kind of a backdoor"). It was: a lit torch put in the pack went out. */
    if (/^torch/.test(id0)) { if (!quiet) G.toast('A TORCH IS CARRIED BY HAND'); return false; }
    if (id0 === 'mat') { if (matCarried()) { if (!quiet) G.toast('ONE MAT IN A BACKPACK'); return false; } if (f.matAt) f.mat2 = 1; else f.mat = 1; f.hand = null; G.audio.sfx('select'); if (!quiet) G.toast('INTO YOUR BACKPACK: SLEEPING MAT'); G.autosave(); return true; }   // a mat in the hands goes to the mat's own place, if that is free: never a second one (2026-12-11)
    const id = id0;
    if (!OWNED[id] && !SPECIAL[id] && packRoom() < 1) { if (!quiet) G.toast('BACKPACK FULL'); return false; }   // nine slots, by this door too (the map and the canteen go to their pockets)
    f[id] = (f[id] || 0) + 1; f.hand = null; G.audio.sfx('select'); if (!quiet) G.toast('INTO YOUR BACKPACK: ' + WORD[id]); G.autosave(); return true;
  }
  function setDownHand() {                                       // hands onto the ground in front
    const f = F(), id = f.hand; if (!id) return false;
    if (Date.now() - justUp < 400) return true;                 // it came up on this same press of A2 (a container lifted from its view, the shelter's spot picked back up): the let-go of that press does not set it down again (Tom, 2026-12-13, 15:22: "it just throws it right back down on the ground immediately")
    const q = front(), ch = G.map.t[q.y] && G.map.t[q.y][q.x];
    if (PILLOWS[id]) { const here = ISLAND.where(G.mapId, q.x, q.y), who = matWhose(here); if (who && !G.survivorInHut(here.x, here.y) && pillowLay(matKey(here, who), here, id)) return true; }   // a pillow set down on a laid mat lies on it (in the hut: from the inside view)
    /* IN THE WATER (Tom, 2026-12-13, 07:07): set down in the pale shallows it lies on the bottom there, picked up standing, as on land; over the
       blue it sinks to the sea floor (picked up diving). A container keeps to land. */
    if (typeof ch === 'string' && (ch === 'W' || ch === 'L' || ch === 'K') && !lugged(id) && id !== 'note') { const w = ISLAND.where(G.mapId, q.x, q.y); f.hand = null; G.survivorSink(id, w.x, w.y); G.audio.sfx('door'); G.autosave(); return true; }
    const clear = typeof ch === 'string' && (PLAIN.includes(ch) || (SHALLOWS.includes(ch) && !lugged(id))) && !G.npcs.some(n => n.map === G.mapId && n.tx === q.x && n.ty === q.y) && !(G.WARPS[G.mapId] || []).some(w => w.x === q.x && w.y === q.y);
    if (!clear) { G.toast('NO ROOM THERE. FACE CLEAR GROUND.'); return true; }
    if (lugged(id)) { boxDown(q); return true; }
    if (NEEDS_BOX[id]) { f.hand = null; G.audio.sfx('bump'); G.toast('THE ' + (WORD[id] || 'THING') + ' SPILLS ON THE SAND. GONE. IT NEEDS A CONTAINER'); G.autosave(); return true; }   // it cannot lie loose (Tom, 2026-12-04)
    const rec = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { item: id }, id === 'note' ? { page: Object.assign({}, f.handNote || { by: meName(), text: '' }), owner: meName() } : {});   // a note set down keeps its page and whose it is (2026-12-13)
    if (id === 'note') f.handNote = null;
    f.hand = null; flying = { item: id, down: [q.x, q.y], t0: G.tick, n: 7 };                 // it is lowered to the ground in front, then lies there
    G.runScript(async () => { await G.wait(7); flying = null; groundAdd(rec); layAt(rec, id); G.audio.sfx('bump'); G.autosave(); });
    return true;
  }
  /* A2, MAGNET (Tom, 2026-12-02: "A2 to be tap out stretch and an item will magnet to your hand"). The nearest thing lying within
     MAGNET tiles (in front first) flies into your hands. Idols, notes and advantages go straight into the pack, as before. */
  const MAGNET = CAT.TUNE.reach.magnet;                          // (catalog.js, TUNE.reach)                                             // Tom, 2026-12-03: 2 "might be just a little bit too far". 1.5 reaches the tiles touching you, corners too, not two away
  const inReach = (dx, dy) => (dx || dy) && Math.hypot(dx, dy) <= MAGNET;
  let flying = null;                                             // { item, from: [x, y], t0, n } while a thing flies to the hands
  /* A TORCH IS ITS OWNER'S (Tom, 2026-12-04: "we would make the torches smart items that can't be stolen or given away", and one
     torch a player). One the host put out is anyone's to take, once; one a player has set down is theirs alone; and nobody
     picks up a second. true: this one is not yours to take (and it said so). */
  /* THE CANTEEN AND THE MAP ARE THEIR OWNER'S (Tom, 2026-12-07: "they can be dropped and picked up by the player. But they're smart
     items that can't be picked up or moved by another player"). true: not yours to take (and it said so). */
  const OWNED = CAT.VIEWS.OWNED(), SPECIAL = CAT.VIEWS.SPECIAL();   // SPECIAL: kept in the backpack's special space (packSlots)
  /* ZORRO'S SWORD IS HIS ALONE (Tom, 2026-12-13, 07:21: "Only Zorro can have the sword. It's just a prop for Zorro"): laid down, no player can
     take it up, and it is never given, traded or stolen (GIFT_NO) */
  const hostOnly = item => item === 'sword' && !G.HOSTMODE;
  function notYours(here, item) {
    if (hostOnly(item)) { G.audio.sfx('bump'); return true; }
    if (!OWNED[item]) return false; const g = ground().find(o => same(o, here));
    if (g && g.by && g.by !== 'HOST' && g.by !== 'ISLAND' && g.by !== meName()) { G.toast('THAT IS ' + String(g.by).toUpperCase() + '\'S ' + OWNED[item] + '.'); return true; }
    return false;
  }
  function notYourTorch(here, item) {
    if (!/^torch/.test(item)) return false; const f = F(), g = ground().find(o => same(o, here));
    if (g && g.by && g.by !== 'HOST' && g.by !== meName()) { G.toast('THAT IS ' + String(g.by).toUpperCase() + '\'S TORCH.'); return true; }
    if ((f.torch || 0) + (f.torch_l || 0) > 0 || /^torch/.test(f.hand || '')) { G.toast('YOU HAVE YOUR TORCH.'); return true; }
    return false;
  }
  function grabNear() {
    const f = F(), P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir];
    if (f.hand) return false;
    let best = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (!inReach(dx, dy)) continue; const x = P.tx + dx, y = P.ty + dy, l = lyingAt(G.mapId, x, y); if (!l || !WORD[l.item] || l.item === 'note') continue;   // (a note is taken only face to face: G.survivorNoteGrab)
      const score = Math.max(Math.abs(dx), Math.abs(dy)) * 10 - (dx * d[0] + dy * d[1]) * 3;      // near first, then in front
      if (!best || score < best.score) best = { x, y, item: l.item, score };
    }
    if (!best) return false;
    if (!holdable(best.item)) { const o = G.OBJECTS[G.mapId + ':' + best.x + ',' + best.y]; if (o) G.runScript(o); return true; }
    const here = ISLAND.where(G.mapId, best.x, best.y);
    if (notYourTorch(here, best.item) || hostOnly(best.item)) return true;
    liftAt(here); groundTake(here);
    flying = { item: best.item, from: [best.x, best.y], t0: G.tick, n: 9 };
    G.runScript(async () => { G.audio.sfx('move'); await G.wait(9); flying = null; toHand(best.item); });
    return true;
  }
  /* where things are drawn, on the screen: over the head (resting on the raised hands), and at the reaching hand in front */
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function bodyAt() { const P = G.player, at = G.at(P.tx, P.ty); return { x: at.x + P.mx * Math.round(P.prog), y: at.y + P.my * Math.round(P.prog) }; }
  /* HOW A THING IS HELD (Tom, 2026-12-02, 21:14: "What about holding it like how a Lego man holds things, or like how VeggieTales
     characters hold things?"), then "lego way is best" (21:18). Three were drawn side by side; G.SURVIVOR_HOLD picks one:
       'up'     over the head on both raised hands (the classic top-down games)
       'hand'   in one hand at the side, at hip height, like a Lego figure's C hand (the arm stays as it is)
       'float'  no arms: it hovers beside the body at chest height and bobs a little, like VeggieTales */
  let holdSide = 'right';                                       // the screen side a held thing is on, facing us or away: the last side he faced
  G.SURVIVOR_HOLD = G.SURVIVOR_HOLD || (() => { try { const h = new URLSearchParams(location.search).get('hold'); return ['up', 'hand', 'float', 'steady'].indexOf(h) >= 0 ? h : 'hand'; } catch (e) { return 'hand'; } })();   // Tom, 21:18: "lego way is best". The others stay to try: survivor.html?hold=up
  const holdStyle = () => G.SURVIVOR_HOLD;
  const overHead = () => {
    const b = bodyAt(), P = G.player, top = G.survivorHoldTop ? G.survivorHoldTop(P.style) : 1, by = top + 6, d = P.dir, st = holdStyle();
    if (d === 'left' || d === 'right') holdSide = d;            // facing us or away, it stays on the side he turned from (Tom, 21:26)
    const R = holdSide === 'right';
    if (st === 'steady') return d === 'left' ? { x: b.x + 1, y: b.y + by } : d === 'right' ? { x: b.x + 7, y: b.y + by } : d === 'up' ? { x: b.x + 8, y: b.y + by } : { x: b.x + 5, y: b.y + by + 1 };   // STEADY: it hardly moves as he turns round it (Tom, 2026-12-03); half in front of him when his back is to you
    if (st === 'hand') return d === 'left' ? { x: b.x - 2, y: b.y + by - 1 } : d === 'right' ? { x: b.x + 10, y: b.y + by - 1 } : d === 'up' ? { x: b.x + (R ? 8 : 0), y: b.y + by } : { x: b.x + (R ? 9 : -1), y: b.y + by };   // seen from behind it is in front of him: only its edge peeks out
    if (st === 'float') { const bob = (G.tick >> 4) & 1; return d === 'left' ? { x: b.x - 5, y: b.y + by - 3 - bob } : d === 'right' ? { x: b.x + 13, y: b.y + by - 3 - bob } : { x: b.x + (R ? 12 : -4), y: b.y + by - 3 - bob }; }
    return { x: b.x + 4, y: b.y + top - 7 };                    // an 8-dot thing whose bottom row sits on the top of the head
  };
  const atHand = () => { const b = bodyAt(), d = DIRV[G.player.dir] || [0, 1]; return { x: b.x + 4 + d[0] * 9, y: b.y + 5 + d[1] * 7 }; };
  let justUp = 0;
  let lifting = null;                                            // { t0 }: a thing just came into the hands and is going up over the head
  const LIFT = CAT.TUNE.hands.lift;                              // (catalog.js, TUNE.hands)
  G.overlays.push(function drawFlying() {
    const q = flying; if (!q || !G.player || !G.cam) return; const k = Math.min(1, (G.tick - q.t0) / q.n), e = 1 - (1 - k) * (1 - k);
    let a, b, hop = 0;
    if (q.down) { a = overHead(); const t = G.at(q.down[0], q.down[1]); b = { x: t.x + 4, y: t.y + 5 }; hop = 0; }            // set down: from over the head to the ground in front
    else { const t = G.at(q.from[0], q.from[1]); a = { x: t.x + 4, y: t.y + 5 }; b = atHand(); hop = Math.sin(k * Math.PI) * 7; }   // pulled in: an arc to the reaching hand
    G.SURVIVOR_VIEW.flying(a, b, e, hop, { item: q.item, shadow: !q.down });   // (the picture: story_art.js)
  });
  function grabAhead() {                                         // pick up what lies right in front into your hands. false: nothing there to take
    const f = F(), q = front(), l = lyingAt(G.mapId, q.x, q.y);
    if (!l || !WORD[l.item]) return false;
    if (/^bucket/.test(l.item) && /^canteen/.test(f.hand || '')) return false;
    if (l.item === 'firekit') return false;                     // the practice zone is a place, never carried (2026-12-13, 22:01)   // a canteen at a bucket: A trades water (handDo), it does not swap
    if (!holdable(l.item)) { const o = G.OBJECTS[G.mapId + ':' + q.x + ',' + q.y]; if (o) G.runScript(o); return true; }   // an idol, a note: into the pack, as before
    if (TRAIL[l.item] && TRAIL[f.hand] && l.item !== f.hand) {   // one of the two is burning: flame passes from torch to torch
      const here0 = ISLAND.where(G.mapId, q.x, q.y);
      if (carried('husk') < 1) { G.audio.sfx('bump'); G.toast('IT NEEDS A HUSK'); return true; }   // the one being lit burns a husk (Tom, 2026-12-10)
      f.husk--; doer('torch');   // (a quarter doer point a lighting, 2026-12-11)
      if (f.hand === 'ttorch_l') { const g = ground().find(o => same(o, here0)); if (g) { liftAt(here0); g.item = 'ttorch_l'; g.lit = Date.now(); layAt(g, 'ttorch_l'); crewSave(); } }
      else { f.hand = 'ttorch_l'; f.handLit = Date.now(); }
      G.audio.sfx('select'); G.flash && G.flash(2); G.toast('LIT'); wire.lastSent = ''; G.autosave(); return true; }
    const here = ISLAND.where(G.mapId, q.x, q.y);
    if (notYourTorch(here, l.item) || notYours(here, l.item)) return true;
    /* FULL HANDS (Tom, 2026-12-07): what you hold slips into the backpack when it can. When it cannot (no slot free, or a thing
       carried by hand like a torch) it is A STRAIGHT SWAP: it is set down on the spot the new thing came from. No words for it
       ("No short message." "The icons will speak for themselves too."). A container in the hands is too big to swap. */
    const held = f.hand; let swap = null;
    if (held && !stow(true)) { if (NEEDS_BOX[held]) return true;   // it would spill: nothing happens
      if (lugged(held)) { liftAt(here); groundTake(here); boxDown(q); toHand(l.item); return true; }   // A CONTAINER SWAPS TOO (Tom, 2026-12-07: "Let's follow the same rule. Let's do the swap"; "I don't want the messages for sure")
      swap = held; f.hand = null; }
    const g0 = ground().find(o => same(o, here)); liftAt(here); groundTake(here); if (l.item === 'ttorch_l') f.handLit = (g0 && g0.lit) || Date.now();
    if (swap) { const rec = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { item: swap }); groundAdd(rec); layAt(rec, swap); }
    toHand(l.item); return true;
  }
  /* A with something in your hands. Returns a scene to play, or null for A's ordinary job */
  /* ZORRO'S SWORD (Tom, 2026-12-13, 07:22 to 07:26): what a storm breaks, his swing breaks, one thing a swing; a player in front is knocked a
     square back (the host's page decides where they land: crew.js, zorroHeard). The sounds are the game's own: the swing, then a bump, as
     Break's. Anything else, the sword cuts as the machete does. true: the swing met something of these. */
  function zorroHits(q) {
    const w = ISLAND.where(G.mapId, q.x, q.y), d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[G.player.dir] || [0, 1];
    if (G.npcs.some(n => n.cast && n.map === G.mapId && n.tx === q.x && n.ty === q.y)) { if (chan) chan.postMessage({ t: 'zorro', act: 'knock', x: w.x, y: w.y, dx: d[0], dy: d[1] }); G.audio.sfx('bump'); return true; }
    const c0 = crewAt(G.mapId, q.x, q.y), c = c0 && c0.of ? crew.things.find(r => r.id === c0.of) || c0 : c0;
    if (c && ((BUILDS[c.kind] && BUILDS[c.kind].storm) || (c.kind === 'platform' && c.walls) || (c.kind === 'firepit' && c.until > Date.now()))) { if (chan) chan.postMessage({ t: 'zorro', act: 'break', id: c.id }); G.audio.sfx('bump'); return true; }
    const g = ground().find(o => same(o, w) && o.item === 'ttorch_l');
    if (g) { liftAt(w); g.item = 'ttorch'; layAt(w, 'ttorch'); crewSave(); G.audio.sfx('bump'); return true; }   // a lit trail torch goes out
    return false; }
  /* A BLADE IN THE HANDS SWINGS (Tom, 2026-12-03: "when you're holding a sword or a machete, pressing A needs to swing it"). The
     swing shows for SWING_N frames; whatever he faces gets the blade (a palm, a plant: the game's own use, as A always did). */
  let swingAt = -99, swingDir = 'down'; const SWING_N = CAT.TUNE.hands.swing;
  function handDo() {
    const f = F(), id = f.hand; if (!id) return null;
    { const q0 = front(), l0 = lyingAt(G.mapId, q0.x, q0.y), it = l0 ? l0.item : ''; if (it === 'table' || /^site/.test(it) || it === 'well' || it.indexOf('woodrack') === 0 || it.indexOf('torchstand') === 0 || boxKind(it)) return null; }   // furniture and containers open, whatever is in your hands: no swing, no bite
    /* the blade swings, and then the thing he faces is used. (Till 2026-12-06 the use never came: it was asked for from inside the
       swing's own script, and the engine starts no script while one runs. So a machete in the hands did not chop bamboo.) */
    if (BLADE[id]) return async () => { swingAt = G.tick; swingWall = Date.now(); swingDir = G.player.dir; wire.lastSent = ''; G.audio.sfx('move'); if (G.HOSTMODE && id === 'sword' && zorroHits(front())) return; const q = front(), o = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y) && G.objectAt ? G.objectAt(q.x, q.y) : null; if (o) await o(); };
    if (id === 'note') return async () => { await JOURNAL.read(f.handNote || { by: '', text: '' }); };   // a note in the hands: A reads it, full screen
    if (id === 'plans') return async () => { await placeMode('platform', { plans: true }); };   // the shelter plans in the hands: A marks out the spot (THE SHELTER PLANS)
    if (id === 'map') return () => openMap();                     // the map in the hands: A opens it
    if (id === 'hammock') { const h = HAMMOCK.handA(); if (h) return h; }   // the hammock at a palm: tie it (game_hammock.js)
    { const pa = HAMMOCK.pillowA(); if (pa) return pa; }          // a pillow onto a hammock
    /* THE TARP GOES ON A ROOFED SHELTER (2026-12-09; built 2026-12-13): tap A at it. From then its roof wears no more; it pays its full rate in rain
       as long as it is not worn. Break or the sword still takes the roof off; the tarp lands beside the shelter (crew.js breakOne). */
    if (id === 'tarp') { const q = front(), c0 = crewAt(G.mapId, q.x, q.y); if (c0 && c0.kind === 'shelter') return async () => { const r = bedRoot(c0), now = Date.now();
        if (r.wear && r.wear.tarp) { G.audio.sfx('bump'); return; }
        r.wear = Object.assign({ v: 0, t: now }, r.wear || {}, { tarp: now }); f.hand = null; bedsRelay(); crewSave(); G.audio.sfx('bump'); wire.lastSent = ''; G.autosave(); }; }
    /* A CANTEEN AT A BUCKET (Tom, 2026-12-13, 19:28: "using a to fill the canteen from the bucket, or put water into the bucket from a canteen"):
       an empty one fills from it; a full one pours into it, if there is room. Nobody drinks from the bucket. */
    if (id === 'canteen' || id === 'canteen_f') { const q = front(), w = ISLAND.where(G.mapId, q.x, q.y), g = ground().find(o => same(o, w) && /^bucket/.test(o.item));
      if (g) return async () => { const n = g.item === 'bucket_2' ? 2 : g.item === 'bucket_1' ? 1 : 0, m = id === 'canteen' ? n - 1 : n + 1;
        if (m < 0 || m > 2) { G.audio.sfx('bump'); return; }
        liftAt(w); g.item = 'bucket' + (m ? '_' + m : ''); layAt(w, g.item); f.hand = id === 'canteen' ? 'canteen_f' : 'canteen'; crewSave(); G.audio.sfx('select'); wire.lastSent = ''; G.autosave(); }; }
    if (id === 'canteen_f') return async () => { f.hand = 'canteen'; thirst().v = 1; G.audio.sfx('select'); wire.lastSent = ''; G.toast('THIRST: HIGH. ' + THIRST.pts[3] + ' AN HOUR'); G.autosave(); };   // the canteen in the hands: A drinks
    const q = front(), lvl = eatLevel(id);
    if (id === 'coconut' && rockAhead(q)) return () => work(q.x, q.y, 6, 'HUSK', async () => { f.hand = 'coconut_h'; f.husk = (f.husk || 0) + 1; G.audio.sfx('select'); G.toast('HUSK +1'); G.autosave(); });   // HUSKING, A STEP OF ITS OWN (Tom, 2026-12-10, 2026-12-11): the husk to your pack, the husked coconut kept or cracked
    if (id === 'coconut_h' && rockAhead(q)) return () => work(q.x, q.y, 6, 'CRACK', async () => { f.hand = 'coconut_o'; G.audio.sfx('win'); G.toast(HAND_HINT.coconut_o); G.autosave(); });
    if (/^torch/.test(id) && fireAhead(q)) return async () => { G.audio.sfx('bump'); G.toast('IT LIGHTS AT TRIBAL'); };   // the tribal torch is lit only at Tribal's fire (Tom, 2026-12-07)
    if (TRAIL[id] && fireAhead(q)) {                            // a trail torch at the camp fire: a burning fire lights it. No flint lights a torch (Tom, 2026-12-07)
      const w = ISLAND.where(G.mapId, q.x, q.y), pit = (crew.things || []).find(c => c.kind === 'firepit' && same(c, w)), lit = !!pit && lvlAt(pit, Date.now()) > 0;
      if (id === 'ttorch' && lit && carried('husk') < 1) return async () => { G.audio.sfx('bump'); G.toast('IT NEEDS A HUSK'); };   // a torch burns a coconut husk a night (Tom, 2026-12-10)
      if (id === 'ttorch' && lit) return async () => { f.husk--; doer('torch'); f.hand = 'ttorch_l'; f.handLit = Date.now(); G.audio.sfx('select'); G.flash && G.flash(2); G.toast('LIT'); wire.lastSent = ''; G.autosave(); };
      if (id === 'ttorch') return async () => { G.audio.sfx('bump'); G.toast('THE FIRE IS COLD'); };
      return async () => { await fireUse(q.x, q.y); }; }
    if (fireAhead(q)) { const c0 = crewAt(G.mapId, q.x, q.y); if (c0 && c0.up && tapGive(() => upWants(c0.up).some(k => carried(k) > 0))) return async () => tapGive(() => upGive(c0)); return async () => { stow(true); await fireUse(q.x, q.y); }; }          // the fire's own choices: feed it, cook
    const P = G.player, solid = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y);
    if (lvl != null && !solid) return async () => {
      if (lvl === -1) { if (!cut()) return say(id === 'coconut_h' ? 'Shut tight. Crack it on a rock first.' : 'In its husk. Husk it on a rock first.'); const whole = id === 'coconut'; f.hand = 'coconut_o'; if (whole) f.husk = (f.husk || 0) + 1; G.toast(whole ? 'OPEN. HUSK +1' : 'OPEN.'); return; }
      if (!lvl) return say('That has to be cooked first. Take it to the fire.');
      const B = belly(); if (stepOf(B.v) >= lvl) return say('You are too full for that. It would not fill you any more.');
      f.hand = null; B.v = lvl / 2; G.audio.sfx('select'); wire.lastSent = ''; G.toast('BELLY: ' + STEP_NAME[lvl] + '. ' + lvl + ' AN HOUR'); G.autosave();
    };
    return null;
  }
  /* the line along the bottom: what each button does right now. Shown while something is in your hands, or when something lies in front to grab */
  function handLine() {
    { const bk = G.survivorBook && G.survivorBook(); if (bk) return bk.cue || ''; }   // the journal open: what A and B do in it
    if (packView || tableView || boxView || placing) return viewCue;   // a view open: what A and B do in it (set as it is drawn)
    if (!G.player || G.busy || G.dlg || fishBox.fishing || G.state.scene !== 'world') return '';
    const id = hand(), q = front();
    if (G.survivorBidding()) return '{A} BID ' + CAT.TUNE.auction.step + '  HOLD {A} ALL IN';   // the auction
    { const hl = HAMMOCK.line(); if (hl) return hl; }             // the hammock: tie it, hang it, sit in it, its pillow
    if (id === 'tarp') { const c = crewAt(G.mapId, q.x, q.y); if (c && c.kind === 'shelter' && !(bedRoot(c).wear || {}).tarp) return '{A} PUT ON'; }
    if (id === 'canteen' || id === 'canteen_f') { const g = ground().find(o => same(o, ISLAND.where(G.mapId, q.x, q.y)) && /^bucket/.test(o.item)); if (g) { const n = g.item === 'bucket_2' ? 2 : g.item === 'bucket_1' ? 1 : 0; return id === 'canteen' ? (n ? '{A} FILL' : '') : (n < 2 ? '{A} POUR' : ''); } }
    const ag = agreeLine(q); if (ag) return ag;
    const of = offerLine(); if (of) return of;
    { const nl = G.survivorNoteLine(); if (nl) return nl; }       // a note lying there: read it; take it, if it is yours                   // facing a player: give, or take what they hold out                  // the shelter's spot, being agreed (THE SHELTER PLANS)
    const tgt = addTarget(), more = !!tgt && (tgt.site ? siteWants(tgt.site) : upWants(tgt.up.up)).some(k => (F()[k] || 0) > 0);   // the backpack has what it wants: HOLD A puts it all in
    if (!id) { const l = lyingAt(G.mapId, q.x, q.y); if (l && l.item === 'firekit') return '{A} PRACTISE'; if (l && WORD[l.item]) return '{A} TAKE'; if (l && boxKind(l.item)) return '{A} OPEN  {A2} GRAB'; if (l && /^chair/.test(l.item)) return '{A} SIT  {A2} GRAB'; return more ? 'HOLD {A} ADD' : ''; }
    const lvl = eatLevel(id), solid = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y);
    let a = '';
    if (/^(site|heap)/.test((lyingAt(G.mapId, q.x, q.y) || {}).item || '')) { let c = crewAt(G.mapId, q.x, q.y); if (c && c.kind === 'siteend') c = crew.things.find(k => k.id === c.of); a = c && c.kind === 'site' && !c.agree && tapGive(() => canGive(c)) ? 'ADD' : ''; }
    else if (isBed(crewAt(G.mapId, q.x, q.y))) { const b0 = crewAt(G.mapId, q.x, q.y), u = bedRoot(b0).up; a = u && tapGive(() => upWants(u).some(k => carried(k) > 0)) ? 'ADD' : b0.kind === 'shelter' && roofLook(b0) > 0 && carried('frond') >= CAT.TUNE.roof.mend ? 'MEND' : ''; }
    else if (id === 'coconut' && rockAhead(q)) a = 'HUSK'; else if (id === 'coconut_h' && rockAhead(q)) a = 'CRACK'; else if (fireAhead(q) && (crewAt(G.mapId, q.x, q.y) || {}).up && tapGive(() => upWants(crewAt(G.mapId, q.x, q.y).up).some(k => carried(k) > 0))) a = 'ADD'; else if (fireAhead(q)) a = id === 'wood' ? 'FIRE' : lvl != null ? 'COOK' : 'FIRE';
    else if (lvl != null && !solid) a = lvl > 0 ? 'EAT' : '';
    { const l = lyingAt(G.mapId, q.x, q.y); if (l && l.item === 'firekit') a = 'PRACTISE'; else if (l && WORD[l.item]) a = 'TAKE'; }                       // a thing lying in front comes first: A picks it up
    if (a === 'ADD' && more) return '{A} ADD  HOLD {A} ALL';
    if (!a && more) return 'HOLD {A} ADD  {A2} DROP';
    return (a ? '{A} ' + a + '  ' : '') + '{A2} DROP';
  }
  const lifted = () => !!hand() && (!lifting || G.tick - lifting.t0 >= LIFT);
  let heldAt = null;                                             // where the held thing is drawn, relative to his body (it slides there when he turns)
  /* THE PROMPT LEAVES THE SCREEN (Tom, 2026-12-03: "I do like the little prompt though, like A2 to drop or pick up ... What if
     the prompt for what to do was above the screen in that blank space?"). What each button does now is a small line on the
     console itself, off the game screen: above it where the phone leaves room, otherwise just under it. */
  /* EVERY BUTTON WORD IS ON THE CONSOLE LINE, NONE ON THE PICTURE (Tom, 2026-12-13, 16:12: "move all of those to the small line on the green
     console, so the game picture has no button words at all"). A view (the backpack, a table, a container, the build marker) says what A
     does and what B does here, not on its own foot. */
  let viewCue = '';
  function cueIs(act, b) { const a = /^A /.test(act || '') ? '{A} ' + act.slice(2) : ''; viewCue = (a ? a + '  ' : '') + '{B} ' + b; }
  G.overlays.push(function promptLine() { if (!(packView || tableView || boxView || placing)) viewCue = ''; showPrompt(handLine()); });
  let promptEl = null, promptWas = null;
  function showPrompt(line) {
    if (line === promptWas && promptEl) { placePrompt(); return; } promptWas = line;
    if (!promptEl) { promptEl = document.createElement('div'); promptEl.className = 'sv-prompt'; promptEl.setAttribute('aria-live', 'polite'); document.body.appendChild(promptEl); }
    /* parts two spaces apart; in each, a button's cap where {A} stands, with words before it ("HOLD {A} ADD", "PRESS {A} TO AGREE") or none at all ("WAITING ON TRIBEMATES") (2026-12-13) */
    const low = w => w.toLowerCase(), segs = (line || '').split(/\s{2,}/).map(t => t.trim()).filter(Boolean).map(t => { const m = /^([A-Z0-9 ]*?)\s*\{(A2|B2|A|B)\}\s*([A-Z0-9 ]*)$/.exec(t); if (!m) return low(t).replace(/^./, c => c.toUpperCase());
      const pre = low(m[1]).replace(/^./, c => c.toUpperCase()), post = pre ? low(m[3]) : low(m[3]).replace(/^./, c => c.toUpperCase()); return (pre ? pre + ' ' : '') + '<span class="cap">' + G.btn(m[2]) + '</span>' + post; });
    promptEl.innerHTML = segs.join('<span class="gap"></span>');
    promptEl.hidden = !segs.length; placePrompt();
  }
  function placePrompt() {
    if (!promptEl || promptEl.hidden || !G.cv) return; const r = G.cv.getBoundingClientRect(), h = promptEl.offsetHeight || 22, w = promptEl.offsetWidth || 90;
    /* UNDER THE SCREEN, JUST ABOVE THE BACKPACK, ON EVERY PHONE (Tom, 2026-12-13, 16:13: "I think I like them above the backpack"; "people don't
       really see it up there"). It was centred in the gap above the screen (2026-12-03). Centred over the backpack button, half way down the gap
       between the screen's rim and the button; with no room in that gap, beside the button, on whichever side has more room. */
    const bez = 10, pk = document.querySelector('.sv-pack'), b = pk && pk.getBoundingClientRect(), top0 = r.bottom + bez;
    let top = top0 + 6, mid = r.left + r.width / 2;
    if (b && b.width) { mid = b.left + b.width / 2; const gap = b.top - top0;
      if (gap >= h + 4) top = top0 + (gap - h) / 2;
      else { top = b.top + (b.height - h) / 2; const right = innerWidth - b.right, left = b.left; mid = right >= left ? Math.min(innerWidth - w / 2 - 4, b.right + 8 + w / 2) : Math.max(w / 2 + 4, b.left - 8 - w / 2); } }
    promptEl.style.top = Math.round(top) + 'px'; promptEl.style.left = Math.round(mid) + 'px';
  }
  /* THE RIGHT HAND (Tom, 2026-12-03: "a sample of Zorro where the sword always stays in his right hand"). A blade (the sword, a
     machete) is held in the right hand whichever way he faces: on our left when he faces us, on our right when he faces away,
     out in front facing right, and on his far side facing left, where his body hides part of it. Other things are held as
     before (G.SURVIVOR_HOLD). */
  const { heldPose, drawHeld } = G.survivorHeldArt({ BLADE, SWING_N, hold: () => holdStyle(), swingDir: () => swingDir });   // the pictures: story_art.js
  /* THE RECORD OF HOW SOMEONE LOOKS, as their game sends it (tellCrew) and as the other screens keep it. swing: when the last swing
     began (the clock), so another screen can play it from the same moment. */
  let swingWall = 0;
  G.survivorPose = () => { const f = F(), P = G.player, a = G.survivorActs ? G.survivorActs() : {}; return { hand: hand() || null, side: holdSide, swing: swingWall, swingDir, crouch: !!(G.survivorCrouching && G.survivorCrouching()), pack: !f.packAt, boat: !!f.boat, dir: P ? P.dir : 'down', kick: a.kick || 0, hit: a.hit || 0, dive: !!G.survivorDiving, raft: !!f.raft, mask: (f.snorkel || 0) > 0, hip: !!f.swordHip }; };
  G.survivorBlade = id => !!BLADE[id];
  /* the same drawing for anyone else: who is { style, dir, side, hand, swing, swingDir }; b and out as drawHeld */
  G.survivorDrawHeld = (who, b, out) => { if (!who || !who.hand || !G.itemIcon) return; const sw = who.swing ? Math.floor((Date.now() - who.swing) / (1000 / 60)) : -1; drawHeld(Object.assign({}, who, { sw }), b, out); };
  G.overlays.push(function drawHands() {
    if (!G.player || !G.cam || G.state.scene !== 'world') return;
    if (G.player.dir === 'left' || G.player.dir === 'right') holdSide = G.player.dir;   // remembered even with nothing in his hands
    const id = hand(), P = G.player;
    if (id && lifted()) {                                        // the thing, in his hand (HOW A THING IS HELD)
      /* STEADY (Tom, 2026-12-02: "walking with an item is super jumpy, item shoots around a bit, jittery"): where it sits is kept
         relative to his body, so walking never shakes it; and when he turns, it slides to its new place over a few frames
         instead of jumping (a thumb wobbling on the stick no longer flicks it from side to side). */
      const o = heldPose({ hand: id, dir: P.dir, side: holdSide, style: P.style }), b = bodyAt(), want = [o.x, o.y];   // the one pose (heldPose), slid to
      if (!heldAt || heldAt.id !== id) heldAt = { id, x: want[0], y: want[1] };
      const step = (a, z) => a === z ? a : a < z ? Math.min(z, a + 2) : Math.max(z, a - 2);
      heldAt.x = step(heldAt.x, want[0]); heldAt.y = step(heldAt.y, want[1]);
      drawHeld({ hand: id, dir: P.dir, side: holdSide, style: P.style, sw: G.tick - swingAt, swingDir }, b, null, { x: heldAt.x, y: heldAt.y });
    } else if (id) {                                             // just caught: it goes up from the hands in front to over the head
      const k = Math.min(1, (G.tick - lifting.t0) / LIFT), a = atHand(), b = overHead();
      G.SURVIVOR_VIEW.flying(a, b, k, 0, { item: id, shadow: false });   // (the same picture as a thing on its way to the hands)
    }
  });
  /* THE HOLDING DEMO (Tom, 2026-12-03: "could you build me a demo so I can test it out without having to set up a whole scenario
     of grabbing an item?"). survivor.html?demo=hold: once you are on the island you are set down on open sand holding a
     coconut. Walk and turn. Tap the strip at the top (or press Tab) to switch how it is held; it puts a coconut back in empty hands too. */
  const DEMO = (() => { try { return /[?&]demo=hold\b/.test(location.search); } catch (e) { return false; } })();
  if (DEMO) {
    const STY = [['steady', 'STEADY (NEW)'], ['hand', 'LEGO SIDE (NOW)'], ['up', 'OVERHEAD'], ['float', 'VEGGIETALES']];
    let ready = false;
    const next = () => { const i = STY.findIndex(q => q[0] === G.SURVIVOR_HOLD); G.SURVIVOR_HOLD = STY[(i + 1) % STY.length][0]; heldAt = null; if (!F().hand && !flying) F().hand = 'coconut'; G.audio.sfx('select'); };   // and if the hands are empty, a coconut again
    G.SURVIVOR_HOLD = 'steady';
    /* straight in: the demo presses A for you through the title screen and the opening, so the link lands you on the sand */
    const skip = setInterval(() => { const sc = G.state && G.state.scene;
      if (sc === 'world' && !G.dlg && !G.busy) { clearInterval(skip); return; }
      if (G.input && G.input.press) { G.input.press('demo', 'a'); setTimeout(() => G.input.release('demo'), 60); } }, 180);
    G.overlays.push(function holdDemo() {
      if (!G.player || G.state.scene !== 'world') return;
      if (!ready && !G.busy && !G.dlg && G.map && G.map.world) {
        ready = true; const m = G.map, P = G.player, PL = 'sgpeqyG';
        outer: for (let r = 1; r < 50; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; let ok = true;
          for (let j = -3; j <= 3 && ok; j++) for (let i = -3; i <= 3 && ok; i++) if (!m.t[y + j] || !PL.includes(m.t[y + j][x + i])) ok = false;
          if (ok && !G.npcs.some(n => n.map === G.mapId && Math.abs(n.tx - x) < 5 && Math.abs(n.ty - y) < 5)) { P.tx = x; P.ty = y; P.moving = false; break outer; } }
        F().hand = 'coconut'; F().handSeen = Object.assign(F().handSeen || {}, { coconut: 1 }); lifting = null;
      }
      const name = (STY.find(q => q[0] === G.SURVIVOR_HOLD) || STY[0])[1];
      G.SURVIVOR_VIEW.topBanner(name + ' - TAP HERE');
    });
    addEventListener('pointerdown', e => { if (e.target !== G.cv) return; const r = G.cv.getBoundingClientRect(); if ((e.clientY - r.top) * G.H / r.height < 14) { e.stopPropagation(); next(); } }, true);
    addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Shift') { e.preventDefault(); next(); } });
  }
  G.survivorHands = { hand, lifted, style: holdStyle, flying: () => flying, toHand, stow, setDown: setDownHand, grab: grabAhead, magnet: grabNear, doIt: handDo, line: handLine, MAGNET };

  /* what lies on a table shows on it, piled (Tom, 2026-12-04: "the icons can all overlap each other") */
  G.overlays.unshift(function drawTableTops() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || packView || tableView || boxView) return;
    crew.things.forEach(c => { if (c.kind !== 'table' || !c.spots || !c.spots.length) return;
      const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return; const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      G.SURVIVOR_VIEW.tableTop(at.x, at.y, c.spots); });   // (the picture: story_art.js)
  });
  /* every site shows what it needs: a bar for each resource, tagged with its picture, filling as it goes in */
  /* THE MINI MAP (Tom, 2026-12-06: "The mini map on the console view doesn't show ... It's very needed"). There was none: only the
     full SET MAP behind the backpack's MORE. Now a small square in the bottom left corner shows the ground around you from
     above: land and sea, a dot a chart square (six tiles), about 200 tiles across. You are the blinking dot in the middle.
     Your tribe's camp is a dot in its colour; when it is off the square, the dot sits on the edge towards it, so it always
     points the way home. (The size, the corner and the camp pointer are Claude's choices.) */
  /* THE MAP IN THE BACKPACK (Tom, 2026-12-06 and 2026-12-07, by voice). Of the mini map: "it seems like it's overpowered"; "suppress the
     mini map because I like it, but let's just get it out of there for now". So the mini map is switched off (MINI.on), not taken out.
     THE MAP IS A FIXED VIEW, LIT BY FIRE (7 December; it replaces the 6 December map that filled in where you walked and slid about):
       "I want to switch to a fixed view for the map. Almost like a glorified mini map that opens up the full screen. Showing a maybe
       double zoomed out view of where you are." Every tile is drawn at half size, so the sheet shows about two screens each way.
       "instead of automatically revealing where you've been it will only show where your torch was"; "one screen per torch". A fire
       shows the ground a screen wide round it (LIGHT.r tiles from it); the rest of the sheet is blank paper.
       "The campfire will be also a beacon to reveal." "A cold campfire also goes dark on the map, similar to torches."
       A lit trail torch does the same, planted or held lit in your own hand ("keeps the map lit around you").
       You are "a small red dot that doesn't blink". "a nice, cute little white border on it", "and a crease line", "a bit of a zigzag
       pattern to show it's an accordion". No sliding ("sliding the map might come later, depending on if the view looks a little
       rough"). A or B puts it away. */
  const MAPW = { x: 4, y: 4, w: 152, h: 136, t: 8, fold: 38 }, LIGHT = { r: CAT.TUNE.map.light };   // (catalog.js, TUNE.map)   // the sheet on the screen; t: screen dots to a tile (half size); r: tiles a fire or a lit trail torch lights each way. 8 (Tom, 2026-12-07: "I want the fifteen one": about 15 torches light a camp's working area; the camp fire "should match the torches"). It was 5, "one screen per torch"
  G.SURVIVOR_LIGHT = LIGHT;
  let mapView = null;
  function mapLights() {                                          // every fire that lights the map now: [x, y] on the world
    const out = [], now = Date.now();
    (crew.things || []).forEach(c => { if (c.map !== 'world') return; if (c.kind === 'firepit' && lvlAt(c, now) > 0) out.push([c.x, c.y, 'fire']); });
    ground().forEach(g => { if (g.map === 'world' && g.item === 'ttorch_l') out.push([g.x, g.y, 'torch']); });      // a lit trail torch, planted
    if (F().hand === 'ttorch_l' && G.islandPlace) { const at = G.islandPlace(); if (at.out) out.push([at.x, at.y, 'hand']); }   // and the one burning in your own hand
    return out;
  }
  const mapLit = (L, x, y) => L.some(q => (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) <= (LIGHT.r + 0.5) * (LIGHT.r + 0.5));
  async function openMap() {
    mapView = { t: G.tick }; G.input.clear(); G.audio.sfx('select');
    try { while (true) { await G.frame(); const b = G.input.pop(); if (b === 'b' || b === 'start' || b === 'a') break; } }
    finally { mapView = null; G.input.clear(); G.audio.sfx('select'); }
  }
  G.survivorMap = { open: openMap, view: () => mapView, win: MAPW, light: LIGHT, lights: mapLights, lit: (x, y) => mapLit(mapLights(), x, y), at: () => { const at = G.islandPlace(); return [at.x, at.y]; } };
  /* THE SET MAP. The rules say where he is and what is lit; story_art.js draws the sheet (G.SURVIVOR_VIEW.map). */
  G.overlays.push(function drawMap() {
    if (!mapView || !G.ISLAND_SET || !G.islandGround) return;
    const pk = F().packAt, pw = pk && pk.map === 'world' ? pk : pk ? ISLAND.where(pk.map, pk.x, pk.y) : null;   // your backpack's mark, yours only (Tom, 2026-12-12: "the backpack should have a marker")
    G.SURVIVOR_VIEW.map({ W: MAPW, at: G.islandPlace(), lights: mapLights(), lit: mapLit, pack: pw && pw.x != null ? { x: pw.x, y: pw.y } : null });
  });
  const MINI = { n: 33, x: 3, y: 144 - 33 - 3, on: false };                 // bottom left (Tom, 2026-12-06: "Mini map lower left in my mind")
  G.overlays.unshift(function drawMini() {
    if (!MINI.on) return;
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam || !G.islandSeaPic || !G.ISLAND_SET) return;
    const S = crew.season, me = S && Array.isArray(S.cast) && S.cast.find(c => c.name === meName()), tr = me && S.tribes && S.tribes[me.tribe], camp = tr && G.islandBeach && G.islandBeach(tr.camp);
    G.SURVIVOR_VIEW.mini({ pic: G.islandSeaPic(), at: G.islandPlace(), K: G.ISLAND_SET.k || 6, n: MINI.n, x: MINI.x, y: MINI.y, camp: camp ? { x: camp.x, y: camp.y, color: tr.color } : null });   // (the picture: story_art.js)
  });
  /* A TURNED ROCK LOOKS TURNED (Tom, 2026-12-06: "When a rock is turned over, it needs to turn over"; later the same day: "when you
     flip it, now it's like an upside down half dome with a flat top and a rounded bottom"). For the rest of the day a rock that
     was turned lies on its round back, flat damp underside up, so a tribe can see which rocks round camp were checked (Tom: "it
     would help with exploration for around your camp if you already see flipped rocks"). It rights itself the next day. The
     stone is story_art.js's own (G.survivorRockArt), drawn over the tile's ground. */
  (G.groundLays = G.groundLays || []).push(function drawTurned() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map) return; const R = rocks(), day = today();
    Object.keys(R).forEach(k => { if (R[k] !== day) return; const q = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: q[0], y: q[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const dark = G.map.t[r[2]] && G.map.t[r[2]][r[1]] === 'rk', gt = G.tiles && G.tiles[dark ? 'p' : 's'];
      G.SURVIVOR_VIEW.turnedRock(at.x, at.y, dark, gt); });   // (the picture: story_art.js)
  });
  /* A CUT PALM SHOWS IT (FRONDS, above): a living palm short of fronds is drawn over its tile with the pairs it has lost gone, so a
     tribe can see at a glance which palms have fronds to give and which is on its last. */
  (G.groundLays = G.groundLays || []).push(function drawStands() {                      // a cut stand shows it: fewer canes, then stumps
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorBambooArt) return; const bm = stands(), now = Date.now();
    Object.keys(bm).forEach(k => { if (!(bm[k] && bm[k][0] > 0)) return; const left = canesLeft(standNow(k, now)), n = Math.ceil(left * 3 / BAMBOO.each); if (n >= 3) return;
      const c = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: c[0], y: c[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; if (!(G.map.t[r[2]] && G.map.t[r[2]][r[1]] === 'm')) return;
      if (G.tiles && G.tiles.g) G.SURVIVOR_VIEW.put(G.tiles.g, at.x, at.y);
      G.survivorBambooArt(G.SURVIVOR_VIEW.pen(at), n); });
  });
  /* THE TOP HALF OF EVERY BAMBOO STAND (Tom, 2026-12-07: taller bamboo): drawn over the tile above the stand, after the people, so
     someone just behind a stand is partly hidden by it. Cut canes are gone from the top too. */
  let mTiles = null;
  G.overlays.unshift(function drawBambooTops() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorBambooTopPic || packView || (G.isIso && G.isIso())) return;
    if (!mTiles || mTiles.t !== G.map.t) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 'm') l.push([x, y]); }); mTiles = { t: G.map.t, l }; }
    const bm = stands(), now = Date.now();
    mTiles.l.forEach(([x, y]) => { const at = G.at(x, y - 1); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const w = ISLAND.where(G.mapId, x, y), k = w.x + ',' + w.y, left = bm[k] && bm[k][0] > 0 ? canesLeft(standNow(k, now)) : BAMBOO.each, n = Math.ceil(left * 3 / BAMBOO.each);
      if (n) G.SURVIVOR_VIEW.put(G.survivorBambooTopPic(n), Math.round(at.x), Math.round(at.y)); });
  });
  /* THE STONES SHOW ON THEIR PATCH, while there is one to take */
  let zTiles = null;
  (G.groundLays = G.groundLays || []).push(function drawStones() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorStonesArt || packView) return;
    if (!zTiles || zTiles.t !== G.map.t || zTiles.id !== G.mapId) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const t = String(row[x]).split('+')[0]; if (t === 'z' || t === 'zg') { const w = ISLAND.where(G.mapId, x, y); l.push([x, y, w.x + ',' + w.y, t === 'z']); } } }); zTiles = { t: G.map.t, id: G.mapId, l }; }
    const now = Date.now();
    zTiles.l.forEach(([x, y, k, beach]) => { const at = G.at(x, y); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; if (stoneLeft(k, beach, now) < 1) return;
      G.survivorStonesArt(G.SURVIVOR_VIEW.pen(at)); });
  });
  /* STICKS SHOW AT A FIREWOOD TREE'S FOOT, while it has any */
  let tTiles = null;
  (G.groundLays = G.groundLays || []).push(function drawSticks() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorSticksArt || !G.islandWood || packView) return;
    if (!tTiles || tTiles.t !== G.map.t || tTiles.id !== G.mapId) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 't' || row[x] === 'D') { const w = ISLAND.where(G.mapId, x, y); if (w.map === 'world' && G.islandWood(w.x, w.y)) l.push([x, y, 'world:' + w.x + ',' + w.y]); } }); tTiles = { t: G.map.t, id: G.mapId, l }; }
    const now = Date.now();
    tTiles.l.forEach(([x, y, k]) => { const at = G.at(x, y); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; const n = FIRE.perTree - stickNow(k, now)[0]; if (n < 1) return;
      G.survivorSticksArt(G.SURVIVOR_VIEW.pen(at), n); });
  });
  (G.groundLays = G.groundLays || []).push(function drawFronds() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorPalmArt) return; const pm = palms(), now = Date.now();
    Object.keys(pm).forEach(k => { const q0 = pm[k]; if (!q0 || q0[4] || !(q0[2] > 0)) return; const q = palmNow(k, now), left = frondsLeft(q); if (left >= FROND.each) return;
      const c = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: c[0], y: c[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const t = G.map.t[r[2]] && G.map.t[r[2]][r[1]], gt = G.tiles && G.tiles[t === 'Pg' ? 'g' : 's']; if (t !== 'P' && t !== 'Pg') return;
      if (gt) G.SURVIVOR_VIEW.put(gt, at.x, at.y);
      G.survivorPalmArt(G.SURVIVOR_VIEW.pen(at), left); });
  });
  /* the roof's look changes with the weather, with nobody touching it: look again every few seconds and lay it afresh when it has */
  let roofSeen = '';
  G.overlays.unshift(function roofWatch() { if (!G.S || (G.tick % 90)) return; const k = crew.things.filter(c => (c.kind === 'shelter' && !c.of) || c.kind === 'trap').map(c => c.id + (c.kind === 'trap' ? 't' + trapFish(c, Date.now()) : roofLook(c))).join(); if (k !== roofSeen) { roofSeen = k; bedsRelay(); crew.things.forEach(c => { if (c.kind === 'trap') { liftAt(c); layAt(c, thingTile(c)); } }); } });
  /* A SITE IS SOLID TILL IT IS FINISHED (Tom, 2026-12-12, 18:25: "It would stay solid until it's finished"). A marked-out thing already is (it
     lies on the ground); a platform with walls or a roof going up on it is too, every tile of it, till they are done (game_swim.js asks) */
  /* (2026-12-13: a finished platform with walls or a roof going up is NOT solid any more: it "keeps working at its old level", 2026-12-09.
     It was made solid with the sites on 2026-12-12; the "no standing on a half-done platform" of that day is the site, which lies on the ground.) */
  const aHeldAt = r => { if (!G.input.held('a') || !G.player) return false; const q = front(), b = crewAt(G.mapId, q.x, q.y); return !!b && isBed(b) && bedRoot(b) === r; };
  G.overlays.unshift(function drawSites() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || packView || tableView || boxView) return;
    crew.things.forEach(c0 => { const c = c0.kind === 'site' ? c0 : isBed(c0) && c0.up && ((barsUntil[c0.id] || 0) > Date.now() || aHeldAt(c0)) ? Object.assign({ map: c0.map, x: c0.x, y: c0.y }, c0.up) : null; if (!c) return;   // a thing marked out, or a roof going up on a platform
      const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return; const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      if (c0.agree) { G.SURVIVOR_VIEW.agreeSpot(at.x, at.y, (MK(c0.makes) || {}).wide || 1, c0.makes, G.tick); return; }   // the shelter's spot, being agreed: the faded outline, no bars yet
      const n = needOf(c), g = gotOf(c), ks = Object.keys(n);
      /* inside the marked-out square: a row for each resource, its picture then its bar. One row sits in the middle, two fill
         the square, a third stands on top. */
      /* the bars in the middle of the whole footprint, not on one end (Tom, 2026-12-12, 18:25); a roof or walls going up on a platform are
         marked out over the whole platform too */
      const wd = c0.kind === 'site' ? (MK(c0.makes) || {}).wide || 1 : (MK(c0.kind) || {}).wide || 1, mid = at.x + (wd - 1) * 8;
      /* WALLS OR A ROOF GOING UP: the bars stand just above the platform, which shows clear (Tom, 2026-12-13, 19:26: "should be above platform").
         A fresh site keeps them in its marked-out square. */
      const up = c0.kind !== 'site', rows = ks.length, y0 = up ? at.y - (rows > 1 ? 16 : 12) : at.y;   // (the last row ends at the platform's top edge)
      G.SURVIVOR_VIEW.site(mid, y0, ks.map(k => ({ id: k, part: Math.min(1, (g[k] || 0) / n[k]) }))); });   // (the picture: story_art.js)
  });
  /* the marker in the hand: a faded picture of the thing in a hollow outline, green where it can go and red where it cannot */
  G.overlays.push(function drawPlacing() {
    const q = placing; if (!q || G.state.scene !== 'world') return; const at = G.at(q.x, q.y);
    cueIs(q.ok ? 'A SET' : '', 'LET GO');
    G.SURVIVOR_VIEW.placing(at.x, at.y, { id: q.id, ok: q.ok, t: q.t, name: MK(q.id).name });   // (the picture: story_art.js)
  });
  /* A CONTAINER'S VIEW: the same split (G.SURVIVOR_VIEW.box) */
  G.overlays.push(function drawBox() {
    const q = boxView; if (!q) return; const f = F(), c = q.c, g = boxGrid(c), sl = boxSlots(c), nm = id => WORD[id] || (G.items[id] || {}).name || 'THING';
    let name = '', act = '';
    if (q.at === 'hand') { name = f.hand ? 'IN HAND: ' + (BOXES[f.hand] ? BOXES[f.hand].name : nm(f.hand)) : 'EMPTY HANDS'; act = f.hand && !BOXES[f.hand] && !OWNED[f.hand] && boxRoom(c, f.hand) > 0 ? 'A PUT IN' : ''; }
    else { const s = sl[q.k]; name = s ? nm(s[0]) + (s[1] > 1 ? ' X' + s[1] : '') : 'EMPTY'; act = s ? 'A TAKE' : ''; }
    cueIs(act, 'CLOSE');
    G.SURVIVOR_VIEW.box(Object.assign({ kind: c.kind, title: BOXES[c.kind].name, at: q.at, k: q.k, slots: sl, n: g.n, cols: g.cols, rows: g.rows, hand: f.hand, PV, name, act }, boxAt(g)));
  });
  /* THE TABLE VIEW. The rules say what lies where and word the lines at the foot; story_art.js draws it (G.SURVIVOR_VIEW.table). */
  G.overlays.push(function drawTable() {
    const q = tableView; if (!q) return; const f = F(), c = q.c, cap = BUILDS.table.spots;
    let name = '', act = ''; const nm = id => WORD[id] || (G.items[id] || {}).name || 'THING';
    if (q.at === 'hand') { name = f.hand ? 'IN HAND: ' + (BOXES[f.hand] ? BOXES[f.hand].name : nm(f.hand)) : 'EMPTY HANDS'; act = f.hand && !BOXES[f.hand] && !NEEDS_BOX[f.hand] && c.spots.length < cap ? 'A PUT ON TABLE' : ''; }
    else { const id = c.spots[q.r * TV.cols + q.k]; name = id ? nm(id) : 'EMPTY SPOT'; act = id ? 'A TAKE' : ''; }
    cueIs(act, 'CLOSE');
    G.SURVIVOR_VIEW.table({ at: q.at, r: q.r, k: q.k, spots: c.spots, cap, hand: f.hand, PV, TV, name, act });
  });
})();

/* ---------------- HOLD TO WALK (Tom, 2026-12-01) ----------------
   "press and hold around the character ... and he just follows the direction as i move around him. no circle or
   indicator. just the functionality."
   Press and hold anywhere on the game screen: the hero walks toward your finger, eight ways, and turns as you slide it
   round him. Close to him he walks, far from him he runs, right on him he stands still. Lift to stop. A quick tap
   still runs him to the spot, as before. Nothing is drawn.
   Story-side only: it uses the engine's own doors (G.input.press / release, G.pickTile, G.goTo). The engine's tap
   listener is on the same canvas, so this one listens a step earlier and hands a tap back by calling G.goTo itself. */
(function () {
  'use strict';
  const G = window.G, cv = G.cv, DIRS = ['up', 'down', 'left', 'right'];
  const { hold: HOLD_MS, slip: SLIP, still: STILL, run: RUN } = window.SURVIVOR_CATALOG.TUNE.touch;   // (catalog.js, TUNE.touch)          // ms before a press is a hold; dots of slide that make it one at once; dead middle; how far out is a run
  let hold = null;
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  const free = () => !!(G.cam && !G.cam.iso && !G.pointerGrab && !G.busy && !G.dlg && !G.listUI && G.state && G.state.scene === 'world' && G.player);
  function let_go() { DIRS.forEach(k => G.input.release('f:' + k)); G.input.release('f:run'); }
  function steer() {
    const P = G.player, px = P.tx * 16 + P.mx * Math.round(P.prog) - G.cam.x + 8, py = P.ty * 16 + P.my * Math.round(P.prog) - G.cam.y + 8;
    const dx = hold.x - px, dy = hold.y - py, d = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy), want = {};
    if (d >= STILL) { if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1; }
    DIRS.forEach(k => { if (want[k]) G.input.press('f:' + k, k); else G.input.release('f:' + k); });
    if (d > RUN) G.input.press('f:run', 'b'); else G.input.release('f:run');        // far from him: run (the same as holding B)
  }
  addEventListener('pointerdown', e => {
    if (e.target !== cv || e.shiftKey || e.altKey || !free()) return;                // SHIFT+click still teleports (the engine's testing aid)
    e.stopPropagation();
    const [x, y] = spot(e); hold = { id: e.pointerId, x, y, x0: x, y0: y, t: Date.now(), on: false };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  }, true);
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const [x, y] = spot(e); hold.x = x; hold.y = y;
    if (!hold.on && Math.hypot(x - hold.x0, y - hold.y0) > SLIP) hold.on = true;
  }, true);
  const end = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold; let_go(); hold = null;
    if (!h.on && e.type === 'pointerup' && free()) {                                // a quick tap: run there, as before
      const at = G.pickTile(h.x0, h.y0);
      if (G.challengeOn) straight(at.x, at.y); else G.goTo(at.x, at.y);
    }
  };
  /* IN A CHALLENGE the game must not solve the island for the player (DESIGN.md, a standing rule). A tap then walks
     him straight at the spot and he stops at the first thing in his way. No route is found. */
  let line = null;
  function straight(tx, ty) { line = { tx, ty, map: G.mapId, t: 0 }; if (G.run) G.run = null; }
  function walkLine() {
    const P = G.player, dx = line.tx - P.tx - (P.moving ? P.mx : 0), dy = line.ty - P.ty - (P.moving ? P.my : 0), ax = Math.abs(dx), ay = Math.abs(dy), want = {};   // counted from the tile he is stepping onto, so he does not take one step too many
    if ((!dx && !dy) || line.map !== G.mapId || ++line.t > 900) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; }
    const here = P.tx * 4096 + P.ty;                                                // stood on the same tile for ten frames: something is in the way, so stop
    if (!P.moving) { if (line.at === here && ++line.stuck > 10) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; } if (line.at !== here) { line.at = here; line.stuck = 0; } }
    if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1;
    DIRS.forEach(k => { if (want[k]) G.input.press('l:' + k, k); else G.input.release('l:' + k); });
  }
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  /* THE BACKPACK VIEW COVERS THE GAME (Tom, 2026-12-04: "the sword was visible on the character thru the backpack view"). It was
     drawn before the held thing, the fires and the belly marks, so they showed through it. It is drawn after them now. */
  { const i = G.overlays.findIndex(f => f.name === 'drawPack'); if (i >= 0) G.overlays.push(G.overlays.splice(i, 1)[0]); }
  G.overlays.push(function holdToWalk() {                       // draws nothing: it turns the hero toward the finger every frame, since he moves under it
    if (line && (hold || !free())) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); }
    if (line) walkLine();
    if (!hold) return;
    if (!free()) { let_go(); hold.on = false; hold.t = Infinity; return; }           // a talk or a scene started: stop, and do not start again on this press
    if (!hold.on && Date.now() - hold.t > HOLD_MS) { hold.on = true; if (G.run) G.run = null; }
    if (hold.on) steer();
  });
})();
