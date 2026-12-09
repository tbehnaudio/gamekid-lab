/* survivor_season.js - A WHOLE SEASON IN NUMBERS, for both ways an ORG is played (Tom, 2026-12-08: "start by spreading out our
   economy over one season"; "We should be thinking about both"; "Lay it all out"). It changes nothing. Run: node tools/survivor_season.js
   What is the game's comes from stories/survivor/catalog.js. What is a proposal is in PLAN, below, and every number there is
   Claude's (C). The write-up is stories/survivor/SEASON_PLAN.md. */
const C = require('../stories/survivor/catalog.js'), R = C.RESOURCES, B = C.BUILDS;
const r1 = n => Math.round(n * 10) / 10, DAYS = 26, MEALS = 2;                       // the show's days; Tom's "eat about twice a day"
/* the two formats (Tom, 13:26). One player leaves a round, down to a final three; the merge with about six in ten left (schedule.js). */
const FORMATS = [
  { id: 'fantasy', name: 'Fantasy Live', players: 18, tribes: 3, roundDays: 7 },
  { id: 'prime', name: 'Prime time', players: 24, tribes: 4, roundDays: 7 / 4 }
];
/* THE PROPOSAL (C). Tiers open on a game day. Costs in bamboo (b), fronds (f), leaves (l), twine (t), stones (s). */
const PLAN = {
  tiers: [
    { n: 1, name: 'Make camp', opens: 1, things: [['Trail torch', { b: 1, f: 1 }, 1, 'built'], ['Firewood rack', { b: 2 }, 1, 'built'], ['Sleeping mats, one each', { l: 18 }, 0, 'built'], ['Chairs, one each', { b: 36 }, 1, 'built']] },
    { n: 2, name: 'Furnish it', opens: 5, things: [['Torch stand', { b: 12 }, 2, 'built'], ['Table', { b: 24 }, 2, 'built'], ['Bench', { b: 12, t: 2 }, 2, 'decided'], ['Baskets, two', { f: 6 }, 0, 'decided'], ['Stone ring for the fire', { s: 12 }, 1, 'new'], ['Drying rack', { b: 8, t: 2 }, 1, 'new']] },
    { n: 3, name: 'Shelter and sea', opens: 10, things: [['Shelter: frame', { b: 36, t: 6 }, 1, 'decided'], ['Shelter: roof', { b: 12, f: 24, t: 4 }, 1, 'decided'], ['Shelter: walls', { b: 24, l: 12, t: 4 }, 1, 'decided'], ['Fish trap', { b: 12, t: 4 }, 2, 'new'], ['Garden', { b: 6 }, 2, 'new']] },
    { n: 4, name: 'The long game', opens: 16, things: [['Raft', { b: 36, t: 8 }, 3, 'decided'], ['Hammock', { l: 12, t: 6 }, 1, 'decided'], ['Woven pillows, one each', { l: 18 }, 0, 'decided']] }
  ],
  /* what a camp gives, for building: so many at the start, then so many each GAME day (so building takes the same share of a season in both formats) */
  supply: { b: [30, 12], f: [72, 4], l: [36, 3], t: [0, 2], s: [24, 0] },
  /* food the land gives each REAL day, a camp (hunger runs on real hours) */
  food: { grubs: R.rock.gives.grub.aDay, trees: 1.5, garden: 1.3, trap: 2 }
};
function season(F) {
  const rounds = F.players - 3, real = rounds * F.roundDays, perGame = real / DAYS, mergeAt = Math.round(F.players * 0.6), rows = [];
  let coco = F.tribes * R.palm.gives.coconut.each * R.palm.camp.n, merged = false;
  for (let r = 1; r <= rounds; r++) {
    const left = F.players - (r - 1); if (!merged && left <= mergeAt) { merged = true; coco = coco / F.tribes; }   // the other camps are out of play: only one camp's share is left
    const camps = merged ? 1 : F.tribes, day = Math.max(1, Math.round((r - 1) / rounds * DAYS) + 1), need = left * MEALS;
    const tier = PLAN.tiers.filter(t => t.opens <= day).length, landNow = camps * R.rock.gives.grub.aDay, landPlan = camps * (PLAN.food.grubs + PLAN.food.trees + (tier >= 3 ? PLAN.food.garden + PLAN.food.trap : 0));
    const eat = Math.min(coco, Math.max(0, need - landNow) * F.roundDays); coco -= eat;
    rows.push({ round: r, day, left, camps, merged, needADay: need, landNow, landPlan: r1(landPlan), coconutsADay: r1(eat / F.roundDays), shortNow: r1(Math.max(0, need - landNow - eat / F.roundDays)), coconutsLeft: Math.round(coco) });
  }
  return { rounds, realDays: r1(real), realDaysAGameDay: r1(perGame), mergeRound: rows.findIndex(q => q.merged) + 1, mergeDay: (rows.find(q => q.merged) || {}).day, playerDays: r1(rows.reduce((a, q) => a + q.left * F.roundDays, 0)), rows };
}
function building() {                                                                 // when each tier can be finished, by game day
  const have = {}, out = []; Object.keys(PLAN.supply).forEach(k => { have[k] = PLAN.supply[k][0]; }); let day = 1;
  PLAN.tiers.forEach(t => { const need = {}; t.things.forEach(q => Object.keys(q[1]).forEach(k => { need[k] = (need[k] || 0) + q[1][k]; }));
    while (day < t.opens) { day++; Object.keys(have).forEach(k => { have[k] += PLAN.supply[k][1]; }); }
    while (Object.keys(need).some(k => have[k] < need[k]) && day < 99) { day++; Object.keys(have).forEach(k => { have[k] += PLAN.supply[k][1]; }); }
    Object.keys(need).forEach(k => { have[k] -= need[k]; });
    out.push({ tier: t.n, name: t.name, opens: t.opens, done: day, need, points: t.things.reduce((a, q) => a + q[2], 0) }); });
  return out;
}
/* STOCKED ONCE, NOTHING GROWS BACK (Tom, 13:36: "calculate how it would be if each camp was just dumped with each resource it needed
   over a season with out growing back. Just as a start point for visual"). How many of each plant a camp would need standing on day one,
   at what one gives today. Food is counted two ways: all of it from the land, and half of it fished. */
