/* story_cast.js - STORY (Chili Cook-Off). What each person says. Mother Agnes speaks in gentle Catholic
   vagaries: warm, pious and never quite saying what she means. What people let you do depends on the
   mask you are wearing (see story_wardrobe.js) and what you carry (see story_items.js). */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const T = G.talk;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const me = t => say(t, 'AGNES');
  const mask = () => S.mask();

  /* ---------------- Mr. Pruitt, the organizer ---------------- */
  T.pruitt = async function () {
    const f = F();
    if (f.done) { await say('Best cook-off in years. Do mind the roof on your way out.', 'PRUITT'); return; }
    if (!f.pruitt) {
      await say('Welcome, Sister! The forty-first annual cook-off begins when I say so, and not one minute before.', 'PRUITT');
      await me('The Lord keeps perfect time, Mr. Pruitt. The roof, regrettably, does not.');
      await say('Three judges, three pots, one winner. Talk to me when you want the tasting to start.', 'PRUITT');
      f.pruitt = true; ['mission', 'pruitt', 'judges'].forEach(G.unlock);
      return;
    }
    while (true) {
      const i = await G.ask(['ASK TO JUDGE', 'START JUDGING', 'LEAVE'], { x: 70, y: 4, w: 86, rows: 3 });
      if (i < 0 || i === 2) return;
      if (i === 0) await askJudge(); else if (await startJudging()) return;
    }
  };

  async function askJudge() {
    const f = F();
    if (f.judge) { await say('You are on the panel, Sister. Pick up a spoon and try not to look so holy.', 'PRUITT'); return; }
    if (mask() === 'bishop') {
      await say('Your... your Excellency! I had no idea the Diocese was sending someone.', 'PRUITT');
      await me('The Lord sends whom He sends, my son. Let us not trouble the chancery with details.');
      await say('A fourth judge! Of course! The panel is yours, Your Excellency. Please, take a spoon.', 'PRUITT');
      f.judge = true; G.toast('YOU ARE A JUDGE'); return;
    }
    const opts = ['QUOTE SCRIPTURE', 'OFFER A BLESSING'];
    if (S.has('glasses')) opts.push('RETURN GLASSES');
    opts.push('NEVERMIND');
    const i = await G.ask(opts, { x: 60, y: 4, w: 96, rows: opts.length });
    if (i < 0 || opts[i] === 'NEVERMIND') return;
    if (opts[i] === 'QUOTE SCRIPTURE') {
      await me('"To everything there is a season, Mr. Pruitt. A time to stir, and a time to taste."');
      await say('Very moving. The panel is full. Committee decision, Sister, I am so sorry.', 'PRUITT');
    } else if (opts[i] === 'OFFER A BLESSING') {
      await me('Bless you, my child, and bless your clipboard. And may all your measurements be true.');
      await say('Kind of you. But rules are rules. Three judges, no more. I have it in writing.', 'PRUITT');
      await say('I would write you in myself, but I cannot find my glasses to read the form.');
    } else {
      S.drop('glasses'); f.glassesGiven = true;
      await me('The Lord returns what is lost, Mr. Pruitt. Today He used my sleeve.');
      await say('My glasses! I have been squinting for an hour! Sister, I owe you a great deal.', 'PRUITT');
      await say('A fourth judge is not strictly against the rules. Not if I can read them. Take a spoon.', 'PRUITT');
      f.judge = true; G.toast('YOU ARE A JUDGE');
    }
  }

  async function startJudging() {
    const i = await G.ask(['BEGIN THE TASTING', 'NOT YET'], { x: 56, y: 4, w: 100, rows: 2 });
    if (i !== 0) return false;
    await say('Ladies and gentlemen! Judges! Take your spoons!', 'PRUITT');
    await G.scenes.judging();
    return true;
  }

  /* ---------------- the cooks ---------------- */
  T.earl = async function () {
    const f = F();
    if (f.done) { await say('That was a RIGGED contest!', 'EARL'); return; }
    if (f.earlGone) { await say('Cousin Hollis had better have good news. I do NOT leave my pot.', 'EARL'); return; }
    if (mask() === 'doctor') {
      await say('Health inspector?! Today?! My kitchen is clean enough to eat off of!', 'EARL');
      await me('The Department insists that every cook wash their hands at the back sink. For the entire length of a hymn.');
      await say('A hymn?! Fine, fine. Do not touch anything! I am going!', 'EARL');
      await say('Earl stomps off toward the stage, scrubbing his hands as he goes.');
      f.earlGone = true; G.unlock('earl'); S.applyFlags(); return;
    }
    if (mask() === 'bandit') { await say('Nice bandana, Sister! I would offer you a taste, but it would kill you. Literally.', 'EARL'); return; }
    const i = await G.ask(['SAY PRUITT WANTS HIM', 'PRAISE HIS CHILI', 'LEAVE'], { x: 56, y: 4, w: 100, rows: 3 });
    if (i === 0) {
      await me('Mr. Earl, your cousin was asking after you, and the Lord was asking after your patience.');
      await say('News from a nun? Ha! Hollis would send an official. Nice try, Sister.', 'EARL');
      G.unlock('earl');
    } else if (i === 1) {
      await me('A fine pot, my son. It smells like a very warm sermon.');
      await say('That is the nicest thing anyone has said about it. Still not touching it.', 'EARL');
    }
  };

  T.bern = async function () {
    const f = F();
    if (f.done) { await say('Whatever happened, Mother, thank you for the roof. I think.', 'BERNADETTE'); return; }
    if (f.judge) { await say('You, a judge? My hands are shaking. Pray the beans do the talking, Mother.', 'BERNADETTE'); return; }
    await say('Mother Agnes! Pray for my beans. Three hours of simmering and a whole rosary of garlic.', 'BERNADETTE');
    await me('The Lord keeps His own counsel, child. But He rarely wastes good beans.');
  };

  /* ---------------- the judges ---------------- */
  T.mayor = async function () {
    const f = F();
    if (f.done) { await say('Politics and chili. Never trust either.', 'MAYOR'); return; }
    if (S.has('pin') && !f.pin) {
      const i = await G.ask(['RETURN HIS PIN', 'LEAVE'], { x: 70, y: 4, w: 86, rows: 2 });
      if (i === 0) {
        S.drop('pin'); f.pin = true;
        await say('My pin! Sister, you saved me! I cannot campaign without it!', 'MAYOR');
        await me('The Lord helps those who help the lost. And the lost, I find, often vote.');
        await say('If you recommend a chili, Sister, it is the least I can do. Who do you recommend?', 'MAYOR');
        await me('Sister Bernadette\'s, naturally. Pray over it, and then taste it.');
        await say('Done! A white-bean chili it is.', 'MAYOR');
      }
      return;
    }
    if (f.pin) { await say('A white bean chili, I will remember. For the roof!', 'MAYOR'); return; }
    await say('I am a man of the people, Sister, and the people want heat. Big Earl\'s Inferno gets my vote.', 'MAYOR');
    await say('Funny, though. My campaign pin is missing. I\'d vote for the person who found it.');
    G.unlock('judges');
  };

  T.father = async function () {
    const f = F();
    if (f.done) { await say('Bless this mess, bless this hall.', 'FATHER'); return; }
    if (S.has('wine') && !f.wine) {
      const i = await G.ask(['OFFER THE WINE', 'LEAVE'], { x: 70, y: 4, w: 86, rows: 2 });
      if (i === 0) {
        S.drop('wine'); f.wine = true;
        await say('Altar wine! Lord, You provide even at a cook-off! A small glass for the nerves.', 'FATHER');
        await me('For the nerves, Father. And for the heart. Tell me, do you prefer beans?');
        await say('Beans have such humility. I have been unfair to beans! I shall taste them with an open heart.', 'FATHER');
      }
      return;
    }
    if (f.wine) { await say('Bernadette\'s beans, you say? How very Biblical.', 'FATHER'); return; }
    await say('I am a simple priest, Mother Agnes. I like my chili like my homilies: strong, and long.', 'FATHER');
    await say('Earl\'s Inferno has my vote. But a cheerful heart can be argued with.');
  };

  T.kline = async function () {
    if (F().done) { await say('I am writing about this. Every word.', 'KLINE'); return; }
    await say('I have judged chili in four states, Mother. I want balance, restraint, and a clean finish.', 'KLINE');
    await say('Earl\'s pot is a crime scene. Bernadette\'s beans are the only thing I have wanted to taste all day.');
    await me('The meek shall inherit the earth, Mrs. Kline, and, I hope, the roof fund.');
  };

  /* ---------------- everybody else ---------------- */
  T.dolores = async function () {
    const f = F();
    if (f.kitchen) { await say('Go on in, you two. Do not touch the good knives.', 'DOLORES'); return; }
    if (mask() === 'chef' || mask() === 'doctor') {
      await say(mask() === 'chef' ? 'Chef! I did not know you were joining us! Go right in.' : 'Inspector! Everything is spotless! Go right in, please!', 'DOLORES');
      f.kitchen = true; S.applyFlags(); G.toast('THE KITCHEN IS OPEN'); return;
    }
    await say('Kitchen is staff only, Mother. Not even the saints get past me without an apron.', 'DOLORES');
    await me('I understand. Dress for the occasion, as the lilies of the field do.');
    G.unlock('masks');
  };

  T.frances = async function () {
    const f = F();
    if (f.done) { await say('I saw it all. I will say a rosary.', 'FRANCES'); return; }
    if (f.suspicion >= 1) { await say('One time, Mother. That is all I will turn my head.', 'FRANCES'); return; }
    await say('I am monitoring the hall for mischief, Mother Agnes. You would be amazed what people do with a pot of chili.', 'FRANCES');
    await me('The Lord sees all, Sister Frances.');
    await say('So do I. Which is why I am standing here.', 'FRANCES');
    G.unlock('frances');
  };

  T.voss = async function () {
    await say('Marge went off to the powder room an hour ago. Her pot has been alone ever since.', 'VOSS');
    await say('And Earl! He bought a boat with his chili winnings, and then a second one. Do not trust a man with two boats.');
  };

  T.tommy = async function () {
    if (mask()) await say('Hey, who is that? Why are you wearing a funny face on top of your face?', 'TOMMY');
    else await say('Mom says the piano in the corner is out of tune. I think it is a terrible song, anyway.', 'TOMMY');
    await say('Nobody is allowed to change the music. But you are a nun, so maybe they would let you.', 'TOMMY');
    G.unlock('piano');
  };
})();
