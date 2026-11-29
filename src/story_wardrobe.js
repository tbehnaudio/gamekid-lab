/* story_wardrobe.js - STORY. The Wardrobe (every piece of clothing Scout has collected), what she is
   wearing, the pocket items in her bag, and the mirror screen that opens the Wardrobe.
   For now the batcave mirror is the only way in. To move it into the ESC menu later, call
   G.story.openMirror() from there.

   Save data added here (both optional, so older saves still load):
     G.S.wardrobe = { owned: [item ids], worn: { hat, shirt, boots } }     (worn = an id or null)
     G.S.carry    = [pocket item ids]
   The engine only sees two things: G.story.carried() for the BAG, and G.scoutLook() for the battle sprite. */
(function () {
  'use strict';
  const G = window.G;
  const S = G.story;
  const C = G.C;

  /* ---------------- the clothes: all colored construction paper, a kid's costumes ---------------- */
  const ITEMS = [
    { id: 'crown',  slot: 'hat',   name: 'PAPER CROWN',  kind: 'crown', color: C.BT, desc: 'Yellow construction paper, stapled into a ring.' },
    { id: 'cone',   slot: 'hat',   name: 'PARTY CONE',   kind: 'cone',  color: C.AY, desc: 'Purple paper rolled into a cone, with a string chin strap.' },
    { id: 'ears',   slot: 'hat',   name: 'BAT-EARS CAP', kind: 'ears',  color: C.IN, desc: 'Black paper, two pointed ears, and a yellow band.' },
    { id: 'red',    slot: 'shirt', name: 'RED SHIRT',    color: C.RB, desc: 'Red paper, glued at the shoulders.' },
    { id: 'orange', slot: 'shirt', name: 'ORANGE SHIRT', color: C.AM, desc: 'Orange paper with crayon buttons.' },
    { id: 'yellow', slot: 'shirt', name: 'YELLOW SHIRT', color: C.BT, desc: 'Yellow paper, a little crinkled.' },
    { id: 'blue',   slot: 'shirt', name: 'BLUE SHIRT',   color: C.SA, desc: 'Blue paper, taped down the back.' },
    { id: 'rboots', slot: 'boots', name: 'RED BOOTS',    color: C.RB, desc: 'Red paper rolled around each leg.' },
    { id: 'bboots', slot: 'boots', name: 'BLUE BOOTS',   color: C.SA, desc: 'Blue paper, folded at the ankle.' },
    { id: 'pboots', slot: 'boots', name: 'PURPLE BOOTS', color: C.AY, desc: 'Purple paper with a zigzag top.' }
  ];
  const BY_ID = {}; ITEMS.forEach(i => { BY_ID[i.id] = i; });
  const SLOTS = ['hat', 'shirt', 'boots'];

  /* ---------------- pocket items (inert for now) ---------------- */
  const CARRY = {
    string:  { name: 'STRING',  text: 'A piece of string about as long as my arm. It has been useful more than once.' },
    gameboy: { name: 'GAMEBOY', text: 'My GameBoy. I carry it everywhere, even though it does not do anything yet.' },
    marble:  { name: 'MARBLE',  text: 'A cat\'s-eye marble. Jem says it is lucky.' },
    acorn:   { name: 'ACORN',   text: 'A smooth acorn. I might plant it, or I might not.' },
    crayon:  { name: 'CRAYON',  text: 'A stub of red crayon. It is mostly paper wrapper now.' }
  };
  const CARRY_START = ['string', 'gameboy', 'marble', 'acorn', 'crayon'];
  S.carried = () => (G.S && G.S.carry ? G.S.carry : []).map(id => CARRY[id]).filter(Boolean);

  /* ---------------- save data ---------------- */
  const freshWardrobe = () => ({ owned: ITEMS.map(i => i.id), worn: { hat: null, shirt: null, boots: null } });
  const baseNew = S.newSave;
  S.newSave = function () {
    const s = baseNew();
    s.wardrobe = freshWardrobe(); s.carry = CARRY_START.slice();
    return s;
  };
  const baseLoad = S.loadSave;
  S.loadSave = function (raw) {
    const s = baseLoad(raw);
    const old = raw.wardrobe;
    const w = freshWardrobe();
    if (old && Array.isArray(old.owned)) w.owned = old.owned.filter(id => BY_ID[id]);
    else if (raw.flags && raw.flags.hat) w.worn.hat = 'ears';          // saves from before the wardrobe
    if (old && old.worn) SLOTS.forEach(k => { const id = old.worn[k]; w.worn[k] = BY_ID[id] && BY_ID[id].slot === k && w.owned.includes(id) ? id : null; });
    s.wardrobe = w;
    s.carry = Array.isArray(raw.carry) ? raw.carry.filter(id => CARRY[id]) : CARRY_START.slice();
    return s;
  };

  /* ---------------- wearing things ---------------- */
  const W = S.wardrobe = {
    items: ITEMS,
    inSlot: slot => G.S.wardrobe.owned.map(id => BY_ID[id]).filter(i => i.slot === slot),
    worn: slot => BY_ID[G.S.wardrobe.worn[slot]] || null,
    has: id => G.S.wardrobe.owned.includes(id),
    give(id) {                                   // a new piece of clothing collected in the game
      if (!BY_ID[id] || W.has(id)) return false;
      G.S.wardrobe.owned.push(id); return true;
    },
    wear(slot, id) { G.S.wardrobe.worn[slot] = id; refreshLook(); }
  };

  /* what Scout is wearing, for the map sprite and the battle sprite */
  G.scoutLook = () => {
    if (!G.S || !G.S.wardrobe) return null;
    const h = W.worn('hat'), s = W.worn('shirt'), b = W.worn('boots');
    return { hat: h ? { kind: h.kind, color: h.color } : null, shirt: s ? s.color : null, boots: b ? b.color : null };
  };
  function scoutStyle() {
    const base = G.STYLES.scout, L = G.scoutLook() || {};
    return Object.assign({}, base, {
      id: 'scout|' + [L.hat ? L.hat.kind + L.hat.color : '', L.shirt == null ? '' : L.shirt, L.boots == null ? '' : L.boots].join('|'),
      hat: L.hat || undefined,
      cloth: L.shirt == null ? base.cloth : L.shirt,
      legs: L.boots == null ? base.legs : L.boots
    });
  }
  function refreshLook() { if (G.player) G.player.style = scoutStyle(); }
  const baseApply = S.applyFlags;
  S.applyFlags = function () { baseApply(); refreshLook(); };

  /* ---------------- the mirror screen ---------------- */
  function drawMirror() {
    G.rect(3, 3, 56, 106, C.IN); G.rect(4, 4, 54, 104, C.WN); G.rect(6, 6, 50, 100, C.IN); G.rect(7, 7, 48, 98, C.SK);
    G.rect(11, 12, 2, 10, C.CR); G.rect(14, 24, 2, 5, C.CR); G.rect(46, 60, 2, 12, C.LV);      // glints on the glass
    G.ctx.drawImage(G.sprite(G.player.style, 'down', 0), 8, 32, 48, 48);
    G.text('MIRROR', 14, 92, C.IN);
  }
  async function pickSlot(slot) {
    let idx = 0;
    while (true) {
      const list = W.inSlot(slot), cur = W.worn(slot);
      const items = ['NONE' + (cur ? '' : '*')].concat(list.map(i => i.name + (cur && cur.id === i.id ? '*' : '')), ['BACK']);
      const i = await G.ask(items, { x: 62, y: 4, w: 96, rows: Math.min(items.length, 9), idx });
      if (i < 0 || i === items.length - 1) return;
      idx = i;
      W.wear(slot, i === 0 ? null : list[i - 1].id);
    }
  }
  S.openMirror = async function () {
    G.overlays.push(drawMirror);
    try {
      let idx = 0;
      while (true) {
        const i = await G.ask(['HAT', 'SHIRT', 'BOOTS', 'DONE'], { x: 62, y: 4, w: 96, rows: 4, idx });
        if (i < 0 || i === 3) break;
        idx = i;
        await pickSlot(SLOTS[i]);
      }
    } finally {
      G.overlays.splice(G.overlays.indexOf(drawMirror), 1);
    }
  };
})();
