/* tribal_set.js - STORY (Survivor). THE TRIBAL COUNCIL SET, at Mana's two real Tribal sites: the west end, and the south-east end.

   TWO SITES (Tom, 2026-12-04, on a map showing the Tribal pin at the south-east end: "I want it added there because the
   evidence supports that there's basically two locations. So that's flavor for the host to be able to decide which one he
   wants to use"). The same set is built twice. G.TRIBAL_SETS is both; G.TRIBAL_SET is the west one (the usual);
   G.tribalSetNear(x, y) is whichever is nearer. The gates of both shut together.

   Tom, 2026-12-03: "I want the tribal council area next. I want it to be bound but open for the players. And they choose to
   sit. Immersive. Cooperative." Then: "a cooperative little area where everyone has to sit down on their own, just like real
   life"; "once everyone's in the area, they'll all have an opportunity to run around and look at some stuff and find the fire
   pit and dip their torch, and then take a seat once they're in their seat. They will be locked in place while the host does
   the tribal, and then he will use his controls to release each one individually to go vote."

   THE LAYOUT is the average modern Tribal (SET_RESEARCH.md, section 21): copy where things go, not one season's theme
   (Tom: "rather than copying like a theme more like copy the formatting and the structure of where they put things").
     - a ring of woven screens (the bound), torches along it; a gate in from the beach and a gate out at the back
     - a boardwalk from the gate down toward the beach (the real site has one, about 55 m long)
     - the fire pit in the middle: the torches are dipped here
     - 20 stumps in two curved rows facing the fire, a torch holder behind each (drawn on the stump's tile)
     - across the fire from them, the host's stand, the urn's table beside it, and the spot where the voted-out player stands
     - the jury's benches to one side; the voting booth to the other, up a step, behind a screen
   OUR CALL: every size and distance here. One tile is about one person. The ring is 21 tiles across, so from a seat the host
   is about 9 tiles away: on the game's screen (10 tiles wide) a seated player sees the fire and the host.

   Everything is worked out from the set's own place: its outline on the chart (the centre) and its boat landing (which way the
   sea is: the gate in faces it). Nothing is stored. The tiles are drawn in story_art.js (the Q tiles), laid over the ground by
   world.js, and what they do when you press {A} is in data.js (TRIBAL). The host's page (crew.js) reads the seats, the fire,
   the host's spot and the booth from here. */
