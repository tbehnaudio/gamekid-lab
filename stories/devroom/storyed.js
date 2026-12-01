/* storyed.js - STORY (Dev Room). The STORY EDITOR: the story desk in the clubhouse. For each story it edits what is not a picture:
   its NAME and DESCRIPTION (shown on the menu page), its COLOR LOOK (the filter laid over the game), and NOTES FOR CLAUDE (the prompt
   box), and DIALOG (edits to the lines a story says). Each setting is one record in the shared store, like a drawing: story/<id>/name, /desc, /filter,
   /note/<stamp>, /say/<line id> (format: src/sprites.js G.validStory; saved by the room, made permanent by tools/pull_sprites.js into art/drawn.js).
   Clearing a setting puts the story back to what its own code and the menu page say. */
(function () {
  'use strict';
  const G = window.G, C = G.C;
  const E = () => G.editor;
  const key = (id, f) => 'story/' + id + '/' + f;
  const get = (id, f) => G.DRAWN[key(id, f)];
  const put = (id, f, v) => { E().api.put(key(id, f), v || ''); };
  const fixed = s => String(s || '').replace(/[<>]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();

  async function editText(id, f, ask, max) {
    const t = typeof prompt === 'function' ? prompt(ask, get(id, f) || '') : null;
    if (t == null) return;
    const v = fixed(t).slice(0, max);
    if (!v && f === 'name') { G.toast('A NAME CAN NOT BE EMPTY'); return; }
    put(id, f, v); G.toast(v ? 'SAVED' : 'CLEARED: BACK TO THE CODE TEXT');
  }

  /* ---------- the color look ---------- */
  const label = v => !v ? 'CODE DEFAULT' : v === 'none' ? 'ORIGINAL COLORS' : /^custom:/.test(v) ? 'CUSTOM' : (G.FILTERS[v] || { label: v }).label;
  function swatches(spec) {                                                  // the 16 game colors as they would look, drawn under the list
    const f = G.makeFilter(spec);
    G.PAL.forEach((h, i) => {
      let c = [1, 3, 5].map(j => parseInt(h.substr(j, 2), 16)); if (f) c = f.pixel(c[0], c[1], c[2]);
      G.ctx.fillStyle = 'rgb(' + c.join(',') + ')'; G.ctx.fillRect(16 + i * 8, 120, 8, 12);
    });
  }
  const hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;
  const num = c => c <= 0 ? '0' : c >= 1 ? '1' : c.toFixed(2).replace(/0$/, '');
  async function customLook(id) {
    const cur = /^custom:(#[0-9a-f]{6}),(#[0-9a-f]{6}),([0-9.]+)$/.exec(get(id, 'filter') || '');
    const L = cur ? { sh: cur[1], li: cur[2], co: +cur[3] } : { sh: G.FILTERS.noir.shadow, li: G.FILTERS.noir.light, co: G.FILTERS.noir.contrast };
    let idx = 0;
    while (true) {
      const rows = () => ['SHADOW: ' + L.sh, 'LIGHT: ' + L.li, 'CONTRAST: ' + Math.round(L.co * 100) + '%  < >', 'SAVE THIS LOOK', 'BACK'];
      const i = await G.ask(rows(), { x: 6, y: 20, w: 148, idx, preview: () => swatches({ shadow: L.sh, light: L.li, contrast: L.co }),
        side: (n, d) => { if (n === 2) { L.co = Math.max(0, Math.min(1, Math.round((L.co + d * 0.05) * 100) / 100)); return rows(); } } });
      if (i < 0 || i === 4) return;
      idx = i;
      if (i === 0 || i === 1) {
        const t = hex(prompt('Color as #rrggbb (the ' + (i ? 'light' : 'dark') + ' end)', i ? L.li : L.sh));
        if (t) { if (i) L.li = t; else L.sh = t; } else G.toast('USE THE FORM #RRGGBB');
      } else if (i === 3) { put(id, 'filter', 'custom:' + L.sh + ',' + L.li + ',' + num(L.co)); G.toast('SAVED'); return; }
    }
  }
  async function colorLook(id) {
    const names = Object.keys(G.FILTERS), items = names.map(k => G.FILTERS[k].label).concat('CUSTOM...', 'BACK TO CODE DEFAULT', 'BACK');
    const now = get(id, 'filter');
    let idx = !now ? names.length + 1 : /^custom:/.test(now) ? names.length : Math.max(0, names.indexOf(now));
    const i = await G.ask(items, { x: 6, y: 4, w: 148, idx, rows: 9,
      preview: n => { if (n < names.length) swatches(G.FILTERS[names[n]].shadow ? G.FILTERS[names[n]] : null); else if (n === names.length) swatches(G.filterSpec(now)); } });
    if (i < 0 || i === items.length - 1) return;
    if (i < names.length) { put(id, 'filter', names[i]); G.toast('SAVED: ' + G.FILTERS[names[i]].label); }
    else if (i === names.length) await customLook(id);
    else { put(id, 'filter', ''); G.toast('BACK TO THE CODE DEFAULT'); }
  }

  /* ---------- notes for Claude (the prompt box) ----------
     A note is one record story/<id>/note/<stamp> = 'o|BY|text' (open) or 'd|BY|text|reply' (Claude has done it and wrote back).
     Claude reads the open ones at "go" with  node tools/notes.js  and closes them with  node tools/notes.js done <key> "what I did". */
  const noteKeys = id => Object.keys(G.DRAWN).filter(k => k.indexOf('story/' + id + '/note/') === 0).sort();
  const noteOf = k => { const a = String(G.DRAWN[k]).split('|'); return { open: a[0] === 'o', by: a[1], text: a[2], reply: a[3] || '' }; };
  const noteCount = id => { const n = noteKeys(id).map(k => noteOf(k)), o = n.filter(x => x.open).length; return n.length ? o + ' OPEN' + (n.length > o ? ' ' + (n.length - o) + ' DONE' : '') : 'NONE YET'; };
  const stamp = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
  async function notesMenu(s) {
    const id = s[0]; let idx = 0;
    while (true) {
      const ks = noteKeys(id), rows = ['NEW NOTE...'].concat(ks.map(k => { const n = noteOf(k); return (n.open ? '* ' : '- ') + n.text; }), 'BACK');
      const i = await G.ask(rows, { x: 4, y: 8, w: 152, idx: Math.min(idx, rows.length - 1), rows: 9 });
      if (i < 0 || i === rows.length - 1) return;
      idx = i;
      if (i === 0) {
        const t = typeof prompt === 'function' ? prompt('A note to Claude about ' + nameOf(s) + ' (what to change or build)', '') : null;
        const v = fixed(t).replace(/\|/g, '/').slice(0, 600);
        if (!v) continue;
        E().api.put('story/' + id + '/note/' + stamp(), 'o|' + G.cleanName(G.dev && G.dev.name) + '|' + v);
        G.toast('NOTE SAVED. CLAUDE READS IT AT GO');
      } else {
        const k = ks[i - 1], n = noteOf(k);
        await G.say((n.open ? 'OPEN, from ' + n.by + ': ' : 'DONE. Note from ' + n.by + ': ') + n.text + (n.open ? '' : ' CLAUDE: ' + (n.reply || 'done.')));
        const j = await G.ask(['DELETE THIS NOTE', 'KEEP IT'], { x: 40, y: 60, w: 110 });
        if (j === 0) { E().api.put(k, ''); G.toast('NOTE DELETED'); }
      }
    }
  }

  /* ---------- dialogue ----------
     The lines of a story are found by reading its own files: the page lists its scripts, and every say('...') with the words written
     right there counts as a line (so a story file needs no changes, and the list can never be out of date). An edit is the record
     story/<id>/say/<G.lineId(original)>; G.say checks for it first. Lines built from pieces at run time are not listed. */
  const linesCache = {};
  async function storyLines(s) {
    if (linesCache[s[0]]) return linesCache[s[0]];
    const html = await (await fetch(s[1])).text(), re = new RegExp('<script[^>]+src="(stories/' + s[0] + '/[^"]+\\.js)"', 'g'), srcs = [];
    let m; while ((m = re.exec(html))) srcs.push(m[1]);
    const seen = new Set(), out = [];
    for (const src of srcs) {
      const js = await (await fetch(src)).text(), r = /\bsay\(\s*(?:\w+\s*\?\s*)?(['"])((?:\\.|(?!\1)[^\\\n])*)\1/g;
      let q; while ((q = r.exec(js))) {
        const text = fixed(q[2].replace(/\\(.)/g, (a, c) => c === 'n' ? ' ' : c)), id = G.lineId(text);
        if (text && !seen.has(id)) { seen.add(id); out.push({ id, text }); }
      }
    }
    return (linesCache[s[0]] = out);
  }
  const sayKey = (sid, l) => 'say/' + l.id;
  const edited = (sid, l) => get(sid, sayKey(sid, l));
  const editCount = sid => Object.keys(G.DRAWN).filter(k => k.indexOf('story/' + sid + '/say/') === 0).length;
  async function dialogMenu(s) {
    const sid = s[0]; let lines;
    G.toast('READING ' + nameOf(s).toUpperCase().slice(0, 14));
    try { lines = await storyLines(s); } catch (e) { G.toast('COULD NOT READ THE STORY FILES'); return; }
    let find = '', idx = 0;
    while (true) {
      const shown = lines.filter(l => !find || (edited(sid, l) || l.text).toLowerCase().indexOf(find) >= 0);
      const rows = ['FIND: ' + (find || 'ALL ' + lines.length + ' LINES')].concat(shown.map(l => (edited(sid, l) ? '* ' : '') + (edited(sid, l) || l.text)), 'BACK');
      const i = await G.ask(rows, { x: 4, y: 8, w: 152, idx: Math.min(idx, rows.length - 1), rows: 9 });
      if (i < 0 || i === rows.length - 1) return;
      if (i === 0) { const t = typeof prompt === 'function' ? prompt('Show only lines with these words (empty shows all)', find) : null; if (t != null) { find = fixed(t).toLowerCase(); idx = 0; } continue; }
      idx = i; const l = shown[i - 1];
      while (true) {
        const now = edited(sid, l);
        await G.panel('LINE', (now ? 'NOW SAYS: ' + now + '  ORIGINAL: ' : 'ORIGINAL: ') + l.text);
        const j = await G.ask(now ? ['EDIT THIS LINE', 'PUT BACK THE ORIGINAL', 'BACK'] : ['EDIT THIS LINE', 'BACK'], { x: 20, y: 60, w: 130 });
        if (j === 0) {
          const t = typeof prompt === 'function' ? prompt('What it says now (an edit is saved for everyone; empty puts back the original)', now || l.text) : null;
          if (t == null) continue;
          const v = fixed(t).slice(0, 600);
          if (!v || v === l.text) { put(sid, sayKey(sid, l), ''); G.toast('BACK TO THE ORIGINAL'); }
          else { put(sid, sayKey(sid, l), v); G.toast(v.split(/[.!?]\s/).some(x => x.length > 72) ? 'SAVED. A SENTENCE MAY NOT FIT ONE BOX' : 'SAVED'); }
          continue;
        }
        if (now && j === 1) { put(sid, sayKey(sid, l), ''); G.toast('BACK TO THE ORIGINAL'); continue; }
        break;
      }
    }
  }

  /* ---------- one story ---------- */
  const nameOf = s => get(s[0], 'name') || s[2];
  async function storyMenu(s) {
    let idx = 0;
    while (true) {
      const id = s[0], desc = get(id, 'desc');
      const rows = ['NAME: ' + nameOf(s), 'ABOUT: ' + (desc || '(NONE YET)'), 'LOOK: ' + label(get(id, 'filter')), 'NOTES: ' + noteCount(id), 'DIALOG: ' + (editCount(id) ? editCount(id) + ' EDITED' : 'EDIT LINES'), 'BACK'];
      const i = await G.ask(rows, { x: 4, y: 12, w: 152, idx });
      if (i < 0 || i === 5) return;
      idx = i;
      if (i === 0) await editText(id, 'name', 'Story name (shown on the menu page, up to 40 letters)', 40);
      else if (i === 1) await editText(id, 'desc', 'A short description for the menu page (empty puts back the one written in the page)', 800);
      else if (i === 2) await colorLook(id);
      else if (i === 3) await notesMenu(s);
      else await dialogMenu(s);
    }
  }

  G.storyEditor = {
    async run() {
      let idx = 0;
      while (true) {
        const pages = G.STORY_PAGES, i = await G.ask(pages.map(nameOf).concat('BACK'), { x: 4, y: 8, w: 152, idx, rows: 9 });
        if (i < 0 || i === pages.length) return;
        idx = i; await storyMenu(pages[i]);
      }
    }
  };
})();
