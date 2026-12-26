/* THE HOST'S PAGE, PAINTED (the three drawers, 2026-12-09: numbers in catalog.js, rules in crew.js, pictures here).
   crew.js keeps what is so and moves time on. Everything here only paints it on the map's canvas. A painter reads what the rules
   keep through H (window.SURVIVOR_HOST, which crew.js fills: each name there is read-only from here), and changes none of it.
   To change how the host's map looks, change it here. */
(function () {
  'use strict';
  const H = window.SURVIVOR_HOST;
  function drawIsles(X, Y) {                                     // close in: the island's name, small, at the top of what he sees of it
    H.ctx.save(); H.ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';
    H.AISLE.forEach(i => { const b = H.isleBox(i); if (b[0] > b[2]) return; const w = H.ctx.measureText(i).width + 12, xa = X(b[0] * H.T), xb = X(b[2] * H.T), ya = Y(b[1] * H.T), yb = Y(b[3] * H.T); if (xb < 0 || xa > H.W || yb < 0 || ya > H.H) return; const x = Math.max(w / 2 + 110, Math.min(H.W - w / 2 - 110, (xa + xb) / 2)), y = Math.max(16, Math.min(H.H - 20, ya - 14));
      H.ctx.globalAlpha = H.isleOnly && H.isleOnly !== i ? 0.45 : 1; H.ctx.fillStyle = H.isleCol(i); H.ctx.beginPath(); H.ctx.roundRect ? H.ctx.roundRect(x - w / 2, y - 9, w, 18, 9) : H.ctx.rect(x - w / 2, y - 9, w, 18); H.ctx.fill(); H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 1; H.ctx.stroke(); H.ctx.fillStyle = '#fff'; H.ctx.fillText(i, x, y + 0.5); });
    H.ctx.restore();
  }
  function drawRisk(X, Y) {                                       // every group on every trip under way: a marker, then its boat, and a flag where it is going
    if (H.pts.size) return;
    const font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    H.ctx.save(); H.ctx.font = font; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';
    const all = []; H.trips.forEach(g => { if (!g.snap && H.travelling(g)) g.groups.forEach(q => all.push([g, q])); });
    all.forEach(([g, q], gi) => {
      const f = Math.min(1, g.t / H.RIDE), off = (gi - (all.length - 1) / 2) * 30;     // groups side by side, so boats going the same way do not hide each other
      const dx = X((q.end[0] + 0.5) * H.T), dy = Y((q.end[1] + 0.5) * H.T);
      H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 2; H.ctx.beginPath(); H.ctx.moveTo(dx, dy); H.ctx.lineTo(dx, dy - 16); H.ctx.stroke(); H.ctx.fillStyle = q.color; H.ctx.beginPath(); H.ctx.moveTo(dx, dy - 16); H.ctx.lineTo(dx + 10, dy - 12); H.ctx.lineTo(dx, dy - 8); H.ctx.closePath(); H.ctx.fill();
      let at, boat = false, waiting = false;
      if (g.phase === 'board' && q.dock && q.list.some(o => !o.p.real && o.p.away)) { at = [q.dock.x, q.dock.y]; waiting = true; }   // getting in: the boat at the water's edge
      else if (g.phase === 'boat' && q.route) { at = H.along(q.route, f); boat = true;
        H.ctx.setLineDash([3, 4]); H.ctx.strokeStyle = 'rgba(255,255,255,.55)'; H.ctx.lineWidth = 1.5; H.ctx.beginPath(); const rest = q.route.filter((p2, k) => k / (q.route.length - 1) >= f); H.ctx.moveTo(X(at[0] * H.T), Y(at[1] * H.T)); rest.forEach(p2 => H.ctx.lineTo(X(p2[0] * H.T), Y(p2[1] * H.T))); H.ctx.stroke(); H.ctx.setLineDash([]);
      } else { const ps = q.list.map(o => o.p).filter(p => !p.away); if (!ps.length) return; at = [ps.reduce((a, p) => a + p.x, 0) / ps.length + 0.5, ps.reduce((a, p) => a + p.y, 0) / ps.length + 0.5]; }
      let x = X(at[0] * H.T) + off, y = Y(at[1] * H.T), r = boat ? 13 : 11;
      /* PIECES ON THE BOARD (Tom, 2026-12-03: "the map is zoomed all the way out, but the boats are full size ... it would be better
         to just have it be like the board game risk movement"; "only the players need to be the ones who see their own boat"). Far
         out, a group is one piece in its tribe's colour: a boat on it while they are in the boat, how many they are while on foot. */
      H.ctx.fillStyle = q.col == null ? q.color : H.pinCol(q.col); H.ctx.beginPath(); H.ctx.arc(x, y, r, 0, 6.3); H.ctx.fill(); H.ctx.lineWidth = 2.5; H.ctx.strokeStyle = '#000'; H.ctx.stroke();
      if (boat || waiting) { H.ctx.fillStyle = '#fff'; H.ctx.beginPath(); H.ctx.moveTo(x - 7, y + 1); H.ctx.lineTo(x + 7, y + 1); H.ctx.lineTo(x + 4, y + 5); H.ctx.lineTo(x - 4, y + 5); H.ctx.closePath(); H.ctx.fill(); H.ctx.fillRect(x - 0.5, y - 7, 1.5, 7); H.ctx.beginPath(); H.ctx.moveTo(x + 1, y - 7); H.ctx.lineTo(x + 6, y - 1); H.ctx.lineTo(x + 1, y - 1); H.ctx.closePath(); H.ctx.fill(); }
      else { H.ctx.fillStyle = '#fff'; H.ctx.fillText(String(q.list.length), x, y + 0.5); }
      const label = q.name || g.who, w = H.ctx.measureText(label).width + 10; H.ctx.fillStyle = 'rgba(28,28,30,.85)'; H.ctx.beginPath(); H.ctx.roundRect ? H.ctx.roundRect(x - w / 2, y + r + 3, w, 15, 7) : H.ctx.rect(x - w / 2, y + r + 3, w, 15); H.ctx.fill(); H.ctx.fillStyle = '#fff'; H.ctx.fillText(label, x, y + r + 10.5);
    });
    H.ctx.restore();
  }
  function drawLongboat(at, ps, seats, col, dir, moving, offX) {
    if (!H.G.longboatPic || (H.farOut && !H.riskOn())) return null;       // far out the boats are not drawn (Tom, 2026-12-03: "when you zoom out when the boats are there ... they're so big. They should probably just not render"); a boat under way is its piece instead (drawBoats)
    const pic = H.G.longboatPic(ps.map(H.styleIn), seats, dir, col), k = Math.max(H.T * H.view.s, 18) / 16,   // the people in it the size of people on the map
      w = pic.width * k, h = pic.height * k;
    const x = H.view.x + (at[0] + 0.5) * H.T * H.view.s + (offX || 0), y = H.view.y + (at[1] + 0.5) * H.T * H.view.s + (((H.tick >> 4) & 1) ? Math.round(k * 0.5) : 0);
    const tall = dir === 'up' || dir === 'down', top = tall ? y - h / 2 : y - h * 0.7, d = Math.max(1, Math.round(k / 2));
    if (moving) { H.ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 1; i <= 5; i++) { const j = (i + (H.tick >> 3)) & 1;   // the wake, out behind the motor
      if (!tall) { const bx = dir === 'right' ? x - w / 2 - i * 5 * k / 2 : x + w / 2 + i * 5 * k / 2 - 4 * k / 2; H.ctx.fillRect(Math.round(bx), Math.round(y + h * 0.3 + j * k), Math.max(2, Math.round(3 * k / 2)), d); }
      else { const by = dir === 'up' ? top + h + i * 5 * k / 2 : top - i * 5 * k / 2; H.ctx.fillRect(Math.round(x - w * 0.3 - j * k - i * k / 2), Math.round(by), d, Math.max(2, Math.round(3 * k / 2))); H.ctx.fillRect(Math.round(x + w * 0.3 + j * k + i * k / 2), Math.round(by), d, Math.max(2, Math.round(3 * k / 2))); } } }
    H.ctx.imageSmoothingEnabled = false; H.ctx.drawImage(pic, Math.round(x - w / 2), Math.round(top), Math.round(w), Math.round(h));
    return [x, top + h];
  }
  function drawBoats(X, Y) {                                    // every boat out now: waiting at the shore, crossing, or emptying at the landing
    H.trips.forEach(g => { if (g.snap) return; g.groups.forEach(q => {
      const ps = q.list.map(o => o.p).filter(p => !p.real);
      if ((g.phase === 'called' || g.phase === 'board') && q.dock) { q.dir = q.dir || (q.muster ? H.dir4(q.muster.x - q.dock.x, q.muster.y - q.dock.y) : 'right'); /* waiting at the shore, bow to the sand; it turns round as it sets off */ drawLongboat([q.dock.x, q.dock.y], ps.filter(p => p.away), q.list.length, q.col, q.dir, false); }
      else if (g.phase === 'boat' && q.route && H.farOut) { const at = H.along(q.route, Math.min(1, g.t / H.RIDE)), x = H.view.x + (at[0] + 0.5) * H.T * H.view.s, y = H.view.y + (at[1] + 0.5) * H.T * H.view.s;   /* far out, a boat under way is its piece, as on the board */
        H.ctx.fillStyle = q.col == null ? q.color : H.pinCol(q.col); H.ctx.beginPath(); H.ctx.arc(x, y, 9, 0, 6.3); H.ctx.fill(); H.ctx.lineWidth = 2; H.ctx.strokeStyle = '#000'; H.ctx.stroke();
        H.ctx.fillStyle = '#fff'; H.ctx.beginPath(); H.ctx.moveTo(x - 5, y + 1); H.ctx.lineTo(x + 5, y + 1); H.ctx.lineTo(x + 3, y + 4); H.ctx.lineTo(x - 3, y + 4); H.ctx.closePath(); H.ctx.fill(); H.ctx.fillRect(x - 0.5, y - 5, 1.5, 5); }
      else if (g.phase === 'boat' && q.route) { const f = Math.min(1, g.t / H.RIDE); q.dir = H.heading(q.route, f, q.dir); drawLongboat(H.along(q.route, f), q.list.map(o => o.p), q.list.length, q.col, q.dir || 'right', true); }
    }); });
    H.docks.forEach(d => drawLongboat(d.at, d.list.filter(p => p.away && p.outAt), d.seats, d.col, d.dir, false));
    if (H.opening && H.opening.phase !== 'film1') H.opening.boats.forEach(b => { if (b.at) drawLongboat(b.at, b.list.filter(p => p.away), b.list.length, b.col, b.dir, H.opening.phase === 'sail'); });
    Object.keys(H.moored).forEach(k => { const m = H.moored[k], n = H.people.filter(p => p.cast && p.cast.tribe === +k).length; drawLongboat([m.x, m.y], [], Math.max(1, n), m.col, m.dir, false); });
  }
  /* THE HOST'S MAP, PAINTED (the three drawers, 2026-12-09). draw() above is the rules' beat of the page: time moves on, people walk, the
     camera follows. This only paints what is so. It changes nothing: it hands back what it painted over people, for the tests. */
  const ropeWork = {};
  function paintMap(risk) {
    const s = H.view.s, X = wx => Math.round(H.view.x + wx * s), Y = wy => Math.round(H.view.y + wy * s);
    H.ctx.setTransform(H.dpr, 0, 0, H.dpr, 0, 0); H.ctx.imageSmoothingEnabled = false;
    H.ctx.fillStyle = H.mode === 'island' ? '#2866a8' : '#1d5c57'; H.ctx.fillRect(0, 0, H.W, H.H);
    drawIsland(s, X, Y);
    if (risk) { drawRisk(X, Y); return; }   // the board view while people travel: only them
    /* EVERYTHING PLACED SHOWS AT EVERY ZOOM (Tom, 2026-12-06: "In the host view on the map, all items need to be visible, even when zoomed
       out all the way with their icons"). A thing is never drawn smaller than SEE dots across: zoomed out past that, it keeps
       that size, centred on its tile, so it can still be found and tapped. */
    const SEE = 14, wide = Math.ceil(H.T * s);
    const tile = (pic, map, x, y, a, keep) => { const q = H.wpx(map, x, y), z = keep ? Math.max(wide, SEE) : wide, o = (z - wide) / 2; if (a != null) H.ctx.globalAlpha = a; H.ctx.drawImage(pic, X(q[0]) - o, Y(q[1]) - o, z, z); H.ctx.globalAlpha = 1; };
    const ring = (map, x, y, color) => { const q = H.wpx(map, x, y); H.ctx.strokeStyle = color; H.ctx.lineWidth = 2.5; H.ctx.strokeRect(X(q[0]) - 2, Y(q[1]) - 2, Math.ceil(H.T * s) + 4, Math.ceil(H.T * s) + 4); };
    /* A CUT BAMBOO STAND SHOWS IT HERE TOO (Tom, 2026-12-07, the views must match; 2026-12-08: "Those fixes sound good in the next
       build"). The game draws a stand short of canes with fewer canes, then stumps (data.js, drawStands and drawBambooTops); this
       map drew every stand whole. The same drawing, from the same count. */
    if (H.mode === 'island' && !H.farOut && H.G.survivorBambooArt && H.G.tiles && H.G.tiles.g) { const now = Date.now(), bm = H.crew.bamboo || {};
      Object.keys(bm).forEach(k => { if (!(bm[k] && bm[k][0] > 0)) return; const left = H.canesAt(k, now).left, n = Math.ceil(left * 3 / (((H.G && H.G.SURVIVOR_BAMBOO) || { each: 3 }).each)); if (n >= 3) return;
        const c = k.split(',').map(Number); if (H.tileOf('world', c[0], c[1]) !== 'm') return;
        tile(H.G.tiles.g, 'world', c[0], c[1]); tile(cutStand(n), 'world', c[0], c[1]);
        const up = H.tileOf('world', c[0], c[1] - 1); if (up && H.G.tiles[up]) tile(H.G.tiles[up], 'world', c[0], c[1] - 1); if (n && H.G.survivorBambooTopPic) tile(H.G.survivorBambooTopPic(n), 'world', c[0], c[1] - 1); }); }
    /* sleeping mats */
    if (H.layers.mats) H.matsList().forEach(m => tile(bigPic('mat'), m.map, m.x, m.y, null, true));
    /* what the crew has placed */
    H.crew.things.forEach(c => { if (c.kind !== 'spot' && H.inMode(c.map)) tile(bigPic((c.kind === 'rack' || H.isCamp(c.kind) || H.isBox(c.kind) || H.isBuilt(c.kind) || c.kind === 'siteend') && H.G.ISLAND.lays ? H.G.ISLAND.lays(c) : c.kind), c.map, c.x, c.y, null, true); });
    /* a backpack the player has set down */
    const you = H.person('YOU');
    if (you && you.seen && you.packAt && H.inMode(you.packAt.map) && (you.packAt.map === 'world' || H.maps[you.packAt.map])) { const q = H.wpx(you.packAt.map, you.packAt.x, you.packAt.y); H.ctx.drawImage(H.G.itemIcon('pack'), X(q[0] + 4), Y(q[1] + 5), Math.ceil(8 * s), Math.ceil(8 * s)); }
    /* what players have left lying about (a coconut that fell, a grub, a thing set down): the host sees it and can take it away */
    if (H.hostPuff) { const q = H.wpx('world', H.hostPuff.x, H.hostPuff.y), k = H.hostPuff.t / 90; for (let i = 0; i < 5; i++) { H.ctx.globalAlpha = Math.max(0, 0.75 - k) * (1 - i * 0.12); H.ctx.fillStyle = i % 2 ? '#c2c3c7' : '#fff1e8'; H.ctx.beginPath(); H.ctx.arc(X(q[0] + 8 + Math.sin(H.hostPuff.t / 9 + i * 2) * (3 + i)), Y(q[1] - 2 - k * 26 - i * 4), Math.max(2, (3 + i * 1.2 + k * 5) * s), 0, 6.3); H.ctx.fill(); } H.ctx.globalAlpha = 1; }   // the snuff's smoke
    H.groundList().forEach(g => { const q = H.wpx('world', g.x, g.y), ic = H.G.itemIcon(g.item), z = Math.max(11, Math.ceil(8 * s)), o = (z - Math.ceil(8 * s)) / 2; if (ic) H.ctx.drawImage(ic, X(q[0] + 4) - o, Y(q[1] + 5) - o, z, z); });   // never smaller than 11 dots: found at any zoom
    /* THE HOST SEES EVERYTHING (Tom, 2026-12-10, 11:31: "The host map basically just sees the entire map as it is, and the player map is the one
       that has the restricted view"). Plain markers (C): each shoal by a camp, a ring with the fish left in it; each fish trap, the fish waiting in it. */
    if (H.G.survivorShoals && H.G.ISLAND_SET && H.G.islandBeach && H.G.survivorWater) { const seen = {}, now = Date.now(); H.ctx.font = 'bold ' + Math.max(9, Math.round(7 * s)) + 'px system-ui'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';
      (H.G.ISLAND_SET.boat || []).filter(q => /CAMP/.test(q.name)).forEach(q => { const b = H.G.islandBeach(q.name), w = b && H.G.survivorWater(b.x, b.y); if (!w || seen[w]) return; seen[w] = 1;
        H.G.survivorShoals(w, now).forEach(sh => { const c = H.wpx('world', sh.x, sh.y), cx = X(c[0] + 8), cy = Y(c[1] + 8), r = Math.max(7, 6 * s);
          H.ctx.globalAlpha = sh.left > 0 ? 0.9 : 0.4; H.ctx.fillStyle = '#0a5fa8'; H.ctx.beginPath(); H.ctx.arc(cx, cy, r, 0, 6.3); H.ctx.fill(); H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 1.5; H.ctx.stroke();
          /* THREE WAVES, NOT A NUMBER (Tom, 2026-12-11: "How come the shoals in the host view have little number sixes on them?" ... "a little
             three wave icon"); the ring never shrinks past its least size; what is left is on its card (a tap) */
          H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = Math.max(1.2, r * 0.17); H.ctx.lineCap = 'round'; for (let k = -1; k <= 1; k++) { const y0 = cy + k * r * 0.36, a = r * 0.56, h = r * 0.13; H.ctx.beginPath(); H.ctx.moveTo(cx - a, y0); H.ctx.quadraticCurveTo(cx - a / 2, y0 - h * 2, cx, y0); H.ctx.quadraticCurveTo(cx + a / 2, y0 + h * 2, cx + a, y0); H.ctx.stroke(); }
          H.ctx.globalAlpha = 1; }); }); }
    if (H.G.survivorTrapFish) (H.crew.things || []).filter(c => c.kind === 'trap' && c.map === 'world' && c.t).forEach(c => { const n = H.G.survivorTrapFish(c), q = H.wpx('world', c.x, c.y), cx = X(q[0] + 14), cy = Y(q[1] + 2), r = Math.max(6, 5 * s);
      H.ctx.fillStyle = n ? '#e8590c' : 'rgba(28,28,30,.7)'; H.ctx.beginPath(); H.ctx.arc(cx, cy, r, 0, 6.3); H.ctx.fill(); H.ctx.fillStyle = '#fff'; H.ctx.font = 'bold ' + Math.max(9, Math.round(6 * s)) + 'px system-ui'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle'; H.ctx.fillText(String(n), cx, cy + 0.5); });
    if (H.layers.mats) H.packsList().forEach(m => tile(bigPic('pack'), m.map, m.x, m.y));
    if (H.sel && H.sel.ground) ring('world', H.sel.ground[0], H.sel.ground[1], '#0a66d8');
    /* THE TILE HUNT'S NUMBERS (the host sees everything): each tile's number on it, on the ground or in the board; a face-up one is lit; the
       one in his hand is ringed */
    { const pl = H.crew.play && H.crew.play.game === 'tiles' ? H.crew.play : null, tp = H.tilePick;
      if (pl) { const lab = (x, y, n, up) => { const q = H.wpx('world', x, y), cx = X(q[0] + 8), cy = Y(q[1] + 1), r = Math.max(6, 4.5 * s); H.ctx.fillStyle = up ? '#f5c518' : 'rgba(28,28,30,.78)'; H.ctx.beginPath(); H.ctx.arc(cx, cy, r, 0, 6.3); H.ctx.fill(); H.ctx.fillStyle = up ? '#1c1c1e' : '#fff'; H.ctx.font = 'bold ' + Math.max(8, Math.round(5.5 * s)) + 'px system-ui'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle'; H.ctx.fillText(String(n), cx, cy + 0.5); };
        H.groundList().filter(g => g.ctile).forEach(g => lab(g.x, g.y, g.ctile, g.up));
        H.crew.things.filter(c => c.kind === 'tslot' && c.tile && c.map === 'world').forEach(c => lab(c.x, c.y, c.tile, c.up));
        if (tp && tp.g) ring('world', tp.g[0], tp.g[1], '#f5c518'); if (tp && tp.s) { const c = H.crew.things.find(q => q.id === tp.s); if (c) ring('world', c.x, c.y, '#f5c518'); } } }
    /* hidden things: a badge only the crew sees */
    if (H.layers.hidden) H.crew.things.forEach(c => {
      if (!c.holds || !H.inMode(c.map) || c.kind === 'rack') return;   // a smart item is in plain sight on its rack: no "hidden" bubble
      const q = H.wpx(c.map, c.x, c.y), R = Math.max(9, 5.5 * s), bx = X(q[0] + 13), by = Y(q[1] + 3);
      H.ctx.beginPath(); H.ctx.arc(bx, by, R, 0, 6.3); H.ctx.fillStyle = c.found ? '#e3f4ea' : '#fff'; H.ctx.fill();
      H.ctx.lineWidth = 2; H.ctx.strokeStyle = c.found ? '#1f8a4c' : '#e8a020'; H.ctx.stroke();
      H.ctx.globalAlpha = c.found ? 0.45 : 1; H.ctx.drawImage(H.G.itemIcon(c.holds.type), Math.round(bx - R * 0.62), Math.round(by - R * 0.62), Math.round(R * 1.24), Math.round(R * 1.24)); H.ctx.globalAlpha = 1;
    });
    /* a ghost of the thing being placed, under a mouse */
    if (H.armed && H.hover && !H.pts.size) { const r = H.spotOf(H.hover[0], H.hover[1]); if (r) { tile(bigPic(H.armed.move ? (H.thing(H.armed.move) || {}).kind || 'bush' : H.armed.kind), r.map, r.x, r.y, 0.6); ring(r.map, r.x, r.y, H.canPlace(r) ? '#c9302c' : '#1f8a4c'); } }
    /* what is selected */
    if (H.sel && H.sel.thing && H.thing(H.sel.thing) && H.inMode(H.thing(H.sel.thing).map)) { const c = H.thing(H.sel.thing); ring(c.map, c.x, c.y, '#0a66d8'); }
    if (H.sel && H.sel.spot && H.inMode(H.sel.spot[0])) ring(H.sel.spot[0], H.sel.spot[1], H.sel.spot[2], '#0a66d8');
    if (H.sel && H.sel.place && H.mode === 'island') ring('world', H.sel.place[0], H.sel.place[1], '#0a66d8');
    /* people: where they have been, where they are, who they are */
    H.ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';   // name tags a touch smaller (Tom, 2026-12-03)
    const nameTags = []; let farDots = 0;
    if (H.layers.people) H.people.forEach(p => {
      if (!p.seen || p.away || !H.inMode(p.map)) return;
      const on = !p.real || H.queued(p) || H.live(), picked = H.sel && H.sel.who === p.who;
      p.trail.forEach((t, i) => { if (t[0] !== p.map) return; const q = H.wpx(t[0], t[1], t[2]); H.ctx.globalAlpha = (i + 1) / p.trail.length * 0.75; H.ctx.fillStyle = '#fff'; H.ctx.beginPath(); H.ctx.arc(X(q[0] + 8), Y(q[1] + 12), Math.max(2, 1.6 * s), 0, 6.3); H.ctx.fill(); });
      H.ctx.globalAlpha = on ? 1 : 0.5;
      const style = p.real && !p.pack ? p.bare : p.style, frame = p.moving ? ((Math.floor(H.tick / 9) & 1) ? 1 : 2) : 0;
      if (picked) { H.ctx.strokeStyle = '#0a66d8'; H.ctx.lineWidth = 3; H.ctx.beginPath(); H.ctx.arc(X(p.px + 8), Y(p.py + 9), 12 * s, 0, 6.3); H.ctx.stroke(); }
      const big = Math.max(Math.ceil(H.T * s), 18);                     // a person never shrinks below 18 px on the screen: far out they stand taller than the land, like a pin on a phone map
      if (!H.farOut && p.torch) {                                      // their torch: standing behind the stump while they sit, behind them while they walk away from us
        const ic = H.G.itemIcon(p.torch === 'lit' ? 'torch_l' : 'torch'), v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir] || [0, 1], z = Math.max(6, Math.ceil(10 * s));
        if (ic && p.sat) H.ctx.drawImage(ic, X(p.px + 8 - v[0] * 13) - z / 2, Y(p.py + 6 - v[1] * 13) - z / 2, z, z);
        else if (ic && p.dir === 'up') H.ctx.drawImage(ic, X(p.px + 13) - z / 2, Y(p.py + 2) - z / 2, z, z); }
      /* THE NAME TAGS WENT MISSING (Tom, 2026-12-04: "their name tags were gone and they just had a dot on their body"). The
         torch-in-the-hand line was put between "close up: draw them" and its "else: far out, a dot and no name", so the else
         hung off the torch instead: close up, everyone not carrying a torch got the far-out dot on their body and no name.
         The torch now sits inside the close-up branch, and the far-out dot is far out only again. name_tags_test.py holds it. */
      if (!H.farOut) { const lk = H.lookOf(p), st = lk.style || style, bx = X(p.px + 8) - big / 2, by = Y(p.py + 16) - big;
        H.ctx.drawImage(H.G.survivorPosed && p.real ? H.G.survivorPosed(st, p.dir, frame, { kick: (p.look || {}).kick, hit: (p.look || {}).hit, hand: lk.hand, crouch: p.crouch }) : downIf(p, H.G.sprite(st, p.dir, frame)), bx, by, big, big);   // a player: posed as their own screen shows them (the kick, the punch, the arms up, crouched)
        /* WHAT THEY HOLD, DRAWN AS THEIR OWN SCREEN DRAWS IT (Tom, 2026-12-07, 21:59 call: the views must match). The game's own
           drawing (data.js, G.survivorDrawHeld) from the same record, at this map's size. It replaced a container over the head
           and a torch at a fixed spot, which were all this map used to show. */
        if (H.G.survivorDrawHeld && lk.hand) H.G.survivorDrawHeld(Object.assign({}, lk, { style: st, dir: p.dir }), { x: bx, y: by }, { ctx: H.ctx, s: big / 16 });
        /* IN THE WATER ON HIS MAP TOO (Tom, 2026-12-12: on the host map "I was walking on the water"): the water over them as their own screen
           shows it, up to the shoulders in the deep, to the ankles in the shallows */
        try { const g = document.querySelector('#game').contentWindow.G, t = g && g.survivorSwim && p.map === 'world' ? g.islandGround(Math.round(p.x), Math.round(p.y)) : null;
          if (t && g.survivorSwim.WET(t) && !(p.pose && (p.pose.raft || p.pose.boat))) { const top = g.survivorSwim.BLUE(t) ? 9 : 13, pic = g.tiles[t]; if (pic) H.ctx.drawImage(pic, 0, top, 16, 16 - top, bx, by + big * top / 16, big, big * (16 - top) / 16); } } catch (e) { /* fine */ } }
      else if (!(p.tribe && !p.real && !picked)) H.ctx.drawImage(downIf(p, H.G.sprite(style, p.dir, frame)), X(p.px + 8) - big / 2, Y(p.py + 16) - big, big, big);
      else { if (p.tribe && !p.real && !picked) { farDots++; H.ctx.fillStyle = H.pinCol(p.tribe.color); H.ctx.beginPath(); H.ctx.arc(X(p.px + 8), Y(p.py + 8), 3.7, 0, 6.3); H.ctx.fill(); H.ctx.strokeStyle = '#000'; H.ctx.lineWidth = 1.4; H.ctx.stroke(); H.ctx.globalAlpha = 1; return; }   /* a bright dot with a black edge (pinCol) */ H.ctx.fillStyle = '#0a66d8'; H.ctx.beginPath(); H.ctx.arc(X(p.px + 8), Y(p.py + 8), 6, 0, 6.3); H.ctx.fill(); H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 2; H.ctx.stroke(); }   // far out: a dot for each player, in their tribe's colour; the player on this device and whoever is picked, blue
      const name = p.who + (p.real && !on ? ' (last seen)' : ''), w = H.ctx.measureText(name).width + 10, lx = X(p.px + 8);
      /* NAME TAGS STAY PUT (Tom, 2026-12-03: "I liked it better when the dots were outside the name ... I also liked it better when
         the name tags didn't raise up and down. It was fine when they ... overlapped each other, because they move so frequently.
         What was bothering me was when the dot was overlapping the name tag next to it"). Each tag sits right over its player, the
         tribe's dot just outside its left end. All the dots are drawn first and all the tags after, so a tag may cover a
         neighbour's dot but a dot never lies on a tag. */
      nameTags.push({ name, lx, ly: Y(p.py) - 9, w, col: p.tribe ? H.pinCol(p.tribe.color) : null, real: p.real, alpha: on ? 1 : 0.5 });
      H.ctx.globalAlpha = 1;
    });
    /* TAGS THAT TOUCH GO AWAY (Tom, 2026-12-15, 06:05: "If 2 name tags ever collide with each other or touch each other, they just go away
       until the players are far enough apart. Like just kind of one global rule"; 06:06: "officially changed my mind ... it was a nightmare").
       Each tag's box, its tribe dot included; any two that touch both hide. The players themselves still show where they are. */
    const box = t => [t.lx - t.w / 2, t.ly - 7, t.lx + t.w / 2, t.ly + 7];
    nameTags.forEach((t, i) => { const a = box(t); for (let j = 0; j < nameTags.length; j++) { if (j === i) continue; const b = box(nameTags[j]); if (a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]) { t.hide = true; break; } } });
    const painted = { names: nameTags.filter(t => !t.hide).map(t => t.name), hidden: nameTags.filter(t => t.hide).map(t => t.name), dots: farDots, farOut: H.farOut };
    /* NO DOT BESIDE A TAG OR OVER A HEAD (Tom, 2026-12-15, 10:25 to 10:26: "the dots are redundant"; "Ya do that"): up close the buff and shirt
       already show the tribe. The far-out dots, standing in for players too small to see, stay. */
    nameTags.forEach(t => { if (t.hide) return; H.ctx.globalAlpha = t.alpha; H.ctx.fillStyle = t.real ? '#0a66d8' : 'rgba(28,28,30,.82)'; H.ctx.beginPath(); H.ctx.roundRect ? H.ctx.roundRect(t.lx - t.w / 2, t.ly - 7, t.w, 14, 7) : H.ctx.rect(t.lx - t.w / 2, t.ly - 7, t.w, 14); H.ctx.fill(); H.ctx.fillStyle = '#fff'; H.ctx.fillText(t.name, t.lx, t.ly + 0.5); });
    H.ctx.globalAlpha = 1;
    /* THE BUOY ROPES on his map too (Tom, 2026-12-12: "I can't see it in host mode"): each camp's swim area, as the game draws it (game_swim.js) */
    try { let GW = null; try { const g = document.querySelector('#game').contentWindow.G; GW = g && g.survivorSwim ? g : null; } catch (e) { GW = null; }
      const z = H.T * H.view.s; if (GW && H.mode === 'island' && H.G.ISLAND_SET && H.G.ISLAND_SET.bounds && z >= 1.2) { const gap = ((window.SURVIVOR_CATALOG && window.SURVIVOR_CATALOG.TUNE.swim) || {}).gap || 3, d = Math.max(1, z * 0.22);
        H.G.ISLAND_SET.bounds.filter(b => b.kind === 'camp').forEach(b => { const SWm = GW.survivorSwim, R = SWm.regionCached ? SWm.regionCached(b.name) : SWm.regionOf(b.name);
          if (R === undefined) { ropeWork[b.name] = ropeWork[b.name] || setTimeout(() => { try { SWm.regionOf(b.name); } catch (e) { /* fine */ } }, 400 + Object.keys(ropeWork).length * 300); return; }   // worked out a camp at a time, off the drawing, so the map never stutters
          if (!R) return;
          R.edge.forEach(k => { const x = k % 65536, y = Math.floor(k / 65536), sx = X((x + 0.5) * H.T), sy = Y((y + 0.5) * H.T); if (sx < -8 || sy < -8 || sx > H.W + 8 || sy > H.H + 8) return;
            if ((x + y) % gap === 0) { H.ctx.fillStyle = '#d64040'; H.ctx.beginPath(); H.ctx.arc(sx, sy, Math.max(1.6, z * 0.3), 0, 6.3); H.ctx.fill(); } else { H.ctx.fillStyle = '#f4ecd8'; H.ctx.fillRect(sx - d / 2, sy - d / 2, d, d); } }); }); } } catch (e) { /* the ropes are a nicety: never let them stop the map */ }
    /* a camp's outline cut into the runs that lie on land, worked out once a camp (a step a quarter of a tile at a time; water is any sea tile) */
    function landRuns(b) {
      if (b._land) return b._land; const g = H.G.islandGround; if (!g) return null; const SEA = new Set(['w', 'v', 'vs', 'vw', 've', 'W', 'L', 'K', 'R']);
      const wet = (x, y) => { const t = g(Math.floor(x), Math.floor(y)); return typeof t === 'string' && t.split('~').every(q => SEA.has(q)); };
      const runs = []; let cur = null; const L = b.line, n = L.length;
      for (let i = 0; i < n; i++) { const a = L[i], c = L[(i + 1) % n], len = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) * 4));
        for (let k = 0; k <= len; k++) { const x = a[0] + (c[0] - a[0]) * k / len, y = a[1] + (c[1] - a[1]) * k / len;
          if (wet(x, y)) { if (cur && cur.length > 1) runs.push(cur); cur = null; } else { if (!cur) cur = []; cur.push([x, y]); } } }
      if (cur && cur.length > 1) { if (runs.length && runs[0][0][0] === L[0][0] && runs[0][0][1] === L[0][1]) runs[0] = cur.concat(runs[0]); else runs.push(cur); }
      return (b._land = runs.filter(r => r.length >= 12).map(r => r.filter((q, j) => j === 0 || j === r.length - 1 || j % 4 === 0)));   // (a scrap under 3 tiles, between two bits of water, is not drawn)
    }
    /* the hard bounds of every area, in red, while he is in Setup (Tom, 2026-12-01: "show me with those red lines the HARD BOUNDS of every area. then we can start refining them") */
    let farTags = [];
    if (H.areaSel) { H.ctx.beginPath(); H.areaSel.b.line.forEach((q, i) => { const x = X(q[0] * H.T), y = Y(q[1] * H.T); if (i) H.ctx.lineTo(x, y); else H.ctx.moveTo(x, y); }); H.ctx.closePath(); H.ctx.globalAlpha = 0.32; H.ctx.fillStyle = H.isleCol(H.areaSel.isle); H.ctx.fill(); H.ctx.globalAlpha = 1; H.ctx.lineJoin = 'round'; H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 6; H.ctx.stroke(); H.ctx.strokeStyle = '#e02020'; H.ctx.lineWidth = 3.5; H.ctx.stroke(); }
    const boatMode = H.boatPicking();
    if (H.mode === 'island' && H.G.ISLAND_SET && H.G.ISLAND_SET.bounds && (H.tab === 'cast' && H.moveSheet) && !document.body.classList.contains('shut') && !document.body.classList.contains('menu') && !boatMode) { if (H.farOut) farTags = H.isleTags(X, Y); else drawIsles(X, Y); }
    if (boatMode) farTags = farTags.concat(H.landingTags(X, Y));   // the area chosen in the Areas tool
    if (H.mode === 'island' && H.G.ISLAND_SET && H.G.ISLAND_SET.bounds && H.showBounds) {
      H.ctx.lineJoin = 'round'; H.ctx.strokeStyle = '#e02020'; H.ctx.lineWidth = 2; H.ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';
      if (H.G.survivorBoundsPrep) H.G.survivorBoundsPrep();
      H.G.ISLAND_SET.bounds.forEach(b => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9; H.ctx.beginPath();
        /* ON THE WATER THE ROPE IS THE EDGE (2026-12-14): a camp's line is drawn on land only; out there its buoys are its edge. A pier's
           landing is drawn round the whole pier (game_bounds.js, b.genLine). */
        const runs = b.kind === 'camp' ? landRuns(b) : null;
        if (runs) runs.forEach(r => r.forEach((q, i) => { const x = X(q[0] * H.T), y = Y(q[1] * H.T); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); if (i) H.ctx.lineTo(x, y); else H.ctx.moveTo(x, y); }));
        else { (b.genLine || b.line).forEach((q, i) => { const x = X(q[0] * H.T), y = Y(q[1] * H.T); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); if (i) H.ctx.lineTo(x, y); else H.ctx.moveTo(x, y); }); H.ctx.closePath(); }
        if (x1 - x0 > 14) H.ctx.stroke();                 // far out a small area is only a red knot: leave it off until it can be read
        if (false && x1 - x0 > 56 && x1 > 0 && x0 < H.W && !H.showLabels) {   /* THE BOUNDS ARE LINES ONLY (Tom, 2026-12-06: "The boundaries have labels too. Red ones. Not sure they are even needed. Plus google map style labels"): their red names are off; Labels is the one set of names */ H.ctx.globalAlpha = Math.min(1, (x1 - x0 - 56) / 28);   /* with Labels on, the names are the labels: the bounds are only their red lines */ const name = b.name.replace(/^[A-Z]+: /, ''), w = H.ctx.measureText(name).width + 8; H.ctx.fillStyle = '#e02020'; H.ctx.fillRect((x0 + x1) / 2 - w / 2, y0 - 8, w, 15); H.ctx.fillStyle = '#fff'; H.ctx.fillText(name, (x0 + x1) / 2, y0); H.ctx.globalAlpha = 1; }   // an area's name fades in as the area grows, not pops
      });
    }
    drawBoats(X, Y);
    /* NO TRIBE BADGES (Tom, 2026-12-03: "I don't think we should have that anymore ... a lot of times the tribes are going to be
       like uh separated"). Far out, each player is a small dot in their tribe's colour (above), so a tribe split in two shows as
       two clumps, never one badge pointing at the empty ground between them. */
    if (H.showLabels && H.mode === 'island' && H.G.ISLAND_SET && H.G.ISLAND_SET.bounds && !boatMode && !(H.tab === 'cast' && H.moveSheet && !document.body.classList.contains('shut'))) mapLabels(X, Y);
    seaTags(farTags.filter(t => t.ax > -40 && t.ax < H.W + 40 && t.ay > -40 && t.ay < H.H + 40));
    if (H.opening && (H.opening.phase === 'film1' || H.opening.phase === 'film2')) drawFilm(H.opening);
    return painted;
  }
  function drawTrails(s, X, Y, c, pad) {                             // (c: the sheet to draw on, the map itself if none; pad: how far past the map's edges it reaches)
    const set = H.G.ISLAND_SET; if (!set || !set.trails) return; c = c || H.ctx;
    c.lineJoin = c.lineCap = 'round'; const wide = Math.max(1.5, 2 * H.T * s), m = (pad || 0) + wide + 4, lines = [];
    set.trails.concat(set.piers || []).forEach(t => { const pts = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      t.forEach((q, i) => { const x = X((q[0] + 0.5) * H.T), y = Y((q[1] + 0.5) * H.T), l = pts[pts.length - 1]; if (l && i < t.length - 1 && l[0] === x && l[1] === y) return; pts.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
      if (x1 > -m && y1 > -m && x0 < H.W + m && y0 < H.H + m) lines.push(pts); });   // a trail wholly off the sheet is left out
    [['rgba(60,40,20,.55)', 2], ['#f4dfae', 0]].forEach(([ink, more]) => { c.strokeStyle = ink; c.lineWidth = wide + more; c.beginPath(); lines.forEach(t => t.forEach((q, i) => { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); })); c.stroke(); });
  }
  /* THE FAR VIEW, SMOOTH (Tom, 2026-12-11, with screenshots of the map: "I don't like how once you zoom out to a certain point, it becomes
     so jagged, isn't there a way to smooth it out even as you're zooming"). Far out the map was the chart itself: one flat square for every
     6 tiles, so a shore was a staircase of big blocks, and it did not match the shore seen close in. Now each island has a far picture made
     from the SAME ground the close view is made of: one dot a tile, in the average colour of that tile's own picture, blended as it is
     scaled. So the shore, the reef, the beach and the woods are where they are close in, at any zoom. A picture is worked out a little each
     frame (a rough pass, every fourth tile, then the fine one) and kept; deep water is left clear, so the sea is the chart's own. */
  const farPics = new Map(), tintAt = new Map(); let tintCv = null;
  function tintOf(t) {                                             // the average colour of a tile's picture (what is clear in it does not count)
    let c = tintAt.get(t); if (c !== undefined) return c;
    const pic = H.G.tiles && (H.G.tiles[t] || H.G.tiles['#']); if (!pic) return null;
    if (!tintCv) { tintCv = document.createElement('canvas'); tintCv.width = tintCv.height = 16; }
    const x = tintCv.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 16, 16); x.drawImage(pic, 0, 0, 16, 16);
    const d = x.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 127) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    c = n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : null; tintAt.set(t, c); return c; }
  const EDGE = new Set(['L', 'R', 'K', 'w', 'v', 'vs', 'vw', 've', 's', 'S', 'z', 'zg', 'p', 'D']);   // water's edge and sand: never averaged, so the shore, the reef and the beach keep a sharp line
  function farWork(P, until) {                                     // a few more rows of one island's far picture
    const g = H.G.islandGround, w = P.w, step = P.pass ? 1 : 4;
    while (P.y < P.h && performance.now() < until) {
      const rows = Math.min(step, P.h - P.y), img = P.cx.createImageData(w, rows), d = img.data;
      for (let x = 0; x < w; x += step) { const t = g(P.x0 + x, P.y0 + P.y), c = t === 'W' ? null : tintOf(t); if (P.pass) P.kind[P.y * w + x] = !c ? 0 : EDGE.has(t) ? 1 : 2; if (!c) continue;
        for (let j = 0; j < rows; j++) for (let i = 0; i < step && x + i < w; i++) { const k = (j * w + x + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
      P.cx.putImageData(img, 0, P.y); P.y += rows; }
    if (P.y >= P.h) { if (P.pass) { farBlend(P); P.done = true; } else { P.pass = 1; P.y = 0; P.rough = true; } } }   // (farBlend makes P.soft, a second picture; P.cv keeps every tile its own colour)
  /* single plants are noise from far off (Tom, 2026-12-01: zoomed out, "the average type of plant life shows instead of single plants"):
     once an island's picture is whole, each dot of land takes the average of the five by five round it. What is clear stays clear, so the
     shore keeps its line. */
  function farBlend(P) {
    const soft = document.createElement('canvas'); soft.width = P.w; soft.height = P.h; const sx = soft.getContext('2d');
    const img = P.cx.getImageData(0, 0, P.w, P.h), d = img.data, w = P.w, h = P.h, t = new Float32Array(w * h * 4);
    for (let pass = 0; pass < 2; pass++) { const dx = pass ? 0 : 1, dy = pass ? 1 : 0, src = pass ? t : d, out = pass ? d : t, keep = pass ? null : d;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (P.kind[y * w + x] !== 2) { if (!pass) { t[k] = d[k]; t[k + 1] = d[k + 1]; t[k + 2] = d[k + 2]; t[k + 3] = d[k + 3]; } continue; }
        let r = 0, g = 0, b = 0, n = 0; for (let i = -2; i <= 2; i++) { const xx = x + i * dx, yy = y + i * dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; if (P.kind[yy * w + xx] !== 2) continue; const q = (yy * w + xx) * 4; r += src[q]; g += src[q + 1]; b += src[q + 2]; n++; }
        out[k] = r / n; out[k + 1] = g / n; out[k + 2] = b / n; if (!pass) t[k + 3] = 255; } }
    sx.putImageData(img, 0, 0); P.soft = soft; }
  function drawFar(s, X, Y, ctx, pad) {                             // works a little on the islands in sight; ctx: also paint them there. Says whether any work was done
    pad = pad || 0; let worked = false;
    const isles = (H.G.ISLAND_SET && H.G.ISLAND_SET.isles) || []; if (!H.G.islandGround || !H.G.tiles) return; const until = performance.now() + 6, M = 16, dots = H.T * s * H.dpr, FINE = 1 / 3;
    const ready = [];
    isles.forEach(I => { const x0 = I.box[0] - M, y0 = I.box[1] - M, w = I.box[2] - I.box[0] + 2 * M, h = I.box[3] - I.box[1] + 2 * M;
      const xa = X(x0 * H.T), ya = Y(y0 * H.T), ww = w * H.T * s, hh = h * H.T * s; if (xa > H.W + pad || ya > H.H + pad || xa + ww < -pad || ya + hh < -pad) return;   // off the screen: not worked on, not drawn
      let P = farPics.get(I.name); if (!P) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; P = { cv, cx: cv.getContext('2d'), x0, y0, w, h, y: 0, pass: 0, rough: false, done: false, kind: new Uint8Array(w * h) }; farPics.set(I.name, P); }
      /* DETAIL ONLY WHEN IT CAN BE SEEN (2026-12-26). The first pass looks at every fourth tile; the second at all of them (6.7 million
         on the seven islands, a minute of work at every open). While a tile is under a third of a screen dot the second pass cannot
         be seen, so it waits until he zooms in. */
      if (!P.done && (!P.pass || dots >= FINE) && performance.now() < until) { farWork(P, until); worked = true; }
      if (P.rough || P.done) ready.push([P, Math.round(xa), Math.round(ya), Math.round(ww), Math.round(hh)]); });
    /* SHARP, NOT BLURRED (Tom, 2026-12-11, 23:49: "definitely looks a little better, but it's blurry"; and of the soft halo round the shore:
       "that's the glow I'm talking about"). Two things: an island whose own picture is ready has plain sea laid under it first, so the
       blended chart never glows out from behind its shore; and when a tile is a screen dot or more the picture is drawn dot for dot, so every
       edge is a hard line one tile fine. Only when many tiles share one dot is it blended. */
    if (!ctx) return worked;
    ctx.fillStyle = H.INK['~']; ready.forEach(q => ctx.fillRect(q[1], q[2], q[3], q[4]));
    /* CLEAR FOR LONGER (Tom, 2026-12-12: "maintain some of the fidelity and clarity of the trees and the elements ... as I zoom out because they
       get a little fuzzy"; "keep stepping it out a little more and a little more"). While a tile is still two screen dots or more, every tree
       and rock is its own sharp dot (P.cv). Only further out, where single plants would be static, is the averaged picture used (P.soft). */
    ctx.imageSmoothingEnabled = dots < 1; ready.forEach(q => ctx.drawImage(dots >= 2 || !q[0].soft ? q[0].cv : q[0].soft, q[1], q[2], q[3], q[4])); ctx.imageSmoothingEnabled = true;
    return worked;
  }
  const farState = () => [...farPics.entries()].map(([name, P]) => ({ name, done: P.done, rough: P.rough, w: P.w, h: P.h }));
  /* THE FAR MAP IS ONE SHEET (2026-12-26). The sea, the islands and every trail were drawn afresh sixty times a second with nothing moving. Now
     they are drawn on a sheet a little bigger than the map, and the sheet is slid along as he drags; it is drawn again when he drags past
     its edge, when he has zoomed, and now and then while an island's picture is still being worked out. During a pinch the map is drawn
     straight, as before. People, boats, things and names are drawn over it every frame, as before. */
  const sheet = { cv: null, key: '', x: 0, y: 0, s: 0, at: 0, stale: false }, TM = 100;
  function farSheet(s, soft, X, Y, back) {
    const B = sheet, still = B.s === s; B.s = s; if (!still) { B.key = ''; back(H.ctx, X, Y, 0); return; }
    const vx = Math.round(H.view.x), vy = Math.round(H.view.y), now = performance.now(), key = [s, H.W, H.H, H.dpr, H.mode, H.T].join();
    let fresh = B.key !== key || Math.abs(vx - B.x) > TM || Math.abs(vy - B.y) > TM;
    if (!fresh && soft) { if (drawFar(s, X, Y, null, TM)) B.stale = true; else if (B.stale) fresh = true; if (B.stale && now - B.at > 250) fresh = true; }
    if (fresh) {
      if (!B.cv) B.cv = document.createElement('canvas');
      const w = Math.ceil((H.W + 2 * TM) * H.dpr), h = Math.ceil((H.H + 2 * TM) * H.dpr); if (B.cv.width !== w || B.cv.height !== h) { B.cv.width = w; B.cv.height = h; }
      const c = B.cv.getContext('2d', { alpha: false }); B.key = key; B.x = vx; B.y = vy; B.at = now;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = H.INK['~']; c.fillRect(0, 0, w, h); c.setTransform(H.dpr, 0, 0, H.dpr, TM * H.dpr, TM * H.dpr);
      B.stale = !!back(c, wx => Math.round(vx + wx * s), wy => Math.round(vy + wy * s), TM);
    }
    H.ctx.drawImage(B.cv, vx - B.x - TM, vy - B.y - TM, B.cv.width / H.dpr, B.cv.height / H.dpr);
  }
  function drawIsland(s, X, Y) {
    const S = H.G.islandScale, CH = H.G.islandChart;
    if (!H.chartBox.pic) {                                         // the whole chart in one piece of picture data (a call to the painter for each of its dots took most of a second at every open: 2026-12-26)
      const pic = document.createElement('canvas'), w = CH[0].length, h = CH.length, c = pic.getContext('2d'); pic.width = w; pic.height = h;
      const rgb = {}, of = k => rgb[k] || (rgb[k] = [1, 3, 5].map(i => parseInt((H.INK[k] || '#c8ebc0').substr(i, 2), 16)));
      const img = c.createImageData(w, h), d = img.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const q = of(CH[y][x]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; }
      c.putImageData(img, 0, 0); H.chartBox.pic = pic; }
    const tp = H.T * s, far = tp < (H.SEA_SET() ? H.FAR : 2.5), soft = far && H.SEA_SET();
    /* far out the chart's big squares are blended, never drawn as blocks (they only show until an island's own picture is ready) */
    const back = (c, x, y, pad) => { if (soft) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; }
      c.drawImage(H.chartBox.pic, x(0), y(0), Math.round(S.across * H.T * s), Math.round(S.down * H.T * s));
      let worked = false; if (soft) { worked = drawFar(s, x, y, c, pad); c.imageSmoothingEnabled = false; }
      if (far) drawTrails(s, x, y, c, pad); return worked; };
    if (far) { farSheet(s, soft, X, Y, back); return; }
    back(H.ctx, X, Y, 0);
    const lod = tp >= 9 ? 16 : 4, block = S.CS * H.T;
    const cx0 = Math.max(0, Math.floor(-H.view.x / s / block)), cy0 = Math.max(0, Math.floor(-H.view.y / s / block));
    const cx1 = Math.min(Math.floor(S.across / S.CS), Math.floor((H.W - H.view.x) / s / block)), cy1 = Math.min(Math.floor(S.down / S.CS), Math.floor((H.H - H.view.y) / s / block));
    let budget = 3;
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const key = lod + ':' + cx + ',' + cy; let pic = H.cache.get(key);
      if (!pic && budget > 0) {
        budget--; const r = H.islandRoom(cx, cy); pic = document.createElement('canvas'); pic.width = pic.height = S.CS * lod;
        const c = pic.getContext('2d'); c.imageSmoothingEnabled = false;
        for (let y = 0; y < S.CS; y++) for (let x = 0; x < S.CS; x++) c.drawImage(H.G.tiles[r.t[y + S.MG][x + S.MG]] || H.G.tiles['#'], x * lod, y * lod, lod, lod);
        if (H.G.survivorBambooTopPic) for (let y = 0; y < S.CS; y++) for (let x = 0; x < S.CS; x++) if ((r.t[y + 1 + S.MG] || [])[x + S.MG] === 'm') c.drawImage(H.G.survivorBambooTopPic(3), x * lod, y * lod, lod, lod);   // bamboo stands two tiles tall, as in the game (2026-12-07)
        H.cache.set(key, pic);
        const mine = [...H.cache.keys()].filter(k => k.startsWith(lod + ':'));
        if (mine.length > (lod === 16 ? 36 : 400)) H.cache.delete(mine[0]);
      }
      if (pic) { H.cache.delete(key); H.cache.set(key, pic); H.ctx.drawImage(pic, X(cx * block), Y(cy * block), Math.ceil(block * s) + 1, Math.ceil(block * s) + 1); }
    }
  }
  function drawFilm(o) {                                           // a shot of the opening, 160 by 144 like the game's screen, over the whole map, with black bars
    if (!H.G.arrivalShot) return;
    if (!H.filmBox.cv) { H.filmBox.cv = document.createElement('canvas'); H.filmBox.cv.width = 160; H.filmBox.cv.height = 144; }
    const fx = H.filmBox.cv.getContext('2d'), k = o.t / (o.phase === 'film1' ? H.FILM1 : H.FILM2); fx.imageSmoothingEnabled = false;
    H.G.arrivalShot(fx, o.phase === 'film1' ? 'side' : 'above', Math.min(1, k), o.boats.map(b => ({ styles: b.list.map(p => p.style), col: b.col })));
    const sc = Math.min(H.W / 160, H.H / 144), w = 160 * sc, h = 144 * sc, x0 = (H.W - w) / 2, y0 = (H.H - h) / 2;
    /* THROUGH BLACK (Tom, 2026-12-03: "a frame jumps ... the sequences to be cleaner"): the map dims to black, then the first shot comes
       up; a straight cut to the second shot; it goes down to black, then the map comes up under it. Never one picture showing
       through another. */
    const D = 10, cl = v => Math.max(0, Math.min(1, v));
    const bA = o.phase === 'film1' ? cl(o.t / D) : cl((H.FILM2 - o.t) / D), pA = o.phase === 'film1' ? cl((o.t - D) / D) : cl((H.FILM2 - D - o.t) / D);
    H.ctx.save(); H.ctx.fillStyle = '#000'; H.ctx.globalAlpha = bA; H.ctx.fillRect(0, 0, H.W, H.H);
    H.ctx.globalAlpha = pA; H.ctx.imageSmoothingEnabled = false; H.ctx.drawImage(H.filmBox.cv, Math.round(x0), Math.round(y0), Math.round(w), Math.round(h));
    H.ctx.globalAlpha = bA; const bar = Math.round(h * 0.09); H.ctx.fillRect(x0, y0, w, bar); H.ctx.fillRect(x0, y0 + h - bar, w, bar);   // the letterbox
    H.ctx.restore();
  }
  function seaTags(tags) {                                       // tags: { id, text, ax, ay, r, col, dot }
    const vk = Math.round(H.view.x) + ',' + Math.round(H.view.y) + ',' + H.view.s.toFixed(4) + ',' + H.W + ',' + H.H, now = performance.now();
    if (vk !== H.tagBox.viewWas) { H.tagBox.viewWas = vk; H.tagBox.viewMoved = now; }
    const still = now - H.tagBox.viewMoved > H.HOLD_TAGS && !H.pts.size && !H.fly;
    if (!tags.length) { H.tagBox.memo = { at: {} }; return; }
    H.ctx.save(); H.ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'; H.ctx.textAlign = 'center'; H.ctx.textBaseline = 'middle';
    const keep = [[0, 0, 104, 112], [H.W - 104, 0, H.W, 112], [H.W - 104, H.H - 290, H.W, H.H]], hit = (R, q) => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1];
    const mx = tags.reduce((a, t) => a + t.ax, 0) / tags.length, my = tags.reduce((a, t) => a + t.ay, 0) / tags.length, down = [], at = {};
    const lands = tags.filter(t => t.r > 8).map(t => [t.ax - t.r, t.ay - t.r, t.ax + t.r, t.ay + t.r, t.id]);
    const fits = (t, x, y, w, h) => { const R = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      return !(R[0] < 4 || R[2] > H.W - 4 || R[1] < 4 || R[3] > H.H - 4 || keep.some(q => hit(R, q)) || down.some(q => hit(R, [q[0] - 4, q[1] - 4, q[2] + 4, q[3] + 4])) || lands.some(q => q[4] !== t.id && hit(R, q)))
        && [[x, y], [R[0], R[1]], [R[2], R[1]], [R[0], R[3]], [R[2], R[3]]].every(q => H.onSea(q[0], q[1])); };
    const place = (t, w, h) => { const a0 = (t.ax === mx && t.ay === my) ? -Math.PI / 2 : Math.atan2(t.ay - my, t.ax - mx);
      for (let d = t.r + 16; d <= t.r + 150; d += 18) for (let k = 0; k < 12; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6, x = t.ax + Math.cos(a) * (d + w / 2 * Math.abs(Math.cos(a))), y = t.ay + Math.sin(a) * d; if (fits(t, x, y, w, h)) return [x, y]; }
      return [Math.max(w / 2 + 6, Math.min(H.W - w / 2 - 6, t.ax)), Math.max(124, Math.min(H.H - 14, t.ay - t.r - 16))]; };
    tags.forEach(t => { const w = H.ctx.measureText(t.text).width + (t.dot ? 24 : 12), h = 18; let o = H.tagOff[t.id];
      if (!o) { const q = place(t, w, h); o = H.tagOff[t.id] = { ox: q[0] - t.ax, oy: q[1] - t.ay, gx: q[0] - t.ax, gy: q[1] - t.ay }; }
      else if (still && !fits(t, t.ax + o.gx, t.ay + o.gy, w, h)) { const q = place(t, w, h); o.gx = q[0] - t.ax; o.gy = q[1] - t.ay; }   // settled, and its spot no longer works: a new goal
      if (still) { const dx = o.gx - o.ox, dy = o.gy - o.oy, d = Math.hypot(dx, dy), step = Math.min(d, Math.max(1, Math.min(14, d * 0.2))); if (d < 0.5) { o.ox = o.gx; o.oy = o.gy; } else { o.ox += dx / d * step; o.oy += dy / d * step; } }   // slide to it, never jump (at most 14 px a frame)
      const x = t.ax + o.ox, y = t.ay + o.oy; down.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]); at[t.id] = [x, y, w, h, t.ax, t.ay]; });
    Object.keys(H.tagOff).forEach(k => { if (!at[k]) delete H.tagOff[k]; });   // a tag gone from the map forgets its spot
    H.tagBox.memo = { at };
    tags.forEach(t => { const q = at[t.id], x = q[0], y = q[1], w = q[2], h = q[3], ex = Math.max(x - w / 2, Math.min(x + w / 2, t.ax)), ey = Math.max(y - h / 2, Math.min(y + h / 2, t.ay));
      H.ctx.globalAlpha = t.dim ? 0.45 : 1; H.ctx.strokeStyle = 'rgba(255,255,255,.95)'; H.ctx.lineWidth = 1; H.ctx.beginPath(); H.ctx.moveTo(ex, ey); H.ctx.lineTo(t.ax, t.ay); H.ctx.stroke(); H.ctx.fillStyle = '#fff'; H.ctx.beginPath(); H.ctx.arc(t.ax, t.ay, 2, 0, 6.3); H.ctx.fill();
      H.ctx.fillStyle = t.dot ? '#fff' : t.col; H.ctx.beginPath(); H.ctx.roundRect ? H.ctx.roundRect(x - w / 2, y - h / 2, w, h, 9) : H.ctx.rect(x - w / 2, y - h / 2, w, h); H.ctx.fill(); if (!t.dot) { H.ctx.strokeStyle = '#fff'; H.ctx.lineWidth = 1; H.ctx.stroke(); }
      if (t.dot) { H.ctx.fillStyle = t.col; H.ctx.beginPath(); H.ctx.arc(x - w / 2 + 9, y, 4.5, 0, 6.3); H.ctx.fill(); H.ctx.fillStyle = '#1c1c1e'; H.ctx.fillText(t.text, x + 6, y + 0.5); } else { H.ctx.fillStyle = '#fff'; H.ctx.fillText(t.text, x, y + 0.5); } });
    H.ctx.restore();
  }
  function mapLabels(X, Y) {
    if (!H.labelUI) H.readLabelUI();
    const taken = H.labelUI.slice(), hit = R => R[0] < 2 || R[2] > H.W - 2 || R[1] < 2 || R[3] > H.H - 2 || taken.some(q => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1]);
    if (H.layers.people) H.people.forEach(p => { if (!p.seen || p.away || p.map !== 'world') return; const px = X(p.px + 8), py = Y(p.py + 8), r = H.farOut ? 6 : Math.max(H.T * H.view.s, 18) * 0.6; taken.push([px - r, py - r - (H.farOut ? 0 : 22), px + r, py + r]); });   // never on a player, nor their name tag
    const want = [];
    H.AISLE.forEach(i => { const b = H.isleBox(i); if (b[0] > b[2]) return; const xa = X(b[0] * H.T), xb = X(b[2] * H.T), ya = Y(b[1] * H.T), yb = Y(b[3] * H.T); if (xb < -40 || xa > H.W + 40 || yb < -40 || ya > H.H + 40) return;
      const size = Math.max(xb - xa, yb - ya); want.push({ id: 'i' + i, text: i, x: (xa + xb) / 2, y: (ya + yb) / 2, rank: 0, size, isle: true, speck: size < 18, op: 0.68 }); });
    H.allAreas().forEach(ar => { if (ar.kind === 'closed') return; const big = H.BIG_KIND.includes(ar.kind), need = big ? 70 : 150, size = Math.max(ar.box[2] - ar.box[0], ar.box[3] - ar.box[1]) * H.T * H.view.s; if (size < need) return;
      const x = X((ar.at.x + 0.5) * H.T), y = Y((ar.at.y + 0.5) * H.T); if (x < -20 || x > H.W + 20 || y < -20 || y > H.H + 20) return;
      want.push({ id: 'a' + ar.isle + '|' + ar.name, text: ar.name, x, y, rank: big ? 1 : 2, size, op: Math.min(1, 0.35 + (size - need) / 80) }); });
    want.sort((p, q) => p.rank - q.rank || ((H.labA[q.id] || 0) > 0.5) - ((H.labA[p.id] || 0) > 0.5) || q.size - p.size);
    const shown = {}; H.labBox.dbg = want;
    H.ctx.save(); H.ctx.textBaseline = 'middle'; H.ctx.lineJoin = 'round';
    want.forEach(l => {
      const big = l.isle && !l.speck, f = big ? H.LFONT.isle : H.LFONT.place, w = H.textW(f, l.text), h = big ? 18 : 15;
      const spots = big ? [[Math.max(w / 2 + 6, Math.min(H.W - w / 2 - 6, l.x)), l.y, 'center']]
        : [[l.x + 7, l.y, 'left'], [l.x - 7, l.y, 'right'], [l.x, l.y - h + 2, 'center'], [l.x, l.y + h - 2, 'center']];
      /* ONE SIDE, KEPT (Tom, 2026-12-03: "the labels are kind of like swinging back and forth ... left and right justified ... as
         I'm zooming ... a little more consistent on ... which side of the dot the text goes on"). A name keeps the side it was
         given. If that side gets blocked while it shows, it fades out where it is rather than jumping to the other side; only
         once it has faded away may it come back on another side. A new name tries right first, then left, above, below. */
      let at = null; const was = H.labS[l.id], showing = (H.labA[l.id] || 0) > 0;
      const order = was != null ? (showing ? [was] : [was].concat(spots.map((q, k) => k).filter(k => k !== was))) : spots.map((q, k) => k);
      for (const k of order) { if (!spots[k]) continue; const [tx, ty, al] = spots[k], x0 = al === 'left' ? tx : al === 'right' ? tx - w : tx - w / 2, R = [x0 - 3, ty - h / 2, x0 + w + 3, ty + h / 2], D = big ? null : [l.x - 4, l.y - 4, l.x + 4, l.y + 4];
        if (!hit(R) && !(D && hit(D))) { at = [tx, ty, al]; H.labS[l.id] = k; taken.push([R[0] - 4, R[1] - 3, R[2] + 4, R[3] + 3]); if (D) taken.push(D); break; } }
      const a = H.labA[l.id] = Math.max(0, Math.min(1, (H.labA[l.id] || 0) + (at ? 0.2 : -0.2)));   // fade toward shown or hidden
      l.at = at || (a > 0 ? spots[H.labS[l.id] || 0] : null);           // fading out: where it last stood, beside where the place is now
      shown[l.id] = true;
      if (!a || !l.at) return;
      H.ctx.globalAlpha = a * l.op; H.ctx.font = f;
      if (!big) { H.ctx.fillStyle = 'rgba(20,24,32,.75)'; H.ctx.beginPath(); H.ctx.arc(l.x, l.y, 3.6, 0, 6.3); H.ctx.fill(); H.ctx.fillStyle = '#fff'; H.ctx.beginPath(); H.ctx.arc(l.x, l.y, 2.2, 0, 6.3); H.ctx.fill(); }   // the place's dot
      H.ctx.textAlign = l.at[2]; H.ctx.strokeStyle = 'rgba(20,24,32,.72)'; H.ctx.lineWidth = 3; H.ctx.strokeText(l.text, l.at[0], l.at[1]); H.ctx.fillStyle = '#fff'; H.ctx.fillText(l.text, l.at[0], l.at[1]);
    });
    Object.keys(H.labA).forEach(k => { if (!(k in shown)) { delete H.labA[k]; delete H.labS[k]; } });   // gone from view: forgotten
    H.ctx.restore();
  }
  function parch(v, w) {                                         // a parchment, as the host sees it: the player's own pen strokes, or (for the ones this page plays) the name
    const c = document.createElement('canvas'); c.width = 68; c.height = 36; const x = c.getContext('2d'); x.fillStyle = H.G.PAL[H.G.C.BT]; x.fillRect(0, 0, 68, 36); x.fillStyle = H.G.PAL[H.G.C.AM]; x.fillRect(0, 0, 68, 1); x.fillRect(0, 35, 68, 1);
    x.fillStyle = H.G.PAL[H.G.C.IN];
    if (v.ink && v.ink.length) v.ink.forEach(n => x.fillRect(n % 68, Math.floor(n / 68), 1, 1));
    else { x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(34, 19); x.rotate(((v.by || '').length % 5 - 2) * 0.04); x.fillText(v.for, 0, 0, 62); x.restore(); }
    c.style.cssText = 'width:' + w + 'px;height:' + Math.round(w * 36 / 68) + 'px;image-rendering:pixelated;border-radius:4px;flex:none'; return c;
  }
  function bigPic(kind) {                                       // a placed thing, on clear glass
    if (!pics[kind]) { const c = H.G.makeCanvas(16, 16), art = H.G.ISLAND_ART[kind === 'spot' ? 'bush' : kind];
      /* A THING WITH NO PICTURE OF ITS OWN ON THE GROUND (found 2026-12-11: a backpack set down has only its item picture, so the map's painter
         threw on every frame while one lay anywhere): its item picture, drawn to the tile's size */
      if (art) art(c.p); else { const ic = H.G.itemIcon && H.G.itemIcon(kind); if (ic) { const x = c.c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(ic, 0, 0, 16, 16); } }
      pics[kind] = c.c; }
    return pics[kind];
  }
  function thumb(kind, hold, ground) {                          // a small picture for lists: the thing on its ground, and what is inside
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const x = c.getContext('2d');
    x.drawImage(H.G.tiles[ground || 'g'], 0, 0);
    if (kind) x.drawImage(bigPic(kind), 0, 0);
    if (hold) x.drawImage(H.G.itemIcon(hold), kind ? 8 : 4, kind ? 0 : 4);
    return c;
  }
  function icon(id) { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').drawImage(H.G.itemIcon(id), 0, 0); return c; }
  const pics = {}, folds = new WeakMap(), cutStands = []; function cutStand(n) { return cutStands[n] || (cutStands[n] = (() => { const q = H.G.makeCanvas(16, 16); H.G.survivorBambooArt(q.p, n); return q.c; })()); }
  function downIf(p, im) { if (!p.crouch || !im) return im; let c = folds.get(im); if (!c) { c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 16, 8, 0, 4, 16, 8); x.drawImage(im, 0, 12, 16, 4, 0, 12, 16, 4); folds.set(im, c); } return c; }
  function face(p) { const c = document.createElement('canvas'); c.width = c.height = 16; c.getContext('2d').drawImage(H.G.sprite(p.real && !p.pack ? p.bare : p.style, 'down', 0), 0, 0); return c; }
