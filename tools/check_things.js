/* check_things.js - tests the things system (src/things.js): one place each, and every move checked the same way.
   Run:  node tools/check_things.js */
require('../src/things.js');
const T = globalThis.G.things;
let fails = 0, count = 0;
const ok = (cond, what) => { count++; if (!cond) { fails++; console.log('FAIL  ' + what); } };
const people = {};
function world() {
  T.reset();
  T.define({
    coconut: { carry: true }, plank: { carry: true },
    buff: { carry: true, wear: ['head', 'neck'] },
    pack: { carry: true, wear: 'back', holds: 3 },
    pouch: { carry: true, holds: 1 },
    crate: { solid: true, holds: 4, tough: 4, breaksInto: ['plank', 'plank'] },
    rock: { solid: true },
    axe: { carry: true }
  });
  T.rules = [{ verb: 'hit', damage: 1 }, { verb: 'hit', tool: 'axe', damage: 2 }, { verb: 'hit', tool: 'axe', target: 'crate', damage: 4 }, { verb: 'kick', target: 'crate', damage: 2 }];
  T.ground = (map, x, y) => (x < 0 || y < 0 || x > 9 || y > 9) ? null : (x === 9 ? 'solid' : 'open');
  Object.keys(people).forEach(k => delete people[k]);
  people.you = { map: 'camp', x: 2, y: 2, dir: 'right' }; people.maya = { map: 'camp', x: 6, y: 6, dir: 'up' };
  T.locate = who => people[who] || null;
  T.personAt = (map, x, y) => Object.keys(people).find(k => people[k].map === map && people[k].x === x && people[k].y === y) || null;
}

/* grabbing, holding, dropping */
world();
let nut = T.make('coconut', { tile: ['camp', 3, 2] }).thing, far = T.make('coconut', { tile: ['camp', 7, 7] }).thing;
ok(T.at('camp', 3, 2).length === 1, 'a made thing lies on its tile');
ok(!T.grab('you', far.id).ok, 'cannot grab what is out of reach');
ok(T.grab('you').ok && T.held('you')[0].id === nut.id, 'grab takes the thing on the tile you face');
ok(T.at('camp', 3, 2).length === 0, 'and it is no longer on the ground');
let axe = T.make('axe', { tile: ['camp', 2, 2] }).thing;
ok(T.grab('you', axe.id).why === 'hands are full', 'hands hold one thing');
T.options.hands = 2; ok(T.grab('you', axe.id).ok && T.held('you').length === 2, 'unless the story gives two hands'); T.options.hands = 1;
T.drop('you', axe.id);
ok(T.where(axe.id).tile.join() === 'camp,3,2', 'drop puts it on the tile you face');
people.you.dir = 'left'; people.you.x = 0;
ok(T.drop('you').ok && T.where(nut.id).tile.join() === 'camp,0,2', 'facing the edge of the map, it drops where you stand');

/* wearing */
world();
let buff = T.make('buff', { held: 'you' }).thing, buff2 = T.make('buff', { tile: ['camp', 3, 2] }).thing, nut2 = T.make('coconut', { tile: ['camp', 2, 2] }).thing;
ok(T.wear('you', buff.id).ok && T.worn('you', 'head')[0].id === buff.id, 'wear goes to the first slot it fits');
ok(T.wear('you', buff2.id).ok && T.worn('you', 'neck')[0].id === buff2.id, 'a second buff goes round the neck');
ok(!T.wear('you', nut2.id).ok, 'a coconut cannot be worn');
ok(T.move(buff2.id, { worn: 'you', slot: 'feet' }).why === 'it cannot be worn there', 'a buff does not go on the feet');
ok(T.move(buff2.id, { worn: 'you', slot: 'head' }).why === 'something is already worn there', 'a slot holds one thing');
T.grab('you', nut2.id);
ok(T.takeOff('you', 'head').why === 'hands are full', 'taking something off needs a free hand');
T.drop('you'); ok(T.takeOff('you', 'head').ok && T.held('you')[0].id === buff.id, 'then it comes off into the hand');

/* containers */
world();
let pack = T.make('pack', { worn: 'you', slot: 'back' }).thing, a = T.make('coconut', { held: 'you' }).thing;
ok(T.stash('you', a.id, pack.id).ok && T.inside(pack.id).length === 1, 'stash puts a held thing in the pack on your back');
ok(T.tileOf(a.id).x === 2, 'a packed thing is wherever its carrier is');
[1, 2].forEach(() => { const c = T.make('coconut', { held: 'you' }).thing; T.stash('you', c.id, pack.id); });
let extra = T.make('coconut', { held: 'you' }).thing;
ok(T.stash('you', extra.id, pack.id).why === 'it is full', 'a pack holds only so much');
T.drop('you');
ok(T.takeOut('you', a.id).ok && T.held('you')[0].id === a.id, 'take out brings it back to the hand');
ok(T.move(pack.id, { in: pack.id }).why === 'a thing cannot go inside itself', 'a pack cannot go inside itself');
T.drop('you'); let pouch = T.make('pouch', { held: 'you' }).thing; T.stash('you', pouch.id, pack.id);
ok(T.move(pack.id, { in: pouch.id }).ok === false, 'nor inside something that is inside it');
ok(T.carriedBy('you').length === 4, 'carriedBy counts what is worn, held and packed');

