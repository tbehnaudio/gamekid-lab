/* THE JOURNAL (Tom, 2026-12-11: "Yes, simple journal would be good"). Every player has one, in the backpack. At the back the players' key:
   two sheets, what pays and what things cost ("like Settlers of Catan"). THE KEY SAYS TWO THINGS AND NO MORE (Tom, 2026-12-11, about 17:00):
   what each activity pays and what each build costs, read from catalog.js when a sheet is opened, so it is never out of date.
   THE JOURNAL AS A BOOK (Tom, 2026-12-13, 11:12 to 16:24; built 18:51, "Both are good. Build."):
     - full screen, like a real book: one page at a time, the oldest first, the newest at the back; turned by swipe or left and right
     - every page stamped by itself with who wrote it and the island's day and time ("Day 4, 3:15 PM"); always signed, for now
     - your own notes, and what reaches you: tree mail to your tribe and the host's messages to you, each a page, in the one time order
     - the blank page at the back: A (or the quill in the corner) and the phone's keyboard; done, it is a page
     - hold A2 on a page: torn out, into your hand as a note (a wrapped parcel), gone from the book (data.js does the hand: HOST.tearOut)
     - private: only you and production read it (no longer shown to whoever looks in your backpack: 2026-12-13, 11:12 on)
   It was: four fixed pages to type in, picked from a list of words (G.ask). A page from before is kept, as one of your own.
   Rules only. The picture: story_art.js (G.SURVIVOR_VIEW.book). The box you type in is the page's own (a phone needs its keyboard): built
   here, the only thing this file puts on the page. data.js calls this (window.SURVIVOR_G_JOURNAL). HOST: what this file reads of data.js. */
