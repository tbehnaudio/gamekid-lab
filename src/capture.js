/* capture.js - ENGINE. Take a picture of the game screen, or of the last couple of seconds of play, and put
   it on the clipboard so it can be pasted straight into a chat (to show someone, or an AI, what happened).

     PIC   key C, or the PIC button    one picture of the screen as it is now, four times life size
     CLIP  key V, or the CLIP button   the last 2.4 seconds as one picture: 36 small frames in reading order,
                                        oldest first, each stamped with its time and where the hero was

   CLIP looks backward: do the thing, then press it. Nothing has to be switched on first.
   Where the browser will not allow copying (a phone opened over plain home Wi-Fi), the picture is shown
   on the page instead: press and hold it and choose Copy or Save.
   It only ever reads the screen. It changes nothing in the game. */
(function () {
  'use strict';
  const G = window.G;
  const cv = document.getElementById('screen');
  if (!G || !cv) return;
  const W = 160, H = 144, KEEP = 36, EVERY_MS = 66;        // 36 frames, one every 66 ms: about 2.4 seconds

  /* ---- always remember the last few seconds (small copies of the screen, plus a few facts) ---- */
  const ring = [];
  let head = 0, lastT = 0;
  function note() {
    const P = G.player;
    return { t: performance.now(), scene: G.state ? G.state.scene : '?',
      at: P ? P.tx + ',' + P.ty : '', step: P && P.moving ? P.prog : -1, pace: P && P.moving ? (P.speed || 2) : 0,
      run: !!G.run, busy: !!G.busy };
  }
  function sample(t) {
    requestAnimationFrame(sample);
    if (t - lastT < EVERY_MS) return;
    lastT = t;
    let slot = ring[head];
    if (!slot) { const c = document.createElement('canvas'); c.width = W; c.height = H; slot = ring[head] = { c, x: c.getContext('2d'), n: null }; }
    slot.x.drawImage(cv, 0, 0); slot.n = note();
    head = (head + 1) % KEEP;
  }
  requestAnimationFrame(sample);
  const recent = () => { const out = []; for (let i = 0; i < KEEP; i++) { const s = ring[(head + i) % KEEP]; if (s && s.n) out.push(s); } return out; };

  /* ---- build the pictures ---- */
  function still() {
    const S = 4, c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0, c.width, c.height);
    return c;
  }
  function clip() {
    const fr = recent(), S = 2, COLS = 6, GAP = 2, TOP = 20, fw = W * S, fh = H * S;
    const rows = Math.max(1, Math.ceil(fr.length / COLS));
    const c = document.createElement('canvas'); c.width = COLS * (fw + GAP) + GAP; c.height = TOP + rows * (fh + GAP) + GAP;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#231f45'; x.fillRect(0, 0, c.width, c.height);
    x.font = 'bold 13px monospace'; x.textBaseline = 'top'; x.fillStyle = '#fff4e0';
    const endT = fr.length ? fr[fr.length - 1].n.t : 0, span = fr.length ? ((endT - fr[0].n.t) / 1000).toFixed(1) : '0';
    x.fillText((G.story && G.story.id ? G.story.id : 'game') + ' ' + (G.VERSION || '') + ' | last ' + span + ' s | ' + fr.length + ' frames, oldest first, read left to right | ' +
      (G.input && G.input.mode ? G.input.mode() : '') + ' | ' + new Date().toLocaleTimeString(), 4, 4);
    fr.forEach((f, i) => {
      const px = GAP + (i % COLS) * (fw + GAP), py = TOP + Math.floor(i / COLS) * (fh + GAP);
      x.drawImage(f.c, px, py, fw, fh);
      const n = f.n, label = '#' + (i + 1) + ' ' + ((n.t - endT) / 1000).toFixed(2) + 's ' + (n.at ? '(' + n.at + ')' : n.scene) +
        (n.pace ? ' pace' + n.pace : '') + (n.run ? ' RUN' : '') + (n.busy ? ' busy' : '');
      x.font = '11px monospace';
      x.fillStyle = 'rgba(35,31,69,.85)'; x.fillRect(px, py + fh - 14, x.measureText(label).width + 6, 14);
      x.fillStyle = '#fff4e0'; x.fillText(label, px + 3, py + fh - 12);
    });
    return c;
  }

  /* ---- hand the picture over: clipboard if the browser allows it, otherwise show it to press-and-hold ---- */
  const toBlob = c => new Promise(res => c.toBlob(res, 'image/png'));
  let panel = null;
  function show(c, why) {
    if (panel) panel.remove();
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(35,31,69,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;font:bold 14px monospace;color:#fff4e0;text-align:center;touch-action:auto;-webkit-user-select:auto;user-select:auto';
    const img = new Image(); img.src = c.toDataURL('image/png');
    img.style.cssText = 'max-width:100%;max-height:70%;image-rendering:pixelated;border:2px solid #8a82c4;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto';
    const msg = document.createElement('div'); msg.textContent = why + ' Press and hold the picture (or right-click it) and choose Copy. Then paste it into the chat.';
    const close = document.createElement('button'); close.textContent = 'CLOSE';
    close.style.cssText = 'font:bold 14px monospace;padding:8px 18px;border:0;border-radius:8px;background:#e8a020;color:#231f45';
    close.addEventListener('click', () => { panel.remove(); panel = null; });
    panel.append(msg, img, close); document.body.appendChild(panel);
  }
  function give(c, what) {
    const done = () => { if (G.toast) G.toast(what + ' COPIED. PASTE IT IN THE CHAT'); };
    const fail = () => show(c, 'Could not copy by itself.');
    if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) return show(c, 'This browser will not copy by itself here.');
    try {                                                  // some browsers want the picture promised at once, inside the click
      navigator.clipboard.write([new ClipboardItem({ 'image/png': toBlob(c) })]).then(done, fail);
    } catch (e) {                                          // others want the finished picture
      toBlob(c).then(b => navigator.clipboard.write([new ClipboardItem({ 'image/png': b })])).then(done, fail);
    }
  }
  const pic = () => give(still(), 'PICTURE'), film = () => give(clip(), 'CLIP');
  G.capture = { pic, clip: film, still, sheet: clip, frames: () => recent().length };

  /* ---- keys C and V (never while typing, never with Cmd/Ctrl held: Cmd+C and Cmd+V stay copy and paste) ---- */
  addEventListener('keydown', e => {
    const tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const k = (e.key || '').toLowerCase();
    if (k === 'c') pic(); else if (k === 'v') film();
  });

  /* ---- two small buttons in the corner (stacked above the gear on a phone) ---- */
  const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const box = document.createElement('div');
  box.id = 'gk-cap';
  box.style.cssText = 'position:fixed;z-index:7;display:flex;gap:6px;' + (touch ? 'right:10px;bottom:52px;flex-direction:column-reverse' : 'right:10px;bottom:10px');
  [['PIC', 'C', pic], ['CLIP', 'V', film]].forEach(([name, key, fn]) => {
    const b = document.createElement('button');
    b.textContent = touch ? name : name + ' (' + key + ')'; b.title = name === 'PIC' ? 'Copy a picture of the screen' : 'Copy the last 2.4 seconds as one picture';
    b.style.cssText = 'font:bold ' + (touch ? '9px' : '11px') + ' monospace;border:2px solid #4a4580;border-radius:8px;background:#231f45;color:#8a82c4;opacity:.8;cursor:pointer;touch-action:manipulation;' + (touch ? 'width:34px;height:34px;padding:0' : 'padding:5px 9px');
    b.addEventListener('click', e => { e.preventDefault(); b.blur(); fn(); });
    box.appendChild(b);
  });
  document.body.appendChild(box);
})();
