/* data.js - STORY (Noah's Ark), Chapter 1 "Favor" (Genesis 6:5-13): map, people, dialogue, journal, goals.
   All wording is ours. It represents the text; it does not quote it. Verse references are given so
   every beat can be checked against its source.

   Many lines carry a `ref`: the scripture the line grew out of, shown small in the corner of the speech box.
   Best is Noah's own story (Genesis 5 to 9). Next best is another place in the Bible where the same thing
   happens (a stolen flock, a field seized, a house kept quiet). A good line with no scripture behind it
   has no ref, and that is fine. The full list, with what each verse says, is in RESEARCH.md. */
(function () {
  'use strict';
  const G = window.G;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;

  /* ---------------- character looks (long robes for everyone) ---------------- */
  const C = G.C;
  /* long robes, drawn with the engine's detailed painter (src/gfx.js) */
  const robed = (id, o) => Object.assign({ id, skirt: true }, o);                 // the women: a full robe with a waist
  const robe = (id, o) => Object.assign({ id, robe: true }, o);                    // the men: a straight, angular robe with a belt
  G.STYLES = {
    noah:    robe('noah',    { cloth: C.SA, trim: C.AM, hair: C.LV, beard: true }),
    wife:    robed('wife',    { cloth: C.RO, trim: C.RB, hair: C.WN, scarf: C.CR }),
    shem:    robe('shem',    { cloth: C.EM, trim: C.BT, hair: C.IN, beard: true }),
    ham:     robe('ham',     { cloth: C.AM, trim: C.WN, hair: C.WN, beard: true }),
    japheth: robe('japheth', { cloth: C.TL, trim: C.CR, hair: C.IN }),
    shemw:   robed('shemw',   { cloth: C.RB, trim: C.BT, hair: C.IN, scarf: C.BT }),
    hamw:    robed('hamw',    { cloth: C.AY, trim: C.LV, hair: C.WN, scarf: C.LV }),
    japhw:   robed('japhw',   { cloth: C.PW, trim: C.CR, hair: C.IN, scarf: C.SK }),
    ewe:     G.animalStyle('sheep')
  };
  const NAME = { W: 'WIFE', S: 'SHEM', H: 'HAM', J: 'JAPHETH', SW: 'SHEM\'S WIFE', HW: 'HAM\'S WIFE', JW: 'JAPHETH\'S WIFE', N: 'NOAH', G: 'THE LORD' };

  /* ---------------- tile properties ---------------- */
  G.SOLID = new Set('#tTDWfASwL12H'.split(''));
  G.ENCOUNTER = new Set();                       // no wild encounters in this chapter

  /* ---------------- the homestead ---------------- */
  function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  function fill(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  function put(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
  function tentAt(m, x, y) { fill(m, x, y, 3, 2, 'T'); put(m, x + 1, y + 1, 'D'); }

  G.GATE = { x: 20, y: 10 };
  /* things Noah can find and keep. Each quietly points ahead to the rest of the story.
     Each is an item lying on the ground: you see it, walk up to it and pick it up with {A} (Tom). x, y is only where it lies at
     the start. It has its own map character, so the furniture lift (G.FURNITURE, below) makes it an object and the Map Table can
     move it; picking up goes by which thing you are facing, never by where it was first put. */
  G.KEEPSAKES = [
    { id: 'leaf',    tile: '{', x: 15, y: 5,  name: 'OLIVE LEAF',    text: 'A green leaf from the old olive tree.', ref: 'GEN 8:11' },
    { id: 'feather', tile: '}', x: 11, y: 4,  name: 'DOVE FEATHER',  text: 'A dove\'s feather, soft and gray-white.', ref: 'GEN 8:8' },
    { id: 'stone',   tile: ')', x: 12, y: 14, name: 'RIVER STONE',   text: 'A stream stone, worn smooth by water.', ref: 'JOB 14:19' },
    { id: 'pitch',   tile: '<', x: 23, y: 14, name: 'LUMP OF PITCH', text: 'Black pitch. Sticky, and it keeps water out.', ref: 'GEN 6:14' }
  ];
  function buildHome() {
    const W = 26, H = 18, m = grid(W, H, '.');
    fill(m, 0, 0, W, 1, '#'); fill(m, 0, H - 1, W, 1, '#'); fill(m, 0, 0, 1, H, '#'); fill(m, W - 1, 0, 1, H, '#');
    fill(m, 5, 1, 11, 1, 'h'); fill(m, 4, 2, 13, 1, 'h'); fill(m, 5, 3, 11, 1, 'h');    // the hill
    put(m, 10, 1, 'A');                                                                 // the altar on top
    fill(m, 10, 2, 1, 12, 'p');                                                         // path down the hill
    fill(m, 5, 8, 14, 1, 'p'); fill(m, 5, 7, 1, 1, 'p');                                // cross path
    fill(m, 7, 13, 4, 1, 'p'); fill(m, 7, 14, 1, 1, 'p');
    tentAt(m, 3, 5);                                                                    // Noah's tent (door at 4,6)
    tentAt(m, 2, 11);                                                                   // the sons' tent (door at 3,12)
    fill(m, 18, 4, 6, 4, 'F');                                                          // the grain field
    put(m, 13, 10, 'W');                                                                // the well
    fill(m, 17, 10, 7, 1, 'f'); fill(m, 17, 13, 7, 1, 'f'); fill(m, 17, 10, 1, 4, 'f'); fill(m, 23, 10, 1, 4, 'f');
    put(m, G.GATE.x, G.GATE.y, '.');                                                    // the pen gate, north side (its rail is broken)
    G.KEEPSAKES.forEach(k => put(m, k.x, k.y, k.tile));                                    // small things to find and keep
    put(m, 18, 11, 'S'); put(m, 21, 11, 'S'); put(m, 22, 12, 'S');                      // the flock
    fill(m, 20, 1, 2, 2, 't'); put(m, 3, 9, 't'); put(m, 14, 5, 't');                   // olive trees
    put(m, 23, 2, 'L');                                                                 // cut wood
    fill(m, 1, 15, W - 2, 1, 'w'); put(m, 7, 15, 'B');                                  // the stream and its bridge
    fill(m, 1, 16, W - 2, 1, 'g');
    return { id: 'home', w: W, h: H, t: m, name: 'NOAH\'S LAND', music: 'home' };
  }
  G.buildMaps = function () { return { home: buildHome() }; };
  G.WARPS = { home: [] };

  /* ---------------- people ---------------- */
  /* Genesis names Noah and his three sons (6:10). The four women are in the story (6:18, 7:13) but
     are never named, so the game does not name them either. */
  async function wifeTalk() {
    const f = F();
    if (!f.wife) {
      await say('You were up before the sun again.', { name: NAME.W, ref: 'PS 5:3' });
      await say('The quiet is good for walking.', { name: NAME.N, ref: 'GEN 6:9' });
      await say('The jar is empty. Would you fill it?', { name: NAME.W });
      f.wife = true; G.unlock('family'); G.unlock('refs');
      await say('I took the jar to the well.');
    } else if (f.water === 0) {
      await say('The well is east of the path.', { name: NAME.W });
    } else if (f.water === 1) {
      await say('Thank you. Set it in the shade.', { name: NAME.W });
      f.water = 2;
      if (f.shem && f.ham && f.japheth) { await sonsDone(); return; }
      await say('Go see the boys. They listen to you.', { name: NAME.W, ref: 'PROV 1:8' });
      await say('Shem is in the field. Ham is at the pen. Japheth is by the trees.', { ref: 'GEN 6:10' });
      G.autosave();
    } else if (!f.done) {
      await say('Every evening, up that hill.', { name: NAME.W, ref: 'GEN 4:26' });
      await say('It is where I hear best.', { name: NAME.N, ref: 'PS 46:10' });
    } else {
      await say('You look shaken. Sit. Tell me.', { name: NAME.W, ref: 'DAN 10:8' });
    }
  }

  /* THE ORDER OF THE MORNING (Tom): the day is a story, so its tasks wait for their turn. First his wife, then the water, and
     only when she sends him does Noah go to his sons; the loose ewe and the broken gate are theirs to tell him about. Come
     at a task early and Noah notices it and wonders, but leaves it. Looking at things and finding keepsakes is free at any time. */
  const sent = f => f.water >= 2;                         // his wife has sent him to see the boys
  async function notYet(name, early, busy) {
    await say(F().wife ? busy : early, { name });
  }
  async function shemTalk() {
    const f = F();
    if (!sent(f)) {
      await notYet(NAME.S, 'Morning, Father. Mother was asking for you.', 'The water first, Father. Then I have news of the field.');
    } else if (!f.shem) {
      await say('The grain is ready. What is left of it.', { name: NAME.S });
      await say('Men stripped the far rows last night. No one stops them.', { name: NAME.S, ref: 'MIC 2:2' });
      await say('We cut what is ours. Nothing more.', { name: NAME.N, ref: 'PROV 16:8' });
      f.shem = true; G.unlock('world');
      await sonsDone();
    } else if (f.sheaf === 1) {
      await say('The first grain is yours to carry.', { name: NAME.S, ref: 'PROV 3:9' });
    } else {
      await say('I will finish before the heat.', { name: NAME.S, ref: 'PROV 10:5' });
    }
  }
  async function hamTalk() {
    const f = F();
    if (!sent(f)) {
      await notYet(NAME.H, 'Father. Mother wants you at the tent.', 'Take Mother her water. Then I must show you the pen.');
    } else if (!f.ham) {
      if (f.ewe === 2) await say('You already caught her! The gate rail broke last night.', { name: NAME.H });
      else {
        await say('All but one. The gate broke and the old ewe got out.', { name: NAME.H, ref: 'LUKE 15:4' });
        await say('Walk at her and she moves away. Steer her to the gate.', { name: NAME.H });
      }
      await say('In the valley she would be stolen by now.', { name: NAME.H, ref: 'JOB 24:2' });
      await say('Then we mend it. Japheth has rails cut.', { name: NAME.N });
      f.ham = true; G.unlock('world');
      await sonsDone();
    } else if (f.ewe < 2) {
      await say('She moves away from you. Come at her from the far side.', { name: NAME.H });
    } else if (f.gate < 3) {
      await say('She is in. Now three rails from Japheth.', { name: NAME.H });
    } else {
      await say('That will hold. Good work.', { name: NAME.H });
    }
  }
  async function japhethTalk() {
    const f = F();
    if (!sent(f)) {
      await notYet(NAME.J, 'Mother is looking for you, Father.', 'She is waiting on that jar, Father.');
    } else if (!f.japheth) {
      await say('Good straight wood today.', { name: NAME.J, ref: 'GEN 6:14' });
      await say('There was fighting on the road again.', { name: NAME.J, ref: 'GEN 6:11' });
      await say('There always is now. Stack it dry, son.', { name: NAME.N, ref: 'GEN 6:12' });
      f.japheth = true; G.unlock('world');
      await sonsDone();
    } else if (f.ham && f.gate + f.wood < 3) {
      await say('For the gate? Take three from the stack.', { name: NAME.J });
    } else {
      await say('I could build anything with this.', { name: NAME.J, ref: 'GEN 6:15' });
    }
  }
  /* when all three sons have been seen, Shem hands over the first grain of the harvest */
  async function sonsDone() {
    const f = F();
    if (!(f.shem && f.ham && f.japheth) || f.sheaf) return;
    if (f.water < 2 || f.ewe < 2 || f.gate < 3) return;
    f.sheaf = 1;
    await say('The day\'s work was done.');
    await say('Shem handed me the first grain of the harvest.', { ref: 'GEN 4:4' });
    await say('It goes to the altar on the hill.', { ref: 'GEN 8:20' });
    G.autosave();
  }

  async function shemwTalk() {
    await say('The water is sweet today. Some days it tastes of ash.', { name: NAME.SW, ref: 'EX 15:25' });
    await say('I will not walk to the valley alone.', { name: NAME.SW, ref: 'PS 55:9' });
    G.unlock('family');
  }
  async function hamwTalk() {
    await say('Ours is the only quiet fire for miles.', { name: NAME.HW, ref: 'PROV 17:1' });
    G.unlock('family');
  }
  async function japhwTalk() {
    await say('No one sings in the valley now. Here we still do.', { name: NAME.JW, ref: 'ISA 24:8' });
    G.unlock('family');
  }

  /* ---------------- the loose ewe: walk at her and she moves away; steer her home or corner her ---------------- */
  const DN = { '1,0': 'right', '-1,0': 'left', '0,1': 'down', '0,-1': 'up' };
  function freeFor(x, y) {
    const m = G.map, P = G.player;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h || G.SOLID.has(m.t[y][x])) return false;
    if (P.tx === x && P.ty === y) return false;
    return !G.npcs.some(n => n.map === G.mapId && !n.hidden && n.tx === x && n.ty === y);
  }
  async function eweHome(carried) {
    const f = F(), e = G.npc('ewe');
    while (e.moving) await G.frame();
    if (carried) { await G.fadeOut(); e.tx = G.GATE.x; e.ty = G.GATE.y + 1; e.dir = 'down'; await G.fadeIn(); }
    else { await G.walk(e, 'd'); e.dir = 'down'; }
    f.ewe = 2;
    await say(carried ? 'Cornered. I carried her home.' : 'She trotted in as if it were her idea.', carried ? { ref: 'LUKE 15:5' } : undefined);
    await say('A creature goes where it is led, with patience.', { ref: 'GEN 6:20' });
    if (!f.ham) await say('Ham will know how she got out.');
    else await say('Now the gate. Japheth has rails by the far trees.');
    G.autosave();
  }
  /* called after every step Noah takes */
  G.eweFlee = function () {
    const f = F(), e = G.npc('ewe'), P = G.player;
    if (f.ewe === 2 || e.moving || G.mapId !== 'home') return false;
    const dx = e.tx - P.tx, dy = e.ty - P.ty;
    if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
    if (!sent(f)) return false;                                         // not her turn yet: she only looks at him (eweTalk has his words)
    if (!f.ham && !f.eweSeen) {                                         // the first time he comes at her, before Ham has told him
      f.eweSeen = true;
      G.runScript(async () => { await say('The old ewe, loose. How did she get out?'); await say('Ham keeps the flock. But first, get her home.'); G.eweFlee(); });   // then she moves off, as she will every time
      return true;
    }
    for (const [mx, my] of [[dx, dy], [dy, dx], [-dy, -dx]]) {          // straight away from Noah, else sideways
      const x = e.tx + mx, y = e.ty + my;
      if (!freeFor(x, y)) continue;
      e.dir = DN[mx + ',' + my]; e.mx = mx; e.my = my; e.prog = 0; e.moving = true;
      if (x === G.GATE.x && y === G.GATE.y) { G.runScript(() => eweHome(false)); return true; }
      return false;
    }
    return false;                                                       // cornered: she stands, and Z catches her
  };
  async function eweTalk() {
    const f = F();
    if (f.ewe === 2) { await say('The old ewe. She does not look sorry.'); return; }
    if (!sent(f)) {
      await say('The old ewe, outside the pen. How did she get out?');
      await say(f.wife ? 'The water first. Then I will see to her.' : 'She can wait. The morning comes first.');
      return;
    }
    await eweHome(true);
  }

  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). Ground, fences and stones stay tiles. */
  G.FURNITURE = [
    { map: 'home', tiles: 'W', floor: '.' },
    { map: 'home', tiles: '{', floor: '.' }, { map: 'home', tiles: '}', floor: '.' }, { map: 'home', tiles: ')', floor: '.' }, { map: 'home', tiles: '<', floor: '.' },   // the keepsakes
    { map: 'home', tiles: 'S', floor: '.' },
    { map: 'home', tiles: 'L', floor: '.' },
    { map: 'home', tiles: 'D', floor: '.' },
    { map: 'home', tiles: 'tt/tt', floor: '.' },
    { map: 'home', tiles: 't', floor: '.' }
  ];
  /* the well is drawn taller than its tile (story_art.js, 'noahtall'). The furniture lift names an object's look after its
     tiles and floor (src/map_edits.js), and uses a look that already exists: so the well's is made here, under that name. */
  const furId = (tiles, floor) => 'fur_' + [...tiles].map(c => c === '/' ? '-' : c.charCodeAt(0).toString(36)).join('') + '_' + floor.charCodeAt(0).toString(36);
  G.STYLES[furId('W', '.')] = { id: furId('W', '.'), template: 'noahtall', kind: 'well', tiles: 'W', floor: '.' };
  /* picking a keepsake up: face it and press {A}. Which one it is comes from the thing itself, so it works wherever it has been moved to. */
  G.keepsakeOf = n => (n && n.style && G.KEEPSAKES.find(k => k.tile === n.style.tiles)) || null;
  async function keep() {
    const P = G.player, d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[P.dir];
    const n = G.npcs.find(e => e.map === G.mapId && !e.hidden && e.tx === P.tx + d[0] && e.ty === P.ty + d[1] && G.keepsakeOf(e)), k = G.keepsakeOf(n);
    if (!k || G.S.found.includes(k.id)) return;
    G.S.found.push(k.id); n.hidden = true;
    G.audio.sfx('select'); G.toast('YOU FOUND ' + (/^[AEIOU]/.test(k.name) ? 'AN ' : 'A ') + k.name);
    await say(k.text, { ref: k.ref });
    G.autosave();
  }
  G.TILE_OBJECTS = G.TILE_OBJECTS || {};
  G.KEEPSAKES.forEach(k => { G.TILE_OBJECTS[k.tile] = keep; });
  /* things that stand taller than a tile (story_art.js): the hearth, the ovens, and each tent as one picture over its six tiles */
  Object.assign(G.STYLES, {
    hearth: { id: 'hearth', template: 'noahtall', kind: 'hearth' },
    oven: { id: 'oven', template: 'noahtall', kind: 'oven' }, ovenLit: { id: 'ovenLit', template: 'noahtall', kind: 'oven', lit: true },
    tent: { id: 'tent', template: 'noahtent' }
  });
  G.NPC_DEFS = [
    { id: 'tent1', map: 'home', x: 3, y: 6,  dir: 'down', style: 'tent' },                           // Noah's tent: the feet tile is its bottom-left
    { id: 'tent2', map: 'home', x: 2, y: 12, dir: 'down', style: 'tent' },                           // the sons' tent
    { id: 'wife',    map: 'home', x: 5,  y: 7,  dir: 'down',  style: 'wife',    talk: wifeTalk },   // beside the tent door, not in it: you can walk in (homestead.js)
    { id: 'shem',    map: 'home', x: 17, y: 6,  dir: 'right', style: 'shem',    talk: shemTalk },
    { id: 'ham',     map: 'home', x: 22, y: 9,  dir: 'left',  style: 'ham',     talk: hamTalk },
    { id: 'ewe',     map: 'home', x: 14, y: 13, dir: 'left',  style: 'ewe',     talk: eweTalk },
    { id: 'japheth', map: 'home', x: 22, y: 3,  dir: 'down',  style: 'japheth', talk: japhethTalk },
    { id: 'shemw',   map: 'home', x: 12, y: 11, dir: 'right', style: 'shemw',   talk: shemwTalk },
    { id: 'hamw',    map: 'home', x: 4,  y: 13, dir: 'down',  style: 'hamw',    talk: hamwTalk },
    { id: 'japhw',   map: 'home', x: 15, y: 6,  dir: 'left',  style: 'japhw',   talk: japhwTalk }
  ];

  /* ---------------- journal: what the player has learned, each entry tied to its verses ---------------- */
  G.JOURNAL = [
    { id: 'noah', title: 'Noah',
      text: 'In a time when almost nobody did right, Noah did. He found favor with God. He was honest and blameless among the people of his day, and he walked with God.\n(Genesis 6:8-9)' },
    { id: 'name', title: 'The name Noah',
      text: 'Lamech, his father, named him Noah. It sounds like the Hebrew word for rest. The ground was cursed and the work was heavy. Lamech hoped this son would bring relief. Relief did come, though not as Lamech pictured it.\n(Genesis 5:29)' },
    { id: 'refs', title: 'The verse in the corner',
      text: 'The small words on the corner of a speech box name a verse. That verse is where the line came from. Many are from Noah\'s own story. Others are from elsewhere in the Bible. There the same thing happens to someone else. A flock stolen. A field seized. A house kept quiet. Look them up.' },
    { id: 'family', title: 'The household',
      text: 'Noah had three sons: Shem, Ham and Japheth. With Noah\'s wife and the sons\' three wives, the household was eight people. The Bible does not give the women\'s names.\n(Genesis 6:10, 7:13)' },
    { id: 'world', title: 'A world gone wrong',
      text: 'People\'s hearts had turned to evil all the time. The earth was ruined and full of violence. It grieved God to his heart.\n(Genesis 6:5-6, 6:11-12)' },
    { id: 'walk', title: 'Walking with God',
      text: 'Noah "walked with God." It means he lived his ordinary days close to God and did what was right, even with no one else doing it.\n(Genesis 6:9)' },
    { id: 'word', title: 'What God said',
      text: 'God told Noah what was coming: the violence had filled the earth, and God was going to bring it to an end. Then he told Noah to build an ark.\n(Genesis 6:13-14)' }
  ];

  /* ---------------- goals ---------------- */
  G.goalText = function (f) {
    if (!f.wife) return 'Morning. Find your wife by the tent.';
    if (f.water === 0) return 'Draw water from the well, east of the path.';
    if (f.water === 1) return 'Carry the water back to your wife.';
    if (!(f.shem && f.ham && f.japheth)) return 'Visit Shem, Ham and Japheth around the land.';
    if (f.ewe < 2) return 'A ewe is loose. Walk toward her and she moves away. Steer her through the gate on the north side of the pen.';
    if (f.gate < 3) return 'Mend the pen gate. Take three rails from the wood stack by the far trees and fit them, from outside the pen.';
    if (!f.done) return 'Carry the first grain of the harvest up the hill to the altar.';
    return 'Chapter 1 is complete. God has spoken. (Genesis 6:13)';
  };
  G.CH1_TEASER = 'Next, Chapter 2: The Plan. Tell your family.';

  /* ---------------- things to look at ---------------- */
  const O = G.OBJECTS = {};
  O['home:13,10'] = async () => {
    const f = F();
    if (!f.wife) {                                                      // too early: he has nothing to draw with, and says so
      await say('The well. My grandfather dug it.', { ref: 'GEN 5:25' });
      await say('And here I stand with no jar.');
      return;
    }
    if (f.water === 0) {
      G.audio.sfx('rustle');
      await say('I drew the jar up full. Cold and clear.', { ref: 'PROV 25:25' });
      f.water = 1;
      await say('Back to the tent with it.');
    } else {
      await say('The well. It has never once run dry.', { ref: 'ISA 58:11' });
    }
  };
  O['home:4,6'] = () => say('Our tent, open to the morning.', { ref: 'GEN 4:20' });
  O['home:3,12'] = () => say('My sons\' tents.', { ref: 'GEN 9:27' });
  [[18, 11], [21, 11], [22, 12]].forEach(([x, y]) => { O['home:' + x + ',' + y] = () => say('One of our ewes.', { ref: 'GEN 4:2' }); });
  for (let x = 17; x <= 23; x++) [10, 13].forEach(y => { if (!(x === G.GATE.x && y === G.GATE.y)) O['home:' + x + ',' + y] = () => say('The pen. Ham keeps it mended.', { ref: 'PROV 27:23' }); });
  /* the wood stack: once Ham has told you about the gate, take rails one at a time */
  O['home:23,2'] = async () => {
    const f = F();
    if (!f.ham) {                                                       // too early: he sees what they are, not yet what for
      await say('Japheth\'s wood, cut and stacked.');
      await say('Rails, by the length of them. What is he mending?');
      return;
    }
    if (f.gate + f.wood >= 3) { await say('Japheth\'s wood, cut and stacked.'); return; }
    f.wood++;
    G.audio.sfx('bump');
    await say(['One rail. Straight.', 'A second, the same length.', 'A third. That is enough.'][f.gate + f.wood - 1]);
    G.toast('RAILS ' + f.wood);
  };
  /* the gate: a first taste of building. Fit one rail at a time and watch it go up. */
  O['home:' + G.GATE.x + ',' + G.GATE.y] = async () => {
    const f = F();
    if (f.gate === 3) { await say('The gate. It will hold.'); return; }
    if (!sent(f)) {
      await say('The gate rail, snapped clean through. When did that happen?');
      await say(f.wife ? 'The water first. Then Ham can tell me.' : 'Ham will know. The morning comes first.');
      return;
    }
    if (G.player.ty > G.GATE.y) { await say('Better to mend it from outside the pen.'); return; }
    if (f.ewe < 2) { await say('The rail is snapped. First, the ewe.'); return; }
    if (f.wood <= 0) { await say(f.gate ? 'I need another rail from Japheth\'s stack.' : 'It needs three rails. Japheth has wood by the far trees.'); return; }
    f.wood--; f.gate++;
    G.map.t[G.GATE.y][G.GATE.x] = '12H'[f.gate - 1];
    G.audio.sfx('bump');
    await say(['The bottom rail, pegged.', 'The middle rail. Measured, then cut.', 'The top rail. It closed true.'][f.gate - 1]);
    if (f.gate === 3) {
      await say('A thing made exactly as it should be. Good.', { ref: 'GEN 6:22' });
      G.autosave();
      await sonsDone();
    }
  };
  [[20, 1], [21, 1], [20, 2], [21, 2], [3, 9], [14, 5]].forEach(([x, y]) => { O['home:' + x + ',' + y] = () => say('An olive tree. Older than I am.', { ref: 'GEN 8:11' }); });
  for (let x = 1; x <= 24; x++) if (x !== 7) O['home:' + x + ',15'] = () => say('The stream. Past it, the road to the valley.', { ref: 'GEN 13:13' }).then(() => G.unlock('world'));

  /* the altar: before the grain it is a place to look at; with the grain it is the end of the chapter */
  O['home:10,1'] = async () => {
    const f = F();
    if (f.done) { await say('The altar. I can still hear it.'); return; }
    if (!f.sheaf) {
      await say('The altar. Unhewn stones, stacked by hand.', { ref: 'EX 20:25' });
      await say('I come here most evenings.', { ref: 'PS 141:2' });
      await say('But never with empty hands.', { ref: 'EX 23:15' });   // too early: what is missing is the offering
      G.unlock('walk');
      return;
    }
    await G.scenes.word();
  };

  /* ---------------- scenes ---------------- */
  G.scenes = {};
  /* Genesis 6:13-14a. God's words are given in our own wording here. A direct quote, labelled, can
     replace these lines later (see DESIGN.md: quotes are rare, and this is one of the key moments). */
  G.scenes.word = async function () {
    const f = F();
    await say('I laid the first grain on the stones.', { ref: 'PROV 3:9' });
    await say('Smoke in the valley again.', { ref: 'GEN 19:28' });
    G.unlock('walk');
    await G.fadeOut();
    G.audio.stop();
    await G.wait(40);
    await G.fadeIn();
    await say('Then God spoke to me.', { ref: 'GEN 6:13' });
    await say('The earth is filled with violence.', { name: NAME.G, ref: 'GEN 6:13' });
    await say('I am going to bring it to an end.', { name: NAME.G, ref: 'GEN 6:13' });
    await say('Make yourself an ark.', { name: NAME.G, ref: 'GEN 6:14' });
    await say('I did not answer.', { ref: 'HAB 2:20' });
    await say('I only knew I would do it.', { ref: 'HEB 11:7' });
    f.done = true;
    G.unlock('word'); G.unlock('noah');
    G.autosave();
    await G.showChapterCard();
    await say('My wife was waiting by the tent.');
  };
})();