/*PAINTERS*/
  function spritePic(im) { const cv = document.createElement('canvas'); cv.width = cv.height = 16; cv.getContext('2d').drawImage(im, 0, 0); return cv; }   // a body's picture as a canvas of its own, for a card
  function mirror(c, src) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; try { x.drawImage(src, 0, 0, c.width, c.height); } catch (e) { /* not ready */ } }   // the host's own game screen, shown big
  /* THE HUT'S ROOM, FOR THE HOST (Tom, 2026-12-11; the host must see inside): its floor from above, each mat where it lies with the first letters
     of whose it is, and a dot on a mat somebody is lying on. A stand-in. list: [{ who, x, y, d, here, pillow }]. */
  function room(W, Hh, door, list) { const k = 24, c = document.createElement('canvas'); c.width = W * k + 8; c.height = Hh * k + 12; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#3a2c1c'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#8a6a44'; x.fillRect(4, 4, W * k, Hh * k); x.fillStyle = '#d8c090'; x.fillRect(4 + door.x * k, 4 + Hh * k, k, 8);
    x.strokeStyle = 'rgba(0,0,0,.18)'; for (let i = 1; i < Hh; i++) { x.beginPath(); x.moveTo(4, 4 + i * k + .5); x.lineTo(4 + W * k, 4 + i * k + .5); x.stroke(); }
    x.font = 'bold 9px ui-monospace, Menlo, monospace'; x.textBaseline = 'middle'; x.textAlign = 'center';
    list.forEach(q => { const px = 4 + q.x * k, py = 4 + q.y * k; x.fillStyle = '#4a7a3a'; x.fillRect(px + 2, py + 2, k - 4, k - 4);
      if (q.pillow) { x.fillStyle = q.pillow === 'pillow' ? '#f4ecd0' : '#e0a030'; const r = q.d === 'up' ? [5, 3, k - 10, 5] : q.d === 'down' ? [5, k - 8, k - 10, 5] : q.d === 'left' ? [3, 5, 5, k - 10] : [k - 8, 5, 5, k - 10]; x.fillRect(px + r[0], py + r[1], r[2], r[3]); }
      x.fillStyle = q.here ? '#fff' : '#cfe0b8'; x.fillText(String(q.who).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase(), px + k / 2, py + k / 2 + 1); if (q.here) { x.fillStyle = '#e04040'; x.fillRect(px + k - 7, py + 3, 4, 4); } });
    return c; }
  window.SURVIVOR_HOST_PAINT = { drawIsles, drawRisk, drawLongboat, drawBoats, paintMap, drawTrails, drawIsland, drawFilm, seaTags, mapLabels, parch, bigPic, thumb, icon, cutStand, downIf, face, spritePic, mirror, room, farState /*EXPORTS*/ };
})();
