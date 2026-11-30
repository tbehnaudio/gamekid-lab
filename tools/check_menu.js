/* tools/check_menu.js - keeps the pause menu in code and in DESIGN.md telling the same story.
   Run:  node tools/check_menu.js     It reads src/engine_menu.js (the HEAD and TAIL entry ids) and the block of
   DESIGN.md between <!-- menu:start --> and <!-- menu:end -->. Every id must appear in both, and nothing extra in the doc. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'src', 'engine_menu.js'), 'utf8');
const doc = fs.readFileSync(path.join(root, 'DESIGN.md'), 'utf8');
const ids = [...code.matchAll(/\{\s*id:\s*'([^']+)'/g)].map(m => m[1]);
const block = (doc.match(/<!-- menu:start -->([\s\S]*?)<!-- menu:end -->/) || [])[1];
let bad = 0;
if (!ids.length) { console.log('No menu entries found in src/engine_menu.js.'); bad++; }
if (!block) { console.log('DESIGN.md has no <!-- menu:start --> ... <!-- menu:end --> block.'); bad++; }
else {
  const docIds = [...block.matchAll(/`([a-z-]+)`/g)].map(m => m[1]);
  ids.forEach(i => { if (!docIds.includes(i)) { console.log('In code but not in DESIGN.md: ' + i); bad++; } });
  docIds.forEach(i => { if (!ids.includes(i)) { console.log('In DESIGN.md but not in code: ' + i); bad++; } });
}
console.log(bad ? 'MENU CHECK FAILED' : 'Menu check passed (' + ids.join(', ') + ')');
process.exit(bad ? 1 : 0);
