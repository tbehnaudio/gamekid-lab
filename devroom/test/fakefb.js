const http = require('http');
module.exports = function start() {
  let db = {}; const streams = [];
  const get = p => p.reduce((n, k) => (n && typeof n === 'object') ? n[k] : undefined, db);
  const stamp = v => JSON.parse(JSON.stringify(v, (k, x) => (x && x['.sv'] === 'timestamp') ? Date.now() : x));
  function set(p, v) { if (!p.length) { db = v || {}; return; } let n = db; for (let i = 0; i < p.length - 1; i++) { if (typeof n[p[i]] !== 'object' || !n[p[i]]) n[p[i]] = {}; n = n[p[i]]; } if (v == null) delete n[p[p.length - 1]]; else n[p[p.length - 1]] = v; }
  function push(p, ev, data) {
    streams.forEach(s => {
      const n = s.p.length;
      if (p.slice(0, n).join('/') === s.p.join('/') || s.p.slice(0, p.length).join('/') === p.join('/')) {
        const rel = '/' + p.slice(n).join('/');
        if (p.length >= n) s.res.write('event: ' + ev + '\ndata: ' + JSON.stringify({ path: rel, data }) + '\n\n');
        else s.res.write('event: put\ndata: ' + JSON.stringify({ path: '/', data: get(s.p) || null }) + '\n\n');
      }
    });
  }
  const log = [];
  const srv = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    const u = new URL(req.url, 'http://x'); const p = u.pathname.replace(/\.json$/, '').split('/').filter(Boolean);
    let body = ''; req.on('data', c => body += c); req.on('end', () => {
      log.push(req.method + ' ' + u.pathname);
      if (req.method === 'GET' && (req.headers.accept || '').includes('event-stream')) {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.write('event: put\ndata: ' + JSON.stringify({ path: '/', data: get(p) || null }) + '\n\n');
        streams.push({ p, res }); res.on('close', () => { const i = streams.findIndex(s => s.res === res); if (i >= 0) streams.splice(i, 1); }); return;
      }
      if (req.method === 'GET') { res.end(JSON.stringify(get(p) || null)); return; }
      const data = body ? stamp(JSON.parse(body)) : null;
      if (req.method === 'PUT') { set(p, data); push(p, 'put', data); }
      else if (req.method === 'PATCH') { for (const k in data) { set(p.concat(k), data[k]); push(p.concat(k), 'put', data[k]); } }
      else if (req.method === 'DELETE') { set(p, null); push(p, 'put', null); }
      res.end('null');
    });
  });
  return new Promise(r => srv.listen(0, () => r({ url: 'http://127.0.0.1:' + srv.address().port, srv, get: () => db, log, close: () => { streams.forEach(s => s.res.end()); srv.close(); } })));
};