window.SURVIVOR_G_JOURNAL = function (HOST) {
  'use strict';
  const G = window.G, CAT = window.SURVIVOR_CATALOG, J = CAT.TUNE.journal;
  const clean = t => G.sanitize(String(t || '').replace(/[{}]/g, '').replace(/\r/g, '')).slice(0, J.letters);
  const me = () => HOST.meName();
  /* YOUR OWN PAGES: f.book [{ id, t, by, text }]. The four pages of before (f.diary) and notes once kept in the backpack (f.notes, a found
     note in f.finds) come in once, as pages. */
  function own() {
    const f = HOST.F(); if (!Array.isArray(f.book)) f.book = [];
    if (Array.isArray(f.diary) && f.diary.some(t => t && t.trim())) { f.diary.forEach((t, i) => { if (t && t.trim()) f.book.push({ id: 'd' + i + Date.now().toString(36), t: Date.now() - (f.diary.length - i) * 1000, by: me(), text: t.trim() }); }); }
    if (Array.isArray(f.diary)) delete f.diary;
    if (Array.isArray(f.notes)) { f.notes.forEach((t, i) => f.book.push({ id: 'n' + i + Date.now().toString(36), t: Date.now() - 500 + i, by: '', text: t || '' })); delete f.notes; }
    if (Array.isArray(f.finds) && f.finds.some(n => n.item === 'note')) { f.finds.filter(n => n.item === 'note').forEach((n, i) => f.book.push({ id: 'f' + i + Date.now().toString(36), t: Date.now() - 400 + i, by: '', title: n.name || '', text: n.text || '' })); f.finds = f.finds.filter(n => n.item !== 'note'); }
    return f.book;
  }
  /* WHAT REACHES YOU (Tom, 11:12 on: "the journal is where your messages are going to be viewed"; 13:56: "the journal will track tree mail"):
     the season's Talk list, what is to you: tree mail to your tribe or everyone, the host's messages to you. Read where it is kept. */
  function mail() {
    const S = HOST.crew && HOST.crew.season, f = HOST.F(), mine = f.me || {}, gone = f.bookGone || [];
    if (!S || !Array.isArray(S.talk)) return [];
    return S.talk.filter(q => q.text && ((q.kind === 'mail' && (q.to === 'Everyone' || q.to === mine.tribe)) || (q.kind === 'dm' && q.to === (mine.name || me()))))
      .map(q => ({ id: 'talk:' + q.t + ':' + q.kind, t: q.t, by: q.kind === 'mail' ? 'TREE MAIL' : 'THE HOST', text: q.text, mail: true })).filter(p => !gone.includes(p.id));
  }
  const pages = () => own().concat(mail()).sort((a, b) => a.t - b.t);
  function add(p) { const b = own(); b.push(Object.assign({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), t: Date.now(), by: me(), text: '' }, p)); HOST.wire.lastSent = ''; if (G.autosave) G.autosave(); }
  function remove(p) { const f = HOST.F(); if (p.mail) { (f.bookGone = f.bookGone || []).push(p.id); } else f.book = own().filter(q => q.id !== p.id); HOST.wire.lastSent = ''; if (G.autosave) G.autosave(); }
  /* THE STAMP: the island's day and time (Tom, 16:21: "Day 4, 3:15 PM", by the season clock, not the real date). The island's day (TUNE.clock.day
     hours) is read as 6 AM to 6 PM and its night as 6 PM to 6 AM. */
  function stamp(t) {
    const S = HOST.crew && HOST.crew.season, C = Object.assign({}, CAT.TUNE.clock, (S && S.clock) || {}), H = 3600000;
    const t0 = C.start != null ? C.start : ((S && S.begunAt) || t), dayMs = Math.max(0.25, C.day) * H, nightMs = Math.max(0.25, C.night) * H, cyc = dayMs + nightMs;
    const into = (((t - t0) % cyc) + cyc) % cyc, hrs = into < dayMs ? 6 + into / dayMs * 12 : 18 + (into - dayMs) / nightMs * 12;
    const day = Math.max(1, Math.floor((t - ((S && S.begunAt) || t0)) / cyc) + 1), h24 = Math.floor(hrs) % 24, m = Math.floor((hrs % 1) * 60);
    return 'DAY ' + day + ', ' + ((h24 + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h24 < 12 ? ' AM' : ' PM');
  }
  const slot = () => ({ icon: 'journal', n: 1, name: 'JOURNAL', journal: true, free: true });   // free: it takes none of the nine squares
  const written = () => own().length > 0;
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
    row(hour, 'Hammock: ' + num(S.hammock) + ' (' + S.hammockHours + ' h)', S.hammock);
    row(each, 'Fish: ' + num(D.fish), D.fish); row(each, 'Snail: ' + num(D.snail), D.snail); row(each, 'Crab: ' + num(D.crab), D.crab);
    row(each, 'Torch lit: ' + num(D.torch), D.torch); row(each, 'Stick on fire: ' + num(D.wood), D.wood); row(each, 'Piece built: ' + num(D.build), D.build);
    L.push('POINTS AN HOUR'); hour.sort(big).forEach(q => L.push(q[1])); L.push(''); L.push('POINTS EACH'); each.sort(big).forEach(q => L.push(q[1]));
    /* REST MODE, in the rules sheet (Tom, 2026-12-13, 19:24: "It will be in the rules sheet"): what the fire pays you while you are away */
    const hf = Math.round(T.rest.half * 100) + '%';
    L.push(''); L.push('THE FIRE, AWAY'); L.push('Night: mat all,'); L.push(' seat ' + hf); L.push('Day: seat all,'); L.push(' mat ' + hf); L.push('Hammock: all'); L.push('Elsewhere: none'); L.push('No button ' + CAT.TUNE.away.idleMin + ' min:'); L.push(' you are away');   // each line fits the screen's 23 letters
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
  function write(title, was) {
    return new Promise(done => {
      const el = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
      const box = el('div', 'position:fixed;inset:0;z-index:90;background:#2a2118;display:flex;flex-direction:column;gap:8px;padding:10px;box-sizing:border-box;font-family:ui-monospace,Menlo,Consolas,monospace'); box.id = 'jwrite';
      const head = el('div', 'display:flex;justify-content:space-between;align-items:center;color:#f0e6c8;font-size:14px'), ttl = el('b', '', title), cnt = el('span', 'opacity:.7', '');
      const ta = el('textarea', 'flex:0 1 38vh;min-height:120px;resize:none;border:2px solid #8a6a3a;border-radius:4px;background:#f0e6c8;color:#2a2118;font:16px/1.35 ui-monospace,Menlo,Consolas,monospace;padding:8px;box-sizing:border-box;outline:none'); ta.id = 'jtext'; ta.maxLength = J.letters; ta.value = was || '';
      const ok = el('button', 'align-self:flex-end;min-width:120px;height:44px;border:0;border-radius:4px;background:#e0a030;color:#2a2118;font:bold 16px ui-monospace,Menlo,Consolas,monospace', 'DONE'); ok.id = 'jdone'; ok.type = 'button';
      const count = () => { cnt.textContent = ta.value.length + ' / ' + J.letters; }; count(); ta.addEventListener('input', count);
      ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'touchstart'].forEach(k => box.addEventListener(k, e => e.stopPropagation()));   // the game's own buttons hear none of it
      ok.addEventListener('click', () => { const v = ta.value; box.remove(); done(v); });
      head.appendChild(ttl); head.appendChild(cnt); box.appendChild(head); box.appendChild(ta); box.appendChild(ok); document.body.appendChild(box);
      try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { /* no caret to place */ }
    });
  }
  /* THE BOOK, OPEN. view: what is drawn (story_art.js reads it through G.survivorBook). The leaves: your pages and what reached you, the
     blank page, then the key's two sheets. */
  let view = null, swipe = null, tapQuill = false, tapTab = null;
  /* THE TABS (Tom, 2026-12-14, 14:51: "tabs on the left side that say where each category of thing is because flipping is crazy"; 14:52 the
     four, 15:19 Scores). Each leaf belongs to one; a tap on a tab, or up and down, jumps to that tab's first leaf. */
  const TABS = [['notes', 'NOTES'], ['mail', 'MAIL'], ['sched', 'SCHED'], ['key', 'KEY'], ['scores', 'SCORE']];
  const TAB = { x: 0, y: 8, w: 34, h: 25 };                         // where the tabs sit, in the picture's own pixels (story_art.js draws them)
  function leaves() {
    const by = (a, b) => a.t - b.t, notes = own().slice().sort(by).map(p => ({ kind: 'page', p, tab: 'notes' })), mails = mail().sort(by).map(p => ({ kind: 'page', p, tab: 'mail' }));
    const posted = ((HOST.crew && HOST.crew.posts) || []).map(q => ({ id: q.id, t: q.t, title: String(q.name || '').toUpperCase(), text: (q.ranks || []).map((r, i) => (i + 1) + '. ' + String(r.name).toUpperCase() + '  ' + r.total).join('\n') }));   // a split the host posted (2026-12-15, 07:25)
    const reveals = (HOST.F().reveals || []).concat(posted).slice().sort(by).map(p => ({ kind: 'page', p: Object.assign({ mail: true, by: 'THE SCORES' }, p), tab: 'scores' }));
    return notes.concat([{ kind: 'blank', tab: 'notes' }], mails.length ? mails : [{ kind: 'empty', text: 'NO MAIL YET', tab: 'mail' }], [{ kind: 'sched', tab: 'sched' }],
      [{ kind: 'sheet', title: 'WHAT PAYS', body: pays, tab: 'key' }, { kind: 'sheet', title: 'WHAT THINGS COST', body: costs, tab: 'key' }], reveals.length ? reveals : [{ kind: 'empty', text: 'NO SCORES YET', tab: 'scores' }]);
  }
  const firstOf = (L, k) => Math.max(0, L.findIndex(l => l.tab === k)), blankAt = L => L.findIndex(l => l.kind === 'blank');
  const newestNote = L => { const b = blankAt(L); return b > 0 ? b - 1 : b; };
  const QUILL = { x: 134, y: 4, w: 22, h: 18 };                    // where the quill sits, in the picture's own pixels (story_art.js draws it there)
  function look(L, i) { const l = L[i]; if (!l) return null; const sec = L.filter(q => q.tab === l.tab), n = sec.indexOf(l) + 1, of = sec.length, tabs = TABS.map(t => t[1]), tab = TABS.findIndex(t => t[0] === l.tab);
    const o = l.kind === 'page' ? { kind: 'page', by: l.p.by || 'A NOTE', when: l.p.t ? stamp(l.p.t) : '', title: l.p.title || '', text: l.p.text || '', mine: !l.p.mail && l.p.by === me() }
      : l.kind === 'blank' ? { kind: 'blank' } : l.kind === 'sheet' ? { kind: 'sheet', title: l.title } : l.kind === 'sched' ? { kind: 'sheet', title: 'THE SCHEDULE' } : { kind: 'empty', text: l.text };
    return Object.assign(o, { n: of > 1 ? n : 0, of, tabs, tab, TAB }); }
  function cue(l) { return !l ? '{B} CLOSE' : l.kind === 'blank' ? '{A} WRITE  {B} CLOSE' : l.kind === 'sheet' || l.kind === 'sched' ? '{A} READ  {B} CLOSE' : l.kind === 'empty' ? '{B} CLOSE' : l.tab === 'notes' ? 'HOLD {A2} TEAR OUT  {B} CLOSE' : '{B} CLOSE'; }
  const jumpTab = (L, i, d) => { const t = TABS.findIndex(q => q[0] === L[i].tab), k = Math.max(0, Math.min(TABS.length - 1, t + d)); return firstOf(L, TABS[k][0]); };
  async function writeNew() { const v = clean(await write('NEW PAGE', '')); G.input.clear(); if (v.trim()) { add({ text: v }); G.audio.sfx('select'); return true; } return false; }
  async function open(at) {
    let a2 = 0, L = leaves(), i = at === 'new' ? blankAt(L) : TABS.some(t => t[0] === at) ? firstOf(L, at) : Math.max(0, newestNote(L));   // it opens on your newest note (or the blank page, for a new note; or a tab asked for)
    const was = G.busy; view = { i, l: look(L, i), t: 0 }; G.busy = true; G.input.clear(); G.audio.sfx('select');   // (was: opened from the backpack, it gives the backpack back its hold when it shuts)
    try {
      if (at === 'new') { await writeNew(); L = leaves(); i = Math.max(0, newestNote(L)); }
      while (true) {
        L = leaves(); if (i >= L.length) i = L.length - 1; view.i = i; view.l = look(L, i); view.cue = cue(L[i]);
        await G.frame(); view.t++;
        if (tapQuill) { tapQuill = false; if (await writeNew()) { L = leaves(); i = newestNote(L); } continue; }
        if (tapTab != null) { const k = TABS[tapTab]; tapTab = null; if (k) { const j = firstOf(L, k[0]); if (j !== i) { i = j; G.audio.sfx('move'); } } continue; }
        if (G.input.held('a2') && L[i].kind === 'page' && L[i].tab === 'notes') {         // HOLD A2: the page torn out (a tap does nothing: a hold is a deliberate act)
          a2 = a2 || Date.now();
          if (Date.now() - a2 >= 300) { a2 = 0; if (HOST.tearOut(L[i].p)) { remove(L[i].p); G.audio.sfx('bump'); while (G.input.held('a2')) await G.frame(); break; } }   // (the same hold must not then put it away again)
        } else a2 = 0;
        if (swipe) { const d = swipe; swipe = null; if (d < 0 && i < L.length - 1) { i++; G.audio.sfx('move'); } else if (d > 0 && i > 0) { i--; G.audio.sfx('move'); } continue; }
        const b = G.input.pop(); if (!b) continue;
        if (b === 'b' || b === 'start') break;
        if (b === 'right') { if (i < L.length - 1) { i++; G.audio.sfx('move'); } continue; }
        if (b === 'left') { if (i > 0) { i--; G.audio.sfx('move'); } continue; }
        if (b === 'down' || b === 'up') { const j = jumpTab(L, i, b === 'down' ? 1 : -1); if (j !== i) { i = j; G.audio.sfx('move'); } continue; }   // up and down: the tabs
        const l = L[i];
        if (b === 'a') {
          if (l.kind === 'blank') { if (await writeNew()) { L = leaves(); i = newestNote(L); } }
          else if (l.kind === 'sched') { if (G.syllabus) await G.syllabus(); }
          else if (l.kind === 'sheet') await G.panel(l.title, l.body());
          else if (l.kind === 'page' && !l.p.mail && l.p.by === me()) { const v = clean(await write('YOUR PAGE', l.p.text)); G.input.clear(); if (v !== l.p.text && v.trim()) { l.p.text = v; HOST.wire.lastSent = ''; G.autosave(); G.audio.sfx('select'); } }   // your own page: its words can be changed (its stamp stays)
          continue; }
      }
    } finally { view = null; G.busy = was; G.input.clear(); }
  }
  /* ONE PAGE, READ (Tom, 16:18: a note "should ... open it kind of like full screen, like a note, and then you can read it"): a note you face
     or hold, or a parcel's inside. Any button closes it. */
  async function read(p) {
    view = { i: 0, l: { kind: 'page', by: p.by || 'A NOTE', when: p.t ? stamp(p.t) : '', title: p.title || '', text: p.text || '', one: true }, t: 0, cue: '{B} CLOSE' }; G.busy = true; G.input.clear(); G.audio.sfx('select');
    try { while (true) { await G.frame(); view.t++; if (swipe) swipe = null; const b = G.input.pop(); if (b && b !== 'up' && b !== 'down' && b !== 'left' && b !== 'right') break; } } finally { view = null; G.busy = false; G.input.clear(); }
  }
  /* touch: a swipe turns the page; a tap on the quill starts a new page (Tom, 16:23: "a button for a new note that just takes you to the ... last page") */
  let down = null;
  addEventListener('pointerdown', e => { if (!view || e.target !== G.cv || document.getElementById('jwrite')) return; e.stopPropagation(); e.preventDefault(); const r = G.cv.getBoundingClientRect(); down = { x: e.clientX, y: e.clientY, gx: (e.clientX - r.left) * G.W / r.width, gy: (e.clientY - r.top) * G.H / r.height }; }, true);
  addEventListener('pointerup', e => { if (!view || !down) return; const r = G.cv.getBoundingClientRect(), dx = e.clientX - down.x, px = dx * G.W / r.width, d = down; down = null;
    if (Math.abs(px) > 18) { swipe = px; return; }
    if (!view.l || view.l.one) { G.input.press && G.input.press('t:b', 'b'); G.input.release && G.input.release('t:b'); return; }
    if (d.gx < TAB.x + TAB.w && d.gy >= TAB.y) { const k = Math.floor((d.gy - TAB.y) / TAB.h); if (k >= 0 && k < TABS.length) { tapTab = k; return; } }
    if (d.gx >= QUILL.x - 4 && d.gx <= QUILL.x + QUILL.w + 4 && d.gy >= QUILL.y - 4 && d.gy <= QUILL.y + QUILL.h + 4) tapQuill = true; }, true);
  G.survivorBook = () => view;
  G.survivorBookPages = () => pages().map(p => ({ id: p.id, by: p.by, text: p.text, when: stamp(p.t), mail: !!p.mail }));   // (tests)
  addEventListener('load', () => G.overlays.push(function drawBook() { if (view && G.SURVIVOR_VIEW && G.SURVIVOR_VIEW.book) G.SURVIVOR_VIEW.book(view, QUILL); }));   // last, over everything (the picture: story_art.js)
  const mine = () => own().slice().sort((a, b) => a.t - b.t).map(p => (p.by || 'A NOTE') + ', ' + stamp(p.t) + (p.title ? '\n' + p.title : '') + '\n' + (p.text || ''));   // for the host's card
  return { slot, open, TABS, leaves: () => leaves().map(l => ({ kind: l.kind, tab: l.tab })), read, mine, text: () => '', written, pays, costs, pages, add, stamp, QUILL, view: () => view };
};
