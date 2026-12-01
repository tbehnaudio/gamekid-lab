/* data.js - Chapter 1 content: maps, people, dialogue, journal, goals.
   All text is original wording that follows the events of the novel's first chapter. */
(function () {
  'use strict';
  const G = window.G;
  const say = (t, o) => G.say(t, o);
  const S = () => G.S;
  const F = () => G.S.flags;

  /* ---------------- character looks ---------------- */
  G.STYLES = {
    scout:   { id: 'scout', kid: true, hair: 10, cloth: 12, legs: 12, straps: true, hairStyle: 'short' },
    jem:     { id: 'jem', kid: true, hair: 15, cloth: 11, legs: 15, hairStyle: 'short' },
    dill:    { id: 'dill', small: true, hair: 7, cloth: 14, hairStyle: 'short' },
    atticus: { id: 'atticus', hair: 1, cloth: 2, vest: 7, legs: 3 },
    cal:     { id: 'cal', skirt: true, apron: true, hair: 3, skin: 15, cloth: 14, hairStyle: 'bun' },
    steph:   { id: 'steph', skirt: true, hair: 15, cloth: 4, hairStyle: 'long' }
  };

  /* ---------------- tile properties ---------------- */
  G.SOLID = new Set('tpfrwnDRWNMZGcbi#kPTSAYyKXxogHLl%12Jj'.split(''));
  G.ENCOUNTER = new Set([',']);

  /* ---------------- maps ---------------- */
  function grid(w, h, ch) { return Array.from({ length: h }, () => Array(w).fill(ch)); }
  function fill(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  function put(m, x, y, ch) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
  function house(m, x, y, w, doorCh, doorX, kind) {
    const rad = kind === 'radley';
    const R = rad ? 'R' : 'r', Wl = rad ? 'W' : 'w', N = rad ? 'N' : 'n';
    fill(m, x, y, w, 2, R); fill(m, x, y + 2, w, 2, Wl);
    put(m, x + 2, y + 2, N); put(m, x + w - 3, y + 2, N);
    put(m, x + 1, y + 3, N); put(m, x + w - 2, y + 3, N);
    if (doorCh) put(m, doorX, y + 3, doorCh);
  }

  function buildStreet() {
    const W = 52, H = 20, m = grid(W, H, '.');
    fill(m, 0, 0, W, 1, 't'); fill(m, 0, H - 1, W, 1, 't'); fill(m, 0, 0, 1, H, 't'); fill(m, W - 1, 0, 1, H, 't');
    house(m, 2, 1, 8, 'D', 6);                 // Mrs. Dubose
    house(m, 13, 1, 8, 'd', 17);               // the Finch house
    house(m, 25, 1, 8, 'D', 29);               // Miss Rachel
    house(m, 39, 1, 9, 'Z', 43, 'radley');     // the Radley Place
    fill(m, 1, 6, 10, 1, 'f'); put(m, 6, 6, '-');
    fill(m, 12, 6, 10, 1, 'f'); put(m, 17, 6, '-');
    fill(m, 24, 6, 10, 1, 'f'); put(m, 29, 6, '-');
    fill(m, 38, 6, 11, 1, 'f'); put(m, 43, 6, 'G');
    put(m, 38, 5, 'f'); put(m, 48, 5, 'f');
    fill(m, 34, 3, 3, 3, 'c');                 // collards
    fill(m, 39, 5, 9, 1, ','); put(m, 39, 5, 'p'); put(m, 47, 5, 'p');
    put(m, 11, 3, 't'); put(m, 22, 3, 't'); put(m, 37, 3, 't'); put(m, 50, 3, 't');
    put(m, 22, 5, 'i');
    fill(m, 1, 7, W - 2, 1, '-'); fill(m, 1, 8, W - 2, 3, '='); fill(m, 1, 11, W - 2, 1, '-');
    // south side: Miss Stephanie's house (we see its back) and the vacant lot
    fill(m, 13, 12, 10, 1, 'f'); put(m, 18, 12, '.');
    house(m, 14, 14, 8, null, 0);
    put(m, 11, 13, 't'); put(m, 24, 13, 't'); put(m, 3, 14, 't'); put(m, 5, 15, 'b'); put(m, 8, 13, 'b');
    fill(m, 28, 13, 20, 5, ',');
    put(m, 36, 15, 't'); put(m, 42, 14, 't'); put(m, 32, 16, 't');
    put(m, 26, 12, 't'); put(m, 49, 12, 't');
    return { id: 'street', w: W, h: H, t: m, name: 'MAYCOMB', music: 'town' };
  }

  function buildHouse() {
    const rows = [
      '#######Q######',
      '#kkkPP__#SSS_#',
      '#____uu_#____#',
      '#____uu_#_TT_#',
      '#____uu______#',
      '#____uu_#____#',
      '#A___uu_#____#',
      '#_______#____#',
      '#_______#____#',
      '#####ee#######'
    ];
    return { id: 'house', w: 14, h: 10, t: rows.map(r => r.split('')), name: 'FINCH HOUSE', music: 'house' };
  }

  /* Scout's batcave: a bedroom reached through the grandfather clock in the Finch house's north wall.
     Back wall = the great computer under the bat sign, west wall = tools and gear, east wall = oddities. */
  function buildRoom() {
    const rows = [
      '%oYyY12YyYo%',
      '%X:KKKKKK:o%',
      '%x::::::::o%',
      '%X::::::::o%',
      '%x::uuuu:H:%',
      '%X::uuuu::J%',
      '%:::::::::j%',
      '%:g:::::::L%',
      '%:::::::::l%',
      '%%%%%EE%%%%%'
    ];
    return { id: 'room', w: 12, h: 10, t: rows.map(r => r.split('')), name: 'THE BATCAVE', music: 'house' };
  }

  G.buildMaps = function () { return { street: buildStreet(), house: buildHouse(), room: buildRoom() }; };

  /* ---------------- warps ---------------- */
  const needBoth = f => f.atticus && f.cal;
  const denyMsg = () => !F().atticus
    ? 'I should talk to Atticus before I go out.'
    : 'Cal is not done with me yet. I should see her in the kitchen.';
  G.WARPS = {
    street: [{ x: 17, y: 4, to: 'house', tx: 6, ty: 8, dir: 'up', sfx: 'door' }],
    house: [
      { x: 5, y: 9, to: 'street', tx: 17, ty: 5, dir: 'down', sfx: 'door', requires: needBoth, deny: denyMsg },
      { x: 6, y: 9, to: 'street', tx: 17, ty: 5, dir: 'down', sfx: 'door', requires: needBoth, deny: denyMsg },
      { x: 7, y: 0, to: 'room', tx: 6, ty: 8, dir: 'up', sfx: 'door' }
    ],
    room: [
      { x: 5, y: 9, to: 'house', tx: 7, ty: 1, dir: 'down', sfx: 'door' },
      { x: 6, y: 9, to: 'house', tx: 7, ty: 1, dir: 'down', sfx: 'door' }
    ]
  };

  /* ---------------- people ---------------- */
  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). Wall shelves, windows and the mirror-wall stay tiles. */
  G.FURNITURE = [
    { map: 'house', tiles: 'TT', floor: '_' },
    { map: 'house', tiles: 'T', floor: '_' },
    { map: 'house', tiles: 'A', floor: '_' },
    { map: 'house', tiles: 'SSS', floor: '_' },
    { map: 'room', tiles: 'J/j', floor: ':' },
    { map: 'room', tiles: 'L/l', floor: ':' },
    { map: 'room', tiles: 'KKKKKK', floor: ':' },
    { map: 'room', tiles: 'X', floor: ':' },
    { map: 'room', tiles: 'x', floor: ':' },
    { map: 'room', tiles: 'o', floor: ':' },
    { map: 'room', tiles: 'g', floor: ':' },
    { map: 'room', tiles: 'H', floor: ':' }
  ];
  G.NPC_DEFS = [
    { id: 'atticus', map: 'house',  x: 3,  y: 3,  dir: 'down', style: 'atticus', talk: atticusTalk },
    { id: 'cal',     map: 'house',  x: 10, y: 2,  dir: 'up',   style: 'cal',     talk: calTalk },
    { id: 'jem',     map: 'street', x: 19, y: 5,  dir: 'left', style: 'jem',     talk: jemTalk },
    { id: 'steph',   map: 'street', x: 18, y: 12, dir: 'up',   style: 'steph',   talk: stephTalk },
    { id: 'dill',    map: 'street', x: 35, y: 6,  dir: 'down', style: 'dill',    talk: dillTalk, hidden: true }
  ];

  /* ---------------- journal ---------------- */
  G.JOURNAL = [
    { id: 'maycomb', title: 'Maycomb',
      text: 'Maycomb is an old, slow Alabama town. In the summer heat folks move gently, and everybody knows everybody\'s family history.' },
    { id: 'finches', title: 'The Finches',
      text: 'Simon Finch, an apothecary from Cornwall, England, settled on the Alabama River and founded Finch\'s Landing. His family farmed there for generations.\nAtticus was the first to leave the land: he studied law in Montgomery and opened an office in Maycomb. His brother Jack went to Boston to become a doctor.' },
    { id: 'atticus', title: 'Atticus',
      text: 'Atticus Finch is a widowed lawyer raising Jem and Scout. He is nearly fifty, which is ancient to his children, and he does not seem to do anything exciting.\n(Scout has a lot to learn about him.)' },
    { id: 'calpurnia', title: 'Calpurnia',
      text: 'Cal runs the Finch kitchen and keeps the children in line. Scout\'s summer boundaries run from Mrs. Dubose\'s house at one end of the street to the Radley Place at the other: as far as Cal\'s voice can carry.' },
    { id: 'jem', title: 'Jem\'s Arm',
      text: 'Years from now Scout will begin her story with the day Jem broke his arm, when he was nearly thirteen. This summer he is nearly ten, bossy, and has never turned down a dare.' },
    { id: 'radley', title: 'The Radley Place',
      text: 'A low, run-down house with sagging shutters and an overgrown yard. The Radleys keep their doors and shutters shut even on Sundays, when everyone else airs out the house. Neighbors cross the street to avoid it, and any ball that lands in that yard stays there.' },
    { id: 'boo', title: 'Boo Radley',
      text: 'Arthur "Boo" Radley got into trouble with the law as a teenager. His father kept him at home rather than let the court send him away, and he has not been seen since.\nRumor says he stabbed his father\'s leg with scissors, stands over six feet tall, drools, and eats raw squirrels and cats. After old Mr. Radley died, Boo\'s brother Nathan took over the house.' },
    { id: 'stephanie', title: 'Miss Stephanie',
      text: 'The neighborhood\'s champion gossip. She swears she woke one night to find Boo Radley standing outside her window, staring in.' },
    { id: 'dill', title: 'Dill Harris',
      text: 'Charles Baker Harris, "Dill," spends every summer with his Aunt Rachel, coming from Meridian, Mississippi. He is small, a gifted storyteller who has seen every picture show, and he is fascinated by the Radley Place. It is his idea to make Boo come out.' },
    { id: 'rumormill', title: 'The Rumor Mill',
      text: 'Maycomb runs on rumors. Every rumor starts with somebody, and every one carries a clue about who. In a scrap you can TRACE a rumor to its source, or REWRITE it into a story of your own.\nA rumor you rewrite kindly or sillily stays with you, and might help against something much bigger.' },
    { id: 'tobe', title: 'Tobe',
      text: 'A neighborhood boy who stretches every story until it is twice the size. A lot of the tall tales about the Radley Place start with him.' },
    { id: 'josie', title: 'Josie',
      text: 'Afraid of the dark, and her stories always happen at night. Many of the spooky rumors about the Radley Place start with her.' },
    { id: 'hollis', title: 'Hollis',
      text: 'Swears he saw everything himself, even when he was nowhere near. He is always the hero of his own story.' },
    { id: 'pearl', title: 'Pearl',
      text: 'Repeats whatever her mama says, word for word, and never asks why. Any rumor that starts with "my mama says" starts with her.' },
    { id: 'dare', title: 'The Dare',
      text: 'Dill dared Jem to touch the Radley house. Jem took three days to work up his nerve, then ran up, slapped the wall, and sprinted back. Scout thought an inside shutter moved for a moment, and then the house was still.' }
  ];

  /* ---------------- goals ---------------- */
  G.goalText = function (f) {
    if (!f.atticus || !f.cal) return 'Talk with Atticus and with Calpurnia, then head out the front door.';
    if (!f.jem) return 'Find Jem in the front yard.';
    if (!f.steph) return 'Ask Miss Stephanie, across the road, what she knows about the Radley Place.';
    if (!f.dill) return 'Walk along the sidewalk past Miss Rachel\'s collards. Her nephew should be arriving.';
    if (f.days < 3) return 'Jem asked for three days. Win 3 scraps in the vacant lot across the road. Days passed: ' + f.days + '/3.';
    if (!f.done) return 'Jem is ready. Take Dill\'s dare at the Radley gate, east end of the sidewalk.';
    return 'Chapter 1 complete! Read your journal, or keep scrapping in the vacant lot.';
  };

  G.CH1_TEASER = 'Next, Chapter 2: Scout\'s first day of school.';

  /* ---------------- helpers for scripts ---------------- */
  const NAME = { A: 'ATTICUS', C: 'CAL', J: 'JEM', D: 'DILL', S: 'SCOUT', M: 'MISS STEPH' };

  async function atticusTalk() {
    const f = F();
    if (!f.atticus) {
      await say('Morning, Scout. Another scorcher.', { name: NAME.A });
      await say('Mind Calpurnia today. She has been hunting for you.', { name: NAME.A });
      f.atticus = true; G.unlock('atticus');
      if (f.cal) await say('Both talks done. The front door is at the bottom of the room.');
    } else if (!f.cal) {
      await say('Go and see Calpurnia, Scout.', { name: NAME.A });
    } else if (!f.dill) {
      await say('Out with you. Mind your manners, and stay in earshot.', { name: NAME.A });
    } else if (!f.done) {
      await say('Busy summer? Dill seems a lively fellow. Be kind to him.', { name: NAME.A });
    } else {
      await say('Home safe? Good.', { name: NAME.A });
      await say('Whatever you three are up to, a person\'s house is their own.', { name: NAME.A });
    }
  }

  async function calTalk() {
    const f = F(), s = S();
    if (!f.cal) {
      await say('Don\'t stand underfoot, Miss Jean Louise.', { name: NAME.C });
      await say('This summer you stay where I can holler to you.', { name: NAME.C });
      await say('Mrs. Dubose is one end. The Radley Place is the other.', { name: NAME.C });
      await say('Now take these teacakes and go on.', { name: NAME.C });
      s.bag.teacake = (s.bag.teacake || 0) + 3;
      G.audio.sfx('heal');
      await say('Got 3 TEACAKES! Eat them from the BAG (Esc or M).');
      f.cal = true; G.unlock('calpurnia');
      if (f.atticus) await say('Both talks done. The front door is at the bottom of the room.');
    } else {
      const max = G.rules.maxHp(s.level);
      const ppLow = G.rules.MOVE_ORDER.some(k => s.pp[k] < G.rules.MOVES[k].pp);
      if (s.hp < max || ppLow) {
        await say('You look wore out. Sit down and drink some cool water.', { name: NAME.C });
        s.hp = max; G.rules.MOVE_ORDER.forEach(k => { s.pp[k] = G.rules.MOVES[k].pp; });
        G.audio.sfx('heal');
        await say('Nerve and moves fully restored!');
      } else {
        await say('Go on and play. And don\'t you go past the Radley Place.', { name: NAME.C });
      }
    }
  }

  async function jemTalk() {
    const f = F();
    if (!f.jem) {
      await say('Scout! Look down the street. See that house?', { name: NAME.J });
      await say('The Radley Place. A phantom lives there. Folks call him Boo.', { name: NAME.J });
      await say('Has anybody ever seen him?', { name: NAME.S });
      await say('Nobody I know. Go ask Miss Stephanie, across the road.', { name: NAME.J });
      f.jem = true; G.unlock('radley'); G.unlock('boo'); G.unlock('jem');
    } else if (!f.steph) {
      await say('Miss Stephanie is across the road. She\'ll talk your ear off.', { name: NAME.J });
    } else if (!f.dill) {
      await say('Anything good? Try walking past Miss Rachel\'s collards.', { name: NAME.J });
    } else if (f.days < 3) {
      await say('I said three days, and I mean three days.', { name: NAME.J });
    } else if (!f.done) {
      await say('All right. The Radley gate. Don\'t tell Dill I\'m nervous.', { name: NAME.J });
    } else {
      await say('I touched it, Scout! I really did!', { name: NAME.J });
    }
  }

  async function stephTalk() {
    const f = F();
    if (!f.steph) {
      await say('Well, Jean Louise Finch, out in this heat!', { name: NAME.M });
      await say('The Radleys? Shut up tight, even on Sundays.', { name: NAME.M });
      await say('One night I woke to find Arthur Radley staring in my window!', { name: NAME.M });
      await say('Mind yourself, honey. And Rachel has a nephew visiting. Look by her collards.', { name: NAME.M });
      f.steph = true; G.unlock('stephanie'); G.unlock('radley'); G.unlock('boo');
    } else if (!f.dill) {
      await say('That nephew should be by Rachel\'s collards. Go and look.', { name: NAME.M });
    } else if (!f.done) {
      await say('Three children and one haunted house. Mind that window, honey.', { name: NAME.M });
    } else {
      await say('Jem touched the house?! Lord have mercy.', { name: NAME.M });
    }
  }

  async function dillTalk() {
    const f = F();
    if (f.done) await say('Did you see it? The shutter! Something was in there, Scout!', { name: NAME.D });
    else if (f.days >= 3) await say('Three days are up! Come on, to the Radley gate!', { name: NAME.D });
    else if (f.days === 2) await say('Two days. Jem keeps eyeing the Radley Place when he thinks I\'m not looking.', { name: NAME.D });
    else if (f.days === 1) await say('One day down. What do you suppose Boo looks like?', { name: NAME.D });
    else await say('Three days, Jem says. I say he\'s stalling.', { name: NAME.D });
  }

  /* ---------------- examinable objects ---------------- */
  /* Lore lives here: look at things and the journal fills in. */
  const O = G.OBJECTS = {};
  O['house:1,1'] = () => say('Atticus\'s law books. He reads more than anybody I know.');
  O['house:2,1'] = async () => {
    await say('The Finch family record. It starts with Simon Finch, of Cornwall.');
    await say('He settled on the Alabama River. That land is Finch\'s Landing.');
    await say('Atticus was the first Finch to leave it.');
    G.unlock('finches');
  };
  O['house:3,1'] = () => say('Books, books, and more books. Not a single picture.');
  const mom = async () => {
    await say('A picture of mom. I miss her.');
    await say('I was only two. I barely remember her.');
  };
  O['house:4,1'] = mom; O['house:5,1'] = mom;
  [9, 10, 11].forEach(x => { O['house:' + x + ',1'] = () => say('Cal\'s kitchen. Something sweet is cooling by the window.'); });
  O['house:10,3'] = O['house:11,3'] = () => say('A scrubbed table. Cal\'s rules apply here.');
  O['house:1,6'] = () => say('Atticus\'s armchair. His book is still open on the arm.');
  O['street:22,5'] = () => say('The MAYCOMB sign. Slow summers and long memories.').then(() => G.unlock('maycomb'));
  O['street:6,4'] = () => say('Mrs. Dubose\'s house. The far end of my summer.');
  O['street:29,4'] = () => say(F().dill ? 'Miss Rachel\'s house. Dill\'s aunt lives here.' : 'Miss Rachel\'s house. Her collards grow next door.');
  [34, 35, 36].forEach(x => [3, 4, 5].forEach(y => {
    O['street:' + x + ',' + y] = () => say(F().dill ? 'Miss Rachel\'s collards. That is where Dill hid.' : 'Rows and rows of collard greens.');
  }));
  for (let x = 38; x <= 48; x++) {
    if (x === 43) continue;
    O['street:' + x + ',6'] = async () => {
      await say('The Radley fence. Past it: weeds, pecan trees, shutters.');
      G.unlock('radley');
    };
  }
  O['street:38,5'] = O['street:48,5'] = O['street:38,6'];

  /* the Radley gate: dare trigger */
  O['street:43,6'] = async function () {
    const f = F();
    if (f.done) { await say('The Radley gate. The yard is quiet again.'); return; }
    if (!f.dill) { await say('The Radley gate hangs crooked. Nobody goes through it.'); return; }
    if (!f.ready) { await say('Jem is not ready yet. I should give him his three days.'); return; }
    await G.scenes.dare();
  };

  /* ---------------- cutscenes ---------------- */
  G.scenes = {};

  G.scenes.dill = async function () {
    const f = F(), P = G.player, dill = G.npc('dill'), jem = G.npc('jem');
    // a stranger is close: dry leaves crunch before anyone shows
    P.dir = 'up';
    G.audio.sfx('crunch');
    await G.wait(85);
    await say('Something crunched through Miss Rachel\'s collards...');
    G.audio.sfx('rustle');
    await G.wait(50);
    // Dill pushes out of the leaves, then I step in front of him
    dill.hidden = false; dill.tx = 35; dill.ty = 5; dill.dir = 'down';
    await G.walk(dill, 'd');
    while (P.tx !== 35) await G.walk(P, P.tx < 35 ? 'r' : 'l');
    P.dir = 'up';
    G.audio.sfx('select');
    await G.wait(20);
    await say('Hey.', { name: '???' });
    await say('Hey yourself. Why are you hiding in the collards?', { name: NAME.S });
    await say('I\'m resting. I\'m Dill. I\'m from Meridian, Mississippi.', { name: NAME.D });
    await say('I\'m Scout. And I can read.', { name: NAME.S });
    await say('I\'ve seen every picture show there is. I can tell you all of them.', { name: NAME.D });
    await say('Who lives in that sad old house?', { name: NAME.D });
    await say('The Radley Place. A phantom, Jem says. They call him Boo.', { name: NAME.S });
    await say('A phantom! I\'m going to make him come out.', { name: NAME.D });
    await G.fadeOut();
    await say('Within days, the three of us were inseparable.');
    await say('Every eye turned toward the Radley Place.');
    jem.tx = 34; jem.ty = 6; jem.dir = 'right';
    await G.fadeIn();
    await say('Jem, I dare you to touch that house.', { name: NAME.D });
    await say('Jem had never turned down a dare in his life.');
    await say('Sure I will. But not today. Give me three days.', { name: NAME.J });
    await say('Three days! That\'s the same as scared!', { name: NAME.D });
    await say('It is not. A dare\'s a dare. Three days.', { name: NAME.J });
    await say('We poked through the weeds across the road to pass the time.');
    await say('Win 3 scraps there. Each one is a day gone.');
    f.dill = true; f.days = 0; G.unlock('dill');
    G.autosave();
  };

  G.scenes.dare = async function () {
    const f = F(), P = G.player, jem = G.npc('jem'), dill = G.npc('dill'), m = G.map;
    // gather everyone at the gate
    await G.fadeOut();
    jem.tx = 42; jem.ty = 7; jem.dir = 'up'; dill.hidden = false; dill.tx = 44; dill.ty = 7; dill.dir = 'up';
    P.dir = 'up';
    await G.fadeIn();
    await say('The Radley Place loomed behind its gate. Every shutter was shut.');
    await say('Go on, Jem! Touch it, or you\'re scared!', { name: NAME.D });
    await say('I\'m not scared. I\'m... planning.', { name: NAME.J });
    await say('Jem\'s knees were shaking. Maybe my nerve could steady his.');
    const pick = await G.ask(['STAND WITH JEM', 'NOT YET'], { x: 84, y: 60, w: 74, keep: true });
    G.hideDlg();
    if (pick !== 0) { await say('I stepped back. Jem breathed out. "Soon," he muttered.'); return; }
    await say('I took a deep breath and faced the house.');
    const res = await G.startBattle(G.rules.ENEMIES.dread);
    if (res !== 'win') return;
    await say('The dread loosened. Jem stood up straight.');
    await say('All right. Watch me.', { name: NAME.J });
    await G.walkMany([[jem, 'uu']], true);
    G.audio.sfx('slap'); G.flash(8);
    await G.wait(20);
    await G.walkMany([[jem, 'dd']], true);
    await say('Jem slapped the wall and ran for his life. Dill and I scrambled after him.');
    await G.wait(15);
    jem.dir = 'down';
    m.t[3][45] = 'M'; G.audio.sfx('shutter');
    await G.wait(50);
    await say('I glanced back. An inside shutter moved, just for a moment...');
    await G.wait(25);
    m.t[3][45] = 'N';
    await say('...and then the house was still.');
    await say('Did you see that?', { name: NAME.D });
    f.done = true; f.ready = true; G.unlock('dare');
    G.autosave();
    await G.showChapterCard();
  };
})();
