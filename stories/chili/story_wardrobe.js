/* story_wardrobe.js - STORY (Chili Cook-Off). Mother Agnes's habit, the wardrobe of masks and the
   cloakroom mirror that opens it. The mirror is the only way in, for now.
   Save data added here: G.S.mask = id of the mask worn, or null.   Others read it with G.story.mask().
   The habit and the masks are add-ons on the engine's person template (src/templates.js). */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const { CR, LV, IN, RB, AM, AY, TL } = G.C;

  const MASKS = [
    { id: 'bishop', name: 'BISHOP\'S MITRE', desc: 'A purple mitre and veil. Everyone stands up straighter around it.' },
    { id: 'chef',   name: 'CHEF\'S TOQUE',   desc: 'A tall white hat and a painted-on moustache. Smells faintly of onion.' },
    { id: 'doctor', name: 'BEAKED INSPECTOR', desc: 'A long-nosed health inspector\'s mask. Nobody wants to be inspected.' },
    { id: 'bandit', name: 'RED BANDANA',     desc: 'A cowpoke\'s bandana. For stirring the pot, so to speak.' }
  ];
  const BY = {}; MASKS.forEach(m => { BY[m.id] = m; });

  const baseNew = S.newSave;
  S.newSave = function () { const s = baseNew(); s.mask = null; return s; };
  const baseLoad = S.loadSave;
  S.loadSave = function (raw) { const s = baseLoad(raw); s.mask = BY[raw.mask] ? raw.mask : null; return s; };

  S.masks = MASKS;
  S.mask = () => (G.S && G.S.mask) || null;                 // the id of the mask being worn
  S.wearMask = id => { G.S.mask = id; refreshLook(); };

  /* the habit, then the mask, drawn over the engine's person */
  G.addAddon('habit', function (p, dir, f, m) {
      const top = m.top, by = m.bodyY + 1, face = dir !== 'up';
      if (dir === 'up') p.rect(5, top + 1, 6, 5, IN); else p.rect(5, top + 1, 6, 1, IN);          // black veil over the white wimple
      if (dir === 'down') { p.px(8, by + 1, CR); p.rect(7, by + 2, 3, 1, CR); p.px(8, by + 3, CR); }  // a little white cross
  });
  G.addAddon('mask', function (p, dir, f, m, mask) {
      const top = m.top, face = dir !== 'up';
      if (mask === 'bishop') { p.rect(6, top - 3, 4, 3, AY); p.rect(5, top - 1, 6, 1, AY); p.px(8, top - 2, AM); if (face) { p.rect(5, top + 3, 6, 3, AY); p.px(8, top + 4, AM); } }
      else if (mask === 'chef') { p.rect(5, top - 3, 6, 3, CR); p.rect(5, top - 1, 6, 1, LV); if (face) p.rect(6, top + 4, 4, 1, IN); }
      else if (mask === 'doctor' && face) { p.rect(5, top + 2, 2, 2, CR); p.rect(9, top + 2, 2, 2, CR); p.px(6, top + 3, IN); p.px(9, top + 3, IN); p.rect(7, top + 3, 2, 3, AM); p.rect(5, top, 6, 1, TL); }
      else if (mask === 'bandit' && face) { p.rect(5, top + 3, 6, 3, RB); p.px(7, top + 4, CR); p.px(9, top + 4, CR); }
  });
  function agnesStyle() {
    const mk = S.mask();
    return Object.assign({}, G.STYLES.agnes, { id: 'agnes|' + (mk || ''), addons: ['habit', ['mask', mk]] });
  }
  function refreshLook() { if (G.player) G.player.style = agnesStyle(); }
  S.hero.style = agnesStyle();
  const baseApply = S.applyFlags;
  S.applyFlags = function () { baseApply(); refreshLook(); };

  /* ---------------- the mirror ---------------- */
  function drawMirror() {
    G.rect(3, 3, 56, 106, IN); G.rect(4, 4, 54, 104, AM); G.rect(6, 6, 50, 100, IN); G.rect(7, 7, 48, 98, LV);
    G.rect(11, 12, 2, 10, CR); G.rect(14, 24, 2, 5, CR); G.rect(46, 60, 2, 12, CR);
    G.ctx.drawImage(G.sprite(G.player.style, 'down', 0), 8, 32, 48, 48);
    G.text('MIRROR', 14, 92, IN);
  }
  S.openMirror = async function () {
    G.overlays.push(drawMirror);
    G.unlock('masks');
    try {
      let idx = 0;
      while (true) {
        const cur = S.mask();
        const items = ['NO MASK' + (cur ? '' : '*')].concat(MASKS.map(m => m.name + (cur === m.id ? '*' : '')), ['DONE']);
        const i = await G.ask(items, { x: 62, y: 4, w: 96, rows: items.length, idx });
        if (i < 0 || i === items.length - 1) break;
        idx = i;
        S.wearMask(i === 0 ? null : MASKS[i - 1].id);
        if (i > 0) await G.say(MASKS[i - 1].desc);
      }
    } finally {
      G.overlays.splice(G.overlays.indexOf(drawMirror), 1);
    }
  };
})();
