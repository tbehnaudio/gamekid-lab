#!/usr/bin/env node
/* survivor_chart.js - draws the chart of Survivor's big island (stories/survivor/island_chart.js).

   The island's outline is Tom's: his small pixel map of Viti Levu, Fiji. This tool keeps that coastline (tidied:
   no stray specks, no holes, no one-square spikes) and lays out everything inside it from the real island's
   geography, simplified. Sources and what was taken from them are in stories/survivor/DESIGN.md ("The chart, cleaned").

     node tools/survivor_chart.js          rewrite the chart from its own coastline and the lists below
     node tools/survivor_chart.js --check  say what would change, write nothing

   To change the island, change the lists below (rivers, towns, tracks) and run it again. It gives the same chart
   every time. world.js grows the country from the chart; the letters are explained in island_chart.js. */
'use strict';
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'stories', 'survivor', 'island_chart.js');
global.window = { G: {} }; require(FILE);
const OLD = window.G.ISLAND_CHART, W = OLD[0].length, H = OLD.length;

/* ---------------- steady randomness ---------------- */
function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function noise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }

/* ---------------- 1. the coastline: Tom's, tidied ---------------- */
let land = OLD.map(r => [...r].map(c => c !== '~'));
const at = (m, x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y][x];
const near = (m, x, y) => { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && at(m, x + i, y + j)) n++; return n; };
for (let pass = 0, moved = 1; pass < 12 && moved; pass++) {  // spikes off, notches filled, until nothing more moves
  const next = land.map(r => r.slice()); moved = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = near(land, x, y); if (land[y][x] && n <= 2) { next[y][x] = false; moved++; } if (!land[y][x] && n >= 6) { next[y][x] = true; moved++; } }
  land = next;
}
function parts(m, want) {                                    // groups of joined squares (four ways)
  const seen = m.map(r => r.map(() => false)), out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (seen[y][x] || m[y][x] !== want) continue;
    const g = [], q = [[x, y]]; seen[y][x] = true;
    while (q.length) { const [a, b] = q.pop(); g.push([a, b]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const u = a + i, v = b + j; if (u >= 0 && v >= 0 && u < W && v < H && !seen[v][u] && m[v][u] === want) { seen[v][u] = true; q.push([u, v]); } }); }
    out.push(g);
  }
  return out;
}
const lands = parts(land, true).sort((a, b) => b.length - a.length);
lands.slice(1).forEach(g => g.forEach(([x, y]) => { land[y][x] = false; }));          // only the main island is kept from the picture...
parts(land, false).forEach(g => { if (!g.some(([x, y]) => x === 0 || y === 0 || x === W - 1 || y === H - 1)) g.forEach(([x, y]) => { land[y][x] = true; }); });   // ...with no sea shut inside it
/* ...and the real small islands near it are drawn whole, where the picture only had specks or a cut-off edge */
const ISLETS = [[86, 110, 4.2, 2.8], [134, 37, 2.3, 2.8], [4, 52, 2.4, 1.8]];          // Beqa to the south, Ovalau to the east, an island of the Mamanucas to the west
ISLETS.forEach(([cx, cy, rx, ry]) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d < 1 && y > 0 && y < H - 1 && x > 0 && x < W - 1) land[y][x] = true; } });

/* how far each square of land is from the sea, in squares */
const far = land.map(r => r.map(v => v ? 99 : 0));
for (let k = 0; k < 60; k++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!land[y][x]) continue; let m = 99; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = x + i, v = y + j; m = Math.min(m, (u < 0 || v < 0 || u >= W || v >= H) ? 0 : far[v][u]); } far[y][x] = Math.min(far[y][x], m + 1); }
const main = lands[0].reduce((m, [x, y]) => { m[y * W + x] = 1; return m; }, {});
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (land[y][x] && !ISLETS.some(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1.5)) main[y * W + x] = 1;   // squares the tidying filled in belong to the main island too

/* ---------------- 2. the country inside, from the real island ---------------- */
const cell = land.map(r => r.map(v => v ? '.' : '~'));
const set = (x, y, c, over) => { x = Math.round(x); y = Math.round(y); if (y < 0 || x < 0 || y >= H || x >= W || !land[y][x] || !main[y * W + x]) return false; if (over && !over.includes(cell[y][x])) return false; cell[y][x] = c; return true; };
/* the highlands run north to south down the middle and catch the rain: wet forest to the east and south-east,
   dry grassland to the west. The coastal plain all round stays open lowland. */
const RANGE = { x: 71, y: 50, rx: 15, ry: 31, lean: -0.2 };  // an oval, leaning a little
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (!land[y][x] || !main[y * W + x] || far[y][x] < 5) continue;
  const wob = (noise(x / 7, y / 7, 1) - 0.5) * 0.5, dx = x - RANGE.x - (y - RANGE.y) * RANGE.lean, dy = y - RANGE.y;
  const hill = Math.hypot(dx / RANGE.rx, dy / RANGE.ry) + wob;
  cell[y][x] = hill < 1 ? 'h' : (dx + (noise(x / 9, y / 9, 3) - 0.5) * 30 + (noise(x / 3, y / 3, 4) - 0.5) * 8 < 0 ? 'd' : 'j');
}
/* a line of squares through points, wandering a little, each square touching the last */
function line(pts, c, over, wander, seed) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
    for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, e = Math.sin(Math.PI * t) * (wander || 0); set(x + (noise(x / 5, y / 5, seed) - 0.5) * 2 * e, y + (noise(x / 5, y / 5, seed + 1) - 0.5) * 2 * e, c, over); }
  }
}
const blob = (cx, cy, r, c, over, lim) => { for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (Math.hypot(x - cx, y - cy) + (noise(x / 2, y / 2, 9) - 0.5) * 1.2 < r && (!lim || (far[y] && far[y][x] <= lim))) set(x, y, c, over); };

