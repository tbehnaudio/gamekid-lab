#!/usr/bin/env node
/* survivor_sim.js - THE FAST SIMULATOR (Tom, 2026-12-09: "a fast headless simulator"; first job, the perfect tribe).
   A season of camp life for one tribe, worked out as numbers only: no screen, no map, no walking drawn. Seconds, not hours.
   EVERY NUMBER OF THE GAME IS READ FROM stories/survivor/catalog.js. None is copied here. What this file adds is only
   how a tribe is assumed to PLAY (the PLAYS table below), and every number there is Claude's (C).
   It changes nothing in the game.
     node tools/survivor_sim.js                 the perfect tribe and the computer players' way, side by side, as a table
     node tools/survivor_sim.js --page out.html the view page (charts), one file
     node tools/survivor_sim.js --json out.json the same numbers, day by day
     node tools/survivor_sim.js --players 12    another tribe size
   The slow test season (stories/survivor/tests/season) stays the reality check: see CHECK at the bottom. */
const C = require('../stories/survivor/catalog.js'), R = C.RESOURCES, T = C.TUNE, B = C.BOTS.body, BR = C.BOTS.brain, FOOD = C.VIEWS.FOOD();
/* THE SIMULATOR-ONLY WINDOW (Tom, 2026-12-10): changes tried here first, not yet in the game. Each is laid over the catalogue's numbers for
   every run; the catch-up build at the end of the window puts them into catalog.js. (C) unless Tom has said otherwise. */
const WINDOW = {   // (2026-12-10 14:35, the catch-up build: open water 2 and the pole 220 to 660 are now in catalog.js; empty)
};
Object.entries(WINDOW).forEach(([k, v]) => { const [g, d] = k.split('.'); T[g][d] = v; });
const BUDGET0 = 7200;   // a hardcore player's camp work a game day, in seconds (Tom, 14:18: "a grinder is a 2 hour a day person")
const arg = k => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const LATE = +(process.env.LATE || 2), DAYS = 26, H = 3600000, DAY = 24 * H, mean = a => (a[0] + a[1]) / 2, r1 = v => Math.round(v * 10) / 10;

/* ---------------- HOW A TRIBE PLAYS (C: these are assumptions about people, not numbers of the game) ---------------- */
const PLAYS0 = {
  perfect: { name: 'The perfect tribe', say: 'Everyone is on for every hour of light, sleeps on a mat every night, shares everything, wastes nothing.',
    hit: 1, poleHit: 1, careful: true, share: true, eatBelow: 2, lazy: 0, carry: T.fire.carry, fireAt: 3, drinkAt: 3, builds: true, sits: true, net: true, nights: 'asleep', cooks: 1, poles: 99 },   // poles: one each, if the bamboo and twine are there
  /* THE THREE LEVELS (Tom, 2026-12-10: "the perfect player, which is effectively the min maxer, the hardcore person"; then about two thirds of
     the work, the core; about a third, the casual; aimed at about 100, 85 and 60 of the points). The same smart play; what differs is the
     hours of light they are on. Off by day they sit in a chair if the camp has one (and it is dry); every night they sleep on their mat. */
  core: { name: 'Core', say: 'Plays as well as the perfect tribe, on for about two hours in three of light.', on: 2 / 3, eff: 0.9 },
  mixed: { name: 'A mixed tribe', say: 'Two hardcore, two core, two casual in one tribe: who earns what.', mix: [1, 1, 2 / 3, 2 / 3, 1 / 3, 1 / 3], effs: [1, 1, 0.9, 0.9, 0.75, 0.75] },
  casual: { name: 'Casual', say: 'Plays as well as the perfect tribe, on for about one hour in three of light.', on: 1 / 3, eff: 0.75 },
  bots: { name: 'The computer players\' way', say: 'As the computer players play today: eat only when empty, after a wait; strip what is nearest; fish alone.',
    hit: B.fishHit, poleHit: B.poleHit, careful: false, share: false, eatBelow: B.eatAt + 0.5, lazy: B.lazy / 2 + LATE /* the catalogue's wait (half of 'up to lazy'), plus LATE hours FITTED to the slow season (C): the time they lose walking, giving jobs up and waiting on each other */, carry: B.carry, fireAt: B.woodAt + 1, drinkAt: 2, builds: true, sits: false, net: true, fishAt: B.fishAt, poles: 1, nights: 'up', cooks: 0.4, order: ['coconut', 'grub', 'net', 'pole'] }   // nights 'up': the slow test season ran them with no hours set, so they never logged off. cooks: the share of what they find that they cook, FITTED to that season (C)
};

const PLAYS = Object.fromEntries(Object.entries(PLAYS0).map(([k, v]) => [k, (v.on || v.mix) && !v.hit ? Object.assign({}, PLAYS0.perfect, v) : v]));
/* ---------------- time: what a thing costs in seconds, from the catalogue's own ticks and tiles ---------------- */
const TICK = 1 / 60, walk = band => 2 * mean(band) * B.tile * TICK;            // there and back, to the middle of where it grows
const PRESS = B.press * TICK, WORK = B.work * TICK;
const poleWait = () => (1 - T.pole.luck) * mean(T.pole.wait) + T.pole.luck * mean(T.pole.quick);   // seconds to a bite, on average

/* ---------------- the belly and thirst: the game's own sums (game_body.js), with the catalogue's numbers ---------------- */
const kc = 1 / (T.belly.steep - 1), KB = () => Math.log(T.belly.steep) / T.belly.hours, stepOf = v => Math.max(0, Math.ceil(v * 4 - 1e-9)) / 2;
function bellyRun(p, h) { while (h > 0 && p.v > 0) { const lvl = stepOf(p.v), edge = Math.max(0, (lvl - 0.5) / 2), tE = Math.log((p.v + kc) / (edge + kc)) / KB(), d = Math.min(h, tE); p.fed += lvl * d; p.v = d >= tE ? edge : (p.v + kc) * Math.exp(-KB() * d) - kc; h -= d; } }
const thirstLvl = v => v <= 0 ? 0 : Math.min(3, Math.ceil(v * 3 - 1e-9));
function thirstRun(p, h) { while (h > 0 && p.w > 0) { const lvl = thirstLvl(p.w), edge = (lvl - 1) / 3, tE = (p.w - edge) * T.thirst.hours, d = Math.min(h, tE); p.drank += T.thirst.pts[lvl] * d; p.w = d >= tE ? edge : p.w - d / T.thirst.hours; h -= d; } }

/* ---------------- a plant that grows back: the catalogue's one rule (grow, take) ---------------- */
function plants(n, give) { const each = give.each || give.once || 1, gaps = give.gaps || [1e9]; const P = Array.from({ length: n }, () => [0, 0]);
  const now = t => P.forEach((q, i) => { P[i] = C.grow(q[0], q[1], each, gaps, t, DAY); });
  return { each, n, ready(t) { now(t); return P.reduce((a, q) => a + each - q[0], 0); },
    take(t, careful) { now(t); let best = -1; P.forEach((q, i) => { const on = each - q[0]; if (on <= 0) return; if (best < 0 || (careful ? on > each - P[best][0] : false)) best = i; });   // careful: off the fullest plant, so none is stripped bare; else the first that has any
      if (best < 0) return false; P[best] = C.take(P[best][0], P[best][1], t); return true; } };
}

/* WEATHER (Tom, 2026-12-09: "the host should be in full control of the weather, including the rain"; 23:49: "running different games ... what
   happens if a season is like rainy or not rainy"). A season's rain is a list of hours, true where it falls. rainPlan makes one: about `share`
   of the hours wet, in spells of about `spell` hours (C), from a seed, so a run can be made again. Rain does what the game does: nobody
   without a roof earns sleep, and a fire pays and cooks no higher than T.rain.fire. No roof is in the simulator yet, so every sleeper is wet. */
let TORCHN = 2, RAFTFROM = 9, WX = null, STORMS = null, MERGE = null, EATALL = false, OFFSET = 0, BUDGET = BUDGET0, TRAPS = 1, FIREON = false, FIREAWAY = 0, REST = null;   // FIREON: a trial switch, the fire pays only those on and at camp that hour (Tom, 2026-12-10, 11:47)
   // TRAPS: how many fish traps a tribe sets, at most (a trial dial; the game's cap is none)   // STORMS: { storm: game days (1 is the first) of a day-long storm, brk: game days the host presses Break, at first light }
function rainPlan(share, spell, seed) { let s = seed * 9301 + 49297; const rnd = () => (s = (s * 233280 + 49297) % 2147483647) / 2147483647, hrs = new Array(DAYS * 24).fill(false);
  if (share <= 0) return hrs; const pStart = share / (spell * (1 - share)); let left = 0;
  for (let i = 0; i < hrs.length; i++) { if (left <= 0 && rnd() < pStart) left = Math.max(1, Math.round(spell * (0.5 + rnd()))); if (left > 0) { hrs[i] = true; left--; } }
  return hrs; }
