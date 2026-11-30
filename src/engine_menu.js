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

  /* back to the page that lists the stories; the game is saved first so nothing is lost */
  async function leaveToStoryMenu() {
    const i = await G.ask(['STAY HERE', 'STORY MENU'], { x: 60, y: 60, w: 84 });
    if (i !== 1) return;
    try { G.saveGame(); } catch (e) { /* no storage: nothing to save */ }
    if (typeof location !== 'undefined') location.href = G.HOME || 'index.html';
    else G.leftToStoryMenu = true;                                      // (headless tests have no page to leave)
  }

  async function openMenu() {
    G.audio.sfx('select');
    while (true) {
      const extra = (G.story.menuExtra && G.story.menuExtra()) || [];      // a story may add entries: [{ label, run }]
      const all = HEAD.map(e => ({ label: e.label(), run: e.run })).concat(extra, TAIL.map(e => ({ label: e.label(), run: e.run })));
      const items = all.map(e => e.label).concat(['CLOSE']);
      const i = await G.ask(items, { x: 92, y: 4, w: 64, rows: items.length, idx: G.menuIdx });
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
      const i = await G.ask(items, { x: 16, y: 6, w: 128, rows: Math.min(items.length, 10), idx });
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
      const extra = (G.story.carried && G.story.carried()) || [];   // inert pocket items from the story: [{ name, text }]
      const items = have.map(G.bagLabel).concat(extra.map(e => e.name), ['BACK']);
      if (items.length === 1) { await G.say('The bag is empty.'); return; }
      const i = await G.ask(items, { x: 70, y: 30, w: 86, rows: Math.min(items.length, 9), idx });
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
      await G.say(extra[i - have.length].text);
    }
  }

  G.openMenu = openMenu;
})();
