/* tools/check_sprites.js - keeps hand-drawn pictures (art/drawn.js) sound.
   Run:  node tools/check_sprites.js
   Checks: art/drawn.js loads; every name has a known shape and every picture is rows of "." and 0-9 a-f of equal
   length; the file is sorted (so two people's changes merge cleanly); and every page that loads the engine's
   gfx.js also loads src/sprites.js and art/drawn.js, in that order. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
let bad = 0; const say = m => { console.log(m); bad++; };
const KEY = /^(tile\/[a-z0-9_]+\/.|person\/[A-Za-z0-9_|,.-]+\/(down|up|left|right)\/[0-2]|item\/[A-Za-z0-9_-]+|art\/[A-Za-z0-9_-]+)$/;
const src = fs.readFileSync(path.join(root, 'art', 'drawn.js'), 'utf8'), w = {}; w.window = w;
let D = {};
try { vm.runInNewContext(src, w); D = w.G.DRAWN; } catch (e) { say('art/drawn.js does not load: ' + e.message); }
const keys = Object.keys(D);
keys.forEach(k => {
  if (!KEY.test(k)) say('Odd picture name: ' + k);
  const r = String(D[k]).split('/');
  if (!/^[.0-9a-f/]+$/.test(D[k]) || !r.every(x => x.length === r[0].length)) say('Bad rows for ' + k);
});
if (keys.join('\n') !== keys.slice().sort().join('\n')) say('art/drawn.js is not in sorted order (run node tools/pull_sprites.js to tidy it).');
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(f => {
  const h = fs.readFileSync(path.join(root, f), 'utf8'), g = h.indexOf('src/gfx.js');
  if (g < 0) return;
  const s = h.indexOf('src/sprites.js'), a = h.indexOf('art/drawn.js');
  if (s < g || a < s) say(f + ' must load src/gfx.js, then src/sprites.js, then art/drawn.js.');
});
console.log(bad ? 'SPRITE CHECK FAILED' : 'Sprite check passed (' + keys.length + ' hand-drawn pictures)');
process.exit(bad ? 1 : 0);
