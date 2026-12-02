/* story_hooks.js - STORY (Dev Room). What the engine asks the story for, plus other people drawn on screen. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story = G.story || {};
  const C = G.C;

  S.id = 'devroom';
  S.saveKey = 'devroom-lab-save-v1';
  S.newSave = () => ({ v: 1, map: 'club', x: G.START.x, y: G.START.y, dir: G.START.dir, level: 1, xp: 0, hp: 1, pp: {}, bag: {}, flags: {}, journal: [], found: [] });
  S.loadSave = raw => { G.S = Object.assign(S.newSave(), raw); return G.S; };
  S.start = { map: 'club', x: 10, y: 11, dir: 'up' };
  S.applyFlags = function () {};
  S.hero = { name: 'YOU', hpLabel: 'HP', style: G.STYLES.me, back: () => G.makeCanvas(24, 24).c };
  S.text = { used: n => n, weaken: '', healMove: () => '', took: () => '', bagFull: '', bagFullMenu: '', ate: () => '', runBoss: '', runOk: '', xp: () => '', level: () => '', breath: () => '', lose: '' };
  S.onDefeat = async function () {};

  /* no title menu and no story: press A on the title and you are in the room */
  G.titleFlow = async function () {
    /* devroom.html?table=noah:home:6,8&back=noah.html : a story sent us here for its map (G.devMapEntry, src/map_edits.js).
       Skip the title, open the Map Table on that map, and go back to the story when it is left. */
    const want = (location.search.match(/[?&]table=([^&]+)/) || [])[1], back = decodeURIComponent((location.search.match(/[?&]back=([^&]+)/) || [])[1] || '');
    G.state.scene = 'title'; G.audio.music('title'); G.input.clear();
    while (!want) { await G.frame(); const b = G.input.pop(); if (b === 'a' || b === 'start') break; }
    G.audio.sfx('select');
    G.S = S.newSave(); G.setupWorld();
    G.player.style = G.dev.style();
    await G.fadeOut();
    G.loadMap('club', G.START.x, G.START.y, G.START.dir);
    G.state.scene = 'world';
    await G.fadeIn();
    G.dev.announce();
    if (want) {
      const q = decodeURIComponent(want).split(':');
      await G.mapTable.open(q[0], q[1], q[2] ? { x: +q[2].split(',')[0], y: +q[2].split(',')[1] } : null);
      if (/^[a-z0-9_]+\.html$/.test(back)) { location.href = back; await new Promise(() => {}); }   // only ever back to one of our own pages
      return;
    }
    await G.say('This is the clubhouse. Walk with the {MOVE}. Press {A} at a station.');
    await G.say('Type in the box under the screen to talk. The log desk shows what was said.');
  };

  /* after each step: tell the room where you are */
  S.onStep = function () { const P = G.player; G.dev.room.move(P.tx, P.ty, P.dir); return false; };

  /* Fishing: the water is the yard pond (G.YARD_POND) minus its dry corner tiles. The rod and the way to fish live in the BAG. */
  S.isWater = (tx, ty) => {
    const P = G.YARD_POND; if (G.mapId !== 'yard' || !P) return false;
    const i = tx - P.x, j = ty - P.y;
    return i >= 0 && i < P.w && j <= 0 && j > -P.h && G.pondOpen(P.w, P.h).indexOf(i + ',' + j) < 0;
  };
  S.carried = () => {
    const F = G.fishing, L = (G.S && G.S.fish) || {}, out = [
      { name: 'FISHING ROD', use: async () => {
        if (!F.target()) { await G.say('No water here. Stand beside the pond and face it.'); return false; }
        await F.cast(); return true;
      } },
      { name: 'ROD: ' + F.label[F.style], use: async () => { F.nextStyle(); G.audio.sfx('select'); return false; } }
    ];
    if (Object.keys(L).length) out.push({ name: 'FISH LOG', text: F.logText() });
    return out;
  };

  S.menuExtra = () => [
    { label: 'CHAT', run: async () => {                       // read and write the log without the box under the screen (works on a phone)
      const R = G.dev.room;
      while (true) {
        const last = R.chat.slice(-12).map(m => m.n + ': ' + m.m);
        const i = await G.ask(['READ THE LOG', 'WRITE', 'BACK'], { ui: 'dr6' });
        if (i === 0) await G.panel('THE LOG', last.length ? last.join('\n') : 'Nothing written yet.');
        else if (i === 1) {
          const t = typeof prompt === 'function' ? prompt('Say something (' + G.dev.name + ')', '') : '';
          if (t && t.trim()) { await R.say(t).catch(() => {}); G.toast('SENT'); }
        } else return;
      }
    } },
    { label: 'WHO IS HERE', run: async () => {
      const R = G.dev.room;
      await G.panel('WHO IS HERE', 'Room: ' + (R.demo ? 'demo (this browser only)' : G.dev.code) + '\nConnection: ' + R.status + (R.error ? '\n' + R.error : '') + '\n\nHere now:\n' + (R.onlineNames().join('\n') || 'nobody'));
    } }
  ];

  /* ================= other people, drawn on top of the world ================= */
  const ghosts = {}, MAXAGE = 7000;
  const lastSay = name => { const R = G.dev.room; for (let i = R.chat.length - 1; i >= 0; i--) if (R.chat[i].n === name) return R.chat[i]; return null; };
  G.overlays.push(function drawPeople() {
    if (G.state.scene !== 'world' || !G.dev || !G.cam) return;
    const R = G.dev.room, me = G.dev.name, cam = G.cam, shown = [];
    R.onlineNames().forEach(n => {
      if (n === me) return;
      const p = R.players[n]; if (!p || typeof p.x !== 'number') return;
      const g = ghosts[n] || (ghosts[n] = { x: p.x * 16, y: p.y * 16 });
      const tx = p.x * 16, ty = p.y * 16, moving = Math.abs(g.x - tx) + Math.abs(g.y - ty) > 1;
      g.x += Math.max(-3.4, Math.min(3.4, tx - g.x)); g.y += Math.max(-3.4, Math.min(3.4, ty - g.y));
      const sx = Math.round(g.x - cam.x), sy = Math.round(g.y - cam.y);
      if (sx < -16 || sx > 160 || sy < -16 || sy > 144) return;
      const st = G.styleFromLook(p.look || G.lookFor(n));
      G.ctx.drawImage(G.sprite(st, p.d || 'down', moving ? (((G.tick >> 3) & 1) ? 1 : 2) : 0), sx, sy);
      shown.push({ n, sx, sy });
    });
    shown.forEach(o => {                                           // name tags, then speech
      const w = o.n.length * 6 + 3, x = o.sx + 8 - (w >> 1);
      G.rect(x, o.sy - 9, w, 9, C.IN); G.text(o.n, x + 2, o.sy - 8, C.CR);
      const s = lastSay(o.n);
      if (s && R.serverNow() - s.t < MAXAGE) {
        const lines = G.wrap(s.m, 18).slice(0, 2), bw = Math.max(...lines.map(l => l.length)) * 6 + 4, bx = Math.max(1, Math.min(159 - bw, o.sx + 8 - (bw >> 1))), by = o.sy - 11 - lines.length * 9;
        G.rect(bx, by, bw, lines.length * 9 + 2, C.IN); G.rect(bx + 1, by + 1, bw - 2, lines.length * 9, C.CR);
        lines.forEach((l, i) => G.text(l, bx + 2, by + 2 + i * 9, C.IN));
      }
    });
    /* who holds which station: a small flag over it */
    Object.keys(G.STATIONS).forEach(id => {
      const w = R.claimOf(id); if (!w) return;
      const st = G.STATIONS[id], ob = st.tile ? { tx: st.tile[0], ty: st.tile[1] } : G.npcs && G.npcs.find(e => e.id === st.obj);
      if (!ob || ob.hidden || (!st.tile && ob.map !== G.mapId)) return;
      const sx = ob.tx * 16 - cam.x, sy = ob.ty * 16 - cam.y;
      const label = (w === me ? 'YOU' : w), bw = label.length * 6 + 3;
      G.rect(sx, sy - 10, bw, 9, w === me ? C.EM : C.AM); G.text(label, sx + 2, sy - 9, C.IN);
    });
  });

  /* ================= the connection light: a little white-edged square on the game's frame, above the display (never over a menu) ================= */
  (function () {
    const cv = document.getElementById('screen'); if (!cv) return;
    const el = document.createElement('div'); el.id = 'gk-net'; const SZ = 14;
    el.style.cssText = 'position:fixed;z-index:5;width:' + SZ + 'px;height:' + SZ + 'px;box-sizing:border-box;border:2px solid #fff;border-radius:3px;pointer-events:none;box-shadow:0 0 0 1px rgba(35,31,69,.55)';
    document.body.appendChild(el);
    let last = '';
    G.overlays.push(function netLight() {
      const R = G.dev && G.dev.room, st = R ? R.status : 'connecting', r = cv.getBoundingClientRect();
      let x = r.right - SZ - 8, y = r.top - SZ - 8;                       // above the display, at its right end
      if (y < 2) { if (innerWidth - r.right >= SZ + 8) { x = r.right + 4; y = r.top + 4; } else y = 2; }   // no frame above: beside it, or the corner
      const key = st + '|' + Math.round(x) + '|' + Math.round(y); if (key === last) return; last = key;
      const ok = st === 'online' || st === 'demo';
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.background = G.PAL[ok ? G.C.EM : st === 'error' ? G.C.RB : G.C.BT];
      el.title = st === 'demo' ? 'Demo: this browser only' : st === 'online' ? 'Online' : st === 'error' ? 'No connection' : 'Connecting';
    });
  })();
})();
