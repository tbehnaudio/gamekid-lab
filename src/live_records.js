/* live_records.js - ENGINE. Shows the Dev Room's unsaved work in the stories. Everything made in the Dev Room (painted pictures, tuned
   templates, story names and dialogue edits, Map Table edits, library designs) is saved as records in the shared room first and only
   reaches art/drawn.js when someone runs tools/pull_sprites.js after the session. This file reads those records when a story page opens,
   so a change made a minute ago already shows in the story, with no merge in between. The committed file stays the base; the room's
   records are laid over it, like a cache of the current session. Offline, in demo mode or if the room is slow, the story just starts
   from the committed file (it waits at most about a second).
   G.liveRecords() -> a promise that resolves (never rejects) once the records have been laid over G.DRAWN. */
(function () {
  'use strict';
  const G = window.G;
  const spriteLike = k => typeof k === 'string' && k.length < 300;
  G.liveRecords = function () {
    const N = G.NET;
    if (!N || !N.dbUrl || !N.room || /[?&]catalog=1/.test(location.search) || (G.storyId && G.storyId() === 'devroom')) return Promise.resolve(0);
    const url = N.dbUrl.replace(/\/+$/, '') + '/rooms/' + encodeURIComponent(N.room) + '/sprites.json';
    let ctl = null; try { ctl = new AbortController(); } catch (e) { ctl = null; }
    const timer = setTimeout(() => { if (ctl) ctl.abort(); }, 1500);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(r => r.ok ? r.json() : null).then(tree => {
      clearTimeout(timer); let n = 0;
      Object.keys(tree || {}).forEach(id => {
        const s = tree[id]; if (!s || !spriteLike(s.k)) return;
        const d = typeof s.d === 'string' ? s.d : '';
        if (d && !G.validPic(s.k, d)) return;
        if ((G.DRAWN[s.k] || '') === d) return;
        if (d) G.DRAWN[s.k] = d; else delete G.DRAWN[s.k];
        n++;
      });
      if (n && G.forgetPainted) G.forgetPainted();
      return n;
    }).catch(() => { clearTimeout(timer); return 0; });
  };
})();
