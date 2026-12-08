/* check_survivor_catalog.js - checks SURVIVE's catalogue (stories/survivor/catalog.js): the one place every thing and every
   number of the economy is defined. Run it after any change to that file:  node tools/check_survivor_catalog.js
   It needs nothing but node: the catalogue is plain data. (The pictures and the pages are checked by tests/catalog_test.py.) */
const C = require('../stories/survivor/catalog.js');
let count = 0, fails = 0;
const ok = (good, what) => { count++; if (!good) { fails++; console.log('FAIL  ' + what); } };
const T = C.THINGS, ids = Object.keys(T), has = id => !!T[id];
const FLAGS = ['word', 'cat', 'host', 'pile', 'pileAt', 'food', 'found', 'needsBox', 'blade', 'tribeTool', 'secret', 'trail', 'handsOnly', 'owned', 'artName'];
ids.forEach(id => { const t = T[id];
  ok(/^[a-z][a-z0-9_]*$/.test(id), id + ': an id is lower case letters, digits and _');
  Object.keys(t).forEach(k => ok(FLAGS.includes(k), id + ': "' + k + '" is not a field the catalogue knows'));
  ok(typeof t.word === 'string' && t.word === t.word.toUpperCase() && t.word.length <= 18, id + ': word is CAPITALS, 18 letters at most');
  ok(!!t.cat === !!t.host, id + ': cat and host go together');
  ok(!t.cat || C.CATEGORIES.includes(t.cat), id + ': its category "' + t.cat + '" is not in CATEGORIES');
  ok(!!t.pile === (typeof t.pileAt === 'number'), id + ': pile and pileAt go together');
  if (t.food) { const f = t.food; ok(typeof f.raw === 'number' && f.raw >= 0, id + ': food.raw is a number, 0 or more');
    ok(f.open || (typeof f.cooked === 'number' && f.cooked >= f.raw && f.cook > 0), id + ': cooked is worth at least raw, and takes minutes to cook');
    ok(f.open ? has(id + '_o') : has(id + '_c'), id + ': its ' + (f.open ? 'opened' : 'cooked') + ' form is a thing too (' + id + (f.open ? '_o' : '_c') + ')'); }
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
  ok(Number.isInteger(c.n) && c.n > 0, k + ': a camp has a whole number of them');
  ok(Array.isArray(c.band) && c.band[0] >= 0 && c.band[0] < c.band[1] && c.band[1] <= C.SPAWN_MAX, k + ': its band is [near, far], inside ' + C.SPAWN_MAX);
  Object.keys(r.gives).forEach(g => ok(has(g), k + ' gives "' + g + '", which is not a thing')); });
/* everything a build or craft needs can be had: the island gives it, or the host can hand it out */
{ const given = new Set(); Object.keys(C.RESOURCES).forEach(k => Object.keys(C.RESOURCES[k].gives).forEach(g => given.add(g)));
  const all = Object.assign({}, C.BUILDS, C.CRAFTS); Object.keys(all).forEach(k => Object.keys(all[k].needs || {}).forEach(n => ok(given.has(n) || !!T[n].cat, k + ' needs "' + n + '", which nothing on the island gives and the host cannot hand out'))); }
/* the views hand back what they are made from */
{ const V = C.VIEWS; ok(Object.keys(V.WORD()).length === ids.filter(id => T[id].word).length, 'WORD has every thing with a word');
  ok(V.PILE().every((q, i, a) => !i || T[a[i - 1][0]].pileAt < T[q[0]].pileAt), 'PILE is in pileAt order');
  ok(V.CATS().reduce((n, c) => n + c[1].length, 0) === ids.filter(id => T[id].cat).length, 'CATS has every thing with a category, once'); }
console.log(fails ? ('SURVIVOR CATALOGUE CHECK FAILED: ' + fails + ' of ' + count) : ('Survivor catalogue check passed (' + count + ' checks, ' + ids.length + ' things, ' + Object.keys(C.BUILDS).length + ' builds)'));
process.exit(fails ? 1 : 0);
