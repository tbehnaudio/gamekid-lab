/* check_survivor_catalog.js - checks SURVIVE's catalogue (stories/survivor/catalog.js): the one place every thing and every
   number of the economy is defined. Run it after any change to that file:  node tools/check_survivor_catalog.js
   It needs nothing but node: the catalogue is plain data. (The pictures and the pages are checked by tests/catalog_test.py.) */
const C = require('../stories/survivor/catalog.js');
let count = 0, fails = 0;
const ok = (good, what) => { count++; if (!good) { fails++; console.log('FAIL  ' + what); } };
const T = C.THINGS, ids = Object.keys(T), has = id => !!T[id];
const FLAGS = ['word', 'cat', 'host', 'pile', 'pileAt', 'food', 'found', 'needsBox', 'blade', 'tribeTool', 'secret', 'trail', 'handsOnly', 'owned', 'artName', 'special'];
ids.forEach(id => { const t = T[id];
  ok(/^[a-z][a-z0-9_]*$/.test(id), id + ': an id is lower case letters, digits and _');
  Object.keys(t).forEach(k => ok(FLAGS.includes(k), id + ': "' + k + '" is not a field the catalogue knows'));
  ok(typeof t.word === 'string' && t.word === t.word.toUpperCase() && t.word.length <= 18, id + ': word is CAPITALS, 18 letters at most');
  ok(!!t.cat === !!t.host, id + ': cat and host go together');
  ok(!t.cat || C.CATEGORIES.includes(t.cat), id + ': its category "' + t.cat + '" is not in CATEGORIES');
  ok(!!t.pile === (typeof t.pileAt === 'number'), id + ': pile and pileAt go together');
  if (t.food) { const f = t.food; ok(typeof f.raw === 'number' && f.raw >= 0, id + ': food.raw is a number, 0 or more');
    ok(f.open || (typeof f.cooked === 'number' && f.cooked >= f.raw && f.cook > 0), id + ': cooked is worth at least raw, and takes minutes to cook');
    const oid = f.open ? (f.openTo || id + '_o') : id + '_c'; ok(has(oid), id + ': its ' + (f.open ? 'opened' : 'cooked') + ' form is a thing too (' + oid + ')'); }   // (openTo: a husked coconut opens to an open coconut)
});
{ const at = ids.filter(id => T[id].pile).map(id => T[id].pileAt); ok(new Set(at).size === at.length, 'every pileAt is different (the backpack list has one order)'); }
{ const h = ids.filter(id => T[id].handsOnly).map(id => T[id].handsOnly); ok(new Set(h).size === h.length, 'every handsOnly number is different'); }
C.CATEGORIES.forEach(c => ok(ids.some(id => T[id].cat === c), 'category "' + c + '" has something in it'));
const needs = (name, n) => Object.keys(n || {}).forEach(k => { ok(has(k), name + ' needs "' + k + '", which is not a thing'); ok(Number.isInteger(n[k]) && n[k] > 0, name + ': ' + k + ' is a whole number above 0'); });
Object.keys(C.BUILDS).forEach(k => { const b = C.BUILDS[k]; ok(!!b.name && b.name === b.name.toUpperCase(), 'build ' + k + ': a NAME in capitals'); needs('build ' + k, b.needs); ok(Object.keys(b.needs || {}).length > 0, 'build ' + k + ' costs something');
  ok(typeof b.pts === 'number' && b.pts >= 0, 'build ' + k + ': points are a number'); ok(!b.lays || has(b.lays), 'build ' + k + ' becomes "' + b.lays + '", which is not a thing'); });
Object.keys(C.CRAFTS).forEach(k => { const b = C.CRAFTS[k]; ok(!!b.name, 'craft ' + k + ': a name'); needs('craft ' + k, b.needs); });
Object.keys(C.BOXES).forEach(k => { const b = C.BOXES[k]; ok(Array.isArray(b.cap) && b.cap.length === 2 && b.cap.every(n => Number.isInteger(n) && n > 0), 'container ' + k + ': cap is [slots, how many in a slot]'); });
/* what the island gives: every camp the same, inside the most anything may stand, and it gives things that exist */
Object.keys(C.RESOURCES).forEach(k => { const r = C.RESOURCES[k], c = r.camp;
  ok(Number.isInteger(c.n) && c.n > 0, k + ': a camp has a whole number of them'); ok(Array.isArray(r.tile) && r.tile.length > 0 && typeof r.name === 'string', k + ': a name and its tiles');
  ok(Array.isArray(c.band) && c.band[0] >= 0 && c.band[0] < c.band[1] && c.band[1] <= C.SPAWN_MAX, k + ': its band is [near, far], inside ' + C.SPAWN_MAX);
  Object.keys(r.gives).forEach(g => ok(has(g), k + ' gives "' + g + '", which is not a thing')); });