/* collisions */
world();
let rock = T.make('rock', { tile: ['camp', 5, 5] }).thing;
ok(T.blocked('camp', 5, 5) && !T.open('camp', 5, 5), 'a solid thing blocks its tile');
ok(!T.open('camp', 9, 3) && !T.blocked('camp', 9, 3), 'solid ground is not open either');
ok(T.make('coconut', { tile: ['camp', 5, 5] }).why === 'something solid is there', 'nothing can be put on a blocked tile');
ok(T.make('rock', { tile: ['camp', 6, 6] }).why === 'no room to stand it there', 'a solid thing cannot be stood on a person');
ok(T.make('coconut', { tile: ['camp', 20, 0] }).why === 'off the map', 'nothing goes off the map');
ok(T.move(rock.id, { held: 'you' }).why === 'it cannot be carried', 'a rock cannot be picked up');
[1, 2, 3, 4].forEach(() => T.make('coconut', { tile: ['camp', 1, 1] }));
ok(T.make('coconut', { tile: ['camp', 1, 1] }).why === 'the tile is full', 'a tile holds only so many loose things');

/* hitting and breaking */
world();
let crate = T.make('crate', { tile: ['camp', 3, 2] }).thing, idol = T.make('coconut', { in: crate.id }).thing;
let r = T.act('you', 'hit'); ok(r.ok && !r.broke && r.left === 3, 'a bare hand does 1 damage');
r = T.act('you', 'kick'); ok(r.left === 1, 'a kick does 2');
T.make('axe', { held: 'you' }); r = T.act('you', 'hit');
ok(r.rule.damage === 4, 'the most exact rule wins (axe on crate)');
ok(r.broke && !T.all[crate.id], 'at zero it breaks and is gone');
ok(T.at('camp', 3, 2).filter(t => t.kind === 'plank').length === 2, 'it leaves its pieces on the ground');
ok(T.where(idol.id).tile.join() === 'camp,3,2', 'and what was inside falls out');
ok(!T.blocked('camp', 3, 2), 'the tile is no longer blocked');
ok(!T.act('you', 'hit').ok, 'hitting empty ground does nothing');
ok(T.act('you', 'sing').ok === false, 'a verb with no rule does nothing');

/* saving */
world();
T.make('pack', { worn: 'you', slot: 'back' }, 'mypack'); T.make('coconut', { in: 'mypack' }, 'nut'); T.make('crate', { tile: ['camp', 4, 4] }, 'box'); T.damage('box', 1);
const saved = JSON.parse(JSON.stringify(T.save())); T.all = {}; T.load(saved);
ok(T.where('nut').in === 'mypack' && T.all.box.hp === 3 && T.worn('you', 'back')[0].id === 'mypack', 'a save comes back as it was');
ok(T.make('coconut', { held: 'you' }).thing.id !== 'nut', 'and new ids do not collide with saved ones');

/* a long random play: after thousands of moves every thing is still in exactly one place and none is lost or doubled */
world(); T.options.hands = 2;
let seed = 12345; const rnd = k => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; };
['coconut', 'coconut', 'buff', 'buff', 'pack', 'pouch', 'axe', 'plank', 'rock'].forEach((k, i) => T.make(k, { tile: ['camp', 1 + i % 4, 1 + (i >> 2)] }));
const before = Object.keys(T.all).length, ids = Object.keys(T.all), who = ['you', 'maya'];
for (let i = 0; i < 4000; i++) {
  const w = who[rnd(2)], id = ids[rnd(ids.length)], p = people[w];
  switch (rnd(8)) {
    case 0: p.x = rnd(5); p.y = rnd(4); p.dir = ['up', 'down', 'left', 'right'][rnd(4)]; break;
    case 1: T.grab(w, rnd(2) ? id : undefined); break;
    case 2: T.drop(w, rnd(2) ? id : undefined); break;
    case 3: T.wear(w, id); break;
    case 4: T.takeOff(w, T.options.slots[rnd(5)]); break;
    case 5: T.stash(w, id, ids[rnd(ids.length)]); break;
    case 6: T.takeOut(w, id); break;
    case 7: T.move(id, [{ tile: ['camp', rnd(11), rnd(6)] }, { held: w }, { worn: w, slot: T.options.slots[rnd(5)] }, { in: ids[rnd(ids.length)] }][rnd(4)]); break;
  }
}
ok(T.audit().length === 0, 'after 4000 random moves every thing is in exactly one place ' + JSON.stringify(T.audit().slice(0, 3)));
ok(Object.keys(T.all).length === before, 'and nothing was lost or doubled');
ok(who.every(w => T.held(w).length <= 2) && who.every(w => T.options.slots.every(s => T.worn(w, s).length <= 1)), 'no hand or slot ever held too much');
ok(ids.every(id => !T.all[id].at.tile || !T.kindOf(id).carry || !T.blocked.apply(null, T.all[id].at.tile) ), 'and no loose thing ended up on a blocked tile');

console.log(fails ? ('THINGS CHECK FAILED: ' + fails + ' of ' + count) : ('Things check passed (' + count + ' checks)'));
process.exit(fails ? 1 : 0);
