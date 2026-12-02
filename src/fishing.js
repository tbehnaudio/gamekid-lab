/* Fishing, for any story. Two ways to play, chosen with G.fishing.style = 'wait' or 'tug':
     wait  the bobber floats, nibbles, then dips under the water: press {A} while it is under to catch the fish. Too early scares it off.
     tug   the fish bites by itself and fights: hold {A} to lift a bar, let go to drop it, and keep the bar on the fish until the meter fills.
   A story only has to say where the water is:   G.story.isWater = (tx, ty) => true/false   (for the current map, G.mapId)
   and offer the rod:   G.fishing.cast()  (it returns true when it cast, false when you were not facing water).
   The fish live in G.fishing.FISH (a story may replace the list). Catches are counted in G.S.fish = { NAME: { n, best } }. */
(function () {
  const { CR, IN, SK, AM, RB, EM, SA, WN } = G.C;
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const F = G.fishing = {};

  /* name, how common, size in cm (low, high), how hard it fights (0 easy .. 1 hard), colour */
  F.FISH = [
    { name: 'MINNOW',      w: 40, cm: [4, 8],    hard: .15, col: SA },
    { name: 'PERCH',       w: 30, cm: [12, 24],  hard: .35, col: EM },
    { name: 'CARP',        w: 20, cm: [30, 60],  hard: .6,  col: RB },
    { name: 'GOLDEN KOI',  w: 6,  cm: [45, 80],  hard: .85, col: AM }
  ];

  F.styles = ['wait', 'tug'];
  F.label = { wait: 'WAIT', tug: 'TUG' };
  F.style = (() => { try { const s = localStorage.getItem('gk_rod_style'); return F.styles.includes(s) ? s : 'wait'; } catch (e) { return 'wait'; } })();
  F.setStyle = s => { F.style = s; try { localStorage.setItem('gk_rod_style', s); } catch (e) {} };
  F.nextStyle = () => { F.setStyle(F.styles[(F.styles.indexOf(F.style) + 1) % F.styles.length]); return F.style; };
  F.logText = () => { const L = (G.S && G.S.fish) || {}, k = Object.keys(L); return k.length ? k.map(n => n + '  x' + L[n].n + '  best ' + L[n].best + 'cm').join('\n') : 'Nothing caught yet.'; };

  const rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
  function pick() { const t = F.FISH.reduce((s, f) => s + f.w, 0); let r = Math.random() * t; for (const f of F.FISH) { if ((r -= f.w) < 0) return f; } return F.FISH[0]; }

  /* ---- drawing ---- */
  function dot(x, y, c) { G.rect(x, y, 1, 1, c); }
  function ring(cx, cy, r, c) { for (let a = 0; a < 16; a++) { const t = a / 16 * 6.283; dot(Math.round(cx + Math.cos(t) * r * 1.6), Math.round(cy + Math.sin(t) * r * .8), c); } }
  function line(x0, y0, x1, y1, c) {                                  // a line that sags a little, like a rod line
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) { const t = i / n; dot(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + Math.sin(t * 3.1416) * 3), c); }
  }
  function fishPic(x, y, c) { G.rect(x + 2, y, 5, 5, IN); G.rect(x + 3, y + 1, 4, 3, c); G.rect(x, y + 1, 3, 3, IN); G.rect(x + 1, y + 2, 1, 1, c); dot(x + 6, y + 1, CR); }

  let S = null;                                                       // the cast being played, or null
  function draw() {
    if (!S) return;
    const P = G.player, h = G.at(P.tx, P.ty), w = G.at(S.tx, S.ty), bx = Math.round(w.x + 8), by = Math.round(w.y + 9);
    const bob = S.phase === 'dip' ? 3 : Math.round(Math.sin(S.t / 9)), tw = S.phase === 'nibble' ? (S.t % 10 < 5 ? 1 : -1) : 0;
    line(Math.round(h.x + 8), Math.round(h.y + 2), bx + tw, by + bob, CR);
    if (S.phase === 'dip') { ring(bx, by + 2, 3 + (S.t % 12) / 4, CR); dot(bx, by + 4, RB); }          // the bobber is under: only a ripple
    else { G.rect(bx - 1 + tw, by - 3 + bob, 3, 3, RB); G.rect(bx - 1 + tw, by - 3 + bob, 3, 1, CR); if (S.phase === 'cast') ring(bx, by + 2, (S.t % 20) / 6, CR); }
    if (S.phase === 'dip') G.text('!', bx - 3, by - 16 - (S.t % 6 < 3 ? 1 : 0), RB);
    if (S.tug) {                                                      // the bar and the fish, on the right
      const T = S.tug, X = 128, Y = 16, H = 104;
      G.rect(X - 2, Y - 2, 22, H + 4, IN); G.rect(X, Y, 12, H, SA);
      G.rect(X + 1, Math.round(T.bar), 10, T.barH, T.on ? EM : CR);
      fishPic(X + 2, Math.round(T.fish), S.fish.col);
      G.rect(X + 13, Y, 5, H, WN); G.rect(X + 14, Y + Math.round(H * (1 - T.p)), 3, H - Math.round(H * (1 - T.p)), T.p > .7 ? EM : AM);
      G.text('HOLD A', 112, 124, IN);
    }
    if (S.phase === 'wait' || S.phase === 'nibble') G.text(F.style === 'tug' ? 'B: REEL IN' : 'WAIT...  B: REEL IN', 6, 132, IN);
    else if (S.phase === 'dip') G.text('NOW!', 6, 132, RB);
  }
  G.overlays.push(draw);

  /* one frame of waiting; returns what was pressed ('a', 'b' or null) */
  async function tick() { await G.frame(); S.t++; let k = null, b; while ((b = G.input.pop())) { if (b === 'a' || b === 'b') k = k || b; } return k; }

  async function bite() {                                             // wait mode: float, nibble, dip. true = hooked
    S.phase = 'wait'; S.t = 0; const wait = rint(70, 240), nib = rint(1, 2) * 24;
    while (S.t < wait + nib) {
      const k = await tick();
      if (k === 'b') return 'reel';
      if (k === 'a') { G.audio.sfx('miss'); return 'early'; }
      if (S.t >= wait) S.phase = 'nibble';
    }
    S.phase = 'dip'; S.t = 0; G.audio.sfx('select');
    while (S.t < 26) { const k = await tick(); if (k === 'a') return 'hooked'; if (k === 'b') return 'reel'; }
    return 'late';
  }

  async function tug(fish) {                                          // tug mode: keep the bar on the fish. true = landed
    const Y = 16, H = 104, barH = Math.round(34 - fish.hard * 14);
    const T = S.tug = { bar: Y + H - barH, v: 0, barH, fish: Y + H / 2, target: Y + H / 2, p: .3, on: false };
    let dart = 0;
    while (true) {
      await G.frame(); S.t++;
      let b; while ((b = G.input.pop())) { if (b === 'b') { S.tug = null; return false; } }
      const hold = G.input.held('a');
      T.v += hold ? -.16 : .12; T.v = Math.max(-2.6, Math.min(2.8, T.v)); T.bar += T.v;
      if (T.bar < Y) { T.bar = Y; T.v = 0; } if (T.bar > Y + H - barH) { T.bar = Y + H - barH; T.v = -T.v * .35; }
      if (--dart <= 0) { T.target = Y + rnd(0, H - 7); dart = rint(18, 60 - fish.hard * 30); }
      T.fish += Math.max(-1, Math.min(1, (T.target - T.fish) * .08)) * (.8 + fish.hard * 1.6);
      T.on = T.fish + 5 > T.bar && T.fish < T.bar + barH;
      T.p += T.on ? .0042 - fish.hard * .0012 : -(.0034 + fish.hard * .0016);
      if (S.t % 14 === 0 && T.on) G.audio.sfx('move');
      if (T.p >= 1) { S.tug = null; return true; }
      if (T.p <= 0) { S.tug = null; return false; }
    }
  }

  async function land(fish) {
    const cm = rint(fish.cm[0], fish.cm[1]), L = G.S.fish = G.S.fish || {}, r = L[fish.name] || (L[fish.name] = { n: 0, best: 0 }), rec = cm > r.best && r.n > 0;
    r.n++; r.best = Math.max(r.best, cm);
    G.audio.sfx('win');
    await G.say('You caught a ' + fish.name + '!\n' + cm + ' cm' + (rec ? '  (a new best!)' : '') + (fish.name === 'GOLDEN KOI' ? '\nSo shiny!' : ''));
  }

  /* is the player facing water? returns the tile or null */
  F.debug = () => S;
  F.phase = () => S ? S.phase : null;                                 // what the line is doing now (for tests): cast, wait, nibble, dip, fight
  F.target = () => {
    const P = G.player, d = DIRV[P.dir]; if (!P || !d || !G.story.isWater) return null;
    const tx = P.tx + d[0], ty = P.ty + d[1]; return G.story.isWater(tx, ty) ? { tx, ty } : null;
  };

  /* cast a line at the water in front of the player and play it out */
  F.cast = async function () {
    const t = F.target(); if (!t) return false;
    S = { tx: t.tx, ty: t.ty, t: 0, phase: 'cast', tug: null }; G.input.clear();
    try {
      G.audio.sfx('move'); while (S.t < 30) await tick();
      let out = F.style === 'tug' ? 'hooked' : null;
      if (F.style === 'tug') {                                        // the fish bites by itself
        S.phase = 'wait'; S.t = 0; const wait = rint(70, 200);
        while (S.t < wait) { const k = await tick(); if (k === 'b') { out = 'reel'; break; } if (S.t > wait - 30) S.phase = 'nibble'; }
        if (out === 'hooked') { S.phase = 'dip'; S.t = 0; G.audio.sfx('select'); while (S.t < 24) await tick(); }
      } else out = await bite();
      if (out === 'reel') { S = null; await G.say('You reel the line back in.'); return true; }
      if (out === 'early') { S = null; await G.say('Too soon! The fish got spooked.'); return true; }
      if (out === 'late') { S = null; await G.say('Too slow... it took the bait and got away.'); return true; }
      const fish = pick(); S.fish = fish; S.phase = 'fight'; S.t = 0;
      let ok = true;
      if (F.style === 'tug') { G.audio.sfx('hit'); ok = await tug(fish); }
      S.phase = 'done'; const caught = ok; S = null;
      if (caught) await land(fish); else await G.say('The line went slack... it got away.');
    } finally { S = null; G.input.clear(); }
    return true;
  };
})();
