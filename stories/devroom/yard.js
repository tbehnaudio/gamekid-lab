/* yard.js - STORY (Dev Room). The yard behind the clubhouse door: a showing-off place for the world templates
   (furniture, buildings, nature) in src/template_props.js. Nothing here is a game; it is where you look at templates.
   To try a new look: change a number in a design below, or in the template, and walk out the door. */
(function () {
  'use strict';
  const G = window.G;
  G.YARD_POND = { x: 2, y: 12, w: 5, h: 3 };          // the practice pond: its bottom-left (feet) tile, and its size in tiles. Fishing asks the same numbers where the water is.
  const { MT, EM, PE, AM, IN } = G.C;

  /* ground */
  G.addTiles({
    g: p => { p.rect(0, 0, 16, 16, MT); [[2, 3], [9, 2], [13, 7], [5, 10], [11, 13], [1, 14]].forEach(([x, y]) => { p.px(x, y, EM); p.px(x + 1, y - 1, EM); }); },
    q: p => { p.rect(0, 0, 16, 16, PE); [[3, 4], [10, 2], [6, 11], [13, 9], [1, 13]].forEach(([x, y]) => p.rect(x, y, 2, 1, AM)); },
    h: p => { p.rect(0, 0, 16, 16, EM); p.rect(0, 14, 16, 2, IN); [[2, 3], [8, 2], [12, 6], [4, 8], [10, 11], [1, 12]].forEach(([x, y]) => { p.px(x, y, MT); p.px(x + 1, y, MT); }); p.rect(0, 0, 16, 1, IN); }
  });
  G.SOLID.add('h'); G.SOLID.delete('O');                                 // the clubhouse door is now a real door

  /* designs: a template, plus this one's own values */
  Object.assign(G.STYLES, {
    home:   { id: 'home',   template: 'building', w: 4, h: 3, wall: 8, roof: 9, door: 1 },
    shop:   { id: 'shop',   template: 'building', w: 3, h: 2, wall: 7, roof: 12, trim: 10, door: 2 },
    table1: { id: 'table1', template: 'furniture', kind: 'table' },
    chairA: { id: 'chairA', template: 'furniture', kind: 'chair', cloth: 9 },
    chairB: { id: 'chairB', template: 'furniture', kind: 'chair', cloth: 11 },
    bed1:   { id: 'bed1',   template: 'furniture', kind: 'bed', cloth: 12 },
    shelf1: { id: 'shelf1', template: 'furniture', kind: 'shelf' },
    oak1:   { id: 'oak1',   template: 'plant', kind: 'tree', variant: 0 },
    oak2:   { id: 'oak2',   template: 'plant', kind: 'tree', variant: 3 },
    bush1:  { id: 'bush1',  template: 'plant', kind: 'bush', variant: 0 },
    bush2:  { id: 'bush2',  template: 'plant', kind: 'bush', variant: 2 },
    rock1:  { id: 'rock1',  template: 'plant', kind: 'rock', variant: 1 },
    flow1:  { id: 'flow1',  template: 'plant', kind: 'flowers', variant: 0 },
    flow2:  { id: 'flow2',  template: 'plant', kind: 'flowers', variant: 2, bloom: 13 },
    pond1:  { id: 'pond1',  template: 'plant', kind: 'pond', w: G.YARD_POND.w, h: G.YARD_POND.h }
  });

  const W = 22, H = 14;
  const baseMaps = G.buildMaps;
  G.buildMaps = function () {
    const maps = baseMaps();
    const m = Array.from({ length: H }, () => Array(W).fill('g'));
    for (let x = 0; x < W; x++) { m[0][x] = 'h'; m[H - 1][x] = 'h'; }
    for (let y = 0; y < H; y++) { m[y][0] = 'h'; m[y][W - 1] = 'h'; }
    for (let y = 6; y < H; y++) m[y][10] = 'q';                           // the path from the door
    m[H - 1][10] = 'q';
    maps.yard = { id: 'yard', w: W, h: H, t: m, name: 'THE YARD', music: 'club' };
    return maps;
  };
  G.WARPS.club.push({ x: 10, y: 13, to: 'yard', tx: 10, ty: 12, dir: 'up', sfx: 'door' });
  G.WARPS.yard = [{ x: 10, y: 13, to: 'club', tx: 10, ty: 12, dir: 'up', sfx: 'door' }];

  /* what stands where. x, y is the feet tile: the bottom-left tile of what the thing covers. */
  const put = (id, style, x, y) => G.NPC_DEFS.push({ id, map: 'yard', x, y, dir: 'down', style });
  put('home', 'home', 3, 5);         put('shop', 'shop', 14, 5);
  put('table', 'table1', 16, 9);     put('chairA', 'chairA', 16, 10);     put('chairB', 'chairB', 17, 10);
  put('bed', 'bed1', 19, 3);         put('shelf', 'shelf1', 19, 8);
  put('oak1', 'oak1', 7, 3);         put('oak2', 'oak2', 1, 12);          put('oak3', 'oak2', 20, 12);
  put('bush1', 'bush1', 8, 7);       put('bush2', 'bush2', 12, 7);        put('rock1', 'rock1', 6, 9);
  put('flow1', 'flow1', 8, 9);       put('flow2', 'flow2', 12, 10);       put('flow3', 'flow1', 2, 8);
  put('pond', 'pond1', G.YARD_POND.x, G.YARD_POND.y);        // the pond: five tiles wide, three tall (feet tile is the bottom-left one)
})();
