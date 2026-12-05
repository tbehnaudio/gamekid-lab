#!/usr/bin/env node
/* check_survivor_schedule.js - the Survivor season schedule (stories/survivor/schedule.js) keeps its promises,
   for every size of game the host can ask for:  node tools/check_survivor_schedule.js
   - one vote-out for every player who does not reach the end, no more, no fewer
   - the season ends on the last day with the final tribal council (and, in the fuller timetable, the votes)
   - the basic schedule (the default: Tom, 2026-12-04) holds nothing but Challenge, Tribal council and the final tribal council
   - every day's events are in time order, inside the day
   - what players see never gives away a swap, a merge, an auction, a journey, or how many are left
   - laying out the rest again (somebody dropped) keeps the days before untouched */
'use strict';
const S = require('../stories/survivor/schedule.js');
let n = 0; const bad = [];
const outs = s => s.days.reduce((k, d) => k + d.events.filter(e => e.kind === 'tribal' || e.kind === 'fire').length, 0);
for (let players = 4; players <= 24; players++) for (let days = 1; days <= 39; days++) for (const end of [2, 3]) for (const challenges of ['basic', 'both', 'separate', 'immunity']) {
  if (players - end < 1) continue;
  const basic = challenges === 'basic', set = Object.assign({ players, days, end, auction: true, start: '2026-12-04' }, basic ? { events: true } : { basic: false, challenges }), s = S.build(set), tag = JSON.stringify({ players, days, end, challenges }); n++;
  if (basic) { const kinds = new Set(); s.days.forEach(d => d.events.forEach(e => kinds.add(e.kind))); const extra = [...kinds].filter(k => !['challenge', 'tribal', 'finaltc'].includes(k)); if (extra.length) bad.push(tag + ': the basic schedule holds ' + extra.join(', ')); const ch = s.days.reduce((k, d) => k + d.events.filter(e => e.kind === 'challenge').length, 0); if (ch !== players - end) bad.push(tag + ': ' + ch + ' challenges, wanted one a round'); if (/reward|immunity|left/i.test(JSON.stringify(s.days))) bad.push(tag + ': the basic schedule says what a challenge is for'); }
  if (outs(s) !== players - end) bad.push(tag + ': ' + outs(s) + ' vote-outs, wanted ' + (players - end));
  const last = s.days[s.days.length - 1].events.map(e => e.kind);
  if (!last.includes('finaltc') || last[last.length - 1] !== (basic ? 'finaltc' : 'votes')) bad.push(tag + ': the last day does not end with the final tribal council' + (basic ? '' : ' and the votes'));
  s.days.forEach(d => d.events.forEach((e, i) => { if (i && e.t < d.events[i - 1].t) bad.push(tag + ': day ' + d.n + ' is out of order'); if (!/^\d\d:\d\d$/.test(e.t)) bad.push(tag + ': a bad time ' + e.t); }));
  const seen = JSON.stringify(S.forPlayers(s));
  if (/swap|merge|auction|journey|left|jury|fire/i.test(seen)) bad.push(tag + ': players can see a surprise: ' + (seen.match(/.{0,20}(swap|merge|auction|journey|left|jury|fire).{0,10}/i) || [''])[0]);
  if (days >= 2 && players - 1 > end) { const r = S.rebuildFrom(s, 2, players - 1); if (JSON.stringify(r.days[0]) !== JSON.stringify(s.days[0])) bad.push(tag + ': laying out again changed day 1'); if (r.days.length !== days) bad.push(tag + ': laying out again changed the number of days'); }
}
/* the list of games: every one is whole, and what players see never names a game */
const GM = require('../stories/survivor/games.js'), ids = new Set();
GM.GAMES.forEach(g => { if (ids.has(g.id)) bad.push('game ' + g.id + ' is listed twice'); ids.add(g.id); ['name', 'kind', 'who', 'how', 'status'].forEach(k => { if (!g[k]) bad.push('game ' + g.id + ' has no ' + k); }); if (!(g.mins > 0) || !g.use.length) bad.push('game ' + g.id + ' has no length or no use'); });
{ const s = S.build({ players: 12, days: 3, events: true }); s.days.forEach(d => d.events.forEach(e => { const f = GM.fits(e.kind); if (f.length) e.game = f[0].id; })); const seen = JSON.stringify(S.forPlayers(s)); GM.GAMES.forEach(g => { if (seen.includes(g.name)) bad.push('players can see which game is planned: ' + g.name); }); }
/* the default season is its days and nothing else (Tom, 2026-12-05) */
{ const s = S.build({ players: 18, days: 2 }); if (s.days.length !== 2 || s.days.some(d => d.events.length)) bad.push('the default season lays out more than its days'); }
if (bad.length) { console.log('Survivor schedule check FAILED (' + bad.length + '):\n  ' + bad.slice(0, 12).join('\n  ')); process.exit(1); }
console.log('Survivor schedule check passed (' + n + ' seasons)');
