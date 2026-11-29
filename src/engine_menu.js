/* engine_menu.js - ENGINE. The pause menu (goal, journal, bag, save, sound) and its screens.
   Journal entries and the goal text come from the story (data.js); wording from G.story.text;
   bag items from the story's R.ITEMS table and G.story.carried(). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;

  /* ================= pause menu ================= */
  async function openMenu() {
    G.audio.sfx('select');
    while (true) {
      const extra = (G.story.menuExtra && G.story.menuExtra()) || [];      // a story may add entries: [{ label, run }]
      const items = ['GOAL', 'JOURNAL', 'BAG', 'SAVE', 'SOUND ' + (G.audio.isMuted() ? 'OFF' : 'ON')].concat(extra.map(e => e.label), ['CLOSE']);
      const i = await G.ask(items, { x: 92, y: 4, w: 64, rows: items.length, idx: G.menuIdx });
      if (i < 0 || i === items.length - 1) return;
      G.menuIdx = i;
      if (i === 0) await showGoal();
      else if (i === 1) await showJournal();
      else if (i === 2) await showBag();
      else if (i === 3) { const ok = G.saveGame(); await G.say(ok ? 'Game saved.' : 'Saving is not available in this browser.'); }
      else if (i === 4) { G.audio.setMuted(!G.audio.isMuted()); G.audio.init(); }
      else await extra[i - 5].run();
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
