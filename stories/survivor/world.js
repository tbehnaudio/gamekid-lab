/* world.js - STORY (Survivor). THE OPEN WORLD: the real set, grown from the chart in set_chart.js (the real
   islands of the show: tools/survivor_set makes the chart from maps and pictures). This file first grew an older
   test island from a chart of Viti Levu; that island and the four hand-drawn rooms were taken out on 2026-12-02
   (Tom: open world, all in) and are kept on the branch archive/survivor-hand-drawn-rooms. A few lines below
   still say "if (SET)": SET is always there now.

   How it works
   - The chart is 140 squares by 116. Every square becomes K by K tiles, so the island is thousands of tiles
     across. K is the one number that sets the scale (see "How big" below).
   - Nothing is stored: any tile of the island is worked out from its place alone (the chart round it, plus a
     little steady randomness), so the same spot always looks the same.
   - It is still made of rooms, as the engine wants. But the rooms OVERLAP: each is a 32 by 32 block with an
     10 tile border that it shares with its neighbours. When you step out of a block the game moves you to the
     next room at the very same spot, and because the border is wider than half the screen, the picture on the
     screen does not change at all. You never see a room change. It feels like one open world.
   - Things on the ground and the backpack are remembered by their place on the whole island, so they are
     there whichever room shows them.

   How big: at K = 24 the island is about 2,950 tiles from west to east. That is roughly eight minutes at a walk
   and five at a run, and about half an hour to walk right round the shore. */
