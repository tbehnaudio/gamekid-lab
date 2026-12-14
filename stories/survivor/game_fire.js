/* FIRE AND COOKING (split out of data.js, 2026-12-10: one subject, one file). The fire's level and wood, the pot, sticks
   under the big trees, lighting with the flint. Rules only: pictures in story_art.js, numbers in catalog.js.
   data.js calls this where the lines used to stand (window.SURVIVOR_G_FIRE). HOST: what this file reads of data.js. */
window.SURVIVOR_G_FIRE = function (HOST) {
  'use strict';
  const G = window.G; const CAT = window.SURVIVOR_CATALOG;  const say = (t, o) => G.say(t, o);
  /* ---------------- FIRE AND COOKING (Tom, 2026-12-01 and 02) ----------------
     "The pot actually has function." "Fire goes out when it is not fed firewood. A fully fuelled fire lasts 8 real hours."
     "Every tribe must be able to start a fire without the tribe flint, but painstakingly." The pattern: the tool makes it
     quick; there is always a slow way without.
     - A FIRE PIT is a thing the host places (building one from stone comes with building). It belongs to everyone who can
       reach it. What it holds is kept with it: sticks waiting (wood), the time it burns until (until), the pot (pot) and
       what is in the pot (food). So every player sees the same fire.
     - FIREWOOD is gathered by hand under big trees and among mangroves. Each stick burns FIRE.stick hours; a fire holds
       FIRE.hours at most.
     - LIGHTING: the tribe's flint (a smart item) lights it at once, any time. A loose flint (one the host hid or gave: the
       "wild flint") lights it once and is used up. With no flint: no fire (rubbing sticks went on 2026-12-07; see THE FLINT ROCK).
     - THE POT goes on the fire and stays there. It holds FIRE.pot things. Each cooks for its own minutes (FOOD.cook), and
       only while the fire burns: if the fire goes out the cooking waits. Cooked food is taken out into the backpack.
     All the numbers are here to be turned. */
  /* THE FIRE KEEPS SCORE, AND THE POT COOKS IN BATCHES (Tom, 2026-12-02, by voice).
     - THREE LEVELS, by how much wood is in it: low, medium, high (thirds of a full fire). The tribe earns 1, 2 or 3 points
       an hour while it burns: "the keeping the fire burning in itself could be sort of like a belly." Around the clock:
       "The server is the server."
     - A HOTTER FIRE COOKS FASTER: today's time on low, quicker on medium, twice as fast on high. Never slower.
     - THE POT HAS ONE PLACE FOR EACH PERSON AT THE FIRE, up to three. The count is taken when food goes in.
     - BATCHES: load the pot, start it, and nothing can be added while it cooks. Anyone at the fire can stop it: that takes
       it off the flame and the clock starts over. One clock for the whole pot, set by its slowest thing.
     - Anyone at the fire can take the cooked food out. It never spoils.
     pts: points an hour at each level. cook: how fast it cooks at each level. near: how many steps away still counts as
     "at the fire". */
  const FIRE = (f => HOST.K === 1 ? f : Object.assign({}, f, { hours: f.hours * HOST.K, stick: f.stick * HOST.K, regrow: f.regrow * HOST.K, pts: f.pts.map(p => p / HOST.K) }))(CAT.VIEWS.FIRE());   // (a game day stretches how long wood burns and comes back, and pays by the game hour; cooking stays in real minutes)                                 // (catalog.js: TUNE.fire, and what a tree gives from RESOURCES.tree)
  G.SURVIVOR_FIRE = FIRE;
  const HOUR = 3600000;
  const potOn = c => !!c.pot;                                    // is the pot on this fire?
  /* RAIN KNOCKS THE FIRE DOWN (Tom, 2026-12-10: "It knocks it down, so it can't get to full power"; "I think steady sounds right"; "It's not
     too punishing, but it's flavor"). While it rains a fire is no higher than FIRE.rain: it pays and cooks at that level. Wood burns as usual. */
  const lvlWood = (c, now) => { const h = ((c.until || 0) - now) / HOUR; return h <= 0 ? 0 : h > FIRE.hours * 2 / 3 ? 3 : h > FIRE.hours / 3 ? 2 : 1; };   // what the wood makes of it
  /* THE LADDER (Tom, 2026-12-10, 06:49: "a clear ladder"): clear, a fire can roar (3); rain holds it to FIRE.rain (steady); a storm to FIRE.storm (low). */
  const capAt = now => [3, FIRE.rain, FIRE.storm][CAT.rain.level(HOST.crew.weather, now)];
  const rainNow = now => CAT.rain.at(HOST.crew.weather, now);
  const lvlAt = (c, now) => Math.min(lvlWood(c, now), capAt(now));
  /* how much burning there was between two moments, each bit of time weighed by the level the fire was at then (W: a weight
     for each level). The fire only ever burns down between feedings, so its level at any past moment is known from "until". */
  function burned(c, t0, t1, W) {
    const u = c.until || 0; t1 = Math.min(t1, u); if (!(t1 > t0)) return 0;
    const tH = u - FIRE.hours * 2 / 3 * HOUR, tM = u - FIRE.hours / 3 * HOUR;
    const one = (p0, p1, W) => { const seg = (a, b) => Math.max(0, Math.min(b, p1) - Math.max(a, p0)); return W[3] * seg(-Infinity, tH) + W[2] * seg(tH, tM) + W[1] * seg(tM, u); };
    const WX = HOST.crew.weather; if (!WX || !((WX.rain || []).length || (WX.storm || []).length)) return one(t0, t1, W);
    const capW = top => W.map((w, i) => W[Math.min(i, top)]);                                          // in rain or a storm: each level weighs as the weather's top level at most
    return CAT.rain.parts(WX, t0, t1).reduce((a, p) => a + one(p[0], p[1], p[3] ? capW([3, FIRE.rain, FIRE.storm][p[3]]) : W), 0);
  }
  const BIG = CAT.TUNE.bigfire, cookW = c => c.big ? FIRE.cook.map(w => w * BIG.cook) : FIRE.cook;   // THE BIG FIRE COOKS FASTER, no more points (catalog.js, BUILDS.bigfire)
  function settle(c, now) {                                      // bring the fire's score and the pot's cooking up to this moment (always before the wood changes)
    if (c.scored == null) c.scored = now;
    c.score = (c.score || 0) + burned(c, c.scored, now, FIRE.pts) / HOUR; c.scored = now;
    c.until0 = c.until || 0; c.since = now;                           // how it burned up to now (the host's score pays one fire a tribe, and needs to know how each burned: crew.js, firePaid)
    if (c.batch) { c.batch.done = Math.min(c.batch.need, c.batch.done + burned(c, c.batch.last, now, cookW(c))); c.batch.last = now; }
    if (c.food) c.food = c.food.map(q => ({ id: q.id, by: q.by }));                                  // (food put in before batches came: its own clocks are dropped)
  }
  const batchDone = (c, now) => !!c.batch && c.batch.done + burned(c, c.batch.last, now, cookW(c)) >= c.batch.need - 1;
  const batchLeft = (c, now) => { if (!c.batch) return 0; const w = c.batch.need - c.batch.done - burned(c, c.batch.last, now, cookW(c)); return Math.max(0, w / (cookW(c)[lvlAt(c, now)] || 1)); };   // real time still to go, at the heat it has now
  G.survivorFire = { level: lvlAt, settle, done: batchDone, left: batchLeft, potOn, score: (c, now) => (c.score || 0) + burned(c, c.scored == null ? now : c.scored, now, FIRE.pts) / HOUR };
  const treeKey = (x, y) => { const at = HOST.ISLAND.where(G.mapId, x, y); return at.map + ':' + at.x + ',' + at.y; };
  /* STICKS ARE SHARED, AND COME BACK LIKE EVERYTHING ELSE (Tom, 2026-12-08: one regrowth system for every plant). A tree's sticks were each
     player's own record, so one player emptying a tree left it full for the next; they are the crew's now (crew.sticks), on the one rule. */
  const sticks = () => HOST.crew.sticks || (HOST.crew.sticks = {});
  const stickNow = (k, now) => { const q = sticks()[k] || [0, 0]; return CAT.grow(q[0], q[1], FIRE.perTree, FIRE.gaps, now, HOST.DAY_MS); };
  function sticksLeft(x, y) { return stickNow(treeKey(x, y), Date.now())[0] < FIRE.perTree; }
  /* is it one of the firewood trees? On the island a camp has so many (catalog.js, RESOURCES.tree; world.js marks them); off it, every tree is. */
  const woodTree = (x, y) => { const at = HOST.ISLAND.where(G.mapId, x, y); return at.map !== 'world' || !G.islandWood || G.islandWood(at.x, at.y); };
  G.survivorCrew = () => HOST.crew;                                    // the crew's shared list (tests)
  G.survivorSticks = (x, y) => (G.islandWood && !G.islandWood(x, y)) ? 0 : FIRE.perTree - stickNow('world:' + x + ',' + y, Date.now())[0];   // by island tile (tools, tests, the computer players)
  function sticksTook(x, y) { const k = treeKey(x, y), now = Date.now(), q = stickNow(k, now); sticks()[k] = CAT.take(q[0], q[1], now); HOST.crewSave(); }
  const mins = ms => Math.max(1, Math.ceil(ms / 60000));
  const burnWord = (c, now) => { const h = (c.until - now) / HOUR; return h >= 1 ? 'About ' + Math.round(h) + (Math.round(h) === 1 ? ' hour' : ' hours') + ' of wood left.' : 'Under an hour of wood left.'; };
  const LVL_WORD = ['', 'The fire is burning low.', 'The fire burns steady.', 'The fire is roaring.'];
  async function fireUse(x, y) {
    const c = HOST.crewAt(G.mapId, x, y); if (!c) return;
    const f = HOST.F(), now = Date.now(), lit = c.until > now, key = treeKey(x, y), done = () => { HOST.crewSave(); G.syncIsland(); HOST.wire.lastSent = ''; G.autosave(); };
    if (c.pot && !potOn(c)) c.pot = null;
    c.food = c.food || []; settle(c, now);
    const bucketW = () => { const h = f.hand && /^bucket/.test(f.hand) ? f.hand : f.bucket_2 > 0 ? 'bucket_2' : f.bucket_1 > 0 ? 'bucket_1' : ''; return h === 'bucket_2' ? 2 : h === 'bucket_1' ? 1 : 0; };   // loads in the bucket you hold (or carry)
    const pot = potOn(c), cooking = !!c.batch, cooked = batchDone(c, now), raw = Object.keys(HOST.FOOD).filter(id => HOST.FOOD[id].cooked && f[id] > 0), opts = [];
    const here = 1 + G.npcs.filter(n => n.cast && n.map === G.mapId && Math.max(Math.abs(n.tx - x), Math.abs(n.ty - y)) <= FIRE.near).length, places = Math.min(FIRE.pot, here);   // one place in the pot for each person at the fire
    if (!lit && c.wood > 0) opts.push('LIGHT IT');
    if (f.wood > 0) opts.push('ADD FIREWOOD');
    if (pot && cooked) opts.push('TAKE FOOD OUT');
    else if (pot && cooking) opts.push('STOP COOKING');
    else if (pot) {
      if (raw.length && c.food.length < FIRE.pot) opts.push('PUT FOOD IN');
      if (f.canteen_f > 0 && (c.water || 0) < FIRE.water) opts.push('POUR WATER IN');
      if (bucketW() > 0 && (c.water || 0) < FIRE.water) opts.push('POUR THE BUCKET IN');   // THE BUCKET: one bucket is one batch (2026-12-13, 13:59)
      if (c.food.length) opts.push('START COOKING', 'EMPTY THE POT'); else opts.push('TAKE THE POT');
    }
    else if (HOST.hasTool('pot')) opts.push('PUT THE POT ON');
    opts.push('LOOK', 'BACK');
    const i = await G.ask(opts, { ui: 'journal', rows: Math.min(opts.length, 6) }), pickd = i < 0 ? 'BACK' : opts[i];
    if (pickd === 'LOOK') {
      if (lit && lvlWood(c, now) > capAt(now)) await say(CAT.rain.level(HOST.crew.weather, now) === 2 ? 'The storm holds it down.' : 'The rain holds it down.');
      await say(lit ? LVL_WORD[lvlAt(c, now)] + ' ' + burnWord(c, now) : c.wood > 0 ? 'A cold fire pit. Sticks in it: ' + c.wood + '. It needs lighting.' : 'A cold fire pit. It needs firewood.');
      if (pot && !c.food.length) await say((c.water || 0) > 0 ? 'The pot is on it. Water in it: ' + c.water + ' of ' + FIRE.water + '.' : 'The pot is on it, empty.');
      if (pot && c.food.length) await G.panel('IN THE POT', c.food.map(q => HOST.WORD[q.id]).join('\n') + '\n\n' + (cooked ? 'DONE. TAKE IT OUT.' : !cooking ? 'NOT STARTED YET.' : lit ? 'COOKING. ABOUT ' + mins(batchLeft(c, now)) + ' MIN.' : 'WAITING. THE FIRE IS OUT.'));
      return;
    }
    if (pickd === 'ADD FIREWOOD') {
      if (lit) { if (c.until - now > (FIRE.hours - FIRE.stick / 2) * HOUR) return say('The fire is piled high. It will take no more.'); c.until = Math.min(now + FIRE.hours * HOUR, c.until + FIRE.stick * HOUR); }
      else { if (c.wood >= FIRE.hours / FIRE.stick) return say('The pit is full of sticks. Light it.'); c.wood = (c.wood || 0) + 1; }
      f.wood--; HOST.deed('fire'); HOST.doer('wood'); G.audio.sfx('move'); G.toast(lit ? 'WOOD ON THE FIRE' : 'STICKS IN THE PIT: ' + c.wood); return done();
    }
    if (pickd === 'LIGHT IT') {
      const mine = HOST.hasTool('flint');                            // THE FLINT IS KEPT (2026-12-07: with the rack gone, the flint a tribe is given is its flint for good; only the flint ROCK is spent)
      /* ONLY FLINT LIGHTS A FIRE (Tom, 2026-12-07: "rubbing sticks goes away because only the flint is going to be the mechanic, whether it
         be the hidden flint or the flint that you have"). The tribe's flint lights it any time; a loose flint or the camp's flint
         rock lights it once and is spent. Rubbing two sticks (30 presses) is gone. */
      /* THE MAP ONLY EVER SPAWNS ONE (Tom, 2026-12-07: "a host could give a flint rock ... it would be a one-time use" "but the map
         can only have one spawn in"). A rock the host gave is its own thing (flintrock_g): it is spent first, and no other turns up for it. */
      /* A FLINT ROCK IN YOUR HANDS LIGHTS IT TOO (Tom, 2026-12-07, a bug: he held the camp's flint rock and could not use it). */
      const held = f.hand === 'flintrock_g' ? 'g' : f.hand === 'flintrock' ? 'r' : null;
      const given = !mine && !(f.flint > 0) && (f.flintrock_g > 0 || held === 'g'), rock = !mine && !(f.flint > 0) && (given || f.flintrock > 0 || held === 'r');
      if (!mine && !(f.flint > 0) && !rock) return say('No flint.');
      if (given) { if (held === 'g') f.hand = null; else f.flintrock_g--; } else if (rock) { if (held === 'r' && !(f.flintrock > 0)) f.hand = null; else f.flintrock--; }   // the flint rock is good for one fire (the one in the pack first)
      c.until = now + c.wood * FIRE.stick * HOUR; c.wood = 0; G.audio.sfx('win'); G.toast(rock ? 'LIT. THE FLINT ROCK IS SPENT' : 'THE FIRE IS LIT'); G.unlock('fire');
      if (rock && !given) HOST.flintAgain(c.x, c.y);                            // and another turns up somewhere in the camp
      return done();
    }
    if (pickd === 'PUT THE POT ON') {
      if (f.hand === 'pot') f.hand = null; else f.pot--; c.pot = { loose: true };
      G.audio.sfx('move'); G.toast('THE POT IS ON THE FIRE'); return done();
    }
    if (pickd === 'TAKE THE POT') {
      if (!HOST.gain('pot')) return done();                             // no free square, no free hand: nothing happens
      c.pot = null; c.water = 0; G.audio.sfx('select'); G.toast('YOU TAKE THE POT'); return done();   // (any water in it is tipped out)
    }
    if (pickd === 'PUT FOOD IN') {
      if (c.food.length >= places) return say(here === 1 ? 'Alone at the fire, the pot takes one thing at a time. With more of you here it takes more.' : 'The pot takes one thing for each of you at the fire. It is full for now.');
      const j = await G.ask(raw.map(id => HOST.WORD[id] + ' X' + f[id]), { ui: 'journal', rows: Math.min(raw.length, 6) }); if (j < 0) return;
      const id = raw[j];
      f[id]--; c.food.push({ id, by: HOST.meName() });
      G.audio.sfx('move'); G.toast(HOST.WORD[id] + ' IN THE POT'); return done();
    }
    /* COOKING THAT NEEDS WATER (Tom, 2026-12-09: "What if more things is cooking required water and the pot required two canteen loads of
       water ... a reason to go to the well with somebody"; built 2026-12-10). What is boiled (rice, cassava: catalog.js, food.boil) needs the
       pot filled first: FIRE.water canteens a batch, poured in one at a time by anyone. Fish and grubs cook as they did. It replaces
       rice's one canteen a portion. */
    if (pickd === 'POUR THE BUCKET IN') {
      const n = Math.min(bucketW(), FIRE.water - (c.water || 0)), left = bucketW() - n, to = 'bucket' + (left ? '_' + left : '');
      if (f.hand && /^bucket/.test(f.hand)) f.hand = to; else { const k = f.bucket_2 > 0 ? 'bucket_2' : 'bucket_1'; f[k]--; f[to] = (f[to] || 0) + 1; }
      c.water = (c.water || 0) + n; G.audio.sfx('move'); G.toast('WATER IN THE POT: ' + c.water + ' OF ' + FIRE.water); return done();
    }
    if (pickd === 'POUR WATER IN') {
      f.canteen_f--; f.canteen = (f.canteen || 0) + 1; c.water = (c.water || 0) + 1;
      G.audio.sfx('move'); G.toast('WATER IN THE POT: ' + c.water + ' OF ' + FIRE.water); return done();
    }
    if (pickd === 'START COOKING') {
      if (!lit) return say('Light the fire first. Nothing cooks on a cold fire.');
      const wet = c.food.some(q => HOST.FOOD[q.id].boil);
      if (wet && (c.water || 0) < FIRE.water) return say('That needs water in the pot: ' + FIRE.water + ' canteens. It has ' + (c.water || 0) + '.');
      if (wet) c.water -= FIRE.water;
      const need = Math.max.apply(null, c.food.map(q => HOST.FOOD[q.id].cook)) * 60000;      // one clock, set by the slowest thing in the pot
      c.batch = { need, done: 0, last: now, wet }; G.audio.sfx('select'); G.toast('COOKING. ABOUT ' + mins(batchLeft(c, now)) + ' MIN'); return done();
    }
    if (pickd === 'STOP COOKING') { if (c.batch && c.batch.wet) c.water = (c.water || 0) + FIRE.water; c.batch = null; G.audio.sfx('move'); G.toast('POT OFF THE FLAME'); await say('The clock starts over. Put more in if you like, then start it again.'); return done(); }
    if (pickd === 'EMPTY THE POT') {
      if (f.packAt) return say('Your backpack is not with you. It stays in the pot.');
      let n = 0; while (c.food.length && HOST.gain(c.food[0].id)) { c.food.shift(); n++; } if (!n) return done();   // what does not fit stays in the pot
      G.audio.sfx('select'); G.toast('YOU TAKE IT BACK OUT, RAW'); return done();
    }
    if (pickd === 'TAKE FOOD OUT') {
      if (f.packAt) return say('Your backpack is not with you. The food stays in the pot.');
      const one = c.food[0]; let n = 0; while (c.food.length && HOST.gain(c.food[0].id + '_c')) { c.food.shift(); n++; } if (!n) return done();   // what does not fit stays in the pot, cooked
      if (!c.food.length) c.batch = null;
      G.audio.sfx('select'); G.toast(n === 1 ? HOST.WORD[one.id + '_c'] + ' +1' : 'COOKED FOOD +' + n); return done();
    }
  }
  /* a fire is alive: sparks over the flames, steam over a pot that is cooking. And when a fire sinks a level, dies, or the
     food is done, the picture is put right. */
  let fireShown = '';
  G.overlays.push(function drawFires() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map) return;
    const now = Date.now(), pits = HOST.crew.things.filter(c => c.kind === 'firepit');
    if (!pits.length) return;
    if (!(G.tick % 30) && !G.busy && !G.dlg) { const sig = pits.map(HOST.thingTile).join(); if (sig !== fireShown) { fireShown = sig; G.syncIsland(); } }
    pits.forEach(c => {
      if (!(c.until > now)) return;
      const r = HOST.ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]), k = G.tick >> 2, pot = potOn(c), lvl = lvlAt(c, now);
      if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      G.SURVIVOR_VIEW.fireLife(at.x, at.y, k, { pot, cooking: !!c.batch, lvl });   // (the picture: story_art.js)
    });
  });

  return { FIRE, potOn, lvlAt, stickNow, sticksLeft, woodTree, sticksTook, fireUse };
};
