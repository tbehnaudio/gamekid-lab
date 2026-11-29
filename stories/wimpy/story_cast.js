/* story_cast.js - STORY (Wimpy Kid). What everyone says, the two scores (POP and FRIEND), and the lunch tables.
   Greg narrates in his own head: lines with no name are his thoughts. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const T = G.talk, O = G.OBJECTS;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const greg = t => say(t, 'GREG');

  function pop(n) { const f = F(); f.pop = Math.max(0, Math.min(10, f.pop + n)); G.S.hp = f.pop; G.toast('POP ' + (n > 0 ? '+' : '') + n + '  =' + f.pop); }
  function friend(n) { const f = F(); f.friend = Math.max(0, f.friend + n); G.toast('FRIEND ' + (n > 0 ? '+' : '') + n + '  =' + f.friend); }

  /* ---------------- home ---------------- */
  T.mom = async function () {
    const f = F();
    if (f.mom) { await say('Have a wonderful first day, Gregory! Do not forget your journal.', 'MOM'); return; }
    await say('Good morning, Gregory! Your lunch is on the counter. I put a little note in it.', 'MOM');
    await say('A note. In my lunch. Every kid in the cafeteria will see it.');
    await say('And write in your journal! It is so healthy to put your feelings on paper.', 'MOM');
    await greg('It is a journal, Mom. Not a diary.');
    f.mom = true; G.unlock('journal'); G.unlock('rules');
  };

  T.rodrick = async function () {
    const f = F();
    const i = await G.ask(['ASK FOR ADVICE', 'ASK ABOUT HIS BAND', 'LEAVE'], { x: 60, y: 4, w: 96, rows: 3 });
    if (i === 0) {
      if (f.advice) { await say('I already told you. Walk like you were invited. Now go away.', 'RODRICK'); return; }
      await say('Fine. Two rules. One: walk like somebody invited you. Two: never carry your lunch where anyone can see it.', 'RODRICK');
      await say('That might actually work. Or it might be a trap. With Rodrick you never know.');
      f.advice = true; f.rodrick = true; G.unlock('rodrick'); pop(1);
    } else if (i === 1) {
      await say('It is called LOADED DIAPER. This week. Do not tell Mom.', 'RODRICK');
      await say('Last week it was a different name. Nobody told the drummer.');
      f.rodrick = true; G.unlock('rodrick');
    }
  };

  T.manny = async function () {
    const i = await G.ask(['PLAY WITH HIM', 'SHOO HIM AWAY'], { x: 60, y: 4, w: 96, rows: 2 });
    if (i === 0) await say('Yay! You be the monster and I will be the police! You are under arrest!', 'MANNY');
    else if (i === 1) await say('Mom! Greg said a bad word! He said "shoo!"', 'MANNY');
  };

  O['house:4,1'] = O['house:5,1'] = async () => {
    await say('My desk. The blank journal sits on top of a heap of homework from a grade I have already finished.');
    await greg('Day one. Everyone will be watching me. I need a plan.');
    G.unlock('journal');
  };
  O['house:3,0'] = async () => {
    const f = F();
    if (f.gel) { await say('My hair looks like a tidy haystack. Good enough.'); return; }
    await say('A bottle of gel. A very small amount goes a very long way. A very large amount goes a different way.');
    await say('I use the large amount. It looks like I have never lost an argument.');
    f.gel = true; G.unlock('gel'); pop(1);
  };
  O['house:1,1'] = O['house:2,1'] = O['house:1,2'] = O['house:2,2'] = () => say('My bed. A pillow, a blanket, and a lot of regret.');
  O['house:11,2'] = O['house:11,3'] = () => say('The kitchen table. Cereal, a note with my name on it, and a banana nobody asked for.');
  O['house:7,1'] = O['house:8,1'] = () => say('The kitchen counter. My lunch is in a paper bag with a note. I am pretending I do not see it.');

  /* ---------------- the street ---------------- */
  T.rowley = async function () {
    const f = F();
    await say('Greg! Greg! I made up a new game for the walk! We pretend the sidewalk is lava!', 'ROWLEY');
    await say('Rowley is wearing a cape. Nobody asked about the cape.');
    G.unlock('rowley');
    const i = await G.ask(['WALK WITH HIM', 'RUN AHEAD'], { x: 60, y: 4, w: 96, rows: 2, cancel: false });
    if (i === 0) {
      await greg('Okay. But we are not playing lava. I will just walk.');
      await say('Best day ever! I will take the cape off at the corner. Probably.', 'ROWLEY');
      friend(1);
    } else {
      await say('I sprint ahead without looking back. If anyone sees us together, I am a stranger.');
      await say('Greg? Greg, wait up!', 'ROWLEY');
      pop(1); friend(-1);
    }
    f.rowley = true; S.applyFlags(); G.autosave();
  };

  T.fregley = async function () {
    const f = F();
    if (f.fregley) { await say('Fregley is staring at a spot on the sidewalk. The spot is staring back.'); return; }
    const i = await G.ask(['SAY HI', 'DODGE HIM'], { x: 60, y: 4, w: 96, rows: 2, cancel: false });
    f.fregley = true; G.unlock('fregley');
    if (i === 0) {
      await greg('Hey, Fregley.');
      await say('Look at my toe. It has a very interesting shape. I will explain it to you for twenty minutes.', 'FREGLEY');
      await say('It was a long twenty minutes. A couple of kids saw. I will not be getting those minutes back.');
      pop(-1);
    } else {
      await say('I step into the road and walk around him as if he were a puddle. He does not notice. He rarely does.');
    }
  };

  O['street:12,4'] = () => say('A sign: WESTERN MIDDLE SCHOOL, EAST. UNDERNEATH, in marker: GOOD LUCK.');

  /* ---------------- the school ---------------- */
  T.norton = async function () {
    await say('Welcome, Mr. Heffley. Lunch is that way. Choose a seat and keep it. Seats have a way of becoming permanent.', 'MS. NORTON');
    G.unlock('tables');
  };
  T.gomez = async function () { await say('Tray, honey? Today is something shaped like a rectangle.', 'MRS. GOMEZ'); };
  T.bryce = async function () {
    if (F().pop >= 4) await say('Hey. Greg, right? Nice hair. We have a spare seat.', 'BRYCE');
    else await say('We are not looking for anyone. Try the other side of the room.', 'BRYCE');
  };
  T.chirag = async function () { await say('Hi! We are debating whether a hot dog is a sandwich. You can join us. You can pick a side.', 'CHIRAG'); };
  T.rowleyS = async function () { await say('Greg! Over here! I saved you the best seat! It is right next to me!', 'ROWLEY'); };

  async function sit(kind) {
    const f = F();
    const names = { cool: 'THE COOL TABLE', nerd: 'THE TABLE BY THE TRASH CANS', best: 'ROWLEY\'S TABLE' };
    const i = await G.ask(['SIT HERE', 'NOT YET'], { x: 70, y: 40, w: 86, rows: 2 });
    if (i !== 0) return;
    if (kind === 'cool' && f.pop < 4) {
      await say('That seat is taken, Heffley.', 'BRYCE');
      await greg('There are seven empty seats.');
      await say('Taken by seven people who are not here yet.', 'BRYCE');
      await say('I back away. I can feel my face deciding what color to be.');
      return;
    }
    let end;
    if (kind === 'cool') {
      end = { title: 'THE COOL TABLE', text: 'Nobody speaks to me, and nobody makes me leave. I have never felt so seen and so invisible. This is what success tastes like. It tastes like a rectangle.' };
      if (f.friend <= 0) end.text += ' Across the room, Rowley eats alone with his cape in his lap.';
    } else if (kind === 'nerd') {
      end = { title: 'THE KIND TABLE', text: 'Chirag explains the hot dog debate for the whole lunch. Nobody cares what I am wearing. It is peaceful, and it is a little humiliating how much I like it.' };
      pop(-1);
    } else {
      friend(1);
      end = { title: 'THE BEST FRIEND TABLE', text: 'Rowley is delighted. He has saved two seats and a napkin. I will not be popular today, but I will not be alone either. I will think about that later.' };
    }
    G.S.ending = end; f.done = true; G.autosave();
    await say(end.text);
    await G.showChapterCard();
  }
  O['school:13,6'] = O['school:14,6'] = () => sit('cool');
  O['school:3,8'] = O['school:4,8'] = () => sit('nerd');
  O['school:9,6'] = O['school:10,6'] = () => sit('best');
  for (let x = 1; x <= 8; x++) O['school:' + x + ',1'] = () => say('A locker with a combination lock. I have the combination somewhere. Probably.');
  for (let x = 11; x <= 18; x++) O['school:' + x + ',1'] = () => say('The lunch counter. Today\'s menu is on a sign: SOMETHING.');
})();
