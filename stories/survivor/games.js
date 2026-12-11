/* games.js - STORY (Survivor test island). THE GAMES: the list of challenges a host can pick from. The one list.

   A STARTER LIST, NOT A DECISION. Tom will plan the real games. These are the kinds of challenge the show keeps
   coming back to, each with one line on how it could play on the 8-bit console, so the host's side has something
   true to its shape to show (the Games tab, and "Which game" on a challenge in the Schedule tab: crew.js).
   status: 'idea' = not built.  'lab' = a game that already runs in the lab today.
   kind: what it asks of a player.  who: tribes, everyone alone, or two players.  mins: a rough length.
   use: where it fits (immunity, reward, journey, final). */
(function (root) {
  'use strict';
  const GAMES = [
    { id: 'tiles',   name: 'Tile hunt',          kind: 'Puzzle',    who: 'Tribes',         mins: 10, use: ['immunity', 'reward'], status: 'built', play: 'tiles', how: 'Tom’s game (2026-12-11). Ten blank tiles a tribe lie in a roped field. A caller on the perch sees the numbers and talks the tribe to them; once all ten are on the board, the order is called. First in order wins.' },
    { id: 'hold',    name: 'Hold on',            kind: 'Endurance', who: 'Everyone alone', mins: 15, use: ['immunity', 'final'],  status: 'idea', how: 'Everyone clings to a pole. A meter drifts and you tap to keep it in the green. It gets harder every minute. Last one on wins.' },
    { id: 'balance', name: 'Steady hand',        kind: 'Endurance', who: 'Everyone alone', mins: 12, use: ['immunity', 'final'],  status: 'idea', how: 'Keep a ball on a disc with small moves of the stick. The wind picks up. Drop it and you are out.' },
    { id: 'course',  name: 'Course and puzzle',  kind: 'Race',      who: 'Tribes',         mins: 10, use: ['immunity', 'reward'], status: 'idea', how: 'A side-on obstacle run, one player at a time. Each brings back a bag of pieces. Then the tribe solves the puzzle together.' },
    { id: 'slide',   name: 'Slide puzzle',       kind: 'Puzzle',    who: 'Everyone alone', mins: 8,  use: ['immunity', 'reward', 'final'], status: 'idea', how: 'Slide the tiles until the tribe mark is whole. First to finish wins.' },
    { id: 'memory',  name: 'Follow the signs',   kind: 'Memory',    who: 'Everyone alone', mins: 8,  use: ['immunity', 'reward'], status: 'idea', how: 'The host shows a row of signs, then hides it. Repeat it. One wrong and you are out. The row grows each round.' },
    { id: 'toss',    name: 'Ring toss',          kind: 'Skill',     who: 'Tribes',         mins: 8,  use: ['reward', 'immunity'], status: 'idea', how: 'A swinging aim and a power bar. Land your rings on the posts before the other tribe.' },
    { id: 'cups',    name: 'Cups',               kind: 'Skill',     who: 'Tribes',         mins: 10, use: ['reward'],             status: 'idea', how: 'Tom’s cups-and-ball game. Bounce the ball into the cups, one at a time. Rules to come from Tom.' },
    { id: 'maze',    name: 'The caller',         kind: 'Race',      who: 'Tribes',         mins: 10, use: ['immunity', 'reward'], status: 'idea', how: 'One player sees the maze from above and calls the way. The others cannot see the walls. It runs on voice.' },
    { id: 'quiz',    name: 'How well do you know them', kind: 'Quiz', who: 'Everyone alone', mins: 10, use: ['reward', 'immunity'], status: 'idea', how: 'Questions about the cast, answered in secret. Right answers knock other players down a step.' },
    { id: 'fire',    name: 'Fire-making',        kind: 'Skill',     who: 'Two players',    mins: 6,  use: ['final'],              status: 'idea', how: 'Strike the flint in rhythm. Feed the flame at the right moments. Burn through the rope first.' },
    { id: 'gamble',  name: 'Risk your vote: the dig', kind: 'Luck', who: 'Everyone alone', mins: 5,  use: ['journey'],            status: 'built', play: 'dig', how: 'On a journey. Keep your vote, or risk it for an advantage. Each player chooses in secret.' },
    { id: 'four',    name: 'Four in a row',      kind: 'Duel',      who: 'Two players',    mins: 6,  use: ['journey', 'reward'],  status: 'lab',  how: 'Two seats, live moves, people can watch. It already runs in the Dev Room, so it could be the first duel here.' }
  ];
  const USE = { reward: ['reward'], immunity: ['immunity'], both: ['immunity', 'reward'], finalimm: ['final', 'immunity'], fire: ['final'], journey: ['journey'] };   // which games fit which event of the schedule
  const api = { GAMES, game: id => GAMES.find(g => g.id === id) || null, fits: kind => { const u = USE[kind]; return u ? GAMES.filter(g => g.use.some(k => u.includes(k))) : []; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SURVIVOR_GAMES = api;
})(typeof window !== 'undefined' ? window : globalThis);
