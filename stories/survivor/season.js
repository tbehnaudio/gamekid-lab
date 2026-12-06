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
  /* THE DEFAULTS ARE PLAIN, AND THE CAMPS ARE THE SHOW'S (Tom, 2026-12-05: "Rename the tribes by default. Tribe 1, tribe two, tribe
     three, leave the colors as they are"; "The default starting camps for the three tribes need to match what they are in the
     show right now"). Survivor 50's three camps: Tavua's north-east beach (Cila), Tavua's south-east shore (Kalo), and Monuriki
     (Vatu) (Atlas of Wonders, March 2026; SET_RESEARCH.md). A fourth tribe gets Tavua's south beach.
     The camps' names lead with what tells them apart, so two never read the same in a narrow box. */
  const TRIBES = [{ name: 'TRIBE 1', color: 9, camp: 'TAVUA NE CAMP' }, { name: 'TRIBE 2', color: 12, camp: 'TAVUA SE CAMP' }, { name: 'TRIBE 3', color: 7, camp: 'MONURIKI CAMP' }, { name: 'TRIBE 4', color: 11, camp: 'TAVUA SOUTH CAMP' }];
  const CAMPS = [['TAVUA NE CAMP', 'NE Tavua'], ['TAVUA SE CAMP', 'SE Tavua'], ['MONURIKI CAMP', 'Monuriki'], ['TAVUA SOUTH CAMP', 'South Tavua'], ['MONU SW CAMP', 'Monu']];
  const SLOTS = 6;                                               // players to a tribe, at most (Tom, 2026-12-05: "six slots max")
  /* EVERYONE STARTS AS A PLAIN FIGURE WITH A PLAIN NAME (Tom, 2026-12-05: "Make the players have generic names, like player one,
     player two"; "All the players should be starting out as just totally generic skin tone, maple mannequins. The players will
     get to customize them. The only thing ... the players bodies need to look like is their colored shirts and colored
     headbands"). One look for all: maple skin, no hair to speak of (it is the colour of the skin), and a shirt in the tribe's
     colour (cloth 'tribe': data.js, survivorLook, puts the buff's colour there). */
  const MAPLE = 10;                                              // ("maple" was a mishearing: Tom said MEEPLE, the plain wooden figure of a board game. 2026-12-06: "You actually made it look fine")
  const lookOf = () => ({ hair: MAPLE, hairStyle: 'short', skin: MAPLE, cloth: 'tribe' });
  function person(n) { return { id: 'p' + (n + 1), name: 'PLAYER ' + (n + 1), real: '', discord: '', look: lookOf(), n, tribe: 0 }; }
  const deal = (cast, tribes) => { const per = Math.ceil(cast.length / tribes); cast.forEach((p, i) => { p.tribe = Math.min(tribes - 1, Math.floor(i / per)); }); return cast; };   // in order: the first six are tribe 1, the next six tribe 2
  function fresh() {
    const rules = {}; RULES.forEach(r => { rules[r.id] = r.def; });
    return { v: 2, rules, players: 18, tribes: TRIBES.slice(0, 3).map(t => Object.assign({}, t)), cast: deal(Array.from({ length: 18 }, (_, n) => person(n)), 3), begun: false, me: null };
  }
  function resize(s, players, tribes) {                          // more or fewer players or tribes: keep everyone already typed in
    tribes = Math.max(2, Math.min(4, tribes)); players = Math.max(tribes, Math.min(tribes * SLOTS, players));
    while (s.cast.length < players) { let n = 0; while (s.cast.some(p => p.n === n)) n++; const p = person(n); p.tribe = s.cast.length % tribes; s.cast.push(p); }
    s.cast.length = players; s.players = players;
    while (s.tribes.length < tribes) s.tribes.push(Object.assign({}, TRIBES[s.tribes.length]));
    const was = s.tribes.length; s.tribes.length = tribes; if (was !== tribes || s.tribes.some((t, k) => s.cast.filter(p => p.tribe === k).length > SLOTS)) deal(s.cast, tribes);     // a different number of tribes, or one over full: deal everyone out again, evenly
    return s;
  }
  function add(s, tribe) {                                       // one more player, into this tribe, if it has a slot free
    if (s.cast.filter(p => p.tribe === tribe).length >= SLOTS) return null;
    let n = 0; while (s.cast.some(p => p.n === n)) n++; const p = person(n); p.tribe = tribe; s.cast.push(p); s.players = s.cast.length; return p;
  }
  function drop(s, id) { const i = s.cast.findIndex(p => p.id === id); if (i >= 0) s.cast.splice(i, 1); s.players = s.cast.length; }
  function shuffle(s) {                                          // everyone into a hat, dealt out evenly
    const a = s.cast.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    a.forEach((p, i) => { p.tribe = i % s.tribes.length; }); return s;
  }
  const nextLook = p => p;                                       // (looks are the players' own to change, later: nothing to step through here)
  window.SURVIVOR_SEASON = { RULES, TRIBES, CAMPS, SLOTS, fresh, resize, add, drop, shuffle, nextLook, forSchedule: rules => { const o = {}; RULES.forEach(r => { if (r.sched) o[r.id] = rules[r.id]; }); return o; } };
})();
