#!/usr/bin/env node
/* check_survivor_events.js - the shape of stories/survivor/events.js, EVENTS (the events on the host's Events tab, as data).
   Run: node tools/check_survivor_events.js     Ends "passed" or lists what is wrong and exits 1.
   The names an event uses (conditions, actions, panels) are functions in crew.js; that every one exists is checked in the
   browser by stories/survivor/tests/events_data_test.py (CREWVIEW.eventsMissing). */
const E = require('../stories/survivor/events.js'), bad = []; let n = 0;
const ok = (good, what) => { n++; if (!good) bad.push(what); };
const STANDS = Object.keys(E.STANDINGS || {}).filter(k => k !== 'in').length ? Object.keys(E.STANDINGS).filter(k => k !== 'in') : ['out', 'leave', 'exile', 'journey', 'sit'], ids = new Set();
const EV_KEYS = ['id', 'name', 'icon', 'leaves', 'ready', 'stays', 'trip', 'free', 'over', 'reset', 'locked', 'stages'];
const ST_KEYS = ['id', 'name', 'early', 'any', 'optional', 'arrive', 'doneWhen', 'undo', 'blocked', 'controls', 'panel'];
const C_KEYS = { status: [], who: ['of', 'key', 'as', 'id', 'attr'], where: ['place'], how: [], left: [], option: ['label', 'from', 'key', 'first', 'id'], line: ['line', 'text', 'hint', 'id'], button: ['label', 'do', 'needs', 'id', 'cls'], text: ['key', 'id', 'ph'] };
ok(Array.isArray(E.EVENTS) && E.EVENTS.length > 0, 'EVENTS is a list');
(E.EVENTS || []).forEach(e => {
  const at = 'event ' + e.id;
  ok(typeof e.id === 'string' && /^[a-z]+$/.test(e.id), at + ': id is a lower-case word');
  ok(!ids.has(e.id), at + ': id is used once'); ids.add(e.id);
  ok(typeof e.name === 'string' && e.name.length > 0 && e.name.length <= 16, at + ': a name of at most 16 letters (it is a button)');
  ok(typeof e.icon === 'string' && e.icon.length > 0, at + ': an icon');
  Object.keys(e).forEach(k => ok(EV_KEYS.includes(k), at + ': "' + k + '" is not a word an event has'));
  if (e.leaves) ok(Array.isArray(e.leaves) && e.leaves.every(k => STANDS.includes(k)), at + ': leaves is a list of standings (' + STANDS.join(', ') + ')');
  ok(Array.isArray(e.stages) && e.stages.length > 0, at + ': has stages');
  const sid = new Set(); let arrive = 0, sendsHome = false, ctlIds = new Set();
  (e.stages || []).forEach(st => {
    const w = at + ', stage ' + st.id;
    ok(typeof st.id === 'string' && /^[a-z]+$/.test(st.id) && !sid.has(st.id), w + ': id is a lower-case word, used once'); sid.add(st.id);
    ok(typeof st.name === 'string' && st.name.length > 0 && st.name.length <= 18, w + ': a name of at most 18 letters');
    Object.keys(st).forEach(k => ok(ST_KEYS.includes(k), w + ': "' + k + '" is not a word a stage has'));
    ok(!!st.panel !== !!st.controls, w + ': has controls or a panel, not both and not neither');
    if (st.arrive) arrive++;
    if (st.blocked) ok(Array.isArray(st.blocked) && st.blocked.length === 2 && st.blocked.every(q => typeof q === 'string'), w + ': blocked is [condition, words]');
    const seen = new Set();
    (st.controls || []).forEach((q, i) => {
      const c = w + ', control ' + (i + 1) + ' (' + q.c + ')';
      ok(E.CONTROLS.includes(q.c), c + ': is one of ' + E.CONTROLS.join(', '));
      Object.keys(q).forEach(k => ok(k === 'c' || k === 'when' || (C_KEYS[q.c] || []).includes(k), c + ': "' + k + '" is not a word this control has'));
      if (q.when) ok([].concat(q.when).every(v => typeof v === 'string' && v.length > 0), c + ': when is a condition or a list of them');
      if (q.c === 'button') { ok(typeof q.label === 'string' && q.label.length > 0, c + ': a label'); ok(typeof q.do === 'string', c + ': an action (do)'); ok(typeof q.id === 'string', c + ': an id'); if (q.do === 'sendHome' || q.do === 'exileBack') sendsHome = true; }
      if (q.c === 'who') { ok(q.of === 'tribes' || (typeof q.of === 'string' && typeof q.key === 'string' && ['chips', 'seg'].includes(q.as) && typeof q.id === 'string'), c + ': of tribes, or a list with key, as (chips or seg) and id'); if (q.as === 'chips') ok(typeof q.attr === 'string', c + ': chips have an attr'); }
      if (q.c === 'where') ok(['arena', 'tribal', 'exile', 'auction'].includes(q.place), c + ': place is arena, tribal, exile or auction');
      if (q.c === 'option') ok(['label', 'from', 'key', 'id'].every(k => typeof q[k] === 'string') && q.first != null, c + ': label, from, key, first and id');
      if (q.c === 'text') ok(['key', 'id'].every(k => typeof q[k] === 'string'), c + ': key and id');
      if (q.c === 'line') ok((typeof q.line === 'string') !== (typeof q.text === 'string'), c + ': line (worked out) or text (fixed), one of them');
      if (q.id && !q.when) { ok(!seen.has(q.id), c + ': id "' + q.id + '" is used once among the controls always shown'); seen.add(q.id); }
    });
  });
  ok(arrive <= 1, at + ': at most one stage brings them in (arrive)');
  if (arrive) ok(sendsHome, at + ': it gathers people, so it has a way to send them home');
  if (e.ready) ok(arrive === 1 || (e.stages || []).some(st => st.early), at + ': it waits to be ready, so a stage is open early to get there');
});
/* THE USUAL PLACES (events.js PLACES): a boat stop and the area it holds them in (2026-12-14: the edge-stop), both on the set */
{ global.window = { G: {} }; require('../stories/survivor/set_chart.js'); const SET = window.G.SET_CHART;
  (E.PLACES || []).forEach(P => { ok(SET.boat.some(b => b.name === P[0]), 'place ' + P[1] + ': its boat stop ' + P[0] + ' is on the set');
    ok(typeof P[3] === 'string' && SET.bounds.some(b => b.name === P[3]), 'place ' + P[1] + ': the area it holds them in (' + P[3] + ') is an outline on the set'); }); }
if (bad.length) { console.log('Survivor events check FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('Survivor events check passed (' + n + ' checks, ' + E.EVENTS.length + ' events, ' + E.EVENTS.reduce((a, e) => a + e.stages.length, 0) + ' stages)');