function stocked(F) {
  const S = season(F), pre = S.rows.filter(q => !q.merged), post = S.rows.filter(q => q.merged), pd = rows => rows.reduce((a, q) => a + q.left * F.roundDays, 0);
  const perPalm = R.palm.gives.coconut.each, sticksADay = 24 / C.TUNE.fire.stick, perTree = R.tree.gives.wood.each;
  const need = {}; PLAN.tiers.forEach(t => t.things.forEach(q => Object.keys(q[1]).forEach(k => { need[k] = (need[k] || 0) + q[1][k]; })));
  const camp = (meals, days, builds) => { const coconuts = Math.ceil(meals), fronds = builds ? need.f : 0;
    return { meals: Math.round(meals), palms: Math.max(Math.ceil(coconuts / perPalm), Math.ceil(fronds / R.palm.gives.frond.each)), palmsHalfFished: Math.max(Math.ceil(coconuts / 2 / perPalm), Math.ceil(fronds / R.palm.gives.frond.each)),
      sticks: Math.round(sticksADay * days), trees: Math.ceil(sticksADay * days / perTree), bamboo: builds ? need.b : 0, stands: builds ? Math.ceil(need.b / R.bamboo.gives.bamboo.each) : 0, leaves: builds ? need.l : 0, pines: builds ? Math.ceil(need.l / R.pine.gives.leaf.each) : 0 }; };
  const preDays = pre.length * F.roundDays, postDays = post.length * F.roundDays;
  return { format: F.name, aCampBeforeTheMerge: camp(pd(pre) * MEALS / F.tribes, preDays, true), theMergeCampAfter: camp(pd(post) * MEALS, postDays, false), now: { palms: R.palm.camp.n, trees: R.tree.camp.n, stands: R.bamboo.camp.n, pines: R.pine.camp.n } };
}
/* RUN AGAIN WITH THE REGROWTH CURVE (Tom, 13:40 to 13:54: many plants for the fuller look, with regrowth; one system for every plant; "More
   time between the first and second than the second and third to grow back"; "Let's think plants first. Then food. Please re run the
   calculations with these new facts and ideas"). Each thing a plant gives: how many plants a camp has (n), how many one holds, and the
   wait for each unit to come back, from bare (gaps), counted on a clock: 'game' days for building materials, 'real' days for food and fuel.
   Every number in CURVES is Claude's (C). careful: take one from a full plant each time; greedy: strip it bare each time. */
