/* palette.js - ENGINE. The 16 colors every story shares. Loaded first, so the menu page can use it too. */
(function () {
  'use strict';
  const G = window.G = window.G || {};
  /* 16 colors: soft pastels and deeper jewel tones.
     0-3 are the interface ramp (light -> dark); 4-15 are the art colors. */
  G.PAL = [
    '#fff4e0', '#e6dcf5', '#8a82c4', '#231f45',   // 0 cream, 1 lavender mist, 2 periwinkle, 3 ink
    '#f9c9d4', '#bfe6ee', '#c8ebc0', '#f8e3a1',   // 4 rose, 5 powder blue, 6 mint, 7 butter
    '#f3b48e', '#d6453d', '#e8a020', '#26996f',   // 8 peach, 9 ruby, 10 amber, 11 emerald
    '#2866a8', '#7d3c98', '#1c8a94', '#7a4e32',   // 12 sapphire, 13 amethyst, 14 teal, 15 walnut
    /* ZORRO'S OWN SHADES (Tom, 2026-12-12: "So you could use his colors"): only his drawn pictures use these, so the hat band, belt and
       boots keep their two greys and his face its two tones. Written g to l in a drawn picture (src/sprites.js). */
    '#000000', '#333333', '#1e1e1e', '#929292', '#d6a666', '#b0804f'   // 16 black, 17 grey (lit), 18 grey (shadow), 19 sword grey, 20 skin, 21 skin shadow
  ];
  G.C = { CR: 0, LV: 1, PW: 2, IN: 3, RO: 4, SK: 5, MT: 6, BT: 7, PE: 8, RB: 9, AM: 10, EM: 11, SA: 12, AY: 13, TL: 14, WN: 15, ZK: 16, ZG: 17, ZD: 18, ZS: 19, ZF: 20, ZF2: 21 };
})();