function withRain(plan, fn) { WX = plan; try { return fn(); } finally { WX = null; } }
function withStorms(plan, fn) { STORMS = plan; try { return fn(); } finally { STORMS = null; } }
function season(playId, n) {
  const PL = PLAYS[playId], K = n / T.map.heads;
  /* what the camp has (RESOURCES). perHead: what goes in a mouth scales with the tribe, as the game does it */
  const nuts = plants(R.palm.camp.n, { each: R.palm.gives.coconut.each, gaps: R.palm.gives.coconut.gaps.map(g => g / K) });
  const fronds = plants(R.palm.camp.n, R.palm.gives.frond), leaves = plants(R.pine.camp.n, R.pine.gives.leaf), canes = plants(R.bamboo.camp.n, R.bamboo.gives.bamboo);
  const twine = plants(R.vau.camp.n, R.vau.gives.twine), wood = plants(R.tree.camp.n, R.tree.gives.wood);
  const beachStones = plants(R.shore.camp.n, R.shore.gives.stone); let stones = R.scree.camp.n;   // a beach stone comes back (gaps), an inland one does not (the game's rule, 2026-12-09)
  const grubsADay = R.rock.gives.grub.perHead ? R.rock.gives.grub.perHead * n : R.rock.gives.grub.aDay, rocks = R.rock.camp.n;
  const people = Array.from({ length: n }, (_, i) => ({ k: i, from: 1, v: 0, fed: 0, w: 0, drank: 0, slept: 0, sat: 0, next: 0, mat: false })), gone = [];   // k: the player's own place in the mix, kept when others leave
  const S = { fire: T.fire.hours, firePts: 0, raw: { grub: 0, fish: 0 }, cooked: 0, nutsOpen: 0, built: {}, have: { bamboo: 0, twine: 0, leaf: 0, frond: 0 }, pole: 0, net: false, pit: false, fishTurn: 0, frac: 0, poleUse: 0, poleDebt: 0, netUse: 0, netWorn: false, mends: 0, heap: {}, roofFix: false, wear: 0, mendFronds: 0, mendMissed: 0, traps: [], trapFish: 0, spent: {}, first: {}, times: {}, cookedQ: [] };
  const shoals = Array.from({ length: T.shoal.n }, () => ({ left: T.shoal.fish, empty: -1 }));
  const days = [], want = ['pit', 'ttorch', 'woodrack', 'bench', 'chair', 'torchstand', 'table', 'basket_s', 'basket_l', 'bigfire', 'raft'], BC = k => C.BUILDS[k] || C.CRAFTS[k], SIDE = ['basket_s', 'basket_l', 'bigfire', 'raft'];   // (woven baskets: 2026-12-10; the big fire and the raft: stretch builds, saved up for without holding up the rest)
  const cyc = T.clock.day + T.clock.night, isNight = h => (h % cyc) >= T.clock.day;
  for (let d = 1; d <= DAYS; d++) {
    const D = { day: d, work: 0, found: { grub: 0, snail: 0, coconut: 0, fish: 0, shoalFish: 0, openFish: 0 }, eaten: 0, offered: { grub: grubsADay, coconut: 0, shoalFish: 0, wood: 0 }, took: { wood: 0 }, mins: { food: 0, fire: 0, water: 0, build: 0, cook: 0 }, rain: 0, idle: 0, awake: 0, hungry: 0 };
    /* THE MERGE AND THE BOOTS (2026-12-10, the simulator-only window: "the merge in the simulator"). MERGE: { boots: game days on which one
       leaves this tribe (the last of the list), day: the merge, join: how many come from the other tribes, bring: their gear }. The camp stays
       sized as at Begin (the map does not change); the fish are not scaled. (C) */
    if (MERGE) { (MERGE.boots || []).filter(b => b === d).forEach(() => { if (people.length > 3) { const o = people.splice((d * 7 + OFFSET * 13) % people.length, 1)[0]; o.to = d; gone.push(o); } });   // who leaves: anyone, by the season's draw (a vote is social, not skill; Tom asked, 14:03)
      if (d === MERGE.day) { people.forEach(p => { p.atMerge = p.fed + p.drank + p.slept + p.sat + (p.doer || 0); }); const fedNow = people.reduce((a, p) => a + p.v, 0) / Math.max(1, people.length); for (let j = 0; j < MERGE.join; j++) people.push({ k: j, from: d, v: fedNow, fed: 0, w: 1, drank: 0, slept: 0, sat: 0, next: 0, mat: true }); S.pole += (MERGE.bring || {}).pole || 0; ['bamboo', 'twine'].forEach(k => { S.have[k] += (MERGE.bring || {})[k] || 0; }); if ((MERGE.bring || {}).net) S.net = true; } }
    D.players = people.length;
    /* LAND FOOD AFTER THE MERGE (Tom, 2026-12-10, 14:02: the squeeze comes from the land, fish left as they are): MERGE.land scales what the
       land gives from the merge on, grubs and coconuts alike (1 = as sized at Begin). */
    const landF = MERGE && MERGE.land != null && d >= MERGE.day ? MERGE.land : 1, openF = MERGE && MERGE.open != null && d >= MERGE.day ? MERGE.open : 1;
    let rocksLeft = rocks, grubsLeft = Math.round(grubsADay * landF);
    D.offered.coconut = nuts.ready(d * DAY); let nutsLeft = landF < 1 ? Math.round(D.offered.coconut * landF) : Infinity; D.offered.wood = wood.ready(d * DAY);
    if ((d - 1) % T.shoal.stay === 0) shoals.forEach(s => { s.left = T.shoal.fish; s.empty = -1; });
    D.offered.shoalFish = shoals.reduce((a, s) => a + s.left, 0);
    for (let hr = 0; hr < 24; hr++) {
      const t = d * DAY + hr * H, night = isNight(hr), onNow = p => { const i = p.k, on = PL.mix ? PL.mix[i % PL.mix.length] : PL.on; return !on || on >= 1 || ((hr + i + d + OFFSET) % 3) < Math.round(on * 3); }, up = night && PL.nights === 'asleep' ? [] : people.filter(onNow);   // (core and casual: on that share of the hours, staggered so someone is often about)
      shoals.forEach(s => { if (s.left <= 0 && s.empty >= 0 && t - s.empty >= T.shoal.back * DAY) { s.left = T.shoal.fish; s.empty = -1; D.offered.shoalFish += T.shoal.fish; } });
      const effI = p => { const i = p.k; return PL.effs ? PL.effs[i % PL.effs.length] : (PL.eff || 1); };   // SLOPPIER PLAY (Tom, 2026-12-10: "Give the simulator's core players about 90% efficiency and the casuals about 75"; placeholders, C): an hour of a core player's does 0.9 of a hardcore hour's work
      /* A DAY'S WORK HAS A LIMIT (Tom, 2026-12-10, 14:18: "let's say that a grinder is a 2 hour a day person. When it comes to pure camp game
         work"). BUDGET: seconds of camp work a hardcore player gives a game day; core and casual that times their share of the hours (C). */
      if (hr === 0) people.forEach(p => { p.spent = 0; });
      const capOf = p => { const hrW = 3600 * effI(p); if (!BUDGET) return hrW; const on = PL.mix ? PL.mix[p.k % PL.mix.length] : (PL.on || 1); return Math.max(0, Math.min(hrW, BUDGET * Math.min(1, on) * effI(p) - (p.spent || 0))); };
      const caps = up.map(capOf), pool0 = caps.reduce((a, c) => a + c, 0);
      let pool = pool0; D.awake += up.length; const HD = { fish: 0, wood: 0, build: 0, torch: 0, snail: 0, crab: 0 };   // this hour's jobs, for the doer points                       // seconds of hands this hour
      const spend = (s, what) => { if (s > pool) return false; pool -= s; D.mins[what] += s / 60; return true; };
      /* 1. the fire: wood before it drops a level */
      /* the weather this hour: 0 clear, 1 rain, 2 storm (Tom, 2026-12-10: "a clear ladder"). A storm is rain and more. */
      const lvW = STORMS && STORMS.storm && STORMS.storm.includes(d + 1) ? 2 : WX && WX[d * 24 + hr] ? 1 : 0, wet = lvW > 0; if (wet) D.rain++;
      const cap = lvW === 2 ? T.storm.fire : lvW === 1 ? T.rain.fire : 3;
      /* THE FROND ROOF WEARS in rain, faster in a storm; left to wear out it falls, and goes back for half its price (Tom, 06:54 to 07:09) */
      if (S.built.shelter && wet) { S.wear += lvW === 2 ? 1 / T.roof.storm : 1 / T.roof.rain; if (S.wear >= T.roof.steps - 1e-9) { delete S.built.shelter; S.built.platform = 1; S.roofFix = true; S.wear = 0; D.roofFell = true; } }
      /* A STORM (Tom, 2026-12-10): the roof comes off and the platform stays; chairs and benches are heaps; the fire is out. Each is repaired for T.storm.repair of its price. */
      if (STORMS && STORMS.brk && hr === 0 && STORMS.brk.includes(d + 1)) { D.storm = true; S.wear = 0; S.fire = 0; ['chair', 'bench'].forEach(k => { if (S.built[k]) { S.heap[k] = S.built[k]; delete S.built[k]; } }); if (S.built.shelter) { delete S.built.shelter; S.built.platform = 1; S.roofFix = true; } if (S.built.walls) { delete S.built.walls; S.wallsFix = true; }   /* the walls go too (Tom, 2026-12-11); the platform stays */ }
      if (S.roofFix || S.heap.chair || S.heap.bench) D.broken = true;
      const lvlRaw = () => S.fire <= 0 ? 0 : S.fire > T.fire.hours * 2 / 3 ? 3 : S.fire > T.fire.hours / 3 ? 2 : 1, lvlF = () => Math.min(lvlRaw(), cap);   // what the wood makes of it; what the weather lets it be
      if (up.length && S.pit && lvlRaw() < PL.fireAt + (PL.careful ? 1 : 0)) { let got = 0; const room = Math.floor((T.fire.hours - S.fire) / T.fire.stick);
        while (got < Math.min(room, PL.carry * (PL.share ? up.length : 1)) && wood.ready(t) > 0 && spend(PRESS + (got % PL.carry === 0 ? walk(R.tree.camp.band) : 0), 'fire')) { wood.take(t, PL.careful); got++; D.took.wood++; HD.wood++; }
        if (got && S.fire <= 0) spend(B.light * TICK, 'fire'); S.fire = Math.min(T.fire.hours, S.fire + got * T.fire.stick); }
      /* 2. water: a drink when the level drops */
      up.forEach(p => { if (thirstLvl(p.w) < PL.drinkAt && spend(WORK + BR.well * B.tile * TICK * 2 / 10, 'water')) p.w = 1; });
      /* 3. food: find it (cheapest seconds first), cook it, eat it */
      const due = p => !PL.lazy || (p.next > 0 && t >= p.next), meal = () => S.cooked + S.raw.grub + S.raw.fish, hungryNow = up.filter(p => stepOf(p.v) < PL.eatBelow && due(p)).length, byCost = (a, b) => a.s / a.n - b.s / b.n;
      const target = PL.share ? up.length * 2 : hungryNow;                     // the perfect tribe keeps two meals a head by; the others fetch when hungry
      /* THE WAIT COUNTS ONLY AT THE WATER (the game's rule since 2026-12-10): a wait is seconds of somebody standing there. A pole fishes one wait at a time; so does the net in open water. Worn-out gear does not fish until it is mended. */
      const polesOK = Math.max(0, S.pole - S.poleDebt), netOK = S.net && !S.netWorn;
      let poleClock = Math.min(polesOK, up.length) * 3600, netClock = netOK ? 3600 : 0, raftClock = 3600; const strike = T.pole.bite * TICK + walk([0, T.shoal.band]) / 4, wait = w => w;
      const sources = () => { const L = [], sh = shoals.find(s => s.left > 0);
        if (netOK && sh && up.length >= 2 && PL.net) L.push({ k: 'net', cast: 1, s: 2 * (T.net.work * PRESS + walk([0, T.shoal.band])), n: Math.min(sh.left, mean(T.net.fish)), sh });
        if (rocksLeft > 0 && grubsLeft > 0) L.push({ k: 'grub', s: (WORK + walk(R.rock.camp.band) / 4) / (grubsLeft / rocksLeft), n: 1 });
        const wS = poleWait() * T.shoal.fast / PL.poleHit, wO = poleWait() * T.shoal.open * openF / PL.poleHit;   // (openF: open water slower after the merge, a trial)
        if (polesOK && sh && poleClock >= wS) L.push({ k: 'pole', s: wait(wS) + strike, n: 1, sh, clock: wS });
        if (polesOK && !sh && poleClock >= wO) L.push({ k: 'open', s: wait(wO) + strike, n: 1, clock: wO });
        { const wR = wO * T.raft.wait; if (S.built.raft && polesOK && !sh && poleClock >= wR && raftClock >= wR) L.push({ k: 'raft', s: wait(wR) + strike, n: T.raft.fish, clock: wR, raft: wR }); }   // THE RAFT: one at a time on it, the deep water: quicker, big ones (catalog.js, TUNE.raft)
        if (netOK && !sh && up.length >= 2 && PL.net && netClock >= T.net.rest) L.push({ k: 'netopen', cast: 1, s: T.net.rest + 2 * T.net.work * PRESS + strike, n: T.net.open * (1 - T.net.empty), net: T.net.rest });   // one stands the rest out at the water; the other only helps cast. Half the casts are empty
        if (PL.order && nuts.ready(t) > 0 && nutsLeft > 0) L.push({ k: 'coconut', s: WORK + PRESS + walk(R.palm.camp.band) / 4, n: 1 });
        if (!PL.order) return L.sort(byCost);
        const fishy = q => q.k === 'net' || q.k === 'pole' || q.k === 'open' || q.k === 'netopen' || q.k === 'raft', turn = S.fishTurn >= 1;   // they fish for about fishAt of their meals (the catalogue's chance), whatever else there is
        return L.sort((a, b) => (fishy(a) === turn ? 0 : 1) - (fishy(b) === turn ? 0 : 1) || byCost(a, b)); };
      for (let guard = 0; guard < 200 && up.length && meal() + (PL.order ? S.nutsOpen : 0) < target; guard++) { const L = sources(), q = L[0]; if (!q || !spend(q.s, 'food')) break; if (PL.fishAt) S.fishTurn = (S.fishTurn >= 1 ? S.fishTurn - 1 : S.fishTurn) + PL.fishAt;
        if (q.k === 'coconut') { nuts.take(t, PL.careful); nutsLeft--; S.nutsOpen++; S.husk = (S.husk || 0) + 1; D.found.coconut++; continue; }
        if (q.k === 'grub') { const turned = Math.min(rocksLeft, Math.max(1, Math.round(rocksLeft / grubsLeft))); rocksLeft -= turned; grubsLeft--; S.raw.grub++; D.found.grub++; }
        else { S.frac += q.n; const got = Math.floor(S.frac + 1e-9); S.frac -= got; if (q.clock) { poleClock -= q.clock; if (++S.poleUse % T.pole.lasts === 0) S.poleDebt++; } if (q.net) netClock -= q.net; if (q.raft) { raftClock -= q.raft; D.found.raftFish = (D.found.raftFish || 0) + q.n; } if (q.cast && ++S.netUse % T.net.lasts === 0) S.netWorn = true; S.raw.fish += got; D.found.fish += got; HD.fish += got; if (q.sh) { q.sh.left -= got; D.found.shoalFish += got; if (q.sh.left <= 0) q.sh.empty = t; } else D.found.openFish += got; } }
      /* coconuts: a raw one is worth half a cooked meal, so they are for when there is nothing better (or, the computer players' way, always) */
      const nutWant = PL.order ? 0 : up.filter(p => stepOf(p.v) < FOOD.coconut.raw).length - meal();
      for (let i = 0; i < nutWant && nuts.ready(t) > 0 && nutsLeft > 0 && spend(WORK + PRESS + walk(R.palm.camp.band) / 4, 'food'); i++) { nuts.take(t, PL.careful); nutsLeft--; S.nutsOpen++; S.husk = (S.husk || 0) + 1; D.found.coconut++; }
      /* cook what is raw, if the fire is lit: so many minutes in the pot, quicker on a higher fire */
      if (lvlF() > 0) { let rawN = Math.round((S.raw.grub + S.raw.fish) * PL.cooks); while (rawN > 0 && spend(FOOD.fish.cook * 60 / (T.fire.cook[lvlF()] * (S.built.bigfire ? T.bigfire.cook : 1)), 'cook')) { if (S.raw.fish > 0) { S.raw.fish--; S.cookedQ.push('fish'); } else { S.raw.grub--; S.cookedQ.push('grub'); } S.cooked++; rawN--; } }
      /* eat */
      (EATALL && !night ? people : up).forEach(p => { if (!due(p)) return; const st = stepOf(p.v);   // EATALL: a trial, everyone comes on to eat when due (Tom, 2026-12-10, 18:05)

        if (st < Math.min(PL.eatBelow, FOOD.fish.cooked) && S.cooked > 0) { S.cooked--; { const k = S.cookedQ.shift() || 'fish'; (p.ate = p.ate || {})[k] = (p.ate[k] || 0) + 1; } p.v = FOOD.fish.cooked / 2; D.eaten++; }
        else if (st < Math.min(PL.eatBelow, FOOD.coconut.raw) && PL.order && S.nutsOpen > 0) { S.nutsOpen--; (p.ate = p.ate || {})['coconut'] = (p.ate['coconut'] || 0) + 1; p.v = FOOD.coconut.raw / 2; D.eaten++; }
        else if (st < Math.min(PL.eatBelow, FOOD.fish.raw) && (lvlF() === 0 || PL.cooks < 1) && (S.raw.grub + S.raw.fish) > 0) { if (S.raw.grub) { S.raw.grub--; (p.ate = p.ate || {})['grub'] = (p.ate['grub'] || 0) + 1; } else { S.raw.fish--; (p.ate = p.ate || {})['fish'] = (p.ate['fish'] || 0) + 1; } p.v = FOOD.fish.raw / 2; D.eaten++; }
        else if (st < Math.min(PL.eatBelow, FOOD.coconut.raw) && S.nutsOpen > 0) { S.nutsOpen--; (p.ate = p.ate || {})['coconut'] = (p.ate['coconut'] || 0) + 1; p.v = FOOD.coconut.raw / 2; D.eaten++; }
        else return; p.next = 0; });
      if (PL.lazy) people.forEach(p => { if (stepOf(p.v) < PL.eatBelow && !p.next) p.next = t + PL.lazy * H; });   // empty: they get round to it in their own time
      /* 4. making and building, with what hands are left: mats, the pole, the net, then the ladder of builds */
      const fetch = (pl, k, band) => { if (pl.ready(t) <= 0 || !spend(WORK + walk(band) / BR.haul, 'build')) return false; pl.take(t, PL.careful); S.have[k]++; HD.build++; return true; };
      const need = (needs) => Object.keys(needs).every(k => { const src = { bamboo: [canes, R.bamboo.camp.band], twine: [twine, R.vau.camp.band], leaf: [leaves, R.pine.camp.band], frond: [fronds, R.palm.camp.band] }[k];
        if (k === 'stone') { while ((S.have.stone || 0) < needs.stone && (beachStones.ready(t) > 0 || stones > 0) && spend(WORK + walk(R.shore.camp.band) / BR.haul, 'build')) { if (beachStones.ready(t) > 0) beachStones.take(t, false); else stones--; S.have.stone = (S.have.stone || 0) + 1; HD.build++; } return (S.have.stone || 0) >= needs.stone; }
        while (S.have[k] < needs[k]) if (!fetch(src[0], k, src[1])) return false; return true; });
      const pay = (needs, what) => { S.times[what || '?'] = (S.times[what || '?'] || 0) + 1; Object.keys(needs).forEach(k => { S.have[k] -= needs[k]; const w = S.spent[what || '?'] = S.spent[what || '?'] || {}; w[k] = (w[k] || 0) + needs[k]; if (!S.first[what || '?']) S.first[what || '?'] = d; }); };   // what: the sink it went into (the economy page)
      const half = (needs, k) => Object.fromEntries(Object.entries(needs).map(([a, v]) => [a, Math.ceil(v * k)]));
      if (up.length) {
        if (!S.pit && need(C.BUILDS.pit.needs)) { pay(C.BUILDS.pit.needs, 'pit'); S.pit = true; spend(B.light * TICK, 'fire'); }
        people.forEach(p => { if (!p.mat && need(C.CRAFTS.mat.needs)) { pay(C.CRAFTS.mat.needs, 'mat'); p.mat = true; } });
                while (S.poleDebt > 0 && need(half(C.CRAFTS.pole.needs, T.pole.mend))) { pay(half(C.CRAFTS.pole.needs, T.pole.mend), 'mend: pole'); S.poleDebt--; S.mends++; }   // mending: half its price
        if (S.netWorn && need(half(C.CRAFTS.net.needs, T.net.mend))) { pay(half(C.CRAFTS.net.needs, T.net.mend), 'mend: net'); S.netWorn = false; S.mends++; }
        if (!S.pole && need(C.CRAFTS.pole.needs)) { pay(C.CRAFTS.pole.needs, 'pole'); S.pole = 1; }
        /* the shelter (2026-12-10): the platform as soon as there is a pole, then the roof on it; both before the net (C: the order a tribe that wants its sleep would take) */
        if (PL.builds && S.pole && !S.built.platform && !S.built.shelter && need(C.BUILDS.platform.needs)) { pay(C.BUILDS.platform.needs, 'platform'); S.built.platform = 1; D.platformMade = true; }
        /* mending the roof: whoever is up tops it up a step for T.roof.mend fronds once it shows (a little sparse); a perfect tribe never lets it fall */
        while (S.built.shelter && S.wear >= 1 && PL.builds) { if (!need({ frond: T.roof.mend })) { S.mendMissed++; break; } pay({ frond: T.roof.mend }, 'mend: roof'); S.wear -= 1; S.mendFronds += T.roof.mend; }
        /* the hut's walls (Tom, 2026-12-11): on the platform, before the roof; after a Break they go back first, for its share of their price */
        if (PL.builds && C.BUILDS.walls && S.built.platform && !S.built.walls) { const wn = S.wallsFix ? half(C.BUILDS.walls.needs, T.storm.repair) : C.BUILDS.walls.needs; if (need(wn)) { pay(wn, S.wallsFix ? 'mend: storm' : 'walls'); S.built.walls = 1; if (S.wallsFix) S.wallsFix = false; else D.wallsMade = true; } }
        { const roofNeeds = S.roofFix ? half(C.BUILDS.shelter.needs, T.storm.repair) : C.BUILDS.shelter.needs;
          if (PL.builds && S.built.platform && (!C.BUILDS.walls || S.built.walls) && need(roofNeeds)) { pay(roofNeeds, S.roofFix ? 'mend: storm' : 'shelter'); delete S.built.platform; S.built.shelter = 1; if (S.roofFix) S.roofFix = false; else D.roofMade = true; } }
        ['chair', 'bench'].forEach(k => { if (!S.heap[k] || S.built.platform) return; const fix = Object.fromEntries(Object.entries(C.BUILDS[k].needs).map(([a, v]) => [a, Math.ceil(v * T.storm.repair) * S.heap[k]])); if (need(fix)) { pay(fix, 'mend: storm'); S.built[k] = S.heap[k]; delete S.heap[k]; } });   // (the roof first, then the seats)
        if (!S.net && PL.net && S.pole && need(C.CRAFTS.net.needs)) { pay(C.CRAFTS.net.needs, 'net'); S.net = true; D.netMade = true; }
        /* THE FISH TRAP: once there is a net, before more poles (2026-12-10: the trap aimed at about the merge; a perfect tribe takes the passive fish first, C), up to TRAPS; a worn one mended for half */
        S.traps.forEach(q => { if (q.worn && need(half(C.BUILDS.trap.needs, T.trap.mend))) { pay(half(C.BUILDS.trap.needs, T.trap.mend), 'mend: trap'); q.worn = false; q.wear = 0; q.age = 0; } });
        while (PL.builds && S.net && S.traps.length < TRAPS && need(C.BUILDS.trap.needs)) { pay(C.BUILDS.trap.needs, 'trap'); S.traps.push({ age: 0, wear: 0, worn: false }); if (!S.trapDay) { S.trapDay = d; D.trapMade = true; } }
        while (S.net && S.pole < Math.min(PL.poles, people.length) && need(C.CRAFTS.pole.needs)) { pay(C.CRAFTS.pole.needs, 'pole'); S.pole++; }
        /* the ladder of builds, in order (one not yet affordable holds up those after it); then the side builds, each on its own: the woven
           baskets (leaves, which nothing else wants) and the stretch builds, saved up for (the big fire's stones, the raft) */
        /* THE BENCH COMES BEFORE THE CHAIRS (Tom, 2026-12-11, 13:45: "the bench is actually more important than the chair in my opinion because it can go with two players"): it seats two, so the chairs are for the rest (C). It had stood after a chair for every player and the table, and was never reached. */
        const buildOne = k => { const times = k === 'chair' && PL.sits ? Math.max(1, people.length - (S.built.bench ? 2 : 0)) : 1, nd = Object.fromEntries(Object.entries(BC(k).needs).map(([a, v]) => [a, v * times])); if (!need(nd)) return false; pay(nd, k); S.built[k] = times; return true; };
        /* SAVING UP FOR THE RAFT (Tom, 2026-12-10, 19:59 to 20:04: the raft is the goal just after the merge, saved for in the late pre-merge days).
           From RAFTFROM, once the net is made, what is left after upkeep goes into a pot kept for the raft, which nothing else may touch (C). */
        if (PL.builds && !S.built.raft && d >= RAFTFROM && S.net) { const nd = BC('raft').needs, pot = S.pot = S.pot || {}; need(Object.fromEntries(Object.keys(nd).map(k => [k, nd[k] - (pot[k] || 0)])));
          Object.keys(nd).forEach(k => { const m = Math.max(0, Math.min(S.have[k] || 0, nd[k] - (pot[k] || 0))); S.have[k] -= m; pot[k] = (pot[k] || 0) + m; });
          if (Object.keys(nd).every(k => (pot[k] || 0) >= nd[k])) { Object.keys(nd).forEach(k => { S.have[k] += pot[k]; }); S.pot = {}; pay(nd, 'raft'); S.built.raft = 1; } }
        if (PL.builds && !S.built.platform) { for (const k of want) {   // (while the roof is going up, what they carry is kept for it: the furniture waits)
          if (S.built[k] || S.heap[k] || k === 'pit' || SIDE.includes(k)) continue; if (k === 'ttorch' && !S.torchesMade) { if (!need({ bamboo: TORCHN * people.length })) break; pay({ bamboo: TORCHN * people.length }, 'ttorch'); S.built.ttorch = 1; S.torchesMade = true; continue; }   // (a torch for every player twice over, one bamboo each: C) if (k === 'bench' && playId === 'bots') continue;   // the computer players cannot build the bench yet
          if (k === 'chair' && !S.built.raft && !S.heap.chair) break;   /* THE CHAIRS WAIT FOR THE RAFT (C, 2026-12-11): bought straight after the bench (day 10) they took 32 bamboo and pushed the raft from day 18 to day 24; the bench alone costs it a day. A perfect tribe saves for the raft first, as it did when the chairs' 48 bamboo held the whole list back. */
          if (!buildOne(k)) break; }
          const ladderDone = want.every(k => S.built[k] || k === 'pit' || SIDE.includes(k) || (k === 'bench' && playId === 'bots'));
          for (const k of SIDE) if (!S.built[k] && (k !== 'bigfire' || S.pit) && (k !== 'raft' || ladderDone || d >= RAFTFROM)) buildOne(k); } }   // (the raft, the dearest thing: once the rest of the list stands, or from the merge on, the merged tribe's project: C)
      /* NIGHT SNAILS (Tom, 2026-12-11): T.snail.perHead a player come out each night on damp ground; whoever is on as the light goes walks out and
         picks them up one by one (as food they are a grub's equal: raw 1, cooked 2); those not picked crawl away by dawn */
      if (T.snail && T.snail.perHead > 0 && !night && isNight((hr + 1) % cyc) && up.length) { let q = Math.round(T.snail.perHead * people.length);
        while (q > 0 && spend(WORK + walk(T.snail.band) / 4, 'food')) { q--; S.raw.grub++; D.found.snail++; HD.snail++; } }
      /* SHORE CRABS (Tom, 2026-12-11): T.crab.perHead a player come out at low tide, T.crab.tide game hours into the day, on the sand by the water;
         whoever is on then walks out and picks them up (a grub's equal as food); the tide takes the rest. */
      if (T.crab && T.crab.perHead > 0 && (hr % cyc) === (T.crab.tide || 0) && up.length) { let q = Math.round(T.crab.perHead * people.length);
        while (q > 0 && spend(WORK + (T.crab.catch || 0) * TICK / 60 + walk(T.crab.band) / 4, 'food')) { q--; S.raw.grub++; D.found.crab = (D.found.crab || 0) + 1; HD.crab++; } }
      /* THE TRAIL TORCHES (Tom, 2026-12-10): each burns a coconut husk a night. In the last hour of light whoever is on lights them, a husk each; with too few
         husks they knock down and open coconuts for more (the open coconut is food for later). TORCHN: torches a player (C, "two or three each"). */
      if (PL.builds && S.built.ttorch && !night && isNight((hr + 1) % cyc) && up.length) { const want = Math.ceil(TORCHN * people.length / T.ttorch.nights); let lit = 0;   // (a lit one burns T.ttorch.nights nights: each dusk only those that have gone out)
        while (lit < want) { if ((S.husk || 0) < 1) { if (!(nuts.ready(t) > 0 && nutsLeft > 0 && spend(WORK + PRESS + walk(R.palm.camp.band) / 4, 'fire'))) break; nuts.take(t, PL.careful); nutsLeft--; S.nutsOpen++; S.husk = (S.husk || 0) + 1; D.found.coconut++; D.huskNuts = (D.huskNuts || 0) + 1; }
          if (!spend(PRESS * 2 + walk([0, 12]) / 4, 'fire')) break; S.husk--; lit++; HD.torch++; }
        D.lit = lit; D.torches = want; }
      /* 5. what is left of the hour: sitting (which pays, in a chair) or nothing */
      if (BUDGET && pool0 > 0) { const used = pool0 - pool; up.forEach((p, j) => { p.spent = (p.spent || 0) + used * caps[j] / pool0; }); }
      const idleH = pool / 3600; D.idle += idleH;
      /* a cap on sitting, an experiment (C): T.sleep.chairHours, hours a day a chair pays a player; none in the catalogue means no cap */
      /* TWO ON A BENCH (2026-12-11; it was not modelled): with a bench built and two sitting in the same hour, those two earn T.sleep.pair for at
         most T.sleep.pairHours a day each; a pair's daily cap is the longer of the chair's and the pair's (C: the game today keeps the pair inside
         the chair's cap, which is the same thing while both dials are 2). Everyone else sits in a chair as before. */
      const sitFor = (p, h, paired) => { const capC = T.sleep.chairHours == null ? Infinity : T.sleep.chairHours, cap = paired ? Math.max(capC, T.sleep.pairHours) : capC; if (p.sitDay !== d) { p.sitDay = d; p.sitH = 0; p.pairH = 0; }
        const g = Math.max(0, Math.min(h, cap - p.sitH)), gp = paired ? Math.max(0, Math.min(g, T.sleep.pairHours - p.pairH)) : 0; p.sitH += g; p.pairH += gp; p.sat += gp * T.sleep.pair + (g - gp) * T.sleep.chair; p.pairAll = (p.pairAll || 0) + gp; };
      const seats = (S.built.chair || 0) + (S.built.bench ? 2 : 0);
      if (PL.sits && !PL.mix && seats && !wet) { const two = !!S.built.bench && people.length > 1, sit = Math.min(idleH / (two ? 2 : 1), seats); people.slice(0, two ? 2 : 1).forEach(p => sitFor(p, sit, two)); }   // (all on all day: what is left of the hour is sat out, by two on the bench once there is one)   // (in a mixed tribe the hardcore are on all day: a chair pays only off-line)
      if ((PL.on || PL.mix) && !night && seats && !wet) { const off = people.filter((p, i) => !onNow(p, i)).slice(0, seats), two = !!S.built.bench && off.length > 1; off.forEach((p, j) => sitFor(p, 1, two && j < 2)); }   // off by day: in a chair of the camp's
      /* the hour passes: bellies, thirst, the fire, sleep */
      /* the traps fill with nobody there: the first fish after gaps[0] game days, the second gaps[1] after that; whoever is on empties them (open water: the simulator has no shoal over a trap) */
      S.traps.forEach(q => { if (q.worn) return; q.age++; let acc = 0, have = 0; T.trap.gaps.forEach(x => { acc += x * 24; if (q.age >= acc) have++; });   // one fish more for each gap passed (as many as it holds: gaps.length)
        if (have && up.length && spend(PRESS * 4 + walk([0, T.shoal.band]) / 4, 'food')) { S.raw.fish += have; D.found.fish += have; D.found.openFish += have; HD.fish += have; S.trapFish += have; q.wear += have; q.age = 0; if (q.wear >= T.trap.lasts) q.worn = true; } });
      /* DOER POINTS (Tom, 2026-12-10, 08:47): this hour's jobs pay those who were on, shared evenly among them (the simulator does not say who did which) */
      if (up.length) { const all = HD.fish * T.doer.fish + HD.wood * T.doer.wood + HD.build * T.doer.build + HD.torch * (T.doer.torch || 0) + HD.snail * (T.doer.snail || 0) + HD.crab * (T.doer.crab || 0), we = up.reduce((a, p) => a + effI(p), 0); up.forEach(p => { p.doer = (p.doer || 0) + all * effI(p) / we; }); }
      people.forEach((p, i) => { bellyRun(p, 1); thirstRun(p, 1); if (night && p.mat && PL.nights === 'asleep') { const bed = (PL.mix ? (i + d) % people.length : i) < (S.built.shelter && S.built.walls && T.hut ? T.hut.beds : C.BUILDS.platform.wide) ? (S.built.shelter ? 'roof' : S.built.platform ? 'platform' : 'mat') : 'mat', look = Math.floor(S.wear); if (!wet || bed === 'roof') p.slept += bed === 'roof' && look > 0 ? T.sleep.worn[look - 1] : T.sleep[bed]; } });   // a worn roof pays less, rain or shine   // the first three have the shelter's spots (its inside, with room for all, is not built yet)
      { let h = 1; while (h > 0) { const l = lvlRaw(); if (!l) break; const edge = l === 3 ? T.fire.hours * 2 / 3 : l === 2 ? T.fire.hours / 3 : 0, dt = Math.min(h, S.fire - edge || h); const hp = T.fire.pts[Math.min(l, cap)] * dt; if (FIREON) { /* REST MODE, a trial (Tom, 2026-12-13, 12:19: "you only earn them if you log off the right way. Sleeping or sitting"): away, the fire
           pays you in full if you left your player resting, else nothing. REST: { keep: [hardcore, core, casual] the share of times each kind
           remembers to, seats: true = by day only a chair or bench seat counts (by night, a mat) }. One draw a player a half day. */
        const away = people.filter(q => !up.includes(q)), seatsN = (S.built.chair || 0) + (S.built.bench ? 2 : 0), rests = p => { if (!REST) return FIREAWAY; const kind = [0, 0, 1, 1, 2, 2][p.k % 6], draw = (((p.k + 1) * 7919 + d * 104729 + (night ? 1 : 0) * 1299709 + OFFSET * 15485863) % 1000) / 1000;
          if (draw >= REST.keep[kind]) return 0; if (night) return p.mat ? 1 : 0; if (away.indexOf(p) < seatsN) return 1; return REST.seats ? 0 : REST.dayMat != null ? (p.mat ? REST.dayMat : 0) : (p.mat || seatsN > 0 ? 1 : 0); };   // dayMat: the share a mat gives by day (Tom, 12:22: a chair by day the full bonus, the mat by day less, the mat at night full)
        people.forEach(p => { const k = up.includes(p) ? 1 : rests(p); p.fire = (p.fire || 0) + k * hp / people.length; S.firePts += k * hp / people.length; }); } else S.firePts += hp; S.fire -= dt; h -= dt; if (dt <= 0) break; } }
      if (PL.sits && S.built.bench && hr < T.sleep.pairHours) people.slice(0, 2).forEach(p => { p.sat += T.sleep.pair; });
    }
    D.work = Object.values(D.mins).reduce((a, b) => a + b, 0);
    const campPts = Object.keys(S.built).reduce((a, k) => a + ((C.BUILDS[k] || C.CRAFTS[k]).pts || 0), 0);
    D.pts = { food: people.reduce((a, p) => a + p.fed, 0), water: people.reduce((a, p) => a + p.drank, 0), fire: S.firePts, sleep: people.reduce((a, p) => a + p.slept + p.sat, 0), camp: campPts, doer: people.reduce((a, p) => a + (p.doer || 0), 0) };
    D.total = Object.values(D.pts).reduce((a, b) => a + b, 0);
    D.hungry = people.filter(p => stepOf(p.v) === 0).length; D.built = Object.keys(S.built).length; D.net = S.net; D.pole = S.pole; D.mends = S.mends;
    D.effort = D.work / people.length;                                                    // minutes of work, a player, this game day
    const off = D.offered.grub + D.offered.coconut + D.offered.shoalFish, got = D.found.grub + D.found.coconut + D.found.shoalFish;
    D.scarcity = off ? got / off : 0;                                         // the share taken of the food the land and the shoals offered today
    D.woodShare = D.offered.wood ? D.took.wood / D.offered.wood : 0;
    days.push(D);
  }
  return { play: playId, name: PL.name, say: PL.say, players: n, days, spent: S.spent, first: S.first, times: S.times, trapFish: S.trapFish, mendFronds: S.mendFronds, mendMissed: S.mendMissed, all: people.concat(gone).map(p => ({ k: p.k, from: p.from, to: p.to || DAYS + 1, atMerge: p.atMerge || 0, ate: p.ate || {}, pts: p.fed + p.drank + p.slept + p.sat + (p.doer || 0) })), each: people.map(p => ({ food: p.fed, water: p.drank, sleep: p.slept + p.sat, doer: p.doer || 0, fire: p.fire })) };
}

