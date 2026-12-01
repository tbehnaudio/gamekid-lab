/* templates.js - ENGINE. A template is a recipe for one kind of picture: named parts with sizes, and a draw
   function that builds the picture from them. A DESIGN is a template plus its own values (colors, hair, a hat...).
   Edit a template's parts or code and every design made from it changes at once.

   Right now there is one template, PERSON (16x16, four directions, three walking frames). The plan for more
   (poses, sizes, buildings, nature) is in DESIGN.md, "Templates: the plan".

   A person design is a character style (G.STYLES in a story). It may set:
     hair, skin, cloth, legs, shoes, trim (sash, belt and hem), hairStyle ('short' 'long' 'bun'), beard,
     scarf (a head covering color), skirt (a dress or skirt: full, with a waist), robe (a man's robe: straight and angular), vest, straps, apron, kid, small,
     hat: { kind: 'crown' | 'cone' | 'cap', color },
     buff: color   (a band of cloth round the head, the kind a Survivor tribe wears),
     roundHead, neckNotch: true or false (the box look, below; left out, the story or the template decides),
     addons: [ 'name', ['name', args], ... ]   extras drawn on top, in order (see G.addAddon below).
   A style may still carry its own  draw(p, dir, f, style)  to bypass the template (animals, ships). */
(function () {
  'use strict';
  const G = window.G;
  const { CR, PW, IN, PE, AM, WN } = G.C;

  G.TEMPLATES = {};
  G.defineTemplate = (id, t) => { G.TEMPLATES[id] = t; return t; };

  /* ---------- add-ons: named extras any design can wear ----------
     G.addAddon('name', function (p, dir, f, ctx, args) {...})
     ctx: top (row of the top of the head), bodyY (row of the shoulders), kid, small, side, parts (the template's numbers).
     A story registers its own add-ons in its art file. The shared clothes live here, for any story's characters: 'hat' and 'buff'. */
  G.ADDONS = {};
  G.addAddon = (name, fn) => { G.ADDONS[name] = fn; };

  G.addAddon('hat', function (p, dir, f, m, h) {             // construction-paper hats: { kind, color }
    const top = m.top, c = h.color;
    if (h.kind === 'crown') {                                  // a band with three points
      p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 1, 2, c); p.rect(7, top - 3, 2, 2, c); p.rect(10, top - 3, 1, 2, c);
      p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN);
    } else if (h.kind === 'cone') {                            // party cone
      p.rect(7, top - 3, 2, 1, c); p.rect(6, top - 2, 4, 1, c); p.rect(5, top - 1, 6, 2, c);
      p.rect(4, top - 1, 1, 2, IN); p.rect(11, top - 1, 1, 2, IN); p.px(7, top - 1, CR);
    } else {                                                   // dark cap with two pointed ears, amber band, brim
      p.rect(5, top - 1, 6, 2, c); p.rect(5, top - 3, 2, 2, c); p.rect(9, top - 3, 2, 2, c);
      p.rect(6, top, 4, 1, AM); p.rect(3, top + 1, 10, 1, IN);
    }
  });

  G.addAddon('buff', function (p, dir, f, m, color) {        // a buff: a band of cloth round the head, in any of the 16 colors. Worn as  buff: color  or  addons: [['buff', color]]
    const y = m.top + 2;                                       // measured from the top of the head, so it follows every pose
    p.rect(5, y, 6, 1, color);
    if (dir === 'left') p.px(11, y + 1, color); else if (dir === 'right') p.px(4, y + 1, color); else if (dir === 'up') p.rect(7, y + 1, 2, 1, color);   // the knot and tail, at the back
  });

  /* ---------- tuning: change a template's numbers without editing code ----------
     Every number in a template's  parts  can be overridden by a record  template/<id>/<part>  (for example
     template/person/headTop.adult) holding a whole number. The records live beside the hand-drawn pictures (G.DRAWN, art/drawn.js),
     are made in the painter's Templates screen and are saved and shared exactly like pictures. No record means the number in the code. */
  const flat = (o, pre, out) => { Object.keys(o).forEach(k => { const v = o[k], at = pre ? pre + '.' + k : k; if (v && typeof v === 'object') flat(v, at, out); else out.push({ path: at, def: v }); }); return out; };
  G.partList = id => { const t = G.TEMPLATES[id]; return flat(t.parts, '', []).map(x => ({ path: x.path, def: x.def, key: 'template/' + id + '/' + x.path, label: (t.labels && t.labels[x.path]) || x.path.toUpperCase() })); };
  G.partsOf = id => {                                         // the template's numbers as they are right now: the code's, with any tuning on top
    const out = JSON.parse(JSON.stringify(G.TEMPLATES[id].parts)), D = G.DRAWN || {};
    G.partList(id).forEach(x => {
      const n = parseInt(D[x.key], 10); if (isNaN(n)) return;
      const ks = x.path.split('.'); let o = out; ks.slice(0, -1).forEach(k => { o = o[k]; }); o[ks[ks.length - 1]] = n;
    });
    return out;
  };

  /* ================= PERSON ================= */
  const person = G.defineTemplate('person', {
    id: 'person', version: 1, size: [16, 16],   // version: bump it when the template's SHAPE changes in code (old patches are then flagged)
    dirs: ['down', 'up', 'left', 'right'], frames: 3,
    /* the named parts: change a number here and every person changes */
    parts: {
      headTop: { adult: 1, kid: 3, small: 4 },   // row where the head starts, by size of person
      headToBody: 6,                             // rows from the top of the head to the shoulders
      torsoX: 4, torsoW: 8,                      // shoulders: left edge and width (a 1px outline, then the cloth inside)
      waistRow: 12,                              // where the shirt ends and the legs begin
      beltRow: 11,                               // the sash or belt
      footRow: 15,                               // the feet, the last row
      legX: [5, 9],                              // left edge of each leg (and of each foot, seen from the front or back)
      legXSide: [6, 9],                          // the same, seen from the side
      skirtX: 3, skirtW: 10, skirtTop: 11, skirtH: 4,   // a long garment: where the wider skirt starts and how big it is
      hairRows: 2,                               // how deep the hair sits on the forehead
      headRound: 0,                              // 1: the two top corners of the head come off, so the head reads as round
      neckNotch: 0                               // 1: a one-dot notch each side where the head meets the shoulders
    },
    /* poses: which frames each has. walk is the original (0 standing, 1 and 2 the two steps); run is walk at speed,
       drawn leaning, arms pumping and a wider stride; idle is standing (frame 1 blinks); sit is seated; hit swings a
       fist (frame 0 winds up, frame 1 strikes); kick lifts a knee (frame 0), then the leg shoots out (frame 1).
       The first draft of run, sit, hit and kick: refine them here or by hand. */
    poses: { walk: [0, 1, 2], run: [1, 2], idle: [0, 1], sit: [0], hit: [0, 1], kick: [0, 1] },
    labels: {                                                  // the names the painter's Templates screen shows (short: they must fit a phone)
      'headTop.adult': 'ADULT TOP', 'headTop.kid': 'KID TOP', 'headTop.small': 'SMALL TOP', headToBody: 'HEAD>BODY',
      torsoX: 'TORSO X', torsoW: 'TORSO W', waistRow: 'WAIST', beltRow: 'BELT', footRow: 'FEET ROW',
      'legX.0': 'LEG X 1', 'legX.1': 'LEG X 2', 'legXSide.0': 'SIDE X 1', 'legXSide.1': 'SIDE X 2',
      skirtX: 'SKIRT X', skirtW: 'SKIRT W', skirtTop: 'SKIRT TOP', skirtH: 'SKIRT H', hairRows: 'HAIR ROWS', headRound: 'ROUND HEAD', neckNotch: 'NECK NOTCH'
    },
    draw(p, dir, f, o, pose) {
      pose = pose || 'walk';
      const P = G.partsOf('person');
      const small = !!o.small, kid = !!o.kid || small;
      const gown = o.skirt || o.robe;                           // a long garment: a skirt or dress (full, with a waist), or a robe (straight and angular)
      const sit = pose === 'sit', run = pose === 'run', hit = pose === 'hit', kick = pose === 'kick', blink = pose === 'idle' && f === 1;
      let top = small ? P.headTop.small : (kid ? P.headTop.kid : P.headTop.adult);
      if (sit) top += small ? 1 : (kid ? 2 : 3);                 // seated: the head comes down
      const hair = o.hair == null ? WN : o.hair, skin = o.skin == null ? PE : o.skin, cloth = o.cloth == null ? PW : o.cloth;
      const legs = o.legs == null ? IN : o.legs, shoe = o.shoes == null ? WN : o.shoes;
      const trim = o.trim == null ? null : o.trim;               // no sash, belt or hem unless the style asks for one
      const cover = o.scarf == null ? hair : o.scarf, side = dir === 'left' || dir === 'right', L = dir === 'left';
      const eye = blink ? skin : IN;
      const by = top + P.headToBody, long = o.hairStyle === 'long';
      const tx = P.torsoX, tw = P.torsoW, fr = P.footRow;
      /* the box look. Each switch comes from the design (roundHead: true, neckNotch: true on a style), or else the story
         (G.story.boxLook = { roundHead, neckNotch }), or else the template's own number above. A library design standing in a
         story's map names neither, so it takes the look of the story it stands in. */
      const want = k => { const s = G.story && G.story.boxLook; return !!(o[k] != null ? o[k] : (s && s[k] != null ? s[k] : P[k === 'roundHead' ? 'headRound' : k])); };
      const rh = want('roundHead'), nk = want('neckNotch');
      const wr = sit ? P.waistRow + 1 : P.waistRow, belt = sit ? P.beltRow + 1 : P.beltRow;
      const skTop = sit ? P.skirtTop + 1 : P.skirtTop, skH = sit ? P.skirtH - 1 : P.skirtH;
      // running leans the body a dot toward where it is heading; everything above the legs shifts with it
      // kicking leans it a dot the other way, back from the leg that is out
      const ox = side ? (run ? (L ? -1 : 1) : (kick && f === 1 ? (L ? 1 : -1) : 0)) : 0;
      const bp = ox ? { rect: (x, y, w, h, c) => p.rect(x + ox, y, w, h, c), px: (x, y, c) => p.px(x + ox, y, c) } : p;
      const torsoInk = h => { if (nk) { bp.rect(tx + 1, by, tw - 2, 1, IN); bp.rect(tx, by + 1, tw, h - 1, IN); } else bp.rect(tx, by, tw, h, IN); };   // the body's outline; with a neck, its top row is a dot narrower each side
      // feet: both down when standing, one at a time when walking
      const fx = side ? P.legXSide : P.legX;
      if (sit) {                                               // knees toward us, feet apart (front), or out in front (side)
        if (side) { p.rect(L ? 2 : 9, wr, 5, 2, legs); p.rect(L ? 2 : 13, fr, 1, 1, shoe); p.rect(L ? 2 : 13, fr - 1, 1, 1, shoe); }
        else { p.rect(P.legX[0] - 1, wr, 3, 2, legs); p.rect(P.legX[1], wr, 3, 2, legs); p.rect(P.legX[0] - 1, fr, 2, 1, shoe); p.rect(P.legX[1] + 1, fr, 2, 1, shoe); }
      } else if (run) {                                        // a longer stride: the lifted foot is shorter, the planted one reaches out
        const lift = f === 1 ? 1 : 0, lx = side ? (f === 1 ? fx[0] - 1 : fx[0]) : fx[0] - 1, rx = side ? (f === 2 ? fx[1] + 1 : fx[1]) : fx[1] + 1;
        if (!gown) { p.rect(lx, wr, 2, fr - wr - lift, legs); p.rect(rx, wr, 2, fr - wr - (f === 2 ? 1 : 0), legs); }
        if (f !== 2) p.rect(lx, fr, 2, 1, shoe); else p.rect(lx, fr - 1, 2, 1, shoe);
        if (f !== 1) p.rect(rx, fr, 2, 1, shoe); else p.rect(rx, fr - 1, 2, 1, shoe);
      } else if (kick) {                                       // one foot stays down; the kicking leg is drawn further on, over the body
        p.rect(side ? (L ? fx[1] : fx[0]) : fx[0], fr, 2, 1, shoe);
      } else {
        if (f !== 2) p.rect(fx[0], fr, 2, 1, shoe);
        if (f !== 1) p.rect(fx[1], fr, 2, 1, shoe);
      }
      if (gown) {                                           // a long garment: shoulders, a wider skirt, sash and hem
        torsoInk(wr - by); bp.rect(tx + 1, by, tw - 2, wr - by, cloth);
        if (o.robe) {                                          // a robe: straight sides from the shoulders down, stepping out one dot only at the hem; a belt, no waist
          const hem = skTop + skH - 1;
          bp.rect(tx, wr, tw, hem - wr, IN); bp.rect(tx + 1, wr, tw - 2, hem - wr, cloth);
          bp.rect(P.skirtX, hem - 1, P.skirtW, 2, IN); bp.rect(P.skirtX + 1, hem - 1, P.skirtW - 2, 1, cloth); bp.rect(tx + 1, hem - 2, tw - 2, 1, cloth);
          bp.rect(P.skirtX + 1, hem, P.skirtW - 2, 1, trim == null ? cloth : trim);
          if (trim != null) bp.rect(tx + 1, belt, tw - 2, 1, trim);
        } else {
          bp.rect(P.skirtX, skTop, P.skirtW, skH, IN); bp.rect(P.skirtX + 1, skTop, P.skirtW - 2, skH - 1, cloth);
          bp.rect(P.skirtX + 1, skTop + skH - 1, P.skirtW - 2, 1, trim == null ? cloth : trim);
          if (trim != null) bp.rect(5, skTop - 1, 6, 1, trim);
        }
        if (dir === 'down') { bp.px(7, wr, IN); bp.px(8, wr + 1, IN); }
      } else {                                                 // shirt, belt and two legs
        torsoInk((sit ? wr + 1 : fr) - by); bp.rect(tx + 1, by, tw - 2, wr - by, cloth);
        if (!sit && !run && !kick) { p.rect(P.legX[0], wr, 2, fr - wr, legs); p.rect(P.legX[1], wr, 2, fr - wr, legs); }
        if (trim != null) bp.rect(5, belt, 6, 1, trim);
      }
      if (dir === 'down') {
        if (o.vest) bp.rect(7, by, 2, 11 - by, o.vest === true ? CR : o.vest);
        if (o.straps) { bp.rect(6, by, 1, 2, IN); bp.rect(9, by, 1, 2, IN); }
        if (o.apron) bp.rect(6, by + 1, 4, Math.max(1, 12 - by), CR);
      }
      if (kick) {                                              // the standing leg, then the kicking one, thin like the punching arm: knee up (frame 0), then straight out (frame 1)
        const stand = side ? (L ? fx[1] : fx[0]) : fx[0], kx = side ? (L ? fx[0] : fx[1]) : fx[1];
        if (!gown) p.rect(stand, wr, 2, fr - wr, legs);
        if (side && f === 1) { p.rect(L ? 3 : 11, wr, 2, 1, gown ? cloth : legs); p.rect(L ? 2 : 13, wr - 1, 1, 2, shoe); }             // out to the side we face, but only a little: stubby legs kick close to the body
        else if (side) { if (!gown) p.rect(kx, wr, 2, 1, legs); p.rect(L ? kx - 1 : kx + 1, wr + 1, 2, 1, shoe); }                      // the knee up, the foot tucked under
        else if (f === 0 || dir === 'up') { if (!gown) p.rect(kx, wr, 2, 1, legs); p.rect(kx, wr + 1, 2, 1, shoe); }                    // lifted (and from behind, the kick goes away from us)
        else p.rect(kx, wr, 2, 2, shoe);                                                                                                   // from the front: the foot, coming at us
      }
      // hands: hanging at the sides; pumping when running; a fist swinging when hitting
      if (hit) {
        if (side) {
          if (f === 0) { bp.px(L ? 10 : 5, by + 1, skin); bp.px(L ? 10 : 5, by + 2, skin); }                  // pulled back
          else { bp.rect(L ? 1 : 11, by + 2, 3, 1, cloth); bp.px(L ? 0 : 14, by + 2, skin); }
        } else if (f === 0) { bp.px(4, by + 2, skin); bp.rect(11, by - 1, 1, 2, skin); bp.px(12, by - 1, skin); }
        else { bp.px(4, by + 2, skin); bp.rect(11, by + 1, 2, 2, skin); bp.px(12, by + 3, skin); }
      } else if (run) {
        if (side) { const fw = L ? 3 : 12, bk = L ? 12 : 3; p.px(f === 1 ? fw : bk, by + (f === 1 ? 1 : 3), skin); }
        else { p.px(3, by + (f === 1 ? 1 : 3), skin); p.px(12, by + (f === 1 ? 3 : 1), skin); }
      } else if (sit) {
        if (side) bp.px(L ? 5 : 10, by + 2, skin); else { bp.px(4, by + 2, skin); bp.px(11, by + 2, skin); }
      } else if (side) bp.px(L ? 5 : 10, by + 2, skin); else { bp.px(4, by + 2, skin); bp.px(11, by + 2, skin); }   // hands
      // head
      if (rh || nk) { bp.rect(rh ? 5 : 4, top, rh ? 6 : 8, 1, IN); bp.rect(4, top + 1, 8, 5, IN); bp.rect(nk ? 5 : 4, top + 6, nk ? 6 : 8, 1, IN); } else bp.rect(4, top, 8, 7, IN);
      bp.rect(5, top + 1, 6, 5, skin);
      if (o.hairStyle === 'bun') bp.rect(6, top - 1, 4, 2, hair);
      if (dir === 'up') {
        bp.rect(5, top + 1, 6, 5, cover);
        if (o.scarf != null || long) bp.rect(5, top + 6, 6, 1, cover);
      } else if (dir === 'down') {
        bp.rect(5, top + 1, 6, P.hairRows, cover);
        bp.px(6, top + 3, eye); bp.px(9, top + 3, eye);
        if (o.scarf != null || long) { bp.rect(5, top + 3, 1, 3, cover); bp.rect(10, top + 3, 1, 3, cover); }
        if (o.scarf != null && !nk) { bp.px(4, top + 6, cover); bp.px(11, top + 6, cover); }
        if (o.beard) { bp.rect(5, top + 5, 6, 1, hair); bp.px(5, top + 4, hair); bp.px(10, top + 4, hair); bp.rect(6, top + 6, 4, 1, hair); bp.rect(7, top + 7, 2, 1, hair); }
      } else {
        bp.rect(5, top + 1, 6, P.hairRows, cover);
        bp.rect(L ? 8 : 5, top + 1, 3, (o.scarf != null || long) ? 5 : 3, cover);                          // the back of the head
        bp.px(L ? 6 : 9, top + 3, eye);
        if (o.scarf != null) bp.px(L ? 9 : 6, top + 6, cover);
        if (o.beard) { bp.rect(L ? 5 : 9, top + 5, 2, 1, hair); bp.px(L ? 5 : 10, top + 4, hair); bp.px(L ? 5 : 10, top + 6, hair); }
      }
      if (rh) { bp.px(5, top + 1, IN); bp.px(10, top + 1, IN); }                                           // the outline steps in at the two top corners
      // add-ons, in order: the buff and the hat first, then the style's own list, then a one-off  paint  function if a style has one
      const m = { top, bodyY: by, kid, small, side, pose, parts: P };
      if (o.buff != null) G.ADDONS.buff(bp, dir, f, m, o.buff);
      if (o.hat) G.ADDONS.hat(bp, dir, f, m, o.hat);
      (o.addons || []).forEach(a => {
        const name = Array.isArray(a) ? a[0] : a, fn = G.ADDONS[name];
        if (fn) fn(bp, dir, f, m, Array.isArray(a) ? a[1] : undefined);
      });
      if (o.paint) o.paint(bp, dir, f, m);
    }
  });
  /* The pose to show for something standing in the world: { pose, f }. The engine calls this for every character.
     A story can force a pose by setting  entity.pose  ('run' 'idle' 'sit' 'hit' 'kick'; set it back to null to let the engine choose),
     and may set  entity.poseFrame  to hold one frame. Automatic: moving at a run (hold B) shows run, moving otherwise shows
     walk, standing still shows idle (a slow blink, out of step from one character to the next). Styles with their own
     draw() only ever show walking. */
  G.poseOf = function (e) {
    const walkF = e.moving ? (e.leg ? 1 : 2) : 0;
    if (e.style.draw) return { pose: 'walk', f: walkF };
    const T = G.templateOf(e.style);
    if (T.id !== 'person') return { pose: 'walk', f: Math.min(walkF, (T.frames || 1) - 1) };   // another template: walking frames only for now
    let pose = e.pose;
    if (!pose) pose = e.moving ? (e.speed >= 3 ? 'run' : 'walk') : 'idle';
    let f;
    if (e.poseFrame != null) f = e.poseFrame;
    else if (pose === 'walk' || pose === 'run') f = walkF || (pose === 'run' ? 1 : 0);
    else if (pose === 'hit' || pose === 'kick') f = (G.tick >> 3) & 1;
    else if (pose === 'sit') f = 0;
    else f = ((G.tick + ((e.tx || 0) * 37 + (e.ty || 0) * 91)) % 200) < 6 ? 1 : 0;     // idle: a blink every few seconds
    return { pose, f };
  };
  /* ---------- sizes and footprints (stage 5) ----------
     A template declares  size: [pixelsWide, pixelsHigh]  (any size; people are 16x16)  and, optionally,
       foot: { origin: [ox, oy], blocks: [[dx, dy], ...] }
     An entity stands on a TILE (its tx, ty: the "feet" tile). origin is the pixel in the picture where that tile's top-left
     corner sits, so the picture is drawn at (tx*16 - ox, ty*16 - oy). blocks are the tiles, relative to the feet tile, that
     nobody can walk into. Default: origin [0,0], blocks [[0,0]], which is exactly how a person has always worked.
     A design picks its template with  template: 'car'  (no template means 'person'). */
  G.templateOf = style => G.TEMPLATES[(style && style.template) || 'person'] || person;
  /* size and foot may each be a function of the design, for templates whose pictures vary (a house of any width) */
  G.sizeOf = style => { const T = G.templateOf(style); return (typeof T.size === 'function' ? T.size(style) : T.size) || [16, 16]; };
  G.footOf = style => {
    const T = G.templateOf(style), f = (typeof T.foot === 'function' ? T.foot(style) : T.foot) || {};
    return { ox: (f.origin || [0, 0])[0], oy: (f.origin || [0, 0])[1], blocks: f.blocks || [[0, 0]] };
  };
  G.drawPerson = (p, dir, f, o, pose) => person.draw(p, dir, f, o, pose);
  G.drawDetailed = G.drawPerson;                              // the old name, kept so nothing breaks
})();
