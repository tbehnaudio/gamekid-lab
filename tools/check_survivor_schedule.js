#!/usr/bin/env node
/* check_survivor_schedule.js - the Survivor season schedule (stories/survivor/schedule.js) keeps its promises,
   for every size of game the host can ask for:  node tools/check_survivor_schedule.js
   - one vote-out for every player who does not reach the end, no more, no fewer
   - the season ends on the last day with the final tribal council and the votes
   - every day's events are in time order, inside the day
   - what players see never gives away a swap, a merge, an auction, a journey, or how many are left
   - laying out the rest again (somebody dropped) keeps the days before untouched */
'use strict';
const S = require('../stories/survivor/schedule.js');
let n = 0; const bad = [];
const outs = s => s.days.reduce((k, d) => k + d.events.filter(e => e.kind === 'tribal' || e.kind === 'fire').length, 0);
for (let players = 4; players <= 24; players++) for (let days = 1; days <= 39; days++) for (const end of [2, 3]) for (const challenges of ['both', 'separate', 'immunity']) {
  if (players - end < 1) continue;
  const set = { players, days, end, challenges, auction: true, start: '2026-12-04' }, s = S.build(set), tag = JSON.stringify({ players, days, end, challenges }); n++;
  if (outs(s) !== players - end) bad.push(tag + ': ' + outs(s) + ' vote-outs, wanted ' + (players - end));
  const last = s.days[s.days.length - 1].events.map(e => e.kind);
  if (!last.includes('finaltc') || last[last.length - 1] !== 'votes') bad.push(tag + ': the last day does not end with the final tribal council and the votes');
  s.days.forEach(d => d.events.forEach((e, i) => { if (i && e.t < d.events[i - 1].t) bad.push(tag + ': day ' + d.n + ' is out of order'); if (!/^\d\d:\d\d$/.test(e.t)) bad.push(tag + ': a bad time ' + e.t); }));
  const seen = JSON.stringify(S.forPlayers(s));
  if (/swap|merge|auction|journey|left|jury|fire/i.test(seen)) bad.push(tag + ': players can see a surprise: ' + (seen.match(/.{0,20}(swap|merge|auction|journey|left|jury|fire).{0,10}/i) || [''])[0]);
  if (days >= 2 && players - 1 > end) { const r = S.rebuildFrom(s, 2, players - 1); if (JSON.stringify(r.days[0]) !== JSON.stringify(s.days[0])) bad.push(tag + ': laying out again changed day 1'); if (r.days.length !== days) bad.push(tag + ': laying out again changed the number of days'); }
}
if (bad.length) { console.log('Survivor schedule check FAILED (' + bad.length + '):\n  ' + bad.slice(0, 12).join('\n  ')); process.exit(1); }
console.log('Survivor schedule check passed (' + n + ' seasons)');