/* TRYING OTHER NUMBERS (Tom, 2026-12-09: "lots of different tuning and maybe even experimenting. And you could find a really good tuning").
   A dial of the catalogue is set to another value for one run and put back after. The catalogue's file is not touched. */
function withDials(over, fn) { const old = {}; Object.keys(over).forEach(k => { const [g, d] = k.split('.'); old[k] = T[g][d]; T[g][d] = over[k]; }); try { return fn(); } finally { Object.keys(old).forEach(k => { const [g, d] = k.split('.'); T[g][d] = old[k]; }); } }
const digest = r => { const d2 = r.days.slice(5), per = f => d2.reduce((a, d) => a + f(d), 0) / d2.length, n = r.players, meals = per(d => d.eaten);   // from day 6 on: after the camp is made
  return { players: n, points: Math.round(r.days[r.days.length - 1].total / n), effort: Math.round(per(d => d.effort)), meals: r1(meals / n), trapDay: (r.days.find(d => d.trapMade) || {}).day || 0, platformDay: (r.days.find(d => d.platformMade) || {}).day || 0, roofDay: (r.days.find(d => d.roofMade) || {}).day || 0, netDay: (r.days.find(d => d.netMade) || {}).day || 0, shoalShare: meals ? Math.round(100 * per(d => d.found.shoalFish) / meals) : 0, openShare: meals ? Math.round(100 * per(d => d.found.openFish) / meals) : 0, landShare: meals ? Math.round(100 * per(d => d.found.grub + d.found.coconut) / meals) : 0, hungry: r1(per(d => d.hungry)), mends: r.days[r.days.length - 1].mends, fishMin: Math.round(per(d => d.mins.food) / n) }; };
