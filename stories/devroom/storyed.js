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
    const t = await G.typeText({ title: f === 'name' ? 'STORY NAME' : 'ABOUT', text: get(id, f) || '', max, hint: ask });      // typed in the game itself (src: dialoged.js)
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
        const t = hex(await G.typeText({ title: i ? 'LIGHT COLOR' : 'SHADOW COLOR', text: i ? L.li : L.sh, max: 7, hint: '#RRGGBB' }));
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
      const ks = noteKeys(id), rows = ['NEW REQUEST...'].concat(ks.map(k => { const n = noteOf(k); return (n.open ? '* ' : '- ') + n.text; }), '-', 'BACK');
      const i = await G.boxMenu(rows, { title: 'CLAUDE REQUESTS', idx: Math.min(idx, rows.length - 1) });
      if (i < 0 || i === rows.length - 1) return;
      idx = i;
      if (i === 0) {
        const t = await G.typeText({ title: 'NOTE TO CLAUDE', text: '', max: 600, hint: 'WHAT TO CHANGE OR BUILD' });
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

  /* ---------- one story ---------- */
  const nameOf = s => get(s[0], 'name') || s[2];
  async function storyMenu(s) {
    let idx = 0;
    while (true) {
      const id = s[0], desc = get(id, 'desc');
      const ec = G.dialogEditor.editCount(id);
      const rows = ['NAME\t' + nameOf(s), 'ABOUT\t' + (desc || '(NONE YET)'), 'COLOR LOOK\t' + label(get(id, 'filter')), 'CLAUDE REQUESTS\t' + noteCount(id), 'DIALOG\t' + (ec ? ec + ' EDITED' : ''), '-', 'BACK'];
      const i = await G.boxMenu(rows, { title: nameOf(s), idx });
      if (i < 0 || i === 6) return;
      idx = i;
      if (i === 0) await editText(id, 'name', 'SHOWN ON THE MENU PAGE', 40);
      else if (i === 1) await editText(id, 'desc', 'EMPTY PUTS BACK THE PAGE TEXT', 1200);
      else if (i === 2) await colorLook(id);
      else if (i === 3) await notesMenu(s);
      else await G.dialogEditor.run(id);
    }
  }

  G.storyEditor = {
    async run() {
      let idx = 0;
      while (true) {
        const pages = G.STORY_PAGES, i = await G.boxMenu(pages.map(nameOf).concat('-', 'BACK'), { title: 'STORY EDITOR', idx });
        if (i < 0 || i === pages.length + 1) return;
        idx = i; await storyMenu(pages[i]);
      }
    }
  };
})();
