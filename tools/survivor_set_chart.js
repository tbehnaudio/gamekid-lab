#!/usr/bin/env node
/* survivor_set_chart.js - draws stories/survivor/set_chart.js: the chart of THE REAL SET (the Mamanuca islands the
   show films on), at GAME scale. Reads stories/survivor/set_game.json: the game world that
   tools/survivor_set/build_game.py builds from the base truth and the scale file (set_scale.json). It holds no scale
   number of its own. One square of the chart is K tiles (set_scale.json, detail, chart_square_tiles).
     node tools/survivor_set_chart.js          write the chart
     node tools/survivor_set_chart.js --check  say whether the file is up to date */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'stories', 'survivor');
const W = JSON.parse(fs.readFileSync(path.join(DIR, 'set_game.json'), 'utf8'));
const K = W.scale.detail.chart_square_tiles;            // tiles to one square of the chart
const CW = Math.ceil(W.size[0] / K), CH = Math.ceil(W.size[1] / K);

const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const box = p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); return [x0, y0, x1, y1]; };
const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a / 2); };
const mid = (cx, cy) => [cx * K + K / 2, cy * K + K / 2];

/* 1. land and sea, and which island */
const isl = Object.keys(W.islands).map(k => ({ k, p: W.islands[k].shape, b: box(W.islands[k].shape) }));
const land = Array.from({ length: CH }, () => new Array(CW).fill(null));
isl.forEach(I => { for (let cy = Math.floor(I.b[1] / K); cy <= Math.ceil(I.b[3] / K); cy++) for (let cx = Math.floor(I.b[0] / K); cx <= Math.ceil(I.b[2] / K); cx++) { const [x, y] = mid(cx, cy); if (cy >= 0 && cx >= 0 && cy < CH && cx < CW && inside(I.p, x, y)) land[cy][cx] = I.k; } });
const deep = (cx, cy, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!(land[cy + j] && land[cy + j][cx + i])) return false; return true; };

/* 2. the country inside each island: what really grows there. Read from set_cover.json (base truth, made by
   tools/survivor_set/cover.py from satellite pictures) and the real slope of the ground (set_heights.json).
   Nothing here is invented: a square of forest on the chart is forest on the island. */
const COVER = JSON.parse(fs.readFileSync(path.join(DIR, 'set_cover.json'), 'utf8'));
const HEIGHTS = JSON.parse(fs.readFileSync(path.join(DIR, 'set_heights.json'), 'utf8'));
const openRows = rows => rows.map(r => r.replace(/(\D)(\d+)/g, (m, c, n) => c.repeat(+n)));
Object.values(COVER.islands).forEach(c => { c.rows = openRows(c.rows); });
/* the real place under a game tile: back through the island's frame (its game middle, its real middle, its size) */
const real = (k, x, y) => { const F = W.islands[k].frame; return [F.base_centre[0] + (x - F.game_centre[0]) / F.size, F.base_centre[1] + (y - F.game_centre[1]) / F.size]; };
const coverAt = (k, bx, by) => { const c = COVER.islands[k], i = Math.floor((bx - c.x0) / COVER.cell), j = Math.floor((by - c.y0) / COVER.cell); return (c.rows[j] && c.rows[j][i]) || '-'; };
const heightAt = (k, bx, by) => { const h = HEIGHTS.islands[k], i = Math.floor((bx - h.x0) / HEIGHTS.cell), j = Math.floor((by - h.y0) / HEIGHTS.cell); return (h.rows[j] && h.rows[j][i]) || 0; };
const slope = (k, bx, by) => { const d = HEIGHTS.cell; return Math.atan(Math.hypot(heightAt(k, bx + d, by) - heightAt(k, bx - d, by), heightAt(k, bx, by + d) - heightAt(k, bx, by - d)) / (2 * d)) * 180 / Math.PI; };
/* cover letter to chart letter:  forest j   scrub c   green grass d   dry grass o   rock h   sand a   built or unknown . */
const AS = { F: 'j', S: 'c', G: 'd', D: 'o', R: 'h', A: 'a', U: '.', '-': null };
const CRAG = 33;                                         // degrees: ground this steep, if it is not under trees, is a rock face
function country(k, cx, cy) {
  const n = {}; let best = null;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {            // nine looks inside the square; the commonest wins
    const [bx, by] = real(k, (cx + (i + 0.5) / 3) * K, (cy + (j + 0.5) / 3) * K), c = AS[coverAt(k, bx, by)];
    if (c) { n[c] = (n[c] || 0) + 1; if (!best || n[c] > n[best]) best = c; }
  }
  const [bx, by] = real(k, cx * K + K / 2, cy * K + K / 2);
  if (best !== 'j' && best !== 'a' && slope(k, bx, by) >= CRAG) return 'h';
  return best || '.';                                                   // the shoreline in the game runs a hair outside the picture's: open ground
}
/* 2b. SIMPLIFY (set_scale.json, cover): the picture is read dot by dot, which is truer than a game map wants. First
   every square takes the commonest cover near it; then any patch too small to matter is folded into its surroundings.
   Sand keeps its place (it is the shore). The numbers are OUR CALL and live in the scale file. */
