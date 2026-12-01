/* story_art.js - STORY (Dawn Treader). Tiles (sea, shore, ship deck, two islands), the ship you steer,
   the mouse Reepicheep, the serpent, character looks and the title picture. Everyone who walks upright is
   drawn with the engine's detailed person painter (the person template, src/templates.js). */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const L = G.LIB, base = L.base;                                          // the shared library of forms (src/tile_library.js)

  /* ---- the open sea and what is in it ---- */
  TP['~'] = p => { base(p, SA); p.px(2, 3, SK); p.px(3, 3, SK); p.px(10, 7, SK); p.px(11, 7, SK); p.px(5, 12, SK); p.px(6, 12, SK); p.px(13, 14, SK); };
  TP.w = p => { base(p, SK); p.rect(0, 4, 16, 1, TL); p.rect(0, 10, 16, 1, TL); p.px(3, 2, CR); p.px(9, 7, CR); p.px(13, 13, CR); p.px(5, 14, BT); };    // shoal: pale, shallow
  TP.r = p => { base(p, SA); p.disc(8, 9, 5, IN); p.disc(8, 9, 4, WN); p.rect(5, 5, 4, 2, PE); p.px(10, 8, PE); p.rect(2, 14, 12, 1, SK); };          // a rock in the water
  TP.L = p => { base(p, EM); p.disc(4, 5, 3, MT); p.disc(12, 10, 4, MT); p.px(8, 13, TL); p.px(9, 2, TL); };                                      // land, from the sea
  TP.S = p => { base(p, BT); p.px(3, 4, PE); p.px(10, 9, PE); p.px(6, 13, PE); p.px(13, 3, CR); };                                                 // sand
  TP.R = p => { base(p, IN); p.rect(1, 3, 14, 12, WN); p.rect(5, 1, 6, 4, WN); p.rect(6, 1, 3, 2, PE); p.rect(3, 6, 3, 3, PE); p.px(9, 9, IN); p.px(4, 12, IN); p.rect(8, 7, 4, 1, IN); };         // mountain
  TP.H = p => { TP['~'](p); p.rect(5, 4, 6, 1, CR); p.rect(4, 5, 8, 7, RB); p.rect(4, 7, 8, 2, CR); p.rect(6, 12, 4, 1, IN); p.rect(7, 1, 2, 3, IN); };   // a harbor buoy

  /* ---- the deck ---- */
  TP._ = p => { if (G.bare) return; base(p, PE); p.rect(0, 5, 16, 1, WN); p.rect(0, 11, 16, 1, WN); p.rect(4, 0, 1, 5, WN); p.rect(11, 6, 1, 5, WN); p.rect(8, 12, 1, 4, WN); p.px(2, 2, AM); p.px(13, 8, AM); };
  TP['#'] = p => { base(p, IN); p.rect(0, 2, 16, 6, WN); p.rect(0, 2, 16, 1, PE); p.rect(2, 8, 2, 8, WN); p.rect(11, 8, 2, 8, WN); };   // the rail
  TP.M = p => { TP._(p); p.rect(0, 3, 16, 2, IN); p.rect(1, 5, 14, 6, AY); p.rect(1, 5, 14, 1, CR); p.rect(7, 5, 2, 6, AM); p.rect(6, 0, 4, 16, IN); p.rect(7, 0, 2, 16, WN); p.px(8, 0, RB); };   // the mast, its boom and the sail
  TP.K = p => { TP._(p); p.rect(6, 11, 4, 5, IN); p.rect(7, 11, 2, 5, WN); p.disc(8, 7, 6, IN); p.disc(8, 7, 5, PE); p.disc(8, 7, 2, IN); p.rect(8, 1, 1, 12, IN); p.rect(2, 7, 12, 1, IN); p.px(8, 0, AM); p.px(8, 13, AM); p.px(1, 7, AM); p.px(14, 7, AM); };   // the wheel
  TP.b = p => { TP._(p); p.rect(3, 2, 10, 13, IN); p.rect(4, 3, 8, 11, WN); p.rect(3, 5, 10, 1, AM); p.rect(3, 11, 10, 1, AM); p.rect(6, 3, 1, 11, PE); p.rect(4, 2, 8, 1, PE); };    // a barrel
  TP.T = p => { base(p, IN); p.rect(1, 1, 14, 14, WN); p.rect(4, 3, 8, 5, IN); p.rect(5, 4, 6, 3, SK); p.rect(7, 4, 2, 3, IN); p.rect(3, 10, 10, 5, IN); p.rect(4, 11, 8, 4, PE); p.px(11, 13, AM); };      // the captain's cabin

  /* ---- islands, close up ---- */
  TP.g = p => { base(p, MT); p.px(3, 3, EM); p.px(4, 3, EM); p.px(11, 8, EM); p.px(12, 8, EM); p.px(6, 13, TL); p.px(13, 12, EM); };
  TP.s = p => { base(p, BT); p.px(3, 4, PE); p.px(10, 9, PE); p.px(6, 13, PE); p.px(13, 3, CR); p.px(12, 13, PE); };
  TP.f = p => { TP.g(p); p.rect(7, 9, 2, 6, IN); p.rect(7, 9, 2, 5, RO); p.disc(8, 5, 5, IN); p.disc(8, 5, 4, EM); p.disc(7, 4, 2, MT); };         // a tree
  TP.o = p => { base(p, BT); p.rect(0, 0, 16, 16, AM); p.rect(0, 0, 16, 2, IN); p.rect(0, 14, 16, 2, IN); p.rect(2, 4, 3, 1, BT); p.rect(9, 8, 4, 1, BT); p.rect(5, 11, 3, 1, BT); p.px(11, 4, CR); };   // golden water
  TP.G = p => { TP.o(p); p.disc(4, 8, 3, IN); p.disc(4, 8, 2, BT); p.rect(6, 6, 6, 5, IN); p.rect(7, 7, 4, 3, BT); p.rect(11, 7, 4, 3, IN); p.rect(12, 8, 3, 1, BT); p.px(4, 8, IN); p.rect(7, 8, 3, 1, AM); };   // the golden shape of a man, lying down
  TP.e = p => { base(p, WN); p.rect(0, 0, 16, 2, IN); p.rect(0, 14, 16, 2, IN); p.rect(3, 0, 1, 16, RO); p.rect(9, 0, 1, 16, RO); p.rect(13, 0, 1, 16, RO); };   // landing boards
  TP.p = p => { TP.s(p); p.rect(4, 4, 3, 2, PE); p.rect(9, 9, 3, 2, PE); p.px(5, 6, PE); p.px(10, 11, PE); p.px(4, 5, WN); p.px(9, 10, WN); };        // footprints on sand with no feet

  G.addTiles(TP);
  /* what blocks you. On the sea chart: shoals w, rocks r, land L, sand S, mountains R. H (a buoy) is sailed onto.
     On decks and islands: rails, mast, wheel, barrels, cabin, trees, golden water and the golden man. */
  G.SOLID = new Set('wrLSR#MKbTfoG'.split(''));
  G.ENCOUNTER = new Set();

  /* ---- the ship, seen from above and a little behind: it turns to face the way it is sailing ---- */
  function ship(p, dir, f) {
    const bob = f === 1 ? 1 : 0, side = dir === 'left' || dir === 'right', fl = dir === 'right';
    const px = (x, y, c) => p.px(fl ? 15 - x : x, y + bob, c);
    const rc = (x, y, w, h, c) => p.rect(fl ? 16 - x - w : x, y + bob, w, h, c);
    if (side) {
      rc(1, 10, 14, 4, IN); rc(2, 10, 12, 3, WN); rc(2, 13, 11, 1, RO);                // hull, bow to the left
      rc(0, 8, 3, 3, AM); rc(0, 7, 2, 1, AM); px(1, 8, IN);                              // the golden dragon prow
      rc(7, 1, 1, 10, IN); rc(8, 2, 5, 7, IN); rc(8, 3, 4, 5, AY); rc(9, 4, 2, 2, AM);   // mast and purple sail
      rc(13, 9, 2, 1, RO);
    } else {
      rc(2, 10, 12, 1, IN); rc(3, 11, 10, 2, WN); rc(4, 13, 8, 1, IN); rc(5, 11, 6, 1, PE);   // hull, seen end on
      rc(7, 0, 2, 11, IN); px(9, 0, RB); px(10, 0, RB); rc(1, 2, 14, 1, IN);                  // mast, pennant, yard
      rc(2, 3, 12, 7, IN); rc(3, 3, 10, 6, AY); rc(3, 3, 10, 1, CR); rc(7, 3, 2, 6, AM);      // the billowing sail, with a gold stripe
      if (dir === 'down') { rc(7, 11, 2, 2, AM); }                                            // the prow head, coming at us
    }
  }
  /* Reepicheep: a mouse who stands upright, with a feather in his cap and a sword at his side */
  function mouse(p, dir, f, o) {
    const fur = o.coat == null ? WN : o.coat, cap = o.cap == null ? RB : o.cap, w = f === 1 ? 1 : 0;
    if (dir === 'left' || dir === 'right') {
      const fl = dir === 'right', P = (x, y, c) => p.px(fl ? 15 - x : x, y, c), Rc = (x, y, ww, hh, c) => p.rect(fl ? 16 - x - ww : x, y, ww, hh, c);
      Rc(9, 10, 5, 1, WN); Rc(13, 9, 2, 2, WN); P(14, 8, WN);                           // a long tail curling up
      Rc(5, 8, 5, 6, IN); Rc(6, 9, 3, 4, fur); Rc(5, 8, 1, 3, RB);                      // body and a red sash
      Rc(2, 5, 5, 4, IN); Rc(3, 6, 3, 2, fur); Rc(1, 7, 2, 2, IN); P(1, 8, PE);         // head and snout
      P(5, 4, IN); P(6, 4, IN); P(4, 3, fur);                                           // ear
      Rc(2, 3, 5, 2, cap); P(6, 1, CR); P(7, 2, CR);                                    // cap and feather
      Rc(10, 12 - w, 5, 1, PW); P(2, 11, IN);                                           // the sword
      Rc(5 + w, 14, 2, 2, IN); Rc(8 - w, 14, 2, 2, IN);
    } else {
      const back = dir === 'up';
      p.rect(10, 11, 4, 1, WN); p.rect(13, 9, 1, 3, WN); p.px(13, 8, WN);
      p.rect(5, 8, 6, 6, IN); p.rect(6, 9, 4, 4, fur); if (!back) { p.rect(6, 9, 4, 1, RB); } else p.rect(6, 12, 4, 1, WN);
      p.rect(4, 3, 8, 6, IN); p.rect(5, 4, 6, 4, fur);
      p.rect(3, 2, 3, 3, IN); p.rect(10, 2, 3, 3, IN); p.px(4, 3, PE); p.px(11, 3, PE);   // big round ears
      p.rect(5, 1, 6, 3, cap); p.px(10, 0, CR); p.px(11, 1, CR); p.px(12, 0, CR);
      if (!back) { p.px(6, 6, IN); p.px(9, 6, IN); p.px(7, 8, PE); p.px(8, 8, PE); p.px(7, 7, IN); }
      p.rect(5 + w, 14, 2, 2, IN); p.rect(9 - w, 14, 2, 2, IN);
      if (!back) { p.px(11, 11, PW); p.px(12, 12, PW); }
    }
  }
  /* the serpent: three green humps in the water and a head with a bright eye */
  function serpent(p, dir, f) {
    const b = f === 1 ? 1 : 0, fl = dir === 'right' || dir === 'down';
    const px = (x, y, c) => p.px(fl ? 15 - x : x, y, c), rc = (x, y, w, h, c) => p.rect(fl ? 16 - x - w : x, y, w, h, c);
    rc(0, 12, 16, 3, SA);
    rc(10, 7 + b, 5, 6, IN); rc(11, 8 + b, 3, 4, EM); rc(11, 8 + b, 3, 1, MT);       // rear hump
    rc(6, 9, 4, 4, IN); rc(7, 10, 2, 2, EM);                                          // middle hump
    rc(1, 3 + b, 5, 9, IN); rc(2, 4 + b, 3, 7, EM);                                   // neck
    rc(0, 1 + b, 5, 3, IN); rc(1, 2 + b, 3, 1, EM); px(1, 2 + b, RB);                 // head and eye
    px(0, 3 + b, CR); px(0, 4 + b, RB);
  }
  G.animals = G.animals || {};
  G.animals.mouse = mouse;

  /* ---- characters ---- */
  const C = G.C;
  const person = (id, o) => Object.assign({ id }, o);
  G.STYLES = {
    lucy:      person('lucy',      { kid: true, skirt: true, cloth: C.EM, trim: C.BT, hair: C.WN, hairStyle: 'long', shoes: C.RO }),
    edmund:    person('edmund',    { kid: true, cloth: C.RB, legs: C.IN, trim: C.AM, hair: C.IN }),
    eustace:   person('eustace',   { kid: true, cloth: C.SK, legs: C.TL, hair: C.BT }),
    caspian:   person('caspian',   { cloth: C.AY, trim: C.AM, legs: C.IN, hair: C.WN, hat: { kind: 'crown', color: C.AM } }),
    drinian:   person('drinian',   { cloth: C.SA, trim: C.CR, legs: C.IN, hair: C.IN, beard: true, vest: C.RB }),
    rynelf:    person('rynelf',    { cloth: C.CR, trim: C.SA, legs: C.SA, hair: C.WN, scarf: C.RB }),
    reepicheep: G.animalStyle('mouse'),
    ship:      { id: 'ship', draw: ship },
    serpent:   { id: 'serpent', draw: serpent },
    voice:     { id: 'voice', draw: function () {} }
  };

  /* ---- title picture: a dawn at sea ---- */
  G.drawDawnTitle = function () {
    G.clear(AY);
    G.rect(0, 28, 160, 18, RO); G.rect(0, 46, 160, 14, PE); G.rect(0, 60, 160, 14, AM);
    G.rect(0, 74, 160, 70, SA);
    G.disc(110, 74, 24, BT); G.disc(110, 74, 19, CR); G.rect(0, 74, 160, 70, SA);
    for (let i = 0; i < 14; i++) G.rect(98 + ((i * 7) % 24) - 8 + (((G.tick >> 4) + i) & 1), 76 + i * 3, 12 - (i >> 1), 1, i % 2 ? AM : BT);
    for (let i = 0; i < 22; i++) { const x = (i * 37 + (G.tick >> 3)) % 160, y = 78 + (i * 19) % 64; G.rect(x, y, 3, 1, SK); }
    const s = G.sprite(G.STYLES.ship, 'right', (G.tick >> 4) & 1 ? 1 : 0);          // the ship, drawn large by repeating its pixels
    G.ctx.drawImage(s, 0, 0, 16, 16, 40, 70, 48, 48);
  };
})();
