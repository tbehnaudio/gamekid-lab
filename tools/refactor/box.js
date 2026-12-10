// Put named top-level `let` variables of a file's big closure into one object, so any file can read AND set them through it.
//   node box.js <file.js> <BOX> name1 name2 ...      every use of name becomes BOX.name; `let name = v` becomes `BOX.name = v`.
// Scope-exact. BOX must already be declared in the file (const BOX = {}), above the first of the names.
const fs = require('fs'), espree = require('espree'), escope = require('eslint-scope'), estraverse = require('estraverse');
const [path, BOX, ...names] = process.argv.slice(2), want = new Set(names);
let src = fs.readFileSync(path, 'utf8');
const ast = espree.parse(src, { ecmaVersion: 2022, range: true, loc: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' }), iife = sm.globalScope.childScopes[0];
const shorthand = new Set(); estraverse.traverse(ast, { enter(n) { if (n.type === 'Property' && n.shorthand && n.value.type === 'Identifier') shorthand.add(n.value.range.join()); }, fallback: 'iteration' });
const edits = [], found = new Set();
iife.variables.forEach(v => { if (!want.has(v.name)) return; const d = v.defs[0];
  if (!d || d.type !== 'Variable' || d.parent.kind !== 'let' || d.node.id.type !== 'Identifier') { console.error('not a plain let:', v.name); process.exit(1); }
  found.add(v.name);
  v.references.forEach(r => { if (r.init) return; const id = r.identifier; edits.push([id.range[0], id.range[1], shorthand.has(id.range.join()) ? v.name + ': ' + BOX + '.' + v.name : BOX + '.' + v.name]); }); });
names.filter(n => !found.has(n)).forEach(n => { console.error('not found at the top:', n); process.exit(1); });
// declarations: rewrite each `let` statement that holds a boxed name, declarator by declarator, in order
iife.block.body.body.forEach(st => { if (st.type !== 'VariableDeclaration' || st.kind !== 'let' || !st.declarations.some(d => d.id.type === 'Identifier' && want.has(d.id.name))) return;
  const parts = st.declarations.map(d => { const init = d.init ? src.slice(d.init.range[0], d.init.range[1]) : null;
    return d.id.type === 'Identifier' && want.has(d.id.name) ? BOX + '.' + d.id.name + ' = ' + (init == null ? 'undefined' : init) + ';' : 'let ' + src.slice(d.range[0], d.range[1]) + ';'; });
  // inner edits inside initialisers must still apply: mark the statement for a second pass instead of replacing text now
  edits.push([st.range[0], st.range[1], null, st, parts]); });
// apply reference edits first (last to first), tracking statement rewrites by re-slicing initialisers after edits
const refs = edits.filter(e => e[2] !== null).sort((x, y) => y[0] - x[0]), decls = edits.filter(e => e[2] === null).sort((x, y) => y[0] - x[0]);
// do declarations by building text from edited pieces: process from the end of the file backwards, merging
const all = refs.concat(decls.map(d => [d[0], d[1], 'DECL', d[3]])).sort((x, y) => y[0] - x[0] || (x[2] === 'DECL' ? 1 : -1));
const apply = (text, base, list) => { list.forEach(([s, e, t]) => { text = text.slice(0, s - base) + t + text.slice(e - base); }); return text; };
decls.forEach(([s, e, , st]) => { const inner = refs.filter(r => r[0] >= s && r[1] <= e);
  const out = st.declarations.map(d => { const initT = d.init ? apply(src.slice(d.init.range[0], d.init.range[1]), d.init.range[0], inner.filter(r => r[0] >= d.init.range[0] && r[1] <= d.init.range[1])) : null;
    return d.id.type === 'Identifier' && want.has(d.id.name) ? BOX + '.' + d.id.name + ' = ' + (initT == null ? 'undefined' : initT) + ';' : 'let ' + src.slice(d.id.range[0], d.id.range[1]) + (initT == null ? '' : ' = ' + initT) + ';'; }).join(' ');
  st._out = out; });
let pos = src.length, outS = '';
const flat = refs.filter(r => !decls.some(d => r[0] >= d[0] && r[1] <= d[1])).map(r => [r[0], r[1], r[2]]).concat(decls.map(d => [d[0], d[1], d[3]._out])).sort((x, y) => y[0] - x[0]);
flat.forEach(([s, e, t]) => { src = src.slice(0, s) + t + src.slice(e); });
fs.writeFileSync(path, src); console.log('boxed', found.size, 'names,', refs.length, 'uses');