const SIMPLE = W.scale.cover || { smooth_squares: 0, min_patch_squares: 0 };
let CTRY = land.map((row, cy) => row.map((k, cx) => k ? country(k, cx, cy) : null));
const RAW = CTRY.map(r => r.slice());
if (SIMPLE.smooth_squares > 0) {
  const r = SIMPLE.smooth_squares, next = CTRY.map(q => q.slice());
  for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) {
    const me = CTRY[cy][cx]; if (!me || me === 'a') continue;
    const n = {}; let best = me, top = 0;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j > r * r + 1) continue;
      const c = CTRY[cy + j] && CTRY[cy + j][cx + i]; if (!c || c === 'a' || land[cy + j][cx + i] !== land[cy][cx]) continue;
      n[c] = (n[c] || 0) + (i || j ? 1 : 1.5); if (n[c] > top) { top = n[c]; best = c; }
    }
    next[cy][cx] = best;
  }
  CTRY = next;
}
if (SIMPLE.min_patch_squares > 0) {
  for (let pass = 0; pass < 4; pass++) {
    const seen = CTRY.map(q => q.map(() => false)); let folded = 0;
    for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) {
      const me = CTRY[cy][cx]; if (!me || me === 'a' || seen[cy][cx]) continue;
      const patch = [[cx, cy]], round = {}; seen[cy][cx] = true;
      for (let q = 0; q < patch.length; q++) {
        const [x, y] = patch[q];
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c = CTRY[y + j] && CTRY[y + j][x + i]; if (!c) continue;
          if (c === me && land[y + j][x + i] === land[cy][cx]) { if (!seen[y + j][x + i]) { seen[y + j][x + i] = true; patch.push([x + i, y + j]); } }
          else if (c !== 'a') round[c] = (round[c] || 0) + 1;
        }
      }
      const to = Object.keys(round).sort((p, q) => round[q] - round[p])[0];
      if (patch.length < SIMPLE.min_patch_squares && to) { patch.forEach(([x, y]) => { CTRY[y][x] = to; }); folded++; }
    }
    if (!folded) break;
  }
}
/* 3. the zones: the smallest one a square sits in names it and sets its ground */
/* A zone gives a square its NAME. It does not repaint the ground (Tom, 2026-12-01: the blocked-out fills read as
   nonsense on the map, and a camp painted as one big block of lawn was the worst of them). The sets themselves are not
   drawn yet; until they are, the ground under them is the island's own. Two exceptions: the airstrip is bare ground,
   and the sandbank is land in the sea. */
