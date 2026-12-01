/* story_art.js - STORY (Squirrel Noir). Tiles for the office and Main Street (a branch), the squirrels
   (ears, tail, coat and fedora, drawn as the 'squirrel' add-on on the engine's person template) and the title picture.
   Everything is drawn in the normal 16 colors; the black-and-white look is the story's color filter. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => { if (G.bare === c + 1) return; p.rect(0, 0, 16, 16, c); };     // G.bare: leave the floor out of a piece of furniture lifted off the map (src/map_edits.js)

  /* ---- Main Street, a branch ---- */
  TP.a = p => { base(p, IN); p.px(3, 4, PW); p.px(11, 9, PW); p.px(7, 13, PW); };                          // night air
  TP.L = p => { base(p, IN); p.disc(5, 8, 5, EM); p.disc(11, 6, 5, MT); p.disc(9, 11, 4, EM); };            // leaves
  TP.B = p => { base(p, WN); p.rect(0, 5, 16, 1, PE); p.rect(0, 11, 16, 1, PE); p.rect(4, 0, 1, 5, RO); p.rect(11, 6, 1, 5, RO); p.rect(7, 12, 1, 4, RO); };   // bark walkway
  TP.E = p => { base(p, RO); p.rect(0, 0, 16, 3, WN); p.rect(0, 3, 16, 2, IN); p.rect(2, 8, 4, 1, WN); p.rect(9, 11, 5, 1, WN); };    // branch edge
  TP.S = p => { base(p, WN); p.rect(0, 0, 16, 2, IN); p.rect(2, 4, 12, 7, IN); p.rect(3, 5, 10, 5, AM); p.rect(7, 5, 2, 5, IN); p.rect(0, 14, 16, 2, RO); };   // lit storefront window
  TP.s = p => { base(p, WN); p.rect(0, 0, 16, 2, IN); p.rect(2, 4, 12, 7, IN); p.rect(3, 5, 10, 5, SA); p.rect(7, 5, 2, 5, IN); p.rect(0, 14, 16, 2, RO); };   // blue-lit window
  TP.d = p => { base(p, WN); p.rect(0, 0, 16, 2, IN); p.rect(3, 2, 10, 14, IN); p.rect(4, 3, 8, 13, RO); p.rect(10, 9, 2, 2, AM); };         // door
  TP.P = p => { base(p, WN); p.rect(7, 4, 2, 12, IN); p.rect(4, 1, 8, 4, IN); p.rect(5, 2, 6, 2, BT); };      // lamppost on the walkway
  TP.o = p => { base(p, WN); p.rect(0, 0, 16, 2, IN); p.rect(3, 2, 10, 14, IN); p.rect(4, 3, 8, 13, AM); p.rect(7, 3, 2, 13, IN); };   // an open, lit door
  TP.x = p => { TP.B(p); p.rect(2, 5, 12, 10, IN); p.rect(3, 6, 10, 8, PE); p.rect(3, 10, 10, 1, IN); };      // crate

  /* ---- Sadie's office ---- */
  TP._ = p => { base(p, WN); [0, 8].forEach(y => p.rect(0, y, 16, 1, RO)); p.rect(5, 0, 1, 8, RO); p.rect(11, 8, 1, 8, RO); };
  TP['#'] = p => { base(p, IN); p.rect(0, 12, 16, 4, RO); p.rect(0, 0, 16, 1, WN); };
  TP.W = p => { base(p, IN); p.rect(2, 1, 12, 12, WN); p.rect(3, 2, 10, 10, SA); p.rect(7, 2, 2, 10, WN); p.rect(3, 6, 10, 1, WN); p.rect(4, 3, 1, 3, CR); p.rect(10, 7, 1, 3, CR); };   // rainy window
  TP.D = p => { base(p, WN); p.rect(0, 2, 16, 12, IN); p.rect(1, 3, 14, 6, RO); p.rect(3, 4, 6, 3, CR); p.rect(11, 4, 2, 3, BT); p.rect(2, 10, 2, 4, IN); p.rect(12, 10, 2, 4, IN); };
  TP.F = p => { base(p, WN); p.rect(1, 0, 14, 16, IN); p.rect(2, 1, 12, 14, LV); p.rect(2, 8, 12, 1, IN); p.rect(7, 4, 3, 1, IN); p.rect(7, 12, 3, 1, IN); };
  TP.C = p => { base(p, WN); p.rect(7, 2, 2, 13, IN); p.rect(4, 4, 8, 1, IN); p.rect(4, 4, 8, 2, RO); p.rect(5, 6, 6, 5, PE); };      // coat tree
  TP.e = p => { base(p, WN); p.rect(1, 4, 14, 8, IN); p.rect(2, 5, 12, 6, RO); p.rect(5, 7, 6, 2, PE); };      // mat
  G.addTiles(TP);
  G.SOLID = new Set('aLESsdPxFC#WD'.split(''));
  G.ENCOUNTER = new Set();

  /* ---- squirrels: ears and a big tail, plus an optional coat and fedora ---- */
  G.addAddon('squirrel', function (p, dir, f, m, o) {
      const top = m.top, by = m.bodyY + 1, fur = o.fur, tail = o.tail || fur;
      if (dir === 'right') { p.rect(2, by - 2, 3, 8, tail); p.rect(1, by - 4, 2, 3, tail); }       // tail curls up behind
      else { p.rect(11, by - 2, 3, 8, tail); p.rect(13, by - 4, 2, 3, tail); }
      p.rect(5, top - 1, 2, 2, fur); p.rect(9, top - 1, 2, 2, fur);                               // ears
      if (o.coat) { p.rect(4, by, 8, 5, o.coat); p.rect(4, by + 3, 8, 1, IN); if (dir === 'down') { p.rect(7, by, 2, 4, CR); p.px(8, by + 3, AM); } }   // trench coat, belt, lapel
      if (o.hat) { p.rect(3, top + 1, 10, 1, IN); p.rect(5, top - 2, 6, 3, IN); p.rect(5, top, 6, 1, o.band == null ? RB : o.band); }   // fedora: brim, crown, band
  });
  G.STYLES = {
    sadie:    { id: 'sadie', hair: 15, skin: 15, cloth: 7, legs: 3, addons: [['squirrel', { fur: 15, coat: 7, hat: true, band: RB }]] },
    chestnut: { id: 'chestnut', hair: 3, skin: 15, cloth: 0, legs: 3, vest: 9, addons: [['squirrel', { fur: 15, tail: 10 }]] },
    filbert:  { id: 'filbert', kid: true, hair: 7, skin: 10, cloth: 12, legs: 3, addons: [['squirrel', { fur: 10 }]] },
    violet:   { id: 'violet', skirt: true, hair: 10, skin: 8, cloth: 13, addons: [['squirrel', { fur: 8, tail: 7 }]] },
    hickory:  { id: 'hickory', hair: 3, skin: 14, cloth: 12, legs: 3, addons: [['squirrel', { fur: 14, coat: 12, hat: true, band: BT }]] }
  };

  /* ---- title picture: the moon, a branch, one squirrel in a fedora ---- */
  G.drawNoirTitle = function () {
    G.rect(0, 0, 160, 144, IN);
    G.disc(128, 64, 15, CR); G.disc(123, 60, 3, LV); G.disc(133, 68, 3, LV);
    G.rect(0, 100, 160, 8, WN); G.rect(0, 108, 160, 36, RO); G.rect(0, 100, 160, 2, PE);
    const x = 40, y = 66;
    G.rect(x + 18, y + 10, 8, 26, AM); G.rect(x + 24, y + 4, 6, 12, AM);                         // tail
    G.rect(x, y + 12, 18, 24, BT); G.rect(x, y + 24, 18, 3, IN);                                  // coat and belt
    G.rect(x + 3, y, 12, 12, WN); G.rect(x + 3, y - 3, 3, 4, WN); G.rect(x + 12, y - 3, 3, 4, WN); // head, ears
    G.rect(x - 2, y + 2, 22, 2, IN); G.rect(x + 3, y - 6, 12, 8, IN); G.rect(x + 3, y - 1, 12, 2, RB);   // fedora
    G.px(x + 8, y + 6, CR); G.px(x + 12, y + 6, CR);
  };
})();
