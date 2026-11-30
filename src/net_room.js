/* net_room.js - ENGINE. A tiny shared "room" two or more people can be in at once.
   It keeps four things in sync: PLAYERS (where everyone stands and how they look), CLAIMS (who is working at which
   station), CHAT (a log that is kept for good) and who is ONLINE. No libraries and no build step.

   Where the data lives
     - With a database address in src/net_config.js it uses a free Firebase Realtime Database over plain web requests
       (writes are fetch() calls, changes arrive as a server-sent event stream). See devroom/README.md for the setup.
     - With no address it runs in DEMO mode: everything stays in this browser, and two tabs of the same page act as two
       people. Handy for trying it out and for tests. The chat log is kept in the browser's storage.
   Both use the same code above them, so the game does not care which one it has.

   Using it
     const room = G.createRoom({ dbUrl, room: 'a-secret-code', name: 'TYLER', onChat: (msg, isHistory) => {}, onChange: () => {} });
     room.move(x, y, dir)   say where you stand          room.setLook({...})   how you look
     room.claim('piano')    "I am working here"           room.release('piano')
     room.putGame('c4', {...})     write a shared game's state; everyone reads it from room.games.c4
     room.putSprite(key, rows)     share a hand-drawn picture (see src/sprites.js); everyone reads it from room.sprites
     room.say('hello')      add to the chat log           room.online('TOM')    is Tom here right now?
     room.players / room.claims / room.chat / room.status ('connecting' | 'online' | 'demo' | 'error') / room.error */
