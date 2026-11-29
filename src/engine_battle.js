/* engine_battle.js - ENGINE. Turn-based encounters: wild-encounter roll, battle screen flow,
   FIGHT / BAG / RUN, enemy turns, XP and levelling. The maths lives in rules.js; the moves, items and
   enemies come from the story's tables (story_rules.js). An enemy may name its own music (def.music).
   The story plugs in extras through hooks on G.story (battleInit, battleStart, battleActions,
   battleAction, afterAction, afterWild, onDefeat) - the rumor mill is one such extra. */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;

  /* ================= wild encounters & battle flow ================= */
  G.wildEncounter = async function () {
    const key = R.WILD_TABLE[Math.floor(Math.random() * R.WILD_TABLE.length)];
    const res = await G.startBattle(R.ENEMIES[key]);
    G.stepsSince = 0;
    if (G.story.afterWild) await G.story.afterWild(res);
  };

  G.startBattle = async function (def) {
    G.audio.stop(); G.audio.sfx('encounter');
    for (let i = 0; i < 6; i++) { G.flash(4); await G.wait(6); }
    await G.fadeOut();
    const res = await runBattle(def);
    if (res === 'lose') {
      await G.story.onDefeat();
    } else {
      G.audio.music(G.map.music);
      await G.fadeIn();
    }
    return res;
  };

  async function runBattle(def) {
    const s = G.S;
    const B = G.btl = {
      def, ehp: def.hp, emax: def.hp, edisp: def.hp, pdisp: s.hp,
      lines: [], shown: 0, hint: '', menu: null, shakeE: 0, shakeP: 0, weak: 0, bonus: 0,
      cheered: false, boss: !!def.boss, edead: false, wide: true, skip: 0, xpBonus: 0, winMsg: null
    };
    if (G.story.battleInit) G.story.battleInit(B, def);   // story can add its own battle state
    const ctx = { B, s, def, bmsg, bask, animHp };         // handed to the story's battle hooks
    G.audio.music(def.music || 'battle');
    G.state.scene = 'battle';
    await G.fadeIn();

    async function bmsg(text, o) {
      o = o || {};
      const hold = o.hold == null ? 40 : o.hold;
      const pages = G.paginate(text, 24, 3);
      B.wide = true; B.menu = null;
      for (let i = 0; i < pages.length; i++) {
        B.lines = pages[i];
        const total = B.lines.reduce((a, l) => a + l.length, 0);
        B.shown = 0; let acc = 0;
        G.input.clear();
        while (B.shown < total) {
          await G.frame(); acc += 1.3; B.shown = Math.min(total, Math.floor(acc));
          const b = G.input.pop(); if (b === 'a' || b === 'b') B.shown = total;
        }
        for (let h = 0; h < hold; h++) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'b') break; }
      }
    }

    async function bask(items, onIdx, startIdx) {
      B.lines = []; B.wide = false;
      const m = B.menu = { items, idx: startIdx || 0 };
      G.input.clear();
      let result;
      if (onIdx) onIdx(m.idx);
      while (true) {
        await G.frame();
        const b = G.input.pop();
        if (b === 'up') { m.idx = (m.idx + items.length - 1) % items.length; G.audio.sfx('move'); if (onIdx) onIdx(m.idx); }
        else if (b === 'down') { m.idx = (m.idx + 1) % items.length; G.audio.sfx('move'); if (onIdx) onIdx(m.idx); }
        else if (b === 'a') { result = m.idx; G.audio.sfx('select'); break; }
        else if (b === 'b') { result = -1; G.audio.sfx('back'); break; }
      }
      B.menu = null;
      return result;
    }

    async function animHp() {
      while (B.edisp !== B.ehp || B.pdisp !== s.hp) {
        B.edisp += Math.sign(B.ehp - B.edisp);
        B.pdisp += Math.sign(s.hp - B.pdisp);
        await G.frame();
      }
    }

    async function playerMove(key) {
      const mv = R.MOVES[key];
      s.pp[key]--;
      await bmsg(G.T('used', mv.name), { hold: 22 });
      if (mv.kind === 'dmg') {
        const r = R.playerAttack(mv, s.level, Math.random, B.bonus);
        if (!r.hit) { G.audio.sfx('miss'); await bmsg('But it missed!'); return; }
        B.bonus = 0; G.audio.sfx('hit'); B.shakeE = 14;
        B.ehp = Math.max(0, B.ehp - r.dmg);
        await animHp();
        await bmsg('Hit for ' + r.dmg + '!', { hold: 18 });
      } else if (mv.kind === 'weaken') {
        B.weak = 2; G.audio.sfx('select');
        await bmsg(G.T('weaken'));
      } else if (mv.kind === 'heal') {
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + mv.heal);
        G.audio.sfx('heal'); await animHp();
        await bmsg(G.T('healMove', s.hp - before));
      }
    }

    async function enemyTurn() {
      const mv = R.pickEnemyMove(def, Math.random);
      await bmsg(mv.text, { hold: 20 });
      const wasWeak = B.weak > 0;
      const r = R.enemyAttack(mv, B.weak, Math.random);
      if (B.weak > 0) B.weak--;
      if (!r.hit) { G.audio.sfx('miss'); await bmsg('It missed!'); return; }
      G.audio.sfx('hurt'); B.shakeP = 14;
      s.hp = Math.max(0, s.hp - r.dmg);
      await animHp();
      await bmsg(G.T('took', r.dmg, wasWeak), { hold: 22 });
    }


    await bmsg(def.intro, { hold: 45 });
    if (G.story.battleStart) await G.story.battleStart(ctx);
    let result = null;
    while (!result) {
      B.lines = []; B.hint = 'What will\n' + G.story.hero.name + ' do?';
      const top = ['FIGHT'];
      const extra = G.story.battleActions ? G.story.battleActions(ctx) : [];   // extra menu entries from the story
      top.push.apply(top, extra);
      top.push('BAG', 'RUN');
      const c = await bask(top);
      const act = c < 0 ? null : top[c];
      let acted = false;
      if (act === 'FIGHT') {
        const names = R.MOVE_ORDER.map(k => R.MOVES[k].name);
        const mi = await bask(names, i => { const k = R.MOVE_ORDER[i]; B.hint = R.MOVES[k].desc + '\nPP ' + s.pp[k] + '/' + R.MOVES[k].pp; });
        if (mi < 0) continue;
        const key = R.MOVE_ORDER[mi];
        if (s.pp[key] <= 0) { await bmsg('No PP left for that move!'); continue; }
        await playerMove(key); acted = true;
      } else if (extra.includes(act)) {
        acted = await G.story.battleAction(act, ctx);
        if (!acted) continue;
      } else if (act === 'BAG') {
        const have = G.bagItems();                          // the story's items (R.ITEMS) the hero is carrying
        B.hint = 'Pick an item.';
        const labels = have.length ? have.map(G.bagLabel) : ['(EMPTY)'];
        const bi = await bask(labels.concat(['BACK']));
        if (bi < 0 || bi >= labels.length) continue;
        if (!have.length) { await bmsg('Nothing to use.'); continue; }
        if (s.hp >= R.maxHp(s.level)) { await bmsg(G.T('bagFull')); continue; }
        const it = have[bi];
        s.bag[it.key]--;
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + it.heal);
        G.audio.sfx('heal'); await animHp();
        await bmsg(G.T('ate', s.hp - before, it));
        acted = true;
      } else if (act === 'RUN') {
        if (def.boss) { await bmsg(G.T('runBoss')); continue; }
        if (Math.random() < 0.7) { await bmsg(G.T('runOk')); result = 'run'; break; }
        await bmsg('Couldn\'t get away!'); acted = true;
      } else continue;

      if (B.ehp <= 0) { result = 'win'; break; }
      if (G.story.afterAction) await G.story.afterAction(ctx);
      if (acted) {
        if (B.skip > 0) { B.skip--; await bmsg(B.skipMsg || 'The foe loses its turn!'); }
        else await enemyTurn();
        if (s.hp <= 0) { result = 'lose'; break; }
      }
    }

    if (result === 'win') {
      B.shakeE = 26; await G.wait(28);
      B.edead = true;
      await bmsg(B.winMsg || def.win);
      G.audio.stop(); G.audio.sfx('win');
      const gain = def.xp + B.xpBonus;
      await bmsg(G.T('xp', gain));
      s.xp += gain;
      while (s.xp >= R.xpNeed(s.level)) {
        s.xp -= R.xpNeed(s.level); s.level++;
        s.hp = Math.min(R.maxHp(s.level), s.hp + 5);
        G.audio.sfx('level'); await animHp();
        await bmsg(G.T('level', s.level, R.maxHp(s.level)));
      }
      if (!def.boss && s.hp < R.maxHp(s.level)) {
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + R.WIN_HEAL);
        await animHp();
        await bmsg(G.T('breath', s.hp - before));
      }
    } else if (result === 'lose') {
      G.audio.stop(); G.audio.sfx('lose');
      await bmsg(G.T('lose'), { hold: 60 });
    }
    await G.fadeOut();
    G.btl = null; G.state.scene = 'world';
    return result;
  }
})();
