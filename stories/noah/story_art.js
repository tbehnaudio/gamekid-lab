/* story_art.js - STORY (Noah's Ark). The pictures: map tiles and Noah's back view.
   Everything is drawn in code, in the lab's 16-color palette. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;

  /* ================= TILES (16x16) ================= */
  const TP = {};
  const L = G.LIB, base = L.base;                                          // the shared library of forms (src/tile_library.js)
  const earth = L.sand;                                          // ground that is bare earth
  const grass = L.grass;
  /* tent cloth: dark goat hair, woven in long strips and sewn edge to edge (RESEARCH.md, 10g). The outside of a tent is one
     picture standing over these tiles (the 'noahtent' template, below); this tile is also the cloth wall seen from inside. */
  function tent(p) { base(p, WN); [3, 7, 11, 15].forEach(y => p.rect(0, y, 16, 1, IN)); p.rect(0, 5, 16, 1, AM); p.rect(0, 13, 16, 1, AM); p.px(4, 1, AM); p.px(11, 9, AM); }

  TP['.'] = earth;
  TP['g'] = grass;
  TP['h'] = p => { base(p, MT); p.rect(0, 5, 16, 1, EM); p.rect(0, 12, 16, 1, EM); p.px(4, 2, CR); p.px(11, 9, CR); };   // hillside
  TP['p'] = L.path;                                                    // worn path
  TP['#'] = p => { base(p, WN); p.disc(5, 6, 4, AY); p.disc(11, 10, 4, AY); p.rect(3, 5, 3, 1, LV); p.rect(10, 9, 2, 1, LV); }; // rock
  TP['t'] = L.tree(earth);                                             // olive tree
  TP['T'] = tent;
  TP['D'] = p => { earth(p); p.rect(0, 0, 16, 13, IN); p.rect(2, 1, 12, 3, WN); p.rect(0, 11, 16, 5, PE); p.rect(0, 11, 16, 1, AM); p.rect(3, 13, 2, 1, AM); p.rect(9, 14, 3, 1, AM); p.rect(0, 0, 4, 12, WN); p.rect(0, 0, 1, 16, IN); p.rect(3, 0, 1, 12, IN); p.rect(1, 4, 2, 1, PE); p.rect(1, 8, 2, 1, PE); };   // a tent's open front: dark inside, a mat at the sill, the flap tied back
  TP['W'] = p => { earth(p); p.disc(8, 9, 6, IN); p.disc(8, 9, 5, LV); p.disc(8, 9, 3, SA); p.rect(2, 1, 2, 9, WN); p.rect(12, 1, 2, 9, WN); p.rect(2, 1, 12, 2, WN); p.rect(7, 3, 1, 4, IN); }; // well
  TP['F'] = p => { base(p, BT); for (let x = 1; x < 16; x += 3) { p.rect(x, 3, 1, 12, AM); p.rect(x, 1, 1, 3, PE); p.px(x + 1, 2, AM); } };                // ripe grain
  /* 'f', the sheep pen wall, is drawn further down with the goat pen: one thin stone wall that joins up (G.noahWall) */
  TP['A'] = p => { base(p, MT); p.rect(2, 8, 12, 7, IN); p.rect(3, 9, 12 - 2, 5, LV); p.rect(4, 5, 8, 4, IN); p.rect(5, 6, 6, 2, PW); p.px(6, 11, PW); p.px(10, 12, PW); }; // altar of stones
  TP['S'] = p => { earth(p); p.disc(8, 9, 5, IN); p.disc(8, 9, 4, CR); p.rect(11, 6, 4, 4, IN); p.rect(12, 7, 2, 2, PE); p.rect(5, 13, 1, 3, IN); p.rect(10, 13, 1, 3, IN); };   // sheep
  TP['w'] = p => { base(p, SK); p.rect(1, 4, 5, 1, CR); p.rect(9, 10, 5, 1, CR); p.rect(5, 13, 3, 1, SA); p.rect(11, 2, 3, 1, SA); };                       // stream
  TP['B'] = p => { base(p, SK); p.rect(0, 2, 16, 12, WN); [1, 5, 9, 13].forEach(x => p.rect(x, 2, 1, 12, IN)); p.rect(0, 2, 16, 1, IN); p.rect(0, 13, 16, 1, IN); };          // plank bridge
  TP['L'] = p => { earth(p); p.rect(1, 9, 14, 5, IN); p.rect(2, 10, 12, 3, WN); p.rect(3, 5, 10, 5, IN); p.rect(4, 6, 8, 3, WN); p.disc(3, 11, 1, PE); p.disc(12, 7, 1, PE); }; // cut logs
  TP['o'] = p => { earth(p); p.rect(7, 7, 2, 2, CR); p.px(6, 8, LV); p.px(9, 7, LV); p.px(8, 5, CR); p.px(8, 10, CR); };        // something small catching the light
  const post = p => { earth(p); p.rect(1, 2, 2, 13, WN); p.rect(13, 2, 2, 13, WN); p.px(1, 1, IN); p.px(14, 1, IN); };             // the gateposts
  TP['1'] = p => { post(p); p.rect(1, 11, 14, 2, WN); p.rect(1, 13, 14, 1, IN); };                                             // one rail up
  TP['2'] = p => { TP['1'](p); p.rect(1, 7, 14, 2, WN); p.rect(1, 9, 14, 1, IN); };                                            // two
  TP['H'] = p => { TP['2'](p); p.rect(1, 3, 14, 2, WN); p.rect(1, 5, 14, 1, IN); p.px(3, 4, AM); p.px(12, 8, AM); p.px(3, 12, AM); }; // three, pegged
  /* Chapter 2: the building ground */
  TP[','] = p => { base(p, PE); p.px(3, 4, AM); p.px(11, 2, AM); p.px(7, 10, AM); p.px(13, 13, AM); p.px(1, 13, CR); p.px(9, 6, CR); };      // levelled ground, raked flat
  TP['i'] = p => { TP[','](p); p.rect(6, 12, 5, 2, AM); p.rect(7, 4, 3, 9, IN); p.rect(8, 5, 1, 8, WN); p.rect(6, 3, 5, 2, IN); p.rect(7, 3, 3, 1, PE); p.px(10, 7, CR); p.px(11, 8, CR); };   // a stake, with the cord tied on
  TP['Y'] = p => { grass(p); p.rect(7, 9, 2, 7, IN); p.rect(7, 10, 1, 6, WN); [[8, 0, 1], [7, 1, 3], [6, 3, 5], [5, 5, 7], [4, 7, 9], [3, 9, 11]].forEach(([x, y, w]) => { p.rect(x - 1, y, w + 2, 2, IN); p.rect(x, y, w, 2, EM); p.px(x + 1, y, MT); }); };   // a gopher tree: tall and straight
  TP['k'] = p => { grass(p); p.disc(8, 9, 6, IN); p.disc(7, 8, 3, WN); p.px(5, 7, PW); p.px(9, 10, PW); p.rect(10, 5, 2, 1, AY); };   // the pitch seep
  TP['y'] = p => { grass(p); p.rect(8, 9, 2, 7, IN); p.rect(8, 10, 1, 6, WN); [[9, 0, 1], [8, 1, 3], [7, 3, 5], [6, 5, 7], [5, 7, 9], [4, 9, 11]].forEach(([x, y, w]) => { p.rect(x - 1, y, Math.min(w + 2, 17 - x), 2, IN); p.rect(x, y, Math.min(w, 16 - x), 2, EM); p.px(x + 1, y, MT); }); };   // the same tree, shuddering under the axe
  TP['u'] = p => { grass(p); p.rect(5, 9, 6, 5, IN); p.rect(6, 10, 4, 3, WN); p.rect(6, 9, 4, 2, PE); p.px(7, 10, AM); p.px(8, 9, AM); p.px(4, 13, IN); p.px(11, 13, IN); };                     // a stump
  TP['l'] = p => { TP['u'](p); p.rect(0, 3, 16, 6, IN); p.rect(0, 4, 15, 4, WN); p.rect(1, 4, 12, 1, AM); p.disc(13, 6, 2, PE); p.px(13, 6, AM); p.px(4, 6, IN); p.px(8, 7, IN); p.px(2, 2, EM); p.px(6, 2, EM); };   // the trunk lying where it fell
  TP['q'] = p => { TP[','](p); p.rect(2, 8, 12, 6, IN); p.rect(3, 9, 10, 4, LV); p.rect(4, 9, 8, 1, CR); p.rect(5, 10, 6, 1, PW); p.px(12, 12, PW); p.rect(1, 14, 14, 1, AM); };                 // the whetstone, hollowed with use
  TP['r'] = p => { grass(p); p.rect(1, 6, 14, 7, IN); p.rect(2, 7, 12, 5, WN); p.rect(3, 8, 10, 3, IN); p.rect(3, 10, 10, 1, AM); p.rect(2, 13, 2, 2, IN); p.rect(12, 13, 2, 2, IN); p.px(2, 7, PE); };   // a trunk hollowed into a trough, empty
  TP['R'] = p => { TP['r'](p); p.rect(3, 8, 10, 3, BT); p.px(4, 8, CR); p.px(8, 9, AM); p.px(11, 8, CR); p.px(6, 7, BT); p.px(10, 7, BT); };   // and full of feed
  const logs = (p, rows) => { TP[','](p); rows.forEach(([y, n]) => { for (let i = 0; i < n; i++) { const x = 1 + i * 5 + (4 - n) * 2; p.disc(x + 2, y, 2, IN); p.disc(x + 2, y, 1, PE); p.px(x + 2, y, AM); } }); p.rect(1, 15, 14, 1, AM); };
  TP['m'] = p => logs(p, [[12, 3], [8, 2]]);                                                                                                // a few trunks, end on
  TP['M'] = p => logs(p, [[12, 3], [8, 3], [4, 2]]);                                                                                         // a full stack

  /* Chapter 2: the homestead (homestead.js). Light from the top left: a light, a middle and a dark on each surface. */
  const rock = (p, x, y, w, h) => { p.rect(x, y, w, h, IN); p.rect(x + 1, y + 1, w - 2, h - 2, LV); p.rect(x + 1, y + 1, w - 3, 1, CR); p.rect(x + w - 2, y + h - 2, 1, 1, PW); if (w > 4) p.rect(x + 2, y + h - 2, w - 3, 1, PW); };
  TP['z'] = p => { earth(p); rock(p, 1, 9, 6, 5); rock(p, 6, 10, 6, 5); rock(p, 10, 8, 5, 5); rock(p, 3, 5, 6, 5); rock(p, 8, 4, 5, 5); rock(p, 6, 1, 5, 4); };   // field stones, heaped
  TP['x'] = p => { earth(p); p.disc(5, 10, 5, IN); p.disc(11, 9, 5, IN); p.disc(8, 5, 4, IN); p.disc(5, 10, 4, TL); p.disc(11, 9, 4, TL); p.disc(8, 5, 3, TL); p.rect(3, 8, 3, 2, EM); p.rect(9, 6, 3, 2, EM); p.rect(7, 3, 2, 2, EM); p.rect(6, 12, 3, 2, WN); p.rect(12, 11, 2, 2, WN); [[1, 6], [4, 4], [12, 3], [15, 7], [9, 14], [2, 13]].forEach(([x, y]) => p.px(x, y, CR)); };   // a thorn thicket

  /* ---- the pen walls: one thin wall of field stones that joins its neighbours, so a pen reads as one unbroken line ----
     A wall tile is drawn from which sides it joins (1 north, 2 east, 4 south, 8 west) and what it is:
     'foot' the line of a wall, dug and begun; 'wall' stone; 'thorn' stone with thorn brush along the top.
     Each shape has its own map character. homestead.js picks the right one for every wall tile (dress()).
     The run is seamless: nothing is drawn across a joined edge, and the stones and barbs repeat every tile. */
  const WALL_MASKS = [3, 5, 6, 9, 10, 11, 12, 14], WALL_STYLES = ['foot', 'wall', 'thorn'], WALL_POOL = '03456789adesCINPXZ$%&*+-';
  function wallTile(p, mask, style) {
    earth(p);
    const A = 5, B = 10;                                                       // the wall is six dots thick, through the middle of the tile
    const arms = [[A, A, B, B]];
    if (mask & 1) arms.push([A, 0, B, A]); if (mask & 4) arms.push([A, B, B, 15]);
    if (mask & 8) arms.push([0, A, A, B]); if (mask & 2) arms.push([B, A, 15, B]);
    const U = (x, y) => arms.some(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
    /* off the tile's edge the wall goes on if this tile joins that way, so no outline is drawn across a join */
    const on = (x, y) => (x < 0 || x > 15 || y < 0 || y > 15) ? U(Math.max(0, Math.min(15, x)), Math.max(0, Math.min(15, y))) : U(x, y);
    const edge = (x, y) => !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
    const along = (x, y) => (x < A || x > B) ? x : y;                           // how far along the run this dot is
    if (style === 'foot') {                                                    // a shallow trench with the first stones set in it
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (U(x, y) && !edge(x, y)) p.px(x, y, (along(x, y) % 8 < 3) ? LV : AM);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (U(x, y) && !edge(x, y) && along(x, y) % 8 === 3) p.px(x, y, WN);
      return;
    }
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!U(x, y)) { if (x < 16 && y < 16 && (on(x - 1, y) || on(x, y - 1)) && !on(x, y)) p.px(x, y, AM); continue; }   // its shadow, down and to the right
      if (edge(x, y)) { p.px(x, y, IN); continue; }
      const lit = edge(x - 1, y) || edge(x, y - 1), dark = edge(x + 1, y) || edge(x, y + 1);
      const k = along(x, y), row = (x < A || x > B) ? y : x, joint = (row <= 7 ? k % 8 === 2 : k % 8 === 6);             // joints between stones, staggered
      p.px(x, y, joint ? PW : lit && !dark ? CR : dark && !lit ? PW : LV);
    }
    if (style !== 'thorn') return;
    /* thorn brush laid along the top: a dark tangle down the middle, barbs out over both edges */
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!U(x, y) || edge(x, y)) continue;
      const mid = !edge(x - 1, y) && !edge(x + 1, y) && !edge(x, y - 1) && !edge(x, y + 1), k = along(x, y);
      if (mid) p.px(x, y, k % 4 === 1 ? EM : k % 4 === 3 ? WN : TL);
      else if (k % 4 === 0) p.px(x, y, WN);                                    // a branch reaching for the edge
    }
    const barb = (x, y, dx, dy) => { p.px(x, y, WN); p.px(x + dx, y + dy, CR); };
    arms.slice(1).forEach(r => {
      const horiz = r[1] === A && r[3] === B;
      if (horiz) for (let x = r[0]; x <= r[2]; x++) { if (x % 4 === 0) barb(x, A, 0, -1); if (x % 4 === 2) barb(x, B, 0, 1); }
      else for (let y = r[1]; y <= r[3]; y++) { if (y % 4 === 0) barb(A, y, -1, 0); if (y % 4 === 2) barb(B, y, 1, 0); }
    });
  }
  WALL_STYLES.forEach((st, si) => WALL_MASKS.forEach((m, mi) => { TP[WALL_POOL[si * 8 + mi]] = p => wallTile(p, m, st); }));
  G.noahWall = {
    chars: WALL_POOL.split(''),
    ch: (mask, style) => WALL_POOL[WALL_STYLES.indexOf(style) * 8 + Math.max(0, WALL_MASKS.indexOf(mask) < 0 ? 4 : WALL_MASKS.indexOf(mask))],
    info: ch => { const i = typeof ch === 'string' && ch.length === 1 ? WALL_POOL.indexOf(ch) : -1; return i < 0 ? null : { mask: WALL_MASKS[i % 8], style: WALL_STYLES[i >> 3] }; }
  };
  TP['f'] = p => wallTile(p, 10, 'wall'); TP['v'] = TP['f']; TP['c'] = p => wallTile(p, 10, 'foot'); TP['V'] = p => wallTile(p, 10, 'thorn');   // the plain forms, before dress() joins them up
  TP['G'] = p => { earth(p); p.rect(0, 4, 16, 8, IN); p.rect(0, 5, 16, 2, BT); p.rect(0, 7, 16, 2, AM); p.rect(0, 9, 16, 2, BT); [3, 8, 12].forEach(x => p.rect(x, 4, 1, 8, WN)); p.rect(0, 3, 2, 10, IN); p.rect(14, 3, 2, 10, IN); p.rect(0, 4, 1, 8, WN); p.rect(14, 4, 1, 8, WN); p.rect(0, 12, 16, 1, AM); };   // a hurdle of woven sticks, wedged in the gap
  const pot = (p, x, top) => { p.rect(x + 1, 3, 5, 2, IN); p.rect(x, 5, 7, 10, IN); p.rect(x + 1, 6, 5, 8, PE); p.rect(x + 1, 6, 2, 6, BT); p.rect(x + 4, 8, 2, 6, AM); p.rect(x + 2, 3, 3, 2, top); };
  TP['j'] = p => { earth(p); pot(p, 1, IN); pot(p, 8, IN); };                                                                           // store jars, empty
  TP['n'] = p => { earth(p); pot(p, 1, CR); p.rect(2, 2, 5, 2, IN); p.rect(3, 2, 3, 1, CR); pot(p, 8, IN); };                              // one sealed with a clay lid
  TP['J'] = p => { TP['n'](p); pot(p, 8, CR); p.rect(9, 2, 5, 2, IN); p.rect(10, 2, 3, 1, CR); };                                         // both sealed
  TP['b'] = p => { earth(p); p.rect(1, 6, 8, 9, IN); p.rect(2, 7, 6, 7, AM); p.rect(2, 9, 6, 1, WN); p.rect(2, 12, 6, 1, WN); p.rect(2, 6, 6, 2, BT); p.rect(9, 9, 6, 6, IN); p.rect(10, 10, 4, 4, AM); p.rect(10, 9, 4, 2, BT); p.px(4, 6, CR); p.px(12, 9, CR); };   // baskets of grain
  TP['E'] = p => { earth(p); p.disc(8, 9, 6, IN); p.disc(8, 9, 5, LV); p.disc(8, 9, 3, IN); p.rect(6, 8, 5, 3, PW); p.rect(7, 8, 2, 2, RB); p.rect(9, 9, 1, 2, AM); p.px(7, 8, BT); p.rect(4, 5, 3, 2, CR); p.rect(10, 12, 2, 1, PW); };   // the hearth: a ring of stones, embers under ash
  TP['Q'] = p => { earth(p); p.rect(1, 6, 14, 8, IN); p.rect(2, 7, 12, 6, LV); p.rect(2, 7, 11, 1, CR); p.rect(3, 12, 11, 1, PW); p.rect(4, 3, 8, 5, IN); p.rect(5, 4, 6, 3, PW); p.rect(5, 4, 5, 1, LV); p.rect(4, 9, 7, 2, CR); p.px(12, 10, CR); };   // the grinding stone: a saddle stone and the hand stone that rides it
  TP['K'] = p => { earth(p); p.rect(0, 5, 16, 9, IN); p.rect(1, 6, 14, 7, WN); p.rect(1, 6, 14, 1, AM); p.rect(3, 7, 10, 5, IN); p.rect(4, 8, 8, 3, CR); p.rect(4, 10, 8, 1, PE); p.rect(2, 14, 2, 1, IN); p.rect(12, 14, 2, 1, IN); };   // the kneading trough, dough in it
  /* the tent you walk into */
  TP['^'] = p => TP['D'](p);                                                                                                              // Noah's tent door, open: walk through it
  TP['_'] = p => { base(p, PE); for (let y = 3; y < 16; y += 4) p.rect(0, y, 16, 1, AM); p.rect(3, 1, 2, 1, BT); p.rect(11, 9, 2, 1, BT); p.rect(7, 5, 2, 1, BT); };   // woven mats on the floor
  TP['='] = p => { TP['_'](p); p.rect(5, 0, 6, 16, IN); p.rect(6, 0, 4, 16, WN); p.rect(6, 0, 1, 16, AM); [2, 7, 12].forEach(y => p.rect(8, y, 1, 3, IN)); };        // the curtain between his side and hers, goat hair
  TP['~'] = p => { TP['_'](p); p.rect(1, 2, 14, 13, IN); p.rect(2, 3, 12, 11, CR); p.rect(2, 7, 12, 7, RB); p.rect(2, 7, 12, 1, RO); p.rect(4, 4, 8, 2, LV); p.rect(3, 12, 10, 1, WN); };   // the bed: fleeces and a blanket
  TP['?'] = p => { TP['_'](p); p.rect(2, 6, 12, 8, IN); p.rect(3, 7, 10, 6, WN); p.rect(3, 7, 10, 1, AM); p.rect(3, 10, 10, 1, IN); p.rect(5, 8, 2, 1, PE); p.rect(10, 11, 2, 1, PE); p.px(8, 12, PE); };   // the old tent cloth, folded, holes showing
  TP['['] = p => { earth(p); [[2, 3], [12, 3], [7, 11]].forEach(([x, y]) => { p.rect(x, y, 3, 3, IN); p.px(x + 1, y + 1, WN); }); p.rect(4, 4, 8, 1, CR); p.rect(4, 5, 1, 1, CR); p.rect(5, 6, 1, 2, CR); p.rect(6, 8, 1, 2, CR); p.rect(11, 5, 1, 2, CR); p.rect(10, 7, 1, 2, CR); p.rect(9, 9, 1, 2, CR); };   // the store tent's site: three pole holes and a cord
  TP['>'] = p => { TP['D'](p); p.rect(5, 6, 6, 9, IN); p.rect(6, 7, 4, 7, PE); p.rect(6, 7, 1, 6, BT); p.rect(6, 5, 4, 2, CR); p.rect(5, 5, 6, 1, IN); };          // the store tent's door, a sealed jar just inside
  const oven = (p, mouth) => { earth(p); p.disc(8, 9, 7, IN); p.disc(8, 9, 6, PE); p.rect(3, 5, 5, 3, BT); p.rect(9, 11, 4, 3, AM); p.rect(5, 2, 6, 4, IN); p.rect(6, 3, 4, 2, mouth); p.rect(2, 15, 12, 1, WN); };
  TP['O'] = p => oven(p, WN);                                                                                                           // the clay oven, cold: fed and filled from the top
  TP['U'] = p => { oven(p, RB); p.rect(7, 3, 2, 2, BT); p.px(8, 1, LV); p.px(7, 0, LV); };                                                 // and with a fire in it
  /* the homestead grows: clay at the stream bank for a second oven, and the table he builds her from the ark's short ends */
  /* the clay bank: a stretch of the stream's own bank, where the earth is cut away and red clay shows. It is terrain, not a thing:
     it joins its neighbours left and right with no outline, so three in a row read as one bank. You dig from it as often as you like. */
  TP['('] = p => {
    earth(p);
    p.rect(0, 5, 16, 11, AM);                                                   // the cut face of the bank
    [[0, 4, 3], [5, 4, 4], [11, 4, 5]].forEach(q => p.rect(q[0], q[1], q[2], 1, PE));  // the lip, where the turf breaks
    p.rect(0, 5, 16, 1, PE);
    p.rect(0, 8, 7, 2, RB); p.rect(9, 9, 7, 2, RB); p.rect(2, 12, 6, 2, RB); p.rect(11, 13, 5, 1, RB);   // bands of red clay
    p.rect(0, 11, 16, 1, WN); p.rect(5, 9, 5, 3, IN); p.rect(6, 10, 4, 2, WN); p.px(6, 9, RB);            // a seam, and a scoop dug out
    p.px(13, 7, PE); p.px(2, 10, PE); p.px(12, 14, PE);
    p.rect(0, 15, 16, 1, SK); p.rect(3, 15, 3, 1, CR); p.rect(10, 15, 2, 1, CR);   // wet at the foot, where the stream laps it
  };
  TP['!'] = p => { TP['_'](p); p.rect(1, 3, 14, 8, IN); p.rect(2, 4, 12, 6, AM); p.rect(2, 4, 12, 1, BT); p.rect(2, 6, 12, 1, WN); p.rect(2, 8, 12, 1, WN); p.px(3, 5, PE); p.px(12, 5, PE); p.px(3, 9, PE); p.px(12, 9, PE); p.rect(2, 11, 2, 4, IN); p.rect(12, 11, 2, 4, IN); p.rect(4, 11, 8, 1, WN); };   // a low table of gopher planks, pegged

  /* ---- Chapter 2: the ark going up on the building ground (ch2.js). These tiles have names, not single letters. ----
     Seen like everything else here: from the south and a little above. So a wall across the view shows its top and its
     face; a wall running away from you shows its top only. Planks run the length of the ark. */
  const planks = (p, wood, seam) => { base(p, wood); [3, 7, 11, 15].forEach(y => p.rect(0, y, 16, 1, seam)); };
  TP['aF'] = p => { planks(p, AM, WN); p.rect(5, 0, 1, 3, WN); p.rect(12, 8, 1, 3, WN); p.px(2, 5, PE); p.px(9, 1, PE); p.px(14, 13, PE); p.px(6, 9, PE); p.rect(0, 0, 16, 1, BT); };   // the bottom: planks edge to edge, pegged
  TP['aX'] = p => { TP['aF'](p); p.rect(0, 0, 1, 16, CR); p.rect(2, 0, 1, 16, CR); for (let y = 1; y < 16; y += 4) p.px(1, y, CR); p.rect(13, 1, 3, 2, PE); p.rect(14, 9, 2, 2, PE); };          // one plank too many: a chalk line where the cord ended
  const face = (p, y, h) => { p.rect(0, y, 16, h, IN); for (let j = y + 1; j < y + h - 1; j += 3) { p.rect(0, j, 16, 2, PE); p.rect(0, j + 1, 16, 1, BT); p.rect(0, j + 2, 16, 1, AM); } p.px(4, y + 2, WN); p.px(11, y + 5, WN); p.px(7, y + 8, WN); };
  TP['aN'] = p => { TP[','](p); p.rect(0, 0, 16, 5, IN); p.rect(0, 1, 16, 3, PE); p.rect(0, 1, 16, 1, CR); face(p, 5, 11); };                         // a side across the view: its top, then its planked face
  TP['aW'] = p => { TP[','](p); p.rect(4, 0, 8, 16, IN); p.rect(5, 0, 6, 16, PE); p.rect(5, 0, 1, 16, CR); p.rect(10, 0, 1, 16, AM); [3, 11].forEach(y => p.rect(5, y, 6, 1, WN)); p.rect(12, 0, 2, 16, AM); };   // an end wall running away: its top only
  TP['aP'] = p => { TP[','](p); p.rect(2, 0, 12, 6, IN); p.rect(3, 1, 10, 4, PE); p.rect(3, 1, 10, 1, CR); p.rect(2, 6, 12, 10, IN); p.rect(3, 6, 10, 9, WN); p.rect(3, 6, 3, 9, AM); p.rect(10, 6, 3, 9, IN); p.rect(11, 6, 1, 9, WN); p.px(7, 9, PE); p.px(7, 12, PE); };   // a corner post
  TP['aG'] = p => { TP['aF'](p); p.rect(0, 0, 2, 16, IN); p.rect(14, 0, 2, 16, IN); p.rect(0, 0, 1, 16, WN); p.rect(15, 0, 1, 16, WN); p.rect(2, 13, 12, 3, IN); p.rect(2, 14, 12, 1, PE); };   // the gap left for the door, with its sill
  G.addTiles(TP);

  /* ================= THINGS TALLER THAN A TILE =================
     A test (Tom, 2026-12-01): props drawn the way the people are, from the front and a little above, so you see the top and
     the front face and the thing stands taller than its tile. 16 wide, 24 high; it stands on the bottom 16 and blocks one tile.
     Only the well so far. The furniture lift (src/map_edits.js) makes the 'W' tile an object; data.js gives that object this look. */
  /* the hearth: a low ring of stones with the fire bed in it, seen from the front and a little above. The embers always glow. */
  function hearthPic(p) {
    const stone = (x, y, w, h) => {                                                          // one rounded field stone
      p.rect(x + 1, y, w - 2, h, IN); p.rect(x, y + 1, w, h - 2, IN);
      p.rect(x + 1, y + 1, w - 2, h - 2, LV); p.rect(x + 1, y + 1, w - 3, 1, CR); p.rect(x + 2, y + h - 2, w - 3, 1, PW);
    };
    p.rect(2, 22, 13, 1, AM);
    [[3, 10, 4, 4], [6, 9, 4, 4], [9, 10, 4, 4]].forEach(q => stone(...q));                    // the far side of the ring, smaller
    p.rect(3, 13, 10, 5, IN); p.rect(4, 13, 8, 4, WN);                                        // the bed of ash inside the ring
    p.rect(5, 14, 2, 1, RB); p.rect(8, 15, 3, 1, RB); p.px(6, 15, BT); p.px(9, 14, BT); p.px(10, 16, AM); p.px(5, 16, RB); p.px(7, 16, BT);   // embers
    [[0, 12, 4, 5], [12, 12, 4, 5]].forEach(q => stone(...q));                                // the two sides
    [[1, 16, 5, 5], [5, 17, 6, 5], [10, 16, 5, 5]].forEach(q => stone(...q));                  // the near side, nearest and biggest
    p.px(7, 7, LV); p.px(8, 5, LV); p.px(7, 3, CR); p.px(9, 1, LV);                            // a thread of smoke
  }
  /* the oven: a clay dome open at the top, fed and filled from above, with a small stoke hole at the foot (a tannur; RESEARCH.md, 10f) */
  function ovenPic(p, lit) {
    p.rect(2, 22, 13, 2, AM);
    p.rect(4, 3, 8, 1, IN); p.rect(3, 4, 10, 4, IN); p.rect(2, 7, 12, 4, IN); p.rect(1, 11, 14, 11, IN); p.rect(2, 22, 12, 1, IN);    // the dome, cut off flat at the top: a wide mouth
    p.rect(4, 7, 8, 1, PE); p.rect(3, 8, 10, 3, PE); p.rect(2, 11, 12, 10, PE);
    p.rect(3, 8, 3, 3, BT); p.rect(2, 11, 3, 8, BT); p.rect(11, 9, 2, 2, AM); p.rect(11, 11, 3, 10, AM); p.rect(3, 20, 10, 1, AM);   // light from the left, shade on the right
    p.rect(5, 13, 5, 1, AM); p.px(7, 16, AM); p.px(4, 18, AM);                                // hand marks in the clay
    /* the open top, seen from a little above: a ring of clay round a dark hole, not a lid */
    p.rect(4, 6, 8, 1, CR); p.px(4, 5, BT); p.px(11, 5, BT);                                  // the near lip of the mouth, catching the light
    p.rect(5, 4, 6, 2, IN); p.rect(6, 5, 4, 1, lit ? RB : WN); if (lit) { p.rect(5, 4, 6, 1, RB); p.px(7, 5, BT); p.px(8, 5, CR); }
    p.rect(6, 17, 4, 5, IN); p.rect(7, 18, 2, 4, lit ? RB : WN); if (lit) p.px(7, 20, BT);    // the stoke hole at the foot
    if (lit) { p.rect(6, 1, 1, 3, RB); p.rect(8, 0, 2, 4, RB); p.px(8, 2, BT); p.px(9, 3, BT); p.px(10, 2, AM); p.px(5, 3, AM); }   // flames out of the top
  }
  /* A TENT, from outside: one picture three tiles wide, standing over its six tiles (which still do the blocking, and the door
     tile shows through the gap left for it). Long, low and dark: goat-hair cloth in sewn strips over a row of poles, the roof
     sagging between them, held by ropes. The style of the herders' tents of the region (RESEARCH.md, 10g); nothing about
     Noah's own dwelling before the flood is in Genesis. 48 wide, 40 high: 8 dots of roof rise above the back row. */
  G.defineTemplate('noahtent', {
    id: 'noahtent', version: 1, size: [48, 40], foot: { origin: [0, 24], blocks: [] },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] }, kinds: [], parts: {}, labels: {},
    draw(p) {
      const top = x => 3 + Math.round(3 * Math.abs(Math.sin((x - 8) * Math.PI / 16)));       // the back edge: up at each pole, sagging between
      for (let x = 1; x < 47; x++) {
        const t = top(x);
        p.rect(x, t, 1, 23 - t, WN);
        [8, 13, 18].forEach(y => p.px(x, y + (t >> 1) - 1, IN));                              // the seams between strips, following the sag
        p.px(x, 11 + (t >> 1), AM); p.px(x, t, IN);
      }
      for (let x = 0; x < 48; x += 3) p.px(x, 16 + (top(x) >> 1), AM);
      p.rect(0, 5, 1, 19, IN); p.rect(47, 5, 1, 19, IN);
      [8, 24, 40].forEach(x => { p.rect(x - 1, 0, 3, 4, IN); p.rect(x, 0, 1, 4, PE); });      // the poles, through the cloth
      p.rect(0, 23, 48, 2, IN); for (let x = 2; x < 48; x += 4) p.px(x, 24, PE);               // the front edge of the roof, stitched
      /* the front wall, with the middle left open for the door tile underneath */
      [[0, 16], [32, 16]].forEach(q => {
        p.rect(q[0], 25, q[1], 15, IN); p.rect(q[0] + 1, 25, q[1] - 2, 14, WN);
        [5, 10].forEach(d => { p.rect(q[0] + d, 27, 1, 10, AM); p.rect(q[0] + d + 1, 28, 1, 10, IN); });    // two soft folds in the hanging cloth
        for (let x = q[0] + 2; x < q[0] + q[1] - 1; x += 3) p.px(x, 38, IN);                    // the hem, uneven on the ground
      });
      [1, 46].forEach(x => { p.rect(x, 25, 1, 15, PE); });                                    // corner poles
      p.px(0, 39, CR); p.px(47, 39, CR);
    }
  });

  G.defineTemplate('noahtall', {
    id: 'noahtall', version: 1, size: [16, 24], foot: { origin: [0, 8], blocks: [[0, 0]] },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] }, kinds: ['well', 'hearth', 'oven'], parts: {}, labels: {},
    draw(p, dir, f, o) {
      if (o.kind === 'hearth') return hearthPic(p);
      if (o.kind === 'oven') return ovenPic(p, o.lit);
      p.rect(3, 22, 12, 2, AM);                                                              // its shadow on the ground
      p.rect(1, 12, 14, 10, IN); p.rect(2, 22, 12, 1, IN);                                    // the stone drum, front face
      p.rect(2, 13, 12, 9, LV); p.rect(2, 13, 2, 9, CR); p.rect(12, 13, 2, 9, PW);
      p.rect(2, 16, 12, 1, PW); p.rect(2, 19, 12, 1, PW);                                     // courses of stone
      [[6, 13], [10, 13], [4, 17], [8, 17], [12, 17], [6, 20], [10, 20]].forEach(q => p.rect(q[0], q[1], 1, 3, PW));
      p.rect(2, 7, 12, 1, IN); p.rect(1, 8, 14, 5, IN);                                       // the rim, seen from above
      p.rect(2, 8, 12, 4, CR); p.rect(2, 11, 12, 1, LV);
      p.rect(4, 9, 8, 2, IN); p.rect(5, 10, 6, 1, SA); p.px(6, 10, CR);                       // dark inside, a glint of water
      p.rect(1, 1, 3, 8, IN); p.rect(2, 2, 1, 7, WN); p.rect(12, 1, 3, 8, IN); p.rect(13, 2, 1, 7, WN);   // two posts
      p.rect(0, 0, 16, 3, IN); p.rect(1, 1, 14, 1, WN); p.px(3, 1, AM); p.px(11, 1, AM);        // the beam across
      p.rect(8, 3, 1, 4, CR); p.rect(7, 6, 3, 3, IN); p.px(8, 7, AM);                          // the rope and the bucket
    }
  });

  /* ================= THE OX (16x16), added to the engine's animals for this story ================= */
  G.animals.ox = function (p, dir, f, o) {
    const hide = o.coat == null ? AM : o.coat;
    if (dir === 'left' || dir === 'right') {
      const flip = dir === 'right', X = (x, w) => flip ? 16 - x - w : x, r = (x, y, w, h, c) => p.rect(X(x, w), y, w, h, c);
      r(5, 12, 2, 4, IN); r(12, 12, 2, 4, IN);                                    // legs
      if (f === 1) r(4, 14, 2, 2, IN); if (f === 2) r(13, 14, 2, 2, IN);
      r(4, 5, 12, 8, IN); r(5, 6, 10, 6, hide); r(5, 6, 10, 1, BT); r(8, 9, 3, 2, WN);   // the body, a patch on the flank
      r(0, 5, 5, 6, IN); r(1, 6, 3, 4, hide); r(0, 9, 2, 2, PE); r(2, 7, 1, 1, IN);      // head, muzzle, eye
      r(1, 3, 1, 2, CR); r(4, 3, 1, 2, CR);                                              // horns
      r(15, 6, 1, 5, IN);                                                               // tail
    } else {
      p.rect(4, 12, 2, 4, IN); p.rect(10, 12, 2, 4, IN);
      if (f === 1) p.rect(4, 15, 3, 1, IN); if (f === 2) p.rect(9, 15, 3, 1, IN);
      p.rect(3, 4, 10, 9, IN); p.rect(4, 5, 8, 7, hide); p.rect(4, 5, 8, 1, BT);
      if (dir === 'down') { p.rect(5, 7, 6, 6, IN); p.rect(6, 8, 4, 4, hide); p.rect(6, 11, 4, 1, PE); p.px(6, 9, IN); p.px(9, 9, IN); p.rect(3, 5, 2, 2, CR); p.rect(11, 5, 2, 2, CR); }
      else { p.rect(7, 4, 2, 6, WN); p.rect(3, 3, 2, 2, CR); p.rect(11, 3, 2, 2, CR); p.rect(7, 11, 2, 3, IN); }
    }
  };


  /* ================= THE GOAT (16x16): lean, horns swept back, a beard, a tail that stands up ================= */
  G.animals.goat = function (p, dir, f, o) {
    const coat = o.coat == null ? WN : o.coat, pale = coat === CR ? LV : CR;
    if (dir === 'left' || dir === 'right') {
      const flip = dir === 'right', r = (x, y, w, h, c) => p.rect(flip ? 16 - x - w : x, y, w, h, c);
      r(5, 11, 1, 5, IN); r(7, 11, 1, 4, IN); r(11, 11, 1, 4, IN); r(13, 11, 1, 5, IN);          // four thin legs
      if (f === 1) r(4, 15, 2, 1, IN); if (f === 2) r(13, 15, 2, 1, IN);
      r(4, 6, 11, 6, IN); r(5, 7, 9, 4, coat); r(5, 7, 9, 1, pale);                               // the body
      r(1, 4, 5, 5, IN); r(2, 5, 3, 3, coat); r(1, 7, 2, 2, IN); r(2, 7, 1, 1, PE); r(3, 5, 1, 1, IN);   // head, muzzle, eye
      r(2, 9, 1, 2, pale);                                                                      // the beard
      r(4, 1, 1, 3, IN); r(5, 2, 2, 1, IN); r(6, 3, 1, 1, IN);                                    // a horn, swept back
      r(14, 4, 1, 3, IN);                                                                       // the tail, straight up
    } else {
      p.rect(5, 11, 1, 5, IN); p.rect(10, 11, 1, 5, IN);
      if (f === 1) p.rect(5, 15, 2, 1, IN); if (f === 2) p.rect(9, 15, 2, 1, IN);
      p.rect(4, 5, 8, 8, IN); p.rect(5, 6, 6, 6, coat); p.rect(5, 6, 6, 1, pale);
      if (dir === 'down') { p.rect(5, 3, 6, 7, IN); p.rect(6, 4, 4, 5, coat); p.rect(7, 8, 2, 1, PE); p.px(6, 6, IN); p.px(9, 6, IN); p.rect(7, 10, 2, 2, pale); p.rect(4, 1, 1, 3, IN); p.rect(11, 1, 1, 3, IN); p.px(5, 1, IN); p.px(10, 1, IN); }
      else { p.rect(4, 2, 1, 3, IN); p.rect(11, 2, 1, 3, IN); p.rect(7, 3, 2, 3, IN); }
    }
  };

  /* ================= ITEMS (8x8 icons) ================= */
  G.defineItems({
    jar:     { name: 'WATER JAR',     icon: p => { p.rect(2, 0, 4, 1, IN); p.rect(3, 1, 2, 1, WN); p.rect(1, 2, 6, 6, IN); p.rect(2, 3, 4, 4, AM); p.rect(2, 3, 4, 1, SK); p.px(2, 5, PE); } },
    rail:    { name: 'RAIL',          icon: p => { p.rect(0, 2, 8, 4, IN); p.rect(0, 3, 8, 2, WN); p.rect(1, 3, 3, 1, AM); p.px(6, 4, AM); } },
    axe:     { name: 'AXE', icon: p => { p.rect(3, 1, 1, 7, IN); p.rect(4, 1, 1, 7, WN); p.rect(5, 0, 3, 4, IN); p.rect(5, 1, 2, 2, LV); p.px(7, 1, CR); p.px(7, 2, CR); p.rect(1, 1, 2, 2, IN); } },
    cord:    { name: 'MEASURING CORD', icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, PE); p.px(4, 4, IN); p.rect(6, 5, 2, 1, IN); p.px(7, 6, IN); p.px(3, 2, CR); p.px(5, 6, AM); } },
    grain:   { name: 'FIRST GRAIN',   icon: p => { [1, 3, 5].forEach(x => { p.rect(x, 1, 1, 6, AM); p.rect(x, 0, 2, 2, BT); }); p.rect(0, 5, 7, 1, WN); p.rect(2, 6, 3, 2, AM); } },
    leaf:    { name: 'OLIVE LEAF',    hold: false, icon: p => { p.rect(2, 1, 4, 5, EM); p.rect(1, 2, 6, 3, EM); p.rect(3, 2, 1, 4, MT); p.px(3, 6, WN); p.px(3, 7, WN); } },
    feather: { name: 'DOVE FEATHER',  hold: false, icon: p => { p.rect(3, 0, 3, 5, CR); p.rect(2, 1, 1, 4, LV); p.rect(6, 1, 1, 3, LV); p.rect(4, 1, 1, 6, LV); p.px(4, 7, IN); } },
    stone:   { name: 'RIVER STONE',   hold: false, icon: p => { p.disc(4, 4, 3, IN); p.disc(4, 4, 2, LV); p.px(3, 3, CR); } },
    pitch:   { name: 'LUMP OF PITCH', hold: false, icon: p => { p.disc(4, 4, 3, IN); p.px(3, 3, AY); p.px(5, 5, AY); p.px(4, 2, PW); } },
    /* the homestead */
    stones:  { name: 'FIELD STONES', icon: p => { p.rect(0, 3, 5, 5, IN); p.rect(1, 4, 3, 3, LV); p.rect(4, 2, 4, 4, IN); p.rect(5, 3, 2, 2, LV); p.px(1, 4, CR); p.px(5, 3, CR); p.rect(3, 6, 4, 2, IN); p.rect(4, 6, 2, 1, PW); } },
    brush:   { name: 'THORN BRUSH', icon: p => { p.rect(1, 2, 6, 5, IN); p.rect(2, 3, 4, 3, TL); p.rect(3, 3, 2, 1, EM); p.px(0, 1, CR); p.px(7, 2, CR); p.px(0, 6, CR); p.px(6, 7, CR); p.px(3, 0, CR); p.rect(3, 6, 2, 2, WN); } },
    basket:  { name: 'BASKET OF GRAIN', icon: p => { p.rect(0, 2, 8, 6, IN); p.rect(1, 3, 6, 4, AM); p.rect(1, 5, 6, 1, WN); p.rect(1, 2, 6, 2, BT); p.px(3, 2, CR); } },
    flour:   { name: 'FLOUR', icon: p => { p.rect(0, 4, 8, 4, IN); p.rect(1, 5, 6, 2, AM); p.rect(1, 2, 6, 3, IN); p.rect(2, 2, 4, 3, CR); p.px(3, 1, CR); p.px(4, 1, CR); } },
    dough:   { name: 'DOUGH', icon: p => { p.rect(1, 2, 6, 5, IN); p.rect(0, 3, 8, 3, IN); p.rect(1, 3, 6, 3, CR); p.rect(2, 2, 4, 1, CR); p.rect(2, 6, 4, 1, PE); p.px(2, 3, 0); } },
    brand:   { name: 'A LIGHT FROM THE HEARTH', icon: p => { p.rect(3, 3, 2, 5, IN); p.rect(3, 4, 1, 4, WN); p.rect(2, 0, 4, 4, RB); p.rect(3, 1, 2, 2, BT); p.px(3, 0, AM); } },
    clay:    { name: 'WET CLAY', icon: p => { p.rect(1, 2, 6, 6, IN); p.rect(0, 4, 8, 3, IN); p.rect(1, 4, 6, 3, RB); p.rect(2, 3, 4, 1, RB); p.rect(2, 3, 3, 1, AM); p.px(5, 6, WN); } },
    offcuts: { name: 'SHORT PLANKS', icon: p => { p.rect(0, 1, 8, 3, IN); p.rect(0, 2, 7, 1, AM); p.rect(1, 4, 7, 3, IN); p.rect(2, 5, 6, 1, BT); p.px(1, 2, PE); p.px(6, 5, PE); } },
    bread:   { name: 'FLAT BREAD', icon: p => { p.rect(1, 1, 6, 6, IN); p.rect(0, 2, 8, 4, IN); p.rect(1, 2, 6, 4, BT); p.rect(2, 1, 4, 1, BT); p.rect(2, 6, 4, 1, AM); p.px(2, 3, AM); p.px(5, 2, AM); p.px(4, 4, WN); } }
  });

  /* the keepsakes lie on the ground as themselves: the item's own small picture, the size it is in the hand, with a shadow
     under it and a glint beside it so the eye finds it (data.js, G.KEEPSAKES) */
  const lying = id => p => {
    earth(p);
    p.rect(4, 14, 9, 1, AM);
    const at = { rect: (x, y, w, h, c) => p.rect(x + 4, y + 6, w, h, c), px: (x, y, c) => p.px(x + 4, y + 6, c), disc: (x, y, r, c) => p.disc(x + 4, y + 6, r, c) };
    G.items[id].icon(at);
    p.px(13, 4, CR); p.px(12, 5, CR); p.px(14, 5, CR); p.px(13, 6, CR); p.px(13, 5, LV);          // the glint
  };
  G.addTiles({ '{': lying('leaf'), '}': lying('feather'), ')': lying('stone'), '<': lying('pitch') });

  /* ================= NOAH, seen from behind (24x24, for the engine's battle screen) ================= */
  G.noahBack = function () {
    if (G._nb) return G._nb;
    const c = G.makeCanvas(24, 24), p = c.p;
    p.disc(12, 8, 7, IN); p.disc(12, 8, 6, LV);            // gray hair
    p.rect(10, 14, 4, 2, PE);                              // neck
    p.rect(3, 15, 18, 9, IN); p.rect(4, 16, 16, 8, SA);    // shoulders and robe
    p.rect(11, 16, 2, 8, AM);                              // sash down the back
    G._nb = c.c; return G._nb;
  };
})();