const N = +(arg('--players') || 6), runs = ['perfect', 'bots'].map(p => season(p, N));
const SIZES = [6, 8, 12], sizes = SIZES.map(n => digest(season('perfect', n)));
/* the first sweep: the shoals (how many, how long away) and how slow open water is. Marked against two aims, both Claude's reading of Tom (C):
   fish off the shoals about a quarter of what is eaten, and 30 to 60 minutes of work a player a day (two to four sits of fifteen minutes). */
const AIM = { shoalShare: 25, effort: [30, 60] }, sweep = [];
[2, 3].forEach(sn => [1, 2, 3].forEach(back => [3, 5, 8].forEach(open => { const over = { 'shoal.n': sn, 'shoal.back': back, 'shoal.stay': Math.max(T.shoal.stay, back), 'shoal.open': open };
  const by = SIZES.map(n => digest(withDials(over, () => season('perfect', n))));
  const miss = by.reduce((a, q) => a + Math.abs(q.shoalShare - AIM.shoalShare) / 25 + (q.effort < AIM.effort[0] ? (AIM.effort[0] - q.effort) / 30 : q.effort > AIM.effort[1] ? (q.effort - AIM.effort[1]) / 30 : 0) + q.hungry, 0) / by.length;
  sweep.push({ shoals: sn, back, open, by, miss: r1(miss), now: sn === T.shoal.n && back === T.shoal.back && open === T.shoal.open }); })));
