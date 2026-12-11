/* schedule.js - STORY (Survivor test island). THE SEASON'S SCHEDULE: pure rules, no drawing.

   The host says how long the game runs (real days), how many play, how many reach the end, and which of the
   show's pieces this season uses. build() lays out a whole season from that, paced the way the show paces one,
   and the host then shifts anything by hand (the crew page, crew.js). Players see the same schedule with the
   surprises hidden: forPlayers() (the game's menu, SCHEDULE).

   It is what the host sets and what players read. The host's Control room plays each day from it, one step at a
   time (the order of steps for each kind of event: events.js).

   Where the pattern comes from (the show, both its long and its short seasons; stories/survivor/DESIGN.md, "The
   schedule"). These inform the choices and the defaults. They are not offered as "eras":
   - A ROUND ends in a tribal council and one player leaves. Rounds = players minus those who reach the end.
   - In a round: tree mail, a reward challenge and an immunity challenge (or one challenge for both), time at
     camp, tribal council. Some early rounds send a few players on a journey.
   - About a third of the way to the merge the tribes may swap. The merge comes with about six in ten of the
     cast left, and the jury starts there. An auction, if there is one, comes a round or two after the merge.
   - The end: a final immunity challenge, fire-making at four (if used), final tribal council, the votes read.

   Loaded by survivor.html and survivor_crew.html, and by node for tools/check_survivor_schedule.js. */
