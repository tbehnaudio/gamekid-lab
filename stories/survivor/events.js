/* events.js - STORY (Survivor). Two things, both data:
   EVENTS  the events on the host's Events tab: their stages, and what each stage shows (further down). The page draws these.
   STEPS   the order of steps for every kind of event the schedule can hold, as the show runs it: the reference the stages
           were cut from (the host page no longer plays these lists one press a step; it uses EVENTS).
   One line is one step: to add or change a step, add or change a line.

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
      ['Bring in the jury (after the merge)', 'note', 'The jury walks in after the tribe sits: the Tribal event\'s own button. Before the merge there is none.'],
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
      ['The items, one at a time', 'note', 'Some are covered. An advantage can be among them. Run by the Auction event (built 2026-12-13).'],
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
      ['Bring in the jury', 'note', 'The jury walks in: the Final Tribal event (built 2026-12-13).'],
      ['Opening statements', 'say', 'Finalists, your opening statements.'],
      ['The jury asks', 'note', 'Each juror speaks or asks in turn. The host does not question anyone tonight.'],
      ['Closing statements', 'say', 'Finalists, your closing statements.'],
      ['The jury votes for a winner', 'note', 'Jurors vote FOR a player, not against: the Final Tribal event.'],
      ['Send them back to camp', 'release']
    ],
    votes: [['Read the votes for the winner', 'note', 'Read aloud on the call. The winner is the Sole Survivor.']],
    other: [['Do it', 'note', 'Something of your own.']]
  };
  /* THE EVENTS THE HOST CAN FIRE, AS DATA (Tom, 2026-12-08: "all the systems of the game are not unique one offs ... create a
     framework and that way we can tune things and add things very easily"; "the structure of the game is coded with data").
     One entry is one event on the host's Events tab; the page (crew.js, renderEvents) draws whatever is written here.

     An event:  id, name, icon, and
       leaves   who "bring them in" leaves behind, by where they stand (out, leave, exile, sit)
       ready    when its later stages can be used at all (a named condition); without it, any time
       stays    its trail does not reset while this still holds, even when "ready" has stopped
       trip     which group on the map is this event's (a named finder)
       free     true: the stages are picked by hand; the page never steps on to the next one by itself
       over     an extra reason the finished trail resets;   reset  what else is cleared when it does
       locked   an extra panel shown while a stage is still locked
     A stage:  id, name, and
       early    true: open even before the event is "ready" (the stage that gets them there, or sets it up)
       any      true: open without the stages before it being done (the fire-lighting ceremony: nobody sits till it is over)
       arrive   true: it is done once the event is "ready", however they came
       doneWhen a named condition that alone says whether it is done
       undo     what Back a step also takes back
       blocked  [a named condition, the words shown in place of the controls while it holds]
       controls the standard controls, top to bottom (below);  or  panel: the name of a hand-built one (crew.js, EVPANEL)
     A control ({ c: its kind }); when: a named condition, or a list of them, that must all hold ("!" in front: must not):
       status   where the event's group is now
       who      of: 'tribes' (everyone, or one tribe)  |  a named list of players, kept in key (as: 'chips' or 'seg')
       where    place: 'arena' (the host picks) | 'tribal' | 'exile' | 'auction' (the oval)
       how      Cinematic or Snap
       left     who is left behind and why; a tap adds them
       option   a pick from a named list, kept in key
       line     words: text (fixed) or line (a named, worked-out one); hint: true for the small grey kind
       button   label, do: a named action, needs: a named condition, or a list (the button is off without it)
       text     a typed line kept in key (id, ph: the grey words in it)
     Every name (conditions, finders, lists, lines, actions, panels) is a function in crew.js: EVIS, EVTRIP, EVFROM, EVLINE, EVDO,
     EVPANEL. tools/check_survivor_events.js checks the shape; tests/events_data_test.py checks every name exists. */
  const BRING = place => [
    { c: 'status' },
    { c: 'who', of: 'tribes', when: '!trip' },
    { c: 'where', place, when: '!trip' },
    { c: 'how', when: '!trip' },
    { c: 'left', when: '!trip' },
    { c: 'button', label: 'Bring them in', id: 'evbring', do: 'bringIn', needs: 'someoneToBring', when: '!trip' },
    { c: 'line', line: 'onTheWay', hint: true, when: 'trip' }
  ];
  const HOME = [
    { c: 'line', line: 'whoWon', id: 'givenstat', when: 'prizesGiven' },
    { c: 'status' },
    { c: 'how', when: 'canSendHome' },
    { c: 'button', label: '⛵ Send them home', id: 'release', do: 'sendHome', when: 'tripThere' },
    { c: 'button', label: '🚶 Let them roam', id: 'evroam', cls: 'quiet', do: 'letRoam', when: 'tripThere' },
    { c: 'button', label: '⛵ Send them home', id: 'evback', do: 'sendRoamersHome', when: ['!trip', 'roamersOut'] },
    { c: 'line', line: 'nobodyOut', hint: true, when: ['!trip', '!roamersOut'] }
  ];
  const EVENTS = [
    { id: 'opening', name: 'The opening', icon: '🎬', leaves: ['out', 'leave', 'jury'], trip: 'opening', over: 'openingOver', stages: [
      { id: 'do', name: 'Play the opening', controls: [
        { c: 'line', line: 'maroonPlace', hint: true },
        { c: 'button', label: '🎬 Play the opening', id: 'evopening', do: 'playOpening' }] },
      { id: 'home', name: 'Send home', controls: HOME }] },
    { id: 'challenge', name: 'Challenge', icon: '🏆', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'atChallenge', trip: 'challenge', reset: 'challenge', stages: [
      { id: 'setup', name: 'Set up', early: true, panel: 'challengeSetup' },
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('arena') },
      /* SIT OUT (Tom, 2026-12-14, 14:39 to 14:41): the host taps who sits out, to even the tribes. Ticked by itself, and so skipped, when the
         tribes playing are even; still open to tap (an advantage, a penalty). A no-show is simply not there. */
      { id: 'sit', name: 'Sit out', early: true, any: true, optional: true, doneWhen: 'tribesEven', panel: 'sitOut' },   // optional: never holds up Play
      { id: 'play', name: 'Play', doneWhen: 'playDone', panel: 'challengePlay' },   // (ticked by itself when the game is played on the call)   // the game that plugs in (challenges.js; Tom, 2026-12-11)
      { id: 'result', name: 'Who won', undo: 'challengeResult', panel: 'challengeResult' },
      { id: 'home', name: 'Send home', controls: HOME }] },
    { id: 'tribal', name: 'Tribal Council', icon: '🔥', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'tribalSeated', stays: 'onTribalSet', trip: 'event', locked: 'tribalTorches', stages: [
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('tribal') },
      /* THE FIRE-LIGHTING CEREMONY (Tom, 2026-12-14, 11:02 and 11:06, "A": its own stage): a tribe's first Tribal, or anyone new with an unlit
         torch; ticked by itself, and so skipped, once every torch there is lit (they stay lit till snuffed, 10:53) */
      { id: 'light', name: 'Light the torches', early: true, any: true, doneWhen: 'torchesLit', panel: 'lightTorches' },
      { id: 'talk', name: 'Talk', controls: [
        { c: 'button', label: '⚖️ Bring in the jury', id: 'evjuryin', do: 'juryIn', when: 'juryAway' },   // after the tribe sits (2026-12-04; built 2026-12-13)
        { c: 'button', label: 'Done talking ›', id: 'evtalkdone', do: 'talkDone' }] },
      { id: 'fire', name: 'Fire-making', panel: 'fireMaking' },   // at the final four, if the season's rule is on (2026-12-13, 16:31 to 16:33; built 22:19)
      { id: 'vote', name: 'Vote', undo: 'tribalVote', panel: 'tribalVote' },
      { id: 'read', name: 'Read the votes', undo: 'tribalRead', panel: 'tribalRead' },
      { id: 'home', name: 'Send home', controls: HOME }] },
    /* THE FINAL TRIBAL (Tom, 2026-12-13, 16:28 to 16:30: its own event, built from Tribal's pieces; "that sounds like how the show does it").
       The finalists are seated; the jury walks in; the three rounds (opening statements, the jury's turn, closing statements); the jury
       votes FOR a finalist; the votes are read on the spot; a tie goes the show's way (20:34); the winner is crowned. */
    { id: 'finaltc', name: 'Final Tribal', icon: '👑', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'tribalSeated', stays: 'onTribalSet', trip: 'event', stages: [
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('tribal') },
      { id: 'jury', name: 'The jury', controls: [
        { c: 'line', line: 'juryLine', id: 'juryline' },
        { c: 'button', label: '⚖️ Bring in the jury', id: 'evjuryin2', do: 'juryIn', when: 'juryAway' }] },
      { id: 'talk', name: 'Three rounds', controls: [
        { c: 'button', label: 'Opening statements', id: 'evr1', do: 'roundOpen' },
        { c: 'button', label: 'The jury\'s turn', id: 'evr2', do: 'roundJury' },
        { c: 'button', label: 'Closing statements', id: 'evr3', do: 'roundClose' }] },
      { id: 'vote', name: 'The jury votes', undo: 'tribalVote', panel: 'finalVote' },
      { id: 'read', name: 'Read and crown', undo: 'tribalRead', panel: 'finalRead' },
      { id: 'home', name: 'Send home', controls: HOME }] },
    /* THE AUCTION (Tom, 2026-12-13, 12:56 to 13:05 and 20:32 to 20:44): run by its event, at the oval. Everyone gets the same money (500);
       the host puts one lot at a time on the table, bare or under a platter, opens the bidding and says SOLD; tap A bids 20 more, hold A goes all
       in; a platter is opened in front of everyone; left-over money is worth nothing. The auction ends when he says. */
    { id: 'auction', name: 'Auction', icon: '💰', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'gathered', trip: 'event', stages: [
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('auction') },
      { id: 'money', name: 'The money', controls: [
        { c: 'line', line: 'auctionMoney', id: 'aumoney' },
        { c: 'button', label: '💰 Hand out the money', id: 'aumoneybtn', do: 'auctionMoney', when: '!auctionPaid' }] },
      { id: 'lots', name: 'The lots', panel: 'auctionLots' },
      { id: 'home', name: 'Send home', controls: HOME }] },
    { id: 'exile', name: 'Exile', icon: '🏝️', leaves: ['out', 'leave', 'exile', 'jury'], free: true, stages: [
      /* EVENTS ALWAYS CLOSE (Tom, 2026-12-13, 13:28 to 13:31: "we never would just leave an event open ended"): sending is a loop that ends once
         they are there, and bringing them back is a loop of its own. Nothing stays ticked while they are away; being on Exile is where they are. */
      { id: 'send', name: 'Send to Exile', early: true, blocked: ['!exilePlace', 'There is no Exile on this set.'], controls: [
        { c: 'who', of: 'canBeExiled', key: 'who', as: 'chips', id: 'exwho', attr: 'data-exile' },
        { c: 'where', place: 'exile' },
        { c: 'how' },
        { c: 'text', key: 'clue', id: 'exclue', ph: 'The clue', when: 'picked:who' },   // a crate waits there: a pot, a machete, flint and this clue (2026-12-14, 15:22)
        { c: 'line', line: 'onExile', id: 'exstat', when: 'someoneOnExile' },
        { c: 'button', label: '🏝️ Send to Exile', id: 'exsend', do: 'exileSend', needs: ['picked:who', 'clueTyped'] }] },
      /* CAN'T DECIDE (Tom, 2026-12-14, 15:26 and 2026-12-15): usually the tribe agrees and tells the host. Only if they can't: a BALLOT (the
         host picks who votes and who can go; each votes on their own screen; most votes goes; a tie is his call) or DRAW ROCKS. */
      { id: 'decide', name: "Can't decide", early: true, blocked: ['!exilePlace', 'There is no Exile on this set.'], panel: 'exileDecide' },
      { id: 'back', name: 'Rejoin', doneWhen: 'never', controls: [
        { c: 'who', of: 'onExile', key: 'back', as: 'seg', id: 'exbackwho' },
        { c: 'line', line: 'isOnExile', id: 'exstat', when: 'picked:back' },
        { c: 'option', label: 'To where', from: 'rejoinPlaces', key: 'to', first: 'camp', id: 'exto', when: 'picked:back' },
        { c: 'how', when: 'picked:back' },
        { c: 'button', label: 'Rejoin', id: 'exback', do: 'exileBack', when: 'picked:back' },
        { c: 'line', text: 'Nobody is on Exile.', hint: true, when: '!picked:back' }] }] },
    /* THE JOURNEY (Tom, 2026-12-11, 03:37 to 05:48): who goes, by boat to the sandbank; there a game that plugs in (challenges.js): today
       risk your vote with the dig. Stages are picked by hand, in any order (Tom, 05:50: "I can show the host in any order"). */
    { id: 'journey', name: 'Journey', icon: '⛵', leaves: ['out', 'leave', 'exile', 'jury'], free: true, stages: [
      { id: 'send', name: 'Who goes', early: true, panel: 'journeySend' },   // (no tick that stays while they are away: events always close, 2026-12-13)
      { id: 'game', name: 'The game', early: true, panel: 'journeyGame' },
      { id: 'back', name: 'Back to camp', early: true, panel: 'journeyBack' }] },
    { id: 'mail', name: 'Tree mail', icon: '🌴✉', stages: [{ id: 'do', name: 'Tree mail', panel: 'treeMail' }] },
    /* THE SWAP (Tom, 2026-12-11, 14:05 to 14:22: "They still drop it ... and then they draw a new one from a bag"; "It needs to be random";
       "Yes, start the build"). The merge's steps, for a swap: bring them in; drop your buffs; hand out buffs (wrapped, dealt at random and
       evenly over the tribes; each player opens their own and the colour inside is their new tribe; once all are open the tribes are the
       new ones); send them home, each to their new camp. */
    { id: 'swap', name: 'Swap', icon: '🔀', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'gathered', trip: 'event', reset: 'swap', stages: [
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('arena') },
      { id: 'drop', name: 'Drop your buffs', early: true, panel: 'mergeDrop' },
      { id: 'buffs', name: 'Hand out buffs', early: true, doneWhen: 'swapDone', panel: 'swapBuffs' },
      { id: 'home', name: 'Send home', controls: HOME }] },
    /* THE MERGE (Tom, 2026-12-11, 08:54 to 08:59: "The host moves them"; "that would be an event"; "another thing in the little timeline there
       for handing out new buffs"; the colour "will stay a secret, and then they'll know ... what camp they're all going to"). Four steps:
       bring them in; drop your buffs (they come off, and lie where each player stood for the host to collect); hand out buffs (wrapped;
       each player opens their own, and only then sees the colour; once all are open they are one tribe); to the new camp (the host picks
       the camp beach and sends them home to it). The players name the tribe among themselves; the host types it in (Settings). */
    { id: 'merge', name: 'Merge', icon: '🤝', leaves: ['out', 'leave', 'exile', 'journey', 'jury'], ready: 'gathered', trip: 'event', stages: [
      { id: 'in', name: 'Bring them in', early: true, arrive: true, controls: BRING('arena') },
      { id: 'drop', name: 'Drop your buffs', early: true, panel: 'mergeDrop' },
      { id: 'buffs', name: 'Hand out buffs', early: true, doneWhen: 'buffsOpen', panel: 'mergeBuffs' },
      { id: 'camp', name: 'To the new camp', early: true, controls: [
        { c: 'option', label: 'The camp', from: 'campBeaches', key: 'camp', first: 0, id: 'mergecamp' },
        { c: 'status' },
        { c: 'how', when: 'canSendHome' },
        { c: 'button', label: '⛵ Send them to the new camp', id: 'mergesend', do: 'sendHome', when: 'tripThere' },
        { c: 'button', label: '⛵ Send them to the new camp', id: 'mergeback', do: 'sendRoamersHome', when: ['!trip', 'roamersOut'] },
        { c: 'line', line: 'nobodyOut', hint: true, when: ['!trip', '!roamersOut'] }] },
      { id: 'gear', name: 'Their things', early: true, panel: 'mergeGear' }] },   // what each tribe carried, moved to the merge camp (Tom, 2026-12-13, 07:19)
    /* THE GAMES (Tom, 2026-12-14, 06:51: "Maybe we should have just like a category in events to store the individual games"): every game that
       plugs in, on its own, so the host can run or try one without the event it usually lives in. Fire-making runs right here with any two;
       a challenge game or a journey game opens its own event with the game already picked. */
    { id: 'games', name: 'Games', icon: '🎮', free: true, stages: [
      { id: 'list', name: 'The games', early: true, panel: 'gamesList' }] }
  ];
  const CONTROLS = ['status', 'who', 'where', 'how', 'left', 'option', 'line', 'button', 'text'];
  /* WHERE A PLAYER STANDS (Tom, 2026-12-08): each standing and the host's words for it. An event's "leaves" names these. */
  const STANDINGS = { in: 'In the game', out: 'Voted out', leave: 'On leave', exile: 'On Exile', journey: 'On a journey', jury: 'On the jury', sit: 'Sitting out' };   // (jury: 2026-12-13, voted out after the merge, at Ponderosa)   // (journey: 2026-12-13, events always close)
  /* THE USUAL PLACES an event gathers at: [the boat stop, its name for the host, the words on the players' screens, the area it holds them in] */
  const PLACES = [['MANA OVAL', 'Challenge area', 'THE CHALLENGE', 'MANA: CHALLENGE FIELD'], ['MANA TRIBAL', 'Tribal Council', 'TRIBAL COUNCIL', 'MANA: TRIBAL COUNCIL'], ['MANA OVAL', 'The oval', 'THE AUCTION', 'MANA: THE OVAL']];   // [boat stop, name, title, the area it holds them in (2026-12-14: "the host is still saying what area everyone's intended on going to")]   // (the oval: the auction's ground, Tom 2026-12-13, 20:44)
  /* A CHALLENGE'S PRIZES: the three boxes they are sorted into, and the trips that can be won */
  const PRIZE_BOXES = [['hand', 'Handed over'], ['camp', 'At camp'], ['trip', 'A trip away']];
  const TRIPS = [['trip:feast', 'Feast'], ['trip:picnic', 'Picnic'], ['trip:night', 'Night away']];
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
  const api = { STEPS, EVENTS, CONTROLS, STANDINGS, PLACES, PRIZE_BOXES, TRIPS, readingOrder, stepsOf: kind => STEPS[kind] || STEPS.other };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SURVIVOR_EVENTS = api;
})(typeof window !== 'undefined' ? window : globalThis);
