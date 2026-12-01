/* tools/check_sprites.js - keeps hand-drawn pictures (art/drawn.js) sound.
   Run:  node tools/check_sprites.js
   Checks: art/drawn.js loads; links and assignments end at real pictures with no loops; every name has a known shape and every picture is rows of "." and 0-9 a-f of equal
   length; the file is sorted (so two people's changes merge cleanly); and every page that loads the engine's
   gfx.js also loads src/templates.js, src/sprites.js and art/drawn.js, in that order. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
let bad = 0; const say = m => { console.log(m); bad++; };
const KEY = /^(story\/[a-z0-9_]+\/(name|desc|filter|note\/[a-z0-9]{8,12}|say\/[a-z0-9]{1,8}|dlabel\/[a-z0-9]{1,8}|ui\/[a-z0-9]{1,12})|tile\/[a-z0-9_]+\/.|person\/[A-Za-z0-9_|,.-]+(\/(run|idle|sit|hit))?\/(down|up|left|right)\/[0-2]|thing\/[A-Za-z0-9_-]+|map\/[a-z0-9_]+\/[a-z0-9_]+\/(row\/\d{1,3}|obj\/[A-Za-z0-9_-]{1,32}|add\/[a-z0-9]{6,12})|design\/[A-Za-z0-9_-]{1,24}|item\/[A-Za-z0-9_-]+|art\/[A-Za-z0-9_-]+|lib\/[a-z0-9_-]+|assign\/[A-Za-z0-9_|,.-]+|template\/[a-z]+\/[A-Za-z0-9_.]+)$/;
const PICKEY = '(tile\\/[a-z0-9_]+\\/.|person\\/[A-Za-z0-9_|,.-]+(\\/(run|idle|sit|hit))?\\/(down|up|left|right)\\/[0-2]|item\\/[A-Za-z0-9_-]+|art\\/[A-Za-z0-9_-]+|lib\\/[a-z0-9_-]+)';
const LINK = new RegExp('^@' + PICKEY + '$'), ASSIGN = /^@person\/[A-Za-z0-9_|,.-]+$/;
const validLink = (k, v) => typeof v === 'string' && (/^assign\//.test(k) ? ASSIGN.test(v) : LINK.test(v));
const validPatch = (k, v) => /^(person|thing)\//.test(k) && typeof v === 'string' && v.length <= 8000 && /^\+[0-9a-z]{1,6}\.[0-9a-z]{1,8}\|((\d{1,3},\d{1,3},[0-9a-f.])(;\d{1,3},\d{1,3},[0-9a-f.])*)?$/.test(v);
const validMap = (k, v) => { if (typeof v !== 'string' || v.length > 4000) return false; if (/^design\//.test(k)) return /^(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16}(;(template|kind|variant|w|h|door|wall|roof|trim|wood|top|cloth|leaf|light|bloom|stone|water|hair|skin|legs|shoes|hairStyle|beard|scarf|skirt|robe|vest|straps|apron|kid|small|hat|buff|roundHead|neckNotch|pic|solid)=[A-Za-z0-9_.-]{1,16})*$/.test(v); if (/\/row\//.test(k)) return /^\d{1,3}:[^;:|<>\s]{1,32}(;\d{1,3}:[^;:|<>\s]{1,32})*$/.test(v); if (/\/obj\//.test(k)) return /^(\d{1,3}\|\d{1,3}\|(down|up|left|right)|hide)$/.test(v); return /^[A-Za-z0-9_-]{1,24}\|\d{1,3}\|\d{1,3}\|(down|up|left|right)$/.test(v); };
const validStory = (k, v) => { const m = /^story\/[a-z0-9_]+\/(name|desc|filter|note\/[a-z0-9]{8,12}|say\/[a-z0-9]{1,8}|dlabel\/[a-z0-9]{1,8}|ui\/[a-z0-9]{1,12})$/.exec(k); if (!m || typeof v !== 'string') return false; const f = m[1].split('/')[0]; if (f === 'ui') return /\/ui\/menurows$/.test(k) ? /^[A-Za-z0-9_:!, -]{0,200}$/.test(v) : /^(-?\d{1,3}|-),(-?\d{1,3}|-),(\d{1,3}|-),(\d{1,3}|-)(,(\d{1,2}|-)){0,2}$/.test(v); if (f === 'dlabel') return /^[^<>|\x00-\x1f\x7f-\uffff]{0,16}\|[^<>|\x00-\x1f\x7f-\uffff]{0,16}(\|[A-Za-z0-9_:,.+ -]{0,80})?$/.test(v); if (f === 'say') return /^[^<>\x00-\x1f\x7f-\uffff]{1,600}$/.test(v); if (f === 'note') return /^(o\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}|d\|[A-Z0-9_]{1,12}\|[^<>|\x00-\x1f\x7f-￿]{1,600}\|[^<>|\x00-\x1f\x7f-￿]{0,600})$/.test(v); return f === 'name' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,40}$/.test(v) : f === 'desc' ? /^[^<>\x00-\x1f\x7f-\uffff]{1,1200}$/.test(v) : /^(none|noir|hard|sepia|green|cyan|custom:#[0-9a-f]{6},#[0-9a-f]{6},(0|1|0?\.\d{1,2}))$/.test(v); };
const src = fs.readFileSync(path.join(root, 'art', 'drawn.js'), 'utf8'), w = {}; w.window = w;
let D = {};
try { vm.runInNewContext(src, w); D = w.G.DRAWN; } catch (e) { say('art/drawn.js does not load: ' + e.message); }
const keys = Object.keys(D);
keys.forEach(k => {
  if (!KEY.test(k)) say('Odd picture name: ' + k);
  const v = String(D[k]), r = v.split('/');
  if (/^(map|design)\//.test(k)) { if (!validMap(k, v)) say('Bad map edit or library design: ' + k); }
  else if (/^story\//.test(k)) { if (!validStory(k, v)) say('Bad story setting: ' + k); }
  else if (v.charAt(0) === '+') { if (!validPatch(k, v)) say('Bad patch for ' + k); }
  else if (v.charAt(0) === '@') { if (!validLink(k, v)) say('Bad link for ' + k + ': ' + v); }
  else if (/^template\//.test(k)) { if (!/^-?\d{1,3}$/.test(v)) say('A template number must be a whole number: ' + k); }
  else if (/^assign\//.test(k)) say('An assignment must be a link: ' + k);
  else if (!/^[.0-9a-f/]+$/.test(v) || !r.every(x => x.length === r[0].length)) say('Bad rows for ' + k);
});
// every link must end at real rows, with no loop; every assignment must name a character that has pictures
const hop = k => { const m = /^person\/([^/]+?)(\/(?:run|idle|sit|hit))?\/(down|up|left|right)\/([0-2])$/.exec(k); if (m && D['assign/' + m[1]]) return 'person/' + D['assign/' + m[1]].slice(8) + (m[2] || '') + '/' + m[3] + '/' + m[4]; const v = D[k]; return v && v.charAt(0) === '@' ? v.slice(1) : null; };
keys.forEach(k => {
  if (/^assign\//.test(k)) {
    ['down', 'up', 'left', 'right'].forEach(d => [0, 1, 2].forEach(f => {
      let at = 'person/' + D[k].slice(8) + '/' + d + '/' + f, n = 0; while (hop(at) && n++ < 9) at = hop(at);
      if (!(D[at] && !/^[@+]/.test(D[at]))) say(k + ' wears a character with no picture at ' + at);
    }));
    return;
  }
  let at = k, n = 0; while (hop(at) && n++ < 9) at = hop(at);
  if (n >= 9) say('Link loop at ' + k); else if (D[k].charAt(0) === '@' && !(D[at] && !/^[@+]/.test(D[at]))) say('Link ends nowhere: ' + k + ' -> ' + at);
});
if (keys.join('\n') !== keys.slice().sort().join('\n')) say('art/drawn.js is not in sorted order (run node tools/pull_sprites.js to tidy it).');
const G_PAGES = (fs.readFileSync(path.join(root, 'src', 'sprites.js'), 'utf8').match(/\['[a-z]+', '[a-z]+\.html'/g) || []).map(m => m.match(/'([^']+)'/g).map(x => x.slice(1, -1)));
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(f => {
  const h = fs.readFileSync(path.join(root, f), 'utf8'), g = h.indexOf('src/gfx.js');
  if (g < 0) return;
  if (!(G_PAGES.some(p => p[1] === f))) say(f + ' is a story page but is missing from G.STORY_PAGES in src/sprites.js (the painter list).');
  const t = h.indexOf('src/templates.js'), s = h.indexOf('src/sprites.js'), a = h.indexOf('art/drawn.js');
  if (t < g || s < t || a < s) say(f + ' must load src/gfx.js, then src/templates.js, then src/sprites.js, then art/drawn.js.');
});
console.log(bad ? 'SPRITE CHECK FAILED' : 'Sprite check passed (' + keys.length + ' hand-drawn pictures)');
process.exit(bad ? 1 : 0);