sweep.sort((a, b) => a.miss - b.miss);
/* THE WEATHER TRIAL: the perfect tribe of six through seasons with no rain, a little, a fair bit and a lot, five seasons of each (different
   hours wet). What a player ends on, and what the rain took from sleep and from the fire. */
const WSHARES = [0, 0.1, 0.25, 0.5], WSPELL = 6, weather = WSHARES.map(sh => { const rs = [1, 2, 3, 4, 5].map(seed => withRain(rainPlan(sh, WSPELL, seed), () => season('perfect', 6)));
  const last = r => r.days[r.days.length - 1], avg = f => rs.reduce((a, r) => a + f(r), 0) / rs.length;
  return { share: sh, wetHours: Math.round(avg(r => r.days.reduce((a, d) => a + d.rain, 0))), points: Math.round(avg(r => last(r).total / 6)), least: Math.round(Math.min(...rs.map(r => last(r).total / 6))), most: Math.round(Math.max(...rs.map(r => last(r).total / 6))), sleep: Math.round(avg(r => last(r).pts.sleep / 6)), fire: Math.round(avg(r => last(r).pts.fire / 6)), mendFronds: Math.round(avg(r => r.mendFronds)), fell: r1(avg(r => r.days.filter(d => d.roofFell).length)), meals: r1(avg(r => r.days.slice(5).reduce((a, d) => a + d.eaten, 0) / (r.days.length - 5) / 6)) }; });
