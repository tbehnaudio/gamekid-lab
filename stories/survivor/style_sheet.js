/* style_sheet.js - STORY (Survivor). The art style sheet (survivor_style.html).
   It shows the island's pictures in BOTH views (top-down and iso), each next to how it looked before or next to other
   ways of drawing it. Tap the one that looks right; COPY MY PICKS turns the taps into a few lines of text to hand to
   whoever is drawing. Picks are kept on this device only. Nothing here is used by the game.
   The rules the new pictures were drawn to are in ART.md. */
(function () {
  'use strict';
  const G = window.G, B = G.SURVIVOR_BEFORE, ISO = G.isoArt, HUTS = G.SURVIVOR_HUTS, Z = 4;
  if (G.refreshDrawn) G.refreshDrawn();
  const KEY = 'survivor-style-picks';
  let picks = {}; try { picks = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { picks = {}; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch (e) { /* private mode: picks last until the page closes */ } };

  /* ---------- pictures ---------- */
  const tile = id => G.rawTile(id);
  const over = (ground, fn) => { const s = G.makeCanvas(16, 16); s.x.drawImage(tile(ground), 0, 0); fn(s.p); return s.c; };
  const RGB = G.PAL.map(c => [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]);
  /* the same picture with its outline drawn another way. 'color': on the lit side (top and left) the outline is a darker
     shade of what it borders, and stays ink on the shaded side. 'none': no outline at all. */
  function reline(pic, ground, mode) {
    const s = G.makeCanvas(16, 16); s.x.drawImage(pic, 0, 0);
    const im = s.x.getImageData(0, 0, 16, 16), d = im.data, src = d.slice(), g = tile(ground).getContext('2d').getImageData(0, 0, 16, 16).data;
    const at = (x, y) => (y * 16 + x) * 4, inb = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16;
    const isBg = (x, y) => { if (!inb(x, y)) return true; const i = at(x, y); return src[i] === g[i] && src[i + 1] === g[i + 1] && src[i + 2] === g[i + 2]; };
    const colorAt = (x, y) => { const i = at(x, y); return RGB.findIndex(q => q[0] === src[i] && q[1] === src[i + 1] && q[2] === src[i + 2]); };
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (isBg(x, y) || colorAt(x, y) !== 3) continue;
      const lit = isBg(x - 1, y) || isBg(x, y - 1), shade = isBg(x + 1, y) || isBg(x, y + 1);
      if (!lit && !shade) continue;
      if (mode === 'color' && !lit) continue;
      let c = -1;
      [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([dx, dy]) => { if (c < 0 && inb(x + dx, y + dy) && !isBg(x + dx, y + dy) && colorAt(x + dx, y + dy) !== 3) c = colorAt(x + dx, y + dy); });
      if (c < 0) continue;
      if (mode === 'color') c = G.SHADE[c] === 3 ? c : G.SHADE[c];
      const i = at(x, y); d[i] = RGB[c][0]; d[i + 1] = RGB[c][1]; d[i + 2] = RGB[c][2];
    }
    s.x.putImageData(im, 0, 0); return s.c;
  }
  const hutTiles = (S, ground) => [0, 1, 2, 3, 4, 5].map(k => over(ground, p => G.SURVIVOR_HUT_PAINT(p, S, k, q => q.rect(0, 0, 0, 0, 0))));
  const hutPainted = (S, ground) => [0, 1, 2, 3, 4, 5].map(k => { const s = G.makeCanvas(16, 16); G.SURVIVOR_HUT_PAINT(s.p, S, k, q => q.rect(0, 0, 16, 16, 0) || s.x.drawImage(tile(ground), 0, 0)); return s.c; });

  /* ---------- a little scene, in both views ----------
     sc: { w, h, ground, behind, things: [{ x, y, pic, kind: 'stand' | 'flat' | 'block', spec, ground }], building: { x, y, w, d, spec, pics } } */
  function topView(sc) {
    const s = G.makeCanvas(sc.w * 16, sc.h * 16);
    for (let y = 0; y < sc.h; y++) for (let x = 0; x < sc.w; x++) s.x.drawImage(tile(sc.ground), x * 16, y * 16);
    (sc.things || []).forEach(t => s.x.drawImage(t.pic, t.x * 16, t.y * 16));
    if (sc.building) sc.building.pics.forEach((pic, k) => s.x.drawImage(pic, (sc.building.x + k % sc.building.w) * 16, (sc.building.y + Math.floor(k / sc.building.w)) * 16));
    return s.c;
  }
  function isoView(sc) {
    if (sc.behind) sc = { w: sc.w + 1, h: sc.h + 1, up: sc.up, ground: sc.ground, things: (sc.things || []).map(t => Object.assign({}, t, { x: t.x + 1, y: t.y + 1 })) };   // a row of ground behind, so a tall thing has something to stand against
    const up = sc.up || 6, s = G.makeCanvas((sc.w + sc.h) * 16 + 16, (sc.w + sc.h) * 8 + up + 4), ox = sc.h * 16 + 8, X = (x, y) => (x - y) * 16 + ox, Y = (x, y) => (x + y) * 8 + up;
    const things = {}; (sc.things || []).forEach(t => { things[t.x + ',' + t.y] = t; });
    const b = sc.building, inB = (x, y) => b && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.d, tall = [];
    for (let y = 0; y < sc.h; y++) for (let x = 0; x < sc.w; x++) {
      const t = things[x + ',' + y], sx = X(x, y), sy = Y(x, y);
      if (inB(x, y)) continue;
      if (t && t.kind === 'block') { tall.push({ d: x + y, draw: () => s.x.drawImage(ISO.block(t.pic, t.spec), sx - 16, sy - t.spec.h) }); continue; }
      const gr = tile((t && t.ground) || sc.ground);
      s.x.drawImage(ISO.diamond(t && t.kind === 'flat' ? t.pic : gr), sx - 16, sy);
      if (t && t.kind === 'stand') tall.push({ d: x + y, draw: () => s.x.drawImage(ISO.cutout(t.pic, gr), sx - 8, sy - 4) });
    }
    if (b && b.spec) tall.push({ d: b.x + b.y + b.w + b.d - 2, draw: () => { const pic = ISO.building(b.spec, b.w, b.d); s.x.drawImage(pic.c, X(b.x, b.y) - pic.ax, Y(b.x, b.y) - pic.ay); } });
    if (b && b.blocks) for (let j = 0; j < b.d; j++) for (let i = 0; i < b.w; i++) tall.push({ d: b.x + i + b.y + j, draw: () => s.x.drawImage(ISO.block(b.pics[j * b.w + i], b.blocks), X(b.x + i, b.y + j) - 16, Y(b.x + i, b.y + j) - b.blocks.h) });
    tall.sort((p, q) => p.d - q.d).forEach(t => t.draw());
    return s.c;
  }

  /* ---------- the page ---------- */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const NARROW = window.innerWidth < 700;                                       // a phone: half the zoom, and the two views one above the other
  const show = (c, z) => { z = z || Z; if (NARROW && z > 1) z = Math.ceil(z / 2); c.style.width = c.width * z + 'px'; return c; };
  const root = document.getElementById('sheet');
  function card(rowKey, optKey, label, sc, note) {
    const c = el('button', 'opt'); c.type = 'button';
    const pics = el('div', 'pics'); pics.appendChild(show(topView(sc), sc.z)); pics.appendChild(show(isoView(sc), sc.z)); c.appendChild(pics);
    const small = el('div', 'small'); small.appendChild(show(topView(sc), 1)); small.appendChild(show(isoView(sc), 1)); small.appendChild(el('span', '', 'game size')); c.appendChild(small);
    c.appendChild(el('b', '', label)); if (note) c.appendChild(el('i', '', note));
    const mark = () => c.classList.toggle('on', picks[rowKey] === optKey); mark();
    c.onclick = () => { picks[rowKey] = picks[rowKey] === optKey ? undefined : optKey; keep(); root.querySelectorAll('[data-row="' + rowKey + '"] .opt').forEach(o => o.classList.remove('on')); mark(); tell(); };
    return c;
  }
  function row(key, title, about, opts) {
    const r = el('section', 'row'); r.dataset.row = key;
    r.appendChild(el('h3', '', title)); if (about) r.appendChild(el('p', '', about));
    const line = el('div', 'opts'); opts.forEach(o => line.appendChild(card(key, o.key, o.label, o.sc, o.note))); r.appendChild(line);
    return r;
  }
  const head = (text, about) => { root.appendChild(el('h2', '', text)); if (about) root.appendChild(el('p', 'lead', about)); };
  const one = (pic, ground, kind, spec) => ({ w: 1, h: 1, z: 6, behind: true, ground, things: [{ x: 0, y: 0, pic, kind: kind || 'stand', spec, ground }] });

  /* 1. plants: before and now */
  head('1. Plants: before and now', 'Left picture: top-down. Right picture: iso. Tap the one that looks right.');
  [['bush', 'Bush (vau, the beach hibiscus)', 'A low wide shrub with big heart-shaped leaves.', 'b', 'g'],
   ['flower', 'The bush with a flower', 'The one that is not like the others. Vau flowers are yellow with a dark red heart.', 'B', 'g'],
   ['bamboo', 'Bamboo (bitu)', 'A clump of thin jointed canes that lean out and arch over.', 'm', 'g'],
   ['dakua', 'Dakua tree', 'A big tree: thick pale patchy trunk, broad crown.', 't', 'g'],
   ['oldtree', 'The old tree', 'Dark, with a thick forked trunk.', 'O', 'g'],
   ['treefern', 'Tree fern (balabala)', 'A slim dark trunk under an umbrella of long arching fronds.', 'A', 'g'],
   ['mangrove', 'Mangrove', 'A low crown on arching roots standing in the shallows.', 'D', 'w']
  ].forEach(([key, title, about, id, ground]) => root.appendChild(row(key, title, about, [
    { key: 'before', label: 'Before', sc: one(over(ground, B[id]), ground) },
    { key: 'now', label: 'Now', sc: one(tile(id), ground) }])));
  root.appendChild(row('fern', 'Ground fern (the crew can hide things in it)', 'Fronds arching out from one middle.', [
    { key: 'before', label: 'Before', sc: one(over('g', B.fern), 'g') }, { key: 'now', label: 'Now', sc: one(over('g', G.ISLAND_ART.fern), 'g') }]));
  const wall = pic => ({ w: 2, h: 2, up: 16, ground: 'g', things: [[0, 0], [1, 0], [0, 1]].map(([x, y]) => ({ x, y, pic, kind: 'block', spec: G.BLOCKS['#'] })) });
  root.appendChild(row('jungle', 'Thick jungle', 'Tree crowns packed together. In iso it is a wall of leaves.', [
    { key: 'before', label: 'Before', sc: wall(over('g', B['#'])) }, { key: 'now', label: 'Now', sc: wall(tile('#')) }]));

  /* 2. outlines */
  head('2. Outlines: three ways', 'Same drawings, three kinds of outline. The lab uses ink all round today.');
  const trio = mode => ({ w: 3, h: 1, z: 6, behind: true, ground: 'g', things: [['b', 0], ['t', 1], ['O', 2]].map(([id, x]) => ({ x, y: 0, pic: mode ? reline(tile(id), 'g', mode) : tile(id), kind: 'stand' })) });
  root.appendChild(row('outline', 'Which outline?', null, [
    { key: 'ink', label: 'Ink all round', note: 'what the lab does now', sc: trio(null) },
    { key: 'color', label: 'Colored on the lit side', note: 'dark green where the light hits, ink in the shade', sc: trio('color') },
    { key: 'none', label: 'No outline', sc: trio('none') }]));

  /* 3. huts */
  head('3. Huts: roofs with overhangs', 'One hut is one building now (3 tiles by 2). The roof hangs over the walls, with a shadow under the eaves.');
  const hutScene = (S, ground) => ({ w: 4, h: 3, up: S.h + (S.rise || 0) + 12, ground, building: { x: 0, y: 0, w: 3, d: 2, spec: S, pics: hutPainted(S, ground) } });
  const oldHut = ground => ({ w: 4, h: 3, up: 18, ground, building: { x: 0, y: 0, w: 3, d: 2, blocks: { h: 14, side: 'bamboo', top: 'thatch' }, pics: [0, 1, 2, 3, 4, 5].map(() => over(ground, B.H)) } });
  const vary = (S, change) => Object.assign({}, S, change);
  root.appendChild(row('shelter', 'The camp shelter (bamboo walls)', 'Built by the tribe from what grows at camp.', [
    { key: 'before', label: 'Before', sc: oldHut('s') },
    { key: 'dryfronds', label: 'Palm fronds, dried', note: 'in the game now', sc: hutScene(HUTS.shelter, 's') },
    { key: 'fronds', label: 'Palm fronds, green', note: 'hard to see against the jungle in iso', sc: hutScene(vary(HUTS.shelter, { top: 'fronds' }), 's') },
    { key: 'thatch', label: 'Green palm thatch', sc: hutScene(vary(HUTS.shelter, { top: 'thatch' }), 's') },
    { key: 'branches', label: 'Branches', sc: hutScene(vary(HUTS.shelter, { top: 'branches' }), 's') }]));
  root.appendChild(row('bure', 'A village house (a bure)', 'Woven walls on a stone footing, a steep roof, the ridge pole out past the thatch.', [
    { key: 'straw', label: 'Dried thatch', note: 'in the game now', sc: hutScene(HUTS.bure, 'p') },
    { key: 'dryfronds', label: 'Palm fronds, dried', sc: hutScene(vary(HUTS.bure, { top: 'dryfronds' }), 'p') },
    { key: 'branches', label: 'Branches', sc: hutScene(vary(HUTS.bure, { top: 'branches' }), 'p') },
    { key: 'neat', label: 'Dried thatch, trimmed eaves', note: 'no leaf tips hanging', sc: hutScene(vary(HUTS.bure, { fringe: 0 }), 'p') }]));
  root.appendChild(row('walls', 'Village house walls', null, [
    { key: 'woven', label: 'Woven reed', note: 'in the game now', sc: hutScene(HUTS.bure, 'p') },
    { key: 'bamboo', label: 'Bamboo', sc: hutScene(vary(HUTS.bure, { side: 'bamboo' }), 'p') },
    { key: 'planks', label: 'Planks', sc: hutScene(vary(HUTS.bure, { side: 'planks' }), 'p') }]));

  /* 4. everything else */
  head('4. Everything else on the island', 'Not changed in this pass. Tap anything that looks wrong and it goes on the list to redo.');
  const rest = el('div', 'opts'); root.appendChild(rest);
  const NAMES = { s: 'sand', g: 'grass', p: 'worn path', e: 'wet sand', q: 'marsh', y: 'beach morning glory', P: 'coconut palm', V: 'pandanus (vadra)', r: 'rocks', f: 'the fire', M: 'tree mail', F: 'tribe flag', X: 'standing stone', S: 'signpost',
    w: 'shallows', v: 'shallows with foam', L: 'lagoon', R: 'reef', K: 'breakers', W: 'deep sea' };
  Object.keys(NAMES).forEach(id => {
    const g = G.STANDING[id], sc = g ? one(tile(id), g) : { w: 2, h: 2, ground: id, things: [] }, key = 'redo:' + NAMES[id];
    const c = el('button', 'opt'); c.type = 'button'; const pics = el('div', 'pics'); pics.appendChild(show(topView(sc), g ? 4 : 2)); pics.appendChild(show(isoView(sc), g ? 4 : 2)); c.appendChild(pics); c.appendChild(el('b', '', NAMES[id]));
    const mark = () => c.classList.toggle('bad', !!picks[key]); mark(); c.onclick = () => { picks[key] = picks[key] ? undefined : 'redo'; keep(); mark(); tell(); };
    rest.appendChild(c);
  });
  ['rock', 'log', 'mound', 'mat'].forEach(k => {
    const sc = one(over('s', G.ISLAND_ART[k]), 's', k === 'mat' ? 'flat' : 'stand'), key = 'redo:' + k;
    const c = el('button', 'opt'); c.type = 'button'; const pics = el('div', 'pics'); pics.appendChild(show(topView(sc), 4)); pics.appendChild(show(isoView(sc), 4)); c.appendChild(pics); c.appendChild(el('b', '', k === 'mound' ? 'sand mound' : k === 'mat' ? 'sleeping mat' : k));
    const mark = () => c.classList.toggle('bad', !!picks[key]); mark(); c.onclick = () => { picks[key] = picks[key] ? undefined : 'redo'; keep(); mark(); tell(); };
    rest.appendChild(c);
  });

  /* ---------- the picks, as text ---------- */
  const out = document.getElementById('picks'), note = document.getElementById('note');
  note.value = picks.note || ''; note.oninput = () => { picks.note = note.value || undefined; keep(); tell(); };
  function text() {
    const keys = Object.keys(picks).filter(k => picks[k] && k !== 'note');
    const lines = keys.filter(k => k.indexOf('redo:') !== 0).map(k => k + ': ' + picks[k]), redo = keys.filter(k => k.indexOf('redo:') === 0).map(k => k.slice(5));
    if (redo.length) lines.push('redo: ' + redo.join(', '));
    if (picks.note) lines.push('note: ' + picks.note);
    return lines.length ? 'SURVIVOR STYLE PICKS\n' + lines.join('\n') : '';
  }
  function tell() { out.value = text() || 'Nothing picked yet.'; }
  tell();
  document.getElementById('copy').onclick = function () {
    const t = text(); if (!t) return; out.select();
    const done = () => { this.textContent = 'COPIED'; setTimeout(() => { this.textContent = 'COPY MY PICKS'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => { document.execCommand('copy'); done(); }); else { document.execCommand('copy'); done(); }
  };
  document.getElementById('clear').onclick = () => { picks = {}; keep(); note.value = ''; root.querySelectorAll('.opt').forEach(o => o.classList.remove('on', 'bad')); tell(); };
  window.STYLESHEET = { picks: () => picks, text };
})();
