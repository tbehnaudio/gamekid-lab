/* maptable.js - STORY (Dev Room). The MAP TABLE: look down on any story's map and change it. Paint ground with tiles, move
   characters and things, add things from the library, take things away. Nothing in a story's files changes: every edit is a
   record laid over the story's own map when the story starts (src/map_edits.js lists the records), so deleting the records puts
   the story back exactly as its code made it. Edits are shared in the room at once and made permanent by tools/pull_sprites.js.

   HOW IT WORKS   The story's page is loaded quietly (the painter already does this), its own code builds its maps, and this screen draws
   them with that page's own tiles and sprites. Changes are collected in memory (UNDO steps back) and written when you SAVE.
   MODES (tap the word at the top, or MENU)
     MOVE    A on a character, a thing, or a piece of furniture drawn into the map (a desk, the piano) picks it up, move the cursor, A puts it down, B puts it back.
     PAINT   A paints the brush tile under the cursor. B chooses the brush: the story's own tiles and the shared pictures (16x16).
     ADD     A puts the brush thing at the cursor. B chooses it from the library (design records) and from every story's characters and
             things. Choosing one that only lives in a story first publishes it to the library, then uses that (DESIGN.md, "The library goal").
     REMOVE  A takes the thing under the cursor away (a story's own thing is hidden, not deleted).
   Phone: tap a square to put the cursor there and do A. */