/* THE SHELTER TRIAL: what the roof costs against the day it goes up (aims, C from Tom's words on 10 December: platform on day 1 or 2, roof on
   day 6 to 8, net on day 10 to 12; "building being over in the first week is definitely a red flag"). The catalogue's price is put back after. */
const withNeeds = (id, needs, fn) => { const old = C.BUILDS[id].needs; C.BUILDS[id].needs = needs; try { return fn(); } finally { C.BUILDS[id].needs = old; } };
const shelterTrial = []; [18, 24, 30].forEach(tw => [[4, 2], [2, 1]].forEach(gaps => { const needs = { bamboo: 20, frond: 60, twine: tw }, old = R.vau.gives.twine.gaps; R.vau.gives.twine.gaps = gaps; const by = SIZES.map(n => digest(withNeeds('shelter', needs, () => season('perfect', n)))); R.vau.gives.twine.gaps = old;
  shelterTrial.push({ needs, gaps, now: JSON.stringify(needs) === JSON.stringify(C.BUILDS.shelter.needs) && gaps + '' === R.vau.gives.twine.gaps + '', by: by.map(q => ({ players: q.players, platformDay: q.platformDay, roofDay: q.roofDay, netDay: q.netDay, points: q.points, hungry: q.hungry })) }); }));
/* THE STORM TRIAL (Tom, 2026-12-10: three buttons, Rain, Storm, Break). The perfect tribe of six through seasons with day-long storms, with
   the host pressing Break as each starts, or never (the fake-out). What a player ends on, how many days something lay broken, and the
   fronds spent keeping the roof up. */
const STRIAL = [{ say: 'no storm', storm: [], brk: [] }, { say: 'a storm on day 8, no Break', storm: [8], brk: [] }, { say: 'a storm on day 8, Break', storm: [8], brk: [8] }, { say: 'a storm on day 16, Break', storm: [16], brk: [16] },
  { say: 'storms on days 8 and 20, Break', storm: [8, 20], brk: [8, 20] }, { say: 'storms on days 6, 13, 20, Break', storm: [6, 13, 20], brk: [6, 13, 20] }];
const stormTrial = STRIAL.map(q => { const r = withStorms(q, () => season('perfect', 6)), last = r.days[r.days.length - 1];
  return { say: q.say, days: q.storm, mendFronds: r.mendFronds, mendMissed: r.mendMissed, fell: r.days.filter(d => d.roofFell).length, points: Math.round(last.total / 6), broken: r.days.filter(d => d.broken).length, sleep: Math.round(last.pts.sleep / 6), fire: Math.round(last.pts.fire / 6), camp: last.pts.camp, meals: r1(r.days.slice(5).reduce((a, d) => a + d.eaten, 0) / (r.days.length - 5) / 6) }; });
/* THE THREE LEVELS, KIND BY KIND (Tom, 2026-12-10, with sketches: each kind of point should step down evenly with effort, "a pretty clear and
   incremental step" from hardcore to core to casual). A tribe of six of each; points a player at the end, by kind. */
const LEVELS = ['perfect', 'core', 'casual'].map(k => { const r = season(k, 6), last = r.days[r.days.length - 1];
  return { play: k, name: k === 'perfect' ? 'Hardcore (perfect)' : PLAYS[k].name, total: Math.round(last.total / 6), pts: Object.fromEntries(Object.entries(last.pts).map(([a, v]) => [a, Math.round(v / 6 * 10) / 10])), effort: Math.round(r.days.slice(5).reduce((a, d) => a + d.effort, 0) / (r.days.length - 5)), meals: r1(r.days.slice(5).reduce((a, d) => a + d.eaten, 0) / (r.days.length - 5) / 6) }; });
/* TUNING THE STAIRCASE (Tom, 2026-12-10, 08:38: "Yes, try them"): a cap on the hours a chair pays a player a day, and a faster belly. Each
   pair of settings runs the three levels; share of hardcore by kind. */
const levelsAt = () => ['perfect', 'core', 'casual'].map(k => { const r = season(k, 6), last = r.days[r.days.length - 1]; return { total: last.total / 6, pts: Object.fromEntries(Object.entries(last.pts).map(([a, v]) => [a, v / 6])), meals: r.days.slice(5).reduce((a, d) => a + d.eaten, 0) / (r.days.length - 5) / 6, hungry: r.days.slice(5).reduce((a, d) => a + d.hungry, 0) / (r.days.length - 5) / 6 }; });
const stairTrial = []; [null, 3, 2, 1].forEach(ch => [12, 10, 8, 6].forEach(bh => { const L = withDials({ 'sleep.chairHours': ch, 'belly.hours': bh }, levelsAt), P = L[0], pc = (v, b) => b ? Math.round(100 * v / b) : 0;
  stairTrial.push({ chairHours: ch, bellyHours: bh, now: ch == null && bh === T.belly.hours, points: L.map(q => Math.round(q.total)), all: L.map(q => pc(q.total, P.total)), food: L.map(q => pc(q.pts.food, P.pts.food)), water: L.map(q => pc(q.pts.water, P.pts.water)), sleep: L.map(q => pc(q.pts.sleep, P.pts.sleep)), meals: L.map(q => r1(q.meals)), hungry: L.map(q => r1(q.hungry)) }); }));
/* PLAYER BY PLAYER (Tom, 2026-12-10, 08:41: "start taking into account the individual players and not just the tribe totals ... find that step
   within the players themselves"). One tribe of two hardcore, two core and two casual. What each earns: food, water and sleep are a player's
   own; the fire and the camp are the tribe's, so the same for all six. Over a few settings of the belly. */
const mixedAt = () => { const r = season('mixed', 6), last = r.days[r.days.length - 1], shared = (last.pts.fire + last.pts.camp) / 6;
  const pair = (a, b) => { const q = r.each.slice(a, b + 1), avg = f => q.reduce((x, y) => x + f(y), 0) / q.length; return { food: avg(e => e.food), water: avg(e => e.water), sleep: avg(e => e.sleep), shared, doer: avg(e => e.doer), total: avg(e => e.food + e.water + e.sleep + e.doer) + shared }; };
  return [pair(0, 1), pair(2, 3), pair(4, 5)]; };
const mixedTrial = [12, 10, 8].map(bh => { const L = withDials({ 'belly.hours': bh }, mixedAt), P = L[0], pc = (v, b) => b ? Math.round(100 * v / b) : 0;
  return { bellyHours: bh, now: bh === T.belly.hours, points: L.map(q => Math.round(q.total)), all: L.map(q => pc(q.total, P.total)), own: L.map(q => pc(q.total - q.shared, P.total - P.shared)), food: L.map(q => pc(q.food, P.food)), water: L.map(q => pc(q.water, P.water)), sleep: L.map(q => pc(q.sleep, P.sleep)), doer: L.map(q => pc(q.doer, P.doer)), doerPts: L.map(q => Math.round(q.doer)), shared: Math.round(P.shared) }; });
/* the doer points at a few strengths: none, today's, twice, four times */
const doerTrial = [0, 1, 2, 3, 4, 6].map(m => { const o = {}; ['fish', 'wood', 'build'].forEach(k => { o['doer.' + k] = T.doer[k] * m; }); const L = withDials(o, mixedAt), P = L[0], pc = (v, b) => b ? Math.round(100 * v / b) : 0;
  return { times: m, fish: T.doer.fish * m, points: L.map(q => Math.round(q.total)), all: L.map(q => pc(q.total, P.total)), doerPts: L.map(q => Math.round(q.doer)), share: Math.round(100 * P.doer / P.total) }; });
/* THE TRAP TRIAL (Tom, 2026-12-10, 01:28: "does the balance shift actually mean that it matters?" with many traps). The perfect tribe at three
   sizes, allowed 0 to 6 traps (the game's cap is none). When the net, the roof and the first trap come; fish from traps; points; empty bellies. */
const trapTrial = [0, 1, 2, 4, 6].map(k => { TRAPS = k; try { return { traps: k, by: SIZES.map(n => { const r = season('perfect', n), g = digest(r); return { players: n, points: g.points, netDay: g.netDay, roofDay: g.roofDay, trapDay: g.trapDay, trapFish: r.trapFish, hungry: g.hungry, meals: g.meals, effort: g.effort }; }) }; } finally { TRAPS = 1; } });
/* EACH PLAYER (Tom, 2026-12-10, 11:38: "broken down by bars and type and player for easy quick comparison"). The mixed tribe at today's
   dials, one row a player: food, water, sleep and doer points are their own; the fire and the camp are the tribe's, split six ways. */
const eachAt = () => { const r = season('mixed', 6), last = r.days[r.days.length - 1], n = r.each.length, kinds = ['Hardcore', 'Hardcore', 'Core', 'Core', 'Casual', 'Casual'];
  return r.each.map((e, i) => ({ name: kinds[i] + ' ' + (i % 2 + 1), food: e.food, water: e.water, sleep: e.sleep, doer: e.doer, fire: e.fire != null ? e.fire : last.pts.fire / n, camp: last.pts.camp / n })); };
const eachPlayer = eachAt();
/* THE FIRE TRIAL (Tom, 2026-12-10, 11:47, "Yes, I want you to run it. I like that. I like the flavor of it too."): active and passive points.
   Only the body's states (a full belly, water drunk, rest) pay while you are away; the fire pays only the players on that hour. */
const fireTrial = (() => { FIREON = true; try { return eachAt(); } finally { FIREON = false; } })();
/* away at a quarter (Tom, 2026-12-10, 12:36: "a lower payout, like the sleeping went by quarter points") */
const fireAway = [0, 0.25, 0.5].map(a => { FIREON = true; FIREAWAY = a; try { return { away: a, each: eachAt() }; } finally { FIREON = false; FIREAWAY = 0; } });
/* THE REST-MODE TRIAL (Tom, 2026-12-13, 12:19 to 12:20: "that's probably the idea that you should use to test the economy"; one rule, before and
   after the merge). node tools/survivor_sim.js --rest prints it and stops. */
