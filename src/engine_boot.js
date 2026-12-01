/* engine_boot.js - ENGINE. The 60 fps update/draw loop and G.boot(). Load this script LAST in
   a story's page (for example mockingbird.html): it starts the game as soon as it loads. */
(function () {
  'use strict';
  const G = window.G;

  function update() {
    G.tick++;
    if (G.player) { G.stepEnt(G.player); G.npcs.forEach(G.stepEnt); }
    if (G.state.scene === 'world' && !G.busy) G.updateWorld();
    if (G.btl) { if (G.btl.shakeE > 0) G.btl.shakeE--; if (G.btl.shakeP > 0) G.btl.shakeP--; }
    if (G.toastUI && --G.toastUI.t <= 0) G.toastUI = null;
    if (G.flashN > 0) G.flashN--;
    if (G.tpFx && G.tpFx.t > 0) G.tpFx.t--;
    G.flushFrame();
  }

  let last = 0, acc = 0;
  const STEP = 1000 / 60;
  function loop(t) {
    acc += Math.min(100, t - last); last = t;
    while (acc >= STEP) { update(); acc -= STEP; }
    G.draw();
    requestAnimationFrame(loop);
  }

  G.boot = function () {
    if (G.refreshDrawn) G.refreshDrawn();                    // hand-drawn pictures (art/drawn.js) now know which story this is
    if (/[?&]catalog=1/.test(location.search)) return;       // the Dev Room painter loads a page this way only to list its pictures
    const go = () => { requestAnimationFrame(t => { last = t; loop(t); }); G.runScript(G.titleFlow); };
    /* the Dev Room's unsaved work (src/live_records.js) is laid over the committed pictures first; this waits for it a second at most */
    if (G.liveRecords) G.liveRecords().then(go, go); else go();
  };
  G.boot();
})();
