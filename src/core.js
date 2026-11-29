/* core.js - canvas, bitmap font, input, audio, save, frame clock */
(function () {
  'use strict';
  const G = window.G = window.G || {};

  G.W = 160; G.H = 144; G.T = 16;
  /* 16 colors: soft pastels and deeper jewel tones.
     0-3 are the interface ramp (light -> dark); 4-15 are the art colors. */
  G.PAL = [
    '#fff4e0', '#e6dcf5', '#8a82c4', '#231f45',   // 0 cream, 1 lavender mist, 2 periwinkle, 3 ink
    '#f9c9d4', '#bfe6ee', '#c8ebc0', '#f8e3a1',   // 4 rose, 5 powder blue, 6 mint, 7 butter
    '#f3b48e', '#d6453d', '#e8a020', '#26996f',   // 8 peach, 9 ruby, 10 amber, 11 emerald
    '#2866a8', '#7d3c98', '#1c8a94', '#7a4e32'    // 12 sapphire, 13 amethyst, 14 teal, 15 walnut
  ];
  G.C = { CR: 0, LV: 1, PW: 2, IN: 3, RO: 4, SK: 5, MT: 6, BT: 7, PE: 8, RB: 9, AM: 10, EM: 11, SA: 12, AY: 13, TL: 14, WN: 15 };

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
    const padH = coarse ? 150 : 0;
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

  G.sanitize = function (s) {
    return String(s)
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
      x: 'b', backspace: 'b', shift: 'b',
      escape: 'start', m: 'start', tab: 'start'
    };
    const DIRS = ['up', 'down', 'left', 'right'];
    const down = new Map();
    let queue = [];
    function press(src, btn) {
      if (down.has(src)) return;
      down.set(src, btn);
      queue.push(btn); if (queue.length > 10) queue.shift();
      if (G.audio) G.audio.init();
    }
    function release(src) { down.delete(src); }
    addEventListener('keydown', e => {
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
      held(b) { for (const v of down.values()) if (v === b) return true; return false; },
      heldDir() { let d = null; for (const v of down.values()) if (DIRS.includes(v)) d = v; return d; },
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
