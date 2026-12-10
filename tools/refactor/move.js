// Move named top-level functions out of crew.js's IIFE into crew_paint.js, rewriting every reference to a name the rules keep
// into H.name (H = window.SURVIVOR_HOST, filled by crew.js with getters). Exact, from a real scope analysis, so a local variable
// of the same name is never touched.   node move.js <crew.js> <crew_paint.js> fn1 fn2 ...
const fs = require('fs'), espree = require('espree'), escope = require('eslint-scope'), estraverse = require('estraverse');
const [crewPath, paintPath, ...names] = process.argv.slice(2);
let src = fs.readFileSync(crewPath, 'utf8');
const ast = espree.parse(src, { ecmaVersion: 2022, range: true, loc: true, comment: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const iife = sm.globalScope.childScopes[0], top = new Set(iife.variables.map(v => v.name));
// already-moved painters (named in crew_paint.js) are called directly there
const paintSrc = fs.existsSync(paintPath) ? fs.readFileSync(paintPath, 'utf8') : '';
const already = new Set((paintSrc.match(/^  function ([A-Za-z_$][\w$]*)\(/gm) || []).map(s => s.replace(/^  function /, '').replace('(', '')));
const moving = new Set(names);
const shorthand = new Set();   // ranges (as "a,b") of identifiers that are shorthand property values
estraverse.traverse(ast, { enter(n) { if (n.type === 'Property' && n.shorthand && n.value.type === 'Identifier') shorthand.add(n.value.range.join()); }, fallback: 'iteration' });
const fns = [];
(function visit(scope) { if (scope.type === 'function' && scope.upper === iife && scope.block.type === 'FunctionDeclaration' && moving.has(scope.block.id.name)) fns.push(scope); scope.childScopes.forEach(visit); })(sm.globalScope);
if (fns.length !== names.length) { console.error('not found:', names.filter(n => !fns.some(f => f.block.id.name === n))); process.exit(1); }
const need = new Set(), blocks = [];
fns.forEach(scope => {
  const [a, b] = scope.block.range, edits = [];
  scope.through.forEach(r => { const n = r.identifier.name; if (!top.has(n)) return; if (moving.has(n) || already.has(n)) return;   // a painter calling a painter
    if (r.isWrite()) { console.error('WRITES a rules name:', scope.block.id.name, n, 'line', r.identifier.loc.start.line); process.exit(2); }
    need.add(n); edits.push([r.identifier.range[0], r.identifier.range[1], shorthand.has(r.identifier.range.join()) ? n + ': H.' + n : 'H.' + n]); });
  let text = src.slice(a, b); edits.sort((x, y) => y[0] - x[0]).forEach(([s, e, t]) => { text = text.slice(0, s - a) + t + text.slice(e - a); });
  // the comment(s) directly above the function go with it
  let start = src.lastIndexOf('\n', a - 1) + 1;
  for (;;) { const c = ast.comments.filter(q => q.range[1] <= start && /^\s*$/.test(src.slice(q.range[1], start))).pop(); if (!c) break; const ls = src.lastIndexOf('\n', c.range[0] - 1) + 1; if (!/^\s*$/.test(src.slice(ls, c.range[0]))) break; start = ls; }
  blocks.push({ name: scope.block.id.name, range: [start, b], text: src.slice(start, a) + text, line: scope.block.loc.start.line });
});
// cut from crew.js, last first
blocks.sort((x, y) => y.range[0] - x.range[0]).forEach(bk => { let e = bk.range[1]; if (src[e] === '\n') e++; src = src.slice(0, bk.range[0]) + src.slice(e); });
// calls left in crew.js to a moved painter go through the painter object
names.forEach(n => { src = src.replace(new RegExp('(?<![.\\w$])' + n + '\\(', 'g'), 'PAINT().' + n + '('); });
fs.writeFileSync(crewPath, src);
const body = blocks.sort((x, y) => x.line - y.line).map(bk => bk.text).join('\n') + '\n';
const head = paintSrc || `/* THE HOST'S PAGE, PAINTED (the three drawers, 2026-12-09: numbers in catalog.js, rules in crew.js, pictures here).
   crew.js keeps what is so and moves time on. Everything here only paints it on the map's canvas. A painter reads what the rules
   keep through H (window.SURVIVOR_HOST, which crew.js fills: each name there is read-only from here), and changes none of it.
   To change how the host's map looks, change it here. */
(function () {
  'use strict';
  const H = window.SURVIVOR_HOST;
/*PAINTERS*/
  window.SURVIVOR_HOST_PAINT = { /*EXPORTS*/ };
})();
`;
let out = head.replace('/*PAINTERS*/', body + '/*PAINTERS*/');
const exp = new Set([...already, ...names]);
out = out.replace(/window\.SURVIVOR_HOST_PAINT = \{[^}]*\};/, 'window.SURVIVOR_HOST_PAINT = { ' + [...exp].join(', ') + ' /*EXPORTS*/ };');
fs.writeFileSync(paintPath, out);
console.log(JSON.stringify([...need]));