(function () {
  'use strict';
  const G = window.G, SET = G.ISLAND_SET; if (!SET) return;
  const K = 65536, key = (x, y) => x + y * K;
  const M16 = Array.from({ length: 16 }, (q, i) => i);
  const SOLID_Q = M16.map(i => 'Qw' + i).concat(M16.map(i => 'Qt' + i), ['Qc', 'Qo', 'Qn', 'Qp', 'Qu', 'Qb0', 'Qb1', 'Qb2', 'Qb3', 'Qb4', 'Qb5'].concat([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => 'Qf' + i), ['u', 'd', 'l', 'r'].map(d => 'Qs' + d), ['u', 'd', 'l', 'r'].map(d => 'Qj' + d)));
  SOLID_Q.forEach(t => G.SOLID.add(t));                          // walls, the fire, the stumps, the stand, the benches, the booth. Floor, gates, boardwalk, the host's spot, the step and the booth's stand are open
  const dir4 = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u');
  const FACE = { u: 'up', d: 'down', l: 'left', r: 'right' };

  let shut = false;                                              // one switch: the gates of every Tribal set
  function build(boundName, landing) {                           // landing: a boat landing's name, or which way the sea is ({ dx, dy })
    const zone = (SET.bounds || []).find(z => z.name === boundName), boat = typeof landing === 'string' ? (SET.boat || []).find(b => b.name === landing) : landing;
    if (!zone || !boat) return null;
    const xs = zone.line.map(q => q[0]), ys = zone.line.map(q => q[1]), cx = Math.round((Math.min(...xs) + Math.max(...xs)) / 2), cy = Math.round((Math.min(...ys) + Math.max(...ys)) / 2);   // the middle of its outline
    /* in: from the gate toward the middle (away from the sea). side: across. Square to the map, so every tile stays crisp. */
    const ax = Math.abs(boat.dx) >= Math.abs(boat.dy), ix = ax ? -Math.sign(boat.dx) || 1 : 0, iy = ax ? 0 : -Math.sign(boat.dy) || 1, sx = -iy, sy = ix;
    const W = (u, v) => ({ x: cx + u * ix + v * sx, y: cy + u * iy + v * sy });
    const tiles = new Map(), put = (u, v, t) => { const p = W(u, v); tiles.set(key(p.x, p.y), t); return p; };
    const R = 10;                                                  // the ring
    /* THE WALL IS ONE UNBROKEN LINE (Tom, 2026-12-04: "the walls are kind of like gappy ... less jagged toothy"). Every square
       just outside the floor is wall, corners too, so each piece touches the next along a side; and each piece is drawn joined
       to its neighbours (story_art.js: Qw and Qt, then which sides join: 1 north, 2 east, 4 south, 8 west). */
    const inRing = (u, v) => Math.hypot(u, v) < R - 0.5;
    const wallAt = (u, v) => !inRing(u, v) && [-1, 0, 1].some(a => [-1, 0, 1].some(b => inRing(u + a, v + b)));
    for (let v = -R - 1; v <= R + 1; v++) for (let u = -R - 1; u <= R + 1; u++) {
      if (inRing(u, v)) { put(u, v, 'Qd'); continue; }
      if (!wallAt(u, v)) continue;
      if (Math.abs(v) <= 1) { put(u, v, 'Qg'); continue; }       // the two gates: in (toward the sea) and out (at the back)
      const p = W(u, v), q = (a, b) => { const n = W(u + a, v + b); return n.x - p.x === 0 && n.y - p.y === -1 ? 1 : n.x - p.x === 1 ? 2 : n.y - p.y === 1 ? 4 : 8; };
      let m = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { if (wallAt(u + a, v + b)) m |= q(a, b); });
      put(u, v, ((Math.round(Math.atan2(v, u) / (Math.PI * 2) * 44) % 4 === 0) ? 'Qt' : 'Qw') + m);   // a torch every few screens
    }
    /* THE WAY IN READS AS A PATH (Tom: "wasn't really clear to me the giant wooden path if that's like where they walk"): a
       boardwalk three planks wide with a rope rail down each side and a lamp post every few steps, from the beach to the gate.
       Qe runs east-west, Qy north-south; 1 and 2 are the rail's side (north or west, south or east); l is a lamp post. */
    const along = ix ? 'Qe' : 'Qy';
    for (let u = R + 1; u <= R + 30; u++) for (let v = -1; v <= 1; v++) { const p = W(-u, v), side = v ? ((ix ? p.y - cy : p.x - cx) < 0 ? '1' : '2') : ''; put(-u, v, along + side + (v && u % 5 === 3 ? 'l' : '')); }   // (only where there is land: world.js)
    for (let u = R + 1; u <= R + 9; u++) put(u, 0, along);                                              // the way out at the back, to the trail
    /* WHAT STANDS ROUND IT: two carved posts inside the gate, a fire bowl by the jury and one by the booth, and planting outside
       the wall: red ti plants and small trees, left open where the paths run. OUR CALL, all of it. */
    [[-8, -3], [-8, 3]].forEach(([u, v]) => put(u, v, 'Qc'));
    [[4, -8], [4, 8]].forEach(([u, v]) => put(u, v, 'Qo'));
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, r = R + 2 + (k % 3 === 1 ? 1 : 0), u = Math.round(r * Math.cos(a)), v = Math.round(r * Math.sin(a)); if (Math.abs(v) <= 3 || wallAt(u, v) || inRing(u, v)) continue; put(u, v, k % 4 === 2 ? 'Tv' : 'Qn'); }
    /* the fire: 3 by 3, its parts numbered across the map (0 top left ... 8 bottom right) */
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const p = W(u, v); tiles.set(key(p.x, p.y), 'Qf' + ((p.y - cy + 1) * 3 + (p.x - cx + 1))); }
    const fire = { x: cx, y: cy };
    /* the stumps: two curved rows on the far side of the fire, all facing it */
    const seats = [], taken = new Set();
    [4, 6].forEach((r, row) => {
      const n = row ? 12 : 8, span = Math.PI * (row ? 0.8 : 0.72);   // 20 stumps: room for every player at a joint Tribal of a full cast
      for (let k = 0; k < n; k++) {
        const a = -span / 2 + (k + 0.5) / n * span, u = Math.round(r * Math.cos(a)), v = Math.round(r * Math.sin(a)), p = W(u, v), id = key(p.x, p.y);
        if (taken.has(id)) continue; taken.add(id);
        const f = dir4(cx - p.x, cy - p.y); tiles.set(id, 'Qs' + f); seats.push({ x: p.x, y: p.y, face: FACE[f], row, n: seats.length, k, of: n, f });
      }
    });
    const host = W(-5, 0), podium = W(-4, 0), urn = W(-4, 1), snuff = W(-3, -2);
    tiles.set(key(host.x, host.y), 'Qh'); tiles.set(key(podium.x, podium.y), 'Qp'); tiles.set(key(urn.x, urn.y), 'Qu'); tiles.set(key(snuff.x, snuff.y), 'Qx');
    host.face = FACE[dir4(ix, iy)]; snuff.face = FACE[dir4(host.x - snuff.x, host.y - snuff.y)];   // the voted-out player faces the host
    /* the jury: two benches on one side, facing across to the fire */
    const jury = [], jf = dir4(sx, sy);
    for (let u = -5; u <= 1; u++) { const p = put(u, -7, 'Qj' + jf); jury.push({ x: p.x, y: p.y, face: FACE[jf] }); }
    for (let u = -4; u <= 0; u++) { const p = put(u, -8, 'Qj' + jf); jury.push({ x: p.x, y: p.y, face: FACE[jf] }); }
    /* the voting booth, on the other side: a hut up a step, its open side toward the fire; you stand in it to vote */
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) put(-4 + i, 7 + j, 'Qb' + (j * 3 + i));
    const stand = put(-3, 6, 'Qv'); put(-3, 5, 'Qk');
    stand.face = FACE[dir4(sx, sy)];
    /* where a boat party walks up to: on the boardwalk, just outside the gate. Each then walks in on their own. */
    const arrive = W(-R - 3, 0), gateIn = W(-R, 0), gateOut = W(R, 0), outEnd = W(R + 8, 0);   // outEnd: the far end of the way out, where a voted-out player walks off the set
    /* every open tile beside the fire, nearest the gate first: where a torch is dipped */
    const dipAt = []; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { if (Math.max(Math.abs(u), Math.abs(v)) !== 2 || (Math.abs(u) === 2 && Math.abs(v) === 2)) continue; const p = W(u, v); if (tiles.get(key(p.x, p.y)) === 'Qd') dipAt.push(Object.assign(p, { face: FACE[dir4(cx - p.x, cy - p.y)], u })); }
    dipAt.sort((a, b) => a.u - b.u);
    const seatAt = new Map(seats.map(s => [key(s.x, s.y), s]));
    /* AS MANY STUMPS AS WERE SENT (Tom, 2026-12-04: "it should be a smart system ... when everyone gets sent to tribal, before they
       get there, it would know how many got sent. So that would be how many stools get placed"). The front row fills first, from
       its middle outward, then the back row the same way. A stump not needed is plain floor. */
    const allSeats = seats.slice().sort((a, b) => a.row - b.row || Math.abs(a.k - (a.of - 1) / 2) - Math.abs(b.k - (b.of - 1) / 2));
    function setSeats(n) {                                         // returns the tiles that changed: [{ x, y, t }]
      n = Math.max(1, Math.min(allSeats.length, Math.round(n) || allSeats.length)); const changed = [];
      seats.length = 0; seatAt.clear();
      allSeats.forEach((q, i) => { const t = i < n ? 'Qs' + q.f : 'Qd', id = key(q.x, q.y); if (tiles.get(id) !== t) { tiles.set(id, t); changed.push({ x: q.x, y: q.y, t }); } if (i < n) seats.push(q); });
      seats.sort((a, b) => a.n - b.n); seats.forEach(q => seatAt.set(key(q.x, q.y), q));
      return changed;
    }
    const S = {
      name: boundName, c: fire, R, fire, seats, allSeats, setSeats, jury, host, podium, urn, snuff, booth: { stand }, arrive, gateIn, gateOut, outEnd, dipAt,
      at: (x, y) => tiles.get(key(x, y)) || null,
      seatAt: (x, y) => seatAt.get(key(x, y)) || null,
      inside: (x, y) => Math.hypot(x - cx, y - cy) < R - 0.5,
      near: (x, y, r) => Math.hypot(x - cx, y - cy) < (r || R + 4),
      isFire: t => typeof t === 'string' && /^Qf\d$/.test(t),
      /* SHUT (Tom: "bound ... held until sent"): while Tribal is on, the two gates are as solid as the walls. */
      setShut(on) { shut = !!on; [G.FOOT_SOLID, G.SOLID].forEach(s => { if (!s) return; if (shut) s.add('Qg'); else s.delete('Qg'); }); },
      get shut() { return shut; }
    };
    return S;
  }
  const SETS = [build('MANA: TRIBAL COUNCIL', 'MANA TRIBAL'), build('MANA: TRIBAL COUNCIL EAST', { dx: 1, dy: 0 })].filter(Boolean);   // east: the sea is to the east (the pad by the east beach)
  G.TRIBAL_SETS = SETS; G.TRIBAL_SET = SETS[0] || null;
  G.tribalSetNear = (x, y) => SETS.slice().sort((a, b) => Math.hypot(a.c.x - x, a.c.y - y) - Math.hypot(b.c.x - x, b.c.y - y))[0] || null;
  /* set how many stumps stand at one of the sets, here and in every room of the island already worked out */
  G.tribalSeats = (i, n) => {
    const S = SETS[i]; if (!S) return; const ch = S.setSeats(n); if (!ch.length) return;
    Object.keys(G.maps || {}).forEach(id => { const m = G.maps[id], w = m && m.world; if (!w) return;
      ch.forEach(q => { const row = m.t[q.y - w.y0]; if (!row || row[q.x - w.x0] == null) return; const was = row[q.x - w.x0]; if (typeof was === 'string' && was.indexOf('+') >= 0) return; row[q.x - w.x0] = q.t; }); });
  };
  try { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || 'null'); if (c && Array.isArray(c.tribalSeats)) c.tribalSeats.forEach((n, i) => { if (n) SETS[i] && SETS[i].setSeats(n); }); } catch (e) { /* fine: every stump stands */ }
  G.tribalTileAt = (x, y) => { for (let i = 0; i < SETS.length; i++) { const t = SETS[i].at(x, y); if (t) return t; } return null; };
})();
