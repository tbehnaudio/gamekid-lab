#!/usr/bin/env node
/* tools/notes.js - Claude's side of the Story Editor's prompt box. Notes are saved in the shared room by the Dev Room (the story
   desk, NOTES), one record each: story/<id>/note/<stamp> = 'o|BY|text' (open) or 'd|BY|text|reply' (done).
   Run:  node tools/notes.js                    list the open notes, from the live room
         node tools/notes.js --all              also the done ones
         node tools/notes.js done <key> "what I did"    mark one done and write the reply (the Story Editor shows it)
         node tools/notes.js --from f.json      read a saved copy of the room's "sprites" node (for testing; "done" then only prints)
   Then run  node tools/pull_sprites.js  and commit art/drawn.js so the notes are kept with the code. Needs the network (run it on the computer). */
const fs = require('fs'), path = require('path'), https = require('https');
const root = path.join(__dirname, '..');
const args = process.argv.slice(2), all = args.includes('--all'), from = args.includes('--from') ? args[args.indexOf('--from') + 1] : null;
const rest = args.filter((a, i) => a !== '--all' && a !== '--from' && args[i - 1] !== '--from');
const cfg = fs.readFileSync(path.join(root, 'src', 'net_config.js'), 'utf8');
const dbUrl = ((cfg.match(/dbUrl:\s*'([^']*)'/) || [])[1] || '').replace(/\/+$/, ''), room = (cfg.match(/room:\s*'([^']*)'/) || [])[1];
const base = dbUrl + '/rooms/' + encodeURIComponent(room) + '/sprites';
const spriteId = key => String(key).replace(/[^A-Za-z0-9_-]/g, c => '~' + c.charCodeAt(0).toString(16).padStart(2, '0'));      // same as src/net_room.js
const NOTE = /^story\/[a-z0-9_]+\/note\/[a-z0-9]{8,12}$/, TEXT = /^[^<>|\x00-\x1f\x7f-￿]*$/;
function call(method, url, body) {
  return new Promise((res, rej) => {
    const u = new URL(url), data = body == null ? null : JSON.stringify(body);
    const r = https.request({ method, hostname: u.hostname, path: u.pathname + u.search, headers: data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {} }, x => {
      let b = ''; x.on('data', c => { b += c; }); x.on('end', () => (x.statusCode === 200 ? res(b) : rej(new Error('HTTP ' + x.statusCode + ' ' + b.slice(0, 120)))));
    });
    r.on('error', rej); if (data) r.write(data); r.end();
  });
}
const parse = v => { const a = String(v).split('|'); return { open: a[0] === 'o', by: a[1], text: a[2], reply: a[3] || '' }; };
async function notes() {
  const node = from ? JSON.parse(fs.readFileSync(from, 'utf8')) || {} : JSON.parse(await call('GET', base + '.json')) || {};
  return Object.keys(node).map(id => node[id]).filter(s => s && typeof s.k === 'string' && NOTE.test(s.k) && typeof s.d === 'string' && s.d && TEXT.test(s.d.replace(/\|/g, ''))).sort((a, b) => (a.k < b.k ? -1 : 1));
}
(async () => {
  if (rest[0] === 'done') {
    const key = rest[1], reply = String(rest[2] || 'Done.').replace(/\|/g, '/').replace(/[<>]/g, '').replace(/[^\x20-\x7e]/g, '').slice(0, 600);
    if (!NOTE.test(key || '') || !TEXT.test(reply)) throw new Error('usage: node tools/notes.js done story/<id>/note/<stamp> "reply"');
    const n = (await notes()).find(s => s.k === key); if (!n) throw new Error('No such note: ' + key);
    const p = parse(n.d), d = 'd|' + p.by + '|' + p.text + '|' + reply;
    if (from) { console.log('(--from: not writing) would set ' + key + ' = ' + d); return; }
    await call('PUT', base + '/' + spriteId(key) + '.json', { k: key, d, by: 'CLAUDE', t: Date.now() });
    console.log('Marked done: ' + key); return;
  }
  const list = (await notes()).filter(s => all || parse(s.d).open);
  if (!list.length) { console.log(all ? 'No notes.' : 'No open notes.'); return; }
  list.forEach(s => { const p = parse(s.d), id = s.k.split('/')[1]; console.log((p.open ? 'OPEN ' : 'DONE ') + s.k + '\n  [' + id + '] ' + p.by + ': ' + p.text + (p.open ? '' : '\n  reply: ' + p.reply)); });
})().catch(e => { console.log('notes: ' + e.message); process.exit(1); });
