/* art_before.js - STORY (Survivor). How some pictures looked BEFORE the art pass of December 2026.
   Only the style sheet page (survivor_style.html) loads this, to show before and after side by side.
   The game does not use it. Once the picks are made and nobody wants to look back, this file can go. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  function grass(p) { base(p, MT); [[3, 4], [11, 2], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, EM)); }
  function bush(p) { p.disc(8, 9, 6, IN); p.disc(8, 9, 5, EM); p.disc(6, 7, 2, MT); p.px(10, 10, TL); p.px(7, 11, TL); p.px(11, 7, TL); }
  TP['#'] = p => { base(p, TL); p.disc(4, 5, 5, EM); p.disc(12, 4, 4, EM); p.disc(8, 12, 5, EM); p.px(3, 4, MT); p.px(12, 3, MT); p.px(7, 11, MT); p.px(13, 12, IN); p.px(2, 12, IN); };   // thick jungle
  TP['t'] = p => { grass(p); p.rect(7, 9, 3, 7, WN); p.disc(8, 6, 6, IN); p.disc(8, 6, 5, EM); p.px(5, 5, MT); p.px(10, 4, MT); p.px(8, 8, TL); };       // a jungle tree
  TP['b'] = p => { grass(p); bush(p); };                                                                                                              // a bush
  TP['B'] = p => { grass(p); bush(p); p.px(9, 5, CR); p.px(10, 5, RO); p.px(9, 6, RO); };                                                             // the bush that is not like the others: one small flower
  TP['O'] = p => { grass(p); p.rect(6, 8, 5, 8, WN); p.rect(7, 8, 1, 8, AM); p.disc(8, 5, 7, IN); p.disc(8, 5, 6, TL); p.disc(6, 4, 3, EM); p.disc(11, 6, 2, EM); p.px(4, 7, AM); p.px(12, 3, AM); };   // the old tree
  TP['m'] = p => { grass(p); [3, 7, 11].forEach((x, i) => { p.rect(x, 1 + i, 2, 15 - i, IN); p.rect(x, 1 + i, 1, 15 - i, MT); [4, 9, 13].forEach(y => p.rect(x, y, 2, 1, EM)); p.rect(x + 2, 3 + i * 2, 3, 1, EM); }); };   // bamboo
  TP['H'] = p => { base(p, AM); [0, 5, 10, 15].forEach(x => p.rect(x, 0, 1, 16, WN)); p.rect(0, 0, 16, 4, EM); p.rect(0, 4, 16, 1, IN); [2, 7, 12].forEach(x => p.rect(x, 1, 2, 2, MT)); };   // the shelter: bamboo under palm thatch
  TP['D'] = p => { /* the sea under it is painted by the style sheet */ [[3, 9, 5], [6, 10, 5], [9, 10, 5], [12, 9, 5]].forEach(([x, y, h]) => p.rect(x, y, 1, h, WN)); p.rect(4, 12, 2, 1, WN); p.rect(10, 12, 2, 1, WN); p.disc(8, 6, 6, IN); p.disc(8, 6, 5, EM); p.disc(6, 5, 2, TL); p.px(10, 4, MT); p.px(11, 7, TL); p.px(5, 8, MT); };   // mangrove (dogo, tiri): arching roots standing in the shallows
  TP['A'] = p => { grass(p); p.rect(7, 7, 2, 9, IN); p.rect(8, 8, 1, 8, WN);                                                                              // tree fern (balabala): a slim dark trunk under an umbrella of fronds
    [[1, 5, 6, 1], [9, 5, 6, 1], [2, 3, 5, 1], [9, 3, 5, 1], [4, 1, 3, 1], [9, 1, 3, 1], [0, 7, 3, 1], [13, 7, 3, 1], [7, 2, 2, 5]].forEach(([x, y, w, h]) => p.rect(x, y, w, h, EM));
    [[1, 6], [14, 6], [2, 4], [13, 4], [4, 2], [11, 2], [0, 8], [15, 8]].forEach(([x, y]) => p.px(x, y, IN)); p.px(5, 5, MT); p.px(10, 3, MT); p.px(8, 3, MT); };
  TP['fern'] = p => { [[8, 5, 12], [5, 7, 13], [11, 7, 13], [3, 10, 14], [13, 10, 14]].forEach(([x, y, to]) => p.rect(x, y, 1, to - y, IN));
      [[8, 6, 12], [5, 8, 13], [11, 8, 13], [3, 11, 14], [13, 11, 14]].forEach(([x, y, to]) => { p.rect(x - 1, y, 1, to - y - 1, EM); p.rect(x + 1, y, 1, to - y - 1, EM); });
      p.rect(6, 12, 5, 2, IN); p.rect(7, 12, 3, 1, MT); p.px(8, 5, MT); p.px(5, 7, MT); p.px(11, 7, MT); };
  G.SURVIVOR_BEFORE = TP;
})();
