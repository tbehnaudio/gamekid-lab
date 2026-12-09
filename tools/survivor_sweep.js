/* survivor_sweep.js - THE ECONOMY SWEEP (Tom, 2026-12-07: "make sure that all our ratios lead to a game that is balanced, and that can be a sweep that you run").
   Every number is worked out from stories/survivor/catalog.js with the game's own belly sums. It changes nothing. Run: node tools/survivor_sweep.js
   What the numbers mean, and what was found: stories/survivor/ECONOMY_SWEEP.md. */
const C = require('../stories/survivor/catalog.js'), T = C.TUNE, R = C.RESOURCES;
const kc = 1 / (T.belly.steep - 1), kb = Math.log(T.belly.steep) / T.belly.hours, stepOf = v => Math.max(0, Math.ceil(v * 4 - 1e-9)) / 2;
function drain(B, h) { while (h > 0 && B.v > 0) { const lvl = stepOf(B.v), edge = Math.max(0, (lvl - 0.5) / 2), tE = Math.log((B.v + kc) / (edge + kc)) / kb, d = Math.min(h, tE); B.fed += lvl * d; B.v = d >= tE ? edge : (B.v + kc) * Math.exp(-kb * d) - kc; h -= d; } }
const meal = lvl => { const B = { v: lvl / 2, fed: 0 }; let h = 0; while (B.v > 0 && h < 48) { drain(B, 0.01); h += 0.01; } return { pts: B.fed, hours: h }; };
// n meals a day, evenly spread, eaten only when it would raise the belly (the game's rule); steady state over 10 days, last day counted
const day = (lvl, n) => { const B = { v: 0, fed: 0 }; let last = 0, eaten = 0; for (let d = 0; d < 10; d++) { if (d === 9) { last = B.fed; eaten = 0; } for (let i = 0; i < n; i++) { if (stepOf(B.v) < lvl) { B.v = lvl / 2; eaten++; } drain(B, 24 / n); } } return { pts: B.fed - last, eaten }; };
const r1 = n => Math.round(n * 10) / 10, out = {};
out.meals = [['Coconut, grub or fish, raw', 1], ['Cassava or rice, cooked', 1.5], ['Fish, grub or snail, cooked', 2], ['Egg, cooked', 2.5], ['Chicken, cooked', 3]].map(([n, l]) => { const m = meal(l); return { food: n, level: l, points: r1(m.pts), lastsHours: r1(m.hours), aDay2: r1(day(l, 2).pts), aDay3: r1(day(l, 3).pts), aDay5: r1(day(l, 5).pts) }; });
const N = 6;                                                   // a tribe
// what a camp gives
const sup = {}; Object.keys(R).forEach(k => { const r = R[k], n = r.camp.n; Object.keys(r.gives).forEach(id => { const g = r.gives[id]; sup[id] = g.once != null ? { start: n * g.once, day: 0 } : g.aDay != null ? { start: g.aDay, day: g.aDay } : g.first != null ? { start: n * (g.first + g.more), day: 0 } : g.allBackHours ? { start: n * g.each, day: n * g.each * 24 / g.allBackHours } : { start: n * g.each, day: n / g.gaps[g.gaps.length - 1] }; }); });
out.supply = sup;
// points a day, a tribe of six
const night = T.clock.night / (T.clock.day + T.clock.night) * 24;
out.points = { foodOrdinary: r1(N * day(2, 2).pts), foodRawOnly: r1(N * day(1, 2).pts), foodGrinder: r1(N * day(2, 5).pts), fireHighAllDay: T.fire.pts[3] * 24, fireLowAllDay: T.fire.pts[1] * 24, waterMost: r1(N * T.thirst.pts[3] * 24), sleepMat: r1(N * T.sleep.mat * night), chairDay: r1(N * T.sleep.chair * (24 - night)), campFloor: Object.keys(C.BUILDS).reduce((a, k) => a + C.BUILDS[k].pts, 0) };
// wood
out.wood = { sticksADayToKeepItLit: 24 / T.fire.stick, supplyADay: sup.wood.day, tripsADay: 24 / T.fire.stick / T.fire.carry };
// food supply against the target
const mealsADay = N * 2; out.food = { mealsADay, grubsADay: sup.grub.day, coconutsSeason: sup.coconut.start, daysCoconutsLast: r1(sup.coconut.start / (mealsADay - sup.grub.day)), daysIfNoGrubs: r1(sup.coconut.start / mealsADay) };
// builds
const B = C.BUILDS; out.builds = Object.keys(B).map(k => { const n = Object.values(B[k].needs).reduce((a, b) => a + b, 0); return { k, cost: B[k].needs, pts: B[k].pts, piecesAPoint: n / B[k].pts }; });
const oneEach = Object.keys(B).reduce((a, k) => a + (B[k].needs.bamboo || 0), 0);
out.bamboo = { oneOfEach: oneEach, plusChairsForAll: oneEach + (N - 1) * B.chair.needs.bamboo, start: sup.bamboo.start, aDay: sup.bamboo.day, daysForAll: r1(Math.max(0, (oneEach + (N - 1) * B.chair.needs.bamboo - sup.bamboo.start) / sup.bamboo.day)) };
out.fronds = { start: sup.frond.start, aDay: sup.frond.day, usedBy: 'trail torch (1 each)', leaves: { start: sup.leaf.start, aDay: sup.leaf.day, matsForAll: N * C.CRAFTS.mat.needs.leaf } };
// Tom's palm options: keep the season's coconuts the same
const opt = (name, palms, coco, fr) => ({ name, palms, coconuts: palms * coco, frondsStart: palms * fr, frondsADay: palms / R.palm.gives.frond.gaps[R.palm.gives.frond.gaps.length - 1] });
out.palms = [opt('Now: 3 fronds, 3 coconuts', 24, 3, 3), opt('3 fronds, 2 coconuts', 36, 2, 3), opt('2 fronds, 1 coconut', 72, 1, 2)];
console.log(JSON.stringify(out, null, 1));
