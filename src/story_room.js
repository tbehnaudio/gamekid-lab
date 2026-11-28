/* story_room.js - STORY. Scout's hideout (map 'room'): things to examine, and the hat.
   The hat is a story flag (flags.hat). The engine knows nothing about it: this file only
   swaps the player's look (G.STYLES) and wraps the applyFlags hook so a saved game keeps it. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const O = G.OBJECTS;
  const F = () => G.S.flags;
  const say = t => G.say(t);

  const look = () => { G.player.style = G.STYLES[F().hat ? 'scout_hat' : 'scout']; };
  const baseApply = S.applyFlags;
  S.applyFlags = function () { baseApply(); look(); };

  /* the hat stand */
  O['room:9,4'] = async () => {
    if (!F().hat) {
      await say('A stand crowded with hats. One is tall and teal, and exactly my size.');
      if (await G.ask(['PUT HAT ON', 'LEAVE IT'], { y: 40, w: 72 }) === 0) {
        F().hat = true; look();
        await say('It fits. Now I look like somebody with plans.');
      }
    } else {
      await say('I am wearing the tall teal hat. It feels good up here.');
      if (await G.ask(['HAT OFF', 'KEEP IT ON'], { y: 40, w: 72 }) === 0) {
        F().hat = false; look();
        await say('I hang it back on the stand where it lives.');
      }
    }
  };

  /* the great computer (back wall) and its console */
  const screens = [
    'The great computer fills the whole wall and hums to itself.',
    'Tiny lines race across this screen. I think it is thinking.',
    'One screen shows a map of a town shaped like no town I know.',
    'This screen says one word over and over, and I cannot pronounce it.'
  ];
  for (let x = 2; x <= 9; x++) O['room:' + x + ',0'] = () => say(screens[(x - 2) % screens.length]);
  const keys = ['A hundred keys and not one of them has a label.', 'Little lights blink in an order I almost understand.'];
  for (let x = 3; x <= 8; x++) O['room:' + x + ',1'] = () => say(keys[x % 2]);

  /* west wall: tools and gear */
  const tools = ['Tools in rows, each one hung on its own hook.', 'A hammer, a wrench and a saw with a bent tooth.', 'Every handle is worn smooth right where my hand goes.'];
  [1, 3, 5].forEach((y, i) => { O['room:1,' + y] = () => say(tools[i]); });
  O['room:1,2'] = () => say('My slingshot, my wooden sword, and a pop-gun on a string.');
  O['room:1,4'] = () => say('Jem says these are not real weapons. Jem has never been in here.');

  /* east wall: oddities, plus a few more on the floor */
  O['room:10,1'] = () => say('A jar with something small and green floating in it.');
  O['room:10,2'] = () => say('A pocket watch with no hands. It ticks anyway.');
  O['room:10,3'] = () => say('A crystal that stays warm even when the room is cold.');
  O['room:2,7'] = () => say('A glass orb on a stand. Something inside drifts, slow as smoke.');
  O['room:10,7'] = O['room:10,8'] = () => say('My bed. The blanket is still rumpled from the morning.');
})();
