/* things.js - ENGINE (library). One consistent system for everything a character can touch:
   lying on the ground, held, worn, kept inside something, blocking the way, broken.

   THE ONE RULE: every thing is in exactly ONE place, and the only way anything changes is a MOVE from one
   place to another. So a thing can never be in two places, and never vanish by accident.

   The four kinds of place:
     { tile: [map, x, y] }          on the ground (or standing there, if it is solid)
     { held: who }                  in a character's hands
     { worn: who, slot }            on a character's body (slots: head, neck, back, body, feet)
     { in: thingId }                inside another thing (a backpack, a crate)

   A story says what KINDS of thing exist, as plain facts:
     G.things.define({
       coconut: { name: 'COCONUT', carry: true },
       buff:    { name: 'BUFF', carry: true, wear: ['head', 'neck'] },
       pack:    { name: 'BACKPACK', carry: true, wear: 'back', holds: 6 },
       crate:   { name: 'CRATE', solid: true, holds: 4, tough: 4, breaksInto: ['plank', 'plank'] }
     });
       carry        it can be picked up            solid        it blocks the tile it stands on
       wear         the slot or slots it fits      holds        how many things fit inside it
       tough        how much damage breaks it      breaksInto   kinds left on the ground when it breaks
       size         how much room it takes inside a container (1 if not said)

   Options (G.things.options): hands (how many things a character can hold, 1), perTile (how many loose things
   may lie on one tile, 4), slots (the list of body slots).

   It is pure rules: no drawing, no screen. It runs in Node too (tools/check_things.js tests it).
   A story switches it on by loading this file. A story that does not load it is not touched. */
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const T = G.things = {};
  T.options = { hands: 1, perTile: 4, slots: ['head', 'neck', 'back', 'body', 'feet'] };
  T.KINDS = {};
  T.all = {};                                   // id -> { id, kind, at, hp }
  T.rules = [];                                 // what a verb does: { verb, tool, target, damage } (tool and target are kinds; leave one out for "any")
  let n = 0;
  const no = why => ({ ok: false, why }), yes = more => Object.assign({ ok: true }, more || {});
  const list = v => v == null ? [] : (Array.isArray(v) ? v : [v]);

  /* ---- what the engine tells us about the world. The defaults suit a test with no map. ---- */
  T.ground = (map, x, y) => 'open';             // 'open', 'solid' (a wall, water, a tree) or null (off the map)
  T.personAt = (map, x, y) => null;             // who stands on a tile, if anyone
  T.locate = who => null;                       // where a character is: { map, x, y, dir }
  T.onMove = null;                              // called after every move: (thing, from, to)
  T.onBreak = null;                             // called when a thing breaks: (thing, place, pieces)
  const FACE = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  T.define = defs => { Object.keys(defs).forEach(k => { T.KINDS[k] = Object.assign({ id: k, name: k.toUpperCase(), size: 1 }, defs[k]); }); };
  const kindOf = t => T.KINDS[t.kind] || {};
  T.kindOf = id => kindOf(T.all[id] || {});

  /* ---- asking where things are ---- */
  const everything = () => Object.keys(T.all).map(k => T.all[k]);
  T.at = (map, x, y) => everything().filter(t => t.at.tile && t.at.tile[0] === map && t.at.tile[1] === x && t.at.tile[2] === y);
  T.held = who => everything().filter(t => t.at.held === who);
  T.worn = (who, slot) => everything().filter(t => t.at.worn === who && (slot == null || t.at.slot === slot));
  T.inside = id => everything().filter(t => t.at.in === id);
  T.where = id => T.all[id] ? T.all[id].at : null;
  T.carriedBy = who => {                        // everything on a character: held, worn, and all that is inside those
    const out = [], add = t => { out.push(t); T.inside(t.id).forEach(add); };
    T.held(who).concat(T.worn(who)).forEach(add); return out;
  };
  /* the tile a thing is really on, however deep it is packed away (inside a pack, on someone's back...) */
  T.tileOf = id => {
    let t = T.all[id], guard = 0;
    while (t && guard++ < 20) {
      if (t.at.tile) return { map: t.at.tile[0], x: t.at.tile[1], y: t.at.tile[2] };
      if (t.at.in) { t = T.all[t.at.in]; continue; }
      const who = t.at.held || t.at.worn, p = who && T.locate(who); return p ? { map: p.map, x: p.x, y: p.y } : null;
    }
    return null;
  };

  /* ---- collisions: one question ---- */
  T.blocked = (map, x, y) => T.at(map, x, y).some(t => kindOf(t).solid);                   // a solid thing stands here
  T.open = (map, x, y) => T.ground(map, x, y) === 'open' && !T.blocked(map, x, y);         // loose things may lie here, people may walk here
  T.reach = who => { const p = T.locate(who); if (!p) return null; const f = FACE[p.dir] || [0, 0]; return { map: p.map, x: p.x + f[0], y: p.y + f[1] }; };

  /* ---- may this thing go to that place? Every move asks this, so the answer is the same everywhere. ---- */
  T.can = function (id, to) {
    const t = T.all[id]; if (!t) return no('no such thing');
    const k = kindOf(t);
    if (to.tile) {
      const [map, x, y] = to.tile, g = T.ground(map, x, y);
      if (g !== 'open') return no(g === null ? 'off the map' : 'the ground is blocked');
      const here = T.at(map, x, y).filter(o => o.id !== id);
      if (here.some(o => kindOf(o).solid)) return no('something solid is there');
      if (k.solid && (here.length || T.personAt(map, x, y))) return no('no room to stand it there');
      if (!k.solid && here.length >= T.options.perTile) return no('the tile is full');
      return yes();
    }
    if (to.held != null) {
      if (!k.carry) return no('it cannot be carried');
      if (T.held(to.held).filter(o => o.id !== id).length >= T.options.hands) return no('hands are full');
      return yes();
    }
    if (to.worn != null) {
      if (T.options.slots.indexOf(to.slot) < 0) return no('no such slot');
      if (list(k.wear).indexOf(to.slot) < 0) return no('it cannot be worn there');
      if (T.worn(to.worn, to.slot).some(o => o.id !== id)) return no('something is already worn there');
      return yes();
    }
    if (to.in != null) {
      const box = T.all[to.in]; if (!box) return no('no such container');
      if (!k.carry) return no('it cannot be carried');
      for (let b = box, guard = 0; b && guard++ < 20; b = b.at.in ? T.all[b.at.in] : null) if (b.id === id) return no('a thing cannot go inside itself');
      const room = kindOf(box).holds || 0, used = T.inside(box.id).filter(o => o.id !== id).reduce((s, o) => s + (kindOf(o).size || 1), 0);
      if (used + (k.size || 1) > room) return no(room ? 'it is full' : 'it holds nothing');
      return yes();
    }
    return no('no such place');
  };
  const samePlace = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ---- THE move. Everything else (grab, drop, wear...) is a move with one more check. ---- */
  T.move = function (id, to) {
    const c = T.can(id, to); if (!c.ok) return c;
    const t = T.all[id], from = t.at;
    if (samePlace(from, to)) return yes({ thing: t });
    t.at = to.tile ? { tile: to.tile.slice() } : to.held != null ? { held: to.held } : to.worn != null ? { worn: to.worn, slot: to.slot } : { in: to.in };
    if (T.onMove) T.onMove(t, from, t.at);
    return yes({ thing: t });
  };
  T.make = function (kind, to, id) {
    if (!T.KINDS[kind]) return no('no such kind');
    id = id || (kind + '#' + (++n)); if (T.all[id]) return no('that id is taken');
    T.all[id] = { id, kind, at: { nowhere: true }, hp: T.KINDS[kind].tough || 0 };
    const c = T.can(id, to); if (!c.ok) { delete T.all[id]; return c; }
    T.all[id].at = {}; return T.move(id, to);
  };
  T.remove = id => { T.inside(id).forEach(o => T.remove(o.id)); delete T.all[id]; };

  /* ---- the verbs ---- */
  const inReach = (who, id) => { const p = T.locate(who), r = T.reach(who), at = T.tileOf(id); return !!(p && at && at.map === p.map && ((at.x === p.x && at.y === p.y) || (r && at.x === r.x && at.y === r.y))); };
  /* pick up: the named thing, or whatever loose thing is on the tile you face (then the one you stand on) */
  T.grab = function (who, id) {
    if (!id) { const r = T.reach(who), p = T.locate(who); if (!p) return no('nobody there');
      const pick = (r ? T.at(r.map, r.x, r.y) : []).concat(T.at(p.map, p.x, p.y)).filter(t => kindOf(t).carry).pop(); if (!pick) return no('nothing to pick up'); id = pick.id; }
    if (!T.all[id]) return no('no such thing');
    if (!inReach(who, id)) return no('out of reach');
    return T.move(id, { held: who });
  };
  /* put down: on the tile you face if it is clear, or else where you stand */
  T.drop = function (who, id) {
    const t = id ? T.all[id] : T.held(who)[0]; if (!t || t.at.held !== who) return no('not holding that');
    const r = T.reach(who), p = T.locate(who); if (!p) return no('nobody there');
    if (r && T.can(t.id, { tile: [r.map, r.x, r.y] }).ok) return T.move(t.id, { tile: [r.map, r.x, r.y] });
    return T.move(t.id, { tile: [p.map, p.x, p.y] });
  };
  /* put on: from your hands (or straight off the ground in reach) to a slot it fits; the first free one if none is named */
  T.wear = function (who, id, slot) {
    const t = T.all[id]; if (!t) return no('no such thing');
    if (t.at.held !== who && !inReach(who, id)) return no('out of reach');
    const slots = slot ? [slot] : list(kindOf(t).wear); let last = no('it cannot be worn');
    for (let i = 0; i < slots.length; i++) { last = T.move(id, { worn: who, slot: slots[i] }); if (last.ok) return last; }
    return last;
  };
  T.takeOff = function (who, slot) { const t = T.worn(who, slot)[0]; return t ? T.move(t.id, { held: who }) : no('nothing worn there'); };
  /* put a held thing inside a container you hold, wear or can reach; and take one out */
  T.stash = function (who, id, boxId) {
    const t = T.all[id]; if (!t || t.at.held !== who) return no('not holding that');
    if (!T.all[boxId] || !inReach(who, boxId)) return no('out of reach');
    return T.move(id, { in: boxId });
  };
  T.takeOut = function (who, id) { const t = T.all[id]; if (!t || t.at.in == null) return no('it is not inside anything'); return inReach(who, id) ? T.move(id, { held: who }) : no('out of reach'); };

  /* ---- hitting and breaking ---- */
  T.ruleFor = (verb, tool, target) => T.rules.filter(r => r.verb === verb && (r.tool == null || r.tool === tool) && (r.target == null || r.target === target))
    .sort((a, b) => ((b.tool != null) + (b.target != null)) - ((a.tool != null) + (a.target != null)))[0] || null;     // the most exact rule wins
  T.damage = function (id, amount) {
    const t = T.all[id]; if (!t) return no('no such thing');
    const k = kindOf(t); if (!k.tough) return yes({ broke: false, left: null });           // it cannot be broken
    t.hp = Math.max(0, t.hp - amount); if (t.hp > 0) return yes({ broke: false, left: t.hp });
    const at = T.tileOf(id), spill = T.inside(id), place = t.at;
    spill.forEach(o => { o.at = at ? { tile: [at.map, at.x, at.y] } : place; });           // what was inside falls out where it stood
    delete T.all[id];
    const pieces = at ? list(k.breaksInto).map(kind => T.make(kind, { tile: [at.map, at.x, at.y] })).filter(r => r.ok).map(r => r.thing) : [];
    if (T.onBreak) T.onBreak(t, place, pieces.concat(spill));
    return yes({ broke: true, left: 0, pieces: pieces.concat(spill) });
  };
  /* do a verb (hit, kick, cut...) to whatever solid or breakable thing is on the tile you face, with what you hold */
  T.act = function (who, verb) {
    const r = T.reach(who); if (!r) return no('nobody there');
    const tool = (T.held(who)[0] || {}).kind || null, target = T.at(r.map, r.x, r.y).filter(t => kindOf(t).tough || kindOf(t).solid).pop();
    if (!target) return no('nothing there');
    const rule = T.ruleFor(verb, tool, target.kind); if (!rule) return no('that does nothing');
    return Object.assign(T.damage(target.id, rule.damage || 0), { rule, target });
  };

  /* ---- saving: a plain list, so a save, another page or one day a server can read it ---- */
  T.save = () => ({ n, things: everything().map(t => ({ id: t.id, kind: t.kind, at: t.at, hp: t.hp })) });
  T.load = function (data) { T.all = {}; n = (data && data.n) || 0; ((data && data.things) || []).forEach(t => { if (T.KINDS[t.kind]) T.all[t.id] = { id: t.id, kind: t.kind, at: t.at, hp: t.hp }; }); };
  T.reset = function () { T.all = {}; T.KINDS = {}; T.rules = []; n = 0; T.options = { hands: 1, perTile: 4, slots: ['head', 'neck', 'back', 'body', 'feet'] }; };

  /* every thing must be in exactly one real place: a check for tests and for loading old saves */
  T.audit = function () {
    const bad = [];
    everything().forEach(t => {
      const a = t.at, kinds = ['tile', 'held', 'worn', 'in'].filter(k => a[k] != null);
      if (kinds.length !== 1) bad.push(t.id + ': not in exactly one place');
      if (a.in != null && !T.all[a.in]) bad.push(t.id + ': inside something that is gone');
      if (a.worn != null && T.worn(a.worn, a.slot).length > 1) bad.push(t.id + ': shares a slot');
    });
    return bad;
  };
})(typeof window !== 'undefined' ? window : globalThis);
