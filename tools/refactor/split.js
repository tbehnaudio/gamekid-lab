// Move a run of top-level lines out of a file's big closure into a file of its own.
//   node split.js <src.js> <dest.js> <from> <to> <GLOBAL> [--dry]
// Names the run reads from the rest of src become HOST.name (HOST: getters onto window[--door], read at the time of use).
// --own 'const G = window.G; ...': names the new file declares for itself (the same value in both files), left as they are.
// Names the run declares and the rest uses are handed back: window[GLOBAL] = {...}, and src takes them with one const { } line.
// dest must load BEFORE src. Scope-exact (eslint-scope). Stops if the run reassigns an outside name, or reads one while loading.
const fs = require('fs'), espree = require('espree'), escope = require('eslint-scope'), estraverse = require('estraverse');
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const FACT = opt('--factory'), DOOR = opt('--door') || 'SURVIVOR_HOST', OWN = opt('--own') || '', own = new Set((OWN.match(/const (\w+) =/g) || []).map(q => q.split(' ')[1]));
const [srcPath, destPath, A, B, GLOBAL, dry] = argv, a = +A, b = +B;
const src = fs.readFileSync(srcPath, 'utf8'), lines = src.split('\n');
const ast = espree.parse(src, { ecmaVersion: 2022, range: true, loc: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const iife = sm.globalScope.childScopes[0];
const off = l => lines.slice(0, l - 1).reduce((n, s) => n + s.length + 1, 0), r0 = off(a), r1 = off(b + 1);
const inR = id => id.range[0] >= r0 && id.range[1] <= r1;
iife.block.body.body.forEach(st => { const s = st.range[0] >= r0 && st.range[0] < r1, e = st.range[1] > r0 && st.range[1] <= r1; if (s !== e) { console.error('the run cuts a statement in two at line', st.loc.start.line, '-', st.loc.end.line); process.exit(1); } });
const shorthand = new Set(); estraverse.traverse(ast, { enter(n) { if (n.type === 'Property' && n.shorthand && n.value.type === 'Identifier') shorthand.add(n.value.range.join()); }, fallback: 'iteration' });
const atLoad = r => { let s = r.from; while (s && s !== iife) { if (s.type === 'function') return false; s = s.upper; } return true; };
const need = new Set(), exp = new Set(), edits = [], bad = [];
iife.variables.forEach(v => { const d = v.defs[0] && v.defs[0].name; if (!d) return; const inside = inR(d); if (!inside && own.has(v.name)) return;
  v.references.forEach(r => { const rin = inR(r.identifier), w = r.isWrite() && !r.init;
    if (!inside && rin) { if (w) bad.push('WRITES ' + v.name + ' line ' + r.identifier.loc.start.line); if (!FACT && atLoad(r)) bad.push('READS AT LOAD ' + v.name + ' line ' + r.identifier.loc.start.line);
      need.add(v.name); edits.push([r.identifier.range[0], r.identifier.range[1], shorthand.has(r.identifier.range.join()) ? v.name + ': HOST.' + v.name : 'HOST.' + v.name]); }
    if (inside && w && v.references.some(q => !inR(q.identifier))) bad.push('A LET SET INSIDE AND USED OUTSIDE (box it first) ' + v.name + ' line ' + r.identifier.loc.start.line);
    if (inside && !rin) { exp.add(v.name); if (w) bad.push('OUTSIDE WRITES ' + v.name + ' line ' + r.identifier.loc.start.line); } }); });
console.error('needs', need.size, [...need].join(' ')); console.error('hands back', exp.size, [...exp].join(' '));
if (bad.length) { console.error(bad.join('\n')); process.exit(2); }
if (dry) process.exit(0);
let body = src.slice(r0, r1); edits.sort((x, y) => y[0] - x[0]).forEach(([s, e, t]) => { body = body.slice(0, s - r0) + t + body.slice(e - r0); });
const E = [...exp];
if (FACT) {   // --factory DOORVAR: the new file is a function src calls where the lines stood, so everything runs in the order it always did
  fs.writeFileSync(destPath, `/*HEAD*/
window.${GLOBAL} = function (HOST) {
  'use strict';${OWN ? '\n  ' + OWN : ''}
${body}  return { ${E.join(', ')} };
};
`);
  fs.writeFileSync(srcPath, src.slice(0, r0) + `  const { ${E.join(', ')} } = window.${GLOBAL}(${FACT});   // (${destPath.split('/').pop()}, loaded before this file; it runs here)\n` + src.slice(r1));
} else {
fs.writeFileSync(destPath, `/*HEAD*/
(function () {
  'use strict';
  /* what this file reads from ${srcPath.split('/').pop()}: each a getter, read when it is used, never changed from here */
  const HOST = {}; ${JSON.stringify([...need])}.forEach(n => Object.defineProperty(HOST, n, { get: () => window.${DOOR}[n] }));${OWN ? '\n  ' + OWN : ''}
${body}  window.${GLOBAL} = { ${E.join(', ')} };
})();
`);
fs.writeFileSync(srcPath, src.slice(0, r0) + `  const { ${E.join(', ')} } = window.${GLOBAL};   // (${destPath.split('/').pop()}, loaded before this file)\n` + src.slice(r1));
}
console.log(JSON.stringify([...need]));
