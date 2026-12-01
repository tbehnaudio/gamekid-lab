/* iso_world.js - STORY (Survivor, the isometric test). Walk one small piece of the real set in TRUE ISOMETRIC, with
   real height: the Tavua north-east camp beach and the hill behind it (iso_patch.js, cut from the base truth).
   This is a test, on its own page (survivor_iso.html). It uses NO engine file except the 16 colours (src/palette.js).
   The game, the real set (?set=1) and every other story are untouched.

   What was chosen, and why (checked against how isometric pixel games are usually built):
   - TILE: a diamond twice as wide as it is high, 32 by 16 dots. Its edges draw as clean two-dot steps, which is
     why nearly every pixel isometric game uses it. The piece is at game scale (set_scale.json), not one tile to one metre.
   - HEIGHT: stepped ground. One step is half a metre and 8 dots, so height is at true scale, not stretched.
     Every tile has a whole number of steps. No ramp tiles: a gentle hill is a step every few tiles, a steep one
     a step every tile. (Ramps need a picture for every way a slope can face; steps need two side pictures.)
   - CLIMBING: you may walk up or down ONE step. Two or more steps between neighbouring tiles is a cliff.
   - DRAW ORDER: back to front, one diagonal row at a time. For each tile: its top, the sides of its step, then
     whatever stands on it. The player is drawn with the tile he is on. That one rule gives walking behind a
     tree, behind a rise, and below a ledge, with no special cases.
   - HIDDEN PLAYER: when something drawn later covers him, a pale outline of him is drawn on top.
   - KEYS AND STICK MEAN THE SCREEN: up goes up the screen, which is a corner-to-corner step on the ground.
     The engine's own iso view does the same.
   - THE VIEW looks inland from the sea (south-west is up), so the hill rises behind the beach.
   - Nothing is stored but the patch: plants are placed by steady randomness, so the same spot is always the same. */
