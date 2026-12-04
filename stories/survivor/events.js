/* events.js - STORY (Survivor). THE ORDER OF STEPS for every kind of event the schedule can hold, as the show runs it.
   The one place these lists live. The host's timeline (crew.js, the Control room) plays whichever list belongs to
   the event he picks, one press a step. One line is one step: to add or change a step, add or change a line.

   Where each order comes from is written in stories/survivor/DESIGN.md, "The order of steps". Steps marked
   call: true are not from a source: they are our choice (mostly because the show does them off camera).

   A step:  [ what the host reads on his button, what pressing it does, a detail for it ]
     cut      a cut scene on every player's screen:            'TITLE' or 'TITLE|SECOND LINE'
     gather   bring them to a place, walked and locked:        'challenge' or 'tribal'  (who: everyone, or the tribe he picked)
     call     start the group call (audio only; a mock for now)
     say      the host's line, shown to the players he holds:  the words (he can also type his own)
     vote     open the voting: he sends players to the booth one at a time, in any order
     tally    put the votes in the order they will be read
     read     read the votes, one press each
     out      the vote is final: the player's torch is snuffed
     swap     deal everyone into new tribes
     release  walk them out and send them back to camp
     note     something the host does himself for now (nothing in the game moves): the detail says what */
(function (root) {
  'use strict';
  const CHALLENGE = what => [
    ['Tree mail', 'cut', 'TREE MAIL|A CHALLENGE IS COMING'],
    ['Gather at the challenge', 'gather', 'challenge'],
    ['Start the group call', 'call'],
    ['"Come on in"', 'cut', 'COME ON IN'],
    ['Explain the challenge', 'say', 'Here is how today\'s challenge works.'],
    ['"Want to know what you are playing for?"', 'say', 'Want to know what you are playing for? ' + what],
    ['Sit-outs, if the tribes are uneven', 'note', 'A bigger tribe sits players out to even the numbers. Nobody sits out two in a row.'],
    ['"Survivors ready? Go!"', 'cut', 'SURVIVORS READY?|GO!'],
    ['The challenge is played', 'note', 'The challenge games are not built yet. Run it on the call.'],
    ['Announce the result', 'say', 'We have a winner.'],
    ['Send them back to camp', 'release']
  ];
  const STEPS = {
    mail: [['Tree mail', 'cut', 'TREE MAIL|SOMETHING WAITS AT CAMP']],
    reward: CHALLENGE('Reward.'),
    immunity: CHALLENGE('Immunity. Lose, and it is Tribal Council, where somebody will be voted out.'),
    both: CHALLENGE('Reward, and immunity.'),
    finalimm: CHALLENGE('The last immunity of the game.'),
    camp: [['Everyone is at camp', 'note', 'Free time. Nothing to start.']],
    tribal: [
      ['Gather at Tribal Council', 'gather', 'tribal'],
      ['Start the group call', 'call'],
      ['Torches: "fire represents life"', 'say', 'Behind each of you is a torch. In this game fire represents life. When your fire is gone, so are you.'],
      ['Bring in the jury (after the merge)', 'note', 'The jury is not built yet. Before the merge there is none.'],
      ['Begin the questioning', 'say', 'Let\'s talk about what happened at camp.'],
      ['"It is time to vote"', 'vote'],
      ['"I\'ll go tally the votes"', 'tally'],
      ['Ask for idols', 'say', 'If anybody has an idol and wants to play it, now is the time.'],
      ['Read the votes', 'read'],
      ['"The tribe has spoken"', 'out'],
      ['Send them back to camp', 'release']
    ],
    swap: [
      ['Gather everyone', 'gather', 'challenge'],
      ['Start the group call', 'call'],
      ['"Drop your buffs"', 'cut', 'DROP YOUR BUFFS|WE ARE SWITCHING TRIBES'],
      ['Deal the new tribes', 'swap'],
      ['Send them to their new camps', 'release']
    ],
    merge: [
      ['Gather everyone', 'gather', 'challenge'],
      ['Start the group call', 'call'],
      ['"Drop your buffs"', 'cut', 'DROP YOUR BUFFS|YOU ARE MERGED'],
      ['One tribe, one buff, one camp', 'note', 'Merging the tribes into one is not built yet.', true],
      ['The merge feast', 'note', 'A reward meal for everyone.', true],
      ['Send them back to camp', 'release']
    ],
    journey: [
      ['Tree mail: who goes', 'cut', 'TREE MAIL|ONE FROM EACH TRIBE'],
      ['The boat takes them away', 'note', 'Sending a few players off alone is not built yet.', true],
      ['The choice: risk your vote', 'note', 'Each decides alone. Risk the vote for an advantage, or keep it.'],
      ['Back to camp', 'note', 'They return and say what they like about it.']
    ],
    auction: [
      ['Gather everyone', 'gather', 'challenge'],
      ['Start the group call', 'call'],
      ['The rules, and the money', 'say', 'Everybody has the same money. Bidding is in set steps. The auction ends without warning.'],
      ['The items, one at a time', 'note', 'Some are covered. An advantage can be among them. The auction is not built yet.'],
      ['Send them back to camp', 'release']
    ],
    fire: [
      ['Gather at Tribal Council', 'gather', 'tribal'],
      ['Start the group call', 'call'],
      ['The immunity winner chooses', 'note', 'One player goes with the winner to the end. The other two make fire.'],
      ['Fire-making', 'note', 'First to burn through the rope. The game for it is not built yet.'],
      ['"The tribe has spoken"', 'cut', 'THE TRIBE HAS SPOKEN'],
      ['Send them back to camp', 'release']
    ],
    finaltc: [
      ['Gather at Tribal Council', 'gather', 'tribal'],
      ['Start the group call', 'call'],
      ['Bring in the jury', 'note', 'The jury is not built yet.'],
      ['Opening statements', 'say', 'Finalists, your opening statements.'],
      ['The jury asks', 'note', 'Each juror speaks or asks in turn. The host does not question anyone tonight.'],
      ['Closing statements', 'say', 'Finalists, your closing statements.'],
      ['The jury votes for a winner', 'note', 'Jurors vote FOR a player, not against. The jury vote is not built yet.'],
      ['Send them back to camp', 'release']
    ],
    votes: [['Read the votes for the winner', 'note', 'Read aloud on the call. The winner is the Sole Survivor.']],
    other: [['Do it', 'note', 'Something of your own.']]
  };
  /* THE ORDER THE VOTES ARE READ IN. The show's host puts them in order for suspense: the top two are kept level for
     as long as possible and the deciding vote comes last; once the result is certain the rest stay unread.
     votes: [{ by, for, ... }]  ->  { order: the votes to read, in order; out: who goes, or null on a tie; unread: how many are left unread; tie: [names] } */
  function readingOrder(votes) {
    const n = {}; votes.forEach(v => { n[v.for] = (n[v.for] || 0) + 1; });
    const rank = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1));
    if (!rank.length) return { order: [], out: null, unread: 0, tie: [], all: [], seal: -1 };
    const top = rank[0], second = rank[1] || null, of = name => votes.filter(v => v.for === name);
    const tie = rank.filter(k => n[k] === n[top]);
    const order = []; rank.slice(2).reverse().forEach(k => order.push(...of(k)));     // stray votes first, fewest first
    const A = of(top), B = second ? of(second) : [];
    for (let i = 0; i < Math.max(A.length, B.length); i++) { if (B[i]) order.push(B[i]); if (A[i]) order.push(A[i]); }   // level, level, level... then the ones that decide it
    if (tie.length > 1) return { order, out: null, unread: 0, tie, all: order.slice(), seal: order.length - 1 };
    let a = 0, most = 0, rest = []; const seen = {};                       // stop reading at the vote that makes it certain: nobody could catch up even with every unread vote
    for (let i = 0; i < order.length; i++) {
      const f = order[i].for; seen[f] = (seen[f] || 0) + 1; if (f === top) a = seen[f]; else most = Math.max(most, seen[f]);
      if (a > most + (order.length - 1 - i)) { rest = order.splice(i + 1); break; }
    }
    /* all: every vote in reading order, the ones that stay unread last; seal: which vote makes it certain (the host sees them
       all and is shown where to stop: Tom, 2026-12-04) */
    return { order, out: top, unread: rest.length, tie: [], all: order.concat(rest), seal: order.length - 1 };
  }
  const api = { STEPS, readingOrder, stepsOf: kind => STEPS[kind] || STEPS.other };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SURVIVOR_EVENTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