(function () {
  'use strict';
  const G = window.G, C = G.C, E = G.editor;
  const VW = 10, VH = 8, TOP = 11;                              // tiles in view; the map begins under the 11-dot bar
  const MODES = ['MOVE', 'PAINT', 'ADD', 'REMOVE'], DIRS = ['down', 'left', 'up', 'right'];
  const stamp = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const copy = o => JSON.parse(JSON.stringify(o));
  let V = null;                                                  // the map being edited
  const blit = (c, x, y, w, h) => { const was = G.ctx.imageSmoothingEnabled; G.ctx.imageSmoothingEnabled = false; if (w) G.ctx.drawImage(c, x, y, w, h); else G.ctx.drawImage(c, x, y); G.ctx.imageSmoothingEnabled = was; };
  const fit = (c, box) => { const k = Math.min(box / c.width, box / c.height), n = k >= 1 ? Math.floor(k) : k; return [Math.max(1, Math.round(c.width * n)), Math.max(1, Math.round(c.height * n))]; };
  const stories = () => E.api.stories.filter(s => !s.dynamic && !s.all);
  const outline = (x, y, w, h, c) => { G.rect(x, y, w, 1, c); G.rect(x, y + h - 1, w, 1, c); G.rect(x, y, 1, h, c); G.rect(x + w - 1, y, 1, h, c); };

  /* ---------- what is on the map right now ---------- */
  const tileId = (x, y) => { const r = V.ed.rows[y]; return r && r[x] != null ? r[x] : V.map.t[y][x]; };
  const tilePic = id => id.charAt(0) === '@' ? (G.tiles[id] || (G.libTile(id) && G.tiles[id]) || G.tiles['.']) : (V.fw.tiles[id] || V.fw.tiles['.'] || G.tiles['.']);
  const solidTile = id => id.charAt(0) === '@' ? /!$/.test(id) : V.fw.SOLID.has(id);
  /* things: the story's own (from its NPC list, with any move on top) and the added ones */
  function things() {
    const out = [];
    V.defs.forEach(d => {
      const o = V.ed.obj[d.id]; if (o && o.hide) return;
      out.push({ kind: 'def', id: d.id, style: V.fw.STYLES[d.style], x: o ? o.x : d.x, y: o ? o.y : d.y, dir: o ? o.dir : d.dir, fw: true });
    });
    Object.keys(V.ed.add).forEach(k => { const a = V.ed.add[k], st = G.libStyle(a.design); if (st) out.push({ kind: 'add', id: k, style: st, x: a.x, y: a.y, dir: a.dir, fw: false }); });
    return out;
  }
  const gOf = t => t.fw ? V.fw : G;
  const footOf = t => gOf(t).footOf(t.style);
  const picOf = t => { try { return gOf(t).sprite(t.style, t.dir, 0); } catch (e) { return G.makeCanvas(16, 16).c; } };
  const tilesOf = t => footOf(t).blocks.map(b => [t.x + b[0], t.y + b[1]]);
  const thingAt = (x, y) => things().filter(t => tilesOf(t).some(b => b[0] === x && b[1] === y)).sort((a, b) => b.y - a.y)[0];
  /* is this spot a problem for a thing? (outside the map, a wall, or another thing in the way) */
  function problem(t, skip) {
    const others = things().filter(o => o.kind !== t.kind || o.id !== t.id), bl = tilesOf(t);
    for (const [x, y] of bl) {
      if (x < 0 || y < 0 || x >= V.map.w || y >= V.map.h) return 'OUTSIDE';
      if (solidTile(tileId(x, y))) return 'BLOCKED';
      if (others.some(o => tilesOf(o).some(b => b[0] === x && b[1] === y))) return 'IN THE WAY';
    }
    return '';
  }

  /* ---------- drawing ---------- */
  function draw() {
    if (!V || V.hide) return;
    G.rect(0, 0, 160, 144, C.IN);
    const cx = V.cam.x * 16, cy = V.cam.y * 16;
    for (let j = 0; j < VH; j++) for (let i = 0; i < VW; i++) {
      const x = V.cam.x + i, y = V.cam.y + j;
      if (x < V.map.w && y < V.map.h) G.ctx.drawImage(tilePic(tileId(x, y)), i * 16, TOP + j * 16);
    }
    const ts = things(); if (V.carry && V.carry.kind !== 'tile') { const c = ts.find(t => t.kind === V.carry.kind && t.id === V.carry.id); if (c) { c.x = V.cur.x; c.y = V.cur.y; c.dir = V.carry.dir; } }
    ts.sort((a, b) => a.y - b.y).forEach(t => {
      const f = footOf(t), pic = picOf(t), ex = t.x * 16 - f.ox - cx, ey = TOP + t.y * 16 - f.oy - cy;
      if (ex + pic.width < 0 || ey + pic.height < TOP || ex > 160 || ey > 144) return;
      if (V.carry && t.kind === V.carry.kind && t.id === V.carry.id) G.ctx.globalAlpha = 0.75;
      G.ctx.drawImage(pic, ex, ey); G.ctx.globalAlpha = 1;
    });
    const tc = V.carry && V.carry.kind === 'tile' ? V.carry : null;
    if (tc) { const bad = tileProblem(); tc.cells.forEach(([dx, dy, ch]) => { const sx = (V.cur.x + dx - V.cam.x) * 16, sy = TOP + (V.cur.y + dy - V.cam.y) * 16; G.ctx.globalAlpha = 0.8; G.ctx.drawImage(tilePic(ch), sx, sy); G.ctx.globalAlpha = 1; outline(sx, sy, 16, 16, bad ? C.RB : C.EM); }); V.warn = bad; }
    const held = tc ? null : V.carry ? ts.find(t => t.kind === V.carry.kind && t.id === V.carry.id) : (V.mode === 'ADD' && V.thing ? { kind: 'ghost', id: 'g', style: V.thing.style, x: V.cur.x, y: V.cur.y, dir: 'down', fw: false } : null);
    if (held) {
      const bad = problem(held);
      tilesOf(held).forEach(([x, y]) => { const sx = (x - V.cam.x) * 16, sy = TOP + (y - V.cam.y) * 16; outline(sx, sy, 16, 16, bad ? C.RB : C.EM); });
      if (V.mode === 'ADD' && !V.carry) { const f = footOf(held), pic = picOf(held); G.ctx.globalAlpha = 0.6; G.ctx.drawImage(pic, held.x * 16 - f.ox - cx, TOP + held.y * 16 - f.oy - cy); G.ctx.globalAlpha = 1; }
      V.warn = bad;
    } else if (!tc) V.warn = '';
    if (V.mode === 'PAINT' && V.brush) { const sx = (V.cur.x - V.cam.x) * 16, sy = TOP + (V.cur.y - V.cam.y) * 16; G.ctx.globalAlpha = 0.6; G.ctx.drawImage(tilePic(V.brush), sx, sy); G.ctx.globalAlpha = 1; }
    const sx = (V.cur.x - V.cam.x) * 16, sy = TOP + (V.cur.y - V.cam.y) * 16;
    if ((G.tick >> 3) & 1) outline(sx, sy, 16, 16, C.AM);
    // the bar
    G.rect(0, 0, 160, 11, C.IN);
    G.text(V.mode, 3, 2, C.AM);
    const info = V.carry ? 'CARRYING ' + (V.carry.name || '') : V.mode === 'PAINT' ? 'BRUSH ' + (V.brushName || '') : V.mode === 'ADD' ? 'THING ' + (V.thing ? V.thing.label : 'B PICKS') : V.cur.x + ',' + V.cur.y;
    G.text(info.slice(0, 15), 40, 2, V.warn ? C.RB : C.CR);
    G.text(V.warn || (V.dirty ? 'UNSAVED' : ''), 160 - 6 * 9 - 3, 2, V.warn ? C.RB : C.AM);
  }
  G.overlays.push(draw);

  /* ---------- the changes ---------- */
  const snap = () => { V.undo.push(copy(V.ed)); if (V.undo.length > 40) V.undo.shift(); V.dirty = true; };
  function setTile(x, y, ch) {
    if (x < 0 || y < 0 || x >= V.map.w || y >= V.map.h || tileId(x, y) === ch) return;
    const row = V.ed.rows[y] = V.ed.rows[y] || {};
    if (ch === V.map.t[y][x]) delete row[x]; else row[x] = ch;
    if (!Object.keys(row).length) delete V.ed.rows[y];
  }
  const paintAt = (x, y) => { if (V.brush) setTile(x, y, V.brush); };
  /* a piece of furniture that is drawn into the map as tiles: one tile, or the story's two-tile pieces (fw.TILE_PIECES) together */
  function pieceAt(x, y) {
    const id = tileId(x, y); if (id.charAt(0) === '@') return null;
    const pieces = V.fw.TILE_PIECES || [];
    for (const rows of pieces) for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== id) continue;
      const ax = x - c, ay = y - r; let ok = true; const cells = [];
      for (let j = 0; j < rows.length && ok; j++) for (let i = 0; i < rows[j].length; i++) { if (tileId(ax + i, ay + j) !== rows[j][i]) { ok = false; break; } cells.push([ax + i - x, ay + j - y, rows[j][i]]); }
      if (ok) return cells;
    }
    return (V.fw.TILE_OBJECTS && V.fw.TILE_OBJECTS[id]) || (V.fw.TILE_MOVABLE || '').indexOf(id) >= 0 ? [[0, 0, id]] : null;
  }
  /* what is under a lifted piece: the most common tile around it */
  function floorFor(x, y, cells) {
    const own = new Set(cells.map(c => (x + c[0]) + ',' + (y + c[1]))), n = {};
    cells.forEach(c => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const tx = x + c[0] + i, ty = y + c[1] + j; if (own.has(tx + ',' + ty) || tx < 0 || ty < 0 || tx >= V.map.w || ty >= V.map.h) continue;
      const t = tileId(tx, ty); if (V.fw.TILE_OBJECTS && V.fw.TILE_OBJECTS[t]) continue; n[t] = (n[t] || 0) + 1;
    } });
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || V.map.t[y][x];
  }
  function tileProblem() {
    const c = V.carry; let bad = '';
    c.cells.forEach(([dx, dy]) => { const x = V.cur.x + dx, y = V.cur.y + dy; if (x < 0 || y < 0 || x >= V.map.w || y >= V.map.h) bad = 'OUTSIDE'; else if (!bad && (solidTile(tileId(x, y)) || (V.fw.TILE_OBJECTS && V.fw.TILE_OBJECTS[tileId(x, y)]))) bad = 'COVERS'; });
    return bad;
  }
  function putBack() { if (V.carry && V.carry.kind === 'tile' && V.undo.length) V.ed = V.undo.pop(); V.carry = null; }
  async function act() {
    if (V.busy) return; V.busy = true; try { await act1(); } finally { if (V) V.busy = false; }
  }
  async function act1() {
    const { x, y } = V.cur;
    if (V.mode === 'MOVE') {
      if (V.carry && V.carry.kind === 'tile') {
        const bad = tileProblem(); if (bad === 'OUTSIDE') { G.toast('OUTSIDE THE MAP'); return; }
        V.carry.cells.forEach(([dx, dy, ch]) => setTile(x + dx, y + dy, ch)); V.dirty = true; V.carry = null; G.toast(bad ? 'PUT DOWN. NOTE: IT COVERS SOMETHING' : 'PUT DOWN');
      } else if (V.carry) {
        const t = things().find(q => q.kind === V.carry.kind && q.id === V.carry.id); if (!t) { V.carry = null; return; }
        t.x = x; t.y = y; t.dir = V.carry.dir;
        if (problem(t) === 'OUTSIDE') { G.toast('OUTSIDE THE MAP'); return; }
        snap();
        if (t.kind === 'def') V.ed.obj[t.id] = { x, y, dir: t.dir }; else { V.ed.add[t.id].x = x; V.ed.add[t.id].y = y; V.ed.add[t.id].dir = t.dir; }
        const p = problem(t); V.carry = null; G.toast(p ? 'PUT DOWN. NOTE: ' + p : 'PUT DOWN');
      } else {
        const t = thingAt(x, y);
        if (!t) {
          const cells = pieceAt(x, y); if (!cells) { G.toast('NOTHING HERE TO PICK UP'); return; }
          snap(); const fl = floorFor(x, y, cells); cells.forEach(([dx, dy]) => setTile(x + dx, y + dy, fl));
          V.carry = { kind: 'tile', cells, dir: 'down', name: cells[0][2] === cells[cells.length - 1][2] || cells.length === 1 ? 'TILE ' + cells[0][2] : 'PIECE' }; return;
        }
        V.carry = { kind: t.kind, id: t.id, dir: t.dir, name: t.style.id.replace(/^lib_/, '').toUpperCase(), from: { x: t.x, y: t.y } }; V.cur.x = t.x; V.cur.y = t.y;
      }
    } else if (V.mode === 'PAINT') {
      if (!V.brush) { await chooseBrush(); return; }
      snap(); paintAt(x, y);
    } else if (V.mode === 'ADD') {
      if (!V.thing) { await chooseThing(); return; }
      const t = { kind: 'add', id: 'new', style: V.thing.style, x, y, dir: 'down', fw: false };
      if (problem(t) === 'OUTSIDE') { G.toast('OUTSIDE THE MAP'); return; }
      snap(); V.ed.add[stamp()] = { design: V.thing.libId, x, y, dir: 'down' }; const p = problem(t); if (p) G.toast('PLACED. NOTE: ' + p);
    } else if (V.mode === 'REMOVE') {
      const t = thingAt(x, y); if (!t) { G.toast('NOTHING HERE'); return; }
      snap(); if (t.kind === 'def') V.ed.obj[t.id] = { hide: true }; else delete V.ed.add[t.id]; G.toast('TAKEN AWAY');
    }
  }
  async function cancel() {                                     // B
    if (V.busy) return true; V.busy = true; try { return await cancel1(); } finally { if (V) V.busy = false; }
  }
  async function cancel1() {
    if (V.carry) { if (V.carry.kind === 'tile') putBack(); else V.carry = null; G.toast('PUT BACK'); return true; }
    if (V.mode === 'PAINT') { await chooseBrush(); return true; }
    if (V.mode === 'ADD') { await chooseThing(); return true; }
    return false;
  }
  function turn() {
    if (V.carry && V.carry.kind === 'tile') return;
    if (V.carry) { V.carry.dir = DIRS[(DIRS.indexOf(V.carry.dir) + 1) % 4]; return; }
    const t = thingAt(V.cur.x, V.cur.y); if (!t) { G.toast('NOTHING HERE TO TURN'); return; }
    snap(); const d = DIRS[(DIRS.indexOf(t.dir) + 1) % 4];
    if (t.kind === 'def') V.ed.obj[t.id] = { x: t.x, y: t.y, dir: d }; else V.ed.add[t.id].dir = d;
  }

  /* ---------- pickers: a grid of little pictures, a bar to change where they come from ---------- */
  /* sources: [{ name, items: [{ id, label, pic() }] }] -> { source, item } or null */
  async function grid(title, sources, at) {
    V.hide = true; let si = at ? at.si : Math.max(0, sources.findIndex(x => x.items.length)), sel = at ? at.sel : 0, focus = 0, pick = null, res;
    const COLS = 7, ROWS = 5, PITCH = 22;
    const cur = () => sources[si].items;
    const ov = () => {
      G.rect(0, 0, 160, 144, C.LV); G.rect(0, 0, 160, 11, C.IN); G.text(title.slice(0, 26), 3, 2, C.CR);
      G.rect(4, 14, 152, 10, focus === 0 ? C.AM : C.PW); G.text('<', 6, 15, C.IN); G.text('>', 150, 15, C.IN);
      const nm = sources[si].name.slice(0, 22); G.text(nm, 80 - nm.length * 3, 15, C.IN);
      const it = cur(), pg = Math.floor(sel / (COLS * ROWS));
      for (let k = 0; k < COLS * ROWS; k++) {
        const i = pg * COLS * ROWS + k; if (i >= it.length) break;
        const x = 4 + (k % COLS) * PITCH, y = 28 + Math.floor(k / COLS) * PITCH, on = focus === 1 && i === sel;
        G.rect(x - 1, y - 1, 20, 20, on ? C.AM : C.PW); G.rect(x, y, 18, 18, C.CR);
        const p = it[i].pic(), z = fit(p, 16); blit(p, x + 1 + ((16 - z[0]) >> 1), y + 1 + ((16 - z[1]) >> 1), z[0], z[1]);
      }
      if (!it.length) G.textCenter('NOTHING HERE', 70, C.PW);
      else G.text((it[sel] ? it[sel].label : '').slice(0, 17), 3, 134, C.IN);
      if (it.length > COLS * ROWS) G.text((pg + 1) + '/' + Math.ceil(it.length / (COLS * ROWS)), 130, 134, C.PW);
    };
    G.overlays.push(ov);
    const cv = document.getElementById('screen'), rect = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
    const onTap = e => {
      e.stopImmediatePropagation(); e.preventDefault(); const [x, y] = rect(e);
      if (y >= 14 && y < 24) { si = (si + (x < 80 ? -1 : 1) + sources.length) % sources.length; sel = 0; focus = 0; return; }
      const pg = Math.floor(sel / (COLS * ROWS)), c = Math.floor((x - 4) / PITCH), r = Math.floor((y - 28) / PITCH), i = pg * COLS * ROWS + r * COLS + c;
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS && i < cur().length) { if (i === sel && focus === 1) pick = i; sel = i; focus = 1; }
    };
    cv.addEventListener('pointerup', onTap, true);
    G.input.clear();
    try {
      while (res === undefined) {
        await G.frame(); const b = G.input.pop(), n = cur().length;
        if (V) V.gridName = sources[si].name;
        if (pick != null) { res = { source: si, item: cur()[pick], at: { si, sel } }; break; }
        if (b === 'b') res = null;
        else if (b === 'a') { if (focus === 0) focus = 1; else if (n) res = { source: si, item: cur()[sel], at: { si, sel } }; }
        else if (b === 'left') { if (focus === 0) { si = (si + sources.length - 1) % sources.length; sel = 0; } else if (sel > 0) sel--; }
        else if (b === 'right') { if (focus === 0) { si = (si + 1) % sources.length; sel = 0; } else if (sel < n - 1) sel++; }
        else if (b === 'up') { if (focus === 1) { if (sel >= COLS) sel -= COLS; else focus = 0; } }
        else if (b === 'down') { if (focus === 0) focus = 1; else if (sel + COLS < n) sel += COLS; else if (sel < n - 1 && Math.floor(sel / COLS) < Math.floor((n - 1) / COLS)) sel = n - 1; }
      }
    } finally {
      cv.removeEventListener('pointerup', onTap, true); const i = G.overlays.indexOf(ov); if (i >= 0) G.overlays.splice(i, 1); V.hide = false; G.input.clear();
    }
    return res;
  }

  const tileSources = () => {
    const fw = V.fw, ids = fw.tileChars ? fw.tileChars() : [];
    const used = {}; V.map.t.forEach(r => r.forEach(t => { used[t] = 1; }));
    Object.keys(used).forEach(t => { if (ids.indexOf(t) < 0 && fw.tiles[t]) ids.push(t); });
    const own = ids.filter(t => fw.tiles[t]).map(t => ({ id: t, label: 'TILE ' + t + (fw.SOLID.has(t) ? ' (BLOCKS)' : ''), pic: () => fw.tiles[t] }));
    const lib = Object.keys(G.DRAWN).filter(k => /^lib\//.test(k) && G.DRAWN[k].charAt(0) !== '@').sort().filter(k => { const g = G.rowsToGrid(G.DRAWN[k]); return g.length === 16 && g[0].length === 16; })
      .map(k => ({ id: '@' + k, label: k.slice(4).toUpperCase() + ' (SHARED)', pic: () => G.drawnCanvas(G.DRAWN[k]) }));
    return [{ name: 'THIS STORY\'S TILES', items: own }, { name: 'SHARED PICTURES', items: lib, shared: true }];
  };
  async function chooseBrush() {
    const src = tileSources(), r = await grid('CHOOSE A TILE', src, V.brushAt);
    if (!r) return; V.brushAt = r.at;
    let id = r.item.id;
    if (src[r.source].shared) { const j = await G.boxMenu(['WALK THROUGH IT', 'IT BLOCKS THE WAY', '-', 'BACK'], { title: r.item.label }); if (j < 0 || j === 3) return; if (j === 1) id += '!'; G.libTile(id); }
    V.brush = id; V.brushName = r.item.label.replace(/ \(.*/, '').slice(0, 9);
  }
  /* things: the library first, then every story's own people and things (using one publishes it to the library) */
  async function thingSources() {
    const lib = G.libDesignIds().map(id => ({ id, label: id.toUpperCase() + ' (LIBRARY)', libId: id, pic: () => { const st = G.libStyle(id); return G.sprite(st, 'down', 0); } }));
    const mk = (s, e) => ({ id: e.style.id, label: e.label || e.id, story: s, style: e.style, pic: () => s.win.G.sprite(e.style, 'down', 0) });
    const world = [], out = [], who = [];
    for (const s of stories()) {
      const cat = E.api.catOf(s) || []; if (!cat.length) continue;
      cat.filter(e => e.group === 'WORLD' && e.style && G.designRecord(e.style)).forEach(e => world.push(mk(s, e)));
      const ppl = cat.filter(e => e.group === 'PEOPLE' && e.style && G.designRecord(e.style)).map(e => mk(s, e));
      if (ppl.length) who.push({ name: 'PEOPLE: ' + s.name.slice(0, 14), items: ppl });
    }
    /* pictures: the shared ones (painter's lib/), and every story's tiles and items, which become shared pictures the moment you use one */
    const pics = Object.keys(G.DRAWN).filter(k => /^lib\//.test(k) && G.drawnRows(k) && k.length - 4 <= 16).sort()
      .map(k => ({ kind: 'pic', name: k.slice(4), label: k.slice(4).toUpperCase(), pic: () => G.drawnCanvas(G.DRAWN[k]) }));
    const raws = (s, grp) => (E.api.catOf(s) || []).filter(e => e.group === grp && e.cells && e.cells[0] && e.cells[0].raw)
      .map(e => ({ kind: 'raw', story: s, label: (e.label || e.id), pic: () => { try { return e.cells[0].raw(); } catch (x) { return G.makeCanvas(8, 8).c; } } }));
    const tiles = stories().map(s => ({ name: 'TILES: ' + s.name.slice(0, 14), items: raws(s, 'TILES') })).filter(x => x.items.length);
    const things = []; stories().forEach(s => raws(s, 'ITEMS').forEach(i => { i.label = i.label + ' (' + s.name.slice(0, 8) + ')'; things.push(i); }));
    /* furniture drawn from tile art (the Dev Room's easel, piano...) has no recipe the library could store, so only its LOOK can be shared: a picture prop with no action */
    const looks = []; stories().forEach(s => (E.api.catOf(s) || []).filter(e => e.group === 'WORLD' && e.style && e.style.template === 'tilepic' && e.cells && e.cells[0] && e.cells[0].raw)
      .forEach(e => looks.push({ kind: 'raw', story: s, label: e.label || e.id, pic: () => { try { return e.cells[0].raw(); } catch (x) { return G.makeCanvas(16, 16).c; } } })));
    out.push({ name: 'FURNITURE, HOUSES, PLANTS', items: world }, { name: 'FURNITURE LOOKS (NO ACTION)', items: looks }, { name: 'LIBRARY', items: lib }, { name: 'SHARED PICTURES', items: pics }, ...who, ...tiles, { name: 'ITEMS: ALL STORIES', items: things });
    return out;
  }
  async function chooseThing() {
    V.hide = true; G.toast('READING THE LIBRARIES'); await Promise.all(stories().map(s => E.api.waitCat(E.api.stories.indexOf(s)))); V.hide = false;
    const src = await thingSources(), r = await grid('CHOOSE A THING', src, V.thingAt);
    if (!r) return; V.thingAt = r.at;
    let it = r.item;
    if (it.kind === 'pic' || it.kind === 'raw') {                // a picture becomes a prop: shared picture first (if it only lives in a story), then a library design pointing at it
      let name = it.name;
      if (it.kind === 'raw') {
        const g = G.canvasToGrid(it.pic()); if (!g.some(r => r.some(c => c >= 0))) { G.toast('THAT PICTURE IS EMPTY'); return; }
        const rows = G.gridToRows(g); let h = 2166136261; for (const ch of rows) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
        name = (it.story.id || 'story').replace(/[^a-z0-9]/g, '').slice(0, 6) + '-' + (h >>> 0).toString(16).slice(0, 6);
        if (G.drawnRows('lib/' + name) !== rows) { if (G.drawnRows('lib/' + name)) { G.toast('NAME TAKEN'); return; } E.api.put('lib/' + name, rows); G.toast('ADDED TO THE LIBRARY: ' + name.toUpperCase()); }
      }
      V.hide = true; const j = await G.boxMenu(['WALK THROUGH IT', 'IT BLOCKS THE WAY', '-', 'BACK'], { title: it.label.slice(0, 22) }); V.hide = false;
      if (j !== 0 && j !== 1) return;
      const did = name + (j ? '-b' : '-w'); if (!G.DRAWN['design/' + did]) E.api.put('design/' + did, 'template=prop;pic=' + name + ';solid=' + (j ? 'true' : 'false'));
      const st = G.libStyle(did); if (!st) { G.toast('THAT PICTURE CANNOT BE USED'); return; }
      V.thing = { libId: did, style: st, label: it.label.replace(/ \(.*/, '').slice(0, 9) }; return;
    }
    if (!it.libId) {                                             // lives only in a story: publish to the library, then use that
      const rec = G.designRecord(it.style);
      let id = G.libDesignIds().find(k => G.DRAWN['design/' + k] === rec);
      if (!id) { id = (it.label || it.style.id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) || 'design'; let n = id, i = 2; while (G.DRAWN['design/' + n]) n = id + '-' + (i++); id = n; E.api.put('design/' + id, rec); G.toast('ADDED TO THE LIBRARY: ' + id.toUpperCase()); }
      it = { libId: id, label: id.toUpperCase() };
    }
    const st = G.libStyle(it.libId); if (!st) { G.toast('THAT DESIGN CANNOT BE USED'); return; }
    V.thing = { libId: it.libId, style: st, label: it.label.replace(/ \(.*/, '').slice(0, 9) };
  }

  /* ---------- saving ---------- */
  const rowVal = row => Object.keys(row).map(Number).sort((a, b) => a - b).map(x => x + ':' + row[x]).join(';');
  function save() {
    if (V.carry && V.carry.kind === 'tile') putBack();
    const P = 'map/' + V.s.id + '/' + V.id + '/'; let n = 0;
    const set = (k, v) => { if ((G.DRAWN[k] || '') !== v) { E.api.put(k, v); n++; } };
    for (let y = 0; y < V.map.h; y++) set(P + 'row/' + y, V.ed.rows[y] ? rowVal(V.ed.rows[y]) : '');
    V.defs.forEach(d => { const o = V.ed.obj[d.id]; set(P + 'obj/' + d.id, !o ? '' : o.hide ? 'hide' : (o.x === d.x && o.y === d.y && o.dir === d.dir) ? '' : o.x + '|' + o.y + '|' + o.dir); });
    Object.keys(G.DRAWN).filter(k => k.indexOf(P + 'add/') === 0 && !V.ed.add[k.slice((P + 'add/').length)]).forEach(k => set(k, ''));
    Object.keys(V.ed.add).forEach(s => { const a = V.ed.add[s]; set(P + 'add/' + s, a.design + '|' + a.x + '|' + a.y + '|' + a.dir); });
    V.dirty = false; G.toast(n ? 'SAVED ' + n + ' CHANGES. SHOWN WHEN THE STORY STARTS' : 'NOTHING NEW TO SAVE');
  }
  function load() {                                             // the edits already saved for this map
    const P = 'map/' + V.s.id + '/' + V.id + '/', ed = { rows: {}, obj: {}, add: {} };
    Object.keys(G.DRAWN).filter(k => k.indexOf(P) === 0).forEach(k => {
      const f = k.slice(P.length).split('/'), v = G.DRAWN[k];
      if (f[0] === 'row') { const row = {}; v.split(';').forEach(p => { const i = p.indexOf(':'); row[+p.slice(0, i)] = p.slice(i + 1); }); ed.rows[+f[1]] = row; }
      else if (f[0] === 'obj') { if (v === 'hide') ed.obj[f[1]] = { hide: true }; else { const a = v.split('|'); ed.obj[f[1]] = { x: +a[0], y: +a[1], dir: a[2] }; } }
      else if (f[0] === 'add') { const a = v.split('|'); ed.add[f[1]] = { design: a[0], x: +a[1], y: +a[2], dir: a[3] }; }
    });
    return ed;
  }

  /* ---------- the menu ---------- */
  async function menu() {
    if (V.carry && V.carry.kind === 'tile') putBack();
    V.hide = true;
    try {
      while (true) {
        const hid = V.defs.filter(d => V.ed.obj[d.id] && V.ed.obj[d.id].hide);
        const rows = ['MODE: ' + V.mode, 'TURN THIS THING', 'UNDO' + (V.undo.length ? '' : ' (NOTHING YET)'), 'SAVE', hid.length ? 'BRING BACK TAKEN THINGS' : null, 'CLEAR MY CHANGES', '-', 'LEAVE THE TABLE', 'KEEP WORKING'].filter(Boolean);
        const i = await G.boxMenu(rows, { title: V.s.name.slice(0, 12) + ' ' + V.id.toUpperCase().slice(0, 12) });
        const t = i < 0 ? 'KEEP WORKING' : rows[i];
        if (t.indexOf('MODE') === 0) { if (V.carry) putBack(); V.mode = MODES[(MODES.indexOf(V.mode) + 1) % 4]; continue; }
        V.hide = false;
        if (t === 'TURN THIS THING') turn();
        else if (t.indexOf('UNDO') === 0 && V.undo.length) V.ed = V.undo.pop();
        else if (t === 'SAVE') save();
        else if (t === 'BRING BACK TAKEN THINGS') { V.hide = true; const j = await G.boxMenu(hid.map(d => d.id.toUpperCase()).concat('-', 'BACK'), { title: 'TAKEN THINGS' }); V.hide = false; if (j >= 0 && j < hid.length) { snap(); delete V.ed.obj[hid[j].id]; } }
        else if (t === 'CLEAR MY CHANGES') { V.hide = true; const j = await G.boxMenu(['YES, CLEAR MY CHANGES TO THIS MAP', 'NO'], { title: 'ARE YOU SURE?' }); V.hide = false; if (j === 0) { snap(); V.ed = { rows: {}, obj: {}, add: {} }; } }
        else if (t === 'LEAVE THE TABLE') { await leave(); }
        return;
      }
    } finally { V.hide = false; }
  }
  async function leave() {
    if (V.dirty) {
      V.hide = true; const j = await G.boxMenu(['SAVE AND LEAVE', 'LEAVE, THROW AWAY CHANGES', 'STAY'], { title: 'UNSAVED CHANGES' }); V.hide = false;
      if (j === 0) save(); else if (j !== 1) return;
    }
    V.done = true;
  }

  /* ---------- the loop ---------- */
  const at = e => { const r = document.getElementById('screen').getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  let dragging = false;
  const tileFromXY = (x, y) => ({ x: V.cam.x + Math.floor(x / 16), y: V.cam.y + Math.floor((y - TOP) / 16) });
  const onDown = e => {
    if (!V || V.hide) return; e.stopImmediatePropagation(); e.preventDefault();
    const [x, y] = at(e);
    if (y < TOP) { if (x > 110) V.wantMenu = true; else { if (V.carry) { G.toast('PUT IT DOWN FIRST (B PUTS IT BACK)'); return; } V.mode = MODES[(MODES.indexOf(V.mode) + 1) % 4]; } return; }
    const t = tileFromXY(x, y); if (t.x >= V.map.w || t.y >= V.map.h || t.x < 0 || t.y < 0) return;
    V.cur.x = t.x; V.cur.y = t.y; dragging = V.mode === 'PAINT' && !!V.brush; if (dragging) V.snapped = false; act();
  };
  const onMove = e => { if (!V || V.hide || !dragging) return; const [x, y] = at(e); if (y < TOP) return; const t = tileFromXY(x, y); if (t.x !== V.cur.x || t.y !== V.cur.y) { V.cur.x = Math.max(0, Math.min(V.map.w - 1, t.x)); V.cur.y = Math.max(0, Math.min(V.map.h - 1, t.y)); paintAt(V.cur.x, V.cur.y); V.dirty = true; } };
  const onUp = e => { if (V && dragging) { dragging = false; e.stopImmediatePropagation(); } };

  async function edit(s, id) {
    const fw = s.win.G, maps = fw.buildMaps(), map = maps[id];
    V = { s, fw, id, map, defs: (fw.NPC_DEFS || []).filter(d => d.map === id), cam: { x: 0, y: 0 }, cur: { x: 0, y: 0 }, mode: 'MOVE', carry: null, brush: null, thing: null, undo: [], dirty: false, hide: false, done: false, warn: '' };
    V.ed = load();
    const st = fw.START && fw.START.map === id ? fw.START : null; if (st) { V.cur.x = st.x || 0; V.cur.y = st.y || 0; }
    document.getElementById('screen').addEventListener('pointerdown', onDown, true); document.getElementById('screen').addEventListener('pointermove', onMove, true); document.getElementById('screen').addEventListener('pointerup', onUp, true);
    G.input.clear(); let rep = 0, last = null;
    try {
      while (!V.done) {
        await G.frame();
        V.cam.x = Math.max(0, Math.min(Math.max(0, map.w - VW), V.cur.x - (VW >> 1))); V.cam.y = Math.max(0, Math.min(Math.max(0, map.h - VH), V.cur.y - (VH >> 1)));
        if (V.wantMenu) { V.wantMenu = false; await menu(); continue; }
        const b = G.input.pop();
        if (b === 'start') { await menu(); continue; }
        if (b === 'a') { await act(); continue; }
        if (b === 'b') { if (!(await cancel())) await leave(); continue; }
        const d = G.input.heldDir() || null;
        if (!d && (b === 'left' || b === 'right' || b === 'up' || b === 'down')) {       // a tap too quick to be seen as held
          V.cur.x = Math.max(0, Math.min(map.w - 1, V.cur.x + (b === 'left' ? -1 : b === 'right' ? 1 : 0))); V.cur.y = Math.max(0, Math.min(map.h - 1, V.cur.y + (b === 'up' ? -1 : b === 'down' ? 1 : 0)));
        }
        if (d) {
          if (d !== last) { rep = 0; last = d; } else rep++;
          if (rep === 0 || (rep > 14 && rep % 3 === 0)) {
            const dx = d === 'left' ? -1 : d === 'right' ? 1 : 0, dy = d === 'up' ? -1 : d === 'down' ? 1 : 0;
            V.cur.x = Math.max(0, Math.min(map.w - 1, V.cur.x + dx)); V.cur.y = Math.max(0, Math.min(map.h - 1, V.cur.y + dy));
            if (V.mode === 'PAINT' && V.brush && G.input.held('a')) { paintAt(V.cur.x, V.cur.y); V.dirty = true; }
          }
        } else { last = null; rep = 0; }
      }
    } finally {
      document.getElementById('screen').removeEventListener('pointerdown', onDown, true); document.getElementById('screen').removeEventListener('pointermove', onMove, true); document.getElementById('screen').removeEventListener('pointerup', onUp, true);
      V = null; G.input.clear();
    }
  }

  G.mapTable = {
    state: () => V && { grid: V.gridName, thing: V.thing && V.thing.libId, brush: V.brush, id: V.id, mode: V.mode, cur: V.cur, carry: V.carry, ed: V.ed, dirty: V.dirty },
    /* straight to one map of one story, with no lists to pick from (a story's pause menu comes in this way: G.devMapEntry, src/map_edits.js) */
    async open(storyId, mapId, at) {
      const s = stories().find(q => q.id === storyId), idx = E.api.stories.indexOf(s);
      if (!s) { G.toast('NO SUCH STORY'); return false; }
      G.toast('LOADING ' + s.name);
      if (!(await E.api.waitCat(idx)) || !s.win || !s.win.G) { G.toast('CANNOT READ THAT STORY'); return false; }
      let maps; try { maps = s.win.G.buildMaps(); } catch (e) { G.toast('CANNOT BUILD ITS MAPS'); return false; }
      const done = edit(s, maps[mapId] ? mapId : Object.keys(maps)[0]);
      await G.frame();
      if (V && at && maps[mapId]) { V.cur.x = Math.max(0, Math.min(V.map.w - 1, at.x | 0)); V.cur.y = Math.max(0, Math.min(V.map.h - 1, at.y | 0)); }   // start where the hero stood
      await done;
      return true;
    },
    async run() {
      const list = stories();
      while (true) {
        const i = await G.boxMenu(list.map(s => s.name).concat('-', 'BACK'), { title: 'MAP TABLE: WHICH STORY?' });
        if (i < 0 || i >= list.length) return;
        const s = list[i], idx = E.api.stories.indexOf(s);
        G.toast('LOADING ' + s.name);
        if (!(await E.api.waitCat(idx)) || !s.win || !s.win.G) { G.toast('CANNOT READ THAT STORY'); continue; }
        let maps; try { maps = s.win.G.buildMaps(); } catch (e) { G.toast('CANNOT BUILD ITS MAPS'); continue; }
        const ids = Object.keys(maps);
        while (true) {
          const j = await G.boxMenu(ids.map(m => (maps[m].name || m).toUpperCase() + '\t' + maps[m].w + 'X' + maps[m].h).concat('-', 'BACK'), { title: s.name.slice(0, 22) });
          if (j < 0 || j >= ids.length) break;
          await edit(s, ids[j]);
        }
      }
    }
  };
})();
