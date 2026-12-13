/* pad.js - ENGINE. Touch controls for phones and tablets, the same for every story.
   Portrait: the screen sits at the top and the controls below it.
   Landscape: a big screen in the middle with the controls on either side.
   Movement LOOKS like a plain cross D-pad, the kind on an old handheld, and the buttons look and move like real
   ones: they sit proud of the case and sink when pressed. Underneath, the D-pad is still a thumb stick, so press
   and hold works as before; a faint ghost of the stick shows under the thumb only while it is down. The cross
   is one flat piece that rocks toward whatever is pressed (shown with light and its edge, never bent): up, down, left, right, or two at once on a slant (in a story that walks eight ways).
   The stick is a floating one: put the thumb down on the hub in the middle and it centres itself there, so nothing happens
   until the thumb actually pushes. Put the thumb down on an ARM of the cross and it presses that way at once, like a real D-pad:
   a quick tap turns the hero, the next tap steps one tile (search for TAP). In a story that walks eight ways the four straight
   ways are wider slices than the four slants, so a thumb a little off straight still walks straight (WIDE). A gentle push strolls, a full push goes at the usual pace. It holds
   its direction and its pace until the thumb clearly means something else, so a wobble does nothing.
   The page cannot be zoomed by a double tap or a pinch.
   The player can rearrange the controls for their own hands (the gear button): drag to move, pick one and
   use - and + to resize, then DONE. The layout is saved on the device, separately for portrait and
   landscape, and becomes the default from then on. POS (in the same bar) puts the CLIP, PIC and gear buttons on the right, left or bottom; saved on the device.
   TWO MORE BUTTONS, A2 and B2, for a story that wants them. Its page says so before this file loads:
       <script>window.GK_BUTTONS = ['a', 'b', 'a2', 'b2'];</script>
   A2 sits under A and B2 under B, at the same angle, and a thumb can ROLL from a button to its neighbour without lifting
   (search for FOUR). They send the buttons 'a2' and 'b2' through G.input like any other; what they do is the story's business.
   A page that does not ask gets A and B exactly as before.
   A GAME'S OWN CONSOLE (Tom, 2026-12-03: "the ability for games to add different types of buttons to the console that are custom
   to your 8-bit game"). A story's page may also say, before this file loads:
       <script>window.GK_CONSOLE = { start: { label: 'BACKPACK', big: true }, gear: 'set', extra: [{ k: 'x', label: 'X', x: 0.2, y: 0.07, s: 0.12 }] };</script>
     start: what the MENU button says (it still sends 'start'; HTML, so a picture is fine); big: true makes it the large main button;
            tall: its height as a part of its width (a pill is 0.5); scale: how much bigger big is (1.7); cls: a class of the story's own, for its own look;
            clear: upright, the fewest dots between the bottom of the screen and the button (it moves down to keep them);
            y (upright) and ly (sideways): where its middle sits, as in DEFAULTS.
     place: { portrait: { b: { y: 0.45 } }, landscape: { ... } }: a story's own default spots for any control, laid over
            DEFAULTS one field at a time (a player who has arranged the buttons keeps their own).
     gear:  the gear button sends this key through G.input instead of arranging the controls. The story can still open the
            arranging with G.pad.arrange(true), from its own settings.
            'none': no gear button at all (SURVIVE, Tom, 2026-12-06).
     tools: 'dpad': upright, the CLIP and PIC buttons sit in a row centred under the D-pad, and no strip is kept for them at an
            edge, so the main button is in the middle of the phone (SURVIVE, Tom, 2026-12-06).
     extra: more pill buttons, each sending its key k through G.input like any other. x, y, s: its place upright, as in
            DEFAULTS; lx, ly, ls: sideways (on the right). The player can drag and resize them like the rest.
   What a key does in the world is the story's own controls table (G.story.controls, src/engine_world.js). A page that says
   nothing gets the console exactly as before.
   To use it, a story's page loads this file after core.js. On a computer nothing changes, unless the
   address ends in ?pad=1 (handy for testing). */
