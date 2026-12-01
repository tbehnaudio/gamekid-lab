/* engine_ui.js - ENGINE. Shared UI state, script runner, fades and toasts, dialogue boxes,
   list menus and text panels. Nothing in here knows which story is loaded.
   Story-specific wording comes from G.story (see a story's story_hooks.js) through G.T(). */
(function () {
  'use strict';
  const G = window.G;

  /* the story files fill this in: save data, triggers, wording (see stories/<name>/story_hooks.js) */
  G.story = G.story || {};
  /* look up a piece of story wording; entries may be strings or functions */
  G.T = function (key) {
    const t = G.story.text[key];
    return typeof t === 'function' ? t.apply(null, Array.prototype.slice.call(arguments, 1)) : t;
  };

  G.state = { scene: 'title' };
  G.busy = false;
  G.fadeV = 0; G.flashN = 0;
  G.dlg = null; G.listUI = null; G.panelUI = null; G.toastUI = null; G.btl = null;
  G.stepsSince = 0; G.menuIdx = 0;

  /* ================= script runner ================= */
  function resetUI() { G.dlg = null; G.listUI = null; G.panelUI = null; G.fadeV = 0; if (G.state.scene === 'battle') { G.btl = null; G.state.scene = 'world'; } }
  G.runScript = function (fn) {
    if (G.busy) return false;
    G.busy = true; G.input.clear();
    Promise.resolve().then(fn)
      .catch(e => { console.error('script error', e); resetUI(); })
      .finally(() => { G.busy = false; G.input.clear(); });
    return true;
  };

  /* ================= fades, flash, toast ================= */
  G.fadeOut = async function () { for (let i = 1; i <= 18; i++) { G.fadeV = i / 18; await G.frame(); } G.fadeV = 1; };
  G.fadeIn = async function () { for (let i = 17; i >= 0; i--) { G.fadeV = i / 18; await G.frame(); } G.fadeV = 0; };
  G.flash = function (n) { G.flashN = n; };
  G.toast = function (text) { G.toastUI = { text: G.sanitize(text), t: 110 }; };
  G.walkMany = (list) => Promise.all(list.map(([e, p]) => G.walk(e, p)));

  G.unlock = function (id) {
    const s = G.S;
    if (s.journal.includes(id)) return false;
    s.journal.push(id);
    const e = G.JOURNAL.find(j => j.id === id);
    if (e) { G.toast('NEW: ' + e.title); }
    return true;
  };

  /* ================= dialogue ================= */
  G.say = async function (text, opts) {
    opts = opts || {};
    G.input.clear();
    const grid = G.UI.dialogGrid(), pages = G.paginate(G.sayText ? G.sayText(text) : text, grid.cols, grid.rows);          // an edit made in the Story Editor's DIALOG screen wins (src/sprites.js)
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      const total = pg.reduce((a, l) => a + l.length, 0);
      const d = G.dlg = { lines: pg, name: opts.name || null, ref: opts.ref || null, shown: 0, total };   // ref: a short source note (a verse, say) shown small in the corner
      let acc = 0;
      while (true) {
        await G.frame();
        const b = G.input.pop();
        if (d.shown < d.total) {
          acc += 0.9;
          const ns = Math.min(d.total, Math.floor(acc));
          if (ns > d.shown && ns % 3 === 0) G.audio.sfx('blip');
          d.shown = ns;
          if (b === 'a' || b === 'b') d.shown = d.total;
        } else if (b === 'a' || b === 'b') { G.audio.sfx('page'); break; }
      }
    }
    if (!opts.keep) G.dlg = null;
  };
  G.hideDlg = () => { G.dlg = null; };

  /* the state of a list box (place, size, colours, lines) before anybody moves in it; G.ask runs it, the Menu Editor's preview just draws it */
  G.listBox = function (items, o) {
    o = o || {};
    /* o.ui names a box in G.UI (src/ui_layout.js): its place, width, height and colours come from there, so the Menu Editor can change them.
       A width or height somebody set is kept as it is (text is cut to fit); otherwise the box grows to fit its lines. */
    const ur = o.ui && G.UI.get(o.ui), hand = ur ? ur.ov : {};
    const fit = t => String(t).slice(0, Math.floor(((hand.w != null ? hand.w : G.W) - (hand.w != null ? 16 : 20)) / 6));   // a line longer than the box (or the screen) is cut, never clipped by the edge
    items = items.map(fit);
    const ui = {
      items: items.slice(), idx: o.idx || 0, x: ur ? ur.x : o.x == null ? 84 : o.x, y: ur ? ur.y : o.y == null ? 4 : o.y,
      w: ur ? ur.w : o.w || 72, rows: hand.h != null ? Math.max(1, Math.floor((ur.h - 8) / 10)) : o.rows || (ur && ur.rows) || Math.min(items.length, 8), top: 0, preview: o.preview || null,
      fill: ur ? ur.fill : null, edge: ur ? ur.edge : null, hand: hand.w != null
    };
    // grow the box to fit its longest line, and keep it on the screen
    const longest = items.reduce((m, t) => Math.max(m, String(t).length), 0);
    ui.w = Math.min(G.W - 4, ui.hand ? ui.w : Math.max(ui.w, longest * 6 + 16));
    ui.x = Math.max(2, Math.min(ui.x, G.W - 2 - ui.w));
    return { ui, fit, hand: ui.hand };
  };

  /* list menu: returns chosen index, or -1 if cancelled */
  G.ask = async function (items, o) {
    o = o || {};
    G.input.clear();
    /* Two extras a list may use (both optional):
         o.side(idx, dir)   LEFT (dir -1) or RIGHT (dir +1) was pressed on line idx. Use it to flip that line's
                            value back or forward. Return a new list of lines to show the change.
         o.preview(idx, box) called every frame after the list is drawn, to draw a picture of line idx. */
    const made = G.listBox(items, o), ui = G.listUI = made.ui, fit = made.fit; items = ui.items;
    let result;
    while (true) {
      if (ui.idx < ui.top) ui.top = ui.idx;
      if (ui.idx >= ui.top + ui.rows) ui.top = ui.idx - ui.rows + 1;
      await G.frame();
      const b = G.input.pop();
      if (b === 'up') { ui.idx = (ui.idx + ui.items.length - 1) % ui.items.length; G.audio.sfx('move'); }
      else if (b === 'down') { ui.idx = (ui.idx + 1) % ui.items.length; G.audio.sfx('move'); }
      else if ((b === 'left' || b === 'right') && o.side) {
        const next = o.side(ui.idx, b === 'left' ? -1 : 1);
        if (Array.isArray(next)) {
          ui.items = next.map(fit);
          const wide = ui.items.reduce((m, t) => Math.max(m, String(t).length), 0) * 6 + 16;      // a longer value may need a wider box
          if (wide > ui.w && !ui.hand) { ui.w = Math.min(G.W - 4, wide); ui.x = Math.max(2, Math.min(ui.x, G.W - 2 - ui.w)); }
        }
        G.audio.sfx('move');
      }
      else if (ui.pick != null) { result = ui.idx = ui.pick; ui.pick = null; G.audio.sfx('select'); break; }      // a tap on a line (see the pointer code below)
      else if (b === 'a') { result = ui.idx; G.audio.sfx('select'); break; }
      else if (b === 'b' && o.cancel !== false) { result = -1; G.audio.sfx('back'); break; }
    }
    G.listUI = null;
    return result;
  };

  /* Tapping or clicking a line of an open list picks it, so a long menu can be reached with a thumb instead of walking down it.
     Dragging up or down in the list scrolls it (the mouse wheel too). Tapping anywhere else does nothing while a list is open
     (it never reaches click-to-run or the painter underneath). Runs in the capture phase so it sees the pointer first. */
  (function () {
    const cv = document.getElementById('screen'); if (!cv) return;
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
    const rowAt = (L, x, y) => {
      if (x < L.x || x > L.x + L.w || y < L.y + 1 || y > L.y + L.rows * 10 + 7) return -1;
      const k = L.top + Math.floor((y - L.y - 5) / 10);
      return k < L.top || k >= L.items.length || k >= L.top + L.rows ? -1 : k;
    };
    const scroll = (L, top) => {
      L.top = Math.max(0, Math.min(Math.max(0, L.items.length - L.rows), top));
      L.idx = Math.max(L.top, Math.min(L.top + L.rows - 1, L.idx));          // keep the highlighted line on the screen
    };
    let drag = null;
    cv.addEventListener('pointerdown', e => {
      const L = G.listUI; if (!L) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const [x, y] = at(e);
      drag = { y, top: L.top, row: rowAt(L, x, y), moved: false, id: e.pointerId };
      if (drag.row >= 0) L.idx = drag.row;                                     // the line lights up under the finger
    }, true);
    cv.addEventListener('pointermove', e => {
      const L = G.listUI; if (!L || !drag || drag.id !== e.pointerId) return;
      const dy = at(e)[1] - drag.y;
      if (!drag.moved && Math.abs(dy) < 5) return;
      drag.moved = true; scroll(L, drag.top - Math.round(dy / 10));
    }, true);
    const up = e => {
      const L = G.listUI, d = drag; drag = null;
      if (!L || !d || d.id !== e.pointerId) return;
      if (!d.moved && d.row >= 0) L.pick = d.row;
    };
    cv.addEventListener('pointerup', up, true); cv.addEventListener('pointercancel', () => { drag = null; }, true);
    cv.addEventListener('wheel', e => { const L = G.listUI; if (!L) return; e.preventDefault(); scroll(L, L.top + (e.deltaY > 0 ? 1 : -1)); }, { passive: false });
  })();

  /* full-screen text viewer */
  G.panel = async function (title, body) {
    const grid = G.UI.panelGrid(), lines = G.wrap(body, grid.cols);
    const ui = G.panelUI = { title, lines, top: 0, rows: grid.rows };
    G.input.clear();
    while (true) {
      await G.frame();
      const b = G.input.pop();
      const maxTop = Math.max(0, lines.length - ui.rows);
      if (b === 'up' && ui.top > 0) ui.top--;
      else if (b === 'down' && ui.top < maxTop) ui.top++;
      else if (b === 'a' || b === 'b') {
        if (b === 'a' && ui.top < maxTop) ui.top = Math.min(maxTop, ui.top + ui.rows - 1);
        else { G.audio.sfx('back'); break; }
      }
    }
    G.panelUI = null;
  };
})();
