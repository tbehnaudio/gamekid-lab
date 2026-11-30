/* editor.js - STORY (Dev Room). The painter: a pixel editor for any picture in the game.
   Open it from the easel in the clubhouse. It lists every tile, person, animal, item and battle picture of every story, lets you
   draw them 16 colors + clear, and SAVE puts them in the shared room so everyone sees them at once.
   tools/pull_sprites.js then copies them into art/drawn.js in the repo. Format and names: DESIGN.md, "Hand-drawn sprites".
   Keys: arrows move, {A} paints, {B} next color, {MENU} menu. Mouse or finger: tap or drag on the grid, tap a color. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const E = G.editor = { on: false };

  /* ---------------- what we are working on ---------------- */
  const work = {}, base = {}, thumbs = {}, pending = {};      // key -> grid being edited / its rows when opened or last saved / small picture / rows just sent
  let dirty = new Set();
  const stories = G.STORY_PAGES.map(s => ({ id: s[0], page: s[1], name: s[2], cat: null, busy: false, err: '' }));
  let view = 'browse', si = 0, gi = 0, focus = 2, sel = 0, page = 0;
  let entry = null, ci = 0, grid = null, cell = null, cx = 0, cy = 0, color = 0, tool = 'PEN', undo = [], rep = { dir: null, t: 0 }, stroke = false;
  let layout = null, modalOn = false;

  const rowsOf = g => G.gridToRows(g);
  function ensure(c) {
    if (!work[c.key]) { const d = G.drawnRows(c.key); work[c.key] = d ? G.rowsToGrid(d) : G.canvasToGrid(c.raw()); base[c.key] = rowsOf(work[c.key]); }
    return work[c.key];
  }
  function touch(key) { delete thumbs[key]; if (work[key] && rowsOf(work[key]) !== base[key]) dirty.add(key); else dirty.delete(key); }
  function pic(c) {                                           // a small canvas of how this cell looks right now
    if (!thumbs[c.key]) thumbs[c.key] = work[c.key] ? G.drawnCanvas(rowsOf(work[c.key])) : (G.drawnRows(c.key) ? G.drawnCanvas(G.drawnRows(c.key)) : c.raw());
    return thumbs[c.key];
  }
  const isDrawn = e => e.cells.some(c => G.DRAWN[c.key]);
  const isDirty = e => e.cells.some(c => dirty.has(c.key));

  /* ---------------- other pages' pictures: load each page quietly in a hidden frame, only to list its pictures ---------------- */
  function loadCat(i) {
    const s = stories[i];
    if (s.cat || s.busy) return;
    if (s.id === (G.story && G.story.id)) { s.cat = G.catalog(); return; }
    s.busy = true;
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:288px;border:0;visibility:hidden';
    const fail = why => { if (!s.cat) { s.err = why; s.busy = false; } };
    f.onload = () => { try { s.cat = f.contentWindow.G.catalog(); s.busy = false; } catch (e) { fail('CANNOT LIST'); } };
    setTimeout(() => fail('TOOK TOO LONG'), 12000);
    f.src = s.page + '?catalog=1'; document.body.appendChild(f);          // kept for the whole visit: the pictures are painted by that page's own code
  }
  const list = () => { const c = stories[si].cat; return c ? c.filter(e => e.group === G.GROUPS[gi]) : []; };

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
    G.rect(0, 0, 160, 11, C.IN); G.text('PAINTER', 3, 2, C.CR); G.text(dirty.size ? dirty.size + ' UNSAVED' : G.dev.room.status === 'demo' ? 'DEMO ROOM' : '', 160 - 6 * 10 - 3, 2, dirty.size ? C.AM : C.PW);
    arrows(s.name, 4, 13, 152, focus === 0);
    arrows(G.GROUPS[gi] + (s.cat ? ' ' + items.length : ''), 4, 24, 152, focus === 1);
    if (!s.cat) { G.textCenter(s.err ? s.err : 'LOADING...', 70, C.IN); return; }
    if (!items.length) { G.textCenter('NOTHING HERE', 70, C.PW); return; }
    const per = COLS * ROWS, pages = Math.ceil(items.length / per);
    page = Math.floor(sel / per);
    for (let k = 0; k < per; k++) {
      const i = page * per + k; if (i >= items.length) break;
      const e = items[i], x = PX + (k % COLS) * PITCH, y = PY + Math.floor(k / COLS) * PITCH;
      G.rect(x - 1, y - 1, 18, 18, focus === 2 && i === sel ? C.AM : C.PW); G.rect(x, y, 16, 16, C.CR);
      fitBlit(pic(e.cells[0]), x, y, 16);
      if (isDirty(e)) G.rect(x + 13, y, 3, 3, C.RB); else if (isDrawn(e)) G.rect(x + 13, y, 3, 3, C.EM);
    }
    const e = items[Math.min(sel, items.length - 1)];
    G.rect(0, 132, 160, 12, C.IN); G.text(e.label.slice(0, 18), 3, 134, C.CR);
    if (pages > 1) G.text((page + 1) + '/' + pages, 160 - 6 * (String(pages).length * 2 + 1) - 3, 134, C.PW);
  }

  function gridBox() {
    const w = grid[0].length, h = grid.length, cs = Math.max(1, Math.min(Math.floor(96 / w), Math.floor(96 / h)));
    return { cs, x: 2 + ((96 - w * cs) >> 1), y: 12 + ((96 - h * cs) >> 1), w, h };
  }
  const BUTTONS = ['UNDO', 'FLIP', 'SAVE', 'TOOL', 'MENU'];
  function drawDraw() {
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN);
    const name = (entry.label + (cell.label ? ' ' + cell.label : '')).slice(0, 24);
    G.text(name, 3, 2, C.CR); if (dirty.has(cell.key)) G.text('*', 154, 2, C.AM);
    const gb = layout = gridBox(), cs = gb.cs;
    G.rect(gb.x - 1, gb.y - 1, gb.w * cs + 2, gb.h * cs + 2, C.IN);
    for (let y = 0; y < gb.h; y++) for (let x = 0; x < gb.w; x++) {
      const c = grid[y][x], px = gb.x + x * cs, py = gb.y + y * cs, s = cs > 3 ? cs - 1 : cs;
      if (c < 0) checker(px, py, s, s, Math.max(1, s >> 1)); else G.rect(px, py, s, s, c);
    }
    const blink = (G.tick >> 3) & 1, kx = gb.x + cx * cs, ky = gb.y + cy * cs, k = cs > 3 ? cs - 1 : cs;
    const ring = blink ? C.IN : C.CR;
    G.rect(kx - 1, ky - 1, k + 2, 1, ring); G.rect(kx - 1, ky + k, k + 2, 1, ring); G.rect(kx - 1, ky, 1, k, ring); G.rect(kx + k, ky, 1, k, ring);
    // colors
    for (let i = 0; i < 16; i++) {
      const x = 106 + (i % 4) * 13, y = 12 + (i >> 2) * 13;
      if (color === i) { G.rect(x - 1, y - 1, 14, 14, C.IN); G.rect(x, y, 12, 12, C.CR); G.rect(x + 2, y + 2, 8, 8, i); }       // the chosen color sits in a frame
      else { G.rect(x, y, 12, 12, C.IN); G.rect(x + 1, y + 1, 10, 10, i); }
    }
    G.rect(106, 65, 51, 12, color < 0 ? C.AM : C.IN); checker(107, 66, 49, 10, 5); G.text('CLEAR', 121, 67, C.IN);
    // preview
    G.rect(106, 80, 51, 28, C.CR); G.rect(130, 80, 27, 28, C.IN);
    const pc = G.drawnCanvas(rowsOf(grid)), sw = Math.min(pc.width, 22), sh = Math.min(pc.height, 26);
    G.ctx.drawImage(pc, 0, 0, sw, sh, 107, 81, sw, sh); G.ctx.drawImage(pc, 0, 0, sw, sh, 131, 81, sw, sh);
    G.text(gb.w + 'X' + gb.h, 108, 99, C.PW);
    // the other pictures of this one (a person has twelve)
    if (entry.cells.length > 1) entry.cells.forEach((c, i) => {
      const x = 2 + i * 13, y = 111;
      G.rect(x - 1, y - 1, 14, 14, i === ci ? C.AM : C.PW); G.rect(x, y, 12, 12, C.CR); fitBlit(pic(c), x, y, 12);
      if (dirty.has(c.key)) G.rect(x + 10, y, 2, 2, C.RB);
    });
    BUTTONS.forEach((b, i) => {
      const x = 2 + i * 31, label = b === 'TOOL' ? tool : b;
      G.rect(x, 128, 30, 13, C.IN); G.rect(x + 1, 129, 28, 11, b === 'SAVE' && dirty.size ? C.AM : C.RO);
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
    grid[y][x] = c; touch(cell.key);
  }
  function fill(x, y, c) {
    const from = grid[y][x]; if (from === c) return;
    const todo = [[x, y]];
    while (todo.length) {
      const [i, j] = todo.pop();
      if (i < 0 || j < 0 || j >= grid.length || i >= grid[0].length || grid[j][i] !== from) continue;
      grid[j][i] = c; todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    }
    touch(cell.key);
  }
  function useTool(x, y, dragging) {
    if (tool === 'PEN') setPx(x, y, color);
    else if (dragging) return;
    else if (tool === 'FILL') fill(x, y, color);
    else { color = grid[y][x]; tool = 'PEN'; }
  }
  function begin() { snapshot(); stroke = true; }
  function doUndo() { if (!undo.length) { G.toast('NOTHING TO UNDO'); return; } grid = work[cell.key] = JSON.parse(undo.pop()); touch(cell.key); }
  function flip() { snapshot(); grid.forEach(r => r.reverse()); touch(cell.key); G.toast('FLIPPED'); }
  function setCell(i) { ci = i; cell = entry.cells[i]; grid = ensure(cell); cx = Math.min(cx, grid[0].length - 1); cy = Math.min(cy, grid.length - 1); undo = []; }
  const nextColor = d => { color = ((color + 1 + d + 17) % 17) - 1; };       // -1 (clear), then 0..15

  /* ---------------- saving: to the shared room; tools/pull_sprites.js copies from there into the repo ---------------- */
  function save() {
    const keys = Array.from(dirty);
    if (!keys.length) { G.toast('NOTHING NEW TO SAVE'); return; }
    keys.forEach(k => {
      const rows = rowsOf(work[k]); G.setDrawn(k, rows); base[k] = rows; dirty.delete(k); delete thumbs[k];
      pending[k] = { rows, at: Date.now() };
      G.dev.room.putSprite(k, rows).catch(() => G.toast('NOT SAVED: NO CONNECTION'));
    });
    G.toast('SAVED ' + keys.length + ' (EVERYONE SEES IT)');
  }
  function removeSaved() {
    const k = cell.key;
    G.setDrawn(k, null); pending[k] = { rows: '', at: Date.now() }; G.dev.room.putSprite(k, '').catch(() => {});
    delete work[k]; delete base[k]; delete thumbs[k]; dirty.delete(k); setCell(ci); G.toast('BACK TO THE CODE VERSION');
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
      if (d && !G.validRows(d)) return;
      if (d) G.DRAWN[s.k] = d; else delete G.DRAWN[s.k];
      delete thumbs[s.k]; if (!dirty.has(s.k) && !(view === 'draw' && cell && cell.key === s.k)) { delete work[s.k]; delete base[s.k]; }
      any = true;
    });
    if (any) G.forgetPainted();
  };

  /* ---------------- the menu ---------------- */
  async function menu() {
    while (true) {
      const i = await G.ask(['TOOL: ' + tool, 'COPY FROM...', 'CLEAR ALL', 'RESET TO CODE', 'USE CODE VERSION FOR GOOD', 'SAVE ALL CHANGES', 'BACK TO LIST', 'CLOSE MENU'], { x: 30, y: 14, w: 120 });
      if (i === 0) { tool = tool === 'PEN' ? 'FILL' : tool === 'FILL' ? 'PICK' : 'PEN'; continue; }
      if (i === 1) {
        const labels = entry.cells.map((c, n) => (c.label || 'THIS') + (n === ci ? ' (HERE)' : ''));
        const j = entry.cells.length > 1 ? await G.ask(labels, { x: 30, y: 14, w: 100, rows: 8 }) : -1;
        if (j >= 0 && j !== ci) {
          const src = ensure(entry.cells[j]);
          if (src.length === grid.length && src[0].length === grid[0].length) { snapshot(); grid = work[cell.key] = JSON.parse(JSON.stringify(src)); touch(cell.key); G.toast('COPIED'); }
        }
      } else if (i === 2) { snapshot(); grid = work[cell.key] = G.blankGrid(grid[0].length, grid.length); touch(cell.key); }
      else if (i === 3) { snapshot(); grid = work[cell.key] = G.canvasToGrid(cell.raw()); touch(cell.key); G.toast('RESET (SAVE TO KEEP IT)'); }
      else if (i === 4) { const ok = await G.ask(['YES, REMOVE THE DRAWN ONE', 'NO'], { x: 20, y: 40, w: 130 }); if (ok === 0) removeSaved(); }
      else if (i === 5) save();
      else if (i === 6) { view = 'browse'; }
      return;
    }
  }

  /* ---------------- the frame loop ---------------- */
  async function leave() {
    if (dirty.size) {
      const i = await G.ask(['SAVE AND LEAVE', 'LEAVE, KEEP EDITS UNSAVED', 'STAY'], { x: 20, y: 50, w: 130 });
      if (i === 0) save(); else if (i !== 1) return false;
    }
    return true;
  }
  let hinted = false;
  function open(e) { entry = e; cx = 0; cy = 0; setCell(0); view = 'draw'; if (!hinted) { hinted = true; G.toast('{A} PAINT {B} COLOR {MENU} MENU'); } }
  function browseKey(b) {
    const items = list(), per = COLS * ROWS;
    if (b === 'up') { if (focus === 2) { if (sel >= COLS) sel -= COLS; else focus = 1; } else if (focus === 1) focus = 0; }
    else if (b === 'down') { if (focus < 2) { focus++; } else if (sel + COLS < items.length) sel += COLS; }
    else if (b === 'left' || b === 'right') {
      const d = b === 'left' ? -1 : 1;
      if (focus === 0) { si = (si + stories.length + d) % stories.length; sel = 0; loadCat(si); }
      else if (focus === 1) { gi = (gi + G.GROUPS.length + d) % G.GROUPS.length; sel = 0; }
      else if (items.length) sel = Math.max(0, Math.min(items.length - 1, sel + d));
    }
    else if (b === 'a' && focus === 2 && items.length) open(items[sel]);
    else if (b === 'a' && focus < 2) browseKey('right');
  }
  async function modal(fn) { modalOn = true; try { await fn(); } finally { modalOn = false; G.input.clear(); } }     // a list or question is open: the loop waits
  async function loop() {
    while (E.on) {
      await G.frame();
      if (modalOn) continue;
      const b = G.input.pop();
      if (view === 'browse') {
        if (b === 'b' || b === 'start') { let ok = false; await modal(async () => { ok = await leave(); }); if (ok) break; continue; }
        if (b) browseKey(b);
        continue;
      }
      if (b === 'start') { await modal(menu); continue; }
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
      else {
        const k = Math.floor((x - PX) / PITCH) + Math.floor((y - PY) / PITCH) * COLS, i = page * COLS * ROWS + k;
        if (x >= PX && y >= PY && (x - PX) / PITCH < COLS && k < COLS * ROWS && i < items.length) { focus = 2; sel = i; open(items[i]); }
      }
      return;
    }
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
  function onDown(e) { if (!E.on || G.listUI) return; e.preventDefault(); const [x, y] = at(e); try { G.cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } tap(x, y); }
  function onMove(e) {
    if (!E.on || !dragging || view !== 'draw' || G.listUI) return;
    const [x, y] = at(e), gb = layout;
    if (!inside(x, y, gb.x, gb.y, gb.w * gb.cs, gb.h * gb.cs)) return;
    cx = Math.floor((x - gb.x) / gb.cs); cy = Math.floor((y - gb.y) / gb.cs); if (tool === 'PEN') useTool(cx, cy, true);
  }
  const onUp = () => { dragging = false; };
  const onKey = e => {                                                                                  // extra keys: [ and ] pick colors, E is clear, U undoes, V flips
    if (!E.on || view !== 'draw' || G.listUI || e.metaKey || e.ctrlKey) return;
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
  E.state = () => ({ view, si, gi, sel, focus, tool, color, cx, cy, entry: entry && entry.id, ci, dirty: dirty.size, cat: stories.map(s => !!s.cat) });
})();
