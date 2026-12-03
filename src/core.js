/* core.js - canvas, bitmap font, input, audio, save, frame clock */
(function () {
  'use strict';
  const G = window.G = window.G || {};

  G.W = 160; G.H = 144; G.T = 16;
  /* The 16 colors (G.PAL) and their names (G.C) live in src/palette.js. */

  /* ---------- canvas ---------- */
  const cv = document.getElementById('screen');
  cv.width = G.W; cv.height = G.H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });   // read back each frame by a story's color filter, if it has one
  ctx.imageSmoothingEnabled = false;
  G.cv = cv; G.ctx = ctx;

  G.painter = function (c) {
    return {
      rect(x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = G.PAL[col]; c.fillRect(x, y, w, h); },
      px(x, y, col) { c.fillStyle = G.PAL[col]; c.fillRect(x, y, 1, 1); },
      disc(cx, cy, r, col) {
        c.fillStyle = G.PAL[col];
        for (let dy = -r; dy <= r; dy++) {
          const v = r * r + r * 0.8 - dy * dy;
          if (v < 0) continue;
          const half = Math.floor(Math.sqrt(v));
          c.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
        }
      }
    };
  };
  const P = G.painter(ctx);
  G.rect = (x, y, w, h, c) => P.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c);
  G.px = (x, y, c) => P.px(Math.round(x), Math.round(y), c);
  G.disc = (x, y, r, c) => P.disc(Math.round(x), Math.round(y), r, c);
  G.clear = (c) => G.rect(0, 0, G.W, G.H, c);

  G.makeCanvas = function (w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    return { c, x, p: G.painter(x) };
  };

  function fit() {
    const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    const padH = (coarse ? 150 : 0) + (G.reserveH || 0);     // a page can reserve room under the screen (the Dev Room's chat dock)
    const s = Math.max(1, Math.floor(Math.min(innerWidth / G.W, (innerHeight - padH) / G.H)));
    cv.style.width = (G.W * s) + 'px';
    cv.style.height = (G.H * s) + 'px';
  }
  addEventListener('resize', fit); fit();

  /* ---------- 5x8 bitmap font (6x8 cell) ---------- */
  const GL = {
    'A': '.###./#...#/#...#/#####/#...#/#...#/#...#',
    'B': '####./#...#/#...#/####./#...#/#...#/####.',
    'C': '.###./#...#/#..../#..../#..../#...#/.###.',
    'D': '####./#...#/#...#/#...#/#...#/#...#/####.',
    'E': '#####/#..../#..../####./#..../#..../#####',
    'F': '#####/#..../#..../####./#..../#..../#....',
    'G': '.###./#...#/#..../#.###/#...#/#...#/.###.',
    'H': '#...#/#...#/#...#/#####/#...#/#...#/#...#',
    'I': '.###./..#../..#../..#../..#../..#../.###.',
    'J': '..###/...#./...#./...#./...#./#..#./.##..',
    'K': '#...#/#..#./#.#../##.../#.#../#..#./#...#',
    'L': '#..../#..../#..../#..../#..../#..../#####',
    'M': '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
    'N': '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
    'O': '.###./#...#/#...#/#...#/#...#/#...#/.###.',
    'P': '####./#...#/#...#/####./#..../#..../#....',
    'Q': '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
    'R': '####./#...#/#...#/####./#.#../#..#./#...#',
    'S': '.####/#..../#..../.###./....#/....#/####.',
    'T': '#####/..#../..#../..#../..#../..#../..#..',
    'U': '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
    'V': '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
    'W': '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
    'X': '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
    'Y': '#...#/#...#/.#.#./..#../..#../..#../..#..',
    'Z': '#####/....#/...#./..#../.#.../#..../#####',
    'a': '...../...../.###./....#/.####/#...#/.####',
    'b': '#..../#..../####./#...#/#...#/#...#/####.',
    'c': '...../...../.###./#..../#..../#...#/.###.',
    'd': '....#/....#/.####/#...#/#...#/#...#/.####',
    'e': '...../...../.###./#...#/#####/#..../.###.',
    'f': '..##./.#..#/.#.../###../.#.../.#.../.#...',
    'g': '...../...../.####/#...#/#...#/.####/....#/.###.',
    'h': '#..../#..../####./#...#/#...#/#...#/#...#',
    'i': '..#../...../.##../..#../..#../..#../.###.',
    'j': '...#./...../..##./...#./...#./...#./#..#./.##..',
    'k': '#..../#..../#..#./#.#../##.../#.#../#..#.',
    'l': '.##../..#../..#../..#../..#../..#../.###.',
    'm': '...../...../##.#./#.#.#/#.#.#/#...#/#...#',
    'n': '...../...../####./#...#/#...#/#...#/#...#',
    'o': '...../...../.###./#...#/#...#/#...#/.###.',
    'p': '...../...../####./#...#/#...#/####./#..../#....',
    'q': '...../...../.####/#...#/#...#/.####/....#/....#',
    'r': '...../...../#.##./##..#/#..../#..../#....',
    's': '...../...../.####/#..../.###./....#/####.',
    't': '.#.../.#.../###../.#.../.#.../.#..#/..##.',
    'u': '...../...../#...#/#...#/#...#/#..##/.##.#',
    'v': '...../...../#...#/#...#/#...#/.#.#./..#..',
    'w': '...../...../#...#/#...#/#.#.#/#.#.#/.#.#.',
    'x': '...../...../#...#/.#.#./..#../.#.#./#...#',
    'y': '...../...../#...#/#...#/#...#/.####/....#/.###.',
    'z': '...../...../#####/...#./..#../.#.../#####',
    '0': '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
    '1': '..#../.##../..#../..#../..#../..#../.###.',
    '2': '.###./#...#/....#/...#./..#../.#.../#####',
    '3': '.###./#...#/....#/..##./....#/#...#/.###.',
    '4': '...#./..##./.#.#./#..#./#####/...#./...#.',
    '5': '#####/#..../####./....#/....#/#...#/.###.',
    '6': '..##./.#.../#..../####./#...#/#...#/.###.',
    '7': '#####/....#/...#./..#../.#.../.#.../.#...',
    '8': '.###./#...#/#...#/.###./#...#/#...#/.###.',
    '9': '.###./#...#/#...#/.####/....#/...#./.##..',
    ' ': '...../...../...../...../...../...../.....',
    '.': '...../...../...../...../...../...../..#..',
    ',': '...../...../...../...../...../..#../..#../.#...',
    '!': '..#../..#../..#../..#../..#../...../..#..',
    '?': '.###./#...#/....#/...#./..#../...../..#..',
    "'": '..#../..#../.#.../...../...../...../.....',
    '"': '.#.#./.#.#./...../...../...../...../.....',
    ':': '...../...../..#../...../...../..#../.....',
    ';': '...../...../..#../...../...../..#../..#../.#...',
    '-': '...../...../...../.###./...../...../.....',
    '_': '...../...../...../...../...../...../...../#####',
    '(': '...#./..#../.#.../.#.../.#.../..#../...#.',
    ')': '.#.../..#../...#./...#./...#./..#../.#...',
    '/': '....#/....#/...#./..#../.#.../#..../#....',
    '&': '.##../#..#./#.#../.#.../#.#.#/#..#./.##.#',
    '*': '...../#.#.#/.###./#####/.###./#.#.#/.....',
    '+': '...../..#../..#../#####/..#../..#../.....',
    '=': '...../...../#####/...../#####/...../.....',
    '%': '##..#/##..#/...#./..#../.#.../#..##/#..##',
    '>': '#..../.#.../..#../...#./..#../.#.../#....',
    '<': '....#/...#./..#../.#.../..#../...#./....#',
    '[': '.###./.#.../.#.../.#.../.#.../.#.../.###.',
    ']': '.###./...#./...#./...#./...#./...#./.###.'
  };
  const CHARS = Object.keys(GL);
  const CHAR_IDX = {};
  CHARS.forEach((ch, i) => { CHAR_IDX[ch] = i; });
  G.FONT_CHARS = CHARS.join('');

  const sheets = [];
  (function buildFont() {
    for (let col = 0; col < 16; col++) {
      const s = G.makeCanvas(CHARS.length * 6, 8);
      CHARS.forEach((ch, i) => {
        const rows = GL[ch].split('/');
        while (rows.length < 8) rows.push('.....');
        for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
          if (rows[y][x] === '#') s.p.px(i * 6 + x, y, col);
        }
      });
      sheets.push(s.c);
    }
  })();
  G.fontSheets = sheets;

  /* Button names in text. A story writes {A}, {B}, {MENU} or {MOVE} in any text it shows, and the player
     sees the name that fits how they are playing right now: on a touch screen the buttons are called
     A, B, MENU and STICK; on a keyboard they are the keys Z, X, ESC and ARROWS. It follows whichever
     was used last, so it is right on a laptop with a touch screen too. G.btn('a') gives one name.
     {A2} and {B2} name the two extra buttons of a story that has them (src/pad.js): A2 and B2 on a touch screen, Q and E on a keyboard. */
  const BTN = { touch: { A: 'A', B: 'B', A2: 'A2', B2: 'B2', MENU: 'MENU', MOVE: 'STICK' }, keys: { A: 'Z', B: 'X', A2: 'Q', B2: 'E', MENU: 'ESC', MOVE: 'ARROWS' } };
  G.btn = name => { const m = BTN[G.input && G.input.mode ? G.input.mode() : 'keys'], n = String(name).toUpperCase(), cap = (G.input && G.input.capFor && /^(A|B|A2|B2)$/.test(n)) ? G.input.capFor(n).toUpperCase() : n; return m[cap] || String(name); };
  G.sanitize = function (s) {
    s = String(s);
    if (s.indexOf('{') >= 0) s = s.replace(/\{(A2|B2|A|B|MENU|MOVE)\}/g, (m, k) => G.btn(k));
    return s
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/…/g, '...');
  };

  G.textWidth = (s) => s.length * 6;

  G.text = function (str, x, y, col) {
    str = G.sanitize(str);
    const sh = sheets[col == null ? 3 : col];
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < str.length; i++) {
      let idx = CHAR_IDX[str[i]];
      if (idx === undefined) idx = CHAR_IDX['?'];
      ctx.drawImage(sh, idx * 6, 0, 6, 8, x + i * 6, y, 6, 8);
    }
    return str.length * 6;
  };

  G.textBig = function (str, x, y, col, scale) {
    str = G.sanitize(str);
    const sh = sheets[col == null ? 3 : col];
    for (let i = 0; i < str.length; i++) {
      let idx = CHAR_IDX[str[i]];
      if (idx === undefined) idx = CHAR_IDX['?'];
      ctx.drawImage(sh, idx * 6, 0, 6, 8, Math.round(x + i * 6 * scale), Math.round(y), 6 * scale, 8 * scale);
    }
  };

  G.textCenter = function (str, y, col, scale) {
    scale = scale || 1;
    const w = G.sanitize(str).length * 6 * scale - scale;
    const x = Math.floor((G.W - w) / 2);
    if (scale === 1) G.text(str, x, y, col); else G.textBig(str, x, y, col, scale);
  };

  /* word-wrap into lines of at most n characters. "\n" forces a break. */
  G.wrap = function (text, n) {
    text = G.sanitize(text);
    const out = [];
    text.split('\n').forEach(par => {
      if (par === '') { out.push(''); return; }
      let line = '';
      par.split(' ').forEach(word => {
        while (word.length > n) {
          if (line) { out.push(line); line = ''; }
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        if (!line) line = word;
        else if ((line + ' ' + word).length <= n) line += ' ' + word;
        else { out.push(line); line = word; }
      });
      out.push(line);
    });
    return out;
  };

  G.VERSION = 'v1.3';

  /* split text into dialog pages (arrays of lines). Pages break between sentences,
     never inside one, unless a single sentence is longer than a page. */
  G.paginate = function (text, n, rows) {
    text = G.sanitize(text);
    const pages = [];
    text.split('\n').forEach(par => {
      const raw = par.split(/(?<=[.!?]["']?)\s+(?=[A-Z"'(])/);
      const sents = [];
      raw.forEach(piece => {
        const last = sents[sents.length - 1];
        if (last !== undefined && /\b(Mr|Mrs|Dr|St|Jr|Ms)\.$/.test(last)) sents[sents.length - 1] = last + ' ' + piece;
        else sents.push(piece);
      });
      let cur = '';
      sents.forEach(snt => {
        const cand = cur ? cur + ' ' + snt : snt;
        if (G.wrap(cand, n).length <= rows) cur = cand;
        else { if (cur) pages.push(cur); cur = snt; }
      });
      if (cur || !pages.length) pages.push(cur);
    });
    const out = [];
    pages.forEach(pg => {
      const lines = G.wrap(pg, n);
      for (let i = 0; i < lines.length; i += rows) out.push(lines.slice(i, i + rows));
    });
    return out.length ? out : [['']];
  };

  /* ---------- frame clock ---------- */
  G.tick = 0;
  const waiters = [];
  G.frame = () => new Promise(res => waiters.push(res));
  G.flushFrame = () => { const w = waiters.splice(0); w.forEach(r => r()); };
  G.wait = async (n) => { for (let i = 0; i < n; i++) await G.frame(); };

  /* ---------- input ---------- */
  G.input = (function () {
    const map = {
      arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
      z: 'a', ' ': 'a', enter: 'a',
      x: 'b', b: 'b', backspace: 'b', shift: 'b',      // the B key is B too: screens say "B", so B must work
      escape: 'start', m: 'start', tab: 'start'
    };
    const DIRS = ['up', 'down', 'left', 'right'];
    /* SWAPPED BUTTONS (Tom, 2026-12-02: "can we add remapping to the core engine?"). A player may swap what two of the
       buttons A, B, A2, B2 do, on this device, for this page (the arrange bar's SWAP, src/pad.js). The swap happens here,
       the moment a button goes down, so everything after (the world, menus, dialogs, stories) only ever sees the button
       the player MEANT. Nothing is swapped unless the player asks: with no swap, every press is exactly as before.
       Text names follow it too: {A} names whichever cap now does A (G.btn, below). */
    const SWAPS = ['a', 'b', 'a2', 'b2'], SWAP_KEY = 'gamekid-lab-swap-' + ((typeof location !== 'undefined' && location.pathname.split('/').pop()) || 'page');
    let swap = {}; try { swap = JSON.parse(localStorage.getItem(SWAP_KEY) || '{}') || {}; } catch (e) { swap = {}; }
    const meant = btn => (SWAPS.indexOf(btn) >= 0 && SWAPS.indexOf(swap[btn]) >= 0) ? swap[btn] : btn;
    const down = new Map(), count = {};                // count: how many times each button has gone down (a press shorter than a frame still counts)
    let queue = [];
    let mode = (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 'touch' : 'keys';   // how this person is playing
    function press(src, btn) {
      mode = src.charAt(0) === 'k' ? 'keys' : 'touch';
      btn = meant(btn);
      if (down.has(src)) return;
      down.set(src, btn); count[btn] = (count[btn] || 0) + 1;
      queue.push(btn); if (queue.length > 10) queue.shift();
      if (G.audio) G.audio.init();
    }
    function release(src) { down.delete(src); }
    addEventListener('keydown', e => {
      const tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;     // typing in a page field is not game input
      const k = (e.key || '').toLowerCase();
      const b = map[k];
      if (!b) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat) press('k:' + k, b);
    });
    addEventListener('keyup', e => release('k:' + (e.key || '').toLowerCase()));
    addEventListener('blur', () => down.clear());
    return {
      press, release,
      mode() { return mode; },
      presses(b) { return count[b] || 0; },
      swaps() { return Object.assign({}, swap); },                                  // { physical: meant } for the swapped ones only
      setSwaps(m) {                                                                  // a full new set; anything that is not a clean swap is dropped
        const out = {}; Object.keys(m || {}).forEach(k => { const v = m[k]; if (SWAPS.indexOf(k) >= 0 && SWAPS.indexOf(v) >= 0 && k !== v) out[k] = v; });
        const keys = Object.keys(out).sort().join(), vals = Object.keys(out).map(k => out[k]).sort().join(); if (keys !== vals) return false;   // each cap does one job, and every job has a cap
        swap = out; down.clear(); queue = [];
        try { if (Object.keys(swap).length) localStorage.setItem(SWAP_KEY, JSON.stringify(swap)); else localStorage.removeItem(SWAP_KEY); } catch (e) { /* kept for this visit */ }
        return true;
      },
      capFor(b) { b = String(b).toLowerCase(); const k = SWAPS.find(p => meant(p) === b); return k || b; },   // which cap now does b
      swapTwo(x, y) { const s2 = {}; SWAPS.forEach(p => { s2[p] = meant(p); }); const t = s2[x]; s2[x] = s2[y]; s2[y] = t; const out = {}; SWAPS.forEach(p => { if (s2[p] !== p) out[p] = s2[p]; }); return this.setSwaps(out); },
      held(b) { for (const v of down.values()) if (v === b) return true; return false; },
      heldDir() { let d = null; for (const v of down.values()) if (DIRS.includes(v)) d = v; return d; },
      heldDirs() { const l = []; for (const v of down.values()) if (DIRS.includes(v) && !l.includes(v)) l.push(v); return l; },   // every direction held, oldest first (for stories that walk eight ways)
      pop() { return queue.shift() || null; },
      clear() { queue = []; },
      keepOnly(btns) { queue = queue.filter(b => btns.includes(b)); }
    };
  })();

  /* touch pad */
  (function () {
    const pad = document.getElementById('pad');
    if (!pad) return;
    pad.querySelectorAll('[data-btn]').forEach(el => {
      const btn = el.getAttribute('data-btn');
      const src = 't:' + btn;
      el.addEventListener('pointerdown', e => { e.preventDefault(); G.input.press(src, btn); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
        el.addEventListener(ev, e => { e.preventDefault(); G.input.release(src); }));
    });
  })();

  /* ---------- saving ---------- */
  /* every story saves under its own key (G.story.saveKey), so two stories never overwrite each other */
  G.store = (function () {
    const key = () => (G.story && G.story.saveKey) || 'gamekid-lab-save-v1';
    return {
      read() { try { const s = localStorage.getItem(key()); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
      write(obj) { try { localStorage.setItem(key(), JSON.stringify(obj)); return true; } catch (e) { return false; } },
      clear() { try { localStorage.removeItem(key()); } catch (e) { /* ignore */ } }
    };
  })();
})();
