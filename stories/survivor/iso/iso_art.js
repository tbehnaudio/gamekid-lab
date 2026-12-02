/* iso_art.js - STORY (Survivor, the isometric test). Every picture the test needs, drawn in code with the lab's 16
   colours (src/palette.js). No image files. The rules are ART.md's: one light from the top left, three tones a
   surface, clusters not specks, ink round things that stand, shape first.
   Ground is a diamond 32 dots wide and 16 high. A step of ground is 8 dots (half a metre).
   Makes window.ISO_ART = { top(kind, i, j, frame), face(kind, side), obj[name] = { c, ax, ay }, hero(dir, frame) }.
   Plants are Fiji's own: niu (coconut palm), vadra (pandanus), vutu (the big-leaved beach tree, Barringtonia),
   nokonoko (casuarina), balabala (tree fern). */
(function () {
  'use strict';
  const G = window.G, PAL = G.PAL, C = G.C;
  const TW = 32, TH = 16;
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return { c, x, w, h, px(px, py, col) { if (col == null || px < 0 || py < 0 || px >= w || py >= h) return; x.fillStyle = PAL[col]; x.fillRect(px | 0, py | 0, 1, 1); } }; }
  function hash(a, b, s) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  const inDiamond = (x, y) => { const r = y < 8 ? y : 15 - y; return x >= 14 - 2 * r && x <= 17 + 2 * r; };

  /* ---------------- ground: the top of a tile ---------------- */
  /* base colour, then clusters two dots wide of a second and a third colour. v is which of the look-alikes. */
  function top(base, a, pa, b, pb, v, extra) {
    const t = canvas(TW, TH);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      if (!inDiamond(x, y)) continue;
      const cx = (x + (y & 1)) >> 1, h = hash(cx, y, 11 + v * 7);
      t.px(x, y, h < pa ? a : (h > 1 - pb ? b : base));
    }
    if (extra) extra(t, v);
    return t.c;
  }
  const blades = col => (t, v) => { for (let k = 0; k < 5; k++) { const x = 6 + Math.floor(hash(k, v, 3) * 20), y = 4 + Math.floor(hash(k, v, 4) * 8); if (inDiamond(x, y) && inDiamond(x, y - 1)) { t.px(x, y, col); t.px(x, y - 1, col); t.px(x + 1, y - 1, col); } } };
  const TOPS = {
    s: [0, 1, 2].map(v => top(C.BT, C.PE, 0.07, C.CR, 0.06, v)),                                   // sand
    e: [0, 1].map(v => top(C.PE, C.BT, 0.16, C.SK, 0.05, v)),                                      // wet sand
    g: [0, 1, 2].map(v => top(C.MT, C.BT, 0.14, C.EM, 0.07, v, blades(C.EM))),                     // open grass hill, sun-dried
    c: [0, 1, 2].map(v => top(C.MT, C.EM, 0.16, C.BT, 0.05, v, blades(C.EM))),                     // the camp's woods: grass and leaf litter
    f: [0, 1, 2].map(v => top(C.EM, C.TL, 0.2, C.MT, 0.08, v)),                                    // forest floor
    r: [0, 1].map(v => top(C.LV, C.PW, 0.2, C.CR, 0.08, v)),                                       // rock
    t: [0, 1].map(v => top(C.PE, C.AM, 0.14, C.WN, 0.03, v)),                                      // a trail: trodden earth
    w: [0, 1].map(v => top(C.SK, C.CR, 0.07, C.TL, 0.03, v)),                                      // shallows (two frames)
    l: [0, 1].map(v => top(C.TL, C.SK, 0.1, C.SA, 0.05, v)),                                       // reef flat
    W: [0, 1].map(v => top(C.SA, C.SK, 0.035, C.TL, 0.05, v)),                                     // deep sea
    p: [0].map(v => { const t = canvas(TW, TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (inDiamond(x, y)) { const u = (x + 2 * y) >> 3; t.px(x, y, ((x + 2 * y) & 7) === 7 ? C.WN : (hash(u, (x - 2 * y) >> 4, 5) < 0.3 ? C.PE : C.AM)); } return t.c; })   // planks
  };

  /* ---------------- the side of a step: 16 dots wide, 8 high, cut on a slant. Left sides are lit, right in shade ---------------- */
  const FACE = { earth: [C.AM, C.WN, C.PE, C.IN], sand: [C.PE, C.AM, C.BT, C.PE], rock: [C.LV, C.PW, C.CR, C.IN] };   // lit side, shaded side, a mark on the lit side, a mark on the shaded side
  function face(mat, side) {
    const t = canvas(16, 16), m = FACE[mat], main = side === 'L' ? m[0] : m[1], mark = side === 'L' ? m[2] : m[3];
    for (let x = 0; x < 16; x++) { const y0 = side === 'L' ? (x >> 1) : 7 - (x >> 1); for (let y = 0; y < 8; y++) { const h = hash(x >> 1, y >> 1, mat.length + (side === 'L' ? 1 : 9)); t.px(x, y0 + y, y === 7 && mat !== 'sand' && h < 0.5 ? (side === 'L' ? m[1] : m[3]) : (h < (mat === 'sand' ? 0.05 : 0.1) ? mark : main)); } }
    return t.c;
  }
  const FACES = {}; Object.keys(FACE).forEach(m => { FACES[m] = { L: face(m, 'L'), R: face(m, 'R') }; });

  /* ---------------- things that stand. Each is drawn on its own small picture; (ax, ay) is the spot that stands on the middle of its tile ---------------- */
  function outline(t) {                           // ink round the outside (ART.md, rule 7)
    const d = t.x.getImageData(0, 0, t.w, t.h), a = d.data, on = (x, y) => x >= 0 && y >= 0 && x < t.w && y < t.h && a[(y * t.w + x) * 4 + 3] > 0, edge = [];
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) edge.push([x, y]);
    edge.forEach(e => t.px(e[0], e[1], C.IN));
  }
  /* a round lump of leaves: light high on the left, shade low on the right (ART.md, rule 5) */
  function lump(t, cx, cy, r, light, mid, dark) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y * 1.3 > r * r) continue;
      const s = (x + y * 1.2) / r, h = hash((cx + x) >> 1, cy + y, 21);
      t.px(cx + x, cy + y, s < -0.55 && h < 0.75 ? light : (s > 0.45 && h < 0.8 ? dark : mid));
    }
  }
  function line(t, x0, y0, x1, y1, col, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); for (let q = 0; q < (w || 1); q++) t.px(x + q, y, col); } }
  const OBJ = {};
  /* niu, the coconut palm: a thin leaning trunk with rings, a crown of long drooping fronds, nuts under the crown */
  (function () { const t = canvas(40, 54), bx = 20;
    for (let y = 0; y < 34; y++) { const x = bx + Math.round(Math.sin(y / 34 * 1.4) * 5) - 3; t.px(x, 52 - y, y % 4 === 3 ? C.WN : C.PE); t.px(x + 1, 52 - y, y % 4 === 3 ? C.WN : C.AM); }
    const hx = bx + 2, hy = 17;
    [[-17, 3], [-14, -8], [-6, -14], [4, -15], [13, -9], [17, 2], [9, 9], [-9, 9]].forEach((f, k) => { const n = 9; for (let q = 0; q <= n; q++) { const u = q / n, x = hx + f[0] * u, y = hy + f[1] * u + u * u * 7; t.px(x, y, k < 3 ? C.MT : (k > 4 ? C.TL : C.EM)); t.px(x, y + 1, k > 4 ? C.TL : C.EM); if (q > 2 && q % 2) { t.px(x, y + 2, C.TL); t.px(x + (f[0] < 0 ? 1 : -1), y - 1, k < 3 ? C.MT : C.EM); } } });
    t.px(hx - 1, hy + 2, C.WN); t.px(hx, hy + 3, C.WN); t.px(hx + 1, hy + 2, C.AM); t.px(hx, hy + 2, C.AM);
    outline(t); OBJ.niu = { c: t.c, ax: 19, ay: 52, block: true, tall: true }; })();
  /* vadra, the pandanus: stilt roots, a forked trunk, tufts of sword leaves */
  (function () { const t = canvas(28, 32);
    [[-4, 0], [-2, 0], [2, 0], [4, 0]].forEach(r => line(t, 14 + r[0], 30, 14 + r[0] / 3, 23, C.WN));
    line(t, 13, 23, 13, 15, C.AM, 2); line(t, 13, 16, 8, 11, C.AM, 2); line(t, 14, 16, 19, 10, C.WN, 2);
    [[8, 9], [19, 8], [13, 12]].forEach((p, k) => { for (let a = 0; a < 7; a++) { const ang = -Math.PI + a * Math.PI / 6, dx = Math.cos(ang) * 7, dy = Math.sin(ang) * 6 + 1; line(t, p[0], p[1], p[0] + dx, p[1] + dy + Math.abs(dx) * 0.35, a < 3 ? C.MT : (a > 4 ? C.TL : C.EM)); } });
    outline(t); OBJ.vadra = { c: t.c, ax: 14, ay: 30, block: true, tall: true }; })();
  /* vutu, the beach tree: a short thick trunk and a wide crown of big lumps */
  (function () { const t = canvas(40, 42);
    for (let y = 0; y < 13; y++) { t.px(18, 40 - y, C.AM); t.px(19, 40 - y, C.AM); t.px(20, 40 - y, C.WN); t.px(21, 40 - y, C.WN); } line(t, 19, 29, 13, 24, C.AM, 2); line(t, 20, 29, 26, 24, C.WN, 2);
    [[20, 9, 8], [11, 15, 8], [29, 15, 8], [15, 21, 7], [25, 21, 7], [20, 16, 8]].forEach(l => lump(t, l[0], l[1], l[2], C.MT, C.EM, C.TL));
    [[12, 12], [27, 10], [20, 19]].forEach(f => { t.px(f[0], f[1], C.RO); t.px(f[0] + 1, f[1], C.CR); });       // its pink and white night flowers
    outline(t); OBJ.vutu = { c: t.c, ax: 19, ay: 40, block: true, tall: true }; })();
  /* nokonoko, the casuarina: tall, thin, grey-green and wispy, a tree of the dry grass hills */
  (function () { const t = canvas(22, 46);
    for (let y = 0; y < 30; y++) { t.px(10, 44 - y, C.WN); if (y < 12) t.px(11, 44 - y, C.WN); }
    for (let y = 2; y < 34; y += 2) { const w = 1 + Math.round(Math.sin(y / 34 * Math.PI) * 7 + hash(y, 1, 5) * 2); for (let x = -w; x <= w; x++) { const h = hash(x, y, 8); if (h < 0.62) t.px(10 + x, y + (Math.abs(x) >> 1), x < -1 ? C.MT : (x > 2 ? C.TL : C.EM)); if (h < 0.3) t.px(10 + x, y + 1 + (Math.abs(x) >> 1), C.TL); } }
    outline(t); OBJ.nokonoko = { c: t.c, ax: 10, ay: 44, block: true, tall: true }; })();
  /* balabala, the tree fern: a slim dark trunk and an umbrella of arching fronds */
  (function () { const t = canvas(32, 36);
    for (let y = 0; y < 20; y++) { t.px(15, 34 - y, C.WN); t.px(16, 34 - y, y % 3 ? C.IN : C.WN); }
    for (let a = 0; a < 9; a++) { const ang = -Math.PI * 0.98 + a * Math.PI * 0.98 / 4, n = 12; for (let q = 0; q <= n; q++) { const u = q / n, x = 16 + Math.cos(ang) * 13 * u, y = 14 + Math.sin(ang) * 7 * u + u * u * 6; t.px(x, y, a < 3 ? C.MT : (a > 5 ? C.TL : C.EM)); if (q % 2) { t.px(x, y + 1, a > 5 ? C.TL : C.EM); t.px(x, y - 1, a < 4 ? C.MT : C.EM); } } }
    outline(t); OBJ.balabala = { c: t.c, ax: 15, ay: 34, block: true, tall: true }; })();
  (function () { const t = canvas(22, 16); [[7, 9, 5], [14, 9, 5], [11, 6, 5]].forEach(l => lump(t, l[0], l[1], l[2], C.MT, C.EM, C.TL)); outline(t); OBJ.bush = { c: t.c, ax: 11, ay: 13, block: true }; })();
  (function () { const t = canvas(20, 14); for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) { const dx = (x - 7.5) / 8, dy = (y - 5) / 4.5; if (dx * dx + dy * dy < 1) t.px(x + 2, y + 3, (dx + dy) < -0.5 ? C.CR : ((dx + dy) > 0.45 ? C.PW : C.LV)); } outline(t); OBJ.rock = { c: t.c, ax: 10, ay: 11, block: true }; })();
  (function () { const t = canvas(12, 10); [[2, 8, 1, 2], [4, 8, 3, 0], [6, 8, 6, 1], [8, 8, 9, 0], [9, 8, 11, 3]].forEach((b, k) => line(t, b[0], b[1], b[2], b[3], k < 2 ? C.MT : (k > 3 ? C.TL : C.EM))); OBJ.tuft = { c: t.c, ax: 6, ay: 8, block: false }; })();
  /* the tribe's flag on a bamboo pole: where camp is */
  (function () { const t = canvas(20, 40); for (let y = 0; y < 34; y++) { t.px(4, 38 - y, y % 6 === 5 ? C.WN : C.BT); t.px(5, 38 - y, y % 6 === 5 ? C.WN : C.AM); } for (let y = 0; y < 9; y++) for (let x = 0; x < 12 - (y > 5 ? (y - 5) * 2 : 0); x++) t.px(6 + x, 5 + y + ((x >> 2) & 1), y < 2 ? C.PE : (x > 7 ? C.AY : C.RB)); outline(t); OBJ.flag = { c: t.c, ax: 5, ay: 38, block: true, tall: true }; })();
  /* a post under the pier */
  (function () { const t = canvas(4, 20); for (let y = 0; y < 20; y++) { t.px(0, y, C.IN); t.px(1, y, C.WN); t.px(2, y, C.AM); t.px(3, y, C.IN); } OBJ.post = { c: t.c, ax: 2, ay: 4, block: false }; })();

  /* ---------------- the player: three views (front, back, side), two steps each. The buff is the tribe's ---------------- */
  function person(view, step) {
    const t = canvas(16, 24), S = C.PE, H = C.WN, B = C.RB, T = C.SK, P = C.SA, x0 = 4;
    const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t.px(x0 + x + i, y + j, c); };
    R(1, 2, 6, 6, S); R(1, 1, 6, 2, H); R(1, 3, 6, 1, B);                                         // head, hair, buff
    if (view === 'back') { R(1, 1, 6, 5, H); R(1, 3, 6, 1, B); R(6, 4, 2, 2, B); }
    if (view === 'front') { t.px(x0 + 2, 5, C.IN); t.px(x0 + 5, 5, C.IN); }
    if (view === 'side') { R(1, 1, 5, 3, H); R(1, 3, 6, 1, B); t.px(x0 + 5, 5, C.IN); R(0, 4, 1, 2, B); }
    R(1, 8, 6, 6, T); R(1, 12, 6, 1, C.CR);                                                       // shirt
    if (view !== 'side') { R(0, 9, 1, 4, S); R(7, 9, 1, 4, S); } else R(3, 9, 2, 4, S);            // arms
    R(1, 14, 6, 3, P);                                                                            // shorts
    const a = step ? 1 : 0;
    if (view === 'side') { R(2 - a, 17, 2, 4 - a, S); R(4 + a, 17, 2, 3 + a, S); } else { R(1, 17, 2, 4 - a, S); R(5, 17, 2, 3 + a, S); }
    outline(t); return t.c;
  }
  const HERO = {}; ['front', 'back', 'side'].forEach(v => { HERO[v] = [person(v, 0), person(v, 1)]; });
  HERO.sideL = HERO.side.map(c => { const t = canvas(16, 24); t.x.translate(16, 0); t.x.scale(-1, 1); t.x.drawImage(c, 0, 0); return t.c; });
  function ghost(c) { const t = canvas(c.width, c.height); t.x.drawImage(c, 0, 0); t.x.globalCompositeOperation = 'source-in'; t.x.fillStyle = PAL[C.CR]; t.x.fillRect(0, 0, c.width, c.height); return t.c; }
  const GHOST = {}; Object.keys(HERO).forEach(k => { GHOST[k] = HERO[k].map(ghost); });

  window.ISO_ART = {
    TW, TH, STEP: 8, tops: TOPS, faces: FACES, obj: OBJ, hero: HERO, ghost: GHOST, canvas,
    top(kind, i, j, frame) { const v = TOPS[kind] || TOPS.g; return (kind === 'w' || kind === 'W' || kind === 'l') ? v[(frame + ((i + j) & 1)) & 1] : v[Math.floor(hash(i, j, 2) * v.length)]; },
    count: { tops: Object.keys(TOPS).reduce((n, k) => n + TOPS[k].length, 0), faces: Object.keys(FACES).length * 2, things: Object.keys(OBJ).length, hero: 6 }
  };
})();