/* wetland where the big rivers meet the sea (mangrove deltas), and the dunes at the mouth of the Sigatoka */
const WET = [[127, 70, 6, 6], [38, 24, 4.6, 4], [17, 56, 3.6, 4], [98, 92, 2.8, 4]];     // Rewa delta, Ba delta, Nadi bay, Navua mouth
WET.forEach(([x, y, r, lim]) => blob(x, y, r, 'w', '.dj', lim));
blob(37, 92, 3.6, 'a', '.dj', 3);                                                         // the Sigatoka dunes
/* a lake high in the middle (Monasavu) */
[[75, 55], [76, 55], [75, 56], [76, 56]].forEach(([x, y]) => set(x, y, 'l', 'h'));
/* the rivers: all four rise in the middle and run out to the coast */
const RIVERS = [
  [[77, 40], [92, 50], [108, 58], [121, 66], [130, 72]],                                  // Rewa: east, then south-east to its delta
  [[66, 46], [58, 60], [48, 76], [40, 88], [36, 99]],                                     // Sigatoka: south-west to the dunes
  [[62, 36], [52, 30], [42, 26], [36, 18]],                                               // Ba: north-west
  [[80, 66], [88, 78], [96, 88], [99, 97]]                                                // Navua: south
];
RIVERS.forEach((r, i) => line(r, 'u', '.djhwa', 2.2, 40 + i * 2));
/* tracks: one road all the way round, a few squares in from the shore (as the real one runs), and two inland */
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (land[y][x] && main[y * W + x] && far[y][x] === 3) cell[y][x] = 'r';
line([[57, 16], [62, 28], [69, 40], [73, 51], [84, 60], [100, 66], [116, 72], [126, 78]], 'r', null, 1.6, 60);   // over the top: north coast, the high plateau, the lake, down to the south-east
line([[38, 92], [45, 80], [52, 66], [50, 52], [47, 44], [40, 32]], 'r', null, 1.6, 64);                         // up the Sigatoka valley and over to the north-west
/* villages, where the real towns are (two squares each, on the road), and one in the hills */
const TOWNS = [[129, 80, 3], [122, 66, 2], [126, 44, 2], [91, 14, 2], [56, 20, 2], [37, 27, 2], [20, 40, 2], [13, 59, 2], [38, 92, 2], [96, 90, 2], [47, 44, 2], [103, 30, 2]];
function nearest(x, y, ok) { let best = null, bd = 99; for (let v = y - 6; v <= y + 6; v++) for (let u = x - 6; u <= x + 6; u++) { if (!ok(u, v)) continue; const d = Math.hypot(u - x, v - y); if (d < bd) { bd = d; best = [u, v]; } } return best; }
TOWNS.forEach(([x, y, n]) => { const p = nearest(x, y, (u, v) => cell[v] && cell[v][u] === 'r'); if (!p) return; let put = 0; for (let k = 0; k < 9 && put < n; k++) { const u = p[0] + [0, 1, 0, 1, -1, -1, 0, 1, -1][k], v = p[1] + [0, 0, 1, 1, 0, 1, -1, -1, -1][k]; if (cell[v] && cell[v][u] === 'r' || (cell[v] && '.djh'.includes(cell[v][u]) && far[v][u] >= 2)) { cell[v][u] = 'v'; put++; } } });
/* flower meadows in three valleys */
[[104, 52, 1.8], [46, 68, 1.6], [86, 84, 1.6], [28, 48, 1.5]].forEach(([x, y, r]) => blob(x, y, r, 'f', '.dj'));
/* the standing stone, the heart of the island: on the high track, north of the lake */
const stone = nearest(71, 46, (u, v) => cell[v] && cell[v][u] === 'r'); cell[stone[1]][stone[0]] = 'x';
/* the track from camp: it starts where it always did and runs south to the road and the shore */
const kRow = OLD.findIndex(r => r.includes('k')), kx = OLD[kRow].indexOf('k');
for (let y = kRow; y < H && land[y][kx] && cell[y][kx] !== 'r'; y++) cell[y][kx] = 'k';

/* ---------------- write it ---------------- */
const rows = cell.map(r => r.join(''));
const head = `/* island_chart.js - STORY (Survivor test island). The chart of the big island: one character a square,
   ${W} squares across and ${H} down. world.js grows every square into many tiles of open country.
   The coastline is Tom's: his small pixel map of Viti Levu, Fiji, tidied. What is inside it is laid out from the
   real island (highlands down the middle, dry west, wet east, four rivers, mangrove deltas, the road round the
   coast). DO NOT EDIT BY HAND: change the lists in tools/survivor_chart.js and run it. No image file.
     ~ sea   . open lowland   j rainforest   d dry grassland   h highlands   u river   l lake
     w wetland (mangrove delta)   a dunes   f flower meadow   r track   v village
     k the track to camp   x the standing stone */
(function () {
  'use strict';
  window.G.ISLAND_CHART = [
`;
const text = head + rows.map(r => `    '${r}'`).join(',\n') + '\n  ];\n})();\n';
const changed = rows.reduce((n, r, y) => n + [...r].filter((c, x) => c !== OLD[y][x]).length, 0);
if (process.argv.includes('--check')) console.log(changed ? changed + ' squares would change' : 'the chart is up to date');
else { fs.writeFileSync(FILE, text); console.log('chart written: ' + changed + ' squares changed'); }
if (process.argv.includes('--json')) fs.writeFileSync(process.argv[process.argv.indexOf('--json') + 1], JSON.stringify(rows));
