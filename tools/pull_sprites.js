/* tools/pull_sprites.js - copies hand-drawn pictures, shared-picture links and character assignments from the shared room into the repo (art/drawn.js).
   The Dev Room painter saves to the online room so everyone sees a picture at once. This makes it permanent:
   run it, then commit art/drawn.js. A picture the painter put "back to the code version" is removed from the file.
   Run:    node tools/pull_sprites.js            fetch from the room named in src/net_config.js, update art/drawn.js
           node tools/pull_sprites.js --dry      show what would change, write nothing
           node tools/pull_sprites.js --from f.json   use a saved copy of the room's "sprites" node instead of the network
   Format and names: DESIGN.md, "Hand-drawn sprites". */
const fs = require('fs'), path = require('path'), vm = require('vm'), https = require('https');
const root = path.join(__dirname, '..');
const OUT = path.join(root, 'art', 'drawn.js');
const args = process.argv.slice(2), dry = args.includes('--dry'), from = args.includes('--from') ? args[args.indexOf('--from') + 1] : null;

const KEY = /^(story\/[a-z0-9_]+\/(name|desc|filter|note\/[a-z0-9]{8,12}|say\/[a-z0-9]{1,8}|dlabel\/[a-z0-9]{1,8}|ui\/[a-z0-9]{1,12})|tile\/[a-z0-9_]+\/.|person\/[A-Za-z0-9_|,.-]+(\/(run|idle|sit|hit))?\/(down|up|left|right)\/[0-2]|thing\/[A-Za-z0-9_-]+|map\/[a-z0-9_]+\/[a-z0-9_]+\/(row\/\d{1,3}|obj\/[A-Za-z0-9_-]{1,32}|add\/[a-z0-9]{6,12})|design\/[A-Za-z0-9_-]{1,24}|item\/[A-Za-z0-9_-]+|art\/[A-Za-z0-9_-]+|lib\/[a-z0-9_-]+|assign\/[A-Za-z0-9_|,.-]+|template\/[a-z]+\/[A-Za-z0-9_.]+)$/;
const PICKEY = '(tile\\/[a-z0-9_]+\\/.|person\\/[A-Za-z0-9_|,.-]+(\\/(run|idle|sit|hit))?\\/(down|up|left|right)\\/[0-2]|item\\/[A-Za-z0-9_-]+|art\\/[A-Za-z0-9_-]+|lib\\/[a-z0-9_-]+)';
const LINK = new RegExp('^@' + PICKEY + '$'), ASSIGN = /^@person\/[A-Za-z0-9_|,.-]+$/;
const validLink = (k, v) => typeof v === 'string' && (/^assign\//.test(k) ? ASSIGN.test(v) : LINK.test(v));
const validPatch = (k, v) => /^(person|thing)\//.test(k) && typeof v === 'string' && v.length <= 8000 && /^\+[0-9a-z]{1,6}\.[0-9a-z]{1,8}\|((\d{1,3},\d{1,3},[0-9a-f.])(;\d{1,3},\d{1,3},[0-9a-f.])*)?$/.test(v);
const validMap = (k, v) => { if (typeof v !== 'string' || v.length > 4000) return false; if (/^design\//.test(k)) return /^(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16}(;(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16})*$/.test(v); if (/\/row\//.test(k)) return /^\d{1,3}:[^;:|<>\s]{1,32}(;\d{1,3}:[^;:|<>\s]{1,32})*$/.test(v); if (/\/obj\//.test(k)) return /^(\d{1,3}\|\d{1,3}\|(down|up|left|right)|hide)$/.test(v); return /^[A-Za-z0-9_-]{1,24}\|\d{1,3}\|\d{1,3}\|(down|up|left|right)$/.test(v); };
const validStory = (k, v) => { const m = /^story\/[a-z0-9_]+\/(name|desc|filter|note\/[a-z0-9]{8,12}|say\/[a-z0-9]{1,8}|dlabel\/[a-z0-9]{1,8}|ui\/[a-z0-9]{1,12})$/.exec(k); if (!m || typeof v !== 'string') return false; const f = m[1].split('/')[0]; if (f === 'ui') return /\/ui\/menurows$/.test(k) ? /^[A-Za-z0-9_:!, -]{0,200}$/.test(v) : /^(-?\d{1,3}|-),(-?\d{1,3}|-),(\d{1,3}|-),(\d{1,3}|-)(,(\d{1,2}|-)){0,2}$/.test(v); if (f === 'dlabel') return /^[^<>|\x00-\x1f\x7f-\uffff]{0,16}\|[^<>|\x00-\x1f\x7f-\uffff]{0,16}(\|[A-Za-z0-9_:,.+ -]{0,80})?$/.test(v); if (f === 'say') return /^[^<>\x00-\x1f\x7f-\uffff]{1,600}$/.test(v); if (f === 'note') return /^(o\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}|d\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}\|[^<>|\x00-\x1f\x7f-￿]{0,600})$/.test(v); return f === 'name' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,40}$/.test(v) : f === 'desc' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,1200}$/.test(v) : /^(none|noir|hard|sepia|green|cyan|custom:#[0-9a-f]{6},#[0-9a-f]{6},(0|1|0?\.\d{1,2}))$/.test(v); };
function validRows(r) { if (typeof r !== 'string' || !r) return false; const a = r.split('/'); return a.length <= 128 && a.every(x => x.length === a[0].length && x.length <= 128 && /^[.0-9a-f]+$/.test(x)); }

function readDrawn() {
  const w = {}; w.window = w;
  vm.runInNewContext(fs.readFileSync(OUT, 'utf8'), w);
  return Object.assign({}, w.G.DRAWN);
}
function writeDrawn(d) {
  const lines = Object.keys(d).sort().map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(d[k]));
  const head = fs.readFileSync(OUT, 'utf8').split('Object.assign(')[0];
  fs.writeFileSync(OUT, head + 'Object.assign((window.G = window.G || {}).DRAWN = window.G.DRAWN || {}, {\n' + lines.join(',\n') + (lines.length ? '\n' : '') + '});\n');
}
function get(url) {
  return new Promise((res, rej) => https.get(url, r => { let b = ''; r.on('data', c => { b += c; }); r.on('end', () => (r.statusCode === 200 ? res(b) : rej(new Error('HTTP ' + r.statusCode + ' ' + b.slice(0, 120))))); }).on('error', rej));
}
async function roomSprites() {
  if (from) return JSON.parse(fs.readFileSync(from, 'utf8')) || {};
  const cfg = fs.readFileSync(path.join(root, 'src', 'net_config.js'), 'utf8');
  const dbUrl = (cfg.match(/dbUrl:\s*'([^']*)'/) || [])[1], room = (cfg.match(/room:\s*'([^']*)'/) || [])[1];
  if (!dbUrl || !room) throw new Error('src/net_config.js has no dbUrl and room.');
  return JSON.parse(await get(dbUrl.replace(/\/+$/, '') + '/rooms/' + encodeURIComponent(room) + '/sprites.json')) || {};
}

