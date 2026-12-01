/* data.js - Chili Cook-Off: looks, maps, doors, people, journal and goal text.
   All wording is original. Mother Agnes is an invented nun. */
(function () {
  'use strict';
  const G = window.G;
  const F = () => G.S.flags;
  G.talk = {};                                             // filled in by story_cast.js
  G.OBJECTS = {};                                          // 'map:x,y' -> async function (see story_items.js)

  /* ---------------- looks ---------------- */
  G.STYLES = {
    agnes:   { id: 'agnes', hair: 0, cloth: 3, legs: 3, skin: 8, hairStyle: 'short' },      // habit + wimple: story_wardrobe.js paints the rest
    pruitt:  { id: 'pruitt', hair: 1, cloth: 7, legs: 15, vest: 9 },
    earl:    { id: 'earl', hair: 15, cloth: 9, legs: 12, vest: 3, hairStyle: 'short' },
    bern:    { id: 'bern', skirt: true, hair: 0, cloth: 0, apron: true, hairStyle: 'short' },
    mayor:   { id: 'mayor', hair: 3, cloth: 12, legs: 3, vest: 10 },
    father:  { id: 'father', hair: 1, cloth: 3, legs: 3, skin: 8 },
    kline:   { id: 'kline', skirt: true, hair: 2, cloth: 13, hairStyle: 'bun' },
    dolores: { id: 'dolores', skirt: true, apron: true, hair: 4, cloth: 0, hairStyle: 'bun' },
    frances: { id: 'frances', skirt: true, hair: 3, cloth: 3, hairStyle: 'bun' },
    voss:    { id: 'voss', skirt: true, hair: 10, cloth: 4, hairStyle: 'long' },
    tommy:   { id: 'tommy', small: true, hair: 15, cloth: 11, hairStyle: 'short' }
  };

  /* ---------------- maps ---------------- */
  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (m, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; };
  const put = (m, x, y, ch) => { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; };
  const rows = (id, name, r) => ({ id, w: r[0].length, h: r.length, t: r.map(s => s.split('')), name, music: 'hall' });

  function buildHall() {
    const W = 20, H = 14, m = grid(W, H, '_');
    fill(m, 0, 0, W, 1, '#'); fill(m, 0, H - 1, W, 1, '#'); fill(m, 0, 0, 1, H, '#'); fill(m, W - 1, 0, 1, H, '#');
    for (let x = 1; x < W - 1; x++) if (x % 3 === 1) put(m, x, 0, 'W');
    fill(m, 8, 0, 4, 1, 'n');
    fill(m, 6, 1, 8, 2, 'S'); put(m, 9, 2, 'L');                              // stage and lectern
    put(m, 1, 1, 'k'); put(m, 2, 1, 'K');                                      // the piano, in the corner
    fill(m, 6, 6, 8, 1, 'u'); fill(m, 7, 5, 6, 1, 'J');                        // judges' table and the rug they stand on
    [[2, 3], [8, 9], [14, 16]].forEach(([a, b], i) => { fill(m, a, 9, b === 16 ? 3 : 3, 1, 'T'); put(m, a + 1, 9, String(i + 1)); });
    put(m, 6, 12, 'F'); put(m, 7, 12, 'F'); put(m, 12, 12, 'F'); put(m, 13, 12, 'F');
    put(m, 0, 6, 'd'); put(m, 5, 13, 'd'); put(m, 19, 5, 'd'); put(m, 16, 0, 'd');
    return { id: 'hall', w: W, h: H, t: m, name: 'ST. BRIGID HALL', music: 'hall' };
  }
  G.buildMaps = function () {
    return {
      hall: buildHall(),
      cloak: rows('cloak', 'CLOAKROOM', ['#########', '#yy_mmww#', '#_______#', '#yy_____#', '#_______#', '#_______#', '####d####']),
      janitor: rows('janitor', 'JANITOR CLOSET', ['#######', '#sBsBs#', '#_____#', '#_____#', '###d###']),
      kitchen: rows('kitchen', 'KITCHEN', ['#########', '#ooTTTRR#', '#_______#', '#_______d', '#_______#', '#_______#', '#########']),
      sacristy: rows('sacristy', 'SACRISTY', ['#######', '#cchs_#', '#_____#', '#_____#', '#_____#', '###d###'])
    };
  };

  G.WARPS = {
    hall: [
      { x: 0, y: 6, to: 'cloak', tx: 4, ty: 5, dir: 'up', sfx: 'door' },
      { x: 5, y: 13, to: 'janitor', tx: 3, ty: 3, dir: 'up', sfx: 'door' },
      { x: 19, y: 5, to: 'kitchen', tx: 7, ty: 3, dir: 'left', sfx: 'door' },
      { x: 16, y: 0, to: 'sacristy', tx: 3, ty: 4, dir: 'up', sfx: 'door' }
    ],
    cloak: [{ x: 4, y: 6, to: 'hall', tx: 1, ty: 6, dir: 'right', sfx: 'door' }],
    janitor: [{ x: 3, y: 4, to: 'hall', tx: 5, ty: 12, dir: 'up', sfx: 'door' }],
    kitchen: [{ x: 8, y: 3, to: 'hall', tx: 18, ty: 5, dir: 'left', sfx: 'door' }],
    sacristy: [{ x: 3, y: 5, to: 'hall', tx: 16, ty: 1, dir: 'down', sfx: 'door' }]
  };

  /* ---------------- people ---------------- */
  const T = G.talk, go = k => () => T[k]();
  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). Wall-hung things stay tiles. */
  G.FURNITURE = [
    { map: 'hall', tiles: 'FF', floor: '_' },
    { map: 'hall', tiles: 'JJJJJJ', floor: '_' },
    { map: 'hall', tiles: 'kK', floor: '_' },
    { map: 'hall', tiles: 'T', floor: '_' },
    { map: 'hall', tiles: '1', floor: '_' },
    { map: 'hall', tiles: '2', floor: '_' },
    { map: 'hall', tiles: '3', floor: '_' },
    { map: 'kitchen', tiles: 'oo', floor: '_' },
    { map: 'kitchen', tiles: 'TTT', floor: '_' },
    { map: 'kitchen', tiles: 'RR', floor: '_' },
    { map: 'sacristy', tiles: 'cc', floor: '_' },
    { map: 'sacristy', tiles: 'h', floor: '_' },
    { map: 'sacristy', tiles: 's', floor: '_' },
    { map: 'cloak', tiles: 'ww', floor: '_' },
    { map: 'cloak', tiles: 'y', floor: '_' },
    { map: 'janitor', tiles: 's', floor: '_' },
    { map: 'janitor', tiles: 'B', floor: '_' }
  ];
  G.NPC_DEFS = [
    { id: 'pruitt',  map: 'hall', x: 9,  y: 3,  dir: 'down',  style: 'pruitt',  talk: go('pruitt') },
    { id: 'earl',    map: 'hall', x: 3,  y: 10, dir: 'up',    style: 'earl',    talk: go('earl') },
    { id: 'bern',    map: 'hall', x: 9,  y: 10, dir: 'up',    style: 'bern',    talk: go('bern') },
    { id: 'mayor',   map: 'hall', x: 7,  y: 6,  dir: 'down',  style: 'mayor',   talk: go('mayor') },
    { id: 'father',  map: 'hall', x: 9,  y: 6,  dir: 'down',  style: 'father',  talk: go('father') },
    { id: 'kline',   map: 'hall', x: 11, y: 6,  dir: 'down',  style: 'kline',   talk: go('kline') },
    { id: 'dolores', map: 'hall', x: 18, y: 5,  dir: 'left',  style: 'dolores', talk: go('dolores') },
    { id: 'frances', map: 'hall', x: 13, y: 8,  dir: 'left',  style: 'frances', talk: go('frances') },
    { id: 'voss',    map: 'hall', x: 16, y: 6,  dir: 'left',  style: 'voss',    talk: go('voss') },
    { id: 'tommy',   map: 'hall', x: 5,  y: 7,  dir: 'right', style: 'tommy',   talk: go('tommy') }
  ];

  /* ---------------- journal and goal ---------------- */
  G.JOURNAL = [
    { id: 'mission', title: 'The Roof',
      text: 'The convent roof leaks over the chapel. The winner of the St. Brigid Chili Cook-Off takes home the roof fund. Sister Bernadette\'s white-bean chili is the best in the parish, and the Lord surely wants her to win. The Lord can use a little help.' },
    { id: 'pruitt', title: 'Mr. Pruitt',
      text: 'Hollis Pruitt runs the cook-off. He loves rules and his cousin Earl. If the judges tie, Pruitt breaks the tie, and he will pick Earl.' },
    { id: 'judges', title: 'The Judges',
      text: 'Mayor DeLuca and Father Mulroney both plan to vote for Earl\'s Inferno. Mrs. Kline, a stern food critic, prefers Sister Bernadette. Whoever collects the most votes wins.' },
    { id: 'earl', title: 'Big Earl',
      text: 'Earl guards his red pot like a dragon. He does not trust a nun with news. An official-looking visitor might send him packing.' },
    { id: 'masks', title: 'The Wardrobe',
      text: 'The mirror in the cloakroom opens a wardrobe of masks. A mask changes who people think you are, and what they let you do.' },
    { id: 'frances', title: 'Sister Frances',
      text: 'The hall monitor. She recognizes Agnes at a glance. She will overlook one small sin, and not a second. A mask keeps her from seeing you.' },
    { id: 'piano', title: 'The Piano',
      text: 'The old piano in the corner can rewrite the music playing in the hall. COMMIT your changes and the whole hall plays your song.' },
    { id: 'poison', title: 'A Pinch of Mischief',
      text: 'Bottles lie about in the closets. Judges go back for seconds of the chili they love best, so whatever goes in a pot lands on the judges who love it. Sister Bernadette will not allow anything in her own pot.' }
  ];

  G.goalText = function (f) {
    if (!f.pruitt) return 'Find Mr. Pruitt, the organizer, at the lectern on the stage.';
    if (f.done) return 'The cook-off is over. Thank you for playing! Start a new game to try another route.';
    return 'Make Sister Bernadette\'s white-bean chili win the roof fund. Become a judge, nudge a vote, or tilt the tasting. When you are ready, tell Mr. Pruitt to begin the judging.';
  };
})();
