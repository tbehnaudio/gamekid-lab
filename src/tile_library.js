/* tile_library.js - ENGINE. The shared library of forms every story builds its world from: a table, a door, a tree, grass, a sign, a fence...
   Each form is drawn ONCE here. A story picks the forms it wants and gives each its own colours, in its own story_art.js:

       const L = G.LIB;
       TP.T = L.table();                        // a table on the default floor
       TP.t = L.tree(grass, { leaf: EM });      // a tree standing on that story's ground, with its own leaf colour
       TP.g = L.grass;                          // plain forms (no options) are painters already

   A form with options is a function that returns a painter; a form without is a painter. Options are only colours and which ground a
   thing stands on, never a different drawing: if two stories need a different drawing, that is a new form here, not a copy in a story.
   A hand-drawn picture (the Dev Room painter, art/drawn.js) still replaces a form's code for that one tile in that one story.

   WHAT IS HERE (and the list in DESIGN.md, "The shared library"; add a form here, then the list):
     ground:   grass  sand  path
     rooms:    table  mat  stove  fridge  door  mirror
     outdoors: tree  fence  sign
     shapes:   round   (a round thing in three-quarter view, wrapped in any material: a well, an oven, a jar, a stump)
   base(p, colour) is the floor under a form. It is skipped when the form is being lifted off a map as an object (G.bare, src/map_edits.js). */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const L = G.LIB = {};

  const base = L.base = (p, c) => { if (G.bare === c + 1) return; p.rect(0, 0, 16, 16, c); };
  /* a ground is a painter, or a colour (a plain floor) */
  const lay = (p, g) => { if (typeof g === 'function') g(p); else base(p, g == null ? PE : g); };
  const floor = o => (o && o.floor != null ? o.floor : PE);

  /* ---- ground ---- */
  L.grass = p => { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); };
  L.sand = p => { base(p, BT); [[2, 3], [9, 1], [13, 8], [5, 12], [11, 14]].forEach(([x, y]) => p.px(x, y, PE)); p.rect(6, 6, 2, 1, PE); };
  L.path = p => { base(p, PE); [[3, 2], [10, 5], [6, 10], [13, 13], [1, 14]].forEach(([x, y]) => p.px(x, y, AM)); };

  /* ---- rooms: o.floor is the colour under it (the floor of the room it stands in) ---- */
  L.table = o => p => { base(p, floor(o)); p.rect(0, 3, 16, 11, IN); p.rect(0, 4, 16, 9, SK); p.rect(0, 4, 16, 2, CR); p.rect(1, 13, 2, 3, IN); p.rect(13, 13, 2, 3, IN); };
  L.mat = o => p => { base(p, floor(o)); p.rect(1, 4, 14, 8, IN); p.rect(2, 5, 12, 6, RO); p.rect(5, 7, 6, 2, CR); };
  L.stove = o => p => { base(p, floor(o)); p.rect(0, 1, 16, 14, IN); p.rect(1, 2, 14, 12, LV); p.rect(3, 4, 4, 4, IN); p.rect(9, 4, 4, 4, IN); p.rect(5, 10, 6, 2, AM); };
  L.fridge = o => p => { base(p, floor(o)); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, CR); p.rect(3, 7, 10, 1, IN); p.rect(11, 3, 1, 3, IN); p.rect(11, 9, 1, 4, IN); };
  /* a door in a wall: o.wall is the wall colour (default SK), o.panel the colour of its two glass panes */
  L.door = o => p => { base(p, o && o.wall != null ? o.wall : SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 15, WN); p.rect(4, 2, 3, 5, o && o.panel != null ? o.panel : PE); p.rect(9, 2, 3, 5, o && o.panel != null ? o.panel : PE); p.rect(10, 9, 2, 2, AM); };
  L.mirror = o => p => { base(p, o && o.wall != null ? o.wall : SK); p.rect(2, 0, 12, 16, IN); p.rect(3, 1, 10, 14, AM); p.rect(4, 2, 8, 12, LV); p.rect(5, 3, 2, 4, CR); p.rect(9, 9, 2, 3, CR); };

  /* ---- outdoors: the first argument is the ground it stands on (a painter such as L.grass, or a colour) ---- */
  /* a round tree. o: leaf (EM), rim (TL), hi (MT, the glints), trunk (WN) */
  L.tree = (ground, o) => { o = o || {}; const rim = o.rim != null ? o.rim : TL, leaf = o.leaf != null ? o.leaf : EM, hi = o.hi != null ? o.hi : MT;
    return p => { lay(p, ground); p.rect(7, 10, 3, 6, o.trunk != null ? o.trunk : WN); p.disc(8, 6, 6, rim); p.disc(8, 6, 5, leaf); p.rect(5, 3, 2, 1, hi); p.rect(10, 5, 1, 2, hi); }; };
  /* a fence of two rails and three posts. o: wood (WN) */
  L.fence = (ground, o) => { const wood = o && o.wood != null ? o.wood : WN;
    return p => { lay(p, ground); p.rect(0, 6, 16, 2, wood); p.rect(0, 11, 16, 2, wood); [1, 7, 13].forEach(x => p.rect(x, 4, 2, 11, wood)); }; };
  /* a signboard on a post. o: frame (WN), face (CR), lines (PW) */
  L.sign = (ground, o) => { o = o || {}; const fr = o.frame != null ? o.frame : WN, face = o.face != null ? o.face : CR, ln = o.lines != null ? o.lines : PW;
    return p => { lay(p, ground); p.rect(7, 9, 2, 7, fr); p.rect(2, 2, 12, 8, fr); p.rect(3, 3, 10, 6, face); p.rect(4, 4, 8, 1, ln); p.rect(4, 6, 6, 1, ln); }; };

  /* ---- shapes ----
     L.round(p, o): a ROUND thing seen from the front and a little above (three-quarter view), wrapped in a material.
     The top is an oval, because you look down on it a little. The material goes round the front: its courses follow the curve,
     and its stones get narrower toward the two edges, as on a real curve. Light is from the left; the right side is in shade.
     It is built as a stack of thin round slices from the top down, so the sides need not be straight (a dome, a jar).

       L.round(p, { x: 1, y: 8, w: 14, h: 9, material: 'stone', rim: 3, inside: SA });      // a well's stone drum, water in it
       L.round(p, { x: 1, y: 4, w: 14, h: 15, material: 'clay', rim: 1, top: 0.6, bulge: 1 });   // a clay oven, narrower at the mouth

     x, y      the left edge, and the top of the oval      w      how wide at its widest      h      how tall the side is
     material  a name in G.MATERIALS, or (u, v) => colour   depth  how deep the oval looks (default about a third of w)
     rim       how thick the wall is, seen on top. 0 = a solid top. Otherwise the middle is a dark hole.
     inside    a colour low in the hole (water, embers), if any      cap    the colour of the flat top (default: the material, lit)
     top       how wide the top is against the widest part (1 = straight sides; 0.6 = narrower at the mouth)
     bulge     0 = sides run straight from top to bottom width; 1 = they swell out like a dome or a jar
     light     (colour) => colour for the lit left side, if the material should catch the light
     It draws nothing outside the shape, so it can stand on any ground. */
  L.round = function (p, o) {
    const mat = typeof o.material === 'function' ? o.material : (G.MATERIALS[o.material] || G.MATERIALS.stone);
    const R = o.w / 2, cx = o.x + R, topF = o.top == null ? 1 : o.top, bulge = o.bulge || 0, h = o.h;
    const D = o.depth == null ? Math.max(2, o.w / 5) : o.depth / 2;                         // half the oval's height, at full width
    const frac = t => { const lin = topF + (1 - topF) * t, dome = topF + (1 - topF) * Math.sqrt(1 - (1 - t) * (1 - t)); return lin + (dome - lin) * bulge; };   // how wide this slice is (0 to 1)
    const cells = new Map(), key = (x, y) => x + ',' + y, put = (x, y, c) => cells.set(key(x, y), c);
    const arc = Math.PI * R;                                                               // the material's width, laid round the half you can see
    /* the side: each slice paints the front edge of its own oval */
    for (let k = 0; k <= h * 2; k++) {
      const t = k / (h * 2), f = frac(t), r = R * f, d = D * f, yc = o.y + D * topF + t * h;
      for (let px = Math.floor(cx - r); px < Math.ceil(cx + r); px++) {
        const xn = (px + 0.5 - cx) / r; if (Math.abs(xn) >= 1) continue;
        const py = Math.round(yc + d * Math.sqrt(1 - xn * xn)), u = (Math.asin(xn) / Math.PI + 0.5) * arc;
        let c = mat(Math.floor(u), Math.floor(t * h), h);
        const side = (px + 0.5 - cx) / R;
        if (side > 0.45) { const d = G.SHADE[c]; if (d !== IN || c === IN) c = d; } else if (side < -0.35 && o.light) c = o.light(c);   // shade the right side, but never turn a pale joint to ink: that reads as holes
        put(px, py, c);
      }
    }
    /* the top: an oval, a ring of wall round a dark hole (or solid) */
    const rT = R * topF, dT = D * topF, cy = o.y + dT, rim = o.rim || 0;
    for (let py = Math.floor(cy - dT); py <= Math.ceil(cy + dT); py++) for (let px = Math.floor(cx - rT); px < Math.ceil(cx + rT); px++) {
      const ex = (px + 0.5 - cx) / rT, ey = (py + 0.5 - cy) / dT; if (ex * ex + ey * ey > 1) continue;
      let c;
      const ix = rim ? (px + 0.5 - cx) / Math.max(0.5, rT - rim) : 9, iy = rim ? (py + 0.5 - cy) / Math.max(0.5, dT - rim * dT / rT) : 9;
      if (ix * ix + iy * iy <= 1) c = (o.inside != null && iy > 0.1) ? o.inside : IN;      // the hole, and what is down in it
      else if (o.cap != null) c = o.cap;
      else if (!rim) c = mat(Math.floor(arc / 2), 0, h);                                      // a solid top: one flat lit colour
      else { const a = Math.atan2(ey, ex), u = (a / (2 * Math.PI) + 0.5) * 2 * arc, m = mat(Math.floor(u), 1, h), lit = mat(Math.floor(u), 0, h); c = m === IN ? G.SHADE[lit] : lit; }   // the wall's top: the material's lit colour, a darker dot at each joint
      put(px, py, c);
    }
    /* an ink line round the outside. The top needs none against the side: it is the lighter of the two */
    const has = (x, y) => cells.has(key(x, y)), ink = [];
    cells.forEach((c, k2) => { const [x, y] = k2.split(',').map(Number); if (!has(x - 1, y) || !has(x + 1, y) || !has(x, y - 1) || !has(x, y + 1)) ink.push(k2); });
    ink.forEach(k2 => cells.set(k2, IN));
    cells.forEach((c, k2) => { const [x, y] = k2.split(',').map(Number); p.px(x, y, c); });
  };
})();
