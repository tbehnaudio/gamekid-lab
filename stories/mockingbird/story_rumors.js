/* story_rumors.js - STORY. The rumor mill: wild rumors can be traced to the kid who started them or
   rewritten into your own; kept rumors help against the Radley Dread. This plugs into the engine's
   battle through the G.story.battle* hooks. The words and kids live in rules.js (R.RUMORS, R.KIDS,
   R.TWIST). */
(function () {
  'use strict';
  const G = window.G;
  const R = G.rules;
  const S = G.story = G.story || {};

  /* ---- the rumor mill: trace a rumor to its source, or twist it into your own ---- */
  async function traceRumor(ctx) {
    const { B, s, def, bmsg, bask, animHp } = ctx;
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

  async function rewriteRumor(ctx) {
    const { B, s, def, bmsg, bask, animHp } = ctx;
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

  async function spreadRumor(ctx) {
    const { B, s, def, bmsg, bask, animHp } = ctx;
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
      B.skip = 1; B.skipMsg = 'The dread cannot stop giggling and loses its turn!';
      return true;
    }
    return false;
  }

  async function rumorMenu(ctx) {
    const { B, s, def, bmsg, bask, animHp } = ctx;
    if (def.boss) return spreadRumor(ctx);
    B.hint = 'Work the rumor.';
    const ri = await bask(['TRACE IT', 'REWRITE IT', 'BACK'], i => { B.hint = ['Find out who started it.', 'Twist it into a rumor of your own.', ''][i]; });
    if (ri === 0) return traceRumor(ctx);
    if (ri === 1) return rewriteRumor(ctx);
    return false;
  }

  /* a wild rumor carries one random rumor line */
  S.battleInit = function (B, def) {
    B.rumor = def.key === 'rumor' ? R.RUMORS[Math.floor(Math.random() * R.RUMORS.length)] : null;
  };

  S.battleStart = async function (ctx) {
    const { B, bmsg } = ctx;
    if (B.rumor) await bmsg('It whispers: "' + B.rumor.text + '"', { hold: 40 });
  };

  /* the RUMOR entry shows up against rumors, and against the boss once you carry any */
  S.battleActions = function (ctx) {
    const { s, def } = ctx;
    return (def.key === 'rumor' || (def.boss && s.rumors.kind + s.rumors.silly > 0)) ? ['RUMOR'] : [];
  };

  S.battleAction = async function (act, ctx) {
    if (act === 'RUMOR') return rumorMenu(ctx);
    return false;
  };

  /* Dill cheers when the boss is at half strength */
  S.afterAction = async function (ctx) {
    const { B, bmsg } = ctx;
  if (B.boss && !B.cheered && B.ehp <= B.emax / 2) {
      B.cheered = true; B.bonus = R.BOSS_CHEER_BONUS;
      G.audio.sfx('select');
      await bmsg('DILL: "You can do it, Scout!"');
      await bmsg('Scout feels braver! Her next hit gets +' + R.BOSS_CHEER_BONUS + '.');
    }
  };
})();
