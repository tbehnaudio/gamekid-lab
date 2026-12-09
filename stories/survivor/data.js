/* data.js - STORY (Survivor test island), sketch 2. A first walkable sketch of Tom's Survivor-style game:
   four rooms, a clue in tree mail, a hidden way through the bushes, an idol that takes effort to find,
   and a backpack you carry, set down and must keep track of. One player. No production screens, no
   online play and no Discord yet. The full vision is in stories/survivor/DESIGN.md.

   Ideas from that page that are tried here for real:
     - FINDING TAKES EFFORT. Nothing is found by bumping into it. You stand at a thing and work at it
       (three shakes of a bush, three pulls of bamboo) before it gives anything up.
     - THE BACKPACK IS A THING IN THE WORLD, not a menu. You wear it on your back. What you find goes in it
       only if it is with you.
     - THINGS FALL TO THE GROUND. A coconut shaken loose drops, bounces and lies there, and it is in the way
       until you pick it up: face it and reach for it (A2, or A). Picking up by walking into a thing is kept
       as a switch for each kind of thing (WALK_OVER below); nothing uses it right now.
     - ANGLES. The island is not all square corners: trails, the shore and the edge of the jungle run on
       a slant, and you can walk on a slant too (two arrow keys, or the stick at 45 degrees). */