const GROUND = {};
const PLAIN = { mana_airstrip: 'a', sandbank: 'a' };
const zs = W.zones.map(z => Object.assign({}, z, { b: box(z.shape), a: area(z.shape) })).sort((p, q) => p.a - q.a);
const CODE = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', names = {};
/* the name shown as you walk in: short enough for the screen (24 letters) */
const SHORT = { tavua_ne_camp: 'TAVUA: NORTH-EAST CAMP', tavua_ne_crew: 'TAVUA: CAMERA CAMP', tavua_ne_landing: 'TAVUA: NORTH-EAST PIER', tavua_se_camp: 'TAVUA: SOUTH-EAST CAMP', tavua_se_crew: 'TAVUA: CAMERA CAMP', tavua_se_landing: 'TAVUA: SOUTH-EAST PIER',
  tavua_s_camp: 'TAVUA: SOUTH CAMP', tavua_s_clearing: 'TAVUA: FOREST CLEARING', tavua_bush: 'TAVUA: THE BUSH', tavua_village: 'TAVUA: THE VILLAGE', monuriki_camp: 'MONURIKI: CAMP', monuriki_crew: 'MONURIKI: CAMERA CAMP', monuriki_landing: 'MONURIKI: LANDING',
  monuriki_point: 'MONURIKI: SAND POINT', monu_east: 'MONU: LONG BEACH', monu_sw_camp: 'MONU: SOUTH-WEST CAMP', monu_ne: 'MONU: NORTH-EAST BEACH', yanuya_west: 'YANUYA: EXILE BEACH', yadua: 'YADUA: THE EDGE', yadua_spit: 'YADUA: SAND TRIANGLE', sandbank: 'THE SANDBANK',
  mana_closed: 'MANA: THE CLOSED SIDE', mana_tribal_west: 'MANA: TRIBAL COUNCIL', mana_tribal: 'MANA: THE OVAL', mana_pad_a: 'MANA: CHALLENGE PAD A', mana_pad_b: 'MANA: TRIBAL COUNCIL EAST', mana_pad_c: 'MANA: CHALLENGE PAD C', mana_field: 'MANA: CHALLENGE FIELD',
  mana_hill: 'MANA: CROSS HILL', mana_beach: 'MANA: CHALLENGE BEACH', mana_reef: 'MANA: BUTTERFLY REEF', mana_north: 'MANA: NORTH POINT SET', mana_pier_n: 'MANA: NORTH PIER', mana_pier_se: 'MANA: CHALLENGE PIER', mana_base: 'MANA: BASE CAMP', mana_village: 'MANA: THE VILLAGE',
  mana_airstrip: 'MANA: THE AIRSTRIP', mana_beach_nw: 'MANA: NORTH BEACH SET', mana_sanctuary: 'MANA: THE SANCTUARY', mana_mountain: 'MANA: MOUNTAIN VIEW', mana_helipad: 'MANA: HELIPAD', mana_gate_1: 'MANA: THE GATE', mana_gate_2: 'MANA: THE GATE', mana_gate_3: 'MANA: THE GATE',
  malolo_ponderosa: 'MALOLO: PONDEROSA', malolo_jetty: 'MALOLO: PONDEROSA JETTY', malolo_closed: 'MALOLO: OFF LIMITS' };
W.zones.forEach((z, i) => { names[CODE[i]] = SHORT[z.id] || (z.island.toUpperCase() + ': ' + z.name.toUpperCase()).slice(0, 24); });
const codeOf = {}; W.zones.forEach((z, i) => { codeOf[z.id] = CODE[i]; });
const chart = [], zone = [];
for (let cy = 0; cy < CH; cy++) {
  let row = '', zr = '';
  for (let cx = 0; cx < CW; cx++) {
    const [x, y] = mid(cx, cy), k = land[cy][cx]; let c = k ? CTRY[cy][cx] : '~', zc = '-';
    for (const z of zs) {
      if (x < z.b[0] || y < z.b[1] || x > z.b[2] || y > z.b[3] || !inside(z.shape, x, y)) continue;
      zc = codeOf[z.id];
      const g = z.id in PLAIN ? PLAIN[z.id] : GROUND[z.kind];
      if (g && (k || z.id === 'sandbank')) c = g;                                  // the sandbank stands in the sea
      break;
    }
    row += c; zr += zc;
  }
  chart.push(row); zone.push(zr);
}
/* trails and piers are not squares of the chart: a square is several tiles wide, far too fat for a footpath. They go to the
   game as lines, and world.js lays them two and three tiles wide. */