const CURVES = [
  { id: 'frond', plant: 'Coconut palm', n: 48, holds: 3, gaps: [6, 4, 2], clock: 'game', use: 'building' },
  { id: 'leaf', plant: 'Screw pine', n: 20, holds: 3, gaps: [6, 4, 2], clock: 'game', use: 'building' },
  { id: 'bamboo', plant: 'Bamboo stand', n: 20, holds: 3, gaps: [3, 2, 1], clock: 'game', use: 'building' },
  { id: 'wood', plant: 'Firewood tree', n: 60, holds: 2, gaps: [4, 2], clock: 'real', use: 'fire' },
  { id: 'coconut', plant: 'Coconut palm', n: 48, holds: 2, gaps: [24, 12], clock: 'real', use: 'food' }
];
function plants(F) {
  const S = season(F), g = S.realDaysAGameDay, need = {}; PLAN.tiers.forEach(t => t.things.forEach(q => Object.keys(q[1]).forEach(k => { need[k] = (need[k] || 0) + q[1][k]; })));
  const toMerge = (S.mergeRound - 1) * F.roundDays, buildDays = 19;                    // real days before the merge; the ladder's last game day
  return CURVES.map(c => { const k = c.clock === 'game' ? g : 1, full = c.gaps.reduce((a, b) => a + b, 0), last = c.gaps[c.gaps.length - 1];
    const stock = c.n * c.holds, careful = c.n / (last * k), greedy = c.n * c.holds / (full * k);                 // a real day, the whole camp
    const o = { id: c.id, plant: c.plant, n: c.n, holds: c.holds, gaps: c.gaps.join(', ') + ' ' + c.clock + ' days', stock, bareToFullReal: r1(full * k), carefulADay: r1(careful), greedyADay: r1(greedy) };
    if (c.use === 'building') { const want = need[{ frond: 'f', leaf: 'l', bamboo: 'b' }[c.id]], days = buildDays * g; o.need = want + ' for the ladder'; o.careful = Math.round(stock + careful * days); o.greedy = Math.round(stock + greedy * days); o.verdict = o.greedy >= want ? 'enough either way' : o.careful >= want ? 'enough only if harvested with care' : 'short'; }
    if (c.use === 'fire') { const want = 24 / C.TUNE.fire.stick; o.need = want + ' a real day, fire lit all day'; o.stockLastsDays = r1(stock / want); o.verdict = greedy >= want ? 'enough either way' : careful >= want ? 'enough only if harvested with care' : 'short'; }
    if (c.use === 'food') { const want = 6 * MEALS; o.need = want + ' meals a real day for six (all food)'; o.shareCareful = Math.round(100 * careful / want) + '%'; o.shareGreedy = Math.round(100 * greedy / want) + '%'; o.stockAlone = r1(stock / want) + ' days of all their food'; o.toMergeCareful = Math.round(stock + careful * toMerge); }
    return o; });
}
/* food again, with coconuts that grow back: what the land gives a real day, a camp, against two meals each */
function foodAgain(F) {
  const S = season(F), c = CURVES.find(q => q.id === 'coconut'), rate = c.n / c.gaps[c.gaps.length - 1], stock = c.n * c.holds;
  return S.rows.map(q => { const land = q.camps * (R.rock.gives.grub.aDay + rate), plan = land + q.camps * PLAN.food.trees + (q.day >= 10 ? q.camps * (PLAN.food.garden + PLAN.food.trap) : 0);
    return { round: q.round, day: q.day, left: q.left, camps: q.camps, merged: q.merged, need: q.needADay, grubs: q.camps * R.rock.gives.grub.aDay, coconuts: r1(q.camps * rate), cover: Math.round(100 * land / q.needADay), coverPlan: Math.round(100 * plan / q.needADay) }; });
}
/* THE BIG FIRE AND ITS WOOD (Tom, 14:12: "a bigger fire needs more wood ... harder to keep a bigger fire lit"; 14:26: "see how a tribe would
   need to handle the wood to achieve a large fire and also keep it going"). A tree holds 2 sticks; waits from bare 4 and 2 real days (C).
   Three ways to treat a tree: care (take one from a full tree), strip (take both, wait until it is full), grab (take each stick the moment it is there).
   The big fire burns a stick in half the time (C). */
