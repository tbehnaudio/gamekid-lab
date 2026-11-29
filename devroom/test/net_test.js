const vm = require('vm'), fs = require('fs'), assert = require('assert');
const start = require('./fakefb');
function mkWin() {
  const ls = {}; const sb = { console, setTimeout, clearTimeout, setInterval, clearInterval, fetch, TextDecoder, Date, JSON,
    localStorage: { getItem: k => k in ls ? ls[k] : null, setItem: (k, v) => ls[k] = String(v) }, addEventListener() {} };
  sb.window = sb; vm.createContext(sb); vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', '..', 'src', 'net_room.js'), 'utf8'), sb); return sb;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const fb = await start();
  const A = mkWin().G, B = mkWin().G; const gotA = [], gotB = [];
  const ra = A.createRoom({ dbUrl: fb.url, room: 'r1', name: 'tyler', onChat: (m, h) => gotA.push([m.m, h]) });
  const rb = B.createRoom({ dbUrl: fb.url, room: 'r1', name: 'tom', onChat: (m, h) => gotB.push([m.m, h]) });
  await sleep(400);
  assert.strictEqual(ra.status, 'online'); assert.strictEqual(rb.status, 'online');
  assert(ra.online('TOM') && rb.online('TYLER'), 'each sees the other online');
  ra.move(5, 6, 'left'); await sleep(300);
  assert.strictEqual(rb.players.TYLER.x, 5); assert.strictEqual(rb.players.TYLER.d, 'left');
  await ra.say('hello tom'); await sleep(250);
  assert(gotB.some(g => g[0] === 'hello tom'), 'chat arrives live');
  await rb.say('hi', 'c'); await sleep(250);
  assert.strictEqual(ra.chat[ra.chat.length - 1].k, 'c');
  await rb.claim('piano'); await sleep(250);
  assert.strictEqual(ra.claimOf('piano'), 'TOM');
  await rb.release('piano'); await sleep(250);
  assert.strictEqual(ra.claimOf('piano'), null);
  rb.setLook({ hair: 15 }); await sleep(250);
  assert.strictEqual(ra.players.TOM.look.hair, 15);
  // late joiner gets history, flagged as history
  const C = mkWin().G, gotC = [];
  const rc = C.createRoom({ dbUrl: fb.url, room: 'r1', name: 'claude', onChat: (m, h) => gotC.push([m.m, h]) });
  await sleep(400);
  assert.deepStrictEqual(gotC.map(g => g[0] + ':' + g[1]), ['hello tom:true', 'hi:true']);
  // permanence: chat is stored in db
  assert.strictEqual(Object.keys(fb.get().rooms.r1.chat).length, 2);
  // stale: close tom's heartbeat; after STALE his presence lapses (simulate by old t)
  rb.close();
  console.log('stream closed ok; requests:', fb.log.length);
  [ra, rb, rc].forEach(r => r.close()); fb.close(); console.log('NET OK');
  process.exit(0);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
