/* pad.js - ENGINE. Touch controls for phones and tablets, the same for every story.
   Portrait: the screen sits at the top and the controls below it.
   Landscape: a big screen in the middle with the controls on either side.
   Movement is a thumb stick (push it any way, slide without lifting); A and B are large and sit where
   the right thumb rests. The layout is for comfort, not for looking like a handheld.
   The player can rearrange the controls for their own hands (the gear button): drag to move, pick one and
   use - and + to resize, then DONE. The layout is saved on the device, separately for portrait and
   landscape, and becomes the default from then on.
   To use it, a story's page loads this file after core.js. On a computer nothing changes, unless the
   address ends in ?pad=1 (handy for testing). */
(function () {
  'use strict';
  const G = window.G;
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (!coarse && !/[?&]pad=1\b/.test(location.search)) return;

  const KEY = 'gamekid-lab-pad-v2';
  const cv = document.getElementById('screen');
  const old = document.getElementById('pad'); if (old) old.remove();          // the page's plain built-in pad

  /* where each control sits: x, y = its centre as a fraction of the screen's width and height;
     s = its size as a fraction of the screen's shorter side */
  const DEFAULTS = {
    portrait:  { dpad: { x: 0.25, y: 0.79, s: 0.44 }, a: { x: 0.79, y: 0.76, s: 0.29 }, b: { x: 0.60, y: 0.90, s: 0.23 }, start: { x: 0.50, y: 0.52, s: 0.15 } },
    landscape: { dpad: { x: 0.12, y: 0.60, s: 0.44 }, a: { x: 0.89, y: 0.50, s: 0.28 }, b: { x: 0.815, y: 0.84, s: 0.22 }, start: { x: 0.94, y: 0.10, s: 0.13 } }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  let layouts = clone(DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) ['portrait', 'landscape'].forEach(m => Object.keys(DEFAULTS[m]).forEach(k => { if (saved[m] && saved[m][k]) layouts[m][k] = saved[m][k]; }));
  } catch (e) { /* keep the defaults */ }

  const css = document.createElement('style');
  css.textContent = [
    'html,body{overscroll-behavior:none;-webkit-touch-callout:none}',
    '#gk-pad{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:5;font:bold 16px monospace;color:#fff4e0}',
    '#gk-pad>*{position:absolute;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;box-sizing:border-box}',
    '.gk-c{transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;background:#8a82c4;border:2px solid #231f45}',
    '.gk-round{border-radius:50%}.gk-pill{border-radius:999px;font-size:11px}',
    '.gk-c.on{background:#e6dcf5;color:#231f45}',
    '.gk-stick{border-radius:50%;background:rgba(138,130,196,.35);border:2px solid #8a82c4}',
    '.gk-stick i{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%;border-radius:50%;background:#8a82c4;border:2px solid #231f45;box-sizing:border-box}',
    '.gk-stick.on i{background:#e6dcf5}',
    '#gk-gear{right:6px;bottom:6px;width:34px;height:34px;border-radius:8px;background:#231f45;border:2px solid #8a82c4;display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.75}',
    '#gk-bar{left:50%;top:8px;transform:translateX(-50%);display:none;gap:6px;background:#231f45;border:2px solid #8a82c4;border-radius:10px;padding:6px;align-items:center;white-space:nowrap;font-size:13px}',
    '#gk-bar b{display:inline-block;padding:8px 10px;border-radius:6px;background:#8a82c4}',
    '#gk-bar span{padding:0 4px;font-weight:normal;font-size:11px}',
    '#gk-pad.edit #gk-bar{display:flex}',
    '#gk-pad.edit .gk-c{outline:2px dashed #f8e3a1;outline-offset:3px}',
    '#gk-pad.edit .gk-c.sel{outline:3px solid #f8e3a1}'
  ].join('\n');
  document.head.appendChild(css);

  const pad = document.createElement('div'); pad.id = 'gk-pad';
  pad.innerHTML =
    '<div class="gk-c gk-stick" data-k="dpad"><i></i></div>' +
    '<div class="gk-c gk-round" data-k="b">B</div><div class="gk-c gk-round" data-k="a">A</div>' +
    '<div class="gk-c gk-pill" data-k="start">MENU</div>' +
    '<div id="gk-gear" title="Arrange the controls">&#9881;</div>' +
    '<div id="gk-bar"><span>Drag to move</span><b data-do="smaller">&minus;</b><b data-do="bigger">+</b><b data-do="reset">RESET</b><b data-do="done">DONE</b></div>';
  document.body.appendChild(pad);
  const ctl = {}; pad.querySelectorAll('[data-k]').forEach(el => { ctl[el.getAttribute('data-k')] = el; });
  const mode = () => (innerWidth > innerHeight ? 'landscape' : 'portrait');

  /* ---------- layout: place the screen and the controls ---------- */
  function layout() {
    const W = innerWidth, H = innerHeight, m = mode(), short = Math.min(W, H);
    let w, h;
    if (m === 'portrait') { w = W; h = w * G.H / G.W; if (h > H * 0.56) { h = H * 0.56; w = h * G.W / G.H; } }
    else { h = H; w = h * G.W / G.H; if (w > W * 0.62) { w = W * 0.62; h = w * G.H / G.W; } }
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px';
    document.body.style.justifyContent = m === 'portrait' ? 'flex-start' : 'center';
    Object.keys(ctl).forEach(k => {
      const p = layouts[m][k], el = ctl[k], size = Math.round(p.s * short);
      el.style.left = (p.x * W) + 'px'; el.style.top = (p.y * H) + 'px';
      el.style.width = size + 'px'; el.style.height = (k === 'start' ? Math.round(size * 0.5) : size) + 'px';
      if (k === 'a' || k === 'b') el.style.fontSize = Math.round(size * 0.4) + 'px';
    });
  }
  addEventListener('resize', layout);                 // runs after core.js has sized the screen, so this wins
  addEventListener('orientationchange', () => setTimeout(layout, 60));
  layout();

  /* ---------- playing: buttons ---------- */
  let editing = false, selected = null;
  ['a', 'b', 'start'].forEach(k => {
    const el = ctl[k], src = 't:' + k;
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (editing) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      el.classList.add('on'); G.input.press(src, k);
    });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.remove('on'); G.input.release(src); }));
  });
  /* the thumb stick: push it any way and the hero goes that way; slide to turn without lifting */
  (function () {
    const el = ctl.dpad, knob = el.querySelector('i');
    let cur = null, active = false;
    function set(dir) {
      if (dir === cur) return;
      if (cur) G.input.release('t:dpad');
      cur = dir;
      if (cur) G.input.press('t:dpad', cur);
    }
    function at(e) {
      const r = el.getBoundingClientRect(), R = r.width / 2;
      let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
      const d = Math.hypot(dx, dy), max = R * 0.55;
      if (d > max) { dx *= max / d; dy *= max / d; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      if (d < R * 0.2) return set(null);                                              // resting in the middle
      set(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
    }
    function end() { active = false; el.classList.remove('on'); knob.style.transform = ''; set(null); }
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (editing) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      active = true; el.classList.add('on'); at(e);
    });
    el.addEventListener('pointermove', e => { if (active && !editing) at(e); });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); end(); }));
  })();

  /* ---------- arranging the controls ---------- */
  function save() { try { localStorage.setItem(KEY, JSON.stringify(layouts)); } catch (e) { /* storage off: the layout lasts until the page closes */ } }
  function select(k) { selected = k; Object.keys(ctl).forEach(q => ctl[q].classList.toggle('sel', q === k)); }
  function setEditing(on) {
    editing = on; pad.classList.toggle('edit', on);
    if (on) select('a'); else { select(null); save(); }
    if (G.input.clear) G.input.clear();
  }
  document.getElementById('gk-gear').addEventListener('pointerdown', e => { e.preventDefault(); setEditing(!editing); });
  Object.keys(ctl).forEach(k => {
    const el = ctl[k]; let drag = null;
    el.addEventListener('pointerdown', e => {
      if (!editing) return;
      e.preventDefault(); select(k);
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      const p = layouts[mode()][k]; drag = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    });
    el.addEventListener('pointermove', e => {
      if (!editing || !drag) return;
      const p = layouts[mode()][k];
      p.x = Math.max(0.04, Math.min(0.96, drag.px + (e.clientX - drag.x) / innerWidth));
      p.y = Math.max(0.04, Math.min(0.96, drag.py + (e.clientY - drag.y) / innerHeight));
      layout();
    });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { drag = null; }));
  });
  document.getElementById('gk-bar').addEventListener('pointerdown', e => {
    const act = e.target.getAttribute && e.target.getAttribute('data-do'); if (!act) return;
    e.preventDefault();
    const m = mode();
    if (act === 'done') return setEditing(false);
    if (act === 'reset') layouts[m] = clone(DEFAULTS[m]);
    else if (selected) { const p = layouts[m][selected]; p.s = Math.max(0.08, Math.min(0.7, p.s * (act === 'bigger' ? 1.1 : 1 / 1.1))); }
    layout();
  });

  G.pad = { layouts: () => clone(layouts), editing: () => editing, layout };
})();
