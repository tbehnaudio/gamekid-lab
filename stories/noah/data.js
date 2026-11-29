/* data.js - STORY (Noah's Ark), Chapter 1 "Favor" (Genesis 6:5-13): map, people, dialogue, journal, goals.
   All wording is ours. It represents the text; it does not quote it. Verse references are given so
   every beat can be checked against its source. */
(function () {
  'use strict';
  const G = window.G;
  const say = (t, o) => G.say(t, o);
  const F = () => G.S.flags;

  /* ---------------- character looks (long robes for everyone) ---------------- */
  const C = G.C;
  /* long robes, drawn with the engine's detailed painter (src/gfx.js) */
  const robed = (id, o) => Object.assign({ id, draw: G.drawDetailed, skirt: true }, o);
  G.STYLES = {
    noah:    robed('noah',    { cloth: C.SA, trim: C.AM, hair: C.LV, beard: true }),
    wife:    robed('wife',    { cloth: C.RO, trim: C.RB, hair: C.WN, scarf: C.CR }),
    shem:    robed('shem',    { cloth: C.EM, trim: C.BT, hair: C.IN, beard: true }),
    ham:     robed('ham',     { cloth: C.AM, trim: C.WN, hair: C.WN, beard: true }),
    japheth: robed('japheth', { cloth: C.TL, trim: C.CR, hair: C.IN }),
    shemw:   robed('shemw',   { cloth: C.RB, trim: C.BT, hair: C.IN, scarf: C.BT }),
    hamw:    robed('hamw',    { cloth: C.AY, trim: C.LV, hair: C.WN, scarf: C.LV }),
    japhw:   robed('japhw',   { cloth: C.PW, trim: C.CR, hair: C.IN, scarf: C.SK }),
    ewe:     { id: 'ewe', draw: G.drawEwe }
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
  /* things Noah can find and keep. Each quietly points ahead to the rest of the story. */
  G.KEEPSAKES = [
    { id: 'leaf',    x: 15, y: 5,  name: 'OLIVE LEAF',    text: 'A fresh green leaf from the old olive tree. I tucked it in my sash.' },
    { id: 'feather', x: 11, y: 4,  name: 'DOVE FEATHER',  text: 'A dove\'s feather, soft and gray-white. They nest above the hill path.' },
    { id: 'stone',   x: 12, y: 14, name: 'RIVER STONE',   text: 'A stone from the stream bank, worn smooth by water. It sits well in the hand.' },
    { id: 'pitch',   x: 23, y: 14, name: 'LUMP OF PITCH', text: 'Black pitch, seeping up near the stream. Sticky, and it keeps water out of anything.' }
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
    G.KEEPSAKES.forEach(k => put(m, k.x, k.y, 'o'));                                    // small things to find and keep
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
      await say('You were up before the sun again.', { name: NAME.W });
      await say('I walk better before the day gets loud.', { name: NAME.N });
      await say('The jar is empty. Would you draw water from the well?', { name: NAME.W });
      f.wife = true; G.unlock('family');
      await say('The well is east of the path. I took up the jar.');
    } else if (f.water === 0) {
      await say('The well is just east of the path. Mind the rope, it is fraying.', { name: NAME.W });
    } else if (f.water === 1) {
      await say('Thank you. Set it here in the shade.', { name: NAME.W });
      f.water = 2;
      if (f.shem && f.ham && f.japheth) { await sonsDone(); return; }
      await say('The boys are at their work. Go and see them. They listen to you.', { name: NAME.W });
      await say('Shem would be in the field, Ham at the pen, Japheth by the far trees.');
      G.autosave();
    } else if (!f.done) {
      await say('Five hundred years and more, and you still walk up that hill every evening.', { name: NAME.W });
      await say('It is where I hear best.', { name: NAME.N });
    } else {
      await say('You look as if the ground moved under you. Sit. Tell me all of it.', { name: NAME.W });
    }
  }

  async function shemTalk() {
    const f = F();
    if (!f.shem) {
      await say('Father. The grain is ready, what is left of it.', { name: NAME.S });
      await say('Men came in the night and stripped the far rows. Nobody will speak against them.', { name: NAME.S });
      await say('Then we will cut what is ours, and take nothing that is not.', { name: NAME.N });
      f.shem = true; G.unlock('world');
      await sonsDone();
    } else if (f.sheaf === 1) {
      await say('The first grain is yours to carry up. It always has been.', { name: NAME.S });
    } else {
      await say('I will have this field in before the heat.', { name: NAME.S });
    }
  }
  async function hamTalk() {
    const f = F();
    if (!f.ham) {
      if (f.ewe === 2) await say('You brought her back before I had even told you. The gate rail went in the night.', { name: NAME.H });
      else {
        await say('All but one, Father. The gate rail snapped in the night, and the old ewe walked out.', { name: NAME.H });
        await say('Do not chase her. Walk at her and she goes the other way. Steer her through the gate.', { name: NAME.H });
      }
      await say('Down the valley, a broken gate means an empty pen by morning. Here it is only a gate.', { name: NAME.H });
      await say('Then we mend it. Japheth has rails cut.', { name: NAME.N });
      f.ham = true; G.unlock('world');
      await sonsDone();
    } else if (f.ewe < 2) {
      await say('Walk toward her and she moves away. Come at her from the side you do not want her to go.', { name: NAME.H });
    } else if (f.gate < 3) {
      await say('She is in. Three rails from Japheth\'s stack and that gate will hold.', { name: NAME.H });
    } else {
      await say('That will hold. You fit a rail better than any of us.', { name: NAME.H });
    }
  }
  async function japhethTalk() {
    const f = F();
    if (!f.japheth) {
      await say('Good straight wood today. I kept to the trees coming home.', { name: NAME.J });
      await say('There was fighting on the road again. I did not see who started it.', { name: NAME.J });
      await say('It hardly matters who starts it any more. Stack it dry, son.', { name: NAME.N });
      f.japheth = true; G.unlock('world');
      await sonsDone();
    } else if (f.ham && f.gate + f.wood < 3) {
      await say('For the gate? Take what you need from the stack. I cut them all one length.', { name: NAME.J });
    } else {
      await say('I could build anything out of this. Tell me what, and I will.', { name: NAME.J });
    }
  }
  /* when all three sons have been seen, Shem hands over the first grain of the harvest */
  async function sonsDone() {
    const f = F();
    if (!(f.shem && f.ham && f.japheth) || f.sheaf) return;
    if (f.water < 2 || f.ewe < 2 || f.gate < 3) return;
    f.sheaf = 1;
    await say('The water was drawn, the flock was whole, the gate was sound, and the day was going.');
    await say('Shem had tied up the first bundle of grain from the harvest. He put it in my arms.');
    await say('Each year I carry the first of it up the hill, to the altar. It was time.');
    G.autosave();
  }

  async function shemwTalk() {
    await say('The water is sweet today. Some days it tastes of ash from the valley.', { name: NAME.SW });
    G.unlock('family');
  }
  async function hamwTalk() {
    await say('I am keeping the little fire in. It is the only quiet one for a day\'s walk.', { name: NAME.HW });
    G.unlock('family');
  }
  async function japhwTalk() {
    await say('My mother\'s house stopped singing years ago. I came here and found it again.', { name: NAME.JW });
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
    await say(carried ? 'She had nowhere left to go. I got my arms around her and carried her home.' : 'She trotted in through the gate as if it had been her own idea.');
    await say('Every creature will go where it is led, if you are patient about it.');
    if (!f.ham) await say('Ham would know how she got out. He is by the pen.');
    else await say('Now the gate. Japheth keeps cut rails stacked by the far trees.');
    G.autosave();
  }
  /* called after every step Noah takes */
  G.eweFlee = function () {
    const f = F(), e = G.npc('ewe'), P = G.player;
    if (f.ewe === 2 || e.moving || G.mapId !== 'home') return false;
    const dx = e.tx - P.tx, dy = e.ty - P.ty;
    if (Math.abs(dx) + Math.abs(dy) !== 1) return false;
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
    if (F().ewe === 2) { await say('The old ewe, back where she belongs. She does not look sorry.'); return; }
    await eweHome(true);
  }

  G.NPC_DEFS = [
    { id: 'wife',    map: 'home', x: 4,  y: 7,  dir: 'down',  style: 'wife',    talk: wifeTalk },
    { id: 'shem',    map: 'home', x: 17, y: 6,  dir: 'right', style: 'shem',    talk: shemTalk },
    { id: 'ham',     map: 'home', x: 22, y: 9,  dir: 'left',  style: 'ham',     talk: hamTalk },
    { id: 'ewe',     map: 'home', x: 14, y: 13, dir: 'left',  style: 'ewe',     talk: eweTalk },
    { id: 'japheth', map: 'home', x: 22, y: 3,  dir: 'up',    style: 'japheth', talk: japhethTalk },
    { id: 'shemw',   map: 'home', x: 12, y: 11, dir: 'up',    style: 'shemw',   talk: shemwTalk },
    { id: 'hamw',    map: 'home', x: 4,  y: 13, dir: 'down',  style: 'hamw',    talk: hamwTalk },
    { id: 'japhw',   map: 'home', x: 15, y: 6,  dir: 'left',  style: 'japhw',   talk: japhwTalk }
  ];

  /* ---------------- journal: what the player has learned, each entry tied to its verses ---------------- */
  G.JOURNAL = [
    { id: 'noah', title: 'Noah',
      text: 'In a time when almost nobody did right, Noah did. He found favor with God. He was honest and blameless among the people of his day, and he walked with God.\n(Genesis 6:8-9)' },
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
  G.CH1_TEASER = 'Next, Chapter 2: The Plan. Build the ark.';

  /* ---------------- things to look at ---------------- */
  const O = G.OBJECTS = {};
  O['home:13,10'] = async () => {
    const f = F();
    if (!f.wife) { await say('The well. My father\'s father dug it. The rope is fraying.'); return; }
    if (f.water === 0) {
      G.audio.sfx('rustle');
      await say('I let the jar down and drew it up heavy. Cold, and clear to the bottom.');
      f.water = 1;
      await say('She would be waiting on it. I started back to the tent.');
    } else {
      await say('The well. It has never once run dry.');
    }
  };
  O['home:4,6'] = () => say('Our tent. The flap is tied back to let the morning in.');
  O['home:3,12'] = () => say('My sons\' tents. There is always something half mended outside.');
  [[18, 11], [21, 11], [22, 12]].forEach(([x, y]) => { O['home:' + x + ',' + y] = () => say('One of our ewes. She looks at me as if I owe her something.'); });
  for (let x = 17; x <= 23; x++) [10, 13].forEach(y => { if (!(x === G.GATE.x && y === G.GATE.y)) O['home:' + x + ',' + y] = () => say('The pen. Ham mends this fence more often than he should have to.'); });
  /* the wood stack: once Ham has told you about the gate, take rails one at a time */
  O['home:23,2'] = async () => {
    const f = F();
    if (!f.ham || f.gate + f.wood >= 3) { await say('Japheth\'s wood, cut and stacked. He has an eye for a straight trunk.'); return; }
    f.wood++;
    G.audio.sfx('bump');
    await say(['I chose a rail and sighted down it. Straight.', 'A second, the same length as the first.', 'A third. Three rails for three gaps.'][f.gate + f.wood - 1]);
    G.toast('RAILS ' + f.wood);
  };
  /* the gate: a first taste of building. Fit one rail at a time and watch it go up. */
  O['home:' + G.GATE.x + ',' + G.GATE.y] = async () => {
    const f = F();
    if (f.gate === 3) { await say('The gate. Three new rails, pegged tight. It will hold.'); return; }
    if (G.player.ty > G.GATE.y) { await say('Better to mend it from outside the pen.'); return; }
    if (f.ewe < 2) { await say('The gate rail is snapped clean through. No use mending it while she is still out.'); return; }
    if (f.wood <= 0) { await say(f.gate ? 'I need another rail from Japheth\'s stack.' : 'It needs three good rails. Japheth keeps wood stacked by the far trees.'); return; }
    f.wood--; f.gate++;
    G.map.t[G.GATE.y][G.GATE.x] = '12H'[f.gate - 1];
    G.audio.sfx('bump');
    await say(['I set the bottom rail in its notches and pegged it.', 'The middle rail. I measured it against the gap before I cut.', 'The top rail. Every piece to its place, and it closed true.'][f.gate - 1]);
    if (f.gate === 3) {
      await say('It is good work, making a thing exactly as it ought to be.');
      G.autosave();
      await sonsDone();
    }
  };
  [[20, 1], [21, 1], [20, 2], [21, 2], [3, 9], [14, 5]].forEach(([x, y]) => { O['home:' + x + ',' + y] = () => say('An olive tree. Older than I am, and I am not young.'); });
  for (let x = 1; x <= 24; x++) if (x !== 7) O['home:' + x + ',15'] = () => say('The stream. Past it the road runs down to the valley. I do not go that way without need.').then(() => G.unlock('world'));

  /* the altar: before the grain it is a place to look at; with the grain it is the end of the chapter */
  O['home:10,1'] = async () => {
    const f = F();
    if (f.done) { await say('The altar. I can still hear it.'); return; }
    if (!f.sheaf) {
      await say('The altar. Unhewn stones, stacked by hand.');
      await say('I come up here most evenings. I do not always have words.');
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
    await say('I laid the first grain of the harvest on the stones.');
    await say('Down the valley there was smoke again. There is always smoke now.');
    G.unlock('walk');
    await G.fadeOut();
    G.audio.stop();
    await G.wait(40);
    await G.fadeIn();
    await say('Then God spoke to me.');
    await say('I have seen it all. The earth is filled with violence because of them.', { name: NAME.G });
    await say('I am going to bring it to an end.', { name: NAME.G });
    await say('Make yourself an ark.', { name: NAME.G });
    await say('I did not answer. I do not think I could have.');
    await say('I only knew that I would do it.');
    f.done = true;
    G.unlock('word'); G.unlock('noah');
    G.autosave();
    await G.showChapterCard();
    await say('To be continued in Chapter 2: The Plan.');
  };
})();
