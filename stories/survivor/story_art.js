/* story_art.js - STORY (Survivor test island). The pictures: map tiles and item icons.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  function sand(p) { base(p, BT); [[2, 3], [9, 1], [13, 8], [5, 12], [11, 14]].forEach(([x, y]) => p.px(x, y, PE)); p.rect(6, 6, 2, 1, PE); }
  function grass(p) { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); }
  function bush(p) { p.disc(8, 9, 6, IN); p.disc(8, 9, 5, EM); p.disc(6, 7, 2, MT); p.px(10, 10, TL); p.px(7, 11, TL); p.px(11, 7, TL); }

  TP['s'] = sand;
  TP['g'] = grass;
  TP['p'] = p => { base(p, PE); [[3, 2], [10, 5], [6, 10], [13, 13], [1, 14]].forEach(([x, y]) => p.px(x, y, AM)); };          // worn path
  TP['#'] = p => { base(p, TL); p.disc(4, 5, 5, EM); p.disc(12, 4, 4, EM); p.disc(8, 12, 5, EM); p.px(3, 4, MT); p.px(12, 3, MT); p.px(7, 11, MT); p.px(13, 12, IN); p.px(2, 12, IN); };   // thick jungle
  TP['t'] = p => { grass(p); p.rect(7, 9, 3, 7, WN); p.disc(8, 6, 6, IN); p.disc(8, 6, 5, EM); p.px(5, 5, MT); p.px(10, 4, MT); p.px(8, 8, TL); };       // a jungle tree
  TP['b'] = p => { grass(p); bush(p); };                                                                                                              // a bush
  TP['B'] = p => { grass(p); bush(p); p.px(9, 5, CR); p.px(10, 5, RO); p.px(9, 6, RO); };                                                             // the bush that is not like the others: one small flower
  TP['o'] = p => { base(p, PE); p.disc(0, 4, 4, EM); p.disc(0, 12, 4, EM); p.disc(15, 4, 4, EM); p.disc(15, 12, 4, EM); p.px(7, 6, AM); p.px(9, 11, AM); };   // a gap pushed through the bushes
  TP['O'] = p => { grass(p); p.rect(6, 8, 5, 8, WN); p.rect(7, 8, 1, 8, AM); p.disc(8, 5, 7, IN); p.disc(8, 5, 6, TL); p.disc(6, 4, 3, EM); p.disc(11, 6, 2, EM); p.px(4, 7, AM); p.px(12, 3, AM); };   // the old tree
  TP['m'] = p => { grass(p); [3, 7, 11].forEach((x, i) => { p.rect(x, 1 + i, 2, 15 - i, IN); p.rect(x, 1 + i, 1, 15 - i, MT); [4, 9, 13].forEach(y => p.rect(x, y, 2, 1, EM)); p.rect(x + 2, 3 + i * 2, 3, 1, EM); }); };   // bamboo
  TP['P'] = p => { sand(p); p.rect(5, 15, 7, 1, PE);                                                                                                  // a coconut palm: a leaning trunk, fronds arching out and drooping, nuts under the crown
    [[8, 5], [8, 6], [8, 7], [9, 8], [9, 9], [9, 10], [8, 11], [8, 12], [7, 13], [7, 14]].forEach(([x, y], i) => { p.rect(x, y, 2, 1, WN); p.px(x, y, AM); if (i % 3 === 2) p.px(x + 1, y, IN); });   // trunk, with ring marks
    const frond = (pts, tip) => { pts.forEach(([x, y], i) => { p.px(x, y, i < 2 ? MT : EM); p.px(x, y + 1, i === pts.length - 1 ? TL : EM); }); p.px(tip[0], tip[1], IN); };
    frond([[7, 3], [6, 2], [5, 2], [4, 2], [3, 3], [2, 4], [1, 5], [1, 6]], [1, 8]);                 // out to the left, drooping
    frond([[9, 3], [10, 2], [11, 2], [12, 2], [13, 3], [14, 4], [15, 5], [15, 6]], [15, 8]);         // out to the right, drooping
    frond([[7, 2], [6, 1], [5, 0], [4, 0], [3, 0]], [2, 1]);                                         // up and left
    frond([[9, 2], [10, 1], [11, 0], [12, 0], [13, 0]], [14, 1]);                                    // up and right
    frond([[6, 4], [5, 5], [4, 6], [4, 7], [3, 8]], [3, 10]);                                        // low on the left
    frond([[10, 4], [11, 5], [12, 6], [12, 7], [13, 8]], [13, 10]);                                  // low on the right
    p.rect(8, 0, 1, 3, EM); p.px(8, 0, MT); p.rect(7, 3, 3, 2, IN); p.px(8, 3, EM);                   // the top frond, and the heart of the crown
    p.rect(6, 5, 2, 2, WN); p.px(6, 5, AM); p.rect(10, 5, 2, 2, WN); p.px(10, 5, AM); p.px(9, 6, IN); };   // coconuts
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
  TP['R'] = p => { TP['L'](p); p.disc(5, 6, 3, SA); p.disc(5, 6, 2, PW); p.px(4, 5, RO); p.px(6, 6, LV); p.px(5, 7, PE); p.disc(11, 11, 2, SA); p.px(11, 11, RO); p.px(10, 10, LV); p.px(12, 12, PE); p.px(12, 4, PW); };   // reef: coral heads under the water
  TP['K'] = p => { base(p, SA); const y = WAVE ? 6 : 4; p.rect(1, y, 9, 1, CR); p.rect(3, y + 1, 10, 1, SK); p.rect(8, y + 7, 7, 1, CR); p.rect(6, y + 8, 8, 1, SK); p.px(0, y + 1, CR); p.px(15, y + 7, SK); };   // breakers: the swell folding over the outer reef
  TP['W'] = p => { base(p, SA); rip(p, 3, 5, 4, SK); rip(p, 10, 11, 4, SK); p.px(1, 13, TL); p.px(13, 2, TL); p.px(7, 8, TL); };                       // deep sea
  TP['r'] = p => { sand(p); p.disc(5, 6, 5, IN); p.disc(5, 6, 4, LV); p.disc(11, 11, 4, IN); p.disc(11, 11, 3, PW); p.px(4, 4, CR); p.px(10, 10, LV); };   // rocks
  TP['H'] = p => { base(p, AM); [0, 5, 10, 15].forEach(x => p.rect(x, 0, 1, 16, WN)); p.rect(0, 0, 16, 4, EM); p.rect(0, 4, 16, 1, IN); [2, 7, 12].forEach(x => p.rect(x, 1, 2, 2, MT)); };   // the shelter: bamboo under palm thatch
  TP['f'] = p => { TP['p'](p); p.disc(8, 10, 6, IN); p.disc(8, 10, 5, LV); p.disc(8, 10, 3, IN); p.rect(6, 5, 4, 6, RB); p.rect(7, 3, 2, 6, AM); p.px(7, 7, BT); p.px(8, 6, BT); };   // the fire
  TP['M'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(3, 2, 10, 7, IN); p.rect(4, 3, 8, 5, AM); p.rect(6, 5, 4, 2, IN); p.rect(13, 2, 2, 3, RB); };   // tree mail
  TP['F'] = p => { sand(p); p.rect(4, 1, 1, 15, IN); p.rect(5, 1, 9, 7, IN); p.rect(5, 2, 8, 5, RB); p.rect(7, 3, 4, 3, BT); };                          // the tribe flag
  /* out on the big island (world.js) */
  TP['q'] = p => { base(p, MT); [[1, 3], [9, 6], [5, 12], [12, 13]].forEach(([x, y]) => p.rect(x, y, 3, 1, TL)); [[4, 2], [13, 4], [2, 9], [10, 10], [7, 14]].forEach(([x, y]) => { p.rect(x, y, 1, 3, EM); p.px(x + 1, y + 1, EM); }); p.rect(6, 7, 2, 1, SK); };   // marsh: wet ground, reeds, a glint of water
  TP['y'] = p => { grass(p); [[1, 5, 6], [8, 2, 5], [5, 11, 7], [11, 13, 4]].forEach(([x, y, w]) => p.rect(x, y, w, 1, EM)); [[3, 3, RO], [11, 4, AY], [6, 9, RO], [13, 11, RO], [2, 13, AY]].forEach(([x, y, c]) => { p.rect(x, y, 2, 2, c); p.px(x, y, CR); }); };   // beach morning glory: runners over the ground, pink and purple trumpets
  /* the island's own plants (all native to Fiji; the list and where it was checked is in DESIGN.md) */
  TP['D'] = p => { TP['w'](p); [[3, 9, 5], [6, 10, 5], [9, 10, 5], [12, 9, 5]].forEach(([x, y, h]) => p.rect(x, y, 1, h, WN)); p.rect(4, 12, 2, 1, WN); p.rect(10, 12, 2, 1, WN); p.disc(8, 6, 6, IN); p.disc(8, 6, 5, EM); p.disc(6, 5, 2, TL); p.px(10, 4, MT); p.px(11, 7, TL); p.px(5, 8, MT); };   // mangrove (dogo, tiri): arching roots standing in the shallows
  TP['V'] = p => { sand(p); p.rect(7, 8, 2, 6, WN); p.px(6, 13, WN); p.px(5, 14, WN); p.px(9, 13, WN); p.px(10, 14, WN); p.rect(7, 14, 1, 2, WN);            // pandanus (vadra, the screw pine): stilt roots, a crown of sword leaves, an orange fruit
    [[8, 1, 1, 7], [2, 4, 6, 1], [9, 4, 6, 1], [3, 1, 1, 1], [4, 2, 1, 1], [5, 3, 2, 1], [12, 1, 1, 1], [11, 2, 1, 1], [9, 3, 2, 1], [3, 7, 1, 1], [4, 6, 1, 1], [5, 5, 2, 1], [12, 7, 1, 1], [11, 6, 1, 1], [9, 5, 2, 1]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    p.px(8, 1, IN); p.px(2, 4, IN); p.px(14, 4, IN); p.px(3, 1, IN); p.px(12, 1, IN); p.rect(9, 8, 2, 2, AM); p.px(9, 8, BT); };
  TP['A'] = p => { grass(p); p.rect(7, 7, 2, 9, IN); p.rect(8, 8, 1, 8, WN);                                                                              // tree fern (balabala): a slim dark trunk under an umbrella of fronds
    [[1, 5, 6, 1], [9, 5, 6, 1], [2, 3, 5, 1], [9, 3, 5, 1], [4, 1, 3, 1], [9, 1, 3, 1], [0, 7, 3, 1], [13, 7, 3, 1], [7, 2, 2, 5]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    [[1, 6], [14, 6], [2, 4], [13, 4], [4, 2], [11, 2], [0, 8], [15, 8]].forEach(([x, y]) => p.px(x, y, IN)); p.px(5, 5, MT); p.px(10, 3, MT); p.px(8, 3, MT); };
  TP['X'] = p => { TP['p'](p); p.rect(4, 13, 9, 2, AM); p.rect(5, 1, 6, 13, IN); p.rect(6, 2, 4, 11, LV); p.rect(6, 2, 1, 11, CR); p.rect(7, 4, 2, 1, PW); p.rect(7, 7, 2, 2, PW); p.px(8, 11, PW); };   // the standing stone
  TP['S'] = p => { sand(p); p.rect(7, 8, 2, 8, WN); p.rect(2, 2, 12, 7, IN); p.rect(3, 3, 10, 5, BT); p.rect(4, 5, 6, 1, WN); p.rect(10, 4, 1, 3, WN); p.px(11, 5, WN); };   // a signpost: an arrow
  /* Things lying on the ground (the backpack, a coconut, the idol) are not tiles of their own: data.js lays the
     item's icon over whatever ground it is on. */
  G.addTiles(TP);
  /* the sea moves: now and then swap each sea tile for its second picture. A tile somebody has drawn by hand is left alone. */
  G.overlays = G.overlays || [];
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
  G.ISLAND_ART = {
    bush: bush,
    fern: p => { [[8, 5, 12], [5, 7, 13], [11, 7, 13], [3, 10, 14], [13, 10, 14]].forEach(([x, y, to]) => p.rect(x, y, 1, to - y, IN));
      [[8, 6, 12], [5, 8, 13], [11, 8, 13], [3, 11, 14], [13, 11, 14]].forEach(([x, y, to]) => { p.rect(x - 1, y, 1, to - y - 1, EM); p.rect(x + 1, y, 1, to - y - 1, EM); });
      p.rect(6, 12, 5, 2, IN); p.rect(7, 12, 3, 1, MT); p.px(8, 5, MT); p.px(5, 7, MT); p.px(11, 7, MT); },
    rock: p => { p.disc(7, 9, 5, IN); p.disc(7, 9, 4, LV); p.disc(12, 12, 3, IN); p.disc(12, 12, 2, PW); p.px(5, 7, CR); p.px(6, 7, CR); p.px(11, 11, LV); p.rect(4, 13, 6, 1, PW); },
    log: p => { p.rect(1, 7, 14, 7, IN); p.rect(2, 8, 12, 5, WN); p.rect(2, 8, 12, 1, AM); p.rect(11, 8, 3, 5, PE); p.rect(12, 9, 1, 3, AM); p.px(5, 10, IN); p.px(8, 11, IN); p.px(4, 12, AM); },
    mound: p => { p.rect(5, 8, 6, 1, AM); p.rect(3, 9, 10, 1, AM); p.rect(2, 10, 12, 4, AM); p.rect(5, 9, 6, 1, BT); p.rect(3, 10, 10, 3, BT); p.px(6, 10, CR); p.px(9, 11, PE); p.px(5, 12, PE); p.px(11, 12, PE); },
    mat: p => { p.rect(2, 1, 12, 14, IN); p.rect(3, 2, 10, 12, AM); [4, 7, 10].forEach(y => p.rect(3, y + 1, 10, 1, WN)); p.rect(4, 2, 8, 3, CR); p.rect(4, 4, 8, 1, LV); }
  };

  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    pack:    { name: 'BACKPACK', hold: false, icon: p => pack(p, 0, 0) },
    idol:    { name: 'HIDDEN IDOL', hold: false, icon: p => { p.rect(2, 0, 4, 8, IN); p.rect(3, 1, 2, 6, BT); p.px(3, 2, RB); p.rect(3, 5, 2, 1, AM); } },
    advantage: { name: 'ADVANTAGE', hold: false, icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(2, 2, 4, 4, CR); p.rect(3, 3, 2, 1, IN); p.px(4, 5, RB); p.px(3, 5, RB); } },
    note:    { name: 'NOTE', hold: false, icon: p => { p.rect(1, 0, 6, 8, IN); p.rect(2, 1, 4, 6, BT); p.rect(3, 2, 2, 1, WN); p.rect(3, 4, 2, 1, WN); } },
    coconut: { name: 'COCONUT', hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, WN); p.px(3, 3, AM); p.px(5, 3, IN); } },
    bamboo:  { name: 'BAMBOO', hold: false, icon: p => { p.rect(1, 0, 2, 8, MT); p.rect(4, 0, 2, 8, MT); p.rect(1, 3, 2, 1, EM); p.rect(4, 5, 2, 1, EM); p.px(6, 1, EM); } }
  });
})();
