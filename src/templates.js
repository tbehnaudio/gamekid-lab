/* templates.js - ENGINE. A template is a recipe for one kind of picture: named parts with sizes, and a draw
   function that builds the picture from them. A DESIGN is a template plus its own values (colors, hair, a hat...).
   Edit a template's parts or code and every design made from it changes at once.

   Right now there is one template, PERSON (16x16, four directions, three walking frames). The plan for more
   (poses, sizes, buildings, nature) is in DESIGN.md, "Templates: the plan".

   A person design is a character style (G.STYLES in a story). It may set:
     hair, skin, cloth, legs, shoes, trim (sash, belt and hem), hairStyle ('short' 'long' 'bun'), beard,
     scarf (a head covering color), skirt (a long garment), vest, straps, apron, kid, small,
     hat: { kind: 'crown' | 'cone' | 'cap', color },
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
     A story registers its own add-ons in its art file; the 'hat' add-on lives here because several stories use it. */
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

  /* ================= PERSON ================= */
  const person = G.defineTemplate('person', {
    id: 'person', size: [16, 16], dirs: ['down', 'up', 'left', 'right'], frames: 3,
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
      hairRows: 2                                // how deep the hair sits on the forehead
    },
    draw(p, dir, f, o) {
      const P = person.parts;
      const small = !!o.small, kid = !!o.kid || small;
      const top = small ? P.headTop.small : (kid ? P.headTop.kid : P.headTop.adult);
      const hair = o.hair == null ? WN : o.hair, skin = o.skin == null ? PE : o.skin, cloth = o.cloth == null ? PW : o.cloth;
      const legs = o.legs == null ? IN : o.legs, shoe = o.shoes == null ? WN : o.shoes;
      const trim = o.trim == null ? null : o.trim;               // no sash, belt or hem unless the style asks for one
      const cover = o.scarf == null ? hair : o.scarf, side = dir === 'left' || dir === 'right', L = dir === 'left';
      const by = top + P.headToBody, long = o.hairStyle === 'long';
      const tx = P.torsoX, tw = P.torsoW, wr = P.waistRow, fr = P.footRow;
      // feet: both down when standing, one at a time when walking
      const fx = side ? P.legXSide : P.legX;
      if (f !== 2) p.rect(fx[0], fr, 2, 1, shoe);
      if (f !== 1) p.rect(fx[1], fr, 2, 1, shoe);
      if (o.skirt) {                                           // a long garment: shoulders, a wider skirt, sash and hem
        p.rect(tx, by, tw, wr - by, IN); p.rect(tx + 1, by, tw - 2, wr - by, cloth);
        p.rect(P.skirtX, P.skirtTop, P.skirtW, P.skirtH, IN); p.rect(P.skirtX + 1, P.skirtTop, P.skirtW - 2, P.skirtH - 1, cloth);
        p.rect(P.skirtX + 1, P.skirtTop + P.skirtH - 1, P.skirtW - 2, 1, trim == null ? cloth : trim);
        if (trim != null) p.rect(5, P.skirtTop - 1, 6, 1, trim);
        if (dir === 'down') { p.px(7, wr, IN); p.px(8, wr + 1, IN); }
      } else {                                                 // shirt, belt and two legs
        p.rect(tx, by, tw, fr - by, IN); p.rect(tx + 1, by, tw - 2, wr - by, cloth);
        p.rect(P.legX[0], wr, 2, fr - wr, legs); p.rect(P.legX[1], wr, 2, fr - wr, legs);
        if (trim != null) p.rect(5, P.beltRow, 6, 1, trim);
      }
      if (dir === 'down') {
        if (o.vest) p.rect(7, by, 2, 11 - by, o.vest === true ? CR : o.vest);
        if (o.straps) { p.rect(6, by, 1, 2, IN); p.rect(9, by, 1, 2, IN); }
        if (o.apron) p.rect(6, by + 1, 4, Math.max(1, 12 - by), CR);
      }
      if (side) p.px(L ? 5 : 10, by + 2, skin); else { p.px(4, by + 2, skin); p.px(11, by + 2, skin); }   // hands
      // head
      p.rect(4, top, 8, 7, IN); p.rect(5, top + 1, 6, 5, skin);
      if (o.hairStyle === 'bun') p.rect(6, top - 1, 4, 2, hair);
      if (dir === 'up') {
        p.rect(5, top + 1, 6, 5, cover);
        if (o.scarf != null || long) p.rect(5, top + 6, 6, 1, cover);
      } else if (dir === 'down') {
        p.rect(5, top + 1, 6, P.hairRows, cover);
        p.px(6, top + 3, IN); p.px(9, top + 3, IN);
        if (o.scarf != null || long) { p.rect(5, top + 3, 1, 3, cover); p.rect(10, top + 3, 1, 3, cover); }
        if (o.scarf != null) { p.px(4, top + 6, cover); p.px(11, top + 6, cover); }
        if (o.beard) { p.rect(5, top + 5, 6, 1, hair); p.px(5, top + 4, hair); p.px(10, top + 4, hair); p.rect(6, top + 6, 4, 1, hair); p.rect(7, top + 7, 2, 1, hair); }
      } else {
        p.rect(5, top + 1, 6, P.hairRows, cover);
        p.rect(L ? 8 : 5, top + 1, 3, (o.scarf != null || long) ? 5 : 3, cover);                          // the back of the head
        p.px(L ? 6 : 9, top + 3, IN);
        if (o.scarf != null) p.px(L ? 9 : 6, top + 6, cover);
        if (o.beard) { p.rect(L ? 5 : 9, top + 5, 2, 1, hair); p.px(L ? 5 : 10, top + 4, hair); p.px(L ? 5 : 10, top + 6, hair); }
      }
      // add-ons, in order: the hat first, then the style's own list, then a one-off  paint  function if a style has one
      const m = { top, bodyY: by, kid, small, side, parts: P };
      if (o.hat) G.ADDONS.hat(p, dir, f, m, o.hat);
      (o.addons || []).forEach(a => {
        const name = Array.isArray(a) ? a[0] : a, fn = G.ADDONS[name];
        if (fn) fn(p, dir, f, m, Array.isArray(a) ? a[1] : undefined);
      });
      if (o.paint) o.paint(p, dir, f, m);
    }
  });
  G.drawPerson = (p, dir, f, o) => person.draw(p, dir, f, o);
  G.drawDetailed = G.drawPerson;                              // the old name, kept so nothing breaks
})();