const restTrial = () => { const kinds = L => [0, 2, 4].map(i => (L[i] + L[i + 1]) / 2), tot = e => e.food + e.water + e.sleep + e.doer + e.fire + e.camp;
  const run = (label, on, rest) => { FIREON = on; REST = rest; try { const E = avg10(eachAt), t = kinds(E.map(tot)), f = kinds(E.map(e => e.fire)); return { label, total: t.map(Math.round), share: t.map(v => Math.round(100 * v / t[0])), fire: f.map(Math.round) }; } finally { FIREON = false; REST = null; } };
  return [run('today: the fire is shared', false, null), run('away pays nothing (2026-12-10)', true, null),
    run('rest mode, everyone always rests', true, { keep: [1, 1, 1] }), run('rest mode, by day only a seat counts', true, { keep: [1, 1, 1], seats: true }),
    run('rest mode, mat by day pays half', true, { keep: [1, 1, 1], dayMat: 0.5 }), run('rest mode, mat by day pays a quarter', true, { keep: [1, 1, 1], dayMat: 0.25 }),
    run('mat by day half, casual forgets half, core a tenth', true, { keep: [1, 0.9, 0.5], dayMat: 0.5 }),
    run('rest mode, casual forgets half, core a tenth', true, { keep: [1, 0.9, 0.5] }), run('rest mode, casual forgets three in four, core a quarter', true, { keep: [1, 0.75, 0.25] })]; };
/* TEN SEASONS, AVERAGED (Tom, 2026-12-10: "It does suit me"). One season is one draw of luck: each of the ten has its own rain (a tenth of
   the hours wet, C) and its own turn of who is on which hours; every number is the mean of the ten. */
const meanOf = xs => { const a = xs[0]; if (typeof a === 'number') return xs.reduce((x, y) => x + y, 0) / xs.length; if (a == null || typeof a !== 'object') return a; if (Array.isArray(a)) return a.map((_, i) => meanOf(xs.map(x => x[i]))); return Object.fromEntries(Object.keys(a).map(k => [k, meanOf(xs.map(x => x[k]))])); };
const avg10 = fn => meanOf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(seed => { const w0 = WX, o0 = OFFSET; WX = rainPlan(0.1, 6, seed); OFFSET = seed; try { return fn(); } finally { WX = w0; OFFSET = o0; } }));
if (process.argv.includes('--rest')) { restTrial().forEach(r => console.log(r.label.padEnd(56) + ' share ' + r.share.join(' / ') + '   points ' + r.total.join(' / ') + '   fire ' + r.fire.join(' / '))); process.exit(0); }
/* THE MERGE (C, new-era shape): three tribes of six; this tribe loses one on days 3 and 9; on day 13 the four left are joined by eight from
   the other two tribes, who bring two poles; then one leaves on days 14, 15, 17, 18, 20, 21, 23, 24 and 25, to a final three. */
const MERGE0 = { day: 13, join: 8, bring: { pole: 2 }, boots: [3, 9, 14, 15, 17, 18, 20, 21, 23, 24, 25] };
const mergeAt = play => { MERGE = MERGE0; try { const r = season(play, 6); return { days: r.days.map(d => ({ day: d.day, players: d.players, meals: d.eaten / d.players, hungry: d.hungry / d.players, effort: d.effort })), netDay: (r.days.find(d => d.netMade) || {}).day || 0, roofDay: (r.days.find(d => d.roofMade) || {}).day || 0, trapDay: (r.days.find(d => d.trapMade) || {}).day || 0 }; } finally { MERGE = null; } };
const mergeTrial = ['perfect', 'mixed'].map(play => Object.assign({ play }, avg10(() => mergeAt(play))));
/* the land at the merge, at a few strengths (14:02): empty bellies after the merge, and the share of what was eaten that came off the land */
const mergeLand = [1, 0.75, 0.5, 0.35].map(f => ({ land: f, by: ['perfect', 'mixed'].map(play => avg10(() => { MERGE = Object.assign({}, MERGE0, { land: f }); try { const r = season(play, 6), after = r.days.filter(d => d.day >= MERGE0.day), sum = g => after.reduce((a, d) => a + g(d), 0);
  return { play, hungry: sum(d => d.hungry) / sum(d => d.players), landShare: sum(d => d.found.grub + d.found.coconut) / Math.max(1, sum(d => d.found.grub + d.found.coconut + d.found.fish)), meals: sum(d => d.eaten) / sum(d => d.players), effort: sum(d => d.effort) / after.length, fishShoal: sum(d => d.found.shoalFish) / after.length }; } finally { MERGE = null; } })) }));
/* the open water at a few strengths, the land as it is: open-water fishing never runs out, so it is the other lever */
const mergeOpen = [3, 4.5, 6, 9].map(o => ({ open: o, by: ['perfect', 'mixed'].map(play => avg10(() => withDials({ 'shoal.open': o }, () => { MERGE = MERGE0; try { const r = season(play, 6), after = r.days.filter(d => d.day >= MERGE0.day), before = r.days.filter(d => d.day < MERGE0.day), sum = (A, g) => A.reduce((a, d) => a + g(d), 0);
  return { play, hungry: sum(after, d => d.hungry) / sum(after, d => d.players), hungryBefore: sum(before, d => d.hungry) / sum(before, d => d.players), landShare: sum(after, d => d.found.grub + d.found.coconut) / Math.max(1, sum(after, d => d.found.grub + d.found.coconut + d.found.fish)), effort: sum(after, d => d.effort) / after.length }; } finally { MERGE = null; } }))) }));
/* the fish after the merge (14:05): the net's open-water rest, and the days an emptied shoal takes to come back */
const fishAt = dials => ['perfect', 'mixed'].map(play => avg10(() => withDials(dials, () => { MERGE = MERGE0; try { const r = season(play, 6), after = r.days.filter(d => d.day >= MERGE0.day), before = r.days.filter(d => d.day < MERGE0.day), sum = (A, g) => A.reduce((a, d) => a + g(d), 0);
  return { play, before: sum(before, d => d.hungry) / sum(before, d => d.players), after: sum(after, d => d.hungry) / sum(after, d => d.players), netDay: (r.days.find(d => d.netMade) || {}).day || 0 }; } finally { MERGE = null; } })));
const mergeFish = [{ say: 'today' }, { say: 'net rests twice as long', d: { 'net.rest': T.net.rest * 2 } }, { say: 'net rests four times as long', d: { 'net.rest': T.net.rest * 4 } }, { say: 'shoals back in 3 days', d: { 'shoal.back': 3 } }, { say: 'shoals back in 4 days', d: { 'shoal.back': 4 } }, { say: 'net x2 and shoals 3 days', d: { 'net.rest': T.net.rest * 2, 'shoal.back': 3 } }].map(q => ({ say: q.say, by: fishAt(q.d || {}) }));
/* OPEN WATER SLOWER AFTER THE MERGE (Tom, 2026-12-10, 14:16: "I believe that would be a good thing to check"): the wait for an open-water
   bite times 1, 1.5, 2, 3 from the merge on. The grades after the merge: a player's own points a day present (food, water, rest, doer) by kind,
   as a share of hardcore; and empty bellies. The mixed tribe, ten seasons. */
const KIND = k => [0, 0, 1, 1, 2, 2][k % 6];
const mergeOpenTrial = [1, 1.5, 2, 3].map(f => { const R = avg10(() => { MERGE = Object.assign({}, MERGE0, { open: f }); try { const r = season('mixed', 6), after = r.days.filter(d => d.day >= MERGE0.day), sum = (A, g) => A.reduce((a, d) => a + g(d), 0);
    const rate = [0, 0, 0], cnt = [0, 0, 0]; r.all.filter(p => p.to > MERGE0.day).forEach(p => { const k = KIND(p.k), days = p.to - Math.max(p.from, MERGE0.day); if (days < 1) return; rate[k] += (p.pts - p.atMerge) / days; cnt[k]++; });
    return { hungry: sum(after, d => d.hungry) / sum(after, d => d.players), effort: sum(after, d => d.effort) / after.length, rate: rate.map((v, k) => cnt[k] ? v / cnt[k] : 0) }; } finally { MERGE = null; } });
  return { open: f, hungry: R.hungry, effort: R.effort, perDay: R.rate.map(v => Math.round(v)), grades: R.rate.map(v => Math.round(100 * v / R.rate[0])) }; });
/* THE TWO-HOUR GRINDER (14:18): the mixed tribe with the merge, a hardcore player giving at most 2 hours of camp work a game day (core about
   80 minutes, casual 40). Grades after the merge, empty bellies, and with open water slower after the merge. */
const budgetTrial = [null, BUDGET0].flatMap(bg => [1, 1.5, 2].map(f => { BUDGET = bg; try { const R = avg10(() => { MERGE = Object.assign({}, MERGE0, { open: f }); try { const r = season('mixed', 6), after = r.days.filter(d => d.day >= MERGE0.day), before = r.days.filter(d => d.day < MERGE0.day), sum = (A, g) => A.reduce((a, d) => a + g(d), 0);
    const rate = [0, 0, 0], cnt = [0, 0, 0]; r.all.filter(p => p.to > MERGE0.day).forEach(p => { const k = KIND(p.k), days = p.to - Math.max(p.from, MERGE0.day); if (days < 1) return; rate[k] += (p.pts - p.atMerge) / days; cnt[k]++; });
    return { hungry: sum(after, d => d.hungry) / sum(after, d => d.players), hungryBefore: sum(before, d => d.hungry) / sum(before, d => d.players), effort: sum(after, d => d.effort) / after.length, rate: rate.map((v, k) => cnt[k] ? v / cnt[k] : 0), net: (r.days.find(d => d.netMade) || {}).day || 0 }; } finally { MERGE = null; } });
  return { budget: bg, open: f, hungry: R.hungry, hungryBefore: R.hungryBefore, effort: R.effort, net: R.net, perDay: R.rate.map(v => Math.round(v)), grades: R.rate.map(v => Math.round(100 * v / R.rate[0])) }; } finally { BUDGET = BUDGET0; } }));