(function () {
  'use strict';
  const G = window.G;
  const CAT = window.SURVIVOR_CATALOG;                           // THE CATALOGUE (catalog.js): every thing and every number of the economy is defined there, once; the tables below are its views
  const C = G.C;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;
  G.overlays = G.overlays || [];

  /* ---------------- how people look ---------------- */
  /* the hero wears a buff: a band of the tribe's color round the head. The buff is one of the shared clothes now (src/templates.js) */
  G.STYLES = {
    you:  { id: 'you',  cloth: C.SK, hair: C.WN, legs: C.IN, addons: [['buff', C.RB]] },
    host: { id: 'host', cloth: C.IN, hair: C.IN, legs: C.IN, trim: C.PW, addons: ['zorro'] },   // black hair under a black hat, a grey belt (Tom, 2026-12-03)   // the host is ZORRO (Tom, 2026-12-03): see the add-on below
    crew: { id: 'crew', cloth: C.AY, hair: C.IN, legs: C.IN },
    pilot: { id: 'pilot', skin: C.WN, cloth: C.WN, hair: C.IN, legs: C.TL }      // the boat's driver: always in the boat, at the motor; "a generic island worker. Maybe with their shirts off" (Tom, 2026-12-03)
  };

  /* ---------------- tiles ---------------- */
  const HUT = [0, 1, 2, 3, 4, 5].map(k => 'H' + k), BURE = [0, 1, 2, 3, 4, 5].map(k => 'Hb' + k);   // the six tiles of the shelter, and of a village house (story_art.js)
  G.SOLID = new Set('#tbBOmPwvWrHfMFXSLRKDVANC'.split('').concat(['vs', 'vw', 've', 'Pg', 'Vg', 'Y', 'Yg', 'z', 'zg', 'Tv', 'Tb', 'Tl', 'rk', 'Px', 'Pgx', 'Ns'], HUT, BURE));   // Pg Vg Tv Tb Tl rk: the real set's own plants and rock (story_art.js)
  G.ENCOUNTER = new Set();
  /* for the iso view (src/engine_draw.js): which tiles are things standing on some ground, and which are blocks with height */
  G.STANDING = { t: 'g', b: 'g', B: 'g', O: 'g', m: 'g', A: 'g', P: 's', Px: 's', Pgx: 'g', V: 's', M: 's', F: 's', S: 's', r: 's', f: 'p', X: 'p', D: 'w', N: 'g' };
  G.BLOCKS = { '#': { h: 13, side: 'leaves' }, C: { h: 15, side: 'rock' }, H: G.SURVIVOR_HUTS.shelter };                       // thick jungle: a wall of leaves. Huts are buildings: what they are made of is in story_art.js
  HUT.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.shelter; }); BURE.forEach(id => { G.BLOCKS[id] = G.SURVIVOR_HUTS.bure; });

  /* The backpack, worn: a named add-on on the shared person template, so anyone can wear one. All of it shows from
     behind, its side from the side, only the straps from the front. The hero with it on is a style of its own
     (you_pack) so the sprite store keeps both looks. */
  G.addAddon('backpack', function (p, dir, f, m) {
    const y = m.bodyY;                                           // the shoulders
    if (dir === 'up') { p.rect(4, y, 8, 7, C.IN); p.rect(5, y + 1, 6, 5, C.AM); p.rect(5, y + 1, 6, 1, C.BT); p.rect(6, y + 3, 4, 2, C.WN); p.rect(7, y + 3, 2, 1, C.BT); }
    else if (dir === 'down') { p.rect(6, y, 1, 3, C.WN); p.rect(9, y, 1, 3, C.WN); [3, 12].forEach(x => { p.px(x, y + 1, C.IN); p.rect(x, y + 2, 1, 2, C.AM); p.px(x, y + 4, C.IN); }); }
    else { const x = dir === 'left' ? 11 : 2, inner = dir === 'left' ? x : x + 1; p.rect(x, y, 3, 7, C.IN); p.rect(inner, y + 1, 2, 5, C.AM); p.rect(inner, y + 1, 2, 1, C.BT); p.rect(dir === 'left' ? 9 : 6, y, 1, 2, C.WN); }
  });
  /* THE HOST IS ZORRO (Tom, 2026-12-03: "Can you update my host character to be Zorro?"). Drawn in code from the 1919 story's own
     description, nothing from a film: all in black, a flat wide black hat, a black mask across the eyes, a black cape, and a
     sword at his side. A thin pale edge keeps the cape from melting into the clothes. */
  G.addAddon('zorro', function (p, dir, f, m) {
    const t = m.top, y = m.bodyY, sway = f ? 1 : 0;
    if (dir === 'up') { p.rect(3, y, 10, 9, C.IN); p.rect(3, y + 8, 10, 1, C.PW); p.px(3 + sway, y + 9, C.IN); p.px(12 - sway, y + 9, C.IN); }        // the cape, from behind
    else if (dir === 'down') { p.rect(3, y + 1, 1, 7, C.IN); p.rect(12, y + 1, 1, 7, C.IN); p.px(3, y + 8, C.PW); p.px(12, y + 8, C.PW); p.px(13, y + 4, C.PW); p.rect(13, y + 4, 1, 5, C.PW); }   // its edges either side, the sword down his left
    else { const back = dir === 'left' ? 11 : 2, edge = dir === 'left' ? 13 : 2; p.rect(back, y, 3, 8 + sway, C.IN); p.rect(edge, y + 1, 1, 7 + sway, C.PW); p.rect(dir === 'left' ? 4 : 11, y + 5, 1, 5, C.PW); }   // the cape out behind; the sword's blade at his hip
    p.rect(2, t + 1, 12, 1, C.IN); p.rect(5, t - 1, 6, 2, C.IN);                                              // the hat: a wide flat brim and a low flat crown, all black (Tom: "Zorro's hat and his bandana need to be black")
    if (dir === 'down') { p.rect(5, t + 3, 6, 1, C.IN); p.px(6, t + 3, C.CR); p.px(9, t + 3, C.CR); }                                     // the mask, the eyes showing through
    else if (dir === 'left') { p.rect(4, t + 3, 5, 1, C.IN); p.px(6, t + 3, C.CR); }
    else if (dir === 'right') { p.rect(7, t + 3, 5, 1, C.IN); p.px(9, t + 3, C.CR); }
    else p.rect(5, t + 3, 6, 1, C.IN);                                                                                                   // its tie, from behind
  });
  G.STYLES.you_pack = Object.assign({}, G.STYLES.you, { id: 'you_pack', addons: G.STYLES.you.addons.concat(['backpack']) });
  /* The boat (the real set: world.js, "the boat you ride"). A small open boat drawn round the person, who sits in
     it: an add-on like the backpack, so anyone can be put in one. Hull in the tribe's wood, a pale rim, a dark keel line. */
  G.addAddon('boat', function (p, dir, f, m) {
    const y = m.bodyY + 4, bob = f ? 1 : 0;                      // the hull covers him from the waist down; it rocks a dot as he moves
    if (dir === 'left' || dir === 'right') {
      p.rect(1, y + bob, 14, 5, C.IN); p.rect(2, y + bob, 12, 4, C.AM); p.rect(1, y + bob, 14, 1, C.BT); p.rect(3, y + 3 + bob, 10, 1, C.WN);
      const bow = dir === 'left' ? 0 : 15; p.rect(bow, y + bob, 1, 2, C.IN); p.px(dir === 'left' ? 1 : 14, y + 4 + bob, C.SK);
      p.rect(dir === 'left' ? 13 : 2, y - 2 + bob, 1, 3, C.WN);                                   // the tiller at the stern
    } else {
      p.rect(3, y + bob, 10, 6, C.IN); p.rect(4, y + bob, 8, 5, C.AM); p.rect(3, y + bob, 10, 1, C.BT); p.rect(5, y + 4 + bob, 6, 1, C.WN);
      if (dir === 'down') { p.rect(6, y + 6 + bob, 4, 1, C.IN); p.px(4, y + 5 + bob, C.SK); p.px(11, y + 5 + bob, C.SK); } else p.rect(6, y - 1 + bob, 4, 1, C.IN);   // the bow
    }
  });
  /* THE TRIBE BOATS (Tom, 2026-12-03: "real boats ... I want the design of these boats to be very nice and the little people to
     look very good in them"; "they kind of look maybe a little bit islandy but they're still kind of normal little fishing
     speedboats", "the boats might also just match the color of the tribe"). A Fijian open fibreglass boat with an outboard on
     the stern: the hull in the tribe's colour, a cream gunwale, a stripe down the side (red on a light hull, cream on a dark
     one), the bow raised, the motor's dark cowl hanging off the back. The tribe sits in a row inside, seen from the waist up.
     One picture for the host's map and for a player's own screen: G.longboatPic(styles, seats, dir, colour).
     styles: who is in it now (people's looks); seats: how long the boat is (a waiting boat has empty seats);
     dir: 'left' or 'right' (the bow); colour: the tribe's colour (a palette number) or null for a plain boat. */
  /* SNUG, WITH A PILOT (Tom, 2026-12-03: "they might be a little wide ... resized to be the bare minimum they need to be to fit all
     six tribe members plus a pilot"; "the pilot should be sitting in the boat waiting. just like in the show"). The boat is only as
     long as its seats: the pilot at the stern by the motor, then a seat a person, close together. The pilot is always in it,
     waiting at the shore too. */
  const boatPics = {}, SEAT = 8;
  /* ISLAND SHORTS (Tom, 2026-12-03: "can the little boat drivers have a little island colored shorts"): teal, with a pink and a yellow
     flower in the print. Sitting in the boat only the top of them shows, over the side. */
  function islandShorts(x, px, py) {
    const P = G.PAL, d = (a, b, w, h, c) => { x.fillStyle = P[c]; x.fillRect(px + a, py + b, w, h); };
    d(5, 10, 6, 2, C.TL); d(6, 10, 1, 1, C.RO); d(9, 11, 1, 1, C.BT);
  }
  G.longboatPic = function (styles, seats, dir, col) {
    const n = Math.max(1, seats || 1, styles.length), key = styles.map(s => s.id).join(',') + '|' + n + '|' + dir + '|' + col;
    if (boatPics[key]) return boatPics[key];
    const P = G.PAL, hullC = col == null ? C.CR : col, light = [C.CR, C.LV, C.RO, C.SK, C.MT, C.BT, C.PE, C.AM].indexOf(hullC) >= 0;
    if (dir === 'up' || dir === 'down') return (boatPics[key] = endOn(styles, n, dir === 'down', hullC, light));
    const W = 1 + SEAT * n + 16 + 5, H = 21, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const r = (a, b, w, h, c) => { x.fillStyle = P[c]; x.fillRect(a, b, w, h); };
    const bowX = W - 1;
    r(4, 9, W - 10, 1, C.CR); r(4, 10, W - 9, 2, C.IN);                               // the far gunwale and the dark inside of the boat
    r(5, 10, W - 12, 1, C.WN);                                                          // the bench seats, in wood
    x.drawImage(G.sprite(G.STYLES.pilot, 'right', 0), 0, 0); islandShorts(x, 0, 0);    // the pilot at the stern, by the motor
    styles.forEach((s, k) => { x.drawImage(G.sprite(s, 'right', 0), 1 + SEAT * (k + 1), 0); });   // the tribe, stern to bow
    for (let row = 0; row < 8; row++) {                                                 // the near side of the hull, row by row
      const y = 12 + row, xl = 3 + Math.max(0, row - 5), xr = bowX - Math.max(0, row * 2 - 3) - (row === 0 ? 0 : 1);
      const c = row === 0 ? C.CR : row === 2 ? (light ? C.RB : C.CR) : row >= 6 ? C.IN : hullC;
      r(xl, y, xr - xl + 1, 1, c); r(xl, y, 1, 1, C.IN); r(xr, y, 1, 1, C.IN);
    }
    r(bowX - 5, 10, 4, 2, C.CR); r(bowX - 2, 9, 2, 1, C.CR); r(bowX - 1, 9, 1, 3, C.IN);   // the bow, raised
    r(0, 8, 3, 5, C.IN); r(1, 9, 1, 1, C.PW); r(1, 13, 2, 6, C.IN);                     // the outboard: its cowl, and its leg into the water
    r(bowX - 9, 20, 6, 1, C.CR); r(bowX - 4, 19, 2, 1, C.CR); r(2, 19, 1, 1, C.CR); r(0, 20, 5, 1, C.CR);   // white water at the bow and behind the motor
    let out = cv;
    if (dir === 'left') { out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d'); o.translate(W, 0); o.scale(-1, 1); o.drawImage(cv, 0, 0); }
    return (boatPics[key] = out);
  };
  /* THE OPENING'S TWO SHOTS (Tom, 2026-12-03: "showed the boats from the side, from the side view with the horizon to start, like
     they're on the water and there's three of them, and then you showed them on the water from above"). Drawn like the game, 160
     by 144, into any 2D canvas (the host's map shows them letterboxed; a player's screen can show them too). k runs 0 to 1.
       'side'  sky, a far-off line of islands, the sea; the tribes' boats race across it from left to right, side-on, one behind
               another, spray behind each
       'above' the open sea seen from above, rushing past; the boats side by side heading up the screen, a V of wake behind each;
               at the end the shallows and the sand come into view at the top */
  G.arrivalShot = function (x, shot, k, boats) {
    const P = G.PAL, r = (a, b, w, h, c) => { x.fillStyle = P[c]; x.fillRect(Math.round(a), Math.round(b), w, h); }, f = Math.round(k * 300);
    x.imageSmoothingEnabled = false;
    if (shot === 'side') {
      /* AN ART PASS ON THE SIDE VIEW (Tom, 2026-12-09: "I like everything ... do a bit of research on landscapes and apply pixel art effects
         to the mountains etc. Leave the structure how it is"). Nothing has moved: the same sky bands, clouds, four islands, sea and boats.
         What landscape pixel art does with them, in the game's own 16 colours:
           - the sky's bands meet in a dither (two colours in a pattern read as the tone between), with a rose glow low on the horizon
           - clouds have a lit top and a shaded, flat underside; thin streaks lie low and far
           - AIR: the farther a hill, the paler and bluer it is and the less it shows; its foot fades into the haze at the water
           - LIGHT from the left: the slopes facing it are warm, the slopes facing away go to cool shade, never just darker
           - the sea is paler at the horizon and deepens toward us; the islands lay a broken reflection on it; glints come and go. */
      const dth = (a, b, lvl) => { const m = (((a & 1) << 1) ^ ((b & 1) * 3)) & 3; return m < lvl; };   // a 2 by 2 ordered dither: lvl 0 (none) to 4 (all)
      const band = (y0, n, c0, c1) => { for (let j = 0; j < n; j++) { const lvl = Math.round((j + 1) * 4 / (n + 1)); for (let i = 0; i < 160; i++) r(i, y0 + j, 1, 1, dth(i, y0 + j, lvl) ? c1 : c0); } };
      r(0, 0, 160, 34, C.SK); r(0, 34, 160, 18, C.LV); r(0, 52, 160, 9, C.CR);                                              // the sky, paling to the horizon
      band(31, 4, C.SK, C.LV); band(49, 4, C.LV, C.CR); for (let j = 0; j < 4; j++) for (let i = 0; i < 160; i++) if (dth(i, 57 + j, j < 2 ? 1 : 2)) r(i, 57 + j, 1, 1, C.RO);   // ... each band into the next, and a rose glow at the horizon
      [[30, 44, 26], [118, 47, 34]].forEach(([cx, cy, w], i) => { const xx = ((cx - f * 0.02) % 200 + 200) % 200 - 30; r(xx, cy, w, 1, C.CR); r(xx + 5, cy + 1, w - 12, 1, C.RO); });   // thin streaks, low and far, hardly moving
      [[18, 12, 22], [96, 20, 30], [140, 8, 16]].forEach(([cx, cy, w], i) => { const xx = Math.round(((cx - f * (0.08 + i * 0.03)) % 190 + 190) % 190 - 20);   // clouds, drifting
        r(xx, cy, w, 3, C.CR); r(xx + 4, cy - 2, w - 9, 2, C.CR); r(xx + 7, cy - 3, Math.max(2, w - 17), 1, C.CR); r(xx - 2, cy + 1, 3, 2, C.CR); r(xx + w - 1, cy + 1, 3, 1, C.CR);   // a lit top, billowing
        r(xx + 1, cy + 3, w - 2, 1, C.LV); for (let j = 2; j < w - 2; j++) if (dth(xx + j, cy + 2, 2)) r(xx + j, cy + 2, 1, 1, C.LV); });   // a flat, shaded underside
      /* THE ISLANDS ON THE HORIZON (Tom, 2026-12-03: "a little bit more well drawn based on more references of realistic little
         islands ... and the little palm trees look more like little palm trees"). Drawn from how the Mamanuca islands look from a
         boat: steep green volcanic hills with ragged ridges, dark forest in the gullies, pale burnt grass on the open slopes, a
         rock face or two, a thin white beach at the water, and coconut palms along it, leaning out over the sand. Far ones are
         paler (the haze); the near one, the island they are heading for, slides a little as they come in. */
      const hill = (x0, w, h, seed) => { const hs = []; for (let i = 0; i < w; i++) { const t = (i + 0.5) / w, edge = Math.min(1, Math.min(t, 1 - t) / 0.12);
        const v = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.9)), 0.75) + 0.16 * Math.sin(t * 11 + seed) + 0.08 * Math.sin(t * 29 + seed * 3); hs.push(Math.max(0, Math.round(h * v * edge))); } return hs; };
      const palm = (px, py, ht, lean) => {                                       // a coconut palm: a thin trunk curving up, an umbrella of fronds drooping at the tips
        let tx = px; for (let j = 0; j < ht; j++) { tx = px + Math.round(lean * Math.pow(j / (ht - 1), 1.5)); r(tx, py - j, 1, 1, C.WN); }
        const cx = tx, cy = py - ht;
        [[-1, 0], [0, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [3, 0], [-1, -1], [1, -1], [-2, -1], [2, -1], [-4, 1], [4, 1], [-5, 2], [5, 2], [0, -1]]
          .forEach(([a, b]) => r(cx + a, cy + b, 1, 1, b < 0 ? C.MT : Math.abs(a) >= 4 ? C.TL : C.EM));          // sunlit on top, darker at the drooping tips
      };
      const hsh = (a, b) => { const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return n - Math.floor(n); };
      const island = (x0, w, h, seed, far, palms, hazy) => {
        x0 = Math.round(x0); const hs = hill(x0, w, h, seed), base = 60;
        hs.forEach((hh, i) => { if (!hh) return; const xx = x0 + i, top = base - hh + 1;
          if (far) { const dF = (hs[i + 1] || 0) - (hs[i - 1] || 0), rim = far === C.PW ? C.LV : C.CR;   // FAR OFF: a pale shape, a paler rim where the light catches the ridge, its foot lost in the haze
            for (let y = top; y < base; y++) { const dp = y - top, low = base - y; let c = far; if (dp === 0 && dF >= 0) c = rim; else if (far === C.PW && dF < 0 && dp >= 1 && dth(xx, y, 1)) c = C.SA; if (low === 1 && dth(xx, y, 2)) c = C.RO; r(xx, y, 1, 1, c); } return; }
          const d = (hs[i + 1] || 0) - (hs[i - 1] || 0);
          for (let y = top; y < base; y++) { const dp = y - top; let c = hsh(i + seed * 7, dp) < 0.2 ? C.TL : C.EM;     // forest canopy, flecked with shade
            if (dp > 1 && Math.sin((i - dp * 0.7) * 0.45 + seed * 2) < -0.62) c = C.TL;                         // a gully running down the slope
            if (d >= 0 && dp >= 2 && dp < hh * 0.7 && Math.sin((i + dp * 0.5) * 0.3 + seed) > 0.15) { const q = hsh(i, dp + 9); c = q < 0.45 ? C.BT : q < 0.75 ? C.MT : C.EM; }   // open burnt grass on a slope facing the sun, patchy
            if (d < -2 && hh > 6 && dp >= 1 && dp <= 4) c = C.WN;                                              // a rock face where it drops steeply
            if (d < 0 && dp >= 2 && c !== C.WN) { const deep = dp > hh * 0.45; if (dth(xx, y, deep ? 2 : 1)) c = hazy ? C.PW : C.SA; else if (c === C.EM && deep) c = C.TL; }   // the slope facing away from the light: cool shade, deeper toward its foot
            if (d > 0 && dp >= 1 && dp <= 2 && c === C.EM && dth(xx, y, 2)) c = C.MT;                          // the light catching the crowns just under a sunlit ridge
            if (hazy) c = c === C.TL ? C.EM : c === C.EM ? (dth(xx, y, 1) ? C.MT : C.EM) : c === C.WN ? C.PE : c;   // the middle island stands in more air: paler, with less in it
            if (y === base - 1) c = hazy ? C.EM : C.TL;                                                        // the shade of the trees along the shore
            r(xx, y, 1, 1, c); }
          r(xx, top, 1, 1, d > 0 ? C.BT : d === 0 ? C.MT : C.EM);                                              // the lit edge of the ridge, warm where it faces the sun
        });
        if (!far) { r(x0 + 1, 59, w - 2, 1, C.BT); r(x0 + 2, 60, w - 4, 1, C.CR); }                         // the beach: sand, then the white wash at the water
        (palms || []).forEach(([o, ht, lean]) => palm(x0 + o, 59, ht, lean));
      };
      /* MORE AIR, MORE PARALLAX (Tom, 2026-12-03: "a little more air between the islands to show more parallax"): open water between
         them, and each nearer one slides by faster than the one behind it. */
      island(-4 - k * 3, 30, 6, 2, C.LV); island(48 - k * 7, 20, 4, 5, C.PW);                                   // far off, pale in the haze
      island(84 - k * 15, 28, 9, 1, null, [[3, 5, -1], [24, 4, 1]], true);                                        // a nearer one, still in the haze
      island(136 - k * 34, 60, 17, 4, null, [[3, 6, -1], [7, 7, -2], [11, 5, -1], [47, 6, 1], [52, 7, 2], [56, 5, 1]]);   // the island they are heading for
      r(0, 61, 160, 83, C.SA); r(0, 61, 160, 2, C.TL); band(63, 3, C.TL, C.SA);                                             // the sea: pale at the horizon, deepening toward us
      [[84 - k * 15, 28, 1, C.EM], [136 - k * 34, 60, 3, C.EM]].forEach(([ix, w, n, c]) => { ix = Math.round(ix); for (let j = 0; j < n; j++) for (let i = 2 + j * 2; i < w - 2 - j * 2; i++) if (dth(ix + i + ((f >> 4) & 1), 62 + j, j ? 1 : 2)) r(ix + i, 62 + j, 1, 1, j ? C.TL : c); });   // the near islands lie broken on the water
      for (let i = 0; i < 14; i++) { const gx = (i * 47 + 9) % 160, gy = 62 + (i * 5) % 6; if (((f >> 3) + i * 3) % 7 < 2) r(gx, gy, 1 + (i & 1), 1, C.CR); }   // glints near the horizon, coming and going
      for (let i = 0; i < 40; i++) { const row = 64 + (i * 37) % 78, sp = 0.5 + (row - 61) / 40, xx = (((i * 53) - f * sp) % 170 + 170) % 170 - 5; r(xx, row, 3 + (i % 3), 1, row > 100 ? C.CR : C.TL); }   // the water sliding by, faster close up
      boats.forEach((b, i) => { const pic = G.longboatPic(b.styles, b.styles.length, 'right', b.col), y = 63 + i * 23, bx = -pic.width + k * (160 + pic.width + 40) - i * 22, bob = (f >> 3) + i & 1;   /* one behind another, a little apart */
        for (let j = 1; j < 6; j++) r(bx - j * 6, y + 17 + (j & 1), 4, 1, C.CR);                                            // the spray behind
        x.drawImage(pic, Math.round(bx), y + bob); });
    } else {
      r(0, 0, 160, 144, C.SA);
      for (let i = 0; i < 48; i++) { const xx = (i * 37) % 157, yy = ((i * 29 + f * 2.2) % 160) - 8; r(xx, yy, 3, 1, i % 3 ? C.TL : C.SK); }   // the sea rushing past below
      /* open water only (Tom, 2026-12-03: "it shows the shore, but then goes back to the water"): the shore first shows on the map */
      const n = boats.length;
      boats.forEach((b, i) => { const pic = G.longboatPic(b.styles, b.styles.length, 'up', b.col), bx = 80 + (i - (n - 1) / 2) * 40 - pic.width / 2, by = 60 - k * 14 + ((f >> 3) + i & 1);
        for (let j = 1; j < 9; j++) { const wy = by + pic.height + j * 4; r(bx + pic.width / 2 - 3 - j * 2, wy, 2, 1, C.CR); r(bx + pic.width / 2 + 1 + j * 2, wy, 2, 1, C.CR); }   // the V of wake
        x.drawImage(pic, Math.round(bx), Math.round(by)); });
    }
  };
  /* GOING UP OR DOWN THE SCREEN (Tom, 2026-12-03: the boats "looked like they were going sideways ... backward and sideways"). A
     boat heading up the screen is seen from behind, bow away, its motor nearest; heading down, bow first, the tribe's faces to
     us. Two abreast, a bench a pair. */
  function endOn(styles, n, down, hullC, light) {
    const P = G.PAL, rows = Math.ceil(n / 2), BOW = 9, ROW = 6, L = rows * ROW + 9, W = 24, H = BOW + L + 3 + 5, mid = W / 2;   // two abreast, then the pilot's seat at the stern
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const r = (a, b, w, h, c) => { x.fillStyle = P[c]; x.fillRect(a, down ? H - b - h : b, w, h); };    // drawn bow up, turned over for down
    const side = (y, hw) => { r(mid - hw, y, hw * 2, 1, hullC); r(mid - hw, y, 1, 1, C.IN); r(mid + hw - 1, y, 1, 1, C.IN); if (hw > 5) { r(mid - hw + 2, y, 1, 1, C.CR); r(mid + hw - 3, y, 1, 1, C.CR); r(mid - hw + 3, y, hw * 2 - 6, 1, C.LV); } };
    for (let k = 0; k < BOW; k++) side(k, Math.max(1, Math.round(mid * Math.sqrt((k + 1) / BOW))));                    // the bow, curving to a point
    r(mid - 1, 0, 2, 1, C.CR);
    for (let k = 0; k < L; k++) side(BOW + k, mid);                                                                  // the sides and the pale floor
    r(1, BOW, 1, L, light ? C.RB : C.CR); r(W - 2, BOW, 1, L, light ? C.RB : C.CR);                                   // the stripe
    for (let i = 0; i <= rows; i++) r(3, BOW + 4 + i * ROW, W - 6, 1, C.WN);                                         // a bench a pair, and the pilot's
    r(0, BOW + L, W, 3, hullC); r(0, BOW + L, W, 1, C.CR); r(0, BOW + L + 2, W, 1, C.IN); r(0, BOW + L, 1, 3, C.IN); r(W - 1, BOW + L, 1, 3, C.IN);   // the stern
    r(mid - 3, BOW + L + 3, 6, 5, C.IN); r(mid - 2, BOW + L + 4, 2, 1, C.PW);                                         // the outboard
    const seats = styles.map((st, k) => ({ st, x: k % 2 ? mid - 3 : mid - 13, yu: BOW + Math.floor(k / 2) * ROW - 6 }));
    seats.push({ st: G.STYLES.pilot, x: mid - 8, yu: BOW + rows * ROW - 5 });                                         // the pilot, at the motor
    seats.map(q => Object.assign(q, { y: down ? H - q.yu - 12 : q.yu })).sort((a, b) => a.y - b.y).forEach(q => { x.drawImage(G.sprite(q.st, down ? 'down' : 'up', 0), 0, 0, 16, 12, q.x, q.y, 16, 12); if (q.st === G.STYLES.pilot) islandShorts(x, q.x, q.y); });   // from the waist up
    return cv;
  }
  /* ONE GAME (Tom, 2026-12-02): "one server one map one host ... The host is the main player ... The castaways view the game and
     interact in the limited way we allow with their limited console view." The host's own sprite is a real player in this
     same game: the host's page runs a copy of it out of sight (survivor.html?host=1) and is its camera and its controls
     (crew.js, "the host's body"). In that copy the hero is the host, it keeps its own save, and it answers to the map, not to
     the orders meant for a castaway. */
  G.HOSTMODE = (() => { try { return /[?&]host=1\b/.test(location.search); } catch (e) { return false; } })();
  if (G.HOSTMODE) G.overlays.push(function hostSword() { if (G.S && G.S.flags && !G.S.flags.swordGiven) { G.S.flags.swordGiven = true; G.S.flags.sword = 1; } });   // the host carries his sword in his backpack
  ['you', 'you_pack', 'host'].forEach(k => { G.STYLES[k + '_boat'] = Object.assign({}, G.STYLES[k], { id: k + '_boat', addons: (G.STYLES[k].addons || []).concat(['boat']) }); });
  
  /* ---------------- one open world (Tom, 2026-12-02) ----------------
     The four hand-drawn rooms (camp, jungle, hidden clearing, beach) and the old test island are gone from the
     game. They are kept whole on the branch archive/survivor-hand-drawn-rooms. Everything is the real set now
     (world.js). */
  /* ---- angles: a tile cut corner to corner, half one ground and half another (G.angleTile in src/gfx.js) ---- */
  const RIM = { '#': C.IN, w: C.CR, L: C.SK, W: C.TL, r: C.IN };          // the line drawn along a cut into this ground
  /* ...and the floor and boardwalk of the Tribal Council set (two-letter tiles): things can be set down and picked up there too */
  const PLAIN = { one: 'sgpeqyG', more: ['Qd', 'Qe', 'Qy'], includes(t) { return typeof t === 'string' && (t.length === 1 ? this.one.includes(t) : this.more.includes(t)); } };
  function half(m, x, y, b, corner) {                            // the tile keeps its ground; the half nearest that corner becomes b
    const a = m[y] && m[y][x];
    if (typeof a !== 'string' || a.length !== 1 || a === b) return;
    const id = G.angleTile(a, b, corner, RIM[b] != null ? RIM[b] : RIM[a]);
    if (!PLAIN.includes(a) || '#rW'.includes(b)) G.SOLID.add(id);   // half jungle or half rock blocks the way; half shallow water you can wade
    m[y][x] = id;
  }
  G.buildMaps = function () { return {}; };          // no rooms made by hand: world.js builds the set as you walk
  const way = (x, y, to, tx, ty, dir) => ({ x, y, to, tx, ty, dir, sfx: 'move' });
  G.WARPS = {};

  /* ---------------- things lying on the ground ---------------- */
  /* A thing on the ground is part of the map: its tile is the ground it lies on plus the thing ('s+coconut').
     The picture is put together the first time it is needed. Where things lie is kept in the save (flags.ground),
     so the world can be put back exactly. They block the way until picked up, except the sleeping mat and any kind in WALK_OVER. */
  const SHADE = { s: C.PE, g: C.EM, p: C.AM, e: C.AM };
  /* big things the production crew can place, to hide something in: the word you see while you work at one */
  const KIND = CAT.VIEWS.KIND();                                   // (catalog.js, FIXTURES: what can hide something, and the word for searching it)
  G.ISLAND_KINDS = KIND;
  /* The kinds of thing that are picked up by WALKING INTO them (they lie flat; stepping on one collects it, as every small thing
     used to). The mechanic is kept whole; Survivor uses it for nothing right now. Put a kind here, e.g. ['coconut'], to use it. */
  const WALK_OVER = [];
  function lying(base, item) {
    const id = base + '+' + item;
    if (!G.tiles[id]) {
      const t = G.makeCanvas(16, 16), big = G.ISLAND_ART[item];
      t.x.drawImage(G.tiles[base], 0, 0);
      if (big) big(t.p);                                                         // a whole-tile picture (a plant, a rock, the sleeping mat)
      else { t.p.rect(4, 13, 8, 1, SHADE[base] == null ? C.IN : SHADE[base]); t.x.drawImage(G.itemIcon(item), 4, 5); }   // a small thing and its shadow
      G.tiles[id] = t.c;
    }
    if (item !== 'mat' && item !== 'chair' && item !== 'bench' && item !== 'bench_r' && WALK_OVER.indexOf(item) < 0) G.SOLID.add(id);   // (a chair is sat in: you step onto it)          // a thing on the ground blocks the way until it is picked up, unless its kind is picked up by walking into it
    if (item !== 'mat') G.STANDING[id] = base;                                   // in the iso view it stands on its ground (the mat lies flat)
    return id;
  }
  const lyingAt = (map, x, y) => {
    const row = G.maps[map] && G.maps[map].t[y], t = row && row[x], i = typeof t === 'string' ? t.indexOf('+') : -1;
    return i < 0 ? null : { base: t.slice(0, i), item: t.slice(i + 1) };
  };
  function lay(map, x, y, item) { const t = G.maps[map].t; if (PLAIN.includes(t[y][x])) t[y][x] = lying(t[y][x], item); }
  function lift(map, x, y) { const l = lyingAt(map, x, y); if (l) G.maps[map].t[y][x] = l.base; return l; }

  /* A place is { map, x, y }. In the hand-made rooms that is simply the room and the tile. The big island
     (world.js) is one huge map shown as many overlapping rooms, so out there a place is { map: 'world', x, y }
     in whole-island tiles, and the same place can be in several rooms at once. world.js swaps in its own
     where() and rooms(), and adds step() and sync(). */
  const ISLAND = G.ISLAND = {
    where: (map, x, y) => ({ map, x, y }),
    rooms: p => (G.maps[p.map] ? [[p.map, p.x, p.y]] : []),
    PLAIN, half, lay, way, walkOver: WALK_OVER,
    kinds: KIND, things: () => crew.things,                      // what the crew has placed (world.js lays it in new rooms)
    lays: c => thingTile(c)                                      // the picture a placed thing shows right now (a rack shows its tool only while the tool is home)
  };
  /* THE TRIBE'S TOOLS (Tom, 2026-12-07, by voice). The tool rack is gone: "Get rid of it. Like the rack, I think we just need to get rid
     of that idea altogether. I don't like it." A tool is a thing like any other: it lies on the ground, sits in a crate, rides in a
     backpack or the hands. What is left of the old idea is that A SHARED TOOL NEVER LEAVES THE GAME WITH A PLAYER: when its holder is
     out of the game, or gone from it for more than 30 seconds, it goes home to the tribe's landing (the host's page does that:
     crew.js, THE TOOLS GO HOME; this game tells it what it carries, and drops what it is told went home). */
  const SMART_WORD = CAT.VIEWS.SMART_WORD();
  const offset = (p, dx, dy) => ({ rect: (x, y, w, h, c) => p.rect(x + dx, y + dy, w, h, c), px: (x, y, c) => p.px(x + dx, y + dy, c), disc: (x, y, r, c) => p.disc(x + dx, y + dy, r, c) });
  function thingTile(c) {
    if (c.kind === 'firepit') { const l = lvlAt(c, Date.now()); return 'firepit' + (l ? '_lit' + l : c.wood ? '_w' : '') + (potOn(c) ? '_pot' : ''); }   // cold, laid with wood, or burning; with or without the pot
    if (c.kind === 'well') return 'well';
    if (c.kind === 'site' || c.kind === 'siteend') return 'site';
    if (c.kind === 'bench') return c.of ? 'bench_r' : 'bench';
    if (c.kind === 'woodrack') return 'woodrack' + (c.wood >= 11 ? '_3' : c.wood >= 5 ? '_2' : c.wood > 0 ? '_1' : '');
    if (c.kind === 'table') return 'table';
    if (c.kind === 'chair') return 'chair';
    if (c.kind === 'torchstand') { const n = Math.min(BUILDS.torchstand.holds, (c.torches || []).length), id = 'torchstand' + (n ? '_' + n : '');
      if (n && !G.ISLAND_ART[id]) G.ISLAND_ART[id] = p => { G.ISLAND_ART.torchstand(p); for (let i = 0; i < n; i++) { const x = 2 + i * 2 + (i > 2 ? 1 : 0); p.rect(x, 2, 1, 7, C.IN); p.rect(x, 1, 1, 2, C.AM); } };   // a cold torch standing in it for each one left there
      return id; }
    if (BOXES[c.kind]) return c.held ? null : c.kind + (!boxCount(c) && G.ISLAND_ART[c.kind + '_e'] ? '_e' : '');   // a container: slumped or open when it is empty
    return KIND[c.kind] ? c.kind : null;
  }
  const meName = () => G.HOSTMODE ? 'HOST' : (F().me ? F().me.name : 'YOU');
  const hasTool = t => F()[t] > 0 || F().hand === t;            // in the backpack or in the hands
  const SHARED = Object.keys(SMART_WORD);                        // the tools a tribe shares: machete, pot, flint, fishing spear
  const toolsHeld = () => { const f = F(), o = {}; SHARED.forEach(t => { const n = (f[t] || 0) + (f.hand === t ? 1 : 0); if (n) o[t] = n; }); return o; };
  G.survivorTools = toolsHeld;                                   // (tests)
  /* an old season's racks: a tool at home on one lies on the ground there; one that was out, or on a fire, is counted as home too */
  G.survivorNoRacks = c => { if (!c || !Array.isArray(c.things) || !c.things.some(q => q.kind === 'rack')) return false;
    c.things.forEach(q => { if (q.kind !== 'rack') return; const onFire = c.things.find(p => p.pot && p.pot.rack === q.id); if (onFire) { onFire.pot = { loose: true }; return; }
      if (q.holds && q.holds.type && q.map === 'world' && !(c.ground || []).some(g => g.map === q.map && g.x === q.x && g.y === q.y)) (c.ground = c.ground || []).push({ map: q.map, x: q.x, y: q.y, item: q.holds.type, by: 'HOST' }); });
    c.things = c.things.filter(q => q.kind !== 'rack'); return true; };
  /* what the host's page sent home while this game was away: it is not in this backpack any more */
  function homedCheck() { const h = crew.homed && crew.homed[meName()]; if (!h || !G.S) return; const f = F();
    Object.keys(h).forEach(t => { let n = h[t]; if (f.hand === t && n > 0) { f.hand = null; n--; } f[t] = Math.max(0, (f[t] || 0) - n); });
    delete crew.homed[meName()]; crewSave(); lastSent = ''; if (G.autosave) G.autosave(); }
  G.survivorHas = hasTool;
  const BLADE = CAT.VIEWS.BLADE();
  const cut = () => hasTool('machete') || hasTool('sword') || !!BLADE[F().hand];   // the host's sword cuts like a machete (Tom, 2026-12-03: "a sword for me, of course, instead of a machete")
  /* CONTAINERS (Tom, 2026-12-04: "Like the shulker boxes in Minecraft"; "a backpack is another container, basically").
     A container is a thing the crew places (or the season's start does) that HOLDS things in slots. Like things stack in a
     slot. A slot counts things, not portions ("Yes, let's do that": a big fish is one thing). What is inside stays inside.
       sack           1 slot of 18, one kind at a time ("A sack of beans can only hold beans. But you can take the beans out
                      and put rice in"): an empty sack takes whatever goes in first
       crate          4 slots, one thing in each (Tom: "A crate will have four"; 2026-12-06: "four slots with one thing in each")
       small basket   3 slots of 2: "two, four, and six"
       big basket     3 slots of 3: "three, six, nine"
     Each container keeps its own two numbers (c.cap: [slots, per]) so one can be changed later without touching the others.
     c.slots is [[item, n], ...]. A container never goes inside a container, and so not into a backpack.
     NEEDS A CONTAINER (Tom: loose rice on the ground "disappears ... it needs a container"): a switch on the item, not a rice
     rule. Such a thing can sit in a container, a backpack or the pot. Set down on the ground, it is gone. */
  const BOXES = CAT.BOXES;
  /* FOOD ONLY (Tom, 2026-12-06, by voice: "I want sacks to be food only"; of baskets, 2026-12-03: "a basket will be for food storage"). A sack
     emptied of its rice would have held 18 bamboo, 18 firewood or 18 fishing spears. Now a sack and a basket take food, raw, open or
     cooked, and nothing else; gear goes in a crate or on a table. What is already in one stays until it is taken out. */
  const isFood = id => !!FOOD[String(id).replace(/_[co]$/, '')];
  const NEEDS_BOX = CAT.VIEWS.NEEDS_BOX();
  G.SURVIVOR_BOXES = BOXES; G.SURVIVOR_NEEDS_BOX = NEEDS_BOX;
  const boxKind = id => { const k = String(id || '').replace(/_e$/, ''); return BOXES[k] ? k : null; };
  /* A SMALL CRATE (Tom, 2026-12-06, by voice: "four slots with one thing in each ... even if it were to be a coconut, it would only be
     one coconut or one bamboo ... kind of like just a small crate instead of like endless coconuts in one slot. And then that means
     that you would need a sack"). It was four slots of six. A crate set down before this change carries the old numbers; it follows
     the new ones (what is already in it stays until it is taken out). */
  const boxCap = c => (Array.isArray(c.cap) && c.cap.length === 2 && !(c.kind === 'crate' && c.cap[1] === 6) ? c.cap : BOXES[c.kind].cap);
  const boxSlots = c => (Array.isArray(c.slots) ? c.slots : (c.slots = [])).filter(q => q && q[1] > 0);
  const boxCount = c => boxSlots(c).reduce((a, q) => a + q[1], 0);
  function boxRoom(c, id) {                                       // how many more of this thing it will take
    const cap = boxCap(c), sl = boxSlots(c), mine = sl.filter(q => q[0] === id), free = cap[0] - sl.length;
    if (BOXES[c.kind].food && !isFood(id)) return 0;
    if (BOXES[c.kind].one && sl.length && !mine.length) return 0;  // a sack of one thing takes only that thing
    return Math.max(0, mine.reduce((a, q) => a + Math.max(0, cap[1] - q[1]), 0) + Math.max(0, free) * cap[1]);
  }
  function boxPut(c, id, n) {                                     // returns how many went in
    const cap = boxCap(c); let left = Math.min(n, boxRoom(c, id)); const went = left; c.slots = boxSlots(c);
    c.slots.forEach(q => { if (q[0] === id && left > 0) { const k = Math.max(0, Math.min(left, cap[1] - q[1])); q[1] += k; left -= k; } });
    while (left > 0 && c.slots.length < cap[0]) { const k = Math.min(left, cap[1]); c.slots.push([id, k]); left -= k; }
    return went;
  }
  function boxTake(c, id, n) { let left = n; c.slots = boxSlots(c); for (let i = c.slots.length - 1; i >= 0 && left > 0; i--) { const q = c.slots[i]; if (q[0] !== id) continue; const k = Math.min(left, q[1]); q[1] -= k; left -= k; } c.slots = c.slots.filter(q => q[1] > 0); return n - left; }
  /* THE HOST CAN PUT A THING IN A FULL CONTAINER (Tom, 2026-12-07: "even if it's full, because the same way they can do it in a backpack.
     It'll just add a spot. But as soon as somebody removes from it, then that means that that spot can't come back"). A spot past the
     container's own is simply one more slot; a player's room is counted from the container's own number, so once it is back to that,
     nothing more goes in. Food-only containers stay food-only, for the host too. */
  const hostRoom = (c, id) => (BOXES[c.kind].food && !isFood(id)) || (BOXES[c.kind].one && boxSlots(c).length && !boxSlots(c).some(q => q[0] === id)) ? 0 : Math.max(1, boxRoom(c, id));
  function hostPut(c, id, n) { if (!hostRoom(c, id)) return 0; const went = boxPut(c, id, n); if (went) return went; c.slots = boxSlots(c); c.slots.push([id, 1]); return 1; }
  G.survivorBox = { room: boxRoom, put: boxPut, take: boxTake, count: boxCount, slots: boxSlots, cap: boxCap, hostRoom, hostPut };   // the host's page fills and empties them by the same rules
  /* HOW MANY OF A THING A BACKPACK HOLDS. Firewood and bamboo: six. FOOD TOO, six of each kind (Tom, 2026-12-07, by voice, told a
     backpack held more coconuts than a sack of 18: "Match bamboo and firewood, six in the backpack"). A kind is one thing as it is
     named: six raw fish and six cooked fish are two kinds *(Claude's reading)*. Gear and the rest have no limit. Every way in
     asks here: picking up, out of the hands, out of a container, off a table or the rack. Food made in the pack (cooked, opened)
     is not turned away, and neither is what the host hands out. */
  /* THE BACKPACK IS NINE SLOTS, ONE THING IN EACH (Tom, 2026-12-07, by voice: "A backpack will be three rows of three, nine slots,
     and only one item per slot. And the canteen and the map are items just like any other."). This replaces the limits of six
     firewood, six bamboo and six of a food. The hands are a tenth spot of their own. What the host gives always goes in: with
     no slot free it makes one more, which is gone again when the backpack is back to nine. */
  const PACK = CAT.TUNE.pack;
  const packRoom = () => Math.max(0, PACK.slots - packSlots().length);
  /* WHAT YOU EARN NEEDS A FREE SQUARE OR A FREE HAND (Tom, 2026-12-07, of food from the pot and a fish on the spear going in past
     nine: "that breaks the rule about the tenth square being only for a gift from the host"). With both full: "Nothing happens."
     No words. true: it went in (a square first, then the hands). */
  /* WHAT A PLAYER DOES FOR THE TRIBE, COUNTED (2026-12-07, for the computer players' votes: Tom, "Same rule for real players when it
     comes to the computer players"). Food found, wood put on the fire, what goes into a build, water drawn. It rides to the host's page
     with where they are. Nobody is shown it. */
  const deed = (k, n) => { const f = F(), d = f.deeds || (f.deeds = {}); d[k] = (d[k] || 0) + (n || 1); };
  const FOUND = CAT.VIEWS.FOUND();
  const gain = id => { const f = F(); let ok = false; if (!f.packAt && packRoom() > 0) { f[id] = (f[id] || 0) + 1; ok = true; } else if (!f.hand && holdable(id)) { f.hand = id; ok = true; } if (ok && FOUND[id]) deed('food'); return ok; };
  G.survivorGain = id => gain(id);                             // (tests)
  /* A PLAYER CAN CARRY A CONTAINER (Tom, 2026-12-04, the shulker box: "the contents stay inside when the container is picked
     up and carried"; it does not fit in a backpack). Lifted, it leaves the ground and rides in the hands: the same thing in the
     crew's list, marked held, with what is in it untouched. A2 sets it down in front, as with anything held. */
  function boxLift(c) {
    const f = F(); if (f.hand && !stow(true)) return;   // full hands that cannot be emptied: nothing happens, no words (Tom, 2026-12-07)
    liftAt(c); c.was = { map: c.map, x: c.x, y: c.y }; c.map = 'held'; c.held = meName();
    f.hand = c.kind; f.boxId = c.id; lifting = { t0: G.tick }; G.audio.sfx('select'); crewSave(); lastSent = ''; G.autosave();
  }
  function boxDown(q) {                                          // onto the clear ground in front
    const f = F(), c = crew.things.find(o => o.id === f.boxId), here = ISLAND.where(G.mapId, q.x, q.y);
    f.hand = null; f.boxId = null;
    if (c) { c.map = here.map; c.x = here.x; c.y = here.y; delete c.held; delete c.was; layAt(c, thingTile(c)); crewSave(); }
    G.audio.sfx('bump'); lastSent = ''; G.autosave();
  }
  function boxMend() {                                           // a container marked as carried by me that is not in my hands goes back where it was lifted
    const f = F(), me = meName(); let n = 0;
    if (f.hand && BOXES[f.hand] && !crew.things.some(c => c.id === f.boxId && c.held === me)) { f.hand = null; f.boxId = null; }
    crew.things.forEach(c => { if (BOXES[c.kind] && c.held === me && !(BOXES[f.hand] && f.boxId === c.id)) { if (c.was) Object.assign(c, c.was); delete c.held; delete c.was; n++; } });
    if (n) crewSave();
  }
  /* ---------------- THINGS THE TRIBE BUILDS AT CAMP (Tom, 2026-12-04; the build step itself 2026-12-05) ----------------
     One list, BUILDS: what can be built, what it costs in bamboo, what it holds.
       FIREWOOD RACK  2 bamboo. "two pieces of bamboo on the ground that you stack firewood on". Holds 16 sticks ("Let's do 16").
                      Furniture, not a container: only firewood goes on it.
       TABLE          24 bamboo (Tom, 2026-12-06: "Two benches worth"). "you would just go up to the table and then look at the table like an inventory".
                      12 spots, one thing a spot, no stacking ("Let's go with 12"; "if you need another table, build another").
     HOW A THING IS BUILT (Claude's design: Tom set the costs, not the steps). Hold bamboo, face clear ground, press A: pick what to
     build. A SITE is marked out there and takes the bamboo you carry. A backpack holds 6 bamboo, so a table takes more than
     one trip, or more than one player: anyone can press A on a site to add theirs. When it has its bamboo, it is built. */
  /* pts: THE POINTS LADDER (Tom, 2026-12-07, by voice). "for whatever type of furniture you get a point for that, just for having it
     built. And even if you have more, you only get that one point for having that type at camp." "a one two three ladder feels
     good for now": 1 for the trail torch, the rack and the chair; 2 for the bench, the torch stand and the table; 3 for the raft
     and the shelter. Points follow cost as a guide, not a formula ("These numbers can be tweaked to tune for flavor"). The host's
     page counts them (crew.js, THE SCORE): one of each kind standing in a tribe's camp. */
  const BUILDS = CAT.BUILDS;   // the chair: "one full load for one person" (Tom, 2026-12-03); 1 point (the ladder, 2026-12-07)   // the torch stand: 12 bamboo, 6 tribal torches (Tom, 2026-12-07: "I think 12 sounds good to me. And it's a nice increment of six"; "Only tribal torches")   // the table: "Two benches worth" (Tom, 2026-12-06): a bench is 12 bamboo, so 24
  G.SURVIVOR_BUILDS = BUILDS;
  /* PLACING A THING: THE MARKER (Tom, 2026-12-05: "we need some kind of system for placing"; "Using the d pad to move a hollow
     outline faded? A to place? Backpack to go back? Or like B to let it go?"; "The hollow outline on the ground should be like
     green when it's acceptable and red when it's not"; "the indicator should have kind of a loading bar ... fills in as the
     resources go in. That should be a universal system"; "if something requires multiple resources, then it would be divided
     up into a couple loading bars ... some kind of indicator tag on it to indicate which resources are required").
       1. BACKPACK, BUILD: the list of what can be built, with what each needs.
       2. A faded outline of the thing stands in front of you. The D-pad moves it, a tile at a time, up to REACH tiles from
          you; you stand still. Green: it can go there. Red: it cannot.
       3. A sets the marker down. B lets it go. The backpack button goes back to the list.
       4. The marker shows a bar for each thing it needs, tagged with that thing's picture, filling as it goes in. Anyone
          walks up and presses A to put in what they carry. Full: it is built.
     One system for everything that is built: a new thing is a line in BUILDS (its needs can name more than one resource). */
  const REACH = CAT.TUNE.reach.place;                           // (catalog.js, TUNE.reach)
  const needOf = c => typeof c.need === 'number' ? { bamboo: c.need } : (c.need || {});          // (a site marked out before 5 December counted bamboo only)
  const gotOf = c => typeof c.got === 'number' ? { bamboo: c.got } : (c.got || {});
  const costLine = id => Object.keys(BUILDS[id].needs).map(k => BUILDS[id].needs[k] + ' ' + (WORD[k] || k.toUpperCase())).join(', ');
  const carried = id => (F()[id] || 0) + (F().hand === id ? 1 : 0);
  const siteWants = c => { const n = needOf(c), g = gotOf(c); return Object.keys(n).filter(k => (g[k] || 0) < n[k]); };
  const canGive = c => siteWants(c).some(k => carried(k) > 0);
  const clearAhead = q => { const ch = G.map.t[q.y] && G.map.t[q.y][q.x]; return typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === q.x && n.ty === q.y) && !(G.WARPS[G.mapId] || []).some(w => w.x === q.x && w.y === q.y); };
  function siteGive(c) {                                         // what I carry that it still needs goes in; then built, or its bars move
    const f = F(), n = needOf(c), g = Object.assign({}, gotOf(c)); let gave = 0;
    /* A THING TWO MUST BUILD (Tom, 2026-12-04, of the bench: "a piece of furniture where you both have to put in the resources"). No one
       gives more than half of each thing it needs; who gave what is kept on the site. */
    const B0 = BUILDS[c.makes], me = meName(), mine = B0.pair ? ((c.gave = c.gave || {})[me] = c.gave[me] || {}) : null; let capped = false;
    siteWants(c).forEach(k => { let m = Math.min(n[k] - (g[k] || 0), carried(k)); if (mine) { const room = Math.ceil(n[k] / 2) - (mine[k] || 0); if (m > room) { m = Math.max(0, room); capped = true; } if (m > 0) mine[k] = (mine[k] || 0) + m; } if (m <= 0) return; g[k] = (g[k] || 0) + m; gave += m; if (f.hand === k) { f.hand = null; m--; } f[k] = (f[k] || 0) - m; });
    c.need = n; c.got = g; const B = BUILDS[c.makes]; liftAt(c); if (gave) deed('build', gave);
    if (!siteWants(c).length && B.lays) {                       // a thing that is carried once built (the trail torch): it stands there, anyone's to pick up
      crew.things = crew.things.filter(q => q !== c); const rec = { map: c.map, x: c.x, y: c.y, item: B.lays }; groundAdd(rec); layAt(rec, B.lays);
      G.audio.sfx('win'); G.toast(B.name + ' BUILT'); crewSave(); lastSent = ''; G.autosave(); return; }
    if (capped && !gave) G.toast('YOUR HALF IS IN');
    if (!siteWants(c).length) { c.kind = B.becomes || c.makes; delete c.makes; delete c.need; delete c.got; delete c.gave; crew.things.filter(q => q.of === c.id).forEach(q => { q.kind = c.kind; liftAt(q); layAt(q, thingTile(q)); }); if (c.kind === 'firepit') { c.until = 0; c.wood = 0; c.score = 0; } if (c.kind === 'woodrack') c.wood = 0; if (c.kind === 'table') c.spots = []; if (c.kind === 'torchstand') c.torches = []; G.audio.sfx('win'); G.toast(B.name + ' BUILT'); }
    else G.audio.sfx(gave ? 'bump' : 'move');
    layAt(c, thingTile(c)); crewSave(); lastSent = ''; G.autosave();
  }
  /* WOVEN, NOT BUILT (Tom, 2026-12-03: "Nobody starts with a mat: you craft it, 3 green fronds"; 2026-12-07, asked where: "In BUILD").
     On the BUILD list with the things that are built, but made at once from what you carry and kept: the mat rolls onto the top of
     the backpack. One mat a player: it is on the list only while you have none. */
  const CRAFTS = CAT.CRAFTS;   // screw pine leaves since 2026-12-08 (it was 3 fronds): see LEAF
  G.SURVIVOR_CRAFTS = CRAFTS;
  const hasMat = () => (F().mat || 0) > 0 || !!F().matAt;
  G.survivorHasMat = hasMat;
  const craftLine = id => Object.keys(CRAFTS[id].needs).map(k => CRAFTS[id].needs[k] + ' ' + (WORD[k] || k.toUpperCase())).join(', ');
  function weave(id) {
    const C0 = CRAFTS[id], f = F(); if (!Object.keys(C0.needs).every(k => carried(k) >= C0.needs[k])) { G.audio.sfx('bump'); return G.toast(craftLine(id)); }   // what it takes, and nothing happens
    Object.keys(C0.needs).forEach(k => { let m = C0.needs[k]; if (f.hand === k) { f.hand = null; m--; } f[k] = (f[k] || 0) - m; });
    if (id === 'mat') f.mat = 1; else f[id] = (f[id] || 0) + 1;   // (what it was made of took more room in the backpack than it does)
    deed('build', 1); G.audio.sfx('select'); G.toast(C0.name + ' ' + (C0.done || 'WOVEN')); lastSent = ''; G.autosave();
  }
  const buildPick = async () => { const crafts = Object.keys(CRAFTS).filter(k => k !== 'mat' || !hasMat()), ids = Object.keys(BUILDS).concat(crafts), i = await G.ask(ids.map(k => BUILDS[k] ? BUILDS[k].name + ' ' + costLine(k) : CRAFTS[k].name + ' ' + craftLine(k)).concat(['BACK'])); return i != null && i >= 0 && i < ids.length ? ids[i] : null; };
  let placing = null;                                            // { id, x, y, ok }: the marker being moved about
  async function placeMode(id) {                                 // 'placed', 'let go', or 'list' (back to the list)
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], q = placing = { id, x: P.tx + d[0], y: P.ty + d[1], ok: false, t: 0 };
    const MV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    G.input.clear();
    try {
      while (true) {
        q.ok = clearAhead(q) && !(q.x === P.tx && q.y === P.ty) && (!BUILDS[id].wide || (clearAhead({ x: q.x + 1, y: q.y }) && !(q.x + 1 === P.tx && q.y === P.ty)));   // (a bench is two tiles: the one to its right must be clear too)
        await G.frame(); q.t++; const b = G.input.pop(); if (!b) continue;
        if (MV[b]) { const x = q.x + MV[b][0], y = q.y + MV[b][1]; if (Math.max(Math.abs(x - P.tx), Math.abs(y - P.ty)) <= REACH && G.map.t[y] && G.map.t[y][x] != null) { q.x = x; q.y = y; G.audio.sfx('move'); } else G.audio.sfx('bump'); continue; }
        if (b === 'b') { G.audio.sfx('move'); return 'let go'; }
        if (b === 'start') return 'list';
        if (b === 'a') {
          if (!q.ok) { G.audio.sfx('bump'); continue; }
          const c = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 999), kind: 'site', makes: id, need: Object.assign({}, BUILDS[id].needs), got: {}, holds: null, found: null, by: meName() });
          crew.things.push(c); layAt(c, thingTile(c));
          if (BUILDS[id].wide) { const e = Object.assign(ISLAND.where(G.mapId, q.x + 1, q.y), { id: c.id + 'r', kind: 'siteend', of: c.id, holds: null, found: null }); crew.things.push(e); layAt(e, thingTile(e)); }
          G.audio.sfx('select'); crewSave(); lastSent = ''; G.autosave(); return 'placed';
        }
      }
    } finally { placing = null; G.input.clear(); }
  }
  async function buildFlow() { let id = await buildPick(); while (id) { if (CRAFTS[id]) return weave(id); const r = await placeMode(id); if (r !== 'list') return; id = await buildPick(); } }
  G.survivorBuild = buildFlow;
  G.survivorPlacing = () => placing ? { id: placing.id, ok: placing.ok, dx: placing.x - G.player.tx, dy: placing.y - G.player.ty } : null;   // tests
  G.survivorPackSlot = () => { if (packView && packView.at === 'hand') return { name: 'HAND', n: 1, hand: F().hand || null }; if (packView && packView.at === 'pocket') { const sl = pockets()[packView.k]; return { name: sl ? sl.name : 'POCKET', n: sl ? 1 : 0, pocket: packView.k }; } if (!packView || packView.at !== 'grid') return null; const sl = packView.slots[(packView.top + packView.r) * PV.cols + packView.c]; return sl ? { name: sl.name, n: sl.n } : null; };   // the square under the cursor (tests)
  G.survivorPackAt = () => packView ? { at: packView.at, side: packView.at === 'side' ? SIDE[packView.s][0] : null } : null;
  async function siteUse(x, y) {
    let c = crewAt(G.mapId, x, y); if (c && c.kind === 'siteend') c = crew.things.find(q => q.id === c.of);   // its other half: the same site
    if (!c || c.kind !== 'site') return;
    if (canGive(c)) return siteGive(c);
    const g = gotOf(c), empty = !Object.keys(g).some(k => g[k] > 0);
    if (empty && c.by === meName()) { const i = await G.ask(['TAKE IT DOWN', 'BACK']); if (i === 0) { crew.things.filter(q => q.of === c.id).forEach(q => { liftAt(q); crew.things.splice(crew.things.indexOf(q), 1); }); liftAt(c); crew.things.splice(crew.things.indexOf(c), 1); G.audio.sfx('move'); crewSave(); lastSent = ''; G.autosave(); } return; }
    const n = needOf(c); return say('A ' + BUILDS[c.makes].name.toLowerCase() + ', not built yet. ' + Object.keys(n).map(k => (g[k] || 0) + ' of ' + n[k] + ' ' + (WORD[k] || k).toLowerCase()).join(', ') + '.');
  }
  async function woodrackUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c) return; c.wood = c.wood || 0;
    const f = F(), cap = BUILDS.woodrack.holds, mine = (f.wood || 0) + (f.hand === 'wood' ? 1 : 0), canPut = Math.min(mine, cap - c.wood), canTake = Math.min(c.wood, packRoom());
    let put = canPut > 0;
    if (canPut > 0 && canTake > 0 && f.hand !== 'wood') { const i = await G.ask(['PUT WOOD ON', 'TAKE WOOD', 'BACK']); if (i !== 0 && i !== 1) return; put = i === 0; }
    if (put) { let n = canPut; if (f.hand === 'wood') { f.hand = null; n--; } f.wood = (f.wood || 0) - n; c.wood += canPut; G.audio.sfx('bump'); }
    else if (canTake > 0 && !f.packAt) { f.wood = (f.wood || 0) + canTake; c.wood -= canTake; G.audio.sfx('select'); }
    else if (!c.wood) return say('An empty firewood rack.');
    else if (mine > 0) return G.toast('THE RACK IS FULL. ' + cap + ' OF ' + cap);
    else return G.toast(f.packAt ? 'NO BACKPACK ON YOU' : 'BACKPACK FULL');
    liftAt(c); layAt(c, thingTile(c)); G.toast('FIREWOOD RACK ' + c.wood + ' OF ' + cap); crewSave(); lastSent = ''; G.autosave();
  }
  /* THE TABLE, LOOKED AT LIKE AN INVENTORY. Twelve squares; the square at the side is your hands. A on your hands sets the thing
     on the table; A on a thing on the table takes it into your hands (what you held goes into your backpack, as everywhere).
     Not on a table: a container (later: Tom wants a sack or basket to take a spot), and rice, which needs a container. */
  let tableView = null;
  const TV = { cols: 4, rows: 3 };
  /* THE TORCH STAND (Tom, 2026-12-07, by voice). The tribal torch no longer goes in a backpack, so "they're gonna have to have a
     little spot to put it, at camp": "Let's make a torch stand a buildable object so that they can decide to make a torch stand."
     12 bamboo, holds 6, tribal torches only. A with your torch in your hands: it goes in. A with empty hands: yours comes out
     (only yours: a torch is its owner's). A torch can also just be set down on the ground, as before. */
  async function standUse(x, y) {
    const here = ISLAND.where(G.mapId, x, y), c = crew.things.find(q => q.kind === 'torchstand' && same(q, here)); if (!c) return;
    const f = F(), me = meName(), T = c.torches || (c.torches = []), cap = BUILDS.torchstand.holds, mine = T.indexOf(me);
    const done = () => { liftAt(c); layAt(c, thingTile(c)); crewSave(); lastSent = ''; G.autosave(); };
    if (/^torch/.test(f.hand || '')) { if (T.length >= cap) return say('The torch stand is full.'); f.hand = null; T.push(me); G.audio.sfx('move'); G.toast('TORCH IN THE STAND ' + T.length + ' OF ' + cap); return done(); }
    if (TRAIL[f.hand]) return say('The stand is for tribal torches.');
    if (mine >= 0) { if (f.hand && !stow(true)) return; T.splice(mine, 1); f.hand = 'torch'; G.audio.sfx('select'); G.toast('YOUR TORCH'); return done(); }
    return say('A torch stand. ' + T.length + ' of ' + cap + '.');
  }
  /* SITTING IN A CHAIR (Tom, 2026-12-03: "if it's in a day cycle ... you put him on a chair. And the chair is like your mat for the day
     when you're logged out"; 2026-12-07: "Sitting is only on a chair, a bench or a hammock ... once ... somebody builds a chair"). {A}
     facing a chair: you step onto it and sit, facing out. Any step off it and you are up. The host's page pays it by day while you are
     out of the game in it. One to a chair. */
  async function chairSit(x, y) {
    const f = F(), w = ISLAND.where(G.mapId, x, y); if (f.chair && same(f.chair, w)) return;
    if ((crew.sitting || []).some(q => q.x === w.x && q.y === w.y && q.who !== meName())) { G.audio.sfx('bump'); return; }   // someone is in it
    const P = G.player, dx = x - P.tx, dy = y - P.ty; G.audio.sfx('select');
    await G.walk(P, dx > 0 ? 'r' : dx < 0 ? 'l' : dy > 0 ? 'd' : 'u'); G.islandStep && G.islandStep();
    f.chair = { map: w.map, x: w.x, y: w.y }; P.dir = 'down'; lastSent = ''; G.autosave();
  }
  G.overlays.push(function chairUp() {                           // a step off the chair and you are up; while you sit, the chair's posts and seat edge are drawn in front of you
    if (!G.S || !G.S.flags || G.state.scene !== 'world' || !G.islandPlace) return; const f = F(); if (!f.chair) return; const at = G.islandPlace();
    if (at.x !== f.chair.x || at.y !== f.chair.y) { f.chair = null; lastSent = ''; G.autosave(); return; }
    const P = G.player; if (!P || !G.at) return; const a = G.at(P.tx, P.ty), x = Math.round(a.x), y = Math.round(a.y);
    G.rect(x + 3, y + 7, 2, 7, C.IN); G.rect(x + 11, y + 7, 2, 7, C.IN); G.rect(x + 3, y + 8, 1, 5, C.MT); G.rect(x + 11, y + 8, 1, 5, C.MT);
    G.rect(x + 2, y + 11, 12, 2, C.IN); G.rect(x + 3, y + 11, 10, 1, C.AM); G.rect(x + 4, y + 13, 1, 1, C.IN); G.rect(x + 11, y + 13, 1, 1, C.IN);
  });
  async function tableUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c) return; c.spots = c.spots || [];
    const f = F(), q = tableView = { c, at: f.hand ? 'hand' : 'grid', r: 0, k: 0, t: 0 }, cap = BUILDS.table.spots, done = () => { crewSave(); lastSent = ''; G.autosave(); };
    G.input.clear(); G.audio.sfx('select');
    try {
      while (true) {
        await G.frame(); q.t++; const b = G.input.pop(); if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'a') {
          if (q.at === 'hand') {
            const id = f.hand; if (!id) { G.audio.sfx('bump'); continue; }
            if (BOXES[id] || NEEDS_BOX[id]) { G.toast(BOXES[id] ? 'NOT ON A TABLE YET' : 'IT NEEDS A CONTAINER'); continue; }
            if (OWNED[id]) { G.toast('YOURS ALONE. NOT ON A TABLE'); continue; }   // anyone takes from a table; the canteen and the map are their owner's
            if (c.spots.length >= cap) { G.toast('THE TABLE IS FULL'); continue; }
            c.spots.push(id); f.hand = null; G.audio.sfx('bump'); done(); q.at = 'grid'; q.r = Math.floor((c.spots.length - 1) / TV.cols); q.k = (c.spots.length - 1) % TV.cols; continue;
          }
          const i = q.r * TV.cols + q.k, id = c.spots[i]; if (!id) { G.audio.sfx('bump'); continue; }
          c.spots.splice(i, 1); if (!toHand(id)) { c.spots.splice(i, 0, id); continue; } G.audio.sfx('select'); done(); continue;
        }
        const was = q.at + q.r + q.k;
        if (q.at === 'hand') { if (b === 'left') { q.at = 'grid'; q.k = TV.cols - 1; } }
        else if (b === 'left') q.k = Math.max(0, q.k - 1); else if (b === 'right') { if (q.k < TV.cols - 1) q.k++; else q.at = 'hand'; } else if (b === 'up') q.r = Math.max(0, q.r - 1); else if (b === 'down') q.r = Math.min(TV.rows - 1, q.r + 1);
        if (was !== q.at + q.r + q.k) G.audio.sfx('move');
      }
    } finally { tableView = null; G.input.clear(); }
  }
  async function boxUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c || !BOXES[c.kind]) return;
    const f = F(), name = BOXES[c.kind].name, done = () => { crewSave(); G.syncIsland(); lastSent = ''; G.autosave(); };
    for (;;) {
      const sl = boxSlots(c), cap = boxCap(c), mine = PILE.map(q => q[0]).filter(id => f[id] > 0 && !BOXES[id] && NOT_HELD.indexOf(id) < 0 && !OWNED[id] && !/^torch/.test(id) && boxRoom(c, id) > 0);
      const opts = sl.map(q => 'TAKE ' + (WORD[q[0]] || q[0].toUpperCase()) + ' X' + q[1]); if (mine.length) opts.push('PUT IN'); opts.push('CARRY IT'); opts.push('BACK');
      const i = await G.ask(opts, { ui: 'journal', rows: Math.min(opts.length, 6) }); if (i < 0 || opts[i] === 'BACK') return;
      if (opts[i] === 'CARRY IT') return boxLift(c);
      if (opts[i] === 'PUT IN') {
        if (f.packAt) { await say('Your backpack is not with you.'); continue; }
        const j = await G.ask(mine.map(id => WORD[id] + ' X' + f[id]), { ui: 'journal', rows: Math.min(mine.length, 6) }); if (j < 0) continue;
        const id = mine[j], n = boxPut(c, id, f[id]); f[id] -= n; G.audio.sfx('move'); G.toast(WORD[id] + ' X' + n + ' IN THE ' + name); done(); continue;
      }
      if (f.packAt) { await say('Your backpack is not with you.'); continue; }
      const q = sl[i], many = q[1] > 1 ? await G.ask(['TAKE 1', 'TAKE ALL ' + q[1], 'BACK'], { ui: 'su3' }) : 0; if (many < 0 || many === 2) continue;
      const want = Math.min(many === 1 ? q[1] : 1, packRoom(q[0])); if (!want) { G.toast('BACKPACK FULL'); continue; }
      const n = boxTake(c, q[0], want); f[q[0]] = (f[q[0]] || 0) + n; G.audio.sfx('select'); G.toast((WORD[q[0]] || q[0].toUpperCase()) + ' +' + n); done();
    }
  }
  const layAt = (p, item) => ISLAND.rooms(p).forEach(r => lay(r[0], r[1], r[2], item));
  const liftAt = p => ISLAND.rooms(p).forEach(r => lift(r[0], r[1], r[2]));
  const same = (a, b) => a.map === b.map && a.x === b.x && a.y === b.y;
  /* ONE WORLD (Tom, 2026-12-03: "it's almost like there's a secret world ... there's not one world ... so many discrepancies").
     What lies on the ground (a coconut shaken out of a bush, a grub from under a rock, a thing set down) used to live in each
     game window's own save, so the host's map, the host's roaming self and each player all saw a different set. Now there is
     one list, crew.ground, shared like the crew's placed things: every window lays it, adds to it, takes from it. Each thing
     remembers who left it (by). Mats and backpacks set down are told to the crew too (crew.mats, crew.packs), so the host's
     map shows them all and can take them away. */
  const ground = () => (Array.isArray(crew.ground) ? crew.ground : (crew.ground = []));
  G.survivorGround = () => ground();                              // for tests and tools: the one list
  function groundAdd(rec) { rec.by = meName(); ground().push(rec); crewSave(); }
  function groundTake(here) { const g = ground().find(o => same(o, here)) || null; crew.ground = ground().filter(o => !same(o, here)); crewSave(); return g; }
  function tellMine() {                                          // this player's mat and set-down backpack, as the crew knows them
    const f = F(), me = meName(), m = crew.mats || (crew.mats = {}), k = crew.packs || (crew.packs = {}), was = JSON.stringify([m[me], k[me]]);
    if (f.matAt) m[me] = { map: f.matAt.map, x: f.matAt.x, y: f.matAt.y }; else delete m[me];
    if (f.packAt) k[me] = { map: f.packAt.map, x: f.packAt.x, y: f.packAt.y, inside: inside() }; else delete k[me];   // what is in it goes too: anyone may look (Tom, 2026-12-04)
    if (JSON.stringify([m[me], k[me]]) !== was) crewSave();
  }

  /* put the world the way the save says it is: the gap, what lies on the ground, the backpack worn or set down */
  G.syncIsland = function () {
    const f = F(), M = G.maps;
    homedCheck();
    if (ISLAND.sync) ISLAND.sync();                               // the big island builds the rooms it needs right now
    if (Array.isArray(f.ground) && f.ground.length) { f.ground.forEach(g => ground().push(Object.assign({ by: meName() }, g))); crewSave(); }   // an old save kept its own: it joins the one list
    f.ground = [];
    Object.keys(M).forEach(id => M[id].t.forEach((row, y) => row.forEach((t, x) => { if (lyingAt(id, x, y)) lift(id, x, y); })));
    crew.ground = ground().filter(g => g.map === 'world' || (M[g.map] && M[g.map].t[g.y] && PLAIN.includes(M[g.map].t[g.y][g.x])));
    ground().forEach(g => layAt(g, g.item));
    if (f.packAt && f.packAt.map !== 'world' && !(M[f.packAt.map] && PLAIN.includes(M[f.packAt.map].t[f.packAt.y][f.packAt.x]))) f.packAt = null;
    if (f.packAt) layAt(f.packAt, 'pack');
    othersPacks().forEach(w => layAt(crew.packs[w], 'pack'));
    boxMend();     // the others' backpacks, set down: there to be looked in
    if (f.matAt && f.matAt.map !== 'world') f.matAt = null;       // a mat from the old hand-drawn camp: that camp is gone
    if (f.matAt) layAt(f.matAt, 'mat');
    crew.things.forEach(c => { const t = thingTile(c); if (t) layAt(c, t); });   // what the crew has placed
    Object.keys(M).forEach(deadIn);                               // palms that have given their last
    f.view = 'top'; G.setView('top');                               // the iso view is put away for Survivor (Tom, 2026-12-03: "the isometric stuff just removed completely for now ... a side project"); a save that chose it comes back top-down
    wear();
  };
  /* RESET THIS GAME (Tom, 2026-12-03): the player's own clean start, for a game stuck with old things (a home-screen app keeps
     its own copy of everything, apart from the browser). What you carry, what you left lying, your mat and backpack go. Who
     you are and where you stand are kept. */
  function resetMine(reload) {
    const f = F(), me = meName();
    PILE.forEach(q => { f[q[0]] = 0; });
    Object.assign(f, { belly: null, idol: 0, idolAt: null, packAt: null, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, fishNext: 0, boat: false, view: 'top' });
    crew.ground = ground().filter(g => g.by !== me); if (crew.mats) delete crew.mats[me]; if (crew.packs) delete crew.packs[me]; crewSave();
    if (G.autosave) G.autosave(); if (reload) setTimeout(() => location.reload(), 60);
  }
  G.resetMine = async function () {
    const i = await G.ask(['YES, START CLEAN', 'NO'], { ui: 'journal', rows: 2 });
    if (i !== 0) return;
    resetMine(true);
  };

  /* ---------------- the production crew's hand ---------------- */
  /* The crew view (survivor_crew.html) places things on the island and hides things in them. Until there is a
     server, the two pages talk inside one browser: the crew's list is kept in the browser's storage, and a
     message tells the other page to look again. The game tells the crew view where the hero is. */
  const CREW_KEY = 'survivor-crew-v1';
  let crew = { things: [] }, lastSent = '', joining = null, joinId;
  /* THE QUEUE (Tom, 2026-12-03: "pressing begin to basically start the game, and all the players will just be waiting in the queue
     effectively. to be released into the island ... the queue, as far as the players concerned, will be just the logo"). From Begin
     until The opening brings them in, a player's screen is the logo and nothing else: no PRESS A, no walking, no menu. When they are
     let in, they stand where The opening left them on the beach. Who this screen's player is: the host's last word, or else the
     test seat picked in the host's name box. */
  const QKEY = 'survivor-queued';
  let wasQueued = (() => { try { return localStorage.getItem(QKEY) === '1'; } catch (e) { return false; } })();
  G.inQueue = function () {
    const S = crew.season; if (G.HOSTMODE || !S || !S.begun || !Array.isArray(S.cast)) return false;
    let id = joinId; if (id === undefined) { let seat = null; try { seat = localStorage.getItem('survivor-seat'); } catch (e) { /* fine */ } id = seat === 'cast' ? S.me : null; }
    const c = id && S.cast.find(q => q.id === id); return !!(c && (c.unplaced || c.gone));   // not let in yet, or booted (Tom, 2026-12-04: "if they tried to get back in, they would just be stuck at the logo")
  };
  function queueMark(on) { wasQueued = on; try { if (on) localStorage.setItem(QKEY, '1'); else localStorage.removeItem(QKEY); } catch (e) { /* fine */ } }
  function queueScreen() {                                       // the logo over everything while waiting; the game itself is held still (below)
    if (!G.inQueue()) return;
    if (!wasQueued) queueMark(true);
    if (G.state.scene === 'world' && G.story.drawTitle) G.story.drawTitle();
  }
  window.addEventListener('load', () => G.overlays.push(queueScreen));   // last, so nothing the game draws (the backpack, the belly) shows over the logo
  async function holdQueue() { while (G.inQueue()) await G.frame(); }
  const chan = (typeof BroadcastChannel !== 'undefined') ? new BroadcastChannel('survivor-island') : null;
  function crewLoad() {
    try { const c = JSON.parse(localStorage.getItem(CREW_KEY) || 'null'); crew = (c && Array.isArray(c.things)) ? c : { things: [] }; } catch (e) { crew = { things: [] }; }
    G.survivorNoRacks(crew);
  }
  function crewSave() { try { const cur = JSON.parse(localStorage.getItem(CREW_KEY) || 'null'); if (cur) ['season', 'schedule'].forEach(k => { if (cur[k] !== undefined) crew[k] = cur[k]; }); } catch (e) { /* fine */ }   // the host's own (the season, the schedule): never written back stale from here
    try { localStorage.setItem(CREW_KEY, JSON.stringify(crew)); } catch (e) { /* no storage: nothing to share */ } if (chan) chan.postMessage({ t: 'crew', crew }); }
  const crewAt = (map, x, y) => { const p = ISLAND.where(map, x, y); return crew.things.find(c => same(c, p)); };
  const hidden = c => c && c.holds && !c.found;
  crewLoad();
  if (chan) chan.onmessage = e => {
    const d = e.data || {};
    if (d.t === 'crew') {                                        // the list travels in the message: storage can lag behind it
      if (d.crew && Array.isArray(d.crew.things)) crew = d.crew; else crewLoad();
      if (G.survivorNoRacks(crew)) crewSave();
      homedCheck();
      if (G.maps && G.S) G.syncIsland();
    }
    else if (d.t === 'give' && G.S) {                             // the host put something in this player's backpack (Tom, 2026-12-02: items reach a player "via their pack")
      /* ANY ITEM, WHOLE (Tom, 2026-12-03: "I want all items to be able to go into the backpack ... And be taken out of the backpack. As
         a whole item"). What the game knows counts as itself; anything else (a fire pit, a fern) is carried whole, by name. */
      const f = F(); if (d.item === 'idol') f.moreIdols = (f.moreIdols || 0) + 1; else if (d.item === 'note') f.notes = (f.notes || []).concat(['']); else if (WORD[d.item]) f[d.item] = (f[d.item] || 0) + 1;
      else { f.carry = f.carry || {}; const c = f.carry[d.item] = f.carry[d.item] || { name: d.name || d.item, n: 0 }; c.n++; }
      const w = WORD[d.item] || String(d.name || d.item).toUpperCase(); G.toast(GIVEN(d.item) + w); G.audio.sfx('select'); lastSent = ''; if (G.autosave) G.autosave();
    }
    else if (d.t === 'rename' && G.S && !G.HOSTMODE) {           // the host retyped a name: it changes here at once, and nobody is moved
      const me = F().me; if (me && d.me && me.id === d.me.id) { me.name = d.me.name; me.tribe = d.me.tribe; lastSent = ''; if (G.autosave) G.autosave(); }
    }
    else if (d.t === 'hello') lastSent = '';                     // a crew view has just opened: tell it where the hero is
    /* THE HOST'S HAND ON WHAT LIES ABOUT (Tom, 2026-12-02: "things need to be easier to grab and remove one by one ... when I'm in
       host mode I want to be able to have total control"). 'lift': one thing this player left lying (a dropped coconut, a grub,
       their mat, their backpack) is taken away. 'reset': everything this player has and has left about goes, and the game
       starts again from where they stand (who they are, and where, are kept). */
    else if (d.t === 'lift' && G.S && (!d.who || d.who === meName())) {
      const f = F();
      if (d.mat && f.matAt) { liftAt(f.matAt); f.matAt = null; }
      else if (d.pack && f.packAt) { liftAt(f.packAt); f.packAt = null; wear(); }
      else if (d.x != null) { const here = { map: 'world', x: d.x, y: d.y }; liftAt(here); if (ground().some(o => same(o, here))) groundTake(here); }
      lastSent = ''; if (G.autosave) G.autosave();
    }
    else if (d.t === 'strip' && G.S && (!d.me || d.me === meName())) {   // OUT OF THE GAME (Tom, 2026-12-07: "one rule for eliminating a player. regardless of the situation": everything they hold leaves with them)
      const f = F(), me = meName();
      PILE.forEach(q => { f[q[0]] = 0; });
      Object.assign(f, { idol: 0, idolAt: null, packAt: null, matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, boxId: null, map: 0, torch: 0, torchSet: null });
      crew.ground = ground().filter(g => !(g.by === me && (OWNED[g.item] || /^torch/.test(g.item)))); if (crew.mats) delete crew.mats[me]; if (crew.packs) delete crew.packs[me];   // and what was theirs alone, wherever they left it
      crewSave(); lastSent = ''; if (G.maps) G.syncIsland(); if (G.autosave) G.autosave();
    }
    else if (d.t === 'reset' && G.S) {
      const f = F();
      PILE.forEach(q => { f[q[0]] = 0; });
      Object.assign(f, { belly: null, idol: 0, idolAt: null, packAt: null, nuts: {}, ground: [], matAt: null, advantage: 0, moreIdols: 0, notes: [], finds: [], hand: null, fishNext: 0, biteNext: 0, boat: false, view: 'top', torch: 0, torchFor: null, torchSet: null, seat: null });   // and the torch: a new season hands out a new one (sweep, 2026-12-04)
      if (d.crew) crew = d.crew;                                   // the host's emptied set comes with the order
      if (G.autosave) G.autosave(); setTimeout(() => location.reload(), 60);
    }
    else if (d.t === 'tribal' && G.TRIBAL_SET && !G.HOSTMODE) G.TRIBAL_SET.setShut(!!d.shut);
    else if (d.t === 'seats' && G.tribalSeats && Array.isArray(d.seats)) d.seats.forEach((n, i) => { if (n) G.tribalSeats(i, n); });   // as many stumps as were sent (tribal_set.js)
    else if (d.t === 'snuff') puff = { x: d.x, y: d.y, t: 0 };     // a torch snuffed at Tribal: smoke where it went out   // Tribal is on: the set's gates are shut until the host sends everyone home
    else if (G.HOSTMODE) { /* the rest are orders for a castaway */ }
    else if (d.t === 'goto' && ISLAND.go) ISLAND.go(d.to);
    else if (d.t === 'join') { joining = { me: d.me || null }; joinId = d.me ? d.me.id : null; }     // the host began a season, or the player picked who to be: step in as them (done when the game is free)       // the host moves the player: to camp, or out to the big island
  };
  G.overlays.push(function tellCrew() {                          // draws nothing: it reports the hero's place whenever it changes
    if (G.state.scene !== 'world' || !G.player || !G.map || !G.S) return;
    if (G.wokeOnMat) { G.wokeOnMat = false; G.toast('YOU WAKE ON YOUR MAT'); }
    if (joining && !G.busy && !G.dlg && !G.HOSTMODE) {                          // become a cast member: their look and buff, set down at their tribe's camp
      const me = joining.me, was = F().me; joining = null; F().me = me ? { id: me.id, name: me.name, tribe: me.tribe, look: me.look, buff: me.buff } : null;
      const letIn = me && !me.waiting && wasQueued; if (me && !me.waiting) queueMark(false);
      if (me && me.waiting) { /* in the queue: they are set down when they are let in */ }
      else if (letIn && ISLAND.go && (me.here || me.at)) ISLAND.go(me.here || me.at, 'YOU ARE ' + me.name + ' OF ' + me.tribe);
      else if (me && me.at && ISLAND.go && (!was || was.id !== me.id || was.tribe !== me.tribe)) ISLAND.go(me.at, 'YOU ARE ' + me.name + ' OF ' + me.tribe);
      wear(); lastSent = ''; if (G.autosave) G.autosave();
    }
    if (G.inQueue()) { if (!G.busy) G.runScript(holdQueue); return; }   // waiting: held still, and nothing to tell the host
    if (!chan) return;
    if (!(G.tick % 300)) chan.postMessage({ t: 'alive', who: meName() });   // still here: the host's page lets a smart item go home when its holder stops saying so
    const P = G.player, f = F();
    const out = G.map.world ? { x: G.map.world.x0 + P.tx + P.mx, y: G.map.world.y0 + P.ty + P.my } : null;   // out on the big island: the place in whole-island tiles
    tellMine();
    const msg = { t: 'pos', me: meName(), tools: toolsHeld(), who: G.HOSTMODE ? 'HOST' : 'YOU', map: G.mapId, x: P.tx + P.mx, y: P.ty + P.my, world: out, dir: P.dir, pace: P.moving ? (P.speed || 2) : 0, pack: !f.packAt, packAt: f.packAt, matAt: f.matAt, seat: f.seat || null, chair: f.chair || null, crouch: !!(G.survivorCrouching && G.survivorCrouching()), torch: f.hand === 'torch_l' ? 'lit' : f.hand === 'torch' ? 'hand' : (f.torch || 0) > 0 ? 'pack' : f.torchSet ? 'holder' : null, carry: BOXES[f.hand] ? f.hand : null, look: G.survivorPose ? G.survivorPose() : null, has: (f.finds || []).map(n => n.name), belly: stepOf(belly().v), fed: Math.round(belly().fed * 10) / 10, thirst: thirstLvl(), drank: Math.round(thirst().fed * 100) / 100, deeds: f.deeds || null };
    const key = JSON.stringify(msg); if (key === lastSent) return;
    lastSent = key; msg.at = Date.now(); chan.postMessage(msg);
    if (!G.HOSTMODE) try { localStorage.setItem('survivor-presence', JSON.stringify(msg)); } catch (e) { /* fine */ }
  });
  /* SCHEDULE in the menu: the season as the host has laid it out, with the surprises left out (schedule.js) */
  G.syllabus = async function () {
    const S = window.SURVIVOR_SCHEDULE, days = S ? S.forPlayers(crew.schedule) : [];
    if (!days.length) return say('No schedule is posted yet.');
    if (!days.some(d => d.events.length)) return G.panel('SCHEDULE', days.map(d => d.name.replace(' \u00b7 ', ', ')).join('\n'));   // days only: the host calls each challenge and Tribal himself (Tom, 2026-12-05)
    await G.panel('SCHEDULE', days.map(d => d.name.replace(' \u00b7 ', ', ') + '\n' + (d.events.length ? d.events.map(e => S.time12(e.t) + ' ' + e.text).join('\n') : 'Nothing posted')).join('\n\n'));
  };
  /* something the crew hid comes out: it falls to the ground like anything else */
  async function reveal(c, x, y) {
    const spot = await drop(c.holds.type, x, y, { crew: c.id, text: c.holds.text || '', name: c.holds.name || '' });
    if (!spot) return say('Something is stuck in there. Clear the ground round it first.');
    c.found = G.HOSTMODE ? 'HOST' : 'YOU'; crewSave();
    await say('Something drops out!');
  }
  const search = (x, y, word, nothing) => { const c = crewAt(G.mapId, x, y); return work(x, y, hidden(c) ? (c.need || 3) : 3, word, () => hidden(c) ? reveal(c, x, y) : nothing()); };
  /* A cast member's look (season.js): the shared person, in their own hair, skin and shirt, with their tribe's buff.
     Each look is a style of its own, so the sprite store keeps them apart. The host page uses this too. */
  G.survivorLook = function (look, buff, pack, boat) {
    const cloth = look.cloth === 'tribe' || look.cloth == null ? buff : look.cloth;      // a plain figure wears a shirt in its tribe's colour (Tom, 2026-12-05)
    const id = 'cast_' + [look.hair, look.hairStyle, look.skin, cloth, buff, pack ? 1 : 0, boat ? 1 : 0].join('_');
    if (!G.STYLES[id]) G.STYLES[id] = Object.assign({}, G.STYLES.you, { id, hair: look.hair, hairStyle: look.hairStyle, skin: look.skin, cloth, addons: [['buff', buff]].concat(pack ? ['backpack'] : [], boat ? ['boat'] : []) });
    return G.STYLES[id];
  };
  function wear() {                                              // the hero's look: who he is this season (if the host has begun one), his backpack, the boat
    if (!G.player) return;
    const f = F(), me = f.me;
    G.player.style = G.HOSTMODE ? G.STYLES[f.boat ? 'host_boat' : 'host'] : me ? G.survivorLook(me.look, me.buff, !f.packAt, !!f.boat) : G.STYLES[(f.packAt ? 'you' : 'you_pack') + (f.boat ? '_boat' : '')];
  }
  G.survivorWear = wear;                                         // world.js calls this when he gets into or out of the boat   // the backpack shows on your back while you have it

  /* a thing drops from x,y (a tree, say), falls to clear ground close by, bounces and lies there */
  let fall = null;
  function landing(x, y) {
    const P = G.player, t = G.map.t;
    for (let r = 1; r <= 2; r++) {
      const spots = [];
      for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
        if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r || !t[j] || !PLAIN.includes(t[j][i])) continue;
        if ((i === P.tx && j === P.ty) || G.npcs.some(n => n.map === G.mapId && n.tx === i && n.ty === j)) continue;
        if ((G.WARPS[G.mapId] || []).some(w => w.x === i && w.y === j)) continue;
        spots.push([i, j]);
      }
      if (spots.length) return spots[Math.floor(Math.random() * spots.length)];
    }
    return null;
  }
  async function drop(item, x, y, more) {
    const spot = landing(x, y);
    if (!spot) return null;
    const AIR = 16, BOUNCE = 10;
    fall = { map: G.mapId, item, from: [x, y], to: spot, t0: G.tick, air: AIR, bounce: BOUNCE };
    await G.wait(AIR); G.audio.sfx('bump');
    await G.wait(BOUNCE);
    fall = null;
    const rec = Object.assign(ISLAND.where(G.mapId, spot[0], spot[1]), { item }, more || {});
    groundAdd(rec); layAt(rec, item);
    return spot;
  }
  G.overlays.push(function drawFall() {
    if (!fall || fall.map !== G.mapId || G.state.scene !== 'world' || !G.cam) return;
    const k = G.tick - fall.t0, a = G.at(fall.from[0], fall.from[1]), b = G.at(fall.to[0], fall.to[1]);       // from the tree to the ground, in either view
    const x0 = a.x + 4, y0 = a.y, x1 = b.x + 4, y1 = b.y + 5;
    let x, y;
    if (k < fall.air) { const u = k / fall.air; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * 5; }   // out and down, faster as it falls
    else { const u = Math.min(1, (k - fall.air) / fall.bounce); x = x1; y = y1 - Math.sin(u * Math.PI) * 4; }                       // one small bounce
    G.ctx.drawImage(G.itemIcon(fall.item), Math.round(x), Math.round(y));
  });

  /* collecting: face a thing and reach for it or press the button (or, for a kind in WALK_OVER, walk over it). It goes into the backpack, if the backpack is
     with you. Returns a little scene to play, or nothing. */
  /* an idol or an advantage the crew gave a name and words to: what the finder reads, and what the backpack remembers */
  const keep = (f, g, item) => { f.finds = (f.finds || []).concat([{ item, name: g.name, text: g.text || '' }]); };
  const parchment = g => G.panel(g.name, g.text || 'Nothing more is written on it.');
  const GIVEN = id => (id === 'torch' || id === 'ttorch') ? 'FOR YOUR HANDS: ' : 'IN YOUR BACKPACK: ';   // what the host hands over: a torch is carried by hand, and comes to hand when they are free
  const WORD = CAT.VIEWS.WORD();                                 // the game's word for every thing (catalog.js, THINGS: word)
  G.SURVIVOR_TABLES = () => ({ WORD, PILE, SMART_WORD, BLADE, BOXES, NEEDS_BOX, FOUND, BUILDS, CRAFTS, FOOD, BELLY, THIRST, FIRE, PALM, BAMBOO, FROND, LEAF, GRUB, NOT_HELD, TRAIL, HANDS_ONLY, OWNED, PACK, SPAWN: G.SURVIVOR_SPAWN, NIGHT, FISH, REACH, MAGNET, FLINT: [FLINT_NEAR, FLINT_REACH], KIND, WORLD: G.SURVIVOR_WORLD_T, RIDE: G.SURVIVOR_RIDE });   // every table the catalogue holds, as the game uses it (the catalogue's check compares them)
  G.SURVIVOR_WORD = WORD;                                        // the game's own word for every thing (the host's map names what lies on the ground by it)
  /* the host's catalogue (Tom, 2026-12-02): what the backpack calls a pile of each. They are carried and counted; what they DO (eating, tools) is not built. */
  const PILE = CAT.VIEWS.PILE();                                 // (catalog.js, THINGS: pile and pileAt)
  function collect(x, y, walked) {
    const f = F(), l = lyingAt(G.mapId, x, y);
    if (!l || !WORD[l.item]) return null;                        // the backpack, the mat and the crew's plants are not picked up this way
    if (f.packAt) {
      if (l.item === 'idol' && !walked) return () => say('An idol! But your backpack is not with you. You cover it with leaves again.');
      G.toast('NO BACKPACK. IT STAYS.'); return null;
    }
    if (notYours(ISLAND.where(G.mapId, x, y), l.item)) return null;
    if (!OWNED[l.item] && packRoom() < 1) { G.toast('BACKPACK FULL'); return null; }   // nine slots (a find is not a gift: Tom, 2026-12-07)
    const here = ISLAND.where(G.mapId, x, y);
    liftAt(here);
    const g = groundTake(here) || {};
    if (l.item === 'idol') {
      if (g.crew) f.moreIdols = (f.moreIdols || 0) + 1; else { f.idol = 2; f.idolAt = null; }
      G.audio.sfx('win');
      if (g.name) keep(f, g, 'idol');                             // the crew named it and said what it does: the finder reads that
      return async () => { if (g.name) { await say('An idol!'); await parchment(g); } else await say('A hidden immunity idol.'); await say('You push it deep into your backpack.'); G.unlock('idol'); G.autosave(); };
    }
    if (l.item === 'note') {
      f.notes = (f.notes || []).concat([g.text || '']); G.audio.sfx('select');
      return async () => { await say('A note. It says:'); await say(g.text || 'Nothing. It is blank.', { name: 'NOTE' }); G.autosave(); };
    }
    f[l.item] = (f[l.item] || 0) + 1; G.audio.sfx(l.item === 'advantage' ? 'win' : 'select');
    if (l.item === 'advantage' && g.name) {
      keep(f, g, 'advantage');
      return async () => { await say('An advantage!'); await parchment(g); await say('You push it deep into your backpack.'); G.autosave(); };
    }
    G.toast(WORD[l.item] + ' +1');
    return null;
  }
  G.islandStep = function () {
    if (ISLAND.step) ISLAND.step();                               // out on the big island: move on to the next room without a seam
    const P = G.player, scene = collect(P.tx, P.ty, true); if (scene) G.runScript(scene); return !!scene;
  };

  /* ---------------- finding takes effort: stand at a thing and work at it ---------------- */
  let lastKey = null, count = 0, fx = null;
  async function work(x, y, need, word, done) {
    const key = G.mapId + ':' + x + ',' + y;
    if (key !== lastKey) { lastKey = key; count = 0; }          // it has to be the same thing, three times running
    count++;
    fx = { map: G.mapId, x, y, until: G.tick + 16 };
    G.audio.sfx('bump');
    await G.wait(14);
    if (count < need) { G.toast(word + '.'.repeat(count)); return; }
    count = 0; lastKey = null;
    await done();
  }
  G.overlays.push(function drawRustle() {                         // leaves fly out of whatever is being shaken
    if (!fx || fx.map !== G.mapId || G.state.scene !== 'world' || !G.cam || G.tick >= fx.until) return;
    const k = 16 - (fx.until - G.tick), at = G.at(fx.x, fx.y), sx = at.x + 8, sy = at.y + 7;     // G.at: the right spot on the screen in either view
    [[-1, -1], [1, -1], [-1, 0.4], [1, 0.5], [0, -1.3]].forEach(([dx, dy], i) => {
      G.rect(Math.round(sx + dx * (3 + k * 0.6) + ((k + i) & 1)), Math.round(sy + dy * (3 + k * 0.5) + k * 0.15), 2, 1, i % 2 ? C.EM : C.MT);
    });
  });

  /* ---------------- the backpack: a thing in the world ---------------- */
  function inside() {
    const f = F(), l = [], idols = (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0);
    if (idols === 1) l.push('A hidden immunity idol'); else if (idols) l.push('Hidden immunity idols: ' + idols);
    if (f.advantage) l.push('Advantages: ' + f.advantage);
    (f.finds || []).forEach(n => l.push('\n' + n.name + '\n' + (n.text || '')));        // each named one, and what it does
    if (f.notes && f.notes.length) l.push('Notes: ' + f.notes.length);
    PILE.forEach(q => { if (f[q[0]]) l.push(q[1] + ': ' + f[q[0]]); });
    Object.keys(f.carry || {}).forEach(k => { const c = f.carry[k]; if (c.n) l.push(c.name + ': ' + c.n); });   // carried whole, by name
    return l.length ? l.join('\n') : 'Empty, apart from sand.';
  }
  G.packInside = inside;
  const lookInside = () => G.panel('BACKPACK', inside());
  /* A BACKPACK IS LOOK ONLY (Tom, 2026-12-04: "somebody could come up to it and look in it. But they wouldn't be able to
     relocate it. Or take something out of it"). Another player's backpack, set down, lies there in everyone's game. Walk up
     and press A: everything in it is listed, an idol and an advantage too ("they can still be visible in a backpack inventory
     if someone's able to look"). There is no way to take from it or to move it: only its owner picks it up. */
  const othersPacks = () => { const k = crew.packs || {}, me = meName(); return Object.keys(k).filter(w => w !== me && k[w] && typeof k[w].x === 'number'); };
  const packOwner = here => othersPacks().find(w => same(crew.packs[w], here)) || null;
  const lookInTheirs = w => G.panel(String(w).toUpperCase() + '\'S BACKPACK', crew.packs[w].inside || 'Empty, apart from sand.');
  async function setDown() {
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    F().packAt = ISLAND.where(G.mapId, x, y);
    layAt(F().packAt, 'pack'); wear();
    G.audio.sfx('move'); G.toast('BACKPACK SET DOWN'); G.unlock('pack');
  }
  async function pickUp(x, y) {
    const i = await G.ask(['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT'], { ui: 'su1' });
    if (i === 0) { liftAt(F().packAt); F().packAt = null; wear(); G.audio.sfx('select'); G.toast('BACKPACK ON'); }
    else if (i === 1) await lookInside();
  }
  G.packMenu = async function () {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You left it out on the set.');
    const i = await G.ask(['EAT', 'LOOK INSIDE', 'SET IT DOWN'], { ui: 'su3' });
    if (i === 0) await eat(); else if (i === 1) await lookInside(); else if (i === 2) await setDown();
  };

  /* ---------------- THE BACKPACK VIEW (Tom, 2026-12-02) ----------------
     "i want pressing menu to take you to the backpack view. like looking into it. or the back of it as a background ... then
     the stuff: mat, idols, wood, schedule." MENU opens this, not a list of words. You look down into the pack: every kind of
     thing in it is one square with its picture and how many. The sleeping mat is rolled across the top, the schedule is
     the paper down the side. Move to a thing and the bottom lines say what it is and what A does. The old menu's test rows
     (view, set map, boat, sound, save, story menu) wait behind MORE until the console has its own switches (Tyler's). */
  let packView = null;
  const EDIBLE = id => { const base = id.replace(/_[co]$/, ''); return !!FOOD[base]; };
  function packSlots() {                                         // every kind of thing in the pack, in the order it is shown
    const f = F(), out = [], idols = (f.idol === 2 ? 1 : 0) + (f.moreIdols || 0);
    if (f.packAt) return out;
    /* WHAT IS IN YOUR HANDS IS THE FIRST SQUARE (Tom, 2026-12-05, the Zelda way: "the backpack inventory system for putting an
       item back feels clunky"). The backpack opens with the cursor on it: A puts it away. A on anything else takes that out,
       and what you held goes in by itself: a swap. (This replaces 4 December's "the backpack button puts it away".) */
    /* ONE SQUARE A THING (2026-12-07): six bamboo are six squares. The hands are not in here: they are a spot of their own. */
    const each = (n, sl) => { for (let i = 0; i < n; i++) out.push(sl); };
    PILE.forEach(q => { if (f[q[0]] > 0 && EDIBLE(q[0])) each(f[q[0]], { icon: q[0], n: 1, name: WORD[q[0]] || q[1].toUpperCase(), eat: q[0], take: q[0] }); });
    PILE.forEach(q => { if (f[q[0]] > 0 && !EDIBLE(q[0]) && q[0].indexOf('canteen') !== 0) each(f[q[0]], { icon: q[0], n: 1, name: WORD[q[0]] || q[1].toUpperCase(), says: 'Use it out on the set.', take: q[0] }); });
    each(idols, { icon: 'idol', n: 1, name: 'HIDDEN IDOL', says: 'Play it at Tribal Council.' });
    each(f.advantage || 0, { icon: 'advantage', n: 1, name: 'ADVANTAGE', says: 'Keep it secret.' });
    (f.finds || []).forEach(n => out.push({ icon: n.item === 'idol' || n.item === 'advantage' || n.item === 'note' ? n.item : 'note', n: 1, name: String(n.name || 'A FIND').toUpperCase(), read: [n.name, n.text || ''] }));
    (f.notes || []).forEach(t => out.push({ icon: 'note', n: 1, name: 'NOTE', read: ['NOTE', t || 'Nothing is written on it.'] }));
    return out;
  }
  /* THE POCKETS (Tom, 2026-12-07, 08:45: "like how backpacks have a little water bottle spot"; "I want the map in its own pocket above
     the canteen"). The map and the canteen do not take one of the nine squares: each has a pocket of its own, under the hand. */
  const pockets = () => { const f = F(); return [f.map > 0 ? { icon: 'map', n: 1, name: 'MAP', map: true, take: 'map' } : null,
    (f.canteen_f || 0) + (f.canteen || 0) > 0 ? { icon: f.canteen_f ? 'canteen_f' : 'canteen', n: 1, name: f.canteen_f ? 'CANTEEN, FULL' : 'CANTEEN, EMPTY', drink: !!f.canteen_f, take: f.canteen_f ? 'canteen_f' : 'canteen' } : null]; };
  const PV = { gx: 4, gy: 17, cw: 31, ch: 27, cols: 3, rows: 3, sx: 131, sw: 27, sh: 18, hx: 98, palette: true };
  G.survivorPackLook = PV;                                       // (tests and pictures: the palette switch)                // the grid, and where the side strip starts
  const SP = 20.3;                                              // the side buttons: four, this far apart (the height of the grid between them)
  const SIDE = [['sched', 'SCHEDULE', 'The season, day by day.', 'READ'], ['build', 'BUILD', 'Furniture for camp.', 'OPEN'], ['down', 'SET PACK DOWN', 'Leave it on the ground.', 'SET DOWN'], ['more', 'EDIT', 'Sound and buttons.', 'OPEN']];
  function pvAt(q) {                                             // what the cursor is on: { kind, slot? , side? }
    if (q.at === 'mat') return { kind: 'mat' };
    if (q.at === 'side') return { kind: 'side', side: SIDE[q.s] };
    if (q.at === 'hand') return { kind: 'hand' };
    if (q.at === 'pocket') return { kind: 'slot', pocket: q.k, slot: pockets()[q.k] || null };
    return { kind: 'slot', slot: q.slots[q.top * PV.cols + q.r * PV.cols + q.c] || null };
  }
  async function pvDo(q) {                                       // A on whatever the cursor is on. true: shut the view
    const w = pvAt(q), f = F();
    if (w.kind === 'mat') { await G.matMenu(); return true; }
    if (w.kind === 'side') {
      if (w.side[0] === 'sched') { await G.syllabus(); return false; }
      if (w.side[0] === 'build') { q.then = 'build'; return true; }                           // the pack shuts, then the list and the marker
      if (w.side[0] === 'down') { if (f.packAt) { await say('Your backpack is not with you. You left it out on the set.'); return false; } await setDown(); return true; }
      /* THE PAINTBRUSH (Tom, 2026-12-07: "that's where we're gonna put the editor for your character. And for your torch"; of the old game
         menu: "a lot of that is just development stuff that won't be needed"). It holds what a player needs: sound, the buttons, a clean
         start. The character and torch editors come here when they are built. The old menu shows only on the host's own game or with
         ?dev=1 in the address. */
      { const dev = G.HOSTMODE || /[?&]dev=1\b/.test(location.search), opts = ['SOUND ' + (G.audio.isMuted() ? 'OFF' : 'ON'), 'ARRANGE BUTTONS', 'RESET THIS GAME'].concat(dev ? ['GAME MENU'] : [], ['BACK']), i = await G.ask(opts), o = opts[i];
        if (o && o.indexOf('SOUND') === 0) { G.audio.setMuted(!G.audio.isMuted()); G.audio.init(); return false; }
        if (o === 'ARRANGE BUTTONS' && G.pad && G.pad.arrange) { G.pad.arrange(true); return true; }
        if (o === 'RESET THIS GAME') { await G.resetMine(); return true; }
        if (o === 'GAME MENU') { await oldMenu(); return true; } return false; }
    }
    if (w.kind === 'hand') { if (f.hand && stow()) G.audio.sfx('move'); return false; }      // the hands: A puts it away, if a slot is free
    const sl = w.slot; if (!sl) return false;
    if (sl.map) { const i = await G.ask(['OPEN', 'TAKE OUT', 'BACK']); if (i === 0) { q.then = 'map'; return true; } if (i !== 1) return false; }
    else if (sl.drink != null) { const i = await G.ask([sl.drink ? 'DRINK' : 'EMPTY', 'TAKE OUT', 'BACK']); if (i === 0) { if (sl.drink) drink(); else await say('Empty. A well fills it.'); return false; } if (i !== 1) return false; }
    if (sl.take) { if (f[sl.take] > 0) { f[sl.take]--; if (!G.survivorHands.toHand(sl.take)) f[sl.take]++; } return true; }   // into your hands (HANDS, below): the view shuts so you can use it
    if (sl.read) { await G.panel(String(sl.read[0]).toUpperCase(), sl.read[1]); return false; }
    await say(sl.says); return false;
  }
  const oldMenu = () => G.packOldMenu();                     // the engine's own list of words (story_hooks.js keeps it)
  async function openPack() {
    const q = packView = { at: 'grid', r: 0, c: 0, s: 0, top: 0, slots: packSlots(), t: 0, tap: null };
    if (F().packAt) { q.at = 'side'; q.s = 0; } else if (F().hand) q.at = 'hand';   // it opens on what you hold: A puts it away
    G.input.clear(); G.audio.sfx('select');
    try {
      while (true) {
        await G.frame(); q.t++; q.slots = packSlots();
        const maxTop = Math.max(0, Math.ceil(q.slots.length / PV.cols) - PV.rows); q.top = Math.min(q.top, maxTop);
        let b = G.input.pop();
        if (q.tap) { const tp = q.tap; q.tap = null; const same = tp.at === q.at && (tp.at === 'mat' || tp.at === 'hand' || (tp.at === 'pocket' ? tp.k === q.k : false) || (tp.at === 'side' ? tp.s === q.s : tp.r === q.r && tp.c === q.c)); if (tp.at === 'shut') b = 'b'; else { q.at = tp.at; if (tp.at === 'side') q.s = tp.s; if (tp.at === 'pocket') q.k = tp.k; if (tp.at === 'grid') { q.r = tp.r; q.c = tp.c; } if (same) b = 'a'; else G.audio.sfx('move'); } }
        if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'a') { G.audio.sfx('select'); if (await pvDo(q)) break; G.input.clear(); continue; }
        const was = q.at + q.r + q.c + q.s + q.top + (q.k || 0);
        if (q.at === 'mat') { if (b === 'down') q.at = F().packAt ? 'side' : 'grid'; }
        else if (q.at === 'side') { if (b === 'up') { if (q.s > 0) q.s--; else if (hasMat()) q.at = 'mat'; } else if (b === 'down') q.s = Math.min(SIDE.length - 1, q.s + 1); else if (b === 'left' && !F().packAt) { if (q.s === 0) q.at = 'hand'; else { q.at = 'pocket'; q.k = q.s < 3 ? 0 : 1; } } }
        else if (q.at === 'hand') { if (b === 'up') { if (hasMat()) q.at = 'mat'; } else if (b === 'right') { q.at = 'side'; q.s = 0; } else if (b === 'down') { q.at = 'pocket'; q.k = 0; } else if (b === 'left') { q.at = 'grid'; q.c = PV.cols - 1; q.r = 0; } }
        else if (q.at === 'pocket') { if (b === 'up') { if (q.k) q.k = 0; else q.at = 'hand'; } else if (b === 'down') q.k = 1; else if (b === 'right') { q.at = 'side'; q.s = q.k ? 3 : 1; } else if (b === 'left') { q.at = 'grid'; q.c = PV.cols - 1; q.r = q.k + 1; } }
        else { if (b === 'left') q.c = Math.max(0, q.c - 1); else if (b === 'right') { if (q.c < PV.cols - 1) q.c++; else if (q.r === 0) q.at = 'hand'; else { q.at = 'pocket'; q.k = Math.min(1, q.r - 1); } }
          else if (b === 'up') { if (q.r > 0) q.r--; else if (q.top > 0) q.top--; else if (hasMat()) q.at = 'mat'; } else if (b === 'down') { if (q.r < PV.rows - 1) q.r++; else if (q.top < maxTop) q.top++; } }
        if (was !== q.at + q.r + q.c + q.s + q.top + (q.k || 0)) G.audio.sfx('move');
      }
    } finally { packView = null; G.input.clear(); }
    if (q.then === 'build') await buildFlow();
    if (q.then === 'map') await openMap();
  }
  G.openPack = openPack;
  addEventListener('pointerdown', e => {                          // a tap picks a thing; a second tap on it is A; a tap on the bottom lines shuts the pack
    const q = packView; if (!q || e.target !== G.cv || G.dlg || G.listUI) return; e.stopPropagation(); e.preventDefault();
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (y < 15) { if (hasMat()) q.tap = { at: 'mat' }; }
    else if (y >= 104) q.tap = { at: 'shut' };
    else if (x >= PV.sx) q.tap = { at: 'side', s: Math.max(0, Math.min(SIDE.length - 1, Math.floor((y - PV.gy) / SP))) };
    else if (x >= PV.hx - 2 && !F().packAt) { const row = Math.max(0, Math.min(2, Math.floor((y - PV.gy) / PV.ch))); q.tap = row ? { at: 'pocket', k: row - 1 } : { at: 'hand' }; }
    else if (!F().packAt) q.tap = { at: 'grid', c: Math.max(0, Math.min(PV.cols - 1, Math.floor((x - PV.gx) / PV.cw))), r: Math.max(0, Math.min(PV.rows - 1, Math.floor((y - PV.gy) / PV.ch))) };
  }, true);
  G.overlays.push(function drawPack() {
    const q = packView; if (!q) return; const f = F(), gone = !!f.packAt, blink = (G.tick >> 4) & 1, hi = on => on ? (blink ? C.AM : C.CR) : C.IN;
    const icon = (id, x, y) => { G.ctx.imageSmoothingEnabled = false; const c = G.itemIcon(id); if (c) G.ctx.drawImage(c, x, y, c.width * 2, c.height * 2); };
    G.rect(0, 0, 160, 144, C.WN); for (let i = 0; i < 26; i++) G.rect((i * 29) % 157, 15 + (i * 17) % 88, 3, 1, C.PE);             // the canvas of the pack
    /* the mat, rolled and strapped across the top */
    G.rect(0, 0, 160, 14, C.IN); G.rect(40, 1, 3, 12, C.WN); G.rect(117, 1, 3, 12, C.WN);                              // the straps, empty until you have a mat (you weave it: BUILD)
    if (hasMat()) { G.rect(16, 1, 128, 12, hi(q.at === 'mat')); G.rect(17, 2, 126, 10, C.EM); for (let i = 0; i < 9; i++) G.rect(24 + i * 14, 2, 1, 10, C.MT); G.rect(40, 1, 3, 12, C.WN); G.rect(117, 1, 3, 12, C.WN);
      G.rect(54, 3, 52, 9, C.EM); G.text('MAT', 71, 3, C.CR); }
    /* the inside: dark, with a square for each kind of thing */
    G.rect(PV.gx - 2, PV.gy - 2, PV.cw * PV.cols + 2, PV.ch * PV.rows + 2, C.IN);
    for (let i = 0; i < PV.cols * PV.rows; i++) { const c = i % PV.cols, r = Math.floor(i / PV.cols), x = PV.gx + c * PV.cw, y = PV.gy + r * PV.ch, on = q.at === 'grid' && q.r === r && q.c === c, sl = gone ? null : q.slots[q.top * PV.cols + i];
      G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? C.AM : C.CR) : C.PW); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, gone ? C.PW : on ? C.BT : C.LV);
      if (sl) icon(sl.icon, x + 6, y + 4); }
    G.rect(PV.hx - 2, PV.gy - 2, PV.cw + 2, PV.ch * 3 + 2, C.IN);                                  // the middle column: the hands, then the two pockets
    if (!gone) { const x = PV.hx, y = PV.gy, on = q.at === 'hand'; G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? C.AM : C.CR) : C.AM); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, C.CR); G.text('HAND', x + 3, y + PV.ch - 11, C.PW); if (f.hand) icon(f.hand, x + 6, y + 1); }
    pockets().forEach((sl, k) => { const x = PV.hx, y = PV.gy + (k + 1) * PV.ch, on = q.at === 'pocket' && q.k === k; G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? C.AM : C.CR) : C.WN); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, gone ? C.WN : C.PE); G.rect(x + 1, y + 1, PV.cw - 4, 3, C.WN); G.rect(x + 3, y + 2, PV.cw - 8, 1, C.BT); if (sl && !gone) icon(sl.icon, x + 6, y + 6); });   // a pocket: its flap and stitching
    const maxTop = Math.max(0, Math.ceil(q.slots.length / PV.cols) - PV.rows); if (!gone && q.top < maxTop && blink) G.text('v', PV.gx + 60, PV.gy + PV.ch * PV.rows - 3, C.AM); if (!gone && q.top > 0 && blink) G.text('^', PV.gx + 60, PV.gy - 4, C.AM);
    /* down the side: the schedule paper, the strap to set it down, and the rest */
    SIDE.forEach((sd, i) => { const sx = PV.sx, sw = PV.sw, y = Math.round(PV.gy + i * SP), on = q.at === 'side' && q.s === i; G.rect(sx, y, sw, PV.sh, hi(on)); G.rect(sx + 1, y + 1, sw - 2, PV.sh - 2, sd[0] === 'sched' ? C.CR : sd[0] === 'down' ? C.PE : sd[0] === 'build' ? C.AM : C.LV);
      if (sd[0] === 'sched') { for (let k = 0; k < 4; k++) G.rect(sx + 5, y + 5 + k * 3, k === 3 ? 9 : 17, 1, C.PW); G.rect(sx + 5, y + 3, 7, 1, C.RB); }
      else if (sd[0] === 'build') {                               // a hammer and a ruler (Tom, 2026-12-07: "let's go hammer and ruler")
        G.rect(sx + 4, y + 3, 9, 4, C.IN); G.rect(sx + 5, y + 4, 7, 2, C.PW); G.rect(sx + 7, y + 7, 3, 8, C.IN); G.rect(sx + 8, y + 7, 1, 7, C.WN);
        G.rect(sx + 15, y + 3, 7, 12, C.IN); G.rect(sx + 16, y + 4, 5, 10, C.BT); for (let k = 0; k < 4; k++) G.rect(sx + 16, y + 5 + k * 3, k % 2 ? 2 : 3, 1, C.IN); }
      else if (sd[0] === 'down') {                                // the backpack as it looks on the console, an arrow down, the ground ("the icon doesn't look like the actual backpack")
        const bx = sx + 3, by = y + 2; G.rect(bx + 1, by, 2, 2, C.IN); G.rect(bx + 6, by, 2, 2, C.IN); G.rect(bx, by + 1, 9, 9, C.IN); G.rect(bx + 1, by + 2, 7, 7, C.WN); G.rect(bx + 1, by + 2, 7, 2, C.PE); G.rect(bx + 4, by + 4, 1, 2, C.BT); G.rect(bx + 2, by + 6, 5, 2, C.IN); G.rect(bx + 3, by + 6, 3, 1, C.WN);
        const ax = sx + 18; G.rect(ax, y + 3, 2, 7, C.IN); G.rect(ax - 2, y + 8, 6, 1, C.IN); G.rect(ax - 1, y + 9, 4, 1, C.IN); G.rect(ax, y + 10, 2, 1, C.IN); G.rect(sx + 3, y + 14, sw - 6, 1, C.IN); }
      else {                                                      // THE PAINTBRUSH (Tom, 2026-12-07, 09:53: "It needs to have the bristles. The handle look okay ... less like ... a lollipop with a wrapper"): a tapered head of bristles, strand by strand, wet paint on the tip, a metal band, the handle
        const pal = PV.palette, cx = sx + (pal ? 8 : 14);
        G.rect(cx - 4, y + 1, 8, 7, C.IN);                                                                                          // a flat head of bristles, ragged at the tip
        for (let k = 0; k < 6; k++) { const x = cx - 3 + k, top = y + 2 + (k % 2); G.rect(x, top, 1, y + 8 - top, k % 2 ? C.AM : C.BT); G.rect(x, top, 1, 2, C.RB); }   // each strand, wet paint on its end
        G.rect(cx - 2, y + 2, 1, 1, C.RO);
        G.rect(cx - 4, y + 8, 8, 3, C.IN); G.rect(cx - 3, y + 9, 6, 1, C.PW); G.rect(cx - 3, y + 9, 2, 1, C.LV);                       // the metal band
        G.rect(cx - 2, y + 11, 4, 5, C.IN); G.rect(cx - 1, y + 11, 2, 4, C.WN); G.rect(cx - 1, y + 11, 1, 3, C.PE);                    // the handle
        if (pal) { const px = sx + 15, py = y + 5;                  // a palette beside it: a thumb hole and three dabs
          G.rect(px + 1, py, 8, 1, C.IN); G.rect(px, py + 1, 10, 7, C.IN); G.rect(px + 1, py + 8, 8, 1, C.IN); G.rect(px + 1, py + 1, 8, 7, C.PE); G.rect(px + 6, py + 5, 2, 2, C.IN);
          G.rect(px + 2, py + 2, 2, 2, C.RB); G.rect(px + 5, py + 2, 2, 2, C.SA); G.rect(px + 2, py + 5, 2, 2, C.EM); } } });
    /* the bottom lines: what it is, and what A does */
    G.rect(0, 104, 160, 40, C.CR); G.rect(0, 104, 160, 1, C.IN);
    const w = pvAt(q); let name = '', line = '', act = '';
    const handName = () => WORD[f.hand] || (BOXES[f.hand] || {}).name || (G.items[f.hand] || {}).name || 'THING';
    if (gone && w.kind === 'slot') { name = 'NOT WITH YOU'; line = 'You left it on the set.'; }
    else if (w.kind === 'mat') { name = 'SLEEPING MAT'; line = f.matAt ? 'It is laid out. Move it?' : 'Lay it on clear ground.'; act = 'A ' + (f.matAt ? 'MOVE' : 'LAY'); }
    else if (w.kind === 'side') { name = w.side[1]; line = w.side[0] === 'down' && gone ? 'It is not with you.' : w.side[2]; act = 'A ' + w.side[3]; }
    else if (w.slot && w.slot.drink != null) { name = w.slot.name; line = 'Thirst: ' + THIRST_NAME[thirstLvl()].toLowerCase() + '.'; act = 'A USE'; }
    else if (w.slot && w.slot.map) { name = 'MAP'; act = 'A USE'; }
    else if (w.kind === 'hand') { name = f.hand ? 'IN HAND: ' + handName() : 'EMPTY HANDS'; const big = BOXES[f.hand] || HANDS_ONLY.indexOf(f.hand) >= 0; line = !f.hand ? '' : big ? 'Carried by hand.' : ''; act = f.hand && !big ? 'A PUT AWAY' : ''; }
    else if (w.slot) { const sl = w.slot; name = sl.name; if (sl.eat) { const base = sl.eat.replace(/_[co]$/, ''), d = FOOD[base], lvl = /_c$/.test(sl.eat) ? d.cooked : /_o$/.test(sl.eat) ? d.raw : d.open ? -1 : d.raw; line = lvl === -1 ? 'Shut. Crack it on a rock.' : !lvl ? 'Cook it first.' : 'Eat it: belly ' + STEP_NAME[lvl].toLowerCase() + '.'; act = 'A TAKE OUT'; } else { line = sl.read ? 'Something is written.' : sl.says; act = sl.read ? 'A READ' : sl.take ? 'A TAKE OUT' : ''; } }
    else { name = q.slots.length ? 'EMPTY' : 'EMPTY BACKPACK'; line = q.slots.length ? '' : 'Apart from sand.'; }
    G.text(name.slice(0, 25), 5, 108, C.IN); G.wrap(line, 25).slice(0, 1).forEach((l, i) => G.text(l, 5, 119 + i * 9, C.PW));
    if (act) G.text(act, 5, 135, C.RB); G.text('B CLOSE', 113, 135, C.PW);
  });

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
    const f = F(), t = now || Date.now(); if (!f.belly) f.belly = { v: 0, t, fed: 0 };
    const B = f.belly; let h = Math.max(0, (t - B.t) / 3600000); B.t = t;
    while (h > 0 && B.v > 0) {                                   // step by step down: each step earns its own points for as long as he was on it
      const lvl = stepOf(B.v), edge = Math.max(0, (lvl - 0.5) / 2), tEdge = Math.log((B.v + kc) / (edge + kc)) / kb, d = Math.min(h, tEdge);
      B.fed += lvl * d / K; B.v = d >= tEdge ? edge : (B.v + kc) * Math.exp(-kb * d) - kc; h -= d;
    }
    return B;
  }
  G.survivorBelly = belly; G.survivorStep = () => stepOf(belly().v);
  async function eat(one) {
    const f = F(), list = [];
    Object.keys(FOOD).forEach(id => {
      const d = FOOD[id];
      if (f[id + '_c'] > 0) list.push([id + '_c', WORD[id] + ', COOKED X' + f[id + '_c'], d.cooked]);
      if (d.open) { if (f[id + '_o'] > 0) list.push([id + '_o', WORD[id] + ', OPEN X' + f[id + '_o'], d.raw]); if (f[id] > 0) list.push([id, WORD[id] + ', WHOLE X' + f[id], -1]); }
      else if (f[id] > 0) list.push([id, WORD[id] + ', RAW X' + f[id], d.raw]);
    });
    if (!list.length) return say('Nothing to eat in your backpack.');
    const i = one ? list.findIndex(q => q[0] === one) : await G.ask(list.map(q => q[1]), { ui: 'journal', rows: Math.min(list.length, 6) });
    if (i < 0) return;
    let [key, , lvl] = list[i];
    if (lvl === -1) {                                            // a whole coconut: it has to be opened
      if (!cut()) return say('It is shut tight. Bash it open on a rock, or use the machete.');
      f[key]--; key = key + '_o'; f[key] = (f[key] || 0) + 1; lvl = FOOD.coconut.raw;
    }
    if (!lvl) return say('That has to be cooked first.');
    const B = belly();
    if (stepOf(B.v) >= lvl) return say('You are too full for that. It would not fill you any more.');
    f[key]--; B.v = lvl / 2; G.audio.sfx('select'); lastSent = '';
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
  const WEDGE = [8, 7, 6, 5, 4, 3];                               // the height of each cell, left to right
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
    const f = F(), t = now || Date.now(); if (!f.thirst) f.thirst = { v: 0, t, fed: 0 };
    if (!f.gotMap) { f.gotMap = 1; f.map = 1; }                  // and a map (2026-12-07: a thing like any other now)
    if (!f.gotCanteen) { f.gotCanteen = 1; if (!(f.canteen || 0) && !(f.canteen_f || 0)) f.canteen = 1; }   // everyone starts with a canteen, empty
    const T = f.thirst; let h = Math.max(0, (t - T.t) / 3600000); T.t = t;
    while (h > 0 && T.v > 0) { const lvl = lvlOfThirst(T.v), edge = (lvl - 1) / 3, tEdge = (T.v - edge) * THIRST.hours, d = Math.min(h, tEdge); T.fed += THIRST.pts[lvl] * d; T.v = d >= tEdge ? edge : T.v - d / THIRST.hours; h -= d; }
    return T;
  }
  const thirstLvl = () => lvlOfThirst(thirst().v);
  G.survivorThirst = thirst; G.survivorThirstLvl = thirstLvl;
  function drink() {
    const f = F(); if (!(f.canteen_f > 0)) return false;
    f.canteen_f--; f.canteen = (f.canteen || 0) + 1; thirst().v = 1; G.audio.sfx('select'); lastSent = ''; G.toast('THIRST: HIGH. ' + THIRST.pts[3] + ' AN HOUR'); G.autosave(); return true;
  }
  G.survivorDrink = drink;
  async function wellUse() {
    const f = F(); thirst();
    if (f.packAt) return say('Your backpack is not with you.');
    if (f.hand === 'canteen') { f.hand = 'canteen_f'; deed('water'); G.audio.sfx('win'); G.toast('CANTEEN FULL'); lastSent = ''; G.autosave(); return; }
    if (f.hand === 'canteen_f') return G.toast('YOUR CANTEEN IS FULL');
    if (f.canteen > 0) { f.canteen--; f.canteen_f = (f.canteen_f || 0) + 1; G.audio.sfx('win'); G.toast('CANTEEN FULL'); lastSent = ''; G.autosave(); return; }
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
  let nightCv = null;
  const nightNow = () => { const SC = window.SURVIVOR_SCHEDULE, S = crew.season; return SC && S && S.begun ? SC.island(S, Date.now()) : null; };
  G.survivorNight = nightNow;
  function drawNight() {
    if (G.state.scene !== 'world' || !G.cam || !G.map || !G.map.world || !G.at) return;
    const N = nightNow(); if (!N || N.dark <= 0.005) return;
    if (!nightCv) { nightCv = document.createElement('canvas'); nightCv.width = 160; nightCv.height = 144; }
    const x = nightCv.getContext('2d'), k = N.dark, w = N.dusk * (1 - k * 0.6), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const tint = mix(mix([255, 255, 255], NIGHT.warm, Math.min(1, w * 1.4)), NIGHT.col, k);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgb(' + tint + ')'; x.fillRect(0, 0, 160, 144);
    x.globalCompositeOperation = 'lighten';
    const wx = G.map.world, glow = (tx, ty, r) => { const a = G.at(tx - wx.x0, ty - wx.y0), cx = a.x + 8, cy = a.y + 8, R = r * 16 + Math.sin(G.tick / 7 + tx * 3 + ty) * NIGHT.flick; if (cx < -R || cx > 160 + R || cy < -R || cy > 144 + R) return;
      const g = x.createRadialGradient(cx, cy, 2, cx, cy, R); g.addColorStop(0, 'rgb(' + NIGHT.glow + ')'); g.addColorStop(0.55, 'rgba(' + mix(NIGHT.glow, tint, 0.55) + ',1)'); g.addColorStop(1, 'rgba(' + tint + ',1)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2); };
    const now = Date.now();
    (crew.things || []).forEach(c => { if (c.kind !== 'firepit' || c.map !== 'world') return; const l = lvlAt(c, now); if (l > 0) glow(c.x, c.y, NIGHT.fire[Math.min(3, l) - 1]); });
    ground().forEach(g => { if (g.map === 'world' && g.item === 'ttorch_l') glow(g.x, g.y, NIGHT.torch); });
    const P = G.player; if (P && (F().hand === 'ttorch_l' || F().hand === 'torch_l')) glow(wx.x0 + P.tx, wx.y0 + P.ty, NIGHT.torch);
    if (P && typeof ts === 'function' && ts()) { const mx = wx.x0 + P.tx, my = wx.y0 + P.ty; if (ts().near(mx, my, ts().R + 12)) for (let y = my - 9; y <= my + 9; y++) for (let xx = mx - 10; xx <= mx + 10; xx++) { const q = ts().at(xx, y); if ((q && q[1] === 't') || q === 'Qo') glow(xx, y, NIGHT.torch); } }
    const c = G.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(nightCv, 0, 0); c.restore();
  }
  window.addEventListener('load', () => { const i = G.overlays.findIndex(f => f.name === 'drawThirst'); G.overlays.splice(i < 0 ? G.overlays.length : i, 0, drawNight); });   // over the world, under the belly and the rest
  G.overlays.push(function drawThirst() {                        // small, under the belly: three cells, water in as many as the level
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam) return; const lvl = thirstLvl();
    G.rect(2, 14, 14, 1, C.IN); G.rect(2, 18, 14, 1, C.IN); G.rect(2, 14, 1, 5, C.IN); G.rect(15, 14, 1, 5, C.IN);
    for (let k = 0; k < lvl; k++) G.rect(3 + k * 4, 15, 4, 3, C.TL);
  });
  G.overlays.push(function drawBelly() {
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam) return;
    const v = belly().v, half = v * 4, filled = Math.ceil(half - 1e-9), base = 11;
    /* LIKE A PHONE'S SIGNAL BARS, AND CLEAN (Tom, 2026-12-06: "The belly bar needs to be like a cell signal and clean"; "I think I like
       the food belly bar when it is actually divided up cleanly into actual bars, not like one outline"). This replaces the one
       outlined wedge of 3 December. Separate bars, short to tall from left to right, a gap between each. A bar is there or it
       is not: one for each half step of the belly, four when full. Past full, a fifth and sixth stand in green. An empty bar
       is only its foot, so the island still shows through. */
    const bars = filled > 4 ? 6 : 4;
    for (let n = 0; n < bars; n++) { const h = 3 + n, x = 2 + n * 5;
      if (n < filled) { G.rect(x, base - h, 4, h + 1, C.IN); G.rect(x + 1, base - h + 1, 2, h - 1, n >= 4 ? C.EM : C.AM); }
      else G.rect(x, base, 4, 1, C.IN); }
    /* in the top right: the backpack in the outside slot while it is on you, then what is in your hands, each new thing
       slotting in to its left. Set the backpack down and its slot goes; the rest move out to the edge. */
    let hx = 160 - 2 - 12;
    const slot = id => { G.rect(hx, 2, 12, 12, C.IN); G.rect(hx + 1, 3, 10, 10, C.CR); G.ctx.drawImage(G.itemIcon(id), hx + 2, 4); hx -= 13; };
    /* no backpack slot: the console's own backpack button says it (Tom, 2026-12-03: "a little symbol in the upper right corner ... I don't really understand what that does") */
    Object.keys(SMART_WORD).forEach(t => { if (hasTool(t)) slot(t); });
  });

  /* ---------------- FIRE AND COOKING (Tom, 2026-12-01 and 02) ----------------
     "The pot actually has function." "Fire goes out when it is not fed firewood. A fully fuelled fire lasts 8 real hours."
     "Every tribe must be able to start a fire without the tribe flint, but painstakingly." The pattern: the tool makes it
     quick; there is always a slow way without.
     - A FIRE PIT is a thing the host places (building one from stone comes with building). It belongs to everyone who can
       reach it. What it holds is kept with it: sticks waiting (wood), the time it burns until (until), the pot (pot) and
       what is in the pot (food). So every player sees the same fire.
     - FIREWOOD is gathered by hand under big trees and among mangroves. Each stick burns FIRE.stick hours; a fire holds
       FIRE.hours at most.
     - LIGHTING: the tribe's flint (a smart item) lights it at once, any time. A loose flint (one the host hid or gave: the
       "wild flint") lights it once and is used up. With no flint: no fire (rubbing sticks went on 2026-12-07; see THE FLINT ROCK).
     - THE POT goes on the fire and stays there. It holds FIRE.pot things. Each cooks for its own minutes (FOOD.cook), and
       only while the fire burns: if the fire goes out the cooking waits. Cooked food is taken out into the backpack.
     All the numbers are here to be turned. */
  /* THE FIRE KEEPS SCORE, AND THE POT COOKS IN BATCHES (Tom, 2026-12-02, by voice).
     - THREE LEVELS, by how much wood is in it: low, medium, high (thirds of a full fire). The tribe earns 1, 2 or 3 points
       an hour while it burns: "the keeping the fire burning in itself could be sort of like a belly." Around the clock:
       "The server is the server."
     - A HOTTER FIRE COOKS FASTER: today's time on low, quicker on medium, twice as fast on high. Never slower.
     - THE POT HAS ONE PLACE FOR EACH PERSON AT THE FIRE, up to three. The count is taken when food goes in.
     - BATCHES: load the pot, start it, and nothing can be added while it cooks. Anyone at the fire can stop it: that takes
       it off the flame and the clock starts over. One clock for the whole pot, set by its slowest thing.
     - Anyone at the fire can take the cooked food out. It never spoils.
     pts: points an hour at each level. cook: how fast it cooks at each level. near: how many steps away still counts as
     "at the fire". */
  const FIRE = (f => K === 1 ? f : Object.assign({}, f, { hours: f.hours * K, stick: f.stick * K, regrow: f.regrow * K, pts: f.pts.map(p => p / K) }))(CAT.VIEWS.FIRE());   // (a game day stretches how long wood burns and comes back, and pays by the game hour; cooking stays in real minutes)                                 // (catalog.js: TUNE.fire, and what a tree gives from RESOURCES.tree)
  G.SURVIVOR_FIRE = FIRE;
  const ON_FIRE = 'THE FIRE', HOUR = 3600000;
  const potOn = c => !!c.pot;                                    // is the pot on this fire?
  const lvlAt = (c, now) => { const h = ((c.until || 0) - now) / HOUR; return h <= 0 ? 0 : h > FIRE.hours * 2 / 3 ? 3 : h > FIRE.hours / 3 ? 2 : 1; };
  /* how much burning there was between two moments, each bit of time weighed by the level the fire was at then (W: a weight
     for each level). The fire only ever burns down between feedings, so its level at any past moment is known from "until". */
  function burned(c, t0, t1, W) {
    const u = c.until || 0; t1 = Math.min(t1, u); if (!(t1 > t0)) return 0;
    const tH = u - FIRE.hours * 2 / 3 * HOUR, tM = u - FIRE.hours / 3 * HOUR, seg = (a, b) => Math.max(0, Math.min(b, t1) - Math.max(a, t0));
    return W[3] * seg(-Infinity, tH) + W[2] * seg(tH, tM) + W[1] * seg(tM, u);
  }
  function settle(c, now) {                                      // bring the fire's score and the pot's cooking up to this moment (always before the wood changes)
    if (c.scored == null) c.scored = now;
    c.score = (c.score || 0) + burned(c, c.scored, now, FIRE.pts) / HOUR; c.scored = now;
    c.until0 = c.until || 0; c.since = now;                           // how it burned up to now (the host's score pays one fire a tribe, and needs to know how each burned: crew.js, firePaid)
    if (c.batch) { c.batch.done = Math.min(c.batch.need, c.batch.done + burned(c, c.batch.last, now, FIRE.cook)); c.batch.last = now; }
    if (c.food) c.food = c.food.map(q => ({ id: q.id, by: q.by }));                                  // (food put in before batches came: its own clocks are dropped)
  }
  const batchDone = (c, now) => !!c.batch && c.batch.done + burned(c, c.batch.last, now, FIRE.cook) >= c.batch.need - 1;
  const batchLeft = (c, now) => { if (!c.batch) return 0; const w = c.batch.need - c.batch.done - burned(c, c.batch.last, now, FIRE.cook); return Math.max(0, w / (FIRE.cook[lvlAt(c, now)] || 1)); };   // real time still to go, at the heat it has now
  G.survivorFire = { level: lvlAt, settle, done: batchDone, left: batchLeft, potOn, score: (c, now) => (c.score || 0) + burned(c, c.scored == null ? now : c.scored, now, FIRE.pts) / HOUR };
  const treeKey = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.map + ':' + at.x + ',' + at.y; };
  /* STICKS ARE SHARED, AND COME BACK LIKE EVERYTHING ELSE (Tom, 2026-12-08: one regrowth system for every plant). A tree's sticks were each
     player's own record, so one player emptying a tree left it full for the next; they are the crew's now (crew.sticks), on the one rule. */
  const sticks = () => crew.sticks || (crew.sticks = {});
  const stickNow = (k, now) => { const q = sticks()[k] || [0, 0]; return CAT.grow(q[0], q[1], FIRE.perTree, FIRE.gaps, now, DAY_MS); };
  function sticksLeft(x, y) { return stickNow(treeKey(x, y), Date.now())[0] < FIRE.perTree; }
  /* is it one of the firewood trees? On the island a camp has so many (catalog.js, RESOURCES.tree; world.js marks them); off it, every tree is. */
  const woodTree = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.map !== 'world' || !G.islandWood || G.islandWood(at.x, at.y); };
  G.survivorCrew = () => crew;                                    // the crew's shared list (tests)
  G.survivorSticks = (x, y) => (G.islandWood && !G.islandWood(x, y)) ? 0 : FIRE.perTree - stickNow('world:' + x + ',' + y, Date.now())[0];   // by island tile (tools, tests, the computer players)
  function sticksTook(x, y) { const k = treeKey(x, y), now = Date.now(), q = stickNow(k, now); sticks()[k] = CAT.take(q[0], q[1], now); crewSave(); }
  const mins = ms => Math.max(1, Math.ceil(ms / 60000));
  const burnWord = (c, now) => { const h = (c.until - now) / HOUR; return h >= 1 ? 'About ' + Math.round(h) + (Math.round(h) === 1 ? ' hour' : ' hours') + ' of wood left.' : 'Under an hour of wood left.'; };
  const LVL_WORD = ['', 'The fire is burning low.', 'The fire burns steady.', 'The fire is roaring.'];
  async function fireUse(x, y) {
    const c = crewAt(G.mapId, x, y); if (!c) return;
    const f = F(), now = Date.now(), lit = c.until > now, key = treeKey(x, y), done = () => { crewSave(); G.syncIsland(); lastSent = ''; G.autosave(); };
    if (c.pot && !potOn(c)) c.pot = null;
    c.food = c.food || []; settle(c, now);
    const pot = potOn(c), cooking = !!c.batch, cooked = batchDone(c, now), raw = Object.keys(FOOD).filter(id => FOOD[id].cooked && f[id] > 0), opts = [];
    const here = 1 + G.npcs.filter(n => n.cast && n.map === G.mapId && Math.max(Math.abs(n.tx - x), Math.abs(n.ty - y)) <= FIRE.near).length, places = Math.min(FIRE.pot, here);   // one place in the pot for each person at the fire
    if (!lit && c.wood > 0) opts.push('LIGHT IT');
    if (f.wood > 0) opts.push('ADD FIREWOOD');
    if (pot && cooked) opts.push('TAKE FOOD OUT');
    else if (pot && cooking) opts.push('STOP COOKING');
    else if (pot) {
      if (raw.length && c.food.length < FIRE.pot) opts.push('PUT FOOD IN');
      if (c.food.length) opts.push('START COOKING', 'EMPTY THE POT'); else opts.push('TAKE THE POT');
    }
    else if (hasTool('pot')) opts.push('PUT THE POT ON');
    opts.push('LOOK', 'BACK');
    const i = await G.ask(opts, { ui: 'journal', rows: Math.min(opts.length, 6) }), pickd = i < 0 ? 'BACK' : opts[i];
    if (pickd === 'LOOK') {
      await say(lit ? LVL_WORD[lvlAt(c, now)] + ' ' + burnWord(c, now) : c.wood > 0 ? 'A cold fire pit. Sticks in it: ' + c.wood + '. It needs lighting.' : 'A cold fire pit. It needs firewood.');
      if (pot && !c.food.length) await say('The pot is on it, empty.');
      if (pot && c.food.length) await G.panel('IN THE POT', c.food.map(q => WORD[q.id]).join('\n') + '\n\n' + (cooked ? 'DONE. TAKE IT OUT.' : !cooking ? 'NOT STARTED YET.' : lit ? 'COOKING. ABOUT ' + mins(batchLeft(c, now)) + ' MIN.' : 'WAITING. THE FIRE IS OUT.'));
      return;
    }
    if (pickd === 'ADD FIREWOOD') {
      if (lit) { if (c.until - now > (FIRE.hours - FIRE.stick / 2) * HOUR) return say('The fire is piled high. It will take no more.'); c.until = Math.min(now + FIRE.hours * HOUR, c.until + FIRE.stick * HOUR); }
      else { if (c.wood >= FIRE.hours / FIRE.stick) return say('The pit is full of sticks. Light it.'); c.wood = (c.wood || 0) + 1; }
      f.wood--; deed('fire'); G.audio.sfx('move'); G.toast(lit ? 'WOOD ON THE FIRE' : 'STICKS IN THE PIT: ' + c.wood); return done();
    }
    if (pickd === 'LIGHT IT') {
      const mine = hasTool('flint');                            // THE FLINT IS KEPT (2026-12-07: with the rack gone, the flint a tribe is given is its flint for good; only the flint ROCK is spent)
      /* ONLY FLINT LIGHTS A FIRE (Tom, 2026-12-07: "rubbing sticks goes away because only the flint is going to be the mechanic, whether it
         be the hidden flint or the flint that you have"). The tribe's flint lights it any time; a loose flint or the camp's flint
         rock lights it once and is spent. Rubbing two sticks (30 presses) is gone. */
      /* THE MAP ONLY EVER SPAWNS ONE (Tom, 2026-12-07: "a host could give a flint rock ... it would be a one-time use" "but the map
         can only have one spawn in"). A rock the host gave is its own thing (flintrock_g): it is spent first, and no other turns up for it. */
      /* A FLINT ROCK IN YOUR HANDS LIGHTS IT TOO (Tom, 2026-12-07, a bug: he held the camp's flint rock and could not use it). */
      const held = f.hand === 'flintrock_g' ? 'g' : f.hand === 'flintrock' ? 'r' : null;
      const given = !mine && !(f.flint > 0) && (f.flintrock_g > 0 || held === 'g'), rock = !mine && !(f.flint > 0) && (given || f.flintrock > 0 || held === 'r');
      if (!mine && !(f.flint > 0) && !rock) return say('No flint.');
      if (given) { if (held === 'g') f.hand = null; else f.flintrock_g--; } else if (rock) { if (held === 'r' && !(f.flintrock > 0)) f.hand = null; else f.flintrock--; }   // the flint rock is good for one fire (the one in the pack first)
      c.until = now + c.wood * FIRE.stick * HOUR; c.wood = 0; G.audio.sfx('win'); G.toast(rock ? 'LIT. THE FLINT ROCK IS SPENT' : 'THE FIRE IS LIT'); G.unlock('fire');
      if (rock && !given) flintAgain(c.x, c.y);                            // and another turns up somewhere in the camp
      return done();
    }
    if (pickd === 'PUT THE POT ON') {
      if (f.hand === 'pot') f.hand = null; else f.pot--; c.pot = { loose: true };
      G.audio.sfx('move'); G.toast('THE POT IS ON THE FIRE'); return done();
    }
    if (pickd === 'TAKE THE POT') {
      if (!gain('pot')) return done();                             // no free square, no free hand: nothing happens
      c.pot = null; G.audio.sfx('select'); G.toast('YOU TAKE THE POT'); return done();
    }
    if (pickd === 'PUT FOOD IN') {
      if (c.food.length >= places) return say(here === 1 ? 'Alone at the fire, the pot takes one thing at a time. With more of you here it takes more.' : 'The pot takes one thing for each of you at the fire. It is full for now.');
      const j = await G.ask(raw.map(id => WORD[id] + ' X' + f[id]), { ui: 'journal', rows: Math.min(raw.length, 6) }); if (j < 0) return;
      const id = raw[j];
      if (id === 'rice') { if (!(f.canteen_f > 0)) return say('Rice needs a canteen of water in the pot. Yours is empty.'); f.canteen_f--; f.canteen = (f.canteen || 0) + 1; }   // one canteen of water a portion (Tom, 2026-12-04)
      f[id]--; c.food.push({ id, by: meName() });
      G.audio.sfx('move'); G.toast(WORD[id] + ' IN THE POT'); return done();
    }
    if (pickd === 'START COOKING') {
      if (!lit) return say('Light the fire first. Nothing cooks on a cold fire.');
      const need = Math.max.apply(null, c.food.map(q => FOOD[q.id].cook)) * 60000;      // one clock, set by the slowest thing in the pot
      c.batch = { need, done: 0, last: now }; G.audio.sfx('select'); G.toast('COOKING. ABOUT ' + mins(batchLeft(c, now)) + ' MIN'); return done();
    }
    if (pickd === 'STOP COOKING') { c.batch = null; G.audio.sfx('move'); G.toast('POT OFF THE FLAME'); await say('The clock starts over. Put more in if you like, then start it again.'); return done(); }
    if (pickd === 'EMPTY THE POT') {
      if (f.packAt) return say('Your backpack is not with you. It stays in the pot.');
      let n = 0; while (c.food.length && gain(c.food[0].id)) { c.food.shift(); n++; } if (!n) return done();   // what does not fit stays in the pot
      G.audio.sfx('select'); G.toast('YOU TAKE IT BACK OUT, RAW'); return done();
    }
    if (pickd === 'TAKE FOOD OUT') {
      if (f.packAt) return say('Your backpack is not with you. The food stays in the pot.');
      const one = c.food[0]; let n = 0; while (c.food.length && gain(c.food[0].id + '_c')) { c.food.shift(); n++; } if (!n) return done();   // what does not fit stays in the pot, cooked
      if (!c.food.length) c.batch = null;
      G.audio.sfx('select'); G.toast(n === 1 ? WORD[one.id + '_c'] + ' +1' : 'COOKED FOOD +' + n); return done();
    }
  }
  /* a fire is alive: sparks over the flames, steam over a pot that is cooking. And when a fire sinks a level, dies, or the
     food is done, the picture is put right. */
  let fireShown = '';
  G.overlays.push(function drawFires() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map) return;
    const now = Date.now(), pits = crew.things.filter(c => c.kind === 'firepit');
    if (!pits.length) return;
    if (!(G.tick % 30) && !G.busy && !G.dlg) { const sig = pits.map(thingTile).join(); if (sig !== fireShown) { fireShown = sig; G.syncIsland(); } }
    pits.forEach(c => {
      if (!(c.until > now)) return;
      const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]), k = G.tick >> 2, pot = potOn(c), lvl = lvlAt(c, now);
      if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      if (pot) { if (c.batch) { G.rect(at.x + 6 + (k % 3), at.y - 1 - (k % 4), 1, 1, C.CR); G.rect(at.x + 9 - (k % 2), at.y + 1 - ((k + 2) % 4), 1, 1, C.CR); } }
      else for (let n = 0; n < lvl; n++) G.rect(at.x + 4 + (k * (3 + n * 2)) % 8, at.y + 4 - n - ((k + n * 2) % 5), 1, 1, n % 2 ? C.AM : C.BT);
    });
  });

  /* ---------------- the sleeping mat: where you wake ---------------- */
  /* Every player has a mat. You lay it where you like in camp, and when you come back to the game you wake on it.
     (With more players, it is where your character appears when you join.) */
  G.matMenu = async function () {
    const f = F();
    const i = await G.ask([f.matAt ? 'MOVE IT HERE' : 'LAY IT HERE', 'WHAT IS IT FOR?', 'BACK'], { ui: 'su3' });
    if (i === 1) { await say('Your sleeping mat. Lay it on clear ground.'); await say('When you come back to the game, you wake on it.'); return; }
    if (i !== 0) return;
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir], x = P.tx + d[0], y = P.ty + d[1];
    const ch = G.map.t[y] && G.map.t[y][x];
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === x && n.ty === y) &&
      !(G.WARPS[G.mapId] || []).some(w => w.x === x && w.y === y);
    if (!clear) return say('No room there. Face a clear spot and try again.');
    if (f.matAt) ISLAND.rooms(f.matAt).forEach(r => { const l = lyingAt(r[0], r[1], r[2]); if (l && l.item === 'mat') lift(r[0], r[1], r[2]); });
    f.matAt = ISLAND.where(G.mapId, x, y); layAt(f.matAt, 'mat');
    G.audio.sfx('move'); G.toast('MAT LAID. YOU WAKE HERE.'); G.unlock('mat'); G.autosave();
  };

  /* the palms' numbers, to be turned: coconuts at first, how many more grow back, and after how many minutes */
  const PALM = CAT.VIEWS.PALM();                                 // coconuts on a palm, and the wait for one to come back (game days: the one regrowth rule)
  G.SURVIVOR_PALM = PALM;
  const palms = () => crew.palms || (crew.palms = {});
  let palmDo = { k: null, what: null };
  const palmKey = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.x + ',' + at.y; };
  /* BAMBOO RUNS OUT AND GROWS BACK (Tom, 2026-12-03: stands of 12 that grow one back every 2 hours; 2026-12-06, from his own run: "I
     was able to kick bamboo and get endless bamboo from one bush ... I got 30 from one"; "we lowered our frond math, so maybe we need
     to lower our bamboo math"; 2026-12-07, by voice: looser than Claude's one-every-4-hours, "I definitely want people to enjoy
     making stuff"; "I just want to make sure that fronds and bamboo are balanced"; to "5 stands of 6 near each camp, one stalk back
     every 2 hours": "Yeah, let's do that."). A stand holds 6 canes, one backpack load. Kept with the crew's list like the palms,
     so a tribe shares its stands: [canes cut, when the next one started growing]. The five-a-camp is in world.js (SPAWN: 20 to 50 from the beach). */
  const DAY_MS = 86400000 * K; G.SURVIVOR_DAY_MS = DAY_MS;                                       // the length of a day for everything that grows back (one place: a game day will be set here)
  const BAMBOO = CAT.VIEWS.BAMBOO();   // canes in a whole stand; hours for one to grow back
  G.SURVIVOR_BAMBOO = BAMBOO;
  const stands = () => crew.bamboo || (crew.bamboo = {});
  function standNow(k, now) {
    const q = (stands()[k] || [0, 0]).slice();
    const r = CAT.grow(q[0], q[1], BAMBOO.each, BAMBOO.gaps, now, DAY_MS); q[0] = r[0]; q[1] = r[1];   // (the one regrowth rule: catalog.js, grow)
    return q;
  }
  const canesLeft = q => BAMBOO.each - q[0];
  G.survivorStand = (x, y) => canesLeft(standNow(x + ',' + y, Date.now()));   // tools and tests
  const DEAD = { P: 'Px', Pg: 'Pgx' };
  /* FRONDS, AND WHAT KILLS A PALM (Tom, 2026-12-06, by voice). "One kind of frond only, no brown." "So three fronds per bush." "Let's add
     regrowing on living palms. One frond a day." "if you strip a palm of all its fronds, it will die. So you always have to at least
     leave one on it to keep it alive." "A dead palm would never give coconuts." And of its coconuts: "let's just make it so that it
     doesn't die": a palm out of coconuts lives on and keeps its fronds (it was "dead for good" after its third). Coconuts do not
     grow back past the three ("Yes. Keep it that way"). Fronds are cut with the machete (3 December).
     A palm in the crew's list: [coconuts taken, when, fronds cut, when the next one started growing, 1 if it is dead].
     SINCE 2026-12-08 (Tom, by voice): the palm rests instead of dying. Stripped, it stands bare and gives nothing until a frond is back
     (the long wait from bare), then it is a palm again. Its coconut comes back too. The 1 is only for a season begun before that. */
  const FROND = CAT.VIEWS.FROND();   // fronds on a whole palm; hours for one to grow back (Tom, 2026-12-07: "For now, yes. One palm every two days"; it was one a day)
  G.SURVIVOR_FROND = FROND;
  function palmNow(k, now) {                                     // the palm as it stands now, its fronds grown back as far as they have
    const q = (palms()[k] || [0, 0]).slice(); q[2] = q[2] || 0; q[3] = q[3] || 0; q[4] = q[4] || 0;
    { const r = CAT.grow(q[0], q[1], PALM.each, palmGaps(k), now, DAY_MS); q[0] = r[0]; q[1] = r[1]; }   // its coconuts come back too (Tom, 2026-12-08: one system for every plant)
    if (!q[4]) { const r = CAT.grow(q[2], q[3], FROND.each, FROND.gaps, now, DAY_MS); q[2] = r[0]; q[3] = r[1]; }
    return q;
  }
  const frondsLeft = q => q[4] ? 0 : FROND.each - q[2];
  /* SCREW PINE LEAVES (Tom, 2026-12-08, by voice: "we can actually ease up our economy on [fronds] a little bit. And use screw
     pines"; the mat and the woven pillow are made of them; baskets, the trail torch and the shelter's roof stay fronds). A camp
     has its screw pines (catalog.js, RESOURCES.pine: 20 since 2026-12-08). Three leaves a pine, back on the palm's curve; a pine cut bare
     does not die. THE NUMBERS ARE CLAUDE'S. A pine in the crew's list: [leaves cut, when the next one started growing]. */
  const LEAF = CAT.VIEWS.LEAF();
  G.SURVIVOR_LEAF = LEAF;
  const pines = () => crew.pines || (crew.pines = {});
  const STONE = CAT.VIEWS.STONE(), stones = () => crew.stones || (crew.stones = {});
  const stoneNow = (k, beach, now) => { const q = stones()[k] || [0, 0]; return beach ? CAT.grow(q[0], q[1], STONE.each, STONE.gaps, now, DAY_MS) : [q[0] ? 1 : 0, q[1] || 0]; };   // a beach stone comes back on the one regrowth rule; an inland one never
  const stoneLeft = (k, beach, now) => STONE.each - stoneNow(k, beach, now)[0];
  G.SURVIVOR_STONE = STONE; G.survivorStone = (x, y) => { const t = G.islandGround ? G.islandGround(x, y) : null; return (t === 'z' || t === 'zg') ? stoneLeft(x + ',' + y, t === 'z', Date.now()) : 0; };   // by island tile (the host's page, tests)
  const TWINE = CAT.VIEWS.TWINE(), vaus = () => crew.vau || (crew.vau = {}), vauNow = (k, now) => { const q = vaus()[k] || [0, 0]; return CAT.grow(q[0], q[1], TWINE.each, TWINE.gaps, now, DAY_MS); };   // the beach hibiscus: bark strips taken, and when (the one regrowth rule)
  G.SURVIVOR_TWINE = TWINE; G.survivorVau = (x, y) => ({ left: TWINE.each - vauNow(x + ',' + y, Date.now())[0] });   // by island tile (the host's page, tests)
  function pineNow(k, now) { const q = (pines()[k] || [0, 0]).slice(); q[0] = q[0] || 0; q[1] = q[1] || 0;
    const r = CAT.grow(q[0], q[1], LEAF.each, LEAF.gaps, now, DAY_MS); q[0] = r[0]; q[1] = r[1];
    return q; }
  const leavesLeft = q => LEAF.each - q[0];
  G.survivorPine = (x, y) => ({ leaves: leavesLeft(pineNow(x + ',' + y, Date.now())) });   // tools and tests
  G.survivorPalm = (x, y) => { const q = palmNow(x + ',' + y, Date.now()); return { coconuts: q[0], left: PALM.each - q[0], fronds: frondsLeft(q), dead: !!q[4] }; };   // tools and tests
  function deadIn(id) {                                          // show the bare palms of one built room (and the dead ones of a season from before palms rested)
    const r = G.maps[id]; if (!r || !r.world) return; const pm = palms();
    const now = Date.now(), ALIVE = { Px: 'P', Pgx: 'Pg' };
    Object.keys(pm).forEach(k => { const q = palmNow(k, now), bare = !!q[4] || frondsLeft(q) < 1, c = k.split(','), x = c[0] - r.world.x0, y = c[1] - r.world.y0, row = r.t[y]; if (!row) return;
      if (bare && DEAD[row[x]]) row[x] = DEAD[row[x]]; else if (!bare && ALIVE[row[x]]) row[x] = ALIVE[row[x]]; });   // bare while it has no fronds; a palm again once one is back
  }
  /* world.js calls this for each room it builds. What lies on the ground is laid in it too (2026-12-07): a thing lying where no
     room had been built yet (a flint rock far across the camp) used to stay unseen until something else redrew the island. */
  ISLAND.dress = room => { deadIn(room.id); ground().forEach(g => { if (g.map === 'world') layAt(g, g.item); }); };
  /* ---------------- what each kind of thing does when you face it and press the button ---------------- */
  const USE = {
    b: (x, y) => search(x, y, 'RUSTLE', () => say(['Just leaves. It is a vau, the beach hibiscus.', 'A lizard runs out. Nothing else.', 'Leaves, and one annoyed beetle.'][(x + y) % 3])),   // the crew may have hidden something in any bush
    /* A PALM (Tom, 2026-12-02): it gives 2 coconuts and 1 more after an hour. That was the end of it; since 2026-12-06 it lives on,
       out of coconuts, and only cutting its last frond kills it (FRONDS, above). The count is kept with the crew's list, not in
       one player's save, so every player meets the same tree. With a blade there are two things to do to it: the first time at
       a palm it asks which, and keeps to that while you stand there. */
    P: async (x, y) => {
      const k = palmKey(x, y), q0 = palmNow(k, Date.now());
      const here = k + '@' + G.player.tx + ',' + G.player.ty; let what = 'shake';
      if (cut() && frondsLeft(q0) > 0) {                          // a blade, and fronds to cut: which? Asked once; it holds while he stands there
        if (palmDo.k !== here) palmDo = { k: here, what: null };
        if (!palmDo.what) palmDo.what = ['shake', 'cut', null][await G.ask(['SHAKE IT', 'CUT A FROND', 'BACK'], { ui: 'su3' })] || null;
        what = palmDo.what; if (!what) { palmDo = { k: null, what: null }; return; }
      } else palmDo = { k: null, what: null };
      if (what === 'cut') {
        if (frondsLeft(q0) === 1 && (await G.ask(['CUT IT. IT GOES BARE', 'LEAVE IT'], { ui: 'su3' })) !== 0) return;
        return work(x, y, 1, 'CUT', async () => {
          const now = Date.now(), q = palmNow(k, now); if (frondsLeft(q) < 1) return;
          if (!await drop('frond', x, y)) return say('It will not fall. Pick up what is lying round the palm first.');
          q[2]++; if (!q[3]) q[3] = now;
          if (q[2] >= FROND.each) { palms()[k] = q; G.toast('ITS LAST FROND. THE PALM IS BARE'); crewSave(); G.syncIsland(); }   // (it rests and comes back: Tom, 2026-12-08; it used to die)
          else { palms()[k] = q; crewSave(); }
        });
      }
      return work(x, y, 3, 'SHAKE', async () => {
        const now = Date.now(), q = palmNow(k, now);
        if (frondsLeft(q) < 1) return say('A bare palm. Its fronds are growing back.');
        if (q[0] >= PALM.each) return say('No coconuts on this palm. One is growing. Come back later.');
        if (!await drop('coconut', x, y)) return say('Nothing falls. Pick up what is lying round the palm first.');
        { const r = CAT.take(q[0], q[1], now); q[0] = r[0]; q[1] = r[1]; } palms()[k] = q; crewSave();
      });
    },
    /* a bare palm: stripped of its fronds, it gives nothing until one has grown back; then it is a palm again */
    Px: async (x, y) => { const q = palmNow(palmKey(x, y), Date.now()); if (!q[4] && frondsLeft(q) > 0) { G.syncIsland(); return USE.P(x, y); } return say(q[4] ? 'A dead palm.' : 'A bare palm. Its fronds are growing back.'); },
    /* bamboo: slow by hand, quick with the machete (Tom: the slow way stays). A stand runs out and grows back (BAMBOO, below). */
    m: async (x, y) => {
      const k = palmKey(x, y); if (canesLeft(standNow(k, Date.now())) < 1) return say('Cut down. It grows back.');
      return work(x, y, cut() ? 1 : 5, cut() ? 'CHOP' : 'CREAK', async () => {
        const now = Date.now(), q = standNow(k, now); if (canesLeft(q) < 1) return say('Cut down. It grows back.');
        if (!await drop('bamboo', x, y)) return say('The cane will not come free. Pick up what is lying about first.');
        q[0]++; if (!q[1]) q[1] = now; stands()[k] = q; crewSave();
      });
    },
    H: () => say('A bure, a village house. Nobody is home.'),
    f: () => say('The fire. Somebody has to keep it going.'),
    F: () => say('The tribe flag.'),
    /* firewood: fallen sticks and driftwood, picked up by hand by anyone (Tom). Under any big tree, and among the mangroves */
    t: (x, y) => work(x, y, 3, 'GATHER', async () => {
      if (!woodTree(x, y)) return say('A dakua, the Fiji kauri. No dry sticks under this one.');
      if (!sticksLeft(x, y)) return say('A dakua, the Fiji kauri. No more dry sticks under it for now.');
      if (!await drop('wood', x, y)) return say('Pick up what is lying about first.');
      sticksTook(x, y);
    }),
    D: (x, y) => work(x, y, 3, 'GATHER', async () => {
      if (!woodTree(x, y)) return say('Mangrove: dogo and tiri. No driftwood in these roots.');
      if (!sticksLeft(x, y)) return say('Mangrove: dogo and tiri. No more driftwood in its roots for now.');
      if (!await drop('wood', x, y)) return say('Pick up what is lying about first.');
      sticksTook(x, y);
    }),
    /* A SCREW PINE GIVES WEAVING LEAVES (Tom, 2026-12-08, by voice; LEAF below the palms). With a blade, a leaf is cut and falls
       beside it, as a frond does. Three a pine; one grows back every two days; cutting never kills it. */
    V: async (x, y) => {
      const k = palmKey(x, y), left = leavesLeft(pineNow(k, Date.now()));
      if (!cut()) return say(left > 0 ? 'A vadra, the screw pine. Its leaves are woven into mats. A blade would cut one.' : 'A vadra, the screw pine. Its leaves are cut. They grow back.');
      if (left < 1) return say('No leaves to cut. They grow back.');
      return work(x, y, 1, 'CUT', async () => {
        const now = Date.now(), q = pineNow(k, now); if (leavesLeft(q) < 1) return;
        if (!await drop('leaf', x, y)) return say('It will not fall. Pick up what is lying round the pine first.');
        q[0]++; if (!q[1]) q[1] = now; pines()[k] = q; crewSave();
      });
    },
    /* LOOSE STONES, FOR THE FIRE PIT (Tom, 2026-12-09: "scattered and findable and something that you pick up"; "The fire pit stones must
       not come from under the grub rocks"). A patch on the sand or in the grass with a stone to take: A picks it up. One on the beach comes
       back (the tide); one inland is there once. Everyone shares them (crew.stones: taken, and when). */
    z: async (x, y) => {
      const at = ISLAND.where(G.mapId, x, y), k = at.x + ',' + at.y, beach = String(G.map.t[y][x]).split('+')[0] === 'z';
      if (stoneLeft(k, beach, Date.now()) < 1) return say(beach ? 'Pebbles. The tide will bring another stone.' : 'Pebbles. The stones here are gone.');
      if (!gain('stone')) return G.toast(F().packAt ? 'NO BACKPACK ON YOU' : 'BACKPACK FULL');
      const q = stoneNow(k, beach, Date.now()); stones()[k] = CAT.take(q[0], q[1], Date.now()); G.audio.sfx('select'); G.toast('STONE +1'); crewSave(); lastSent = ''; G.autosave();
    },
    /* A BEACH HIBISCUS GIVES TWINE (2026-12-09, step 5). Vau: the bark of its young branches is the Pacific's cordage. With a blade a
       strip is cut and twisted, and falls beside it as a frond does. Two a tree; they grow back, slowest from bare. */
    Y: async (x, y) => {
      const k = palmKey(x, y), left = TWINE.each - vauNow(k, Date.now())[0];
      if (!cut()) return say(left > 0 ? 'A vau, the beach hibiscus. Its bark twists into twine. A blade would strip some.' : 'A vau, the beach hibiscus. Its bark is stripped. It grows back.');
      if (left < 1) return say('No bark to strip. It grows back.');
      return work(x, y, 2, 'STRIP', async () => {
        const now = Date.now(), q = vauNow(k, now); if (TWINE.each - q[0] < 1) return;
        if (!await drop('twine', x, y)) return say('It will not fall. Pick up what is lying round the tree first.');
        vaus()[k] = CAT.take(q[0], q[1], now); crewSave();
      });
    },
    A: () => say('A balabala. A tree fern, taller than you.'),
    w: () => say('The sea. Swimming and diving are not built yet.'),
    v: () => say('The sea. Swimming and diving are not built yet.'),
    L: () => say('The lagoon. Too deep to wade. Swimming is not built yet.'),
    R: () => say('Reef. Coral, just under the water.'),
    W: () => say('The sea. Swimming and diving are not built yet.'),
    /* a rock: a place to bash a coconut open, and, if it is one of the camp's live rocks, a thing to turn over for a grub */
    r: async (x, y) => {
      const f = F(), k = rockKey(x, y), live = liveRock(x, y), turned = live && rocks()[k] === today();
      if (rockDo.k !== k) rockDo = { k, what: null };
      if (!rockDo.what) rockDo.what = !(f.coconut > 0) ? 'turn' : (!live || turned) ? 'bash' : ['bash', 'turn', null][await G.ask(['BASH A COCONUT', 'TURN IT OVER', 'BACK'], { ui: 'su3' })] || null;
      if (rockDo.what === 'bash' && f.coconut > 0) return bash(x, y);
      if (rockDo.what !== 'turn') return;
      if (!live) return say('Rock. Warm from the sun.');
      if (turned) return say('This rock was turned over today. Nothing more under it.');
      return work(x, y, 3, 'HEAVE', async () => {
        rocks()[k] = today(); Object.keys(rocks()).forEach(q => { if (rocks()[q] !== today()) delete rocks()[q]; }); crewSave();
        if (!grubUnder(x, y)) return say('You turn it over. Damp sand, and nothing else.');
        if (!await drop('grub', x, y)) { if (gain('grub')) G.toast('GRUB +1'); return; }
        await say('A grub! Fat and white. It wriggles out onto the sand.');
      });
    }
  };
  /* GRUBS UNDER ROCKS (Tom, 2026-12-02, by voice): "A grub is under a small rock ... worth what a small fish is worth." Lean
     supply, the same in every camp: GRUB.live rocks in a camp can be turned over, and each day GRUB.grubs of them hide a
     grub. A turned rock gives nothing more until the next day. Which rocks are live is fixed (the ones nearest the middle of
     the camp), and which hide a grub today is the same for every player. A rock outside a camp is only a rock. */
  const GRUB = CAT.VIEWS.GRUB();
  G.SURVIVOR_GRUB = GRUB;
  let rockDo = { k: null, what: null };
  const rocks = () => crew.rocks || (crew.rocks = {});
  const rockKey = (x, y) => { const at = ISLAND.where(G.mapId, x, y); return at.x + ',' + at.y; };
  /* a rock's "today", and which rocks hide a grub today: the calendar day when a game day is a real day; the game day's own number when it is not */
  const gameDayNo = () => Math.floor((Date.now() - ((crew.season && crew.season.begunAt) || 0)) / (GAMEDAY * 3600000));
  const today = () => { if (K !== 1) return 'g' + gameDayNo(); const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const dayNo = () => { if (K !== 1) return gameDayNo(); const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); };
  G.survivorToday = today;
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const mix = (a, b, c) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const liveOf = {};
  function campLive(b) {                                          // the live rocks of one camp: worked out once, the same on every device
    const key = [b.name, liveAt(b)].join('|'); if (liveOf[key]) return liveOf[key];
    const xs = b.line.map(p => p[0]), ys = b.line.map(p => p[1]), all = []; let cx = xs.reduce((a, v) => a + v, 0) / xs.length, cy = ys.reduce((a, v) => a + v, 0) / ys.length;
    /* THE LIVE ROCKS ARE THE ONES NEAREST WHERE THE TRIBE LIVES (2026-12-05). They used to be the ones nearest the middle of the
       camp's ground; on Monuriki that ground is most of the island, so its live rocks were up in the hills, a long walk from
       the beach, and the computer players never found them. Now they are counted out from the camp's own beach. */
    { const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5)); if (land) { cx = land.x; cy = land.y; } }
    for (let y = Math.min.apply(null, ys); y <= Math.max.apply(null, ys); y++) for (let x = Math.min.apply(null, xs); x <= Math.max.apply(null, xs); x++) {
      const t = G.islandGround(x, y); if (t !== 'r' && t !== 'rk') continue;
      if (!inPoly(b.line, x + 0.5, y + 0.5) || ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(d => PLAIN.includes(G.islandGround(x + d[0], y + d[1]) || '#'))) continue;   // inside the camp, and with somewhere to stand beside it
      const d = Math.max(Math.abs(x - cx), Math.abs(y - cy)), RB = (G.SURVIVOR_SPAWN && G.SURVIVOR_SPAWN.rocks.band) || [0, 1e9]; if (d < RB[0] || d > RB[1]) continue;   // in the rocks' band (world.js, SPAWN: 10 to 40 from the beach)
      all.push([x, y, Math.hypot(x - cx, y - cy)]);
    }
    all.sort((p, q) => p[2] - q[2] || p[0] - q[0] || p[1] - q[1]);
    return (liveOf[key] = all.slice(0, liveAt(b)).map(p => p[0] + ',' + p[1]));
  }
  const BOUNDS = () => (G.ISLAND_SET && G.ISLAND_SET.bounds) || [];
  /* HOW MANY LIVE AT A CAMP (Tom, 2026-12-09: food is per player). The tribe's size at Begin (season.sizes, one a tribe, set by the host's
     page and never shrunk: a camp does not change when someone is voted out). A place is the camp of the tribe whose beach is nearest,
     within 80 tiles; where no tribe lives, 6. */
  const HEADS = 6;
  function sizeAt(wx, wy) { const S = crew.season, sz = S && S.begun && S.sizes; if (!sz || !G.islandBeach) return HEADS; let best = HEADS, bd = 81;
    (S.tribes || []).forEach((tr, i) => { const c = tr.camp && G.islandBeach(tr.camp); if (!c || !(sz[i] > 0)) return; const d = Math.max(Math.abs(c.x - wx), Math.abs(c.y - wy)); if (d < bd) { bd = d; best = sz[i]; } }); return best; }
  G.survivorSizeAt = sizeAt;
  /* a coconut's wait at this palm: 8 days for 6 players, 4 for 12, 12 for 4 */
  function palmGaps(k) { const c = String(k).split(','), n = sizeAt(+c[0], +c[1]); if (n === HEADS || !PALM.perHead) return PALM.gaps;
    const by = PALM.n / (PALM.perHead * n); return PALM.gaps.map(g => g * by); }
  G.survivorPalmGaps = (x, y) => palmGaps(x + ',' + y);
  const grubsAt = b => { const n = sizeBound(b); return GRUB.perHead ? Math.max(1, Math.round(GRUB.perHead * n)) : GRUB.grubs; };   // grubs a day at this camp: one a head
  const liveAt = b => GRUB.rocksAHead ? Math.min(GRUB.live, Math.round(GRUB.rocksAHead * sizeBound(b))) : GRUB.live;   // its live rocks: four a head, of the 24 that stand there
  function sizeBound(b) { const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5)); return land ? sizeAt(land.x, land.y) : HEADS; }
  const campAt = (wx, wy) => { const B = BOUNDS(), b = B.find(q => q.kind === 'camp' && inPoly(q.line, wx + 0.5, wy + 0.5)); if (b) return b;
    const near = (q, x, y) => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]].some(d => inPoly(q.line, x + d[0] + 0.5, y + d[1] + 0.5));   // a piece's outline runs along the pier's tip: the end tiles count
    const part = B.find(q => q.of && near(q, wx, wy)); return part ? B.find(q => q.kind === 'camp' && q.name === part.of) || null : null; };   // a piece of a camp (the North-East Pier: Tom, 2026-12-07) is that camp's ground
  const inCampOf = (b, x, y) => { const c = campAt(x, y); return !!c && c.name === b.name; };
  function liveRock(x, y) { const at = ISLAND.where(G.mapId, x, y), b = at.map === 'world' && campAt(at.x, at.y); return !!b && campLive(b).indexOf(at.x + ',' + at.y) >= 0; }
  function grubUnder(x, y) {                                     // today's grubs: the same few rocks for everyone, different each day
    const at = ISLAND.where(G.mapId, x, y), b = campAt(at.x, at.y); if (!b) return false;
    const day = dayNo();
    const order = campLive(b).slice().sort((p, q) => { const a = p.split(','), c = q.split(','); return mix(+a[0], +a[1], day) - mix(+c[0], +c[1], day); });
    return order.slice(0, grubsAt(b)).indexOf(at.x + ',' + at.y) >= 0;
  }
  /* THE FLINT ROCK (Tom, 2026-12-07, by voice). "each camp is supposed to have one flint rock that randomly spawns out in the jungle.
     That's a one time use. That every time you finish using it, it respawns back out there in another spot ... in order to start
     a fire, you have to go find some natural flint and then you got to find more every time you want to restart it." "It's a
     massive setback if you don't already have a flint." Where: "randomly just anywhere within the camp bounds, and then that way
     it's sometimes punishing and sometimes it's not so punishing."
     HOW (Claude's): it lies on the ground as a thing to pick up, tagged with its camp, somewhere within reach of the camp's beach. crew.flints counts, camp by camp, how many
     that camp has had, and the count decides the spot, so every device puts the next one in the same place. The host lays the
     first at Begin (crew.js). When one is spent on a fire, the camp that has none lying gets its next: the fire's own camp first. */
  const FLINT_REACH = CAT.TUNE.reach.flint[1], FLINT_NEAR = CAT.TUNE.reach.flint[0];   // (catalog.js, TUNE.reach)                    // (Tom, 2026-12-07, 21:59 call: "the flint rock ... should be the most punishing thing"; "60 is our max": it lies 50 to 60 from the beach, always the longest trip in camp. It was anywhere up to 50)                                      // (Tom, 2026-12-07, 19:31: "let's up that to 50"; it was 36, the reach of the camp's palms, rocks and bamboo, which stay at 36)
  G.survivorFlintSpot = (camp, n, at) => {
    const b = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).find(q => q.kind === 'camp' && q.name === camp); if (!b || !G.islandGround) return null;
    let xs = b.line.map(p => p[0]), ys = b.line.map(p => p[1]), x0 = Math.floor(Math.min.apply(null, xs)), y0 = Math.floor(Math.min.apply(null, ys)), w = Math.ceil(Math.max.apply(null, xs)) - x0 + 1, h = Math.ceil(Math.max.apply(null, ys)) - y0 + 1;
    /* WITHIN REACH (Tom, 2026-12-07, told one lay about 190 tiles from the beach because camps differ so much in size: "Do you want the
       flint rock kept within reach?" "I do."). The same reach from the camp's own beach that its palms, rocks and bamboo are counted
       in (FLINT_REACH, world.js's EVEN.reach), and still inside the camp's bounds: the same luck for every tribe. Now the band 50 to 60 (FLINT_NEAR to FLINT_REACH). */
    const land = ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach && G.islandBeach(q.name)).find(pt => pt && inPoly(b.line, pt.x + 0.5, pt.y + 0.5));
    { if (land) { x0 = land.x - FLINT_REACH; y0 = land.y - FLINT_REACH; w = h = FLINT_REACH * 2 + 1; } }
    let seed = 0; for (let i = 0; i < camp.length; i++) seed = (seed * 31 + camp.charCodeAt(i)) % 65521;
    /* A NEW PLACE EACH SEASON (Tom, 2026-12-09: "the flint rock is not spawning in a random place"). The place was worked out from the
       camp's name and the count alone, so every season's first rock lay on the same tile. The moment the rocks were laid (Begin, or Clear board) is now part of it. */
    seed = (seed + Math.floor((at || crew.flintSalt || 0) / 1000)) % 65521;   // (the host's page hands its own copy of the start: this page's may be a moment behind)
    for (let i = 0; i < 3000; i++) { const x = x0 + Math.floor(mix(seed, n * 977 + i, 311) * w), y = y0 + Math.floor(mix(seed, n * 977 + i, 733) * h);
      if (land && Math.max(Math.abs(x - land.x), Math.abs(y - land.y)) < FLINT_NEAR) continue;   // never nearer than the band
      if (!inCampOf(b, x, y) || !'sg'.includes(G.islandGround(x, y)) || !'sgp'.includes(G.islandGround(x, y + 1))) continue;
      if ((crew.things || []).some(c => c.map === 'world' && c.x === x && c.y === y) || ground().some(g => g.map === 'world' && g.x === x && g.y === y)) continue;
      return { x, y }; }
    return null;
  };
  function flintAgain(fx, fy) {
    const camps = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).filter(q => q.kind === 'camp').map(q => q.name), F0 = crew.flints || (crew.flints = {});
    const lying = n => ground().some(g => g.item === 'flintrock' && g.flint === n), here = campAt(fx, fy);
    const want = camps.filter(n => F0[n] != null && !lying(n)); if (!want.length) return;
    const camp = here && want.indexOf(here.name) >= 0 ? here.name : want[0]; F0[camp] = (F0[camp] || 0) + 1;
    const at = G.survivorFlintSpot(camp, F0[camp]); if (at) ground().push({ map: 'world', x: at.x, y: at.y, item: 'flintrock', by: 'ISLAND', flint: camp });
    crewSave(); G.syncIsland && G.syncIsland();
  }
  G.survivorCampOf = (wx, wy) => { const b = campAt(wx, wy); return b ? b.name : null; };   // which camp's ground a tile is on (the host's page)
  G.survivorLiveRocks = name => { const b = ((G.ISLAND_SET && G.ISLAND_SET.bounds) || []).find(q => q.name === name); return b ? campLive(b) : []; };   // for the host's page and for tests
  G.survivorGrubToday = (wx, wy) => { const b = campAt(wx, wy); if (!b) return false; const day = dayNo(); return campLive(b).slice().sort((p, q) => { const a = p.split(','), c = q.split(','); return mix(+a[0], +a[1], day) - mix(+c[0], +c[1], day); }).slice(0, grubsAt(b)).indexOf(wx + ',' + wy) >= 0; };
  /* a coconut is opened on a rock the slow way: six bashes (the machete does it at once: see eat) */
  const bash = (x, y) => work(x, y, 6, 'BASH', async () => { const f = F(); f.coconut--; f.coconut_o = (f.coconut_o || 0) + 1; G.toast('COCONUT OPEN'); G.autosave(); });
  USE.rk = USE.r;
  ['Tb', 'Tl', 'N'].forEach(id => { USE[id] = USE.t; });         // the other trees of the real set: sticks lie under them too
  HUT.concat(BURE).forEach(id => { USE[id] = USE.H; });
  USE.Pg = USE.P; USE.Pgx = USE.Px; USE.Vg = USE.V; USE.Yg = USE.Y; USE.zg = USE.z;                               // the same palm and the same screw pine, standing on grass (the real set's plants): they were drawn but could not be used
  /* ---------------- TRIBAL COUNCIL (the set: tribal_set.js) ----------------
     Tom, 2026-12-03: "once everyone's in the area, they'll all have an opportunity to run around and look at some stuff and find
     the fire pit and dip their torch, and then take a seat once they're in their seat. They will be locked in place while the host
     does the tribal." And: you sit only with your torch, lit, which goes in the holder behind the stump; a torch left at camp is
     the host's to bring (he puts it in your backpack). "You can forget your torch."
       {A} at the fire with your torch in your hands: it is lit.     {A} at a free stump with it lit: you sit, it stands behind you,
       and you are held there (cast.js) until the host sends you to vote or sends you home. Let go, it is back in your hands. */
  const ts = () => {                                             // the Tribal set you are at: the nearer of the two (tribal_set.js loads after this file)
    if (!G.tribalSetNear) return G.TRIBAL_SET || null;
    const w = G.map && G.map.world, P = G.player; return (w && P) ? G.tribalSetNear(w.x0 + P.tx, w.y0 + P.ty) : G.TRIBAL_SET || null;
  };
  const seatTaken = (x, y) => G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y);
  function tribalFire() {
    const f = F();
    if (hand() === 'torch') { f.hand = 'torch_l'; G.audio.sfx('select'); G.flash && G.flash(2); G.toast('YOUR TORCH IS LIT'); G.autosave(); return; }
    if (hand() === 'torch_l') return say('Your torch is already lit. Take a seat.');
    if ((f.torch || 0) > 0) return say('Fire represents your life in this game. Put down what you hold, and dip your torch here.');
    return say('Fire represents your life in this game. Find a torch and dip it here.');
  }
  /* TWO STEPS AT A STUMP (Tom, 2026-12-03: "I'd rather you place the torch behind the stump you're gonna sit on and then sit on
     it. That's a better pattern"). {A} with your torch lit: it goes in that stump's holder, and the seat is yours. {A} again: you sit. */
  async function tribalSit(x, y) {
    const f = F(), w = ISLAND.where(G.mapId, x, y), seat = ts() && ts().seatAt(w.x, w.y); if (!seat) return;
    if (seatTaken(x, y)) return say('Someone is sitting there.');
    const mine = f.torchSet && f.torchSet.x === seat.x && f.torchSet.y === seat.y;
    if (f.torchSet && !mine) return say('Your torch is in the holder of another seat. Sit there.');
    if (!mine) {                                                   // step one: the torch into the holder
      if (hand() !== 'torch_l') return say(hand() === 'torch' ? 'Light your torch at the fire first. Then put it in the holder behind a seat.' : (f.torch || 0) > 0 ? 'Put down what you hold, and light your torch at the fire.' : 'You need a torch. Pick one up, or is yours back at camp?');
      f.hand = null; f.torchSet = { x: seat.x, y: seat.y, lit: true }; G.audio.sfx('select'); G.toast('TORCH IN ITS HOLDER. {A} TO SIT'); lastSent = ''; G.autosave();
      return;
    }
    f.seat = { x: seat.x, y: seat.y };                             // step two: sit down
    const P = G.player, dx = x - P.tx, dy = y - P.ty; G.audio.sfx('select');
    await G.walk(P, dx > 0 ? 'r' : dx < 0 ? 'l' : dy > 0 ? 'd' : 'u'); G.islandStep();
    P.dir = seat.face; lastSent = ''; G.autosave();
    if (G.castSit) G.castSit();                                    // held in place until the host lets you go
  }
  /* THE SNUFF (Tom, 2026-12-03: "The host triggers the snuffing: the voted-out player gets up, brings their torch over and it is
     snuffed, with no control of their own"). The host's page walks them; here only the torch: out of its holder and into their hands,
     then out. A snuffed torch stays at Tribal. */
  G.tribalSnuff = function (stage) {
    const f = F();
    if (stage === 'take') { if (f.torchSet) { f.hand = f.torchSet.lit ? 'torch_l' : 'torch'; f.torchSet = null; } f.seat = null; }
    else if (stage === 'out') { if (/^torch/.test(f.hand || '')) f.hand = 'torch'; f.torchSet = null; f.seat = null; G.audio.sfx('hurt'); }   // snuffed: it is dead in your hands
    else if (stage === 'leave') { if (/^torch/.test(f.hand || '')) f.hand = null; f.torch = 0; f.torch_l = 0; }   // it stays at Tribal: you walk out without it (the show; Tom, 2026-12-04)
    else if (stage === 'back') { if (!f.hand) f.hand = 'torch_l'; }                                                // Back a step: it is yours and alight again
    else { f.hand = null; f.torchSet = null; f.seat = null; }
    lastSent = ''; G.autosave();
  };
  /* BACK AFTER A RELOAD (sweep, 2026-12-04): still seated at Tribal means still held, and the gates still shut. Without this a
     player who refreshed their phone could get up and walk out. */
  (function reseat() { let n = 0; const go = () => { if (++n > 300) return; if (!G.S || !G.map || G.state.scene !== 'world') return setTimeout(go, 100); if (F().seat && ts() && G.castSit && !G.HOSTMODE) { ts().setShut(true); G.castSit(); } }; setTimeout(go, 100); })();
  G.tribalLetGo = function () {                                    // the host has let you go (cast.js): your seat is free, your torch is in your hands again
    const f = F(); if (!f.seat && !f.torchSet) return;
    const t = f.torchSet; f.seat = null; f.torchSet = null;
    if (t) { if (f.hand) stow(true); if (!f.hand) f.hand = t.lit ? 'torch_l' : 'torch'; else f.torch = (f.torch || 0) + 1; }   // (hands that cannot be emptied: it waits, and comes to hand the moment they are free: handsOnly, below)
    lastSent = ''; G.autosave();
  };
  function TRIBAL_USE(t) {
    if (!ts() || typeof t !== 'string' || t[0] !== 'Q') return null;
    if (ts().isFire(t)) return () => tribalFire();
    if (/^Qs[udlr]$/.test(t)) return (x, y) => tribalSit(x, y);
    const SAY = { Qp: 'The host\'s stand.', Qu: 'The urn. Every vote goes in it.', Qw: 'Woven screens close in the set.', Qt: 'A torch on the wall.', Qx: 'A ring of pebbles in the ground.', Qh: 'A woven mat. The host stands here.' };
    if (/^Qj/.test(t)) return () => say('The jury\'s bench. Once the game merges, the players voted out sit here and watch.');
    if (/^Qb/.test(t)) return () => say('The voting booth, up a step. The host sends you here to vote.');
    return SAY[t] ? () => say(SAY[t]) : null;
  }
  /* flames: on the torches round the wall, and in the holder behind every stump someone sits on (their torch, lit) */
  let puff = null;
  G.overlays.push(function tribalFlames() {
    if (!ts() || G.state.scene !== 'world' || !G.map || !G.map.world || !G.at) return;
    const w = G.map.world, P = G.player, mx = w.x0 + P.tx, my = w.y0 + P.ty; if (!ts().near(mx, my, ts().R + 12)) return;
    const k = G.tick >> 3, f = F(), flame = (x, y, n) => { const a = G.at(x - w.x0, y - w.y0); if (a.x < -16 || a.x > 160 || a.y < -16 || a.y > 144) return; const sx = a.x, sy = a.y;
      G.rect(sx + n[0] - 1, sy + n[1] - 2 - ((k + x) % 2), 3, 3, C.RB); G.rect(sx + n[0], sy + n[1] - 3 - ((k + y) % 2), 1, 3, C.AM); G.rect(sx + n[0], sy + n[1] - 1, 1, 1, C.BT); };
    for (let y = my - 6; y <= my + 6; y++) for (let x = mx - 6; x <= mx + 6; x++) { const q = ts().at(x, y); if (q && q[1] === 't') flame(x, y, [8, 1]); else if (q === 'Qo') flame(x, y, [8, 4]); }
    const HOLD = { left: [14, 3], right: [0, 3], up: [7, 6], down: [7, -8] };   // the top of a torch standing in the socket behind the stump
    const shaft = (x, y, n) => { const a = G.at(x - w.x0, y - w.y0); if (a.x < -16 || a.x > 160 || a.y < -24 || a.y > 144) return; G.rect(a.x + n[0], a.y + n[1], 2, 10, C.IN); G.rect(a.x + n[0], a.y + n[1] + 2, 1, 1, C.WN); G.rect(a.x + n[0], a.y + n[1] + 6, 1, 1, C.WN); };   // slim and dark, like the torch in the hand
    if (puff && ++puff.t < 70) { const a = G.at(puff.x - w.x0, puff.y - w.y0), k2 = puff.t; for (let i = 0; i < 4; i++) { const r = 2 + Math.floor((k2 + i * 9) / 14), yy = a.y + 4 - Math.floor((k2 + i * 9) / 3), xx = a.x + 8 + Math.round(Math.sin((k2 + i * 20) / 9) * 3); if (yy > a.y - 22) G.rect(xx - r, yy - r, r * 2, r * 2, i % 2 ? C.LV : C.CR); } }   // the smoke of a snuffed torch
    else if (puff) puff = null;
    ts().seats.forEach(s => {
      const mine = f.torchSet && f.torchSet.x === s.x && f.torchSet.y === s.y;
      const sat = mine ? f.torchSet.lit : G.npcs.some(n => n.cast && n.map === G.mapId && w.x0 + n.tx === s.x && w.y0 + n.ty === s.y);
      if (sat || mine) { shaft(s.x, s.y, HOLD[s.face]); if (sat) flame(s.x, s.y, [HOLD[s.face][0] + 1, HOLD[s.face][1]]); }
    });
  });
  /* the engine asks for 'room:x,y'; answer from whatever tile is there now (tiles change as you play) */
  G.OBJECTS = new Proxy({}, { get(own, key) {
    const m = typeof key === 'string' && /^(\w+):(-?\d+),(-?\d+)$/.exec(key);
    if (!m || !G.maps || !G.maps[m[1]]) return undefined;
    const x = +m[2], y = +m[3], row = G.maps[m[1]].t[y], l = lyingAt(m[1], x, y);
    if (l && l.item === 'pack') { const here = ISLAND.where(m[1], x, y), f = F(), w = f.packAt && same(f.packAt, here) ? null : packOwner(here); return w ? () => lookInTheirs(w) : () => pickUp(x, y); }   // yours to pick up; anyone else's to look in, no more
    if (l && l.item.indexOf('firepit') === 0) return () => fireUse(x, y);                                     // the fire
    if (l && boxKind(l.item)) return () => boxUse(x, y);
    if (l && l.item === 'well') return () => wellUse();
    if (l && l.item === 'site') return () => siteUse(x, y);                                                    // a thing half built
    if (l && l.item.indexOf('woodrack') === 0) return () => woodrackUse(x, y);
    if (l && l.item.indexOf('torchstand') === 0) return () => standUse(x, y);
    if (l && l.item === 'table') return () => tableUse(x, y);
    if (l && (l.item === 'chair' || l.item === 'bench' || l.item === 'bench_r')) return () => chairSit(x, y);                                                        // a sack, a crate, a basket
    if (l && KIND[l.item]) return () => search(x, y, KIND[l.item], () => say('Nothing in there.'));         // something the crew placed
    if (l && l.item === 'mat') return () => say('Your sleeping mat. You wake here.');
    if (l && l.item === 'torch_x') { const g = ground().find(o => same(o, ISLAND.where(m[1], x, y))); return () => say((g && g.name ? g.name + '\'s' : 'A') + ' torch, snuffed. The tribe has spoken.'); }   // a record of who has gone: it cannot be taken
    if (l) return async () => { const scene = collect(x, y, false); if (scene) await scene(); };            // a small thing lying on the ground
    if (row && seaTile(row[x]) && F().hand === 'net' && !F().boat) return () => netCast(x, y);                 // the net in his hands
    if (row && seaTile(row[x]) && hasTool('fishgear') && !F().boat) return () => (F().hand === 'pole' ? poleFish() : fish());                    // the spear in his hands, the sea in front of him
    if (row && seaTile(row[x]) && hasTool('pole') && !F().boat) return () => poleFish();                    // the pole he made, the sea in front of him
    if (row && seaTile(row[x]) && hasTool('net') && !F().boat) return () => netCast(x, y);                    // only the net with him
    if (G.boat && row) { const b = G.boat.use(x, y, row[x]); if (b) return b; }                              // the real set: get into the boat from the shore, or out of it onto land (world.js)
    const fn = row && (USE[row[x]] || TRIBAL_USE(row[x]));
    return fn ? () => fn(x, y) : undefined;
  } });

  /* ---------------- SPEARFISHING (Tom, 2026-12-02, by voice) ----------------
     "A mini game ... where you stand on the shore and then you enter like first person mode where you're kind of looking out
     at the water." With the tribe's spear in his hands he faces the sea and presses: the screen becomes the water. A fish
     comes by as a shadow, one at a time and not often ("it shouldn't just be teeming with tons of fish"): about every 90
     seconds, and that clock keeps running whether he is watching or not. He throws where the fish WILL be: the spear takes a
     beat to land. Up to three throws; a hit ends the trip and he goes back with the fish; a miss scares that fish off. The
     spear only ever brings in a small fish (the rod, not built, is the way to the bigger ones). Throw by tapping the water,
     or by moving the mark with the pad and pressing {A}. Numbers to be turned: FISH. */
  const FISH = CAT.TUNE.fishing;                                 // (catalog.js, TUNE.fishing)   // seconds between fish; throws a trip; ticks the spear takes; how fast a fish swims (dots a tick); how near counts
  G.SURVIVOR_FISH = FISH;
  const seaTile = t => typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].indexOf(t.split('~')[0]) >= 0;
  const WATER = { x0: 4, x1: 156, y0: 30, y1: 118 };             // the part of the screen that is water you can throw into
  let fishing = null;
  G.survivorFishing = () => fishing;                             // for tests
  const nextFish = () => Date.now() + (FISH.gap[0] + Math.random() * (FISH.gap[1] - FISH.gap[0])) * 1000 * waitMult();   // (longer in open water, shorter on a shoal: SHOALS, below)
  function throwAt(x, y) { const q = fishing; if (!q || q.spear || q.over || q.left <= 0) return; q.mx = Math.max(WATER.x0, Math.min(WATER.x1, x)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, y)); q.spear = { x: q.mx, y: q.my, t: 0 }; q.left--; G.audio.sfx('move'); }
  addEventListener('pointerdown', e => {                          // a tap on the water throws there
    if (!fishing || fishing.pole || e.target !== G.cv) return; e.stopPropagation(); e.preventDefault();
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (y >= WATER.y0 - 6 && y <= WATER.y1 + 6) throwAt(x, y);
  }, true);
  async function fish() {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You would have nowhere to put a fish.');
    castAt = seaAhead(); { const on = hereShoal() ? 1 : 0; if (f.fishOn !== on) { f.fishOn = on; f.fishNext = 0; } }   // other water than last time: its own wait
    if (!f.fishNext) f.fishNext = nextFish();                    // the first time: the wait starts now
    else if (f.fishNext < Date.now()) f.fishNext = Date.now() + 2500 + Math.random() * 2500;   // one has had time to come while he was away: it shows soon
    const q = fishing = { mx: 80, my: 78, left: FISH.throws, spear: null, fish: null, splash: null, over: null, got: false, t: 0 };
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
        if (hit && gain('fish')) { q.got = true; q.fish = null; { const sh = hereShoal(); if (sh) shoalTake(sh, 1); } f.fishNext = nextFish(); G.audio.sfx('win'); G.unlock('fish'); q.over = { t: 70, text: 'A FISH!' }; }
        else { G.audio.sfx('bump'); if (s) s.fled = true; if (q.left <= 0) q.over = { t: 70, text: 'NO THROWS LEFT' }; }
      }
    }
    const got = q.got; fishing = null; G.input.clear(); lastSent = ''; G.autosave();
    if (got) G.toast('FISH +1');
  }
  /* ---------------- SHOALS (Tom, 2026-12-09) ----------------
     "Ok that is a good system. It gives us good levers to tune for the economy sweep". Two layers, as other games do it. Anywhere on the
     shore the sea never runs out, but a fish is a long wait (SHOAL.open times the method's own wait). By each camp a few shoals lie in
     the shallows, seen as ripples: there the wait is short (SHOAL.fast times). A shoal holds so many fish; every fish caught on it is
     one fewer; fished dry it is gone, and after a while one is back somewhere else along that shore. Every method uses the same sea:
     the spear, the pole, and the net, which works only on a shoal. Where a shoal lies is worked out from the camp, its place in the
     row and how many times it has come back, so every device sees the same ripples. Numbers are Claude's (catalog.js, TUNE.shoal). */
  const SHOAL = CAT.TUNE.shoal; G.SURVIVOR_SHOAL = SHOAL;
  const shoals = () => crew.shoals || (crew.shoals = {});
  const waterOf = (wx, wy) => { let best = 'sea', bd = 1e9; ((G.ISLAND_SET && G.ISLAND_SET.boat) || []).filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); if (!c) return; const d = Math.abs(c.x - wx) + Math.abs(c.y - wy); if (d < bd) { bd = d; best = q.name; } }); return best; };   // whose water: the nearest camp's
  const shallowMemo = {};
  const shallows = camp => {                                     // the sea tiles a cast from the shore can reach, round one camp's beach
    if (shallowMemo[camp]) return shallowMemo[camp]; const c = G.islandBeach && G.islandBeach(camp), out = []; if (!c || !G.islandGround) return out;
    const sea = (x, y) => seaTile(G.islandGround(x, y)), land = (x, y) => { const t = G.islandGround(x, y); return typeof t === 'string' && 'sgp'.includes(t); };
    for (let y = c.y - SHOAL.band; y <= c.y + SHOAL.band; y++) for (let x = c.x - SHOAL.band; x <= c.x + SHOAL.band; x++) if (sea(x, y) && (land(x + 1, y) || land(x - 1, y) || land(x, y + 1) || land(x, y - 1))) out.push([x, y]);
    return (shallowMemo[camp] = out); };
  const shoalSpot = (camp, i, gen) => { const l = shallows(camp); if (!l.length) return null; let seed = 0; for (let k = 0; k < camp.length; k++) seed = (seed * 31 + camp.charCodeAt(k)) % 65521; seed = (seed + Math.floor((crew.flintSalt || 0) / 1000)) % 65521; const q = l[Math.floor(mix(seed, gen * 977 + i, 547) * l.length)]; return { x: q[0], y: q[1] }; };
  const shoalNow = (camp, i, now) => { const q = shoals()[camp + ':' + i] || [0, 0, 0]; if (q[1] >= SHOAL.fish && now - q[2] >= SHOAL.back * DAY_MS) return [q[0] + 1, 0, 0]; return q; };   // [times it has come back, fish taken, when it was emptied]
  const shoalList = (camp, now) => { const out = []; for (let i = 0; i < SHOAL.n; i++) { const q = shoalNow(camp, i, now), at = shoalSpot(camp, i, q[0]); if (at) out.push({ camp, i, x: at.x, y: at.y, left: Math.max(0, SHOAL.fish - q[1]) }); } return out; };
  const shoalAt = (wx, wy) => { const now = Date.now(); return shoalList(waterOf(wx, wy), now).filter(s => s.left > 0 && Math.max(Math.abs(s.x - wx), Math.abs(s.y - wy)) <= SHOAL.reach).sort((a, b) => (Math.abs(a.x - wx) + Math.abs(a.y - wy)) - (Math.abs(b.x - wx) + Math.abs(b.y - wy)))[0] || null; };
  const shoalTake = (s, n) => { const now = Date.now(), q = shoalNow(s.camp, s.i, now).slice(), m = Math.min(n, SHOAL.fish - q[1]); if (m <= 0) return 0; q[1] += m; if (q[1] >= SHOAL.fish) q[2] = now; shoals()[s.camp + ':' + s.i] = q; crewSave(); return m; };
  G.survivorShoals = (camp, now) => shoalList(camp, now || Date.now());   // by camp (the host's page, tests)
  G.survivorShoalSpot = (camp, i, gen) => shoalSpot(camp, i, gen);
  G.survivorWater = (wx, wy) => waterOf(wx, wy);
  G.survivorShoalAt = (wx, wy) => shoalAt(wx, wy);
  let castAt = null;                                             // the sea tile he fishes at, in whole-set tiles (set as he starts)
  const seaAhead = () => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir] || [0, 1]; return ISLAND.where(G.mapId, P.tx + d[0], P.ty + d[1]); };
  const hereShoal = () => castAt ? shoalAt(castAt.x, castAt.y) : null;
  const waitMult = () => hereShoal() ? SHOAL.fast : SHOAL.open;
  G.overlays.unshift(function drawShoals() {                     // where a shoal lies, its picture is asked for (story_art.js draws the ripples)
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.map.world || !G.at || packView || !G.islandPlace) return; const r = G.map.world, me = G.islandPlace(), now = Date.now(), k = (G.tick >> 3) % 4;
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
    const P = G.player, w = ISLAND.where(G.mapId, x, y);
    const mate = G.npcs.some(n => n.cast && !n.hidden && n.map === G.mapId && Math.max(Math.abs(n.tx - P.tx), Math.abs(n.ty - P.ty)) <= NET.near);
    if (!mate) return say('A net takes two. Someone has to stand by you.');
    if (!shoalAt(w.x, w.y)) return say('No fish here to net. Cast where the water ripples.');
    await work(x, y, NET.work, 'CAST', async () => {
      const sh = shoalAt(w.x, w.y); if (!sh) return;
      const n = shoalTake(sh, NET.fish[0] + Math.floor(Math.random() * (NET.fish[1] - NET.fish[0] + 1))); G.unlock('net'); G.audio.sfx('win');
      for (let i = 0; i < n; i++) await drop('fish', P.tx, P.ty);
    });
  }

  /* ---------------- THE POLE HE MADE (Tom, 2026-12-09) ----------------
     "Gear built from resources should be noticeably worse"; "The pole should be sometimes slower with the chance of being faster";
     "A built pole would be the slowest of them all". Bamboo and twine (BUILD). Facing the sea with it he presses {A}: the same water.
     He drops the float where he likes and waits. Most times the wait is long; now and then a fish bites soon: that is the gamble.
     The clock runs whether he watches or not, as the spear's does. When the float goes under he presses {A} at once: a fish. Too
     slow and it is gone, and the wait begins again. One fish a trip. Numbers are Claude's (catalog.js, TUNE.pole). */
  const POLE = CAT.TUNE.pole; G.SURVIVOR_POLE = POLE;
  const nextBite = () => { const r = Math.random() < POLE.luck ? POLE.quick : POLE.wait; return Date.now() + (r[0] + Math.random() * (r[1] - r[0])) * 1000 * waitMult(); };
  async function poleFish() {
    const f = F();
    if (f.packAt) return say('Your backpack is not with you. You would have nowhere to put a fish.');
    castAt = seaAhead(); { const on = hereShoal() ? 1 : 0; if (f.biteOn !== on) { f.biteOn = on; f.biteNext = 0; } }
    if (!f.biteNext) f.biteNext = nextBite();
    else if (f.biteNext < Date.now()) f.biteNext = Date.now() + 2500 + Math.random() * 2500;   // one has had time to come while he was away: it bites soon
    const q = fishing = { pole: true, mx: 80, my: 78, float: null, bite: 0, splash: null, over: null, got: false, t: 0 };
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
        if (b === 'a') { if (gain('fish')) { q.got = true; { const sh = hereShoal(); if (sh) shoalTake(sh, 1); } G.audio.sfx('win'); G.unlock('pole'); q.over = { t: 70, text: 'A FISH!' }; } else q.over = { t: 70, text: 'NO ROOM' }; f.biteNext = nextBite(); q.bite = 0; continue; }
        if (--q.bite <= 0) { f.biteNext = nextBite(); G.audio.sfx('bump'); q.splash = { x: q.float.x, y: q.float.y, t: 14 }; q.missed = 90; }
      } else { if (q.missed > 0) q.missed--; if (b === 'a') { q.float = null; continue; }   // {A} with nothing on it: he pulls it in, to drop it again
        if (Date.now() >= f.biteNext) { q.bite = POLE.bite; G.audio.sfx('select'); } }
    }
    const got = q.got; fishing = null; G.input.clear(); lastSent = ''; G.autosave();
    if (got) G.toast('FISH +1');
  }
  addEventListener('pointerdown', e => {                          // a tap is {A} with the pole: it drops the float there, or strikes
    const q = fishing; if (!q || !q.pole || e.target !== G.cv) return;
    const r = G.cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
    if (!q.float && y >= WATER.y0 - 6 && y <= WATER.y1 + 6) { q.mx = Math.max(WATER.x0, Math.min(WATER.x1, x)); q.my = Math.max(WATER.y0, Math.min(WATER.y1, y)); }
    q.tap = true; e.stopPropagation(); e.preventDefault();
  }, true);
  /* WHAT THE FISHING LOOKS LIKE IS NOT HERE (Tom, 2026-12-09: "the art and animations and visuals are separated from the data and the way
     that we control everything"). This file keeps the rules and the state of a trip (the mark, the fish, the throw, the float, the bite);
     story_art.js draws it (G.survivorFishView), and can be swapped without touching a rule. */
  G.overlays.push(function drawFishing() { const q = fishing; if (q && G.survivorFishView) G.survivorFishView(q, { FISH, WATER }); });

  /* ---------------- people ---------------- */
  /* The host and the cast you meet are the real ones, put in the world by the host's page (cast.js). The two
     scripted people of the hand-drawn camp went with it. */
  G.NPC_DEFS = [];

  /* ---------------- journal and goal ---------------- */
  G.JOURNAL = [
    { id: 'idol', title: 'The idol', text: 'A hidden immunity idol. In the real game production hides it on the map and chooses the rule for finding it, and the rule can be different every time.' },
    { id: 'island', title: 'The set', text: 'The real islands of the show, drawn from maps and pictures of them. Tavua, Monuriki, Monu and Mana. Walk anywhere. Face the sea and press {A} to take a boat. SET MAP in the menu shows where you are.' },
    { id: 'mat', title: 'The sleeping mat', text: 'Woven from 3 screw pine leaves (BUILD). Yours, laid where you chose. You wake on it when you come back. At night, leave the game lying on it and you sleep. In the real game it is where your character appears when you join, and the crew can see every mat.' },
    { id: 'net', title: 'The twine net', text: 'Made from 30 twine (BUILD). A net takes two. Hold it, face the sea with someone standing by you, and press {A} until it is cast. The fish land on the sand. Whoever picks one up has it. It works only where the water ripples.' },
    { id: 'pole', title: 'The bamboo pole', text: 'Made from 2 bamboo and 3 twine (BUILD). Face the sea and press {A}. Drop the float and wait. The wait is long most times, short now and then. When the float goes under, press {A} at once. One fish a trip. Where the water ripples the wait is short.' },
    { id: 'fish', title: 'Spearfishing', text: 'With the spear in your hands, face the sea and press {A}. A fish comes by now and then as a shadow. Throw where it is going, not where it is. Three throws. A hit and you go back with it.' },
    { id: 'fire', title: 'Fire and cooking', text: 'A fire burns the wood you give it and then goes out. Sticks lie under big trees. Only flint lights it: the tribe flint, or the flint rock lying somewhere in your camp. Put the pot on, put food in, and come back when it is done.' },
    { id: 'pack', title: 'The backpack', text: 'It is a thing in the world, not a menu. You wear it on your back. Set it down and it stays there. What you find only goes in if it is with you. Anyone can look inside one set down. Only its owner can take from it or move it.' }
  ];
  G.goalText = function (f) {
    if (!hasMat()) return 'Weave a sleeping mat: BUILD, 3 pine leaves.';
    if (!f.matAt) return 'Lay your sleeping mat on clear ground. It is in the backpack.';
    return 'The set is open. Explore it. The host will call you when the game needs you.';
  };

  /* ---------------- HANDS (Tom, 2026-12-02) ----------------
     "dropping items and using items needs to be wayyy easier. what is the industry standard ways of doing it? my testers did
     not like just walking to a rock and cracking a coconut and then they had no idea what to do after." Picked: one thing in
     your hands, and a line at the bottom that always says what each button does with it. (Buttons: moves.js.)
       A   hit (Tom, 20:44-20:46): a thing lying in front goes into your bag. With a coconut in your hands at a rock it
           cracks it; food in your hands, it eats.
       A2  puts down what you hold; empty-handed it picks up what you face. (Until 2026-12-05 it reached out and the nearest
           thing flew to your hands: Tom dropped that for the Zelda way. grabNear, below, is no longer called.)
     Your backpack's view (MENU) can TAKE OUT a thing into your hands. The first time you hold each kind of thing, one line
     tells you what it is for. Things set down stay where you put them, for you (on the shared server: later). */
  const NOT_HELD = CAT.VIEWS.NOT_HELD();   // these go straight into the pack, kept secret (till 2026-12-07 the canteen was here too: it is a thing like any other now)
  /* THE TRAIL TORCH (Tom, 2026-12-06 and 12-07, by voice). One bamboo and one frond, from the Build list. Built, it stands where it
     was built, unlit ("Starts unlit. You'd have to light it from another lit torch or light it from a campfire that's already
     lit"; "you would not be able to light a torch with a flint rock or a flint"). "You can plant a torch and then you can grab it
     and walk with it lit"; "picked up and moved and used but they just can't be destroyed"; "anyone can pick it up. That's the
     survivor way." Hands only: it never goes in a backpack. It never burns out (a storm will put it out, when storms come).
     Lit, planted or in your own hand, it lights the map a screen wide ("holding a torch while lit keeps the map lit around you").
     HOW: it is a thing like any other you hold: A in front of one picks it up, {A2} plants it in front of you. Holding one, A at a
     burning fire lights it, and A at another torch passes the flame whichever way it can go. */
  const TRAIL = CAT.VIEWS.TRAIL();
  /* TORCHES THAT WAIT FOR FREE HANDS, AND THE TRIBAL TORCH GOING OUT AT CAMP (Tom, 2026-12-07). A torch the host gives, or one handed
     back at Tribal while the hands were full, cannot go in the backpack any more: it comes to hand the moment the hands are free.
     And: "It goes home with them after every tribal", and, a minute later, "tribal torch goes out as soon as they exit the set." So it
     burns only on the Tribal set (the set's own ground and a few tiles round it): lit at Tribal's fire, out as you leave. */
  const onSet = (x, y) => { for (let dy = -3; dy <= 3; dy += 3) for (let dx = -3; dx <= 3; dx += 3) if (G.tribalTileAt(x + dx, y + dy)) return true; return false; };
  const HANDS_ONLY = CAT.VIEWS.HANDS_ONLY();
  G.overlays.unshift(function torchTick() {
    if (G.tick % 20 || G.state.scene !== 'world' || !G.S || G.busy) return; const f = F();
    if (!f.hand) { const id = HANDS_ONLY.find(k => f[k] > 0); if (id) { f[id]--; f.hand = id; lastSent = ''; G.autosave(); } }
    if (f.hand === 'torch_l' && G.islandPlace && !f.seat && G.tribalTileAt) { const at = G.islandPlace(); if (at.out && !onSet(at.x, at.y)) { f.hand = 'torch'; G.audio.sfx('bump'); G.toast('YOUR TORCH IS OUT'); lastSent = ''; G.autosave(); } }
  });
  const holdable = id => !!WORD[id] && NOT_HELD.indexOf(id) < 0;
  const HAND_HINT = {
    ttorch: 'A trail torch. A burning fire lights it.', ttorch_l: 'Lit. {A2} plants it.',
    coconut: 'Shut tight. Face a rock and press {A} to crack it.', coconut_o: 'Open. Press {A} to drink and eat it.',
    fish: 'Cook it at the fire for a fuller belly.', grub: 'Cook it at the fire, or press {A} to eat it raw.', snail: 'Cook it at the fire.',
    cassava: 'It has to be cooked. Take it to the fire.', chicken: 'It has to be cooked. Take it to the fire.', egg: 'Cook it at the fire.',
    wood: 'For the fire. Face it and press {A}.', bamboo: 'For building. BUILD is in the backpack.',
    torch: 'Your torch. Dip it in the fire at Tribal Council.', torch_l: 'Lit. At Tribal, put it in the holder behind a stump, then sit.'
  };
  const hand = () => F().hand || null;
  const front = () => { const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir]; return { x: P.tx + d[0], y: P.ty + d[1] }; };
  const fireAhead = q => { const l = lyingAt(G.mapId, q.x, q.y); return !!(l && l.item.indexOf('firepit') === 0); };
  const rockAhead = q => { const row = G.map.t[q.y]; return !!row && row[q.x] === 'r'; };
  const eatLevel = id => { const base = id.replace(/_[co]$/, ''), d = FOOD[base]; if (!d) return null; return /_c$/.test(id) ? d.cooked : /_o$/.test(id) ? d.raw : d.open ? -1 : d.raw; };
  function toHand(id) {                                          // a thing comes into your hands (what was in them goes in the pack first)
    const f = F();
    if (f.hand && !stow(true)) return false;
    f.hand = id; G.audio.sfx('select'); lifting = { t0: G.tick };
    f.handSeen = f.handSeen || {};
    if (!f.handSeen[id]) { f.handSeen[id] = 1; G.toast(HAND_HINT[id] || ('{A2} puts it down.')); }   // the first time only: after that the line at the bottom says it
    G.autosave(); return true;
  }
  function stow(quiet) {                                         // hands into the pack
    const f = F(), id0 = f.hand; if (!id0) return true;
    if (BOXES[id0]) { if (!quiet) G.toast('A ' + BOXES[id0].name + ' DOES NOT FIT IN A BACKPACK'); return false; }   // a container never goes in a container
    if (f.packAt) { if (!quiet) G.toast('NO BACKPACK ON YOU. {A2} DROPS IT.'); return false; }
    if (TRAIL[id0]) { if (!quiet) G.toast('A TRAIL TORCH IS CARRIED BY HAND'); return false; }   // hands only (Tom, 2026-12-07: "Trail torches, I want hands only")
    /* A TORCH IS CARRIED BY HAND (Tom, 2026-12-07: "I want tribe torches hands only too ... that would just get rid of the extinguishing in
       backpack rule, which has always felt to me unrealistic and kind of a backdoor"). It was: a lit torch put in the pack went out. */
    if (/^torch/.test(id0)) { if (!quiet) G.toast('A TORCH IS CARRIED BY HAND'); return false; }
    const id = id0;
    if (!OWNED[id] && packRoom() < 1) { if (!quiet) G.toast('BACKPACK FULL'); return false; }   // nine slots, by this door too (the map and the canteen go to their pockets)
    f[id] = (f[id] || 0) + 1; f.hand = null; G.audio.sfx('select'); if (!quiet) G.toast('INTO YOUR BACKPACK: ' + WORD[id]); G.autosave(); return true;
  }
  function setDownHand() {                                       // hands onto the ground in front
    const f = F(), id = f.hand; if (!id) return false;
    const q = front(), ch = G.map.t[q.y] && G.map.t[q.y][q.x];
    const clear = typeof ch === 'string' && PLAIN.includes(ch) && !G.npcs.some(n => n.map === G.mapId && n.tx === q.x && n.ty === q.y) && !(G.WARPS[G.mapId] || []).some(w => w.x === q.x && w.y === q.y);
    if (!clear) { G.toast('NO ROOM THERE. FACE CLEAR GROUND.'); return true; }
    if (BOXES[id]) { boxDown(q); return true; }
    if (NEEDS_BOX[id]) { f.hand = null; G.audio.sfx('bump'); G.toast('THE ' + (WORD[id] || 'THING') + ' SPILLS ON THE SAND. GONE. IT NEEDS A CONTAINER'); G.autosave(); return true; }   // it cannot lie loose (Tom, 2026-12-04)
    const rec = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { item: id });
    f.hand = null; flying = { item: id, down: [q.x, q.y], t0: G.tick, n: 7 };                 // it is lowered to the ground in front, then lies there
    G.runScript(async () => { await G.wait(7); flying = null; groundAdd(rec); layAt(rec, id); G.audio.sfx('bump'); G.autosave(); });
    return true;
  }
  /* A2, MAGNET (Tom, 2026-12-02: "A2 to be tap out stretch and an item will magnet to your hand"). The nearest thing lying within
     MAGNET tiles (in front first) flies into your hands. Idols, notes and advantages go straight into the pack, as before. */
  const MAGNET = CAT.TUNE.reach.magnet;                          // (catalog.js, TUNE.reach)                                             // Tom, 2026-12-03: 2 "might be just a little bit too far". 1.5 reaches the tiles touching you, corners too, not two away
  const inReach = (dx, dy) => (dx || dy) && Math.hypot(dx, dy) <= MAGNET;
  let flying = null;                                             // { item, from: [x, y], t0, n } while a thing flies to the hands
  /* A TORCH IS ITS OWNER'S (Tom, 2026-12-04: "we would make the torches smart items that can't be stolen or given away", and one
     torch a player). One the host put out is anyone's to take, once; one a player has set down is theirs alone; and nobody
     picks up a second. true: this one is not yours to take (and it said so). */
  /* THE CANTEEN AND THE MAP ARE THEIR OWNER'S (Tom, 2026-12-07: "they can be dropped and picked up by the player. But they're smart
     items that can't be picked up or moved by another player"). true: not yours to take (and it said so). */
  const OWNED = CAT.VIEWS.OWNED();
  function notYours(here, item) {
    if (!OWNED[item]) return false; const g = ground().find(o => same(o, here));
    if (g && g.by && g.by !== 'HOST' && g.by !== 'ISLAND' && g.by !== meName()) { G.toast('THAT IS ' + String(g.by).toUpperCase() + '\'S ' + OWNED[item] + '.'); return true; }
    return false;
  }
  function notYourTorch(here, item) {
    if (!/^torch/.test(item)) return false; const f = F(), g = ground().find(o => same(o, here));
    if (g && g.by && g.by !== 'HOST' && g.by !== meName()) { G.toast('THAT IS ' + String(g.by).toUpperCase() + '\'S TORCH.'); return true; }
    if ((f.torch || 0) + (f.torch_l || 0) > 0 || /^torch/.test(f.hand || '')) { G.toast('YOU HAVE YOUR TORCH.'); return true; }
    return false;
  }
  function grabNear() {
    const f = F(), P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir];
    if (f.hand) return false;
    let best = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (!inReach(dx, dy)) continue; const x = P.tx + dx, y = P.ty + dy, l = lyingAt(G.mapId, x, y); if (!l || !WORD[l.item]) continue;
      const score = Math.max(Math.abs(dx), Math.abs(dy)) * 10 - (dx * d[0] + dy * d[1]) * 3;      // near first, then in front
      if (!best || score < best.score) best = { x, y, item: l.item, score };
    }
    if (!best) return false;
    if (!holdable(best.item)) { const o = G.OBJECTS[G.mapId + ':' + best.x + ',' + best.y]; if (o) G.runScript(o); return true; }
    const here = ISLAND.where(G.mapId, best.x, best.y);
    if (notYourTorch(here, best.item)) return true;
    liftAt(here); groundTake(here);
    flying = { item: best.item, from: [best.x, best.y], t0: G.tick, n: 9 };
    G.runScript(async () => { G.audio.sfx('move'); await G.wait(9); flying = null; toHand(best.item); });
    return true;
  }
  /* where things are drawn, on the screen: over the head (resting on the raised hands), and at the reaching hand in front */
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function bodyAt() { const P = G.player, at = G.at(P.tx, P.ty); return { x: at.x + P.mx * Math.round(P.prog), y: at.y + P.my * Math.round(P.prog) }; }
  /* HOW A THING IS HELD (Tom, 2026-12-02, 21:14: "What about holding it like how a Lego man holds things, or like how VeggieTales
     characters hold things?"), then "lego way is best" (21:18). Three were drawn side by side; G.SURVIVOR_HOLD picks one:
       'up'     over the head on both raised hands (the classic top-down games)
       'hand'   in one hand at the side, at hip height, like a Lego figure's C hand (the arm stays as it is)
       'float'  no arms: it hovers beside the body at chest height and bobs a little, like VeggieTales */
  let holdSide = 'right';                                       // the screen side a held thing is on, facing us or away: the last side he faced
  G.SURVIVOR_HOLD = G.SURVIVOR_HOLD || (() => { try { const h = new URLSearchParams(location.search).get('hold'); return ['up', 'hand', 'float', 'steady'].indexOf(h) >= 0 ? h : 'hand'; } catch (e) { return 'hand'; } })();   // Tom, 21:18: "lego way is best". The others stay to try: survivor.html?hold=up
  const holdStyle = () => G.SURVIVOR_HOLD;
  const overHead = () => {
    const b = bodyAt(), P = G.player, top = G.survivorHoldTop ? G.survivorHoldTop(P.style) : 1, by = top + 6, d = P.dir, st = holdStyle();
    if (d === 'left' || d === 'right') holdSide = d;            // facing us or away, it stays on the side he turned from (Tom, 21:26)
    const R = holdSide === 'right';
    if (st === 'steady') return d === 'left' ? { x: b.x + 1, y: b.y + by } : d === 'right' ? { x: b.x + 7, y: b.y + by } : d === 'up' ? { x: b.x + 8, y: b.y + by } : { x: b.x + 5, y: b.y + by + 1 };   // STEADY: it hardly moves as he turns round it (Tom, 2026-12-03); half in front of him when his back is to you
    if (st === 'hand') return d === 'left' ? { x: b.x - 2, y: b.y + by - 1 } : d === 'right' ? { x: b.x + 10, y: b.y + by - 1 } : d === 'up' ? { x: b.x + (R ? 8 : 0), y: b.y + by } : { x: b.x + (R ? 9 : -1), y: b.y + by };   // seen from behind it is in front of him: only its edge peeks out
    if (st === 'float') { const bob = (G.tick >> 4) & 1; return d === 'left' ? { x: b.x - 5, y: b.y + by - 3 - bob } : d === 'right' ? { x: b.x + 13, y: b.y + by - 3 - bob } : { x: b.x + (R ? 12 : -4), y: b.y + by - 3 - bob }; }
    return { x: b.x + 4, y: b.y + top - 7 };                    // an 8-dot thing whose bottom row sits on the top of the head
  };
  const atHand = () => { const b = bodyAt(), d = DIRV[G.player.dir] || [0, 1]; return { x: b.x + 4 + d[0] * 9, y: b.y + 5 + d[1] * 7 }; };
  let lifting = null;                                            // { t0 }: a thing just came into the hands and is going up over the head
  const LIFT = 6;
  G.overlays.push(function drawFlying() {
    const q = flying; if (!q || !G.player || !G.cam) return; const k = Math.min(1, (G.tick - q.t0) / q.n), e = 1 - (1 - k) * (1 - k);
    let a, b, hop = 0;
    if (q.down) { a = overHead(); const t = G.at(q.down[0], q.down[1]); b = { x: t.x + 4, y: t.y + 5 }; hop = 0; }            // set down: from over the head to the ground in front
    else { const t = G.at(q.from[0], q.from[1]); a = { x: t.x + 4, y: t.y + 5 }; b = atHand(); hop = Math.sin(k * Math.PI) * 7; }   // pulled in: an arc to the reaching hand
    const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e - hop;
    if (!q.down) { G.rect(Math.round(a.x + (b.x - a.x) * e) + 2, Math.round(a.y + (b.y - a.y) * e) + 8, 4, 1, C.IN); }   // its shadow, along the ground
    G.ctx.drawImage(G.itemIcon(q.item), Math.round(x), Math.round(y));
  });
  function grabAhead() {                                         // pick up what lies right in front into your hands. false: nothing there to take
    const f = F(), q = front(), l = lyingAt(G.mapId, q.x, q.y);
    if (!l || !WORD[l.item]) return false;
    if (!holdable(l.item)) { const o = G.OBJECTS[G.mapId + ':' + q.x + ',' + q.y]; if (o) G.runScript(o); return true; }   // an idol, a note: into the pack, as before
    if (TRAIL[l.item] && TRAIL[f.hand] && l.item !== f.hand) {   // one of the two is burning: flame passes from torch to torch
      const here0 = ISLAND.where(G.mapId, q.x, q.y);
      if (f.hand === 'ttorch_l') { const g = ground().find(o => same(o, here0)); if (g) { liftAt(here0); g.item = 'ttorch_l'; layAt(g, 'ttorch_l'); crewSave(); } }
      else f.hand = 'ttorch_l';
      G.audio.sfx('select'); G.flash && G.flash(2); G.toast('LIT'); lastSent = ''; G.autosave(); return true; }
    const here = ISLAND.where(G.mapId, q.x, q.y);
    if (notYourTorch(here, l.item) || notYours(here, l.item)) return true;
    /* FULL HANDS (Tom, 2026-12-07): what you hold slips into the backpack when it can. When it cannot (no slot free, or a thing
       carried by hand like a torch) it is A STRAIGHT SWAP: it is set down on the spot the new thing came from. No words for it
       ("No short message." "The icons will speak for themselves too."). A container in the hands is too big to swap. */
    const held = f.hand; let swap = null;
    if (held && !stow(true)) { if (NEEDS_BOX[held]) return true;   // it would spill: nothing happens
      if (BOXES[held]) { liftAt(here); groundTake(here); boxDown(q); toHand(l.item); return true; }   // A CONTAINER SWAPS TOO (Tom, 2026-12-07: "Let's follow the same rule. Let's do the swap"; "I don't want the messages for sure")
      swap = held; f.hand = null; }
    liftAt(here); groundTake(here);
    if (swap) { const rec = Object.assign(ISLAND.where(G.mapId, q.x, q.y), { item: swap }); groundAdd(rec); layAt(rec, swap); }
    toHand(l.item); return true;
  }
  /* A with something in your hands. Returns a scene to play, or null for A's ordinary job */
  /* A BLADE IN THE HANDS SWINGS (Tom, 2026-12-03: "when you're holding a sword or a machete, pressing A needs to swing it"). The
     swing shows for SWING_N frames; whatever he faces gets the blade (a palm, a plant: the game's own use, as A always did). */
  let swingAt = -99, swingDir = 'down'; const SWING_N = 12;
  function handDo() {
    const f = F(), id = f.hand; if (!id) return null;
    { const q0 = front(), l0 = lyingAt(G.mapId, q0.x, q0.y), it = l0 ? l0.item : ''; if (it === 'table' || it === 'site' || it === 'well' || it.indexOf('woodrack') === 0 || it.indexOf('torchstand') === 0 || boxKind(it)) return null; }   // furniture and containers open, whatever is in your hands: no swing, no bite
    /* the blade swings, and then the thing he faces is used. (Till 2026-12-06 the use never came: it was asked for from inside the
       swing's own script, and the engine starts no script while one runs. So a machete in the hands did not chop bamboo.) */
    if (BLADE[id]) return async () => { swingAt = G.tick; swingWall = Date.now(); swingDir = G.player.dir; lastSent = ''; G.audio.sfx('move'); const q = front(), o = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y) && G.objectAt ? G.objectAt(q.x, q.y) : null; if (o) await o(); };
    if (id === 'map') return () => openMap();                     // the map in the hands: A opens it
    if (id === 'canteen_f') return async () => { f.hand = 'canteen'; thirst().v = 1; G.audio.sfx('select'); lastSent = ''; G.toast('THIRST: HIGH. ' + THIRST.pts[3] + ' AN HOUR'); G.autosave(); };   // the canteen in the hands: A drinks
    const q = front(), lvl = eatLevel(id);
    if (id === 'coconut' && rockAhead(q)) return () => work(q.x, q.y, 6, 'CRACK', async () => { f.hand = 'coconut_o'; G.audio.sfx('win'); G.toast(HAND_HINT.coconut_o); G.autosave(); });
    if (/^torch/.test(id) && fireAhead(q)) return async () => { G.audio.sfx('bump'); G.toast('IT LIGHTS AT TRIBAL'); };   // the tribal torch is lit only at Tribal's fire (Tom, 2026-12-07)
    if (TRAIL[id] && fireAhead(q)) {                            // a trail torch at the camp fire: a burning fire lights it. No flint lights a torch (Tom, 2026-12-07)
      const w = ISLAND.where(G.mapId, q.x, q.y), pit = (crew.things || []).find(c => c.kind === 'firepit' && same(c, w)), lit = !!pit && lvlAt(pit, Date.now()) > 0;
      if (id === 'ttorch' && lit) return async () => { f.hand = 'ttorch_l'; G.audio.sfx('select'); G.flash && G.flash(2); G.toast('LIT'); lastSent = ''; G.autosave(); };
      if (id === 'ttorch') return async () => { G.audio.sfx('bump'); G.toast('THE FIRE IS COLD'); };
      return async () => { await fireUse(q.x, q.y); }; }
    if (fireAhead(q)) return async () => { stow(true); await fireUse(q.x, q.y); };          // the fire's own choices: feed it, cook
    const P = G.player, solid = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y);
    if (lvl != null && !solid) return async () => {
      if (lvl === -1) { if (!cut()) return say('Shut tight. Crack it on a rock first.'); f.hand = 'coconut_o'; G.toast('OPEN.'); return; }
      if (!lvl) return say('That has to be cooked first. Take it to the fire.');
      const B = belly(); if (stepOf(B.v) >= lvl) return say('You are too full for that. It would not fill you any more.');
      f.hand = null; B.v = lvl / 2; G.audio.sfx('select'); lastSent = ''; G.toast('BELLY: ' + STEP_NAME[lvl] + '. ' + lvl + ' AN HOUR'); G.autosave();
    };
    return null;
  }
  /* the line along the bottom: what each button does right now. Shown while something is in your hands, or when something lies in front to grab */
  function handLine() {
    if (!G.player || G.busy || G.dlg || packView || tableView || placing || fishing || G.state.scene !== 'world') return '';
    const id = hand(), q = front();
    if (!id) { const l = lyingAt(G.mapId, q.x, q.y); if (l && WORD[l.item]) return '{A} TAKE'; return ''; }
    const lvl = eatLevel(id), solid = G.story.interactiveAt && G.story.interactiveAt(q.x, q.y);
    let a = '';
    if ((lyingAt(G.mapId, q.x, q.y) || {}).item === 'site') { const c = crewAt(G.mapId, q.x, q.y); a = c && canGive(c) ? 'ADD' : ''; }
    else if (id === 'coconut' && rockAhead(q)) a = 'CRACK'; else if (fireAhead(q)) a = id === 'wood' ? 'FIRE' : lvl != null ? 'COOK' : 'FIRE';
    else if (lvl != null && !solid) a = lvl > 0 ? 'EAT' : '';
    { const l = lyingAt(G.mapId, q.x, q.y); if (l && WORD[l.item]) a = 'TAKE'; }                       // a thing lying in front comes first: A picks it up
    return (a ? '{A} ' + a + '  ' : '') + '{A2} DROP';
  }
  const lifted = () => !!hand() && (!lifting || G.tick - lifting.t0 >= LIFT);
  let heldAt = null;                                             // where the held thing is drawn, relative to his body (it slides there when he turns)
  const hid = {};
  function behind(id, ox, oy, style) {                           // the thing with every dot his body covers taken out (his body is drawn first)
    style = style || G.player.style; const k = id + '|' + ox + '|' + oy + '|' + (style && style.id); if (hid[k]) return hid[k];
    const icon = G.itemIcon(id), body = G.sprite(style, 'up', 0), s = G.makeCanvas(icon.width, icon.height);
    s.x.drawImage(icon, 0, 0); s.x.globalCompositeOperation = 'destination-out'; s.x.drawImage(body, -ox, -oy);
    return (hid[k] = s.c);
  }
  /* THE PROMPT LEAVES THE SCREEN (Tom, 2026-12-03: "I do like the little prompt though, like A2 to drop or pick up ... What if
     the prompt for what to do was above the screen in that blank space?"). What each button does now is a small line on the
     console itself, off the game screen: above it where the phone leaves room, otherwise just under it. */
  G.overlays.push(function promptLine() { showPrompt(handLine()); });
  let promptEl = null, promptWas = null;
  function showPrompt(line) {
    if (line === promptWas && promptEl) { placePrompt(); return; } promptWas = line;
    if (!promptEl) { promptEl = document.createElement('div'); promptEl.className = 'sv-prompt'; promptEl.setAttribute('aria-live', 'polite'); document.body.appendChild(promptEl); }
    const segs = []; (line || '').replace(/\{(A2|B2|A|B)\} ([A-Z ]+?)(?=\s{2}|$)/g, (m, b, w) => { segs.push([G.btn(b), w.trim()]); return m; });
    promptEl.innerHTML = segs.map(([b, w]) => '<span class="cap">' + b + '</span>' + w.toLowerCase().replace(/^./, c => c.toUpperCase())).join('<span class="gap"></span>');
    promptEl.hidden = !segs.length; placePrompt();
  }
  function placePrompt() {
    if (!promptEl || promptEl.hidden || !G.cv) return; const r = G.cv.getBoundingClientRect(), h = promptEl.offsetHeight || 22;
    const bez = 10, room = r.top - bez;                       // the dark rim round the screen sits just outside the picture
    /* Centred in the gap above the screen (Tom, 2026-12-03). With no gap to speak of it goes under the screen, and there it
       keeps clear of the backpack button: beside it, on whichever side has more room (Tom's screenshot, 2026-12-05: it lay
       across the backpack). */
    let top, mid = r.left + r.width / 2;
    if (room >= h - 2) top = Math.max(1, (room - h) / 2);
    else { top = r.bottom + bez + 6; const pk = document.querySelector('.sv-pack'), b = pk && pk.getBoundingClientRect(), w = promptEl.offsetWidth || 90;
      if (b && b.top < top + h && b.width) { const right = innerWidth - b.right, left = b.left; mid = right >= left ? Math.min(innerWidth - w / 2 - 4, b.right + 8 + w / 2) : Math.max(w / 2 + 4, b.left - 8 - w / 2); } }
    promptEl.style.top = Math.round(top) + 'px'; promptEl.style.left = Math.round(mid) + 'px';
  }
  /* THE RIGHT HAND (Tom, 2026-12-03: "a sample of Zorro where the sword always stays in his right hand"). A blade (the sword, a
     machete) is held in the right hand whichever way he faces: on our left when he faces us, on our right when he faces away,
     out in front facing right, and on his far side facing left, where his body hides part of it. Other things are held as
     before (G.SURVIVOR_HOLD). */
  function rightHand() {
    const b = bodyAt(), P = G.player, top = G.survivorHoldTop ? G.survivorHoldTop(P.style) : 1, by = top + 6, d = P.dir;
    return d === 'left' ? { x: b.x - 2, y: b.y + by - 1 } : d === 'right' ? { x: b.x + 10, y: b.y + by - 1 } : d === 'up' ? { x: b.x + 9, y: b.y + by } : { x: b.x - 1, y: b.y + by };
  }
  /* THE SWING, THE ZELDA WAY (Tom, 2026-12-03: "the sword swinging needs to be a little bit better ... look up how Link swings his
     sword and uh, use that as inspiration"). As in the top-down Zelda games, A sweeps the blade in a quick arc in front of him,
     with a white slash trailing it: facing right or left it starts raised and comes over and down in front; facing us it
     starts at his right side and crosses in front to his left; facing away, from his right over to his left. The blade is drawn
     dot by dot (hilt, guard, steel, a bright tip) so it stays crisp at any angle. Eased: slow out of the wind-up, fast through
     the middle. */
  const SWEEP = { right: [-Math.PI / 2, Math.PI / 4], left: [-Math.PI / 2, -Math.PI * 5 / 4], down: [Math.PI, 0], up: [0, -Math.PI] };
  function behindLeft(id, ox, oy, style) {                      // the blade turned to point left, with every dot of his left-facing body taken out
    style = style || G.player.style; const k = 'L|' + id + '|' + ox + '|' + oy + '|' + style.id; if (hid[k]) return hid[k];
    const icon = G.itemIcon(id), s2 = G.makeCanvas(icon.width, icon.height);
    s2.x.save(); s2.x.translate(icon.width, 0); s2.x.scale(-1, 1); s2.x.drawImage(icon, 0, 0); s2.x.restore();
    s2.x.globalCompositeOperation = 'destination-out'; s2.x.drawImage(G.sprite(style, 'left', 0), -ox, -oy);
    return (hid[k] = s2.c);
  }
  function swing(b, sw, d0, out) {                               // out: where to draw ({ ctx, s }: another screen, s screen dots to a game dot); none: this screen
    const d = SWEEP[d0 || swingDir] ? (d0 || swingDir) : 'down', v = DIRV[d] || [0, 1], px = 8 + v[0] * 3, py = 9 + v[1] * 2, ang = k => { const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return Math.round((SWEEP[d][0] + (SWEEP[d][1] - SWEEP[d][0]) * e) / (Math.PI / 4)) * (Math.PI / 4); };
    const k = sw / (SWING_N - 1), L = 10, X = out ? out.ctx : G.ctx, S = out ? out.s : 1, dot = (x, y, c) => { if (out) { X.fillStyle = G.PAL[c]; X.fillRect(b.x + Math.round(x) * S, b.y + Math.round(y) * S, Math.ceil(S), Math.ceil(S)); } else G.rect(b.x + Math.round(x), b.y + Math.round(y), 1, 1, c); };
    X.save();
    for (let j = 1; j <= 5; j++) { const kk = Math.max(0, k - j * 0.06); if (kk === k) continue; X.globalAlpha = 0.8 - j * 0.14; const a = ang(kk); for (let r = L - 4; r <= L + 1; r++) dot(px + Math.cos(a) * r, py + Math.sin(a) * r, C.CR); }   // the slash, fading behind the blade
    X.globalAlpha = 1; const a = ang(k), cx = Math.cos(a), cy = Math.sin(a);
    for (let i = 0; i <= L; i++) dot(px + cx * i - cy, py + cy * i + cx, C.IN);                                       // a dark edge along one side, so the steel shows on sand
    for (let i = 0; i <= L; i++) dot(px + cx * i, py + cy * i, i < 2 ? C.PW : C.CR);                                 // hilt, then bright steel
    dot(px + cx * 2 - cy, py + cy * 2 + cx, C.IN); dot(px + cx * 2 + cy, py + cy * 2 - cx, C.IN);                    // the guard
    X.restore();
  }
  /* ONE DRAWING OF WHAT SOMEONE HOLDS (Tom, 2026-12-07, 21:59 call: "in the host view, I'm not holding a piece of bamboo. But in the
     player view with the console, the character is holding bamboo"; "I don't understand why it can't just be the same"; "do a
     sweep to make sure that these two views can match up ... using industry standard methods"). The standard way: one record of
     how a person looks (G.survivorLook below: facing, the side a thing is held on, what is in the hands, a swing, crouched, the
     pack, the boat), sent with where they stand, and ONE function that draws from it. This screen draws its own player with it,
     the others on this screen with it (cast.js), and the host's map with it (crew.js), so the three cannot differ.
     heldPose: where the thing sits on the body, in the body's own dots (no smoothing: this screen slides its own player's). */
  function heldPose(look) {
    const id = look.hand, d = look.dir || 'down', top = G.survivorHoldTop ? G.survivorHoldTop(look.style) : 1, by = top + 6, R = (look.side || 'right') === 'right';
    if (BLADE[id]) return d === 'left' ? { x: -2, y: by - 1 } : d === 'right' ? { x: 10, y: by - 1 } : d === 'up' ? { x: 9, y: by } : { x: -1, y: by };   // THE RIGHT HAND (rightHand)
    const st = holdStyle();
    if (st === 'steady') return d === 'left' ? { x: 1, y: by } : d === 'right' ? { x: 7, y: by } : d === 'up' ? { x: 8, y: by } : { x: 5, y: by + 1 };
    if (st === 'hand') return d === 'left' ? { x: -2, y: by - 1 } : d === 'right' ? { x: 10, y: by - 1 } : d === 'up' ? { x: R ? 8 : 0, y: by } : { x: R ? 9 : -1, y: by };
    if (st === 'float') { const bob = Math.floor(Date.now() / 267) & 1; return d === 'left' ? { x: -5, y: by - 3 - bob } : d === 'right' ? { x: 13, y: by - 3 - bob } : { x: R ? 12 : -4, y: by - 3 - bob }; }
    return { x: 4, y: top - 7 };
  }
  /* draw what look holds. b: the body's top left on the screen; out: { ctx, s } for another screen (none: this one); at: where it
     sits on the body when the caller works that out itself (this screen's own player, which slides it when he turns) */
  function drawHeld(look, b, out, at) {
    const id = look.hand, icon = id && G.itemIcon(id); if (!icon) return;
    const X = out ? out.ctx : G.ctx, S = out ? out.s : 1, o = at || heldPose(look), ox = o.x, oy = o.y, d = look.dir || 'down', st = look.style;
    const img = (c, x, y) => { if (out) X.drawImage(c, b.x + x * S, b.y + y * S, c.width * S, c.height * S); else X.drawImage(c, b.x + x, b.y + y); };
    const sw = look.sw == null ? -1 : look.sw, flip = BLADE[id] ? (d === 'left' || d === 'down') : (d === 'left' || (d !== 'right' && look.side === 'left'));   // a blade leans out from the right hand: left facing left, and facing us (his right hand is on our left)
    if (BLADE[id] && sw >= 0 && sw < SWING_N) { swing(b, sw, look.swingDir || d, out);
      /* FACING AWAY, THE BLADE IS ON HIS FAR SIDE (Tom, 2026-12-04: "the sword, when you're facing away, you can see the sword
         swinging through the person ... it should be on the front of them. You shouldn't be able to see it through them"):
         his body is drawn again over the swing, so only what shows past him is seen. */
      if ((look.swingDir || d) === 'up') img(G.sprite(st, 'up', 0), 0, 0); return; }
    if (BLADE[id] && d === 'left') img(behindLeft(id, ox, oy, st), ox, oy);   // facing left, the right hand is on his far side: the body hides part of the blade
    else if (d === 'up' && holdStyle() !== 'up') img(behind(id, ox, oy, st), ox, oy);   // walking away: his body hides all but its edge
    else if (flip) { X.save(); X.translate(b.x + (ox + 8) * S, b.y + oy * S); X.scale(-1, 1); X.drawImage(icon, 0, 0, icon.width * S, icon.height * S); X.restore(); }
    else img(icon, ox, oy);
  }
  /* THE RECORD OF HOW SOMEONE LOOKS, as their game sends it (tellCrew) and as the other screens keep it. swing: when the last swing
     began (the clock), so another screen can play it from the same moment. */
  let swingWall = 0;
  G.survivorPose = () => { const f = F(), P = G.player, a = G.survivorActs ? G.survivorActs() : {}; return { hand: hand() || null, side: holdSide, swing: swingWall, swingDir, crouch: !!(G.survivorCrouching && G.survivorCrouching()), pack: !f.packAt, boat: !!f.boat, dir: P ? P.dir : 'down', kick: a.kick || 0, hit: a.hit || 0 }; };
  G.survivorBlade = id => !!BLADE[id];
  /* the same drawing for anyone else: who is { style, dir, side, hand, swing, swingDir }; b and out as drawHeld */
  G.survivorDrawHeld = (who, b, out) => { if (!who || !who.hand || !G.itemIcon) return; const sw = who.swing ? Math.floor((Date.now() - who.swing) / (1000 / 60)) : -1; drawHeld(Object.assign({}, who, { sw }), b, out); };
  G.overlays.push(function drawHands() {
    if (!G.player || !G.cam || G.state.scene !== 'world') return;
    if (G.player.dir === 'left' || G.player.dir === 'right') holdSide = G.player.dir;   // remembered even with nothing in his hands
    const id = hand(), P = G.player;
    if (id && lifted()) {                                        // the thing, in his hand (HOW A THING IS HELD)
      /* STEADY (Tom, 2026-12-02: "walking with an item is super jumpy, item shoots around a bit, jittery"): where it sits is kept
         relative to his body, so walking never shakes it; and when he turns, it slides to its new place over a few frames
         instead of jumping (a thumb wobbling on the stick no longer flicks it from side to side). */
      const o = heldPose({ hand: id, dir: P.dir, side: holdSide, style: P.style }), b = bodyAt(), want = [o.x, o.y];   // the one pose (heldPose), slid to
      if (!heldAt || heldAt.id !== id) heldAt = { id, x: want[0], y: want[1] };
      const step = (a, z) => a === z ? a : a < z ? Math.min(z, a + 2) : Math.max(z, a - 2);
      heldAt.x = step(heldAt.x, want[0]); heldAt.y = step(heldAt.y, want[1]);
      drawHeld({ hand: id, dir: P.dir, side: holdSide, style: P.style, sw: G.tick - swingAt, swingDir }, b, null, { x: heldAt.x, y: heldAt.y });
    } else if (id) {                                             // just caught: it goes up from the hands in front to over the head
      const k = Math.min(1, (G.tick - lifting.t0) / LIFT), a = atHand(), b = overHead();
      G.ctx.drawImage(G.itemIcon(id), Math.round(a.x + (b.x - a.x) * k), Math.round(a.y + (b.y - a.y) * k));
    }
  });
  /* THE HOLDING DEMO (Tom, 2026-12-03: "could you build me a demo so I can test it out without having to set up a whole scenario
     of grabbing an item?"). survivor.html?demo=hold: once you are on the island you are set down on open sand holding a
     coconut. Walk and turn. Tap the strip at the top (or press Tab) to switch how it is held; it puts a coconut back in empty hands too. */
  const DEMO = (() => { try { return /[?&]demo=hold\b/.test(location.search); } catch (e) { return false; } })();
  if (DEMO) {
    const STY = [['steady', 'STEADY (NEW)'], ['hand', 'LEGO SIDE (NOW)'], ['up', 'OVERHEAD'], ['float', 'VEGGIETALES']];
    let ready = false;
    const next = () => { const i = STY.findIndex(q => q[0] === G.SURVIVOR_HOLD); G.SURVIVOR_HOLD = STY[(i + 1) % STY.length][0]; heldAt = null; if (!F().hand && !flying) F().hand = 'coconut'; G.audio.sfx('select'); };   // and if the hands are empty, a coconut again
    G.SURVIVOR_HOLD = 'steady';
    /* straight in: the demo presses A for you through the title screen and the opening, so the link lands you on the sand */
    const skip = setInterval(() => { const sc = G.state && G.state.scene;
      if (sc === 'world' && !G.dlg && !G.busy) { clearInterval(skip); return; }
      if (G.input && G.input.press) { G.input.press('demo', 'a'); setTimeout(() => G.input.release('demo'), 60); } }, 180);
    G.overlays.push(function holdDemo() {
      if (!G.player || G.state.scene !== 'world') return;
      if (!ready && !G.busy && !G.dlg && G.map && G.map.world) {
        ready = true; const m = G.map, P = G.player, PL = 'sgpeqyG';
        outer: for (let r = 1; r < 50; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; let ok = true;
          for (let j = -3; j <= 3 && ok; j++) for (let i = -3; i <= 3 && ok; i++) if (!m.t[y + j] || !PL.includes(m.t[y + j][x + i])) ok = false;
          if (ok && !G.npcs.some(n => n.map === G.mapId && Math.abs(n.tx - x) < 5 && Math.abs(n.ty - y) < 5)) { P.tx = x; P.ty = y; P.moving = false; break outer; } }
        F().hand = 'coconut'; F().handSeen = Object.assign(F().handSeen || {}, { coconut: 1 }); lifting = null;
      }
      const name = (STY.find(q => q[0] === G.SURVIVOR_HOLD) || STY[0])[1];
      G.rect(0, 0, 160, 11, C.IN); G.textCenter(name + ' - TAP HERE', 2, C.AM, 1);
    });
    addEventListener('pointerdown', e => { if (e.target !== G.cv) return; const r = G.cv.getBoundingClientRect(); if ((e.clientY - r.top) * G.H / r.height < 14) { e.stopPropagation(); next(); } }, true);
    addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Shift') { e.preventDefault(); next(); } });
  }
  G.survivorHands = { hand, lifted, style: holdStyle, flying: () => flying, toHand, stow, setDown: setDownHand, grab: grabAhead, magnet: grabNear, doIt: handDo, line: handLine, MAGNET };

  /* what lies on a table shows on it, piled (Tom, 2026-12-04: "the icons can all overlap each other") */
  G.overlays.unshift(function drawTableTops() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || packView || tableView) return;
    crew.things.forEach(c => { if (c.kind !== 'table' || !c.spots || !c.spots.length) return;
      const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return; const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      c.spots.slice(0, 6).forEach((id, i) => { const ic = G.itemIcon(id); if (ic) G.ctx.drawImage(ic, at.x + 1 + (i % 3) * 3 + (i > 2 ? 1 : 0), at.y - 1 + (i > 2 ? 3 : 0)); }); });
  });
  /* every site shows what it needs: a bar for each resource, tagged with its picture, filling as it goes in */
  /* THE MINI MAP (Tom, 2026-12-06: "The mini map on the console view doesn't show ... It's very needed"). There was none: only the
     full SET MAP behind the backpack's MORE. Now a small square in the bottom left corner shows the ground around you from
     above: land and sea, a dot a chart square (six tiles), about 200 tiles across. You are the blinking dot in the middle.
     Your tribe's camp is a dot in its colour; when it is off the square, the dot sits on the edge towards it, so it always
     points the way home. (The size, the corner and the camp pointer are Claude's choices.) */
  /* THE MAP IN THE BACKPACK (Tom, 2026-12-06 and 2026-12-07, by voice). Of the mini map: "it seems like it's overpowered"; "suppress the
     mini map because I like it, but let's just get it out of there for now". So the mini map is switched off (MINI.on), not taken out.
     THE MAP IS A FIXED VIEW, LIT BY FIRE (7 December; it replaces the 6 December map that filled in where you walked and slid about):
       "I want to switch to a fixed view for the map. Almost like a glorified mini map that opens up the full screen. Showing a maybe
       double zoomed out view of where you are." Every tile is drawn at half size, so the sheet shows about two screens each way.
       "instead of automatically revealing where you've been it will only show where your torch was"; "one screen per torch". A fire
       shows the ground a screen wide round it (LIGHT.r tiles from it); the rest of the sheet is blank paper.
       "The campfire will be also a beacon to reveal." "A cold campfire also goes dark on the map, similar to torches."
       A lit trail torch does the same, planted or held lit in your own hand ("keeps the map lit around you").
       You are "a small red dot that doesn't blink". "a nice, cute little white border on it", "and a crease line", "a bit of a zigzag
       pattern to show it's an accordion". No sliding ("sliding the map might come later, depending on if the view looks a little
       rough"). A or B puts it away. */
  const MAPW = { x: 4, y: 4, w: 152, h: 136, t: 8, fold: 38 }, LIGHT = { r: 8 };   // the sheet on the screen; t: screen dots to a tile (half size); r: tiles a fire or a lit trail torch lights each way. 8 (Tom, 2026-12-07: "I want the fifteen one": about 15 torches light a camp's working area; the camp fire "should match the torches"). It was 5, "one screen per torch"
  G.SURVIVOR_LIGHT = LIGHT;
  let mapView = null;
  function mapLights() {                                          // every fire that lights the map now: [x, y] on the world
    const out = [], now = Date.now();
    (crew.things || []).forEach(c => { if (c.map !== 'world') return; if (c.kind === 'firepit' && lvlAt(c, now) > 0) out.push([c.x, c.y, 'fire']); });
    ground().forEach(g => { if (g.map === 'world' && g.item === 'ttorch_l') out.push([g.x, g.y, 'torch']); });      // a lit trail torch, planted
    if (F().hand === 'ttorch_l' && G.islandPlace) { const at = G.islandPlace(); if (at.out) out.push([at.x, at.y, 'hand']); }   // and the one burning in your own hand
    return out;
  }
  const mapLit = (L, x, y) => L.some(q => (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) <= (LIGHT.r + 0.5) * (LIGHT.r + 0.5));
  async function openMap() {
    mapView = { t: G.tick }; G.input.clear(); G.audio.sfx('select');
    try { while (true) { await G.frame(); const b = G.input.pop(); if (b === 'b' || b === 'start' || b === 'a') break; } }
    finally { mapView = null; G.input.clear(); G.audio.sfx('select'); }
  }
  G.survivorMap = { open: openMap, view: () => mapView, win: MAPW, light: LIGHT, lights: mapLights, lit: (x, y) => mapLit(mapLights(), x, y), at: () => { const at = G.islandPlace(); return [at.x, at.y]; } };
  G.overlays.push(function drawMap() {
    if (!mapView || !G.ISLAND_SET || !G.islandGround) return; const W = MAPW, T = W.t, at = G.islandPlace(), cols = W.w / T, rows = W.h / T, x0 = at.x - (cols >> 1), y0 = at.y - (rows >> 1), L = mapLights();
    G.rect(0, 0, 160, 144, C.PW);
    /* the sheet: a white border whose top and bottom edges zigzag a dot, panel by panel, like a map folded as an accordion and opened out */
    G.rect(1, 1, 158, 142, C.CR);
    for (let x = 1; x < 159; x++) { const u = (x - W.x + W.fold * 8) % (W.fold * 2), z = u < W.fold ? 0 : 1; G.rect(x, z ? 0 : 1, 1, 1, z ? C.CR : C.PW); G.rect(x, z ? 142 : 143, 1, 1, z ? C.PW : C.CR); }
    G.rect(W.x, W.y, W.w, W.h, C.LV);                                                                            // blank paper (not the butter of the border's old sheet: sand is that colour)
    G.ctx.imageSmoothingEnabled = false;
    if (at.out) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x0 + c, wy = y0 + r; if (!mapLit(L, wx, wy)) continue;
      const pic = G.tiles && G.tiles[G.islandGround(wx, wy)]; if (pic) G.ctx.drawImage(pic, 0, 0, 16, 16, W.x + c * T, W.y + r * T, T, T); else G.rect(W.x + c * T, W.y + r * T, T, T, C.MT); }
    L.forEach(q => { if (q[2] === 'hand') return; const c = q[0] - x0, r = q[1] - y0; if (c < 0 || r < 0 || c >= cols || r >= rows) return; const x = W.x + c * T, y = W.y + r * T;   // the fire itself: a flame (a torch in your own hand is where the red dot is)
      G.rect(x + 2, y + 3, 4, 4, C.IN); G.rect(x + 3, y + 1, 2, 2, C.IN); G.rect(x + 3, y + 4, 2, 2, C.AM); G.rect(x + 3, y + 2, 2, 2, C.RB); G.rect(x + 3, y + 5, 2, 1, C.BT); });
    for (let x = W.x + W.fold, n = 0; x < W.x + W.w; x += W.fold, n++) for (let y = W.y; y < W.y + W.h; y += 3) G.rect(x, y, 1, 1, n % 2 ? C.CR : C.PW);   // the creases: dotted, so the map under them stays clear
    const dx = W.x + (cols >> 1) * T + 3, dy = W.y + (rows >> 1) * T + 3;                                       // you: a small red dot, steady, in the middle
    G.rect(dx - 1, dy - 1, 4, 4, C.IN); G.rect(dx, dy, 2, 2, C.RB);
  });
  const MINI = { n: 33, x: 3, y: 144 - 33 - 3, on: false };                 // bottom left (Tom, 2026-12-06: "Mini map lower left in my mind")
  G.overlays.unshift(function drawMini() {
    if (!MINI.on) return;
    if (G.state.scene !== 'world' || !G.S || G.dlg || !G.cam || !G.islandSeaPic || !G.ISLAND_SET) return;
    const pic = G.islandSeaPic(), at = G.islandPlace(), K = G.ISLAND_SET.k || 6, n = MINI.n, h = n >> 1, cx = Math.floor(at.x / K), cy = Math.floor(at.y / K), x0 = MINI.x, y0 = MINI.y;
    G.rect(x0 - 1, y0 - 1, n + 2, n + 2, C.IN); G.rect(x0, y0, n, n, C.SA);
    const sx = Math.max(0, cx - h), sy = Math.max(0, cy - h), ex = Math.min(pic.width, cx + h + 1), ey = Math.min(pic.height, cy + h + 1);
    if (ex > sx && ey > sy) G.ctx.drawImage(pic, sx, sy, ex - sx, ey - sy, x0 + (sx - (cx - h)), y0 + (sy - (cy - h)), ex - sx, ey - sy);
    const S = crew.season, me = S && Array.isArray(S.cast) && S.cast.find(c => c.name === meName()), tr = me && S.tribes && S.tribes[me.tribe], camp = tr && G.islandBeach && G.islandBeach(tr.camp);
    if (camp) { const dx = Math.max(-h, Math.min(h, Math.floor(camp.x / K) - cx)), dy = Math.max(-h, Math.min(h, Math.floor(camp.y / K) - cy)); G.rect(x0 + h + dx - 1, y0 + h + dy - 1, 3, 3, C.IN); G.rect(x0 + h + dx, y0 + h + dy, 1, 1, tr.color); G.rect(x0 + h + dx - 1, y0 + h + dy, 3, 1, tr.color); G.rect(x0 + h + dx, y0 + h + dy - 1, 1, 3, tr.color); }
    const on = (G.tick >> 4) & 1; G.rect(x0 + h - 1, y0 + h - 1, 3, 3, on ? C.IN : C.CR); G.rect(x0 + h, y0 + h, 1, 1, on ? C.CR : C.RB);
  });
  /* A TURNED ROCK LOOKS TURNED (Tom, 2026-12-06: "When a rock is turned over, it needs to turn over"; later the same day: "when you
     flip it, now it's like an upside down half dome with a flat top and a rounded bottom"). For the rest of the day a rock that
     was turned lies on its round back, flat damp underside up, so a tribe can see which rocks round camp were checked (Tom: "it
     would help with exploration for around your camp if you already see flipped rocks"). It rights itself the next day. The
     stone is story_art.js's own (G.survivorRockArt), drawn over the tile's ground. */
  G.overlays.unshift(function drawTurned() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map) return; const R = rocks(), day = today();
    Object.keys(R).forEach(k => { if (R[k] !== day) return; const q = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: q[0], y: q[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const dark = G.map.t[r[2]] && G.map.t[r[2]][r[1]] === 'rk', gt = G.tiles && G.tiles[dark ? 'p' : 's'];
      if (gt) G.ctx.drawImage(gt, at.x, at.y); else G.rect(at.x, at.y, 16, 16, dark ? C.PE : C.BT);            // the bare ground, over the upright stone
      G.survivorRockArt((x, y, w, h, c) => G.rect(at.x + x, at.y + y, w, h, c), dark, true); });
  });
  /* A CUT PALM SHOWS IT (FRONDS, above): a living palm short of fronds is drawn over its tile with the pairs it has lost gone, so a
     tribe can see at a glance which palms have fronds to give and which is on its last. */
  G.overlays.unshift(function drawStands() {                      // a cut stand shows it: fewer canes, then stumps
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorBambooArt) return; const bm = stands(), now = Date.now();
    Object.keys(bm).forEach(k => { if (!(bm[k] && bm[k][0] > 0)) return; const left = canesLeft(standNow(k, now)), n = Math.ceil(left * 3 / BAMBOO.each); if (n >= 3) return;
      const c = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: c[0], y: c[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; if (!(G.map.t[r[2]] && G.map.t[r[2]][r[1]] === 'm')) return;
      if (G.tiles && G.tiles.g) G.ctx.drawImage(G.tiles.g, at.x, at.y);
      G.survivorBambooArt({ px: (x, y, col) => G.rect(at.x + x, at.y + y, 1, 1, col), rect: (x, y, w, h, col) => G.rect(at.x + x, at.y + y, w, h, col) }, n); });
  });
  /* THE TOP HALF OF EVERY BAMBOO STAND (Tom, 2026-12-07: taller bamboo): drawn over the tile above the stand, after the people, so
     someone just behind a stand is partly hidden by it. Cut canes are gone from the top too. */
  let mTiles = null;
  G.overlays.unshift(function drawBambooTops() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorBambooTopPic || packView || (G.isIso && G.isIso())) return;
    if (!mTiles || mTiles.t !== G.map.t) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 'm') l.push([x, y]); }); mTiles = { t: G.map.t, l }; }
    const bm = stands(), now = Date.now();
    mTiles.l.forEach(([x, y]) => { const at = G.at(x, y - 1); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const w = ISLAND.where(G.mapId, x, y), k = w.x + ',' + w.y, left = bm[k] && bm[k][0] > 0 ? canesLeft(standNow(k, now)) : BAMBOO.each, n = Math.ceil(left * 3 / BAMBOO.each);
      if (n) G.ctx.drawImage(G.survivorBambooTopPic(n), Math.round(at.x), Math.round(at.y)); });
  });
  /* THE STONES SHOW ON THEIR PATCH, while there is one to take */
  let zTiles = null;
  G.overlays.unshift(function drawStones() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorStonesArt || packView) return;
    if (!zTiles || zTiles.t !== G.map.t || zTiles.id !== G.mapId) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const t = String(row[x]).split('+')[0]; if (t === 'z' || t === 'zg') { const w = ISLAND.where(G.mapId, x, y); l.push([x, y, w.x + ',' + w.y, t === 'z']); } } }); zTiles = { t: G.map.t, id: G.mapId, l }; }
    const now = Date.now();
    zTiles.l.forEach(([x, y, k, beach]) => { const at = G.at(x, y); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; if (stoneLeft(k, beach, now) < 1) return;
      G.survivorStonesArt({ px: (i, j, col) => G.rect(at.x + i, at.y + j, 1, 1, col), rect: (i, j, w, h, col) => G.rect(at.x + i, at.y + j, w, h, col) }); });
  });
  /* STICKS SHOW AT A FIREWOOD TREE'S FOOT, while it has any */
  let tTiles = null;
  G.overlays.unshift(function drawSticks() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorSticksArt || !G.islandWood || packView) return;
    if (!tTiles || tTiles.t !== G.map.t || tTiles.id !== G.mapId) { const l = []; G.map.t.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === 't' || row[x] === 'D') { const w = ISLAND.where(G.mapId, x, y); if (w.map === 'world' && G.islandWood(w.x, w.y)) l.push([x, y, 'world:' + w.x + ',' + w.y]); } }); tTiles = { t: G.map.t, id: G.mapId, l }; }
    const now = Date.now();
    tTiles.l.forEach(([x, y, k]) => { const at = G.at(x, y); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return; const n = FIRE.perTree - stickNow(k, now)[0]; if (n < 1) return;
      G.survivorSticksArt({ px: (i, j, col) => G.rect(at.x + i, at.y + j, 1, 1, col), rect: (i, j, w, h, col) => G.rect(at.x + i, at.y + j, w, h, col) }, n); });
  });
  G.overlays.unshift(function drawFronds() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || !G.survivorPalmArt) return; const pm = palms(), now = Date.now();
    Object.keys(pm).forEach(k => { const q0 = pm[k]; if (!q0 || q0[4] || !(q0[2] > 0)) return; const q = palmNow(k, now), left = frondsLeft(q); if (left >= FROND.each) return;
      const c = k.split(',').map(Number), r = ISLAND.rooms({ map: 'world', x: c[0], y: c[1] }).find(m => m[0] === G.mapId); if (!r) return;
      const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const t = G.map.t[r[2]] && G.map.t[r[2]][r[1]], gt = G.tiles && G.tiles[t === 'Pg' ? 'g' : 's']; if (t !== 'P' && t !== 'Pg') return;
      if (gt) G.ctx.drawImage(gt, at.x, at.y);
      G.survivorPalmArt({ px: (x, y, col) => G.rect(at.x + x, at.y + y, 1, 1, col), rect: (x, y, w, h, col) => G.rect(at.x + x, at.y + y, w, h, col) }, left); });
  });
  G.overlays.unshift(function drawSites() {
    if (G.state.scene !== 'world' || !G.S || !G.cam || !G.map || packView || tableView) return;
    crew.things.forEach(c => { if (c.kind !== 'site') return;
      const r = ISLAND.rooms(c).find(q => q[0] === G.mapId); if (!r) return; const at = G.at(r[1], r[2]); if (at.x < -16 || at.x > 160 || at.y < -16 || at.y > 144) return;
      const n = needOf(c), g = gotOf(c), ks = Object.keys(n);
      /* inside the marked-out square: a row for each resource, its picture then its bar. One row sits in the middle, two fill
         the square, a third stands on top. */
      ks.forEach((k, i) => { const y = ks.length === 1 ? at.y + 4 : at.y + 8 - (ks.length - 1 - i) * 8, ic = G.itemIcon(k), w = 6, fill = Math.round(w * Math.min(1, (g[k] || 0) / n[k]));
        G.rect(at.x, y, 16, 8, C.CR); if (ic) G.ctx.drawImage(ic, at.x, y); G.rect(at.x + 8, y + 2, w + 2, 4, C.IN); G.rect(at.x + 9, y + 3, w, 2, C.PW); if (fill) G.rect(at.x + 9, y + 3, fill, 2, C.EM); }); });
  });
  /* the marker in the hand: a faded picture of the thing in a hollow outline, green where it can go and red where it cannot */
  G.overlays.push(function drawPlacing() {
    const q = placing; if (!q || G.state.scene !== 'world') return; const at = G.at(q.x, q.y), col = q.ok ? C.EM : C.RB, pic = G.ISLAND_ART[q.id];
    if (pic) { if (!drawPlacing.art) drawPlacing.art = {}; let cv = drawPlacing.art[q.id]; if (!cv) { const t = G.makeCanvas(16, 16); pic(t.p); cv = drawPlacing.art[q.id] = t.c; } G.ctx.globalAlpha = 0.45; G.ctx.drawImage(cv, at.x, at.y); G.ctx.globalAlpha = 1; }
    const on = (q.t >> 3) & 1, o = on ? 0 : 1;                  // the outline breathes in and out by a dot
    G.rect(at.x - o, at.y - o, 16 + 2 * o, 1, col); G.rect(at.x - o, at.y + 15 + o, 16 + 2 * o, 1, col); G.rect(at.x - o, at.y - o, 1, 16 + 2 * o, col); G.rect(at.x + 15 + o, at.y - o, 1, 16 + 2 * o, col);
    if (!q.ok) { for (let k = 3; k < 13; k++) { G.rect(at.x + k, at.y + k, 1, 1, col); G.rect(at.x + 15 - k, at.y + k, 1, 1, col); } }      // and a cross where it cannot go
    const P = G.player, me = G.at(P.tx, P.ty); G.rect(0, 132, 160, 12, C.IN); G.text(BUILDS[q.id].name.slice(0, 13), 3, 134, C.CR); G.text(q.ok ? 'A SET' : 'NO ROOM', 100, 134, q.ok ? C.EM : C.RB);
  });
  G.overlays.push(function drawTable() {
    const q = tableView; if (!q) return; const f = F(), c = q.c, blink = (G.tick >> 4) & 1, cap = BUILDS.table.spots;
    const icon = (id, x, y) => { G.ctx.imageSmoothingEnabled = false; const ic = G.itemIcon(id); if (ic) G.ctx.drawImage(ic, x, y, ic.width * 2, ic.height * 2); };
    G.rect(0, 0, 160, 144, C.AM); for (let i = 0; i < 9; i++) G.rect(0, 16 + i * 10, 160, 1, C.WN);                                    // the bamboo top of the table
    G.rect(0, 0, 160, 14, C.IN); G.text('TABLE  ' + c.spots.length + ' OF ' + cap, 5, 3, C.CR);
    G.rect(PV.gx - 3, PV.gy - 2, PV.cw * TV.cols + 4, PV.ch * TV.rows + 4, C.IN);
    for (let i = 0; i < cap; i++) { const k = i % TV.cols, r = Math.floor(i / TV.cols), x = PV.gx + k * PV.cw, y = PV.gy + r * PV.ch, on = q.at === 'grid' && q.r === r && q.k === k, id = c.spots[i];
      G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? C.AM : C.CR) : C.WN); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, on ? C.CR : C.PE); if (id) icon(id, x + 7, y + 4); }
    { const x = PV.sx, y = PV.gy, on = q.at === 'hand'; G.rect(x, y, 22, 25, on ? (blink ? C.AM : C.CR) : C.IN); G.rect(x + 1, y + 1, 20, 23, C.CR); if (f.hand) icon(f.hand, x + 3, y + 2); G.text('HAND', x - 3, y + 27, C.IN); }
    G.rect(0, 104, 160, 40, C.CR); G.rect(0, 104, 160, 1, C.IN);
    let name = '', act = ''; const nm = id => WORD[id] || (G.items[id] || {}).name || 'THING';
    if (q.at === 'hand') { name = f.hand ? 'IN HAND: ' + (BOXES[f.hand] ? BOXES[f.hand].name : nm(f.hand)) : 'EMPTY HANDS'; act = f.hand && !BOXES[f.hand] && !NEEDS_BOX[f.hand] && c.spots.length < cap ? 'A PUT ON TABLE' : ''; }
    else { const id = c.spots[q.r * TV.cols + q.k]; name = id ? nm(id) : 'EMPTY SPOT'; act = id ? 'A TAKE' : ''; }
    G.text(name.slice(0, 25), 5, 108, C.IN); if (act) G.text(act, 5, 135, C.RB); G.text('B CLOSE', 113, 135, C.PW);
  });
})();

