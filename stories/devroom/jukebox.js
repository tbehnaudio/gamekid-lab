/* jukebox.js - STORY (Dev Room). The jukebox by the back wall: pick a song and everyone in the room hears it.
   What is playing is one small record in the shared room (room.games.juke): { song: 'ants' | '' (off), by: 'TOM' }.
   Each browser plays the tune itself; only the choice is shared. Every tune here is written in code for this room.
   To add a song: add a score to SONGS below (same format as any story_music.js) and it shows up in the list. */
(function () {
  'use strict';
  const G = window.G;
  const C = G.C;
  const ID = 'juke', AT = { x: 12, y: 2 }, HOUSE = 'club';     // HOUSE is the room's own tune, played when the jukebox is off

  /* ---- the songs: [id, name on the list, score] ---- */
  const SONGS = [
    ['ants', 'ANT MARCH', { tonic: 0, bpm: 120, beats: 4, style: 'twobeat', lead: 'flute', harmony: [4, 8], vol: 0.8,
      chords: ['C', 'C', 'F', 'G7', 'C', 'Am', 'F', 'G7'],
      mel: ['E5:1 G5:1 E5:1 C5:1', 'D5:1 E5:1 C5:2', 'A4:1 C5:1 F5:1 A5:1', 'G5:2 D5:2',
            'E5:1 G5:1 C6:1 G5:1', 'A5:1 E5:1 C5:2', 'F5:1 A5:1 G5:1 F5:1', 'D5:2 G4:2'] }],
    ['tide', 'LOW TIDE', { tonic: 5, bpm: 66, beats: 4, style: 'sparse', lead: 'soft', harmony: null, vol: 0.9,
      chords: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'A7', 'Dm'],
      mel: ['D5:2 F5:2', 'D5:3 r:1', 'C5:2 A4:2', 'G4:3 r:1', 'F4:2 A4:2', 'Bb4:2 D5:2', 'C#5:2 E5:2', 'D5:4'] }],
    ['sunday', 'SUNDAY BEST', { tonic: 7, bpm: 112, beats: 3, style: 'waltz', lead: 'flute', harmony: [4, 8], vol: 0.8,
      chords: ['G', 'D7', 'G', 'C', 'G', 'Em', 'D7', 'G'],
      mel: ['B4:1 D5:1 G5:1', 'F#5:2 A4:1', 'B4:1 D5:1 B4:1', 'E5:2 C5:1', 'D5:1 B4:1 G4:1', 'E4:1 G4:1 B4:1', 'A4:1 C5:1 F#4:1', 'G4:3'] }],
    ['night', 'NIGHT SHIFT', { tonic: 0, bpm: 132, beats: 4, style: 'gallop', lead: 'reed', harmony: null, vol: 0.7,
      chords: ['Am', 'Am', 'F', 'G', 'Am', 'Dm', 'E7', 'Am'],
      mel: ['A4:1 C5:1 E5:2', 'A5:1 G5:1 E5:2', 'F5:1 A5:1 C6:2', 'B5:1 G5:1 D5:2', 'E5:1 A5:1 E5:1 C5:1', 'D5:1 F5:1 A5:2', 'G#5:1 B5:1 E5:2', 'A5:4'] }],
    ['porch', 'PORCH LIGHT', { tonic: 10, bpm: 92, beats: 4, style: 'parlor', lead: 'flute', harmony: [0, 4], vol: 0.8,
      chords: ['Bb', 'Gm', 'Eb', 'F7', 'Bb', 'Dm', 'Eb', 'Bb'],
      mel: ['D5:2 F5:1 D5:1', 'Bb4:2 D5:2', 'G5:2 Eb5:1 G5:1', 'F5:3 r:1', 'D5:1 F5:1 Bb5:2', 'A5:2 F5:2', 'G5:1 F5:1 Eb5:1 C5:1', 'Bb4:4'] }]
  ];
  const tracks = {}; SONGS.forEach(s => { tracks['juke_' + s[0]] = s[2]; });
  G.audio.addTracks(tracks);
  const nameOf = id => (SONGS.find(s => s[0] === id) || [])[1] || '';

  /* ---- the machine: its tile, where it stands, and what happens at it ---- */
  const { IN, RB, BT, SK, AM, CR, PE, MT, RO, WN } = C;
  G.addTiles({ J: p => {
    if (!G.bare) { p.rect(0, 0, 16, 16, PE); [0, 8].forEach(y => p.rect(0, y, 16, 1, AM)); }          // floor behind it (left out when it stands as an object)
    p.disc(8, 6, 6, IN); p.rect(2, 6, 13, 10, IN);                                    // outline: round top, square body
    p.disc(8, 6, 5, RB); p.rect(3, 6, 11, 9, RB);
    p.rect(5, 3, 7, 4, IN); p.rect(6, 4, 5, 2, BT);                                   // the little window with the record
    p.rect(3, 7, 1, 7, SK); p.rect(13, 7, 1, 7, SK);                                  // light tubes down the sides
    p.rect(5, 9, 7, 5, IN); [6, 8, 10].forEach(x => p.rect(x, 10, 1, 3, AM));         // speaker
    p.rect(2, 15, 3, 1, WN); p.rect(12, 15, 3, 1, WN);
  } });
  G.SOLID.add('J');
  const baseMaps = G.buildMaps;
  G.STYLES.juke = { id: 'juke', template: 'tilepic', tiles: 'J' };

  const room = () => G.dev.room;
  const now = () => { const g = room() && room().games[ID]; return g && typeof g.song === 'string' && (g.song === '' || nameOf(g.song)) ? g : null; };

  async function jukebox() {
    const cur = now(), on = cur && cur.song;
    await G.say(on ? 'The jukebox. ' + nameOf(cur.song) + ' is on' + (cur.by ? ', picked by ' + cur.by : '') + '.' : 'The jukebox. It is quiet. Everyone hears what you pick.');
    const items = SONGS.map(s => (on === s[0] ? '> ' : '  ') + s[1]);
    items.push(on ? '  TURN IT OFF' : '  LEAVE IT OFF');
    const start = on ? SONGS.findIndex(s => s[0] === on) : 0;
    const i = await G.ask(items, { x: 30, y: 30, w: 110, rows: items.length, idx: Math.max(0, start) });
    if (i < 0 || i == null) return;
    const song = i < SONGS.length ? SONGS[i][0] : '';
    if (song === (on || '')) return;
    await room().putGame(ID, { song, by: G.dev.name }).catch(() => G.toast('COULD NOT REACH THE ROOM'));
  }
  G.NPC_DEFS.push({ id: 'jukebox', map: 'club', x: AT.x, y: AT.y, dir: 'down', style: 'juke', talk: jukebox });

  /* ---- follow the room: play what the room says is on, and light the machine up while it plays.
     Drawn first, so the Connect Four board, the piano and people are painted over it, never under it. ---- */
  let playing = null, seen = false;
  G.jukebox = { songs: SONGS.map(s => s[0]), get playing() { return playing; } };
  G.overlays.unshift(function drawJukebox() {
    if (G.state.scene !== 'world' || !G.dev || !G.dev.room || !G.cam || G.mapId !== 'club') return;
    const g = now(), want = g && g.song ? g.song : '';
    if (want !== (playing || '')) {
      playing = want || null;
      G.audio.music(playing ? 'juke_' + playing : HOUSE);
      if (seen || playing) G.toast(playing ? (g.by && g.by !== G.dev.name ? g.by + ' PUT ON ' : 'NOW PLAYING: ') + nameOf(playing) : 'JUKEBOX OFF');
    }
    seen = true;
    if (!playing) return;
    const jb = G.npcs && G.npcs.find(e => e.id === 'jukebox'); if (!jb || jb.hidden) return;
    const sx = jb.tx * 16 - G.cam.x, sy = jb.ty * 16 - G.cam.y;
    if (sx < -16 || sx > 160 || sy < -24 || sy > 144) return;
    const t = G.tick >> 3, glow = [MT, BT, RO, SK];
    for (let k = 0; k < 7; k++) { G.rect(sx + 3, sy + 7 + k, 1, 1, glow[(t + k) & 3]); G.rect(sx + 13, sy + 7 + k, 1, 1, glow[(t + k + 2) & 3]); }
    G.rect(sx + 6, sy + 4, 5, 2, (t & 1) ? CR : BT);                                  // the record catches the light
    const up = (G.tick >> 1) % 28, nx = sx + 13 + ((up >> 2) & 1), ny = sy - 2 - (up >> 1);   // a note drifts up and away
    if (up < 24) { G.rect(nx + 2, ny, 1, 5, CR); G.rect(nx, ny + 3, 3, 2, CR); G.rect(nx + 2, ny, 2, 1, CR); }
  });
})();
