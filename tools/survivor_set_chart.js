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

/* 2. the country inside each island, in broad strokes from the satellite pictures (SET_RESEARCH.md) */
/* the real place under a square: back through the island's frame (its game middle, its real middle, its size) */
let FR = null;
const lon = cx => W.base_origin[0] + (FR.base_centre[0] + (cx * K + K / 2 - FR.game_centre[0]) / FR.size) / 106100, lat = cy => W.base_origin[1] - (FR.base_centre[1] + (cy * K + K / 2 - FR.game_centre[1]) / FR.size) / 110600;
function country(k, cx, cy) {
  FR = W.islands[k].frame;
  const far = deep(cx, cy, 6), very = deep(cx, cy, 14);
  if (k === 'tavua') return !far ? '.' : (lat(cy) < -17.6175 && lon(cx) < 177.0965) ? 'j' : 'd';        // forest in the south, grass hills north and east
  if (k === 'mana') return lon(cx) > 177.1087 ? (far ? 'd' : '.') : '.';                                  // the open grass of the east end
  if (k === 'monu' || k === 'monuriki') return very ? 'h' : far ? 'j' : '.';                              // steep forest, rock on top
  if (k === 'yadua') return far ? 'h' : 'd';
  return far ? 'd' : '.';                                                                                // Yanuya: grass
}
/* 3. the zones: the smallest one a square sits in names it and sets its ground */
const GROUND = { camp: '.', crew: 'j', landing: 'r', tribal: 'f', reward: 'f', arena: 'a', twist: null, marooning: null, base: 'v', local: 'v', wild: 'j', guard: 'x', closed: null };
const PLAIN = { mana_field: 'd', mana_beach: null, mana_reef: null, mana_hill: 'h', mana_north: 'd', mana_mountain: 'h', mana_beach_nw: null, sandbank: 'a', yadua: null, tavua_s_clearing: 'd' };
const zs = W.zones.map(z => Object.assign({}, z, { b: box(z.shape), a: area(z.shape) })).sort((p, q) => p.a - q.a);
const CODE = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', names = {};
/* the name shown as you walk in: short enough for the screen (24 letters) */
const SHORT = { tavua_ne_camp: 'TAVUA: NORTH-EAST CAMP', tavua_ne_crew: 'TAVUA: CAMERA CAMP', tavua_ne_landing: 'TAVUA: NORTH-EAST PIER', tavua_se_camp: 'TAVUA: SOUTH-EAST CAMP', tavua_se_crew: 'TAVUA: CAMERA CAMP', tavua_se_landing: 'TAVUA: SOUTH-EAST PIER',
  tavua_s_camp: 'TAVUA: SOUTH CAMP', tavua_s_clearing: 'TAVUA: FOREST CLEARING', tavua_bush: 'TAVUA: THE BUSH', tavua_village: 'TAVUA: THE VILLAGE', monuriki_camp: 'MONURIKI: CAMP', monuriki_crew: 'MONURIKI: CAMERA CAMP', monuriki_landing: 'MONURIKI: LANDING',
  monuriki_point: 'MONURIKI: SAND POINT', monu_east: 'MONU: LONG BEACH', monu_sw_camp: 'MONU: SOUTH-WEST CAMP', monu_ne: 'MONU: NORTH-EAST BEACH', yanuya_west: 'YANUYA: EXILE BEACH', yadua: 'YADUA: THE EDGE', yadua_spit: 'YADUA: SAND TRIANGLE', sandbank: 'THE SANDBANK',
  mana_closed: 'MANA: THE CLOSED SIDE', mana_tribal_west: 'MANA: TRIBAL COUNCIL', mana_tribal: 'MANA: THE OVAL', mana_pad_a: 'MANA: CHALLENGE PAD A', mana_pad_b: 'MANA: CHALLENGE PAD B', mana_pad_c: 'MANA: CHALLENGE PAD C', mana_field: 'MANA: CHALLENGE FIELD',
  mana_hill: 'MANA: CROSS HILL', mana_beach: 'MANA: CHALLENGE BEACH', mana_reef: 'MANA: BUTTERFLY REEF', mana_north: 'MANA: NORTH POINT SET', mana_pier_n: 'MANA: NORTH PIER', mana_pier_se: 'MANA: CHALLENGE PIER', mana_base: 'MANA: BASE CAMP', mana_village: 'MANA: THE VILLAGE',
  mana_airstrip: 'MANA: THE AIRSTRIP', mana_beach_nw: 'MANA: NORTH BEACH SET', mana_sanctuary: 'MANA: THE SANCTUARY', mana_mountain: 'MANA: MOUNTAIN VIEW', mana_helipad: 'MANA: HELIPAD', mana_gate_1: 'MANA: THE GATE', mana_gate_2: 'MANA: THE GATE', mana_gate_3: 'MANA: THE GATE' };
