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
  function person(n) { return { id: 'p' + (n + 1), name: 'PLAYER ' + (n + 1), real: '', discord: '', look: lookOf(), n, tribe: 0, cpu: false }; }
  /* COMPUTER PLAYERS: DIALS AND STYLES (Tom, 2026-12-07). The brain is needs-and-scores ("Yes, let's go with that"): every job gets a
     score from how much it is needed, and a player's dials tilt the scores. Eight dials ("Yes, those dials would be good to have") and
     three numbers. A STYLE is a set of dials; "a variety of play styles ... a unique play style on every single tribe". The numbers
     are Claude's, to be turned: a dial is 0 (never) to 3 (above all), 1 is ordinary. */
  const DIALS = [['food', 'Food'], ['water', 'Water'], ['fire', 'Fire'], ['build', 'Building'], ['explore', 'Exploring'], ['company', 'Company'], ['rest', 'Rest'], ['tribe', 'Tribe-minded']];
  const NUMBERS = [['lazy', 'Lazy'], ['fickle', 'Fickle'], ['stubborn', 'Stubborn']];
  const STYLES = {
    Provider:      { food: 3, water: 2, fire: 1, build: 1, explore: 1, company: 1, rest: 1, tribe: 2, lazy: 1, fickle: 1, stubborn: 2, efficient: 3 },
    'Fire keeper': { food: 1, water: 1, fire: 3, build: 1, explore: 0, company: 1, rest: 1, tribe: 2, lazy: 1, fickle: 0, stubborn: 3, efficient: 2 },
    Builder:       { food: 1, water: 1, fire: 1, build: 3, explore: 1, company: 0, rest: 1, tribe: 2, lazy: 0, fickle: 1, stubborn: 2, efficient: 3 },
    Explorer:      { food: 1, water: 1, fire: 0, build: 1, explore: 3, company: 1, rest: 0, tribe: 0, lazy: 1, fickle: 3, stubborn: 1, efficient: 1 },
    Talker:        { food: 1, water: 1, fire: 1, build: 0, explore: 1, company: 3, rest: 1, tribe: 1, lazy: 2, fickle: 2, stubborn: 0, efficient: 2 },
    Loafer:        { food: 1, water: 1, fire: 0, build: 0, explore: 0, company: 2, rest: 3, tribe: 0, lazy: 3, fickle: 1, stubborn: 1, efficient: 1 }
  };   // efficient: 1 to 3 (Tom, 2026-12-07: "most efficient, and then slightly less ... and then a little bit less ... So it is always fine"); the styles' numbers are Claude's
  const EFFICIENT = ['efficient', 'Efficiency'];
  /* WHAT A COMPUTER PLAYER VALUES IN THE OTHERS (Tom, 2026-12-07: "some people value building a little more ... or kind of also
     randomize it a little bit"; "you could have a builder who also likes someone who is ... a food person ... just to make sure that you
     don't have a situation where people are just voting for the best version of themselves every time"). Six things a tribemate can
     be seen doing, each valued 0 to 3, rolled at random for each computer player. One time in two, the thing they do most themselves
     is valued one more (Claude's number). At Tribal they vote for whoever does least of what they value. */
  const VALUES = [['food', 'Food'], ['water', 'Water'], ['fire', 'Fire'], ['build', 'Building'], ['explore', 'Exploring'], ['company', 'Company'], ['rest', 'Rest']];
  const MILD = { rest: 1 };                                       // REST COUNTS FOR LITTLE (Tom, 2026-12-07: "Rest is still fairly low on the hierarchy of what's important in the game"; "nobody really cares that much how much other people sleep. That's a little bit nosy. But ... you can appreciate it if someone's getting good rest"): rolled 0 or 1, never more
  const rollLikes = d => { const o = {}; VALUES.forEach(v => { o[v[0]] = Math.floor(Math.random() * ((MILD[v[0]] || 3) + 1)); }); if (d && Math.random() < 0.5) { const top = VALUES.map(v => v[0]).filter(k => !MILD[k]).sort((a, b) => (d[b] || 0) - (d[a] || 0))[0]; o[top] = Math.min(3, o[top] + 1); } if (!VALUES.some(v => o[v[0]] > 0)) o[VALUES[Math.floor(Math.random() * VALUES.length)][0]] = 2; return o; };
  const likesOf = p => { const L = p.likes || (p.likes = rollLikes(dialsOf(p))); VALUES.forEach(v => { if (L[v[0]] == null) L[v[0]] = Math.floor(Math.random() * ((MILD[v[0]] || 3) + 1)); }); return L; };
  /* SCHEDULES (Tom, 2026-12-07: "sleeping schedules and sitting schedules that mirror what human play would be on all spectrums of
     grinder to casual"; three types, "rolled at random for each computer player and changeable"; "make sure that the low, medium,
     and high setting makes sense with the economy and with what a real player would do"). The hours a computer player is in the game,
     by the local clock; off them it logs off (crew.js). Each is shifted by up to 45 minutes so a tribe does not move as one.
     Checked against the food economy (DESIGN.md, 2 December: an ordinary player is about 2 cooked meals a day; the hardest grinder
     about 1.6 times that): a regular is on about 5.5 hours, time for 2 or 3 meals; a grinder about 14.5, 4 or 5 meals, about 1.6
     times; a casual about an hour, one meal, with a lunch visit every other day. All of it is Claude's, to be turned.
     'always' is for the tests: in the game every hour. */
  const SCHEDS = [['grinder', 'Grinder'], ['regular', 'Regular'], ['casual', 'Casual']];
  const HOURS = { grinder: [[7, 12], [13, 18], [19, 23.5]], regular: [[7, 8], [12, 13], [18, 21.5]], casual: [[19.5, 20.5]], lunch: [12.25, 12.75] };
  const rollSched = () => { const r = Math.random(); return r < 1 / 6 ? 'grinder' : r < 4 / 6 ? 'regular' : 'casual'; };   // most people are regular; a few grind
  const schedOf = p => p.sched || 'always';                     // (a season from before schedules: as it was, always on)
  function onlineAt(p, t) {
    const k = schedOf(p); if (k === 'always' || !HOURS[k]) return true;
    const d = new Date(t), h = d.getHours() + d.getMinutes() / 60 - (p.shift || 0) / 60, day = Math.floor((t - d.getTimezoneOffset() * 60000) / 864e5);
    const w = HOURS[k].slice(); if (k === 'casual' && ((day + String(p.name || '').length) % 2 === 0)) w.push(HOURS.lunch);
    return w.some(([a, b]) => (h >= a && h < b) || (h + 24 >= a && h + 24 < b));
  }
  function nextOnline(p, t) { if (onlineAt(p, t)) return t; for (let m = 15; m <= 48 * 60; m += 15) if (onlineAt(p, t + m * 60000)) return t + m * 60000; return t + 864e5; }   // when it is next in the game
  const styled = (p, name) => { p.cpu = true; p.style = name; p.dials = Object.assign({}, STYLES[name]); p.likes = rollLikes(p.dials); p.sched = rollSched(); p.shift = Math.round((Math.random() * 1.5 - 0.75) * 60); return p; };
  const dialsOf = p => p.dials || STYLES[p.style] || STYLES.Provider;   // (an old season's computer players have none of their own: ordinary ones)
  const styleOf = p => { const d = dialsOf(p); let best = null, far = 1e9; Object.keys(STYLES).forEach(k => { const q = STYLES[k], gap = DIALS.reduce((a, x) => a + Math.abs((d[x[0]] || 0) - q[x[0]]), 0); if (gap < far) { far = gap; best = k; } }); return best; };
  const deal = (cast, tribes) => { const per = Math.ceil(cast.length / tribes); cast.forEach((p, i) => { p.tribe = Math.min(tribes - 1, Math.floor(i / per)); }); return cast; };   // in order: the first six are tribe 1, the next six tribe 2
  function fresh() {
    const rules = {}; RULES.forEach(r => { rules[r.id] = r.def; });
    return { v: 2, rules, players: 0, tribes: TRIBES.slice(0, 3).map(t => Object.assign({}, t)), cast: [], begun: false, me: null };   // NOBODY TO START WITH (Tom, 2026-12-07: "I want it to start with nothing and then have a plus button to add these lines")
  }
  function resize(s, players, tribes) {                          // more or fewer players or tribes: keep everyone already typed in
    tribes = Math.max(2, Math.min(4, tribes)); players = Math.max(0, Math.min(tribes * SLOTS, players));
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
  /* FILL A TRIBE WITH COMPUTER PLAYERS (Tom, 2026-12-07: "quickly populate six ... computer players all at once"; it tops a tribe up to
     six: "The topping off plan is correct"). Each gets a style the tribe does not have yet, in an order of the tribe's own. */
  function fill(s, tribe) {
    const order = Object.keys(STYLES).map((k, i) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let made = 0;
    while (true) { const p = add(s, tribe); if (!p) break; const have = s.cast.filter(q => q.tribe === tribe && q.cpu && q !== p).map(q => q.style); styled(p, order.find(k => !have.includes(k)) || order[made % order.length]); made++; }
    return made;
  }
  function drop(s, id) { const i = s.cast.findIndex(p => p.id === id); if (i >= 0) s.cast.splice(i, 1); s.players = s.cast.length; }
  function shuffle(s) {                                          // everyone into a hat, dealt out evenly
    const a = s.cast.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    a.forEach((p, i) => { p.tribe = i % s.tribes.length; }); return s;
  }
  const nextLook = p => p;                                       // (looks are the players' own to change, later: nothing to step through here)
  window.SURVIVOR_SEASON = { EFFICIENT, SCHEDS, HOURS, schedOf, onlineAt, nextOnline, RULES, TRIBES, CAMPS, SLOTS, DIALS, NUMBERS, STYLES, VALUES, rollLikes, likesOf, styled, dialsOf, styleOf, fill, fresh, resize, add, drop, shuffle, nextLook, forSchedule: rules => { const o = {}; RULES.forEach(r => { if (r.sched) o[r.id] = rules[r.id]; }); return o; } };
})();
