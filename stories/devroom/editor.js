/* editor.js - STORY (Dev Room). The painter: a pixel editor for any picture in the game.
   Open it from the easel in the clubhouse. It lists every tile, person, animal, item and battle picture of every story, lets you
   draw them 16 colors + clear, and SAVE puts them in the shared room so everyone sees them at once.
   tools/pull_sprites.js then copies them into art/drawn.js in the repo. Format and names: DESIGN.md, "Hand-drawn sprites".
   MENU > TEMPLATES... opens the Templates screen (tune.js): change a template's numbers and watch every design follow.
   Pictures can be LINKED to a shared picture (lib/<name>): edit one and everything linked to it changes. A character can be
   ASSIGNED another character's pictures (Greg plays Scout). Both are plain text records, saved the same way as drawings.
   Keys: arrows move, {A} paints, {B} next color, {MENU} menu. Mouse or finger: tap or drag on the grid, tap a color. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const E = G.editor = { on: false, sub: false };        // sub: a screen of its own (tune.js) is open on top

  /* ---------------- what we are working on ---------------- */
  const work = {}, base = {}, thumbs = {}, pending = {};      // key -> grid being edited / its rows when opened or last saved / small picture / rows just sent
  let dirty = new Set();
  const stories = G.STORY_PAGES.map(s => ({ id: s[0], page: s[1], name: s[2], cat: null, busy: false, err: '' }));
  stories.push({ id: 'all', page: null, name: 'ALL STORIES', all: true, cat: null, busy: false, err: '' });          // every story's pictures in one list
  stories.push({ id: 'shared', page: null, name: 'SHARED LIBRARY', dynamic: true, cat: null, busy: false, err: '' });
  const isReal = s => !s.dynamic && !s.all;
  const sharedCat = () => Object.keys(G.DRAWN).filter(k => /^lib\//.test(k)).sort().map(k => {          // the shared pictures: one list, made fresh each time
    const rows = G.drawnRows(k) || '.', g = G.rowsToGrid(rows);
    return { group: 'SHARED', id: k, label: nice(k).toUpperCase(), cells: [{ key: k, w: g[0].length, h: g.length, label: '', raw: () => G.drawnCanvas(rows) }] };
  });
  /* ALL STORIES: the pictures of every story that has loaded, in story order, a picture that several stories share (same name) once */
  let allMemo = { key: '', list: [] };
  const allCat = () => {
    const have = stories.filter(s => isReal(s) && s.cat), key = have.map(s => s.id + s.cat.length).join();
    if (allMemo.key !== key) {
      const seen = new Set(), out = [];
      have.forEach(s => s.cat.forEach(e => { const k = e.cells[0].key; if (seen.has(k)) return; seen.add(k); e._story = s.name; out.push(e); }));
      allMemo = { key, list: out };
    }
    return allMemo.list;
  };
  const allLoading = () => stories.filter(s => isReal(s) && !s.cat && !s.err).length;           // stories still loading (a failed one is not waited for)
  const catOf = s => s.dynamic ? sharedCat() : s.all ? allCat() : s.cat;
  let view = 'browse', si = 0, gi = 0, focus = 2, sel = 0, page = 0;
  let entry = null, ci = 0, grid = null, cell = null, cx = 0, cy = 0, color = 0, tool = 'PEN', undo = [], rep = { dir: null, t: 0 }, stroke = false;
  let layout = null, modalOn = false;

  const cellOf = {};                                          // key -> the cell it belongs to (to know whether it saves as a patch)
  const rowsOf = g => G.gridToRows(g);
  const K = c => G.resolveKey(c.key);                          // the picture that really holds the pixels (a linked picture holds none of its own)
  function ensure(c) {
    const k = K(c);
    if (!work[k]) { const d = G.drawnRows(k); work[k] = d ? G.rowsToGrid(d) : G.canvasToGrid(curCanvas(c)); base[k] = rowsOf(work[k]); }
    if (c.key === k) cellOf[k] = c;
    return work[k];
  }
  /* what a cell looks like with no unsaved edits: its own picture, or the template's picture with its patch on top, or the code version */
  const curCanvas = c => { const pv = c.tpl && c.key === K(c) && G.patchOf(c.key); return pv ? G.applyPatch(c.raw(), pv) : c.raw(); };
  /* a template-drawn cell saves as a PATCH (only the pixels that differ from the template) unless it already holds a full drawing */
  const savesAsPatch = c => !!c.tpl && c.key === K(c) && !(G.DRAWN[c.key] && !G.isPatch(G.DRAWN[c.key]));
  function touch(key) { delete thumbs[key]; if (work[key] && rowsOf(work[key]) !== base[key]) dirty.add(key); else dirty.delete(key); }
  function pic(c) {                                           // a small canvas of how this cell looks right now
    const k = K(c);
    if (!thumbs[k]) thumbs[k] = work[k] ? G.drawnCanvas(rowsOf(work[k])) : (G.drawnRows(k) ? G.drawnCanvas(G.drawnRows(k)) : curCanvas(c));
    return thumbs[k];
  }
  const isDrawn = e => e.cells.some(c => G.DRAWN[c.key]);
  const isLinked = e => e.cells.some(c => K(c) !== c.key);
  const isDirty = e => e.cells.some(c => dirty.has(K(c)));
  const usedBy = k => Object.keys(G.DRAWN).filter(x => G.DRAWN[x] === '@' + k).length;
  const nice = k => String(k).replace(/^(lib|person|tile|item|art)\//, '').replace(/(\/(run|idle|sit|hit))?\/(down|up|left|right)\/\d$/, '');

  /* ---------------- other pages' pictures: load each page quietly in a hidden frame, only to list its pictures ---------------- */
  function loadCat(i) {
    const s = stories[i];
    if (s.all) { stories.forEach((t, k) => { if (isReal(t)) loadCat(k); }); return; }
    if (s.dynamic || s.cat || s.busy) return;
    if (s.id === (G.story && G.story.id)) { s.cat = G.catalog(); s.win = window; return; }
    s.busy = true;
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:288px;border:0;visibility:hidden';
    const fail = why => { if (!s.cat) { s.err = why; s.busy = false; } };
    f.onload = () => { try { s.win = f.contentWindow; s.cat = f.contentWindow.G.catalog(); s.busy = false; } catch (e) { fail('CANNOT LIST'); } };
    setTimeout(() => fail('TOOK TOO LONG'), 12000);
    f.src = s.page + '?catalog=1'; document.body.appendChild(f);          // kept for the whole visit: the pictures are painted by that page's own code
  }
  const list = () => { const s = stories[si], c = catOf(s); return c ? (s.dynamic ? c : c.filter(e => e.group === G.GROUPS[gi])) : []; };      // the sub filter (tiles, people, items...) applies to a story and to ALL

  /* ---------------- drawing the screen ---------------- */
  const checker = (x, y, w, h, s) => { for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) G.rect(x + i, y + j, Math.min(s, w - i), Math.min(s, h - j), ((i + j) / s) & 1 ? C.LV : C.CR); };
  const blit = (cv, x, y, w, h) => { const was = G.ctx.imageSmoothingEnabled; G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(cv, x, y, w, h); G.ctx.imageSmoothingEnabled = was; };
  const fitBlit = (cv, x, y, box) => { const k = Math.min(1, box / cv.width, box / cv.height), w = Math.max(1, Math.round(cv.width * k)), h = Math.max(1, Math.round(cv.height * k)); blit(cv, x + ((box - w) >> 1), y + ((box - h) >> 1), w, h); };
  function arrows(label, x, y, w, on) {
    G.rect(x, y, w, 10, on ? C.AM : C.PW); G.text('<', x + 2, y + 1, C.IN); G.text('>', x + w - 8, y + 1, C.IN);
    G.text(label, x + ((w - label.length * 6) >> 1), y + 1, on ? C.IN : C.CR);
  }
  const COLS = 8, ROWS = 5, PX = 4, PY = 36, PITCH = 19;

  function drawBrowse() {
    const s = stories[si], items = list();
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text('PAINTER', 3, 2, C.CR); G.text(dirty.size ? dirty.size + ' UNSAVED' : G.dev.room.status === 'demo' ? 'DEMO ROOM' : '', 56, 2, dirty.size ? C.AM : C.PW); G.text('MENU', 133, 2, C.AM);
    const ld = s.all ? allLoading() : 0;
    arrows(s.all && ld ? 'ALL STORIES ' + (stories.filter(isReal).length - ld) + '/' + stories.filter(isReal).length : s.name, 4, 13, 152, focus === 0);
    arrows(s.dynamic ? 'SHARED PICTURES ' + items.length : G.GROUPS[gi] + (s.cat || s.all ? ' ' + items.length : ''), 4, 24, 152, focus === 1);
    if (!catOf(s)) { G.textCenter(s.err ? s.err : 'LOADING...', 70, C.IN); return; }
    if (!items.length) { G.textCenter(s.dynamic ? 'NOTHING SHARED YET' : ld ? 'LOADING...' : 'NOTHING HERE', 70, C.PW); if (s.dynamic) G.textCenter('MENU > FIND TWINS', 82, C.PW); return; }
    const per = COLS * ROWS, pages = Math.ceil(items.length / per);
    page = Math.floor(sel / per);
    for (let k = 0; k < per; k++) {
      const i = page * per + k; if (i >= items.length) break;
      const e = items[i], x = PX + (k % COLS) * PITCH, y = PY + Math.floor(k / COLS) * PITCH;
      G.rect(x - 1, y - 1, 18, 18, focus === 2 && i === sel ? C.AM : C.PW); G.rect(x, y, 16, 16, C.CR);
      fitBlit(pic(e.cells[0]), x, y, 16);
      if (isDirty(e)) G.rect(x + 13, y, 3, 3, C.RB); else if (isLinked(e)) G.rect(x + 13, y, 3, 3, C.SA); else if (isDrawn(e)) G.rect(x + 13, y, 3, 3, C.EM);
    }
    const e = items[Math.min(sel, items.length - 1)];
    G.rect(0, 132, 160, 12, C.IN);
    if (s.all && e._story) { const l = e.label.slice(0, 10); G.text(l, 3, 134, C.CR); G.text(e._story.slice(0, 11), 3 + l.length * 6 + 6, 134, C.PW); }
    else G.text(e.label.slice(0, 18), 3, 134, C.CR);
    if (pages > 1) G.text((page + 1) + '/' + pages, 160 - 6 * (String(pages).length * 2 + 1) - 3, 134, C.PW);
  }

  function gridBox() {
    const w = grid[0].length, h = grid.length, cs = Math.max(1, Math.min(Math.floor(96 / w), Math.floor(96 / h)));
    return { cs, x: 2 + ((96 - w * cs) >> 1), y: 12 + ((96 - h * cs) >> 1), w, h };
  }
  const BUTTONS = ['UNDO', 'FLIP', 'SAVE', 'TOOL', 'MENU'];
  /* the D-pad's reach: it paints in the grid, and from the grid's edges it steps out to the colors (right), the pictures strip and the buttons (down), and the title bar (up) */
  let zone = 'grid', bi = 0;
  function drawDraw() {
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN);
    const same = K(cell) === cell.key, name = (entry.label + (cell.label ? ' ' + cell.label : '') + (same ? '' : ' =' + nice(K(cell)).toUpperCase()) + (/^lib\//.test(cell.key) ? ' x' + usedBy(cell.key) : '')).slice(0, 25);
    const pv = cell.tpl && same && G.patchOf(cell.key), stale = pv && G.patchStale(pv, cell.tpl);
    G.text(pv ? name.slice(0, 17) : name, 3, 2, same ? C.CR : C.BT); if (pv) G.text(stale ? '!PATCH' : '+PATCH', 112, 2, stale ? C.AM : C.PW);
    if (dirty.has(K(cell))) G.text('*', 154, 2, C.AM);
    if (zone === 'top') G.rect(0, 10, 160, 1, C.AM);
    const gb = layout = gridBox(), cs = gb.cs;
    G.rect(gb.x - 1, gb.y - 1, gb.w * cs + 2, gb.h * cs + 2, C.IN);
    for (let y = 0; y < gb.h; y++) for (let x = 0; x < gb.w; x++) {
      const c = grid[y][x], px = gb.x + x * cs, py = gb.y + y * cs, s = cs > 3 ? cs - 1 : cs;
      if (c < 0) checker(px, py, s, s, Math.max(1, s >> 1)); else G.rect(px, py, s, s, c);
    }
    const blink = (G.tick >> 3) & 1, kx = gb.x + cx * cs, ky = gb.y + cy * cs, k = cs > 3 ? cs - 1 : cs;
    const ring = blink ? C.IN : C.CR;
    if (zone === 'grid') { G.rect(kx - 1, ky - 1, k + 2, 1, ring); G.rect(kx - 1, ky + k, k + 2, 1, ring); G.rect(kx - 1, ky, 1, k, ring); G.rect(kx + k, ky, 1, k, ring); }
    // colors
    for (let i = 0; i < 16; i++) {
      const x = 106 + (i % 4) * 13, y = 12 + (i >> 2) * 13;
      if (color === i) { G.rect(x - 1, y - 1, 14, 14, C.IN); G.rect(x, y, 12, 12, C.CR); G.rect(x + 2, y + 2, 8, 8, i); }       // the chosen color sits in a frame
      else { G.rect(x, y, 12, 12, C.IN); G.rect(x + 1, y + 1, 10, 10, i); }
    }
    if (zone === 'pal' && color >= 0 && blink) { const x = 106 + (color % 4) * 13 - 2, y = 12 + (color >> 2) * 13 - 2; G.rect(x, y, 16, 1, C.AM); G.rect(x, y + 15, 16, 1, C.AM); G.rect(x, y, 1, 16, C.AM); G.rect(x + 15, y, 1, 16, C.AM); }
    G.rect(106, 65, 51, 12, color < 0 ? (zone === 'pal' && !blink ? C.IN : C.AM) : C.IN); checker(107, 66, 49, 10, 5); G.text('CLEAR', 121, 67, C.IN);
    // preview
    G.rect(106, 80, 51, 28, C.CR); G.rect(130, 80, 27, 28, C.IN);
    const pc = G.drawnCanvas(rowsOf(grid)), sw = Math.min(pc.width, 22), sh = Math.min(pc.height, 26);
    G.ctx.drawImage(pc, 0, 0, sw, sh, 107, 81, sw, sh); G.ctx.drawImage(pc, 0, 0, sw, sh, 131, 81, sw, sh);
    G.text(gb.w + 'X' + gb.h, 108, 99, C.PW);
    // the other pictures of this one (a person has twelve)
    if (entry.cells.length > 1) entry.cells.forEach((c, i) => {
      const x = 2 + i * 13, y = 111;
      G.rect(x - 1, y - 1, 14, 14, i === ci ? (zone === 'cells' && !blink ? C.IN : C.AM) : C.PW); G.rect(x, y, 12, 12, C.CR); fitBlit(pic(c), x, y, 12);
      if (dirty.has(K(c))) G.rect(x + 10, y, 2, 2, C.RB);
    });
    BUTTONS.forEach((b, i) => {
      const x = 2 + i * 31, label = b === 'TOOL' ? tool : b;
      const on = zone === 'bar' && i === bi;
      G.rect(x, 128, 30, 13, on ? C.AM : C.IN); G.rect(x + 1, 129, 28, 11, on ? C.AM : b === 'SAVE' && dirty.size ? C.AM : C.RO);
      G.text(label, x + ((30 - label.length * 6) >> 1), 131, C.IN);
    });
  }
  G.overlays.push(function drawEditor() {
    if (!E.on || !grid && view === 'draw') return;
    if (view === 'browse') drawBrowse(); else drawDraw();
  });

  /* ---------------- changing pixels ---------------- */
  const snapshot = () => { undo.push(JSON.stringify(grid)); if (undo.length > 60) undo.shift(); };
  function setPx(x, y, c) {
    if (x < 0 || y < 0 || y >= grid.length || x >= grid[0].length || grid[y][x] === c) return;
    grid[y][x] = c; touch(K(cell));
  }
  function fill(x, y, c) {
    const from = grid[y][x]; if (from === c) return;
    const todo = [[x, y]];
    while (todo.length) {
      const [i, j] = todo.pop();
      if (i < 0 || j < 0 || j >= grid.length || i >= grid[0].length || grid[j][i] !== from) continue;
      grid[j][i] = c; todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    }
    touch(K(cell));
  }
  function useTool(x, y, dragging) {
    if (tool === 'PEN') setPx(x, y, color);
    else if (dragging) return;
    else if (tool === 'FILL') fill(x, y, color);
    else { color = grid[y][x]; tool = 'PEN'; }
  }
  function begin() { snapshot(); stroke = true; }
  function doUndo() { if (!undo.length) { G.toast('NOTHING TO UNDO'); return; } grid = work[K(cell)] = JSON.parse(undo.pop()); touch(K(cell)); }
  function flip() { snapshot(); grid.forEach(r => r.reverse()); touch(K(cell)); G.toast('FLIPPED'); }
  function setCell(i) { ci = i; cell = entry.cells[i]; grid = ensure(cell); cx = Math.min(cx, grid[0].length - 1); cy = Math.min(cy, grid.length - 1); undo = []; }
  const nextColor = d => { color = ((color + 1 + d + 17) % 17) - 1; };       // -1 (clear), then 0..15

  /* ---------------- saving: to the shared room; tools/pull_sprites.js copies from there into the repo ---------------- */
  function put(k, v) {                                         // one record: its rows, a link, or '' for "back to the code painter"
    G.setDrawn(k, v || null); pending[k] = { rows: v || '', at: Date.now() };
    G.dev.room.putSprite(k, v || '').catch(() => G.toast('NOT SAVED: NO CONNECTION'));
  }
  function save() {
    const keys = Array.from(dirty);
    if (!keys.length) { G.toast('NOTHING NEW TO SAVE'); return; }
    keys.forEach(k => {
      const rows = rowsOf(work[k]), c = cellOf[k];
      put(k, c && savesAsPatch(c) ? G.makePatch(G.canvasToGrid(c.raw()), work[k], c.tpl) : rows);          // a patch is '' when nothing differs from the template
      base[k] = rows; dirty.delete(k); delete thumbs[k];
    });
    G.toast('SAVED ' + keys.length + ' (EVERYONE SEES IT)');
  }
  /* after links or assignments change, what a cell resolves to may have changed: forget what we held and look again */
  function settle() {
    Object.keys(thumbs).forEach(k => delete thumbs[k]);
    Object.keys(work).forEach(k => { if (!dirty.has(k)) { delete work[k]; delete base[k]; } });
    if (view === 'draw' && entry) { setCell(ci); }
  }
  function removeOwn() {                                       // this picture's own record (drawing or link) goes; the code painter is back
    put(cell.key, ''); settle(); G.toast('BACK TO THE CODE VERSION');
  }
  /* pictures other people saved arrive through the room: use them, except ones we just sent that have not come back yet */
  G.syncSprites = function () {
    const R = G.dev && G.dev.room; if (!R || !R.sprites) return;
    let any = false;
    Object.keys(R.sprites).forEach(id => {
      const s = R.sprites[id]; if (!s || typeof s.k !== 'string') return;
      const d = typeof s.d === 'string' ? s.d : '', p = pending[s.k];
      if (p) { if (p.rows === d || Date.now() - p.at > 20000) delete pending[s.k]; else return; }
      if ((G.DRAWN[s.k] || '') === d) return;
      if (d && !G.validPic(s.k, d)) return;
      if (d) G.DRAWN[s.k] = d; else delete G.DRAWN[s.k];
      any = true;
    });
    if (any) { G.forgetPainted(); if (E.on) settle(); if (E.tuneRefresh) E.tuneRefresh(); }
  };

  /* ---------------- the menus ---------------- */
  const isPerson = e => e && (e.group === 'PEOPLE' || e.group === 'ANIMALS');
  const sizeOf = c => ({ w: c.w, h: c.h });
  async function waitCat(i) {                                 // load a page's list (quietly) and wait for it
    loadCat(i); const s = stories[i];
    for (let n = 0; n < 900 && !catOf(s) && !s.err; n++) await G.frame();
    return !!catOf(s);
  }
  const cleanName = t => String(t || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  function askName(def) {
    const t = typeof prompt === 'function' ? prompt('Name for the shared picture (letters, numbers, - and _)', def) : def;
    return cleanName(t);
  }
  const freeName = n => { let m = n, i = 2; while (G.DRAWN['lib/' + m]) m = n + '-' + (i++); return m; };

  /* SHARED PICTURES: a picture can point at a shared one ("lib/grass"). Edit the shared one and everything that points at it changes. */
  async function shareMenu() {
    const lib = Object.keys(G.DRAWN).filter(k => /^lib\//.test(k) && G.DRAWN[k].charAt(0) !== '@').sort();
    const rows = [['new', 'MAKE SHARED FROM THIS']];
    const fit = lib.filter(k => { const g = G.rowsToGrid(G.DRAWN[k]); return g[0].length === cell.w && g.length === cell.h && k !== cell.key; });
    if (fit.length) rows.push(['link', 'LINK TO A SHARED ONE...']);
    if (String(G.DRAWN[cell.key] || '').charAt(0) === '@') rows.push(['unlink', 'UNLINK (KEEP A COPY)']);
    rows.push(['back', 'BACK']);
    const i = await G.ask(rows.map(r => r[1]), { x: 20, y: 30, w: 130 });
    const id = i < 0 ? 'back' : rows[i][0];
    if (id === 'new') {
      const n = askName(cleanName(entry.label + '-' + (cell.label || ''))); if (!n) return;
      const name = freeName(n), rowsNow = rowsOf(grid), old = K(cell);
      put('lib/' + name, rowsNow); put(cell.key, '@lib/' + name);
      dirty.delete(old); delete work[old]; delete base[old];
      settle(); G.toast('SHARED AS ' + name.toUpperCase());
    } else if (id === 'link') {
      if (dirty.has(K(cell))) { G.toast('SAVE YOUR EDITS FIRST'); return; }
      const j = await G.ask(fit.map(k => nice(k).toUpperCase() + ' (x' + usedBy(k) + ')'), { x: 20, y: 14, w: 130, rows: 8 });
      if (j >= 0) { put(cell.key, '@' + fit[j]); settle(); G.toast('LINKED TO ' + nice(fit[j]).toUpperCase()); }
    } else if (id === 'unlink') {
      put(cell.key, G.drawnRows(cell.key) || rowsOf(grid)); settle(); G.toast('UNLINKED: THIS IS YOUR OWN COPY');
    }
  }

  /* ASSIGN A CHARACTER: Scout wears Greg's pictures (all twelve, live). It is one record, assign/<style id>. */
  async function assignFlow(target) {
    const real = stories.map((s, i) => i).filter(i => isReal(stories[i]));
    const a = await G.ask(real.map(i => stories[i].name).concat('CANCEL'), { x: 20, y: 12, w: 130, rows: 8 });
    if (a < 0 || a >= real.length) return;
    G.toast('LOADING...');
    if (!await waitCat(real[a])) { G.toast('COULD NOT LIST ' + stories[real[a]].name); return; }
    const chars = catOf(stories[real[a]]).filter(e => isPerson(e) && e.id !== target.id);
    if (!chars.length) { G.toast('NO CHARACTERS THERE'); return; }
    const b = await G.ask(chars.map(e => e.label), { x: 20, y: 12, w: 130, rows: 8 });
    if (b < 0) return;
    const src = chars[b];
    if (G.DRAWN['assign/' + src.id] === '@person/' + target.id) { G.toast(src.label + ' WEARS ' + target.label + ' ALREADY'); return; }
    const ok = await G.ask(['ASSIGN ' + src.label.slice(0, 8) + ' TO ' + target.label.slice(0, 8), 'CANCEL'], { x: 8, y: 50, w: 144 });
    if (ok !== 0) return;
    src.cells.forEach(c => { const k = K(c); if (!G.drawnRows(k)) put(k, rowsOf(G.canvasToGrid(curCanvas(c)))); });   // the pictures must exist as data, so any page can show them
    put('assign/' + target.id, '@person/' + src.id);
    settle(); G.toast(target.label + ' NOW LOOKS LIKE ' + src.label);
  }
  async function assignMenu(target) {
    const cur = G.DRAWN['assign/' + target.id];
    if (!cur) { await assignFlow(target); return; }
    const i = await G.ask(['WEARS ' + nice(cur).toUpperCase().slice(0, 14), 'BACK TO ITS OWN', 'PICK ANOTHER...', 'BACK'], { x: 14, y: 40, w: 140 });
    if (i === 1) { put('assign/' + target.id, ''); settle(); G.toast('BACK TO ITS OWN LOOK'); }
    else if (i === 2) await assignFlow(target);
  }

  /* FIND TWINS: pictures that are the same, or nearly, across every story, offered for sharing one by one */
  async function findTwins() {
    G.toast('LOADING EVERY STORY...');
    const real = stories.map((s, i) => i).filter(i => isReal(stories[i]));
    for (const i of real) await waitCat(i);
    const cur = c => { const k = K(c); return work[k] ? rowsOf(work[k]) : (G.drawnRows(k) || rowsOf(G.canvasToGrid(c.raw()))); };
    const exact = new Map();
    real.forEach(i => (catOf(stories[i]) || []).forEach(e => {
      if (e.group !== 'TILES' && e.group !== 'ITEMS' && e.group !== 'ART') return;
      const c = e.cells[0]; if (K(c) !== c.key) return;
      const rows = cur(c); if (!/[0-9a-f]/.test(rows)) return;
      const id = c.w + 'x' + c.h + ':' + rows;
      if (!exact.has(id)) exact.set(id, { rows, w: c.w, h: c.h, members: [] });
      exact.get(id).members.push({ story: stories[i].name, e, c });
    }));
    const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
    const clusters = [];
    exact.forEach(g => {
      const thr = Math.max(2, Math.round(g.w * g.h * 0.06));
      const hit = clusters.find(cl => cl.w === g.w && cl.h === g.h && diff(cl.reps[0].rows.replace(/\//g, ''), g.rows.replace(/\//g, '')) <= thr);
      if (hit) { hit.reps.push(g); hit.worst = Math.max(hit.worst, diff(hit.reps[0].rows.replace(/\//g, ''), g.rows.replace(/\//g, ''))); } else clusters.push({ w: g.w, h: g.h, reps: [g], worst: 0 });
    });
    const todo = clusters.filter(cl => cl.reps.reduce((n, g) => n + g.members.length, 0) > 1).sort((a, b) => b.reps.reduce((n, g) => n + g.members.length, 0) - a.reps.reduce((n, g) => n + g.members.length, 0));
    if (!todo.length) { G.toast('NO TWINS FOUND'); return; }
    let made = 0;
    for (let n = 0; n < todo.length; n++) {
      const cl = todo[n], shown = cl.reps.slice(0, 5), total = cl.reps.reduce((x, g) => x + g.members.length, 0);
      const first = g => g.members[0];
      const items = shown.map((g, i) => 'LINK ALL, KEEP #' + (i + 1)).concat(['SKIP', 'STOP']);
      const pics = shown.map(g => G.drawnCanvas(g.rows));
      const preview = (idx, box) => {
        const y = box.y + box.rows * 10 + 10; G.rect(2, y, 156, 52, C.IN); G.rect(3, y + 1, 154, 50, C.CR);
        shown.forEach((g, i) => { const x = 6 + i * 30; G.rect(x - 1, y + 2, 26, 26, idx === i ? C.AM : C.PW); G.rect(x, y + 3, 24, 24, C.CR); fitBlit(pics[i], x, y + 3, 24); G.text(String(i + 1), x + 9, y + 29, C.IN); });
        const g = shown[Math.min(idx, shown.length - 1)], m = first(g);
        G.text((m.story + ' ' + m.e.label).slice(0, 25), 6, y + 39, C.IN);
        G.text((cl.worst ? 'DIFFER BY UP TO ' + cl.worst + ' PX' : 'IDENTICAL') + ' x' + total + '  ' + (n + 1) + '/' + todo.length, 6, y + 20 + 30, C.PW);
      };
      const i = await G.ask(items, { x: 40, y: 2, w: 118, rows: items.length, preview });
      if (i < 0 || i === items.length - 1) break;
      if (i === items.length - 2) continue;
      const keep = shown[i], m = first(keep);
      const name = askName(cleanName(m.story + '-' + m.e.label)); if (!name) continue;
      const lib = freeName(name);
      put('lib/' + lib, keep.rows);
      cl.reps.forEach(g => g.members.forEach(x => { const old = K(x.c); put(x.c.key, '@lib/' + lib); dirty.delete(old); delete work[old]; delete base[old]; }));
      made++; G.toast('SHARED ' + total + ' AS ' + lib.toUpperCase());
    }
    settle(); if (made) G.toast(made + ' SHARED GROUP' + (made > 1 ? 'S' : ''));
  }

  async function menu() {
    while (true) {
      const rows = [['tool', 'TOOL: ' + tool], ['copy', 'COPY FROM...'], ['clear', 'CLEAR ALL'], ['reset', 'RESET TO CODE'], ['share', 'SHARED PICTURE...']];
      if (isPerson(entry)) rows.push(['assign', G.DRAWN['assign/' + entry.id] ? 'WEARS ' + nice(G.DRAWN['assign/' + entry.id]).toUpperCase().slice(0, 11) + '...' : 'ASSIGN CHARACTER...']);
      const rec = G.DRAWN[cell.key], isP = cell.tpl && G.isPatch(rec);
      if (cell.tpl && K(cell) === cell.key) {
        if (isP && G.patchStale(rec, cell.tpl)) rows.push(['refit', 'REFIT PATCH']);
        if (rec && !isP) rows.push(['topatch', 'MAKE IT A PATCH']);
      }
      rows.push(['nocode', isP ? 'CLEAR PATCH' : 'USE CODE FOR GOOD'], ['save', 'SAVE ALL CHANGES'], ['list', 'BACK TO LIST'], ['close', 'CLOSE MENU']);
      const i = await G.ask(rows.map(r => r[1]), { x: 20, y: 8, w: 134, rows: Math.min(rows.length, 10) });
      const id = i < 0 ? 'close' : rows[i][0];
      if (id === 'tool') { tool = tool === 'PEN' ? 'FILL' : tool === 'FILL' ? 'PICK' : 'PEN'; continue; }
      if (id === 'copy') {
        const labels = entry.cells.map((c, n) => (c.label || 'THIS') + (n === ci ? ' (HERE)' : ''));
        const j = entry.cells.length > 1 ? await G.ask(labels, { x: 30, y: 14, w: 100, rows: 8 }) : -1;
        if (j >= 0 && j !== ci) {
          const src = ensure(entry.cells[j]);
          if (src.length === grid.length && src[0].length === grid[0].length) { snapshot(); grid = work[K(cell)] = JSON.parse(JSON.stringify(src)); touch(K(cell)); G.toast('COPIED'); }
        }
      } else if (id === 'clear') { snapshot(); grid = work[K(cell)] = G.blankGrid(grid[0].length, grid.length); touch(K(cell)); }
      else if (id === 'reset') { snapshot(); grid = work[K(cell)] = G.canvasToGrid(cell.raw()); touch(K(cell)); G.toast('RESET (SAVE TO KEEP IT)'); }
      else if (id === 'share') { await shareMenu(); continue; }
      else if (id === 'assign') { await assignMenu(entry); continue; }
      else if (id === 'refit' || id === 'topatch') {
        const k = K(cell); dirty.delete(k);
        const pv = G.makePatch(G.canvasToGrid(cell.raw()), grid, cell.tpl);
        put(cell.key, pv); settle(); G.toast(pv ? (id === 'refit' ? 'PATCH REFITTED' : 'NOW A PATCH') : 'SAME AS THE TEMPLATE');
      }
      else if (id === 'nocode') { const ok = await G.ask(['YES, DROP DRAWN ONE', 'NO'], { x: 20, y: 40, w: 130 }); if (ok === 0) removeOwn(); }
      else if (id === 'save') save();
      else if (id === 'list') view = 'browse';
      return;
    }
  }
  async function browseMenu() {
    const items = list(), e = items[Math.min(sel, items.length - 1)], who = focus === 2 && isPerson(e);
    const rows = [['twins', 'FIND TWINS (SHARE ART)'], ['tune', 'TEMPLATES...']];
    if (who) rows.push(['assign', (G.DRAWN['assign/' + e.id] ? 'WEARS ' + nice(G.DRAWN['assign/' + e.id]).toUpperCase() + '...' : 'ASSIGN ' + e.label.slice(0, 10) + '...')]);
    rows.push(['leave', 'LEAVE PAINTER'], ['back', 'BACK']);
    const i = await G.ask(rows.map(r => r[1]), { x: 20, y: 30, w: 130 });
    const id = i < 0 ? 'back' : rows[i][0];
    if (id === 'twins') await findTwins();
    else if (id === 'tune') await E.tune();
    else if (id === 'assign') await assignMenu(e);
    else if (id === 'leave') { if (await leave()) E.on = false; }
  }

  /* ---------------- the frame loop ---------------- */
  async function leave() {
    if (dirty.size) {
      const i = await G.ask(['SAVE AND LEAVE', 'LEAVE, KEEP UNSAVED', 'STAY'], { x: 20, y: 50, w: 130 });
      if (i === 0) save(); else if (i !== 1) return false;
    }
    return true;
  }
  let hinted = false;
  function open(e) {
    entry = e; cx = 0; cy = 0; setCell(0); view = 'draw'; zone = 'grid'; bi = 0;
    const pv = cell.tpl && G.patchOf(cell.key);
    if (pv && G.patchStale(pv, cell.tpl)) G.toast('TEMPLATE CHANGED SINCE THE PATCH');
    else if (!hinted) { hinted = true; G.toast('{A} PAINT {B} COLOR {MENU} MENU'); }
  }
  function browseKey(b) {
    const items = list(), per = COLS * ROWS;
    if (b === 'up') { if (focus === 2) { if (sel >= COLS) sel -= COLS; else focus = 1; } else if (focus === 1) focus = 0; }
    else if (b === 'down') { if (focus < 2) { focus++; } else if (sel + COLS < items.length) sel += COLS; }
    else if (b === 'left' || b === 'right') {
      const d = b === 'left' ? -1 : 1;
      if (focus === 0) { si = (si + stories.length + d) % stories.length; sel = 0; loadCat(si); }
      else if (focus === 1) { if (!stories[si].dynamic) gi = (gi + G.GROUPS.length + d) % G.GROUPS.length; sel = 0; }
      else if (items.length) sel = Math.max(0, Math.min(items.length - 1, sel + d));
    }
    else if (b === 'a' && focus === 2 && items.length) open(items[sel]);
    else if (b === 'a' && focus < 2) browseKey('right');
  }
  async function modal(fn) { modalOn = true; try { await fn(); } finally { modalOn = false; G.input.clear(); } }     // a list or question is open: the loop waits
  /* a button press while the D-pad is out of the grid */
  async function pressButton(b) {
    if (b === 'UNDO') doUndo(); else if (b === 'FLIP') flip(); else if (b === 'SAVE') save();
    else if (b === 'TOOL') tool = tool === 'PEN' ? 'FILL' : tool === 'FILL' ? 'PICK' : 'PEN';
    else if (b === 'MENU') await modal(menu);
  }
  async function zoneKey(b) {
    if (!b) return;
    const many = entry.cells.length > 1;
    if (zone === 'top') { if (b === 'down') zone = 'grid'; else if (b === 'a') { view = 'browse'; zone = 'grid'; } else if (b === 'b') zone = 'grid'; }
    else if (zone === 'pal') {
      if (b === 'b') zone = 'grid';
      else if (b === 'a') zone = 'grid';
      else if (color < 0) { if (b === 'up') color = 12; else if (b === 'left') zone = 'grid'; }
      else if (b === 'left') { if (color % 4) color--; else zone = 'grid'; }
      else if (b === 'right') { if (color % 4 < 3) color++; }
      else if (b === 'up') { if (color >= 4) color -= 4; }
      else if (b === 'down') { if (color < 12) color += 4; else color = -1; }
    }
    else if (zone === 'cells') {
      if (b === 'left' && ci > 0) setCell(ci - 1); else if (b === 'right' && ci < entry.cells.length - 1) setCell(ci + 1);
      else if (b === 'up' || b === 'b' || b === 'a') zone = 'grid'; else if (b === 'down') zone = 'bar';
    }
    else if (zone === 'bar') {
      if (b === 'left') bi = (bi + BUTTONS.length - 1) % BUTTONS.length; else if (b === 'right') bi = (bi + 1) % BUTTONS.length;
      else if (b === 'a') await pressButton(BUTTONS[bi]);
      else if (b === 'up') zone = many ? 'cells' : 'grid'; else if (b === 'b') zone = 'grid';
    }
  }
  async function loop() {
    while (E.on) {
      await G.frame();
      if (modalOn) continue;
      const b = G.input.pop();
      if (view === 'browse') {
        if (b === 'b') { let ok = false; await modal(async () => { ok = await leave(); }); if (ok) break; continue; }
        if (b === 'start') { await modal(browseMenu); continue; }
        if (b) browseKey(b);
        continue;
      }
      if (b === 'start') { await modal(menu); continue; }
      if (zone !== 'grid') { stroke = false; await zoneKey(b); continue; }
      if (b === 'down' && cy >= grid.length - 1) { zone = entry.cells.length > 1 ? 'cells' : 'bar'; continue; }
      if (b === 'up' && cy <= 0) { zone = 'top'; continue; }
      if (b === 'right' && cx >= grid[0].length - 1) { zone = 'pal'; if (color < 0) color = 0; continue; }
      const d = G.input.heldDir();
      if (d) {
        if (rep.dir !== d) { rep.dir = d; rep.t = 0; } else rep.t++;
        if (rep.t === 0 || (rep.t > 12 && (rep.t - 12) % 3 === 0)) {
          cx = Math.max(0, Math.min(grid[0].length - 1, cx + (d === 'left' ? -1 : d === 'right' ? 1 : 0)));
          cy = Math.max(0, Math.min(grid.length - 1, cy + (d === 'up' ? -1 : d === 'down' ? 1 : 0)));
          if (G.input.held('a') && tool === 'PEN') { if (!stroke) begin(); useTool(cx, cy, true); }
        }
      } else rep.dir = null;
      if (b === 'a') { begin(); useTool(cx, cy, false); }
      else if (!G.input.held('a')) stroke = false;
      if (b === 'b') nextColor(1);
    }
  }

  /* ---------------- mouse and finger ---------------- */
  const at = e => { const r = G.cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  const inside = (x, y, a, b, w, h) => x >= a && y >= b && x < a + w && y < b + h;
  let dragging = false;
  async function tap(x, y) {
    if (view === 'browse') {
      const items = list();
      if (inside(x, y, 4, 13, 152, 10)) { focus = 0; browseKey(x < 80 ? 'left' : 'right'); }
      else if (inside(x, y, 4, 24, 152, 10)) { focus = 1; browseKey(x < 80 ? 'left' : 'right'); }
      else if (inside(x, y, 0, 0, 50, 11)) modal(async () => { if (await leave()) E.on = false; });
      else if (inside(x, y, 128, 0, 32, 11)) modal(browseMenu);
      else {
        const k = Math.floor((x - PX) / PITCH) + Math.floor((y - PY) / PITCH) * COLS, i = page * COLS * ROWS + k;
        if (x >= PX && y >= PY && (x - PX) / PITCH < COLS && k < COLS * ROWS && i < items.length) { focus = 2; sel = i; open(items[i]); }
      }
      return;
    }
    zone = 'grid';
    const gb = layout;
    if (inside(x, y, gb.x, gb.y, gb.w * gb.cs, gb.h * gb.cs)) {
      cx = Math.floor((x - gb.x) / gb.cs); cy = Math.floor((y - gb.y) / gb.cs); begin(); useTool(cx, cy, false); dragging = true;
    } else if (inside(x, y, 106, 12, 52, 52)) color = Math.floor((x - 106) / 13) + Math.floor((y - 12) / 13) * 4;
    else if (inside(x, y, 106, 65, 51, 12)) color = -1;
    else if (inside(x, y, 0, 109, 160, 16) && entry.cells.length > 1) { const i = Math.floor((x - 2) / 13); if (i >= 0 && i < entry.cells.length) setCell(i); }
    else if (inside(x, y, 0, 128, 160, 13)) {
      const b = BUTTONS[Math.floor((x - 2) / 31)];
      if (b === 'UNDO') doUndo(); else if (b === 'FLIP') flip(); else if (b === 'SAVE') save();
      else if (b === 'TOOL') tool = tool === 'PEN' ? 'FILL' : tool === 'FILL' ? 'PICK' : 'PEN';
      else if (b === 'MENU') modal(menu);
    } else if (inside(x, y, 0, 0, 160, 11)) { view = 'browse'; }
  }
  function onDown(e) { if (!E.on || E.sub || G.listUI) return; e.preventDefault(); const [x, y] = at(e); try { G.cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } tap(x, y); }
  function onMove(e) {
    if (!E.on || E.sub || !dragging || view !== 'draw' || G.listUI) return;
    const [x, y] = at(e), gb = layout;
    if (!inside(x, y, gb.x, gb.y, gb.w * gb.cs, gb.h * gb.cs)) return;
    cx = Math.floor((x - gb.x) / gb.cs); cy = Math.floor((y - gb.y) / gb.cs); if (tool === 'PEN') useTool(cx, cy, true);
  }
  const onUp = () => { dragging = false; };
  const onKey = e => {                                                                                  // extra keys: [ and ] pick colors, E is clear, U undoes, V flips
    if (!E.on || E.sub || view !== 'draw' || G.listUI || e.metaKey || e.ctrlKey) return;
    const k = e.key;
    if (k === '[') nextColor(-1); else if (k === ']') nextColor(1);
    else if (k === 'e' || k === 'E') color = -1; else if (k === 'u' || k === 'U') doUndo(); else if (k === 'v' || k === 'V') flip();
    else if (k === 'f' || k === 'F') tool = 'FILL'; else if (k === 'p' || k === 'P') tool = 'PEN'; else if (k === 'i' || k === 'I') tool = 'PICK';
  };

  /* ---------------- start and stop ---------------- */
  E.run = async function () {
    if (E.on) return;
    E.on = true; view = 'browse'; focus = 2; G.pointerGrab = true; G.input.clear(); stroke = false; dragging = false;
    const was = G.cv.style.touchAction; G.cv.style.touchAction = 'none';
    G.cv.addEventListener('pointerdown', onDown); G.cv.addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('keydown', onKey);
    loadCat(si);
    try { await loop(); } finally {
      E.on = false; G.pointerGrab = false; G.cv.style.touchAction = was;
      G.cv.removeEventListener('pointerdown', onDown); G.cv.removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('keydown', onKey);
      G.input.clear();
    }
  };
  E.api = { stories, catOf, loadCat, waitCat, put };                   // for the Templates screen (tune.js)
  E.state = () => ({ view, si, gi, sel, focus, tool, color, cx, cy, entry: entry && entry.id, ci, dirty: dirty.size, cat: stories.map(s => !!s.cat) });
})();