function fire(trees) {
  const w = CURVES.find(q => q.id === 'wood'), g = w.gaps, small = 24 / C.TUNE.fire.stick, big = small * 2;
  const rate = { care: trees / g[1], strip: trees * w.holds / (g[0] + g[1]), grab: trees / g[0] };
  const row = k => ({ aDay: r1(rate[k]), smallFireHours: r1(Math.min(24, rate[k] / small * 24)), bigFireHours: r1(Math.min(24, rate[k] / big * 24)) });
  return { trees, dayOne: trees * w.holds, smallNeeds: small, bigNeeds: big, care: row('care'), strip: row('strip'), grab: row('grab'), tripsADayBig: big / C.TUNE.fire.carry, rackHolds: B.woodrack.holds, aRackRunsBigFireHours: r1(B.woodrack.holds / big * 24) };
}
/* THE SEASON MODEL (Tom, 14:46 to 14:48: the levers, "the eliminations and that rate of people leaving and then the merge"; building
   materials and tiers count game days; "Yes, let's do that"). One ladder for both formats, priced LAST against what a perfectly managed camp
   can gather (13:59, 14:02). Every number in MODEL is Claude's (C). Materials: b bamboo, f fronds, l pine leaves, t twine, s stones. */
const MODEL = {
  /* a camp's plants: how many, what one holds, waits from bare. Building plants count game days; food and fuel count real days. */
  plants: { b: { plant: 'Bamboo stand', n: 20, holds: 3, gaps: [3, 2, 1] }, f: { plant: 'Coconut palm (fronds)', n: 48, holds: 3, gaps: [6, 4, 2] }, l: { plant: 'Screw pine', n: 20, holds: 3, gaps: [6, 4, 2] },
            t: { plant: 'Beach hibiscus, vau (bark for twine)', n: 12, holds: 2, gaps: [4, 2] } },
  stones: 24, slack: 0.9,                                                              // a camp's loose rocks; things are priced to this share of what perfect play gathers
  /* food, a game day (everything counts game days: Tom, 14:55, the slinky). Half the palms bear coconuts; one holds 2; waits from bare 36 and 18:
     2 at the start and 1 more by the season's end, the 3 a palm of today. A trap holds 2 fish; waits half and a quarter of a day. */
  food: { grubs: 6, bearing: 48, holds: 1, coconutGaps: [20],   /* as built in step 4: every palm bears one, back after 20 (it was half the palms bearing 2, waits 36 and 18: that needed palms of two kinds) */
          trapGaps: [0.5, 0.25], traps: 2 },
  /* the ladder. each: a tier opens on a game day; per: 'head' costs that much for each player in the camp */
  tiers: [
    { n: 1, name: 'Make camp', opens: 1, things: [['Trail torch', { b: 1, f: 1 }], ['Firewood rack', { b: 4 }], ['Sleeping mat', { l: 3 }, 'head'], ['Chair', { b: 8 }, 'head']] },
    { n: 2, name: 'Furnish it', opens: 4, things: [['Table', { b: 36 }], ['Torch stand', { b: 18 }], ['Bench', { b: 18, t: 4 }], ['Drying rack', { b: 12, t: 4 }], ['Baskets, two', { f: 24, t: 2 }], ['Woven pillow', { l: 6 }, 'head']] },
    { n: 3, name: 'The shelter', opens: 8, things: [['Shelter: frame', { b: 60, t: 24 }], ['Shelter: roof', { b: 20, f: 300, t: 16 }], ['Shelter: walls', { b: 30, l: 60, t: 16 }]] },
    { n: 4, name: 'After the merge', opens: 13, merge: true, things: [['Fish traps, two', { b: 60, t: 24 }], ['Stone ring: the big fire', { s: 12 }], ['Raft', { b: 60, t: 20 }], ['Hammock', { l: 30, t: 12 }], ['Chair, for each newcomer', { b: 8 }, 'new'], ['Mat and pillow, for each newcomer', { l: 9 }, 'new'], ['Second table', { b: 36 }]] }
  ]
};
function model(F) {
  const S = season(F), g = S.realDaysAGameDay, M = MODEL, mergeDay = 13, keys = ['b', 'f', 'l', 't'];
  const rate = k => M.plants[k].n / M.plants[k].gaps[M.plants[k].gaps.length - 1], stock = k => M.plants[k].n * M.plants[k].holds;   // a game day, with perfect care
  const got = (k, from, to, start) => (start ? stock(k) : 0) + rate(k) * (to - from);
  const heads = day => { const q = S.rows.filter(r => r.day <= day).pop() || S.rows[0]; return q.merged ? q.left : Math.ceil(q.left / F.tribes); };
  const tribe = Math.ceil(F.players / F.tribes), atMerge = S.rows.find(q => q.merged).left, newcomers = atMerge - heads(mergeDay - 1);
  const cost = (t, q) => { const mult = q[2] === 'head' ? tribe : q[2] === 'new' ? newcomers : 1, o = {}; Object.keys(q[1]).forEach(k => { o[k] = q[1][k] * mult; }); return o; };
  const tiers = M.tiers.map(t => { const need = {}; t.things.forEach(q => { const c = cost(t, q); Object.keys(c).forEach(k => { need[k] = (need[k] || 0) + c[k]; }); }); return { n: t.n, name: t.name, opens: t.opens, merge: !!t.merge, need, things: t.things.map(q => [q[0], cost(t, q), q[2] || '']) }; });
  /* before the merge: a tribe camp, days 1 to 12. after: the one camp, days 13 to 26. used / perfect play's gather */
  const phase = (list, from, to, start) => { const o = {}; keys.forEach(k => { const have = got(k, from, to, start), used = list.reduce((a, t) => a + (t.need[k] || 0), 0); o[k] = { gather: Math.round(have), priced: used, share: Math.round(100 * used / have) }; }); return o; };
  const pre = tiers.filter(t => !t.merge), post = tiers.filter(t => t.merge);
  /* when each tier before the merge can be done, with perfect care */
  let day = 1; const have = {}; keys.forEach(k => { have[k] = stock(k); }); const done = pre.map(t => { while (day < t.opens) { day++; keys.forEach(k => { have[k] += rate(k); }); } while (keys.some(k => have[k] < (t.need[k] || 0)) && day < 60) { day++; keys.forEach(k => { have[k] += rate(k); }); } keys.forEach(k => { have[k] -= (t.need[k] || 0); }); return { tier: t.n, opens: t.opens, done: day }; });
  /* food, game day by game day, a camp managed perfectly: grubs first, then coconuts (stock, and what has grown back), then the traps after the
     merge; what is still missing has to be speared, or they go hungry. Everyone eats twice a game day. */
  const perCamp = M.food.bearing * M.food.holds, grow = M.food.bearing / M.food.coconutGaps[M.food.coconutGaps.length - 1], trap = M.food.traps / M.food.trapGaps[1]; let stockC = perCamp;
  const food = []; for (let d = 1; d <= DAYS; d++) { const q = S.rows.filter(r => r.day <= d).pop() || S.rows[0], inCamp = q.merged ? q.left : q.left / q.camps, need = inCamp * MEALS;
    const grubs = Math.min(need, M.food.grubs); stockC = Math.min(perCamp, stockC + grow); const coco = Math.min(stockC, need - grubs); stockC -= coco; const traps = q.merged ? Math.min(trap, need - grubs - coco) : 0;
    food.push({ day: d, merged: q.merged, left: q.left, inCamp: r1(inCamp), need: r1(need), grubs: r1(grubs), coconuts: r1(coco), traps: r1(traps), spear: r1(need - grubs - coco - traps), cover: Math.round(100 * (grubs + coco + traps) / need), coconutsLeft: Math.round(stockC) }); }
  const episodes = S.rounds, daysAnEpisode = r1(DAYS / S.rounds);
  return { format: F.name, episodes, daysAnEpisode, realDaysAnEpisode: F.roundDays, realDays: S.realDays, realDaysAGameDay: g, tribe, atMerge, newcomers, tiers, done, before: phase(pre, 1, mergeDay - 1, true), after: phase(post, mergeDay, DAYS, false), stones: { have: M.stones, pit: 8, ring: 12 }, food };
}
const today = { bambooOneEach: Object.keys(B).reduce((a, k) => a + (B[k].needs.bamboo || 0), 0) + 5 * B.chair.needs.bamboo, bambooADay: R.bamboo.camp.n / R.bamboo.gives.bamboo.gaps[R.bamboo.gives.bamboo.gaps.length - 1], bambooStart: R.bamboo.camp.n * R.bamboo.gives.bamboo.each };
const out = { days: DAYS, today, plan: PLAN, building: building(), formats: FORMATS.map(F => Object.assign({ format: F }, season(F))), stocked: FORMATS.map(stocked), curves: CURVES, plants: FORMATS.map(F => ({ format: F.name, rows: plants(F) })), fire: [60, 96].map(fire), model: FORMATS.map(model), MODEL, foodAgain: FORMATS.map(F => ({ format: F.name, rows: foodAgain(F) })) };
if (require.main === module) console.log(JSON.stringify(out, null, 1)); else module.exports = out;
