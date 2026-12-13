/* sprites.js - ENGINE. Hand-drawn pictures: the text format, the store, and a list of everything that can be drawn.
   Every picture in the game is painted by code (src/gfx.js and each story's story_art.js). A picture can ALSO be
   drawn by hand in the Dev Room painter. Hand-drawn pictures are plain text kept in art/drawn.js, and when one
   exists the game uses it instead of the code painter. Same size, same palette, no image files.

   The text format: rows joined with "/", one character per pixel.
     "."  clear (see through)      "0" to "9" and "a" to "f"  a color from the 16 in src/palette.js
   so a 16x16 picture is 16 rows of 16 characters. The size is simply the length of the rows.

   Names (keys) of pictures. DESIGN.md, "Hand-drawn sprites", is the one place that explains them.
     map/<story>/<map>/row|obj|add/..  and  design/<id>:  Map Table edits and library designs, see src/map_edits.js
     thing/<style id>   the one picture of a world design (furniture, building, nature); rows or a PATCH like a person's
     person/<style id>/...   may also hold a PATCH instead of rows: see G.validPatch below
     template/<template id>/<part>   a number that tunes a template (see src/templates.js)
     tile/<story>/<map character>     person/<style id>/<dir>/<frame>     person/<style id>/<pose>/<dir>/<frame> (pose: run idle sit hit; plain = walk)     item/<id>     art/<name>
     lib/<name>   a shared picture. Two things can share it by LINKING to it.
   A picture's value is either its rows, or a LINK: "@" and another picture's name, which means "use that one".
   Editing the linked-to picture changes everything that links to it.
     assign/<style id>   value "@person/<other style id>": this character wears the other character's pictures
   (all twelve, live: redraw the other and this one changes too). */
