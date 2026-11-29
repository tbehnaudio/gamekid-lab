/* story_judging.js - STORY (Chili Cook-Off). The tasting and the endings.
   The rule of the room: every judge votes for the chili he or she loves, and goes back for seconds of
   it. So poison in a pot lands on the judges who love that pot, and they lose their vote.
     Mayor DeLuca     votes Earl      (votes Bernadette if you returned his campaign pin)
     Father Mulroney  votes Earl      (votes Bernadette if you gave him the altar wine)
     Mrs. Kline       votes Bernadette
     You              vote as you choose, if Mr. Pruitt let you judge
   Most votes wins. A tie goes to Earl (Pruitt's cousin), unless Earl was disqualified. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const me = t => say(t, 'AGNES');
  const POT = { earl: 'BIG EARL\'S INFERNO', bern: 'SISTER BERNADETTE\'S BEANS', marge: 'MARGE\'S MYSTERY' };

  G.scenes = {};
  G.scenes.judging = async function () {
    const f = F(), P = f.poison;
    await G.fadeOut(); G.audio.music('tense'); await G.fadeIn();
    await say('The three pots sit side by side. The hall goes so quiet you can hear the roof drip.');

    const judges = [
      { who: 'MAYOR DELUCA', vote: f.pin ? 'bern' : 'earl' },
      { who: 'FATHER MULRONEY', vote: f.wine ? 'bern' : 'earl' },
      { who: 'MRS. KLINE', vote: 'bern' }
    ];
    const votes = { earl: 0, bern: 0, marge: 0 };
    let sick = 0;

    for (const j of judges) {
      await say(j.who + ' tastes all three, takes a long pause, and goes back for seconds of ' + POT[j.vote] + '.');
      const tainted = P[j.vote];
      if (tainted === 'prune') {
        await say(j.who + ' goes pale, clutches a stomach, and leaves the room at a very fast walk.');
        sick++;
      } else if (tainted === 'rat') {
        await say(j.who + ' sits down suddenly. Then lies down. Sister Frances calls an ambulance, and everyone prays very hard.');
        sick++;
      } else votes[j.vote]++;
    }
    if (P.marge === 'prune' || P.marge === 'rat') await say('Nobody goes back for seconds of Marge\'s pot, so the poison is wasted. Marge returns from the powder room, none the wiser.');

    if (f.judge) {
      await say('Now it is your turn, Mother Agnes. Pruitt hands you a spoon and a score card.', 'PRUITT');
      const v = await G.ask(['EARL\'S INFERNO', 'BERNADETTE\'S BEANS', 'MARGE\'S MYSTERY'], { x: 20, y: 40, w: 136, rows: 3, cancel: false });
      const pick = ['earl', 'bern', 'marge'][v];
      votes[pick]++;
      await me('The Lord sees every spoon. And so, Mr. Pruitt, do I.');
    }

    const disq = P.earl === 'rat';
    const top = Math.max(votes.earl, votes.bern, votes.marge);
    const tied = Object.keys(votes).filter(k => votes[k] === top);
    let winner;
    if (top === 0) winner = disq ? 'bern' : 'earl';
    else if (tied.length === 1) winner = tied[0];
    else winner = (tied.includes('earl') && !disq) ? 'earl' : (tied.includes('bern') ? 'bern' : tied[0]);

    await say('Pruitt counts the score cards. Earl ' + votes.earl + ', Bernadette ' + votes.bern + ', Marge ' + votes.marge + '.' + (sick ? ' ' + sick + ' judge' + (sick > 1 ? 's' : '') + ' unavailable.' : ''), 'PRUITT');
    if (tied.length > 1 && top > 0) await say('A tie! In a tie, the organizer decides.', 'PRUITT');
    if (disq) await say('And Earl\'s pot is being examined by the police. Disqualified!', 'PRUITT');
    await say('The winner of the forty-first annual St. Brigid Chili Cook-Off is... ' + POT[winner] + '!', 'PRUITT');

    let end;
    if (winner === 'bern' && P.earl === 'rat') end = { title: 'THE SINNER', text: 'Bernadette wins the roof fund, and nobody can prove a thing. Mother Agnes lights forty candles. She will need them.' };
    else if (winner === 'bern' && P.earl === 'prune') end = { title: 'THE FIRM HAND', text: 'The roof will be fixed. Two judges are very unwell, but everyone agrees it was probably the beans, or the Lord.' };
    else if (winner === 'bern' && f.judge) end = { title: 'THE HOLY JUDGE', text: 'A fourth spoon and a clean conscience. The roof will be fixed, and the Lord looks on with a very small smile.' };
    else if (winner === 'bern') end = { title: 'SMALL KINDNESSES', text: 'A lost pin, a bottle of wine, and a world of goodwill. The roof gets fixed, and no one was hurt. Miracles do happen.' };
    else if (winner === 'earl') end = { title: 'NO MIRACLE', text: 'Big Earl lifts the trophy. The roof leaks on. Mother Agnes offers it up, and it is a large offering.' };
    else end = { title: 'DARK HORSE', text: 'Marge returns from the powder room to a trophy and a very confused look. Nobody knows what is in her pot, including Marge.' };

    await say(end.text);
    G.S.ending = end; f.done = true;
    G.autosave();
    await G.showChapterCard();
  };
})();
