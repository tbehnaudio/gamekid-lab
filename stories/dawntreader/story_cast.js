/* story_cast.js - STORY (Dawn Treader). The crew on deck, the wheel, Goldwater and the island of voices.
   All wording is ours: it retells the voyage, it does not quote it. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const T = G.talk, O = G.OBJECTS;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const lucy = t => say(t, 'LUCY');
  const NAME = { right: 'EAST', left: 'WEST', up: 'NORTH', down: 'SOUTH' };

  /* ---------------- the deck ---------------- */
  T.drinian = async () => {
    const f = F();
    if (!f.briefed) {
      await say('Your Majesty. You want the chart, I think. Sit down. This is the whole trick of it.', 'DRINIAN');
      await say('The wind first. It is the arrow at the top of the screen. Run before it and she flies. Cross it and she grumbles. Head into it, and the men row. Rowers drink.', 'DRINIAN');
      await say('We carry twelve barrels. Ten hard strokes empty one. When the barrels are dry we turn back, and that is not a figure of speech.', 'DRINIAN');
      await say('You will see only a few leagues around the ship. Whatever you pass, I put on the chart. Open it any time from the menu.', 'DRINIAN');
      await say('Rynelf says the gulls are flying south-east, and gulls do not go that far for nothing. Take the wheel, Majesty. Make for land.', 'DRINIAN');
      f.briefed = true; G.unlock('quest'); G.autosave();
      G.toast('GOAL UPDATED');
      return;
    }
    await say('The wheel is yours when you want it. South-east, and mind the wind. It turns more often than you would like.', 'DRINIAN');
  };
  T.rynelf = () => say('Gulls, Majesty. South-east, in the afternoon. A bird does not go to sea to look at nothing. And when the wind turns, the count at the top of the screen tells you when.', 'RYNELF');
  T.caspian = async () => {
    await say('Seven lords went east, one at a time, after my uncle took the throne. None came back. I gave my word to find out where they stopped.', 'CASPIAN');
    await say('I did not say what I would do when I found out. I think that is why I keep sailing.', 'CASPIAN');
  };
  T.reep = () => say('East. It is all I have ever wanted to say, and it is the whole of my plan. A mouse does not need more than a direction and a good sword.', 'REEPICHEEP');
  T.edmund = () => say('I was a king once. The sea is the only throne that can drown the person sitting on it. I find that restful, actually.', 'EDMUND');
  T.eustace = () => say('I have decided not to complain until Tuesday. Is it Tuesday? Nobody on this ship keeps a calendar, which says a great deal about the ship.', 'EUSTACE');

  /* the wheel */
  O['deck:4,3'] = async () => {
    const f = F();
    if (!f.briefed) { await say('The great wheel. Captain Drinian has one hand on it and one eye on me.'); await say('"A word first, Majesty," he said, without turning round.', 'DRINIAN'); return; }
    if (f.sea) { await say('The wheel is where I left it. The ship is, for now, somewhere else.'); return; }
    const i = await G.ask(['TAKE THE HELM', 'NOT YET'], { x: 70, y: 70, w: 86, rows: 2, cancel: false });
    if (i === 0) { await say('Drinian stepped aside. The wood was warm from his hands, and a good deal bigger than I had expected.'); await G.takeHelm(); }
  };
  O['deck:8,3'] = () => say('The mast. The sail above it is purple, with a gold dragon where a plainer ship would have a patch.');
  O['deck:1,1'] = O['deck:2,1'] = () => say('The cabin Caspian gave me. The bed is tiny and the window looks at nothing but sea, and I wouldn\'t trade it for any palace.');
  O['deck:1,5'] = O['deck:7,5'] = () => say('A water barrel, tight as a drum. Eleven others like it. It is strange how much you can love a barrel.');

  /* ---------------- Goldwater ---------------- */
  G.scenes = {};
  G.scenes.goldwaterLanding = async () => {
    const f = F();
    if (f.gw) return;
    f.gw = true;
    await say('The beach was the quiet sort. Caspian, Edmund and Reepicheep had rowed ahead and stood in a hollow farther up, looking at something.');
    await lucy('What is it?');
  };
  const pool = async () => {
    const f = F();
    if (!f.statue) { await say('A pool, so still it looked like a sheet of glass. The bottom was clear to the last pebble, and on it, something that looked like a man.'); await say('I stepped closer and the sand squeaked. Nothing else in the hollow made a sound.'); return; }
    await say('I did not put so much as a finger near it. The water shone as if it were proud of itself.');
  };
  const statue = async () => {
    const f = F();
    await say('A man lay at the bottom, curled on his side, belt and boots and cloak and every fold of it. All gold, hair to heels. Not painted. Not gilded. Changed.');
    await say('"A lord of Narnia, I think," Caspian had said, quietly. "Or someone who wore their clothes."');
    await say('Whatever the water touches, it makes into gold. I went cold from my hair to my sandals, and was not at all sorry to stay on dry sand.');
    if (!f.statue) { f.statue = true; G.unlock('pool'); G.autosave(); }
  };
  O['deathwater:4,2'] = O['deathwater:5,2'] = O['deathwater:6,2'] = O['deathwater:4,3'] = O['deathwater:6,3'] = O['deathwater:4,4'] = O['deathwater:5,4'] = O['deathwater:6,4'] = pool;
  O['deathwater:5,3'] = statue;

  T.dwcaspian = async () => {
    const f = F();
    if (!f.statue) { await say('Take a look at the pool, Lucy. Carefully. Do not let your sleeve hang in it.', 'CASPIAN'); return; }
    if (f.quarrel) { await say('We take nothing from here. Not a pebble. Back to the ship when you are ready.', 'CASPIAN'); return; }
    await say('I dipped the tip of my spear in. Look what came out.', 'CASPIAN');
    await say('He held up a spear that shone like the sun and was heavy as lead. The tip had been gold for no longer than a breath.');
    await say('Do you see what this means? An island of gold. Narnia never need worry again. I claim it. Today. In the name of the crown.', 'CASPIAN');
    await say('The crown is not you, Caspian. And we found it together, so you cannot just claim it.', 'EDMUND');
    await say('I am the king, Edmund.', 'CASPIAN');
    await say('The voices got louder and uglier. I could feel a hot, hungry thing in the air, as if the pool were listening.');
    const i = await G.ask(['STOP THIS', 'IT IS ONLY GOLD', 'WHOSE ISLAND IS IT?'], { x: 54, y: 62, w: 100, rows: 3, cancel: false });
    if (i === 0) await lucy('Stop! Both of you. Listen to how you sound!');
    else if (i === 1) await lucy('It is only gold. There is so much of it. Is it worth this?');
    else await lucy('Whose island is it? Because it does not seem to belong to either of you.');
    await say('Then I saw something on the ridge above us. A great shape, bright as sunrise, big as a hill, with a mane like a field in wind. It looked at us once, and was gone.');
    await say('Nobody had been breathing. Caspian was the first to let go of the spear. It rolled in the sand, glinting, and nobody wanted it.');
    await say('I think we have been fools. This place makes you want things. We will not stay. And we will not take anything away, not even a pebble. The name stays: Goldwater.', 'CASPIAN');
    f.quarrel = true; f.pool = true; G.autosave();
    G.toast('GOLDWATER LEFT ALONE');
  };
  T.dwedmund = () => say('I know what it is to want a thing so badly you stop being yourself. I would rather not watch Caspian learn it.', 'EDMUND');
  T.dwreep = () => say('Gold? A mouse would rather have a favourable wind and a clear sky. You cannot eat the one and you cannot sail on the other.', 'REEPICHEEP');

  /* ---------------- the island of voices: the end of the chapter ---------------- */
  G.scenes.voicesLanding = async () => {
    const f = F();
    if (f.done) return;
    await say('The beach was an ordinary beach. White sand, a ridge of green, a long way from anywhere. And on the sand, a line of footprints with nobody in them.');
    await say('Somebody coughed.');
    await say('Don\'t look at them. Pretend we are not here.', 'A VOICE');
    await say('We are not here. That is the entire problem.', 'ANOTHER VOICE');
    await lucy('Hello? I can see your footprints. I just cannot see you.');
    await say('You can hear us? Then we are rescued! Or it is the other thing. Which is it?', 'A VOICE');
    await say('Speak to us. Anyone. Anyone at all. It has been very dull.', 'ANOTHER VOICE');
    await say('A whole island of people who were not there, and every one of them eager to talk. I felt, to my surprise, that the sea had not carried us farther east. It had carried us somewhere else.');
    f.done = true; f.voices = true; G.unlock('voices');
    const n = G.dayNow(), w = f.water;
    let end;
    if (f.retreats === 0 && w >= 6) end = { title: 'SMOOTH SAILING', text: 'Day ' + n + ' and ' + w + ' barrels to spare. We read the wind, and the wind did most of the work.' };
    else if (w >= 3) end = { title: 'THIRSTY WORK', text: 'Day ' + n + ' and ' + w + ' barrels left. The rowing was heavy, and every barrel mattered. But we are here.' };
    else end = { title: 'JUST ENOUGH', text: 'Day ' + n + ' and ' + w + ' barrels left, which is almost none. We turned our back to the wind, and the wind did not forgive us. We are here, though.' };
    if (f.retreats) end.text += ' (Turned back ' + f.retreats + ' time' + (f.retreats > 1 ? 's' : '') + '.)';
    G.S.ending = end; G.autosave();
    await G.showChapterCard();
  };
  T.voice1 = async () => { await say('Oh, it is you again. Have you seen my feet? I had them when I woke up. Nobody believes me.', 'VOICE'); };
  T.voice2 = async () => { await say('Keep quiet! The Magician said not to talk to strangers. He said it so firmly. And then he made us invisible, which I think was personal.', 'VOICE'); };
  T.voice3 = async () => { await say('There is a house on the hill. Ask the Magician. He will say he is busy. He is always busy, mostly with us.', 'VOICE'); };
  O['voices:2,2'] = O['voices:4,3'] = O['voices:8,3'] = O['voices:5,4'] = () => say('Footprints, pressed into the sand as if someone had just stepped there. The sand is still settling.');
})();
