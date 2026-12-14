/* game_play.js - STORY (Survivor). The player's side of the games that plug in (challenges.js) and of the host's floor:
   THE TILE HUNT, THE JOURNEY DIG, THE FLOOR. data.js calls this (window.SURVIVOR_G_PLAY) with HOST, what it reads of data.js.
   What is shared lives in the crew's list, written by the host's page: crew.play (a challenge game), crew.jour (a journey),
   crew.floor (who has the floor). Tiles lie on the ground (crew.ground, item ctile_<colour>, n); the board's slots, the
   perch and the dig's piles are placed things (crew.things: tslot, perch, mound with dig). Rules only: the pictures are
   story_art.js (G.SURVIVOR_VIEW). */
window.SURVIVOR_G_PLAY = function (HOST) {
  'use strict';
  const G = window.G, CAT = window.SURVIVOR_CATALOG, PLAYS = window.SURVIVOR_PLAYS, V = () => G.SURVIVOR_VIEW;
  const F = () => HOST.F(), crew = () => HOST.crew, me = () => HOST.meName();
  for (let c = 0; c < 16; c++) ['ctile_' + c, 'tslot_' + c, 'tslot_' + c + '_f'].forEach(id => V().playTile(id));   // each tribe's colour
  const myTribe = () => { const S = crew().season, c = S && (S.cast || []).find(q => q.name === me()), t = c && S.tribes && S.tribes[c.tribe]; return t ? t.name : (G.S && F().me && F().me.tribe) || null; };
  const colourOf = name => { const S = crew().season, t = S && (S.tribes || []).find(q => q.name === name); return t ? t.color : G.C.AM; };
  const at = (x, y) => HOST.ISLAND.where(G.mapId, x, y);
  const thingAt = (x, y) => { const p = at(x, y); return crew().things.find(c => c.map === p.map && c.x === p.x && c.y === p.y) || null; };
  const relay = c => { HOST.liftAt(c); HOST.layAt(c, HOST.thingTile(c)); };
  const bump = () => G.audio.sfx('bump');

  /* the pictures placed things show (data.js, thingTile, asks here first) */
  G.survivorPlayTile = c => c.kind === 'tslot' ? 'tslot_' + colourOf(c.tribe) + (c.tile ? '_f' : '')
    : c.kind === 'perch' ? 'perch' : (c.kind === 'mound' && c.dig && c.dug) ? 'mound_dug' : null;

  /* ---------------- THE TILE HUNT ---------------- */
  const play = () => { const p = crew().play; return p && p.game === 'tiles' && (p.phase === 'on') ? p : null; };
  const slotsOf = t => crew().things.filter(c => c.kind === 'tslot' && c.tribe === t);
  /* a tribe's board is done: tell the host (it keeps the finish order) */
  function boardCheck(t) { const st = PLAYS.board(slotsOf(t).map(c => ({ i: c.i, tile: c.tile, tribe: t })), t);
    if (st === 'done') { G.audio.sfx('win'); G.toast('DONE!'); HOST.tell({ t: 'play', what: 'done', tribe: t, who: me() }); } }
  async function takeTile(x, y, l) {
    const f = F(), p = play(), mine = myTribe(), g = (crew().ground || []).find(q => q.ctile && q.map === at(x, y).map && q.x === at(x, y).x && q.y === at(x, y).y);
    if (!p || !g) return; if (g.tribe !== mine) return bump();   // another tribe's tile
    if (f.hand) return bump();                                    // hands full
    HOST.liftAt(at(x, y)); HOST.groundTake(at(x, y)); f.hand = 'ctile'; f.ctile = { n: g.ctile, tribe: g.tribe }; G.audio.sfx('select'); G.autosave();
  }
  async function useSlot(c) {
    const f = F(), p = play(), mine = myTribe(); if (!p || c.tribe !== mine) return bump();
    const all = slotsOf(mine), solving = all.every(q => q.tile) || all.some(q => q.open);   // the board unlocks once all are in (Tom, 05:40: "they could only start solving once they had all of them"), and stays open
    const held = f.hand === 'ctile' && f.ctile ? f.ctile.n : null;
    if (held || c.tile) c.up = false;                              // a tile a player handles is face down again (the host's flip is for where it lies)
    if (held && !c.tile) { c.tile = held; f.hand = null; f.ctile = null; }
    else if (held && c.tile && solving) { const was = c.tile; c.tile = held; f.ctile = { n: was, tribe: mine }; }   // a swap
    else if (!held && c.tile && solving) { f.hand = 'ctile'; f.ctile = { n: c.tile, tribe: mine }; c.tile = null; }   // lifted out
    else return bump();
    if (all.every(q => q.tile)) all.forEach(q => { q.open = true; });
    G.audio.sfx('select'); relay(c); HOST.crewSave(); G.autosave(); boardCheck(mine);
  }
  /* THE CALLER'S PERCH: the caller of a tribe sees the whole area, numbers and all, instead of the ground round him */
  const amCaller = () => { if (!G.S) return false; const p = play(); return !!p && !!p.callers && p.callers[myTribe()] === me(); };
  G.survivorCaller = amCaller;                                    // (tests)
  G.overlays.push(function perchView() {
    if (!amCaller() || G.state.scene !== 'world') return;
    const p = play(), t = myTribe(), [x0, y0, W, H] = p.rope, S = crew().season, cast = (S && S.cast) || [], ti = (S.tribes || []).findIndex(q => q.name === t);
    const tiles = (crew().ground || []).filter(g => g.ctile && g.tribe === t).map(g => ({ x: g.x, y: g.y, n: g.ctile }));
    const mates = [], others = [], w = G.map && G.map.world;
    (G.npcs || []).forEach(n => { if (!n.cast || n.hidden || !w) return; const q = { x: w.x0 + n.tx, y: w.y0 + n.ty }, c = cast.find(k => k.name === n.who || k.name === n.name); ((c && c.tribe === ti) ? mates : others).push(q); });
    if (w && G.player) mates.push({ x: w.x0 + G.player.tx, y: w.y0 + G.player.ty, me: true });
    V().perch({ x0, y0, W, H, tiles, mates, others, color: colourOf(t), slots: slotsOf(t).sort((a, b) => a.i - b.i).map(c => ({ tile: c.tile })) });
  });

  /* A TILE THE HOST TURNED FACE UP (Tom, 2026-12-11: "flip over tiles with my finger during the game"): its tribe sees its number, on the
     ground or in the board, until he turns it back */
  G.overlays.push(function faces() {
    if (!G.S || G.state.scene !== 'world' || !G.map || !G.map.world || !G.at || amCaller()) return; const pl = crew().play; if (!pl || pl.game !== 'tiles') return;
    const t = myTribe(), w = G.map.world, P = G.player, mx = w.x0 + P.tx, my = w.y0 + P.ty, seen = q => Math.abs(q.x - mx) <= 7 && Math.abs(q.y - my) <= 6;
    (crew().ground || []).filter(g => g.ctile && g.up && g.tribe === t && g.map === 'world' && seen(g)).forEach(g => V().face(G.at(g.x - w.x0, g.y - w.y0), g.ctile));
    slotsOf(t).filter(c => c.tile && c.up && seen(c)).forEach(c => V().face(G.at(c.x - w.x0, c.y - w.y0), c.tile));
  });

  /* ---------------- THE JOURNEY DIG ---------------- */
  const jour = () => crew().jour || null;
  const inJour = () => { const j = jour(); return !!j && (j.who || []).includes(me()); };
  const digLeft = () => { const j = jour(); return j && j.t0 ? j.t0 + CAT.TUNE.dig.secs * 1000 - Date.now() : null; };
  const res = () => F().jourDone || (F().jourDone = {});
  function lose(j) { const f = F(); if (res()[j.id]) return; res()[j.id] = 'lost';   // A LOST VOTE (Tom, 05:47): an item they cannot drop or give away; the host handles the vote by hand
    HOST.keep(f, { name: 'LOST VOTE', text: 'You cannot vote at the next Tribal Council.' }, 'lost'); /* its own kind: a note would go into the journal and leave the pack (2026-12-14) */ HOST.tell({ t: 'play', what: 'jour', result: 'lost', who: me(), id: j.id }); G.autosave(); }
  async function digPile(c, x, y) {
    const j = jour(); if (!j || !inJour() || !j.t0) return bump();
    if (j.answers && j.answers[me()] !== 'risk') return bump();
    if (res()[j.id]) return bump();
    if (digLeft() <= 0) return bump();
    if (c.dug) return bump();                                     // dug already: flat
    return HOST.work(x, y, 1, 'DIG', async () => {
      c.dug = true; relay(c); HOST.crewSave();
      if (c.holds && !c.found && digLeft() > 0) { c.found = me(); HOST.crewSave(); res()[j.id] = 'won';
        HOST.keep(F(), { name: (c.holds.name || 'ADVANTAGE'), text: c.holds.text || '' }, 'advantage');
        HOST.tell({ t: 'play', what: 'jour', result: 'won', who: me(), id: j.id }); G.autosave(); G.audio.sfx('win'); await HOST.say('You found it!'); }
    });
  }
  /* the offer: risk your vote, or keep it (Tom, 05:44: "you have the option to either do it or say no to it") */
  let asking = false;
  G.overlays.push(function journeyTick() {
    const j = jour(); if (!G.S || !j || !inJour() || G.state.scene !== 'world') return;
    if (j.phase === 'offer' && !(j.answers && j.answers[me()]) && !(F().jourAns || {})[j.id] && !asking && !G.busy && !G.dlg) {
      asking = true; G.runScript(async () => { try { await HOST.say('Risk your vote for an advantage?'); const i = await G.ask(['RISK MY VOTE', 'KEEP MY VOTE']);
        const a = i === 0 ? 'risk' : 'keep'; (F().jourAns || (F().jourAns = {}))[j.id] = a; HOST.tell({ t: 'play', what: 'answer', who: me(), id: j.id, answer: a }); G.autosave(); } finally { asking = false; } });
    }
    const left = digLeft(); if (left == null || (j.answers || {})[me()] !== 'risk') return;
    if (left > 0 && !res()[j.id]) V().clock(left / 1000);
    else if (left <= 0 && !res()[j.id] && !G.busy && !G.dlg) lose(j);
  });

  /* ---------------- A at a tile, a slot, a pile ---------------- */
  G.survivorPlayAt = (x, y, l) => {
    if (l && /^ctile_/.test(l.item)) return () => takeTile(x, y, l);
    const c = thingAt(x, y); if (!c) return null;
    if (c.kind === 'tslot') return () => useSlot(c);
    if (c.kind === 'perch') return () => HOST.say('The caller’s perch.');
    if (c.kind === 'mound' && c.dig) return () => digPile(c, x, y);
    return null;
  };

  /* the rope round a play area (Tom, 2026-12-11, 04:28: "Rope"): the tile hunt's field, the dig's patch */
  G.overlays.push(function ropes() {
    if (!G.S || G.state.scene !== 'world' || !G.map || !G.map.world || !G.at || amCaller()) return; const w = G.map.world, P = G.player, mx = w.x0 + P.tx, my = w.y0 + P.ty;
    [crew().play && crew().play.rope, crew().jour && crew().jour.rope].forEach(r => { if (!r) return; const [x0, y0, W, H] = r;
      if (mx < x0 - 12 || mx > x0 + W + 12 || my < y0 - 12 || my > y0 + H + 12) return;
      V().rope(G.at(x0 - w.x0, y0 - w.y0), G.at(x0 + W - 1 - w.x0, y0 + H - 1 - w.y0)); });
  });
  /* ---------------- THE FLOOR (the host's floor buttons, 2026-12-11): who may talk now ---------------- */
  G.overlays.push(function floorBanner() { if (!G.S) return; const fl = crew().floor; if (!fl || !fl.who || G.state.scene !== 'world') return; V().floor(fl.who, fl.who === me()); });
  return {};
};