const round = p => p.map(q => [Math.round(q[0]), Math.round(q[1])]);
const TRAILS = W.trails.map(t => round(t.points));
const far = sh => { let best = [sh[0], sh[1]], d = 0; for (let i = 0; i < sh.length; i++) for (let j = i + 1; j < sh.length; j++) { const q = Math.hypot(sh[i][0] - sh[j][0], sh[i][1] - sh[j][1]); if (q > d) { d = q; best = [sh[i], sh[j]]; } } return best; };
const PIERS = W.zones.filter(z => z.kind === 'landing' && z.tiles && z.on_land < 0.6).map(z => round(far(z.shape)));     // a pier is the long line of its landing zone
const rle = s => s.replace(/(.)\1*/g, (m, c) => c + m.length);
/* where the boat sets you down on each beach: a spot a little inland, and which way the sea is */
const BOAT = W.boat.map(b => ({ name: b.name, x: b.x, y: b.y, dx: b.dx, dy: b.dy }));          // from the hand-made layer (set_handmade.json)
/* things placed by hand (set_handmade.json, through set_game.json): each becomes a few marked tiles.
   r a rock   C a crag (a rock face you cannot cross)   p bare trodden ground */
const MARKS = [], mark = (x, y, c) => MARKS.push([Math.round(x), Math.round(y), c]);
(W.things || []).forEach(t => {
  const [x, y] = t.at;
  if (t.type === 'rocks') t.rocks.forEach(q => mark(q[0], q[1], 'r'));
  else if (t.type === 'cliff') { const ax = -t.faces[1], ay = t.faces[0]; for (let a = -t.size / 2; a <= t.size / 2; a += 0.5) for (let d = 0; d < 2; d++) mark(x + ax * a - t.faces[0] * d, y + ay * a - t.faces[1] * d, 'C'); }
  else if (t.type === 'ledge') { for (let j = -t.size; j <= t.size; j++) for (let i = -t.size; i <= t.size; i++) { const d = Math.hypot(i, j); if (d <= t.size - 1) mark(x + i, y + j, 'p'); else if (d <= t.size && (i + j * 3) % 4 === 0) mark(x + i, y + j, 'r'); } }
});
/* the HARD BOUNDS of every area (zone): its outline, as a closed line of tiles. The host's map draws them in red in Setup. */
/* what the game uses a place for, where that differs from what the picture shows there. The built pad by the east beach is where
   the newer "Survivor Tribal Council" pin sits (Tom, 2026-12-04: two Tribal sites, the host picks), so the game's second Tribal set stands on it. */
const USE = { mana_pad_b: 'tribal' };
/* A PIECE OF A CAMP (Tom, 2026-12-07, 21:59 call, asked whether the whole North-East Pier should count as the North-East camp's:
   "Yes, it should."). Such a zone keeps its own outline and name, and says whose camp it is part of (of): the game treats its
   ground as that camp's. */
const PART = { tavua_ne_landing: 'tavua_ne_camp' };
/* CLEARED GROUND (set_handmade.json clearings): a zone's plants taken off; world.js reads them by the zone's name */
const CLEAR = (W.clearings || []).filter(c => codeOf[c.zone]).map(c => ({ name: names[codeOf[c.zone]], to: c.to, edge: c.edge || 0, keep: c.keep || 0, rect: !!c.rect }));
const BOUNDS = W.zones.map(z => Object.assign({ name: names[codeOf[z.id]], kind: USE[z.id] || z.kind, line: round(z.shape) }, PART[z.id] ? { of: names[codeOf[PART[z.id]]] } : {}));
/* BAMBOO ROUND EVERY CAMP (Tom, 2026-12-01: "bamboo should be the primary construction element, meaning bamboo plants
   should be readily available around camp"). Five stands a camp, set back from its beach, each a clump of canes with
   gaps to walk through. OUR CALL: where they stand is made up; that the show's shelters are bamboo is not. */
