/* story_art.js - STORY (Dev Room). Clubhouse tiles and the looks people can wear. All drawn in code. */
(function () {
  'use strict';
  const G = window.G;
  const { CR, LV, PW, IN, RO, SK, MT, BT, PE, RB, AM, EM, SA, AY, TL, WN } = G.C;
  const TP = {};
  const base = (p, c) => p.rect(0, 0, 16, 16, c);
  const floor = p => { if (G.bare) return; base(p, PE); [0, 8].forEach(y => p.rect(0, y, 16, 1, AM)); [4, 12].forEach(x => p.rect(x, 0, 1, 8, AM)); [0, 8].forEach(x => p.rect(x, 8, 1, 8, AM)); };
  const wall = p => { base(p, WN); [3, 7, 11].forEach(y => p.rect(0, y, 16, 1, IN)); p.rect(0, 15, 16, 1, IN); p.rect(2, 1, 3, 1, AM); p.rect(9, 5, 3, 1, AM); p.rect(5, 9, 3, 1, AM); };
  TP.f = floor;
  TP['#'] = wall;
  TP.r = p => { base(p, RB); p.rect(0, 0, 16, 1, AM); p.rect(0, 15, 16, 1, AM); p.rect(0, 0, 1, 16, AM); p.rect(15, 0, 1, 16, AM); [[4, 4], [11, 4], [4, 11], [11, 11], [8, 8]].forEach(([x, y]) => p.rect(x, y, 2, 2, CR)); };
  TP.V = p => { wall(p); p.rect(3, 2, 10, 10, IN); p.rect(4, 3, 8, 8, SK); p.rect(8, 3, 1, 8, IN); p.rect(4, 7, 8, 1, IN); p.rect(5, 4, 2, 1, CR); };
  TP.K = p => { wall(p); p.rect(1, 1, 14, 14, IN); [2, 8].forEach(y => { p.rect(2, y, 12, 5, WN); [[2, RB], [4, SA], [6, EM], [8, AM], [10, AY], [12, TL]].forEach(([x, c], i) => p.rect(x, y + (i % 2), 2, 5 - (i % 2), c)); }); };
  TP.E = p => { floor(p); p.rect(3, 13, 2, 3, WN); p.rect(11, 13, 2, 3, WN); p.rect(2, 1, 12, 11, IN); p.rect(3, 2, 10, 9, CR); p.rect(4, 3, 3, 3, RB); p.rect(8, 4, 3, 2, SA); p.rect(5, 7, 5, 2, EM); p.px(11, 8, AM); p.rect(2, 12, 12, 1, WN); };   // the sprite easel
  TP.P = p => { floor(p); p.rect(0, 2, 16, 8, IN); p.rect(0, 10, 16, 2, WN); p.rect(1, 3, 14, 6, CR); [3, 6, 9, 12].forEach(x => p.rect(x, 3, 1, 6, IN)); [2, 5, 10, 13].forEach(x => p.rect(x, 3, 2, 3, IN)); p.rect(1, 12, 2, 4, WN); p.rect(13, 12, 2, 4, WN); };   // the piano
  TP.N = p => { wall(p); p.rect(1, 2, 14, 11, IN); p.rect(2, 3, 12, 9, BT); p.rect(3, 4, 4, 3, CR); p.rect(8, 4, 5, 2, LV); p.rect(4, 8, 6, 3, PW); p.px(5, 5, RB); p.px(10, 5, IN); p.px(12, 9, IN); };   // the notice board
  TP.D = p => { floor(p); p.rect(0, 5, 16, 6, IN); p.rect(0, 6, 16, 4, WN); p.rect(1, 11, 2, 5, WN); p.rect(13, 11, 2, 5, WN); p.rect(2, 4, 6, 4, LV); p.rect(2, 4, 6, 1, IN); p.rect(10, 3, 1, 6, CR); p.px(11, 3, CR); p.px(12, 4, CR); };   // the log desk
  TP.S = p => { floor(p); p.rect(0, 2, 16, 12, IN); p.rect(1, 3, 14, 6, RB); p.rect(1, 9, 14, 4, CR); p.rect(0, 3, 2, 10, RB); p.rect(14, 3, 2, 10, RB); p.rect(7, 3, 1, 6, IN); };    // sofa
  TP.M = p => { wall(p); p.rect(3, 0, 10, 15, IN); p.rect(4, 1, 8, 13, AM); p.rect(5, 2, 6, 11, IN); p.rect(6, 3, 4, 9, SK); p.rect(6, 3, 1, 3, CR); p.px(7, 7, CR); };    // the mirror: change how you look
  TP.Y = p => { floor(p); p.rect(5, 10, 6, 6, IN); p.rect(6, 11, 4, 5, AM); p.disc(8, 6, 5, EM); p.disc(6, 5, 3, TL); p.disc(10, 7, 3, MT); };    // plant
  TP.T = p => { floor(p); p.rect(1, 4, 14, 9, WN); p.rect(2, 5, 12, 7, SA); [[4, 7], [8, 7], [12, 7], [4, 10], [8, 10], [12, 10]].forEach(([x, y], i) => p.rect(x - 1, y - 1, 3, 3, i % 3 === 0 ? RB : i % 3 === 1 ? BT : IN)); p.rect(2, 13, 2, 3, IN); p.rect(12, 13, 2, 3, IN); };   // the Connect Four table
  TP.W = p => { floor(p); p.rect(0, 6, 16, 8, IN); p.rect(1, 7, 14, 6, WN); p.rect(1, 13, 2, 3, WN); p.rect(13, 13, 2, 3, WN); p.rect(3, 3, 10, 6, IN); p.rect(4, 4, 4, 4, CR); p.rect(8, 4, 4, 4, BT); p.rect(7, 4, 2, 4, IN); p.rect(5, 5, 2, 1, IN); p.rect(9, 5, 2, 1, IN); p.rect(10, 9, 3, 1, RB); };    // the story desk: an open book
  TP.O = p => { wall(p); p.rect(3, 0, 10, 16, IN); p.rect(4, 1, 8, 15, WN); p.rect(7, 1, 2, 15, IN); p.px(10, 9, AM); };    // the door out (does nothing yet)
  TP.Z = p => { floor(p); p.rect(0, 4, 16, 9, IN); p.rect(1, 5, 15, 7, CR); p.disc(9, 8, 3, PE); p.disc(8, 8, 2, MT); p.rect(3, 6, 3, 1, LV); p.rect(1, 13, 2, 3, WN); };    // the map table, left half: a big map on a table
  TP.z = p => { floor(p); p.rect(0, 4, 16, 9, IN); p.rect(0, 5, 15, 7, CR); p.rect(3, 7, 4, 3, SA); p.px(11, 8, RB); p.px(10, 7, RB); p.px(12, 9, RB); p.px(10, 9, RB); p.px(12, 7, RB); p.rect(13, 13, 2, 3, WN); };    // right half
  G.addTiles(TP);
  /* furniture objects: the clubhouse furniture drawn from the tile art above, but standing on the map as objects (so the Map Table can place,
     move, turn and add them like any other thing, and each carries its own action). The floor is left out so they sit on any ground.
     tiles: one character per 16x16 square, left to right ('Zz' is the two-wide map table). */
  G.defineTemplate('tilepic', {
    id: 'tilepic', version: 1,
    size: o => [16 * String(o.tiles || 'f').length, 16],
    foot: o => ({ origin: [0, 0], blocks: String(o.tiles || 'f').split('').map((c, i) => [i, 0]) }),
    dirs: ['down', 'up', 'left', 'right'], frames: 1, poses: { walk: [0] }, kinds: [], parts: {}, labels: {},
    draw(p, dir, f, o) {
      G.bare = true;
      try { String(o.tiles || 'f').split('').forEach((ch, i) => { const g = G.canvasToGrid(G.rawTile(ch)); g.forEach((r, y) => r.forEach((c, x) => { if (c >= 0) p.px(i * 16 + x, y, c); })); }); }
      finally { G.bare = false; }
    }
  });

  /* ================= LOOKS: what a person wears. Everybody has one; the Look Maker changes it ================= */
  const hex = i => G.PAL[i];
  G.LOOK_COLORS = [['ROSE', RO], ['SKY', SK], ['MINT', MT], ['BUTTER', BT], ['PEACH', PE], ['RUBY', RB], ['AMBER', AM], ['EMERALD', EM],
    ['SAPPHIRE', SA], ['AMETHYST', AY], ['TEAL', TL], ['WALNUT', WN], ['INK', IN], ['CREAM', CR], ['LAVENDER', LV], ['PERIWINKLE', PW]];
  G.LOOK_HAIRSTYLES = ['short', 'long', 'bun'];
  G.LOOK_HATS = [null, 'crown', 'cone', 'party'];
  G.DEFAULT_LOOKS = {
    TYLER:  { hair: WN, hairStyle: 'short', cloth: SA, trim: AM, beard: false, skirt: false, hat: null },
    TOM:    { hair: IN, hairStyle: 'short', cloth: EM, trim: BT, beard: true,  skirt: false, hat: null },
    CLAUDE: { hair: AM, hairStyle: 'bun',   cloth: RO, trim: RB, beard: false, skirt: true,  hat: { kind: 'crown', color: BT } }
  };
  G.lookFor = function (name) {
    if (G.DEFAULT_LOOKS[name]) return G.DEFAULT_LOOKS[name];
    let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const c = G.LOOK_COLORS;
    return { hair: c[h % 16][1], hairStyle: G.LOOK_HAIRSTYLES[h % 3], cloth: c[(h >> 4) % 16][1], trim: c[(h >> 8) % 16][1], beard: false, skirt: false, hat: null };
  };
  /* turn a plain look (numbers and words, safe to send over the net) into a style the painter understands */
  G.styleFromLook = function (look) {
    const l = look || {}, hat = l.hat && l.hat.kind ? { kind: l.hat.kind, color: l.hat.color == null ? BT : l.hat.color } : null;
    const s = { hair: l.hair, hairStyle: l.hairStyle, cloth: l.cloth, trim: l.trim, beard: !!l.beard, skirt: !!l.skirt, hat };
    s.id = 'dev|' + [l.hair, l.hairStyle, l.cloth, l.trim, +!!l.beard, +!!l.skirt, hat ? hat.kind + hat.color : '-'].join(',');
    return s;
  };
  G.STYLES = { me: G.styleFromLook(G.DEFAULT_LOOKS.TYLER) };
})();
