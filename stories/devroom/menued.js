/* menued.js - STORY (Dev Room). The MENU EDITOR: the whiteboard in the clubhouse. A box-based wireframe of every menu and panel the game draws:
   grab a box, move it, resize it, recolour it, and see the real thing with sample words. Changes are records in the shared store
   (story/<id>/ui/<box id>, format and meaning: src/ui_layout.js); the engine reads them every frame, so a change shows at once, in the
   story you are playing too. TARGET picks who the change is for: ALL STORIES (the shared default) or one story (its own, over the default).

   THE LISTS (like the dialog editor): a bar at the top picks the story (LEFT/RIGHT; ALL STORIES is the shared default), then that story's boxes in a
   scrolling list (yellow = changed from the built-in). A opens one on the BOARD; B comes back to the list. PAUSE MENU ROWS is in the list too.
   THE BOARD   A picker along the top (< NAME >) steps through that story's screens: WORLD, PAUSE MENU, BATTLE, TEXT SCREEN, TITLE SCREEN, and its own lists.
   Each box is drawn as an outline with its words as bars; the amber one is selected and has a red corner to drag for size. The bottom buttons:
       MOVE / SIZE   what the arrow keys and the D-pad do to the selected box (a drag with a finger or mouse does both: inside moves, the red corner sizes)
       NEXT          the next box on this screen (A does the same)
       LIVE          the real boxes with sample words, full size. WIRE comes back (A or B does too).
       MORE (START)  the long menu: pick a box, screen, step, colours, the pause menu's rows, reset, back to the list.
   WHAT CAN CHANGE   place and size of every box (lists keep growing to fit their words until you size them), fill and edge colour, and the pause
   menu's rows (reorder, hide, rename). Text inside a box follows it (the dialogue box fits as many letters and lines as its size allows). */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const E = () => G.editor;
  const UI = G.UI;
  const COLOR_NAMES = ['CREAM', 'LAVENDER', 'PERIWINKLE', 'INK', 'ROSE', 'SKY', 'MINT', 'BUTTER', 'PEACH', 'RUBY', 'AMBER', 'EMERALD', 'SAPPHIRE', 'AMETHYST', 'TEAL', 'WALNUT'];
  const K = 0.8, OX = 16, OY = 14;                          // the board: the game screen at four fifths, and where it starts

  let W = null;                                             // the editor on screen now
  const sidName = id => id === UI.SHARED ? 'ALL STORIES' : ((G.STORY_PAGES.find(p => p[0] === id) || [])[2] || id).toUpperCase();
  const targets = () => [UI.SHARED].concat(G.STORY_PAGES.map(p => p[0]));
  const gnames = () => UI.groupsFor(W.target);                 // the screens this target has: the engine's, and its own lists
  const groupIds = () => UI.ORDER.filter(id => UI.DEFS[id].group === gnames()[W.g]);
  /* a list that was never sized by hand is as tall as its lines and as wide as its longest one (what the game does), so the sketch shows that, not the nominal box */
  const items = id => (G.SAMPLE_LISTS && G.SAMPLE_LISTS[id]) || UI.DEFS[id].sample || (/MENUS?$/.test(UI.DEFS[id].group) && id !== 'toast' ? ['ONE', 'TWO', 'THREE'] : null);
  function geo(id) {
    const g = UI.get(id, W.target), it = items(id); if (!it) return g;
    const o = Object.assign({}, g), rows = Math.max(1, it.length), longest = it.reduce((m, t) => Math.max(m, t.length), 0);
    if (g.ov.h == null) o.h = Math.min(rows, g.rows || rows) * 10 + 8;
    if (g.ov.w == null) o.w = Math.min(G.W - 4, Math.max(g.w, longest * 6 + 16));
    o.x = Math.max(2, Math.min(o.x, G.W - 2 - o.w)); return o;
  }
  const keyOf = id => UI.recordKey(W.target, id);
  const scale = () => (W.live ? 1 : K), ox = () => (W.live ? 0 : OX), oy = () => (W.live ? 0 : OY);

  /* ---- changing a box: the record is updated at once (the engine reads it every frame); the room is told when you stop ---- */
  const recOf = id => Object.assign({ x: null, y: null, w: null, h: null, fill: null, edge: null }, UI.read(W.target, id) || {});
  function change(id, patch) {
    const r = recOf(id); Object.assign(r, patch);
    const d = UI.DEFS[id];
    if (patch.x != null || patch.y != null) { r.x = Math.max(-40, Math.min(G.W - 4, Math.round(r.x == null ? geo(id).x : r.x))); r.y = Math.max(-40, Math.min(G.H - 4, Math.round(r.y == null ? geo(id).y : r.y))); }
    if (patch.w != null || patch.h != null) { r.w = Math.max(16, Math.min(G.W, Math.round(r.w == null ? geo(id).w : r.w))); r.h = Math.max(12, Math.min(G.H, Math.round(r.h == null ? geo(id).h : r.h))); }
    if (r.x == null && r.y == null && r.w == null && r.h == null) { r.x = geo(id).x; r.y = geo(id).y; }
    G.setDrawn(keyOf(id), UI.format(r)); W.dirty.add(id); W.idle = 40;
  }
  function flush() { W.dirty.forEach(id => { E().api.put(keyOf(id), G.DRAWN[keyOf(id)] || ''); }); if (W.dirty.size) G.toast('SAVED FOR ' + sidName(W.target)); W.dirty.clear(); }
  function reset(id) { G.setDrawn(keyOf(id), null); E().api.put(keyOf(id), ''); W.dirty.delete(id); }

  /* ---- drawing ---- */
  const line = (x, y, w, h, c) => { G.rect(x, y, w, 1, c); G.rect(x, y + h - 1, w, 1, c); G.rect(x, y, 1, h, c); G.rect(x + w - 1, y, 1, h, c); };
  const rect = id => { const g = geo(id), s = scale(); return { x: Math.round(ox() + g.x * s), y: Math.round(oy() + g.y * s), w: Math.max(4, Math.round(g.w * s)), h: Math.max(4, Math.round(g.h * s)) }; };
  function drawBoard() {
    if (!W || W.busy) return;
    const ids = groupIds();
    if (W.live) {
      G.rect(0, 0, 160, 144, C.PW); for (let y = 0; y < 144; y += 8) for (let x = (y >> 3) & 1 ? 8 : 0; x < 160; x += 16) G.rect(x, y, 8, 8, C.LV);
      G.previewUI(W.sel);
      const r = rect(W.sel); line(r.x - 1, r.y - 1, r.w + 2, r.h + 2, C.AM);
      G.rect(120, 0, 40, 11, C.IN); G.text('WIRE', 128, 2, C.AM);
      return;
    }
    G.rect(0, 0, 160, 144, C.IN);
    G.rect(OX, OY, Math.round(160 * K), Math.round(144 * K), C.CR);
    for (let gx = 0; gx <= 160; gx += 16) G.rect(OX + Math.round(gx * K), OY, 1, Math.round(144 * K), C.LV);
    for (let gy = 0; gy <= 144; gy += 16) G.rect(OX, OY + Math.round(gy * K), Math.round(160 * K), 1, C.LV);
    ids.forEach(id => {
      const r = rect(id), on = id === W.sel, d = UI.DEFS[id], g = geo(id);
      if (d.style) { G.rect(r.x, r.y, r.w, r.h, g.edge); G.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, g.fill); }
      line(r.x, r.y, r.w, r.h, on ? C.AM : C.IN); if (on) line(r.x + 1, r.y + 1, r.w - 2, r.h - 2, C.AM);
      const ink = d.style ? UI.ink(g.fill) : C.IN, it = items(id);
      if (it) it.forEach((t, i) => { if (8 + i * 8 + 6 <= r.h) G.rect(r.x + 5, r.y + 4 + i * 8, Math.min(r.w - 8, Math.round(t.length * 4.8)), 2, ink); });          // the words, as bars
      else if (id === 'dialog' || id === 'panel') { const gr = id === 'dialog' ? UI.dialogGrid() : UI.panelGrid(); for (let i = 0; i < Math.min(gr.rows, 8); i++) G.rect(r.x + 6, r.y + (id === 'dialog' ? 8 : 16) + i * 8, Math.round((r.w - 12) * (i % 3 === 2 ? 0.6 : 0.95)), 2, ink); }
      const tag = d.label.slice(0, 14), ty = r.y >= OY + 8 ? r.y - 8 : r.y + r.h + 1;                        // the name rides on a tag outside the box, so it never covers the words
      G.rect(r.x, ty, tag.length * 6 + 2, 8, on ? C.AM : C.PW); G.text(tag, r.x + 1, ty + 1, on ? C.IN : C.CR);
      if (on && !d.move) G.rect(r.x + r.w - 5, r.y + r.h - 5, 5, 5, C.RB);
    });
    /* the screen picker: < NAME > (tap the arrows, or the name for the next one) */
    const gs = gnames(), gname = gs[W.g];
    G.rect(0, 0, 160, 11, C.IN); G.rect(1, 1, 14, 10, C.PW); G.rect(145, 1, 14, 10, C.PW); G.text('<', 5, 2, C.CR); G.text('>', 149, 2, C.CR);
    G.rect(17, 1, 126, 10, C.AM); G.text(gname.slice(0, 20), 17 + Math.floor((126 - Math.min(20, gname.length) * 6) / 2), 2, C.IN);
    W.tabRects = [[1, 1, 14, 10], [17, 1, 126, 10], [145, 1, 14, 10]];
    /* the readout and the buttons */
    const g = geo(W.sel), d = UI.DEFS[W.sel];
    G.rect(0, 129, 160, 15, C.IN);
    G.rect(OX, 121, Math.round(160 * K), 8, C.IN); G.text(((W.target === UI.SHARED ? 'ALL' : W.target.slice(0, 5).toUpperCase()) + ' ' + d.label + ' ' + g.x + ',' + g.y + (d.move ? '' : ' ' + g.w + 'x' + g.h)).slice(0, 21), OX + 2, 121, C.CR);
    let bx = 2; W.btnRects = [];
    W.btns().forEach((b, i) => { const w = b.length * 6 + 6, on = i === W.focus; G.rect(bx, 131, w, 11, on ? C.AM : C.PW); G.text(b, bx + 3, 133, on ? C.IN : C.CR); W.btnRects.push([bx, 131, w, 11]); bx += w + 3; });
  }
  G.overlays.push(drawBoard);

  /* ---- the pointer: inside a box moves it, the red corner sizes it, a tap on a tab or a button does what it says ---- */
  (function () {
    const cv = document.getElementById('screen'); if (!cv) return;
    const toGame = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
    const live = () => W && !W.busy;
    const hit = (x, y) => { const ids = groupIds().slice().reverse(); return ids.find(id => { const r = rect(id); return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }); };
    let drag = null;
    cv.addEventListener('pointerdown', e => {
      if (!live()) return; e.stopImmediatePropagation(); e.preventDefault();
      const [x, y] = toGame(e);
      if (W.live) { if (x > 120 && y < 11) W.act = 'wire'; else { const id = hit(x, y); if (id) { W.sel = id; } drag = { id: W.sel, x, y, mode: 'move' }; } return; }
      const tb = (W.tabRects || []).findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
      if (tb >= 0) { W.act = 'tab' + tb; return; }
      const bb = (W.btnRects || []).findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
      if (bb >= 0) { W.focus = bb; W.act = 'btn' + bb; return; }
      const sr = rect(W.sel), corner = !UI.DEFS[W.sel].move && x >= sr.x + sr.w - 9 && x <= sr.x + sr.w + 3 && y >= sr.y + sr.h - 9 && y <= sr.y + sr.h + 3;
      const id = corner ? W.sel : hit(x, y);
      if (id) { W.sel = id; const g = geo(id); drag = { id, x, y, mode: corner ? 'size' : 'move', gx: g.x, gy: g.y, gw: g.w, gh: g.h }; }
    }, true);
    cv.addEventListener('pointermove', e => {
      if (!drag || !live()) return; e.stopImmediatePropagation(); e.preventDefault();
      const [x, y] = toGame(e), s = scale();
      if (!drag.gx && drag.gx !== 0) { const g = geo(drag.id); Object.assign(drag, { gx: g.x, gy: g.y, gw: g.w, gh: g.h }); }
      const dx = (x - drag.x) / s, dy = (y - drag.y) / s;
      if (drag.mode === 'move') change(drag.id, { x: drag.gx + dx, y: drag.gy + dy }); else change(drag.id, { w: drag.gw + dx, h: drag.gh + dy });
    }, true);
    const up = e => { if (drag) { drag = null; if (live()) { e.stopImmediatePropagation(); e.preventDefault(); } } };
    cv.addEventListener('pointerup', up, true); cv.addEventListener('pointercancel', () => { drag = null; }, true);
    cv.addEventListener('click', e => { if (live()) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  })();

  /* ---- the long menu and its pickers ---- */
  async function pickColor(title, now) {
    const items = ['BUILT-IN'].concat(COLOR_NAMES);
    const i = await G.boxMenu(items.concat('-', 'BACK'), { title, idx: now == null ? 0 : now + 1, hint: 'A: PICK   B: BACK', tint: n => (n >= 1 && n <= 16 ? n - 1 : null) });
    if (i < 0 || i === items.length + 1) return undefined;
    return i === 0 ? null : i - 1;
  }
  async function more() {
    W.busy = true; let idx = 0;
    const STEPS = [1, 4, 8];
    const set = (id, f) => { const r = UI.read(W.target, id); return r && r[f] != null; };
    try {
      while (true) {
        const d = UI.DEFS[W.sel], g = geo(W.sel), ids = groupIds(), groups = gnames();
        const rows = ['BOX\t' + d.label, 'SCREEN\t' + groups[W.g], 'STEP\t' + W.step + ' PX',
          d.style ? 'FILL COLOUR\t' + (set(W.sel, 'fill') ? COLOR_NAMES[g.fill] : 'BUILT-IN') : '-', d.style ? 'EDGE COLOUR\t' + (set(W.sel, 'edge') ? COLOR_NAMES[g.edge] : 'BUILT-IN') : '-',
          'PAUSE MENU ROWS', 'RESET THIS BOX', 'RESET EVERY BOX HERE', '-', 'BACK TO THE BOARD', 'BACK TO THE LIST'];
        const i = await G.boxMenu(rows, {
          title: 'MENU EDITOR: ' + sidName(W.target).slice(0, 12), idx, hint: 'LEFT/RIGHT CHANGES A VALUE',
          side: (n, dir) => {
            if (n === 0) { const k = (ids.indexOf(W.sel) + ids.length + dir) % ids.length; W.sel = ids[k]; }
            else if (n === 1) { W.g = (W.g + groups.length + dir) % groups.length; W.sel = groupIds()[0]; }
            else if (n === 2) W.step = STEPS[(STEPS.indexOf(W.step) + STEPS.length + dir) % STEPS.length];
            else return undefined;
            return ['BOX\t' + UI.DEFS[W.sel].label, 'SCREEN\t' + groups[W.g], 'STEP\t' + W.step + ' PX'].concat(rows.slice(3));
          } });
        if (i < 0 || i === 9) return;
        idx = i;
        if (i === 10) { W.leave = true; return; }
        if (i === 3 || i === 4) {
          if (!UI.DEFS[W.sel].style) continue;
          const c = await pickColor(i === 3 ? 'FILL COLOUR' : 'EDGE COLOUR', i === 3 ? geo(W.sel).fill : geo(W.sel).edge);
          if (c !== undefined) { const r = recOf(W.sel); r[i === 3 ? 'fill' : 'edge'] = c; if (r.x == null && r.w == null) { r.x = geo(W.sel).x; r.y = geo(W.sel).y; } G.setDrawn(keyOf(W.sel), UI.format(r)); W.dirty.add(W.sel); flush(); }
        } else if (i === 5) await pauseRows();
        else if (i === 6) { reset(W.sel); G.toast('BOX BACK TO ' + (W.target === UI.SHARED ? 'THE BUILT-IN PLACE' : 'THE SHARED ONE')); }
        else if (i === 7) { groupIds().forEach(reset); G.toast('THIS SCREEN BACK'); }
      }
    } finally { W.busy = false; G.input.clear(); }
  }

  /* the pause menu's rows: story/<target>/ui/menurows, e.g. 'bag,!save,sound:SFX' */
  async function pauseRows() {
    const key = UI.recordKey(W.target, 'menurows'), defaults = G.MENU_DEFAULTS || [];
    const rules = G.parseMenuRows(G.DRAWN[key] || '');
    let order = defaults.map(d => d.id);
    const listed = rules.map(r => r.id).filter(id => order.indexOf(id) >= 0), slots = []; order.forEach((id, k) => { if (listed.indexOf(id) >= 0) slots.push(k); });
    const o2 = order.slice(); slots.forEach((at, k) => { o2[at] = listed[k]; }); order = o2;
    const state = {}; defaults.forEach(d => { const r = rules.find(x => x.id === d.id); state[d.id] = { hidden: !!(r && r.hidden), label: (r && r.label) || '' }; });
    const nameOf = id => state[id].label || (defaults.find(d => d.id === id) || { label: id }).label;
    const save = () => {
      const tok = order.map(id => (state[id].hidden ? '!' : '') + id + (state[id].label ? ':' + state[id].label : ''));
      const plain = tok.join(',') === defaults.map(d => d.id).join(',');
      const v = plain ? '' : tok.join(',');
      G.setDrawn(key, v || null); E().api.put(key, v);
    };
    let idx = 0;
    while (true) {
      const items = order.map(id => (state[id].hidden ? '(HIDDEN) ' : '') + nameOf(id)).concat('-', 'BACK');
      const i = await G.boxMenu(items, { title: 'PAUSE ROWS: ' + sidName(W.target).slice(0, 12), idx, hint: 'A: CHANGE A ROW   CLOSE STAYS LAST' });
      if (i < 0 || i === items.length - 1) return;
      idx = i; const id = order[i];
      const a = await G.boxMenu(['MOVE UP', 'MOVE DOWN', state[id].hidden ? 'SHOW' : 'HIDE', 'RENAME', 'ORIGINAL NAME', '-', 'BACK'], { title: nameOf(id), hint: 'A: DO IT   B: BACK' });
      if (a === 0 && i > 0) { [order[i - 1], order[i]] = [order[i], order[i - 1]]; idx = i - 1; save(); }
      else if (a === 1 && i < order.length - 1) { [order[i + 1], order[i]] = [order[i], order[i + 1]]; idx = i + 1; save(); }
      else if (a === 2) { state[id].hidden = !state[id].hidden; save(); }
      else if (a === 3) { const t = await G.typeText({ title: 'ROW NAME', text: nameOf(id), max: 12, hint: 'WHAT THE ROW SAYS' }); if (t != null) { const v = String(t).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim(); state[id].label = v && v !== (defaults.find(d => d.id === id) || {}).label ? v : ''; save(); } }
      else if (a === 4) { state[id].label = ''; save(); }
    }
  }

  /* ---- the board: one box's screen, drawn as a wireframe or as the real thing ---- */
  async function board(sel) {
    W.g = Math.max(0, gnames().indexOf(UI.DEFS[sel].group)); W.sel = sel; W.mode = 'move'; W.live = false; W.leave = false; W.focus = 0; W.act = null; W.busy = false;
    G.input.clear();
    const press = name => {
      if (name === 'MOVE' || name === 'SIZE') { if (!UI.DEFS[W.sel].move) W.mode = W.mode === 'move' ? 'size' : 'move'; else G.toast('THIS ONE ONLY MOVES'); }
      else if (name === 'NEXT') { const ids = groupIds(); W.sel = ids[(ids.indexOf(W.sel) + 1) % ids.length]; if (UI.DEFS[W.sel].move) W.mode = 'move'; }
      else if (name === 'LIVE') W.live = true;
    };
    try {
      while (!W.leave) {
        await G.frame();
        const b = G.input.pop(); let act = W.act; W.act = null;
        if (b) {
          const d = UI.DEFS[W.sel], s = W.step, dx = b === 'left' ? -s : b === 'right' ? s : 0, dy = b === 'up' ? -s : b === 'down' ? s : 0;
          if (dx || dy) { const g = geo(W.sel); if (W.mode === 'size' && !d.move) change(W.sel, { w: g.w + dx, h: g.h + dy }); else change(W.sel, { x: g.x + dx, y: g.y + dy }); }
          else if (b === 'a') act = W.live ? 'wire' : 'next';
          else if (b === 'b') { if (W.live) act = 'wire'; else W.leave = true; }          // B: back to the list
          else if (b === 'start') act = W.live ? 'wire' : 'more';
        }
        if (act === 'wire') W.live = false;
        else if (act === 'next') press('NEXT');
        else if (act === 'more') await more();
        else if (act && act.indexOf('tab') === 0) { const n = gnames().length, k = +act.slice(3); W.g = (W.g + n + (k === 0 ? -1 : 1)) % n; W.sel = groupIds()[0]; W.mode = 'move'; }
        else if (act && act.indexOf('btn') === 0) { const nm = W.btns()[+act.slice(3)]; if (nm === 'MORE') await more(); else press(nm); }
        if (W.idle > 0 && --W.idle === 0) flush();
      }
    } finally { flush(); }
  }

  /* ---- the lists, like the dialog editor's: a story bar (LEFT/RIGHT, or A for the next), then that story's boxes; A opens one on the board ---- */
  const SCREEN = { WORLD: 'WORLD', 'PAUSE MENU': 'PAUSE', BATTLE: 'BATTLE', 'TEXT SCREEN': 'TEXT', 'TITLE SCREEN': 'TITLE' };
  async function run(start) {
    W = { g: 0, sel: UI.ORDER[0], target: UI.SHARED, mode: 'move', step: 1, live: false, busy: true, focus: 0, dirty: new Set(), idle: 0, act: null, leave: false, tabRects: [], btnRects: [],
      btns: () => [W.mode === 'move' ? 'MOVE' : 'SIZE', 'NEXT', 'LIVE', 'MORE'] };
    const T = targets(); let idx = 1;
    const rowsFor = () => {
      const ids = UI.boxesFor(W.target);
      return { ids, rows: ['< ' + sidName(W.target).slice(0, 19) + ' >'].concat(ids.map(id => UI.DEFS[id].label + '\t' + (SCREEN[UI.DEFS[id].group] || 'LISTS')), '-', 'PAUSE MENU ROWS', '-', 'BACK') };
    };
    try {
      if (start && UI.DEFS[start]) { W.busy = false; await board(start); }
      while (true) {
        W.busy = true;
        const { ids, rows } = rowsFor();
        const i = await G.boxMenu(rows, { title: 'MENU EDITOR', idx, hint: 'L/R: STORY  YELLOW: SET',
          tint: n => { const id = ids[n - 1]; return id && UI.read(W.target, id) ? C.BT : null; },
          side: (n, dir) => { if (n === 0) { flush(); W.target = T[(T.indexOf(W.target) + T.length + dir) % T.length]; idx = 1; return rowsFor().rows; } } });
        if (i < 0 || i === rows.length - 1) return;
        idx = i;
        if (i === 0) { flush(); W.target = T[(T.indexOf(W.target) + 1) % T.length]; idx = 1; }
        else if (rows[i] === 'PAUSE MENU ROWS') await pauseRows();
        else if (ids[i - 1]) await board(ids[i - 1]);
      }
    } finally { flush(); W = null; G.input.clear(); }
  }
  G.menuEditor = { run, screen: () => (W ? 'menu editor ' + W.sel + (W.live ? ' live' : '') : '') };
})();
