/* story_items.js - STORY (Chili Cook-Off). Things to pick up in the closets, the pocket list in the BAG,
   the three pots (where poison goes) and Sister Frances's watchful eye.
   Save data: G.S.inv = [item ids]; flags.taken marks what has been picked up; flags.poison = what is in each pot. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const O = G.OBJECTS;
  const F = () => G.S.flags;
  const say = (t, o) => G.say(t, o);

  const ITEMS = {
    rosary:  { name: 'ROSARY',        text: 'Mother Agnes\'s rosary. Fifty-nine beads and one chili stain.' },
    glasses: { name: 'READING GLASSES', text: 'Mr. Pruitt\'s reading glasses, found among the coats. He will be glad to see them.' },
    pin:     { name: 'CAMPAIGN PIN',  text: 'A big button that says DELUCA FOR EVERYTHING. Mayor DeLuca would hate to lose it.' },
    rat:     { name: 'RAT POISON',    text: 'A box of rat poison from the janitor\'s shelf. The skull on the label is not subtle.', poison: true },
    prune:   { name: 'PRUNE JUICE',   text: 'A large jug of prune juice. The label says "regularity." Agnes reads it as a threat.', poison: true },
    wine:    { name: 'ALTAR WINE',    text: 'A bottle of altar wine, from the sacristy shelf. Father Mulroney is fond of it.' },
    holy:    { name: 'HOLY WATER',    text: 'A little bottle of holy water. Every chili could use a blessing.', poison: true }
  };
  S.items = ITEMS;
  S.has = id => G.S.inv.includes(id);
  S.take = id => { if (!S.has(id)) G.S.inv.push(id); };
  S.drop = id => { const i = G.S.inv.indexOf(id); if (i >= 0) G.S.inv.splice(i, 1); };
  S.carried = () => (G.S && G.S.inv ? G.S.inv : []).map(id => ITEMS[id]).filter(Boolean);

  /* something lying around that can be picked up once */
  function pickup(key, id, before, after) {
    O[key] = async () => {
      const f = F();
      if (f.taken[id]) { await say(after); return; }
      await say(before);
      f.taken[id] = true; S.take(id); G.audio.sfx('select'); G.toast('GOT: ' + ITEMS[id].name);
      if (id === 'rat' || id === 'prune') G.unlock('poison');
    };
  }
  const note = (key, text) => { O[key] = () => say(text); };

  /* ---------------- the cloakroom ---------------- */
  O['cloak:4,1'] = O['cloak:5,1'] = O['cloak:6,1'] = O['cloak:7,1'] = () => S.openMirror();
  pickup('cloak:1,1', 'glasses', 'A pair of reading glasses sits in a coat pocket. A tag says H. PRUITT. Agnes pockets them. "He would only lose them again."', 'Only coats now. The Lord returns what is lost, with a little help.');
  note('cloak:2,1', 'Coats that smell of mothballs and onions. Somebody has been here a long time.');
  pickup('cloak:1,3', 'pin', 'A coat with a very large button on the lapel: DELUCA FOR EVERYTHING. The Mayor must have forgotten it. Agnes unpins it gently.', 'The coat looks naked without its button.');
  note('cloak:2,3', 'An umbrella and a single glove. Even the glove is missing something.');

  /* ---------------- the janitor closet ---------------- */
  pickup('janitor:1,1', 'rat', 'A shelf of cleaning supplies and, tucked behind the mop soap, a box of RAT POISON. "Thou shalt not," Agnes murmurs, and takes it anyway.', 'The shelf looks emptier. Agnes feels a draft on her conscience.');
  note('janitor:2,1', 'A mop bucket, still wet. A sign taped inside reads: PRAY BEFORE YOU SCRUB.');
  note('janitor:3,1', 'Rags folded into squares, each one labeled in neat handwriting: FOR EMERGENCIES.');
  note('janitor:4,1', 'Another bucket. It holds a smaller bucket. Mysteries upon mysteries.');
  note('janitor:5,1', 'Light bulbs, a toilet plunger, and a statue of St. Anthony. He is in charge of lost things.');

  /* ---------------- the kitchen ---------------- */
  O['kitchen:1,1'] = O['kitchen:2,1'] = () => say('Six burners and a hundred onions waiting for a funeral.');
  O['kitchen:3,1'] = O['kitchen:4,1'] = O['kitchen:5,1'] = () => say('Cutting boards stacked like the Ten Commandments. One of them is cracked.');
  O['kitchen:6,1'] = O['kitchen:7,1'] = async () => {
    const f = F();
    if (f.taken.prune) { await say('Milk, eggs, and the memory of a jug of prune juice.'); return; }
    await say('The fridge hums. Behind the milk stands an enormous jug of prune juice. "For regularity," says the label. "For justice," says Agnes.');
    f.taken.prune = true; S.take('prune'); G.toast('GOT: PRUNE JUICE'); G.unlock('poison');
  };

  /* ---------------- the sacristy ---------------- */
  O['sacristy:1,1'] = O['sacristy:2,1'] = () => say('Vestments in every color of the church year. Agnes strokes a green one. Ordinary Time is her favorite.');
  pickup('sacristy:3,1', 'holy', 'The holy water font. Agnes fills a tiny bottle. "A blessing in a bottle is still a blessing."', 'The font is a little lower now. Nobody will notice.');
  pickup('sacristy:4,1', 'wine', 'On the shelf stands a bottle of altar wine, the good kind. Father Mulroney has been seen smiling at it. Agnes tucks it into her sleeve.', 'An empty spot on the shelf, and an empty feeling in Father Mulroney\'s heart, soon.');

  /* ---------------- hall furniture ---------------- */
  O['hall:2,9'] = O['hall:4,9'] = () => say('Earl\'s counter. A hand-lettered sign says: BIG EARL\'S INFERNO. ABANDON ALL HOPE.');
  O['hall:8,9'] = O['hall:10,9'] = () => say('Sister Bernadette\'s counter. A doily, a spoon, and a small statue of St. Brigid, keeping watch.');
  O['hall:14,9'] = O['hall:16,9'] = () => say('Marge\'s counter. Her apron hangs on a chair, and the station is empty. Nobody knows where Marge has gone.');
  [6, 7, 12, 13].forEach(x => { O['hall:' + x + ',12'] = () => say('Folding tables with paper tablecloths. A hundred paper bowls wait to be filled.'); });
  for (let x = 7; x <= 12; x++) O['hall:' + x + ',5'] = () => say('The judges\' table. Score cards, tasting spoons, and a lot of water. No one trusts the water.');

  /* ---------------- the pots ---------------- */
  const POTS = {
    earl:  { x: 3,  look: 'A cauldron of red chili. A skull made of peppers grins from the lid. The smell brings tears to your eyes.' },
    marge: { x: 15, look: 'A pot of something green and lumpy. Nobody has stirred it in some time. It makes small noises.' }
  };
  const potLine = { prune: 'PRUNE JUICE', rat: 'RAT POISON', holy: 'HOLY WATER' };

  async function caught() {
    const f = F();
    await say('"Mother Agnes," says Sister Frances quietly. "I have prayed over this, and I am very sorry."', { name: 'FRANCES' });
    await say('She marches you to the door, and every bottle in your sleeves goes with her.');
    await G.fadeOut();
    ['rat', 'prune', 'holy', 'wine'].forEach(S.drop);
    f.poison = { earl: null, marge: null }; f.suspicion = 0; f.taken.rat = f.taken.prune = f.taken.holy = f.taken.wine = false;
    G.loadMap('hall', 10, 12, 'up');
    await G.fadeIn();
    await say('Out in the cold, Agnes says a short prayer for forgiveness. Then a longer one for the bottles. Then she walks back in.');
  }
  S.caught = caught;

  /* Sister Frances watches the pots. A mask keeps her from knowing you. */
  async function watched() {
    const f = F();
    if (S.mask()) { await say('Sister Frances glances your way and sees a stranger. She goes back to her crossword.'); return false; }
    f.suspicion++; G.unlock('frances');
    if (f.suspicion >= 2) { await caught(); return true; }
    await say('"Mother Agnes?" Sister Frances is looking right at you. "I saw nothing. This once. I will be saying a rosary about it."', { name: 'FRANCES' });
    return false;
  }

  async function potMenu(key) {
    const f = F(), pot = POTS[key];
    while (true) {
      const poisons = G.S.inv.filter(id => ITEMS[id] && ITEMS[id].poison);
      const i = await G.ask(['LOOK', 'ADD SOMETHING', 'LEAVE'], { x: 84, y: 4, w: 72, rows: 3 });
      if (i < 0 || i === 2) return;
      if (i === 0) { await say(pot.look); if (f.poison[key]) await say('It does not look any different. That is the worrying part.'); continue; }
      if (!poisons.length) { await say('Agnes has nothing but a prayer to add. She says it anyway.'); continue; }
      const k = await G.ask(poisons.map(id => ITEMS[id].name).concat(['NEVERMIND']), { x: 60, y: 4, w: 96, rows: Math.min(poisons.length + 1, 5) });
      if (k < 0 || k === poisons.length) continue;
      const id = poisons[k];
      if (await watched()) return;
      S.drop(id); f.poison[key] = id;
      G.audio.sfx('heal');
      if (id === 'rat') await say('Agnes tips in the rat poison and stirs with the rosary. "Lord, forgive us both."');
      else if (id === 'prune') await say('Agnes pours in the prune juice and stirs. "Seek, and ye shall find," she says. "And soon."');
      else await say('Agnes sprinkles the holy water over the chili. It does not smoke. A small blessing, nothing more.');
      return;
    }
  }

  O['hall:3,9'] = async () => {
    if (!F().earlGone) { await say('Hands off the Inferno, Sister! Nobody touches Big Earl\'s pot!', { name: 'EARL' }); return; }
    await potMenu('earl');
  };
  O['hall:15,9'] = () => potMenu('marge');
  O['hall:9,9'] = () => say('"Not a grain, Mother. My beans are perfect and honest."', { name: 'BERNADETTE' });
})();
