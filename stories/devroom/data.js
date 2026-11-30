/* data.js - STORY (Dev Room). The clubhouse map and what you can do at each station. */
(function () {
  'use strict';
  const G = window.G;
  const say = (t, o) => G.say(t, o);
  const C = G.C;

  G.overlays = G.overlays || [];
  G.SOLID = new Set('#VKEPNDSYOT'.split(''));
  G.ENCOUNTER = new Set();
  const W = 22, H = 14;
  function buildClub() {
    const m = Array.from({ length: H }, () => Array(W).fill('f'));
    const fill = (x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m[j][i] = ch; };
    fill(0, 0, W, 1, '#'); fill(0, 1, W, 1, '#'); fill(0, H - 1, W, 1, '#'); fill(0, 0, 1, H, '#'); fill(W - 1, 0, 1, H, '#');
    [5, 15].forEach(x => { m[1][x] = 'V'; });
    [2, 8, 13, 19].forEach(x => { m[1][x] = 'K'; });
    m[1][10] = 'N';                                    // notice board: who is working where
    fill(7, 5, 8, 4, 'r');                             // the rug
    m[3][3] = 'E';                                     // the easel: build a look
    m[3][17] = 'P'; m[3][18] = 'P';                    // the piano
    m[6][10] = 'T';                                    // the Connect Four table
    m[9][10] = 'D';                                    // the log desk: the chat
    m[9][2] = 'S'; m[9][3] = 'S'; m[9][18] = 'S'; m[9][19] = 'S';
    m[12][1] = 'Y'; m[12][20] = 'Y'; m[2][20] = 'Y';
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
    sprites: { name: 'THE EASEL', job: 'drawing looks', at: [[3, 3]] },
    piano:   { name: 'THE PIANO', job: 'music',         at: [[17, 3], [18, 3]] }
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
    const i = await G.ask(items, { x: 60, y: 60, w: 80 });
    if (i === 0) await use();
    else if (i === 1) {
      if (who === me) { await room().release(id).catch(() => {}); G.toast('LEFT ' + st.name); }
      else { await room().claim(id).catch(() => {}); G.toast('YOU HOLD ' + st.name); }
    }
  }
  STATIONS.sprites.at.forEach(([x, y]) => { G.OBJECTS['club:' + x + ',' + y] = () => station('sprites', lookMaker); });
  STATIONS.piano.at.forEach(([x, y]) => { G.OBJECTS['club:' + x + ',' + y] = () => station('piano', playPiano); });

  /* ---- the easel: change how you look; everyone sees it at once ---- */
  const nameOf = c => (G.LOOK_COLORS.find(q => q[1] === c) || ['?'])[0];
  const step = (list, cur) => list[(list.indexOf(cur) + 1) % list.length];
  async function lookMaker() {
    const look = JSON.parse(JSON.stringify(G.dev.look));
    const cols = G.LOOK_COLORS.map(q => q[1]);
    let idx = 0;
    while (true) {
      const items = ['HAIR: ' + nameOf(look.hair), 'HAIR STYLE: ' + look.hairStyle.toUpperCase(), 'CLOTHES: ' + nameOf(look.cloth), 'TRIM: ' + nameOf(look.trim),
        'HAT: ' + (look.hat ? look.hat.kind.toUpperCase() : 'NONE'), 'BEARD: ' + (look.beard ? 'YES' : 'NO'), 'LONG ROBE: ' + (look.skirt ? 'YES' : 'NO'), 'DONE'];
      idx = await G.ask(items, { x: 4, y: 4, w: 100, rows: 8, idx, cancel: false });
      if (idx === 7) break;
      if (idx === 0) look.hair = step(cols, look.hair);
      else if (idx === 1) look.hairStyle = step(G.LOOK_HAIRSTYLES, look.hairStyle);
      else if (idx === 2) look.cloth = step(cols, look.cloth);
      else if (idx === 3) look.trim = step(cols, look.trim);
      else if (idx === 4) {
        const kinds = [null, 'crown', 'cone', 'party'], cur = look.hat ? look.hat.kind : null, k = step(kinds, cur);
        look.hat = k ? { kind: k, color: look.hat ? look.hat.color : C.BT } : null;
        if (look.hat && cur === k) look.hat.color = step(cols, look.hat.color);
      }
      else if (idx === 5) look.beard = !look.beard;
      else if (idx === 6) look.skirt = !look.skirt;
      G.dev.setLook(look);                                  // you see the change at once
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
      const i = await G.ask(['POST TUNE TO LOG', 'KEEP IT PRIVATE'], { x: 40, y: 60, w: 100 });
      if (i === 0) { room().say('played: ' + tune); G.toast('POSTED'); }
    }
  }
  G.overlays.push(function drawPiano() {
    const st = pianoOn; if (!st || G.state.scene !== 'world') return;
    G.rect(0, 84, 160, 60, C.IN); G.rect(2, 86, 156, 56, C.WN);
    G.textCenter('PIANO   A=PLAY  UP=CLEAR  B=LEAVE', 90, C.CR, 1);
    for (let i = 0; i < 8; i++) { G.rect(10 + i * 18, 100, 17, 36, i === st.idx ? C.BT : C.CR); G.text(KEYS[i][0], 15 + i * 18, 126, C.IN); }
    G.text(st.played.slice(-12).join(' '), 10, 138, C.LV);
  });

  /* ---- notice board and log desk ---- */
  G.OBJECTS['club:10,1'] = async () => {
    const R = room(), lines = ['IN THE ROOM NOW:'];
    const names = R.onlineNames(); lines.push(names.length ? names.join(', ') : 'nobody else');
    lines.push('', 'WORKING AT:');
    Object.keys(STATIONS).forEach(id => { const w = R.claimOf(id); lines.push(STATIONS[id].name + ': ' + (w || 'free')); });
    lines.push('', 'Stations are polite signs. Stand at one, press A, pick WORK HERE.');
    await G.panel('NOTICE BOARD', lines.join('\n'));
  };
  G.OBJECTS['club:10,9'] = async () => {
    const R = room(), last = R.chat.slice(-14).map(m => m.n + ': ' + m.m);
    G.dev.focusChat();
    await G.panel('THE LOG', last.length ? last.join('\n') : 'Nothing written yet. Type in the box under the screen and press ENTER.');
  };
  [[2, 9], [3, 9], [18, 9], [19, 9]].forEach(([x, y]) => { G.OBJECTS['club:' + x + ',' + y] = () => say('A sofa. Somebody has left a dent in it.'); });
  G.OBJECTS['club:10,13'] = () => say('The door out. Nothing out there yet.');
  [[5, 1], [15, 1]].forEach(([x, y]) => { G.OBJECTS['club:' + x + ',' + y] = () => say('Rain, or just somebody else\'s weather.'); });
  [2, 8, 13, 19].forEach(x => { G.OBJECTS['club:' + x + ',1'] = () => say('Books about games. Half of them are blank so far.'); });
})();
