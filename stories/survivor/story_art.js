/* story_art.js - STORY (Survivor test island). The pictures: map tiles and item icons.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const L = G.LIB, base = L.base;                                          // the shared library of forms (src/tile_library.js)
  const sand = L.sand;
  const grass = L.grass;
  /* A MASS OF LEAVES, drawn the way the art guide says (ART.md). lobes are [x, y, radius], back ones first.
     Every lobe: an ink outline, a body of mid green, shade low on its right (the light is at the top left),
     and one pale cluster of three dots high on its left. No lone dots. */
  function mass(p, lobes, c) {
    c = c || {}; const mid = c.mid == null ? EM : c.mid, dark = c.dark == null ? TL : c.dark, light = c.light == null ? MT : c.light;
    lobes.forEach(([x, y, r]) => p.disc(x, y, r + 1, IN));
    lobes.forEach(([x, y, r]) => {
      p.disc(x, y, r, dark); p.disc(x - 1, y - 1, r - 1, mid);
      const k = Math.ceil(r / 2); p.rect(x - k, y - k, 2, 1, light); p.px(x - k, y - k + 1, light);
    });
  }
  const heart = (p, x, y, c) => { p.px(x, y, c); p.px(x + 2, y, c); p.rect(x, y + 1, 3, 1, c); p.px(x + 1, y + 2, c); };   // a heart-shaped leaf, point down
  /* vau, the beach hibiscus: a low wide shrub whose branches hang down, with big heart-shaped leaves */
  function bush(p) { mass(p, [[8, 7, 4], [4, 10, 3], [11, 10, 3], [8, 11, 3]]); heart(p, 6, 4, MT); heart(p, 9, 8, MT); }

  TP['s'] = sand;
  TP['g'] = grass;
  TP['p'] = L.path;                                                      // worn path
  TP['#'] = p => { base(p, TL);                                                                                                                      // thick jungle: crowns of different sizes packed together, seen from above. It repeats with no seam
    [[3, 4, 3], [11, 3, 4], [5, 12, 4], [13, 11, 2], [14, 15, 2]].forEach(([cx, cy, r]) => [-16, 0, 16].forEach(dx => [-16, 0, 16].forEach(dy => {
      const x = cx + dx, y = cy + dy; p.disc(x + 1, y + 1, r, IN); p.disc(x, y, r, EM); p.rect(x - r + 1, y - r + 1, 2, 1, MT); if (r > 2) p.px(x - r + 1, y - r + 2, MT); }))); };
  TP['t'] = p => { grass(p); p.rect(5, 9, 6, 7, IN); p.rect(6, 9, 4, 7, PE); p.rect(9, 9, 1, 7, WN); p.rect(7, 11, 1, 2, WN); p.rect(8, 14, 1, 1, WN); p.rect(6, 10, 1, 2, BT); p.px(4, 15, IN); p.px(11, 15, IN);   // a dakua: a thick pale trunk with patchy bark, a broad crown
    mass(p, [[8, 4, 3], [4, 6, 3], [11, 6, 3]]); };
  TP['b'] = p => { grass(p); bush(p); };                                                                                                              // a bush
  TP['B'] = p => { grass(p); bush(p); p.px(11, 3, BT); p.px(10, 4, BT); p.px(12, 4, BT); p.px(11, 5, BT); p.px(11, 4, RB); };                          // the bush that is not like the others: one yellow flower with a red heart
  TP['o'] = p => { base(p, PE); p.disc(0, 4, 4, EM); p.disc(0, 12, 4, EM); p.disc(15, 4, 4, EM); p.disc(15, 12, 4, EM); p.px(7, 6, AM); p.px(9, 11, AM); };   // a gap pushed through the bushes
  TP['O'] = p => { grass(p); p.rect(5, 8, 6, 8, IN); p.rect(6, 8, 4, 8, WN); p.rect(6, 8, 1, 8, AM); p.rect(8, 11, 1, 3, IN); p.px(4, 15, IN); p.px(11, 15, IN);   // the old tree: a thick trunk that forks, dark crowns
    p.rect(3, 6, 3, 3, IN); p.rect(4, 6, 2, 2, WN); p.rect(10, 6, 3, 3, IN); p.rect(10, 6, 2, 2, WN);
    mass(p, [[8, 3, 2], [11, 4, 3], [4, 4, 3]], { mid: TL, dark: TL, light: EM }); p.rect(10, 5, 2, 1, EM); p.rect(3, 5, 2, 1, EM); };
  /* A BAMBOO STAND SHOWS WHAT IS LEFT (Tom, 2026-12-07: a stand holds six canes and grows them back). n: 3 is the whole clump, 2 has
     lost a cane, 1 has one left standing, 0 is cut down to stumps. data.js draws a cut stand over its tile with this. */
  /* BAMBOO STANDS TALL (Tom, 2026-12-07, 21:59 call: "drawing it taller is a great idea. Let's go for that"; to stand out from the
     grass). A stand is now two tiles high: bambooArt is its foot, on its own tile; bambooTop is its upper half, drawn over the
     tile above it (data.js, drawBambooTops, in the game; crew.js on the host's map). Straight canes with clear joints (a dark
     ring and a light node under it), and leaves at the top. */
  const cane = (p, x, y0, y1, nodes) => { p.rect(x, y0, 1, y1 - y0 + 1, EM); p.rect(x + 1, y0, 1, y1 - y0 + 1, TL);                                   // lit on the left, shaded on the right
    nodes.forEach(y => { if (y < y0 || y > y1) return; p.rect(x - 1, y, 4, 1, IN); p.px(x, y + 1, MT); }); };                                         // a joint: the ring sticks out a little, the node shines under it
  const caneStump = (p, x) => { p.rect(x, 12, 1, 4, EM); p.rect(x + 1, 12, 1, 4, TL); p.rect(x - 1, 12, 4, 1, IN); };
  const bambooArt = (p, n) => {                                                                                                                      // bitu, the island bamboo: the foot of the clump
    if (n >= 3) cane(p, 3, 0, 15, [3, 9]); else caneStump(p, 3);
    if (n >= 1) cane(p, 7, 0, 15, [1, 7, 13]); else caneStump(p, 7);
    if (n >= 2) cane(p, 11, 0, 15, [4, 10]); else caneStump(p, 11);
    if (n >= 1) { p.px(9, 5, EM); p.px(10, 6, EM); p.px(5, 11, EM); p.px(6, 12, TL); }                                                              // a leaf or two low down
    p.rect(2, 15, 12, 1, IN); };
  const bambooTop = (p, n) => {                                                                                                                      // the upper half, over the tile above
    const leaf = pts => pts.forEach(([x, y], i) => p.px(x, y, i === pts.length - 1 ? TL : EM));
    if (n >= 3) { cane(p, 3, 6, 15, [10]); p.px(2, 5, EM); p.px(1, 4, EM); p.px(1, 5, IN); leaf([[0, 3], [0, 4], [0, 6]]); leaf([[2, 7], [1, 8], [1, 9]]); }
    if (n >= 1) { cane(p, 7, 1, 15, [5, 11]); leaf([[6, 0], [5, 1], [4, 2]]); leaf([[9, 0], [10, 1], [11, 2]]); leaf([[9, 4], [10, 5], [10, 6]]); leaf([[6, 8], [5, 9], [5, 10]]); }
    if (n >= 2) { cane(p, 11, 6, 15, [10]); p.px(13, 5, EM); p.px(14, 4, EM); p.px(14, 5, IN); leaf([[15, 3], [15, 4], [15, 6]]); leaf([[13, 7], [14, 8], [14, 9]]); } };
  TP['m'] = p => { grass(p); bambooArt(p, 3); };
  G.survivorBambooTop = bambooTop;
  { const pics = []; G.survivorBambooTopPic = n => pics[n] || (pics[n] = (() => { const s = G.makeCanvas(16, 16); bambooTop(s.p, n); return s.c; })()); }   // the top as a picture: 3 whole, 2 and 1 cut down, 0 none
  G.survivorBambooArt = bambooArt;
  /* DRY STICKS AT A FIREWOOD TREE'S FOOT (2026-12-08): data.js draws them over the tile while the tree has any, so a tribe can see which
     trees to gather from and which are picked clean. Two sticks, then one. */
  G.survivorSticksArt = (p, n) => { if (n >= 1) { p.rect(2, 14, 5, 1, WN); p.px(6, 13, WN); p.px(2, 15, IN); } if (n >= 2) { p.rect(9, 15, 5, 1, WN); p.px(10, 14, WN); p.px(13, 14, IN); } };
  /* THE PALM SHOWS ITS FRONDS (Tom, 2026-12-03: "each one would be three. And every time you cut one, two go away"; 2026-12-06: one
     frond a cluster, three a palm). The crown is three pairs: the low pair, the high pair, the wide pair. n is how many fronds are
     left to cut: 3 is the whole crown, 2 has lost the low pair, 1 has only the wide pair. (With none it is a dead palm.) */
  const palmArt = (p, n) => { p.rect(5, 15, 7, 1, PE);                                                                                                  // a coconut palm: a leaning trunk, fronds arching out and drooping, nuts under the crown
    [[8, 5], [8, 6], [8, 7], [9, 8], [9, 9], [9, 10], [8, 11], [8, 12], [7, 13], [7, 14]].forEach(([x, y], i) => { p.rect(x, y, 2, 1, WN); p.px(x, y, AM); if (i % 3 === 2) p.px(x + 1, y, IN); });   // trunk, with ring marks
    const frond = (pts, tip) => { pts.forEach(([x, y], i) => { p.px(x, y, i < 2 ? MT : EM); p.px(x, y + 1, i === pts.length - 1 ? TL : EM); }); p.px(tip[0], tip[1], IN); };
    frond([[7, 3], [6, 2], [5, 2], [4, 2], [3, 3], [2, 4], [1, 5], [1, 6]], [1, 8]);                 // out to the left, drooping
    frond([[9, 3], [10, 2], [11, 2], [12, 2], [13, 3], [14, 4], [15, 5], [15, 6]], [15, 8]);         // out to the right, drooping
    if (n >= 2) { frond([[7, 2], [6, 1], [5, 0], [4, 0], [3, 0]], [2, 1]);                           // up and left
      frond([[9, 2], [10, 1], [11, 0], [12, 0], [13, 0]], [14, 1]); }                                // up and right
    if (n >= 3) { frond([[6, 4], [5, 5], [4, 6], [4, 7], [3, 8]], [3, 10]);                          // low on the left
      frond([[10, 4], [11, 5], [12, 6], [12, 7], [13, 8]], [13, 10]); }                              // low on the right
    if (n >= 2) { p.rect(8, 0, 1, 3, EM); p.px(8, 0, MT); } p.rect(7, 3, 3, 2, IN); p.px(8, 3, EM);  // the top frond, and the heart of the crown
    p.rect(6, 5, 2, 2, WN); p.px(6, 5, AM); p.rect(10, 5, 2, 2, WN); p.px(10, 5, AM); p.px(9, 6, IN); };
  const palmOn = ground => p => { ground(p); palmArt(p, 3); };
  G.survivorPalmArt = palmArt;                                                                      // data.js draws a cut palm over its tile with this
  /* a dead palm (Tom, 2026-12-02: a palm gives its last coconut and dies): the same leaning trunk, grey, with two brown fronds hanging and no nuts */
  const deadPalmOn = ground => p => { ground(p); p.rect(5, 15, 7, 1, PE);
    [[8, 5], [8, 6], [8, 7], [9, 8], [9, 9], [9, 10], [8, 11], [8, 12], [7, 13], [7, 14]].forEach(([x, y], i) => { p.rect(x, y, 2, 1, PW); p.px(x, y, LV); if (i % 3 === 2) p.px(x + 1, y, IN); });
    [[7, 4], [6, 5], [5, 6], [5, 7], [4, 8], [4, 9]].forEach(([x, y]) => { p.px(x, y, WN); p.px(x, y + 1, PE); });
    [[10, 4], [11, 5], [12, 6], [12, 7], [13, 8], [13, 9]].forEach(([x, y]) => { p.px(x, y, WN); p.px(x, y + 1, PE); });
    p.rect(7, 3, 3, 2, IN); p.px(8, 3, WN); p.px(8, 2, WN); };
  TP['Px'] = deadPalmOn(sand); TP['Pgx'] = deadPalmOn(grass);
  TP['P'] = palmOn(sand); TP['Pg'] = palmOn(grass);                 // the same plant standing on grass, for the back of a beach and inside a wood   // coconuts
  TP['e'] = p => { base(p, PE); [[4, 5], [11, 8], [2, 12], [13, 2]].forEach(([x, y]) => p.px(x, y, AM)); p.rect(7, 11, 2, 1, BT); };                   // wet sand at the water's edge
  /* THE SEA. From the shore out: foam, clear shallows, a teal lagoon with reef in it, a line of breakers, deep water.
     Every sea tile has two pictures (WAVE 0 and 1) and the game flips between them, so the water moves a little. */
  let WAVE = 0;
  const rip = (p, x, y, w, c) => p.rect((x + WAVE * 3) & 15, y, Math.min(w, 16 - ((x + WAVE * 3) & 15)), 1, c);   // a ripple: it slides along between the two pictures
  TP['w'] = p => { base(p, SK); rip(p, 2, 4, 5, CR); rip(p, 10, 10, 4, CR); rip(p, 7, 13, 2, CR); p.px(12, 3, TL); p.px(4, 9, TL); };                  // shallows: pale and clear, sand showing through
  const foam = (p, side) => {                                                                                                                         // shallows with foam along one side: where the water meets the sand
    TP['w'](p); const f = WAVE ? [2, 9] : [5, 12];
    if (side === 'n') { p.rect(0, 0, 16, 1, CR); f.forEach(x => p.rect(x, 1, 3, 1, CR)); }
    if (side === 's') { p.rect(0, 15, 16, 1, CR); f.forEach(x => p.rect(x, 14, 3, 1, CR)); }
    if (side === 'w') { p.rect(0, 0, 1, 16, CR); f.forEach(y => p.rect(1, y, 1, 3, CR)); }
    if (side === 'e') { p.rect(15, 0, 1, 16, CR); f.forEach(y => p.rect(14, y, 1, 3, CR)); }
  };
  TP['v'] = p => foam(p, 'n'); TP['vs'] = p => foam(p, 's'); TP['vw'] = p => foam(p, 'w'); TP['ve'] = p => foam(p, 'e');
  TP['L'] = p => { base(p, TL); rip(p, 1, 3, 4, SK); rip(p, 9, 8, 5, SK); rip(p, 4, 13, 3, SK); p.px(13, 2, SA); p.px(6, 6, SA); p.px(11, 12, SA); };  // the lagoon: teal, deeper than you can stand in
  /* CORAL (Tom, 2026-12-11, 23:58: "not look like purple pearls ... more like coral"; "Different types ... a blend mix"; 2026-12-12, 12:09:
     "maybe they can be like a little bit ... some pink and purple. And ... the background tile I think probably needs to be the same"; "I feel
     like the way that they were before was better, but just the shapes were not good"). A stand-in until the art push, on the same still
     water: the first colours (peach, rose, amber; Tom: "the original color of the coral was better ... And then the shapes are better now")
     in the new shapes: a staghorn with pale tips, a sea fan with the water showing through its mesh, and a small sprig. */
  TP['R'] = p => { base(p, TL); p.px(13, 1, SA); p.px(1, 2, SA); p.px(8, 15, SA);   // still water over the reef
    [[4, 14], [4, 13], [4, 12], [4, 11], [4, 10], [4, 9], [4, 8], [3, 11], [2, 10], [2, 9], [1, 8], [5, 10], [6, 9], [6, 8], [7, 7], [3, 8], [3, 7], [5, 7], [5, 6], [2, 7]].forEach(([x, y]) => p.px(x, y, PE));   // the staghorn
    [[1, 7], [2, 6], [3, 6], [5, 5], [7, 6], [4, 7]].forEach(([x, y]) => p.px(x, y, CR)); p.px(5, 13, RB); p.px(5, 12, RB); p.px(5, 11, RB);   // its pale tips, its shaded side
    for (let y = 2; y <= 8; y++) for (let x = 8; x <= 15; x++) { const d = Math.hypot(x - 11.5, y - 8.5); if (d <= 4.6 && y <= 8) p.px(x, y, (x + y) % 3 === 0 && d < 3.8 ? TL : RO); }   // the fan, the water through its mesh
    [[11, 9], [11, 10], [12, 9]].forEach(([x, y]) => p.px(x, y, RB));   // its foot
    [[12, 14], [12, 13], [11, 12], [13, 12], [11, 11], [14, 11]].forEach(([x, y]) => p.px(x, y, AM)); p.px(11, 11, BT); p.px(14, 11, BT); p.px(13, 13, WN);   // a sprig
  };   // reef: coral under the water
  TP['K'] = p => { base(p, SA); const y = WAVE ? 6 : 4; p.rect(1, y, 9, 1, CR); p.rect(3, y + 1, 10, 1, SK); p.rect(8, y + 7, 7, 1, CR); p.rect(6, y + 8, 8, 1, SK); p.px(0, y + 1, CR); p.px(15, y + 7, SK); };   // breakers: the swell folding over the outer reef
  TP['W'] = p => { base(p, SA); rip(p, 3, 5, 4, SK); rip(p, 10, 11, 4, SK); p.px(1, 13, TL); p.px(13, 2, TL); p.px(7, 8, TL); };                       // deep sea
  /* A ROCK IS A HALF DOME (Tom, 2026-12-06: "I don't really like the rocks that are like two gray pearls ... make the rocks like a
     half dome sort of structure. very rock like. And when you flip it, now it's like an upside down half dome with a flat top
     and a rounded bottom"). One stone a tile: flat on the ground, round on top. Turned over it lies on its round back and shows
     its flat damp underside. R(x, y, w, h, colour) draws in the tile's own 16 dots, so the tile and the turned-over drawing
     (data.js, drawTurned) are the same stone. dark: the volcanic rock of the bare ground. */
  G.survivorRockArt = function (R, dark, turned) {
    const HW = [6, 6, 6, 6, 5, 5, 4, 4, 3], n = HW.length, base = 13, top = 5;      // half its width, row by row, from the flat side to the crown
    const row = k => turned ? top + k : base - k, span = k => [8 - HW[k], HW[k] * 2];
    const mid = dark ? WN : LV, lite = dark ? PE : CR, shade = dark ? IN : PW, under = dark ? AY : WN, fleck = dark ? PE : BT;
    for (let k = 0; k < n; k++) { const [x, w] = span(k); R(x - 1, row(k), w + 2, 1, IN); }                      // the outline
    R(8 - HW[n - 1], turned ? row(n - 1) + 1 : row(n - 1) - 1, HW[n - 1] * 2, 1, IN); R(8 - HW[0], turned ? top - 1 : base + 1, HW[0] * 2, 1, IN);
    for (let k = 0; k < n; k++) { const [x, w] = span(k); R(x, row(k), w, 1, mid); }
    if (!turned) {
      for (let k = 0; k < 4; k++) { const [x, w] = span(k); R(x + w - 2 - (k < 2 ? 1 : 0), row(k), 2 + (k < 2 ? 1 : 0), 1, shade); }   // shade low on the right: the light is at the top left
      R(5, 7, 3, 1, lite); R(4, 8, 2, 1, lite); R(4, 9, 1, 1, lite);                                           // the lit shoulder
      R(9, 8, 1, 2, shade); R(8, 10, 1, 1, shade);                                                               // a crack
    } else {
      R(2, top, 12, 2, under); R(4, top, 2, 1, fleck); R(9, top + 1, 2, 1, fleck); R(12, top, 1, 1, fleck);    // the flat underside, damp and dark
      R(2, top + 2, 12, 1, IN);                                                                                  // its edge
      for (let k = 3; k < n; k++) { const [x, w] = span(k); R(x + w - 2, row(k), 2, 1, shade); }               // the round back it rests on
      R(4, top + 4, 2, 1, lite);
    }
  };
  TP['r'] = p => { sand(p); G.survivorRockArt((x, y, w, h, c) => p.rect(x, y, w, h, c), false, false); };   // a rock on the sand
  /* HUTS. One hut covers 3 tiles by 2. What each kind is made of is said once, here: the iso view builds the hut from it
     (src/engine_draw.js, BUILDINGS) and hut() below paints the same hut as seen from the front for the top-down view. */
  G.SURVIVOR_HUTS = {
    shelter: { h: 17, side: 'bamboo', top: 'dryfronds', over: 3, rise: 13, fringe: 3, door: true, whole: true },                 // the tribe's shelter: bamboo walls, a roof of whole palm fronds gone yellow in the sun
    bure:    { h: 19, side: 'woven', top: 'straw', over: 3, rise: 16, base: 3, fringe: 2, pole: true, door: true, whole: true }   // a village house (a bure): woven reed walls on a stone footing, a steep roof of dried thatch
  };
  /* the hut from the front and a little above, 48 x 32: a steep roof with four slopes that overhangs the walls, leaf tips hanging
     ragged over the eaves, the wall in shadow under them. part 0-5 says which of the six tiles to paint. */
  function hut(p, S, part, ground) {
    ground(p);
    const M = G.MATERIALS, SH = G.SHADE, roof = M[S.top], wall = M[S.side], ox = (part % 3) * 16, oy = Math.floor(part / 3) * 16;
    const px = (x, y, c) => p.px(x - ox, y - oy, c);
    const inside = (x, y, poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
    const fill = (poly, color) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++) if (inside(x + 0.5, y + 0.5, poly)) px(x, y, color(x, y)); };
    const line = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let k = 0; k <= n; k++) px(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c); };
    const bot = S.base ? 28 : 30;
    for (let y = 20; y < bot; y++) for (let x = 4; x <= 43; x++) { let c = wall(x - 4, y - 20, 10); if (y < 23) c = SH[c]; px(x, y, (x === 4 || x === 43) ? IN : c); }   // the wall, dark under the eaves
    if (S.base) for (let y = 28; y < 30; y++) for (let x = 3; x <= 44; x++) px(x, y, M.stone(x, y - 28 + 1));                                                         // the stone footing
    for (let x = 3; x <= 44; x++) px(x, 30, IN);
    for (let y = 24; y < 30; y++) for (let x = 20; x <= 27; x++) px(x, y, (x === 20 || x === 27 || y === 24) ? WN : IN);                                              // the doorway
    const rW = [13, 2], rE = [34, 2], sw = [0, 18], se = [47, 18], nw = [3, 7], ne = [44, 7], tone = SH[roof(1, 1)];
    fill([nw, sw, rW], (x, y) => roof(y, 4 - x)); fill([[0, 19], [48, 19], [35, 2], [13, 2]], (x, y) => roof(x, y - 14)); fill([[48, 19], [45, 7], [35, 2]], (x, y) => SH[roof(y, x - 43)]);
    line(rW, sw, tone); line(rE, se, SH[tone]);                                                                                                                       // the hips
    line(nw, rW, IN); line([13, 1], [34, 1], IN); line(rE, ne, IN); line(nw, sw, IN); line(ne, se, IN); line([14, 2], [33, 2], (S.top === 'fronds' || S.top === 'thatch') ? MT : CR);          // the outline, and the ridge catching the light
    for (let x = 0; x < 48; x++) {                                                                                                                                    // the eaves: leaf tips of uneven length, dark underneath
      const n = S.fringe ? Math.floor(G.noiseAt(Math.floor(x / 2), 3, 11) * (S.fringe + 1)) : 0;
      for (let k = 0; k < n; k++) px(x, 19 + k, roof(x, k)); px(x, 19 + n, IN);
    }
    if (S.pole) { px(9, 1, IN); p.rect(10 - ox, 1 - oy, 3, 1, WN); p.rect(35 - ox, 1 - oy, 3, 1, WN); px(38, 1, IN); p.rect(10 - ox, 2 - oy, 3, 1, IN); p.rect(35 - ox, 2 - oy, 3, 1, IN); }   // the ridge pole, out past the thatch
  }
  G.SURVIVOR_HUT_PAINT = hut;                                                                                                                                        // the style sheet page paints trial huts with it
  for (let k = 0; k < 6; k++) { TP['H' + k] = p => hut(p, G.SURVIVOR_HUTS.shelter, k, sand); TP['Hb' + k] = p => hut(p, G.SURVIVOR_HUTS.bure, k, TP['p']); }
  TP['H'] = TP['H4'];                                                                                                                                                 // a hut tile on its own (not used by the maps)
  TP['f'] = p => { TP['p'](p); p.disc(8, 10, 6, IN); p.disc(8, 10, 5, LV); p.disc(8, 10, 3, IN); p.rect(6, 5, 4, 6, RB); p.rect(7, 3, 2, 6, AM); p.px(7, 7, BT); p.px(8, 6, BT); };   // the fire
  TP['M'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(3, 2, 10, 7, IN); p.rect(4, 3, 8, 5, AM); p.rect(6, 5, 4, 2, IN); p.rect(13, 2, 2, 3, RB); };   // tree mail
  TP['F'] = p => { sand(p); p.rect(4, 1, 1, 15, IN); p.rect(5, 1, 9, 7, IN); p.rect(5, 2, 8, 5, RB); p.rect(7, 3, 4, 3, BT); };                          // the tribe flag
  /* out on the big island (world.js) */
  TP['q'] = p => { base(p, MT); [[1, 3], [9, 6], [5, 12], [12, 13]].forEach(([x, y]) => p.rect(x, y, 3, 1, TL)); [[4, 2], [13, 4], [2, 9], [10, 10], [7, 14]].forEach(([x, y]) => { p.rect(x, y, 1, 3, EM); p.px(x + 1, y + 1, EM); }); p.rect(6, 7, 2, 1, SK); };   // marsh: wet ground, reeds, a glint of water
  TP['y'] = p => { grass(p); [[1, 5, 6], [8, 2, 5], [5, 11, 7], [11, 13, 4]].forEach(([x, y, w]) => p.rect(x, y, w, 1, EM)); [[3, 3, RO], [11, 4, AY], [6, 9, RO], [13, 11, RO], [2, 13, AY]].forEach(([x, y, c]) => { p.rect(x, y, 2, 2, c); p.px(x, y, CR); }); };   // beach morning glory: runners over the ground, pink and purple trumpets
  /* the island's own plants (all native to Fiji; the list and where it was checked is in DESIGN.md) */
  TP['D'] = p => { TP['w'](p);                                                                                                                       // mangrove (dogo, tiri): a low wide crown on arching roots that stand in the shallows
    [[5, 10, 14], [8, 10, 15], [10, 10, 14]].forEach(([x, y0, y1]) => p.rect(x, y0, 1, y1 - y0 + 1, WN));                                            // roots straight down
    [[3, 10], [2, 11], [1, 12], [1, 13], [12, 10], [13, 11], [14, 12], [14, 13], [6, 12], [7, 13], [11, 12]].forEach(([x, y]) => p.px(x, y, WN));    // and roots arching out
    [[1, 14], [5, 15], [14, 14], [10, 15]].forEach(([x, y]) => p.rect(x, y, 1, 1, TL)); p.rect(2, 15, 2, 1, CR); p.rect(12, 15, 2, 1, CR);           // their reflections, and a ripple
    mass(p, [[8, 4, 3], [4, 6, 3], [11, 6, 3]]); };
  const pandanusOn = ground => p => { ground(p); p.rect(7, 8, 2, 6, WN); p.px(6, 13, WN); p.px(5, 14, WN); p.px(9, 13, WN); p.px(10, 14, WN); p.rect(7, 14, 1, 2, WN);            // pandanus (vadra, the screw pine): stilt roots, a crown of sword leaves, an orange fruit
    [[8, 1, 1, 7], [2, 4, 6, 1], [9, 4, 6, 1], [3, 1, 1, 1], [4, 2, 1, 1], [5, 3, 2, 1], [12, 1, 1, 1], [11, 2, 1, 1], [9, 3, 2, 1], [3, 7, 1, 1], [4, 6, 1, 1], [5, 5, 2, 1], [12, 7, 1, 1], [11, 6, 1, 1], [9, 5, 2, 1]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    p.px(8, 1, IN); p.px(2, 4, IN); p.px(14, 4, IN); p.px(3, 1, IN); p.px(12, 1, IN); p.rect(9, 8, 2, 2, AM); p.px(9, 8, BT); };
  /* BEACH HIBISCUS (vau, Hibiscus tiliaceus; 2026-12-09): the tree the Pacific makes its cordage from. Low and spreading, a crooked grey
     trunk that forks near the ground, a wide crown of round heart-shaped leaves, and yellow flowers with a dark eye. */
  const vauOn = ground => p => { ground(p); p.rect(7, 9, 2, 6, WN); p.px(6, 14, WN); p.px(9, 14, WN); p.px(8, 9, PW); p.px(8, 11, PW); p.rect(5, 8, 2, 1, WN); p.rect(9, 7, 2, 1, WN); p.px(4, 7, WN); p.px(11, 6, WN);
    [[1, 5, 14, 3], [2, 3, 12, 2], [4, 2, 8, 1], [3, 8, 3, 1], [10, 8, 3, 1]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    [[2, 6], [6, 3], [11, 5], [8, 6], [4, 4], [12, 7]].forEach(([x, y]) => heart(p, x, y, TL)); [[3, 3], [9, 2], [13, 5], [6, 5]].forEach(([x, y]) => p.px(x, y, MT));
    [[5, 6], [10, 3], [12, 4]].forEach(([x, y]) => { p.rect(x, y, 2, 2, BT); p.px(x, y + 1, RB); }); p.px(1, 6, IN); p.px(14, 6, IN); p.px(4, 2, IN); p.px(11, 2, IN); };
  TP['Y'] = vauOn(sand); TP['Yg'] = vauOn(grass);
  /* WHERE LOOSE STONES LIE (2026-12-09): a scuffed, pebbly patch, on the sand or in the grass. The stones themselves are drawn over it
     while there are any to take (G.survivorStonesArt: data.js and the host's map), so a picked-clean patch shows only its pebbles. */
  const stonyOn = (ground, c) => p => { ground(p); [[3, 11], [6, 13], [10, 12], [12, 10], [8, 9], [5, 9]].forEach(([x, y], i) => p.px(x, y, i % 2 ? c : PW)); p.rect(4, 12, 2, 1, c); p.rect(10, 13, 2, 1, c); };
  TP['z'] = stonyOn(sand, PE); TP['zg'] = stonyOn(grass, TL);
  G.survivorStonesArt = p => { p.rect(3, 8, 6, 5, IN); p.rect(4, 7, 4, 7, IN); p.rect(4, 8, 4, 5, PW); p.rect(4, 8, 3, 1, LV); p.px(4, 9, LV); p.rect(9, 10, 5, 4, IN); p.rect(10, 9, 3, 6, IN); p.rect(10, 10, 3, 4, PW); p.rect(10, 10, 2, 1, LV); p.rect(6, 12, 4, 3, IN); p.rect(7, 12, 2, 2, LV); };
  TP['V'] = pandanusOn(sand); TP['Vg'] = pandanusOn(grass);                 // the same plant standing on grass, for the back of a beach and inside a wood
  TP['A'] = p => { grass(p); p.rect(7, 7, 1, 9, WN); p.rect(8, 7, 1, 9, IN); p.px(6, 15, IN);                                                            // tree fern (balabala): a slim dark trunk, pale scales at the crown, long fronds arching out like an umbrella
    const frond = pts => pts.forEach(([x, y], i) => { p.px(x, y, i < 3 ? MT : EM); p.px(x, y + 1, i < 3 ? EM : TL); if (i % 2 && i > 2) p.px(x, y + 2, EM); });   // lit along the top, shaded and lacy underneath
    frond([[7, 4], [7, 3], [6, 2], [5, 1], [4, 0], [3, 0], [2, 1]]); frond([[8, 4], [8, 3], [9, 2], [10, 1], [11, 0], [12, 0], [13, 1]]);
    frond([[6, 5], [5, 4], [4, 3], [3, 3], [2, 3], [1, 4], [0, 5], [0, 6]]); frond([[9, 5], [10, 4], [11, 3], [12, 3], [13, 3], [14, 4], [15, 5], [15, 6]]);
    frond([[6, 6], [5, 6], [4, 6], [3, 7], [2, 8], [1, 9]]); frond([[9, 6], [10, 6], [11, 6], [12, 7], [13, 8], [14, 9]]); p.rect(7, 6, 2, 1, BT); };
  /* added for the cleaned chart (2026-12-01): the dry west and the highlands need their own look */
  TP['G'] = p => { grass(p);                                                                                                                         // gasau, the tall reed of the dry grassland: clumps of thin blades with pale plumes. Open ground: you walk through it
    [[2, 9, 5], [3, 8, 6], [5, 10, 4], [10, 3, 5], [11, 2, 6], [13, 4, 4], [7, 14, 2], [8, 13, 3], [14, 12, 4], [15, 13, 3], [0, 13, 3]].forEach(([x, y, n], i) => { p.rect(x, y, 1, n, i % 3 === 1 ? TL : EM); });
    [[3, 6], [11, 0], [8, 11], [14, 10]].forEach(([x, y]) => { p.rect(x, y, 1, 2, BT); p.px(x + 1, y + 1, BT); p.px(x - 1, y + 1, AM); }); };                // the plumes, bent over by the wind
  TP['Gr'] = p => { TP['p'](p);                                                                                                                      // the same reed on bare rock ground, its tufts standing on the rock itself (Tom, 2026-12-12: at Tavua's north tip the shrubs "are very dotted and blocky. Maybe they need to be like green shrubs with the background of the actual ground")
    [[2, 9, 5], [3, 8, 6], [5, 10, 4], [10, 3, 5], [11, 2, 6], [13, 4, 4]].forEach(([x, y, n], i) => { p.rect(x, y, 1, n, i % 3 === 1 ? TL : EM); });
    [[3, 6], [11, 0]].forEach(([x, y]) => { p.rect(x, y, 1, 2, BT); p.px(x + 1, y + 1, BT); p.px(x - 1, y + 1, AM); }); };
  /* ---- the dry islands' own plants (2026-12-01, from SET_RESEARCH.md section 16). Drawn to be told apart at a glance. ---- */
  const casuarinaOn = ground => p => { ground(p);                                                                                                                          // nokonoko, the casuarina: the tree of burnt, broken country. A thin straight trunk, an open crown you can see through, grey-green needles that hang like hair
    p.rect(8, 4, 1, 12, WN); p.px(7, 15, IN); p.px(9, 15, IN); p.px(8, 15, IN);
    [[8, 0], [7, 1], [9, 2], [6, 3], [10, 3], [5, 5], [11, 5], [7, 5], [9, 6], [4, 7], [12, 7], [6, 8], [10, 9], [5, 10], [11, 10], [7, 11], [9, 12]].forEach(([x, y]) => { p.px(x, y, TL); p.px(x, y + 1, TL); p.px(x, y + 2, (x + y) & 1 ? EM : TL); });
    [[6, 4], [10, 4], [4, 8], [12, 8], [5, 11], [11, 11]].forEach(([x, y]) => p.px(x, y + 2, IN)); };                                                 // the hanging tips
  TP['N'] = casuarinaOn(grass); TP['Ns'] = casuarinaOn(sand);        // Ns: the same tree on the sand of a beach (2026-12-08: where a camp's spare palms and screw pines stood)
  TP['Tv'] = p => { grass(p); p.rect(8, 10, 1, 6, IN); p.px(7, 15, IN); p.px(9, 15, IN);                                                               // vao: the small glossy tree that fills the worn forest floor. A thin dark stem, a tight round crown, pale flowers
    mass(p, [[8, 7, 3], [6, 9, 2], [10, 9, 2]], { mid: EM, dark: IN, light: MT }); p.px(7, 6, CR); p.px(10, 8, CR); p.px(6, 9, CR); };
  TP['Tb'] = p => { grass(p); p.rect(7, 8, 2, 8, PE); p.rect(8, 8, 1, 8, WN); p.px(6, 15, IN); p.px(9, 15, IN);                                         // a dry-forest tree that drops its leaves in the dry months: pale trunk, bare forked limbs, a few yellowing leaves left
    [[7, 7], [6, 6], [5, 5], [4, 4], [3, 3], [9, 7], [10, 6], [11, 5], [12, 4], [13, 3], [8, 6], [8, 5], [8, 4], [8, 3], [7, 2], [9, 2], [5, 3], [11, 3], [4, 6], [12, 6]].forEach(([x, y]) => p.px(x, y, WN));
    [[3, 2], [13, 2], [7, 1], [9, 1], [5, 2], [11, 2], [3, 6], [13, 6], [6, 4], [10, 4]].forEach(([x, y], i) => { p.px(x, y, i % 3 ? AM : EM); p.px(x + (i & 1 ? 1 : -1), y + 1, i % 2 ? EM : AM); }); };
  TP['Tl'] = p => { grass(p);                                                                                                                         // vaivai, the leucaena thicket that has taken much of the old forest: many thin stems, feathery pale leaves, brown pods
    [[4, 8], [7, 6], [10, 7], [12, 9]].forEach(([x, y]) => { p.rect(x, y, 1, 16 - y, WN); });
    [[3, 6], [5, 5], [4, 3], [6, 3], [8, 4], [7, 2], [9, 2], [10, 5], [11, 4], [12, 6], [13, 7], [2, 8], [6, 7], [9, 8], [11, 10], [5, 10]].forEach(([x, y], i) => { p.rect(x, y, 2, 1, i % 3 ? MT : EM); p.px(x + (i & 1), y + 1, EM); });
    p.rect(8, 9, 1, 2, WN); p.rect(13, 10, 1, 2, WN); p.rect(3, 10, 1, 2, WN); };
  TP['rk'] = p => { TP['p'](p); G.survivorRockArt((x, y, w, h, c) => p.rect(x, y, w, h, c), true, false); p.px(2, 3, IN); p.px(14, 2, IN); };   // volcanic rock on bare ground: dark, not the pale beach boulder
  TP['C'] = p => { base(p, LV);                                                                                                                      // a crag: bare rock of the highlands, seen from the front and a little above. A lit top, a face in two tones with a few cracks. It joins its neighbours with no seam
    p.rect(0, 0, 16, 5, CR); [[0, 3, 4], [6, 4, 5], [13, 3, 3]].forEach(([x, y, w]) => p.rect(x, y, w, 2, LV));                                       // the top catches the light; its front edge is broken, not ruled
    [[2, 1, 3], [10, 2, 2]].forEach(([x, y, w]) => p.rect(x, y, w, 1, LV));
    [[0, 9, 4, 6], [4, 12, 3, 3], [9, 7, 5, 4], [11, 11, 5, 4]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, PW));                                     // shade low and to the right of each lump
    [[4, 6], [5, 7], [5, 8], [6, 9], [14, 6], [14, 7], [8, 12], [8, 13]].forEach(([x, y]) => p.px(x, y, IN));                                         // cracks
    p.rect(0, 15, 16, 1, IN); };
  TP['X'] = p => { TP['p'](p); p.rect(4, 13, 9, 2, AM); p.rect(5, 1, 6, 13, IN); p.rect(6, 2, 4, 11, LV); p.rect(6, 2, 1, 11, CR); p.rect(7, 4, 2, 1, PW); p.rect(7, 7, 2, 2, PW); p.px(8, 11, PW); };   // the standing stone
  TP['S'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(2, 2, 12, 7, IN); p.rect(3, 3, 10, 5, BT); p.rect(4, 5, 6, 1, WN); p.rect(10, 4, 1, 3, WN); p.px(11, 5, WN); };   // a signpost: an arrow
  /* ================= THE TRIBAL COUNCIL SET (tribal_set.js lays it out) =================
     Drawn the way Tom's sketches go (2026-12-03, "basic drawings of some shapes to get your structural juices flowing"):
     each piece one plain shape with an ink outline, its detail in lines laid over it (a grid, slats, hatching). Firelight
     colours on worn ground; woven screens of reed; dark wood; stone round the fire. */
  const qFloor = p => { base(p, PE); [[2, 3], [11, 2], [6, 9], [13, 12], [3, 13], [9, 6]].forEach(([x, y], i) => p.px(x, y, i % 2 ? WN : BT)); };   // trodden ground inside the ring
  const qPlank = p => { base(p, WN); for (let x = 0; x < 16; x += 4) p.rect(x, 0, 1, 16, IN); p.rect(1, 3, 2, 1, AM); p.rect(9, 11, 2, 1, AM); p.px(6, 7, AM); };   // boardwalk: planks laid across the way
  TP['Qd'] = qFloor;
  TP['Qg'] = qPlank;                                                                                    // the gates: the boardwalk runs on through them
  /* THE WALL: woven reed screens that join their neighbours, so the ring is one unbroken line (Tom, 2026-12-04: "the walls are
     kind of like gappy ... smooth variation in them to be a little nicer and less jagged toothy"). m says which sides join:
     1 north, 2 east, 4 south, 8 west. A run east-west shows its woven face; a run north-south shows its top, a narrower band;
     where the wall turns, ends or carries a torch, a post stands. */
  const wall = (p, m, torch) => {
    qFloor(p);
    const H = (a, b) => { p.rect(a, 1, b - a, 13, IN); p.rect(a, 2, b - a, 10, AM); for (let y = 4; y < 12; y += 3) p.rect(a, y, b - a, 1, WN); for (let x = a + ((6 - a % 4) % 4); x < b; x += 4) p.rect(x, 2, 1, 10, WN); p.rect(a, 2, b - a, 1, BT); p.rect(a, 12, b - a, 2, IN); };
    const V = (a, b) => { p.rect(3, a, 10, b - a, IN); p.rect(4, a, 8, b - a, AM); for (let x = 6; x < 12; x += 3) p.rect(x, a, 1, b - a, WN); for (let y = a + ((6 - a % 4) % 4); y < b; y += 4) p.rect(4, y, 8, 1, WN); p.rect(4, a, 1, b - a, BT); p.rect(11, a, 1, b - a, IN); };
    /* where the ring steps round its curve the piece runs on a slant from one side to the next, so the stair of squares reads
       as one smooth line (Tom: "that doesn't mean that the blocks can't have like smooth variation in them") */
    const D = { 3: (x, y) => x - y, 6: (x, y) => 30 - x - y, 12: (x, y) => y - x, 9: (x, y) => x + y }[m];
    if (D) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = D(x, y); if (d < 2 || d > 13) continue; p.px(x, y, d === 2 || d >= 12 ? IN : d === 3 ? BT : (d % 3 === 0 || (x + y * 3) % 8 === 0) ? WN : AM); } }
    else { if (!m) H(0, 16); if (m & 1) V(0, 9); if (m & 4) V(7, 16); if (m & 8) H(0, 9); if (m & 2) H(7, 16); }
    if (torch || (!D && m !== 10 && m !== 5)) { p.rect(5, 2, 6, 12, IN); p.rect(6, 3, 4, 10, WN); p.rect(6, 3, 1, 10, AM); p.rect(5, 1, 6, 2, IN); p.rect(6, 1, 4, 1, BT); }   // the post
    if (torch) { p.rect(7, 0, 3, 3, IN); p.px(8, 0, AM); }                                              // the torch head (its flame is drawn alive over it: data.js)
  };
  for (let m = 0; m < 16; m++) { TP['Qw' + m] = p => wall(p, m, false); TP['Qt' + m] = p => wall(p, m, true); }
  /* THE BOARDWALK: planks laid across the way, a rope rail down each side, a lamp post every few steps */
  const qPlankV = p => { base(p, WN); for (let y = 0; y < 16; y += 4) p.rect(0, y, 16, 1, IN); p.rect(3, 1, 1, 2, AM); p.rect(11, 9, 1, 2, AM); p.px(7, 6, AM); };
  const rail = (p, side, lamp) => {                                                                     // side: n s w e
    const h = side === 'n' || side === 's', at = side === 'n' || side === 'w' ? 1 : 13;
    if (h) { p.rect(0, at, 16, 2, IN); p.rect(0, at, 16, 1, BT); [0, 8].forEach(x => { p.rect(x + 3, at - 1, 2, 4, IN); p.px(x + 3, at - 1, AM); }); }
    else { p.rect(at, 0, 2, 16, IN); p.rect(at, 0, 1, 16, BT); [0, 8].forEach(y => { p.rect(at - 1, y + 3, 4, 2, IN); p.px(at - 1, y + 3, AM); }); }
    if (lamp) { const x = h ? 7 : at - 1, y = h ? at - 1 : 6; p.rect(x, y, 4, 5, IN); p.rect(x + 1, y + 1, 2, 3, AM); p.px(x + 1, y + 1, BT); p.px(x + 2, y + 2, RB); }
  };
  [['Qe', qPlank, 'n', 's'], ['Qy', qPlankV, 'w', 'e']].forEach(([id, plank, a, b]) => {
    TP[id] = plank; [[1, a], [2, b]].forEach(([k, side]) => { TP[id + k] = p => { plank(p); rail(p, side, false); }; TP[id + k + 'l'] = p => { plank(p); rail(p, side, true); }; });
  });
  /* WHAT STANDS ROUND IT */
  TP['Qc'] = p => { qFloor(p); p.rect(4, 0, 8, 15, IN); p.rect(5, 1, 6, 13, WN); p.rect(5, 1, 1, 13, AM);                // a carved post: a face cut in dark wood
    p.rect(5, 1, 6, 1, BT); p.rect(6, 4, 1, 2, BT); p.rect(9, 4, 1, 2, BT); p.rect(7, 7, 2, 2, IN); p.rect(6, 10, 4, 1, BT); p.rect(6, 12, 4, 1, IN); p.rect(3, 14, 10, 2, IN); p.rect(4, 14, 8, 1, LV); };
  TP['Qo'] = p => { qFloor(p); p.rect(7, 9, 2, 6, IN); p.rect(5, 14, 6, 2, IN); p.rect(2, 5, 12, 5, IN); p.rect(3, 6, 10, 3, LV); p.rect(3, 6, 10, 1, CR); p.rect(4, 5, 8, 1, WN); p.rect(6, 3, 4, 2, RB); p.rect(7, 2, 2, 2, AM); };   // a fire bowl on a stand (its flame is drawn alive over it: data.js)
  TP['Qn'] = p => { grass(p);                                                                           // a red ti plant, the planting round a Fijian meeting place: a fan of long leaves
    [[8, 14, 0, -1, 9], [8, 14, -1, -1, 6], [8, 14, 1, -1, 6], [7, 13, -1, 0, 4], [9, 13, 1, 0, 4]].forEach(([x, y, dx, dy, n], k) => { for (let i = 0; i < n; i++) { const X = x + dx * i, Y = y + dy * i - (dy ? 0 : Math.floor(i / 2)); p.px(X, Y, k % 2 ? RB : IN); p.px(X + (dx ? 0 : 1), Y, RB); } });
    p.px(8, 15, IN); p.px(7, 15, IN); p.px(8, 5, AM); p.px(3, 9, AM); p.px(13, 9, AM); };
  /* the fire pit, 3 tiles by 3: a ring of stones, logs laid in a star, and the fire */
  const pit = (p, part) => {
    qFloor(p); const ox = (part % 3) * 16, oy = Math.floor(part / 3) * 16, px = (x, y, c) => { const a = x - ox, b = y - oy; if (a >= 0 && b >= 0 && a < 16 && b < 16) p.px(a, b, c); };
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const d = Math.hypot(x - 23.5, y - 23.5);
      if (d < 21 && d >= 17) px(x, y, d >= 20 ? IN : (Math.floor(Math.atan2(y - 23.5, x - 23.5) * 4) % 2 ? LV : PW));   // the stones
      else if (d < 17) px(x, y, d >= 16 ? IN : WN);                                                                       // the bed of ash and coal
    }
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; for (let r = 4; r < 15; r++) { const x = Math.round(23.5 + Math.cos(a) * r), y = Math.round(23.5 + Math.sin(a) * r); px(x, y, IN); px(x + 1, y, AM); } }   // logs
    [[24, 10, 6, RB], [24, 15, 5, AM], [24, 19, 3, BT]].forEach(([x, y, r, c]) => { for (let j = -r; j <= r * 2; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) <= r * (1 - Math.max(0, -j) / (r + 1)) && Math.abs(i) <= r - Math.max(0, j - r) / 2) px(x + i, y + j + 4, c); });   // the flames, tall in the middle
  };
  for (let k = 0; k < 9; k++) TP['Qf' + k] = p => pit(p, k);
  /* a stump to sit on, and behind it (on the side away from the fire) the holder a player's torch stands in */
  const stump = (p, face) => {
    qFloor(p); p.disc(8, 9, 6, IN); p.disc(8, 9, 5, WN); p.disc(8, 8, 5, AM); p.disc(8, 8, 3, PE); p.disc(8, 8, 1, AM); p.px(6, 6, BT); p.rect(4, 12, 1, 2, IN); p.rect(11, 12, 1, 2, IN);   // a log end: bark, rings
    /* where the torch goes: only a small dark socket in the ground behind the stump, no post (Tom, 2026-12-04: "can the torch
       stands be clearly marked and not be ugly and too big"). The torch itself is drawn alive when one is in it (data.js). */
    const at = { l: [14, 12], r: [0, 12], u: [7, 14], d: [7, 0] }[face]; p.rect(at[0], at[1], 2, 2, IN); p.px(at[0], at[1], WN);
  };
  ['u', 'd', 'l', 'r'].forEach(f => { TP['Qs' + f] = p => stump(p, f); });
  /* the jury's bench: one long plank on legs, the rows of them joining up */
  const bench = (p, face) => {
    qFloor(p); const tall = face === 'l' || face === 'r';
    if (!tall) { p.rect(0, 5, 16, 6, IN); p.rect(0, 6, 16, 3, AM); p.rect(0, 9, 16, 1, WN); for (let x = 3; x < 16; x += 6) p.rect(x, 6, 1, 3, WN); p.rect(2, 11, 2, 3, IN); p.rect(12, 11, 2, 3, IN); }
    else { p.rect(5, 0, 6, 16, IN); p.rect(6, 0, 3, 16, AM); p.rect(9, 0, 1, 16, WN); for (let y = 3; y < 16; y += 6) p.rect(6, y, 3, 1, WN); }
  };
  ['u', 'd', 'l', 'r'].forEach(f => { TP['Qj' + f] = p => bench(p, f); });
  TP['Qh'] = p => { qFloor(p); p.rect(2, 2, 12, 12, IN); p.rect(3, 3, 10, 10, AM); for (let k = 3; k < 13; k += 2) { p.rect(3, k, 10, 1, BT); } p.rect(3, 3, 1, 10, WN); p.rect(12, 3, 1, 10, WN); };   // the host's mat
  TP['Qp'] = p => { qFloor(p); p.rect(3, 2, 10, 13, IN); p.rect(4, 3, 8, 11, WN); p.rect(4, 3, 8, 2, AM); p.rect(2, 2, 12, 2, IN); p.rect(3, 2, 10, 1, BT); for (let y = 6; y < 13; y += 3) p.rect(5, y, 6, 1, IN); p.px(7, 8, AM); p.px(8, 11, AM); };   // the host's stand: carved dark wood
  TP['Qu'] = p => { qFloor(p); p.rect(1, 9, 14, 3, IN); p.rect(2, 9, 12, 1, AM); p.rect(2, 12, 2, 3, IN); p.rect(12, 12, 2, 3, IN);   // the urn on its little table
    p.rect(6, 2, 4, 1, IN); p.rect(5, 3, 6, 1, IN); p.rect(4, 4, 8, 5, IN); p.rect(5, 4, 6, 4, PE); p.rect(6, 3, 4, 1, AM); p.rect(5, 5, 6, 1, RB); p.px(6, 6, BT); };
  TP['Qx'] = p => { qFloor(p); [[3, 8], [5, 4], [9, 3], [12, 6], [12, 10], [8, 12], [4, 11]].forEach(([x, y]) => { p.rect(x, y, 2, 2, IN); p.px(x, y, LV); }); };   // a ring of pebbles: where the voted-out player stands to be snuffed
  TP['Qk'] = p => { qFloor(p); p.rect(1, 6, 14, 9, IN); p.rect(2, 7, 12, 3, LV); p.rect(2, 10, 12, 4, PW); p.rect(2, 7, 12, 1, CR); };   // a stone step up to the booth
  TP['Qv'] = p => { base(p, WN); for (let y = 0; y < 16; y += 4) p.rect(0, y, 16, 1, IN); p.rect(2, 2, 3, 1, AM); p.rect(9, 10, 3, 1, AM); };   // the booth's deck, where the voter stands
  /* the voting booth, 3 tiles by 2: a raised deck behind woven screens, open toward the fire, the pedestal with the parchment and
     the urn on it */
  const booth = (p, part) => {
    const ox = (part % 3) * 16, oy = Math.floor(part / 3) * 16, px = (x, y, c) => { const a = x - ox, b = y - oy; if (a >= 0 && b >= 0 && a < 16 && b < 16) p.px(a, b, c); };
    qFloor(p);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 48; x++) {
      if (y >= 2 && y < 28 && x >= 1 && x < 47) px(x, y, (y - 2) % 4 === 0 ? IN : WN);                 // the deck
      const wall = (x < 4 || x >= 44 || y >= 22) && y >= 2 && y < 30 && x >= 1 && x < 47;                // screens on three sides
      if (wall) px(x, y, (x === 1 || x === 46 || y === 29 || y === 2) ? IN : ((x + y) % 4 === 0 ? WN : AM));
    }
    for (let y = 8; y < 20; y++) for (let x = 19; x < 29; x++) px(x, y, (x === 19 || x === 28 || y === 8 || y === 19) ? IN : PE);   // the pedestal
    for (let y = 10; y < 15; y++) for (let x = 20; x < 27; x++) px(x, y, BT); px(22, 12, IN); px(23, 12, IN); px(25, 11, IN);           // the parchment on it
    [[24, 15], [23, 16], [24, 16], [25, 16], [23, 17], [24, 17], [25, 17]].forEach(([x, y]) => px(x, y, RB));                          // the urn beside it
  };
  for (let k = 0; k < 6; k++) TP['Qb' + k] = p => booth(p, k);
  /* THE AUCTION SET AT THE OVAL (auction_set.js; Tom, 2026-12-14, 03:55 to 04:17). Stand-ins. The table is set dressing, one tile deep and three
     long, its front to the west (Qa0 north end, Qa1 the middle, where the lot lies, Qa2 south end); the benches the bidders sit on (Qau), a
     plank seat on open ground. */
  const auTable = (p, k) => { base(p, PE);
    const y0 = k === 0 ? 2 : 0, y1 = k === 2 ? 13 : 16;
    p.rect(1, y0, 14, y1 - y0, IN); p.rect(2, y0 + (k === 0 ? 1 : 0), 12, y1 - y0 - (k === 0 ? 1 : 0) - (k === 2 ? 1 : 0), AM);   // the top
    for (let y = y0 + 3; y < y1; y += 4) p.rect(2, y, 12, 1, BT);                                                                // the planks
    p.rect(1, y0, 1, y1 - y0, WN);                                                                                             // its front edge, to the west
    if (k === 0) { p.rect(2, 1, 2, 2, IN); p.rect(12, 1, 2, 2, IN); } if (k === 2) { p.rect(2, 13, 2, 3, IN); p.rect(12, 13, 2, 3, IN); } };   // the legs
  for (let k = 0; k < 3; k++) TP['Qa' + k] = p => auTable(p, k);
  TP['Qau'] = p => { base(p, PE); [[3, 2], [12, 13], [6, 14]].forEach(([x, y]) => p.px(x, y, WN)); p.rect(5, 0, 6, 16, IN); p.rect(6, 0, 4, 16, AM); p.rect(9, 0, 1, 16, WN); for (let y = 3; y < 16; y += 6) p.rect(6, y, 3, 1, WN); };   // a bench seat, the plank running north-south

  /* Things lying on the ground (the backpack, a coconut, the idol) are not tiles of their own: data.js lays the
     item's icon over whatever ground it is on. */
  G.addTiles(TP);
  /* the sea moves: now and then swap each sea tile for its second picture. A tile somebody has drawn by hand is left alone. */
  G.overlays = G.overlays || [];
  /* THE HAMMOCK'S ROPE AND THE TARP (2026-12-13): the rules give where (game_hammock.js G.survivorHammockLook, data.js G.survivorTarpTiles); drawn here */
  G.overlays.push(function ropesAndTarps() {
    if (G.state.scene !== 'world' || !G.map || !G.map.world || !G.at) return;
    const ctr = q => { const a = G.at(q.x, q.y); return { x: Math.round(a.x) + 8, y: Math.round(a.y) + 5 }; };
    /* THE FIRE-MAKING PRACTICE ZONE (2026-12-13, 22:01; roped off 2026-12-14, the fixes list): a square of ground roped off round the kit, three
       squares a side, a stake at each corner and a low rope between; in the middle a little station (two posts, a string, a stone ring) */
    (G.survivorFireZones ? G.survivorFireZones() : []).forEach(q => { const a = G.at(q.x - 1, q.y - 1), x0 = Math.round(a.x), y0 = Math.round(a.y), x1 = x0 + 47, y1 = y0 + 47; if (x1 < 0 || x0 > 160 || y1 < 0 || y0 > 144) return;
      for (let x = x0 + 2; x < x1 - 1; x += 2) { G.px(x, y0 + 4, WN); G.px(x, y1 - 1, WN); } for (let y = y0 + 4; y < y1; y += 2) { G.px(x0 + 1, y, WN); G.px(x1 - 1, y, WN); }
      [[x0, y0 + 1], [x1 - 2, y0 + 1], [x0, y1 - 4], [x1 - 2, y1 - 4]].forEach(([x, y]) => { G.rect(x, y, 2, 5, IN); G.px(x, y, AM); });
      const c = G.at(q.x, q.y), cx = Math.round(c.x), cy = Math.round(c.y); G.rect(cx + 2, cy - 3, 1, 10, IN); G.rect(cx + 13, cy - 3, 1, 10, IN); G.rect(cx + 3, cy - 2, 10, 1, CR); G.rect(cx + 14, cy - 4, 4, 3, RB);
      G.rect(cx + 5, cy + 9, 6, 3, IN); G.rect(cx + 6, cy + 9, 4, 2, LV); });
    (G.survivorTarpTiles ? G.survivorTarpTiles() : []).forEach(q => { const a = G.at(q.x, q.y), x = Math.round(a.x), y = Math.round(a.y); if (x < -16 || x > 160 || y < -16 || y > 144) return;
      G.rect(x, y + 1, 16, 6, IN); G.rect(x + 1, y + 1, 14, 5, SA); G.rect(x + 1, y + 1, 14, 1, SK); [0, 15].forEach(k => G.rect(x + k, y + 7, 1, 2, IN)); });   // a blue sheet tied over the roof
    (G.survivorHammockLook ? G.survivorHammockLook() || [] : []).forEach(r => { if (!r.a || !r.b) return; const A = ctr(r.a), B = ctr(r.b), n = Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y)), H = r.at && ctr(r.at), H2 = r.at2 && ctr(r.at2);
      for (let i = 0; i <= n; i += r.loose ? 3 : 1) { const x = Math.round(A.x + (B.x - A.x) * i / (n || 1)), y = Math.round(A.y + (B.y - A.y) * i / (n || 1)); if ((H && Math.abs(x - H.x) < 8 && Math.abs(y - H.y) < 6) || (H2 && Math.abs(x - H2.x) < 8 && Math.abs(y - H2.y) < 6)) continue; G.rect(x, y, 1, 1, WN); }
      if (r.ghost && H && ((G.tick >> 3) & 1)) [H, H2].forEach(Q => { if (Q) { G.rect(Q.x - 6, Q.y + 1, 12, 5, IN); G.rect(Q.x - 5, Q.y + 1, 10, 4, PE); } }); });
  });
  (function () {
    const SEA = ['w', 'v', 'vs', 'vw', 've', 'L', 'R', 'K', 'W']; let pics = null, shown = 0;
    G.overlays.push(function moveTheSea() {
      if (G.state.scene !== 'world' || !G.map) return;
      if (!pics) { pics = {}; SEA.forEach(ch => { if (G.drawnRows && G.drawnRows('tile/' + G.storyId() + '/' + ch)) return; WAVE = 1; const b = G.rawTile(ch); WAVE = 0; pics[ch] = [G.tiles[ch], b]; }); }
      const now = (G.tick >> 5) & 1; if (now === shown) return;
      shown = now; Object.keys(pics).forEach(ch => { G.tiles[ch] = pics[ch][now]; });
    });
  })();
  const pack = (p, x, y) => { p.rect(x + 1, y, 6, 1, IN); p.rect(x, y + 1, 8, 7, IN); p.rect(x + 1, y + 2, 6, 5, AM); p.rect(x + 1, y + 2, 6, 1, BT); p.rect(x + 2, y + 4, 4, 2, WN); p.rect(x + 3, y + 4, 2, 1, BT); };   // canvas, with a pocket

  /* ================= BIG THINGS (16x16, drawn over whatever ground they stand on) =================
     The sleeping mat, and what the production crew can place to hide something in (see the crew view). */
  /* a torch standing in the ground: foot, handle (two colours side by side, and the joints' colour), top. burn: the flame on the top */
  const stick = (p, a, b, joint) => { p.rect(6, 14, 4, 1, IN); p.rect(7, 5, 1, 9, a); p.rect(8, 5, 1, 9, b); [6, 9, 12].forEach(y => p.px(7, y, joint)); p.rect(6, 2, 4, 3, IN); };
  const burn = p => { p.rect(6, 0, 4, 3, RB); p.rect(7, 0, 2, 3, AM); p.rect(7, 2, 2, 2, BT); p.px(8, 0, RB); };
  /* the shelter's tiles (stand-ins). side: 'l', 'm' or 'r': which end has a post and an edge */
  const bedPic = (p, side) => { const x0 = side === 'l' ? 1 : 0, x1 = side === 'r' ? 15 : 16;
    p.rect(x0, 13, x1 - x0, 2, PE); p.rect(x0, 3, x1 - x0, 10, IN); p.rect(x0 + (side === 'l' ? 1 : 0), 4, x1 - x0 - (side === 'm' ? 0 : 1), 8, AM);
    [5, 8, 11].forEach(y => p.rect(x0 + (side === 'l' ? 1 : 0), y, x1 - x0 - (side === 'm' ? 0 : 1), 1, WN));                 // the bamboo slats
    [[2, 4], [7, 6], [11, 4], [4, 9], [9, 10], [13, 8]].forEach(([x, y]) => { p.rect(x, y, 3, 1, EM); p.px(x + 1, y + 1, EM); });       // fronds laid on it
    if (side === 'l') p.rect(1, 12, 2, 3, IN); if (side === 'r') p.rect(13, 12, 2, 3, IN); };
  /* THE HUT'S WALLS (Tom, 2026-12-11: "more of like a little hut"). Stand-ins. On a platform: a low woven frond wall along the back and down the
     two ends, the bed still open to the sky (its mats show). Under the roof: the wall closes the front too, with a dark doorway in the middle. */
  const wallPic = (p, side) => { p.rect(0, 1, 16, 3, IN); p.rect(0, 2, 16, 1, EM); for (let x = 1; x < 16; x += 3) p.px(x, 2, TL);
    if (side === 'l') { p.rect(0, 1, 3, 14, IN); p.rect(1, 2, 1, 12, EM); for (let y = 3; y < 14; y += 3) p.px(1, y, TL); }
    if (side === 'r') { p.rect(13, 1, 3, 14, IN); p.rect(14, 2, 1, 12, EM); for (let y = 3; y < 14; y += 3) p.px(14, y, TL); } };
  const hutFront = (p, side) => { p.rect(0, 11, 16, 4, IN); p.rect(0, 12, 16, 2, EM); for (let x = 1; x < 16; x += 3) p.px(x, 12, TL); if (side === 'm') { p.rect(5, 10, 6, 5, IN); p.rect(6, 11, 4, 4, WN); } };
  const bedMat = p => { p.rect(3, 4, 10, 8, IN); p.rect(4, 5, 8, 6, CR); p.rect(4, 7, 8, 1, WN); p.rect(4, 9, 8, 1, WN); };
  const roofPic = (p, side, sparse) => { const x0 = side === 'l' ? 1 : 0, x1 = side === 'r' ? 15 : 16;
    p.rect(x0, 14, x1 - x0, 1, PE); p.rect(x0, 1, x1 - x0, 11, IN); p.rect(x0 + (side === 'l' ? 1 : 0), 2, x1 - x0 - (side === 'm' ? 0 : 1), 9, EM);
    for (let y = 3; y < 11; y += 2) for (let x = x0 + 1 + (y % 4 === 3 ? 0 : 2); x < x1 - 1; x += 4) p.rect(x, y, 2, 1, TL);                // the thatch
    p.rect(x0, 6, x1 - x0, 1, MT);                                                                                         // the ridge
    if (side === 'l') p.rect(1, 11, 2, 4, IN); if (side === 'r') p.rect(13, 11, 2, 4, IN); if (side === 'm') p.rect(0, 12, 16, 1, WN);
    /* worn thin (Tom, 2026-12-10, 06:57: "full of fronds, a little bit sparse, and then totally sparse"): gaps where the bamboo frame shows */
    if (sparse) [[3, 3], [10, 8], [6, 9], [12, 3], [1, 8], [8, 2], [4, 5], [13, 9]].slice(0, sparse * 4).forEach(([x, y]) => { if (x >= x0 && x + 3 <= x1) { p.rect(x, y, 3, 2, AM); p.rect(x, y + 1, 3, 1, WN); } }); };
  /* in the shallows (Tom, 2026-12-10, 11:11): the basket's rim just under the water, its line up to a bobber; a ring round the bobber for each fish in it */
  const trapPic = (p, n) => { [[3, 10, 10], [4, 13, 8]].forEach(([x, y, w]) => { p.rect(x, y, w, 1, TL); }); [4, 7, 10, 13].forEach(x => p.rect(x - 1, 10, 1, 3, TL)); p.rect(8, 5, 1, 5, IN);
    p.rect(6, 2, 4, 4, IN); p.rect(7, 2, 2, 2, RB); p.rect(7, 4, 2, 1, CR); if (n >= 1) { p.rect(4, 6, 8, 1, CR); } if (n >= 2) { p.rect(3, 8, 10, 1, CR); } };
  const heapPic = (p, x0, x1) => { p.rect(x0, 13, x1 - x0, 2, PE); [[x0, 10, 7], [x0 + 4, 8, 8], [x0 + 1, 6, 6], [x0 + 5, 11, 7]].forEach(([x, y, w], i) => { const ww = Math.min(w, x1 - x); if (ww <= 0) return; p.rect(x, y, ww, 2, IN); p.rect(x, y, ww, 1, i % 2 ? AM : WN); p.px(x + (ww >> 1), y, IN); }); p.rect(x0 + 3, 4, 1, 4, IN); p.rect(Math.min(x1 - 2, x0 + 9), 5, 1, 5, IN); };
  /* the long hammock, drawn whole in a two-square box and cut in halves (the half's offset moves the whole under the square) */
  const HAM_PARTS = () => {
    const R = (p, ox, oy) => ({ rect: (x, y, w, h, c) => p.rect(x + ox, y + oy, w, h, c), px: (x, y, c) => p.px(x + ox, y + oy, c) });
    const across = q => { q.rect(0, 5, 2, 1, WN); q.rect(30, 5, 2, 1, WN); q.rect(2, 6, 2, 1, IN); q.rect(28, 6, 2, 1, IN); q.rect(3, 7, 26, 4, IN); q.rect(4, 7, 24, 3, PE);
      for (let x = 6; x < 28; x += 3) q.rect(x, 7, 1, 3, CR); q.rect(4, 11, 24, 1, IN); q.rect(6, 13, 20, 1, PE); };
    const updown = q => { q.rect(7, 0, 2, 2, WN); q.rect(7, 30, 2, 2, WN); q.rect(6, 2, 4, 2, IN); q.rect(6, 28, 4, 2, IN); q.rect(4, 3, 8, 26, IN); q.rect(5, 4, 6, 24, PE);
      for (let y = 6; y < 28; y += 3) q.rect(5, y, 6, 1, CR); q.rect(12, 5, 1, 22, IN); q.rect(14, 6, 1, 20, PE); };
    const slant = (q, down) => { const Y = k => down ? k : 31 - k;   // down: top-left to bottom-right; else bottom-left to top-right
      q.rect(0, Y(0) - (down ? 0 : 1), 2, 2, WN); q.rect(30, Y(30) - (down ? 0 : 1), 2, 2, WN);
      for (let k = 3; k <= 26; k++) { q.rect(k - 1, Y(k + 1) - 2, 6, 5, IN); }
      for (let k = 3; k <= 26; k++) { q.rect(k, Y(k + 1) - 1, 4, 3, PE); if (k % 4 === 0) q.rect(k + 1, Y(k + 1) - 1, 1, 3, CR); }
      for (let k = 5; k <= 24; k++) q.px(k + 2, Y(k) + (down ? 5 : 3), PE); };
    const P = { e: [across, [0, 0], [-16, 0]], v: [updown, [0, 0], [0, -16]], d: [q => slant(q, true), [0, 0], [-16, -16]], a: [q => slant(q, false), [0, -16], [-16, 0]] };
    const out = {}; Object.keys(P).forEach(o => { const [f, o1, o2] = P[o];
      out['hammock_h' + o + '1'] = p => f(R(p, o1[0], o1[1])); out['hammock_h' + o + '2'] = p => f(R(p, o2[0], o2[1]));
      out['hammock_h' + o + '1_p'] = p => { f(R(p, o1[0], o1[1])); p.rect(5, 5, 4, 3, IN); p.rect(6, 5, 2, 2, CR); }; });
    return out; };
  G.ISLAND_ART = {
    /* DISGUISES (2026-12-14): what a disguised thing looks like till it is revealed (data.js veilUse; catalog.js VEILS). Drawn big, so the
       auction's cover reads from the benches (Tom: "don't make everything tiny just for the sake of it"). */
    veil_cover: p => { p.rect(0, 12, 16, 3, IN); p.rect(1, 12, 14, 2, PW); p.rect(1, 12, 14, 1, CR);                               // the plate
      [[6, 3, 4], [4, 4, 8], [3, 5, 10], [2, 6, 12], [2, 7, 12], [1, 8, 14], [1, 9, 14], [1, 10, 14], [1, 11, 14]].forEach(([x, y, w]) => { p.rect(x, y, w, 1, IN); p.rect(x + 1, y, w - 2, 1, LV); });   // the dome
      p.rect(7, 1, 2, 2, IN); p.px(7, 1, PW); p.rect(4, 6, 2, 1, CR); p.rect(3, 7, 1, 3, CR); },                                   // its knob, the shine
    veil_parcel: p => { p.rect(1, 4, 14, 10, IN); p.rect(2, 5, 12, 8, WN); p.rect(2, 8, 12, 2, CR); p.rect(7, 4, 2, 10, AM); p.rect(5, 2, 2, 3, AM); p.rect(9, 2, 2, 3, AM); p.px(3, 6, AM); },   // wrapped in leather, tied
    /* the flint rock where it lies: black, jagged, a glint on it; nothing else on the island looks like it */
    flintrock: p => { [[7, 3, 2], [6, 4, 4], [4, 5, 7], [3, 6, 9], [3, 7, 10], [2, 8, 11], [2, 9, 12], [1, 10, 13], [2, 11, 12], [2, 12, 11], [4, 13, 8]].forEach(([x, y, w]) => p.rect(x, y, w, 1, IN));
      p.px(10, 3, IN); p.px(12, 5, IN); p.px(13, 7, IN); p.px(1, 9, IN); p.px(14, 9, IN);                      // the jagged points
      p.rect(3, 14, 10, 1, PE);                                                                               // its shadow
      p.px(6, 5, CR); p.px(5, 6, CR); p.px(6, 6, PW); p.px(4, 7, CR); p.px(5, 7, PW); p.px(4, 8, PW);           // the shine, on the lit face
      p.px(9, 7, PW); p.px(10, 8, LV); p.px(8, 9, LV); p.px(11, 10, PW); p.px(6, 11, LV); },                    // glints on the broken edges
    /* a torch stuck in the ground (Tom, 2026-12-04: "do the torches even need a base? Don't they just stick into the ground?") */
    /* a trail torch planted in the ground: the bamboo cane green, the frond tip cold or burning */
    /* THE TORCHES: SLIM AGAIN (Tom, 2026-12-07, 09:00, of the drawings from before that morning's thick bamboo: "the first group of four
       torches. look really good"; "never change the length of the handle. So the flame is always on top"). One shape for both: a
       foot, a handle two wide and nine tall (rows 5 to 13), a top four wide (rows 2 to 4). Lit, the flame stands on the top; the
       handle is the same drawing. THE TRIBAL TORCH is dark with brown bands (the generic one, until its player colours it: the top
       and the handle are theirs to paint, not built yet). THE TRAIL TORCH "should match exactly the tribal torch. The only
       difference being color": its handle is green bamboo with yellow joints (rough: an art pass will try outlines). */
    ttorch: p => { stick(p, EM, TL, BT); p.rect(7, 3, 2, 1, EM); },
    ttorch_l: p => { stick(p, EM, TL, BT); burn(p); },
    torch: p => { stick(p, IN, IN, WN); p.rect(7, 3, 2, 1, AM); },
    torch_l: p => { stick(p, IN, IN, WN); burn(p); },
    torch_x: p => { stick(p, IN, IN, WN); p.rect(7, 3, 2, 1, PW); p.px(8, 1, LV); p.px(9, 0, LV); p.px(7, 0, LV); },   // snuffed: a cold top, a thread of smoke
    bush: bush,
    fern: p => {                                                                                                                                      // a ground fern: five fronds arching out from one middle, each lit on top, shaded and toothed underneath
      const frond = (pts, up) => pts.forEach(([x, y], i) => { const last = i === pts.length - 1; p.px(x, y, i < 2 ? EM : (up ? EM : MT));
        if (up) { p.px(x + 1, y, TL); if (i % 2 && !last) { p.px(x - 1, y, MT); p.px(x + 2, y, EM); } } else { p.px(x, y + 1, last ? TL : EM); if (i % 2 && !last) p.px(x, y + 2, TL); } });
      frond([[6, 12], [5, 11], [4, 10], [3, 10], [2, 11], [1, 12]]); frond([[10, 12], [11, 11], [12, 10], [13, 10], [14, 11], [15, 12]]);
      frond([[6, 10], [5, 9], [5, 8], [4, 7], [3, 6], [3, 5]], true); frond([[10, 10], [10, 9], [11, 8], [11, 7], [12, 6], [12, 5]], true); frond([[8, 11], [8, 10], [8, 9], [8, 8], [8, 7], [8, 6], [8, 5], [8, 4]], true);
      p.rect(6, 13, 6, 1, IN); p.rect(7, 12, 4, 1, TL); },
    rock: p => { p.disc(7, 9, 5, IN); p.disc(7, 9, 4, LV); p.disc(12, 12, 3, IN); p.disc(12, 12, 2, PW); p.px(5, 7, CR); p.px(6, 7, CR); p.px(11, 11, LV); p.rect(4, 13, 6, 1, PW); },
    log: p => { p.rect(1, 7, 14, 7, IN); p.rect(2, 8, 12, 5, WN); p.rect(2, 8, 12, 1, AM); p.rect(11, 8, 3, 5, PE); p.rect(12, 9, 1, 3, AM); p.px(5, 10, IN); p.px(8, 11, IN); p.px(4, 12, AM); },
    /* landmarks (2026-12-11), stand-in pictures */
    ruin: p => { p.rect(1, 9, 14, 6, IN); p.rect(2, 10, 12, 4, WN); p.rect(2, 4, 2, 6, IN); p.rect(2, 5, 1, 4, AM); p.rect(12, 6, 2, 4, IN); p.rect(12, 7, 1, 2, AM); [[4, 8], [7, 9], [10, 8]].forEach(([x, y]) => { p.rect(x, y, 2, 1, BT); p.px(x + 2, y - 1, AM); }); p.rect(5, 11, 2, 3, IN); },
    canoe: p => { p.rect(1, 10, 14, 3, IN); p.rect(2, 9, 12, 1, IN); p.rect(2, 10, 12, 2, WN); p.rect(3, 9, 10, 1, AM); p.px(1, 9, IN); p.px(14, 9, IN); p.rect(2, 13, 12, 1, PE); },
    tiki: p => { p.rect(4, 1, 8, 14, IN); p.rect(5, 2, 6, 12, WN); p.rect(5, 4, 2, 2, IN); p.rect(9, 4, 2, 2, IN); p.px(5, 4, BT); p.px(10, 4, BT); p.rect(7, 7, 2, 3, AM); p.rect(5, 11, 6, 2, IN); p.rect(6, 11, 4, 1, BT); p.rect(4, 1, 8, 1, AM); p.rect(3, 14, 10, 1, PE); },
    wreck: p => { p.rect(0, 9, 16, 5, IN); p.rect(1, 10, 13, 3, WN); p.rect(1, 9, 13, 1, AM); [[4, 10], [8, 11], [11, 10]].forEach(([x, y]) => p.rect(x, y, 1, 3, IN)); p.rect(9, 2, 1, 8, IN); p.rect(10, 3, 4, 4, CR); p.rect(10, 3, 4, 1, PW); p.px(13, 6, IN); p.rect(0, 14, 16, 1, PE); },
    tslot: p => { p.rect(1, 9, 14, 6, WN); p.rect(2, 10, 12, 4, IN); },   // a slot of the tile hunt's board, as the host's map shows it (stand-in)
    perch: p => { p.rect(2, 3, 12, 3, AM); p.rect(2, 3, 12, 1, CR); p.rect(3, 6, 2, 9, WN); p.rect(11, 6, 2, 9, WN); p.rect(5, 9, 6, 1, WN); p.rect(5, 12, 6, 1, WN); },   // the caller's perch: a little platform on legs (stand-in)
    mound_dug: p => { p.rect(3, 11, 10, 3, BT); p.rect(4, 12, 8, 1, AM); p.px(3, 11, WN); p.px(12, 11, WN); p.rect(4, 14, 8, 1, WN); },   // a dug pile, flat (the journey dig, 2026-12-11; stand-in)
    mound: p => { p.rect(5, 7, 6, 1, WN); p.rect(3, 8, 2, 1, WN); p.rect(11, 8, 2, 1, WN); p.rect(2, 9, 1, 1, WN); p.rect(13, 9, 1, 1, WN); p.rect(1, 10, 1, 4, WN); p.rect(14, 10, 1, 4, WN); p.rect(2, 14, 12, 1, WN); p.rect(5, 8, 6, 1, AM); p.rect(3, 9, 10, 1, AM); p.rect(2, 10, 12, 4, AM); p.rect(5, 9, 6, 1, BT); p.rect(3, 10, 10, 3, BT); p.px(6, 10, CR); p.px(9, 11, PE); p.px(5, 12, PE); p.px(11, 12, PE); },
    /* a rack: where a smart item lives (Tom, 2026-12-01: "a fixed rack players cannot move"). Two posts and a bar; data.js hangs the tool on it */
    rack: p => { p.rect(3, 14, 10, 1, PE); p.rect(2, 3, 2, 12, IN); p.rect(12, 3, 2, 12, IN); p.rect(2, 4, 1, 10, WN); p.rect(12, 4, 1, 10, WN); p.rect(1, 3, 14, 2, IN); p.rect(2, 3, 12, 1, AM); },
    /* THE SHELTER (Tom, 2026-12-10: the platform "made of bamboo and fronds ... looked like a palm bed"). Plain stand-ins, the game before the
       pictures: three tiles (left, middle _m, right _r) of one raised bamboo bed with fronds laid on it; with a mat on it (_mat); and under
       a frond roof (shelter), which hides the mats. */
    platform: p => bedPic(p, 'l'), platform_m: p => bedPic(p, 'm'), platform_r: p => bedPic(p, 'r'),
    platform_mat: p => { bedPic(p, 'l'); bedMat(p); }, platform_m_mat: p => { bedPic(p, 'm'); bedMat(p); }, platform_r_mat: p => { bedPic(p, 'r'); bedMat(p); },
    platformw: p => { bedPic(p, 'l'); wallPic(p, 'l'); }, platformw_m: p => { bedPic(p, 'm'); wallPic(p, 'm'); }, platformw_r: p => { bedPic(p, 'r'); wallPic(p, 'r'); },
    platformw_mat: p => { bedPic(p, 'l'); bedMat(p); wallPic(p, 'l'); }, platformw_m_mat: p => { bedPic(p, 'm'); bedMat(p); wallPic(p, 'm'); }, platformw_r_mat: p => { bedPic(p, 'r'); bedMat(p); wallPic(p, 'r'); },
    shelterw: p => { roofPic(p, 'l'); hutFront(p, 'l'); }, shelterw_m: p => { roofPic(p, 'm'); hutFront(p, 'm'); }, shelterw_r: p => { roofPic(p, 'r'); hutFront(p, 'r'); },
    shelterw_s1: p => { roofPic(p, 'l', 1); hutFront(p, 'l'); }, shelterw_s1_m: p => { roofPic(p, 'm', 1); hutFront(p, 'm'); }, shelterw_s1_r: p => { roofPic(p, 'r', 1); hutFront(p, 'r'); },
    shelterw_s2: p => { roofPic(p, 'l', 2); hutFront(p, 'l'); }, shelterw_s2_m: p => { roofPic(p, 'm', 2); hutFront(p, 'm'); }, shelterw_s2_r: p => { roofPic(p, 'r', 2); hutFront(p, 'r'); },
    shelter: p => roofPic(p, 'l'), shelter_m: p => roofPic(p, 'm'), shelter_r: p => roofPic(p, 'r'),
    shelter_s1: p => roofPic(p, 'l', 1), shelter_s1_m: p => roofPic(p, 'm', 1), shelter_s1_r: p => roofPic(p, 'r', 1),
    shelter_s2: p => roofPic(p, 'l', 2), shelter_s2_m: p => roofPic(p, 'm', 2), shelter_s2_r: p => roofPic(p, 'r', 2),
    /* WHAT A STORM BROKE (Tom, 2026-12-10: "Two heap pictures to start, a small and a large"). Stand-ins: a pile of snapped bamboo. The
       large one is two tiles, its left and right halves. */
    /* THE FISH TRAP (stand-in): a woven bamboo basket on the wet sand, its mouth to the sea; a fish or two showing through the slats */
    trap: p => trapPic(p, 0), trap_1: p => trapPic(p, 1), trap_2: p => trapPic(p, 2),
    heap: p => heapPic(p, 2, 14), heap_l: p => heapPic(p, 2, 16), heap_r: p => heapPic(p, 0, 14),
    mat: p => { p.rect(2, 1, 12, 14, IN); p.rect(3, 2, 10, 12, AM); [4, 7, 10].forEach(y => p.rect(3, y + 1, 10, 1, WN)); p.rect(4, 2, 8, 3, CR); p.rect(4, 4, 8, 1, LV); },
    /* CONTAINERS (Tom, 2026-12-04): drawn fresh, in the island's own colours.
       A sack: burlap, tied at the neck, plump when it holds something and slumped when it does not.
       A crate: a slatted wooden box with corner posts; its lid on when full, off and leaning when empty.
       Baskets: woven frond, a small round one and a wide one with a handle. */
    sack: p => { p.rect(4, 14, 9, 1, PE); p.rect(4, 6, 9, 8, IN); p.rect(3, 8, 11, 5, IN); p.rect(5, 7, 7, 6, BT); p.rect(4, 9, 9, 3, BT); p.rect(5, 12, 7, 1, AM); p.px(4, 11, AM); p.px(12, 11, AM); p.rect(6, 4, 5, 2, IN); p.rect(7, 4, 3, 2, BT); p.rect(6, 6, 5, 1, WN); p.px(5, 3, IN); p.px(11, 3, IN); p.px(6, 8, CR); p.px(7, 9, CR); p.px(10, 10, AM); p.px(8, 11, AM); },
    sack_e: p => { p.rect(3, 14, 11, 1, PE); p.rect(3, 11, 11, 3, IN); p.rect(4, 10, 8, 1, IN); p.rect(4, 11, 9, 2, BT); p.rect(5, 10, 6, 1, BT); p.rect(4, 13, 9, 1, AM); p.rect(11, 9, 3, 2, IN); p.px(12, 10, BT); p.rect(10, 11, 1, 2, WN); p.px(6, 11, CR); },
    /* built at camp (Tom, 2026-12-04/05). A site: four bamboo stakes and a string, a thing marked out and not yet built.
       The firewood rack: two bamboo rails on the ground, and the sticks stacked across them (a few, half, heaped).
       The table: a bamboo top on four legs, seen from the front and a little above. */
    /* the well (Tom, 2026-12-04): a ring of stones, dark water in it, and a little roof on two posts with the rope hanging */
    well: p => { p.rect(2, 14, 12, 1, PE); p.rect(2, 8, 12, 6, IN); p.rect(3, 9, 10, 4, PW); [3, 7, 11].forEach(x => p.rect(x, 9, 2, 1, LV)); [5, 9].forEach(x => p.rect(x, 11, 2, 1, LV)); p.rect(4, 8, 8, 2, IN); p.rect(5, 8, 6, 1, TL); p.rect(3, 2, 1, 7, IN); p.rect(12, 2, 1, 7, IN); p.rect(1, 1, 14, 2, IN); p.rect(2, 1, 12, 1, AM); p.rect(8, 3, 1, 4, CR); p.rect(7, 6, 3, 2, IN); },
    site: p => { [[2, 3], [13, 3], [2, 12], [13, 12]].forEach(([x, y]) => { p.rect(x, y - 2, 1, 4, IN); p.px(x, y - 2, MT); }); p.rect(3, 2, 10, 1, CR); p.rect(3, 13, 10, 1, CR); [4, 7, 10].forEach(y => { p.px(2, y, CR); p.px(13, y, CR); }); },
    /* ONE MARKER OVER THE WHOLE FOOTPRINT (Tom, 2026-12-12, 18:25): a wide thing marked out is one square of string, stakes at its outer corners */
    site_l: p => { [[2, 3], [2, 12]].forEach(([x, y]) => { p.rect(x, y - 2, 1, 4, IN); p.px(x, y - 2, MT); }); p.rect(3, 2, 13, 1, CR); p.rect(3, 13, 13, 1, CR); [4, 7, 10].forEach(y => p.px(2, y, CR)); },
    site_m: p => { p.rect(0, 2, 16, 1, CR); p.rect(0, 13, 16, 1, CR); },
    site_r: p => { [[13, 3], [13, 12]].forEach(([x, y]) => { p.rect(x, y - 2, 1, 4, IN); p.px(x, y - 2, MT); }); p.rect(0, 2, 13, 1, CR); p.rect(0, 13, 13, 1, CR); [4, 7, 10].forEach(y => p.px(13, y, CR)); },
    woodrack: p => { p.rect(2, 14, 12, 1, PE); p.rect(1, 6, 14, 2, IN); p.rect(2, 6, 12, 1, MT); p.rect(1, 11, 14, 2, IN); p.rect(2, 11, 12, 1, MT); [4, 9, 13].forEach(x => { p.px(x, 6, EM); p.px(x - 1, 11, EM); }); },
    woodrack_1: p => { G.ISLAND_ART.woodrack(p); [4, 7].forEach(x => { p.rect(x, 4, 2, 10, IN); p.rect(x, 5, 1, 8, WN); p.px(x, 4, AM); }); },
    woodrack_2: p => { G.ISLAND_ART.woodrack(p); [3, 6, 9, 12].forEach(x => { p.rect(x, 4, 2, 10, IN); p.rect(x, 5, 1, 8, WN); p.px(x, 4, AM); }); },
    woodrack_3: p => { G.ISLAND_ART.woodrack_2(p); [4, 7, 10].forEach(x => { p.rect(x, 2, 3, 9, IN); p.rect(x + 1, 3, 1, 7, AM); p.px(x + 1, 2, CR); }); },
    /* the torch stand (Tom, 2026-12-07): two posts and two rails of bamboo; the tribe's torches stand in it (data.js adds one for each) */
    torchstand: p => { p.rect(1, 14, 14, 1, PE); p.rect(1, 5, 2, 9, IN); p.rect(1, 6, 1, 8, MT); p.rect(13, 5, 2, 9, IN); p.rect(13, 6, 1, 8, MT); p.rect(0, 8, 16, 2, IN); p.rect(1, 8, 14, 1, EM); p.rect(0, 12, 16, 2, IN); p.rect(1, 12, 14, 1, EM); },
    /* the chair (Tom, 2026-12-03: "Bamboo chairs"; "one full load for one person"): a low bamboo seat with a slatted back, seen a little
       from above, the way the table is */
    /* the bench (Tom, 2026-12-04: "seats two"): two tiles of one long bamboo seat with a slatted back, a post at each end. Its left half and
       its right half; drawn like the chair so they read as one family. */
    bench: p => { p.rect(3, 14, 13, 1, PE); p.rect(3, 2, 2, 12, IN); p.rect(3, 3, 1, 10, MT); [4, 7].forEach(y => { p.rect(5, y, 11, 2, IN); p.rect(5, y, 11, 1, AM); }); p.rect(2, 9, 14, 3, IN); p.rect(3, 9, 13, 1, BT); p.rect(3, 10, 13, 1, AM); [5, 8, 11, 14].forEach(x => p.px(x, 10, WN)); p.rect(4, 12, 1, 2, IN); },
    bench_r: p => { p.rect(0, 14, 13, 1, PE); p.rect(11, 2, 2, 12, IN); p.rect(11, 3, 1, 10, MT); [4, 7].forEach(y => { p.rect(0, y, 11, 2, IN); p.rect(0, y, 11, 1, AM); }); p.rect(0, 9, 14, 3, IN); p.rect(0, 9, 13, 1, BT); p.rect(0, 10, 13, 1, AM); [1, 4, 7, 10].forEach(x => p.px(x, 10, WN)); p.rect(11, 12, 1, 2, IN); },
    chair: p => { p.rect(3, 14, 10, 1, PE); p.rect(3, 2, 2, 12, IN); p.rect(11, 2, 2, 12, IN); p.rect(3, 3, 1, 10, MT); p.rect(11, 3, 1, 10, MT); [4, 7].forEach(y => { p.rect(5, y, 6, 2, IN); p.rect(5, y, 6, 1, AM); }); p.rect(2, 9, 12, 3, IN); p.rect(3, 9, 10, 1, BT); p.rect(3, 10, 10, 1, AM); [5, 8, 11].forEach(x => p.px(x, 10, WN)); p.rect(4, 12, 1, 2, IN); p.rect(11, 12, 1, 2, IN); },
    /* the hammock, hung (2026-12-13): its rope comes in at both edges and the netting sags between; drawn with it, a pillow at one end */
    hammock_h: p => { p.rect(0, 5, 2, 1, WN); p.rect(14, 5, 2, 1, WN); p.rect(2, 6, 2, 1, IN); p.rect(12, 6, 2, 1, IN); p.rect(3, 7, 10, 4, IN); p.rect(4, 7, 8, 3, PE); [5, 8, 11].forEach(x => p.rect(x, 7, 1, 3, CR)); p.rect(4, 11, 8, 1, IN); p.rect(5, 13, 6, 1, PE); },
    hammock_h_p: p => { G.ISLAND_ART.hammock_h(p); p.rect(3, 6, 4, 3, IN); p.rect(4, 6, 2, 2, CR); },
    /* THE HAMMOCK ALONG ITS ROPE, TWO SQUARES LONG (Tom, 2026-12-14, 09:39 to 09:40: "parallel with the rope ... No matter what angle"; "big
       enough to fit two clearly ... About the size of the bench, maybe a little bigger"). One drawing over two squares, the nearest of four ways
       (across, up and down, the two 45-degree slants); each square draws its half. 1 is the left (or top) square; its pillow there. */
    ...HAM_PARTS(),
    table: p => { p.rect(2, 14, 12, 1, PE); p.rect(2, 8, 1, 6, IN); p.rect(13, 8, 1, 6, IN); p.rect(4, 9, 1, 4, IN); p.rect(11, 9, 1, 4, IN); p.rect(0, 3, 16, 6, IN); p.rect(1, 4, 14, 3, AM); [3, 6, 9, 12].forEach(x => p.rect(x, 4, 1, 3, WN)); p.rect(1, 4, 14, 1, BT); p.rect(1, 7, 14, 1, WN); },
    crate: p => { p.rect(2, 14, 12, 1, PE); p.rect(2, 4, 12, 10, IN); p.rect(3, 5, 10, 8, AM); [7, 10].forEach(y => p.rect(3, y, 10, 1, WN)); p.rect(3, 5, 1, 8, WN); p.rect(12, 5, 1, 8, WN); p.rect(2, 3, 12, 2, IN); p.rect(3, 3, 10, 1, BT); p.px(4, 6, BT); p.px(11, 6, BT); p.px(4, 12, WN); p.px(11, 12, WN); p.px(7, 8, CR); },
    crate_e: p => { p.rect(2, 14, 12, 1, PE); p.rect(2, 5, 12, 9, IN); p.rect(3, 6, 10, 7, AM); p.rect(4, 6, 8, 2, IN); [9, 11].forEach(y => p.rect(3, y, 10, 1, WN)); p.rect(3, 6, 1, 7, WN); p.rect(12, 6, 1, 7, WN); p.rect(11, 1, 4, 2, IN); p.rect(12, 1, 2, 1, BT); p.rect(13, 3, 1, 3, IN); },   // the lid off, leaning on a corner
    /* the raft (BUILDS.raft): bamboo poles lashed side by side, sitting on the shallows (a stand-in picture) */
    raft: p => { p.rect(1, 13, 14, 2, PE); [2, 5, 8, 11].forEach(x => { p.rect(x, 2, 3, 11, IN); p.rect(x + 1, 3, 1, 9, AM); p.px(x + 1, 2, BT); }); [4, 9].forEach(y => { p.rect(1, y, 14, 1, IN); p.rect(2, y, 12, 1, WN); }); },
    basket_s: p => { p.rect(4, 14, 8, 1, PE); p.rect(4, 8, 8, 6, IN); p.rect(3, 9, 10, 3, IN); p.rect(5, 9, 6, 4, AM); p.rect(4, 10, 8, 1, BT); p.rect(4, 12, 8, 1, WN); [5, 7, 9].forEach(x => p.px(x, 11, WN)); [6, 8, 10].forEach(x => p.px(x, 9, BT)); p.rect(4, 7, 8, 1, IN); p.rect(5, 7, 6, 1, CR); },
    basket_l: p => { p.rect(2, 14, 12, 1, PE); p.rect(2, 8, 12, 6, IN); p.rect(1, 9, 14, 3, IN); p.rect(3, 9, 10, 4, AM); p.rect(2, 10, 12, 1, BT); p.rect(2, 12, 12, 1, WN); [3, 5, 7, 9, 11].forEach(x => p.px(x, 11, WN)); [4, 6, 8, 10, 12].forEach(x => p.px(x, 9, BT)); p.rect(2, 7, 12, 1, IN); p.rect(3, 7, 10, 1, CR); p.rect(4, 3, 1, 4, IN); p.rect(11, 3, 1, 4, IN); p.rect(5, 2, 6, 1, IN); p.px(5, 3, WN); p.px(10, 3, WN); }
  };
  /* the fire pit (Tom: "stone could be used to make a little fire pit"): a ring of stones; sticks laid in it; flames; and the
     pot sitting on top. One picture for each state, put together from those four parts. */
  (() => {
    const ring = p => { p.rect(3, 14, 10, 1, PE); p.rect(2, 9, 12, 5, IN); p.rect(3, 8, 10, 1, IN); p.rect(4, 10, 8, 3, WN);
      [[2, 10], [2, 12], [4, 13], [7, 13], [10, 13], [12, 12], [12, 10], [4, 8], [7, 8], [10, 8]].forEach(q => { p.rect(q[0], q[1], 2, 1, LV); p.px(q[0], q[1], CR); }); };
    const wood = p => { p.rect(4, 11, 8, 1, AM); p.rect(5, 10, 6, 1, PE); p.px(4, 11, IN); p.px(11, 11, IN); p.px(6, 12, AM); p.px(9, 12, AM); };
    const flame = p => { p.rect(5, 7, 6, 5, RB); p.rect(6, 5, 4, 2, RB); p.px(7, 4, RB); p.px(9, 3, RB); p.rect(6, 8, 4, 4, AM); p.rect(7, 6, 2, 2, AM); p.rect(7, 9, 2, 3, BT); p.px(8, 8, BT); p.px(5, 6, AM); p.px(10, 6, AM); };
    const pot = p => { p.rect(6, 1, 4, 1, IN); p.px(5, 2, IN); p.px(10, 2, IN); p.rect(3, 3, 10, 1, IN); p.rect(4, 4, 8, 5, IN); p.rect(5, 4, 6, 4, PW); p.px(5, 4, LV); p.px(5, 5, LV); p.px(5, 6, LV); };
    const OUT = [[0, 8], [0, 11], [0, 14], [3, 15], [6, 15], [9, 15], [12, 15], [14, 14], [14, 11], [14, 8], [1, 6], [5, 6], [9, 6], [13, 6]];
    const outer = p => OUT.forEach(q => { p.rect(q[0], q[1], 2, 1, IN); p.px(q[0], q[1], LV); p.px(q[0] + 1, q[1], CR); });
    const some = p => OUT.filter((q, i) => i % 3 === 0).forEach(q => { p.rect(q[0], q[1], 2, 1, IN); p.px(q[0], q[1], LV); p.px(q[0] + 1, q[1], CR); });
    const low = p => { p.rect(6, 9, 4, 3, RB); p.rect(7, 8, 2, 1, RB); p.rect(7, 10, 2, 2, AM); p.px(8, 11, BT); };                                      // a small flame, barely over the sticks
    const high = p => { flame(p); p.rect(6, 2, 4, 3, RB); p.px(7, 1, RB); p.px(9, 0, RB); p.px(5, 4, RB); p.px(10, 3, RB); p.rect(7, 3, 2, 3, AM); p.px(8, 4, BT); p.px(4, 7, AM); p.px(11, 8, AM); };   // a tall one, licking up
    [['', []], ['_w', [wood]], ['_lit1', [wood, low]], ['_lit2', [wood, flame]], ['_lit3', [wood, high]], ['_lit', [wood, flame]]].forEach(([n, parts]) => {
      G.ISLAND_ART['firepit' + n] = p => { ring(p); parts.forEach(d => d(p)); };
      G.ISLAND_ART['firepit' + n + '_pot'] = p => { ring(p); parts.forEach(d => d(p)); pot(p); };
      /* the big fire (BUILDS.bigfire): an outer ring of stones round the small one; going up, a few of them already laid (stand-in pictures) */
      [['_big', outer], ['_up', some]].forEach(([b, r]) => { G.ISLAND_ART['firepit' + n + b] = p => { r(p); ring(p); parts.forEach(d => d(p)); }; G.ISLAND_ART['firepit' + n + '_pot' + b] = p => { r(p); ring(p); parts.forEach(d => d(p)); pot(p); }; });
    });
  })();

  G.ISLAND_ART.veil_bush = G.ISLAND_ART.bush; G.ISLAND_ART.veil_mound = G.ISLAND_ART.mound;   // disguised as a bush or a sand pile: the same pictures
  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    pack:    { name: 'BACKPACK', hold: false, icon: p => pack(p, 0, 0) },
    idol:    { hold: false, icon: p => { p.rect(2, 0, 4, 8, IN); p.rect(3, 1, 2, 6, BT); p.px(3, 2, RB); p.rect(3, 5, 2, 1, AM); } },
    advantage: { hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(2, 2, 4, 4, CR); p.rect(3, 3, 2, 1, IN); p.px(4, 5, RB); p.px(3, 5, RB); } },
    journal: { hold: false, icon: p => { p.rect(1, 0, 7, 8, IN); p.rect(2, 1, 5, 6, RB); p.rect(1, 0, 2, 8, IN); p.rect(3, 2, 3, 1, CR); p.rect(3, 4, 3, 1, CR); p.px(7, 7, PW); } },   // a small bound book (a stand-in)
    plans: { icon: p => { p.rect(0, 1, 8, 6, IN); p.rect(1, 2, 6, 4, CR); p.rect(0, 1, 1, 6, WN); p.rect(7, 1, 1, 6, WN); p.px(2, 4, IN); p.px(3, 3, IN); p.px(4, 3, IN); p.px(5, 4, IN); p.rect(2, 5, 4, 1, PW); } },   // the shelter plans: a rolled sheet with a little roof drawn on it (Tom, 2026-12-13)
    snorkel: { icon: p => { p.rect(0, 2, 6, 4, IN); p.rect(1, 3, 4, 2, SK); p.rect(6, 3, 1, 2, IN); p.rect(7, 0, 1, 6, IN); p.px(7, 0, RB); p.px(2, 3, CR); } },   // a mask and its tube
    key:     { hold: false, icon: p => { p.rect(0, 1, 4, 4, IN); p.rect(1, 2, 2, 2, AM); p.px(1, 2, BT); p.rect(4, 2, 4, 2, IN); p.rect(4, 2, 3, 1, AM); p.rect(5, 4, 1, 2, IN); p.rect(7, 4, 1, 2, IN); p.px(5, 4, AM); } },   // a little brass key
    note:    { icon: p => { p.rect(0, 1, 8, 6, IN); p.rect(1, 2, 6, 4, WN); p.rect(1, 3, 6, 1, CR); p.rect(3, 1, 1, 6, AM); p.px(4, 2, AM); p.px(2, 0, AM); } },   // A NOTE: a small parcel wrapped in leather and tied (2026-12-13); held, set down, carried
    coconut: { hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, WN); p.px(3, 3, AM); p.px(5, 3, IN); } },
    wood:    { hold: false, icon: p => { p.rect(0, 2, 8, 2, IN); p.rect(1, 2, 6, 1, AM); p.rect(0, 5, 8, 2, IN); p.rect(1, 5, 6, 1, PE); p.px(7, 2, WN); p.px(0, 5, WN); p.px(3, 4, IN); p.px(5, 4, IN); } },
    /* the trail torch (Tom, 2026-12-06 and 12-07): a green bamboo cane with a frond bound to its tip; lit, the frond burns */
    ttorch:   { hold: false, icon: p => { p.rect(3, 3, 1, 5, EM); p.rect(4, 3, 1, 5, TL); p.px(3, 4, BT); p.px(3, 6, BT); p.rect(2, 0, 4, 3, IN); p.rect(3, 1, 2, 1, EM); } },
    ttorch_l: { hold: false, icon: p => { p.rect(3, 3, 1, 5, EM); p.rect(4, 3, 1, 5, TL); p.px(3, 4, BT); p.px(3, 6, BT); p.rect(2, 2, 4, 1, IN); p.rect(2, 0, 4, 2, RB); p.rect(3, 0, 2, 2, AM); p.px(3, 1, BT); } },
    torch:   { hold: false, icon: p => { p.rect(3, 2, 2, 6, IN); p.px(3, 4, WN); p.px(3, 6, WN); p.rect(2, 0, 4, 3, IN); p.rect(3, 1, 2, 1, AM); } },   // the tribal torch, cold
    torch_l: { hold: false, icon: p => { p.rect(3, 2, 2, 6, IN); p.px(3, 4, WN); p.px(3, 6, WN); p.rect(2, 2, 4, 1, IN); p.rect(2, 0, 4, 2, RB); p.rect(3, 0, 2, 2, AM); p.px(3, 1, BT); } },
    torch_x: { name: 'SNUFFED TORCH', hold: false, icon: p => { p.rect(3, 2, 2, 6, IN); p.px(3, 4, PW); p.px(3, 6, PW); p.rect(2, 1, 4, 2, IN); p.px(3, 0, LV); p.px(5, 0, LV); } },   // snuffed: it stays at Tribal for good (the show keeps them in the background)
    /* a palm frond (Tom, 2026-12-06: one kind only): a long green leaf on its rib */
    /* a screw pine leaf (voivoi): what the mat and the woven pillow are made of (Tom, 2026-12-08). A long sword of a leaf, folded
       once, paler than a frond, with the saw edge of the real one. */
    leaf:    { hold: false, icon: p => { [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([x, y]) => p.px(x, y, TL)); [[1, 7], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 1]].forEach(([x, y]) => p.px(x, y, MT)); [[0, 6], [2, 4], [4, 2], [6, 0]].forEach(([x, y]) => p.px(x, y, EM)); p.px(7, 2, EM); } },
    frond:   { hold: false, icon: p => { [[0, 6], [1, 5], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]].forEach(([x, y]) => p.px(x, y, WN)); [[1, 4], [2, 3], [3, 2], [4, 1], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [3, 6], [5, 4]].forEach(([x, y]) => p.px(x, y, EM)); p.px(1, 3, MT); p.px(3, 1, MT); p.px(4, 5, TL); p.px(6, 3, TL); p.px(7, 1, EM); } },
    /* a coconut husk (2026-12-10): a wedge of brown fibre, frayed at the edges; a trail torch burns one a night (stand-in) */
    husk:    { hold: false, icon: p => { p.rect(1, 2, 6, 4, IN); p.rect(2, 3, 4, 2, WN); p.px(3, 3, AM); p.px(5, 4, AM); [[0, 3], [7, 4], [2, 1], [5, 6], [1, 6], [6, 1]].forEach(([x, y]) => p.px(x, y, WN)); } },
    /* twine: a small hank of twisted hibiscus bark, pale, tied round the middle (2026-12-09) */
    twine:   { hold: false, icon: p => { p.rect(1, 2, 6, 5, IN); p.rect(2, 1, 4, 7, IN); p.rect(2, 2, 4, 5, BT); p.rect(2, 3, 4, 1, PE); p.rect(2, 5, 4, 1, PE); p.rect(3, 2, 1, 5, CR); p.rect(1, 4, 6, 1, WN); } },
    /* a loose stone, for ringing a fire pit (2026-12-09): rounded, grey-lilac like the island's rocks, lit from above */
    stone:   { hold: false, icon: p => { p.rect(1, 3, 6, 4, IN); p.rect(2, 2, 4, 6, IN); p.rect(2, 3, 4, 4, PW); p.rect(2, 3, 3, 1, LV); p.px(2, 4, LV); p.px(5, 6, IN); } },
    bamboo:  { hold: false, icon: p => { p.rect(1, 0, 2, 8, MT); p.rect(4, 0, 2, 8, MT); p.rect(1, 3, 2, 1, EM); p.rect(4, 5, 2, 1, EM); p.px(6, 1, EM); } },
    /* the host's catalogue (Tom, 2026-12-02): food, comfort, gear. Pictures and names only for now: they can be hidden, found and carried. */
    fish:    { hold: false, icon: p => { p.rect(0, 3, 6, 2, IN); p.rect(1, 2, 4, 4, IN); p.rect(1, 3, 4, 2, SK); p.rect(2, 4, 2, 1, CR); p.px(1, 3, IN); p.rect(6, 3, 1, 2, IN); p.px(6, 2, IN); p.px(7, 1, IN); p.px(6, 5, IN); p.px(7, 6, IN); } },
    grub:    { hold: false, icon: p => { p.rect(1, 2, 6, 4, IN); p.rect(0, 3, 8, 2, IN); p.rect(1, 3, 6, 2, CR); p.rect(2, 2, 4, 1, CR); p.px(2, 3, BT); p.px(4, 3, BT); p.px(6, 3, BT); p.px(1, 4, WN); p.px(0, 3, WN); p.rect(2, 5, 4, 1, PE); } },
    ctile:   { hold: false, icon: p => { p.rect(0, 1, 8, 7, IN); p.rect(1, 2, 6, 5, BT); p.rect(1, 2, 6, 1, CR); } },   // a blank tile of the tile hunt, in the hands (stand-in)
    buff:    { name: 'BUFF', hold: false, icon: p => { p.rect(0, 3, 8, 3, IN); p.rect(1, 4, 6, 1, CR); p.px(2, 4, SK); p.px(5, 4, SK); p.rect(6, 5, 2, 2, IN); p.px(6, 5, CR); } },   // a buff, dropped: a band of cloth with a loose tail (stand-in; one picture for every colour)
    wbuff:   { name: 'WRAPPED BUFF', hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(2, 2, 4, 4, BT); p.rect(1, 3, 6, 1, CR); p.rect(3, 1, 1, 6, CR); p.px(3, 0, CR); p.px(4, 0, CR); } },   // a buff wrapped in a leaf and tied (stand-in)
    crab:    { hold: false, icon: p => { p.rect(1, 4, 6, 3, IN); p.rect(2, 4, 4, 2, PE); p.px(0, 3, IN); p.px(7, 3, IN); p.px(0, 2, PE); p.px(7, 2, PE); p.px(1, 7, IN); p.px(3, 7, IN); p.px(4, 7, IN); p.px(6, 7, IN); p.px(3, 4, CR); p.px(5, 4, CR); } },   // (stand-in)
    clam:    { hold: false, icon: p => { p.rect(1, 3, 6, 4, IN); p.rect(2, 4, 4, 2, PE); p.rect(1, 5, 6, 1, IN); p.px(3, 3, PE); p.px(5, 3, PE); } },   // (stand-in, 2026-12-15)
    snail:   { hold: false, icon: p => { p.rect(0, 6, 8, 2, IN); p.rect(1, 6, 6, 1, PE); p.px(0, 4, IN); p.px(0, 5, IN); p.disc(4, 3, 3, IN); p.disc(4, 3, 2, AM); p.px(4, 3, WN); p.px(3, 2, BT); } },
    cassava: { hold: false, icon: p => { p.rect(0, 4, 4, 4, IN); p.rect(2, 2, 4, 4, IN); p.rect(4, 0, 4, 4, IN); p.rect(1, 5, 2, 2, WN); p.rect(3, 3, 2, 2, WN); p.rect(5, 1, 2, 2, WN); p.px(6, 1, CR); p.px(2, 5, PE); } },
    chicken: { hold: false, icon: p => { p.disc(3, 3, 3, IN); p.disc(3, 3, 2, PE); p.px(2, 2, BT); p.px(3, 4, AM); p.rect(5, 5, 3, 3, IN); p.px(5, 5, CR); p.px(6, 6, CR); p.px(7, 6, CR); p.px(6, 7, CR); } },
    egg:     { hold: false, icon: p => { p.rect(3, 0, 2, 1, IN); p.rect(2, 1, 4, 1, IN); p.rect(1, 2, 6, 4, IN); p.rect(2, 6, 4, 1, IN); p.rect(3, 7, 2, 1, IN); p.rect(3, 1, 2, 1, CR); p.rect(2, 2, 4, 4, CR); p.rect(3, 6, 2, 1, CR); p.px(3, 2, BT); p.px(5, 5, BT); } },
    blanket: { hold: false, icon: p => { p.rect(0, 1, 8, 6, IN); p.rect(1, 2, 6, 4, RB); p.rect(1, 3, 6, 1, BT); p.rect(1, 5, 6, 1, WN); } },
    pillow:  { hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(0, 2, 8, 4, IN); p.rect(1, 2, 6, 4, CR); p.rect(2, 3, 4, 2, LV); p.px(1, 2, IN); p.px(6, 2, IN); p.px(1, 5, IN); p.px(6, 5, IN); } },
    /* stand-ins (2026-12-11): the woven pillow, a small green-brown cushion with its weave showing; a mat rolled up, as it is carried in the hands */
    wpillow: { hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(0, 2, 8, 4, IN); p.rect(1, 2, 6, 4, AM); p.rect(1, 3, 6, 1, LV); p.rect(1, 5, 6, 1, WN); p.px(3, 2, WN); p.px(5, 4, WN); } },
    mat:     { hold: false, icon: p => { p.rect(0, 2, 8, 4, IN); p.rect(1, 3, 6, 2, AM); p.rect(2, 3, 1, 2, WN); p.rect(5, 3, 1, 2, WN); p.px(0, 3, CR); p.px(7, 4, CR); } },
    tarp:    { hold: false, icon: p => { p.rect(0, 1, 8, 6, IN); p.rect(1, 2, 6, 4, SA); p.rect(1, 4, 6, 1, SK); p.px(1, 2, CR); p.px(6, 2, CR); p.px(1, 5, CR); p.px(6, 5, CR); } },
    machete: { hold: false, icon: p => { [[7, 0], [6, 1], [5, 2], [4, 3], [3, 4]].forEach(q => { p.px(q[0], q[1], IN); p.px(q[0] - 1, q[1], LV); p.px(q[0] - 1, q[1] + 1, CR); }); p.px(7, 1, IN); p.px(2, 4, IN); p.px(3, 5, IN); p.px(1, 6, WN); p.px(2, 5, WN); p.px(0, 7, IN); p.px(1, 7, IN); p.px(0, 6, IN); } },
    sword:   { hold: false, icon: p => { [[7, 0], [6, 1], [5, 2], [4, 3], [3, 4]].forEach(q => { p.px(q[0], q[1], 19); });   /* (19: his sword grey, src/palette.js) */ p.px(7, 1, IN); p.px(6, 2, IN); p.px(5, 3, IN); p.px(4, 4, IN); p.px(1, 4, 17); p.px(2, 5, 17); p.px(3, 6, 17); p.px(2, 4, 19); p.px(3, 5, 19); p.px(1, 6, 17); p.px(0, 7, 16); p.px(1, 7, 16); } },   // the host's rapier: a thin blade, a silver hilt (Tom, 2026-12-03)
    pot:     { hold: false, icon: p => { p.rect(3, 0, 2, 1, IN); p.px(2, 1, IN); p.px(5, 1, IN); p.rect(0, 2, 8, 1, IN); p.rect(1, 3, 6, 5, IN); p.rect(2, 3, 4, 4, PW); p.px(2, 3, LV); p.px(2, 4, LV); } },
    /* the flint rock (Tom, 2026-12-07: "totally unique, like a flint rock, black, maybe with a little bit of shine to it. And a little bit of jagged") */
    flintrock: { hold: false, icon: p => { [[3, 0, 2], [2, 1, 4], [1, 2, 6], [0, 3, 7], [0, 4, 8], [1, 5, 7], [1, 6, 5], [3, 7, 2]].forEach(([x, y, w]) => p.rect(x, y, w, 1, IN)); p.px(6, 1, IN); p.px(3, 2, CR); p.px(2, 3, CR); p.px(3, 3, PW); p.px(5, 4, PW); p.px(6, 5, LV); } },
    flintrock_g: { hold: false, icon: p => { [[3, 0, 2], [2, 1, 4], [1, 2, 6], [0, 3, 7], [0, 4, 8], [1, 5, 7], [1, 6, 5], [3, 7, 2]].forEach(([x, y, w]) => p.rect(x, y, w, 1, IN)); p.px(6, 1, IN); p.px(3, 2, CR); p.px(2, 3, CR); p.px(3, 3, PW); p.px(5, 4, PW); p.px(6, 5, LV); } },   // a flint rock the host gave: the same rock, but no other turns up when it is spent
    flint:   { hold: false, icon: p => { p.rect(0, 3, 5, 5, IN); p.rect(1, 4, 3, 3, PW); p.px(1, 4, LV); p.rect(4, 2, 3, 2, IN); p.px(5, 2, LV); p.px(6, 0, AM); p.px(7, 1, BT); p.px(5, 0, RB); p.px(7, 3, AM); } },
    /* a container in the hands (Tom, 2026-12-04: a player can carry one): the same four, small */
    sack:     { hold: false, icon: p => { p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, BT); p.rect(1, 4, 6, 3, IN); p.rect(2, 4, 4, 3, BT); p.rect(2, 6, 4, 1, AM); p.rect(3, 0, 2, 2, IN); p.rect(2, 2, 4, 1, WN); p.px(3, 4, CR); } },
    chair:    { name: 'CHAIR', hold: false, icon: p => { p.rect(1, 0, 1, 8, IN); p.rect(6, 0, 1, 8, IN); p.rect(1, 1, 6, 1, WN); p.rect(1, 3, 6, 1, WN); p.rect(1, 5, 6, 2, AM); p.rect(1, 5, 6, 1, IN); } },   // a chair, carried (2026-12-13)
    crate:    { hold: false, icon: p => { p.rect(0, 1, 8, 7, IN); p.rect(1, 2, 6, 5, AM); p.rect(1, 4, 6, 1, WN); p.px(1, 2, WN); p.px(6, 2, WN); p.px(1, 6, WN); p.px(6, 6, WN); p.rect(1, 1, 6, 1, BT); } },
    basket_s: { hold: false, icon: p => { p.rect(1, 3, 6, 5, IN); p.rect(2, 4, 4, 3, AM); p.rect(1, 5, 6, 1, BT); p.px(3, 6, WN); p.px(5, 6, WN); p.rect(2, 3, 4, 1, CR); } },
    basket_l: { hold: false, icon: p => { p.rect(0, 3, 8, 5, IN); p.rect(1, 4, 6, 3, AM); p.rect(0, 5, 8, 1, BT); p.px(2, 6, WN); p.px(4, 6, WN); p.px(6, 6, WN); p.rect(1, 3, 6, 1, CR); p.rect(2, 0, 1, 3, IN); p.rect(5, 0, 1, 3, IN); p.rect(3, 0, 2, 1, IN); } },
    /* the canteen (Tom, 2026-12-04): a round flask with a cap and a strap; water shows in it when it is full */
    /* the map (Tom, 2026-12-06): a folded sheet, white edge, a little land and sea, a red dot */
    map:       { hold: false, icon: p => { p.rect(0, 1, 8, 6, IN); p.rect(1, 2, 6, 4, CR); p.rect(1, 2, 2, 4, SA); p.rect(3, 3, 3, 2, MT); p.px(5, 4, RB); p.px(3, 2, PW); p.px(3, 5, PW); p.px(0, 0, IN); p.px(7, 7, IN); } },
    canteen:   { hold: false, icon: p => { p.rect(3, 0, 2, 2, IN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, PW); p.px(2, 3, CR); p.px(6, 1, IN); p.px(7, 2, IN); } },
    /* THE BUCKET (2026-12-13): a wooden pail with a rope handle; water shows in it, half or full */
    bucket:    { hold: false, icon: p => { p.rect(1, 0, 6, 1, WN); p.px(1, 1, WN); p.px(6, 1, WN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, AM); p.rect(2, 5, 4, 1, WN); } },
    bucket_1:  { hold: false, icon: p => { p.rect(1, 0, 6, 1, WN); p.px(1, 1, WN); p.px(6, 1, WN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, AM); p.rect(2, 5, 4, 2, TL); } },
    bucket_2:  { hold: false, icon: p => { p.rect(1, 0, 6, 1, WN); p.px(1, 1, WN); p.px(6, 1, WN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, TL); p.rect(2, 3, 4, 1, SK); } },
    /* THE HAMMOCK, rolled up (2026-12-13): a bundle of netting with its two ropes */
    firekit:   { hold: false, icon: p => { p.rect(0, 5, 8, 3, WN); p.rect(1, 1, 1, 5, IN); p.rect(6, 1, 1, 5, IN); p.rect(1, 1, 6, 1, CR); p.rect(3, 4, 2, 2, RB); p.px(4, 3, AM); } },   // the fire-making kit: two posts, a rope, a little fire
    hammock:   { hold: false, icon: p => { p.rect(0, 3, 8, 3, IN); p.rect(1, 3, 6, 2, PE); p.px(2, 4, CR); p.px(4, 4, CR); p.px(6, 4, CR); p.px(0, 2, WN); p.px(7, 2, WN); p.px(0, 6, WN); p.px(7, 6, WN); } },
    canteen_f: { hold: false, icon: p => { p.rect(3, 0, 2, 2, IN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, TL); p.rect(2, 3, 4, 1, CR); p.px(3, 5, CR); p.px(6, 1, IN); p.px(7, 2, IN); } },
    rice:    { hold: false, icon: p => { p.rect(1, 4, 6, 3, IN); p.rect(2, 3, 4, 1, IN); p.rect(0, 5, 8, 2, IN); p.rect(1, 5, 6, 1, CR); p.rect(2, 4, 4, 1, CR); p.rect(1, 6, 6, 1, LV); p.px(3, 3, CR); p.px(2, 5, LV); p.px(5, 4, LV); p.px(4, 6, CR); } },   // a small heap of grains
    /* the bamboo pole a player makes (Tom, 2026-12-09): a cane corner to corner, a line hanging from its tip, a red float */
    pole: { hold: false, icon: p => { [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]].forEach(q => p.px(q[0], q[1], q[0] % 3 === 2 ? IN : BT)); p.px(7, 0, BT); p.rect(7, 1, 1, 4, CR); p.px(7, 5, RB); p.px(7, 6, RB); } },
    /* the twine net a player makes (Tom, 2026-12-09): a square of knotted mesh, two floats on its top line */
    net: { hold: false, icon: p => { p.rect(0, 1, 8, 1, WN); p.px(1, 0, RB); p.px(6, 0, RB); [2, 4, 6].forEach(y => p.rect(0, y + 1, 8, 1, CR)); [1, 3, 5].forEach(y => [1, 4, 7].forEach(x => p.px(x, y + 1, CR))); [2, 4, 6].forEach(y => [0, 3, 6].forEach(x => p.px(x, y + 1, PW))); } },
    fishgear: { hold: false, icon: p => { [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3]].forEach(q => p.px(q[0], q[1], WN)); p.px(5, 2, IN); p.px(6, 1, LV); p.px(7, 0, LV); p.px(5, 0, LV); p.px(5, 1, IN); p.px(7, 2, LV); p.px(6, 2, IN); p.px(1, 7, IN); p.px(0, 6, IN); } }
  });
  G.ISLAND_ART.flintrock_g = G.ISLAND_ART.flintrock;
  /* cooked food, and a coconut that has been opened: the same picture with a mark (two wisps of steam; the white of the nut) */
  const steamed = id => p => { G.items[id].icon(p); p.px(6, 0, CR); p.px(7, 1, CR); p.px(5, 1, CR); };
  G.defineItems({
    fish_c: { hold: false, icon: steamed('fish') },   grub_c: { hold: false, icon: steamed('grub') }, snail_c: { hold: false, icon: steamed('snail') }, clam_c: { hold: false, icon: steamed('clam') }, crab_c: { hold: false, icon: steamed('crab') },   // dried: the fish with its scored, dried flank
    cassava_c: { hold: false, icon: steamed('cassava') }, egg_c: { hold: false, icon: steamed('egg') },
    chicken_c: { hold: false, icon: steamed('chicken') }, rice_c: { hold: false, icon: steamed('rice') },
    coconut_h: { hold: false, icon: p => { p.disc(4, 4, 2, IN); p.disc(4, 4, 1, AM); p.px(3, 3, WN); p.px(4, 5, IN); } },   // husked: smaller and paler, the brown shell bare (stand-in)
    coconut_o: { hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, WN); p.rect(3, 3, 3, 2, CR); p.px(4, 5, CR); } }
  });
  /* ---------------- WHAT PEOPLE WEAR, THE TRIBE BOATS, THE FILM OF THE ARRIVAL (moved here from data.js, 2026-12-09: the three drawers) ---------------- */
  const C = G.C;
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
  /* ZORRO IN A BOAT OR ON A RAFT: his own picture (art_zorro.js), then the boat or the raft drawn round him as for anyone (data.js, game_raft.js) */
  G.survivorZorroDraw = base => function (p, dir, f, st) { const rows = G.drawnRows && G.drawnRows('person/' + base + '/' + dir + '/' + (f || 0)); if (rows) G.rowsToGrid(rows).forEach((r, y) => r.forEach((c, x) => { if (c >= 0) p.px(x, y, c); }));
    (st.addons || []).forEach(a => { const n = Array.isArray(a) ? a[0] : a; if (n !== 'zorro' && G.ADDONS[n]) G.ADDONS[n](p, dir, f, { top: 0, bodyY: 9, kid: false, small: false, side: dir === 'left' || dir === 'right', pose: 'walk', parts: {} }, Array.isArray(a) ? a[1] : undefined); }); };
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
  /* THE RAFT, RIDDEN (game_raft.js; Tom, 2026-12-12: "when you build the raft, it just comes with the paddles ... they just paddle
     themselves technically and your character just kind of sits there"). Bamboo poles lashed side by side under the person, a paddle on
     each side that dips in turn as it moves. */
  /* THE SNORKEL, WORN (Tom, 2026-12-12, 18:49: "Yep. Exactly."): a mask over the eyes and the tube up one side; from behind, the strap */
  G.addAddon('mask', function (p, dir, f, m) {
    const t = m.top, L = dir === 'left';
    if (dir === 'up') { p.rect(4, t + 3, 8, 1, C.IN); p.rect(11, Math.max(0, t - 1), 1, 4, C.IN); p.px(11, Math.max(0, t - 1), C.RB); return; }
    if (dir === 'down') { p.rect(5, t + 2, 6, 3, C.IN); p.rect(6, t + 3, 1, 1, C.SK); p.rect(9, t + 3, 1, 1, C.SK); p.px(7, t + 3, C.SK); p.px(8, t + 3, C.SK); p.rect(11, Math.max(0, t - 1), 1, 5, C.IN); p.px(11, Math.max(0, t - 1), C.RB); return; }
    const x = L ? 4 : 9; p.rect(x, t + 2, 3, 3, C.IN); p.px(x + 1, t + 3, C.SK); const tx = L ? 9 : 6; p.rect(tx, Math.max(0, t - 1), 1, 5, C.IN); p.px(tx, Math.max(0, t - 1), C.RB);
  });
  G.addAddon('raft', function (p, dir, f, m) {
    const y = m.bodyY + 5, side = dir === 'left' || dir === 'right';
    p.rect(0, y, 16, 6, C.IN); for (let k = 0; k < 4; k++) p.rect(1 + k * 4, y + 1, 3, 4, k % 2 ? C.AM : C.BT); p.rect(0, y + 2, 16, 1, C.WN);   // the poles and a lashing across
    const dip = f ? 1 : 0;                                                                                       // the paddles: one down while the other is up
    if (side) { p.rect(3, y - 3 + dip, 1, 4, C.WN); p.rect(2, y + 1 + dip, 3, 2, C.WN); p.rect(12, y - 3 + (1 - dip), 1, 4, C.WN); p.rect(11, y + 1 + (1 - dip), 3, 2, C.WN); }
    else { p.rect(0, y - 2 + dip, 1, 5, C.WN); p.rect(0, y + 3 + dip, 2, 2, C.WN); p.rect(15, y - 2 + (1 - dip), 1, 5, C.WN); p.rect(14, y + 3 + (1 - dip), 2, 2, C.WN); }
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
  /* ---------------- THE PICTURES THE RULES ASK FOR (the three drawers: Tom, 2026-12-09) ----------------
     Numbers are in catalog.js. Rules are in data.js and crew.js. What things look like is here. A rule never draws: it works out what
     is so (where, how full, which frame) and asks for the picture by name: G.SURVIVOR_VIEW.name(...). To change a look, change it
     here; the rule does not know or care. Each one says what it is handed. (Plan and what is left to move: DRAWERS.md.) */
  /* what the boat ride passes (used by boatRide, below) */
  function isle(x, palms) {                       // a low island seen from the sea: sand, a green crown, a palm or two
    G.rect(x, 52, 64, 6, BT); G.rect(x + 4, 50, 56, 2, BT); G.rect(x + 8, 42, 46, 8, EM); G.rect(x + 14, 38, 30, 4, EM); G.rect(x + 8, 49, 46, 1, MT);
    palms.forEach(px => { G.rect(x + px, 30, 2, 14, WN); G.rect(x + px - 5, 29, 12, 2, EM); G.rect(x + px - 3, 27, 8, 2, EM); G.px(x + px - 6, 31, EM); G.px(x + px + 7, 31, EM); });
  }
  function beach(x, right) {                      // a shore close by: wet sand at the waterline, dry sand, then green and a palm
    const w = 60, x0 = right ? x : x - w;
    G.rect(x0, 70, w, 74, BT); G.rect(right ? x0 : x0 + w - 4, 70, 4, 74, SK);                          // the sand, its wet edge
    for (let i = 0; i < 9; i++) G.rect(right ? x0 + 8 + (i * 13) % 50 : x0 + 4 + (i * 13) % 50, 78 + (i * 17) % 60, 2, 1, PE);
    G.rect(right ? x0 + 26 : x0, 62, 34, 10, EM); G.rect(right ? x0 + 30 : x0, 58, 30, 4, EM);
    const px = right ? x0 + 40 : x0 + 22; G.rect(px, 40, 2, 24, WN); G.rect(px - 7, 38, 16, 2, EM); G.rect(px - 4, 36, 10, 2, EM); G.px(px - 8, 40, EM); G.px(px + 9, 40, EM);
  }
  function pier(x) {                               // a wooden pier on posts, running out from the shore to meet the boat
    G.rect(x + 30, 70, 60, 74, BT); G.rect(x + 30, 70, 4, 74, SK); G.rect(x + 40, 62, 50, 10, EM);         // the shore behind it
    G.rect(x, 104, 44, 5, WN); G.rect(x, 103, 44, 1, BT); for (let i = 0; i < 6; i++) G.rect(x + 2 + i * 8, 104, 1, 5, IN);   // the planks
    for (let i = 0; i < 3; i++) G.rect(x + 4 + i * 16, 109, 3, 14, WN);                                         // the posts down into the water
  }
  function parchment(SH, ink, name) { const x = SH.x, y = SH.y, PW2 = SH.w, PH2 = SH.h;   // a parchment, so many pen dots wide and high, drawn at x, y: what is written on it, or a name set in type
    G.rect(x - 6, y - 6, PW2 * 2 + 12, PH2 * 2 + 12, AM); G.rect(x - 4, y - 4, PW2 * 2 + 8, PH2 * 2 + 8, BT); G.rect(x - 4, y + PH2 * 2 + 2, PW2 * 2 + 8, 2, PE);
    if (ink && ink.length) ink.forEach(n => G.rect(x + (n % PW2) * 2, y + Math.floor(n / PW2) * 2, 2, 2, IN)); else if (name) G.textCenter(name, y + PH2 - 8, IN, 2); }
  const ghost = {};
  /* POSES MADE FROM THE BODY'S OWN PICTURES (the arm over walking legs, the crouch, arms up, no hands): moved whole from
     moves.js, 2026-12-09. moves.js chooses which; these make the picture. */
  G.SURVIVOR_POSES = (function () {
  const pairs = new WeakMap(), low = new WeakMap();
  function armOver(top, legs) {                          // the top twelve rows of one picture over the bottom four of another
    let m = pairs.get(top); if (!m) pairs.set(top, m = new WeakMap());
    let c = m.get(legs);
    if (!c) { const s = G.makeCanvas(16, 16); s.x.drawImage(legs, 0, 0); s.x.clearRect(0, 0, 16, 12); s.x.drawImage(top, 0, 0, 16, 12, 0, 0, 16, 12); c = s.c; m.set(legs, c); }
    return c;
  }
  const lowKick = new WeakMap();
  function foldedKick(im) {                              // crouched and kicking: fold the body but keep the bottom five rows whole, where the kicking foot is
    let c = lowKick.get(im);
    if (!c) { const s = G.makeCanvas(16, 16); s.x.drawImage(im, 0, 0, 16, 8, 0, 3, 16, 8); s.x.drawImage(im, 0, 11, 16, 5, 0, 11, 16, 5); c = s.c; lowKick.set(im, c); }
    return c;
  }
  function folded(im) {
    let c = low.get(im);
    if (!c) { const s = G.makeCanvas(16, 16); s.x.drawImage(im, 0, 0, 16, 8, 0, 4, 16, 8); s.x.drawImage(im, 0, 12, 16, 4, 0, 12, 16, 4); c = s.c; low.set(im, c); }
    return c;
  }
  /* HOLDING UP (Tom, 2026-12-02: "make sure the visual is very clean and the holding looks good per industry standard").
     The way the classic top-down games show a thing being carried: both arms straight up beside the head, the hands at the top,
     and the thing resting on them, right on top of the head (no gap, and no bob of its own: it moves only as he does). Seen
     from the side, the near arm only. The arms are thin (one dot of sleeve, one of outline) like the punching arm. */
  const up = new WeakMap();
  function armsUp(im, style, dir) {
    let m = up.get(im); if (!m) up.set(im, m = {});
    if (m[dir]) return m[dir];
    const s = G.makeCanvas(16, 16), p = s.p, P = G.partsOf('person'), top = style.small ? P.headTop.small : style.kid ? P.headTop.kid : P.headTop.adult, by = top + P.headToBody;
    const skin = style.skin == null ? G.C.PE : style.skin, cloth = style.cloth == null ? G.C.PW : style.cloth, IN = G.C.IN, side = dir === 'left' || dir === 'right';
    s.x.drawImage(im, 0, 0);
    [3, 12].forEach(x => s.x.clearRect(x, by, 1, 5));                     // hands that hung or pumped beside the body
    if (side) { const near = dir === 'left' ? 5 : 10; p.px(near, by + 2, cloth); } else { p.px(4, by + 2, IN); p.px(11, by + 2, IN); }   // the hanging hands go: the body's outline (or the sleeve) is back
    const arm = (x, out) => { p.rect(out, top + 1, 1, by - top, IN); p.rect(x, top + 2, 1, by - top - 1, cloth); p.px(x, top + 1, skin); p.px(out, top, IN); p.px(x, top, IN); };
    if (!side || dir === 'left') arm(3, 2);
    if (!side || dir === 'right') arm(12, 13);
    return (m[dir] = s.c);
  }
  const bare = new WeakMap();
  function noHands(im, style, dir) {                     // VeggieTales: no hands at all, the thing floats beside him
    let m = bare.get(im); if (!m) bare.set(im, m = {}); if (m[dir]) return m[dir];
    const s = G.makeCanvas(16, 16), p = s.p, P = G.partsOf('person'), top = style.small ? P.headTop.small : style.kid ? P.headTop.kid : P.headTop.adult, by = top + P.headToBody;
    const cloth = style.cloth == null ? G.C.PW : style.cloth, side = dir === 'left' || dir === 'right';
    s.x.drawImage(im, 0, 0); [3, 12].forEach(x => s.x.clearRect(x, by, 1, 5));
    if (side) p.px(dir === 'left' ? 5 : 10, by + 2, cloth); else { p.px(4, by + 2, G.C.IN); p.px(11, by + 2, G.C.IN); }
    return (m[dir] = s.c);
  }
    return { armOver, foldedKick, folded, armsUp, noHands };
  })();
  let nightDs = null, nightCv = null; const SHAPES = {};
  const shapeOf = item => { if (SHAPES[item]) return SHAPES[item]; const c = document.createElement('canvas'); c.width = 8; c.height = 8; const x = c.getContext('2d'); x.drawImage(G.itemIcon(item), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(20,22,40,0.55)'; x.fillRect(0, 0, 8, 8); return (SHAPES[item] = c); };
  G.SURVIVOR_VIEW = {
    /* THE SHELTER'S INSIDE VIEW (2026-12-11), a stand-in picture: the underside of the frond roof, bamboo posts, the floor of poles, and each
       bed: its mat (if one lies there) and its owner's name; one lying there now is drawn asleep on it. Worn roof: light comes through. */
    /* THE HUT'S ROOM (stand-in art; the rules: data.js, THE HUT IS A ROOM). m: W, H, door, look, me, mats, people. A frond wall at the back, a
       plank floor, the doorway in the near wall. Each mat is drawn a little smaller than its square, so a thin strip of floor always shows
       between two (Tom, 2026-12-11: "the little gap is fine"). No words: the room is the surprise. */
    room(m) { const C2 = G.C, fw = m.W * 16, fh = m.H * 16, ox = Math.round((160 - fw) / 2), oy = 34;
      G.rect(0, 0, 160, 144, C2.IN);
      G.rect(ox - 8, oy - 24, fw + 16, 24, C2.MT); for (let x = ox - 8; x < ox + fw + 8; x += 8) { G.rect(x, oy - 22, 6, 17, C2.EM); G.rect(x + 2, oy - 6, 2, 4, C2.EM); }   // the back wall: fronds
      for (let k = 0; k < m.look * 6; k++) G.rect(ox + (k * 37) % (fw - 4), oy - 21 + (k * 11) % 15, 3, 2, C2.CR);   // (light through a worn roof)
      G.rect(ox, oy, fw, fh, C2.WN); for (let y = 0; y < m.H; y++) { G.rect(ox, oy + y * 16 + 15, fw, 1, C2.AM); for (let x = (y % 2) * 24 + 12; x < fw; x += 48) G.rect(ox + x, oy + y * 16, 1, 15, C2.AM); }   // the floor: planks
      G.rect(ox - 8, oy - 2, fw + 16, 2, C2.AM); G.rect(ox - 8, oy, 8, fh + 8, C2.MT); G.rect(ox + fw, oy, 8, fh + 8, C2.MT); G.rect(ox - 6, oy, 2, fh + 8, C2.EM); G.rect(ox + fw + 4, oy, 2, fh + 8, C2.EM);   // the side walls
      const dx = ox + m.door.x * 16; G.rect(ox - 8, oy + fh, fw + 16, 8, C2.MT); for (let x = ox - 8; x < ox + fw + 8; x += 8) G.rect(x, oy + fh + 1, 6, 6, C2.EM);                                               // the near wall
      G.rect(dx - 1, oy + fh, 18, 8, C2.AM); G.rect(dx, oy + fh, 16, 24, C2.PE); G.rect(dx, oy + fh, 16, 2, C2.WN);                                                                                              // the doorway, and the sand outside it
      m.mats.forEach(q => { const x = ox + q.x * 16, y = oy + q.y * 16, flat = q.d === 'left' || q.d === 'right';
        G.rect(x + 1, y + 1, 14, 14, q.mine ? C2.CR : C2.IN); G.rect(x + 2, y + 2, 12, 12, C2.MT);
        for (let k = 4; k < 13; k += 3) { if (flat) G.rect(x + k, y + 2, 1, 12, C2.EM); else G.rect(x + 2, y + k, 12, 1, C2.EM); }
        if (q.pillow) { const c = q.pillow === 'pillow' ? C2.CR : C2.AM, r = q.d === 'up' ? [3, 2, 10, 4] : q.d === 'down' ? [3, 10, 10, 4] : q.d === 'left' ? [2, 3, 4, 10] : [10, 3, 4, 10]; G.rect(x + r[0], y + r[1], r[2], r[3], C2.IN); G.rect(x + r[0] + 1, y + r[1] + 1, r[2] - 2, r[3] - 2, c); } });
      const body = q => { const x = ox + q.x * 16 + (q.step ? q.step[0] * q.off : 0), y = oy + q.y * 16 + (q.step ? q.step[1] * q.off : 0);
        if (q.lying) { const h = q.dir === 'up' ? [5, 2, 6, 5, 4, 7, 8, 7] : q.dir === 'down' ? [5, 9, 6, 5, 4, 2, 8, 7] : q.dir === 'left' ? [2, 5, 5, 6, 7, 4, 7, 8] : [9, 5, 5, 6, 2, 4, 7, 8];   // lying on the mat, head where the mat's head is
          G.rect(x + h[4], y + h[5], h[6], h[7], C2.PW); G.rect(x + h[0], y + h[1], h[2], h[3], C2.PE); return; }
        const c = q.style ? G.sprite(q.style, q.dir, q.step ? 1 + (q.leg & 1) : 0) : null; if (c) { G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(c, x, y + 16 - c.height); } else { G.rect(x + 5, y + 1, 6, 6, C2.PE); G.rect(x + 4, y + 7, 8, 8, C2.PW); } };
      m.people.concat([m.me]).sort((a, b) => a.y - b.y).forEach(body); },
    inside(m) { const C2 = G.C; G.rect(0, 0, 160, 144, C2.IN); G.rect(0, 0, 160, 34, C2.MT); for (let x = -8; x < 168; x += 8) { G.rect(x, 8, 6, 22, C2.EM); G.rect(x + 2, 28, 2, 6, C2.EM); }
      for (let k = 0; k < m.look * 6; k++) G.rect(12 + (k * 37) % 136, 4 + (k * 11) % 24, 3, 2, C2.CR);   // (light through a worn roof)
      [6, 150].forEach(x => G.rect(x, 30, 4, 100, C2.WN)); G.rect(0, 30, 160, 4, C2.AM); G.rect(0, 112, 160, 32, C2.WN); for (let y = 114; y < 144; y += 4) G.rect(0, y, 160, 1, C2.AM);
      if (m.beds.length > 4) {                                   // THE HUT: a bed for every mat, seven to a row (stand-in): the mat, who lies on it, the pack set down beside it, the name's first letters
        m.beds.forEach((b, i) => { const x = 4 + (i % 7) * 22, y = 40 + Math.floor(i / 7) * 36; if (i === m.sel) G.rect(x - 1, y - 1, 22, 26, C2.CR); G.rect(x, y, 20, 24, C2.AM); G.rect(x + 1, y + 1, 18, 22, C2.WN);
          if (b.who) { G.rect(x + 2, y + 2, 16, 20, C2.MT); for (let yy = y + 4; yy < y + 21; yy += 4) G.rect(x + 3, yy, 14, 1, C2.EM);
            if (b.here) { G.rect(x + 6, y + 4, 6, 6, C2.PE); G.rect(x + 5, y + 10, 10, 9, C2.PW); }
            if (b.pillow) { G.rect(x + 4, y + 2, 12, 5, C2.IN); G.rect(x + 5, y + 3, 10, 3, b.pillow === 'pillow' ? C2.CR : C2.AM); }   // a pillow on this bed (the real one pale, the woven one straw)
            if (b.pack) { G.rect(x + 13, y + 15, 6, 7, C2.IN); G.rect(x + 14, y + 16, 4, 5, C2.BT || C2.AM); }
            G.text(b.who.replace(/[^A-Za-z0-9]/g, '').slice(0, 3), x + 1, y + 26, C2.CR); } });
        G.text(m.beds.filter(b => b.who).length + ' OF ' + m.beds.length, 6, 132, C2.SK); G.text(G.btn('B') + ' OUT', 160 - 8 - (G.btn('B').length + 4) * 6, 132, C2.SK); return; }
      const n = m.beds.length, w = 40, gap = (160 - n * w) / (n + 1);
      m.beds.forEach((b, i) => { const x = Math.round(gap + i * (w + gap)), y = 70; G.rect(x, y, w, 36, C2.AM); G.rect(x + 1, y + 1, w - 2, 34, C2.WN);
        if (b.who) { G.rect(x + 3, y + 4, w - 6, 28, C2.MT); for (let yy = y + 6; yy < y + 30; yy += 4) G.rect(x + 4, yy, w - 8, 1, C2.EM);
          if (b.pillow) { G.rect(x + 9, y + 4, w - 18, 7, C2.IN); G.rect(x + 10, y + 5, w - 20, 5, b.pillow === 'pillow' ? C2.CR : C2.AM); }
          if (b.here) { G.rect(x + 12, y + 8, 8, 8, C2.PE); G.rect(x + 11, y + 16, 18, 10, C2.PW); G.rect(x + 13, y + 10, 2, 1, C2.IN); G.rect(x + 17, y + 10, 2, 1, C2.IN); }
          G.text(b.who.slice(0, 6), x + 2, y + 40, C2.CR); } else G.text('FREE', x + 8, y + 40, C2.SK); });
      G.text(G.btn('B') + ' OUT', 160 - 8 - (G.btn('B').length + 4) * 6, 132, C2.SK); },
    /* THE TILE HUNT AND THE JOURNEY DIG (2026-12-11), stand-in pictures. The rope round a play area: stakes every four tiles and a
       sagging rope between them (Tom, 04:28: "Rope"). a and b: the screen spots of the area's top-left and bottom-right tiles. */
    rope(a, b) { const C2 = G.C, x0 = a.x, y0 = a.y, x1 = b.x + 16, y1 = b.y + 16, sag = (n, i) => Math.round(Math.sin(Math.PI * (i % 64) / 64) * 2);
      const stake = (x, y) => { if (x < -4 || x > 164 || y < -12 || y > 148) return; G.rect(x - 1, y - 7, 3, 9, C2.IN); G.rect(x, y - 6, 1, 7, C2.WN); };
      for (let x = Math.max(x0, -2); x <= Math.min(x1, 162); x++) { const i = x - x0; [y0, y1].forEach(y => { if (y > -4 && y < 148) G.rect(x, y - 3 + sag(0, i), 1, 1, C2.WN); }); }
      for (let y = Math.max(y0, -2); y <= Math.min(y1, 146); y++) { const i = y - y0; [x0, x1].forEach(x => { if (x > -4 && x < 164) G.rect(x + sag(0, i), y - 3, 1, 1, C2.WN); }); }
      for (let x = x0; x <= x1; x += 64) { stake(x, y0); stake(x, y1); } for (let y = y0; y <= y1; y += 64) { stake(x0, y); stake(x1, y); } },
    /* THE CALLER'S PERCH (Tom, 2026-12-11, 03:35: "one player with a more zoomed out view where he can see the tiles"): the whole roped
       area from above, his tribe's tiles with their numbers, his tribemates as dots, and the board along the bottom with what is in it. */
    perch(m) { const C2 = G.C, s = Math.min(150 / m.W, 100 / m.H), ox = Math.round((160 - m.W * s) / 2), oy = 6, X = x => ox + (x - m.x0) * s, Y = y => oy + (y - m.y0) * s;
      G.rect(0, 0, 160, 144, C2.IN); G.rect(ox - 2, oy - 2, m.W * s + 4, m.H * s + 4, C2.WN); G.rect(ox, oy, m.W * s, m.H * s, C2.BT);
      m.others.forEach(q => G.rect(X(q.x), Y(q.y), 2, 2, C2.PE));
      m.mates.forEach(q => { G.rect(X(q.x) - 1, Y(q.y) - 1, 3, 3, q.me ? C2.CR : C2.IN); });
      m.tiles.forEach(q => { const x = Math.round(X(q.x)), y = Math.round(Y(q.y)); G.rect(x - 1, y - 1, 3, 3, m.color); G.text(String(q.n), x + 2, y - 4, C2.IN); });
      const n = m.slots.length, w = Math.min(15, Math.floor(156 / Math.max(1, n))), bx = Math.round((160 - n * w) / 2), by = 116;
      m.slots.forEach((q, i) => { G.rect(bx + i * w, by, w - 1, 14, C2.WN); G.rect(bx + i * w + 1, by + 1, w - 3, 12, q.tile ? m.color : C2.BT); if (q.tile) G.text(String(q.tile), bx + i * w + (q.tile > 9 ? 1 : 4), by + 3, C2.CR); });
      for (let i = 0; i < n; i++) G.text(String(i + 1), bx + i * w + (i + 1 > 9 ? 1 : 4), by + 16, C2.SK); },
    /* the dig's clock, top right; and who has the floor, top middle (the host's floor buttons, 2026-12-11) */
    /* a tile's number, shown over it while it lies face up (the host turned it) */
    pillowOn(at, item) { const ic = G.itemIcon(item); if (ic) G.ctx.drawImage(ic, Math.round(at.x + 4), Math.round(at.y)); },   // a pillow lying on a laid mat, at its head (stand-in: the pillow's own picture)
    face(at, n) { const C2 = G.C, str = String(n), w = str.length * 6 + 3, x = at.x + 8 - Math.round(w / 2); G.rect(x - 1, at.y - 6, w + 2, 11, C2.IN); G.rect(x, at.y - 5, w, 9, C2.CR); G.text(str, x + 2, at.y - 4, C2.IN); },
    clock(secs) { const C2 = G.C, t = Math.max(0, Math.ceil(secs)), str = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); G.rect(118, 2, 40, 12, C2.IN); G.text(str, 122, 4, t <= 10 ? C2.RO : C2.CR); },
    floor(name, mine) { const C2 = G.C, str = mine ? 'YOUR TURN' : name, w = str.length * 6 + 16, x = Math.round((160 - w) / 2); G.rect(x, 2, w, 12, mine ? C2.AM : C2.IN);
      G.rect(x + 4, 5, 3, 5, C2.CR); G.rect(x + 3, 9, 5, 1, C2.CR); G.rect(x + 5, 10, 1, 2, C2.CR); G.text(str, x + 12, 4, mine ? C2.IN : C2.CR); },
    /* the pictures of the tile hunt's pieces, in each tribe's colour, made the first time they are wanted */
    playTile(id) { const m = /^(ctile|tslot)_(\d+)(_f)?$/.exec(id); if (!m) return null; const c = +m[2], C2 = G.C;
      G.ISLAND_ART[id] = m[1] === 'ctile' ? p => { p.rect(3, 6, 10, 9, C2.IN); p.rect(4, 7, 8, 7, c); p.rect(4, 7, 8, 1, C2.CR); }
        : p => { p.rect(1, 9, 14, 6, C2.WN); p.rect(2, 10, 12, 4, C2.IN); p.rect(1, 15, 2, 1, C2.WN); p.rect(13, 15, 2, 1, C2.WN); if (m[3]) { p.rect(4, 5, 8, 8, C2.IN); p.rect(5, 6, 6, 6, c); p.rect(5, 6, 6, 1, C2.CR); } };
      return id; },
    /* LIZARDS AND SNAKES (2026-12-11), stand-in pictures: a small green lizard with a curled tail, legs stepping; a brown snake in waves */
    critter(kind, x, y, t, dir) { const X = Math.round(x), Y = Math.round(y), r = (a, b, w, h, col) => G.rect(X + a, Y + b, w, h, col), f = (t >> 3) & 1;
      if (kind === 'lizard') { r(5, 8, 6, 3, G.C.IN); r(6, 9, 4, 1, G.C.MT); r(10, 8, 3, 2, G.C.IN); r(11, 8, 1, 1, G.C.EM); r(2, 10, 4, 1, G.C.IN); r(1, 9, 1, 1, G.C.IN); r(5 + f, 11, 1, 1, G.C.IN); r(9 - f, 11, 1, 1, G.C.IN); r(5 + f, 7, 1, 1, G.C.IN); r(9 - f, 7, 1, 1, G.C.IN); return; }
      for (let i = 0; i < 10; i++) { const yy = 10 + Math.round(Math.sin((i + t / 4) / 1.6) * 1.5); r(3 + i, yy, 1, 2, G.C.IN); r(3 + i, yy, 1, 1, i % 3 ? G.C.WN : G.C.AM); } const hx = dir === 'left' ? 2 : 13; r(hx, 9 + Math.round(Math.sin((dir === 'left' ? 0 : 9 + t / 4) / 1.6) * 1.5), 2, 2, G.C.IN); },
    /* what each line of the BUILD list costs: each resource's own picture, then x and how many. L: the engine's list box (its place, the
       row at its top, how many rows); lines: [{ needs: { bamboo: 18, ... } }]; wide: letters in the longest name (the costs start after it) */
    costs(L, lines, wide) { const ink = G.UI.ink(L.fill == null ? 0 : L.fill);
      for (let i = 0; i < L.rows; i++) { const l = lines[L.top + i]; if (!l) continue; let x = L.x + 12 + (wide + 1) * 6; const y = L.y + 5 + i * 10;
        Object.keys(l.needs).forEach(k => { const ic = G.itemIcon(k); if (ic) G.ctx.drawImage(ic, x, y - 1); G.text('x' + l.needs[k], x + 9, y, ink); x += 9 + (String(l.needs[k]).length + 1) * 6 + 3; }); } },
    /* the torch stand with n cold torches standing in it */
    standWith(n) { return p => { G.ISLAND_ART.torchstand(p); for (let i = 0; i < n; i++) { const x = 2 + i * 2 + (i > 2 ? 1 : 0); p.rect(x, 2, 1, 7, C.IN); p.rect(x, 1, 1, 2, C.AM); } }; },
    /* NIGHT: the world tinted (multiplied), with a warm glow round every light. m.dark, m.dusk: 0 to 1; m.lights: [tile x, tile y
       (this room's), radius in tiles, a number that sets its flicker apart]; m.NIGHT: the colours and sizes (catalog.js, TUNE.night) */
    /* RAIN: a plain stand-in (the game before the pictures). The world a shade greyer, and short slanting streaks falling across it. */
    /* RAIN falls straight down; A STORM is heavier, darker, and its drops come in at 45 degrees (Tom, 2026-12-10, 06:43). Stand-ins. level: 1 or 2 */
    /* SWIMMING (game_swim.js; Tom, 2026-12-12: a summer-camp lake's rope "anchored down with safety stakes ... a giant loop of buoys ... strung
       on a rope"). Stand-ins: a red and white buoy that bobs, a rope along the edge of the swim area, a stake on the sand, and the water
       lapping round anyone in it (their legs hidden: in the blue to the shoulders, wading to the shins). */
    swimRope(x, y, n) { const c = Math.round(x) + 8, m = Math.round(y) + 8;          // n: the rope runs on to the right, left, below, above, and the four corners
      const seg = (dx, dy) => { for (let k = 0; k <= 8; k++) G.rect(c + Math.round(dx * k), m + Math.round(dy * k), 1, 1, (k & 2) ? WN : AM); };
      G.rect(c, m, 1, 1, AM); [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].forEach((d, i) => { if (n[i] && !(i > 3 && (n[d[0] > 0 ? 0 : 1] || n[d[1] > 0 ? 2 : 3]))) seg(d[0], d[1]); }); },   // (a corner only where no straight piece already joins them)
    swimBuoy(x, y, t) { const b = (t >> 4) & 1, X = Math.round(x) + 4, Y = Math.round(y) + 3 + b;
      G.rect(X + 1, Y, 6, 8, IN); G.rect(X, Y + 1, 8, 6, IN); G.rect(X + 1, Y + 1, 6, 6, RB); G.rect(X + 1, Y + 3, 6, 2, CR); G.rect(X + 2, Y + 1, 2, 1, PE);
      G.rect(X, Y + 8, 8, 1, CR); },
    swimStake(sx, sy, bx, by) { const X = Math.round(sx) + 7, Y = Math.round(sy) + 2;
      const dx = bx - sx, dy = by - sy, n = Math.max(Math.abs(dx), Math.abs(dy)); for (let k = 0; k < n; k += 3) G.rect(Math.round(sx + 8 + dx * k / n), Math.round(sy + 9 + dy * k / n), 2, 1, WN);   // the rope, mostly buried, down the sand
      G.rect(X - 1, Y, 4, 2, IN); G.rect(X, Y + 1, 2, 11, IN); G.rect(X, Y + 1, 1, 10, WN); G.rect(X - 2, Y + 11, 6, 2, AM); },   // the stake, its padded top so nobody cuts a foot
    /* SWIMMING ON TOP, LIKE LINK (Tom, 2026-12-12, 18:44): your own head and shoulders above the water, bobbing gently, a ripple round you */
    swimLap(px, py, img, mode, t, sink) { const x = Math.round(px), y = Math.round(py), bob = mode === 'swim' && !sink ? ((t >> 4) & 1) : 0, top = typeof mode === 'number' ? mode : mode === 'swim' ? Math.round(9 - 10 * (sink || 0)) + bob : 13, c = G.ctx;   // (a number: the waterline, easing between two depths)
      if (img) { c.imageSmoothingEnabled = false; c.drawImage(img, 0, top, 16, 16 - top, x, y + top, 16, 16 - top); } else G.rect(x, y + top, 16, 16 - top, TL);
      const w = (t >> 3) & 1; G.rect(x + 2 + w, y + top, 4, 1, CR); G.rect(x + 9 - w, y + top, 5, 1, CR);
      if (mode === 'swim' && !sink) { const r = (t >> 3) % 4; G.rect(x - r, y + top + 1, 2, 1, CR); G.rect(x + 14 + r, y + top + 1, 2, 1, CR); } },
    /* BUBBLES at the surface above a diver (Tom, 2026-12-12: "little like bubbling animations. and look good"; "they have to be smooth"):
       three that rise, swell and burst in turn, drawn where the diver is to the dot, never square by square */
    swimBubbles(px, py, t) { const x = Math.round(px) + 8, y = Math.round(py) + 9;
      for (let i = 0; i < 3; i++) { const k = (t + i * 20) % 60, r = k < 40 ? 1 + (k >> 4) : 0, bx = x + Math.round(Math.sin((t + i * 37) / 9) * 3) + (i - 1) * 3, by = y - (k >> 3);
        if (r) { G.rect(bx - r, by - r, r * 2, r * 2, CR); if (r > 1) G.rect(bx - r + 1, by - r + 1, r * 2 - 2, r * 2 - 2, SK); G.rect(bx - r, by - r, 1, 1, CR); } }
      G.rect(x - 5, y + 2, 10, 1, CR); },
    /* THE DIVE, the side view (game_dive.js). S: { cx, cy (where the view is, in dots), fy (the floor's depth a column), L, me, fish, wrecks,
       items, others, breath (0 to 1), night, spear, say, snorkel, t }. The water bright and clear by day ("not too dark"), a shade deeper
       far down; behind, the open blue and the odd big rock, slower than you; the floor in three layers: light sand, dark wet sand, bedrock. */
    dive(S) { const cx = Math.round(S.cx), cy = Math.round(S.cy), T = S.t, c = G.ctx, W = S.fy.length;
      /* THE WATER, A SLICE (Tom, 2026-12-12, 18:52: "imagine that the top of the water is just like a perfectly flat line ... a raft or a
         boat on it would look like sitting on top of a slice"): sky above, one straight line, the blues below, bright by day */
      const sy = -cy;
      G.rect(0, 0, 160, 144, SA); if (sy > 0) G.rect(0, 0, 160, Math.min(144, sy), SK);   // the sea one bright blue; the sky above (his drawing)
      for (let k = 0; k < 14; k++) { const x = ((k * 53 + T / 4 + k * k * 7) % 170) - 5, y = sy + 20 + ((k * 37) % 110); if (y > sy + 4 && y < 144) G.rect(Math.round(x), y, 1, 1, PW); }   // a few motes drifting
      if (sy >= -2 && sy < 144) G.rect(0, sy - 1, 160, 2, IN);   // the line: thick and straight
      const colX = x => Math.max(0, Math.min(W - 1, x)), floorTop = x => S.fy[colX(x)] - cy, base = S.base - cy;
      /* THE FLOOR IN BLOCKS, LIKE THE MAP (Tom, 2026-12-12, 22:30, his drawing; "you will make beautiful like the map"): each block is the
         island's own ground picture (sand; wet sand for the packed row under the flat floor; stone for a stony mound), a 45-degree ramp
         where a block steps down to the next, a fine dark seam between blocks. */
      const NB = S.H ? S.H.length : 0, picOf = (i, r) => { const f = S.F[i]; return G.tiles[r > f ? 'e' : r < f && S.stone[i] ? 'p' : 's']; };
      for (let j = Math.floor(cx / 16) - 1; j < Math.floor(cx / 16) + 12; j++) { if (!NB) break; const i = Math.max(0, Math.min(NB - 1, j)), x = j * 16 - cx, h = S.H[i];   // (past the ends the floor runs on, flat)
        for (let r = h; r * 16 - cy < 144; r++) { const y = r * 16 - cy; if (y < -16) continue; const pic = picOf(i, r); if (pic) c.drawImage(pic, x, y); else G.rect(x, y, 16, 16, BT);
          if (r > S.F[i]) { c.globalAlpha = 0.45; G.rect(x, y, 16, 16, WN); }   // the packed sand under the flat floor, darker
          c.globalAlpha = 0.35; G.rect(x, y, 16, 1, IN); G.rect(x, y, 1, 16, IN); c.globalAlpha = 1; }
        const rampL = j === i && i > 0 && S.H[i - 1] < h, rampR = j === i && i < NB - 1 && S.H[i + 1] < h;   // a ramp: half a block, cut corner to corner (both: a V)
        if (rampL || rampR) { const y = (h - 1) * 16 - cy, pic = picOf(i, h - 1); c.save(); c.beginPath();
          if (rampL && rampR) { c.moveTo(x, y); c.lineTo(x + 8, y + 8); c.lineTo(x + 16, y); c.lineTo(x + 16, y + 16); c.lineTo(x, y + 16); } else if (rampL) { c.moveTo(x, y); c.lineTo(x + 16, y + 16); c.lineTo(x, y + 16); } else { c.moveTo(x + 16, y); c.lineTo(x + 16, y + 16); c.lineTo(x, y + 16); } c.closePath(); c.clip();
          if (pic) c.drawImage(pic, x, y); else G.rect(x, y, 16, 16, BT); c.restore(); } }
      for (let sx = 0; sx < 160; sx++) { const top = floorTop(sx + cx); if (top > -2 && top < 144) G.rect(sx, top, 1, 1, IN); }   // the outline along the top, ramps and all
      const at = (x, y) => [Math.round(x * 16 - cx), Math.round(y * 16 - cy)];
      /* a little life on the floor, sparse: seaweed swaying, coral in two colours */
      (S.clumps || []).forEach((q, i) => { const [x] = at(q.x, 0); if (x < -12 || x > 172) return; const fy0 = floorTop(Math.round(q.x * 16)) + 1;
        if (q.kind === 'weed') for (let k = 0; k < q.n; k++) { const h = q.h - k * 2, x0 = x + k * 3 - q.n; for (let j = 0; j < h; j++) { const sw = Math.round(Math.sin((T + i * 37 + k * 11) / 22 + j / 3) * (j / h) * 2); G.rect(x0 + sw, fy0 - j - 1, 1, 1, j < 2 ? TL : EM); } }
        else if (q.kind === 'shell') { G.rect(x - 3, fy0 - 5, 7, 5, IN); G.rect(x - 2, fy0 - 4, 5, 4, CR); G.rect(x - 1, fy0 - 6, 3, 1, IN); G.rect(x - 1, fy0 - 4, 1, 3, LV); G.rect(x + 1, fy0 - 4, 1, 3, LV); }
        else { const col = i % 2 ? AY : RO; for (let k = 0; k < q.n; k++) { const x0 = x + k * 4 - q.n * 2, h = Math.max(3, q.h - 3 - k); G.rect(x0, fy0 - h, 1, h, col); G.rect(x0 - 1, fy0 - h + 1, 1, 2, col); G.rect(x0 + 1, fy0 - h + 2, 1, 2, col); G.px(x0, fy0 - h, CR); } } });
      S.wrecks.forEach(w => { const [x, y] = at(w.x, w.y); if (x < -40 || x > 200) return;
        if (w.kind === 'mast') { G.rect(x - 18, y - 9, 36, 9, IN); G.rect(x - 17, y - 8, 34, 7, WN); G.rect(x - 2, y - 40, 4, 32, IN); G.rect(x - 1, y - 39, 2, 30, WN); G.rect(x - 12, y - 32, 24, 2, IN); G.rect(x + 8, y - 30, 2, 12, LV); }
        else { G.rect(x - 16, y - 14, 32, 14, IN); G.rect(x - 15, y - 13, 30, 12, WN); for (let k = 0; k < 4; k++) G.rect(x - 13 + k * 8, y - 13, 1, 12, IN); G.rect(x + 4, y - 9, 5, 4, IN); } });   // a boat on its side; a hull with its broken mast
      S.items.forEach(o => { const [x, y] = at(o.x, o.y); const ic = G.itemIcon && G.itemIcon(o.item); if (ic) { c.imageSmoothingEnabled = false; c.drawImage(ic, x - 8, y - 15, ic.width * 2, ic.height * 2); } });
      (S.spots || []).forEach(q => { const [x, y] = at(q.x, q.y); if (x < -8 || x > 168) return; G.rect(x - 3, y - 4, 7, 1, RB); G.rect(x - 3, y - 4, 1, 1, RB); G.rect(x, y - 7, 1, 7, RB); G.rect(x - 2, y - 6, 5, 1, RB); });   // (the host only: what is hidden here, a small red mark)
      /* THE ENDS: the buoy line comes down as a net to the floor ("the buoys stop you on top"; the same below) */
      [0, S.L * 16].forEach(ex => { const x = ex - cx; if (x < -4 || x > 164) return; const fl = Math.min(floorTop(ex), base);
        for (let y = Math.max(sy, 0); y < Math.min(fl, 144); y++) { G.rect(x, y, 1, 1, (y >> 2) & 1 ? IN : LV); if ((y & 3) === 0) { G.rect(x - 2, y, 5, 1, LV); } }
        if (sy > -8 && sy < 150) { G.rect(x - 4, sy - 4, 9, 5, IN); G.rect(x - 3, sy - 3, 7, 3, RB); G.rect(x - 1, sy - 3, 2, 3, CR); } });
      /* FISH THAT LOOK LIKE FISH (18:46): a body with a fin on top, a forked tail that beats, an eye, a stripe; three kinds of colour */
      S.fish.forEach(f => { const [x, y] = at(f.x, f.y), d = f.dir, k = ((T + (f.k | 0) * 7) >> 3) & 1, cols = [[SK, CR], [SK, PW], [CR, SK]][Math.abs(f.k | 0) % 3];
        const P = (dx, dy, w, h, col) => G.rect(d > 0 ? x + dx : x - dx - w + 1, y + dy, w, h, col);
        P(-4, -2, 8, 5, IN); P(-3, -1, 6, 3, cols[0]); P(-5, -1, 1, 3, IN); P(4, -1, 1, 3, IN); P(-1, -3, 3, 1, IN); P(0, -3, 1, 1, cols[1]);
        P(-1, -1, 1, 3, cols[1]); P(2, -1, 1, 1, IN); P(3, 0, 1, 1, cols[0]);
        P(-7, -2 - k, 1, 2, IN); P(-6, -1 - k, 1, 1, cols[1]); P(-7, 2 + k, 1, 2, IN); P(-6, 2 + k, 1, 1, cols[1]); P(-6, 0, 1, 1, IN); });
      /* THE DIVER IS THEMSELVES (18:44, "like Link"): their own picture, side on, laid flat, the walking legs for a flutter kick */
      const diver = (o, me) => { const [x, y] = at(o.x, o.y), d = o.dir, k = ((o.t || T) >> 3) % 3;
        const spr = o.style && G.sprite ? G.sprite(o.style, d > 0 ? 'right' : 'left', k, 'walk') : null;
        const tl = (o.tilt || 0) * Math.PI / 4;   // pointing up or down at 45 or 90 degrees, as he swims (game_dive.js)
        if (spr) { c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); c.rotate(d > 0 ? Math.PI / 2 + tl : -Math.PI / 2 - tl); c.drawImage(spr, -8, -8); c.restore(); }
        else { G.rect(x - 7, y - 2, 14, 5, IN); G.rect(x - 6, y - 1, 12, 3, LV); }
        if (me && o.hand === 'fishgear') { const r = o.jab > 0 ? 6 : 0; for (let k = 0; k < 10 + r; k++) G.rect(x + d * (2 + k), y + 2 + (k >> 1), 1, 1, WN); const tx = x + d * (12 + r), ty = y + 2 + ((10 + r) >> 1); G.rect(tx - 1, ty - 1, 3, 3, PW); G.px(tx + d, ty, IN);
          const wg = S.wiggle >= 0 ? Math.round(Math.sin(S.wiggle * 0.9) * 2 * (1 - S.wiggle / 30)) : 0;   // the fish on it (a full spear wiggles: Tom, 2026-12-13, 07:00)
          for (let k = 0; k < (S.spear || 0); k++) { const fx = tx - d * (4 + k * 4), fy = ty - 1 - ((4 + k * 4) >> 1) + (k & 1 ? -wg : wg); G.rect(fx - 2, fy, 4, 2, PE); G.px(fx - 2 * d, fy - 1 + (k & 1), PE); } } };   // the spear held forward and down (his drawing)
      const upright = o => { const [x] = at(o.x, 0), spr = o.style && G.sprite ? G.sprite(o.style, 'down', ((o.t || T) >> 4) % 3, 'walk') : null; if (spr) { c.imageSmoothingEnabled = false; c.drawImage(spr, x - 8, sy - 9 + (((o.t || T) >> 5) & 1)); } };   // floating at the top, head and shoulders out (the snorkel)
      S.others.forEach(o => diver(o, false)); if (S.look) upright(S.me); else diver(S.me, true);
      /* on the line: what floats there (the raft, seen end on), and the splash going down or coming up */
      (S.rafts || []).forEach(r => { const [x] = at(r.x, 0); if (x < -12 || x > 172 || sy < -16 || sy > 150) return; G.rect(x - 10, sy - 3, 20, 4, IN); G.rect(x - 9, sy - 2, 18, 2, BT); G.rect(x - 8, sy + 1, 16, 2, IN); if (r.rider) { G.rect(x - 2, sy - 13, 5, 5, IN); G.rect(x - 3, sy - 8, 6, 5, IN); G.rect(x + 2, sy - 5, 4, 2, IN); } });   // a raft sits on the line; someone sitting on it
      if (S.splash > 0) { const [x] = at(S.me.x, 0), k = 20 - S.splash; for (let i = -2; i <= 2; i++) { if (!i) continue; const h = Math.max(0, 5 - Math.abs(i) - (k >> 2)); G.rect(x + i * (3 + (k >> 2)), sy - h - 1, 1, h, CR); } G.rect(x - 6 - (k >> 1), sy, 12 + k, 1, CR); }
      /* moonlit glints, drawn over the dark so they show through it (Tom, 2026-12-13, 07:14) */
      const glintAt = () => (S.glints || []).forEach((g, i) => { const [x, y] = at(g.x, g.y - 0.3), ph = ((T >> 3) + i * 5) % 12; if (x < -4 || x > 164 || y < -4 || y > 148) return; const r = ph < 3 ? 2 : ph < 6 ? 1 : 0; G.px(x, y, CR); for (let k = 1; k <= r; k++) { G.px(x - k, y, PW); G.px(x + k, y, PW); G.px(x, y - k, PW); G.px(x, y + k, PW); } });
      if (S.night > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(70,90,170,' + (0.7 * S.night) + ')'; c.fillRect(0, 0, 160, 144); c.restore(); }   // moonlit, no light of your own
      glintAt();
      /* THE BREATH BAR, only while you are under (18:51: "Yeah, I like that idea"); looking through the snorkel uses no breath: no bar */
      if (!S.look && !S.up && !S.host) { G.rect(4, 4, 54, 7, IN); const bw = Math.max(0, Math.round(52 * S.breath)); G.rect(5, 5, bw, 5, S.breath < 0.25 && (T >> 3) & 1 ? RB : SK); G.text('AIR', 60, 4, IN); }
      for (let k = 0; k < S.spear; k++) { const wy = S.wiggle >= 0 ? Math.round(Math.sin(S.wiggle * 0.9 + k * 2) * 1.5 * (1 - S.wiggle / 30)) : 0; G.rect(84 + k * 10, 5 + wy, 8, 4, IN); G.rect(85 + k * 10, 6 + wy, 6, 2, PE); }
      if (S.say) { const w = S.say.length * 6 + 8; G.rect(80 - w / 2, 126, w, 12, IN); G.text(S.say, 80 - w / 2 + 4, 128, CR); } },
    /* the splash on top as you go under or come up: a ring of white that spreads and fades */
    swimSplash(px, py, k) { const x = Math.round(px) + 8, y = Math.round(py) + 10, r = 4 + (k >> 1); if (k > 20) return;
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; G.rect(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r * 0.5), 1, 1, CR); }
      if (k < 8) for (let i = -1; i <= 1; i++) G.rect(x + i * 3, y - 4 - (k >> 1) + Math.abs(i), 1, 2, CR); },
    rain(level) { const c = G.ctx, t = G.tick, storm = level === 2; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = storm ? 'rgb(176,186,204)' : 'rgb(206,214,226)'; c.fillRect(0, 0, 160, 144); c.restore();
      c.fillStyle = storm ? 'rgba(236,242,252,0.85)' : 'rgba(232,240,250,0.75)';
      if (!storm) { for (let i = 0; i < 46; i++) { const x = (i * 53) % 166 - 3, y = (i * 97 + t * 5) % 156 - 6; c.fillRect(x, y, 1, 4); } return; }
      for (let i = 0; i < 90; i++) { const s = t * 6, x = (i * 53 + s) % 190 - 20, y = (i * 97 + s) % 170 - 14; for (let k = 0; k < 4; k++) c.fillRect(x + k, y + k, 1, 1); } },
    night(m) { const NIGHT = m.NIGHT;
      /* THE INDUSTRY WAY (2026-12-11): small things outside the light are painted over with their bare ground first; then the colour outside
         the light is drained (a grey laid on in 'saturation', with the lights cut out of it); then the tint multiplied over all, its lights
         in stepped rings (NIGHT.steps) so the edge keeps the pixel look; never black (NIGHT.col is the floor), so shapes still read. */
      (m.covers || []).forEach(([tx, ty, base, item]) => { const a = G.at(tx, ty); G.ctx.drawImage(G.tiles[base], a.x, a.y); if (item) G.ctx.drawImage(shapeOf(item), a.x + 4, a.y + 5); });   // a faint dark shape near you: something is there, not what
      if (!nightCv) { nightCv = document.createElement('canvas'); nightCv.width = 160; nightCv.height = 144; }
      if (!nightDs) { nightDs = document.createElement('canvas'); nightDs.width = 160; nightDs.height = 144; }
      const x = nightCv.getContext('2d'), d = nightDs.getContext('2d'), k = m.dark, w = m.dusk * (1 - k * 0.6), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
      const tint = mix(mix([255, 255, 255], NIGHT.warm, Math.min(1, w * 1.4)), NIGHT.col, k), S = Math.max(1, NIGHT.steps || 1);
      const spots = m.lights.map(([tx, ty, r, ph, dim]) => { const a = G.at(tx, ty); return [a.x + 8, a.y + 8, r * 16 + (dim ? 0 : Math.sin(G.tick / 7 + ph) * NIGHT.flick), dim]; }).filter(([cx, cy, R]) => !(cx < -R || cx > 160 + R || cy < -R || cy > 144 + R));
      x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgb(' + tint + ')'; x.fillRect(0, 0, 160, 144);
      x.globalCompositeOperation = 'lighten';
      spots.forEach(([cx, cy, R, dim]) => { for (let i = S; i >= 1; i--) { const t = i / S, col = mix(dim ? mix([150, 150, 160], tint, 0.35) : NIGHT.glow, tint, Math.pow(t, 1.6)); x.fillStyle = 'rgb(' + col + ')'; x.beginPath(); x.arc(Math.round(cx), Math.round(cy), Math.max(1, Math.round(R * t)), 0, 6.2832); x.fill(); } });
      if (NIGHT.desat && k > 0.05) { d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 160, 144); d.fillStyle = 'rgba(128,128,128,' + Math.min(1, NIGHT.desat * k) + ')'; d.fillRect(0, 0, 160, 144);
        d.globalCompositeOperation = 'destination-out'; spots.forEach(([cx, cy, R, dim]) => { if (dim) return; d.fillStyle = 'rgba(0,0,0,1)'; d.beginPath(); d.arc(Math.round(cx), Math.round(cy), Math.max(1, Math.round(R)), 0, 6.2832); d.fill(); });
        const c1 = G.ctx; c1.save(); c1.globalCompositeOperation = 'saturation'; c1.drawImage(nightDs, 0, 0); c1.restore(); }
      const c = G.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(nightCv, 0, 0); c.restore(); },
    /* a thing that was hit shakes on the spot: one dot left, one dot right */
    shimmy(pic, base, cut, at, dx, iso) { if (iso) { if (cut) G.ctx.drawImage(cut, at.x + dx, at.y); return; }
      if (cut) { G.ctx.drawImage(base, at.x, at.y); G.ctx.drawImage(cut, at.x + dx, at.y); } else G.ctx.drawImage(pic, at.x + dx, at.y); },
    /* the island chart, shrunk: a dot is land if any square under it is */
    chartPic(MW, MH, ST, sq, INK) { const c = G.makeCanvas(MW, MH); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { let ink = null; for (let j = 0; j < ST && ink == null; j++) for (let i = 0; i < ST; i++) { const q = sq(x * ST + i, y * ST + j); if (q !== '~') { ink = INK[q] == null ? C.MT : INK[q]; break; } } c.p.px(x, y, ink == null ? C.SA : ink); } return c.c; },
    /* the island map screen: the chart, its name, where you are (blinking), the name of the place */
    chart(m) { G.rect(0, 0, 160, 144, C.IN); G.rect(9, 17, m.w + 2, m.h + 2, C.CR); G.ctx.drawImage(m.pic, 10, 18);
      G.text(m.name, 10, 5, C.CR); G.text(G.btn('B') + ' BACK', 160 - 10 - (G.btn('B').length + 5) * 6, 5, C.SK);
      const mx = 10 + m.mx, my = 18 + m.my, on = (G.tick >> 3) & 1;
      G.rect(mx - 2, my - 2, 5, 5, on ? C.IN : C.CR); G.rect(mx - 1, my - 1, 3, 3, on ? C.CR : C.RB); G.text(m.zone, 10, 136, C.CR); },
    /* a pen that draws at a place on the screen, for the tile pictures (bamboo, palm, stones, sticks) */
    pen(at) { return { px: (x, y, col) => G.rect(at.x + x, at.y + y, 1, 1, col), rect: (x, y, w, h, col) => G.rect(at.x + x, at.y + y, w, h, col) }; },
    /* a ready picture put on the screen */
    put(pic, x, y) { G.ctx.drawImage(pic, x, y); },
    /* a thing lying on a ground tile: a whole-tile picture, or a small thing and its shadow */
    lyingPic(base, item, shade) { const t = G.makeCanvas(16, 16), big = G.ISLAND_ART[item]; t.x.drawImage(G.tiles[base], 0, 0);
      if (big) big(t.p); else { t.p.rect(4, 13, 8, 1, shade); t.x.drawImage(G.itemIcon(item), 4, 5); } return t.c; },
    /* leaves fly out of whatever is being shaken: sx, sy the middle of it on the screen; k the frame, 0 to 16 */
    rustle(sx, sy, k) { [[-1, -1], [1, -1], [-1, 0.4], [1, 0.5], [0, -1.3]].forEach(([dx, dy], i) => { G.rect(Math.round(sx + dx * (3 + k * 0.6) + ((k + i) & 1)), Math.round(sy + dy * (3 + k * 0.5) + k * 0.15), 2, 1, i % 2 ? EM : MT); }); },
    /* the thirst bar: small, under the belly; three cells, water in as many as the level */
    thirst(lvl) { G.rect(2, 14, 14, 1, IN); G.rect(2, 18, 14, 1, IN); G.rect(2, 14, 1, 5, IN); G.rect(15, 14, 1, 5, IN); for (let k = 0; k < lvl; k++) G.rect(3 + k * 4, 15, 4, 3, TL); },
    /* the belly bar, like a phone's signal bars (Tom, 2026-12-06), as he asked for it on 2026-12-10: "I want the bars to just always be
       there, and they'll fill up when they're in their zone, and then they'll slowly drop down"; "a little thinner". One bar a half-point
       band. The four ordinary bars always stand as empty frames; the two green ones show only once the belly reaches them ("Only when
       reached"). filled: how many bars the belly is in or above; part: how much of the top one is left (0 to 1), so its fill sinks as the
       belly drains toward the next band; base: the line they stand on. */
    belly(filled, base, part) { const bars = filled > 4 ? 6 : 4; for (let n = 0; n < bars; n++) { const h = 4 + n, x = 2 + n * 4;
      G.rect(x, base - h, 3, 1, IN); G.rect(x, base, 3, 1, IN); G.rect(x, base - h, 1, h + 1, IN); G.rect(x + 2, base - h, 1, h + 1, IN);   // the frame, always
      if (n < filled) { const inner = h - 1, fill = n === filled - 1 ? Math.max(1, Math.round(inner * (part == null ? 1 : part))) : inner; G.rect(x + 1, base - fill, 1, fill, n >= 4 ? EM : AM); } } },
    /* a thing half built: inside its marked-out square a row for each resource, its picture then its bar. rows: [{ id, part: 0 to 1 }] */
    siteFrame(x, y, wd) { G.rect(x + 3, y + 2, wd * 16 - 6, 1, CR); G.rect(x + 3, y + 13, wd * 16 - 6, 1, CR); [[x + 2, y + 1], [x + wd * 16 - 3, y + 1], [x + 2, y + 10], [x + wd * 16 - 3, y + 10]].forEach(([a, b]) => { G.rect(a, b, 1, 4, IN); G.rect(a, b, 1, 1, MT); }); },   // a roof or walls going up: the platform marked out
    site(x, y0, rows) { rows.forEach((r, i) => { const y = rows.length === 1 ? y0 + 4 : y0 + 8 - (rows.length - 1 - i) * 8, ic = G.itemIcon(r.id), w = 6, fill = Math.round(w * r.part);
      G.rect(x, y, 16, 8, CR); if (ic) G.ctx.drawImage(ic, x, y); G.rect(x + 8, y + 2, w + 2, 4, IN); G.rect(x + 9, y + 3, w, 2, PW); if (fill) G.rect(x + 9, y + 3, fill, 2, EM); }); },
    /* choosing where a thing will be built: its ghost, an outline that breathes (green where it can go, red and crossed where it cannot), and the line at the foot of the screen. q: { id, ok, t, name } */
    placing(x, y, q) { const col = q.ok ? EM : RB, pic = G.ISLAND_ART[q.id], at = { x, y };
      if (pic) { let cv = ghost[q.id]; if (!cv) { const t = G.makeCanvas(16, 16); pic(t.p); cv = ghost[q.id] = t.c; } G.ctx.globalAlpha = 0.45; G.ctx.drawImage(cv, at.x, at.y); G.ctx.globalAlpha = 1; }
      const on = (q.t >> 3) & 1, o = on ? 0 : 1;
      G.rect(at.x - o, at.y - o, 16 + 2 * o, 1, col); G.rect(at.x - o, at.y + 15 + o, 16 + 2 * o, 1, col); G.rect(at.x - o, at.y - o, 1, 16 + 2 * o, col); G.rect(at.x + 15 + o, at.y - o, 1, 16 + 2 * o, col);
      if (!q.ok) { for (let k = 3; k < 13; k++) { G.rect(at.x + k, at.y + k, 1, 1, col); G.rect(at.x + 15 - k, at.y + k, 1, 1, col); } }
      G.rect(0, 132, 160, 12, IN); G.text(q.name.slice(0, 13), 3, 134, CR); },   // (A SET: the console line)
    /* THE SHELTER'S SPOT, BEING AGREED (Tom, 2026-12-13: "a see-through outline"): the thing's ghost on each of its tiles and one outline round
       the lot, breathing. No bars: nothing goes in till the tribe has agreed. */
    agreeSpot(x, y, wd, id, t) { const pic = G.ISLAND_ART[id];
      if (pic) { let cv = ghost[id]; if (!cv) { const c = G.makeCanvas(16, 16); pic(c.p); cv = ghost[id] = c.c; } G.ctx.globalAlpha = 0.45; for (let i = 0; i < wd; i++) G.ctx.drawImage(cv, x + i * 16, y); G.ctx.globalAlpha = 1; }
      const o = (t >> 3) & 1 ? 0 : 1, w = wd * 16;
      G.rect(x - o, y - o, w + 2 * o, 1, EM); G.rect(x - o, y + 15 + o, w + 2 * o, 1, EM); G.rect(x - o, y - o, 1, 16 + 2 * o, EM); G.rect(x + w - 1 + o, y - o, 1, 16 + 2 * o, EM); },
    /* a thing held out to you: its picture over the giver's head, bobbing (2026-12-13) */
    /* THE JOURNAL, OPEN (Tom, 2026-12-13, 16:17 to 16:24; 18:51: "clean, real-looking now ... art pass later"). A leather cover round a cream
       page, the spine down the left, the stamp at the top (who, and the island's day and time), the words, the page's number, and the quill in
       the corner (a new page). A turn: the page sweeps across from the side it came from. v: game_journal.js's view; Q: where the quill is. */
    /* THE AUCTION'S LOT (2026-12-13; stand-in): a panel at the top of the screen, as if over the table: the lot (or a silver dome over it),
       its price and who leads, and what you have left. The words are numbers and names only. */
    auction(v) { const x = 34, y = 4, w = 92, h = 30;
      G.rect(x, y, w, h, IN); G.rect(x + 1, y + 1, w - 2, h - 2, CR); G.rect(x + 1, y + h - 8, w - 2, 7, WN);
      if (v.platter) { G.rect(x + 6, y + 10, 14, 2, IN); G.rect(x + 8, y + 5, 10, 5, LV); G.rect(x + 9, y + 5, 8, 1, PW); G.rect(x + 12, y + 3, 2, 2, IN); }   // a dome: what is under it stays hidden till it is won
      else { const ic = G.itemIcon && G.itemIcon(v.item); if (ic) G.ctx.drawImage(ic, x + 9, y + 5); }
      G.text(String(v.price), x + 26, y + 4, v.open ? RB : WN); G.text(v.lead ? String(v.lead).slice(0, 9).toUpperCase() : (v.open ? 'NO BID' : 'WAIT'), x + 26, y + 13, IN);
      G.text(String(v.mine), x + 4, y + h - 7, CR); },
    /* FIRE-MAKING (2026-12-13, Tom's sketch of 13:17 to 13:18; reworked 2026-12-14, the call of 08:56 to 09:50; stand-in art): a table; two
       posts and the rope; the fire under it; the rod propped with its tip aimed roughly at the tinder; the knife square across it (a real blade
       and handle); curly shavings; the flag on its axle. The flame wide at the base and tapering, flickering as before. The tinder glows as
       its hidden meter fills; the embers pulse at the right feeding pace; shavings fed pile up in the fire. No trail and no shake (12:18): a good hit sends a flame burst up with a brighter base,
       a perfect one a thin white ring pulsing out.
       Words: names and numbers only. */
    fireMake(v) { const L = v.L, f = Math.max(0, Math.min(1, v.flame)), ropeY = 30, fx = L.fire.x + L.fire.w / 2, base = 100, R = L.rod;
      const line = (a, b, w, c) => { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))); for (let i = 0; i <= n; i++) G.rect(a.x + (b.x - a.x) * i / n - (w >> 1), a.y + (b.y - a.y) * i / n - (w >> 1), w, w, c); };
      G.rect(0, 0, 160, 144, SA); G.rect(0, 84, 160, 2, IN); G.rect(0, 86, 160, 58, WN); G.rect(0, 86, 160, 3, PE);   // the night behind, the table
      [[44, 'l'], [112, 'r']].forEach(([x]) => { G.rect(x, ropeY - 4, 4, base - ropeY + 4, IN); G.rect(x + 1, ropeY - 3, 2, base - ropeY + 2, AM); });   // the posts
      if (v.phase !== 'done') G.rect(48, ropeY, 64, 1, CR); else { G.rect(48, ropeY, 22, 1, CR); G.rect(90, ropeY, 22, 1, CR); }   // the rope (burnt through)
      const up = v.phase === 'done', ax = 120, ay = ropeY - 6; G.rect(ax, ay, 6, 1, IN); G.rect(ax + 2, up ? ay - 14 : ay, 1, up ? 14 : 10, IN); G.rect(ax + 3, up ? ay - 14 : ay + 4, 7, 5, RB);   // the flag on its axle
      G.rect(fx - 12, base - 4, 24, 4, IN); G.rect(fx - 10, base - 3, 20, 2, BT);   // the tinder nest
      const curl = (x, y, c, d) => { G.rect(x, y, 3, 1, c); G.rect(x + (d > 0 ? 2 : 0), y + 1, 1, 1, c); G.rect(x + 1, y + 2, 2, 1, c); G.px(x + (d > 0 ? 0 : 2), y + 1, PE); };   // a curled shaving (09:04: "more curly")
      if (v.phase === 'spark') { const t = v.tinder, n = Math.round(t * 9);   // the tinder glows as the meter fills (no bar, no numbers)
        for (let i = 0; i < n; i++) G.px(fx - 8 + (i * 7) % 17, base - 3 + (i % 2), i < n * 0.5 ? AM : (t > 0.6 ? BT : RB)); if (t > 0.5) G.rect(fx - 2, base - 5, 4, 1, (G.tick >> 3) & 1 ? AM : RB); }
      else { const pile = Math.min(5, Math.floor(v.fed / 8));
        const gl = v.glow || 0, ec = gl > 0.3 ? BT : gl > 0.12 ? AM : RB; for (let i = 0; i < 7; i++) G.rect(fx - 11 + i * 3 + (i % 2), base - 2 - (i % 2), 2, 1, ec);   // the embers' pulse (09:09)
        const h = 6 + Math.round(f * (base - ropeY - 4)), w = 10 + Math.round(f * 12), ph = G.tick >> 2;   // the flame: wide at the base, tapering up (09:04); it flickers as before
        for (let r = 0; r < h; r++) { const k = 1 - r / h, ww = Math.max(1, Math.round(w * Math.pow(k, 0.75))), wob = Math.round(Math.sin((r + ph * 3) * 0.45) * (1 - k) * 2), y = base - 1 - r, x = fx - (ww >> 1) + wob;
          G.rect(x, y, ww, 1, RB); if (ww > 3) G.rect(x + Math.round(ww * 0.22), y, Math.max(1, Math.round(ww * 0.56)), 1, AM); if (ww > 6 && r < h * 0.55) G.rect(x + Math.round(ww * 0.38), y, Math.max(1, Math.round(ww * 0.24)), 1, BT); }
        if (v.flash > 6) { for (let a = 0; a < 12; a++) G.px(fx + Math.round(Math.cos(a / 12 * 6.28) * (w * 0.7 + 2)), base - h * 0.4 + Math.round(Math.sin(a / 12 * 6.28) * (h * 0.45 + 2)), BT); }   // on the beat: it flashes bright
        else if (v.flash) G.rect(fx - (w >> 1), base - h - 1, w, 1, PE);
        if (v.smother) for (let i = 0; i < 6; i++) G.px(fx - 4 + i * 2 + ((G.tick >> 1) & 1), base - h - 2 - ((v.smother + i * 3) % 7), PW);   // fed too soon: a puff of grey smoke, the flame smothered
        for (let i = 0; i < 2 + pile * 3; i++) curl(fx - 10 + (i % 6) * 4, base - 4 - Math.floor(i / 6) * 2, i % 2 ? BT : PE, i % 2 ? 1 : -1); }   // shavings fed, piled at the fire's foot (09:04: "build up a little bit")
      v.flying.forEach(q => { const k = q.t / 16, x = L.pile.x + (fx - L.pile.x) * k, y = L.pile.y + 6 + (base - 8 - L.pile.y - 6) * k - Math.sin(k * Math.PI) * 10; curl(x, y, BT, q.curl); });   // a shaving on its way in, curling
      /* the rod, propped on a stone, its tip toward the tinder (09:01) */
      G.rect(R.T.x - 14, R.T.y + 6, 10, 6, IN); G.rect(R.T.x - 13, R.T.y + 7, 8, 4, LV);
      line(R.B, R.T, 4, IN); line(R.B, R.T, 2, PW); G.rect(R.T.x - 1, R.T.y - 1, 3, 3, CR);
      if (v.drag) curl(v.drag.x - 2, v.drag.y - 1, BT, 1);
      for (let i = 0; i < 9; i++) curl(L.pile.x + 3 + (i % 3) * 11, L.pile.y + 6 + Math.floor(i / 3) * 5, i % 2 ? BT : PE, i % 2 ? 1 : -1);   // the pile of curly shavings
      { const k = v.knife, D = L.KD, at = d => ({ x: k.x + D.x * d, y: k.y + D.y * d });   // handle down, blade up, 45 degrees to the left (10:59), held or set down
        line(at(-7), at(3), 4, IN); line(at(-6), at(2), 2, AM); line(at(4), at(5), 6, IN);   // the handle (a light wood, to show on the table) and its guard
        line(at(6), at(20), 3, IN); line(at(6), at(19), 1, CR); line(at(7), at(20), 1, LV); G.rect(at(21).x - 1, at(21).y - 1, 2, 2, CR); }   // the blade, to a point
      v.sparks.forEach(s => G.rect(Math.round(s.x), Math.round(s.y), 1, 1, s.life > 10 ? BT : AM));
      if (v.flash > 8 && v.phase === 'spark') G.rect(R.T.x - 3, R.T.y - 3, 7, 7, BT);
      /* THE BURST (Tom, 12:18: "a bit of a wave of satisfying flame burst ... brighter red, brighter yellow, brighter orange at the base and
         then ... a thin white outline ... pulse off of something when it lands perfect"): brighter than the palette, so drawn on the canvas */
      if ((v.burst || v.ring) && G.ctx) { const c = G.ctx, k = (v.burst || 0) / 14, fl = v.phase === 'spark' ? 0 : f, h0 = v.phase === 'spark' ? 10 : 6 + Math.round(fl * (base - ropeY - 4)), w0 = 10 + Math.round(fl * 12);
        if (v.burst) { const bh = Math.round(h0 * (0.3 + 0.7 * (1 - k)) + 6 * k);   // the wave climbs the flame as it fades
          [['#ff2a1a', 1, 1], ['#ff8c00', 0.66, 0.8], ['#ffe82a', 0.34, 0.55]].forEach(([col, ww, hh]) => { c.globalAlpha = 0.35 + 0.65 * k; c.fillStyle = col;
            const wd = Math.max(2, Math.round((w0 + 4) * ww)), ht = Math.max(2, Math.round(bh * hh)); for (let r = 0; r < ht; r++) { const rw = Math.max(1, Math.round(wd * Math.pow(1 - r / ht, 0.6))); c.fillRect(Math.round(fx - rw / 2), base - 1 - r, rw, 1); } });
          c.globalAlpha = 1; }
        if (v.ring) { const t = 1 - v.ring / 16, rx = (w0 * 0.6 + 3) + t * 14, ry = (h0 * 0.5 + 3) + t * 12, cy = base - h0 * 0.45; c.globalAlpha = 1 - t; c.fillStyle = '#ffffff';
          const n = Math.ceil((rx + ry) * 2.4); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; c.fillRect(Math.round(fx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); }
          c.globalAlpha = 1; } }
      if (v.rival) { const r = Math.max(0, Math.min(1, v.rival.flame || 0)); G.rect(4, 3, 102, 8, IN); G.rect(5, 4, 100, 6, PW); G.rect(5, 4, Math.round(100 * r), 6, RB); G.text(String(v.rival.name || '').slice(0, 8).toUpperCase(), 110, 4, CR); }
      if (v.practice) G.text(Math.floor(v.secs / 60) + ':' + String(v.secs % 60).padStart(2, '0'), 4, 4, CR); },
    book(v, Q) { const C2 = G.C, l = v.l; if (!l) return;
      /* THE TABS down the left (Tom, 2026-12-14, 14:51: "tabs on the left side that say where each category of thing is"): the open one
         joins the page; the page sits to their right. l.tabs, l.tab, l.TAB from game_journal.js (one tab: none, as a single note read) */
      const tb = l.TAB && l.tabs ? l.TAB : null, X = tb ? tb.w : 8;
      G.rect(0, 0, 160, 144, IN); G.rect(2, 2, 156, 140, WN); G.rect(3, 3, 154, 1, PE);                       // the cover
      if (tb) l.tabs.forEach((name, k) => { const y = tb.y + k * tb.h, on = k === l.tab;                        // a tab: a leather tongue, its word on it
        G.rect(1, y, X + 1, tb.h - 2, IN); G.rect(2, y + 1, X - 1, tb.h - 4, on ? CR : PE); G.text(name, 3, y + Math.floor((tb.h - 2) / 2) - 3, on ? RB : IN); });
      G.rect(X, 6, 154 - X, 132, IN); G.rect(X + 1, 7, 152 - X, 130, CR);                                    // the page
      G.rect(X, 6, 4, 132, WN); G.rect(X + 4, 6, 1, 132, PE);                                                   // the spine
      const tx = X + 8, wr = Math.floor((150 - tx) / 6);
      for (let y = 20; y < 128; y += 8) G.rect(tx, y + 7, 148 - tx, 1, LV);                                    // faint lines, like a real notebook
      if (!this._bk || this._bk.i !== v.i) this._bk = { i: v.i, from: this._bk ? Math.sign(v.i - this._bk.i) : 0, t: G.tick };
      const turn = G.tick - this._bk.t;
      if (l.kind === 'sheet') { G.text(l.title, tx, 10, IN); G.text(G.btn('A') + ' READ', tx, 30, RB); }
      else if (l.kind === 'blank') { G.text('A NEW PAGE', tx, 10, RB); G.text(G.btn('A') + ' WRITE', tx, 30, IN); }
      else if (l.kind === 'empty') { G.text(l.text || '', tx, 30, WN); }
      else { G.text(String(l.by).slice(0, wr).toUpperCase(), tx, 10, RB); G.text(l.when || '', tx, 19, WN);
        const lines = (l.title ? [l.title.toUpperCase(), ''] : []).concat(G.wrap(l.text || '', wr)).slice(0, 12);
        lines.forEach((t, k) => G.text(t, tx, 30 + k * 8, IN)); }
      if (l.n) G.text(l.n + '/' + l.of, 150 - (String(l.n).length + String(l.of).length + 1) * 6, 130, WN);
      if (!l.one) { const x = Q.x, y = Q.y; G.rect(x + 2, y + 15, 4, 2, IN);                                    // the quill: an ink nib, a long feather
        for (let k = 0; k < 14; k++) { G.rect(x + 5 + k, y + 14 - k, 1, 1, IN); if (k > 2) G.rect(x + 6 + k, y + 14 - k, 2, 1, PW); if (k > 4) G.rect(x + 3 + k, y + 14 - k, 2, 1, LV); } }
      if (turn < 8 && this._bk.from) { const w = Math.round((146 - X + 8) * (1 - turn / 8)), x = this._bk.from > 0 ? 154 - w : X;   // the page turning over
        G.rect(x, 6, w, 132, CR); G.rect(this._bk.from > 0 ? x : x + w - 1, 6, 1, 132, WN); }
    },
    offer(x0, y0, id, t) { const ic = G.itemIcon(id); if (!ic) return; const x = x0 + 4, y = y0 - 11 - ((t >> 4) & 1); G.rect(x - 1, y - 1, ic.width + 2, ic.height + 2, IN); G.rect(x, y, ic.width, ic.height, CR); G.ctx.drawImage(ic, x, y); },
    /* a tribemate who has agreed: a small tick over their head */
    agreeTick(x, y) { const X = x + 4, Y = y - 9; G.rect(X - 1, Y - 1, 9, 8, IN); G.rect(X, Y, 7, 6, CR);
      [[1, 3], [2, 4], [3, 3], [4, 2], [5, 1]].forEach(([a, b]) => { G.rect(X + a, Y + b, 1, 1, EM); G.rect(X + a, Y + b + (a === 2 ? -1 : 0), 1, 1, EM); }); },
    /* sitting: the seat's posts and front edge, drawn over the sitter so he is in it, not on it. kind: 'chair', or a bench's left half 'bench' or right half 'bench_r' (a bench has a post only at its outer end) */
    seated(x, y, kind) { if (kind === 'hammock') { G.rect(x + 3, y + 10, 10, 2, IN); G.rect(x + 4, y + 10, 8, 1, PE); return; }   // in the hammock: the netting's near edge across your legs
      const L = kind !== 'bench_r', R = kind !== 'bench';
      if (L) { G.rect(x + 3, y + 7, 2, 7, IN); G.rect(x + 3, y + 8, 1, 5, MT); G.rect(x + 4, y + 13, 1, 1, IN); } if (R) { G.rect(x + 11, y + 7, 2, 7, IN); G.rect(x + 11, y + 8, 1, 5, MT); G.rect(x + 11, y + 13, 1, 1, IN); }
      const x0 = L ? x + 2 : x, x1 = R ? x + 14 : x + 16; G.rect(x0, y + 11, x1 - x0, 2, IN); G.rect(x0 + (L ? 1 : 0), y + 11, x1 - x0 - (L ? 1 : 0) - (R ? 1 : 0), 1, AM); },
    /* a thing falls from what gave it to the ground: a, b the two tiles' places on the screen; k frames since it left; f: { item, air, bounce } (frames in the air, frames of the one small bounce) */
    fall(a, b, k, f) { const x0 = a.x + 4, y0 = a.y, x1 = b.x + 4, y1 = b.y + 5; let x, y;
      if (k < f.air) { const u = k / f.air; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * 5; } else { const u = Math.min(1, (k - f.air) / f.bounce); x = x1; y = y1 - Math.sin(u * Math.PI) * 4; }
      G.ctx.drawImage(G.itemIcon(f.item), Math.round(x), Math.round(y)); },
    /* what moves over a burning fire pit: steam off the pot while it cooks, or sparks, more of them the higher the fire. k the frame; f: { pot, cooking, lvl } */
    fireLife(x, y, k, f) { if (f.pot) { if (f.cooking) { G.rect(x + 6 + (k % 3), y - 1 - (k % 4), 1, 1, CR); G.rect(x + 9 - (k % 2), y + 1 - ((k + 2) % 4), 1, 1, CR); } } else for (let n = 0; n < f.lvl; n++) G.rect(x + 4 + (k * (3 + n * 2)) % 8, y + 4 - n - ((k + n * 2) % 5), 1, 1, n % 2 ? AM : BT); },
    /* a thing on its way between the ground and the hands: a to b on the screen, e how far along (0 to 1), hop how high it is off the line; f: { item, shadow } */
    flying(a, b, e, hop, f) { const x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e; if (f.shadow) G.rect(Math.round(x) + 2, Math.round(y) + 8, 4, 1, IN); G.ctx.drawImage(G.itemIcon(f.item), Math.round(x), Math.round(y - hop)); },
    /* what lies on a table, seen on the map: the first six things, piled and overlapping in two rows. ids: what is on it */
    tableTop(x, y, ids) { ids.slice(0, 6).forEach((id, i) => { const ic = G.itemIcon(id); if (ic) G.ctx.drawImage(ic, x + 1 + (i % 3) * 3 + (i > 2 ? 1 : 0), y - 1 + (i > 2 ? 3 : 0)); }); },
    /* a torch's flame at Tribal: x, y where its foot is on the screen; ka, kb two frame counts that are out of step from one torch to the next, so they do not all flicker together */
    flame(x, y, ka, kb) { G.rect(x - 1, y - 2 - (ka % 2), 3, 3, RB); G.rect(x, y - 3 - (kb % 2), 1, 3, AM); G.rect(x, y - 1, 1, 1, BT); },
    /* a torch standing in its socket at Tribal: slim and dark, like the one in the hand. x, y its top */
    torchShaft(x, y) { G.rect(x, y, 2, 10, IN); G.rect(x, y + 2, 1, 1, WN); G.rect(x, y + 6, 1, 1, WN); },
    /* the smoke of a snuffed torch, rising and thinning: x, y the tile's place on the screen; t frames since it was snuffed (0 to 70) */
    smoke(x, y, t) { for (let i = 0; i < 4; i++) { const r = 2 + Math.floor((t + i * 9) / 14), yy = y + 4 - Math.floor((t + i * 9) / 3), xx = x + 8 + Math.round(Math.sin((t + i * 20) / 9) * 3); if (yy > y - 22) G.rect(xx - r, yy - r, r * 2, r * 2, i % 2 ? LV : CR); } },
    /* a rock that has been turned today: the bare ground over the upright stone, then the stone lying on its side. dark: it stands on dark ground; ground: that ground's tile picture, if there is one */
    turnedRock(x, y, dark, ground) { if (ground) G.ctx.drawImage(ground, x, y); else G.rect(x, y, 16, 16, dark ? PE : BT); G.survivorRockArt((i, j, w, h, c) => G.rect(x + i, y + j, w, h, c), dark, true); },
    /* THE BACKPACK, OPEN: the canvas of the pack, the mat strapped across the top, a square for each kind of thing, the hands and the two
       pockets, the buttons down the side, and three lines at the foot. S: { at, r, c, k, s (where the mark is), top (rows scrolled),
       slots, pockets ([{ icon }]), hand, gone (the pack is not with him), mat, PV (the layout), SIDE (the side buttons), SP (their
       spacing), name, line, act (the three lines, already worded by the rules) } */
    pack(S) { const q = S, PV = S.PV, SIDE = S.SIDE, SP = S.SP, gone = S.gone, blink = (G.tick >> 4) & 1, hi = on => on ? (blink ? AM : CR) : IN;
    const icon = (id, x, y) => { G.ctx.imageSmoothingEnabled = false; const c = G.itemIcon(id); if (c) G.ctx.drawImage(c, x, y, c.width * 2, c.height * 2); };
    G.rect(0, 0, 160, 144, WN); for (let i = 0; i < 26; i++) G.rect((i * 29) % 157, 15 + (i * 17) % 88, 3, 1, PE);             // the canvas of the pack
    /* the mat, rolled and strapped across the top */
    G.rect(0, 0, 160, 14, IN); G.rect(40, 1, 3, 12, WN); G.rect(117, 1, 3, 12, WN);                              // the straps, empty until you have a mat (you weave it: BUILD)
    if (S.mat) { G.rect(16, 1, 128, 12, hi(q.at === 'mat')); G.rect(17, 2, 126, 10, EM); for (let i = 0; i < 9; i++) G.rect(24 + i * 14, 2, 1, 10, MT); G.rect(40, 1, 3, 12, WN); G.rect(117, 1, 3, 12, WN);
      G.rect(54, 3, 52, 9, EM); G.text('MAT', 71, 3, CR); }
    /* the inside: dark, with a square for each kind of thing */
    /* THE SPECIAL SPACE (Tom, 2026-12-12): after the squares, no squares are drawn: the icons build up on the pack's own canvas, three
       to a row; scroll down to them. S.gridN: how many places are squares. */
    const GN = gone ? PV.cols * PV.rows : (S.gridN || PV.cols * PV.rows);
    for (let r = 0; r < PV.rows; r++) if ((q.top + r) * PV.cols < GN) G.rect(PV.gx - 2, PV.gy - 2 + r * PV.ch, PV.cw * PV.cols + 2, PV.ch + (r === PV.rows - 1 || (q.top + r + 1) * PV.cols >= GN ? 2 : 0), IN);
    for (let i = 0; i < PV.cols * PV.rows; i++) { const c = i % PV.cols, r = Math.floor(i / PV.cols), x = PV.gx + c * PV.cw, y = PV.gy + r * PV.ch, on = q.at === 'grid' && q.r === r && q.c === c, at = q.top * PV.cols + i, sl = gone ? null : q.slots[at];
      if (at < GN) { G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? AM : CR) : PW); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, gone ? PW : on ? BT : LV); }
      else if (on) { G.rect(x, y, PV.cw - 2, 1, blink ? AM : CR); G.rect(x, y + PV.ch - 3, PV.cw - 2, 1, blink ? AM : CR); G.rect(x, y, 1, PV.ch - 2, blink ? AM : CR); G.rect(x + PV.cw - 3, y, 1, PV.ch - 2, blink ? AM : CR); }   // in the open space only a thin mark round what is picked
      if (sl) icon(sl.icon, x + 6, y + 4); }
    G.rect(PV.hx - 2, PV.gy - 2, PV.cw + 2, PV.ch * 3 + 2, IN);                                  // the middle column: the hands, then the two pockets
    if (!gone) { const x = PV.hx, y = PV.gy, on = q.at === 'hand'; G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? AM : CR) : AM); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, CR); G.text('HAND', x + 3, y + PV.ch - 11, PW); if (S.hand) icon(S.hand, x + 6, y + 1); }
    S.pockets.forEach((sl, k) => { const x = PV.hx, y = PV.gy + (k + 1) * PV.ch, on = q.at === 'pocket' && q.k === k; G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? AM : CR) : WN); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, gone ? WN : PE); G.rect(x + 1, y + 1, PV.cw - 4, 3, WN); G.rect(x + 3, y + 2, PV.cw - 8, 1, BT); if (sl && !gone) icon(sl.icon, x + 6, y + 6); });   // a pocket: its flap and stitching
    const maxTop = Math.max(0, Math.ceil(q.slots.length / PV.cols) - PV.rows); if (!gone && q.top < maxTop && blink) G.text('v', PV.gx + 60, PV.gy + PV.ch * PV.rows - 3, AM); if (!gone && q.top > 0 && blink) G.text('^', PV.gx + 60, PV.gy - 4, AM);
    /* down the side: the schedule paper, the strap to set it down, and the rest */
    SIDE.forEach((sd, i) => { const sx = PV.sx, sw = PV.sw, y = Math.round(PV.gy + i * SP), on = q.at === 'side' && q.s === i; G.rect(sx, y, sw, PV.sh, hi(on)); G.rect(sx + 1, y + 1, sw - 2, PV.sh - 2, sd[0] === 'journal' ? CR : sd[0] === 'down' ? PE : sd[0] === 'build' ? AM : LV);
      if (sd[0] === 'journal') { const ic = G.itemIcon && G.itemIcon('journal'); if (ic) G.ctx.drawImage(ic, sx + Math.floor((sw - ic.width) / 2), y + Math.floor((PV.sh - ic.height) / 2)); }   // the journal (2026-12-14, 14:51: it takes the paper's place)
      else if (sd[0] === 'build') {                               // a hammer and a ruler (Tom, 2026-12-07: "let's go hammer and ruler")
        G.rect(sx + 4, y + 3, 9, 4, IN); G.rect(sx + 5, y + 4, 7, 2, PW); G.rect(sx + 7, y + 7, 3, 8, IN); G.rect(sx + 8, y + 7, 1, 7, WN);
        G.rect(sx + 15, y + 3, 7, 12, IN); G.rect(sx + 16, y + 4, 5, 10, BT); for (let k = 0; k < 4; k++) G.rect(sx + 16, y + 5 + k * 3, k % 2 ? 2 : 3, 1, IN); }
      else if (sd[0] === 'down') {                                // the backpack as it looks on the console, an arrow down, the ground ("the icon doesn't look like the actual backpack")
        const bx = sx + 3, by = y + 2; G.rect(bx + 1, by, 2, 2, IN); G.rect(bx + 6, by, 2, 2, IN); G.rect(bx, by + 1, 9, 9, IN); G.rect(bx + 1, by + 2, 7, 7, WN); G.rect(bx + 1, by + 2, 7, 2, PE); G.rect(bx + 4, by + 4, 1, 2, BT); G.rect(bx + 2, by + 6, 5, 2, IN); G.rect(bx + 3, by + 6, 3, 1, WN);
        const ax = sx + 18; G.rect(ax, y + 3, 2, 7, IN); G.rect(ax - 2, y + 8, 6, 1, IN); G.rect(ax - 1, y + 9, 4, 1, IN); G.rect(ax, y + 10, 2, 1, IN); G.rect(sx + 3, y + 14, sw - 6, 1, IN); }
      else {                                                      // THE PAINTBRUSH (Tom, 2026-12-07, 09:53: "It needs to have the bristles. The handle look okay ... less like ... a lollipop with a wrapper"): a tapered head of bristles, strand by strand, wet paint on the tip, a metal band, the handle
        const pal = PV.palette, cx = sx + (pal ? 8 : 14);
        G.rect(cx - 4, y + 1, 8, 7, IN);                                                                                          // a flat head of bristles, ragged at the tip
        for (let k = 0; k < 6; k++) { const x = cx - 3 + k, top = y + 2 + (k % 2); G.rect(x, top, 1, y + 8 - top, k % 2 ? AM : BT); G.rect(x, top, 1, 2, RB); }   // each strand, wet paint on its end
        G.rect(cx - 2, y + 2, 1, 1, RO);
        G.rect(cx - 4, y + 8, 8, 3, IN); G.rect(cx - 3, y + 9, 6, 1, PW); G.rect(cx - 3, y + 9, 2, 1, LV);                       // the metal band
        G.rect(cx - 2, y + 11, 4, 5, IN); G.rect(cx - 1, y + 11, 2, 4, WN); G.rect(cx - 1, y + 11, 1, 3, PE);                    // the handle
        if (pal) { const px = sx + 15, py = y + 5;                  // a palette beside it: a thumb hole and three dabs
          G.rect(px + 1, py, 8, 1, IN); G.rect(px, py + 1, 10, 7, IN); G.rect(px + 1, py + 8, 8, 1, IN); G.rect(px + 1, py + 1, 8, 7, PE); G.rect(px + 6, py + 5, 2, 2, IN);
          G.rect(px + 2, py + 2, 2, 2, RB); G.rect(px + 5, py + 2, 2, 2, SA); G.rect(px + 2, py + 5, 2, 2, EM); } } });
      G.rect(0, 104, 160, 40, CR); G.rect(0, 104, 160, 1, IN);
      G.text(S.name.slice(0, 25), 5, 108, IN); G.wrap(S.line, 25).slice(0, 1).forEach((l, i) => G.text(l, 5, 119 + i * 9, PW));
      },   // (what A and B do: on the console line, off the picture, 2026-12-13, 16:12)
    /* THE TABLE, OPENED: its bamboo top, a square for each spot with what lies there, the hands at the side, two lines at the foot.
       S: { at, r, k (where the mark is), spots (what lies on it), cap (how many spots), hand, PV, TV (the layout), name, act } */
    table(S) { const q = S, PV = S.PV, TV = S.TV, cap = S.cap, blink = (G.tick >> 4) & 1;
    const icon = (id, x, y) => { G.ctx.imageSmoothingEnabled = false; const ic = G.itemIcon(id); if (ic) G.ctx.drawImage(ic, x, y, ic.width * 2, ic.height * 2); };
    G.rect(0, 0, 160, 144, AM); for (let i = 0; i < 9; i++) G.rect(0, 16 + i * 10, 160, 1, WN);                                    // the bamboo top of the table
    G.rect(0, 0, 160, 14, IN); G.text('TABLE  ' + S.spots.length + ' OF ' + cap, 5, 3, CR);
    G.rect(PV.gx - 3, PV.gy - 2, PV.cw * TV.cols + 4, PV.ch * TV.rows + 4, IN);
    for (let i = 0; i < cap; i++) { const k = i % TV.cols, r = Math.floor(i / TV.cols), x = PV.gx + k * PV.cw, y = PV.gy + r * PV.ch, on = q.at === 'grid' && q.r === r && q.k === k, id = S.spots[i];
      G.rect(x, y, PV.cw - 2, PV.ch - 2, on ? (blink ? AM : CR) : WN); G.rect(x + 1, y + 1, PV.cw - 4, PV.ch - 4, on ? CR : PE); if (id) icon(id, x + 7, y + 4); }
    { const x = PV.sx, y = PV.gy, on = q.at === 'hand'; G.rect(x, y, 22, 25, on ? (blink ? AM : CR) : IN); G.rect(x + 1, y + 1, 20, 23, CR); if (S.hand) icon(S.hand, x + 3, y + 2); G.text('HAND', x - 3, y + 27, IN); }
      G.rect(0, 104, 160, 40, CR); G.rect(0, 104, 160, 1, IN);
      G.text(S.name.slice(0, 25), 5, 108, IN); },
    /* A CONTAINER, OPENED (a crate, a sack, a basket): its boards, a square for each slot with the thing's picture and how many (past one),
       the hands at the side, two lines at the foot. S: { kind, title, at, k (where the mark is), slots ([[id, n]]), n, cols, rows, hand, PV, name, act } */
    box(S) { const PV = S.PV, blink = (G.tick >> 4) & 1, cw = PV.cw, ch = PV.ch, gx = S.gx, gy = S.gy;
      const icon = (id, x, y) => { G.ctx.imageSmoothingEnabled = false; const ic = G.itemIcon(id); if (ic) G.ctx.drawImage(ic, x, y, ic.width * 2, ic.height * 2); };
      G.rect(0, 0, 160, 144, WN); for (let i = 0; i < 6; i++) { G.rect(0, 14 + i * 15, 160, 1, IN); G.rect(0, 15 + i * 15, 160, 1, AM); }                 // the boards
      [[3, 20], [154, 20], [3, 95], [154, 95]].forEach(([x, y]) => { G.rect(x, y, 3, 3, IN); G.rect(x + 1, y + 1, 1, 1, PW); });                           // nails
      G.rect(0, 0, 160, 14, IN); G.text(S.title + '  ' + S.slots.length + ' OF ' + S.n, 5, 3, CR);
      G.rect(gx - 3, gy - 2, cw * S.cols + 4, ch * S.rows + 4, IN);
      for (let i = 0; i < S.n; i++) { const k = i % S.cols, r = Math.floor(i / S.cols), x = gx + k * cw, y = gy + r * ch, on = S.at === 'grid' && S.k === i, s = S.slots[i];
        G.rect(x, y, cw - 2, ch - 2, on ? (blink ? AM : CR) : WN); G.rect(x + 1, y + 1, cw - 4, ch - 4, on ? CR : PE); if (s) { icon(s[0], x + 7, y + 4); if (s[1] > 1) G.text(String(s[1]), x + cw - 5 - String(s[1]).length * 6, y + ch - 11, IN); } }
      { const x = PV.sx, y = PV.gy, on = S.at === 'hand'; G.rect(x, y, 22, 25, on ? (blink ? AM : CR) : IN); G.rect(x + 1, y + 1, 20, 23, CR); if (S.hand) icon(S.hand, x + 3, y + 2); G.text('HAND', x - 3, y + 27, IN); }
      G.rect(0, 104, 160, 40, CR); G.rect(0, 104, 160, 1, IN);
      G.text(S.name.slice(0, 25), 5, 108, IN); },
    /* THE SET MAP: a sheet folded like an accordion and opened out; the ground round him, only where a light reaches; each fire as a flame;
       himself a red dot in the middle. S: { W (the sheet's layout), at (where he is, and at.out: out on the island), lights ([x, y, kind]), lit(lights, x, y) } */
    map(S) { const W = S.W, T = W.t, at = S.at, cols = W.w / T, rows = W.h / T, x0 = at.x - (cols >> 1), y0 = at.y - (rows >> 1), L = S.lights, mapLit = S.lit;
    G.rect(0, 0, 160, 144, PW);
    /* the sheet: a white border whose top and bottom edges zigzag a dot, panel by panel, like a map folded as an accordion and opened out */
    G.rect(1, 1, 158, 142, CR);
    for (let x = 1; x < 159; x++) { const u = (x - W.x + W.fold * 8) % (W.fold * 2), z = u < W.fold ? 0 : 1; G.rect(x, z ? 0 : 1, 1, 1, z ? CR : PW); G.rect(x, z ? 142 : 143, 1, 1, z ? PW : CR); }
    G.rect(W.x, W.y, W.w, W.h, LV);                                                                            // blank paper (not the butter of the border's old sheet: sand is that colour)
    G.ctx.imageSmoothingEnabled = false;
    if (at.out) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x0 + c, wy = y0 + r; if (!mapLit(L, wx, wy)) continue;
      const pic = G.tiles && G.tiles[G.islandGround(wx, wy)]; if (pic) G.ctx.drawImage(pic, 0, 0, 16, 16, W.x + c * T, W.y + r * T, T, T); else G.rect(W.x + c * T, W.y + r * T, T, T, MT); }
    L.forEach(q => { if (q[2] === 'hand') return; const c = q[0] - x0, r = q[1] - y0; if (c < 0 || r < 0 || c >= cols || r >= rows) return; const x = W.x + c * T, y = W.y + r * T;   // the fire itself: a flame (a torch in your own hand is where the red dot is)
      G.rect(x + 2, y + 3, 4, 4, IN); G.rect(x + 3, y + 1, 2, 2, IN); G.rect(x + 3, y + 4, 2, 2, AM); G.rect(x + 3, y + 2, 2, 2, RB); G.rect(x + 3, y + 5, 2, 1, BT); });
    for (let x = W.x + W.fold, n = 0; x < W.x + W.w; x += W.fold, n++) for (let y = W.y; y < W.y + W.h; y += 3) G.rect(x, y, 1, 1, n % 2 ? CR : PW);   // the creases: dotted, so the map under them stays clear
    if (S.pack) { const c = Math.max(0, Math.min(cols - 1, S.pack.x - x0)), r = Math.max(0, Math.min(rows - 1, S.pack.y - y0)), x = W.x + c * T, y = W.y + r * T;   // your backpack, where you set it down (on the edge if it is off the sheet)
      G.rect(x + 1, y + 1, 6, 6, IN); G.rect(x + 2, y + 2, 4, 4, WN); G.rect(x + 2, y + 2, 4, 1, BT); G.rect(x + 3, y, 2, 1, IN); }
    const dx = W.x + (cols >> 1) * T + 3, dy = W.y + (rows >> 1) * T + 3;                                       // you: a small red dot, steady, in the middle
    G.rect(dx - 1, dy - 1, 4, 4, IN); G.rect(dx, dy, 2, 2, RB); },
    /* THE MINI MAP in the corner: the sea chart round him, his tribe's camp as a cross in its colour, himself a blinking dot.
       S: { pic (the whole chart), at (where he is), K (tiles to a dot of the chart), n (its size in dots), x, y (its corner), camp: { x, y, color } or null } */
    mini(S) { const pic = S.pic, at = S.at, K = S.K, n = S.n, h = n >> 1, cx = Math.floor(at.x / K), cy = Math.floor(at.y / K), x0 = S.x, y0 = S.y, camp = S.camp;
      G.rect(x0 - 1, y0 - 1, n + 2, n + 2, IN); G.rect(x0, y0, n, n, SA);
      const sx = Math.max(0, cx - h), sy = Math.max(0, cy - h), ex = Math.min(pic.width, cx + h + 1), ey = Math.min(pic.height, cy + h + 1);
      if (ex > sx && ey > sy) G.ctx.drawImage(pic, sx, sy, ex - sx, ey - sy, x0 + (sx - (cx - h)), y0 + (sy - (cy - h)), ex - sx, ey - sy);
      if (camp) { const dx = Math.max(-h, Math.min(h, Math.floor(camp.x / K) - cx)), dy = Math.max(-h, Math.min(h, Math.floor(camp.y / K) - cy)); G.rect(x0 + h + dx - 1, y0 + h + dy - 1, 3, 3, IN); G.rect(x0 + h + dx, y0 + h + dy, 1, 1, camp.color); G.rect(x0 + h + dx - 1, y0 + h + dy, 3, 1, camp.color); G.rect(x0 + h + dx, y0 + h + dy - 1, 1, 3, camp.color); }
      const on = (G.tick >> 4) & 1; G.rect(x0 + h - 1, y0 + h - 1, 3, 3, on ? IN : CR); G.rect(x0 + h, y0 + h, 1, 1, on ? CR : RB); },
    /* ---- the boat trips and the vote, as a player sees them (the rules: cast.js) ---- */
    /* the trip by sea, seen from above: the chart sliding under the tribe's boat, its wake, the words along the top.
       S: { t (frames), at ([x, y] in tiles), K (tiles to a chart dot), zoom (screen dots to a chart dot), pic (the chart), dir, boat (its picture), text } */
    seaTrip(S) { const t = S.t, K = S.K, P = S.zoom, at = S.at, r = S, boat = S.boat, cx = at[0] / K, cy = at[1] / K, sw = 160 / P, sh = 132 / P;
      G.rect(0, 0, 160, 144, SA); G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(S.pic, cx - sw / 2, cy - sh / 2, sw, sh, 0, 12, 160, 132);
      for (let i = 0; i < 18; i++) { const x = ((i * 37 + (t >> 1)) % 170) - 5, y = 14 + (i * 23) % 128; G.rect(x, y, 2, 1, TL); }
      const bob = (t >> 4) & 1, by = r.dir === 'up' || r.dir === 'down' ? Math.round(78 - boat.height / 2) : 64;
      for (let j = 1; j <= 7; j++) { const w = (j + (t >> 3)) & 1;
        if (r.dir === 'left' || r.dir === 'right') G.rect(Math.round(80 + (r.dir === 'left' ? 1 : -1) * (boat.width / 2 + j * 5)), 83 + w, 3, 1, CR);
        else { const wy = r.dir === 'up' ? by + boat.height + j * 4 : by - j * 4; G.rect(80 - 10 - w - j, wy, 1, 3, CR); G.rect(80 + 10 + w + j, wy, 1, 3, CR); } }
      G.ctx.drawImage(boat, Math.round(80 - boat.width / 2), by + bob);
      G.rect(0, 0, 160, 12, IN); G.textCenter(S.text, 3, CR, 1); },
    /* the short boat ride, seen from the side: sky and sea, an island drifting by, the shore left behind, the shore ahead (its pier or its
       beach), the boat pulling away, crossing and running up the sand. S: { t (frames), k (0 to 1), how ('pier' or not), text, style (the rider, or null) } */
    boatRide(S) { const t = S.t, k = S.k;
      G.rect(0, 0, 160, 56, SK); G.rect(0, 56, 160, 88, SA); G.rect(0, 56, 160, 2, TL);
      for (let i = 0; i < 26; i++) { const x = ((i * 41 - t * (1 + (i % 3))) % 176 + 176) % 176 - 8, y = 62 + (i * 29) % 76; G.rect(x, y, 4 + (i % 3) * 2, 1, i % 4 ? TL : SK); }
      isle(Math.round(70 - k * 120), [22]); beach(Math.round(64 - Math.min(1, k / 0.3) * 80), false);
      if (k > 0.6) { if (S.how === 'pier') pier(Math.round(166 - (k - 0.6) / 0.4 * 52)); else beach(Math.round(166 - (k - 0.6) / 0.4 * 52), true); }
      const bx = Math.round(34 + (k < 0.2 ? k / 0.2 * 28 : k > 0.82 ? 28 + (k - 0.82) / 0.18 * 20 : 28)), by = 84 + (k < 0.97 ? (t >> 4) & 1 : 0);
      for (let i = 1; i < 6; i++) G.rect(bx - i * 7, by + 25 + (i & 1), 5, 1, CR);
      if (S.style) { G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(G.sprite(S.style, 'right', (t >> 3) & 1 ? 1 : 0), bx, by, 32, 32); }
      G.rect(0, 0, 160, 12, IN); G.textCenter(S.text, 3, CR, 1); },
    /* the screen gone dark for a moment, with a line of words ("the boat takes you to...") */
    darkTrip(words) { G.rect(0, 0, 160, 144, IN); G.rect(52, 80, 56, 1, SA); G.rect(60, 84, 40, 1, SA); G.textCenter(words, 62, CR, 1); },
    /* the voting booth: the parchment he writes a name on with a finger. SH: { x, y, w, h } the sheet's place and size in pen dots; ink: the dots written */
    voteWrite(SH, ink) { G.rect(0, 0, 160, 144, IN); G.textCenter('WRITE A NAME', 10, CR, 1); parchment(SH, ink, null); G.textCenter(G.btn('A') + ' DONE    ' + G.btn('B') + ' WIPE', 126, SK, 1); },
    /* a vote read out: its parchment held up for everyone. v: { title, name, ink } */
    voteShown(SH, v) { G.rect(0, 0, 160, 144, IN); G.textCenter(v.title, 10, BT, 1); parchment(SH, v.ink, v.name); G.textCenter(v.name, 124, CR, 1); },
    /* a cut scene: black bars close in, the words stand, the bars open. c: { t (frames, 0 to 210), title, sub } */
    cutScene(c) { const k = Math.min(1, c.t / 20, (210 - c.t) / 20), h = Math.round(46 * Math.max(0, k)); G.rect(0, 0, 160, h, IN); G.rect(0, 144 - h, 160, h, IN);
      if (c.t > 20 && c.t < 190) { G.rect(0, 58, 160, 28, IN); G.textCenter(c.title, 62, BT, 1); if (c.sub) G.textCenter(c.sub, 74, CR, 1); } },
    /* a tribe tool he carries, shown in a small frame at the top right: x its left edge; id the tool */
    toolSlot(x, id) { G.rect(x, 2, 12, 12, IN); G.rect(x + 1, 3, 10, 10, CR); G.ctx.drawImage(G.itemIcon(id), x + 2, 4); },
    /* a dark band along the top of the screen with a line of words in it */
    topBanner(words) { G.rect(0, 0, 160, 11, IN); G.textCenter(words, 2, AM, 1); },
  };

  /* WHAT SOMEONE HOLDS, AND THE SWING (drawers part 6: moved whole from data.js, 2026-12-09). The rules hand in what they keep:
       G.survivorHeldArt({ BLADE, SWING_N, hold, swingDir })  ->  { heldPose, drawHeld }
     BLADE: which things are blades; SWING_N: frames in a swing; hold(): the hold style; swingDir(): the way the last swing went. */
  G.survivorHeldArt = function (T) {
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const hid = {};
  function behind(id, ox, oy, style) {                           // the thing with every dot his body covers taken out (his body is drawn first)
    style = style || G.player.style; const k = id + '|' + ox + '|' + oy + '|' + (style && style.id); if (hid[k]) return hid[k];
    const icon = G.itemIcon(id), body = G.sprite(style, 'up', 0), s = G.makeCanvas(icon.width, icon.height);
    s.x.drawImage(icon, 0, 0); s.x.globalCompositeOperation = 'destination-out'; s.x.drawImage(body, -ox, -oy);
    return (hid[k] = s.c);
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
  function swing(b, sw, d0, out, id) {                               // out: where to draw ({ ctx, s }: another screen, s screen dots to a game dot); none: this screen
    const d = SWEEP[d0 || T.swingDir()] ? (d0 || T.swingDir()) : 'down', v = DIRV[d] || [0, 1], px = 8 + v[0] * 3, py = 9 + v[1] * 2, ang = k => { const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return Math.round((SWEEP[d][0] + (SWEEP[d][1] - SWEEP[d][0]) * e) / (Math.PI / 4)) * (Math.PI / 4); };
    const zs = id === 'sword', k = sw / (T.SWING_N - 1), L = zs ? 12 : 10,   // (Zorro's sword: "a slightly longer machete", in his own greys: Tom, 2026-12-12)
      X = out ? out.ctx : G.ctx, S = out ? out.s : 1, dot = (x, y, c) => { if (out) { X.fillStyle = G.PAL[c]; X.fillRect(b.x + Math.round(x) * S, b.y + Math.round(y) * S, Math.ceil(S), Math.ceil(S)); } else G.rect(b.x + Math.round(x), b.y + Math.round(y), 1, 1, c); };
    X.save();
    for (let j = 1; j <= 5; j++) { const kk = Math.max(0, k - j * 0.06); if (kk === k) continue; X.globalAlpha = 0.8 - j * 0.14; const a = ang(kk); for (let r = L - 4; r <= L + 1; r++) dot(px + Math.cos(a) * r, py + Math.sin(a) * r, C.CR); }   // the slash, fading behind the blade
    X.globalAlpha = 1; const a = ang(k), cx = Math.cos(a), cy = Math.sin(a);
    for (let i = 0; i <= L; i++) dot(px + cx * i - cy, py + cy * i + cx, C.IN);                                       // a dark edge along one side, so the steel shows on sand
    for (let i = 0; i <= L; i++) dot(px + cx * i, py + cy * i, i < 2 ? (zs ? C.ZK : C.PW) : (zs ? C.ZS : C.CR));      // hilt, then bright steel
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
    if (T.BLADE[id]) return d === 'left' ? { x: -2, y: by - 1 } : d === 'right' ? { x: 10, y: by - 1 } : d === 'up' ? { x: 9, y: by } : { x: -1, y: by };   // THE RIGHT HAND (rightHand)
    const st = T.hold();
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
    const sw = look.sw == null ? -1 : look.sw, flip = T.BLADE[id] ? (d === 'left' || d === 'down') : (d === 'left' || (d !== 'right' && look.side === 'left'));   // a blade leans out from the right hand: left facing left, and facing us (his right hand is on our left)
    if (T.BLADE[id] && sw >= 0 && sw < T.SWING_N) { swing(b, sw, look.swingDir || d, out, id);
      /* FACING AWAY, THE BLADE IS ON HIS FAR SIDE (Tom, 2026-12-04: "the sword, when you're facing away, you can see the sword
         swinging through the person ... it should be on the front of them. You shouldn't be able to see it through them"):
         his body is drawn again over the swing, so only what shows past him is seen. */
      if ((look.swingDir || d) === 'up') img(G.sprite(st, 'up', 0), 0, 0); return; }
    if (T.BLADE[id] && d === 'left') img(behindLeft(id, ox, oy, st), ox, oy);   // facing left, the right hand is on his far side: the body hides part of the blade
    else if (d === 'up' && T.hold() !== 'up') img(behind(id, ox, oy, st), ox, oy);   // walking away: his body hides all but its edge
    else if (flip) { X.save(); X.translate(b.x + (ox + 8) * S, b.y + oy * S); X.scale(-1, 1); X.drawImage(icon, 0, 0, icon.width * S, icon.height * S); X.restore(); }
    else img(icon, ox, oy);
  }
  return { heldPose, drawHeld };
  };
  /* ---------------- HOW FISHING LOOKS (Tom, 2026-12-09) ----------------
     "The animations for casting the net and casting the line and spearing the fish also need to be built in a way that they could be
     substituted ... the art and animations and visuals are separated from the data and the way that we control everything."
     data.js runs a fishing trip and keeps its state; these draw it, and nothing else. To change how fishing looks, change these.
       G.survivorFishView(q, { FISH, WATER })   the water view: q is the trip (q.pole: the float and the cane; else the spear, the mark, the fish)
       G.survivorShoalArt(x, y, k, shoal)       the ripples on the map where a shoal lies; k is the frame, 0 to 3 */
  G.survivorShoalArt = (x, y, k) => { G.rect(x + 5 - k, y + 7, 6 + k * 2, 1, CR); G.rect(x + 3 - k, y + 9, 2, 1, CR); G.rect(x + 11 + k, y + 9, 2, 1, CR); G.rect(x + 6, y + 11 + (k >> 1), 4, 1, SA); if (k === 1) G.rect(x + 8, y + 4, 1, 2, CR); };
  G.survivorFishView = function (q, T) {
    const FISH = T.FISH, WATER = T.WATER;
    const k = G.tick >> 3;
    G.rect(0, 0, 160, 144, SK); G.rect(0, 0, 160, 14, SA); G.rect(0, 14, 160, 3, CR);                 // sky, and the line of the reef far out
    G.rect(0, 17, 160, 8, TL); G.rect(0, 25, 160, 100, SK);                                             // deep water beyond, the shallows in front
    for (let i = 0; i < 22; i++) { const x = (i * 37 + (k % 2) * 3) % 156, y = 28 + (i * 23) % 92; G.rect(x, y, 6 + (i % 3) * 2, 1, SA); if (i % 4 === 0) G.rect(x + 2, y + 1, 3, 1, CR); }   // light on the water
    G.rect(0, 125, 160, 19, BT); for (let i = 0; i < 9; i++) G.rect((i * 19 + 5) % 156, 128 + (i * 7) % 14, 2, 1, PE);                                  // the sand he stands on
    G.rect(0, 123, 160, 2, CR);
    if (q.fish) { const s = q.fish, x = Math.round(s.x), y = Math.round(s.y), d = s.vx > 0 ? 1 : -1;       // a fish: a dark shape under the surface, nose first
      [[-2, 4], [-1, 6], [0, 7], [1, 6], [2, 4]].forEach(([j, w]) => G.rect(x - w, y + j, w * 2 + 1, 1, TL));                                  // the body
      G.rect(x - d * 8, y, 2, 1, TL); G.rect(x - d * 10, y - 2, 2, 5, TL); G.rect(x - d * 9, y - 1, 1, 3, TL);                                   // the tail, behind
      G.rect(x + d * 4, y - 1, 1, 1, SK); if ((G.tick >> 3) & 1) G.rect(x - d * 11, y + (((G.tick >> 4) & 1) ? 2 : -2), 1, 1, TL); }                   // an eye catching the light; the tail flicks
    if (q.splash) { const r = 14 - q.splash.t, x = Math.round(q.splash.x), y = Math.round(q.splash.y); G.rect(x - r, y, 2, 1, CR); G.rect(x + r - 1, y, 2, 1, CR); G.rect(x - (r >> 1), y - (r >> 1), 1, 1, CR); G.rect(x + (r >> 1), y - (r >> 1), 1, 1, CR); G.rect(x, y - r, 1, 2, CR); }
    if (q.pole) {                                                 // THE POLE: the cane from his hands, the line, the float
      const fx = q.float ? Math.round(q.float.x) : Math.round(q.mx), fy = q.float ? Math.round(q.float.y) : Math.round(q.my), under = q.bite > 0, bob = q.float && !under ? ((G.tick >> 4) & 1) : 0;
      for (let i = 0; i <= 14; i++) G.rect(Math.round(70 + i * 1.6), 142 - i * 4, 2, 4, i % 5 === 4 ? IN : BT);                          // the cane, knots and all, up from the bottom of the screen
      if (q.float) { const tx = 93, ty = 84; for (let i = 0; i <= 16; i++) G.rect(Math.round(tx + (fx - tx) * i / 16), Math.round(ty + (fy - ty) * i / 16 + Math.sin(i / 16 * 3.14) * 6), 1, 1, CR);   // the line, hanging slack
        if (under) { G.rect(fx - 4, fy, 9, 1, CR); G.rect(fx - 6, fy + 1, 2, 1, CR); G.rect(fx + 5, fy + 1, 2, 1, CR); }               // pulled under: only the ring it left
        else { G.rect(fx - 1, fy - 2 + bob, 3, 2, RB); G.rect(fx - 1, fy + bob, 3, 1, CR); G.rect(fx, fy - 4 + bob, 1, 2, IN); } }
      else if (!q.over) { const on = (G.tick >> 3) & 1 ? IN : CR; G.rect(fx - 4, fy, 3, 1, on); G.rect(fx + 2, fy, 3, 1, on); G.rect(fx, fy - 4, 1, 3, on); G.rect(fx, fy + 2, 1, 3, on); }
      G.rect(0, 0, 160, 12, IN); G.text(G.btn('B') + ' BACK', 160 - 4 - (G.btn('B').length + 5) * 6, 3, SK);
      if (q.over) { const w = q.over.text.length * 6 + 10; G.rect(80 - w / 2, 64, w, 16, IN); G.rect(80 - w / 2 + 1, 65, w - 2, 14, CR); G.text(q.over.text, 80 - w / 2 + 5, 69, IN); }
      else if (under) G.text(G.btn('A') + '!', 74, 132, RB);
      else if (q.missed > 0) G.text('GOT AWAY', 56, 132, WN);
      else if (!q.float) G.text('DROP THE FLOAT', 38, 132, WN);
      return; }
    if (q.spear) { const u = q.spear.t / FISH.beat, sx = 80 + (q.spear.x - 80) * u, sy = 136 + (q.spear.y - 136) * u, bx = 80 + (q.spear.x - 80) * Math.max(0, u - 0.35), by = 136 + (q.spear.y - 136) * Math.max(0, u - 0.35);
      for (let i = 0; i <= 10; i++) G.rect(bx + (sx - bx) * i / 10, by + (sy - by) * i / 10, 2, 2, i > 8 ? LV : WN); }
    else if (!q.over) { const x = Math.round(q.mx), y = Math.round(q.my), on = (G.tick >> 3) & 1 ? IN : CR; G.rect(x - 4, y, 3, 1, on); G.rect(x + 2, y, 3, 1, on); G.rect(x, y - 4, 1, 3, on); G.rect(x, y + 2, 1, 3, on);   // the mark
      for (let i = 0; i < 8; i++) G.rect(78 + i * 0.25, 142 - i * 2, 2, 2, WN); }                          // the spear in his hands, ready
    G.rect(0, 0, 160, 12, IN);
    for (let i = 0; i < FISH.throws; i++) { const on = i < q.left; G.rect(4 + i * 9, 3, 6, 1, on ? WN : PW); G.rect(9 + i * 9, 2, 2, 3, on ? LV : PW); }                    // the throws he has left
    G.text(G.btn('B') + ' BACK', 160 - 4 - (G.btn('B').length + 5) * 6, 3, SK);
    if (q.over) { const w = q.over.text.length * 6 + 10; G.rect(80 - w / 2, 64, w, 16, IN); G.rect(80 - w / 2 + 1, 65, w - 2, 14, CR); G.text(q.over.text, 80 - w / 2 + 5, 69, IN); }
    else if (!q.fish && q.t > 90 && ((G.tick >> 5) & 3) !== 0) G.text('WATCH THE WATER', 35, 132, WN);
  };
  /* A THING'S NAME IS THE CATALOGUE'S (catalog.js, THINGS: its word, or artName where the picture is named apart). The pictures
     above carry no name of their own for a thing or a container the catalogue has: one place for every name. */
  { const C0 = window.SURVIVOR_CATALOG, T = C0.THINGS, B = C0.BOXES; Object.keys(T).forEach(id => { if (G.items[id]) G.items[id].name = T[id].artName || T[id].word; }); Object.keys(B).forEach(id => { if (G.items[id]) G.items[id].name = B[id].name; }); }
})();
