/* THE JOURNAL (Tom, 2026-12-11: "Yes, simple journal would be good"). Every player has one, in the backpack. A few pages to write on, and at
   the back the players' key: two sheets, what pays and what things cost ("like Settlers of Catan"; "It'll live in the journal ... first two
   pages ... or maybe the last two"). Who reads it (Tom, 16:12): "the journal is open to the host and the crew. But I think the journal is
   also viewable to anyone who looks in your backpack, just like in real life." It cannot be taken or stolen ("I don't think the water bottle
   or the map or the journal should be stolen"): it has no way out of the backpack.
   THE KEY SAYS TWO THINGS AND NO MORE (Tom, about 17:00: "That's exactly right"): what each activity pays and what each build costs. Nothing on
   looking into backpacks, taking mats and pillows, the room in the hut or what is under the water: those are found by playing.
   Rules only: the numbers are read from catalog.js when a sheet is opened, so the key is never out of date. The picture: story_art.js
   (the item 'journal'). The box you type in is the page's own (a phone needs its keyboard): built here, the only thing this file puts on the page.
   data.js calls this (window.SURVIVOR_G_JOURNAL). HOST: what this file reads of data.js. */
window.SURVIVOR_G_JOURNAL = function (HOST) {
  'use strict';
  const G = window.G, CAT = window.SURVIVOR_CATALOG, J = CAT.TUNE.journal;
  const pages = () => { const f = HOST.F(); if (!Array.isArray(f.diary)) f.diary = []; while (f.diary.length < J.pages) f.diary.push(''); return f.diary; };
  const clean = t => G.sanitize(String(t || '').replace(/[{}]/g, '').replace(/\r/g, '')).slice(0, J.letters);
  const written = () => (HOST.F().diary || []).some(t => t && t.trim());
  /* what another reads: the pages that have words, one after another */
  const text = d => (d || []).map((t, i) => t && t.trim() ? 'Page ' + (i + 1) + '\n' + t.trim() : '').filter(Boolean).join('\n\n');
  const slot = () => ({ icon: 'journal', n: 1, name: 'JOURNAL', journal: true, free: true });   // free: it takes none of the nine squares
  const num = v => String(Math.round(v * 100) / 100);
  const low = s => String(s || '').toLowerCase(), cap = s => { s = low(s); return s.charAt(0).toUpperCase() + s.slice(1); };
  /* SHEET ONE: what pays. By the hour, then by the deed. */
  function pays() {
    const T = CAT.TUNE, SN = HOST.STEP_NAME, TN = HOST.THIRST_NAME, S = T.sleep, D = T.doer, L = [];
    /* BIGGEST FIRST (Tom, 2026-12-11, 19:48: "Yes, I want it sorted that way. In order."): in each of the two groups the best payer is at the top */
    const hour = [], each = [], row = (list, text, v) => list.push([v, text]), big = (a, b) => b[0] - a[0];
    [1, 2, 3].forEach(v => row(hour, 'Belly ' + low(SN[v]) + ': ' + v, v));
    T.thirst.pts.forEach((p, i) => { if (i) row(hour, 'Thirst ' + low(TN[i]) + ': ' + num(p), p); });
    row(hour, 'Tribe fire: ' + T.fire.pts.slice(1).map(num).join(', '), Math.max.apply(null, T.fire.pts));
    row(hour, 'Asleep, mat: ' + num(S.mat), S.mat); row(hour, 'Asleep, platform: ' + num(S.platform), S.platform); row(hour, 'Asleep, roof: ' + num(S.roof), S.roof);
    row(hour, 'Woven pillow: +' + num(S.pillowWoven), S.pillowWoven);
    row(hour, 'Chair: ' + num(S.chair) + ' (' + S.chairHours + ' h a day)', S.chair);
    row(hour, 'Bench, two: ' + num(S.pair) + ' (' + S.pairHours + ' h)', S.pair);
    row(each, 'Fish: ' + num(D.fish), D.fish); row(each, 'Snail: ' + num(D.snail), D.snail); row(each, 'Crab: ' + num(D.crab), D.crab);
    row(each, 'Torch lit: ' + num(D.torch), D.torch); row(each, 'Stick on fire: ' + num(D.wood), D.wood); row(each, 'Piece built: ' + num(D.build), D.build);
    L.push('POINTS AN HOUR'); hour.sort(big).forEach(q => L.push(q[1])); L.push(''); L.push('POINTS EACH'); each.sort(big).forEach(q => L.push(q[1]));   // each line fits the screen's 23 letters
    return L.join('\n');
  }
  /* SHEET TWO: what things cost, and the camp points a built thing is worth to the tribe */
  function costs() {
    const row = b => cap(b.name) + (b.pts ? ' (' + num(b.pts) + ')' : '') + '\n ' + Object.keys(b.needs || {}).map(k => b.needs[k] + ' ' + k).join(', ');
    /* CHEAPEST FIRST (Tom, 2026-12-11, 19:48): one list, by how many pieces a thing takes in all; what is built and what is made together */
    const all = Object.keys(CAT.BUILDS).map(k => CAT.BUILDS[k]).concat(Object.keys(CAT.CRAFTS).map(k => CAT.CRAFTS[k])), cost = b => Object.keys(b.needs || {}).reduce((n, k) => n + b.needs[k], 0);
    return ['CHEAPEST FIRST', '(camp points)'].concat(all.map((b, i) => [cost(b), i, b]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => row(q[2]))).join('\n');
  }
  /* the box you type in. One page, its letters counted, DONE. */
  function write(n, was) {
    return new Promise(done => {
      const el = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
      const box = el('div', 'position:fixed;inset:0;z-index:90;background:#2a2118;display:flex;flex-direction:column;gap:8px;padding:10px;box-sizing:border-box;font-family:ui-monospace,Menlo,Consolas,monospace'); box.id = 'jwrite';
      const head = el('div', 'display:flex;justify-content:space-between;align-items:center;color:#f0e6c8;font-size:14px'), ttl = el('b', '', 'PAGE ' + n), cnt = el('span', 'opacity:.7', '');
      const ta = el('textarea', 'flex:0 1 38vh;min-height:120px;resize:none;border:2px solid #8a6a3a;border-radius:4px;background:#f0e6c8;color:#2a2118;font:16px/1.35 ui-monospace,Menlo,Consolas,monospace;padding:8px;box-sizing:border-box;outline:none'); ta.id = 'jtext'; ta.maxLength = J.letters; ta.value = was || '';
      const ok = el('button', 'align-self:flex-end;min-width:120px;height:44px;border:0;border-radius:4px;background:#e0a030;color:#2a2118;font:bold 16px ui-monospace,Menlo,Consolas,monospace', 'DONE'); ok.id = 'jdone'; ok.type = 'button';
      const count = () => { cnt.textContent = ta.value.length + ' / ' + J.letters; }; count(); ta.addEventListener('input', count);
      ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'touchstart'].forEach(k => box.addEventListener(k, e => e.stopPropagation()));   // the game's own buttons hear none of it
      ok.addEventListener('click', () => { const v = ta.value; box.remove(); done(v); });
      head.appendChild(ttl); head.appendChild(cnt); box.appendChild(head); box.appendChild(ta); box.appendChild(ok); document.body.appendChild(box);
      try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { /* no caret to place */ }
    });
  }
  async function open() {
    let idx = 0;
    while (true) {
      const d = pages(), rows = d.map((t, i) => (i + 1) + ' ' + (t && t.trim() ? t.trim().replace(/\s+/g, ' ').slice(0, 15).toUpperCase() : '')).concat(['WHAT PAYS', 'WHAT THINGS COST', 'BACK']);
      const i = await G.ask(rows, { ui: 'journal', rows: Math.min(rows.length, 7), idx }); if (i < 0 || i === rows.length - 1) return;
      idx = i;
      if (i === d.length) await G.panel('WHAT PAYS', pays());
      else if (i === d.length + 1) await G.panel('WHAT THINGS COST', costs());
      else { const v = clean(await write(i + 1, d[i])); G.input.clear(); if (v !== d[i]) { d[i] = v; HOST.wire.lastSent = ''; HOST.tellMine(); G.autosave(); G.audio.sfx('select'); } }
    }
  }
  return { slot, open, text, written, pays, costs, pages };
};
