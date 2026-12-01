/* data.js - STORY (Dawn Treader), Chapter 6 "The Long Sail": the maps (the ship's deck, the sea chart and two
   islands), the people, the journal and the goal text. All wording is ours. */
(function () {
  'use strict';
  const G = window.G;
  const F = () => G.S.flags;
  G.talk = {};
  G.OBJECTS = {};

  const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
  const fill = (m, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; };
  const put = (m, x, y, ch) => { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; };
  const rows = (id, name, music, list) => ({ id, w: list[0].length, h: list.length, t: list.map(r => r.split('')), name, music });

  /* ---------------- the sea chart ---------------- */
  G.SEA = { w: 34, h: 26, start: { x: 6, y: 11 }, harbors: { '15,3': 'deathwater', '15,4': 'deathwater', '26,17': 'voices', '26,18': 'voices' } };
  function buildSea() {
    const W = G.SEA.w, H = G.SEA.h, m = grid(W, H, '~');
    fill(m, 0, 5, 5, 11, 'L'); fill(m, 0, 5, 3, 4, 'R'); fill(m, 0, 13, 3, 3, 'R'); fill(m, 5, 7, 1, 7, 'S'); fill(m, 4, 15, 1, 1, 'S');  // Dragon Island, behind us
    fill(m, 11, 0, 1, 9, 'w'); fill(m, 11, 12, 1, 14, 'w');                                                                                // the first reef, with a gap
    [[9, 6], [8, 15], [9, 18], [14, 13], [14, 21], [13, 8], [16, 11], [16, 17], [19, 22], [18, 12]].forEach(([x, y]) => put(m, x, y, 'r'));  // rocks
    fill(m, 15, 14, 2, 1, 'w'); fill(m, 17, 15, 1, 3, 'w'); fill(m, 13, 18, 3, 1, 'w'); fill(m, 14, 4, 1, 1, 'w');
    fill(m, 17, 2, 6, 4, 'L'); fill(m, 18, 1, 3, 1, 'R'); fill(m, 16, 3, 1, 2, 'S'); fill(m, 17, 6, 6, 1, 'S'); fill(m, 23, 3, 1, 3, 'S');    // Goldwater island
    put(m, 15, 3, 'H'); put(m, 15, 4, 'H');
    fill(m, 21, 8, 1, 5, 'w'); fill(m, 21, 15, 1, 11, 'w');                                                                                // the second reef, with a gap
    fill(m, 24, 9, 3, 1, 'w'); put(m, 25, 6, 'r'); put(m, 23, 19, 'r'); fill(m, 24, 20, 2, 1, 'w'); put(m, 29, 11, 'r'); fill(m, 31, 8, 2, 1, 'w'); put(m, 24, 14, 'r');
    fill(m, 28, 15, 6, 7, 'L'); fill(m, 27, 16, 1, 5, 'S'); fill(m, 28, 22, 5, 1, 'S'); fill(m, 28, 14, 4, 1, 'S');                          // the island of voices
    put(m, 26, 17, 'H'); put(m, 26, 18, 'H');
    return { id: 'sea', w: W, h: H, t: m, name: 'THE EASTERN SEA', music: 'sea' };
  }

  G.buildMaps = function () {
    const deck = rows('deck', 'THE DAWN TREADER', 'deck', [
      '############',
      '#TT________#',
      '#__________#',
      '#___K___M__#',
      '#__________#',
      '#b_____b___#',
      '############']);
    const deathwater = rows('deathwater', 'GOLDWATER', 'isle', [
      'ffffffffffff',
      'fggggggggggf',
      'fgggooogggff',
      'fgggoGoggggf',
      'fgggoooggggf',
      'fggggggggggf',
      'sgggggggggff',
      'eesssssssfff']);
    const voices = rows('voices', 'ISLAND OF VOICES', 'isle', [
      'ffffffffffff',
      'fgggggggggff',
      'fgpgggfggggf',
      'fgggpgggpggf',
      'fggggpgggggf',
      'sgggggggggff',
      'sssggggggfff',
      'eesssssssfff']);
    return { deck, sea: buildSea(), deathwater, voices };
  };
  G.WARPS = { deck: [], sea: [], deathwater: [], voices: [] };

  const go = k => () => G.talk[k]();
  /* free-standing furniture drawn as tiles: it becomes objects when the story starts, so the Map Table can move it (src/map_edits.js, G.liftFurniture). The sea and the shore stay tiles. */
  G.FURNITURE = [
    { map: 'deck', tiles: 'K', floor: '_' },
    { map: 'deck', tiles: 'M', floor: '_' },
    { map: 'deck', tiles: 'TT', floor: '_' },
    { map: 'deck', tiles: 'b', floor: '_' }
  ];
  G.NPC_DEFS = [
    { id: 'drinian',   map: 'deck', x: 3,  y: 3, dir: 'right', style: 'drinian',    talk: go('drinian') },
    { id: 'rynelf',    map: 'deck', x: 10, y: 2, dir: 'left',  style: 'rynelf',     talk: go('rynelf') },
    { id: 'caspian',   map: 'deck', x: 5,  y: 5, dir: 'up',    style: 'caspian',    talk: go('caspian') },
    { id: 'reep',      map: 'deck', x: 9,  y: 5, dir: 'left',  style: 'reepicheep', talk: go('reep') },
    { id: 'edmund',    map: 'deck', x: 3,  y: 5, dir: 'right', style: 'edmund',     talk: go('edmund') },
    { id: 'eustace',   map: 'deck', x: 6,  y: 1, dir: 'down',  style: 'eustace',    talk: go('eustace') },
    { id: 'serpent',   map: 'sea',  x: 0,  y: 0, dir: 'left',  style: 'serpent',    hidden: true },
    { id: 'dwcaspian', map: 'deathwater', x: 8, y: 4, dir: 'left', style: 'caspian',    talk: go('dwcaspian') },
    { id: 'dwedmund',  map: 'deathwater', x: 8, y: 2, dir: 'left', style: 'edmund',     talk: go('dwedmund') },
    { id: 'dwreep',    map: 'deathwater', x: 3, y: 5, dir: 'right', style: 'reepicheep', talk: go('dwreep') },
    { id: 'voice1',    map: 'voices', x: 3, y: 3, dir: 'down', style: 'voice', talk: go('voice1') },
    { id: 'voice2',    map: 'voices', x: 7, y: 4, dir: 'down', style: 'voice', talk: go('voice2') },
    { id: 'voice3',    map: 'voices', x: 5, y: 6, dir: 'down', style: 'voice', talk: go('voice3') }
  ];

  const day = () => Math.floor(F().steps / 5) + 1;
  G.JOURNAL = [
    { id: 'quest', title: 'The Voyage', text: 'We sail east from Dragon Island, after seven lords who went this way and were never seen again. Caspian will not turn back, and neither will Reepicheep.' },
    { id: 'wind', title: 'Wind and Water', text: 'The wind is shown by an arrow at the top. Sail the way it blows and the ship barely costs us a thing. Across it costs some. Against it the men row, and rowing drinks the water barrels. When the barrels are dry we turn back.' },
    { id: 'chart', title: 'The Chart', text: 'We only see a few leagues around the ship. What we pass stays on the chart: open CHART in the menu. A buoy beside an island means a place to land.' },
    { id: 'pool', title: 'Goldwater', text: 'A still pool that turns whatever touches it into gold. A man lay in it, and he was gold from his hair to his boots.' },
    { id: 'serpent', title: 'The Serpent', text: 'Something huge, green and patient, in the water behind Goldwater. It follows the ship.' },
    { id: 'voices', title: 'The Island of Voices', text: 'The beach has footprints and nobody walking in them. Somebody here is chattering and cannot be seen.' }
  ];
  G.goalText = function (f) {
    if (f.done) return 'Chapter 6 complete. Land and listen. The voices are still talking.';
    if (!f.briefed) return 'Talk to Captain Drinian at the helm.';
    if (!f.sea) return 'Take the helm and sail east. Press A at the wheel.';
    return 'Sail the chart to the Island of the Voices. Mind the wind and the water. Day ' + day() + ', water ' + f.water + '.';
  };
})();