(function () {
  'use strict';
  const G = window.G, C = G.C, I = G.ISLAND, CHART = G.ISLAND_CHART;
  const CW = CHART[0].length, CH = CHART.length;
  const SET = G.ISLAND_SET || null;               // the real set (set_chart.js, the page opened with ?set=1): a different chart at a different scale
  const K = SET ? SET.k : 24;                     // tiles to one square of the chart: the scale of the island
  const CS = 32, MG = 10, RS = CS + MG * 2;       // a room is a CS block plus a border of MG tiles shared with its neighbours (wide enough for the iso view too)
  const F = () => G.S.flags;

  /* ---------------- steady randomness: the same answer for the same place, every time ---------------- */
  function hash(x, y, s) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function noise(x, y, s) {                       // smooth: hills and hollows of randomness
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  /* THE RESOURCE PASS (Tom, 2026-12-12: "I don't want to lose the denseness and the feel of the actual topography of the island";
     "we don't want them to be like blocked out chunks ... industry standard plant distribution, to make everything look believable";
     "we still do have to consider our artistic freedom ... to balance things as required"; "I want to go with that plan").
     A wood was dice alone: each tile a trunk or not, the same odds everywhere, so it read as an even sprinkle. Now the odds rise and fall
     over a field of soft noise (GROW.grove tiles across, with a finer ripple on top): groves where it is high, glades where it is low, the
     undergrowth at a grove's edge. About as many trees as before, never more than GROW.top of a grove, so a wood can still be walked.
     Tried first at GROW.camps (the land round each), then everywhere when Tom likes it. The camp counts are not touched: evenCamps
     still gives every camp the same of everything. */
  const GROW = window.SURVIVOR_CATALOG.TUNE.grow || null;
  let growBox = null;
  function growHere(gx, gy) {
    if (!GROW || !SET) return false; if (!GROW.camps || GROW.camps.includes('ALL')) return true;   // ('ALL': every camp)
    if (!growBox) growBox = (SET.boat || []).filter(b => GROW.camps.includes(b.name)).map(b => [b.x - 120, b.y - 120, b.x + 120, b.y + 120]);
    return growBox.some(q => gx >= q[0] && gy >= q[1] && gx <= q[2] && gy <= q[3]); }
  /* THE WOODS, LAID FOR THEIR OWN SAKE (Tom, 2026-12-12, 10:26: "what if you just made the perfect tree layout everywhere? Perfect denseness,
     perfect variation ... And then once you had that, then make a beautiful placement for the actual wood locations"; "try to avoid like
     angles and squares ... when you're zoomed out, try to maintain sort of that more rounded overall ... the topography of rolling roundness";
     10:28: "you should also be following actual island topography ... the thickness and the elevation"). How thick a tile's wood is comes
     from three things, each soft:
       the cover   how much forest (and, at less, scrub) the chart has round here, read at a place pushed about by slow noise and blurred,
                   so a wood's outline rolls instead of following the chart's 6-tile squares;
       the land    the real heights (set_heights.js): thicker in folds and hollows, where water gathers; thinner on ridges and steep faces;
       groves      round clusters at three sizes (great masses, groves, clumps), each grove its own size and its own tilted, squashed round,
                   thick at the heart, ragged at the rim; the odd lone tree between.
     Each tile then takes a trunk with those odds. A fourth trunk in a straight row is left out, and the undergrowth gathers at a wood's
     edge. The firewood trees are chosen afterwards from what stands (evenCamps). The first tries' noise was built on a square grid, which
     drew square edges. */
  const HT = window.SURVIVOR_HEIGHT || null, htA = {};
  function heightAt(gx, gy) {                     // the ground's height in tiles (0 at the sea), smooth between the 6-tile squares
    if (!HT) return 0;
    for (const k in HT.islands) { const I = HT.islands[k], u = (gx - I.x0) / HT.cell - 0.5, v = (gy - I.y0) / HT.cell - 0.5; if (u < -1 || v < -1 || u > I.w || v > I.h) continue;
      let A = htA[k]; if (!A) { A = htA[k] = new Float32Array(I.w * I.h); I.rows.forEach((r, j) => { for (let i = 0; i < I.w; i++) A[j * I.w + i] = parseInt(r.substr(i * 2, 2), 36) / 2; }); }
      const at = (i, j) => (i < 0 || j < 0 || i >= I.w || j >= I.h) ? 0 : A[j * I.w + i], i0 = Math.floor(u), j0 = Math.floor(v), fx = u - i0, fy = v - j0;
      const a = at(i0, j0), b = at(i0 + 1, j0), c = at(i0, j0 + 1), d = at(i0 + 1, j0 + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
    return 0; }
  function blobs(gx, gy, S, seed) {               // 0 between groves, 1 at a grove's heart: round clusters every S tiles
    const ci = Math.floor(gx / S), cj = Math.floor(gy / S); let g = 0;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (hash(i, j, seed) > 0.85) continue;
      const cx = (i + hash(i, j, seed + 1)) * S, cy = (j + hash(i, j, seed + 2)) * S, r = S * (0.5 + 0.4 * hash(i, j, seed + 3)), th = hash(i, j, seed + 4) * Math.PI, st = 1 + 0.6 * hash(i, j, seed + 5);
      const dx = gx + 0.5 - cx, dy = gy + 0.5 - cy, u = dx * Math.cos(th) + dy * Math.sin(th), v = -dx * Math.sin(th) + dy * Math.cos(th);
      let f = 1 - (Math.hypot(u / (r * st), v * st / r) + (hash(Math.floor(gx), Math.floor(gy), seed + 6) - 0.5) * 0.3); if (f <= 0) continue; f = Math.min(1, f * 1.6); f = f * f * (3 - 2 * f); g = 1 - (1 - g) * (1 - f); }
    return g; }
  const fieldAt = new Map();
  function woodsField(gx, gy) { const k = gx + gy * 65536; let v = fieldAt.get(k); if (v === undefined) { if (fieldAt.size > 800000) fieldAt.clear(); v = woodsField0(gx, gy); fieldAt.set(k, v); } return v; }   // (worked out once a tile: every tile asks about its neighbours)
  function woodsField0(gx, gy) {                  // how thick the wood is here, 0 to 1 (see above)
    const wx = gx + (noise(gx / 31, gy / 31, 71) - 0.5) * 18 + (noise(gx / 11, gy / 11, 73) - 0.5) * 5, wy = gy + (noise(gx / 31, gy / 31, 72) - 0.5) * 18 + (noise(gx / 11, gy / 11, 74) - 0.5) * 5;
    const cov = (x, y) => amount(x, y, 'j') + 0.45 * amount(x, y, 'c'), d = 4;
    const W = (cov(wx, wy) * 2 + cov(wx - d, wy) + cov(wx + d, wy) + cov(wx, wy - d) + cov(wx, wy + d)) / 6;
    if (W <= 0.02) return 0;
    const H = heightAt(gx, gy), r = 12, ring = (heightAt(gx - r, gy) + heightAt(gx + r, gy) + heightAt(gx, gy - r) + heightAt(gx, gy + r)) / 4;
    const fold = Math.max(-1, Math.min(1, (ring - H) / 3)), slope = Math.hypot(heightAt(gx + 6, gy) - heightAt(gx - 6, gy), heightAt(gx, gy + 6) - heightAt(gx, gy - 6)) / 12;
    const lie = Math.max(0.35, Math.min(1.35, 1 + GROW.fold * fold - GROW.steep * Math.max(0, slope - 0.25)));
    const G = 0.6 * blobs(wx, wy, GROW.grove, 61) + 0.25 * blobs(wx, wy, GROW.mass, 81) + 0.25 * blobs(wx, wy, GROW.clump, 91), t = Math.max(0, Math.min(1, (G - 0.15) / 0.6));
    return Math.min(1, W * lie) * (0.05 + 0.95 * t * t * (3 - 2 * t)); }   // glades nearly bare, a grove's heart thick
  const woodsP = (gx, gy) => { const F = woodsField(gx, gy); return F <= 0 ? 0 : Math.min(GROW.top, GROW.thick * F + 0.01); };   // the odds of a trunk
  const trunkAt = new Map(), trunk = (gx, gy) => { const k = gx + gy * 65536; let v = trunkAt.get(k); if (v === undefined) { if (trunkAt.size > 800000) trunkAt.clear(); v = hash(gx, gy, 9) < woodsP(gx, gy) && biome(gx, gy) !== 'h'; trunkAt.set(k, v); } return v; };
  const inRow = (gx, gy) => (trunk(gx - 1, gy) && trunk(gx - 2, gy) && trunk(gx - 3, gy)) || (trunk(gx, gy - 1) && trunk(gx, gy - 2) && trunk(gx, gy - 3));   // a fourth trunk in a straight row is left out
  function grownPlant(gx, gy, b, strand, h) {     // a tile of the island's plants, laid as above
    const F = woodsField(gx, gy); if (F <= 0) return b === 'o' ? 'G' : (b === 'c' && h > 0.85) ? 'G' : 'g';   // open country stays open
    const p = Math.min(GROW.top, GROW.thick * F + 0.01);
    if (h < p) { if (inRow(gx, gy)) return 'g'; if (strand) return h < p * 0.7 ? 'Pg' : 'Vg'; return F < 0.2 ? 'N' : (h < p * 0.8 ? 't' : 'Tb'); }   // thin scrub's tree is the casuarina; on the strand, palms and pandanus
    const edge = Math.max(0, 1 - Math.abs(F - 0.3) / 0.25), u = p + GROW.under * (0.25 + edge);
    if (h < u) return h < p + (u - p) * 0.35 ? 'Tv' : (F > 0.45 ? 'b' : 'Tl');
    return b === 'o' ? 'G' : (b === 'c' && h > 0.85) ? 'G' : 'g'; }
  /* ---------------- reading the chart ---------------- */
  const sq = (cx, cy) => (cx < 0 || cy < 0 || cx >= CW || cy >= CH) ? '~' : CHART[cy][cx];
  /* how much of one kind of square is round a tile: 1 in the middle of such a square, fading to 0 a square away */
  function amount(gx, gy, kinds) {
    const u = (gx + 0.5) / K - 0.5, v = (gy + 0.5) / K - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
    const a = kinds.includes(sq(x0, y0)) ? 1 : 0, b = kinds.includes(sq(x0 + 1, y0)) ? 1 : 0, c = kinds.includes(sq(x0, y0 + 1)) ? 1 : 0, d = kinds.includes(sq(x0 + 1, y0 + 1)) ? 1 : 0;
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const LAND = '.jdhulrwvfakxco', ROAD = 'rvkx';       // c scrub and o dry grass: the real set only
  const isRoad = (cx, cy) => ROAD.includes(sq(cx, cy)), isRiver = (cx, cy) => sq(cx, cy) === 'u' || MOUTH.has(cx + cy * 1000);
  const MOUTH = new Set();                        // the square of sea a river runs out into, so the river crosses the beach
  CHART.forEach((row, cy) => { for (let cx = 0; cx < CW; cx++) { if (row[cx] !== 'u') continue; let m = null; for (let j = -1; j <= 1 && !m; j++) for (let i = -1; i <= 1; i++) if (sq(cx + i, cy + j) === '~' && (!i || !j)) { m = cx + i + (cy + j) * 1000; break; } if (m != null) MOUTH.add(m); } });
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  }
  /* how far a tile is from the nearest line of squares of one kind (a track, a river), in tiles. The line joins
     the middles of neighbouring squares, and wanders a little so it is never ruled. */
  function lineDist(gx, gy, is, seed, wander) {
    const u = (gx + 0.5) / K + (noise(gx / 11, gy / 11, seed) - 0.5) * wander, v = (gy + 0.5) / K + (noise(gx / 11, gy / 11, seed + 1) - 0.5) * wander;
    const cx = Math.floor(u), cy = Math.floor(v); let best = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const ax = cx + i, ay = cy + j; if (!is(ax, ay)) continue;
      const px = ax + 0.5, py = ay + 0.5; let linked = false;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if ((!ox && !oy) || !is(ax + ox, ay + oy)) continue;
        if (ox && oy && (is(ax + ox, ay) || is(ax, ay + oy))) continue;     // a corner already joined the long way round
        linked = true; best = Math.min(best, segDist(u, v, px, py, px + ox / 2, py + oy / 2));
      }
      if (!linked) best = Math.min(best, Math.hypot(u - px, v - py));
    }
    return best * K;
  }
  const trackDist = (gx, gy) => lineDist(gx, gy, isRoad, 21, 0.3);
  const riverDist = (gx, gy) => lineDist(gx, gy, isRiver, 44, 0.55);
  /* the kind of country a square belongs to: . open lowland, j rainforest, d dry grassland, h highlands. A square
     that holds a track, a river or a village takes the country of the squares round it. */
  const BIOME = '.jdhco', biomes = new Map();
  function biomeSq(cx, cy) {
    const c = sq(cx, cy); if (BIOME.includes(c)) return c; if (c === '~') return '.';
    const key = cx + cy * 1000; let b = biomes.get(key);
    if (!b) { const n = { '.': 0, j: 0, d: 0, h: 0, c: 0, o: 0 }; for (let r = 1; r <= 3 && !b; r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = sq(cx + i, cy + j); if (q !== '.' && BIOME.includes(q)) n[q]++; } b = Object.keys(n).sort((p, q) => n[q] - n[p])[0]; if (!n[b]) b = null; } b = b || '.'; biomes.set(key, b); }
    return b;
  }
  /* ...and for a tile: the same, with the border between two kinds of country bent so it is never a straight line */
  /* THE REAL SET: soft edges (Tom, 2026-12-01: "id like for the shape to be a little softer ... no HARD lines").
     A tile does not simply take its square's country, which would draw every wood in 6-tile stair steps. It weighs
     the nine squares round it, nearest most, and takes the kind that weighs heaviest, so an edge runs as a curve.
     A slow, small sway is added so no edge is ruled. Shapes are not moved: only their corners are rounded. */
  const bell = t => { t = Math.abs(t); return t < 0.5 ? 0.75 - t * t : t < 1.5 ? 0.5 * (1.5 - t) * (1.5 - t) : 0; };
  function softBiome(gx, gy) {
    const u = (gx + 0.5) / K - 0.5, v = (gy + 0.5) / K - 0.5, cx = Math.round(u), cy = Math.round(v), w = {};
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const c = sq(cx + i, cy + j); if (!BIOME.includes(c)) continue;
      w[c] = (w[c] || 0) + bell(u - cx - i) * bell(v - cy - j);
    }
    let best = null, top = 0;
    for (const c in w) { const q = w[c] + (noise(gx / 13, gy / 13, 70 + BIOME.indexOf(c) * 3) - 0.5) * 0.16; if (q > top) { top = q; best = c; } }
    return best || biomeSq(Math.floor(gx / K), Math.floor(gy / K));
  }
  /* A RULED EDGE, SOFTENED (Tom, 2026-12-12, shown it circled: "that was a good catch. Soften it up"). West of Monuriki's sand point the chart
     has bare rock meeting scrub along one straight line of thirteen squares (it came off the satellite reading that way), so the ground had an
     edge 80 tiles long as if cut with a ruler. Inside a box listed here the country is read from a place a few tiles to one side, a different
     few at each spot, fading to nothing at the box's rim: the line wanders, and nothing outside the box changes. [x0, y0, x1, y1, how far]. */
  const SOFTEN = [[1636, 2218, 1712, 2342, 13]];
  function softened(gx, gy) {
    for (const [x0, y0, x1, y1, far] of SOFTEN) { if (gx < x0 || gy < y0 || gx > x1 || gy > y1) continue;
      const k = Math.min(1, Math.min(gx - x0, x1 - gx, gy - y0, y1 - gy) / 12);
      return softBiome(gx + ((noise(gx / 13, gy / 13, 91) - 0.5) * 2 + (noise(gx / 5, gy / 5, 93) - 0.5) * 0.6) * far * k, gy + (noise(gx / 13, gy / 13, 92) - 0.5) * far * k); }   // a slow wander and a quick one
    return softBiome(gx, gy); }
  function biome(gx, gy) { return SET ? softened(gx, gy) : biomeSq(Math.floor(gx / K + (noise(gx / 29, gy / 29, 51) - 0.5) * 1.5), Math.floor(gy / K + (noise(gx / 29, gy / 29, 52) - 0.5) * 1.5)); }

  /* where a new game begins: the sand of the first camp beach (Tavua, north-east) */
  let GATE = null;
  /* how far inland a tile is: under 0.5 is water, 0.54 to 0.8 is beach, above that is country. On the real set a
     square is only 12 tiles, so the shore is read from the squares a little further off too: that makes the beach
     and the lagoon as wide as real ones (about ten metres of sand) instead of three tiles. */
  function landAmount(gx, gy) {
    if (!SET) return amount(gx, gy, LAND);
    const d = K * 0.9;
    return amount(gx, gy, LAND) * 0.4 + (amount(gx - d, gy - d, LAND) + amount(gx + d, gy - d, LAND) + amount(gx - d, gy + d, LAND) + amount(gx + d, gy + d, LAND)) * 0.15;
  }
  function shoreValue(gx, gy) { return landAmount(gx, gy) + (noise(gx / 6, gy / 6, 1) - 0.5) * 0.2 + (noise(gx / 19, gy / 19, 2) - 0.5) * 0.26; }
  /* the real set: a walkable spot of sand on a beach, found by walking from a point inland toward the sea */
  function beachNear(p) {
    const n = Math.hypot(p.dx, p.dy) || 1; let last = null;
    for (let i = -80; i < 500; i++) { const x = Math.round(p.x + i * p.dx / n), y = Math.round(p.y + i * p.dy / n), a = shoreValue(x, y); if (a >= 0.6 && a < 0.76 && ground0(x, y) === 's') last = { x, y }; if (last && a < 0.5) break; }
    if (last) return last;
    for (let r = 1; r < 200; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += (Math.abs(j) === r ? 1 : 2 * r)) if (ground0(p.x + i, p.y + j) === 's') return { x: p.x + i, y: p.y + j };   // no sand that way: the nearest sand
    return { x: p.x, y: p.y };
  }
  function findGate() {
    if (SET) return beachNear(SET.boat[0]);
    const k = CHART.findIndex(r => r.includes('k')), kx = k < 0 ? 85 : CHART[k].indexOf('k');
    const gx = kx * K + (K >> 1);
    for (let gy = (k < 0 ? 91 : k) * K; gy < CH * K; gy++) { const a = shoreValue(gx, gy), b = shoreValue(gx, gy + 2); if (a < 0.72 && a >= 0.62 && b >= 0.56) return { x: gx, y: gy }; }
    return { x: gx, y: 100 * K };
  }
  /* ---------------- what is at any tile of the island ---------------- */
  const TS = G.TRIBAL_SET || null;
  const MARK = new Map(), PIER = new Set(); if (SET && SET.marks) SET.marks.forEach(m => MARK.set(m[0] + m[1] * 65536, m[2]));
  /* trails and piers of the real set come as lines (set_chart.js) and are laid here as footpaths: a trail two tiles wide, a pier three, out over the water */
  function lay(line, wide, put) { for (let n = 0; n < line.length - 1; n++) { const a = line[n], b = line[n + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 2)), across = Math.abs(dx) >= Math.abs(dy) ? [0, 1] : [1, 0];
    for (let k = 0; k <= len; k++) { const x = Math.round(a[0] + dx * k / len), y = Math.round(a[1] + dy * k / len); for (let w = 0; w < wide; w++) put(x + across[0] * (w - (wide >> 1)), y + across[1] * (w - (wide >> 1))); } } }
  /* A trail is TWO TILES WIDE, everywhere (TRAIL_WIDE), and it is never blocked: where a bamboo grove placed by hand lies across it (found
     2026-12-12 at Tavua's south-east camp and Monu's south-west, where Tom "couldn't even get past"), the trail goes through the grove.
     HOW, and why not the plain way: every trail tile is remembered (TRAILS), and ground() makes it a trail last of all. The grove is NOT
     taken off the trail before the camps are evened out: doing that changed which grass the evening-out planted on, at several camps, and
     a computer player then failed to open a coconut one time in three (bot_torch_test). So the evening-out sees what it always saw. */
  const TRAIL_WIDE = 2, TRAILS = new Set();
  if (SET && SET.trails) SET.trails.forEach(t => lay(t, TRAIL_WIDE, (x, y) => { const k = x + y * 65536; TRAILS.add(k); if (!MARK.has(k)) MARK.set(k, 'p'); }));
  /* PIERS AT 45 DEGREES (Tom, 2026-12-12: "the 45 degree angle on the piers"). The set's piers run at any angle, so even with slanted pieces
     short straight bits were left. Over the water a pier is now made of a 45-degree run and a straight run, both ends where they were (so
     the landings stay put); the part over land is left as the trail it is. In place in SET.piers, so the host's landings read the same.
     Laid the first time the ground is asked for: where the land ends is read from the ground itself (ground0, which has no piers in it). */
  let piersLaid = false;
  function layPiers() { piersLaid = true; if (!SET || !SET.piers) return;
    const WET = t => 'WLKwRv'.indexOf(t[0]) >= 0;
    SET.piers = SET.piers.map(pr => {
      if (pr.length !== 2) return pr; const a = pr[0], b = pr[1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n;
      const at = k => [Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n)];
      const sea = k => { const p = at(k); return WET(ground0(Math.round(p[0] - uy * 3), Math.round(p[1] + ux * 3))) && WET(ground0(Math.round(p[0] + uy * 3), Math.round(p[1] - ux * 3))); };
      const fromA = !sea(0) && sea(n), fromB = sea(0) && !sea(n); if (!fromA && !fromB) return pr;
      let S = null; if (fromA) { for (let k = 0; k <= n; k++) if (sea(k)) { S = at(k); break; } } else { for (let k = n; k >= 0; k--) if (sea(k)) { S = at(k); break; } }
      const E = fromA ? b : a, L = fromA ? a : b, dx = E[0] - S[0], dy = E[1] - S[1], m = Math.min(Math.abs(dx), Math.abs(dy)), C = [S[0] + Math.sign(dx) * m, S[1] + Math.sign(dy) * m];
      const line = [L, S, C, E]; return fromA ? line : line.reverse(); });
    SET.piers.forEach((t, i) => lay(t, 3, (x, y) => { PIER.add(x + y * 65536); PIER_OF.set(x + y * 65536, i); })); }
  const PIER_OF = new Map();
  G.islandPierOf = (x, y) => { if (!piersLaid) layPiers(); const i = PIER_OF.get(x + y * 65536); return i == null ? null : i; };   // which of the set's piers a tile is on (data.js: a pier is the ground of the camp at its shore end)
   // things placed by hand on the real set (set_handmade.json): rocks, a crag, a ledge
  /* EVERY CAMP HAS THE SAME TO LIVE ON (Tom, 2026-12-06: "I want all the islands to be balanced ... we can make them all equal right
     now to our best guess and then tune later"). Measured within a tribe's reach of its beach (36 tiles), the five camps ran
     from 7 palms to 23, 8 firewood trees to 251, no bamboo to 94, and 17 to 24 rocks. Now each camp is topped up to the same
     floor: SPAWN.palms.n coconut palms, SPAWN.rocks.n loose rocks, SPAWN.bamboo.n bamboo, and at least EVEN.trees firewood trees.
     The extra ones stand on clear sand or grass near the camp, the same places on every device (picked by a fixed scramble
     of the tile's place), never right where the tribe stands, never side by side, never on the marooning's stage.
     Palms and rocks decide food, so they are made equal; firewood only needs enough, so a camp with more keeps it. Bamboo
     is made equal since 2026-12-07 (five stands, below). THE NUMBERS ARE CLAUDE'S BEST GUESS, here to be turned. tools: /home/claude/tools/camp_balance.py measures them. */
  const EVEN = window.SURVIVOR_CATALOG.VIEWS.WORLD();              // reach, trees, clear (catalog.js: RESOURCES.tree and SPAWN_CLEAR; palms, rocks, bamboo and pines are SPAWN, below)
  /* THE WELL TRAIL (Tom, 2026-12-07, by voice). Where the wells really stand could not be found (the camps are under tree cover on
     every picture). "that would be good if every camp had a little path or a little trail. We could just put the well at the end
     of it at about 40 meters in the map length, or proportionate ... The well isn't hidden." "if there's not already a trail
     that exists in the show, we can add one, just taking creative liberty ... as central to the camp boundaries as it could be,
     but all extended back to its max 40 meters with a path leading up to it. But not necessarily a straight path, maybe like a
     path with a couple curves in it." "that's 40 meters away from the camp, straight line. The curved ... trail would be a
     little longer."
     So for every camp: the well stands WELL.metres from the camp's beach in a straight line, in proportion to how far its island
     was shrunk (set_scale.json: Tavua half size, so 20 tiles; Monu 24; Monuriki 26), toward the middle of the camp's own bounds.
     A footpath two tiles wide runs to it in an S, a couple of curves. If that line would cross water or leave the camp, the
     nearest heading that stays on the camp's land is taken. The path clears what stood on it. THE NUMBERS ARE CLAUDE'S. */
  /* THE WELLS GO TO THE BACK OF CAMP (Tom, 2026-12-07, by voice, after walking one: "it took like not even five seconds. So let's
     just put them all the way back with a path going to them." "make sure that it is central to the map and all the way back."
     The paths: "pretty good. They were just a little thick" ... "Yes, a bit thinner."). This replaces the 40 metres above.
     So for every camp: "back" is away from the water, leaning toward the middle of the camp's own bounds. The well stands where
     the camp's bounds end that way (WELL.in tiles in from the edge). A footpath ONE tile wide runs to it from the beach in an S. Where the S would cross water or leave the camp it is drawn flatter, and then straight. THE NUMBERS ARE CLAUDE'S. */
  const WELL = window.SURVIVOR_CATALOG.TUNE.well, WELLS = {};       // (catalog.js, TUNE.well)
  const noPath = t => wet(t) || t === '#' || t === 'H';              // (wet: further down; this runs long after it is set)
  const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function wellTrail(b, c) {
    const zone = ((SET && SET.bounds) || []).find(q => q.kind === 'camp' && inside(q.line, c.x + 0.5, c.y + 0.5)); if (!zone) return;
    const bn = Math.hypot(b.dx, b.dy) || 1, ux = -b.dx / bn, uy = -b.dy / bn;                    // back: straight away from the water
    const xs = zone.line.map(q => q[0]), ys = zone.line.map(q => q[1]), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    const land = (x, y) => inside(zone.line, x + 0.5, y + 0.5) && !noPath(ground0(x, y));
    const cx = zone.line.reduce((a, q) => a + q[0], 0) / zone.line.length, cy = zone.line.reduce((a, q) => a + q[1], 0) / zone.line.length, cn = Math.hypot(cx - c.x, cy - c.y) || 1;
    const a0 = Math.atan2(uy * 1.5 + (cy - c.y) / cn, ux * 1.5 + (cx - c.x) / cn);          // back, leaning toward the middle of the camp's bounds ("central")
    /* how far the camp's land runs that way: the well stands WELL.in tiles short of where it ends */
    const run = ang => { const vx = Math.cos(ang), vy = Math.sin(ang); let d = 0; while (d < 400 && inside(zone.line, c.x + vx * (d + 1) + 0.5, c.y + vy * (d + 1) + 0.5)) d++; while (d > 0 && !land(Math.round(c.x + vx * d), Math.round(c.y + vy * d))) d--; return d - WELL.in; };
    const path = (ang, D, sway) => { const vx = Math.cos(ang), vy = Math.sin(ang), out = [];
      for (let i = WELL.from * 2; i <= D * 2; i++) { const d = i / 2, t = (d - WELL.from) / (D - WELL.from), w = sway * Math.sin(t * Math.PI * 2) * Math.min(1, (1 - t) * 4);   // an S; it straightens as it comes up to the well
        const x = Math.round(c.x + vx * d - vy * w), y = Math.round(c.y + vy * d + vx * w); if (!land(x, y)) return null;
        const l = out[out.length - 1]; if (l && l[0] === x && l[1] === y) continue;
        if (l && l[0] !== x && l[1] !== y) { const el = land(x, l[1]) ? [x, l[1]] : land(l[0], y) ? [l[0], y] : null; if (!el) return null; out.push(el); }   // a corner tile, so the path can be walked
        out.push([x, y]); }
      return out; };
    let got = null, way = 0;
    for (let k = 0; k < 24 && !got; k++) { const ang = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 24, D = run(ang); if (D < 12) continue; way = ang;
      for (const sw of [WELL.sway, -WELL.sway, WELL.sway / 2, -WELL.sway / 2, 0]) { got = path(ang, D, sw); if (got && got.length >= 4) break; got = null; } }
    if (!got) return;
    const end = got[got.length - 1]; WELLS[b.name] = { x: end[0], y: end[1] };
    /* THE STANDARD WIDTH (Tom, 2026-12-12, shown a camp: "You said that there was never a path that was just one block wide, and look at
       there is"). He was right: this path was laid one tile wide on purpose, and Claude had only checked the mapped trails. It is WELL.wide
       tiles now (2, as a trail is), the extra tile to one side across the way it runs, wherever that tile is the camp's own dry land. */
    const side = Math.abs(Math.cos(way)) >= Math.abs(Math.sin(way)) ? [0, 1] : [1, 0], body = got.slice(0, -1);
    body.forEach(([x, y]) => EXTRA.set(x + y * 65536, 'p'));
    for (let w = 1; w < (WELL.wide || 1); w++) body.forEach(([x, y]) => { const X = x + side[0] * w, Y = y + side[1] * w, k = X + Y * 65536; if (land(X, Y) && !(X === end[0] && Y === end[1])) EXTRA.set(k, 'p'); });
    EXTRA.set(end[0] + end[1] * 65536, ground0(end[0], end[1]) === 's' ? 's' : 'g');                                    // the well's own tile: clear ground
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = end[0] + dx, Y = end[1] + dy, k = X + Y * 65536; if (!noPath(ground0(X, Y)) && !EXTRA.has(k)) EXTRA.set(k, 'p'); }   // trodden ground round it
  }
  G.islandWell = name => { if (!EXTRA && !evening) evenCamps(); return WELLS[name] || null; };   // where a camp's well stands (crew.js puts it there at Begin)
  let EXTRA = null, evening = false;
  /* ONE SPAWNING RULE FOR EVERY CAMP (Tom, 2026-12-07, 21:59 call; DESIGN.md has his words). Every camp resource has a count and a
     band: how near and how far from the camp's beach it may stand (in tiles, the larger of across and down, as every reach here).
     The same bands for every camp, so luck cannot put a tribe's bamboo on its doorstep and another's out of reach; the rule only
     works inside a camp's own ground (its bounds, and any piece of it, like the North-East Pier); the land outside is left as it is.
       (THE COUNTS AND BANDS ARE IN catalog.js, RESOURCES; these are the ones of 2026-12-08, when the numbers flipped together.)
       palms    48 coconut palms within 60. Others on the camp's ground are casuarinas (they give nothing).
       pines    20 screw pines from 5 to 60 (they give weaving leaves: data.js, LEAF). Others are casuarinas too.
       rocks    24 live rocks (the grub rocks) from 10 to 40 (data.js, campLive). Other rocks are only rocks.
       bamboo   20 stands from 12 to 60, picked at random (the same on every device), spread apart. Others are trees.
       firewood 96 trees that drop sticks: 24 within 20, 36 from 20 to 40, 36 from 40 to 60. The camp's other trees give none.
       flint    50 to 60 (data.js, FLINT_BAND): always the longest trip in camp.
     60 is the most for anything (SPAWN.max).
     SINCE 2026-12-08 THE RULE ALSO WORKS ON THE WILD LAND within 60 of a camp's beach (Tom: "Yes, it needs to be evened out"), not only
     inside the camp's bounds: see evenWork.
     THE BANDS ARE CLAUDE'S; THE MAX AND THE FLINT'S PLACE ARE TOM'S. */
  /* SCREW PINES GIVE WEAVING LEAVES (Tom, 2026-12-08: "we can actually ease up our economy on [fronds] a little bit. And use screw
     pines"; "the camps need to start equal"). So they are counted like the palms: 12 a camp, 5 to 35 from its beach (Claude's
     numbers: 12 pines of 3 leaves is 36 leaves, and six mats and six woven pillows are 30). The rest of a camp's screw pines, and
     the palms past its 24, stand as casuarinas (nokonoko, the tree of these beaches), which give nothing and look like neither. */
  const SPAWN = window.SURVIVOR_CATALOG.VIEWS.SPAWN();            // the counts and bands themselves are in catalog.js (RESOURCES: camp)
  G.SURVIVOR_SPAWN = SPAWN; G.SURVIVOR_WORLD_T = { reach: EVEN.reach, trees: EVEN.trees, rings: EVEN.rings, clear: EVEN.clear, well: WELL };   // (tests: the catalogue's check compares them)
  const campZones = name => ((SET && SET.bounds) || []).filter(q => (q.kind === 'camp' && q.name === name) || q.of === name);
  /* walking a whole camp takes a moment (more than half a second on a laptop), so what it works out is kept on the device and
     used again next time, as long as the rules and the set are the same (evenKey) */
  const evenKey = () => { let h = 0; const t = JSON.stringify([EVEN, SPAWN, WELL, STAGES, SET && SET.boat, SET && SET.across, SET && SET.down, SET && SET.bounds && SET.bounds.map(b => [b.name, b.of || '', b.line.length, b.line[0]])]) + evenWork + wellTrail + clearCorners + joinPaths + setPlant + grownPlant + woodsField0 + blobs + heightAt + inRow + JSON.stringify(PATHS) + JSON.stringify(GROW) + JSON.stringify(SET && SET.piers) + (HT ? Object.keys(HT.islands).map(k => HT.islands[k].rows.join('').length).join(',') : '') + ground0raw + ground + hash + beachNear + onStage;   // the rules, the set, and the code that works it out
    for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'v1:' + h; };
  /* WORKED OUT BEFOREHAND (2026-12-26): set_even.js holds the answer, made by tools/survivor_even.py, so a first open does not have to
     walk every camp. It is used only while its key fits (the same rules, set and code); if not, all is worked out here as before. */
  function evenBaked() {
    const B = window.SURVIVOR_EVEN; if (!B || B.key !== evenKey()) return false;
    const run = a => { let v = 0; return a.map(d => (v += d)); }; EXTRA = new Map(); B.extra.forEach(([t, a]) => run(a).forEach(k => EXTRA.set(k, t)));
    Object.assign(WELLS, B.wells); Object.assign(STANDS, B.stands); WOOD = new Set(run(B.wood)); CAMPS = B.camps; return true; }
  function evenCamps() {
    if (evenBaked()) return;
    try { const got = JSON.parse(localStorage.getItem('survivor-even') || 'null'); if (got && got.key === evenKey()) { EXTRA = new Map(got.extra); Object.assign(WELLS, got.wells); Object.assign(STANDS, got.stands); WOOD = new Set(got.wood); CAMPS = got.camps; return; } } catch (e) { /* worked out afresh */ }
    evenWork();
    try { localStorage.setItem('survivor-even', JSON.stringify({ key: evenKey(), extra: Array.from(EXTRA.entries()), wells: WELLS, stands: STANDS, wood: Array.from(WOOD), camps: CAMPS })); } catch (e) { /* no room: worked out again next time */ }
  }
  function evenWork() {
    EXTRA = new Map(); WOOD = new Set(); CAMPS = []; CAMPZ = []; if (!SET || !SET.boat) return; evening = true;
    /* a row-by-row test of "inside these outlines" (where each row crosses them), so a whole camp is quick to walk through */
    const spanIn = zones => { const rows = new Map(); let rowY = null, spans = []; return (x, y) => { if (y !== rowY && rows.has(y)) { rowY = y; spans = rows.get(y); } if (y !== rowY) { rowY = y; spans = []; if (rows.size > 16) rows.clear(); rows.set(y, spans); const Y = y + 0.5;
          zones.forEach(z => { const L = z.line, xs = []; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], q = L[j]; if ((a[1] > Y) !== (q[1] > Y)) xs.push((q[0] - a[0]) * (Y - a[1]) / (q[1] - a[1]) + a[0]); }
            xs.sort((u, v) => u - v); for (let i = 0; i + 1 < xs.length; i += 2) spans.push([xs[i], xs[i + 1]]); }); }
        const X = x + 0.5; return spans.some(sp => X > sp[0] && X < sp[1]); }; };
    const all = SET.boat.filter(b => /CAMP/.test(b.name)).map(b => ({ b, c: beachNear(b) })).filter(q => q.c);
    all.forEach(q => { const camp = ((SET && SET.bounds) || []).find(z => z.kind === 'camp' && inside(z.line, q.c.x + 0.5, q.c.y + 0.5)); q.camp = camp; q.zones = camp ? campZones(camp.name) : []; CAMPS.push([q.c.x, q.c.y]); });
    try { all.forEach(({ b, c, camp, zones }) => { wellTrail(b, c);
      /* THE CAMP'S GROUND, AND THE LAND ROUND IT (Tom, 2026-12-08: "Yes, it needs to be evened out"; one camp had 31 bamboo stands within
         60 tiles of its beach, in the wild land outside its bounds, where the rule did not reach). So the rule now works on the camp's own
         ground and on everything within SPAWN.max of its beach that is not another camp's ground and not nearer another camp's beach. */
      const inCamp = spanIn(zones), inOther = spanIn(all.filter(o => o.c !== c).reduce((l, o) => l.concat(o.zones), []));
      const others = all.filter(o => o.c !== c).map(o => o.c);
      const far = (x, y) => Math.max(Math.abs(x - c.x), Math.abs(y - c.y)), inBand = (q, x, y) => { const d = far(x, y); return d >= q.band[0] && d <= q.band[1]; };
      const palms = [], canes = [], rocks = [], sand = [], grass = [], pines = [], trees = []; let vaus = 0, nz = 0, nzg = 0;
      const grows = !!GROW && (!GROW.camps || GROW.camps.includes('ALL') || GROW.camps.includes(b.name)); CAMPZ.push({ x: c.x, y: c.y, zones, grows });
      /* the whole of the camp's ground, out to its farthest edge: a palm or a stand anywhere on it is counted */
      let x0 = c.x - SPAWN.max, x1 = c.x + SPAWN.max, y0 = c.y - SPAWN.max, y1 = c.y + SPAWN.max;
      zones.forEach(z => z.line.forEach(q => { x0 = Math.min(x0, Math.floor(q[0])); x1 = Math.max(x1, Math.ceil(q[0])); y0 = Math.min(y0, Math.floor(q[1])); y1 = Math.max(y1, Math.ceil(q[1])); }));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = x + y * 65536; if (EXTRA.has(k)) continue;   // (the well trail is already laid: nothing is counted or planted on it)
        const d = far(x, y), near = d <= SPAWN.max, own = inCamp(x, y); if (!near && !own) continue;
        const mine = own || (!inOther(x, y) && !others.some(o => Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) < d)); if (!mine) continue; const t = ground(x, y);
        /* INSIDE THE BOUNDS (Tom, 2026-12-12: "don't forget about the bounds ... it has to be not outside the bounds that the player can even
           access"). Bounds hold players in, so what a camp has is what lies inside them: past the line a palm or pine stands as a casuarina,
           a hibiscus, a stone or bamboo is not there, and no tree drops wood; inside, the same numbers are made up. */
        if (grows && !(own && inCamp(x - 1, y) && inCamp(x + 1, y) && inCamp(x, y - 1) && inCamp(x, y + 1))) {   // (on the line itself too: no room to stand on the far side)
          if (t === 'P' || t === 'V') EXTRA.set(k, 'Ns'); else if (t === 'Pg' || t === 'Vg') EXTRA.set(k, 'N'); else if (t === 'Y' || t === 'z') EXTRA.set(k, 's'); else if (t === 'Yg' || t === 'zg') EXTRA.set(k, 'g'); else if (t === 'm') EXTRA.set(k, 't'); continue; }
        if (t === 'P' || t === 'Pg') palms.push([hash(x, y, 79), x, y, t]);
        else if (t === 'm') canes.push([hash(x, y, 73), x, y]);
        else if (t === 'V' || t === 'Vg') pines.push([hash(x, y, 83), x, y, t]);
        else if (t === 'Y' || t === 'Yg') vaus++;
        else if (t === 'z') nz++; else if (t === 'zg') nzg++;
        else if (t === 'r' || t === 'rk') { if (inBand(SPAWN.rocks, x, y)) rocks.push([x, y]); }
        else if (t === 't' || t === 'D') { if (near) trees.push([hash(x, y, 89), x, y]); }
        else if ((t === 's' || t === 'g') && near && d >= EVEN.clear && !MARK.has(k) && !onStage(x, y)) (t === 's' ? sand : grass).push([hash(x, y, 71), x, y]); }
      sand.sort((p, q) => p[0] - q[0]); grass.sort((p, q) => p[0] - q[0]);
      /* THE RESOURCE PASS at this camp (above: GROW). Each thing goes where it would grow or lie, inside the same bands, in the same numbers. */
      const round = (x, y, r, f) => { let n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((i || j) && f(ground(x + i, y + j), x + i, y + j)) n++; return n; };
      const isTree = t => t === 't' || t === 'D' || t === 'Tb' || t === 'Tl' || t === 'Tv' || t === 'N' || t === 'b';
      const isRock = (t, x, y) => t === 'r' || t === 'rk' || t === 'C' || biome(x, y) === 'h';
      const isShore = t => t === 's' || t === 'w' || t === 'e' || t === 'L' || t === 'W' || t === 'P' || t === 'V' || t === 'Y';
      if (grows) rockyPoints(c, far, inCamp, inOther, others);
      const lone = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (EXTRA.has((x + dx) + (y + dy) * 65536)) return false; return true; };
      const put = (list, tile, want, ok) => { let got = 0; for (let i = 0; i < list.length && got < want; i++) { const q = list[i]; if (!q || !lone(q[1], q[2]) || (ok && !ok(q[1], q[2]))) continue; EXTRA.set(q[1] + q[2] * 65536, tile); list[i] = null; got++; } return got; };
      /* palms: the ones already in the band are kept (24 at most, the same ones every time); the rest of the camp's become screw pines */
      palms.sort((p, q) => p[0] - q[0]); let keep = 0;
      palms.forEach(q => { if (keep < SPAWN.palms.n && inBand(SPAWN.palms, q[1], q[2])) { keep++; return; } EXTRA.set(q[1] + q[2] * 65536, q[3] === 'P' ? 'Ns' : 'N'); });
      /* screw pines: the same way. 12 in their band are kept; the rest of the camp's become casuarinas; short of 12, more are planted */
      pines.sort((p, q) => p[0] - q[0]); let keepV = 0;
      pines.forEach(q => { if (keepV < SPAWN.pines.n && inBand(SPAWN.pines, q[1], q[2])) { keepV++; return; } EXTRA.set(q[1] + q[2] * 65536, q[3] === 'V' ? 'Ns' : 'N'); });
      let need = SPAWN.palms.n - keep; const pOk = (x, y) => inBand(SPAWN.palms, x, y);
      if (need > 0) { need -= put(sand, 'P', need, pOk); if (need > 0) put(grass, 'Pg', need, pOk); }
      { let nv = SPAWN.pines.n - keepV; const vOk = (x, y) => inBand(SPAWN.pines, x, y); if (nv > 0) { nv -= put(sand, 'V', nv, vOk); if (nv > 0) put(grass, 'Vg', nv, vOk); } }
      { let nu = SPAWN.vau.n - vaus; const uOk = (x, y) => inBand(SPAWN.vau, x, y) && (!grows || ground(x, y) === 's' || round(x, y, 2, isTree) > 0 || round(x, y, 5, t => t === 's') > 0); if (nu > 0) { nu -= put(grass, 'Yg', Math.ceil(nu / 2), uOk); if (nu > 0) nu -= put(sand, 'Y', nu, uOk); if (nu > 0) put(grass, 'Yg', nu, uOk); } }   // beach hibiscus (vau), for twine: none grows wild on the set, so a camp's are planted, half in the grass and half on the sand
      if (SPAWN.shore.n > nz) put(sand, 'z', SPAWN.shore.n - nz, (x, y) => inBand(SPAWN.shore, x, y));     // loose stones on the beach (they come back), and
      if (SPAWN.scree.n > nzg) { let nn = SPAWN.scree.n - nzg; if (grows) nn -= put(grass, 'zg', nn, (x, y) => inBand(SPAWN.scree, x, y) && round(x, y, 2, isRock) > 0); if (nn > 0) put(grass, 'zg', nn, (x, y) => inBand(SPAWN.scree, x, y)); }  // inland, in the grass (there once): for the fire pit
      if (SPAWN.rocks.n > rocks.length) put(sand, 'r', SPAWN.rocks.n - rocks.length, (x, y) => inBand(SPAWN.rocks, x, y));   // enough rocks in the band for the live ones
      /* firewood: so many of the trees in each ring round the beach drop sticks (EVEN.rings: out to this far, this many; the same trees every
         time), so every camp walks as far for its wood as every other. The camp's other trees give none. A ring short of trees has more planted;
         what it still lacks, the next ring makes up. */
      /* FIREWOOD TREES, SPREAD OUT AND WHERE PEOPLE WALK (the resource pass). The same number in each ring as ever, but picked one at a time:
         never within GROW.gap tiles of another (they bunched into knots before), a tree beside a trail or with open ground beside it
         first, one deep in a thicket last, few mangroves (an odd place to look for dry wood), and each side of the camp taking its turn. */
      const chosen = [], side = (x, y) => Math.floor(((Math.atan2(y - c.y, x - c.x) + Math.PI) / (2 * Math.PI)) * 8) % 8, bySide = [0, 0, 0, 0, 0, 0, 0, 0];
      const onPath = (x, y) => { const R = GROW ? GROW.trail : 3; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = (x + i) + (y + j) * 65536; if (TRAILS.has(k) || EXTRA.get(k) === 'p') return true; } return false; };
      const stand = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const u = ground(x + i, y + j); return u === 'g' || u === 'G' || u === 's' || u === 'p' || u === 'e'; });   // somewhere to stand to gather it
      const pickWood = (list, want) => { const C = list.filter(q => stand(q[1], q[2])).map(q => { const x = q[1], y = q[2], t = ground(x, y); return { q, x, y, man: t === 'D', s: q[0] + (onPath(x, y) ? 0.9 : 0) + (round(x, y, 1, u => u === 'g' || u === 'G' || u === 's' || u === 'p') ? 0.3 : 0) - 0.05 * round(x, y, 2, isTree) }; });
        const got = [], used = new Set(); let men = chosen.filter(o => o.man).length;
        for (const [gap, manOk] of [[GROW.gap, false], [Math.max(1, GROW.gap - 2), false], [0, false]]) {   // short: the ring plants more (below), not more mangroves
          while (got.length < want) { let best = null, bs = -1e9;
            for (const o of C) { if (used.has(o) || (o.man && !manOk && men >= GROW.mangrove)) continue; if (gap && chosen.some(p => Math.max(Math.abs(p.x - o.x), Math.abs(p.y - o.y)) < gap)) continue;
              const v = o.s - 0.12 * bySide[side(o.x, o.y)]; if (v > bs) { bs = v; best = o; } }
            if (!best) break; used.add(best); got.push(best.q); chosen.push(best); bySide[side(best.x, best.y)]++; if (best.man) men++; } }
        return got; };
      { let lo = -1, owe = 0; EVEN.rings.forEach(([hi, n]) => { const inRing = (x, y) => { const d = far(x, y); return d > lo && d <= hi; }, want = n + owe;
          const ring = trees.filter(q => inRing(q[1], q[2])), got = grows ? pickWood(ring, want) : ring.sort((p, q) => p[0] - q[0]).slice(0, want); got.forEach(q => WOOD.add(q[1] + q[2] * 65536)); let have = got.length;
          if (have < want) { const before = new Set(EXTRA.keys()); put(grass, 't', want - have, inRing); EXTRA.forEach((v, k) => { if (v === 't' && !before.has(k)) { WOOD.add(k); have++; } }); }
          owe = want - have; lo = hi; }); }
      /* bamboo: every stand on the camp's ground goes (it stands as a tree, so the wood still looks like a wood), and five are
         planted at random in the band, at least SPAWN.bamboo.apart from each other */
      canes.forEach(q => EXTRA.set(q[1] + q[2] * 65536, 't'));
      const B = SPAWN.bamboo, at = [], spot = grass.concat(canes.map(q => [q[0], q[1], q[2]])).filter(q => q && inBand(B, q[1], q[2])).sort((p, q) => p[0] - q[0]);
      /* the resource pass: a stand goes first where bamboo grows, at the edge of a wood (three or more trees round it) and away from the
         beach; only if that is short does it take any spot in the band, as before */
      const edgeOfWood = (x, y) => round(x, y, 2, isTree) >= 3 && round(x, y, 3, isShore) === 0;
      for (const strict of grows ? [true, false] : [false])
      for (let i = 0; i < spot.length && at.length < B.n; i++) { const [, x, y] = spot[i]; const k = x + y * 65536;
        if (MARK.has(k) || onStage(x, y) || at.some(o => Math.max(Math.abs(o[0] - x), Math.abs(o[1] - y)) < B.apart)) continue;
        if (EXTRA.has(k) && EXTRA.get(k) !== 't') continue; if (!lone2(x, y, k)) continue; if (strict && !edgeOfWood(x, y)) continue;
        EXTRA.set(k, 'm'); at.push([x, y]); }
      STANDS[camp ? camp.name : b.name] = at; }); } finally { evening = false; }
    joinPaths();
    clearCorners();
    /* ROCKY POINTS, LOOSENED (the resource pass). A rocky point placed by hand (set_handmade.json) comes to the game rounded onto whole
       tiles, so its rocks stood in rows and squares. Each rock is nudged a tile or none, the same way every time, onto open sand or grass. */
    function rockyPoints(c, far, inCamp, inOther, others) {
      const M = SPAWN.max, list = [];
      for (let y = c.y - M; y <= c.y + M; y++) for (let x = c.x - M; x <= c.x + M; x++) { const k = x + y * 65536; if (!EXTRA.has(k) && ground(x, y) === 'r') list.push([x, y, k]); }   // the chart's rocks and the hand-placed ones
      list.forEach(([x, y, k]) => { const d = far(x, y); if (inOther(x, y) || others.some(o => Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) < d)) return;
        const X = x + Math.round((hash(x, y, 97) - 0.5) * 2.6), Y = y + Math.round((hash(x, y, 98) - 0.5) * 2.6), K2 = X + Y * 65536; if (K2 === k || MARK.has(K2) || EXTRA.has(K2) || TRAILS.has(K2)) return;
        const to = ground(X, Y); if (to !== 's' && to !== 'g') return;
        let sand = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (ground(x + i, y + j) === 's') sand++;
        EXTRA.set(k, MARK.has(k) && ground0(x, y) !== 'r' ? ground0(x, y) : (sand >= 2 ? 's' : 'g')); EXTRA.set(K2, 'r'); }); }
    function lone2(x, y, self) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = (x + dx) + (y + dy) * 65536; if (k !== self && EXTRA.has(k) && EXTRA.get(k) !== 't') return false; } return true; }
  }
  const STANDS = {}; let WOOD = new Set(), CAMPS = [], CAMPZ = [];
  let wellsAt = null; const WELLS_AT = () => (wellsAt && wellsAt.size) ? wellsAt : (wellsAt = new Set(Object.values(WELLS).map(w => w.x + w.y * 65536)));   // (the well itself stays as it is)
  /* PLANTS OUT OF A PATH'S INSIDE CORNERS (Tom, 2026-12-12, with a screenshot: "there's trees right next to the road that are making it so
     that angle road blocks can't be used to smooth it out, so ... trees have to be located to not get in the way"; "Don't change too much.
     Remember, everything still has to be balanced and even"). A path on a slant is a staircase; the grass tile in each inside corner is cut
     on the slant (make). A tree or bush standing IN that corner stops the cut, so the step stays. Each such plant is moved to the nearest
     plain grass within PATHS.reach tiles that is not beside a path, and in the same camp's ground if it was in one. Nothing is added and
     nothing is taken away: the same plants, the same numbers, a few tiles off. Palms, bamboo, rocks and the shore's stones are never moved
     (the game keeps count of those by where they stand). Worked out once with the camps and kept with them. */
  const PATHS = window.SURVIVOR_CATALOG.TUNE.paths || { reach: 4 };
  /* PATHS MEET, AND NO SQUARE MISSING (Tom, 2026-12-12, 11:51: at Tavua South "the path for up to the well does not connect to the path right
     near it to the forest clearing"; above the village "it looks like it's missing a square in at the top of it where it turns"; "just check
     all the roads and all the trails and make sure that where they turn sharply there's not like a missing block"). Two things:
       a camp's well path that passes within PATHS.join tiles of a trail is joined to it by a short path, two tiles wide;
       a tile of ground with path on three of its four sides (a notch where a path turns or meets another) is made path.
     Nothing the camp counts is ever covered, and the well itself stays clear. */
  function joinPaths() {
    if (!SET || !EXTRA) return; const K = (x, y) => x + y * 65536, isP = k => TRAILS.has(k) || EXTRA.get(k) === 'p';
    const wellAt = new Set(Object.values(WELLS).map(w => K(w.x, w.y)));
    const step = (x, y, t, k) => { for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy, kk = K(X, Y), u = ground(X, Y);   // a firewood tree in the way steps aside: still a firewood tree
        if ((u !== 'g' && u !== 'G') || EXTRA.has(kk) || MARK.has(kk) || isP(K(X + 1, Y)) || isP(K(X - 1, Y)) || isP(K(X, Y + 1)) || isP(K(X, Y - 1))) continue;
        EXTRA.set(kk, t); WOOD.delete(k); WOOD.add(kk); return true; } return false; };
    const lay = (x, y) => { const k = K(x, y), t = ground(x, y); if (isP(k) || wellAt.has(k) || MARK.has(k) && MARK.get(k) !== 'm') return; if (WOOD.has(k) && !step(x, y, t, k)) return;
      if (t === 'g' || t === 'G' || t === 's' || t === 't' || t === 'b' || t === 'N' || t === 'Tb' || t === 'Tl' || t === 'Tv') EXTRA.set(k, 'p'); };
    CAMPZ.forEach(({ x: cx, y: cy }) => { const R = SPAWN.max + 10, W = [], T = [];
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { const k = K(x, y); if (EXTRA.get(k) === 'p' && !TRAILS.has(k)) W.push([x, y]); else if (TRAILS.has(k)) T.push([x, y]); }
      let bd = 1e9, pair = null; W.forEach(a => T.forEach(t => { const d = Math.max(Math.abs(a[0] - t[0]), Math.abs(a[1] - t[1])); if (d < bd) { bd = d; pair = [a, t]; } }));
      if (!pair || bd < 2 || bd > (PATHS.join || 5)) return;
      const [[x0, y0], [x1, y1]] = pair, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); lay(x, y); lay(x + 1, y); lay(x, y + 1); } });
    for (let pass = 0; pass < 2; pass++) {                                    // the notches (twice: filling one can show the next)
      const add = []; EXTRA.forEach((v, k) => { if (v === 'p') add.push(k); }); TRAILS.forEach(k => add.push(k)); const seen = new Set();
      add.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + i, Y = y + j, kk = K(X, Y); if (seen.has(kk) || isP(kk)) continue; seen.add(kk);
          if (isP(K(X + 1, Y)) + isP(K(X - 1, Y)) + isP(K(X, Y + 1)) + isP(K(X, Y - 1)) >= 3) lay(X, Y); } }); } }
  function clearCorners() {
    if (!SET || !EXTRA) return; const P = new Set(TRAILS); EXTRA.forEach((v, k) => { if (v === 'p') P.add(k); });
    const K = (x, y) => x + y * 65536, plain = t => t === 'g' || t === 'G', moves = t => t === 't' || t === 'b' || t === 'N' || (t.length === 2 && t[0] === 'T') || t === 'P' || t === 'Pg';
    /* THE CHART'S TRACKS TOO (the fixes list, 2026-12-14): the island's own tracks (laid by the chart, about three wide) are paths here as well,
       round every camp; and a palm in a corner steps aside like a tree (it stays a palm, on grass: the count is the same). Bamboo stays (its
       stands are already counted), and so do rocks. */
    CAMPZ.forEach(({ x: cx, y: cy }) => { const R = SPAWN.max + 10; for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if (ground(x, y) === 'p') P.add(K(x, y)); });
    const zones = ((SET && SET.bounds) || []).filter(q => q.kind === 'camp' || q.of), zoneOf = (x, y) => { for (let i = 0; i < zones.length; i++) if (inside(zones[i].line, x + 0.5, y + 0.5)) return i; return -1; };
    const byPath = (x, y) => P.has(K(x + 1, y)) || P.has(K(x - 1, y)) || P.has(K(x, y + 1)) || P.has(K(x, y - 1));
    const seen = new Set(), corners = [];
    P.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + i, ny = y + j, nk = K(nx, ny); if (P.has(nk) || seen.has(nk)) continue; seen.add(nk);
        const N = P.has(K(nx, ny - 1)), S = P.has(K(nx, ny + 1)), W = P.has(K(nx - 1, ny)), E = P.has(K(nx + 1, ny));
        if ((N && E && !S && !W) || (N && W && !S && !E) || (S && E && !N && !W) || (S && W && !N && !E)) corners.push(nk); } });
    corners.sort((a, b) => a - b); const R = PATHS.reach;
    corners.forEach(nk => { const x = nk % 65536, y = Math.floor(nk / 65536), t = ground(x, y); if (!moves(t)) return; const z = zoneOf(x, y); let best = null, bd = 1e9;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = dx * dx + dy * dy; if (!d || d >= bd || d > R * R) continue; const X = x + dx, Y = y + dy, k = K(X, Y);
        if (P.has(k) || EXTRA.has(k) || MARK.has(k) || byPath(X, Y) || !plain(ground(X, Y)) || zoneOf(X, Y) !== z) continue; best = k; bd = d; }
      if (best == null) return; EXTRA.set(nk, 'g'); EXTRA.set(best, t === 'P' ? 'Pg' : t); if (WOOD.has(nk)) { WOOD.delete(nk); WOOD.add(best); } });
    /* the resource pass: the same for the edge of the sand. A tree or bush where the sand turns a corner round it stops the slant; it steps
       back onto plain grass a few tiles inland, not beside the sand or a path, on the same ground. */
    if (!GROW) return; const sd = (x, y) => SANDY.has(ground(x, y));
    CAMPS.filter(q => growHere(q[0], q[1])).forEach(([cx, cy]) => {
      const M = SPAWN.max; for (let y = cy - M; y <= cy + M; y++) for (let x = cx - M; x <= cx + M; x++) { const t = ground(x, y); if (!moves(t) || t === 'P' || t === 'Pg') continue;   // (palms stay on the sand's edge: only a path's corner moves one)
        const N = sd(x, y - 1), S = sd(x, y + 1), W = sd(x - 1, y), E = sd(x + 1, y);
        if (!((N && E && !S && !W) || (N && W && !S && !E) || (S && E && !N && !W) || (S && W && !N && !E))) continue;
        const z = zoneOf(x, y); let best = null, bd = 1e9;
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = dx * dx + dy * dy; if (!d || d >= bd || d > R * R) continue; const X = x + dx, Y = y + dy, k = K(X, Y);
          if (P.has(k) || EXTRA.has(k) || MARK.has(k) || byPath(X, Y) || !plain(ground(X, Y)) || zoneOf(X, Y) !== z) continue;
          if (sd(X + 1, Y) || sd(X - 1, Y) || sd(X, Y + 1) || sd(X, Y - 1)) continue; best = k; bd = d; }
        if (best == null) continue; const nk = K(x, y); EXTRA.set(nk, 'g'); EXTRA.set(best, t); if (WOOD.has(nk)) { WOOD.delete(nk); WOOD.add(best); } } });
    /* A WAY TO EVERYTHING, AND NO MAZE (the resource pass; Tom: "it's like a maze if you think about it. Like there kind of has to be a path
       through for a player to get through to something"). Thick woods can wall a thing in: a firewood tree, a stand or a stone with trees all round
       it, so one camp had fewer it could reach than another (on 2026-12-12 Tavua SE had 7 of its 96 firewood trees walled in). From the
       camp's beach, the cheapest way to each thing the camp counts is found, walking free over open ground and paying one for each plain
       tree or bush on the way; the plain trees and bushes on that way are cleared to grass. The same for any patch of open ground the trees close
       off. It all stays inside the camp's bounds. Nothing the camp counts is ever cleared. */
    const OPEN = new Set(['g', 'G', 'Gr', 's', 'p', 'e', 'q', 'y', 'z', 'zg']), SOL = { has: t => !OPEN.has(t) }, clearable /* what a foot can stand on (data.js's G.SOLID is not always loaded when this runs) */ = (t, k) => (t === 't' || t === 'Tb' || t === 'Tl' || t === 'Tv' || t === 'b' || t === 'N' || t === 'Ns' || t === 'D') && !WOOD.has(k) && (!MARK.has(k) || MARK.get(k) === 'm');   // (a bamboo grove placed by hand stands as trees now: those may go)
    const counted = (t, k) => WOOD.has(k) || t === 'P' || t === 'Pg' || t === 'V' || t === 'Vg' || t === 'Y' || t === 'Yg' || t === 'm' || t === 'z' || t === 'zg' || t === 'r';
    CAMPZ.filter(q => q.grows).forEach(({ x: cx, y: cy, zones }) => {
      const M = SPAWN.max + 6, w = 2 * M + 1, at = (x, y) => (y - cy + M) * w + (x - cx + M), dist = new Int32Array(w * w).fill(1e9), from = new Int32Array(w * w).fill(-1), dq = [];
      const inB = new Uint8Array(w * w); for (let i = 0; i < w * w; i++) { const x = cx - M + i % w, y = cy - M + Math.floor(i / w); inB[i] = zones.some(z => inside(z.line, x + 0.5, y + 0.5)) ? 1 : 0; }   // the camp's bounds: no way runs outside them
      const cost = i => { if (!inB[i]) return -1; const x = cx - M + i % w, y = cy - M + Math.floor(i / w), t = ground(x, y), k = K(x, y); return !SOL.has(t) ? 0 : clearable(t, k) ? 1 : t === 'r' ? 2 : -1; };   // (a loose rock in the way is rolled aside, below)
      const start = at(cx, cy); dist[start] = 0; dq.push(start); let head = 0;
      while (head < dq.length) { const i = dq[head++], x = i % w, y = Math.floor(i / w);   // (a simple queue, relaxed again when a cheaper way turns up)
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= w) continue; const j = Y * w + X, c = cost(j); if (c < 0) continue;
          if (dist[i] + c < dist[j]) { dist[j] = dist[i] + c; from[j] = i; dq.push(j); } } }
      const roll = (X, Y) => { for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = X + dx, y = Y + dy, k = K(x, y), u = ground(x, y);   // a loose rock rolled to open sand or grass near by, with room round it: the same number of rocks
          if ((u !== 's' && u !== 'g') || EXTRA.has(k) || MARK.has(k) || TRAILS.has(k) || dist[at(x, y)] !== 0 || [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([i, j]) => ground(x + i, y + j) === 'r')) continue;
          EXTRA.set(k, 'r'); EXTRA.set(K(X, Y), u); return true; } return false; };
      const open = j => { for (; j >= 0 && dist[j] > 0; j = from[j]) { const X = cx - M + j % w, Y = cy - M + Math.floor(j / w), t = ground(X, Y); if (t === 'r') { if (!roll(X, Y)) break; } else if (SOL.has(t)) EXTRA.set(K(X, Y), 'g'); dist[j] = 0; } };
      for (let i = 0; i < w * w; i++) { if (!inB[i]) continue; const x = cx - M + i % w, y = cy - M + Math.floor(i / w), t = ground(x, y), k = K(x, y);
        if (!SOL.has(t)) { if (dist[i] > 0 && dist[i] < 1e9) open(i); continue; }   // a patch of open ground walled in by trees: opened (no maze)
        if (!counted(t, k)) continue;
        let best = -1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (Math.abs(X - cx) > M || Math.abs(Y - cy) > M) continue; const j = at(X, Y); if (dist[j] < 1e9 && (best < 0 || dist[j] < dist[best])) best = j; }
        if (best >= 0 && dist[best] > 0) open(best); } });
  }
  /* does this tree drop sticks? One of a camp's firewood trees does. So does any tree far from every camp (more than SPAWN.max from
     every camp's beach and on no camp's ground): the wild land is left as it was. */
  G.islandWood = (x, y) => { if (!EXTRA && !evening) evenCamps(); if (WOOD.has(x + y * 65536)) return true;
    if (CAMPS.some(c => Math.max(Math.abs(x - c[0]), Math.abs(y - c[1])) <= SPAWN.max)) return false;
    return !((SET && SET.bounds) || []).some(q => (q.kind === 'camp' || q.of) && inside(q.line, x + 0.5, y + 0.5)); };
  G.islandCount = name => { if (!EXTRA && !evening) evenCamps(); const b = SET && SET.boat.find(q => q.name === name), c = b && beachNear(b), n = { palms: 0, pines: 0, bamboo: 0, wood: 0, vau: 0, shore: 0, scree: 0 }; if (!c) return n;   // what stands within SPAWN.max of a camp's beach (tests)
    for (let y = c.y - SPAWN.max; y <= c.y + SPAWN.max; y++) for (let x = c.x - SPAWN.max; x <= c.x + SPAWN.max; x++) { const t = ground(x, y); if (t === 'P' || t === 'Pg') n.palms++; else if (t === 'V' || t === 'Vg') n.pines++; else if (t === 'Y' || t === 'Yg') n.vau++; else if (t === 'z') n.shore++; else if (t === 'zg') n.scree++; else if (t === 'm') n.bamboo++; else if ((t === 't' || t === 'D') && WOOD.has(x + y * 65536)) n.wood++; }
    return n; };
  G.islandStands = name => { if (!EXTRA && !evening) evenCamps(); return STANDS[name] || []; };   // a camp's bamboo stands (tests)
  /* THE ISLETS the game map does not have (challenges.js, ISLETS; Tom, 2026-12-11: the journey's sandbank east of Mana): sand, a strip
     of wet sand round it, then the lagoon, over the deep water the map has there */
  const ISLETS = Object.values((window.SURVIVOR_PLAYS && window.SURVIVOR_PLAYS.ISLETS) || {});
  const islet = (gx, gy) => { for (const I of ISLETS) { const d = Math.hypot((gx - I.x) / I.rx, (gy - I.y) / I.ry); if (d < 1) return 's'; if (d < 1.12) return 'w'; if (d < 1.45) return 'L'; } return null; };
  function ground(gx, gy) {
    if (!piersLaid) layPiers();
    if (PIER.size && PIER.has(gx + gy * 65536)) return 'p';      // a pier stands over the water
    if (ISLETS.length) { const i = islet(gx, gy); if (i) return i; }
    if (!EXTRA && !evening) evenCamps();
    /* (a trail tile stays a trail whatever the evening-out of the camps puts on it: a second guard beside the one where trails are laid) */
    const onTrail = !evening && TRAILS.size > 0 && TRAILS.has(gx + gy * 65536);
    if (EXTRA && !evening) { const ex = EXTRA.get(gx + gy * 65536); if (ex && !(onTrail && ex !== 'p')) return ex; }
    const g = ground0(gx, gy), m0 = MARK.size ? MARK.get(gx + gy * 65536) : null, m = (onTrail && m0 === 'm') ? 'p' : m0;   // a grove on a trail: the trail
    const q = TS && G.tribalTileAt(gx, gy); if (q && !'WKLRwe'.includes(g)) return q;   // the Tribal Council set (tribal_set.js), on land only
    const qa = G.auctionTileAt && G.auctionTileAt(gx, gy); if (qa && !'WKLRwe'.includes(g)) return qa;   // the auction set at the oval (auction_set.js)
    if (SET && !m && (g === 'r' || g === 'V' || g === 'P' || g === 'Ns') && onStage(gx, gy)) return 's';   // the marooning's stage is swept clear
    return (m && !'WKLR'.includes(g)) ? m : g;
  }
  /* THE STAGE ON THE OPENING BEACHES (Tom, 2026-12-04, from his own run: "the opening beach is cluttered": a rock in the
     host's walk-in path, a tree in front of his spot, a rock on his left; "check the Yadua beach for the same problem").
     Where the host stands to greet the tribes, and the strip of sand he walks in along, the loose rocks, pandanus and palms
     that chance sprinkles on a beach are left out, the way a crew clears a beach before the cameras roll. Only those three
     are taken: grass and its plants stay, so the beach keeps its edges. Each stage: the host's spot [x, y], which way the sea
     lies [vx, vy] (he walks in across it, from either side), how wide round him, and how far the walk-in runs. The spots are
     where crew.js stands him for each beach (startOpening); opening_stage_test.py fails if a beach moves and this does not. */
  const STAGES = [[1717, 2352, 0.164, 0.986, 8, 31], [5832, 3370, -0.021, 1, 8, 31]];   // the walk-in runs 31 (Tom, 2026-12-07: "from far enough out of frame ... a nice straight path"; it was 17)   // Monuriki's sand point; Yadua's sand triangle
  G.SURVIVOR_STAGES = STAGES;
  function onStage(gx, gy) {
    for (const [sx, sy, vx, vy, r, run] of STAGES) {
      const dx = gx - sx, dy = gy - sy; if (Math.abs(dx) > run + 2 || Math.abs(dy) > run + 2) continue;
      if (dx * dx + dy * dy <= r * r) return true;                                  // round where he stands
      const along = dx * vx + dy * vy, across = -dx * vy + dy * vx;                 // toward the sea; along the beach
      if (Math.abs(across) <= run && along >= -2.5 && along <= 3.5) return true;    // the strip he walks in along
      if (Math.abs(vy) >= Math.abs(vx) ? Math.abs(dy) <= 1 && Math.abs(dx) <= run : Math.abs(dx) <= 1 && Math.abs(dy) <= run) return true;   // and the straight row or column he walks in on (crew.js, startOpening), a step either side
    }
    return false;
  }
  /* THE REAL SET: what stands on a tile of country. The chart says what really grows in each square (set_cover.json,
     read off satellite pictures), so nothing is sprinkled by chance over the whole island any more (Tom, 2026-12-01:
     "use the topography and the zoning of the types of plants"). Trees stand where the picture shows trees, and
     open grass is open. The only dice left decide WHICH tile inside a wood holds a trunk.
       j forest: dry forest and thicket. Thin at its edge, close inside, always with a way through on foot.
       c scrub: bushes and a few casuarinas with grass between.     d green grass.     o dry grass (talasiga): reeds.
       h bare rock: worn ground and boulders.                  . open lowland: grass.
     Along the back of a beach the trees are coconut palms and pandanus (the coastal strand). */
  const woody = (cx, cy) => { const c = sq(cx, cy); return c === 'j' ? 1 : c === 'c' ? 0.4 : 0; };
  function setPlant(gx, gy, land, h) {
    const b = biome(gx, gy), strand = land < 0.9 && landAmount(gx, gy) < 0.97;      // truly near the sea, not a dip in the dice
    if (b !== 'h' && growHere(gx, gy)) return grownPlant(gx, gy, b, strand, h);    // the resource pass (above)
    if (b === 'j') {
      const cx = Math.floor(gx / K), cy = Math.floor(gy / K);
      const deep = (woody(cx - 2, cy) + woody(cx + 2, cy) + woody(cx, cy - 2) + woody(cx, cy + 2)) / 4;      // 0 at the wood's edge, 1 well inside
      const tree = 0.18 + 0.12 * deep;
      if (h < tree) return strand ? (h < tree * 0.7 ? 'Pg' : 'Vg') : (h < tree * 0.8 ? 't' : 'Tb');     // a fifth of the canopy drops its leaves in the dry months
      if (h < tree + 0.03) return 'Tv';                                             // vao under the trees (no tree ferns: those belong to wet forest)
      if (h < tree + 0.055) return deep < 0.6 ? 'Tl' : 'b';                         // leucaena thicket along the wood's edge
      return 'g';
    }
    if (b === 'c') return h < 0.045 ? (strand ? 'Pg' : 'N') : h < 0.13 ? 'Tl' : h < 0.2 ? 'G' : 'g';      // the tree of burnt, broken country is the casuarina (SET_RESEARCH.md, 16)
    if (b === 'o') return 'G';
    if (b === 'h') return h < 0.2 ? 'rk' : h < 0.26 ? 'Gr' : 'p';
    return 'g';
  }
  /* THE COAST OF THE REAL SET (Tom, 2026-12-11: "stylize this a little bit, reduce it to about what it was before, but respecting the shape.
     Using creative liberty"; "Four to seven is the one to build"). The band of shallow water is as narrow as it was, but HOW wide follows the
     real reef: REEF.min tiles from the first tile of water to deep water where the real reef is a thin fringe, REEF.max where it is widest.
     Where the real shore has a lagoon inside its reef (Mana's South Beach) the band is reef, a pocket of deep water, reef. The widths are
     data (set_reef.js, made from the base truth set_reef.json by tools/survivor_set/coast/build_reef.py; the dials are set_coast.json).
     The LAND is not touched by any of this: a tile that was dry is dry, a tile that was wet is wet. Only what kind of water changes.
     It also ends the stray lagoon and coral out in open sea (the old rule's randomness alone could lift open water over its line). */
  const REEF = (SET && window.SURVIVOR_REEF) || null;
  function reefAt(gx, gy) {                        // how wide the band is here, 0 to 1, and whether a lagoon lies inside it
    for (const I of REEF.isles) { const cx = Math.floor((gx - I.x0) / REEF.cell), cy = Math.floor((gy - I.y0) / REEF.cell); if (cx < 0 || cy < 0 || cx >= I.w || cy >= I.h) continue;
      const c = I.rows[cy].charCodeAt(cx); return c >= 97 ? { f: (c - 97) / 9, lag: true } : { f: (c - 48) / 9, lag: false }; }
    return null; }
  const dryAt = new Map(), nearSq = new Map();
  function dry(gx, gy) { const k = gx + gy * 65536; let v = dryAt.get(k); if (v === undefined) { if (dryAt.size > 600000) dryAt.clear(); v = shoreValue(gx, gy) >= 0.5; dryAt.set(k, v); } return v; }
  function landNear(gx, gy) {                      // is any land square of the chart within four squares: open sea is turned away at once
    const cx = Math.floor(gx / K), cy = Math.floor(gy / K), k = cx + cy * 4096; let v = nearSq.get(k);
    if (v === undefined) { v = false; for (let j = -4; j <= 4 && !v; j++) for (let i = -4; i <= 4; i++) if (LAND.includes(sq(cx + i, cy + j))) { v = true; break; } nearSq.set(k, v); }
    return v; }
  const REACH = REEF ? Math.ceil(REEF.max + REEF.sway + 1) : 0;
  function shoreDist(gx, gy) {                     // tiles to the nearest dry tile (as the crow flies), or a big number when none is within reach
    let best = 1e9; for (let dy = -REACH; dy <= REACH; dy++) for (let dx = -REACH; dx <= REACH; dx++) { const q = dx * dx + dy * dy; if (q < best && dry(gx + dx, gy + dy)) best = q; }
    return Math.sqrt(best); }
  function sea(gx, gy) {                           // a tile of water that is not wet sand: reef flat, coral, breakers, or deep
    if (!landNear(gx, gy)) return 'W';
    const r = reefAt(gx, gy), f = r ? r.f : 0, d = shoreDist(gx, gy);
    const wide = REEF.min + (REEF.max - REEF.min) * f + (noise(gx / 9, gy / 9, 31) - 0.5) * 2 * REEF.sway;
    if (d > wide) return 'W';
    if (r && r.lag && d > REEF.lagoonFrom && d <= wide - REEF.lagoonRim) return 'W';        // the lagoon: deep water inside the reef
    if (d > wide - 1.2) return noise(gx / 4, gy / 4, 14) > 0.42 ? 'K' : 'L';                // breakers along the outer edge
    return (d > 2 && noise(gx / 4, gy / 4, 13) > 0.7) ? 'R' : 'L';                          // the reef flat, with coral in patches (never against the wet sand)
  }
  const g0At = new Map();
  function ground0(gx, gy) { const k = gx + gy * 65536; let v = g0At.get(k); if (v === undefined) { if (g0At.size > 500000) g0At.clear(); v = cleared(gx, gy, ground0raw(gx, gy)); g0At.set(k, v); } return v; }
  /* CLEARED GROUND (Tom, 2026-12-13, 20:43: "the challenge field area got covered when we redid the topography ... recut out that area"). The
     sets listed in set_handmade.json "clearings" (the chart's SET.clearings): inside the zone's outline, at least `edge` tiles in, every plant
     is taken off and the ground is `to` (mown grass, or bare built ground). Water, sand, rock and paths are left as they are. */
  /* the smallest rectangle, at any angle, round a traced outline (a built pad is a rectangle; its traced outline may be rough) */
  function boxAround(pts) { let best = null;
    for (let a = 0; a < 90; a += 0.5) { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      pts.forEach(([x, y]) => { const u = x * c + y * s, v = -x * s + y * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
      const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = { A, c, s, u0, u1, v0, v1 }; }
    const { c, s, u0, u1, v0, v1 } = best, back = (u, v) => [u * c - v * s, u * s + v * c];
    return [back(u0, v0), back(u1, v0), back(u1, v1), back(u0, v1)]; }
  const PLANTS = new Set(['t', 'T', 'Tb', 'Tl', 'Tv', 'b', 'N', 'Ns', 'G', 'Gr', 'V', 'Vg', 'P', 'Pg', 'A', 'm', '#', 'y', 'q', 'rk']);
  let CLR = null;
  function cleared(gx, gy, t) {
    if (!PLANTS.has(t) && t !== 'g') return t;
    if (!CLR) CLR = ((SET && SET.clearings) || []).map(c => { const z = ((SET && SET.bounds) || []).find(q => q.name === c.name); if (!z) return null; const line = c.rect ? boxAround(z.line) : z.line, xs = line.map(p => p[0]), ys = line.map(p => p[1]); return Object.assign({ line, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }, c); }).filter(Boolean);
    const x = gx + 0.5, y = gy + 0.5;
    for (const c of CLR) { if (x < c.x0 || x > c.x1 || y < c.y0 || y > c.y1 || !inside(c.line, x, y)) continue;
      if (c.edge > 0) { let d = Infinity; for (let i = 0, j = c.line.length - 1; i < c.line.length; j = i++) { const a = c.line[j], b = c.line[i], ex = b[0] - a[0], ey = b[1] - a[1], L2 = ex * ex + ey * ey || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / L2)); d = Math.min(d, Math.hypot(x - a[0] - u * ex, y - a[1] - u * ey)); } if (d < c.edge) return t; }
      if (c.keep > 0 && t !== 'g' && hash(gx, gy, 77) < c.keep) return t;   // a few left standing, scattered (keep)
      return c.to; }
    return t; }   // (the same every time: kept, since working out the camps asks again and again)
  function ground0raw(gx, gy) {
    const land = shoreValue(gx, gy);
    if (REEF && land < 0.36) return sea(gx, gy);
    if (land < 0.13) return 'W';
    if (land < 0.17) return (noise(gx / 4, gy / 4, 14) > 0.42 && (!SET || landAmount(gx, gy) > 0.02)) ? 'K' : 'W';       // breakers along the outer edge of the reef (on the real set, only near land: most of that world is open sea)
    if (land < 0.36) return noise(gx / 4, gy / 4, 13) > 0.7 ? 'R' : 'L';        // the lagoon, with reef in patches
    const delta = amount(gx, gy, 'w');                                           // a river's delta: mangroves crowd the shore
    if (land >= 0.43 && land < 0.57 && (noise(gx / 16, gy / 16, 15) > 0.64 || (delta > 0.2 && hash(gx, gy, 16) < 0.75))) return 'D';
    if (land < 0.50) return 'w';
    const h = hash(gx, gy, 9), track = trackDist(gx, gy), river = riverDist(gx, gy);
    /* a river: deep down the middle, shallows at the banks. A track crosses it dry; here and there a bar of wet
       sand lets you over. It runs right out through the beach to the sea. */
    if (river < 2.7 && track >= 1.5) return noise(gx / 7, gy / 7, 41) > 0.8 ? 'e' : (river < 1.2 ? 'L' : 'w');
    if (land < 0.54) return 'e';
    if (land < 0.80) {                            // the beach: a wide strip of sand, palms, a few rocks
      if (track < 1.5 && river < 2.7) return 'p';
      if (noise(gx / 5, gy / 5, 7) > 0.8 && h < 0.5) return 'r';
      return h > 0.965 ? 'P' : h > 0.953 ? 'V' : 's';                           // coconut palms and pandanus
    }
    const cx = Math.floor(gx / K), cy = Math.floor(gy / K), here = sq(cx, cy);
    if (here === 'x') { const ox = gx - cx * K - (K >> 1), oy = gy - cy * K - (K >> 1), d = Math.hypot(ox, oy); if (!ox && !oy) return 'X'; if (d < 6) return (d > 4.4 && d < 5.4 && h < 0.6) ? 'r' : 'p'; }
    if (amount(gx, gy, 'v') > 0.42) {             // a village: huts in rows on worn ground
      const lx = ((gx % 7) + 7) % 7, ly = ((gy % 6) + 6) % 6;
      if (lx >= 1 && lx <= 3 && ly >= 1 && ly <= 2 && hash(Math.floor(gx / 7), Math.floor(gy / 6), 31) < 0.8) {    // a house: 3 tiles by 2, and only where all six fit
        const hx = gx - (lx - 1), hy = gy - (ly - 1); let room = true;
        for (let j = 0; j < 2 && room; j++) for (let i = 0; i < 3; i++) if (trackDist(hx + i, hy + j) <= 2.5 || riverDist(hx + i, hy + j) < 3.5 || amount(hx + i, hy + j, 'v') <= 0.42 || sq(Math.floor((hx + i) / K), Math.floor((hy + j) / K)) === 'x') { room = false; break; }
        if (room) return 'Hb' + ((ly - 1) * 3 + (lx - 1));
      }
      if (track < 1.5 || ly === 3 || ly === 4 || (lx === 5 && hash(Math.floor(gx / 7), Math.floor(gy / 12), 36) < 0.5)) return 'p';   // lanes in front of the houses, and a few between them
      return h < 0.04 ? 'b' : (h < 0.07 ? 't' : 'g');                              // grass and a little shade between the rows
    }
    if (track < 1.5) return 'p';
    if (river < 3.7 && h < 0.45) return 'q';                                        // reeds along the bank
    const lake = amount(gx, gy, 'l') + (noise(gx / 6, gy / 6, 42) - 0.5) * 0.3;     // the lake in the hills
    if (lake > 0.5) return lake > 0.66 ? 'L' : 'w';
    if (lake > 0.42) return h < 0.5 ? 'q' : 'g';
    if (amount(gx, gy, 'a') > 0.5) return h < 0.035 ? 'V' : (h < 0.05 ? 'r' : 's');  // dunes: bare sand, pandanus, a few rocks
    if (delta > 0.5) { const pond = noise(gx / 5, gy / 5, 3); return (pond > 0.7 && track > 3) ? 'w' : (pond > 0.62 && track > 3 && h < 0.6) ? 'D' : (h < 0.05 ? 'b' : 'q'); }   // the delta: marsh, ponds, mangroves at their edges
    if (amount(gx, gy, 'f') > 0.5) return h < 0.03 ? 'b' : 'y';
    const thick = noise(gx / 8, gy / 8, 4) + (noise(gx / 3, gy / 3, 5) - 0.5) * 0.2, clump = noise(gx / 10, gy / 10, 6);
    if (SET) return setPlant(gx, gy, land, h);
    const hp = h;
    switch (biome(gx, gy)) {
      case 'd':                                   // the dry west (talasiga, "sunburnt land"): open grass, wide stands of reed, casuarinas alone and in groves
        if (track > 3 && noise(gx / 6, gy / 6, 32) > 0.8 && hp < 0.3) return 'N';
        if (hp < 0.018) return 'N';
        if (hp < 0.03) return 'b';
        return (noise(gx / 9, gy / 9, 31) + (noise(gx / 3, gy / 3, 35) - 0.5) * 0.25 > 0.55 && h < 0.8) ? 'G' : 'g';
      case 'h': {                                 // the highlands: ridges of bare rock with ways through, forest in the folds, tree ferns
        const ridge = Math.abs(noise(gx / 13, gy / 13, 33) - 0.5);
        if (track > 3 && ridge < 0.036 && noise(gx / 5, gy / 5, 34) < 0.68) return 'C';
        if (track > 3 && thick > 0.7) return '#';
        if (hp < 0.07) return 't';
        if (hp < 0.12) return 'A';
        if (hp < 0.14) return 'b';
        if (hp < 0.4 && clump > 0.76) return 'm';
        return 'g';
      }
      case 'j':                                   // the wet east: rainforest. Thick jungle in great masses, glades between, bamboo and tree ferns
        if (track > 3 && thick > 0.57) return '#';
        if (hp < 0.09) return 't';
        if (hp < 0.135) return 'A';
        if (hp < 0.165) return 'b';
        if (hp < 0.5 && clump > 0.7) return 'm';
        return 'g';
      default:                                    // the open lowland round the coast
        if (track > 3 && thick > 0.68) return '#';
        if (hp < 0.06) return 't';
        if (hp < 0.10) return 'b';
        if (hp < 0.118) return 'A';
        if (hp < 0.4 && clump > 0.78) return 'm';
        return 'g';
    }
  }

  /* ---------------- rooms cut from the island ---------------- */
  const idOf = (cx, cy) => 'w' + cx + '_' + cy;
  const RANK = { W: 0, K: 0, L: 0.5, R: 0.5, w: 1, e: 2, s: 3, '#': 3.5 };          // which ground cuts into which on a slant: sea into shore, shore into grass, thick jungle into open grass
  const rank = t => (RANK[t] == null ? 4 : RANK[t]);
  const SANDY = new Set(['s', 'r', 'P', 'V', 'Y', 'Ns', 'z']), sandy = t => (SANDY.has(t) ? 's' : t), same = t => t;
  const TRAIL_SLANT = null;      // every trail
  /* work out one room of the island. It is not put in the game here, so the crew view can use it for its map too. */
  function make(cx, cy) {
    const x0 = cx * CS - MG, y0 = cy * CS - MG, raw = [];
    for (let y = -1; y <= RS; y++) { const row = []; for (let x = -1; x <= RS; x++) row.push(ground(x0 + x, y0 + y)); raw.push(row); }
    const at = (x, y) => raw[y + 1][x + 1], m = [];
    for (let y = 0; y < RS; y++) { const row = []; for (let x = 0; x < RS; x++) row.push(at(x, y)); m.push(row); }
    /* a square of plain ground with path on three sides (a notch where any path turns or forks, the bare rock ground's too) is path: Tom,
       2026-12-12, "I'm seeing some on Monuriki" (joinPaths does the trails and well paths when the camps are worked out; this catches the rest) */
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) { const a = at(x, y); if (a !== 'g' && a !== 'G' && a !== 'Gr' && a !== 's') continue;
      if ((at(x + 1, y) === 'p') + (at(x - 1, y) === 'p') + (at(x, y + 1) === 'p') + (at(x, y - 1) === 'p') >= 3 && !(WELLS_AT().has((x0 + x) + (y0 + y) * 65536))) m[y][x] = 'p'; }
    /* the shore, and the edge of the thick jungle, run on a slant wherever they turn a corner; a level shore gets a line of foam */
    for (let y = 0; y < RS; y++) for (let x = 0; x < RS; x++) {
      const a = at(x, y);
      /* (A pier over the water slants too: Tom, 2026-12-12, "the angled tiles were not applied to the northeast pier. or any of the piers".
         The water half stays water: you cannot step onto it.) */
      /* A TRAIL'S WIDTH, AND ITS SLANTS (Tom, 2026-12-12). First tried: cutting the trail's own corner tiles on the slant. His verdict: "The
         trails are getting too narrow ... we need to have like a standard distance ... a minimum standard distance and maybe a maximum. And
         then all the roads can be built like that and then use cuts wherever necessary", "without messing up trees. and bushes and other things
         like that." So the rule is turned round. A trail is laid TWO TILES WIDE and no trail tile is ever trimmed: that is the minimum, everywhere.
         Where it runs on a slant, the plain grass tile sitting in each inside corner of the staircase (trail on two sides that meet) has that
         corner given to the trail. The edge becomes a straight slant and the trail a little wider there (three tiles at most), never thinner.
         Only plain grass is filled: a tree, a bush or a rock in that corner is left alone, and the step stays. A filled tile is still grass to
         walk on. TRAIL_SLANT: null = every trail; or a list of boxes to try it in. */
      if ((a === 'g' || a === 'G' || a === 's' || (PIER.size && (a === 'W' || a === 'L' || a === 'w' || a === 'K' || a === 'R'))) && (!TRAIL_SLANT || TRAIL_SLANT.some(q => x0 + x >= q[0] && y0 + y >= q[1] && x0 + x <= q[2] && y0 + y <= q[3]))) {
        const n = at(x, y - 1), s = at(x, y + 1), w = at(x - 1, y), e = at(x + 1, y);
        const c = [['ne', n, e, s, w], ['nw', n, w, s, e], ['se', s, e, n, w], ['sw', s, w, n, e]].find(q => q[1] === 'p' && q[2] === 'p' && q[3] !== 'p' && q[4] !== 'p');
        if (c) { I.half(m, x, y, 'p', c[0]); continue; } }
      if (!'LwesgqyRG'.includes(a)) continue;
      const S = growHere(x0 + x, y0 + y) ? sandy : same;   // the resource pass: a palm, pine or rock standing on sand is sand to the slant beside it
      const n = S(at(x, y - 1)), s = S(at(x, y + 1)), w = S(at(x - 1, y)), e = S(at(x + 1, y)), ra = rank(a);
      const cut = a === 'R' ? null : [['ne', n, e, s, w], ['nw', n, w, s, e], ['se', s, e, n, w], ['sw', s, w, n, e]].find(q => q[1] === q[2] && 'WLwes#'.includes(q[1]) && rank(q[1]) < ra && q[3] !== q[1] && q[4] !== q[1]);
      if (cut) I.half(m, x, y, cut[1], cut[0]);
      else if (a === 'w') { const side = n === 'e' ? 'v' : s === 'e' ? 'vs' : w === 'e' ? 'vw' : e === 'e' ? 've' : null; if (side) m[y][x] = side; }   // foam where the shallows meet the wet sand
    }
    return { id: idOf(cx, cy), w: RS, h: RS, t: m, name: SET ? SET.name : 'THE ISLAND', music: 'island', world: { cx, cy, x0, y0 } };
  }
  function build(cx, cy) {
    const room = make(cx, cy), id = room.id, x0 = room.world.x0, y0 = room.world.y0;
    G.maps[id] = room;
    G.WARPS[id] = [];
    /* what lies on the ground here, and the backpack if it was set down here */
    const f = G.S && G.S.flags;
    if (f) {
      (f.ground || []).forEach(g => { if (g.map === 'world') put(room, g.x, g.y, g.item); });
      if (f.packAt && f.packAt.map === 'world') put(room, f.packAt.x, f.packAt.y, 'pack');
      if (f.matAt && f.matAt.map === 'world') put(room, f.matAt.x, f.matAt.y, 'mat');
    }
    I.things().forEach(c => { const t = c.map === 'world' ? I.lays(c) : null; if (t) put(room, c.x, c.y, t); });   // what the crew has placed out here
    if (I.dress) I.dress(room);                                 // palms that have died (data.js)
    return room;
  }
  function put(room, gx, gy, item) { const x = gx - room.world.x0, y = gy - room.world.y0; if (x >= 0 && y >= 0 && x < RS && y < RS) I.lay(room.id, x, y, item); }
  function ensure(cx, cy) {
    const id = idOf(cx, cy);
    if (!G.maps[id]) {
      build(cx, cy);
      const loaded = Object.keys(G.maps).filter(k => G.maps[k].world && k !== id && k !== G.mapId && k !== entry().id);
      if (loaded.length > 10) loaded.slice(0, loaded.length - 10).forEach(k => { delete G.maps[k]; delete G.WARPS[k]; });   // forget rooms far behind
    }
    return G.maps[id];
  }
  /* the room and the tile in it for a place on the island */
  function roomFor(gx, gy) { const cx = Math.floor(gx / CS), cy = Math.floor(gy / CS); return { cx, cy, id: idOf(cx, cy), x: gx - (cx * CS - MG), y: gy - (cy * CS - MG) }; }
  const entry = () => roomFor(GATE.x - 1, GATE.y);

  /* places on the island are remembered in whole-island tiles (see data.js, G.ISLAND) */
  const whereWas = I.where, roomsWas = I.rooms;
  I.where = (map, x, y) => { const r = G.maps[map]; return (r && r.world) ? { map: 'world', x: r.world.x0 + x, y: r.world.y0 + y } : whereWas(map, x, y); };
  I.rooms = p => {
    if (p.map !== 'world') return roomsWas(p);
    return Object.keys(G.maps).map(k => G.maps[k]).filter(r => r.world && p.x >= r.world.x0 && p.y >= r.world.y0 && p.x < r.world.x0 + RS && p.y < r.world.y0 + RS).map(r => [r.id, p.x - r.world.x0, p.y - r.world.y0]);
  };
  I.sync = function () {                          // a new or loaded game: build the rooms needed right now
    fitBoat();
    if (!GATE) GATE = findGate();
    const e = entry(); ensure(e.cx, e.cy);
    const m = /^w(-?\d+)_(-?\d+)$/.exec((G.S && G.S.map) || '');
    if (m) {
      const at = G.S.flags && G.S.flags.worldAt;                  // the saved place in whole-island tiles: right whatever size the rooms are
      if (at) { const r = roomFor(at.x, at.y); ensure(r.cx, r.cy); G.S.map = r.id; G.S.x = r.x; G.S.y = r.y; } else ensure(+m[1], +m[2]);
    }
    zone = null;
  };

  /* after every step out there: if the hero has left the middle block of this room, carry on in the next room,
     at the same spot. The screen does not change, so nobody sees it happen. */
  let zone = null;
  const ZONE = { h: 'THE HIGHLANDS', j: 'THE RAINFOREST', d: 'THE SUNBURNT LAND' };       // talasiga, the dry grassland of the west, means sunburnt land
  function zoneOf(gx, gy) {
    if (SET) {                                    // the real set: the zone a square is in, else the island, else the sea
      const row = SET.zoneRows[Math.floor(gy / K)], z = row && SET.names[row[Math.floor(gx / K)]]; if (z) return z;
      const isle = SET.isles.find(i => gx >= i.box[0] - 60 && gy >= i.box[1] - 60 && gx <= i.box[2] + 60 && gy <= i.box[3] + 60);
      return isle ? isle.name : 'THE OPEN SEA';
    }
    const cx = Math.floor(gx / K), cy = Math.floor(gy / K), mid = CHART.findIndex(r => r.includes('x'));
    if (mid >= 0 && Math.hypot(cx - CHART[mid].indexOf('x'), cy - mid) < 4) return 'THE HEART OF THE ISLAND';
    const c = sq(cx, cy); if (c === 'w') return 'THE MANGROVES'; if (c === 'a') return 'THE DUNES'; if (c === 'l') return 'THE LAKE';
    const b = biomeSq(cx, cy); if (ZONE[b]) return ZONE[b];
    const dx = cx - CW / 2, dy = (cy - CH / 2) * 1.2;                               // the coast, by its side of the island
    return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'WEST BAY' : 'THE EAST COAST') : (dy < 0 ? 'THE SUN COAST' : 'THE CORAL COAST');
  }
  let zoneNext = null, zoneFor = 0;                // a new name must hold for a few steps, so walking a border does not flicker
  I.step = function () {
    fitBoat();
    const r = G.map && G.map.world; if (!r) { zone = null; F().worldAt = null; return; }
    const P = G.player, gx = r.x0 + P.tx, gy = r.y0 + P.ty, to = roomFor(gx, gy);
    F().worldAt = { x: gx, y: gy };
    if (to.cx !== r.cx || to.cy !== r.cy) {
      ensure(to.cx, to.cy);
      const run = G.run, dx = to.x - P.tx, dy = to.y - P.ty;
      G.loadMap(to.id, to.x, to.y, P.dir);
      if (run) { run.tx += dx; run.ty += dy; G.run = run; }     // a run to a tapped spot carries on
    }
    let z = zoneOf(gx, gy);
    if (zone !== null && z !== zone) { if (z === zoneNext) zoneFor++; else { zoneNext = z; zoneFor = 1; } if (zoneFor < 5) z = zone; } else { zoneNext = null; zoneFor = 0; }
    if (z !== zone) { if (zone !== null || !F().seenIsland) { G.toast(z); } zone = z; if (!F().seenIsland) { F().seenIsland = true; G.unlock('island'); } }
  };
  G.islandPlace = function () {                   // where the hero is, in whole-island tiles
    const r = G.map && G.map.world, P = G.player;
    return r ? { x: r.x0 + P.tx, y: r.y0 + P.ty, out: true } : { x: GATE.x, y: GATE.y, out: false };
  };
  G.islandScale = { K, CS, MG, across: CW * K, down: CH * K };
  G.islandRoomAt = (gx, gy) => { const r = roomFor(gx, gy); ensure(r.cx, r.cy); return r; };   // the room and tile for a place (tools and tests)
  G.islandZone = zoneOf;                           // the name of the place at a tile (tools and tests)
  G.islandEntry = () => { if (!GATE) GATE = findGate(); const e = entry(); return { map: e.id, x: e.x, y: e.y, at: { x: GATE.x - 1, y: GATE.y } }; };   // where a game on the real set begins
  const beachMemo = {};                                              // (found once a name: the host page asks at every thought of every computer player, and the search walks the shore)
  G.islandBeach = name => { if (name in beachMemo) return beachMemo[name]; const b = SET && SET.boat.find(q => q.name === name); return (beachMemo[name] = b ? beachNear(b) : null); };   // the sand of a named beach on the real set (where a tribe's camp is)
  G.islandGround = ground;                         // any one tile, by its place on the whole island (tools and tests)
  G.islandMake = make;                             // one room of the island, by block number, for the crew's map
  G.islandChart = CHART;
  I.put = function (to) { if (F().boat) { F().boat = false; fitBoat(); } const r = roomFor(to.x, to.y); ensure(r.cx, r.cy); G.loadMap(r.id, r.x, r.y, 'down'); zone = null; F().worldAt = { x: to.x, y: to.y }; };   // set him down at a place on the set, from inside a scene (cast.js: the boat cut)
  /* the host moves the player without the walk: out to the island's shore by the signpost, or back to camp */
  I.go = function (to, say) {
    if (G.state.scene !== 'world' || G.busy || !G.map) return;
    if (F().boat) { F().boat = false; fitBoat(); }              // moved by the host, or by the BOAT menu: he is set down on foot
    if (!to || typeof to !== 'object') { const e = entry(); ensure(e.cx, e.cy); G.loadMap(e.id, e.x, e.y, 'left'); zone = null; I.step(); }
    else { const r = roomFor(to.x, to.y); ensure(r.cx, r.cy); if (!G.SOLID.has(G.maps[r.id].t[r.y][r.x])) { G.loadMap(r.id, r.x, r.y, 'down'); zone = null; I.step(); } }
    G.audio.sfx('move'); if (say !== false) G.toast(say || 'THE HOST MOVES YOU');   // false: moved without a word (the host stepping in to the opening)
  };

  /* ---------------- the real set: the boat you ride ----------------
     Face the water from any shore or pier and press {A}: you are in the boat. Steer it like walking. Face land and
     press {A}: you step out. It is all done here, with no engine change:
       - what blocks the way is the story's own list (G.SOLID). In the boat the list is turned inside out: water is
         open, everything else is shut. Coral (R) still blocks, so a reef has to be steered round.
       - the boat is an add-on drawn round the hero (data.js), like the backpack.
       - it goes at a run. Faster would need a change in the engine's pace table (see DESIGN.md, "The boat").
     The MENU's BOAT is still there as the fast way. */
  const FOOT = G.SOLID; G.FOOT_SOLID = FOOT;        // what blocks someone on foot, whatever the hero is doing (the host page walks the cast by it)
  const SEA = new Set(['W', 'L', 'K', 'w', 'v', 'vs', 'vw', 've']);     // deep sea, lagoon, breakers, shallows, foam
  const wet = t => SEA.has(t) || (typeof t === 'string' && t.indexOf('~') > 0 && (q => SEA.has(q[0]) && SEA.has(q[1]))(t.split('~')));   // a tile cut corner to corner is water if both halves are
  const AFLOAT = { has: t => !wet(t), add: t => FOOT.add(t), delete: t => FOOT.delete(t), forEach: f => FOOT.forEach(f) };
  let pace = null;
  const setDown = (x, y) => { const P = G.player; P.tx = x; P.ty = y; P.mx = 0; P.my = 0; P.prog = 0; P.moving = false; G.run = null; };
  function fitBoat() {                             // make the rules match the save: in the boat, or on foot
    if (F().boat && (!SET || (G.map && !G.map.world))) F().boat = false;      // only ever out on the set
    const on = !!F().boat;
    if ((G.SOLID === AFLOAT) === on) return;
    G.SOLID = on ? AFLOAT : FOOT;
    if (on) { pace = G.PACE_UNITS[2]; G.PACE_UNITS[2] = G.PACE_UNITS[3]; } else if (pace) { G.PACE_UNITS[2] = pace; pace = null; }   // the boat goes at a run without holding {B}
    if (G.survivorWear) G.survivorWear();
  }
  G.boat = {
    aboard: () => !!F().boat,
    use(x, y, t) {                                 // what {A} does at the tile he faces
      if (!SET || !G.map || !G.map.world) return null;
      if (!F().boat) return wet(t) ? () => { F().boat = true; fitBoat(); setDown(x, y); G.audio.sfx('move'); G.toast('IN THE BOAT. FACE LAND AND PRESS ' + G.btn('A') + ' TO GET OUT'); I.step(); } : null;
      if (wet(t)) return null;
      if (FOOT.has(t)) return () => G.say(t === 'R' ? 'Coral. Steer round it.' : 'No place to land here. Try the sand or a pier.');
      return () => { F().boat = false; fitBoat(); setDown(x, y); G.audio.sfx('door'); zone = null; I.step(); G.autosave && G.autosave(); };
    }
  };

  /* the real set: the BOAT in the menu. Pick a beach and be set down on it: the fast way. */
  G.setBoat = async function () {
    if (!SET) return;
    const i = await G.ask(SET.boat.map(b => b.name), { ui: 'journal', rows: Math.min(SET.boat.length, 10) });
    if (i < 0) return;
    if (F().boat) { F().boat = false; fitBoat(); }               // out of the boat you were riding: the menu sets you down on foot
    const b = beachNear(SET.boat[i]); let at = b;
    const free = p => { const r = roomFor(p.x, p.y); ensure(r.cx, r.cy); return !G.SOLID.has(G.maps[r.id].t[r.y][r.x]); };
    for (let r = 0; r < 12 && !free(at); r++) for (let j = -r; j <= r && !free(at); j++) for (let k = -r; k <= r; k++) { const p = { x: b.x + k, y: b.y + j }; if (free(p)) { at = p; break; } }   // the sand right there may be a rock or a slant: the nearest clear tile
    I.go(at); G.toast(zoneOf(at.x, at.y));
  };

  /* ---------------- ISLAND MAP: the chart, and where you are on it ---------------- */
  let mapOn = false, chartPic = null;
  const ST = Math.max(1, Math.ceil(CW / 140), Math.ceil(CH / 114)), MW = Math.ceil(CW / ST), MH = Math.ceil(CH / ST);   // squares of the chart to one dot of the map
  const INK = { '~': C.SA, '.': C.MT, j: C.EM, d: C.BT, h: C.LV, u: C.SK, l: C.SK, r: C.PE, w: C.TL, v: C.WN, f: C.RO, a: C.CR, k: C.PE, x: C.IN };
  G.overlays.push(function drawIslandMap() {
    if (!mapOn) return;
    if (!chartPic) chartPic = G.SURVIVOR_VIEW.chartPic(MW, MH, ST, sq, INK);
    const at = G.islandPlace();
    G.SURVIVOR_VIEW.chart({ pic: chartPic, w: MW, h: MH, name: SET ? SET.name : 'THE ISLAND', mx: Math.floor(at.x / K / ST), my: Math.floor(at.y / K / ST), zone: zoneOf(at.x, at.y) });
  });
  /* the whole chart, a dot a square, for the player's own view of a boat trip (cast.js: "a bird's eye view of you and your group") */
  let seaPic = null;
  G.islandSeaPic = function () { if (!seaPic) { seaPic = G.SURVIVOR_VIEW.chartPic(CW, CH, 1, sq, INK); } return seaPic; };
  G.islandMap = async function () {
    mapOn = true; G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'b' || b === 'start') break; }
    mapOn = false; G.audio.sfx('select');
  };
})();
