// node range.js file from to : for the top-level statements (inside the file's main IIFE) in lines from..to, list
// names read from outside the range, names written (reassigned) outside, and names declared inside that are used outside.
const fs=require('fs'),espree=require('espree'),es=require('eslint-scope'),est=require('estraverse');
const [,,file,a,b]=process.argv,src=fs.readFileSync(file,'utf8');
const ast=espree.parse(src,{ecmaVersion:2022,range:true,loc:true});
const sm=es.analyze(ast,{ecmaVersion:2022});
let fn=null;est.traverse(ast,{enter(n){ if(!fn&&(n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression')&&n.loc.end.line-n.loc.start.line>500){fn=n;this.break();}}});
const sc=sm.acquire(fn),inR=n=>n.loc.start.line>=+a&&n.loc.end.line<=+b;
const reads=new Map(),writes=new Map(),outUse=new Map();let decl=0;
sc.variables.forEach(v=>{ const d=v.defs[0]&&v.defs[0].name; if(!d) return; const inside=d.loc.start.line>=+a&&d.loc.start.line<=+b; if(inside) decl++;
  v.references.forEach(r=>{ const rin=r.identifier.loc.start.line>=+a&&r.identifier.loc.start.line<=+b;
    if(!inside&&rin){ (r.isWrite()&&!r.init?writes:reads).set(v.name,1+((r.isWrite()&&!r.init?writes:reads).get(v.name)||0)); }
    if(inside&&!rin){ outUse.set(v.name,1+(outUse.get(v.name)||0)); if(r.isWrite()&&!r.init) outUse.set(v.name+'(W)',1); } }); });
console.log('declared inside',decl);console.log('reads from outside',reads.size,[...reads.keys()].join(' '));console.log('WRITES outside',writes.size,[...writes.keys()].join(' '));console.log('used outside',outUse.size,[...outUse.keys()].join(' '));