/* ---------------- HOLD TO WALK (Tom, 2026-12-01) ----------------
   "press and hold around the character ... and he just follows the direction as i move around him. no circle or
   indicator. just the functionality."
   Press and hold anywhere on the game screen: the hero walks toward your finger, eight ways, and turns as you slide it
   round him. Close to him he walks, far from him he runs, right on him he stands still. Lift to stop. A quick tap
   still runs him to the spot, as before. Nothing is drawn.
   Story-side only: it uses the engine's own doors (G.input.press / release, G.pickTile, G.goTo). The engine's tap
   listener is on the same canvas, so this one listens a step earlier and hands a tap back by calling G.goTo itself. */
(function () {
  'use strict';
  const G = window.G, cv = G.cv, DIRS = ['up', 'down', 'left', 'right'];
  const HOLD_MS = 170, SLIP = 5, STILL = 9, RUN = 50;          // ms before a press is a hold; dots of slide that make it one at once; dead middle; how far out is a run
  let hold = null;
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  const free = () => !!(G.cam && !G.cam.iso && !G.pointerGrab && !G.busy && !G.dlg && !G.listUI && G.state && G.state.scene === 'world' && G.player);
  function let_go() { DIRS.forEach(k => G.input.release('f:' + k)); G.input.release('f:run'); }
  function steer() {
    const P = G.player, px = P.tx * 16 + P.mx * Math.round(P.prog) - G.cam.x + 8, py = P.ty * 16 + P.my * Math.round(P.prog) - G.cam.y + 8;
    const dx = hold.x - px, dy = hold.y - py, d = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy), want = {};
    if (d >= STILL) { if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1; }
    DIRS.forEach(k => { if (want[k]) G.input.press('f:' + k, k); else G.input.release('f:' + k); });
    if (d > RUN) G.input.press('f:run', 'b'); else G.input.release('f:run');        // far from him: run (the same as holding B)
  }
  addEventListener('pointerdown', e => {
    if (e.target !== cv || e.shiftKey || e.altKey || !free()) return;                // SHIFT+click still teleports (the engine's testing aid)
    e.stopPropagation();
    const [x, y] = spot(e); hold = { id: e.pointerId, x, y, x0: x, y0: y, t: Date.now(), on: false };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  }, true);
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const [x, y] = spot(e); hold.x = x; hold.y = y;
    if (!hold.on && Math.hypot(x - hold.x0, y - hold.y0) > SLIP) hold.on = true;
  }, true);
  const end = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold; let_go(); hold = null;
    if (!h.on && e.type === 'pointerup' && free()) {                                // a quick tap: run there, as before
      const at = G.pickTile(h.x0, h.y0);
      if (G.challengeOn) straight(at.x, at.y); else G.goTo(at.x, at.y);
    }
  };
  /* IN A CHALLENGE the game must not solve the island for the player (DESIGN.md, a standing rule). A tap then walks
     him straight at the spot and he stops at the first thing in his way. No route is found. */
  let line = null;
  function straight(tx, ty) { line = { tx, ty, map: G.mapId, t: 0 }; if (G.run) G.run = null; }
  function walkLine() {
    const P = G.player, dx = line.tx - P.tx - (P.moving ? P.mx : 0), dy = line.ty - P.ty - (P.moving ? P.my : 0), ax = Math.abs(dx), ay = Math.abs(dy), want = {};   // counted from the tile he is stepping onto, so he does not take one step too many
    if ((!dx && !dy) || line.map !== G.mapId || ++line.t > 900) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; }
    const here = P.tx * 4096 + P.ty;                                                // stood on the same tile for ten frames: something is in the way, so stop
    if (!P.moving) { if (line.at === here && ++line.stuck > 10) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); return; } if (line.at !== here) { line.at = here; line.stuck = 0; } }
    if (ax > ay * 0.41) want[dx < 0 ? 'left' : 'right'] = 1; if (ay > ax * 0.41) want[dy < 0 ? 'up' : 'down'] = 1;
    DIRS.forEach(k => { if (want[k]) G.input.press('l:' + k, k); else G.input.release('l:' + k); });
  }
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  /* THE BACKPACK VIEW COVERS THE GAME (Tom, 2026-12-04: "the sword was visible on the character thru the backpack view"). It was
     drawn before the held thing, the fires and the belly marks, so they showed through it. It is drawn after them now. */
  { const i = G.overlays.findIndex(f => f.name === 'drawPack'); if (i >= 0) G.overlays.push(G.overlays.splice(i, 1)[0]); }
  G.overlays.push(function holdToWalk() {                       // draws nothing: it turns the hero toward the finger every frame, since he moves under it
    if (line && (hold || !free())) { line = null; DIRS.forEach(k => G.input.release('l:' + k)); }
    if (line) walkLine();
    if (!hold) return;
    if (!free()) { let_go(); hold.on = false; hold.t = Infinity; return; }           // a talk or a scene started: stop, and do not start again on this press
    if (!hold.on && Date.now() - hold.t > HOLD_MS) { hold.on = true; if (G.run) G.run = null; }
    if (hold.on) steer();
  });
})();
