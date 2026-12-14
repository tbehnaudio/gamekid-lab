/* THE COMPUTER PLAYERS (split out of crew.js, 2026-12-10: one subject, one file). What a pretend player does and when:
   its belly and thirst, the jobs it can pick, how it chooses, and the beat that moves them all (stepBots).
   Rules only: nothing here draws. Numbers: catalog.js, BOTS (body, brain). Loaded BEFORE crew.js, which takes what it
   needs from window.SURVIVOR_BOTS. What this file needs of the host's page it reads through HOST, at the time of use. */
(function () {
  'use strict';
  /* what this file reads from crew.js: each a getter, read when it is used, never changed from here */
  const HOST = {}; ["G","TAB","tileOf","crew","SEA","thingAt","people","snap","onLeave","layHome","gath","walkable","nearest","tripOf","routeTo","tick","opening","fireTribe","SCH","quiet"].forEach(n => Object.defineProperty(HOST, n, { get: () => window.SURVIVOR_HOST[n] }));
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
  const botsMode = () => { const S = HOST.crew.season, m = S && S.rules && S.rules.bots; return m === 'off' || m === 'free' ? m : 'island'; };
  const isBot = p => !!(p && p.cast && p.cast.cpu !== false && !p.real && !p.mine);   // a computer player (Tom, 2026-12-07: a tribe can mix real and computer players). A season from before the mark: everyone nobody is playing, as it was
  const botFree = p => isBot(p) && p.seen && !p.away && !p.hold && !HOST.onLeave(p) && !p.cast.unplaced && !HOST.tripOf(p) && !(HOST.gath && HOST.gath.list.some(o => o.p === p));
  const stepOfV = v => Math.max(0, Math.ceil(v * 4 - 1e-9)) / 2;
  function botBelly(c, now) {                                    // the game's belly (data.js, belly()), for someone this page plays
    const BL = HOST.TAB('BELLY'), kc = 1 / (BL.steep - 1), kb = Math.log(BL.steep) / BL.hours, t = now || Date.now();
    const B = c.bot || (c.bot = { v: 0, t, fed: 0 }); let h = Math.max(0, (t - B.t) / 3600000); B.t = t;
    while (h > 0 && B.v > 0) { const lvl = stepOfV(B.v), edge = Math.max(0, (lvl - 0.5) / 2), tEdge = Math.log((B.v + kc) / (edge + kc)) / kb, d = Math.min(h, tEdge); B.fed += lvl * d / GK(); B.v = d >= tEdge ? edge : (B.v + kc) * Math.exp(-kb * d) - kc; h -= d; }
    return B;
  }
  const botAte = (p, lvl) => { const B = botBelly(p.cast); if (stepOfV(B.v) < lvl) B.v = lvl / 2; delete B.next; p.belly = stepOfV(B.v); p.fed = Math.round(B.fed * 10) / 10; };
  /* THE GAME DAY (data.js, GAMEDAY): how many real hours a game day lasts this season, as a stretch of a real day. The game scales its own
     tables (G.SURVIVOR_BELLY and the rest), which this page reads; what this page sums for itself is scaled here. */
  const GK = () => { const h = HOST.crew.season && HOST.crew.season.clock && HOST.crew.season.clock.gameDay; return h > 0 ? h / 24 : 1; };
  const dayKey = () => { if (HOST.G && HOST.G.survivorToday) return HOST.G.survivorToday(); const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };   // as data.js writes a turned rock
  const SEA_T = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].includes(t.split('~')[0]);   // the sea, as data.js knows it (seaTile): what a spear is thrown into
  const botNear = {};                                             // what is in reach of each camp: found once (the island does not move)
  function botLand(p) {
    const h = p.home; if (!h) return null; const k = h.x + ',' + h.y + ':' + (p.cast.tribe); if (botNear[k]) return botNear[k];   // (kept by where they live: it was kept one a tribe, so tribemates with homes a step apart worked the whole camp out again at every thought)
    const R = BOTS.reach, palms = [], trees = [], canes = [], stones = [], shore = [], pines = [], pebbles = [], vaus = []; for (let y = h.y - R; y <= h.y + R; y++) for (let x = h.x - R; x <= h.x + R; x++) { const t = HOST.tileOf('world', x, y); if (t === 'P' || t === 'Pg') palms.push([x, y]); else if (t === 't' || t === 'D') trees.push([x, y]); else if (t === 'm') canes.push([x, y]); else if (t === 'V' || t === 'Vg') pines.push([x, y]); else if (t === 'r' || t === 'rk') stones.push([x, y]); else if (t === 'z' || t === 'zg') pebbles.push([x, y, t === 'z']); else if (t === 'Y' || t === 'Yg') vaus.push([x, y]);
      else if (HOST.walkable(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => SEA_T(HOST.tileOf('world', x + i, y + j)))) shore.push([x, y]); }   // rocks to bash a coconut on (any rock, as for a player); the shore to fish from
    const camp = HOST.G.survivorCampOf ? HOST.G.survivorCampOf(h.x, h.y) : null;                        // the camp whose ground they stand on
    const rocks = camp && HOST.G.survivorLiveRocks ? HOST.G.survivorLiveRocks(camp).map(q => q.split(',').map(Number)).filter(q => Math.max(Math.abs(q[0] - h.x), Math.abs(q[1] - h.y)) <= 60) : [];
    return (botNear[k] = { k, palms, trees, canes, rocks, stones, shore, pines, pebbles, vaus });   // (stones: rocks to bash a coconut on; pebbles: the patches with a loose stone for the fire pit, [x, y, on the beach])
  }
  const palmGapsAt = (x, y, PM) => (HOST.G && HOST.G.survivorPalmGaps) ? HOST.G.survivorPalmGaps(x, y) : PM.gaps;   // a coconut's wait depends on how many live at the camp (data.js, palmGaps)
  const palmHas = (x, y, now) => { const PM = HOST.TAB('PALM'), q = (HOST.crew.palms || {})[x + ',' + y] || [0, 0]; return !q[4] && frondsOf(x + ',' + y, now) > 0 && GROW(q[0], q[1], PM.each, palmGapsAt(x, y, PM), now)[0] < PM.each; };   // a coconut on it (a bare palm gives none)
  const botSkip = {};                                             // a fire nobody could walk to: not tried again until this tick
  const botClaim = {};                                            // one of them to a palm, a rock or a fire at a time
  const nearestOf = (p, list, ok) => { let best = null, bd = 1e9; list.forEach(q => { const k = q[0] + ',' + q[1]; if (botClaim[k] || !ok(q)) return; const d = Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y); if (d < bd) { bd = d; best = q; } }); return best; };
  const botFace = (p, x, y) => { const dx = x - p.x, dy = y - p.y; p.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
  const botFire = (p, at) => { const SF = HOST.G.survivorFire; return HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && Math.max(Math.abs(c.x - p.home.x), Math.abs(c.y - p.home.y)) <= BOTS.reach && !botClaim['fire' + c.id] && !(botSkip['fire' + c.id] > HOST.tick) && (SF ? SF.level(c, Date.now()) : (c.until > Date.now() ? 2 : 0)) <= (at == null ? BOTS.woodAt : at)) || null; };
  const lazyOf = p => [0.5, 1, 2, 4][Math.max(0, Math.min(3, Math.round((HOST.SEA && HOST.SEA.dialsOf ? HOST.SEA.dialsOf(p.cast) : {}).lazy == null ? 1 : HOST.SEA.dialsOf(p.cast).lazy)))];   // how long they put the next thing off
  /* WHAT A COMPUTER PLAYER CARRIES (the start of it: the flint and the flint rock). cast.bot.pack, a count for each thing, as a player's
     flags are. A TRIBE TOOL NEVER STAYS WITH THEM (Tom, 2026-12-07: "the bots never hide the machete or leave it somewhere"): it is
     taken for one job and walked back to where it lay; if the job is cut short it goes to the tribe's landing, as tools do. */
  const botPack = c => { const B = c.bot || (c.bot = { v: 0, t: Date.now(), fed: 0 }); return B.pack || (B.pack = {}); };
  function botToolsBack(p) { const pk = botPack(p.cast); ['flint', 'pot', 'machete', 'fishgear'].forEach(t => { if (pk[t] > 0) { pk[t] = 0; HOST.layHome(p.tribe, t); p.tools = {}; HOST.quiet(); } });
    ['ttorch', 'ttorch_l'].forEach(t => { if (pk[t] > 0) { pk[t] = 0; const at = HOST.nearest(p.x, p.y, (x, y) => HOST.walkable(x, y) && !(HOST.crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y), 4) || { x: p.x, y: p.y }; (HOST.crew.ground = HOST.crew.ground || []).push({ map: 'world', x: at.x, y: at.y, item: t, by: p.who }); HOST.quiet(); } }); }   // a trail torch in the hand is planted where they stand: it is never lost
  function toolNear(p, id) {                                         // one of the tribe's tools within reach of camp: on the ground, on a table, in a crate or a sack
    const g = (HOST.crew.ground || []).find(q => q.map === 'world' && q.item === id && nearHome(p, q));
    if (g) return { x: g.x, y: g.y, take: () => { const i = HOST.crew.ground.indexOf(g); if (i < 0) return false; HOST.crew.ground.splice(i, 1); return true; }, put: () => { if ((HOST.crew.ground || []).some(q => q.map === 'world' && q.x === g.x && q.y === g.y) || HOST.thingAt('world', g.x, g.y)) HOST.layHome(p.tribe, id); else HOST.crew.ground.push(g); } };
    for (const c of HOST.crew.things) { if (c.map !== 'world' || !nearHome(p, c)) continue;
      if (c.kind === 'table' && (c.spots || []).includes(id)) return { x: c.x, y: c.y, take: () => { const i = (c.spots || []).indexOf(id); if (i < 0) return false; c.spots.splice(i, 1); return true; }, put: () => { if (HOST.crew.things.includes(c) && c.kind === 'table') c.spots.push(id); else HOST.layHome(p.tribe, id); } };
      const sl = Array.isArray(c.slots) ? c.slots.find(q => q && q[0] === id && q[1] > 0) : null;
      if (sl) return { x: c.x, y: c.y, take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; }, put: () => { if (HOST.crew.things.includes(c) && Array.isArray(c.slots)) c.slots.push([id, 1]); else HOST.layHome(p.tribe, id); } }; }
    return null;
  }
  const flintNear = p => toolNear(p, 'flint');
  function hostFlintAgain(fx, fy) {                               // an island rock was spent: another turns up in that camp (as data.js, flintAgain)
    const camps = ((HOST.G.ISLAND_SET && HOST.G.ISLAND_SET.bounds) || []).filter(q => q.kind === 'camp').map(q => q.name), F0 = HOST.crew.flints || (HOST.crew.flints = {}), lying = n => (HOST.crew.ground || []).some(g => g.item === 'flintrock' && g.flint === n);
    const want = camps.filter(n => F0[n] != null && !lying(n)); if (!want.length || !HOST.G.survivorFlintSpot) return; const here = HOST.G.survivorCampOf ? HOST.G.survivorCampOf(fx, fy) : null, camp = here && want.includes(here) ? here : want[0];
    F0[camp] = (F0[camp] || 0) + 1; const at = HOST.G.survivorFlintSpot(camp, F0[camp], HOST.crew.flintSalt); if (at) (HOST.crew.ground = HOST.crew.ground || []).push({ map: 'world', x: at.x, y: at.y, item: 'flintrock', by: 'ISLAND', flint: camp });
  }
  /* ONLY FLINT LIGHTS A FIRE, FOR THEM TOO (Tom's rule of 2026-12-07; they lit one by rubbing sticks until now). The tribe's flint
     lights it and is kept. A flint rock lights one fire and is spent: one the host gave first, and for the island's own another turns up. */
  function botLight(p, f, t) { const pk = botPack(p.cast), FR = HOST.TAB('FIRE'), how = pk.flint > 0 ? 'flint' : pk.flintrock_g > 0 ? 'given' : pk.flintrock > 0 ? 'rock' : null; if (!how || !(f.wood > 0)) return false;
    if (how === 'given') pk.flintrock_g--; if (how === 'rock') pk.flintrock--; f.until = t + Math.min(FR.hours, f.wood * FR.stick) * 3600000; f.wood = 0; if (how === 'rock') hostFlintAgain(f.x, f.y); return true; }
  function botFind(p) {                                           // a flint rock lying within sight of where they stand is picked up and kept ("whoever stumbles on it holds on to it")
    const i = (HOST.crew.ground || []).findIndex(g => g.map === 'world' && (g.item === 'flintrock' || g.item === 'flintrock_g') && Math.max(Math.abs(g.x - p.x), Math.abs(g.y - p.y)) <= BRAIN.sight); if (i < 0) return false;
    const g = HOST.crew.ground.splice(i, 1)[0], pk = botPack(p.cast); pk[g.item] = (pk[g.item] || 0) + 1; return true; }
  /* WHAT THE TRIBE HAS PUT BY: food on a table or in a crate near camp. An open coconut is eaten; a whole one is opened first; a grub or a fish goes in the pot if it can. */
  const EATS = window.SURVIVOR_CATALOG.BOTS.eats, BOXCAP = c => (Array.isArray(c.cap) ? c.cap[0] : 4), TABLECAP = () => ((HOST.TAB('BUILDS')).table || { spots: 12 }).spots;
  function foodNear(p) {
    for (const c of HOST.crew.things) { if (c.map !== 'world' || !nearHome(p, c) || botClaim['store' + c.id]) continue;
      if (c.kind === 'table') { const id = EATS.find(k => (c.spots || []).includes(k)); if (id) return { id: c.id, food: id, x: c.x, y: c.y, take: () => { const i = (c.spots || []).indexOf(id); if (i < 0) return false; c.spots.splice(i, 1); return true; } }; }
      if (c.kind === 'crate' && Array.isArray(c.slots)) { const sl = c.slots.find(q => q && EATS.includes(q[0]) && q[1] > 0); if (sl) return { id: c.id, food: sl[0], x: c.x, y: c.y, take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; } }; } }
    return null;
  }
  function storeNear(p, id) {                                     // somewhere of the tribe's with room for one more, while it holds fewer than BRAIN.larder of them: a table first, then a crate
    const have = c => c.kind === 'table' ? (c.spots || []).filter(k => k === id).length : (c.slots || []).filter(q => q && q[0] === id).reduce((a, q) => a + q[1], 0), near = HOST.crew.things.filter(c => c.map === 'world' && nearHome(p, c) && (c.kind === 'table' || (c.kind === 'crate' && Array.isArray(c.slots))));
    if (near.reduce((a, c) => a + have(c), 0) >= BRAIN.larder) return null;
    const t = near.find(c => c.kind === 'table' && (c.spots || (c.spots = [])).length < TABLECAP()); if (t) return { x: t.x, y: t.y, put: () => { if (!HOST.crew.things.includes(t) || t.spots.length >= TABLECAP()) return false; t.spots.push(id); return true; } };
    const b = near.find(c => c.kind === 'crate' && c.slots.length < BOXCAP(c)); if (b) return { x: b.x, y: b.y, put: () => { if (!HOST.crew.things.includes(b) || b.slots.length >= BOXCAP(b)) return false; b.slots.push([id, 1]); return true; } };
    return null;
  }
  /* RICE, AND THE POT (Tom, 2026-12-07: "Best case scenario, they would ration it. But there can also be the other side to that where
     they eat it, not like gorge on it, but they definitely are always using it as their coconut replacement"; and of tying which
     they are to the Tribe-minded dial: "Tie it to the dial"). By the game's own rules (data.js, fireUse): the pot sits on a burning
     fire; a portion of rice takes one canteen of water; alone at the fire the pot takes one thing; it cooks FOOD.rice.cook minutes,
     faster on a hotter fire; cooked rice fills the belly to 1.5. A computer player cooks ONE portion for itself and eats it from the
     pot. The tribe-minded (dial 2 or 3) do it only when there is nothing else to eat; the others before they would go to a palm. */
  function riceNear(p) { for (const c of HOST.crew.things) { if (c.map !== 'world' || !nearHome(p, c) || !Array.isArray(c.slots)) continue; const sl = c.slots.find(q => q && q[0] === 'rice' && q[1] > 0); if (sl) return { x: c.x, y: c.y, left: sl[1], take: () => { if (!(sl[1] > 0)) return false; sl[1]--; if (!sl[1]) c.slots.splice(c.slots.indexOf(sl), 1); return true; } }; } return null; }
  function cookPlan(p, now) {                                     // everything rice needs, or null: a burning fire of the tribe's with the pot free, the pot, rice, and water (in the canteen, or a well to fill it at)
    const f = HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now + BOTS.fireSpare * 60000 && !c.batch && !(c.food && c.food.length) && !botClaim['pot' + c.id]); if (!f) return null;
    const pot = f.pot ? null : toolNear(p, 'pot'); if (!f.pot && !pot) return null; const rice = riceNear(p); if (!rice) return null;
    const W = botThirst(p.cast, now), well = W.can ? null : HOST.crew.things.filter(c => c.kind === 'well' && c.map === 'world' && nearHome(p, c, BRAIN.well)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0]; if (!W.can && !well) return null;
    /* the pot wants FIRE.water canteens for rice (2026-12-10): they carry one, so a well is needed unless the pot and the canteen already hold enough */
    const anyWell = well || HOST.crew.things.filter(c => c.kind === 'well' && c.map === 'world' && nearHome(p, c, BRAIN.well)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] || null;
    if ((f.water || 0) + (W.can ? 1 : 0) < HOST.TAB('FIRE').water && !anyWell) return null;
    return { f, pot, rice, well, anyWell };
  }
  function botCook(p, plan, leave) {
    const f = plan.f, FD = HOST.TAB('FOOD').rice, SF = HOST.G.survivorFire, pk = botPack(p.cast), job = { kind: 'cook', claim: 'pot' + f.id, limit: BOTS.cookMins * 3600 };
    const eat = () => { const t = Date.now(); if (!HOST.crew.things.includes(f) || !f.batch || !(f.food || []).some(q => q.by === p.who)) return botHome(p); if (SF) SF.settle(f, t);
      if (!(f.until > t)) { f.batch = null; return botHome(p); }                                  // the fire went out under it: the rice waits in the pot, raw, for whoever lights it
      if (SF && !SF.done(f, t)) { job.stage = 'work'; job.until = HOST.tick + Math.max(60, Math.ceil(SF.left(f, t) / 1000 * 60) + 30); job.at = eat; return; }   // not done yet: they stand by it
      if (leave) { deedOf(p.cast, 'food'); HOST.quiet(); return botHome(p); }                          // the second portion: left in the pot, cooked, for whoever of the tribe is hungry next
      f.food = f.food.filter(q => q.by !== p.who); if (!f.food.length) f.batch = null; botAte(p, FD.cooked); deedOf(p.cast, 'food'); HOST.quiet();
      /* A LONE COOK STOCKPILES FOR THE TRIBE, ONLY SLOWER (the pot's rule of 2026-12-02; and Tom, 2026-12-07, of the tribe-minded cooking for everyone: "Tie it to the dial"): one more portion, one at a time, for the next one hungry. */
      if (((HOST.SEA.dialsOf(p.cast) || {}).tribe || 0) < 2) return botHome(p);
      delete botClaim[job.claim]; const more = cookPlan(p, Date.now()); if (!more) { botClaim[job.claim] = p.who; return botHome(p); }
      p.job = null; botCook(p, more, true); if (!p.job) { p.job = job; botHome(p); } };
    const atFire = () => { const t = Date.now(), W = botThirst(p.cast, t); if (!HOST.crew.things.includes(f) || !(f.until > t) || f.batch || (f.food && f.food.length) || !(pk.rice > 0)) return botHome(p); if (SF) SF.settle(f, t);
      if (!f.pot) { if (!(pk.pot > 0)) return botHome(p); pk.pot = 0; p.tools = {}; f.pot = { loose: true }; }   // THE POT GOES ON THE FIRE AND STAYS THERE: that is its place
      const NEED = HOST.TAB('FIRE').water; if ((f.water || 0) < NEED && W.can) { W.can = 0; f.water = (f.water || 0) + 1; HOST.quiet(); }   // they pour their canteen in
      if ((f.water || 0) < NEED) { const w = plan.anyWell; if (!w) return botHome(p); return botLeg(p, job, [w.x, w.y], 'go', BOTS.work / 2, () => { botThirst(p.cast, Date.now()).can = 1; HOST.quiet(); toFire(); }); }   // not enough yet: to the well and back with another
      pk.rice--; f.water -= NEED; f.food = [{ id: 'rice', by: p.who }]; f.batch = { need: FD.cook * 60000, done: 0, last: t, wet: true }; HOST.quiet();
      job.stage = 'work'; job.until = HOST.tick + Math.max(60, Math.ceil((SF ? SF.left(f, t) : FD.cook * 60000) / 1000 * 60) + 30); job.at = eat; };
    const toFire = () => botLeg(p, job, [f.x, f.y], 'carry', BOTS.work / 2, atFire);
    const toPot = () => plan.pot ? botLeg(p, job, [plan.pot.x, plan.pot.y], 'go', BOTS.work / 2, () => { if (!plan.pot.take()) return botHome(p); pk.pot = 1; p.tools = { pot: 1 }; HOST.quiet(); toFire(); }) : toFire();
    const gotRice = () => { if (!(pk.rice > 0)) { if (!plan.rice.take()) return botHome(p); pk.rice = 1; } HOST.quiet(); toPot(); };   // (a portion still in hand from a cook that fell through is used first)
    if (plan.well) return botGo(p, job, [plan.well.x, plan.well.y], () => { botThirst(p.cast, Date.now()).can = 1; HOST.quiet(); botLeg(p, job, [plan.rice.x, plan.rice.y], 'go', BOTS.work / 2, gotRice); });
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
  const effOf = p => { const v = ((HOST.SEA && HOST.SEA.dialsOf ? HOST.SEA.dialsOf(p.cast) : {}) || {}).efficient; return v >= 1 ? Math.min(3, v) : 2; };   // (there is no 0: missing or 0 is the middle)
  function botOpen(p, job, then) {                                // one whole coconut from their pack, opened; then(true) when it is open
    const pk = botPack(p.cast); if (!(pk.coconut > 0)) return then(false);
    const open = () => { if (!(pk.coconut > 0)) return then(false); pk.coconut--; pk.husk = (pk.husk || 0) + 1; HOST.quiet(); then(true); };   // (every coconut opened gives a husk, 2026-12-10)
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
    const FD = (HOST.TAB('FOOD'))[id]; if (!FD || !FD.cooked) return null;
    const f = HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now + (FD.cook + BOTS.cookSpare) * 60000 && !c.batch && !(c.food && c.food.length) && !botClaim['pot' + c.id]); if (!f) return null;
    const pot = f.pot ? null : toolNear(p, 'pot'); if (!f.pot && !pot) return null; return { f, pot, FD };
  }
  function botCookFind(p, job, id) {                              // a find in their pack: into the pot if it can be, else eaten raw
    const pk = botPack(p.cast), raw = () => { if (pk[id] > 0) { pk[id]--; botAte(p, ((HOST.TAB('FOOD'))[id] || { raw: 1 }).raw); } HOST.quiet(); botHome(p); };
    if (!(pk[id] > 0)) return botHome(p); const pl = findPlan(p, id, Date.now()); if (!pl) return raw();
    const f = pl.f, SF = HOST.G.survivorFire; if (job.claim) delete botClaim[job.claim]; job.claim = 'pot' + f.id; botClaim[job.claim] = p.who; job.limit = 1e9;
    const eat = () => { const t = Date.now(); if (!HOST.crew.things.includes(f) || !f.batch || !(f.food || []).some(q => q.by === p.who)) return botHome(p); if (SF) SF.settle(f, t);
      if (!(f.until > t)) { f.batch = null; f.food = f.food.filter(q => q.by !== p.who); pk[id] = (pk[id] || 0) + 1; return raw(); }   // the fire died under it: taken out and eaten as it is
      if (SF && !SF.done(f, t)) { job.stage = 'work'; job.until = HOST.tick + Math.max(60, Math.ceil(SF.left(f, t) / 1000 * 60) + 30); job.at = eat; return; }
      f.food = f.food.filter(q => q.by !== p.who); if (!f.food.length) f.batch = null; botAte(p, pl.FD.cooked); HOST.quiet(); botHome(p); };
    const atFire = () => { const t = Date.now(); if (!HOST.crew.things.includes(f) || !(f.until > t) || f.batch || (f.food && f.food.length) || !(pk[id] > 0)) return raw(); if (SF) SF.settle(f, t);
      if (!f.pot) { if (!(pk.pot > 0)) return raw(); pk.pot = 0; p.tools = {}; f.pot = { loose: true }; }
      pk[id]--; f.food = [{ id, by: p.who }]; f.batch = { need: pl.FD.cook * 60000, done: 0, last: t }; HOST.quiet();
      job.stage = 'work'; job.until = HOST.tick + Math.max(60, Math.ceil((SF ? SF.left(f, t) : pl.FD.cook * 60000) / 1000 * 60) + 30); job.at = eat; };
    const toFire = () => botLeg(p, job, [f.x, f.y], 'carry', BOTS.work / 2, atFire);
    if (pl.pot) return botLeg(p, job, [pl.pot.x, pl.pot.y], 'go', BOTS.work / 2, () => { if (!pl.pot.take()) return raw(); pk.pot = 1; p.tools = { pot: 1 }; HOST.quiet(); toFire(); });
    toFire();
  }
  function fishPlan(p) {                                          // the tribe's spear, and the shore nearest it
    const spear = toolNear(p, 'fishgear'); if (!spear) return null; const L = botLand(p); if (!L || !L.shore || !L.shore.length) return null;
    const W = botWater(p, [spear.x, spear.y]); return W && W.shore ? { spear, shore: W.shore, W } : null;
  }
  function botFish(p, plan) {
    const pk = botPack(p.cast), FI = HOST.TAB('FISH'), job = { kind: 'fish', limit: 1e9 }, spear = plan.spear; let tries = 0;
    const back = () => botLeg(p, job, [spear.x, spear.y], 'return', BOTS.work / 2, () => { if (pk.fishgear > 0) { pk.fishgear = 0; spear.put(); p.tools = {}; HOST.quiet(); } if (pk.fish > 0) return botCookFind(p, job, 'fish'); botHome(p); });   // THE SPEAR GOES STRAIGHT BACK
    const wait = () => { if (p.job !== job) return; const sea = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => SEA_T(HOST.tileOf('world', p.x + i, p.y + j))); if (sea) botFace(p, p.x + sea[0], p.y + sea[1]);
      job.stage = 'work'; job.until = HOST.tick + Math.round((FI.gap[0] + Math.random() * (FI.gap[1] - FI.gap[0])) * 60 * waterMult(plan.W)); job.at = () => { tries++;   // a shadow comes by: three throws at it
        if (Math.random() < BOTS.fishHit) { const sh = liveShoal(plan.W), n = catchN(plan.W); if (sh) shoalOff(sh, 1); pk.fish = (pk.fish || 0) + n; deedOf(p.cast, 'food'); doerOf(p.cast, 'fish', n); HOST.quiet(); return back(); }
        if (tries >= BOTS.fishTries) return back(); wait(); }; };
    botGo(p, job, [spear.x, spear.y], () => { if (!spear.take()) return botHome(p); pk.fishgear = 1; p.tools = { fishgear: 1 }; HOST.quiet();
      if (p.x === plan.shore[0] && p.y === plan.shore[1]) return wait(); if (!HOST.routeTo(p, { x: plan.shore[0], y: plan.shore[1] })) {   /* THE SHOAL CANNOT BE WALKED TO (2026-12-09: a shoal lay off a shore nobody could reach, and they gave up fishing): open water, the nearest shore, instead */
        const W2 = plan.W && plan.W.shoal ? botWater(p, [p.x, p.y], true) : null; if (!W2 || !W2.shore) return back(); plan.W = W2; plan.shore = W2.shore;
        if (p.x === plan.shore[0] && p.y === plan.shore[1]) return wait(); if (!HOST.routeTo(p, { x: plan.shore[0], y: plan.shore[1] })) return back(); }
      job.stage = 'carry'; p.then = wait; });   // onto the shore itself, facing the sea
  }
  /* THE BAMBOO POLE THEY MAKE (Tom, 2026-12-09: "a worse version of a fishing pole"; "a built pole would be the slowest of them all").
     A tribe with no spear: the keen on food make one each (the pole job, in botScores) and fish with it. To the nearest shore, the float
     in, the game's own wait for a bite (long most times, short when lucky: catalog.js, TUNE.pole), a fish BOTS.poleHit of the time.
     One bite a trip. The pole is their own: it stays in their pack. */
  function botPoleFish(p) {
    const pk = botPack(p.cast), L = botLand(p), PL = window.SURVIVOR_CATALOG.TUNE.pole, job = { kind: 'polefish', limit: 1e9 }; if (!L || !L.shore || !L.shore.length) return false;
    const W = botWater(p, [p.x, p.y]); if (!W || !W.shore) return false; const shore = W.shore;
    const wait = () => { if (p.job !== job) return; const sea = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => SEA_T(HOST.tileOf('world', p.x + i, p.y + j))); if (sea) botFace(p, p.x + sea[0], p.y + sea[1]);
      /* ON THE RAFT AS A PLAYER IS (Tom, 2026-12-12, 18:28: "It's fine if the computer players use the raft"; no special privileges): one
         rider, seen on it, and nobody else gets on till they are done (botThink lets go of it) */
      if (W.raftId) { const rc = HOST.crew.things.find(c => c.id === W.raftId); if (!rc || (rc.rider && rc.rider !== p.who)) return botHome(p); rc.rider = p.who; rc.riderT = Date.now();
        /* THE BACKPACK COMES OFF FIRST, AS A PLAYER'S DOES (Tom, 2026-12-13, 09:22: "computer players cheating is unacceptable"): set down on the
           sand beside the raft; back on when it is done with the raft (botThink) */
        if (!p.packAt) { const sand = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [p.x + i, p.y + j]).find(([x, y]) => !SEA_T(HOST.tileOf('world', x, y)) && HOST.walkable(x, y)); p.packAt = { map: 'world', x: sand ? sand[0] : p.x, y: sand ? sand[1] : p.y }; p.pack = false; }
        HOST.quiet();
        /* OUT OVER THE DEEP AND BACK, AS A PLAYER PADDLES (Tom, 2026-12-13, 07:09: big fish only over the dark deep; 2026-12-12, 18:28: "no
           special privileges"): a square at a time to the nearest dark water of its camp's swim area, the raft under it; it fishes there,
           then paddles back to where it boarded before it walks off. If it cannot get out there, it fishes where it floats, as the beach. */
        const GW = HOST.G, gnd = (x, y) => String(GW.islandGround(x, y)), wet = (x, y) => GW.survivorSwim.WET(gnd(x, y)), land = [p.x, p.y], home = [rc.x, rc.y];
        if (p.x !== rc.x || p.y !== rc.y) { p.x = rc.x; p.y = rc.y; HOST.snap(p); }   // it steps onto the raft from the sand beside it
        const inArea = (x, y) => (GW.ISLAND_SET.bounds || []).some(b => { if (b.kind !== 'camp') return false; const R = GW.survivorSwim.regionOf(b.name); return R && R.area.has(x + y * 65536) && R.area.has(home[0] + home[1] * 65536); });
        const paddle = (to, then) => { const now = HOST.crew.things.find(c => c.id === W.raftId && c.kind === 'raft'); if (!now || p.job !== job || (p.x === to[0] && p.y === to[1])) return then();
          const d0 = Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]), nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [p.x + i, p.y + j]).find(([x, y]) => wet(x, y) && Math.abs(x - to[0]) + Math.abs(y - to[1]) < d0 && !HOST.people.some(q => q !== p && q.x === x && q.y === y) && !HOST.thingAt('world', x, y));
          if (!nx) return then();
          job.stage = 'work'; job.until = HOST.tick + RAFT().botStep; job.at = () => { if (p.job !== job) return; p.x = nx[0]; p.y = nx[1]; now.x = nx[0]; now.y = nx[1]; now.riderT = Date.now(); HOST.snap(p); HOST.quiet(); paddle(to, then); }; };
        const deep = HOST.nearest(p.x, p.y, (x, y) => gnd(x, y) === 'W' && inArea(x, y), RAFT().botOut);
        const fish = () => { W.raft = gnd(p.x, p.y) === 'W'; const r = Math.random() < PL.luck ? PL.quick : PL.wait; job.stage = 'work'; job.until = HOST.tick + Math.round((r[0] + Math.random() * (r[1] - r[0])) * 60 * waterMult(W));
          job.at = () => { const hit = Math.random() < BOTS.poleHit; if (hit) { const n = catchN(W); pk.fish = (pk.fish || 0) + n; deedOf(p.cast, 'food'); doerOf(p.cast, 'fish', n); HOST.quiet(); }
            paddle(home, () => { if (p.x === home[0] && p.y === home[1] && !wet(land[0], land[1])) { p.x = land[0]; p.y = land[1]; HOST.snap(p); } return hit ? botCookFind(p, job, 'fish') : botHome(p); }); }; };   // back at the shore it steps off, onto the sand it boarded from
        return deep ? paddle([deep.x, deep.y], fish) : fish(); }
      const r = Math.random() < PL.luck ? PL.quick : PL.wait; job.stage = 'work'; job.until = HOST.tick + Math.round((r[0] + Math.random() * (r[1] - r[0])) * 60 * waterMult(W));
      job.at = () => { if (Math.random() < BOTS.poleHit) { const sh = liveShoal(W), n = catchN(W); if (sh) shoalOff(sh, 1); pk.fish = (pk.fish || 0) + n; deedOf(p.cast, 'food'); doerOf(p.cast, 'fish', n); HOST.quiet(); return botCookFind(p, job, 'fish'); } botHome(p); }; };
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
  const shoalQ = (camp, i, now) => { const e = Math.floor(Math.max(0, now - (HOST.crew.flintSalt || 0)) / (SHO().stay * 86400000 * GK())); let q = (HOST.crew.shoals || {})[camp + ':' + i] || [0, 0, 0, e]; if ((q[3] || 0) !== e) q = [q[0], 0, 0, e]; if (q[1] >= SHO().fish && now - q[2] >= SHO().back * 86400000 * GK()) return [q[0] + 1, 0, 0, e]; return q; };   // (they all move on every SHOAL.stay days: data.js, shoalNow)
  const botShoals = (p, now) => { if (!HOST.G || !HOST.G.survivorWater || !HOST.G.survivorShoalSpot) return []; const camp = HOST.G.survivorWater(p.home.x, p.home.y), out = []; for (let i = 0; i < SHO().n; i++) { const q = shoalQ(camp, i, now), at = HOST.G.survivorShoalSpot(camp, i, q[0] + (q[3] || 0) * 1000); if (at && q[1] < SHO().fish) out.push({ camp, i, x: at.x, y: at.y, left: SHO().fish - q[1] }); } return out; };
  const shoalOff = (s, n) => { const now = Date.now(), q = shoalQ(s.camp, s.i, now).slice(), m = Math.min(n, SHO().fish - q[1]); if (m <= 0) return 0; q[1] += m; if (q[1] >= SHO().fish) q[2] = now; (HOST.crew.shoals = HOST.crew.shoals || {})[s.camp + ':' + s.i] = q; return m; };
  /* where they fish: the shore beside the nearest shoal that has fish, if one can be stood beside; else the nearest shore, and open water */
  function botWater(p, from, open) { const L = botLand(p), now = Date.now(); if (!L || !L.shore || !L.shore.length) return null; const R = SHO().reach;
    let best = null; if (!open) botShoals(p, now).forEach(s => { L.shore.forEach(q => { if (Math.max(Math.abs(q[0] - s.x), Math.abs(q[1] - s.y)) > R) return; const d = dist(from, q); if (!best || d < best.d) best = { d, shore: q, shoal: s }; }); });
    if (best) return best;
    /* THE RAFT (catalog.js, BUILDS.raft): with no shoal to fish, the tribe's raft if nobody stands on it; the deep water: quicker, and big ones */
    const raft = HOST.crew.things.find(c => c.kind === 'raft' && c.map === 'world' && nearHome(p, c) && (!c.rider || c.rider === p.who) && !(c.left && Date.now() - c.left < RAFT().diveWait * 1000) && !HOST.people.some(q => q !== p && q.x === c.x && q.y === c.y)); if (raft) return { shore: [raft.x, raft.y], shoal: null, raft: true, raftId: raft.id };   // (the big ones only out over the dark deep: Tom, 2026-12-13, 07:09; it paddles out there, botPoleFish; 'raft' is settled when it fishes)   // (free: nobody on it, nobody under it)
    let shore = null; L.shore.forEach(q => { if (!shore || dist(from, q) < dist(from, shore)) shore = q; }); return { shore, shoal: null }; }
  const liveShoal = w => w && w.shoal && shoalQ(w.shoal.camp, w.shoal.i, Date.now())[1] < SHO().fish ? w.shoal : null;   // still fish in it, now
  const RAFT = () => window.SURVIVOR_CATALOG.TUNE.raft, catchN = w => w && w.raft ? RAFT().fish : 1;   // a big one from the raft
  const waterMult = w => liveShoal(w) ? SHO().fast : w && w.raft ? SHO().open * RAFT().wait : SHO().open;
  function botNetFish(p) {
    const pk = botPack(p.cast), L = botLand(p), NT = window.SURVIVOR_CATALOG.TUNE.net, job = { kind: 'netfish', limit: 1e9 }; if (!L || !L.shore || !L.shore.length) return false; const W = botWater(p, [p.x, p.y]); if (!W || !W.shoal) return false;   // a net is cast only on a shoal
    const mate = HOST.people.find(q => q !== p && isBot(q) && q.seen && q.tribe === p.tribe && !q.job && !(q.cast.bot && q.cast.bot.off)); if (!mate) return false;
    const shore = W.shore;
    const mjob = { kind: 'nethelp', limit: 1e9 }; botGo(mate, mjob, shore, () => { mjob.stage = 'work'; mjob.until = HOST.tick + BOTS.jobMins * 3600; mjob.at = () => botHome(mate); });
    const cast = () => { if (p.job !== job) return; job.stage = 'work'; job.until = HOST.tick + NT.work * BOTS.press; job.at = () => {
        const near = mate.job === mjob && Math.max(Math.abs(mate.x - p.x), Math.abs(mate.y - p.y)) <= NT.near + 1;
        if (!near) { if ((job.tries = (job.tries || 0) + 1) < 40 && mate.job === mjob) { job.until = HOST.tick + 120; return; } if (mate.job === mjob) botHome(mate); return botHome(p); }   // they wait for the other to come
        const sh = liveShoal(W); if (!sh) { botHome(mate); return botHome(p); }
        const n = shoalOff(sh, NT.fish[0] + Math.floor(Math.random() * (NT.fish[1] - NT.fish[0] + 1))), mine = Math.ceil(n / 2), mp = botPack(mate.cast);
        pk.fish = (pk.fish || 0) + mine; mp.fish = (mp.fish || 0) + (n - mine); deedOf(p.cast, 'food'); doerOf(p.cast, 'fish', n); HOST.quiet();
        botHome(mate); botCookFind(p, job, 'fish'); }; };
    botGo(p, job, shore, cast); return true;
  }
  const twineAt = (q, now) => { const TW = window.SURVIVOR_CATALOG.VIEWS.TWINE(), o = (HOST.crew.vau || {})[q[0] + ',' + q[1]] || [0, 0]; return TW.each - GROW(o[0], o[1], TW.each, TW.gaps, now)[0]; };   // strips of bark on a beach hibiscus, as the game counts them (data.js, vauNow)
  const twineCut = (q, now) => { const TW = window.SURVIVOR_CATALOG.VIEWS.TWINE(), k = q[0] + ',' + q[1], o = (HOST.crew.vau = HOST.crew.vau || {})[k] || [0, 0], r = GROW(o[0], o[1], TW.each, TW.gaps, now); if (TW.each - r[0] < 1) return false; HOST.crew.vau[k] = window.SURVIVOR_CATALOG.take(r[0], r[1], now); return true; };
  const GROW = (taken, since, each, gaps, now) => window.SURVIVOR_CATALOG.grow(taken, since, each, gaps, now, 86400000 * GK());   // the one regrowth rule (catalog.js): the same sum the game does
  /* A PALM'S FRONDS, as the game counts them (data.js, palmNow): three, one back every FROND.regrow hours; the last one kills it. */
  function palmF0(k, now) { const FR = HOST.TAB('FROND'), q = ((HOST.crew.palms || {})[k] || [0, 0]).slice(); q[2] = q[2] || 0; q[3] = q[3] || 0; q[4] = q[4] || 0;
    if (!q[4]) { const r = GROW(q[2], q[3], FR.each, FR.gaps || [FR.regrow / 24], now); q[2] = r[0]; q[3] = r[1]; } return q; }
  const frondsOf = (k, now) => { const q = palmF0(k, now); return q[4] ? 0 : (HOST.TAB('FROND')).each - q[2]; };
  /* a screw pine's leaves, as the game counts them (data.js, LEAF): the mat is woven from them since 2026-12-08 */
  function pineF0(k, now) { const LF = HOST.TAB('LEAF'), q = ((HOST.crew.pines || {})[k] || [0, 0]).slice(); q[0] = q[0] || 0; q[1] = q[1] || 0;
    const r = GROW(q[0], q[1], LF.each, LF.gaps || [LF.regrow / 24], now); q[0] = r[0]; q[1] = r[1]; return q; }
  const leavesOf = (k, now) => (HOST.TAB('LEAF')).each - pineF0(k, now)[0];
  function cutLeaf(k, now) { const q = pineF0(k, now); if (leavesOf(k, now) < 1) return false; q[0]++; if (!q[1]) q[1] = now; (HOST.crew.pines = HOST.crew.pines || {})[k] = q; return true; }
  function cutFrond(k, now) { const q = palmF0(k, now); if (frondsOf(k, now) < 2) return false; q[2]++; if (!q[3]) q[3] = now; (HOST.crew.palms = HOST.crew.palms || {})[k] = q; return true; }   // never the last ("not destroying things")
  /* WHERE THE NEXT TRAIL TORCH GOES: the working area (BOTS.reach of home, inside the camp) on an even lattice, the nearest point to home
     that no fire or torch of the camp already lights. The lattice step is what makes circles of the light's reach just meet. */
  function torchSpot(p) {
    const r = (HOST.TAB('LIGHT')).r, step = Math.round((r + 0.5) * 1.6), row = Math.round(step * 0.87), camp = HOST.G.survivorCampOf ? HOST.G.survivorCampOf(p.home.x, p.home.y) : null;
    const lights = HOST.crew.things.filter(c => c.kind === 'firepit' && c.map === 'world' && nearHome(p, c, BOTS.reach + r)).map(c => [c.x, c.y]).concat((HOST.crew.ground || []).filter(g => g.map === 'world' && (g.item === 'ttorch' || g.item === 'ttorch_l') && nearHome(p, g, BOTS.reach + r)).map(g => [g.x, g.y]));
    const free = (x, y) => { const t = HOST.tileOf('world', x, y); return (t === 's' || t === 'g') && HOST.walkable(x, y) && !HOST.thingAt('world', x, y) && !(HOST.crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y) && !HOST.people.some(q => q.home && q.home.x === x && q.home.y === y); };
    let best = null, bd = 1e9;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const cx = p.home.x + i * step + (j & 1 ? Math.round(step / 2) : 0), cy = p.home.y + j * row; if (Math.max(Math.abs(cx - p.home.x), Math.abs(cy - p.home.y)) > BOTS.reach) continue;
      const at = HOST.nearest(cx, cy, free, 3); if (!at || (camp && HOST.G.survivorCampOf(at.x, at.y) !== camp) || botClaim['torch' + at.x + ',' + at.y]) continue;
      if (lights.some(q => Math.hypot(q[0] - at.x, q[1] - at.y) < step * 0.8)) continue; const d = Math.hypot(at.x - p.home.x, at.y - p.home.y); if (d < bd) { bd = d; best = at; } }
    return best;
  }
  function botLeg(p, job, to, stage, work, at, stuck) {           // a later leg of a job: walk to beside a tile, work there, then "at"
    const there = () => { if (p.job !== job) return; botFace(p, to[0], to[1]); job.stage = 'work'; job.until = HOST.tick + work; job.at = at; };
    if (Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]) <= 1) return there(); if (!HOST.routeTo(p, { x: to[0], y: to[1] })) { if (stuck && stuck() === true) return; return botDone(p); }   // (stuck may try another way: true keeps the job)
    job.stage = stage; p.then = there;
  }
  function botDone(p) { botToolsBack(p); const j = p.job; if (j && j.claim) delete botClaim[j.claim]; p.job = null; p.botWait = (120 + Math.random() * 900) * lazyOf(p); }
  function botHome(p) {                                           // back to camp, then free to wander: wander keeps to a few steps of home
    const j = p.job; const to = HOST.nearest(p.home.x + Math.round(Math.random() * 6 - 3), p.home.y + Math.round(Math.random() * 6 - 3), HOST.walkable, 6) || p.home;
    if (Math.max(Math.abs(p.x - p.home.x), Math.abs(p.y - p.home.y)) <= 6 || !HOST.routeTo(p, to)) return botDone(p);
    j.stage = 'home'; p.then = () => { if (p.job === j) botDone(p); };
  }
  function botGo(p, job, to, at) {                                // set off for a tile; "at" runs when they stand beside it
    job.t0 = HOST.tick; if (job.claim) botClaim[job.claim] = p.who; p.job = job; p.last = null;
    const there = () => { if (p.job !== job) return; botFace(p, to[0], to[1]); job.stage = 'work'; job.until = HOST.tick + (job.work || BOTS.work); job.at = at; };
    if (Math.abs(p.x - to[0]) + Math.abs(p.y - to[1]) <= 1) return there();
    if (!HOST.routeTo(p, { x: to[0], y: to[1] })) return botDone(p);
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
  const doerOf = (c, k, n) => { const d = c.doer || (c.doer = {}); d[k] = (d[k] || 0) + (n == null ? 1 : n); };   // DOER POINTS (Tom, 2026-12-10, 08:47): a computer player's jobs, paid as a player's
  /* THEIR THIRST IS THE GAME'S OWN (Tom, 2026-12-07: "I want computer players to simulate every mechanic that is available for real
     players. And that should be a rule"). The same drain, the same levels, the same points an hour (data.js, thirst()), kept with
     the cast (cast.bot.w). Each has a canteen, empty at first (w.can: 1 when it is full). A full canteen is one drink, anywhere;
     it is filled at the camp's well. At the well they do what a player who knows the game does: drink, and leave with it full. */
  const lvlOfW = v => Math.max(0, Math.min(3, Math.ceil(v * 3 - 1e-9)));
  function botThirst(c, now) {
    const TH = HOST.TAB('THIRST'), t = now || Date.now(), B = c.bot || (c.bot = { v: 0, t, fed: 0 }), W = B.w || (B.w = { v: 0, t, fed: 0, can: 0 });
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
  const stickN = q => { const FR = HOST.TAB('FIRE'), o = (HOST.crew.sticks || {})[stickKey(q)] || [0, 0], off = HOST.G && HOST.G.islandWood && !HOST.G.islandWood(q[0], q[1]); if (off) return 0; return FR.perTree - GROW(o[0], o[1], FR.perTree, FR.gaps, Date.now())[0]; }, stickTree = q => stickN(q) > 0;   // (from the host's own list, as the palms and the bamboo)
  function botSticks(p, tree, want) { const L = botLand(p), now = Date.now(), FR = HOST.TAB('FIRE'); let got = 0; if (!L || !tree) return want;
    L.trees.map(q => [Math.abs(q[0] - tree[0]) + Math.abs(q[1] - tree[1]), q]).filter(q => q[0] <= 24).sort((a, b) => a[0] - b[0]).some(([, q]) => { const k = stickKey(q);
      while (got < want && stickN(q) > 0) { const o = (HOST.crew.sticks = HOST.crew.sticks || {})[k] || [0, 0], r = GROW(o[0], o[1], FR.perTree, FR.gaps, now); HOST.crew.sticks[k] = window.SURVIVOR_CATALOG.take(r[0], r[1], now); got++; }
      return got >= want; });
    return got; }
  const canesAt = (k, now) => { const BM = HOST.TAB('BAMBOO'), q = ((HOST.crew.bamboo || {})[k] || [0, 0]).slice(); { const r = GROW(q[0], q[1], BM.each, BM.gaps || [BM.regrow / 24], now); q[0] = r[0]; q[1] = r[1]; } return { q, left: BM.each - q[0] }; };   // a bamboo stand, as the game counts it (data.js, standNow)
  const FLINTR = () => window.SURVIVOR_CATALOG.TUNE.reach.flint;   // the band the flint rock lies in, tiles from the beach
  const nearHome = (p, c, r) => Math.max(Math.abs(c.x - p.home.x), Math.abs(c.y - p.home.y)) <= (r || BOTS.reach);
  /* BUILD AND REPAIR, ALL OF IT (Tom, 2026-12-10, 12:40: "Teach the computer players to build and repair. because they're supposed to be able
     to do everything that a normal non computer player can do."). A project is a marked-out site (a heap after Break is one too), or a roof
     going up on a platform. What it still lacks, of bamboo, twine and fronds; a thing two must build (the bench) takes no more than half
     of each from one player, as in the game (data.js, siteGive). */
  const PROJ = ['bamboo', 'twine', 'frond'];   // what the builders haul to any marker (so a pole or a net going up at camp gets their bamboo and twine too; leaves are cut by whoever weaves)
  /* ONE WAY OF BUILDING (Tom, 2026-12-11): a mat, a basket, a pole and a net are set down with the marker and filled, for the computer players
     as for anyone. MK: what a marker makes, whichever list it is on. A craft pays one deed when done and no doer points (as before). */
  const CRAFTS0 = window.SURVIVOR_CATALOG.CRAFTS, MK = id => (HOST.TAB('BUILDS'))[id] || CRAFTS0[id] || {};
  const HOLD = window.SURVIVOR_CATALOG.TUNE.pack.slots + 1;        // what anyone carries in one go: nine slots and the hands
  const craftSite = (p, id) => HOST.crew.things.find(c => c.kind === 'site' && c.makes === id && c.map === 'world' && nearHome(p, c)) || null;
  const craftLack = (p, id, k) => { const c = craftSite(p, id), n = (MK(id).needs || {})[k] || 0; return Math.max(0, n - ((c && c.got && c.got[k]) || 0)); };
  const boxed = c => { const BX = window.SURVIVOR_CATALOG.BOXES[c.kind]; if (BX) { c.need = 1; c.cap = BX.cap.slice(); c.slots = []; c.holds = null; c.found = null; } };
  /* what they carry that it wants goes in; true once it is finished. Finished, a thing that is carried (lays) is in their pack: they pick it up. */
  function botCraft(p, id, at) { const pk = botPack(p.cast), B = MK(id); let c = craftSite(p, id);
    if (!c) { at = at || botSpot(p); if (!at || HOST.thingAt('world', at.x, at.y)) return false; c = { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), map: 'world', x: at.x, y: at.y, kind: 'site', makes: id, need: Object.assign({}, B.needs), got: {}, holds: null, found: null, by: p.who }; HOST.crew.things.push(c); }
    Object.keys(c.need).forEach(k => { const m = Math.min(pk[k] || 0, c.need[k] - ((c.got || {})[k] || 0)); if (m > 0) { pk[k] -= m; (c.got = c.got || {})[k] = (c.got[k] || 0) + m; } });
    if (Object.keys(c.need).some(k => ((c.got || {})[k] || 0) < c.need[k])) { HOST.quiet(); return false; }
    deedOf(p.cast, 'build', 1);
    if (B.lays) { HOST.crew.things.splice(HOST.crew.things.indexOf(c), 1); pk[B.lays] = (pk[B.lays] || 0) + 1; }
    else { c.kind = B.becomes || id; delete c.makes; delete c.need; delete c.got; c.by = p.who; boxed(c); }
    HOST.quiet(); return true; }
  /* one that a tribemate finished lies at camp: theirs to pick up */
  const pickMade = (p, item) => { const g = (HOST.crew.ground || []).find(q => q.map === 'world' && q.item === item && nearHome(p, q)); if (!g) return false; HOST.crew.ground.splice(HOST.crew.ground.indexOf(g), 1); const pk = botPack(p.cast); pk[item] = (pk[item] || 0) + 1; HOST.quiet(); return true; };
  const projOf = c => c.kind === 'site' ? c : (c.up && !c.of ? c.up : null);   // (an upgrade: the roof on a platform, the big fire on a pit)   // the record that holds need and got
  const lackOf = (c, who) => { const u = projOf(c); if (!u) return {}; const B = MK(u.makes), n = typeof u.need === 'number' ? { bamboo: u.need } : (u.need || {}), g = typeof u.got === 'number' ? { bamboo: u.got } : (u.got || {}), mine = B.pair && who ? ((u.gave || {})[who] || {}) : null, out = {};
    PROJ.forEach(k => { let m = (n[k] || 0) - (g[k] || 0); if (mine) m = Math.min(m, Math.ceil((n[k] || 0) / 2) - (mine[k] || 0)); if (m > 0) out[k] = m; }); return out; };
  /* THE SHELTER IS THE REAL PLAYERS' TO PLACE (Tom, 2026-12-13, 13:53: "computer players don't matter"): in a tribe with a real player the
     computer players never start the platform, and leave its spot alone till the tribe has agreed it (c.agree, data.js); then they help
     fill it. A tribe of computer players only starts its own, as before. */
  const hasReal = p => { const S = HOST.crew.season; return !!(S && p.cast && (S.cast || []).some(c => c.tribe === p.cast.tribe && c.cpu === false && !c.out)); };
  const botProject = p => HOST.crew.things.find(c => c.map === 'world' && !c.of && !c.agree && nearHome(p, c) && projOf(c) && Object.keys(lackOf(c, p.who)).length && !botClaim['site' + c.id]) || null;
  /* in, as the game does it: the pieces given, the deeds and the doer points; finished when nothing is lacking (data.js, siteGive and upGive) */
  function projGive(c, p, k, m) { const u = projOf(c); if (!u || m <= 0) return 0; m = Math.min(m, lackOf(c, p.who)[k] || 0); if (m <= 0) return 0;
    u.need = typeof u.need === 'number' ? { bamboo: u.need } : u.need; u.got = typeof u.got === 'number' ? { bamboo: u.got } : (u.got || {}); u.got[k] = (u.got[k] || 0) + m;
    const B = MK(u.makes), craft = !!CRAFTS0[u.makes]; if (B.pair) { const gv = u.gave = u.gave || {}, mine = gv[p.who] = gv[p.who] || {}; mine[k] = (mine[k] || 0) + m; }
    if (!craft) { deedOf(p.cast, 'build', m); doerOf(p.cast, 'build', m); } else if (!Object.keys(lackOf(c)).length) deedOf(p.cast, 'build', 1);
    if (!Object.keys(lackOf(c)).length) { if (c.kind === 'site') { if (B.lays) { HOST.crew.things = HOST.crew.things.filter(q => q !== c); (HOST.crew.ground = HOST.crew.ground || []).push({ map: c.map, x: c.x, y: c.y, item: B.lays }); }
        else { c.kind = B.becomes || c.makes; delete c.makes; delete c.need; delete c.got; delete c.gave; delete c.heap; HOST.crew.things.filter(q => q.of === c.id).forEach(q => { q.kind = c.kind; delete q.heap; });
          if (c.kind === 'firepit') { c.until = 0; c.wood = 0; c.score = 0; } if (c.kind === 'trap') { c.t = Date.now(); c.wear = 0; } if (c.kind === 'woodrack') c.wood = 0; if (c.kind === 'table') c.spots = []; if (c.kind === 'torchstand') c.torches = []; boxed(c); } }
      else { const mk = u.makes; delete c.up; if (c.owes && c.owes.length) { c.up = c.owes.shift(); if (!c.owes.length) delete c.owes; } if (B.sets) { c[B.sets] = true; HOST.quiet(); return m; } c.kind = mk; if (mk === 'shelter') c.wear = { v: 0, t: Date.now() }; HOST.crew.things.filter(q => q.of === c.id).forEach(q => { q.kind = mk; }); } }
    HOST.quiet(); return m; }
  const startedNear = (p, id) => { const B = (HOST.TAB('BUILDS'))[id] || {}; return HOST.crew.things.some(c => c.map === 'world' && nearHome(p, c) && (c.kind === id || (B.sets && c[B.sets]) || (c.kind === 'site' && c.makes === id) || (c.up && c.up.makes === id))); };
  const botNext = (p, only) => BRAIN.want.find(id => { const B = (HOST.TAB('BUILDS'))[id]; if (!B || startedNear(p, id) || (only && !only(id)) || (B.plans && hasReal(p))) return false; if (B.on) return HOST.crew.things.some(c => c.map === 'world' && c.kind === B.on && !c.of && !c.up && !(B.sets && c[B.sets]) && (!B.after || c[B.after]) && nearHome(p, c)); return true; }) || null;
  /* where a new one goes: on a platform with no roof going up (the roof); in the shallows close to shore (the trap); else open ground by the landing, as wide as it is */
  function botPlace(p, id) { const B = (HOST.TAB('BUILDS'))[id], mk = { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), kind: 'site', makes: id, need: Object.assign({}, B.needs), got: {}, holds: null, found: null, by: p.who };
    if (B.on) { const r = HOST.crew.things.find(c => c.map === 'world' && c.kind === B.on && !c.of && !c.up && !(B.sets && c[B.sets]) && (!B.after || c[B.after]) && nearHome(p, c)); if (!r) return null; r.up = { makes: id, need: Object.assign({}, B.needs), got: {}, by: p.who }; HOST.quiet(); return r; }
    let at = null;
    if (B.shore) { const GG = HOST.G, SH = ['w', 'v', 'vs', 'vw', 've'], ok = (x, y) => { if (!SH.includes(HOST.tileOf('world', x, y)) || HOST.thingAt('world', x, y)) return false; const R0 = B.board ? 1 : 2; for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) if (GG && GG.islandGround && 'esg'.includes(GG.islandGround(x + dx, y + dy))) return true; return false; };
      at = HOST.nearest(p.home.x, p.home.y, ok, BRAIN.near * 3); }
    else at = botSpot(p, B.wide || 1);
    if (!at) return null; const c = Object.assign(mk, { map: 'world', x: at.x, y: at.y }); HOST.crew.things.push(c);
    for (let i = 1; i < (B.wide || 1); i++) HOST.crew.things.push({ id: c.id + 'r' + (i > 1 ? i : ''), map: 'world', x: at.x + i, y: at.y, kind: 'siteend', of: c.id, n: i, holds: null, found: null });
    HOST.quiet(); return c; }
  function botSpot(p, wide) {                                     // where to build: open sand or grass by the landing, a step clear of everything else (as wide as the build)
    const clear = (x, y) => { const t = HOST.tileOf('world', x, y); if (!(t === 's' || t === 'g') || !HOST.walkable(x, y)) return false; if (Math.max(Math.abs(x - p.home.x), Math.abs(y - p.home.y)) < 2) return false;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (HOST.thingAt('world', x + i, y + j)) return false; const u = HOST.tileOf('world', x + i, y + j); if (u === 'p') return false; }
      return !HOST.people.some(q => q.home && q.home.x === x && q.home.y === y) && !(HOST.crew.ground || []).some(g => g.map === 'world' && g.x === x && g.y === y); };
    return HOST.nearest(p.home.x, p.home.y, (x, y) => { for (let i = 0; i < (wide || 1); i++) if (!clear(x + i, y)) return false; return true; }, BRAIN.near);
  }
  function botScores(p, now) {
    const mode = botsMode(), B = botBelly(p.cast, now), D = (HOST.SEA && HOST.SEA.dialsOf) ? HOST.SEA.dialsOf(p.cast) : { food: 1, fire: 1, lazy: 1, tribe: 1 }, out = [];
    const dial = k => D[k] == null ? 0 : D[k], tilt = 0.5 + 0.5 * (D.tribe == null ? 1 : D.tribe), island = mode === 'island';
    const add = (kind, need, w, go) => { if (need > 0 && w > 0) out.push({ kind, need: Math.round(need * 100) / 100, score: Math.round(need * w * 100) / 100, go }); };
    const L = island ? (botLand(p) || { palms: [], trees: [], canes: [], rocks: [] }) : null, A = B.at || (B.at = {}), pk0 = botPack(p.cast);
    /* food */
    const eatAt = dial('food') >= 3 ? 1 : BOTS.eatAt, lazy = BOTS.lazy * [0.25, 1, 1.75, 2.5][Math.max(0, Math.min(3, Math.round(dial('lazy'))))];
    if (dial('food') > 0 && p.belly <= eatAt && B.next == null) B.next = now + Math.random() * lazy * 3600000;   // empty: they get round to it in their own time
    add('food', dial('food') > 0 && p.belly <= eatAt && now >= B.next ? BRAIN.needFood : 0,   /* an empty belly comes before everything else */ Math.max(1, dial('food')), () => {
      if (mode === 'free') { p.job = { kind: 'eat', stage: 'work', until: HOST.tick + BOTS.work, at: () => { botFed(p); HOST.quiet(); botDone(p); } }; return; }
      const mine = EATS.find(k => pk0[k] > 0);                   // FROM THEIR OWN BACKPACK FIRST, then what the tribe has put by, then the island
      if (mine) { const job = { kind: 'eat', limit: 1e9 }; return botGo(p, job, [p.x, p.y], () => {
        if (mine === 'coconut') return botOpen(p, job, ok => { if (ok) botAte(p, 1); HOST.quiet(); botHome(p); });   // a whole one is opened first
        if (mine === 'coconut_o') { pk0[mine]--; botAte(p, 1); HOST.quiet(); return botHome(p); }
        botCookFind(p, job, mine); }); }   // a grub or a fish: into the pot if it can be
      const SF0 = HOST.G.survivorFire, hot = SF0 ? HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && c.batch && c.food && c.food.length && SF0.done(c, now) && !botClaim['pot' + c.id]) : null;
      if (hot) return botGo(p, { kind: 'serve', claim: 'pot' + hot.id }, [hot.x, hot.y], () => { const t = Date.now(), FD = HOST.TAB('FOOD'); if (hot.batch && hot.food && hot.food.length && SF0.done(hot, t)) { const q = hot.food.shift(); if (!hot.food.length) hot.batch = null; botAte(p, (FD[q.id] || {}).cooked || 1); } HOST.quiet(); botHome(p); });   // cooked food waiting in the tribe's pot: "Anyone at the fire can take cooked food out"
      const lean = (D.tribe == null ? 1 : D.tribe) < 2, plan = cookPlan(p, now); if (lean && plan) return botCook(p, plan);   // rice as their everyday food
      const put = foodNear(p); if (put) return botGo(p, { kind: 'larder', claim: 'store' + put.id, limit: 1e9 }, [put.x, put.y], () => { const job = p.job; if (!put.take()) return botHome(p);
        pk0[put.food] = (pk0[put.food] || 0) + 1; HOST.quiet();
        if (put.food === 'coconut') return botOpen(p, job, ok => { if (ok) botAte(p, 1); HOST.quiet(); botHome(p); });
        if (put.food === 'coconut_o') { pk0.coconut_o--; botAte(p, 1); HOST.quiet(); return botHome(p); }
        botCookFind(p, job, put.food); });
      const day = dayKey(), palm = nearestOf(p, L.palms, q => palmHas(q[0], q[1], now)), rock = nearestOf(p, L.rocks, q => (HOST.crew.rocks || {})[q[0] + ',' + q[1]] !== day);
      /* A COCONUT ON A PALM IS A SURE MEAL; A ROCK IS A GAMBLE (2026-12-09, from the test season: a tribe whose rocks lay nearer than its palms
         turned rocks all season, mostly for damp sand, and went hungry with 30 coconuts on its palms). So the walk to a rock is weighed by its odds:
         of a camp's rocks, so many hide a grub (catalog.js, RESOURCES.rock). */
      const RK0 = window.SURVIVOR_CATALOG.RESOURCES.rock, odds = Math.max(0.05, RK0.gives.grub.aDay / RK0.camp.n);
      const d = q => q ? Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y) : 1e9, pick = !rock || (palm && d(palm) <= d(rock) / odds) ? (palm || rock) : rock;
      const fp = fishPlan(p); if (fp && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt)) return botFish(p, fp);
      if (!fp && pk0.net > 0 && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt) && botNetFish(p)) return;   // the net they made, and someone to cast it with
      if (!fp && pk0.pole > 0 && (!pick || dial('food') >= 2 || Math.random() < BOTS.fishAt) && botPoleFish(p)) return;   // no spear: the pole they made   // the tribe's spear: the keen always fish, the rest now and then
      if (pick && pick === palm) return botGo(p, { kind: 'palm', claim: palm[0] + ',' + palm[1], limit: 1e9 }, palm, () => {
        const k = palm[0] + ',' + palm[1], q = (HOST.crew.palms = HOST.crew.palms || {})[k] || [0, 0]; if (!palmHas(palm[0], palm[1], Date.now())) return botHome(p);
        const PM = HOST.TAB('PALM'), nut = k => { const t = Date.now(), o = (HOST.crew.palms[k] || [0, 0]).slice(), r = GROW(o[0], o[1], PM.each, palmGapsAt(+k.split(',')[0], +k.split(',')[1], PM), t), u = window.SURVIVOR_CATALOG.take(r[0], r[1], t); o[0] = u[0]; o[1] = u[1]; HOST.crew.palms[k] = o; };   // one coconut off a palm, by the one regrowth rule
        nut(k); pk0.coconut = (pk0.coconut || 0) + 1; deedOf(p.cast, 'food'); HOST.quiet();   // into the pack, whole: it has to be opened
        /* ONE MORE FOR LATER, if the palm has it (Tom, 2026-12-07, the Tribe-minded dial: high, "food goes in the sack or on the table, for everyone"; low, "it keeps more in its own backpack and eats from that first"). */
        const share = (D.tribe == null ? 1 : D.tribe) >= 2, st = share ? storeNear(p, 'coconut') : null, job = p.job;
        /* (a palm holds one coconut now, so the second comes off the nearest other palm of the grove, within a short walk, in the same stop) */
        const palm2 = nearestOf({ x: palm[0], y: palm[1] }, L.palms, q => palmHas(q[0], q[1], Date.now()) && Math.abs(q[0] - palm[0]) + Math.abs(q[1] - palm[1]) <= 24), more = !!palm2 && (share ? !!st : (pk0.coconut || 0) - 1 < BRAIN.keep);
        if (more) { nut(palm2[0] + ',' + palm2[1]); pk0.coconut++; deedOf(p.cast, 'food'); HOST.quiet(); }
        botOpen(p, job, ok => { if (ok) botAte(p, 1); HOST.quiet();          // the first one opened and eaten; the second stays whole
          if (!more || !share) return botHome(p);
          botLeg(p, job, [st.x, st.y], 'carry', BOTS.work / 2, () => { if (pk0.coconut > 0 && st.put()) pk0.coconut--; HOST.quiet(); botHome(p); }); }); });
      if (pick) return botGo(p, { kind: 'rock', claim: rock[0] + ',' + rock[1], limit: 1e9 }, rock, () => {
        const k = rock[0] + ',' + rock[1]; (HOST.crew.rocks = HOST.crew.rocks || {})[k] = dayKey(); if (!(HOST.G.survivorGrubToday && HOST.G.survivorGrubToday(rock[0], rock[1]))) { HOST.quiet(); return botHome(p); }   // a grub, or damp sand: they cannot know which
        pk0.grub = (pk0.grub || 0) + 1; deedOf(p.cast, 'food'); HOST.quiet(); botCookFind(p, p.job, 'grub'); });   // a grub: cooked if the fire and the pot allow
      if (plan) return botCook(p, plan);                         // nothing to be found: now the rice (rationed)
    });
    if (!island) return out;                                     // "Eat for free": the island is left alone
    /* fire */
    /* WHOEVER HOLDS THE FLINT ROCK LIGHTS THE FIRE (2026-12-09, from the test season: anyone who stumbles on the rock keeps it, and a player
       who does not tend fires kept it in the backpack all season while the tribe's pit stood cold with wood beside it; two tribes of three had
       no fire for 26 days). With the rock in the pack and the tribe's pit cold, they see to the fire as an ordinary player would. */
    const pk = botPack(p.cast), rockIn = (pk.flintrock || 0) + (pk.flintrock_g || 0) > 0;
    const fireD = rockIn && dial('fire') < 1 && HOST.crew.things.some(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && !(c.until > now)) ? 1 : dial('fire');
    const f = fireD > 0 ? botFire(p, fireD >= 3 ? 2 : BOTS.woodAt) : null, cold = !!f && !(f.until > now);
    const src = cold && !rockIn ? flintNear(p) : null, canLight = !cold || rockIn || !!src;
    add('fire', !f ? 0 : cold && rockIn ? BRAIN.needCold : canLight ? 1 : ((f.wood || 0) < BOTS.carry ? 1 : 0), fireD * tilt, () => { const tree = nearestOf(p, L.trees, stickTree) || (HOST.crew.things.some(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && c.wood > 0) ? [p.x, p.y] : null); if (!tree) return;   // (no flint anywhere: the sticks are laid once, ready, and the pit waits)
      const job = { kind: 'wood', claim: 'fire' + f.id, limit: BOTS.woodMins * 3600 };
      const back = () => { const S0 = job.src; if (!S0 || !(pk.flint > 0)) return botHome(p);          // THE FLINT GOES BACK WHERE IT WAS (Tom: "Just use it and then go put it back")
        botLeg(p, job, [S0.x, S0.y], 'return', BOTS.work / 2, () => { pk.flint = 0; S0.put(); p.tools = {}; HOST.quiet(); botHome(p); }); };
      const atFire = () => { const t = Date.now(), FR = HOST.TAB('FIRE'), H = 3600000, SF = HOST.G.survivorFire; if (SF) SF.settle(f, t);
        if (f.until > t) f.until = Math.min(t + FR.hours * H, f.until + job.sticks * FR.stick * H);   // onto a burning fire
        else { f.wood = Math.min(FR.hours / FR.stick, (f.wood || 0) + job.sticks); botLight(p, f, t); }   // into a cold pit, and lit if they carry a flint or a flint rock
        deedOf(p.cast, 'fire', job.sticks); doerOf(p.cast, 'wood', job.sticks); HOST.quiet(); back(); };
      const toFire = () => { job.sticks = job.had || botSticks(p, tree, BOTS.carry); if (job.sticks < 1) return botHome(p); botClaim[job.claim] = p.who; botLeg(p, job, [f.x, f.y], 'carry', BOTS.work, atFire, () => { botSkip['fire' + f.id] = HOST.tick + BOTS.jobMins * 3600; }); };
      const toTree = () => botLeg(p, job, tree, 'go', BOTS.work, toFire);
      const rack = HOST.crew.things.find(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && c.wood > 0);
      if (rack && !src) return botGo(p, job, [rack.x, rack.y], () => { const n = Math.min(BOTS.carry, rack.wood || 0); if (n < 1) return botHome(p); rack.wood -= n; job.had = n; HOST.quiet(); toFire(); });   // the tribe's firewood rack first: that is what it is for
      if (!src) return botGo(p, job, tree, toFire);
      return botGo(p, job, [src.x, src.y], () => { if (src.take()) { pk.flint = 1; job.src = src; p.tools = { flint: 1 }; HOST.quiet(); } toTree(); }); });   // the tribe's flint first, from wherever it lies; then the wood
    /* stock: firewood onto the tribe's rack (Tom, 2026-12-07: the tribe-minded put "firewood on the rack ... for everyone"). The emptier the rack, the more it calls; the Tribe-minded dial is the weight: at 1 only an empty rack, at 2 under half, at 3 under two thirds, at 0 never. */
    const RK = (HOST.TAB('BUILDS')).woodrack || { holds: 16 }, lowRack = (D.tribe || 0) > 0 ? HOST.crew.things.find(c => c.kind === 'woodrack' && c.map === 'world' && nearHome(p, c) && (c.wood || 0) < RK.holds && !botClaim['rack' + c.id]) : null;
    add('stock', lowRack ? 1 - (lowRack.wood || 0) / RK.holds : 0, D.tribe || 0, () => { const tree = nearestOf(p, L.trees, stickTree); if (!tree) return;
      const job = { kind: 'stock', claim: 'rack' + lowRack.id, limit: BOTS.stockMins * 3600 };
      return botGo(p, job, tree, () => { job.got = botSticks(p, tree, BOTS.carry); if (job.got < 1) return botHome(p); botClaim[job.claim] = p.who; botLeg(p, job, [lowRack.x, lowRack.y], 'carry', BOTS.work / 2, () => { if (HOST.crew.things.includes(lowRack)) { const n = Math.min(job.got || 0, RK.holds - (lowRack.wood || 0)); lowRack.wood = (lowRack.wood || 0) + n; deedOf(p.cast, 'fire', n); } HOST.quiet(); botHome(p); }); }); });
    /* trail torches (Tom, 2026-12-07). "It would just be your working area that you light": about 15 torches light the 36 tiles round the
       beach, "two or three each" for a tribe of six, so each computer player makes its share (3 with the Building dial at 3, else 2) and
       stops. Spaced evenly; none past the working area; none along the well trail ("already marked by being a trail"). By the game's own
       steps: the tribe's machete fetched, one frond cut and the machete walked straight back, one cane, the torch built where it will
       stand, then lit at the camp fire if it burns. FRONDS, by the Tribe-minded dial ("Yes, tie it to tribe minded"): at 2 or 3 they
       cut only from a palm with all three and take one; at 0 or 1 they will take a palm down to one. Never the last. */
    /* (2026-12-10: a trail torch is one bamboo, cut by hand; lighting it burns a husk, so it is lit only if they carry one) */
    const frondOk = q => { const f = frondsOf(q[0] + ',' + q[1], now); return (D.tribe == null ? 1 : D.tribe) >= 2 ? f >= 3 : f >= 2; };   // FRONDS by the Tribe-minded dial: at 2 or 3 only from a palm with all three; at 0 or 1 down to one. Never the last (the roof, builds)
    const TR = { casual: BOTS.torchCasual, grinder: BOTS.torchGrinder }[p.cast.sched] || BOTS.torchRegular || [2, 3], TB = B.torches || 0, share = dial('build') >= 3 ? TR[1] : dial('build') > 0 ? TR[0] : 0,   // (by the kind of player: catalog.js, BOTS.body.torch*)
    spot = TB < share ? torchSpot(p) : null, caneT = spot ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left > 0) : null;
    const campUp = HOST.crew.things.some(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c)) && HOST.crew.things.some(c => c.kind === 'shelter' && !c.of && c.map === 'world' && nearHome(p, c));   // FIRST THINGS FIRST (Tom, 2026-12-12: a real player builds "what they want to build now"): torches pull little till the camp has a fire pit and a roofed shelter
    add('torch', caneT ? (campUp ? BRAIN.needTorch : BRAIN.needTorchEarly) : 0, dial('build') * tilt, () => { const job = { kind: 'torch', claim: 'torch' + spot.x + ',' + spot.y, limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      const light = () => { const f1 = HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && c.until > Date.now()), g = (HOST.crew.ground || []).find(q => q.map === 'world' && q.x === spot.x && q.y === spot.y && q.item === 'ttorch'); if (!f1 || !g || !(pk1.husk > 0)) return botHome(p);
        HOST.crew.ground.splice(HOST.crew.ground.indexOf(g), 1); pk1.ttorch = 1; HOST.quiet();                      // picked up again, carried to the fire, lit, carried back and planted
        botLeg(p, job, [f1.x, f1.y], 'carry', BOTS.work / 2, () => { if (f1.until > Date.now() && pk1.husk > 0) { pk1.husk--; doerOf(p.cast, 'torch'); pk1.ttorch = 0; pk1.ttorch_l = 1; } botLeg(p, job, [spot.x, spot.y], 'carry', BOTS.work / 2, () => { const it = pk1.ttorch_l > 0 ? 'ttorch_l' : 'ttorch'; pk1.ttorch = 0; pk1.ttorch_l = 0; HOST.crew.ground.push(Object.assign({ map: 'world', x: spot.x, y: spot.y, item: it, by: p.who }, it === 'ttorch_l' ? { lit: Date.now() } : {})); HOST.quiet(); botHome(p); }); }); };
      const plant = () => { if (!(pk1.bamboo > 0) || HOST.thingAt('world', spot.x, spot.y) || (HOST.crew.ground || []).some(q => q.map === 'world' && q.x === spot.x && q.y === spot.y)) return botHome(p);
        pk1.bamboo--; (HOST.crew.ground = HOST.crew.ground || []).push({ map: 'world', x: spot.x, y: spot.y, item: 'ttorch', by: p.who }); B.torches = TB + 1; deedOf(p.cast, 'build', 1); HOST.quiet(); light(); };
      const toSpot = () => botLeg(p, job, [spot.x, spot.y], 'carry', BOTS.work, plant);
      return botGo(p, job, caneT, () => { const k = caneT[0] + ',' + caneT[1], t = Date.now(), st = canesAt(k, t); if (st.left < 1) return botHome(p); st.q[0]++; if (!st.q[1]) st.q[1] = t; (HOST.crew.bamboo = HOST.crew.bamboo || {})[k] = st.q; pk1.bamboo = (pk1.bamboo || 0) + 1; HOST.quiet(); toSpot(); }); });
    /* an unlit torch of the camp's, and the fire burning: someone who cares for building or for fire lights it */
    const dim = (dial('build') > 0 || dial('fire') > 0) ? (HOST.crew.ground || []).find(q => q.map === 'world' && q.item === 'ttorch' && nearHome(p, q) && !botClaim['torch' + q.x + ',' + q.y]) : null, hot1 = dim ? HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c) && c.until > now) : null;
    add('relight', hot1 && botPack(p.cast).husk > 0 ? BRAIN.needRelight : 0, Math.max(dial('build'), dial('fire')) * tilt, () => { const job = { kind: 'relight', claim: 'torch' + dim.x + ',' + dim.y, limit: 21600 }, pk1 = botPack(p.cast);
      return botGo(p, job, [dim.x, dim.y], () => { const i = (HOST.crew.ground || []).indexOf(dim); if (i < 0) return botHome(p); HOST.crew.ground.splice(i, 1); pk1.ttorch = 1; HOST.quiet();
        botLeg(p, job, [hot1.x, hot1.y], 'carry', BOTS.work / 2, () => { if (hot1.until > Date.now() && pk1.husk > 0) { pk1.husk--; doerOf(p.cast, 'torch'); pk1.ttorch = 0; pk1.ttorch_l = 1; } botLeg(p, job, [dim.x, dim.y], 'carry', BOTS.work / 2, () => { const it = pk1.ttorch_l > 0 ? 'ttorch_l' : 'ttorch'; pk1.ttorch = 0; pk1.ttorch_l = 0; HOST.crew.ground.push(Object.assign({ map: 'world', x: dim.x, y: dim.y, item: it, by: dim.by || p.who }, it === 'ttorch_l' ? { lit: Date.now() } : {})); HOST.quiet(); botHome(p); }); }); }); });
    /* A HUSK FOR THE TORCHES (Tom, 2026-12-10: "I want the coconut husks a part of the economy of torches"). With a dark torch at camp, a
       fire burning and no husk in their pack, those who mind building or the fire knock a coconut down and open it: the husk is kept for
       the torch, the open coconut goes in the pack to be eaten. */
    const palmH = dim && hot1 && !(botPack(p.cast).husk > 0) ? nearestOf(p, L.palms, q => palmHas(q[0], q[1], now)) : null;
    add('husk', palmH ? BRAIN.needRelight : 0, Math.max(dial('build'), dial('fire')) * tilt, () => { const job = { kind: 'husk', claim: palmH[0] + ',' + palmH[1], limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      return botGo(p, job, palmH, () => { const k = palmH[0] + ',' + palmH[1]; if (!palmHas(palmH[0], palmH[1], Date.now())) return botHome(p);
        const PM = HOST.TAB('PALM'), t = Date.now(), o = ((HOST.crew.palms = HOST.crew.palms || {})[k] || [0, 0]).slice(), r = GROW(o[0], o[1], PM.each, palmGapsAt(palmH[0], palmH[1], PM), t), u = window.SURVIVOR_CATALOG.take(r[0], r[1], t); o[0] = u[0]; o[1] = u[1]; HOST.crew.palms[k] = o;
        pk1.coconut = (pk1.coconut || 0) + 1; HOST.quiet(); botOpen(p, job, ok => { if (ok) { pk1.coconut_o = (pk1.coconut_o || 0) + 1; HOST.quiet(); } botHome(p); }); }); });
    /* THE FISH TRAP (2026-12-10: computer players do "everything that a real player would do"). One who cares for food empties the tribe's trap
       when there is a fish in it: into their pack, to be cooked and eaten like any fish they catch. */
    const GG = HOST.G, trapT = dial('food') > 0 && GG && GG.survivorTrapFish ? HOST.crew.things.find(c => c.kind === 'trap' && c.map === 'world' && nearHome(p, c) && GG.survivorTrapFish(c) > 0 && !botClaim['trap' + c.id]) : null;
    /* NIGHT SNAILS (catalog.js, TUNE.snail; Tom, 2026-12-11): one lying out round camp is picked up and cooked or eaten, as a grub is */
    const snailG = dial('food') > 0 ? (HOST.crew.ground || []).filter(g => g.snail && g.map === 'world' && nearHome(p, g, 70) && !botClaim['snail' + g.x + ',' + g.y]).map(g => [Math.abs(g.x - p.x) + Math.abs(g.y - p.y), g]).sort((a, b) => a[0] - b[0]).map(q => q[1])[0] : null;
    add('snail', snailG ? BRAIN.needSnail : 0, dial('food') * tilt, () => { const g = snailG, job = { kind: 'snail', claim: 'snail' + g.x + ',' + g.y, limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      return botGo(p, job, [g.x, g.y], () => { const i = (HOST.crew.ground || []).indexOf(g); if (i < 0) return botHome(p); HOST.crew.ground.splice(i, 1); pk1.snail = (pk1.snail || 0) + 1; deedOf(p.cast, 'food'); doerOf(p.cast, 'snail'); HOST.quiet(); botCookFind(p, p.job, 'snail'); }); });
    /* SHORE CRABS (catalog.js, TUNE.crab; Tom, 2026-12-11): the day's twin of the snail, picked up the same way */
    const crabG = dial('food') > 0 ? (HOST.crew.ground || []).filter(g => g.crab && g.map === 'world' && nearHome(p, g, 90) && !botClaim['crab' + g.x + ',' + g.y]).map(g => [Math.abs(g.x - p.x) + Math.abs(g.y - p.y), g]).sort((a, b) => a[0] - b[0]).map(q => q[1])[0] : null;
    add('crab', crabG ? BRAIN.needSnail : 0, dial('food') * tilt, () => { const g = crabG, job = { kind: 'crab', claim: 'crab' + g.x + ',' + g.y, limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      return botGo(p, job, [g.x, g.y], () => { const i = (HOST.crew.ground || []).indexOf(g); if (i < 0) return botHome(p); HOST.crew.ground.splice(i, 1); pk1.crab = (pk1.crab || 0) + 1; deedOf(p.cast, 'food'); doerOf(p.cast, 'crab'); HOST.quiet(); botCookFind(p, p.job, 'crab'); }); });
    add('trap', trapT ? BRAIN.needTrap : 0, dial('food') * tilt, () => { const job = { kind: 'trap', claim: 'trap' + trapT.id, limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      return botGo(p, job, [trapT.x, trapT.y], () => { const n = trapT.kind === 'trap' ? GG.survivorTrapFish(trapT) : 0; if (n > 0) { pk1.fish = (pk1.fish || 0) + n; GG.survivorTrapTake(trapT, n); deedOf(p.cast, 'food', n); doerOf(p.cast, 'fish', n); HOST.quiet(); } botHome(p); }); });
    /* THE ROOF (Tom, 2026-12-10, 07:11: computer players do "everything that a real player would do"). When the tribe's roof shows wear (a
       little sparse), one who cares for building fetches the machete, cuts TUNE.roof.mend fronds by their palm rule, walks the machete back
       and mends a step. */
    const RF = window.SURVIVOR_CATALOG.TUNE.roof, RC = window.SURVIVOR_CATALOG.rain, roofT = dial('build') > 0 ? HOST.crew.things.find(c => c.kind === 'shelter' && !c.of && c.map === 'world' && nearHome(p, c) && c.wear && RC.look(RC.wear(HOST.crew.weather, c.wear, now, GK())) >= 1 && !botClaim['roof' + c.id]) : null;
    const machR = roofT ? toolNear(p, 'machete') : null, palmR = machR ? nearestOf(p, L.palms, frondOk) : null;
    add('roof', palmR ? BRAIN.needRoof : 0, dial('build') * tilt, () => { const job = { kind: 'roof', claim: 'roof' + roofT.id, limit: BOTS.jobMins * 3600 }, pk1 = botPack(p.cast);
      const mend = () => botLeg(p, job, [roofT.x, roofT.y], 'carry', BOTS.work, () => { const t = Date.now(); if (roofT.kind === 'shelter' && roofT.wear && (pk1.frond || 0) >= RF.mend) { pk1.frond -= RF.mend; roofT.wear = { tarp: roofT.wear.tarp ? t : undefined, v: Math.max(0, RC.wear(HOST.crew.weather, roofT.wear, t, GK()) - 1), t }; deedOf(p.cast, 'build', RF.mend); doerOf(p.cast, 'build', RF.mend); HOST.quiet(); } botHome(p); });
      const back = () => botLeg(p, job, [machR.x, machR.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machR.put(); p.tools = {}; HOST.quiet(); } (pk1.frond || 0) >= RF.mend ? mend() : botHome(p); });   // THE MACHETE GOES STRAIGHT BACK
      const cut = () => { if ((pk1.frond || 0) >= RF.mend || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.palms, frondOk); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { const k = q[0] + ',' + q[1]; while (pk1.machete > 0 && (pk1.frond || 0) < RF.mend && frondOk(q) && cutFrond(k, Date.now())) { pk1.frond = (pk1.frond || 0) + 1; HOST.quiet(); } cut(); }); };
      return botGo(p, job, [machR.x, machR.y], () => { if (!machR.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); cut(); }); });
    /* THEIR MAT (Tom, 2026-12-03: "Nobody starts with a mat: you craft it, 3 green fronds"; "weaving a mat is the first job of the
       season"; 2026-12-07: computer players do every mechanic a real player can). The Rest dial is how much they care to sleep well:
       at 0 they never weave one. The tribe's machete is fetched, three fronds cut by the frond rule of their Tribe-minded dial (never
       the last), the machete walked straight back, the mat woven, and laid near camp. Numbers are Claude's. */
    /* (2026-12-08: the mat is woven from screw pine leaves, not fronds. A pine may be cut bare: it does not die. The tribe-minded
       leave one leaf on each pine for the others; the rest take all three.) */
    const leafOk = q => leavesOf(q[0] + ',' + q[1], now) >= ((D.tribe == null ? 1 : D.tribe) >= 2 ? 2 : 1);
    const noMat = !B.matAt && !(pk0.mat > 0), machM = noMat && dial('rest') > 0 ? toolNear(p, 'machete') : null, pineM = machM ? nearestOf(p, L.pines || [], leafOk) : null;
    /* THE WOVEN PILLOW (2026-12-11; computer players do what a player can): those who care most for rest (Rest 2 or 3) cut two more leaves on the
       same trip and weave a pillow with their mat. Those who have their mat already do not go back for one (C). */
    const PILLOW = dial('rest') >= 2 && window.SURVIVOR_CATALOG.CRAFTS.wpillow ? window.SURVIVOR_CATALOG.CRAFTS.wpillow.needs.leaf : 0, LEAVES = 3 + PILLOW;
    add('mat', pineM ? BRAIN.needMat : 0, dial('rest'), () => { const job = { kind: 'mat', limit: 1e9 }, pk1 = botPack(p.cast);
      const lay = () => { if (!(pk1.mat > 0)) return botHome(p); const at = botSpot(p); if (!at) return botHome(p); botLeg(p, job, [at.x, at.y], 'carry', BOTS.work / 2, () => { pk1.mat = 0; B.matAt = { map: 'world', x: at.x, y: at.y }; B.matT = Date.now(); p.matAt = B.matAt; HOST.quiet(); botHome(p); }); };
      const weave = () => { if (botCraft(p, 'mat')) { if (PILLOW && (pk1.leaf || 0) >= PILLOW && !(pk1.wpillow > 0) && !(pk1.pillow > 0)) botCraft(p, 'wpillow'); return lay(); } botHome(p); };   // the marker, the leaves in, and the mat that lies there is theirs
      const back = () => botLeg(p, job, [machM.x, machM.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machM.put(); p.tools = {}; HOST.quiet(); } weave(); });   // THE MACHETE GOES STRAIGHT BACK
      const ok1 = q => leavesOf(q[0] + ',' + q[1], Date.now()) >= ((D.tribe == null ? 1 : D.tribe) >= 2 ? 2 : 1);
      const cut = () => { if ((pk1.leaf || 0) >= LEAVES || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.pines || [], ok1); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { const k = q[0] + ',' + q[1]; while (pk1.machete > 0 && (pk1.leaf || 0) < LEAVES && ok1(q) && cutLeaf(k, Date.now())) { pk1.leaf = (pk1.leaf || 0) + 1; HOST.quiet(); }
          cut(); }, () => { (L.pines || []).splice((L.pines || []).indexOf(q), 1); cut(); return true; }); };   // (a pine that cannot be walked up to is passed over)
      return botGo(p, job, [machM.x, machM.y], () => { if (!machM.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); cut(); }); });
    /* THE TRIBE'S WOVEN BASKETS (Tom, 2026-12-10, 16:57 and 18:15: woven from screw pine leaves, 6 small and 12 big; a woven basket is worth a
       camp point, one of each kind). Once they have their mat, the builders (Build dial 1 or more) weave the kind the tribe has not got: the
       machete fetched, leaves cut by the same rule as for the mat, the machete walked straight back, the basket woven and set down at camp,
       empty. One weaver a kind a tribe at a time. */
    const CRB = window.SURVIVOR_CATALOG.CRAFTS, kindB = ['basket_s', 'basket_l'].find(k => CRB[k] && !HOST.crew.things.some(c => c.kind === k && c.by && c.map === 'world' && nearHome(p, c)) && !botClaim['weave' + (p.tribe && p.tribe.name) + k]);
    const machB2 = kindB && B.matAt && dial('build') >= 1 ? toolNear(p, 'machete') : null, pineB = machB2 ? nearestOf(p, L.pines || [], leafOk) : null;
    add('basket', pineB ? BRAIN.needBasket : 0, dial('build'), () => { const N = Math.min(HOLD, craftLack(p, kindB, 'leaf')), job = { kind: 'basket', claim: 'weave' + (p.tribe && p.tribe.name) + kindB, limit: 1e9 }, pk1 = botPack(p.cast); botClaim[job.claim] = p.who;
      const set = () => { delete botClaim[job.claim]; if (!(pk1.leaf > 0)) return botHome(p); const st = craftSite(p, kindB), at = st || botSpot(p); if (!at) return botHome(p);
        botLeg(p, job, [at.x, at.y], 'carry', BOTS.work / 2, () => { botCraft(p, kindB, at); botHome(p); }); };   // to the marker (set down the first time), the leaves in; a big basket takes two loads
      const back = () => botLeg(p, job, [machB2.x, machB2.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machB2.put(); p.tools = {}; HOST.quiet(); } set(); });   // THE MACHETE GOES STRAIGHT BACK
      const leafNow = v => leavesOf(v[0] + ',' + v[1], Date.now()) >= ((D.tribe == null ? 1 : D.tribe) >= 2 ? 2 : 1);
      const cut = () => { if ((pk1.leaf || 0) >= N || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.pines || [], leafNow); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { const k = q[0] + ',' + q[1]; while (pk1.machete > 0 && (pk1.leaf || 0) < N && leafNow(q) && cutLeaf(k, Date.now())) { pk1.leaf = (pk1.leaf || 0) + 1; HOST.quiet(); }
          cut(); }, () => { (L.pines || []).splice((L.pines || []).indexOf(q), 1); cut(); return true; }); };
      return botGo(p, job, [machB2.x, machB2.y], () => { if (!machB2.take()) { delete botClaim[job.claim]; return botHome(p); } pk1.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); cut(); }); });
    /* THEIR BAMBOO POLE (2026-12-09). With no spear in the tribe, those who care most for food (the dial at 2 or 3) make a pole: the
       machete fetched, two canes cut, twine stripped from the beach hibiscus (two a tree), the machete walked straight back, the pole
       made. What it takes is the catalogue's (CRAFTS.pole). */
    const PC = window.SURVIVOR_CATALOG.CRAFTS.pole.needs, wantPole = !(pk0.pole > 0) && dial('food') >= 2 && !toolNear(p, 'fishgear') && L.shore && L.shore.length, machP = wantPole ? toolNear(p, 'machete') : null;
    const caneP = machP ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left >= PC.bamboo) : null, vauP = caneP ? nearestOf(p, L.vaus || [], q => twineAt(q, now) > 0) : null;
    if (wantPole) pickMade(p, 'pole');                              // one the builders finished at the marker lies at camp
    add('pole', vauP ? BRAIN.needPole : 0, dial('food') * tilt, () => { const job = { kind: 'pole', limit: 1e9 }, pk1 = botPack(p.cast);
      const make = () => { botCraft(p, 'pole'); botHome(p); };   // the marker, the canes and the bark in; the pole that lies there is theirs
      const back = () => botLeg(p, job, [machP.x, machP.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machP.put(); p.tools = {}; HOST.quiet(); } make(); });   // THE MACHETE GOES STRAIGHT BACK
      const strip = () => { if ((pk1.twine || 0) >= PC.twine || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.vaus || [], v => twineAt(v, Date.now()) > 0); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { while ((pk1.twine || 0) < PC.twine && twineCut(q, Date.now())) { pk1.twine = (pk1.twine || 0) + 1; HOST.quiet(); } strip(); }, () => { L.vaus.splice(L.vaus.indexOf(q), 1); strip(); return true; }); };
      const cane = () => botLeg(p, job, caneP, 'go', BOTS.press * PC.bamboo, () => { const k = caneP[0] + ',' + caneP[1], t = Date.now(), st = canesAt(k, t); if (st.left < PC.bamboo) return back(); st.q[0] += PC.bamboo; if (!st.q[1]) st.q[1] = t; (HOST.crew.bamboo = HOST.crew.bamboo || {})[k] = st.q; pk1.bamboo = (pk1.bamboo || 0) + PC.bamboo; HOST.quiet(); strip(); });
      return botGo(p, job, [machP.x, machP.y], () => { if (!machP.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); cane(); }); });
    /* THEIR TWINE NET (2026-12-09). Those who have made their pole go on to a net when nobody in the tribe has one: the machete, every
       strip of twine they can reach, the machete back; made once they hold the price. */
    const NC = window.SURVIVOR_CATALOG.CRAFTS.net.needs, tribeNet = HOST.people.some(q => q.tribe === p.tribe && q.cast && botPack(q.cast).net > 0);
    const wantNet = pk0.pole > 0 && !tribeNet && dial('food') >= 2 && !toolNear(p, 'fishgear'), machN = wantNet && !(pk0.net > 0) && craftLack(p, 'net', 'twine') > 0 ? toolNear(p, 'machete') : null, vauN = machN ? nearestOf(p, L.vaus || [], q => twineAt(q, now) > 0) : null;
    if (wantNet && (pk0.twine || 0) > 0) botCraft(p, 'net');         // each load of twine goes into the marker at camp; filled, the net is theirs
    if (wantNet && !(pk0.net > 0)) pickMade(p, 'net');
    add('net', vauN ? BRAIN.needNet : 0, dial('food') * tilt, () => { const job = { kind: 'net', limit: 1e9 }, pk1 = botPack(p.cast);
      const back = () => botLeg(p, job, [machN.x, machN.y], 'return', BOTS.work / 2, () => { if (pk1.machete > 0) { pk1.machete = 0; machN.put(); p.tools = {}; HOST.quiet(); } botHome(p); });   // THE MACHETE GOES STRAIGHT BACK
      const load = Math.min(HOLD, craftLack(p, 'net', 'twine'));     // a load is what anyone carries: ten
      const strip = () => { if ((pk1.twine || 0) >= load || !(pk1.machete > 0)) return back(); const q = nearestOf(p, L.vaus || [], v => twineAt(v, Date.now()) > 0); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { while ((pk1.twine || 0) < load && twineCut(q, Date.now())) { pk1.twine = (pk1.twine || 0) + 1; HOST.quiet(); } strip(); }, () => { L.vaus.splice(L.vaus.indexOf(q), 1); strip(); return true; }); };
      return botGo(p, job, [machN.x, machN.y], () => { if (!machN.take()) return botHome(p); pk1.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); strip(); }); });
    /* THE TRIBE'S OWN FIRE PIT (2026-12-09, step 5). A tribe with no fire pit rings one: 8 loose stones (catalog.js, BUILDS.pit), picked up
       from the stone patches round camp (on the beach, where they come back; inland, where they do not: never from under the grub rocks).
       It comes before the other building, and those who mind the fire help as well as the builders. They carry an armful a trip, gathered
       from the patches round the one they walk to (as the firewood is). */
    const PIT = (HOST.TAB('BUILDS')).pit, ringD = Math.max(dial('build'), dial('fire')), STN = HOST.TAB('STONE'), stoneQ = q => { const o = (HOST.crew.stones || {})[q[0] + ',' + q[1]] || [0, 0]; return q[2] ? GROW(o[0], o[1], STN.each, STN.gaps, Date.now()) : [o[0] ? 1 : 0, o[1] || 0]; }, stoneAt = q => stoneQ(q)[0] < STN.each;
    const pitAny = !PIT || HOST.crew.things.some(c => c.map === 'world' && nearHome(p, c) && c.kind === 'firepit'), pitSite = PIT && !pitAny ? HOST.crew.things.find(c => c.kind === 'site' && c.makes === 'pit' && c.map === 'world' && nearHome(p, c)) : null;
    const rockS = ringD > 0 && !pitAny && !(pitSite && botClaim['site' + pitSite.id]) ? nearestOf(p, L.pebbles || [], stoneAt) : null;
    add('ring', rockS ? BRAIN.needRing : 0, ringD * tilt, () => {
      let c = pitSite; if (!c) { const at = botSpot(p); if (!at) return; c = { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), map: 'world', x: at.x, y: at.y, kind: 'site', makes: 'pit', need: Object.assign({}, PIT.needs), got: {}, holds: null, found: null, by: p.who }; HOST.crew.things.push(c); HOST.quiet(); }
      const job = { kind: 'ring', claim: 'site' + c.id, limit: 1e9 };
      const cands = (L.pebbles || []).filter(stoneAt).map(q => [Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(q => q[1]);   // the nearest that can be walked up to (some rocks stand where nobody can reach)
      for (const rockS of cands) { goRing(rockS); if (p.job === job) return; }
      function goRing(rockS) { botGo(p, job, rockS, () => { const want = Math.min(BRAIN.haul, c.need.stone - (c.got.stone || 0)); let n = 0; HOST.crew.stones = HOST.crew.stones || {};
        (L.pebbles || []).map(q => [Math.abs(q[0] - rockS[0]) + Math.abs(q[1] - rockS[1]), q]).filter(q => q[0] <= 40).sort((a, b) => a[0] - b[0]).some(([, q]) => { if (n >= want) return true; if (stoneAt(q)) { const r = stoneQ(q); HOST.crew.stones[q[0] + ',' + q[1]] = window.SURVIVOR_CATALOG.take(r[0], r[1], Date.now()); n++; } return false; });
        if (n < 1 || !HOST.crew.things.includes(c)) return botHome(p); HOST.quiet();
        botLeg(p, job, [c.x, c.y], 'carry', BOTS.work, () => { if (HOST.crew.things.includes(c) && c.kind === 'site') { c.got.stone = (c.got.stone || 0) + n; deedOf(p.cast, 'build', n); doerOf(p.cast, 'build', n);
            if (c.got.stone >= c.need.stone) { c.kind = PIT.becomes; delete c.makes; delete c.need; delete c.got; c.until = 0; c.wood = 0; c.score = 0; } }   // ringed: a fire pit, cold, as the game makes it (data.js, siteGive)
          HOST.quiet(); botHome(p); }); }); } });
    /* THE BIG FIRE'S STONES (catalog.js, BUILDS.bigfire): a fire pit at home with the big fire going up on it is filled with stones the way the
       pit was ringed, an armful a trip, by those who build or mind the fire. Done, the pit is big (it cooks faster; no more points). */
    const bigF0 = ringD > 0 ? HOST.crew.things.find(c => c.map === 'world' && c.kind === 'firepit' && c.up && c.up.need.stone > (c.up.got.stone || 0) && nearHome(p, c) && !botClaim['up' + c.id]) : null, bigNew = ringD > 0 && !bigF0 && dial('build') > 0 && botNext(p) === 'bigfire', rockB = bigF0 || bigNew ? nearestOf(p, L.pebbles || [], stoneAt) : null;   // (started when it is next on their list)
    add('bigstones', rockB ? (bigF0 ? BRAIN.needBuild : BRAIN.needNew) : 0, ringD * tilt, () => { const c = bigF0 || botPlace(p, 'bigfire'); if (!c) return; const u = c.up, job = { kind: 'bigstones', claim: 'up' + c.id, limit: 1e9 };
      const cands = (L.pebbles || []).filter(stoneAt).map(q => [Math.abs(q[0] - p.x) + Math.abs(q[1] - p.y), q]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(q => q[1]);
      for (const r0 of cands) { go(r0); if (p.job === job) return; }
      function go(r0) { botGo(p, job, r0, () => { const want = Math.min(BRAIN.haul, u.need.stone - (u.got.stone || 0)); let n = 0; HOST.crew.stones = HOST.crew.stones || {};
        (L.pebbles || []).map(q => [Math.abs(q[0] - r0[0]) + Math.abs(q[1] - r0[1]), q]).filter(q => q[0] <= 40).sort((a, b) => a[0] - b[0]).some(([, q]) => { if (n >= want) return true; if (stoneAt(q)) { const r = stoneQ(q); HOST.crew.stones[q[0] + ',' + q[1]] = window.SURVIVOR_CATALOG.take(r[0], r[1], Date.now()); n++; } return false; });
        if (n < 1 || c.up !== u) return botHome(p); HOST.quiet();
        botLeg(p, job, [c.x, c.y], 'carry', BOTS.work, () => { if (c.up === u) { u.got.stone = (u.got.stone || 0) + n; deedOf(p.cast, 'build', n); doerOf(p.cast, 'build', n); if (u.got.stone >= u.need.stone) { delete c.up; c.big = true; } }
          HOST.quiet(); botHome(p); }); }); } });
    /* build and repair (2026-12-10): the project they are on, or the next on their list (BRAIN.want), started where it goes; then what it
       lacks first, of bamboo, twine and fronds, that can be had: bamboo cut from a stand (the machete if it saves presses), twine and fronds
       with the tribe's machete, walked straight back. One armful a trip (BRAIN.haul), carried in. */
    const proj = dial('build') > 0 ? botProject(p) : null, BDS = HOST.TAB('BUILDS'), next = dial('build') > 0 && !proj ? botNext(p, id => PROJ.some(k => (BDS[id].needs || {})[k])) : null;   // (the big fire, all stones, is started by its own job)
    const lack = proj ? lackOf(proj, p.who) : next ? Object.fromEntries(PROJ.filter(k => (BDS[next].needs || {})[k]).map(k => [k, BDS[next].needs[k]])) : {};
    const machB = (lack.twine || lack.frond) ? toolNear(p, 'machete') : null;
    const srcOf = k => k === 'bamboo' ? nearestOf(p, L.canes, q => canesAt(q[0] + ',' + q[1], now).left > 0) : !machB ? null : k === 'twine' ? nearestOf(p, L.vaus || [], q => twineAt(q, now) > 0) : nearestOf(p, L.palms, frondOk);
    const kind = PROJ.find(k => lack[k] > 0 && srcOf(k)), srcB = kind ? srcOf(kind) : null;
    add('build', srcB ? (proj ? BRAIN.needBuild : BRAIN.needNew) : 0, dial('build') * tilt, () => {
      const c = proj || botPlace(p, next); if (!c) return;
      const job = { kind: 'build', claim: 'site' + c.id, limit: 1e9 }, pk2 = botPack(p.cast), at = [c.x, c.y];
      const want = () => Math.min(BRAIN.haul, lackOf(c, p.who)[kind] || 0);
      const carryIn = n => { if (n < 1) return botHome(p); job.canes = n; botLeg(p, job, at, 'carry', BOTS.work, () => { if (HOST.crew.things.includes(c)) projGive(c, p, kind, job.canes); HOST.quiet(); botHome(p); }); };
      if (kind === 'bamboo') {
        /* THE MACHETE ON BAMBOO (Tom: "slow by hand, quick with the machete"; a cane is five presses by hand, one with the blade). They fetch the
           tribe's machete when the walk there and back costs less than the presses it saves, cut, and walk it straight back. */
        const cane = srcB, n0 = Math.max(1, Math.min(want(), canesAt(cane[0] + ',' + cane[1], now).left)), mach = toolNear(p, 'machete'), here = [p.x, p.y], m = mach ? [mach.x, mach.y] : null;
        const useM = m && effOf(p) >= 2 && (dist(here, m) + 2 * dist(m, cane) + dist(m, at) - dist(here, cane) - dist(cane, at)) * BOTS.tile < n0 * 4 * BOTS.press;
        const cutHere = () => { const k = cane[0] + ',' + cane[1], t = Date.now(), st = canesAt(k, t), n = Math.min(want(), st.left); if (n < 1 || !HOST.crew.things.includes(c)) return 0;
          st.q[0] += n; if (!st.q[1]) st.q[1] = t; (HOST.crew.bamboo = HOST.crew.bamboo || {})[k] = st.q; if (job.claim) botClaim[job.claim] = p.who; HOST.quiet(); return n; };
        if (!useM) { job.work = n0 * 5 * BOTS.press; return botGo(p, job, cane, () => carryIn(cutHere())); }
        return botGo(p, job, m, () => { if (!mach.take()) { job.stage = 'go'; return botLeg(p, job, cane, 'go', n0 * 5 * BOTS.press, () => carryIn(cutHere())); }
          pk2.machete = 1; p.tools = { machete: 1 }; HOST.quiet();
          botLeg(p, job, cane, 'go', n0 * BOTS.press, () => { const got = cutHere(); botLeg(p, job, m, 'return', BOTS.work / 2, () => { if (pk2.machete > 0) { pk2.machete = 0; mach.put(); p.tools = {}; HOST.quiet(); } carryIn(got); }); }); }); }
      /* twine from the vines, fronds from the palms (by their palm rule): the machete fetched, an armful cut, the machete straight back */
      let got = 0; const take = q => kind === 'twine' ? twineCut(q, Date.now()) : (frondOk(q) && cutFrond(q[0] + ',' + q[1], Date.now()));
      const back = () => botLeg(p, job, [machB.x, machB.y], 'return', BOTS.work / 2, () => { if (pk2.machete > 0) { pk2.machete = 0; machB.put(); p.tools = {}; HOST.quiet(); } carryIn(got); });   // THE MACHETE GOES STRAIGHT BACK
      const cut = () => { if (got >= want() || !(pk2.machete > 0)) return back(); const q = srcOf(kind); if (!q) return back();
        botLeg(p, job, q, 'go', BOTS.work / 2, () => { while (got < want() && take(q)) { got++; HOST.quiet(); } if (got < want() && !(kind === 'twine' ? twineAt(q, Date.now()) > 0 : frondOk(q))) { const arr = kind === 'twine' ? (L.vaus || []) : L.palms, ix = arr.indexOf(q); if (ix >= 0 && got === 0) arr.splice(ix, 1); } cut(); }); };
      return botGo(p, job, [machB.x, machB.y], () => { if (!machB.take()) return botHome(p); pk2.machete = 1; p.tools = { machete: 1 }; HOST.quiet(); if (job.claim) botClaim[job.claim] = p.who; cut(); }); });
    /* water */
    const well = dial('water') > 0 ? HOST.crew.things.filter(c => c.kind === 'well' && c.map === 'world' && nearHome(p, c, BRAIN.well)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    const W = botThirst(p.cast, now), dry = [1, 0.5, 0.34, 0][lvlOfW(W.v)];   // EMPTY: anyone who drinks at all goes. LOW: those who care (2). MEDIUM: only the keenest (3). And never with a full canteen in hand: that is drunk first (botThink)
    add('water', well && !W.can ? dry : 0, dial('water'), () => botGo(p, { kind: 'water', limit: BOTS.waterMins * 3600 }, [well.x, well.y], () => { const w = botThirst(p.cast, Date.now()); if (lvlOfW(w.v) < 3) w.v = 1; w.can = 1; A.water = Date.now(); deedOf(p.cast, 'water'); HOST.quiet(); botHome(p); }));
    /* explore */
    add('explore', Math.min(2, sinceOf(B, 'explore', now, BRAIN.explore) / BRAIN.explore), dial('explore'), () => { for (let i = 0; i < 8 && !p.job; i++) {   // a way out there that can be walked: the sea is on one side of every camp
      const a = Math.random() * Math.PI * 2, r = BRAIN.far[0] + Math.random() * (BRAIN.far[1] - BRAIN.far[0]), to = HOST.nearest(Math.round(p.home.x + Math.cos(a) * r), Math.round(p.home.y + Math.sin(a) * r), HOST.walkable, 6); if (!to) continue;
      botGo(p, { kind: 'explore', limit: BOTS.exploreMins * 3600 }, [to.x, to.y], () => { A.explore = Date.now(); deedOf(p.cast, 'explore'); botFind(p); HOST.quiet(); botHome(p); }); } });
    /* the hunt for the flint rock (Tom, 2026-12-07: "the computer players should ... on some level, help look for it, even if they barely
       help because they aren't really the fire type ... if somebody is ... really into making fires, they're definitely going to be out
       hunting for it. whether or not they have ... the reward flint"). They do not know where it lies: a walk to somewhere round the
       camp, and a look about. With the fire cold and no flint to hand, everyone goes; otherwise only the keenest on fire. */
    const pit = HOST.crew.things.find(c => c.kind === 'firepit' && c.map === 'world' && HOST.fireTribe(c) === p.tribe && nearHome(p, c)), dark = !!pit && !(pit.until > now) && !rockIn && !flintNear(p);
    add('hunt', rockIn || !(HOST.crew.ground || []).some(g => g.map === 'world' && (g.item === 'flintrock' || g.item === 'flintrock_g') && nearHome(p, g, FLINTR()[1] * 2)) ? 0 : dark ? 3 : 0.34, 0.34 + dial('fire'), () => { for (let i = 0; i < 8 && !p.job; i++) {
      const a = Math.random() * Math.PI * 2, FB = FLINTR(), r = 6 + Math.random() * (FB[1] + 10 - 6), to = HOST.nearest(Math.round(p.home.x + Math.cos(a) * r), Math.round(p.home.y + Math.sin(a) * r), HOST.walkable, 6); if (!to) continue;   // anywhere out to the far edge of the rock's band (catalog.js, TUNE.reach.flint): they do not know where it lies
      botGo(p, { kind: 'hunt', limit: BOTS.huntMins * 3600 }, [to.x, to.y], () => { botFind(p); HOST.quiet(); botHome(p); }); } });
    /* company */
    const mate = dial('company') > 0 ? HOST.people.filter(q => q !== p && q.cast && q.cast.tribe === p.cast.tribe && q.seen && !q.away && q.map === 'world' && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) <= 40).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    add('company', mate ? Math.min(2, sinceOf(B, 'company', now, BRAIN.company) / BRAIN.company) : 0, dial('company'), () => botGo(p, { kind: 'company', work: BRAIN.chat }, [mate.x, mate.y], () => { A.company = Date.now(); deedOf(p.cast, 'company'); HOST.quiet(); botHome(p); }));
    /* rest */
    add('rest', Math.min(2, sinceOf(B, 'rest', now, BRAIN.rest) / BRAIN.rest), dial('rest'), () => botGo(p, { kind: 'rest', work: BRAIN.restFor * (0.5 + Math.random()), limit: 1e9 }, [p.home.x, p.home.y], () => { A.rest = Date.now(); deedOf(p.cast, 'rest'); HOST.quiet(); botDone(p); }));
    return out;
  }
  function botThink(p) {
    const mode = botsMode(), now = Date.now(), B = botBelly(p.cast, now); p.belly = stepOfV(B.v); p.fed = Math.round(B.fed * 10) / 10;
    if (mode === 'off') { p.botWait = 600; return; }
    (HOST.crew.things || []).forEach(c => { if (c.kind === 'raft' && c.rider === p.who && !(p.job && p.job.kind === 'polefish' && p.x === c.x && p.y === c.y)) { c.rider = null; HOST.quiet(); } });   // done fishing from the raft: off it
    if (p.packAt && !(HOST.crew.things || []).some(c => c.kind === 'raft' && c.rider === p.who)) { p.packAt = null; p.pack = true; }   // off the raft (or it broke): its backpack back on, from the sand beside it
    { const MG = HOST.crew.matGone || {}, nm = p.cast.name; if (B.matAt && MG[nm] && MG[nm] > (B.matT || 0)) { B.matAt = null; p.matAt = null; delete MG[nm]; HOST.quiet(); } }
    { const GF = HOST.crew.gifts, nm = p.cast.name; if (GF && GF.some(q => q.to === nm)) { const pk = botPack(p.cast); HOST.crew.gifts = GF.filter(q => { if (q.to !== nm) return true; const k = q.find ? (q.find.item || 'note') : q.item; pk[k] = (pk[k] || 0) + 1; return false; }); HOST.quiet(); } }   // GIVEN TO IT (2026-12-12): a player beside it gave it something; into its pack
    { const cm = HOST.crew.mats || (HOST.crew.mats = {}), nm = p.cast.name, m = cm[nm], A = B.matAt;   // its mat is in the shared list like a player's, so players see it, lie on it and can take it
      if (A && !(m && m.map === A.map && m.x === A.x && m.y === A.y)) { cm[nm] = { map: A.map, x: A.x, y: A.y }; HOST.quiet(); } else if (!A && m) { delete cm[nm]; HOST.quiet(); } }   // NO SPECIAL TREATMENT (Tom, 2026-12-12: "the computer player should have all of its aspects the same as a real player"): a player took its mat, so it has none now
    const D = (HOST.SEA && HOST.SEA.dialsOf) ? HOST.SEA.dialsOf(p.cast) : {}, W = botThirst(p.cast, now); p.thirst = lvlOfW(W.v); p.drank = Math.round(W.fed * 100) / 100;
    if (W.can && (D.water == null ? 1 : D.water) > 0 && [1, 0.5, 0.34, 0][lvlOfW(W.v)] * (D.water == null ? 1 : D.water) >= BRAIN.go) { W.v = 1; W.can = 0; p.thirst = 3; HOST.quiet(); }   // thirsty with water in the canteen: they drink where they stand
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
    const L = HOST.SEA.likesOf(p.cast), D = HOST.SEA.dialsOf(p.cast), castOf = n => { const q = HOST.people.find(x => x.who === n); return q && q.cast; };
    const all = (HOST.gath ? HOST.gath.list.map(o => o.p.cast) : names.map(castOf)).filter(Boolean), top = {};
    HOST.SEA.VALUES.forEach(([k]) => { top[k] = Math.max(0, ...all.map(c => (c.deeds || {})[k] || 0)); });
    const F = p.cast.fond || (p.cast.fond = {});               // a small like or dislike of each tribemate, for no reason at all: rolled once, kept (Claude's size: half a point either way)
    return names.map(n => { const c = castOf(n), d = (c && c.deeds) || {}; let v = 0; HOST.SEA.VALUES.forEach(([k]) => { if (top[k] > 0) v += (L[k] || 0) * (d[k] || 0) / top[k]; }); if (F[n] == null) F[n] = Math.round((Math.random() - 0.5) * 100) / 100; v += F[n]; return { name: n, regard: Math.round(v * 100) / 100, rank: v + Math.random() * 0.3 * (D.fickle || 0) }; });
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
    const B = p.cast.bot || {}, back = HOST.SEA.nextOnline(p.cast, now), night = HOST.SCH.islandNight(HOST.crew.season, now, back), day = (back - now) / 3600000 - night;
    const taken = (x, y) => HOST.people.some(q => q !== p && q.chair && q.chair.x === x && q.chair.y === y);
    const chair = day > night ? HOST.crew.things.filter(c => (c.kind === 'chair' || c.kind === 'bench') && c.map === 'world' && nearHome(p, c) && !taken(c.x, c.y)).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] : null;
    if (chair) return [chair.x, chair.y, 'chair']; if (B.matAt) { const t = bedFree(p); if (t) { B.matAt = { map: 'world', x: t.x, y: t.y }; p.matAt = B.matAt; HOST.quiet(); } return [B.matAt.x, B.matAt.y, 'mat']; } return null;
  }
  /* THE SHELTER'S TILES (Tom, 2026-12-10, 07:11: computer players do "everything that a real player would do"). Going to bed with a mat, they
     lay it on a free tile of their tribe's platform or roofed shelter, first come, first served: one with nobody's mat on it. A roofed one first. */
  function bedFree(p) { const B = p.cast.bot || {}, mats = Object.values(HOST.crew.mats || {}).concat(HOST.people.filter(q => q !== p && q.matAt).map(q => q.matAt)), on = c => mats.some(m => m && m.map === c.map && m.x === c.x && m.y === c.y);
    if (B.matAt && HOST.crew.things.some(c => (c.kind === 'platform' || c.kind === 'shelter') && c.map === B.matAt.map && c.x === B.matAt.x && c.y === B.matAt.y)) return null;   // already on one
    /* a finished hut takes many mats, up to its beds, several to a tile (Tom, 2026-12-11); a platform one a tile */
    const HB = window.SURVIVOR_CATALOG.TUNE.hut.beds, rootOf = c => c.of ? HOST.crew.things.find(q => q.id === c.of) || c : c, hut = c => c.kind === 'shelter' && !!rootOf(c).walls,
      hutN = c => { const r = rootOf(c), T = [r].concat(HOST.crew.things.filter(q => q.of === r.id)); return mats.filter(m => m && T.some(t => t.map === m.map && t.x === m.x && t.y === m.y)).length; };
    return HOST.crew.things.filter(c => (c.kind === 'platform' || c.kind === 'shelter') && c.map === 'world' && nearHome(p, c) && (hut(c) ? hutN(c) < HB : !on(c))).sort((a, b) => (b.kind === 'shelter') - (a.kind === 'shelter') || (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0] || null; }
  function botShift(p) {
    const c = p.cast, B = c.bot || (c.bot = { v: 0, t: Date.now(), fed: 0 }), now = Date.now(), on = !HOST.SEA.onlineAt || HOST.SEA.onlineAt(c, now);
    if (on) { if (B.off) { B.off = null; p.chair = null; if (!p.seen && !p.away) { p.seen = true; p.x = p.home.x; p.y = p.home.y; HOST.snap(p); } p.botWait = 60 + Math.random() * 600; HOST.quiet(); } return false; }   // its hours have begun: back
    if (B.off) return true;                                        // logged off: nothing to do
    if (!botFree(p)) return false;                                 // the host has them: as before
    if (p.job && p.job.kind === 'bed') return false;               // on its way to bed
    if (p.job) { p.route = null; botDone(p); }                     // its hours are over: it drops what it was doing (a tool goes home)
    const off = (where) => { B.off = { where, x: p.x, y: p.y }; if (where === 'chair') p.chair = { map: 'world', x: p.x, y: p.y }; if (!where) { p.seen = false; } HOST.quiet(); };
    const bed = botBed(p, now); if (!bed) { off(null); return true; }
    if (p.x === bed[0] && p.y === bed[1]) { off(bed[2]); return true; }
    p.job = { kind: 'bed', stage: 'go', t0: HOST.tick, limit: 1e9 }; p.last = null; const j = p.job;
    if (!HOST.routeTo(p, { x: bed[0], y: bed[1] })) { p.job = null; off(null); return true; }
    p.then = () => { if (p.job !== j) return; p.job = null; off(p.x === bed[0] && p.y === bed[1] ? bed[2] : null); };
    return false;
  }
  /* THE GAMES THAT PLUG IN (challenges.js; Tom, 2026-12-11): computer players play them as a player would.
     The tile hunt: fetch the tribe's nearest tile to the board; once all are in, the board is put right a swap at a time, every
     TUNE.tiles.every seconds a tribe (as their caller calls it). The journey dig: a pile at a time, the nearest not dug yet, till the clock runs out. */
  const playAt = {};
  function playBot(p) {
    const C = HOST.crew, S = C.season, pl = C.play, j = C.jour, t = S && S.tribes[p.cast.tribe], tn = t && t.name, T = window.SURVIVOR_CATALOG.TUNE;
    const slots = () => C.things.filter(c => c.kind === 'tslot' && c.tribe === tn).sort((a, b) => a.i - b.i);
    if (pl && pl.phase === 'on' && tn && (pl.tribes || []).includes(tn) && pl.callers[tn] !== p.who && !HOST.tripOf(p)) {
      if (p.ctile) { const sl = slots().find(c => !c.tile); if (!sl) { p.ctile = null; return true; }
        botGo(p, { kind: 'tiles', limit: 3600 }, [sl.x, sl.y + 1], () => { if (!sl.tile && p.ctile) { sl.tile = p.ctile; p.ctile = null; HOST.quiet(); } botDone(p); p.botWait = 20; }); return true; }
      const all = slots(), full = all.length && all.every(c => c.tile);
      if (!full) { const g = (C.ground || []).filter(q => q.ctile && q.tribe === tn && !botClaim['tile' + q.x + ',' + q.y]).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0];
        if (!g) { p.botWait = 60; return true; }
        botGo(p, { kind: 'tiles', claim: 'tile' + g.x + ',' + g.y, limit: 3600 }, [g.x, g.y], () => { const i = (C.ground || []).indexOf(g); if (i >= 0) { C.ground.splice(i, 1); p.ctile = g.ctile; HOST.quiet(); } botDone(p); p.botWait = 10; }); return true; }
      const wrong = all.find(c => c.tile !== c.i + 1), now = Date.now();
      if (!wrong || (playAt[tn] || 0) > now) { p.botWait = 60; return true; }
      playAt[tn] = now + T.tiles.every * 1000; const right = all.find(c => c.tile === wrong.i + 1);
      botGo(p, { kind: 'tiles', limit: 3600 }, [wrong.x, wrong.y + 1], () => { if (right && wrong.tile !== wrong.i + 1) { const k = wrong.tile; wrong.tile = right.tile; right.tile = k; HOST.quiet(); } botDone(p); p.botWait = 30; }); return true;
    }
    if (j && j.phase === 'dig' && j.t0 && (j.who || []).includes(p.who) && j.answers[p.who] === 'risk' && !j.result[p.who] && !HOST.tripOf(p)) {
      if (Date.now() > j.t0 + T.dig.secs * 1000) return false;
      const m = C.things.filter(c => c.jour && c.dig && !c.dug && !botClaim['dig' + c.id]).sort((a, b) => (Math.abs(a.x - p.x) + Math.abs(a.y - p.y)) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)))[0];
      if (!m) { p.botWait = 60; return true; }
      botGo(p, { kind: 'dig', claim: 'dig' + m.id, limit: 3600, work: 60 }, [m.x, m.y + 1], () => { m.dug = true; if (m.holds && !m.found && Date.now() <= j.t0 + T.dig.secs * 1000) { m.found = p.who; j.result[p.who] = 'won'; } HOST.quiet(); botDone(p); p.botWait = 10; }); return true;
    }
    return false;
  }
  function stepBots() {
    const S = HOST.crew.season; if (!S || !S.begun || HOST.opening) return;
    if (HOST.tick % 36000 === 0) HOST.people.forEach(p => { if (!p.real || !p.seen || p.away || !p.cast || !p.home || p.map !== 'world') return;   // a real player, every ten minutes: out past the camp counts as exploring, beside a tribemate as company
      if (!nearHome(p, p)) deedOf(p.cast, 'explore'); if (HOST.people.some(q => q !== p && q.cast && q.cast.tribe === p.cast.tribe && q.seen && !q.away && Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 3)) deedOf(p.cast, 'company'); });
    HOST.people.forEach(p => {
      if (!isBot(p)) return;
      if (botsMode() !== 'off' && botShift(p)) return;             // off its hours: logging off, or logged off
      if (p.job && !botFree(p)) { if (p.job.claim) delete botClaim[p.job.claim]; p.job = null; botToolsBack(p); return; }   // the host has them now: the job is dropped where it stood
      if (!botFree(p)) return;
      const j = p.job;
      if (j) { if (j.stage === 'work' && HOST.tick >= j.until && !p.moving) { const at = j.at; j.at = null; j.stage = 'done'; if (at) at(); else botDone(p); }
        else if (HOST.tick - (j.t0 || HOST.tick) > (j.limit || 7200)) { p.route = null; botDone(p); }   // two minutes and still not there: give it up
        return; }
      if (playBot(p)) return;                                       // at the tile hunt or on the journey dig: that is all they do (below)
      /* each starts at a moment of its own. The host has the island to himself first: three to six minutes, counted from when the SEASON
         BEGAN, not from when the page was opened (Tom's demo, 2026-12-11: the page loads itself again when a new build is out, and each load put
         the whole wait back, so nobody ever got to work). A page loaded again in a season already under way, and a demo: a few seconds. */
      if (p.botWait == null) { const r = Math.random(), sec = ([a, b]) => (a + r * (b - a)) * 60, since = S.begunAt ? (Date.now() - S.begunAt) * 0.06 : 1e9;
        p.botWait = Math.max(sec(BOTS.resume), S.demo ? 0 : sec(BOTS.headStart) - since); }
      if (p.botWait-- > 0) return;
      botThink(p);
    });
  }
  window.SURVIVOR_BOTS = { botNext, botProject, botWater, bedFree, BOTS, botsMode, isBot, botFree, stepOfV, botBelly, GK, dayKey, botLand, palmGapsAt, botClaim, nearestOf, botPack, botToolsBack, EATS, cookPlan, botCook, GROW, frondsOf, leavesOf, torchSpot, botDone, BRAIN, lvlOfW, botThirst, stickN, canesAt, botSpot, botPlace, botNext, lackOf, botScores, botThink, botRegard, botPick, stepBots };
})();