(function () {
  'use strict';
  const G = window.G = window.G || {};

  const SV = { '.sv': 'timestamp' };           // "the server's clock", filled in by the database when it stores the value
  const BEAT_MS = 6000, STALE_MS = 20000;      // a heartbeat every 6 s; nobody heard from for 20 s counts as gone
  const CHAT_LOAD = 60, CHAT_KEEP = 300;
  const spriteId = key => String(key).replace(/[^A-Za-z0-9_-]/g, c => '~' + c.charCodeAt(0).toString(16).padStart(2, '0'));   // a database key may not hold . / # $ [ ]
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---- the little data tree each side keeps a copy of ---- */
  function putAt(root, path, data) {
    const parts = path.split('/').filter(Boolean);
    if (!parts.length) return (data && typeof data === 'object') ? data : {};
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node[parts[i]] || typeof node[parts[i]] !== 'object') node[parts[i]] = {};
      node = node[parts[i]];
    }
    const last = parts[parts.length - 1];
    if (data == null) delete node[last]; else node[last] = data;
    return root;
  }
  function patchAt(root, path, data) {
    const base = path.replace(/\/+$/, '');
    for (const k in data) root = putAt(root, base + '/' + k, data[k]);
    return root;
  }
  const withTime = v => JSON.parse(JSON.stringify(v, (k, x) => (x && x['.sv'] === 'timestamp') ? Date.now() : x));

  /* ---- Firebase backend: plain fetch, no SDK ---- */
  function firebaseBackend(dbUrl, room) {
    const base = dbUrl.replace(/\/+$/, '') + '/rooms/' + encodeURIComponent(room) + '/';
    const stops = []; let handlers = {}, closed = false;
    const B = { onStatus() {}, onPeerHello() {} };

    B.write = function (method, path, body, opts) {
      const init = { method, keepalive: !!(opts && opts.keepalive) };
      if (body !== undefined) { init.body = JSON.stringify(body); init.headers = { 'Content-Type': 'application/json' }; }
      return fetch(base + path + '.json', init).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
    };

    async function readStream(url, onEvent, onOpen) {
      const res = await fetch(url, { headers: { Accept: 'text/event-stream' } });
      if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
      onOpen();
      const reader = res.body.getReader(), dec = new TextDecoder(); let buf = '', ev = null;
      for (;;) {
        const { value, done } = await reader.read(); if (done) return;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).replace(/\r$/, ''); buf = buf.slice(i + 1);
          if (line.startsWith('event:')) ev = line.slice(6).trim();
          else if (line.startsWith('data:')) {
            if (ev === 'cancel' || ev === 'auth_revoked') throw new Error('stream ' + ev);
            if (ev === 'put' || ev === 'patch') { try { onEvent(ev, JSON.parse(line.slice(5).trim())); } catch (e) { /* skip a bad line */ } }
          } else if (line === '') ev = null;
        }
      }
    }
    /* keep a stream open for ever, reconnecting with a short pause; a 400 on a query stream falls back to polling */
    B.sub = function (path, query, handler) {
      const url = base + path + '.json' + (query || '');
      let polling = false;
      stops.push(() => {});
      (async () => {
        let wait = 500;
        while (!closed) {
          try {
            if (polling) {
              const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
              handler('put', { path: '/', data: await r.json() }); B.onStatus('online', ''); await sleep(3000); continue;
            }
            await readStream(url, handler, () => { wait = 500; B.onStatus('online', ''); });
          } catch (e) {
            if (closed) return;
            if (e.status === 400 && query) { polling = true; continue; }
            B.onStatus('error', String(e.message || e) + (e.status === 401 || e.status === 403 ? ' (check the database rules)' : ''));
          }
          await sleep(wait); wait = Math.min(wait * 2, 8000);
        }
      })();
    };
    B.close = () => { closed = true; };
    return B;
  }

  /* ---- DEMO backend: this browser only; tabs talk through BroadcastChannel ---- */
  function demoBackend(room) {
    const KEY = 'devroom-demo-chat-' + room;
    const tree = { players: {}, claims: {}, chat: {}, games: {}, sprites: {} };
    try { (JSON.parse(localStorage.getItem(KEY)) || []).slice(-CHAT_KEEP).forEach(m => { tree.chat[m.key] = m.v; }); } catch (e) { /* no storage */ }
    const subs = []; let ch = null;
    const B = { onStatus() {}, onPeerHello() {} };
    try { ch = new BroadcastChannel('devroom-demo-' + room); } catch (e) { ch = null; }

    function emit(path, ev, data) {            // tell the subscribers whose area contains `path`
      const top = path.split('/').filter(Boolean)[0];
      subs.forEach(s => { if (s.path === top) s.fn(ev, { path: '/' + path.split('/').filter(Boolean).slice(1).join('/'), data }); });
    }
    function apply(method, path, body) {
      const parts = path.split('/').filter(Boolean), top = parts[0];
      if (method === 'PATCH') { patchAt(tree, path, body); emit(path, 'patch', body); }
      else if (method === 'DELETE') { putAt(tree, path, null); emit(path, 'put', null); }
      else { putAt(tree, path, body); emit(path, 'put', body); }
      if (top === 'chat') {
        try {
          const all = Object.keys(tree.chat).sort().slice(-CHAT_KEEP).map(k => ({ key: k, v: tree.chat[k] }));
          localStorage.setItem(KEY, JSON.stringify(all));
        } catch (e) { /* storage full or off: the chat just will not persist */ }
      }
    }
    B.write = function (method, path, body) {
      const b = body === undefined ? undefined : withTime(body);
      apply(method, path, b);
      if (ch && !(path.split('/')[0] === 'chat' && false)) ch.postMessage({ op: 'w', method, path, body: b });
      return Promise.resolve();
    };
    B.sub = function (path, query, handler) {
      subs.push({ path, fn: handler });
      handler('put', { path: '/', data: tree[path] || null });
      setTimeout(() => B.onStatus('demo', ''), 0);
    };
    if (ch) {
      ch.onmessage = e => {
        const m = e.data;
        if (m.op === 'w') apply(m.method, m.path, m.body);
        else if (m.op === 'hello') B.onPeerHello();
      };
      setTimeout(() => ch.postMessage({ op: 'hello' }), 50);
    }
    B.close = () => { if (ch) ch.close(); };
    return B;
  }

  /* ---- the room ---- */
  G.cleanName = s => String(s || '').toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 12) || 'GUEST';

  G.createRoom = function (cfg) {
    const name = G.cleanName(cfg.name);
    const demo = !cfg.dbUrl;
    const B = demo ? demoBackend(cfg.room || 'demo') : firebaseBackend(cfg.dbUrl, cfg.room || 'room');
    const R = { name, demo, status: demo ? 'demo' : 'connecting', error: '', players: {}, claims: {}, games: {}, sprites: {}, chat: [], offset: demo ? 0 : null };
    const seen = new Set();
    let playersRoot = {}, claimsRoot = {}, gamesRoot = {}, spritesRoot = {}, chatRoot = {}, lastSent = '', lastSend = 0, beatTimer = null, ready = { chat: false };

    const changed = () => { try { cfg.onChange && cfg.onChange(); } catch (e) { console.error(e); } };
    B.onStatus = (s, err) => { if (R.status !== s || R.error !== err) { R.status = demo ? 'demo' : s; R.error = err || ''; changed(); } };

    const serverNow = () => Date.now() + (R.offset || 0);
    R.serverNow = serverNow;
    R.online = n => {
      if (n === name) return true;
      const p = R.players[n];
      return !!(p && typeof p.t === 'number' && R.offset != null && serverNow() - p.t < STALE_MS);
    };
    R.onlineNames = () => Object.keys(R.players).filter(R.online).sort();
    R.claimOf = station => { const c = R.claims[station]; return (c && c.by && R.online(c.by)) ? c.by : null; };

    function apply(root, ev, d) {
      if (!d || typeof d.path !== 'string') return root;
      return ev === 'patch' ? patchAt(root, d.path, d.data || {}) : putAt(root, d.path, d.data);
    }
    B.sub('players', '', (ev, d) => {
      playersRoot = apply(playersRoot, ev, d); R.players = playersRoot;
      const me = playersRoot[name];
      if (!demo && me && typeof me.t === 'number') R.offset = me.t - Date.now();     // learn the server's clock from our own heartbeat
      changed();
    });
    B.sub('claims', '', (ev, d) => { claimsRoot = apply(claimsRoot, ev, d); R.claims = claimsRoot; changed(); });
    B.sub('games', '', (ev, d) => { gamesRoot = apply(gamesRoot, ev, d); R.games = gamesRoot; changed(); });
    B.sub('sprites', '', (ev, d) => { spritesRoot = apply(spritesRoot, ev, d); R.sprites = spritesRoot; changed(); });
    B.sub('chat', '?orderBy=%22%24key%22&limitToLast=' + CHAT_LOAD, (ev, d) => {
      chatRoot = apply(chatRoot, ev, d);
      const history = !ready.chat; ready.chat = true;
      Object.keys(chatRoot).sort().forEach(k => {
        if (seen.has(k)) return;
        seen.add(k);
        const m = Object.assign({ key: k }, chatRoot[k]);
        if (typeof m.t !== 'number') m.t = serverNow();
        R.chat.push(m); if (R.chat.length > CHAT_KEEP) R.chat.shift();
        try { cfg.onChat && cfg.onChat(m, history); } catch (e) { console.error(e); }
      });
      changed();
    });

    const mine = () => (R.players[name] ? { x: R.players[name].x, y: R.players[name].y, d: R.players[name].d } : {});
    const send = (method, path, body, opts) => B.write(method, path, body, opts).catch(e => { B.onStatus('error', 'write failed: ' + e.message); throw e; });

    R.beat = extra => send('PATCH', 'players/' + name, Object.assign({ t: SV }, extra || {}));
    R.move = function (x, y, d) {
      const key = x + ',' + y + ',' + d, now = Date.now();
      if (key === lastSent) return;
      if (now - lastSend < 110) { clearTimeout(R._mv); R._mv = setTimeout(() => R.move(x, y, d), 120); return; }
      lastSent = key; lastSend = now;
      R.beat({ x, y, d }).catch(() => {});
    };
    R.setLook = look => R.beat({ look }).catch(() => {});
    R.claim = station => send('PUT', 'claims/' + station, { by: name, t: SV });
    R.release = (station, opts) => send('DELETE', 'claims/' + station, undefined, opts);
    R.releaseMine = opts => Object.keys(R.claims).filter(s => R.claims[s] && R.claims[s].by === name).forEach(s => R.release(s, opts).catch(() => {}));
    R.putGame = (id, data) => send('PUT', 'games/' + id, Object.assign({ t: SV }, data));      // a shared game board: whole state in, last write wins
    /* a hand-drawn picture (src/sprites.js): its name, and its rows as text. Empty text means "put it back to the code painter". */
    R.putSprite = (key, rows) => send('PUT', 'sprites/' + spriteId(key), { k: key, d: rows || '', by: name, t: SV });
    R.say = function (text, kind) {
      const m = String(text || '').trim().slice(0, 240);
      if (!m) return Promise.resolve(false);
      const key = String(Date.now()).padStart(14, '0') + '-' + Math.random().toString(36).slice(2, 6);
      const v = { n: name, k: kind === 'c' ? 'c' : 'h', m, t: SV };
      seen.add(key);
      const local = { key, n: v.n, k: v.k, m, t: serverNow() };
      R.chat.push(local); try { cfg.onChat && cfg.onChat(local, false); } catch (e) { console.error(e); }
      changed();
      return send('PUT', 'chat/' + key, v).then(() => true);
    };

    B.onPeerHello = () => {                         // a new tab said hello: tell it where we are and what we hold
      const p = R.players[name]; if (p) R.beat({ x: p.x, y: p.y, d: p.d, look: p.look });
      Object.keys(R.claims).forEach(s => { if (R.claims[s] && R.claims[s].by === name) R.claim(s); });
    };

    R.beat().catch(() => {});
    beatTimer = setInterval(() => { R.beat().catch(() => {}); changed(); }, BEAT_MS);
    R.close = () => { clearInterval(beatTimer); clearTimeout(R._mv); B.close(); };
    if (typeof addEventListener === 'function') addEventListener('pagehide', () => R.releaseMine({ keepalive: true }));
    return R;
  };
})();