(function (root) {
  'use strict';
  /* every kind of event the host can put on a day. see: what players are shown by default.
     'name' = its real name, 'vague' = only that something is on (the words in `vague`), 'no' = nothing at all. */
  const KINDS = [
    { id: 'challenge', name: 'Challenge',                   see: 'name' },   // the basic schedule's one kind of challenge: what it is for is chosen in the event (Tom, 2026-12-04)
    { id: 'mail',     name: 'Tree mail',                    see: 'name' },
    { id: 'reward',   name: 'Reward challenge',             see: 'name' },
    { id: 'immunity', name: 'Immunity challenge',           see: 'name' },
    { id: 'both',     name: 'Reward and immunity challenge', see: 'name' },
    { id: 'journey',  name: 'Journey',                      see: 'vague', vague: 'Tree mail' },
    { id: 'swap',     name: 'Tribe swap',                   see: 'vague', vague: 'Everyone to the beach' },
    { id: 'merge',    name: 'Merge',                        see: 'vague', vague: 'Everyone to the beach' },
    { id: 'auction',  name: 'Auction',                      see: 'vague', vague: 'Everyone to the beach' },
    { id: 'camp',     name: 'Camp time',                    see: 'name' },
    { id: 'tribal',   name: 'Tribal council',               see: 'name' },
    { id: 'finalimm', name: 'Final immunity challenge',     see: 'name' },
    { id: 'fire',     name: 'Fire-making',                  see: 'vague', vague: 'Tribal council' },
    { id: 'finaltc',  name: 'Final tribal council',         see: 'name' },
    { id: 'votes',    name: 'The votes are read',           see: 'name' },
    { id: 'other',    name: 'Something else',               see: 'vague', vague: 'Be at camp' }
  ];
  const kind = id => KINDS.find(k => k.id === id) || KINDS[KINDS.length - 1];
  const DEFAULTS = { days: 26, players: 12, end: 3, start: '', from: '10:00', to: '22:00', challenges: 'both', journeys: true, swap: true, auction: false, fire: true };   // challenges: 'both' one challenge for reward and immunity, 'separate' one of each, 'immunity' immunity only
  const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || a));
  const mins = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : 600; };
  const clock = m => { m = Math.max(0, Math.min(23 * 60 + 55, Math.round(m / 5) * 5)); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  /* the shape of a season: how many rounds, where the swap, the merge, the journeys and the auction fall */
  function shape(set) {
    const players = clamp(set.players, 4, 24), end = clamp(set.end, 2, 3), rounds = players - end;
    const fire = !!set.fire && players >= 6;                     // at four, the last one out is decided by fire, not a vote
    const merged = !!set.merged;                                 // rebuilding part-way through: the merge may be behind us
    const mergeLeft = set.mergeLeft || Math.max(end + 2, Math.min(players - 2, Math.round(players * 0.62)));      // how many are left at the merge
    const mergeRound = merged ? 0 : Math.max(1, players - mergeLeft + 1);     // the first round played as one tribe (0: already one tribe)
    const swapRound = (set.swap && !set.swapped && mergeRound >= 5) ? Math.max(2, Math.round((mergeRound - 1) / 3) + 1) : 0;
    const journeys = set.journeys ? (merged ? [2] : [1, 2, 4, mergeRound + 1]).filter((r, i, a) => r < rounds && r !== swapRound && r !== mergeRound && a.indexOf(r) === i).slice(0, rounds >= 12 ? 4 : rounds >= 8 ? 3 : rounds >= 5 ? 2 : 1) : [];
    const auctionRound = (set.auction && !set.auctioned && mergeRound + 1 < rounds) ? mergeRound + 1 : 0;
    return { players, end, rounds, fire, mergeLeft, mergeRound, swapRound, journeys, auctionRound };
  }

  /* lay out the whole season. Returns { set, shape, days: [{ n, events: [{ id, t, kind, title, see, round }] }] } */
  function build(input) {
    const set = Object.assign({}, DEFAULTS, input || {});
    set.days = clamp(set.days, 1, 39);
    const sh = shape(set); set.players = sh.players; set.end = sh.end;
    const from = mins(set.from), to = Math.max(from + 120, mins(set.to)), span = to - from;
    const days = []; for (let d = 0; d < set.days; d++) days.push({ n: d + 1, events: [] });
    /* which day each round is played on: spread evenly, and the last round is always on the last day */
    const R = sh.rounds, D = set.days, perDay = days.map(() => []);
    if (D <= R) for (let r = 1; r <= R; r++) perDay[Math.floor((r - 1) * D / R)].push(r);
    else for (let r = 1; r <= R; r++) perDay[R === 1 ? D - 1 : Math.round((r - 1) * (D - 1) / (R - 1))].push(r);   // more days than rounds: the rounds spread out, with quiet days between
    let seq = 0; const ev = (day, t, k, round, title) => { const K = kind(k); day.events.push({ id: 'e' + (++seq), t: clock(t), kind: k, title: title || K.name, see: K.see, round: round || 0 }); };
    /* DAYS ONLY (Tom, 2026-12-05: "I understand the number of days, but why is it filling in all that other stuff"; "The way
       that you have a tribal council every day is actually stupid"). A season is a number of days and nothing else is laid
       out: the host runs each challenge and each Tribal from Events when he chooses. This is the default now. The two
       timetables below are kept but nothing asks for them: set.events === true gives the basic one, set.basic === false
       the old fuller one. */
    if (set.events !== true && set.basic !== false) return { set, shape: sh, days, edited: false };
    /* THE BASIC SCHEDULE (Tom, 2026-12-04: "the schedule should be relegated to being extremely basic"; what it keeps: "the
       days and the times of each Challenge and Tribal, which is what players see. It no longer says what kind of challenge").
       One Challenge and one Tribal council a round, and the final tribal council on the last day. Whether a challenge is for
       reward, immunity or both, its game and its prizes are picked in the Challenge event when it is run. Tree mail, camp
       time, a swap, the merge, a journey and an auction are things the host does from Events, not lines on a timetable.
       This is the default. set.basic === false lays out the old, fuller timetable (kept below; nothing asks for it now). */
    if (set.basic !== false) {
      perDay.forEach((list, d) => { const day = days[d]; if (!list.length) return; const slot = span / list.length;
        list.forEach((r, i) => { const a = from + slot * i, at = f => a + slot * f, last = r === R;
          ev(day, at(last ? 0.1 : 0.2), 'challenge', r); ev(day, at(last ? 0.4 : 0.8), 'tribal', r); if (last) ev(day, at(0.75), 'finaltc', r); });
        day.events.sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : 0); });
      return { set, shape: sh, days, edited: false };
    }
    perDay.forEach((list, d) => {
      const day = days[d];
      if (!list.length) { ev(day, from + span * 0.15, 'mail'); ev(day, from + span * 0.3, 'reward'); ev(day, from + span * 0.5, 'camp', 0, 'Camp time: gather, build, look around'); return; }
      const slot = span / list.length;
      list.forEach((r, i) => {
        const a = from + slot * i, last = r === R, left = sh.players - r + 1;                 // how many are playing as this round starts
        const at = f => a + slot * f;
        if (last) {                                               // the end: one more to go out, then the final tribal council
          ev(day, at(0.0), 'mail', r);
          ev(day, at(0.12), 'finalimm', r);
          if (sh.fire) ev(day, at(0.4), 'fire', r); else ev(day, at(0.4), 'tribal', r);
          ev(day, at(0.62), 'finaltc', r);
          ev(day, at(0.88), 'votes', r);
          return;
        }
        if (r === sh.swapRound) ev(day, at(0.0), 'swap', r);
        else if (r === sh.mergeRound) ev(day, at(0.0), 'merge', r, 'Merge: one tribe, and the jury starts');
        else ev(day, at(0.0), 'mail', r);
        const solo = !sh.mergeRound || r >= sh.mergeRound;
        if (r === sh.auctionRound) { ev(day, at(0.15), 'auction', r); ev(day, at(0.42), 'immunity', r, 'Immunity challenge (one player safe)'); }
        else if (set.challenges === 'immunity') ev(day, at(0.18), 'immunity', r, solo ? 'Immunity challenge (one player safe)' : 'Immunity challenge (tribes)');
        else if (set.challenges !== 'separate' || slot < 150) ev(day, at(0.18), 'both', r, solo ? 'Reward and immunity challenge (one player safe)' : 'Reward and immunity challenge (tribes)');
        else { ev(day, at(0.12), 'reward', r); ev(day, at(0.42), 'immunity', r, solo ? 'Immunity challenge (one player safe)' : 'Immunity challenge (tribes)'); }
        if (sh.journeys.includes(r)) ev(day, at(0.56), 'journey', r);
        if (slot >= 150) ev(day, at(0.66), 'camp', r);
        ev(day, at(0.82), 'tribal', r, 'Tribal council (' + left + ' left, one goes)');
      });
      day.events.sort((p, q) => p.t < q.t ? -1 : p.t > q.t ? 1 : 0);
    });
    return { set, shape: sh, days, edited: false };
  }

  /* CHANGES ON THE FLY. Somebody drops out, or the plan changes part-way: keep every day before day `from` exactly
     as it is, and lay out the rest again for the players who are left now. The merge stays where it was set (in
     players left); a swap or an auction that has already happened is not planned twice. */
  function rebuildFrom(s, from, left) {
    from = clamp(from, 1, s.set.days); left = clamp(left, s.set.end + 1, 24);
    const before = s.days.filter(d => d.n < from), past = [].concat.apply([], before.map(d => d.events.map(e => e.kind)));
    const rest = build(Object.assign({}, s.set, { days: s.set.days - from + 1, players: left, mergeLeft: s.shape.mergeLeft, merged: past.includes('merge'), swapped: past.includes('swap'), auctioned: past.includes('auction') }));
    rest.days.forEach(d => { d.n += from - 1; d.events.forEach(e => { e.id = 'r' + from + e.id; }); });
    return { set: s.set, shape: Object.assign({}, s.shape, { now: left, from }), days: before.concat(rest.days), edited: true };
  }

  /* one line that sums the season up, and a warning when the pace is hard on people */
  function sum(s) {
    const sh = s.shape, D = s.set.days, n = s.days.reduce((k, d) => k + d.events.filter(e => e.kind === 'tribal' || e.kind === 'fire').length, 0), perDay = Math.max(1, ...s.days.map(d => d.events.filter(e => e.kind === 'tribal' || e.kind === 'fire').length)), span = Math.max(120, mins(s.set.to) - mins(s.set.from));
    const lines = [n + (n === 1 ? ' vote-out' : ' vote-outs') + ' over ' + D + (D === 1 ? ' day' : ' days'),
      'merge at ' + sh.mergeLeft, 'jury of ' + Math.max(0, sh.mergeLeft - sh.end), 'final ' + sh.end];
    let warn = '';
    if (perDay > 1) { const m = Math.round(span / perDay); if (m < 75) warn = 'Fast: about ' + m + ' minutes a round on the busiest day. Add days, cut players, or lengthen the hours.'; }
    return { text: lines.join(' · '), warn };
  }

  /* the date of a day of the season, if the host gave a start date ('2026-12-04'). Local time, no clock. */
  function dateOf(s, n) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((s.set && s.set.start) || ''); if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3] + n - 1);
  }
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayName(s, n) { const d = dateOf(s, n); return 'Day ' + n + (d ? ' · ' + WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()] : ''); }
  const time12 = t => { const m = mins(t), h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? 'am' : 'pm'); };

  /* what a player is shown: the same days and times, the surprises hidden. Each event: { t, text } or left out. */
  function forPlayers(s) {
    if (!s || !Array.isArray(s.days)) return [];
    return s.days.map(day => ({
      n: day.n, name: dayName(s, day.n),
      events: day.events.map(e => {
        const K = kind(e.kind), see = e.see || K.see;
        if (see === 'no') return null;
        const text = see === 'name' ? (e.title || K.name).replace(/\s*\(.*\)\s*$/, '').replace(/:.*$/, '') : (K.vague || 'Be at camp');   // never the numbers or the notes in brackets
        return { t: e.t, text };
      }).filter(Boolean).filter((e, i, a) => !i || e.t !== a[i - 1].t || e.text !== a[i - 1].text)
    }));
  }

  /* THE ISLAND CLOCK (Tom, 2026-12-03: "One clock, day and night for everyone"; "let's go seven and five": 7 hours of day and 5 of
     night in each 12-hour cycle; "we should be able to shorten the day and night cycle no matter what"; "it shouldn't matter if
     whether it's manual done by the host or if the host sets it to a clock. The scoring should just adapt"). A game day is still a
     real day: the cycles are light and dark inside it. Kept with the season (season.clock): the hours of each, and the moment a
     day began. The host can change the hours, or turn it to day or night now, which starts the cycle again from there.
     dark: 0 in full day, 1 in full night, smooth between (Tom: "All transitions smooth, never a snap"): the fade is ISLAND.fade minutes, at the end of each part,
     or a tenth of the shorter part when the cycle is short (Claude's numbers). dusk: 0 to 1 through the evening fade, for its warm
     tint. Pure: the host's page and the game read the same answer from the same season. */
  const CATALOG = root.SURVIVOR_CATALOG || (typeof require !== 'undefined' ? require('./catalog.js') : null);
  const ISLAND = CATALOG.TUNE.clock;                             // (catalog.js, TUNE.clock)
  function island(season, now) {
    const C = Object.assign({}, ISLAND, (season && season.clock) || {}), H = 3600000, t0 = C.start != null ? C.start : ((season && season.begunAt) || 0), t1 = now == null ? Date.now() : now, t = C.hold != null && t1 > C.hold ? C.hold : t1;   // (held at dusk while Tribal runs)
    const dayMs = Math.max(0.25, C.day) * H, nightMs = Math.max(0.25, C.night) * H, cyc = dayMs + nightMs, f = Math.min(C.fade * 60000, Math.min(dayMs, nightMs) / 10);
    const into = (((t - t0) % cyc) + cyc) % cyc, night = into >= dayMs;
    let dark, dusk = 0;
    if (!night) { const left = dayMs - into; dark = left < f ? 1 - left / f : 0; dusk = dark; }   // dusk: the last minutes of the day fade to dark, warm first
    else { const left = cyc - into; dark = left < f ? left / f : 1; }                       // dawn: the last minutes of the night fade to light, so a day begins in full light
    dark = dark * dark * (3 - 2 * dark);                         // eased
    if (C.blend && t1 >= C.blend.t && t1 - C.blend.t < BLEND) { const k = (t1 - C.blend.t) / BLEND; dark = C.blend.from + (dark - C.blend.from) * k; }   // a reset of the clock fades in
    const next = night ? cyc - into : dayMs - into;
    return { night, dark, dusk, day: C.day, nightHours: C.night, start: t0, next };   // next: ms until it turns
  }
  /* turn it to day or night now: the cycle starts again from this moment */
  function islandTurn(season, to, now) { const C = season.clock || (season.clock = {}), t = now == null ? Date.now() : now, d = (C.day != null ? C.day : ISLAND.day) * 3600000; delete C.hold; C.start = to === 'night' ? t - d : t; return C; }
  /* how much of the time from a to b was night, in hours: what sleep is paid on ("the night itself is the cap") */
  const C0hold = season => season && season.clock && season.clock.hold != null ? season.clock.hold : null;   // while held at dusk no night is counted
  function islandNight(season, a, b) {
    if (C0hold(season) != null) b = Math.min(b, C0hold(season)); if (!(b > a)) return 0; const C = Object.assign({}, ISLAND, (season && season.clock) || {}), H = 3600000, t0 = C.start != null ? C.start : ((season && season.begunAt) || 0);
    const dayMs = Math.max(0.25, C.day) * H, cyc = dayMs + Math.max(0.25, C.night) * H; let k = Math.floor((a - t0) / cyc), sum = 0;
    for (; t0 + k * cyc < b; k++) { const n0 = t0 + k * cyc + dayMs, n1 = t0 + (k + 1) * cyc; sum += Math.max(0, Math.min(b, n1) - Math.max(a, n0)); }
    return sum / H;
  }
  /* the moment the island's present day began (the last dawn): a trail torch lit before it has burnt out (Tom, 2026-12-10) */
  function islandDawn(season, now, back) {   // back: how many dawns back (1, the last; 2, the one before it)
    const C = Object.assign({}, ISLAND, (season && season.clock) || {}), H = 3600000, t0 = C.start != null ? C.start : ((season && season.begunAt) || 0), t = now == null ? Date.now() : now;
    const cyc = (Math.max(0.25, C.day) + Math.max(0.25, C.night)) * H, t2 = C.hold != null && t > C.hold ? C.hold : t; return t0 + (Math.floor((t2 - t0) / cyc) - Math.max(0, (back || 1) - 1)) * cyc;
  }
  /* THE WALK TO TRIBAL (Tom, 2026-12-10): the clock is set so the evening fade begins now and night falls as it ends; the change itself
     fades in over BLEND ms from how dark it was (never a snap) */
  const BLEND = 60000;
  function islandDusk(season, now) {
    const t = now == null ? Date.now() : now, was = island(season, t).dark, C = season.clock || (season.clock = {}), H = 3600000;
    const day = (C.day != null ? C.day : ISLAND.day) * H, night = (C.night != null ? C.night : ISLAND.night) * H, f = Math.min((C.fade != null ? C.fade : ISLAND.fade) * 60000, Math.min(day, night) / 10);
    C.start = t - (day - f); C.blend = { from: was, t }; C.hold = t + f / 3; return C;   // HELD AT DUSK a third of the way into the fade, for as long as Tribal runs (Tom, 2026-12-11, 01:17)
  }
  /* RELEASED FROM TRIBAL, NIGHT FALLS for the whole island (Tom, 2026-12-11, 01:17 to 01:18: "the nighttime should happen ... only when the host
     releases everyone from tribal"; "when the other team sees it turn to night, that's when they can know tribal's over"). Faded in. */
  function islandNightfall(season, now) {
    const t = now == null ? Date.now() : now, C = season.clock || (season.clock = {}); if (C.hold == null) return C; const was = island(season, t).dark, day = (C.day != null ? C.day : ISLAND.day) * 3600000;
    delete C.hold; C.start = t - day; C.blend = { from: was, t }; return C;
  }
  const api = { islandNightfall, islandDusk, islandDawn, KINDS, DEFAULTS, kind, shape, build, rebuildFrom, sum, dayName, dateOf, time12, clock, mins, forPlayers, ISLAND, island, islandTurn, islandNight };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SURVIVOR_SCHEDULE = api;
})(typeof window !== 'undefined' ? window : globalThis);
