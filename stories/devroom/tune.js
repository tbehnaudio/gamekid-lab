/* tune.js - STORY (Dev Room). The painter's TEMPLATES screen: change a template's numbers (head height, shoulders, feet...)
   and watch every design made from it change at once, in any pose. Opened from the painter's menu: TEMPLATES...
   The numbers are saved like pictures (records named template/<id>/<part>, see src/templates.js) so everyone sees them in the room,
   and tools/pull_sprites.js copies them into art/drawn.js.
   Keys: up and down choose a number, left and right change it, {A} next pose, {B} next way it faces, {MENU} menu.
   Mouse or finger: tap a row, tap < or > to change it, tap the picture to turn it, tap a design, tap a button. */
(function () {
  'use strict';
  const G = window.G, C = G.C, E = G.editor;
  const POSES = ['walk', 'run', 'idle', 'sit', 'hit', 'kick'], FACES = ['down', 'left', 'up', 'right'];
  const SEQ = { walk: [1, 0, 2, 0], run: [1, 2], idle: [0, 0, 0, 0, 0, 1], sit: [0], hit: [0, 1], kick: [0, 1] };   // the frames each pose plays, in order
  const ROWS = 7, ROW = 9, LX = 2, LY = 13, BUTTONS = ['POSE', 'FACE', 'WHO', 'SAVE', 'MENU'];

  let tid = 'person', parts = [], sel = 0, top = 0, focus = 0, pose = 'walk', face = 'down', si = 0, di = 0;
  const unsaved = new Set(), cache = new Map();

  const blit = (cv, x, y, w, h) => { const was = G.ctx.imageSmoothingEnabled; G.ctx.imageSmoothingEnabled = false; G.ctx.drawImage(cv, x, y, w, h); G.ctx.imageSmoothingEnabled = was; };
  const checker = (x, y, w, h, s) => { for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) G.rect(x + i, y + j, Math.min(s, w - i), Math.min(s, h - j), ((i + j) / s) & 1 ? C.LV : C.CR); };
  const inside = (x, y, a, b, w, h) => x >= a && y >= b && x < a + w && y < b + h;
  const cur = p => { const n = parseInt(G.DRAWN[p.key], 10); return isNaN(n) ? p.def : n; };

  /* the designs of a story that are made from the template: the painter's list, minus animals, ships and anything with its own painter */
  const designs = s => (E.api.catOf(s) || []).filter(e => tid === 'person' ? e.group === 'PEOPLE' && e.style && !e.style.draw : e.group === 'WORLD' && e.style && e.style.template === tid);
  const templates = () => Object.keys(G.TEMPLATES).filter(id => G.TEMPLATES[id].parts && Object.keys(G.TEMPLATES[id].parts).length).sort((x, y) => (x === 'person' ? -1 : y === 'person' ? 1 : 0));
  const picSize = (c, box) => { const k = Math.min(box / c.width, box / c.height), n = k >= 1 ? Math.floor(k) : k; return [Math.round(c.width * n), Math.round(c.height * n)]; };
  const stories = () => E.api.stories.filter(s => !s.dynamic && !s.all);

  /* the painter keeps each story's page in a hidden frame; their copy of the numbers must follow ours */
  function push() {
    cache.clear();
    stories().forEach(s => {
      const w = s.win; if (!w || w === window || !w.G) return;
      Object.keys(w.G.DRAWN).filter(k => /^template\//.test(k)).forEach(k => { delete w.G.DRAWN[k]; });
      Object.keys(G.DRAWN).filter(k => /^template\//.test(k)).forEach(k => { w.G.DRAWN[k] = G.DRAWN[k]; });
      if (w.G.forgetPainted) w.G.forgetPainted();
    });
  }
  E.tuneRefresh = () => { if (E.sub) push(); };

  function setPart(p, v) {
    v = Math.max(-9, Math.min(99, v));
    G.setDrawn(p.key, v === p.def ? null : String(v)); unsaved.add(p.key); push();
  }
  function save() {
    if (!unsaved.size) { G.toast('NOTHING NEW TO SAVE'); return; }
    const n = unsaved.size;
    unsaved.forEach(k => E.api.put(k, G.DRAWN[k] || ''));
    unsaved.clear(); G.toast('SAVED ' + n + ' (EVERYONE SEES IT)');
  }

  function sprite(s, e, f) {                                  // the template's own picture (never a hand-drawn one) of this design right now
    const k = tid + '|' + s.id + '|' + e.id + '|' + pose + '|' + face + '|' + f;
    if (!cache.has(k)) { const w = s.win && s.win.G ? s.win.G : G; cache.set(k, w.rawSprite(e.style, tid === 'person' ? face : 'down', tid === 'person' ? f : 0, tid === 'person' ? pose : 'walk')); }
    return cache.get(k);
  }
  const frameNow = () => { const q = SEQ[pose], step = pose === 'run' || pose === 'hit' || pose === 'kick' ? 3 : 4; return q[(G.tick >> step) % q.length]; };

  function arrows(label, x, y, w, on) {
    G.rect(x, y, w, 10, on ? C.AM : C.PW); G.text('<', x + 2, y + 1, C.IN); G.text('>', x + w - 8, y + 1, C.IN);
    G.text(label, x + ((w - label.length * 6) >> 1), y + 1, on ? C.IN : C.CR);
  }

  function draw() {
    const ss = stories(), s = ss[si], list = s ? designs(s) : [], e = list[Math.min(di, list.length - 1)];
    G.rect(0, 0, 160, 144, C.LV);
    G.rect(0, 0, 160, 11, C.IN); G.text(tid.toUpperCase(), 3, 2, C.CR); G.text('<>', 3 + tid.length * 6 + 3, 2, C.PW);
    G.text(unsaved.size ? unsaved.size + ' UNSAVED' : '', 84, 2, unsaved.size ? C.AM : C.PW); G.text('BACK', 126, 2, C.AM);
    // the numbers
    for (let r = 0; r < ROWS; r++) {
      const i = top + r; if (i >= parts.length) break;
      const p = parts[i], y = LY + r * ROW, on = focus === 0 && i === sel, v = cur(p), changed = v !== p.def;
      G.rect(LX, y, 84, ROW, on ? C.AM : C.CR);
      G.text(p.label, LX + 2, y + 1, C.IN);
      G.text('<', LX + 62, y + 1, on ? C.IN : C.PW); G.text(String(v), LX + 69, y + 1, changed ? C.RB : C.IN); G.text('>', LX + 77, y + 1, on ? C.IN : C.PW);
    }
    if (parts.length > ROWS) { const h = Math.max(6, Math.round(ROWS * ROW * ROWS / parts.length)), y0 = LY + Math.round((ROWS * ROW - h) * top / (parts.length - ROWS)); G.rect(87, LY, 2, ROWS * ROW, C.PW); G.rect(87, y0, 2, h, C.IN); }
    // the picture, big, and its name
    G.rect(90, 13, 68, 63, C.IN); checker(91, 14, 66, 61, 4);
    if (e) { const c = sprite(s, e, frameNow()), z = tid === 'person' ? [48, 48] : picSize(c, 48); blit(c, 124 - (z[0] >> 1), 15 + ((48 - z[1]) >> 1), z[0], z[1]); }
    G.rect(91, 64, 66, 11, C.IN); G.text((tid === 'person' ? pose + ' ' + face : (e ? G.sizeOf(e.style).join('X') + ' DOTS' : 'ONE PICTURE')).toUpperCase(), 93, 66, C.CR);
    // the designs
    arrows(s ? s.name : '', 4, 80, 152, focus === 1);
    if (!s || !E.api.catOf(s)) G.textCenter(s && s.err ? s.err : 'LOADING...', 100, C.IN);
    else if (!list.length) G.textCenter(tid === 'person' ? 'NO PEOPLE HERE' : 'NONE HERE: TRY ANOTHER STORY', 100, C.PW);
    else {
      const per = 8, pg = Math.floor(di / per);
      for (let k = 0; k < per; k++) {
        const i = pg * per + k; if (i >= list.length) break;
        const x = 4 + k * 19, y = 93;
        G.rect(x - 1, y - 1, 18, 18, focus === 2 && i === di ? C.AM : C.PW); G.rect(x, y, 16, 16, C.CR);
        const c = sprite(s, list[i], frameNow()), z = picSize(c, 16); blit(c, x + ((16 - z[0]) >> 1), y + ((16 - z[1]) >> 1), z[0], z[1]);
      }
      if (e) { G.text(e.label.slice(0, 16), 4, 113, C.IN); G.text((di + 1) + '/' + list.length, 118, 113, C.PW); }
    }
    BUTTONS.forEach((b, i) => {
      const x = 2 + i * 31, label = b;
      G.rect(x, 128, 30, 13, C.IN); G.rect(x + 1, 129, 28, 11, b === 'SAVE' && unsaved.size ? C.AM : C.RO);
      G.text(label, x + ((30 - label.length * 6) >> 1), 131, C.IN);
    });
  }

  const nextPose = d => { pose = POSES[(POSES.indexOf(pose) + d + POSES.length) % POSES.length]; cache.clear(); };
  const nextFace = d => { face = FACES[(FACES.indexOf(face) + d + FACES.length) % FACES.length]; cache.clear(); };
    function nextTemplate(d) {
    const ts = templates(); tid = ts[(ts.indexOf(tid) + d + ts.length) % ts.length];
    parts = G.partList(tid); sel = 0; top = 0; di = 0; cache.clear();
    const ss = stories(), has = ss.findIndex(s => designs(s).length); if (has >= 0 && !designs(ss[si]).length) si = has;     // jump to a story that has some
  }
  const nextDesign = d => { const s = stories()[si], n = s ? designs(s).length : 0; if (n) di = (di + d + n) % n; };
  function nextStory(d) { const ss = stories(); si = (si + d + ss.length) % ss.length; di = 0; E.api.loadCat(E.api.stories.indexOf(ss[si])); cache.clear(); }
  function pick(i) { sel = Math.max(0, Math.min(parts.length - 1, i)); if (sel < top) top = sel; if (sel >= top + ROWS) top = sel - ROWS + 1; }

  function key(b) {
    if (b === 'up') { if (focus === 0) { if (sel > 0) pick(sel - 1); } else focus--; }
    else if (b === 'down') { if (focus === 0) { if (sel < parts.length - 1) pick(sel + 1); else focus = 1; } else if (focus < 2) focus++; }
    else if (b === 'left' || b === 'right') {
      const d = b === 'left' ? -1 : 1;
      if (focus === 0) setPart(parts[sel], cur(parts[sel]) + d); else if (focus === 1) nextStory(d); else nextDesign(d);
    }
    else if (b === 'a') nextPose(1);
    else if (b === 'b') nextFace(1);
  }

  let back = false;
  async function menu() {
    const rows = [['tpl', 'NEXT TEMPLATE'], ['pose', 'NEXT POSE'], ['face', 'TURN AROUND'], ['part', 'RESET THIS NUMBER'], ['all', 'RESET ALL NUMBERS'], ['save', 'SAVE'], ['back', 'BACK TO LIST'], ['close', 'CLOSE MENU']];
    const i = await G.ask(rows.map(r => r[1]), { x: 20, y: 20, w: 130 });
    const id = i < 0 ? 'close' : rows[i][0];
    if (id === 'tpl') nextTemplate(1); else if (id === 'pose') nextPose(1); else if (id === 'face') nextFace(1);
    else if (id === 'part') setPart(parts[sel], parts[sel].def);
    else if (id === 'all') { parts.forEach(p => { if (G.DRAWN[p.key] != null) { G.setDrawn(p.key, null); unsaved.add(p.key); } }); push(); G.toast('BACK TO THE CODE NUMBERS'); }
    else if (id === 'save') save();
    else if (id === 'back') await leave();
  }
  async function leave() {
    if (unsaved.size) {
      const i = await G.ask(['SAVE AND GO BACK', 'GO BACK, KEEP UNSAVED', 'STAY'], { x: 20, y: 50, w: 130 });
      if (i === 0) save(); else if (i !== 1) return;
    }
    back = true;
  }

  let busy = false;
  const at = ev => { const r = G.cv.getBoundingClientRect(); return [(ev.clientX - r.left) * G.W / r.width, (ev.clientY - r.top) * G.H / r.height]; };
  async function tap(x, y) {
    const s = stories()[si], list = s ? designs(s) : [];
    if (inside(x, y, 0, 0, 3 + tid.length * 6 + 18, 11)) nextTemplate(1);
    else if (inside(x, y, 120, 0, 32, 11)) { busy = true; try { await leave(); } finally { busy = false; } }
    else if (inside(x, y, LX, LY, 84, ROWS * ROW)) {
      const i = top + Math.floor((y - LY) / ROW); if (i >= parts.length) return;
      focus = 0; pick(i);
      if (x >= LX + 60 && x < LX + 68) setPart(parts[i], cur(parts[i]) - 1); else if (x >= LX + 75) setPart(parts[i], cur(parts[i]) + 1);
    }
    else if (inside(x, y, 90, 13, 68, 63)) nextFace(1);
    else if (inside(x, y, 4, 80, 152, 10)) { focus = 1; nextStory(x < 80 ? -1 : 1); }
    else if (inside(x, y, 4, 93, 152, 17) && list.length) { const i = Math.floor(di / 8) * 8 + Math.floor((x - 4) / 19); if (i < list.length) { focus = 2; di = i; } }
    else if (inside(x, y, 0, 128, 160, 13)) {
      const b = BUTTONS[Math.floor((x - 2) / 31)];
      if (b === 'POSE') nextPose(1); else if (b === 'FACE') nextFace(1); else if (b === 'DESIGN') nextDesign(1); else if (b === 'SAVE') save();
      else if (b === 'MENU') { busy = true; try { await menu(); } finally { busy = false; } }
    }
  }
  const onDown = ev => { if (!E.sub || busy || G.listUI) return; ev.preventDefault(); const [x, y] = at(ev); tap(x, y); };
  const overlay = () => { if (E.sub) draw(); };
  G.overlays.push(overlay);

  /* opened from the painter's menu (the painter is waiting on us: its loop is paused while we run) */
  E.tune = async function () {
    parts = G.partList(tid); sel = 0; top = 0; focus = 0; back = false; busy = false; di = 0; cache.clear();
    const ss = stories(), here = ss.findIndex(s => s.id === (G.story && G.story.id)); si = here < 0 ? 0 : here;
    ss.forEach(s => E.api.loadCat(E.api.stories.indexOf(s)));
    E.sub = true; G.input.clear(); push();
    G.cv.addEventListener('pointerdown', onDown);
    try {
      while (!back && E.on) {
        await G.frame();
        if (busy) continue;
        const b = G.input.pop();
        if (b === 'start') { busy = true; try { await menu(); } finally { busy = false; G.input.clear(); } continue; }
        if (b) key(b);
      }
    } finally {
      E.sub = false; G.cv.removeEventListener('pointerdown', onDown); G.input.clear();
    }
  };
  E.tuneState = () => ({ sel, focus, pose, face, si, di, unsaved: unsaved.size, parts: parts.length });
})();
