/* data.js - Wimpy Kid Chapter 1: looks, maps, doors, people, journal and goal text.
   All wording is original. Greg is borrowed; his words here are ours. */
(function () {
  'use strict';
  const G = window.G;
  G.talk = {};                                   // people, filled in by story_cast.js
  G.OBJECTS = {};                                // things to look at, 'map:x,y' -> async function (story_cast.js)

  G.STYLES = {
    greg:    { id: 'greg', kid: true, hair: 7, cloth: 0, legs: 12, hairStyle: 'short' },
    mom:     { id: 'mom', skirt: true, hair: 10, cloth: 14, hairStyle: 'bun' },
    rodrick: { id: 'rodrick', hair: 3, cloth: 3, legs: 12, hairStyle: 'long' },
    manny:   { id: 'manny', small: true, hair: 15, cloth: 4, hairStyle: 'short' },
    rowley:  { id: 'rowley', kid: true, hair: 15, cloth: 11, legs: 12, hairStyle: 'short' },
    fregley: { id: 'fregley', kid: true, hair: 7, cloth: 8, legs: 15, hairStyle: 'short' },
    bryce:   { id: 'bryce', kid: true, hair: 10, cloth: 9, legs: 12, hairStyle: 'short' },
    chirag:  { id: 'chirag', kid: true, hair: 3, skin: 15, cloth: 12, legs: 3, hairStyle: 'short' },
    norton:  { id: 'norton', skirt: true, hair: 1, cloth: 13, hairStyle: 'bun' },
    gomez:   { id: 'gomez', skirt: true, apron: true, hair: 0, cloth: 0, hairStyle: 'bun' }
  };

  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (m, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; };
  const put = (m, x, y, ch) => { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; };

  function buildStreet() {
    const W = 36, H = 10, m = grid(W, H, '.');
    fill(m, 0, 0, W, 1, 't'); fill(m, 0, H - 1, W, 1, 't'); fill(m, 0, 0, 1, H, 't'); fill(m, W - 1, 0, 1, H, 't');
    const house = (x, w, doorX) => { fill(m, x, 1, w, 1, 'H'); fill(m, x, 2, w, 1, 'h'); fill(m, x, 3, w, 1, 'g'); put(m, doorX, 3, 'd'); };
    house(3, 8, 7); house(14, 8, 18);
    fill(m, 26, 1, 8, 2, 'B'); put(m, 28, 2, 'S'); put(m, 31, 2, 'S'); fill(m, 26, 3, 8, 1, 'B'); put(m, 30, 3, 's');
    fill(m, 1, 4, W - 2, 1, '-'); fill(m, 1, 5, W - 2, 3, '=');
    put(m, 12, 4, 'i'); put(m, 24, 8, 't'); put(m, 5, 8, 't'); put(m, 15, 8, 't'); put(m, 33, 8, 't');
    return { id: 'street', w: W, h: H, t: m, name: 'THE NEIGHBORHOOD', music: 'town' };
  }
  const rows = (id, name, r, music) => ({ id, w: r[0].length, h: r.length, t: r.map(s => s.split('')), name, music });
  function buildSchool() {
    const W = 20, H = 12, m = grid(W, H, '_');
    fill(m, 0, 0, W, 1, '#'); fill(m, 0, H - 1, W, 1, '#'); fill(m, 0, 0, 1, H, '#'); fill(m, W - 1, 0, 1, H, '#');
    fill(m, 1, 1, 8, 1, 'l'); fill(m, 11, 1, 8, 1, 'c');
    put(m, 9, 11, 'e'); put(m, 10, 11, 'e');
    put(m, 13, 6, 'u'); put(m, 14, 6, 'U');          // cool table
    put(m, 3, 8, 'u'); put(m, 4, 8, 'U');            // the table by the trash cans
    put(m, 9, 6, 'u'); put(m, 10, 6, 'U');           // Rowley's table
    return { id: 'school', w: W, h: H, t: m, name: 'WESTERN MIDDLE', music: 'school' };
  }
  G.buildMaps = function () {
    return {
      house: rows('house', 'HEFFLEY HOUSE', ['###M##########', '#bb_DD#kkoRR_#', '#bb___#____T_#', '#_____#____T_#', '#____________#', '#_____#______#', '#_____#______#', '#____________#', '######ee######'], 'house'),
      street: buildStreet(),
      school: buildSchool()
    };
  };

  G.WARPS = {
    house: [{ x: 6, y: 8, to: 'street', tx: 7, ty: 4, dir: 'down', sfx: 'door', requires: f => f.mom, deny: () => 'Mom is calling me. I should see what she wants first.' },
            { x: 7, y: 8, to: 'street', tx: 7, ty: 4, dir: 'down', sfx: 'door', requires: f => f.mom, deny: () => 'Mom is calling me. I should see what she wants first.' }],
    street: [{ x: 7, y: 3, to: 'house', tx: 6, ty: 7, dir: 'up', sfx: 'door' },
             { x: 30, y: 3, to: 'school', tx: 9, ty: 10, dir: 'up', sfx: 'door', requires: f => f.rowley, deny: () => 'Rowley is waiting by his gate. I might as well deal with him first.' }],
    school: [{ x: 9, y: 11, to: 'street', tx: 30, ty: 4, dir: 'down', sfx: 'door' }, { x: 10, y: 11, to: 'street', tx: 30, ty: 4, dir: 'down', sfx: 'door' }]
  };

  const go = k => () => G.talk[k]();
  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). Lockers, counters and wall hangings stay tiles. */
  G.FURNITURE = [
    { map: 'house', tiles: 'bb/bb', floor: '_' },
    { map: 'house', tiles: 'T/T', floor: '_' },
    { map: 'house', tiles: 'DD', floor: '_' },
    { map: 'house', tiles: 'kk', floor: '_' },
    { map: 'school', tiles: 'uU', floor: '_' }
  ];
  G.NPC_DEFS = [
    { id: 'mom',     map: 'house',  x: 9,  y: 3, dir: 'right', style: 'mom',     talk: go('mom') },
    { id: 'rodrick', map: 'house',  x: 3,  y: 6, dir: 'up',    style: 'rodrick', talk: go('rodrick') },
    { id: 'manny',   map: 'house',  x: 8,  y: 5, dir: 'left',  style: 'manny',   talk: go('manny') },
    { id: 'rowley',  map: 'street', x: 18, y: 4, dir: 'left',  style: 'rowley',  talk: go('rowley') },
    { id: 'fregley', map: 'street', x: 23, y: 4, dir: 'left',  style: 'fregley', talk: go('fregley') },
    { id: 'norton',  map: 'school', x: 5,  y: 3, dir: 'down',  style: 'norton',  talk: go('norton') },
    { id: 'gomez',   map: 'school', x: 14, y: 2, dir: 'down',  style: 'gomez',   talk: go('gomez') },
    { id: 'bryce',   map: 'school', x: 13, y: 5, dir: 'down',  style: 'bryce',   talk: go('bryce') },
    { id: 'chirag',  map: 'school', x: 3,  y: 7, dir: 'down',  style: 'chirag',  talk: go('chirag') },
    { id: 'rowleyS', map: 'school', x: 9,  y: 5, dir: 'down',  style: 'rowley',  talk: go('rowleyS'), hidden: true }
  ];

  G.JOURNAL = [
    { id: 'journal', title: 'The Journal', text: 'Mom handed me a book with a blank cover and told me to write down my feelings. This is a JOURNAL. It is not a diary. A diary has a lock and a name on it. This has neither.' },
    { id: 'rules', title: 'Middle School', text: 'Rule one: popularity decides everything. Rule two: nobody tells you the rules. Rule three: do not be the kid whose mom walks him to the door.' },
    { id: 'rodrick', title: 'Rodrick', text: 'My older brother. He knows the secrets of the school, and he will tell you one if you catch him at the right moment. He has his own band, and no one has told the band.' },
    { id: 'rowley', title: 'Rowley', text: 'My best friend, and also my biggest problem. He is friendly to everyone, which is a social risk. He still thinks cool means doing what you like.' },
    { id: 'gel', title: 'Hair', text: 'My hair is my best asset, according to nobody. A little gel can change the course of a school day.' },
    { id: 'tables', title: 'The Lunch Tables', text: 'There are three kinds of tables in a cafeteria. One for people who matter. One for people who are nice. One for people who do not mind being seen with their best friend. You get to pick one.' },
    { id: 'fregley', title: 'Fregley', text: 'A boy in my neighborhood who is completely unbothered by what anyone thinks. This is fascinating and terrible.' }
  ];

  G.goalText = function (f) {
    if (!f.mom) return 'Talk to Mom in the kitchen, then head out the front door.';
    if (!f.rowley) return 'Go outside. Rowley will be at his gate, down the sidewalk. Try to improve your popularity on the way.';
    if (!f.done) return 'Get to school (east end of the street) and pick a lunch table. POP ' + f.pop + '. You will need POP 4 to sit at the cool table.';
    return 'Chapter 1 complete! Thanks for playing.';
  };
  G.CH1_TEASER = 'Next, Chapter 2: The Cheese Touch.';
})();