(function () {
  'use strict';
  const G = window.G;
  const HEX = '0123456789abcdefghijkl';   // (g to l: Zorro's own shades, src/palette.js)

  G.DRAWN = G.DRAWN || {};

  /* The pages of the game, for the painter's list. (index.html shows the same list as cards.) */
  G.STORY_PAGES = [
    ['devroom', 'devroom.html', 'DEV ROOM'], ['mockingbird', 'mockingbird.html', 'MOCKINGBIRD'], ['wimpy', 'wimpy.html', 'WIMPY'],
    ['chili', 'chili.html', 'CHILI'], ['squirrel', 'squirrel.html', 'SQUIRREL'], ['dawntreader', 'dawntreader.html', 'DAWN TREADER'],
    ['noah', 'noah.html', 'NOAH'], ['survivor', 'survivor.html', 'SURVIVOR']
  ];
  G.DIRS = ['down', 'up', 'left', 'right'];

  /* ---------- text <-> grid <-> canvas ---------- */
  /* ---------- links and assignments ---------- */
  const PICKEY = '(tile\\/[a-z0-9_]+\\/.|person\\/[A-Za-z0-9_|,.-]+(\\/(run|idle|sit|hit))?\\/(down|up|left|right)\\/[0-2]|item\\/[A-Za-z0-9_-]+|art\\/[A-Za-z0-9_-]+|lib\\/[a-z0-9_-]+)';
  const LINK = new RegExp('^@' + PICKEY + '$'), ASSIGN = /^@person\/[A-Za-z0-9_|,.-]+$/;
  G.validLink = (key, v) => typeof v === 'string' && (/^assign\//.test(key) ? ASSIGN.test(v) : LINK.test(v));
  /* A PATCH is a hand edit on top of a template-drawn picture: only the pixels that differ from the template's own picture.
     "+<template version>.<tuning signature>|x,y,c;x,y,c"  (c is a color 0-9 a-f, or . for clear). The picture is the template's
     result with those pixels set, so a template edit still shows everywhere else. The version and signature say what the template
     looked like when the patch was made, so the painter can warn when it has moved on. */
  const PATCH = /^\+[0-9a-z]{1,6}\.[0-9a-z]{1,8}\|((\d{1,3},\d{1,3},[0-9a-f.])(;\d{1,3},\d{1,3},[0-9a-f.])*)?$/;
  G.validPatch = (key, v) => /^(person|thing)\//.test(key) && typeof v === 'string' && v.length <= 8000 && PATCH.test(v);
  G.isPatch = v => typeof v === 'string' && v.charAt(0) === '+';
  /* STORY SETTINGS live in the same store under story/<id>/name, /desc and /filter (the Story Editor in the Dev Room writes them).
     name: up to 40 plain characters. desc: up to 1200. filter: none, noir, hard, sepia, green, cyan, or custom:#shadow,#light,contrast.
     story/<id>/dlabel/<scene id>: a renamed dialogue scene, 'NAME|EVENT' or 'NAME|EVENT|SPRITES' (Dialog editor); SPRITES = ids joined by +, e.g. 'jem+tile:house:4,1'.
     story/<id>/say/<line id>: replacement words for one line of dialogue (up to 600 characters), see G.lineId.
     story/<id>/note/<stamp>: a note to Claude, 'o|BY|text' (open) or 'd|BY|text|reply' (done); Story Editor, "NOTES FOR CLAUDE". */
  /* DIALOGUE EDITS: story/<id>/say/<line id> = the words to say instead. The line id is G.lineId(original text), so a story file needs no
     changes: G.say looks its text up here first (src/engine_ui.js). The Story Editor's DIALOG screen lists a story's lines and writes these. */
  G.lineId = t => { let h = 2166136261; const s = String(t).replace(/\s+/g, ' ').trim(); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
  G.sayText = t => { const v = G.DRAWN && G.story && G.DRAWN['story/' + G.story.id + '/say/' + G.lineId(t)]; return v || t; };
  G.validStory = (k, v) => { const m = /^story\/[a-z0-9_]+\/(name|desc|filter|note\/[a-z0-9]{8,12}|say\/[a-z0-9]{1,8}|dlabel\/[a-z0-9]{1,8}|ui\/[a-z0-9]{1,12})$/.exec(k); if (!m || typeof v !== 'string') return false; const f = m[1].split('/')[0]; if (f === 'ui') return /\/ui\/menurows$/.test(k) ? /^[A-Za-z0-9_:!, -]{0,200}$/.test(v) : /^(-?\d{1,3}|-),(-?\d{1,3}|-),(\d{1,3}|-),(\d{1,3}|-)(,(\d{1,2}|-)){0,2}$/.test(v); if (f === 'dlabel') return /^[^<>|\x00-\x1f\x7f-\uffff]{0,16}\|[^<>|\x00-\x1f\x7f-\uffff]{0,16}(\|[A-Za-z0-9_:,.+ -]{0,80})?$/.test(v); if (f === 'say') return /^[^<>\x00-\x1f\x7f-\uffff]{1,600}$/.test(v); if (f === 'note') return /^(o\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}|d\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}\|[^<>|\x00-\x1f\x7f-￿]{0,600})$/.test(v); return f === 'name' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,40}$/.test(v) : f === 'desc' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,1200}$/.test(v) : /^(none|noir|hard|sepia|green|cyan|custom:#[0-9a-f]{6},#[0-9a-f]{6},(0|1|0?\.\d{1,2}))$/.test(v); };
  G.validMap = (k, v) => { if (typeof v !== 'string' || v.length > 4000) return false; if (/^design\//.test(k)) return /^(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16}(;(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16})*$/.test(v); if (/\/row\//.test(k)) return /^\d{1,3}:[^;:|<>\s]{1,32}(;\d{1,3}:[^;:|<>\s]{1,32})*$/.test(v); if (/\/obj\//.test(k)) return /^(\d{1,3}\|\d{1,3}\|(down|up|left|right)|hide)$/.test(v); return /^[A-Za-z0-9_-]{1,24}\|\d{1,3}\|\d{1,3}\|(down|up|left|right)$/.test(v); };
  G.validPic = (key, v) => /^(map|design)\//.test(key) ? G.validMap(key, v) : /^story\//.test(key) ? G.validStory(key, v) : /^template\//.test(key) ? /^-?\d{1,3}$/.test(v) : (G.validRows(v) || G.validLink(key, v) || G.validPatch(key, v));
  /* one step along a link: where does this picture's value come from? (null when it is its own rows) */
  function hop(k) {
    const m = /^person\/([^/]+?)(\/(?:run|idle|sit|hit))?\/(down|up|left|right)\/([0-2])$/.exec(k);
    if (m) { const a = G.DRAWN['assign/' + m[1]]; if (a && a.charAt(0) === '@') return 'person/' + a.slice(8) + (m[2] || '') + '/' + m[3] + '/' + m[4]; }
    const v = G.DRAWN[k];
    return v && v.charAt(0) === '@' ? v.slice(1) : null;
  }
  /* the name of the picture that really holds the pixels (itself if it is not linked) */
  G.resolveKey = function (key) { let k = key; for (let i = 0; i < 8; i++) { const n = hop(k); if (!n) return k; k = n; } return k; };
  G.linkOf = key => hop(key);
  G.drawnRows = function (key) { const v = G.DRAWN[G.resolveKey(key)]; return v && v.charAt(0) !== '@' && v.charAt(0) !== '+' ? v : null; };   // rows only: a patch is not rows
  G.patchOf = key => { const v = G.DRAWN[key]; return G.isPatch(v) ? v : null; };
  G.parsePatch = v => { const m = /^\+([0-9a-z]+)\.([0-9a-z]+)\|(.*)$/.exec(v); return m ? { ver: m[1], sig: m[2], list: m[3] ? m[3].split(';').map(s => { const a = s.split(','); return [+a[0], +a[1], a[2]]; }) : [] } : null; };
  /* a short fingerprint of the template's tuning numbers (template/<id>/...): '0' when nothing is tuned */
  G.tuneSig = id => {
    const ks = Object.keys(G.DRAWN).filter(k => k.indexOf('template/' + id + '/') === 0).sort();
    if (!ks.length) return '0';
    let h = 7; ks.forEach(k => { const s = k + '=' + G.DRAWN[k] + ';'; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; });
    return h.toString(36);
  };
  const tver = id => String((G.TEMPLATES && G.TEMPLATES[id] && G.TEMPLATES[id].version) || 1);
  G.patchHead = id => '+' + tver(id) + '.' + G.tuneSig(id) + '|';
  G.patchStale = (v, id) => { const p = G.parsePatch(v); return !p || p.ver + '.' + p.sig !== tver(id) + '.' + G.tuneSig(id); };
  /* the patch between a template's own picture and an edited one ('' when they are the same) */
  G.makePatch = (baseGrid, grid, id) => {
    const out = []; grid.forEach((r, y) => r.forEach((c, x) => { if (c !== baseGrid[y][x]) out.push(x + ',' + y + ',' + (c < 0 ? '.' : HEX[c])); }));
    return out.length ? G.patchHead(id) + out.join(';') : '';
  };
  /* a copy of a canvas with a patch's pixels set */
  G.applyPatch = (cv, v) => {
    const p = G.parsePatch(v); if (!p) return cv;
    const s = G.makeCanvas(cv.width, cv.height); s.x.drawImage(cv, 0, 0);
    p.list.forEach(([x, y, c]) => { if (x >= cv.width || y >= cv.height) return; s.x.clearRect(x, y, 1, 1); if (c !== '.') s.p.px(x, y, HEX.indexOf(c)); });
    return s.c;
  };
  G.rowsToGrid = function (rows) {
    return String(rows).split('/').map(r => Array.from(r).map(ch => { const i = HEX.indexOf(ch); return i < 0 ? -1 : i; }));
  };
  G.gridToRows = grid => grid.map(r => r.map(c => c < 0 ? '.' : HEX[c]).join('')).join('/');
  G.gridSize = grid => ({ w: grid[0] ? grid[0].length : 0, h: grid.length });
  G.blankGrid = (w, h) => Array.from({ length: h }, () => Array(w).fill(-1));
  G.drawnCanvas = function (rows) {
    const grid = G.rowsToGrid(rows), s = G.makeCanvas(grid[0].length, grid.length);
    grid.forEach((r, y) => r.forEach((c, x) => { if (c >= 0) s.p.px(x, y, c); }));
    return s.c;
  };
  /* a canvas painted from the 16 colors goes back to numbers (the nearest color; clear stays clear) */
  let rgb = null;
  G.canvasToGrid = function (cv) {
    if (!rgb) rgb = G.PAL.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, grid = G.blankGrid(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      if (d[o + 3] < 128) continue;
      let best = 0, bd = 1e9;
      for (let i = 0; i < 16; i++) { const e = (d[o] - rgb[i][0]) ** 2 + (d[o + 1] - rgb[i][1]) ** 2 + (d[o + 2] - rgb[i][2]) ** 2; if (e < bd) { bd = e; best = i; } }
      grid[y][x] = best;
    }
    return grid;
  };
  G.validRows = function (rows) {
    if (typeof rows !== 'string' || !rows) return false;
    const r = rows.split('/');
    return r.length >= 1 && r.length <= 128 && r.every(x => x.length === r[0].length && x.length <= 128 && /^[.0-9a-f]+$/.test(x));
  };

  /* ---------- the store ---------- */
  /* G.setDrawn(key, rows)  use this picture from now on (rows, or a link like "@lib/grass").  G.setDrawn(key, null) goes back to the code painter. */
  G.setDrawn = function (key, rows) {
    if (rows && G.validPic(key, rows)) G.DRAWN[key] = rows; else delete G.DRAWN[key];
    G.forgetPainted();
  };
  G.refreshDrawn = function () { G.forgetPainted(); };     // after the page has loaded, so tiles can find their story's name

  /* ---------- a list of everything this page can draw ---------- */
  /* One entry per thing (a tile, a person, an item...). A person has 12 cells: 4 directions x 3 frames.
     cell.key is the picture's name, cell.raw() paints the CODE version (never the hand-drawn one). */
  G.catalog = function () {
    const out = [], story = G.storyId();
    G.tileChars().forEach(ch => out.push({ group: 'TILES', id: ch, label: 'TILE ' + ch, cells: [{ key: 'tile/' + story + '/' + ch, w: 16, h: 16, label: '', raw: () => G.rawTile(ch) }] }));
    const seen = {};
    const styles = Object.assign({}, G.STYLES || {});
    if (G.story && G.story.hero && G.story.hero.style) styles.hero = G.story.hero.style;
    Object.keys(styles).forEach(name => {
      const st = styles[name]; if (!st || !st.id || seen[st.id]) return; seen[st.id] = 1;
      if (st.template && st.template !== 'person') {                       // a world design (furniture, building, nature): one picture of any size
        const sz = G.sizeOf(st);
        out.push({ group: 'WORLD', id: st.id, label: String(name).toUpperCase(), cells: [{ key: 'thing/' + st.id, w: sz[0], h: sz[1], label: sz[0] + 'X' + sz[1], tpl: st.template, raw: () => G.rawSprite(st, 'down', 0) }], style: st });
        return;
      }
      const cells = [];
      G.DIRS.forEach(d => [0, 1, 2].forEach(f => cells.push({ key: 'person/' + st.id + '/' + d + '/' + f, w: 16, h: 16, label: d.toUpperCase() + ' ' + f, tpl: !st.draw && !/^animal_/.test(st.id) ? 'person' : null, raw: () => G.rawSprite(st, d, f) })));
      out.push({ group: /^animal_/.test(st.id) ? 'ANIMALS' : 'PEOPLE', id: st.id, label: String(name).toUpperCase(), cells, style: st });
      if (!st.draw && !/^animal_/.test(st.id) && G.TEMPLATES && G.TEMPLATES.person) {           // the other poses of a person made from the template, one entry each
        const poses = G.TEMPLATES.person.poses;
        Object.keys(poses).filter(po => po !== 'walk').forEach(po => {
          const pc = [];
          G.DIRS.forEach(d => poses[po].forEach(f => pc.push({ key: 'person/' + st.id + '/' + po + '/' + d + '/' + f, w: 16, h: 16, label: d.toUpperCase() + ' ' + f, tpl: 'person', raw: () => G.rawSprite(st, d, f, po) })));
          out.push({ group: 'POSES', id: st.id + '|' + po, label: String(name).toUpperCase() + ' ' + po.toUpperCase(), cells: pc, style: st });
        });
      }
    });
    Object.keys(G.items || {}).forEach(id => out.push({ group: 'ITEMS', id, label: G.items[id].name || id.toUpperCase(), cells: [{ key: 'item/' + id, w: 8, h: 8, label: '', raw: () => G.rawIcon(id) }] }));
    G.artList().forEach(a => out.push({ group: 'ART', id: a.name, label: a.name.toUpperCase(), cells: [{ key: 'art/' + a.name, w: a.w, h: a.h, label: a.w + 'X' + a.h, raw: () => G.rawArt(a.name) }] }));
    return out;
  };
  G.GROUPS = ['TILES', 'PEOPLE', 'POSES', 'ANIMALS', 'WORLD', 'ITEMS', 'ART'];
})();
