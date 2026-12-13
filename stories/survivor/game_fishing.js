/* FISHING (split out of data.js, 2026-12-10: one subject, one file). The spear, the shoals, the net, the pole.
   Rules only: pictures in story_art.js (survivorFishView, survivorShoalArt), numbers in catalog.js (TUNE.fishing, shoal,
   net, pole). data.js calls this where the lines used to stand (window.SURVIVOR_G_FISH). HOST: what this file reads of data.js. */
window.SURVIVOR_G_FISH = function (HOST) {
  'use strict';
  const G = window.G; const CAT = window.SURVIVOR_CATALOG;  const say = (t, o) => G.say(t, o);
  /* ---------------- SPEARFISHING (Tom, 2026-12-02, by voice) ----------------
     "A mini game ... where you stand on the shore and then you enter like first person mode where you're kind of looking out
     at the water." With the tribe's spear in his hands he faces the sea and presses: the screen becomes the water. A fish
     comes by as a shadow, one at a time and not often ("it shouldn't just be teeming with tons of fish"): about every 90
     seconds, and that clock keeps running whether he is watching or not. He throws where the fish WILL be: the spear takes a
     beat to land. Up to three throws; a hit ends the trip and he goes back with the fish; a miss scares that fish off. The
     spear only ever brings in a small fish (the rod, not built, is the way to the bigger ones). Throw by tapping the water,
     or by moving the mark with the pad and pressing {A}. Numbers to be turned: FISH. */
  const fishBox = {};                                            // fishBox.fishing: the trip under way (other files read it here)
  const FISH = CAT.TUNE.fishing;                                 // (catalog.js, TUNE.fishing)   // seconds between fish; throws a trip; ticks the spear takes; how fast a fish swims (dots a tick); how near counts
  G.SURVIVOR_FISH = FISH;
  const seaTile = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].indexOf(t.split('~')[0]) >= 0;
  const WATER = { x0: 4, x1: 156, y0: 30, y1: 118 };             // the part of the screen that is water you can throw into
  fishBox.fishing = null;
  G.survivorFishing = () => fishBox.fishing;                             // for tests
  /* THE WAIT COUNTS ONLY AT THE WATER (Tom, 2026-12-09, night: "it was not a final decision to have the timer run independently. That
     was just the idea"). The time a fish or a bite is due stays a clock time while he fishes. When he leaves the water the clock stops:
     it is noted when he was last there (away), and when he is back the due time moves on by as long as he was gone. */
  const backAt = (f, next, away) => { if (f[away] && f[next]) f[next] += Math.max(0, Date.now() - f[away]); f[away] = 0; };
  const leftAt = (f, away) => { f[away] = Date.now(); };
  const nextFish = () => Date.now() + (FISH.gap[0] + Math.random() * (FISH.gap[1] - FISH.gap[0])) * 1000 * waitMult();   // (longer in open water, shorter on a shoal: SHOALS, below)
  function throwAt(x, y) { const q = fishBox.fishing; if (!q || q.spear || q.over || q.left <= 0) return; q.mx = Math.max(WATER.x0, Math.min(WATER.x1, x)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, y)); q.spear = { x: q.mx, y: q.my, t: 0 }; q.left--; G.audio.sfx('move'); }
  addEventListener('pointerdown', e => {                          // a tap on the water throws there
    if (!fishBox.fishing || fishBox.fishing.pole || e.target !== G.cv) return; e.stopPropagation(); e.preventDefault();
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (y >= WATER.y0 - 6 && y <= WATER.y1 + 6) throwAt(x, y);
  }, true);
  async function fish() {
    const f = HOST.F();
    if (f.packAt) return say('Your backpack is not with you. You would have nowhere to put a fish.');
    castAt = seaAhead(); { const on = hereShoal() ? 1 : 0; if (f.fishOn !== on) { f.fishOn = on; f.fishNext = 0; } }   // other water than last time: its own wait
    backAt(f, 'fishNext', 'fishAway'); if (!f.fishNext) f.fishNext = nextFish();                    // the first time: the wait starts now
    const q = fishBox.fishing = { mx: 80, my: 78, left: FISH.throws, spear: null, fish: null, splash: null, over: null, got: false, t: 0 };
    G.input.clear(); G.audio.sfx('select');
    while (true) {
      await G.frame(); q.t++;
      const b = G.input.pop();
      if (q.over) { if (--q.over.t <= 0) break; continue; }
      if (b === 'b' || b === 'start') break;
      if (b === 'a') throwAt(q.mx, q.my);
      if (!q.spear) { const sp = G.input.held('b') ? 3 : 2; if (G.input.held('left')) q.mx -= sp; if (G.input.held('right')) q.mx += sp; if (G.input.held('up')) q.my -= sp; if (G.input.held('down')) q.my += sp; q.mx = Math.max(WATER.x0, Math.min(WATER.x1, q.mx)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, q.my)); }
      if (!q.fish && Date.now() >= f.fishNext) {                 // a fish comes in from one side
        const left = Math.random() < 0.5, v = FISH.pace[0] + Math.random() * (FISH.pace[1] - FISH.pace[0]);
        q.fish = { x: left ? -12 : 172, y: WATER.y0 + 12 + Math.random() * (WATER.y1 - WATER.y0 - 24), vx: left ? v : -v, ph: Math.random() * 6, fled: false };
      }
      if (q.fish) { const s = q.fish; s.x += s.vx * (s.fled ? 4 : 1); s.y += Math.sin(q.t / 14 + s.ph) * 0.25; if (s.x < -16 || s.x > 176) { q.fish = null; f.fishNext = nextFish(); } }   // gone by: the next is a wait away
      if (q.splash && --q.splash.t <= 0) q.splash = null;
      if (q.spear && ++q.spear.t >= FISH.beat) {                 // the spear lands
        const s = q.fish, hit = s && !s.fled && Math.abs(s.x - q.spear.x) <= FISH.reach[0] && Math.abs(s.y - q.spear.y) <= FISH.reach[1];
        q.splash = { x: q.spear.x, y: q.spear.y, t: 14 }; q.spear = null;
        if (hit && HOST.gain('fish')) { q.got = true; HOST.doer('fish'); q.fish = null; const big = bigCatch(); { const sh = !raftOn() && hereShoal(); if (sh) shoalTake(sh, 1); } f.fishNext = nextFish(); G.audio.sfx('win'); G.unlock('fish'); q.over = { t: 70, text: big ? 'A BIG ONE!' : 'A FISH!' }; q.n = 1 + big; }
        else { G.audio.sfx('bump'); if (s) s.fled = true; if (q.left <= 0) q.over = { t: 70, text: 'NO THROWS LEFT' }; }
      }
    }
    const got = q.got; fishBox.fishing = null; leftAt(f, 'fishAway'); G.input.clear(); HOST.wire.lastSent = ''; G.autosave();
    if (got) G.toast('FISH +' + (q.n || 1));
  }
  /* ---------------- SHOALS (Tom, 2026-12-09) ----------------
     "Ok that is a good system. It gives us good levers to tune for the economy sweep". Two layers, as other games do it. Anywhere on the
     shore the sea never runs out, but a fish is a long wait (SHOAL.open times the method's own wait). By each camp a few shoals lie in
     the shallows, seen as ripples: there the wait is short (SHOAL.fast times). A shoal holds so many fish; every fish caught on it is
     one fewer; fished dry it is gone, and after a while one is back somewhere else along that shore. Every method uses the same sea:
     the spear, the pole, and the net, which works only on a shoal. Where a shoal lies is worked out from the camp, its place in the
     row and how many times it has come back, so every device sees the same ripples. Numbers are Claude's (catalog.js, TUNE.shoal). */
  const SHOAL = CAT.TUNE.shoal; G.SURVIVOR_SHOAL = SHOAL;
  const shoals = () => HOST.crew.shoals || (HOST.crew.shoals = {});
  const waterOf = (wx, wy) => { let best = 'sea', bd = 1e9; ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); if (!c) return; const d = Math.abs(c.x - wx) + Math.abs(c.y - wy); if (d < bd) { bd = d; best = q.name; } }); return best; };   // whose water: the nearest camp's
  const shallowMemo = {};
  const shallows = camp => {                                     // the sea tiles a cast from the shore can reach, round one camp's beach
    if (shallowMemo[camp]) return shallowMemo[camp]; const c = G.islandBeach && G.islandBeach(camp), out = []; if (!c || !G.islandGround) return out;
    const sea = (x, y) => seaTile(G.islandGround(x, y)), land = (x, y) => { const t = G.islandGround(x, y); return typeof t === 'string' && 'sgp'.includes(t); };
    for (let y = c.y - SHOAL.band; y <= c.y + SHOAL.band; y++) for (let x = c.x - SHOAL.band; x <= c.x + SHOAL.band; x++) if (sea(x, y) && (land(x + 1, y) || land(x - 1, y) || land(x, y + 1) || land(x, y - 1))) out.push([x, y]);
    return (shallowMemo[camp] = out); };
  const shoalSpot = (camp, i, gen) => { const l = shallows(camp); if (!l.length) return null; let seed = 0; for (let k = 0; k < camp.length; k++) seed = (seed * 31 + camp.charCodeAt(k)) % 65521; seed = (seed + Math.floor((HOST.crew.flintSalt || 0) / 1000)) % 65521; const q = l[Math.floor(HOST.mix(seed, gen * 977 + i, 547) * l.length)]; return { x: q[0], y: q[1] }; };
  /* THEY MOVE ON (2026-12-09, from the third test season: one tribe's shoals came to lie where nobody could stand beside them, were never
     fished, so never moved, and that tribe never fished a shoal again). Every SHOAL.stay days all the shoals move on, full again,
     fished or not. So a bad place is never for long. */
  const shoalAge = now => Math.floor(Math.max(0, now - (HOST.crew.flintSalt || 0)) / (SHOAL.stay * HOST.DAY_MS));
  const shoalNow = (camp, i, now) => { const e = shoalAge(now); let q = shoals()[camp + ':' + i] || [0, 0, 0, e]; if ((q[3] || 0) !== e) q = [q[0], 0, 0, e]; if (q[1] >= SHOAL.fish && now - q[2] >= SHOAL.back * HOST.DAY_MS) return [q[0] + 1, 0, 0, e]; return q; };   // [times it has come back, fish taken, when it was emptied, which stay it belongs to]
  const shoalList = (camp, now) => { const out = []; for (let i = 0; i < SHOAL.n; i++) { const q = shoalNow(camp, i, now), at = shoalSpot(camp, i, q[0] + (q[3] || 0) * 1000); if (at) out.push({ camp, i, x: at.x, y: at.y, left: Math.max(0, SHOAL.fish - q[1]), of: SHOAL.fish, back: q[1] >= SHOAL.fish ? Math.max(0, q[2] + SHOAL.back * HOST.DAY_MS - now) : null, moves: Math.max(0, (HOST.crew.flintSalt || 0) + ((q[3] || 0) + 1) * SHOAL.stay * HOST.DAY_MS - now) }); } return out; };   // (of, back, moves: for the host's card; ms)
  const shoalAt = (wx, wy) => { const now = Date.now(); return shoalList(waterOf(wx, wy), now).filter(s => s.left > 0 && Math.max(Math.abs(s.x - wx), Math.abs(s.y - wy)) <= SHOAL.reach).sort((a, b) => (Math.abs(a.x - wx) + Math.abs(a.y - wy)) - (Math.abs(b.x - wx) + Math.abs(b.y - wy)))[0] || null; };
  const shoalTake = (s, n) => { const now = Date.now(), q = shoalNow(s.camp, s.i, now).slice(), m = Math.min(n, SHOAL.fish - q[1]); if (m <= 0) return 0; q[1] += m; if (q[1] >= SHOAL.fish) q[2] = now; shoals()[s.camp + ':' + s.i] = q; HOST.crewSave(); return m; };
  G.survivorShoalTake = (s, n) => shoalTake(s, n);   // (the dive: a school under the water is its shoal, so a fish speared there is one fewer in it)
  G.survivorShoals = (camp, now) => shoalList(camp, now || Date.now());   // by camp (the host's page, tests)
  G.survivorShoalSpot = (camp, i, gen) => shoalSpot(camp, i, gen);
  G.survivorWater = (wx, wy) => waterOf(wx, wy);
  G.survivorShoalAt = (wx, wy) => shoalAt(wx, wy);
  let castAt = null;                                             // the sea tile he fishes at, in whole-set tiles (set as he starts)
  const seaAhead = () => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir] || [0, 1]; return HOST.ISLAND.where(G.mapId, P.tx + d[0], P.ty + d[1]); };
  const hereShoal = () => castAt ? shoalAt(castAt.x, castAt.y) : null;
  /* THE RAFT (catalog.js, BUILDS.raft): stood on, a pole or a spear reaches the deep water: fish come RAFT.wait times as often, never run dry,
     and each is a big one, RAFT.fish fish. */
  /* BIG FISH ONLY OVER THE DEEP (Tom, 2026-12-13, 07:09: "the big fish only bite in the deep dark water"): the raft's quicker bites and big ones
     only with the raft out over the dark blue ('W'); over the reef or the shallows it fishes as the beach does */
  const RAFT = CAT.TUNE.raft, raftOn = () => { if (!(HOST.onRaft && HOST.onRaft())) return false; const P = G.player, w = P && HOST.ISLAND.where(G.mapId, P.tx, P.ty); return !w || G.islandGround(w.x, w.y) === 'W'; };   // (where you float now)
  const waitMult = () => raftOn() ? SHOAL.open * RAFT.wait : hereShoal() ? SHOAL.fast : SHOAL.open;
  G.survivorFishWait = () => waitMult();   // tests: the wait for a fish here, times the method's own
  const bigCatch = () => { if (!raftOn()) return 0; let k = 0; while (k < RAFT.fish - 1 && HOST.gain('fish')) k++; if (k) HOST.doer('fish', k); return k; };   // the rest of a big one
  G.overlays.unshift(function drawShoals() {                     // where a shoal lies, its picture is asked for (story_art.js draws the ripples)
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.map.world || !G.at || HOST.packView || !G.islandPlace) return; const r = G.map.world, me = G.islandPlace(), now = Date.now(), k = (G.tick >> 3) % 4;
    shoalList(waterOf(me.x, me.y), now).forEach(s => { if (s.left < 1) return; const at = G.at(s.x - r.x0, s.y - r.y0), x = Math.round(at.x), y = Math.round(at.y); if (x < -16 || x > 160 || y < -16 || y > 144) return;
      if (G.survivorShoalArt) G.survivorShoalArt(x, y, k, s); });   // (the picture: story_art.js)
  });

  /* ---------------- THE NET HE MADE (Tom, 2026-12-09) ----------------
     "I'm fine with a net you build too"; made gear fishes about half as well as won gear; "the price alone will be fine"; the catch is
     "not locked to a person". 30 twine (BUILD). A net takes two: with it he faces the sea, someone standing by him, and works the cast
     ({A} a few times). The fish land on the sand round him: whoever picks one up has it. One camp's water gives only so many casts a
     day, whoever casts and however many nets there are: that, and the price, is what keeps it from being farmed. Numbers are Claude's
     (catalog.js, TUNE.net). */
  const NET = CAT.TUNE.net; G.SURVIVOR_NET = NET;
  async function netCast(x, y) {
    const P = G.player, w = HOST.ISLAND.where(G.mapId, x, y);
    const mate = G.npcs.some(n => n.cast && !n.hidden && n.map === G.mapId && Math.max(Math.abs(n.tx - P.tx), Math.abs(n.ty - P.ty)) <= NET.near);
    if (HOST.F().raft) return say('Not from the raft. It holds one, and a net takes two.');   // (Tom, 2026-12-12: "the raft can only hold one person and the net requires two")
    if (!mate) return say('A net takes two. Someone has to stand by you.');
    /* OPEN WATER TOO (Tom, 2026-12-09, night: "for the net to be able to be used on the shore and the shoals, just like how everything else").
       No shoal here: one fish a cast, and the water wants a rest before the next (NET.rest), so two people with a net do not beat the slow floor. */
    const f0 = HOST.F(); if ((f0.netWear || 0) >= NET.lasts) return say('The net is worn out. Mend it on BUILD.');
    if (!shoalAt(w.x, w.y) && (f0.netWait || 0) > 0) return say('Nothing in the net. Give the water time, or cast where it ripples.');
    await HOST.work(x, y, NET.work, 'CAST', async () => {
      const sh = shoalAt(w.x, w.y), f1 = HOST.F(); if (!sh) f1.netWait = NET.rest * 1000; f1.netWear = (f1.netWear || 0) + 1;
      const n = sh ? shoalTake(sh, NET.fish[0] + Math.floor(Math.random() * (NET.fish[1] - NET.fish[0] + 1))) : (Math.random() < NET.empty ? 0 : NET.open);   // open water: one fish or none (Tom, 2026-12-09: "some odds of nothing coming up")
      G.unlock('net'); G.audio.sfx(n ? 'win' : 'bump'); if (!n) G.toast('AN EMPTY NET'); if (f1.netWear >= NET.lasts) G.toast('THE NET IS WORN OUT');
      if (n) HOST.doer('fish', n);   // (the net's catch is the caster's to be paid for; whoever picks a fish up eats it)
      for (let i = 0; i < n; i++) await HOST.drop('fish', P.tx, P.ty);
    });
  }

  /* the open water's rest after a net cast runs down only while he stands facing the sea with the net (in his hands or his pack) */
  G.overlays.push(function netRest() { const f = G.S && G.S.flags; if (!f || !(f.netWait > 0) || !G.player || !G.map || G.state.scene !== 'world') return;
    if (!(f.hand === 'net' || f.net > 0)) return; const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir] || [0, 1], row = G.map.t[P.ty + d[1]];
    if (row && seaTile(String(row[P.tx + d[0]]).split('+')[0])) f.netWait = Math.max(0, f.netWait - 1000 / 60); });
  /* ---------------- THE POLE HE MADE (Tom, 2026-12-09) ----------------
     "Gear built from resources should be noticeably worse"; "The pole should be sometimes slower with the chance of being faster";
     "A built pole would be the slowest of them all". Bamboo and twine (BUILD). Facing the sea with it he presses {A}: the same water.
     He drops the float where he likes and waits. Most times the wait is long; now and then a fish bites soon: that is the gamble.
     The clock runs whether he watches or not, as the spear's does. When the float goes under he presses {A} at once: a fish. Too
     slow and it is gone, and the wait begins again. One fish a trip. Numbers are Claude's (catalog.js, TUNE.pole). */
  const POLE = CAT.TUNE.pole; G.SURVIVOR_POLE = POLE;
  const nextBite = () => { const r = Math.random() < POLE.luck ? POLE.quick : POLE.wait; return Date.now() + (r[0] + Math.random() * (r[1] - r[0])) * 1000 * waitMult(); };
  async function poleFish() {
    const f = HOST.F();
    if (f.packAt) return say('Your backpack is not with you. You would have nowhere to put a fish.');
    castAt = seaAhead(); { const on = hereShoal() ? 1 : 0; if (f.biteOn !== on) { f.biteOn = on; f.biteNext = 0; } }
    if ((f.poleWear || 0) >= POLE.lasts) return say('The pole is worn out. Mend it on BUILD.');
    backAt(f, 'biteNext', 'biteAway'); if (!f.biteNext) f.biteNext = nextBite();
    const q = fishBox.fishing = { pole: true, mx: 80, my: 78, float: null, bite: 0, splash: null, over: null, got: false, t: 0 };
    G.input.clear(); G.audio.sfx('select');
    while (true) {
      await G.frame(); q.t++;
      let b = G.input.pop(); if (q.tap) { q.tap = false; if (!b) b = 'a'; }
      if (q.over) { if (--q.over.t <= 0) break; continue; }
      if (b === 'b' || b === 'start') break;
      if (q.splash && --q.splash.t <= 0) q.splash = null;
      if (!q.float) {                                            // where to drop the float
        const sp = G.input.held('b') ? 3 : 2; if (G.input.held('left')) q.mx -= sp; if (G.input.held('right')) q.mx += sp; if (G.input.held('up')) q.my -= sp; if (G.input.held('down')) q.my += sp;
        q.mx = Math.max(WATER.x0, Math.min(WATER.x1, q.mx)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, q.my));
        if (b === 'a') { q.float = { x: q.mx, y: q.my }; q.splash = { x: q.mx, y: q.my, t: 14 }; G.audio.sfx('move'); }
        continue;
      }
      if (q.bite > 0) {                                          // it is under: now
        if (b === 'a') { if (HOST.gain('fish')) { q.got = true; HOST.doer('fish'); f.poleWear = (f.poleWear || 0) + 1; const big = bigCatch(); { const sh = !raftOn() && hereShoal(); if (sh) shoalTake(sh, 1); } G.audio.sfx('win'); G.unlock('pole'); q.over = { t: 70, text: big ? 'A BIG ONE!' : 'A FISH!' }; q.n = 1 + big; } else q.over = { t: 70, text: 'NO ROOM' }; f.biteNext = nextBite(); q.bite = 0; continue; }
        if (--q.bite <= 0) { f.biteNext = nextBite(); G.audio.sfx('bump'); q.splash = { x: q.float.x, y: q.float.y, t: 14 }; q.missed = 90; }
      } else { if (q.missed > 0) q.missed--; if (b === 'a') { q.float = null; continue; }   // {A} with nothing on it: he pulls it in, to drop it again
        if (Date.now() >= f.biteNext) { q.bite = POLE.bite; G.audio.sfx('select'); } }
    }
    const got = q.got; fishBox.fishing = null; leftAt(f, 'biteAway'); G.input.clear(); HOST.wire.lastSent = ''; G.autosave();
    if (got) G.toast('FISH +' + (q.n || 1) + ((f.poleWear || 0) >= POLE.lasts ? '. THE POLE IS WORN OUT' : ''));
  }
  addEventListener('pointerdown', e => {                          // a tap is {A} with the pole: it drops the float there, or strikes
    const q = fishBox.fishing; if (!q || !q.pole || e.target !== G.cv) return;
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (!q.float && y >= WATER.y0 - 6 && y <= WATER.y1 + 6) { q.mx = Math.max(WATER.x0, Math.min(WATER.x1, x)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, y)); }
    q.tap = true; e.stopPropagation(); e.preventDefault();
  }, true);
  /* WHAT THE FISHING LOOKS LIKE IS NOT HERE (Tom, 2026-12-09: "the art and animations and visuals are separated from the data and the way
     that we control everything"). This file keeps the rules and the state of a trip (the mark, the fish, the throw, the float, the bite);
     story_art.js draws it (G.survivorFishView), and can be swapped without touching a rule. */
  G.overlays.push(function drawFishing() { const q = fishBox.fishing; if (q && G.survivorFishView) G.survivorFishView(q, { FISH, WATER }); });

  /* THE FISH TRAP (Tom, 2026-12-10, 01:25 to 01:37). Set on the shore beside the water, it catches with nobody there: the one piece of gear whose
     wait runs while you are away. It holds 2. It fills on the reversed curve ("the first fish comes a little sooner, second fish will take
     longer"): the first after TRAP.gaps[0] game days, the second TRAP.gaps[1] after that, counted from when it was last emptied. Where a shoal
     is beside it, both waits are as short as a shoal makes any wait, and its fish come out of the shoal's own six. Worn out after TRAP.lasts
     fish ("set the trap to wear out a little faster"), it becomes a heap to put right for half its price, like anything broken. Its fish pay
     whoever empties it as doer points (the catch is theirs to carry home). It stands in the shallows close to shore, a bobber over it (Tom,
     11:11: "in the water. Close to shore. Not on the beach"; "there should be a bobber"). */
  const TRAP = CAT.TUNE.trap;
  const trapSea = c => { if (seaTile(G.islandGround(c.x, c.y))) return c; for (let r = 1; r <= 2; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const q = { x: c.x + dx, y: c.y + dy }; if (seaTile(G.islandGround(q.x, q.y))) return q; } return null; };   // the water beside it: within two tiles (the sand at the water's very edge is a shoreline tile, where nothing can stand)
  const trapShoal = c => { const s = trapSea(c); return s ? shoalAt(s.x, s.y) : null; };
  function trapFish(c, now) { if (c.kind !== 'trap' || !c.t) return 0; const m = trapShoal(c) ? SHOAL.fast : 1, w0 = TRAP.gaps[0] * HOST.DAY_MS * m, w1 = TRAP.gaps[1] * HOST.DAY_MS * m, a = now - c.t;
    return a >= w0 + w1 ? 2 : a >= w0 ? 1 : 0; }
  G.survivorTrapFish = c => trapFish(c, Date.now());
  async function trapUse(c) { const now = Date.now(), n = trapFish(c, now); if (!n) return say('The fish trap. Nothing in it yet.');
    let got = 0; while (got < n && HOST.gain('fish')) got++; if (!got) return G.toast('BACKPACK FULL');
    HOST.doer('fish', got); HOST.deed('food', got); G.audio.sfx('win'); G.toast('FISH +' + got);
    if (trapTake(c, got, n, now)) G.toast('THE TRAP IS WORN OUT');
    HOST.liftAt(c); HOST.layAt(c, HOST.thingTile(c)); HOST.crewSave(); HOST.wire.lastSent = ''; G.autosave(); }
  /* got of the n fish in it taken out (by a player, or a computer player on the host's page): the shoal gives them up, the clock starts again,
     it wears; worn out, it becomes a heap. Says whether it wore out. */
  function trapTake(c, got, n, now) { const sh = trapShoal(c); if (sh) shoalTake(sh, got);
    const m = sh ? SHOAL.fast : 1; c.t = got < n ? now - TRAP.gaps[0] * HOST.DAY_MS * m : now;   // (a fish left in it stays: the first wait is already done)
    c.wear = (c.wear || 0) + got; if (c.wear < TRAP.lasts) return false;
    const need = {}, B = CAT.BUILDS.trap; Object.keys(B.needs).forEach(k => { need[k] = Math.ceil(B.needs[k] * TRAP.mend); }); Object.assign(c, { kind: 'site', makes: 'trap', heap: true, need, got: {}, by: 'WEAR' }); delete c.t; delete c.wear; return true; }
  G.survivorTrapTake = (c, got) => trapTake(c, got, trapFish(c, Date.now()), Date.now());
  return { fishBox, FISH, seaTile, fish, netCast, poleFish, trapFish, trapUse, trapSea };
};
