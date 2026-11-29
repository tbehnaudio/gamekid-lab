/* engine_menu.js - ENGINE. The pause menu (goal, journal, bag, save, sound) and its screens.
   Journal entries and the goal text come from the story (data.js); wording from G.story.text. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;

  /* ================= pause menu ================= */
  async function openMenu() {
    G.audio.sfx('select');
    while (true) {
      const items = ['GOAL', 'JOURNAL', 'BAG', 'SAVE', 'SOUND ' + (G.audio.isMuted() ? 'OFF' : 'ON'), 'CLOSE'];
      const i = await G.ask(items, { x: 92, y: 4, w: 64, rows: 6, idx: G.menuIdx });
      if (i < 0 || i === 5) return;
      G.menuIdx = i;
      if (i === 0) await showGoal();
      else if (i === 1) await showJournal();
      else if (i === 2) await showBag();
      else if (i === 3) { const ok = G.saveGame(); await G.say(ok ? 'Game saved.' : 'Saving is not available in this browser.'); }
      else if (i === 4) { G.audio.setMuted(!G.audio.isMuted()); G.audio.init(); }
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

  async function showBag() {
    const s = G.S;
    let idx = 0;
    while (true) {
      const n = s.bag.teacake || 0;
      const extra = (G.story.carried && G.story.carried()) || [];   // inert pocket items from the story: [{ name, text }]
      const items = (n > 0 ? ['TEACAKE x' + n] : []).concat(extra.map(e => e.name), ['BACK']);
      if (items.length === 1) { await G.say('The bag is empty.'); return; }
      const i = await G.ask(items, { x: 70, y: 30, w: 86, rows: Math.min(items.length, 9), idx });
      if (i < 0 || i === items.length - 1) return;
      idx = i;
      if (n > 0 && i === 0) {
        const max = R.maxHp(s.level);
        if (s.hp >= max) { await G.say(G.T('bagFullMenu')); return; }
        s.bag.teacake--;
        const before = s.hp; s.hp = Math.min(max, s.hp + R.ITEMS.teacake.heal);
        G.audio.sfx('heal');
        await G.say(G.T('ate', s.hp - before));
        return;
      }
      await G.say(extra[i - (n > 0 ? 1 : 0)].text);
    }
  }

  G.openMenu = openMenu;
})();
