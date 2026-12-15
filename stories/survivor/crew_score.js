/* THE SCORE (split out of crew.js, 2026-12-10: one subject, one file). Where camp points come from and how they are
   counted: what is earning now (scoreSources), sleep and sitting (sleepTick), and the beat that notes each point as it
   lands (scoreTick). Rules only: the Score screen itself is drawn by crew.js (renderScore). Numbers: catalog.js.
   Loaded BEFORE crew.js, which takes what it needs from window.SURVIVOR_SCORE. */
(function () {
  'use strict';
  /* what this file reads from crew.js: each a getter, read when it is used, never changed from here */
  const HOST = {}; ["G","TAB","isCamp","crew","SEA","people","botsMode","isBot","stepOfV","botBelly","GK","dayKey","lvlOfW","botThirst","onLeave","GRACE","lastAlive","tripOf","cap","SCH","quiet","holdsOf","lastAct"].forEach(n => Object.defineProperty(HOST, n, { get: () => window.SURVIVOR_HOST[n] }));
  /* THE SCORE (Tom, 2026-12-03: "i want the host to be able to see the score break down as it goes for each category and
     where each point comes form as it comes. and a running total ... for each tribe side by side"). One column a tribe:
     its running total, then each category with its points so far and what it is earning an hour now. Under them, the feed:
     every whole point as it lands, and every change in what something earns, newest first.
     Where points come from today: FOOD is each real player's food score (from the game, his belly); FIRE is each fire's
     score, and a fire belongs to the tribe whose camp it is in (the nearest camp, within 40 tiles). CAMP is the points ladder
     for what stands built in the tribe's camp (2026-12-07). SLEEP is decided but not built, so it shows as such. */
  const FEED_KEY = 'survivor-score-feed-v1', CATS3 = [['food', '🍞', 'Food'], ['water', '💧', 'Water'], ['fire', '🔥', 'Fire'], ['camp', '🛖', 'Camp'], ['sleep', '🛌', 'Sleep'], ['doer', '💪', 'Doer']];
  const scoreBox = {};                                           // what the score remembers between beats: the feed, what was last seen, whether it has begun
  scoreBox.feed = (() => { try { return JSON.parse(localStorage.getItem(FEED_KEY)) || []; } catch (e) { return []; } })(); scoreBox.seen = {}; scoreBox.seeded = false;
  function fireTribe(c) {                                        // the tribe whose camp this fire is in, if any
    const S = HOST.crew.season; if (!S || !S.tribes || c.map !== 'world') return null; let best = null, bd = 41;
    S.tribes.forEach(tr => { const b = HOST.G.islandBeach && HOST.G.islandBeach(tr.camp); if (!b) return; const d = Math.max(Math.abs(b.x - c.x), Math.abs(b.y - c.y)); if (d < bd) { bd = d; best = tr; } });
    return best;
  }
  /* what each tribe's fires have paid: one ledger a tribe (season.firePaid), brought up to now by adding, stretch by stretch, the points of
     whichever of its fires stood highest. A season from before this rule starts its ledger at what its fires had earned, so no total drops. */
  const RAINCAT = window.SURVIVOR_CATALOG.rain;
  /* A TRIBE IS ITS COLOUR (Tom, 2026-12-12: "that fixed tag or that fixed name could be the color. Kind of like how a board game works").
     What a tribe has earned is kept under its colour, not its name: rename it any time and its fire, its camp and its splits carry on.
     Colours lock once the season begins (crew.js). A split from before this is read by its colours too (norm). */
  const TK = tr => tr ? 'c' + tr.color : '';
  const norm = snap => { if (!snap || !snap.tribes || snap.normed) return snap; const T = {}, re = {}; Object.keys(snap.tribes).forEach(n => { const o = snap.tribes[n], k = /^c\d+$/.test(n) ? n : (o.color != null ? 'c' + o.color : n); T[k] = Object.assign({ name: o.name || n }, o); re[n] = k; });
    Object.keys(snap.players || {}).forEach(w => { const p = snap.players[w]; if (p && re[p.tribe]) p.tribe = re[p.tribe]; }); snap.tribes = T; snap.normed = true; return snap; };
  function firePaid(now) {
    const S = HOST.crew.season, SF = HOST.G && HOST.G.survivorFire, FR = HOST.TAB('FIRE'), H = 3600000; if (!S || !SF) return {};
    const L = S.firePaid = S.firePaid || {}, by = {};
    HOST.crew.things.forEach(c => { if (!HOST.isCamp(c.kind) || c.map !== 'world') return; const tr = fireTribe(c); if (tr) (by[TK(tr)] = by[TK(tr)] || []).push(c); });
    ((S && S.tribes) || []).forEach(tr => { if (L[tr.name] && !L[TK(tr)]) { L[TK(tr)] = L[tr.name]; delete L[tr.name]; } });   // (a ledger kept by name before: by colour now)
    const untilAt = (c, t) => (c.since != null && t < c.since) ? (c.until0 || 0) : (c.until || 0);
    const lvl = (c, t) => { const h = (untilAt(c, t) - t) / H; return h <= 0 ? 0 : h > FR.hours * 2 / 3 ? 3 : h > FR.hours / 3 ? 2 : 1; };
    Object.keys(by).forEach(n => { const fs = by[n]; if (!L[n]) { L[n] = { v: fs.reduce((a, c) => a + SF.score(c, now), 0), t: now }; return; }
      const q = L[n]; if (now <= q.t) return; const cuts = [q.t, now];
      fs.forEach(c => { if (c.since > q.t && c.since < now) cuts.push(c.since); [c.until || 0, c.until0 || 0].forEach(u => [0, 1, 2].forEach(k => { const t = u - k * FR.hours * H / 3; if (t > q.t && t < now) cuts.push(t); })); });
      ((HOST.crew.weather && HOST.crew.weather.rain) || []).concat((HOST.crew.weather && HOST.crew.weather.storm) || []).forEach(s => [s[0], s[1]].forEach(t => { if (t > q.t && t < now) cuts.push(t); }));   // where rain started or stopped: in rain a fire pays no higher than FR.rain
      { let t = q.t; for (let k = 0; k < 400 && t < now; k++) { const I = HOST.SCH && HOST.SCH.island(S, t); if (!I || !(I.next > t)) break; t = I.next; if (t < now) cuts.push(t); } }   // dawn and dusk: rest mode's proper place changes there
      cuts.sort((a, b) => a - b); for (let i = 1; i < cuts.length; i++) { const mid = (cuts[i - 1] + cuts[i]) / 2, top = Math.min(Math.max(0, ...fs.map(c => lvl(c, mid))), [3, FR.rain, FR.storm][RAINCAT.level(HOST.crew.weather, mid)]); q.v += (FR.pts[top] || 0) * restOf(n, mid) * (cuts[i] - cuts[i - 1]) / H; }
      q.t = now; });
    return L;
  }
  function scoreSources() {                                      // every thing earning points now: { key, tribe, cat, what, v (so far), rate (an hour) }
    const out = [], now = Date.now(), SF = HOST.G.survivorFire, FR = HOST.TAB('FIRE');
    /* ONE FIRE PAYS A TRIBE (Tom, 2026-12-08, by voice: "it doesn't matter how many fires you put down, you only get points for one"; paying
       every lit fire "is a way of farming. We put controls like that in so that people can't farm"; "one fire be the fire that they keep as
       like their peak fire, and then the other ones could be ... their other little fires for whatever else they want"). The one at the
       highest level pays, moment by moment (firePaid). A fire away from any camp pays nobody, as before. */
    const paid = firePaid(now), seen = {};
    HOST.crew.things.forEach(c => { if (!HOST.isCamp(c.kind)) return; const lvl = SF ? SF.level(c, now) : 0, tr = fireTribe(c);
      if (!tr) { const X = window.SURVIVOR_HOST.exileNow && window.SURVIVOR_HOST.exileNow(), b = X && X.box;
        /* A FIRE ON EXILE PAYS WHOEVER IS EXILED THERE (Tom, 2026-12-15, 04:51: "they would get points from their own fire"), as their own points
           (doer); nothing from their tribe's camp while away */
        if (b && X.who.length && c.map === 'world' && c.x >= b[0] - 4 && c.x <= b[2] + 4 && c.y >= b[1] - 4 && c.y <= b[3] + 4) { X.who.forEach(p => out.push({ key: 'exfire:' + p.who, tribe: p.tribe || null, cat: 'doer', what: p.who + ': Exile fire', v: SF ? SF.score(c, now) : (c.score || 0), rate: FR.pts[lvl] || 0, lvl })); return; }
        out.push({ key: 'fire:' + c.id, tribe: null, cat: 'fire', what: 'Fire away from camp fire', v: SF ? SF.score(c, now) : (c.score || 0), rate: FR.pts[lvl] || 0, lvl }); return; }
      const sh = restOf(TK(tr), now), q = seen[TK(tr)]; if (q) { if (lvl > q.lvl) { q.lvl = lvl; q.rate = (FR.pts[lvl] || 0) * sh; } q.fires++; return; }
      out.push(seen[TK(tr)] = { key: 'fire:' + TK(tr), tribe: tr, cat: 'fire', what: HOST.cap((HOST.SEA.CAMPS.find(k => k[0] === tr.camp) || [0, 'camp'])[1]) + ' fire', v: (paid[TK(tr)] || { v: 0 }).v, rate: (FR.pts[lvl] || 0) * sh, lvl, fires: 1 }); });
    HOST.people.forEach(p => { if (!p.real || p.fed == null) return; out.push({ key: 'food:' + p.who, tribe: p.tribe || null, cat: 'food', what: p.who, v: p.fed || 0, rate: p.belly || 0 }); });
    HOST.people.forEach(p => { if (!(p.real || HOST.isBot(p)) || !p.cast || !p.cast.sleep) return; const night = HOST.SCH && HOST.SCH.island(HOST.crew.season, now).night; out.push({ key: 'sleep:' + p.who, tribe: p.tribe || null, cat: 'sleep', what: p.who, v: p.cast.sleep.v || 0, rate: night && asleep(p) && (roofed(p) || !RAINCAT.at(HOST.crew.weather, now)) ? sleepRate(p) : 0 }); if (p.cast.sit) out.push({ key: 'sit:' + p.who, tribe: p.tribe || null, cat: 'sleep', what: p.who + ' in a chair', v: p.cast.sit.v || 0, rate: !night && sitting(p) && !RAINCAT.at(HOST.crew.weather, now) ? SLEEP.chair / HOST.GK() : 0 }); });   // sleep: what they have slept, and the rate while they sleep now
    HOST.people.forEach(p => { if (!p.real || p.drank == null) return; out.push({ key: 'water:' + p.who, tribe: p.tribe || null, cat: 'water', what: p.who, v: p.drank || 0, rate: ((HOST.TAB('THIRST')).pts[p.thirst || 0]) || 0 }); });   // thirst pays a little, by its level (Tom, 2026-12-04)
    /* DOER POINTS (Tom, 2026-12-10, 08:47: "if they catch the fish and they build something ... they did the work, but the tribe gets the points.
       So actually, a doer bonus may be the way"; low to start). Each player's own jobs, counted by their game (a computer player's by the host's
       page), paid at TUNE.doer: a fish caught, a stick on the fire, a piece into a build. Flat points, no rate. */
    { const DO = window.SURVIVOR_CATALOG.TUNE.doer; HOST.people.forEach(p => { if (!(p.real || HOST.isBot(p)) || !p.cast || !p.cast.doer) return; const d = p.cast.doer, v = (d.fish || 0) * DO.fish + (d.wood || 0) * DO.wood + (d.build || 0) * DO.build + (d.torch || 0) * (DO.torch || 0) + (d.snail || 0) * (DO.snail || 0) + (d.crab || 0) * (DO.crab || 0); if (v > 0) out.push({ key: 'doer:' + p.who, tribe: p.tribe || null, cat: 'doer', what: p.who, v, rate: 0 }); }); }
    /* CAMP: WHAT A TRIBE HAS BUILT (Tom, 2026-12-07: the points ladder, data.js BUILDS.pts). One of each kind standing inside the
       tribe's own camp counts, at its rung; more of a kind adds nothing. Flat points, not a rate: they are in the total for as
       long as the thing stands there. A trail torch counts planted, lit or not, not in somebody's hands. */
    { const BL = HOST.TAB('BUILDS'), CR = window.SURVIVOR_CATALOG.CRAFTS, S = HOST.crew.season, campOf = tr => { const b = HOST.G.islandBeach && HOST.G.islandBeach(tr.camp); return b && HOST.G.survivorCampOf ? HOST.G.survivorCampOf(b.x, b.y) : null; };
      ((S && S.tribes) || []).forEach(tr => { const camp = campOf(tr); if (!camp) return; const here = o => o.map === 'world' && HOST.G.survivorCampOf(o.x, o.y) === camp, got = {};
        /* ONLY WHAT PLAYERS BUILD SCORES (Tom, 2026-12-10, 18:15: "A camp point would only come from something that you build, not a host
           gift"). A thing the host placed (gift) or a tribe started with (start) never counts; a woven basket counts only if a player wove it (by). */
        HOST.crew.things.forEach(c => { if (c.gift || c.start != null || !here(c)) return; if (BL[c.kind] && BL[c.kind].pts) got[c.kind] = 1; else if (CR[c.kind] && CR[c.kind].pts && c.by) got[c.kind] = 1; if (c.walls && BL.walls) got.walls = 1;   /* the hut's walls are a mark on its platform, not a thing of their own */ });
        (HOST.crew.ground || []).forEach(g => { if ((g.item === 'ttorch' || g.item === 'ttorch_l') && here(g)) got.ttorch = 1; });
        Object.keys(got).forEach(k => out.push({ key: 'camp:' + TK(tr) + ':' + k, tribe: tr, cat: 'camp', what: HOST.cap((BL[k] || CR[k]).name.toLowerCase()), v: (BL[k] || CR[k]).pts, rate: 0 })); }); }
    if (HOST.botsMode() !== 'off') HOST.people.forEach(p => { if (!HOST.isBot(p) || !p.cast.bot || HOST.onLeave(p)) return; const B = HOST.botBelly(p.cast, now); out.push({ key: 'food:' + p.who, tribe: p.tribe || null, cat: 'food', what: p.who, v: B.fed || 0, rate: HOST.stepOfV(B.v) }); const W = HOST.botThirst(p.cast, now); out.push({ key: 'water:' + p.who, tribe: p.tribe || null, cat: 'water', what: p.who, v: Math.round(W.fed * 100) / 100, rate: ((HOST.TAB('THIRST')).pts[HOST.lvlOfW(W.v)]) || 0 }); });   // the computer players eat by the same belly (Tom, 2026-12-04)
    return out;
  }
  /* SLEEP (Tom, 2026-12-03: "Log off on your mat at night, in a chair by day"; "the night itself is the cap"; "Bare ground gives you no
     benefit for sleeping"). Paid here, on the host's page, because a sleeper's own game is closed. Asleep: the game left (no word
     from it for GRACE), lying on your own mat, at night by the island clock, not on leave or on a trip. Paid on the hours of night
     since it was last counted, so a page opened later catches up. A mat alone is the bottom rung of the ladder (RULES: 0.25 an hour);
     the pillow, the shelter and the tarp are the rungs still to come. */
  const SLEEP = window.SURVIVOR_CATALOG.TUNE.sleep;   // the chair by day: "a chair should equal what a base mat does" (Tom, 2026-12-03); not in rain (2026-12-10)
  /* LIE ON ANY LAID MAT, FIRST COME (Tom, 2026-12-11, 09:05: "if there's 3 mats ... on the platform, because somebody didn't put it back in their
     backpack, they could just lay on that ... and then that leaves somebody without a mat. Which is funny"). A sleeper is on a mat when
     one lies where they stand: their own, another player's, or one left loose. No more sleepers than mats: on one tile, or in one hut. */
  const laidMats = () => { const out = [], seen = {}, add = m => { if (!m || m.map !== 'world') return; out.push({ x: m.x, y: m.y }); };
    Object.keys(HOST.crew.mats || {}).forEach(w => { seen[w] = 1; add(HOST.crew.mats[w]); }); HOST.people.forEach(p => { if (p.matAt && !seen[p.who] && !seen[p.gameName]) add(p.matAt); });
    (HOST.crew.ground || []).forEach(g => { if (g.item === 'mat') add(g); }); return out; };
  const matGroup = p => { const c = HOST.crew.things.find(q => q.kind === 'shelter' && q.map === 'world' && q.x === p.x && q.y === p.y), r = c && (c.of ? HOST.crew.things.find(q => q.id === c.of) || c : c);
    if (r && r.walls) { const T = [r].concat(HOST.crew.things.filter(q => q.of === r.id)); return (x, y) => T.some(t => t.x === x && t.y === y); } return (x, y) => x === p.x && y === p.y; };
  const onOwnMat = p => { if ((p.map || 'world') !== 'world') return false; const inG = matGroup(p), n = laidMats().filter(m => inG(m.x, m.y)).length; if (!n) return false;
    if (p.matAt && inG(p.matAt.x, p.matAt.y)) return true;        // their own mat is there: theirs
    const others = HOST.people.filter(q => q.cast && q !== p && inG(q.x, q.y) && (q.map || 'world') === 'world'), own = others.filter(q => q.matAt && inG(q.matAt.x, q.matAt.y)).length, ahead = others.filter(q => !(q.matAt && inG(q.matAt.x, q.matAt.y)) && HOST.people.indexOf(q) < HOST.people.indexOf(p)).length;
    return own + ahead < n; };
  /* THE SLEEP LADDER (Tom, 2026-12-10: "that ladder sounds correct"): a mat on the ground, a mat on the shelter platform "up off the sand",
     a mat under the roof. What stands under the mat decides. Only the roof keeps you earning in rain. */
  const bedUnder = p => HOST.crew.things.find(c => (c.kind === 'platform' || c.kind === 'shelter') && c.map === (p.map || 'world') && c.x === p.x && c.y === p.y) || null;   // (what stands under the sleeper, whoever's mat it is)
  const roofed = p => { const b = bedUnder(p); return !!b && b.kind === 'shelter'; };
  /* THE ROOF WEARS (Tom, 2026-12-10, 06:57 to 07:09): full 0.5, a little sparse 0.45, totally sparse 0.4 (TUNE.sleep.worn), rain or storm alike.
     Worn right through it falls (below, roofTick): sleepers are on the bare platform again. Its wear is kept on its first tile. */
  const bedRoot = c => c && c.of ? HOST.crew.things.find(q => q.id === c.of) || c : c;
  const roofWear = (c, t) => RAINCAT.wear(HOST.crew.weather, bedRoot(c).wear, t, HOST.GK());
  const roofRate = (c, t, wet) => { const l = RAINCAT.look(roofWear(c, t)); return l <= 0 ? SLEEP.roof : SLEEP.worn[l - 1] != null ? SLEEP.worn[l - 1] : wet ? 0 : SLEEP.platform; };   // (fallen: the bare platform, nothing in the wet)
  /* A PILLOW (Tom, 3 December and 2026-12-11: "that's what a pillow should do"; "the tier system ... for a woven pillow versus a [real] pillow is
     correct"): with one on you when you sleep on a mat, each hour pays a little more: the woven one SLEEP.pillowWoven, the real one
     SLEEP.pillowReal. ONLY LAID ON THE MAT (Tom, 2026-12-11, 15:53; this replaces "a pillow in the backpack counts"): the pillow lying on the mat
     you sleep on is the one that counts, your own mat's or, on someone else's or a loose mat, that mat's (first come, as the mats are). */
  const pillowOf = p => { const PO = HOST.crew.pillowOn || {}, inG = matGroup(p), val = r => r ? (r.item === 'pillow' ? (SLEEP.pillowReal || 0) : (SLEEP.pillowWoven || 0)) : 0;
    if (p.matAt && inG(p.matAt.x, p.matAt.y)) return val(PO[p.who] || PO[p.gameName]);                 // on their own mat: the pillow lying on it, if any
    const here = q => inG(q.x, q.y) && (q.map || 'world') === 'world', owner = k => HOST.people.find(q => q.who === k || q.gameName === k);
    const free = Object.keys(PO).filter(k => PO[k] && PO[k].map === 'world' && inG(PO[k].x, PO[k].y) && !(owner(k) && here(owner(k)))).sort();   // pillowed mats here whose owner is not on them
    const ahead = HOST.people.filter(q => q.cast && q !== p && here(q) && !(q.matAt && inG(q.matAt.x, q.matAt.y)) && HOST.people.indexOf(q) < HOST.people.indexOf(p)).length;
    return val(PO[free[ahead]]); };
  const sleepRate = p => { if (!onOwnMat(p)) return 0; const b = bedUnder(p), base = !b ? SLEEP.mat : b.kind === 'shelter' ? roofRate(b, Date.now(), RAINCAT.at(HOST.crew.weather, Date.now())) : SLEEP.platform; return (base > 0 ? base + pillowOf(p) : 0) / HOST.GK(); };   // (points are paid by the game hour)
  /* the points of night slept from t0 to t1 under this roof: cut where the weather changes and every quarter hour, each piece at the roof's look then */
  function roofSleep(p, S, t0, t1) { const b = bedUnder(p); let v = 0;
    RAINCAT.parts(HOST.crew.weather, t0, t1).forEach(q => { for (let a = q[0]; a < q[1]; a += 900000) { const e = Math.min(q[1], a + 900000); const r = roofRate(b, (a + e) / 2, q[2]); v += (r > 0 ? r + pillowOf(p) : 0) * HOST.SCH.islandNight(S, a, e); } });
    return v / HOST.GK(); }
  /* a roof worn right through falls (Tom, 06:54: "It would need half its price"): its tiles are the platform again and the roof goes back up
     for TUNE.storm.repair of its price, as after Break. Run by the host's page, the island's server. */
  function roofTick(now) { const B = window.SURVIVOR_CATALOG.BUILDS, K = window.SURVIVOR_CATALOG.TUNE, part = n => { const o = {}; Object.keys(n).forEach(k => { o[k] = Math.ceil(n[k] * K.storm.repair); }); return o; }; let any = false;
    HOST.crew.things.forEach(c => { if (c.kind !== 'shelter' || c.of) return; if (!c.wear) { c.wear = { v: 0, t: now }; any = true; return; }
      if (roofWear(c, now) < K.roof.steps - 1e-9) return; if (c.walls && HOST.hutSpill) HOST.hutSpill(c);   /* a hut's roof worn right through: it is a walled platform again, which holds three, so what was inside spills (2026-12-11) */ HOST.crew.things.forEach(q => { if (q === c || q.of === c.id) q.kind = 'platform'; }); delete c.wear; c.up = { makes: 'shelter', need: part(B.shelter.needs), got: {}, by: 'WEAR', fix: true }; any = true; });
    return any; }
  const outOfGame = p => HOST.isBot(p) ? !!(p.cast.bot && p.cast.bot.off) : !!p.real && Date.now() - (HOST.lastAlive[p.who] || 0) > HOST.GRACE;   // a computer player is out of the game when it has logged off
  const asleep = p => !!(p.cast && outOfGame(p) && !HOST.onLeave(p) && !p.away && !HOST.tripOf(p) && sleepRate(p) > 0);
  /* IN A CHAIR BY DAY: the same, by day and in a chair of the camp's ("It pays on its own, not out of sleep's"). */
  const inChair = p => !!(p.chair && p.chair.x === p.x && p.chair.y === p.y && HOST.crew.things.some(c => (c.kind === 'chair' || c.kind === 'bench') && c.map === p.chair.map && c.x === p.x && c.y === p.y));
  const benchMate = p => { const c = HOST.crew.things.find(q => q.kind === 'bench' && q.map === 'world' && q.x === p.x && q.y === p.y); if (!c) return null; const o = HOST.crew.things.find(q => q.kind === 'bench' && q !== c && (q.of === c.id || c.of === q.id)); return (o && HOST.people.find(q => q !== p && q.x === o.x && q.y === o.y && sitting(q))) || null; };   // who sits in the other seat of the bench
  const sitting = p => !!(p.cast && outOfGame(p) && !HOST.onLeave(p) && !p.away && !HOST.tripOf(p) && inChair(p));
  /* IN THE HAMMOCK (Tom, 2026-12-13, 16:34 to 16:37): sat in like a chair (p.chair on its square); it pays like a roofed bed at any hour, night
     or day, for at most SLEEP.hammockHours a day; two in it each the bench's pair rate for the bench's hours; a pillow on it adds as on a mat
     (19:24); rain stops it, as it stops a chair and an unroofed mat (C: it hangs in the open). */
  const hammockOf = p => (p.chair && p.chair.x === p.x && p.chair.y === p.y && HOST.crew.things.find(c => c.kind === 'hammock' && c.map === (p.map || 'world') && c.x === p.x && c.y === p.y)) || null;
  const inHammock = p => !!(p.cast && outOfGame(p) && !HOST.onLeave(p) && !p.away && !HOST.tripOf(p) && hammockOf(p));
  /* REST MODE (Tom, 2026-12-13, 12:19 to 12:31; built 19:29). The tribe's fire pays each player a share, and away it pays you by where you rest,
     hour by hour by the island clock: at night a mat all, a seat (chair, bench) TUNE.rest.half; by day a seat all, a mat half; a hammock all at
     any hour; anywhere else nothing. On (in the game, a button pressed in the last TUNE.away.idleMin minutes), on leave, on a trip or in an
     event: all. A computer player counts as on. So the tribe's fire is its full points times the share of its people resting right; a tribe
     that always logs off properly loses nothing (the simulator's run, 12:21). Players are counted where they are now. */
  const RESTT = window.SURVIVOR_CATALOG.TUNE.rest, AWAYT = window.SURVIVOR_CATALOG.TUNE.away;
  const idle = p => { const a = HOST.lastAct[p.gameName] || HOST.lastAct[p.who]; return !!a && Date.now() - a > AWAYT.idleMin * 60000; };
  function restShare(p, night) {
    if (HOST.isBot(p)) return 1;
    if (HOST.onLeave(p) || p.away || HOST.tripOf(p)) return 1;
    if (!outOfGame(p) && !idle(p)) return 1;
    if (hammockOf(p)) return 1;
    const mat = onOwnMat(p), seat = inChair(p);
    return night ? (mat ? 1 : seat ? RESTT.half : 0) : (seat ? 1 : mat ? RESTT.half : 0); }
  function restOf(tk, t) { const S = HOST.crew.season, night = !!(HOST.SCH && S && HOST.SCH.island(S, t).night);
    const ps = HOST.people.filter(p => p.cast && !p.cast.out && p.tribe && TK(p.tribe) === tk && (p.real || (HOST.isBot(p) && HOST.botsMode() !== 'off')));
    return ps.length ? ps.reduce((a, p) => a + restShare(p, night), 0) / ps.length : 1; }
  function sleepTick() {
    const S = HOST.crew.season; if (!S || !S.begun || !HOST.SCH || !HOST.SCH.islandNight) return; const now = Date.now(); let any = false;
    HOST.people.forEach(p => { if (!p.cast || !(p.real || (HOST.isBot(p) && HOST.botsMode() !== 'off'))) return; if (HOST.isBot(p) && p.cast.bot && p.cast.bot.matAt) p.matAt = p.cast.bot.matAt; const z = p.cast.sleep || (p.cast.sleep = { v: 0, t: now }), d = p.cast.sit || (p.cast.sit = { v: 0, t: now });
      /* SLEEPING IN THE RAIN PAYS 0 (Tom, 2026-12-10: "the rain should make sleeping, if you're in the rain, 0 points"). Without a roof
         only the dry hours of night count; under the shelter's roof every hour does. */
      if (asleep(p)) { if (roofed(p)) { const v = roofSleep(p, S, z.t, now); if (v > 0) { z.v += v; any = true; } } else { const h = RAINCAT.parts(HOST.crew.weather, z.t, now).reduce((a, q) => a + (q[2] ? 0 : HOST.SCH.islandNight(S, q[0], q[1])), 0); if (h > 0) { z.v += sleepRate(p) * h; any = true; } } }
      /* A CHAIR IN THE RAIN STOPS PAYING (Tom, 2026-12-10, 05:47: "Yes, a chair in the rain should stop paying. It's the cleaner option"; it
         replaces "rain or shine" of 3 December). Only the dry hours of day count, for the chair and for two on a bench. */
      const dryDay = RAINCAT.parts(HOST.crew.weather, d.t, now).reduce((a, q) => a + (q[2] ? 0 : (q[1] - q[0]) / 3600000 - HOST.SCH.islandNight(S, q[0], q[1])), 0);
      /* A CHAIR PAYS AT MOST SLEEP.chairHours GAME HOURS A DAY (Tom, 2026-12-10, 08:44, "yes"): sitting off-line had paid the casual player more than
         the one who played all day (the simulator's player-by-player trial). Counted like the bench's pair hours. */
      /* TWO ON A BENCH (Tom, 2026-12-04: "you both can get a little boost to your score"; capped, so pairs cannot "roll over everybody by
         sitting in a chair with somebody for too long"). With both seats filled each earns SLEEP.pair an hour, not the chair's rate, for at
         most SLEEP.pairHours a day, inside the same daily cap. */
      if (sitting(p)) { const day = HOST.dayKey(); if (d.sitDay !== day) { d.sitDay = day; d.sitH = 0; } if (d.pairDay !== day) { d.pairDay = day; d.pairH = 0; }
        const h = Math.min(dryDay / HOST.GK(), Math.max(0, (SLEEP.chairHours == null ? Infinity : SLEEP.chairHours) - d.sitH)), hp = benchMate(p) ? Math.max(0, Math.min(h, SLEEP.pairHours - d.pairH)) : 0;
        if (h > 0) { d.v += SLEEP.pair * hp + SLEEP.chair * (h - hp); d.sitH += h; d.pairH += hp; any = true; } }
      if (inHammock(p)) { const c = hammockOf(p), day = HOST.dayKey(); if (d.hamDay !== day) { d.hamDay = day; d.hamH = 0; } if (d.pairDay !== day) { d.pairDay = day; d.pairH = 0; }
        const dry = RAINCAT.parts(HOST.crew.weather, z.t, now).reduce((a, q) => a + (q[2] ? 0 : (q[1] - q[0]) / 3600000), 0), pil = c.pillow === 'pillow' ? (SLEEP.pillowReal || 0) : c.pillow ? (SLEEP.pillowWoven || 0) : 0;
        const h = Math.min(dry / HOST.GK(), Math.max(0, SLEEP.hammockHours - (d.hamH || 0))), mate = HOST.people.some(q => q !== p && inHammock(q) && (hammockOf(q).of || hammockOf(q).id) === (c.of || c.id)), hp = mate ? Math.max(0, Math.min(h, SLEEP.pairHours - (d.pairH || 0))) : 0;
        if (h > 0) { z.v += (SLEEP.pair + pil) * hp + (SLEEP.hammock + pil) * (h - hp); d.hamH = (d.hamH || 0) + h; d.pairH = (d.pairH || 0) + hp; any = true; } }
      z.t = now; d.t = now; });
    /* PILLOWS (2026-12-11): a computer player with a pillow lays it on its own laid mat. And a pillow whose mat has gone or moved (taken, moved by
       its owner, spilled from a hut) is a loose thing on the ground where the mat was. */
    { const C = HOST.crew, PO = C.pillowOn = C.pillowOn || {};
      HOST.people.forEach(p => { const B = p.cast && HOST.isBot(p) && p.cast.bot; if (!B || !B.matAt || !B.pack || PO[p.who]) return; const id = B.pack.pillow > 0 ? 'pillow' : B.pack.wpillow > 0 ? 'wpillow' : null; if (!id) return; B.pack[id]--; PO[p.who] = { item: id, map: 'world', x: B.matAt.x, y: B.matAt.y }; any = true; });
      Object.keys(PO).forEach(k => { const r = PO[k]; if (!r) { delete PO[k]; return; } let m = null;
        if (k.indexOf('g:') === 0) m = (C.ground || []).find(g => g.item === 'mat' && g.map === r.map && g.x === r.x && g.y === r.y) || null;
        else { const o = HOST.people.find(q => q.who === k || q.gameName === k); m = (C.mats || {})[k] || (o && o.matAt) || null; }
        if (m && (m.map || 'world') === r.map && m.x === r.x && m.y === r.y) return;
        (C.ground = C.ground || []).push({ map: r.map, x: r.x, y: r.y, item: r.item, by: 'HOST' }); delete PO[k]; any = true; }); }
    /* THE HUT'S ROOM (2026-12-11; hut_room.js): every mat lying in a finished hut has a spot on its room's floor. A computer player's is found
       for it here (the back wall first), and so is any mat that got in without one; a spot whose mat has left the hut goes. */
    { const C = HOST.crew, HR = window.SURVIVOR_HUTROOM, T = C.things, rootOf = c => c.of ? T.find(q => q.id === c.of) || c : c;
      const hutAt = m => { if (!m || (m.map || 'world') !== 'world') return null; const c = T.find(q => q.kind === 'shelter' && q.map === 'world' && q.x === m.x && q.y === m.y), r = c && rootOf(c); return r && r.walls ? r.id : null; };
      if (HR) { const own = {}, names = Object.keys(HR.all(C));
        Object.keys(C.mats || {}).forEach(w => { names.push(w); const h = hutAt(C.mats[w]); if (h) own[w] = h; });
        HOST.people.forEach(p => { const B = p.cast && HOST.isBot(p) && p.cast.bot; if (!B) return; names.push(p.who); const h = hutAt(B.matAt); if (h) own[p.who] = h; });
        if (HR.sync(C, own, names)) any = true; } }
    const sat = HOST.people.filter(p => p.chair && (inChair(p) || hammockOf(p))).map(p => ({ who: p.who, x: p.x, y: p.y })), was = JSON.stringify(HOST.crew.sitting || []);
    if (JSON.stringify(sat) !== was) { HOST.crew.sitting = sat; any = true; }
    if (roofTick(now)) any = true;
    /* THE TRAIL TORCHES BURN OUT AT DAWN (Tom, 2026-12-10): each planted one that has burnt its nights (TUNE.ttorch.nights; 2026-12-11: longer) goes out; lit again with a husk */
    { const dawn = HOST.SCH.islandDawn ? HOST.SCH.islandDawn(S, now) : 0, C = HOST.crew; if (dawn && (C.torchDawn || 0) < dawn) { const dawnN = HOST.SCH.islandDawn(S, now, window.SURVIVOR_CATALOG.TUNE.ttorch.nights); (C.ground || []).forEach(g => { if (g.item === 'ttorch_l' && (g.lit || 0) < dawnN) { g.item = 'ttorch'; delete g.lit; } }); C.torchDawn = dawn; any = true; } }   // who is in which chair: one to a chair (data.js, chairSit)
    if (any) HOST.quiet();
  }
  const LVLWORD = ['out', 'low', 'medium', 'high'];
  function scoreTick() {                                         // note each whole point as it lands, and each change in what a thing earns
    if (!HOST.crew.season || !HOST.crew.season.begun) return; sleepTick(); const add = [];
    scoreSources().forEach(q => { const was = scoreBox.seen[q.key]; scoreBox.seen[q.key] = { v: q.v, rate: q.rate };
      if (!was && q.cat === 'camp') { if (scoreBox.seeded) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: 'camp', what: q.what + ' built', pts: q.v }); return; }   // a new kind of thing stands at camp: its points, once
      if (!was) { if (scoreBox.seeded && q.rate) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.cat === 'fire' ? q.what + ' lit, ' + LVLWORD[q.lvl] + ': ' + q.rate + ' an hour' : q.what + ' earns ' + q.rate + ' an hour', pts: 0, note: 1 }); return; }   // new since the page opened
      const gain = Math.floor(q.v) - Math.floor(was.v); if (gain > 0) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.what, pts: gain });
      else if (q.v < was.v - 0.05) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.what + ': score set to zero', pts: 0 });
      if (q.rate !== was.rate) add.push({ t: Date.now(), tribe: q.tribe ? q.tribe.name : '', cat: q.cat, what: q.cat === 'fire' ? q.what + ' went ' + LVLWORD[q.lvl] + ': ' + q.rate + ' an hour' : q.what + ' now earns ' + q.rate + ' an hour', pts: 0, note: 1 }); });
    scoreBox.seeded = true; if (!add.length) return; scoreBox.feed = add.reverse().concat(scoreBox.feed).slice(0, 60); try { localStorage.setItem(FEED_KEY, JSON.stringify(scoreBox.feed)); } catch (e) { /* fine */ }
  }
  /* THE SCOREBOARD'S NUMBERS AND ITS SPLITS (Tom, 2026-12-11, 13:35 to 14:04). Points are counted per player always; a tribe's total is its
     players added up, plus what only a tribe earns (its fire, what it built). A SPLIT is one moment for the whole game, "just like a
     stopwatch": it freezes every count as it stands and "the new score would begin as soon as the old score was frozen". One is taken when
     the host starts a Challenge, or presses Split; by nothing else for now. Every split is kept (crew.splits, the host's own). A view is
     either a STRETCH (what was earned between a split and the one before it; the running stretch is since the last split) or the SEASON
     so far at that moment, which never resets. Rules only: the Score tab is drawn by crew.js. */
  const OWN = ['food', 'water', 'sleep', 'doer'], SHARED = ['fire', 'camp'];   // a player's own categories; a tribe's alone
  function scoreTable() {
    const T = { players: {}, tribes: {} }, S = HOST.crew.season;
    ((S && S.tribes) || []).forEach(tr => { T.tribes[TK(tr)] = { fire: 0, camp: 0, color: tr.color, name: tr.name }; });   // (its colour is kept with it: a split remembers tribes that a swap or the merge has since ended)
    HOST.people.forEach(p => { if (p.cast && !p.cast.out) T.players[p.who] = { tribe: p.tribe ? TK(p.tribe) : '', food: 0, water: 0, sleep: 0, doer: 0 }; });
    scoreSources().forEach(q => { if (SHARED.includes(q.cat)) { if (q.tribe && T.tribes[TK(q.tribe)]) T.tribes[TK(q.tribe)][q.cat] += q.v || 0; return; }
      const cut = q.key.indexOf(':') + 1, who = q.key.slice(cut), blank = () => ({ tribe: '', food: 0, water: 0, sleep: 0, doer: 0 }), o = T.players[who] || (T.players[who] = blank());
      if (o[q.cat] != null) o[q.cat] += q.v || 0; if (q.tribe) o.tribe = TK(q.tribe); });
    /* HOW EACH EARNED THEIR DOER POINTS (Tom, 2026-12-11, 14:18: "we did want a way to see who fed the fire ... who fed the wood"; "the doer points
       could be broken up by how they earned their own personal doer points"): the same points, by job. Kept in every split. */
    { const DO = window.SURVIVOR_CATALOG.TUNE.doer; HOST.people.forEach(p => { const o = p.cast && T.players[p.who], d = p.cast && p.cast.doer; if (!o || !d) return; o.by = {}; DOER.forEach(([k]) => { o.by[k] = (d[k] || 0) * (DO[k] || 0); }); }); }
    return T;
  }
  const DOER = [['fish', 'Fish caught'], ['wood', 'Wood on the fire'], ['build', 'Pieces built'], ['torch', 'Torches lit'], ['snail', 'Snails'], ['crab', 'Crabs']];
  const gameDay = t => { const S = HOST.crew.season, t0 = (S && S.begunAt) || t; return Math.max(1, Math.floor((t - t0) / (24 * 3600000 * HOST.GK())) + 1); };
  function takeSplit(what, by) {                                 // freeze this moment; the next count starts at once
    const S = HOST.crew.season; if (!S || !S.begun) return null; sleepTick(); const now = Date.now(), L = HOST.crew.splits = HOST.crew.splits || [];
    const sp = { t: now, name: (what || 'Split') + ', day ' + gameDay(now), by: by || 'hand', snap: scoreTable() }; L.push(sp); HOST.quiet(); return sp;
  }
  /* what a view shows: at = null (now) or a split's place in the list; season = true for the season so far at that moment */
  function scoreView(at, season) {
    const L = HOST.crew.splits || [], cur = norm(at == null ? scoreTable() : (L[at] || {}).snap || scoreTable()), prev = norm(season ? null : at == null ? (L[L.length - 1] || {}).snap : at > 0 ? L[at - 1].snap : null);
    const out = { players: {}, tribes: {} }, sub = (a, b, ks) => { const o = {}; ks.forEach(k => { o[k] = Math.max(0, (a[k] || 0) - ((b && b[k]) || 0)); }); return o; };
    Object.keys(cur.players).forEach(w => { const o = sub(cur.players[w], prev && prev.players[w], OWN); o.tribe = cur.players[w].tribe; o.total = OWN.reduce((a, k) => a + o[k], 0); o.by = sub(cur.players[w].by || {}, prev && prev.players[w] && prev.players[w].by, DOER.map(q => q[0])); out.players[w] = o; });
    Object.keys(cur.tribes).forEach(n => { const o = sub(cur.tribes[n], prev && prev.tribes[n], SHARED); o.name = cur.tribes[n].name || n; o.color = cur.tribes[n].color; const mine = Object.keys(out.players).filter(w => out.players[w].tribe === n); OWN.forEach(k => { o[k] = mine.reduce((a, w) => a + out.players[w][k], 0); }); o.total = OWN.concat(SHARED).reduce((a, k) => a + o[k], 0); o.color = cur.tribes[n].color; out.tribes[n] = o; });
    return out;
  }
  window.SURVIVOR_SCORE = { restOf, restShare, inHammock, TK, FEED_KEY, CATS3, scoreBox, fireTribe, scoreSources, SLEEP, onOwnMat, asleep, sitting, sleepTick, scoreTick, scoreTable, takeSplit, scoreView, OWN, SHARED, DOER, pillowOf, sleepRate };
})();