(function () {
  'use strict';
  const G = window.G;
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (!coarse && !/[?&]pad=1\b/.test(location.search)) return;

  const FOUR = Array.isArray(window.GK_BUTTONS) && window.GK_BUTTONS.indexOf('a2') >= 0 && window.GK_BUTTONS.indexOf('b2') >= 0;   // this page wants A2 and B2
  /* A GAME WITH ITS OWN CONSOLE CAN START ITS SAVED ARRANGEMENT AFRESH (GK_CONSOLE.ver, Tom, 2026-12-04): SURVIVE's home-screen app
     came up with an arrangement saved days before its console was laid out (A below B, a small backpack, no gap on top). A
     console that names a version keeps its arrangement and its top gap under that name, so anything saved before is left
     behind. A page that names none (every other story) keeps the keys it always had. */
  const VER = window.GK_CONSOLE && typeof window.GK_CONSOLE === 'object' && window.GK_CONSOLE.ver ? '-' + String(window.GK_CONSOLE.ver).replace(/[^\w-]/g, '') : '';
  const KEY = (FOUR ? 'gamekid-lab-pad-v3-four' : 'gamekid-lab-pad-v3') + VER;      // v3: places are measured inside the free space (below the screen, or beside it), so nothing can land on anything else
  const cv = document.getElementById('screen');
  const old = document.getElementById('pad'); if (old) old.remove();          // the page's plain built-in pad

  /* where each control sits. Nothing is placed on the whole window: everything goes in the FREE SPACE the screen leaves.
       upright:   one space, below the screen (less a strip down the right edge kept for the CLIP, PIC and gear buttons)
       sideways:  two spaces, left of the screen ('l') and right of it ('r')
     x, y = the centre, as a fraction of its space's width and height. s = the size, as a fraction of the space's unit
     (about its width). The spots were worked out so that every control, every well and every piece seen through the clear
     case has room of its own: no two overlap, at any window size (tools check this). */
  const DEFAULTS = {
    portrait:  { dpad: { x: 0.265, y: 0.585, s: 0.44 }, a: { x: 0.805, y: 0.44, s: 0.29 }, b: { x: 0.60, y: 0.79, s: 0.23 }, start: { x: 0.50, y: 0.07, s: 0.15 } },
    landscape: { dpad: { p: 'l', x: 0.5, y: 0.605, s: 0.88 }, a: { p: 'r', x: 0.60, y: 0.447, s: 0.62 }, b: { p: 'r', x: 0.34, y: 0.79, s: 0.49 }, start: { p: 'r', x: 0.735, y: 0.058, s: 0.29 } }
  };
  /* the pieces seen through the clear case: the board with its chip, the speaker, four screw posts (s 0 = a post, a fixed small size) */
  const INSIDE = {
    portrait:  [{ c: 'gk-board', x: 0.10, y: 0.09, s: 0.15 }, { c: 'gk-spk', x: 0.90, y: 0.10, s: 0.15 }, { c: 'gk-post', x: 0.34, y: 0.10 }, { c: 'gk-post', x: 0.70, y: 0.10 }, { c: 'gk-post', x: 0.52, y: 0.30 }, { c: 'gk-post', x: 0.05, y: 0.93 }],
    landscape: [{ c: 'gk-board', p: 'l', x: 0.30, y: 0.16, s: 0.33 }, { c: 'gk-spk', p: 'r', x: 0.235, y: 0.13, s: 0.33 }, { c: 'gk-post', p: 'l', x: 0.76, y: 0.16 }, { c: 'gk-post', p: 'l', x: 0.12, y: 0.93 }, { c: 'gk-post', p: 'r', x: 0.88, y: 0.24 }, { c: 'gk-post', p: 'l', x: 0.88, y: 0.93 }]
  };
  /* FOUR: A and B are smaller and sit higher, and A2 sits straight under A, B2 straight under B (under: its partner;
     drop: how far below, as a part of the space's unit, the same for both), so the lower pair lies at the same angle as the upper pair. Dragged in the arrange bar, a button gets a place of its own like any other. */
  if (FOUR) {
    DEFAULTS.portrait = { dpad: { x: 0.265, y: 0.585, s: 0.44 }, a: { x: 0.84, y: 0.33, s: 0.20 }, b: { x: 0.62, y: 0.49, s: 0.18 }, a2: { under: 'a', drop: 0.285, s: 0.20 }, b2: { under: 'b', drop: 0.285, s: 0.18 }, start: { x: 0.50, y: 0.07, s: 0.15 } };
    DEFAULTS.landscape = { dpad: { p: 'l', x: 0.5, y: 0.605, s: 0.88 }, a: { p: 'r', x: 0.60, y: 0.24, s: 0.42 }, b: { p: 'r', x: 0.24, y: 0.365, s: 0.38 }, a2: { under: 'a', drop: 0.505, s: 0.42 }, b2: { under: 'b', drop: 0.505, s: 0.38 }, start: { p: 'r', x: 0.735, y: 0.058, s: 0.29 } };
  }
  const CON = window.GK_CONSOLE && typeof window.GK_CONSOLE === 'object' ? window.GK_CONSOLE : {};
  const EXTRA = Array.isArray(CON.extra) ? CON.extra.filter(e => e && e.k && !/^(a|b|a2|b2|start|dpad)$/.test(e.k)) : [];
  const PILL = k => k === 'start' || EXTRA.some(e => e.k === k);
  if (CON.start && CON.start.big) ['portrait', 'landscape'].forEach(m => { DEFAULTS[m].start = Object.assign({}, DEFAULTS[m].start, { s: DEFAULTS[m].start.s * (CON.start.scale || 1.7) }); });
  if (CON.start && CON.start.y != null) DEFAULTS.portrait.start = Object.assign({}, DEFAULTS.portrait.start, { y: CON.start.y });
  if (CON.start && CON.start.ly != null) DEFAULTS.landscape.start = Object.assign({}, DEFAULTS.landscape.start, { y: CON.start.ly });
  EXTRA.forEach(e => { DEFAULTS.portrait[e.k] = { x: e.x != null ? e.x : 0.2, y: e.y != null ? e.y : 0.07, s: e.s || 0.13 }; DEFAULTS.landscape[e.k] = { p: 'r', x: e.lx != null ? e.lx : 0.3, y: e.ly != null ? e.ly : 0.058, s: e.ls || 0.25 }; });
  if (CON.place) ['portrait', 'landscape'].forEach(m => { const o = CON.place[m] || {}; Object.keys(o).forEach(k => { if (DEFAULTS[m][k]) DEFAULTS[m][k] = Object.assign({}, DEFAULTS[m][k], o[k]); }); });
  const WELL = { dpad: 1.06, a: 1.22, b: 1.22, a2: 1.22, b2: 1.22 };       // how much bigger than its control a well is
  const clone = o => JSON.parse(JSON.stringify(o));
  let layouts = clone(DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) ['portrait', 'landscape'].forEach(m => Object.keys(DEFAULTS[m]).forEach(k => { if (saved[m] && saved[m][k]) layouts[m][k] = saved[m][k]; }));
  } catch (e) { /* keep the defaults */ }

  const css = document.createElement('style');
  css.textContent = [
    /* the look: a lime case with charcoal controls and a dark frame round the screen, after a classic handheld */
    'html,body{overscroll-behavior:none;-webkit-touch-callout:none;background:#8aa53f}',
    'canvas#screen{box-shadow:0 0 0 7px #2b2b33,0 0 0 9px #6d8530;border-radius:2px;position:relative;z-index:1}',
    /* the second case: see-through purple. Faintly, through the plastic: a pale well round the D-pad and each button, screw posts,
       a green board with a chip, and the speaker. All of it sits behind the controls and never takes a touch. */
    'html.gk-clear,html.gk-clear body{background:#c9b5ea}',
    'html.gk-clear body{box-shadow:inset 0 0 46px 6px #9a72d2}',
    'html.gk-clear canvas#screen{box-shadow:0 0 0 7px #2b2b33,0 0 0 9px #8e63c9}',
    '#gk-in{display:none;left:0;top:0;width:100%;height:100%;pointer-events:none!important;opacity:.5}',
    'html.gk-clear #gk-in{display:block}',
    '#gk-in>*{position:absolute;transform:translate(-50%,-50%);box-sizing:border-box}',
    '.gk-well{border-radius:50%;background:radial-gradient(circle,rgba(150,196,222,.75) 0,rgba(150,196,222,.55) 62%,rgba(126,84,190,.7) 66%,rgba(126,84,190,.7) 72%,rgba(126,84,190,0) 74%)}',
    '.gk-post{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle,#c9b5ea 0,#c9b5ea 30%,#8e63c9 36%,#8e63c9 70%,rgba(142,99,201,0) 74%)}',
    '.gk-board{border-radius:5px;border:2px solid #2f8f84;background:#49a58c;' +
      'background-image:repeating-linear-gradient(90deg,rgba(20,70,60,.55) 0 2px,transparent 2px 7px),repeating-linear-gradient(0deg,rgba(230,215,150,.5) 0 1px,transparent 1px 9px)}',
    '.gk-board::after{content:"";position:absolute;left:30%;top:30%;width:40%;height:40%;background:#2b2b33;border:2px solid #b9b9c2;box-shadow:0 0 0 2px #49a58c}',   // the chip
    '.gk-spk{border-radius:50%;border:3px solid #8e63c9;background:radial-gradient(circle,#e9a24a 0,#e9a24a 16%,#c98a52 18%,#d9c7b8 34%,rgba(255,255,255,0) 36%),' +
      'radial-gradient(circle,#6f4fa8 0,#6f4fa8 28%,rgba(0,0,0,0) 32%) 0 0/11px 11px}',
    '.gk-wire{height:2px;background:#8e63c9;transform-origin:0 50%}',
    '#gk-pad{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:5;font:bold 16px monospace;color:#8a8a94}',
    '#gk-pad>*{position:absolute;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;box-sizing:border-box}',
    '.gk-c{transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center}',
    /* A, B and MENU: a cap standing on a dark lip. Pressed, the cap sinks onto the lip. */
    '.gk-btn{background:radial-gradient(circle at 34% 28%,#5a5a62 0,#3a3a40 58%,#2c2c31 100%);border:2px solid #1a1a1e;text-shadow:0 -1px 0 rgba(0,0,0,.6);' +
      'box-shadow:0 6px 0 #1a1a1e,0 9px 6px rgba(60,80,0,.45),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -4px 0 rgba(0,0,0,.28);transition:transform .05s,box-shadow .05s}',
    '.gk-btn.on{transform:translate(-50%,calc(-50% + 5px));box-shadow:0 1px 0 #1a1a1e,0 2px 2px rgba(60,80,0,.45),inset 0 2px 0 rgba(255,255,255,.1),inset 0 -2px 0 rgba(0,0,0,.28)}',
    '.gk-round{border-radius:50%}',
    '.gk-pill{border-radius:999px;font-size:11px;background:linear-gradient(#4a4a51,#3a3a40 55%,#2c2c31);box-shadow:0 4px 0 #1a1a1e,0 6px 4px rgba(60,80,0,.4),inset 0 1px 0 rgba(255,255,255,.16),inset 0 -2px 0 rgba(0,0,0,.25)}',
    '.gk-pill.on{transform:translate(-50%,calc(-50% + 3px));box-shadow:0 1px 0 #1a1a1e,inset 0 1px 0 rgba(255,255,255,.1)}',
    /* the D-pad: ONE flat piece, a cross, that ROCKS on its middle like a real one. It is never bent or tipped in fake 3D
       (that looked wrong). The rock is shown the way it looks from straight above: the pad slides 2 dots toward the side
       pressed; that side goes into shade and its edge gets thinner (it went down); the opposite side catches the light and
       its edge gets thicker (it came up). A soft click on each press. The numbers were tuned in a little test lab (Tom). */
    '.gk-stick{border-radius:50%;--nx:0px;--ny:0px;--gr:7px}',
    '.gk-stick>*{pointer-events:none}',
    '.gk-stick.d-left{--nx:-2px}.gk-stick.d-right{--nx:2px}.gk-stick.d-up{--ny:-2px}.gk-stick.d-down{--ny:2px}',
    '.gk-dish{position:absolute;left:0;top:1.5%;width:100%;height:100%;border-radius:50%;background:rgba(0,0,0,.10);' +                // a shallow round dish in the case
      'box-shadow:inset 0 3px 3px rgba(0,0,0,.28),inset 0 -2px 2px rgba(255,255,255,.35),0 1px 0 rgba(255,255,255,.35)}',
    'html.gk-clear .gk-dish{display:none}',                                                                                           // the clear case shows a well there instead
    '.gk-tip{position:absolute;left:10%;top:10%;width:80%;height:80%}',
    '.gk-x{clip-path:polygon(33% calc(0% + var(--gr)*1.000),calc(33% + var(--gr)*0.076) calc(0% + var(--gr)*0.617),calc(33% + var(--gr)*0.293) calc(0% + var(--gr)*0.293),calc(33% + var(--gr)*0.617) calc(0% + var(--gr)*0.076),calc(33% + var(--gr)*1.000) 0,calc(67% - var(--gr)*1.000) 0,calc(67% - var(--gr)*0.617) calc(0% + var(--gr)*0.076),calc(67% - var(--gr)*0.293) calc(0% + var(--gr)*0.293),calc(67% - var(--gr)*0.076) calc(0% + var(--gr)*0.617),67% calc(0% + var(--gr)*1.000),67% 33%,calc(100% - var(--gr)*1.000) 33%,calc(100% - var(--gr)*0.617) calc(33% + var(--gr)*0.076),calc(100% - var(--gr)*0.293) calc(33% + var(--gr)*0.293),calc(100% - var(--gr)*0.076) calc(33% + var(--gr)*0.617),100% calc(33% + var(--gr)*1.000),100% calc(67% - var(--gr)*1.000),calc(100% - var(--gr)*0.076) calc(67% - var(--gr)*0.617),calc(100% - var(--gr)*0.293) calc(67% - var(--gr)*0.293),calc(100% - var(--gr)*0.617) calc(67% - var(--gr)*0.076),calc(100% - var(--gr)*1.000) 67%,67% 67%,67% calc(100% - var(--gr)*1.000),calc(67% - var(--gr)*0.076) calc(100% - var(--gr)*0.617),calc(67% - var(--gr)*0.293) calc(100% - var(--gr)*0.293),calc(67% - var(--gr)*0.617) calc(100% - var(--gr)*0.076),calc(67% - var(--gr)*1.000) 100%,calc(33% + var(--gr)*1.000) 100%,calc(33% + var(--gr)*0.617) calc(100% - var(--gr)*0.076),calc(33% + var(--gr)*0.293) calc(100% - var(--gr)*0.293),calc(33% + var(--gr)*0.076) calc(100% - var(--gr)*0.617),33% calc(100% - var(--gr)*1.000),33% 67%,calc(0% + var(--gr)*1.000) 67%,calc(0% + var(--gr)*0.617) calc(67% - var(--gr)*0.076),calc(0% + var(--gr)*0.293) calc(67% - var(--gr)*0.293),calc(0% + var(--gr)*0.076) calc(67% - var(--gr)*0.617),0 calc(67% - var(--gr)*1.000),0 calc(33% + var(--gr)*1.000),calc(0% + var(--gr)*0.076) calc(33% + var(--gr)*0.617),calc(0% + var(--gr)*0.293) calc(33% + var(--gr)*0.293),calc(0% + var(--gr)*0.617) calc(33% + var(--gr)*0.076),calc(0% + var(--gr)*1.000) 33%,33% 33%)}',   // ROUND: the cross with its eight outer corners rounded
    '.gk-lip[data-d=left]{border-radius:var(--gr) 0 0 var(--gr)}.gk-lip[data-d=right]{border-radius:0 var(--gr) var(--gr) 0}.gk-lip[data-d=down]{border-radius:0 0 var(--gr) var(--gr)}.gk-lip[data-d=mid]{border-radius:var(--gr) var(--gr) 0 0}',   // ROUND: the edge under it, to match
    '.gk-soft{position:absolute;left:0;top:6px;width:100%;height:100%;background:rgba(0,0,0,.35);filter:blur(5px)}',
    /* the pad\'s edge, in pieces, so one side can stand taller than the other: --h is how many dots of edge show */
    '.gk-lip{position:absolute;background:#0e0e10;--h:5px;transform:translate(var(--nx),calc(var(--ny) + var(--h)));transition:transform .045s ease-out}',
    '.gk-lip[data-d=left]{left:0;top:33%;width:33%;height:34%}.gk-lip[data-d=right]{right:0;top:33%;width:33%;height:34%}',
    '.gk-lip[data-d=down]{left:33%;top:67%;width:34%;height:33%}.gk-lip[data-d=mid]{left:33%;top:0;width:34%;height:67%}',
    '.gk-stick.d-left .gk-lip[data-d=left],.gk-stick.d-right .gk-lip[data-d=right],.gk-stick.d-down .gk-lip[data-d=down]{--h:2px}',
    '.gk-stick.d-right .gk-lip[data-d=left],.gk-stick.d-left .gk-lip[data-d=right],.gk-stick.d-up .gk-lip[data-d=down]{--h:7px}',
    '.gk-stick.d-up .gk-lip[data-d=mid],.gk-stick.d-down .gk-lip[data-d=mid],.gk-stick.d-left .gk-lip[data-d=mid],.gk-stick.d-right .gk-lip[data-d=mid]{--h:3px}',
    '.gk-cross{position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#4f4f57,#3a3a40 55%,#303036);transform:translate(var(--nx),var(--ny));transition:transform .045s ease-out}',
    '.gk-cross em{position:absolute;left:41%;top:41%;width:18%;height:18%;border-radius:50%;background:#2c2c31;box-shadow:inset 0 2px 0 rgba(0,0,0,.45)}',
    '.gk-cross b{position:absolute;border:6px solid transparent;opacity:.75}',
    '.gk-cross b[data-d=up]{left:50%;top:9%;margin-left:-6px;border-bottom-color:#17171a;border-top:0}',
    '.gk-cross b[data-d=down]{left:50%;bottom:9%;margin-left:-6px;border-top-color:#17171a;border-bottom:0}',
    '.gk-cross b[data-d=left]{top:50%;left:9%;margin-top:-6px;border-right-color:#17171a;border-left:0}',
    '.gk-cross b[data-d=right]{top:50%;right:9%;margin-top:-6px;border-left-color:#17171a;border-right:0}',
    '.gk-cross s,.gk-cross q{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity .045s}',              // s: shade on the side that is down. q: light on the side that is up
    '.gk-stick.d-up s[data-d=up],.gk-stick.d-down s[data-d=down],.gk-stick.d-left s[data-d=left],.gk-stick.d-right s[data-d=right]{opacity:1}',
    '.gk-stick.d-up q[data-d=down],.gk-stick.d-down q[data-d=up],.gk-stick.d-left q[data-d=right],.gk-stick.d-right q[data-d=left]{opacity:1}',
    's[data-d=up]{background:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,0) 46%)}',
    's[data-d=down]{background:linear-gradient(0deg,rgba(0,0,0,.3),rgba(0,0,0,0) 46%)}',
    's[data-d=left]{background:linear-gradient(90deg,rgba(0,0,0,.3),rgba(0,0,0,0) 46%)}',
    's[data-d=right]{background:linear-gradient(270deg,rgba(0,0,0,.3),rgba(0,0,0,0) 46%)}',
    'q[data-d=up]{background:linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,0) 30%)}',
    'q[data-d=down]{background:linear-gradient(0deg,rgba(255,255,255,.22),rgba(255,255,255,0) 30%)}',
    'q[data-d=left]{background:linear-gradient(90deg,rgba(255,255,255,.22),rgba(255,255,255,0) 30%)}',
    'q[data-d=right]{background:linear-gradient(270deg,rgba(255,255,255,.22),rgba(255,255,255,0) 30%)}',
    /* the ghost of the thumb stick: nothing until the thumb is down, then a faint ring and knob under it */
    '.gk-stick u,.gk-stick i{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box;opacity:0;transition:opacity .12s}',
    '.gk-stick u{width:76%;height:76%;margin:-38% 0 0 -38%;border:2px dashed #2b2b33}',
    '.gk-stick i{width:36%;height:36%;margin:-18% 0 0 -18%;background:#f4f7e4;border:2px solid #2b2b33}',
    '.gk-stick.on u{opacity:.45}.gk-stick.on i{opacity:.45}',
    /* the power LED: a small red bulb set into a hole in the plastic, on the case above the display (at its left end). Steady. It is lit on every story page; the story menu
       page has no console, so no LED there. Same light and shade as the buttons: highlight up and left, dark lip, a soft shadow on the plastic. */
    '#gk-led{position:fixed;z-index:6;width:18px;height:18px;transform:translate(-50%,-50%);pointer-events:none;border-radius:50%;box-sizing:border-box;' +
      'background:radial-gradient(circle at 34% 28%,#74892e 0,#586d22 60%,#4a5c1c 100%);border:2px solid #1a1a1e;box-shadow:inset 0 2px 2px rgba(0,0,0,.5),0 1px 0 rgba(255,255,255,.3),0 2px 2px rgba(60,80,0,.35),0 0 7px 1px rgba(255,64,50,.3)}',
    '#gk-led::before{content:"";position:absolute;left:2px;top:2px;right:2px;bottom:2px;border-radius:50%;box-sizing:border-box;border:1px solid rgba(60,8,4,.7);' +
      'background:radial-gradient(circle at 34% 28%,#ffc2b8 0,#ff5a4a 26%,#d92c22 58%,#8e1710 100%);box-shadow:0 0 3px 1px rgba(255,64,50,.5),inset 0 -2px 0 rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.4)}',
    '#gk-led::after{content:"";position:absolute;left:4px;top:3px;width:4px;height:2px;border-radius:50%;background:rgba(255,255,255,.8);transform:rotate(-30deg)}',
    'html.gk-led-off #gk-led::before{background:radial-gradient(circle at 34% 28%,#8a5a58 0,#6a2f2b 60%,#4a1c19 100%);box-shadow:inset 0 -2px 0 rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.18)}',
    'html.gk-led-off #gk-led::after{opacity:.25}',
    /* the roll strips between two neighbouring buttons (A and B on every page; all four pairs on a FOUR page). A thumb on a strip has both buttons. They are there but NOT DRAWN:
       what shows the roll is the second cap sinking, exactly as if it had been pressed. */
    '.gk-roll{border-radius:999px;background:transparent;transform-origin:50% 50%}',
    '#gk-pad.edit .gk-roll{pointer-events:none}',
    '#gk-gear{right:6px;bottom:6px;width:34px;height:34px;border-radius:8px;background:#3a3a40;border:2px solid #1a1a1e;display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.8;color:#b4d335}',
    /* where the CLIP, PIC and gear buttons sit (the POS button): right (default), left, or bottom */
    'html[data-gk-tools=left] #gk-gear{right:auto;left:6px}',
    'html[data-gk-tools=left] #gk-cap{right:auto!important;left:10px!important}',
    'html[data-gk-tools=bottom] #gk-cap{right:auto!important;left:calc(50% - 57px)!important;bottom:6px!important;flex-direction:row-reverse!important}',
    'html[data-gk-tools=bottom] #gk-gear{right:auto;left:calc(50% + 23px)}',
    'html[data-gk-tools=bottom][data-gk-mode=landscape] #gk-cap{left:auto!important;right:46px!important}',
    'html[data-gk-tools=bottom][data-gk-mode=landscape] #gk-gear{left:auto;right:6px}',
    '#gk-bar{flex-wrap:wrap;justify-content:center;max-width:94vw}',
    '#gk-bar span{flex-basis:100%;text-align:center}',
    '#gk-bar{left:50%;top:8px;transform:translateX(-50%);display:none;gap:6px;background:#2b2b33;border:2px solid #1a1a1e;color:#f4f7e4;border-radius:10px;padding:6px;align-items:center;white-space:nowrap;font-size:13px}',
    '#gk-bar b{display:inline-block;padding:8px 10px;border-radius:6px;background:#55555c}',
    '#gk-bar span{padding:0 4px;font-weight:normal;font-size:11px}',
    '#gk-pad.edit #gk-bar{display:flex}',
    '#gk-pad.edit .gk-c{outline:2px dashed #2b2b33;outline-offset:3px}',
    '#gk-pad.edit .gk-c.sel{outline:3px solid #d6453d}',
    '#gk-pad.edit .gk-c.pick{outline:3px dashed #e8a020}', '.gk-btn sub{position:absolute;left:0;right:0;bottom:12%;font-size:9px;line-height:1;opacity:.85;text-align:center;pointer-events:none}'
  ].join('\n');
  document.head.appendChild(css);

  const pad = document.createElement('div'); pad.id = 'gk-pad';
  pad.innerHTML =
    '<div id="gk-in"><div class="gk-well" data-w="dpad"></div><div class="gk-well" data-w="a"></div><div class="gk-well" data-w="b"></div>' + (FOUR ? '<div class="gk-well" data-w="a2"></div><div class="gk-well" data-w="b2"></div>' : '') +
    '<div class="gk-board"></div><div class="gk-spk"></div><div class="gk-post"></div><div class="gk-post"></div><div class="gk-post"></div><div class="gk-post"></div></div>' +
    '<div class="gk-c gk-stick" data-k="dpad"><div class="gk-dish"></div><div class="gk-tip"><div class="gk-soft gk-x"></div>' +
      '<div class="gk-lip" data-d="left"></div><div class="gk-lip" data-d="right"></div><div class="gk-lip" data-d="down"></div><div class="gk-lip" data-d="mid"></div>' +
      '<div class="gk-cross gk-x"><s data-d="up"></s><s data-d="down"></s><s data-d="left"></s><s data-d="right"></s><q data-d="up"></q><q data-d="down"></q><q data-d="left"></q><q data-d="right"></q>' +
      '<b data-d="up"></b><b data-d="down"></b><b data-d="left"></b><b data-d="right"></b><em></em></div></div><u></u><i></i></div>' +
    '<div class="gk-roll" data-r="a,b"></div>' + (FOUR ? '<div class="gk-roll" data-r="a2,b2"></div><div class="gk-roll" data-r="a,a2"></div><div class="gk-roll" data-r="b,b2"></div>' : '') +
    '<div class="gk-c gk-btn gk-round" data-k="b">B</div><div class="gk-c gk-btn gk-round" data-k="a">A</div>' +
    (FOUR ? '<div class="gk-c gk-btn gk-round" data-k="b2">B2</div><div class="gk-c gk-btn gk-round" data-k="a2">A2</div>' : '') +
    '<div class="gk-c gk-btn gk-pill' + (CON.start && CON.start.big ? ' gk-big' : '') + (CON.start && CON.start.cls ? ' ' + CON.start.cls : '') + '" data-k="start">' + (CON.start && CON.start.label ? CON.start.label : 'MENU') + '</div>' +
    EXTRA.map(e => '<div class="gk-c gk-btn gk-pill" data-k="' + e.k + '">' + (e.label || e.k.toUpperCase()) + '</div>').join('') +
    '<div id="gk-gear" title="' + (CON.gear ? 'Settings' : 'Arrange the controls') + '">&#9881;</div>' +
    '<div id="gk-bar"><span>Drag to move</span><b data-do="smaller">&minus;</b><b data-do="bigger">+</b><b data-do="pos">POS</b><b data-do="top">TOP</b><b data-do="case">CASE</b><b data-do="swap">SWAP</b><b data-do="reset">RESET</b><b data-do="done">DONE</b></div>';
  document.body.appendChild(pad);
  const ctl = {}; pad.querySelectorAll('[data-k]').forEach(el => { ctl[el.getAttribute('data-k')] = el; });
  /* the case: 'lime' (solid) or 'clear' (see-through purple). The player picks it with CASE in the arrange bar; it is kept on the device. */
  const CASES = ['lime', 'clear'], CASE_KEY = 'gamekid-lab-case';
  let caseNow = 'lime'; try { const c = localStorage.getItem(CASE_KEY); if (CASES.indexOf(c) >= 0) caseNow = c; } catch (e) { /* keep lime */ }
  let laidOut = false;
  const setCase = c => { caseNow = c; document.documentElement.classList.toggle('gk-clear', c === 'clear'); try { localStorage.setItem(CASE_KEY, c); } catch (e) { /* fine */ } if (laidOut) layout(); };   // lay out again: the pieces inside only take up room in the clear case
  setCase(caseNow);
  const inside = document.getElementById('gk-in');
  const mode = () => (innerWidth > innerHeight ? 'landscape' : 'portrait');
  let layRolls = null;                                 // places the roll strips; set further down, called at the end of every layout
  /* FOUR: where a control really is. One that sits under a partner takes the partner's column and a spot just below it. */
  const placeOf = (m, k) => { const q = layouts[m][k]; if (!q.under) return q; const pq = layouts[m][q.under], sp = spaceOf(pq); return { p: pq.p, x: pq.x, y: pq.y + q.drop * sp.u / sp.h, s: q.s }; };
  const settle = (m, k) => { const q = layouts[m][k]; if (q.under) layouts[m][k] = placeOf(m, k); };   // about to be dragged: give it a place of its own

  /* ---------- layout: place the screen and the controls ---------- */
  const POS_KEY = 'gamekid-lab-tools-pos', POSES = ['right', 'left', 'bottom'];
  let toolsPos = 'right'; try { const q = localStorage.getItem(POS_KEY); if (POSES.indexOf(q) >= 0) toolsPos = q; } catch (e) { /* keep right */ }
  const root = document.documentElement;
  /* THE TOP GAP (upright only). A phone's top edge is not all usable: the clock and the camera sit there, and an iPhone also
     blurs a band of whatever is drawn just under them. So the screen starts a little way down, and nothing of the game is
     under that band. The gap is the phone's own safe-area inset plus a size the player picks with TOP in the arrange bar
     (kept on the device). On an iPhone it starts at 36 dots, which clears the blur; elsewhere at none. */
  const TOP_KEY = 'gamekid-lab-top-gap' + VER, TOPS = [0, 20, 36, 52];
  const iPhone = /iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let topGap = iPhone ? 36 : 0; try { const q = localStorage.getItem(TOP_KEY); if (q != null && TOPS.indexOf(+q) >= 0) topGap = +q; } catch (e) { /* keep the default */ }
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
  document.body.appendChild(probe);
  /* A GAME FRAMED INSIDE ANOTHER PAGE IS NOT AT THE PHONE'S TOP EDGE (Tom, 2026-12-04, SURVIVE opened from the home screen: "the
     whole view shifted down"). An iPhone hands the clock-and-camera inset to a framed page too, though the page around it has
     already stepped clear of it; so the screen was pushed down twice. Framed, the inset counts as none. A page opened on its
     own (every story as it is normally played) is unchanged. */
  let framed = false; try { framed = window.top !== window; } catch (e) { framed = true; }
  const safeTop = () => framed ? 0 : (parseFloat(getComputedStyle(probe).paddingTop) || 0);
  let spaces = {};                                     // the free spaces as they are now: { one } upright, { l, r } sideways
  const spaceOf = q => spaces[q.p || 'one'] || spaces.one || spaces.r;
  function layout() {
    const W = innerWidth, H = innerHeight, m = mode();
    let w, h;
    const gap = m === 'portrait' ? Math.round(topGap + safeTop()) : 0;                 // room left above the screen (see THE TOP GAP)
    if (m === 'portrait') { w = W - 2 * (+CON.inset || 0); h = w * G.H / G.W; if (h > (H - gap) * 0.56) { h = (H - gap) * 0.56; w = h * G.W / G.H; } }   // GK_CONSOLE.inset: a console may keep the screen in from the phone's edges, so its dark rim shows all round (SURVIVE, 2026-12-05)
    else { h = H; w = h * G.W / G.H; if (w > W * 0.62) { w = W * 0.62; h = w * G.H / G.W; } }
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px'; cv.style.marginTop = gap + 'px';
    document.body.style.justifyContent = m === 'portrait' ? 'flex-start' : 'center';
    let tp = toolsPos;                                 // where the corner buttons really go this time
    if (m === 'portrait') {                          // the CLIP, PIC and gear buttons keep a strip: down the right edge, down the left edge, or along the bottom
      const y0 = gap + Math.floor(h) + 12, bot = toolsPos === 'bottom' ? 44 : 0, sw = toolsPos === 'bottom' ? W : W - 46, sh = Math.max(60, H - y0 - bot);
      spaces = { one: { x: toolsPos === 'left' ? 46 : 0, y: y0, w: sw, h: sh, u: Math.min(sw, sh / 0.86) } };
      if (CON.tools === 'dpad') { const sh2 = Math.max(60, H - y0); spaces = { one: { x: 23, y: y0, w: W - 46, h: sh2, u: Math.min(W - 46, sh2 / 0.86) } }; }   // GK_CONSOLE.tools 'dpad': CLIP and PIC sit under the D-pad (below), so no strip is kept at an edge; the controls keep their size and sit in the middle
    } else {
      const pw = Math.max(60, (W - Math.floor(w)) / 2 - 10); const u = Math.min(pw, H * 0.447, (pw - 50) / 0.62);
      if (toolsPos === 'bottom' && pw < 140) tp = 'right';                                      // sideways on a small phone there is no room beside the screen for a row of buttons: they go down the right edge
      const strip = tp === 'left' ? { x0: 0, x1: 48, y0: H - 136, y1: H, dir: 'l' } : tp === 'bottom' ? { x0: W - 132, x1: W, y0: H - 48, y1: H, dir: 'b' } : { x0: W - 48, x1: W, y0: H - 136, y1: H, dir: 'r' };
      spaces = { l: { x: 0, y: 0, w: pw, h: H, u }, r: { x: W - pw, y: 0, w: pw, h: H, u } };
      spaces[tp === 'left' ? 'l' : 'r'].strip = strip;
    }
    root.setAttribute('data-gk-tools', tp); root.setAttribute('data-gk-mode', m);
    const put = (el, q, wide, tall, reach) => {
      const sp = spaceOf(q), r = (reach || wide) / 2; let x = sp.x + q.x * sp.w, y = sp.y + q.y * sp.h;
      const st = sp.strip;                                                                      // keep clear of the corner buttons
      if (st && x + r > st.x0 && x - r < st.x1 && y + r > st.y0 && y - r < st.y1) { if (st.dir === 'r') x = st.x0 - r - 2; else if (st.dir === 'l' && st.x1 + 2 * r + 2 <= sp.x + sp.w) x = st.x1 + r + 2; else y = st.y0 - r - 2; }   // sideways out of the way if there is room, or else up above them
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = wide + 'px'; el.style.height = tall + 'px';
    };
    Object.keys(ctl).forEach(k => {
      let q = placeOf(m, k); const el = ctl[k], size = Math.round(q.s * spaceOf(q).u);
      const ws = WELL[k] ? Math.round(size * WELL[k]) : 0;
      const tallK = PILL(k) ? Math.round(size * (k === 'start' && CON.start && CON.start.tall ? CON.start.tall : k === 'start' && CON.start && CON.start.big ? 0.42 : 0.5)) : size;
      if (k === 'start' && m === 'portrait' && CON.start && CON.start.clear != null) { const sp = spaceOf(q), lo = sp.y - 12 + CON.start.clear + tallK / 2; if (sp.y + q.y * sp.h < lo) q = Object.assign({}, q, { y: (lo - sp.y) / sp.h }); }   // never closer to the screen than start.clear dots
      put(el, q, size, tallK, ws);
      if (k === 'start' && CON.start && CON.start.big) el.style.fontSize = Math.max(11, Math.round(size * 0.13)) + 'px';
      if (k === 'a' || k === 'b') el.style.fontSize = Math.round(size * 0.4) + 'px';
      if (k === 'a2' || k === 'b2') el.style.fontSize = Math.round(size * 0.32) + 'px';
      if (k === 'dpad') el.style.setProperty('--gr', Math.max(3, Math.round(size * 0.058)) + 'px');   // ROUND: the corner radius follows the D-pad's size
      const well = inside.querySelector('[data-w=' + k + ']');            // the pale well seen through the clear case, round this control
      if (well) put(well, q, ws, ws);
    });
    const bits = inside.querySelectorAll('.gk-board,.gk-spk,.gk-post');
    INSIDE[m].forEach((q, i) => { const sz = q.s ? Math.round(q.s * spaceOf(q).u) : 16; put(bits[i], q, sz, q.c === 'gk-board' ? Math.round(sz * 0.85) : sz); });
    /* everything gets space: a piece seen through the case is only decoration, so if it would touch a control, a corner button
       or the screen (the corner buttons were moved, or the window is an odd shape), it is left out rather than squeezed in. */
    const box = (el, round, grow) => { const b = el.getBoundingClientRect(), g = grow || 0; return { x: b.left - g, y: b.top - g, w: b.width + 2 * g, h: b.height + 2 * g, round: !!round }; };
    const touch = (a, b) => {
      if (a.round && b.round) return Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2) < a.w / 2 + b.w / 2;
      if (a.round !== b.round) { const c = a.round ? a : b, q = a.round ? b : a, cx = c.x + c.w / 2, cy = c.y + c.h / 2; return Math.hypot(cx - Math.min(Math.max(cx, q.x), q.x + q.w), cy - Math.min(Math.max(cy, q.y), q.y + q.h)) < c.w / 2; }
      return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    };
    const solid = [box(cv, false, 9), box(ctl.start)]; if (CON.gear !== 'none') solid.push(box(document.getElementById('gk-gear'))); EXTRA.forEach(e => solid.push(box(ctl[e.k])));
    inside.querySelectorAll('.gk-well').forEach(el => solid.push(box(el, true)));
    if (CON.tools === 'dpad') { const cap0 = document.getElementById('gk-cap'), dp = ctl.dpad;      // CLIP and PIC side by side, centred under the D-pad (SURVIVE, Tom, 2026-12-06). Other stories never come here.
      if (cap0 && dp) { if (cap0.gkWas == null) cap0.gkWas = cap0.style.cssText; cap0.style.cssText = cap0.gkWas;   // sideways: as the engine has them
        if (m === 'portrait') { const d = dp.getBoundingClientRect(), n = cap0.children.length, cw = n * 34 + (n - 1) * 6, top = Math.min(H - 40, Math.round(d.bottom + 10));
          [['left', Math.round(d.left + d.width / 2 - cw / 2) + 'px'], ['top', top + 'px'], ['right', 'auto'], ['bottom', 'auto'], ['flex-direction', 'row-reverse']].forEach(([k, v]) => cap0.style.setProperty(k, v, 'important')); } } }
    const cap = document.getElementById('gk-cap'); if (cap) Array.prototype.forEach.call(cap.children, c => { const b = box(c); if (b.w) solid.push(b); });
    if (layRolls) layRolls();
    if (typeof ledPlace === 'function') ledPlace();
    bits.forEach(el => { el.style.visibility = ''; const me = box(el, !el.classList.contains('gk-board')); const off = me.x < 0 || me.y < 0 || me.x + me.w > W || me.y + me.h > H; if (off || solid.some(o => touch(me, o))) el.style.visibility = 'hidden'; else solid.push(me); });
  }
  const led = document.createElement('i'); led.id = 'gk-led'; document.body.appendChild(led);
  function ledPlace() {                                // on the case above the display, in the band between the top of the page and the display's frame; beside the display if there is no band
    const r = cv.getBoundingClientRect(), D = 18, edge = 9, top0 = typeof safeTop === 'function' ? safeTop() : 0, band = r.top - edge - top0;
    let x = r.left + D / 2 + 6, y = top0 + band / 2, ok = band >= D - 2;
    if (!ok && r.left >= edge + D + 6) { x = r.left - edge - D / 2 - 3; y = r.top + D / 2 + 4; ok = true; }
    led.style.display = ok ? '' : 'none'; led.style.left = Math.round(x) + 'px'; led.style.top = Math.round(y) + 'px';
  }
  addEventListener('resize', ledPlace); addEventListener('orientationchange', () => setTimeout(ledPlace, 80)); addEventListener('load', ledPlace);
  addEventListener('resize', layout);                 // runs after core.js has sized the screen, so this wins
  addEventListener('orientationchange', () => setTimeout(layout, 60));
  addEventListener('load', layout);
  laidOut = true;                   // once more when every script is in: the CLIP and PIC buttons are made after this file runs
  layout();

  /* ---------- playing: buttons ---------- */
  let editing = false, selected = null;
  const tick = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* no buzzer: fine */ } };   // a tiny buzz on a press, where the phone has one
  /* a short soft click, like a rubber dome going down: many phones will not buzz for a web page, so the ear gets the press.
     It obeys the game's own sound setting (SOUND in the menu). */
  let clickAc = null;
  const click = strong => {
    try {
      if (G.audio && G.audio.isMuted && G.audio.isMuted()) return;
      clickAc = clickAc || new (window.AudioContext || window.webkitAudioContext)();
      const t = clickAc.currentTime, o = clickAc.createOscillator(), g = clickAc.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(strong ? 190 : 150, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.04);
      g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); g.connect(clickAc.destination); o.start(t); o.stop(t + 0.06);
    } catch (e) { /* no sound here: fine */ }
  };
  ['start'].concat(EXTRA.map(e => e.k)).forEach(k => {   // MENU (and a game's own pills) are plain buttons. A and B (and A2, B2) are wired with the roll, just below
    const el = ctl[k], src = 't:' + k;
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (editing) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      el.classList.add('on'); tick(8); G.input.press(src, k);
    });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); el.classList.remove('on'); G.input.release(src); }));
  });

  /* THE ROLL is part of the base controls (Tom, 2026-12-01): every page has it between A and B, whether or not the story maps
     anything to holding both. A page with FOUR buttons has it between every pair of neighbours (A-B, A2-B2, A-A2, B-B2).
     A touch screen sees a thumb as one point, so a real handheld's "side of the thumb on both buttons" is made two ways:
       the strip between two neighbours counts as BOTH of them; and
       a thumb that starts on a button KEEPS that button until it lifts (the latch), while the neighbour is down only while the thumb
       is on it or on the strip. So one thumb can hold B2 and tap A2, and roll back, without ever letting go of B2.
     A small buzz and a soft click say the roll has engaged. What the buttons send is the ordinary G.input.press and release. */
  (function () {
    const KS = FOUR ? ['a', 'b', 'a2', 'b2'] : ['a', 'b'], ROLLS = FOUR ? [['a', 'b'], ['a2', 'b2'], ['a', 'a2'], ['b', 'b2']] : [['a', 'b']];
    const rollEl = ROLLS.map(r => pad.querySelector('[data-r="' + r.join(',') + '"]'));
    let geo = null;
    layRolls = function () {
      geo = {};
      KS.forEach(k => { const el = ctl[k]; geo[k] = { x: parseFloat(el.style.left), y: parseFloat(el.style.top), r: parseFloat(el.style.width) / 2 }; });   // the centre, as laid out (a pressed cap sinks, its place does not)
      ROLLS.forEach((r, i) => {
        const A = geo[r[0]], B = geo[r[1]], dx = A.x - B.x, dy = A.y - B.y, len = Math.hypot(dx, dy), half = Math.min(A.r, B.r) * 0.5, el = rollEl[i];
        el.style.left = (A.x + B.x) / 2 + 'px'; el.style.top = (A.y + B.y) / 2 + 'px'; el.style.width = len + 'px'; el.style.height = half * 2 + 'px';
        el.style.transform = 'translate(-50%,-50%) rotate(' + Math.atan2(dy, dx) + 'rad)';
        el.style.display = len > A.r + B.r + 2 ? '' : 'none';                                  // nothing to roll across when the two buttons touch
        geo[r.join(',')] = half;
      });
    };
    /* which buttons a point is on: a button, or (on a strip) the two it joins */
    function zoneAt(x, y) {
      const on = KS.filter(k => Math.hypot(x - geo[k].x, y - geo[k].y) <= geo[k].r + 2);
      if (on.length) return on;
      let best = [], bd = 1e9;
      ROLLS.forEach(r => {
        const A = geo[r[0]], B = geo[r[1]], vx = A.x - B.x, vy = A.y - B.y, t = Math.max(0, Math.min(1, ((x - B.x) * vx + (y - B.y) * vy) / (vx * vx + vy * vy)));
        const d = Math.hypot(x - (B.x + vx * t), y - (B.y + vy * t));
        if (d <= geo[r.join(',')] + 3 && d < bd) { bd = d; best = r; }
      });
      return best;
    }
    const ptrs = new Map(), down = {}; let rolled = false;        // pointerId -> { anchor, over }: lists of buttons
    function sync() {
      const want = {}, lit = ROLLS.map(() => false); let any = false;
      ptrs.forEach(p => {
        const mine = KS.filter(k => p.anchor.indexOf(k) >= 0 || p.over.indexOf(k) >= 0);
        mine.forEach(k => { want[k] = true; });
        ROLLS.forEach((r, i) => { if (mine.indexOf(r[0]) >= 0 && mine.indexOf(r[1]) >= 0) { lit[i] = true; any = true; } });
      });
      KS.forEach(k => {
        if (want[k] && !down[k]) { G.input.press('t:' + k, k); tick(8); }
        if (!want[k] && down[k]) G.input.release('t:' + k);
        down[k] = !!want[k]; ctl[k].classList.toggle('on', !!want[k]);
      });
      if (any && !rolled) { tick(16); click(true); }               // the roll engaged: one thumb now has two buttons
      rolled = any; rollEl.forEach((el, i) => el.classList.toggle('on', lit[i]));
    }
    const wire = (el, own) => {
      el.addEventListener('pointerdown', e => {
        if (editing) return; e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
        const z = zoneAt(e.clientX, e.clientY);
        ptrs.set(e.pointerId, { anchor: z.length ? z : own, over: [] }); sync();
      });
      el.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p || editing) return; const z = zoneAt(e.clientX, e.clientY); if (z.join() !== p.over.join()) { p.over = z; sync(); } });
      ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); if (ptrs.delete(e.pointerId)) sync(); }));
    };
    KS.forEach(k => wire(ctl[k], [k]));
    ROLLS.forEach((r, i) => wire(rollEl[i], r));
    layRolls();
    G.padFour = { geo: () => geo, zoneAt, rolls: ROLLS };            // for checks
  })();
  /* the thumb stick. It floats: its centre is wherever the thumb came down, and it follows a thumb that
     pushes past its edge, so turning back never needs a long reach.
     How far the thumb is pushed, 0 (centre) to 1 (edge), decides what happens:
       under REST  nothing                 REST to FULL  a stroll          over FULL  the usual pace
     Each line has a second, lower value for letting go again (so a thumb resting right on a line does
     not flicker), and a new direction has to win clearly over the one already held (TURN). */
  (function () {
    const el = ctl.dpad, base = el.querySelector('u'), knob = el.querySelector('i');
    const REACH = 0.6;                                   // how far the knob travels, as a part of the stick's radius
    const REST = 0.26, REST_OFF = 0.16, FULL = 0.74, FULL_OFF = 0.58, TURN = 1.35;
    const SLANT_KEEP = 0.14;                             // eight-way stories: extra angle (about 8 degrees) a held slice keeps on each side
    let cur = null, cur2 = null, sector = -1, full = false, active = false, ox = 0, oy = 0;
    /* TAP: a thumb that comes down on an ARM of the cross presses that way at once, at the usual pace, like a real D-pad (a quick tap turns
       the hero, or steps one tile). Coming down on the hub in the middle, it is the floating stick as before. */
    const TAP_HUB = 0.2; let digital = false;
    function out(dir, isFull, dir2) {
      dir2 = dir2 || null;
      /* In a menu or a scene (G.busy) the stick is one press per push: once it has pressed a way, a thumb that drifts, overshoots or rocks back on the
         way home does not press another way until it has come back to the middle. (Walking, which is not busy, still turns freely.) */
      if (G.busy && !G.freeStick) { if (cur && dir && dir !== cur) return; dir2 = null; }   // (G.freeStick: a story's busy moment where he still swims or walks freely, slants and all, e.g. Survivor's dive)
      const changed = dir !== cur || dir2 !== cur2;
      if (dir !== cur) { if (cur) G.input.release('t:dpad'); cur = dir; if (cur) G.input.press('t:dpad', cur); }
      if (dir2 !== cur2) { if (cur2) G.input.release('t:dpad2'); cur2 = dir2; if (cur2) G.input.press('t:dpad2', cur2); }   // the second half of a slant
      if (changed) { ['up', 'down', 'left', 'right'].forEach(d => el.classList.toggle('d-' + d, cur === d || cur2 === d)); if (cur) { tick(6); click(!!cur2); } }   // the cross rocks toward what is pressed
      if (!cur) sector = -1;
      full = !!(cur && isFull);
      G.input.speed = cur ? (full ? 2 : 1) : 0;          // read by the engine when a step starts
      el.classList.toggle('full', full);
    }
    const move = (node, x, y) => { node.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };   // the ghost follows the thumb
    function at(e, first) {
      const r = el.getBoundingClientRect(), R = r.width / 2, cx = r.left + R, cy = r.top + R, max = R * REACH;
      if (first) { ox = e.clientX; oy = e.clientY; digital = Math.hypot(ox - cx, oy - cy) > R * TAP_HUB; if (digital) { ox = cx; oy = cy; } }   // TAP: on an arm, the push is measured from the middle of the pad
      let dx = e.clientX - ox, dy = e.clientY - oy, d = Math.hypot(dx, dy);
      if (d > max) { ox += dx * (1 - max / d); oy += dy * (1 - max / d); }          // the base follows the thumb
      const far = Math.hypot(ox - cx, oy - cy);
      if (far > R) { ox = cx + (ox - cx) * R / far; oy = cy + (oy - cy) * R / far; }  // but stays on its patch
      dx = e.clientX - ox; dy = e.clientY - oy; d = Math.hypot(dx, dy);
      if (d > max) { dx *= max / d; dy *= max / d; d = max; }
      move(base, ox - cx, oy - cy); move(knob, ox - cx + dx, oy - cy + dy);
      const push = d / max;
      if (push < (cur ? REST_OFF : REST)) return out(null, false);
      if ((G.story && G.story.diagonal) || (G.isIso && G.isIso())) {   // a story that walks eight ways, or the iso view: eight slices of 45 degrees
        const A = Math.PI / 4, ang = Math.atan2(dy, dx);
        const HALF_C = Math.PI / 6, q = Math.round(ang / (2 * A)), offC = ang - q * 2 * A;   // WIDE: a straight way reaches 30 degrees to each side; a slant is what is left between two of them
        let sec = (((Math.abs(offC) <= HALF_C ? q * 2 : q * 2 + (offC > 0 ? 1 : -1)) % 8) + 8) % 8;   // 0 right, 1 down-right, 2 down ... 7 up-right
        if (sector >= 0 && sec !== sector) {             // the slice already held keeps a little extra on each side
          let off = Math.abs(ang - sector * A) % (2 * Math.PI); if (off > Math.PI) off = 2 * Math.PI - off;
          if (off < (sector % 2 ? A - HALF_C : HALF_C) + SLANT_KEEP) sec = sector;
        }
        sector = sec;
        const lr = (sec === 7 || sec <= 1) ? 'right' : (sec >= 3 && sec <= 5) ? 'left' : null;
        const ud = (sec >= 1 && sec <= 3) ? 'down' : (sec >= 5) ? 'up' : null;
        return out(lr || ud, digital || push >= (full ? FULL_OFF : FULL), lr ? ud : null);
      }
      const ax = Math.abs(dx), ay = Math.abs(dy);
      let side = ax > ay;
      if (cur === 'left' || cur === 'right') side = ax * TURN > ay;
      else if (cur) side = ax > ay * TURN;
      out(side ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'), digital || push >= (full ? FULL_OFF : FULL));
    }
    function end() { active = false; el.classList.remove('on'); base.style.transform = ''; knob.style.transform = ''; out(null, false); }
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); if (editing) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      active = true; el.classList.add('on'); at(e, true);
    });
    el.addEventListener('pointermove', e => { if (active && !editing) at(e, false); });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, e => { e.preventDefault(); end(); }));
  })();

  /* ---------- no zooming: a double tap or a pinch must never zoom the page (it can get stuck zoomed) ---------- */
  (function () {
    const stop = e => e.preventDefault(), hard = { passive: false };
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, stop, hard));   // iPhone pinch
    document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, hard);       // any two-finger move
    let lastUp = 0;
    document.addEventListener('touchend', e => { const now = Date.now(); if (now - lastUp < 400) e.preventDefault(); lastUp = now; }, hard);   // double tap
    document.addEventListener('dblclick', stop, hard);
    /* if the page ends up zoomed anyway, ask the browser to lay it out afresh at normal size */
    const meta = document.querySelector('meta[name=viewport]'), vv = window.visualViewport;
    const plain = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no';
    let flip = false;
    function unzoom() { if (meta && vv && vv.scale > 1.02) { flip = !flip; meta.setAttribute('content', plain + (flip ? ', viewport-fit=auto' : '')); } }
    if (vv) vv.addEventListener('resize', unzoom);
    addEventListener('pageshow', unzoom);
  })();

  /* ---------- arranging the controls ---------- */
  function save() { try { localStorage.setItem(KEY, JSON.stringify(layouts)); } catch (e) { /* storage off: the layout lasts until the page closes */ } }
  /* SWAP (Tom, 2026-12-02): in the arrange bar, tap SWAP, then two buttons: they trade jobs. Kept on this device for this page
     (src/core.js, SWAPPED BUTTONS). A swapped cap shows small, under its own letter, the job it now does. RESET puts them back. */
  const SWAPPABLE = ['a', 'b', 'a2', 'b2'].filter(k => ctl[k]);
  let swapping = null;                                   // null, or [] then [first] while picking two buttons
  function showSwaps() {
    const m = G.input.swaps ? G.input.swaps() : {};
    SWAPPABLE.forEach(k => { const el = ctl[k]; let sub = el.querySelector('sub'); const to = m[k];
      if (to) { if (!sub) { sub = document.createElement('sub'); el.appendChild(sub); } sub.textContent = '= ' + to.toUpperCase(); } else if (sub) sub.remove(); });
    const b = document.querySelector('#gk-bar [data-do=swap]'); if (b) b.textContent = swapping ? (swapping.length ? 'NOW THE OTHER' : 'TAP A BUTTON') : 'SWAP';
    SWAPPABLE.forEach(k => ctl[k].classList.toggle('pick', !!(swapping && swapping[0] === k)));
  }
  function swapTap(k) {
    if (SWAPPABLE.indexOf(k) < 0) return;
    if (!swapping.length) { swapping = [k]; showSwaps(); return; }
    if (swapping[0] !== k && G.input.swapTwo) G.input.swapTwo(swapping[0], k);
    swapping = null; tick && tick(12); showSwaps();
  }
  function select(k) { selected = k; Object.keys(ctl).forEach(q => ctl[q].classList.toggle('sel', q === k)); }
  function setEditing(on) {
    editing = on; pad.classList.toggle('edit', on); if (!on) { swapping = null; showSwaps(); }
    if (on) select('a'); else { select(null); save(); }
    if (G.input.clear) G.input.clear();
  }
  { const gear = document.getElementById('gk-gear');
    if (CON.gear === 'none') gear.style.display = 'none';       // no gear at all: the story opens the arranging itself, with G.pad.arrange(true)
    else
    if (CON.gear && typeof CON.gear === 'string') {               // the game's own settings: the gear is a button like the others (still DONE while arranging)
      gear.addEventListener('pointerdown', e => { e.preventDefault(); if (editing) { setEditing(false); return; } tick(8); G.input.press('t:gear', CON.gear); });
      ['pointerup', 'pointercancel'].forEach(ev => gear.addEventListener(ev, e => { e.preventDefault(); G.input.release('t:gear'); }));
    } else gear.addEventListener('pointerdown', e => { e.preventDefault(); setEditing(!editing); }); }
  Object.keys(ctl).forEach(k => {
    const el = ctl[k]; let drag = null;
    el.addEventListener('pointerdown', e => {
      if (!editing) return;
      if (swapping) { e.preventDefault(); swapTap(k); return; }
      e.preventDefault(); select(k);
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      settle(mode(), k);
      const p = layouts[mode()][k]; drag = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    });
    el.addEventListener('pointermove', e => {
      if (!editing || !drag) return;
      const p = layouts[mode()][k];
      const sp = spaceOf(p);                              // it moves inside its own free space, so it cannot be dragged onto the screen
      p.x = Math.max(0.04, Math.min(0.96, drag.px + (e.clientX - drag.x) / sp.w));
      p.y = Math.max(0.04, Math.min(0.96, drag.py + (e.clientY - drag.y) / sp.h));
      layout();
    });
    ['pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, () => { drag = null; }));
  });
  document.getElementById('gk-bar').addEventListener('pointerdown', e => {
    const act = e.target.getAttribute && e.target.getAttribute('data-do'); if (!act) return;
    e.preventDefault();
    const m = mode();
    if (act === 'done') return setEditing(false);
    if (act === 'top') { topGap = TOPS[(TOPS.indexOf(topGap) + 1) % TOPS.length]; try { localStorage.setItem(TOP_KEY, String(topGap)); } catch (e) { /* fine */ } e.target.textContent = 'TOP: ' + topGap; layout(); return; }
    if (act === 'pos') { toolsPos = POSES[(POSES.indexOf(toolsPos) + 1) % POSES.length]; try { localStorage.setItem(POS_KEY, toolsPos); } catch (e) { /* fine */ } e.target.textContent = 'POS: ' + toolsPos.toUpperCase(); layout(); return; }
    if (act === 'case') return setCase(CASES[(CASES.indexOf(caseNow) + 1) % CASES.length]);
    if (act === 'swap') { swapping = swapping ? null : []; return showSwaps(); }
    if (act === 'reset') { layouts[m] = clone(DEFAULTS[m]); swapping = null; if (G.input.setSwaps) G.input.setSwaps({}); showSwaps(); }
    else if (selected) { const p = layouts[m][selected]; p.s = Math.max(0.08, Math.min(1, p.s * (act === 'bigger' ? 1.1 : 1 / 1.1))); }
    layout();
  });

  document.querySelector('#gk-bar [data-do=pos]').textContent = 'POS: ' + toolsPos.toUpperCase();
  document.querySelector('#gk-bar [data-do=top]').textContent = 'TOP: ' + topGap;
  showSwaps();
  G.pad = { arrange: on => setEditing(on !== false), layouts: () => clone(layouts), swapTap: k => { if (!swapping) swapping = []; swapTap(k); }, editing: () => editing, layout, setCase, caseNow: () => caseNow };
})();
