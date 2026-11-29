/* story_sailing.js - STORY (Dawn Treader). The sea chart: you steer the ship one tile at a time.
   WIND   one arrow shows where the wind blows. Sailing the way it blows costs 1, across it 2, against it 4 strokes.
          It changes every 14 leagues (G.WINDS below).
   WATER  every 10 strokes empties a barrel. At zero the ship turns back for Dragon Island with a few barrels refilled.
   CHART  you only see 4 tiles around the ship. Everything you pass stays on the chart (pause menu: CHART).
   BUOYS  sailing onto a buoy offers a landing. The serpent hunts you once you leave Goldwater (or after 60 leagues). */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const { CR, LV, PW, IN, RB, AM, BT, PE, SK, SA, EM, TL, MT, WN, RO } = G.C;
  const F = () => G.S.flags;
  const say = (t, who) => G.say(t, who ? { name: who } : undefined);
  const W = G.SEA.w, H = G.SEA.h;
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  const NAME = { right: 'EAST', left: 'WEST', up: 'NORTH', down: 'SOUTH' };

  G.WINDS = ['right', 'down', 'right', 'right', 'up', 'right'];     // where the wind blows toward, in turn
  const SHIFT = 14, BARREL = 10, SEE = 4, SERPENT_AT = 60;
  G.wind = () => G.WINDS[Math.floor(F().steps / SHIFT) % G.WINDS.length];
  G.windIn = () => SHIFT - (F().steps % SHIFT);
  G.dayNow = () => Math.floor(F().steps / 5) + 1;
  G.strokeCost = (dir) => { const w = G.wind(); return dir === w ? 1 : dir === OPP[w] ? 4 : 2; };

  const SPOT = { deathwater: { x: 15, y: 3, dir: 'left' }, voices: { x: 26, y: 17, dir: 'left' } };   // where the ship sits when you land / board

  /* ---------- the chart ---------- */
  function reveal(cx, cy, r) {
    const f = F(), a = f.seen.split(''); let changed = false;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > r) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x; if (a[i] === '0') { a[i] = '1'; changed = true; }
    }
    if (changed) f.seen = a.join('');
  }
  G.reveal = reveal;
  const seenAt = (x, y) => F().seen[y * W + x] === '1';

  /* ---------- the serpent ---------- */
  const water = (x, y) => { const t = G.maps.sea.t[y] && G.maps.sea.t[y][x]; return t === '~' || t === 'H'; };
  function spawnSerpent() {
    const f = F(), P = G.player, n = G.npc('serpent'), goal = SPOT.voices;
    let best = null, bd = 1e9;
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {            // open water 5 to 7 tiles away, nearest the far shore
      const d = Math.abs(dx) + Math.abs(dy), x = P.tx + dx, y = P.ty + dy;
      if (d < 5 || d > 7 || x < 0 || y < 0 || x >= W || y >= H || !water(x, y) || G.SEA.harbors[x + ',' + y]) continue;
      const k = Math.abs(x - goal.x) + Math.abs(y - goal.y);
      if (k < bd) { bd = k; best = [x, y, dx]; }
    }
    if (!best) return;
    f.serp = { on: true, done: false, x: best[0], y: best[1] }; n.tx = best[0]; n.ty = best[1]; n.hidden = false; n.dir = best[2] > 0 ? 'left' : 'right';
    G.toast('SOMETHING STIRS'); G.unlock('serpent');
  }
  function moveSerpent() {
    const f = F(), sp = f.serp, n = G.npc('serpent'), P = G.player;
    const dx = P.tx - n.tx, dy = P.ty - n.ty;
    const sx0 = Math.sign(dx), sy0 = Math.sign(dy);
    const tries = (Math.abs(dx) >= Math.abs(dy) ? [[sx0, 0], [0, sy0]] : [[0, sy0], [sx0, 0]]).concat([[0, sy0 || 1], [0, -(sy0 || 1)], [sx0 || 1, 0], [-(sx0 || 1), 0]]);   // straight at the ship, else around the obstacle
    for (const [sx, sy] of tries) {
      if (!sx && !sy) continue;
      const x = n.tx + sx, y = n.ty + sy;
      if (water(x, y) && !(x === P.tx && y === P.ty)) { n.tx = x; n.ty = y; n.dir = sx ? (sx < 0 ? 'left' : 'right') : n.dir; sp.x = x; sp.y = y; return; }
    }
  }
  const serpentNear = () => { const sp = F().serp, P = G.player; return sp.on && Math.abs(sp.x - P.tx) + Math.abs(sp.y - P.ty) <= 1; };

  async function serpentScene() {
    const f = F(), n = G.npc('serpent');
    await say('The water beside the ship heaves up, green and shining. A coil as thick as the mast slides across the deck rail.');
    await say('"Hard to starboard!" That was Drinian. Nobody was sure which way starboard was.', 'DRINIAN');
    let i;
    do { i = await G.ask(['CUT AT THE COILS', 'ROW HARD AWAY'], { x: 54, y: 64, w: 96, rows: 2, cancel: false }); } while (i < 0);
    if (i === 0) {
      await say('Caspian and Edmund hacked at the coil. Reepicheep ran up it, sword out, shouting something about honor. The serpent thought better of the whole business.');
      f.water = Math.max(0, f.water - 2);
      G.toast('TWO BARRELS SMASHED');
    } else {
      await say('The men leaned on the oars until the sea itself seemed to bend. The coils slid away behind us. So did a good deal of the water.');
      f.water = Math.max(0, f.water - 4);
      G.toast('FOUR BARRELS LOST');
    }
    f.serp = { on: false, done: true, x: 0, y: 0 }; n.hidden = true;
    await say('Then it was open sea again, as if nothing had happened.');
    G.autosave();
    if (f.water <= 0) await thirst();
  }

  /* ---------- landing, boarding, running out of water ---------- */
  async function landing(isle) {
    const f = F(), P = G.player;
    f.ship = { x: P.tx, y: P.ty };
    const i = await G.ask(['LAND', 'SAIL ON'], { x: 84, y: 60, w: 72, rows: 2, cancel: false });
    if (i !== 0) return;
    await G.fadeOut();
    P.style = S.hero.style;
    G.loadMap(isle, 2, 6, 'right');
    G.autosave();
    await G.fadeIn();
    if (isle === 'deathwater') await G.scenes.goldwaterLanding(); else await G.scenes.voicesLanding();
  }
  async function embark() {
    const f = F(), P = G.player;
    const isle = G.mapId, at = SPOT[isle];
    await say('Back to the ship, then.', 'LUCY');
    await G.fadeOut();
    P.style = G.STYLES.ship;
    G.loadMap('sea', at.x, at.y, at.dir);
    f.ship = { x: at.x, y: at.y };
    reveal(at.x, at.y, SEE);
    G.autosave();
    await G.fadeIn();
  }
  G.takeHelm = async function () {
    const f = F(), P = G.player;
    await G.fadeOut();
    P.style = G.STYLES.ship;
    G.loadMap('sea', G.SEA.start.x, G.SEA.start.y, 'right');
    f.sea = true; f.ship = { x: G.SEA.start.x, y: G.SEA.start.y };
    reveal(G.SEA.start.x, G.SEA.start.y, SEE);
    G.unlock('chart'); G.unlock('wind'); G.autosave();
    await G.fadeIn();
    G.toast('YOU HAVE THE HELM');
  };
  async function thirst() {
    const f = F(), P = G.player, n = G.npc('serpent');
    await say('The last barrel was dry. Nobody said anything. Then Drinian said it for them.');
    await say('"We cannot go on like this. We put back to the cove and fill every cask we own."', 'DRINIAN');
    await G.fadeOut();
    G.loadMap('sea', G.SEA.start.x, G.SEA.start.y, 'right');
    f.water = 10; f.strokes = 0; f.steps = 0; f.serp = { on: false, done: false, x: 0, y: 0 }; n.hidden = true; f.retreats++;
    f.ship = { x: G.SEA.start.x, y: G.SEA.start.y }; reveal(G.SEA.start.x, G.SEA.start.y, SEE);
    await G.fadeIn();
    G.toast('BARRELS REFILLED');
    await say('Back at Dragon Island the casks were filled. This time we would watch the wind and not waste a stroke.');
  }

  /* ---------- every step at sea ---------- */
  S.onStep = function () {
    const f = F(), P = G.player;
    if (G.mapId === 'sea') {
      const w = G.wind();
      f.steps++; f.strokes += G.strokeCost(P.dir);
      while (f.strokes >= BARREL) { f.strokes -= BARREL; f.water--; G.toast(f.water > 0 ? 'A BARREL EMPTIED' : 'THE LAST BARREL'); }
      f.ship = { x: P.tx, y: P.ty };
      reveal(P.tx, P.ty, SEE);
      if (f.steps % SHIFT === 0) G.toast('THE WIND SHIFTS');
      if (!f.serp.on && !f.serp.done && (f.pool || f.steps >= SERPENT_AT)) spawnSerpent();
      else if (f.serp.on) { if (f.steps % 2 === 0) moveSerpent(); }
      if (serpentNear()) { G.runScript(serpentScene); return true; }
      const isle = G.SEA.harbors[P.tx + ',' + P.ty];
      if (isle) { G.runScript(() => landing(isle)); return true; }
      if (f.water <= 0) { G.runScript(thirst); return true; }
      return true;
    }
    if (G.map.t[P.ty][P.tx] === 'e') { G.runScript(embark); return true; }
    return false;
  };

  /* ---------- menu entries and the chart screen ---------- */
  let chartOn = false;
  const TILE = { '~': SA, w: SK, r: WN, L: EM, S: BT, R: WN, H: AM };
  async function showChart() {
    chartOn = true; G.input.clear();
    while (true) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'b' || b === 'start') break; }
    chartOn = false;
  }
  async function stores() {
    const f = F();
    await G.panel('STORES', 'Water: ' + f.water + ' of 12 barrels\nDay ' + G.dayNow() + ' at sea\nWind blowing ' + NAME[G.wind()] + '\nIt shifts in ' + G.windIn() + ' leagues' + (f.retreats ? '\nTurned back: ' + f.retreats : ''));
  }
  S.menuExtra = () => F().sea ? [{ label: 'CHART', run: showChart }, { label: 'STORES', run: stores }] : [];

  G.overlays.push(function drawChart() {
    if (!chartOn || G.state.scene !== 'world') return;
    const f = F();
    G.rect(0, 0, 160, 144, IN); G.rect(2, 2, 156, 140, BT); G.rect(4, 4, 152, 136, PE); G.rect(5, 5, 150, 134, BT);
    G.textCenter('SEA CHART', 8, IN, 1);
    const ox = 12, oy = 20;
    G.rect(ox - 1, oy - 1, W * 4 + 2, H * 4 + 2, IN);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!seenAt(x, y)) { G.rect(ox + x * 4, oy + y * 4, 4, 4, ((x + y) & 1) ? CR : LV); continue; }
      G.rect(ox + x * 4, oy + y * 4, 4, 4, TILE[G.maps.sea.t[y][x]] || SA);
    }
    if (seenAt(2, 10)) G.text('DRAGON', ox + 2, oy + 10 * 4, CR);
    if (seenAt(19, 3)) G.text('GOLDWATER', ox + 15 * 4, oy + 7 * 4 - 1, IN);
    if (seenAt(30, 18)) G.text('VOICES', ox + 27 * 4, oy + 23 * 4 + 1, IN);
    const s = f.ship || G.SEA.start;
    if ((G.tick >> 4) & 1) { G.rect(ox + s.x * 4 - 1, oy + s.y * 4 - 1, 6, 6, IN); G.rect(ox + s.x * 4, oy + s.y * 4, 4, 4, RB); }
    G.text('DAY ' + G.dayNow() + '   WATER ' + f.water + '   WIND ' + NAME[G.wind()], 12, 128, IN);
  });

  /* ---------- the screen while sailing: fog over what you have not seen, glints on the water, and the readout ---------- */
  const ARROW = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [4, 1], [4, 2], [4, 4], [4, 5], [5, 2], [5, 4]];
  function drawArrow(x, y, dir, col) {
    ARROW.forEach(([ax, ay]) => {
      const [px, py] = dir === 'right' ? [ax, ay] : dir === 'left' ? [6 - ax, ay] : dir === 'down' ? [ay, ax] : [ay, 6 - ax];
      G.rect(x + px, y + py, 1, 1, col);
    });
  }
  G.overlays.push(function drawSea() {
    if (G.mapId !== 'sea' || G.state.scene !== 'world' || !G.cam || chartOn) return;
    const f = F(), cam = G.cam, m = G.map;
    const x0 = Math.floor(cam.x / 16), y0 = Math.floor(cam.y / 16);
    for (let ty = y0; ty <= y0 + 9; ty++) for (let tx = x0; tx <= x0 + 10; tx++) {
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      const sx = tx * 16 - cam.x, sy = ty * 16 - cam.y;
      if (!seenAt(tx, ty)) {                                                 // not yet seen: blank chart paper
        G.rect(sx, sy, 16, 16, ((tx + ty) & 1) ? CR : LV);
        G.rect(sx + 3 + ((tx * 5) % 7), sy + 4, 2, 1, PW); G.rect(sx + 8, sy + 10 + ((ty * 3) % 4), 3, 1, PW);
        continue;
      }
      const t = m.t[ty][tx];
      if (t === '~' || t === 'H') {                                          // glints on the water
        const h = (tx * 7 + ty * 13) % 9;
        if (((G.tick >> 4) + h) % 6 === 0) G.rect(sx + 2 + (h % 8), sy + 3 + (h % 6), 3, 1, SK);
      }
    }
    const w = G.wind();
    G.rect(0, 0, 160, 12, IN);
    G.text('WIND', 2, 3, CR); drawArrow(30, 2, w, AM); G.text('(' + G.windIn() + ')', 40, 3, LV);
    G.text('WATER', 68, 3, CR); G.text(String(f.water), 100, 3, f.water <= 3 ? RB : f.water <= 6 ? AM : CR);
    G.text('DAY', 118, 3, CR); G.text(String(G.dayNow()), 142, 3, CR);
  });
})();
