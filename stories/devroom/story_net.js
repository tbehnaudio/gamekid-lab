/* story_net.js - STORY (Dev Room). Joins the room and wires the chat box under the screen.
   Who you are: ?as=TOM in the address, or the name you typed last time (kept in this browser). */
(function () {
  'use strict';
  const G = window.G;
  const cfg = G.NET || {};
  const $ = id => document.getElementById(id);

  const asParam = (location.search.match(/[?&]as=([^&]+)/) || [])[1];
  let name = G.cleanName(asParam ? decodeURIComponent(asParam) : localStorage.getItem('devroom-name') || '');
  if (name === 'GUEST' && !asParam && !localStorage.getItem('devroom-name')) {
    name = G.cleanName(prompt('Who are you in the Dev Room? (TYLER, TOM, ...)', '') || 'GUEST');
  }
  try { localStorage.setItem('devroom-name', name); } catch (e) { /* storage off */ }

  const dev = G.dev = { name, code: cfg.room || 'demo', look: null, room: null };
  const lookKey = 'devroom-look-' + name;
  try { dev.look = JSON.parse(localStorage.getItem(lookKey)); } catch (e) { dev.look = null; }
  if (!dev.look) dev.look = JSON.parse(JSON.stringify(G.lookFor(name)));
  dev.style = () => G.styleFromLook(dev.look);
  dev.setLook = look => {
    dev.look = look; try { localStorage.setItem(lookKey, JSON.stringify(look)); } catch (e) { /* ignore */ }
    if (G.player) G.player.style = dev.style();
    dev.room.setLook(look);
  };
  dev.announce = () => { const P = G.player; dev.room.setLook(dev.look); dev.room.move(P.tx, P.ty, P.dir); };
  dev.focusChat = () => { const i = $('chatin'); if (i) i.focus(); };

  /* ---- the chat dock ---- */
  const logEl = $('chatlog'), stEl = $('chatstatus');
  const fmt = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function addLine(m, isHistory) {
    if (!logEl) return;
    const row = document.createElement('div');
    row.className = 'ln' + (m.k === 'c' ? ' claude' : '') + (m.n === name ? ' mine' : '');
    const who = document.createElement('b'); who.textContent = m.n + (m.k === 'c' && !/CLAUDE/.test(m.n) ? ' (claude)' : '');
    const when = document.createElement('i'); when.textContent = fmt(m.t || Date.now());
    const txt = document.createElement('span'); txt.textContent = ' ' + m.m;     // text only: nothing typed is ever run as page code
    row.append(when, who, txt); logEl.appendChild(row);
    while (logEl.children.length > 200) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
    if (!isHistory && m.n !== name && G.toast && G.state && G.state.scene === 'world') G.toast(m.n + ': ' + m.m);
  }
  function refresh() {
    if (!stEl) return;
    const R = dev.room; if (!R) return;
    const names = R.onlineNames();
    stEl.textContent = (R.status === 'demo' ? 'DEMO (this browser only)' : R.status === 'online' ? 'ONLINE' : R.status === 'error' ? 'NO CONNECTION: ' + R.error : 'CONNECTING...') + '  |  you: ' + name + '  |  here: ' + (names.join(', ') || 'nobody');
    stEl.className = R.status;
  }
  dev.room = G.createRoom({ dbUrl: cfg.dbUrl, room: cfg.room, name, onChat: addLine, onChange: () => { refresh(); if (G.syncSprites) G.syncSprites(); } });
  refresh(); setInterval(refresh, 2000);

  const form = $('chatform'), input = $('chatin');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim(); if (!v) return;
    input.value = '';
    dev.room.say(v).catch(() => addLine({ n: 'SYSTEM', m: 'Could not send. Check the connection light.', t: Date.now(), k: 'c' }, true));
    const cv = $('screen'); if (cv) cv.focus();
  });
  if (input) input.addEventListener('keydown', e => { if (e.key === 'Escape') { input.blur(); const cv = $('screen'); if (cv) cv.focus(); } });
})();