(function () {
  'use strict';
  const P = window.ISO_PATCH, A = window.ISO_ART, G = window.G, N = P.n, STEP = A.STEP;
  const VW = 240, VH = 216;                       // the screen, in dots (wider than the game's 160 by 144: an isometric view needs to see further)
  const cv = document.getElementById('iso'), ctx = cv.getContext('2d'); cv.width = VW; cv.height = VH; ctx.imageSmoothingEnabled = false;
  function hash(a, b, s) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

  /* ---------------- the ground: what it is, how high, what stands on it ---------------- */
  const kind = new Array(N), lev = new Uint8Array(N * N), obj = new Array(N * N).fill(null);
  P.rows.forEach((r, j) => { kind[j] = r.replace(/(\D)(\d+)/g, (m, c, n) => c.repeat(+n)); });
  const HG = P.high.map(r => { const a = []; for (let k = 0; k < r.length; k += 2) a.push(parseInt(r.substr(k, 2), 36) / 8); return a; }), HN = HG.length;
  const HC = P.hcell || 4;                        // tiles to one square of the height grid
  function metres(i, j) {                         // height at a tile (in tiles: one step is half a tile), from the height grid
    const u = Math.max(0, Math.min(HN - 1.001, (i - HC / 2) / HC)), v = Math.max(0, Math.min(HN - 1.001, (j - HC / 2) / HC)), x = Math.floor(u), y = Math.floor(v), fx = u - x, fy = v - y;
    const a = HG[y][x], b = HG[y][x + 1], c = HG[y + 1][x], d = HG[y + 1][x + 1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const SEA = 'Wlw', K = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? 'W' : kind[j][i];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = kind[j][i];
    lev[j * N + i] = SEA.includes(k) || k === 'e' ? 0 : k === 'p' ? 2 : Math.max(1, Math.min(250, Math.round(metres(i, j) * 2)));
  }
  const L = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? 0 : lev[j * N + i];
  /* plants, by the kind of ground. Trees only on every other tile each way, so two trunks never touch. */
  const START = { i: Math.round(P.start[0]), j: Math.round(P.start[1]) };
  function plant(i, j) {
    const k = kind[j][i], h = hash(i, j, 31), lattice = !(i & 1) && !(j & 1);
    if (Math.hypot(i - START.i, j - START.j) < 7) return null;                        // the camp clearing
    const nearSand = K(i + 3, j + 3) === 's' || K(i + 2, j) === 's' || K(i, j + 2) === 's';
    if (k === 's') return h < 0.004 ? 'rock' : null;
    if (k === 'r') return h < 0.3 ? 'rock' : null;
    if (k === 'c') { if (lattice) { if (nearSand && h < 0.3) return h < 0.2 ? 'niu' : 'vadra'; if (h < 0.09) return 'niu'; if (h < 0.24) return 'vutu'; if (h < 0.3) return 'vadra'; } return h > 0.93 ? 'tuft' : (h > 0.915 ? 'bush' : null); }
    if (k === 'f') { if (lattice) { if (h < 0.26) return 'vutu'; if (h < 0.4) return 'balabala'; if (h < 0.43) return 'niu'; } return h > 0.94 ? 'bush' : (h > 0.9 ? 'tuft' : null); }
    if (k === 'g') { if (lattice && h < 0.035) return 'nokonoko'; return h > 0.9 ? 'tuft' : (h > 0.89 ? 'bush' : (h < 0.004 ? 'rock' : null)); }
    return null;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) obj[j * N + i] = plant(i, j);
  (P.rocks || []).forEach(q => { if (q[0] >= 0 && q[1] >= 0 && q[0] < N && q[1] < N) obj[q[1] * N + q[0]] = 'rock'; });      // rocks placed by hand (set_handmade.json)
  (function flag() { for (let r = 3; r < 30; r++) { const i = START.i - r, j = START.j - r; if (K(i, j) === 'c') { obj[j * N + i] = 'flag'; for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (b || c) obj[(j + b) * N + i + c] = null; return; } } })();   // the tribe's flag, just inside the trees behind the beach
  const O = (i, j) => (i < 0 || j < 0 || i >= N || j >= N) ? null : obj[j * N + i];

  /* ---------------- the player ---------------- */
  const H = { x: START.i + 0.5, y: START.j + 0.5, z: 0, view: 'front', step: 0, walked: 0, moving: false, covered: false };
  (function settle() { for (let r = 0; r < 30; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const i = START.i + di, j = START.j + dj; if (K(i, j) === 's' && !O(i, j)) { H.x = i + 0.5; H.y = j + 0.5; H.z = L(i, j); return; } } })();
  const WADE = 'w', canStand = (i, j) => { const k = K(i, j); if (i < 2 || j < 2 || i > N - 3 || j > N - 3) return false; if (k === 'W' || k === 'l') return false; const o = O(i, j); return !(o && A.obj[o].block); };
  function canGo(fx, fy, tx, ty) {
    const a = [Math.floor(fx), Math.floor(fy)], b = [Math.floor(tx), Math.floor(ty)];
    if (a[0] === b[0] && a[1] === b[1]) return true;
    return canStand(b[0], b[1]) && Math.abs(L(b[0], b[1]) - L(a[0], a[1])) <= 1;                  // one step up or down, never two
  }
  const input = { x: 0, y: 0, run: false }, keys = {};
  function move(dt) {
    let sx = input.x, sy = input.y;
    if (keys.ArrowLeft || keys.a) sx -= 1; if (keys.ArrowRight || keys.d) sx += 1; if (keys.ArrowUp || keys.w) sy -= 1; if (keys.ArrowDown || keys.s) sy += 1;
    const m = Math.hypot(sx, sy); H.moving = m > 0.2; if (!H.moving) return;
    sx /= m; sy /= m;
    H.view = Math.abs(sy) >= Math.abs(sx) * 0.9 ? (sy < 0 ? 'back' : 'front') : (sx < 0 ? 'sideL' : 'side');
    /* the screen's right is one tile east and one south; the screen's down is one east and one north */
    const speed = (input.run || keys.Shift ? 7.5 : 4.5) * (K(Math.floor(H.x), Math.floor(H.y)) === WADE ? 0.6 : 1) * dt;
    const dx = (sx * 0.5 + sy) * 0.8944 * speed, dy = (-sx * 0.5 + sy) * 0.8944 * speed;          // so a step looks the same length whichever way it goes
    if (canGo(H.x, H.y, H.x + dx, H.y + dy)) { H.x += dx; H.y += dy; }
    else if (canGo(H.x, H.y, H.x + dx, H.y)) H.x += dx;
    else if (canGo(H.x, H.y, H.x, H.y + dy)) H.y += dy;
    else { H.moving = false; return; }
    H.walked += speed; H.step = Math.floor(H.walked * 2.2) & 1;
  }

  /* ---------------- drawing ---------------- */
  let frame = 0, drawn = 0;
  function draw() {
    const hi = Math.floor(H.x), hj = Math.floor(H.y);
    H.z += (L(hi, hj) - H.z) * 0.25;
    const camX = Math.round((H.x - H.y) * 16), camY = Math.round((H.x + H.y) * 8 - H.z * STEP) - 10;
    const ox = VW / 2 - camX, oy = VH / 2 - camY, wf = (frame >> 5) & 1;
    ctx.fillStyle = G.PAL[G.C.IN]; ctx.fillRect(0, 0, VW, VH);
    const e0 = Math.floor((camX - VW / 2) / 16) - 2, e1 = Math.ceil((camX + VW / 2) / 16) + 2;
    const d0 = Math.floor((camY - VH / 2) / 8) - 3, d1 = Math.ceil((camY + VH / 2) / 8) + 84;      // tall ground far down the screen still shows
    /* the tile the player is drawn with: a little toward the front of where he stands, so his feet are never cut */
    const pi = Math.floor(H.x + 0.3), pj = Math.floor(H.y + 0.3);
    const hx = Math.round((H.x - H.y) * 16) + ox, hy = Math.round((H.x + H.y) * 8 - H.z * STEP) + oy, hero = A.hero[H.view][H.moving ? H.step : 0];
    const bx = hx, by = hy - 10; let after = false; H.covered = false; drawn = 0;
    const wet = K(hi, hj) === WADE;
    for (let d = d0; d <= d1; d++) for (let e = e0; e <= e1; e++) {
      if ((d + e) & 1) continue;
      const i = (d + e) / 2, j = (d - e) / 2; if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const k = kind[j][i], lv = lev[j * N + i], X = e * 16 + ox, Y = d * 8 + oy - lv * STEP;
      if (Y > VH) continue;
      const dl = lv - L(i, j + 1), dr = lv - L(i + 1, j), deep = Math.max(dl, dr, 0);
      const o = obj[j * N + i], art = o && A.obj[o];
      if (Y + 16 + deep * STEP < 0 && !(art && art.tall && Y + 8 > -60)) { if (i === pi && j === pj) after = true; continue; }
      drawn++;
      if (k === 'p') {                            // the pier: the sea under it, two posts, then the planks
        ctx.drawImage(A.top(K(i + 2, j - 2) === 'W' || K(i - 2, j + 2) === 'W' ? 'W' : 'l', i, j, wf), X - 16, Y + lv * STEP);
        if (!((i + j) % 3)) { ctx.drawImage(A.obj.post.c, X - 8, Y + 10); ctx.drawImage(A.obj.post.c, X + 5, Y + 10); }
        ctx.drawImage(A.tops.p[0], X - 16, Y);
      } else {
        ctx.drawImage(A.top(k, i, j, wf), X - 16, Y);
        if (dl > 0 || dr > 0) {
          const mat = (k === 's' || k === 'e') ? 'sand' : (k === 'r' || deep >= 3) ? 'rock' : 'earth';
          for (let q = 0; q < dl; q++) ctx.drawImage(A.faces[mat].L, X - 16, Y + 8 + q * STEP);
          for (let q = 0; q < dr; q++) ctx.drawImage(A.faces[mat].R, X, Y + 8 + q * STEP);
        }
      }
      /* does this tile, drawn after the player, cover his middle? */
      if (after && !H.covered) {
        const ty = Y + 8 - Math.abs(bx - X) / 2;                                                    // the tile's top edge at the player's column
        if (Math.abs(bx - X) < 16 && by >= ty && by < Y + 16 + deep * STEP) H.covered = true;
        if (art && art.block && bx > X - art.ax + 2 && bx < X - art.ax + art.c.width - 2 && by > Y + 8 - art.ay + 3 && by < Y + 6) H.covered = true;
      }
      if (art) ctx.drawImage(art.c, X - art.ax, Y + 8 - art.ay);
      if (i === pi && j === pj) {
        ctx.globalAlpha = 0.28; ctx.fillStyle = G.PAL[G.C.IN]; ctx.fillRect(hx - 5, hy - 1, 10, 3); ctx.fillRect(hx - 3, hy - 2, 6, 5); ctx.globalAlpha = 1;   // his shadow
        if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(hx - 8, hy - 26, 16, 23); ctx.clip(); ctx.drawImage(hero, hx - 8, hy - 19); ctx.restore(); ctx.fillStyle = G.PAL[G.C.CR]; ctx.fillRect(hx - 5, hy - 3, 3, 1); ctx.fillRect(hx + 2, hy - 3, 3, 1); }   // wading: the sea hides his shins
        else ctx.drawImage(hero, hx - 8, hy - 22);
        after = true;
      }
    }
    if (H.covered) { ctx.globalAlpha = 0.45; ctx.drawImage(A.ghost[H.view][H.moving ? H.step : 0], hx - 8, hy - 22); ctx.globalAlpha = 1; }
  }

  /* ---------------- where am I ---------------- */
  const inside = (p, x, y) => { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if ((p[a][1] > y) !== (p[b][1] > y) && x < (p[b][0] - p[a][0]) * (y - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) c = !c; return c; };
  function place() {
    const k = K(Math.floor(H.x), Math.floor(H.y));
    if (k === 'p') return 'TAVUA: NORTH-EAST PIER';
    if (k === 'w') return 'THE WATER\'S EDGE';
    const z = P.zones.find(q => !/PIER/.test(q.name) && inside(q.shape, H.x, H.y)); if (z) return z.name;
    return k === 'g' ? 'TAVUA: THE GRASS HILLS' : 'TAVUA';
  }
  const elZone = document.getElementById('zone'), elInfo = document.getElementById('info'); let zoneNow = '', zoneNext = '', zoneFor = 0;
  function hud() {
    const z = place(); if (z === zoneNext) zoneFor++; else { zoneNext = z; zoneFor = 0; }
    if (zoneFor > 12 && z !== zoneNow) { zoneNow = z; elZone.textContent = z; elZone.classList.remove('show'); void elZone.offsetWidth; elZone.classList.add('show'); }
    elInfo.textContent = L(Math.floor(H.x), Math.floor(H.y)) + ' STEPS UP' + (H.covered ? '  (BEHIND)' : '');
  }

  /* ---------------- keys, and a stick wherever a thumb lands ---------------- */
  addEventListener('keydown', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  const pad = document.getElementById('pad'), knob = document.getElementById('knob'), ring = document.getElementById('ring'); let touch = null;
  pad.addEventListener('pointerdown', e => { touch = { id: e.pointerId, x: e.clientX, y: e.clientY }; pad.setPointerCapture(e.pointerId); ring.style.display = 'block'; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; knob.style.transform = 'translate(-50%,-50%)'; e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (!touch || e.pointerId !== touch.id) return; const dx = e.clientX - touch.x, dy = e.clientY - touch.y, m = Math.hypot(dx, dy); if (m < 10) { input.x = input.y = 0; } else { input.x = dx / m; input.y = dy / m; input.run = m > 70; } const c = Math.min(m, 46) / (m || 1); knob.style.transform = 'translate(calc(-50% + ' + dx * c + 'px), calc(-50% + ' + dy * c + 'px))'; });
  const lift = e => { if (touch && e.pointerId === touch.id) { touch = null; input.x = input.y = 0; input.run = false; ring.style.display = 'none'; } };
  pad.addEventListener('pointerup', lift); pad.addEventListener('pointercancel', lift);

  /* ---------------- go ---------------- */
  let last = 0;
  function tick(t) { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; move(dt); draw(); if (!(frame & 7)) hud(); frame++; requestAnimationFrame(tick); }
  requestAnimationFrame(tick);

  /* for tools and tests */
  window.ISO = {
    hero: H, n: N, input, level: L, kind: K, thing: O, place, frames: () => frame, drawn: () => drawn,
    put(i, j) { H.x = i + 0.5; H.y = j + 0.5; H.z = L(i, j); zoneFor = 99; },
    step(dt, n) { for (let q = 0; q < (n || 1); q++) move(dt); draw(); hud(); },
    stats() { let top = 0, cliffs = 0, land = 0, trees = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const l = lev[j * N + i]; if (l) { land++; top = Math.max(top, l); if (Math.abs(l - L(i + 1, j)) > 1 || Math.abs(l - L(i, j + 1)) > 1) cliffs++; } if (obj[j * N + i] && A.obj[obj[j * N + i]].tall) trees++; } return { land, highest_m: top / 2, cliff_edges: cliffs, trees, pictures: A.count }; }
  };
})();
