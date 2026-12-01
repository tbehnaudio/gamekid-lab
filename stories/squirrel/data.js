/* data.js - Squirrel Noir, Chapter 0: maps, doors, people, journal and goal text. All wording is original. */
(function () {
  'use strict';
  const G = window.G;
  const F = () => G.S.flags;
  G.talk = {};
  G.OBJECTS = {};

  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (m, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; };
  const put = (m, x, y, ch) => { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; };

  function buildStreet() {
    const W = 38, H = 8, m = grid(W, H, 'a');
    [[1, 0], [2, 0], [8, 1], [12, 0], [13, 0], [20, 1], [25, 0], [26, 0], [27, 1], [33, 0], [34, 1], [36, 0]].forEach(([x, y]) => put(m, x, y, 'L'));
    fill(m, 0, 2, W, 1, 'S'); fill(m, 0, 3, W, 2, 'B'); fill(m, 0, 5, W, 1, 'E');
    fill(m, 1, 2, 3, 1, 'a'); put(m, 2, 2, 'o');                             // the way up to the office
    fill(m, 6, 2, 5, 1, 'S'); put(m, 8, 2, 'd');                            // the Hollow Log
    fill(m, 12, 2, 4, 1, 'a'); fill(m, 17, 2, 5, 1, 's'); put(m, 19, 2, 'd');   // Filbert's pawn shop
    fill(m, 22, 2, 5, 1, 'a'); fill(m, 28, 2, 5, 1, 'S'); put(m, 30, 2, 'd');   // the Starlight Theater
    fill(m, 33, 2, 5, 1, 'a');
    put(m, 14, 3, 'P'); put(m, 25, 3, 'P'); put(m, 34, 4, 'x'); put(m, 12, 4, 'x');
    return { id: 'street', w: W, h: H, t: m, name: 'MAIN STREET', music: 'street' };
  }
  G.buildMaps = function () {
    const office = ['##W####W##', '#F_____C_#', '#_DD_____#', '#________#', '#________#', '#________#', '####ee####'];
    return { office: { id: 'office', w: 10, h: 7, t: office.map(r => r.split('')), name: 'BURROW INVESTIGATIONS', music: 'office' }, street: buildStreet() };
  };
  G.WARPS = {
    office: [{ x: 4, y: 6, to: 'street', tx: 2, ty: 3, dir: 'down', sfx: 'door' }, { x: 5, y: 6, to: 'street', tx: 2, ty: 3, dir: 'down', sfx: 'door' }],
    street: [{ x: 2, y: 2, to: 'office', tx: 4, ty: 5, dir: 'up', sfx: 'door', requires: f => f.note, deny: () => 'I have a note to read first.' }]
  };
  const go = k => () => G.talk[k]();
  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). Street fronts and the window stay tiles. */
  G.FURNITURE = [
    { map: 'office', tiles: 'DD', floor: '_' },
    { map: 'office', tiles: 'F', floor: '_' },
    { map: 'office', tiles: 'C', floor: '_' }
  ];
  G.NPC_DEFS = [
    { id: 'chestnut', map: 'street', x: 8,  y: 3, dir: 'up',   style: 'chestnut', talk: go('chestnut') },
    { id: 'filbert',  map: 'street', x: 19, y: 3, dir: 'up',   style: 'filbert',  talk: go('filbert') },
    { id: 'violet',   map: 'street', x: 30, y: 3, dir: 'up',   style: 'violet',   talk: go('violet') },
    { id: 'hickory',  map: 'street', x: 24, y: 4, dir: 'left', style: 'hickory',  talk: go('hickory') }
  ];

  /* each squirrel: what they like, what they hate, what they say when you get it right (true) or wrong (lie) */
  G.SQUIRRELS = {
    chestnut: { name: 'OLD CHESTNUT', role: 'bartender, Hollow Log', likes: 'STRAIGHT', hates: 'SWEET',
      greet: 'Pull up a stool. Do not waste my time or my glasses.',
      truth: 'Cornelius went out the back at nine, carrying a hat box. Not a suitcase. A hat box, and heavier than any hat.',
      lie: 'Never heard of him. I pour drinks and forget faces on purpose.' },
    filbert: { name: 'FILBERT', role: 'pawnbroker', likes: 'SWEET', hates: 'TOUGH',
      greet: 'A visitor! Everyone is welcome, especially visitors with kind words.',
      truth: 'A lady squirrel in a green scarf sold me a ring last week. It said C.P. forever. She cried the whole sale.',
      lie: 'I fence acorns and I fence them honestly. No rings. No scarves. No questions.' },
    violet: { name: 'VIOLET HAZEL', role: 'torch singer', likes: 'TOUGH', hates: 'STRAIGHT',
      greet: 'You are the detective. They said you were hard. I would like you to be hard.',
      truth: 'My husband owed money to someone with blue feathers. I should not have said that.',
      lie: 'Cornelius was a saint. No debts, no enemies. That is what makes this so terrible.' },
    hickory: { name: 'DET. HICKORY', role: 'Oakridge police', likes: 'SWEET', hates: 'STRAIGHT',
      greet: 'Burrow. I would say it is a pleasure, but you would know I was lying.',
      truth: 'This is bigger than a missing husband. There is a chipmunk in the cold room at the morgue. Wrong species, wrong tree.',
      lie: 'Go home, Sadie. Nothing happens on this branch except weather.' }
  };

  const clueCount = () => Object.values(F().clue).filter(v => v === 'true').length;
  G.clueCount = clueCount;
  const tag = k => F().clue[k] === 'true' ? 'TRUE' : F().clue[k] === 'lie' ? 'A LIE?' : '?';
  const trait = id => (G.SQUIRRELS[id] && F().learned[id]) ? ' Likes ' + G.SQUIRRELS[id].likes + ' talk. Hates ' + G.SQUIRRELS[id].hates + ' talk. Affinity ' + F().aff[id] + '.' : '';
  const entry = (id, title, textFn) => ({ id, title, get text() { return textFn() + trait(id); } });
  G.JOURNAL = [
    entry('note', 'The Note', () => 'Unsigned, typed on pawn-shop paper: "Cornelius Pine is not missing. Ask on Main." The rain started when I picked it up.'),
    entry('rules', 'The Method', () => 'They never tell a detective the truth up front. Three ways in: SWEET, TOUGH, STRAIGHT. Everybody has one they like and one they hate. Pick right and they talk. Pick wrong and they lie, and keep the grudge.'),
    entry('chestnut', 'Old Chestnut', () => 'Bartender, Hollow Log. Clue: ' + tag('chestnut') + '. ' + (F().clue.chestnut === 'true' ? G.SQUIRRELS.chestnut.truth : F().clue.chestnut === 'lie' ? 'Claimed: "' + G.SQUIRRELS.chestnut.lie + '" He did not like that approach.' : 'Not yet asked.')),
    entry('filbert', 'Filbert', () => 'Pawnbroker. Clue: ' + tag('filbert') + '. ' + (F().clue.filbert === 'true' ? G.SQUIRRELS.filbert.truth : F().clue.filbert === 'lie' ? 'Claimed: "' + G.SQUIRRELS.filbert.lie + '"' : 'Not yet asked.')),
    entry('violet', 'Violet Hazel', () => 'Torch singer. Clue: ' + tag('violet') + '. ' + (F().clue.violet === 'true' ? G.SQUIRRELS.violet.truth : F().clue.violet === 'lie' ? 'Claimed: "' + G.SQUIRRELS.violet.lie + '"' : 'Not yet asked.')),
    entry('hickory', 'Det. Hickory', () => 'Oakridge police. Clue: ' + tag('hickory') + '. ' + (F().clue.hickory === 'true' ? G.SQUIRRELS.hickory.truth : F().clue.hickory === 'lie' ? 'Claimed: "' + G.SQUIRRELS.hickory.lie + '"' : 'Not yet asked.'))
  ];

  G.goalText = function (f) {
    if (!f.note) return 'Read the note on your desk.';
    if (f.done) return 'Chapter 0 complete. The rain has not let up.';
    const seen = Object.keys(f.clue).filter(k => f.clue[k]).length;
    if (seen < 3) return 'Walk down Main Street in the rain and ask about Cornelius Pine. Try SWEET, TOUGH or STRAIGHT. Squirrels asked: ' + seen + '/4.';
    return 'You have heard enough for one night. Head back to the office, door at the west end of the branch.';
  };
  G.CH0_TEASER = 'Next, Chapter 1: The Widow Who Wasn\'t.';
})();