(async () => {
  const have = readDrawn(), want = Object.assign({}, have), report = { added: [], changed: [], removed: [], skipped: [] };
  const node = await roomSprites();
  Object.keys(node).forEach(id => {
    const s = node[id]; if (!s || typeof s.k !== 'string') return;
    if (!KEY.test(s.k)) { report.skipped.push(s.k + ' (odd name)'); return; }
    const d = typeof s.d === 'string' ? s.d : '';
    if (!d) { if (s.k in want) { delete want[s.k]; report.removed.push(s.k); } return; }
    if (/^template\//.test(s.k) ? !/^-?\d{1,3}$/.test(d) : (/^(map|design)\//.test(s.k) ? !validMap(s.k, d) : /^story\//.test(s.k) ? !validStory(s.k, d) : (!validRows(d) && !validLink(s.k, d) && !validPatch(s.k, d)))) { report.skipped.push(s.k + ' (bad rows or link)'); return; }
    if (!(s.k in want)) report.added.push(s.k); else if (want[s.k] !== d) report.changed.push(s.k);
    want[s.k] = d;
  });
  const n = report.added.length + report.changed.length + report.removed.length;
  ['added', 'changed', 'removed', 'skipped'].forEach(k => { if (report[k].length) console.log(k.toUpperCase() + ' (' + report[k].length + '): ' + report[k].join(', ')); });
  if (!n) { console.log('art/drawn.js is already up to date (' + Object.keys(have).length + ' pictures).'); return; }
  if (dry) { console.log('Dry run: nothing written.'); return; }
  writeDrawn(want);
  console.log('Wrote art/drawn.js (' + Object.keys(want).length + ' pictures). Commit it.');
})().catch(e => { console.log('Could not read the room: ' + e.message); process.exit(1); });