const eachPlayer10 = avg10(eachAt), doerTrial10 = [0, 1, 2, 3, 4, 6].map(m => { const o = {}; ['fish', 'wood', 'build'].forEach(k => { o['doer.' + k] = T.doer[k] * m; }); const L = avg10(() => withDials(o, mixedAt)), P = L[0], pc = (v, b) => b ? Math.round(100 * v / b) : 0; return { times: m, all: L.map(q => pc(q.total, P.total)), doerPts: L.map(q => Math.round(q.doer)) }; });
/* CHECK: the slow test season of 2026-12-09 (run_2026-12-09b), three tribes of six computer players, 26 days */
const CHECK = (() => { try { const d = require('../stories/survivor/tests/season/run_2026-12-09b/data.json'), last = d.days[d.days.length - 1].tribes; return last.map(t => ({ name: t.name, food: t.deeds.food, pts: t.pts, shoalFish: t.shoalFish })); } catch (e) { return null; } })();
const out = { window: WINDOW, budget: BUDGET0, made: new Date().toISOString().slice(0, 16).replace('T', ' '), players: N, days: DAYS, runs, check: CHECK, sizes, sweep, aim: AIM, weather, shelterTrial, stormTrial, levels: LEVELS, levelAim: [100, 85, 60], stairTrial, mixedTrial, doerTrial, trapTrial, eachPlayer, fireTrial, fireAway, mergeTrial, mergeLand, mergeOpen, mergeFish, mergeOpenTrial, budgetTrial, eachPlayer10, doerTrial10 };
out.notes = ['Two numbers in the computer players\' way are fitted to the slow season, not taken from the game: an extra ' + LATE + ' hours before they eat, and that they cook about 4 in 10 of what they find.',
  'Water points run about a fifth high: the real computer players drink later than this assumes.',
  'Sleep shows 0 in both: the slow season ran them with no hours set, so they never logged off.',
  'The simulator finds no grubs for them; the real ones do turn rocks. Coconuts stand in for those meals.',
  'The slow season was played before the wait at the water, the two-day shoals and gear wear. The computer players\' way here still follows the old numbers closely because they stand at the water anyway.'];
const jf = arg('--json'); if (jf) require('fs').writeFileSync(jf, JSON.stringify(out));
/* THE ECONOMY PAGE (Tom, 2026-12-10, 15:32: the faucets and the sinks, and the build hierarchy): what a camp's ground can give in a season if
   taken as soon as it is back, what a perfect tribe of six took and where it went, and the day each build came. Ten seasons, averaged. */
const ef = arg('--economy'); if (ef) { const SUP = {}; [['palm', 'coconut'], ['palm', 'frond'], ['pine', 'leaf'], ['vau', 'twine'], ['bamboo', 'bamboo'], ['tree', 'wood']].forEach(([src, k]) => { const g = R[src].gives[k], P = plants(R[src].camp.n, g); let n = 0; for (let h = 1; h <= DAYS * 24; h++) { const t = h * H; while (P.ready(t) > 0 && P.take(t, false)) n++; } SUP[k] = { from: src, n }; });
  SUP.stone = { from: 'shore', n: R.shore.camp.n * (1 + Math.floor(DAYS / R.shore.gives.stone.gaps[0])) + R.scree.camp.n }; SUP.grub = { from: 'rock', n: (R.rock.gives.grub.perHead ? R.rock.gives.grub.perHead * 6 : R.rock.gives.grub.aDay) * DAYS };
  SUP.shoalFish = { from: 'shoal', n: T.shoal.n * T.shoal.fish * Math.ceil(DAYS / Math.min(T.shoal.stay, T.shoal.back)) };
  const econOf = play => { const one = () => { const r = season(play, 6), tot = f => r.days.reduce((a, d) => a + f(d), 0); return { spent: r.spent, found: { coconut: tot(d => d.found.coconut), grub: tot(d => d.found.grub), shoalFish: tot(d => d.found.shoalFish), openFish: tot(d => d.found.openFish) - r.trapFish, trapFish: r.trapFish, wood: tot(d => d.took.wood) }, eaten: tot(d => d.eaten),
    first: r.first, times: r.times, ateBy: [0, 1, 2].map(g => { const o = {}; r.all.filter(q => [0, 0, 1, 1, 2, 2][q.k % 6] === g).forEach(q => Object.entries(q.ate).forEach(([f, v]) => { o[f] = (o[f] || 0) + v; })); return o; }) }; };
  const runsE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(seed => { const w0 = WX, o0 = OFFSET; WX = rainPlan(0.1, 6, seed); OFFSET = seed; try { return one(); } finally { WX = w0; OFFSET = o0; } });
  const keys = new Set(); runsE.forEach(q => Object.keys(q.spent).forEach(w => keys.add(w))); const spentAvg = {}; keys.forEach(w => { spentAvg[w] = {}; const ks = new Set(); runsE.forEach(q => Object.keys(q.spent[w] || {}).forEach(k => ks.add(k))); ks.forEach(k => { spentAvg[w][k] = runsE.reduce((a, q) => a + ((q.spent[w] || {})[k] || 0), 0) / runsE.length; }); });
  const E = { play, made: out.made, players: 6, days: DAYS, supply: SUP, spent: spentAvg, found: meanOf(runsE.map(q => q.found)), eaten: meanOf(runsE.map(q => q.eaten)), ateBy: [0, 1, 2].map(g => { const o = {}; ['coconut', 'grub', 'fish'].forEach(f => { o[f] = runsE.reduce((a, q) => a + (q.ateBy[g][f] || 0), 0) / runsE.length; }); return o; }), times: (() => { const o = {}; keys.forEach(w => { o[w] = runsE.reduce((a, q) => a + (q.times[w] || 0), 0) / runsE.length; }); return o; })(), buildDays: (() => { const o = {}; keys.forEach(w => { const ds = runsE.map(q => q.first[w]).filter(Boolean); if (ds.length) o[w] = { day: ds.reduce((a, b) => a + b, 0) / ds.length, of: ds.length }; }); return o; })(), builds: C.BUILDS, crafts: C.CRAFTS, food: FOOD, tune: { roof: T.roof, pole: T.pole, net: T.net, trap: T.trap, shoal: T.shoal, sleep: T.sleep, fire: T.fire } };
  return E; };
  /* TRIALS on the page (Tom, 2026-12-10, 16:47: "show me the chart based off of the simulation data, not the game"): the same, with a trial's dials laid over */
  const TRIAL = null;   // (the pole-mend trial went into the game, 2026-12-10 16:58; a new trial: { say, dials })
  const EE = { perfect: Object.assign(econOf('perfect'), { who: 'All grinders' }), mixed: Object.assign(econOf('mixed'), { who: 'Mixed: 2 grinders, 2 core, 2 casual' }),
  };
  if (TRIAL) { EE.perfect_t = Object.assign(withDials(TRIAL.dials, () => econOf('perfect')), { who: 'All grinders', trial: TRIAL.say }); EE.mixed_t = Object.assign(withDials(TRIAL.dials, () => econOf('mixed')), { who: 'Mixed: 2 grinders, 2 core, 2 casual', trial: TRIAL.say }); }
  require('fs').writeFileSync(ef, require('fs').readFileSync(__dirname + '/survivor_economy_page.html', 'utf8').replace('/*DATA*/null', () => JSON.stringify(EE))); }
const pf = arg('--page'); if (pf) require('fs').writeFileSync(pf, require('fs').readFileSync(__dirname + '/survivor_sim_page.html', 'utf8').replace('/*DATA*/null', () => JSON.stringify(out)));   // the view page: one file, the numbers inside it
const sum = (r, f) => r.days.reduce((a, d) => a + f(d), 0), last = r => r.days[r.days.length - 1];
console.log('SURVIVE, a season in numbers: ' + N + ' players, ' + DAYS + ' game days\n');
runs.forEach(r => { const L = last(r); console.log(r.name + '\n  ' + r.say);
  console.log('  points: ' + Math.round(L.total) + '  (food ' + Math.round(L.pts.food) + ', fire ' + Math.round(L.pts.fire) + ', water ' + Math.round(L.pts.water) + ', sleep and sitting ' + Math.round(L.pts.sleep) + ', camp ' + L.pts.camp + ')');
  console.log('  food found: ' + sum(r, d => d.found.grub + d.found.coconut + d.found.fish) + '  (grubs ' + sum(r, d => d.found.grub) + ', coconuts ' + sum(r, d => d.found.coconut) + ', shoal fish ' + sum(r, d => d.found.shoalFish) + ', open water fish ' + sum(r, d => d.found.openFish) + ')');
  console.log('  effort: ' + r1(sum(r, d => d.effort) / DAYS) + ' minutes of work a player a day;  scarcity: ' + Math.round(100 * sum(r, d => d.scarcity) / DAYS) + '% of the food on offer was taken;  empty bellies at day\'s end: ' + r1(sum(r, d => d.hungry) / DAYS) + ' of ' + N);
  console.log('  platform built on day ' + ((r.days.find(d => d.platformMade) || {}).day || 'never') + '; roof on day ' + ((r.days.find(d => d.roofMade) || {}).day || 'never'));
  console.log('  net made on day ' + ((r.days.find(d => d.netMade) || {}).day || 'never') + '; built ' + L.built + ' kinds\n'); });
if (CHECK) { console.log('The slow test season, for comparison (three tribes of computer players):'); CHECK.forEach(t => console.log('  ' + t.name + ': food found ' + t.food + ', shoal fish ' + t.shoalFish + ', points food ' + Math.round(t.pts.food) + ', fire ' + Math.round(t.pts.fire) + ', water ' + Math.round(t.pts.water) + ', sleep ' + Math.round(t.pts.sleep) + ', camp ' + t.pts.camp)); }
console.log('\nThe perfect tribe by size (from day 6 on; a player a day):'); sizes.forEach(q => console.log('  ' + q.players + ' players: ' + q.points + ' points each, ' + q.effort + ' min of work, ' + q.meals + ' meals; of what is eaten, shoals ' + q.shoalShare + '%, open water ' + q.openShare + '%, land ' + q.landShare + '%; empty bellies ' + q.hungry + '; gear mended ' + q.mends + ' times'));
console.log('\nTunings tried (' + sweep.length + '), nearest the aims first (shoal fish a quarter of the diet; 30 to 60 min of work):'); sweep.slice(0, 6).forEach(w => console.log('  ' + w.shoals + ' shoals, back in ' + w.back + ' days, open water x' + w.open + (w.now ? '  (TODAY)' : '') + ':  ' + w.by.map(q => q.players + 'p ' + q.shoalShare + '% shoal, ' + q.effort + ' min, ' + q.hungry + ' empty').join(' | ') + '   miss ' + w.miss));
{ const t = sweep.find(w => w.now); if (t) console.log('  today\'s numbers rank ' + (sweep.indexOf(t) + 1) + ' of ' + sweep.length + ': ' + t.by.map(q => q.players + 'p ' + q.shoalShare + '% shoal, ' + q.effort + ' min').join(' | ')); }