/* everything a build or craft needs can be had: the island gives it, or the host can hand it out */
{ const given = new Set(); Object.keys(C.RESOURCES).forEach(k => Object.keys(C.RESOURCES[k].gives).forEach(g => given.add(g)));
  const all = Object.assign({}, C.BUILDS, C.CRAFTS); Object.keys(all).forEach(k => Object.keys(all[k].needs || {}).forEach(n => ok(given.has(n) || !!T[n].cat, k + ' needs "' + n + '", which nothing on the island gives and the host cannot hand out'))); }
/* every top-level part of the catalogue is one this check knows (a new part needs its checks written here) */
{ const PARTS = ['grow', 'take', 'rain', 'THINGS', 'CATEGORIES', 'PRESETS', 'POWERS', 'BOXES', 'BUILDS', 'CRAFTS', 'FIXTURES', 'RESOURCES', 'SPAWN_MAX', 'SPAWN_CLEAR', 'TUNE', 'BOTS', 'LABELS', 'VIEWS', 'VEILS'];
  Object.keys(C).forEach(k => ok(PARTS.includes(k), 'the catalogue has a part "' + k + '" this check does not know')); PARTS.forEach(k => ok(C[k] != null, 'the catalogue has its part ' + k)); }
/* DISGUISES (2026-12-14): each look has a key and a name, once */
C.VEILS.forEach(v => ok(Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string', 'a disguise is [key, name]: ' + JSON.stringify(v)));
ok(new Set(C.VEILS.map(v => v[0])).size === C.VEILS.length, 'each disguise once');
ok(C.VEILS.some(v => v[0] === 'cover'), 'the auction cover is a disguise');
/* the kinds of idol and advantage: each belongs to a secret thing, and has a name and what it does */
Object.keys(C.PRESETS).forEach(k => { ok(has(k) && T[k].secret, 'presets for "' + k + '", which is not a secret thing'); C.PRESETS[k].forEach(q => ok(Array.isArray(q) && (q.length === 2 || (q.length === 3 && !!(C.POWERS.effects[q[2]]))) && q.slice(0, 2).every(t => typeof t === 'string' && t.length > 0) && q[0].length <= 24, 'preset ' + k + ' "' + q[0] + '": [a name of 24 letters at most, what it does]')); });
/* the host's names: every container has one; a fixture has one and says what it is */
Object.keys(C.BOXES).forEach(k => ok(typeof C.BOXES[k].host === 'string' && C.BOXES[k].host.length > 0, 'container ' + k + ': a host name'));
ok(Object.keys(C.BUILDS).some(k => C.BUILDS[k].host), 'some build has a host name');
Object.keys(C.FIXTURES).forEach(k => { const f = C.FIXTURES[k]; ok(typeof f.host === 'string' && f.host.length > 0, 'fixture ' + k + ': a host name');
  ok(!!(f.hides || f.camp || f.built), 'fixture ' + k + ': it hides things, is a camp\'s, or is built'); ok(!f.hides || f.hides === f.hides.toUpperCase(), 'fixture ' + k + ': the word for searching it is in CAPITALS');
  ok(!has(k) && !C.BOXES[k] && !C.BUILDS[k], 'fixture ' + k + ': its id is not also a thing, a container or a build'); });
ok(Number.isInteger(C.SPAWN_CLEAR) && C.SPAWN_CLEAR >= 0 && C.SPAWN_CLEAR < C.SPAWN_MAX, 'SPAWN_CLEAR is a whole number under SPAWN_MAX');
/* how a resource comes back is said one way */
Object.keys(C.RESOURCES).forEach(k => Object.keys(C.RESOURCES[k].gives).forEach(g => { const q = C.RESOURCES[k].gives[g], ways = ['gaps', 'aDay', 'once'].filter(w => q[w] != null);   /* gaps: waits in days; aDay: so many a day; once: so many, and never again */
  ok(ways.length === 1, k + ' gives ' + g + ': it comes back one way (' + ways.join(', ') + ')');
  if (q.gaps) ok(Array.isArray(q.gaps) && q.gaps.length >= 1 && q.gaps.length <= q.each && q.gaps.every(n => typeof n === 'number' && n > 0), k + ' gives ' + g + ': gaps is a list of waits in days, no longer than what the plant holds'); }));
/* EVERY DIAL HAS ITS LINE OF PLAIN WORDS, and every line a dial (TUNE, and the computer players' body and brain) */
{ const paths = [], walk = (o, p) => Object.keys(o).forEach(k => { const v = o[k]; if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, p + k + '.'); else paths.push([p + k, v]); });
  walk(C.TUNE, ''); walk({ body: C.BOTS.body, brain: C.BOTS.brain }, 'bots.');
  paths.forEach(([q, v]) => { ok(typeof C.LABELS[q] === 'string' && C.LABELS[q].length > 8, 'dial ' + q + ' has a line in LABELS saying what it is');
    ok(typeof v === 'number' || (Array.isArray(v) && v.length > 0 && v.every(n => typeof n === 'number' || typeof n === 'string')), 'dial ' + q + ' is a number or a short list'); });
  Object.keys(C.LABELS).forEach(q => ok(paths.some(r => r[0] === q), 'LABELS has a line for "' + q + '", which is not a dial')); }
/* the computer players: what they eat, carry and build exists; a style sets every dial */
{ const B = C.BOTS; B.eats.forEach(id => ok(has(id), 'bots eat "' + id + '", which is not a thing')); Object.keys(B.carry).forEach(j => ok(has(B.carry[j]) || !!C.CRAFTS[B.carry[j]], 'bots carry "' + B.carry[j] + '" on the job ' + j + ', which is not a thing or a craft'));
  B.brain.want.forEach(id => ok(!!C.BUILDS[id], 'bots want to build "' + id + '", which is not a build'));
  const keys = B.dials.concat(B.numbers).map(q => q[0]).concat([B.efficient[0]]);
  Object.keys(B.styles).forEach(n => { const st = B.styles[n]; keys.forEach(k => ok(Number.isInteger(st[k]) && st[k] >= 0 && st[k] <= 3, 'style ' + n + ': ' + k + ' is 0 to 3')); Object.keys(st).forEach(k => ok(keys.includes(k), 'style ' + n + ': "' + k + '" is not a dial')); });
  B.values.forEach(v => ok(B.dials.some(d => d[0] === v[0]), 'value "' + v[0] + '" is one of the dials')); Object.keys(B.mild).forEach(k => ok(B.values.some(v => v[0] === k), 'mild "' + k + '" is one of the values'));
  B.scheds.forEach(q => ok(Array.isArray(B.hours[q[0]]) && B.hours[q[0]].every(h => h.length === 2 && h[0] >= 0 && h[0] < h[1] && h[1] <= 24), 'schedule ' + q[0] + ': its hours are [from, to] pairs inside a day')); }
/* the one regrowth rule, against sums done by hand: a palm of 3 fronds, waits from bare 6, 4, 2 days */
{ const D = 86400000, g = [6, 4, 2], at = (taken, days) => C.grow(taken, 1000, 3, g, 1000 + days * D, D)[0];
  ok(at(1, 1.9) === 1 && at(1, 2) === 0, 'grow: one taken from a full plant is back after the last wait (2 days)');
  ok(at(2, 3.9) === 2 && at(2, 4) === 1 && at(2, 5.9) === 1 && at(2, 6) === 0, 'grow: two taken come back after 4 days, then 2 more');
  ok(at(3, 5.9) === 3 && at(3, 6) === 2 && at(3, 10) === 1 && at(3, 11.9) === 1 && at(3, 12) === 0, 'grow: stripped bare, 6 then 4 then 2: whole after 12 days');
  ok(C.grow(0, 0, 3, g, 5 * D, D).join() === '0,0' && C.grow(2, 0, 3, g, 5 * D, D)[0] === 2, 'grow: a full plant stays full; no clock, nothing grows');
  ok(C.grow(3, 1000, 3, g, 1000 + 400 * D, D).join() === '0,0', 'grow: a long time later it is full and its clock is clear');
  ok(C.grow(1, 1000, 3, [1], 1000 + D, D)[0] === 0, 'grow: a short list of waits uses its last number for the rest');
  ok(C.take(0, 0, 77).join() === '1,77' && C.take(1, 50, 77).join() === '2,50', 'take: a full plant starts its clock; a growing one keeps it'); }
/* the views hand back what they are made from */
{ const V = C.VIEWS; ok(Object.keys(V.WORD()).length === ids.filter(id => T[id].word).length, 'WORD has every thing with a word');
  ok(V.PILE().every((q, i, a) => !i || T[a[i - 1][0]].pileAt < T[q[0]].pileAt), 'PILE is in pileAt order');
  ok(V.CATS().reduce((n, c) => n + c[1].length, 0) === ids.filter(id => T[id].cat).length, 'CATS has every thing with a category, once'); }
console.log(fails ? ('SURVIVOR CATALOGUE CHECK FAILED: ' + fails + ' of ' + count) : ('Survivor catalogue check passed (' + count + ' checks, ' + Object.keys(C.LABELS).length + ' dials, ' + ids.length + ' things, ' + Object.keys(C.BUILDS).length + ' builds)'));
process.exit(fails ? 1 : 0);