const hsh = (x, y) => { let n = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const BAMBOO = [];
W.zones.filter(z => z.kind === 'camp').forEach(z => {
  const mx = (z.box[0] + z.box[2]) / 2, my = (z.box[1] + z.box[3]) / 2;
  const b = W.boat.filter(q => /CAMP/.test(q.name)).sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my))[0]; if (!b || Math.hypot(b.x - mx, b.y - my) > 400) return;      // the camp's own landing: the nearest one
  const n = Math.hypot(b.dx, b.dy) || 1, ix = -b.dx / n, iy = -b.dy / n, px = -iy, py = ix;         // inland, and along the shore
  [[16, -16], [16, 16], [30, 0], [34, -30], [34, 30]].forEach(([inl, side]) => {
    const cx = Math.round(b.x + ix * inl + px * side), cy = Math.round(b.y + iy * inl + py * side);
    if (!land[Math.floor(cy / K)] || !land[Math.floor(cy / K)][Math.floor(cx / K)]) return;
    BAMBOO.push([cx, cy]);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j * 1.2) <= 3.6 && hsh(cx + i, cy + j) > 0.42) mark(cx + i, cy + j, 'm');
  });
});
const ISLES = isl.map(I => ({ name: I.k.toUpperCase(), box: I.b.map(Math.round) }));
const out = `/* set_chart.js - STORY (Survivor). The chart of THE REAL SET: the Mamanuca islands the show films on, at GAME
   scale (not one tile to one metre: see set_scale.json). One square of this chart is ${K} tiles. The chart is
   ${CW} squares by ${CH}, so it is kept squeezed (a letter and how many times it repeats) and opened out when the page loads.
   It is the world the game plays on.
   DO NOT EDIT BY HAND: it is drawn by tools/survivor_set_chart.js from set_game.json (run tools/survivor_set/rebuild_game.sh). Shorelines of Mana, Tavua,
   Yadua, Monu and Malolo are from OpenStreetMap: (c) OpenStreetMap contributors.
     ~ sea   . open lowland   j forest   c scrub   d green grass   o dry grass   h bare rock   a bare ground (a built pad, the airstrip, sand)
   The country is REAL: read off satellite pictures and the height data (set_cover.json, set_heights.json).
     (trails and piers are lines, not squares: see trails and piers below)
   zones: the same squares, one letter for the zone a square is in (- for none); names says what each letter is. */
(function () {
  'use strict';
  const G = window.G;
  const open = rows => rows.map(r => r.replace(/(\\D)(\\d+)/g, (m, c, n) => c.repeat(+n)));
  const SET = {
    id: 'mamanuca', name: 'THE SET', k: ${K}, across: ${W.size[0]}, down: ${W.size[1]},
    names: ${JSON.stringify(names)},
    boat: ${JSON.stringify(BOAT)},
    isles: ${JSON.stringify(ISLES)},
    marks: ${JSON.stringify(MARKS)},
    trails: ${JSON.stringify(TRAILS)},
    piers: ${JSON.stringify(PIERS)},
    bamboo: ${JSON.stringify(BAMBOO)},
    bounds: ${JSON.stringify(BOUNDS)},
    clearings: ${JSON.stringify(CLEAR)},
    chart: () => open(CHART), zones: () => open(ZONES)
  };
  const CHART = ${JSON.stringify(chart.map(rle))};
  const ZONES = ${JSON.stringify(zone.map(rle))};
  G.SET_CHART = SET;
  G.ISLAND_CHART = SET.chart(); G.ISLAND_SET = SET; SET.zoneRows = SET.zones();
})();
`;
const file = path.join(DIR, 'set_chart.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === out; console.log(same ? 'OK: set_chart.js is up to date.' : 'STALE: run node tools/survivor_set_chart.js'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, out);
const count = {}; chart.forEach(r => { for (const c of r) count[c] = (count[c] || 0) + 1; });
console.log('wrote set_chart.js:', CW, 'x', CH, 'squares,', Math.round(out.length / 1024), 'KB.', JSON.stringify(count));
