#!/usr/bin/env node
/* check_survivor_drawers.js - SURVIVE's three drawers (stories/survivor/DRAWERS.md).
   Numbers live in catalog.js, rules in the rules files, pictures in the picture files. A RULES FILE NEVER DRAWS.
   This fails if one of the rules files below puts a dot on a screen. Measuring text is not drawing.
   Run: node tools/check_survivor_drawers.js */
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'stories', 'survivor');
const RULES = ['data.js', 'game_body.js', 'game_fire.js', 'game_fishing.js', 'game_journal.js', 'game_hammock.js', 'game_bounds.js', 'game_pair.js', 'auction_set.js', 'game_firemake.js', 'game_places.js', 'hut_room.js', 'game_play.js', 'challenges.js', 'crew.js', 'crew_bots.js', 'crew_score.js', 'cast.js', 'world.js', 'moves.js', 'game_swim.js', 'game_dive.js', 'game_raft.js'];
const PICTURES = ['story_art.js', 'crew_paint.js'];
/* what counts as drawing: a canvas call that leaves a mark, or one of the engine's pens */
const DRAWS = [
  /\.(?:fillRect|strokeRect|clearRect|drawImage|fillText|strokeText|putImageData|createRadialGradient|createLinearGradient)\s*\(/,
  /\.(?:moveTo|lineTo|arc)\s*\(\s*[\w.(-]/, /\.(?:fill|stroke|beginPath)\s*\(\s*\)/,
  /\bG\.(?:rect|text|px|drawPerson|drawDetailed)\s*\(/,
  /\b(?:p|pen)\.(?:px|rect|line)\s*\(/,
];
const noComments = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
let bad = 0, lines = 0;
RULES.forEach(f => {
  const p = path.join(DIR, f); if (!fs.existsSync(p)) { console.log('MISSING ' + f); bad++; return; }
  noComments(fs.readFileSync(p, 'utf8')).split('\n').forEach((l, i) => { lines++;
    if (DRAWS.some(r => r.test(l))) { bad++; console.log('DRAWS  ' + f + ':' + (i + 1) + '  ' + l.trim().slice(0, 90)); } });
});
PICTURES.forEach(f => { if (!fs.existsSync(path.join(DIR, f))) { console.log('MISSING ' + f); bad++; } });
if (bad) { console.log('\nFAILED: ' + bad + ' place(s). A rules file never draws: move the picture to ' + PICTURES.join(' or ') + '.'); process.exit(1); }
console.log('Survivor drawers check passed (' + RULES.length + ' rules files, ' + lines + ' lines, none draws)');
