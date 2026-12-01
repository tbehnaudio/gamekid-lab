/* ui_layout.js - ENGINE. Where every box the game draws sits and how it looks: the dialogue box, the pause menu and the other lists,
   the battle panels, the full text screens, the toast and the item bar. ONE table (below, G.UI.DEFS) holds each box's built-in place;
   the engine's drawing code (engine_draw.js, engine_ui.js, engine_menu.js) asks G.UI.get(id) instead of using numbers of its own.

   THE MENU EDITOR (the whiteboard station in the Dev Room, stories/devroom/menued.js) changes them without touching code. A change is a
   record in the shared store, like a drawing:
       story/<story id>/ui/<box id> = 'x,y,w,h' or 'x,y,w,h,fill,edge'      (fill and edge are palette numbers 0-15, or '-' to keep the built-in one)
       story/<story id>/ui/menurows = 'bag,!save,sound:SFX'                  (the pause menu's rows: order, a ! hides one, id:WORDS renames one)
   <story id> is the story's own id, or  all  for a default every story uses unless it has its own. Lookup order: the story's record, then
   all, then the built-in place here. Clearing a record puts that box back. Saved by the room, made permanent by tools/pull_sprites.js.

   BOX IDS (letters and digits, at most 12): dialog dname hud toast | pause journal bag askleave | benemy bplayer bmenu bchoices bmsg | panel
   A story's own lists may join them: pass { ui: 'myid' } to G.ask and add G.UI.def('myid', {...}) in the story. */
(function () {
  'use strict';
  const G = window.G;
  const DEFS = {}, ORDER = [];
  const UI = G.UI = { DEFS, ORDER, SHARED: 'all', FIELDS: ['x', 'y', 'w', 'h', 'fill', 'edge'] };

  /* def(id, { label, group, x, y, w, h, move, style }): a box's built-in place. move: only x and y mean anything (w and h are for the sketch).
     style: true when fill and edge apply. rel: { to, dx, dy }: follows another box until it has a place of its own. */
  UI.def = (id, o) => { if (!DEFS[id]) ORDER.push(id); DEFS[id] = Object.assign({ id, label: id.toUpperCase(), group: 'OTHER', x: 0, y: 0, w: 160, h: 48, move: false, style: true }, o); };
  UI.groups = () => ORDER.reduce((a, id) => { const g = DEFS[id].group; if (a.indexOf(g) < 0) a.push(g); return a; }, []);

  const num = v => (v == null || v === '-' || v === '' ? null : +v);
  UI.parse = v => { if (!v || typeof v !== 'string') return null; const p = v.split(','); if (p.length < 4) return null; const r = {}; UI.FIELDS.forEach((k, i) => { r[k] = num(p[i]); }); return r; };
  UI.format = r => { const last = r.edge != null ? 6 : r.fill != null ? 5 : 4; return UI.FIELDS.slice(0, last).map(k => (r[k] == null ? '-' : Math.round(r[k]))).join(','); };
  UI.recordKey = (sid, id) => 'story/' + sid + '/ui/' + id;
  UI.read = (sid, id) => UI.parse(G.DRAWN && G.DRAWN[UI.recordKey(sid, id)]);
  const sidNow = () => (G.storyId ? G.storyId() : '');

  /* a box as it is for story `sid` (default: the story being played): the built-in place, then all's record, then the story's.
     ov: just the fields somebody set (a list that was never resized keeps its natural height). */
  UI.get = (id, sid) => {
    const d = DEFS[id]; if (!d) return null;
    const o = Object.assign({}, d), ov = {}; sid = sid == null ? sidNow() : sid;
    if (d.rel && DEFS[d.rel.to]) { const b = UI.get(d.rel.to, sid); o.x = b.x + d.rel.dx; o.y = b.y + d.rel.dy; }
    [UI.read(UI.SHARED, id), sid && sid !== UI.SHARED ? UI.read(sid, id) : null].forEach(r => { if (r) UI.FIELDS.forEach(k => { if (r[k] != null) { o[k] = r[k]; ov[k] = r[k]; } }); });
    o.ov = ov; o.fill = o.fill == null ? 0 : o.fill; o.edge = o.edge == null ? 3 : o.edge;
    return o;
  };
  /* the text colour that reads on a fill: ink on the light fills, cream on the dark ones */
  const DARK = { 2: 1, 3: 1, 9: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1 };
  UI.ink = fill => (DARK[fill] ? G.C.CR : G.C.IN);
  /* the dialogue grid that fits the dialogue box now: letters across, lines a page (24 and 3 for the built-in box) */
  UI.dialogGrid = () => { const r = UI.get('dialog'); return { cols: Math.max(6, Math.floor((r.w - 16) / 6)), rows: Math.max(1, Math.floor((r.h - 18) / 10)) }; };
  UI.panelGrid = () => { const r = UI.get('panel'); return { cols: Math.max(6, Math.floor((r.w - 16) / 6)), rows: Math.max(1, Math.floor((r.h - 26) / 10)) }; };

  /* ---- the built-in places (the numbers the engine used to carry itself) ---- */
  const WORLD = 'WORLD', PAUSE = 'PAUSE MENU', BATTLE = 'BATTLE', TEXT = 'TEXT SCREEN';
  UI.def('dialog',   { label: 'DIALOGUE BOX', group: WORLD, x: 0, y: 96, w: 160, h: 48 });
  UI.def('dname',    { label: 'NAME TAG', group: WORLD, move: true, rel: { to: 'dialog', dx: 6, dy: -8 }, w: 44, h: 10 });
  UI.def('hud',      { label: 'ITEM BAR', group: WORLD, x: 2, y: 2, w: 40, h: 12, move: true, style: false });
  UI.def('toast',    { label: 'TOAST', group: WORLD, x: 40, y: 3, w: 80, h: 14, move: true });
  UI.def('pause',    { label: 'PAUSE LIST', group: PAUSE, x: 92, y: 4, w: 64, h: 78 });
  UI.def('journal',  { label: 'JOURNAL LIST', group: PAUSE, x: 16, y: 6, w: 128, h: 68 });
  UI.def('bag',      { label: 'BAG LIST', group: PAUSE, x: 70, y: 30, w: 86, h: 58 });
  UI.def('askleave', { label: 'LEAVE ASK', group: PAUSE, x: 60, y: 60, w: 84, h: 28 });
  UI.def('benemy',   { label: 'ENEMY PANEL', group: BATTLE, x: 2, y: 2, w: 80, h: 28 });
  UI.def('bplayer',  { label: 'PLAYER PANEL', group: BATTLE, x: 82, y: 60, w: 76, h: 34 });
  UI.def('bmenu',    { label: 'BATTLE HINT', group: BATTLE, x: 0, y: 96, w: 84, h: 48 });
  UI.def('bchoices', { label: 'BATTLE MOVES', group: BATTLE, x: 84, y: 96, w: 76, h: 48 });
  UI.def('bmsg',     { label: 'BATTLE TEXT', group: BATTLE, x: 0, y: 96, w: 160, h: 48 });
  UI.def('panel',    { label: 'TEXT PAGE', group: TEXT, x: 0, y: 0, w: 160, h: 144 });
})();