W.zones.forEach((z, i) => { names[CODE[i]] = SHORT[z.id] || (z.island.toUpperCase() + ': ' + z.name.toUpperCase()).slice(0, 24); });
const codeOf = {}; W.zones.forEach((z, i) => { codeOf[z.id] = CODE[i]; });
const chart = [], zone = [];
for (let cy = 0; cy < CH; cy++) {
  let row = '', zr = '';
  for (let cx = 0; cx < CW; cx++) {
    const [x, y] = mid(cx, cy), k = land[cy][cx]; let c = k ? country(k, cx, cy) : '~', zc = '-';
    for (const z of zs) {
      if (x < z.b[0] || y < z.b[1] || x > z.b[2] || y > z.b[3] || !inside(z.shape, x, y)) continue;
      zc = codeOf[z.id];
      const g = z.id in PLAIN ? PLAIN[z.id] : GROUND[z.kind];
      if (g && (k || z.kind === 'landing' || z.id === 'sandbank')) c = g;          // a pier and the sandbank stand in the sea
      break;
    }
    row += c; zr += zc;
  }
  chart.push(row); zone.push(zr);
}
/* trails, real and ours: a track through whatever country they cross (and the one real jetty, out over the water) */
const put = (cx, cy) => { if (cy < 0 || cx < 0 || cy >= CH || cx >= CW) return; const c = chart[cy][cx]; if ('.jdh~'.includes(c) && (c !== '~' || land_near(cx, cy))) chart[cy] = chart[cy].slice(0, cx) + 'T' + chart[cy].slice(cx + 1); };
const land_near = (cx, cy) => { for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (land[cy + j] && land[cy + j][cx + i]) return true; return false; };
W.trails.forEach(t => { for (let n = 0; n < t.points.length - 1; n++) { const a = t.points[n], b = t.points[n + 1], steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (K / 3))); for (let s = 0; s <= steps; s++) put(Math.floor((a[0] + (b[0] - a[0]) * s / steps) / K), Math.floor((a[1] + (b[1] - a[1]) * s / steps) / K)); } });
/* a pier is one square wide on the map; here it is three, so it stands clear of the water */
for (let cy = 1; cy < CH - 1; cy++) { let row = chart[cy]; for (let cx = 1; cx < CW - 1; cx++) if (row[cx] === '~' && (chart[cy - 1][cx] === 'r' || chart[cy + 1][cx] === 'r' || row[cx - 1] === 'r' || row[cx + 1] === 'r')) row = row.slice(0, cx) + 'R' + row.slice(cx + 1); chart[cy] = row; }
for (let cy = 0; cy < CH; cy++) chart[cy] = chart[cy].replace(/[RT]/g, 'r');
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
const ISLES = isl.map(I => ({ name: I.k.toUpperCase(), box: I.b.map(Math.round) }));
const out = `/* set_chart.js - STORY (Survivor). The chart of THE REAL SET: the Mamanuca islands the show films on, at GAME
   scale (not one tile to one metre: see set_scale.json). One square of this chart is ${K} tiles. The chart is
   ${CW} squares by ${CH}, so it is kept squeezed (a letter and how many times it repeats) and opened out when the page loads.
   It is the world the game opens on. Open the page with ?set=0 for the old test island (island_chart.js).
   DO NOT EDIT BY HAND: it is drawn by tools/survivor_set_chart.js from set_game.json (run tools/survivor_set/rebuild_game.sh). Shorelines of Mana, Tavua,
   Yadua and Monu are from OpenStreetMap: (c) OpenStreetMap contributors.
     ~ sea   . open lowland   j forest   d grassland   h rocky hill   a bare ground (a built pad, the airstrip, sand)
     f a set (Tribal Council, the Sanctuary)   v buildings   r a pier or a trail   x a gate
   zones: the same squares, one letter for the zone a square is in (- for none); names says what each letter is. */
(function () {
  'use strict';
  const G = window.G;
  let on = true; try { on = !/[?&]set=0\\b/.test(location.search); } catch (e) { on = true; }      // the real set is the world the game opens on; ?set=0 gives the old test island
  const open = rows => rows.map(r => r.replace(/(\\D)(\\d+)/g, (m, c, n) => c.repeat(+n)));
  const SET = {
    id: 'mamanuca', name: 'THE SET', k: ${K}, across: ${W.size[0]}, down: ${W.size[1]},
    names: ${JSON.stringify(names)},
    boat: ${JSON.stringify(BOAT)},
    isles: ${JSON.stringify(ISLES)},
    marks: ${JSON.stringify(MARKS)},
    chart: () => open(CHART), zones: () => open(ZONES)
  };
  const CHART = ${JSON.stringify(chart.map(rle))};
  const ZONES = ${JSON.stringify(zone.map(rle))};
  G.SET_CHART = SET;
  if (on) { G.ISLAND_CHART = SET.chart(); G.ISLAND_SET = SET; SET.zoneRows = SET.zones(); }
})();
`;
const file = path.join(DIR, 'set_chart.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === out; console.log(same ? 'OK: set_chart.js is up to date.' : 'STALE: run node tools/survivor_set_chart.js'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, out);
const count = {}; chart.forEach(r => { for (const c of r) count[c] = (count[c] || 0) + 1; });
console.log('wrote set_chart.js:', CW, 'x', CH, 'squares,', Math.round(out.length / 1024), 'KB.', JSON.stringify(count));
