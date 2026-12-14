/* engine_draw.js - ENGINE. Everything drawn each frame: world, battle screen, dialogue and menu
   boxes, version label, fades. The title screen and chapter card are drawn by the story
   (G.story.drawTitle / G.story.drawCard in story_screens.js). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  G.overlays = G.overlays || [];        // functions the story can add to draw extra screens under the menus

  /* every box takes its place and colours from G.UI (src/ui_layout.js), so the Menu Editor can move and restyle it */
  const UI = id => G.UI.get(id);
  function drawBox(x, y, w, h, fill, edge) {
    fill = fill == null ? 0 : fill; edge = edge == null ? 3 : edge;
    G.rect(x, y, w, h, edge); G.rect(x + 1, y + 1, w - 2, h - 2, fill);
    G.rect(x + 2, y + 2, w - 4, h - 4, edge === 3 ? 2 : edge); G.rect(x + 3, y + 3, w - 6, h - 6, fill);
  }
  const drawPlain = (r) => { G.rect(r.x, r.y, r.w, r.h, r.edge); G.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, r.fill); };
  function drawLinesRevealed(lines, shown, x, y, step, col) {
    let n = shown;
    for (let i = 0; i < lines.length; i++) {
      if (n <= 0) break;
      G.text(lines[i].slice(0, n), x, y + i * step, col == null ? 3 : col);
      n -= lines[i].length;
    }
  }
  function drawBar(x, y, w, frac) {
    G.rect(x, y, w + 4, 6, 3); G.rect(x + 1, y + 1, w + 2, 4, 1);
    const fw = Math.max(0, Math.min(w, Math.round(w * frac)));
    if (fw > 0) G.rect(x + 2, y + 1, fw, 4, frac > 0.5 ? G.C.EM : frac > 0.25 ? G.C.AM : G.C.RB);
  }

  function drawWorld() {
    const m = G.map, P = G.player;
    if (G.story.holding) P.holding = G.story.holding();        // the story says what the hero has in hand (an item id, or nothing)
    const px = P.tx * 16 + P.mx * Math.round(P.prog), py = P.ty * 16 + P.my * Math.round(P.prog);
    let cx = Math.round(px + 8 - 80), cy = Math.round(py + 8 - 72);
    cx = Math.max(0, Math.min(m.w * 16 - G.W, cx)); cy = Math.max(0, Math.min(m.h * 16 - G.H, cy));
    G.cam = { x: cx, y: cy };
    G.clear(3);
    const x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16);
    for (let ty = y0; ty <= y0 + 9; ty++) for (let tx = x0; tx <= x0 + 10; tx++) {
      const t = m.t[ty] && m.t[ty][tx]; if (!t) continue;
      G.ctx.drawImage(G.tiles[t] || G.tiles['.'], tx * 16 - cx, ty * 16 - cy);
    }
    (G.groundLays || []).forEach(f => f());                       // things a story draws ON THE GROUND: after the tiles, before anyone stands on them (2026-12-13)
    const ents = G.npcs.filter(n => n.map === G.mapId && !n.hidden).concat([P])
      .sort((a, b) => (a.ty * 16 + a.my * Math.round(a.prog)) - (b.ty * 16 + b.my * Math.round(b.prog)));
    ents.forEach(e => {
      const ex = e.tx * 16 + e.mx * Math.round(e.prog) - cx, ey = e.ty * 16 + e.my * Math.round(e.prog) - cy;
      const ps = G.poseOf(e), ft = G.footOf(e.style);          // which pose and frame to show; where the picture sits on its feet tile (src/templates.js)
      G.ctx.drawImage(G.sprite(e.style, e.dir, ps.f, ps.pose), ex - ft.ox, ey - ft.oy);
      /* whatever this character holds is drawn in its hands (hidden when its back is turned) */
      const held = e.holding && G.items[e.holding];
      if (held && held.hold !== false && e.dir !== 'up') {
        const low = (e.style.kid || e.style.small) ? 2 : 0;
        const hx = e.dir === 'left' ? ex - 1 : e.dir === 'right' ? ex + 9 : ex + 4;
        G.ctx.drawImage(G.itemIcon(e.holding), hx, ey + 6 + low);
      }
    });
    if (G.run) {                                         // where a run is heading: four corner marks until the hero arrives
      const bx = G.run.tx * 16 - cx, by = G.run.ty * 16 - cy, o = (G.tick >> 3) & 1;
      const lo = o, hi = 15 - o;                         // the marks breathe in and out by one dot
      [[lo, lo, 1, 1], [hi, lo, -1, 1], [lo, hi, 1, -1], [hi, hi, -1, -1]].forEach(([x, y, sx, sy]) => {
        G.rect(bx + (sx > 0 ? x : x - 2), by + y, 3, 1, 3); G.rect(bx + x, by + (sy > 0 ? y : y - 2), 1, 3, 3);
      });
    }
    const fx = G.tpFx;
    if (fx && fx.t > 0) {
      const k = (fx.t >> 1) & 1, bx = fx.x * 16 - cx, by = fx.y * 16 - cy;
      G.rect(bx, by, 16, 1, k ? 3 : 0); G.rect(bx, by + 15, 16, 1, k ? 3 : 0);
      G.rect(bx, by, 1, 16, k ? 3 : 0); G.rect(bx + 15, by, 1, 16, k ? 3 : 0);
    }
    drawHud();
  }
  /* carried items as icons in the corner, for stories that turn it on (G.story.hud = true) */
  function drawHud() {
    if (G.story.hud && G.story.carried) {
      const u = UI('hud'); let hx = u.x;
      G.story.carried().forEach(c => {
        if (!c.item || !G.items[c.item]) return;
        G.rect(hx, u.y, 12, 12, 3); G.rect(hx + 1, u.y + 1, 10, 10, 0);
        G.ctx.drawImage(G.itemIcon(c.item), hx + 2, u.y + 2);
        hx += 13;
        if (c.count > 1) { const t = 'x' + c.count; G.rect(hx - 1, u.y + 3, t.length * 6 + 2, 9, 0); G.text(t, hx, u.y + 4, 3); hx += t.length * 6 + 3; }
      });
    }
  }

  /* ================= THE ISO VIEW =================
     The same world drawn as diamonds, seen from a corner. Nothing about the rules changes: the map, the tiles,
     steps, doors, finding the way and saves are exactly the same. Only the drawing, and which way the keys point.

     Turning it on: a story sets  G.story.view = 'iso'  (or one map sets  view: 'iso'), and anything may flip it
     while playing with  G.setView('iso')  or  G.setView('top'). With none of these the game is top-down as ever.

     What a story may add, so the iso view has depth (both are optional; without them every tile lies flat):
       G.STANDING = { t: 'g', P: 's' }   tile 't' is a thing that stands up (a tree) on ground 'g'. The engine lays
                                         the ground as a diamond and stands the thing on it, cut out of its picture.
       G.BLOCKS   = { '#': 10 }          tile '#' is a solid block 10 dots high (a wall, thick jungle). Or say what
                                         it is made of: { h: 14, side: 'bamboo', top: 'thatch' } (materials: src/gfx.js).
     People and tall things are drawn from the back of the view to the front, so you walk behind a tree.

     For story code that draws on the world:  G.at(tx, ty)  is where a 16 by 16 picture standing on that tile goes
     on the screen, in whichever view is showing, and  G.pickTile(sx, sy)  is the tile under a point on the screen. */
  const HW = 16, HH = 8;                                   // half a diamond: 32 dots wide, 16 high
  G.isIso = () => ((G.map && G.map.view) || G.view || (G.story && G.story.view)) === 'iso';
  G.setView = v => { G.view = v; };
  const isoX = (tx, ty) => (tx - ty) * HW, isoY = (tx, ty) => (tx + ty) * HH;      // the top corner of a tile's diamond
  G.at = (tx, ty) => G.isIso()
    ? { x: isoX(tx + 0.5, ty + 0.5) - G.cam.x - 8, y: isoY(tx + 0.5, ty + 0.5) - G.cam.y - 12 }
    : { x: tx * 16 - G.cam.x, y: ty * 16 - G.cam.y };
  G.pickTile = (sx, sy) => {
    if (!G.isIso()) return { x: Math.floor((sx + G.cam.x) / 16), y: Math.floor((sy + G.cam.y) / 16) };
    const a = (sx + G.cam.x) / HW, b = (sy + G.cam.y) / HH;
    return { x: Math.floor((a + b) / 2), y: Math.floor((b - a) / 2) };
  };
  /* pictures for the iso view are made from the ordinary ones the first time they are needed, and kept */
  const DIA = new WeakMap(), CUT = new WeakMap(), BLK = new WeakMap();
  const dots = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  function diamond(src) {                                  // a square tile laid down as a diamond
    let d = DIA.get(src); if (d) return d;
    const s = G.makeCanvas(32, 16), a = dots(src), out = s.x.createImageData(32, 16), o = out.data;
    for (let dy = 0; dy < 16; dy++) for (let dx = 0; dx < 32; dx++) {
      const u = (dx + 0.5 - 16) / 2, v = dy + 0.5, x = Math.floor(u + v), y = Math.floor(v - u);
      if (x < 0 || y < 0 || x > 15 || y > 15) continue;
      const i = (y * 16 + x) * 4, j = (dy * 32 + dx) * 4; o[j] = a[i]; o[j + 1] = a[i + 1]; o[j + 2] = a[i + 2]; o[j + 3] = a[i + 3];
    }
    s.x.putImageData(out, 0, 0); DIA.set(src, s.c); return s.c;
  }
  function cutout(src, base) {                             // a standing thing, cut out of its tile: whatever differs from the bare ground
    let m = CUT.get(src); if (m && m.base === base) return m.c;
    const s = G.makeCanvas(16, 16), a = dots(src), b = dots(base), out = s.x.createImageData(16, 16), o = out.data;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { o[i] = a[i]; o[i + 1] = a[i + 1]; o[i + 2] = a[i + 2]; o[i + 3] = 255; }
    s.x.putImageData(out, 0, 0); CUT.set(src, { base, c: s.c }); return s.c;
  }
  /* a tile raised into a block. spec is a height, or { h, side, top }: side and top name a material (src/gfx.js,
     G.MATERIALS: brick, stone, planks, bamboo, woven, thatch, straw, fronds, dryfronds, branches, leaves, rock, earth). For a roof, see BUILDINGS below. Without a material the sides take the
     color of the block's own edge. The left side is lit; the right side is in shade (G.SHADE). */
  let PALRGB = null;
  function block(src, spec) {
    const h = typeof spec === 'number' ? spec : spec.h, side = spec.side && G.MATERIALS[spec.side], topM = spec.top && G.MATERIALS[spec.top];
    let m = BLK.get(src); if (m && m.spec === spec) return m.c;
    if (!PALRGB) PALRGB = G.PAL.map(c => [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]);
    const near = (r, g, b) => { let best = 0, d = 1e9; PALRGB.forEach((q, i) => { const e = (q[0] - r) * (q[0] - r) + (q[1] - g) * (q[1] - g) + (q[2] - b) * (q[2] - b); if (e < d) { d = e; best = i; } }); return best; };
    let topPic = src;
    if (topM) { const t = G.makeCanvas(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.p.px(x, y, topM(x, y, 16)); topPic = t.c; }
    const top = topM ? diamondOf(topPic) : diamond(src), s = G.makeCanvas(32, 16 + h), t = dots(top), out = s.x.createImageData(32, 16 + h), o = out.data;
    const put = (j, c) => { const q = PALRGB[c]; o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2]; o[j + 3] = 255; };
    for (let dx = 0; dx < 32; dx++) {
      const edge = dx < 16 ? 8 + Math.floor(dx / 2) : 15 - Math.floor((dx - 16) / 2);       // the lowest dot of the top in this column
      const k = (edge * 32 + dx) * 4, own = near(t[k], t[k + 1], t[k + 2]), lit = dx < 16, u = lit ? dx : dx - 16;
      for (let y = 0; y <= edge; y++) { const i = (y * 32 + dx) * 4; if (t[i + 3]) { o[i] = t[i]; o[i + 1] = t[i + 1]; o[i + 2] = t[i + 2]; o[i + 3] = 255; } }
      for (let v = 0; v < h; v++) {                                                            // the side, one column of it
        let c = side ? side(u, v, h) : own;
        if (!lit) c = G.SHADE[c];
        if (v === h - 1 || (dx === 0 || dx === 31) ) c = 3;                                    // a dark line where it meets the ground, and at the outer corners
        put(((edge + 1 + v) * 32 + dx) * 4, c);
      }
    }
    for (let v = 0; v < h; v++) { put(((16 + v) * 32 + 15) * 4, 3); }                           // the near corner, where the two sides meet
    s.x.putImageData(out, 0, 0); BLK.set(src, { spec, c: s.c }); return s.c;
  }
  const diamondOf = c => diamond(c);
  /* BUILDINGS. A block kind with a roof is drawn as a building: walls standing on its tiles and a roof over them.
       { h, side, over: 3 }             a flat roof that overhangs the walls by 3 dots all round
       { h, side, over: 3, rise: 14 }   a hipped roof: four slopes rising 14 dots to a ridge (a steep thatched roof)
       top: 'straw'                     what the roof is made of (a material; thatch if not said)
       base: 3                          the lowest 3 rows of the walls are stone (a house on a rock footing)
       door: true                       a doorway in the middle of the lit wall
       fringe: 3                        ragged eaves: leaf tips hang up to 3 dots over the edge of the roof
       pole: true                       the ridge pole sticks out at both ends of the roof
       whole: true                      touching tiles with this same entry are ONE building (a rectangle): a 3 x 2 hut is one hut, not six
     Under the eaves the wall is in shadow. Light is from the top left: the left wall and roof slope are lit, the right ones in shade.
     The picture is cut into upright strips, one for each tile along the two near walls, so people sort in front of it or behind it. */
  const BLD = new Map();
  const specOf = t => (G.BLOCKS || {})[t];
  const hasRoof = S => S && typeof S === 'object' && (S.over || S.rise || S.whole);
  function footprint(m, tx, ty, S) {                        // the rectangle of tiles this building stands on
    if (!S.whole) return { x: tx, y: ty, w: 1, d: 1 };
    const is = (x, y) => m.t[y] && specOf(m.t[y][x]) === S;
    let x = tx, y = ty, w = 1, d = 1;
    while (is(x - 1, ty)) x--; while (is(x, y - 1)) y--;
    while (is(x + w, y)) w++; while (is(x, y + d)) d++;
    return { x, y, w, d };
  }
  function building(S, w, d) {
    let per = BLD.get(S); if (!per) BLD.set(S, per = {}); const key = w + 'x' + d; if (per[key]) return per[key];
    const h = S.h, rise = S.rise || 0, o = S.over || 0, e = o / 12, SH = G.SHADE, IN = 3;
    const side = (S.side && G.MATERIALS[S.side]) || (() => G.C.PE), roofM = G.MATERIALS[S.top] || G.MATERIALS.thatch;
    const X = (i, j) => (i - j) * 16, Y = (i, j, z) => (i + j) * 8 - z;
    const z0 = rise ? h - 1 : h, zr = h + rise;                                    // how high the eaves are, and the ridge
    const A = [X(-e, -e), Y(-e, -e, z0)], B = [X(w + e, -e), Y(w + e, -e, z0)], C = [X(w + e, d + e), Y(w + e, d + e, z0)], D = [X(-e, d + e), Y(-e, d + e, z0)];
    const r1 = w >= d ? [d / 2, d / 2] : [w / 2, w / 2], r2 = w >= d ? [w - d / 2, d / 2] : [w / 2, d - w / 2];
    const R1 = [X(r1[0], r1[1]), Y(r1[0], r1[1], zr)], R2 = [X(r2[0], r2[1]), Y(r2[0], r2[1], zr)];
    const nw = R1, ne = w >= d ? R2 : R1, sw = w >= d ? R1 : R2, se = R2;
    const minX = Math.floor(D[0]) - 1, maxX = Math.ceil(B[0]) + 1, minY = Math.floor(Math.min(A[1], R1[1], R2[1])) - 1, maxY = (w + d) * 8 + 1;
    const cv = G.makeCanvas(maxX - minX + 1, maxY - minY + 1), px = (x, y, c) => cv.p.px(Math.round(x) - minX, Math.round(y) - minY, c);
    /* the two near walls */
    for (let x = -16 * d; x < 16 * w; x++) {
      const lit = x < 16 * (w - d), u = lit ? x + 16 * d : x - 16 * (w - d), yb = lit ? 8 * d + Math.floor(u / 2) : 8 * (w + d) - 1 - Math.floor(u / 2);
      for (let v = 0; v < h; v++) {
        let c = (S.base && v >= h - S.base) ? G.MATERIALS.stone(u, v - (h - S.base)) : side(u, v, h);
        if (S.door && lit) { const du = u - (8 * w - 4), top = h - Math.min(10, h - 3) - (S.base || 0), bot = h - (S.base || 0); if (du >= 0 && du < 8 && v >= top && v < bot) c = (du === 0 || du === 7 || v === top) ? G.C.WN : IN; }
        if (o && v < 2) c = SH[c];                                                 // the shadow under the eaves
        if (!lit) c = SH[c];
        if (v === h - 1 || x === -16 * d || x === 16 * w - 1 || x === 16 * (w - d) - 1) c = IN;   // dark lines at the ground and at the corners
        px(x, yb - h + 1 + v, c);
      }
    }
    /* the roof */
    const inside = (x, y, poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
    const fill = (poly, color) => {
      const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) if (inside(x + 0.5, y + 0.5, poly)) px(x, y, color(x, y));
    };
    const line = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c); };
    const south = (x, y) => roofM(x, 4 - Math.round(D[1] + (x - D[0]) / 2 - y));   // layers lie along the eaves: count them up from the eave line
    const east = (x, y) => SH[roofM(x, 4 - Math.round(C[1] - (x - C[0]) / 2 - y))];
    if (rise) {
      fill([A, B, ne, nw], (x, y) => SH[roofM(x, y)]); fill([D, A, nw, sw], (x, y) => roofM(x, y));       // the two far slopes (a sliver of each shows unless the roof is very steep)
      line(D, A, IN); line(A, B, IN); line(A, nw, IN);
      fill([C, D, sw, se], south); fill([B, C, se, ne], east);                                           // the two near slopes
      line(sw, se, G.C.CR); line(D, sw, IN); line(C, se, IN); line(B, ne, IN);                             // the ridge catches the light; the hips are dark
    } else fill([A, B, C, D], (x, y) => roofM(x + 2 * y, y));
    if (S.fringe && rise) {                                                        // ragged eaves: leaf tips of uneven length hang over the edge, dark underneath
      for (let x = Math.ceil(D[0]); x <= Math.floor(B[0]); x++) {
        const lit = x < C[0], ey = Math.round(lit ? D[1] + (x - D[0]) / 2 : C[1] - (x - C[0]) / 2), n = Math.floor(G.noiseAt(Math.floor(x / 2), w * 7 + d, 11) * (S.fringe + 1));
        for (let k = -1; k <= n; k++) px(x, ey + k, lit ? roofM(x, 1 + k) : SH[roofM(x, 1 + k)]);
        px(x, ey + n + 1, IN);
      }
    } else if (o || rise) { line(D, C, IN); line(C, B, IN); if (!rise) { line(D, A, IN); line(A, B, IN); } }   // the edge of the roof
    if (S.pole && rise) {                                                          // the ridge pole, out past the thatch at each end
      const dx = w >= d ? 1 : -1;                                                  // the ridge runs down to the right (a wide building) or down to the left (a deep one)
      [[R1, [R1[0] - 5 * dx, R1[1] - 2]], [R2, [R2[0] + 5 * dx, R2[1] + 2]]].forEach(([a, b]) => { line([a[0], a[1] + 1], [b[0], b[1] + 1], IN); line(a, b, G.C.WN); px(b[0], b[1], IN); });
    }
    return per[key] = { c: cv.c, ax: -minX, ay: -minY };
  }

  /* for tools that show art outside the game (a style sheet): how a tile's picture looks in the iso view */
  G.isoArt = { diamond, cutout, block, building };

  function drawWorldIso() {
    const m = G.map, P = G.player, ctx = G.ctx;
    if (G.story.holding) P.holding = G.story.holding();
    const fx = e => e.tx + e.mx * Math.round(e.prog) / 16, fy = e => e.ty + e.my * Math.round(e.prog) / 16;
    const cx = Math.round(isoX(fx(P) + 0.5, fy(P) + 0.5) - 80), cy = Math.round(isoY(fx(P) + 0.5, fy(P) + 0.5) - 78);
    G.cam = { x: cx, y: cy, iso: true };
    G.clear(3);
    const tall = [], R = 11, STAND = G.STANDING || {}, BLOCK = G.BLOCKS || {};
    for (let ty = P.ty - R; ty <= P.ty + R; ty++) for (let tx = P.tx - R; tx <= P.tx + R; tx++) {
      const t = m.t[ty] && m.t[ty][tx]; if (!t) continue;
      const sx = isoX(tx, ty) - cx, sy = isoY(tx, ty) - cy;
      if (sx < -34 || sx > 194 || sy < -30 || sy > 196) continue;
      const pic = G.tiles[t] || G.tiles['.'], h = BLOCK[t], base = STAND[t] != null && G.tiles[STAND[t]];
      if (hasRoof(h)) {                                     // a building: this tile draws its own upright strip of it
        const F = footprint(m, tx, ty, h), south = ty === F.y + F.d - 1, east = tx === F.x + F.w - 1;
        if (south || east) tall.push({ d: tx + ty, k: 0, draw: () => {
          const b = building(h, F.w, F.d), bx = isoX(F.x, F.y) - cx - b.ax, by = isoY(F.x, F.y) - cy - b.ay;
          const x0 = south && tx === F.x ? bx : sx - (south ? 16 : 0), x1 = east && ty === F.y ? bx + b.c.width : sx + (east ? 16 : 0);
          ctx.drawImage(b.c, x0 - bx, 0, x1 - x0, b.c.height, x0, by, x1 - x0, b.c.height);
        } });
      } else if (h) { const bh = typeof h === 'number' ? h : h.h; tall.push({ d: tx + ty, k: 0, draw: () => ctx.drawImage(block(pic, h), sx - 16, sy - bh) }); }
      else {
        ctx.drawImage(diamond(base || pic), sx - 16, sy);
        if (base) tall.push({ d: tx + ty, k: 1, draw: () => ctx.drawImage(cutout(pic, base), sx - 8, sy - 4) });
      }
    }
    G.npcs.filter(n => n.map === G.mapId && !n.hidden).concat([P]).forEach(e => {
      const x = fx(e), y = fy(e), ex = isoX(x + 0.5, y + 0.5) - cx - 8, ey = isoY(x + 0.5, y + 0.5) - cy - 12;
      tall.push({ d: x + y + 0.5, k: 2, draw: () => {
        const ps = G.poseOf(e), ft = G.footOf(e.style);
        ctx.drawImage(G.sprite(e.style, e.dir, ps.f, ps.pose), ex - ft.ox, ey - ft.oy);
        const held = e.holding && G.items[e.holding];
        if (held && held.hold !== false && e.dir !== 'up') ctx.drawImage(G.itemIcon(e.holding), e.dir === 'left' ? ex - 1 : e.dir === 'right' ? ex + 9 : ex + 4, ey + 6 + ((e.style.kid || e.style.small) ? 2 : 0));
      } });
    });
    tall.sort((a, b) => a.d - b.d || a.k - b.k).forEach(q => q.draw());
    const mark = (tx, ty, c) => {                          // the four corners of a tile's diamond
      const sx = isoX(tx, ty) - cx, sy = isoY(tx, ty) - cy;
      G.rect(sx - 1, sy, 2, 2, c); G.rect(sx - 1, sy + 14, 2, 2, c); G.rect(sx - 16, sy + 7, 3, 2, c); G.rect(sx + 13, sy + 7, 3, 2, c);
    };
    if (G.run && ((G.tick >> 3) & 1)) mark(G.run.tx, G.run.ty, 3); else if (G.run) mark(G.run.tx, G.run.ty, 0);
    const f = G.tpFx; if (f && f.t > 0) mark(f.x, f.y, (f.t >> 1) & 1 ? 3 : 0);
    drawHud();
  }

  function drawBattle() {
    const B = G.btl; if (!B) return;
    const s = G.S;
    G.rect(0, 0, 160, 96, B.boss ? G.C.AY : G.C.SK);
    G.rect(0, 56, 160, 40, B.boss ? G.C.PW : G.C.MT);
    G.rect(0, 56, 160, 2, B.boss ? G.C.IN : G.C.EM);
    G.rect(82, 53, 76, 3, G.C.EM); G.rect(4, 92, 70, 3, G.C.EM);
    if (B.boss) { G.rect(82, 53, 76, 3, G.C.IN); G.rect(4, 92, 70, 3, G.C.IN); }
    // enemy
    if (!B.edead) {
      const art = B.eArt || (B.eArt = G.art(B.def.art));
      const hidden = B.shakeE > 0 && ((B.shakeE >> 1) & 1);
      const dx = B.shakeE > 0 ? ((B.shakeE & 2) ? 2 : -2) : 0;
      if (!hidden) G.ctx.drawImage(art, Math.round(121 - art.width / 2) + dx, 53 - art.height);
    }
    // hero (back view, 3x)
    {
      const dx = B.shakeP > 0 ? ((B.shakeP & 2) ? 2 : -2) : 0;
      const hidden = B.shakeP > 0 && ((B.shakeP >> 1) & 1);
      if (!hidden) G.ctx.drawImage(G.story.hero.back(), 0, 0, 24, 24, 20 + dx, 44, 48, 48);
    }
    // enemy panel
    { const r = UI('benemy'), ink = G.UI.ink(r.fill); drawPlain(r);
      G.text(B.def.name, r.x + 5, r.y + 5, ink);
      G.text('HP', r.x + 5, r.y + 17, ink);
      drawBar(r.x + 20, r.y + 16, Math.max(8, r.w - 26), B.edisp / B.emax); }
    // player panel
    const max = R.maxHp(s.level);
    { const r = UI('bplayer'), ink = G.UI.ink(r.fill); drawPlain(r);
      G.text(G.story.hero.name, r.x + 5, r.y + 5, ink); G.text('Lv' + s.level, r.x + r.w - 23, r.y + 5, ink);
      drawBar(r.x + 5, r.y + 15, Math.max(8, r.w - 14), B.pdisp / max);
      G.text(G.story.hero.hpLabel + ' ' + Math.round(B.pdisp) + '/' + max, r.x + 5, r.y + 23, ink); }
    // bottom boxes
    if (B.menu) {
      const h = UI('bmenu'), c = UI('bchoices'), hi = G.UI.ink(h.fill), ci = G.UI.ink(c.fill);
      drawBox(h.x, h.y, h.w, h.h, h.fill, h.edge); drawBox(c.x, c.y, c.w, c.h, c.fill, c.edge);
      G.wrap(B.hint, Math.max(4, Math.floor((h.w - 12) / 6))).slice(0, Math.max(1, Math.floor((h.h - 8) / 10))).forEach((l, i) => G.text(l, h.x + 7, h.y + 7 + i * 10, hi));
      B.menu.items.forEach((it, i) => G.text(it, c.x + 14, c.y + 7 + i * 10, ci));
      G.text('>', c.x + 6, c.y + 7 + B.menu.idx * 10, ci);
    } else {
      const m = UI('bmsg'), ink = G.UI.ink(m.fill);
      drawBox(m.x, m.y, m.w, m.h, m.fill, m.edge);
      if (B.lines.length) drawLinesRevealed(B.lines, B.shown, m.x + 8, m.y + 8, 10, ink);
      else G.wrap(B.hint, Math.max(4, Math.floor((m.w - 16) / 6))).slice(0, Math.max(1, Math.floor((m.h - 18) / 10))).forEach((l, i) => G.text(l, m.x + 8, m.y + 8 + i * 10, ink));
    }
  }

  /* two looks: a person speaking gets a light box with a name tag;
     the narrator gets a dark box with light text and no tag */
  function drawDialog() {
    const d = G.dlg; if (!d) return;
    const r = UI('dialog'), tag = UI('dname'), ink = G.UI.ink(r.fill);
    const arrow = (c) => { if (d.shown >= d.total && ((G.tick >> 4) & 1)) { const ax = r.x + r.w - 13, ay = r.y + r.h - 10; G.rect(ax, ay, 5, 1, c); G.rect(ax + 1, ay + 1, 3, 1, c); G.rect(ax + 2, ay + 2, 1, 1, c); } };
    let nameEnd = 0;
    if (d.name) {
      drawBox(r.x, r.y, r.w, r.h, r.fill, r.edge);
      const w = G.sanitize(d.name).length * 6 + 8;
      G.rect(tag.x, tag.y, w, 10, tag.edge); G.rect(tag.x + 1, tag.y + 1, w - 2, 9, tag.fill);
      G.text(d.name, tag.x + 4, tag.y + 2, G.UI.ink(tag.fill));
      drawLinesRevealed(d.lines, d.shown, r.x + 8, r.y + 8, 10, ink);
      arrow(ink);
      nameEnd = tag.x + w;
    } else {
      G.rect(r.x, r.y, r.w, r.h, 3); G.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 2); G.rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6, 3);
      drawLinesRevealed(d.lines, d.shown, r.x + 8, r.y + 8, 10, 0);
      arrow(0);
    }
    if (d.ref) {                                           // where the line comes from: a quiet tab on the top right corner
      const q = G.sanitize(d.ref), w = q.length * 6 + 8, x = r.x + r.w - 6 - w;
      if (x >= nameEnd + 2) {
        G.rect(x, r.y - 8, w, 10, d.name ? 3 : 2); G.rect(x + 1, r.y - 7, w - 2, 9, d.name ? 0 : 3);
        G.text(q, x + 4, r.y - 6, 2);
      } else G.text(q, r.x + r.w - 17 - q.length * 6, r.y + r.h - 11, 2);        // no room beside a long name: tuck it in the bottom corner
    }
  }

  /* No version number is drawn on any game screen (decided 2026-11-30). The version still lives in G.VERSION
     (src/core.js) and is stamped on CLIP captures, where it helps when something looks wrong. */

  function drawUI() {
    drawDialog();
    const L = G.listUI;
    if (L) {
      const h = L.rows * 10 + 8, fill = L.fill == null ? 0 : L.fill, edge = L.edge == null ? 3 : L.edge, ink = G.UI.ink(fill);
      G.rect(L.x, L.y, L.w, h, edge); G.rect(L.x + 1, L.y + 1, L.w - 2, h - 2, fill);
      for (let i = 0; i < L.rows; i++) {
        const k = L.top + i; if (k >= L.items.length) break;
        G.text(L.items[k], L.x + 12, L.y + 5 + i * 10, ink);
        if (k === L.idx) G.text('>', L.x + 4, L.y + 5 + i * 10, ink);
      }
      if (L.items.length > L.rows) {                                           // more lines than fit: small arrows show which way to scroll
        if (L.top > 0) { G.rect(L.x + L.w - 8, L.y + 3, 3, 1, ink); G.rect(L.x + L.w - 7, L.y + 2, 1, 1, ink); }
        if (L.top + L.rows < L.items.length) { G.rect(L.x + L.w - 8, L.y + h - 4, 3, 1, ink); G.rect(L.x + L.w - 7, L.y + h - 3, 1, 1, ink); }
      }
      if (L.preview) L.preview(L.idx, L);
    }
    const Pn = G.panelUI;
    if (Pn) {
      const r = UI('panel'), ink = G.UI.ink(r.fill);
      G.rect(r.x, r.y, r.w, r.h, r.edge); G.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, r.fill);
      G.text(Pn.title, r.x + 8, r.y + 7, ink); G.rect(r.x + 6, r.y + 17, r.w - 12, 1, 2);
      for (let i = 0; i < Pn.rows; i++) {
        const l = Pn.lines[Pn.top + i]; if (l === undefined) break;
        G.text(l, r.x + 8, r.y + 22 + i * 10, ink);
      }
      if (Pn.top + Pn.rows < Pn.lines.length && ((G.tick >> 4) & 1)) { const ax = r.x + r.w - 10, ay = r.y + r.h - 10; G.rect(ax, ay, 5, 1, ink); G.rect(ax + 1, ay + 1, 3, 1, ink); G.rect(ax + 2, ay + 2, 1, 1, ink); }
    }
    const T = G.toastUI;
    if (T && G.state.scene !== 'card') {
      const u = UI('toast'), w = T.text.length * 6 + 8, x = u.ov.x != null ? u.ov.x : Math.floor((160 - w) / 2), y = u.ov.y != null ? u.ov.y : 3;
      G.rect(x, y, w, 14, u.edge); G.rect(x + 1, y + 1, w - 2, 12, u.fill); G.text(T.text, x + 4, y + 4, G.UI.ink(u.fill));
    }
  }

  /* G.previewUI(id): draws the real box(es) of box id's screen with sample words, for the Menu Editor's live preview. Nothing in the game changes. */
  const SAMPLE_LISTS = { pause: ['GOAL', 'JOURNAL', 'BAG', 'SAVE', 'SOUND ON', 'STORY MENU', 'CLOSE'], journal: ['FIRST DAY', 'THE FENCE', 'A NEW FRIEND', 'BACK'], bag: ['APPLE x2', 'SPOON', 'BACK'], askleave: ['STAY HERE', 'STORY MENU'] };
  G.SAMPLE_LISTS = SAMPLE_LISTS;
  G.previewUI = function (id) {
    const def = G.UI.DEFS[id]; if (!def) return;
    const keep = { dlg: G.dlg, listUI: G.listUI, panelUI: G.panelUI, toastUI: G.toastUI, btl: G.btl };
    G.dlg = G.listUI = G.panelUI = G.toastUI = G.btl = null;
    try {
      if (def.group === 'BATTLE') {
        const menu = id === 'bmenu' || id === 'bchoices';
        G.btl = { boss: false, def: { name: 'RAT' }, edead: true, edisp: 30, emax: 40, pdisp: 24, shakeE: 0, shakeP: 0, hint: 'A RAT SQUEAKS AT YOU.', lines: menu ? [] : ['THE RAT APPEARS!', 'IT LOOKS HUNGRY.'], shown: 99, menu: menu ? { items: ['FIGHT', 'BAG', 'RUN'], idx: 0 } : null };
        try { drawBattle(); } catch (e) { /* a story with no hero picture: the boxes still show */ }
      } else if (SAMPLE_LISTS[id] || def.sample || /MENUS?$/.test(def.group) && def.id !== 'toast') {
        G.listUI = G.listBox(SAMPLE_LISTS[id] || def.sample || ['ONE', 'TWO', 'THREE'], { ui: id, idx: 0 }).ui; drawUI();
      } else if (id === 'panel') {
        const g = G.UI.panelGrid(); G.panelUI = { title: 'GOAL', lines: G.wrap('Say hello to everyone, then find the thing that was lost. Talk to people and look around; the journal keeps what you learn.', g.cols), top: 0, rows: g.rows }; drawUI();
      } else {
        const g = G.UI.dialogGrid(); G.dlg = { lines: G.paginate('Good morning. This is how the box reads in the game.', g.cols, g.rows)[0], name: 'SCOUT', ref: 'A NOTE', shown: 999, total: 999 };
        G.toastUI = { text: 'NEW: JOURNAL' };
        const u = UI('hud'); [0, 1].forEach(i => { G.rect(u.x + i * 13, u.y, 12, 12, 3); G.rect(u.x + i * 13 + 1, u.y + 1, 10, 10, 0); G.rect(u.x + i * 13 + 4, u.y + 4, 4, 4, G.C.RB); });
        drawUI();
      }
    } finally { G.dlg = keep.dlg; G.listUI = keep.listUI; G.panelUI = keep.panelUI; G.toastUI = keep.toastUI; G.btl = keep.btl; }
  };

  function drawFade() {
    const v = G.fadeV; if (v <= 0) return;
    for (let col = 0; col < 20; col++) {
      let t = (v - (col % 5) * 0.05) / 0.8; t = Math.max(0, Math.min(1, t));
      const h = Math.round(t * 144); if (!h) continue;
      if (col % 2) G.rect(col * 8, 144 - h, 8, h, 3); else G.rect(col * 8, 0, 8, h, 3);
    }
  }

  /* The color filter (src/filters.js) is applied to the finished frame, so every story keeps the same 16 colors
     and the story (its default in code, or its setting from the Story Editor) chooses how they are seen (e.g. black and white). */
  let filterName = null; const filterCache = new Map();
  function applyFilter() {
    const f = G.activeFilter && G.activeFilter();
    if (!f || !G.ctx.getImageData) return;
    const img = G.ctx.getImageData(0, 0, G.W, G.H), d = img.data;
    if (!d || d.length < G.W * G.H * 4) return;
    if (filterName !== f.name) { filterName = f.name; filterCache.clear(); }
    for (let i = 0; i < d.length; i += 4) {
      const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      let o = filterCache.get(k);
      if (!o) { o = f.pixel(d[i], d[i + 1], d[i + 2]); filterCache.set(k, o); }
      d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
    }
    G.ctx.putImageData(img, 0, 0);
  }

  function draw() {
    const sc = G.state.scene;
    if (sc === 'title') G.story.drawTitle();
    else if (sc === 'world') { if (G.isIso()) drawWorldIso(); else drawWorld(); }
    else if (sc === 'battle') drawBattle();
    else if (sc === 'card') G.story.drawCard();
    else G.clear(3);                       // 'intro'
    
    G.overlays.forEach(f => f());
    drawUI();
    drawFade();
    if (G.fadeV > 0) drawDialog();         // dialog stays readable during black fades
    if (G.flashN > 0) G.rect(0, 0, 160, 144, (G.flashN >> 1) & 1 ? 0 : 3);
    applyFilter();
  }

  G.draw = draw;
})();
