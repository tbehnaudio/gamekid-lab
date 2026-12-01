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
   A story's own lists (ch1, wi3, dr5 ...) are registered at the bottom with MENU(): pass { ui: 'id' } to G.ask. A NEW list = one MENU line here and the id in the call;
   its x, y and w live here, not in the call. */
(function () {
  'use strict';
  const G = window.G;
  const DEFS = {}, ORDER = [];
  const UI = G.UI = { DEFS, ORDER, SHARED: 'all', FIELDS: ['x', 'y', 'w', 'h', 'fill', 'edge'] };

  /* def(id, { label, group, x, y, w, h, move, style }): a box's built-in place. move: only x and y mean anything (w and h are for the sketch).
     style: true when fill and edge apply. rel: { to, dx, dy }: follows another box until it has a place of its own. */
  UI.def = (id, o) => { if (!DEFS[id]) ORDER.push(id); DEFS[id] = Object.assign({ id, label: id.toUpperCase(), group: 'OTHER', x: 0, y: 0, w: 160, h: 48, move: false, style: true }, o); };
  UI.groups = () => ORDER.reduce((a, id) => { const g = DEFS[id].group; if (a.indexOf(g) < 0) a.push(g); return a; }, []);

  /* which group of story lists belongs to which story (the Menu Editor shows a story its own lists and the engine's boxes, never another story's) */
  UI.STORY_GROUP = { chili: 'CHILI MENUS', dawntreader: 'DAWN MENUS', devroom: 'DEV ROOM MENUS', mockingbird: 'MOCKING MENUS', noah: 'NOAH MENUS', squirrel: 'SQUIRREL MENUS', survivor: 'SURVIVOR MENUS', wimpy: 'WIMPY MENUS' };
  UI.groupsFor = sid => UI.groups().filter(g => !/ MENUS$/.test(g) || g === UI.STORY_GROUP[sid]);
  UI.boxesFor = sid => ORDER.filter(id => UI.groupsFor(sid).indexOf(DEFS[id].group) >= 0);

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

  /* ---- the boxes a story's own lists use. G.ask(items, { ui: id }) takes its place, width and colours from here (one place, so the Menu Editor sees every story's lists). ---- */
  const MENU = (id, group, label, x, y, w, h, sample) => UI.def(id, { label, group, x, y, w, h, sample });
  MENU('title', 'TITLE SCREEN', 'TITLE MENU', 44, 96, 72, 38, ['CONTINUE', 'NEW GAME']);
  MENU('ch1', 'CHILI MENUS', 'ASK TO JUDGE', 70, 4, 86, 38, ['ASK TO JUDGE', 'START JUDGING', 'LEAVE']);
  MENU('ch2', 'CHILI MENUS', 'CAST CHOICES', 60, 4, 96, 38, ['LOOK', 'ADD SOMETHING', 'LEAVE']);
  MENU('ch3', 'CHILI MENUS', 'BEGIN THE TAS', 56, 4, 100, 28, ['BEGIN THE TASTING', 'NOT YET']);
  MENU('ch4', 'CHILI MENUS', 'SAY PRUITT WA', 56, 4, 100, 38, ['SAY PRUITT WANTS HIM', 'PRAISE HIS CHILI', 'LEAVE']);
  MENU('ch5', 'CHILI MENUS', 'RETURN HIS PI', 70, 4, 86, 28, ['RETURN HIS PIN', 'LEAVE']);
  MENU('ch6', 'CHILI MENUS', 'OFFER THE WIN', 70, 4, 86, 28, ['OFFER THE WINE', 'LEAVE']);
  MENU('ch7', 'CHILI MENUS', 'LOOK', 84, 4, 72, 38, ['LOOK', 'ADD SOMETHING', 'LEAVE']);
  MENU('ch8', 'CHILI MENUS', 'POISON LIST', 60, 4, 96, 38, ['SALT', 'PEPPER', 'NEVERMIND']);
  MENU('ch9', 'CHILI MENUS', 'CHILI VOTE', 20, 40, 136, 38, ["EARL'S INFERNO", "BERNADETTE'S BEANS", "MARGE'S MYSTERY"]);
  MENU('ch10', 'CHILI MENUS', 'PIANO MENU', 70, 36, 86, 68, ['LISTEN', 'TEMPO 96', 'FEEL STRAIGHT', 'COMMIT', 'UNDO ALL', 'LEAVE']);
  MENU('ch11', 'CHILI MENUS', 'PIANO COMMIT', 70, 36, 86, 38, ['COMMIT', 'DISCARD', 'KEEP EDITING']);
  MENU('ch12', 'CHILI MENUS', 'CHORD LIST', 100, 30, 56, 78, ['C', 'F', 'G', 'AM', 'DM', 'EM', 'BACK']);
  MENU('ch13', 'CHILI MENUS', 'WARDROBE', 62, 4, 96, 38, ['HAT', 'SHIRT', 'BOOTS', 'DONE']);
  MENU('dt1', 'DAWN MENUS', 'TAKE THE HELM', 70, 70, 86, 28, ['TAKE THE HELM', 'NOT YET']);
  MENU('dt2', 'DAWN MENUS', 'ISLAND ASK', 54, 62, 100, 38, ['STOP THIS', 'IT IS ONLY GOLD', 'WHOSE ISLAND?']);
  MENU('dt3', 'DAWN MENUS', 'CUT AT THE CO', 54, 64, 96, 28, ['CUT AT THE COILS', 'ROW HARD AWAY']);
  MENU('dt4', 'DAWN MENUS', 'LAND', 84, 60, 72, 28, ['LAND', 'SAIL ON']);
  MENU('dr1', 'DEV ROOM MENUS', 'CONNECT 4', 60, 54, 84, 38, ['PLAY', 'RESET', 'LEAVE']);
  MENU('dr2', 'DEV ROOM MENUS', 'STATION ASK', 60, 60, 80, 38, ['USE IT', 'BACK']);
  MENU('dr3', 'DEV ROOM MENUS', 'TUNE LIST', 2, 2, 118, 98, ['TEMPO', 'FEEL', 'KEY', 'BACK']);
  MENU('dr4', 'DEV ROOM MENUS', 'POST TUNE TO ', 40, 60, 100, 28, ['POST TUNE TO LOG', 'KEEP IT PRIVATE']);
  MENU('dr5', 'DEV ROOM MENUS', 'JUKEBOX', 30, 30, 110, 38, ['TRACK ONE', 'TRACK TWO', 'TRACK THREE', 'STOP']);
  MENU('dr6', 'DEV ROOM MENUS', 'READ THE LOG', 40, 50, 100, 38, ['READ THE LOG', 'WRITE', 'BACK']);
  MENU('mb1', 'MOCKING MENUS', 'STAND WITH JE', 84, 60, 74, 28, ['STAND WITH JEM', 'NOT YET']);
  MENU('mb2', 'MOCKING MENUS', 'PUT HAT ON', 84, 40, 72, 28, ['PUT HAT ON', 'LEAVE IT']);
  MENU('mb3', 'MOCKING MENUS', 'HAT OFF', 84, 40, 72, 28, ['HAT OFF', 'KEEP IT ON']);
  MENU('mb4', 'MOCKING MENUS', 'RUMOR LIST', 2, 52, 156, 38, ['WHAT SHE SAID', 'WHAT HE SAID', 'BACK']);
  MENU('mb5', 'MOCKING MENUS', 'WARDROBE', 62, 4, 96, 38, ['HAT', 'SHIRT', 'BOOTS', 'DONE']);
  MENU('mb6', 'MOCKING MENUS', 'WARDROBE PART', 62, 4, 96, 48, ['HAT', 'SHIRT', 'BOOTS', 'DONE']);
  MENU('no1', 'NOAH MENUS', 'PLAY AS HER', 84, 4, 72, 28, ['PLAY AS HER', 'STAY AS NOAH']);
  MENU('no2', 'NOAH MENUS', 'PLAY AS NOAH', 84, 4, 72, 28, ['PLAY AS NOAH', 'STAY AS HER']);
  MENU('no3', 'NOAH MENUS', 'THE DOOR GOES', 40, 4, 116, 28, ['THE DOOR GOES HERE', 'NOT HERE']);
  MENU('sq1', 'SQUIRREL MENUS', 'SWEET', 84, 4, 72, 48, ['SWEET', 'TOUGH', 'STRAIGHT', 'LEAVE']);
  MENU('su1', 'SURVIVOR MENUS', 'PICK IT UP', 50, 50, 90, 38, ['PICK IT UP', 'LOOK INSIDE', 'LEAVE IT']);
  MENU('su2', 'SURVIVOR MENUS', 'LOOK INSIDE', 50, 50, 90, 38, ['LOOK INSIDE', 'SET IT DOWN', 'BACK']);
  MENU('su3', 'SURVIVOR MENUS', 'MAT ASK', 40, 50, 112, 38, ['LAY IT HERE', 'WHAT IS IT FOR?', 'BACK']);
  MENU('wi1', 'WIMPY MENUS', 'ASK FOR ADVIC', 60, 4, 96, 38, ['ASK FOR ADVICE', 'ASK ABOUT HIS BAND', 'LEAVE']);
  MENU('wi2', 'WIMPY MENUS', 'PLAY WITH HIM', 60, 4, 96, 28, ['PLAY WITH HIM', 'SHOO HIM AWAY']);
  MENU('wi3', 'WIMPY MENUS', 'WALK WITH HIM', 60, 4, 96, 28, ['WALK WITH HIM', 'RUN AHEAD']);
  MENU('wi4', 'WIMPY MENUS', 'SAY HI', 60, 4, 96, 28, ['SAY HI', 'DODGE HIM']);
  MENU('wi5', 'WIMPY MENUS', 'SIT HERE', 70, 40, 86, 28, ['SIT HERE', 'NOT YET']);
})();
