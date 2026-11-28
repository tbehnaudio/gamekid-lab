/* game.js - world, dialogue, menus, battles, scenes, main loop */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };

  G.state = { scene: 'title' };
  G.busy = false;
  G.fadeV = 0; G.flashN = 0;
  G.dlg = null; G.listUI = null; G.panelUI = null; G.toastUI = null; G.btl = null;
  G.stepsSince = 0; G.menuIdx = 0;

  /* ================= save data ================= */
  function newSave() {
    const pp = {}; R.MOVE_ORDER.forEach(k => { pp[k] = R.MOVES[k].pp; });
    return {
      v: 1, map: 'house', x: 6, y: 7, dir: 'up',
      level: 1, xp: 0, hp: R.maxHp(1), pp, bag: { teacake: 0 },
      flags: { atticus: false, cal: false, jem: false, steph: false, dill: false, days: 0, ready: false, done: false },
      journal: [], rumors: { kind: 0, silly: 0 }, traced: {}
    };
  }
  const F = () => G.S.flags;

  G.saveGame = function () {
    const P = G.player, s = G.S;
    s.map = G.mapId; s.x = P.tx; s.y = P.ty; s.dir = P.dir;
    return G.store.write(s);
  };
  G.autosave = function () { G.saveGame(); };

  /* ================= world ================= */
  function makeEnt(x, y, dir, style) { return { tx: x, ty: y, dir, style, mx: 0, my: 0, prog: 0, moving: false, leg: 0, scripted: false }; }

  function setupWorld() {
    G.maps = G.buildMaps();
    G.npcs = G.NPC_DEFS.map(d => Object.assign(makeEnt(d.x, d.y, d.dir, G.STYLES[d.style]),
      { id: d.id, map: d.map, hidden: !!d.hidden, talk: d.talk }));
    G.player = makeEnt(0, 0, 'down', G.STYLES.scout);
  }
  G.npc = id => G.npcs.find(n => n.id === id);

  function applyFlags() {
    const f = F(), dill = G.npc('dill'), jem = G.npc('jem');
    dill.hidden = !f.dill;
    if (f.dill) { dill.tx = 35; dill.ty = 6; dill.dir = 'down'; jem.tx = 34; jem.ty = 6; jem.dir = 'right'; }
    if (f.done) { jem.tx = 42; jem.ty = 7; jem.dir = 'up'; dill.hidden = false; dill.tx = 44; dill.ty = 7; dill.dir = 'up'; }
  }

  function loadMap(id, x, y, dir) {
    G.mapId = id; G.map = G.maps[id];
    const P = G.player;
    P.tx = x; P.ty = y; P.dir = dir || 'down'; P.moving = false; P.prog = 0; P.mx = 0; P.my = 0;
    G.audio.music(G.map.music);
  }

  const tileAt = (x, y) => (x < 0 || y < 0 || x >= G.map.w || y >= G.map.h) ? null : G.map.t[y][x];
  function npcAt(x, y) {
    return G.npcs.find(n => n.map === G.mapId && !n.hidden &&
      ((n.tx === x && n.ty === y) || (n.moving && n.tx + n.mx === x && n.ty + n.my === y)));
  }
  function solidAt(x, y) {
    const t = tileAt(x, y);
    if (t === null || G.SOLID.has(t)) return true;
    return !!npcAt(x, y);
  }
  const warpAt = (x, y) => (G.WARPS[G.mapId] || []).find(w => w.x === x && w.y === y);

  function stepEnt(e) {
    if (!e.moving) return;
    e.prog += 2;
    if (e.prog >= 16) {
      e.tx += e.mx; e.ty += e.my; e.mx = 0; e.my = 0; e.prog = 0; e.moving = false; e.leg ^= 1;
      if (e === G.player && !e.scripted) { G.mv.chain = true; onPlayerStep(); }
    }
  }

  /* scripted walking: path like "uurr" (u/d/l/r), ignores collisions */
  G.walk = async function (ent, path) {
    const map = { u: 'up', d: 'down', l: 'left', r: 'right' };
    for (const ch of path) {
      const dir = map[ch]; const [dx, dy] = DIRS[dir];
      ent.dir = dir; ent.mx = dx; ent.my = dy; ent.prog = 0; ent.moving = true; ent.scripted = true;
      while (ent.moving) await G.frame();
      ent.scripted = false;
    }
  };

  function tryMove(dir) {
    const P = G.player; P.dir = dir;
    const [dx, dy] = DIRS[dir], nx = P.tx + dx, ny = P.ty + dy;
    if (solidAt(nx, ny)) return;
    const w = warpAt(nx, ny);
    if (w && w.requires && !w.requires(F())) { G.runScript(() => G.say(w.deny ? w.deny() : 'Not yet.')); return; }
    P.mx = dx; P.my = dy; P.prog = 0; P.moving = true; G.mv.steps++;
  }

  function onPlayerStep() {
    const P = G.player, f = F();
    G.stepsSince++;
    const w = warpAt(P.tx, P.ty);
    if (w) { G.runScript(() => doWarp(w)); return; }
    if (G.mapId === 'street' && !f.dill && f.atticus && f.cal && f.jem && f.steph && P.ty === 7 && P.tx >= 34 && P.tx <= 36) {
      G.runScript(G.scenes.dill); return;
    }
    if (G.ENCOUNTER.has(tileAt(P.tx, P.ty)) && G.stepsSince >= 4 && Math.random() < 0.13) G.runScript(wildEncounter);
  }

  async function doWarp(w) {
    G.audio.sfx(w.sfx || 'door');
    await G.fadeOut();
    loadMap(w.to, w.tx, w.ty, w.dir);
    await G.fadeIn();
  }

  async function interact() {
    const P = G.player, [dx, dy] = DIRS[P.dir], x = P.tx + dx, y = P.ty + dy;
    const n = npcAt(x, y);
    if (n && n.talk) { n.dir = OPP[P.dir]; G.audio.sfx('select'); await n.talk(); return; }
    const o = G.OBJECTS[G.mapId + ':' + x + ',' + y];
    if (o) { G.audio.sfx('select'); await o(); }
  }

  /* ================= script runner ================= */
  function resetUI() { G.dlg = null; G.listUI = null; G.panelUI = null; G.fadeV = 0; if (G.state.scene === 'battle') { G.btl = null; G.state.scene = 'world'; } }
  G.runScript = function (fn) {
    if (G.busy) return false;
    G.busy = true; G.input.clear();
    Promise.resolve().then(fn)
      .catch(e => { console.error('script error', e); resetUI(); })
      .finally(() => { G.busy = false; G.input.clear(); });
    return true;
  };

  /* ================= fades, flash, toast ================= */
  G.fadeOut = async function () { for (let i = 1; i <= 18; i++) { G.fadeV = i / 18; await G.frame(); } G.fadeV = 1; };
  G.fadeIn = async function () { for (let i = 17; i >= 0; i--) { G.fadeV = i / 18; await G.frame(); } G.fadeV = 0; };
  G.flash = function (n) { G.flashN = n; };
  G.toast = function (text) { G.toastUI = { text: G.sanitize(text), t: 110 }; };
  G.walkMany = (list) => Promise.all(list.map(([e, p]) => G.walk(e, p)));

  G.unlock = function (id) {
    const s = G.S;
    if (s.journal.includes(id)) return false;
    s.journal.push(id);
    const e = G.JOURNAL.find(j => j.id === id);
    if (e) { G.toast('NEW: ' + e.title); }
    return true;
  };

  /* ================= dialogue ================= */
  G.say = async function (text, opts) {
    opts = opts || {};
    G.input.clear();
    const pages = G.paginate(text, 24, 3);
    for (let pi = 0; pi < pages.length; pi++) {
      const pg = pages[pi];
      const total = pg.reduce((a, l) => a + l.length, 0);
      const d = G.dlg = { lines: pg, name: opts.name || null, shown: 0, total };
      let acc = 0;
      while (true) {
        await G.frame();
        const b = G.input.pop();
        if (d.shown < d.total) {
          acc += 0.9;
          const ns = Math.min(d.total, Math.floor(acc));
          if (ns > d.shown && ns % 3 === 0) G.audio.sfx('blip');
          d.shown = ns;
          if (b === 'a' || b === 'b') d.shown = d.total;
        } else if (b === 'a' || b === 'b') { G.audio.sfx('page'); break; }
      }
    }
    if (!opts.keep) G.dlg = null;
  };
  G.hideDlg = () => { G.dlg = null; };

  /* list menu: returns chosen index, or -1 if cancelled */
  G.ask = async function (items, o) {
    o = o || {};
    G.input.clear();
    const ui = G.listUI = {
      items: items.slice(), idx: o.idx || 0, x: o.x == null ? 84 : o.x, y: o.y == null ? 4 : o.y,
      w: o.w || 72, rows: o.rows || Math.min(items.length, 8), top: 0
    };
    let result;
    while (true) {
      if (ui.idx < ui.top) ui.top = ui.idx;
      if (ui.idx >= ui.top + ui.rows) ui.top = ui.idx - ui.rows + 1;
      await G.frame();
      const b = G.input.pop();
      if (b === 'up') { ui.idx = (ui.idx + ui.items.length - 1) % ui.items.length; G.audio.sfx('move'); }
      else if (b === 'down') { ui.idx = (ui.idx + 1) % ui.items.length; G.audio.sfx('move'); }
      else if (b === 'a') { result = ui.idx; G.audio.sfx('select'); break; }
      else if (b === 'b' && o.cancel !== false) { result = -1; G.audio.sfx('back'); break; }
    }
    G.listUI = null;
    return result;
  };

  /* full-screen text viewer */
  G.panel = async function (title, body) {
    const lines = G.wrap(body, 24);
    const ui = G.panelUI = { title, lines, top: 0, rows: 11 };
    G.input.clear();
    while (true) {
      await G.frame();
      const b = G.input.pop();
      const maxTop = Math.max(0, lines.length - ui.rows);
      if (b === 'up' && ui.top > 0) ui.top--;
      else if (b === 'down' && ui.top < maxTop) ui.top++;
      else if (b === 'a' || b === 'b') {
        if (b === 'a' && ui.top < maxTop) ui.top = Math.min(maxTop, ui.top + ui.rows - 1);
        else { G.audio.sfx('back'); break; }
      }
    }
    G.panelUI = null;
  };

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
    const body = G.goalText(f) + '\n\nSCOUT  Lv ' + s.level + '\nNERVE ' + s.hp + '/' + R.maxHp(s.level) +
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
    const n = s.bag.teacake || 0;
    if (n <= 0) { await G.say('The bag is empty.'); return; }
    const i = await G.ask(['TEACAKE x' + n, 'BACK'], { x: 70, y: 40, w: 86 });
    if (i !== 0) return;
    const max = R.maxHp(s.level);
    if (s.hp >= max) { await G.say('Scout\'s nerve is already full.'); return; }
    s.bag.teacake--;
    const before = s.hp; s.hp = Math.min(max, s.hp + R.ITEMS.teacake.heal);
    G.audio.sfx('heal');
    await G.say('Scout nibbled a teacake. Nerve +' + (s.hp - before) + '!');
  }

  /* ================= wild encounters & battle flow ================= */
  async function wildEncounter() {
    const f = F();
    const key = R.WILD_TABLE[Math.floor(Math.random() * R.WILD_TABLE.length)];
    const res = await G.startBattle(R.ENEMIES[key]);
    G.stepsSince = 0;
    if (res === 'win' && f.dill && f.days < 3) {
      f.days++;
      if (f.days === 1) await G.say('One day gone. Jem is still stalling.');
      else if (f.days === 2) await G.say('Two days gone. Jem has gone very quiet.');
      else {
        f.ready = true;
        await G.say('The third day is done.');
        await G.say('All right. To the Radley gate.', { name: 'JEM' });
        await G.say('Goal updated: head east to the Radley gate.');
        G.autosave();
      }
    }
  }

  G.startBattle = async function (def) {
    G.audio.stop(); G.audio.sfx('encounter');
    for (let i = 0; i < 6; i++) { G.flash(4); await G.wait(6); }
    await G.fadeOut();
    const res = await runBattle(def);
    if (res === 'lose') {
      const s = G.S;
      s.hp = R.maxHp(s.level);
      R.MOVE_ORDER.forEach(k => { s.pp[k] = R.MOVES[k].pp; });
      applyFlags();
      loadMap('house', 7, 4, 'left');
      await G.fadeIn();
      await G.say('My nerve gave out. Cal heard the ruckus and carried me home.');
      await G.say('A glass of cool water and a rest on the rug put me right.');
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
      cheered: false, boss: !!def.boss, edead: false, wide: true, skip: 0, xpBonus: 0, winMsg: null,
      rumor: def.key === 'rumor' ? R.RUMORS[Math.floor(Math.random() * R.RUMORS.length)] : null
    };
    G.audio.music(def.boss ? 'dread' : 'battle');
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
      await bmsg('SCOUT used ' + mv.name + '!', { hold: 22 });
      if (mv.kind === 'dmg') {
        const r = R.playerAttack(mv, s.level, Math.random, B.bonus);
        if (!r.hit) { G.audio.sfx('miss'); await bmsg('But it missed!'); return; }
        B.bonus = 0; G.audio.sfx('hit'); B.shakeE = 14;
        B.ehp = Math.max(0, B.ehp - r.dmg);
        await animHp();
        await bmsg('Hit for ' + r.dmg + '!', { hold: 18 });
      } else if (mv.kind === 'weaken') {
        B.weak = 2; G.audio.sfx('select');
        await bmsg('The foe\'s next two attacks will hit softer!');
      } else if (mv.kind === 'heal') {
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + mv.heal);
        G.audio.sfx('heal'); await animHp();
        await bmsg('Scout remembers Atticus\'s calm. Nerve +' + (s.hp - before) + '!');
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
      await bmsg('Scout took ' + r.dmg + (wasWeak ? ' (softened)' : '') + '!', { hold: 22 });
    }

    /* ---- the rumor mill: trace a rumor to its source, or twist it into your own ---- */
    async function traceRumor() {
      const ru = B.rumor, kids = Object.keys(R.KIDS);
      const shuffle = a => a.slice().sort(() => Math.random() - 0.5);
      const cand = shuffle([ru.src].concat(shuffle(kids.filter(k => k !== ru.src)).slice(0, 2)));
      G.unlock('rumormill');
      await bmsg('Scout thinks it over.', { hold: 15 });
      await bmsg('The rumor said: "' + ru.text + '"', { hold: 30 });
      await bmsg('Who sounds like the one who started it?', { hold: 8 });
      const pick = await bask(cand.map(k => R.KIDS[k].name), i => { B.hint = R.KIDS[cand[i]].tell; });
      if (pick < 0) return false;
      const kid = R.KIDS[cand[pick]];
      if (kid.id !== ru.src) {
        await bmsg(kid.name + ' says: "Wasn\'t me!"');
        await bmsg('Wrong kid. The rumor smirks and keeps going.');
        return true;
      }
      G.audio.sfx('select');
      await bmsg(kid.name + ' says: "' + kid.line + '"');
      await bmsg('Traced! The rumor has nowhere left to hide.');
      G.unlock(kid.id); s.traced[kid.id] = true;
      B.winMsg = 'Without its storyteller, the rumor faded.'; B.xpBonus = 4;
      B.ehp = 0; await animHp();
      return true;
    }

    async function rewriteRumor() {
      G.unlock('rumormill');
      await bmsg('Scout takes the rumor and starts to twist it...', { hold: 25 });
      const picks = [];
      for (let k = 0; k < R.TWIST.length; k++) {
        const slot = R.TWIST[k];
        const opts = slot.opts.slice().sort(() => Math.random() - 0.5);
        B.lines = []; B.menu = null; B.wide = true; B.hint = slot.label;
        const i = await G.ask(opts.map(o => o.w.toUpperCase()), { x: 2, y: 52, w: 156, rows: 3 });
        if (i < 0) return false;
        picks.push(opts[i]);
      }
      const text = picks[0].w + ' ' + picks[1].w + ' ' + picks[2].w + '.';
      await bmsg('"' + text + '"', { hold: 45 });
      const flavor = R.twistFlavor(picks.map(p => p.t));
      if (flavor === 'kind' || flavor === 'silly') {
        const key = flavor === 'kind' ? 'kind' : 'silly';
        G.audio.sfx('heal');
        await bmsg(flavor === 'kind'
          ? 'The rumor listens. Then it goes soft and drifts away, gentler than it came.'
          : 'The rumor snorts, then giggles itself to pieces.');
        if (s.rumors[key] < R.RUMOR_CAP) {
          s.rumors[key]++;
          await bmsg('Scout now carries a ' + key.toUpperCase() + ' RUMOR! It might help against something bigger.');
        } else {
          await bmsg('Scout already carries two ' + key.toUpperCase() + ' RUMORS, so this one spreads on its own.');
        }
        B.winMsg = 'The rumor is Scout\'s now.'; B.xpBonus = 2;
        B.ehp = 0; await animHp();
        return true;
      }
      if (flavor === 'spooky') {
        await bmsg('Oh no. It came out creepier than planned! The rumor swells.');
        B.ehp = Math.min(B.emax, B.ehp + 5); await animHp();
        return true;
      }
      await bmsg('The story tangles up. Even the rumor looks confused.');
      B.ehp = Math.max(1, B.ehp - 2); await animHp();
      return true;
    }

    async function spreadRumor() {
      B.hint = 'Spread a rumor?';
      const ri = await bask(['KIND x' + s.rumors.kind, 'SILLY x' + s.rumors.silly, 'BACK'], i => {
        B.hint = ['A gentle story about Boo. Dread -' + R.KIND_DMG + '.', 'A funny story. The foe loses a turn.', ''][i];
      });
      if (ri === 0) {
        if (s.rumors.kind <= 0) { await bmsg('Scout has no KIND RUMOR left.'); return false; }
        s.rumors.kind--; G.audio.sfx('heal');
        await bmsg('Scout spreads her KIND RUMOR: Boo leaves gifts for kids. The dread loosens a little.');
        B.ehp = Math.max(0, B.ehp - R.KIND_DMG); B.shakeE = 12; await animHp();
        return true;
      }
      if (ri === 1) {
        if (s.rumors.silly <= 0) { await bmsg('Scout has no SILLY RUMOR left.'); return false; }
        s.rumors.silly--; G.audio.sfx('select');
        await bmsg('Scout spreads her SILLY RUMOR. Somewhere in the walls, something giggles.');
        B.skip = 1;
        return true;
      }
      return false;
    }

    async function rumorMenu() {
      if (def.boss) return spreadRumor();
      B.hint = 'Work the rumor.';
      const ri = await bask(['TRACE IT', 'REWRITE IT', 'BACK'], i => { B.hint = ['Find out who started it.', 'Twist it into a rumor of your own.', ''][i]; });
      if (ri === 0) return traceRumor();
      if (ri === 1) return rewriteRumor();
      return false;
    }

    await bmsg(def.intro, { hold: 45 });
    if (B.rumor) await bmsg('It whispers: "' + B.rumor.text + '"', { hold: 40 });
    let result = null;
    while (!result) {
      B.lines = []; B.hint = 'What will\nSCOUT do?';
      const top = ['FIGHT'];
      if (def.key === 'rumor' || (def.boss && s.rumors.kind + s.rumors.silly > 0)) top.push('RUMOR');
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
      } else if (act === 'RUMOR') {
        acted = await rumorMenu();
        if (!acted) continue;
      } else if (act === 'BAG') {
        const n = s.bag.teacake || 0;
        B.hint = 'Pick an item.';
        const bi = await bask([n > 0 ? 'TEACAKE x' + n : '(EMPTY)', 'BACK']);
        if (bi !== 0) continue;
        if (n <= 0) { await bmsg('Nothing to use.'); continue; }
        if (s.hp >= R.maxHp(s.level)) { await bmsg('Scout\'s nerve is already full!'); continue; }
        s.bag.teacake--;
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + R.ITEMS.teacake.heal);
        G.audio.sfx('heal'); await animHp();
        await bmsg('Scout nibbled a teacake. Nerve +' + (s.hp - before) + '!');
        acted = true;
      } else if (act === 'RUN') {
        if (def.boss) { await bmsg('There is no running from a dare!'); continue; }
        if (Math.random() < 0.7) { await bmsg('Scout slipped away safely!'); result = 'run'; break; }
        await bmsg('Couldn\'t get away!'); acted = true;
      } else continue;

      if (B.ehp <= 0) { result = 'win'; break; }
      if (B.boss && !B.cheered && B.ehp <= B.emax / 2) {
        B.cheered = true; B.bonus = R.BOSS_CHEER_BONUS;
        G.audio.sfx('select');
        await bmsg('DILL: "You can do it, Scout!"');
        await bmsg('Scout feels braver! Her next hit gets +' + R.BOSS_CHEER_BONUS + '.');
      }
      if (acted) {
        if (B.skip > 0) { B.skip--; await bmsg('The dread cannot stop giggling and loses its turn!'); }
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
      await bmsg('Scout earned ' + gain + ' XP.');
      s.xp += gain;
      while (s.xp >= R.xpNeed(s.level)) {
        s.xp -= R.xpNeed(s.level); s.level++;
        s.hp = Math.min(R.maxHp(s.level), s.hp + 5);
        G.audio.sfx('level'); await animHp();
        await bmsg('Scout grew to level ' + s.level + '! Max NERVE is now ' + R.maxHp(s.level) + '.');
      }
      if (!def.boss && s.hp < R.maxHp(s.level)) {
        const before = s.hp; s.hp = Math.min(R.maxHp(s.level), s.hp + R.WIN_HEAL);
        await animHp();
        await bmsg('Scout catches her breath. Nerve +' + (s.hp - before) + '.');
      }
    } else if (result === 'lose') {
      G.audio.stop(); G.audio.sfx('lose');
      await bmsg('Scout\'s nerve ran out...', { hold: 60 });
    }
    await G.fadeOut();
    G.btl = null; G.state.scene = 'world';
    return result;
  }

  /* ================= title, intro, chapter card ================= */
  async function titleFlow() {
    G.state.scene = 'title'; G.audio.music('title'); G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'start') break; }
    G.audio.sfx('select');
    const has = !!G.store.read();
    const items = has ? ['CONTINUE', 'NEW GAME'] : ['NEW GAME'];
    const i = await G.ask(items, { x: 44, y: 96, w: 72, cancel: false });
    if (items[i] === 'CONTINUE') await loadGame(); else await newGame();
  }

  async function newGame() {
    G.S = newSave(); setupWorld(); applyFlags();
    await G.fadeOut();
    G.state.scene = 'intro'; G.audio.stop();
    await G.fadeIn();
    await G.say('MAYCOMB, ALABAMA. A tired old town where summer slowed everything down.');
    await G.say('I will tell you how my brother Jem broke his arm.');
    await G.say('To tell it right, I have to start much earlier.');
    await G.say('It was the summer before I turned six.');
    await G.fadeOut();
    loadMap('house', 6, 7, 'up');
    G.state.scene = 'world';
    await G.fadeIn();
    await G.say('Move: arrows or WASD. Talk and confirm: Z or Space.');
    await G.say('Back: X. Menu: Esc or M. Testing: click anywhere to teleport.');
    await G.say('GOAL: Talk to Atticus and Calpurnia, then head out the front door.');
  }

  async function loadGame() {
    const raw = G.store.read();
    if (!raw || raw.v !== 1) { await newGame(); return; }
    const base = newSave();
    G.S = Object.assign(base, raw);
    G.S.flags = Object.assign(newSave().flags, raw.flags || {});
    G.S.pp = Object.assign(newSave().pp, raw.pp || {});
    G.S.bag = Object.assign({ teacake: 0 }, raw.bag || {});
    if (!Array.isArray(G.S.journal)) G.S.journal = [];
    G.S.rumors = Object.assign({ kind: 0, silly: 0 }, raw.rumors || {});
    G.S.traced = Object.assign({}, raw.traced || {});
    setupWorld(); applyFlags();
    await G.fadeOut();
    const mapId = G.maps[G.S.map] ? G.S.map : 'house';
    loadMap(mapId, G.S.x, G.S.y, G.S.dir);
    G.state.scene = 'world';
    await G.fadeIn();
  }

  G.showChapterCard = async function () {
    await G.fadeOut();
    G.state.scene = 'card'; G.toastUI = null; G.audio.music('title');
    await G.fadeIn();
    G.audio.sfx('win');
    G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'start') break; }
    await G.fadeOut();
    G.state.scene = 'world'; G.audio.music(G.map.music);
    await G.fadeIn();
  };

  /* ================= drawing ================= */
  function drawBox(x, y, w, h) {
    G.rect(x, y, w, h, 3); G.rect(x + 1, y + 1, w - 2, h - 2, 0);
    G.rect(x + 2, y + 2, w - 4, h - 4, 2); G.rect(x + 3, y + 3, w - 6, h - 6, 0);
  }
  function drawLinesRevealed(lines, shown, x, y, step, col) {
    let n = shown;
    for (let i = 0; i < lines.length; i++) {
      if (n <= 0) break;
      G.text(lines[i].slice(0, n), x, y + i * step, col == null ? 3 : col);
      n -= lines[i].length;
    }
  }
  function drawBar(x, y, w, frac) {
    G.rect(x, y, w + 4, 6, 3); G.rect(x + 1, y + 1, w + 2, 4, 1);
    const fw = Math.max(0, Math.min(w, Math.round(w * frac)));
    if (fw > 0) G.rect(x + 2, y + 1, fw, 4, frac > 0.5 ? G.C.EM : frac > 0.25 ? G.C.AM : G.C.RB);
  }

  function drawWorld() {
    const m = G.map, P = G.player;
    const px = P.tx * 16 + P.mx * P.prog, py = P.ty * 16 + P.my * P.prog;
    let cx = Math.round(px + 8 - 80), cy = Math.round(py + 8 - 72);
    cx = Math.max(0, Math.min(m.w * 16 - G.W, cx)); cy = Math.max(0, Math.min(m.h * 16 - G.H, cy));
    G.cam = { x: cx, y: cy };
    G.clear(3);
    const x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16);
    for (let ty = y0; ty <= y0 + 9; ty++) for (let tx = x0; tx <= x0 + 10; tx++) {
      const t = m.t[ty] && m.t[ty][tx]; if (!t) continue;
      G.ctx.drawImage(G.tiles[t] || G.tiles['.'], tx * 16 - cx, ty * 16 - cy);
    }
    const ents = G.npcs.filter(n => n.map === G.mapId && !n.hidden).concat([P])
      .sort((a, b) => (a.ty * 16 + a.my * a.prog) - (b.ty * 16 + b.my * b.prog));
    ents.forEach(e => {
      const ex = e.tx * 16 + e.mx * e.prog - cx, ey = e.ty * 16 + e.my * e.prog - cy;
      G.ctx.drawImage(G.sprite(e.style, e.dir, e.moving ? (e.leg ? 1 : 2) : 0), ex, ey);
    });
    const fx = G.tpFx;
    if (fx && fx.t > 0) {
      const k = (fx.t >> 1) & 1, bx = fx.x * 16 - cx, by = fx.y * 16 - cy;
      G.rect(bx, by, 16, 1, k ? 3 : 0); G.rect(bx, by + 15, 16, 1, k ? 3 : 0);
      G.rect(bx, by, 1, 16, k ? 3 : 0); G.rect(bx + 15, by, 1, 16, k ? 3 : 0);
    }
  }

  function drawTitle() {
    const C = G.C;
    G.rect(0, 0, 160, 144, C.SK); G.rect(0, 104, 160, 40, C.MT); G.rect(0, 104, 160, 2, C.EM);
    G.disc(138, 66, 8, C.BT);
    G.rect(0, 0, 160, 2, C.IN); G.rect(0, 142, 160, 2, C.IN); G.rect(0, 0, 2, 144, C.IN); G.rect(158, 0, 2, 144, C.IN);
    G.textBig('SCOUT', 36, 13, C.IN, 3); G.textBig('SCOUT', 35, 12, C.RB, 3);
    G.textCenter('A MAYCOMB SUMMER', 44, C.AY, 1);
    G.drawBird(60, 56);
    G.textCenter('CHAPTER 1: DILL\'S DARE', 88, C.IN, 1);
    if (!G.listUI && ((G.tick >> 5) & 1)) G.textCenter('PRESS A', 110, C.IN, 1);
    G.textCenter('Z/SPACE=A  X=B  ESC=MENU', 128, C.IN, 1);
  }

  function drawCard() {
    const s = G.S, C = G.C;
    G.rect(0, 0, 160, 144, C.IN); G.rect(2, 2, 156, 140, C.RO); G.rect(4, 4, 152, 136, C.IN); G.rect(5, 5, 150, 134, C.CR);
    G.textCenter('CHAPTER 1', 14, C.AY, 2);
    G.textCenter('COMPLETE', 34, C.RB, 2);
    G.textCenter('Dill\'s Dare', 58, C.SA, 1);
    G.textCenter('Journal ' + s.journal.length + '/' + G.JOURNAL.length + '  Scout Lv ' + s.level, 74, C.IN, 1);
    G.wrap(G.CH1_TEASER, 24).forEach((l, i) => G.textCenter(l, 92 + i * 10, C.IN, 1));
    if ((G.tick >> 5) & 1) G.textCenter('PRESS A', 124, C.IN, 1);
  }

  function drawBattle() {
    const B = G.btl; if (!B) return;
    const s = G.S;
    G.rect(0, 0, 160, 96, B.boss ? G.C.AY : G.C.SK);
    G.rect(0, 56, 160, 40, B.boss ? G.C.PW : G.C.MT);
    G.rect(0, 56, 160, 2, B.boss ? G.C.IN : G.C.EM);
    G.rect(82, 53, 76, 3, G.C.EM); G.rect(4, 92, 70, 3, G.C.EM);
    if (B.boss) { G.rect(82, 53, 76, 3, G.C.IN); G.rect(4, 92, 70, 3, G.C.IN); }
    // enemy
    if (!B.edead) {
      const art = B.eArt || (B.eArt = G.art(B.def.art));
      const hidden = B.shakeE > 0 && ((B.shakeE >> 1) & 1);
      const dx = B.shakeE > 0 ? ((B.shakeE & 2) ? 2 : -2) : 0;
      if (!hidden) G.ctx.drawImage(art, Math.round(121 - art.width / 2) + dx, 53 - art.height);
    }
    // scout (back view, 3x)
    {
      const dx = B.shakeP > 0 ? ((B.shakeP & 2) ? 2 : -2) : 0;
      const hidden = B.shakeP > 0 && ((B.shakeP >> 1) & 1);
      if (!hidden) G.ctx.drawImage(G.scoutBack(), 0, 0, 24, 24, 20 + dx, 44, 48, 48);
    }
    // enemy panel
    G.rect(2, 2, 80, 28, 3); G.rect(3, 3, 78, 26, 0);
    G.text(B.def.name, 7, 7, 3);
    G.text('HP', 7, 19, 3);
    drawBar(22, 18, 54, B.edisp / B.emax);
    // player panel
    const max = R.maxHp(s.level);
    G.rect(82, 60, 76, 34, 3); G.rect(83, 61, 74, 32, 0);
    G.text('SCOUT', 87, 65, 3); G.text('Lv' + s.level, 135, 65, 3);
    drawBar(87, 75, 62, B.pdisp / max);
    G.text('NERVE ' + Math.round(B.pdisp) + '/' + max, 87, 83, 3);
    // bottom boxes
    if (B.menu) {
      drawBox(0, 96, 84, 48); drawBox(84, 96, 76, 48);
      G.wrap(B.hint, 12).slice(0, 4).forEach((l, i) => G.text(l, 7, 103 + i * 10, 3));
      B.menu.items.forEach((it, i) => G.text(it, 98, 103 + i * 10, 3));
      G.text('>', 90, 103 + B.menu.idx * 10, 3);
    } else {
      drawBox(0, 96, 160, 48);
      if (B.lines.length) drawLinesRevealed(B.lines, B.shown, 8, 104, 10);
      else G.wrap(B.hint, 24).slice(0, 3).forEach((l, i) => G.text(l, 8, 104 + i * 10, 3));
    }
  }

  /* two looks: a person speaking gets a light box with a name tag;
     the narrator gets a dark box with light text and no tag */
  function drawDialog() {
    const d = G.dlg; if (!d) return;
    const arrow = (c) => { if (d.shown >= d.total && ((G.tick >> 4) & 1)) { G.rect(147, 134, 5, 1, c); G.rect(148, 135, 3, 1, c); G.rect(149, 136, 1, 1, c); } };
    if (d.name) {
      drawBox(0, 96, 160, 48);
      const w = G.sanitize(d.name).length * 6 + 8;
      G.rect(6, 88, w, 10, 3); G.rect(7, 89, w - 2, 9, 0);
      G.text(d.name, 10, 90, 3);
      drawLinesRevealed(d.lines, d.shown, 8, 104, 10, 3);
      arrow(3);
    } else {
      G.rect(0, 96, 160, 48, 3); G.rect(2, 98, 156, 44, 2); G.rect(3, 99, 154, 42, 3);
      drawLinesRevealed(d.lines, d.shown, 8, 104, 10, 0);
      arrow(0);
    }
  }

  function drawVersion() {
    const sc = G.state.scene, v = G.VERSION, w = v.length * 6;
    if (sc === 'title' || sc === 'card') { G.text(v, 160 - 8 - w, 7, 2); return; }
    if (sc === 'intro') { G.text(v, 160 - 4 - w, 3, 2); return; }
    G.rect(160 - w - 4, 0, w + 4, 11, 0); G.rect(160 - w - 4, 11, w + 4, 1, 3);
    G.text(v, 160 - w - 2, 2, 2);
  }

  function drawUI() {
    drawDialog();
    const L = G.listUI;
    if (L) {
      const h = L.rows * 10 + 8;
      G.rect(L.x, L.y, L.w, h, 3); G.rect(L.x + 1, L.y + 1, L.w - 2, h - 2, 0);
      for (let i = 0; i < L.rows; i++) {
        const k = L.top + i; if (k >= L.items.length) break;
        G.text(L.items[k], L.x + 12, L.y + 5 + i * 10, 3);
        if (k === L.idx) G.text('>', L.x + 4, L.y + 5 + i * 10, 3);
      }
    }
    const Pn = G.panelUI;
    if (Pn) {
      G.rect(0, 0, 160, 144, 3); G.rect(2, 2, 156, 140, 0);
      G.text(Pn.title, 8, 7, 3); G.rect(6, 17, 148, 1, 2);
      for (let i = 0; i < Pn.rows; i++) {
        const l = Pn.lines[Pn.top + i]; if (l === undefined) break;
        G.text(l, 8, 22 + i * 10, 3);
      }
      if (Pn.top + Pn.rows < Pn.lines.length && ((G.tick >> 4) & 1)) { G.rect(150, 134, 5, 1, 3); G.rect(151, 135, 3, 1, 3); G.rect(152, 136, 1, 1, 3); }
    }
    const T = G.toastUI;
    if (T && G.state.scene !== 'card') {
      const w = T.text.length * 6 + 8, x = Math.floor((160 - w) / 2);
      G.rect(x, 3, w, 14, 3); G.rect(x + 1, 4, w - 2, 12, 0); G.text(T.text, x + 4, 7, 3);
    }
  }

  function drawFade() {
    const v = G.fadeV; if (v <= 0) return;
    for (let col = 0; col < 20; col++) {
      let t = (v - (col % 5) * 0.05) / 0.8; t = Math.max(0, Math.min(1, t));
      const h = Math.round(t * 144); if (!h) continue;
      if (col % 2) G.rect(col * 8, 144 - h, 8, h, 3); else G.rect(col * 8, 0, 8, h, 3);
    }
  }

  function draw() {
    const sc = G.state.scene;
    if (sc === 'title') drawTitle();
    else if (sc === 'world') drawWorld();
    else if (sc === 'battle') drawBattle();
    else if (sc === 'card') drawCard();
    else G.clear(3);                       // 'intro'
    drawVersion();
    drawUI();
    drawFade();
    if (G.fadeV > 0) drawDialog();         // dialog stays readable during black fades
    if (G.flashN > 0) G.rect(0, 0, 160, 144, (G.flashN >> 1) & 1 ? 0 : 3);
  }

  /* ================= update + main loop ================= */
  /* Movement feel: a tap is always exactly one tile. Pressing a new direction
     first turns Scout in place (a short beat) and only walks if you keep holding.
     Running on after the first tile needs a deliberate hold. Scout stops at the
     end of the current tile and never drifts further. */
  const TURN_FRAMES = 6, RUN_FRAMES = 10;
  G.mv = { dir: null, t: 0, steps: 0, chain: false, need: 0 };
  function updateWorld() {
    const P = G.player, mv = G.mv;
    const d = G.input.heldDir();
    const chained = mv.chain; if (!P.moving) mv.chain = false;
    if (d !== mv.dir) { mv.dir = d; mv.t = 0; mv.steps = 0; mv.need = 0; if (d && !P.moving && d !== P.dir && !chained) { P.dir = d; mv.need = TURN_FRAMES; } }
    else if (d) mv.t++;
    if (P.moving) { G.input.keepOnly(['a', 'start']); return; }
    const b = G.input.pop();
    if (b === 'start') { G.runScript(openMenu); return; }
    if (b === 'a') { G.runScript(interact); return; }
    if (!d) return;
    if (d !== P.dir) { P.dir = d; if (!chained) { mv.need = Math.max(mv.need, TURN_FRAMES); } }
    if (mv.t < mv.need) return;
    if (mv.steps >= 1 && mv.t < RUN_FRAMES) return;
    tryMove(d);
  }

  function update() {
    G.tick++;
    if (G.player) { stepEnt(G.player); G.npcs.forEach(stepEnt); }
    if (G.state.scene === 'world' && !G.busy) updateWorld();
    if (G.btl) { if (G.btl.shakeE > 0) G.btl.shakeE--; if (G.btl.shakeP > 0) G.btl.shakeP--; }
    if (G.toastUI && --G.toastUI.t <= 0) G.toastUI = null;
    if (G.flashN > 0) G.flashN--;
    if (G.tpFx && G.tpFx.t > 0) G.tpFx.t--;
    G.flushFrame();
  }

  /* ---- testing aid: click (or tap) the screen to teleport Scout to that tile.
     Free movement only: nothing triggers on arrival (no warps, scenes or scraps). ---- */
  G.teleport = function (tx, ty) {
    const P = G.player;
    if (G.state.scene !== 'world' || G.busy || !G.map) return false;
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return false;
    if (solidAt(tx, ty)) { G.audio.sfx('bump'); return false; }
    P.tx = tx; P.ty = ty; P.mx = 0; P.my = 0; P.prog = 0; P.moving = false;
    G.stepsSince = 0; G.mv.steps = 0; G.mv.chain = false;
    G.tpFx = { x: tx, y: ty, t: 14 };
    G.audio.sfx('move');
    return true;
  };
  (function () {
    const cv = document.getElementById('screen');
    cv.style.cursor = 'crosshair';
    cv.addEventListener('pointerdown', e => {
      if (!G.cam) return;
      const r = cv.getBoundingClientRect();
      const sx = (e.clientX - r.left) * G.W / r.width, sy = (e.clientY - r.top) * G.H / r.height;
      G.teleport(Math.floor((sx + G.cam.x) / 16), Math.floor((sy + G.cam.y) / 16));
    });
  })();

  let last = 0, acc = 0;
  const STEP = 1000 / 60;
  function loop(t) {
    acc += Math.min(100, t - last); last = t;
    while (acc >= STEP) { update(); acc -= STEP; }
    draw();
    requestAnimationFrame(loop);
  }

  G.boot = function () {
    requestAnimationFrame(t => { last = t; loop(t); });
    G.runScript(titleFlow);
  };
  G.boot();
})();
