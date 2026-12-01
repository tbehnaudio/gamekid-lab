/* dialoged.js - STORY (Dev Room). The DIALOG EDITOR (opened from the Story Editor, story desk) and the typing screen it shares.

   WHAT YOU SEE   DIALOG shows a bar to step through stories (< >), a bar to step through chapters (< >), FIND, then the SCENES of
   that chapter, each named  NAME *EVENT  (ATTICUS *CAL: Atticus, when Cal has been talked to). A scene opens straight into its whole
   conversation: every line as a dialogue box in order, a named speaker in a tinted box with a name tag, the narrator in the dark box (as in
   the game). Up/Down pick a line, EDIT types it (amber arrow = page break), ORIG shows the original, UNDO restores it, INFO opens
   NAME / EVENT / SPRITES. The speaker is read from the code: say('..', 'NAME'), say('..', { name: X }), or a helper like me('..').
   TYPING        Edits are typed in the game itself (G.typeText): a real keyboard types into a hidden field, so a phone uses its own native
   keyboard. The text is laid out live in the real dialogue box shape (24 letters across, 3 lines a page).

   WHERE LINES AND SCENES COME FROM   The editor reads a story's own files (the page lists its scripts). Every say('...') with the words written
   right there is a line. Its scene is the function it sits in (an NPC's talk function names the NPC; anything else is named from the function),
   split by the nearest if(...) around it, which becomes the short EVENT. A story may add stories/<id>/dialog_labels.json to name scenes
   better and sort them into chapters:
       { "chapters": ["CHAPTER 1", "CHAPTER 2"],
         "scenes": { "data.js:atticusTalk|!f.atticus": { "name": "ATTICUS", "event": "FIRST TALK", "chapter": 0 } } }
   (the key is shown in the scene's row when the editor is asked for it: hold nothing, it is file:function|condition). A scene with no label
   still appears, so a line someone adds later is never lost.
   SAVED AS       an edit to a line is  story/<id>/say/<G.lineId(original)>  (G.say uses it first, src/engine_ui.js); a renamed scene is
   story/<id>/dlabel/<G.lineId(scene key)> = 'NAME|EVENT'. Both are shared at once and made permanent by tools/pull_sprites.js. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const E = () => G.editor;
  const key = (sid, f) => 'story/' + sid + '/' + f;
  const get = (sid, f) => G.DRAWN[key(sid, f)];
  const put = (sid, f, v) => { E().api.put(key(sid, f), v || ''); };
  const clean = s => String(s || '').replace(/[<>|]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  G.cleanText = clean;

  /* ================= the typing screen ================= */
  let T = null;                                              // what is on the screen right now
  let inp = null;
  const field = () => {
    if (inp) return inp;
    inp = document.createElement('input');
    inp.type = 'text'; inp.autocomplete = 'off'; inp.autocapitalize = 'sentences'; inp.spellcheck = false; inp.setAttribute('enterkeyhint', 'done');
    inp.style.cssText = 'position:fixed;left:0;bottom:0;width:100%;height:36px;opacity:0.01;font-size:16px;border:0;padding:0;z-index:5;pointer-events:none';
    document.body.appendChild(inp);
    return inp;
  };

  /* lay the text out as the dialogue box will: pages of lines. Returns { pages: [[line...]], flat: [{pi, li, ln}] } */
  const layout = (text, dialog) => {
    const pages = dialog ? G.paginate(text || '', 24, 3) : [G.wrap(text || '', 24)];
    const flat = []; pages.forEach((pg, pi) => pg.forEach((ln, li) => flat.push({ pi, li, ln })));
    return { pages, flat };
  };
  /* where the caret falls in that layout: the flat line and column */
  const locate = (text, flat, caret) => {
    let pos = 0, last = null;
    for (let k = 0; k < flat.length; k++) {
      while (text[pos] === ' ' || text[pos] === '\n') pos++;
      const start = pos, end = start + flat[k].ln.length;
      if (caret >= start && caret <= end) return { k, col: caret - start };
      if (caret < start) return { k, col: 0 };
      pos = end; last = { k, col: flat[k].ln.length };
    }
    return last || { k: 0, col: 0 };
  };
  /* where each laid-out line starts inside the text */
  const starts = (text, flat) => { const out = []; let pos = 0; flat.forEach(f => { while (text[pos] === ' ' || text[pos] === '\n') pos++; out.push(pos); pos += f.ln.length; }); return out; };
  const arrowAt = (x, y, c) => { G.rect(x, y, 5, 1, c); G.rect(x + 1, y + 1, 3, 1, c); G.rect(x + 2, y + 2, 1, 1, c); };   // the box's own "more" arrow
  const BAR = 131;
  /* which laid-out line and column a tap at (x, y) means, or null */
  const hitText = (x, y) => {
    if (!T || !T.L) return null;
    let k = -1;
    if (T.dialog) { for (let p = T.scroll; p < Math.min(T.L.pages.length, T.scroll + 3); p++) { const by = 13 + (p - T.scroll) * 39; if (y >= by && y < by + 36) { const li = Math.max(0, Math.min(2, Math.floor((y - by - 6) / 10))); k = T.L.flat.findIndex(f => f.pi === p && f.li === li); if (k < 0) k = T.L.flat.reduce((m, f, i) => f.pi === p ? i : m, -1); } } }
    else if (y >= 15 && y < 127) k = Math.min(T.L.flat.length - 1, T.scroll + Math.max(0, Math.floor((y - 20) / 10)));
    if (k < 0) return null;
    return { k, col: Math.max(0, Math.min(T.L.flat[k].ln.length, Math.round((x - 8) / 6))) };
  };                                           // the buttons live under this line

  function drawScreen() {
    if (!T) return;
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text(T.title.slice(0, 14), 3, 2, C.CR);
    const L = layout(T.text, T.dialog), n = L.pages.length;
    T.L = L; T.starts = starts(T.text, L.flat);
    if (T.dialog) { const s = 'PAGES ' + n; G.text(s, 145 - s.length * 6, 2, C.AM); }
    else if (T.max) { const s = T.text.length + '/' + T.max; G.text(s, 157 - s.length * 6, 2, T.text.length >= T.max ? C.AM : C.PW); }
    const caret = T.edit ? locate(T.text, L.flat, T.caret) : null;
    if (T.dialog) {
      const per = 3, cp = caret ? L.flat[caret.k].pi : T.scroll;
      if (cp < T.scroll) T.scroll = cp; else if (cp >= T.scroll + per) T.scroll = cp - per + 1;
      T.scroll = Math.max(0, Math.min(Math.max(0, n - per), T.scroll));
      for (let p = T.scroll; p < Math.min(n, T.scroll + per); p++) {
        const y = 13 + (p - T.scroll) * 39;
        G.rect(0, y, 160, 36, 3); G.rect(2, y + 2, 156, 32, 2); G.rect(3, y + 3, 154, 30, 3);          // the box, as the game draws it
        L.pages[p].forEach((ln, i) => G.text(ln, 8, y + 6 + i * 10, 0));
        if (p < n - 1) arrowAt(147, y + 29, C.AM);                                                       // a page break: the amber arrow
      }
      if (T.scroll > 0) { G.rect(154, 13, 1, 1, C.AM); G.rect(153, 14, 3, 1, C.AM); G.rect(152, 15, 5, 1, C.AM); }   // more pages above
      const pg = Math.min(n, T.scroll + 1), sh = 'PAGE ' + pg; if (n > 3) G.text(sh, 90 - sh.length * 6, 2, C.PW);
    } else {
      G.rect(0, 13, 160, 116, 3); G.rect(2, 15, 156, 112, 2); G.rect(3, 16, 154, 110, 3);
      const rows = 10, ck = caret ? caret.k : 0;
      if (ck < T.scroll) T.scroll = ck; else if (ck >= T.scroll + rows) T.scroll = ck - rows + 1;
      T.scroll = Math.max(0, Math.min(Math.max(0, L.flat.length - rows), T.scroll));
      for (let i = 0; i < rows; i++) {
        const f = L.flat[T.scroll + i]; if (!f) break;
        G.text(f.ln, 8, 20 + i * 10, 0);
        if (caret && caret.k === T.scroll + i && (G.tick >> 4) & 1) G.rect(8 + caret.col * 6, 20 + i * 10, 1, 8, C.AM);
      }
      if (!T.text && T.hint) G.text(T.hint.slice(0, 23), 8, 20, C.PW);
    }
    if (T.dialog && caret) { const f = L.flat[caret.k], p = f.pi; if (p >= T.scroll && p < T.scroll + 3 && (G.tick >> 4) & 1) G.rect(8 + caret.col * 6, 13 + (p - T.scroll) * 39 + 6 + f.li * 10, 1, 8, C.AM); }
    /* the buttons */
    G.rect(0, BAR, 160, 13, C.IN);
    let x = 3; T.btnRects = [];
    T.buttons.forEach((b, i) => {
      const w = b.length * 6 + 8, on = T.bar && i === T.focus;
      G.rect(x, BAR + 2, w, 10, on ? C.AM : C.PW); G.text(b, x + 4, BAR + 3, on ? C.IN : C.CR);
      T.btnRects.push([x, BAR + 2, w, 10]); x += w + 4;
    });
    if (T.note) G.text(T.note.slice(0, 8), 157 - Math.min(8, T.note.length) * 6, BAR + 3, C.AM);
  }
  G.overlays.push(drawScreen);

  /* ---- the pointer: nothing reaches the game or the painter underneath while one of these screens is up ---- */
  let M = null;                                              // the boxed menu on screen right now (G.boxMenu)
  let V = null;                                              // the conversation view on screen right now (conversation())
  let down = null;
  const toGame = e => { const cv = document.getElementById('screen'), r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  const ROW = 10, MTOP = 15, MROWS = 11, SROWS = 7;               // SROWS: rows left when the sprite strip is showing
  const rowTop = (m, i) => { let y = MTOP + 2; for (let j = m.top; j < i; j++) y += m.items[j] === '-' ? 6 : ROW; return y; };
  const rowAtY = (m, y) => { let yy = MTOP + 2; for (let j = m.top; j < m.items.length; j++) { const h = m.items[j] === '-' ? 6 : ROW; if (y >= yy && y < yy + h) return m.items[j] === '-' ? -1 : j; yy += h; if (yy > MTOP + MROWS * ROW) break; } return -1; };
  (function () {
    const cv = document.getElementById('screen'); if (!cv) return;
    const grab = e => { if (!T && !M && !V) return false; e.stopImmediatePropagation(); e.preventDefault(); return true; };
    cv.addEventListener('pointerdown', e => { if (!grab(e)) return; const [x, y] = toGame(e); down = { x, y, top: M ? M.top : 0, moved: false }; }, true);
    cv.addEventListener('pointermove', e => {
      if (!down || !M) return; const [, y] = toGame(e);
      if (Math.abs(y - down.y) > 4) down.moved = true;
      if (down.moved) M.top = Math.max(0, Math.min(Math.max(0, M.items.length - M.rows), down.top - Math.round((y - down.y) / ROW)));
    }, true);
    cv.addEventListener('wheel', e => { if (V && !T && !M) { e.preventDefault(); V.step(e.deltaY > 0 ? 1 : -1); return; } if (!M) return; e.preventDefault(); M.top = Math.max(0, Math.min(Math.max(0, M.items.length - M.rows), M.top + (e.deltaY > 0 ? 1 : -1))); }, { capture: true, passive: false });
    const up = e => {
      if (!grab(e)) { down = null; return; }
      const [x, y] = toGame(e), d = down; down = null; if (!d) return;
      if (M) { if (!d.moved) { const i = rowAtY(M, y); if (i >= 0 && y < MTOP + M.rows * ROW + 2) { M.idx = i; M.pick = i; } } return; }
      if (!T) { if (d.moved) return; const hb = V.btnRects.findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]); if (hb >= 0) { V.focus = hb; V.pick = hb; return; } const li = V.lineAt(y); if (li >= 0) { if (li === V.sel) V.pick = 0; else V.select(li); } return; }
      const hit = (T.btnRects || []).findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
      if (hit >= 0) { T.focus = hit; T.pick = hit; return; }
      if (T.edit && inp) {
        inp.focus();                                           // inside the tap itself, so a phone raises its keyboard
        const h = hitText(x, y);
        if (h) { const p = T.starts[h.k] + h.col; inp.setSelectionRange(p, p); T.caret = p; }
      } else if (T.dialog) { if (y < 70) T.scroll = Math.max(0, T.scroll - 1); else T.scroll++; }
    };
    cv.addEventListener('pointerup', up, true);
    cv.addEventListener('pointercancel', () => { down = null; }, true);
    cv.addEventListener('click', e => { if (T && T.edit && inp) { inp.focus(); } if (T || M || V) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  })();

  /* move the caret a line (dir +-1) or a page (dir +-3 means a page) in the laid-out text */
  const moveCaret = (el, t, dir, page) => {
    const L = layout(el.value, t.dialog), st = starts(el.value, L.flat), c = locate(el.value, L.flat, el.selectionStart), cur = L.flat[c.k];
    let k = c.k;
    if (page) { const want = Math.max(0, Math.min(L.pages.length - 1, cur.pi + dir)); k = L.flat.findIndex(f => f.pi === want); }
    else k = Math.max(0, Math.min(L.flat.length - 1, c.k + dir));
    const p = st[k] + Math.min(c.col, L.flat[k].ln.length);
    el.setSelectionRange(p, p); t.caret = p;
  };

  /* G.typeText({ title, text, max, dialog, hint }) -> the new text, or null if cancelled. Enter saves, Escape cancels.
     Arrow keys move the caret (Up and Down by line, PageUp and PageDown by page); the <PG and PG> buttons and a tap on the text do the same on a phone. */
  G.typeText = async function (o) {
    const el = field(); el.value = o.text || ''; el.maxLength = o.max || 600;
    T = { title: o.title || 'TYPE', text: el.value, caret: 0, dialog: !!o.dialog, max: o.max || 600, hint: o.hint || '', edit: true, scroll: 0, buttons: ['SAVE', 'CANCEL'].concat(o.dialog ? ['<PG', 'PG>'] : []), focus: 0, pick: -1, bar: false };
    const t = T; let result = undefined;
    const sync = () => { t.text = el.value; t.caret = el.selectionStart == null ? el.value.length : el.selectionStart; };
    const onKey = e => {
      if (e.key === 'Enter') { e.preventDefault(); result = el.value; }
      else if (e.key === 'Escape') { e.preventDefault(); result = null; }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); moveCaret(el, t, e.key === 'ArrowUp' ? -1 : 1, false); }
      else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); moveCaret(el, t, e.key === 'PageUp' ? -1 : 1, true); }
    };
    el.style.pointerEvents = 'auto'; el.addEventListener('input', sync); el.addEventListener('keydown', onKey); el.addEventListener('keyup', sync); el.addEventListener('click', sync); el.addEventListener('select', sync);
    el.focus(); el.setSelectionRange(0, 0);
    G.input.clear();
    while (result === undefined) {
      await G.frame(); sync();
      /* the phone pad and any gamepad: keys typed into the field never reach G.input, so what arrives here is the D-pad and its buttons.
         The D-pad moves the caret; down past the last line (or A / B) steps onto the button bar; there LEFT/RIGHT choose, A presses, UP / B go back to the text. */
      for (let b; (b = G.input.pop()); ) {
        if (t.bar) {
          if (b === 'left') t.focus = (t.focus + t.buttons.length - 1) % t.buttons.length;
          else if (b === 'right') t.focus = (t.focus + 1) % t.buttons.length;
          else if (b === 'a') t.pick = t.focus;
          else if (b === 'up' || b === 'b') { t.bar = false; el.focus(); }
        } else if (b === 'up' || b === 'down') {
          const L = layout(el.value, t.dialog), c = locate(el.value, L.flat, el.selectionStart);
          if (b === 'down' && c.k >= L.flat.length - 1) t.bar = true; else moveCaret(el, t, b === 'up' ? -1 : 1, false);
        } else if (b === 'left' || b === 'right') { const q = Math.max(0, Math.min(el.value.length, el.selectionStart + (b === 'left' ? -1 : 1))); el.setSelectionRange(q, q); t.caret = q; }
        else t.bar = true;                                           // A, B, START
      }
      if (t.pick === 0) result = el.value; else if (t.pick === 1) result = null;
      else if (t.pick === 2 || t.pick === 3) { el.focus(); moveCaret(el, t, t.pick === 2 ? -1 : 1, true); }
      t.pick = -1;
    }
    el.removeEventListener('input', sync); el.removeEventListener('keydown', onKey); el.removeEventListener('keyup', sync); el.removeEventListener('click', sync); el.removeEventListener('select', sync);
    el.blur(); el.style.pointerEvents = 'none'; T = null; G.input.clear();
    return result === null ? null : clean(result);
  };

  /* ---- the boxed menu: the line editor's look (dark box on lavender, title bar, amber cursor) for any list ----
     G.boxMenu(items, { title, idx, side }) -> the index picked, or -1 for B / Escape.
       items:  strings. '-' is a gap (not selectable). 'LABEL\tvalue' shows a quiet value at the right.
       side(idx, dir): LEFT / RIGHT on a row; return a new items array to redraw (the story and chapter bars use it). */
  const drawMenu = () => {
    if (!M) return;
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text(M.title.slice(0, 26), 3, 2, C.CR);
    const R = M.rows;
    G.rect(0, MTOP, 160, R * ROW + 4, 3); G.rect(2, MTOP + 2, 156, R * ROW, 2); G.rect(3, MTOP + 3, 154, R * ROW - 2, 3);
    if (M.idx < M.top) M.top = M.idx; else { let used = 0; for (let j = M.top; j <= M.idx; j++) used++; if (used > R) M.top = M.idx - R + 1; }
    let y = MTOP + 2;
    for (let i = M.top; i < M.items.length && y < MTOP + R * ROW; i++) {
      const it = M.items[i];
      if (it === '-') { G.rect(10, y + 2, 140, 1, C.PW); y += 6; continue; }
      const on = i === M.idx, parts = String(it).split('\t'), lab = parts[0], val = parts[1] || '';
      const tint = M.tint && M.tint(i);
      if (tint) G.rect(8, y, 146, ROW - 1, tint);
      if (on) { G.rect(4, y + 1, 1, 7, C.AM); G.rect(5, y + 2, 1, 5, C.AM); G.rect(6, y + 3, 1, 3, C.AM); }
      G.text(lab.slice(0, 24), 10, y, tint ? (on ? C.RB : C.IN) : on ? C.AM : C.CR);
      if (val) { const room = Math.max(0, 24 - lab.length - 2); const v = val.slice(0, room); G.text(v, 150 - v.length * 6, y, on ? C.AM : C.PW); }
      y += ROW;
    }
    if (M.top > 0) { G.rect(154, MTOP + 4, 1, 1, C.AM); G.rect(153, MTOP + 5, 3, 1, C.AM); G.rect(152, MTOP + 6, 5, 1, C.AM); }
    if (rowAtY(M, MTOP + R * ROW - 1) >= 0 && M.items.slice(M.top).length > R) arrowAt(152, MTOP + R * ROW - 4, C.AM);
    if (M.strip) drawStrip(M.strip(M.idx), MTOP + R * ROW + 3);
    if (M.hint) G.text(M.hint.slice(0, 26), 3, 133, C.IN);
  };
  /* the sprite strip under the list: who this scene is about. cells: [{ pic (canvas), label }], more: extra speakers not shown, none: text when there is nothing to show */
  const drawStrip = (st, y0) => {
    G.rect(2, y0, 156, 131 - y0, 3); G.rect(3, y0 + 1, 154, 129 - y0, 2);
    if (!st || st.blank) return;
    const cells = st.cells || [];
    if (!cells.length) { G.text('NO SPRITE FOUND', 8, y0 + 8, C.PW); G.text('OPEN IT: SPRITES ROW', 8, y0 + 17, C.PW); return; }
    cells.slice(0, 4).forEach((c, k) => {
      const cx = 5 + k * 37, box = 32;
      G.rect(cx, y0 + 2, box, box, 0);
      if (c.pic) { const z = Math.min(box / c.pic.width, box / c.pic.height), n = z >= 2 ? 2 : z >= 1 ? 1 : z, w = Math.max(1, Math.round(c.pic.width * n)), h = Math.max(1, Math.round(c.pic.height * n)); const was = G.ctx.imageSmoothingEnabled; G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(c.pic, cx + ((box - w) >> 1), y0 + 2 + ((box - h) >> 1), w, h); G.ctx.imageSmoothingEnabled = was; }
      if (c.label) G.text(c.label.slice(0, 6), cx + 16 - Math.min(6, c.label.length) * 3, y0 + 2 + box + 1, C.CR);
    });
    if (st.more > 0) G.text('+' + st.more, 150 - String(st.more).length * 6, y0 + 14, C.AM);
  };
  G.overlays.push(drawMenu);
  G.boxMenu = async function (items, o) {
    o = o || {};
    const first = i => { while (i < items.length && items[i] === '-') i++; return i; };
    const m = M = { items: items.slice(), idx: first(o.idx || 0), top: 0, title: o.title || '', pick: null, hint: o.hint || '', strip: o.strip || null, tint: o.tint || null, rows: o.strip ? SROWS : MROWS };
    G.input.clear(); let result;
    const step = d => { let i = m.idx; do { i = (i + d + m.items.length) % m.items.length; } while (m.items[i] === '-'); m.idx = i; };
    while (result === undefined) {
      await G.frame();
      const b = G.input.pop();
      if (m.pick != null) { result = m.idx = m.pick; }
      else if (b === 'up') step(-1);
      else if (b === 'down') step(1);
      else if ((b === 'left' || b === 'right') && o.side) { const nx = o.side(m.idx, b === 'left' ? -1 : 1); if (Array.isArray(nx)) m.items = nx; }
      else if (b === 'a') result = m.idx;
      else if (b === 'b' && o.cancel !== false) result = -1;
    }
    M = null; G.input.clear();
    return result;
  };

  /* G.pageView({ title, text, buttons, note }) -> the index of the button chosen. Shows the text in dialogue pages with the page counter. */
  G.pageView = async function (o) {
    T = { title: o.title || 'LINE', text: o.text, dialog: true, edit: false, scroll: 0, buttons: o.buttons, focus: 0, pick: -1, bar: true, note: o.note || '' };
    const t = T; G.input.clear(); let result = -1;
    while (result < 0) {
      await G.frame();
      if (o.live) { T.text = o.live(); T.note = o.note2 ? o.note2() : T.note; }
      const b = G.input.pop();
      if (t.pick >= 0) result = t.pick;
      else if (b === 'a') result = t.focus;
      else if (b === 'b') result = o.buttons.length - 1;
      else if (b === 'left') t.focus = (t.focus + o.buttons.length - 1) % o.buttons.length;
      else if (b === 'right') t.focus = (t.focus + 1) % o.buttons.length;
      else if (b === 'up') t.scroll = Math.max(0, t.scroll - 1);
      else if (b === 'down') t.scroll++;
      t.pick = -1;
    }
    T = null; G.input.clear();
    return result;
  };

  /* ================= finding the scenes and lines ================= */
  const cache = {};
  const getText = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.text(); };
  const indentOf = s => { const m = /^(\s*)/.exec(s); return m[1].length; };
  const KEYWORDS = /^(if|for|while|switch|catch|function|else|return|do)$/;
  const brief = c => String(c).replace(/\b(?:G\.S\.flags|F\(\)|flags|f|S)\./g, '').replace(/!\s*([\w.]+)/g, 'NOT $1').replace(/&&/g, '+').replace(/\|\|/g, 'OR').replace(/[^\w ,+]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 14);
  const pretty = n => String(n).replace(/^obj:/, '').replace(/Talk$|talk$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_$]+/g, ' ').trim().toUpperCase().slice(0, 14) || 'SCENE';

  /* every block that starts at a line ending in "{" ends at the next line, at the same or a smaller indent, that starts with "}" (the code is indented consistently) */
  const blockEnd = (lines, i) => { const n = indentOf(lines[i]); for (let j = i + 1; j < lines.length; j++) if (lines[j].trim() && indentOf(lines[j]) <= n && /^\s*\}/.test(lines[j])) return j; return lines.length - 1; };
  const FN = [
    /^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/,
    /\b(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|\w+\s*=>)/,
    /^\s*(\w+)\s*:\s*(?:async\s*)?(?:function\b[^(]*\([^)]*\)|\([^)]*\)\s*=>|\w+\s*=>)/,
    /(?:^|[;\s(,])([\w.$]+(?:\[[^\]]*\])?)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/,
    /^\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{\s*$/
  ];
  const fnName = line => {
    for (const re of FN) {
      const m = re.exec(line); if (!m || KEYWORDS.test(m[1])) continue;
      const o = /^(?:G\.OBJECTS|O)\[(.*)\]$/.exec(m[1]);                     // something you examine: named from its place, "house:1,1" -> HOUSE 1,1
      if (o) { const q = /^['"]([^'"]*)['"]\s*$/.exec(o[1].trim()), p = /^['"]([a-z0-9_]+):/.exec(o[1].trim()); return 'obj:' + (q ? q[1].replace(':', ' ') : p ? p[1] + ' item' : 'item'); }
      return m[1].replace(/^.*\./, '');
    }
    return null;
  };

  async function scan(s) {
    if (cache[s[0]]) return cache[s[0]];
    const sid = s[0], html = await getText(s[1]), re = new RegExp('<script[^>]+src="(stories/' + sid + '/[^"?]+\\.js)(?:\\?[^"]*)?"', 'g'), srcs = [];
    let m; while ((m = re.exec(html))) srcs.push(m[1]);
    const files = await Promise.all(srcs.map(async src => ({ file: src.split('/').pop(), js: await getText(src) })));
    let labels = { chapters: ['CHAPTER 1'], scenes: {} };
    try { const r = await fetch('stories/' + sid + '/dialog_labels.json'); if (r.ok) labels = Object.assign(labels, await r.json()); } catch (e) { /* no labels: fine */ }
    const talkOf = {};
    const skip = /^(editor|tune|storyed|dialoged|connect4)\.js$/;                      // the Dev Room's own tools are not story dialogue
    for (let k = files.length - 1; k >= 0; k--) if (skip.test(files[k].file)) files.splice(k, 1);
    const consts = {}, wraps = {};                                                  // NAME = { A: 'ATTICUS' } and const me = t => say(t, 'AGNES'): how a line's speaker is spelled
    files.forEach(f => {
      let q; const rc = /\b(\w+)\s*=\s*\{([^{}]*)\}/g;
      while ((q = rc.exec(f.js))) { const o = {}, rk = /\b(\w+)\s*:\s*(['"])((?:\\.|(?!\2)[^\\\n])*)\2/g; let k; while ((k = rk.exec(q[2]))) o[k[1]] = k[3]; if (Object.keys(o).length) consts[q[1]] = Object.assign(consts[q[1]] || {}, o); }
      const rw = /\b(?:const|let)\s+(\w+)\s*=\s*\(?\s*\w+\s*\)?\s*=>\s*(?:G\.)?say\(\s*\w+\s*,\s*(?:\{\s*name:\s*)?(['"])([^'"\n]+)\2/g;
      while ((q = rw.exec(f.js))) wraps[q[1]] = q[3];
    });
    const speakerRe = new RegExp('\\b(' + ['say'].concat(Object.keys(wraps)).join('|') + ')\\(\\s*(?:\\w+\\s*\\?\\s*)?([\'"])((?:\\\\.|(?!\\2)[^\\\\\\n])*)\\2', 'g');
    const whoOf = (fn, tail) => {                                                    // who says it: the wrapper's name, a second argument 'NAME', or { name: X }
      if (wraps[fn]) return wraps[fn].toUpperCase();
      const m = /^\s*,\s*(?:\{[^}]*?\bname:\s*([^,}]+?)\s*[,}]|(['"])([^'"]+)\2\s*\))/.exec(tail); if (!m) return '';
      if (m[3]) return m[3].toUpperCase();
      const e = m[1].trim(), lit = /^['"]([^'"]+)['"]$/.exec(e), ref = /^(\w+)\.(\w+)$/.exec(e);
      return lit ? lit[1].toUpperCase() : ref && consts[ref[1]] && consts[ref[1]][ref[2]] ? consts[ref[1]][ref[2]].toUpperCase() : '';
    };
    files.forEach(f => { const r = /\bid:\s*'(\w+)'[^\n]*?\btalk:\s*(\w+)/g; let q; while ((q = r.exec(f.js))) talkOf[q[2]] = q[1]; });
    const scenes = [], by = new Map(), seen = new Set();
    files.forEach(f => {
      const lines = f.js.split('\n'), fns = [], ifs = [];
      lines.forEach((ln, i) => {
        const name = fnName(ln);
        if (name && /\{\s*$/.test(ln)) fns.push({ name, a: i, b: blockEnd(lines, i) });
        const c = /^\s*(?:\}\s*else\s+)?if\s*\((.*)\)\s*\{\s*$/.exec(ln);
        if (c) ifs.push({ cond: c[1], a: i, b: blockEnd(lines, i) }); else if (/^\s*\}\s*else\s*\{\s*$/.test(ln)) ifs.push({ cond: 'ELSE', a: i, b: blockEnd(lines, i) });
      });
      const rs = speakerRe; rs.lastIndex = 0; let q;
      while ((q = rs.exec(f.js))) {
        const who = whoOf(q[1], f.js.slice(rs.lastIndex, rs.lastIndex + 120).split('\n')[0]).replace(/\\(.)/g, '$1');
        const text = clean(q[3].replace(/\\(.)/g, (a, c) => c === 'n' ? ' ' : c)), id = G.lineId(text); if (!text || seen.has(id)) continue; seen.add(id);
        const L = f.js.slice(0, q.index).split('\n').length - 1, line = lines[L];
        let fn = null;
        fns.forEach(b => { if (b.a <= L && L <= b.b && (!fn || b.b - b.a < fn.b - fn.a)) fn = b; });
        const own = fnName(line); if (own && !/\{\s*$/.test(line)) fn = { name: own, a: L, b: L };
        let cond = '', best = null;
        ifs.forEach(b => { if (b.a < L && L <= b.b && (!fn || b.a >= fn.a) && (!best || b.b - b.a < best.b - best.a)) best = b; });
        const before = line.slice(0, q.index), il = /\bif\s*\((.*)\)\s*(?:await\s+)?(?:G\.)?$/.exec(before);
        cond = il ? il[1] : best ? best.cond : '';
        const fname = fn ? fn.name : 'file:' + f.file.replace(/\.js$/, ''), sk = f.file + ':' + fname + '|' + cond.trim();
        let sc = by.get(sk);
        if (!sc) {
          const lab = (labels.scenes || {})[sk] || {}, npc = talkOf[fname], ed = get(sid, 'dlabel/' + G.lineId(sk));
          const mine = ed ? ed.split('|') : null;
          sc = { key: sk, hash: G.lineId(sk), fn: fname, lines: [], chapter: lab.chapter || 0, labeled: !!(mine || lab.name != null), explicit: (mine && mine[2] ? mine[2].split('+') : [].concat(lab.sprites || lab.sprite || [])), custom: !!(mine && mine[2]),
            name: (mine && mine[0]) || lab.name || (npc ? npc.toUpperCase() : pretty(fname.replace(/^file:/, '').replace(/^story_/, ''))),
            event: mine ? mine[1] : (lab.event != null ? lab.event : (cond ? brief(cond) : npc ? 'TALK' : '')) };
          by.set(sk, sc); scenes.push(sc);
        }
        sc.lines.push({ id, text, who });
      }
    });
    return (cache[sid] = { scenes, talkOf, labelsFile: labels.scenes || {}, chapters: labels.chapters && labels.chapters.length ? labels.chapters : ['CHAPTER 1'] });
  }
  /* ---- who a scene is about: the story's own page gives the characters and tiles (the painter loads it the same way) ---- */
  const frameOf = async sid => {
    const api = E().api, st = api && api.stories.find(x => x.id === sid); if (!st) return null;
    try { if (!(await api.waitCat(api.stories.indexOf(st))) || !st.win || !st.win.G) return null; } catch (e) { return null; }
    return st.win.G;
  };
  /* -> { cells: [{ pic, label }], words: [the words of the scene's name that are speakers] } */
  function subjectsOf(fw, data, sc) {
    const cells = [], words = new Set(), seen = new Set();
    const defs = fw.NPC_DEFS || [], sty = fw.STYLES || {};
    const person = id => {
      const d = defs.find(x => x.id === id), st = d ? sty[d.style] : sty[id]; if (!st) return null;
      try { return fw.sprite(st, 'down', 0); } catch (e) { return null; }
    };
    const add = (pic, label, word) => { const k = (label || '') + (label ? '' : cells.length); if (seen.has(k)) return; seen.add(k); cells.push({ pic, label: label || '' }); if (word) words.add(word.toUpperCase()); };
    let maps = null; try { maps = fw.buildMaps(); } catch (e) { /* no maps: no object pictures */ }
    const tileAt = (map, x, y) => { const ch = maps && maps[map] && maps[map].t[y] && maps[map].t[y][x]; return ch != null && fw.tiles ? fw.tiles[ch] : null; };
    sc.explicit.forEach(t => {                                  // dialog_labels.json "sprites": ["atticus", "tile:house:1,1", "tile:h"]
      let m;
      if ((m = /^tile:(\w+):(\d+),(\d+)$/.exec(t))) add(tileAt(m[1], +m[2], +m[3]), '');
      else if ((m = /^tile:(.+)$/.exec(t))) add(fw.tiles && fw.tiles[m[1]], '');
      else add(person(String(t).toLowerCase()), String(t).toUpperCase().replace(/^NPC:|^STYLE:/, ''), String(t));
    });
    if (!sc.custom && !sc.explicit.length && /^.$/.test(sc.fn) && fw.tiles && fw.tiles[sc.fn]) add(fw.tiles[sc.fn], '');           // a tile letter's own examine text
    if (sc.custom || sc.explicit.length) return { cells: cells.filter(c => c.pic), words };   // picked by hand or listed in the labels file: nothing else is guessed
    const o = /^obj:(\w+) (\d+),(\d+)$/.exec(sc.fn);
    if (o) { const d = defs.find(x => x.map === o[1] && x.x === +o[2] && x.y === +o[3]); add(d ? person(d.id) : tileAt(o[1], +o[2], +o[3]), d ? d.id.toUpperCase() : ''); }
    const npc = data.talkOf && data.talkOf[sc.fn]; if (npc) add(person(npc), npc.toUpperCase(), npc);
    String(sc.name).split(/[^A-Za-z]+/).forEach(w => { if (w.length > 1 && (defs.some(d => d.id === w.toLowerCase()) || sty[w.toLowerCase()])) add(person(w.toLowerCase()), w.toUpperCase(), w); });
    return { cells: cells.filter(c => c.pic), words };
  }
  /* the list shows the speakers' names as initials: ATTICUS AFTER GOAL -> A. AFTER GOAL, SCOUT AND CAL SUPPER -> S. + C. SUPPER */
  /* everything that can be picked: people (the story's characters and looks) and tiles, as { token, label, pic } */
  function candidates(fw) {
    const people = [], tiles = [], seen = new Set();
    (fw.NPC_DEFS || []).forEach(d => { if (!seen.has(d.id)) { seen.add(d.id); people.push(d.id); } });
    Object.keys(fw.STYLES || {}).forEach(id => { if (!seen.has(id)) { seen.add(id); people.push(id); } });
    const pic = id => { const d = (fw.NPC_DEFS || []).find(x => x.id === id), st = d ? fw.STYLES[d.style] : fw.STYLES[id]; try { return st ? fw.sprite(st, 'down', 0) : null; } catch (e) { return null; } };
    Object.keys(fw.tiles || {}).forEach(ch => { if (fw.tiles[ch] && fw.tiles[ch].width) tiles.push({ token: 'tile:' + ch, label: 'TILE ' + ch, pic: fw.tiles[ch] }); });
    return { people: people.map(id => ({ token: id, label: id.toUpperCase(), pic: pic(id) })).filter(c => c.pic), tiles };
  }
  /* the scene's SPRITES row: add a person or a tile, take one away, or go back to automatic */
  async function spritePicker(sid, data, sc, fw) {
    const cand = candidates(fw);
    const cellOf = c => ({ pic: c.pic, label: c.label.replace(/^TILE /, '') });
    const keep = () => { sc.labeled = true; put(sid, 'dlabel/' + sc.hash, sc.name + '|' + sc.event + '|' + (sc.custom ? sc.explicit.join('+') : '')); };
    const save = () => { sc.custom = sc.explicit.length > 0; sc.subj = subjectsOf(fw, data, sc); keep(); };
    const pickFrom = async (title, list) => {
      if (!list.length) { G.toast('NOTHING TO PICK'); return null; }
      const i = await G.boxMenu(list.map(c => c.label).concat('-', 'BACK'), { title, hint: 'A: ADD   B: BACK', strip: n => (list[n] ? { cells: [cellOf(list[n])], more: 0 } : { blank: true }) });
      return i >= 0 && list[i] ? list[i] : null;
    };
    let idx = 0;
    while (true) {
      const have = sc.explicit.map(t => 'REMOVE ' + t.replace(/^tile:/, 'TILE ').toUpperCase());
      const rows = ['ADD PERSON', 'ADD TILE'].concat(have, sc.custom ? ['USE AUTOMATIC'] : [], '-', 'BACK');
      const i = await G.boxMenu(rows, { title: 'SPRITES: ' + sc.name, idx, hint: sc.custom ? 'PICKED BY HAND' : 'AUTOMATIC',
        strip: () => ({ cells: sc.subj ? sc.subj.cells : [], more: sc.subj ? Math.max(0, sc.subj.cells.length - 4) : 0 }) });
      if (i < 0 || i === rows.length - 1) return;
      idx = i;
      if (i === 0 || i === 1) {
        const c = await pickFrom(i ? 'PICK A TILE' : 'PICK A PERSON', i ? cand.tiles : cand.people);
        if (c) { if (!sc.custom) sc.explicit = []; if (sc.explicit.indexOf(c.token) < 0) sc.explicit.push(c.token); save(); G.toast('ADDED'); }
      } else if (i < 2 + have.length) { sc.explicit.splice(i - 2, 1); save(); G.toast('REMOVED'); }
      else { sc.explicit = [].concat((data.labelsFile[sc.key] || {}).sprites || []); sc.custom = false; sc.subj = subjectsOf(fw, data, sc); keep(); G.toast('AUTOMATIC'); }
    }
  }
  function shortName(sc) {
    const w = sc.subj ? sc.subj.words : null; if (!w || !w.size) return sc.name;
    const parts = sc.name.split(' ').filter(t => !/^(AND|&|\+)$/i.test(t));
    if (parts.length < 2 || parts.every(t => /^([A-Za-z]+)('S)?$/.test(t) && w.has(/^([A-Za-z]+)/.exec(t)[1].toUpperCase())) && parts.length === 1) return sc.name;      // a name on its own stays whole
    const out = sc.name.split(' ').map(t => { const m = /^([A-Za-z]+)('S)?$/.exec(t); return m && w.has(m[1].toUpperCase()) ? m[1][0].toUpperCase() + '.' + (m[2] || '') : t; });
    for (let i = 1; i < out.length - 1; i++) if (/^(AND|&)$/i.test(out[i]) && /\.$/.test(out[i - 1]) && /^[A-Z]\./.test(out[i + 1])) out[i] = '+';
    return out.join(' ');
  }
  const label = sc => sc.name + (sc.event ? ' *' + sc.event : '');
  const listLabel = sc => (sc.labeled ? '' : '? ') + shortName(sc) + (sc.event ? ' *' + sc.event : '');
  const editedText = (sid, l) => get(sid, 'say/' + l.id);
  const editCount = sid => Object.keys(G.DRAWN).filter(k => k.indexOf('story/' + sid + '/say/') === 0).length;

  /* ================= the screens ================= */
  /* ---- the conversation view: a scene's whole conversation as dialogue boxes, one colour per speaker ----
     Up/Down pick a line, Left/Right pick a button, A presses it. EDIT types the line, INFO opens NAME / EVENT / SPRITES. */
  const TINTS = [C.RO, C.SK, C.MT, C.BT, C.PE, C.LV];
  const tintsFor = lines => {
    const out = {}, used = new Set();
    lines.forEach(l => { if (!l.who || out[l.who] != null) return; let k = 0; for (const ch of l.who) k += ch.charCodeAt(0); k %= TINTS.length; for (let n = 0; n < TINTS.length && used.has(k); n++) k = (k + 1) % TINTS.length; used.add(k); out[l.who] = TINTS[k]; });
    return out;
  };
    const drawConversation = () => {
    if (!V || T || M) return;
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text(V.title.slice(0, 20), 3, 2, C.CR);
    const cnt = (V.sel + 1) + '/' + V.lines.length; G.text(cnt, 145 - cnt.length * 6, 2, C.AM);
    V.pages.forEach(pg => { pg.y = null; });
    let y = 13;
    for (let p = V.top; p < V.pages.length && y < BAR; p++) {
      const pg = V.pages[p], on = pg.li === V.sel, tint = pg.who ? V.tints[pg.who] : null;
      if (pg.first && pg.who) { const w = pg.who.length * 6 + 8; G.rect(6, y, w, 9, 3); G.rect(7, y + 1, w - 2, 8, tint); G.text(pg.who, 10, y + 1, 3); y += 9; }
      pg.y = y;
      G.rect(0, y, 160, 38, on ? C.AM : 3);
      if (tint != null) { G.rect(2, y + 2, 156, 34, 3); G.rect(3, y + 3, 154, 32, tint); } else { G.rect(2, y + 2, 156, 34, 2); G.rect(3, y + 3, 154, 32, 3); }
      pg.lines.forEach((ln, i) => G.text(ln, 8, y + 5 + i * 10, tint != null ? 3 : 0));
      if (pg.more) arrowAt(147, y + 31, tint != null ? 3 : C.AM);
      if (pg.edited && pg.first) G.rect(154, y + 4, 3, 3, tint != null ? C.RB : C.AM);
      y += 41;
    }
    if (V.top > 0) { G.rect(154, 13, 1, 1, C.AM); G.rect(153, 14, 3, 1, C.AM); G.rect(152, 15, 5, 1, C.AM); }
    G.rect(0, BAR, 160, 13, C.IN);
    let x = 1; V.btnRects = [];
    V.btns.forEach((bt, i) => { const w = bt.length * 6 + 6, on = i === V.focus; G.rect(x, BAR + 2, w, 10, on ? C.AM : C.PW); G.text(bt, x + 3, BAR + 3, on ? C.IN : C.CR); V.btnRects.push([x, BAR + 2, w, 10]); x += w + 2; });
  };
  G.overlays.push(drawConversation);

  async function infoScreen(sid, data, sc, fw) {
    let idx = 0;
    while (true) {
      const rows = ['NAME\t' + sc.name, 'EVENT\t' + (sc.event || '(NONE)'), 'SPRITES\t' + (sc.subj ? sc.subj.cells.length : 0) + (sc.custom ? ' HAND' : ''), '-', 'BACK'];
      const i = await G.boxMenu(rows, { title: sc.name + (sc.event ? ' *' + sc.event : ''), idx, strip: () => ({ cells: sc.subj ? sc.subj.cells : [], more: sc.subj ? Math.max(0, sc.subj.cells.length - 4) : 0 }) });
      if (i < 0 || i === 4) return;
      idx = i;
      if (i === 2) { if (fw) await spritePicker(sid, data, sc, fw); else G.toast('STORY NOT LOADED'); }
      else {
        const t = await G.typeText({ title: i ? 'EVENT' : 'NAME', text: i ? sc.event : sc.name, max: 16, hint: i ? 'WHEN IT HAPPENS' : 'WHO OR WHAT SPEAKS' });
        if (t == null) continue;
        if (i) sc.event = t; else sc.name = t || sc.name;
        put(sid, 'dlabel/' + sc.hash, sc.name + '|' + sc.event + (sc.custom ? '|' + sc.explicit.join('+') : ''));
        sc.labeled = true; G.toast('RENAMED');
      }
    }
  }
  async function conversation(s, data, sc, find) {
    const sid = s[0], fw = await frameOf(sid), lines = sc.lines, orig = new Set();
    const v = V = { sc, lines, tints: tintsFor(lines), pages: [], sel: 0, top: 0, focus: 0, pick: -1, btns: [], btnRects: [], title: '' };
    const shown = l => (orig.has(l.id) ? l.text : (editedText(sid, l) || l.text));
    const rebuild = () => {
      v.title = sc.name + (sc.event ? ' *' + sc.event : '');
      v.pages = [];
      lines.forEach((l, li) => { const pgs = G.paginate(shown(l), 24, 3), ed = !!editedText(sid, l); pgs.forEach((ln, k) => v.pages.push({ li, first: k === 0, who: l.who, lines: ln, more: k < pgs.length - 1, edited: ed })); });
      const l = lines[v.sel], ed = l && editedText(sid, l);
      v.btns = ['EDIT'].concat(ed ? [orig.has(l.id) ? 'MINE' : 'ORIG', 'UNDO'] : [], 'INFO', 'BACK');
      v.focus = Math.min(v.focus, v.btns.length - 1);
    };
    const firstPage = li => v.pages.findIndex(p => p.li === li);
    const reveal = () => {                                    // scroll so the chosen line's first box is on the screen
      let p = firstPage(v.sel); if (p < 0) return;
      if (p < v.top) v.top = p;
      for (;;) { let y = 13; for (let k = v.top; k <= p; k++) { if (v.pages[k].first && v.pages[k].who) y += 9; if (k < p) y += 41; } if (y + 38 <= BAR || v.top >= p) break; v.top++; }
    };
    v.select = li => { v.sel = Math.max(0, Math.min(lines.length - 1, li)); rebuild(); reveal(); };
    v.step = d => v.select(v.sel + d);
    v.lineAt = y => { for (let p = v.top; p < v.pages.length; p++) { const pg = v.pages[p]; if (pg.y != null && y >= pg.y && y < pg.y + 38) return pg.li; } return -1; };
    if (find) { const k = lines.findIndex(l => shown(l).toLowerCase().indexOf(find) >= 0); if (k > 0) v.sel = k; }
    rebuild(); reveal(); G.input.clear();
    while (true) {
      await G.frame();
      const b = G.input.pop(); let pick = -1;
      if (v.pick >= 0) { pick = v.pick; v.pick = -1; }
      else if (b === 'a') pick = v.focus;
      else if (b === 'b') pick = v.btns.length - 1;
      else if (b === 'left') v.focus = (v.focus + v.btns.length - 1) % v.btns.length;
      else if (b === 'right') v.focus = (v.focus + 1) % v.btns.length;
      else if (b === 'up') v.step(-1);
      else if (b === 'down') v.step(1);
      if (pick < 0) continue;
      const btn = v.btns[pick], l = lines[v.sel];
      if (btn === 'BACK') break;
      if (btn === 'INFO') { await infoScreen(sid, data, sc, fw); rebuild(); }
      else if (btn === 'ORIG' || btn === 'MINE') { if (orig.has(l.id)) orig.delete(l.id); else orig.add(l.id); rebuild(); }
      else if (btn === 'UNDO') { put(sid, 'say/' + l.id, ''); orig.delete(l.id); G.toast('BACK TO THE ORIGINAL'); rebuild(); }
      else if (btn === 'EDIT') {
        const now = editedText(sid, l), t = await G.typeText({ title: (l.who || 'EDIT LINE').slice(0, 14), text: now || l.text, max: 600, dialog: true });
        if (t != null) {
          if (!t || t === l.text) { put(sid, 'say/' + l.id, ''); G.toast('BACK TO THE ORIGINAL'); }
          else { put(sid, 'say/' + l.id, t); const n = G.paginate(t, 24, 3).length; G.toast(n + (n === 1 ? ' PAGE. SAVED' : ' PAGES. SAVED')); }
          orig.delete(l.id); rebuild(); reveal();
        }
      }
    }
    V = null; G.input.clear();
  }

  G.dialogEditor = {
    editCount, scan, screen: () => (T ? T.title + (T.edit ? ' (typing)' : '') : ''),
    async run(start) {
      const pages = G.STORY_PAGES; let si = Math.max(0, pages.findIndex(p => p[0] === start)), ch = 0, find = '', idx = 3;
      G.toast('READING THE STORIES');
      const datas = await Promise.all(pages.map(p => scan(p).catch(() => ({ scenes: [], chapters: ['CHAPTER 1'], failed: true }))));
      await Promise.all(pages.map(async (p, k) => { const fw = await frameOf(p[0]); datas[k].scenes.forEach(sc => { try { sc.subj = fw ? subjectsOf(fw, datas[k], sc) : null; } catch (e) { sc.subj = null; } }); }));
      const nameOf = p => get(p[0], 'name') || p[2];
      const view = () => {
        const d = datas[si], scenes = d.scenes.filter(sc => sc.chapter === ch && (!find || sc.lines.some(l => (editedText(pages[si][0], l) || l.text).toLowerCase().indexOf(find) >= 0)));
        return { d, scenes };
      };
      const rows = () => {
        const { d, scenes } = view();
        return ['< ' + nameOf(pages[si]).slice(0, 19) + ' >', '< ' + String(d.chapters[ch] || 'CHAPTER').slice(0, 19) + ' >', 'FIND: ' + (find || 'ALL')]
          .concat(scenes.length ? scenes.map(listLabel) : [d.failed ? '(CANNOT READ THIS STORY)' : '(NO DIALOGUE HERE)'], '-', 'BACK');
      };
      while (true) {
        const sceneAt = n => { const sc = view().scenes[n - 3]; return sc || null; };
        const i = await G.boxMenu(rows(), { title: 'DIALOG', idx, hint: 'LEFT/RIGHT: STORY, CHAPTER',
          strip: n => { const sc = sceneAt(n); return sc ? { cells: sc.subj ? sc.subj.cells : [], more: sc.subj ? Math.max(0, sc.subj.cells.length - 4) : 0 } : { blank: true }; },
          tint: n => { const sc = sceneAt(n); return sc && !sc.labeled ? C.RO : null; },
          side: (n, dir) => {
            if (n === 0) { si = (si + pages.length + dir) % pages.length; ch = 0; idx = 0; return rows(); }
            if (n === 1) { const k = datas[si].chapters.length; ch = (ch + k + dir) % k; return rows(); }
          } });
        const { d, scenes } = view();
        if (i < 0 || i === rows().length - 1) return;
        idx = i;
        if (i === 0) { si = (si + 1) % pages.length; ch = 0; }
        else if (i === 1) { ch = (ch + 1) % d.chapters.length; }
        else if (i === 2) { const t = await G.typeText({ title: 'FIND WORDS', text: find, max: 30, hint: 'WORDS INSIDE THE DIALOGUE' }); if (t != null) { find = t.toLowerCase(); idx = 3; } }
        else if (scenes[i - 3]) await conversation(pages[si], d, scenes[i - 3], find);
      }
    }
  };
})();
