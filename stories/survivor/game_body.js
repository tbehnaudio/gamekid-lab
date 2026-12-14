/* THE BODY: BELLY, THIRST, NIGHT (split out of data.js, 2026-12-10: one subject, one file). How the belly and thirst drain,
   what eating and drinking do, the well, and when it is night. Rules only: the pictures are in story_art.js, the numbers
   in catalog.js (TUNE.belly, thirst, night, well). data.js calls this where the lines used to stand (window.SURVIVOR_G_BODY),
   so everything runs in the order it always did. HOST: what this file reads of data.js. */
window.SURVIVOR_G_BODY = function (HOST) {
  'use strict';
  const G = window.G; const CAT = window.SURVIVOR_CATALOG;  const say = (t, o) => G.say(t, o);
  /* ---------------- the belly (Tom, 2026-12-02) ----------------
     "The fuller you keep the character the higher score rate you get. Empty stomach just means no score building."
     - Eating fills the belly. It drains by itself, in real time, whether the game is open or not.
     - FOOD COMES IN LEVELS: the level is how high that food can fill the belly. Low: coconut, cassava. High: fish, snail (the
       best you can earn by your own work: the top of the standard bar). Special: chicken, egg (reward food, from the host):
       the only food that goes past full, into the green zone.
     - The player sees the STANDARD BAR, low and high. Green shows only after special food, and it drains first.
     - The food score is how full you were, added up over time. It is the host's to see.
     - NOT DECIDED, so they are numbers in one place, BELLY, for Tom to turn: how long a full belly lasts (his sketch said 2
       hours), and the shape of the drain (his sketches draw it fast at the top with a slow tail; that is what is used).
     Not eating never punishes anyone: an empty belly only earns nothing. */
  /* THE NUMBERS (Tom, 2026-12-02, after talking the economy through: "players have to eat like 2 times a day. And a hard core
     player maybe like 4 or 5 to stay in that full zone ... tough but not needlessly annoying. But also not abundant.").
     All of it is here to be turned later.
     - The belly lasts BELLY.hours from full to empty.
     - It goes in HALF STEPS ("I think belly should go half steps too"): 0, half low, low, half high, high (full), half green,
       green. The number of a step is also what it earns: points an hour.
     - Raw food is worth less and cooking boosts it ("could some food be eaten raw for less points and cooking boosts it").
       Snail and fish are the same ("snail and fish maybe should be equivalent"). Cassava and chicken cannot be eaten raw.
     - cook: minutes in the pot (the pot and the fire are the next thing to be built; the numbers wait here). */
  /* Worked out against Tom's target (two meals a day for an ordinary player, four or five to stay in the upper half): from
     full, about 2 hours on FULL, 2.5 on HALF HIGH, 3 on LOW, 4 on HALF LOW. One good meal is worth about 13 points; two a
     day earns about 25; five a day about 40. */
  /* THE GAME DAY (Tom, 2026-12-08, the slinky: "If we have everything run on game days, then we can take that almost like a slinky ... and
     put it between any number of real days"). A season has one number: how many real hours a game day lasts (season.clock.gameDay; 24
     unless the host sets it). Everything that runs on the clock stretches by K = that / 24: hunger, thirst, how long wood burns, what
     grows back, a rock's "today". Points are paid by the game hour, so a season scores the same however long it runs. What is done at
     the screen does not stretch: cooking minutes, walking, the sky's day and night. It is read when the page opens. */
  const GAMEDAY = (() => { try { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')) || {}, h = c.season && c.season.clock && c.season.clock.gameDay; return h > 0 ? +h : 24; } catch (e) { return 24; } })(), K = GAMEDAY / 24;
  G.SURVIVOR_GAMEDAY = { hours: GAMEDAY, k: K };
  const BELLY = K === 1 ? CAT.TUNE.belly : { hours: CAT.TUNE.belly.hours * K, steep: CAT.TUNE.belly.steep };   // hours from full to empty; how many times faster it drains when full than when nearly empty
  const FOOD = CAT.VIEWS.FOOD();                                 // each food's worth, raw and cooked, and its minutes in the pot (catalog.js, THINGS: food)
  const STEP_NAME = { 0: 'EMPTY', 0.5: 'HALF LOW', 1: 'LOW', 1.5: 'HALF HIGH', 2: 'FULL', 2.5: 'HALF GREEN', 3: 'GREEN' };
  G.SURVIVOR_BELLY = BELLY; G.SURVIVOR_FOOD = FOOD;
  /* inside, the belly is one number: 1 is the full standard bar, 1.5 is full with all the green on top. A step is half of
     that again: step = that number times two, rounded up to the next half. The drain: rate = a + b * fullness. */
  const kc = 1 / (BELLY.steep - 1), kb = Math.log(BELLY.steep) / BELLY.hours;
  const stepOf = v => Math.max(0, Math.ceil(v * 4 - 1e-9)) / 2;
  function belly(now) {                                          // bring the belly up to date; returns { v, t, fed: the score so far }
    const f = HOST.F(), t = now || Date.now(); if (!f.belly) f.belly = { v: 0, t, fed: 0 };
    const B = f.belly; let h = Math.max(0, (t - B.t) / 3600000); B.t = t; if (G.survivorJuror) return B;   // JUROR MODE (2026-12-14): nothing drains at Ponderosa
    while (h > 0 && B.v > 0) {                                   // step by step down: each step earns its own points for as long as he was on it
      const lvl = stepOf(B.v), edge = Math.max(0, (lvl - 0.5) / 2), tEdge = Math.log((B.v + kc) / (edge + kc)) / kb, d = Math.min(h, tEdge);
      B.fed += lvl * d / K; B.v = d >= tEdge ? edge : (B.v + kc) * Math.exp(-kb * d) - kc; h -= d;
    }
    return B;
  }
  G.survivorBelly = belly; G.survivorStep = () => stepOf(belly().v);
  G.survivorEat = one => eat(one);   // (tests: eat one thing by its key, e.g. 'fish_c')
  async function eat(one) {
    const f = HOST.F(), list = [];
    Object.keys(FOOD).forEach(id => {
      const d = FOOD[id];
      if (f[id + '_c'] > 0) list.push([id + '_c', HOST.WORD[id] + ', COOKED X' + f[id + '_c'], d.cooked]);
      if (d.open) { if (f[id + '_o'] > 0) list.push([id + '_o', HOST.WORD[id] + ', OPEN X' + f[id + '_o'], d.raw]); if (f[id] > 0) list.push([id, HOST.WORD[id] + ', WHOLE X' + f[id], -1]); }
      else if (f[id] > 0) list.push([id, HOST.WORD[id] + ', RAW X' + f[id], d.raw]);
    });
    if (!list.length) return say('Nothing to eat in your backpack.');
    const i = one ? list.findIndex(q => q[0] === one) : await G.ask(list.map(q => q[1]), { ui: 'journal', rows: Math.min(list.length, 6) });
    if (i < 0) return;
    let [key, , lvl] = list[i];
    if (lvl === -1) {                                            // a whole coconut: it has to be opened
      if (!HOST.cut()) return say('It is shut tight. Bash it open on a rock, or use the machete.');
      f[key]--; key = key + '_o'; f[key] = (f[key] || 0) + 1; lvl = FOOD.coconut.raw;
    }
    if (!lvl) return say('That has to be cooked first.');
    const B = belly();
    if (stepOf(B.v) >= lvl) return say('You are too full for that. It would not fill you any more.');
    f[key]--; B.v = lvl / 2; G.audio.sfx('select'); HOST.wire.lastSent = '';
    G.toast('BELLY: ' + STEP_NAME[lvl] + '. ' + lvl + ' AN HOUR');
    G.autosave();
  }
  /* the belly on the player's screen: the standard bar, and green past its end after special food */
  /* THE WEDGE (Tom, 2026-12-02: "make the food bar a wedge shape like I had before ... Do A. That's sweet. Then as the level
     drops the bar goes down too"). His sketch: tall on the left, a thin tail on the right. Six cells, a half step each; the two
     tallest are the green ones and only show while there is green. What is filled is what is left of the meal, and it empties
     from the tall end. The cell being used up sinks as it goes, so the bar is always moving, not only at each half step. */
  /* SMALL, IN THE CORNERS (Tom, 2026-12-02: "Food bar can be fairly small up in the upper left corner ... and maybe the item
     that you're holding shows up on the right side, the right corner"; "Your backpack could be in upper right too. Pack in
     the most right slot ... as things come in, they slot next to it to the left"). The wedge sits small in the top left
     corner. The backpack and what you are holding (a tribe tool from its rack, or one the host gave) show top right. */
  /* the toast sits below the corners (Tom, 2026-12-03: the food bar "looks like ... is in front of something": a message at the top
     covered it). Survivor's own place for the toast box; one set in the Menu Editor still wins. */
  { const D = G.DRAWN = G.DRAWN || {}, k = 'story/survivor/ui/toast'; if (!D[k]) D[k] = '-,17,-,-'; }
  /* ---------------- WATER AND THIRST (Tom, 2026-12-04; built 2026-12-05) ----------------
     "Let's put a thirst bar anyway." "Yes, simple." It works like the belly: it drains over time, a drink fills it, and it earns
     points while it is up. "The thirst bar needs to not be a consistent score ... when it's full, it gives you more points, and
     as it goes down, you get less. So it's a moving rate": three levels, high, medium, low, as the fire has.
     - THE CANTEEN: everyone starts with one, EMPTY ("And an empty canteen"). It is its owner's: it lives in the backpack and is
       never set down. A well fills it. A drink (the backpack, the canteen, A) empties it and fills your thirst to the top.
     - THE WELL: face it, press A: the canteen is filled.
     - RICE needs one canteen of water in the pot (the fire's own choices).
     THE NUMBERS ARE CLAUDE'S, small so that food stays the main thing (Tom): a full thirst lasts THIRST.hours, and pays
     THIRST.pts an hour at low, medium, high. Three drinks a day earns about 3.6 points; never letting it drop about 7. Food
     earns about 25 on two meals. Not drinking never punishes anyone: an empty thirst only earns nothing. */
  const THIRST = K === 1 ? CAT.TUNE.thirst : { hours: CAT.TUNE.thirst.hours * K, pts: CAT.TUNE.thirst.pts.map(p => p / K) }, THIRST_NAME = ['EMPTY', 'LOW', 'MEDIUM', 'HIGH'];
  G.SURVIVOR_THIRST = THIRST;
  const lvlOfThirst = v => Math.max(0, Math.min(3, Math.ceil(v * 3 - 1e-9)));
  function thirst(now) {                                         // bring the thirst up to date; returns { v, t, fed: the score so far }
    const f = HOST.F(), t = now || Date.now(); if (!f.thirst) f.thirst = { v: 0, t, fed: 0 };
    if (!f.gotMap) { f.gotMap = 1; f.map = 1; }                  // and a map (2026-12-07: a thing like any other now)
    if (!f.gotCanteen) { f.gotCanteen = 1; if (!(f.canteen || 0) && !(f.canteen_f || 0)) f.canteen = 1; }   // everyone starts with a canteen, empty
    const T = f.thirst; let h = Math.max(0, (t - T.t) / 3600000); T.t = t; if (G.survivorJuror) return T;   // (juror mode)
    while (h > 0 && T.v > 0) { const lvl = lvlOfThirst(T.v), edge = (lvl - 1) / 3, tEdge = (T.v - edge) * THIRST.hours, d = Math.min(h, tEdge); T.fed += THIRST.pts[lvl] * d; T.v = d >= tEdge ? edge : T.v - d / THIRST.hours; h -= d; }
    return T;
  }
  const thirstLvl = () => lvlOfThirst(thirst().v);
  G.survivorThirst = thirst; G.survivorThirstLvl = thirstLvl;
  function drink() {
    const f = HOST.F(); if (!(f.canteen_f > 0)) return false;
    f.canteen_f--; f.canteen = (f.canteen || 0) + 1; thirst().v = 1; G.audio.sfx('select'); HOST.wire.lastSent = ''; G.toast('THIRST: HIGH. ' + THIRST.pts[3] + ' AN HOUR'); G.autosave(); return true;
  }
  G.survivorDrink = drink;
  async function wellUse() {
    const f = HOST.F(); thirst();
    if (f.packAt) return say('Your backpack is not with you.');
    if (f.hand && /^bucket/.test(f.hand)) { if (f.hand === 'bucket_2') return G.toast('THE BUCKET IS FULL'); f.hand = 'bucket_2'; G.audio.sfx('win'); G.toast('BUCKET FULL'); HOST.wire.lastSent = ''; G.autosave(); return; }   // THE BUCKET fills at the well by hand (Tom, 2026-12-13, 19:28): both loads at once
    if (f.hand === 'canteen') { f.hand = 'canteen_f'; HOST.deed('water'); G.audio.sfx('win'); G.toast('CANTEEN FULL'); HOST.wire.lastSent = ''; G.autosave(); return; }
    if (f.hand === 'canteen_f') return G.toast('YOUR CANTEEN IS FULL');
    if (f.canteen > 0) { f.canteen--; f.canteen_f = (f.canteen_f || 0) + 1; G.audio.sfx('win'); G.toast('CANTEEN FULL'); HOST.wire.lastSent = ''; G.autosave(); return; }
    if (f.canteen_f > 0) return G.toast('YOUR CANTEEN IS FULL');
    return say('A well. You have no canteen.');
  }
  /* NIGHT ON THE SCREEN (Tom, 2026-12-07: "Industry standard for switching to night time in a game like this"). The way top-down pixel
     games do it: the island is tinted, not blacked out, so it can still be walked; warm at dusk, then a deep blue; a soft, flickering
     glow round every fire, lit trail torch, torch in the hand and Tribal torch; the change a slow fade, never a snap. The clock is the
     season's (schedule.js, island). Drawn over the world and under everything on top of it (the belly, the pack, the map stay as they
     are). Colours and glow sizes are Claude's (NIGHT). */
  const NIGHT = CAT.TUNE.night;                                  // (catalog.js, TUNE.night)   // the full-night tint (multiplied), the dusk tint, the light's colour; glow radius in tiles by fire level, for a torch; flicker in dots
  G.SURVIVOR_NIGHT = NIGHT;
  const nightNow = () => { const SC = window.SURVIVOR_SCHEDULE, S = HOST.crew.season; return SC && S && S.begun ? SC.island(S, Date.now()) : null; };
  G.survivorNight = nightNow;
  function drawNight() {
    if (G.state.scene !== 'world' || !G.cam || !G.map || !G.map.world || !G.at) return;
    const N = nightNow(); if (!N || N.dark <= 0.005) return;
    const wx = G.map.world, lights = [], glow = (tx, ty, r, dim) => lights.push([tx - wx.x0, ty - wx.y0, r, tx * 3 + ty, dim ? 1 : 0]);   // the rules say where a light is and how big; story_art.js paints the dark
    const now = Date.now();
    (HOST.crew.things || []).forEach(c => { if (c.kind !== 'firepit' || c.map !== 'world') return; const l = HOST.lvlAt(c, now); if (l > 0) glow(c.x, c.y, NIGHT.fire[Math.min(3, l) - 1]); });
    HOST.ground().forEach(g => { if (g.map === 'world' && g.item === 'ttorch_l') glow(g.x, g.y, NIGHT.torch); });
    const P = G.player, fx = P ? P.tx + (P.moving ? P.mx * Math.round(P.prog) / 16 : 0) : 0, fy = P ? P.ty + (P.moving ? P.my * Math.round(P.prog) / 16 : 0) : 0;   // where you are drawn, between squares as you walk: a light you carry glides with you (Tom, 2026-12-12: "it jumps from square to square it needs to be smooth")
    if (P && (HOST.F().hand === 'ttorch_l' || HOST.F().hand === 'torch_l')) glow(wx.x0 + fx, wx.y0 + fy, NIGHT.torch);
    if (P && typeof HOST.ts === 'function' && HOST.ts()) { const mx = wx.x0 + P.tx, my = wx.y0 + P.ty; if (HOST.ts().near(mx, my, HOST.ts().R + 12)) for (let y = my - 9; y <= my + 9; y++) for (let xx = mx - 10; xx <= mx + 10; xx++) { const q = HOST.ts().at(xx, y); if ((q && q[1] === 't') || q === 'Qo') glow(xx, y, NIGHT.torch); } }
    /* A DARKER NIGHT THAT NEEDS LIGHT (Tom, 2026-12-11, 01:41: "a nice looking darkness that requires light ... you should still be able to
       see like silhouettes"). A dim circle round you (NIGHT.self); once it is NIGHT.hide dark, small things lying on the ground (pickups,
       snails, coconuts, stones) show only inside a light: outside it you see the land but not what is on it. */
    if (P) glow(wx.x0 + fx, wx.y0 + fy, NIGHT.self, true);   // (dim: you see your feet, not a glow)
    const covers = []; if (N.dark >= NIGHT.hide) { const c0 = G.cam || { x: 0, y: 0 }, tx0 = Math.floor(c0.x / 16) - 1, ty0 = Math.floor(c0.y / 16) - 1;
      for (let ty = ty0; ty < ty0 + 11; ty++) for (let tx = tx0; tx < tx0 + 12; tx++) { const id = G.map.t[ty] && G.map.t[ty][tx]; if (typeof id !== 'string' || id.indexOf('+') < 0) continue; const k = id.indexOf('+'), base = id.slice(0, k), item = id.slice(k + 1);
        if (G.ISLAND_ART[item] || !G.tiles[base]) continue;   // (whole-tile things, builds and the like, stay: only small things hide)
        if (lights.some(([lx, ly, r, ph, dim]) => !dim && (lx - tx) * (lx - tx) + (ly - ty) * (ly - ty) <= r * r)) continue; const near = P && Math.max(Math.abs(P.tx - tx), Math.abs(P.ty - ty)) <= NIGHT.shape; covers.push([tx, ty, base, near ? item : null]); } }   // (near you: a faint dark shape, not what it is; Tom, 2026-12-11, 02:08)
    G.survivorCovers = covers;   // (tests: what the dark covered this frame)
    G.SURVIVOR_VIEW.night({ dark: N.dark, dusk: N.dusk, lights, NIGHT, covers });
  }
  /* RAIN falls on the island when the host says so (crew.weather; catalog.js, rain). The rules say whether; story_art.js paints it. */
  G.survivorRain = () => CAT.rain.level(HOST.crew.weather, Date.now());   // 0 clear, 1 rain, 2 storm
  function drawRain() { if (G.state.scene !== 'world' || !G.map || !G.map.world) return; const l = G.survivorRain(); if (l) G.SURVIVOR_VIEW.rain(l); }
  window.addEventListener('load', () => { const i = G.overlays.findIndex(f => f.name === 'drawThirst'); G.overlays.splice(i < 0 ? G.overlays.length : i, 0, drawRain, drawNight); });   // over the world, under the belly and the rest
  G.overlays.push(function drawThirst() {                        // small, under the belly: three cells, water in as many as the level
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam || G.survivorJuror) return; const lvl = thirstLvl();
    G.SURVIVOR_VIEW.thirst(lvl);   // (the picture: story_art.js)
  });
  G.overlays.push(function drawBelly() {
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam || G.survivorJuror) return;   // JUROR MODE (Tom, 2026-12-14: "that just switches off and they'll just go into juror mode"): no bars
    const v = belly().v, half = v * 4, filled = Math.ceil(half - 1e-9), base = 11;
    /* LIKE A PHONE'S SIGNAL BARS, AND CLEAN (Tom, 2026-12-06: "The belly bar needs to be like a cell signal and clean"; "I think I like
       the food belly bar when it is actually divided up cleanly into actual bars, not like one outline"). This replaces the one
       outlined wedge of 3 December. Separate bars, short to tall from left to right, a gap between each. A bar is there or it
       is not: one for each half step of the belly, four when full. Past full, a fifth and sixth stand in green. An empty bar
       is only its foot, so the island still shows through. */
    /* Since 2026-12-10 the four bars are always there as frames and the top one's fill sinks as the belly drains (story_art.js, belly). */
    G.SURVIVOR_VIEW.belly(filled, base, half - (filled - 1));   // (the picture: story_art.js) the last number: how much of the top bar's band is left
    /* in the top right: the backpack in the outside slot while it is on you, then what is in your hands, each new thing
       slotting in to its left. Set the backpack down and its slot goes; the rest move out to the edge. */
    let hx = 160 - 2 - 12;
    const slot = id => { G.SURVIVOR_VIEW.toolSlot(hx, id); hx -= 13; };   // (the picture: story_art.js)
    /* no backpack slot: the console's own backpack button says it (Tom, 2026-12-03: "a little symbol in the upper right corner ... I don't really understand what that does") */
    Object.keys(HOST.SMART_WORD).forEach(t => { if (HOST.hasTool(t)) slot(t); });
  });

  /* LIZARDS AND SNAKES (Tom, 2026-12-11, 01:50 to 02:06: "Lizard is a good idea"; "Lizards and snakes ... show up"; "make the lizards skittish
     so you can't actually catch them ... they'll just like run up to you within grabbing distance, but as soon as you try to grab them, they
     run away"; a snake slides across your path, "Yes, that's how I imagine it"). Life on the island, by day, each player's own (not shared,
     nothing to score): now and then a lizard scurries up and waits beside you, and darts off the moment you press {A} at it; or a snake
     slides across your path and away. Neither can be caught. Numbers: TUNE.critters (C). The pictures: story_art.js, critter. */
  const CR = CAT.TUNE.critters; let crit = null; const critStill = { at: '', t: Date.now() }; let nextCrit = Date.now() + 1000 * (CR.every[0] + Math.random() * (CR.every[1] - CR.every[0]));
  const plainAt = (x, y) => { const t = G.map && G.map.t[y] && G.map.t[y][x]; return typeof t === 'string' && 'sgpGqy'.includes(t) && t.length === 1; };
  function critSpawn(kind) {
    const P = G.player; if (!P || !G.map || !G.map.world) return false; const r = CR.near[0] + Math.floor(Math.random() * (CR.near[1] - CR.near[0] + 1));
    for (let k = 0; k < 30; k++) { const a = Math.random() * 6.2832, x = Math.round(P.tx + Math.cos(a) * r), y = Math.round(P.ty + Math.sin(a) * r); if (!plainAt(x, y)) continue;
      if (kind === 'snake') { const dx = Math.sign(P.tx - x) || 1; crit = { kind, x, y, vx: dx * 0.06, vy: 0, left: 2 * r + 2, t: 0 }; }
      else crit = { kind: 'lizard', x, y, t: 0, wait: 0 };
      return true; }
    return false;
  }
  G.survivorCritterSpawn = critSpawn; G.survivorCritter = () => crit;   // (tests)
  function critGone() { if (crit && crit.key) delete G.OBJECTS[crit.key]; crit = null; nextCrit = Date.now() + 1000 * (CR.every[0] + Math.random() * (CR.every[1] - CR.every[0])); }
  function critFlee() { if (!crit || crit.kind !== 'lizard') return; const P = G.player, dx = crit.x - P.tx, dy = crit.y - P.ty, n = Math.hypot(dx, dy) || 1; if (crit.key) delete G.OBJECTS[crit.key]; crit.key = null; crit.flee = { vx: dx / n * 0.3, vy: dy / n * 0.3, left: 7 }; G.audio.sfx('move'); }
  G.survivorCritterGrab = critFlee;
  G.survivorCritterAhead = () => { if (!crit || crit.kind !== 'lizard' || crit.flee || !crit.key) return false; const P = G.player, gx = P.tx + ({ left: -1, right: 1 }[P.dir] || 0), gy = P.ty + ({ up: -1, down: 1 }[P.dir] || 0); return Math.round(crit.x) === gx && Math.round(crit.y) === gy; };
  G.overlays.push(function critters() {
    if (G.state.scene !== 'world' || !G.map || !G.map.world || !G.player) return; const N = nightNow(), dark = N ? N.dark : 0;
    const here = G.player.tx + ',' + G.player.ty + G.player.dir; if (here !== critStill.at) { critStill.at = here; critStill.t = Date.now(); }   // (they come out to someone standing still a while)
    if (!crit) { if (Date.now() >= nextCrit && Date.now() - critStill.t > 4000 && !G.dlg && !G.busy && !G.listUI && dark < 0.3) { if (!critSpawn(Math.random() < CR.snake ? 'snake' : 'lizard')) nextCrit = Date.now() + 15000; } return; }
    const P = G.player; crit.t++;
    if (crit.kind === 'snake') { crit.x += crit.vx; crit.left -= Math.abs(crit.vx); if (crit.left <= 0) return critGone(); }
    else if (crit.flee) { crit.x += crit.flee.vx; crit.y += crit.flee.vy; crit.flee.left -= 0.3; if (crit.flee.left <= 0) return critGone(); }
    else { const gx = P.tx + ({ left: -1, right: 1 }[P.dir] || 0), gy = P.ty + ({ up: -1, down: 1 }[P.dir] || 0), tx = plainAt(gx, gy) ? gx : P.tx + 1, ty = plainAt(gx, gy) ? gy : P.ty, dx = tx - crit.x, dy = ty - crit.y, d = Math.hypot(dx, dy);
      if (d > 0.05) { crit.x += dx / d * Math.min(d, 0.07); crit.y += dy / d * Math.min(d, 0.07); if (crit.key) { delete G.OBJECTS[crit.key]; crit.key = null; } }
      else { crit.x = tx; crit.y = ty; const key = G.mapId + ':' + tx + ',' + ty; if (crit.key !== key) { if (crit.key) delete G.OBJECTS[crit.key]; if (!G.OBJECTS[key]) { G.OBJECTS[key] = async () => critFlee(); crit.key = key; } } crit.wait++; if (crit.wait > CR.lizardWait * 60) critFlee(); } }   // (it comes to the spot in front of you: within grabbing distance)
    if (Math.abs(crit.x - P.tx) > 12 || Math.abs(crit.y - P.ty) > 10) return critGone();
    const a = G.at(Math.floor(crit.x), Math.floor(crit.y)); G.SURVIVOR_VIEW.critter(crit.kind, a.x + (crit.x % 1) * 16, a.y + (crit.y % 1) * 16, crit.t, crit.kind === 'snake' ? (crit.vx < 0 ? 'left' : 'right') : null);
  });
  return { GAMEDAY, K, BELLY, FOOD, STEP_NAME, stepOf, belly, eat, THIRST, THIRST_NAME, thirst, thirstLvl, drink, wellUse, NIGHT };
};
