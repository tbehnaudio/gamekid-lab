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
    const pages = G.paginate(text, 24, 3);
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

  /* list menu: returns chosen index, or -1 if cancelled */
  G.ask = async function (items, o) {
    o = o || {};
    G.input.clear();
    /* Two extras a list may use (both optional):
         o.side(idx, dir)   LEFT (dir -1) or RIGHT (dir +1) was pressed on line idx. Use it to flip that line's
                            value back or forward. Return a new list of lines to show the change.
         o.preview(idx, box) called every frame after the list is drawn, to draw a picture of line idx. */
    const fit = t => String(t).slice(0, Math.floor((G.W - 20) / 6));   // a line longer than the screen is cut, never clipped by the box edge
    items = items.map(fit);
    const ui = G.listUI = {
      items: items.slice(), idx: o.idx || 0, x: o.x == null ? 84 : o.x, y: o.y == null ? 4 : o.y,
      w: o.w || 72, rows: o.rows || Math.min(items.length, 8), top: 0, preview: o.preview || null
    };
    // grow the box to fit its longest line, and keep it on the screen
    const longest = items.reduce((m, t) => Math.max(m, String(t).length), 0);
    ui.w = Math.min(G.W - 4, Math.max(ui.w, longest * 6 + 16));
    ui.x = Math.max(2, Math.min(ui.x, G.W - 2 - ui.w));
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
          if (wide > ui.w) { ui.w = Math.min(G.W - 4, wide); ui.x = Math.max(2, Math.min(ui.x, G.W - 2 - ui.w)); }
        }
        G.audio.sfx('move');
      }
      else if (b === 'a') { result = ui.idx; G.audio.sfx('select'); break; }
      else if (b === 'b' && o.cancel !== false) { result = -1; G.audio.sfx('back'); break; }
    }
    G.listUI = null;
    return result;
  };

  /* full-screen text viewer */
  G.panel = async function (title, body) {
    const lines = G.wrap(body, 24);
    const ui = G.panelUI = { title, lines, top: 0, rows: 11 };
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
