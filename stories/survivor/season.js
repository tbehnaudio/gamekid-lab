/* season.js - STORY (Survivor). Setting up a season: the few rules a host chooses, the tribes, and a sample cast.
   Pure lists and small helpers, no screen: the host page (crew.js) draws them. Nothing here talks to a server;
   there is none yet. A season the host begins is kept on this device (crew.js), as a simulation.

   THE RULES LIST is the one place the host's rule choices are defined. It is short on purpose (Tom, 2026-12-01):
   only the most common choices. The full rulebook is in DESIGN.md. To add a rule, add one line here; the screen
   lays itself out from this list.
     id      the name it is saved under
     name    what the host reads
     def     the starting choice: true or false for a switch, or one of the options
     options (only for a choice) [[value, words], ...]
     sched   true if the schedule builder (schedule.js) lays the season out differently because of it

   Colors are numbers from the 16 in src/palette.js (G.C): 9 ruby, 12 sapphire, 7 butter, 11 emerald. */
(function () {
  'use strict';
  const RULES = [
    { id: 'idols', name: 'Hidden immunity idols', def: true },
    { id: 'advantages', name: 'Advantages', def: true },
    { id: 'shot', name: 'Shot in the Dark', def: true },
    { id: 'swap', name: 'Tribe swap', def: true, sched: true },
    { id: 'journeys', name: 'Journeys', def: true, sched: true },
    { id: 'auction', name: 'Auction', def: false, sched: true },
    { id: 'fire', name: 'Fire-making at the final four', def: true, sched: true },
    { id: 'end', name: 'How many reach the end', def: 3, options: [[2, '2'], [3, '3']], sched: true }
  ];
  /* tribes: a name, a buff color, and the camp beach on the real set it lives on (the names of the boat landings in set_chart.js) */
  const TRIBES = [{ name: 'NIU', color: 9, camp: 'TAVUA NE CAMP' }, { name: 'VONU', color: 12, camp: 'TAVUA SE CAMP' }, { name: 'SAQA', color: 7, camp: 'TAVUA SOUTH CAMP' }, { name: 'DRAU', color: 11, camp: 'MONURIKI CAMP' }];
  const CAMPS = [['TAVUA NE CAMP', 'Tavua, north-east beach'], ['TAVUA SE CAMP', 'Tavua, south-east beach'], ['TAVUA SOUTH CAMP', 'Tavua, south beach'], ['MONURIKI CAMP', 'Monuriki'], ['MONU SW CAMP', 'Monu']];
  /* a sample cast, so the screens are never empty. Made-up people. The host types over any of it. */
  const SAMPLE = ['Maya O.', 'Dev R.', 'Lu T.', 'Kai M.', 'Noa B.', 'Ivy S.', 'Sam K.', 'Zoe L.', 'Rex D.', 'Ana P.', 'Ben W.', 'Tess H.', 'Omar F.', 'June C.', 'Cole N.', 'Ria G.', 'Finn A.', 'Wren J.', 'Gus E.', 'Mia V.', 'Ty Q.', 'Lena Z.', 'Roy I.', 'Pip U.'];
  const HAIR = [15, 3, 10, 7, 4, 1], STYLE = ['short', 'long', 'bun'], SKIN = [8, 10, 15], CLOTH = [5, 6, 4, 13, 2, 0, 14];
  const lookOf = n => ({ hair: HAIR[n % HAIR.length], hairStyle: STYLE[(n * 7 + 1) % STYLE.length], skin: SKIN[(n * 5) % SKIN.length], cloth: CLOTH[(n * 3) % CLOTH.length] });
  function person(n) { const real = SAMPLE[n % SAMPLE.length], first = real.split(' ')[0]; return { id: 'p' + (n + 1), name: first.toUpperCase(), real, discord: real.toLowerCase().replace(/[^a-z]+/g, '_').replace(/_$/, ''), look: lookOf(n), n, tribe: 0 }; }
  const deal = (cast, tribes) => { cast.forEach((p, i) => { p.tribe = i % tribes; }); return cast; };
  function fresh() {
    const rules = {}; RULES.forEach(r => { rules[r.id] = r.def; });
    return { rules, players: 18, tribes: TRIBES.slice(0, 3).map(t => Object.assign({}, t)), cast: deal(Array.from({ length: 18 }, (_, n) => person(n)), 3), begun: false, me: null };
  }
  function resize(s, players, tribes) {                          // more or fewer players or tribes: keep everyone already typed in
    players = Math.max(6, Math.min(24, players)); tribes = Math.max(2, Math.min(4, tribes));
    while (s.cast.length < players) { let n = 0; while (s.cast.some(p => p.n === n)) n++; const p = person(n); p.tribe = s.cast.length % tribes; s.cast.push(p); }
    s.cast.length = players; s.players = players;
    while (s.tribes.length < tribes) s.tribes.push(Object.assign({}, TRIBES[s.tribes.length]));
    const was = s.tribes.length; s.tribes.length = tribes; if (was !== tribes) deal(s.cast, tribes);     // a different number of tribes: deal everyone out again, evenly
    return s;
  }
  function shuffle(s) {                                          // everyone into a hat, dealt out evenly
    const a = s.cast.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    a.forEach((p, i) => { p.tribe = i % s.tribes.length; }); return s;
  }
  const nextLook = p => { p.n = (p.n + 1) % 126; p.look = lookOf(p.n); };
  window.SURVIVOR_SEASON = { RULES, TRIBES, CAMPS, fresh, resize, shuffle, nextLook, forSchedule: rules => { const o = {}; RULES.forEach(r => { if (r.sched) o[r.id] = rules[r.id]; }); return o; } };
})();
