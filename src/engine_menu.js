/* engine_menu.js - ENGINE. The pause menu and its screens (the list of entries is defined below and described in DESIGN.md, "The pause menu").
   Journal entries and the goal text come from the story (data.js); wording from G.story.text;
   bag items from the story's R.ITEMS table and G.story.carried(). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;

  /* ================= pause menu =================
     ONE definition for every story. The menu is: HEAD entries, then whatever the story adds with G.story.menuExtra(),
     then TAIL entries, then CLOSE. To add or rename a universal entry, change HEAD or TAIL here and the matching line
     in DESIGN.md, section "The pause menu" (tools/check_menu.js fails if the two disagree). Nothing else lists them. */
  const HEAD = [
    { id: 'goal',    label: () => 'GOAL',    run: () => showGoal() },
    { id: 'journal', label: () => 'JOURNAL', run: () => showJournal() },
    { id: 'bag',     label: () => 'BAG',     run: () => showBag() },
    { id: 'save',    label: () => 'SAVE',    run: async () => { const ok = G.saveGame(); await G.say(ok ? 'Game saved.' : 'Saving is not available in this browser.'); } },
    { id: 'sound',   label: () => 'SOUND ' + (G.audio.isMuted() ? 'OFF' : 'ON'), run: async () => { G.audio.setMuted(!G.audio.isMuted()); G.audio.init(); } }
  ];
  const TAIL = [
    { id: 'story-menu', label: () => 'STORY MENU', run: () => leaveToStoryMenu() }
  ];
  G.MENU_IDS = HEAD.concat(TAIL).map(e => e.id);
  G.MENU_DEFAULTS = HEAD.concat(TAIL).map(e => ({ id: e.id, label: e.label() }));       // for the Menu Editor (labels as they read now)

  /* back to the page that lists the stories; the game is saved first so nothing is lost */
  async function leaveToStoryMenu() {
    const i = await G.ask(['STAY HERE', 'STORY MENU'], { ui: 'askleave' });
    if (i !== 1) return;
    try { G.saveGame(); } catch (e) { /* no storage: nothing to save */ }
    if (typeof location !== 'undefined') location.href = G.HOME || 'index.html';
    else G.leftToStoryMenu = true;                                      // (headless tests have no page to leave)
  }

  /* The Menu Editor may reorder, hide or rename the pause menu's rows (record story/<id>/ui/menurows, or story/all/..., see src/ui_layout.js):
     'bag,!save,sound:SFX' = bag first, no SAVE, SOUND called SFX. Rows it does not list stay where they are; CLOSE is always last. */
  G.menuRowsRecord = () => { const D = G.DRAWN || {}, sid = G.storyId ? G.storyId() : ''; return D['story/' + sid + '/ui/menurows'] || D['story/all/ui/menurows'] || ''; };
  G.parseMenuRows = rec => String(rec || '').split(',').filter(Boolean).map(t => { const h = t[0] === '!', q = (h ? t.slice(1) : t).split(':'); return { id: q[0], hidden: h, label: q.slice(1).join(':') }; });
  G.applyMenuRows = (entries, rec) => {              // entries: [{ id, label, run }] in the built-in order
    const rules = G.parseMenuRows(rec); if (!rules.length) return entries;
    const slots = [], listed = [];
    entries.forEach((e, i) => { if (rules.some(r => r.id === e.id)) { slots.push(i); } });
    rules.forEach(r => { const e = entries.find(x => x.id === r.id); if (e && listed.indexOf(e) < 0) listed.push(e); });
    const out = entries.slice(); slots.forEach((at, k) => { out[at] = listed[k]; });
    return out.map(e => { const r = rules.find(x => x.id === e.id); return r && r.label ? Object.assign({}, e, { label: r.label.toUpperCase() }) : e; }).filter(e => { const r = rules.find(x => x.id === e.id); return !(r && r.hidden); });
  };

  async function openMenu() {
    G.audio.sfx('select');
    while (true) {
      const extra = (G.story.menuExtra && G.story.menuExtra()) || [];      // a story may add entries: [{ label, run }]
      const all = G.applyMenuRows(HEAD.map(e => ({ id: e.id, label: e.label(), run: e.run })).concat(extra.map((e, k) => { const o = Object.assign({}, e); o.id = 'x' + k; return o; }), TAIL.map(e => ({ id: e.id, label: e.label(), run: e.run }))), G.menuRowsRecord());
      const items = all.map(e => e.label).concat(['CLOSE']);
      const i = await G.ask(items, { ui: 'pause', rows: items.length, idx: G.menuIdx });
      if (i < 0 || i === items.length - 1) return;
      G.menuIdx = i;
      await all[i].run();
    }
  }

  async function showGoal() {
    const s = G.S, f = s.flags;
    const body = G.goalText(f) + '\n\n' + G.story.hero.name + '  Lv ' + s.level + '\n' + G.story.hero.hpLabel + ' ' + s.hp + '/' + R.maxHp(s.level) +
      '\nXP ' + s.xp + '/' + R.xpNeed(s.level) + '\nJournal ' + s.journal.length + '/' + G.JOURNAL.length;
    await G.panel('GOAL', body);
  }

  async function showJournal() {
    const s = G.S;
    let idx = 0;
    while (true) {
      const entries = G.JOURNAL.filter(j => s.journal.includes(j.id));
      if (!entries.length) { await G.say('The journal is empty. Talk to people and look around.'); return; }
      const items = entries.map(e => e.title).concat(['BACK']);
      const i = await G.ask(items, { ui: 'journal', rows: Math.min(items.length, 10), idx });
      if (i < 0 || i === items.length - 1) return;
      idx = i;
      await G.panel(entries[i].title.toUpperCase(), entries[i].text);
    }
  }

  /* the bag: usable items are defined by the story (R.ITEMS); counts live in the save (G.S.bag) */
  G.bagItems = () => Object.keys(R.ITEMS).map(k => R.ITEMS[k]).filter(it => (G.S.bag[it.key] || 0) > 0);
  G.bagLabel = it => it.name + ' x' + G.S.bag[it.key];

  async function showBag() {
    const s = G.S;
    let idx = 0;
    while (true) {
      const have = G.bagItems();                                    // usable items from the story's R.ITEMS table
      const extra = (G.story.carried && G.story.carried()) || [];   // pocket items from the story: [{ name, text }] to read, or [{ name, use }] to do something
      const items = have.map(G.bagLabel).concat(extra.map(e => e.name), ['BACK']);
      if (items.length === 1) { await G.say('The bag is empty.'); return; }
      const i = await G.ask(items, { ui: 'bag', rows: Math.min(items.length, 9), idx });
      if (i < 0 || i === items.length - 1) return;
      idx = i;
      if (i < have.length) {
        const it = have[i];
        const max = R.maxHp(s.level);
        if (s.hp >= max) { await G.say(G.T('bagFullMenu')); return; }
        s.bag[it.key]--;
        const before = s.hp; s.hp = Math.min(max, s.hp + it.heal);
        G.audio.sfx('heal');
        await G.say(G.T('ate', s.hp - before, it));
        return;
      }
      const ex = extra[i - have.length];
      if (ex.use) { if (await ex.use()) return; }                  // an item that does something: { name, use } (true closes the bag)
      else await G.say(ex.text);
    }
  }

  G.openMenu = openMenu;
})();
