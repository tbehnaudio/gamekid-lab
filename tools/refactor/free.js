// free variables of named top-level functions inside crew.js's IIFE: node free.js file fn1 fn2 ...
const fs = require('fs'), espree = require('espree'), escope = require('eslint-scope');
const src = fs.readFileSync(process.argv[2], 'utf8'), names = process.argv.slice(3);
const ast = espree.parse(src, { ecmaVersion: 2022, range: true, loc: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const out = {};
function visit(scope) {
  if (scope.type === 'function' && scope.block.type === 'FunctionDeclaration' && scope.block.id && names.includes(scope.block.id.name)) {
    const fn = scope.block.id.name, free = {};
    scope.through.forEach(r => { const n = r.identifier.name; (free[n] = free[n] || { read: 0, write: 0, ranges: [] }); if (r.isWrite()) free[n].write++; else free[n].read++; free[n].ranges.push(r.identifier.range); });
    out[fn] = { range: scope.block.range, lines: [scope.block.loc.start.line, scope.block.loc.end.line], free };
  }
  scope.childScopes.forEach(visit);
}
visit(sm.globalScope);
// which free names are globals (not declared anywhere in the file's module scope)?
const declared = new Set(); (function all(s) { s.variables.forEach(v => declared.add(v.name)); s.childScopes.forEach(c => { if (c.type !== 'function' || c.upper.type === 'global') all(c); }); })(sm.globalScope);
const iife = sm.globalScope.childScopes[0]; const top = new Set(iife ? iife.variables.map(v => v.name) : []);
Object.keys(out).forEach(fn => { const f = out[fn].free; out[fn].closure = Object.keys(f).filter(n => top.has(n)); out[fn].globals = Object.keys(f).filter(n => !top.has(n)); out[fn].writes = Object.keys(f).filter(n => f[n].write && top.has(n)); });
if (process.env.JSON) console.log(JSON.stringify(out)); else Object.keys(out).forEach(fn => console.log(fn, out[fn].lines.join('-'), '\n  closure(' + out[fn].closure.length + '):', out[fn].closure.join(' '), '\n  writes:', out[fn].writes.join(' ') || '-', '\n  globals:', out[fn].globals.join(' ')));
