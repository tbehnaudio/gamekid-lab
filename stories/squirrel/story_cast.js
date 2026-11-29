/* story_cast.js - STORY (Squirrel Noir). The desk, the street, the four squirrels and the end of the chapter.
   Each squirrel likes one approach, hates another and is neutral on the third. The liked approach earns a true
   clue and +1 affinity; the hated one earns a lie and -1; the neutral one earns a lie and no grudge. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const T = G.talk, O = G.OBJECTS;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const sadie = t => say(t, 'SADIE');
  const aff = (k, n) => { const f = F(); f.aff[k] = Math.max(-2, Math.min(2, f.aff[k] + n)); };

  /* ---------------- the office ---------------- */
  O['office:2,2'] = O['office:3,2'] = async () => {
    const f = F();
    if (f.note) { await say('My desk. The note says what it said before: "Cornelius Pine is not missing. Ask on Main."'); return; }
    await say('A note, half under a blotter. Typed on thin pawn-shop paper, no name.');
    await say('"Cornelius Pine is not missing. Ask on Main."');
    await sadie('The man was not on my books. Which meant somebody wanted him to be.');
    f.note = true; G.unlock('note'); G.unlock('rules'); G.autosave();
  };
  O['office:1,1'] = () => say('The filing cabinet. Cases I solved and cases that solved me. The bottom drawer holds a bottle and one glass.');
  O['office:7,1'] = () => say('The coat tree. A trench coat, a fedora, and a lot of hooks with nothing on them.');
  O['office:2,0'] = O['office:7,0'] = () => say('The window is all rain and neon. The whole city is crying, or pretending to.');

  /* ---------------- Main Street ---------------- */
  O['street:8,2'] = () => say('The Hollow Log. A sign over the door: ABSOLUTELY NO QUESTIONS AFTER MIDNIGHT. It is a quarter past.');
  O['street:19,2'] = () => say('Filbert\'s Pawn. The window is full of things people thought they would never sell.');
  O['street:30,2'] = () => say('The Starlight Theater. A poster shows a torch singer in a purple dress. VIOLET HAZEL, ONE NIGHT ONLY. It has said that for a year.');
  O['street:14,3'] = O['street:25,3'] = () => say('A lamppost. The light flickers like it is trying to remember something.');
  O['street:12,4'] = O['street:34,4'] = () => say('A crate marked FRAGILE. Something inside clinks, and then holds its breath.');

  const APPROACH = {
    SWEET: 'I put on my gentlest voice. "You are a squirrel who knows how to keep a secret. I admire that."',
    TOUGH: 'I leaned in. "I have had a long night, and you are about to make it longer."',
    STRAIGHT: '"Cornelius Pine. What do you know?" I said, and not one word more.'
  };

  async function talkTo(key) {
    const q = G.SQUIRRELS[key], f = F();
    if (f.clue[key] === 'true') { await say('I told you what I know, Burrow. Do not push your luck.', q.name); return; }
    if (!f.clue[key]) await say(q.greet, q.name);
    const i = await G.ask(['SWEET', 'TOUGH', 'STRAIGHT', 'LEAVE'], { x: 84, y: 4, w: 72, rows: 4 });
    if (i < 0 || i === 3) return;
    const a = ['SWEET', 'TOUGH', 'STRAIGHT'][i];
    await say(APPROACH[a]);
    if (a === q.likes) {
      f.clue[key] = 'true'; f.learned[key] = true; aff(key, 1);
      await say(q.truth, q.name);
      G.toast('A TRUE CLUE'); G.unlock(key);
    } else {
      if (f.clue[key] !== 'true') f.clue[key] = 'lie';
      if (a === q.hates) { f.learned[key] = true; aff(key, -1); await say('Is that how you do it, Burrow? Then you are talking to the wrong squirrel.', q.name); }
      await say(q.lie, q.name);
      await say('A lie. A good one, but a lie. I could feel the lie sitting in the room like a third squirrel.');
      G.toast(a === q.hates ? 'THEY HATED THAT' : 'NOT QUITE'); G.unlock(key);
    }
    G.autosave();
  }
  ['chestnut', 'filbert', 'violet', 'hickory'].forEach(k => { T[k] = () => talkTo(k); });

  /* ---------------- the end of the chapter ---------------- */
  G.scenes = {};
  G.scenes.ending = async function () {
    const f = F(), n = G.clueCount();
    await say('Back at the office, the rain tapped on the glass like it wanted something from me.');
    await say('I laid out what I had on the desk: ' + n + ' true thing' + (n === 1 ? '' : 's') + ' and a pile of lies.');
    let end;
    if (n >= 3) end = { title: 'HOT TIP', text: 'Hat box, green scarf, blue feathers, a chipmunk on ice. The pieces do not fit yet, but every one of them is real. Tomorrow I find Cornelius.' };
    else if (n === 2) end = { title: 'WARM LEAD', text: 'Two true things in a city of liars. That is a start. It is also how every bad night begins.' };
    else end = { title: 'COLD TRAIL', text: 'A whole street of squirrels and not a straight answer among them. They know something. So do I: I asked it wrong.' };
    G.S.ending = end; f.done = true; G.autosave();
    await say(end.text);
    await G.showChapterCard();
  };
})();
