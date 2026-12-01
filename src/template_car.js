/* template_car.js - a TEST template for stage 5 (sizes and footprints). No story loads it. It exists to prove that a
   picture that is not 16x16 can be placed, drawn and block the map. A story that wants cars copies the idea:
   define the template, then make designs with  template: 'car'.
   This car is 32 wide and 24 tall, stands on two tiles (it blocks both), and its body rises 8 dots above its feet row. */
(function () {
  'use strict';
  const G = window.G;
  G.defineTemplate('car', {
    id: 'car', version: 1, size: [32, 24],
    foot: { origin: [0, 8], blocks: [[0, 0], [1, 0]] },        // the left tile is the feet tile; it and the tile to its right are blocked
    dirs: ['down', 'up', 'left', 'right'], frames: 1,
    poses: { walk: [0] },
    parts: { bodyH: 10, wheelR: 3 },
    draw(p, dir, f, o) {
      const P = G.TEMPLATES.car.parts, IN = G.C.IN, body = o.body == null ? 4 : o.body, glass = o.glass == null ? 0 : o.glass;
      p.rect(1, 24 - P.bodyH - 3, 30, P.bodyH, IN); p.rect(2, 24 - P.bodyH - 2, 28, P.bodyH - 2, body);           // the body
      p.rect(7, 24 - P.bodyH - 8, 16, 6, IN); p.rect(8, 24 - P.bodyH - 7, 14, 5, glass);                            // the cabin
      [6, 24].forEach(x => { p.rect(x, 24 - P.wheelR * 2 - 1, P.wheelR * 2 + 1, P.wheelR * 2 + 1, IN); });         // wheels
    }
  });
})();
