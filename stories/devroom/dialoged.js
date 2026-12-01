/* dialoged.js - STORY (Dev Room). The DIALOG EDITOR (opened from the Story Editor, story desk) and the typing screen it shares.

   WHAT YOU SEE   DIALOG shows a bar to step through stories (< >), a bar to step through chapters (< >), FIND, then the SCENES of
   that chapter, each named  NAME *EVENT  (ATTICUS *CAL: Atticus, when Cal has been talked to). A scene opens to its lines; a line opens
   to its pages, with an amber arrow where each page break falls and a page counter on top. NAME and EVENT can be renamed.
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
  const arrowAt = (x, y, c) => { G.rect(x, y, 5, 1, c); G.rect(x + 1, y + 1, 3, 1, c); G.rect(x + 2, y + 2, 1, 1, c); };   // the box's own "more" arrow
  const BAR = 131;                                           // the buttons live under this line

  function drawScreen() {
    if (!T) return;
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text(T.title.slice(0, 14), 3, 2, C.CR);
    const L = layout(T.text, T.dialog), n = L.pages.length;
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
      const w = b.length * 6 + 8, on = i === T.focus;
      G.rect(x, BAR + 2, w, 10, on ? C.AM : C.PW); G.text(b, x + 4, BAR + 3, on ? C.IN : C.CR);
      T.btnRects.push([x, BAR + 2, w, 10]); x += w + 4;
    });
    if (T.note) G.text(T.note.slice(0, 8), 157 - Math.min(8, T.note.length) * 6, BAR + 3, C.AM);
  }
  G.overlays.push(drawScreen);

  /* the pointer: a tap on a button picks it; a tap anywhere else (re)opens the keyboard. Nothing reaches the game or the painter underneath. */
  (function () {
    const cv = document.getElementById('screen'); if (!cv) return;
    cv.addEventListener('pointerdown', e => {
      if (!T) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * G.W / r.width, y = (e.clientY - r.top) * G.H / r.height;
      const hit = (T.btnRects || []).findIndex(b => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
      if (hit >= 0) { T.focus = hit; T.pick = hit; return; }
      if (T.edit && inp) inp.focus();
      if (!T.edit && T.dialog) { if (y < 70) T.scroll = Math.max(0, T.scroll - 1); else T.scroll++; }
    }, true);
  })();

  /* G.typeText({ title, text, max, dialog, hint }) -> the new text, or null if cancelled. Enter saves, Escape cancels. */
  G.typeText = async function (o) {
    const el = field(); el.value = o.text || ''; el.maxLength = o.max || 600;
    T = { title: o.title || 'TYPE', text: el.value, caret: el.value.length, dialog: !!o.dialog, max: o.max || 600, hint: o.hint || '', edit: true, scroll: 0, buttons: ['SAVE', 'CANCEL'], focus: 0, pick: -1, note: '' };
    const t = T; let result = undefined;
    const sync = () => { t.text = el.value; t.caret = el.selectionStart == null ? el.value.length : el.selectionStart; };
    const onKey = e => { if (e.key === 'Enter') { e.preventDefault(); result = el.value; } else if (e.key === 'Escape') { e.preventDefault(); result = null; } };
    el.style.pointerEvents = 'auto'; el.addEventListener('input', sync); el.addEventListener('keydown', onKey); el.addEventListener('keyup', sync); el.addEventListener('click', sync); el.addEventListener('select', sync);
    el.focus(); el.setSelectionRange(el.value.length, el.value.length);
    G.input.clear();
    while (result === undefined) {
      await G.frame(); sync();
      if (t.pick === 0) result = el.value; else if (t.pick === 1) result = null;
      t.pick = -1;
    }
    el.removeEventListener('input', sync); el.removeEventListener('keydown', onKey); el.removeEventListener('keyup', sync); el.removeEventListener('click', sync); el.removeEventListener('select', sync);
    el.blur(); el.style.pointerEvents = 'none'; T = null; G.input.clear();
    return result === null ? null : clean(result);
  };

  /* G.pageView({ title, text, buttons, note }) -> the index of the button chosen. Shows the text in dialogue pages with the page counter. */
  G.pageView = async function (o) {
    T = { title: o.title || 'LINE', text: o.text, dialog: true, edit: false, scroll: 0, buttons: o.buttons, focus: 0, pick: -1, note: o.note || '' };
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
    const sid = s[0], html = await getText(s[1]), re = new RegExp('<script[^>]+src="(stories/' + sid + '/[^"]+\\.js)"', 'g'), srcs = [];
    let m; while ((m = re.exec(html))) srcs.push(m[1]);
    const files = await Promise.all(srcs.map(async src => ({ file: src.split('/').pop(), js: await getText(src) })));
    let labels = { chapters: ['CHAPTER 1'], scenes: {} };
    try { const r = await fetch('stories/' + sid + '/dialog_labels.json'); if (r.ok) labels = Object.assign(labels, await r.json()); } catch (e) { /* no labels: fine */ }
    const talkOf = {};
    const skip = /^(editor|tune|storyed|dialoged|connect4)\.js$/;                      // the Dev Room's own tools are not story dialogue
    for (let k = files.length - 1; k >= 0; k--) if (skip.test(files[k].file)) files.splice(k, 1);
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
      const rs = /\bsay\(\s*(?:\w+\s*\?\s*)?(['"])((?:\\.|(?!\1)[^\\\n])*)\1/g; let q;
      while ((q = rs.exec(f.js))) {
        const text = clean(q[2].replace(/\\(.)/g, (a, c) => c === 'n' ? ' ' : c)), id = G.lineId(text); if (!text || seen.has(id)) continue; seen.add(id);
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
          sc = { key: sk, hash: G.lineId(sk), fn: fname, lines: [], chapter: lab.chapter || 0,
            name: (mine && mine[0]) || lab.name || (npc ? npc.toUpperCase() : pretty(fname.replace(/^file:/, '').replace(/^story_/, ''))),
            event: mine ? mine[1] : (lab.event != null ? lab.event : (cond ? brief(cond) : npc ? 'TALK' : '')) };
          by.set(sk, sc); scenes.push(sc);
        }
        sc.lines.push({ id, text });
      }
    });
    return (cache[sid] = { scenes, chapters: labels.chapters && labels.chapters.length ? labels.chapters : ['CHAPTER 1'] });
  }
  const label = sc => sc.name + (sc.event ? ' *' + sc.event : '');
  const editedText = (sid, l) => get(sid, 'say/' + l.id);
  const editCount = sid => Object.keys(G.DRAWN).filter(k => k.indexOf('story/' + sid + '/say/') === 0).length;

  /* ================= the screens ================= */
  async function lineScreen(sid, sc, l) {
    let showOrig = false;
    while (true) {
      const now = editedText(sid, l), shown = showOrig ? l.text : (now || l.text);
      const btns = ['EDIT'].concat(now ? [showOrig ? 'MINE' : 'ORIGINAL', 'REVERT'] : [], 'BACK');
      const i = await G.pageView({ title: sc.name, text: shown, buttons: btns, note: now ? (showOrig ? 'ORIGINAL' : 'EDITED') : '' });
      const b = btns[i];
      if (b === 'BACK') return;
      if (b === 'ORIGINAL' || b === 'MINE') { showOrig = !showOrig; continue; }
      if (b === 'REVERT') { put(sid, 'say/' + l.id, ''); G.toast('BACK TO THE ORIGINAL'); showOrig = false; continue; }
      const t = await G.typeText({ title: 'EDIT LINE', text: now || l.text, max: 600, dialog: true });
      if (t == null) continue;
      if (!t || t === l.text) { put(sid, 'say/' + l.id, ''); G.toast('BACK TO THE ORIGINAL'); }
      else { put(sid, 'say/' + l.id, t); { const n = G.paginate(t, 24, 3).length; G.toast(n + (n === 1 ? ' PAGE. SAVED' : ' PAGES. SAVED')); } }
      showOrig = false;
    }
  }
  async function sceneScreen(s, data, sc) {
    const sid = s[0]; let idx = 2, find = '';
    while (true) {
      const lines = sc.lines.filter(l => !find || (editedText(sid, l) || l.text).toLowerCase().indexOf(find) >= 0);
      const rows = ['NAME: ' + sc.name, 'EVENT: ' + (sc.event || '(NONE)')].concat(lines.map(l => { const e = editedText(sid, l); return (e ? '* ' : '') + (e || l.text); }), 'BACK');
      const i = await G.ask(rows, { x: 4, y: 8, w: 152, idx: Math.min(idx, rows.length - 1), rows: 9 });
      if (i < 0 || i === rows.length - 1) return;
      idx = i;
      if (i < 2) {
        const t = await G.typeText({ title: i ? 'EVENT' : 'NAME', text: i ? sc.event : sc.name, max: 16, hint: i ? 'WHEN IT HAPPENS' : 'WHO OR WHAT SPEAKS' });
        if (t == null) continue;
        if (i) sc.event = t; else sc.name = t || sc.name;
        put(sid, 'dlabel/' + sc.hash, sc.name + '|' + sc.event);
        G.toast('RENAMED');
      } else await lineScreen(sid, sc, lines[i - 2]);
    }
  }

  G.dialogEditor = {
    editCount, scan, screen: () => (T ? T.title + (T.edit ? ' (typing)' : '') : ''),
    async run(start) {
      const pages = G.STORY_PAGES; let si = Math.max(0, pages.findIndex(p => p[0] === start)), ch = 0, find = '', idx = 3;
      G.toast('READING THE STORIES');
      const datas = await Promise.all(pages.map(p => scan(p).catch(() => ({ scenes: [], chapters: ['CHAPTER 1'], failed: true }))));
      const nameOf = p => get(p[0], 'name') || p[2];
      const view = () => {
        const d = datas[si], scenes = d.scenes.filter(sc => sc.chapter === ch && (!find || sc.lines.some(l => (editedText(pages[si][0], l) || l.text).toLowerCase().indexOf(find) >= 0)));
        return { d, scenes };
      };
      const rows = () => {
        const { d, scenes } = view();
        return ['< ' + nameOf(pages[si]).slice(0, 19) + ' >', '< ' + String(d.chapters[ch] || 'CHAPTER').slice(0, 19) + ' >', 'FIND: ' + (find || 'ALL')]
          .concat(scenes.length ? scenes.map(label) : [d.failed ? '(CANNOT READ THIS STORY)' : '(NO DIALOGUE HERE)'], 'BACK');
      };
      while (true) {
        const i = await G.ask(rows(), { x: 4, y: 8, w: 152, idx, rows: 9,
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
        else if (scenes[i - 3]) await sceneScreen(pages[si], d, scenes[i - 3]);
      }
    }
  };
})();
