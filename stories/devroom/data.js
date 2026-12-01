/* data.js - STORY (Dev Room). The clubhouse map and what you can do at each station. */
(function () {
  'use strict';
  const G = window.G;
  const say = (t, o) => G.say(t, o);
  const C = G.C;

  G.overlays = G.overlays || [];
  G.SOLID = new Set('#VKEPNDSYOTMWZzBb'.split(''));
  G.ENCOUNTER = new Set();
  const W = 22, H = 14;
  function buildClub() {
    const m = Array.from({ length: H }, () => Array(W).fill('f'));
    const fill = (x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = ch; };
    fill(0, 0, W, 1, '#'); fill(0, 1, W, 1, '#'); fill(0, H - 1, W, 1, '#'); fill(0, 0, 1, H, '#'); fill(W - 1, 0, 1, H, '#');
    [5, 15].forEach(x => { m[1][x] = 'V'; });
    [2, 8, 13, 19].forEach(x => { m[1][x] = 'K'; });
    m[1][11] = 'B'; m[1][12] = 'b';                    // the whiteboard (Menu Editor), a wall piece two tiles wide
    m[1][10] = 'N';                                    // notice board: who is working where
    fill(7, 5, 8, 4, 'r');                             // the rug
    // furniture (easel, desks, piano, map table, tables, sofas, plants, jukebox) stands on the map as OBJECTS, listed in G.NPC_DEFS below
    m[1][7] = 'M';                                     // the mirror: build a look
    m[H - 1][10] = 'O';
    return { id: 'club', w: W, h: H, t: m, name: 'THE CLUBHOUSE', music: 'club' };
  }
  G.buildMaps = function () { return { club: buildClub() }; };
  G.WARPS = { club: [] };
  G.NPC_DEFS = [];
  G.JOURNAL = []; G.goalText = () => 'Say hi in the log. Claim a station when you work.';
  G.OBJECTS = {};
  G.START = { x: 10, y: 11, dir: 'up' };

  /* ---- stations ---- */
  const STATIONS = {
    sprites: { name: 'THE EASEL', job: 'drawing sprites', obj: 'easel' },
    piano:   { name: 'THE PIANO', job: 'music',         obj: 'piano' },
    stories: { name: 'STORY DESK', job: 'editing stories', obj: 'storydesk' },
    maps:    { name: 'MAP TABLE', job: 'editing maps', obj: 'maptable' },
    menus:   { name: 'WHITEBOARD', job: 'editing menus', tile: [11, 1] }
    // a station belongs to its object (G.NPC_DEFS below), not to a spot (the whiteboard is the exception: a wall tile, `tile: [x, y]`): move it on the Map Table and the station goes with it
  };
  G.STATIONS = STATIONS;
  const room = () => G.dev.room;

  /* "I'm working here" is a polite sign, not a lock. The hint says who has it; you can still go ahead. */
  async function station(id, use) {
    const st = STATIONS[id], who = room().claimOf(id), me = G.dev.name;
    const items = [];
    if (who && who !== me) items.push('USE ANYWAY'); else items.push('USE IT');
    items.push(who === me ? 'LEAVE IT' : who ? 'TAKE IT OVER' : 'WORK HERE');
    items.push('BACK');
    if (who && who !== me) await say(who + ' is working here (' + st.job + '). It is only a sign; you can still go ahead.');
    else await say(st.name + (who === me ? '. You hold this one.' : '. Nobody has it.'));
    const i = await G.ask(items, { ui: 'dr2' });
    if (i === 0) await use();
    else if (i === 1) {
      if (who === me) { await room().release(id).catch(() => {}); G.toast('LEFT ' + st.name); }
      else { await room().claim(id).catch(() => {}); G.toast('YOU HOLD ' + st.name); }
    }
  }
  /* wall-mounted things stay tiles; what each does is listed by tile character (src/engine_world.js, G.TILE_OBJECTS) */
  G.TILE_OBJECTS = G.TILE_OBJECTS || {};
  G.TILE_OBJECTS.B = G.TILE_OBJECTS.b = () => station('menus', () => G.menuEditor.run());   // the whiteboard: a wall piece, so it is a tile like the notice board
  G.TILE_OBJECTS.M = lookMaker;                                // the mirror is personal, so no "working here" sign
  /* the furniture: designs (looks drawn from the tile art, story_art.js, template 'tilepic') and the objects that stand in the clubhouse */
  Object.assign(G.STYLES, {
    easel:    { id: 'easel',    template: 'tilepic', tiles: 'E' },
    storydesk:{ id: 'storydesk',template: 'tilepic', tiles: 'W' },
    maptable: { id: 'maptable', template: 'tilepic', tiles: 'Zz' },
    piano:    { id: 'piano',    template: 'tilepic', tiles: 'PP' },
    logdesk:  { id: 'logdesk',  template: 'tilepic', tiles: 'D' },
    c4table:  { id: 'c4table',  template: 'tilepic', tiles: 'T' },
    sofa:     { id: 'sofa',     template: 'tilepic', tiles: 'SS' },
    plant:    { id: 'plant',    template: 'tilepic', tiles: 'Y' }
  });
  const furniture = (id, style, x, y, talk) => G.NPC_DEFS.push({ id, map: 'club', x, y, dir: 'down', style, talk });
  furniture('easel', 'easel', 3, 3, () => station('sprites', () => G.editor.run()));
  furniture('storydesk', 'storydesk', 3, 6, () => station('stories', () => G.storyEditor.run()));
  furniture('maptable', 'maptable', 17, 6, () => station('maps', () => G.mapTable.run()));
  furniture('piano', 'piano', 17, 3, () => station('piano', playPiano));
  furniture('sofa1', 'sofa', 2, 9, () => say('A sofa. Somebody has left a dent in it.'));
  furniture('sofa2', 'sofa', 18, 9, () => say('A sofa. Somebody has left a dent in it.'));
  [[1, 12], [20, 12], [20, 2]].forEach(([x, y], i) => furniture('plant' + (i + 1), 'plant', x, y));
  /* belt and braces: even if a phone is still holding an older copy of the engine file, a spot's action is looked up by the tile that is there now */
  G.OBJECTS = new Proxy(G.OBJECTS, { get(t, k) {
    if (k in t || typeof k !== 'string') return t[k];
    const m = /^(\w+):(\d+),(\d+)$/.exec(k), mp = m && G.maps && G.maps[m[1]], row = mp && mp.t[+m[3]];
    return row ? G.TILE_OBJECTS[row[+m[2]]] : undefined;
  } });

  /* ---- the mirror (on the north wall): change how you look; everyone sees it at once ---- */
  const nameOf = c => (G.LOOK_COLORS.find(q => q[1] === c) || ['?'])[0];
  /* LEFT and RIGHT flip a line back and forward ({A} goes forward too). The box under the list shows you from
     the front, the side and the back while you choose, so you see each change before you keep it. */
  const step = (list, cur, dir) => list[(list.indexOf(cur) + (dir || 1) + list.length) % list.length];
  async function lookMaker() {
    const look = JSON.parse(JSON.stringify(G.dev.look));
    const cols = G.LOOK_COLORS.map(q => q[1]), HATS = [null, 'crown', 'cone', 'party'], DONE = 8;
    const lines = () => ['HAIR: ' + nameOf(look.hair), 'HAIR STYLE: ' + look.hairStyle.toUpperCase(), 'CLOTHES: ' + nameOf(look.cloth), 'TRIM: ' + nameOf(look.trim),
      'HAT: ' + (look.hat ? look.hat.kind.toUpperCase() : 'NONE'), 'HAT TINT: ' + (look.hat ? nameOf(look.hat.color) : '-'),
      'BEARD: ' + (look.beard ? 'YES' : 'NO'), 'LONG ROBE: ' + (look.skirt ? 'YES' : 'NO'), 'DONE'];
    function change(i, dir) {
      if (i === 0) look.hair = step(cols, look.hair, dir);
      else if (i === 1) look.hairStyle = step(G.LOOK_HAIRSTYLES, look.hairStyle, dir);
      else if (i === 2) look.cloth = step(cols, look.cloth, dir);
      else if (i === 3) look.trim = step(cols, look.trim, dir);
      else if (i === 4) { const k = step(HATS, look.hat ? look.hat.kind : null, dir); look.hat = k ? { kind: k, color: look.hat ? look.hat.color : C.BT } : null; }
      else if (i === 5) { if (look.hat) look.hat.color = step(cols, look.hat.color, dir); }
      else if (i === 6) look.beard = !look.beard;
      else if (i === 7) look.skirt = !look.skirt;
      else return;
      G.dev.setLook(look);                                  // you, and everyone in the room, see the change at once
    }
    function preview(i, box) {                              // under the list: front, side and back, twice the size
      const x = box.x, y = box.y + box.rows * 10 + 10, st = G.styleFromLook(look), f = ((G.tick >> 4) & 1) ? 1 : 2;
      G.rect(x, y, 106, 36, C.IN); G.rect(x + 1, y + 1, 104, 34, C.CR);
      const was = G.ctx.imageSmoothingEnabled; G.ctx.imageSmoothingEnabled = false;
      ['down', 'right', 'up'].forEach((d, k) => G.ctx.drawImage(G.sprite(st, d, k === 0 ? 0 : f), x + 3 + k * 34, y + 2, 32, 32));
      G.ctx.imageSmoothingEnabled = was;
    }
    let idx = 0;
    while (true) {
      idx = await G.ask(lines(), { ui: 'dr3', rows: 9, idx, cancel: false, preview, side: (i, dir) => { change(i, dir); return lines(); } });
      if (idx === DONE) break;
      change(idx, 1);
    }
    G.dev.setLook(look); G.toast('LOOK SAVED');
  }

  /* ---- the piano: A plays a key, left/right move, B leaves. What you played is posted if you like ---- */
  const KEYS = [['C', 262], ['D', 294], ['E', 330], ['F', 349], ['G', 392], ['A', 440], ['B', 494], ['C', 523]];
  let pianoOn = null;
  async function playPiano() {
    const st = pianoOn = { idx: 0, played: [] };
    G.input.clear();
    while (true) {
      await G.frame();
      const b = G.input.pop();
      if (b === 'left') { st.idx = (st.idx + 7) % 8; G.audio.sfx('move'); }
      else if (b === 'right') { st.idx = (st.idx + 1) % 8; G.audio.sfx('move'); }
      else if (b === 'a') { G.audio.tone(KEYS[st.idx][1], 0.7, 'flute'); st.played.push(KEYS[st.idx][0]); if (st.played.length > 16) st.played.shift(); }
      else if (b === 'up') { st.played.length = 0; }
      else if (b === 'b') break;
    }
    const tune = st.played.join(' ');
    pianoOn = null;
    if (tune.length > 4) {
      const i = await G.ask(['POST TUNE TO LOG', 'KEEP IT PRIVATE'], { ui: 'dr4' });
      if (i === 0) { room().say('played: ' + tune); G.toast('POSTED'); }
    }
  }
  G.overlays.push(function drawPiano() {
    const st = pianoOn; if (!st || G.state.scene !== 'world') return;
    G.rect(0, 84, 160, 60, C.IN); G.rect(2, 86, 156, 56, C.WN);
    G.textCenter('PIANO  {A}=PLAY  UP=CLEAR  {B}=LEAVE', 90, C.CR, 1);
    for (let i = 0; i < 8; i++) { G.rect(10 + i * 18, 100, 17, 36, i === st.idx ? C.BT : C.CR); G.text(KEYS[i][0], 15 + i * 18, 126, C.IN); }
    G.text(st.played.slice(-12).join(' '), 10, 138, C.LV);
  });

  /* ---- notice board and log desk ---- */
  G.TILE_OBJECTS.N = async () => {
    const R = room(), lines = ['IN THE ROOM NOW:'];
    const names = R.onlineNames(); lines.push(names.length ? names.join(', ') : 'nobody else');
    lines.push('', 'WORKING AT:');
    Object.keys(STATIONS).forEach(id => { const w = R.claimOf(id); lines.push(STATIONS[id].name + ': ' + (w || 'free')); });
    lines.push('', 'Stations are polite signs. Stand at one, press {A}, pick WORK HERE.');
    await G.panel('NOTICE BOARD', lines.join('\n'));
  };
  furniture('logdesk', 'logdesk', 10, 9, async () => {
    const R = room(), last = R.chat.slice(-14).map(m => m.n + ': ' + m.m);
    G.dev.focusChat();
    await G.panel('THE LOG', last.length ? last.join('\n') : 'Nothing written yet. Type in the box under the screen and press ENTER.');
  });
  G.TILE_OBJECTS.O = () => say('The door out. Nothing out there yet.');
  G.TILE_OBJECTS.V = () => say('Rain, or just somebody else\'s weather.');
  G.TILE_OBJECTS.K = () => say('Books about games. Half of them are blank so far.');
})();
