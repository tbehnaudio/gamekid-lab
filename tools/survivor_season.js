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
  let coco = F.tribes * (R.palm.gives.coconut.first + R.palm.gives.coconut.more) * R.palm.camp.n, merged = false;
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
  const perPalm = R.palm.gives.coconut.first + R.palm.gives.coconut.more, sticksADay = 24 / C.TUNE.fire.stick, perTree = R.tree.gives.wood.each;
  const need = {}; PLAN.tiers.forEach(t => t.things.forEach(q => Object.keys(q[1]).forEach(k => { need[k] = (need[k] || 0) + q[1][k]; })));
  const camp = (meals, days, builds) => { const coconuts = Math.ceil(meals), fronds = builds ? need.f : 0;
    return { meals: Math.round(meals), palms: Math.max(Math.ceil(coconuts / perPalm), Math.ceil(fronds / R.palm.gives.frond.each)), palmsHalfFished: Math.max(Math.ceil(coconuts / 2 / perPalm), Math.ceil(fronds / R.palm.gives.frond.each)),
      sticks: Math.round(sticksADay * days), trees: Math.ceil(sticksADay * days / perTree), bamboo: builds ? need.b : 0, stands: builds ? Math.ceil(need.b / R.bamboo.gives.bamboo.each) : 0, leaves: builds ? need.l : 0, pines: builds ? Math.ceil(need.l / R.pine.gives.leaf.each) : 0 }; };
  const preDays = pre.length * F.roundDays, postDays = post.length * F.roundDays;
  return { format: F.name, aCampBeforeTheMerge: camp(pd(pre) * MEALS / F.tribes, preDays, true), theMergeCampAfter: camp(pd(post) * MEALS, postDays, false), now: { palms: R.palm.camp.n, trees: R.tree.camp.n, stands: R.bamboo.camp.n, pines: R.pine.camp.n } };
}
const today = { bambooOneEach: Object.keys(B).reduce((a, k) => a + (B[k].needs.bamboo || 0), 0) + 5 * B.chair.needs.bamboo, bambooADay: R.bamboo.camp.n * 24 / R.bamboo.gives.bamboo.regrowHours, bambooStart: R.bamboo.camp.n * R.bamboo.gives.bamboo.each };
const out = { days: DAYS, today, plan: PLAN, building: building(), formats: FORMATS.map(F => Object.assign({ format: F }, season(F))), stocked: FORMATS.map(stocked) };
if (require.main === module) console.log(JSON.stringify(out, null, 1)); else module.exports = out;
