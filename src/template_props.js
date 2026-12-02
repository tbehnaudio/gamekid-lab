/* template_props.js - ENGINE. Templates for things that stand in the world: FURNITURE, BUILDINGS and NATURE (plants, rocks, water).
   Load it after src/templates.js on a page that uses them (the Dev Room does). A design is a style with a template name:
       G.STYLES.bed1  = { id: 'bed1',  template: 'furniture', kind: 'bed', cloth: 12 };
       G.STYLES.home  = { id: 'home',  template: 'building',  w: 4, h: 3, wall: 8, roof: 9, door: 1 };
       G.STYLES.oak   = { id: 'oak',   template: 'plant',     kind: 'tree', variant: 2 };
   and is placed like any character: an entry in the story's NPC list ({ id, map, x, y, dir, style }), with no talk, so it
   only stands there. The entry's x, y is the FEET tile: the bottom-left tile of what it covers. Its footprint (which tiles
   it blocks) and where the picture sits come from the template (src/templates.js, "sizes and footprints").
   Colors are palette numbers (src/palette.js). Draw ink outlines in IN so everything reads like the rest of the game. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const col = (v, d) => v == null ? d : v;

  /* a footprint of w x h tiles whose feet tile is the bottom-left one: every tile blocked except any in `open` ("x,y" from the feet tile) */
  const blocksOf = (w, h, open) => {
    const out = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!(open || []).includes(i + ',' + (j - (h - 1)))) out.push([i, j - (h - 1)]);
    return out;
  };

  /* ---------------- FURNITURE ---------------- */
  /* kind decides the size: tiles wide, tiles tall, and `rise` dots the picture rises above the footprint (a tall back, a shelf) */
  const FURN = {
    table: { w: 2, h: 1, rise: 6 },
    chair: { w: 1, h: 1, rise: 8 },
    bed:   { w: 1, h: 2, rise: 0 },
    shelf: { w: 2, h: 1, rise: 14 }
  };
  const fk = o => FURN[o.kind] || FURN.table;
  G.defineTemplate('furniture', {
    id: 'furniture', version: 1,
    size: o => { const k = fk(o); return [k.w * 16, k.h * 16 + k.rise]; },
    foot: o => { const k = fk(o); return { origin: [0, k.rise + (k.h - 1) * 16], blocks: blocksOf(k.w, k.h) }; },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] },
    kinds: Object.keys(FURN),
    parts: { legH: 5 },
    labels: { legH: 'LEGS' },
    draw(p, dir, f, o) {
      const k = fk(o), W = k.w * 16, H = k.h * 16 + k.rise, wood = col(o.wood, WN), top = col(o.top, AM), cloth = col(o.cloth, SA);
      const legH = G.partsOf('furniture').legH;
      if (o.kind === 'chair') {
        p.rect(3, 0, 10, 9, IN); p.rect(4, 1, 8, 7, wood);                       // the back
        p.rect(2, 9, 12, 5, IN); p.rect(3, 10, 10, 3, cloth);                    // the seat
        p.rect(3, 14, 2, 2, IN); p.rect(11, 14, 2, 2, IN);                       // legs
      } else if (o.kind === 'bed') {
        p.rect(0, 0, 16, 32, IN); p.rect(1, 1, 14, 30, wood);                    // frame
        p.rect(2, 2, 12, 7, IN); p.rect(3, 3, 10, 5, PW);                        // pillow
        p.rect(2, 10, 12, 20, IN); p.rect(3, 11, 10, 18, cloth); p.rect(3, 11, 10, 3, LV);   // blanket and its fold
      } else if (o.kind === 'shelf') {
        p.rect(0, 0, W, H, IN); p.rect(1, 1, W - 2, H - 2, wood);
        [2, 9, 16].forEach((y, j) => {                                           // three shelves of books
          p.rect(2, y, W - 4, 6, IN);
          for (let x = 3; x < W - 3; x += 3) p.rect(x, y + 1 + ((x + j) % 2), 2, 5 - ((x + j) % 2), [RB, SA, EM, BT, AY, TL][(x + j * 2) % 6]);
        });
      } else {                                                                   // table
        p.rect(0, 0, W, 12, IN); p.rect(1, 1, W - 2, 9, top); p.rect(1, 9, W - 2, 2, wood);   // the top, seen from a little above
        p.rect(2, 12, 3, legH + 2, IN); p.rect(W - 5, 12, 3, legH + 2, IN);
      }
    }
  });

  /* ---------------- BUILDINGS ---------------- */
  /* design: w, h in tiles (default 3 x 3), wall, roof, trim, door (which tile from the left; default the middle one).
     Everything is blocked except the door tile. */
  G.defineTemplate('building', {
    id: 'building', version: 1,
    size: o => [col(o.w, 3) * 16, col(o.h, 3) * 16],
    foot: o => {
      const w = col(o.w, 3), h = col(o.h, 3), d = o.door == null ? Math.floor(w / 2) : o.door;
      return { origin: [0, (h - 1) * 16], blocks: blocksOf(w, h, [d + ',0']) };
    },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] },
    parts: { roofH: 20 },
    labels: { roofH: 'ROOF' },
    draw(p, dir, f, o) {
      const P = G.partsOf('building'), w = col(o.w, 3), h = col(o.h, 3), W = w * 16, H = h * 16;
      const wall = col(o.wall, PE), roof = col(o.roof, RB), trim = col(o.trim, AM), d = o.door == null ? Math.floor(w / 2) : o.door;
      p.rect(0, P.roofH - 4, W, H - P.roofH + 4, IN); p.rect(1, P.roofH - 3, W - 2, H - P.roofH + 3, wall);   // the wall
      p.rect(0, 2, W, P.roofH - 4, IN); p.rect(1, 3, W - 2, P.roofH - 6, roof);                                 // the roof band
      for (let x = 4; x < W - 2; x += 6) p.rect(x, 4, 1, P.roofH - 8, IN);                                      // tiles on the roof
      p.rect(0, P.roofH - 5, W, 2, IN); p.rect(1, P.roofH - 4, W - 2, 1, trim);                                 // the eave
      for (let i = 0; i < w; i++) {
        if (i === d) {                                                           // the door, in the bottom tile row
          const x = i * 16; p.rect(x + 3, H - 16, 10, 16, IN); p.rect(x + 4, H - 15, 8, 15, WN); p.rect(x + 7, H - 15, 2, 15, IN); p.px(x + 10, H - 8, AM);
        } else {                                                                 // a window above the ground row, and one in each other bottom tile
          [h >= 3 ? H - 40 : -1, H - 12].forEach(y => { if (y > P.roofH - 3) { const x = i * 16; p.rect(x + 3, y, 10, 8, IN); p.rect(x + 4, y + 1, 8, 6, SK); p.rect(x + 8, y + 1, 1, 6, IN); p.rect(x + 4, y + 4, 8, 1, IN); } });
        }
      }
    }
  });

  /* ---------------- NATURE ---------------- */
  /* kind: tree (2 tiles tall, only the trunk blocks), bush, rock, flowers (walk through), pond (2 x 2 water). variant 0-3 changes the shape. */
  const NAT = {
    tree:    { size: [32, 32], origin: [8, 16], blocks: [[0, 0]] },
    bush:    { size: [16, 16], origin: [0, 0],  blocks: [[0, 0]] },
    rock:    { size: [16, 16], origin: [0, 0],  blocks: [[0, 0]] },
    flowers: { size: [16, 16], origin: [0, 0],  blocks: [] },
    pond:    { size: [32, 32], origin: [0, 16], blocks: blocksOf(2, 2) }
  };
  /* a pond can be any size: { kind: 'pond', w: 5, h: 3 } is five tiles wide and three tall, an oval (the tiles at the corners that hold no water stay open to walk on).
     Without w and h it is the old 2 x 2 round one. */
  const pondTiles = o => [Math.max(2, Math.min(12, o.w | 0 || 2)), Math.max(2, Math.min(8, o.h | 0 || 2))];
  const pondOpen = (w, h) => { const out = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = ((i + .5) / w - .5) * 2, dy = ((j + .5) / h - .5) * 2; if (dx * dx + dy * dy > 1) out.push(i + ',' + (j - (h - 1))); } return out; };
  G.pondOpen = pondOpen;
  const nk = o => {
    if (o.kind === 'pond' && (o.w || o.h)) { const [w, h] = pondTiles(o); return { size: [w * 16, h * 16], origin: [0, (h - 1) * 16], blocks: blocksOf(w, h, pondOpen(w, h)) }; }
    return NAT[o.kind] || NAT.tree;
  };
  G.defineTemplate('plant', {
    id: 'plant', version: 1,
    size: o => nk(o).size,
    foot: o => ({ origin: nk(o).origin, blocks: nk(o).blocks }),
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] },
    kinds: Object.keys(NAT),
    parts: { canopy: 10, trunk: 8, bush: 6, rock: 6, pond: 15 },
    labels: { canopy: 'TREE TOP', trunk: 'TRUNK', bush: 'BUSH SIZE', rock: 'ROCK SIZE', pond: 'POND SIZE' },
    draw(p, dir, f, o) {
      const Q = G.partsOf('plant'), v = (o.variant || 0) % 4, leaf = col(o.leaf, EM), light = col(o.light, MT), bloom = col(o.bloom, RB);
      if (o.kind === 'bush') {
        p.disc(8, 10, Q.bush, IN); p.disc(8, 10, Q.bush - 1, leaf); p.disc(5 + v % 2, 8, 3, leaf); p.disc(11, 8 + v % 2, 3, leaf);
        [[5, 8], [10, 7], [8, 11], [12, 10]].forEach(([x, y], i) => p.px(x, y, i % 2 ? light : (v > 1 ? bloom : light)));
      } else if (o.kind === 'rock') {
        p.disc(8, 10, Q.rock, IN); p.disc(8, 10, Q.rock - 1, col(o.stone, PW)); p.disc(6, 8, 2, LV); p.px(11, 12 - v % 2, IN); p.px(5, 12, IN); if (v > 1) p.rect(9, 7, 3, 1, LV);
      } else if (o.kind === 'flowers') {
        for (let i = 0; i < 5; i++) { const x = 2 + ((i * 5 + v * 3) % 12), y = 4 + ((i * 7 + v) % 9); p.px(x, y + 1, leaf); p.px(x, y + 2, leaf); p.px(x, y, [bloom, BT, RO, SK][(i + v) % 4]); p.px(x - 1, y, [bloom, BT, RO, SK][(i + v) % 4]); }
      } else if (o.kind === 'pond' && (o.w || o.h)) {
        const [tw, th] = pondTiles(o), W = tw * 16, H = th * 16, water = col(o.water, SA), cx = W / 2, cy = H / 2;
        const half = (y, rx, ry) => { const dy = (y + .5 - cy) / ry; if (Math.abs(dy) >= 1) return 0; return Math.max(0, Math.sqrt(1 - dy * dy) * rx * (1 + .05 * Math.sin(y * .7 + v * 1.9 + tw))); };
        const oval = (rx, ry, c) => { for (let y = 0; y < H; y++) { const h = Math.round(half(y, rx, ry)); if (h > 0) p.rect(Math.round(cx - h), y, h * 2, 1, c); } };
        oval(W / 2 - 1, H / 2 - 1, IN); oval(W / 2 - 2.2, H / 2 - 2.2, water);                    // the bank line, then the water
        oval(W / 2 - 8, H / 2 - 7, col(o.deep, TL));                                              // a deeper middle
        for (let i = 0; i < Math.max(3, tw * th / 2 | 0); i++) { const gx = 7 + ((i * 23 + v * 5) % Math.max(1, W - 24)), gy = 6 + ((i * 13 + v * 3) % Math.max(1, H - 14)); if (half(gy, W / 2 - 3, H / 2 - 3) > Math.abs(gx - cx) + 3) p.rect(gx, gy, 4 + i % 3, 1, SK); }   // glints
        [[W * .72, H * .66], [W * .3, H * .3]].forEach(([x, y]) => { x |= 0; y |= 0; if (half(y, W / 2 - 4, H / 2 - 4) > Math.abs(x - cx) + 4) { p.disc(x, y, 3, IN); p.disc(x, y, 2, leaf); } });   // lily pads
      } else if (o.kind === 'pond') {
        p.disc(16, 18, Q.pond, IN); p.disc(16, 18, Q.pond - 1, col(o.water, SA)); p.disc(16, 18, Q.pond - 4, col(o.water, SA));
        p.rect(8, 14, 6, 1, SK); p.rect(17, 22, 5, 1, SK); p.rect(12, 10 + v % 2, 4, 1, SK);        // glints
        p.disc(24, 24, 3, IN); p.disc(24, 24, 2, leaf);                                             // a lily pad
      } else {                                                                   // tree: trunk on the feet tile, canopy rising above it
        { const tx = 16 - (Q.trunk >> 1); p.rect(tx, 20, Q.trunk, 12, IN); p.rect(tx + 1, 20, Q.trunk - 2, 12, WN); p.rect(tx + 1, 20, 1, 12, AM); }
        const r = Q.canopy + v % 2;
        p.disc(16, 11, r, IN); p.disc(16, 11, r - 1, leaf); p.disc(11, 14, 6, leaf); p.disc(21, 14, 6, leaf);
        p.disc(12 + v, 8, 3, light); p.disc(20, 10, 2, light); if (v > 1) [[10, 12], [20, 16], [15, 7]].forEach(([x, y]) => p.px(x, y, bloom));
      }
    }
  });

  /* ---------------- TILEPIC: a picture drawn from the story's own tile art, standing as an object ----------------
     { template: 'tilepic', tiles: 'Zz', floor: '_' }: tiles is one character per 16x16 square, left to right; '/' starts the next row down
     ('J/j' is a two-tall mirror). The entry's x, y is the feet tile (bottom-left), as for every other thing. `floor` is the story's floor character:
     the floor under the furniture is left out (G.bare, read by the story's tile art) so the object sits on any ground. Used for the furniture
     lifted out of the maps (G.FURNITURE, src/map_edits.js) and by the Dev Room. It is drawn from the code art, so painting a tile does not change it;
     the object has a look of its own in the painter (group WORLD). */
  const tpRows = o => String(o.tiles || 'f').split('/');
  G.defineTemplate('tilepic', {
    id: 'tilepic', version: 1,
    size: o => { const r = tpRows(o); return [16 * r[0].length, 16 * r.length]; },
    foot: o => { const r = tpRows(o), w = r[0].length, h = r.length, b = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.push([i, j - (h - 1)]); return { origin: [0, 16 * (h - 1)], blocks: b }; },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] }, kinds: [], parts: {}, labels: {},
    draw(p, dir, f, o) {
      let bare = true;
      if (o.floor) { const g = G.canvasToGrid(G.rawTile(o.floor)); bare = g[0][0] + 1; }     // the floor's colour (+1 so that colour 0 still counts)
      G.bare = bare;
      try { tpRows(o).forEach((row, j) => row.split('').forEach((ch, i) => { const g = G.canvasToGrid(G.rawTile(ch)); g.forEach((r, y) => r.forEach((c, x) => { if (c >= 0) p.px(i * 16 + x, j * 16 + y, c); })); })); }
      finally { G.bare = false; }
    }
  });
})();
