/* map_edits.js - ENGINE. Map edits and library designs: changes made at the Dev Room's Map Table, laid over a story's own maps when the
   story starts. Nothing here is story-specific, and nothing in a story's files is ever rewritten: the edits are records (src/sprites.js,
   the same shared store as drawings), so taking them away puts the story back exactly as its code made it.

   RECORDS
     map/<story>/<map>/row/<y>      "x:tile;x:tile"   tiles painted on row y. A tile is a map id of the story ("g", "Hb0") or a shared
                                                      picture "@lib/<name>" ("@lib/<name>!" when it blocks the way).
     map/<story>/<map>/obj/<id>     "x|y|dir"         the story's character or thing <id> stands here now; or "hide" (it is not in the map)
     map/<story>/<map>/add/<stamp>  "design|x|y|dir"  a thing added from the library: a library design standing at x, y
     design/<id>                    "key=value;..."   a LIBRARY DESIGN: a template plus its own values (a person, a house, a tree).
                                                      Library things are not part of any story (DESIGN.md, "The library goal").
   x, y of a thing is its feet tile, like every NPC (src/templates.js, "sizes and footprints").
   G.applyMapEdits() runs at the start of a story (src/engine_world.js, setupWorld). G.libStyle(id) is a library design as a style. */
(function () {
  'use strict';
  const G = window.G;
  const DIRS = ['down', 'up', 'left', 'right'];
  /* the fields of a design that may be saved: the person fields and the world-template fields. No code (draw, paint, addons) ever goes in the library. */
  G.DESIGN_FIELDS = ['template', 'kind', 'variant', 'w', 'h', 'door', 'wall', 'roof', 'trim', 'wood', 'top', 'cloth', 'leaf', 'light', 'bloom', 'stone', 'water',
    'hair', 'skin', 'legs', 'shoes', 'hairStyle', 'beard', 'scarf', 'skirt', 'robe', 'vest', 'straps', 'apron', 'kid', 'small', 'hat', 'buff', 'roundHead', 'neckNotch', 'pic', 'solid'];
  const val = v => v === 'true' ? true : v === 'false' ? false : /^-?\d+$/.test(v) ? parseInt(v, 10) : v;

  /* ---- library designs ---- */
  G.libDesignIds = () => Object.keys(G.DRAWN).filter(k => /^design\//.test(k)).map(k => k.slice(7)).sort();
  G.libStyle = id => {
    const r = G.DRAWN['design/' + id]; if (typeof r !== 'string') return null;
    const st = { id: 'lib_' + id.replace(/-/g, '_'), libId: id };
    r.split(';').forEach(p => { const i = p.indexOf('='); if (i > 0 && G.DESIGN_FIELDS.indexOf(p.slice(0, i)) >= 0) st[p.slice(0, i)] = val(p.slice(i + 1)); });
    return st;
  };
  /* a style written as a library design record, or null when it cannot be published (it has its own drawing code or an add-on) */
  G.designRecord = st => {
    if (!st || st.draw || st.paint || (st.addons && st.addons.length) || /^animal_/.test(st.id || '') || (st.template && !/^(person|furniture|building|plant|prop)$/.test(st.template))) return null;
    const out = [];
    G.DESIGN_FIELDS.forEach(k => { const v = st[k]; if (v != null && v !== false && typeof v !== 'object' && typeof v !== 'function') out.push(k + '=' + v); });
    return out.length ? out.join(';') : null;
  };

  /* ---- props: a shared picture (lib/<name>) standing in a map as a thing. design/<id> = "template=prop;pic=<name>;solid=true|false".
     Its feet tile is the bottom-left tile of the picture; solid blocks the bottom row of tiles, otherwise people walk through it. ---- */
  const propGrid = o => { const r = o && o.pic && G.drawnRows('lib/' + o.pic); return r ? G.rowsToGrid(r) : null; };
  if (G.defineTemplate) G.defineTemplate('prop', {
    id: 'prop', version: 1,
    size: o => { const g = propGrid(o); return g ? [g[0].length, g.length] : [16, 16]; },
    foot: o => { const g = propGrid(o), w = g ? g[0].length : 16, h = g ? g.length : 16; return { origin: [0, Math.max(0, h - 16)], blocks: o.solid ? Array.from({ length: Math.ceil(w / 16) }, (_, i) => [i, 0]) : [] }; },
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] }, kinds: [], parts: {}, labels: {},
    draw(p, dir, f, o) { const g = propGrid(o); if (g) g.forEach((r, y) => r.forEach((c, x) => { if (c >= 0) p.px(x, y, c); })); }
  });

  /* ---- tiles from shared pictures ---- */
  const libTile = id => {                                      // "@lib/name" or "@lib/name!": make the tile from the shared picture (16x16 only)
    const solid = /!$/.test(id), name = id.slice(1).replace(/!$/, ''), rows = G.drawnRows(name);
    if (!rows) return false;
    const g = G.rowsToGrid(rows); if (g.length !== 16 || g[0].length !== 16) return false;
    G.tiles[id] = G.drawnCanvas(rows);
    if (solid && G.SOLID) G.SOLID.add(id);
    return true;
  };
  G.libTile = libTile;
  const was = G.forgetPainted;
  G.forgetPainted = function () { was(); Object.keys(G.tiles).filter(k => k.charAt(0) === '@').forEach(libTile); };

  /* ---- furniture lifted out of the maps ----
     A story lists the free-standing furniture it draws as tiles: G.FURNITURE = [{ map: 'house', tiles: 'TT', floor: '_' }, ...]. When the story starts,
     every place where that pattern of tiles appears (tiles: one character per tile, '/' for the next row down; list longer patterns first) becomes an
     object (template 'tilepic', src/template_props.js) standing on the story's floor character, so the Map Table can move, turn and remove it like any
     other thing. Its action is whatever the story gave the spot it stood on (G.OBJECTS['map:x,y']) or, failing that, its tile (G.TILE_OBJECTS); the
     object's id is fixed by where it started, so saved moves find it again. Wall-hung things (shelves, windows, mirrors) stay tiles. */
  G.liftFurniture = function () {
    (G.FURNITURE || []).forEach(spec => {
      const map = G.maps[spec.map]; if (!map || !spec.tiles) return;
      const rows = spec.tiles.split('/'), h = rows.length, w = rows[0].length;
      const code = [...spec.tiles].map(c => c === '/' ? '-' : c.charCodeAt(0).toString(36)).join('');
      const sid = 'fur_' + code + '_' + (spec.floor ? spec.floor.charCodeAt(0).toString(36) : '');
      if (!G.STYLES[sid]) G.STYLES[sid] = { id: sid, template: 'tilepic', tiles: spec.tiles, floor: spec.floor };
      for (let y = 0; y + h <= map.h; y++) for (let x = 0; x + w <= map.w; x++) {
        let ok = true;
        for (let j = 0; j < h && ok; j++) for (let i = 0; i < w; i++) if (map.t[y + j][x + i] !== rows[j][i]) { ok = false; break; }
        if (!ok) continue;
        let talk;
        for (let j = 0; j < h && !talk; j++) for (let i = 0; i < w && !talk; i++) talk = (G.OBJECTS || {})[spec.map + ':' + (x + i) + ',' + (y + j)] || (G.TILE_OBJECTS || {})[rows[j][i]];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) map.t[y + j][x + i] = spec.floor || '_';
        G.npcs.push({ tx: x, ty: y + h - 1, dir: 'down', style: G.STYLES[sid], mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false,
          id: 'f_' + spec.map + '_' + x + '_' + y, map: spec.map, hidden: false, talk });
      }
    });
  };

  /* ---- applying the edits ---- */
  /* A way to the Map Table from inside any story, for the people who build it (anyone who has a name in the Dev Room on this
     device). A story adds it to its pause menu:  S.menuExtra = () => G.devMapEntry();  (or joins it to its own extras).
     It saves the game, opens the Dev Room's Map Table straight on the map you are standing in, and comes back when you leave it. */
  G.devMapEntry = function () {
    let who = ''; try { who = localStorage.getItem('devroom-name') || ''; } catch (e) { who = ''; }
    if (!who || who === 'GUEST' || !G.story || !G.story.id || G.story.id === 'devroom') return [];
    return [{ label: 'MAP TABLE (DEV)', run: async () => {
      if (G.saveGame) G.saveGame();
      const page = (location.pathname.split('/').pop() || 'index.html');
      location.href = 'devroom.html?table=' + encodeURIComponent(G.story.id + ':' + G.mapId + ':' + G.player.tx + ',' + G.player.ty) + '&back=' + encodeURIComponent(page);
      await new Promise(() => {});                              // the page is leaving
    } }];
  };

  G.applyMapEdits = function () {
    const sid = G.storyId(), pre = 'map/' + sid + '/', D = G.DRAWN || {};
    const keys = Object.keys(D).filter(k => k.indexOf(pre) === 0).sort();
    keys.forEach(k => {
      const m = /^map\/[a-z0-9_]+\/([a-z0-9_]+)\/row\/(\d+)$/.exec(k), map = m && G.maps[m[1]], row = map && map.t[+m[2]];
      if (!row) return;
      D[k].split(';').forEach(p => {
        const i = p.indexOf(':'), x = +p.slice(0, i), id = p.slice(i + 1);
        if (x < 0 || x >= row.length) return;
        if (id.charAt(0) === '@' ? (!G.tiles[id] && !libTile(id)) : !G.tiles[id]) return;       // the picture is gone (a shared one deleted, or a tile the story no longer has): leave the story's own tile
        row[x] = id;
      });
    });
    keys.forEach(k => {
      const m = /^map\/[a-z0-9_]+\/([a-z0-9_]+)\/obj\/([A-Za-z0-9_-]+)$/.exec(k); if (!m) return;
      const n = G.npcs.find(e => e.id === m[2] && e.map === m[1]); if (!n) return;
      if (D[k] === 'hide') { n.hidden = true; return; }
      const a = D[k].split('|'); n.tx = +a[0]; n.ty = +a[1]; n.dir = a[2];
    });
    keys.forEach(k => {
      const m = /^map\/[a-z0-9_]+\/([a-z0-9_]+)\/add\/([a-z0-9]+)$/.exec(k); if (!m || !G.maps[m[1]]) return;
      const a = D[k].split('|'), st = G.libStyle(a[0]); if (!st) return;
      G.npcs.push({ tx: +a[1], ty: +a[2], dir: a[3], style: st, mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false, id: 'add_' + m[2], map: m[1], hidden: false, talk: undefined });
    });
  };
})();
